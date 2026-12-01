// The jelly: a mesh of tetrahedra that can be cut anywhere.
//
// A cut never splits a tetrahedron in one go. Every edge the knife crosses is cut in two, which splits each
// tetrahedron round that edge in two and keeps the mesh joined up everywhere. Once no edge crosses the knife,
// the knife's path runs along faces, and those faces are pulled apart.

// The outward-facing triangle opposite each corner of a tetrahedron.
export const FACE = [[1, 2, 3], [0, 3, 2], [0, 1, 3], [0, 2, 1]];
const EDGE = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];

const SNAP = 0.5;       // a crossing this near an end of an edge moves the end onto the knife instead: any, if it can
const MINT = 0.08;      // and a cut is never nearer an end than this
const KEEP = 0.3;       // a corner only moves if every tetrahedron round it keeps this much of its size
const SLIDE = 0.3;      // and a corner on the surface only slides along it, never in or out by more than this share of the move
const ZONE = 14;        // pixels round the knife's tip that hold still for the next stroke to join onto

export class Body {
    constructor(maxV = 60000, maxT = 110000) {
        this.maxV = maxV;
        this.maxT = maxT;
        this.nV = 0;
        this.nT = 0;
        this.live = 0;
        this.x = new Float64Array(maxV * 3);        // where each corner is
        this.p = new Float64Array(maxV * 3);        // where it was a step ago
        this.v = new Float64Array(maxV * 3);
        this.x0 = new Float64Array(maxV * 3);       // where it is in the jelly at rest
        this.w = new Float64Array(maxV);            // one over its mass
        this.depth = new Float64Array(maxV);        // how far inside the jelly it is, at rest
        this.sheet = new Int32Array(maxV);          // the stroke whose cut it lies on
        this.vt = [];                               // the tetrahedra round each corner

        this.tv = new Int32Array(maxT * 4);         // corners
        this.nb = new Int32Array(maxT * 4);         // the tetrahedron across each face, or -1
        this.fs = new Int32Array(maxT * 4);         // which surface an open face belongs to: 0 is the skin
        this.B = new Float64Array(maxT * 9);        // the inverse of its shape at rest
        this.vol = new Float64Array(maxT);
        this.alive = new Uint8Array(maxT);
        this.comp = new Int32Array(maxT);           // which piece it's part of
        this.kind = new Uint8Array(maxT);           // which flavour it is
        this.pieces = 0;
        this.locked = new Uint8Array(64);           // by piece: too small to cut any further
        this.gone = new Uint8Array(maxV);           // by corner: its piece has landed and left the physics for good

        // Things carried by the jelly, such as the eyes: { tet, bary: [4], x0: [3] }.
        this.anchors = [];

        // The knife's working data.
        this.tx = new Float64Array(maxV * 3);       // where a held corner was when it was first held
        this.frozen = new Uint8Array(maxV);
        this.sx = new Float64Array(maxV);
        this.sy = new Float64Array(maxV);
        this.dv = new Float64Array(maxV);
        this.sop = new Int32Array(maxV);
        this.zone = new Int32Array(maxV);
        this.kick = new Float64Array(maxV * 3);
        this.mark = new Int32Array(maxT);
        this.lab = new Int32Array(maxT);
        this.stamp = 0;
        this.op = 0;
        this.stroke = 0;
        this.surfaces = 0;
        this.version = 0;                           // goes up whenever the mesh changes
        this.builds = 0;                            // and whenever there's a whole new jelly
    }

    // ------------------------------------------------------------ building

    // One block of cubes for each jelly in the list, five tetrahedra to a cube, with every corner placed by the
    // jelly's own at(u, v, w). Each jelly is { nx, ny, nz, at, flavour }.
    build(list) {
        this.nV = this.nT = this.live = 0;
        this.builds++;
        this.alive.fill(0);
        this.vt.length = 0;
        this.anchors.length = 0;
        this.frozen.fill(0);
        this.gone.fill(0);
        this.sheet.fill(0);
        this.v.fill(0);
        const A = [[0, 3, 5, 6], [1, 0, 3, 5], [2, 0, 6, 3], [4, 0, 5, 6], [7, 3, 6, 5]];
        const Bs = [[1, 2, 4, 7], [0, 1, 2, 4], [3, 1, 7, 2], [5, 1, 4, 7], [6, 2, 7, 4]];
        const out = [0, 0, 0], c = new Array(8);
        for (const { nx, ny, nz, at, flavour = 0 } of list) {
            const base = this.nV, id = (i, j, k) => base + i + (nx + 1) * (j + (ny + 1) * k);
            for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
                at(i / nx, j / ny, k / nz, out);
                const n = this.nV++ * 3;
                for (let q = 0; q < 3; q++) this.x[n + q] = this.p[n + q] = this.x0[n + q] = out[q];
                this.vt.push([]);
            }
            for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
                for (let b = 0; b < 8; b++) c[b] = id(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2));
                for (const t of ((i + j + k) & 1 ? Bs : A)) this.kind[this.addTet(c[t[0]], c[t[1]], c[t[2]], c[t[3]])] = flavour;
            }
        }
        // Join faces up.
        const faces = new Map(), N = this.nV;
        this.nb.fill(-1, 0, this.nT * 4);
        this.fs.fill(0, 0, this.nT * 4);
        for (let t = 0; t < this.nT; t++) for (let f = 0; f < 4; f++) {
            let a = this.tv[4 * t + FACE[f][0]], b = this.tv[4 * t + FACE[f][1]], d = this.tv[4 * t + FACE[f][2]];
            if (a > b) [a, b] = [b, a];
            if (b > d) [b, d] = [d, b];
            if (a > b) [a, b] = [b, a];
            const key = (a * N + b) * N + d, other = faces.get(key);
            if (other === undefined) faces.set(key, t * 4 + f);
            else {
                this.nb[4 * t + f] = other >> 2;
                this.nb[other] = t;
            }
        }
        this.stroke = this.surfaces = 0;
        this.changed();
    }

    addTet(a, b, c, d) {
        const t = this.nT++;
        this.tv[4 * t] = a; this.tv[4 * t + 1] = b; this.tv[4 * t + 2] = c; this.tv[4 * t + 3] = d;
        this.rest(t);
        if (this.vol[t] < 0) {
            this.tv[4 * t + 2] = d; this.tv[4 * t + 3] = c;
            this.rest(t);
        }
        this.alive[t] = 1;
        this.live++;
        this.vt[a].push(t); this.vt[b].push(t); this.vt[c].push(t); this.vt[d].push(t);
        return t;
    }

    // A tetrahedron's size and the inverse of its shape, from where its corners are at rest.
    rest(t) {
        const { tv, x0, B } = this;
        const a = tv[4 * t] * 3, b = tv[4 * t + 1] * 3, c = tv[4 * t + 2] * 3, d = tv[4 * t + 3] * 3;
        const m00 = x0[b] - x0[a], m10 = x0[b + 1] - x0[a + 1], m20 = x0[b + 2] - x0[a + 2];
        const m01 = x0[c] - x0[a], m11 = x0[c + 1] - x0[a + 1], m21 = x0[c + 2] - x0[a + 2];
        const m02 = x0[d] - x0[a], m12 = x0[d + 1] - x0[a + 1], m22 = x0[d + 2] - x0[a + 2];
        const c0 = m11 * m22 - m12 * m21, c1 = m12 * m20 - m10 * m22, c2 = m10 * m21 - m11 * m20;
        const det = m00 * c0 + m01 * c1 + m02 * c2;
        this.vol[t] = det / 6;
        const o = t * 9;
        if (Math.abs(det) < 1e-14) { for (let i = 0; i < 9; i++) B[o + i] = 0; return; }
        const s = 1 / det;
        B[o] = c0 * s; B[o + 1] = (m02 * m21 - m01 * m22) * s; B[o + 2] = (m01 * m12 - m02 * m11) * s;
        B[o + 3] = c1 * s; B[o + 4] = (m00 * m22 - m02 * m20) * s; B[o + 5] = (m02 * m10 - m00 * m12) * s;
        B[o + 6] = c2 * s; B[o + 7] = (m01 * m20 - m00 * m21) * s; B[o + 8] = (m00 * m11 - m01 * m10) * s;
    }

    // Where a point of the resting jelly sits inside tetrahedron t, as four weights.
    bary(t, X, out) {
        const { tv, x0, B } = this, a = tv[4 * t] * 3, o = t * 9;
        const x = X[0] - x0[a], y = X[1] - x0[a + 1], z = X[2] - x0[a + 2];
        out[1] = B[o] * x + B[o + 1] * y + B[o + 2] * z;
        out[2] = B[o + 3] * x + B[o + 4] * y + B[o + 5] * z;
        out[3] = B[o + 6] * x + B[o + 7] * y + B[o + 8] * z;
        out[0] = 1 - out[1] - out[2] - out[3];
        return Math.min(out[0], out[1], out[2], out[3]);
    }

    // Pins something to the jelly at a point of its resting shape.
    anchor(X) {
        const b = [0, 0, 0, 0];
        let best = -1, score = -Infinity;
        for (let t = 0; t < this.nT; t++) {
            if (!this.alive[t]) continue;
            const s = this.bary(t, X, b);
            if (s > score) { score = s; best = t; }
        }
        const a = { tet: best, bary: [0, 0, 0, 0], x0: [X[0], X[1], X[2]] };
        this.bary(best, X, a.bary);
        this.anchors.push(a);
        return a;
    }

    // Where an anchor is now.
    where(a, out) {
        const { tv, x } = this, t = a.tet * 4;
        out[0] = out[1] = out[2] = 0;
        for (let i = 0; i < 4; i++) {
            const n = tv[t + i] * 3, k = a.bary[i];
            out[0] += x[n] * k; out[1] += x[n + 1] * k; out[2] += x[n + 2] * k;
        }
        return out;
    }

    // How the jelly round an anchor is stretched and turned: three columns, the resting x, y and z axes as they lie now.
    frame(a, out) {
        const { tv, x, B } = this, t = a.tet, o = t * 9;
        const i0 = tv[4 * t] * 3, i1 = tv[4 * t + 1] * 3, i2 = tv[4 * t + 2] * 3, i3 = tv[4 * t + 3] * 3;
        for (let r = 0; r < 3; r++) {
            const d1 = x[i1 + r] - x[i0 + r], d2 = x[i2 + r] - x[i0 + r], d3 = x[i3 + r] - x[i0 + r];
            out[r] = d1 * B[o] + d2 * B[o + 3] + d3 * B[o + 6];
            out[3 + r] = d1 * B[o + 1] + d2 * B[o + 4] + d3 * B[o + 7];
            out[6 + r] = d1 * B[o + 2] + d2 * B[o + 5] + d3 * B[o + 8];
        }
        return out;
    }

    // ------------------------------------------------------------ after a change

    // Weighs every corner, finds the separate pieces and throws away crumbs.
    changed(density = 1) {
        const { nT, nV, tv, nb, alive, comp, vol, w } = this;
        // Pieces.
        comp.fill(-1, 0, nT);
        const stack = [], sizes = [];
        let n = 0;
        for (let s = 0; s < nT; s++) {
            if (!alive[s] || comp[s] >= 0) continue;
            let size = 0;
            comp[s] = n;
            stack.push(s);
            while (stack.length) {
                const t = stack.pop();
                size += Math.abs(vol[t]);
                for (let f = 0; f < 4; f++) {
                    const o = nb[4 * t + f];
                    if (o >= 0 && comp[o] < 0) { comp[o] = n; stack.push(o); }
                }
            }
            sizes.push(size);
            n++;
        }
        // Crumbs: slivers shaved off between two cuts. Anything carrying an eye stays.
        const keep = new Uint8Array(n);
        for (const a of this.anchors) keep[comp[a.tet]] = 1;
        let dropped = false;
        for (let t = 0; t < nT; t++) {
            if (!alive[t] || sizes[comp[t]] > CRUMB || keep[comp[t]]) continue;
            alive[t] = 0;
            this.live--;
            dropped = true;
            for (let i = 0; i < 4; i++) {
                const list = this.vt[tv[4 * t + i]], at = list.indexOf(t);
                if (at >= 0) { list[at] = list[list.length - 1]; list.pop(); }
            }
        }
        this.pieces = n;
        this.sizes = sizes;
        if (this.locked.length < n) this.locked = new Uint8Array(n * 2);
        for (let c = 0; c < n; c++) this.locked[c] = sizes[c] < SMALL ? 1 : 0;

        // Mass, a quarter of each tetrahedron to each corner.
        w.fill(0, 0, nV);
        for (let t = 0; t < nT; t++) {
            if (!alive[t]) continue;
            const m = Math.abs(vol[t]) * density / 4;
            for (let i = 0; i < 4; i++) w[tv[4 * t + i]] += m;
        }
        for (let i = 0; i < nV; i++) w[i] = w[i] > 0 ? 1 / Math.max(w[i], MINMASS) : 0;

        this.depths();
        this.version++;
        return dropped;
    }

    // Takes whole pieces away: `gone[c]` says which. Call changed() afterwards.
    remove(gone) {
        const { nT, tv, alive, comp, vt } = this;
        let n = 0;
        for (let t = 0; t < nT; t++) {
            if (!alive[t] || !gone[comp[t]]) continue;
            alive[t] = 0;
            this.live--;
            n++;
            for (let i = 0; i < 4; i++) {
                const list = vt[tv[4 * t + i]], at = list.indexOf(t);
                if (at >= 0) { list[at] = list[list.length - 1]; list.pop(); }
            }
        }
        return n;
    }

    // Roughly how far each corner is from the surface, measured through the resting jelly along edges.
    // Only the first few layers matter: it's for pushing one piece out of another.
    depths() {
        const { nT, nV, tv, nb, alive, x0, depth } = this;
        depth.fill(DEEP, 0, nV);
        for (let t = 0; t < nT; t++) {
            if (!alive[t]) continue;
            for (let f = 0; f < 4; f++) {
                if (nb[4 * t + f] >= 0) continue;
                for (let k = 0; k < 3; k++) depth[tv[4 * t + FACE[f][k]]] = 0;
            }
        }
        for (let pass = 0; pass < 4; pass++) {
            let moved = false;
            for (let t = 0; t < nT; t++) {
                if (!alive[t]) continue;
                for (let e = 0; e < 6; e++) {
                    const a = tv[4 * t + EDGE[e][0]], b = tv[4 * t + EDGE[e][1]];
                    const da = depth[a], db = depth[b];
                    if (da === db) continue;
                    const l = Math.hypot(x0[a * 3] - x0[b * 3], x0[a * 3 + 1] - x0[b * 3 + 1], x0[a * 3 + 2] - x0[b * 3 + 2]);
                    if (da + l < db) { depth[b] = da + l; moved = true; } else if (db + l < da) { depth[a] = db + l; moved = true; }
                }
            }
            if (!moved) break;
        }
    }

    // ------------------------------------------------------------ cutting

    newVert(a, b, t) {
        const n = this.nV++, { x, p, v, x0, tx } = this;
        for (let c = 0; c < 3; c++) {
            const i = a * 3 + c, j = b * 3 + c, o = n * 3 + c;
            x[o] = x[i] + (x[j] - x[i]) * t;
            p[o] = p[i] + (p[j] - p[i]) * t;
            v[o] = v[i] + (v[j] - v[i]) * t;
            x0[o] = x0[i] + (x0[j] - x0[i]) * t;
            // Where the knife saw it: each end where it was held, or where it is.
            const ta = this.frozen[a] ? tx[i] : x[i], tb = this.frozen[b] ? tx[j] : x[j];
            tx[o] = ta + (tb - ta) * t;
        }
        this.frozen[n] = this.frozen[a] | this.frozen[b];
        this.gone[n] = 0;
        this.w[n] = Math.max(this.w[a], this.w[b]);
        this.depth[n] = 0;
        this.sheet[n] = 0;
        this.sop[n] = 0;
        this.zone[n] = 0;
        this.vt[n] = [];
        return n;
    }

    copyVert(a) {
        const n = this.nV++, { x, p, v, x0, tx } = this;
        for (let c = 0; c < 3; c++) {
            const i = a * 3 + c, o = n * 3 + c;
            x[o] = x[i]; p[o] = p[i]; v[o] = v[i]; x0[o] = x0[i]; tx[o] = tx[i];
        }
        this.frozen[n] = this.frozen[a];
        this.gone[n] = this.gone[a];
        this.w[n] = this.w[a];
        this.depth[n] = 0;
        this.sheet[n] = this.sheet[a];
        this.sop[n] = this.sop[a];
        this.zone[n] = this.zone[a];
        this.sx[n] = this.sx[a]; this.sy[n] = this.sy[a]; this.dv[n] = this.dv[a];
        this.vt[n] = [];
        return n;
    }

    // Where the edge from a to b can be cut in two, as near t as leaves no tetrahedron round it with a sliver,
    // or -1 if it can't be: it's already short, or something round it is already as small as they get. Slivers
    // are what the physics can't hold together: scribbled on, the jelly turned to spikes.
    divides(a, b, t) {
        if (this.live > MOST) return -1;
        const { tv, x0, vt, vol } = this, i = a * 3, j = b * 3;
        if (Math.hypot(x0[i] - x0[j], x0[i + 1] - x0[j + 1], x0[i + 2] - x0[j + 2]) < SHORT) return -1;
        let share = MINT;
        for (const T of vt[a]) {
            if (tv[4 * T] !== b && tv[4 * T + 1] !== b && tv[4 * T + 2] !== b && tv[4 * T + 3] !== b) continue;
            share = Math.max(share, FINE / vol[T]);
        }
        return share > 0.5 ? -1 : Math.min(1 - share, Math.max(share, t));
    }

    // Cuts the edge from a to b in two, a fraction t of the way along, and returns the new corner.
    // Every tetrahedron round the edge becomes two.
    bisect(a, b, t) {
        const { tv, nb, fs, vt } = this;
        const m = this.newVert(a, b, t);
        const ring = vt[a].filter(T => tv[4 * T] === b || tv[4 * T + 1] === b || tv[4 * T + 2] === b || tv[4 * T + 3] === b);
        const first = this.nT;
        const twin = T => first + ring.indexOf(T);
        this.nT += ring.length;
        for (let r = 0; r < ring.length; r++) {
            const T = ring[r], U = first + r;
            let ia = 0, ib = 0;
            for (let i = 0; i < 4; i++) {
                const q = tv[4 * T + i];
                if (q === a) ia = i; else if (q === b) ib = i;
                tv[4 * U + i] = q;
                nb[4 * U + i] = nb[4 * T + i];
                fs[4 * U + i] = fs[4 * T + i];
            }
            // T keeps a, U keeps b.
            tv[4 * T + ib] = m;
            tv[4 * U + ia] = m;
            // The far face of U was T's: tell whoever is across it.
            const far = nb[4 * U + ia];
            if (far >= 0) for (let i = 0; i < 4; i++) if (nb[4 * far + i] === T) { nb[4 * far + i] = U; break; }
            // The two faces that held the edge go to the twins of T's neighbours.
            for (let i = 0; i < 4; i++) {
                if (i === ia || i === ib) continue;
                const o = nb[4 * T + i];
                if (o >= 0) nb[4 * U + i] = twin(o);
                vt[tv[4 * U + i]].push(U);
            }
            // And the new face between the two halves.
            nb[4 * T + ia] = U;
            nb[4 * U + ib] = T;
            this.alive[U] = 1;
            this.live++;
            this.comp[U] = this.comp[T];
            this.kind[U] = this.kind[T];
            const list = vt[b], at = list.indexOf(T);
            list[at] = U;
            vt[m].push(T, U);
            this.rest(T);
            this.rest(U);
            for (const an of this.anchors) {
                if (an.tet !== T) continue;
                const inT = this.bary(T, an.x0, BA), inU = this.bary(U, an.x0, BB);
                if (inU > inT) { an.tet = U; an.bary = BB.slice(); } else an.bary = BA.slice();
            }
        }
        return m;
    }

    // Moves corner v by d (three numbers) without squashing anything round it. False if it can't.
    nudge(v, dx, dy, dz) {
        const { tv, nb, x, x0, vt, vol } = this, list = vt[v];
        // On the skin or an old cut it may slide along the surface, but mustn't dent it.
        const len = Math.hypot(dx, dy, dz);
        if (len < 1e-9) return true;
        for (const T of list) {
            for (let f = 0; f < 4; f++) {
                if (nb[4 * T + f] >= 0 || tv[4 * T + f] === v) continue;
                const a = tv[4 * T + FACE[f][0]] * 3, b = tv[4 * T + FACE[f][1]] * 3, c = tv[4 * T + FACE[f][2]] * 3;
                const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2];
                const wx = x[c] - x[a], wy = x[c + 1] - x[a + 1], wz = x[c + 2] - x[a + 2];
                const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
                if (Math.abs(nx * dx + ny * dy + nz * dz) > SLIDE * len * Math.hypot(nx, ny, nz)) return false;
            }
        }
        // The same move in the resting jelly, through the first decent tetrahedron round it.
        let rx = 0, ry = 0, rz = 0, found = false;
        for (const T of list) {
            if (Math.abs(vol[T]) < TINY) continue;
            const i0 = tv[4 * T] * 3, i1 = tv[4 * T + 1] * 3, i2 = tv[4 * T + 2] * 3, i3 = tv[4 * T + 3] * 3;
            // Now: columns are the edges from corner 0.
            const a = x[i1] - x[i0], b = x[i2] - x[i0], c = x[i3] - x[i0];
            const d = x[i1 + 1] - x[i0 + 1], e = x[i2 + 1] - x[i0 + 1], f = x[i3 + 1] - x[i0 + 1];
            const g = x[i1 + 2] - x[i0 + 2], h = x[i2 + 2] - x[i0 + 2], k = x[i3 + 2] - x[i0 + 2];
            const det = a * (e * k - f * h) - b * (d * k - f * g) + c * (d * h - e * g);
            if (Math.abs(det) < 1e-12) continue;
            // Weights of the move along those edges.
            const u1 = ((e * k - f * h) * dx + (c * h - b * k) * dy + (b * f - c * e) * dz) / det;
            const u2 = ((f * g - d * k) * dx + (a * k - c * g) * dy + (c * d - a * f) * dz) / det;
            const u3 = ((d * h - e * g) * dx + (b * g - a * h) * dy + (a * e - b * d) * dz) / det;
            rx = (x0[i1] - x0[i0]) * u1 + (x0[i2] - x0[i0]) * u2 + (x0[i3] - x0[i0]) * u3;
            ry = (x0[i1 + 1] - x0[i0 + 1]) * u1 + (x0[i2 + 1] - x0[i0 + 1]) * u2 + (x0[i3 + 1] - x0[i0 + 1]) * u3;
            rz = (x0[i1 + 2] - x0[i0 + 2]) * u1 + (x0[i2 + 2] - x0[i0 + 2]) * u2 + (x0[i3 + 2] - x0[i0 + 2]) * u3;
            found = true;
            break;
        }
        if (!found) return false;
        const n = v * 3, ox = x0[n], oy = x0[n + 1], oz = x0[n + 2];
        x0[n] += rx; x0[n + 1] += ry; x0[n + 2] += rz;
        for (const T of list) {
            const before = vol[T];
            this.rest(T);
            if (!(vol[T] > before * KEEP) || vol[T] < TINY || (vol[T] < FINE && vol[T] < before)) {
                x0[n] = ox; x0[n + 1] = oy; x0[n + 2] = oz;
                for (const U of list) this.rest(U);
                return false;
            }
        }
        x[n] += dx; x[n + 1] += dy; x[n + 2] += dz;
        this.p[n] += dx; this.p[n + 1] += dy; this.p[n + 2] += dz;
        this.tx[n] += dx; this.tx[n + 1] += dy; this.tx[n + 2] += dz;
        for (const an of this.anchors) if (list.includes(an.tet)) this.bary(an.tet, an.x0, an.bary);
        return true;
    }

    // If cutting faces has left the tetrahedra round a corner in separate groups, each group gets its own corner.
    split(v) {
        const { tv, nb, vt, mark, lab } = this, list = vt[v];
        if (list.length < 2) return;
        const id = ++this.stamp;
        let groups = 0;
        const stack = [];
        for (const s of list) {
            if (mark[s] === id) continue;
            mark[s] = id; lab[s] = groups;
            stack.push(s);
            while (stack.length) {
                const T = stack.pop();
                for (let i = 0; i < 4; i++) {
                    if (tv[4 * T + i] === v) continue;      // the face opposite i holds v unless i is v
                    const o = nb[4 * T + i];
                    if (o >= 0 && mark[o] !== id) { mark[o] = id; lab[o] = groups; stack.push(o); }
                }
            }
            groups++;
        }
        if (groups < 2) return;
        const mine = [], copies = [v];
        for (let g = 1; g < groups; g++) copies.push(this.copyVert(v));
        for (const T of list) {
            const g = lab[T];
            if (g === 0) { mine.push(T); continue; }
            const c = copies[g];
            for (let i = 0; i < 4; i++) if (tv[4 * T + i] === v) tv[4 * T + i] = c;
            vt[c].push(T);
        }
        vt[v] = mine;
    }

    // A new stroke of the knife.
    begin() {
        this.stroke++;
        this.surfaces++;
        this.frozen.fill(0, 0, this.nV);
    }

    end() {
        this.frozen.fill(0, 0, this.nV);
    }

    // The knife moves across the screen from (ax, ay) to (bx, by), in pixels, and cuts everything under that
    // line. view = { eye: [x, y, z], vp: the view-projection matrix, w, h, ray(sx, sy, out) }.
    // Returns how many faces came apart, and fills hit with where and which way.
    slice(view, ax, ay, bx, by, push = 0, hit = null) {
        const { tv, nb, fs, x, tx, frozen, sheet, sop, sx, sy, dv, vt, alive, comp, locked } = this;
        if (this.nT > this.maxT - 4000 || this.nV > this.maxV - 4000) return 0;
        const op = ++this.op, stroke = this.stroke;
        const e = view.eye, m = view.vp, W = view.w, H = view.h;
        view.ray(ax, ay, R0);
        view.ray(bx, by, R1);
        let nx = R0[1] * R1[2] - R0[2] * R1[1], ny = R0[2] * R1[0] - R0[0] * R1[2], nz = R0[0] * R1[1] - R0[1] * R1[0];
        const nl = Math.hypot(nx, ny, nz);
        if (nl < 1e-9) return 0;
        nx /= nl; ny /= nl; nz /= nl;
        const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey;

        // Where the knife sees a point: on the screen, and how far to one side of the cut it is.
        const see = (i, X, Y, Z) => {
            const cw = m[3] * X + m[7] * Y + m[11] * Z + m[15];
            sx[i] = ((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / cw * 0.5 + 0.5) * W;
            sy[i] = (0.5 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / cw * 0.5) * H;
            dv[i] = nx * (X - e[0]) + ny * (Y - e[1]) + nz * (Z - e[2]);
        };
        const look = i => {
            const n = i * 3;
            if (frozen[i]) see(i, tx[n], tx[n + 1], tx[n + 2]); else see(i, x[n], x[n + 1], x[n + 2]);
        };
        for (let i = 0; i < this.nV; i++) {
            look(i);
            // Already on this stroke's cut, and still on it: exactly on it, not a hair to one side.
            if (sheet[i] === stroke && Math.abs(dv[i]) < 1e-7) { dv[i] = 0; sop[i] = op; }
        }
        const onto = i => { sheet[i] = stroke; sop[i] = op; dv[i] = 0; declared.push(i); };
        const declared = [];

        // Every tetrahedron the line might cross.
        const pad = 2, lox = Math.min(ax, bx) - pad, hix = Math.max(ax, bx) + pad, loy = Math.min(ay, by) - pad, hiy = Math.max(ay, by) + pad;
        const work = [];
        for (let T = 0, n = this.nT; T < n; T++) {
            if (!alive[T] || locked[comp[T]]) continue;
            const a = tv[4 * T], b = tv[4 * T + 1], c = tv[4 * T + 2], d = tv[4 * T + 3];
            const da = dv[a], db = dv[b], dc = dv[c], dd = dv[d];
            if ((da > 0 && db > 0 && dc > 0 && dd > 0) || (da < 0 && db < 0 && dc < 0 && dd < 0)) continue;
            if (Math.max(sx[a], sx[b], sx[c], sx[d]) < lox || Math.min(sx[a], sx[b], sx[c], sx[d]) > hix) continue;
            if (Math.max(sy[a], sy[b], sy[c], sy[d]) < loy || Math.min(sy[a], sy[b], sy[c], sy[d]) > hiy) continue;
            work.push(T);
        }

        let guard = 0;
        while (work.length && guard++ < 400000) {
            const T = work.pop();
            if (this.nT > this.maxT - 64 || this.nV > this.maxV - 64) break;
            for (let k = 0; k < 6; k++) {
                const a = tv[4 * T + EDGE[k][0]], b = tv[4 * T + EDGE[k][1]];
                const da = dv[a], db = dv[b];
                if (da * db >= 0) continue;
                const t = da / (da - db);
                // Is the crossing on this stretch of the knife's path?
                const ia = a * 3, ib = b * 3;
                const pax = frozen[a] ? tx[ia] : x[ia], pay = frozen[a] ? tx[ia + 1] : x[ia + 1], paz = frozen[a] ? tx[ia + 2] : x[ia + 2];
                const pbx = frozen[b] ? tx[ib] : x[ib], pby = frozen[b] ? tx[ib + 1] : x[ib + 1], pbz = frozen[b] ? tx[ib + 2] : x[ib + 2];
                const X = pax + (pbx - pax) * t, Y = pay + (pby - pay) * t, Z = paz + (pbz - paz) * t;
                const cw = m[3] * X + m[7] * Y + m[11] * Z + m[15];
                const px = ((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / cw * 0.5 + 0.5) * W;
                const py = (0.5 - (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / cw * 0.5) * H;
                const u = ((px - ax) * ex + (py - ay) * ey) / L2;
                if (u < -1e-7 || u >= 1) continue;

                // Move whichever end is nearer on to the knife; failing that the other; failing that, cut the edge.
                const first = t < 0.5 ? a : b, second = t < 0.5 ? b : a;
                if (this.nudge(first, -dv[first] * nx, -dv[first] * ny, -dv[first] * nz)) onto(first);
                else if (Math.abs(t - 0.5) < SNAP - 0.5 + 0.2 && this.nudge(second, -dv[second] * nx, -dv[second] * ny, -dv[second] * nz)) onto(second);
                else {
                    const at = this.divides(a, b, t);
                    if (at < 0) {
                        // Too fine to cut any finer: the cut goes through the nearer corner where it stands. A
                        // little rough, on a scale too small to see, and nothing new is made.
                        onto(first);
                    } else {
                        const mid = this.bisect(a, b, at);
                        look(mid);
                        onto(mid);
                        for (const U of vt[mid]) work.push(U);
                    }
                }
                work.push(T);
                break;
            }
        }

        // Pull apart every face that now lies wholly on the cut.
        const cut = [], loose = [];
        const sid = this.surfaces * 2;
        for (const v of declared) {
            for (const T of vt[v]) {
                for (let f = 0; f < 4; f++) {
                    const N = nb[4 * T + f];
                    if (N < 0) continue;
                    const a = tv[4 * T + FACE[f][0]], b = tv[4 * T + FACE[f][1]], c = tv[4 * T + FACE[f][2]];
                    if (sheet[a] !== stroke || sheet[b] !== stroke || sheet[c] !== stroke) continue;
                    let g = 0;
                    while (nb[4 * N + g] !== T) g++;
                    // Which side of the knife T is on: its fourth corner says, or the way the face looks.
                    const far = dv[tv[4 * T + f]], near = dv[tv[4 * N + g]];
                    const side = far !== 0 ? far > 0 : near !== 0 ? near < 0 : this.facing(T, f, nx, ny, nz) < 0;
                    nb[4 * T + f] = -1; fs[4 * T + f] = sid + (side ? 0 : 1);
                    nb[4 * N + g] = -1; fs[4 * N + g] = sid + (side ? 1 : 0);
                    cut.push(T * 4 + f, N * 4 + g);
                    loose.push(a, b, c);
                }
            }
        }
        if (cut.length) {
            for (const v of loose) this.split(v);
            // A shove apart, so the cut opens.
            if (push > 0) {
                const kick = this.kick, touched = [];
                for (const c of cut) {
                    const T = c >> 2, f = c & 3;
                    const a = tv[4 * T + FACE[f][0]], b = tv[4 * T + FACE[f][1]], d = tv[4 * T + FACE[f][2]];
                    const s = this.facing(T, f, nx, ny, nz) > 0 ? -1 : 1;
                    for (const q of [a, b, d]) {
                        if (kick[q * 3] === 0 && kick[q * 3 + 1] === 0 && kick[q * 3 + 2] === 0) touched.push(q);
                        kick[q * 3] += nx * s; kick[q * 3 + 1] += ny * s; kick[q * 3 + 2] += nz * s;
                    }
                }
                for (const q of touched) {
                    const n = q * 3, l = Math.hypot(kick[n], kick[n + 1], kick[n + 2]);
                    if (l > 1e-9 && this.w[q] > 0) {
                        this.v[n] += kick[n] / l * push; this.v[n + 1] += kick[n + 1] / l * push; this.v[n + 2] += kick[n + 2] / l * push;
                    }
                    kick[n] = kick[n + 1] = kick[n + 2] = 0;
                }
            }
            if (hit) {
                let hx = 0, hy = 0, hz = 0, count = 0;
                for (const v of loose) { hx += x[v * 3]; hy += x[v * 3 + 1]; hz += x[v * 3 + 2]; count++; }
                hit.at = [hx / count, hy / count, hz / count];
                hit.normal = [nx, ny, nz];
            }
        }

        // Hold still everything round the knife's tip, so the next stretch joins onto this one exactly even
        // though the jelly has wobbled on in between.
        const zone = this.zone;
        for (let T = 0, n = this.nT; T < n; T++) {
            if (!alive[T]) continue;
            const a = tv[4 * T], b = tv[4 * T + 1], c = tv[4 * T + 2], d = tv[4 * T + 3];
            if (Math.max(sx[a], sx[b], sx[c], sx[d]) < bx - ZONE || Math.min(sx[a], sx[b], sx[c], sx[d]) > bx + ZONE) continue;
            if (Math.max(sy[a], sy[b], sy[c], sy[d]) < by - ZONE || Math.min(sy[a], sy[b], sy[c], sy[d]) > by + ZONE) continue;
            zone[a] = zone[b] = zone[c] = zone[d] = op;
        }
        for (let i = 0, n = this.nV; i < n; i++) {
            if (zone[i] === op) {
                if (!frozen[i]) {
                    frozen[i] = 1;
                    tx[i * 3] = x[i * 3]; tx[i * 3 + 1] = x[i * 3 + 1]; tx[i * 3 + 2] = x[i * 3 + 2];
                }
            } else frozen[i] = 0;
        }

        if (declared.length) this.dirty = true;
        return cut.length / 2;
    }

    // How squarely face f of tetrahedron T looks along a direction.
    facing(T, f, nx, ny, nz) {
        const { tv, x } = this;
        const a = tv[4 * T + FACE[f][0]] * 3, b = tv[4 * T + FACE[f][1]] * 3, c = tv[4 * T + FACE[f][2]] * 3;
        const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2];
        const vx = x[c] - x[a], vy = x[c + 1] - x[a + 1], vz = x[c + 2] - x[a + 2];
        return (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz;
    }
}

export const SMALL = 0.1;    // a piece smaller than this can't be cut again: about a fortieth of the jelly
const FINE = 1.4e-5;        // no cut leaves a tetrahedron smaller than this: about a fiftieth of one of the first
const SHORT = 0.06;         // or divides an edge shorter than this
const MOST = 15000;         // and past this many tetrahedra, cuts only use the corners already there
const CRUMB = 0.0015;       // a piece smaller than this is a crumb
const MINMASS = 2e-3;       // no corner is lighter than this
const TINY = 1e-9;          // a tetrahedron smaller than this is ignored
const DEEP = 1;             // as deep as a depth gets
const R0 = [0, 0, 0], R1 = [0, 0, 0], BA = [0, 0, 0, 0], BB = [0, 0, 0, 0];
