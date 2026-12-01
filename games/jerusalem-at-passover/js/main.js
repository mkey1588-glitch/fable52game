// Jerusalem at Passover: viewer entry point. Loads the asset directory progressively,
// wires the modules together and runs the render loop.
import * as THREE from 'three';
import { acceleratedRaycast } from 'three-mesh-bvh';
import { Atmosphere, ShadowRig, T_MAX, T_MIN } from './atmosphere.js';
import { Collider } from './collision.js';
import { SkyCover } from './cover.js';
import { Effects } from './effects.js';
import { Heightmap } from './heightmap.js';
import { InstanceField } from './instances.js';
import { Assets, LoadingScreen, resolveAssets } from './loader.js';
import { Minimap } from './minimap.js';
import { Navigation } from './nav.js';
import { Overlays } from './overlays.js';
import { Places } from './places.js';
import { settings } from './settings.js';
import { buildSkirt } from './skirt.js';
import { readHash, writeHash } from './state.js';
import { CLASS, MARK, SurfaceMap, isFloorMaterial, isLandMaterial } from './surface.js';
import { Tour } from './tour.js';
import { UI } from './ui.js';
import { $, clamp, isTouch, lerp, smoothstep, throttle, toast } from './util.js';
import { waterUniforms } from './water.js';
import { World, layerTitle, planLayers } from './world.js';

THREE.Mesh.prototype.raycast = acceleratedRaycast;

const CITY_LIKE = /city|hous|quarter|district|suburb|village|residential|urban|dwelling|street/i;
const DEFAULT_EXTENT = [-1200, -1600, 1800, 1200];
const MOVE_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'PageUp', 'PageDown', 'ShiftLeft', 'ShiftRight', 'Space', 'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract']);
// chrome that labels in the view must not be drawn under
const COVERING = ['#topbar', '#drawer', '#infocard', '#tourcard', '#timebar', '#minimap', '#hud', '#hint', '#notice'];

/** Terrain first, then monuments, then the houses; layers that start switched off come last. */
function loadOrder(layers) {
  const rank = (l) => (l.name === 'terrain' ? 0 : l.visible === false ? 3 : CITY_LIKE.test(l.name) ? 2 : 1);
  return layers.map((l, i) => ({ l, i })).sort((a, b) => rank(a.l) - rank(b.l) || a.i - b.i).map((e) => e.l);
}

async function start() {
  // tell the page's watchdog (index.html) that the viewer's code has arrived and is running
  const boot = window.__jfwBoot;
  if (boot) {
    boot.started = true;
    clearTimeout(boot.timer);
    if (boot.failed) { $('#load-error').hidden = true; $('#load-error').replaceChildren(); }
  }
  const loading = new LoadingScreen();
  const canvas = $('#view');
  const debug = new URLSearchParams(window.location.search).has('debug');

  // ---------------------------------------------------------------- manifest and renderer
  let resolved;
  try {
    resolved = await resolveAssets();
  } catch (err) {
    loading.fatal('The model data could not be found.', `No manifest.json could be read (${err.message}).`);
    return;
  }
  const { base, manifest } = resolved;
  const assets = new Assets(base, manifest);
  const isFixture = Boolean(manifest.fixture) || base === 'assets-fixture';

  let renderer;
  try {
    // (at the Low setting, which a phone starts at, the picture is drawn without multisampling:
    // with millions of small triangles it is a good part of the cost there)
    renderer = new THREE.WebGLRenderer({ canvas, antialias: settings.get('quality') !== 'low', powerPreference: 'high-performance' });
  } catch (err) {
    loading.fatal('This device cannot show the 3D view.', 'WebGL 2 is needed and does not seem to be available in this browser.');
    return;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Khronos PBR Neutral: the curve the model's materials were authored and previewed under
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 2, 14000);

  // ---------------------------------------------------------------- small data files
  loading.setStage('Reading the site data');
  const problems = [];
  const optionalJson = async (file, quiet = false) => {
    if (!file) return null;
    try { return await assets.json(file); } catch (err) { if (!quiet) problems.push(`${file}: ${err.message}`); return null; }
  };
  // the manifest's layers with their display keys settled (starting visibility, variant groups, order)
  const layerPlan = planLayers(manifest.layers);
  const layers = loadOrder(layerPlan.filter((l) => l.file));
  const hmMeta = manifest.heightmap;
  const fileName = (v) => (typeof v === 'string' ? v : null);
  const [sizes, lighting, sitesJson, timelineJson, effectsJson, overlaysJson, anachronisms] = await Promise.all([
    assets.sizes([...layers.map((l) => l.file), hmMeta && hmMeta.file, manifest.instances].filter(Boolean)),
    optionalJson(manifest.lighting), optionalJson(manifest.sites), optionalJson(manifest.timeline),
    // effects and overlays: a file the manifest names, or a list written into the manifest itself
    Array.isArray(manifest.effects) ? manifest.effects : optionalJson(fileName(manifest.effects)),
    Array.isArray(manifest.overlays) ? manifest.overlays : optionalJson(fileName(manifest.overlays)),
    // the list of anachronisms: inside the manifest, a file it names, or a bare
    // anachronisms.json beside it
    Array.isArray(manifest.anachronisms) ? manifest.anachronisms
      : manifest.anachronisms === undefined ? optionalJson('anachronisms.json', true)
        : optionalJson(typeof manifest.anachronisms === 'string' ? manifest.anachronisms : null),
  ]);

  loading.add('heightmap', 'Ground heights', hmMeta ? sizes.get(hmMeta.file) : 0);
  // (a variant is listed under the name of its group: "Stepped street: complete ...")
  const loadName = (l) => layerTitle(l.label, l.group);
  for (const l of layers) loading.add(l.name, loadName(l), sizes.get(l.file));
  if (manifest.instances) loading.add('instances', 'Trees, tents and figures', sizes.get(manifest.instances));

  let heightmap;
  try {
    if (!hmMeta || !hmMeta.file) throw new Error('the manifest has no heightmap');
    if (hmMeta.dtype && hmMeta.dtype !== 'float32') throw new Error(`unsupported heightmap dtype ${hmMeta.dtype}`);
    heightmap = new Heightmap(await assets.bytes(hmMeta.file, (a, b) => loading.progress('heightmap', a, b)), hmMeta);
    loading.done('heightmap');
  } catch (err) {
    const extent = Array.isArray(manifest.extent) && manifest.extent.length === 4 && manifest.extent.every(Number.isFinite) ? manifest.extent : DEFAULT_EXTENT;
    heightmap = Heightmap.flat(extent, 700);
    problems.push(`Ground heights: ${err.message}. Walking will not follow the terrain.`);
    loading.fail('heightmap', `Ground heights (${err.message}). Walking will not follow the terrain.`);
  }

  // ---------------------------------------------------------------- scene objects
  const world = new World(scene, renderer);
  world.terrainGrid = heightmap.isFlat ? null : heightmap;      // the ground is drawn in tiles, coarser from afar (see lod.js)
  if (manifest.micro_detail) world.setMicroDetail(manifest.micro_detail, manifest.materials, (file) => assets.url(file)).then(() => invalidate());
  // (the ground detail goes on the ground material wherever it is used, whenever that arrives)
  if (manifest.terrain_detail) world.applyTerrainDetail(manifest.terrain_detail, (file) => assets.url(file), heightmap).then(() => invalidate());
  const surface = new SurfaceMap(heightmap);
  const collider = new Collider(heightmap);
  const atmosphere = new Atmosphere(scene, renderer, lighting);
  const shadows = new ShadowRig(atmosphere.light);
  const cover = new SkyCover(renderer, scene, heightmap);      // where the fill light is cut off: under roofs, in passages and chambers
  const instances = new InstanceField(scene);
  const nav = new Navigation({ camera, canvas, heightmap, collider, world, surface });

  // default view: from above the Mount of Olives side, looking west over the Temple
  // (the project origin is the Temple; fall back to the middle of the extent if it is elsewhere)
  const inside = heightmap.contains(0, 0, -200);
  const cx = inside ? 0 : (heightmap.x0 + heightmap.x1) / 2;
  const cy = inside ? 0 : (heightmap.y0 + heightmap.y1) / 2;
  const home = {
    target: new THREE.Vector3(cx, heightmap.height(cx, cy), -cy),
    eye: new THREE.Vector3(cx + 1250, heightmap.max + 420, -(cy - 950)),
  };

  // places the tour stops at are worth labelling before the rest
  const featured = new Set((Array.isArray(timelineJson) ? timelineJson : []).map((e) => e && e.site_id).filter(Boolean));
  const places = new Places({ sites: sitesJson, heightmap, camera, nav, featured, collider });
  // Only a data set whose geometry is tagged with the same ids as its places can say that a
  // place has no structure of its own.
  let idsShared = null;
  places.isBuilt = (id) => {
    if (idsShared === null) idsShared = [...world.featureIds].some((f) => places.byId.has(f));
    return idsShared ? world.featureIds.has(id) : null;
  };
  // A place whose structure is in a layer that is switched off gives up its label. The loaded
  // geometry says which layers carry a place's id; failing that, a place that names a phase
  // goes with the variant layer named after that phase.
  const missingLayers = new Map();      // stand-ins for variant layers that are named in the manifest but did not load
  const phaseLayer = (phase) => {
    if (!phase) return null;
    // (read from the manifest's own list, so that a variant that failed to load counts as not shown)
    const named = layerPlan.filter((l) => l.file && l.group && (l.name === phase || l.name.endsWith(`_${phase}`) || l.name.startsWith(`${phase}_`)));
    if (!named.length) return null;
    const loaded = named.map((l) => world.layers.get(l.name)).filter(Boolean);
    if (loaded.some((l) => l.visible)) return null;
    if (loaded.length) return loaded[0];
    const meta = named[0];
    if (!missingLayers.has(meta.name)) missingLayers.set(meta.name, { name: meta.name, label: meta.label, title: layerTitle(meta.label, meta.group), visible: false, missing: true });
    return missingLayers.get(meta.name);
  };
  places.hiddenLayerOf = (site) => (world.featureLayers.has(site.id) ? world.hiddenLayerOf(site.id) : phaseLayer(site.phase));
  places.partLayersOf = (site) => world.offLayersOf(site.id);
  const tour = new Tour({ scene, nav, heightmap, surface, atmosphere, timeline: timelineJson, sites: places.byId, home });
  const overlays = new Overlays({ scene, heightmap, surface, list: overlaysJson });
  places.overlayOf = (site) => overlays.get(site.id);
  overlays.adoptNames((id) => { const site = places.byId.get(id); return site && site.raw.label_short; });
  const minimap = new Minimap({ heightmap, surface, places, nav, overlays });
  const ui = new UI({ nav, atmosphere, world, instances, manifest, isFixture, layers: layerPlan, overlays });
  ui.setAbout(anachronisms, isFixture);
  let effects = null;
  nav.applyState({ mode: 'orbit', pos: [home.eye.x, -home.eye.z, home.eye.y], target: [home.target.x, -home.target.z, home.target.y] });

  // ---------------------------------------------------------------- render loop
  let dirty = true;
  let viewShift = 0;
  let resScale = 1;
  let forceContinuous = false;
  const invalidate = () => { dirty = true; };
  // perf.gap: smoothed time between drawn frames. perf.work: smoothed time spent in step().
  const perf = { gap: 16.7, work: 4, slow: 0, fast: 0, lastRender: 0, trial: null, cadenceBound: false };
  const focus = new THREE.Vector3();
  let width = 1;
  let height = 1;

  const applyPixelRatio = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.quality.pixelRatio) * resScale);
    dirty = true;
  };
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (viewShift > 0) camera.setViewOffset(width, height, 0, Math.round(viewShift * height), width, height);
    camera.updateProjectionMatrix();
    tour.setResolution(width, height);
    overlays.setResolution(width, height);
    minimap.dirty = true;
    avoidStamp = 0;
    dirty = true;
  };
  const applyQuality = () => {
    const q = settings.quality;
    shadows.setMapSize(Math.min(q.shadowMap, renderer.capabilities.maxTextureSize));
    cover.setSize(Math.min(q.coverMap, renderer.capabilities.maxTextureSize));
    world.setAnisotropy(q.anisotropy);
    resScale = 1;
    perf.trial = null;
    perf.cadenceBound = false;
    applyPixelRatio();
    instances._lastKey = '';
  };

  // Rectangles of the chrome, so that no label is drawn underneath a panel.
  let avoidStamp = 0;
  const coverNodes = COVERING.map((sel) => $(sel)).filter(Boolean);
  const refreshAvoid = (now) => {
    avoidStamp = now;
    const rects = [];
    for (const node of coverNodes) {
      if (!node.getClientRects().length) continue;
      const r = node.getBoundingClientRect();
      if (r.width && r.height) rects.push({ x0: r.left - 6, x1: r.right + 6, y0: r.top - 6, y1: r.bottom + 6 });
    }
    places.setAvoid(rects);
  };

  applyQuality();
  resize();
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);

  // A lost graphics context (a driver reset, a long sleep, a GPU asked for too much) takes
  // every buffer, texture and program with it. Putting them all back by hand leaves a black
  // or half-drawn picture when one is missed, so the page says what happened and loads again
  // where the visitor was: the link in the address bar already holds the view, the hour and
  // the stop of the tour. (Once only in quick succession: a context that will not stay is
  // not chased in a loop.)
  let contextLost = false;
  const RELOAD_KEY = 'jerusalem-final-week.context-reload';
  const reloadHere = () => {
    let recent = false;
    try {
      recent = Date.now() - Number(window.sessionStorage.getItem(RELOAD_KEY) || 0) < 25000;
      window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch { /* no storage: reload once anyway */ }
    if (recent) {
      loading.interrupt('The 3D view keeps being interrupted.', 'The graphics system of this device let go of the picture twice. Closing other tabs or choosing Low quality in Settings may help.',
        { label: 'Try again', run: () => window.location.reload() });
      return;
    }
    window.location.reload();
  };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (contextLost) return;
    contextLost = true;
    if (tour.playing) tour.setPlaying(false);
    saveHashNow();
    for (const node of [canvas, $('#ui'), $('#labels')]) node.setAttribute('inert', '');
    loading.interrupt('The 3D view was interrupted.', 'The graphics system let go of the picture. It will be brought back where you were.');
    // (a browser that does not hand the context back by itself is asked to start again)
    setTimeout(() => {
      if (contextLost) loading.interrupt('The 3D view was interrupted.', 'The graphics system let go of the picture and has not given it back.', { label: 'Reload where I was', run: () => window.location.reload() });
    }, 5000);
  });
  canvas.addEventListener('webglcontextrestored', () => { contextLost = false; reloadHere(); });
  atmosphere.on('change', invalidate);
  settings.on('quality', applyQuality);
  settings.on('change', invalidate);
  nav.on('mode', invalidate);

  let last = performance.now();
  let ambientStamp = 0;
  let labelStamp = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0.0005, (now - last) / 1000));
    last = now;
    if (document.hidden) return;
    step(now, dt);
  }

  // While the tour's caption card is up, the picture is slid upwards so its subject is not
  // hidden behind the card.
  const tourCard = $('#tourcard');
  const infoCard = $('#infocard');
  const sheetLayout = window.matchMedia('(max-width: 980px)');      // the place card lies across the foot of the screen
  const applyViewShift = (dt) => {
    // half the height the card and time bar take from the bottom of the view; nothing when
    // the card is not on screen (a panel or place card has taken its place on a small screen).
    // The same for the card of a chosen place where it is a sheet across the foot of the
    // screen: the place is framed in what is left free above it.
    let cover = null;
    if (nav.mode === 'orbit') {
      if (!infoCard.hidden && sheetLayout.matches && infoCard.getClientRects().length > 0) cover = infoCard;
      else if (tour.active && tourCard.getClientRects().length > 0) cover = tourCard;
    }
    const want = cover ? clamp((height - cover.getBoundingClientRect().top) / height / 2, 0, 0.27) : 0;
    if (Math.abs(want - viewShift) < 0.0005) return false;
    viewShift += (want - viewShift) * (1 - Math.exp(-4 * dt));
    if (Math.abs(want - viewShift) < 0.0005) viewShift = want;
    if (viewShift > 0) camera.setViewOffset(width, height, 0, Math.round(viewShift * height), width, height);
    else camera.clearViewOffset();
    return true;
  };

  /**
   * Resolution is lowered when frames come slowly, but only if lowering it helps. A display
   * capped at 30 frames a second (low-power mode, some embedded views) is slow however little
   * there is to draw; there the drop is undone and not tried again.
   */
  const watchFrameRate = (now, moving) => {
    const gap = now - perf.lastRender;
    perf.lastRender = now;
    if (!(gap > 0 && gap < 250) || !moving || perf.cadenceBound) return;   // long gaps mean a throttled tab
    perf.gap += (gap - perf.gap) * 0.08;
    if (perf.trial) {
      perf.trial.elapsed += gap;
      if (perf.trial.elapsed < 2000) return;
      if (perf.gap > perf.trial.before * 0.9) {
        resScale = perf.trial.from;
        perf.cadenceBound = true;
        applyPixelRatio();
      }
      perf.trial = null;
      perf.slow = 0;
      return;
    }
    if (perf.gap > 24) { perf.slow += gap; perf.fast = 0; } else if (perf.gap < 17.5) { perf.fast += gap; perf.slow = 0; } else { perf.slow = 0; perf.fast = 0; }
    if (perf.slow > 1500 && resScale > 0.6) {
      perf.trial = { before: perf.gap, from: resScale, elapsed: 0 };
      resScale = Math.max(0.6, resScale * 0.85);
      perf.slow = 0;
      applyPixelRatio();
    } else if (perf.fast > 6000 && resScale < 1) {
      resScale = Math.min(1, resScale * 1.1);
      perf.fast = 0;
      applyPixelRatio();
    }
  };

  let hazeRange = 300;            // metres to what the view is of, eased (see Atmosphere.setViewRange)
  let hintFrom = null;            // where the walker stood when the controls hint appeared
  let saveHashNow = () => {};     // writes the view into the address bar at once (set with the shareable state below)

  /** One simulation step and, if anything changed, one rendered frame. */
  function step(now, dt) {
    if (contextLost) return false;
    const began = performance.now();
    const shifted = applyViewShift(dt);
    const moved = nav.update(dt) || shifted;
    const lightMoving = atmosphere.update(dt);
    tour.update(dt, tour.playing && ui.dialogOpen);
    let need = dirty || moved || lightMoving || tour.animating || forceContinuous;
    // water and smoke keep moving at a low rate when nothing else is happening, and so does
    // the marker on the tour's route
    const ambient = settings.get('ambientMotion') && ((effects && effects.animated) || world.hasWater);
    if (!need && ambient && now - ambientStamp > 66) need = true;
    if (!need && tour.markerMoving && now - ambientStamp > 33) need = true;
    if (!need) { perf.lastRender = 0; return false; }
    ambientStamp = now;
    dirty = false;

    const t = now / 1000;
    waterUniforms.uTime.value = t;
    // (the lights of the nearest flames gather round what the view is of)
    if (effects && effects.update(t, camera, renderer, atmosphere, nav.flight ? nav.flight.end.target : nav.mode === 'orbit' ? nav.controls.target : camera.position)) dirty = true;
    // the haze is kept thin enough for what the view is of to stay in sight
    const reach = nav.flight ? camera.position.distanceTo(nav.flight.look || nav.flight.end.target)
      : nav.mode === 'orbit' ? camera.position.distanceTo(nav.controls.target) : nav.mode === 'fly' ? Math.max(0, nav.altitude) * 3 : 0;
    hazeRange += (Math.max(300, reach) - hazeRange) * (1 - Math.exp(-5 * dt));
    atmosphere.setViewRange(hazeRange);
    overlays.update(camera, atmosphere.nightFactor);
    // (the darkness of Friday afternoon is not the night: the day's crowd is still out in it)
    if (instances.update(camera, nav.altitude, settings.quality.instanceRange, atmosphere.cur.night)) shadows.invalidate();
    // one shadow map has to cover the whole view: under a low sun in Overview its texels
    // stretch into long teeth along the ground, so the covered area is drawn in
    let radius = nav.shadowFocus(focus);
    if (nav.mode === 'orbit') radius = Math.max(160, radius * lerp(0.45, 1, smoothstep(6, 24, atmosphere.keyElevation)));
    shadows.update(focus, radius, atmosphere.cur.keyDir);
    if (shadows.pending) dirty = true;
    // what the sky sees round the view, for the fill light under roofs (see cover.js)
    const still = nav.mode === 'orbit' && !nav.flight;
    // what is too small to see from here is not drawn (before the shadow and cover maps: they
    // are drawn with the same batches)
    world.lod.update(camera, canvas.height, settings.quality.featurePx, settings.quality.groundPx);
    cover.update(still ? nav.controls.target : camera.position, still ? camera.position.distanceTo(nav.controls.target) * 0.9 : Math.max(0, nav.altitude) * 1.6 + 90);
    renderer.render(scene, camera);

    if (moved || now - labelStamp > 400) {
      labelStamp = now;
      if (now - avoidStamp > 500) refreshAvoid(now);
      // the names of the lines that are switched on come first (leaving the first-rank places
      // alone where they can); the other place labels keep clear of them
      places.setReserved(overlays.updateLabels(camera, width, height, places.avoid, places.firstRankRects()));
      // (while some label's line of sight is still to be settled, look again in a moment)
      if (places.update(width, height, moved)) { labelStamp = 0; dirty = true; }
      ui.updateHud(camera, heightmap);
      minimap.draw(camera, true);
      if (moved) saveHash();
      // the controls hint has done its job once the visitor has moved a few steps
      if (hintFrom && nav.mode !== 'orbit' && !nav.flight && camera.position.distanceTo(hintFrom) > 4) { hintFrom = null; ui.setHint(null); }
    } else minimap.draw(camera, false);

    perf.work += (performance.now() - began - perf.work) * 0.1;
    watchFrameRate(now, moved || forceContinuous);
    return true;
  }
  requestAnimationFrame(frame);

  // ---------------------------------------------------------------- interface wiring
  const narrow = (px) => window.matchMedia(`(max-width: ${px}px)`).matches;
  const flyToSite = (site) => nav.goTo(site.position, { distance: clamp(camera.position.distanceTo(site.position) * 0.5, 180, 420) });
  const syncCollision = () => {
    collider.setMeshes(world.collidables());
    collider.setWater(world.waterMeshes());
  };
  // Where "Walk the streets" starts: in the streets just south of the Temple platform, facing
  // it. An asset set can name its own spot with an optional manifest key:
  // "walk_start": [x, y, heading_degrees] (project coordinates; the heading in degrees
  // clockwise from north).
  const walkStart = () => {
    const given = manifest.walk_start;
    const named = given && !Array.isArray(given) && typeof given === 'object' ? [given.x, given.y, given.heading_deg ?? given.heading] : given;
    const own = Array.isArray(named) && named.length >= 2 && named.slice(0, 2).every(Number.isFinite);
    const ws = own ? named : [cx - 60, cy - 400, 0];
    const at = heightmap.clampXZ(new THREE.Vector3(ws[0], 0, -ws[1]), 80);
    // a heading the data set gives is kept exactly: whoever chose the spot chose the view
    nav.setMode('walk', { at, yaw: -(Number(ws[2]) || 0) * (Math.PI / 180), keepYaw: own && Number.isFinite(ws[2]) });
  };
  /**
   * "Walk here" for a place: the visitor is set down out of doors a few metres short of it,
   * on the side they were looking from, facing it. (Standing on the spot itself, with the
   * heading left over from the view before, had them arrive with their back to the tomb.)
   */
  const walkToSite = (site, from = camera.position) => {
    // (as far off as the place is wide: a few metres from a tomb door, whatever rock it is cut
    // in, and well back from a fortress)
    const box = featureBoxes.get(site.id);
    const prefer = box && site.rawKind !== 'tomb' ? clamp(Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) * 0.3 + 4, 8, 90) : 8;
    const spot = collider.findApproach(site.position, from, prefer);
    if (spot) nav.walkFacing(spot.pos, site.position); else nav.setMode('walk', { at: site.ground });
  };
  /**
   * "Walk here" at a tour stop: the stop's own point of view brought down to the ground,
   * facing what its camera looks at, if that can be seen from there; otherwise a few metres
   * short of the subject on the camera's side. A stop without a camera goes to its place.
   */
  const standEye = new THREE.Vector3();
  const walkAtStop = () => {
    const spot = tour.walkSpot();
    if (!spot) return false;
    const view = spot.view;
    if (view) {
      const up = view.eye.y - heightmap.at(view.eye.x, view.eye.z);
      const stand = up < 70 ? collider.findStand(view.eye.x, view.eye.z, 0, { open: true }) : null;
      if (stand && Math.hypot(stand.x - view.eye.x, stand.z - view.eye.z) < 25) {
        standEye.set(stand.x, stand.y + 1.6, stand.z);
        const reach = standEye.distanceTo(view.target);
        if (collider.sightLength(standEye, view.target) > Math.min(reach - 3, Math.max(25, reach * 0.7))) { nav.walkFacing(stand, view.target); return true; }
      }
      const near = collider.findApproach(view.target, view.eye);
      if (near) { nav.walkFacing(near.pos, view.target); return true; }
    }
    if (spot.site) { walkToSite(spot.site, view ? view.eye : camera.position); return true; }
    nav.setMode('walk', { at: spot.at, yaw: spot.yaw });
    return true;
  };
  // The view the visitor is given to begin with (see the end of start()). While it has not
  // been moved, the Walk button means "walk the streets", not "stand under the pivot": the
  // pivot of the opening view is the Sanctuary, which is not a place to be put down in.
  // (a link or a reload that brings the same view back counts as that view)
  const openingView = { eye: home.eye.clone().add(new THREE.Vector3(-260, -230, -200)), target: home.target.clone() };
  const goHome = () => {
    if (nav.mode !== 'orbit') nav.setMode('orbit');
    nav.flyTo(openingView.eye.clone(), openingView.target.clone());
  };
  for (const id of ['#brand-home', '#hud-home']) { const node = $(id); if (node) node.addEventListener('click', goHome); }
  $('#compass').addEventListener('click', () => nav.faceNorth());
  const viewUntouched = () => {
    if (nav.mode !== 'orbit') return false;
    if (nav.flight) return nav.flight.end.eye.distanceTo(openingView.eye) < 1 && nav.flight.end.target.distanceTo(openingView.target) < 1;
    // (the view the page holds before the opening card is answered counts too)
    return (camera.position.distanceTo(openingView.eye) < 1 || camera.position.distanceTo(home.eye) < 1) && nav.controls.target.distanceTo(openingView.target) < 1;
  };
  /**
   * The Walk button (and its key). At a tour stop it goes to the stop's place. From the
   * untouched opening view it starts where "Walk the streets" does. From anywhere else it sets
   * the visitor down out of doors, on the open ground or paving nearest to what is in the
   * middle of the view (from Fly: nearest to the point below), never under a roof or inside
   * a mass.
   */
  const enterWalk = () => {
    if (tour.active && walkAtStop()) return;
    if (viewUntouched()) { walkStart(); return; }
    if (nav.mode === 'orbit') nav.setMode('walk', { at: nav.viewCentre(), open: true });
    else nav.setMode('walk', { open: nav.altitude > 6 });
  };
  ui.on('mode', (mode) => {
    if (mode === 'walk' && nav.mode !== 'walk') enterWalk();
    // Overview again while in the Overview: back to the stop's own view during the tour,
    // otherwise back to the view of the whole city
    else if (mode === 'orbit' && nav.mode === 'orbit') { if (tour.active) tour.goTo(tour.index, { light: false }); else goHome(); } else nav.setMode(mode);
  });
  // Labels take no pointer events (a wheel or a drag over one works the view): the view is
  // asked what a click was for, and marks the label under a mouse as a hover would.
  nav.onClick = (x, y) => {
    const site = places.hitLabel(x, y);
    if (!site) return false;
    places.select(site, { fly: true });
    return true;
  };
  const hoverLabel = (site) => {
    places.setHover(site);
    canvas.classList.toggle('over-label', Boolean(site));
    canvas.title = site && site.fullLabel !== site.label ? site.fullLabel : '';
  };
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons || nav.locked) { if (places._hover) hoverLabel(null); return; }
    hoverLabel(places.hitLabel(e.clientX, e.clientY));
  });
  canvas.addEventListener('pointerleave', () => hoverLabel(null));
  // The raster of what is built (map footprints, label heights, where routes are draped)
  // follows the layers that are on show.
  const rasterise = (layer) => {
    for (const mesh of layer.meshes) {
      const cls = mesh.userData.water ? CLASS.water : mesh.userData.ground ? CLASS.ground : isLandMaterial(mesh.userData.baseMaterial) ? CLASS.land
        : mesh.userData.conjectural ? CLASS.conjectural : CLASS.structure;
      surface.addMesh(mesh, cls, cls === CLASS.ground || isFloorMaterial(mesh.userData.baseMaterial));
    }
    const lines = mapLines.get(layer.name);
    if (lines) for (const [name, cells] of Object.entries(lines)) surface.addMarks(cells, MARK[name]);
  };
  /**
   * What the map draws of a layer as lines, read from its objects before they are merged for
   * the GPU (afterwards nothing says which triangles were a street): the named streets and
   * roads (objects that carry the id of a place of kind "street" or "route", or an id that
   * names a street, lane, road or path), the city walls (every object of a layer named for
   * walls) and the walls of enclosures (the id of a place of kind "wall" in any other layer).
   */
  const mapLines = new Map();
  const lineScratch = new Uint8Array(surface.nx * surface.ny);
  const STREET_ID = /^(?:streets?|lanes?|alleys?|roads?|stairs)_|_(?:street|path|track|road)(?:_|$)/;
  const lineKind = (id, layerName) => {
    if (/wall/i.test(layerName)) return 'wall';
    if (!id || /_passage$/.test(id)) return null;          // (a gate passage runs under the platform: not on the map)
    const site = places.byId.get(id);
    const kind = site ? site.rawKind : '';
    if (kind === 'wall') return 'enclosure';
    if (kind === 'street' || kind === 'route' || STREET_ID.test(id)) return 'street';
    return null;
  };
  const featureBoxes = new Map();       // place id -> the ground its own geometry covers
  const boxScratch = new THREE.Box3();
  const readMapLines = (meta, root) => {
    root.updateMatrixWorld(true);
    const lists = { street: [], wall: [], enclosure: [] };
    root.traverse((o) => {
      if (!o.isMesh) return;
      let id = '';
      for (let p = o; p && !id; p = p.parent) if (p.userData && typeof p.userData.feature_id === 'string') id = p.userData.feature_id;
      if (id && places.byId.has(id) && o.geometry) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (!featureBoxes.has(id)) featureBoxes.set(id, new THREE.Box3());
        featureBoxes.get(id).union(boxScratch.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
      }
      const kind = lineKind(id, meta.name);
      if (kind) surface.touchedCells(o, lineScratch, lists[kind]);
    });
    const lines = {};
    for (const [name, list] of Object.entries(lists)) {
      for (const at of list) lineScratch[at] = 0;
      if (list.length) lines[name] = Uint32Array.from(list);
    }
    mapLines.set(meta.name, lines);
  };
  let surfaceTimer = 0;
  const rebuildSurface = () => {
    surfaceTimer = 0;
    surface.reset();
    for (const layer of world.layers.values()) if (!layer.isTerrain && layer.visible) rasterise(layer);
    places.anchorTo(surface);
    overlays.refresh();
    minimap.dirty = true;
    invalidate();
  };
  /** Everything that follows from a layer having been shown or hidden. */
  const layersChanged = () => {
    for (const layer of world.layers.values()) {
      // what a layer scattered goes with it: trees do not stay standing over a hidden quarter
      instances.setSuppressed(layer.name, !layer.visible);
      if (effects) effects.setLayerVisible(layer.name, layer.visible);
    }
    places.refreshLayers();
    syncCollision();
    shadows.invalidate();
    cover.invalidate();
    ui.buildLayers();
    avoidStamp = 0;
    minimap.dirty = true;
    clearTimeout(surfaceTimer);
    surfaceTimer = setTimeout(rebuildSurface, 60);
    invalidate();
  };

  // What a tour stop asks to be shown or hidden while it is on (timeline keys "show_layers" and
  // "hide_layers": names of model layers or of sets of scattered objects). The visitor's own
  // choice is held meanwhile and comes back when the tour moves on to a stop that does not ask,
  // or ends. A switch the visitor works by hand is theirs from then on: it is not put back, and
  // the stops that follow leave it alone for as long as they go on asking for the same thing.
  // A layer that is one of a set of variants is held as its set ("variant:<group>").
  const held = new Map();          // switch -> the visitor's own state (on or off; for a set of variants, the layer chosen)
  const declined = new Set();      // switches taken back by hand while a stop was asking for them
  const variantKey = (group) => `variant:${group}`;
  const readSwitch = (key) => {
    if (key.startsWith('variant:')) {
      const shown = [...world.layers.values()].find((l) => l.variantGroup === key.slice(8) && l.visible);
      return shown ? shown.name : null;
    }
    return world.layers.has(key) ? world.layers.get(key).visible : instances.layers.get(key).wanted;
  };
  const writeSwitch = (key, value) => {
    if (key.startsWith('variant:')) { if (value) world.setVariant(key.slice(8), value); } else if (world.layers.has(key)) world.setVisible(key, value);
    else instances.setVisible(key, value);
  };
  const stopSwitches = (stop) => {
    const wanted = new Map();
    if (!stop) return wanted;
    for (const [names, on] of [[stop.hideLayers, false], [stop.showLayers, true]]) {
      for (const name of names) {
        const layer = world.layers.get(name);
        // (a variant is exchanged for another of its set, never just hidden)
        if (layer && layer.variantGroup) { if (on) wanted.set(variantKey(layer.variantGroup), name); } else if (layer || instances.layers.has(name)) wanted.set(name, on);
      }
    }
    return wanted;
  };
  const nameOfSwitch = (value, key) => {
    const name = key.startsWith('variant:') ? value : key;
    const layer = world.layers.get(name);
    if (layer) return layer.title;
    const meta = layerPlan.find((l) => l.name === name);
    return meta ? meta.label : instances.layers.get(name).label;
  };
  const applyStopLayers = (stop) => {
    const wanted = stopSwitches(stop);
    let changed = false;
    for (const [key, own] of [...held]) {
      if (wanted.has(key)) continue;
      held.delete(key);
      if (readSwitch(key) !== own) { writeSwitch(key, own); changed = true; }
    }
    for (const key of [...declined]) if (!wanted.has(key)) declined.delete(key);
    const shown = [];
    const hidden = [];
    for (const [key, value] of wanted) {
      if (declined.has(key)) continue;
      if (!held.has(key)) held.set(key, readSwitch(key));
      if (readSwitch(key) !== value) { writeSwitch(key, value); changed = true; }
      if (held.get(key) !== value) (value ? shown : hidden).push(nameOfSwitch(value, key));
    }
    // the Layers panel marks what the stop has switched, and the caption card says so
    ui.stopLayers = new Set([...held.keys()].map((key) => (key.startsWith('variant:') ? readSwitch(key) : key)));
    tour.setLayerNote([shown.length ? `Shown for this stop: ${shown.join(', ')}.` : '', hidden.length ? `Hidden for this stop: ${hidden.join(', ')}.` : ''].filter(Boolean).join(' '));
    if (changed) layersChanged(); else ui.buildLayers();
  };
  /** A switch the visitor works by hand is no longer the tour's to give back. */
  const takeOver = (key) => {
    if (!held.has(key)) return;
    held.delete(key);
    declined.add(key);
    ui.stopLayers = new Set([...held.keys()].map((k) => (k.startsWith('variant:') ? readSwitch(k) : k)));
    tour.setLayerNote('');
  };
  const switchLayer = (name, on) => {
    // a layer that is one of a set of variants is only ever exchanged for another of its set
    const layer = world.layers.get(name);
    if (layer && layer.variantGroup) {
      takeOver(variantKey(layer.variantGroup));
      if (on && world.setVariant(layer.variantGroup, name).length) layersChanged(); else ui.buildLayers();
      return;
    }
    takeOver(name);
    world.setVisible(name, on);
    layersChanged();
  };
  ui.on('layer', ({ name, on }) => switchLayer(name, on));
  ui.on('variant', ({ group, name }) => { takeOver(variantKey(group)); if (world.setVariant(group, name).length) layersChanged(); else ui.buildLayers(); });
  ui.on('instances', ({ name, on }) => { takeOver(name); instances.setVisible(name, on); shadows.invalidate(); ui.buildLayers(); invalidate(); });
  ui.on('kind', ({ name, on }) => { instances.setKindVisible(name, on); shadows.invalidate(); ui.buildLayers(); invalidate(); });
  // the place card's own switch for the layer a place's structure is in
  places.on('layer', ({ layer, on }) => { if (world.layers.has(layer.name)) switchLayer(layer.name, on); });
  overlays.on('change', () => { avoidStamp = 0; minimap.dirty = true; ui.syncOverlays(); if (places.selected) places.refreshLayers(); invalidate(); });
  places.on('overlay', ({ overlay }) => overlays.setVisible(overlay.id, !overlay.visible));
  ui.on('conjectural', (on) => { world.setConjecturalTint(on); invalidate(); });
  world.on('tint', (on) => minimap.setTint(on));           // the map marks what is conjectural only while the view does
  ui.on('stats', () => {
    const tris = world.triangles + instances.triangles;
    ui.setStats(`${(tris / 1e6).toFixed(2)} million triangles · ${renderer.info.render.calls} draw calls · about ${perf.work.toFixed(1)} ms of work a frame · resolution ${Math.round(resScale * 100)}%`);
  });
  ui.on('panel', (name) => { avoidStamp = 0; if (name === 'tour') tour.showInList(); invalidate(); });
  places.on('visit', (site) => { if (nav.mode !== 'walk') flyToSite(site); });
  places.on('fly', (site) => { if (nav.mode === 'walk') nav.setMode('orbit'); flyToSite(site); });
  places.on('walk', (site) => {
    walkToSite(site);
    if (narrow(1200)) { places.select(null); ui.closePanel(); }      // the street is the point: clear the view
  });
  places.on('select', (site) => {
    // on a phone the list is a sheet over the lower part of the screen: it gives way to the
    // place that was chosen from it, and to the place's card
    if (site && narrow(720) && ui.panel) ui.closePanel();
    minimap.dirty = true;
    avoidStamp = 0;
    labelStamp = 0;
    invalidate();
  });
  // a click on the map moves the view there and keeps the distance it had
  minimap.onGo = (x, y) => nav.goTo(new THREE.Vector3(x, heightmap.height(x, y), -y), { distance: clamp(nav.viewDistance, 120, 2500) });
  tour.on('stop', (stop) => {
    applyStopLayers(stop);
    minimap.setRoute(tour.route ? tour.route.pts : null, tour.altRoute ? tour.altRoute.pts : null);
    places.setFocus(stop.site);
    nav.arrowsPan = false;
    // where a panel would cover the caption card, the panel gives way to it
    if (narrow(1100) && ui.panel) ui.closePanel();
    avoidStamp = 0;
    invalidate();
    saveHash();
  });
  tour.on('end', () => { applyStopLayers(null); minimap.setRoute(null); places.setFocus(null); nav.arrowsPan = true; avoidStamp = 0; invalidate(); saveHash(); });
  tour.on('playing', invalidate);
  tour.on('resize', () => { avoidStamp = 0; invalidate(); });
  $('#tour-walk').addEventListener('click', () => { walkAtStop(); });
  // Autoplay belongs to the Overview. Leaving it, or taking hold of the view, pauses the tour
  // instead of letting its timer pull the visitor away a few seconds later.
  nav.on('mode', (mode) => { avoidStamp = 0; if (mode !== 'orbit' && tour.playing) tour.setPlaying(false); });
  const pauseTour = () => { if (tour.playing) { tour.setPlaying(false); toast('Tour paused'); } };
  canvas.addEventListener('pointerdown', pauseTour, { capture: true });
  canvas.addEventListener('wheel', pauseTour, { capture: true, passive: true });

  // The joystick and the touch wording are for devices driven by a finger. A laptop with a
  // touch screen counts as one only once its screen is actually touched.
  let touch = isTouch();
  const refreshHint = () => {
    $('#joystick').hidden = !(touch && nav.mode !== 'orbit');
    hintFrom = nav.mode === 'orbit' ? null : camera.position.clone();
    if (nav.mode === 'orbit') ui.setHint(null);
    else if (touch) ui.setHint(nav.mode === 'walk' ? 'Left pad to walk · drag to look' : 'Left pad to fly · drag to look');
    else if (nav.locked) ui.setHint('Esc releases the mouse');
    else if (nav.mode === 'walk') ui.setHint('W A S D or arrows to walk and turn · click the view to look with the mouse · Shift to run · R if stuck');
    else ui.setHint('W A S D to fly · arrows to turn · Q and E for down and up · click the view to look with the mouse');
  };
  nav.on('mode', refreshHint);
  nav.on('lock', refreshHint);
  nav.on('arrive', () => { if (nav.mode !== 'orbit') hintFrom = camera.position.clone(); });
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !touch) { touch = true; refreshHint(); }
  }, { capture: true, passive: true });

  // ---------------------------------------------------------------- keyboard
  const stepTime = (d) => atmosphere.setTime(clamp(atmosphere.time + d, T_MIN, T_MAX));
  window.addEventListener('keydown', (e) => {
    // macOS sends no key-up for keys released while Command is held: forget what was down
    if (e.key === 'Meta' || e.key === 'OS') { nav.keys.clear(); return; }
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || ui.dialogOpen || document.body.classList.contains('is-loading')) return;
    const el = e.target;
    const tag = el && el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (e.key === 'Escape') el.blur();
      // a slider keeps its own arrow keys; a checkbox keeps Space and Enter; text fields keep
      // everything; other shortcuts still work from a slider or a checkbox
      const slider = tag === 'INPUT' && el.type === 'range';
      const toggle = tag === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio');
      if (toggle && (e.key === ' ' || e.key === 'Enter')) return;
      if (el.type === 'radio' && /^Arrow/.test(e.key)) return;          // the arrows move within a group of radio buttons
      if (slider ? /^(Arrow|Home|End|Page)/.test(e.key) : !toggle) return;
    }
    const onButton = tag === 'BUTTON' || tag === 'A';
    if (onButton && (e.key === ' ' || e.key === 'Enter')) return;       // let the control activate

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (tour.active && nav.mode === 'orbit') {
        if (e.key === 'ArrowLeft') tour.prev(); else tour.next();
        e.preventDefault();
        return;
      }
    }
    if (e.key === ' ' && tour.active && nav.mode === 'orbit') { tour.setPlaying(!tour.playing); e.preventDefault(); return; }
    if (MOVE_CODES.has(e.code)) {
      nav.keyDown(e.code);
      if (e.code.startsWith('Arrow') || e.code.startsWith('Page') || e.code === 'Space') e.preventDefault();
      return;
    }
    if (e.repeat) return;
    switch (e.key.toLowerCase()) {
      case '1': nav.setMode('orbit'); break;
      case '2': ui.emit('mode', 'walk'); break;
      case '3': nav.setMode('fly'); break;
      case 't': ui.togglePanel('tour'); break;
      case 'p': ui.togglePanel('places'); break;
      case 'l': ui.togglePanel('layers'); break;
      case 'b': places.setLabelsVisible(!settings.get('labels')); invalidate(); break;
      case 'c': world.setConjecturalTint(!world.tintOn); $('#conjectural-toggle').checked = world.tintOn; toast(world.tintOn ? 'Conjectural structures tinted' : 'Tint removed'); invalidate(); break;
      case 'm': $('#minimap-toggle').click(); avoidStamp = 0; break;
      case 'h': case '?': ui.openDialog('help'); break;
      case 'r': nav.unstick(); break;
      case 'home': goHome(); e.preventDefault(); break;
      case 'n': nav.faceNorth(); break;
      case '[': stepTime(-0.5); break;
      case ']': stepTime(0.5); break;
      case 'escape':
        if (places.selected) places.select(null); else if (ui.panel) ui.closePanel(true);
        break;
      default: return;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'Meta' || e.key === 'OS') nav.keys.clear();
    nav.keyUp(e.code);
  });

  // ---------------------------------------------------------------- shareable state
  let restoring = true;
  saveHashNow = () => {
    if (restoring) return;
    writeHash({ view: nav.getState(), time: atmosphere.time, preset: atmosphere.presetName, stop: tour.active ? tour.index : null });
  };
  const saveHash = throttle(saveHashNow, 500);
  const restore = (state) => {
    if (!state) return false;
    if (state.preset && atmosphere.setPreset(state.preset, { instant: true })) { /* preset applied */ } else if (state.time !== null) atmosphere.setTime(state.time, { instant: true });
    if (state.stop !== null && tour.hasStops) tour.goTo(state.stop, { fly: !state.view, light: !state.preset && state.time === null });
    if (state.view) nav.applyState(state.view);
    refreshHint();
    invalidate();
    return true;
  };
  atmosphere.on('time', saveHash);
  window.addEventListener('hashchange', () => {
    const hash = readHash();
    if (!hash) return;
    // a link without a stop is a link to a view, not to the tour: the tour does not go on over it
    if (hash.stop === null && tour.active) tour.end();
    restore(hash);
  });

  // ---------------------------------------------------------------- the model, progressively
  const failedLayers = [];
  ui.failedLayers = failedLayers;
  ui.problems = problems;
  let skirt = null;
  const addSkirt = (meshes) => {
    if (skirt) return;
    skirt = buildSkirt(heightmap, meshes);
    scene.add(skirt);
  };
  const addLayer = async (meta) => {
    try {
      loading.setStage(`Loading ${loadName(meta)}`);   // (as named: lower-casing it wrote "herod's palace", "pool of israel")
      const gltf = await assets.gltf(meta.file, (a, b) => loading.progress(meta.name, a, b));
      if (meta.name !== 'terrain') { readMapLines(meta, gltf.scene); places.setExtents(featureBoxes); }
      const layer = world.addLayer(meta, gltf);
      if (layer.isTerrain) addSkirt(layer.meshes);
      else if (layer.visible) {
        rasterise(layer);
        syncCollision();
        places.anchorTo(surface);
      }
      loading.done(meta.name);
    } catch (err) {
      failedLayers.push(meta.name);
      problems.push(`${meta.label || meta.name}: ${err.message}`);
      loading.fail(meta.name, `${meta.label || meta.name}: ${err.message}`);
    }
    shadows.invalidate();
    cover.invalidate();
    ui.buildLayers();
    invalidate();
  };

  const queue = [...layers];
  if (queue.length && queue[0].name === 'terrain') await addLayer(queue.shift());
  const workers = Array.from({ length: Math.min(3, queue.length) }, async () => {
    while (queue.length) await addLayer(queue.shift());
  });
  await Promise.all(workers);
  addSkirt([]);                             // no terrain layer: still no void round the model
  // a variant group whose chosen layer failed to load shows the first of its layers that did
  for (const group of new Set(layerPlan.map((l) => l.group).filter(Boolean))) {
    const loaded = [...world.layers.values()].filter((l) => l.variantGroup === group);
    if (loaded.length && !loaded.some((l) => l.visible)) { world.setVisible(loaded[0].name, true); rasterise(loaded[0]); syncCollision(); }
  }

  if (manifest.instances) {
    try {
      loading.setStage('Planting trees and pitching tents');
      const json = await assets.json(manifest.instances, (a, b) => loading.progress('instances', a, b));
      await instances.build(json, (file) => assets.gltfCached(file), (material) => world.instanceMaterial(material), manifest.protos);
      collider.setObstacles(instances.obstacles);
      if (instances.problems.length) {
        problems.push(...instances.problems.map((p) => `Scattered objects: ${p}`));
        loading.fail('instances', `Scattered objects: ${instances.problems.length} kind(s) could not be placed (${instances.problems[0]}).`);
      } else loading.done('instances');
    } catch (err) {
      problems.push(`Scattered objects: ${err.message}`);
      loading.fail('instances', `Scattered objects: ${err.message}`);
    }
  }
  assets.release();
  effects = new Effects(scene, effectsJson, heightmap);
  // scattered objects and effects that belong to a layer start in step with it; a set of
  // scattered objects with a manifest entry of its own (and no model file) may start switched off
  for (const meta of layerPlan) if (!meta.file && !meta.visible) instances.setVisible(meta.name, false);
  for (const layer of world.layers.values()) {
    instances.setSuppressed(layer.name, !layer.visible);
    effects.setLayerVisible(layer.name, layer.visible);
  }
  // A variant that did not load takes its figures and fires with it: they would otherwise
  // stand in the variant shown in its place.
  for (const meta of layerPlan) {
    if (!meta.file || !meta.group || world.layers.has(meta.name)) continue;
    instances.setSuppressed(meta.name, true);
    effects.setLayerVisible(meta.name, false);
  }
  places.anchorTo(surface);
  places.refreshLayers();
  overlays.refresh();
  overlays.applyDefaults();
  shadows.invalidate();
  ui.buildLayers();
  invalidate();

  // Collision trees are built in idle time, nearest first, so that walking never waits for
  // them: around the walker in Walk and Fly, and in Overview only once the view is close
  // enough that a descent to the street is likely.
  const idle = window.requestIdleCallback ? (fn) => window.requestIdleCallback(fn, { timeout: 1500 }) : (fn) => setTimeout(fn, 200);
  const warmPoint = new THREE.Vector3();
  const warmOne = () => {
    const street = nav.mode !== 'orbit';
    // (on the way to a view the trees are wanted where the flight ends, before it gets there:
    // labels are held back until the walls between the camera and a place have been examined)
    const flight = nav.flight && !nav.flight.hold ? nav.flight.end : null;
    const eye = flight ? flight.eye : camera.position;
    if (street) return collider.warm(eye, 450);
    const look = flight ? flight.target : nav.lookPoint(warmPoint);
    const low = eye.y - heightmap.at(eye.x, eye.z) < 90;
    // (an Overview camera low among the buildings needs them for its labels: see Places.update)
    return (low && collider.warm(eye, 260)) || (eye.distanceTo(look) < 600 && collider.warm(look, 150));
  };
  const warm = (deadline) => {
    let more = warmOne();
    // (several in one idle period while there is time left in it)
    for (let i = 0; more && i < 8 && deadline && typeof deadline.timeRemaining === 'function' && deadline.timeRemaining() > 8; i++) more = warmOne();
    if (more) { labelStamp = 0; invalidate(); idle(warm); } else setTimeout(() => idle(warm), 1500);
  };
  idle(warm);

  // ---------------------------------------------------------------- test hooks (?debug only)
  if (debug) {
    window.jfw = {
      THREE, scene, camera, renderer, world, nav, atmosphere, shadows, cover, tour, places, minimap, instances, collider, heightmap, surface, settings, ui, perf, problems, overlays, layerPlan, manifest, held, declined,
      get effects() { return effects; },
      get resScale() { return resScale; },
      set continuous(v) { forceContinuous = Boolean(v); },
      invalidate,
      // advance() runs the loop on a synthetic clock (useful where the browser throttles
      // animation frames); bench() times fully flushed frames.
      advance(seconds, hz = 60, force = true) {
        let now = performance.now();
        let rendered = 0;
        for (let i = 0; i < Math.round(seconds * hz); i++) {
          now += 1000 / hz;
          if (force) dirty = true;
          if (step(now, 1 / hz)) rendered++;
        }
        last = performance.now();
        perf.lastRender = 0;
        return rendered;                      // frames actually drawn (with force = false: on demand only)
      },
      bench(frames = 60) {
        const gl = renderer.getContext();
        const px = new Uint8Array(4);
        const times = [];
        let now = performance.now();
        dirty = true;
        step(now, 1 / 60);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);        // flush whatever was queued before timing
        for (let i = 0; i < frames; i++) {
          const t0 = performance.now();
          now += 16.7;
          dirty = true;
          step(now, 1 / 60);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);      // blocks until the GPU has drawn the frame
          times.push(performance.now() - t0);
        }
        last = performance.now();
        perf.lastRender = 0;
        times.sort((a, b) => a - b);
        const mean = times.reduce((a, b) => a + b, 0) / times.length;
        return { meanMs: +mean.toFixed(2), medianMs: +times[times.length >> 1].toFixed(2), p95Ms: +times[Math.floor(times.length * 0.95)].toFixed(2), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
      },
    };
  }

  // ---------------------------------------------------------------- hand over to the visitor
  if (problems.length) {
    const notice = $('#notice');
    notice.textContent = 'Some parts of the model did not load. The Layers panel lists them.';
    notice.hidden = false;
  }
  // Everything is here, but the first picture has still to be made: its shaders compiled, its
  // buffers sent to the GPU. That takes seconds and blocks the page while it lasts, so it is
  // done behind the loading screen, which says so (with its bars full and at rest: a bar
  // caught halfway through its animation would sit there looking unfinished). Only when the
  // picture is on the canvas does the screen fade, and only when it has gone does the opening
  // card come up: the two are never on screen together.
  const hash = readHash();
  const painted = () => new Promise((resolve) => {
    let done = false;
    const go = () => { if (!done) { done = true; resolve(); } };
    requestAnimationFrame(() => requestAnimationFrame(go));
    setTimeout(go, 500);                      // (a tab in the background gets no animation frames)
  });
  loading.settle(loading.hadErrors ? 'Loaded with problems' : 'Preparing the view');
  if (loading.hadErrors) await new Promise((r) => setTimeout(r, 2600));
  if (hash) restore(hash);                    // the first picture is of the view the link asks for
  await painted();
  try { await renderer.compileAsync(scene, camera); } catch { /* compiled as it is drawn instead */ }
  dirty = true;
  step(performance.now(), 1 / 60);
  await painted();
  if (!hash) document.body.classList.add('is-opening');
  document.body.classList.remove('is-loading');
  for (const node of [canvas, $('#ui'), $('#labels')]) node.removeAttribute('inert');
  last = performance.now();
  await loading.finish();
  if (hash) {
    restoring = false;
    canvas.focus({ preventScroll: true });
    return;
  }
  const choice = await ui.showOpening();
  restoring = false;
  if (choice === 'tour' && tour.hasStops) {
    tour.begin(0);
  } else if (choice === 'walk') {
    walkStart();
  } else {
    nav.flyTo(openingView.eye.clone(), openingView.target.clone());
  }
  canvas.focus({ preventScroll: true });
}

start().catch((err) => {
  console.error(err);
  // an error this late may come after the loading screen has gone: fatal() brings it back
  new LoadingScreen().fatal('Something went wrong while starting.', String(err && err.message ? err.message : err));
});
