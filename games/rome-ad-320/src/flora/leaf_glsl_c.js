// Leaf cards, part C: what each pattern is. One row per pattern of the stem-and-leaf engine (see LfP in part A):
// twigs a side, twig angle, twig length, leaf spacing, leaf angle, leaf length, half width, pointedness,
// opposite, lobes (9 = needle tuft), stalk. Sizes are fractions of the card length; LEAF_SIZE (leaf_glsl.js)
// gives the natural card length in metres, so a plane leaf comes out about 0.2 m long and an olive leaf 0.06 m.
export const LEAF_C = /* glsl */`
const float lfAsp[26] = float[26](0.5, 1.0, 0.5, 0.8, 0.5, 0.3, 0.7, 1.0, 0.8, 0.8, 0.8, 0.8, 0.7, 0.9, 0.8, 0.7, 0.7, 1.0, 0.45, 0.8, 0.35, 1.0, 0.4, 1.0, 1.0, 1.0);
LfP lfParams(int ip){
  if (ip == 3) return LfP(3.0, 0.80, 0.52, 0.17, 0.75, 0.20, 0.035, 1.0, 0.0, 9.0, 0.0);      // stone pine: tufts of needles
  if (ip == 4) return LfP(7.0, 0.42, 0.42, 0.026, 0.50, 0.075, 0.011, 0.8, 0.0, 0.0, 0.0);    // cypress: scale-leaved sprays
  if (ip == 5) return LfP(0.0, 0.0, 0.0, 0.026, 0.95, 0.18, 0.0075, 1.3, 1.0, 0.0, 0.0);      // palm frond
  if (ip == 6) return LfP(0.0, 0.0, 0.0, 0.19, 1.05, 0.25, 0.05, 0.9, 0.0, 5.0, 0.30);        // vine
  if (ip == 9) return LfP(3.0, 0.85, 0.52, 0.085, 1.0, 0.125, 0.022, 1.25, 0.0, 5.0, 0.28);   // oriental plane
  if (ip == 10) return LfP(5.0, 0.80, 0.50, 0.045, 0.90, 0.085, 0.030, 0.75, 0.0, 0.0, 0.10);  // holm oak
  if (ip == 11) return LfP(4.0, 0.60, 0.55, 0.042, 0.60, 0.09, 0.0115, 1.0, 1.0, 0.0, 0.05);  // olive
  if (ip == 12) return LfP(3.0, 0.60, 0.50, 0.065, 0.70, 0.135, 0.027, 1.3, 0.0, 0.0, 0.08);  // bay laurel
  if (ip == 13) return LfP(0.0, 0.0, 0.0, 0.20, 0.85, 0.26, 0.06, 0.7, 0.0, 5.0, 0.30);       // fig
  if (ip == 14) return LfP(4.0, 0.65, 0.50, 0.042, 0.75, 0.075, 0.014, 0.9, 1.0, 0.0, 0.05);  // pomegranate
  if (ip == 15) return LfP(5.0, 0.70, 0.45, 0.032, 0.80, 0.05, 0.016, 0.7, 1.0, 0.0, 0.05);   // myrtle, box
  if (ip == 16) return LfP(0.0, 0.0, 0.0, 0.055, 0.50, 0.30, 0.020, 1.4, 1.0, 0.0, 0.0);      // oleander
  if (ip == 17) return LfP(3.0, 0.90, 0.50, 0.10, 1.0, 0.12, 0.035, 0.8, 0.0, 3.0, 0.25);     // ivy
  if (ip == 18) return LfP(0.0, 0.0, 0.0, 0.085, 0.75, 0.24, 0.05, 1.2, 1.0, 0.0, 0.0);      // acanthus leaf
  if (ip == 19) return LfP(3.0, 0.80, 0.40, 0.085, 1.0, 0.09, 0.036, 0.7, 1.0, 0.0, 0.05);    // rose
  if (ip == 20) return LfP(0.0, 0.0, 0.0, 0.035, 0.60, 0.15, 0.011, 1.3, 0.0, 0.0, 0.0);      // lily stem
  if (ip == 22) return LfP(0.0, 0.0, 0.0, 0.075, 0.38, 0.30, 0.013, 1.2, 0.0, 0.0, 0.0);      // reed
  return LfP(0.0, 0.0, 0.0, 0.11, 0.90, 0.25, 0.05, 1.1, 0.0, 0.0, 0.08);                     // 2: a plain sprig
}
// Flower colours by pattern and variant (linear rgb). eye: colour of the middle.
vec3 lfBloom(int ip, float var, out vec3 eye){
  float v = mod(var, 5.0); eye = vec3(0.85, 0.55, 0.05);
  if (ip == 14) { eye = vec3(0.75, 0.08, 0.02); return vec3(0.85, 0.10, 0.03); }               // pomegranate: scarlet
  if (ip == 16) return v < 2.0 ? vec3(0.80, 0.22, 0.32) : v < 4.0 ? vec3(0.9, 0.86, 0.8) : vec3(0.6, 0.05, 0.1);
  if (ip == 19) { eye = vec3(0.8, 0.6, 0.1); return v < 2.0 ? vec3(0.78, 0.16, 0.26) : v < 3.0 ? vec3(0.9, 0.84, 0.78) : v < 4.0 ? vec3(0.55, 0.03, 0.07) : vec3(0.85, 0.45, 0.5); }
  if (ip == 20) return vec3(0.93, 0.92, 0.86);                                                 // Madonna lily
  if (ip == 21) { eye = vec3(0.9, 0.8, 0.3); return vec3(0.22, 0.10, 0.50); }                  // sweet violet
  if (ip == 22) { eye = vec3(0.28, 0.22, 0.16); return vec3(0.30, 0.24, 0.17); }                 // last year's reed plume
  if (ip == 24) { eye = vec3(0.9, 0.75, 0.2); return v < 1.0 ? vec3(0.22, 0.10, 0.50) : v < 2.0 ? vec3(0.92, 0.92, 0.86) : v < 3.0 ? vec3(0.75, 0.35, 0.55) : vec3(0.9, 0.7, 0.08); }
  if (v < 1.0) { eye = vec3(0.02, 0.02, 0.03); return vec3(0.80, 0.05, 0.02); }                // field poppy
  if (v < 2.0) return vec3(0.92, 0.92, 0.86);                                                  // chamomile
  if (v < 3.0) { eye = vec3(0.5, 0.1, 0.4); return vec3(0.62, 0.25, 0.58); }                   // mallow
  if (v < 4.0) return vec3(0.90, 0.68, 0.04);                                                  // crown daisy
  eye = vec3(0.9, 0.9, 0.95); return vec3(0.10, 0.18, 0.72);                                   // borage
}
`;
