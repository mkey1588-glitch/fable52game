// Surface shader: wall finishes - lime render, polished stucco, painted schemes. (Owner: surface materials.)
// uv in metres; uv.y is the height above the foot of the wall. Weathering is applied afterwards by the dispatcher
// (wallWeather) from the noise samples left in wxN, wxM, wxF.
export const GLSL_WALL = /* glsl */`
// --- lime render: returns how much of it has fallen from the brick core here (0..1) ----------------------------
float plasterCoat(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 19.0), nm = nzr(P, 1.7), nf = nzr(P*1.37, 0.26), nb = nz(P + 13.7, 97.0);   // nb: the scale of whole walls
  float y = P.y, big = nb.g, age = vn(P*0.047 + 17.0);
  // the wash: brushed on unevenly, bleached and blotched by sun and rain
  vec3 c = tint * (0.84 + 0.22*(big - 0.5) + 0.28*(nc.g - 0.5) + 0.12*(nm.g - 0.5) + 0.07*(nf.g - 0.5) + 0.05*(nf.r - 0.5));
  float pm = nb.a*0.8 + 0.5*(nc.g - 0.5);                                          // newer patches of render
  float patchK = edgeAA(pm, 0.62, 0.012, 1.2, aaf) * step(0.42, hI(ivec2(floor(P*0.11)) + 91));
  c = mix(c, tint*(1.02 + 0.12*(nm.g - 0.5)) + 0.012, patchK*0.8);
  // old render crazes in places and cracks along the movement of the wall behind it
  float crack = contour(nm.g, 0.5, 0.0006, aaf) * smoothstep(0.42, 0.62, nc.a + age*0.25) * smoothstep(0.4, 0.62, nc.r)       // broken lengths, not closed rings
              + contour(nc.g + 0.05*nm.g, 0.6, 0.0011, aaf) * smoothstep(0.3, 0.6, age) * smoothstep(0.3, 0.55, nb.a + 0.5*nm.g);
  crack = min(crack, 1.0) * (1.0 - patchK);
  r.alb = c * (1.0 - crack*0.55); r.rough = 0.93 - 0.07*patchK; r.por = 0.85;
  r.h = (nm.g - 0.5)*0.0035 + nf.g*0.0007 + (nf.r - 0.5)*0.0004 + patchK*0.0025 - crack*0.002;
  wxN = nc; wxM = nm; wxF = nf; wxAge = age; wxK = 1.0;
  float lostF = nb.g*0.7 + nc.g*0.35 + age*0.1;                                    // fallen away in a few large pieces, mostly near the ground
  return edgeAA(lostF, 0.88, 0.008, 0.6, aaf) * smoothstep(5.5, 0.3, y) * (1.0 - patchK);
}
// --- polished stucco with fresh colour: floated smooth, faintly crazed, scuffed at the foot --------------------
void mStucco(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 19.0), nm = nzr(P, 1.7), nf = nzr(P*1.37, 0.26);
  float age = vn(P*0.047 + 17.0)*0.6;
  vec3 c = tint * (0.92 + 0.10*(nc.g - 0.5) + 0.05*(nm.g - 0.5) + 0.04*(nf.g - 0.5));
  float craze = contour(nm.g, 0.5, 0.0004, aaf) * smoothstep(0.5, 0.7, nc.a);
  float chip = smoothstep(0.90, 0.93, nm.a*0.6 + nf.g*0.5) * smoothstep(1.4, 0.1, P.y);          // knocks show the white ground
  c = mix(c * (1.0 - 0.4*craze), vec3(0.62, 0.60, 0.55), chip);
  r.alb = c; r.rough = 0.55 + 0.25*chip + 0.1*(nm.g - 0.5); r.por = 0.5; r.h = (nm.g - 0.5)*0.0012 + nf.g*0.0003 - chip*0.001 - craze*0.0006;
  wxN = nc; wxM = nm; wxF = nf; wxAge = age; wxK = 0.7;
}
// --- painted wall: dark speckled dado, panels in the tint and in ochre framed with fine lines, pale upper zone ---
void mFresco(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 19.0), nm = nzr(P, 1.7), nf = nzr(P*1.37, 0.26);
  float pw = 1.9, px = P.x/pw, pid = floor(px), fx = px - pid, y = P.y, w = max(aaf, 0.002);
  vec3 dado = vec3(0.022, 0.010, 0.009), upper = vec3(0.79, 0.71, 0.54), line = vec3(0.83, 0.75, 0.50);
  vec3 pa = mix(tint, vec3(0.60, 0.34, 0.05), step(0.5, mod(pid, 2.0)));
  float inx = min(fx, 1.0 - fx) * pw;
  vec3 c = mix(dado, pa, smoothstep(0.85 - w, 0.85 + w, y)); c = mix(c, upper, smoothstep(2.9 - w, 2.9 + w, y));
  float inPanel = smoothstep(0.95 - w, 0.95 + w, y) * (1.0 - smoothstep(2.8 - w, 2.8 + w, y));
  float fr = lineMask(abs(inx - 0.16), 0.012, aaf) * step(1.11, y) * step(y, 2.64) + lineMask(min(abs(y - 1.11), abs(y - 2.64)), 0.012, aaf) * step(0.16, inx);
  c = mix(c, line, min(fr, 1.0)*inPanel*0.85);
  c = mix(c, vec3(0.012), lineMask(inx, 0.05, aaf)*inPanel*0.9);                                  // black bands between the panels
  float em = length(vec2((fx - 0.5)*pw, (y - 1.9)*1.2));                                          // a small picture floating in each panel
  c = mix(c, mix(line, vec3(0.10, 0.18, 0.10), nm.g), (1.0 - smoothstep(0.10, 0.12 + w, em + (nm.g - 0.5)*0.08))*inPanel*0.8);
  c = mix(c, vec3(0.012), lineMask(min(abs(y - 0.88), abs(y - 2.9)), 0.035, aaf));
  c = mix(c, vec3(0.30, 0.06, 0.035), lineMask(abs(y - 3.05), 0.02, aaf)*0.9 + lineMask(abs(y - 3.12), 0.008, aaf)*0.7);   // red lines above
  c = mix(c, vec3(0.30, 0.10, 0.06), smoothstep(0.18, 0.08, nf.b)*step(y, 0.85)*0.5);              // dado painted as speckled stone
  c *= 0.9 + 0.2*(nc.g - 0.5) + 0.08*(nm.g - 0.5);
  float flake = smoothstep(0.80, 0.84, nc.a*0.5 + nm.a*0.45 + nf.g*0.15);                          // paint flaked to the plaster
  r.alb = mix(c, vec3(0.50, 0.46, 0.38), flake); r.rough = 0.5 + 0.3*flake; r.por = 0.4; r.h = (nm.g - 0.5)*0.0012 - flake*0.0006;
  wxN = nc; wxM = nm; wxF = nf; wxAge = 0.3; wxK = 0.5;
}
`;
