// The Palatine: the daily delivery to the working entrance of the palace.
import { Delivery } from './delivery.js';
export function setup(app, api) {
  const del = api.add(new Delivery(app)); if (!del) return;
  api.addViews('palatine', del, [['The steps from the lane', () => (del.views ? del.views[0].get() : null)], ['The service yard', () => (del.views ? del.views[1].get() : null)]]);
}
