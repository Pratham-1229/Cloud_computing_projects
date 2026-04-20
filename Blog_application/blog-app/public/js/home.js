document.addEventListener("DOMContentLoaded", async () => {
  const postsGrid = document.getElementById("postsGrid");
  const pagination = document.getElementById("pagination");
  const searchInput = document.getElementById("searchInput");

  if (!postsGrid || !pagination || !searchInput) {
    return;
  }

  const postsPerPage = 6;
  let currentPage = 1;
  let allPosts = [];
  let filteredPosts = [];

  function renderPosts() {
    const startIndex = (currentPage - 1) * postsPerPage;
    const currentPosts = filteredPosts.slice(startIndex, startIndex + postsPerPage);

    if (!currentPosts.length) {
      postsGrid.innerHTML = "<p class='helper-text'>No posts found.</p>";
      return;
    }

    postsGrid.innerHTML = currentPosts
      .map((post) => {
        const coverImage = post.cover_image || "https://picsum.photos/seed/blog-cover/900/600";
        return `
          <article class="post-card">
            <img class="post-cover" src="${BlogApp.escapeHtml(coverImage)}" alt="${BlogApp.escapeHtml(post.title)}" />
            <div class="post-body">
              <h3 class="post-title">${BlogApp.escapeHtml(post.title)}</h3>
              <p class="post-meta">By ${BlogApp.escapeHtml(post.author_name)} • ${BlogApp.formatDate(post.created_at)}</p>
              <p class="post-excerpt">${BlogApp.escapeHtml(post.excerpt || "No excerpt available")}</p>
              <a class="btn btn-primary" href="/post.html?slug=${encodeURIComponent(post.slug)}">Read More</a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderPagination() {
    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

    if (totalPages <= 1) {
      pagination.innerHTML = "";
      return;
    }

    let buttons = "";

    for (let page = 1; page <= totalPages; page += 1) {
      buttons += `
        <button class="btn ${page === currentPage ? "btn-primary" : "btn-outline"}" data-page="${page}" type="button">
          ${page}
        </button>
      `;
    }

    pagination.innerHTML = buttons;

    pagination.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        currentPage = Number.parseInt(button.dataset.page, 10);
        renderPosts();
        renderPagination();
      });
    });
  }

  function applySearch() {
    const query = searchInput.value.trim().toLowerCase();

    filteredPosts = query
      ? allPosts.filter((post) => post.title.toLowerCase().includes(query))
      : [...allPosts];

    currentPage = 1;
    renderPosts();
    renderPagination();
  }

  searchInput.addEventListener("input", applySearch);

  try {
    const response = await BlogApp.apiFetch("/posts");
    allPosts = response.data || [];
    filteredPosts = [...allPosts];
    renderPosts();
    renderPagination();
  } catch (error) {
    postsGrid.innerHTML = `<p class='error-text'>${BlogApp.escapeHtml(error.message)}</p>`;
    BlogApp.showToast(error.message, "error");
  }
});
