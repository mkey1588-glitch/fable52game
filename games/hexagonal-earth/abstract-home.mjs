// The site's "Abstract" map style (20 Nov 2026): the Raw Data Visualizer artifact as a style of the site, between Isometric
// and Lifezones. The author: he loves its look (the hex3 world on its own lattice, lifezones, the ideal B3 coast with the drawn
// coast R/8 inside it, g = R/4 gaps, small islands as circles, canals g wide, round mouths, a lifezone band of R/8) and wants it
// as a proper style named "Abstract".
// The map is that page itself (abstract-map/index.html, the artifact copied as it is), shown in a frame that fills the stage; this
// module only builds the site's frame around it: the style and format cards (from home-cards.json, as diorama-home.mjs does),
// the page's own options in the site's options panel (each one drives the same select or tick inside the frame), the zoom
// tools and the download. boot.mjs loads this module only at /abstract/, so neither the module nor the 42 MB of data behind
// the frame is fetched on any other page: the data is asked for by the framed page, and only for what the view shows.
import {assetURL} from './asset-url.mjs?v=cfg';
import {initAnalytics} from './analytics.mjs?v=places-1';
import {searchBox,loadPlaces} from './map-search.mjs?v=4';                              // the search box, shared with the isometric page
import {fromIsoHash,abstractKey,isoHash,ISO_PX} from './map-view-link.mjs?v=1';       // the same place when the style is changed
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='html')e.innerHTML=v;else e.setAttribute(k,v);}e.append(...kids);return e;};
// The options menu is the site's own (the author, 20 Nov 2026: "it must be the same menu as the other ones just different
// options. Preferably same code"): the small panel holds the style and format cards and "More options"; opened, the panel shows
// the same folding sections as the classic pages (details and summary, select-label and check rows, styled by style.css), then
// the page's own sources block and Download. Only the sections' contents differ: the framed page's controls, in groups.
// [section, [[id inside the frame, label here], ...]]. Option lists are copied from the frame, so they always match the map.
const SECTIONS=[
 ['Visual',[['fill','Colours'],['labels','Names'],['sym','People'],['level','Hexagon level']]],
 ['Coast',[['coast','True coast'],['smooth','Coast smoothing'],['shore','Shore kinds'],['canals','Canals']]],
 ['Overlays',[['grid','Large grid'],['roads','Roads'],['rail','Rail'],['zocchi','City grid']]]
];
// The option texts in the artifact carry their own heading ("Names: ...", "Roads: ..."); here the row has the heading.
const trimText=t=>t.replace(/^(Names|Roads|People|Large grid):\s*/,'').replace(/^./,c=>c.toUpperCase());
// ---- The legend (23 Nov 2026). The author: "in abstract mode, replace the map format options (which we don't have any anyway) with a unified legend. What
// each house represents in terms of population, what each hex represents in terms of area etc." It stands where the format cards stood. Every number is
// asked of the map (hexmap.legend() in the framed page, the numbers its drawing uses) and follows the level shown: a hexagon's width and area, the people one
// house, building and tower stand for, the white grid, the grey of cities; then, with the panel open, the lifezones, the lines and the shore kinds. The small
// panel shows the first two rows only. It takes the place of the framed page's own two keys (people per km2, shore kinds), which are hidden inside the site.
// (23 Nov 2026) Round figures for the legend's people. The author: "let's round the numbers for the population density 380 → 400, 6200 → 6k, 99000 → 100k, 1.6 million → 1.5, 25 → 25". The nearest of 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 times a power of ten (nearest by ratio), thousands as k.
const NICE=n=>{if(!(n>0))return '0';const e=Math.floor(Math.log10(n)),m=n/10**e;let b=1,bd=9;for(const c of [1,1.5,2,2.5,3,4,5,6,8,10]){const d=Math.abs(Math.log(c/m));if(d<bd){bd=d;b=c;}}const r=+(b*10**e).toPrecision(3),f=v=>(+v.toPrecision(3)).toLocaleString('en');return r>=1e9?f(r/1e9)+' billion':r>=1e6?f(r/1e6)+' million':r>=1e3?f(r/1e3)+'k':f(r);};
const NUM=n=>{if(!(n>0))return '0';const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(n))-1)),r=Math.round(n/p)*p,dec={maximumFractionDigits:1};return r>=1e9?(r/1e9).toLocaleString('en',dec)+' billion':r>=1e6?(r/1e6).toLocaleString('en',dec)+' million':r.toLocaleString('en');}; // two figures
const KM=v=>v<10?v.toFixed(1):Math.round(v).toLocaleString('en'),AREA=v=>v<10?v.toFixed(1):(+v.toPrecision(3)).toLocaleString('en');
const SVG=(body,w=22,h=14)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`,HEX='M5.5 1h11l4.5 6-4.5 6h-11L1 7z',INK='#1f3a44';
const ICON={house:SVG(`<path d="M2 13V6.6L7 1.5l5 5.1V13z" fill="${INK}"/>`,14,14),building:SVG(`<path d="M2.5 13V1h9v12z" fill="${INK}"/><path d="M4.5 3h2v2h-2zM7.5 3h2v2h-2zM4.5 7h2v2h-2zM7.5 7h2v2h-2z" fill="#fff"/>`,14,14),
 tower:SVG(`<path d="M3.5 13V4h1.6V2.4h1.5L7 .5l.4 1.9h1.5V4h1.6v9z" fill="${INK}"/><path d="M5 5.6h4v.9H5zM5 7.8h4v.9H5zM5 10h4v.9H5z" fill="#fff"/>`,14,14),dots:SVG(`<circle cx="3.5" cy="7" r="2" fill="${INK}"/><circle cx="10.5" cy="7" r="2" fill="${INK}"/>`,14,14)};
const line=(c,w,dash,under)=>SVG((under?`<path d="M1 7h20" stroke="${under[0]}" stroke-width="${under[1]}" stroke-linecap="round"/>`:'')+`<path d="M1 7h20" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?` stroke-dasharray="${dash}"`:''}/>`);
function legendRows(d){const rows=[],row=(key,sw,name,what,title)=>rows.push({key,sw,name,what,title});
 row(true,SVG(`<path d="${HEX}" fill="#84b256" stroke="#5f8a3c"/>`),'Hexagon',`${KM(d.acrossKm)} km across · ${AREA(d.areaKm2)} km²`,`${d.x4?'Level '+d.n:d.id}: the hexagons shown now. It changes as you zoom.`);
 if(d.symShown&&d.ratio){const r=d.ratio,h=d.housePeople;rows.push({key:true,people:[['house','House',h],['building','Building',h*r],['tower','Tower',h*r*r]],title:`One house stands for ${d.houseDensity} people per km²: ${NUM(h)} people in a hexagon of this size. ${r} houses make a building, ${r} buildings a tower. At most ${d.most} symbols a hexagon.`});}
 else if(d.symShown&&d.sym==='dots')row(true,ICON.dots,'Dots','1 to 6, by people per km²',`From ${d.density[0]} to ${d.density[1].toLocaleString('en')} people per km², in equal steps of a log scale.`);
 if(d.fill==='people')rows.push({key:true,ramp:d.ramp,ticks:[0,1,2,3,4].map(i=>NUM(d.density[0]*Math.pow(d.density[1]/d.density[0],i/4))),title:`A hexagon here: ${NUM(d.density[0]*d.areaKm2)} to ${NUM(d.density[1]*d.areaKm2)} people.`});
 if(d.grid)row(false,SVG(`<rect width="22" height="14" rx="2" fill="#84b256"/><path d="${HEX}" fill="none" stroke="rgba(8,14,26,.4)" stroke-width="2.6"/><path d="${HEX}" fill="none" stroke="#fff" stroke-width="1.3"/>`),'White grid',`${d.grid.hexagons} hexagons · ${KM(d.grid.acrossKm)} km across`);
 if(d.urban)row(false,SVG(`<path d="${HEX}" fill="${d.urban.c}" stroke="#8a8c92"/>`),'Grey',`city: ${d.urban.density.toLocaleString('en')} people per km² or more`);
 if(d.zocchi)row(false,SVG(`<rect width="22" height="14" rx="2" fill="#84b256"/><path d="M1 5h20M1 9h20M8 1v4M15 5v4M5 9v4M12 9v4M18 1v4" stroke="rgba(255,255,255,.75)" fill="none"/>`),'Bricks','built on: 50 people per km² or more');
 if(d.fill!=='people')rows.push({zones:d.zones});
 if(d.lines){row(false,line('rgb(24,62,122)',2,null,['rgb(226,236,246)',3.4]),'River','three widths');if(d.canals)row(false,line('rgb(14,40,92)',4,null,['rgb(226,236,246)',6]),'Canal','water between two hexagons');}
 if(d.roads)row(false,line('rgb(168,171,177)',2.2,null,['rgba(40,44,52,.28)',3.4]),'Road','');
 if(d.rail)row(false,line('rgb(232,234,238)',1.3,'3 3',['rgb(58,60,70)',2.8]),'Rail','');
 if(d.coast)row(false,SVG(`<rect width="22" height="14" rx="2" fill="#1f4e79"/><path d="M2 7h18" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".1 3.2"/>`),'Dotted line','the true coast');
 if(d.shore){row(false,SVG(`<rect width="22" height="14" rx="2" fill="#1f4e79"/><path d="M0 9h22" stroke="${d.shoreSea}" stroke-width="4"/><path d="M0 11.5h22" stroke="${d.sand}" stroke-width="2"/>`),'Shore','by kind:');for(const k of d.shore)rows.push({shore:k});}
 if(d.special)row(false,SVG(`<circle cx="11" cy="7" r="5" fill="rgba(255,0,200,.28)" stroke="rgb(255,0,200)" stroke-width="1.6"/>`),'Pink ring','a landmark');
 return rows;}
function drawLegend(box,d){const cap=s=>s.replace(/^./,c=>c.toUpperCase());box.replaceChildren();
 for(const r of legendRows(d)){
  if(r.people){const e=el('div',{class:'abs-row abs-people',title:r.title});for(const [ic,name,n] of r.people)e.append(el('span',{class:'abs-chip',title:name},el('i',{html:ICON[ic]}),el('span',{class:'more',text:name}),el('b',{text:NICE(n)})));e.append(el('span',{class:'abs-unit',text:'people'}));box.append(e);}
  else if(r.ramp){box.append(el('div',{class:'abs-row abs-ramp',title:r.title},el('b',{text:'People per km²'}),el('div',{class:'abs-rampbar',style:`background:linear-gradient(90deg,${r.ramp.join(',')})`}),el('div',{class:'abs-ticks'},...r.ticks.map(t=>el('span',{text:t})))));}
  else if(r.zones){const z=el('div',{class:'abs-row abs-zones more'});for(const [n,c] of r.zones)z.append(el('span',{class:'abs-zone'},el('i',{style:'background:'+c}),cap(n)));box.append(z);}
  else if(r.shore){const k=r.shore,dash=k.d?(k.d[0]<.5?'.1 4.4':k.d[0]<1?'2 3.4':'5 4'):null;box.append(el('div',{class:'abs-row abs-sub more'},el('i',{html:line(k.c,3,dash)}),el('span',{text:cap(k.n)})));}
  else box.append(el('div',{class:'abs-row'+(r.key?'':' more'),...(r.title?{title:r.title}:{})},el('i',{html:r.sw}),el('b',{text:r.name}),el('span',{text:r.what})));}}
export async function start(){
 document.body.classList.add('abstract');
 try{initAnalytics('/abstract/');}catch{}
 document.head.append(el('link',{rel:'stylesheet',href:'/abstract-home.css?v=abs-3'}));
 const cards=await fetch('/home-cards.json?v=iso-1').then(r=>r.json()),intro=document.querySelector('.welcome-copy'),aside=document.getElementById('controls');
 const styleBox=el('div',{class:'style-presets abs','aria-label':'Map style options'}),legend=el('div',{class:'abs abs-legend','aria-label':'Legend'});
 const thumb=(src,srcset)=>el('img',{class:'style-thumb',loading:'lazy',decoding:'async',src:assetURL(src),srcset:srcset.split(', ').map(x=>assetURL(x)).join(', '),sizes:'86px',alt:'',width:240,height:136});
 for(const s of cards.styles)styleBox.append(el('a',{class:'style-preset-card',href:`/${s.id}/spaceship-earth/`,title:'Use '+s.name+' style','aria-label':s.name},thumb(s.src,s.srcset),el('b',{text:s.name})));
 // Isometric first, then Abstract (this page), then the classic styles.
 styleBox.prepend(
  el('a',{id:'abs-to-iso',class:'style-preset-card',href:'/',title:'Use Isometric style','aria-label':'Isometric'},thumb('maps/styles/isometric-240.webp?v=iso-1','maps/styles/isometric-240.webp?v=iso-1 240w, maps/styles/isometric-480.webp?v=iso-1 480w'),el('b',{text:'Isometric'})),
  el('button',{type:'button',class:'style-preset-card selected','aria-pressed':'true','aria-label':'Abstract',title:'Abstract style'},thumb('maps/styles/abstract-240.webp?v=abs-2','maps/styles/abstract-240.webp?v=abs-2 240w, maps/styles/abstract-480.webp?v=abs-2 480w'),el('b',{text:'Abstract'})));
 requestAnimationFrame(()=>{styleBox.scrollLeft=0;});
 // (23 Nov 2026) The format cards are gone from this page (one format, the rest greyed: "which we don't have any anyway"); the legend stands in their place.
 const sections=SECTIONS.map(([title])=>el('details',{class:'abs'},el('summary',{text:title})));
 intro.after(el('div',{class:'preset-heading abs',text:'Map style'}),styleBox,el('div',{class:'preset-heading abs',text:'Legend'}),legend,...sections);
 // The search box, the isometric page's own (map-search.mjs): the same list of towns, landmarks, islands and lakes, places of the one lattice both maps are drawn on.
 let HEXMAP=null,PLACES=null,placesAsked=false;const NOPLACES={towns:[],marks:[],features:[]};
 intro.after(searchBox(()=>HEXMAP&&{places:()=>{if(!placesAsked){placesAsked=true;loadPlaces('/').then(p=>{PLACES=p;});}return PLACES||NOPLACES;},goTo:(x,y,s)=>{HEXMAP.goXY(x,y,s*ISO_PX);return true;}},{cls:'abs'}));
 // The page's sources block, with this map's sources.
 {const set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t;};set('source-name','Raw Data Visualizer · hex3 lattice');set('source-detail','Levels 0 to 11 · vector hexagons');
  set('map-credit','People: GHSL GHS-POP 2025 grid (European Commission JRC). Names: GeoNames. Coast, roads and rail: Natural Earth 1:10m. Land, sea and lifezones: the hex3 map.');set('status','');}
 // "About this" opens the page's own dialog, as on the classic pages.
 {const dlg=document.getElementById('research-dialog'),r=document.getElementById('research'),x=document.getElementById('close-dialog');if(dlg&&r){r.onclick=()=>dlg.showModal();if(x)x.onclick=()=>dlg.close();}}
 // "More options" opens and closes the panel as on the other pages.
 const moreBtn=document.getElementById('customize'),close=document.getElementById('collapse-customize'),open=on=>{document.body.classList.toggle('customizing',on);moreBtn.setAttribute('aria-expanded',String(on));};
 moreBtn.addEventListener('click',()=>open(!document.body.classList.contains('customizing')));close.addEventListener('click',()=>open(false));
 // The map: the framed page, with this address's hash (the view, level and options it keeps) handed on.
 // (23 Nov 2026) Come from the isometric map with its place in the address (#map=x,y,zoom: map-view-link.mjs): the same place is shown, as wide.
 const handed=fromIsoHash(location.hash);
 const stage=document.getElementById('stage'),frame=el('iframe',{id:'abs-frame',title:'Abstract map of the world: hexagons by lifezone and people','src':'/abstract-map/?embed&v=12'+(handed?'#'+abstractKey(handed):location.hash)});stage.prepend(frame);
 const busy=el('div',{id:'abs-busy','aria-live':'polite',text:'Loading…'});stage.append(busy);
 await new Promise(done=>frame.addEventListener('load',done,{once:true}));
 const win=frame.contentWindow,doc=frame.contentDocument,tell=e=>e.dispatchEvent(new Event('change',{bubbles:true}));HEXMAP=win.hexmap;
 // Each option here is a copy of the framed page's own control; changing it changes that control, and the map follows.
 const mirrors=[];
 SECTIONS.forEach(([,controls],n)=>{for(const [id,label] of controls){const inner=doc.getElementById(id);if(!inner)continue;let mine,row;
  if(inner.tagName==='SELECT'){mine=inner.cloneNode(true);mine.id='abs-'+id;mine.removeAttribute('aria-label');for(const o of mine.querySelectorAll('option'))o.textContent=trimText(o.textContent);mine.value=inner.value;
   mine.addEventListener('change',()=>{inner.value=mine.value;tell(inner);sync();});row=el('label',{class:'select-label'},label,mine);}
  else{mine=el('input',{id:'abs-'+id,type:'checkbox'});mine.checked=inner.checked;mine.addEventListener('change',()=>{inner.checked=mine.checked;tell(inner);sync();});row=el('label',{class:'check'},mine,' '+label);}
  mirrors.push([inner,mine]);sections[n].append(row);}});
 // The framed page keeps its view and options in its own address; this page's address follows it, so a copied link opens the same view.
 const sync=()=>{for(const [inner,mine] of mirrors){if(mine.type==='checkbox')mine.checked=inner.checked;else mine.value=inner.value;}const h=win.location.hash;if(h&&h!==location.hash)history.replaceState(null,'',location.pathname+h);
  // the Isometric card opens the isometric map on the place shown here (the whole world: its own opening view); and the legend follows the level
  try{const e=win.hexmap.fileEye(),a=document.getElementById('abs-to-iso');if(a)a.setAttribute('href',e.home?'/':'/'+isoHash(e));const d=win.hexmap.legend(),sig=d?JSON.stringify(d):'';if(d&&sig!==legendSig){legendSig=sig;drawLegend(legend,d);}}catch{}};
 let legendSig='';document.getElementById('abs-to-iso').addEventListener('pointerdown',()=>sync());
 setInterval(sync,700);
 // Loading sign: while the frame still waits for data the view needs.
 setInterval(()=>{let b=true;try{const s=win.hexmap.state();b=s.waiting>0||s.pending>0;}catch{}busy.classList.toggle('on',b);},300);
 // The site's zoom tools. The framed page answers + and - itself (1.5 times); Fit shows the whole world again.
 const key=k=>{win.dispatchEvent(new KeyboardEvent('keydown',{key:k}));};
 document.getElementById('zoom-in').addEventListener('click',()=>key('+'));
 document.getElementById('zoom-out').addEventListener('click',()=>key('-'));
 document.getElementById('fit').addEventListener('click',()=>{win.hexmap.home();}); /* (21 Nov 2026) the framed page's own home view: all the land, in the middle. (23 Nov 2026) It draws and keeps the address itself now, and the pieces go back to their home places; the two zoom keys that did that before would count as a move of the map */
 // Download: the page's own button and format list, with the one format this map has: the view as it is drawn.
 const save=document.getElementById('export'),fmt=document.getElementById('export-scale');fmt.replaceChildren(el('option',{value:'png',text:'Current view - PNG'}));
 save.addEventListener('click',async()=>{save.disabled=true;try{const c=doc.getElementById('c'),blob=await new Promise(done=>c.toBlob(done,'image/png')),a=el('a',{href:URL.createObjectURL(blob),download:'hexagonal earth - Abstract.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);}finally{save.disabled=false;}});
 frame.focus();
}
