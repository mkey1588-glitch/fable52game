// The Emporium: marble comes ashore under the treadwheel crane. (River traffic is src/events/river.js, started at boot.)
import { Crane } from './crane.js';
export function setup(app, api) {
  const crane = api.add(new Crane(app)); if (!crane) return; const { siteAerial } = api;
  api.addPlace({ id: 'emporium', site: 'port', title: 'Emporium', sub: 'marble comes ashore', event: crane, views: [
    { name: 'On the quay', get: () => (crane.views ? crane.views[0].get() : siteAerial(app, 'port', 0.5)) }, { name: 'From the river', get: () => (crane.views ? crane.views[1].get() : siteAerial(app, 'port', 0.6, -1)) },
    { name: 'Over the warehouses', get: () => siteAerial(app, 'port', 0.55) }] }, 'pantheon');
}
