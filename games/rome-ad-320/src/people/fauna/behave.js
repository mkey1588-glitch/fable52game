// What an animal does between steps. A Mind owns the "act" values of a QuadGait (see qpose.js) and moves them
// towards what the animal is doing now: resting a hind leg, shifting, looking round, shaking off flies, ears that
// follow sounds, a swishing tail, eating (from the ground, a nosebag or a trough), chewing; for dogs sitting,
// lying, scratching, sniffing, panting, wagging; and for all of them a startle.
//   mind.fodder = 1 ground | 2 nosebag | 3 trough (set by whoever feeds it); mind.busy = true: a script decides, the mind only keeps ears and tail alive
//   mind.want = 'sit' | 'lie' | 'scratch' | 'sniff' | 'graze' | 'rest' | 'look' | 'shake' | null   ask for something now
const rnd = (a, b) => a + (b - a) * Math.random(), to = (v, t, k) => v + (t - v) * (k > 1 ? 1 : k);
const DOG = { dog: 1, mastiff: 1 }, VOICE = { horse: 'neigh', mule: 'bray', donkey: 'bray', ox: 'moo', dog: 'bark', mastiff: 'bark' };

export class Mind {
  constructor(g, def) {
    this.g = g; this.def = def; this.dog = !!DOG[def.name]; this.fodder = 0; this.busy = false; this.want = null; this.voice = null;
    this.state = 'stand'; this.left = rnd(1, 5); this.still = 0; this.earT = [rnd(0.5, 3), rnd(0.5, 3)]; this.ear = [[0, 0], [0, 0]]; this.swishT = rnd(2, 8); this.swishOn = 0;
    this.T = { graze: 0, look: 0, lookP: 0, shake: 0, chew: 0, cockK: 0, sit: 0, lie: 0, scratch: 0, sniff: 0, drink: 0, pant: 0, wag: 0, tailUp: 0 };
  }
  startle() { const A = this.g.act; A.startle = 1; this.set('alert', rnd(1.5, 3)); this.voice = Math.random() < 0.4 ? VOICE[this.def.name] : null; }
  set(state, left) {
    const T = this.T, g = this.g, A = g.act; this.state = state; this.left = left;
    T.graze = T.shake = T.sit = T.lie = T.scratch = T.sniff = T.drink = T.cockK = 0; T.look = 0; T.lookP = 0; T.chew = this.fodder === 2 ? 1 : 0; T.pant = 0;
    if (state === 'rest') { if (A.cock < 2 || A.cockK < 0.05) A.cock = Math.random() < 0.5 ? 2 : 3; T.cockK = 1; T.lookP = -0.12; }
    else if (state === 'look') { T.look = rnd(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1); T.lookP = rnd(0, 0.12); }
    else if (state === 'alert') { T.lookP = 0.25; T.look = rnd(-0.5, 0.5); }
    else if (state === 'shake') T.shake = 1;
    else if (state === 'graze') { T.graze = 1; T.chew = 0.6; }
    else if (state === 'chew') { T.chew = 1; T.lookP = this.fodder === 2 ? -0.15 : 0; }
    else if (state === 'drink') { T.drink = 1; }
    else if (state === 'sit') { T.sit = 1; T.pant = Math.random() < 0.5 ? 1 : 0; }
    else if (state === 'lie') { T.lie = 1; T.pant = Math.random() < 0.4 ? 1 : 0; T.lookP = Math.random() < 0.5 ? -0.5 : 0; }
    else if (state === 'scratch') { T.sit = 1; T.scratch = 1; A.cock = Math.random() < 0.5 ? 2 : 3; }
    else if (state === 'sniff') T.sniff = 1;
  }
  // choose what to do next when standing idle
  next() {
    const r = Math.random(), f = this.fodder;
    if (this.want) { const w = this.want; this.want = null; return this.set(w, rnd(4, 9)); }
    if (this.dog) {
      if (this.state === 'sit') return r < 0.3 ? this.set('scratch', rnd(2, 3.5)) : r < 0.6 ? this.set('lie', rnd(8, 30)) : this.set('look', rnd(2, 5));
      if (this.state === 'scratch') return this.set('sit', rnd(3, 8));
      return r < 0.3 ? this.set('sit', rnd(4, 12)) : r < 0.45 ? this.set('lie', rnd(10, 40)) : r < 0.65 ? this.set('sniff', rnd(2, 5)) : r < 0.85 ? this.set('look', rnd(1.5, 4)) : this.set('shake', 0.9);
    }
    if (f === 1 && r < 0.6) return this.set('graze', rnd(6, 16));
    if (f === 3 && r < 0.5) return this.set('drink', rnd(4, 9));
    if (f === 2 && r < 0.5) return this.set('chew', rnd(5, 12));
    if (r < 0.34) return this.set('rest', rnd(8, 30));
    if (r < 0.6) return this.set('look', rnd(2, 6));
    if (r < 0.72) return this.set('shake', rnd(0.7, 1.1));
    if (r < 0.82 && this.def.name !== 'pig') return this.set('chew', rnd(3, 8));
    return this.set('stand', rnd(2, 7));
  }
  update(dt, b) {
    const g = this.g, A = g.act, T = this.T, moving = g.va > 0.15 || g.v > 0.15;
    if (A.startle > 0) A.startle = Math.max(0, A.startle - dt * 1.4);
    if (moving) { this.still = 0; if (this.state !== 'walk') { this.set(this.state === 'sniff' && g.v < 0.9 ? 'sniff' : 'walk', 1e9); if (this.fodder === 2) T.chew = 0.5; } }
    else { this.still += dt; if (this.state === 'walk') this.set('stand', rnd(0.8, 3)); if (!this.busy && (this.left -= dt) < 0) this.next(); }
    // the values ease towards what is wanted; getting up is quicker than settling down
    const k = dt * 2.2;
    A.graze = to(A.graze, T.graze, k * 0.6); A.look = to(A.look, T.look, k * 1.3); A.lookP = to(A.lookP, T.lookP, k); A.shake = to(A.shake, T.shake, dt * 7); A.chew = to(A.chew, T.chew, k);
    A.cockK = to(A.cockK, T.cockK, k * 0.7); A.sit = to(A.sit, T.sit, k * (T.sit ? 0.9 : 1.6)); A.lie = to(A.lie, T.lie, k * (T.lie ? 0.6 : 1.3)); A.scratch = to(A.scratch, T.scratch, dt * 5);
    A.sniff = to(A.sniff, T.sniff, k); A.drink = to(A.drink, T.drink, k * 0.6); A.pant = to(A.pant || 0, T.pant, k); A.wag = to(A.wag || 0, T.wag, dt * 4); A.tailUp = to(A.tailUp, T.tailUp, k);
    // ears: each turns by itself to a sound at the side or behind, then comes back; both go forward when alert, back when vexed
    for (let e = 0; e < 2; e++) {
      if ((this.earT[e] -= dt) < 0) { const on = this.ear[e][0] === 0 && Math.random() < 0.7; this.earT[e] = on ? rnd(0.6, 2.5) : rnd(1.5, 7); this.ear[e][0] = on ? rnd(0.5, 1.5) : 0; this.ear[e][1] = on ? rnd(0, 0.5) : 0; }
      const a = e ? A.earR : A.earL, al = this.state === 'alert' || A.startle > 0.1; a[0] = to(a[0], al ? -0.15 : this.ear[e][0], dt * 9); a[1] = to(a[1], al ? -0.12 : this.ear[e][1] + (this.state === 'rest' ? 0.3 : 0), dt * 9);
    }
    // the tail: a few swishes now and then (more often standing in the sun with the flies)
    if ((this.swishT -= dt) < 0) { this.swishOn = this.swishOn ? 0 : 1; this.swishT = this.swishOn ? rnd(0.5, 1.4) : rnd(moving ? 6 : 2.5, moving ? 16 : 9); }
    A.swish = to(A.swish, this.dog ? 0 : this.swishOn, dt * 6);
    if (this.dog) T.wag = this.state === 'look' || this.state === 'alert' ? 1 : 0;
    if (!this.voice && !moving && this.state === 'look' && Math.random() < dt * 0.02) this.voice = VOICE[this.def.name] || null;
  }
}
