document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  const errorText = document.getElementById("registerError");

  if (!form || !errorText) {
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username")?.value.trim() || "";
    const email = document.getElementById("email")?.value.trim().toLowerCase() || "";
    const password = document.getElementById("password")?.value.trim() || "";
    const confirmPassword = document.getElementById("confirmPassword")?.value.trim() || "";

    errorText.textContent = "";

    if (!username || !email || !password || !confirmPassword) {
      errorText.textContent = "All fields are required";
      return;
    }

    if (!emailRegex.test(email)) {
      errorText.textContent = "Please enter a valid email";
      return;
    }

    if (password !== confirmPassword) {
      errorText.textContent = "Passwords do not match";
      return;
    }

    if (password.length < 6) {
      errorText.textContent = "Password must be at least 6 characters";
      return;
    }

    try {
      const response = await BlogApp.apiFetch("/auth/register", {
        method: "POST",
        body: { username, email, password }
      });

      const { token, user } = response.data;
      BlogApp.setToken(token);
      BlogApp.setStoredUser(user);
      BlogApp.showToast("Registration successful", "success");
      window.location.href = "/dashboard.html";
    } catch (error) {
      errorText.textContent = error.message;
    }
  });
});
