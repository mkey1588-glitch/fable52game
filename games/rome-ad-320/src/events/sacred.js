// The Pantheon: the shaft of sun through the open eye.
import { OculusLight } from './oculus.js';
export function setup(app, api) {
  const eye = new OculusLight(app); api.add(eye); const { first, anchorView } = api;
  api.addViews('pantheon', null, [['Where the sun falls', first(() => eye.view(), () => anchorView(app, 'pantheon', 'viewInside', 'apse', { lift: 6 }))]], 1);
}
