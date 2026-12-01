// The Flavian amphitheatre: an afternoon bout.
import { Bout } from './bout.js';
export function setup(app, api) {
  const bout = api.add(new Bout(app)); if (!bout) return; const { first, anchorView, local } = api;
  api.addViews('colosseum', bout, [
    ['High in the seats', first(() => anchorView(app, 'colosseum', 'viewHigh', 'arenaCentre'), () => ({ pos: local('colosseum', [0, 34, -68]), target: local('colosseum', [0, 0, 0]) }))],
    ['Halfway up', first(() => anchorView(app, 'colosseum', 'viewMid', 'arenaCentre'), () => ({ pos: local('colosseum', [-52, 17, 30]), target: local('colosseum', [0, 0, 0]) }))],
    ['By the podium', first(() => anchorView(app, 'colosseum', 'viewLow', 'arenaCentre'), () => ({ pos: local('colosseum', [10, 6, 30]), target: local('colosseum', [0, 1, 0]) }))]]);
}
