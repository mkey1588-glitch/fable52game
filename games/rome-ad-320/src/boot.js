// Boot sequence: wires the world systems into the app. Grows as systems are added.
import * as THREE from 'three';
import { buildPlan, attachQueries } from './world/plan.js';
import { buildGroundCover } from './world/groundcover.js';
import { GU } from './render/materials.js';
import { City } from './fabric/city.js';
import { Monuments } from './monuments/manager.js';
import { UI } from './ui/ui.js';
import { Tour } from './ui/tour.js';
import { buildPlaces } from './ui/places.js';
import { StreetLife } from './people/street.js';
import { Figures } from './people/figures.js';
import { partNames } from './people/parts.js';
import './people/parts_basic.js';
import './people/body/index.js';
import './people/garb/index.js';
import { structureSites } from './world/structures.js';
import { Events } from './events/index.js';
import { Beasts } from './people/beasts.js';
import { River } from './events/river.js';
import { Weather } from './world/weather.js';
import { Audio } from './audio/audio.js';
import { riverSD } from './world/terrain.js';
import { Local } from './world/local.js';
import { Solid } from './world/solid.js';
import { Fx } from './fx/index.js';
import { Suburb } from './world/suburb.js';
import { Flora } from './flora/index.js';

const tick = () => new Promise((r) => setTimeout(r, 0));

export async function boot(app, progress) {
  progress(0.22, 'Laying out streets');
  await tick();
  const plan = attachQueries(buildPlan(app.world.terrainY));
  app.plan = plan; app.world.plan = plan;
  if (!/[?&]clip=0/.test(location.search)) app.controls.solid = new Solid(plan);      // houses are solid to the visitor's eye (?clip=0: pass through)
  GU.uSplat.value = buildGroundCover(plan);
  progress(0.3, 'Raising the insulae');
  await tick();
  app.local = new Local();                              // what is at hand around the visitor: spots, effect sources, lamps
  app.city = new City(app, plan);
  app.systems.push(app.city);
  app.monuments = new Monuments(app, app.city.pool, structureSites());
  app.systems.push(app.monuments);
  app.streamBusy = () => app.city.busy() || app.monuments.busy() || !!(app.suburb && app.suburb.busy && app.suburb.busy());
  app.places = buildPlaces(app);
  app.districtNames = [['Subura', 520, -290], ['Campus Martius', -900, -520], ['Transtiberim', -1150, 520], ['Aventinus', -380, 1150], ['Caelius', 1050, 640], ['Esquiliae', 1250, -150], ['Quirinalis', 520, -1080], ['Viminalis', 900, -760], ['Velabrum', -170, 320], ['Collis Hortulorum', -150, -1950], ['Emporium', -700, 1500]];
  app.beasts = new Beasts(app);
  app.figures = new Figures(app); app.figures.prebuild(app.city.pool, partNames());      // every body part and garment, built off the main thread
  app.street = new StreetLife(app);
  app.boats = new River(app);
  app.weatherSys = new Weather(app); app.systems.push(app.weatherSys);
  app.audio = new Audio(app); app.systems.push(app.audio); app.riverDist = riverSD;
  app.fx = new Fx(app); app.systems.push(app.fx);
  for (const [k, C] of [['suburb', Suburb], ['flora', Flora]]) { try { app[k] = new C(app); app.systems.push(app[k]); } catch (e) { console.error(k + ' failed to start', e); } }
  app.events = new Events(app); app.systems.push(app.events, app.boats, app.street, app.beasts, app.figures);    // figures last: it draws what the others submitted this frame
  app.ui = new UI(app);
  try { app.tour = new Tour(app); app.systems.push(app.tour); } catch (e) { console.error('tour failed to start', e); }
  const far = app.city.start((p) => progress(0.3 + p * 0.6, 'Raising the insulae'));
  // The first frames may show a city still filling in; wait for most of it before lifting the veil.
  await app.city.pool.readyPromise;
  app.city.onClose = (cell, on) => app.local.set('cell:' + cell.id, on ? cell.data : null);
  app.city.onNear = (tile, on) => app.local.set('tile:' + tile.key, on && tile.data ? tile.data : null);
  app.local.on(() => {                                  // lamps at arm's reach become light sources at night
    app.weatherSys.local = app.local.lamps.map((l) => (l.p ? l : { p: new THREE.Vector3(l[0], l[1], l[2]), s: 0.75 }));
  });
  app.monuments.start();
  // lamps and the open eye of the Pantheon, once their monuments report in
  for (const id of app.monuments.sites.keys()) app.monuments.whenReady(id, () => { const e = app.monuments.sites.get(id); for (const l of e.lights || []) app.weatherSys.sources.push(l); });
  app.monuments.whenReady('pantheon', (A, info) => { const o = A.oculus; if (o) app.weatherSys.dry.push({ x: o.x, z: o.z, R: (info.floorR || 21.7) + 5, r: info.oculusR || 4.4, top: o.y + 2 }); });
  await Promise.race([far, new Promise((r) => setTimeout(r, 12000))]);
  progress(1, 'Roma');
}
