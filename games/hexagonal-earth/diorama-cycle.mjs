// Colour cycling, the viewer's side (the water-and-boats session, 18 November 2026). Not a layer of its own: a piece of
// shader text and a table, for whichever shader draws the map's picture a picture pixel at a time (the lighting layer)
// to call. Nothing here draws, fetches or keeps time.
//
// The author, after seven trial GIFs at the Amazon's mouth: "Really like the color cycle test"; "Color cycle: many worms
// win. Tree animation is great. Sea can be a bit more chaotic"; "The white foam all along the coast and river delta
// should also be part of it"; "it must be contemplative not stressful, with colors fading into each other"; "Can we make
// these at different paces?".
//
// THE INDEX. One byte a pixel beside each tile (written by diagnostics/diorama/world-splat/build-cycle.cjs as
// <i>_<j>.cy.png; packed by the main session into the data tile's blue channel): high four bits the KIND, low four the
// PHASE (0..15), 0 = a still pixel.
//
// THE RULE. With T the time in seconds, a pixel of kind k and phase p has u = (p + pace[k]*T) mod count[k] and shows
// its own colour mixed toward the kind's colour by a weight w(u) between 0 and 1. So nothing switches; everything fades,
// and each kind keeps its own pace.
//   kind  what                      pace  count  comes round in   colour it fades to          weight w(u)
//    1    sea crest (NO LONGER WRITTEN: the author prefers the coded waves on the sea; the rule is kept so that older index tiles still show)
//    4    river surface, EVERY river pixel   2   16   8 s          light 135,184,202 and dark 87,126,154   toward light by 0.45*max(0, 1 - |u-4|/3), toward dark by 0.3*max(0, 1 - |u-12|/3)
//    3    river dot                 2     16     8 s (2 px/s)     226,244,255                 lit for 1 step, a soft edge either side
//    6    river worm, 2 long        2     16     "                "                           lit for 2 steps
//    7    river worm, 3 long        2     16     "                "                           lit for 3 steps
//    5    tree top                  2      8     4 s              the pixel to its LEFT       u<1: u; u<2.5: 1; else max(0, 3.5 - u)
//   10    foam beside the sea       1     16     16 s             pale shallow 159,223,205    ((1 - cos(2 pi u/16))/2)^3
//   11    foam beside a river       1     16     16 s             river light 135,184,202     the same
//   12   DRAWN RIVER, sun, a trace      3   16   5.33 s   the pixel is REPLACED: ramp(u) mixed 0.8 over the ramp's middle
//   13   drawn river, shade, a trace    3   16   "        the same with the shade ramp
//   14   drawn river, sun, the base     3   16   "        ramp(u) mixed 0.4 over the middle
//   15   drawn river, shade, the base   3   16   "        the same with the shade ramp
//    2   drawn river's fringe in the sea 3  16   "        its own colour mixed 0.45 toward the sun ramp(u)
// (Kinds 8 and 9 were tried and dropped; a shader should treat any other kind as still.)
//
// THE DRAWN RIVERS (kinds 12 to 15 and 2; 18 November, night). The author asked for rivers drawn for cycling, as the
// pictures of Canvas Cycle are, and after six rounds of GIFs said of the Amazon's "I like that" and "I think we can
// render all italian tiles with this style as a test". A drawn river pixel does not keep its own colour: it IS a place p
// on a ramp of sixteen colours, and the ramp turns three steps a second. The ramp is a sawtooth (his: "a cycle that goes
// light blue to dark blue then imediately to light blue again, creating a sort of light blue front"): with u = (p + 3T)
// mod 16, ramp(u) = light + (dark - light) * min(u, 15) / 15, so it darkens step by step, holds the darkest for the last
// step and jumps back to light with no blend across the jump. Sun ramp 176,214,222 to 70,116,168; shade ramp (the river
// under a tree's painted shadow) 104,148,190 to 34,62,116. The middle is the ramp at 9. The builder lays the places so
// that p falls with the distance to the sea, taken from the river data (never from the picture), so the light fronts
// only ever run downstream. Kinds 3, 4, 6 and 7 are not written on a drawn river.
//
// HOW TO USE IT IN A SHADER (GLSL ES 3.00). Put `CYCLE_GLSL` before main(); it declares `uniform float uCyT;` (seconds,
// kept small: wrap it at 16 * 64 s or so; every count*period divides 16 s, so a wrap at a multiple of 16 s is seamless)
// and `uniform float uCyAmt;` (0 to 1: how much of the effect, for fading it in or switching it off), and defines
//     vec3 cycle(vec3 own, vec3 left, float code)
// where `own` is the pixel's colour as the shader would show it, `left` the colour of the picture pixel one to its left
// worked the same way (only read for kind 5: fetch it only then if that saves a lookup; see cycleKind), and `code` the
// index byte as 0..255 (a normalized texture channel times 255). It returns the colour to show. `int cycleKind(float
// code)` gives the kind alone. The colours in the table are for the day picture; under another light the caller should
// tone them as it tones the picture (pass own already toned, and tone the result's difference, or multiply the kind's
// colour by the same factor): `uniform vec3 uCyTone;` multiplies the fixed colours (1,1,1 by day).
// A drawn river (kinds 12 to 15) is painted even with uCyAmt at 0, standing still: the tile's own river pixels are not
// its picture any more. Its `own` is not read, so the caller's shadow and light must be applied to what cycle() returns.
// Cost: a pixel that is still costs one comparison; a cycling one a few multiplies and, for foam, one cosine. No noise,
// no loops, no further textures.
export const CYCLE_KINDS = {
  1: {name: 'sea crest (not written any more)', pace: 2, count: 16, colour: [255, 250, 240]},
  4: {name: 'river surface', pace: 2, count: 16, colour: [135, 184, 202], dark: [87, 126, 154]},
  3: {name: 'river dot', pace: 2, count: 16, colour: [226, 244, 255], length: 1},
  6: {name: 'river worm 2', pace: 2, count: 16, colour: [226, 244, 255], length: 2},
  7: {name: 'river worm 3', pace: 2, count: 16, colour: [226, 244, 255], length: 3},
  5: {name: 'tree top', pace: 2, count: 8, colour: 'left neighbour'},
  12: {name: 'drawn river, sun, trace', pace: 3, count: 16, ramp: [[176, 214, 222], [70, 116, 168]], strength: .8},
  13: {name: 'drawn river, shade, trace', pace: 3, count: 16, ramp: [[104, 148, 190], [34, 62, 116]], strength: .8},
  14: {name: 'drawn river, sun, base', pace: 3, count: 16, ramp: [[176, 214, 222], [70, 116, 168]], strength: .4},
  15: {name: 'drawn river, shade, base', pace: 3, count: 16, ramp: [[104, 148, 190], [34, 62, 116]], strength: .4},
  2: {name: 'drawn river fringe in the sea', pace: 3, count: 16, ramp: [[176, 214, 222], [70, 116, 168]], strength: .45, over: 'own colour'},
  10: {name: 'foam beside the sea', pace: 1, count: 16, colour: [159, 223, 205]},
  11: {name: 'foam beside a river', pace: 1, count: 16, colour: [135, 184, 202]},
};
export const CYCLE_LOOP_SECONDS = 16;   // every kind is back where it began after this long
export const CYCLE_GLSL = `
uniform float uCyT,uCyAmt;uniform vec3 uCyTone;
int cycleKind(float code){return int(code+.5)>>4;}
vec3 cycle(vec3 own,vec3 left,float code){int c=int(code+.5),k=c>>4;if(k==0)return own;float p=float(c&15),w=0.;vec3 to=own;
 if(k>=12||k==2){bool sh=k==13||k==15;vec3 a=(sh?vec3(104.,148.,190.):vec3(176.,214.,222.))/255.*uCyTone,b=(sh?vec3(34.,62.,116.):vec3(70.,116.,168.))/255.*uCyTone;float u=mod(p+3.*uCyT*sign(uCyAmt),16.);vec3 r=mix(a,b,min(u,15.)/15.);return k==2?mix(own,r,.45):mix(mix(a,b,.6),r,k<14?.8:.4);}
 if(uCyAmt<=0.)return own;
 if(k==1){float u=mod(p+2.*uCyT,16.);w=u>15.?u-15.:max(0.,1.-u/2.5);to=vec3(255.,250.,240.)/255.*uCyTone;}
 else if(k==3||k==6||k==7){float L=k==3?1.:float(k-4),u=mod(p+2.*uCyT,16.);w=u>15.?u-15.:u<L-1.?1.:u<L?L-u:0.;to=vec3(226.,244.,255.)/255.*uCyTone;}
 else if(k==4){float u=mod(p+2.*uCyT,16.),a=.45*max(0.,1.-abs(u-4.)/3.),b=.3*max(0.,1.-abs(u-12.)/3.);return mix(mix(own,vec3(135.,184.,202.)/255.*uCyTone,a*uCyAmt),vec3(87.,126.,154.)/255.*uCyTone,b*uCyAmt);}
 else if(k==5){float u=mod(p+2.*uCyT,8.);w=u<1.?u:u<2.5?1.:max(0.,3.5-u);to=left;}
 else if(k==10||k==11){float v=.5-.5*cos(6.2831853*mod(p+uCyT,16.)/16.);w=v*v*v;to=(k==10?vec3(159.,223.,205.):vec3(135.,184.,202.))/255.*uCyTone;}
 return mix(own,to,w*uCyAmt);}
`;
// The same rule in JavaScript, for tests and for making previews offline: returns [r, g, b] (0..255).
export function cycleJS(own, left, code, T, amt = 1) {
  const k = code >> 4, p = code & 15; if (!k) return own; let w = 0, to = own;
  if (k >= 12 || k === 2) { const sh = k === 13 || k === 15, a = sh ? [104, 148, 190] : [176, 214, 222], b = sh ? [34, 62, 116] : [70, 116, 168], u = (p + 3 * T * Math.sign(amt)) % 16, x = Math.min(u, 15) / 15, g = k === 2 ? .45 : k < 14 ? .8 : .4; return a.map((v, i) => { const r = v + (b[i] - v) * x, m = k === 2 ? own[i] : v + (b[i] - v) * .6; return m + (r - m) * g; }); }
  if (amt <= 0) return own;
  if (k === 1) { const u = (p + 2 * T) % 16; w = u > 15 ? u - 15 : Math.max(0, 1 - u / 2.5); to = [255, 250, 240]; }
  else if (k === 3 || k === 6 || k === 7) { const L = k === 3 ? 1 : k - 4, u = (p + 2 * T) % 16; w = u > 15 ? u - 15 : u < L - 1 ? 1 : u < L ? L - u : 0; to = [226, 244, 255]; }
  else if (k === 4) { const u = (p + 2 * T) % 16, a = .45 * Math.max(0, 1 - Math.abs(u - 4) / 3) * amt, b = .3 * Math.max(0, 1 - Math.abs(u - 12) / 3) * amt; return own.map((v, i) => { const l = v + ([135, 184, 202][i] - v) * a; return l + ([87, 126, 154][i] - l) * b; }); }
  else if (k === 5) { const u = (p + 2 * T) % 8; w = u < 1 ? u : u < 2.5 ? 1 : Math.max(0, 3.5 - u); to = left; }
  else if (k === 10 || k === 11) { const v = .5 - .5 * Math.cos(2 * Math.PI * ((p + T) % 16) / 16); w = v * v * v; to = k === 10 ? [159, 223, 205] : [135, 184, 202]; }
  else return own;
  w *= amt; return own.map((a, i) => a + (to[i] - a) * w);
}
