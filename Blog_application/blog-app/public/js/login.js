document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const errorText = document.getElementById("loginError");

  if (!form || !errorText) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email")?.value.trim() || "";
    const password = document.getElementById("password")?.value.trim() || "";

    errorText.textContent = "";

    if (!email || !password) {
      errorText.textContent = "Email and password are required";
      return;
    }

    try {
      const response = await BlogApp.apiFetch("/auth/login", {
        method: "POST",
        body: { email, password }
      });

      const { token, user } = response.data;
      BlogApp.setToken(token);
      BlogApp.setStoredUser(user);
      BlogApp.showToast("Login successful", "success");

      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      window.location.href = next || "/dashboard.html";
    } catch (error) {
      errorText.textContent = error.message;
    }
  });
});
