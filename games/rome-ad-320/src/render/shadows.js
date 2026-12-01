// Sun and moon shadows: four cascades with soft, distance-dependent penumbrae (see post/cascades.js for the
// fitting and post/shadow_glsl.js for the filter).
//   shadows.csm                    the cascade set; csm.setupMaterial(material) as with three's CSM addon
//   shadows.update(dir, col, int)  dir: unit vector towards the light
//   shadows.setRange(maxFar)       how far from the camera shadows are drawn
//   shadows.softness               1 = the sun's own penumbra; raise it under thin cloud (3-4 = hazy)
// SHADOW (below) hands the same cascades to full-screen passes: SHADOW.u (uniforms), used with SUN_VIS_GLSL
// from post/shadow_glsl.js.
import * as THREE from 'three';
import { Cascades } from './post/cascades.js';
import { SHADOW_PARS, SHADOW_SUN } from './post/shadow_glsl.js';
import { setCSM } from './materials.js';

export const SHADOW = { u: null, csm: null, reversed: true };     // u, csm: filled when a Shadows exists; reversed: set by the engine

let installed = false;
function install() {
  if (installed) return; installed = true;
  const C = THREE.ShaderChunk, lf = C.lights_fragment_begin;
  const a = lf.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = lf.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  if (a < 0 || b < a) { console.warn('shadows: light loop not recognised; cascades are off'); return; }
  C.lights_fragment_begin = lf.slice(0, a) + '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && defined( USE_CSM )\n' + SHADOW_SUN
    + '\n#endif\n#if !defined( USE_CSM )\n' + lf.slice(a, b) + '\n#endif\n' + lf.slice(b);
  C.shadowmap_pars_fragment += SHADOW_PARS;
}

export class Shadows {
  constructor(scene, camera, opts = {}) {
    install();
    this.camera = camera; this.maxFar = opts.maxFar || 1500; this.softness = 1;
    this.csm = new Cascades(camera, scene, { cascades: 4, maxFar: this.maxFar, mapSize: opts.mapSize || 2048, margin: 1400, reversed: SHADOW.reversed });
    SHADOW.u = this.csm.u; SHADOW.csm = this.csm;
    setCSM(this.csm);
  }
  update(dir, color, intensity) {
    const csm = this.csm;
    csm.lightDirection.copy(dir).negate(); csm.softness = this.softness; csm.maxFar = this.maxFar;
    for (const l of csm.lights) { l.color.copy(color); l.intensity = intensity; }
    csm.update();
  }
  setRange(maxFar) { this.maxFar = maxFar; }
}
