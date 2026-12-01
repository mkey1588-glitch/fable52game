// After dusk: the night watch.
import { NightWatch } from './watch.js';
export function setup(app, api) {
  const watch = api.add(new NightWatch(app)); if (!watch) return;
  api.addPlace({ id: 'watch', title: 'The night watch', sub: 'after dusk in the Subura', event: watch, views: [watch.view] });
}
