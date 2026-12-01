// What the open sky can and cannot reach.
//
// The fill light (the sky and the light the ground throws back) is not a lamp: nothing casts
// a shadow in it, so a tomb chamber, a gate passage under a platform and the back of a portico
// came out as bright as the street outside. Here the model is looked at once from straight
// above, as the sky sees it, and the depth of what it sees is kept: a surface that lies below
// what the sky sees at its spot has something over it, and takes only a share of the fill.
// It is a shadow map for a light at the zenith, used to dim the fill instead of a lamp.
//
// The map follows the viewer (it covers the ground round what the view is of) and is drawn
// again only when the viewer has moved well away from its centre or a layer is switched. In
// the far Overview, where one texel of it would be wider than a lane, it is not used at all.
import * as THREE from 'three';
import { addShaderPatch } from './shader.js';
import { clamp, smoothstep } from './util.js';

const COVER_LAYER = 1;             // three.js layer of what stands between the sky and the ground
const UNDER_COVER = 0.3;           // the share of the fill that reaches a place the sky cannot see
const OFFSET = 0.4;                // metres a surface is stepped off along its normal before it is asked about (a wall is asked about the street in front of it)
const SOFT = 1.1;                  // metres over which cover comes on at the edge of a roof or the mouth of a passage
const BIAS = 0.3;                  // metres of depth a surface may lie below what the sky sees and still count as seen
const NEAR_RADIUS = 380;           // metres covered: up to here the cover is at full strength ...
const FAR_RADIUS = 800;            // ... and from here on it is off

const uniforms = {
  uCoverMap: { value: null },
  uCoverMatrix: { value: new THREE.Matrix4() },
  uCoverParams: { value: new THREE.Vector4(OFFSET, 0, UNDER_COVER, 0) },      // offset (m), soft radius (map units), fill under cover, strength
};

const VERTEX_HEAD = /* glsl */`
  varying vec3 vCoverPos;`;
const VERTEX_BODY = /* glsl */`
  {
    vec4 coverWorld = vec4( transformed, 1.0 );
    #ifdef USE_INSTANCING
      coverWorld = instanceMatrix * coverWorld;
    #endif
    vCoverPos = ( modelMatrix * coverWorld ).xyz;
  }`;
const FRAGMENT_HEAD = /* glsl */`
  uniform highp sampler2DShadow uCoverMap;
  uniform mat4 uCoverMatrix;
  uniform vec4 uCoverParams;
  varying vec3 vCoverPos;
  // 1 under the open sky, less where something stands overhead
  float skyReach( vec3 worldNormal ) {
    if ( uCoverParams.w <= 0.0 ) return 1.0;
    vec3 c = ( uCoverMatrix * vec4( vCoverPos + worldNormal * uCoverParams.x, 1.0 ) ).xyz;
    float edge = min( min( c.x, 1.0 - c.x ), min( c.y, 1.0 - c.y ) );
    if ( edge <= 0.0 ) return 1.0;
    // nine looks round the spot, turned by a different angle at every pixel so that the edge
    // of a roof's cover is a soft grain and not a set of steps
    float turn = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
    vec2 a = vec2( cos( turn ), sin( turn ) ) * uCoverParams.y;
    vec2 b = vec2( -a.y, a.x );
    float seen = texture( uCoverMap, vec3( c.xy, c.z ) );
    seen += texture( uCoverMap, vec3( c.xy + a, c.z ) ) + texture( uCoverMap, vec3( c.xy - a, c.z ) );
    seen += texture( uCoverMap, vec3( c.xy + b, c.z ) ) + texture( uCoverMap, vec3( c.xy - b, c.z ) );
    seen += texture( uCoverMap, vec3( c.xy + ( a + b ) * 0.5, c.z ) ) + texture( uCoverMap, vec3( c.xy - ( a + b ) * 0.5, c.z ) );
    seen += texture( uCoverMap, vec3( c.xy + ( a - b ) * 0.5, c.z ) ) + texture( uCoverMap, vec3( c.xy - ( a - b ) * 0.5, c.z ) );
    seen = mix( 1.0, seen / 9.0, smoothstep( 0.0, 0.05, edge ) );
    return mix( 1.0, mix( uCoverParams.z, 1.0, seen ), uCoverParams.w );
  }`;
const FRAGMENT_BODY = /* glsl */`
  {
    float reach = skyReach( inverseTransformDirection( nonPerturbedNormal, viewMatrix ) );
    reflectedLight.indirectDiffuse *= reach;
    reflectedLight.indirectSpecular *= reach;
  }`;

/** Makes a lit material take less of the fill light where the sky cannot see it. */
export function addCoverPatch(material) {
  if (!material || !material.isMeshStandardMaterial) return;
  addShaderPatch(material, 'jfw-cover', (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>${VERTEX_HEAD}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>${VERTEX_BODY}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${FRAGMENT_HEAD}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>${FRAGMENT_BODY}`);
  });
}

/** Marks a mesh as something that stands between the sky and what is under it. */
export function castsCover(mesh) { mesh.layers.enable(COVER_LAYER); }

export class SkyCover {
  constructor(renderer, scene, heightmap) {
    this.renderer = renderer;
    this.scene = scene;
    this.top = heightmap.max + 140;            // above the tallest thing built on the highest ground
    this.bottom = heightmap.min - 40;
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, this.top - this.bottom);
    this.camera.layers.set(COVER_LAYER);
    this.camera.rotation.set(-Math.PI / 2, 0, 0);        // straight down, north at the top
    this.material = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    this.target = null;
    this.size = 0;
    this.center = new THREE.Vector3(1e9, 0, 0);
    this.radius = 0;
    this.dirty = true;
    this.enabled = true;
    this._bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  }

  setSize(size) {
    if (size === this.size) return;
    this.size = size;
    if (this.target) { this.target.dispose(); this.target = null; }
    if (size > 0) {
      const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
      depth.compareFunction = THREE.LessEqualCompare;        // the sampler answers "is this at or above what the sky sees?"
      depth.minFilter = THREE.LinearFilter;
      depth.magFilter = THREE.LinearFilter;
      this.target = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, depthTexture: depth, generateMipmaps: false });
    }
    // The materials compare against this map from their first frame, so it has to be a depth
    // texture on the GPU before anything is drawn with them: an empty one (nothing overhead
    // anywhere) is made at once. (A shader that compares against a texture of another kind,
    // which is what a map never drawn into is, draws nothing at all.)
    uniforms.uCoverParams.value.w = 0;
    if (this.target) {
      const renderer = this.renderer;
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(this.target);
      renderer.clear(true, true, false);
      renderer.setRenderTarget(previous);
      uniforms.uCoverMap.value = this.target.depthTexture;
    }
    this.dirty = true;
  }

  /** A layer was shown or hidden: what the sky sees has changed. */
  invalidate() { this.dirty = true; }

  /**
   * Call every frame before the picture is drawn, with the point the view is of and the
   * radius of ground that matters round it. Returns true when the map was drawn again.
   */
  update(focus, radius) {
    const params = uniforms.uCoverParams.value;
    const strength = this.enabled && this.target ? 1 - smoothstep(NEAR_RADIUS, FAR_RADIUS, radius) : 0;
    if (strength <= 0) { params.w = 0; return false; }
    radius = clamp(radius, 60, FAR_RADIUS);
    const moved = Math.hypot(focus.x - this.center.x, focus.z - this.center.z) > this.radius * 0.35;
    const resized = radius > this.radius * 1.12 || radius < this.radius * 0.6;
    if (!(this.dirty || moved || resized)) { params.w = strength; return false; }

    // (a little more than asked, so that small moves stay inside it)
    const r = radius * 1.25;
    const texel = (r * 2) / this.size;
    this.radius = r;
    this.center.set(Math.round(focus.x / texel) * texel, 0, Math.round(focus.z / texel) * texel);
    const cam = this.camera;
    cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r;
    cam.position.set(this.center.x, this.top, this.center.z);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);

    const renderer = this.renderer;
    const scene = this.scene;
    const previous = { target: renderer.getRenderTarget(), override: scene.overrideMaterial, auto: renderer.shadowMap.autoUpdate, needs: renderer.shadowMap.needsUpdate };
    // (the lamp's own shadow map is not this pass's business: it is redrawn with the picture)
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = false;
    scene.overrideMaterial = this.material;
    renderer.setRenderTarget(this.target);
    renderer.clear(true, true, false);
    renderer.render(scene, cam);
    renderer.setRenderTarget(previous.target);
    scene.overrideMaterial = previous.override;
    renderer.shadowMap.autoUpdate = previous.auto;
    renderer.shadowMap.needsUpdate = previous.needs;

    // world -> map: the camera's own projection, with the depth pulled up by the bias
    const span = this.top - this.bottom;
    uniforms.uCoverMatrix.value.copy(this._bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    uniforms.uCoverMatrix.value.elements[14] -= BIAS / span;
    // (with a coarse map a wall has to be asked about a spot further out, or it is its own roof)
    params.x = Math.max(OFFSET, texel * 1.6);
    params.y = Math.max(SOFT, texel * 1.5) / (r * 2);
    params.z = UNDER_COVER;
    params.w = strength;
    this.dirty = false;
    return true;
  }
}
