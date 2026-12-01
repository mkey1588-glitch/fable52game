// Material of the birds: the city's lit material path (sun with cascaded shadows, sky, fog, cloud shadow) with
// the bird vertex transform patched in, and a matching depth material so that they cast shadows.
import * as THREE from 'three';
import { patchLit } from '../render/materials.js';
import { FRAME } from '../render/frame.js';
import { BIRD_PARS, BIRD_SHAPES, BIRD_COLOURS } from './bird_glsl.js';

export function birdMaterials(csm) {
  const U = {
    uBirdA: { value: BIRD_SHAPES.map((s) => new THREE.Vector4(s[0], s[1], s[2], s[3])) },
    uBirdB: { value: BIRD_SHAPES.map((s) => new THREE.Vector4(s[4], s[5], s[6], s[7])) },
    uBirdC: { value: BIRD_COLOURS.map((c) => new THREE.Vector3(c[0], c[1], c[2])) },
    uRes: FRAME.uRes,
  };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0, side: THREE.DoubleSide });
  mat.shadowSide = THREE.DoubleSide;
  let csmCompile = null; if (csm) { csm.setupMaterial(mat); csmCompile = mat.onBeforeCompile; }
  mat.onBeforeCompile = (sh, r) => {
    if (csmCompile) csmCompile(sh, r);
    patchLit(sh); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBirdCol;\n' + BIRD_PARS)
      .replace('#include <beginnormal_vertex>', 'vec3 birdN, birdC; vec3 birdP = birdPos(birdN, birdC); vec3 objectNormal = birdN; vBirdCol = birdC;')
      .replace('#include <begin_vertex>', 'vec3 transformed = birdP;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBirdCol;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vBirdCol;');
  };
  mat.customProgramCacheKey = () => 'rome-birds' + (csm ? '-csm' : '');
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#define BIRD_DEPTH\n' + BIRD_PARS)
      .replace('#include <begin_vertex>', 'vec3 birdN, birdC; vec3 transformed = birdPos(birdN, birdC);');
  };
  depth.customProgramCacheKey = () => 'rome-birds-depth';
  return { mat, depth };
}
