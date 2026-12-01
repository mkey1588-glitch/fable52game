// The search box of the map pages, apart from any one map (23 Nov 2026).
// The author, trying the Abstract map: "Also bring search to abstract mode ... All these should share code." This is the
// isometric page's search box (diorama-home.mjs, 22 Nov 2026) taken out as it is; what follows is its own note.
//   searchBox(getMap, {cls, placeholder, command}) -> the box, to be put in the options panel (panel-sheet.mjs keeps a
//   `.panel-search` in sight when the panel is put away). getMap() gives the map once it is there: {places(), goTo(x, y, s)},
//   places() -> {towns, marks, features} as places-splat.json lists them (places of the file's frame), goTo(x, y, s) jumps
//   there (s in the isometric map's scale: 1 is 28 screen points to a lattice unit) and answers false while it cannot yet.
//   command(text): a hidden command typed with a leading "/" and Enter; true if it was one.
//   loadPlaces(base) fetches that list (the same address the isometric viewer asks, so the browser keeps one copy).
//   Its looks are map-search.css (linked here, once).
// ---- The search box (22 Nov 2026). The author: "We definetely need a search bar now. I would add it on the sidebar, above the day/sunset/night setting and
// its the only thing that stays visible when the bar is dragged down. It has autocomplete and all the cool stuff, for both cities and objects, etc".
// It searches every name the map shows (places-splat.json: the towns by urban area, the landmarks, the islands and lakes) as one types: names that begin
// with the text first, then names with a word that begins with it, then names that hold it, the most peopled first; accents and case do not count.
// Up and down choose, Enter or a tap goes there (the map jumps, turned as north asks there), Escape closes. The list is laid over the page beside the
// box, above it when there is more room above (the panel sits at the bottom of the window). panel-sheet.mjs keeps a `.panel-search` in sight when the
// panel is put away.
import {createSearch,searchTopUrl,searchUrl} from './map-labels.mjs?v=4';
import {searchExtras} from './search-extras.mjs?v=1'; // (23 Nov 2026) the X that clears the box and the fan while a trip's pictures load
if(!document.querySelector('link[data-map-search]')){const l=document.createElement('link');l.rel='stylesheet';l.href='/map-search.css?v=1';l.dataset.mapSearch='1';document.head.append(l);}
export const searchBox=(getMap,o={})=>{const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),input=document.createElement('input'),box=document.createElement('div'),list=document.createElement('div');
 box.className='map-search panel-search'+(o.cls?' '+o.cls:'');input.type='search';input.placeholder=o.placeholder||'Search a city or a landmark';input.setAttribute('aria-label','Search the map');input.autocomplete='off';input.spellcheck=false;input.enterKeyHint='go';box.append(input);
 list.className='map-search-list iso-search-list';list.setAttribute('role','listbox');list.hidden=true;box.append(list);const FX=searchExtras(box,input); /* (23 Nov 2026, the author: "the search bar needs a X button to clear the text inside it, and a little loader fan while it preloads the trip images") */
 /* (23 Nov 2026) The author: "I can't search for french polynesia, papeete, or Bora Bora, but I found Tahiti. Would be good to have a name for every island on the data, even if it's a label that only appears once you search". The names searched are no longer the map's own list but the search index of dist/map-labels.mjs (createSearch: a first file with the heaviest names, fetched when the box is first entered, and one file for each two first letters, fetched as they are typed). Going to a place also pins its name on the map (map.pin), so a place with no label of its own has one once it is searched. */
 let rows=[],at=-1,topAsked=false;const S=createSearch(),askTop=()=>{if(topAsked)return;topAsked=true;fetch(searchTopUrl('/')).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{if(j){S.setTop(j);if(input.value)show();}else topAsked=false;});};
 // (22 Nov 2026, the author) "put the results of the autocomplete below it, where the daylight and animation toggles are. If the sidebar is compacted (hidden underneath) make it normal again (but not full size)": the list lies in the panel, over the options under the box, as tall as they are; a panel that was put away comes back to its small size (the window event "sheet-go", which panel-sheet.mjs obeys). On a phone the keyboard would cover it there, so while it shows the panel is lifted clear of the keyboard.
 const lift=()=>{const a=box.closest('aside'),vv=window.visualViewport;if(!a)return;const hid=list.hidden||!vv?0:Math.max(0,Math.round(innerHeight-vv.offsetTop-vv.height));a.style.translate=hid>40?'0 -'+hid+'px':'';};
 const place=()=>{const a=box.closest('aside');if(document.body.classList.contains('sheet-down'))window.dispatchEvent(new CustomEvent('sheet-go',{detail:1}));list.style.maxHeight=Math.max(132,(a?a.clientHeight:400)-box.offsetTop-box.offsetHeight-6)+'px';const mo=document.getElementById('customize'),br=box.getBoundingClientRect(),mr=mo&&mo.offsetHeight?mo.getBoundingClientRect():null;list.style.minHeight=mr&&mr.top>br.bottom+20?Math.round(mr.top-br.bottom-12)+'px':'';};/* it covers the options under it down to "More options", so none shows through under a short list */
 const hide=()=>{list.hidden=true;lift();};
 const show=()=>{const q0=input.value.trim();list.textContent='';rows=[];at=-1;askTop();if(!norm(q0)||q0.startsWith('/')){hide();return;}
  const bk=S.need(q0);if(bk)fetch(searchUrl(bk,'/')).then(r=>r.ok?r.json():null).catch(()=>null).then(rw=>{S.add(bk,rw);if(input.value.trim()===q0)show();});rows=S.find(q0,8);
  if(!rows.length){if(!S.ready||bk){hide();return;} /* (not said while the names are still on their way) */const n=document.createElement('div');n.className='map-search-none iso-search-none';n.textContent='No place of that name on the map yet';list.append(n);}
  rows.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','option');const n=document.createElement('span');n.textContent=e.name;const t=document.createElement('small');t.textContent=e.tag;b.append(n,t);b.addEventListener('pointerdown',ev=>ev.preventDefault());b.addEventListener('click',()=>go(i));list.append(b);});
  place();list.hidden=false;lift();mark(rows.length?0:-1);};
 const mark=i=>{at=i;[...list.querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-selected',k===i?'true':'false'));};
 const go=i=>{const e=rows[i],m=getMap();if(!e||!m||!m.goTo)return;if(m.tripEvents)FX.busy(true); /* (the fan turns until the map says the trip moves: the window event iso-trip) */if(m.goTo(e.x,e.y,e.zoom)===false){setTimeout(()=>go(i),400);return;}if(m.pin)m.pin([e.name,e.x,e.y,0,0,e.kind]);input.value=e.name;FX.sync();hide();input.blur();};
 input.addEventListener('input',show);input.addEventListener('focus',()=>{askTop();if(input.value)show();});input.addEventListener('blur',()=>setTimeout(hide,150));
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(rows.length){e.preventDefault();mark((at+(e.key==='ArrowDown'?1:rows.length-1))%rows.length);}}else if(e.key==='Enter'){e.preventDefault();if(o.command&&input.value.trim().startsWith('/')&&o.command(input.value.trim().toLowerCase())){/* a hidden command of the page's own (the isometric page: "/tiles") */input.value='';hide();input.blur();}else if(at>=0)go(at);}else if(e.key==='Escape'){hide();input.blur();}e.stopPropagation();});
 addEventListener('resize',()=>{if(!list.hidden)place();});if(window.visualViewport){visualViewport.addEventListener('resize',lift);visualViewport.addEventListener('scroll',lift);}return box;};
export const PLACES_URL='assets/diorama-pixel-world/x4w/heights/places-splat.json?v=10';
export const loadPlaces=(base='/')=>fetch(base+PLACES_URL).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>({towns:j&&j.towns?j.towns:[],marks:j&&j.marks?j.marks:[],features:j&&j.features?j.features:[]}));
