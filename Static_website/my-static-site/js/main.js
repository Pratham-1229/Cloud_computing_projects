// Mobile menu toggle behavior
function initMobileMenu() {
  const toggleButton = document.querySelector(".menu-toggle");
  const navList = document.querySelector(".nav-links");

  if (!toggleButton || !navList) {
    return;
  }

  const closeMenu = () => {
    navList.classList.remove("open");
    toggleButton.setAttribute("aria-expanded", "false");
  };

  toggleButton.addEventListener("click", () => {
    const isOpen = navList.classList.toggle("open");
    toggleButton.setAttribute("aria-expanded", String(isOpen));
  });

  navList.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement && window.innerWidth < 768) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768) {
      closeMenu();
    }
  });
}

// Active link highlighting based on current page
function setActiveNavLink() {
  const navItems = document.querySelectorAll(".nav-link");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  navItems.forEach((item) => {
    const href = item.getAttribute("href");

    if (href === currentPage) {
      item.classList.add("active");
      item.setAttribute("aria-current", "page");
    }
  });
}

// Fade-in on scroll using IntersectionObserver
function initFadeInObserver() {
  const elements = document.querySelectorAll(".fade-in");

  if (!elements.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          activeObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -8% 0px"
    }
  );

  elements.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index * 60, 320)}ms`;
    observer.observe(element);
  });
}

// Contact form validation without backend submission
function initContactValidation() {
  const form = document.getElementById("contact-form");

  if (!form) {
    return;
  }

  const successMessage = document.getElementById("form-success");
  const requiredFieldIds = ["name", "email", "subject", "message"];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(field, message) {
    const formGroup = field.closest(".form-group");
    if (!formGroup) {
      return;
    }

    formGroup.classList.add("invalid");
    const errorNode = formGroup.querySelector(".error-message");

    if (errorNode) {
      errorNode.textContent = message;
    }
  }

  function clearFieldError(field) {
    const formGroup = field.closest(".form-group");
    if (!formGroup) {
      return;
    }

    formGroup.classList.remove("invalid");
    const errorNode = formGroup.querySelector(".error-message");

    if (errorNode) {
      errorNode.textContent = "";
    }
  }

  function clearAllErrors() {
    requiredFieldIds.forEach((fieldId) => {
      const field = document.getElementById(fieldId);
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        clearFieldError(field);
      }
    });
  }

  requiredFieldIds.forEach((fieldId) => {
    const field = document.getElementById(fieldId);

    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      field.addEventListener("input", () => {
        clearFieldError(field);
        if (successMessage) {
          successMessage.classList.remove("visible");
          successMessage.textContent = "";
        }
      });
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearAllErrors();

    let isValid = true;

    requiredFieldIds.forEach((fieldId) => {
      const field = document.getElementById(fieldId);

      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
        isValid = false;
        return;
      }

      const value = field.value.trim();

      if (!value) {
        setFieldError(field, "This field is required.");
        isValid = false;
        return;
      }

      if (fieldId === "email" && !emailPattern.test(value)) {
        setFieldError(field, "Please enter a valid email address.");
        isValid = false;
      }
    });

    if (!isValid) {
      if (successMessage) {
        successMessage.classList.remove("visible");
        successMessage.textContent = "";
      }
      return;
    }

    if (successMessage) {
      successMessage.textContent = "Thanks! Your message was submitted successfully.";
      successMessage.classList.add("visible");
    }

    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  setActiveNavLink();
  initFadeInObserver();
  initContactValidation();
});
