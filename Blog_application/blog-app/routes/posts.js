const express = require("express");
const { Post } = require("../database/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

function sanitize(value) {
  return typeof value === "string" ? value.trim() : "";
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    data: null,
    message
  });
}

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9\s-]/g, "")
    .replaceAll(/\s+/g, "-")
    .replaceAll(/-+/g, "-")
    .replaceAll(/^-|-$/g, "");
}

function createExcerpt(content) {
  const plainText = content.replaceAll(/<[^>]*>/g, "").trim();
  return plainText.slice(0, 150);
}

async function ensureUniqueSlug(baseSlug, excludedId = null) {
  let candidate = baseSlug || `post-${Date.now()}`;
  let suffix = 1;

  while (true) {
    const existing = excludedId
      ? await Post.findOne({ slug: candidate, _id: { $ne: excludedId } }).lean()
      : await Post.findOne({ slug: candidate }).lean();

    if (!existing) {
      return candidate;
    }

    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

router.get("/", async (req, res) => {
  try {
    const posts = await Post.find({ status: "published" })
      .populate("author_id", "username")
      .sort({ created_at: -1 })
      .lean();

    const normalizedPosts = posts.map((post) => ({
      id: post._id.toString(),
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      cover_image: post.cover_image,
      status: post.status,
      created_at: post.created_at,
      updated_at: post.updated_at,
      author_id: post.author_id?._id?.toString() || "",
      author_name: post.author_id?.username || "Unknown"
    }));

    return res.json({
      success: true,
      data: normalizedPosts,
      message: "Published posts fetched successfully"
    });
  } catch (error) {
    console.error("Fetch published posts error:", error);
    return sendError(res, 500, "Failed to fetch posts");
  }
});

router.get("/my/posts", authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find({ author_id: req.user.id })
      .populate("author_id", "username")
      .sort({ created_at: -1 })
      .lean();

    const normalizedPosts = posts.map((post) => ({
      id: post._id.toString(),
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      cover_image: post.cover_image,
      status: post.status,
      created_at: post.created_at,
      updated_at: post.updated_at,
      author_id: post.author_id?._id?.toString() || "",
      author_name: post.author_id?.username || "Unknown"
    }));

    return res.json({
      success: true,
      data: normalizedPosts,
      message: "User posts fetched successfully"
    });
  } catch (error) {
    console.error("Fetch my posts error:", error);
    return sendError(res, 500, "Failed to fetch your posts");
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const slug = sanitize(req.params.slug);

    if (!slug) {
      return sendError(res, 400, "Post slug is required");
    }

    const post = await Post.findOne({ slug, status: "published" })
      .populate("author_id", "username")
      .lean();

    if (!post) {
      return sendError(res, 404, "Post not found");
    }

    return res.json({
      success: true,
      data: {
        id: post._id.toString(),
        title: post.title,
        slug: post.slug,
        content: post.content,
        excerpt: post.excerpt,
        cover_image: post.cover_image,
        status: post.status,
        created_at: post.created_at,
        updated_at: post.updated_at,
        author_id: post.author_id?._id?.toString() || "",
        author_name: post.author_id?.username || "Unknown"
      },
      message: "Post fetched successfully"
    });
  } catch (error) {
    console.error("Fetch post by slug error:", error);
    return sendError(res, 500, "Failed to fetch post");
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const title = sanitize(req.body.title);
    const content = sanitize(req.body.content);
    const coverImage = sanitize(req.body.cover_image);
    const status = sanitize(req.body.status) || "published";

    if (!title || !content) {
      return sendError(res, 400, "Title and content are required");
    }

    if (!["published", "draft"].includes(status)) {
      return sendError(res, 400, "Status must be either published or draft");
    }

    const baseSlug = slugify(title);
    const slug = await ensureUniqueSlug(baseSlug);
    const excerpt = createExcerpt(content);

    const createdPost = await Post.create({
      title,
      slug,
      content,
      excerpt,
      cover_image: coverImage || "",
      author_id: req.user.id,
      status
    });

    return res.status(201).json({
      success: true,
      data: {
        id: createdPost._id.toString(),
        title: createdPost.title,
        slug: createdPost.slug,
        content: createdPost.content,
        excerpt: createdPost.excerpt,
        cover_image: createdPost.cover_image,
        status: createdPost.status,
        author_id: createdPost.author_id.toString(),
        created_at: createdPost.created_at,
        updated_at: createdPost.updated_at
      },
      message: "Post created successfully"
    });
  } catch (error) {
    console.error("Create post error:", error);
    return sendError(res, 500, "Failed to create post");
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const id = sanitize(req.params.id);

    if (!id) {
      return sendError(res, 400, "Invalid post ID");
    }

    const title = sanitize(req.body.title);
    const content = sanitize(req.body.content);
    const coverImage = sanitize(req.body.cover_image);
    const status = sanitize(req.body.status) || "published";

    if (!title || !content) {
      return sendError(res, 400, "Title and content are required");
    }

    if (!["published", "draft"].includes(status)) {
      return sendError(res, 400, "Status must be either published or draft");
    }

    const existingPost = await Post.findById(id).lean();

    if (!existingPost) {
      return sendError(res, 404, "Post not found");
    }

    if (existingPost.author_id.toString() !== req.user.id) {
      return sendError(res, 403, "You are not authorized to update this post");
    }

    const baseSlug = slugify(title);
    const slug = await ensureUniqueSlug(baseSlug, id);
    const excerpt = createExcerpt(content);

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        content,
        excerpt,
        cover_image: coverImage || "",
        status
      },
      { new: true, runValidators: true }
    ).lean();

    return res.json({
      success: true,
      data: {
        id: updatedPost._id.toString(),
        title: updatedPost.title,
        slug: updatedPost.slug,
        content: updatedPost.content,
        excerpt: updatedPost.excerpt,
        cover_image: updatedPost.cover_image,
        status: updatedPost.status,
        author_id: updatedPost.author_id.toString(),
        created_at: updatedPost.created_at,
        updated_at: updatedPost.updated_at
      },
      message: "Post updated successfully"
    });
  } catch (error) {
    console.error("Update post error:", error);
    return sendError(res, 500, "Failed to update post");
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const id = sanitize(req.params.id);

    if (!id) {
      return sendError(res, 400, "Invalid post ID");
    }

    const existingPost = await Post.findById(id).lean();

    if (!existingPost) {
      return sendError(res, 404, "Post not found");
    }

    if (existingPost.author_id.toString() !== req.user.id) {
      return sendError(res, 403, "You are not authorized to delete this post");
    }

    await Post.findByIdAndDelete(id);

    return res.json({
      success: true,
      data: { id },
      message: "Post deleted successfully"
    });
  } catch (error) {
    console.error("Delete post error:", error);
    return sendError(res, 500, "Failed to delete post");
  }
});

module.exports = router;
