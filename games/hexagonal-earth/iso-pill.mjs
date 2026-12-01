// The context pill (24 Nov 2026). The author: "a little ... bottom pill. It will appear on the bottom when we are the desktop ... above the search bar is
// better on mobile. It'll be like a tiny rounded corner [pill] on the bottom that will give us messages and will be clickable ... Whenever we find something
// that it's a good context to add, we will use the little [pill] box. Tells you a message, you click it and it does something."
//
// One pill at a time. `contextTick(ctx, act)` is called by the map a few times a second with what it knows (the arrangement, whether the zoom is at the
// arrangement's limit, the place under the eye in the file's frame, the zoom); the first rule of RULES that fits and has not been put away is shown.
// Clicking a pill does its thing and puts it away; the small x puts it away without doing anything. Put away = for this visit (sessionStorage).
// To add a place (the author: "later I will try to collect every city"), add a row to PLACES: [name, file x, file y, reach, text, link]. The file's
// x and y are those of the names data (assets/diorama-pixel-world/x4w/heights/places-splat.json, towns: [name, x, y, ...]); reach is in the same units
// (a big hexagon is 512 from its middle to a corner).
// A row without a link is a note: a click only puts it away (24 Nov 2026, the author: "Washington monument coming soon").
export const PLACES=[
 ['Rio de Janeiro',458.68,428.19,14,'See all of Rio in pixel art at tinyrj.com','https://tinyrj.com'],
 /* (26 Nov 2026, the author: "when zooming in SF or NYC, like in Rio, show a pull for visiting that particular website"; the list of such maps: diagnostics/diorama/references/isometric-cities/ISOMETRIC-CITIES.md) */
 ['San Francisco',-19.95,-146.36,5,'See all of San Francisco in pixel art at sf.isopolis.city','https://sf.isopolis.city'],
 ['New York City',29.67,151.67,6,'See all of New York in pixel art at isometric.nyc','https://isometric.nyc'],
 /* (26 Nov 2026, the author: "Can we start the pipeline with the others? 1) pick from the list of isometric cities 2) add a link to it using the floating pill") */
 ['Los Angeles',20.75,-133.59,6,'See all of Los Angeles in pixel art at isometric.la','https://isometric.la'],
 ['Philadelphia',36.15,144.98,5,'See all of Philadelphia in pixel art at pixelphilly.sstirling.com','https://pixelphilly.sstirling.com'],
 ['Detroit',16.96,103.04,5,'See all of Detroit in pixel art at tinydetroit.com','https://tinydetroit.com'],
 ['Miami',148.08,105.7,5,'See all of Miami in pixel art at isometric.miami','https://isometric.miami'],
 ['Seattle',-93.98,-107.38,5,'See all of Seattle in pixel art at isometricseattle.fun','https://isometricseattle.fun'],
 ['Milwaukee',8.51,76.12,5,'See all of Milwaukee in pixel art at tinymke.com','https://tinymke.com'],
 /* (27 Nov 2026, the author: "Do Berlin, London and Paris next") */
 ['Berlin',-438.64,375.17,6,'See all of Berlin in pixel art at pixelberlin.com','https://pixelberlin.com'],
 ['London',-361.15,429.33,7,'See all of London in pixel art at tiny.london','https://tiny.london'],
 ['Paris',-385.24,440.85,6,'See all of Paris in pixel art at tiny.paris','https://tiny.paris'],
 /* ALL-CITIES-START (27 Nov 2026, the author: "Add all isometric cities as links in pills."): written by scripts/iso-pill-rows.py from the list of other makers' maps; do not edit by hand */
 ["Ede",-396.95,405.25,3,"See Ede as an isometric map at jewilmeer.github.io","https://jewilmeer.github.io/isometric-ede/"],
 ["Ericeira",-418.1,554.6,3,"See Ericeira as an isometric map at ericeira.com","https://ericeira.com/map"],
 ["Leuven",-394.7,416.91,3,"See Leuven as an isometric map at leuven.exe.xyz","https://leuven.exe.xyz/"],
 ["León",-406.93,516.34,3,"See León as an isometric map at enrique-am.github.io","https://enrique-am.github.io/simleon/"],
 ["Luxembourg",-407.83,420.66,3,"See Luxembourg as an isometric map at isometric.lu","https://isometric.lu/"],
 ["Monnickendam",-391.85,404.4,3,"See Monnickendam as an isometric map at rense.github.io","https://rense.github.io/isometric-monnickendam/"],
 ["Orindiúva",453.06,378.37,3,"See Orindiúva as an isometric map at mateusfrmacedo.github.io","https://mateusfrmacedo.github.io/tiny_orindiuva/"],
 ["Saquareama",458.88,427.3,3,"See Saquareama as an isometric map at map.now.services","https://map.now.services/saquearema/"],
 ["State College",29.96,130.62,3,"See State College as an isometric map at tiny.college","https://tiny.college/"],
 ["Venice",-461.59,423.22,3,"See Venice as an isometric map at tiny-venezia.vercel.app","https://tiny-venezia.vercel.app/"],
 ["Yellowknife",-169.56,-9.06,3,"See Yellowknife as an isometric map at yellowknife.app","https://yellowknife.app/"],
 ["Abidjan",-654.47,713.17,5,"See Abidjan as an isometric map at abidjan.opriel.com","https://abidjan.opriel.com/"],
 ["Adelaide",-978.94,-589.34,5,"See Adelaide as an isometric map at pixeladelaide.com","https://pixeladelaide.com/"],
 ["Albuquerque",46.09,-61.83,5,"See Albuquerque as an isometric map at huggingface.co","https://huggingface.co/spaces/jonhebert/isometric-albuquerque"],
 ["Amsterdam",-391.28,405.52,5,"See Amsterdam as an isometric map at sezlab.dev","https://sezlab.dev/amsterdam/"],
 ["Ankara",-592.97,356.68,5,"See Ankara as an isometric map at isometric-ankara.pages.dev","https://isometric-ankara.pages.dev/"],
 ["Athens",-560.51,411.39,5,"See Athens as an isometric map at angelopoulosk.github.io","https://angelopoulosk.github.io/tiny-athens/"],
 ["Barcelona",-447.55,494.46,5,"See Barcelona as an isometric map at tiny-barcelona.agenturl.dev","https://tiny-barcelona.agenturl.dev/"],
 ["Beijing",-675.18,-96.64,5,"See Beijing as an isometric map at isometric-beijing.pages.dev","https://isometric-beijing.pages.dev/"],
 ["Belgrade",-509.46,391.35,5,"See Belgrade as an isometric map at tinybelgrade.com","https://tinybelgrade.com/"],
 ["Belo Horizonte",441.33,416.0,5,"See Belo Horizonte as an isometric map at map.now.services","https://map.now.services/bh/"],
 ["Bengaluru",-948.19,145.08,5,"See Bengaluru as an isometric map at blrmini.vercel.app","https://blrmini.vercel.app/"],
 ["Bielsko-Biała",-478.83,370.06,5,"See Bielsko-Biała as an isometric map at bb.jest.pro","https://bb.jest.pro/"],
 ["Brasília",422.38,377.01,5,"See Brasília as an isometric map at brasilia.isocity.fyi","https://brasilia.isocity.fyi/"],
 ["Brisbane",-878.94,-638.16,5,"See Brisbane as an isometric map at pixelbrisbane.com","https://pixelbrisbane.com/"],
 ["Brussels",-392.58,418.4,5,"See Brussels as an isometric map at tiny.brussels","https://tiny.brussels/"],
 ["Buenos Aires",558.53,362.27,5,"See Buenos Aires as an isometric map at caba.nicolaspoore.com","https://caba.nicolaspoore.com/"],
 ["Casablanca",-465.13,581.13,5,"See Casablanca as an isometric map at loumizhu.github.io","https://loumizhu.github.io/casablanca-pixel-map/"],
 ["Chennai",-957.64,119.57,5,"See Chennai as an isometric map at pixelchennai.com","https://pixelchennai.com/"],
 ["Cincinnati",43.31,91.14,5,"See Cincinnati as an isometric map at isocincy.com","https://isocincy.com/"],
 ["Coimbatore",-958.98,163.43,5,"See Coimbatore as an isometric map at pixelcbe.com","https://pixelcbe.com/"],
 ["Curitiba",485.0,393.03,5,"See Curitiba as an isometric map at minicwb.com","https://minicwb.com/"],
 ["Delhi",-803.44,138.32,5,"See Delhi as an isometric map at rohilla-aditya.github.io","https://rohilla-aditya.github.io/isometric-delhi/"],
 ["Dublin",-313.97,434.31,5,"See Dublin as an isometric map at tinydublin.com","https://tinydublin.com/"],
 ["Edirne",-555.18,379.11,5,"See Edirne as an isometric map at bozukartr.github.io","https://bozukartr.github.io/edirne-isometric/"],
 ["Eindhoven",-397.78,410.12,5,"See Eindhoven as an isometric map at skatkov.github.io","https://skatkov.github.io/isometric-tongelre/"],
 ["Florianópolis",496.67,403.46,5,"See Florianópolis as an isometric map at tinyfloripa.com.br","https://tinyfloripa.com.br/"],
 ["Frankfurt",-421.7,407.59,5,"See Frankfurt as an isometric map at tinyfrankfurt.de","https://tinyfrankfurt.de/"],
 ["Geneva",-420.69,444.99,5,"See Geneva as an isometric map at tiny-geneva.pages.dev","https://tiny-geneva.pages.dev/"],
 ["Goiânia",430.91,369.34,5,"See Goiânia as an isometric map at tinygyn.com","https://tinygyn.com/"],
 ["Gold Coast",-880.18,-643.18,5,"See Gold Coast as an isometric map at pixelgoldcoast.com","https://pixelgoldcoast.com/"],
 ["Helenaveen",-400.35,409.26,5,"See Helenaveen as an isometric map at helenaveen.com","https://helenaveen.com/3d"],
 ["Ho Chi Minh City",-923.15,-126.04,5,"See Ho Chi Minh City as an isometric map at 0xabys.github.io","https://0xabys.github.io/saigon-rush-hour/"],
 ["Hyderabad",-907.8,132.0,5,"See Hyderabad as an isometric map at nutanc.github.io","https://nutanc.github.io/pixel-hyderabad/"],
 ["Imperatriz",350.95,350.38,5,"See Imperatriz as an isometric map at expedito-barroso.github.io","https://expedito-barroso.github.io/imperatriz-miniatura/"],
 ["Imphal",-868.83,13.68,5,"See Imphal as an isometric map at manipur.oinam.com","https://manipur.oinam.com/"],
 ["Islamabad",-754.78,161.55,5,"See Islamabad as an isometric map at isometric-islamabad.netlify.app","https://isometric-islamabad.netlify.app/islamabad/"],
 ["Istanbul",-569.96,370.71,5,"See Istanbul as an isometric map at isometricistanbul.com","https://isometricistanbul.com/"],
 ["João Pessoa",337.71,457.87,5,"See João Pessoa as an isometric map at earthtopixels.com","https://www.earthtopixels.com/joao-pessoa"],
 ["Juiz de Fora",451.83,424.4,5,"See Juiz de Fora as an isometric map at jfpx.pages.dev","https://jfpx.pages.dev/"],
 ["Kinderdijk",-391.19,409.91,5,"See Kinderdijk as an isometric map at sezlab.dev","https://sezlab.dev/kinderdijk/"],
 ["Kozhikode",-952.89,172.09,5,"See Kozhikode as an isometric map at harisvsulaiman.github.io","https://harisvsulaiman.github.io/izomapa-calicut/"],
 ["Kraków",-482.03,365.38,5,"See Kraków as an isometric map at cracowpixelmap.com","https://cracowpixelmap.com/"],
 ["Lagos",-680.66,673.75,5,"See Lagos as an isometric map at minilagosmap.netlify.app","https://minilagosmap.netlify.app/"],
 ["Lake Tahoe",-22.48,-129.5,5,"See Lake Tahoe as an isometric map at trails-fun.warpspire.com","https://trails-fun.warpspire.com/"],
 ["Lisbon",-421.2,555.14,5,"See Lisbon as an isometric map at tinylisbon.com","https://tinylisbon.com/"],
 ["Lyon",-420.24,453.62,5,"See Lyon as an isometric map at tinylyon.com","https://tinylyon.com/"],
 ["Madrid",-432.09,523.93,5,"See Madrid as an isometric map at tinymadrid.app","https://tinymadrid.app/"],
 ["Madurai",-970.58,160.24,5,"See Madurai as an isometric map at madurai-cyan.vercel.app","https://madurai-cyan.vercel.app/"],
 ["Malta",-532.98,471.83,5,"See Malta as an isometric map at thatsmalta.com","https://thatsmalta.com/"],
 ["Melbourne",-970.15,-641.29,5,"See Melbourne as an isometric map at pixelmelbourne.com","https://pixelmelbourne.com/"],
 ["Mexico City",185.43,-43.59,5,"See Mexico City as an isometric map at cdmxisometrico.com","https://cdmxisometrico.com/"],
 ["Milton Keynes",-355.55,427.32,5,"See Milton Keynes as an isometric map at icansee.mk","https://icansee.mk/"],
 ["Mississauga",7.07,122.98,5,"See Mississauga as an isometric map at sauga.mohameda.li","https://sauga.mohameda.li/"],
 ["Montevideo",555.32,376.61,5,"See Montevideo as an isometric map at isometric-montevideo.pages.dev","https://isometric-montevideo.pages.dev/"],
 ["Montreal",-9.56,156.1,5,"See Montreal as an isometric map at tinymtl.com","https://tinymtl.com/"],
 ["Mumbai",-875.54,173.32,5,"See Mumbai as an isometric map at isometricmumbai.com","https://isometricmumbai.com/"],
 ["Málaga",-456.79,550.02,5,"See Málaga as an isometric map at isometric-malaga.pages.dev","https://isometric-malaga.pages.dev/"],
 ["Neuquén",609.57,320.93,5,"See Neuquén as an isometric map at neuquen.melendez.com.ar","https://neuquen.melendez.com.ar/"],
 ["Ottawa",-8.41,145.1,5,"See Ottawa as an isometric map at tinyottawa.com","https://tinyottawa.com/"],
 ["Perth",-1058.04,-469.19,5,"See Perth as an isometric map at pixelperth.com","https://pixelperth.com/"],
 ["Prague",-454.19,386.11,5,"See Prague as an isometric map at tinyprague.srsen.me","https://tinyprague.srsen.me/"],
 ["Pyongyang",-645.25,-144.98,5,"See Pyongyang as an isometric map at tinypyongyang.live","https://tinypyongyang.live/"],
 ["Raleigh",70.04,122.73,5,"See Raleigh as an isometric map at raleighterrarium.com","https://raleighterrarium.com/"],
 ["Rome",-478.54,445.19,5,"See Rome as an isometric map at tinyrome.com","https://tinyrome.com/"],
 ["Rosario",554.27,342.74,5,"See Rosario as an isometric map at urbagus.com","https://urbagus.com/simrosario/"],
 ["Rotterdam",-390.09,410.2,5,"See Rotterdam as an isometric map at 010.jjpcodes.com","https://010.jjpcodes.com/"],
 ["Seoul",-648.44,-155.99,5,"See Seoul as an isometric map at hypeseoul.xyz","https://hypeseoul.xyz/"],
 ["Singapore",-994.98,-181.28,5,"See Singapore as an isometric map at yadongxie.com","https://www.yadongxie.com/lab/singapore"],
 ["St Agnes",-340.04,457.03,5,"See St Agnes as an isometric map at mikeholford.github.io","https://mikeholford.github.io/isometric-st-agnes/"],
 ["Stockholm",-431.0,321.25,5,"See Stockholm as an isometric map at tinysthlm.com","https://tinysthlm.com/"],
 ["Stuttgart",-429.55,414.57,5,"See Stuttgart as an isometric map at isometricworld.dmytrokrasun.com","https://isometricworld.dmytrokrasun.com/stuttgart"],
 ["Sunshine Coast",-873.33,-633.17,5,"See Sunshine Coast as an isometric map at pixelsunshinecoast.com","https://pixelsunshinecoast.com/"],
 ["Sydney",-924.63,-659.71,5,"See Sydney as an isometric map at pixelsydney.com","https://pixelsydney.com/"],
 ["São Bernardo do Campo",469.41,406.86,5,"See São Bernardo do Campo as an isometric map at tinysbc.vercel.app","https://tinysbc.vercel.app/"],
 ["São Paulo",468.68,406.04,5,"See São Paulo as an isometric map at tinysp.vercel.app","https://tinysp.vercel.app/"],
 ["Tashkent",-691.49,176.19,5,"See Tashkent as an isometric map at tinytashkent.uz","https://tinytashkent.uz/"],
 ["Tehran",-686.27,277.35,5,"See Tehran as an isometric map at amirdaraee.github.io","https://amirdaraee.github.io/isometric-tehran/"],
 ["Tel Aviv-Yafo",-647.23,378.86,5,"See Tel Aviv-Yafo as an isometric map at isometricworld.dmytrokrasun.com","https://isometricworld.dmytrokrasun.com/tel-aviv-yafo"],
 ["Tirana",-522.77,413.07,5,"See Tirana as an isometric map at tirana.fyi","https://tirana.fyi/app/"],
 ["Tokyo",-602.96,-219.55,5,"See Tokyo as an isometric map at isotokyo.xwx.cat","https://isotokyo.xwx.cat/"],
 ["Toronto",6.58,124.43,5,"See Toronto as an isometric map at tinytoronto.ca","https://tinytoronto.ca/"],
 ["Triple Frontier",496.59,357.89,5,"See Triple Frontier as an isometric map at map.now.services","https://map.now.services/foz/"],
 ["Valencia",-452.82,517.08,5,"See Valencia as an isometric map at tinyvalencia.com","https://www.tinyvalencia.com/"],
 ["Vancouver",-106.94,-101.92,5,"See Vancouver as an isometric map at tinyvancouver.com","https://tinyvancouver.com/"],
 ["Victoria",-102.18,-107.71,5,"See Victoria as an isometric map at sam10155.github.io","https://sam10155.github.io/isometric-cities/victoria/"],
 ["Vienna",-472.45,389.54,5,"See Vienna as an isometric map at isometriccities.com","https://isometriccities.com/vienna"],
 ["Vila Velha",437.71,442.89,5,"See Vila Velha as an isometric map at tinyvix.chamatt.dev","https://tinyvix.chamatt.dev/"],
 ["Warsaw",-476.77,350.03,5,"See Warsaw as an isometric map at bedirhanyildirim.com","https://bedirhanyildirim.com/warsaw-izo/"],
 ["Łódź",-471.85,358.08,5,"See Łódź as an isometric map at ziemiapikselowa.pl","https://www.ziemiapikselowa.pl/"],
 /* ALL-CITIES-END */
 ['Washington',45.11,133.98,6,'Washington Monument coming soon'],
 ['Brasília',422.42,376.61,6,'Brasília’s Pilot Plan coming soon'],
];
// (24 Nov 2026, the author, from a real phone: "loading can be sometimes slow. Use the floating pill to say ... a new tile is loading"; "other uses for the pill
// box: tile updates alerts when the tiles are older for some special cases 'tile not yet available at sunset', 'Washington monument coming soon', 'tile
// resolution mismatch, we are working on it'".) In order; the first that fits is shown. A `notice` rule is not put away for the visit by a click (it comes back
// when it fits again: loading), the others are.
const RULES=[
 {id:'felv-zoom',when:c=>c.arr==='felv'&&c.atLimit,text:()=>'Change the arrangement to zoom in further',run:(c,act)=>act.setArrangement('spaceship',{keep:true})},
 {id:'loading',notice:true,when:c=>c.loading,text:()=>'Loading new tiles…'},
 {id:'light-gone',when:c=>!!c.lightGone,text:c=>'Tile not yet available at '+(c.lightGone==='night'?'night':'sunset')},
 ...PLACES.map(([name,x,y,reach,text,href])=>({id:'place:'+name,when:c=>c.s>=.25&&c.fe&&Math.hypot(c.fe.x-x,c.fe.y-y)<=reach,text:()=>text,href})),
 {id:'mismatch',when:c=>c.mismatch,text:()=>'Tile resolution mismatch, we are working on it'},
 {id:'older',when:c=>c.older,text:()=>'Some tiles here are from an older render: an update is coming'},
];
const KEY='iso-pill-away',away=new Set((()=>{try{return JSON.parse(sessionStorage.getItem(KEY)||'[]');}catch{return [];}})()),putAway=id=>{away.add(id);try{sessionStorage.setItem(KEY,JSON.stringify([...away]));}catch{}};
let el=null,shown=null,lastCtx=null,lastAct=null;
const css=`.iso-pill{position:fixed;left:50%;bottom:24px;transform:translate(-50%,8px);z-index:30;display:flex;align-items:center;gap:2px;max-width:calc(100vw - 32px);
 background:#fff;color:#1d2a33;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,30,.28);font:500 13px/1.25 inherit;font-family:inherit;opacity:0;pointer-events:none;
 transition:opacity .22s ease,transform .22s ease}
.iso-pill.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.iso-pill button,.iso-pill a{all:unset;cursor:pointer;padding:8px 6px 8px 14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:inherit}
.iso-pill a:hover,.iso-pill button.go:hover{text-decoration:underline}
.iso-pill .x{padding:8px 12px 8px 6px;color:#7a8790;font-size:15px;line-height:1}
.iso-pill .x:hover{color:#1d2a33}`;
function make(){if(el)return el;const st=document.createElement('style');st.textContent=css;document.head.append(st);el=document.createElement('div');el.className='iso-pill';el.setAttribute('role','status');document.body.append(el);
 addEventListener('resize',place);return el;}
// Desktop: floating at the bottom, in the middle. A narrow window (the panel is a sheet at the bottom): just above the panel, so above the search box.
function place(){if(!el)return;const panel=document.getElementById('controls');let b=24;if(innerWidth<700&&panel){const r=panel.getBoundingClientRect();if(r.top>innerHeight*.3&&r.top<innerHeight)b=innerHeight-r.top+10;}el.style.bottom=b+'px';}
function show(rule){make();shown=rule;el.textContent='';const go=rule.href?Object.assign(document.createElement('a'),{href:rule.href,target:'_blank',rel:'noopener'}):Object.assign(document.createElement('button'),{type:'button',className:'go'});
 go.textContent=rule.text(lastCtx);go.addEventListener('click',()=>{if(!rule.notice)putAway(rule.id);else snooze=rule.id;hide();if(rule.run)rule.run(lastCtx,lastAct);});
 const x=Object.assign(document.createElement('button'),{type:'button',className:'x',textContent:'×',title:'Close'});x.setAttribute('aria-label','Close');x.addEventListener('click',()=>{if(!rule.notice)putAway(rule.id);else snooze=rule.id;hide();});
 el.append(go,x);place();requestAnimationFrame(()=>el.classList.add('on'));}
function hide(){shown=null;if(el)el.classList.remove('on');}
let snooze=null; // a notice put away stays away until it stops fitting
export function contextTick(ctx,act){lastCtx=ctx;lastAct=act;if(snooze&&!RULES.find(r=>r.id===snooze).when(ctx))snooze=null;const rule=RULES.find(r=>!away.has(r.id)&&r.id!==snooze&&r.when(ctx))||null;if(rule===shown){if(rule){place();const g=el&&el.firstChild;if(g&&g.textContent!==rule.text(ctx))g.textContent=rule.text(ctx);}return;}if(!rule){hide();return;}show(rule);}
