// Street-level part of a courtyard house or warehouse that depends on the plan of its rooms: the walls round the
// court with their real door openings (and the panels that close them until the rooms are built), and the ring
// roof. Called by near2.js in place of far.js' courtShell(g, lot, { skipOuter: true }); returns the same
// { inner, eave }. Pure.
import { M } from '../../core/mats.js';
import { wallStyle, roofTint } from '../common.js';
import { courtInner } from '../far.js';
import { courtPlan, CW } from './court.js';
import { rect } from './draw.js';

export function courtShellNear(g, plugs, lot) {
  const ci = courtInner(lot), inner = ci.inner, eave = ci.eave; if (!inner) return { inner: null, eave };
  const [wm, wh] = wallStyle(lot), poly = lot.poly, n = poly.length, base = lot.base, top = base + lot.h, plan = courtPlan(lot), horreum = lot.kind === 'horreum';
  for (let i = 0; i < n; i++) {
    const A = inner[i], B = inner[(i + 1) % n], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (len < 0.05) continue;
    const doors = plan ? plan.doors.filter((d) => d.i === i).sort((p, q) => p.u0 - q.u0) : [];
    g.push().frame(A[0], 0, A[1], B[0] - A[0], B[1] - A[1]); plugs.push().frame(A[0], 0, A[1], B[0] - A[0], B[1] - A[1]);
    let u = 0;
    for (const d of doors) {
      const u0 = Math.max(u, d.u0), u1 = Math.min(len, d.u1), y1 = base + d.h, uc = (u0 + u1) / 2; if (u1 - u0 < 0.3) continue;
      const slit = horreum && eave - base > 4.2, s0 = base + 3.1, s1 = base + 3.5;
      g.set(wm, wh).ao(0.8); rect(g, u, base, u0, eave, 0, 0, base);
      if (slit) { rect(g, u0, y1, u1, s0, 0, 0, base); rect(g, u0, s0, uc - 0.3, s1, 0, 0, base); rect(g, uc + 0.3, s0, u1, s1, 0, 0, base); rect(g, u0, s1, u1, eave, 0, 0, base); }
      else rect(g, u0, y1, u1, eave, 0, 0, base);
      g.ao(0.6);                                                        // jambs and head through the wall
      g.quad([u0, base, 0], [u0, base, -CW], [u0, y1, -CW], [u0, y1, 0]); g.quad([u1, base, -CW], [u1, base, 0], [u1, y1, 0], [u1, y1, -CW]);
      g.quad([u0, y1, -CW], [u1, y1, -CW], [u1, y1, 0], [u0, y1, 0]);
      g.set(M.TRAVERTINE, 0xcfc4ac).ao(0.9); g.box(u0 - 0.06, base - 0.03, -CW, u1 + 0.06, base + 0.07, 0.14, 'y-');   // threshold
      if (horreum) g.box(u0 - 0.14, y1, 0, u1 + 0.14, y1 + 0.22, 0.09, 'z-');
      if (d.type === 'fauces') { plugs.set(M.DARK, 0).ao(0.6); rect(plugs, u0, base + 0.07, u1, y1, -CW - 0.6); }
      else if (horreum) { plugs.set(M.WOOD, 0x4c3626).ao(0.7); rect(plugs, u0, base + 0.07, u1, y1, -0.2); }
      else { plugs.set(M.LITWIN, 0xffb066).ao(0.6); rect(plugs, u0, base + 0.07, u1, y1, -CW + 0.02); }
      if (slit) { plugs.set(M.DARK, 0).ao(0.6); rect(plugs, uc - 0.3, s0, uc + 0.3, s1, -CW + 0.02); }
      u = u1;
    }
    g.set(wm, wh).ao(0.8); rect(g, u, base, len, eave, 0, 0, base);
    g.pop(); plugs.pop();
  }
  g.ao(1).set(M.TILE, roofTint(lot));
  for (let i = 0; i < n; i++) {                                          // pent roofs falling to the court
    const j = (i + 1) % n;
    g.quad([inner[i][0], eave, inner[i][1]], [inner[j][0], eave, inner[j][1]], [poly[j][0], top, poly[j][1]], [poly[i][0], top, poly[i][1]]);
  }
  return { inner: inner.map((p) => [p[0], p[1]]), eave, plan };
}
