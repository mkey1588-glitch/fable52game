// Who is that? Click (or tap) a person: a small card names them, says what they are and what they are doing,
// and offers to walk with them. The card stays over their head until dismissed.
import * as THREE from 'three';

const KIND = { man: 'A citizen', woman: 'A woman of the neighbourhood', child: 'A child', elder: 'An old man', worker: 'A labourer', official: 'A clerk of the prefecture', soldier: 'A soldier', slave: 'A household slave' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

export class Inspector {
  constructor(app, root) {
    this.app = app; this.who = null; this.follow = null; this.last = new THREE.Vector3(); this.v = new THREE.Vector3();
    this.card = el('div', 'who'); this.card.hidden = true;
    this.nameEl = el('div', 'who-name'); this.roleEl = el('div', 'who-role'); this.doingEl = el('div', 'who-doing');
    this.followBtn = el('button', 'mini', 'Walk with them'); this.closeBtn = el('button', 'mini', 'Close');
    const row = el('div', 'who-row'); row.append(this.followBtn, this.closeBtn);
    this.card.append(this.nameEl, this.roleEl, this.doingEl, row); root.append(this.card);
    this.followBtn.onclick = () => { this.follow = this.follow ? null : this.who; if (this.follow) this.last.set(this.follow.g.x, this.follow.g.y, this.follow.g.z); this.followBtn.classList.toggle('on', !!this.follow); this.followBtn.textContent = this.follow ? 'Walking with them' : 'Walk with them'; };
    this.closeBtn.onclick = () => this.clear();
    const cv = app.canvas; let down = null;
    cv.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), b: e.button }; });
    cv.addEventListener('pointerup', (e) => { if (!down || down.b !== 0) return; const d = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null; if (d < 6 && dt < 450) this.click(e.clientX, e.clientY); });
    addEventListener('keydown', (e) => { if (e.code === 'Escape') this.clear(); else if (this.follow && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) this.followBtn.onclick(); });
    cv.addEventListener('wheel', () => { if (this.follow) this.followBtn.onclick(); }, { passive: true });
  }
  clear() { this.who = null; this.follow = null; this.card.hidden = true; this.followBtn.classList.remove('on'); this.followBtn.textContent = 'Walk with them'; }
  click(cx, cy) {
    const a = this.app, pk = a.controls.pick(cx, cy, 120), o = a.camera.position, d = pk.dir, st = a.street; if (!st) return;
    let w = st.pick ? st.pick(o, d, 120) : null;
    if (w && Number.isFinite(pk.dist)) { const g = w.g; if (pk.dist < Math.hypot(g.x - o.x, g.y + 1 - o.y, g.z - o.z) - 0.8 && !(a.plan && a.plan.lotAt(g.x, g.z))) w = null; }      // a house stands between (people inside shops and arcades can still be asked)
    if (!w && !st.pick) {                                              // simple test against upright capsules
      let best = Infinity; const h2 = d.x * d.x + d.z * d.z;
      for (const p of st.walkers) {
        if (p.hidden || p.dead || !p.g) continue; const g = p.g, s = g.s || 1;
        const t = h2 > 1e-6 ? ((g.x - o.x) * d.x + (g.z - o.z) * d.z) / h2 : (g.y + 0.9 * s - o.y) / d.y; if (t < 0.2 || t > best) continue;
        const px = o.x + d.x * t, py = o.y + d.y * t, pz = o.z + d.z * t; if (Math.hypot(px - g.x, pz - g.z) > 0.36 * s + t * 0.004 || py < g.y - 0.1 || py > g.y + 1.85 * s) continue;
        best = t; w = p;
      }
      if (w && Number.isFinite(pk.dist) && pk.dist < best - 0.6) w = null;         // a wall is in the way
    }
    if (!w) { if (!this.follow) this.clear(); return; }
    this.who = w; this.card.hidden = false; this.fill();
  }
  describe(w) {
    if (w.who) return w.who;
    const k = (w.look && w.look.kind) || 'man', g = w.g;
    const doing = w.carry ? 'carrying a load to a door further on' : w.mule ? 'leading a laden mule through the street' : w.mate || w.lead ? 'walking with a companion' : g && g.v < 0.1 ? 'pausing in the street' : 'on the way through the quarter';
    return { name: '', role: KIND[k] || 'A Roman', doing };
  }
  fill() { const d = this.describe(this.who); this.nameEl.textContent = d.name || d.role; this.roleEl.textContent = d.name ? d.role : ''; this.roleEl.hidden = !d.name; this.doingEl.textContent = d.doing ? d.doing.charAt(0).toUpperCase() + d.doing.slice(1) + '.' : ''; this._txt = d.doing; }
  update() {
    const w = this.who; if (!w) return;
    if (w.dead || w.hidden || !w.g) { this.clear(); return; }
    const a = this.app, g = w.g, hp = g.pose && g.pose.headPos;
    if (this.follow === w) { const dx = g.x - this.last.x, dy = g.y - this.last.y, dz = g.z - this.last.z; if (Math.abs(dx) + Math.abs(dz) < 3) { a.controls.pos.x += dx; a.controls.pos.y += dy; a.controls.pos.z += dz; } this.last.set(g.x, g.y, g.z); }
    const d = this.describe(w); if (d.doing !== this._txt) this.fill();
    this.v.set(hp ? hp[0] : g.x, (hp ? hp[1] : g.y + 1.7) + 0.32, hp ? hp[2] : g.z).project(a.camera);
    const front = this.v.z > -1 && this.v.z < 1 && Math.abs(this.v.x) < 1.2 && Math.abs(this.v.y) < 1.2, dist = a.camera.position.distanceTo(new THREE.Vector3(g.x, g.y + 1, g.z));
    if (dist > 160) { this.clear(); return; }
    this.card.style.visibility = front ? 'visible' : 'hidden';
    const r = a.ui.root, x = (this.v.x + 1) / 2 * r.clientWidth, y = (1 - this.v.y) / 2 * r.clientHeight;
    this.card.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${Math.max(70, y).toFixed(1)}px)`;
  }
}
