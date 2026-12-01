// Subura: the loaf that goes upstairs in a basket.
import { Bakery } from './bakery.js';
export function setup(app, api) {
  const ev = api.add(new Bakery(app)); if (!ev) return;
  api.addPlace({ id: 'subura', title: 'Subura', sub: 'a loaf goes upstairs', event: ev, views: ev.views.map((v) => ({ name: v.name, get: v.get })) }, 'overview');
}
