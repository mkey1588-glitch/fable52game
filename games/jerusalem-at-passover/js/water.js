// Any mesh whose material is named "water" gets this: a calm, slightly moving surface that
// picks up the sky through the environment map.
import * as THREE from 'three';
import { addShaderPatch } from './shader.js';
import { clamp } from './util.js';

export const waterUniforms = { uTime: { value: 0 } };

// The colour of standing water seen from above: dark green-blue, as in the model's own stills.
const DEEP = 0x2b4a49;

export function createWaterMaterial(source) {
  // The exported material is a dark teal texture under a white tint. Its texture is kept; a
  // source without one (or with a tint too pale to be water) gets the dark colour itself.
  // (Drawn white, as the tint alone is, a pool reads as a sheet of paving from the air.)
  const map = source && source.map ? source.map : null;
  const tint = source && source.color ? source.color : null;
  const pale = !tint || (tint.r + tint.g + tint.b) / 3 > 0.5;
  const mat = new THREE.MeshStandardMaterial({
    name: 'water',
    map,
    color: map ? new THREE.Color(0xffffff) : pale ? new THREE.Color(DEEP) : tint.clone(),
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: clamp(source && source.opacity < 1 ? source.opacity : 0.9, 0.7, 0.95),
    depthWrite: false,
    // the sky's light on the surface: little from above, more at a grazing angle (the
    // material's own Fresnel term sees to that)
    envMapIntensity: 0.6,
  });
  addShaderPatch(mat, 'jfw-water', (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWaterPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWaterPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vWaterPos;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          // Sum of four small travelling ripples; the slope tilts the shading normal.
          vec2 p = vWaterPos.xz;
          vec2 slope = vec2(0.0);
          slope += vec2(0.80, 0.60) * cos(dot(p, vec2(0.80, 0.60)) * 1.9 + uTime * 1.3) * 0.030;
          slope += vec2(-0.45, 0.89) * cos(dot(p, vec2(-0.45, 0.89)) * 3.1 + uTime * 1.9) * 0.022;
          slope += vec2(0.96, -0.28) * cos(dot(p, vec2(0.96, -0.28)) * 5.3 - uTime * 2.4) * 0.014;
          slope += vec2(0.20, -0.98) * cos(dot(p, vec2(0.20, -0.98)) * 8.7 + uTime * 3.1) * 0.008;
          vec3 worldN = normalize(vec3(-slope.x, 1.0, -slope.y));
          vec3 viewN = normalize((viewMatrix * vec4(worldN, 0.0)).xyz);
          float up = step(0.5, abs((transpose(mat3(viewMatrix)) * normal).y));
          normal = normalize(mix(normal, viewN * sign(dot(viewN, normal) + 1e-5), up));
        }`);
  });
  return mat;
}
