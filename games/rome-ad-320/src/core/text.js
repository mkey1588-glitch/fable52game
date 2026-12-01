// Lettering as geometry: one quad per glyph, read by the SIGN and INSCR materials (uv.x = character code + 0..1,
// uv.y = 0..1). Pure; usable in workers. Latin capitals as cut and painted in Rome: U is written V, J is I,
// words are parted by a mid-height point (write '.' between words of an inscription, ' ' on painted signs).
const WIDE = { M: 0.92, W: 0.95, O: 0.8, Q: 0.8, C: 0.74, G: 0.76, D: 0.76, N: 0.78, H: 0.76, A: 0.78, V: 0.76, X: 0.72, K: 0.7, T: 0.66, R: 0.66, Y: 0.7, Z: 0.66 };
const NARROW = { I: 0.26, '.': 0.3, ' ': 0.42, L: 0.54, E: 0.54, F: 0.52, S: 0.56, P: 0.58, B: 0.6, ',': 0.26, '-': 0.5 };
export const glyphWidth = (ch) => WIDE[ch] || NARROW[ch] || 0.64;       // as a fraction of the letter height
const norm = (s) => String(s).toUpperCase().replace(/U/g, 'V').replace(/J/g, 'I');

export function textWidth(str, h, track = 0.1) { let w = 0; for (const ch of norm(str)) w += (glyphWidth(ch) + track) * h; return Math.max(0, w - track * h); }

// Letters on the plane z = z0 of the current Geo frame, facing +z, reading along +x, baseline at y.
// Set the material first: g.set(M.SIGN, colour) or g.set(M.INSCR, colour). Returns the width used.
// o: { align: 'left' | 'center' | 'right' (x is that edge or the centre), track: spacing as a fraction of h (0.1),
//      fit: maximum width - letters are narrowed to fit, slant: sideways lean of hand-painted letters in h (0) }
export function text(g, str, x, y, z0, h, o = {}) {
  const s = norm(str), track = o.track ?? 0.1; let w = textWidth(s, h, track), k = 1;
  if (o.fit && w > o.fit) { k = o.fit / w; w = o.fit; }
  let px = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; const sl = (o.slant || 0) * h;
  for (const ch of s) {
    const gw = glyphWidth(ch) * h * k, code = ch.charCodeAt(0);
    if (ch !== ' ' && code >= 33 && code < 96) {
      const i = g.nv;
      g.v(px, y, z0, 0, 0, 1, code, 0); g.v(px + gw, y, z0, 0, 0, 1, code + 1, 0); g.v(px + gw + sl, y + h, z0, 0, 0, 1, code + 1, 1); g.v(px + sl, y + h, z0, 0, 0, 1, code, 1);
      g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
    }
    px += gw + track * h * k;
  }
  return w;
}
// Several lines, centred on x, top line first; returns the total height. lineGap as a fraction of h.
export function textBlock(g, lines, x, yTop, z0, h, o = {}) {
  const gap = o.lineGap ?? 0.45; let y = yTop - h;
  for (const ln of lines) { text(g, ln, x, y, z0, h, { align: 'center', ...o }); y -= h * (1 + gap); }
  return lines.length * h * (1 + gap) - h * gap;
}
