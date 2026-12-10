(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = document.querySelectorAll("[data-mobile-link]");
  const navLinks = document.querySelectorAll(".nav-link");

  // 1. Light / Dark Theme Toggle
  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    try {
      localStorage.setItem("stanley-clean-theme", theme);
    } catch (_) {
      // Ignore storage limits
    }
  }

  let initialTheme = "light";
  try {
    const saved = localStorage.getItem("stanley-clean-theme");
    if (saved === "light" || saved === "dark") initialTheme = saved;
  } catch (_) {}
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "light";
      applyTheme(current === "light" ? "dark" : "light");
    });
  }

  // 2. Mobile Navigation Drawer
  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "Close" : "Menu";
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
    }
  });

  // 3. Scroll-Spy on Navigation
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("data-section") === entry.target.id));
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // 6. Copy Email & Contact Form
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const copyEmailBtn = document.getElementById("copy-email-btn");

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("stanbourn@gmail.com");
        if (formStatus) formStatus.textContent = "Copied stanbourn@gmail.com to clipboard.";
      } catch (_) {
        if (formStatus) formStatus.textContent = "Email: stanbourn@gmail.com";
      }
    });
  }

  // Optional: paste your free Web3Forms access key from https://web3forms.com/ for direct in-page form delivery
  const WEB3FORMS_ACCESS_KEY = "";

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const subject = document.getElementById("contact-subject").value.trim();
      const message = document.getElementById("contact-message").value.trim();

      if (!name || !email || !subject || !message) {
        if (formStatus) formStatus.textContent = "Please fill in all fields before sending.";
        return;
      }

      if (WEB3FORMS_ACCESS_KEY) {
        if (formStatus) formStatus.textContent = "Sending message...";
        try {
          const res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              access_key: WEB3FORMS_ACCESS_KEY,
              name,
              email,
              subject: `[Portfolio Inquiry] ${subject}`,
              message,
            }),
          });
          const data = await res.json();
          if (data.success) {
            contactForm.reset();
            if (formStatus) formStatus.textContent = "Message sent! Thank you for reaching out.";
            return;
          }
        } catch (_) {
          // Fall back to mailto below if network/endpoint fails
        }
      }

      const mailSubject = encodeURIComponent(`[Portfolio Inquiry] ${subject}`);
      const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      window.location.href = `mailto:stanbourn@gmail.com?subject=${mailSubject}&body=${mailBody}`;
      if (formStatus) formStatus.textContent = "Opening your email app addressed to stanbourn@gmail.com...";
    });
  }
})();
