// LP の「どこが見られているか」の送り係（小さな素の JS。docs/analytics.md）。lp/events.js が受ける。
// 送るもの: ① data-track の名前の場所が押された（名前と、作品カードなら作品 ID だけ。座標は送らない）
//           ② ページをどこまで読み進めたか（0・25・50・75・100 のうち最大の 1 点を、ページを離れるときに 1 回）
// 送らないもの: 押した位置の座標・マウスやタッチの動き・URL・端末の ID・Cookie。Do Not Track / Global Privacy Control のときは何もしない。
(function () {
  var n = navigator;
  if (n.doNotTrack === '1' || n.msDoNotTrack === '1' || n.globalPrivacyControl === true || !n.sendBeacon) return;
  var m = location.pathname.match(/^\/(?:(?:en|zh|zh-tw|ko|fr|es)\/)?(?:(m)\/([a-z0-9-]+)\/|(privacy)\/)?$/);
  if (!m) return;
  var screen = m[1] ? 'lp-model' : m[3] ? 'lp-privacy' : 'lp-home';
  var model = m[2] || '';
  var lang = document.documentElement.lang || '';
  var sent = 0;
  var send = function (o) {
    if (sent >= 40) return; // 1 ページで送る点の上限（暴走の歯止め）
    sent++;
    o.screen = screen; o.lang = lang;
    if (model && !o.model) o.model = model;
    try { n.sendBeacon('/api/ev', new Blob([JSON.stringify(o)], { type: 'text/plain' })); } catch (e) { /* 黙って捨てる */ }
  };
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-track]') : null;
    if (!t) return;
    send({ k: 'click', target: t.getAttribute('data-track'), model: t.getAttribute('data-track-model') || '' });
  }, true);
  // スクロールの深さ: 画面の下端がページのどこまで来たか
  var depth = 0, raf = 0, left = false;
  var measure = function () {
    raf = 0;
    var d = document.documentElement;
    var p = (window.scrollY + window.innerHeight) / Math.max(1, d.scrollHeight);
    var b = p >= 0.98 ? 100 : p >= 0.75 ? 75 : p >= 0.5 ? 50 : p >= 0.25 ? 25 : 0;
    if (b > depth) depth = b;
  };
  measure();
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(measure); }, { passive: true });
  var leave = function () {
    if (left) return;
    left = true;
    measure();
    send({ k: 'scroll', depth: depth });
  };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); });
  window.addEventListener('pagehide', leave);
})();
