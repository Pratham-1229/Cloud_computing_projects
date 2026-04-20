document.addEventListener("DOMContentLoaded", async () => {
  const titleInput = document.getElementById("title");
  const contentInput = document.getElementById("content");
  const coverImageInput = document.getElementById("coverImage");
  const statusInput = document.getElementById("status");
  const slugPreview = document.getElementById("slugPreview");
  const postForm = document.getElementById("postForm");
  const formTitle = document.getElementById("formTitle");

  if (!titleInput || !contentInput || !coverImageInput || !statusInput || !slugPreview || !postForm || !formTitle) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const postId = params.get("id");

  function slugify(input) {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function updateSlugPreview() {
    const slug = slugify(titleInput.value);
    slugPreview.textContent = slug || "your-post-slug";
  }

  titleInput.addEventListener("input", updateSlugPreview);

  async function loadPostForEdit() {
    if (!postId) {
      return;
    }

    formTitle.textContent = "Edit Post";

    try {
      const response = await BlogApp.apiFetch("/posts/my/posts", {}, true);
      const post = (response.data || []).find((item) => String(item.id) === String(postId));

      if (!post) {
        BlogApp.showToast("Post not found or not editable", "error");
        window.location.href = "/dashboard.html";
        return;
      }

      titleInput.value = post.title || "";
      contentInput.value = post.content || "";
      coverImageInput.value = post.cover_image || "";
      statusInput.value = post.status || "published";
      updateSlugPreview();
    } catch (error) {
      BlogApp.showToast(error.message, "error");
    }
  }

  postForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      title: titleInput.value.trim(),
      content: contentInput.value.trim(),
      cover_image: coverImageInput.value.trim(),
      status: statusInput.value
    };

    if (!payload.title || !payload.content) {
      BlogApp.showToast("Title and content are required", "error");
      return;
    }

    try {
      if (postId) {
        await BlogApp.apiFetch(`/posts/${postId}`, { method: "PUT", body: payload }, true);
        BlogApp.showToast("Post updated successfully", "success");
      } else {
        await BlogApp.apiFetch("/posts", { method: "POST", body: payload }, true);
        BlogApp.showToast("Post created successfully", "success");
      }

      setTimeout(() => {
        window.location.href = "/dashboard.html";
      }, 600);
    } catch (error) {
      BlogApp.showToast(error.message, "error");
    }
  });

  await loadPostForEdit();
  updateSlugPreview();
});
