/**
 * Early access guard for audience pages (friends.html / parents.html).
 * Runs in <head> before first paint to prevent unauthenticated content flash.
 */
(function () {
  "use strict";

  var script = document.currentScript;
  var audience = script ? script.getAttribute("data-audience") : null;
  if (!audience) return;

  var config = window.WEDDING_CONFIG || {};
  var entry = (config.accessCodes || {})[audience];
  if (!entry || !entry.code) return;

  var storageKey = "wedding_unlocked_audience";

  try {
    if (window.sessionStorage.getItem(storageKey) === audience) {
      return;
    }
  } catch (e) {
    // Ignore storage access errors
  }

  var params = new URLSearchParams(window.location.search);
  var providedCode = (params.get("code") || "").trim().toLowerCase();
  if (providedCode && providedCode === entry.code.toLowerCase()) {
    try {
      window.sessionStorage.setItem(storageKey, audience);
    } catch (e) {
      // Ignore storage access errors
    }
    if (window.history && window.history.replaceState) {
      params.delete("code");
      var cleanQuery = params.toString();
      var cleanUrl =
        window.location.pathname +
        (cleanQuery ? "?" + cleanQuery : "") +
        window.location.hash;
      window.history.replaceState(null, "", cleanUrl);
    }
    return;
  }

  window.location.replace("index.html");
})();
