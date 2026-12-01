// Leaf cards for the LEAF material. uv.x = pattern index + 0..1 across the card; uv.y = 0 at the stem .. 1 at the
// tip, plus 2 x variant (uv.y in 2k..2k+1 draws variant k of the pattern: other leaves, other flower colours).
// romeLeaf returns coverage (the card is cut at 0.5) and sets the colour. Seen from far away each card closes up
// into the outline of its spray, so distant crowns stay calm and keep their weight. (Owner: vegetation.)
// A card must be LEAF_ASPECT wide for 1 long; LEAF_SIZE is the length in metres at which leaves are life-size.
import { LEAF_A } from './leaf_glsl_a.js';
import { LEAF_B } from './leaf_glsl_b.js';
import { LEAF_C } from './leaf_glsl_c.js';
import { LEAF_D } from './leaf_glsl_d.js';

export const LEAF_PATTERNS = { BROAD: 0, CLUSTER: 1, SPRIG: 2, NEEDLES: 3, SCALE: 4, FROND: 5, VINE: 6, BLADES: 7, FLOWERS: 8,
  PLANE: 9, OAK: 10, OLIVE: 11, LAUREL: 12, FIG: 13, POMEGRANATE: 14, MYRTLE: 15, OLEANDER: 16, IVY: 17, ACANTHUS: 18,
  ROSE: 19, LILY: 20, VIOLET: 21, REED: 22, PINETUFT: 23, CARPET: 24 };
export const LEAF_ASPECT = [0.5, 1.0, 0.5, 0.8, 0.5, 0.3, 0.7, 1.0, 0.8, 0.8, 0.8, 0.8, 0.7, 0.9, 0.8, 0.7, 0.7, 1.0, 0.45, 0.8, 0.35, 1.0, 0.4, 1.0, 1.0, 1.0];
export const LEAF_SIZE = [0.12, 0.4, 0.5, 1.3, 1.1, 3.6, 1.0, 0.35, 0.45, 1.9, 1.1, 0.9, 0.9, 0.7, 0.7, 0.5, 0.55, 0.7, 0.7, 0.5, 1.1, 0.28, 3.4, 0.5, 1.7, 0.5];

export const LEAF_GLSL = LEAF_A + LEAF_B + LEAF_C + LEAF_D;
