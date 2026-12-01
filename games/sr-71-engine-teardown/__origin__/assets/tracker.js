(function () {
  var EVENT_API = "/api/analytics/event";
  var PAGE_API = "/api/analytics/track";
  // Privacy: Do Not Track, Global Privacy Control, webdriver and the founder's
  // opt-out flag (?airsup_notrack=1) all mean nothing is sent.
  try {
    var optOut = new URLSearchParams(location.search).get("airsup_notrack");
    if (optOut === "1") localStorage.setItem("airsup_no_track", "1");
    if (optOut === "0") localStorage.removeItem("airsup_no_track");
    if (localStorage.getItem("airsup_no_track") === "1") return;
  } catch (_) {}
  var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
  if (dnt === "1" || dnt === "yes" || navigator.globalPrivacyControl === true || navigator.webdriver) return;
  var sid = sessionStorage.getItem("_asid");
  if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem("_asid", sid); }
  function pagePath(url) {
    try {
      var parsed = new URL(url || location.href, location.href);
      return parsed.pathname + parsed.search;
    } catch (_) { return location.pathname; }
  }
  var page = pagePath(location.href);
  var visibleAt = Date.now();
  var activeMs = 0;
  var visible = true;

  function post(url, body) {
    var payload = JSON.stringify(body);
    if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }))) return;
    try { fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }); } catch (_) {}
  }
  function send(type, element, value) {
    post(EVENT_API, { session_id: sid, page: page, type: type, element: element || null, value: value == null ? null : String(value) });
  }
  function sendPageView(nextPage) {
    post(PAGE_API, { session_id: sid, page: nextPage, referrer: document.referrer || null });
  }
  var maxScroll = 0, sentScroll = 0;
  function scrollPct() {
    var h = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
    if (h <= innerHeight + 4) return 100;
    return Math.max(0, Math.min(100, Math.round(((scrollY + innerHeight) / h) * 100)));
  }
  addEventListener("scroll", function () { maxScroll = Math.max(maxScroll, scrollPct()); }, { passive: true });
  function flushTime() {
    if (visible) activeMs += Date.now() - visibleAt;
    if (activeMs > 500) send("time_on_page", null, Math.max(1, Math.round(activeMs / 1000)));
    activeMs = 0;
    visibleAt = Date.now();
    if (maxScroll > sentScroll) { send("scroll", null, maxScroll); sentScroll = maxScroll; }
  }
  // Once per session: referrer host, UTM tags, device class, seen before. Same shape as the app.
  try {
    if (sessionStorage.getItem("_asstart") !== "1") {
      sessionStorage.setItem("_asstart", "1");
      var params = new URLSearchParams(location.search), info = { ref: "", dev: innerWidth < 768 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop", ret: localStorage.getItem("airsup-seen") === "1" ? 1 : 0 };
      try { info.ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (_) {}
      if (params.get("utm_source")) info.us = params.get("utm_source").slice(0, 60);
      if (params.get("utm_medium")) info.um = params.get("utm_medium").slice(0, 60);
      if (params.get("utm_campaign")) info.uc = params.get("utm_campaign").slice(0, 80);
      localStorage.setItem("airsup-seen", "1");
      send("session_start", page, JSON.stringify(info));
    }
  } catch (_) {}
  // Heartbeat for the admin Live view: while visible, for up to 30 minutes.
  var loadedAt = Date.now();
  setInterval(function () { if (visible && Date.now() - loadedAt < 30 * 60000) send("ping", null, null); }, 30000);

  // Track clicks - button text, link text, data-track attr, or element tag+id
  document.addEventListener("click", function (e) {
    var el = e.target;
    // Walk up to find meaningful element
    for (var i = 0; i < 5; i++) {
      if (!el || el === document.body) break;
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "button" || tag === "a" || tag === "label" || el.dataset && el.dataset.track) {
        var label = el.dataset && el.dataset.track
          ? el.dataset.track
          : (el.textContent || "").trim().slice(0, 80) || el.id || tag;
        send(el.dataset && el.dataset.track ? "cta" : "click", label, null);
        return;
      }
      el = el.parentElement;
    }
    // Fallback - track any click with element info
    var t = e.target;
    var fallback = (t.id ? "#" + t.id : "") || (t.className ? "." + String(t.className).split(" ")[0] : "") || (t.tagName || "").toLowerCase();
    if (fallback) send("click", fallback, null);
  }, true);

  // Track navigation (SPA page changes via history API)
  var origPush = history.pushState.bind(history);
  var origReplace = history.replaceState.bind(history);
  function onNav(newPage) {
    var nextPage = pagePath(newPage);
    if (nextPage === page) return;
    flushTime();
    send("navigate", page, nextPage);
    page = nextPage;
    maxScroll = 0; sentScroll = 0; loadedAt = Date.now();
    sendPageView(page);
    visibleAt = Date.now();
  }
  history.pushState = function (s, t, url) { origPush(s, t, url); if (url) onNav(String(url)); };
  history.replaceState = function (s, t, url) { origReplace(s, t, url); if (url) onNav(String(url)); };
  window.addEventListener("popstate", function () { onNav(location.href); });

  // Track time on page + exit
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { flushTime(); visible = false; send("exit", null, null); }
    if (document.visibilityState === "visible") { visible = true; visibleAt = Date.now(); }
  });
  window.addEventListener("pagehide", function () { flushTime(); visible = false; send("exit", null, null); });

  // Expose global for locking events: window.trackLock("lock_name")
  window.trackLock = function (name) { send("lock", name, null); };
})();
