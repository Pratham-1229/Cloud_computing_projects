const API_BASE = "/api";
const TOKEN_KEY = "blog_token";
const USER_KEY = "blog_user";

function getCurrentPath() {
  const path = window.location.pathname;
  return path === "/" ? "/index.html" : path;
}

function isProtectedPath() {
  const protectedPaths = ["/dashboard.html", "/create.html"];
  return protectedPaths.includes(getCurrentPath());
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function setStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function contentToHtml(content) {
  return escapeHtml(content).replace(/\n/g, "<br>");
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function redirectToLogin() {
  const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
  window.location.href = `/login.html?next=${next}`;
}

function showToast(message, type = "success") {
  let container = document.querySelector(".toast-container");

  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

async function apiFetch(endpoint, options = {}, requireAuth = false) {
  const token = getToken();
  const headers = {
    ...(options.headers || {})
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    body:
      options.body && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch (error) {
    payload = null;
  }

  if (response.status === 401) {
    clearToken();
    if (requireAuth || isProtectedPath()) {
      redirectToLogin();
    }
  }

  if (!response.ok) {
    const message = payload?.message || "Request failed";
    throw new Error(message);
  }

  return payload;
}

function renderNavbar() {
  const header = document.getElementById("siteHeader");
  if (!header) {
    return;
  }

  const token = getToken();
  const currentPath = getCurrentPath();

  const links = [
    { href: "/index.html", label: "Home", auth: "all" }
  ];

  if (token) {
    links.push({ href: "/dashboard.html", label: "Dashboard", auth: "auth" });
    links.push({ href: "/create.html", label: "Create", auth: "auth" });
  } else {
    links.push({ href: "/login.html", label: "Login", auth: "guest" });
    links.push({ href: "/register.html", label: "Register", auth: "guest" });
  }

  const linksHtml = links
    .map((link) => {
      const isActive = currentPath === link.href;
      return `<a class="nav-link ${isActive ? "active" : ""}" href="${link.href}">${link.label}</a>`;
    })
    .join("");

  header.innerHTML = `
    <nav class="site-nav">
      <div class="container nav-inner">
        <a class="logo" href="/index.html">BlogHub</a>
        <button id="navToggle" class="nav-toggle" type="button" aria-label="Toggle navigation">Menu</button>
        <div id="navLinks" class="nav-links">
          ${linksHtml}
          ${token ? '<button id="logoutNavBtn" class="btn btn-outline" type="button">Logout</button>' : ""}
        </div>
      </div>
    </nav>
  `;

  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  navToggle?.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  const logoutNavBtn = document.getElementById("logoutNavBtn");
  logoutNavBtn?.addEventListener("click", () => {
    clearToken();
    window.location.href = "/login.html";
  });
}

let currentUserRequest = null;

async function getCurrentUser() {
  const token = getToken();
  if (!token) {
    return null;
  }

  if (!currentUserRequest) {
    currentUserRequest = apiFetch("/auth/me", {}, true)
      .then((response) => {
        if (response?.data) {
          setStoredUser(response.data);
        }
        return response?.data || null;
      })
      .catch(() => {
        return null;
      })
      .finally(() => {
        currentUserRequest = null;
      });
  }

  return currentUserRequest;
}

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar();

  if (isProtectedPath() && !getToken()) {
    redirectToLogin();
  }
});

window.BlogApp = {
  apiFetch,
  getToken,
  setToken,
  clearToken,
  setStoredUser,
  getStoredUser,
  getCurrentUser,
  showToast,
  formatDate,
  escapeHtml,
  contentToHtml,
  redirectToLogin
};
