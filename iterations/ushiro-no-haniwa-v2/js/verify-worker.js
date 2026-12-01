// うしろのハニワ V3 ― Web Worker 非同期状態空間検証（メインスレッド 60 FPS 維持）
(function () {
  'use strict';
  importScripts('rules.js');

  var activeToken = 0;
  var timerId = 0;

  self.addEventListener('message', function (e) {
    var msg = e.data || {};
    var id = msg.id || 0;
    activeToken = id;
    if (timerId) { clearTimeout(timerId); timerId = 0; }

    var L;
    try {
      L = self.HB_RULES.parse(msg.def);
    } catch (err) {
      self.postMessage({
        type: 'error',
        id: id,
        code: (err && err.code) || '',
        detail: (err && err.detail) || (err && err.message) || 'Parse error'
      });
      return;
    }

    var an = new self.HB_RULES.Analyzer(L, msg.cap || 200000, { recordPath: !!msg.recordPath });

    function pump() {
      if (activeToken !== id) return;
      var done = an.step(35);
      if (!done) {
        self.postMessage({ type: 'progress', id: id, states: an.states });
        timerId = setTimeout(pump, 0);
        return;
      }
      self.postMessage({
        type: 'done',
        id: id,
        failed: an.failed,
        solvable: an.isSolvable(),
        states: an.states,
        minSteps: an.minSteps,
        minGemSteps: an.minGemSteps,
        hasGem: !!L.gem,
        bestPath: an.bestPath || null,
        bestGemPath: an.bestGemPath || null
      });
    }
    pump();
  });
})();
