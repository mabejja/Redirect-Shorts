(() => {
  "use strict";

  function parseShortsId(pathname) {
    const match = /^\/shorts\/([^/?#]+)/.exec(pathname || "");
    if (!match) return null;
    let id = match[1];
    try {
      id = decodeURIComponent(id);
    } catch {
      return null;
    }
    return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
  }

  function redirectShort(shortsVideoId) {
    const target = document.querySelector("ytd-app") ?? document;
    target.dispatchEvent(new CustomEvent("yt-navigate", {
      bubbles: true,
      detail: {
        endpoint: {
          commandMetadata: {
            webCommandMetadata: {
              url: "/watch?v=" + shortsVideoId,
              webPageType: "WEB_PAGE_TYPE_WATCH",
              rootVe: 3832
            }
          },
          watchEndpoint: { videoId: shortsVideoId }
        }
      }
    }));
  }

  function interceptShortsEvent(eventName, extractVideoId, redirectAfterStop) {
    document.addEventListener(eventName, (e) => {
      const shortsVideoId = extractVideoId(e.detail);
      if (!shortsVideoId) return;
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (redirectAfterStop) redirectShort(shortsVideoId);
    }, true);
  }

  const initialId = parseShortsId(location.pathname);
  if (initialId) {
    if (document.readyState === "loading") {
      window.addEventListener("DOMContentLoaded", () => redirectShort(initialId), { once: true });
    } else {
      redirectShort(initialId);
    }
  }

  interceptShortsEvent(
    "yt-page-data-fetched",
    (detail) => detail?.pageData?.endpoint?.reelWatchEndpoint?.videoId,
    true
  );

  interceptShortsEvent(
    "yt-navigate-finish",
    (detail) => detail?.endpoint?.reelWatchEndpoint?.videoId,
    false
  );

  interceptShortsEvent(
    "yt-navigate",
    (detail) => detail?.endpoint?.reelWatchEndpoint?.videoId,
    true
  );
})();
