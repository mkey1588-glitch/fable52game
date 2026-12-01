/* =====================================================================
   THE TALLOW DEEP V2 — META PROGRESSION & LOCALSTORAGE STATISTICS
   Tracks deepest floor, completion counts, per-class stats, Daily
   Descent records, unlocks (3 starter classes unlocked by default),
   embers, notes, bestiary, and recent run archive.
   ===================================================================== */
import { Store, FINAL_FLOOR } from './core.js';
import { G, Svc } from './bus.js';
import { ACHIEVEMENTS, NOTES, CLASSES } from './data.js';
import { t, locAch } from './i18n.js';

export const Meta = {
  data: null,
  defaults() {
    return {
      embers: 0, totalEmbers: 0, up: {},
      // P2: 3 starting classes unlocked out of the box (Keeper, Scavenger, Heretic Scholar)
      unlocked: { lamplighter: 1, scavenger: 1, heretic: 1 },
      ach: {}, notes: [], noteNames: {}, noteNameIdx: {}, seen: {}, kills: {}, relicsSeen: [],
      runs: 0, deaths: 0, wins: 0, bestFloor: 0, bestEndless: 0, flags: {}, hints: {},
      fastest: 0, winsNightmare: 0, dailyWins: 0,
      endings: { relight: 0, snuff: 0, maren: 0 },
      dailyBest: {},
      classStats: {},
      recentRuns: []
    };
  },
  load() {
    const d = Store.get('meta', null);
    this.data = Object.assign(this.defaults(), d || {});
    for (const k of ['up', 'unlocked', 'ach', 'seen', 'kills', 'flags', 'hints', 'dailyBest', 'noteNames', 'noteNameIdx', 'classStats', 'endings']) {
      if (typeof this.data[k] !== 'object' || !this.data[k]) this.data[k] = {};
    }
    if (typeof this.data.bestEndless !== 'number') this.data.bestEndless = 0;
    // Always guarantee the 3 core V2 starting classes are unlocked
    for (const k of ['lamplighter', 'scavenger', 'heretic']) this.data.unlocked[k] = 1;
    if (!Array.isArray(this.data.notes)) this.data.notes = [];
    if (!Array.isArray(this.data.relicsSeen)) this.data.relicsSeen = [];
    if (!Array.isArray(this.data.recentRuns)) this.data.recentRuns = [];
    for (const k of ['relight', 'snuff', 'maren']) if (typeof this.data.endings[k] !== 'number') this.data.endings[k] = 0;
  },
  save() { Store.set('meta', this.data); },
  up(id) { return this.data.up[id] || 0; },
  achieve(id) {
    if (this.data.ach[id]) return;
    const a = ACHIEVEMENTS.find(x => x.id === id); if (!a) return;
    this.data.ach[id] = Date.now(); this.save();
    Svc.UI?.toast(t('toastEpitaph'), locAch(a).name);
    if (Svc.Sfx?.ok) Svc.Sfx.play('key');
  },
  addNote(id) {
    if (!this.data.notes.includes(id)) {
      this.data.notes.push(id);
      if (G.P) {
        this.data.noteNames[id] = G.P.name;
        if (typeof G.P.nameIdx === 'number') this.data.noteNameIdx[id] = G.P.nameIdx;
      }
      this.save();
    }
    if (this.data.notes.length >= 10) this.achieve('notes10');
    if (this.data.notes.length >= NOTES.length) this.achieve('notesall');
  },
  seeEnemy(type) { if (!this.data.seen[type]) { this.data.seen[type] = 1; this.save(); } },
  killEnemy(type) { this.data.kills[type] = (this.data.kills[type] || 0) + 1; },
  seeRelic(id) { if (!this.data.relicsSeen.includes(id)) { this.data.relicsSeen.push(id); this.save(); } },
  relicUnlocked() { return true; },
  marenFound() { return NOTES.filter(n => n.maren && this.data.notes.includes(n.id)).length; },
  hint(id) { if (this.data.hints[id]) return false; this.data.hints[id] = 1; this.save(); return true; },

  getDailyRecord(label) {
    const raw = this.data.dailyBest[label];
    if (!raw) return null;
    if (typeof raw === 'number') return { floor: raw, won: false, time: 0 };
    return raw;
  },

  recordFloorReached(run, floor) {
    const M = this.data;
    M.bestFloor = Math.max(M.bestFloor || 0, floor);
    if (floor > FINAL_FLOOR) M.bestEndless = Math.max(M.bestEndless || 0, floor);
    if (run && CLASSES[run.cls]) {
      const cs = M.classStats[run.cls] || (M.classStats[run.cls] = { runs: 0, wins: 0, bestFloor: 0 });
      cs.bestFloor = Math.max(cs.bestFloor || 0, floor);
    }
    if (run && run.daily && run.dailyLabel) {
      const cur = this.getDailyRecord(run.dailyLabel) || { floor: 0, won: false, time: 0, cls: run.cls, relic: run.startRelic || null };
      if (floor > cur.floor) {
        cur.floor = floor;
        if (!cur.won) {
          cur.cls = run.cls;
          cur.relic = run.startRelic || cur.relic;
        }
      }
      M.dailyBest[run.dailyLabel] = cur;
    }
    this.save();
  },

  recordRunStart(cls) {
    const M = this.data;
    M.runs++;
    if (CLASSES[cls]) {
      const cs = M.classStats[cls] || (M.classStats[cls] = { runs: 0, wins: 0, bestFloor: 0 });
      cs.runs++;
    }
    this.save();
  },

  recordRunEnd({ run, won, endingKind }) {
    const M = this.data;
    if (!run) return;
    M.bestFloor = Math.max(M.bestFloor || 0, run.floor);
    if (run.floor > FINAL_FLOOR) M.bestEndless = Math.max(M.bestEndless || 0, run.floor);
    const cs = M.classStats[run.cls] || (M.classStats[run.cls] = { runs: 0, wins: 0, bestFloor: 0 });
    cs.bestFloor = Math.max(cs.bestFloor || 0, run.floor);
    if (won) {
      cs.wins++;
      if (endingKind && M.endings[endingKind] != null) M.endings[endingKind]++;
      if (run.daily) M.dailyWins = (M.dailyWins || 0) + 1;
    }
    if (run.daily && run.dailyLabel) {
      const cur = this.getDailyRecord(run.dailyLabel) || { floor: 0, won: false, time: 0, cls: run.cls, relic: run.startRelic || null };
      const prevFloor = cur.floor || 0;
      const wasWon = !!cur.won;
      cur.floor = Math.max(prevFloor, run.floor);
      if (won) {
        const nextTime = Math.round(run.time || 0);
        const betterWin = !wasWon || !cur.time || (nextTime > 0 && nextTime < cur.time);
        cur.won = true;
        if (betterWin) {
          cur.time = nextTime;
          cur.cls = run.cls;
          cur.relic = run.startRelic || null;
        }
      } else if (!wasWon && (run.floor > prevFloor || !cur.cls)) {
        cur.cls = run.cls;
        cur.relic = run.startRelic || cur.relic;
      }
      M.dailyBest[run.dailyLabel] = cur;
    }
    const now = new Date();
    const dateStr = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
    M.recentRuns.unshift({
      date: run.dailyLabel || dateStr,
      daily: !!run.daily,
      cls: run.cls,
      relic: run.startRelic || null,
      floor: run.floor,
      won: !!won,
      time: Math.round(run.time || 0),
      kills: run.stats ? run.stats.kills : 0
    });
    if (M.recentRuns.length > 10) M.recentRuns.length = 10;
    this.save();
  }
};
