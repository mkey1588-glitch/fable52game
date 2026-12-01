// Cascade set for the sun or moon: one DirectionalLight per cascade (three draws their depth maps), fitted to
// spheres ahead of the camera so that nothing changes when the camera turns, and snapped to whole texels so
// that nothing swims when it moves. The far cascades are redrawn every second and fourth frame (their
// matrices stay frozen in between, so what is drawn with them stays consistent).
import * as THREE from 'three';

const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _o = new THREE.Vector3(), _t = new THREE.Matrix4();
const SUN_TAN = 0.0093;                       // angular diameter of the sun and of the moon

export class Cascades {
  constructor(camera, parent, opts) {
    this.camera = camera; this.parent = parent; this.cascades = opts.cascades; this.maxFar = opts.maxFar; this.mapSize = opts.mapSize;
    this.margin = opts.margin; this.softness = 1; this.fade = true; this.frame = 0; this.reversed = opts.reversed;
    this.lightDirection = new THREE.Vector3(-0.4, -0.8, -0.4).normalize(); this._dir = new THREE.Vector3();
    this.lights = []; this.radius = []; this.shaders = new Map();
    // uniform holders shared by every material and by the post passes
    this.u = { romeShD: { value: [] }, romeShM: { value: [] }, romeShP: { value: [] }, romeShK: { value: new THREE.Vector4(7, 1.25, 7, opts.reversed ? 1 : 0) } };
    for (let i = 0; i < this.cascades; i++) {
      const l = new THREE.DirectionalLight(0xffffff, 3); l.castShadow = true; l.layers.enableAll();
      const s = l.shadow; s.mapSize.set(this.mapSize, this.mapSize); s.autoUpdate = false; s.needsUpdate = true;
      const d = new THREE.DepthTexture(this.mapSize, this.mapSize, THREE.UnsignedIntType);
      d.minFilter = d.magFilter = THREE.LinearFilter; d.compareFunction = opts.reversed ? THREE.GreaterEqualCompare : THREE.LessEqualCompare;
      s.map = new THREE.WebGLRenderTarget(this.mapSize, this.mapSize, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: d });
      s.map.texture.name = 'cascade' + i; s.bias = 0; s.normalBias = 0;
      parent.add(l); parent.add(l.target); this.lights.push(l); this.radius.push(0);
      this.u.romeShD.value.push(d); this.u.romeShM.value.push(new THREE.Matrix4()); this.u.romeShP.value.push(new THREE.Vector4());
    }
  }
  // Radii of the cascades: from what is nearest in view (the ground when flying high) out to maxFar, in steps
  // of about a fifth so that the texel grid changes rarely.
  _fit() {
    const cam = this.camera, n = this.cascades, th = Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov) * 0.5) * Math.hypot(1, cam.aspect));
    const k = Math.cos(th) > 0.5 ? 0.5 / Math.cos(th) : Math.sin(th);          // sphere radius per metre of reach
    this.ahead = Math.cos(th) > 0.5 ? 1 : Math.cos(th) / Math.sin(th);    // centre of the sphere, in radii ahead of the camera
    const d0 = Math.max(11, (cam.position.y - 90) * 1.25), d1 = Math.max(this.maxFar, d0 * 2.2), q = Math.log(1.19);
    let changed = false;
    for (let i = 0; i < n; i++) {
      const reach = d0 * Math.pow(d1 / d0, n > 1 ? i / (n - 1) : 1), r = Math.exp(Math.ceil(Math.log(reach * k) / q - 1e-6) * q);
      if (r !== this.radius[i]) { this.radius[i] = r; changed = true; this._shape(i); }
    }
    return changed;
  }
  _shape(i) {
    const r = this.radius[i], s = this.lights[i].shadow, cam = s.camera, texel = 2 * r / this.mapSize;
    cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.near = 1; cam.far = this.margin + 2 * r + 1;
    cam._reversedDepth = this.reversed; cam.updateProjectionMatrix();
    const range = cam.far - cam.near;
    this.u.romeShP.value[i].set(range * SUN_TAN * 0.5 * this.softness / texel, texel * 1.1, (0.004 + 0.35 * texel) / range, Math.max(1, 6 * texel) / range);
    s.needsUpdate = true;
  }
  // Call once per frame before rendering, after the camera has moved.
  update() {
    const cam = this.camera, n = this.cascades, p = cam.position; this.frame++;
    if (this._soft !== this.softness) { this._soft = this.softness; for (let i = 0; i < n; i++) if (this.radius[i]) this._shape(i); }
    const turned = this._dir.dot(this.lightDirection) < 0.9999999, fit = this._fit();
    _f.set(0, 0, -1).applyQuaternion(cam.quaternion);
    _m.lookAt(_o.set(0, 0, 0), this.lightDirection, _up); _inv.copy(_m).invert();
    for (let i = 0; i < n; i++) {
      const l = this.lights[i], s = l.shadow, r = this.radius[i], texel = 2 * r / this.mapSize;
      // the two near cascades every frame (the second only every other frame once it spans hundreds of metres), the far ones less often
      const due = i === 0 || turned || fit || (i === 1 ? r < 300 || (this.frame & 1) === 1 : i === 2 ? (this.frame & 1) === 0 : (this.frame & 3) === 1);
      if (due) {
        _c.copy(p).addScaledVector(_f, r * this.ahead).applyMatrix4(_inv);
        _c.x = Math.round(_c.x / texel) * texel; _c.y = Math.round(_c.y / texel) * texel; _c.z += r + this.margin;
        _c.applyMatrix4(_m); l.position.copy(_c); l.target.position.copy(_c).add(this.lightDirection);
        l.updateMatrixWorld(); l.target.updateMatrixWorld(); s.updateMatrices(l); s.needsUpdate = true;
      }
      this.u.romeShM.value[i].copy(s.matrix).multiply(_t.makeTranslation(p.x, p.y, p.z));   // camera-relative, for the fragment shaders
    }
    if (turned) this._dir.copy(this.lightDirection);
  }
  // Give a lit material the cascades (others then wrap material.onBeforeCompile, as with three's CSM addon).
  setupMaterial(material) {
    material.defines = material.defines || {}; material.defines.USE_CSM = 1; material.defines.CSM_CASCADES = this.cascades;
    const u = this.u, shaders = this.shaders;
    material.onBeforeCompile = function (shader) { for (const k in u) shader.uniforms[k] = u[k]; shaders.set(material, shader); };
    shaders.set(material, null);
  }
  updateFrustums() { for (let i = 0; i < this.cascades; i++) this.radius[i] = 0; }
  remove() { for (const l of this.lights) { this.parent.remove(l.target); this.parent.remove(l); } }
  dispose() { for (const l of this.lights) { l.shadow.map.dispose(); } this.shaders.clear(); }
}
