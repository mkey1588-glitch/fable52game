// Geometry worker: builds the plan once, then housing tiles and monuments on request.
import { buildLattice, makeSampler } from '../world/terrain.js';
import { buildPlan, attachQueries } from '../world/plan.js';
import { SITE } from '../world/data.js';
import { Geo } from '../core/geo.js';
import { buildFarRegion } from './far.js';

let plan = null, heightAt = null;
const mods = new Map();

async function handle(m) {
  if (m.type === 'init') {
    const t0 = performance.now();
    heightAt = makeSampler(buildLattice()); plan = attachQueries(buildPlan(heightAt));
    return { lots: plan.lots.length, ms: Math.round(performance.now() - t0) };
  }
  if (m.type === 'far') {
    const r = buildFarRegion(plan, heightAt, m.keys);
    return { result: r, transfer: Geo.transfer(r.pack) };
  }
  if (m.type === 'near' || m.type === 'close') {
    const r = m.type === 'near' ? (await import('./near.js')).buildNearTile(plan, heightAt, m.key) : (await import('./close.js')).buildCloseCell(plan, heightAt, m.key, m.ci, m.cj);
    const transfer = []; for (const k in r) if (r[k] && r[k].pos) transfer.push(...Geo.transfer(r[k]));
    return { result: r, transfer };
  }
  if (m.type === 'call') {                                                // generic: run a pure builder module with the plan at hand
    const mod = await import(m.module), r = await mod[m.fn]({ plan, heightAt }, m.args || {}), transfer = [];
    const scan = (o, d) => { if (!o || typeof o !== 'object' || ArrayBuffer.isView(o) || d > 4) return; if (o.pos && o.idx && o.pos.buffer) { transfer.push(...Geo.transfer(o)); return; } if (Array.isArray(o)) { for (const v of o) scan(v, d + 1); } else for (const k in o) scan(o[k], d + 1); };
    scan(r, 0);
    return { result: r, transfer };
  }
  if (m.type === 'parts') {                                               // figure parts at a level of detail: [[name, lod], ...]
    if (!partsMod) { partsMod = await import('../people/parts.js'); await import('../people/parts_basic.js'); await import('../people/body/index.js'); await import('../people/garb/index.js'); await import('../people/fauna/kinds.js'); }
    const out = [], transfer = [];
    for (const [name, lod] of m.list) {
      try { const pm = partsMod.partMesh(name, lod); out.push({ name, lod, mesh: pm }); for (const k of ['pos', 'nrm', 'uv', 'skinI', 'skinW', 'mat', 'idx']) transfer.push(pm[k].buffer); }
      catch (err) { out.push({ name, lod, error: String(err) }); }
    }
    for (const o of out) partsMod.dropPart(o.name, o.lod);              // the arrays leave this worker
    return { result: out, transfer };
  }
  if (m.type === 'statues') {                                             // statues of one monument at a level of detail; only: indices to build
    const r = await statueBatch(m.list, m.level, m.only || null);
    return { result: r, transfer: Geo.transfer(r.pack) };
  }
  if (m.type === 'monument') {
    const site = SITE[m.site] || m.siteRecord; if (!site) throw new Error('unknown site ' + m.site);
    let mod = mods.get(site.kind); if (!mod) { mod = await import(`../monuments/${site.kind}.js`); mods.set(site.kind, mod); }
    const c = Math.cos(site.a), s = Math.sin(site.a);
    const ctx = { lod: m.lod, site: { opts: {}, ...site }, seed: m.seed || 1,
      groundY: (lx, lz) => heightAt(site.x + lx * c - lz * s, site.z + lx * s + lz * c) - site.y };
    if (m.lod === 'close') {                                            // arm's-reach layer around the visitor (see docs/V2_FABRIC.md)
      const has = typeof mod.close === 'function', mem = m.members || [];
      if (!has && !mem.length) return { none: !has, empty: true };
      ctx.focus = m.focus; ctx.radius = m.radius;
      const rc = (has && mod.close(ctx)) || {}, gc = rc.close || new Geo(1 << 12);
      let hide = [];                                                    // columns near the visitor are redrawn from the ornament library
      if (mem.length) { if (!upgradeMod) upgradeMod = await import('../monuments/upgrade.js'); hide = upgradeMod.upgradeMembers(gc, mem, m.focus); }
      if (rc.hide && m.named) for (const id of rc.hide) { const i = m.named[id]; if (i !== undefined) hide.push(i); }      // named members the module has redrawn
      if (!gc.nv) return { none: !has, empty: true, static: !!rc.static };
      const pk = gc.pack();
      return { result: { pack: pk, hide, spots: rc.spots || [], fx: rc.fx || [], lamps: rc.lamps || [], static: !!rc.static && !mem.length }, transfer: Geo.transfer(pk) };
    }
    const res = mod.build(ctx) || {};
    const geo = m.lod === 'far' ? res.far : res.near; if (!geo) throw new Error(`monument ${site.kind} returned no ${m.lod} geometry`);
    const pack = geo.pack(), statues = m.lod === 'near' ? (geo.statues || []) : [], members = m.lod === 'near' ? (geo.members || []) : [];
    let stFar = null; if (statues.length) stFar = (await statueBatch(statues, 2, null)).pack;        // massing of the statues, shown until finer ones arrive
    return { result: { pack, statues, stFar, members, anchors: res.anchors || {}, decks: res.decks || [], lights: res.lights || [], info: res.info || {} }, transfer: Geo.transfer(pack).concat(stFar ? Geo.transfer(stFar) : []) };
  }
  throw new Error('unknown job ' + m.type);
}

// Statues recorded by a monument, drawn from the figure model. Returns { pack, ranges: [{ i, start, count }] }.
let statueMod = null, upgradeMod = null, partsMod = null;
async function statueBatch(list, level, only) {
  if (!statueMod) statueMod = await import('../people/statue.js');
  const g = new Geo(1 << 14), ranges = [];
  for (let i = 0; i < list.length; i++) {
    if (only && !only.includes(i)) continue; const st = list[i], start = g.ni;
    g.push(); g.M = st.m.slice(); try { statueMod.statueInto(g, st, level); } catch (err) { console.error('statue failed', err); } g.pop();
    ranges.push({ i, start, count: g.ni - start });
  }
  return { pack: g.pack(), ranges };
}

self.onmessage = async (e) => {
  const m = e.data;
  try { const r = await handle(m); if (r && r.transfer) self.postMessage({ id: m.id, result: r.result }, r.transfer); else self.postMessage({ id: m.id, result: r }); }
  catch (err) { self.postMessage({ id: m.id, error: String((err && err.stack) || err) }); }
};
