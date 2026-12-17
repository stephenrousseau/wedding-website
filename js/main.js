/**
 * Shared client-side interactions for Taylor & Steve's wedding website:
 * 1. Subtle IntersectionObserver scroll-reveal animations
 * 2. Audience-specific RSVP link wiring from window.WEDDING_CONFIG
 * 3. Optional invite-code & direct-query routing on index.html
 */
(function () {
  "use strict";

  var config = window.WEDDING_CONFIG || {};

  function initScrollReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    document.documentElement.classList.add("js-anim");

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  function showToast(message) {
    var toast = document.getElementById("site-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "site-toast";
      toast.className = "site-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("is-visible");

    window.clearTimeout(toast._hideTimer);
    toast._hideTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 4500);
  }

  function initRsvpLinks() {
    var audience = document.body.getAttribute("data-audience");
    if (!audience) return;

    var rsvpUrls = config.rsvpUrls || {};
    var url = rsvpUrls[audience];
    var isConfigured = Boolean(url && !url.startsWith("#"));

    document.querySelectorAll("[data-rsvp-link]").forEach(function (link) {
      if (isConfigured) {
        link.setAttribute("href", url);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      } else {
        link.setAttribute("href", "#rsvp");
        link.addEventListener("click", function (event) {
          event.preventDefault();
          showToast(
            "RSVP Google Form link not set yet — add your " +
              audience +
              " Google Form URL in js/config.js."
          );
        });
      }
    });
  }

  function resolveMatchForCode(rawInput) {
    var normalized = (rawInput || "").trim().toLowerCase();
    if (!normalized) return null;

    var accessCodes = config.accessCodes || {};
    var keys = Object.keys(accessCodes);
    for (var i = 0; i < keys.length; i++) {
      var audience = keys[i];
      var entry = accessCodes[audience];
      if (entry && entry.code && entry.code.toLowerCase() === normalized) {
        return { audience: audience, target: entry.target };
      }
    }
    return null;
  }

  function unlockAndNavigate(match, replaceHistory) {
    try {
      window.sessionStorage.setItem("wedding_unlocked_audience", match.audience);
    } catch (e) {
      // Ignore storage errors in private browsing
    }
    if (replaceHistory) {
      window.location.replace(match.target);
    } else {
      window.location.href = match.target;
    }
  }

  function initGate() {
    var form = document.getElementById("invite-gate-form");
    if (!form) return;

    var params = new URLSearchParams(window.location.search);
    var directCode = params.get("code");
    if (directCode) {
      var directMatch = resolveMatchForCode(directCode);
      if (directMatch) {
        unlockAndNavigate(directMatch, true);
        return;
      }
    }

    var input = document.getElementById("invite-code-input");
    var errorEl = document.getElementById("invite-gate-error");

    if (input && errorEl) {
      input.addEventListener("input", function () {
        if (errorEl.textContent) {
          errorEl.textContent = "";
        }
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var match = resolveMatchForCode(input ? input.value : "");
      if (match) {
        unlockAndNavigate(match, false);
      } else if (errorEl) {
        errorEl.textContent =
          "That invitation code wasn't recognized. Please double-check your invite and try again.";
        if (input) input.focus();
      }
    });
  }

  function initBackdropParallax() {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    var tileSize = 120;
    var speed = 0.22;
    var ticking = false;

    function updateOffset() {
      ticking = false;
      var offset = -((window.scrollY * speed) % tileSize);
      document.documentElement.style.setProperty(
        "--backdrop-offset",
        offset.toFixed(2) + "px"
      );
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOffset);
      }
    }

    updateOffset();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initGate();
    initRsvpLinks();
    initScrollReveal();
    initBackdropParallax();
  });
})();
