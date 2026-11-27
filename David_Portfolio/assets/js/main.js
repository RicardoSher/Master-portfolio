/**
 * Portfolio – David K. Muchangi
 * Main JavaScript – Industry Grade
 */
(function () {
  "use strict";

  /* ─── Helpers ──────────────────────────────────────────────── */
  const select = (el, all = false) => {
    el = el.trim();
    return all
      ? [...document.querySelectorAll(el)]
      : document.querySelector(el);
  };

  const on = (type, el, listener, all = false) => {
    const targets = all
      ? [...document.querySelectorAll(el)]
      : [document.querySelector(el)];
    targets.forEach((t) => t && t.addEventListener(type, listener));
  };

  const onscroll = (el, listener) =>
    el.addEventListener("scroll", listener);

  /* ─── Navbar active state on scroll ───────────────────────── */
  const navbarlinks = select("#navbar .scrollto", true);
  const navbarlinksActive = () => {
    const position = window.scrollY + 200;
    navbarlinks.forEach((link) => {
      if (!link.hash) return;
      const section = select(link.hash);
      if (!section) return;
      if (
        position >= section.offsetTop &&
        position <= section.offsetTop + section.offsetHeight
      ) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  };
  window.addEventListener("load", navbarlinksActive);
  onscroll(document, navbarlinksActive);

  /* ─── Smooth scroll helper ─────────────────────────────────── */
  const scrollto = (el) => {
    const element = select(el);
    if (!element) return;
    window.scrollTo({ top: element.offsetTop, behavior: "smooth" });
  };

  /* ─── Back-to-top button ───────────────────────────────────── */
  const backtotop = select(".back-to-top");
  if (backtotop) {
    const toggleBacktotop = () =>
      backtotop.classList.toggle("active", window.scrollY > 100);
    window.addEventListener("load", toggleBacktotop);
    onscroll(document, toggleBacktotop);
  }

  /* ─── Mobile nav toggle ────────────────────────────────────── */
  const mobileNavToggle = select(".mobile-nav-toggle");
  if (mobileNavToggle) {
    mobileNavToggle.addEventListener("click", function () {
      const expanded = this.getAttribute("aria-expanded") === "true";
      this.setAttribute("aria-expanded", String(!expanded));
      select("body").classList.toggle("mobile-nav-active");
      const icon = this.querySelector("i");
      if (icon) {
        icon.classList.toggle("bi-list");
        icon.classList.toggle("bi-x");
      }
    });
  }

  /* ─── Close mobile nav on outside click ────────────────────── */
  document.addEventListener("click", (e) => {
    if (
      select("body").classList.contains("mobile-nav-active") &&
      !e.target.closest("#header") &&
      !e.target.closest(".mobile-nav-toggle")
    ) {
      select("body").classList.remove("mobile-nav-active");
      if (mobileNavToggle) {
        mobileNavToggle.setAttribute("aria-expanded", "false");
        const icon = mobileNavToggle.querySelector("i");
        if (icon) {
          icon.classList.add("bi-list");
          icon.classList.remove("bi-x");
        }
      }
    }
  });

  /* ─── Scroll with offset on .scrollto links ─────────────────── */
  on(
    "click",
    ".scrollto",
    function (e) {
      if (select(this.hash)) {
        e.preventDefault();
        // Close mobile nav if open
        select("body").classList.remove("mobile-nav-active");
        if (mobileNavToggle) {
          mobileNavToggle.setAttribute("aria-expanded", "false");
          const icon = mobileNavToggle.querySelector("i");
          if (icon) {
            icon.classList.add("bi-list");
            icon.classList.remove("bi-x");
          }
        }
        scrollto(this.hash);
      }
    },
    true
  );

  /* ─── Hash link on page load ───────────────────────────────── */
  window.addEventListener("load", () => {
    if (window.location.hash && select(window.location.hash)) {
      scrollto(window.location.hash);
    }
  });

  /* ─── Typed.js ─────────────────────────────────────────────── */
  const typedEl = select(".typed");
  if (typedEl) {
    const strings = typedEl
      .getAttribute("data-typed-items")
      .split(",")
      .map((s) => s.trim());
    new Typed(".typed", {
      strings,
      loop: true,
      typeSpeed: 80,
      backSpeed: 40,
      backDelay: 2000,
    });
  }

  /* ─── Skills progress bars (Waypoints) ─────────────────────── */
  const skillsContent = select(".skills-content");
  if (skillsContent) {
    new Waypoint({
      element: skillsContent,
      offset: "80%",
      handler: function () {
        select(".progress .progress-bar", true).forEach((el) => {
          el.style.width = el.getAttribute("aria-valuenow") + "%";
        });
      },
    });
  }

  /* ─── PureCounter ───────────────────────────────────────────── */
  if (typeof PureCounter !== "undefined") {
    new PureCounter();
  }

  /* ─── Portfolio Isotope + filters ──────────────────────────── */
  window.addEventListener("load", () => {
    const portfolioContainer = select(".portfolio-container");
    if (portfolioContainer) {
      const portfolioIsotope = new Isotope(portfolioContainer, {
        itemSelector: ".portfolio-item",
        layoutMode: "fitRows",
      });

      const filters = select("#portfolio-flters li", true);
      on(
        "click",
        "#portfolio-flters li",
        function () {
          filters.forEach((el) => el.classList.remove("filter-active"));
          this.classList.add("filter-active");
          portfolioIsotope.arrange({ filter: this.dataset.filter });
          portfolioIsotope.on("arrangeComplete", () => AOS.refresh());
        },
        true
      );

      // Keyboard accessibility for filters
      filters.forEach((li) => {
        li.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            li.click();
          }
        });
      });
    }
  });

  /* ─── GLightbox ─────────────────────────────────────────────── */
  GLightbox({ selector: ".portfolio-lightbox" });

  /* ─── Portfolio details Swiper ──────────────────────────────── */
  if (select(".portfolio-details-slider")) {
    new Swiper(".portfolio-details-slider", {
      speed: 400,
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      pagination: { el: ".swiper-pagination", type: "bullets", clickable: true },
    });
  }

  /* ─── Testimonials Swiper ───────────────────────────────────── */
  if (select(".testimonials-slider")) {
    new Swiper(".testimonials-slider", {
      speed: 600,
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      slidesPerView: "auto",
      pagination: { el: ".swiper-pagination", type: "bullets", clickable: true },
      a11y: { prevSlideMessage: "Previous testimonial", nextSlideMessage: "Next testimonial" },
      breakpoints: {
        320:  { slidesPerView: 1, spaceBetween: 20 },
        1200: { slidesPerView: 3, spaceBetween: 20 },
      },
    });
  }

  /* ─── Contact form client-side validation ───────────────────── */
  const contactForm = select("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      // Basic HTML5 validation feedback
      if (!this.checkValidity()) {
        e.preventDefault();
        e.stopPropagation();
      }
      this.classList.add("was-validated");
    });
  }

  /* ─── AOS (Animate on Scroll) ───────────────────────────────── */
  window.addEventListener("load", () => {
    AOS.init({
      duration: 900,
      easing: "ease-in-out",
      once: true,
      mirror: false,
      offset: 60,
    });
  });

  /* ─── Lazy-load iframes on scroll ───────────────────────────── */
  if ("loading" in HTMLIFrameElement.prototype) {
    // Browser supports native lazy load — already handled by attribute
  } else {
    // Fallback: Intersection Observer for older browsers
    const iframes = select("iframe[loading='lazy']", true);
    if (iframes.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const iframe = entry.target;
            const src = iframe.dataset.src;
            if (src) iframe.src = src;
            io.unobserve(iframe);
          }
        });
      });
      iframes.forEach((iframe) => io.observe(iframe));
    }
  }

  /* ─── Active nav on page load (hash) ───────────────────────── */
  const currentHash = window.location.hash;
  if (currentHash) {
    const activeLink = select(`#navbar a[href="${currentHash}"]`);
    if (activeLink) {
      select("#navbar .active", true).forEach((el) =>
        el.classList.remove("active")
      );
      activeLink.classList.add("active");
    }
  }
})();
