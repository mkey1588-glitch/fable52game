// The Forum: a speaker on the Rostra, his listeners, the square going about its business.
import { ForumScene } from './forum_scene.js';
export function setup(app, api) {
  const ev = api.add(new ForumScene(app)); if (!ev) return; const { first, anchorView, local } = api;
  api.addViews('forum', ev, [['Among the listeners', first(() => anchorView(app, 'forum', 'viewRostra', 'rostra'), () => ({ pos: local('forum', [-58, 1.7, 9]), target: local('forum', [-80, 4.6, 0]) }))]]);
}
