// Sound for the staged scenes as they are today. The scenes themselves only call app.audio.event() at a few
// moments; here the sound system looks at what each scene is doing (read-only, by the fields the scenes already
// keep) and adds what follows from it: the orator goes on speaking while he gestures, chariots rumble where the
// teams are, the ox cart grinds up the ramp, the treadwheel and the baker's rope creak while they turn and haul.
// An adapter gives way once a scene asks for that sound itself through app.audio.emitter() (audio.ext), and all
// of them fail soft.
export class Adapt {
  constructor(eng) { this.eng = eng; this.t = 0; this.scan = 0; this.s = { teams: [], whip: [] }; this.seen = ''; }
  ev(app, id) { const L = app.events && app.events.list; if (!L) return null; for (const e of L) if (e.id === id && !e.dead) return e; return null; }
  near(app, e, r) { return e && e.pos && app.camera.position.distanceTo(e.pos) < r; }
  update(dt, app, audio) {
    this.t = audio.time; if ((this.scan -= dt) > 0) return; this.scan = 0.1; const E = this.eng, s = this.s, t = this.t, seen = [], X = audio.ext;
    try {
      // the orator on the Rostra: phrase after phrase while the scene runs by day, the listeners answering now and then
      const or = this.ev(app, 'orator');
      if (or && or.ready && or.state === 'running' && or.day && this.near(app, or, 160)) { seen.push('orator');
        if (t > (s.orate || 0) && t > (audio.spoke || 0) + 8.5) { E.fire('oration', or.ros, { v: (s.on = ((s.on || 0) + 1)) % 4, late: 3 }); s.orate = t + 8 + 3 * Math.random(); }
        if (t > (s.answer || 20)) { s.answer = t + 18 + 25 * Math.random(); const k = Math.random(); E.fire(k < 0.5 ? 'crowd_low' : k < 0.8 ? 'applause' : 'laugh', [or.cc.x, or.cc.y + 1.5, or.cc.z], { g: k < 0.5 ? 0.12 : 0.1, ref: 12, len: 3.5, tail: 1, fade: 0.6, off: Math.random() * 3 }); } }
      // the race: a rumbling, hissing team wherever each chariot is; the whip when the driver raises it; a trumpet at the start
      const race = this.ev(app, 'race');
      if (race && race.ready && race.teams && this.near(app, race, 700)) { seen.push('race');
        if (race.state === 'running' && s.raceState !== 'running') E.fire('fanfare', [race.pos.x, race.pos.y + 6, race.pos.z], { v: 2, late: 2 }); s.raceState = race.state;
        race.teams.forEach((tm, i) => { const v = tm.v || 0, c = tm.car.position; let h = s.teams[i];
          if (v > 0.8 && !h && !X.cart) h = s.teams[i] = E.loop('chariot', [c.x, c.y + 0.5, c.z], { g: 0, v: i % 2 }); if (h) { h.pos = [c.x, c.y + 0.5, c.z]; h.gain = Math.min(1.2, v / 9); if (v <= 0.8) { h.stop(); s.teams[i] = null; } }
          const whip = v > 9 && Math.sin(race.clock * 3 + i * 2) > 0.6; if (whip && !s.whip[i]) E.fire('crack', [c.x, c.y + 2, c.z], { g: 0.8, quiet: true }); s.whip[i] = whip; });
        if (race.state === 'running' && !race.finished && t > (s.chant || 0)) { s.chant = t + 9 + 8 * Math.random(); E.fire('chant', [race.pos.x, race.pos.y + 10, race.pos.z], { v: Math.random() < 0.5 ? 0 : 1, g: 0.8 }); } }
      else if (s.teams.some((h) => h)) { for (const h of s.teams) if (h) h.stop(); s.teams = []; }
      // the bout: horn and water organ strike up as it begins and play while the men fight
      const bout = this.ev(app, 'bout');
      if (bout && bout.ready && bout.C && this.near(app, bout, 500)) { seen.push('bout'); const on = bout.state === 'running', at = [bout.C.x + 30, bout.C.y + 5, bout.C.z + 14];
        if (on && !s.bout) { E.fire('cornu', at, { late: 2 }); if (!X.organ) s.organ = E.loop('organ_loop', at, { g: 0.7 }); } if (!on && s.organ) { s.organ.stop(); s.organ = null; } s.bout = on; }
      else if (s.organ) { s.organ.stop(); s.organ = null; s.bout = false; }
      // wine for the palace: the ox cart on the ramp, the drover's voice
      const del = this.ev(app, 'delivery');
      if (del && del.ready && del.cartPos && this.near(app, del, 300)) { seen.push('delivery'); const go = del.phase === 'go', c = del.cartPos;
        if (go && !s.cart && !X.cart) s.cart = E.loop('cart', [c.x, c.y + 0.6, c.z], { g: 0.9 }); if (s.cart) { s.cart.pos = [c.x, c.y + 0.6, c.z]; if (!go) { s.cart.stop(); s.cart = null; } }
        if (go && t > (s.drover || 0)) { s.drover = t + 7 + 9 * Math.random(); const g = del.drover && del.drover.g; if (g) E.fire(Math.random() < 0.6 ? 'shout' : 'whistle', [g.x, g.y + 1.5, g.z], { g: 0.7 }); } }
      else if (s.cart) { s.cart.stop(); s.cart = null; }
      // the crane: the treadwheel groans as it turns, the rope complains at the head of the jib
      const cr = this.ev(app, 'crane');
      if (cr && cr.ready && cr.wheelPos && Math.abs(cr.wheelV || 0) > 0.05 && this.near(app, cr, 200)) { seen.push('crane');
        if (t > (s.wheel || 0)) { s.wheel = t + (1.5 + Math.random()) / (0.4 + Math.abs(cr.wheelV)); E.fire('creak', cr.wheelPos, { v: 1, g: 1.2, rate: 0.9 + 0.2 * Math.random(), quiet: true }); if (Math.random() < 0.5) E.fire('creak', cr.head(), { v: 2, g: 0.9, delay: 0.4, quiet: true }); if (Math.random() < 0.2) E.fire('grunt', cr.wheelPos, { g: 0.8 }); } }
      // the loaf goes up: the basket rope over the worn coping, hand over hand
      const bk = this.ev(app, 'bakery');
      if (bk && bk.P && this.near(app, bk, 40)) { const up = bk.h - (s.bh ?? bk.h); s.bh = bk.h; if (up > 0.004) { seen.push('bakery'); if (t > (s.rope || 0)) { s.rope = t + 0.62; E.fire('creak', bk.P.edge, { v: 2, g: 0.5, rate: 1.1 + 0.2 * Math.random(), quiet: true }); } } }
    } catch (e) { if (!this.err) { this.err = String(e.message || e); console.warn('audio: scene adapter stopped:', this.err); } }
    this.seen = seen.join(' ');
  }
  probe() { return { scenes: this.seen }; }
}
