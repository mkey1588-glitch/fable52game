// The website's last map style, "Isometric": the painted map (diorama-map.mjs) inside the site's own frame. It builds
// the same cards the classic application shows (from home-cards.json, written by scripts/build-home-cards.mjs), with
// "Isometric" chosen; the formats it cannot show are greyed out. Choosing another style goes to that style's own
// address, where the classic application loads. Neither program loads the other: boot.mjs picks one by the address.
// (The earlier tile map is kept beside this, unloaded: isometric-home.mjs and isometric-view.mjs.)
// The map itself is loaded when the page starts, and only the one that is shown: the small tile viewer for the splat world
// (splat-map.mjs), or the painted map (diorama-map.mjs: ?painted, the Italy area, an older tile set, or ?oldmap to compare).
import {assetURL} from './asset-url.mjs?v=693a5be393';
import {createSearch,searchTopUrl,searchUrl} from './map-labels.mjs?v=4';
import {searchExtras} from './search-extras.mjs?v=1'; // (23 Nov 2026) the X that clears the box and the fan while a trip's pictures load
import {initAnalytics,notePlace} from './analytics.mjs?v=places-1'; // (one pageview, then the coarse tally of where the map is looked at: see analytics.mjs) // (the release build puts the hash of the image addresses here: see scripts/build-external-site.mjs)
// ---- The search box (22 Nov 2026). The author: "We definetely need a search bar now. I would add it on the sidebar, above the day/sunset/night setting and
// its the only thing that stays visible when the bar is dragged down. It has autocomplete and all the cool stuff, for both cities and objects, etc".
// It searches every name the map shows (places-splat.json: the towns by urban area, the landmarks, the islands and lakes) as one types: names that begin
// with the text first, then names with a word that begins with it, then names that hold it, the most peopled first; accents and case do not count.
// Up and down choose, Enter or a tap goes there (the map jumps, turned as north asks there), Escape closes. The list is laid over the page beside the
// box, above it when there is more room above (the panel sits at the bottom of the window). panel-sheet.mjs keeps a `.panel-search` in sight when the
// panel is put away.
let SEARCH_MAP=null;
const searchBox=getMap=>{const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),input=document.createElement('input'),box=document.createElement('div'),list=document.createElement('div');
 box.className='iso iso-search panel-search';input.type='search';input.placeholder='Search a city or a landmark';input.setAttribute('aria-label','Search the map');input.autocomplete='off';input.spellcheck=false;input.enterKeyHint='go';box.append(input);
 list.className='iso-search-list';list.setAttribute('role','listbox');list.hidden=true;box.append(list);const FX=searchExtras(box,input); /* (23 Nov 2026, the author: "the search bar needs a X button to clear the text inside it, and a little loader fan while it preloads the trip images") */
 /* (23 Nov 2026) The author: "I can't search for french polynesia, papeete, or Bora Bora, but I found Tahiti. Would be good to have a name for every island on the data, even if it's a label that only appears once you search". The names searched are no longer the map's own list but the search index of dist/map-labels.mjs (createSearch: a first file with the heaviest names, fetched when the box is first entered, and one file for each two first letters, fetched as they are typed). Going to a place also pins its name on the map (map.pin), so a place with no label of its own has one once it is searched. */
 let rows=[],at=-1,topAsked=false,SUG=null;const S=createSearch(),nb=()=>{const m=getMap();return m&&m.namesBase||'/';} /* (23 Nov 2026: a release of the new tiles carries its own edition of the names; the map says where) */,askTop=()=>{if(topAsked)return;if(!getMap()){setTimeout(askTop,300);return;}topAsked=true;fetch(searchTopUrl(nb())).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{if(j){S.setTop(j);if(input.value||document.activeElement===input)show();}else topAsked=false;});};
 // (22 Nov 2026, the author) "put the results of the autocomplete below it, where the daylight and animation toggles are. If the sidebar is compacted (hidden underneath) make it normal again (but not full size)": the list lies in the panel, over the options under the box, as tall as they are; a panel that was put away comes back to its small size (the window event "sheet-go", which panel-sheet.mjs obeys). On a phone the keyboard would cover it there, so while it shows the panel is lifted clear of the keyboard.
 const lift=()=>{const a=box.closest('aside'),vv=window.visualViewport;if(!a)return;const hid=list.hidden||!vv?0:Math.max(0,Math.round(innerHeight-vv.offsetTop-vv.height));a.style.translate=hid>40?'0 -'+hid+'px':'';};
 const place=()=>{const a=box.closest('aside');if(document.body.classList.contains('sheet-down'))window.dispatchEvent(new CustomEvent('sheet-go',{detail:1}));list.style.maxHeight=Math.max(132,(a?a.clientHeight:400)-box.offsetTop-box.offsetHeight-6)+'px';const mo=document.getElementById('customize'),br=box.getBoundingClientRect(),mr=mo&&mo.offsetHeight?mo.getBoundingClientRect():null;list.style.minHeight=mr&&mr.top>br.bottom+20?Math.round(mr.top-br.bottom-12)+'px':'';};/* it covers the options under it down to "More options", so none shows through under a short list */
 const hide=()=>{list.hidden=true;lift();};
 const show=()=>{const q0=input.value.trim();list.textContent='';rows=[];at=-1;askTop();
  /* (24 Nov 2026, the author: "When you click the search bar, suggest 3 random locations (among cities and monuments) in the same style as the autocomplete")
     an empty box in use shows three places drawn at random from the search's first file (S.sample: at least one landmark), the same for as long as the box is in
     use; a new draw the next time it is entered */
  if(!norm(q0)&&document.activeElement===input&&S.ready){if(!SUG)SUG=S.sample(3);rows=SUG;}
  else if(!norm(q0)||q0.startsWith('/')){hide();return;}
  else{const bk=S.need(q0);if(bk)fetch(searchUrl(bk,nb())).then(r=>r.ok?r.json():null).catch(()=>null).then(rw=>{S.add(bk,rw);if(input.value.trim()===q0)show();});rows=S.find(q0,8);}
  if(!rows.length){if(!S.ready||bk){hide();return;} /* (not said while the names are still on their way) */const n=document.createElement('div');n.className='iso-search-none';n.textContent='No place of that name on the map yet';list.append(n);}
  rows.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','option');const n=document.createElement('span');n.textContent=e.name;const t=document.createElement('small');t.textContent=e.tag;b.append(n,t);b.addEventListener('pointerdown',ev=>ev.preventDefault());b.addEventListener('click',()=>go(i));list.append(b);});
  place();list.hidden=false;lift();mark(rows.length?0:-1);};
 const mark=i=>{at=i;[...list.querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-selected',k===i?'true':'false'));};
 const go=i=>{const e=rows[i],m=getMap();if(!e||!m||!m.goTo)return;if(m.tripEvents)FX.busy(true); /* (the fan turns until the map says the trip moves: the window event iso-trip) */if(m.goTo(e.x,e.y,e.zoom)===false){setTimeout(()=>go(i),400);return;}if(m.pin)m.pin([e.name,e.x,e.y,0,0,e.kind]);input.value=e.name;FX.sync();hide();input.blur();};
 input.addEventListener('input',show);input.addEventListener('focus',()=>{askTop();show();});input.addEventListener('blur',()=>{SUG=null;setTimeout(hide,150);});
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(rows.length){e.preventDefault();mark((at+(e.key==='ArrowDown'?1:rows.length-1))%rows.length);}}else if(e.key==='Enter'){e.preventDefault();if(input.value.trim().toLowerCase()==='/tiles'){/* a shortcut for the Map section's "Tile information on hover" (splat-map.mjs TILEINFO) */dispatchEvent(new Event('iso-tile-info'));input.value='';hide();input.blur();}else if(at>=0)go(at);}else if(e.key==='Escape'){hide();input.blur();}e.stopPropagation();});
 addEventListener('resize',()=>{if(!list.hidden)place();});if(window.visualViewport){visualViewport.addEventListener('resize',lift);visualViewport.addEventListener('scroll',lift);}return box;};
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(v==null)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='html')e.innerHTML=v;else e.setAttribute(k,v);}e.append(...kids);return e;};
// Which map: the whole world, coarse, or Italy and the Alps in detail. Kept in this browser; changing it loads the other.
let AREA='world';try{if(localStorage.getItem('iso-area')==='italy'&&/[?&]painted/.test(location.search))AREA='italy';}catch{} // Italy's own detailed map is the painted map: local only now
// The settings of the painted map: these replace the classic "More options" while it is shown.
const SETTINGS=[
 ['Area','select','area',[['world','The world (coarse)'],['italy','Italy and the Alps (detailed)']]],
 ['Hexagon grid','range','grid',[0,1,.05,.45]],
 ['White grid away from the sun','range','gridlite',[0,1,.05,.8]],
 ['Relief height','range','relief',[0,2,.05,1]],
 ['Cast shadows','range','scnshadow',[0,3,.1,1.9]],
 ['Hour of the day','range','hour',[4,20,.25,12.75]],
 ['Tilt-shift blur','range','tilt',[0,2,.05,1]],
 ['Town names','checkbox','towns',true],
 ['Waves and other motion','checkbox','waves',true],
 ['Ocean currents steer the waves','checkbox','currents',true]
];
// The world is now shown from finished picture tiles, in which relief, light, shadows and motion are already drawn, so its
// options are few and stand in the small panel itself; the style and format cards wait behind "More options" (the author,
// 17 Nov 2026: "Compact options in isometric does not contain the style and arrangement tiles, these remain in more options.
// The basic open options are: Pixel size, drop down, 1px (default), 2px, 4px. Grid size (slider) none, 1 hex, 4 hex, 16 hex
// (default), 64 hex ... Tilt-shift: checkbox"). ?painted in the address brings back the painted map with all of its options.
const PAINTED=/[?&]painted/.test(location.search),SPLAT_UI=!PAINTED,GRID_STOPS=[['none',0,64],['1 hex',.45,256],['4 hex',.45,128],['16 hex',.45,64],['64 hex',.45,32]]; // name, the grid's strength, a hexagon's width in screen pixels
// The badge in the corner: one hexagon, drawn in big pixels, holding the area of a hexagon at the level shown.
// The planet's 510.1 million square kilometres are shared by 4 x 4^k hexagons at level k (four pieces, each
// quartered k times), so that is the mean. The painted map gives the true area at the middle of the view instead (the projection stretches some places and shrinks others, up to three times), measured on the globe.
const GLYPH={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111','.':'000000000000010','K':'101101110101101','M':'101111111101101','m':'0000000000110101010110101','k':'100100101110101','i':'010000010010010','^':'110001010111000'};
let areaUnit='km';try{areaUnit=localStorage.getItem('iso-area-unit')==='mi'?'mi':'km';}catch{}
// Its proportions are those of a hexagon of the map: twice as wide as tall, the flat top half the width.
function badge(canvas,level,exact){const W=45,H=23,h=(H-1)/2,x=canvas.getContext('2d');canvas.width=W;canvas.height=H;x.clearRect(0,0,W,H);
 const km=exact>0?exact:510.1e6/4**(level+1),area=areaUnit==='mi'?km/2.589988:km,text=area>=1e6?(area/1e6).toFixed(area<1e7?1:0)+'M':area>=1e4?Math.round(area/1e3)+'K':area>=1e3?(area/1e3).toFixed(1)+'K':String(Math.round(area));
 // A hexagon in whole pixels: flat above and below, and sides that step one pixel across for each pixel down
 // (45 degrees), meeting in a single pixel at the left and at the right.
 const dot=(a,b,c)=>{x.fillStyle=c;x.fillRect(a,b,1,1);};
 for(let y=0;y<H;y++){const d=Math.abs(y-h);x.fillStyle='rgba(6,6,74,.62)';x.fillRect(d,y,W-2*d,1);if(y===0||y===H-1){x.fillStyle='#fff';x.fillRect(d,y,W-2*d,1);}else{dot(d,y,'#fff');dot(W-1-d,y,'#fff');}}
 // Letters three pixels wide, five tall (the m is five wide; the raised 2 is drawn small).
 const wide=ch=>ch==='m'?5:3,write=(t,y)=>{let w=-1;for(const ch of t)w+=wide(ch)+1;let px=Math.round((W-w)/2);for(const ch of t){const g=GLYPH[ch],n=wide(ch);if(g)for(let j=0;j<g.length;j++)if(g[j]==='1')dot(px+j%n,y+Math.floor(j/n),'#fff');px+=n+1;}};
 write(text,5);write(areaUnit==='mi'?'mi^':'km^',13);
 canvas.title='About '+Math.round(area).toLocaleString('en')+(areaUnit==='mi'?' square miles':' square kilometres')+': the area of one hexagon of the grid at the middle of the view. Click for '+(areaUnit==='mi'?'square kilometres':'square miles')+'.';}
// The heading in pixel letters (the author: "see the title Hexagonal Earth and subtitle in pixel font too ... the
// two should have different pixel sizes"). Two hand-made alphabets, only the letters these two lines use: a tall
// one with small letters for the title (five wide, seven tall, two more rows below for the g) and a small one of
// capitals for the line under it (five tall, mostly three wide). Each line is a canvas of one dot per pixel,
// shown enlarged with hard edges; the real heading stays in the page for readers and search, out of sight.
const TALL={H:'10001100011000111111100011000110001',E:'11111100001000011110100001000011111',e:'00000000000111010001111111000001110',x:'00000000001000101010001000101010001',a:'00000000000111000001011111000101111',
 g:'000000000001111100011000110001011110000101110',o:'00000000000111010001100011000101110',n:'00000000001011011001100011000110001',l:'01100001000010000100001000010001110',r:'00000000001011011001100001000010000',
 t:'00100001001111000100001000010100010',h:'10000100001011011001100011000110001',' ':'000000000000000000000'};
const SMALL={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',L:'100100100100111',M:'1000111011101011000110001',
 N:'10011101101110011001',O:'111101101101111',P:'110101110100100',S:'011100010001110',T:'111010010010010',X:'101101010101101','.':'00001',' ':'0000000000'};
function pixelLine(text,font,rows,scale){const widths=[...text].map(ch=>(font[ch]||'').length/(font===TALL&&ch==='g'?9:rows)),W=widths.reduce((a,w)=>a+w+1,0)+1,H=(font===TALL?9:rows)+1,c=el('canvas',{'aria-hidden':'true',class:'iso-pixel-line'}),x=c.getContext('2d');c.width=W;c.height=H;
 for(const [dx,dy,col] of [[1,1,'rgba(6,6,74,.7)'],[0,0,'#fff']]){let px=0;x.fillStyle=col;[...text].forEach((ch,i)=>{const g=font[ch],w=widths[i];if(g)for(let j=0;j<g.length;j++)if(g[j]==='1')x.fillRect(px+j%w+dx,Math.floor(j/w)+dy,1,1);px+=w+1;});}
 c.style.width=W*scale+'px';c.style.height=H*scale+'px';return c;}
export async function start(){
 document.body.classList.add('isometric');
 try{initAnalytics('/isometric/');}catch{}
 document.head.append(el('link',{rel:'stylesheet',href:'/isometric-home.css?v=iso-15'}));
 {const heading=document.getElementById('map-heading'),h1=heading.querySelector('h1'),sub=heading.querySelector('p');
  heading.prepend(el('div',{class:'iso-pixel-box'},pixelLine(h1.textContent.trim(),TALL,7,6),pixelLine(sub.textContent.trim().toUpperCase(),SMALL,5,3)));heading.classList.add('iso-pixel-heading');}
 const cards=await fetch('/home-cards.json?v=iso-1').then(r=>r.json()),intro=document.querySelector('.welcome-copy'),aside=document.getElementById('controls');
 const styleBox=el('div',{class:'style-presets iso','aria-label':'Map style options'}),layoutBox=el('div',{class:'layout-presets iso','aria-label':'Map format options'});
 for(const s of cards.styles){const a=el('a',{class:'style-preset-card',href:`/${s.id}/spaceship-earth/`,title:'Use '+s.name+' style','aria-label':s.name},el('img',{class:'style-thumb',loading:'lazy',decoding:'async',src:assetURL(s.src),srcset:s.srcset.split(', ').map(x=>assetURL(x)).join(', '),sizes:'86px',alt:'',width:240,height:136}),el('b',{text:s.name}));styleBox.append(a);}
 // Isometric is the first card of the row (the author, 18 Nov 2026: "isometric is the first option and is the default one").
 styleBox.prepend(el('button',{type:'button',class:'style-preset-card selected','aria-pressed':'true','aria-label':'Isometric',title:'Isometric style'},el('img',{class:'style-thumb',src:assetURL('maps/styles/isometric-240.webp?v=iso-1'),srcset:assetURL('maps/styles/isometric-240.webp?v=iso-1')+' 240w, '+assetURL('maps/styles/isometric-480.webp?v=iso-1')+' 480w',sizes:'86px',alt:'',width:240,height:136}),el('b',{text:'Isometric'})));
 // Abstract is the second card (20 Nov 2026): its own page, /abstract/ (abstract-home.mjs).
 styleBox.firstChild.after(el('a',{class:'style-preset-card',href:'/abstract/',title:'Use Abstract style','aria-label':'Abstract'},el('img',{class:'style-thumb',loading:'lazy',decoding:'async',src:assetURL('maps/styles/abstract-240.webp?v=abs-2'),srcset:assetURL('maps/styles/abstract-240.webp?v=abs-2')+' 240w, '+assetURL('maps/styles/abstract-480.webp?v=abs-2')+' 480w',sizes:'86px',alt:'',width:240,height:136}),el('b',{text:'Abstract'})));
 requestAnimationFrame(()=>{styleBox.scrollLeft=0;});
 // The arrangements (the author, 23 Nov 2026: "We're going to remove all the other options and just keep spaceship, which is the default, and flower word, which is
 // the second one, and felv"; then "Call Flower World as 'Infinite Honeycomb' (keep the same icon)"; 24 Nov, having tried both: enable Felv). Infinite
 // Honeycomb is the map's ?flower=1, Felv its ?felv=1 (splat-map.mjs, FLOWER and FV, read by the same rule): the choice is written into the address, so a
 // shared link keeps it, and remembered in this browser (iso-arrangement); the address wins over what is remembered; Spaceship Earth takes both out.
 {const Q=location.search,stored=(()=>{try{return localStorage.getItem('iso-arrangement')||'';}catch{return '';}})(),on=k=>new RegExp('[?&]'+k+'(?:=1)?(?:&|$)').test(Q),off=k=>new RegExp('[?&]'+k+'=0').test(Q),
   ARR=on('felv')?'felv':on('flower')?'flower':stored==='felv'&&!off('felv')?'felv':stored==='flower'&&!off('flower')?'flower':'spaceship',
   pick=a=>{if(window.__isoArrange){window.__isoArrange(a);return;} /* (24 Nov 2026: the map changes in place, zooming out and fading: splat-map.mjs setArrangement, which marks the card through 'iso-arrangement' only once it has changed: a change refused during a search's trip leaves the cards as they were. The page loads again only where that map is not running) */try{localStorage.setItem('iso-arrangement',a);}catch{}const u=new URL(location.href);u.searchParams.delete('flower');u.searchParams.delete('felv');if(a!=='spaceship')u.searchParams.set(a,'1');location.href=u.toString();},cardEls=[];
  for(const [id,a] of [['dymaxion','spaceship'],['bighex','flower'],['felv','felv']]){const l0=cards.layouts.find(x=>x.arrangement===id);if(!l0)continue;const l=id==='bighex'?{...l0,name:'Infinite Honeycomb'}:l0,here=ARR===a,
    b=el('button',{type:'button',class:'layout-preset-card'+(here?' selected':''),'aria-label':l.name,title:l.name+' format','aria-pressed':String(here),html:l.icon},el('b',{text:l.name}));
   b.addEventListener('click',()=>{if(!b.classList.contains('selected'))pick(a);});cardEls.push([b,a]);layoutBox.append(b);}
  addEventListener('iso-arrangement',e=>{for(const [b,a] of cardEls){const on=a===e.detail;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));}});}
 intro.after(el('div',{class:'preset-heading iso',text:'Map style'}),styleBox,el('div',{class:'preset-heading iso',text:'Map format'}),layoutBox);
 // The isometric settings, in the place of the classic ones.
 const settings=el('div',{class:'iso iso-settings'},el('h3',{class:'control-subheading',text:'Isometric view'}));
 const QUICK=AREA==='world'&&SPLAT_UI;if(QUICK)document.body.classList.add('iso-quick-on');
 for(const [label,kind,id,arg] of (QUICK?[]:SETTINGS)){let input;
  if(kind==='select'){input=el('select',{id:'iso-'+id});for(const [v,t] of arg)input.append(el('option',{value:v,text:t}));}
  else if(kind==='range')input=el('input',{id:'iso-'+id,type:'range',min:arg[0],max:arg[1],step:arg[2],value:arg[3]});
  else{input=el('input',{id:'iso-'+id,type:'checkbox'});input.checked=arg;if(id==='waves'||id==='currents'){try{const v=localStorage.getItem('iso-'+id);if(v!==null)input.checked=v==='1';}catch{}input.addEventListener('change',()=>{try{localStorage.setItem('iso-'+id,input.checked?'1':'0');}catch{}});}}
  const row=el('label',{class:kind==='checkbox'?'check':'iso-row'});if(kind==='checkbox')row.append(input,' '+label);else row.append(el('span',{text:label}),input);
  if(kind==='range'){const o=el('output',{text:String(arg[3])});input.addEventListener('input',()=>{o.textContent=(+input.value).toFixed(2).replace(/\.?0+$/,'');});row.append(o);}if(id==='area'){input.value=AREA;input.addEventListener('change',()=>{try{localStorage.setItem('iso-area',input.value);}catch{}location.hash='';location.reload();});}settings.append(row);}
 // Back to the map's own settings: what this browser saved for the painted map is forgotten and the page loads again
 // at the same place (the address keeps it).
 {const reset=el('button',{type:'button',id:'iso-reset-all',class:'iso-reset',text:'Reset settings',title:'Put every isometric setting back to its starting value'});reset.addEventListener('click',()=>{try{for(const k of ['site-world-page-1','site-italy-page-2','site-italy-page-naples-1','iso-waves','iso-currents','iso-tilt'])localStorage.removeItem(k);}catch{}location.reload();});settings.append(reset);}
 settings.append(el('p',{class:'iso-note',id:'iso-info'}));
 layoutBox.after(settings);
 // The three open options. The map reads its settings from inputs named iso-<setting>; the grid's strength and size and the
 // tilt-shift's amount are hidden inputs here, moved by the slider and the checkbox the visitor sees.
 if(QUICK){const hidden=(id,v)=>el('input',{id:'iso-'+id,type:'range',min:0,max:1024,step:.01,value:v,hidden:''}),hGrid=hidden('grid',.45),hHex=hidden('hex',64),hTilt=hidden('tilt',2),tell=e=>{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};
  const pixel=el('select',{id:'iso-pixel'});for(const [v,t] of [...(devicePixelRatio>=1.5?[['0.5','\u00bd px']]:[]),['1','1 px'],['2','2 px'],['4','4 px']])pixel.append(el('option',{value:v,text:t,...(v==='1'?{selected:''}:{})})); /* (half a pixel: a picture pixel to each of a sharp screen's own pixels, so twice the map in the window: the author, 18 Nov 2026, "Add a ½ pixel size option for higher resolution"; offered only where the screen has the pixels for it) */
  const grid=el('input',{id:'iso-gridsize',type:'range',min:0,max:4,step:1,value:3}),gridOut=el('output',{text:'16 hex'}),tilt=el('input',{id:'iso-tilton',type:'range',min:0,max:3,step:.05,value:1}), /* what the slider calls 100% is twice the first strength, and it goes to 300% (the author, 17 Nov 2026: "default the current tilt shift to what is now 200%. Then call that 100% and allow even more tilt"); the map's own value is twice the slider's */tiltOut=el('output',{text:'100%'}),showTilt=()=>{tiltOut.textContent=+tilt.value>0?Math.round(+tilt.value*100)+'%':'off';}; // (a slider, not a tick: the author, 17 Nov 2026, "make tilt shift setting a slider not a checkbox")
  // Place names can be switched off altogether (the author, 17 Nov 2026: "Add an option to disable labels altogether"); kept in this browser.
  const names=el('input',{id:'iso-names',type:'checkbox'});names.checked=true;try{if(localStorage.getItem('iso-names')==='0')names.checked=false;}catch{}names.addEventListener('change',()=>{try{localStorage.setItem('iso-names',names.checked?'1':'0');}catch{}});
  const showGrid=()=>{gridOut.textContent=GRID_STOPS[+grid.value][0];};
  // How strong the grid's lines are (the author, 17 Nov 2026: "we need to add grid visibility to the options. Its too faint in some moments"): from the faint line it always had to a plain dark one; kept in this browser.
  const gridOp=el('input',{id:'iso-gridop',type:'range',min:.2,max:1,step:.05,value:.45}),gridOpOut=el('output',{text:''});try{const v=+localStorage.getItem('iso-gridop');if(v>=.2&&v<=1)gridOp.value=v;}catch{}
  const strength=()=>+gridOp.value,showOp=()=>{gridOpOut.textContent=Math.round(strength()*100)+'%';};showOp();
  gridOp.addEventListener('input',()=>{showOp();try{localStorage.setItem('iso-gridop',gridOp.value);}catch{}if(+grid.value>0){hGrid.value=strength();tell(hGrid);}});
  grid.addEventListener('input',()=>{const g=GRID_STOPS[+grid.value];hGrid.value=g[1]?strength():0;hHex.value=g[2];showGrid();tell(hGrid);tell(hHex);});
  window.addEventListener('iso-map-ready',()=>{if(+grid.value>0&&strength()!==.45){hGrid.value=strength();tell(hGrid);}});
  tilt.addEventListener('input',()=>{hTilt.value=2*tilt.value;showTilt();tell(hTilt);try{localStorage.setItem('iso-tilt',tilt.value);}catch{}}); /* (20 Nov 2026, the author: "I am disabling tilt shift but the app doesnt remember it") kept in this browser, as the place names are */ try{const v=localStorage.getItem('iso-tilt');if(v!==null&&Number.isFinite(+v)){tilt.value=v;hTilt.value=2*v;showTilt();tell(hTilt);}}catch{}
  // The living things on the map (the author, 18 Nov 2026: "Add an option slider for boats from none to many"; "And a checkbox for "birds, clouds, etc" and animation"). The viewer reads
  // these three by their ids: iso-boats (0 none, 1 few, 2 some, 3 many), iso-sky (birds and clouds), iso-waves (everything that moves by itself: waves, the sea's ripple, river dots, boats).
  // With the animation off the other two are greyed.
  const BOATS=['none','few','some','many'],boats=el('input',{id:'iso-boats',type:'range',min:0,max:3,step:1,value:1}),boatsOut=el('output',{text:'few'}),sky=el('input',{id:'iso-sky',type:'checkbox'}),warp=el('input',{id:'iso-warp',type:'range',min:0,max:2,step:.1,value:.4}),warpOut=el('output',{text:'40%'}), /* (opens at 40% when nothing is stored: the author, 18 Nov 2026, "Set the default sea warp to 40%") */ /* the sea's warp apart from the waves: a strength, 0 off, 1 as it was when it was a tick, up to twice that (the author, 18 Nov 2026: "It's very good. But make it a slider to set it's strength"); off unless set, kept as iso-warp (an old stored '1' is the strength it had) */moving=el('input',{id:'iso-waves',type:'checkbox'});sky.checked=true;
  // The animation is the visitor's to switch on (the author, 17 Nov 2026: "If water is implemented why is it not live? Add a checkbox at least"): off until the tick is set, which is kept in this browser; ?water in the address sets it for that visit.
  // (18 Nov, later: on unless the visitor chose off, or the watchdog below switched it off for a slow device. The author: "animation on, with sea warp, wave crests and tilt shift seems to
  // work fine for my phone. I think we should let them on by default but keep an eye on FPS and if it drps significantly we uncheck it. If the user stills checks it then we keep it like
  // that." Two keys: iso-anim is the visitor's own choice, '1' or '0', and is always kept; iso-anim-auto is 'off' when the watchdog unticked it, which holds only while iso-anim is unset.)
  // (19 Nov 2026, the author: "Some people are complaining the app is slow or laggy ... At least we should keep animation off by default." So it is off again unless
  // the visitor ticked it, which is kept as iso-anim '1', or the address carries ?water. The watchdog below still unticks it on a slow device when it was switched on by ?water alone.)
  moving.checked=/[?&]water/.test(location.search);let autoOff=false;
  try{const b=localStorage.getItem('iso-boats');if(b!==null&&+b>=0&&+b<=3)boats.value=+b;if(localStorage.getItem('iso-sky')==='0')sky.checked=false;const an=localStorage.getItem('iso-anim');if(an==='1')moving.checked=true;else if(an==='0'&&!/[?&]water/.test(location.search))moving.checked=false;}catch{}
  const boatsRow=el('label',{class:'iso-row'},el('span',{text:'Boats'}),boats,boatsOut),skyRow=el('label',{class:'check'},sky,' Birds, clouds, etc'),warpRow=el('label',{class:'iso-row'},el('span',{text:'Sea warp'}),warp,warpOut),movingRow=el('label',{class:'check'},moving,' Animation (waves, boats, birds)'),showLife=()=>{boatsOut.textContent=BOATS[+boats.value]||'';warpOut.textContent=+warp.value>0?Math.round(+warp.value*100)+'%':'off';boats.disabled=sky.disabled=warp.disabled=!moving.checked;boatsRow.style.opacity=skyRow.style.opacity=warpRow.style.opacity=moving.checked?'':'.45';};showLife();
  boats.addEventListener('input',()=>{showLife();try{localStorage.setItem('iso-boats',boats.value);}catch{}});sky.addEventListener('change',()=>{try{localStorage.setItem('iso-sky',sky.checked?'1':'0');}catch{}});try{const v=localStorage.getItem('iso-warp');if(v!==null&&+v>=0&&+v<=2){warp.value=+v;showLife();}}catch{}warp.addEventListener('input',()=>{showLife();try{localStorage.setItem('iso-warp',warp.value);}catch{}});moving.addEventListener('change',()=>{showLife();try{if(autoOff)localStorage.setItem('iso-anim-auto','off');else localStorage.setItem('iso-anim',moving.checked?'1':'0');}catch{}});
  // The watchdog: while the animation runs and the visitor has not chosen, frames are counted a second at a time (not in the first eight seconds, nor while tiles are loading, nor across a
  // pause of the tab); three seconds in a row under twenty frames and it unticks Animation itself. Once the visitor has chosen either way it never acts again in this browser.
  window.addEventListener('iso-map-ready',()=>{const chosen=()=>{try{return localStorage.getItem('iso-anim')!==null;}catch{return true;}};if(chosen())return;const t0=performance.now();let last=t0,start=t0,frames=0,low=0;
   const tick=()=>{const now=performance.now(),g=window.ground3d;if(!moving.checked&&chosen())return;if(document.hidden||!moving.checked||now-t0<8000||now-last>500||(g&&g.busy&&g.busy())){frames=0;start=now;low=0;}
    else if(++frames&&now-start>=1000){low=frames*1000/(now-start)<20?low+1:0;frames=0;start=now;if(low>=3){if(chosen())return;autoOff=true;moving.checked=false;moving.dispatchEvent(new Event('change',{bubbles:true}));autoOff=false;window.__isoAutoOff=true;return;}}
    last=now;requestAnimationFrame(tick);};requestAnimationFrame(tick);},{once:true});
  // The light (the author, 18 Nov 2026: "the sunset mode and the night mode will appear as options ... as thumbnails, the way that style and arrangement appears on
  // the others"). Three small pictures; the viewer (splat-map.mjs) gives them their pictures, listens to them and marks the one in use.
  const lightBtn=(id,name)=>el('button',{type:'button','data-light':id,'aria-pressed':id==='day'?'true':'false'},el('img',{alt:'',width:96,height:54,loading:'lazy'}),el('span',{text:name}));
  const light=el('div',{class:'iso-light',id:'iso-light',role:'group','aria-label':'Light'},lightBtn('day','Day'),lightBtn('sunset','Sunset'),lightBtn('night','Night'));
  // The small panel is the light and the animation only; the rest waits at the top of "More options" (the author, 18 Nov 2026: "when it's in compact mode, it's just
  // that's the mode selection and the checkbox, and when you expand, those are the options on the top"). There too are the light's own adjustments, which the mask makes
  // cheap ("you can add that as one of the options in the menu of like shadow strength ... color tone ... the warm tones of the shadows and the bright side"): the viewer
  // reads iso-shade (how strongly the shadow tone is laid, 1 as drawn), iso-lwarm and iso-stone (the sunlit and the shadow tone turned cooler or warmer, -1 to 1).
  const slider=(id,min,max,step,value,key,show)=>{const i=el('input',{id,type:'range',min,max,step,value}),o=el('output',{text:''});try{const v=localStorage.getItem(key);if(v!==null&&+v>=min&&+v<=max)i.value=+v;}catch{}const put=()=>{o.textContent=show(+i.value);};put();i.addEventListener('input',()=>{put();try{localStorage.setItem(key,i.value);}catch{}});return [i,o];};
  const signed=v=>(v>0?'+':'')+Math.round(v*100),[shade,shadeOut]=slider('iso-shade',0,1.4,.02,1,'iso-shade',v=>Math.round(v*100)+'%'),[lwarm,lwarmOut]=slider('iso-lwarm',-1,1,.02,0,'iso-lwarm',signed),[stone,stoneOut]=slider('iso-stone',-1,1,.02,0,'iso-stone',signed);
  // (23 Nov 2026) The author: "night mode: put shadow strength at 140% and warmth at +100. Keep the default for the others." Each light keeps its own
  // Shadow strength and Light warmth while the page is open: Night starts at 140% and +100, Day and Sunset at what the sliders had. The map says when the
  // light changes (iso-mood). What this browser keeps (iso-shade, iso-lwarm) stays the day's.
  {const per={'':null,sunset:null,night:[1.4,1]};let cur='';const put=(i,v)=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));};
   addEventListener('iso-mood',e=>{const m=e.detail||'';if(m===cur)return;per[cur]=[+shade.value,+lwarm.value];cur=m;const day=per['']||[+shade.value,+lwarm.value],to=per[m]||day;put(shade,to[0]);put(lwarm,to[1]);try{localStorage.setItem('iso-shade',day[0]);localStorage.setItem('iso-lwarm',day[1]);}catch{}});}
  const quick=el('div',{class:'iso iso-quick'},light,movingRow);
  // The open panel in three groups that fold away, as the classic pages' panels do (the same <details>/<summary>, so they look the same), and a tick for each thing that moves (the author,
  // 18 Nov 2026: "The rest of the app has these collapsible menus so that we can organize the settings better. One of the settings I want to have more is different settings for different
  // animations. For example, turn off just the warp or turn off just the foam layer ... I think it's important, even as a diagnostic to figure out what's causing a bug"). Each tick is
  // iso-an-<name>, on unless switched off, kept in this browser under the same name; the viewer reads them through `an(name)`. The master tick (Animation, in the small panel) still
  // switches everything. Which groups are open is kept too.
  const AN=[['waves','Sea waves'],['foam','Foam at shores'],['rivers','River dots'],['warp','Sea warp'],['boats','Boats'],['wakes','Wakes'],['birds','Birds'],['clouds','Clouds and their shadows'],['aircraft','Aircraft']],anRow={},anTicks=[];
  for(const [n,label] of AN){const t=el('input',{id:'iso-an-'+n,type:'checkbox'});t.checked=true;try{if(localStorage.getItem('iso-an-'+n)==='0')t.checked=false;}catch{}t.addEventListener('change',()=>{try{localStorage.setItem('iso-an-'+n,t.checked?'1':'0');}catch{}});anTicks.push(t);anRow[n]=el('label',{class:'check'},t,' '+label);}
  const sec=(key,title,open,...kids)=>{const d=el('details',{class:'iso iso-more'},el('summary',{text:title}),...kids);try{const v=localStorage.getItem('iso-sec-'+key);if(v!==null)open=v==='1';}catch{}d.open=open;d.addEventListener('toggle',()=>{try{localStorage.setItem('iso-sec-'+key,d.open?'1':'0');}catch{}});return d;};
  const animBox=el('div',{class:'iso-an'},anRow.waves,anRow.foam,anRow.rivers,anRow.warp,warpRow,anRow.boats,boatsRow,anRow.wakes,anRow.birds,anRow.clouds,anRow.aircraft),greyAnim=()=>{for(const t of anTicks)t.disabled=!moving.checked;animBox.style.opacity=moving.checked?'':'.45';};greyAnim();moving.addEventListener('change',greyAnim);
  // (23 Nov 2026) The author: "keep the dev site with the new tiles by default. Add a small dropdown hidden in the map section that allows you to see v1 tiles."
  // Only on this computer's preview (the new tiles are not published): the choice is kept in this browser as iso-tiles and the page loads again with it.
  // (23 Nov 2026, later) The author: "behind a switch at first and then I'll tell you to switch the default". The choice is for everyone now: on the live site v1 (the default) or v2 (the release of
  // the new tiles on the image host); on this computer's preview also the dev set of plain files (the default there). Kept in this browser as iso-tiles (v1, v2; on localhost dev, v1, rel); the
  // viewer (splat-map.mjs, PICK) reads it, and ?set=v1 / ?set=v2 in the address win over it. Choosing loads the page again without any ?set=.
  const tilesRow=(()=>{const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),q=(location.search.match(/[?&]set=([a-z0-9]+)/)||[])[1]||'';let ls='';try{ls=localStorage.getItem('iso-tiles')||'';}catch{}
   const now=q==='v1'||q==='v2'?q:q?'':local?(ls==='v1'?'v1':ls==='rel'?'v2':'dev'):ls==='v1'?'v1':'v2',s=el('select',{id:'iso-tiles','aria-label':'Tiles'},el('option',{value:'v1',text:local?'v1 (live)':'v1'}),el('option',{value:'v2',text:local?'v2 (release)':'v2 (new)'}),...(local?[el('option',{value:'dev',text:'dev (new, local files)'})]:[]),...(now?[]:[el('option',{value:'',text:'set='+q})]));s.value=now;
   s.addEventListener('change',()=>{if(!s.value)return;try{localStorage.setItem('iso-tiles',local&&s.value==='v2'?'rel':s.value);}catch{}const u=new URL(location.href);u.searchParams.delete('set');if(u.search===location.search)location.reload();else location.replace(u.pathname+u.search+u.hash);});return el('label',{class:'iso-row'},el('span',{text:'Tiles'}),s);})();
  // (23 Nov 2026) The author: "lets replace the tile information layer with a check saying "tile information on hover" which adds an informational status bar on the bottom
  // saying info about where you mouse is". The tick is iso-tileinfo (this computer's preview only); the viewer (splat-map.mjs) reads it, keeps it in this browser under the
  // same name, shows the bar, and sets the tick when Shift+T, ?tileinfo or "/tiles" in the search box switch it.
  // (23 Nov 2026) The author: "in the closest zoom, we could show a lot more layers. In fact we can even have a slider for more or less labels". iso-density, -2 (fewer) to 2
  // (more), each whole step doubling the names; the viewer reads it (splat-map.mjs `names`, dist/map-labels.mjs); kept in this browser. Then, having tried it: "Make the fewest now the
  // default and renormalize the slider to allow even fewer" (the viewer takes 2 off, so the middle is what the fewest was), and of the names' size, "keep font size default to 100%.
  // But allow the text sizes to be 75% of the pixel": iso-labelsize, 50%, 75% or 100% (the default: a font pixel as large as a picture pixel on the screen).
  const [dens,densOut]=slider('iso-density',-2,2,.5,0,'iso-density',v=>v<0?'fewer':v>0?'more':'usual'),densRow=el('label',{class:'iso-row'},el('span',{text:'Labels'}),dens,densOut),[lsize,lsizeOut]=slider('iso-labelsize',.5,1,.25,1,'iso-labelsize',v=>Math.round(v*100)+'%'),lsizeRow=el('label',{class:'iso-row'},el('span',{text:'Label size'}),lsize,lsizeOut);
  const infoRow=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?(()=>{const t=el('input',{id:'iso-tileinfo',type:'checkbox'});try{t.checked=localStorage.getItem('iso-tileinfo')==='1'||/[?&]tileinfo/.test(location.search);}catch{}return el('label',{class:'check'},t,' Tile information on hover');})():null;
  const secMap=sec('map','Map',true,el('label',{class:'iso-row'},el('span',{text:'Pixel size'}),pixel),el('label',{class:'iso-row'},el('span',{text:'Grid size'}),grid,gridOut),el('label',{class:'iso-row'},el('span',{text:'Grid strength'}),gridOp,gridOpOut),el('label',{class:'iso-row'},el('span',{text:'Tilt-shift'}),tilt,tiltOut),el('label',{class:'check'},names,' Place names'),densRow,lsizeRow,...(tilesRow?[tilesRow]:[]),...(infoRow?[infoRow]:[]),hGrid,hHex,hTilt),
   secLight=sec('light','Light',false,el('label',{class:'iso-row'},el('span',{text:'Shadow strength'}),shade,shadeOut),el('label',{class:'iso-row'},el('span',{text:'Light warmth'}),lwarm,lwarmOut),el('label',{class:'iso-row'},el('span',{text:'Shadow tone'}),stone,stoneOut),(()=>{const t=el('input',{id:'iso-torch',type:'checkbox'});t.checked=true;try{if(localStorage.getItem('iso-torch')==='0')t.checked=false;}catch{}t.addEventListener('change',()=>{try{localStorage.setItem('iso-torch',t.checked?'1':'0');}catch{}});return el('label',{class:'check'},t,' Flashlight at night (drag it to aim)');})(),el('p',{class:'iso-hint',text:'Shadow and tone sliders act at sunset and at night.'})),
   // The Animation group comes first and its heading is the master switch itself, a tick where the others have a triangle (the author, 18 Nov 2026: "put animation above map options, hide
   // the Animation checkbox and turn the Animation triangle in the toggle itself, with a checkbox instead of the triangle"): ticked, animation is on and the group is open; unticked, off
   // and folded. It is the same state as the small panel's tick (iso-waves), whose row is not shown while the panel is open.
   master2=el('input',{type:'checkbox',id:'iso-waves-2',tabindex:'-1'}),sumAnim=el('summary',{},master2,' Animation'),secAnim=el('details',{class:'iso iso-more iso-anim'},sumAnim,animBox),syncAnim=()=>{master2.checked=moving.checked;secAnim.open=moving.checked;};
  syncAnim();moving.addEventListener('change',syncAnim);movingRow.classList.add('iso-master');
  sumAnim.addEventListener('click',e=>{e.preventDefault();moving.checked=!moving.checked;moving.dispatchEvent(new Event('change',{bubbles:true}));});
  intro.after(quick);quick.after(secAnim,secMap,secLight);
  intro.after(searchBox(()=>SEARCH_MAP));
  // Feedback (the author, 18 Nov 2026: "Feedback can be a simple X / Bluesky link that comes with my @avsa handle"): each link opens a new post addressed to him, with the link of the view being looked at.
  {const fb=(name,url,who)=>{const a=el('a',{href:'#',target:'_blank',rel:'noopener',text:name});a.addEventListener('click',()=>{a.href=url+encodeURIComponent(who+' '+location.href);});a.href=url+encodeURIComponent(who+' ');return a;};
   secLight.after(el('p',{class:'iso iso-more iso-note iso-feedback'},'Feedback: tell @avsa on ',fb('X','https://x.com/intent/post?text=','@avsa'),' or ',fb('Bluesky','https://bsky.app/intent/compose?text=','@avsa.eth.xyz')));}
  // what this browser saved is put back by the map when it starts; the visible controls then follow the hidden ones
  window.addEventListener('iso-map-ready',()=>{const gv=+hGrid.value,hv=+hHex.value;let best=3;if(gv<=0)best=0;else{let bd=1e9;for(let n=1;n<GRID_STOPS.length;n++){const d=Math.abs(Math.log(GRID_STOPS[n][2]/hv));if(d<bd){bd=d;best=n;}}}grid.value=best;showGrid();tilt.value=Math.min(3,+hTilt.value/2);showTilt();},{once:true});}
 // "More options" opens and closes the panel as it does on the classic pages.
 const more=document.getElementById('customize'),close=document.getElementById('collapse-customize'),open=on=>{document.body.classList.toggle('customizing',on);more.setAttribute('aria-expanded',String(on));};
 more.addEventListener('click',()=>open(!document.body.classList.contains('customizing')));close.addEventListener('click',()=>open(false));
 // The map itself, in the stage, and the site's own zoom tools.
 const stage=document.getElementById('stage');stage.prepend(el('canvas',{id:'iso-c','aria-label':'Interactive isometric pixel map of the world'}));
 stage.append(el('canvas',{id:'iso-labels','aria-hidden':'true',style:'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'}),el('div',{id:'iso-north',title:'North',style:'position:fixed;right:22px;bottom:86px;width:44px;height:44px;pointer-events:none;display:none;z-index:3',html:'<svg viewBox="-22 -22 44 44" width="44" height="44"><circle r="20" fill="rgba(6,6,74,.62)" stroke="#fff" stroke-width="1"/><g id="iso-northArrow"><path d="M0 -16 L6 7 L0 3 L-6 7 Z" fill="#fff"/></g></svg>'}));
 const hexBadge=el('canvas',{id:'iso-hex',role:'button',tabindex:'0','aria-label':'Area of one hexagon at this zoom; click to switch between square kilometres and square miles'});stage.append(hexBadge);let badgeLevel=-1,badgeKm=0,badgeSig='';
 hexBadge.addEventListener('click',()=>{areaUnit=areaUnit==='mi'?'km':'mi';try{localStorage.setItem('iso-area-unit',areaUnit);}catch{}if(badgeLevel>=0)badge(hexBadge,badgeLevel,badgeKm);});
 // 100% is the 512 level at its own size, one art pixel to one screen pixel.
 const LEAN=AREA!=='italy'&&!/[?&](painted|oldmap|splat=v1)/.test(location.search),startMap=(await import(LEAN?'./splat-map.mjs?v=102':'./diorama-map.mjs?v=70')).start;
 const value=document.getElementById('zoom-value'),map=await startMap({prefix:'iso-',base:'/',hash:'map=',store:'site-',search:AREA==='italy'?'':'?world'+((location.search.match(/[?&]splat=v\d+/)||[''])[0].replace('?','&'))+(/[?&]painted/.test(location.search)?'&painted':'')+((location.search.match(/[?&]turn=\dh?/)||[''])[0].replace('?','&')),image:assetURL,snapshots:true,onView:(v,level,ground,km,place)=>{if(place)notePlace(place.x,place.y,level,place.zoomFor(Math.max(2,level)),'/assets/diorama-pixel-world/x4w/heights/places-splat.json?v=5');value.textContent=Math.round(v.s*100)+'%';const sig=level+'|'+(km>0?km.toPrecision(2):'');if(sig!==badgeSig){badgeSig=sig;badgeLevel=level;badgeKm=km;badge(hexBadge,level,km);}}}),show=()=>{};window.dispatchEvent(new Event('iso-map-ready'));
  SEARCH_MAP=map; // (the search box asks it for the names and jumps with it)
  {const ts=map.tileSet&&map.tileSet(),sel=document.getElementById('iso-tiles');if(ts&&ts.fellBack&&sel){const op=sel.querySelector('option[value="v2"]');if(op)op.textContent='v2 (cannot be reached: showing v1)';}} /* (23 Nov 2026: the release's pointer could not be read, so the viewer shows v1; the choice says so) */
 // The numbers beside the sliders say what the map really has (its own starting values, or what this browser saved).
 for(const row of settings.querySelectorAll('.iso-row')){const i=row.querySelector('input[type=range]'),o=row.querySelector('output');if(i&&o)o.textContent=(+i.value).toFixed(2).replace(/\.?0+$/,'');}
 // A small sign while the map is still fetching or painting what the view shows (after a third of a second, so that
 // quick loads do not flicker it): the view may be coarse or about to change, and the reader should know why.
 {const busy=el('div',{id:'iso-busy','aria-live':'polite',text:'Loading…',style:'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);padding:5px 12px;border-radius:999px;background:rgba(6,6,74,.72);color:#fff;font:600 12px/1.2 system-ui,sans-serif;letter-spacing:.04em;pointer-events:none;opacity:0;transition:opacity .2s;z-index:4'});stage.append(busy);let since=0;setInterval(()=>{const b=map.busy&&map.busy();if(!b)since=0;else if(!since)since=performance.now();busy.style.opacity=b&&performance.now()-since>330?'1':'0';},120);}
 // The picture as it shows, with the names: for the download.
 // The title fades away slowly once the visitor starts moving the map (the author, 17 Nov 2026: "slowly fade the title out once
 // I start panning and zooming"). It stays away until the page is opened again. The picture export still draws it.
 {const hd=document.getElementById('map-heading'),v0=[map.view.x,map.view.y,map.view.s];let touched=false;const touch=e=>{if(!(e.target instanceof Element)||!e.target.closest('aside'))touched=true;};
  addEventListener('pointerdown',touch,true);addEventListener('wheel',touch,{capture:true,passive:true});
  const watch=setInterval(()=>{if(!touched){v0[0]=map.view.x;v0[1]=map.view.y;v0[2]=map.view.s;return;}const v=map.view;if(Math.abs(Math.log(v.s/v0[2]))>.04||Math.hypot(v.x-v0[0],v.y-v0[1])*v.s>.25){clearInterval(watch);hd.style.transition='opacity 2.4s ease';hd.style.opacity='0';hd.style.pointerEvents='none';}},200);}
 map.snapshot=()=>{const c=el('canvas'),x=c.getContext('2d');c.width=map.canvas.width;c.height=map.canvas.height;x.drawImage(map.canvas,0,0);x.drawImage(map.labels,0,0,c.width,c.height);return c;};
 document.getElementById('zoom-in').addEventListener('click',()=>map.zoomBy(2));document.getElementById('zoom-out').addEventListener('click',()=>map.zoomBy(.5));document.getElementById('fit').addEventListener('click',()=>map.zoomBy(1e-6));
 // Download, where the classic pages have it: at the foot of the options panel, a format above the button. The
 // view as it is, enlarged with hard pixels, with the site's heading, the tilt-shift and the area badge.
 // (21 Nov 2026) The lean viewer's download is a small menu (the author: "the first time you click the download button, it will actually say download options, and then you click and
 // you open our little drop down saying download PNG, download GIF, or embed image"). The size of the hard pixels, 2x or 4x, is a choice at the foot of the menu, kept in this browser.
 // (22 Nov 2026) The author took the non-commercial share-alike notice back: downloads carry CC BY 4.0 and the source credits, so the data can be reused (games and the like).
 // Before that, under the button, the licence of the pictures (the author, 21 Nov 2026: "make the tiles Creative Commons non-commercial attribution share alike ... the notice will probably go near
 // the download button ... under it"). It covers the pictures this map gives (downloads and embeds), not the site's code; the data credits are those the sources ask for (LICENSE).
 const lean=!!map.exportPic,scale=el('select',{id:'iso-export-scale','aria-label':'Export format'},...[['2','Current view - PNG Medium'],['4','Current view - PNG High']].map(([value,text])=>el('option',{value,text}))),save=el('button',{id:'iso-download',type:'button',class:'accent','aria-label':lean?'Download options':'Download map','aria-haspopup':lean?'menu':null,'aria-expanded':lean?'false':null,text:lean?'Download options':'Download'});
 let K2=2;try{if(localStorage.getItem('iso-export-px')==='4')K2=4;}catch{}
 const item=(kind,title,small)=>el('button',{type:'button',role:'menuitem',class:'iso-dl-item','data-kind':kind},el('b',{text:title}),el('small',{text:small})),
  sizeBtn=k=>el('button',{type:'button',class:'iso-dl-size','data-k':String(k),'aria-pressed':String(K2===k),text:k+'\u00d7'}),
  menu=lean?el('div',{class:'iso-dl-menu',id:'iso-dl-menu',role:'menu',hidden:''},item('png','Download PNG','The view as it is now, in hard pixels'),item('gif','Download GIF','Five seconds of the moving map, looping'),item('embed','Embed image','A code to put this view on another page'),el('div',{class:'iso-dl-sizes'},el('span',{text:'Pixel size'}),sizeBtn(2),sizeBtn(4))):null,
  licence=el('p',{class:'iso-licence',html:'Pictures of this map: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener">CC BY 4.0</a>, Hexagonal Earth by Alex Van de Sande. <span class="iso-credits">Data: NASA Earth Observatory and GEBCO, Natural Earth, HydroSHEDS (WWF), GeoNames, GHSL (European Commission), Holdridge life zones (UNEP-WCMC).</span>'});
 aside.append(el('div',{class:'aside-export iso'},el('div',{class:'export-split'},save,...(lean?[]:[el('label',{class:'export-resolution'},el('span',{text:'File format'}),scale)])),...(menu?[menu]:[]),licence));{const f=document.querySelector('.iso-feedback');if(f){f.classList.remove('iso-more');licence.before(f);}} /* (23 Nov 2026, the author: "move the feedback link to below download options, above the cc by notice") */
 // The lean viewer's download (the author, 18 Nov 2026: "PNG 2x, PNG 4x, GIF 2x, GIF 4[x] ... what's on screen right now ... to the nearest pixel, so meaning that you're
 // actually downloading true pixels ... Double PNG is the ... default, and ... if you select a GIF, it will download an animated version, like maybe 5 seconds looping"):
 // the viewer draws the window again with one picture pixel to a pixel (`exportPic`), enlarged here two or four times with hard pixels. The GIF is fifty of those taken
 // over five seconds (the water, boats and sky as they move; a still picture if the animation is off).
 const give=(blob,name)=>{const a=el('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);};
 // After the file is handed over the browser takes a moment to show or save it, a few seconds on a phone (the author, 18 Nov 2026: "it says recording for a little bit and then it's back at download again. It actually downloads after a few seconds ... disable the download button for some seconds, saying 'downloading..'"): the button stays off and says so until then.
 const settle=ms=>{save.textContent='Downloading\u2026';return new Promise(r=>setTimeout(r,ms));};

 const showMenu=on=>{if(!menu)return;menu.hidden=!on;save.setAttribute('aria-expanded',String(on));if(on)(menu.querySelector('.iso-dl-item')||menu).focus();};
 if(menu){document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==save)showMenu(false);});menu.addEventListener('keydown',e=>{if(e.key==='Escape'){showMenu(false);save.focus();}});
  for(const b of menu.querySelectorAll('.iso-dl-size'))b.addEventListener('click',()=>{K2=+b.dataset.k;for(const o of menu.querySelectorAll('.iso-dl-size'))o.setAttribute('aria-pressed',String(o===b));try{localStorage.setItem('iso-export-px',String(K2));}catch{}});
  for(const b of menu.querySelectorAll('.iso-dl-item'))b.addEventListener('click',()=>{showMenu(false);const k=b.dataset.kind;if(k==='embed')import('./iso-embed-builder.mjs?v=1').then(m=>m.openEmbedBuilder(map));else exportIso(k==='gif',K2);});}
 if(lean)save.addEventListener('click',e=>{e.stopImmediatePropagation();if(save.disabled)return;showMenu(menu.hidden);},true);
 async function exportIso(gif,K){const label=save.textContent;save.disabled=true;const place=map.nearName?String(map.nearName()||'').replace(/[\\/:*?"<>|]/g,' ').trim():'',lt=map.lightName?map.lightName():'day',fname='hexagonal earth - Isometric'+(place?' '+place:'')+(lt==='sunset'?' at sunset':lt==='night'?' at night':'');
  try{if(!gif){const src=map.exportPic(),out=el('canvas'),x=out.getContext('2d');out.width=src.width*K;out.height=src.height*K;x.imageSmoothingEnabled=false;x.drawImage(src,0,0,out.width,out.height);const blob=await new Promise(done=>out.toBlob(done,'image/png'));give(blob,fname+'.png');window.__isoExport={width:out.width,height:out.height,bytes:blob.size,kind:'png'};await settle(1500);return;}
   const N=50,STEP=100,frames=[];let w=0,h=0;for(let i=0;i<N;i++){const t0=performance.now(),src=map.exportPic();if(!i){w=src.width;h=src.height;}if(src.width!==w||src.height!==h)break; /* (the window or the zoom changed: stop with what there is) */frames.push(src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data);save.textContent='Recording '+Math.ceil((N-i)*STEP/1000)+' s';await new Promise(r=>setTimeout(r,Math.max(0,STEP-(performance.now()-t0))));}
   save.textContent='Making the GIF\u2026';await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60))); /* (a painted frame first: the encoding holds the page for a moment) */const {gifFromFrames}=await import('./gif-lite.mjs?v=1'),blob=gifFromFrames(frames,w,h,{scale:K,delay:STEP});give(blob,fname+'.gif');window.__isoExport={width:w*K,height:h*K,bytes:blob.size,kind:'gif',frames:frames.length};await settle(4500);
  }finally{save.disabled=false;save.textContent=label;}}
 save.addEventListener('click',async()=>{save.disabled=true;try{await document.fonts.ready;const src=map.snapshot(),K=+scale.value||2,W=src.width*K,H=src.height*K,out=el('canvas'),x=out.getContext('2d');out.width=W;out.height=H;
   x.imageSmoothingEnabled=false;x.drawImage(src,0,0,W,H);
   // The lean viewer draws its own tilt-shift (it follows height) and its water on canvases of their own: map, water, the soft picture, then the names.
   const lay=map.layers&&map.layers();if(lay){x.clearRect(0,0,W,H);x.drawImage(map.canvas,0,0,W,H);if(lay.warp){const f=W/innerWidth;x.drawImage(lay.warp.c,lay.warp.left*f,lay.warp.top*f,lay.warp.w*f,lay.warp.h*f);}for(const c of lay.over)if(c.width)x.drawImage(c,0,0,W,H);if(lay.tilt&&lay.tilt.width){x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(lay.tilt,0,0,W,H);x.imageSmoothingEnabled=false;}x.drawImage(map.labels,0,0,W,H);}
   // The same eight bands of blur as on the page, each laid over the last.
   const tilt=+(document.getElementById('iso-tilt')||{value:0}).value,px=W/innerWidth;if(tilt>0&&!lay)for(const side of ['top','bottom'])for(const [reach,blur] of [[22,.6],[16,.9],[10,1.3],[5,1.8]]){const h=Math.round(H*reach/100),y=side==='top'?0:H-h,band=el('canvas');band.width=W;band.height=h;band.getContext('2d').drawImage(out,0,y,W,h,0,0,W,h);x.save();x.beginPath();x.rect(0,y,W,h);x.clip();x.filter=`blur(${(blur*tilt*px).toFixed(2)}px)`;x.drawImage(band,0,y);x.restore();}
   // The heading, as the page sets it.
   for(const c of document.querySelectorAll('#map-heading .iso-pixel-line')){const r=c.getBoundingClientRect();x.imageSmoothingEnabled=false;x.drawImage(c,r.left*px,r.top*px,r.width*px,r.height*px);}
   for(const node of document.querySelectorAll('#map-heading:not(.iso-pixel-heading) h1, #map-heading:not(.iso-pixel-heading) p')){const r=node.getBoundingClientRect(),cs=getComputedStyle(node);if(!r.width||cs.display==='none')continue;x.save();x.font=`${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize)*px}px ${cs.fontFamily}`;if('letterSpacing' in x)x.letterSpacing=(parseFloat(cs.letterSpacing)||0)*px+'px';x.textBaseline='alphabetic';x.fillStyle='#fff';x.shadowColor='rgba(6,6,74,.75)';x.shadowBlur=10*px;x.shadowOffsetY=px;
    const text=cs.textTransform==='uppercase'?node.textContent.toUpperCase():node.textContent,m=x.measureText(text),asc=m.fontBoundingBoxAscent??parseFloat(cs.fontSize)*px*.8,desc=m.fontBoundingBoxDescent??0;x.fillText(text,r.left*px,(r.top+r.height/2)*px+(asc-desc)/2);x.restore();}
   {const r=hexBadge.getBoundingClientRect();x.imageSmoothingEnabled=false;x.drawImage(hexBadge,r.left*px,r.top*px,r.width*px,r.height*px);}
   const blob=await new Promise(done=>out.toBlob(done,'image/png')),a=el('a',{href:URL.createObjectURL(blob),download:'hexagonal-earth-isometric.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);window.__isoExport={width:W,height:H,bytes:blob.size};
  }finally{save.disabled=false;}});
 // Tilt-shift, the miniature look, as the earlier tile map had it: the far and the near edge of the picture are out
 // of focus. Four bands from each edge, each reaching less far in than the last and laid over the others, so the blur
 // builds up in steps toward the edge. They blur what is behind them (the map, not the names), so nothing is drawn twice.
 if(!map.ownTilt){const tilt=document.getElementById('iso-tilt'),bands=[],lab=document.getElementById('iso-labels'); // (the bands go just under the names, so over the map and over the waves, clouds and birds drawn on it)
  // How far the soft bands reach (the author, 17 Nov 2026, marking a phone screenshot): the top one a fifth of the way down; the
  // bottom one from a little above the options panel, following it, so putting the panel away gives the sharp middle more room.
  // Where the panel is only a card in a corner (a wide window), the bottom band keeps a fixed fifth.
  for(const side of ['top','bottom'])for(const [part,blur] of [[1,.6],[.73,.9],[.45,1.3],[.23,1.8]]){const d=el('div',{class:'tilt-band',style:`position:fixed;left:0;right:0;${side}:0;pointer-events:none`});d.dataset.blur=blur;d.dataset.part=part;d.dataset.side=side;lab.before(d);bands.push(d);}
  const panel=document.getElementById('controls');
  const set=()=>{const k=+tilt.value,H=innerHeight;let low=H*.2;if(panel&&!document.body.classList.contains('customizing')){const r=panel.getBoundingClientRect();if(r.width>innerWidth*.6&&r.height)low=Math.max(H*.1,Math.min(H*.6,H-Math.min(r.top,H-34)+H*.07));}
   for(const d of bands){const b=d.dataset.blur*k;d.style.height=((d.dataset.side==='top'?H*.2:low)*d.dataset.part).toFixed(1)+'px';d.style.backdropFilter=d.style.webkitBackdropFilter=b>0?`blur(${b.toFixed(2)}px)`:'none';d.style.display=b>0?'':'none';}};
  tilt.addEventListener('input',set);addEventListener('sheet-move',set);addEventListener('resize',set);set();}
 // The painted map has one way of looking: the site's rotation dial steps aside.
 {const dial=document.getElementById('rotate-dial');if(dial)dial.style.display='none';}
 stage.addEventListener('wheel',()=>requestAnimationFrame(show),{passive:true});show();
 return map;
}
