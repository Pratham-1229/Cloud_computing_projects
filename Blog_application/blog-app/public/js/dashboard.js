document.addEventListener("DOMContentLoaded", async () => {
  const welcomeText = document.getElementById("welcomeText");
  const postsTableBody = document.getElementById("postsTableBody");
  const logoutBtn = document.getElementById("logoutBtn");

  if (!welcomeText || !postsTableBody || !logoutBtn) {
    return;
  }

  async function loadDashboard() {
    try {
      const userResponse = await BlogApp.apiFetch("/auth/me", {}, true);
      const user = userResponse.data;
      welcomeText.textContent = `Hello, ${user.username}`;

      const postsResponse = await BlogApp.apiFetch("/posts/my/posts", {}, true);
      const posts = postsResponse.data || [];

      if (!posts.length) {
        postsTableBody.innerHTML = `
          <tr>
            <td colspan="4" class="helper-text">No posts yet. Create your first post.</td>
          </tr>
        `;
        return;
      }

      postsTableBody.innerHTML = posts
        .map((post) => {
          return `
            <tr>
              <td>${BlogApp.escapeHtml(post.title)}</td>
              <td>${BlogApp.escapeHtml(post.status)}</td>
              <td>${BlogApp.formatDate(post.created_at)}</td>
              <td>
                <div class="actions">
                  <a class="btn btn-outline" href="/create.html?id=${post.id}">Edit</a>
                  <button class="btn btn-danger" type="button" data-delete-id="${post.id}">Delete</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");
    } catch (error) {
      postsTableBody.innerHTML = `
        <tr>
          <td colspan="4" class="error-text">${BlogApp.escapeHtml(error.message)}</td>
        </tr>
      `;
      BlogApp.showToast(error.message, "error");
    }
  }

  postsTableBody.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const deleteId = target.getAttribute("data-delete-id");
    if (!deleteId) {
      return;
    }

    const confirmed = window.confirm("Delete this post permanently?");
    if (!confirmed) {
      return;
    }

    try {
      await BlogApp.apiFetch(`/posts/${deleteId}`, { method: "DELETE" }, true);
      BlogApp.showToast("Post deleted", "success");
      await loadDashboard();
    } catch (error) {
      BlogApp.showToast(error.message, "error");
    }
  });

  logoutBtn.addEventListener("click", () => {
    BlogApp.clearToken();
    window.location.href = "/login.html";
  });

  await loadDashboard();
});
