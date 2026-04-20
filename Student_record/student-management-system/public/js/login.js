document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');

  if (App.getToken()) {
    globalThis.location.href = 'index.html';
    return;
  }

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    App.showLoader();

    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      const response = await App.apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      App.setToken(response.data.token);
      App.setAdmin(response.data.admin);
      App.showToast('Login successful');

      setTimeout(() => {
        globalThis.location.href = 'index.html';
      }, 500);
    } catch (error) {
      App.showToast(error.message, 'error');
    } finally {
      App.hideLoader();
    }
  });
});
