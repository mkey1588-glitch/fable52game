// The jelly's skin: every open face of the mesh, rounded off for drawing.
//
// The mesh is coarse, so each triangle is drawn as a curved patch that bends to follow the normals at its
// corners. Normals are shared round a corner only between faces of the same surface, so the skin is smooth and
// a cut has a crisp edge. Where two surfaces meet, both sides curve their shared edge along the crease, so no gap opens.
import { FACE } from './body.js';

export const PATCH = 16;                // texels per triangle
export const ROW = 64;                  // triangles per row of the texture

export class Surface {
    constructor(body, max = 60000) {
        this.body = body;
        this.max = max;
        this.count = 0;
        this.tri = new Int32Array(max * 3);         // corners
        this.slot = new Int32Array(max * 3);        // which shared normal each corner uses
        this.far = new Int32Array(max * 6);         // for each edge, the other side's normals at its two ends: -1 smooth, -2 open
        this.cut = new Uint8Array(max);
        this.kind = new Uint8Array(max);            // which flavour of jelly it's the skin of
        this.normals = new Float32Array(max * 9);
        this.data = new Float32Array(max * PATCH * 4);
        this.version = -1;
    }

    rebuild() {
        const b = this.body, { tv, nb, fs, alive } = b, N = b.maxV;
        const slots = new Map(), edges = new Map();
        let n = 0, ns = 0;
        const { tri, slot, far, cut, kind } = this;
        const sid = new Int32Array(this.max);
        for (let t = 0; t < b.nT && n < this.max; t++) {
            if (!alive[t]) continue;
            for (let f = 0; f < 4; f++) {
                if (nb[4 * t + f] >= 0 || n >= this.max) continue;
                const s = fs[4 * t + f];
                sid[n] = s;
                cut[n] = s ? 1 : 0;
                kind[n] = b.kind[t];
                for (let k = 0; k < 3; k++) {
                    const v = tv[4 * t + FACE[f][k]], key = v * 8192 + (s & 8191);
                    let at = slots.get(key);
                    if (at === undefined) slots.set(key, at = ns++);
                    tri[n * 3 + k] = v;
                    slot[n * 3 + k] = at;
                }
                n++;
            }
        }
        // Pair up the two triangles on each edge.
        far.fill(-2, 0, n * 6);
        for (let i = 0; i < n; i++) {
            for (let e = 0; e < 3; e++) {
                const a = tri[i * 3 + e], c = tri[i * 3 + (e + 1) % 3];
                const key = a < c ? a * N + c : c * N + a, other = edges.get(key);
                if (other === undefined) { edges.set(key, i * 3 + e); continue; }
                if (other < 0) continue;                // a third triangle on this edge: leave them all straight
                edges.set(key, -1);
                const j = Math.floor(other / 3), g = other % 3;
                if (far[j * 6 + g * 2] !== -2) continue;
                if (sid[i] === sid[j]) {
                    far[i * 6 + e * 2] = far[i * 6 + e * 2 + 1] = far[j * 6 + g * 2] = far[j * 6 + g * 2 + 1] = -1;
                } else {
                    // j's edge runs the other way: its start is this one's end.
                    far[i * 6 + e * 2] = slot[j * 3 + (g + 1) % 3];
                    far[i * 6 + e * 2 + 1] = slot[j * 3 + g];
                    far[j * 6 + g * 2] = slot[i * 3 + (e + 1) % 3];
                    far[j * 6 + g * 2 + 1] = slot[i * 3 + e];
                }
            }
        }
        this.count = n;
        this.slots = ns;
        if (!this.sn || this.sn.length < ns * 3) this.sn = new Float32Array(Math.max(ns * 3, 4096) * 2);
        this.version = b.version;
    }

    // Writes this frame's patches into data, ready to go to the texture. Returns how many triangles.
    fill() {
        const b = this.body;
        if (this.version !== b.version) this.rebuild();
        const { tri, slot, far, cut, kind, data, normals, count } = this, x = b.x, sn = this.sn;
        sn.fill(0, 0, this.slots * 3);
        for (let i = 0; i < count; i++) {
            const a = tri[i * 3] * 3, c = tri[i * 3 + 1] * 3, d = tri[i * 3 + 2] * 3;
            const ux = x[c] - x[a], uy = x[c + 1] - x[a + 1], uz = x[c + 2] - x[a + 2];
            const vx = x[d] - x[a], vy = x[d + 1] - x[a + 1], vz = x[d + 2] - x[a + 2];
            const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
            normals[i * 3] = nx; normals[i * 3 + 1] = ny; normals[i * 3 + 2] = nz;
            for (let k = 0; k < 3; k++) {
                const s = slot[i * 3 + k] * 3;
                sn[s] += nx; sn[s + 1] += ny; sn[s + 2] += nz;
            }
        }
        for (let s = 0, n = this.slots * 3; s < n; s += 3) {
            const l = Math.hypot(sn[s], sn[s + 1], sn[s + 2]);
            if (l > 1e-12) { sn[s] /= l; sn[s + 1] /= l; sn[s + 2] /= l; } else sn[s] = sn[s + 1] = sn[s + 2] = 0;
        }
        const P = this.P ??= new Float64Array(9), Nn = this.Nn ??= new Float64Array(9);
        for (let i = 0; i < count; i++) {
            const o = i * PATCH * 4;
            let fx = normals[i * 3], fy = normals[i * 3 + 1], fz = normals[i * 3 + 2];
            const fl = Math.hypot(fx, fy, fz) || 1;
            fx /= fl; fy /= fl; fz /= fl;
            for (let k = 0; k < 3; k++) {
                const v = tri[i * 3 + k] * 3, s = slot[i * 3 + k] * 3;
                P[k * 3] = x[v]; P[k * 3 + 1] = x[v + 1]; P[k * 3 + 2] = x[v + 2];
                // A shared normal that has turned away from this face is no use to it.
                if (sn[s] * fx + sn[s + 1] * fy + sn[s + 2] * fz > 0.15) { Nn[k * 3] = sn[s]; Nn[k * 3 + 1] = sn[s + 1]; Nn[k * 3 + 2] = sn[s + 2]; }
                else { Nn[k * 3] = fx; Nn[k * 3 + 1] = fy; Nn[k * 3 + 2] = fz; }
                // The spare number beside the first corner says whether it's a cut face, and beside the second, which flavour.
                data[o + k * 4] = P[k * 3]; data[o + k * 4 + 1] = P[k * 3 + 1]; data[o + k * 4 + 2] = P[k * 3 + 2]; data[o + k * 4 + 3] = k === 0 ? cut[i] : kind[i];
                const q = o + (10 + k) * 4;
                data[q] = Nn[k * 3]; data[q + 1] = Nn[k * 3 + 1]; data[q + 2] = Nn[k * 3 + 2];
            }
            // Two points along each edge, a third of the way in from each end.
            let ex = 0, ey = 0, ez = 0;
            for (let e = 0; e < 3; e++) {
                const a = e * 3, c = ((e + 1) % 3) * 3;
                const dx = P[c] - P[a], dy = P[c + 1] - P[a + 1], dz = P[c + 2] - P[a + 2];
                for (let end = 0; end < 2; end++) {
                    const at = end ? c : a, sign = end ? -1 : 1, other = far[i * 6 + e * 2 + end];
                    let px = P[at] + sign * dx / 3, py = P[at + 1] + sign * dy / 3, pz = P[at + 2] + sign * dz / 3;
                    if (other !== -2) {
                        const nx = Nn[at], ny = Nn[at + 1], nz = Nn[at + 2];
                        let done = false;
                        if (other >= 0) {
                            // A crease: along the line both surfaces share.
                            const mx = sn[other * 3], my = sn[other * 3 + 1], mz = sn[other * 3 + 2];
                            let tx = ny * mz - nz * my, ty = nz * mx - nx * mz, tz = nx * my - ny * mx;
                            const tl = tx * tx + ty * ty + tz * tz;
                            if (tl > 0.02) {
                                const along = (dx * tx + dy * ty + dz * tz) / tl / 3 * sign;
                                px = P[at] + tx * along; py = P[at + 1] + ty * along; pz = P[at + 2] + tz * along;
                                done = true;
                            } else if (nx * mx + ny * my + nz * mz < 0) done = true;       // back to back: straight
                        }
                        if (!done) {
                            // Smooth: in the plane the corner's normal sets.
                            const off = (dx * nx + dy * ny + dz * nz) * sign / 3;
                            px -= nx * off; py -= ny * off; pz -= nz * off;
                        }
                    }
                    const q = o + (3 + e * 2 + end) * 4;
                    data[q] = px; data[q + 1] = py; data[q + 2] = pz;
                    ex += px; ey += py; ez += pz;
                }
            }
            // And one in the middle.
            ex /= 6; ey /= 6; ez /= 6;
            const cx = (P[0] + P[3] + P[6]) / 3, cy = (P[1] + P[4] + P[7]) / 3, cz = (P[2] + P[5] + P[8]) / 3;
            const q = o + 9 * 4;
            data[q] = ex + (ex - cx) / 2; data[q + 1] = ey + (ey - cy) / 2; data[q + 2] = ez + (ez - cz) / 2;
        }
        return count;
    }
}
