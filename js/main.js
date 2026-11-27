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
    // Secciones sin link propio: se marca el link de la sección a la que pertenecen.
    var navParent = { equipo: "acerca", cursos: "lineas-investigacion" };

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = navParent[entry.target.id] || entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + id);
          });
        }
      });
    }, { rootMargin: "-50% 0px -45% 0px" });

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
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

  /* ---------- Cifras que cuentan al aparecer ---------- */

  // Solo anima el número: el texto de cada idioma lo sigue poniendo applyLang.
  // Si se cambia de idioma a mitad de camino, la animación se corta sola.
  var reduceMotionCount = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var metricValues = document.querySelectorAll(".metric-value");

  function countUp(el) {
    var original = el.textContent;
    var match = original.match(/(\d+)(?:([.,])(\d+))?/);
    if (!match) return;
    var target = parseFloat(match[1] + (match[3] ? "." + match[3] : ""));
    var decimals = match[3] ? match[3].length : 0;
    var before = original.slice(0, match.index);
    var after = original.slice(match.index + match[0].length);
    var sep = match[2] || ".";
    var duration = 1200;
    var start = null;
    var written = null;

    function frame(now) {
      if (written !== null && el.textContent !== written) return;
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      var value = (target * eased).toFixed(decimals).replace(".", sep);
      written = t < 1 ? before + value + after : original;
      el.textContent = written;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (metricValues.length && !reduceMotionCount && "IntersectionObserver" in window && window.requestAnimationFrame) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    metricValues.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- Footer year ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Demos: reproducir al entrar en pantalla ---------- */

  var demoVideos = document.querySelectorAll(".video-item video, .hero-window video");
  // Con movimiento reducido no se reproducen solos: queda el poster.
  var reduceMotionVideos = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotionVideos) {
    demoVideos.forEach(function (video) { video.controls = true; });
  }
  if (demoVideos.length && !reduceMotionVideos) {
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
