// All of Italy painted the way the hand-made Naples scene is (diorama-scene-naples.mjs), but from data instead of
// hand-written lists, and in tiles made as the view needs them. The author, November 2026: "lets experiment the
// whole italian peninsula", after asking whether every town would cost "a gigabyte and four hours". Here nothing is
// stored: a tile of ground is painted when it comes into view.
//
// What comes from data: the land and its heights (the page's own), the towns and how many people live in each
// (places-italy.json: more people, more houses), the rivers and how much land each drains (HydroRIVERS on the finest
// hexagons: more land, wider river), the made-up easy paths between the larger towns, and the lifezone of each
// hexagon (darker, greener zones grow more wood). Everything else is the Naples painter's recipes, unchanged:
// meadow, fields in parcels, copses, plant groups, wayside planting, villages in leaning rows, farmsteads with their
// own paths, beaches, cast shadows. Not here yet: the root-like ridges (mountains are the data's own slabs with rock
// faces, the "ledge" style), landmarks, boats.
//
// Tiles. The painting lives in the view's own axes, as in Naples: at scale k one texel is 1/(64/2^k) of a finest
// radius across. A tile is T x T texels at whole multiples of T, so a place's texel never depends on which tile is
// asked for. Each tile is painted with a margin around it and every random choice is made from the texel's own
// place in the world (never from its place in the tile), so neighbouring tiles agree along their seam. Villages and
// links between towns are worked out once for the world, not per tile.
//
// Scales. k = 0 is the Naples scene's size (shown when a finest hexagon is 128 or 256 pixels wide). Each scale
// further out halves the ground, keeps the sprites' size, and keeps fewer things: only larger towns (and fewer
// houses each) and only larger rivers. That is the "one step adds more art" half of the zoom.
import {C,ART,HK,bump as vesuvius} from './diorama-scene-naples.mjs?v=23';
const S3=Math.sqrt(3),EL=35.264389682754654*Math.PI/180,SE=Math.sin(EL),TURN=-240*Math.PI/180;let CT=Math.cos(TURN),ST=Math.sin(TURN);
// The view a twelfth of a turn on (the world map's six in-between turns): the same camera, the ground turned 30 degrees under it.
export const setYaw=half=>{const a=TURN+(half?Math.PI/6:0);CT=Math.cos(a);ST=Math.sin(a);};
export const T=512,MG=48;
const pxu=k=>64/2**k;
export const scaleOf=n=>Math.max(0,Math.min(5,n+1));
export const toPx=(k,x,y)=>{const u=pxu(k);return [(x*CT-y*ST)*u,-(x*ST+y*CT)*u*SE];};      // lattice -> texel of scale k
export const toXY=(k,i,j)=>{const u=pxu(k),a=i/u,b=-j/(u*SE);return [a*CT+b*ST,-a*ST+b*CT];};  // and back
const H=(q,r)=>[1.5*q,S3*(r+q/2)],NB=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
// What is kept at each scale, and the fixed measures of the ground.
const RULES={popCut:k=>4000*3**k,houses:(pop,k)=>Math.max(1,Math.min(60,Math.round(Math.sqrt(pop/500)/1.5**k))),riverCut:k=>Math.min(20000,120*4**k),riverWide:(km2,cut)=>Math.max(1.3,1.5+Math.log2(km2/cut)*.8),
 link:k=>7*1.6**k,HI:.9,STEEP:2.4,ALP:5.2,SNOW:7.6},SHADOW={steps:26,rise:.085};
const VES={at:H(-1317.55,1680.75),base:2.8,crater:.42,bare:.7,wooded:2.3};
export const bump=vesuvius;
let E=null;const GRID=16,TG=new Map(),RV=new Map(),UP=new Map(),RG=new Map(),PG=new Map(),VC=new Map(),LK=new Map();
const rkey=(q,r)=>(q+32768)*65536+r+32768,gkey=(x,y)=>Math.floor(x/GRID)*4096+Math.floor(y/GRID);
// env: kindAt, hexAt, heightAt, rnd (the page's), towns [name,x,y,people,kind], rivers [q,r,to,km2], paths [[q,r]...],
// zc (each lifezone's mean colour, 0-1).
// ---- The coarse world (env.world): the same painter over the whole planet at level 9, where a hexagon is four times
// as far across. So fewer and larger things count (towns of 50,000 and rivers draining 8,000 km2 at the closest
// scale), heights are lower in the grid's own units, and the ground and its plants follow the lifezone:
//   0 polar 1 boreal scrub 2 boreal forest 3 steppe 4 temperate forest 5 temperate rain forest
//   6 warm desert 7 warm dry forest 8 warm moist forest 9 rain forest
const ITALY_RULES={...RULES},WORLD_RULES={popCut:k=>50000*3**k,houses:(pop,k)=>Math.max(1,Math.min(60,Math.round(Math.sqrt(pop/6000)/1.5**k))),riverCut:k=>Math.min(2e6,8000*4**k),link:k=>5*1.6**k,HI:.4,STEEP:1.1,ALP:2.3,SNOW:3.4};
// What each zone's ground is pulled towards, and how far: [red, green, blue, share]. (Zone 0 is snow; 4 is as painted.)
const ZTINT=[null,[150,150,110,.5],[70,104,92,.35],[206,186,118,.6],null,[44,112,84,.3],[228,184,124,.82],[196,184,96,.45],[40,134,70,.4],[24,124,84,.45]];
// The plant that stands in a zone where the temperate scene has `name`: by its size class. Null = nothing grows.
const BIG=/^(roundE|roundF|pineX)/,SMALL=/^(roundC|bush|olive|pineT|pineS|cyp)/;
function zonePlant(zn,name,u){if(zn===4||/^h[A-E]|^tower|^rock/.test(name))return name;if(name==='stack')return zn===3||zn===5||zn===7?name:null;const big=BIG.test(name),small=SMALL.test(name);
 switch(zn){case 0:return u<.04?'lichenRock':null;case 1:return small?(u<.5?'heather':'cushion'):u<.35?'birch':u<.6?'heather':null;case 2:return big?'spruceL':small?(u<.5?'spruceS':'heather'):u<.7?'spruceL':'spruceS';
  case 3:return small?(u<.5?'grassTuft':'sage'):u<.1?'roundB':u<.5?'sage':null;case 5:return big?(u<.6?'cedar':name):small?(u<.4?'fern':name):u<.3?'cedar':name;
  case 6:return small?(u<.25?'barrel':u<.45?'agave':null):u<.22?'saguaro':u<.36?'agave':null;case 7:return big?'acacia':small?(u<.5?'grassTuft':'acaciaS'):u<.6?'acaciaS':'acacia';
  case 8:return big?(u<.55?'giant':'palm'):small?(u<.3?'banana':u<.7?'jungle':'palmS'):u<.5?'jungle':u<.8?'palm':'palmS';case 9:return big?'giant':small?(u<.5?'banana':'jungle'):u<.25?'giant':'jungle';}return name;}
// How wide a shadow each lifezone plant throws, in texels (the low ones throw none).
const ZSHADE={spruceL:12,spruceS:7,birch:9,cedar:16,saguaro:6,acacia:16,acaciaS:9,palm:12,palmS:8,banana:7,giant:20,jungle:12};
// The smallest town that gets houses at a scale: the page names exactly those towns.
export const popCut=k=>RULES.popCut(k);
export function setup(env){for(const m of [TG,RV,UP,RG,PG,VC,LK])m.clear();E=env; // (set up again whenever the world is laid out anew: what was remembered of the old layout goes)
 Object.assign(RULES,env.world?WORLD_RULES:ITALY_RULES);const put=(m,k,v)=>{let a=m.get(k);if(!a)m.set(k,a=[]);a.push(v);};
 env.towns.forEach((t,i)=>{if(t[4]!=='PPLX'&&t[3]>0)put(TG,gkey(t[1],t[2]),i);});
 for(const h of env.rivers){RV.set(rkey(h[0],h[1]),h);const c=H(h[0],h[1]);put(RG,gkey(c[0],c[1]),h);}
 for(const h of env.rivers)if(h[2]<6){const d=NB[h[2]];put(UP,rkey(h[0]+d[0],h[1]+d[1]),h);}
 env.paths.forEach((p,pi)=>{const seen=new Set();for(const [q,r] of p){const c=H(q,r),g=gkey(c[0],c[1]);if(!seen.has(g)){seen.add(g);put(PG,g,pi);}}});
 // which lifezones grow more wood: the darker and greener their colour
 E.wood=env.zc.map(c=>c?Math.max(0,Math.min(1,(.52-(c[0]+c[1]+c[2])/3)*2.2+(c[1]-c[0])*2.5)):0);console.log('Italy: wood by lifezone '+E.wood.map(v=>v.toFixed(2)).join(' '));}
const near=(m,x0,y0,x1,y1)=>{const out=[];for(let a=Math.floor(x0/GRID);a<=Math.floor(x1/GRID);a++)for(let b=Math.floor(y0/GRID);b<=Math.floor(y1/GRID);b++){const l=m.get(a*4096+b);if(l)for(const v of l)out.push(v);}return out;};
const vn=(x,y,s)=>{const rnd=E.rnd,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (rnd(ix,iy,s)*(1-u)+rnd(ix+1,iy,s)*u)*(1-v)+(rnd(ix,iy+1,s)*(1-u)+rnd(ix+1,iy+1,s)*u)*v;},
 fbm=(x,y,s)=>vn(x,y,s)*.55+vn(x*2.1,y*2.1,s+3)*.3+vn(x*4.3,y*4.3,s+5)*.15;
// ---- rivers as the world has them: through a hexagon the water runs from the middle of the side it came in by to
// the middle of the side it leaves by, bending about the hexagon's centre.
const riverBits=(k,h)=>{const cut=RULES.riverCut(k);if(h[3]<cut)return [];const c=H(h[0],h[1]),d=h[2]<6?H(h[0]+NB[h[2]][0],h[1]+NB[h[2]][1]):null,ups=(UP.get(rkey(h[0],h[1]))||[]).filter(u=>u[3]>=cut),w=RULES.riverWide(h[3],cut),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],out=[];
 // A river that ends here (in the sea, a lake, or with nowhere to go) opens out: its last stretch widens to two and a
 // half times, so the mouth is a small delta whose banks run into the shore's own bands.
 const dk=h[2]<6?E.kindAt(h[0]+NB[h[2]][0],h[1]+NB[h[2]][1]):255,mouth=h[2]>=6||dk>=16,wEnd=mouth?w*2.5:w;
 const end=d?mid(c,d):null;if(!ups.length){if(end)out.push([c,mid(c,end),end,w*.6,wEnd]);return out;}
 for(const u of ups){const a=mid(H(u[0],u[1]),c);out.push([a,c,end||[c[0]*2-a[0],c[1]*2-a[1]],RULES.riverWide(u[3],cut),wEnd]);}return out;};
const riverNear=(k,x,y)=>{const [q,r]=E.hexAt(x,y),u=pxu(k);for(const dd of [[0,0],...NB]){const h=RV.get(rkey(q+dd[0],r+dd[1]));if(!h)continue;for(const [a,c,b,w0,w1] of riverBits(k,h))for(let t=0;t<=1;t+=.125){const s=1-t,px=s*s*a[0]+2*s*t*c[0]+t*t*b[0],py=s*s*a[1]+2*s*t*c[1]+t*t*b[1];if(Math.hypot(px-x,py-y)<(w1+7)/u)return true;}}return false;};
// ---- may a house stand here? Not in water, not on a river, not on steep ground, not on the volcano's bare cone.
const blocked=(k,i,j)=>{const {kindAt,hexAt,heightAt}=E,u=pxu(k);for(const [a,b] of [[0,0],[5,0],[-5,0],[0,3],[0,-3]])if(kindAt(...hexAt(...toXY(k,i+a,j+b)))>=16)return true;
 const hh=(a,b)=>heightAt(...toXY(k,i+a,j+b));if(Math.hypot((hh(3,0)-hh(-3,0))*u/6,(hh(0,-3)-hh(0,3))*u*SE/6)>RULES.STEEP)return true;const [x,y]=toXY(k,i,j);
 return Math.hypot(x-VES.at[0],y-VES.at[1])<VES.bare+.25||riverNear(k,x,y);};
// ---- which way houses face, like a flock (see the Naples scene): a slow drift over the country, the same at every scale
const turn=(k,i,j)=>{const u=pxu(k),t=vn(i/u/8,j/u/4.7,281)*2.6+vn(i/u/2.6,j/u/1.6,283)*.7;return t-Math.floor(t);},facing=(k,i,j,seed)=>Math.floor(turn(k,i,j)*4+(E.rnd(seed,7,285)-.5)*.8+4)%4,LEAN=[.25,.33,-.33,-.25],OR=['','1','2','3'],HOUSES=['hA','hA','hB','hB','hC','hD','hE'];
// ---- a town at scale k: where each of its houses stands (texels of that scale), its farmsteads, its size. Worked
// out once, whichever tile asks.
function village(k,vi){const key=k*20000+vi;let v=VC.get(key);if(v)return v;const rnd=E.rnd,t=E.towns[vi],[cx,cy]=toPx(k,t[1],t[2]),count=RULES.houses(t[3],k),churches=k?0:t[3]>=400000?3:t[3]>=30000?1:0,
  b=Math.max(9,Math.sqrt(count*185/(Math.PI*2.1))),a=b*2.1,lean=LEAN[Math.floor(turn(k,cx,cy)*4)]*.8,slots=[],houses=[],farms=[];
 for(let row=-Math.ceil(b/10);row<=Math.ceil(b/10);row++)for(let col=-Math.ceil(a/17)-1;col<=Math.ceil(a/17)+1;col++){const x=cx+(col+(row&1?.5:0))*17+(rnd(vi*31+col,row,203)-.5)*5,y0=cy+row*10+(rnd(vi*31+col,row,205)-.5)*3,e=Math.hypot((x-cx)/a,(y0-cy)/b)+(rnd(vi*31+col,row,207)-.5)*.5,y=y0+(x-cx)*lean;if(e<1.15&&!blocked(k,x,y))slots.push([e,x,y,col,row]);}
 slots.sort((s,u)=>s[0]-u[0]);slots.slice(0,count).forEach(([e,x,y,col,row],hi)=>{const u=rnd(vi*17+hi,col,211),church=hi<churches,tint=['','','q','y'][Math.floor(rnd(vi*13+hi,row,213)*4)],o=facing(k,x,y,vi*977+hi),base=church?'hC':count>20&&u<.3?'hD':HOUSES[Math.floor(u*7)];
  houses.push({x,y,kind:base+OR[o]+tint,base,o});if(church)houses.push({x:x+(o>1?-8:8),y:y-3,kind:'tower'+tint,base:'tower',o:0});});
 if(!k&&count>=4)for(let f=0;f<(count>=20?6:count>=8?3:2);f++){const ang=rnd(vi,f,261)*Math.PI*2,dist=(count>=20?120:55)+rnd(vi,f,263)*70,x=cx+Math.cos(ang)*dist,y=cy+Math.sin(ang)*dist*.6;if(blocked(k,x,y))continue;
  const two=rnd(vi,f,265)<.55,tint=['','q','y'][Math.floor(rnd(vi,f,267)*3)],o=facing(k,x,y,vi*991+f),got=[[x,y,['hB','hA','hE'][Math.floor(rnd(vi,f,269)*3)]]];if(two)got.push([x+15,y+15*LEAN[o],'hB']);
  for(const [hx,hy,kind] of got)houses.push({x:hx,y:hy,kind:kind+OR[o]+tint,base:kind,o,farm:1});farms.push([x,y+4,f]);}
 VC.set(key,v={vi,cx,cy,a,b,count,houses,farms,reach:Math.max(a*1.5,b*1.7,count>=20?200:140)});return v;}
// ---- every town is linked to the nearest larger town, if one is near enough: the country's small roads
function link(k,vi){const key=k*20000+vi;if(LK.has(key))return LK.get(key);const t=E.towns[vi],D=RULES.link(k),cut=RULES.popCut(k);let best=-1,bd=D;for(const o of near(TG,t[1]-D,t[2]-D,t[1]+D,t[2]+D)){const u=E.towns[o];if(o===vi||u[3]<cut||u[3]<t[3]||(u[3]===t[3]&&o>vi))continue;const d=Math.hypot(u[1]-t[1],u[2]-t[2]);if(d<bd){bd=d;best=o;}}LK.set(key,best);return best;}

// ---------------------------------------------------------------- one tile
// Returns null where there is no land, else {pixels (T x T RGBA: the colour, and in alpha 255 less 1 for ground that
// carries its own light, 2 for a thing's cast shadow, 4 for a hill's), things [{name, x, y, house, dk}], ms}.
// The painting is done in steps (a generator that hands back control every few rows), so a page can spread one tile
// over several frames; tile() does it in one go.
export function tile(k,ti,tj){const g=tileSteps(k,ti,tj);let r;do r=g.next();while(!r.done);return r.value;}
export function* tileSteps(k,ti,tj){const {kindAt,hexAt,heightAt,rnd}=E,t0=performance.now(),U=pxu(k),V=U*SE,MW=T+2*MG,MH=MW,I0=ti*T-MG,J0=tj*T-MG,I1=I0+MW,J1=J0+MH,N=MW*MH,
  IX=(i,j)=>(j-J0)*MW+i-I0,IN=(i,j)=>i>=I0&&j>=J0&&i<I1&&j<J1,core=(i,j)=>i>=I0+MG&&j>=J0+MG&&i<I1-MG&&j<J1-MG;
 const parcel=(i,j)=>{const gw=44,gh=26,gx=i/gw,gy=j/gh;let d1=9,d2=9,id=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ix=Math.floor(gx)+a,iy=Math.floor(gy)+b,d=Math.hypot(gx-(ix+.15+rnd(ix,iy,91)*.7),gy-(iy+.15+rnd(ix,iy,93)*.7));if(d<d1){d2=d1;d1=d;id=rnd(ix,iy,95);}else if(d<d2)d2=d;}return [id,d2-d1<.06];};
 const mat=new Uint8Array(N),aux=new Float32Array(N),land=new Uint8Array(N),zone=new Uint8Array(N);let any=0;
 const M={sea:0,meadow:1,light:2,scrub:3,canopy:4,dirt:5,track:6,water:7,bank:8,rock:9,sand:10,cone:11,crater:12,slope:13,field:14,pines:15,alp:16,snow:17,rsand:18,rwet:19},tintAt=(i,j)=>{const t=vn(i/70,j/40,81)+(vn(i/23,j/13,83)-.5)*.5;return t>.62?'w':t<.4?'d':'';};
 for(let j=J0;j<J1;j++)for(let i=I0;i<I1;i++){if(i===I0&&!(j&31))yield;const [x,y]=toXY(k,i+.5,j+.5),kd=kindAt(...hexAt(x,y)),n=IX(i,j);if(kd<16){land[n]=1;zone[n]=kd;any=1;
   // in the world, zones meet along a ragged line and not along the hexagons' own edges
   if(E.world){const kj=kindAt(...hexAt(x+(vn(i/9,j/6,611)-.5)*1.1,y+(vn(i/8,j/5,613)-.5)*1.1));if(kj<16)zone[n]=kj;}}}
 if(!any)return null;
 // the ground's height at every second texel, reaching up and left of the tile as far as a shadow can come from
 const HX0=I0-164,HY0=J0-84,HW=(MW+164)/2+1,HH=(MH+84)/2+1,hg=new Float32Array(HW*HH);for(let b=0;b<HH;b++)for(let a=0;a<HW;a++){if(!a&&!(b&15))yield;hg[b*HW+a]=heightAt(...toXY(k,HX0+a*2,HY0+b*2));}
 const hAt=(i,j)=>hg[Math.min(HH-1,Math.max(0,(j-HY0)>>1))*HW+Math.min(HW-1,Math.max(0,(i-HX0)>>1))];
 const [vx,vy]=toPx(k,...VES.at),wx0=toXY(k,I0,J0),wx1=toXY(k,I1,J0),wx2=toXY(k,I0,J1),wx3=toXY(k,I1,J1),bx0=Math.min(wx0[0],wx1[0],wx2[0],wx3[0]),bx1=Math.max(wx0[0],wx1[0],wx2[0],wx3[0]),by0=Math.min(wx0[1],wx1[1],wx2[1],wx3[1]),by1=Math.max(wx0[1],wx1[1],wx2[1],wx3[1]);
 // ---- the open country, woods, bare rock on steep ground, alpine ground and snow high up
 for(let j=J0;j<J1;j++)for(let i=I0;i<I1;i++){if(i===I0&&!(j&15))yield;const n=IX(i,j);if(!land[n])continue;const h=hAt(i,j),gx=(hAt(i+2,j)-hAt(i-2,j))*U/4,gy=(hAt(i,j-2)-hAt(i,j+2))*V/4,steep=Math.hypot(gx,gy);
   const a=fbm(i/150,j/88,11),b=fbm(i/110+40,j/64,23),c=fbm(i/46,j/27,37),wd=E.wood[zone[n]]||0;let m=M.meadow;
   if(a>.6-(1-wd)*.08)m=M.light;else if(b>.6)m=M.scrub;if(fbm(i/34+9,j/20,55)>.715+(rnd(i,j,57)-.5)*.05)m=M.dirt;
   if(c>.69-wd*.12)m=fbm(i/90,j/52,39)>.62?M.pines:M.canopy;
   if(wd>.3&&fbm(i/64,j/37,41)<(wd-.3)*.75)m=M.canopy;
   if(h>RULES.HI&&fbm(i/38,j/22,43)<.22+Math.min(.3,(h-RULES.HI)*.25))m=M.canopy;
   if(h>RULES.ALP+(fbm(i/30,j/17,45)-.5)*1.6)m=h>RULES.SNOW+(fbm(i/22,j/13,46)-.5)*1.4?M.snow:M.alp;
   if(E.world){const zn=zone[n];if(zn===0)m=M.snow;else if(m!==M.snow&&m!==M.alp){if(m===M.light&&!(zn===4||zn===5||zn===7||zn===8))m=M.meadow;
     // the warm moist and rain forests are jungle: unbroken canopy but for a few clearings (fewer in the rain forest), parcels only in the larger ones
     if(zn===8||zn===9){const open=zn===8?.71:.78;m=a>open?(zn===8&&b>.5?M.light:M.meadow):fbm(i/34+9,j/20,55)>.76?M.dirt:M.canopy;}
     if(zn===6&&(m===M.canopy||m===M.pines||m===M.scrub))m=a>.5?M.dirt:M.meadow;else if((zn===1||zn===3)&&(m===M.canopy||m===M.pines))m=M.scrub;else if(zn===2&&m===M.canopy)m=M.pines;}}
   const dv=Math.hypot((i-vx)/U,(j-vy)/V);
   if(dv>VES.base&&m!==M.snow&&steep>RULES.STEEP+(fbm(i/20,j/12,47)-.5)*.5){m=M.rock;aux[n]=(-gx*.8+gy*.6)/RULES.STEEP;}
   mat[n]=m;}
 // ---- Vesuvius, as in the Naples scene
 if(!E.world&&Math.abs(vx-(I0+I1)/2)<MW&&Math.abs(vy-(J0+J1)/2)<MH)for(let j=Math.max(J0,Math.floor(vy-VES.base*V*1.2));j<Math.min(J1,vy+VES.base*V*1.2);j++)for(let i=Math.max(I0,Math.floor(vx-VES.base*U*1.2));i<Math.min(I1,vx+VES.base*U*1.2);i++){const n=IX(i,j);if(!land[n])continue;if(mat[n]===M.rock)mat[n]=M.meadow;
   const du=(i-vx)/U,dw=(j-vy)/V,d=Math.hypot(du,dw),ang=Math.atan2(dw,du),wob=(vn(ang*6+9,d*2,71)-.5)*.22;
   if(d<VES.crater*.8){mat[n]=M.crater;aux[n]=d/VES.crater;}else if(d<VES.bare+wob*3.4+(vn(ang*19,1,75)-.5)*.5){mat[n]=M.cone;aux[n]=d;}else if(d<VES.wooded+wob*3+(vn(i/14,j/8,73)-.5)*.3){mat[n]=M.slope;aux[n]=d;}}
 yield;const stamp=(x,y,rad,fn)=>{const ry=Math.max(.8,rad*.62);for(let j=Math.floor(y-ry-1);j<=y+ry+1;j++)for(let i=Math.floor(x-rad-1);i<=x+rad+1;i++){if(!IN(i,j))continue;const d=Math.hypot((i+.5-x)/rad,(j+.5-y)/ry);if(d<=1)fn(IX(i,j),d);}};
 // ---- rivers: banks first, then the water, so a wide river covers a small one's bank
 {const bits=[];for(const h of near(RG,bx0-2,by0-2,bx1+2,by1+2))for(const bt of riverBits(k,h))bits.push(bt);
  const run=(fn)=>{for(const [a,c,b,w0,w1] of bits){const A=toPx(k,...a),Cc=toPx(k,...c),B=toPx(k,...b),len=Math.hypot(Cc[0]-A[0],Cc[1]-A[1])+Math.hypot(B[0]-Cc[0],B[1]-Cc[1]),nn=Math.max(2,Math.ceil(len/1.5));for(let s=0;s<=nn;s++){const t=s/nn,u=1-t;fn(u*u*A[0]+2*u*t*Cc[0]+t*t*B[0],u*u*A[1]+2*u*t*Cc[1]+t*t*B[1],w0+(w1-w0)*t);}}};
  // The margins are bands, as the sea's shore has them, each of a width that wanders along the river: outermost a
  // broken fringe of green, then damp earth, then pale sand against the water; the water itself is paler at its edge.
  const okB=n=>land[n]&&mat[n]!==M.water&&mat[n]!==M.cone&&mat[n]!==M.crater,wob=(x,y,sd)=>vn(x/19,y/12,sd);
  run((x,y,w)=>stamp(x,y,w+2.4+2.6*wob(x,y,243),n=>{const i=n%MW+I0,j=Math.floor(n/MW)+J0;if(okB(n)&&mat[n]!==M.rsand&&mat[n]!==M.rwet&&vn(i/7,j/4,241)>.42)mat[n]=M.bank;}));
  run((x,y,w)=>stamp(x,y,w+1.3+1.8*wob(x,y,245),n=>{if(okB(n)&&mat[n]!==M.rsand)mat[n]=M.rwet;}));
  run((x,y,w)=>stamp(x,y,w+.6+1.1*wob(x,y,247),n=>{if(okB(n))mat[n]=M.rsand;}));
  run((x,y,w)=>stamp(x,y,w,(n,d)=>{if(land[n]){mat[n]=M.water;aux[n]=d;}}));}
 yield;
 // ---- villages near enough to touch this tile
 const cutP=RULES.popCut(k),rw=420/U,vill=[...new Set(near(TG,bx0-rw,by0-rw,bx1+rw,by1+rw))].filter(vi=>E.towns[vi][3]>=cutP).sort((a,b)=>a-b).map(vi=>village(k,vi)).filter(v=>v.cx>I0-v.reach-60&&v.cx<I1+v.reach+60&&v.cy>J0-v.reach-60&&v.cy<J1+v.reach+60),houses=[];
 for(const v of vill){const {cx,cy,a,b,vi}=v;
  for(let j=Math.max(J0,Math.floor(cy-b*1.7));j<Math.min(J1,cy+b*1.7);j++)for(let i=Math.max(I0,Math.floor(cx-a*1.5));i<Math.min(I1,cx+a*1.5);i++){const n=IX(i,j),m=mat[n];if(!land[n]||m===M.water||m===M.rock||m===M.cone||m===M.crater||m===M.slope||m===M.snow)continue;const e=Math.hypot((i-cx)/(a*1.25),(j-cy)/(b*1.4))+(fbm(i/22,j/13,223+vi%97)-.5)*1.3;if(e<.5)mat[n]=M.dirt;else if(e<1&&(m===M.canopy||m===M.pines))mat[n]=M.meadow;}
  for(const hs of v.houses){if(!IN(Math.round(hs.x),Math.round(hs.y)))continue;houses.push(hs);const rx=hs.farm?14:17,ry=hs.farm?9:11;for(let dj=-13;dj<=8;dj++)for(let di=-17;di<=17;di++){const i=Math.round(hs.x)+di,j=Math.round(hs.y)+dj;if(!IN(i,j))continue;const n=IX(i,j);if(!land[n]||mat[n]===M.water)continue;if(Math.hypot(di/rx,(dj+2)/ry)+(vn(i/5,j/3,221)-.5)*.7<1)mat[n]=M.dirt;}}}
 yield;
 // ---- tracks: farm to village, town to its larger neighbour, and the made-up easy paths between the big towns
 const wayside=[],dot=(x,y)=>{const i=Math.round(x),j=Math.round(y);if(i<=I0||j<J0||i>=I1-1||j>=J1-1)return 0;const n=IX(i,j);if(mat[n]===M.water||mat[n]===M.bank)return 1;
   for(const d of rnd(i,j,235)<.45?[0,1,MW,MW+1,-1]:[0,1,MW])if(land[n+d]&&mat[n+d]!==M.water&&mat[n+d]!==M.cone&&mat[n+d]!==M.crater&&mat[n+d]!==M.dirt&&mat[n+d]!==M.snow)mat[n+d]=M.track;return 2;},
  track=(a,b,seed)=>{const len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<2||Math.max(a[0],b[0])<I0-20||Math.min(a[0],b[0])>I1+20||Math.max(a[1],b[1])<J0-20||Math.min(a[1],b[1])>J1+20)return;const nn=Math.ceil(len/1.2),px=-(b[1]-a[1])/len,py=(b[0]-a[0])/len,amp=Math.min(16,len*.11);
   for(let s=0;s<=nn;s++){const t=s/nn,env=Math.sin(Math.PI*t),off=((vn(t*len/38,seed,231)-.5)*2*amp+(vn(t*len/13,seed,233)-.5)*amp*.5)*env,x=a[0]+(b[0]-a[0])*t+px*off,y=a[1]+(b[1]-a[1])*t+py*off*.6;if(dot(x,y)===2&&s%7===0)wayside.push([x,y,px,py,seed+s]);}};
 for(const v of vill)for(const [x,y,f] of v.farms)track([v.cx,v.cy],[x,y],900+v.vi*10+f);
 {const D=RULES.link(k)+rw;for(const vi of [...new Set(near(TG,bx0-D,by0-D,bx1+D,by1+D))].sort((a,b)=>a-b)){const t=E.towns[vi];if(t[3]<cutP)continue;const o=link(k,vi);if(o<0)continue;const u=E.towns[o];track(toPx(k,t[1],t[2]),toPx(k,u[1],u[2]),vi*7+o*13);}}
 if(k<=3)for(const pi of [...new Set(near(PG,bx0-2,by0-2,bx1+2,by1+2))].sort((a,b)=>a-b)){const p=E.paths[pi],pts=p.map(([q,r])=>toPx(k,...H(q,r)));for(let s=1;s<pts.length-1;s++){const A=[(pts[s-1][0]+pts[s][0])/2,(pts[s-1][1]+pts[s][1])/2],Cc=pts[s],B=[(pts[s][0]+pts[s+1][0])/2,(pts[s][1]+pts[s+1][1])/2];
   if(Math.max(A[0],B[0])<I0-9||Math.min(A[0],B[0])>I1+9||Math.max(A[1],B[1])<J0-9||Math.min(A[1],B[1])>J1+9)continue;const nn=Math.max(2,Math.ceil((Math.hypot(Cc[0]-A[0],Cc[1]-A[1])+Math.hypot(B[0]-Cc[0],B[1]-Cc[1]))/1.2)),wob=(vn(pi,s*.5,237)-.5)*10;
   for(let e=0;e<=nn;e++){const t=e/nn,u=1-t,x=u*u*A[0]+2*u*t*(Cc[0]+wob)+t*t*B[0],y=u*u*A[1]+2*u*t*(Cc[1]+wob*.5)+t*t*B[1];if(dot(x,y)===2&&e%9===0)wayside.push([x,y,-(B[1]-A[1])/nn/1.2,(B[0]-A[0])/nn/1.2,pi*131+s*17+e]);}}}
 // ---- a beach wherever open ground meets the sea
 for(let j=J0+8;j<J1-8;j++)for(let i=I0+13;i<I1-13;i++){if(i===I0+13&&!(j&31))yield;const n=IX(i,j),m=mat[n];if(!land[n]||m===M.water||m===M.rock||m===M.cone||m===M.snow)continue;const wd=3+vn(i/40,j/24,251)*9;let sea=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){if(!land[IX(Math.round(i+a*wd),Math.round(j+b*wd*.62))]){sea=true;break;}}if(sea)mat[n]=M.sand;}
 // ---- cast shadows (see the Naples scene): hills over the height grid, houses by their footprint, both towards the lower right
 const shT=new Uint8Array(HW*HH),sh=new Uint8Array(N),RISE=SHADOW.rise*64/U/(E.world?1.5*Math.max(.25,E.relief||1):1); // the world's ground is far lower for its width than Italy's, so hills there throw longer shadows than they would, and longer still as the relief setting is raised
 for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){if(!i&&!(j&31))yield;const h0=hg[j*HW+i];for(let s=1;s<=SHADOW.steps;s++){const a=Math.round(i-s*3),b=Math.round(j-s*1.4);if(a<0||b<0)break;if(hg[b*HW+a]>h0+s*RISE+.04){shT[j*HW+i]=1;break;}}}
 const hill=(i,j)=>shT[((j-HY0)>>1)*HW+((i-HX0)>>1)];
 for(const hs of houses){const tw=hs.base==='tower',[f,sd,w]=tw?[5,4,16]:HK[hs.base],mir=hs.o>1,L=tw?18:Math.round(w*1.5),lw=mir?sd:f,rw2=mir?f:sd,sl=mir?.45:.27,sr=mir?.27:.45;
  for(let a=0;a<=lw;a++)for(let b=0;b<=rw2;b++){const px=hs.x-a+b,py=hs.y-a*sl-b*sr;for(let t=0;t<=L;t++){const i=Math.round(px+t),j=Math.round(py+t*.36);if(IN(i,j))sh[IX(i,j)]=1;}}}
 // ---- the colours
 const cast=new Uint8Array(N),col=new Uint8Array(N*3),flag=new Uint8Array(N),LIGHT=[1.12,1.08,1.0],icy=n=>{for(const o of [-9,9,-9*MW,9*MW,-5*MW-5,5*MW+5,-5*MW+5,5*MW-5]){const q=n+o;if(q>=0&&q<N&&mat[q]===M.snow)return true;}return false;};
 for(let j=J0;j<J1;j++)for(let i=I0;i<I1;i++){if(i===I0&&!(j&15))yield;const n=IX(i,j),m=mat[n];if(!m){/* the sea takes cast shadows too (the author, 16 Nov 2026) */if(hill(i,j))cast[n]=255;else if(sh[n])cast[n]=254;continue;}const r1=rnd(i,j,301),blot=vn(i/5,j/3.2,303),big=vn(i/17,j/10,305);let c,own=0,shade=0;
   if(m===M.meadow||m===M.light||m===M.scrub){const pal=m===M.meadow?C.meadow:m===M.light?C.light:C.scrub;c=pal[blot+big*.6>.95?2:blot+big*.6<.55?0:1];if(r1<.035)c=pal[3];else if(r1>.975)c=pal[4];
    {const tuft=vn(i/2.6,j/1.7,361);if(tuft>.82)c=pal[4];else if(tuft<.1)c=pal[3];}
    if(m===M.light){const [id,hedge]=parcel(i,j);if(hedge)c=C.canopy[r1<.5?2:3];else if(id<.22){const row=((i+j*2)%6+6)%6;c=row<2?C.vine[0]:C.vine[row<4?1:2];}else if(id<.4){const row=((i*2-j*3)%8+8)%8;c=C.plough[row<3?0:row<6?1:2];}else if(id<.62)c=C.field[blot>.6?2:1];else if(id<.8)c=C.light[blot>.55?2:1];}}
   else if(m===M.canopy||m===M.pines){const cw=6,chh=4.2,gx=i/cw,gy=j/chh;let best=9,bx=0,by=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ix=Math.floor(gx)+a,iy=Math.floor(gy)+b,px=(ix+.2+rnd(ix,iy,311)*.6)*cw,py=(iy+.2+rnd(ix,iy,313)*.6)*chh,d=Math.hypot((i-px)/cw,(j-py)/chh);if(d<best){best=d;bx=i-px;by=j-py;}}
    const lit=-(bx*.8+by*1.3),tn=tintAt(i,j);c=best>.62?C.canopy[0]:lit>2.2?C.canopy[4]:lit>.6?C.canopy[3]:lit>-1.2?C.canopy[2]:C.canopy[1];if(m===M.pines&&c!==C.canopy[0])c=[c[0]-10,c[1]-4,c[2]+6];else if(tn==='w')c=[c[0]+22,c[1]+14,c[2]+2];else if(tn==='d')c=[c[0]-8,c[1]-8,c[2]-2];}
   else if(m===M.dirt){c=C.dirt[r1<.05?4:blot>.66?3:blot<.3?1:2];if(vn(i/3,j/2,365)>.8)c=C.meadow[r1<.5?1:2];}
   else if(m===M.track)c=C.track[r1<.2?0:r1>.8?2:1];
   else if(m===M.water)c=aux[n]>.78?[196,230,224]:C.water[rnd(i>>2,j,321)>.9?3:aux[n]>.5?1:2];
   // A river through snow has no green bank and no sand (the author, 16 Nov 2026: "custom rules for rivers inside
   // polar areas, because the greens in the margin are not working"): its margins are ice, paler toward the snow.
   else if(m===M.bank)c=icy(n)?(r1<.5?[226,234,246]:[214,224,240]):C.canopy[r1<.3?1:r1>.75?3:2];
   else if(m===M.rsand)c=icy(n)?(r1<.5?[206,224,240]:[196,216,236]):r1<.5?[247,232,189]:[240,222,176];
   else if(m===M.rwet)c=icy(n)?(r1<.5?[216,230,244]:[206,222,240]):r1<.5?[214,190,142]:[202,178,134];
   else if(m===M.rock){const f=aux[n]+(vn(i/3,j/14,307)-.5)*1.1+(big-.5)*.5;let q=f>1.5?4:f>.6?3:f>-.2?2:f>-.9?1:0;if((((j+Math.floor(vn(i/26,j/60,371)*9))%8)+8)%8===0)q=Math.max(0,q-1);c=C.rock[q];const ledge=vn(i/13,j/2.6,309);if(ledge>.68)c=(ledge>.76?C.canopy:C.scrub)[r1<.5?2:3];}
   else if(m===M.alp){c=blot+big*.5>.9?C.ridge[2]:blot<.3?C.scrub[4]:C.scrub[r1<.5?0:1];if(vn(i/4,j/2.4,367)>.78)c=C.ridge[r1<.5?1:3];}
   else if(m===M.snow){c=big>.72?[214,222,236]:blot<.2?[226,232,242]:[244,246,250];}
   else if(m===M.sand)c=C.sand[blot>.6?2:blot<.3?0:1];
   else if(m===M.crater){const d=aux[n],far=(j-vy)<0,du=(i-vx)/U;c=d<.3?C.crater[0]:far?C.crater[d>.6?2:1]:C.crater[d>.62?1:0];if(far&&du>0&&d>.45)c=C.rim[0];own=1;}
   else if(m===M.cone){const du=(i-vx)/U,dw=(j-vy)/V,ang=Math.atan2(dw,du),d=aux[n],st=vn(ang*9.5+3,d*.5,331)*.65+vn(ang*23,d*1.2,333)*.35,sun=Math.cos(ang+2.31),f=st+sun*.13-(d-.5)*.1;
    c=d<VES.crater*1.22?C.rim[sun>.3?2:sun>-.5?1:0]:C.cone[f>.7?5:f>.6?4:f>.5?3:f>.4?2:f>.3?1:0];own=1;shade=d<VES.crater*1.2?0:sun+(st-.5)*.9<-.5?1:0;}
   else if(m===M.slope){const du=(i-vx)/U,dw=(j-vy)/V,ang=Math.atan2(dw,du),d=aux[n],st=vn(ang*17+1,d*.6,341)*.65+vn(ang*41,d*1.3,343)*.35,sun=Math.cos(ang+2.31),f=st+sun*.12+(r1-.5)*.08,up=(VES.bare+.45-d)/.45,steepness=Math.max(0,Math.min(1,(VES.wooded-d)/(VES.wooded-VES.bare)));
    const rowN=Math.floor(ang*46/Math.PI+vn(d*3,ang*5,345)*1.2),g=(rowN&1?1:2)+(f>.62?1:f<.36?-1:0)+(sun>.4?1:0);
    c=C.slope[Math.max(0,Math.min(4,g))];if(up>0&&st>.62-up*.3)c=C.cone[st>.7?3:2];own=1;shade=(sun+(st-.5)*.6)*steepness<-.62?1:0;}
   else c=C.meadow[1];
   if(E.world&&m!==M.water&&m!==M.track&&m!==M.sand&&m!==M.snow&&m!==M.rsand&&m!==M.rwet){const z=ZTINT[zone[n]];if(z)c=[c[0]+(z[0]-c[0])*z[3],c[1]+(z[1]-c[1])*z[3],c[2]+(z[2]-c[2])*z[3]];}
   if(shade)c=[c[0]*.72,c[1]*.7,c[2]*.82];
   if(!shade){if(hill(i,j))cast[n]=255;else if(sh[n])cast[n]=254;}
   col[n*3]=Math.min(255,Math.max(0,c[0]/LIGHT[0]));col[n*3+1]=Math.min(255,Math.max(0,c[1]/LIGHT[1]));col[n*3+2]=Math.min(255,Math.max(0,c[2]/LIGHT[2]));flag[n]=own;}
 yield;
 // ---- the things; each belongs to the tile its foot stands in, but shadows are laid from the margin too
 const things=[],add=(name,i,j,extra)=>{i=Math.round(i*256)/256;j=Math.round(j*256)/256; // on a 1/256 texel grid, so a saved tile can hold each thing as one pixel and give back the very same place
  if(E.world){const ri=Math.round(i),rj=Math.round(j);name=zonePlant(IN(ri,rj)?zone[IX(ri,rj)]:4,name,rnd(ri,rj,771));if(!name)return;}
  if(core(Math.round(i),Math.round(j))){const [x,y]=toXY(k,i,j);things.push(Object.assign({name,x,y,i,j,dk:hill(Math.round(i),Math.round(j))},extra||{}));}
  if(/^(round|pine|cyp|olive|bush)/.test(name)||ZSHADE[name]){const a=ART[name]||ART[name.slice(0,-1)],wd=ZSHADE[name]||(a?a.rows[0].length:6);stamp(i+wd*.42,j+wd*.1,wd*.5,n=>{const m=mat[n];if(!cast[n]&&m!==M.canopy&&m!==M.pines)cast[n]=254;});}},nearH=new Uint8Array(N);
 for(const hs of houses){add(hs.kind,hs.x,hs.y,{house:1});stamp(hs.x,hs.y-3,13,n=>{nearH[n]=1;});}
 yield;const al=(v,s)=>Math.ceil(v/s)*s;
 for(let j=al(J0+3,4);j<J1-3;j+=4)for(let i0=al(I0+3,6);i0<I1-3;i0+=6){const i=i0+((j>>2)&1?3:0)+Math.round((rnd(i0,j,401)-.5)*4),jj=j+Math.round((rnd(i0,j,403)-.5)*2);if(!IN(i,jj))continue;const n=IX(i,jj),m=mat[n],u=rnd(i0,j,405);if(nearH[n])continue;
   if(m===M.canopy){if(u<.62)add((u<.09?'roundF':u<.2?'roundE':u<.32?'roundD':u<.44?'roundA':u<.54?'roundB':'roundC')+(rnd(i0,j,407)<.25?['','w','d'][Math.floor(rnd(i0,j,409)*3)]:tintAt(i,jj)),i,jj);}
   else if(m===M.pines){if(u<.5)add(u<.1?'pineXX':u<.24?'pineX':u<.38?'pineL':'pineS',i,jj);}
   else if(m===M.slope){if(u<.16*Math.min(1,(aux[n]-VES.bare-.5)/.6))add((u<.1?'roundA':u<.2?'roundB':'roundC')+tintAt(i,jj),i,jj);}}
 for(let j=al(J0+4,9);j<J1-4;j+=9)for(let i0=al(I0+4,13);i0<I1-4;i0+=13){const i=i0+Math.round((rnd(i0,j,411)-.5)*9),jj=j+Math.round((rnd(i0,j,413)-.5)*6);if(!IN(i,jj))continue;const n=IX(i,jj),m=mat[n],u=rnd(i0,j,415);if(nearH[n])continue;
   if(m===M.meadow||m===M.scrub){const t2=tintAt(i,jj);if(u<.2)add(u<.07?'roundC'+t2:u<.13?'bush'+t2:u<.19?'bush2'+t2:'olive2',i,jj);}
   else if(m===M.alp){if(u<.07)add(u<.03?'rockS':u<.05?'bush2':'pineT',i,jj);}
   else if(m===M.dirt){if(u<.08)add(u<.03?'bush2':u<.05?'olive2':u<.065?'rockS':'pineS',i,jj);}
   else if(m===M.light){const [id,hedge]=parcel(i0,j);if(hedge){if(u<.5)add(u<.2?'bush':u<.35?'roundC':'cypS',i0,j);}else if(id>=.8)add(u<.5?'olive':'olive2',i0,j);else if(id>=.4&&id<.62&&u<.1)add('stack',i,jj);}}
 yield;const open=(i,j)=>{i=Math.round(i);j=Math.round(j);if(!IN(i,j))return false;const n=IX(i,j),m=mat[n];return !nearH[n]&&(m===M.meadow||m===M.scrub||m===M.dirt);};
 for(let j0=al(J0-40,34);j0<J1;j0+=34)for(let i0=al(I0-60,56);i0<I1;i0+=56){const u=rnd(i0,j0,451);if(u>.8)continue;const cx=i0+rnd(i0,j0,453)*50,cy=j0+rnd(i0,j0,455)*30;if(!open(cx,cy))continue;const kind=rnd(i0,j0,457),t2=tintAt(cx,cy),put=(name,x,y)=>{if(open(x,y))add(name,x,y);};
   if(kind<.34){put((rnd(i0,j0,459)<.5?'roundF':'roundE')+t2,cx,cy);const q=4+Math.floor(rnd(i0,j0,461)*6);for(let t=0;t<q;t++){const a=t/q*Math.PI*2+rnd(i0+t,j0,463),d=7+rnd(i0,j0+t,465)*9;put((d<10?(t&1?'roundD':'roundA'):t%3?'bush':'roundC')+t2,cx+Math.cos(a)*d*1.3,cy+Math.sin(a)*d*.7+3);}}
   else if(kind<.52){const q=2+Math.floor(rnd(i0,j0,461)*3);for(let t=0;t<q;t++)put(t&1?'pineX':'pineXX',cx+t*13-(q-1)*6.5+(rnd(i0+t,j0,463)-.5)*5,cy+(rnd(i0,j0+t,465)-.5)*9);for(let t=0;t<3;t++)put('bush2'+t2,cx+(rnd(i0+t,j0,467)-.5)*36,cy+5+rnd(i0,j0+t,469)*4);}
   else if(kind<.66){const q=3+Math.floor(rnd(i0,j0,461)*3),sl=(rnd(i0,j0,471)-.5)*.5;for(let t=0;t<q;t++)put(t===1||rnd(i0+t,j0,473)<.6?'cypX':'cypL',cx+t*6,cy+t*6*sl);}
   else if(kind<.86){const q=7+Math.floor(rnd(i0,j0,461)*8);for(let t=0;t<q;t++){const a=rnd(i0+t,j0,463)*Math.PI*2,d=Math.sqrt(rnd(i0,j0+t,465))*13;put((t%4===0?'roundC':t&1?'bush':'bush2')+t2,cx+Math.cos(a)*d*1.5,cy+Math.sin(a)*d*.75);}}
   else{for(let r=0;r<2+Math.floor(rnd(i0,j0,461)*2);r++)for(let t=0;t<4;t++)put((r+t)&1?'olive':'olive2',cx+t*9+r*3,cy+r*7);}}
 for(const [x,y,px,py,seed] of wayside){const u=rnd(seed,3,481),side=rnd(seed,5,483)<.5?1:-1,d=5+rnd(seed,7,485)*5,wx=x+px*d*side,wy=y+py*d*side*.6;if(u>.62||!open(wx,wy))continue;const t2=tintAt(wx,wy);
   if(u<.05){add('cypX',wx,wy);add('cypX',wx+6,wy+1);}else if(u<.1)add(u<.075?'pineXX':'pineX',wx,wy);else add((u<.3?'bush':u<.45?'roundC':u<.55?'bush2':'roundB')+t2,wx,wy);}
 for(const v of vill){const {cx,cy,a,b,vi,count}=v,q=Math.max(3,Math.round(count*.7));
  for(let t=0;t<q;t++){const ang=rnd(vi,t,421)*Math.PI*2,rr=.75+rnd(vi,t,423)*.6,x=cx+Math.cos(ang)*a*rr,y=cy+Math.sin(ang)*b*rr,u=rnd(vi,t,425);if(!IN(Math.round(x),Math.round(y)))continue;const n=IX(Math.round(x),Math.round(y));if(!land[n]||mat[n]===M.water||mat[n]===M.cone||mat[n]===M.crater||mat[n]===M.snow)continue;if(u<.4){add('cypX',x,y);add('cypX',x+6,y+1);if(u<.2)add('cypL',x-5,y+2);}else add(u<.62?'pineXX':u<.76?'pineX':u<.9?'roundF':'roundE',x,y);}}
 for(let j=al(J0+2,7);j<J1-2;j+=7)for(let i=al(I0+2,11);i<I1-2;i+=11){const n=IX(i,j);if(mat[n]===M.rock&&rnd(i,j,441)<.07)add(rnd(i,j,443)<.4?'rockM':'rockS',i,j);}
 yield;
 // ---- the tile itself: the middle of what was painted
 const pixels=new Uint8Array(T*T*4);for(let j=0;j<T;j++)for(let i=0;i<T;i++){const n=(j+MG)*MW+i+MG,o=(j*T+i)*4;if(!mat[n]){if(cast[n])pixels[o+3]=cast[n]===255?4:2;continue;} /* sea in cast shadow: no colour, alpha 2 (a thing's) or 4 (a hill's) */ pixels[o]=col[n*3];pixels[o+1]=col[n*3+1];pixels[o+2]=col[n*3+2];pixels[o+3]=255-flag[n]-(cast[n]===254?2:0)-(cast[n]===255?4:0)-(mat[n]===M.water?8:0);} // (8: river water, which the shore must not sand over)
 return {pixels,things,ms:Math.round(performance.now()-t0)};}
