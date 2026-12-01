import { icon } from './icons.js';
import { clockAt, t } from './i18n.js';
import {
  TUNNEL_RADIUS,
  bowlPos,
  createTunnelCurve,
  housePos,
  slideOrigin,
  slidePath,
  slideYaw,
  tunnelPath,
  waterPos,
  wheelPos
} from './sim.js';
import { COATS, HABITAT_THEMES, TAU, WHEEL_THEMES, ageOf, clamp, mix, pick } from './state.js';

let T = null;
let renderer = null;
let scene = null;
let camera = null;
let world = null;
let themeWorld = null;
let wheelMount = null;
let tunnelGroup = null;
let treatGroup = null;
let spotGroup = null;
let sparkleGroup = null;
let houseShell = null;
let motes = null;
let lanterns = [];
let hemi = null;
let sun = null;
let rimLight = null;
let nestLight = null;
let ground = null;
let wheel = null;
let foodPile = null;
let waterFill = null;
let windowGlow = null;
let nightLamps = null;
let focusRing = null;

let wheelAngle = 0;
let wheelVelocity = 0;
let currentWheelTheme = null;
let currentHabitatTheme = null;
let currentTunnelState = null;

const visuals = new Map();
const hamsterPool = new Map();
const MAX_POOL_PER_COAT = 2;
const hamTemplates = new Map();
const treatMeshes = new Map();
const spotMeshes = new Map();
const sparkles = [];
const portraits = [];
const effects = new Map();

const geos = new Map();
const materials = new Map();
const sharedGeos = new Set();
const sharedMats = new Set();

const memStats = {
  disposedGeometries: 0,
  disposedMaterials: 0,
  disposedTextures: 0,
  poolHits: 0,
  poolMisses: 0,
  poolEvictions: 0
};

let state = null;
let sceneEl = null;
let callbacks = {};
let resizeObserver = null;
let resizeBound = false;
let pointerAbort = null;

let viewW = 1;
let viewH = 1;
let frameHeight = 12;
let hoverId = null;
let selected = null;
let director = false;
let directorElapsed = 0;
let directorShot = 0;
let directorId = 0;
let dropMode = null;

const view = { yaw: 0.415, pitch: 0.475, zoom: 1, cx: 0, cy: 1.1, cz: 0, targetZoom: 1 };

let artSeed = 62621;
function resetArtSeed() {
  artSeed = 62621;
}
function seeded() {
  artSeed = (Math.imul(artSeed, 1664525) + 1013904223) >>> 0;
  return artSeed / 4294967296;
}
const arand = (a, b) => a + seeded() * (b - a);

function $(id) {
  return document.getElementById(id);
}

function escapeText(str) {
  return String(str).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

function geometry(key, make) {
  if (!geos.has(key)) {
    const g = make();
    geos.set(key, g);
    sharedGeos.add(g);
  }
  return geos.get(key);
}

function material(color) {
  if (!materials.has(color)) {
    const m = new T.MeshLambertMaterial({ color, flatShading: true });
    materials.set(color, m);
    sharedMats.add(m);
  }
  return materials.get(color);
}

function disposeObject3D(obj, { force = false } = {}) {
  if (!obj) return;
  obj.traverse((node) => {
    if (node.geometry && (force || !sharedGeos.has(node.geometry))) {
      node.geometry.dispose();
      memStats.disposedGeometries++;
    }
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const m of mats) {
        if (!m) continue;
        if (force || !sharedMats.has(m)) {
          if (m.map) {
            m.map.dispose();
            memStats.disposedTextures++;
          }
          m.dispose();
          memStats.disposedMaterials++;
        }
      }
    }
  });
}

function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}

function mesh(parent, geo, col, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, typeof col === 'string' ? material(col) : col);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function box(p, x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0) {
  const m = mesh(p, geometry('box', () => new T.BoxGeometry(1, 1, 1)), c, x, y, z);
  m.scale.set(w, h, d);
  m.rotation.set(rx, ry, rz);
  return m;
}

function ell(p, x, y, z, sx, sy, sz, c, lon = 10, lat = 7) {
  const m = mesh(p, geometry('s' + lon + '_' + lat, () => new T.SphereGeometry(1, lon, lat)), c, x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
}

function cyl(p, x, y, z, rt, rb, h, c, n = 12) {
  const g = geometry('c' + rt + '/' + rb + '/' + h + '/' + n, () => new T.CylinderGeometry(rt, rb, h, n));
  return mesh(p, g, c, x, y, z);
}

function beam(p, ax, ay, az, bx, by, bz, w, d, c) {
  const dir = new T.Vector3(bx - ax, by - ay, bz - az);
  const m = box(p, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, w, dir.length(), d, c);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  return m;
}

function rod(p, ax, ay, az, bx, by, bz, r, c, n = 8) {
  const dir = new T.Vector3(bx - ax, by - ay, bz - az);
  const m = cyl(p, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, r, r, dir.length(), c, n);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  return m;
}

function faceGeo(points, indices) {
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(indices.flatMap((i) => points[i]), 3)
  );
  g.computeVertexNormals();
  return g;
}

const sideQuads = [0, 1, 2, 0, 2, 3];
function quad(p, points, c) {
  return mesh(p, faceGeo(points, sideQuads), c);
}

function octobox(p, x, y, z, w, h, d, bevel, c) {
  const a = w / 2;
  const b = d / 2;
  const k = bevel;
  const P = [
    [-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k],
    [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]
  ];
  const v = P.map(([px, pz]) => [px, h / 2, pz]).concat(P.map(([px, pz]) => [px, -h / 2, pz]));
  const idx = [];
  for (let i = 1; i < 7; i++) idx.push(0, i + 1, i, 8, i + 8, i + 9);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    idx.push(i, j, j + 8, i, j + 8, i + 8);
  }
  return mesh(p, faceGeo(v, idx), c, x, y, z);
}

function ringXY(p, x, y, z, r1, r2, depth, c, n = 36) {
  const v = [];
  const idx = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const co = Math.cos(a);
    const si = Math.sin(a);
    v.push(
      [co * r2, si * r2, depth / 2],
      [co * r1, si * r1, depth / 2],
      [co * r2, si * r2, -depth / 2],
      [co * r1, si * r1, -depth / 2]
    );
  }
  for (let i = 0; i < n; i++) {
    const a = i * 4;
    const b = ((i + 1) % n) * 4;
    idx.push(
      a, b, b + 1, a, b + 1, a + 1,
      a + 2, a + 3, b + 3, a + 2, b + 3, b + 2,
      a, a + 2, b + 2, a, b + 2, b,
      a + 1, b + 1, b + 3, a + 1, b + 3, a + 3
    );
  }
  return mesh(p, faceGeo(v, idx), c, x, y, z);
}

function torus(p, x, y, z, r, tube, c) {
  return mesh(p, geometry('tor' + r + '/' + tube, () => new T.TorusGeometry(r, tube, 6, 36)), c, x, y, z);
}

function decal(p, text, x, y, z, w, h, { bg = '', color = '#dde8d5', font = 'bold 72px monospace', rot = 0 } = {}) {
  const el = document.createElement('canvas');
  el.width = 768;
  el.height = 128;
  const c = el.getContext('2d');
  if (bg) {
    c.fillStyle = bg;
    c.fillRect(0, 0, 768, 128);
  }
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = font;
  c.fillText(text, 384, 67, 730);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const mat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: T.DoubleSide
  });
  const m = mesh(p, new T.PlaneGeometry(w, h), mat, x, y, z);
  m.rotation.y = rot;
  m.castShadow = false;
  return m;
}

function getBatchMaterial() {
  if (!materials.has('__batchMat')) {
    const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
    materials.set('__batchMat', mat);
    sharedMats.add(mat);
  }
  return materials.get('__batchMat');
}

function batch(p) {
  p.updateWorldMatrix(true, true);
  const inverse = p.matrixWorld.clone().invert();
  const matrix = new T.Matrix4();
  const normalMatrix = new T.Matrix3();
  const v = new T.Vector3();
  const nv = new T.Vector3();
  const pos = [];
  const norm = [];
  const cols = [];
  const remove = [];
  p.traverse((m) => {
    if (
      !m.isMesh ||
      !m.material.isMeshLambertMaterial ||
      m.material.transparent ||
      m.material.map ||
      m.material.vertexColors
    ) {
      return;
    }
    matrix.multiplyMatrices(inverse, m.matrixWorld);
    normalMatrix.getNormalMatrix(matrix);
    const g = m.geometry;
    const pa = g.attributes.position;
    const na = g.attributes.normal;
    const ix = g.index;
    const count = ix ? ix.count : pa.count;
    const c = m.material.color;
    const cv = g.attributes.color;
    for (let i = 0; i < count; i++) {
      const k = ix ? ix.getX(i) : i;
      v.fromBufferAttribute(pa, k).applyMatrix4(matrix);
      nv.fromBufferAttribute(na, k).applyMatrix3(normalMatrix).normalize();
      pos.push(v.x, v.y, v.z);
      norm.push(nv.x, nv.y, nv.z);
      cols.push(
        c.r * (cv ? cv.getX(k) : 1),
        c.g * (cv ? cv.getY(k) : 1),
        c.b * (cv ? cv.getZ(k) : 1)
      );
    }
    remove.push(m);
  });
  for (const m of remove) {
    m.removeFromParent();
    if (m.geometry && !sharedGeos.has(m.geometry)) {
      m.geometry.dispose();
      memStats.disposedGeometries++;
    }
  }
  if (!pos.length) return null;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  g.computeBoundingSphere();
  return mesh(p, g, getBatchMaterial());
}

function buildGround() {
  const mat = new T.ShaderMaterial({
    uniforms: {
      day: { value: 1 },
      tint: { value: new T.Vector3(0, 0, 0) }
    },
    vertexShader:
      'varying vec3 w;void main(){vec4 wp=modelMatrix*vec4(position,1.);w=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader: `
varying vec3 w;uniform float day;uniform vec3 tint;
void main(){
vec2 q=w.xz*.72;vec2 deriv=max(fwidth(q),vec2(.0001));
vec2 g=abs(fract(q-.5)-.5)/deriv;float line=1.-smoothstep(.35,1.05,min(g.x,g.y));
float dotGrid=1.-smoothstep(.8,1.75,length(g));float d=length(w.xz*vec2(.87,1.));float halo=exp(-d*d*.0039);
vec3 base=mix(vec3(.095,.124,.143),vec3(.253,.32,.316),halo*.77)+tint*halo*.55;
base+=vec3(.058,.071,.065)*(line*.44+dotGrid*.65)*exp(-d*.041);
base=mix(base*vec3(.63,.74,.91),base,day);
gl_FragColor=vec4(base,1.);
}`,
    side: T.DoubleSide,
    depthWrite: true
  });
  ground = new T.Mesh(new T.PlaneGeometry(600, 600), mat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.08;
  scene.add(ground);

  const shadow = new T.Mesh(
    new T.PlaneGeometry(100, 100),
    new T.ShadowMaterial({ color: 0x07100c, opacity: 0.25, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.077;
  shadow.receiveShadow = true;
  scene.add(shadow);

  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 63);
  gr.addColorStop(0, 'rgba(2,10,9,.63)');
  gr.addColorStop(0.58, 'rgba(2,10,9,.46)');
  gr.addColorStop(1, 'rgba(2,10,9,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  const contact = new T.Mesh(
    new T.PlaneGeometry(21, 13),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = -1.073;
  scene.add(contact);
}

function groundDetails() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 600;
  const ctx = c.getContext('2d');
  function shade(x, z, rx, rz, a) {
    ctx.save();
    ctx.translate((x / 14.28 + 0.5) * 1024, (z / 8.29 + 0.5) * 600);
    ctx.scale((rx / 14.28) * 1024, (rz / 8.29) * 600);
    const g = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
    g.addColorStop(0, 'rgba(62,47,34,' + a + ')');
    g.addColorStop(0.6, 'rgba(64,47,34,' + a * 0.65 + ')');
    g.addColorStop(1, 'rgba(70,51,35,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  shade(wheelPos.x, wheelPos.z, 2.45, 1.72, 0.48);
  shade(bowlPos.x, bowlPos.z, 1.31, 1.32, 0.5);
  shade(housePos.x, housePos.z, 2.62, 2.03, 0.47);
  shade(waterPos.x, waterPos.z, 0.78, 0.95, 0.43);
  shade(slideOrigin.x, slideOrigin.z, 1.21, 1.35, 0.3);
  shade(5.3, 2.84, 1.39, 0.94, 0.39);
  shade(-6.22, 0.67, 1.08, 0.87, 0.22);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(
    new T.PlaneGeometry(14.28, 8.29),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.position.y = 0.177;
  m.rotation.x = -Math.PI / 2;
  scene.add(m);
}

function makeMotes() {
  const g = new T.BufferGeometry();
  const p = new Float32Array(22 * 3);
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      alpha: { value: 0 },
      radius: { value: 10 },
      t: { value: 0 },
      colA: { value: new T.Vector3(0.81, 0.8, 0.29) },
      colB: { value: new T.Vector3(1.0, 0.98, 0.68) }
    },
    vertexShader: `
uniform float t;uniform float radius;attribute float seed;varying float pulse;
void main(){vec3 p=position;p.x+=.33*sin(seed+t*.46);p.z+=.21*cos(t*.38+seed*3.);p.y+=.18*sin(seed*2.+t*.73);pulse=.43+.57*pow(.5+.5*sin(seed+t*1.9),2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=radius*(.7+.5*pulse);}`,
    fragmentShader: `
uniform float alpha;uniform vec3 colA;uniform vec3 colB;varying float pulse;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*6.)*(1.-smoothstep(.5,1.,r));gl_FragColor=vec4(mix(colA,colB,exp(-r*r*28.)),a*pulse*alpha);}`
  });
  const seeds = new Float32Array(22);
  for (let i = 0; i < 22; i++) {
    const ox = i % 3 === 0 ? -6.07 : i % 3 === 1 ? 1.28 : 5.9;
    const oz = i % 3 === 0 ? 0.65 : i % 3 === 1 ? -2.99 : 0.51;
    p[i * 3] = ox + arand(-1.25, 1.22);
    p[i * 3 + 1] = arand(0.56, 2.94);
    p[i * 3 + 2] = oz + arand(-1.11, 1.16);
    seeds[i] = arand(0, 50);
  }
  g.setAttribute('seed', new T.BufferAttribute(seeds, 1));
  motes = new T.Points(g, mat);
  motes.frustumCulled = false;
  motes.renderOrder = 5;
  scene.add(motes);
  for (const [x, z] of [
    [-6.73, -3.71],
    [6.61, -3.67]
  ]) {
    const l = new T.PointLight(0xffc582, 0, 7.2, 1.45);
    l.position.set(x, 3.6, z);
    scene.add(l);
    lanterns.push(l);
  }
}

function buildTray(p) {
  const steel = '#344f50';
  const edge = '#749290';
  for (const x of [-5.95, 5.95]) {
    for (const z of [-3.25, 3.25]) {
      octobox(p, x, -0.83, z, 1.13, 0.44, 0.9, 0.12, '#304143');
      octobox(p, x, -0.985, z, 1.17, 0.15, 0.94, 0.12, '#273336');
    }
  }
  octobox(p, 0, -0.6, 0, 14.78, 0.36, 8.77, 0.38, steel);
  octobox(p, 0, -0.37, 0, 14.88, 0.19, 8.85, 0.34, '#688480');
  octobox(p, 0, -0.14, 0, 14.66, 0.38, 8.66, 0.27, '#bc895d');
  octobox(p, 0, 0.025, 0, 14.63, 0.12, 8.65, 0.26, '#e1b887');
  octobox(p, 0, 0.089, 0, 14.28, 0.082, 8.29, 0.22, '#d7ab76');
  for (const z of [-4.22, 4.22]) {
    box(p, 0, 0.15, z, 14.22, 0.19, 0.13, '#dfbd8c');
    box(p, 0, -0.475, z * 1.038, 13.95, 0.038, 0.026, '#8ba19a');
  }
  for (const x of [-7.19, 7.19]) box(p, x, 0.15, 0, 0.12, 0.2, 8.08, '#dfbd8c');
  for (const x of [-6.99, 6.99]) {
    for (const z of [-4.13, 4.13]) {
      octobox(p, x, -0.2, z, 0.52, 0.64, 0.53, 0.09, steel);
      box(p, x, 0.11, z, 0.51, 0.08, 0.49, edge);
      const screw = cyl(p, x, -0.2, z + Math.sign(z) * 0.273, 0.067, 0.067, 0.035, '#d0c8a2', 8);
      screw.rotation.x = Math.PI / 2;
    }
  }
  box(p, -3.97, -0.31, 4.39, 2.44, 0.43, 0.075, '#263d3d');
  for (const x of [-5.06, -2.88]) {
    const b = cyl(p, x, -0.3, 4.44, 0.045, 0.045, 0.026, '#b6b693', 6);
    b.rotation.x = Math.PI / 2;
  }
  decal(p, 'HABITAT  03', -3.97, -0.31, 4.434, 1.9, 0.31, {
    color: '#ecddbc',
    font: 'bold 89px monospace'
  });
  for (let i = 0; i < 4; i++) {
    box(p, 5.4 + i * 0.21, -0.39, 4.45, 0.095, 0.21, 0.021, '#bdba87', -0.35);
  }
  for (let i = 0; i < 5; i++) box(p, 7.449, -0.53, 1.69 + i * 0.29, 0.025, 0.092, 0.18, '#32494b');
  const clear = new T.MeshPhysicalMaterial({
    color: '#9dd3cc',
    roughness: 0.35,
    metalness: 0,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
    side: T.DoubleSide
  });
  const gel = (points) => {
    const g = quad(p, points, clear);
    g.castShadow = false;
    g.receiveShadow = false;
    g.renderOrder = 3;
  };
  gel([[-7.05, 0.18, 4.15], [7.05, 0.18, 4.15], [7.05, 0.91, 4.15], [-7.05, 0.91, 4.15]]);
  gel([[-7.05, 0.18, -4.15], [7.05, 0.18, -4.15], [7.05, 3.19, -4.15], [-7.05, 3.19, -4.15]]);
  for (const x of [-7.07, 7.07]) {
    gel([[x, 0.18, -4.15], [x, 0.18, 4.15], [x, 0.91, 4.15], [x, 3.19, -4.15]]);
    beam(p, x, 3.2, -4.15, x, 0.94, 4.15, 0.071, 0.074, '#9cb5aa');
  }
  for (const z of [-4.15, 4.15]) {
    const h = z < 0 ? 3.24 : 0.94;
    for (const x of [-7.06, 7.06]) {
      box(p, x, h * 0.5 + 0.1, z, 0.16, h - 0.01, 0.16, '#5d7875');
      octobox(p, x, h + 0.045, z, 0.29, 0.14, 0.28, 0.045, '#95aaa0');
      box(p, x, 0.3, z, 0.245, 0.48, 0.24, steel);
    }
    box(p, 0, h, z, 14.14, z < 0 ? 0.12 : 0.061, z < 0 ? 0.12 : 0.069, z < 0 ? '#708d85' : '#acc5b6');
  }
  const sheen = new T.MeshBasicMaterial({
    color: '#d1eae1',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: T.DoubleSide
  });
  for (const x of [-5.82, 4.25]) {
    for (const [off, width] of [[0, 0.11], [0.19, 0.045]]) {
      const k = x + off;
      const shine = quad(
        p,
        [[k, 0.26, 4.157], [k + width, 0.26, 4.157], [k + 0.43 + width, 0.85, 4.157], [k + 0.43, 0.85, 4.157]],
        sheen
      );
      shine.castShadow = shine.receiveShadow = false;
      shine.renderOrder = 4;
    }
  }
  for (const yy of [0.99, 1.62, 2.26, 2.88]) box(p, 0, yy, -4.168, 14.14, 0.023, 0.031, '#78918a');
  for (let i = -5.9; i < 6.7; i += 1.18) box(p, i, 1.69, -4.16, 0.028, 2.97, 0.035, '#79938c');
  for (const x of [-7.08, 7.08]) {
    for (const z of [-2.55, -0.9, 0.77, 2.44]) {
      const h = mix(3.2, 0.94, (z + 4.15) / 8.3);
      box(p, x, h / 2 + 0.1, z, 0.048, h - 0.2, 0.047, '#829b93');
    }
  }

  nightLamps = new T.MeshBasicMaterial({ color: '#e5c78d' });
  sharedMats.add(nightLamps);
  for (const [x, z, h] of [[-6.73, -3.71, 3.28], [6.61, -3.67, 3.25]]) {
    box(p, x, h * 0.5, z, 0.13, h, 0.14, '#6b8270');
    box(p, x, h + 0.04, z, 0.38, 0.09, 0.37, '#51726a');
    box(p, x, h + 0.22, z, 0.257, 0.31, 0.26, nightLamps);
    octobox(p, x, h + 0.421, z, 0.42, 0.11, 0.41, 0.04, '#5d7c6e');
    for (const s of [-1, 1]) box(p, x + s * 0.116, h + 0.24, z + 0.133, 0.027, 0.32, 0.025, '#79907b');
  }
}

function bedding(p, theme) {
  const colors = theme.shavings;
  const shavings = geometry('shaving', () =>
    faceGeo(
      [
        [-0.52, 0, -0.31], [0.28, 0, -0.44], [0.57, 0, 0.03],
        [0.18, 0, 0.4], [-0.45, 0, 0.29], [-0.12, 0.37, 0]
      ],
      [0, 5, 1, 1, 5, 2, 2, 5, 3, 3, 5, 4, 4, 5, 0]
    )
  );
  for (let i = 0; i < 2050; i++) {
    const x = arand(-7.05, 7.05);
    const z = arand(-4.04, 4.04);
    const m = mesh(p, shavings, colors[Math.floor(seeded() * colors.length)], x, 0.13 + arand(0, 0.035), z);
    m.scale.set(arand(0.11, 0.49), arand(0.055, 0.19), arand(0.09, 0.32));
    m.rotation.y = arand(0, TAU);
  }
  for (let i = 0; i < 180; i++) {
    const x = arand(-6.97, 6.97);
    const z = arand(-3.99, 3.99);
    box(
      p, x, 0.19, z,
      arand(0.19, 0.43), arand(0.024, 0.055), arand(0.052, 0.13),
      colors[Math.floor(seeded() * colors.length)],
      arand(-0.13, 0.18), arand(-3, 3), arand(-0.19, 0.19)
    );
  }
}

export function applyWheelTheme(themeId) {
  const theme = WHEEL_THEMES[themeId] || WHEEL_THEMES.sage;
  if (!wheelMount) return;
  if (currentWheelTheme === theme.id && wheel) return;

  currentWheelTheme = theme.id;
  while (wheelMount.children.length) {
    const ch = wheelMount.children[0];
    wheelMount.remove(ch);
    disposeObject3D(ch);
  }

  const stand = group(wheelMount, 0, 0, 0);
  octobox(stand, 0, 0.25, -0.67, 3.2, 0.25, 1.47, 0.15, theme.standBase);
  octobox(stand, 0, 0.405, -0.66, 2.96, 0.11, 1.29, 0.12, theme.standTop);
  for (const xx of [-1.29, 1.29]) {
    beam(stand, xx, 0.4, -0.77, 0, 2.46, -0.78, 0.2, 0.22, theme.standPost);
  }
  box(stand, 0, 1.44, -0.96, 0.21, 2.09, 0.2, theme.standSpine);
  rod(stand, 0, 2.43, -1.15, 0, 2.43, 0.37, 0.19, theme.standBase, 12);
  batch(stand);

  wheel = group(wheelMount, 0, 2.43, 0);
  const rotor = group(wheel);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU;
    const co = Math.cos(a);
    const si = Math.sin(a);
    const c = theme.slats[i % 4];
    box(rotor, 1.78 * co, 1.78 * si, 0, 0.324, 0.15, 1.19, c, a + Math.PI / 2);
    box(rotor, 1.68 * co, 1.68 * si, 0, 0.053, 0.055, 1.03, theme.slatRib, a + Math.PI / 2);
  }
  for (const zz of [-0.65, 0.65]) {
    ringXY(rotor, 0, 0, zz, 1.62, 1.975, 0.17, theme.rim, 34);
    ringXY(rotor, 0, 0, zz + (zz > 0 ? 0.1 : -0.1), 1.67, 1.9, 0.061, theme.rimInner, 34);
    ringXY(rotor, 0, 0, zz + (zz > 0 ? 0.138 : -0.138), 1.86, 1.92, 0.025, theme.rimAccent, 34);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const b = a + 0.19;
    beam(
      rotor,
      0.22 * Math.cos(a), 0.22 * Math.sin(a), -0.62,
      1.76 * Math.cos(b), 1.76 * Math.sin(b), -0.62,
      0.16, 0.13, theme.spoke
    );
    const r = cyl(rotor, 1.79 * Math.cos(a), 1.79 * Math.sin(a), 0.804, 0.064, 0.064, 0.038, theme.hubRing, 8);
    r.rotation.x = Math.PI / 2;
  }
  let hub = cyl(rotor, 0, 0, -0.33, 0.43, 0.43, 0.69, theme.hub, 14);
  hub.rotation.x = Math.PI / 2;
  hub = cyl(rotor, 0, 0, 0.08, 0.32, 0.39, 0.18, theme.hubRing, 12);
  hub.rotation.x = Math.PI / 2;
  hub = cyl(rotor, 0, 0, 0.2, 0.18, 0.22, 0.12, theme.hubCap, 8);
  hub.rotation.x = Math.PI / 2;
  batch(rotor);

  wheel.rotation.z = wheelAngle;
  if (renderer) renderer.shadowMap.needsUpdate = true;
}

export function applyHabitatTheme(themeId) {
  const theme = HABITAT_THEMES[themeId] || HABITAT_THEMES.sunflower;
  if (!themeWorld) return;
  if (currentHabitatTheme === theme.id && themeWorld.children.length) return;

  currentHabitatTheme = theme.id;
  while (themeWorld.children.length) {
    const ch = themeWorld.children[0];
    themeWorld.remove(ch);
    disposeObject3D(ch);
  }

  resetArtSeed();
  bedding(themeWorld, theme);
  landscaping(themeWorld, theme);
  batch(themeWorld);

  if (ground) {
    ground.material.uniforms.tint.value.set(...theme.groundTint);
  }
  if (motes) {
    motes.material.uniforms.colA.value.set(...theme.moteColorA);
    motes.material.uniforms.colB.value.set(...theme.moteColorB);
  }
  updateLight();
  if (renderer) renderer.shadowMap.needsUpdate = true;
}

export function syncTunnel(installed) {
  if (!scene) return;
  const want = Boolean(installed);
  if (currentTunnelState === want) return;
  currentTunnelState = want;

  if (tunnelGroup) {
    scene.remove(tunnelGroup);
    disposeObject3D(tunnelGroup);
    tunnelGroup = null;
  }

  if (!want) {
    if (renderer) renderer.shadowMap.needsUpdate = true;
    return;
  }

  tunnelGroup = new T.Group();
  // Exact QuadraticBezierCurve3 matching sim.js tunnelPoint(u) & tunnelPath().
  const curve = createTunnelCurve(T);

  const tubeGeo = new T.TubeGeometry(curve, 32, TUNNEL_RADIUS, 16, false);
  const tubeMat = new T.MeshPhysicalMaterial({
    color: '#c4f0e8',
    roughness: 0.16,
    metalness: 0.03,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: T.DoubleSide
  });
  const tube = new T.Mesh(tubeGeo, tubeMat);
  tube.castShadow = false;
  tube.receiveShadow = false;
  tube.renderOrder = 4;
  tunnelGroup.add(tube);

  const ringColors = ['#7ac9b0', '#ebd199', '#ebd199', '#7ac9b0'];
  const ringStops = [0.02, 0.34, 0.66, 0.98];
  ringStops.forEach((u, idx) => {
    const pos = curve.getPoint(u);
    const tangent = curve.getTangent(u).normalize();
    const rGeo = new T.TorusGeometry(TUNNEL_RADIUS + 0.02, 0.045, 8, 26);
    const rMat = new T.MeshLambertMaterial({ color: ringColors[idx], flatShading: true });
    const ring = new T.Mesh(rGeo, rMat);
    ring.position.copy(pos);
    ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), tangent);
    ring.castShadow = true;
    ring.receiveShadow = true;
    tunnelGroup.add(ring);
  });

  // Cradle bases computed directly from curve.getPoint(u) so they sit flush under the tube.
  for (const u of [0.22, 0.78]) {
    const pos = curve.getPoint(u);
    const tangent = curve.getTangent(u);
    const yaw = Math.atan2(tangent.x, tangent.z);
    const tubeBottom = pos.y - TUNNEL_RADIUS;
    const floorY = 0.14;
    const cradleH = Math.max(0.14, tubeBottom - floorY + 0.05);
    const baseGeo = new T.BoxGeometry(0.32, cradleH, 1.16);
    const baseMat = new T.MeshLambertMaterial({ color: '#7ea898', flatShading: true });
    const base = new T.Mesh(baseGeo, baseMat);
    base.position.set(pos.x, floorY + cradleH / 2, pos.z);
    base.rotation.y = yaw + Math.PI / 2;
    base.castShadow = true;
    base.receiveShadow = true;
    tunnelGroup.add(base);
  }

  scene.add(tunnelGroup);
  if (renderer) renderer.shadowMap.needsUpdate = true;
}

function buildLeafShapeGeo() {
  return geometry('foldedLeaf', () =>
    faceGeo(
      [
        [0, 0, 0], [-0.32, 0.06, 0.45], [0, 0.18, 0.43],
        [0.32, 0.065, 0.46], [-0.19, 0.08, 0.78], [0.14, 0.09, 0.81], [0, 0.12, 1.14]
      ],
      [0, 2, 1, 0, 3, 2, 1, 2, 4, 4, 2, 6, 2, 3, 5, 2, 5, 6]
    )
  );
}

function leafShape(p, x, y, z, size, yaw, tilt, col) {
  const m = mesh(p, buildLeafShapeGeo(), col, x, y, z);
  m.scale.setScalar(size);
  m.rotation.order = 'YXZ';
  m.rotation.y = yaw;
  m.rotation.x = tilt;
  return m;
}

function buildHouse(p) {
  const inside = group(p, housePos.x, 0.14, housePos.z);
  houseShell = group(scene, housePos.x, 0.14, housePos.z);
  const g = houseShell;
  const wall = '#dfb578';
  const trim = '#b47e4f';
  const shadow = '#8c583b';

  octobox(inside, 0, 0.1, 0, 3.8, 0.2, 2.64, 0.12, trim);
  box(inside, 0, 1, -1.09, 3.42, 1.88, 0.15, '#c69a6a');
  for (let i = 0; i < 8; i++) box(inside, -1.48 + i * 0.42, 1.0, -1.004, 0.018, 1.74, 0.016, '#b5895e');
  box(inside, 0, 0.34, -0.98, 3.35, 0.13, 0.09, '#b1865c');
  box(inside, 0, 1.89, -1.01, 3.47, 0.12, 0.15, '#c29367');
  for (const side of [-1, 1]) box(inside, side * 1.65, 0.31, 0.01, 0.14, 0.26, 2.23, '#c49867');
  const flags = ['#8ba992', '#d28f70', '#e6c082', '#94aca1', '#cb9c8c', '#e3be7f', '#8da59b'];
  for (let i = 0; i < 7; i++) {
    const x = -1.49 + i * 0.43;
    const top = 1.73 - 0.27 * Math.sin(((i + 0.5) / 7) * Math.PI);
    rod(inside, x, top + 0.05, -0.916, x + 0.43, 1.78 - 0.27 * Math.sin(((i + 1.5) / 7) * Math.PI), -0.916, 0.014, '#91775a', 5);
    quad(inside, [[x + 0.035, top + 0.048, -0.9], [x + 0.4, top + 0.035, -0.9], [x + 0.22, top - 0.28, -0.89], [x + 0.22, top - 0.28, -0.89]], flags[i]);
  }
  box(inside, -1.14, 0.85, -0.9, 0.54, 0.5, 0.047, '#aa8056', -0.08);
  box(inside, -1.14, 0.85, -0.86, 0.43, 0.399, 0.028, '#e9cd96', -0.08);
  ell(inside, -1.14, 0.85, -0.829, 0.103, 0.086, 0.014, '#a68b61', 8, 5);
  ell(inside, -1.23, 0.98, -0.828, 0.038, 0.048, 0.016, '#a68b61', 7, 5);
  ell(inside, -1.12, 1.015, -0.828, 0.039, 0.05, 0.016, '#a68b61', 7, 5);
  ell(inside, -1.025, 0.969, -0.828, 0.036, 0.045, 0.016, '#a68b61', 7, 5);

  for (let i = 0; i < 8; i++) box(inside, -1.44 + i * 0.41, 0.212, 0, 0.395, 0.024, 2.18, '#d4b07f');
  for (let i = 0; i < 68; i++) {
    const a = arand(0, TAU);
    const r = Math.sqrt(seeded());
    const m = ell(
      inside,
      Math.cos(a) * r * 1.31, 0.245, Math.sin(a) * r * 0.83,
      arand(0.13, 0.3), arand(0.08, 0.15), arand(0.13, 0.29),
      ['#e3d1ae', '#cbb89f', '#eadbc6', '#bba386'][i % 4],
      6, 4
    );
    m.rotation.y = arand(0, TAU);
  }
  for (const sx of [-1, 1]) box(g, sx * 1.65, 1, 0, 0.16, 1.88, 2.29, wall);
  const shape = new T.Shape();
  shape.moveTo(-1.73, 0.07);
  shape.lineTo(-0.67, 0.07);
  shape.lineTo(-0.67, 0.66);
  shape.absarc(0, 0.66, 0.67, Math.PI, 0, true);
  shape.lineTo(0.67, 0.07);
  shape.lineTo(1.73, 0.07);
  shape.lineTo(1.73, 1.92);
  shape.lineTo(0, 2.93);
  shape.lineTo(-1.73, 1.92);
  shape.closePath();
  mesh(g, new T.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false, curveSegments: 8 }), wall, 0, 0, 1.05);
  for (const x of [-1.58, 1.58]) box(g, x, 1.02, 1.21, 0.16, 1.8, 0.12, '#c2945b');
  for (let y = 0.38; y < 1.89; y += 0.34) {
    const cut = y < 1.4 ? 0.84 : 0;
    if (cut) {
      for (const s of [-1, 1]) box(g, s * 1.23, y, 1.198, 0.76, 0.023, 0.017, '#bd965f');
    } else {
      box(g, 0, y, 1.198, 3.19, 0.026, 0.016, '#c8a168');
    }
    box(g, 1.739, y, 0, 0.014, 0.024, 2.12, '#bf9963');
  }
  for (const x of [-0.72, 0.72]) box(g, x, 0.4, 1.22, 0.16, 0.69, 0.18, trim);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 10;
    const b = ((i + 1) * Math.PI) / 10;
    beam(g, 0.72 * Math.cos(a), 0.68 + 0.72 * Math.sin(a), 1.22, 0.72 * Math.cos(b), 0.68 + 0.72 * Math.sin(b), 1.22, 0.162, 0.18, trim);
  }
  const peak = 3.04;
  const slope = 0.56;
  const angle = Math.atan(slope);
  for (const side of [-1, 1]) {
    box(g, side * 0.99, peak - 0.99 * slope, 0, 2.36, 0.18, 2.91, shadow, -side * angle);
    for (let i = 0; i < 4; i++) {
      const xc = 0.265 + i * 0.51;
      for (let j = 0; j < 5; j++) {
        const z = (j - 2) * 0.57;
        box(
          g,
          side * xc,
          peak - xc * slope + 0.125 + (3 - i) * 0.017,
          z,
          0.655, 0.135, 0.55,
          ['#d4815b', '#cf7454', '#df8762', '#c87456', '#d9845c'][(i * 3 + j + (side > 0 ? 1 : 0)) % 5],
          -side * angle
        );
      }
    }
    beam(g, 0, peak + 0.1, 1.49, side * 2.07, peak - 2.05 * slope + 0.08, 1.49, 0.16, 0.15, '#e69e70');
  }
  box(g, 0, 3.22, 0, 0.22, 0.16, 2.98, '#dc8c63');
  box(g, -0.82, 2.94, -0.55, 0.4, 0.81, 0.45, '#a36752');
  box(g, -0.82, 3.36, -0.55, 0.51, 0.13, 0.56, '#cc8967');
  box(g, -0.82, 3.433, -0.55, 0.27, 0.018, 0.32, '#5b544b');
  const attic = cyl(g, 0, 2.21, 1.21, 0.235, 0.235, 0.07, trim, 12);
  attic.rotation.x = Math.PI / 2;
  const vent = cyl(g, 0, 2.21, 1.257, 0.16, 0.16, 0.08, '#6c6851', 12);
  vent.rotation.x = Math.PI / 2;
  for (const yy of [-0.06, 0.05]) box(g, 0, 2.21 + yy, 1.307, 0.29, 0.03, 0.025, '#cfa16e');
  box(g, 1.754, 1.14, 0.03, 0.06, 0.88, 0.98, trim);
  box(g, 1.795, 1.14, 0.03, 0.04, 0.69, 0.8, '#625d4b');
  windowGlow = new T.MeshBasicMaterial({ color: '#ffc074' });
  sharedMats.add(windowGlow);
  box(g, 1.821, 1.14, 0.03, 0.015, 0.62, 0.72, windowGlow);
  box(g, 1.845, 1.14, 0.03, 0.058, 0.64, 0.07, trim);
  box(g, 1.845, 1.14, 0.03, 0.058, 0.075, 0.76, trim);
  box(g, 1.83, 0.69, 0.03, 0.2, 0.1, 1.14, trim);
  box(g, -1.18, 1.52, 1.24, 0.15, 0.31, 0.13, '#657e6b');
  beam(g, -1.18, 1.67, 1.25, -1.18, 1.67, 1.51, 0.067, 0.07, '#657e6b');
  box(g, -1.18, 1.51, 1.49, 0.18, 0.23, 0.17, new T.MeshBasicMaterial({ color: '#ffda96' }));
  octobox(g, -1.18, 1.645, 1.49, 0.26, 0.075, 0.24, 0.035, '#668273');
  octobox(g, -1.18, 1.37, 1.49, 0.22, 0.06, 0.21, 0.025, '#768a75');
  box(g, 0, 1.682, 1.257, 1.02, 0.305, 0.07, '#64866d');
  decal(g, 'NEST', 0, 1.679, 1.3, 0.87, 0.25, { color: '#fff0ca', font: 'bold 106px monospace' });
  box(g, 1.85, 0.67, 0.03, 0.36, 0.23, 1.08, '#a57250');
  for (let i = 0; i < 6; i++) {
    const zz = -0.34 + i * 0.142;
    leafShape(g, 1.91, 0.79, zz, 0.29, i * 0.98, -0.55, '#829455');
    if (i % 2 === 0) {
      rod(g, 1.89, 0.76, zz, 1.93, 1.1, zz, 0.016, '#77895a', 5);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        ell(g, 1.96, 1.08 + Math.cos(a) * 0.07, zz + Math.sin(a) * 0.07, 0.04, 0.064, 0.06, '#f0c987', 6, 4);
      }
      ell(g, 1.997, 1.08, zz, 0.025, 0.041, 0.041, '#c3924c', 6, 4);
    }
  }
  batch(houseShell);
  box(inside, 0, 0.1, 1.53, 1.91, 0.15, 0.51, '#bc9363');
  for (let i = 0; i < 5; i++) box(inside, (i - 2) * 0.33, 0.19, 1.53, 0.3, 0.035, 0.45, '#dcb887');
}

function buildBottle(p) {
  const x = waterPos.x;
  const z = waterPos.z;
  box(p, x, 1.88, -3.79, 0.22, 3.45, 0.2, '#597673');
  box(p, x, 3.44, -3.52, 0.72, 0.15, 0.65, '#83978a');
  box(p, x, 1.72, -3.58, 0.89, 0.15, 0.57, '#799487');
  const bottleMat = new T.MeshPhysicalMaterial({
    color: '#b4dcd9',
    roughness: 0.22,
    metalness: 0.04,
    transparent: true,
    opacity: 0.22,
    side: T.FrontSide,
    depthWrite: false
  });
  const m = cyl(p, x, 2.68, z, 0.486, 0.486, 1.87, bottleMat, 12);
  m.castShadow = false;
  m.renderOrder = 4;
  cyl(p, x, 3.67, z, 0.41, 0.49, 0.15, '#90aba6', 12);
  cyl(p, x, 3.785, z, 0.43, 0.42, 0.095, '#769590', 12);
  cyl(p, x, 3.85, z, 0.32, 0.43, 0.06, '#bbcec0', 12);
  cyl(p, x, 1.69, z, 0.49, 0.32, 0.19, '#85ada6', 12);
  cyl(p, x, 1.53, z, 0.32, 0.26, 0.16, '#afbeac', 12);
  cyl(p, x, 1.4, z, 0.24, 0.22, 0.12, '#608282', 10);
  waterFill = group(scene, x, 1.755, z);
  cyl(waterFill, 0, 0.9, 0, 0.465, 0.465, 1.8, '#67b6d5', 12);
  cyl(waterFill, 0, 1.807, 0, 0.465, 0.465, 0.018, '#acdee0', 12);
  batch(waterFill);
  rod(p, x, 1.42, z, x, 1.09, z + 0.25, 0.104, '#b0c5be');
  rod(p, x, 1.09, z + 0.25, x, 0.78, z + 0.7, 0.086, '#a5bbb8');
  ell(p, x, 0.78, z + 0.72, 0.093, 0.085, 0.1, '#dce1d5');
  for (const y of [2.06, 3.28]) {
    const r = torus(p, x, y, z, 0.487, 0.034, '#9fae99');
    r.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 5; i++) {
    box(p, x + 0.25, 1.96 + i * 0.25, z + 0.417, i % 2 ? 0.1 : 0.2, 0.026, 0.028, '#dfefe5', 0, 0.5);
  }
}

function buildBowl(p) {
  const x = bowlPos.x;
  const z = bowlPos.z;
  const g = group(p, x, 0.15, z);
  const profile = [
    [0.0, 0.01], [0.63, 0.01], [0.8, 0.09], [0.98, 0.47],
    [0.98, 0.58], [0.92, 0.64], [0.84, 0.61], [0.68, 0.24], [0.02, 0.19]
  ];
  const geo = new T.LatheGeometry(profile.map((v) => new T.Vector2(...v)), 20);
  mesh(g, geo, '#ac6950');
  let m = torus(g, 0, 0.586, 0, 0.925, 0.083, '#d38e68');
  m.rotation.x = Math.PI / 2;
  m = torus(g, 0, 0.14, 0, 0.76, 0.039, '#e1aa7c');
  m.rotation.x = Math.PI / 2;
  foodPile = group(scene, x, 0.4, z);
  for (let i = 0; i < 110; i++) {
    const a = arand(0, TAU);
    const r = Math.sqrt(seeded()) * 0.81;
    const yy = 0.14 * (1 - r / 0.81) + arand(0.01, 0.14);
    const c = ['#a77744', '#cfa559', '#f1d397', '#8d6748', '#ddb477', '#a1955d', '#e1ba6d'][
      Math.floor(seeded() * 7)
    ];
    const s = ell(foodPile, Math.cos(a) * r, yy, Math.sin(a) * r, arand(0.068, 0.115), arand(0.052, 0.1), arand(0.1, 0.185), c, 6, 4);
    s.rotation.y = arand(-3, 3);
    s.rotation.x = arand(-0.4, 0.4);
  }
  batch(foodPile);
  for (let i = 0; i < 15; i++) {
    const a = arand(0.1, 2.4);
    const r = arand(1.01, 1.49);
    const seedMesh = ell(p, x + Math.cos(a) * r, 0.19, z + Math.sin(a) * r, 0.052, 0.043, 0.12, i % 2 ? '#b38950' : '#9f794f', 6, 4);
    seedMesh.rotation.y = arand(0, 3);
  }
}

function buildSlide(p) {
  const mount = group(p, slideOrigin.x, 0.15, slideOrigin.z);
  mount.rotation.y = slideYaw;
  const g = group(mount, -4.18, 0, 0);
  const gold = '#eabc58';
  const sedge = '#eba453';
  const green = '#75a392';
  const w = 0.95;

  for (const x of [3.72, 4.65]) {
    for (const z of [-0.42, 0.42]) {
      box(g, x, 0.88, z, 0.14, 1.66, 0.13, green);
      box(g, x, 0.15, z, 0.22, 0.16, 0.23, '#9f835c');
    }
  }
  beam(g, 3.72, 0.31, -0.44, 4.65, 1.46, -0.44, 0.1, 0.085, '#899c7d');
  box(g, 4.18, 1.595, 0, 1.13, 0.16, 1.17, '#bc9158');
  for (let i = 0; i < 4; i++) box(g, 3.76 + i * 0.27, 1.706, 0, 0.253, 0.055, 1.11, '#e4bb7c');
  for (const s of [-1, 1]) {
    for (const x of [3.72, 4.66]) box(g, x, 1.96, s * 0.54, 0.12, 0.72, 0.12, '#739e87');
    beam(g, 3.66, 2.3, s * 0.54, 4.73, 2.3, s * 0.54, 0.105, 0.14, '#9abea0');
    beam(g, 4.63, 1.65, s * 0.44, 5.98, 0.095, s * 0.44, 0.13, 0.13, '#699181');
  }
  for (let i = 0; i < 7; i++) {
    const t0 = i / 7;
    box(g, mix(5.89, 4.62, t0), mix(0.21, 1.64, t0), 0, 0.26, 0.09, 0.95, '#d2ac74');
  }
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t0 = i / 16;
    pts.push({ x: mix(3.61, 0.57, t0), y: 1.59 * (1 - (3 * t0 * t0 - 2 * t0 * t0 * t0)) + 0.08 });
  }
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    const angle = Math.atan2(a.y - b.y, a.x - b.x);
    box(g, (a.x + b.x) / 2, (a.y + b.y) / 2, 0, dist + 0.024, 0.11, w, gold, angle);
    for (const s of [-1, 1]) {
      box(g, (a.x + b.x) / 2, (a.y + b.y) / 2 + 0.13, (s * w) / 2, dist + 0.022, 0.31, 0.079, sedge, angle);
    }
  }
}

function tuft(p, x, z, s, theme) {
  const colors = theme.tufts;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + arand(-0.3, 0.3);
    leafShape(p, x, 0.16, z, s * arand(0.6, 1.05), a, arand(-0.99, -0.15), colors[i % 5]);
  }
}

function flower(p, x, z, h, rot, bloom, theme) {
  const cx = x + 0.15 * Math.sin(rot);
  rod(p, x, 0.15, z, cx, h, z + 0.062, 0.037, theme.stem, 6);
  leafShape(p, x, 0.3 * h, z, 0.56, rot, -0.28, theme.tufts[1]);
  leafShape(p, x + 0.05, 0.55 * h, z, 0.52, rot + 2.8, -0.1, theme.tufts[0]);
  if (!bloom) return;
  const head = group(p, cx, h, z + 0.07);
  head.rotation.y = rot;
  head.rotation.x = -0.22;
  const petalCount = theme.id === 'sakura' ? 5 : theme.id === 'winter' ? 6 : 9;
  for (let j = 0; j < petalCount; j++) {
    const a = (j / petalCount) * TAU;
    const f = ell(
      head,
      Math.cos(a) * 0.2, Math.sin(a) * 0.2, -0.006,
      theme.id === 'sakura' ? 0.22 : 0.19,
      theme.id === 'sakura' ? 0.13 : 0.091,
      0.044,
      j % 2 ? theme.petalA : theme.petalB,
      6, 4
    );
    f.rotation.z = a;
  }
  const mid = cyl(head, 0, 0, 0.055, 0.136, 0.157, 0.09, theme.center, 10);
  mid.rotation.x = Math.PI / 2;
  ell(head, 0, 0.005, 0.115, 0.089, 0.089, 0.02, theme.petalB, 6, 4);
}

function landscaping(p, theme) {
  for (const v of [
    [-6.23, -2.97, 0.91], [-6.38, 0.46, 0.72], [-5.78, 1.13, 0.53], [-6.37, 2.61, 0.47],
    [-1.94, -3.31, 0.68], [1.12, -2.73, 0.7], [2.0, -3.35, 0.66], [6.38, -2.96, 0.9],
    [6.38, -0.34, 0.6], [5.71, 2.91, 0.47], [3.02, 3.21, 0.48], [-1.2, 3.29, 0.29]
  ]) tuft(p, ...v, theme);

  flower(p, -6.08, 0.94, 1.31, 0.3, true, theme);
  flower(p, -6.46, 0.64, 1.76, 0.55, true, theme);
  flower(p, -5.79, 0.54, 0.86, -0.3, false, theme);
  flower(p, 1.14, -3.07, 1.77, 0.19, true, theme);
  flower(p, 1.66, -3.33, 2.24, 0.4, true, theme);
  flower(p, 6.37, -1.21, 1.29, 0.54, true, theme);

  for (let i = 0; i < 20; i++) {
    const x = arand(-6.64, 6.66);
    const z = arand(-3.68, 3.65);
    const s = arand(0.12, 0.3);
    ell(p, x, 0.18, z, s, s * 0.43, s * arand(0.67, 1.31), theme.pebbles[i % 3], 7, 4);
  }

  // Extra theme accent tufts/petals/snowcaps
  if (theme.id === 'sakura') {
    for (let i = 0; i < 16; i++) {
      ell(p, arand(-6.3, 6.3), 0.22, arand(-3.5, 3.5), 0.11, 0.025, 0.07, i % 2 ? '#f4b5cd' : '#fbe0eb', 6, 4);
    }
  } else if (theme.id === 'winter') {
    for (let i = 0; i < 12; i++) {
      ell(p, arand(-6.2, 6.2), 0.22, arand(-3.4, 3.4), 0.15, 0.07, 0.14, '#f3f7fb', 7, 5);
    }
  }

  const log = group(p, 5.3, 0.14, 2.84);
  log.rotation.y = 0.95;
  const n = 10;
  const r = 0.43;
  const rr = 0.28;
  const len = 1.52;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n;
    const b = ((i + 1) * Math.PI) / n;
    const x1 = Math.cos(a);
    const x2 = Math.cos(b);
    const y1 = Math.sin(a);
    const y2 = Math.sin(b);
    const d = len / 2;
    quad(log, [[x1 * r, y1 * r, -d], [x1 * r, y1 * r, d], [x2 * r, y2 * r, d], [x2 * r, y2 * r, -d]], ['#956b46', '#a47b50', '#8f694a'][i % 3]);
    quad(log, [[x1 * rr, y1 * rr, d], [x1 * rr, y1 * rr, -d], [x2 * rr, y2 * rr, -d], [x2 * rr, y2 * rr, d]], '#82694d');
    for (const zz of [-d, d]) {
      quad(log, [[x1 * r, y1 * r, zz], [x2 * r, y2 * r, zz], [x2 * rr, y2 * rr, zz], [x1 * rr, y1 * rr, zz]], i % 3 ? '#c49864' : '#bd915f');
    }
  }
  for (const [x, z, r0] of [[-1.96, 2.89, 0.32], [-1.43, 2.51, 0.25], [2.57, -0.12, 0.28]]) {
    cyl(p, x, 0.21, z, r0, r0 * 1.07, 0.14, '#ac8152', 11);
    cyl(p, x, 0.29, z, r0 * 0.98, r0, 0.029, '#ddb580', 11);
    cyl(p, x, 0.307, z, r0 * 0.61, r0 * 0.61, 0.011, '#c79f6c', 10);
    cyl(p, x, 0.315, z, r0 * 0.48, r0 * 0.48, 0.009, '#e1ba83', 9);
  }
}

function hamsterTemplate(coat) {
  if (hamTemplates.has(coat)) return hamTemplates.get(coat);
  const c = COATS[coat] || COATS[0];
  const root = group();
  const body = group(root);
  const head = group(body, 0, 0.73, 0.36);
  body.name = 'body';
  head.name = 'head';
  const torso = group(body);

  const srcSphere = new T.SphereGeometry(1, 16, 11);
  const coatGeo = srcSphere.toNonIndexed();
  srcSphere.dispose();
  memStats.disposedGeometries++;

  const position = coatGeo.attributes.position;
  const colors = [];
  const base = new T.Color(c.fur);
  const cream = new T.Color(c.cream);
  const patch = new T.Color(c.patch);
  const tone = new T.Color();

  for (let i = 0; i < position.count; i += 3) {
    let x = 0;
    let y = 0;
    let z = 0;
    for (let k = 0; k < 3; k++) {
      x += position.getX(i + k) / 3;
      y += position.getY(i + k) / 3;
      z += position.getZ(i + k) / 3;
    }
    tone.copy(base);
    if (y < -0.28 - 0.12 * Math.cos(z * 5)) tone.lerp(cream, 0.85);
    if ([0, 3, 5].includes(coat) && Math.abs(z + 0.18 + 0.105 * x) < 0.24 + 0.05 * Math.sin(4 * y)) {
      tone.copy(cream);
    }
    if ([1, 4, 6].includes(coat)) {
      if (Math.abs(x) < 0.2 + 0.05 * Math.cos(z * 3) && y > 0.44) tone.lerp(patch, 0.75);
      if (y < 0.18 + 0.16 * z) tone.lerp(cream, 0.73);
    }
    if (coat === 2) tone.lerp(cream, (1 - y) * 0.17);
    if (coat === 8) {
      // Calico tricolor patch coat
      if (x > 0.08 && z > -0.2) tone.copy(cream);
      if (x < -0.15 && y > -0.1 && z < 0.35) tone.lerp(patch, 0.88);
    }
    if (coat === 9) {
      // Gold Velvet luminous gradient
      tone.lerp(cream, clamp((y + 0.3) * 0.35, 0, 0.55));
      if (Math.abs(x) < 0.15 && y > 0.45) tone.lerp(patch, 0.45);
    }
    tone.multiplyScalar(0.96 + 0.07 * (0.5 + 0.5 * Math.sin(i * 0.184 + coat)));
    for (let k = 0; k < 3; k++) colors.push(tone.r, tone.g, tone.b);
  }
  coatGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const fur = mesh(torso, coatGeo, '#ffffff', 0, 0.565, -0.14);
  fur.scale.set(0.612, 0.555, 0.833);
  fur.rotation.x = -0.072;
  ell(torso, 0, 0.443, -0.91, 0.128, 0.107, 0.14, '#d8b3a0', 7, 5);
  batch(torso);

  ell(head, 0, 0.005, 0.11, 0.557, 0.47, 0.47, c.head, 12, 8);
  for (const s of [-1, 1]) {
    const ear = ell(head, s * 0.354, 0.385, -0.035, 0.179, 0.219, 0.104, c.patch, 9, 7);
    ear.rotation.z = -s * 0.26;
    const rim = ell(head, s * 0.354, 0.39, 0.005, 0.16, 0.197, 0.103, c.head, 9, 7);
    rim.rotation.z = -s * 0.26;
    const inner = ell(head, s * 0.361, 0.397, 0.077, 0.102, 0.128, 0.052, '#db9e91', 9, 6);
    inner.rotation.z = -s * 0.27;
    ell(head, s * 0.285, -0.14, 0.342, 0.29, 0.223, 0.263, c.cream, 10, 7);
    ell(head, s * 0.25, -0.077, 0.546, 0.093, 0.066, 0.032, '#ebc0a1', 8, 5);
    for (let j = 0; j < 2; j++) {
      rod(head, s * 0.32, -0.11 - j * 0.055, 0.556, s * (0.64 + j * 0.065), -0.077 - j * 0.11, 0.51, 0.009, '#b19479', 4);
    }
  }
  ell(head, 0, -0.13, 0.522, 0.235, 0.157, 0.153, c.cream, 9, 6);
  ell(head, 0, -0.062, 0.656, 0.091, 0.068, 0.057, '#b77e76', 8, 5);
  box(head, 0, -0.154, 0.66, 0.014, 0.071, 0.012, '#9a7768');
  ell(head, -0.037, -0.181, 0.645, 0.038, 0.037, 0.025, '#faead2', 6, 4);
  ell(head, 0.037, -0.181, 0.645, 0.038, 0.037, 0.025, '#faead2', 6, 4);
  batch(head);

  const eyes = group(head, 0, 0.11, 0);
  eyes.name = 'eyes';
  for (const s of [-1, 1]) {
    const eye = ell(eyes, s * 0.31, 0.002, 0.477, 0.093, 0.107, 0.063, '#252624', 10, 7);
    eye.rotation.y = s * 0.45;
    ell(eyes, s * 0.31 - 0.015, 0.04, 0.533, 0.026, 0.028, 0.019, '#fff8e1', 7, 5);
    ell(eyes, s * 0.325 + 0.014, -0.031, 0.525, 0.012, 0.013, 0.012, '#d4c5b2', 6, 4);
  }
  batch(eyes);

  for (let i = 0; i < 2; i++) {
    const paws = group(root);
    paws.name = 'paws' + i;
    for (const s of [-1, 1]) {
      const front = (i === 0) === (s === 1);
      const px = s * (front ? 0.364 : 0.422);
      const pz = front ? 0.393 : -0.43;
      ell(paws, px, 0.147, pz, 0.158, 0.125, 0.211, c.cream, 8, 5);
      ell(paws, px, 0.095, pz + 0.068, 0.128, 0.074, 0.166, '#d3a58d', 8, 5);
    }
    batch(paws);
  }

  root.traverse((m) => {
    if (m.isMesh) {
      sharedGeos.add(m.geometry);
      sharedMats.add(m.material);
    }
  });
  hamTemplates.set(coat, root);
  return root;
}

function getSharedShadowGeo() {
  return geometry('footShadow', () => new T.CircleGeometry(1, 20));
}

function getSharedShadowMat() {
  if (!materials.has('__contactShadowMat')) {
    const m = new T.MeshBasicMaterial({
      color: 0x59422c,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    materials.set('__contactShadowMat', m);
    sharedMats.add(m);
  }
  return materials.get('__contactShadowMat');
}

function cloneHamsterInstance(coat) {
  // Share immutable template BufferGeometries and Materials; only pool Object3D rig containers.
  const tpl = hamsterTemplate(coat);
  const root = tpl.clone(true);
  const shadow = new T.Mesh(getSharedShadowGeo(), getSharedShadowMat());
  shadow.rotation.x = -Math.PI / 2;
  shadow.castShadow = shadow.receiveShadow = false;
  return {
    coat,
    root,
    body: root.getObjectByName('body'),
    head: root.getObjectByName('head'),
    eyes: root.getObjectByName('eyes'),
    paws: [root.getObjectByName('paws0'), root.getObjectByName('paws1')],
    shadow
  };
}

function acquireHamsterVisual(h) {
  const pool = hamsterPool.get(h.coat);
  let rec;
  if (pool && pool.length) {
    rec = pool.pop();
    memStats.poolHits++;
  } else {
    rec = cloneHamsterInstance(h.coat);
    memStats.poolMisses++;
  }
  rec.coat = h.coat;
  rec.root.visible = true;
  rec.shadow.visible = true;
  rec.root.traverse((m) => {
    if (m.isMesh) m.userData.hamId = h.id;
  });
  scene.add(rec.root, rec.shadow);
  visuals.set(h.id, rec);
  return rec;
}

function releaseHamsterVisual(id, { forceDispose = false } = {}) {
  const rec = visuals.get(id);
  if (!rec) return;
  scene.remove(rec.root, rec.shadow);
  visuals.delete(id);

  let pool = hamsterPool.get(rec.coat);
  if (!pool) {
    pool = [];
    hamsterPool.set(rec.coat, pool);
  }
  if (!forceDispose && pool.length < MAX_POOL_PER_COAT) {
    rec.root.traverse((m) => {
      if (m.isMesh) delete m.userData.hamId;
    });
    pool.push(rec);
  } else {
    disposeObject3D(rec.root, { force: false });
    disposeObject3D(rec.shadow, { force: false });
    memStats.poolEvictions++;
  }
}

function flushHamsterPool() {
  for (const pool of hamsterPool.values()) {
    while (pool.length) {
      const rec = pool.pop();
      disposeObject3D(rec.root, { force: false });
      disposeObject3D(rec.shadow, { force: false });
      memStats.poolEvictions++;
    }
  }
}

function initPortraits() {
  const ps = new T.Scene();
  const cam = new T.OrthographicCamera(-0.9, 0.9, 0.9, -0.9, 0.1, 30);
  cam.position.set(1.55, 1.44, 3);
  cam.lookAt(0, 0.65, 0.06);
  ps.add(new T.HemisphereLight(0xfff2d6, 0xccad8c, 2.02));
  const light = new T.DirectionalLight(0xfff1d4, 2.3);
  light.position.set(-2, 5, 6);
  ps.add(light);
  const back = new T.DirectionalLight(0xd9edee, 1.38);
  back.position.set(2, 2, -4);
  ps.add(back);
  renderer.setPixelRatio(1);
  renderer.setSize(112, 112, false);
  for (let i = 0; i < COATS.length; i++) {
    ps.background = new T.Color(COATS[i].bg);
    const pet = hamsterTemplate(i).clone(true);
    ps.add(pet);
    renderer.render(ps, cam);
    portraits[i] = renderer.domElement.toDataURL('image/png');
    ps.remove(pet);
  }
}

function buildTreatMesh(tr) {
  const g = new T.Group();
  g.position.set(tr.x, 0.2, tr.z);
  if (tr.kind === 'seed') {
    const offsets = [
      [0, 0, 0.18],
      [-0.14, 0.08, -0.52],
      [0.14, 0.07, 1.04]
    ];
    offsets.forEach(([ox, oz, ry]) => {
      const shell = new T.Mesh(
        new T.SphereGeometry(0.11, 7, 5),
        new T.MeshLambertMaterial({ color: '#3b3c39', flatShading: true })
      );
      shell.scale.set(0.68, 0.45, 1.45);
      shell.position.set(ox, 0.06, oz);
      shell.rotation.y = ry;
      shell.castShadow = true;
      g.add(shell);

      const stripe = new T.Mesh(
        new T.BoxGeometry(0.04, 0.03, 0.22),
        new T.MeshLambertMaterial({ color: '#ede2c2', flatShading: true })
      );
      stripe.position.set(ox, 0.095, oz);
      stripe.rotation.y = ry;
      g.add(stripe);
    });
  } else {
    const berry = new T.Mesh(
      new T.ConeGeometry(0.19, 0.34, 7),
      new T.MeshLambertMaterial({ color: '#de4d57', flatShading: true })
    );
    berry.rotation.x = Math.PI;
    berry.position.y = 0.19;
    berry.castShadow = true;
    g.add(berry);

    const cap = new T.Mesh(
      new T.CylinderGeometry(0.16, 0.04, 0.06, 6),
      new T.MeshLambertMaterial({ color: '#61a65b', flatShading: true })
    );
    cap.position.y = 0.35;
    g.add(cap);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const spec = new T.Mesh(
        new T.BoxGeometry(0.025, 0.025, 0.025),
        new T.MeshLambertMaterial({ color: '#f7de94', flatShading: true })
      );
      spec.position.set(Math.cos(a) * 0.13, 0.21 + (i % 2) * 0.05, Math.sin(a) * 0.13);
      g.add(spec);
    }
  }
  g.userData.spawnAt = performance.now();
  g.userData.x = tr.x;
  g.userData.z = tr.z;
  g.userData.kind = tr.kind;
  return g;
}

function buildSpotMesh(sp) {
  const g = new T.Group();
  g.position.set(sp.x, 0.19, sp.z);
  const colors = ['#886240', '#735135', '#7f5b3b'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + (sp.id % 5) * 0.5;
    const m = new T.Mesh(
      new T.DodecahedronGeometry(sp.r * (0.28 + (i % 2) * 0.08), 0),
      new T.MeshLambertMaterial({ color: colors[i % 3], flatShading: true })
    );
    m.scale.set(1.2, 0.35, 1.0);
    m.position.set(Math.cos(a) * sp.r * 0.42, 0.02, Math.sin(a) * sp.r * 0.42);
    m.rotation.y = a;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

function spawnSparkles(x, y, z, colorHex, count = 8) {
  if (!sparkleGroup) return;
  const now = performance.now();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + Math.random() * 0.4;
    const sp = new T.Mesh(
      new T.OctahedronGeometry(0.065, 0),
      new T.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
    );
    sp.position.set(x, y, z);
    sparkleGroup.add(sp);
    sparkles.push({
      mesh: sp,
      vx: Math.cos(a) * (0.8 + Math.random() * 0.8),
      vy: 1.4 + Math.random() * 1.1,
      vz: Math.sin(a) * (0.8 + Math.random() * 0.8),
      born: now,
      life: 620
    });
  }
}

export function triggerCleanEffect() {
  for (const [cx, cz] of [[-2.8, 1.4], [0, 0.5], [2.6, 1.8], [-1.2, -1.6]]) {
    spawnSparkles(cx, 0.35, cz, '#9be8b8', 6);
  }
}

function clearDynamicEffects() {
  treatMeshes.forEach((m) => {
    treatGroup?.remove(m);
    disposeObject3D(m, { force: true });
  });
  treatMeshes.clear();

  spotMeshes.forEach((m) => {
    spotGroup?.remove(m);
    disposeObject3D(m, { force: true });
  });
  spotMeshes.clear();

  while (sparkles.length) {
    const p = sparkles.pop();
    sparkleGroup?.remove(p.mesh);
    disposeObject3D(p.mesh, { force: true });
  }
}

function updateSparkles(dt, now) {
  const stepDt = Math.min(0.08, Math.max(0.001, dt || 0.016));
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const p = sparkles[i];
    const age = now - p.born;
    const k = age / p.life;
    if (k >= 1) {
      sparkleGroup.remove(p.mesh);
      disposeObject3D(p.mesh, { force: true });
      sparkles.splice(i, 1);
      continue;
    }
    p.mesh.position.x += p.vx * stepDt;
    p.mesh.position.y += p.vy * stepDt;
    p.mesh.position.z += p.vz * stepDt;
    p.vy -= 2.4 * stepDt;
    p.mesh.rotation.y += 6.2 * stepDt;
    p.mesh.scale.setScalar(1 - k * 0.75);
    p.mesh.material.opacity = 1 - k;
  }
}

export function syncTreats() {
  if (!treatGroup || !state) return;
  const ids = new Set(state.treats.map((tr) => tr.id));
  treatMeshes.forEach((m, id) => {
    if (!ids.has(id)) {
      spawnSparkles(m.userData.x, 0.35, m.userData.z, m.userData.kind === 'berry' ? '#f0a8ba' : '#edc27c', 7);
      treatGroup.remove(m);
      disposeObject3D(m, { force: true });
      treatMeshes.delete(id);
    }
  });
  const now = performance.now();
  for (const tr of state.treats) {
    let m = treatMeshes.get(tr.id);
    if (!m) {
      m = buildTreatMesh(tr);
      treatGroup.add(m);
      treatMeshes.set(tr.id, m);
    }
    const age = Math.min(1, (now - m.userData.spawnAt) / 360);
    const bounce = age < 1 ? 1 + Math.sin(age * Math.PI) * 0.35 : 1;
    m.scale.setScalar(bounce);
    m.position.y = 0.2 + (1 - age) * 0.45;
  }
}

export function syncSoiledSpots() {
  if (!spotGroup || !state) return;
  const ids = new Set(state.soiledSpots.map((s) => s.id));
  spotMeshes.forEach((m, id) => {
    if (!ids.has(id)) {
      spotGroup.remove(m);
      disposeObject3D(m, { force: true });
      spotMeshes.delete(id);
    }
  });
  for (const sp of state.soiledSpots) {
    if (!spotMeshes.has(sp.id)) {
      const m = buildSpotMesh(sp);
      spotGroup.add(m);
      spotMeshes.set(sp.id, m);
    }
  }
}

export function syncAnimals() {
  if (!state || !scene) return;
  const ids = new Set(state.residents.map((h) => h.id));
  visuals.forEach((_, id) => {
    if (!ids.has(id)) releaseHamsterVisual(id);
  });

  for (const h of state.residents) {
    let v = visuals.get(h.id);
    if (!v || v.coat !== h.coat) {
      if (v) releaseHamsterVisual(h.id);
      v = acquireHamsterVisual(h);
    }

    const a = h.anim;
    const walk =
      h.phase === 'travel' ||
      (h.action === 'wheel' && h.phase === 'active') ||
      (h.action === 'tunnel' && h.phase === 'active');
    const rest = h.action === 'sleep' && h.phase === 'active';
    const snack = h.phase === 'active' && ['eat', 'drink', 'groom', 'treat'].includes(h.action);
    const running = h.action === 'wheel' && h.phase === 'active';
    const inTunnel = h.action === 'tunnel' && h.phase === 'active';

    const size = 0.54 + 0.46 * clamp(ageOf(state, h) / 4, 0, 1);
    const scale = size * (0.98 + (h.id % 4) * 0.017) * (inTunnel ? 0.88 : 1);

    let y = rest ? 0.36 : 0.18;
    let rx = 0;
    if (running) y = 0.83;
    if (h.action === 'slide' && h.phase === 'active') {
      const prog = h.progress / 6.4;
      const p = slidePath(prog);
      y += p.y;
      rx = prog < 0.4 ? -0.38 : prog > 0.6 && prog < 0.97 ? 0.33 : 0;
    } else if (inTunnel) {
      const p = tunnelPath(h.progress / 5.2, h.tunnelDir < 0);
      y = p.y;
      rx = p.pitch;
    }

    v.root.position.set(h.x, y, h.z);
    v.root.rotation.y = h.ang;
    v.root.scale.setScalar(scale);

    const strideFreq = running ? 12 : h.action === 'treat' && h.phase === 'travel' ? 10 : 7;
    v.body.position.y =
      (walk ? Math.abs(Math.sin(a * strideFreq)) * 0.075 : Math.sin(a * 2 + h.id) * 0.019) -
      (rest ? 0.14 : 0);
    v.body.rotation.set(
      rx + (rest ? 0.18 : snack ? Math.sin(a * (h.action === 'treat' ? 11 : 7)) * 0.055 : 0),
      0,
      walk ? Math.sin(a * strideFreq) * 0.052 : 0
    );
    v.head.rotation.set(
      snack
        ? 0.2 + Math.sin(a * (h.action === 'treat' ? 11 : 7)) * 0.105
        : rest
          ? 0.3
          : Math.sin(a * 1.9) * 0.032,
      h.phase !== 'travel' && !running ? Math.sin(a * (rest ? 0.4 : 0.88) + h.id) * 0.12 : 0,
      rest ? 0.16 : 0
    );

    const blinkTime = (a + h.id * 0.93) % (3.84 + (h.id % 5) * 0.27);
    v.eyes.scale.y = rest ? 0.095 : blinkTime < 0.15 ? Math.max(0.1, Math.abs(1 - (2 * blinkTime) / 0.15)) : 1;
    v.paws.forEach((paw, i) => {
      paw.position.z = walk ? Math.sin(a * strideFreq + i * Math.PI) * 0.126 : 0;
      paw.position.y = walk ? Math.max(0, Math.cos(a * strideFreq + i * Math.PI)) * 0.07 : 0;
    });
    v.shadow.position.set(h.x, 0.202, h.z);
    v.shadow.scale.set(0.59 * scale, 0.8 * scale, 1);
    v.shadow.rotation.z = -h.ang;
    v.shadow.visible = y < 0.4 && !inTunnel;
  }

  const selectedHam = state.residents.find((h) => h.id === selected);
  houseShell.visible = !(selectedHam && selectedHam.action === 'sleep' && selectedHam.phase === 'active');
  focusRing.visible = !!selectedHam;
  if (selectedHam && visuals.has(selectedHam.id)) {
    focusRing.position.set(selectedHam.x, visuals.get(selectedHam.id).root.position.y + 0.019, selectedHam.z);
    focusRing.scale.setScalar(ageOf(state, selectedHam) < 2 ? 0.68 : 1);
  }
}

export function updateProjection(dt = 1) {
  if (!camera || !state) return;
  const a = state.residents.find((h) => h.id === (selected || (director ? directorId : 0)));
  const v = a && visuals.get(a.id);
  const ease = 1 - Math.exp(-dt * (a ? 4.6 : 5.7));
  view.cx = mix(view.cx, a ? a.x : 0, ease);
  view.cy = mix(view.cy, v ? v.root.position.y + 0.64 : 1.23, ease);
  view.cz = mix(view.cz, a ? a.z : 0, ease);
  view.zoom = mix(view.zoom, view.targetZoom, ease);

  const sy = Math.sin(view.yaw);
  const cy = Math.cos(view.yaw);
  const sp = Math.sin(view.pitch);
  const cp = Math.cos(view.pitch);
  const aspect = viewW / Math.max(1, viewH);

  const spanX = Math.abs(cy) * 14.95 + Math.abs(sy) * 8.97;
  const spanZ = Math.abs(sy) * 14.95 + Math.abs(cy) * 8.97;
  const fullH = Math.max((spanX * 1.112) / aspect, spanZ * sp + 3.87 * cp + 1.08);
  frameHeight = fullH / view.zoom;

  camera.left = (-frameHeight * aspect) / 2;
  camera.right = -camera.left;
  camera.top = frameHeight / 2;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  camera.position.set(view.cx + sy * cp * 37, view.cy + sp * 37, view.cz + cy * cp * 37);
  camera.lookAt(view.cx, view.cy, view.cz);
  camera.updateMatrixWorld();

  const needle = $('needle');
  if (needle) needle.style.transform = 'rotate(' + (-view.yaw * 180) / Math.PI + 'deg)';
  const tracking = $('tracking');
  if (v && tracking) {
    const pos = new T.Vector3(0, a.action === 'sleep' && a.phase === 'active' ? 1.22 : 1.42, 0.14)
      .applyMatrix4(v.root.matrixWorld)
      .project(camera);
    tracking.style.left = (pos.x + 1) * 50 + '%';
    tracking.style.top = (-pos.y + 1) * 50 + '%';
  }
}

export function resize() {
  if (!sceneEl || !renderer || !camera) return;
  if (!sceneEl.clientWidth || !sceneEl.clientHeight) return;
  viewW = sceneEl.clientWidth;
  viewH = sceneEl.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(viewW, viewH, false);
  // Update projection without advancing director timer.
  updateProjection(1);
}

function direct(dt) {
  if (!director || state.paused) return;
  directorElapsed += dt;
  if (directorElapsed >= 14) {
    directorElapsed = 0;
    directorShot++;
    const pool = state.residents.filter(
      (h) => h.phase === 'active' && ['wheel', 'slide', 'social', 'eat', 'tunnel', 'treat'].includes(h.action)
    );
    directorId = directorShot % 2 === 1 && pool.length ? pick(pool).id : 0;
  }
  const easing = 1 - Math.exp(-dt * 0.23);
  view.yaw = mix(view.yaw, 0.42 + 0.24 * Math.sin((directorElapsed + 14 * directorShot) * 0.044), easing);
  view.pitch = mix(view.pitch, directorId ? 0.44 : 0.49, easing);
  view.targetZoom = directorId ? 1.72 : 1.02;
}

export function alignCamera(dt) {
  direct(dt);
  updateProjection(dt);
}

export function updateLight() {
  if (!state || !hemi || !sun) return;
  const theme = HABITAT_THEMES[state.habitatTheme] || HABITAT_THEMES.sunflower;
  const h = clockAt(state.t).hour;
  const alt = Math.sin(((h - 6) / 24) * TAU);
  const day = clamp(alt * 2.2 + 0.2, 0, 1);
  const twilight = (1 - Math.min(1, Math.abs(alt) * 2.6)) * 0.75;

  hemi.intensity = mix(0.74, 1.41, day);
  hemi.color.set('#b8cbed').lerp(new T.Color('#f4f4e8'), day);
  hemi.groundColor.set('#64677e').lerp(new T.Color('#b6ab99'), day);

  sun.intensity = mix(0.83, 2.42, day);
  sun.color.set('#a7bff1').lerp(new T.Color(theme.sunTint), day).lerp(new T.Color('#efb181'), twilight);
  sun.position.x = -5.5 + Math.sin(((h - 12) / 24) * TAU) * 2.2;
  sun.position.y = 12 + day * 3;
  rimLight.color.set(theme.rimTint);
  rimLight.intensity = mix(0.86, 0.81, day);
  nestLight.intensity = (1 - day) * theme.nestMult;
  for (const l of lanterns) l.intensity = (1 - day) * 6.2;

  const isAmbientTheme = theme.id === 'sakura' || theme.id === 'winter';
  motes.material.uniforms.alpha.value = isAmbientTheme ? Math.max(0.45, 1 - day) : 1 - day;
  motes.visible = isAmbientTheme || day < 0.94;
  ground.material.uniforms.day.value = day;
  windowGlow.color.set(day > 0.45 ? '#e1bd83' : '#ffb355');
  nightLamps.color.set(day > 0.45 ? '#ead8ac' : '#ffbf70');

  foodPile.scale.setScalar(0.65 + 0.35 * Math.sqrt(state.food / 100));
  foodPile.position.y = 0.345 + (0.26 * state.food) / 100;
  foodPile.visible = state.food > 0.01;
  waterFill.scale.y = Math.max(0.001, state.water / 100);
  waterFill.visible = state.water > 0.01;
}

function updateIndicators() {
  if (!state || !camera) return;
  const wanted = new Set();
  for (const h of state.residents) {
    const v = visuals.get(h.id);
    if (!v || h.id === selected) continue;
    const hovered = h.id === hoverId;
    const kind = hovered ? 'name' : h.action;
    const resting = h.action === 'sleep' && h.phase === 'active';
    if (!hovered) {
      if (
        selected ||
        directorId ||
        h.phase !== 'active' ||
        !['eat', 'sleep', 'social', 'drink', 'treat', 'tunnel'].includes(kind)
      ) {
        continue;
      }
      if (kind === 'social' && h.id > h.partner) continue;
      if (
        resting &&
        state.residents.some((o) => o.id < h.id && o.action === 'sleep' && o.phase === 'active')
      ) {
        continue;
      }
      if (!resting && kind !== 'treat' && (state.t + h.id * 3.49) % 12 > 5) continue;
    }

    let el = effects.get(h.id);
    if (!el) {
      el = document.createElement('span');
      $('indicators').append(el);
      effects.set(h.id, el);
    }
    wanted.add(h.id);
    if (el.dataset.kind !== kind) {
      el.dataset.kind = kind;
      el.className = 'effect ' + kind;
      el.innerHTML = hovered
        ? escapeText(h.name)
        : kind === 'sleep'
          ? '<span>z<sup>z</sup></span>'
          : icon(
              kind === 'social'
                ? 'heart'
                : kind === 'eat'
                  ? 'wheat'
                  : kind === 'treat'
                    ? 'sparkle'
                    : kind === 'tunnel'
                      ? 'tunnel'
                      : 'drop'
            );
    }
    const pos = v.root.position.clone();
    pos.y += v.root.scale.y * 1.38 + Math.sin(h.anim * 1.8) * 0.045;
    pos.x += Math.sin(h.ang) * 0.17;
    pos.z += Math.cos(h.ang) * 0.17;
    if (resting && houseShell.visible) {
      pos.set(housePos.x + 0.46, 3.35, housePos.z + 0.74);
    }
    pos.project(camera);
    el.style.left = (pos.x + 1) * 50 + '%';
    el.style.top = (1 - pos.y) * 50 + '%';
  }
  effects.forEach((e, id) => {
    if (!wanted.has(id)) {
      e.remove();
      effects.delete(id);
    }
  });
}

export function setDropMode(mode) {
  dropMode = mode;
  if (sceneEl) sceneEl.classList.toggle('drop-mode', !!mode);
  const hint = $('dropHint');
  const hintText = $('dropHintText');
  if (hint && hintText) {
    hint.hidden = !mode;
    if (mode) hintText.textContent = t(mode === 'berry' ? 'cam.dropHintBerry' : 'cam.dropHintSeed');
  }
  if (renderer?.domElement) {
    renderer.domElement.style.cursor = mode ? 'crosshair' : 'grab';
  }
  if (callbacks.onDropModeChange) callbacks.onDropModeChange(mode);
}

export function getDropMode() {
  return dropMode;
}

export function toggleDirector(on) {
  director = on;
  directorElapsed = 0;
  directorId = 0;
  directorShot = 0;
  const dirBtn = $('director');
  if (dirBtn) {
    dirBtn.classList.toggle('active-icon', on);
    dirBtn.setAttribute('aria-pressed', String(on));
  }
  updateCameraLabels();
  if (on && selected) selectHam(null, true);
  if (!on) view.targetZoom = selected ? 2.12 : 1;
}

export function updateCameraLabels() {
  const camid = $('camid');
  const camfootText = $('camfootText');
  if (camid) {
    camid.textContent = selected
      ? t('cam.follow')
      : director
        ? t('cam.directorCam')
        : t('cam.enclosure');
  }
  if (camfootText) {
    camfootText.textContent = t(director ? 'cam.footDirector' : 'cam.foot');
  }
}

export function updateCanvasAria(label) {
  if (renderer?.domElement) {
    renderer.domElement.setAttribute('aria-label', label);
  }
}

export function selectHam(id, keepDirector = false) {
  if (director && !keepDirector) toggleDirector(false);
  selected = id;
  hoverId = null;
  view.targetZoom = id ? 2.12 : 1;
  const h = state?.residents.find((a) => a.id === id);

  $('detail').hidden = !h;
  $('roster').hidden = !!h;
  $('back').hidden = !h;
  $('residentcount').hidden = !!h;

  const rosterTitle = $('rosterTitle');
  if (rosterTitle) {
    rosterTitle.innerHTML = icon(h ? 'track' : 'paw') + '<h2>' + escapeText(t(h ? 'panel.profile' : 'panel.residents')) + '</h2>';
  }
  const tracking = $('tracking');
  if (tracking) {
    tracking.hidden = !h;
    if (h) tracking.firstElementChild.textContent = h.name;
  }
  updateCameraLabels();
  if (callbacks.onSelectChange) callbacks.onSelectChange(selected);
}

export function resetCamera() {
  selectHam(null);
  view.yaw = 0.415;
  view.pitch = 0.475;
  view.targetZoom = 1;
}

const pointers = new Map();
let drag = null;
let pinchStart = null;
let wasPinch = false;

export function clearPointerState() {
  pointers.clear();
  drag = null;
  pinchStart = null;
  wasPinch = false;
  hoverId = null;
  if (renderer?.domElement) {
    renderer.domElement.style.cursor = dropMode ? 'crosshair' : 'grab';
  }
}

function hitAt(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  const point = new T.Vector2(((x - r.left) / r.width) * 2 - 1, (-(y - r.top) / r.height) * 2 + 1);
  const ray = new T.Raycaster();
  ray.setFromCamera(point, camera);
  const targets = [];
  for (const v of visuals.values()) targets.push(v.root);
  const hits = ray.intersectObjects(targets, true);
  let coverDistance = Infinity;
  if (houseShell.visible) {
    const cover = ray.intersectObject(houseShell, true);
    if (cover.length) coverDistance = cover[0].distance;
  }
  if (hits.length) return hits[0].distance < coverDistance ? hits[0].object.userData.hamId : null;

  let best = null;
  let bestDist = Infinity;
  for (const h of state.residents) {
    const v = visuals.get(h.id);
    if (!v) continue;
    const pos = v.root.position.clone();
    pos.y += v.root.scale.y * 0.65;
    if (ray.ray.origin.distanceTo(pos) > coverDistance) continue;
    pos.project(camera);
    const d = Math.hypot(((pos.x - point.x) * r.width) / 2, ((pos.y - point.y) * r.height) / 2);
    if (d < 12 && d < bestDist) {
      bestDist = d;
      best = h.id;
    }
  }
  return best;
}

function hitFloor(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  const point = new T.Vector2(((x - r.left) / r.width) * 2 - 1, (-(y - r.top) / r.height) * 2 + 1);
  const ray = new T.Raycaster();
  ray.setFromCamera(point, camera);
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.18);
  const hit = new T.Vector3();
  if (!ray.ray.intersectPlane(plane, hit)) return null;
  if (Math.abs(hit.x) > 6.5 || Math.abs(hit.z) > 3.55) return null;
  return { x: hit.x, z: hit.z };
}

function setupCameraControls() {
  if (pointerAbort) pointerAbort.abort();
  pointerAbort = new AbortController();
  const sig = pointerAbort.signal;
  const el = renderer.domElement;

  el.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        wasPinch = false;
        drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, moved: false };
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStart = { d: Math.hypot(a.x - b.x, a.y - b.y), z: view.targetZoom };
        wasPinch = true;
      }
    },
    { signal: sig }
  );
  el.addEventListener(
    'pointermove',
    (e) => {
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === 'mouse' && !dropMode) {
          hoverId = hitAt(e.clientX, e.clientY);
          el.style.cursor = hoverId ? 'pointer' : 'grab';
        }
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinchStart) {
        if (director) toggleDirector(false);
        const [a, b] = [...pointers.values()];
        view.targetZoom = clamp(
          (pinchStart.z * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(1, pinchStart.d),
          0.68,
          3.9
        );
        return;
      }
      if (!drag || wasPinch) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 3) drag.moved = true;
      if (drag.moved) {
        hoverId = null;
        if (director) toggleDirector(false);
        view.yaw = drag.yaw - dx * 0.007;
        view.pitch = clamp(drag.pitch + dy * 0.005, 0.24, 1.21);
        el.style.cursor = 'grabbing';
      }
    },
    { signal: sig }
  );
  el.addEventListener(
    'pointerup',
    (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (!drag?.moved && !wasPinch) {
        if (dropMode) {
          const floorPt = hitFloor(e.clientX, e.clientY);
          if (floorPt && callbacks.onDropTreatAt) {
            callbacks.onDropTreatAt(dropMode, floorPt.x, floorPt.z);
          }
        } else {
          const id = hitAt(e.clientX, e.clientY);
          if (id) selectHam(id);
          else if (selected) selectHam(null);
        }
      }
      if (!pointers.size) {
        drag = null;
        pinchStart = null;
        el.style.cursor = dropMode ? 'crosshair' : 'grab';
      }
    },
    { signal: sig }
  );
  el.addEventListener(
    'pointercancel',
    (e) => {
      pointers.delete(e.pointerId);
      drag = null;
      pinchStart = null;
    },
    { signal: sig }
  );
  el.addEventListener(
    'pointerleave',
    () => {
      hoverId = null;
    },
    { signal: sig }
  );
  el.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (director) toggleDirector(false);
      view.targetZoom = clamp(view.targetZoom * Math.exp(-clamp(e.deltaY, -300, 300) * 0.00135), 0.68, 3.9);
    },
    { passive: false, signal: sig }
  );
}

export function initWorld({ threeModule, containerEl, initialStateRef, hooks = {} }) {
  T = threeModule;
  sceneEl = containerEl;
  state = initialStateRef;
  callbacks = hooks;

  renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
    preserveDrawingBuffer: false
  });
  renderer.setClearColor('#273238');
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute('aria-label', t('canvas.aria'));
  renderer.domElement.tabIndex = 0;
  sceneEl.prepend(renderer.domElement);

  scene = new T.Scene();
  camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 160);
  world = group(scene);

  hemi = new T.HemisphereLight(0xfff1db, 0x9c9c92, 1.65);
  scene.add(hemi);
  sun = new T.DirectionalLight(0xffe8bf, 2.03);
  sun.position.set(-6, 15, 9);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    top: 10,
    bottom: -10,
    near: 0.2,
    far: 46
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.00022;
  sun.shadow.radius = 2;
  scene.add(sun);

  rimLight = new T.DirectionalLight(0xccece1, 0.92);
  rimLight.position.set(7, 8, -9);
  scene.add(rimLight);

  nestLight = new T.PointLight(0xffb668, 0, 8, 1.3);
  nestLight.position.set(housePos.x - 1.18, 1.66, housePos.z + 1.72);
  scene.add(nestLight);

  buildGround();
  buildTray(world);
  buildHouse(world);
  buildBottle(world);
  buildBowl(world);
  buildSlide(world);
  batch(world);
  groundDetails();
  makeMotes();

  themeWorld = group(scene);
  applyHabitatTheme(state.habitatTheme);

  wheelMount = group(scene, wheelPos.x, 0, wheelPos.z);
  applyWheelTheme(state.wheelTheme);

  treatGroup = group(scene);
  spotGroup = group(scene);
  sparkleGroup = group(scene);
  syncTunnel(state.tunnelInstalled);
  syncTreats();
  syncSoiledSpots();

  focusRing = new T.Mesh(
    new T.RingGeometry(0.87, 0.907, 48),
    new T.MeshBasicMaterial({
      color: 0xbef793,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    })
  );
  focusRing.rotation.x = -Math.PI / 2;
  scene.add(focusRing);

  initPortraits();
  setupCameraControls();
  resize();

  if (!resizeBound) {
    window.addEventListener('resize', resize);
    resizeBound = true;
  }
  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(sceneEl);

  renderer.shadowMap.needsUpdate = true;
  updateLight();
  syncAnimals();
  alignCamera(1);
  renderer.render(scene, camera);

  const loading = $('loading');
  if (loading) loading.hidden = true;
}

export function renderFrame(dt, now, shadowRefresh) {
  if (!renderer || !scene || !camera) return;
  syncAnimals();
  syncTreats();
  syncSoiledSpots();
  updateSparkles(dt, now);
  if (wheel) wheel.rotation.z = wheelAngle;
  alignCamera(dt);
  motes.material.uniforms.t.value = state.t;
  motes.material.uniforms.radius.value = clamp((viewH / frameHeight) * 0.23 * renderer.getPixelRatio(), 5, 32);
  updateIndicators();
  if (shadowRefresh || drag) {
    renderer.shadowMap.needsUpdate = true;
  }
  renderer.render(scene, camera);
}

export function stepWheelPhysics(dt) {
  if (!state) return;
  const hasRunner = state.residents.some((h) => h.action === 'wheel' && h.phase === 'active');
  wheelVelocity = mix(wheelVelocity, hasRunner ? 1.72 : 0, 1 - Math.exp(-dt * (hasRunner ? 2 : 0.8)));
  wheelAngle = (wheelAngle - wheelVelocity * dt) % TAU;
}

export function syncAfterSnapshot(newState) {
  state = newState;
  clearDynamicEffects();
  for (const id of [...visuals.keys()]) {
    releaseHamsterVisual(id, { forceDispose: true });
  }
  flushHamsterPool();
  selectHam(null);
  applyHabitatTheme(state.habitatTheme);
  applyWheelTheme(state.wheelTheme);
  syncTunnel(state.tunnelInstalled);
  syncTreats();
  syncSoiledSpots();
  syncAnimals();
  updateLight();
  renderer.shadowMap.needsUpdate = true;
}

export function captureHabitatPhoto() {
  if (!renderer || !scene || !camera || !state) return null;
  renderer.render(scene, camera);
  const src = renderer.domElement;
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(src, 0, 0);

  const pad = Math.round(out.width * 0.02);
  const c = clockAt(state.t);
  const label = `BURROW · DAY ${String(c.day).padStart(2, '0')} · ${c.time}`;
  ctx.font = `600 ${Math.max(14, Math.round(out.height * 0.03))}px monospace`;
  const textW = ctx.measureText(label).width + 24;
  ctx.fillStyle = 'rgba(17, 21, 22, 0.78)';
  ctx.beginPath();
  ctx.roundRect(pad, out.height - pad - 34, textW, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#b5ec91';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, pad + 12, out.height - pad - 20);
  return out;
}

export function getPortraits() {
  return portraits;
}

export function getSelectedId() {
  return selected;
}

export function isDirectorOn() {
  return director;
}

export function isDragging() {
  return !!drag;
}

export function getMemoryStats() {
  const poolSize = [...hamsterPool.values()].reduce((sum, arr) => sum + arr.length, 0);
  return {
    ...memStats,
    activeVisuals: visuals.size,
    pooledVisuals: poolSize,
    treatMeshes: treatMeshes.size,
    spotMeshes: spotMeshes.size,
    pixelRatio: renderer ? renderer.getPixelRatio() : 1,
    canvasWidth: renderer ? renderer.domElement.width : 0,
    canvasHeight: renderer ? renderer.domElement.height : 0,
    webglGeometries: renderer ? renderer.info.memory.geometries : 0,
    webglTextures: renderer ? renderer.info.memory.textures : 0,
    webglPrograms: renderer ? renderer.info.programs?.length || 0 : 0
  };
}

export function disposeWorld() {
  if (pointerAbort) {
    pointerAbort.abort();
    pointerAbort = null;
  }
  clearPointerState();
  if (resizeBound) {
    window.removeEventListener('resize', resize);
    resizeBound = false;
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  clearDynamicEffects();
  for (const id of [...visuals.keys()]) releaseHamsterVisual(id, { forceDispose: true });
  flushHamsterPool();
  for (const tpl of hamTemplates.values()) disposeObject3D(tpl, { force: true });
  hamTemplates.clear();
  for (const g of geos.values()) g.dispose();
  geos.clear();
  sharedGeos.clear();
  for (const m of materials.values()) {
    if (m.map) m.map.dispose();
    m.dispose();
  }
  materials.clear();
  sharedMats.clear();
  if (scene) disposeObject3D(scene, { force: true });
  if (renderer) renderer.dispose();
}
