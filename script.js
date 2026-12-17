(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 0. Dark / Light Theme Toggle
  const themeToggle = document.getElementById("theme-toggle");
  const syncThemeButton = () => {
    if (!themeToggle) return;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const label = themeToggle.querySelector(".theme-label");
    if (label) label.textContent = isDark ? "Light" : "Dark";
    themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  };
  syncThemeButton();
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const currentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = currentlyDark ? "light" : "dark";
      if (next === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      try {
        localStorage.setItem("site-theme", next);
      } catch (e) {}
      syncThemeButton();
    });
  }

  // 1. Typewriter Effect on Hero Title
  const heroTitle = document.getElementById("hero-title");
  if (heroTitle) {
    const fullText = heroTitle.getAttribute("data-typing") || heroTitle.textContent.trim();
    if (!prefersReducedMotion && fullText.length > 0) {
      heroTitle.textContent = "";
      let idx = 0;
      const step = () => {
        idx += 1;
        heroTitle.textContent = fullText.slice(0, idx);
        if (idx < fullText.length) {
          window.setTimeout(step, 55);
        }
      };
      window.setTimeout(step, 140);
    }
  }

  // 2. Scroll Progress Bar
  const updateProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    document.documentElement.style.setProperty("--scroll", ratio.toFixed(4));
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });

  // 3. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
      } else {
        revealObserver.observe(el);
      }
    });
  }

  // 4. Scrollspy Active Navigation Pill
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      return section ? { link, section, id } : null;
    })
    .filter(Boolean);

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("active", isMatch);
    });
  };

  if (sections.length > 0) {
    const updateScrollSpy = () => {
      const scrollMarker = window.scrollY + 120;
      let current = sections[0].id;
      for (const item of sections) {
        if (item.section.offsetTop <= scrollMarker) {
          current = item.id;
        }
      }
      // If near bottom of page, highlight Contact
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        current = sections[sections.length - 1].id;
      }
      setActiveNav(current);
    };
    updateScrollSpy();
    window.addEventListener("scroll", updateScrollSpy, { passive: true });
  }

  // 5. Interactive BibTeX Modal
  const modal = document.getElementById("bibtex-modal");
  const modalCode = document.getElementById("bibtex-code");
  const modalClose = document.getElementById("modal-close");
  const copyBtn = document.getElementById("bibtex-copy");

  const openBibtex = (bib) => {
    if (!modal || !modalCode) return;
    modalCode.textContent = bib;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    if (copyBtn) copyBtn.textContent = "Copy BibTeX";
    if (modalClose) modalClose.focus();
  };

  const closeBibtex = () => {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll(".bibtex-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bib = btn.getAttribute("data-bibtex") || "";
      openBibtex(bib);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeBibtex);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeBibtex();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeBibtex();
  });

  if (copyBtn && modalCode) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(modalCode.textContent || "");
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = "Copy BibTeX";
        }, 1600);
      } catch {
        copyBtn.textContent = "Select & Ctrl+C";
      }
    });
  }
})();
