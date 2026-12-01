import { FLAVOURS } from './world.js';
import { lookAt, perspective, mul, invert } from './math.js';

// What else you can do to a jelly besides cut it: shoot a hole through it, hit it with a mallet, and drop a
// weight on it.
//
// All three do damage with the knife's own cutting. The gun cuts a ring through the jelly round the spot that
// was tapped and takes away the plug in the middle. The mallet cracks it from above, three ways from where it
// lands. The weight cuts out everything under itself and that's gone. The mallet and the weight are also a flat
// face coming down (sim.press), drawn as a model each.

const HOLE = 0.13;          // how wide a bullet hole is, to its edge
const SIDES = 10;           // a hole is cut with this many strokes
const MOST = 150;           // drops lying about at once
const CRACKS = 3;           // how many ways the jelly splits from where the mallet lands, or one more
const DENT = 0.22;          // how much of it is gone from under the middle of the mallet's head, to its edge
const SHOVE = 0.7;          // how hard the two sides of a crack part

// The mallet's model, as it's loaded: where its striking face is, and which way its head and handle run.
// In its own terms after that: x along the handle from the head, y up out of the face.
const MALLET = {
    size: 1.8,
    face: [-0.207, 0.23, -0.15],
    rows: [0, -0.205, 0.979, 1, 0, 0, 0, 0.979, 0.205],     // handle, head, and across both
    grip: [0.9, 0.207],                                       // where it's held, from the face
    round: 0.34,                                              // the face's radius, in the world
    down: 0.17, hold: 0.09, up: 0.55
};
// The weight stands on its base at the origin.
const WEIGHT = { size: 1.5, hx: 0.5, hz: 0.4, high: 1.29, fall: 0.42, stay: 1.3, rise: 0.8, from: 7 };

const rand = (a, b) => a + Math.random() * (b - a);

// A view from high above a spot on the floor, looking straight down, for the knife to cut downwards by. Up the
// picture is away from you.
function above(x, z) {
    const eye = [x, 30, z], w = 1000, h = 1000;
    const vp = mul(perspective(0.14, 1, 5, 60), lookAt(eye, [x, 0, z], [0, 0, -1])), inv = invert(vp);
    return {
        eye, vp, w, h,
        ray(sx, sy, out) {
            const px = sx / w * 2 - 1, py = 1 - sy / h * 2;
            const cw = inv[3] * px + inv[7] * py + inv[11] + inv[15];
            const dx = (inv[0] * px + inv[4] * py + inv[8] + inv[12]) / cw - eye[0];
            const dy = (inv[1] * px + inv[5] * py + inv[9] + inv[13]) / cw - eye[1];
            const dz = (inv[2] * px + inv[6] * py + inv[10] + inv[14]) / cw - eye[2];
            const l = Math.hypot(dx, dy, dz);
            out[0] = dx / l; out[1] = dy / l; out[2] = dz / l;
            return out;
        },
        // Where a point in the room is in its picture.
        spot(X, Y, Z, out) {
            const cw = vp[3] * X + vp[7] * Y + vp[11] * Z + vp[15];
            out[0] = ((vp[0] * X + vp[4] * Y + vp[8] * Z + vp[12]) / cw * 0.5 + 0.5) * w;
            out[1] = (0.5 - (vp[1] * X + vp[5] * Y + vp[9] * Z + vp[13]) / cw * 0.5) * h;
            return out;
        }
    };
}

export function createTools({ body, sim, eyes = null, view, on }) {
    const bits = [];            // drops of jelly: { at, v, size, skin, basis, still }
    const props = [];           // what's drawn: { name, matrix, shadow: [x, y, z, r] }
    let mallet = null, weight = null;
    const ray = [0, 0, 0], spot = [0, 0], spot2 = [0, 0];

    // ------------------------------------------------------------ aiming

    // The nearest bit of jelly's surface under a point on the screen, or null.
    function under(sx, sy, reach = 0.16) {
        const cam = view();
        cam.ray(sx, sy, ray);
        let best = -1, near = Infinity;
        for (const i of sim.surf) {
            const k = i * 3, px = body.x[k] - cam.eye[0], py = body.x[k + 1] - cam.eye[1], pz = body.x[k + 2] - cam.eye[2];
            const along = px * ray[0] + py * ray[1] + pz * ray[2];
            const off = Math.hypot(px - ray[0] * along, py - ray[1] * along, pz - ray[2] * along);
            if (off < reach && along < near) { near = along; best = i; }
        }
        return best < 0 ? null : { i: best, at: [body.x[best * 3], body.x[best * 3 + 1], body.x[best * 3 + 2]], flavour: body.kind[body.vt[best][0]] };
    }

    // Where on the floor something aimed at a point on the screen comes down: on the jelly that's there, most of
    // the way back from the side that was tapped to its middle, or on the bare floor.
    function ground(sx, sy, inward) {
        const cam = view(), hit = under(sx, sy);
        if (hit) {
            const c = sim.vcomp[hit.i];
            let mz = 0, n = 0;
            for (const i of sim.surf) if (sim.vcomp[i] === c) { mz += body.x[i * 3 + 2]; n++; }
            mz /= n || 1;
            return { x: hit.at[0], z: hit.at[2] + (mz - hit.at[2]) * inward, flavour: hit.flavour };
        }
        // Beside the jelly: level with it, not away at the back of the room. In front of it: where it points.
        let t = -cam.eye[2] / ray[2];
        if (cam.eye[1] + ray[1] * t < 0) t = -cam.eye[1] / ray[1];
        return { x: Math.max(-3.4, Math.min(3.4, cam.eye[0] + ray[0] * t)), z: Math.max(-2, Math.min(2.2, cam.eye[2] + ray[2] * t)), flavour: -1 };
    }

    // How high the jelly stands inside an outline on the floor.
    function top(q) {
        let y = 0;
        for (const i of sim.surf) {
            const k = i * 3, dx = body.x[k] - q.x, dz = body.x[k + 2] - q.z;
            if (q.round ? dx * dx + dz * dz > q.hx * q.hx : Math.abs(dx) > q.hx || Math.abs(dz) > q.hz) continue;
            if (body.x[k + 1] > y) y = body.x[k + 1];
        }
        return y;
    }

    // ------------------------------------------------------------ drops

    function drop(at, v, size, flavour) {
        if (flavour < 0) return;
        if (bits.length >= MOST) bits.shift();
        bits.push({ at: at.slice(), v, size, skin: FLAVOURS[flavour].tint, basis: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), still: false });
    }

    // A spray from a point: mostly along `way`, some of it up.
    function spray(at, way, count, speed, flavour, spread = 0.6) {
        for (let n = 0; n < count; n++) {
            const s = speed * rand(0.35, 1);
            drop([at[0] + rand(-0.05, 0.05), at[1] + rand(-0.05, 0.05), at[2] + rand(-0.05, 0.05)],
                [way[0] * s + rand(-1, 1) * speed * spread, way[1] * s + rand(0.2, 1) * speed * spread, way[2] * s + rand(-1, 1) * speed * spread],
                rand(0.022, 0.05), flavour);
        }
    }

    // ------------------------------------------------------------ the gun

    // A hole straight through whatever's under a point on the screen. Returns whether it hit anything.
    function shoot(sx, sy) {
        const cam = view(), hit = under(sx, sy, HOLE);
        if (!hit) { on('bang', { at: null }); return false; }
        // How big the hole is on the screen, at the jelly's distance.
        const v = cam.view, P = hit.at;
        cam.project(P, spot);
        const ox = spot[0], oy = spot[1];
        cam.project([P[0] + v[0] * HOLE, P[1] + v[4] * HOLE, P[2] + v[8] * HOLE], spot);
        const r = Math.hypot(spot[0] - ox, spot[1] - oy);

        if (body.dirty) { body.changed(); body.dirty = false; }
        body.begin();
        const turn = Math.random() * Math.PI * 2;
        let cut = 0;
        for (let k = 0; k < SIDES; k++) {
            const a = turn + k / SIDES * Math.PI * 2, b = turn + (k + 1) / SIDES * Math.PI * 2;
            cut += body.slice(cam, sx + Math.cos(a) * r, sy + Math.sin(a) * r, sx + Math.cos(b) * r, sy + Math.sin(b) * r, 0);
        }
        body.end();
        body.changed();
        body.dirty = false;

        // The plug: every small piece that's inside the ring, or near enough. Corners moved on to the ring's
        // sides can end up a little outside it. One with an eye in it stays.
        const out = new Uint8Array(body.pieces), reach = (r * 2) ** 2, most = Math.PI * HOLE * HOLE * 3;
        for (let c = 0; c < body.pieces; c++) out[c] = body.sizes[c] < most ? 1 : 0;
        const m = cam.vp;
        for (let i = 0; i < body.nV; i++) {
            const list = body.vt[i];
            if (!list.length) continue;
            const c = body.comp[list[0]];
            if (!out[c]) continue;
            const X = body.x[i * 3], Y = body.x[i * 3 + 1], Z = body.x[i * 3 + 2];
            const cw = m[3] * X + m[7] * Y + m[11] * Z + m[15];
            const px = ((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / cw * 0.5 + 0.5) * cam.w - sx;
            const py = (0.5 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / cw * 0.5) * cam.h - sy;
            if (px * px + py * py > reach) out[c] = 0;
        }
        // Shot in the eye: out it comes.
        spare(out);
        // What's blown out goes mostly out of the back, and a little back at you.
        let far = hit.at, deep = 0, gone = 0;
        for (let t = 0; t < body.nT; t++) {
            if (!body.alive[t] || !out[body.comp[t]]) continue;
            gone++;
            const k = body.tv[4 * t] * 3, along = (body.x[k] - P[0]) * ray[0] + (body.x[k + 1] - P[1]) * ray[1] + (body.x[k + 2] - P[2]) * ray[2];
            if (along > deep) { deep = along; far = [body.x[k], body.x[k + 1], body.x[k + 2]]; }
        }
        if (gone) {
            body.remove(out);
            body.changed();
        }
        if (!cut && !gone) { on('bang', { at: null }); return false; }
        spray(far, ray, 12, 5, hit.flavour, 0.35);
        spray(P, [-ray[0], -ray[1], -ray[2]], 6, 2.6, hit.flavour, 0.5);
        sim.poke(P, ray, 0.9, 4.5);
        on('bang', { at: P, cut, gone });
        return true;
    }

    // An eye in a piece that's about to go pops out if it's allowed to; if it isn't, its piece stays.
    function spare(out) {
        eyes?.eject(out);
        for (const a of body.anchors) out[body.comp[a.tet]] = 0;
    }

    // Everything near a spot is thrown outwards from it, nearest hardest.
    function blast(x, z, reach, speed, up) {
        const { x: X, v, w, gone } = body;
        sim.wake();
        for (let i = 0; i < body.nV; i++) {
            if (w[i] === 0 || gone[i]) continue;
            const k = i * 3, dx = X[k] - x, dz = X[k + 2] - z, d = Math.hypot(dx, dz);
            if (d > reach || d < 1e-6) continue;
            const f = (1 - d / reach) * speed;
            // Less of it towards you: a piece in front of the camera hides everything.
            v[k] += dx / d * f; v[k + 1] += up * (1 - d / reach); v[k + 2] += dz / d * f * (dz > 0 ? 0.55 : 1);
        }
    }

    // ------------------------------------------------------------ the mallet

    // Where it lands the jelly's smashed: what's right under the middle of the head is gone, and from there it
    // cracks a few ways outwards, right through to the floor, a jagged line each, cut from above. The pieces
    // are thrown apart.
    function crack(x, z, high) {
        const cam = above(x, z), turn = rand(0, Math.PI * 2), ways = CRACKS + (Math.random() < 0.4 ? 1 : 0);
        let cut = core({ x, z, hx: DENT, round: true }).gone;
        if (body.dirty) { body.changed(); body.dirty = false; }
        for (let n = 0; n < ways; n++) {
            const a = turn + n * Math.PI * 2 / ways + rand(-0.3, 0.3), reach = rand(1.5, 2.2), steps = 4;
            const cx = Math.cos(a), cz = Math.sin(a);
            body.begin();
            // Each starts a little way back past the middle, so the three cross and nothing's left joining
            // the pieces there.
            cam.spot(x - cx * 0.16, high, z - cz * 0.16, spot);
            for (let s = 1; s <= steps; s++) {
                const d = reach * s / steps, off = s < steps ? rand(-0.09, 0.09) : 0;
                cam.spot(x + cx * d - cz * off, high, z + cz * d + cx * off, spot2);
                cut += body.slice(cam, spot[0], spot[1], spot2[0], spot2[1], SHOVE);
                spot[0] = spot2[0]; spot[1] = spot2[1];
            }
            body.end();
        }
        body.dirty = true;
        blast(x, z, 1.5, 5.5, 2.2);
        return cut;
    }

    // Tap, and it comes down there. Tapped again before it's gone, it comes across and down again.
    function whack(sx, sy) {
        if (weight) return;
        const g = ground(sx, sy, 0.7), k = MALLET.size;
        const q = { x: g.x, z: g.z, hx: MALLET.round, round: true };
        const high = top(q);
        // The handle runs off towards whichever side has more room, and towards you.
        const side = g.x > 0.4 ? -1 : 1;
        const next = {
            q, flavour: g.flavour, high, low: high > 0.05 ? Math.max(0.16, high * 0.4) : 0,
            t: 0, hit: false, side,
            // Where it's held when the face is flat on the spot, before any swing.
            grip: [g.x + side * 0.86 * MALLET.grip[0] * k, 0, g.z + 0.5 * MALLET.grip[0] * k],
            from: mallet ? { grip: mallet.now.slice(0, 3), lift: mallet.now[3], turn: mallet.now[4], side: mallet.side } : null,
            now: [0, 0, 0, 0, 0]
        };
        if (mallet && sim.press === mallet.press) sim.press = null;
        mallet = next;
        sim.wake();
    }

    // Where the mallet is at a moment of its swing: how far it's lifted and how far it's swung back.
    function swing(m) {
        const { down, hold, up } = MALLET;
        let lift, turn, gx = m.grip[0], gz = m.grip[2], side = m.side;
        if (m.t < down) {
            const k = (m.t / down) ** 2;
            const l0 = m.from ? m.from.lift : 1.7, t0 = m.from ? m.from.turn : -1.25;
            lift = l0 * (1 - k); turn = t0 * (1 - k);
            if (m.from) {
                const e = Math.min(1, m.t / down * 1.6);
                gx = m.from.grip[0] + (gx - m.from.grip[0]) * e; gz = m.from.grip[2] + (gz - m.from.grip[2]) * e;
            }
        } else if (m.t < down + hold) { lift = 0; turn = 0; } else {
            const k = Math.min(1, (m.t - down - hold) / up), e = k * k;
            lift = e * 6; turn = -1.15 * Math.min(1, k * 2.2) ** 0.7;
        }
        m.now[0] = gx; m.now[1] = 0; m.now[2] = gz; m.now[3] = lift; m.now[4] = turn;
        // How high the middle of its face is.
        const k = MALLET.size, px = MALLET.grip[0] * k;
        return m.low + lift - px * Math.sin(turn) + MALLET.grip[1] * k * (1 - Math.cos(turn));
    }

    function malletMatrix(m) {
        const k = MALLET.size, [gx, , gz, lift, turn] = m.now, s = m.side;
        const c = Math.cos(turn), sn = Math.sin(turn), R = MALLET.rows, f = MALLET.face;
        // The world's ways for the mallet's own: along the handle, up, and across.
        const X = [s * 0.86, 0, 0.5], Y = [0, 1, 0], Z = [-0.5, 0, s * 0.86];
        // Swung about the grip: its own x and y turn into each other.
        const ax = [X[0] * c + Y[0] * sn, X[1] * c + Y[1] * sn, X[2] * c + Y[2] * sn];
        const ay = [-X[0] * sn + Y[0] * c, -X[1] * sn + Y[1] * c, -X[2] * sn + Y[2] * c];
        const grip = [gx, m.low + lift + MALLET.grip[1] * k, gz];
        // model → its own terms (scaled) → swung → the world.
        const out = new Float32Array(16);
        for (let col = 0; col < 3; col++) {
            const lx = R[col] * k, ly = R[3 + col] * k, lz = R[6 + col] * k;
            out[col * 4] = ax[0] * lx + ay[0] * ly + Z[0] * lz;
            out[col * 4 + 1] = ax[1] * lx + ay[1] * ly + Z[1] * lz;
            out[col * 4 + 2] = ax[2] * lx + ay[2] * ly + Z[2] * lz;
        }
        // The grip, in its own terms, is where the grip is in the world.
        const px = MALLET.grip[0] * k, py = MALLET.grip[1] * k;
        const ox = -(out[0] * f[0] + out[4] * f[1] + out[8] * f[2]), oy = -(out[1] * f[0] + out[5] * f[1] + out[9] * f[2]), oz = -(out[2] * f[0] + out[6] * f[1] + out[10] * f[2]);
        out[12] = grip[0] + ox - (ax[0] * px + ay[0] * py);
        out[13] = grip[1] + oy - (ax[1] * px + ay[1] * py);
        out[14] = grip[2] + oz - (ax[2] * px + ay[2] * py);
        out[15] = 1;
        return out;
    }

    // ------------------------------------------------------------ the weight

    // Tap, and it drops there, straight through to the floor, sits a moment and is hauled back up. Tapped while
    // it sits, up it goes.
    function plonk(sx, sy) {
        if (mallet) return;
        if (weight) { if (weight.t < WEIGHT.fall + WEIGHT.stay) weight.t = Math.max(weight.t, WEIGHT.fall + WEIGHT.stay); return; }
        const g = ground(sx, sy, 0.8);
        const q = { x: g.x, z: g.z, hx: WEIGHT.hx, hz: WEIGHT.hz, round: false, side: true };
        weight = { q, flavour: g.flavour, high: top(q), t: 0, y: WEIGHT.from, hit: false, down: false, spin: rand(-0.25, 0.25) };
        sim.wake();
    }

    function weightAt(w) {
        const { fall, stay, rise, from } = WEIGHT;
        if (w.t < fall) return from * (1 - (w.t / fall) ** 2);
        if (w.t < fall + stay) return 0;
        const k = (w.t - fall - stay) / rise;
        return from * k * k;
    }

    // Everything inside an outline on the floor is cut out, from above, and taken away. Returns how many
    // tetrahedra went, and what flavours they were.
    function core(q) {
        const cam = above(q.x, q.z), ring = [];
        if (q.round) for (let k = 0; k <= 10; k++) ring.push([Math.cos(k / 10 * Math.PI * 2) * q.hx, Math.sin(k / 10 * Math.PI * 2) * q.hx]);
        else { const hx = q.hx + 0.03, hz = q.hz + 0.03; ring.push([-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz], [-hx, -hz]); }
        if (body.dirty) { body.changed(); body.dirty = false; }
        body.begin();
        for (let n = 0; n + 1 < ring.length; n++) {
            cam.spot(q.x + ring[n][0], 0.6, q.z + ring[n][1], spot);
            cam.spot(q.x + ring[n + 1][0], 0.6, q.z + ring[n + 1][1], spot2);
            body.slice(cam, spot[0], spot[1], spot2[0], spot2[1], 0);
        }
        body.end();
        body.changed();

        // Every piece whose middle is inside it, and none of which is far outside: corners slid on to the cut
        // can lie a little way out.
        const outside = (dx, dz, more) => q.round ? Math.hypot(dx, dz) > q.hx + more : Math.abs(dx) > q.hx + more || Math.abs(dz) > q.hz + more;
        const n = body.pieces, mid = new Float64Array(n * 2), count = new Int32Array(n), out = new Uint8Array(n).fill(1);
        for (let i = 0; i < body.nV; i++) {
            const list = body.vt[i];
            if (!list.length) continue;
            const c = body.comp[list[0]], dx = body.x[i * 3] - q.x, dz = body.x[i * 3 + 2] - q.z;
            mid[c * 2] += dx; mid[c * 2 + 1] += dz; count[c]++;
            if (outside(dx, dz, 0.3)) out[c] = 0;
        }
        for (let c = 0; c < n; c++) if (!count[c] || outside(mid[c * 2] / count[c], mid[c * 2 + 1] / count[c], 0)) out[c] = 0;
        spare(out);

        const was = [];
        let gone = 0;
        for (let t = 0; t < body.nT; t++) if (body.alive[t] && out[body.comp[t]]) { gone++; if (was.length < 64) was.push(body.kind[t]); }
        if (gone) { body.remove(out); body.changed(); }
        body.dirty = true;
        return { gone, was };
    }

    // What's under the weight is gone, up in a fountain of drops, in whatever flavours it was. Returns how much.
    function crush(q, flavour) {
        const { gone, was } = core(q);
        if (!was.length && flavour >= 0) was.push(flavour);
        for (let k = 0; was.length && k < (gone ? 56 : 14); k++) {
            const a = rand(0, Math.PI * 2), e = Math.max(Math.abs(Math.cos(a)) / q.hx, Math.abs(Math.sin(a)) / q.hz);
            drop([q.x + Math.cos(a) / e, rand(0.05, 0.5), q.z + Math.sin(a) / e], [Math.cos(a) * rand(1, 4.5), rand(4, 11), Math.sin(a) * rand(1, 4.5)], rand(0.03, 0.085), was[k % was.length]);
        }
        blast(q.x, q.z, 1.5, 3.2, 1.5);
        return gone;
    }

    // ------------------------------------------------------------ every frame

    function update(dt) {
        props.length = 0;

        if (mallet) {
            const m = mallet, was = m.t ? m.y : Infinity;
            m.t += dt;
            const y = m.y = swing(m);
            if (!m.hit && y <= m.high + 0.03) {
                m.hit = true;
                const at = [m.q.x, m.high, m.q.z];
                let cut = 0;
                if (m.flavour >= 0 && m.high > 0.05) {
                    cut = crack(m.q.x, m.q.z, m.high);
                    for (let n = 0; n < 18; n++) {
                        const a = rand(0, Math.PI * 2);
                        drop([at[0] + Math.cos(a) * 0.3, at[1], at[2] + Math.sin(a) * 0.3], [Math.cos(a) * rand(1.5, 5), rand(2, 6), Math.sin(a) * rand(1.5, 5)], rand(0.025, 0.07), m.flavour);
                    }
                }
                on('whack', { at, soft: m.high > 0.05, cut });
            }
            // It presses while it's down among the jelly.
            if (y < m.high + 0.3 && m.t < MALLET.down + MALLET.hold + MALLET.up) {
                m.press = sim.press = { ...m.q, from: Math.min(was, m.high + 0.3), to: y, touched: 0 };
            } else if (sim.press === m.press) sim.press = null;
            props.push({ name: 'mallet', matrix: malletMatrix(m), shadow: [m.q.x, y + 0.3, m.q.z, y > 4 ? 0 : 0.36] });
            if (m.t >= MALLET.down + MALLET.hold + MALLET.up) {
                if (sim.press === m.press) sim.press = null;
                mallet = null;
                sim.wake();
            }
        }

        if (weight) {
            const w = weight, was = w.y;
            w.t += dt;
            const y = w.y = weightAt(w);
            // It meets the jelly, and goes straight on through it.
            if (!w.hit && w.high > 0.05 && y <= w.high) {
                w.hit = true;
                const gone = crush(w.q, w.flavour);
                on('thud', { at: [w.q.x, w.high, w.q.z], soft: true, gone });
            }
            if (!w.down && w.t >= WEIGHT.fall) {
                w.down = true;
                if (!w.hit) on('thud', { at: [w.q.x, 0, w.q.z], soft: false, gone: 0 });
            }
            // What was leaning on it may be left hanging: up it gets as the weight goes.
            if (!w.up && w.t >= WEIGHT.fall + WEIGHT.stay) { w.up = true; sim.wake(); }
            const done = w.t >= WEIGHT.fall + WEIGHT.stay + WEIGHT.rise;
            if (!done && y < w.high + 0.4) w.press = sim.press = { ...w.q, from: Math.min(was, w.high + 0.4), to: y, touched: 0 };
            else if (sim.press === w.press) { sim.press = null; sim.wake(); }
            const k = WEIGHT.size, c = Math.cos(w.spin) * k, s = Math.sin(w.spin) * k;
            props.push({
                name: 'weight',
                matrix: new Float32Array([c, 0, -s, 0, 0, k, 0, 0, s, 0, c, 0, w.q.x, y, w.q.z + 0.012 * k, 1]),
                shadow: [w.q.x, y + 0.42, w.q.z, y > 5 ? 0 : 0.5]
            });
            if (done) weight = null;
        }

        // Drops fall, bounce a little, and lie where they stop.
        for (const b of bits) {
            if (b.still) continue;
            b.v[1] -= 58 * dt;
            b.at[0] += b.v[0] * dt; b.at[1] += b.v[1] * dt; b.at[2] += b.v[2] * dt;
            const r = Math.hypot(b.at[0], b.at[2]);
            if (r > 3.8) { b.at[0] *= 3.8 / r; b.at[2] *= 3.8 / r; b.v[0] = b.v[2] = 0; }
            if (b.at[1] > b.size * 0.5) continue;
            if (b.v[1] < -5) { b.at[1] = b.size * 0.5; b.v[1] *= -0.22; b.v[0] *= 0.45; b.v[2] *= 0.45; continue; }
            // Down: a little flattened dome.
            b.still = true;
            b.at[1] = b.size * 0.3;
            b.basis[0] = b.basis[8] = 1.3; b.basis[4] = 0.6;
        }
    }

    function reset() {
        bits.length = props.length = 0;
        mallet = weight = null;
        sim.press = null;
    }

    return { bits, props, shoot, whack, plonk, update, reset, get busy() { return !!(mallet || weight); } };
}
