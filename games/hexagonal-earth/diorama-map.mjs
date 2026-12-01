// The painted map (Italy in detail, or with ?world the coarse world): the ground painted from data as the view needs it,
// on a relief of hexagons, with sprites baked from point models. This is the whole map as one module, so that a page
// loads it only when it is wanted: the test page diorama-italy.html, and the website's last map style (diorama-home.mjs).
//   start({prefix, search, base, image, hash, onView, snapshots})
//     prefix   put before every element id it looks for ("c" the canvas, "labels", "info", "north", and the controls)
//     search   the flags it reads (?world, ?nobaked, ...) when they are not the page's own address
//     base     where assets/ is, for data; image(path) gives the address of a picture (the website's image host)
//     hash     a word before the view in the address (#<hash>x,y,zoom)
//     onView(view, gridLevel, groundLevel, km2) after each drawing; km2 is the true area of one hexagon of that grid at the middle of the view (gridLevel: the level of the hexagon grid that shows); store: a word before its saved-settings key
//    ; snapshots keeps the drawing readable for a download
export async function start(o={}){
let gridShown=0;const PRE=o.prefix||'',SEARCH=o.search??location.search,BASE=o.base||'',IMG=p=>o.image?o.image(p):BASE+p,mkImg=()=>{const i=new Image();if(o.image)i.crossOrigin='anonymous';return i;};
// A trial of the author's question (13 November 2026, late): "another approach would be to not use tiles but an
// actual 3d ground, based on the hex grid. At each level I would cut the pixel grid and change the vertices up and
// down more. Is there any way I could do that while preserving the pixel appearance and rich ground? ... without
// having to render all baked in"; and then: "lets experiment that. A pixelated texture, for each lifezone plus a
// rock cliff texture for steep ones. A visible hexagon grid. Dont throw the current code away".
// This page stands beside the tile map and shares none of its drawing.
//
// The ground: heights are those of the finest level over Italy (x4 level 11, one byte a hexagon, in that level's
// steps; x4w/heights/L11.bin, and Z11.bin for what each hexagon is). A level-k hexagon has seven points, its
// middle and six corners. Its middle is a finest hexagon's middle; each corner is a corner of the finest grid too
// and stands at the mean of the three finest hexagons round it (sea level if any of them is sea). So every point of
// a level is a point of every finer level at the same height: going in adds points between, and moves none.
// Drawing: six triangles a hexagon, projected as the map is (yaw 240, elevation 35.26, a hexagon 56 by 28 art
// pixels), into a picture one art pixel to the pixel, shown enlarged with hard pixels. Each hexagon carries its
// lifezone's tile top as a texture laid on its surface (one texel across is always one pixel across), a facet steeper
// than the setting takes the cliff side of its lifezone instead, each facet is lit as a whole in a few tones, and
// the hexagon's outline is drawn on it.
const canvas=document.getElementById(PRE+'c'),gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:!!o.snapshots}),info=document.getElementById(PRE+'info')||document.createElement('span'),$=id=>document.getElementById(PRE+id)||document.createElement('span');
const ui=Object.fromEntries(['relief','grid','steep','tones','trees','dens','shadow','pixel','grow','steps','hex','wide','gridfade','ridge','hour','decosize','gridup','shore','flat','house','houseshare','rivers','roads','towns','towncut','roadfine','roadskip','ground','rock','rockthings','gridlite','growsteps','dither','carve','carve2','meshfine','carverounds','floors','floorcolour','ridges','patches','realrivers','dirtpaths','mountain','nodeco','plain','net','rivercut','smooth','scene','scnshadow','italy'].map(id=>[id,document.getElementById(PRE+id)||{fixed:true,value:'',checked:false,addEventListener(){}}]));
// ?world: the coarse map of the whole planet (level 9, hexagons about 24 km across) instead of the fine one of Italy and its north.
const WORLD=/[?&]world/.test(SEARCH),SPLAT=WORLD&&!/[?&]painted/.test(SEARCH),SPLATSET='splat-world-'+((SEARCH.match(/[?&]splat=(v\d+)/)||[])[1]||'v2'),SPLATMISS=[]; // The world is shown from the splat tiles unless ?painted asks for the painted map (kept for local tests and comparison: the author, 17 Nov 2026, "Splat will be default. Keep the old code for local tests and comparison later"). ?splat=v1 shows the first tile set instead of the shared-scene one (v2).
 // SPLAT (17 Nov 2026): the world shown from finished picture tiles (ground, relief, trees, houses and light already in each tile, made by diagnostics/diorama/world-splat/world-splat.cjs): flat, nothing drawn on top, scales 5, 4 and 3 where they have been drawn (a view takes the finest scale that has every tile it needs, else the next coarser); all twelve turns have their own set

const S3=Math.sqrt(3),R0=28,R=28,E=35.264389682754654*Math.PI/180,SE=Math.sin(E),CE=Math.cos(E),T=-240*Math.PI/180,FINE=WORLD?9:11,COARSE=4,STEP=.62/3.1,dpr=()=>window.devicePixelRatio||1;
// The ground's turn under the camera: -240 degrees, or 30 more for the world map's six in-between turns (HALF).
let CT=Math.cos(T),ST=Math.sin(T),HALF=0;
// Art and data the scene views never show are not loaded: where the full page fetched them, this one gets "missing".
const none=()=>Promise.resolve({ok:false});
// The splat view shows finished pictures, so it loads only what it still needs to lay the pieces out and to name places: heights
// (kept, gzipped: a table of zeros made the start-up's own sums three seconds slower), no rivers, paths, flow or mountain fields, no sprite sheets; and the three tables it keeps come gzipped
// (the website's host sends .bin files as they are; these shrink a great deal), unpacked here. First visit: about 34 MB before, see DIORAMA-HANDOFF.
const binOf=async u=>{if(SPLAT){try{const r=await fetch(u+'.gz');if(r.ok)return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}catch{}}return new Uint8Array(await fetch(u).then(r=>r.arrayBuffer()));};
const base=BASE+'assets/diorama-pixel-world/x4w/heights/',index=await fetch(base+'index.json').then(r=>r.json()),G0=index[FINE],heights0=await binOf(base+`L${FINE}.bin`),kinds0=await binOf(base+`Z${FINE}.bin`);
// ---- The world's four pieces, where they lie, and which way the whole is turned (the author, 15 November 2026).
// The world is four big hexagons that can be joined in many ways (dist/diorama-pixel-pieces.mjs has the rule and
// chooses the arrangement that lies best about the eye, so there is always land or sea ahead and the map never ends).
// And every place is shown in the turn, one of six, that brings its north nearest to up. The camera and the sun
// never move: the WORLD is laid out under them. Moving a piece to another big cell with a turn about its own middle,
// and turning the whole by sixths, both carry the hexagon lattice onto itself (hexagon (q, r) goes to (-r, q + r)),
// so any layout is again a plain grid of hexagons, built here from the data as loaded ("the file's frame") and
// rebuilt IN PLACE whenever the layout changes; everything after this (relief, painter, sprites, names) works on
// that grid as before. The address keeps the view in the file's frame, so a link means one place whatever the layout.
const hashText=o.hash&&location.hash.startsWith('#'+o.hash)?location.hash.slice(1+o.hash.length):o.hash?'':location.hash.slice(1),hs=hashText.split(',').map(Number),hsOk=hs.length>=3&&hs.slice(0,3).every(Number.isFinite);
const NORTH=await fetch(base+(WORLD?'north-world.json':'north-italy.json')).then(r=>r.ok?r.json():null).catch(()=>null),PLACES0=await fetch(base+(WORLD?(SPLAT?'places-splat.json':'places-world.json'):'places-italy.json')).then(r=>r.ok?r.json():null).catch(()=>null)||{towns:[],roads:[]};
const REAL0=SPLAT?[]:(await fetch(BASE+`assets/diorama-pixel-world/x4w/flow/L${FINE}-real-rivers.json`).then(r=>r.ok?r.json():null).catch(()=>null)||{hexagons:[]}).hexagons;
const PCS=WORLD?await import('./diorama-pixel-pieces.mjs'):null,P0=WORLD?await binOf(base+'P9.bin'):null,ORDER=[0,3,2,1],BIG=512;
const rotQR=(q,r,t)=>{for(let i=0;i<t;i++)[q,r]=[-r,q+r];return [q,r];},rotXY=(x,y,t)=>{const a=t*Math.PI/3,c=Math.cos(a),sn=Math.sin(a);return [x*c-y*sn,x*sn+y*c];},XY=(q,r)=>[1.5*q,S3*(r+q/2)];
const hexR=(x,y)=>{const q=x/1.5,r=y/S3-q/2,s=-q-r;let rq=Math.round(q),rr=Math.round(r),rs=Math.round(s);const dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return [rq,rr];};
// From the table of scripts/build-north-field.py, at a place of the file's frame: north as degrees in the lattice (or
// -1), the true area of one finest hexagon in square kilometres (0 if unknown), and the latitude (or null).
const blockOf=(x,y,arr,ok)=>{if(!NORTH||!arr)return null;const q=x/1.5,r=y/S3-q/2,ci=Math.floor((q-NORTH.q0)/NORTH.cell),cj=Math.floor((r-NORTH.r0)/NORTH.cell);let best=null,bd=1e9;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const i=ci+a,j=cj+b;if(i<0||j<0||i>=NORTH.w||j>=NORTH.h)continue;const v=arr[j*NORTH.w+i],d=a*a+b*b+a*b;if(ok(v)&&d<bd){bd=d;best=v;}}return best;};
const northRaw=(x,y)=>blockOf(x,y,NORTH&&NORTH.deg,v=>v>=0)??-1,areaRaw=(x,y)=>blockOf(x,y,NORTH&&NORTH.km2,v=>v>0)??0,latRaw=(x,y)=>blockOf(x,y,NORTH&&NORTH.lat,v=>v!==null&&v>-900);
// How far off "up" north shows on the screen, for a lattice direction; and on the GROUND, where the six turns are evenly
// 60 degrees apart (on the screen the squash of the view makes them uneven): the turn is chosen by the ground angle.
const offUp=deg=>{const an=deg*Math.PI/180,nx=Math.cos(an),ny=Math.sin(an);return Math.atan2(nx*CT-ny*ST,(nx*ST+ny*CT)*SE)*180/Math.PI;},UPDEG=h=>Math.atan2(Math.cos(T+h*Math.PI/6),Math.sin(T+h*Math.PI/6))*180/Math.PI,groundOff=(deg,h=HALF)=>((deg-UPDEG(h)+540)%360)-180;
const FORCEDM=SEARCH.match(/[?&]turn=(\d)(h?)/),FORCED=FORCEDM?+FORCEDM[1]%6*2+(FORCEDM[2]?1:0):undefined,TURNS0=!/[?&]oneturn/.test(SEARCH),TURNS=WORLD&&TURNS0,HOLD=/[?&]holdturn/.test(SEARCH)||FORCED!==undefined;
let NET=WORLD?PCS.homeNet():null,TURN=0,XF=null,G=G0,heights=heights0,kinds=kinds0,SRC=null,PLACES=PLACES0,REALR=REAL0;
// A piece as placed: turned k sixths about its own middle (its home big cell) and set down on another big cell.
const xfOf=net=>{const m={};for(const p of net){const h=PCS.HOME[p.id];m[p.id]={id:p.id,k:(((p.r-h.r)%6)+6)%6,hq:BIG*h.Q,hr:BIG*h.S,pq:BIG*p.Q,pr:BIG*p.S};}return m;};
const cellTo=(q,r,x)=>{const [a,b]=rotQR(q-x.hq,r-x.hr,x.k);return rotQR(a+x.pq,b+x.pr,TURN);};
const ptTo=(x,y,f)=>{const [hx,hy]=XY(f.hq,f.hr),[px,py]=XY(f.pq,f.pr),[a,b]=rotXY(x-hx,y-hy,f.k);return rotXY(a+px,b+py,TURN);},ptFrom=(x,y,f)=>{const [hx,hy]=XY(f.hq,f.hr),[px,py]=XY(f.pq,f.pr),[a,b]=rotXY(x,y,(6-TURN)%6),[c,d]=rotXY(a-px,b-py,(6-f.k)%6);return [c+hx,d+hy];};
// Which piece holds a place of the file's frame (its id in the pieces' rule), or the nearest piece's.
const pieceOfFile=(x,y)=>{const [q,r]=hexR(x,y),a=q-G0.q0,b=r-G0.r0,v=a<0||b<0||a>=G0.w||b>=G0.h?255:P0[b*G0.w+a];if(v!==255)return ORDER[v];let best=0,bd=1e18;for(const id of ORDER){const h=PCS.HOME[id],[cx,cy]=XY(BIG*h.Q,BIG*h.S),d=(cx-x)**2+(cy-y)**2;if(d<bd){bd=d;best=id;}}return best;};
// The layout's grid, towns and rivers, from the file's.
function layOut(){if(!WORLD)return;XF=xfOf(NET);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const id of ORDER){const f=XF[id],[q,r]=cellTo(f.hq,f.hr,f);a=Math.min(a,q-346);b=Math.max(b,q+346);c=Math.min(c,r-346);d=Math.max(d,r+346);}
 G={q0:a,r0:c,w:b-a+1,h:d-c+1};kinds=new Uint8Array(G.w*G.h).fill(255);heights=new Uint8Array(G.w*G.h);SRC=new Int32Array(G.w*G.h).fill(-1);const fs=ORDER.map(id=>XF[id]);
 for(let j=0;j<G0.h;j++)for(let i=0;i<G0.w;i++){const n0=j*G0.w+i,pi=P0[n0];if(pi===255||kinds0[n0]===255)continue;const [q,r]=cellTo(G0.q0+i,G0.r0+j,fs[pi]),n=(r-G.r0)*G.w+q-G.q0;kinds[n]=kinds0[n0];heights[n]=heights0[n0];SRC[n]=n0;}
 const fileXf=(x,y)=>XF[pieceOfFile(x,y)];
 PLACES={...PLACES0,towns:PLACES0.towns.map(t=>{const [x,y]=ptTo(t[1],t[2],fileXf(t[1],t[2]));return [t[0],x,y,...t.slice(3)];}),roads:[],styles:(PLACES0.styles||[]).map(h=>{const [x,y]=ptTo(h[1],h[2],fileXf(h[1],h[2]));return [h[0],x,y,...h.slice(3)];})};
 REALR=REAL0.map(e=>{const a=e[0]-G0.q0,b=e[1]-G0.r0,pi=a<0||b<0||a>=G0.w||b>=G0.h?255:P0[b*G0.w+a];if(pi===255)return null;const f=fs[pi],[q,r]=cellTo(e[0],e[1],f);return [q,r,e[2]<6?(e[2]+f.k+TURN)%6:e[2],...e.slice(3)];}).filter(Boolean);}
// The middle of the view in the file's frame, and the piece it is in (the piece under it, or else the nearest).
const fileEye=()=>{const [q,r]=hexR(view.x,view.y),a=q-G.q0,b=r-G.r0,n0=a<0||b<0||a>=G.w||b>=G.h?-1:SRC[b*G.w+a];let id;if(n0>=0)id=ORDER[P0[n0]];else{let bd=1e18;for(const k of ORDER){const f=XF[k],[cx,cy]=ptTo(...XY(f.hq,f.hr),f),dd=(cx-view.x)**2+(cy-view.y)**2;if(dd<bd){bd=dd;id=k;}}}const [x,y]=ptFrom(view.x,view.y,XF[id]);return {x,y,id};};
const bestTurn=(fx,fy,k)=>{const d=northRaw(fx,fy);if(d<0)return -1;let bt=0,bo=1e9;for(let t=0;t<12;t++){const v=Math.abs(groundOff(d+60*(k+(t>>1)),t&1));if(v<bo){bo=v;bt=t;}}return bt;};
// The start: the address (three numbers: the file's frame; an older address with a turn as fourth number is turned back), or Rome.
const start0=!WORLD?null:hsOk?(Number.isFinite(hs[3])?rotXY(hs[0],hs[1],(6-(((Math.round(hs[3])%6)+6)%6))%6):[hs[0],hs[1]]):(t=>t?[t[1],t[2]]:[0,0])(PLACES0.towns.find(t=>t[0]==='Rome'));
let HALF0=0;if(WORLD){const t12=FORCED!==undefined?FORCED:TURNS?Math.max(0,bestTurn(start0[0],start0[1],0)):0;TURN=t12>>1;HALF0=t12&1;layOut();}else if(FORCED!==undefined)HALF0=FORCED&1;
// The heights the page works with: the data's own, then carved by running water (see carve). 255 still means none.
let HF=new Float32Array(heights),HFf=new Float32Array(heights.length);const flow11=(q,r)=>{const a=q-G.q0,b=r-G.r0;return a<0||b<0||a>=G.w||b>=G.h?0:HFf[b*G.w+a];};
// Mountains are shaped by water, and the data is too coarse to show it. So: find where water would run. Starting from
// every shore and working uphill in order of height, each land hexagon is given the neighbour its water runs to (which
// also carries water out of hollows); then, from the summits down, each passes on how many hexagons drain through it.
// Where much water gathers the ground is cut down, more the higher it stands, never below where its water goes next.
// Ridges gather nothing and stay, so the valleys between them appear as a branching network. No rivers are drawn.
// One routine does the work for a grid of any size, in rounds. In each round: water is routed from every edge of the
// land uphill in order of height (so it finds its way out of hollows) and each hexagon sends its water to its lowest
// neighbour; every hexagon gets the same rain, so the flow through one is the number that drain through it; and the
// ground is cut by a share of its height that goes with that flow, almost nothing for a slope carrying a few
// hexagons' rain, almost down to where it flows next for a line carrying a whole valley's. Then the next round routes
// the water again over the ground as it now is: a line that was cut is now the lowest ground about, so its neighbours
// drain into it, it carries more, and it is cut more. That feedback is what gathers many small runs into few deep
// canyons. The setting sets how deep (up to 2) and how little water counts as a river (beyond 2).
function erode(src,isLand,W,H,strength,opt={}){const n=W*H,out=Float32Array.from(src),flow=new Float32Array(n);out.flow=flow;if(!(strength>0))return out;const rounds=Math.max(1,opt.rounds??+ui.carverounds.value),soft=opt.soft??8,NB=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
 const around=(i,fn)=>{const a=i%W,b=(i-a)/W;for(const [da,db] of NB){const x=a+da,y=b+db;fn(x<0||y<0||x>=W||y>=H?-1:y*W+x);}};
 for(let round=0;round<rounds;round++){const down=new Int32Array(n).fill(-2),level=new Float32Array(n),order=[],heap=[];
  const push=i=>{heap.push(i);let c=heap.length-1;while(c>0){const p=(c-1)>>1;if(level[heap[p]]<=level[heap[c]])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p;}},pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){let m=c;const l=2*c+1,r=l+1;if(l<heap.length&&level[heap[l]]<level[heap[m]])m=l;if(r<heap.length&&level[heap[r]]<level[heap[m]])m=r;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m;}}return top;};
  for(let i=0;i<n;i++){if(!isLand(i))continue;let edge=false;around(i,j=>{if(j<0||!isLand(j))edge=true;});if(edge){down[i]=-1;level[i]=out[i];push(i);}}
  while(heap.length){const i=pop();order.push(i);around(i,j=>{if(j>=0&&isLand(j)&&down[j]===-2){down[j]=i;level[j]=Math.max(out[j],level[i]+.001);push(j);}});}
  // Water goes to the lowest neighbour (the flood above only guarantees there is a lower one).
  for(const i of order){if(down[i]<0)continue;let best=down[i],low=level[best];around(i,j=>{if(j>=0&&isLand(j)&&level[j]<low){low=level[j];best=j;}});down[i]=best;}
  const through=new Float32Array(n);for(let o=order.length-1;o>=0;o--){const i=order[o];through[i]+=1;if(down[i]>=0)through[down[i]]+=through[i];}
  let most=1;for(const i of order)if(through[i]>most)most=through[i];const river=(opt.river??Math.max(6,most**.55))/Math.max(1,strength/2)**2,share=Math.min(1,strength/2)*(opt.share??.97)*(rounds>1?.62:1),next=Float32Array.from(out);
  for(const i of order){const h=out[i],u=Math.min(1,(through[i]-1)/river),cut=h*share*u**.7*h/(h+soft);let v=h-cut;if(down[i]>=0)v=Math.max(v,next[down[i]]+.02);next[i]=Math.min(h,Math.max(0,v));flow[i]=u;}
  // A big river does not stay in a slot: it wears its sides back and lays a floor. The ground beside a line carrying
  // well over a river's worth of water is drawn down towards the river's own level, the more the bigger the river.
  for(const i of order){const big=through[i]/river;if(big<=1.5)continue;const wide=Math.min(1,(big-1.5)/8)*(opt.widen??+ui.floors.value);if(!(wide>0))continue;around(i,j=>{if(j<0||!isLand(j)||j===down[i])return;const to=next[i]+.25;if(next[j]>to)next[j]+=(to-next[j])*wide;if(flow[j]<wide*.9)flow[j]=wide*.9;});}
  out.set(next);
  // After the last round, the other half of the same pattern: the ridges. Water leaves a crest on both sides, so a
  // crest is ground that stands above both of a pair of opposite neighbours and carries next to no water. Each crest is
  // raised by a share of its height above the river its water ends in, so the long divides between valleys stand as
  // sharp lines, and the short spurs between side gullies as smaller ones branching off them. This runs on every
  // level's own grid, so each level in shows the next size of ridge down.
  if(round===rounds-1){const sharp=opt.ridges??+ui.ridges.value;if(sharp>0){}}}
 return out;}
function carve(strength){HF.set(heights);HFf.fill(0);if(SPLAT)return; /* the splat view shows finished pictures flat: no valleys to cut */if(ui.mountain.checked&&MOUNT&&MFLOW){if(WORLD){/* the world's maps are laid out like the file (build-world-mountains.py): SRC is each hexagon's place in it */for(let i=0;i<HF.length;i++){const n0=SRC[i];if(n0>=0&&kinds[i]<16){HF[i]=MOUNT[n0];HFf[i]=MFLOW[n0];}}}else for(let i=0;i<HF.length;i++)if(kinds[i]<16){HF[i]=MOUNT[i];HFf[i]=MFLOW[i];}return;}if(!(strength>0))return;const out=erode(heights,i=>kinds[i]<16,G.w,G.h,strength);for(let i=0;i<out.length;i++)if(kinds[i]<16){HF[i]=out[i];HFf[i]=out.flow[i];}}
// Every coarser level gets a ground of its own: each of its hexagons stands halfway between the mean and the highest of the data
// hexagons it covers (not at the height of the one under its middle, which made ranges into fields of single spikes;
// and not at the bare mean, which wears a range down to a mound), and then water
// carves that grid too, at that level's own scale. So from far out a range shows its big valleys, and each level in
// shows smaller ones.
const levelGrids=new Map();
function levelGrid(k){let g=levelGrids.get(k);if(g)return g;const s=2**(FINE-k),q0=Math.floor(G.q0/s)-1,r0=Math.floor(G.r0/s)-1,W=Math.ceil(G.w/s)+3,H=Math.ceil(G.h/s)+3,sum=new Float32Array(W*H),cnt=new Float32Array(W*H),top=new Float32Array(W*H),land=new Uint8Array(W*H);
 for(let b=0;b<G.h;b++)for(let a=0;a<G.w;a++){const i=b*G.w+a;if(kinds[i]>=16)continue;const q=G.q0+a,r=G.r0+b,[Q,R]=hexAt(1.5*q/s,S3*(r+q/2)/s),j=(R-r0)*W+Q-q0;if(Q<q0||R<r0||Q>=q0+W||R>=r0+H)continue;sum[j]+=HF[i];cnt[j]++;if(HF[i]>top[j])top[j]=HF[i];}
 for(let R=0;R<H;R++)for(let Q=0;Q<W;Q++){const j=R*W+Q,kd=kindAt((Q+q0)*s,(R+r0)*s);if(kd<16){land[j]=1;sum[j]=cnt[j]?(sum[j]/cnt[j]+top[j])/2:stepsAt((Q+q0)*s,(R+r0)*s);}else sum[j]=0;}
 g={q0,r0,W,H,h:erode(sum,j=>land[j]===1,W,H,+ui.carve.value)};levelGrids.set(k,g);return g;}
const levelSteps=(k,q,r)=>{const g=levelGrid(k),a=q-g.q0,b=r-g.r0;return a<0||b<0||a>=g.W||b>=g.H?0:g.h[b*g.W+a];},levelFlow=(k,q,r)=>{const g=levelGrid(k),a=q-g.q0,b=r-g.r0;return a<0||b<0||a>=g.W||b>=g.H?0:g.h.flow[b*g.W+a];};
// What a finest hexagon is (0-9 land lifezone, 16+ sea, 32 lake, 255 none) and how high (steps; 0 for water).
const kindAt=(q,r)=>{const a=q-G.q0,b=r-G.r0;return a<0||b<0||a>=G.w||b>=G.h?255:kinds[b*G.w+a];},stepsAt=(q,r)=>{const a=q-G.q0,b=r-G.r0;if(a<0||b<0||a>=G.w||b>=G.h)return 0;const k=kinds[b*G.w+a],v=HF[b*G.w+a];return k<16||(k===32&&v<255)?v:0;};
const hexAt=(x,y)=>{const q=x/1.5,r=y/S3-q/2,s=-q-r;let rq=Math.round(q),rr=Math.round(r),rs=Math.round(s);const dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return [rq,rr];};
// The height, in finest steps, of a corner of the finest grid at (x, y) (finest hexagon radii): the mean of the
// three hexagons that meet there, which lie one radius away at the corner's own direction turned by 180, +60, -60.
// (A corner 2^n radii out is the far kind of corner when n is odd: its three hexagons lie the other way round.)
const cornerSteps=(x,y,angle,odd)=>{let sum=0;for(const d of odd?[0,2*Math.PI/3,-2*Math.PI/3]:[Math.PI,Math.PI/3,-Math.PI/3]){const [q,r]=hexAt(x+Math.cos(angle+d),y+Math.sin(angle+d)),k=kindAt(q,r);if(k>=16&&k!==32)return 0;const v=HF[(r-G.r0)*G.w+q-G.q0];if(v===255)return 0;sum+=v;}return sum/3;};
// ---- Each lifezone's flat tile top (56 x 28), the sea's, and each lifezone's cliff. The full trial page cuts these
// from the splat catalogue (12 MB) every time it opens; here they are two small pictures baked from it once
// (assets/diorama-italy/, made by ground3d.bake() in an earlier copy of this page). The catalogue itself is not
// loaded, so the old shore pieces and catalogue cypresses that came from it are not available here.
const man={order:[],sprites:{},pages:[]},page=async()=>null,HASROW=Array(20).fill(1),SAND=[.93,.85,.62],ROWS=20,tops=document.createElement('canvas');tops.width=56;tops.height=28*ROWS;const tx=tops.getContext('2d',{willReadFrequently:true}),cliffs=document.createElement('canvas');cliffs.width=56*10;cliffs.height=126;const cx=cliffs.getContext('2d',{willReadFrequently:true});
await Promise.all([[tx,'tops.png'],[cx,'cliffs.png']].map(async([c,u])=>{const i=mkImg();i.src=IMG('assets/diorama-italy/'+u);await i.decode();c.drawImage(i,0,0);})); // (both at once: one after the other they held the start up)
// Each row's mean colour, for the dithered look.
const ZC=[];for(let z=0;z<ROWS;z++){const d=tx.getImageData(0,z*28,56,28).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];}const n=d.length/4*255;ZC.push([r/n,g/n,b/n]);}
// Each sea lifezone's one plain colour in the scenes: the mean of its tile art.
const SEA=new Float32Array(72);ZC.slice(0,24).forEach((c,i)=>SEA.set(c,i*3));
const N6=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],rowOf=kd=>kd<16?kd:kd===32?12:kd<22&&HASROW[kd-2]?kd-2:kd===16?13:kd>=19&&kd<32?11:10;
// ---- The small trees (the three fractal ones at 4 to 32 pixels; 2 and 1 by one colour), on one small sheet.
const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=2620;const sx=sheet.getContext('2d',{willReadFrequently:true}),treeKinds=[],decoKinds=[],decoNames=[];
{const m=await none().then(r=>r.ok?r.json():null).catch(()=>null);let X=1;if(m&&m.tiny)for(const k of m.tiny.kinds){}
 // The sample decorations at their smallest (about 11 pixels): olive, pine, palm and the rest.
 X=1;let Y=40,rowH=0;if(m&&m.kinds)for(const k of m.kinds){}}
// Cypresses, the tall dark trees of Italy, from the catalogue at three sizes (39, 75 and 148 pixels tall), two variants.
const cyp=[];{let CX=1;for(const v of ['plant|cypress|4|0|n|2.30|1|0','plant|cypress|4|0|n|2.30|1|1']){const st=[];for(const x of ['','|x2','|x4']){const sp=man.sprites[v+x];if(!sp)break;const img=await page(sp.page||0);sx.drawImage(img,sp.x,sp.y,sp.w,sp.h,CX,400,sp.w,sp.h);st.push({x:CX,y:400,w:sp.w,h:sp.h,ax:sp.ax,ay:sp.ay});CX+=sp.w+1;}if(st.length===3)cyp.push(st);}}
// Custom rock (baked 14 November 2026): flat rock tops in four families, overlays for ground beside rock, and standing
// rock things. The things go on the plants' sheet (from row 1030); the tops' own sheet is made a texture further down.
const ROCKFAM=['limestone','volcanic','sandstone','granite'],ROCK=new Map(),rockThings=new Map();let rockImg=null;{const rm=await none().then(r=>r.ok?r.json():null).catch(()=>null);if(rm){}}
// The house (the from-scratch Sicilian one), exported for the map at six sizes, four turns, day and night.
const houseSprites=new Map();{const hm=await none().then(r=>r.ok?r.json():null).catch(()=>null);if(hm){}}
// ---- GL.
const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
const program=(vs,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;};
const texOf=cv=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,cv);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);return t;};
// A picture file as a texture.
const texUrl=async u=>{const im=mkImg();im.src=IMG(u);await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;cv.getContext('2d').drawImage(im,0,0);return texOf(cv);};
// Splatty's simple town buildings (three one-storey houses and a church, twelve turns, six sizes, no outlines), laid
// under the rest of the sheet.
const townSprites=new Map();{const tm=await none().then(r=>r.ok?r.json():null).catch(()=>null);if(tm){}}
const TOWN_SIZES=[0,0,12,16,32,64],TOWN_HOUSES=['house-gable','house-hip','house-long'];
// The hand-made scene of Naples (diorama-scene-naples.mjs): its sprites go in the sheet; its ground painting is made
// the first time the scene is shown.
const SCN=SPLAT?null: /* (the splat world is picture tiles only: the hand-made scene, its sprites and the large art are not loaded) */await import('./diorama-scene-naples.mjs?v=23').catch(e=>{console.error(e);return null;}),scnSprites=SCN?(SCN.init({kindAt,hexAt}),SCN.sprites(sx,1,2304)):{},scnOn=()=>!!SCN&&ui.scene.checked;let SCB=null;
// Things of the scene that stand in a hill's cast shadow are drawn darker, from lists of their own; the scene's
// things get no shadow from the page (theirs is in the scene's shadow map, so shadows never add up).
const treesD=[],housesD=[],treesA=[],treesB=[],treesC=[],treesE=[],iceL=[];let scnNoSh=false;
// All of Italy from data (diorama-scene-italy.mjs): tiles of painted ground, made as the view needs them (a few
// every frame), kept as layers of one array texture; the least recently seen give up their layer.
// There are as many layers as the largest picture this window can ask for needs, and some over: with fewer, tiles
// already fetched were given up and fetched again after every move, and showed their coarse stand-in meanwhile.
const IT=await import('./diorama-scene-italy.mjs?v=13').catch(e=>{console.error(e);return null;}),itOn=()=>!!IT&&!ui.scene.checked,ITL=Math.max(72,Math.min(176,(Math.ceil(((innerWidth/1.2+768)*2+400)/512)+1)*(Math.ceil(((innerHeight/1.2+768)*2+960)/512)+1)+16)),itTiles=new Map(),itTable=new Uint8Array(2048);let itReady=false,itA=null,itDummy=null,itTick=0;
const itTab=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,itTab);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,32,32,0,gl.RG,gl.UNSIGNED_BYTE,itTable);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);
const itArr=real=>{const mk=(n,z)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,x);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA8,n,n,z);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,q,gl.NEAREST);return x;};if(real)return itA||=mk(IT.T,ITL);return itA||(itDummy||=mk(1,1));};
// A ground tile is the same picture as long as the same pieces lie about it in the same way: its key says which.
// (The painter's patterns follow the frame, so a tile is only ever reused at its own place.)
const sigWith=(net,turn,k,ti,tj)=>{if(!WORLD)return HALF?'#h':'';const [x,y]=IT.toXY(k,(ti+.5)*512,(tj+.5)*512),[ux,uy]=rotXY(x,y,(6-(turn>>1))%6),rad=560*2**k/64+530;let o='#'+turn;for(const p of net){const [cx,cy]=XY(BIG*p.Q,BIG*p.S);if((cx-ux)**2+(cy-uy)**2<rad*rad)o+='/'+p.id+'.'+p.Q+'.'+p.S+'.'+p.r;}return o;},keyOf=(k,ti,tj)=>k+','+ti+','+tj+sigWith(NET,2*TURN+HALF,k,ti,tj),HOMENET=WORLD?PCS.homeNet():null,atHome=(k,ti,tj)=>!WORLD||sigWith(NET,2*TURN+HALF,k,ti,tj)===sigWith(HOMENET,2*TURN+HALF,k,ti,tj);
function itFrame(n,w,h,quiet){if(!itReady){IT.setup({kindAt,hexAt,heightAt,rnd,towns:PLACES.towns,rivers:REALR,paths:DPATHS,zc:ZC,world:WORLD,relief:+ui.relief.value});itReady=true;}
 // Splat, far out (the author, 17 Nov 2026: "Why is the far away view lots of tiles? Just make one smaller version of the
 // individual base tiles on all rotations! At 1/2 then 1/4 then 1/8 and 1/16"): beyond scale 5 the picture is drawn from the
 // far tiles (scales 6 to 9, build-far.py), each at its own size, so a window never needs more than a handful.
 const k=SPLAT?(n>=5?Math.min(9,n+1):Math.max(3,IT.scaleOf(stepOf(n)[0]))):IT.scaleOf(stepOf(n)[0]);
 const f=2**(n+1-k),[cx,cy]=IT.toPx(k,view.x,view.y),T=IT.T,x0=Math.floor((cx-w/2*f-200)/T),x1=Math.floor((cx+w/2*f+200)/T),y0=Math.floor((cy-h/2*f-260)/T),y1=Math.floor((cy+h/2*f+700)/T),want=[],vis=[],miss=[];
 for(let tj=y0;tj<=y1;tj++)for(let ti=x0;ti<=x1;ti++)want.push([Math.hypot((ti+.5)*T-cx,(tj+.5)*T-cy),ti,tj]);want.sort((a,b)=>a[0]-b[0]);itTick++;for(let i=0;i<2048;i+=2){itTable[i]=255;itTable[i+1]=0;}
 let lowMiss=0;const slot=(ti,tj,layer,sh)=>{if(ti-x0<32&&tj-y0<32){const n=((tj-y0)*32+ti-x0)*2;itTable[n]=layer;itTable[n+1]=sh;}},first=[],saved=[],asked=new Set();
 for(const [,ti,tj] of want){const key=keyOf(k,ti,tj),e=itTiles.get(key);
  // SPLAT: a tile that was never drawn at this scale is shown from the next coarser scale that has it (fetched if need be), for good
  if(SPLAT&&k<9&&planOf(key,k,ti,tj)===SPLATMISS){let got=false;for(let sh=1;k+sh<=9;sh++){const ak=keyOf(k+sh,ti>>sh,tj>>sh),a=itTiles.get(ak);if(a){a.last=itTick;slot(ti,tj,a.empty?254:a.layer,sh);got=true;break;}if(planOf(ak,k+sh,ti>>sh,tj>>sh)!==SPLATMISS||k+sh===9){if(!asked.has(ak)){asked.add(ak);saved.push([ak,k+sh,ti>>sh,tj>>sh]);}break;}}continue;}
  if(!e){miss.push([key,k,ti,tj]);
   // Not there yet: the nearest coarser tile that is stands in for it, and is kept alive while it does. If none is, the
   // next coarser scale's tile is asked for first: it covers four or sixteen of these and is soon there. (Beyond the
   // farthest scale that is ever shown as itself, 5, a scale 7 is painted only for this: one tile holds a quarter of the world.)
   let got=false;for(let sh=1;k+sh<=(SPLAT?9:7)&&!got;sh++){const a=itTiles.get(keyOf(k+sh,ti>>sh,tj>>sh));if(a){a.last=itTick;slot(ti,tj,a.empty?254:a.layer,sh);got=true;}}
   // Still nothing: the coarse stand-in, put together on the spot.
   // (Splat: the stand-in is the far tile an eighth the size, or a sixteenth, that holds this place: a few small files that
   // are asked for before anything else. Nothing is put together here.)
   if(!got&&SPLAT&&k<9){const kp=k<8?8:9,sh=kp-k,ak=keyOf(kp,ti>>sh,tj>>sh);if(!asked.has(ak)&&!itTiles.has(ak)&&planOf(ak,kp,ti>>sh,tj>>sh)!==SPLATMISS){asked.add(ak);saved.push([ak,kp,ti>>sh,tj>>sh]);}}
   if(!got&&WORLD&&!SPLAT&&k<7){const sh=7-k,ak=keyOf(7,ti>>sh,tj>>sh);if(!itTiles.has(ak)){const px=lowTile(ti>>sh,tj>>sh);if(px)itStore(ak,{pixels:px,things:[],ms:0});}const a=itTiles.get(ak);if(a){a.last=itTick;slot(ti,tj,a.empty?254:a.layer,sh);got=true;}}
   // A saved coarser tile (scales 4 and 5 are saved for the whole world) only needs fetching, so it is asked for
   // before anything that has to be painted.
   if(!got&&k<7&&planOf(key,k,ti,tj)===null){const ask=kp=>{const sh=kp-k,ak=keyOf(kp,ti>>sh,tj>>sh);if(!asked.has(ak)&&!itTiles.has(ak)){asked.add(ak);(planOf(ak,kp,ti>>sh,tj>>sh)===null?first:saved).push([ak,kp,ti>>sh,tj>>sh]);}return planOf(ak,kp,ti>>sh,tj>>sh)!==null;};
    if(k<4){const ok=ask(4);if(!ok)ask(k<2?2:4);}else if(k<5)ask(5);else ask(7);}
   continue;}
  e.last=itTick;if(e.empty)slot(ti,tj,254,0);else{vis.push(e);slot(ti,tj,e.layer,0);}}
 miss.unshift(...saved,...first);
 // No more tiles are asked for than there are layers to hold them.
 if(!quiet){itQueue=miss.slice(0,Math.max(0,ITL-vis.length));itLeft=itQueue.length+(itJob?1:0);}
 gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,itTab);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,32,32,gl.RG,gl.UNSIGNED_BYTE,itTable);return {k,vis,x0,y0,miss:miss.length+lowMiss};}
// Painting goes on between frames, a few milliseconds at a time, so the view never waits for a tile. True while
// there is more to paint.
let itQueue=[],itJob=null,itNew=false,itDone=0;
// A painted tile takes a layer of the array texture (the least recently seen gives up its own when all are taken).
function itStore(key,r){itNew=true;itDone++;if(!r){itTiles.set(key,{empty:true,last:itTick});return;}
 let layer=-1;const used=new Set();for(const o of itTiles.values())if(!o.empty)used.add(o.layer);for(let l=0;l<ITL;l++)if(!used.has(l)){layer=l;break;}
 if(layer<0){let old=null,ok=null;for(const [kk,o] of itTiles)if(!o.empty&&o.last<itTick&&(!old||o.last<old.last)){old=o;ok=kk;}if(!old)return;layer=old.layer;itTiles.delete(ok);}
 gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D_ARRAY,itArr(true));gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,IT.T,IT.T,1,gl.RGBA,gl.UNSIGNED_BYTE,r.pixels);itTiles.set(key,{layer,things:r.things,ms:r.ms,last:itTick});}
// Tiles painted ahead of time (diagnostics/diorama/italy-scene/bake-ground.mjs writes them, with a list of what
// exists): a tile on the list is fetched as a picture and its things instead of being painted, and a tile the list
// says is all sea costs nothing. Without a list, or for a tile not on it, the page paints as before.
const setDir=i=>`assets/diorama-italy/${SPLAT?SPLATSET:'ground-world-v3'}/t${i>>1}${i&1?'h':''}/`,gdir=()=>WORLD?setDir(2*TURN+HALF):'assets/diorama-italy/ground-v4'+(HALF?'h':'')+'/',NOBAKED=/[?&]nobaked/.test(SEARCH),getIndex=d=>fetch(BASE+d+'index.json',SPLAT?{}:{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),BAKEDT=WORLD&&!NOBAKED?await Promise.all([0,1,2,3,4,5,6,7,8,9,10,11].map(i=>getIndex(setDir(i)))):null;// Italy's detailed map has two turns: its own and the next twelfth on (north there runs from about 1 to 31 degrees off up).
const BAKEDI=WORLD||NOBAKED?null:[await getIndex('assets/diorama-italy/ground-v4/'),await getIndex('assets/diorama-italy/ground-v4h/')];let BAKED=NOBAKED?null:WORLD?BAKEDT[2*TURN+HALF0]:BAKEDI[HALF0];const itLoading=new Set(),bakeCv=document.createElement('canvas');bakeCv.width=bakeCv.height=512;const bakeCx=bakeCv.getContext('2d',{willReadFrequently:true});
// A saved tile's things are a picture too (<ti>_<tj>.t.png): one pixel per thing, at the texel its foot stands on. Red is
// its number in the names table, green and blue how far it stands off the texel's middle (1/256 texel, 128 = on it),
// alpha 255 minus its flags (1 house, 2 on a dark hillside). Rows below 512 hold, as pixel pairs, the few things that
// share a texel with another: the thing, then its texel (x low, x high, y low, 255 - y high). Read here byte for byte,
// not through a canvas, which would round the colours of pixels that are not fully opaque.
async function thingsOf(buf,k,ti,tj,names=BAKED.names){const b=new Uint8Array(buf),dv=new DataView(buf),parts=[];let W=0,H=0,o=8;while(o<b.length){const len=dv.getUint32(o),ty=String.fromCharCode(b[o+4],b[o+5],b[o+6],b[o+7]);if(ty==='IHDR'){W=dv.getUint32(o+8);H=dv.getUint32(o+12);if(b[o+16]!==8||b[o+17]!==6||b[o+20])throw new Error('things picture: not plain RGBA');}else if(ty==='IDAT')parts.push(b.subarray(o+8,o+8+len));o+=12+len;}
 const raw=new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),row=W*4+1,out=[],one=(p,li,lj)=>{const [x,y]=IT.toXY(k,ti*512+li+(raw[p+1]-128)/256,tj*512+lj+(raw[p+2]-128)/256),f=255-raw[p+3];out.push({name:names[raw[p]],x,y,house:f&1,dk:f&2?1:0});};
 for(let j=0;j<H;j++){if(raw[j*row])throw new Error('things picture: filtered rows');if(j<512){for(let i=0;i<W;i++){const p=j*row+1+i*4;if(raw[p+3])one(p,i,j);}}else for(let i=0;i+1<W;i+=2){const p=j*row+1+i*4;if(raw[p+3])one(p,raw[p+4]|raw[p+5]<<8,raw[p+6]|(255-raw[p+7])<<8);}}return out;}
// Which saved tiles make up a tile of the present arrangement. The six saved sets are the home arrangement in each
// turn, so between them they hold every piece in every one of its six orientations; and a piece placed anywhere is
// one of those, moved by whole big cells, which is a whole number of tiles at every scale. So for each piece that
// reaches into the tile: the set (its own turn plus the view's), the tile there, and how far it was moved. The answer
// is null where a tile has to be painted here instead, and an empty list where it is all sea.
const planMemo=new Map(),nearPc=(C,x,y)=>{let b=0,bd=1e18;for(const c of C){const d=(c[1]-x)**2+(c[2]-y)**2;if(d<bd){bd=d;b=c[0];}}return b;};
function plan0(k,ti,tj){
 if(!WORLD){const bk=BAKED&&BAKED[k]?BAKED[k][ti+','+tj]:undefined;return bk===undefined?null:bk===0?[]:[{dir:gdir(),sti:ti,stj:tj,D:[0,0],names:BAKED.names,id:-1,ix:BAKED,dx:0,dy:0}];}
 if(!BAKEDT)return null;const C=ORDER.map(id=>{const f=XF[id],[x,y]=ptTo(...XY(f.hq,f.hr),f);return [id,x,y];}),ids=new Set();for(let j=0;j<=32;j++)for(let i=0;i<=32;i++){const [x,y]=IT.toXY(k,ti*512+i*16,tj*512+j*16);ids.add(nearPc(C,x,y));}
 // (In the six in-between turns a big cell is not a whole number of texels, so there a piece's saved picture is laid
 // down to the nearest texel and one tile takes from up to four saved ones a piece.)
 const out=[];let whole=true;for(const id of ids){const f=XF[id],t=(f.k+TURN)%6,si=2*t+HALF,ix=BAKEDT[si];if(!ix||!ix[k])return SPLAT?SPLATMISS:null;const [pq,pr]=rotQR(f.pq,f.pr,TURN),[hq,hr]=rotQR(f.hq,f.hr,t),D=XY(pq-hq,pr-hr),[mx,my]=IT.toPx(k,D[0],D[1]),ox=Math.round(mx),oy=Math.round(my);if(ox%512||oy%512)whole=false;
  for(let stj=Math.floor((tj*512-oy)/512);stj<=Math.floor((tj*512+511-oy)/512);stj++)for(let sti=Math.floor((ti*512-ox)/512);sti<=Math.floor((ti*512+511-ox)/512);sti++){const bk=ix[k][sti+','+stj];if(bk===undefined)return SPLAT?SPLATMISS:null;if(bk===1)out.push({dir:k>5?setDir(si).replace('splat-world','splat-far'):setDir(si), /* (the far tiles are a set of their own: build-far.py) */sti,stj,D,names:ix.names,id,ix,dx:sti*512+ox-ti*512,dy:stj*512+oy-tj*512});}}
 out.C=C;out.multi=ids.size>1||!whole;return out;}
const planOf=(key,k,ti,tj)=>{if(NOBAKED)return null;let p=planMemo.get(key);if(p===undefined){if(planMemo.size>4000)planMemo.clear();p=plan0(k,ti,tj);planMemo.set(key,p);}return p;};
// The stand-in that is always there: each saved set's whole world, kept in memory at a quarter of the farthest saved
// scale's size (one texel in sixteen of scale 5, which is scale 7), a few megabytes a set. From these a scale 7 tile of
// any arrangement is put together at once, with no fetching and no painting, so a tile that is not ready yet shows
// this coarse picture of the same ground and never the plain ground under it. The sets are fetched ahead: the present
// turn's first, then the other five.
const MOS=new Array(12).fill(null),mosBusy=new Set();
async function mosLoad(t){if(!BAKEDT||!BAKEDT[t]||!BAKEDT[t][5]||MOS[t]||mosBusy.has(t))return;mosBusy.add(t);try{const ix=BAKEDT[t][5];let a=1e9,b=-1e9,c=1e9,d=-1e9;const have=[];for(const key of Object.keys(ix)){const [i,j]=key.split(',').map(Number);a=Math.min(a,i);b=Math.max(b,i);c=Math.min(c,j);d=Math.max(d,j);if(ix[key]===1)have.push([i,j]);}
  const W=(b-a+1)*128,H=(d-c+1)*128,px=new Uint32Array(W*H);
  // The splat view's stand-in is one small picture of the whole turn (build-low.py: 64 pixels a tile, drawn here at twice that), so the first thing a visitor sees costs one request of about 140 KB and every finer tile then loads over it.
  if(SPLAT){const im=await fetch(IMG(`assets/diorama-italy/${SPLATSET.replace('world','low')}/t${t>>1}${t&1?'h':''}.png`)).then(r=>r.blob()).then(bl=>createImageBitmap(bl,{premultiplyAlpha:'none',colorSpaceConversion:'none'})),w2=W>>1,h2=H>>1,cv=document.createElement('canvas');cv.width=w2;cv.height=h2;const c2=cv.getContext('2d',{willReadFrequently:true});c2.globalCompositeOperation='copy';c2.drawImage(im,0,0);const s=new Uint32Array(c2.getImageData(0,0,w2,h2).data.buffer);for(let y=0;y<H;y++)for(let x=0;x<W;x++)px[y*W+x]=s[(y>>1)*w2+(x>>1)];}
  else for(let n=0;n<have.length;n+=6)await Promise.all(have.slice(n,n+6).map(async([i,j])=>{const im=await fetch(IMG(`${setDir(t)}5/${i}_${j}.png`)).then(r=>r.blob()).then(bl=>createImageBitmap(bl,{premultiplyAlpha:'none',colorSpaceConversion:'none'}));
    bakeCx.clearRect(0,0,512,512);bakeCx.globalCompositeOperation='copy';bakeCx.drawImage(im,0,0);const src=new Uint32Array(bakeCx.getImageData(0,0,512,512).data.buffer),ox=(i-a)*128,oy=(j-c)*128;for(let y=0;y<128;y++)for(let x=0;x<128;x++)px[(oy+y)*W+ox+x]=src[(y*4+1)*512+x*4+1];}));
  MOS[t]={i0:a*128,j0:c*128,W,H,px};try{dirty=true;}catch{}}catch(e){console.warn('coarse stand-in set failed',t,e);}mosBusy.delete(t);}
function lowTile(ti,tj){if(!WORLD||!BAKEDT)return null;const C=[],info={};for(const id of ORDER){const f=XF[id],t6=(f.k+TURN)%6,t=2*t6+HALF;if(!MOS[t]){mosLoad(t);return null;}const [x,y]=ptTo(...XY(f.hq,f.hr),f);C.push([id,x,y]);const [pq,pr]=rotQR(f.pq,f.pr,TURN),[hq,hr]=rotQR(f.hq,f.hr,t6),D=XY(pq-hq,pr-hr),[mx,my]=IT.toPx(7,D[0],D[1]);info[id]={m:MOS[t],dx:Math.round(mx)+MOS[t].i0,dy:Math.round(my)+MOS[t].j0};}
 const out=new Uint32Array(262144),[x0,y0]=IT.toXY(7,ti*512+.5,tj*512+.5),[xi,yi]=IT.toXY(7,1,0),[xj,yj]=IT.toXY(7,0,1);for(let j=0,n=0;j<512;j++)for(let i=0;i<512;i++,n++){const q=info[nearPc(C,x0+xi*i+xj*j,y0+yi*i+yj*j)],m=q.m,u=ti*512+i-q.dx,v=tj*512+j-q.dy;if(u>=0&&v>=0&&u<m.W&&v<m.H)out[n]=m.px[v*m.W+u];}
 return new Uint8Array(out.buffer);}
if(WORLD&&BAKEDT)(async()=>{if(!SPLAT)await mosLoad(2*TURN+HALF0); /* (splat: the first frame asks for the turn it opens in) */if(!SPLAT)for(let t=0;t<12;t++)await mosLoad(t);})();
// Fetch a tile's saved parts and put them together: where two or three pieces meet in it, each texel comes from the
// part of the piece it lies in (the nearest piece's middle), and so does each thing.
async function itFetch(key,k,ti,tj,plan){itLoading.add(key);let at=null;try{
  const parts=await Promise.all(plan.map(async p=>{at=p;const u=`${p.dir}${k}/${p.sti}_${p.stj}`,[im,things]=await Promise.all([fetch(IMG(u+(SPLAT?'.webp':'.png'))) /* the splat tiles are published as lossless WebP (to-webp.py): the same pixels, a third fewer bytes */.then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})),SPLAT?[]:fetch(IMG(u+'.t.png')).then(r=>r.arrayBuffer()).then(b=>thingsOf(b,k,p.sti,p.stj,p.names))]);return {p,im,things};}));
  const px=im=>{bakeCx.clearRect(0,0,512,512);bakeCx.globalCompositeOperation='copy';bakeCx.drawImage(im,0,0);return new Uint8Array(bakeCx.getImageData(0,0,512,512).data.buffer.slice(0));};let pixels,things;
  if(!plan.multi){pixels=px(parts[0].im);const D=parts[0].p.D;things=D[0]||D[1]?parts[0].things.map(t=>({...t,x:t.x+D[0],y:t.y+D[1]})):parts[0].things;}
  else{const C=plan.C,own=new Uint8Array(262144),[x0,y0]=IT.toXY(k,ti*512+.5,tj*512+.5),[xi,yi]=IT.toXY(k,1,0),[xj,yj]=IT.toXY(k,0,1);for(let j=0,n=0;j<512;j++)for(let i=0;i<512;i++)own[n++]=nearPc(C,x0+xi*i+xj*j,y0+yi*i+yj*j);
   pixels=new Uint8Array(1048576);things=[];for(const {p,im,things:th} of parts){const d=px(im),a=new Uint32Array(d.buffer),o=new Uint32Array(pixels.buffer),xa=Math.max(0,p.dx),xb=Math.min(512,p.dx+512),ya=Math.max(0,p.dy),yb=Math.min(512,p.dy+512);for(let j=ya;j<yb;j++)for(let i=xa,n=j*512+xa,m=(j-p.dy)*512+xa-p.dx;i<xb;i++,n++,m++)if(own[n]===p.id)o[n]=a[m];
    for(const t of th){const x=t.x+p.D[0],y=t.y+p.D[1];if(nearPc(C,x,y)!==p.id)continue;const [u,v]=IT.toPx(k,x,y);if(u>=ti*512&&u<ti*512+512&&v>=tj*512&&v<tj*512+512)things.push({...t,x,y});}}}
  itStore(key,{pixels,things,ms:0});}catch(e){console.warn('saved tile failed, painting it',key,e);if(at)at.ix[k][at.sti+','+at.stj]=undefined;planMemo.clear();}itLoading.delete(key);dirty=true;}
// Saved tiles only need fetching, so they are started first and never wait behind a tile being painted.
function itWork(ms){const t0=performance.now();
 for(let i=0;i<itQueue.length&&itLoading.size<8;i++){const nx=itQueue[i];if(itTiles.has(nx[0])||itLoading.has(nx[0])){itQueue.splice(i--,1);continue;}const pl=planOf(nx[0],nx[1],nx[2],nx[3]);if(pl===null)continue;itQueue.splice(i--,1);if(!pl.length)itStore(nx[0],null);else itFetch(nx[0],nx[1],nx[2],nx[3],pl);}
 while(performance.now()-t0<ms){if(!itJob){const i=itQueue.findIndex(nx=>!itTiles.has(nx[0])&&!itLoading.has(nx[0])&&planOf(nx[0],nx[1],nx[2],nx[3])===null);if(i<0)break;const nx=itQueue.splice(i,1)[0];
   itJob={key:nx[0],g:IT.tileSteps(nx[1],nx[2],nx[3])};}
  const st=itJob.g.next();if(!st.done)continue;const key=itJob.key;itJob=null;itStore(key,st.value);}
 itLeft=itQueue.length+(itJob?1:0)+itLoading.size;return itLeft>0;}
let itLeft=0;
const scene=()=>{if(!SCB){SCB=SCN.build({kindAt,hexAt,heightAt,rnd});SCB.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,SCB.tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,SCB.w,SCB.h,0,gl.RGBA,gl.UNSIGNED_BYTE,SCB.pixels);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);SCB.texS=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,SCB.texS);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,SCB.w,SCB.h,0,gl.RED,gl.UNSIGNED_BYTE,SCB.cast);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);console.log('Naples scene: '+SCB.things.length+' things, painted in '+SCB.ms+' ms');}return SCB;};
const tTops=texOf(tops),tCliffs=texOf(cliffs),tTrees=texOf(sheet);
// The scene's sprites redrawn at twice and four times the size (diorama-splat-scene-art-hi.mjs), on a sheet of their own.
const HI=SCN&&SCN.sheetOf?await import('./diorama-splat-scene-art-hi.mjs?v=1').catch(e=>{console.error(e);return null;}):null,sheetHi=document.createElement('canvas');sheetHi.width=4096;sheetHi.height=8192; /* twice as tall since 16 Nov 2026: the towers and landmarks, redrawn larger to the author's size tiers, no longer fitted, and the page had been leaving them out without a word */
const hiSpr=HI?(()=>{const c=sheetHi.getContext('2d'),a=SCN.sheetOf(c,HI.ART2,1,1,2040),b=SCN.sheetOf(c,HI.ART4,1,a.bottom+3,2040);if(b.bottom>1022)console.warn('hi-res sprite sheet is too small');return {2:a,4:b};})():null;
// The houses and the church tower at 2x and 4x come from their point models instead (diorama-scene-house3d.mjs, baked
// by diagnostics/diorama/italy-scene/bake-houses3d.cjs into one sheet), so a closer step shows more of the same
// building. They take the place of the enlarged letter houses; ?letters keeps those, to compare.
const ROOFSH=.7,mdl={};if(hiSpr&&!SPLAT&&!/[?&]letters/.test(SEARCH)){const [im,js]=await Promise.all([new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG('assets/diorama-italy/houses3d.png?v=8');}),fetch(BASE+'assets/diorama-italy/houses3d.json?v=8').then(r=>r.ok?r.json():null).catch(()=>null)]);
 if(im&&js&&im.height<=1020){sheetHi.getContext('2d').drawImage(im,0,1026);for(const m of [1,2,4]){mdl[m]={};for(const [name,sp] of Object.entries(js[m]||{}))mdl[m][name]={...sp,y:sp.y+1026};}}}
// The trees and bushes come from point models too (diorama-scene-tree3d.mjs, baked by bake-trees3d.cjs), at every
// size, so they are seen from the map's own camera. What has no model yet (rocks, haystacks, boats) keeps its
// drawing; the 1x drawings are copied onto this sheet so that everything of a picture is on one texture.
// Until a lifezone's own plant has a model on the sheet, the nearest thing the scene already has stands in for it.
const STANDIN={heather:'bush2',cushion:'bush2',lichenRock:'rockS',birch:'roundB',spruceL:'cypX',spruceS:'cypS',grassTuft:'bush2',sage:'bush',cedar:'roundF',fern:'bush2',saguaro:'cypS',barrel:'bush2',agave:'bush',acacia:'pineX',acaciaS:'pineL',palm:'pineL',palmS:'pineS',banana:'bush',giant:'roundF',jungle:'roundE'};
const tre={},one1x={};if(hiSpr&&mdl[1]){const [im,js]=await Promise.all([new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG('assets/diorama-italy/trees3d.png?v=7');}),fetch(BASE+'assets/diorama-italy/trees3d.json?v=7').then(r=>r.ok?r.json():null).catch(()=>null)]),c=sheetHi.getContext('2d');
 if(im&&js&&im.height<=600&&!/[?&]lettertrees/.test(SEARCH)){c.drawImage(im,0,2060);for(const m of [1,2,4]){tre[m]={};for(const [name,sp] of Object.entries(js[m]||{}))tre[m][name]={...sp,y:sp.y+2060};}}
 // the plants of the other lifezones (Splatty's models, baked by bake-plants3d.cjs), on the sheet's right half under the building styles
 {const [pm,pj]=await Promise.all([new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG('assets/diorama-italy/plants3d.png?v=1');}),fetch(BASE+'assets/diorama-italy/plants3d.json?v=1').then(r=>r.ok?r.json():null).catch(()=>null)]);
  if(pm&&pj&&tre[1]&&pm.height<=1000){c.drawImage(pm,2050,3000);for(const m of [1,2,4])for(const [name,sp] of Object.entries(pj[m]||{}))tre[m][name]={...sp,x:sp.x+2050,y:sp.y+3000};}}
 c.drawImage(sheet,0,2304,2048,316,0,2700,2048,316);for(const [name,pair] of Object.entries(scnSprites))one1x[name]={...pair[0],y:pair[0].y-2304+2700};}
// Landmarks and the other buildings (Splatty's point models, baked by bake-buildings3d.cjs): the Colosseum at Rome
// and the Leaning Tower at Pisa; a castle beside about one town in five of 20,000 people or more, a ruin outside
// about one in eight, a lighthouse on the shore by about half of the towns that have sea close by. Places come
// from each town's own number, so they never move. (No bridges yet: the author set those aside.)
const bld={};if(hiSpr&&mdl[1]){const [im,js]=await Promise.all([new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG('assets/diorama-italy/buildings3d.png?v=2');}),fetch(BASE+'assets/diorama-italy/buildings3d.json?v=2').then(r=>r.ok?r.json():null).catch(()=>null)]);
 if(im&&js&&im.height<=1000){sheetHi.getContext('2d').drawImage(im,0,3040);for(const m of [1,2,4]){bld[m]={};for(const [name,sp] of Object.entries(js[m]||{}))bld[m][name]={...sp,y:sp.y+3040};}}}
const MARKNAME={colosseum:'Colosseum',pisa:'Leaning Tower of Pisa'};
// The world's landmarks and the big cities' towers (Splatty's point models, 16 November 2026, baked by
// diagnostics/diorama/splat/scene-bake3d.cjs): two sheets of their own, laid on the page's sheet under the building
// styles, each drawing in twelve turns (name@0..11, the model turned 30 degrees a step); and two lists, which
// landmark stands by which town and which towers each big town gets. (The styles' sheet above them may be 1,715
// tall at most, the towers 465, the landmarks 800: the plants begin at 3,000.)
const XS={t:{},w:{},c:{}},WONDERS=[],TOWERTOWNS=[];if(WORLD&&hiSpr&&mdl[1]){const dir='assets/diorama-splat/',pic=u=>new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG(dir+u);}),js=u=>fetch(BASE+dir+u).then(r=>r.ok?r.json():null).catch(()=>null);
 const [ti,tj,wi,wj,wp,tt]=await Promise.all([pic('towers3d.png?v=1'),js('towers3d.json?v=1'),pic('wonders3d.png?v=1'),js('wonders3d.json?v=1'),js('wonders-places.json?v=1'),js('towers-towns.json?v=1')]),c=sheetHi.getContext('2d');
 if(ti&&tj&&ti.height<=1400){c.drawImage(ti,0,4100);for(const m of [1,2,4]){XS.t[m]={};for(const [name,sp] of Object.entries(tj[m]||{}))XS.t[m][name]={...sp,y:sp.y+4100};}if(tt)TOWERTOWNS.push(...tt.towns);}else if(ti)console.warn('towers sheet does not fit: left out');
 // The coast's own things (Splatty's coast3d, same day): rocks and stacks, a rock for a lighthouse, icebergs and floes,
 // each anchored on the waterline; laid at the foot of the page's sheet on the left.
 {const [ci,cj]=await Promise.all([pic('coast3d.png?v=1'),js('coast3d.json?v=1')]);if(ci&&cj&&ci.height<=430){c.drawImage(ci,0,3660);for(const m of [1,2,4]){XS.c[m]={};for(const [name,sp] of Object.entries(cj[m]||{}))XS.c[m][name]={...sp,y:sp.y+3660};}}}
 if(wi&&wj&&wi.height<=4000){c.drawImage(wi,2050,4100);for(const m of [1,2,4]){XS.w[m]={};for(const [name,sp] of Object.entries(wj[m]||{}))XS.w[m][name]={...sp,x:sp.x+2050,y:sp.y+4100};}if(wp)WONDERS.push(...wp.places);}else if(wi)console.warn('landmarks sheet does not fit: left out');}
// The splat view draws no landmark sprites (they are in its tiles) but still names the landmarks: their list alone is read, two kilobytes.
if(SPLAT){const wp=await fetch(BASE+'assets/diorama-splat/wonders-places.json?v=1').then(r=>r.ok?r.json():null).catch(()=>null);if(wp)WONDERS.push(...wp.places);}
// Rocks in the sea (the author: "we had seaside rocks and cliff sides ... rocks on the water ... the waves splashing on
// the rocks, especially like lighthouse"): where the land at the water's edge stands two steps high or more (about
// one shore hexagon in seven: the cliff coasts), the water beside it holds a rock or two more often than not, close
// in under the land; and each lighthouse has its own. By rule from each hexagon's own number, so they never move.
const ROCKS=['reef','rockA','rockB','rockA','stackS','stackT','stackD','reef'],ICE=['floeS','floeM','floeM','floeL','floeS','bergS','bergM','bergL','bergT'];
let rocksKey='',rocksList=[];const rocksNear=()=>{if(!WORLD)return [];const [q0,r0]=hexR(view.x,view.y),key=(q0>>3)+','+(r0>>3)+','+TURN+','+(NET?NET.map(p=>p.Q+'.'+p.S+'.'+p.r).join('/'):'');if(key===rocksKey)return rocksList;rocksKey=key;const out=[],RR=44;
 for(let dq=-RR;dq<=RR;dq++)for(let dr=-RR;dr<=RR;dr++){const q=q0+dq,r=r0+dr,kd=kindAt(q,r);if(kd<16||kd>=32)continue;const u=rnd(q,r,631);if(u>=.6)continue;for(let b=0;b<6;b++){const lq=q+N6[b][0],lr=r+N6[b][1];if(kindAt(lq,lr)>=16||stepsAt(lq,lr)<2)continue;
   const cx=1.5*q,cy=S3*(r+q/2),lx=1.5*lq,ly=S3*(lr+lq/2);for(let n=0;n<(u<.25?2:1);n++){const t=.3+.22*rnd(q,r,633+n),w=(rnd(q,r,635+n)-.5)*.7,x=cx+(lx-cx)*t-(ly-cy)*w*.5,y=cy+(ly-cy)*t+(lx-cx)*w*.5,f=coastAt(x,y);if(f>=0&&f<.4){const o=[x,y];o.kind=ROCKS[Math.floor(rnd(q,r,637+n)*ROCKS.length)];out.push(o);}}break;}}
 for(const mk of seenMarks())if(mk.rock&&Math.abs(mk.x-view.x)<RR*1.5&&Math.abs(mk.y-view.y)<RR*1.5){const o=[mk.rock[0],mk.rock[1]];o.kind='lightRock';o.light=1;out.push(o);}
 // Ice on cold seas (the author: "We also have icebergs and ice sheets"): beyond 56 degrees, in the polar sea's kind,
 // about one sea hexagon in sixteen holds a berg or a floe, three in ten close under a shore; floes more often than bergs.
 {const fe=WORLD?fileEye():null,la=fe?latRaw(fe.x,fe.y):null;if(la!==null&&Math.abs(la)>56)for(let dq=-RR;dq<=RR;dq++)for(let dr=-RR;dr<=RR;dr++){const q=q0+dq,r=r0+dr;if(kindAt(q,r)!==16)continue;const u=rnd(q,r,641),x=1.5*q+(rnd(q,r,643)-.5)*.9,y=S3*(r+q/2)+(rnd(q,r,645)-.5)*.9,f=coastAt(x,y);if(f<0||f>.4)continue;if(u<(f>.04?.3:.06)){const o=[x,y];o.kind=ICE[Math.floor(rnd(q,r,647)*ICE.length)];o.ice=1;out.push(o);}}}
 rocksList=out;return out;};
let itMarks=null;const marksOf=()=>{if(itMarks)return itMarks;itMarks=[];const T=PLACES.towns,kd=(x,y)=>kindAt(...hexAt(x,y)),land=(x,y)=>kd(x,y)<16,sea=(x,y)=>{const k=kd(x,y);return k>=16&&k<32;},find=n=>T.find(t=>t[0]===n);
 const rome=find('Rome'),pisa=find('Pisa');if(rome)itMarks.push({name:'colosseum',x:rome[1]+.3,y:rome[2]+.2,big:1});if(pisa)itMarks.push({name:'pisa',x:pisa[1]-.25,y:pisa[2]+.15,big:1});
 // A landmark stands just off its town's middle; a town's towers stand in a tight spiral about it, the first in the
 // middle. Each remembers which way its piece of the world is turned, for its drawing's turn.
 {const town=(n,c)=>T.find(t=>t[0]===n&&t[5]===c),kAt=(x,y)=>{const [q,r]=hexR(x,y),a=q-G.q0,b=r-G.r0,n0=a<0||b<0||a>=G.w||b>=G.h?-1:SRC[b*G.w+a];return n0<0?0:XF[ORDER[P0[n0]]].k;};
  for(const [id,,,title,tn,cc] of WONDERS){const t=town(tn,cc);if(!t)continue;let x=t[1],y=t[2];for(const [dx,dy] of [[-1.5,-1],[1.6,-.9],[-1.6,.9],[1.5,1],[.8,.5],[-.8,.5]])if(land(t[1]+dx,t[2]+dy)&&land(t[1]+dx*1.4,t[2]+dy*1.4)){x=t[1]+dx;y=t[2]+dy;break;} // (to one side of the town, clear of its houses and towers, on land)
   itMarks.push({name:'w:'+id,sheet:'w',id,x,y,big:1,title,kp:kAt(x,y)});}
  // A lighthouse on the shore by about half the towns of 250,000 people and more that have sea close by, on a rock of
  // its own just off the land.
  T.forEach((t,i)=>{if(!WORLD||t[3]<250000||rnd(i,13,607)>=.5)return;const a=rnd(i,9,603)*Math.PI*2;search:for(const d of [.9,1.4,2,2.6])for(let j=0;j<16;j++){const b=j/16*Math.PI*2+a,x=t[1]+Math.cos(b)*d,y=t[2]+Math.sin(b)*d;if(land(x,y)&&coastAt(x,y)>.56&&sea(x+Math.cos(b)*.9,y+Math.sin(b)*.9)){let rx=x,ry=y;for(let u=.2;u<1.2;u+=.1){rx=x+Math.cos(b)*u;ry=y+Math.sin(b)*u;if(coastAt(rx,ry)<.4)break;}itMarks.push({name:'light',x,y,lh:1,rock:[rx,ry],pop:t[3]});break search;}}});
  for(const [tn,cc,,,,list] of TOWERTOWNS){const t=town(tn,cc);if(!t)continue;list.forEach((id,i)=>{const an=i*2.4+rnd(Math.round(t[1]),Math.round(t[2]),611)*6,rad=i?.2+.1*i:0;let x=t[1]-.3+Math.cos(an)*rad,y=t[2]-.15+Math.sin(an)*rad;if(!land(x,y)){x=t[1];y=t[2];}itMarks.push({name:'t:'+id,sheet:'t',id,x,y,tower:1,kp:kAt(x,y)});});}}
 T.forEach((t,i)=>{if(WORLD||t[3]<20000||t===rome||t===pisa)return;const u=rnd(i,7,601),a=rnd(i,9,603)*Math.PI*2;
  if(u<.34)for(const d of u<.22?[.9,1.3,.6]:[1.9,2.4,1.5]){const x=t[1]+Math.cos(a)*d,y=t[2]+Math.sin(a)*d;if(land(x,y)&&land(x+.3,y)&&land(x-.3,y)){itMarks.push({name:(u<.22?'castle@':'ruin@')+Math.floor(rnd(i,11,605)*4),x,y});break;}}
  if(rnd(i,13,607)<.5)search:for(const d of [.8,1.3,1.9,2.5])for(let j=0;j<16;j++){const b=j/16*Math.PI*2+a,x=t[1]+Math.cos(b)*d,y=t[2]+Math.sin(b)*d;if(land(x,y)&&sea(x+Math.cos(b)*.7,y+Math.sin(b)*.7)){itMarks.push({name:'light',x,y,pop:t[3]});break search;}}});
 return itMarks;};
// Which of the things of note are shown at the present zoom: a matter of priority, not a rule for any one kind (the
// author, 16 Nov 2026: "should never see more than 1 or 2 [lighthouses] at the same time. But should not be a
// specific lighthouse rule but rather a question of priority in objects"). Every kind has a rank and the room it
// asks for on the screen: [rank, pixels clear of its own kind, pixels clear of anything ranked higher]. They are
// taken in order of rank, and within a kind the bigger town's first; one is left out when its room is taken. Room is
// in screen pixels, so more appear as the view goes in; it is worked out per doubling of the zoom, not per frame, so
// nothing comes and goes while the map is only moved.
const ROOM={big:[3,0,0],tower:[2,0,0],light:[1,1100,220],other:[1,0,0]},kindOfMark=mk=>mk.big?'big':mk.tower?'tower':mk.name==='light'?'light':'other';let seenAt=null;
const seenMarks=()=>{const all=marksOf(),sb=2**Math.round(Math.log2(Math.max(1e-6,view.s)));if(seenAt&&seenAt.src===all&&seenAt.sb===sb)return seenAt.list;const ppu=(WORLD?70:R0)*sb*(+ui.pixel.value||1) /* screen pixels to one lattice unit, measured: 30 at zoom .43 on the world map */,list=[];
 for(const mk of all.map((mk,i)=>[mk,i]).sort((a,b)=>ROOM[kindOfMark(b[0])][0]-ROOM[kindOfMark(a[0])][0]||(b[0].pop||0)-(a[0].pop||0)||a[1]-b[1]).map(e=>e[0])){const kd=kindOfMark(mk),[rank,own,above]=ROOM[kd];let ok=true;
  if(own||above)for(const o of list){const ko=kindOfMark(o),d=Math.hypot(o.x-mk.x,o.y-mk.y)*ppu;if((ko===kd&&d<own)||(ROOM[ko][0]>rank&&(d<above||(own&&d<3.5*ppu)))){ok=false;break;} /* (3.5 lattice units: the same town, however far in the view is) */}if(ok)list.push(mk);}
 seenAt={src:all,sb,list};rocksKey='';return list;};
// Which way a house faces: one of eight turns, from a direction that drifts slowly over the land, so neighbours
// stand nearly alike and distant villages do not (a flock), with one house in four a turn off its neighbours.
const turnAt=(x,y)=>{const S=7,gx=x/S,gy=y/S,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy;let cx=0,cy=0;for(const [a,b,wt] of [[ix,iy,(1-fx)*(1-fy)],[ix+1,iy,fx*(1-fy)],[ix,iy+1,(1-fx)*fy],[ix+1,iy+1,fx*fy]]){const t=rnd(a,b,977)*Math.PI*2;cx+=Math.cos(t)*wt;cy+=Math.sin(t)*wt;}
 const u=rnd(Math.round(x*16),Math.round(y*16),979);return ((Math.round(Math.atan2(cy,cx)/(Math.PI/4))+(u<.125?1:u<.25?-1:0))%8+8)%8;};
// The ways of building, for the coarse world (STYLES of diorama-scene-house3d.mjs, baked by bake-styles3d.cjs onto
// the sheet's right half). Each style has homes on the map, each with a reach. A house weighs every home by how
// close it is (1 at the home, 0 at its reach, squared) and draws its style from those weights with its own number:
// deep in one style's land every house is that style, half way between two homes they are half and half.
const sty={};if(WORLD&&hiSpr&&mdl[1]){const [im,js]=await Promise.all([new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG('assets/diorama-italy/styles3d.png?v=5');}),fetch(BASE+'assets/diorama-italy/styles3d.json?v=5').then(r=>r.ok?r.json():null).catch(()=>null)]);
 if(im&&js&&im.height<=1715){sheetHi.getContext('2d').drawImage(im,2050,0);for(const m of [1,2,4]){sty[m]={};for(const [name,sp] of Object.entries(js[m]||{}))sty[m][name]={...sp,x:sp.x+2050};}}}
// The city blocks (haussmann, brick: bake-blocks3d.cjs) are two more styles on a sheet of their own, which is laid in
// two parts where the page's sheet has room: the 1x and 2x drawings under the landmarks' buildings on the left, the
// 4x drawings under the plants on the right.
if(WORLD&&sty[1]){const [im,js]=await Promise.all([new Promise(r=>{const i=mkImg();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=IMG('assets/diorama-italy/blocks3d.png?v=4');}),fetch(BASE+'assets/diorama-italy/blocks3d.json?v=4').then(r=>r.ok?r.json():null).catch(()=>null)]);
 if(im&&js){const cut=Math.min(...Object.values(js[4]).map(v=>v.y))-1,c=sheetHi.getContext('2d');if(cut<=455&&im.height-cut<=990){c.drawImage(im,0,0,2040,cut,0,3200,2040,cut);c.drawImage(im,0,cut,2040,im.height-cut,2050,3100,2040,im.height-cut);
   for(const m of [1,2])for(const [name,sp] of Object.entries(js[m]||{}))sty[m][name]={...sp,y:sp.y+3200};for(const [name,sp] of Object.entries(js[4]||{}))sty[4][name]={...sp,x:sp.x+2050,y:sp.y-cut+3100};}else console.warn('city blocks sheet does not fit');}}
const homes=()=>WORLD?PLACES.styles||[]:[],SKIND={hA:'hA',hB:'hE',hC:'hA',hD:'hD',hE:'hE'};
const styleAt=(x,y)=>{const u=rnd(Math.round(x*16),Math.round(y*16),991),W={};let sum=0,best=null,bd=1e9;for(const [st,hx,hy,R,wt] of homes()){const d=Math.hypot(x-hx,y-hy)/R;if(d<bd){bd=d;best=st;}if(d<1){const w=(1-d)**2*(wt||1);W[st]=(W[st]||0)+w;sum+=w;}}
 if(!(sum>0))return best||'riviera';let a=u*sum;for(const st in W){a-=W[st];if(a<=0)return st;}return best;};
// Its roof: one of five colours, terracotta most often, by the house's own place (so it never changes).
const roofAt=(x,y)=>{const u=rnd(Math.round(x*16),Math.round(y*16),983);return u<.4?0:u<.6?1:u<.75?2:u<.9?3:4;};
const SKIP={},mdlOf=(m,t)=>{const mm=Math.min(4,m),M=mdl[mm];if(!M)return null;const k=/^(h[A-E])\d?[qy]?$/.exec(t.name),st=WORLD&&sty[mm]&&homes().length?styleAt(t.x,t.y):'riviera';
 if(st!=='riviera'){if(!k)return st==='colonial'||st==='slate'?M['towerr'+roofAt(t.x,t.y)]:SKIP;return sty[mm][st+':'+SKIND[k[1]]+'@'+turnAt(t.x,t.y)+'r'+(rnd(Math.round(t.x*16),Math.round(t.y*16),993)<.5?0:1)]||null;}
 return k?M[k[1]+'@'+turnAt(t.x,t.y)+'r'+roofAt(t.x,t.y)]:/^tower/.test(t.name)?M['towerr'+roofAt(t.x,t.y)]:null;};
const tHi=texOf(sheetHi);
// Italy's zoom steps alternate. An odd step out (-1, 1, 3) is a scene of its own, with more or fewer things; the step
// closer than it shows that same scene at twice the size with the 2x art, and closer than the closest scene the
// same again at 4x. So stepOf(n) = [the scene's step, how many times larger it is drawn].
const stepOf=n=>{const nS=n<-1?-1:(n&1)?n:n+1;return [nS,2**(nS-n)];};
// Each decoration's ladder of sizes, from one pixel up: 1, 2 and 4 pixels, then the plant drawn at 1x, 2x, 4x and 8x.
const ladders=[...decoKinds.map((st,i)=>[treeKinds[i%3][0],treeKinds[i%3][1],treeKinds[i%3][2],...st]),...treeKinds.map(st=>[...st,st[st.length-1]])];
// ---- The flat shore tops (baked for this trial on 14 November 2026): the shore's sand, water's edge and shallows as
// flat hexagon tops, one for every pattern of land neighbours of a water hexagon (water|<class>|<mask>) and a
// see-through overlay for every pattern of water neighbours of a land hexagon (sand|<mask>). Bit k is neighbour N6[k].
const FLAT=new Map();let tFlat=null,tFlat2=null;{const fm=SPLAT?null:await fetch(BASE+'assets/diorama-splat/flat-shore/manifest.json').then(r=>r.ok?r.json():null).catch(()=>null);if(fm){const im=mkImg();im.src=IMG('assets/diorama-splat/flat-shore/'+fm.sheets['1x'].file);await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;cv.getContext('2d').drawImage(im,0,0);tFlat=texOf(cv);tFlat2=await texUrl('assets/diorama-splat/flat-shore/'+fm.sheets['2x'].file).catch(()=>null);for(const t of fm.tiles)FLAT.set(t.key,(t['1x'][1]/28)*32+t['1x'][0]/56);}}
// ---- Rivers: flat corner pieces (baked 14 November 2026), one on every corner a river passes, laid on the ground. The
// list of corners and their pieces over Italy at levels 9 to 11 comes from scripts/list-flat-river-pieces.mjs.
const RIVMAP=new Map();let tRiver=null,tRivT=null,tRiver2=null,tRivT2=null;{const fm=await none().then(r=>r.ok?r.json():null).catch(()=>null),where=await none().then(r=>r.ok?r.json():null).catch(()=>null);
 if(fm&&where){}}
// ---- Towns and main roads over Italy (GeoNames places of 1,000 people or more, and Natural Earth roads), already
// placed on the lattice by scripts/build-italy-places.mjs. Roads are straight grey lines lying on the ground; towns are
// dots with labels drawn over the picture, the bigger the town the sooner it shows.
// The flow maps (scripts/build-real-rivers.py, scripts/build-flow-maps.py): real rivers as [q, r, to, km2] on the finest
// hexagons, made-up easy paths between towns, and the mountain map and flow as floats laid out like L11.bin.
const FLOWB=BASE+'assets/diorama-pixel-world/x4w/flow/',DPATHS=SPLAT?[]:(await fetch(FLOWB+`L${FINE}-paths.json`).then(r=>r.ok?r.json():null).catch(()=>null)||{paths:[]}).paths,
 f32=async name=>{if(SPLAT)return null;const b=await fetch(FLOWB+name).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);return b&&b.byteLength===(WORLD?G0.w*G0.h:G.w*G.h)*4?new Float32Array(b):null;},MOUNT=await f32(`L${FINE}-mountain.f32`),MFLOW=await f32(`L${FINE}-flow.f32`);
// The whole river network (every land hexagon drains to one neighbour) and how many hexagons drain through each; and
// the same network for a coarser level, worked out from it: a coarse hexagon's river is where its biggest stream
// leaves it, and it flows to the coarse hexagon that stream enters next. Flow only grows downstream, so no circles.
const u8=async name=>{},NDOWN=null,NCOUNT=null,nets=new Map();
let HMAX=1;for(let i=0;i<heights.length;i++)if(kinds[i]<16&&heights[i]>HMAX)HMAX=heights[i];
// A network as a list of points {x, y, to (index of the point it flows to, or -1), c (its size)}. pullNet adds each
// point's biggest inflow (up) and a pulled position: the point drawn a quarter of the way towards the points before
// and after it on its river, which rounds the lattice's zigzag into something nearer a meander.
function pullNet(N){for(const n of N)n.up=-1;N.forEach((n,i)=>{if(n.to>=0){const d=N[n.to];if(d.up<0||N[d.up].c<n.c)d.up=i;}});for(const n of N){const a=n.up>=0?N[n.up]:n,b=n.to>=0?N[n.to]:n;n.px=(a.x+2*n.x+b.x)/4;n.py=(a.y+2*n.y+b.y)/4;}return N;}
function netOf(L){}
const realNet=()=>pullNet((()=>{const ix=new Map(REALR.map((e,i)=>[e[0]+','+e[1],i]));return REALR.map(([q,r,to,km])=>{const d=to<6?N6[to]:null;return {x:1.5*q,y:S3*(r+q/2),to:d?ix.get((q+d[0])+','+(r+d[1]))??-1:-1,c:km};});})());let REALN=realNet();
let REALTO=new Map(REALR.map(e=>[e[0]+','+e[1],e[2]]));
for(const r of PLACES.roads){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=2;i<r.length;i+=2){a=Math.min(a,r[i]);c=Math.max(c,r[i]);b=Math.min(b,r[i+1]);d=Math.max(d,r[i+1]);}r.box=[a,b,c,d];}
const labels=$('labels'),lx=labels.getContext('2d');
// ---- A satellite picture of one patch (the Bay of Naples, Sentinel-2 cloudless 2016 by EOX), for the experiment of
// 14 November 2026: either its colours tint the lifezone ground, or it is laid on the relief as it is.
let SAT=null,tSat=null;{const sj=await none().then(r=>r.ok?r.json():null).catch(()=>null);if(sj){}}
const tRock=rockImg?(()=>{const cv=document.createElement('canvas');cv.width=rockImg.width;cv.height=rockImg.height;cv.getContext('2d').drawImage(rockImg,0,0);return texOf(cv);})():null;
const tRock2=rockImg?await texUrl('assets/diorama-splat/flat-rock/flat-rock-2x.png').catch(()=>null):null;
// Is a hexagon rock, and of which family (0 not rock; 1 limestone, 2 volcanic, 3 sandstone, 4 granite)? Rock: any of
// its six facets is steeper than the setting. Family, a first guess to be replaced by real geology: volcanic near a
// volcano's town, granite where it is ice or very high, sandstone where the lifezone is dry, limestone otherwise.
const rockMemo=new Map();let rockSig='',VOLC=null;
function rockOf(k,q,r,relief,steep){}
// ---- The main map's own water tiles. Its lists say, for every hexagon of a level, which pieces of the catalogue
// make it up (a base tile and corner pieces that carry the beach and the shallows towards each neighbour). Water is
// flat here too, so a water hexagon's pieces are put together once into a 56 x 28 tile top and laid on it.
const names=man.order,lists=new Map(),ATLAS=document.createElement('canvas'),ACOLS=36,AROWS=73;ATLAS.width=2048;ATLAS.height=2048;const tAtlas=texOf(ATLAS),slots=new Map();let nextSlot=0;
function listOf(k){let L=lists.get(k);if(!L){L={base:BASE+`assets/diorama-splat/x4w/${k>9?'italy/':''}L${k}/chunks/6/`,index:null,chunks:new Map()};lists.set(k,L);fetch(L.base+'index.json').then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{L.index=j||{parents:{}};dirty=true;});}return L;}
function chunkOf(L,q,r){if(!L.index)return null;const key=Math.floor(q/8)+'_'+Math.floor(r/8);let c=L.chunks.get(key);if(c!==undefined)return c;const e=L.index.parents[key];if(!e){L.chunks.set(key,c=new Map());return c;}L.chunks.set(key,null);
 fetch(L.base+e.file).then(r=>r.arrayBuffer()).then(buf=>{const dv=new DataView(buf),n=dv.getUint32(0,true),m=new Map();for(let i=0;i<n;i++){const o=4+i*20,layer=dv.getUint8(o+14);if(layer>1)continue;const id=dv.getUint32(o+16,true);let l=m.get(id);if(!l)m.set(id,l=[]);l.push([dv.getFloat32(o,true),dv.getFloat32(o+4,true),dv.getFloat32(o+8,true),dv.getUint16(o+12,true),layer]);}L.chunks.set(key,m);redraw();}).catch(()=>{L.chunks.set(key,new Map());});return null;}
// The atlas slot holding a water hexagon's tile top, or -1 while it is not ready (or the lists have nothing for it).
function tileSlot(k,q,r){}
// The shore itself is made, on the main map, of small pieces that sit on the corners where three hexagons meet (each
// carries the beach and shallows between its three neighbours). Here each is copied once into the atlas and then drawn
// flat on the ground at its corner. Only pieces that involve sea or lake are used.
const pieces=new Map(),PW=40,PH=28,PCOLS=51;let nextPiece=0;const isShore=new Map();
function pieceOf(si){}
const shorePiece=si=>{let v=isShore.get(si);if(v===undefined){const nm=names[si]||'';v=nm.startsWith('trans|')&&/\|(s\d|k)/.test(nm);isShore.set(si,v);}return v;};
// ---- What stands on the ground, and the rule for it (the author's, 14 November 2026): every thing has a zoom level at
// which it first shows, as a two-pixel square, and from there it is drawn one size larger every so many levels (a
// setting) until its largest drawing. Fractal trees with hardly a trunk read as anything from a shrub to a great crown,
// so new ones are born at every level from far out; detailed plants (palm, cactus, pine...) and buildings have a size
// of their own, so each kind is born at one level only and all of a kind are always the same size.
// Small plain squares stand in for a house or a cypress before its first real drawing (2, 4, 8 and 16 pixels).
const SQ={};{let X=1100;for(const [name,col,dark] of [['roof','#c9623c','#5a2f22'],['cyp','#4a6030','#26321c']]){SQ[name]=[];for(const z of [2,4,8,16]){sx.fillStyle=z>=8?dark:col;sx.fillRect(X,1040,z,z);if(z>=8){sx.fillStyle=col;sx.fillRect(X+1,1040+1,z-2,z-2);}SQ[name].push({x:X,y:1040,w:z,h:z,ax:z/2,ay:z});X+=z+2;}}}
const isFractal=n=>n.startsWith('rhombic'),LAD_FRACTAL=[...treeKinds.map(st=>st.slice(1)),...decoKinds.map((st,i)=>isFractal(decoNames[i])?[treeKinds[i%3][1],treeKinds[i%3][2],...st]:null).filter(Boolean)],
 LAD_DETAIL=decoKinds.map((st,i)=>isFractal(decoNames[i])||decoNames[i]==='rock'?null:[treeKinds[i%3][1],treeKinds[i%3][2],...st]).filter(Boolean),
 FIRST_FRACTAL=5,BORN_DETAIL=8,BORN_BUILDING=7,HOUSE_SIZES=[32,64,128];
// The decoration rule (the author's, tried again here): levels alternate. On a growing step a hexagon inherits the
// decorations of the coarser level that stand on its ground, one size larger. On a repeating step the hexagon in the
// middle of each coarser hexagon repeats that hexagon's decorations exactly (same places within the hexagon, same
// sizes), and the hexagons between get new ones of the same size and number. Once the largest size is reached every
// step repeats.
const K0=COARSE,stageAt=(k,cap)=>Math.min(cap,Math.floor((k-K0+1)/2));let decoMemo=new Map(),decoSig='';
function decoOf(k,q,r){}
// ---- Programs. The ground goes into two pictures at once: its colours, and a mask whose bits say which levels'
// hexagon lines cross each pixel (bit 0 the mesh's children, bit 1 the mesh's own hexagons, bit 2 their parents, ...).
const kindTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,kindTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,G.w,G.h,0,gl.RED,gl.UNSIGNED_BYTE,kinds);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
const PGround=program(`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec2 aG;layout(location=2) in vec2 aFacet;layout(location=3) in vec3 aCol;layout(location=4) in vec3 aTex;layout(location=5) in vec3 aRiv;layout(location=6) in vec4 aRivC;flat out vec3 vRiv;flat out vec4 vRivC;uniform vec2 uHalf;out vec2 vG;flat out float vCliff;out float vLift;out vec3 vCol;flat out vec3 vTex;
void main(){vRiv=aRiv;vRivC=aRivC;vG=aG;vCliff=aFacet.x;vLift=aFacet.y;vCol=aCol;vTex=aTex;gl_Position=vec4(aPos.x/uHalf.x,-aPos.y/uHalf.y,aPos.z,1.);}`,
`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform vec2 uPc[4];uniform float uPr,uSlopeG,uShore,uTileF;uniform vec3 uHill;uniform vec2 uHillK;uniform sampler2D uLand;uniform ivec4 uLandG;uniform vec3 uFine;in vec2 vG;flat in float vCliff;in float vLift;in vec3 vCol;flat in vec3 vTex;flat in vec3 vRiv;flat in vec4 vRivC;uniform float uRivF,uRivArt;uniform sampler2D uTops,uH,uAtlas,uFlat,uRiver,uRivT,uSat,uRock;uniform vec3 uSatU,uSatV,uCut;uniform vec2 uSatO;uniform float uSatS,uSatMode;uniform float uTile,uShal,uArt,uDither;uniform vec2 uRot;uniform vec2 uHalf,uCen;uniform vec3 uSun,uSunCol,uAmb;uniform float uExt,uSteps,uTones,uShadow;uniform sampler2D uScn,uScnS,uItT;uniform highp sampler2DArray uItA;uniform vec3 uSea[24];uniform float uScnH,uItP,uItM;uniform ivec2 uItB,uItT0;uniform vec2 uItO,uItK;uniform vec4 uScnP;uniform vec2 uScnO,uScnK;
layout(location=0) out vec4 o;layout(location=1) out vec4 m;const int M[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
// One texel of Italy's painted ground (nothing where its tile is not painted yet).
// The table gives, for the tile a texel is in, the layer that holds it (255: nothing to show yet; 254: known to be all
// sea) and how many scales coarser that layer's tile is: where a tile is not painted or loaded yet, the tile of a
// coarser scale that covers it stands in, enlarged, so the plain ground under the painting never shows.
bool itMiss;
// How much of the ground about this place is land, from 0 to 1 (-1: no data): see the shore, below.
float coast(){vec2 P=(vG+uFine.xy)*uFine.z;float q=P.x/1.5,r=P.y/1.7320508-q*.5,s2=-q-r,rq=floor(q+.5),rr=floor(r+.5),rs=floor(s2+.5),dq=abs(rq-q),dr=abs(rr-r),ds=abs(rs-s2);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;
 float num=0.,den=0.;for(int i=0;i<7;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.,0.):i==2?vec2(0.,1.):i==3?vec2(-1.,1.):i==4?vec2(-1.,0.):i==5?vec2(0.,-1.):vec2(1.,-1.);float hq=rq+o.x,hr=rr+o.y;ivec2 t=ivec2(int(hq)-uLandG.x,int(hr)-uLandG.y);if(t.x<0||t.y<0||t.x>=uLandG.z||t.y>=uLandG.w)continue;
  float v=texelFetch(uLand,t,0).r;if(v>.3&&v<.7)continue;vec2 c=vec2(1.5*hq,1.7320508*(hr+hq*.5))-P;float w=max(0.,1.-dot(c,c)/4.);w*=w;num+=w*(v>.5?1.:0.);den+=w;}
 return den>0.?num/den:-1.;}
vec4 itTex(ivec2 st){itMiss=true;ivec2 tl=(st>>9)-uItT0;if(tl.x<0||tl.y<0||tl.x>=32||tl.y>=32)return vec4(0.);vec2 e=texelFetch(uItT,tl,0).rg*255.+.5;int ly=int(e.x),sh=int(e.y);if(ly==255)return vec4(0.);itMiss=false;if(ly==254)return vec4(0.);return texelFetch(uItA,ivec3((st>>sh)&511,ly),0);}
void main(){
 // Cutting one hexagon out (for exporting single tiles): nothing outside it is drawn.
 if(uPr>0.){bool ins=false;float e=.01/uPr;for(int i=0;i<4;i++){vec2 d=abs(vG-uPc[i])/uPr;if(d.x<=1.+e&&d.y<=min(.8660254,1.7320508*(1.-d.x))+e)ins=true;}if(!ins)discard;}
 if(uCut.z>0.){vec2 cd=abs(vG-uCut.xy);if(max(cd.y,cd.y*.5+cd.x*.8660254)>uCut.z*.8660254+.002)discard;}
 ivec2 b=ivec2(gl_FragCoord.xy)&3;
 // How much the steps of shade and colour are broken up by a dither pattern: none gives flat bands with hard edges.
 float th=mix(.5,(float(M[b.y*4+b.x])+.5)/16.,uDither),own=0.,shd=0.;vec3 base;
  // The sea in the scenes: each hexagon's plain lifezone colour in its middle, running to the mean of the like
  // hexagons round each corner (the same neighbour rule as the land), shown as a dither of the two nearest
  // lifezone colours, never a blend.
  vec3 seaC=vCol;if(vTex.x>=0.&&(vTex.x<3000.||(uShore>.5&&vTex.x<4000.))){float d1=9.,d2=9.;vec3 p1=vCol,p2=vCol;for(int i=10;i<20;i++){vec3 q=uSea[i];float d=dot(q-vCol,q-vCol);if(d<d1){d2=d1;p2=p1;d1=d;p1=q;}else if(d<d2){d2=d;p2=q;}}vec3 e=p2-p1;float t=dot(e,e)>1e-6?clamp(dot(vCol-p1,e)/dot(e,e),0.,1.):0.;seaC=t>(float(M[b.y*4+b.x])+.5)/16.?p2:p1;}
 // Water wears its tile art, one texel to the pixel, counted from the hexagon's middle and repeated hexagon-wise.
 // Where this point of ground falls on its hexagon's 56 x 28 tile top: its place on the ground from the hexagon's
 // middle, turned and flattened as the view does, heights left out.
 vec2 l=(vG-vTex.yz)/uTileF,tp=floor(uArt*vec2(28.+28.*(l.x*uRot.x-l.y*uRot.y),14.-28.*(l.x*uRot.y+l.y*uRot.x)*.5773503));ivec2 ti=ivec2(clamp(tp,vec2(0.),vec2(56.,28.)*uArt-1.)),ic=ivec2(56,28)*int(uArt);
 // The painting decides land and sea wherever it has a tile: the relief's own hexagons are far wider than the data's
 // at the far zooms, and going by them (with their sandy shore band) closed every strait one hexagon wide.
 bool pHas=false;vec4 pT=vec4(0.);
 if(uItP>.5){vec2 f=vG*uScnP.x,fp=vec2((f.x*uRot.x-f.y*uRot.y)*uItK.x,-(f.x*uRot.y+f.y*uRot.x)*uItK.y)+uItO;ivec2 st=ivec2(floor(fp))+uItB;pT=itTex(st);pHas=!itMiss;${SPLAT?'if(itMiss)discard;':''} // (splat: where no tile is in yet nothing is drawn; the painted map's own ground is never shown in its place)
  if(pHas&&uItM>1.5&&pT.a>0.){vec2 fr=fract(fp);int hx=fr.x>=.5?1:-1,vy=fr.y>=.5?1:-1;vec4 h=itTex(st+ivec2(hx,0)),v=itTex(st+ivec2(0,vy)),oh=itTex(st-ivec2(hx,0)),ov=itTex(st-ivec2(0,vy));if(h.a>0.&&h==v&&h!=ov&&v!=oh)pT=h;}}
 bool rv=false,wsh=false;if(pHas){int a=int(pT.a*255.+.5);if(a>0&&a<16)wsh=true;if(a>=240){int fl=255-a;base=pT.rgb;rv=(fl&8)!=0;if((fl&1)!=0)own=1.;if((fl&6)!=0){base*=max(vec3(.2),1.-vec3(.3,.28,.14)*uScnH);shd=1.;}}
  else if(vTex.x>=0.&&vTex.x<3000.)base=seaC;else{float d1=9.;base=uSea[10];for(int i=10;i<20;i++){vec3 q=uSea[i]-vec3(.40,.70,.76);float d=dot(q,q);if(d<d1){d1=d;base=uSea[i];}}}
  // The shore, worked out and not drawn: each of the data's hexagons is land or water (uLand), and a place on the
  // ground reads how much land lies about it, each hexagon within two radii counting the more the nearer its middle
  // is. Half and half is the coast, which so runs in curves through the hexagons' corners at every zoom and in every
  // turn, and leaves a one-hexagon strait open. On the land side a band of sand (paler by the water, breaking up
  // inland); on the water side the sea's own colour hereabouts, pale against the sand, then shallow green through
  // the dither. Snow and ice get no sand. (This replaces the flat shore art, which was drawn for one view only.)
  if(uShore>.5){float f=coast();if(f>=0.){bool pl=int(pT.a*255.+.5)>=240;
    if(f<.5){if(pl){if(shd>.5){wsh=true;shd=0.;}if(vTex.x>=0.&&vTex.x<4000.)base=seaC;else{float d1=9.;base=uSea[10];for(int i=10;i<20;i++){vec3 q=uSea[i]-vec3(.40,.70,.76);float d=dot(q,q);if(d<d1){d1=d;base=uSea[i];}}}own=0.;}
     if(f>.445)base=mix(base,vec3(.86,.95,.9),.72);else if((f-.3)/.145>th)base=mix(base,vec3(.5,.8,.76),.5);}
    else if(f<.7&&!rv){if(min(base.r,min(base.g,base.b))>=.78){ // snow and ice meet the sea in an ice wall: pale blue at the water, then white breaking up into the snow
      if(f<.56)base=vec3(.74,.87,.96);else if((.64-f)/.08>th)base=vec3(.9,.95,.99);}
     else if(vTex.x>=3400.){ // a cliff coast: wet dark rock at the water, paler rock above, no sand
      if(f<.545)base=vec3(.42,.39,.39);else if(!pl||(.68-f)/.135>th)base=mix(vec3(.6,.55,.5),vec3(.52,.48,.45),step(.5,fract(vG.x*3.1+vG.y*1.7)));}
     else if(f<.555)base=vec3(.97,.91,.74);else if(!pl||(.7-f)/.145>th)base=vec3(.91,.81,.6);}}}
  // Water in cast shadow (the painting marks it with a low alpha and no colour): darkened as the land is.
  if(wsh){base*=max(vec3(.2),1.-vec3(.3,.28,.14)*uScnH);shd=1.;}}
 else if(vTex.x>=2000.&&vTex.x<3000.){float c=vTex.x-2000.;ivec2 o0=ivec2(int(mod(c,32.)),int(floor(c/32.)))*ic;vec4 t=texelFetch(uFlat,o0+ti,0);
  // A pixel on the hexagon's very edge can fall just outside the tile's own hexagon of pixels: take the one inside.
  if(t.a<.5)t=texelFetch(uFlat,o0+ivec2(clamp(vec2(28.,14.)*uArt+(tp-vec2(27.5,13.5)*uArt)*.88,vec2(0.),vec2(56.,28.)*uArt-1.)),0);if(t.a<.5)t=texelFetch(uFlat,o0+ivec2(clamp(vec2(28.,14.)*uArt+(tp-vec2(27.5,13.5)*uArt)*.7,vec2(0.),vec2(56.,28.)*uArt-1.)),0);base=t.rgb;if((uScnP.y>.5||uItP>.5)&&base.b>base.r+.12)base=seaC;}
 else if(vTex.x>=0.&&vTex.x<1000.){vec2 d=floor(tp/uArt)-vec2(28.,14.);d.y=mod(d.y+14.,28.)-14.;d.x=mod(d.x+42.,84.)-42.;if(abs(d.x)+abs(d.y)>28.){d.x-=sign(d.x)*42.;d.y-=(d.y<0.?-1.:1.)*14.;}d+=vec2(28.,14.);base=texelFetch(uTops,ivec2(int(clamp(d.x,0.,55.)),int(clamp(d.y,0.,27.))+int(vTex.x)*28),0).rgb;if(uScnP.y>.5||uItP>.5)base=seaC;
  // Shallows: turquoise bands towards the shore and a line of foam on it, in whole pixels.
  // Shallows as on the main map: a pale line where the water meets the sand, then green water that breaks up into
  // the open sea's own tile through the dither, with no hard bands.
  float sw=uShal*vCol.r;if(sw>.9)base=vec3(.97,.93,.74);else if(sw*1.2>th+.08)base=mix(base,vec3(.42,.68,.58),.82);}
 // Land: the colour runs from the hexagon's own in the middle to the mean of its neighbours at each corner, cut to
 // steps through the dither so the gradient is made of whole pixels. Steep facets turn to rock.
 else{base=floor(vCol*20.+th)/20.;if(vCliff>.5)base=mix(base,vec3(.5,.45,.42),.75);
  // The satellite picture, where it covers this ground: mode 1 pulls the ground's colour towards the picture's colour
  // hereabouts (a blurred reading, about a hexagon wide); mode 2 lays the picture itself on the ground.
  if(uSatMode>0.){vec2 f=(vG-uSatO)*uSatS,uv=vec2(dot(uSatU,vec3(1.,f)),dot(uSatV,vec3(1.,f)));if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){
   if(uSatMode>1.5)base=clamp(pow(texture(uSat,uv).rgb,vec3(.78))*1.45,0.,1.);else{vec3 t=clamp(pow(textureLod(uSat,uv,5.).rgb,vec3(.78))*1.6,0.,1.);base=floor(mix(base,t,.6)*20.+th)/20.;}}}
  // The hand-made scene: its painting laid on the ground, one texel to a pixel of flat ground in the view's own axes.
  if(uScnP.y>.5){vec2 f=vG*uScnP.x+uScnO;ivec2 st=ivec2(floor(vec2(uScnP.z*.5+(f.x*uRot.x-f.y*uRot.y)*uScnK.x,uScnP.w*.5-(f.x*uRot.y+f.y*uRot.x)*uScnK.y)));if(st.x>=0&&st.y>=0&&st.x<int(uScnP.z)&&st.y<int(uScnP.w)){vec4 t=texelFetch(uScn,st,0);base=mix(base,t.rgb,t.a);if(t.a>.994&&t.a<.998)own=1.;base*=max(vec3(.2),1.-vec3(.3,.28,.14)*texelFetch(uScnS,st,0).r*uScnH*t.a);}}
  // All of Italy painted from data: the same, from tiles. A small table says which layer holds the tile a texel is in.
  // On a step that shows a scene at twice its size or more, each texel is four pixels: a corner of it takes its two
  // neighbours' colour where those agree and the opposite two differ (the old "scale 2x" rule), so slanted edges
  // get finer steps instead of larger ones.
  if(uItP>.5){vec2 f=vG*uScnP.x,fp=vec2((f.x*uRot.x-f.y*uRot.y)*uItK.x,-(f.x*uRot.y+f.y*uRot.x)*uItK.y)+uItO;ivec2 st=ivec2(floor(fp))+uItB;vec4 t=itTex(st);
   if(uItM>1.5&&t.a>0.){vec2 fr=fract(fp);int hx=fr.x>=.5?1:-1,vy=fr.y>=.5?1:-1;vec4 h=itTex(st+ivec2(hx,0)),v=itTex(st+ivec2(0,vy)),oh=itTex(st-ivec2(hx,0)),ov=itTex(st-ivec2(0,vy));if(h.a>0.&&h==v&&h!=ov&&v!=oh)t=h;}
   int a=int(t.a*255.+.5);if(a>=240){int fl=255-a;base=t.rgb;if((fl&1)!=0)own=1.;if((fl&6)!=0)base*=max(vec3(.2),1.-vec3(.3,.28,.14)*uScnH);}}
  // A land hexagon beside water: the flat shore's sand (and the water that curves into it) laid over the ground.
  if(vTex.x>=3000.&&vTex.x<4000.){float c=vTex.x-3000.;vec4 t=texelFetch(uFlat,ivec2(int(mod(c,32.)),int(floor(c/32.)))*ic+ti,0);if(t.a>.5)base=t.rgb;}
  // Custom rock: a rock hexagon wears one of its family's tops; ground beside rock wears the overlay that carries the
  // rock's pattern a ragged way in. Not over a satellite picture laid on the relief.
  if(vTex.x>=4000.&&uSatMode<1.5){float c=mod(vTex.x,1000.);ivec2 o0=ivec2(int(mod(c,32.)),int(floor(c/32.)))*ic;vec4 t=texelFetch(uRock,o0+ti,0);if(t.a<.5&&vTex.x<5000.)t=texelFetch(uRock,o0+ivec2(clamp(vec2(28.,14.)*uArt+(tp-vec2(27.5,13.5)*uArt)*.85,vec2(0.),vec2(56.,28.)*uArt-1.)),0);if(t.a>.5)base=t.rgb;}}
 // A river: this facet lies between two of its hexagon's corners; the nearer one's piece (if it has one) is laid on
 // the ground about that corner, a texel for each 1/28 of a radius of ground, whatever the slope.
 if((vRiv.x>=0.||vRiv.y>=0.)&&(vTex.x<0.||vTex.x>=3000.)){bool nearA=distance(vG,vRivC.xy)<=distance(vG,vRivC.zw);float pi=nearA?vRiv.x:vRiv.y;
  if(pi>=0.){vec2 d=(vG-(nearA?vRivC.xy:vRivC.zw))/uRivF;vec4 r0=texelFetch(uRivT,ivec2(int(pi)*2,0),0),r1=texelFetch(uRivT,ivec2(int(pi)*2+1,0),0);vec2 rp=floor(vec2(r1.x+.5+28.*uRivArt*(d.x*uRot.x-d.y*uRot.y),r1.y+.5-28.*uRivArt*(d.x*uRot.y+d.y*uRot.x)*.5773503));
   if(rp.x>=0.&&rp.y>=0.&&rp.x<r0.z&&rp.y<r0.w){vec4 t=texelFetch(uRiver,ivec2(r0.xy+rp),0);if(t.a>.5)base=t.rgb;}}}
 // The sun: the ground's slope from the height map lights it, and a walk towards the sun over the height map finds
 // whether higher ground stands in the way.
 vec2 hp=(vG-uCen)/uExt*.5+.5;float e=uExt*2./1024.,du=1./1024.,h0=texture(uH,hp).r,gx=(texture(uH,hp+vec2(du,0.)).r-texture(uH,hp-vec2(du,0.)).r)/(2.*e),gy=(texture(uH,hp+vec2(0.,du)).r-texture(uH,hp-vec2(0.,du)).r)/(2.*e);
 float lit=max(0.,dot(normalize(vec3(-gx*uSlopeG,-gy*uSlopeG,1.)),uSun)),tanEl=uSun.z/max(.001,length(uSun.xy)),sh=0.;vec2 dir=normalize(uSun.xy);
 if(uShadow>0.)for(int i=0;i<40;i++){float t=.25+float(i)*.3;if(texture(uH,hp+dir*t/(uExt*2.)).r>h0+t*tanEl+.08){sh=1.;break;}}
 float lt=clamp(lit*(1.-sh*uShadow)*1.25,0.,1.);lt=floor(lt*uSteps+th)/uSteps;if(own>.5)lt=1.;
 // The picture's fourth number says two things: how high the ground stands here (whole picture pixels, for the
 // ridge lines) and, in its lowest bit, whether this pixel is already in cast shadow (a hill's, a house's, a tree's):
 // a cloud's shadow passing over leaves such pixels as they are, so shadows merge and never add up. Ground is 2 and
 // up; things drawn over the ground write 0, or 1 when they stand in shadow.
 // The map-maker's light (see the trees): ground facing the low light from the upper left is lighter, ground facing
 // away darker, in steps, whatever the hour. Not on water (flat) nor on what is lit by its own flag.
 float hs=1.;if(uHill.z>0.&&own<.5){float hl=dot(normalize(vec3(-gx*uSlopeG*uHillK.y,-gy*uSlopeG*uHillK.y,1.)),uHill)/uHill.z;hs=clamp(floor((1.+(hl-1.)*uHillK.x)*10.+th)/10.,.5,1.3);}
 if(sh*uShadow>.5)shd=1.;o=vec4(base*hs*mix(vec3(1.),mix(uAmb,uSunCol,lt),uTones),(2.*(1.+min(126.,floor(vLift)))+shd)/255.);m=vec4(0.);}`);
// The ground's height seen from straight above, for the sun's work.
const PHeight=program(`#version 300 es
layout(location=1) in vec2 aG;layout(location=2) in vec2 aFacet;uniform vec2 uCen;uniform float uExt,uInv;out float vH;void main(){vH=aFacet.y*uInv;gl_Position=vec4((aG-uCen)/uExt,0.,1.);}`,
`#version 300 es
precision highp float;in float vH;out vec4 o;void main(){o=vec4(vH,0.,0.,1.);}`);
gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');
const hTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,hTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,1024,1024,0,gl.RED,gl.HALF_FLOAT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const hFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,hFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,hTex,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)console.error('height map cannot be drawn on this machine');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
// Where the sun stands at an hour of the day, in the picture's frame and the map's, and the colour of its light and of
// the shade. Low sun is warm with blue shade; outside 6 to 18 it is the moon.
function sunAt(hour){const day=Math.sin(Math.PI*(hour-6)/12),night=day<0,a=Math.PI*(hour-6)/12,el=night?.7:Math.max(.14,day)*1.05,hx0=night?-.6:Math.cos(a),hy0=-.55,hl=Math.hypot(hx0,hy0),hx=hx0/hl,hy=hy0/hl,c=Math.cos(el),z=Math.sin(el),xr=hx*c,yr=hy*c,wv=Math.max(0,Math.min(1,(el-.15)/.55)),mix3=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t);
 return {world:[xr*CT+yr*ST,-xr*ST+yr*CT,z],pic:[hx,hy],tan:z/c,col:night?[.5,.6,.95]:mix3([1.3,.95,.58],[1.12,1.08,1],wv),amb:night?[.2,.26,.5]:mix3([.5,.44,.68],[.56,.6,.8],wv)};}
// Grid lines are real one-pixel lines, drawn over the ground into the mask: one channel a level (red the mesh's own
// hexagons, green their parents, blue and alpha the next two), 1 for the line itself and .5 for the pixel under it
// that makes a line two pixels wide.
const PRoad=program(`#version 300 es
layout(location=0) in vec3 aPos;uniform vec2 uHalf;uniform float uDown;void main(){gl_Position=vec4(aPos.x/uHalf.x,-(aPos.y+uDown)/uHalf.y,aPos.z,1.);}`,
`#version 300 es
precision highp float;uniform vec3 uCol;layout(location=0) out vec4 o;layout(location=1) out vec4 m;void main(){o=vec4(uCol,0.);m=vec4(0.);}`);
// The open sides of the world's pieces: a wall (first number 0 at its top to 1 at its foot, second its face's shade)
// that falls in bands from a deep sea blue to the page's own colour, and the light line on the edge (first number -1).
const PAGE=[.024,.024,.29],PWall=program(`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec2 aW;uniform vec2 uHalf;out vec2 vW;void main(){vW=aW;gl_Position=vec4(aPos.x/uHalf.x,-aPos.y/uHalf.y,aPos.z,1.);}`,
`#version 300 es
precision highp float;in vec2 vW;uniform vec3 uTop,uBot,uRim;layout(location=0) out vec4 o;layout(location=1) out vec4 m;void main(){if(vW.x<0.)o=vec4(uRim,0.);else{float t=min(1.,floor(pow(max(vW.x,0.),.75)*13.)/12.);o=vec4(mix(uTop*vW.y,uBot,t),0.);}m=vec4(0.);}`);
const PLine=program(`#version 300 es
layout(location=0) in vec3 aPos;uniform vec2 uHalf;uniform float uDown;void main(){gl_Position=vec4(aPos.x/uHalf.x,-(aPos.y+uDown)/uHalf.y,aPos.z,1.);}`,
`#version 300 es
precision highp float;uniform vec4 uVal;layout(location=0) out vec4 o;layout(location=1) out vec4 m;void main(){o=vec4(0.);m=uVal;}`);
const PTree=program(`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec2 aUv;uniform vec2 uHalf;out vec2 vUv;void main(){vUv=aUv;gl_Position=vec4(aPos.x/uHalf.x,-aPos.y/uHalf.y,aPos.z,1.);}`,
`#version 300 es
precision highp float;precision highp sampler2D;in vec2 vUv;uniform sampler2D uSheet;uniform float uShade,uRoofSh,uShBit;uniform vec3 uTint;layout(location=0) out vec4 o;layout(location=1) out vec4 m;void main(){vec4 c=texelFetch(uSheet,ivec2(vUv),0);if(c.a<.5)discard;if(uShade>0.){o=vec4(vec3(uShade),1.);m=vec4(1.);}else{vec3 col=c.rgb;
 // A sprite pixel whose alpha is one short of full is on a roof's far side: it is darkened as cast shadow is, by the same slider.
 if(c.a<.999&&uRoofSh>0.)col*=max(vec3(.2),1.-vec3(.3,.28,.14)*uRoofSh);o=vec4(col*uTint,uShBit/255.);m=vec4(0.);}}`);
// The screen: one or two pictures blown up with hard pixels, each with its lines laid on by how near each level is to
// the present zoom, and the two mixed while a new picture takes over.
const PShow=program(`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`,
`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D uA,uAm,uB,uBm;uniform vec4 uPa,uPb;uniform vec2 uSize,uScreen;uniform ivec2 uSunPx;uniform float uLite;uniform float uLambda,uLambdaB,uGrid,uFade,uWide,uSnap,uRidge,uHasB;uniform vec4 uGW;uniform float uGW2;uniform vec3 uOut,uS;uniform float uAn,uRs,uBig,uGo,uQa[4];uniform vec2 uPan,uRot,uQo[4],uQv[4];uniform sampler2D uReady;uniform ivec2 uROff;uniform vec4 uCl[10];uniform float uClN,uClPx,uWob;out vec4 o;
// Is this pixel on a ridge whose far side is hidden: ground standing several pixels higher than the ground showing
// just above or beside it. The line is drawn two pixels thick (this pixel or the one above it) and half see-through,
// so it does not read as a road.
// Whether the pixel last read from a picture is already in cast shadow, and the one chosen for the screen.
float gSh=0.,gSel=0.;
// A cloud's shadow (ovals in screen pixels from the waves' module, solid within, a checker of picture pixels at the
// edge): the ground under it is multiplied by the colour cast shadows use, unless it is in shadow already.
vec3 clouded(vec3 c){if(gSel>.5||uClN<.5)return c;vec2 p=vec2(gl_FragCoord.x,uScreen.y-gl_FragCoord.y);float v=0.;for(int i=0;i<10;i++){vec4 e=uCl[i];if(e.z<=0.)continue;v=max(v,1.-length((p-e.xy)/e.zw));}
 if(v>.22||(v>0.&&mod(floor(p.x/uClPx)+floor(p.y/uClPx),2.)<.5))c*=vec3(.64,.664,.832);return c;}
float lf(float a){float v=floor(a*255.+.5);return v<2.?-1.:floor(v*.5)-1.;} // the ground's height from the picture's fourth number (-1: not ground)
bool ridge(sampler2D c,ivec2 t){t=clamp(t,ivec2(0),ivec2(uSize)-1);float h=lf(texelFetch(c,t,0).a);if(h<0.)return false;for(int i=0;i<3;i++){float a=lf(texelFetch(c,clamp(t+ivec2(i==1?-1:i==2?1:0,i==0?1:0),ivec2(0),ivec2(uSize)-1),0).a);if(a>=0.&&h-a>(i==0?2.5:4.5))return true;}return false;}
// How strongly the grid shows at a pixel of the line mask: two levels at a time, each at full strength when its
// hexagons are exactly the chosen size, fading over one doubling either way; the coarser gains a second pixel.
float lines(vec4 k,float base,float lam){float dark=0.;for(int j=0;j<4;j++){float v=k[j];if(v>.25){float d=lam-(base-float(j)),w=clamp(1.-abs(d),0.,1.);if(uSnap>.5)w=d>=0.&&d<1.?1.:0.;if(v<.75)w*=uSnap>.5?0.:uWide*clamp(d*2.,0.,1.);if(uGW.x>-90.){float L=base-float(j);w=v<.75?(abs(L-uGW.x)<.5?uGW2*uWide:0.):abs(L-uGW.x)<.5?uGW.y:abs(L-uGW.z)<.5?uGW.w:0.;}dark=max(dark,w);}}return dark;}
vec4 picS(sampler2D c,sampler2D m,vec4 p,float lam,vec2 sc,out ivec2 tx){vec2 b=sc/p.x+p.yz;ivec2 t0=ivec2(floor(uSize.x*.5+b.x),floor(uSize.y*.5-b.y)),t=clamp(t0,ivec2(0),ivec2(uSize)-1);float inside=t==t0?1.:0.;tx=t0;if(inside<.5)return vec4(uOut,0.);
 vec4 here=texelFetch(c,t,0);
 // Shadows lying on water ripple (the author, 16 Nov 2026: "a little animated distortion effect"): at the edge of a
 // shadow on flat water, each row of picture pixels reads a pixel or two to the side, back and forth in time. Only
 // where both pixels are water at sea level and one is in shadow and the other not, so nothing else moves.
 if(uWob>0.){float a0=floor(here.a*255.+.5);if(a0>=2.&&a0<4.&&here.b>here.r+.06){int d=int(floor(sin(uWob*2.3+float(t.y)*.8)*1.6+.5));if(d!=0){vec4 o2=texelFetch(c,clamp(t+ivec2(d,0),ivec2(0),ivec2(uSize)-1),0);float a2=floor(o2.a*255.+.5);if(a2>=2.&&a2<4.&&a2!=a0&&o2.b>o2.r+.06)here=o2;}}}
 vec3 col=here.rgb;vec4 k=texelFetch(m,t,0);float dark=0.;
 // A ridge whose far side cannot be seen: the ground here stands several pixels higher than the ground showing just
 // above or beside it, which can only be ground further off. It gets a dark outline, as old pixel landscapes did.
 gSh=mod(floor(here.a*255.+.5),2.);if(uRidge>0.&&lf(here.a)>=0.&&(ridge(c,t)||ridge(c,t+ivec2(0,1))))col=mix(col,vec3(.07,.06,.1),uRidge);
 // Two levels show at a time: a level is at full strength when its hexagons are exactly the chosen size, and fades out
 // over one doubling either way. The coarser of the two gains a second pixel of width.
 dark=lines(k,p.w,lam);
 // A second grid under the dark one: the same lines in white, one pixel over on the side away from the sun, so each
 // line reads as a small groove catching the light.
 if(uLite>0.){float lite=lines(texelFetch(m,clamp(t+uSunPx,ivec2(0),ivec2(uSize)-1),0),p.w,lam);col=mix(col,vec3(1.),uGrid*uLite*lite);}
 return vec4(mix(col,col*.42,uGrid*dark),inside);}
// The outgoing picture stays, magnified or shrunk as it comes, wherever the new one is not ready: outside the
// new picture, and in every tile (512 pixels, hence >>9) that is not yet drawn with all its ground painted. A ready
// tile fades in over it. Where the outgoing picture does not reach, the new one shows as it is.
vec4 pic(sampler2D c,sampler2D m,vec4 p,float lam,out ivec2 tx){return picS(c,m,p,lam,vec2(gl_FragCoord.x-uScreen.x*.5,uScreen.y*.5-gl_FragCoord.y),tx);}
// ---- The pieces in motion. When the layout changes (the view takes another turn, or far pieces are set down
// elsewhere) every piece goes from its old place to its new one by a turn about one fixed point of the ground (or a
// straight slide when it does not turn), and the screen shows the pictures carried along: for a screen pixel, the place
// on the ground it shows (the picture stretched upright until the hexagons are regular), turned back to where that
// was in the old layout and on to where it will be in the new one, and the old or the new picture read there. The
// turning is done by three shears on whole pixels, so no pixel of the picture is lost or doubled. Places are in the
// finest hexagons' units about the screen's middle as it was when the change began (uPan: how far the view has
// moved since); uQo each piece's old middle, uQa its turn, uQv its fixed point (or its slide), s how far along.
vec2 rsh(vec2 v,float th){if(th>1.5707964){v=-v;th-=3.1415927;}else if(th<-1.5707964){v=-v;th+=3.1415927;}float a=-tan(th*.5),b=sin(th);v=floor(v+.5);v.x+=floor(a*v.y+.5);v.y+=floor(b*v.x+.5);v.x+=floor(a*v.y+.5);return v;}
bool inHex(vec2 g){vec2 q=vec2(g.x*uRot.x+g.y*uRot.y,-g.x*uRot.y+g.y*uRot.x),d=abs(q)/uBig;return d.x<=1.&&d.y<=min(.8660254,1.7320508*(1.-d.x));}
vec3 moving(float s){vec2 D=vec2(gl_FragCoord.x-uScreen.x*.5,(gl_FragCoord.y-uScreen.y*.5)/.5773503)/uRs+uPan;
 for(int i=0;i<4;i++){float al=uQa[i];vec2 xo,xn;if(abs(al)>.01){vec2 c=uQv[i];xo=c+rsh((D-c)*uRs,-s*al)/uRs;xn=c+rsh((D-c)*uRs,(1.-s)*al)/uRs;}else{xo=D-s*uQv[i];xn=D+(1.-s)*uQv[i];}
  if(inHex(xo-uQo[i])){ivec2 ta,tb;vec4 a=picS(uA,uAm,uPa,uLambda,(xn-uPan)*uRs*vec2(1.,-.5773503),ta);float sa=gSh;vec4 b=picS(uB,uBm,uPb,uLambdaB,xo*uRs*vec2(1.,-.5773503),tb);
   bool ready=uGo>.5&&a.a>.5&&texelFetch(uReady,clamp((ta+uROff)>>9,ivec2(0),ivec2(15)),0).r>.5;gSel=ready?sa:b.a>.5?gSh:a.a>.5?sa:1.;return ready?a.rgb:b.a>.5?b.rgb:a.a>.5?a.rgb:uOut;}}
 gSel=1.;return uOut;}
void main(){if(uAn>.5){vec3 c=moving(uS.y);float sel=gSel;if(uS.x!=uS.z)c=(c+moving(uS.x)+moving(uS.z))/3.;gSel=sel;o=vec4(clouded(c),1.);return;}
 ivec2 ta,tb;vec4 a=pic(uA,uAm,uPa,uLambda,ta);gSel=a.a>.5?gSh:1.;if(uHasB>.5){float sa=gSel;vec4 b=pic(uB,uBm,uPb,uLambdaB,tb);if(b.a>.5){bool ready=a.a>.5&&texelFetch(uReady,clamp((ta+uROff)>>9,ivec2(0),ivec2(15)),0).r>.5;a.rgb=ready?mix(b.rgb,a.rgb,uFade):b.rgb;gSel=ready&&uFade>.5?sa:gSh;}}o=vec4(clouded(a.rgb),1.);}`);
const U=(p,n)=>gl.getUniformLocation(p,n),vaoG=gl.createVertexArray(),bufG=gl.createBuffer(),vaoT=gl.createVertexArray(),bufT=gl.createBuffer(),vaoS=gl.createVertexArray(),vaoL=gl.createVertexArray(),bufL=gl.createBuffer();
gl.bindVertexArray(vaoL);gl.bindBuffer(gl.ARRAY_BUFFER,bufL);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
gl.bindVertexArray(vaoG);gl.bindBuffer(gl.ARRAY_BUFFER,bufG);[[0,3,0],[1,2,12],[2,2,20],[3,3,28],[4,3,40],[5,3,52],[6,4,64]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,80,o);});
gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);[[0,3,0],[1,2,12]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,20,o);});
// Two pictures (the present one and the one it is taking over from), each colours + line mask + depth.
const pics=[{},{}];
function target(T,w,h){if(T.w===w&&T.h===h)return;if(T.fb){gl.deleteTexture(T.col);gl.deleteTexture(T.mask);gl.deleteRenderbuffer(T.depth);gl.deleteFramebuffer(T.fb);}T.w=w;T.h=h;const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t;};T.col=mk();T.mask=mk();
 T.depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,T.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH24_STENCIL8,w,h);T.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.col,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,T.mask,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,T.depth);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);}
// ---- The view: its middle in finest hexagon radii, and screen pixels to one finest art pixel.
const view={x:-1980.8,y:1726.8,s:.0752};let dirty=true,lastWob=0;const wobOn=()=>{const e=document.getElementById('iso-waves');return (!e||e.checked)&&!document.hidden;};
// A level-k hexagon: its seven points' heights in the level's own radii, and what it is.
const memo=new Map(),memoB=new Map();
// The ground's height, in finest radii, at any place of the finest lattice: on land the finest level's own surface, on
// a lake its level, on the sea 0. Hexagons finer than the data are cut from this.
function heightAt(x,y){const v=surfaceOf(hexBase,FINE,x,y);if(v!==null)return scnOn()?SCN.height(x,y,v):itOn()&&!WORLD?v+IT.bump(x,y):v;const [q,r]=hexAt(x,y),h=hexBase(FINE,q,r);return h.kind===32?h.z[0]:0;}
// A quick look-aside in front of the memo: most asks are for a hexagon asked for a moment ago.
const QN=1<<18,QK=new Int32Array(QN).fill(-99),QQ=new Int32Array(QN),QR=new Int32Array(QN),QH=new Array(QN);
function hexBase(k,q,r){const i=(Math.imul(q,73856093)^Math.imul(r,19349663)^Math.imul(k,83492791))&(QN-1);if(QK[i]===k&&QQ[i]===q&&QR[i]===r)return QH[i];const h=hexBase0(k,q,r);QK[i]=k;QQ[i]=q;QR[i]=r;QH[i]=h;return h;}
function hexBase0(k,q,r){const key=k*4194304*1024+((q+65536)*131072)+(r+65536);let h=memoB.get(key);if(h)return h;
 // Finer than the data: a hexagon is what the finest hexagon under its middle is, and its seven points stand on the
 // finest level's surface. So each level past the last is worked out from the one before and moves no point.
 if(k>FINE){const f=2**(k-FINE),cx=1.5*q/f,cy=S3*(r+q/2)/f,[fq,fr]=hexAt(cx,cy),kind=kindAt(fq,fr),z=new Float32Array(7);if(kind<16||kind===32){z[0]=heightAt(cx,cy)*f;for(let j=0;j<6;j++){let sea=false;for(const d of [N6[(j+5)%6],N6[j]]){const kd=kindAt(...hexAt(1.5*(q+d[0])/f,S3*(r+d[1]+(q+d[0])/2)/f));if(kd>=16&&kd!==32)sea=true;}z[j+1]=sea?0:heightAt(cx+Math.cos(j*Math.PI/3)/f,cy+Math.sin(j*Math.PI/3)/f)*f;}}h={kind,z,f:kind<16?flow11(fq,fr):0};memoB.set(key,h);if(memoB.size>300000){memoB.clear();QK.fill(-99);}return h;}
 const s=2**(FINE-k),fq=q*s,fr=r*s,kind=kindAt(fq,fr),unit=STEP/s,cxf=1.5*fq,cyf=S3*(fr+fq/2),z=new Float32Array(7);
 if(kind<16&&k<FINE){z[0]=levelSteps(k,q,r)*unit;for(let j=0;j<6;j++){const a=N6[(j+5)%6],b=N6[j];z[j+1]=(levelSteps(k,q,r)+levelSteps(k,q+a[0],r+a[1])+levelSteps(k,q+b[0],r+b[1]))/3*unit;}}
 else if(kind<16||kind===32){z[0]=stepsAt(fq,fr)*unit;for(let j=0;j<6;j++){const a=j*Math.PI/3;z[j+1]=cornerSteps(cxf+Math.cos(a)*s,cyf+Math.sin(a)*s,a,(FINE-k)%2===1)*unit;}}
 // Water lies flat: every corner that touches a lake stands at that lake's level (the lowest, where two meet), and
 // every corner that touches a sea hexagon of this level stands at sea level, so no gap opens along the coast.
 {const lake=(qq,rr)=>kindAt(qq*s,rr*s)===32?stepsAt(qq*s,rr*s):-1;for(let j=0;j<6;j++){let lv=kind===32?stepsAt(fq,fr):-1;for(const d of [N6[(j+5)%6],N6[j]]){const l=lake(q+d[0],r+d[1]);if(l>=0)lv=lv<0?l:Math.min(lv,l);const kd=kindAt((q+d[0])*s,(r+d[1])*s);if(kd>=16&&kd!==32)lv=0;}if(lv>=0)z[j+1]=lv*unit;}}
 h={kind,z,f:kind<16?(k<FINE?levelFlow(k,q,r):flow11(fq,fr)):0};memoB.set(key,h);if(memoB.size>300000){memoB.clear();QK.fill(-99);}return h;}
// The ground's height at a point of a level (its own radii), for what stands on it.
function surfaceOf(get,k,x,y){const [q,r]=hexAt(x,y),h=get(k,q,r);if(h.kind>=16)return null;const lx=x-1.5*q,ly=y-S3*(r+q/2),ang=Math.atan2(ly,lx),j=((Math.floor(ang/(Math.PI/3))%6)+6)%6,a0=j*Math.PI/3,a1=a0+Math.PI/3,ax=Math.cos(a0),ay=Math.sin(a0),bx=Math.cos(a1),by=Math.sin(a1),det=ax*by-ay*bx,u=(lx*by-ly*bx)/det,v=(ax*ly-ay*lx)/det;
 return h.z[0]*(1-u-v)+h.z[j+1]*u+h.z[(j+1)%6+1]*v;}
const surface=(k,x,y)=>surfaceOf(hexOf,k,x,y);
// ---- Gullies finer than the data (fluvial erosion, faked). The data's hexagons are 6 km wide, far too coarse for the
// ridges and valleys water cuts. So the ground is read two levels finer (level 13, sixteen hexagons to one of the
// data's): each fine hexagon starts on the data's surface with a little roughness, so that water has somewhere to go;
// then, exactly as in carve(), water is routed from the edges uphill, counted on the way down, and the ground cut where
// it gathers. The count is capped, so only small nearby catchments matter and the land can be worked out in blocks
// (32 x 32 fine hexagons, with a margin thrown away) without the blocks' edges showing.
const FL=13,CHUNK=32,HALO=12,fineChunks=new Map();
function fineChunk(L,cq,cr){}
// The fine ground's height (in the data's steps) at a fine hexagon.
const fineAt=(L,q,r)=>{},fineFlow=(L,q,r)=>{};
// A hexagon of any level as the page draws it. From level 10 to 13 its seven points are read from the fine ground
// (a middle is a fine hexagon's middle; a corner is the mean of the three fine hexagons round it), so each level in
// shows more of the gullies; finer still, points lie on the level-13 surface; coarser, or with the setting at 0, it
// is the data's own hexagon.
function hexOf(k,q,r){const fine=+ui.carve2.value>0;if(!fine||k<12)return hexBase(k,q,r);const key=k*4194304*1024+((q+65536)*131072)+(r+65536);let h=memo.get(key);if(h)return h;const z=new Float32Array(7),unit=STEP/2**(FINE-k),g11=2**(k-FINE),mid=(qq,rr)=>hexAt(1.5*qq/g11,S3*(rr+qq/2)/g11),kind=kindAt(...mid(q,r));
 if(kind<16){
  if(k<=FL){z[0]=fineAt(k,q,r)*unit;for(let j=0;j<6;j++){const a=N6[(j+5)%6],b=N6[j];z[j+1]=(fineAt(k,q,r)+fineAt(k,q+a[0],r+a[1])+fineAt(k,q+b[0],r+b[1]))/3*unit;}}
  else{const f=2**(k-FL),at=(x,y)=>{const v=surfaceOf(hexOf,FL,x,y);return (v===null?0:v)*f;},cx=1.5*q/f,cy=S3*(r+q/2)/f;z[0]=at(cx,cy);for(let j=0;j<6;j++)z[j+1]=at(cx+Math.cos(j*Math.PI/3)/f,cy+Math.sin(j*Math.PI/3)/f);}
  // Water lies flat, as before: a corner shared with a sea hexagon of this level is at sea level, with a lake at its level.
  for(let j=0;j<6;j++)for(const d of [N6[(j+5)%6],N6[j]]){const kd=kindAt(...mid(q+d[0],r+d[1]));if(kd>=16&&kd!==32)z[j+1]=0;else if(kd===32)z[j+1]=heightAt(1.5*(q+d[0])/g11,S3*(r+d[1]+(q+d[0])/2)/g11)*g11;}}
 else if(kind===32){const lv=heightAt(1.5*q/g11,S3*(r+q/2)/g11)*g11;z.fill(lv);}
 h={kind,z,f:kind<16&&k<=FL?fineFlow(k,q,r):0};memo.set(key,h);if(memo.size>300000)memo.clear();return h;}
// ---- Trees by the rule (one stage up every level, new ones in bare hexagons), kept on the ground: here the ground
// itself does not jump, so a tree's place on it is also its place on the screen.
const rnd=(a,b,c)=>{let h=Math.imul(a*374761393^b*668265263^c*2147483647,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return ((h^h>>>16)>>>0)/4294967296;};let treeMemo=new Map();
// Each life zone has a palette, not one colour (the author, 14 November 2026): its own colour from the tile art, a
// second ground (drier or darker), mud or dirt, and something of its own (sand, rock, autumn). Rows: [colour, how
// rare (higher = rarer)]. Which one a hexagon gets comes from smooth noise, so they lie in patches.
const PAL=[
 [[[.72,.71,.55],.5],[[.55,.47,.40],.7],[[.66,.64,.62],1.0]],   // 0 polar and alpine: dry grass, brown rock, grey scree
 [[[.70,.72,.56],.6],[[.50,.42,.32],.9],[[.62,.60,.50],1.2]],   // 1 boreal scrub: lichen, mud, stone
 [[[.47,.63,.45],.6],[[.47,.40,.30],1.0],[[.60,.68,.44],1.2]],  // 2 boreal forest: dark needles, mud, moss
 [[[.96,.90,.64],.6],[[.68,.56,.40],.8],[[.86,.78,.56],1.1]],   // 3 temperate steppe: straw, dirt, sand
 [[[.78,.88,.50],.6],[[.58,.48,.34],.9],[[.82,.66,.34],1.4]],   // 4 temperate forest: sunlit grass, mud, autumn
 [[[.46,.72,.46],.6],[[.50,.42,.30],1.0],[[.66,.80,.44],1.2]],  // 5 temperate rain forest: deep green, mud, moss
 [[[.99,.92,.74],.6],[[.74,.58,.44],.8],[[.88,.70,.48],1.0]],   // 6 warm desert: pale sand, rock, dune
 [[[.92,.86,.56],.6],[[.72,.50,.35],.8],[[.88,.80,.58],1.2]],   // 7 savanna: straw, red dirt, sand
 [[[.74,.90,.48],.6],[[.68,.46,.32],1.0],[[.52,.74,.40],1.2]],  // 8 warm moist forest: bright grass, red dirt, shade
 [[[.36,.68,.38],.6],[[.60,.40,.30],1.0],[[.56,.80,.44],1.2]],  // 9 rain forest: deep shade, red mud, clearing
],vnoise=(x,y,seed)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (rnd(ix,iy,seed)*(1-u)+rnd(ix+1,iy,seed)*u)*(1-v)+(rnd(ix,iy+1,seed)*(1-u)+rnd(ix+1,iy+1,seed)*u)*v;},
 // how far above the usual a place is, in rough standard deviations; two sizes of patch, the larger shared with the
 // level two coarser so patches keep their place as the picture changes level
 patchAt=(x,y,cell,seed)=>((vnoise(x/cell,y/cell,seed)+vnoise(x/cell/4,y/cell/4,seed+7))/2-.5)/.15;
function treesOf(k,q,r){}

// How much of each of a hexagon's seven points lies in the shadow of higher ground towards the sun (0 to 1): a walk
// from the point towards the sun, asking at each half radius whether the ground there stands above the sun's ray.
let SUNX=-.45*CT+-.42*ST,SUNY=.45*ST+-.42*CT,SUNL=Math.hypot(SUNX,SUNY);const SLOPE=.5,setYaw=h=>{HALF=h?1:0;const a=T+HALF*Math.PI/6;CT=Math.cos(a);ST=Math.sin(a);SUNX=-.45*CT+-.42*ST;SUNY=.45*ST+-.42*CT;SUNL=Math.hypot(SUNX,SUNY);if(IT&&IT.setYaw)IT.setYaw(HALF);};let shadeMemo=new Map(),shadeRelief=-1;
if(HALF0)setYaw(1);
function shadeOf(k,q,r,hx,relief){}
// The towns that show at a grid level: the largest of each unit hexagon (g finest radii) at or above the cutoff, near
// the view. Used both for the dots and to decide which roads are worth drawing.
// The nearest hexagon of size g (finest radii) to a place that is not water: the one the place is in, or failing that
// the closest of the two rings round it; none if all of those are water. Towns and road points are rounded to this,
// so a harbour town sits on the shore and not in the bay.
const RING2=[[0,0],[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1],[2,0],[1,1],[0,2],[-1,2],[-2,2],[-2,1],[-2,0],[-1,-1],[0,-2],[1,-2],[2,-2],[2,-1]];
function landHex(x,y,g){const [q0,r0]=hexAt(x/g,y/g);let best=null,bd=1e9;for(const [a,b] of RING2){const q=q0+a,r=r0+b,cx=1.5*q*g,cy=S3*(r+q/2)*g,[fq,fr]=hexAt(cx,cy);if(kindAt(fq,fr)>=16)continue;const d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best=[q,r];}if(!a&&!b)break;}return best;}
function shownTowns(g,cut,ext){const m=new Map();for(const t of PLACES.towns){if(t[3]<cut)break;if(t[4]==='PPLX'||Math.abs(t[1]-view.x)>ext||Math.abs(t[2]-view.y)>ext)continue;const h=landHex(t[1],t[2],g);if(!h)continue;const key=h.join(',');if(!m.has(key))m.set(key,t);}return m;}
const townCut=lambda=>1000*4**Math.max(0,11-lambda)*2**+ui.towncut.value;
const N6c=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],LGT=[-.45,-.42,.79];
// One picture: the ground as it stands at zoom step n (a whole number of doublings), about the view's middle.
function draw(T,n,nU=n,SZ=0){// n counts doublings out from the finest level: this picture is drawn so that a hexagon of that level is exactly the
 // chosen number of picture pixels wide (it stops falling once the largest art is reached). nU is the same without
 // that stop: the grid and the mesh go on getting finer with it, three levels past the data.
 const gs=+ui.grow.value,P=+ui.pixel.value,W=+ui.hex.value,li0=Math.max(0,Math.min(FINE-COARSE,n)),Weff=W*2**(li0-n),lm=(()=>{const gi=Math.max(-3,Math.min(FINE-COARSE,nU));let l=Math.max(-3,gi-Math.max(gs,+ui.meshfine.value));while(l<gi&&W/2*2**(l-n)<3)l++;return l;})(),k=FINE-lm,s=2**lm,R=W/2*2**(lm-n),
  // (Even sizes: with an odd one, whole-pixel positions fall on pixel middles and every sprite loses a row or column.)
  w=SZ||Math.min(4096,2*Math.ceil((innerWidth/P+2)/2)+2*EDGE),h=SZ||Math.min(4096,2*Math.ceil((innerHeight/P+2)/2)+2*EDGE);target(T,w,h);const tDraw=performance.now();nDraw++;
 const scn=scnOn()?scene():null,it=!scn&&itOn()?itFrame(n,w,h,!!SZ):null,hiM=it&&hiSpr?stepOf(n)[1]:1,mdlOn=!!it&&!!mdl[1],sprTex=hiM>1||mdlOn?tHi:tTrees,hseTex=sprTex,relief=SPLAT?0:+ui.relief.value*farLift(s),steep=+ui.steep.value,cxv=view.x/s,cyv=view.y/s,cxr=cxv*CT-cyv*ST,cyr=cxv*ST+cyv*CT,[q0,r0]=hexAt(cxv,cyv),Q0=Math.round(q0/64)*64,Rr0=Math.round(r0/64)*64,omx=1.5*Q0,omy=S3*(Rr0+Q0/2),// High ground stands up the picture, so the ground that shows in it lies further off than the picture's own
  // footprint: by the highest ground's height, laid along the view.
  span=Math.ceil(Math.max(w/R,h/(R*SE))/1.5/2+(STEP*HMAX+3)/s*relief*CE/SE/1.5)+8,
  // The depth range has to hold the highest ground as well as the ground's reach front to back (a small picture close in is mostly height).
  DS=span*6+2*(STEP*HMAX+3)/s*relief*SE,trees=[];let gn=0;
 // The picture's pixels stay on the map's own pixel lattice as the view moves; the part of a pixel left over is given
 // back when the picture is shown.
 const px=cxr*R,py=-cyr*R*SE,ox=Math.round(px),oy=Math.round(py);T.frac=[px-ox,py-oy];T.mag=R0*2**n/(W/2);T.g=s;T.base=k-(n>=-1?1:0);T.n=n;T.nU=nU;T.nG=it?stepOf(n)[0]:nU;T.R=R;T.ox=ox;T.oy=oy;
 const Pt=(x,y,z)=>{const xr=x*CT-y*ST,yr=x*ST+y*CT;return [R*xr-ox,-R*(yr*SE+z*relief*CE)-oy,.5+((yr-cyr)*CE-z*relief*SE)/(DS)];};
 // A line's pixels are moved to whole pixels, so it is lifted towards the eye by what three pixels of ground are worth.
 const HILL=(()=>{const xr=-.7,yr=.7,gx=xr*CT+yr*ST,gy=-xr*ST+yr*CT,z=Math.tan(38*Math.PI/180),l=Math.hypot(gx,gy,z);return [gx/l,gy/l,z/l];})();
 const bias=3*CE/(R*SE*DS),sun=sunAt(+ui.hour.value),ds=+ui.decosize.value,tl=Math.max(.45,sun.tan),ssx=-sun.pic[0]/(CE*tl),ssy=sun.pic[1]*SE/(CE*tl);const floorShow=+ui.floorcolour.value,shStr=+ui.shadow.value,dens=ui.trees.checked&&!ui.nodeco.checked&&!scn&&!it?+ui.dens.value:0,plain=ui.plain.checked,patch=+ui.patches.value,RAMP=[[0,[.50,.70,.42]],[.03,[.66,.77,.46]],[.10,[.85,.81,.56]],[.25,[.74,.60,.44]],[.50,[.60,.54,.54]],[.80,[.97,.97,.99]]],colOf=(h,hq,hr)=>{let c=ZC[rowOf(h.kind)];
  // Plain mode: the land's colour says only how high it is.
  if(plain&&h.kind<16){const t=Math.min(1,Math.max(0,h.z[0]*s/STEP/HMAX));let i=0;while(i<RAMP.length-2&&t>RAMP[i+1][0])i++;const a=RAMP[i],b=RAMP[i+1],u=Math.min(1,(t-a[0])/(b[0]-a[0]));return [a[1][0]+(b[1][0]-a[1][0])*u,a[1][1]+(b[1][1]-a[1][1])*u,a[1][2]+(b[1][2]-a[1][2])*u];}if(patch>0&&h.kind<10){const x=1.5*hq*s,y=S3*(hr+hq/2)*s,cell=3*s,ease=(patch-.6)*2.5,zz=h.z;let lo=zz[0],hi=zz[0];for(let j=1;j<7;j++){if(zz[j]<lo)lo=zz[j];if(zz[j]>hi)hi=zz[j];}const slope=Math.min(1,(hi-lo)*relief/Math.max(.05,steep)),V=PAL[h.kind];
   let v=null;if(patchAt(x,y,cell,31)>V[1][1]+.45-ease-.45*slope)v=V[1][0];else if(patchAt(x,y,cell,53)>V[2][1]+.2-ease)v=V[2][0];else if(patchAt(x,y,cell,17)>V[0][1]+.1-ease)v=V[0][0];if(v)c=[c[0]+(v[0]-c[0])*.75,c[1]+(v[1]-c[1])*.75,c[2]+(v[2]-c[2])*.75];}
  if(!(h.f>0)||h.kind>=16||!floorShow)return c;const t=Math.min(1,h.f*1.3)*floorShow;return [c[0]+(.74-c[0])*t,c[1]+(.69-c[1])*t,c[2]+(.58-c[2])*t];},shadows=[],decals=[],rivF=2**Math.max(0,k-FINE),rmap=ui.rivers.checked&&!(ui.realrivers.checked&&REALR.length)&&tRiver?RIVMAP.get(Math.min(k,FINE)):null,houses=[],hmode=ui.nodeco.checked||scn||it?'0':ui.house.value,hshare=+ui.houseshare.value,hf=2**Math.max(0,li0-lm),lh=Math.max(li0,0),HS=[24,32,48,64,96,128],night=+ui.hour.value<6||+ui.hour.value>18,LST=ui.shore.checked&&k<=FINE?listOf(k):null,useFlat=ui.flat.checked&&!!tFlat;let nHex=0;
 // No plant larger than suits the hexagon: about half its width.
 // (Past the finest level the hexagons themselves grow, and everything on them grows with them, up to the largest art.)
 const extra=Math.max(0,li0-n),capW=Math.max(2,3+Math.floor(Math.log2(Math.max(1,Weff*.45/11))));
 // A house size chosen by hand is its size at the data's own levels; past them it grows with the zoom like the rest.
 const grown=v=>HS.filter(x=>x<=v*2**extra).pop()||24,href=/^\d+$/.test(hmode)&&hmode!=='0'?grown(+hmode):(HS.filter(v=>v<=Weff).pop()||24),ci=href<=32?0:href<=64?1:2;
 // The sea's colour in the scenes follows the hexagons of the grid you see, not the small ones of the mesh: a grid
 // hexagon's own lifezone colour in its middle, the mean of the sea hexagons round each of its corners at that
 // corner, and straight in between. Null where the grid hexagon's middle is land (the mesh hexagon's own colour serves).
 const seaF=2**Math.max(0,nU-lm),seaK=k-Math.log2(seaF),seaMemo=new Map(),seaHex=(Q,R)=>{const key=Q*65536+R;let e=seaMemo.get(key);if(e===undefined){const kd=hexOf(seaK,Q,R).kind;e=kd>=16?ZC[rowOf(kd)]:null;seaMemo.set(key,e);}return e;},
  seaCorner=(Q,R,j)=>{const c=[0,0,0];let n=0;for(const d of [[0,0],N6c[(j+5)%6],N6c[j]]){const z=seaHex(Q+d[0],R+d[1]);if(z){c[0]+=z[0];c[1]+=z[1];c[2]+=z[2];n++;}}return [c[0]/n,c[1]/n,c[2]/n];},
  seaAt=(x,y)=>{const gx=x/seaF,gy=y/seaF,[Q,R]=hexAt(gx,gy),cc=seaHex(Q,R);if(!cc)return null;const lx=gx-1.5*Q,ly=gy-S3*(R+Q/2),j=((Math.floor(Math.atan2(ly,lx)/(Math.PI/3))%6)+6)%6,j1=(j+1)%6,det=COS6[j]*SIN6[j1]-SIN6[j]*COS6[j1],u=Math.max(0,(lx*SIN6[j1]-ly*COS6[j1])/det),v=Math.max(0,(COS6[j]*ly-SIN6[j]*lx)/det),a=seaCorner(Q,R,j),b=seaCorner(Q,R,j1),w=Math.max(0,1-u-v);return [cc[0]*w+a[0]*u+b[0]*v,cc[1]*w+a[1]*u+b[1]*v,cc[2]*w+a[2]*u+b[2]*v];};
 // Stand an upright sprite on the ground at a place of the mesh, with its shadow.
 const stand=(sp,wx,wy)=>{};
 // The world's four pieces are raised slabs, cut straight: each is a big hexagon (512 of the finest hexagons from
 // its middle to a corner), and its outline runs through the middles of the hexagons along it, which the data holds
 // once for each of the two pieces that meet there. So those are cut in half (the ground's shader drops what lies
 // outside every piece), nothing is drawn beyond, and the page's dark blue shows. Every side of a piece with no piece
 // against it gets a light line along it, following the ground's height, and the sides that face the eye a wall under
 // it that falls away through darker blues into the page. A wall is as deep as fifteen of the finest hexagons are wide.
 const walls=[],rims=[],WALL=Math.max(6,Math.round(R/s*30)),WD=WALL/(R*CE)*SE/DS,PR=BIG/s,PC=WORLD?ORDER.map(id=>{const f=XF[id],[x,y]=ptTo(...XY(f.hq,f.hr),f);return [x/s,y/s];}):[],
  inPc=(x,y)=>{for(const c of PC){const dx=Math.abs(x-c[0])/PR,dy=Math.abs(y-c[1])/PR;if(dx<=1+1e-6&&dy<=Math.min(S3/2,S3*(1-dx))+1e-6)return true;}return false;};
 for(const c of PC)for(let e=0;e<6;e++){const an=(e+.5)*Math.PI/3,nx=Math.cos(an),ny=Math.sin(an),fx=c[0]+S3*PR*nx,fy=c[1]+S3*PR*ny;if(PC.some(d=>Math.hypot(d[0]-fx,d[1]-fy)<1))continue;
  const e1=(e+1)%6,ax=c[0]+PR*COS6[e],ay=c[1]+PR*SIN6[e],bx=c[0]+PR*COS6[e1],by=c[1]+PR*SIN6[e1],front=nx*ST+ny*CT<0,sh=.86+.2*(nx*CT-ny*ST),N=Math.ceil(PR*2);let prev=null;
  for(let i=0;i<=N;i++){const x=ax+(bx-ax)*i/N,y=ay+(by-ay)*i/N,p0=Pt(x,y,0);if(Math.abs(p0[0])>w/2+R*4||p0[1]>h/2+300||p0[1]<-h/2-WALL-300){prev=null;continue;}
   const z=surface(k,x-nx*.02,y-ny*.02)||0,p=z?Pt(x,y,z):p0,cur=[Math.round(p[0]),Math.round(p[1]),p[2],Math.round(p0[1])+WALL,Math.min(.9995,p0[2]+WD)];
   if(prev){rims.push(prev[0]+.5,prev[1]+.5,prev[2]-bias,-1,1, cur[0]+.5,cur[1]+.5,cur[2]-bias,-1,1);if(front)walls.push(prev[0],prev[1],prev[2],0,sh, cur[0],cur[1],cur[2],0,sh, prev[0],prev[3],prev[4],1,sh, cur[0],cur[1],cur[2],0,sh, cur[0],cur[3],cur[4],1,sh, prev[0],prev[3],prev[4],1,sh);}prev=cur;}}
 for(let dq=-span;dq<=span;dq++)for(let dr=-span*2;dr<=span*2;dr++){const q=q0+dq,r=r0+dr-Math.round(dq/2),mx=1.5*q,my=S3*(r+q/2),hx=hexOf(k,q,r),c0=Pt(mx,my,hx.z[0]);if(Math.abs(c0[0])>w/2+R*2)continue;
  // Outside the data, a hexagon is still drawn (as sea) if any of it lies within a piece: the half hexagons along a cut whose middles the data does not hold.
  if(WORLD&&hx.kind===255){let touch=inPc(mx,my);for(let j=0;j<6&&!touch;j++)touch=inPc(mx+.97*COS6[j],my+.97*SIN6[j]);if(!touch)continue;}
  // A hexagon whose middle falls outside the picture is still wanted if a higher or lower corner of it reaches in.
  {let zl=hx.z[0],zh=zl;for(let j=1;j<7;j++){const z=hx.z[j];if(z<zl)zl=z;else if(z>zh)zh=z;}const lift=relief*CE*R;if(c0[1]-(zh-hx.z[0])*lift>h/2+R*2+60||c0[1]+(hx.z[0]-zl)*lift<-h/2-R*2)continue;}nHex++;
  // Each point's colour: the middle its own lifezone's, a corner the mean of the like hexagons round it (so zones run
  // into each other from corner to corner), or sand where land meets the sea. Water takes its tile art instead.
  const land=hx.kind<16,own=it&&land?ZC[rowOf(hx.kind)]:colOf(hx,q,r),col=[own];let anyTouch=false;if(it&&land){for(let j=0;j<6;j++)col.push(own);}else for(let j=0;j<6;j++){const c=[...own];let n=1,sea=false,touch=false;for(const d of [N6c[(j+5)%6],N6c[j]]){const o=hexOf(k,q+d[0],r+d[1]);if(land&&o.kind>=16&&o.kind!==32)sea=true;if(!land&&o.kind<16)touch=true;if((o.kind<16)===land){const z=colOf(o,q+d[0],r+d[1]);c[0]+=z[0];c[1]+=z[1];c[2]+=z[2];n++;}}if(touch)anyTouch=true;col.push(land?(sea&&!useFlat?SAND:[c[0]/n,c[1]/n,c[2]/n]):it||scn?[c[0]/n,c[1]/n,c[2]/n]:[touch?1:0,0,0]);}
  // Water against land: a weight that is 1 at the shore's corners and falls off towards open water, for the shallows.
  if(!land&&!(it||scn))col[0]=[anyTouch?.4:0,0,0];else if(!land){col[0]=seaAt(mx,my)||own;for(let j=0;j<6;j++)col[j+1]=seaAt(mx+COS6[j],my+SIN6[j])||col[j+1];}
  let trow=land?-1:rowOf(hx.kind),cmx=mx-omx,cmy=my-omy,shoreDone=false;
  // Painted map, closer in than the data: the shore's art belongs to the data's hexagon this mesh hexagon lies in (its
  // neighbours, its middle), drawn that many times larger, so the coast is rounded at the size of the map's hexagons.
  // (A land hexagon with water close by carries that water's colour, for the parts of it the shore gives back to the
  // sea; the row 3000 marks it. The water is looked for a little over one mesh radius away, and half way.)
  if(it&&land){const sc=[0,0,0];let n=0;for(let b=0;b<12;b++){const rad=(b<6?1.3:.62)*s,kd=kindAt(...hexAt(mx*s+COS6[b%6]*rad,my*s+SIN6[b%6]*rad));if(kd>=16&&kd!==255){const z=ZC[rowOf(kd)];sc[0]+=z[0];sc[1]+=z[1];sc[2]+=z[2];n++;}}if(n){const m=[sc[0]/n,sc[1]/n,sc[2]/n];for(let j=0;j<7;j++)col[j]=m;trow=stepsAt(...hexAt(mx*s,my*s))>=2?3500:3000;shoreDone=true;}} // (3500: a cliff coast, rock at the water and no beach)
  if(useFlat&&!shoreDone&&!it){let mask=0;for(let b=0;b<6;b++){const kd=hexOf(k,q+N6c[b][0],r+N6c[b][1]).kind;if(land?kd>=16:kd<16)mask|=1<<b;}const f=land?(mask?FLAT.get('sand|'+mask):undefined):FLAT.get(`water|${hx.kind===32?'k':hx.kind>=16&&hx.kind<22?'s'+(hx.kind-16):'s3'}|${mask}`);if(f!==undefined)trow=(land?3000:2000)+f;}
  // The shore pieces this hexagon holds in the main map's list, each at its own corner.
  if(LST){const ch=chunkOf(LST,q,r),items=ch&&ch.get((q*65536+r)>>>0);if(items){const b0=items.find(i=>i[4]===0)||items[0],f=R/28;for(const it of items){if(it[4]!==1||!shorePiece(it[3]))continue;const pc=pieceOf(it[3]);if(!pc)continue;const vx=mx+(it[0]-b0[0])/3.1,vy=my+(it[1]-b0[1])/3.1,p=Pt(vx,vy,surface(k,vx,vy)||0),lift=28*(it[2]-b0[2])/3.1*CE*f,X=Math.round(p[0]-pc.ax*f),Y=Math.round(p[1]-pc.ay*f-lift),W=Math.round(pc.w*f),H=Math.round(pc.h*f),dz=p[2]-bias*.6;
    decals.push(X,Y,dz,pc.x,pc.y, X+W,Y,dz,pc.x+pc.w,pc.y, X,Y+H,dz,pc.x,pc.y+pc.h, X+W,Y,dz,pc.x+pc.w,pc.y, X+W,Y+H,dz,pc.x+pc.w,pc.y+pc.h, X,Y+H,dz,pc.x,pc.y+pc.h);}}}
  // Which river piece, if any, sits on each of this hexagon's six corners.
  // Which river piece sits on each of the two corners nearest each facet, and where those corners are. At the data's
  // own levels they are this hexagon's corners; finer than the data they are corners of the finest hexagon under the
  // facet, so the river stays where it is and only gets larger.
  const rkey=(x,y)=>rmap.get(Math.round(x*2)+','+Math.round(y/(S3/2))),riv=[];
  for(let j=0;j<6;j++){const a0=j*Math.PI/3,a1=a0+Math.PI/3;if(!rmap){riv.push(NORIV);continue;}
   if(rivF===1){const ax=mx+Math.cos(a0),ay=my+Math.sin(a0),bx=mx+Math.cos(a1),by=my+Math.sin(a1);riv.push([rkey(ax,ay)??-1,rkey(bx,by)??-1,0,ax-omx,ay-omy,bx-omx,by-omy]);}
   else{const gx=(mx+(Math.cos(a0)+Math.cos(a1))/3)/rivF,gy=(my+(Math.sin(a0)+Math.sin(a1))/3)/rivF,[hq,hr]=hexAt(gx,gy),hx0=1.5*hq,hy0=S3*(hr+hq/2),cs=[];for(let i=0;i<6;i++){const x=hx0+Math.cos(i*Math.PI/3),y=hy0+Math.sin(i*Math.PI/3);cs.push([Math.hypot(x-gx,y-gy),x,y]);}cs.sort((a,b)=>a[0]-b[0]);
    riv.push([rkey(cs[0][1],cs[0][2])??-1,rkey(cs[1][1],cs[1][2])??-1,0,cs[0][1]*rivF-omx,cs[0][2]*rivF-omy,cs[1][1]*rivF-omx,cs[1][2]*rivF-omy]);}}
  // If any one of its six facets is steep enough to be rock, the whole hexagon is rock.
  const rk=plain||(it||scn&&SCN.inside(mx*s,my*s))?0:rockOf(k,q,r,relief,steep),rock=rk?1:0;
  if(land&&tRock&&ui.rock.checked&&!(it||scn&&SCN.inside(mx*s,my*s))){}
  // A sea stack now and then in water beside a rocky shore.
  else if(!land&&tRock&&ui.rock.checked&&ui.rockthings.checked&&!ui.nodeco.checked&&hx.kind>=16&&hx.kind<32&&R>=6&&rnd(q*13+k,r*7,51)<.12){}

  // Three points a facet, twenty numbers a point, written straight into one long-lived array.
  if(gn+360>GB.length){const o=GB;GB=new Float32Array(o.length*2);GB.set(o);}
  {const z0=hx.z[0],xr0=mx*CT-my*ST,yr0=mx*ST+my*CT,X0=R*xr0-ox,Y0=-R*(yr0*SE+z0*relief*CE)-oy,D0=.5+((yr0-cyr)*CE-z0*relief*SE)/(DS),L0=z0*relief*CE*R,c0=col[0];
   for(let j=0;j<6;j++){const j1=(j+1)%6,za=hx.z[j+1],zb=hx.z[j1+1],ux=COS6[j],uy=SIN6[j],uz=(za-z0)*relief,vx=COS6[j1],vy=SIN6[j1],vz=(zb-z0)*relief,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,cliff=nz/(Math.hypot(nx,ny,nz)||1)<steep?1:0,rv=riv[j];
    for(let v=0;v<3;v++){const x=v===0?mx:v===1?mx+ux:mx+vx,y=v===0?my:v===1?my+uy:my+vy,z=v===0?z0:v===1?za:zb,c=v===0?c0:col[v===1?j+1:j1+1];
     if(v===0){GB[gn]=X0;GB[gn+1]=Y0;GB[gn+2]=D0;GB[gn+6]=L0;}else{const xr=x*CT-y*ST,yr=x*ST+y*CT;GB[gn]=R*xr-ox;GB[gn+1]=-R*(yr*SE+z*relief*CE)-oy;GB[gn+2]=.5+((yr-cyr)*CE-z*relief*SE)/(DS);GB[gn+6]=z*relief*CE*R;}
     GB[gn+3]=x-omx;GB[gn+4]=y-omy;GB[gn+5]=rock;GB[gn+7]=c[0];GB[gn+8]=c[1];GB[gn+9]=c[2];GB[gn+10]=trow;GB[gn+11]=cmx;GB[gn+12]=cmy;GB[gn+13]=rv[0];GB[gn+14]=rv[1];GB[gn+15]=rv[2];GB[gn+16]=rv[3];GB[gn+17]=rv[4];GB[gn+18]=rv[5];GB[gn+19]=rv[6];gn+=20;}}}
  }
 // ---- Things on the ground, by the rule above. A thing born at level b is at size number floor((level - b) / steps)
 // on its ladder; past the data's last level nothing more is born and every thing just goes one size up a level.
 {const N=+ui.growsteps.value,Lz=FINE-n,sizeNo=b=>Lz<=FINE?Math.floor((Lz-b)/N):Math.floor((FINE-b)/N)+(Lz-FINE),reach=Math.hypot(w/2/R,h/2/(R*SE))*s+4*s,capS=+ui.decosize.value-1;
  // Every hexagon of level b within reach of the view, with what kind of ground its middle is.
  const each=(b,fn)=>{};
  // Stand a sprite at a place of the finest lattice: false if that is water. Its shadow too, once it is big enough.
  const set=(sp,fx,fy,arr)=>{const wx=fx/s,wy=fy/s,z=surface(k,wx,wy);if(z===null)return false;if(WORLD&&!inPc(wx,wy))return true;const p=Pt(wx,wy,z),X=Math.round(p[0])-Math.floor(sp.ax),Y=Math.round(p[1])-Math.floor(sp.ay),W2=sp.w,H=sp.h;if(X>w/2+4||X+W2<-w/2-4||Y-H>h/2+4||Y+H<-h/2-4)return true;const dz=p[2]-Math.max(.004,bias*2),dzT=dz-H/(R*CE)*SE/(DS);
   arr.push(X,Y,dzT,sp.x,sp.y, X+W2,Y,dzT,sp.x+sp.w,sp.y, X,Y+H,dz,sp.x,sp.y+sp.h, X+W2,Y,dzT,sp.x+sp.w,sp.y, X+W2,Y+H,dz,sp.x+sp.w,sp.y+sp.h, X,Y+H,dz,sp.x,sp.y+sp.h);
   if(H>=4&&!scnNoSh&&!(night&&arr===houses)){}return true;};
  const spot=(i,b,q,r,cx,cy,g,salt)=>{};
  if(dens>0){}
  // Buildings stand where the towns are: every town big enough for this level gets houses in a cluster about its place,
  // more of them the bigger the town and the closer the view (the square root of its people over 8,000 at the last
  // level, four times that for each level out), the first ones nearest the middle so a cluster only ever grows. One size for all.
  if(hmode!=='0'&&Lz>=BORN_BUILDING){}
  // The hand-made scene: every thing of its list at its own place. Made for the zoom at which a finest hexagon is 128
  // pixels wide; one zoom step closer everything is twice the size.
  treesD.length=0;housesD.length=0;treesA.length=0;treesB.length=0;treesC.length=0;treesE.length=0;iceL.length=0;
  // Trees carry the relief too: each is drawn lighter or darker by how the ground under it faces the sun, in five
  // steps from sunlit to deep shade. The ground is the mesh's own: the facet of the hexagon the tree stands on (six a
  // hexagon). Slopes are counted many times over and levelled off at about 50 degrees, so that low wooded hills
  // (Minas Gerais) are told apart as surely as the Andes, which could not get any darker anyway.
  // (The light for this is not the sun, which at midday stands nearly overhead and darkens every slope alike, so that
  // nothing reads as relief: it is the map-maker's light, low (38 degrees) from the screen's upper left, whatever the
  // hour and whichever way the map is turned. Slopes facing it are lighter, slopes facing away darker.)
  const slMemo=new Map(),SLG=14,slopeList=(fx,fy)=>{const wx=fx/s,wy=fy/s,[q,r]=hexAt(wx,wy),key=q*65536+r;let v=slMemo.get(key);if(v===undefined){const z=hexOf(k,q,r).z,w=HILL,l=1,flat=w[2],bend=e=>1.2*Math.tanh(e*relief*SLG/1.2);v=[];
    for(let j=0;j<6;j++){const j1=(j+1)%6,uz=bend(z[j+1]-z[0]),vz=bend(z[j1+1]-z[0]),nx=SIN6[j]*vz-uz*SIN6[j1],ny=uz*COS6[j1]-COS6[j]*vz,nz=COS6[j]*SIN6[j1]-SIN6[j]*COS6[j1],rt=(nx*w[0]+ny*w[1]+nz*w[2])/(Math.hypot(nx,ny,nz)*l)/flat;v.push(rt>1.12?treesA:rt<.55?treesE:rt<.75?treesC:rt<.92?treesB:trees);}slMemo.set(key,v);}
   const a=Math.atan2(wy-S3*(r+q/2),wx-1.5*q);return v[((Math.floor(a/(Math.PI/3))%6)+6)%6];};
  if(it&&!SPLAT){const mmB=Math.min(4,hiM),nSb=stepOf(n)[0],marks=bld[mmB]?seenMarks().filter(mk=>Math.abs(mk.x-view.x)<reach&&Math.abs(mk.y-view.y)<reach&&nSb<=(mk.big||mk.tower||mk.lh?3:1)):[],bigs=marks.filter(mk=>mk.big);
   // the rocks in the sea, standing in the water (their foot at the water's level)
   if(WORLD&&nSb<=3){const mmR=Math.min(4,hiM),CS=XS.c[mmR]||null,spR=hiM>1?(hiSpr[mmR]||{}).rockS:one1x.rockS,tk=(((2*TURN+HALF)%12)+12)%12,afloat=(sp,fx,fy,lift,arr)=>{const wx=fx/s,wy=fy/s;if(!inPc(wx,wy))return;const p=Pt(wx,wy,0),X=Math.round(p[0])-Math.floor(sp.ax),Y=Math.round(p[1])-Math.floor(sp.ay)-lift,W2=sp.w,H=sp.h;if(X>w/2+4||X+W2<-w/2-4||Y-H>h/2+4||Y+H<-h/2-4)return;const dz=p[2]-Math.max(.004,bias*2)-lift*1e-5,dzT=dz-H/(R*CE)*SE/DS;
     arr.push(X,Y,dzT,sp.x,sp.y, X+W2,Y,dzT,sp.x+sp.w,sp.y, X,Y+H,dz,sp.x,sp.y+sp.h, X+W2,Y,dzT,sp.x+sp.w,sp.y, X+W2,Y+H,dz,sp.x+sp.w,sp.y+sp.h, X,Y+H,dz,sp.x,sp.y+sp.h);};
    for(const o of rocksNear()){const sp=CS?CS[o.kind+'@'+tk]:o.ice?null:spR;if(!sp)continue;afloat(sp,o[0],o[1],0,o.ice?iceL:houses);
     // a lighthouse stands on its rock, the rock's top being three picture pixels above the water at 1x
     if(o.light&&CS&&bld[mmB]&&bld[mmB].light)afloat(bld[mmB].light,o[0],o[1],3*mmR,houses);}}
   for(const mk of marks){if(mk.lh&&XS.c[mmB]&&XS.c[mmB]['lightRock@0'])continue;const sp=mk.sheet?(XS[mk.sheet][mmB]||{})[mk.id+'@'+(((2*(mk.kp+TURN)+HALF)%12)+12)%12]:bld[mmB][mk.name];if(sp){scnNoSh=true;set(sp,mk.x,mk.y,houses);scnNoSh=false;}}
   for(const e of it.vis)for(const t of e.things){if(t.house&&bigs.length&&bigs.some(mk=>Math.hypot(t.x-mk.x,t.y-mk.y)<(mk.name==='colosseum'||mk.sheet==='w'?.68:.42)))continue; // no houses standing in a landmark
    // The giant pine is out (the author did not take to it): where the painter asks for one, the next size down stands.
    const mm=Math.min(4,hiM),nm0=t.name==='pineXX'?'pineX':t.name,nm=(tre[mm]&&tre[mm][nm0])||!STANDIN[nm0]?nm0:STANDIN[nm0],sp=(t.house&&mdlOn?mdlOf(hiM,t):null)||(tre[mm]&&tre[mm][nm])||(hiM>1?hiSpr[mm][nm]:mdlOn?one1x[nm]:(scnSprites[nm]||[])[0]);if(!sp||sp===SKIP)continue;scnNoSh=true;set(sp,t.x,t.y,t.dk?(t.house?housesD:treesD):t.house?houses:WORLD?slopeList(t.x,t.y):trees);scnNoSh=false;}}
  if(scn){const f2=n<=-2?1:0,hz=n<=-2?32:n>=1?12:16,hzBig=n<=-2?48:n>=1?16:24;const keepShare=n>=2?.07:n===1?.14:n===0?.34:1;for(const t of scn.things){if(Math.hypot(t.x-view.x,t.y-view.y)>reach||(!t.house&&!t.mark&&!t.flat&&t.rank>keepShare))continue;const sp=scnSprites[t.name]?scnSprites[t.name][f2]:t.house?townSprites.get(t.name+'|'+(t.big?hzBig:hz)+'|'+t.turn):null;if(!sp)continue;
    if(!t.afloat&&!t.flat){const dk=SCN.shadeAt(scn,t.x,t.y);scnNoSh=true;set(sp,t.x,t.y,dk?(t.house?housesD:treesD):t.house?houses:trees);scnNoSh=false;continue;}
    const wx=t.x/s,wy=t.y/s,z=(surface(k,wx,wy)||0)+(t.lift?.02:0),p=Pt(wx,wy,z),X=Math.round(p[0])-Math.floor(sp.ax),Y=Math.round(p[1])-Math.floor(sp.ay),dz=p[2]-Math.max(.004,bias*2);trees.push(X,Y,dz,sp.x,sp.y, X+sp.w,Y,dz,sp.x+sp.w,sp.y, X,Y+sp.h,dz,sp.x,sp.y+sp.h, X+sp.w,Y,dz,sp.x+sp.w,sp.y, X+sp.w,Y+sp.h,dz,sp.x+sp.w,sp.y+sp.h, X,Y+sp.h,dz,sp.x,sp.y+sp.h);}}}
 // First the height map from straight above, about the view's middle.
 const ext=.75*Math.max(w,h/SE)/R+14,cen=[cxv-omx,cyv-omy];gl.bindVertexArray(vaoG);gl.bindBuffer(gl.ARRAY_BUFFER,bufG);gl.bufferData(gl.ARRAY_BUFFER,GB.subarray(0,gn),gl.DYNAMIC_DRAW);
 gl.bindFramebuffer(gl.FRAMEBUFFER,hFb);gl.viewport(0,0,1024,1024);gl.disable(gl.DEPTH_TEST);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(PHeight);gl.uniform2f(U(PHeight,'uCen'),cen[0],cen[1]);gl.uniform1f(U(PHeight,'uExt'),ext);gl.uniform1f(U(PHeight,'uInv'),1/(CE*R));gl.drawArrays(gl.TRIANGLES,0,gn/20);
 gl.bindFramebuffer(gl.FRAMEBUFFER,T.fb);gl.viewport(0,0,w,h);const cutH=window.ground3d&&window.ground3d.cut;gl.clearBufferfv(gl.COLOR,0,cutH?[1,0,1,0]:WORLD?[...PAGE,2/255]:[.2,.36,.78,2/255]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);gl.clearDepth(1);gl.clearStencil(0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.useProgram(PGround);gl.uniform2f(U(PGround,'uHalf'),w/2,h/2);gl.uniform2f(U(PGround,'uCen'),cen[0],cen[1]);gl.uniform1f(U(PGround,'uExt'),ext);gl.uniform3fv(U(PGround,'uSun'),sun.world);gl.uniform3fv(U(PGround,'uSunCol'),sun.col);gl.uniform3fv(U(PGround,'uAmb'),sun.amb);
 gl.uniform1f(U(PGround,'uSteps'),+ui.steps.value);gl.uniform1f(U(PGround,'uPr'),PC.length?PR:0);gl.uniform1f(U(PGround,'uSlopeG'),WORLD?3:1);gl.uniform3fv(U(PGround,'uHill'),WORLD&&!SPLAT?HILL:[0,0,0]);gl.uniform2f(U(PGround,'uHillK'),s>=4?.9:s>=2?.75:s>=1?.4:.18,s>=2?2:1); /* full strength from afar, where it is the only sign of relief; faint close in, where the ground's own shape shows and its facets would turn into hard triangles */gl.uniform1f(U(PGround,'uShore'),it&&!SPLAT?1:0);gl.uniform1f(U(PGround,'uTileF'),1);if(it){gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,landTex());gl.uniform1i(U(PGround,'uLand'),12);gl.uniform4i(U(PGround,'uLandG'),G.q0,G.r0,G.w,G.h);gl.uniform3f(U(PGround,'uFine'),omx,omy,s);}if(PC.length)gl.uniform2fv(U(PGround,'uPc[0]'),PC.flatMap(c=>[c[0]-omx,c[1]-omy]));gl.uniform4f(U(PGround,'uScnP'),s,scn?1:0,scn?scn.w:1,scn?scn.h:1);if(scn){gl.uniform2f(U(PGround,'uScnO'),omx*s-scn.origin[0],omy*s-scn.origin[1]);gl.uniform2f(U(PGround,'uScnK'),SCN.PXU,SCN.PXV);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,scn.tex);gl.uniform1i(U(PGround,'uScn'),8);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,scn.texS);gl.uniform1i(U(PGround,'uScnS'),9);gl.uniform1f(U(PGround,'uScnH'),+ui.scnshadow.value);}gl.uniform1f(U(PGround,'uDither'),+ui.dither.value);gl.uniform1f(U(PGround,'uTones'),SPLAT?0:+ui.tones.value);gl.uniform1f(U(PGround,'uShadow'),scn||it?0:shStr);gl.uniform1f(U(PGround,'uItP'),it?1:0);gl.uniform1f(U(PGround,'uItM'),SPLAT?1:hiM);gl.uniform3fv(U(PGround,'uSea[0]'),SEA);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D_ARRAY,itArr(!!it));gl.uniform1i(U(PGround,'uItA'),10);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,itTab);gl.uniform1i(U(PGround,'uItT'),11);
 if(it){const pu=64/2**it.k,[bx,by]=IT.toPx(it.k,omx*s,omy*s);gl.uniform2i(U(PGround,'uItB'),Math.floor(bx),Math.floor(by));gl.uniform2f(U(PGround,'uItO'),bx-Math.floor(bx),by-Math.floor(by));gl.uniform2f(U(PGround,'uItK'),pu,pu*SE);gl.uniform2i(U(PGround,'uItT0'),it.x0,it.y0);gl.uniform1f(U(PGround,'uScnH'),+ui.scnshadow.value);}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tTops);gl.uniform1i(U(PGround,'uTops'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,hTex);// Flat art (shore, rock, rivers) at twice the size once a ground hexagon is wide enough to show it.
 const art2=R>=42&&!!tFlat2&&!!tRock2&&!!tRiver2,rivArt2=R*rivF>=42&&!!tRiver2;gl.uniform1f(U(PGround,'uArt'),art2?2:1);gl.uniform1f(U(PGround,'uRivArt'),rivArt2?2:1);gl.uniform1f(U(PGround,'uRivF'),rivF);gl.uniform1i(U(PGround,'uH'),1);gl.uniform3f(U(PGround,'uCut'),cutH?cutH.x/s-omx:0,cutH?cutH.y/s-omy:0,cutH?cutH.rad/s:0);if(tRock){gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,art2?tRock2:tRock);gl.uniform1i(U(PGround,'uRock'),7);}gl.uniform1f(U(PGround,'uSatMode'),SAT?+ui.ground.value:0);if(SAT){}if(tRiver){}gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tAtlas);gl.uniform1i(U(PGround,'uAtlas'),2);gl.uniform1f(U(PGround,'uTile'),28/R);gl.uniform1f(U(PGround,'uShal'),useFlat?0:1);gl.uniform2f(U(PGround,'uRot'),CT,ST);if(tFlat){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,art2?tFlat2:tFlat);gl.uniform1i(U(PGround,'uFlat'),3);}gl.drawArrays(gl.TRIANGLES,0,gn/20);
 if(walls.length||rims.length){const tint=sun.amb.map((v,i)=>1+(v+(sun.col[i]-v)*.8-1)*+ui.tones.value);gl.useProgram(PWall);gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.uniform2f(U(PWall,'uHalf'),w/2,h/2);gl.uniform3f(U(PWall,'uTop'),.15*tint[0],.33*tint[1],.72*tint[2]);gl.uniform3fv(U(PWall,'uBot'),PAGE);gl.uniform3f(U(PWall,'uRim'),.76*tint[0],.91*tint[1],1.*tint[2]);
  if(walls.length){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(walls),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,walls.length/5);}if(rims.length){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rims),gl.DYNAMIC_DRAW);gl.drawArrays(gl.LINES,0,rims.length/5);}}
 if(decals.length){}
 // What the decorations cast: each one's own shape laid flat on the ground away from the sun, darkening what is there,
 // once a pixel however many overlap.
 if(shadows.length&&shStr>0){}
 // The hexagon outlines of the mesh's level and three coarser ones, as one-pixel lines lying on the ground: a coarse
 // hexagon's side is walked in steps of one mesh radius, and every such point is a point of the mesh.
 gl.useProgram(PLine);gl.bindVertexArray(vaoL);gl.bindBuffer(gl.ARRAY_BUFFER,bufL);gl.uniform2f(U(PLine,'uHalf'),w/2,h/2);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 for(let j=0;j<4;j++){const sj=2**(j+(n>=-1?1:0));if(R*sj<4)continue; // (the four grids kept are one level coarser from the closest scene outwards: the fading grids there are the mesh's level less 1 to less 4)
 const [qc,rc]=hexAt(cxv/sj,cyv/sj),sp=Math.ceil(span/sj)+2,ln=[];
  const at=(x,y)=>{const p=Pt(x,y,surface(k,x,y)||0);ln.push(Math.floor(p[0])+.5,Math.floor(p[1])+.5,p[2]-bias);};
  for(let dq=-sp;dq<=sp;dq++)for(let dr=-sp*2;dr<=sp*2;dr++){const q=qc+dq,r=rc+dr-Math.round(dq/2),mx=1.5*q*sj,my=S3*(r+q/2)*sj,c0=Pt(mx,my,surface(k,mx,my)||0);if(Math.abs(c0[0])>w/2+R*sj*2||c0[1]>h/2+R*sj*3+80||c0[1]<-h/2-R*sj*3)continue;
   for(let e=0;e<3;e++){const a0=e*Math.PI/3,a1=a0+Math.PI/3,ax=mx+Math.cos(a0)*sj,ay=my+Math.sin(a0)*sj,bx=mx+Math.cos(a1)*sj,by=my+Math.sin(a1)*sj;for(let i=0;i<sj;i++){const x0=ax+(bx-ax)*i/sj,y0=ay+(by-ay)*i/sj,x1=ax+(bx-ax)*(i+1)/sj,y1=ay+(by-ay)*(i+1)/sj;if(WORLD){const i0=inPc(x0,y0),i1=inPc(x1,y1);if(!i0&&!i1)continue;if(i0!==i1){let lo=0,hi=1;for(let t=0;t<8;t++){const m=(lo+hi)/2;if(inPc(x0+(x1-x0)*m,y0+(y1-y0)*m)===i0)lo=m;else hi=m;}const cx=x0+(x1-x0)*lo,cy=y0+(y1-y0)*lo;if(i0){at(x0,y0);at(cx,cy);}else{at(cx,cy);at(x1,y1);}continue;}const xm=(x0+x1)/2,ym=(y0+y1)/2,ux=(y1-y0)*.2,uy=(x0-x1)*.2;if(!inPc(xm+ux,ym+uy)||!inPc(xm-ux,ym-uy))continue;}at(x0,y0);at(x1,y1);}}}
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ln),gl.DYNAMIC_DRAW);const val=[0,0,0,0];val[j]=.5;gl.uniform4fv(U(PLine,'uVal'),val);gl.uniform1f(U(PLine,'uDown'),1);gl.drawArrays(gl.LINES,0,ln.length/3);val[j]=1;gl.uniform4fv(U(PLine,'uVal'),val);gl.uniform1f(U(PLine,'uDown'),0);gl.drawArrays(gl.LINES,0,ln.length/3);}
 gl.disable(gl.BLEND);gl.depthMask(true);
 // One river line per point of a network, by the chosen setting: straight from middle to middle; from the middle of
 // one link to the middle of the next (corners cut); or the same as a curve bent through the point between (so the
 // river crosses each hexagon side at its middle and turns inside the hexagon), with the points as they are or pulled.
 const drawNet=(N,mode,least,pick,line,near)=>{};
 // Real rivers and made-up dirt paths: from each hexagon's middle to the middle of the one it leads to, walked in steps
 // of a mesh radius so the line lies on the ground. Fewer rivers from further away (those draining enough land).
 if(!scn&&!it&&((ui.realrivers.checked&&REALR.length)||(ui.dirtpaths.checked&&DPATHS.length))){}
 // The river network in red, for study: at the level of the grid on screen or up to three levels finer (never finer
 // than the data). Every hexagon of that level has one line, to the hexagon its river flows into.
 if(+ui.net.value>=0&&NDOWN){}
 // Roads: each stretch walked in steps of a mesh radius so it lies on the ground; main highways two pixels wide.
 if(ui.roads.checked&&!ui.nodeco.checked&&!scn&&!it&&PLACES.roads.length){}
 gl.useProgram(PTree);gl.uniform1f(U(PTree,'uShBit'),0);
 if(trees.length){if(window.ground3d&&window.ground3d.noDepth)gl.disable(gl.DEPTH_TEST);gl.useProgram(PTree);gl.uniform1f(U(PTree,'uRoofSh'),ROOFSH*+ui.scnshadow.value);gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(trees),gl.DYNAMIC_DRAW);gl.uniform2f(U(PTree,'uHalf'),w/2,h/2);gl.uniform1f(U(PTree,'uShade'),0);gl.uniform3fv(U(PTree,'uTint'),sun.amb.map((v,i)=>1+(v+(sun.col[i]-v)*.8-1)*+ui.tones.value));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sprTex);gl.uniform1i(U(PTree,'uSheet'),0);gl.drawArrays(gl.TRIANGLES,0,trees.length/5);}
 if(houses.length){gl.useProgram(PTree);gl.uniform1f(U(PTree,'uRoofSh'),ROOFSH*+ui.scnshadow.value);gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(houses),gl.DYNAMIC_DRAW);gl.uniform2f(U(PTree,'uHalf'),w/2,h/2);gl.uniform1f(U(PTree,'uShade'),0);gl.uniform3fv(U(PTree,'uTint'),night?[1,1,1]:sun.amb.map((v,i)=>1+(v+(sun.col[i]-v)*.85-1)*.5*+ui.tones.value));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,hseTex);gl.uniform1i(U(PTree,'uSheet'),0);gl.drawArrays(gl.TRIANGLES,0,houses.length/5);}
 for(const [arr,f] of [[treesA,1.2],[treesB,.82],[treesC,.64],[treesE,.48]])if(arr.length){gl.useProgram(PTree);gl.uniform1f(U(PTree,'uRoofSh'),0);gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.uniform2f(U(PTree,'uHalf'),w/2,h/2);gl.uniform1f(U(PTree,'uShade'),0);gl.uniform3fv(U(PTree,'uTint'),sun.amb.map((v,i)=>(1+(v+(sun.col[i]-v)*.8-1)*+ui.tones.value)*(f<1?f+(1-f)*[0,.04,.18][i]:f)));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sprTex);gl.uniform1i(U(PTree,'uSheet'),0);gl.drawArrays(gl.TRIANGLES,0,arr.length/5);}
 // ice afloat keeps its own cold white: it is not warmed by the sun's tint as the houses are
 if(iceL.length){gl.useProgram(PTree);gl.uniform1f(U(PTree,'uShBit'),0);gl.uniform1f(U(PTree,'uRoofSh'),0);gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(iceL),gl.DYNAMIC_DRAW);gl.uniform2f(U(PTree,'uHalf'),w/2,h/2);gl.uniform1f(U(PTree,'uShade'),0);gl.uniform3f(U(PTree,'uTint'),1,1.02,1.05);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,hseTex);gl.uniform1i(U(PTree,'uSheet'),0);gl.drawArrays(gl.TRIANGLES,0,iceL.length/5);}
 for(const arr of [treesD,housesD])if(arr.length){gl.useProgram(PTree);gl.uniform1f(U(PTree,'uShBit'),1);gl.uniform1f(U(PTree,'uRoofSh'),ROOFSH*+ui.scnshadow.value);gl.bindVertexArray(vaoT);gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.uniform2f(U(PTree,'uHalf'),w/2,h/2);gl.uniform1f(U(PTree,'uShade'),0);gl.uniform3fv(U(PTree,'uTint'),sun.amb.map((v,i)=>1+(v+(sun.col[i]-v)*.8-1)*+ui.tones.value).map((v,i)=>v*Math.max(.2,1-[.3,.28,.14][i]*+ui.scnshadow.value)));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,arr===housesD?hseTex:sprTex);gl.uniform1i(U(PTree,'uSheet'),0);gl.drawArrays(gl.TRIANGLES,0,arr.length/5);}
 // Where a place of the finest lattice falls in this picture (pixels from the picture's middle), for the labels.
 T.spot=(xf,yf)=>{const x=xf/s,y=yf/s,p=Pt(x,y,surface(k,x,y)||0);return [p[0]-T.frac[0],p[1]-T.frac[1]];};
 T.stats=[k,nHex,trees.length/30,w,h,R/s];T.ms=performance.now()-tDraw;T.miss=it?it.miss:0;}
// Which picture is showing, which it took over from, and when.
let nowN=null,oldN=null,since=0;const FADE=450;
// A picture is kept for as long as it can still show the view: it is drawn with a margin (EDGE picture pixels each
// side), and moving or zooming within one step only slides and magnifies it. It is drawn again when the view leaves
// it, when a setting changes (ver), or when new tiles have been painted.
let GB=new Float32Array(1<<22);const COS6=[0,1,2,3,4,5].map(j=>Math.cos(j*Math.PI/3)),SIN6=[0,1,2,3,4,5].map(j=>Math.sin(j*Math.PI/3)),NORIV=[-1,-1,0,0,0,0,0];
const EDGE=384;let nDraw=0,ver=0,lastMove=-1e9,lastDraw=-1e9,hashAt=0;
// ---- The finished view as image tiles. The picture on screen is no longer drawn in one go: it is put together from
// square tiles of the finished view (ground, relief, things and grid lines, exactly as draw() makes them), each drawn
// once into a scratch target and kept as two images. Tiles sit on the picture's own pixel lattice, so they join
// without a seam, and putting the picture together is only copying. A tile whose ground was not all painted yet is
// drawn again when more ground arrives.
const BAKE=!new URLSearchParams(SEARCH).has('whole'),TS=512,BAKEN=72,baked=new Map(),scratch={};let bakeTick=0;
const geomOf=(n,nU)=>{const gs=+ui.grow.value,W=+ui.hex.value,gi=Math.max(-3,Math.min(FINE-COARSE,nU));let l=Math.max(-3,gi-Math.max(gs,+ui.meshfine.value));while(l<gi&&W/2*2**(l-n)<3)l++;return {lm:l,k:FINE-l,s:2**l,R:W/2*2**(l-n),W};};
const copyBoth=(src,dst,sx,sy,w,h,dx,dy)=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,src);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,dst);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.blitFramebuffer(sx,sy,sx+w,sy+h,dx,dy,dx+w,dy+h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.readBuffer(gl.COLOR_ATTACHMENT1);gl.drawBuffers([gl.NONE,gl.COLOR_ATTACHMENT1]);gl.blitFramebuffer(sx,sy,sx+w,sy+h,dx,dy,dx+w,dy+h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);};
const slot=key=>{let e;if(baked.size>=BAKEN){let ok=null;for(const [kk,o] of baked)if(!e||o.last<e.last){e=o;ok=kk;}baked.delete(ok);}
 else{e={};const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,TS,TS);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t;};e.col=mk();e.mask=mk();e.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,e.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,e.col,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,e.mask,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);}
 e.ver=-1;baked.set(key,e);return e;};
// Mountains from far away: on the world map the ground is raised more the coarser the mesh it is drawn with (each
// doubling of the hexagons raises it about two and a half times: 2.5, 6.5, 16.5 times at the three farthest; the
// Himalaya only begins to stand out at the farthest view from about eleven times the starting height of 0.5), or the ranges
// flatten out of sight as the view pulls back. Close in, at the data's own level, heights are as set.
const farLift=s=>WORLD?Math.max(1,s)**1.35:1;
// Land and water of the data's hexagons as a picture (255 land, 0 sea and lakes, 128 outside every piece), for the
// shore: made again whenever the layout's grid is.
let tLand=null,landOf=null;const landTex=()=>{if(landOf===kinds&&tLand)return tLand;landOf=kinds;const d=new Uint8Array(G.w*G.h);for(let i=0;i<d.length;i++){const kd=kinds[i];d[i]=kd===255?128:kd<16?255:0;}if(tLand)gl.deleteTexture(tLand);tLand=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tLand);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,G.w,G.h,0,gl.RED,gl.UNSIGNED_BYTE,d);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);return tLand;};
function assemble(A,n,nU,budget){const t0=performance.now(),P=+ui.pixel.value,{k,s,R,W}=geomOf(n,nU),w=Math.min(4096,2*Math.ceil((innerWidth/P+2)/2)+2*EDGE),h=Math.min(4096,2*Math.ceil((innerHeight/P+2)/2)+2*EDGE),relief=SPLAT?0:+ui.relief.value*farLift(s);target(A,w,h);A.frozen=null;
 const cxv=view.x/s,cyv=view.y/s,px=(cxv*CT-cyv*ST)*R,py=-(cxv*ST+cyv*CT)*R*SE,ox=Math.round(px),oy=Math.round(py),Xl=ox-w/2,Yb=-oy-h/2;
 if(itOn()&&!scnOn())itFrame(n,w,h);
 const list=[];for(let j=Math.floor(Yb/TS);j<=Math.floor((Yb+h-1)/TS);j++)for(let i=Math.floor(Xl/TS);i<=Math.floor((Xl+w-1)/TS);i++)list.push([Math.hypot((i+.5)*TS-px,(j+.5)*TS+py),i,j]);list.sort((a,b)=>a[0]-b[0]);
 const sv=[view.x,view.y],got=[],I0=Math.floor(Xl/TS),J0=Math.floor(Yb/TS),rd=new Uint8Array(256);let holes=0,drew=0,unready=0;
 for(const [,i,j] of list){const key=n+'|'+nU+'/'+i+','+j;let e=baked.get(key);const fresh=e&&e.ver===ver;
  if(!fresh||(e.miss>0&&e.seen!==itDone)){if(drew&&performance.now()-t0>budget){holes++;if(!fresh){unready++;continue;}}
   else{if(!e)e=slot(key);const cxr=((i+.5)*TS)/R,cyr=((j+.5)*TS)/(R*SE);view.x=(cxr*CT+cyr*ST)*s;view.y=(-cxr*ST+cyr*CT)*s;draw(scratch,n,nU,TS);copyBoth(scratch.fb,e.fb,0,0,TS,TS,0,0);e.ver=ver;e.miss=scratch.miss;e.seen=itDone;drew++;}}
  e.last=++bakeTick;got.push([e,i,j]);if(e.miss===0||itLeft===0||scnOn()){if(i-I0<16&&j-J0<16)rd[(j-J0)*16+i-I0]=255;}else unready++;}
 view.x=sv[0];view.y=sv[1];
 gl.bindFramebuffer(gl.FRAMEBUFFER,A.fb);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.clearBufferfv(gl.COLOR,0,WORLD?[...PAGE,2/255]:[SEA[0],SEA[1],SEA[2],2/255]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);
 for(const [e,i,j] of got){const dx=i*TS-Xl,dy=j*TS-Yb,x0=Math.max(0,dx),y0=Math.max(0,dy),x1=Math.min(w,dx+TS),y1=Math.min(h,dy+TS);if(x1>x0&&y1>y0)copyBoth(e.fb,A.fb,x0-dx,y0-dy,x1-x0,y1-y0,x0,y0);}
 A.frac=[px-ox,py-oy];A.mag=R0*2**n/(W/2);A.g=s;A.base=k-(n>=-1?1:0);A.n=n;A.nU=nU;A.nG=itOn()&&!scnOn()?stepOf(n)[0]:nU;A.R=R;A.ox=ox;A.oy=oy;A.holes=holes;A.made=drew;A.unready=unready;A.roff=[Xl-I0*TS,Yb-J0*TS];if(!A.ready){A.ready=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,A.ready);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,16,16);for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);}gl.bindTexture(gl.TEXTURE_2D,A.ready);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,16,16,gl.RED,gl.UNSIGNED_BYTE,rd);
 A.spot=(xf,yf)=>{const x=xf/s,y=yf/s,z=surface(k,x,y)||0,xr=x*CT-y*ST,yr=x*ST+y*CT;return [R*xr-ox-A.frac[0],-R*(yr*SE+z*relief*CE)-oy-A.frac[1]];};
 A.stats=[k,baked.size,0,w,h,R/s];A.ms=performance.now()-t0;}
const allReady=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,allReady);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,16,16,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(256).fill(255));for(const q of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);
const fracOf=T=>{if(T.frozen)return T.frozen;const cxv=view.x/T.g,cyv=view.y/T.g;return [(cxv*CT-cyv*ST)*T.R-T.ox,-(cxv*ST+cyv*CT)*T.R*SE-T.oy];};
const holds=T=>{const f=fracOf(T),mg=T.mag*view.s;return Math.abs(f[0])+innerWidth/2/mg<=T.w/2-2&&Math.abs(f[1])+innerHeight/2/mg<=T.h/2-2;};
// While the hand is on the map (a drag held, or a wheel or pinch still coming in) the picture already made is only
// slid and magnified, which costs nothing: no new picture for another zoom step, no putting together again as tiles
// arrive, and none about a new middle, unless the view has run off the picture's margin or been zoomed far beyond
// it. The work is done when the hand lets go. Meanwhile the ground the view is heading for is asked for, four times
// a second, so it is fetched before it is needed.
let handWas=false,handAsk=0;
function frame(t){requestAnimationFrame(frame);const hand=!!drag||t-lastMove<160;if(handWas&&!hand)dirty=true;handWas=hand;const busy=itOn()&&itReady&&itWork(anim&&anim.t0!==null&&performance.now()-anim.t0<ANIM?3:t-lastMove<300?6:36);if(itNew&&!hand&&(!busy||t-lastDraw>250)){itNew=false;if(BAKE)pics[0].key='';else ver++;dirty=true;}
 // Once the hand rests, the picture is drawn again about where the view now is, so the next move starts with a full margin.
 if(!dirty&&!drag&&pics[0].key&&t-lastMove>180&&t-lastMove<1e8){const f=fracOf(pics[0]);if(Math.abs(f[0])>EDGE/4||Math.abs(f[1])>EDGE/4){pics[0].key='';dirty=true;}}if(!dirty&&!hand&&!anim&&t-lastWob>125&&wobOn()){lastWob=t;dirty=true;} /* the water's shadows ripple eight times a second */ if(!dirty)return;dirty=false;const d=dpr(),cw=Math.round(innerWidth*d),ch=Math.round(innerHeight*d);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 const gs=+ui.grow.value,liX=Math.log2(+ui.pixel.value*+ui.hex.value/2/(R0*view.s)),nU=gs*Math.ceil(Math.ceil(liX-1e-9)/gs),n=Math.max(nU,-Math.max(4,6-Math.floor(4/+ui.growsteps.value)))+'|'+Math.max(-4,nU);const zf=pics[0].w?pics[0].mag*view.s*+ui.pixel.value:1,far=zf>4||zf<.4;if(hand&&itOn()&&itReady&&!scnOn()&&t-handAsk>250){handAsk=t;const P=+ui.pixel.value;itFrame(+n.split('|')[0],Math.min(4096,2*Math.ceil((innerWidth/P+2)/2)+2*EDGE),Math.min(4096,2*Math.ceil((innerHeight/P+2)/2)+2*EDGE));}
 if((n!==nowN&&(!hand||nowN===null||far||!pics[0].w))||swapNow){oldN=nowN;nowN=n;since=t;pics.reverse();pics[0].kept=null;pics[0].frozen=null;if(swapNow){swapNow=false;pics[0].key='';}}if(anim&&(oldN===null||pics[1]!==anim.pic))anim=null;if(anim&&!anim.seen)anim.seen=performance.now();const running=!!anim&&anim.t0!==null&&performance.now()-anim.t0<ANIM,moving=!!anim&&(anim.t0===null||running);if(moving)dirty=true;if(labels.style.opacity!==(moving?'0':'1')){labels.style.transition='opacity .12s';labels.style.opacity=moving?'0':'1';}let fade=oldN===null?1:Math.min(1,(t-since)/FADE);if(fade>=1&&!moving&&!(BAKE&&(pics[0].unready>0||pics[0].holes>0||pics[0].key==='')&&pics[0].key!==undefined))oldN=null;else if(fade<1)dirty=true;
 // Missing tiles are drawn a few a frame (more when the view rests or has just changed step), nearest the middle first.
 {const A=pics[0],key=nowN+'/'+ver;if((A.key!==key&&!(hand&&A.w&&A.kept===nowN))||!holds(A)){A.kept=nowN;const nn=nowN.split('|').map(Number);if(BAKE){assemble(A,nn[0],nn[1],running?5:t-lastMove<300&&t-since>600?10:40);if(A.holes)dirty=true;A.key=A.holes?'':key;}else{draw(A,...nn);A.key=key;}lastDraw=t;}else A.frac=fracOf(A);}
 if(oldN!==null){const B=pics[1],key=oldN+'/'+ver;if(B.key!==key&&!(BAKE&&B.w&&B.n===+oldN.split('|')[0])){const nn=oldN.split('|').map(Number);if(BAKE)assemble(B,nn[0],nn[1],0);else draw(B,...nn);B.key=key;}else B.frac=fracOf(B);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);gl.disable(gl.DEPTH_TEST);gl.useProgram(PShow);gl.bindVertexArray(vaoS);gl.uniform1f(U(PShow,'uWob'),wobOn()&&!SPLAT?performance.now()/1000%1000+1:0);if(oldN!==null&&fade>=1&&!moving&&!(pics[0].unready>0||pics[0].holes>0)){oldN=null;anim=null;}const A=pics[0],B=oldN!==null?pics[1]:pics[0];gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,A.ready||allReady);gl.uniform1i(U(PShow,'uReady'),4);gl.uniform2i(U(PShow,'uROff'),A.ready?A.roff[0]:0,A.ready?A.roff[1]:0);gl.uniform1f(U(PShow,'uHasB'),oldN!==null?1:0);gl.uniform3fv(U(PShow,'uOut'),WORLD?PAGE:[.2,.36,.78]);gl.uniform1f(U(PShow,'uAn'),anim?1:0);{const ov=WV&&WV.shadows?WV.shadows():[],cl=new Float32Array(40);cl.set(ov.slice(0,40));gl.uniform4fv(U(PShow,'uCl[0]'),cl);gl.uniform1f(U(PShow,'uClN'),ov.length&&!SPLAT?1:0);gl.uniform1f(U(PShow,'uClPx'),Math.max(1,Math.round(A.mag*view.s*d)));}
 // The move waits (the old picture standing still) until the new picture is whole, a second and a half at most; its
 // first half is then shown on the old picture and its second half on the new one, so what arrives is already right.
 // How far along the move is: it starts slowly, runs, and settles a little past its place before coming back; each
 // frame shows three moments since the last one, so what moves is blurred along its path.
 if(anim){const ease=x=>{x=Math.max(0,Math.min(1,x));const c=.9*1.525;return x<.5?(4*x*x*((c+1)*2*x-c))/2:((2*x-2)**2*((c+1)*(2*x-2)+c)+2)/2;},ready=A.key!==''&&!A.holes&&!A.unready;if(anim.t0===null&&(ready||performance.now()-anim.seen>(SPLAT?300:1500)))anim.t0=performance.now(); /* (splat: the move starts after 0.3 s whether or not the new tiles are in: the small pictures stand in for them. Waiting for the tiles made a phone wait a second and a half before anything moved) */const s1=anim.t0===null?0:ease((performance.now()-anim.t0)/ANIM),s0=anim.last;anim.last=s1;const dx=view.x-anim.view0[0],dy=view.y-anim.view0[1];
  gl.uniform3f(U(PShow,'uS'),s0+(s1-s0)/3,s1,s0+(s1-s0)*2/3);gl.uniform1f(U(PShow,'uGo'),s1>=.5?1:0);gl.uniform1f(U(PShow,'uRs'),R*view.s*d);gl.uniform1f(U(PShow,'uBig'),WORLD?BIG:1e9);gl.uniform2f(U(PShow,'uRot'),anim.rot[0],anim.rot[1]);gl.uniform2f(U(PShow,'uPan'),dx*CT-dy*ST,dx*ST+dy*CT);gl.uniform2fv(U(PShow,'uQo[0]'),anim.Qo);gl.uniform1fv(U(PShow,'uQa[0]'),anim.Qa);gl.uniform2fv(U(PShow,'uQv[0]'),anim.Qv);}
 [[A.col,'uA'],[A.mask,'uAm'],[B.col,'uB'],[B.mask,'uBm']].forEach(([tx,nm],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx);gl.uniform1i(U(PShow,nm),i);});
 gl.uniform4f(U(PShow,'uPa'),A.mag*view.s*d,A.frac[0],A.frac[1],A.base);gl.uniform4f(U(PShow,'uPb'),B.mag*view.s*d,B.frac[0],B.frac[1],B.base);gl.uniform2f(U(PShow,'uSize'),A.w,A.h);gl.uniform2f(U(PShow,'uScreen'),cw,ch);
 // The level whose hexagons are, right now, exactly the chosen size; in between two levels it is a fraction.
 // The grid belongs to its picture: while a picture is only being magnified its hexagons grow with it, and the grid
 // changes level only when the picture does (each picture shows the level that is the chosen size when it is new).
 const lambda=FINE-liX,snap=!ui.gridfade.checked;gl.uniform1f(U(PShow,'uLambda'),(snap?FINE-A.nG+.5:lambda)-+ui.gridup.value);gl.uniform1f(U(PShow,'uLambdaB'),(snap?FINE-B.nG+.5:lambda)-+ui.gridup.value);gl.uniform1f(U(PShow,'uGrid'),+ui.grid.value);{// The grid in the painted maps: one grid is always at full strength and a second one fades, taking turns with the
  // zoom steps (the author: "you always are seeing two grids, in one step the one above is fading out, in the next
  // step the one below is fading in"). Through a step that brings a new scene the grid two levels coarser than the
  // scene's own (16 of its hexagons to one) fades away; through the next step (the same scene at 2x) the grid two
  // levels finer fades in, and is the full one of the scene after. Closer than the closest scene's 2x both stay.
  let gw=[-99,0,-99,0];if(snap&&itOn()&&!scnOn()){const nC=Math.ceil(liX-1e-9),f=Math.min(1,Math.max(0,nC-liX)),nS=stepOf(nC)[0];gw=nC<nS-1?[FINE-nS,1,FINE-nS+2,1]:nC===nS?[FINE-nS-2,1-f,FINE-nS,1]:[FINE-nS,1,FINE-nS+2,f];}gridShown=gw[0]>-90&&gw[1]>=gw[3]?gw[0]:gw[2]>-90?gw[2]:Math.round(lambda);gl.uniform1f(U(PShow,'uGW2'),gw[0]<-90?0:gw[1]<1?gw[1]:gw[3]); /* the coarser grid's second pixel of width: it comes with the finer grid and goes with the coarser, so nothing jumps between steps */ gl.uniform4f(U(PShow,'uGW'),gw[0]-+ui.gridup.value,gw[1],gw[2]-+ui.gridup.value,gw[3]);}gl.uniform1f(U(PShow,'uLite'),+ui.gridlite.value);{const sp=sunAt(+ui.hour.value).pic;gl.uniform2i(U(PShow,'uSunPx'),Math.round(sp[0]),Math.round(sp[1]));}gl.uniform1f(U(PShow,'uWide'),ui.wide.checked?1:0);gl.uniform1f(U(PShow,'uSnap'),ui.gridfade.checked?0:1);gl.uniform1f(U(PShow,'uRidge'),+ui.ridge.value);gl.uniform1f(U(PShow,'uFade'),fade*fade*(3-2*fade));gl.drawArrays(gl.TRIANGLES,0,3);
 // Towns over the picture: largest first; a town shows once the grid's level is fine enough for its size, and its
 // label only where it does not run into one already placed.
 {const lw=Math.round(innerWidth*d),lh=Math.round(innerHeight*d);if(labels.width!==lw||labels.height!==lh){labels.width=lw;labels.height=lh;}lx.setTransform(d,0,0,d,0,0);lx.clearRect(0,0,innerWidth,innerHeight);
  const cut=townCut(lambda);$('towncutText').textContent=cut>=1e6?(cut/1e6).toFixed(1)+'M':cut>=1000?Math.round(cut/1000)+'k':Math.round(cut);
  // In the painted map a town has a name exactly when it has houses: the painter gives houses to every town of at
  // least popCut(scale) people, so those towns are named, largest first, each name under its own village, and a name
  // that would run into one already placed is left out (its dot stays). Landmarks have a second, quieter kind of
  // label (italic, no dot): only the ones that are themselves on the map and have a name of their own.
  if(ui.towns.checked&&!ui.nodeco.checked&&itOn()&&A.spot){const mg=A.mag*view.s,px=Math.max(2,Math.round(mg*.8)),taken=[],nS=stepOf(A.n)[0],cutP=IT.popCut(IT.scaleOf(nS)),ext=Math.max(innerWidth,innerHeight)/mg/A.stats[5]*.8+6,FONT='ui-rounded,-apple-system,"Helvetica Neue",sans-serif';
   const free=(x0,y0,w,h)=>{for(const r of taken)if(x0<r[0]+r[2]&&x0+w>r[0]&&y0<r[1]+r[3]&&y0+h>r[1])return false;taken.push([x0,y0,w,h]);return true;},at=(fx,fy)=>{const b=A.spot(fx,fy);return [Math.round(innerWidth/2+b[0]*mg),Math.round(innerHeight/2+b[1]*mg)];};
   lx.textBaseline='middle';lx.textAlign='center';lx.lineJoin='round';let shown=0,left=0;$('towncutText').textContent=cutP>=1e6?(cutP/1e6).toFixed(1)+'M':Math.round(cutP/1000)+'k';
   for(const t of PLACES.towns){if(t[3]<cutP)break;if(t[4]==='PPLX'||Math.abs(t[1]-view.x)>ext||Math.abs(t[2]-view.y)>ext)continue;const [x,y]=at(t[1],t[2]);if(x<-80||y<-30||x>innerWidth+80||y>innerHeight+30)continue;
    const big=t[3]>=cutP*16?2:t[3]>=cutP*4?1:0,ds=px*(2+big),fs=[11,13,16][big];lx.font=`${big?700:600} ${fs}px ${FONT}`;const tw=lx.measureText(t[0]).width,ty=y+ds/2+px+fs*.7;
    if(shown>=70||!free(x-tw/2-9,ty-fs/2-6,tw+18,fs+12)){left++;if(!big)continue;}else{shown++;lx.lineWidth=3;lx.strokeStyle='rgba(20,22,48,.9)';lx.strokeText(t[0],x,ty);lx.fillStyle='#fff';lx.fillText(t[0],x,ty);}
    lx.fillStyle='#1a1a2e';lx.fillRect(x-ds/2-px,y-ds/2-px,ds+2*px,ds+2*px);lx.fillStyle='#fff';lx.fillRect(x-ds/2,y-ds/2,ds,ds);}
   // landmarks after the towns (a town's name comes first): under the landmark, or above it if that place is taken
   for(const mk of bld[1]?seenMarks():[]){const nm=mk.title||MARKNAME[mk.name];if(!nm||nS>(mk.big?3:1)||Math.abs(mk.x-view.x)>ext||Math.abs(mk.y-view.y)>ext)continue;const [x,y]=at(mk.x,mk.y);if(x<-60||y<-20||x>innerWidth+60||y>innerHeight+20)continue;
    lx.font=`italic 600 11px ${FONT}`;const tw=lx.measureText(nm).width,sp=(bld[Math.min(4,stepOf(A.n)[1])]||{})[mk.name],up=sp?sp.ay*mg:30;let ty=y+12+(sp?(sp.h-sp.ay)*mg:6);if(!free(x-tw/2-3,ty-8,tw+6,16)){ty=y-up-10;if(!free(x-tw/2-3,ty-8,tw+6,16))continue;}lx.lineWidth=3;lx.strokeStyle='rgba(60,40,24,.85)';lx.strokeText(nm,x,ty);lx.fillStyle='#fff3d6';lx.fillText(nm,x,ty);}
   window.ground3d&&(window.ground3d.labels=[shown,left]);}
  else if(ui.towns.checked&&!ui.nodeco.checked&&!scnOn()&&A.spot){const mg=A.mag*view.s,px=Math.max(2,Math.round(mg)),taken=[],ext=Math.max(innerWidth,innerHeight)/mg/A.stats[5]*1.2+40;lx.textBaseline='middle';
   // The unit is the small hexagon of the ground (the grid drawn on the map is one size larger). At most one town a
   // unit hexagon: the largest in it, its dot on that hexagon's middle. At most one name a drawn hexagon: its largest
   // town's, centred under that town's dot (not on the drawn hexagon's middle), shrunk if wider than the drawn hexagon.
   const g=A.g,seen=new Set(),named=new Set(),hexW=4*g*A.stats[5]*mg;lx.textAlign='center';
   for(const [key,t] of shownTowns(g,cut,ext*2)){const [hq,hr]=key.split(',').map(Number);
    const b=A.spot(1.5*hq*g,S3*(hr+hq/2)*g),x=Math.round(innerWidth/2+b[0]*mg),y=Math.round(innerHeight/2+b[1]*mg);if(x<-80||y<-30||x>innerWidth+80||y>innerHeight+30)continue;
    const big=t[3]>=cut*16?2:t[3]>=cut*4?1:0,ds=px*(2+big);lx.fillStyle='#1a1a2e';lx.fillRect(x-ds/2-px,y-ds/2-px,ds+2*px,ds+2*px);lx.fillStyle='#fff';lx.fillRect(x-ds/2,y-ds/2,ds,ds);
    // A name only for the largest town of each drawn hexagon (the unit's parent).
    const pk=hexAt(t[1]/(2*g),t[2]/(2*g)).join(',');if(named.has(pk))continue;named.add(pk);
    let fs=[11,13,16][big];lx.font=`${big?700:600} ${fs}px ui-rounded,-apple-system,"Helvetica Neue",sans-serif`;const tw=lx.measureText(t[0]).width;if(tw>hexW*.95){fs=Math.max(8,Math.floor(fs*hexW*.95/tw));lx.font=`${big?700:600} ${fs}px ui-rounded,-apple-system,"Helvetica Neue",sans-serif`;}
    const ty=y+ds/2+px+fs*.7;lx.lineWidth=3;lx.strokeStyle='rgba(20,22,48,.9)';lx.lineJoin='round';lx.strokeText(t[0],x,ty);lx.fillStyle='#fff';lx.fillText(t[0],x,ty);}}}
 showNorth();if(o.onView){const fe=WORLD?fileEye():view;o.onView(view,gridShown,A.stats[0],areaRaw(fe.x,fe.y)*4**(FINE-gridShown));}$('reliefText').textContent=(+ui.relief.value).toFixed(2);const st=A.stats;info.textContent=`picture ${st[3]} x ${st[4]} px, each pixel ${(A.mag*view.s).toFixed(1)} screen px · ground at level ${st[0]}, grid level ${lambda.toFixed(2)} · ${BAKE?st[1]+' image tiles kept':st[1].toLocaleString()+' hexagons, '+st[2].toLocaleString()+' trees'}${itLeft>0||A.holes>0?' · generating… ('+(itLeft+(A.holes||0))+' left)':''}`;
 clearTimeout(hashAt);hashAt=setTimeout(()=>{const fe=WORLD?fileEye():view;history.replaceState(null,'',`${location.pathname}${location.search}#${o.hash||''}${fe.x.toFixed(1)},${fe.y.toFixed(1)},${view.s.toFixed(4)}`);},250);}
const redraw=()=>{ver++;dirty=true;};for(const el of Object.values(ui))el.addEventListener('input',redraw);addEventListener('resize',redraw);
// A drag or a two-finger slide moves the map: screen pixels back to finest radii, through the turned frame.
const move=(dx,dy)=>{const xr=dx/(R*view.s),yr=-dy/(R*view.s*SE);view.x-=xr*CT+yr*ST;view.y-=-xr*ST+yr*CT;lastMove=performance.now();dirty=true;};
// One finger or the mouse drags; two fingers pinch (zoom about the point between them, and slide with it); a double tap or double
// click zooms in two times about the place touched and brings it to the middle (the author, 17 Nov 2026, from his phone: "Two finger
// zoom is not working ... double tap to zoom and center, we should implement it everywhere").
let drag=null; /* true while a finger or the button is down: the frame loop holds the picture steady meanwhile */
const zoomAt=(f,cx,cy)=>{const ox=cx-innerWidth/2,oy=cy-innerHeight/2;move(-ox,-oy);view.s=Math.max(SMIN,Math.min(18,view.s*f));move(ox,oy);};
{const pts=new Map();let pd=0,pm=null,tap=null,lastTap=null,anim=0,touchAt=-1e9;const echo=e=>{if(e.pointerType!=='mouse'){touchAt=performance.now();return false;}return performance.now()-touchAt<700;}; /* a mouse event that only echoes a touch is ignored */
 const two=()=>{const p=[...pts.values()];return [Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2]];};
 const zoomIn=(x0,y0)=>{cancelAnimationFrame(anim);const start=performance.now(),dur=260;let done=0,px=x0,py=y0;const step=t=>{const e=Math.min(1,(t-start)/dur),k=e*e*(3-2*e),nx=x0+(innerWidth/2-x0)*k,ny=y0+(innerHeight/2-y0)*k;move(nx-px,ny-py);px=nx;py=ny;zoomAt(Math.pow(2,k-done),px,py);done=k;if(e<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);};
 canvas.addEventListener('pointerdown',e=>{if(echo(e))return;cancelAnimationFrame(anim);pts.set(e.pointerId,[e.clientX,e.clientY]);try{canvas.setPointerCapture(e.pointerId);}catch{}drag=true;tap=pts.size===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null;if(pts.size===2)[pd,pm]=two();});
 canvas.addEventListener('pointermove',e=>{const was=pts.get(e.pointerId);if(!was)return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)move(e.clientX-was[0],e.clientY-was[1]);else if(pts.size===2){const [d,m]=two();if(pd>0&&pm){move(m[0]-pm[0],m[1]-pm[1]);zoomAt(d/pd,m[0],m[1]);}pd=d;pm=m;}});
 const up=e=>{if(!pts.delete(e.pointerId))return;pd=0;pm=null;if(!pts.size)drag=null;const now=performance.now();if(e.type==='pointerup'&&tap&&!pts.size&&now-tap.t<300&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<10){if(lastTap&&now-lastTap.t<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<36){lastTap=null;zoomIn(e.clientX,e.clientY);}else lastTap={x:e.clientX,y:e.clientY,t:now};}else if(!pts.size)lastTap=null;tap=null;};
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);}
canvas.addEventListener('wheel',e=>{e.preventDefault();const notch=e.deltaMode!==0||(e.deltaX===0&&Number.isInteger(e.deltaY)&&Math.abs(e.deltaY)>=50&&Math.abs(e.deltaY)%10===0);if(!e.ctrlKey&&!e.metaKey&&!notch){move(-e.deltaX,-e.deltaY);return;}
 const f=Math.exp(-e.deltaY*(e.ctrlKey||e.metaKey?.012:.0018)),ox=e.clientX-innerWidth/2,oy=e.clientY-innerHeight/2;move(-ox,-oy);view.s=Math.max(SMIN,Math.min(18,view.s*f));move(ox,oy);},{passive:false});
// Where north is on the screen at the middle of the view (the world's four pieces each have their own), from the
// table made by scripts/build-north-field.py; the nearest block that has one, a few blocks around.
const northEl=$('north'),northArrow=$('northArrow');
function showNorth(){const fe=WORLD?fileEye():{x:view.x,y:view.y,id:-1},d=northRaw(fe.x,fe.y);if(d<0){northEl.style.display='none';return;}northEl.style.display='block';northArrow.setAttribute('transform',`rotate(${offUp(d+(WORLD?60*(XF[fe.id].k+TURN):0)).toFixed(1)})`);}
// ---- Changing the layout in place. Nothing is reloaded: the grid, towns and rivers are laid out again, what was worked
// out from them is forgotten, and the ground is painted again where it changed. The picture on the screen stays until
// its replacement is ready (a change of turn keeps the old picture where it stood and fades to the new one).
let swapNow=false;
// Where each piece's middle is about the view (ground units, turned to the screen's axes, up positive) and which way it faces.
const posed=()=>ORDER.map(id=>{const f=XF[id],[x,y]=ptTo(...XY(f.hq,f.hr),f),dx=x-view.x,dy=y-view.y;return [dx*CT-dy*ST,dx*ST+dy*CT,2*(f.k+TURN)+HALF];});
let anim=null,WV=null;const ANIM=420;
function relay(net,turn){const fe=fileEye(),turned=turn!==2*TURN+HALF,was=posed(),rot0=[CT,ST],hadPic=pics[0].w;if(hadPic)pics[0].frozen=fracOf(pics[0]);NET=net;TURN=turn>>1;setYaw(turn&1);layOut();const v=ptTo(fe.x,fe.y,XF[fe.id]);view.x=v[0];view.y=v[1];
 // Each piece's move from the old layout to the new: its turn, and the point of the ground that stays where it is (a slide has none).
 if(hadPic){const now=posed(),Qo=[],Qa=[],Qv=[];for(let i=0;i<4;i++){const o=was[i],n=now[i];let a=(((n[2]-o[2])%12)+12)%12;if(a>6)a-=12;a*=Math.PI/6;Qo.push(o[0],o[1]);Qa.push(a);if(Math.abs(a)>.01){const c=Math.cos(a),sn=Math.sin(a),bx=n[0]-(c*o[0]-sn*o[1]),by=n[1]-(sn*o[0]+c*o[1]),det=2*(1-c);Qv.push(((1-c)*bx-sn*by)/det,(sn*bx+(1-c)*by)/det);}else Qv.push(n[0]-o[0],n[1]-o[1]);}
  anim={t0:null,rot:rot0,Qo,Qa,Qv,view0:[view.x,view.y],pic:pics[0],last:0};}

 HF=new Float32Array(heights);HFf=new Float32Array(heights.length);REALN=realNet();REALTO=new Map(REALR.map(e=>[e[0]+','+e[1],e[2]]));itMarks=null;itReady=false;itQueue=[];itJob=null;BAKED=BAKEDT?BAKEDT[2*TURN+HALF]:BAKED;
 for(const m of [typeof decoMemo!=='undefined'&&decoMemo,typeof treeMemo!=='undefined'&&treeMemo,typeof shadeMemo!=='undefined'&&shadeMemo,typeof seaMemo!=='undefined'&&seaMemo,typeof nets!=='undefined'&&nets,typeof rockThings!=='undefined'&&rockThings])if(m)m.clear();recarve();swapNow=true;if(WV)WV.reset();redraw();}
// Which arrangement and which turn the view asks for. The pieces: the best arrangement about the eye (the rule keeps the
// piece under the eye where it is, so nothing near moves). The turn: when the view has come to rest where north is
// more than 25 degrees off up on the ground (one of the twelve turns covers 15 either side; 10 more so a border is not crossed back
// and forth). Not on Antarctica (south of 58 S) nor in the high Arctic (north of 70 N), where north swings round at every step: there the turn stays as it was.
// Italy's detailed map: no pieces to move, only the view's twelfth of a turn (0 or 1), by the same north rule, and only
// when the second set of saved tiles is there. The first time, the nearer of the two is taken outright.
let italyFirst=true;
function turnItaly(h){const hadPic=pics[0].w,rot0=[CT,ST],a=(h-HALF)*Math.PI/6;if(hadPic)pics[0].frozen=fracOf(pics[0]);setYaw(h);itMarks=null;itReady=false;itQueue=[];itJob=null;BAKED=BAKEDI?BAKEDI[HALF]:BAKED;planMemo.clear();
 for(const m of [typeof decoMemo!=='undefined'&&decoMemo,typeof treeMemo!=='undefined'&&treeMemo,typeof shadeMemo!=='undefined'&&shadeMemo,typeof seaMemo!=='undefined'&&seaMemo])if(m)m.clear();
 if(WV)WV.reset();if(hadPic)anim={t0:null,rot:rot0,Qo:[0,0,0,0,0,0,0,0],Qa:[a,0,0,0],Qv:[0,0,0,0,0,0,0,0],view0:[view.x,view.y],pic:pics[0],last:0};swapNow=true;redraw();}
function checkItaly(){if(WORLD||HOLD||!BAKEDI||!BAKEDI[1]||!TURNS0)return;{const A0=pics[0],dt=anim?(anim.t0===null?0:performance.now()-anim.t0):1e9;if(dt<ANIM+150||(dt<3000&&(A0.key===''||A0.holes>0||A0.unready>0)))return;}
 if(drag||performance.now()-lastMove<600)return;const d=northRaw(view.x,view.y);if(d<0)return;const o=[Math.abs(groundOff(d,0)),Math.abs(groundOff(d,1))],best=o[1]<o[0]?1:0;if(best!==HALF&&(italyFirst||o[HALF]>25))turnItaly(best);italyFirst=false;}
// The arrangement to show, chosen as PCS.choose does but as if the eye were half as far again from the middle of the piece it
// is over (the author, 17 Nov 2026: the pieces "should have tilted long before the center of the screen reaches the blue
// part"). The piece under the eye still stays where it is. Before, the pieces only came round once the eye was past the edge.
// It goes by where the eye is, not by time, and the present arrangement is kept unless another is better by KEEP (the author:
// "once it goes one way it takes more distance to move back"): the old allowance was .2. With LEAD 1.7 and KEEP 1.5, at 3% zoom on a phone, it flips 120 to 300 px out and needs 180 to 240 px back to flip again.
const LEAD=1.7,KEEP=1.5,leadNet=(cur,x,y)=>{const an=PCS.pieceAt(cur,x,y);if(!an)return PCS.choose(cur,x,y);const [cx,cy]=PCS.centre(an),lx=cx+(x-cx)*LEAD,ly=cy+(y-cy)*LEAD,dist=p=>{const [px,py]=PCS.centre(p);return Math.hypot(px-lx,py-ly)/(PCS.CELL*PCS.S3);},cost=n=>n.reduce((a,p)=>a+dist(p)**2,0);let best=cur,bc=cost(cur)-KEEP;for(const n of PCS.netsWith(an)){const c=cost(n);if(c<bc-1e-9){best=n;bc=c;}}return best;};
function checkLayout(){if(!WORLD||HOLD)return;
 // One change at a time: the next waits until the last one's move is over and its picture is whole (three seconds at most; 1.2 in the splat world).
 {const A0=pics[0],dt=anim?(anim.t0===null?0:performance.now()-anim.t0):1e9;if(dt<ANIM+150||(dt<(SPLAT?1200:3000)&&(A0.key===''||A0.holes>0||A0.unready>0)))return;} /* (splat: 1.2 s, not three: every turn's small picture is already here, so the new arrangement shows whole at once, and on a phone the three seconds let the eye run off the map before the next change) */const fe=fileEye(),f=XF[fe.id],[ex,ey]=rotXY(view.x,view.y,(6-TURN)%6),seen=(dx,dy)=>{const xr=dx/(R*view.s),yr=-dy/(R*view.s*SE),[q,r]=hexR(view.x+xr*CT+yr*ST,view.y-xr*ST+yr*CT),i=q-G.q0,j=r-G.r0;return i>=0&&j>=0&&i<G.w&&j<G.h&&kinds[j*G.w+i]!==255;};
 // The pieces stay as they are while they fill the window and a quarter more all round (so the saved tiles of the
 // home arrangement serve as long as they can); when the map's edge comes into reach the best arrangement is taken.
 // Nothing is rearranged or turned while the hand is on the map: a change in mid-drag cannot be followed.
 if(drag||performance.now()-lastMove<350)return;
 let whole=true;for(const fx of [-1,0,1])for(const fy of [-1,0,1])if(!seen(fx*innerWidth*.62,fy*innerHeight*.62))whole=false;
 const net=whole?NET:leadNet(NET,ex*343/BIG,ey*343/BIG);let turn=2*TURN+HALF;
 if(TURNS&&!drag&&performance.now()-lastMove>600){const d=northRaw(fe.x,fe.y),la=latRaw(fe.x,fe.y);if(d>=0&&!(la!==null&&(la<-58||la>70))&&Math.abs(groundOff(d+60*(f.k+TURN)))>25){const bt=bestTurn(fe.x,fe.y,f.k);if(bt>=0)turn=bt;}}
 if(net!==NET||turn!==2*TURN+HALF)relay(net,turn);}
if(WORLD&&!HOLD)setInterval(checkLayout,300);else if(!WORLD&&!HOLD)setInterval(checkItaly,300);
let SMIN=WORLD?.043:.008,SFIT=0;const WREACH=BIG*1.0; /* how far a piece reaches from its middle, in lattice units, for fitting the whole world in the window */ // the world is not shown further out than this (grid level 4.26): beyond it, it stops being recognisable
// In the world the painted hill shadows follow the relief setting, so the ground is painted again when it is changed (the setting is kept, the page reloads).
if(WORLD&&!ui.relief.fixed)ui.relief.addEventListener('change',()=>setTimeout(()=>location.reload(),50));
// The view from the address: with a turn it is in that turn's frame; without one it is in the unturned frame and is carried round.
if(WORLD&&SPLAT){ // the splat world opens on the whole world (the author, 17 Nov 2026: "it should open default on a world view not Italy"): the middle of the four pieces, as small as shows them all
 let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const k of ORDER){const f=XF[k],[x,y]=ptTo(...XY(f.hq,f.hr),f);a=Math.min(a,x-WREACH*.56);b=Math.max(b,x+WREACH*.56);c=Math.min(c,y-WREACH*.87);d=Math.max(d,y+WREACH*.87);}
 view.x=(a+b)/2;view.y=(c+d)/2;SFIT=Math.max(.004,Math.min(innerWidth/((b-a)*R),innerHeight/((d-c)*R*SE))*.96); /* not below 2%: smaller than that the picture breaks up (seen at 1% on a phone held upright, where the whole world would be a thumbnail anyway); a phone then opens on the middle of the world at 2% */SMIN=Math.min(SMIN,SFIT);view.s=SFIT;} // (the floor is set whether or not the address carries a view: with one, the fit was skipped and a phone could not zoom out past 4.3%, the author found on 17 Nov 2026)
if(WORLD&&SPLAT&&!hsOk){ // and it opens already turned the way that view will want (done further down, once everything the turn touches exists)
 }
else if(WORLD){const v=ptTo(start0[0],start0[1],XF[pieceOfFile(start0[0],start0[1])]);view.x=v[0];view.y=v[1];view.s=hsOk?Math.max(SMIN,hs[2]):.3;}
else if(hsOk){view.x=hs[0];view.y=hs[1];view.s=Math.max(SMIN,hs[2]);}
// The settings and the view as one line of text, for pasting back to whoever is tuning this.
const settings=()=>Object.fromEntries([...Object.entries(ui).map(([k,el])=>[k,el.type==='checkbox'?el.checked:isNaN(+el.value)?el.value:+el.value]),['view',[+view.x.toFixed(1),+view.y.toFixed(1),+view.s.toFixed(4)]]]);
$('copy').addEventListener('click',async()=>{const text=JSON.stringify(settings());try{await navigator.clipboard.writeText(text);$('copied').textContent='copied';}catch{prompt('Settings',text);}setTimeout(()=>{$('copied').textContent='';},1500);});
// The ground is carved again whenever the setting changes, and everything worked out from the old heights is dropped.
const recarve=()=>{carve(+ui.carve.value);levelGrids.clear();memo.clear();memoB.clear();QK.fill(-99);fineChunks.clear();rockMemo.clear();};for(const id of ['carve','carve2','carverounds','floors','ridges','mountain','scene','italy'])ui[id].addEventListener('input',()=>{recarve();redraw();});
// Settings are kept in this browser between visits (not the view: that is in the address). Paste takes the line that
// Copy gives; Reset goes back to the page's own values and forgets the saved ones.
const NAPLES=/[?&]naples/.test(SEARCH),ITALY=/[?&]italy/.test(SEARCH),STORE=(o.store||'')+(NAPLES?'italy-page-naples-1':WORLD?'world-page-1':'italy-page-2'),said=m=>{$('copied').textContent=m;setTimeout(()=>{$('copied').textContent='';},1500);};
const put=o=>{for(const [k,v] of Object.entries(o||{})){const el=ui[k];if(!el)continue;if(el.fixed){el.checked=v===true||v==='true';el.value=String(v);}else if(el.type==='checkbox')el.checked=v===true||v==='true';else el.value=String(v);}recarve();if(o&&Array.isArray(o.view)&&o.view.length>=3&&o.view.every(Number.isFinite))Object.assign(view,{x:o.view[0],y:o.view[1],s:o.view[2]});redraw();};
// The page's own values: the author's settings of 14 November 2026 (what Reset returns to).
put({relief:1,grid:.45,steep:.58,tones:1,trees:true,dens:.1,shadow:1,pixel:1,grow:1,steps:3,hex:64,wide:true,gridfade:false,ridge:.5,hour:8.5,decosize:4,gridup:0,shore:false,flat:true,house:'match',houseshare:.12,growsteps:1,dither:0,carve:2,carve2:2,meshfine:2,carverounds:3,floors:1,floorcolour:.8,ridges:0,patches:.6,realrivers:true,dirtpaths:true,mountain:true,nodeco:false,plain:false,net:-1,rivercut:0,smooth:3,scene:false,scnshadow:1.9,italy:false,rivers:true,roads:true,towns:true,towncut:4,roadfine:false,roadskip:true,ground:0,rock:true,rockthings:false,gridlite:.6});
// The settings and the view the Naples scene was made for. Opening the page with ?naples goes straight there, and
// keeps what is changed there apart from the page's usual saved settings.
const goNaples=()=>put({italy:false,grow:2,scnshadow:1.9,scene:true,relief:.5,carve:2,carve2:0,carverounds:3,mountain:true,hour:14,steps:4,pixel:1,hex:64,grid:.3,gridlite:.3,ridge:0,shadow:1,tones:1,dither:0,flat:true,plain:false,nodeco:false,net:-1,ground:0,view:SCN?SCN.VIEW:undefined});
const own=settings(),keep=()=>{try{const o=settings();delete o.view;for(const k of Object.keys(o))if(ui[k]&&ui[k].fixed)delete o[k];localStorage.setItem(STORE,JSON.stringify(o));}catch{}};
// This page is the scenes only: the settings they were made for, Italy from data unless the Naples scene is asked for.
{const hv=[view.x,view.y,view.s],had=hsOk;goNaples();if(!NAPLES)put({scene:false,italy:true,grow:1,hour:12.75,gridlite:.8});if(had||WORLD)Object.assign(view,{x:hv[0],y:hv[1],s:hv[2]});}
const own2=settings();
try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(saved){delete saved.view;
 // Only the controls on the page are taken from what was saved: the fixed settings keep the page's own values. (They used to
 // be saved as the words "true" and "false" and read back as switched on, which turned 'fade the grid' on after a reload.)
 for(const k of Object.keys(saved))if(!ui[k]||ui[k].fixed)delete saved[k];put(saved);}}catch{}
for(const el of Object.values(ui))el.addEventListener('input',keep);
$('paste').addEventListener('click',async()=>{let text='';try{text=await navigator.clipboard.readText();}catch{}if(!text||text.trim()[0]!=='{')text=prompt('Paste the settings line here','')||'';try{put(JSON.parse(text));keep();said('pasted');}catch{said('not a settings line');}});
$('reset').addEventListener('click',()=>{const o={...own2};delete o.view;put(o);try{localStorage.removeItem(STORE);}catch{}said('reset');});
// The smallest far tiles of every turn (scales 8 and 9: a few small files each) are fetched in the background a few seconds
// after the start, so that when the pieces come round or the map turns, the new arrangement's stand-in is already in the
// browser's own store. (The author, 17 Nov 2026: "Start preloading them".)
if(WORLD&&SPLAT&&BAKEDT)setTimeout(async()=>{const order=[];for(const h of [HALF,1-HALF])for(let i=0;i<6;i++)order.push(2*i+h);for(const kp of [9,8])for(const t of order){const ix=BAKEDT[t]&&BAKEDT[t][kp];if(!ix)continue;for(const key of Object.keys(ix))if(ix[key]===1){const [a,b]=key.split(',');await fetch(IMG(`${setDir(t).replace('splat-world','splat-far')}${kp}/${a}_${b}.webp`)).then(r=>r.blob()).catch(()=>{});}}},3500);
// The splat world opens already turned the way its opening view wants. (Before, it opened in Rome's turn, drew that, and
// turned a moment later: the first picture and its tiles were fetched twice.)
if(WORLD&&SPLAT&&!hsOk&&TURNS&&FORCED===undefined){const fe=fileEye(),bt=bestTurn(fe.x,fe.y,XF[fe.id].k);if(bt>=0&&bt!==2*TURN+HALF)relay(NET,bt);}
window.ground3d={paintTile:(k,ti,tj)=>{if(!itReady){IT.setup({kindAt,hexAt,heightAt,rnd,towns:PLACES.towns,rivers:REALR,paths:DPATHS,zc:ZC,world:WORLD,relief:+ui.relief.value});itReady=true;}return IT.tile(k,ti,tj);},tileBox:k=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [q,r] of [[G.q0,G.r0],[G.q0+G.w,G.r0],[G.q0,G.r0+G.h],[G.q0+G.w,G.r0+G.h]]){const [i,j]=IT.toPx(k,1.5*q,S3*(r+q/2));a=Math.min(a,i);b=Math.max(b,i);c=Math.min(c,j);d=Math.max(d,j);}return [Math.floor(a/512)-1,Math.floor(b/512)+1,Math.floor(c/512)-1,Math.floor(d/512)+1];},thingsOfWith:thingsOf,marks:()=>marksOf(),draws:()=>nDraw,view,redraw,ui,settings,sheet,picture:()=>pics[0],kindAt,hexAt,heightAt,towns:()=>PLACES.towns,/* a place of the present layout, in the file's own frame (the same whatever the arrangement and turn) */toFile:(x,y)=>{if(!WORLD)return [x,y];const [q,r]=hexR(x,y),a=q-G.q0,b=r-G.r0,n0=a<0||b<0||a>=G.w||b>=G.h?-1:SRC[b*G.w+a];return n0<0?null:ptFrom(x,y,XF[ORDER[P0[n0]]]);},coastAt:(x,y)=>coastAt(x,y),/* the sea's colour at a place: its own kind's and its neighbours', the nearer the more (for tiles drawn outside the page) */seaPal:()=>ZC.slice(10,20),seaAt:(x,y)=>{const [q,r]=hexR(x,y),c=[0,0,0];let n=0;for(let dq=-3;dq<=3;dq++)for(let dr=Math.max(-3,-dq-3);dr<=Math.min(3,-dq+3);dr++){const hq=q+dq,hr=r+dr,kd=kindAt(hq,hr);if(kd<16||kd===255)continue;const cx=1.5*hq-x,cy=S3*(hr+hq/2)-y;let w=Math.max(0,1-(cx*cx+cy*cy)/20);w*=w;const z=ZC[rowOf(kd)];if(!z)continue;c[0]+=z[0]*w;c[1]+=z[1]*w;c[2]+=z[2]*w;n+=w;}return n?[c[0]/n,c[1]/n,c[2]/n]:null;},italy:()=>({tiles:itTiles.size,left:itLeft,ms:[...itTiles.values()].filter(e=>e.ms).map(e=>e.ms)})};view.s=Math.max(SMIN,view.s);requestAnimationFrame(frame);
// ---- Waves (diorama-waves.mjs): what that module needs of the map. The shore as the shader works it out, here in
// the page; the way the water runs at a place (the current's bearing from currents-world.json where one passes and
// currents are on, else the prevailing wind of the latitude: trades, westerlies, polar easterlies), as a direction on
// the ground of the present layout; and the ground under a screen pixel and back.
function coastAt(x,y){const [q,r]=hexR(x,y);let num=0,den=0;for(const o of [[0,0],...N6]){const hq=q+o[0],hr=r+o[1],a=hq-G.q0,b=hr-G.r0;if(a<0||b<0||a>=G.w||b>=G.h)continue;const kd=kinds[b*G.w+a];if(kd===255)continue;const cx=1.5*hq-x,cy=S3*(hr+hq/2)-y;let w=Math.max(0,1-(cx*cx+cy*cy)/4);w*=w;num+=w*(kd<16?1:0);den+=w;}return den>0?num/den:-1;}
// How far the nearest land is from a place at sea and which way it lies: from the shore's own measure close in, and
// further out from a count of hexagon steps to land made once for each layout (up to 40 steps; null beyond).
let LD=null,LDof=null;const landDist=()=>{if(LDof===kinds&&LD)return LD;LDof=kinds;const W=G.w,H=G.h,d=new Uint8Array(W*H).fill(255);let cur=[];const NBI=N6.map(([a,b])=>b*W+a);
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const n=j*W+i;if(kinds[n]<16){d[n]=0;continue;}if(kinds[n]===255)continue;for(const o of NBI)if(kinds[n+o]<16){d[n]=1;cur.push(n);break;}}
 for(let step=2;step<=40&&cur.length;step++){const nx=[];for(const n of cur)for(const o of NBI){const m=n+o;if(m<0||m>=d.length||d[m]!==255||kinds[m]===255)continue;d[m]=step;nx.push(m);}cur=nx;}LD=d;return d;};
const shoreAt=(x,y)=>{const [q,r]=hexR(x,y),a=q-G.q0,b=r-G.r0;if(a<1||b<1||a>=G.w-1||b>=G.h-1)return null;const d=landDist(),n=b*G.w+a,D=d[n];if(D===255)return null;const f=coastAt(x,y);
 if(f>.02){const e=.4,gx=coastAt(x+e,y)-coastAt(x-e,y),gy=coastAt(x,y+e)-coastAt(x,y-e),m=Math.hypot(gx,gy);if(m>1e-4)return [Math.max(0,.5-f)/Math.max(.06,m/(2*e)),gx/m,gy/m];}
 let ux=0,uy=0;for(let j=0;j<12;j++){const an=j*Math.PI/6,cx=Math.cos(an),cy=Math.sin(an),[hq,hr]=hexR(x+cx*3,y+cy*3),i2=hq-G.q0,j2=hr-G.r0;if(i2<0||j2<0||i2>=G.w||j2>=G.h)continue;const v=d[j2*G.w+i2];if(v===255)continue;const w=D-v;ux+=w*cx;uy+=w*cy;}const m=Math.hypot(ux,uy);return m>1e-6?[Math.max(.5,(D-.4)*1.6),ux/m,uy/m]:null;};
const CURR=WORLD?await fetch(base+'currents-world.json').then(r=>r.ok?r.json():null).catch(()=>null):null;
const flowAt=(x,y,cur)=>{let fx=x,fy=y,kk=0;if(WORLD){const [q,r]=hexR(x,y),a=q-G.q0,b=r-G.r0,n0=a<0||b<0||a>=G.w||b>=G.h?-1:SRC[b*G.w+a];if(n0<0)return [1,0,0];const f=XF[ORDER[P0[n0]]];[fx,fy]=ptFrom(x,y,f);kk=f.k+TURN;}
 const nd=northRaw(fx,fy);if(nd<0)return [1,0,0];let bearing=-1,st=.3;
 if(cur&&CURR&&NORTH){const q=fx/1.5,r=fy/S3-q/2,ci=Math.floor((q-NORTH.q0)/NORTH.cell),cj=Math.floor((r-NORTH.r0)/NORTH.cell);if(ci>=0&&cj>=0&&ci<NORTH.w&&cj<NORTH.h){const i=cj*NORTH.w+ci;if(CURR.bearing[i]>=0){bearing=CURR.bearing[i];st=.4+.6*CURR.strength[i];}}}
 if(bearing<0){const la=latRaw(fx,fy)??0,al=Math.abs(la);bearing=al<30?(la>=0?250:290):al<60?(la>=0?80:100):270;}
 const an=(nd-bearing+60*kk)*Math.PI/180;return [Math.cos(an),Math.sin(an),st];};
{const elW=document.getElementById(PRE+'waves'),elC=document.getElementById(PRE+'currents');
 WV=await import('./diorama-waves.mjs?v=15').then(m=>m.start({after:canvas,
  toScreen:(x,y)=>{const dx=x-view.x,dy=y-view.y;return [innerWidth/2+(dx*CT-dy*ST)*R*view.s,innerHeight/2-(dx*ST+dy*CT)*R*view.s*SE];},
  toGround:(sx,sy)=>{const xr=(sx-innerWidth/2)/(R*view.s),yr=-(sy-innerHeight/2)/(R*view.s*SE);return [view.x+xr*CT+yr*ST,view.y-xr*ST+yr*CT];},
  vec:(ux,uy)=>[ux*CT-uy*ST,-(ux*ST+uy*CT)*SE],gpp:()=>1/(R*view.s),pix:()=>pics[0].w?pics[0].mag*view.s:1,
  sea:(x,y)=>{const kd=kindAt(...hexR(x,y));return kd>=16&&kd<32?kd:-1;},redraw:()=>{dirty=true;},rocks:()=>itOn()?rocksNear():[],coast:coastAt,shore:shoreAt,flow:flowAt,where:(x,y)=>{const [q,r]=hexR(x,y),kd=kindAt(q,r);let fx=x,fy=y;if(WORLD){const a=q-G.q0,b=r-G.r0,n0=a<0||b<0||a>=G.w||b>=G.h?-1:SRC[b*G.w+a];if(n0<0)return [kd,0];[fx,fy]=ptFrom(x,y,XF[ORDER[P0[n0]]]);}return [kd,latRaw(fx,fy)??0];},on:()=>!SPLAT&&(!elW||elW.checked),currents:()=>!elC||elC.checked,
  hidden:()=>!itOn()||(!!anim&&(anim.t0===null||performance.now()-anim.t0<ANIM))})).catch(e=>{console.error(e);return null;});}
return Object.assign(window.ground3d,{zoomBy:f=>{view.s=Math.max(SMIN,Math.min(18,view.s*f));redraw();},canvas,labels,world:WORLD,waves:()=>WV&&WV.count(),styleHere:()=>{const o={};for(let i=0;i<40;i++){const x=view.x+(i%8-4)*.6,y=view.y+((i>>3)-2)*.6,st=styleAt(x,y);o[st]=(o[st]||0)+1;}return [o,homes().filter(h=>Math.hypot(h[1]-view.x,h[2]-view.y)<h[3]).map(h=>[h[0],Math.round(Math.hypot(h[1]-view.x,h[2]-view.y)),h[3]])];},rocksInfo:()=>[rocksNear().length,marksOf().filter(m=>m.lh).length,seenMarks().filter(m=>m.lh).length],wavesSoon:()=>WV&&WV.soon(),busy:()=>itLeft>0||pics[0].unready>0||pics[0].holes>0||(!!anim&&anim.t0===null),styleAt:(x,y)=>WORLD?[styleAt(x,y),homes().length,Object.keys(sty[4]||{}).filter(k=>k.startsWith('hut')).length]:null,turnInfo:()=>{if(!WORLD)return null;const fe=fileEye(),d=northRaw(fe.x,fe.y),k=XF[fe.id].k;return {turn:2*TURN+HALF,piece:fe.id,north:d,groundOff:d<0?null:groundOff(d+60*(k+TURN)),lat:latRaw(fe.x,fe.y),net:NET.map(p=>p.id+':'+p.Q+','+p.S+','+p.r).join(' ')};},fileEye,relay:(t)=>relay(NET,t),checkLayout,dbg:()=>({oldN,nowN,swapNow,pics:pics.map(p=>({w:p.w,n:p.n,key:p.key,frozen:p.frozen,unready:p.unready,holes:p.holes,frac:p.frac}))})});
}
