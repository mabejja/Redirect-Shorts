(() => {
  "use strict";

  const FALLBACK_DELAY_MS = 1200;

  let fallbackTimer = null;
  let lastUrl = location.href;

  function parseShortsId(url) {
    try {
      const match = /^\/shorts\/([^/?#]+)/.exec(new URL(url).pathname);
      if (!match) return null;
      const id = decodeURIComponent(match[1]);
      return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
    } catch {
      return null;
    }
  }

  function watchUrlFor(id, sourceUrl) {
    const watchUrl = new URL("https://www.youtube.com/watch");
    watchUrl.searchParams.set("v", id);
    try {
      const t = new URL(sourceUrl).searchParams.get("t");
      if (t && /^\d+(?:\.\d+)?[smhd]?$/i.test(t)) watchUrl.searchParams.set("t", t);
    } catch {}
    return watchUrl.href;
  }

  function clearFallback() {
    if (fallbackTimer !== null) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function scheduleFallback() {
    clearFallback();
    fallbackTimer = setTimeout(() => {
      fallbackTimer = null;
      const id = parseShortsId(location.href);
      if (id) window.location.replace(watchUrlFor(id, location.href));
    }, FALLBACK_DELAY_MS);
  }

  function checkCurrentUrl() {
    if (parseShortsId(location.href)) {
      scheduleFallback();
    } else {
      clearFallback();
    }
  }

  checkCurrentUrl();

  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      checkCurrentUrl();
    }
  }).observe(document, { subtree: true, childList: true });

  window.addEventListener("popstate", () => {
    lastUrl = location.href;
    checkCurrentUrl();
  });
})();
