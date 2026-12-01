// Which names the isometric map shows, and which name files a view needs (23 Nov 2026). No DOM, no fetch: the viewer
// (splat-map.mjs) loads the files and draws; this only chooses. Tested by /map-labels-tests.mjs.
// The author: "adapt the code of which tiles show label to depend on how many labels we have. So maybe show the N more
// populated hexes labels (but keep it to the right hierarchy so we dont have the St Louis vs New South Memphis issue). That
// will fix trondheim, the polinesian isles, and a lot of small cities in brazil." and "in the closest zoom, we could show a
// lot more layers. In fact we can even have a slider for more or less labels. I will sometimes pan for a long time in the
// interior without seeing any labels for any of the houses".
//
// THE DATA (diagnostics/diorama/world-splat/build-place-ranks.py). A row is [name, x, y, people, rank, country], x and y in
// the file's frame as in places-splat.json. RANK = the coarsest level of the map's hexagons (radius 2^(9 - level) lattice
// units) at which the place is the most peopled town of its hexagon, counted by urban area; a suburb can only be a name
// from level 9 in, a part of a town never. So "every name of rank <= L" is about one name a level-L hexagon, everywhere.
//   places-rank-0.json           {tiers, tiles, rows}: ranks 0..6 of the world, and which squares exist of each finer tier
//   places-rank-<id>/<i>_<j>.json  rows of one square: tier 7 = ranks 7, 8 in squares of 256; 9 = ranks 9, 10 in squares of
//                                64; 11 = ranks 11, 12 in squares of 32 (i = floor(x / size), j = floor(y / size))
// THE CHOICE. The zoom s (28 * s screen points to a lattice unit) and the density d (the slider: -2 fewer ... 0 ... +2 more;
// each step of 1 doubles the names) give
//   level  = BASE + log2(s) + d / 2      the hexagon level at which one hexagon has a name's room on the screen
//   budget = width * height * 2^d / AREA how many names the window may hold (70 in a window of 1440 by 800, as before)
// The names OFFERED are those in sight of rank <= ceil(level) + SPARE: the names of the hexagons of the right level for the
// zoom, never a suburb from far out. Their ORDER:
//   1. the frame: rank <= floor(level) - 1, the coarsest rank first. These hexagons are four names' room each, so they take a
//      quarter of the budget at most and no region of the window is left bare (Trondheim, Papeete, Palmas);
//   2. the others, the most peopled first: "the N more populated hexes" of the author. (All by rank was tried first: Lucknow,
//      3.9 million, lost its name to the villages of emptier hexagons until zoom 1, because Kanpur shares its hexagons.)
// The viewer draws the first `budget` that do not overlap.
// DEPENDING ON HOW MANY THERE ARE. Where the names offered are fewer than the budget (the Pacific, the Amazon, the closest
// zoom anywhere) the next finer tier is offered too, and so on down to rank 12, as long as the window needs no more than
// DEEP_SQUARES files of that tier: an atoll's village is named from far out, and close in every town of the data is.
export const BASE=7.1,AREA=16500,SPARE=1,MAX_RANK=12,MIN_DENSITY=-2,MAX_DENSITY=2,DEEP_SQUARES=12;
export const DIR='assets/diorama-pixel-world/x4w/heights/',VERSION=3;
export const coarseUrl=(base='')=>base+DIR+'places-rank-0.json?v='+VERSION,tileUrl=(id,base='')=>base+DIR+'places-rank-'+id+'.json?v='+VERSION; // id: "7/-2_1"
export const levelFor=(zoom,density=0)=>BASE+Math.log2(Math.max(zoom,1e-6))+density/2;
export const maxRankFor=(zoom,density=0)=>Math.max(0,Math.min(MAX_RANK,Math.ceil(levelFor(zoom,density)-1e-9)+SPARE));
export const budgetFor=(width,height,density=0,cap=160)=>Math.max(3,Math.min(cap,Math.round(width*height*2**density/AREA)));
// the zoom from which a name of this rank is OFFERED (it shows where the window's budget is not spent on coarser ranks: the
// sparse places), and the zoom from which it has a hexagon's room of its own (it shows in the densest places too)
export const zoomOffered=(rank,density=0)=>2**(rank-SPARE-1-BASE-density/2),zoomSure=(rank,density=0)=>2**(rank-BASE-density/2);
// HOUSES (23 Nov 2026, late). The author: "it makes no sense to add a label to a place that has no houses (unless its a natural
// feature obv)". In the files each row has a seventh number, houses: 1 = the far scene builds houses on the
// place's hexagon, 2 = the middle scene, 4 = the close one (build-place-ranks.py, from the world sample the scenes build by).
// setCoarse() and add() take it off the row and keep it in here (the viewer sees [name, x, y, people, rank, country] and
// uses [6], [7], [8] as its own), and a town with no houses at the scene being
// shown is not offered. The scene: view.scene ('far' | 'middle' | 'close') when the viewer gives it, else from the zoom as the
// viewer chooses its tiles at pixel size 1 (scale = ceil(log2(64 / (28 * zoom))): 0, 1 close; 2, 3 middle; 4 and beyond far).
// NAMED ALL THE SAME (later that night). The islands lost their names from far out, and the author: "Yes islands keep their names,
// don't place names on tiles in the continent if there are lots of other towns and tiles around it." So the number also has 8, 16,
// 32: named at the far, middle, close scene though without houses there, for a town on an island (land of at most about 50,000
// km2) or alone (no town with houses of its rank or coarser within two of that scene's hexagons). Only a mainland town in an
// unbuilt hexagon among built, named ones loses its name.
// A pinned row (a place found by the search) is always shown. view.bare = true offers the towns without houses too.
export const sceneFor=zoom=>{const k=Math.ceil(Math.log2(64/(28*Math.max(zoom,1e-6)))-1e-9);return k<=1?'close':k<=3?'middle':'far';};
const SCENE_BIT={far:1,middle:2,close:4};
// ---- The store: what has been loaded, and what a view still needs.
//   const L=createLabels();  L.setCoarse(json of places-rank-0.json);
//   (a file's rows have the houses number at [6]: setCoarse and add take it off. Rows of six count as with houses.)
//   L.housesOf(row) -> the digit of a row that was loaded (7 when unknown).
//   L.need(view) -> ids ("7/-2_1") of the squares this view wants that are neither loaded nor asked; each is now marked as
//                   asked: fetch tileUrl(id) and call L.add(id, rows) (rows null when it failed: not asked again).
//   L.pick(view) -> {list, budget, level, maxRank}: list = the rows to try, in order ([name, x, y, people, rank, country]
//                   and, at [6], whatever `screen` answered), at most `budget` * 4 of them; maxRank = the finest rank offered.
// view = {zoom, density, width, height,
//         points: [[x, y], ...] places of the FILE'S frame that are in the window (its middle and corners; with the four
//                 pieces rearranged a window may see several far parts of the file, so it is points and not a box),
//         reach:  how far round each point the window may see, in lattice units: half the gap between the points and a little
//                 more (nine points, three a side: 1.1 * max(width, height / SE) / (28 * zoom) / 4),
//         screen: row => [sx, sy] (or anything truthy) if the place is in the window, else null; only pick() asks it,
//         pinned: rows that are shown first whatever their rank (a place found by the search)}
export function createLabels(){
 let index=null,tiers=[],have=new Map(),asked=new Set(),exists=new Map(),placeFn=null;const HOUSES=new WeakMap(),note=rows=>{for(const r of rows)if(r.length===7&&typeof r[6]==='number'&&!HOUSES.has(r)){HOUSES.set(r,r[6]);r.length=6;}return rows;},housesOf=r=>{const h=HOUSES.get(r);return h===undefined?7:h;};
 const squares=(tier,view)=>{const size=tier[3],out=[],seen=new Set(),ok=exists.get(tier[0]);if(!ok)return out;for(const [x,y] of view.points||[]){const r=view.reach||0;for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)for(let j=Math.floor((y-r)/size);j<=Math.floor((y+r)/size);j++){const k=i+'_'+j;if(ok.has(k)&&!seen.has(k)){seen.add(k);out.push(tier[0]+'/'+k);}}}return out;};
 const key=r=>r[0]+'|'+r[1]+'|'+r[2];
 // what a view is offered: the rows in sight, the finest rank, and the squares it wants (those not loaded yet are simply not scanned)
 const offer=view=>{const bit=view.bare?0:SCENE_BIT[view.scene||sceneFor(view.zoom)]||0,level=levelFor(view.zoom,view.density),budget=budgetFor(view.width||0,view.height||0,view.density,view.cap),found=[],ids=[],skip=new Set((view.pinned||[]).map(key));let top=maxRankFor(view.zoom,view.density),whole=true;
  const few=()=>whole&&!!view.screen&&found.length<budget*2; /* fewer in sight than twice the budget (half may overlap): go one step finer */
  const scan=(rows,from,to)=>{if(!view.screen)return;for(const r of rows){if(r[4]>to)break;/* a file's rows are in order of rank */if(r[4]<from||(bit&&!(housesOf(r)&(bit|bit<<3))))continue;const at=view.screen(r);if(at&&!skip.has(key(r))){r[6]=at;found.push(r);}}};
  if(!index)return {level,budget,maxRank:top,found,ids};
  for(const t of tiers){const sq=t[3]?squares(t,view):['0'];
   if(t[1]>top){if(!few()||sq.length>DEEP_SQUARES)break;top=t[2];}
   const to=Math.min(top,t[2]),lists=[];for(const id of sq){if(t[3])ids.push(id);const rows=have.get(id);if(rows)lists.push(rows);else whole=false;}
   for(const rows of lists)scan(rows,0,to);
   if(to<t[2]&&few()){for(const rows of lists)scan(rows,to+1,t[2]);top=t[2];}}
  return {level,budget,maxRank:top,found,ids};};
 return {
  get ready(){return !!index;},
  setCoarse(json){index=json;tiers=json.tiers||[];exists=new Map(Object.entries(json.tiles||{}).map(([k,v])=>[+k,new Set(v)]));have.set('0',note(json.rows||[]));if(placeFn)for(const r of json.rows||[])placeFn(r);},
  add(id,data){const rows=Array.isArray(data)?data:data&&data.rows||[];asked.delete(id);have.set(id,note(rows));if(placeFn)for(const r of rows)placeFn(r);},housesOf,
  // a function the viewer runs on every row as it arrives and again on all of them when asked (the pieces were rearranged): it may keep the row's place in the view's frame in the row itself, from [7] on
  eachRow(fn){placeFn=fn;for(const rows of have.values())for(const r of rows)fn(r);},
  loaded:id=>have.has(id),wanted:view=>index?offer(view).ids:[],
  need(view){if(!index)return [];const out=[];for(const id of offer(view).ids)if(!have.has(id)&&!asked.has(id)){asked.add(id);out.push(id);}return out;},
  pick(view){const list=[];for(const p of view.pinned||[]){const at=view.screen(p);if(at){const r=p.slice(0,6);r[6]=at;r.pinned=true;list.push(r);}}
   const {level,budget,maxRank,found}=offer(view),frame=Math.floor(level+1e-9)-1;
   found.sort((a,b)=>{const fa=a[4]<=frame,fb=b[4]<=frame;return fa!==fb?(fa?-1:1):fa?a[4]-b[4]||b[3]-a[3]:b[3]-a[3]||a[4]-b[4];});
   const room=budget*4-list.length;for(let i=0;i<found.length&&i<room;i++)list.push(found[i]);
   return {list,budget,level,maxRank,frame,scene:view.bare?null:view.scene||sceneFor(view.zoom)};}};}
// ---- The search index (places-search-0.json and places-search/<two letters>.json; a row: [name, x, y, kind, zoom, weight, country]).
//   const S=createSearch();  S.setTop(json of places-search-0.json);
//   S.need(text) -> the two-letter file this text wants and has not been given or asked yet ("pa"), or null; fetch
//                   searchUrl(it) and call S.add(it, rows).
//   S.find(text, limit) -> [{name, x, y, zoom, kind, tag, weight}], as the search box orders them: the name that IS the text
//                   (so "Trondheim" comes before "Trondheimsfjord"), names that begin with it, then names with a word that begins with it, then names that hold it; the heaviest first.
const FOLD={'ł':'l','ø':'o','đ':'d','ð':'d','ı':'i','ß':'ss','æ':'ae','œ':'oe','þ':'th','ħ':'h','’':"'",'ʻ':"'",'‘':"'"}; // the same table as fold() of build-place-ranks.py
export const searchKey=s=>{let out='';for(const c of s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase())out+=FOLD[c]||c;return out;};
export const searchBucket=text=>{const f=(searchKey(text)+'__').slice(0,2);let out='';for(const c of f)out+=c>='a'&&c<='z'?c:'_';return out;};
export const searchTopUrl=(base='')=>base+DIR+'places-search-0.json?v='+VERSION,searchUrl=(bucket,base='')=>base+DIR+'places-search/'+bucket+'.json?v='+VERSION;
export function createSearch(){
 let kinds=[],top=[],letters=new Set(),have=new Map(),asked=new Set();const keyed=rows=>rows.map(r=>({r,key:searchKey(r[0])}));
 return {
  get ready(){return top.length>0;},
  setTop(json){kinds=json.kinds||[];letters=new Set(json.letters||[]);top=keyed(json.rows||[]);},
  add(bucket,rows){asked.delete(bucket);have.set(bucket,keyed(rows||[]));},
  need(text){const q=searchKey(text.trim());if(q.length<2)return null;const b=searchBucket(q);if(!letters.has(b)||have.has(b)||asked.has(b))return null;asked.add(b);return b;},
  find(text,limit=8){const q=searchKey(text.trim());if(!q)return [];const found=[],look=list=>{for(const e of list){const i=e.key.indexOf(q);if(i<0)continue;found.push([e.key===q?-1:i===0?0:/[\s\-'(]/.test(e.key[i-1])?1:2,e.r]);}};
   look(top);if(q.length>=2){const b=have.get(searchBucket(q));if(b)look(b);}
   found.sort((a,b)=>a[0]-b[0]||b[1][5]-a[1][5]);
   return found.slice(0,limit).map(([,r])=>({name:r[0],x:r[1],y:r[2],zoom:r[4],kind:kinds[r[3]]||'place',tag:(kinds[r[3]]||'place')+(r[6]?' · '+r[6]:''),weight:r[5]}));},
  // (24 Nov 2026, the author: "When you click the search bar, suggest 3 random locations (among cities and monuments) in the same style as the autocomplete")
  // n places at random from the first file: its landmarks, its capitals and its TOWNS largest towns, at least one landmark when there are any; each name once.
  sample(n=3,TOWNS=300){const row=r=>({name:r[0],x:r[1],y:r[2],zoom:r[4],kind:kinds[r[3]]||'place',tag:(kinds[r[3]]||'place')+(r[6]?' · '+r[6]:''),weight:r[5]}),k=r=>kinds[r[3]],
   marks=top.filter(e=>k(e.r)==='landmark'),towns=top.filter(e=>k(e.r)==='town').sort((a,b)=>b.r[5]-a.r[5]).slice(0,TOWNS),pool=[...top.filter(e=>k(e.r)==='capital'),...towns],out=[],seen=new Set(),take=list=>{for(let t=0;t<50&&list.length;t++){const e=list[Math.floor(Math.random()*list.length)];if(seen.has(e.r[0]))continue;seen.add(e.r[0]);out.push(row(e.r));return;}};
   if(marks.length)take(marks);while(out.length<n&&(pool.length||marks.length)){const before=out.length;take(Math.random()<.25&&marks.length?marks:pool);if(out.length===before&&!pool.length)break;}
   return out.sort(()=>Math.random()-.5);}};}
