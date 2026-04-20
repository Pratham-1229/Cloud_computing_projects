document.addEventListener("DOMContentLoaded", async () => {
  const titleEl = document.getElementById("postTitle");
  const metaEl = document.getElementById("postMeta");
  const contentEl = document.getElementById("postContent");
  const coverEl = document.getElementById("postCover");
  const actionsEl = document.getElementById("authorActions");
  const editBtn = document.getElementById("editPostBtn");
  const deleteBtn = document.getElementById("deletePostBtn");

  const params = new URLSearchParams(window.location.search);
  const slug = (params.get("slug") || "").trim();

  if (!slug) {
    titleEl.textContent = "Post not found";
    contentEl.innerHTML = "<p class='error-text'>Missing post slug in URL.</p>";
    return;
  }

  let currentPost = null;

  async function loadPost() {
    try {
      const response = await BlogApp.apiFetch(`/posts/${encodeURIComponent(slug)}`);
      const post = response.data;
      currentPost = post;

      titleEl.textContent = post.title;
      metaEl.textContent = `By ${post.author_name} • ${BlogApp.formatDate(post.created_at)}`;
      contentEl.innerHTML = BlogApp.contentToHtml(post.content);

      if (post.cover_image) {
        coverEl.src = post.cover_image;
        coverEl.classList.remove("hidden");
      }

      const user = await BlogApp.getCurrentUser();
      if (user && user.id === post.author_id) {
        actionsEl.classList.remove("hidden");
        editBtn.href = `/create.html?id=${post.id}`;
      }
    } catch (error) {
      titleEl.textContent = "Unable to load post";
      contentEl.innerHTML = `<p class='error-text'>${BlogApp.escapeHtml(error.message)}</p>`;
      BlogApp.showToast(error.message, "error");
    }
  }

  deleteBtn?.addEventListener("click", async () => {
    if (!currentPost) {
      return;
    }

    const confirmed = window.confirm("Are you sure you want to delete this post?");
    if (!confirmed) {
      return;
    }

    try {
      await BlogApp.apiFetch(`/posts/${currentPost.id}`, { method: "DELETE" }, true);
      BlogApp.showToast("Post deleted successfully", "success");
      window.location.href = "/dashboard.html";
    } catch (error) {
      BlogApp.showToast(error.message, "error");
    }
  });

  await loadPost();
});
