// The human skeleton shared by every figure mesh, the pose solver and the statues. Pure data.
// Model space: +y up, +z forward, +x the figure's LEFT. Metres, for a 1.72 m adult standing at rest:
// arms hanging straight down, palms towards the thighs, thumbs forward, feet parallel.
// A bone's matrix maps rest-pose model space to the posed world; REST is the joint each bone turns about.
export const B = {
  PELVIS: 0, CHEST: 1, HEAD: 2, LUA: 3, LFA: 4, RUA: 5, RFA: 6, LTH: 7, LSH: 8, LFT: 9, RTH: 10, RSH: 11, RFT: 12,
  SPINE: 13, NECK: 14, LCLAV: 15, RCLAV: 16, LHAND: 17, RHAND: 18, LFING: 19, RFING: 20, LFING2: 21, RFING2: 22,
  LTHUMB: 23, RTHUMB: 24, LTOE: 25, RTOE: 26, JAW: 27,
};
export const NB = 28;
export const BONE_NAMES = Object.keys(B);
// Lengths of the segments (m)
export const LEN = { thigh: 0.42, shin: 0.425, uarm: 0.295, farm: 0.255, hand: 0.185, palm: 0.085, ankle: 0.075, hip: 0.92, ball: 0.105, heel: 0.06 };
const SX = 0.175, HX = 0.095;                    // half-width between the shoulder joints and between the hip joints
export const REST = [];
REST[B.PELVIS] = [0, 0.95, 0];                   // root: the sacrum. Hips hang 0.03 below it.
REST[B.SPINE] = [0, 1.03, 0];                    // lumbar spine (waist)
REST[B.CHEST] = [0, 1.20, 0];                    // thorax
REST[B.NECK] = [0, 1.455, 0];                    // base of the neck
REST[B.HEAD] = [0, 1.56, 0.012];                 // top of the neck, under the skull
REST[B.JAW] = [0, 1.565, 0.032];                 // hinge of the jaw
REST[B.LCLAV] = [0.03, 1.40, 0]; REST[B.RCLAV] = [-0.03, 1.40, 0];      // collar bones: they lift and carry the shoulders
REST[B.LUA] = [SX, 1.40, 0]; REST[B.RUA] = [-SX, 1.40, 0];                    // shoulder joints
REST[B.LFA] = [SX, 1.105, 0]; REST[B.RFA] = [-SX, 1.105, 0];                  // elbows
REST[B.LHAND] = [SX, 0.85, 0]; REST[B.RHAND] = [-SX, 0.85, 0];                // wrists
REST[B.LFING] = [SX, 0.752, 0]; REST[B.RFING] = [-SX, 0.752, 0];              // knuckles (the four fingers move together)
REST[B.LFING2] = [SX, 0.71, 0]; REST[B.RFING2] = [-SX, 0.71, 0];              // middle joints of the fingers
REST[B.LTHUMB] = [SX, 0.82, 0.028]; REST[B.RTHUMB] = [-SX, 0.82, 0.028];      // base of the thumb
REST[B.LTH] = [HX, 0.92, 0]; REST[B.RTH] = [-HX, 0.92, 0];                    // hip joints
REST[B.LSH] = [HX, 0.50, 0]; REST[B.RSH] = [-HX, 0.50, 0];                    // knees
REST[B.LFT] = [HX, 0.075, 0]; REST[B.RFT] = [-HX, 0.075, 0];                  // ankles; the sole is at y = 0, heel at z = -0.06, toes to z = 0.19
REST[B.LTOE] = [HX, 0.02, 0.105]; REST[B.RTOE] = [-HX, 0.02, 0.105];          // ball of the foot
export const PARENT = [];
{ const P = { PELVIS: -1, SPINE: 'PELVIS', CHEST: 'SPINE', NECK: 'CHEST', HEAD: 'NECK', JAW: 'HEAD', LCLAV: 'CHEST', RCLAV: 'CHEST', LUA: 'LCLAV', RUA: 'RCLAV',
  LFA: 'LUA', RFA: 'RUA', LHAND: 'LFA', RHAND: 'RFA', LFING: 'LHAND', RFING: 'RHAND', LFING2: 'LFING', RFING2: 'RFING', LTHUMB: 'LHAND', RTHUMB: 'RHAND',
  LTH: 'PELVIS', RTH: 'PELVIS', LSH: 'LTH', RSH: 'RTH', LFT: 'LSH', RFT: 'RSH', LTOE: 'LFT', RTOE: 'RFT' };
  for (const k in P) PARENT[B[k]] = P[k] === -1 ? -1 : B[P[k]]; }
// Bones that only the nearest level of detail may be weighted to (they are not solved for distant figures).
export const FINE_BONES = [B.LFING, B.RFING, B.LFING2, B.RFING2, B.LTHUMB, B.RTHUMB, B.LTOE, B.RTOE, B.JAW];
// Landmarks of the rest pose that mesh builders agree on (m): useful when fitting garments, hair and gear.
export const MARK = {
  top: 1.72, brow: 1.635, eyes: 1.615, eyeX: 0.032, eyeZ: 0.092, noseTip: [0, 1.575, 0.128], mouth: 1.535, chin: 1.495, ear: [0.078, 1.605, 0.01],
  headCentre: [0, 1.62, 0.02], skull: [0.078, 0.112, 0.098],        // half-width, half-height, half-depth of the skull
  shoulderTop: 1.445, acromionX: 0.195, armpit: 1.345, nipples: 1.27, waist: 1.06, navel: 1.03, hipsWide: 0.9, crotch: 0.82, knee: 0.5, ankle: 0.075,
  fingertip: 0.665, palm: [SX, 0.765, 0],
};
