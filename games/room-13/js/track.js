/* 匿名统计 + 留邮箱。只在 http/https 下启用；file:// 下完全不发请求（enabled=false，留邮箱块不显示）。
   绝不阻塞或影响游戏：所有调用都 try/catch，失败静默。
   采集的只有：事件名（白名单）、书 id、章节 id、一个随机访客 id（存在 localStorage，纯随机数，仅用于服务端去重计数，不是个人信息）。
   不采集 UA 细节，不采集任何输入内容（邮箱只在用户点「通知我」时发给 /api/notify，别的地方不碰）。 */
(function () {
  "use strict";
  var enabled = false;
  try { enabled = /^https?:$/.test(location.protocol); } catch (e) {}
  var VKEY = "hollowcreek.vid.v1", NKEY = "hollowcreek.notified.v1";
  var EVENTS = { open: 1, book_open: 1, chapter_start: 1, chapter_end: 1, quiz_pass: 1, quiz_fail: 1, email_submit: 1 };
  var LEGACY_BOOK = "song";     // 旧版只有一本书：旧的「已留邮箱」标记（hollowcreek.notified.v1）属于它
  var NKEY2 = "hollowcreek.notified.v2";   // 新版按书记：{书id:1}
  var BOOK_RE = /^[a-z0-9_]{1,24}$/;
  var vidCache, notifiedMem = {};

  function randomId() {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", out = "", i;
    try {
      var a = new Uint8Array(20); window.crypto.getRandomValues(a);
      for (i = 0; i < a.length; i++) out += chars.charAt(a[i] % chars.length);
      return out;
    } catch (e) {}
    for (i = 0; i < 20; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }
  /* 读写 localStorage 任何一步失败就返回 null（不带 vid）：写不进去还硬发的话，每次事件都是新 id，会把去重人数虚高 */
  function vid() {
    if (vidCache !== undefined) return vidCache;
    vidCache = null;
    try {
      var v = window.localStorage.getItem(VKEY);
      if (!(v && /^[A-Za-z0-9_-]{1,40}$/.test(v))) { v = randomId(); window.localStorage.setItem(VKEY, v); }
      vidCache = v;
    } catch (e) { vidCache = null; }
    return vidCache;
  }
  function post(path, obj) {
    var body = JSON.stringify(obj);
    if (typeof window.fetch === "function") {
      return window.fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true, credentials: "same-origin", cache: "no-store" });
    }
    if (navigator.sendBeacon && navigator.sendBeacon(path, new Blob([body], { type: "application/json" }))) return Promise.resolve({ ok: true });
    return Promise.reject(new Error("no transport"));
  }

  window.GameTrack = {
    enabled: enabled,
    /* name 必须在白名单里；book 是书 id（^[a-z0-9_]{1,24}$）；chapter 可选（章节 id，形如 ch01） */
    event: function (name, book, chapterId) {
      if (!enabled || !EVENTS[name]) return;
      try {
        var o = { name: name }, v = vid();
        if (typeof book === "string" && BOOK_RE.test(book)) o.book = book;
        if (typeof chapterId === "string" && /^ch\d{2}$/.test(chapterId)) o.chapter = chapterId;
        if (v) o.vid = v;
        var p = post("/api/event", o);
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    },
    /* 留邮箱：book = 从哪本书的结尾留的（可选）。返回 Promise<boolean>，永不 reject */
    notify: function (email, book) {
      if (!enabled) return Promise.resolve(false);
      try {
        var o = { email: String(email) };
        if (typeof book === "string" && BOOK_RE.test(book)) o.book = book;
        return post("/api/notify", o).then(function (r) { return !!(r && r.ok); }, function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    },
    notified: function (book) {
      if (notifiedMem[book]) return true;
      try {
        if (book === LEGACY_BOOK && window.localStorage.getItem(NKEY) === "1") return true;
        var m = JSON.parse(window.localStorage.getItem(NKEY2) || "{}");
        return !!(m && m[book] === 1);
      } catch (e) { return false; }
    },
    markNotified: function (book) {
      notifiedMem[book] = true;
      try {
        var m = {}; try { m = JSON.parse(window.localStorage.getItem(NKEY2) || "{}") || {}; } catch (e) {}
        m[book] = 1; window.localStorage.setItem(NKEY2, JSON.stringify(m));
        if (book === LEGACY_BOOK) window.localStorage.setItem(NKEY, "1");     // 旧键同步写，万一回滚旧版还认
      } catch (e) {}
    }
  };
})();
