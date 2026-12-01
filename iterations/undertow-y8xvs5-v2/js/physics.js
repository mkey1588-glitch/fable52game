/* Undertow V3 — 2D OBB fixed-timestep physics, collision pair dedup, & zero-GC DynamicRopeMesh. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const rand = (a, b) => a + Math.random() * (b - a);
  const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

  const axes = b => { const c = Math.cos(b.a), s = Math.sin(b.a); return [c, -s, s, c]; };
  const toWorld = (b, lx, lz) => { const [ux, uxz, uzx, uz] = axes(b); return [b.x + ux * lx + uzx * lz, b.z + uxz * lx + uz * lz]; };
  const toLocal = (b, x, z) => { const [ux, uxz, uzx, uz] = axes(b); const dx = x - b.x, dz = z - b.z; return [dx * ux + dz * uxz, dx * uzx + dz * uz]; };
  const ptVel = (b, x, z) => { const rx = x - b.x, rz = z - b.z; return [b.vx + b.w * rz, b.vz - b.w * rx]; };
  const cross = (rx, rz, nx, nz) => rz * nx - rx * nz;

  function interpPose(b, alpha = 1) {
    const x = lerp(b.prevX, b.x, alpha);
    const z = lerp(b.prevZ, b.z, alpha);
    const a = b.prevA + wrapA(b.a - b.prevA) * alpha;
    return { x, z, a };
  }

  function toWorldInterp(b, lx, lz, alpha = 1) {
    const p = interpPose(b, alpha);
    const c = Math.cos(p.a), s = Math.sin(p.a);
    return [p.x + c * lx + s * lz, p.z - s * lx + c * lz];
  }

  function corners(b) {
    const r = [];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) r.push(toWorld(b, sx * b.ex, sz * b.ez));
    return r;
  }

  function inside(b, x, z, pad = 0) {
    const [lx, lz] = toLocal(b, x, z);
    return Math.abs(lx) <= b.ex + pad && Math.abs(lz) <= b.ez + pad;
  }

  function createWorld(W) {
    let nextBodyId = 1;
    const bodies = [];
    const statics = [];
    const events = [];

    function body(o) {
      const b = Object.assign({
        id: nextBodyId++,
        x: 0, z: 0, a: 0, prevX: 0, prevZ: 0, prevA: 0,
        vx: 0, vz: 0, w: 0, m: 1, ex: 1, ez: 1, kind: 'x',
        dragF: 0.25, dragL: 1.6, dragW: 1.4, fx: 0, fz: 0, tq: 0, alive: true
      }, o);
      b.prevX = b.x; b.prevZ = b.z; b.prevA = b.a;
      b.im = b.static ? 0 : 1 / b.m;
      b.I = b.m * ((2 * b.ex) ** 2 + (2 * b.ez) ** 2) / 12 * (b.inertiaScale || 1);
      b.iI = b.static ? 0 : 1 / b.I;
      if (b.kinematic) { b.im = 0; b.iI = 0; }
      bodies.push(b);
      return b;
    }

    const addStatic = (x, z, ex, ez, a = 0, tag) => {
      const b = body({ static: true, x, z, ex, ez, a, kind: 'static', tag });
      statics.push(b);
      return b;
    };

    const syncPrev = b => { b.prevX = b.x; b.prevZ = b.z; b.prevA = b.a; };

    function applyImpulse(b, jx, jz, px, pz) {
      if (!b.im && !b.iI) return;
      b.vx += jx * b.im; b.vz += jz * b.im;
      b.w += cross(px - b.x, pz - b.z, jx, jz) * b.iI;
    }

    function applyForce(b, fx, fz, px, pz) {
      b.fx += fx; b.fz += fz;
      if (px !== undefined) b.tq += cross(px - b.x, pz - b.z, fx, fz);
    }

    function sat(A, B) {
      const aA = axes(A), aB = axes(B);
      const ax = [[aA[0], aA[1]], [aA[2], aA[3]], [aB[0], aB[1]], [aB[2], aB[3]]];
      const dx = B.x - A.x, dz = B.z - A.z;
      let best = 1e9, nx = 0, nz = 0;
      for (const [x, z] of ax) {
        const ra = A.ex * Math.abs(aA[0] * x + aA[1] * z) + A.ez * Math.abs(aA[2] * x + aA[3] * z);
        const rb = B.ex * Math.abs(aB[0] * x + aB[1] * z) + B.ez * Math.abs(aB[2] * x + aB[3] * z);
        const d = dx * x + dz * z, o = ra + rb - Math.abs(d);
        if (o <= 0) return null;
        if (o < best) { best = o; const s = d < 0 ? -1 : 1; nx = x * s; nz = z * s; }
      }
      let px = 0, pz = 0, n = 0;
      for (const [x, z] of corners(B)) if (inside(A, x, z, 0.05)) { px += x; pz += z; n++; }
      for (const [x, z] of corners(A)) if (inside(B, x, z, 0.05)) { px += x; pz += z; n++; }
      if (n) { px /= n; pz /= n; } else { px = (A.x + B.x) / 2; pz = (A.z + B.z) / 2; }
      return { nx, nz, o: best, px, pz };
    }

    function collide(A, B) {
      if (A.im + B.im === 0 || A.ghost || B.ghost) return;
      const dx = B.x - A.x, dz = B.z - A.z, rA = Math.hypot(A.ex, A.ez), rB = Math.hypot(B.ex, B.ez);
      if (dx * dx + dz * dz > (rA + rB) ** 2) return;
      const c = sat(A, B); if (!c) return;
      const { nx, nz, o, px, pz } = c;
      const tot = A.im + B.im;
      A.x -= nx * o * (A.im / tot); A.z -= nz * o * (A.im / tot);
      B.x += nx * o * (B.im / tot); B.z += nz * o * (B.im / tot);
      const [vax, vaz] = ptVel(A, px, pz), [vbx, vbz] = ptVel(B, px, pz);
      const vn = (vbx - vax) * nx + (vbz - vaz) * nz;
      if (vn >= 0) return;
      const ra = cross(px - A.x, pz - A.z, nx, nz), rb = cross(px - B.x, pz - B.z, nx, nz);
      const e = 0.25;
      const j = -(1 + e) * vn / (A.im + B.im + ra * ra * A.iI + rb * rb * B.iI);
      applyImpulse(A, -j * nx, -j * nz, px, pz);
      applyImpulse(B, j * nx, j * nz, px, pz);
      const tx = -nz, tz = nx, vt = (vbx - vax) * tx + (vbz - vaz) * tz;
      const jt = clamp(-vt / (A.im + B.im + 1e-6) * 0.3, -Math.abs(j) * 0.4, Math.abs(j) * 0.4);
      applyImpulse(A, -jt * tx, -jt * tz, px, pz);
      applyImpulse(B, jt * tx, jt * tz, px, pz);
      events.push({ A, B, vn: -vn, px, pz, nx, nz });
    }

    /* Deduplicate multi-substep collision events per pair per frame (retains max impact vn) */
    function flushUniqueEvents() {
      if (!events.length) return [];
      const byPair = new Map();
      for (const e of events) {
        const idA = e.A.id || 0;
        const idB = e.B.id || (e.B.kind === 'wall' ? -1 : 0);
        const key = idA < idB ? `${idA}:${idB}` : `${idB}:${idA}`;
        const prev = byPair.get(key);
        if (!prev || e.vn > prev.vn) byPair.set(key, e);
      }
      events.length = 0;
      return [...byPair.values()];
    }

    function stepPhysics(ctx, dt) {
      const { S, tug, ferry, tow, chains, sp, sternPoint, snapLine, ferryWind, say, I18N } = ctx;
      const [ux, uxz, uzx, uz] = axes(tug);
      const vf = tug.vx * uzx + tug.vz * uz;

      let thrust = S.throttle * (S.throttle > 0 ? sp.thrustFwd : sp.thrustRev);
      if (S.boost && S.throttle > 0) thrust *= sp.boostMult;
      if (S.state !== 'play') thrust = 0;
      applyForce(tug, uzx * thrust, uz * thrust);

      // Aegis independent lateral azimuth thrusters (Q/E)
      if (sp.lateralThrust > 0 && S.state === 'play' && S.strafe) {
        const lat = S.strafe * sp.lateralThrust;
        applyForce(tug, ux * lat, uxz * lat);
      }

      const turn = -S.rudder * (clamp(vf / 5, -1, 1) * 0.65 + Math.abs(S.throttle) * 0.45 * Math.sign(vf + 0.5) + 0.18) * sp.turnRate;
      tug.w += turn * dt * (S.state === 'play' ? 1 : 0);

      // wind & tidal cross-current
      const wind = 0.6 + S.storm * 1.4 + S.gust * 3;
      const curX = S.currentX || 0, curZ = S.currentZ || 0;
      for (const b of bodies) {
        if (b.static || b.kinematic || b.ghost) continue;
        if (b.kind === 'box') {
          applyForce(b, -wind * 0.9 * b.m * 0.02 + curX * b.m * 0.48, -wind * 0.5 * b.m * 0.02 + curZ * b.m * 0.48);
        } else if (b === tug && (curX || curZ)) {
          applyForce(b, curX * b.m * 0.34, curZ * b.m * 0.34);
        }
      }
      if (ferry.mode === 'blackout' && !ferry.kinematic) {
        applyForce(ferry, -18, -ferryWind() * (0.7 + S.gust * 1.7), ferry.x + rand(-1, 1), ferry.z);
      }

      // tow line spring
      if (tow.b) {
        const b = tow.b; const [sx, sz] = sternPoint(); const [hx, hz] = toWorld(b, tow.lx, 0);
        const dx = hx - sx, dz = hz - sz, d = Math.hypot(dx, dz) || 1e-3, nx = dx / d, nz = dz / d;
        const [va, vb] = ptVel(tug, sx, sz), [wa, wb] = ptVel(b, hx, hz);
        const vrel = (wa - va) * nx + (wb - vb) * nz;
        let F = 0;
        if (d > tow.L) F = Math.max(0, (d - tow.L) * 48 + vrel * 26);
        tow.F = damp(tow.F, F, 10, dt);
        if (F > 0) { applyForce(tug, nx * F, nz * F, sx, sz); applyForce(b, -nx * F, -nz * F, hx, hz); }
        if (d > 40) snapLine();
      }

      // chained container spring couplings (tight 4.2m slack length)
      for (const c of chains) {
        if (!c.active || !c.a.alive || !c.b.alive || c.a.state === 'lift' || c.b.state === 'lift') continue;
        const [ax, az] = toWorld(c.a, c.a.ex, 0);
        const [bx, bz] = toWorld(c.b, -c.b.ex, 0);
        const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz) || 1e-3, nx = dx / d, nz = dz / d;
        const [vax, vaz] = ptVel(c.a, ax, az), [vbx, vbz] = ptVel(c.b, bx, bz);
        const vrel = (vbx - vax) * nx + (vbz - vaz) * nz;
        if (d > c.L) {
          const F = Math.max(0, (d - c.L) * 56 + vrel * 24);
          applyForce(c.a, nx * F, nz * F, ax, az);
          applyForce(c.b, -nx * F, -nz * F, bx, bz);
        }
      }

      // integrate
      for (const b of bodies) {
        if (b.static) continue;
        if (!b.kinematic && !b.ghost) {
          b.vx += b.fx * b.im * dt; b.vz += b.fz * b.im * dt; b.w += b.tq * b.iI * dt;
        }
        b.fx = b.fz = b.tq = 0;
        if (!b.kinematic) {
          const [cx, cxz, czx, cz] = axes(b);
          let vF = b.vx * czx + b.vz * cz, vL = b.vx * cx + b.vz * cxz;
          if (b.kind === 'box') { vL *= Math.exp(-b.dragF * dt); vF *= Math.exp(-b.dragL * 0.8 * dt); }
          else { vF *= Math.exp(-(b.dragF + Math.abs(vF) * 0.035) * dt); vL *= Math.exp(-b.dragL * dt); }
          b.vx = cx * vL + czx * vF; b.vz = cxz * vL + cz * vF;
          b.w *= Math.exp(-b.dragW * dt);
        }
        b.x += b.vx * dt; b.z += b.vz * dt; b.a += b.w * dt;
      }

      // collisions
      const n = bodies.length;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const A = bodies[i], B = bodies[j];
        if (A.static && B.static) continue;
        if (A.state === 'lift' || B.state === 'lift') continue;
        collide(A, B);
      }

      // quay wall + bounds
      const bd = W.bounds;
      for (const b of bodies) {
        if (b.static || b.kinematic) continue;
        const r = Math.min(b.ex, b.ez) + 0.5;
        if (b.x < bd.x0 + r) {
          if (b.vx < -1.5 && b === tug) events.push({ A: tug, B: { id: -1, kind: 'wall' }, vn: -b.vx, px: b.x - r, pz: b.z });
          b.x = bd.x0 + r; b.vx = Math.abs(b.vx) * 0.2;
        }
        if (b === tug) {
          const out = b.x > bd.x1 || b.z < bd.z0 || b.z > bd.z1;
          if (out) {
            const cx = 110 - b.x, cz = 30 - b.z, d = Math.hypot(cx, cz);
            applyForce(b, cx / d * 90, cz / d * 90);
            if (!S.flags.bounds) { S.flags.bounds = 1; say('HARBOUR', I18N.LINES.bounds); }
          } else S.flags.bounds = 0;
        }
      }
    }

    return { bodies, statics, events, body, addStatic, syncPrev, applyForce, sat, collide, flushUniqueEvents, stepPhysics };
  }

  /* ------------------------------------------------------------------ DynamicRopeMesh (Zero-GC per frame) */
  let allocCount = 0;

  function createDynamicRopeMesh(T, segs = 16, radialSegs = 6, radius = 0.06, material, taper = false) {
    allocCount++;
    const rings = segs + 1;
    const cols = radialSegs + 1;
    const vertCount = rings * cols;
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = new Uint16Array(segs * radialSegs * 6);

    const cosT = new Float32Array(cols);
    const sinT = new Float32Array(cols);
    for (let j = 0; j < cols; j++) {
      const ang = (j / radialSegs) * TAU;
      cosT[j] = Math.cos(ang);
      sinT[j] = Math.sin(ang);
    }

    for (let i = 0; i < rings; i++) {
      const u = i / segs;
      for (let j = 0; j < cols; j++) {
        const k = (i * cols + j) * 2;
        uvs[k] = u;
        uvs[k + 1] = j / radialSegs;
      }
    }

    let p = 0;
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * cols + j;
        const b = (i + 1) * cols + j;
        const c = (i + 1) * cols + (j + 1);
        const d = i * cols + (j + 1);
        indices[p++] = a; indices[p++] = b; indices[p++] = d;
        indices[p++] = b; indices[p++] = c; indices[p++] = d;
      }
    }

    const geometry = new T.BufferGeometry();
    const posAttr = new T.BufferAttribute(positions, 3);
    const normAttr = new T.BufferAttribute(normals, 3);
    posAttr.setUsage(T.DynamicDrawUsage);
    normAttr.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('normal', normAttr);
    geometry.setAttribute('uv', new T.BufferAttribute(uvs, 2));
    geometry.setIndex(new T.BufferAttribute(indices, 1));
    geometry.boundingSphere = new T.Sphere(new T.Vector3(), 50);

    const mesh = new T.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.visible = false;

    const ringPts = Array.from({ length: rings }, () => new T.Vector3());
    const _tan = new T.Vector3();
    const _nrm = new T.Vector3();
    const _bin = new T.Vector3();
    const _up = new T.Vector3(0, 1, 0);
    const _alt = new T.Vector3(1, 0, 0);

    function update(p0, p1, slack, seaH, jitter = 0, arcLift = 0) {
      for (let i = 0; i < rings; i++) {
        const t = i / segs;
        const pt = ringPts[i];
        pt.lerpVectors(p0, p1, t);
        pt.y += Math.sin(t * Math.PI) * (arcLift - slack);
        if (jitter > 0 && i > 0 && i < segs) {
          pt.x += (Math.random() - 0.5) * jitter;
          pt.y += (Math.random() - 0.5) * jitter * 0.6;
          pt.z += (Math.random() - 0.5) * jitter;
        }
        if (seaH && slack > 0) {
          const sea = seaH(pt.x, pt.z) + 0.05;
          if (pt.y < sea) pt.y = lerp(pt.y, sea, 0.8);
        }
      }

      for (let i = 0; i < rings; i++) {
        const prev = ringPts[i > 0 ? i - 1 : 0];
        const next = ringPts[i < segs ? i + 1 : segs];
        _tan.subVectors(next, prev);
        if (_tan.lengthSq() < 1e-8) _tan.set(0, 0, 1);
        else _tan.normalize();

        _nrm.crossVectors(_tan, Math.abs(_tan.y) > 0.92 ? _alt : _up);
        if (_nrm.lengthSq() < 1e-8) _nrm.set(1, 0, 0);
        else _nrm.normalize();
        _bin.crossVectors(_tan, _nrm).normalize();

        const r = taper ? radius * (0.45 + 1.45 * (i / segs)) : radius;
        const pt = ringPts[i];
        for (let j = 0; j < cols; j++) {
          const cs = cosT[j], sn = sinT[j];
          const nx = _nrm.x * cs + _bin.x * sn;
          const ny = _nrm.y * cs + _bin.y * sn;
          const nz = _nrm.z * cs + _bin.z * sn;
          const vIdx = (i * cols + j) * 3;
          positions[vIdx] = pt.x + nx * r;
          positions[vIdx + 1] = pt.y + ny * r;
          positions[vIdx + 2] = pt.z + nz * r;
          normals[vIdx] = nx;
          normals[vIdx + 1] = ny;
          normals[vIdx + 2] = nz;
        }
      }

      posAttr.needsUpdate = true;
      normAttr.needsUpdate = true;
      geometry.boundingSphere.center.addVectors(p0, p1).multiplyScalar(0.5);
      geometry.boundingSphere.radius = p0.distanceTo(p1) * 0.6 + Math.abs(slack) + Math.abs(arcLift) + 2;
      mesh.visible = true;
    }

    function dispose() {
      geometry.dispose();
    }

    return { mesh, update, dispose };
  }

  window.UTPhysics = {
    clamp, lerp, damp, rand, wrapA,
    axes, toWorld, toLocal, toWorldInterp, ptVel, cross, corners, inside, interpPose,
    createWorld,
    createDynamicRopeMesh,
    getRopeGeomAllocCount: () => allocCount,
    resetRopeGeomAllocCount: () => { allocCount = 0; }
  };
})();
