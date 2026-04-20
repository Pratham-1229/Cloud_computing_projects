const App = {
  apiBase: '/api',

  getToken() {
    return localStorage.getItem('sms_token');
  },

  setToken(token) {
    localStorage.setItem('sms_token', token);
  },

  clearToken() {
    localStorage.removeItem('sms_token');
    localStorage.removeItem('sms_admin');
  },

  getAdmin() {
    const raw = localStorage.getItem('sms_admin');
    return raw ? JSON.parse(raw) : null;
  },

  setAdmin(admin) {
    localStorage.setItem('sms_admin', JSON.stringify(admin));
  },

  requireAuth() {
    const isLoginPage = window.location.pathname.endsWith('login.html');
    if (!this.getToken() && !isLoginPage) {
      window.location.href = 'login.html';
    }
  },

  showLoader() {
    const el = document.getElementById('global-loader');
    if (el) el.classList.add('show');
  },

  hideLoader() {
    const el = document.getElementById('global-loader');
    if (el) el.classList.remove('show');
  },

  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  },

  async apiFetch(url, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${this.apiBase}${url}`, {
      ...options,
      headers
    });

    const payload = await response.json().catch(() => ({
      success: false,
      message: 'Invalid server response',
      data: {}
    }));

    if (response.status === 401) {
      this.clearToken();
      if (!window.location.pathname.endsWith('login.html')) {
        window.location.href = 'login.html';
      }
      throw new Error(payload.message || 'Session expired');
    }

    if (!response.ok || !payload.success) {
      throw new Error(payload.message || 'Request failed');
    }

    return payload;
  },

  formatDate(value) {
    if (!value) return '-';
    return new Date(value).toLocaleDateString();
  },

  downloadCsv(filename, rows) {
    const csvContent = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  }
};

function setupUiScaffold() {
  if (!document.getElementById('toast-container')) {
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  if (!document.getElementById('global-loader')) {
    const loader = document.createElement('div');
    loader.id = 'global-loader';
    loader.className = 'loader';
    loader.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(loader);
  }

  const pageName = document.body.dataset.page;
  if (pageName) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      if (link.dataset.page === pageName) {
        link.classList.add('active');
      }
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      App.clearToken();
      window.location.href = 'login.html';
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  App.requireAuth();
  setupUiScaffold();
});
