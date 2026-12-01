// The Circus Maximus: the last laps of a race.
import { Race } from './race.js';
export function setup(app, api) {
  const race = api.add(new Race(app)); if (!race) return; const { first, anchorView, local } = api;
  api.addViews('circus', race, [
    ['Above the finish', first(() => anchorView(app, 'circus', 'viewFinish', local('circus', [-40, 1, 22])), () => ({ pos: local('circus', [-70, 14, 58]), target: local('circus', [-30, 1, 14]) }))],
    ['At the far turn', first(() => anchorView(app, 'circus', 'viewTurn', local('circus', [198, 1, 0])), () => ({ pos: local('circus', [262, 12, 30]), target: local('circus', [198, 1, 0]) }))],
    ['From the top row', first(() => anchorView(app, 'circus', 'viewHigh', local('circus', [0, 0, 0])), () => ({ pos: local('circus', [0, 30, -72]), target: local('circus', [0, 0, 6]) }))]]);
}
