// The jellies' eyes: a pair on each. Every eye is pinned to a spot in its jelly and rides it, whatever happens to
// that bit. They watch the pointer, widen when the knife comes out, screw shut when it bites, blink, and nod off
// when nothing's happened for a while.
//
// Cut the jelly away from round an eye until the lump it's left in is hardly bigger than the eye, and it comes
// out: a ball that bounces, rolls about the floor, and then turns to look at you.
import { FLAVOURS } from './world.js';
import { mix } from './math.js';

const REACH = 0.8;          // how far round an eye can turn, in radians
const ROOM = 2.7;           // an eye comes out of a lump less than this many eyes across
const FALL = 58;            // how fast a loose eye falls: as the jelly does
const BOUNCE = 0.38;        // how much of its speed it keeps off the floor
const EDGE = 3.6;           // as far from the middle as one can roll
const FRONT = 1.75;         // and as far towards you
const rand = (a, b) => a + Math.random() * (b - a);

export function createEyes(body) {
    const eyes = [], events = [], F = new Float64Array(9), p = [0, 0, 0];
    let fear = 0, blink = 0, nextBlink = rand(1.5, 4), flinch = 0, start = 0;
    let stare = null, stareFor = 0, wander = [0, 1, 4], nextWander = 0, doze = 0;

    // Two-thirds of the way up the front of each jelly, set a little way in so each sits in it like a marble.
    function place(list) {
        eyes.length = 0;
        for (const j of list) {
            const first = eyes.length;
            for (const side of [-1, 1]) {
                j.at(0.5 + side * j.eyes.gap, j.eyes.up, 1, p);
                const size = j.eyes.size, anchor = body.anchor([p[0], p[1], p[2] - size * 0.375]);
                eyes.push({
                    anchor, side, size, mate: first + (side < 0 ? 1 : 0), skin: FLAVOURS[j.flavour].skin, shock: 0, apart: false,
                    // The size of lump it'll stay in: a column through the jelly, front to back, not much wider
                    // or taller than the eye. That takes cutting on every side of it.
                    hold: (ROOM * size) ** 2 * j.hz * 1.8, loose: null,
                    at: [0, 0, 0], basis: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), gaze: [0, 0, 1], pupil: 0.27, lids: [0.95, 1.1, 0]
                });
            }
        }
        fear = flinch = start = doze = 0;
        events.length = 0;
    }

    // The knife bit: shut tight for a moment.
    const wince = (t = 0.22) => { flinch = Math.max(flinch, t); };
    // Something worth a look.
    const look = (at, t = 1) => { stare = at; stareFor = t; };
    // Woken with a start: wide open, all at once.
    const jump = (t = 0.9) => { start = t; doze = 0; };

    // sleepy: 0 wide awake, 1 fast asleep.
    function update(dt, { target, pressed, cutting, sleepy = 0, surf = null }) {
        const want = cutting ? 1 : pressed ? 0.55 : 0;
        fear += (want - fear) * Math.min(1, (want > fear ? 14 : 2.2) * dt);
        doze += (sleepy - doze) * Math.min(1, (sleepy > doze ? 0.9 : 12) * dt);
        flinch -= dt;
        start -= dt;
        stareFor -= dt;
        nextBlink -= dt;
        if (nextBlink < 0) { blink = doze > 0.3 ? 0.4 : 0.14; nextBlink = fear > 0.4 ? rand(0.6, 1.6) : doze > 0.3 ? rand(1, 2.5) : rand(2, 6); }
        blink -= dt;
        nextWander -= dt;
        if (nextWander < 0) { wander = [rand(-2.5, 2.5), rand(0.2, 2.2), 5]; nextWander = rand(1.2, 3.5); }

        knock();
        for (const e of eyes) {
            // Only ever one of a pair: however small the jelly's cut, its other eye stays stuck in it.
            if (!e.loose && !eyes[e.mate].loose && body.sizes[body.comp[e.anchor.tet]] < e.hold) pop(e);
            if (e.loose) { roll(e, dt, target, surf); continue; }
            // Cut on to a different piece from the other eye of its pair, or left behind when that one's come
            // out, it stares at it.
            const other = eyes[e.mate];
            const split = !!other.loose || body.comp[e.anchor.tet] !== body.comp[other.anchor.tet];
            if (split && !e.apart) e.shock = 1.5;
            e.apart = split;
            e.shock -= dt;

            body.where(e.anchor, e.at);
            body.frame(e.anchor, F);
            // Facing the way the jelly's front faces now, upright as its up is now.
            let fx = F[6], fy = F[7], fz = F[8];
            let l = Math.hypot(fx, fy, fz) || 1;
            fx /= l; fy /= l; fz /= l;
            const d = F[3] * fx + F[4] * fy + F[5] * fz;
            let ux = F[3] - fx * d, uy = F[4] - fy * d, uz = F[5] - fz * d;
            l = Math.hypot(ux, uy, uz) || 1;
            ux /= l; uy /= l; uz /= l;
            const rx = uy * fz - uz * fy, ry = uz * fx - ux * fz, rz = ux * fy - uy * fx;
            const b = e.basis;
            b[0] = rx; b[1] = ry; b[2] = rz; b[3] = ux; b[4] = uy; b[5] = uz; b[6] = fx; b[7] = fy; b[8] = fz;

            const T = e.shock > 0 ? other.at : stareFor > 0 && stare ? stare : target ?? wander;
            const gx = T[0] - e.at[0], gy = T[1] - e.at[1], gz = T[2] - e.at[2];
            // Into the eye's own space, and no further round than an eye can turn.
            let lx = gx * rx + gy * ry + gz * rz, ly = gx * ux + gy * uy + gz * uz, lz = gx * fx + gy * fy + gz * fz;
            const flat = Math.hypot(lx, ly) || 1e-9, ang = Math.min(REACH, Math.atan2(flat, lz));
            lx = lx / flat * Math.sin(ang); ly = ly / flat * Math.sin(ang); lz = Math.cos(ang);
            if (fear > 0.5) { lx += rand(-1, 1) * 0.012 * fear; ly += rand(-1, 1) * 0.012 * fear; }
            // Nodding off, they roll down and stop following anything.
            if (doze > 0.05) { lx = mix(lx, 0, doze); ly = mix(ly, -0.45, doze); lz = mix(lz, 0.9, doze); }
            const k = Math.min(1, (doze > 0.3 ? 3 : 18) * dt), g = e.gaze;
            g[0] += (lx - g[0]) * k; g[1] += (ly - g[1]) * k; g[2] += (lz - g[2]) * k;
            l = Math.hypot(g[0], g[1], g[2]) || 1;
            g[0] /= l; g[1] /= l; g[2] /= l;

            // Lids: half down when it's calm, right back when it isn't, and the top one follows the eye down.
            // Asleep, they're shut.
            const wide = start > 0 || e.shock > 0;
            const shut = !wide && (flinch > 0 || blink > 0 || doze > 0.85);
            const awake = mix(0.86, 1.45, fear) + Math.min(0, g[1]) * 0.7 + (wide ? 0.5 : 0);
            const up = shut ? -0.5 : mix(awake, 0.05, wide ? 0 : Math.min(1, doze * 1.2));
            const low = shut ? 0.42 : wide ? 1.45 : mix(mix(1.08, 1.45, fear), 0.9, doze);
            const tilt = shut && flinch > 0 ? e.side * 0.35 : -e.side * 0.3 * Math.max(fear, start > 0 ? 0.8 : 0);
            const kl = Math.min(1, (flinch > 0 || wide ? 40 : doze > 0.3 ? 5 : shut ? 40 : 16) * dt);
            e.lids[0] += (up - e.lids[0]) * kl;
            e.lids[1] += (low - e.lids[1]) * kl;
            e.lids[2] += (tilt - e.lids[2]) * kl;
            const pupil = wide ? 0.13 : mix(0.28, 0.15, fear);
            e.pupil += (pupil - e.pupil) * Math.min(1, 10 * dt);
        }
    }

    // Two loose eyes knock into each other like marbles.
    function knock() {
        for (let i = 0; i < eyes.length; i++) for (let j = i + 1; j < eyes.length; j++) {
            const a = eyes[i], b = eyes[j];
            if (!a.loose || !b.loose) continue;
            const dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1], dz = b.at[2] - a.at[2], d = Math.hypot(dx, dy, dz), gap = a.size + b.size - d;
            if (gap <= 0 || d < 1e-6) continue;
            const nx = dx / d, ny = dy / d, nz = dz / d, va = a.loose.v, vb = b.loose.v;
            a.at[0] -= nx * gap / 2; a.at[2] -= nz * gap / 2; b.at[0] += nx * gap / 2; b.at[2] += nz * gap / 2;
            const closing = (va[0] - vb[0]) * nx + (va[1] - vb[1]) * ny + (va[2] - vb[2]) * nz;
            if (closing > 0) {
                va[0] -= closing * nx * 0.8; va[2] -= closing * nz * 0.8; vb[0] += closing * nx * 0.8; vb[2] += closing * nz * 0.8;
                a.loose.rest = b.loose.rest = 0;
            }
        }
    }

    // Out it comes: forwards out of its socket and up, spinning.
    function pop(e) {
        const b = e.basis;
        e.loose = { v: [b[6] * 1.5 + rand(-1.1, 1.1), 3.2 + b[7], b[8] * 1.5 + rand(-0.2, 0.3)], w: [rand(-7, 7), rand(-3, 3), rand(-7, 7)], rest: 0 };
        const at = body.anchors.indexOf(e.anchor);
        if (at >= 0) body.anchors.splice(at, 1);
        e.lids = [1.7, 1.7, 0];
        e.pupil = 0.2;
        events.push({ what: 'pop', at: e.at.slice() });
    }

    // Is this point inside any of the jelly?
    function buried(q) {
        const { tv, x, alive } = body;
        for (let t = 0, n = body.nT; t < n; t++) {
            if (!alive[t]) continue;
            const a = tv[4 * t] * 3, b = tv[4 * t + 1] * 3, c = tv[4 * t + 2] * 3, d = tv[4 * t + 3] * 3;
            if (Math.min(x[a], x[b], x[c], x[d]) > q[0] || Math.max(x[a], x[b], x[c], x[d]) < q[0]) continue;
            if (Math.min(x[a + 1], x[b + 1], x[c + 1], x[d + 1]) > q[1] || Math.max(x[a + 1], x[b + 1], x[c + 1], x[d + 1]) < q[1]) continue;
            if (Math.min(x[a + 2], x[b + 2], x[c + 2], x[d + 2]) > q[2] || Math.max(x[a + 2], x[b + 2], x[c + 2], x[d + 2]) < q[2]) continue;
            const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2];
            const vx = x[c] - x[a], vy = x[c + 1] - x[a + 1], vz = x[c + 2] - x[a + 2];
            const wx = x[d] - x[a], wy = x[d + 1] - x[a + 1], wz = x[d + 2] - x[a + 2];
            const px = q[0] - x[a], py = q[1] - x[a + 1], pz = q[2] - x[a + 2];
            const cx = vy * wz - vz * wy, cy = vz * wx - vx * wz, cz = vx * wy - vy * wx;
            const det = ux * cx + uy * cy + uz * cz;
            if (det < 1e-12) continue;
            const l1 = (px * cx + py * cy + pz * cz) / det;
            const l2 = (px * (wy * uz - wz * uy) + py * (wz * ux - wx * uz) + pz * (wx * uy - wy * ux)) / det;
            const l3 = (px * (uy * vz - uz * vy) + py * (uz * vx - ux * vz) + pz * (ux * vy - uy * vx)) / det;
            if (l1 >= 0 && l2 >= 0 && l3 >= 0 && l1 + l2 + l3 <= 1) return true;
        }
        return false;
    }

    // Turns the eye's three axes through an angle about an axis.
    function turn(b, ax, ay, az, angle) {
        const l = Math.hypot(ax, ay, az);
        if (l < 1e-9 || angle === 0) return;
        ax /= l; ay /= l; az /= l;
        const c = Math.cos(angle), s = Math.sin(angle);
        for (let i = 0; i < 9; i += 3) {
            const x = b[i], y = b[i + 1], z = b[i + 2], d = (ax * x + ay * y + az * z) * (1 - c);
            b[i] = x * c + (ay * z - az * y) * s + ax * d;
            b[i + 1] = y * c + (az * x - ax * z) * s + ay * d;
            b[i + 2] = z * c + (ax * y - ay * x) * s + az * d;
        }
    }

    // A loose eye is a ball: it falls, bounces, rolls without slipping, is turned aside by any jelly in its way,
    // and once it's stopped it turns itself round to look at whatever the others are looking at.
    function roll(e, dt, target, surf) {
        const L = e.loose, r = e.size, at = e.at, v = L.v, w = L.w, b = e.basis, n = 4, h = dt / n;
        let down = false;
        for (let s = 0; s < n; s++) {
            v[1] -= FALL * h;
            at[0] += v[0] * h; at[1] += v[1] * h; at[2] += v[2] * h;
            down = at[1] <= r;
            if (down) {
                at[1] = r;
                if (v[1] < 0) {
                    const hard = -v[1];
                    v[1] = hard > 1 ? hard * BOUNCE : 0;
                    if (hard > 2) events.push({ what: 'bounce', at: at.slice(), hard });
                }
                // Rolling: it turns as fast as it travels, and the floor slows it.
                const slow = Math.max(0, 1 - 1.8 * h);
                v[0] *= slow; v[2] *= slow;
                w[0] = v[2] / r; w[2] = -v[0] / r; w[1] *= Math.max(0, 1 - 4 * h);
            }
            const far = Math.hypot(at[0], at[2]);
            if (far > EDGE) {
                const nx = at[0] / far, nz = at[2] / far, out = v[0] * nx + v[2] * nz;
                at[0] = nx * EDGE; at[2] = nz * EDGE;
                if (out > 0) { v[0] -= 1.5 * out * nx; v[2] -= 1.5 * out * nz; }
            }
            // And it doesn't roll out of the bottom of the picture.
            if (at[2] > FRONT) { at[2] = FRONT; if (v[2] > 0) v[2] *= -0.5; }
            turn(b, w[0], w[1], w[2], Math.hypot(w[0], w[1], w[2]) * h);
        }
        // Inside a lump of jelly, it squeezes out of the front. Otherwise any jelly in the way turns it aside:
        // every corner of its skin inside the ball pushes the ball back out.
        const inside = L.rest < 0.5 && buried(at);
        if (inside) { at[2] += 2.4 * dt; v[2] = Math.max(v[2], 1.2); v[0] *= 0.9; }
        else if (surf) {
            const x = body.x;
            for (const i of surf) {
                const dx = at[0] - x[i * 3], dy = at[1] - x[i * 3 + 1], dz = at[2] - x[i * 3 + 2], d2 = dx * dx + dy * dy + dz * dz;
                if (d2 >= r * r || d2 < 1e-9) continue;
                const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, into = v[0] * nx + v[1] * ny + v[2] * nz;
                at[0] += nx * (r - d); at[1] += Math.max(0, ny * (r - d)); at[2] += nz * (r - d);
                if (into < 0) { v[0] -= 1.3 * into * nx; v[1] -= 1.3 * into * ny; v[2] -= 1.3 * into * nz; }
            }
        }
        // Keep its axes square.
        let l = Math.hypot(b[6], b[7], b[8]) || 1;
        b[6] /= l; b[7] /= l; b[8] /= l;
        const d = b[3] * b[6] + b[4] * b[7] + b[5] * b[8];
        b[3] -= b[6] * d; b[4] -= b[7] * d; b[5] -= b[8] * d;
        l = Math.hypot(b[3], b[4], b[5]) || 1;
        b[3] /= l; b[4] /= l; b[5] /= l;
        b[0] = b[4] * b[8] - b[5] * b[7]; b[1] = b[5] * b[6] - b[3] * b[8]; b[2] = b[3] * b[7] - b[4] * b[6];

        const g = e.gaze, k = Math.min(1, 8 * dt);
        if (down && Math.hypot(v[0], v[2]) < 0.25 && Math.abs(v[1]) < 0.3) {
            // Stopped. It swivels to face the pointer, or you, and rights itself.
            v[0] = v[1] = v[2] = w[0] = w[1] = w[2] = 0;
            L.rest += dt;
            const T = target ?? [at[0] * 0.5, 1.4, 6];
            let tx = T[0] - at[0], ty = T[1] - at[1], tz = T[2] - at[2];
            l = Math.hypot(tx, ty, tz) || 1;
            tx /= l; ty /= l; tz /= l;
            const cx = b[7] * tz - b[8] * ty, cy = b[8] * tx - b[6] * tz, cz = b[6] * ty - b[7] * tx;
            const off = Math.atan2(Math.hypot(cx, cy, cz), b[6] * tx + b[7] * ty + b[8] * tz);
            turn(b, cx, cy, cz, Math.min(off, 3.5 * dt * Math.min(1, L.rest * 2)));
            // Upright: its up as near straight up as facing that way allows.
            const lean = Math.atan2(-b[1], b[4]);
            turn(b, b[6], b[7], b[8], Math.max(-2.5 * dt, Math.min(2.5 * dt, lean)));
            const lx = tx * b[0] + ty * b[1] + tz * b[2], ly = tx * b[3] + ty * b[4] + tz * b[5], lz = tx * b[6] + ty * b[7] + tz * b[8];
            const flat = Math.hypot(lx, ly) || 1e-9, ang = Math.min(REACH, Math.atan2(flat, lz));
            g[0] += (lx / flat * Math.sin(ang) - g[0]) * k; g[1] += (ly / flat * Math.sin(ang) - g[1]) * k; g[2] += (Math.cos(ang) - g[2]) * k;
        } else {
            // On the move, it stares straight ahead, round and round.
            L.rest = 0;
            g[0] += (0 - g[0]) * k; g[1] += (0 - g[1]) * k; g[2] += (1 - g[2]) * k;
        }
        l = Math.hypot(g[0], g[1], g[2]) || 1;
        g[0] /= l; g[1] /= l; g[2] /= l;
    }

    // Pieces have been destroyed: `gone[c]` says which. An eye in one pops out, if the other of its pair is
    // still in; if it isn't, the eye stays where it is and whoever's asking spares its piece.
    function eject(gone) {
        for (const e of eyes) {
            if (e.loose || !gone[body.comp[e.anchor.tet]] || eyes[e.mate].loose) continue;
            pop(e);
        }
    }

    return { list: eyes, events, place, update, wince, look, jump, eject };
}
