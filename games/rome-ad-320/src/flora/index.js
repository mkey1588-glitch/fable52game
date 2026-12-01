// Vegetation that is not part of a building tile: grass tufts, weeds and wild flowers on grass ground around the
// visitor, reeds along the banks of the Tiber. (Owner: vegetation.) Constructed once at boot; update() runs every
// frame and only decides which cells of ground cover should exist: the cells are built by ground.js in the city's
// geometry workers and drawn with the surface material, so they bend in the wind and take shadows like the rest.
// Trees and gardens inside the housing tiles are built in workers by trees.js and garden.js.
import * as THREE from 'three';
import { GU, makeSurfaceMaterial, surfaceMesh } from '../render/materials.js';
import { riverSD, HALF } from '../world/terrain.js';

// size of a cell, how far from the visitor cells are kept, samples of the ground-cover texture per side, ceiling
const LAYERS = [{ k: 'fine', size: 8, reach: 14, n: 4, top: 60 }, { k: 'coarse', size: 24, reach: 48, n: 9, top: 140 }, { k: 'bank', size: 48, reach: 300, n: 17, top: 420 }];

export class Flora {
  constructor(app) {
    this.app = app; this.cells = new Map(); this.pending = 0; this.frame = 0; this.verts = 0;
    this.group = new THREE.Group(); this.group.name = 'flora'; app.scene.add(this.group);
    this.material = makeSurfaceMaterial({ key: 'city' });
    this.url = new URL('./ground.js', import.meta.url).href; this.local = null; this.grass = null; this.paved = null; this.n = 0;
  }
  // The ground-cover texture is painted on a canvas at boot: keep where grass grows and where the ground is paved.
  _read() {
    const tex = GU.uSplat.value, img = tex && tex.image;
    if (!img || !img.getContext) return !!this.app.lab;                    // lab: open grass everywhere
    const n = img.width, d = img.getContext('2d').getImageData(0, 0, n, n).data, grass = new Uint8Array(n * n), paved = new Uint8Array(n * n);
    for (let i = 0, k = 0; i < n * n; i++, k += 4) { const m = d[k] > d[k + 1] ? d[k] : d[k + 1]; paved[i] = m; grass[i] = m < 40 && d[k + 2] >= 173 ? 255 : 0; }
    this.grass = grass; this.paved = paved; this.n = n; return true;
  }
  _mask(src, x0, z0, size, n) {
    const out = new Uint8Array(n * n), N = this.n, s = N / (2 * HALF); let any = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const px = Math.min(N - 1, Math.max(0, Math.floor((x0 + size * i / (n - 1) + HALF) * s))), pz = Math.min(N - 1, Math.max(0, Math.floor((z0 + size * j / (n - 1) + HALF) * s)));
      any |= out[j * n + i] = src[pz * N + px];
    }
    return any ? out : null;
  }
  _request(c, L) {
    const a = { x0: c.i * L.size, z0: c.j * L.size, size: L.size, layer: L.k, n: L.n, grass: null, paved: null };
    if (this.grass) {
      if (L.k === 'bank') { if (Math.abs(riverSD(a.x0 + L.size / 2, a.z0 + L.size / 2)) > L.size) { c.state = 2; return; } a.paved = this._mask(this.paved, a.x0, a.z0, L.size, L.n); }
      else { a.grass = this._mask(this.grass, a.x0, a.z0, L.size, L.n); if (!a.grass) { c.state = 2; return; } }
    } else if (L.k === 'bank') { c.state = 2; return; }
    c.state = 1; this.pending++;
    const pool = this.app.city && this.app.city.pool, cam = this.app.camera.position;
    const job = pool
      ? pool.run({ type: 'call', module: this.url, fn: 'floraCell', args: a }, () => Math.hypot(a.x0 - cam.x, a.z0 - cam.z), () => c.dead)
      : (this.local || (this.local = import('./ground.js'))).then((m) => m.floraCell({ plan: null, heightAt: (x, z) => this.app.world.groundY(x, z) }, a));
    job.then((res) => {
      this.pending--; if (!res || c.dead) { c.state = 0; return; }
      c.state = 2; if (!res.pack.nv) return;
      c.mesh = surfaceMesh(res.pack, this.material, false); c.mesh.matrixAutoUpdate = false; this.group.add(c.mesh); this.verts += res.pack.nv;
    }).catch((e) => { this.pending--; c.state = 3; if (!this.warned) { this.warned = true; console.warn('ground cover failed', e); } });
  }
  update(dt, app) {
    if (this.ready === undefined) this.ready = this._read();
    if (!this.ready || (this.frame++ & 3)) return;
    const cam = app.camera.position, alt = Math.max(0, cam.y - app.world.groundY(cam.x, cam.z));
    for (const L of LAYERS) {
      if (alt > L.top) continue;
      const n = Math.ceil(L.reach / L.size), ci = Math.floor(cam.x / L.size), cj = Math.floor(cam.z / L.size);
      for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
        if (Math.hypot((i + 0.5) * L.size - cam.x, (j + 0.5) * L.size - cam.z) > L.reach + L.size * 0.5) continue;
        const key = L.k + i + ',' + j; let c = this.cells.get(key);
        if (!c) this.cells.set(key, c = { i, j, L, state: 0, mesh: null, dead: false });
        if (c.state === 0 && this.pending < 6) this._request(c, L);
      }
    }
    for (const [key, c] of this.cells) {                                   // retire what is out of range or out of sight from above
      const L = c.L, d = Math.hypot((c.i + 0.5) * L.size - cam.x, (c.j + 0.5) * L.size - cam.z);
      if (c.mesh) c.mesh.visible = alt <= L.top * 1.15;
      if (d < L.reach * 1.35 + L.size && alt <= L.top * 1.5) continue;
      c.dead = true; this.cells.delete(key);
      if (c.mesh) { this.group.remove(c.mesh); c.mesh.geometry.dispose(); this.verts -= c.mesh.geometry.attributes.position.count; c.mesh = null; }
    }
  }
}
