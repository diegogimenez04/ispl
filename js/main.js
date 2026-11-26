(function () {
  "use strict";

  var translations = window.ISPL_I18N;

  var STORAGE_KEY = "ispl-lang";
  var currentLang = localStorage.getItem(STORAGE_KEY) || "es";

  function applyLang(lang) {
    var dict = translations[lang] || translations.es;
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-ph");
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-alt");
      if (dict[key]) el.setAttribute("alt", dict[key]);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (dict[key]) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    document.querySelectorAll("[data-portfolio-dot]").forEach(function (dot) {
      var slide = document.getElementById(dot.getAttribute("data-slide-target"));
      var heading = slide && slide.querySelector(".section-title");
      if (heading) dot.setAttribute("aria-label", heading.textContent.trim());
    });

    document.querySelectorAll("[data-portfolio-toggle-label]").forEach(function (label) {
      var key = label.getAttribute("data-i18n");
      if (dict[key]) {
        label.textContent = dict[key];
        label.closest("button").setAttribute("aria-label", dict[key]);
      }
    });

    var titleKey = lang === "en" ? "en" : "es";
    document.title = titleKey === "en"
      ? "ISP&L — Process Systems and Logistics Engineering"
      : "ISP&L — Ingeniería de Sistemas de Procesos y Logística";

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"));
    });
  });

  applyLang(currentLang);

  /* ---------- Header scroll state ---------- */

  var header = document.getElementById("site-header");
  function onScrollHeader() {
    header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile nav ---------- */

  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");

  navToggle.addEventListener("click", function () {
    var open = navMenu.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  navMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navMenu.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Active nav link on scroll ---------- */

  if ("IntersectionObserver" in window) {
    var sections = document.querySelectorAll("main section[id]");
    var navLinks = document.querySelectorAll(".nav-menu a[href^='#']");

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-50% 0px -45% 0px" });

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Portfolio carousel ---------- */

  var portfolioTrack = document.querySelector("[data-portfolio-track]");
  if (portfolioTrack) {
    var portfolioSlides = Array.from(portfolioTrack.querySelectorAll(".portfolio-slide"));
    var expandableCards = Array.from(document.querySelectorAll('details[name="portfolio-cards"]'));
    var portfolioPrev = document.querySelector("[data-portfolio-prev]");
    var portfolioNext = document.querySelector("[data-portfolio-next]");
    var portfolioToggle = document.querySelector("[data-portfolio-toggle]");
    var portfolioDots = document.querySelector("[data-portfolio-dots]");
    var portfolioCarousel = portfolioTrack.closest(".portfolio-carousel");
    var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var autoplayEnabled = !prefersReducedMotion;
    var pointerInsideCarousel = false;
    var focusInsideCarousel = false;
    var dotButtons = [];

    expandableCards.forEach(function (card) {
      card.addEventListener("toggle", function () {
        if (!card.open) return;
        expandableCards.forEach(function (otherCard) {
          if (otherCard !== card) otherCard.open = false;
        });
      });
    });

    if (portfolioDots) {
      portfolioSlides.forEach(function (slide, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "portfolio-carousel-dot";
        dot.setAttribute("data-portfolio-dot", "");
        dot.setAttribute("data-slide-target", slide.id);
        dot.setAttribute("aria-label", slide.querySelector(".section-title").textContent.trim());
        dot.addEventListener("click", function () { goToPortfolioSlide(index); });
        portfolioDots.appendChild(dot);
        dotButtons.push(dot);
      });
    }

    function currentPortfolioSlide() {
      return Math.max(0, Math.min(portfolioSlides.length - 1, Math.round(portfolioTrack.scrollLeft / portfolioTrack.clientWidth)));
    }

    function updatePortfolioControls() {
      var current = currentPortfolioSlide();
      dotButtons.forEach(function (dot, index) {
        dot.setAttribute("aria-current", index === current ? "true" : "false");
      });
    }

    function goToPortfolioSlide(index) {
      var target = (index + portfolioSlides.length) % portfolioSlides.length;
      var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      portfolioTrack.scrollTo({ left: target * portfolioTrack.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
    }

    function updatePortfolioToggle() {
      if (!portfolioToggle) return;
      portfolioToggle.setAttribute("aria-pressed", autoplayEnabled ? "true" : "false");
      var labelKey = autoplayEnabled ? "carousel.pause_action" : "carousel.play_action";
      var label = portfolioToggle.querySelector("[data-portfolio-toggle-label]");
      if (label) {
        label.setAttribute("data-i18n", labelKey);
        label.textContent = translations[currentLang] && translations[currentLang][labelKey]
          ? translations[currentLang][labelKey]
          : translations.es[labelKey];
        portfolioToggle.setAttribute("aria-label", label.textContent);
      }
    }

    if (portfolioPrev) portfolioPrev.addEventListener("click", function () {
      goToPortfolioSlide(currentPortfolioSlide() - 1);
    });
    if (portfolioNext) portfolioNext.addEventListener("click", function () {
      goToPortfolioSlide(currentPortfolioSlide() + 1);
    });
    if (portfolioToggle) portfolioToggle.addEventListener("click", function () {
      autoplayEnabled = !autoplayEnabled;
      updatePortfolioToggle();
    });
    if (portfolioCarousel) {
      portfolioCarousel.addEventListener("pointerenter", function () { pointerInsideCarousel = true; });
      portfolioCarousel.addEventListener("pointerleave", function () { pointerInsideCarousel = false; });
      portfolioCarousel.addEventListener("focusin", function () { focusInsideCarousel = true; });
      portfolioCarousel.addEventListener("focusout", function (event) {
        focusInsideCarousel = portfolioCarousel.contains(event.relatedTarget);
      });
    }
    portfolioTrack.addEventListener("scroll", updatePortfolioControls, { passive: true });
    window.addEventListener("resize", updatePortfolioControls);
    portfolioTrack.addEventListener("keydown", function (event) {
      if (event.target !== portfolioTrack) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPortfolioSlide(currentPortfolioSlide() - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goToPortfolioSlide(currentPortfolioSlide() + 1);
      }
    });
    if (portfolioSlides.length > 1) {
      window.setInterval(function () {
        if (!autoplayEnabled || pointerInsideCarousel || focusInsideCarousel || document.hidden) return;
        goToPortfolioSlide(currentPortfolioSlide() + 1);
      }, 7000);
    }
    var initialPortfolioIndex = portfolioSlides.findIndex(function (slide) {
      return "#" + slide.id === window.location.hash;
    });
    if (initialPortfolioIndex > 0) portfolioTrack.scrollLeft = initialPortfolioIndex * portfolioTrack.clientWidth;
    updatePortfolioToggle();
    updatePortfolioControls();
  }

  /* ---------- Reveal on scroll ---------- */

  var revealables = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealables.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealables.forEach(function (el) {
      el.classList.add("revealed");
    });
  }

  /* ---------- Footer year ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Demos: reproducir al entrar en pantalla ---------- */

  var demoVideos = document.querySelectorAll(".video-item video, .hero-window video");
  if (demoVideos.length) {
    demoVideos.forEach(function (video) {
      video.muted = true;
    });

    if ("IntersectionObserver" in window) {
      var videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var video = entry.target;
          if (entry.isIntersecting) {
            var playing = video.play();
            if (playing && playing.catch) playing.catch(function () {});
          } else {
            video.pause();
          }
        });
      }, { threshold: 0.5 });
      demoVideos.forEach(function (video) {
        videoObserver.observe(video);
      });
    } else {
      demoVideos.forEach(function (video) {
        var playing = video.play();
        if (playing && playing.catch) playing.catch(function () {});
      });
    }
  }

  /* ---------- Aviso modal (envío de correo) ---------- */

  var modal = document.getElementById("form-modal");
  var modalTitle = document.getElementById("modal-title");
  var modalText = document.getElementById("modal-text");

  function t(key) {
    var dict = translations[currentLang] || translations.es;
    return dict[key] || key;
  }

  function openModal(state, message) {
    if (!modal) return;
    var ok = state === "ok";
    modalTitle.textContent = t(ok ? "modal.sent_title" : "modal.error_title");
    modalText.textContent = message || t(ok ? "modal.sent_text" : "modal.error_text");
    modal.classList.toggle("modal-error", !ok);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    var okBtn = modal.querySelector(".modal-ok");
    if (okBtn) okBtn.focus();
  }

  function describeError(data, status) {
    var code = data && data.error;
    if (code === "server_misconfigured") return t("modal.err_config");
    if (code === "invalid_input") return t("modal.err_input");
    if (code === "forbidden") return t("modal.err_origin");
    if (code === "not_found") return t("modal.err_notfound");
    if (code === "smtp_failed") {
      return t("modal.err_send") + (data.detail ? " (" + data.detail + ")" : "");
    }
    return t("modal.error_text") + (status ? " [" + status + "]" : "");
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  if (modal) {
    modal.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* ---------- Contact form -> Worker SMTP/Resend ---------- */

  var isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  var WORKER_URL = isLocal
    ? "http://localhost:8787/api/send" /* wrangler dev: worker local en puerto 8787 */
    : "https://ispl-smtp.ispl.workers.dev/api/send";

  var form = document.querySelector(".contact-form");
  if (form) {
    var submit = form.querySelector('button[type="submit"]');
    var originalSubmit = submit ? submit.textContent : "";
    var statusEl = document.createElement("p");
    statusEl.className = "form-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    if (submit) {
      submit.parentNode.insertBefore(statusEl, submit.nextSibling);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submit) submit.disabled = true;
      showStatus(statusEl, "contact.sending", "sending");
      if (submit) submit.textContent = t("contact.sending");

      var payload = {
        name: form.querySelector("#nombre").value,
        email: form.querySelector("#correo").value,
        message: form.querySelector("#mensaje").value,
      };

      fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          return res
            .json()
            .catch(function () {
              return {};
            })
            .then(function (data) {
              return { ok: res.ok, status: res.status, data: data };
            });
        })
        .then(function (result) {
          if (result.ok && result.data.ok) {
            showStatus(statusEl, "contact.sent", "ok");
            form.reset();
            openModal("ok");
          } else {
            console.error("[ISPL] Error del worker:", result.status, result.data);
            showStatus(statusEl, "contact.error", "error");
            openModal("error", describeError(result.data, result.status));
          }
          if (submit) submit.textContent = originalSubmit;
        })
        .catch(function (err) {
          console.error("[ISPL] No se pudo conectar con el worker:", err);
          showStatus(statusEl, "contact.error", "error");
          openModal("error", t("modal.err_network"));
          if (submit) submit.textContent = originalSubmit;
        })
        .finally(function () {
          if (submit) submit.disabled = false;
        });
    });
  }

  function showStatus(el, key, state) {
    el.textContent = t(key);
    el.className = "form-status " + state;
  }
})();
