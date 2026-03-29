(function () {
  "use strict";

  /** Reliable Unsplash fallbacks if a remote image fails */
  var IMG_FALLBACK =
    "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1600&q=75";
  var HERO_FALLBACK =
    "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=2400&q=80";

  function wireImageFallback(img, isHero) {
    if (!img || img.dataset.fallbackWired) return;
    img.dataset.fallbackWired = "1";
    img.addEventListener("error", function () {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "1";
      img.src = isHero ? HERO_FALLBACK : IMG_FALLBACK;
    });
  }

  var heroBg = document.getElementById("hero-bg-img");
  wireImageFallback(heroBg, true);
  document.querySelectorAll(".carousel__slide img").forEach(function (im) {
    wireImageFallback(im, false);
  });

  const header = document.querySelector(".site-header");
  const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"], .nav-mobile a[href^="#"]');
  const sections = document.querySelectorAll("section[id]");
  const mobileToggle = document.querySelector(".nav-toggle");
  const mobileNav = document.querySelector(".nav-mobile");

  function handleNavClick(e) {
    const href = e.currentTarget.getAttribute("href");
    if (!href || href === "#") return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const headerOffset = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top, behavior: "smooth" });
    if (mobileNav && mobileToggle) {
      mobileNav.classList.remove("is-open");
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileNav.setAttribute("aria-hidden", "true");
    }
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", handleNavClick);
  });

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener("click", function () {
      const open = mobileNav.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
      mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
    });
    document.addEventListener("click", function (e) {
      if (!header.contains(e.target)) {
        mobileNav.classList.remove("is-open");
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileNav.setAttribute("aria-hidden", "true");
      }
    });
  }

  const observerOptions = {
    root: null,
    rootMargin: "-" + (header ? header.offsetHeight + 8 : 72) + "px 0px -55% 0px",
    threshold: 0,
  };

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href");
      if (href === "#" + id) {
        link.classList.add("is-active");
      } else {
        link.classList.remove("is-active");
      }
    });
  }

  var footerEl = document.getElementById("footer");

  function isFooterNavPriority() {
    if (!footerEl) return false;
    var r = footerEl.getBoundingClientRect();
    var vh = window.innerHeight;
    var visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (visible <= 0 || r.height <= 0) return false;
    return visible / Math.min(r.height, vh) > 0.35;
  }

  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !isFooterNavPriority()) {
        setActiveLink(entry.target.id);
      }
    });
  }, observerOptions);

  sections.forEach(function (sec) {
    sectionObserver.observe(sec);
  });

  window.addEventListener("load", function () {
    updateFooterNav();
    var y = window.scrollY;
    var current = "home";
    sections.forEach(function (sec) {
      var top = sec.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0);
      if (y >= top - 20) current = sec.id;
    });
    var footerElCheck = document.getElementById("footer");
    if (footerElCheck) {
      var fr = footerElCheck.getBoundingClientRect();
      var vh = window.innerHeight;
      var vis = Math.min(fr.bottom, vh) - Math.max(fr.top, 0);
      if (fr.height > 0 && vis / Math.min(fr.height, vh) > 0.35) {
        current = "footer";
      }
    }
    setActiveLink(current);
  });

  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { root: null, threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach(function (el) {
    revealObserver.observe(el);
  });

  /** Tourism carousel — preload images, then fade (avoids blank / blue flash) */
  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const slides = carousel.querySelectorAll(".carousel__slide");
    const imgs = carousel.querySelectorAll(".carousel__slide img");
    const dots = carousel.querySelectorAll(".carousel__dot");
    const prev = carousel.querySelector(".carousel__btn--prev");
    const next = carousel.querySelector(".carousel__btn--next");
    let index = 0;
    let autoplayId;

    function preloadImages(urls, done) {
      var n = urls.length;
      var loaded = 0;
      if (n === 0) {
        done();
        return;
      }
      urls.forEach(function (src) {
        var img = new Image();
        img.onload = img.onerror = function () {
          loaded += 1;
          if (loaded >= n) done();
        };
        img.src = src;
      });
    }

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) {
        s.classList.toggle("is-active", j === index);
      });
      dots.forEach(function (d, j) {
        var on = j === index;
        d.classList.toggle("is-active", on);
        d.setAttribute("aria-selected", on ? "true" : "false");
      });
      var cap = carousel.querySelector(".carousel__caption");
      if (cap && slides[index]) {
        cap.textContent = slides[index].getAttribute("data-caption") || "";
      }
    }

    function startAutoplay() {
      stopAutoplay();
      autoplayId = window.setInterval(function () {
        show(index + 1);
      }, 5500);
    }

    function stopAutoplay() {
      if (autoplayId) clearInterval(autoplayId);
    }

    var urls = [];
    imgs.forEach(function (im) {
      if (im.src) urls.push(im.src);
    });

    preloadImages(urls, function () {
      carousel.classList.remove("is-loading");
      show(0);
      startAutoplay();
    });

    if (prev) {
      prev.addEventListener("click", function () {
        show(index - 1);
        startAutoplay();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        show(index + 1);
        startAutoplay();
      });
    }

    dots.forEach(function (dot, j) {
      dot.addEventListener("click", function () {
        show(j);
        startAutoplay();
      });
    });

    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", function () {
      if (!carousel.classList.contains("is-loading")) startAutoplay();
    });
  }

  function updateFooterNav() {
    if (!footerEl) return;
    if (isFooterNavPriority()) {
      setActiveLink("footer");
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      updateFooterNav();
    },
    { passive: true }
  );

  var yEl = document.getElementById("year");
  if (yEl) {
    yEl.textContent = String(new Date().getFullYear());
  }

  if (mobileNav) {
    mobileNav.setAttribute("aria-hidden", "true");
  }
})();
