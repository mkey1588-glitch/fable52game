// The site's first script. The isometric pixel map shares almost no code with the classic maps, so only one of
// the two is loaded:
//   - /isometric/ (the last card of the map styles)                    -> diorama-home.mjs (the painted map; the earlier tile map, isometric-home.mjs, is kept but not loaded)
//   - anything else: the home page, a style/format address, a story, History, About, a saved map -> app.mjs
// For now the isometric map is not the home page (the author, 13 November 2026: put the site live "with the
// isometric option not as default but hidden on the last option", to try it on real phones first).
const path=location.pathname.replace(/index\.html$/,'');
// 18 November 2026, the author: "the site is ready enough. Switch the button positions so isometric is the first option and is the default one."
// So the bare home address opens the isometric map too. An address that carries a classic map (?..., #m=, #p=, #s=) still opens the classic application: old links keep working.
const isoHome=path==='/'&&!location.search&&(!location.hash||location.hash.startsWith('#map='));
// /abstract/ (the second style card, 20 Nov 2026) -> abstract-home.mjs: the Raw Data Visualizer's map in the site's frame; its data is asked for only there.
if(/^\/abstract\/?$/.test(path))import('./abstract-home.mjs?v=18').then(m=>m.start());
else if(/^\/isometric\/?$/.test(path)||isoHome){
 import('./diorama-home.mjs?v=187').then(m=>m.start());
 // (23 Nov 2026) The Abstract card takes the place shown along (the author: "when switching from isometric to abstract, keep the same location"): map-view-link.mjs.
 import('./map-view-link.mjs?v=1').then(m=>m.carryToAbstract()).catch(()=>{});
 // (The isometric map's start-up files are asked for all at once by a few lines at the top of index.html, which run
 // before the style sheet and fonts arrive.)
}
else import('./app.mjs?v=history-38');
// The options panel can be dragged away and back on every page (panel-sheet.mjs).
import('./panel-sheet.mjs?v=5').then(m=>m.panelSheet());
