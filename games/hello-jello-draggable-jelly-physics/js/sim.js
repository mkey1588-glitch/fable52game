// How the jelly moves: each tetrahedron wants its resting shape and its resting size, softly, and everything
// falls. Pieces rest on the floor and on each other.
import { FACE } from './body.js';

const EDGE = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const CELL = 0.11, TABLE = 1 << 15;
const SHELL = 0.14;         // only jelly this near the surface can be run into
const EDGE_OF_LIGHT = 3.9;  // as far from the middle as anything can get
const STRETCH = 2.2;         // no edge gets longer than this many times its length at rest
const FASTEST = 16;          // nothing goes quicker than this: a new jelly lands at about 13
const PAIRS = 3;            // a corner is watched against this many tetrahedra at most
const NEAR = 0.016;          // a corner this close to another piece's surface is watched as touching it
const EASE = 0.6;            // how fast one piece is eased back out of another
const STILL = 0.13;         // a piece moving slower than this on the whole is going to sleep
const LIVELY = 1.5;         // unless some corner of it is going faster than this
const TACK = 0.2;           // jelly sticks to jelly: this much of any slide between touching pieces goes each step
const DOZE = 0.7;           // after this long
const WEARY = 4;            // seconds a piece can stay awake with nothing new happening to it
const STAY = 0.015;          // a piece whose middle has moved less than this
const LINGER = 1.2;         // for this long is staying where it is
const ROUSE = 0.12;         // and something touching it faster than this wakes it

export class Sim {
    constructor(body, o = {}) {
        this.body = body;
        this.gravity = o.gravity ?? 58;
        this.mu = o.mu ?? 130;                  // how hard it resists changing shape
        this.lambda = o.lambda ?? 3000;         // how hard it resists changing size
        this.substeps = o.substeps ?? 8;
        this.wobble = o.wobble ?? 0.27;         // how fast a wobble dies, each frame
        this.air = o.air ?? 0.35;
        this.grip = o.grip ?? 0.9;              // on the floor
        this.slip = o.slip ?? 0.35;             // piece on piece
        this.cv = new Int32Array(8192);
        this.ct = new Int32Array(8192);
        this.contacts = 0;
        this.start = new Int32Array(TABLE + 1);
        this.mid = new Int32Array(TABLE);
        this.upTo = new Int32Array(TABLE);
        this.downTo = new Int32Array(TABLE);
        this.pairs = new Uint8Array(body.maxV);
        this.snooze = new Uint8Array(body.maxV);    // by corner: its piece was asleep at the last step
        this.known = 0;                             // how many corners there were then
        this.builds = -1;
        this.entries = new Int32Array(body.maxV);
        this.cellOf = new Int32Array(body.maxV);
        this.seen = new Int32Array(body.maxV).fill(-1);
        this.vcomp = new Int32Array(body.maxV);
        this.vn = new Float32Array(body.maxV * 3);
        this.surf = [];
        this.version = -1;
        this.landed = 0;                        // the hardest anything hit the floor this step
        this.press = null;                      // something hard coming down on it: see squash()
        this.awake = new Uint8Array(64).fill(1);    // by piece: one lying still isn't worked out at all
        this.calm = new Float32Array(64);
        this.fast = new Float32Array(64);       // by piece: its fastest corner's speed, squared
        this.mean = new Float32Array(64);       // and its corners' speed on the whole
        this.count = new Int32Array(64);
        this.retired = new Uint8Array(64);      // by piece: small, landed, and out of the physics for good
        this.quiet = new Float32Array(64);      // by piece: how long since it last made a noise landing
        this.hit = new Float32Array(64);
        this.low = new Float32Array(64);
        this.drift = new Float32Array(192);     // by piece: which way it's going as a whole
        this.going = new Float32Array(64);      // and how fast
        this.centre = new Float32Array(192);    // where its middle is
        this.spot = new Float32Array(192);      // and where that was when it last moved any distance
        this.held = new Float32Array(64);       // and how long ago that was
        this.tired = new Float32Array(64);      // how long it's been awake since anything last disturbed it
        this.stir = 0;                          // how much the jelly's moving on the whole, for the wobble's sound
        this.busy = 0;                          // how many pieces are awake
    }

    // The corners on the surface, and which piece each is in.
    refresh() {
        const b = this.body;
        this.surf.length = 0;
        if (this.retired.length < b.pieces) this.retired = new Uint8Array(b.pieces * 2);
        this.retired.fill(0);
        for (let i = 0; i < b.nV; i++) {
            const list = b.vt[i];
            if (!list.length || b.w[i] === 0) continue;
            const c = this.vcomp[i] = b.comp[list[0]];
            if (b.gone[i]) this.retired[c] = 1;
            else if (b.depth[i] === 0) this.surf.push(i);
        }
        // The pieces aren't the pieces they were: everything's awake.
        if (this.awake.length < b.pieces) {
            this.awake = new Uint8Array(b.pieces * 2);
            this.calm = new Float32Array(b.pieces * 2);
            this.fast = new Float32Array(b.pieces * 2);
            this.quiet = new Float32Array(b.pieces * 2);
            this.hit = new Float32Array(b.pieces * 2);
            this.low = new Float32Array(b.pieces * 2);
            this.drift = new Float32Array(b.pieces * 6);
            this.going = new Float32Array(b.pieces * 2);
            this.centre = new Float32Array(b.pieces * 6);
            this.spot = new Float32Array(b.pieces * 6);
            this.held = new Float32Array(b.pieces * 2);
            this.tired = new Float32Array(b.pieces * 2);
            this.mean = new Float32Array(b.pieces * 2);
            this.count = new Int32Array(b.pieces * 2);
        }
        // The pieces aren't the pieces they were. One is awake if any of it was awake before, or is new, or is
        // on the cut being made now. The rest sleep on: cutting one piece doesn't wake a floor full of others.
        if (this.builds !== b.builds) { this.builds = b.builds; this.known = 0; }
        const { awake, retired, snooze, vcomp } = this;
        awake.fill(0);
        for (let i = 0; i < b.nV; i++) {
            if (b.w[i] === 0 || !b.vt[i].length) continue;
            const c = vcomp[i];
            if (!retired[c] && (i >= this.known || !snooze[i] || (b.stroke && b.sheet[i] === b.stroke))) awake[c] = 1;
        }
        this.calm.fill(0);
        // A new jelly's first landing always sounds. After a cut, nothing sounds for a moment, so a piece that
        // was already down doesn't.
        this.quiet.fill(this.known ? 0.3 : 1);
        this.held.fill(0);
        this.tired.fill(0);
        this.spot.fill(1e9);
        this.version = b.version;
    }

    // Everything's up, except the bits that have left for good.
    wake() {
        for (let c = 0; c < this.awake.length; c++) this.awake[c] = this.retired[c] ? 0 : 1;
        this.calm.fill(0);
        this.tired.fill(0);
    }

    step(dt) {
        const b = this.body, n = this.substeps, h = dt / n;
        if (this.version !== b.version) { this.refresh(); this.busy = b.pieces; this.tick = 0; }
        // With a lot of jelly about, look for what's touching what every other step.
        if (b.live < 12000 || !(this.tick++ & 1)) this.find();
        this.landed = 0;
        this.hit.fill(0, 0, b.pieces);
        const { x, p, v, w } = b, g = this.gravity * h, nV = b.nV, { awake, vcomp, fast, calm } = this;
        const air = Math.max(0, 1 - this.air * h);
        for (let s = 0; s < n; s++) {
            for (let i = 0; i < nV; i++) {
                if (w[i] === 0 || !awake[vcomp[i]]) continue;
                const k = i * 3;
                v[k + 1] -= g;
                p[k] = x[k]; p[k + 1] = x[k + 1]; p[k + 2] = x[k + 2];
                x[k] += v[k] * h; x[k + 1] += v[k + 1] * h; x[k + 2] += v[k + 2] * h;
            }
            this.shape(h);
            this.touch(h);
            if (this.press) this.squash((s + 1) / n);
            this.floor();
            const ih = 1 / h;
            for (let i = 0; i < nV; i++) {
                if (w[i] === 0 || !awake[vcomp[i]]) continue;
                const k = i * 3;
                let vx = (x[k] - p[k]) * ih, vy = (x[k + 1] - p[k + 1]) * ih, vz = (x[k + 2] - p[k + 2]) * ih;
                const sp = vx * vx + vy * vy + vz * vz;
                if (sp > FASTEST * FASTEST) { const c = FASTEST / Math.sqrt(sp); vx *= c; vy *= c; vz *= c; }
                v[k] = vx * air; v[k + 1] = vy * air; v[k + 2] = vz * air;
            }
        }
        this.settle();

        // A piece that's stopped moving goes to sleep, and costs nothing until something stirs it.
        // Stopped means stopped on the whole: a couple of corners on a sliver always tremble, and a piece under
        // another's weight shimmers a little, too little to see.
        const { mean, count, low, hit, quiet, retired, snooze, drift, centre, spot, held, tired } = this;
        // A landing is a piece that was moving, on the whole, coming down on the floor: not a corner trembling
        // on it. And one piece makes the noise once, not again and again.
        for (let c = 0; c < b.pieces; c++) {
            quiet[c] += dt;
            if (hit[c] > 0.006 && mean[c] > 0.5 && quiet[c] > 0.5) {
                if (hit[c] > this.landed) this.landed = hit[c];
                quiet[c] = 0;
            }
        }
        fast.fill(0, 0, b.pieces);
        mean.fill(0, 0, b.pieces);
        count.fill(0, 0, b.pieces);
        low.fill(Infinity, 0, b.pieces);
        drift.fill(0, 0, b.pieces * 3);
        centre.fill(0, 0, b.pieces * 3);
        for (let i = 0; i < nV; i++) {
            if (w[i] === 0) continue;
            const k = i * 3, sp = v[k] * v[k] + v[k + 1] * v[k + 1] + v[k + 2] * v[k + 2], c = vcomp[i];
            if (sp > fast[c]) fast[c] = sp;
            if (x[k + 1] < low[c]) low[c] = x[k + 1];
            mean[c] += sp;
            count[c]++;
            drift[c * 3] += v[k]; drift[c * 3 + 1] += v[k + 1]; drift[c * 3 + 2] += v[k + 2];
            centre[c * 3] += x[k]; centre[c * 3 + 1] += x[k + 1]; centre[c * 3 + 2] += x[k + 2];
        }
        this.busy = 0;
        let stir = 0, all = 0;
        for (let c = 0; c < b.pieces; c++) {
            mean[c] = count[c] ? Math.sqrt(mean[c] / count[c]) : 0;
            all += count[c];
            if (!awake[c]) { mean[c] = 0; continue; }
            stir += mean[c] * count[c];
            // Still, or going nowhere: a piece wedged in a heap can shiver for ever without its middle moving at
            // all, and that's stopped too. A wobble's middle moves.
            const going = this.going[c] = Math.hypot(drift[c * 3], drift[c * 3 + 1], drift[c * 3 + 2]) / count[c];
            const bit = b.locked[c], small = bit && low[c] < 0.05;
            // And however it shivers, a piece whose middle hasn't moved from the spot for a while is where
            // it's going to stay.
            const k = c * 3, cx = centre[k] / count[c], cy = centre[k + 1] / count[c], cz = centre[k + 2] / count[c];
            if (Math.hypot(cx - spot[k], cy - spot[k + 1], cz - spot[k + 2]) > STAY) { spot[k] = cx; spot[k + 1] = cy; spot[k + 2] = cz; held[c] = 0; } else held[c] += dt;
            // And nothing here takes more than a few seconds: whatever's still at it after that is winding down.
            tired[c] += dt;
            const still = (mean[c] < STILL && fast[c] < LIVELY * LIVELY) || (going < (bit ? 0.2 : 0.04) && mean[c] < (bit ? 2 : 0.6)) || (held[c] > LINGER && mean[c] < 1.2) || tired[c] > WEARY;
            calm[c] = still ? calm[c] + dt : 0;
            if (calm[c] <= (bit ? DOZE * 0.6 : DOZE)) { this.busy++; continue; }
            awake[c] = 0;
            // A piece too small to cut that's come to rest on the floor is finished with: it's never worked out
            // again, and nothing bumps into it.
            if (small) {
                retired[c] = 1;
                for (let i = 0; i < nV; i++) if (w[i] !== 0 && vcomp[i] === c) b.gone[i] = 1;
                this.surf = this.surf.filter(i => vcomp[i] !== c);
            }
        }
        this.stir = all ? stir / all : 0;
        this.known = nV;
        // On its way to sleep a piece is slowed more and more, so the last of a wobble fades out rather than
        // stopping dead.
        for (let i = 0; i < nV; i++) {
            if (w[i] === 0) continue;
            const k = i * 3, c = vcomp[i];
            snooze[i] = awake[c] ? 0 : 1;
            if (!awake[c]) v[k] = v[k + 1] = v[k + 2] = 0;
            else if (calm[c] > 0 || b.locked[c]) {
                // A bit too small to cut is always a little sluggish: it falls as fast, but doesn't rattle about.
                const slow = Math.min(b.locked[c] ? 0.9 : 1, 1 - 0.3 * Math.min(1, calm[c] / DOZE));
                v[k] *= slow; v[k + 1] *= slow; v[k + 2] *= slow;
            }
        }
    }

    // Every tetrahedron pulls its corners towards its resting shape, then its resting size.
    shape(h) {
        const b = this.body, { tv, x, w, B, vol, alive, comp } = b, awake = this.awake;
        const aD = 1 / (this.mu * h * h), aH = 1 / (this.lambda * h * h), gamma = 1 + this.mu / this.lambda;
        for (let t = 0, nT = b.nT; t < nT; t++) {
            const V = vol[t];
            if (!alive[t] || V < 1e-9 || !awake[comp[t]]) continue;
            const i0 = tv[4 * t] * 3, i1 = tv[4 * t + 1] * 3, i2 = tv[4 * t + 2] * 3, i3 = tv[4 * t + 3] * 3;
            const w0 = w[i0 / 3], w1 = w[i1 / 3], w2 = w[i2 / 3], w3 = w[i3 / 3];
            const o = t * 9;
            const b00 = B[o], b01 = B[o + 1], b02 = B[o + 2], b10 = B[o + 3], b11 = B[o + 4], b12 = B[o + 5], b20 = B[o + 6], b21 = B[o + 7], b22 = B[o + 8];

            // Shape.
            let ax = x[i1] - x[i0], ay = x[i1 + 1] - x[i0 + 1], az = x[i1 + 2] - x[i0 + 2];
            let bx = x[i2] - x[i0], by = x[i2 + 1] - x[i0 + 1], bz = x[i2 + 2] - x[i0 + 2];
            let cx = x[i3] - x[i0], cy = x[i3 + 1] - x[i0 + 1], cz = x[i3 + 2] - x[i0 + 2];
            let f00 = ax * b00 + bx * b10 + cx * b20, f01 = ax * b01 + bx * b11 + cx * b21, f02 = ax * b02 + bx * b12 + cx * b22;
            let f10 = ay * b00 + by * b10 + cy * b20, f11 = ay * b01 + by * b11 + cy * b21, f12 = ay * b02 + by * b12 + cy * b22;
            let f20 = az * b00 + bz * b10 + cz * b20, f21 = az * b01 + bz * b11 + cz * b21, f22 = az * b02 + bz * b12 + cz * b22;
            const C = Math.sqrt(f00 * f00 + f01 * f01 + f02 * f02 + f10 * f10 + f11 * f11 + f12 * f12 + f20 * f20 + f21 * f21 + f22 * f22);
            if (C > 1e-9) {
                // The pull on corners 1, 2 and 3; corner 0 takes the opposite of all three.
                const g1x = f00 * b00 + f01 * b01 + f02 * b02, g1y = f10 * b00 + f11 * b01 + f12 * b02, g1z = f20 * b00 + f21 * b01 + f22 * b02;
                const g2x = f00 * b10 + f01 * b11 + f02 * b12, g2y = f10 * b10 + f11 * b11 + f12 * b12, g2z = f20 * b10 + f21 * b11 + f22 * b12;
                const g3x = f00 * b20 + f01 * b21 + f02 * b22, g3y = f10 * b20 + f11 * b21 + f12 * b22, g3z = f20 * b20 + f21 * b21 + f22 * b22;
                const g0x = -g1x - g2x - g3x, g0y = -g1y - g2y - g3y, g0z = -g1z - g2z - g3z;
                // The gradients above are C times the true ones.
                const sum = (w0 * (g0x * g0x + g0y * g0y + g0z * g0z) + w1 * (g1x * g1x + g1y * g1y + g1z * g1z) + w2 * (g2x * g2x + g2y * g2y + g2z * g2z) + w3 * (g3x * g3x + g3y * g3y + g3z * g3z)) / (C * C);
                const l = -C / (sum + aD / V) / C;
                x[i0] += w0 * l * g0x; x[i0 + 1] += w0 * l * g0y; x[i0 + 2] += w0 * l * g0z;
                x[i1] += w1 * l * g1x; x[i1 + 1] += w1 * l * g1y; x[i1 + 2] += w1 * l * g1z;
                x[i2] += w2 * l * g2x; x[i2 + 1] += w2 * l * g2y; x[i2 + 2] += w2 * l * g2z;
                x[i3] += w3 * l * g3x; x[i3 + 1] += w3 * l * g3y; x[i3 + 2] += w3 * l * g3z;
            }

            // Size.
            ax = x[i1] - x[i0]; ay = x[i1 + 1] - x[i0 + 1]; az = x[i1 + 2] - x[i0 + 2];
            bx = x[i2] - x[i0]; by = x[i2 + 1] - x[i0 + 1]; bz = x[i2 + 2] - x[i0 + 2];
            cx = x[i3] - x[i0]; cy = x[i3 + 1] - x[i0 + 1]; cz = x[i3 + 2] - x[i0 + 2];
            f00 = ax * b00 + bx * b10 + cx * b20; f01 = ax * b01 + bx * b11 + cx * b21; f02 = ax * b02 + bx * b12 + cx * b22;
            f10 = ay * b00 + by * b10 + cy * b20; f11 = ay * b01 + by * b11 + cy * b21; f12 = ay * b02 + by * b12 + cy * b22;
            f20 = az * b00 + bz * b10 + cz * b20; f21 = az * b01 + bz * b11 + cz * b21; f22 = az * b02 + bz * b12 + cz * b22;
            // The cofactors of F: how its size changes as each entry does.
            const p00 = f11 * f22 - f12 * f21, p01 = f12 * f20 - f10 * f22, p02 = f10 * f21 - f11 * f20;
            const p10 = f02 * f21 - f01 * f22, p11 = f00 * f22 - f02 * f20, p12 = f01 * f20 - f00 * f21;
            const p20 = f01 * f12 - f02 * f11, p21 = f02 * f10 - f00 * f12, p22 = f00 * f11 - f01 * f10;
            const J = f00 * p00 + f01 * p01 + f02 * p02;
            const h1x = p00 * b00 + p01 * b01 + p02 * b02, h1y = p10 * b00 + p11 * b01 + p12 * b02, h1z = p20 * b00 + p21 * b01 + p22 * b02;
            const h2x = p00 * b10 + p01 * b11 + p02 * b12, h2y = p10 * b10 + p11 * b11 + p12 * b12, h2z = p20 * b10 + p21 * b11 + p22 * b12;
            const h3x = p00 * b20 + p01 * b21 + p02 * b22, h3y = p10 * b20 + p11 * b21 + p12 * b22, h3z = p20 * b20 + p21 * b21 + p22 * b22;
            const h0x = -h1x - h2x - h3x, h0y = -h1y - h2y - h3y, h0z = -h1z - h2z - h3z;
            const sum = w0 * (h0x * h0x + h0y * h0y + h0z * h0z) + w1 * (h1x * h1x + h1y * h1y + h1z * h1z) + w2 * (h2x * h2x + h2y * h2y + h2z * h2z) + w3 * (h3x * h3x + h3y * h3y + h3z * h3z);
            if (sum < 1e-12) continue;
            const l = -(J - gamma) / (sum + aH / V);
            x[i0] += w0 * l * h0x; x[i0 + 1] += w0 * l * h0y; x[i0 + 2] += w0 * l * h0z;
            x[i1] += w1 * l * h1x; x[i1 + 1] += w1 * l * h1y; x[i1 + 2] += w1 * l * h1z;
            x[i2] += w2 * l * h2x; x[i2 + 1] += w2 * l * h2y; x[i2 + 2] += w2 * l * h2z;
            x[i3] += w3 * l * h3x; x[i3 + 1] += w3 * l * h3y; x[i3 + 2] += w3 * l * h3z;
        }
    }

    // Something hard coming down: this.press = { x, z, hx, hz, round, side, from, to }, a flat face that wide (a
    // circle of radius hx if round) whose height goes from `from` to `to` over this step. Nothing stays above
    // the face inside its outline: jelly under it is pushed down, and jelly that's come in at its side is
    // pushed back out.
    squash(k) {
        const q = this.press, b = this.body, { x, p, w, gone } = b, { awake, vcomp, calm, tired, held } = this;
        const y = q.from + (q.to - q.from) * k;
        // Once it's stopped, what's under it is left to settle and go to sleep like anything else.
        const moving = Math.abs(q.to - q.from) > 1e-5;
        q.touched = 0;
        for (let i = 0, n = b.nV; i < n; i++) {
            if (w[i] === 0 || gone[i]) continue;
            const j = i * 3, over = x[j + 1] - y;
            if (over <= 0) continue;
            const dx = x[j] - q.x, dz = x[j + 2] - q.z;
            let edge;
            if (q.round) { edge = q.hx - Math.hypot(dx, dz); } else edge = Math.min(q.hx - Math.abs(dx), q.hz - Math.abs(dz));
            if (edge <= 0) continue;
            const c = vcomp[i];
            q.touched++;
            // Asleep under it: up it gets, and it's pressed from the next moment on.
            if (!awake[c]) { if (moving) { awake[c] = 1; calm[c] = tired[c] = held[c] = 0; } continue; }
            if (moving) calm[c] = tired[c] = held[c] = 0;
            if (q.side || over > 0.12 + edge * 2) {
                // Well up its side and near the edge, or under something that's going all the way down: out
                // sideways.
                if (q.round) {
                    const d = Math.hypot(dx, dz) || 1e-6, s = q.hx / d;
                    x[j] = q.x + dx * s; x[j + 2] = q.z + dz * s;
                } else if (q.hx - Math.abs(dx) < q.hz - Math.abs(dz)) x[j] = q.x + (dx < 0 ? -q.hx : q.hx);
                else x[j + 2] = q.z + (dz < 0 ? -q.hz : q.hz);
            } else {
                // Under it: down, and it doesn't slide about freely against the face.
                x[j + 1] = y;
                x[j] = p[j] + (x[j] - p[j]) * 0.85; x[j + 2] = p[j + 2] + (x[j + 2] - p[j + 2]) * 0.85;
            }
        }
    }

    // The floor: nothing goes through it, and it grips.
    floor() {
        const b = this.body, { x, p, w } = b, grip = this.grip, { awake, vcomp } = this;
        for (let i = 0, n = b.nV; i < n; i++) {
            const k = i * 3, y = x[k + 1];
            if (w[i] === 0 || !awake[vcomp[i]]) continue;
            // Nothing slides off out of the light.
            if (x[k] > 2.4 || x[k] < -2.4 || x[k + 2] > 2.4 || x[k + 2] < -2.4) {
                const r = Math.hypot(x[k], x[k + 2]);
                if (r > EDGE_OF_LIGHT) { const s = EDGE_OF_LIGHT / r; x[k] *= s; x[k + 2] *= s; }
            }
            if (y >= 0) continue;
            const fall = p[k + 1] - y;
            if (p[k + 1] > 1e-4 && fall > this.hit[vcomp[i]]) this.hit[vcomp[i]] = fall;
            x[k + 1] = 0;
            const dx = x[k] - p[k], dz = x[k + 2] - p[k + 2], d = Math.hypot(dx, dz), hold = -y * grip;
            if (d <= hold) { x[k] = p[k]; x[k + 2] = p[k + 2]; } else { const s = hold / d; x[k] -= dx * s; x[k + 2] -= dz * s; }
        }
    }

    // Finds every surface corner that's inside some other bit of jelly.
    find() {
        const b = this.body, { tv, x, v, w, alive, sheet, vol, depth } = b;
        const { start, entries, cellOf, surf, seen, vcomp, awake, pairs } = this;
        for (const i of surf) pairs[i] = 0;
        const hash = (ix, iy, iz) => (Math.imul(ix, 92837111) ^ Math.imul(iy, 689287499) ^ Math.imul(iz, 283923481)) & (TABLE - 1);
        const inv = 1 / CELL;
        // Each cell lists its awake corners first, then the sleeping ones: jelly that's asleep only needs to
        // look at what's awake.
        const { mid, upTo, downTo } = this;
        start.fill(0);
        upTo.fill(0);
        for (const i of surf) {
            const c = hash(Math.floor(x[i * 3] * inv), Math.floor(x[i * 3 + 1] * inv), Math.floor(x[i * 3 + 2] * inv));
            cellOf[i] = c;
            start[c]++;
            if (awake[vcomp[i]]) upTo[c]++;
        }
        let run = 0;
        for (let c = 0; c < TABLE; c++) {
            const n = start[c];
            start[c] = run;
            mid[c] = downTo[c] = run + upTo[c];
            upTo[c] = run;
            run += n;
        }
        start[TABLE] = run;
        for (const i of surf) {
            const c = cellOf[i];
            if (awake[vcomp[i]]) entries[upTo[c]++] = i; else entries[downTo[c]++] = i;
        }

        this.contacts = 0;
        if ((b.pieces < 2 && !b.stroke) || !this.busy) return;

        // Which way the surface faces at each of its corners.
        const vn = this.vn, nb = b.nb;
        for (const i of surf) vn[i * 3] = vn[i * 3 + 1] = vn[i * 3 + 2] = 0;
        for (let t = 0, nT = b.nT; t < nT; t++) {
            if (!alive[t]) continue;
            for (let f = 0; f < 4; f++) {
                if (nb[4 * t + f] >= 0) continue;
                const i = tv[4 * t + FACE[f][0]] * 3, j = tv[4 * t + FACE[f][1]] * 3, k = tv[4 * t + FACE[f][2]] * 3;
                const ux = x[j] - x[i], uy = x[j + 1] - x[i + 1], uz = x[j + 2] - x[i + 2];
                const wx = x[k] - x[i], wy = x[k + 1] - x[i + 1], wz = x[k + 2] - x[i + 2];
                const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
                vn[i] += nx; vn[i + 1] += ny; vn[i + 2] += nz;
                vn[j] += nx; vn[j + 1] += ny; vn[j + 2] += nz;
                vn[k] += nx; vn[k + 1] += ny; vn[k + 2] += nz;
            }
        }
        for (let t = 0, nT = b.nT; t < nT; t++) {
            if (!alive[t] || vol[t] < 1e-9) continue;
            const a = tv[4 * t], bb = tv[4 * t + 1], c = tv[4 * t + 2], d = tv[4 * t + 3];
            if (this.retired[b.comp[t]] || (depth[a] > SHELL && depth[bb] > SHELL && depth[c] > SHELL && depth[d] > SHELL)) continue;
            const i0 = a * 3, i1 = bb * 3, i2 = c * 3, i3 = d * 3;
            const lx = Math.min(x[i0], x[i1], x[i2], x[i3]) - NEAR, hx = Math.max(x[i0], x[i1], x[i2], x[i3]) + NEAR;
            const ly = Math.min(x[i0 + 1], x[i1 + 1], x[i2 + 1], x[i3 + 1]) - NEAR, hy = Math.max(x[i0 + 1], x[i1 + 1], x[i2 + 1], x[i3 + 1]) + NEAR;
            const lz = Math.min(x[i0 + 2], x[i1 + 2], x[i2 + 2], x[i3 + 2]) - NEAR, hz = Math.max(x[i0 + 2], x[i1 + 2], x[i2 + 2], x[i3 + 2]) + NEAR;
            const piece = b.comp[t], up = awake[piece];
            let ready = false, det = 0, ux = 0, uy = 0, uz = 0, vx = 0, vy = 0, vz = 0, wx = 0, wy = 0, wz = 0, m0 = 0, m1 = 0, m2 = 0, m3 = 0;
            const x1 = Math.floor(hx * inv), y1 = Math.floor(hy * inv), z1 = Math.floor(hz * inv);
            for (let ix = Math.floor(lx * inv); ix <= x1; ix++) for (let iy = Math.floor(ly * inv); iy <= y1; iy++) for (let iz = Math.floor(lz * inv); iz <= z1; iz++) {
                const cell = hash(ix, iy, iz);
                for (let e = start[cell], end = up ? start[cell + 1] : mid[cell]; e < end; e++) {
                    const q = entries[e];
                    if (seen[q] === t) continue;
                    seen[q] = t;
                    if (q === a || q === bb || q === c || q === d) continue;
                    // Only one piece against another. The two sides of a slit in one piece are let pass through
                    // each other: they're joined, so they can't go far, and holding them apart is what kept a
                    // much-cut jelly shivering.
                    const other = vcomp[q];
                    if (other === piece) continue;
                    if (!awake[piece] && !awake[other]) continue;
                    const k = q * 3, px = x[k], py = x[k + 1], pz = x[k + 2];
                    if (px < lx || px > hx || py < ly || py > hy || pz < lz || pz > hz) continue;
                    if (!ready) {
                        const ax = x[i1] - x[i0], ay = x[i1 + 1] - x[i0 + 1], az = x[i1 + 2] - x[i0 + 2];
                        const bx = x[i2] - x[i0], by = x[i2 + 1] - x[i0 + 1], bz = x[i2 + 2] - x[i0 + 2];
                        const cx = x[i3] - x[i0], cy = x[i3 + 1] - x[i0 + 1], cz = x[i3 + 2] - x[i0 + 2];
                        ux = by * cz - bz * cy; uy = bz * cx - bx * cz; uz = bx * cy - by * cx;
                        vx = cy * az - cz * ay; vy = cz * ax - cx * az; vz = cx * ay - cy * ax;
                        wx = ay * bz - az * by; wy = az * bx - ax * bz; wz = ax * by - ay * bx;
                        det = ax * ux + ay * uy + az * uz;
                        ready = true;
                        // A corner just outside an open face counts as touching it, so one resting there is held
                        // every step. Found only once it had sunk in, it fell in and was pushed out again for ever.
                        const o0 = nb[4 * t] < 0, o1 = nb[4 * t + 1] < 0, o2 = nb[4 * t + 2] < 0, o3 = nb[4 * t + 3] < 0;
                        const side = o0 || o1 || o2 || o3 ? -0.06 : 0, near = det > 1e-12 ? -NEAR / det : 0;
                        m0 = o0 ? near * Math.hypot(ux + vx + wx, uy + vy + wy, uz + vz + wz) : side;
                        m1 = o1 ? near * Math.hypot(ux, uy, uz) : side;
                        m2 = o2 ? near * Math.hypot(vx, vy, vz) : side;
                        m3 = o3 ? near * Math.hypot(wx, wy, wz) : side;
                    }
                    if (det < 1e-12) continue;
                    const rx = px - x[i0], ry = py - x[i0 + 1], rz = pz - x[i0 + 2];
                    const l1 = (rx * ux + ry * uy + rz * uz) / det, l2 = (rx * vx + ry * vy + rz * vz) / det, l3 = (rx * wx + ry * wy + rz * wz) / det;
                    if (l1 < m1 || l2 < m2 || l3 < m3 || 1 - l1 - l2 - l3 < m0) continue;
                    if (pairs[q] >= PAIRS) continue;
                    pairs[q]++;
                    // Something lively lands on something asleep: it wakes.
                    // Lively means going somewhere, or wobbling hard: a piece shivering where it lies wakes nobody.
                    // Nor does a little bit landing on a big piece.
                    const lively = awake[other] ? other : piece, dozing = awake[other] ? piece : other;
                    if (awake[piece] !== awake[other] && (this.going[lively] > ROUSE || this.mean[lively] > 0.8) && (!b.locked[lively] || b.locked[dozing])) {
                        awake[piece] = awake[other] = 1;
                        this.calm[piece] = this.calm[other] = 0;
                        this.tired[dozing] = 0;
                    }
                    if (this.contacts === this.cv.length) {
                        const cv = new Int32Array(this.cv.length * 2), ct = new Int32Array(this.cv.length * 2);
                        cv.set(this.cv); ct.set(this.ct);
                        this.cv = cv; this.ct = ct;
                    }
                    this.cv[this.contacts] = q;
                    this.ct[this.contacts++] = t;
                }
            }
        }
    }

    // Pushes each of those corners back out, and the jelly it was in the other way.
    touch(h) {
        const b = this.body, { tv, nb, x, p, comp } = b, slip = this.slip, { awake, vcomp, vn } = this;
        // Whatever's asleep stays put, as if it weighed the earth.
        const w = this.W ??= new Float64Array(5);
        const G = this.G ??= new Float64Array(12), L = this.L ??= new Float64Array(4), I = this.I ??= new Int32Array(4), Wt = this.Wt ??= new Float64Array(4);
        for (let n = 0; n < this.contacts; n++) {
            const q = this.cv[n], t = this.ct[n], k = q * 3;
            I[0] = tv[4 * t] * 3; I[1] = tv[4 * t + 1] * 3; I[2] = tv[4 * t + 2] * 3; I[3] = tv[4 * t + 3] * 3;
            const i0 = I[0], i1 = I[1], i2 = I[2], i3 = I[3];
            const up = awake[comp[t]];
            for (let f = 0; f < 4; f++) w[f] = up ? b.w[I[f] / 3] : 0;
            w[4] = awake[vcomp[q]] ? b.w[q] : 0;
            const ax = x[i1] - x[i0], ay = x[i1 + 1] - x[i0 + 1], az = x[i1 + 2] - x[i0 + 2];
            const bx = x[i2] - x[i0], by = x[i2 + 1] - x[i0 + 1], bz = x[i2 + 2] - x[i0 + 2];
            const cx = x[i3] - x[i0], cy = x[i3 + 1] - x[i0 + 1], cz = x[i3 + 2] - x[i0 + 2];
            const ux = by * cz - bz * cy, uy = bz * cx - bx * cz, uz = bx * cy - by * cx;
            const det = ax * ux + ay * uy + az * uz;
            if (det < 1e-12) continue;
            const s = 1 / det;
            G[3] = ux * s; G[4] = uy * s; G[5] = uz * s;
            G[6] = (cy * az - cz * ay) * s; G[7] = (cz * ax - cx * az) * s; G[8] = (cx * ay - cy * ax) * s;
            G[9] = (ay * bz - az * by) * s; G[10] = (az * bx - ax * bz) * s; G[11] = (ax * by - ay * bx) * s;
            G[0] = -G[3] - G[6] - G[9]; G[1] = -G[4] - G[7] - G[10]; G[2] = -G[5] - G[8] - G[11];
            const rx = x[k] - x[i0], ry = x[k + 1] - x[i0 + 1], rz = x[k + 2] - x[i0 + 2];
            L[1] = rx * G[3] + ry * G[4] + rz * G[5];
            L[2] = rx * G[6] + ry * G[7] + rz * G[8];
            L[3] = rx * G[9] + ry * G[10] + rz * G[11];
            L[0] = 1 - L[1] - L[2] - L[3];
            if (L[0] < 0 || L[1] < 0 || L[2] < 0 || L[3] < 0) continue;

            // Out through the nearest open face that faces the corner's own surface: two surfaces that touch look
            // at each other. Without that, a corner pressed into a thin wedge was sent out through its far side.
            let qx = vn[k], qy = vn[k + 1], qz = vn[k + 2];
            const ql = Math.hypot(qx, qy, qz);
            if (ql < 1e-12) continue;
            qx /= ql; qy /= ql; qz /= ql;
            let nx = 0, ny = 0, nz = 0, dist = Infinity, face = -1;
            for (let f = 0; f < 4; f++) {
                if (nb[4 * t + f] >= 0) continue;
                const gl = Math.hypot(G[f * 3], G[f * 3 + 1], G[f * 3 + 2]);
                const fx = -G[f * 3] / gl, fy = -G[f * 3 + 1] / gl, fz = -G[f * 3 + 2] / gl;
                if (fx * qx + fy * qy + fz * qz > -0.2) continue;
                const d = L[f] / gl;
                if (d < dist) { dist = d; face = f; nx = fx; ny = fy; nz = fz; }
            }
            if (face >= 0) {
                const rest = 1 - L[face];
                for (let f = 0; f < 4; f++) Wt[f] = f === face || rest < 1e-9 ? 0 : L[f] / rest;
            } else continue;        // nothing it can properly leave by: let it be rather than guess
            const wq = w[4];
            let sum = wq;
            for (let f = 0; f < 4; f++) sum += Wt[f] * Wt[f] * w[f];
            if (sum < 1e-12) continue;
            // Stop it going any further in this step, and ease it back out. Shoving it all the way out at once
            // is a kick: a piece resting on another never stopped bouncing.
            let ax2 = x[k] - p[k], ay2 = x[k + 1] - p[k + 1], az2 = x[k + 2] - p[k + 2];
            for (let f = 0; f < 4; f++) {
                const j = I[f];
                ax2 -= Wt[f] * (x[j] - p[j]); ay2 -= Wt[f] * (x[j + 1] - p[j + 1]); az2 -= Wt[f] * (x[j + 2] - p[j + 2]);
            }
            const closing = Math.max(0, -(ax2 * nx + ay2 * ny + az2 * nz));
            const stop = Math.min(dist, closing), push = stop / sum;
            x[k] += nx * push * wq; x[k + 1] += ny * push * wq; x[k + 2] += nz * push * wq;
            for (let f = 0; f < 4; f++) {
                const j = I[f], m = push * Wt[f] * w[f];
                x[j] -= nx * m; x[j + 1] -= ny * m; x[j + 2] -= nz * m;
            }
            // The easing out moves where it was as well as where it is, so it adds no speed at all.
            const ease = Math.min(dist - stop, EASE * h) / sum;
            if (ease > 0) {
                const e = ease * wq;
                x[k] += nx * e; x[k + 1] += ny * e; x[k + 2] += nz * e;
                p[k] += nx * e; p[k + 1] += ny * e; p[k + 2] += nz * e;
                for (let f = 0; f < 4; f++) {
                    const j = I[f], m = ease * Wt[f] * w[f];
                    x[j] -= nx * m; x[j + 1] -= ny * m; x[j + 2] -= nz * m;
                    p[j] -= nx * m; p[j + 1] -= ny * m; p[j + 2] -= nz * m;
                }
            }
            // And they drag on each other as they slide.
            let sx = x[k] - p[k], sy = x[k + 1] - p[k + 1], sz = x[k + 2] - p[k + 2];
            for (let f = 0; f < 4; f++) {
                const j = I[f];
                sx -= Wt[f] * (x[j] - p[j]); sy -= Wt[f] * (x[j + 1] - p[j + 1]); sz -= Wt[f] * (x[j + 2] - p[j + 2]);
            }
            // Jelly sticks to jelly: some of whatever movement there is between them goes, sliding or parting.
            const tack = TACK / sum;
            x[k] -= sx * tack * wq; x[k + 1] -= sy * tack * wq; x[k + 2] -= sz * tack * wq;
            for (let f = 0; f < 4; f++) {
                const j = I[f], m = tack * Wt[f] * w[f];
                x[j] += sx * m; x[j + 1] += sy * m; x[j + 2] += sz * m;
            }
            const keep = 1 - TACK;
            sx *= keep; sy *= keep; sz *= keep;
            const along = sx * nx + sy * ny + sz * nz;
            sx -= along * nx; sy -= along * ny; sz -= along * nz;
            const sl = Math.hypot(sx, sy, sz);
            if (sl < 1e-12) continue;
            const take = Math.min(1, dist * slip / sl) / sum;
            x[k] -= sx * take * wq; x[k + 1] -= sy * take * wq; x[k + 2] -= sz * take * wq;
            for (let f = 0; f < 4; f++) {
                const j = I[f], m = take * Wt[f] * w[f];
                x[j] += sx * m; x[j + 1] += sy * m; x[j + 2] += sz * m;
            }
        }
    }

    // A wobble dies away: along every edge, the two ends lose a little of their speed towards or away from
    // each other. Turning and falling are left alone.
    settle() {
        const b = this.body, { tv, x, x0, v, w, alive, comp } = b, k = this.wobble, awake = this.awake;
        for (let t = 0, nT = b.nT; t < nT; t++) {
            if (!alive[t] || !awake[comp[t]]) continue;
            for (let e = 0; e < 6; e++) {
                const a = tv[4 * t + EDGE[e][0]], c = tv[4 * t + EDGE[e][1]], i = a * 3, j = c * 3;
                const wa = w[a], wc = w[c], ws = wa + wc;
                if (ws === 0) continue;
                const ex = x[j] - x[i], ey = x[j + 1] - x[i + 1], ez = x[j + 2] - x[i + 2];
                const l2 = ex * ex + ey * ey + ez * ez;
                if (l2 < 1e-12) continue;
                let part = k;
                // Nothing stretches to more than a few times its length: jelly would have torn long before. An
                // edge that has is pulled back in, and stops there. This is what keeps slivers from turning to spikes.
                const rx = x0[j] - x0[i], ry = x0[j + 1] - x0[i + 1], rz = x0[j + 2] - x0[i + 2];
                const most = (rx * rx + ry * ry + rz * rz) * STRETCH * STRETCH;
                if (l2 > most) {
                    const pull = (1 - Math.sqrt(most / l2)) / ws;
                    x[i] += ex * pull * wa; x[i + 1] += ey * pull * wa; x[i + 2] += ez * pull * wa;
                    x[j] -= ex * pull * wc; x[j + 1] -= ey * pull * wc; x[j + 2] -= ez * pull * wc;
                    part = 1;
                }
                const s = ((v[j] - v[i]) * ex + (v[j + 1] - v[i + 1]) * ey + (v[j + 2] - v[i + 2]) * ez) / l2 * part / ws;
                v[i] += ex * s * wa; v[i + 1] += ey * s * wa; v[i + 2] += ez * s * wa;
                v[j] -= ex * s * wc; v[j + 1] -= ey * s * wc; v[j + 2] -= ez * s * wc;
            }
        }
    }

    // A prod: everything within reach of a point gets a shove.
    poke(at, dir, reach, speed) {
        const b = this.body, { x, v, w } = b;
        this.wake();
        for (let i = 0; i < b.nV; i++) {
            if (w[i] === 0) continue;
            const k = i * 3, d = Math.hypot(x[k] - at[0], x[k + 1] - at[1], x[k + 2] - at[2]);
            if (d > reach) continue;
            const f = (1 - d / reach) ** 2 * speed;
            v[k] += dir[0] * f; v[k + 1] += dir[1] * f; v[k + 2] += dir[2] * f;
        }
    }
}

export { FACE };
