// Waves on the painted map's seas, with the clouds and birds that cross it: single pixels over the picture, moved by
// rules and not by a fixed animation (the author, 16 November 2026: "shore breakers always move towards the coast ...
// lines made of single white pixels that move towards the coast, break apart"; "oceanic waves ... dots or smaller
// lines that drift ... towards the current, sometimes forming lines parallel to the current, and these lines
// eventually merge into the waves that hit the shores"; "rule based simulations instead of a fixed animation"; "they
// look the same at all zoom levels"; "sun glitter sometimes"; then "way too subtle! I want much longer wave lines,
// specially near the coast"; "Birds", "Ocasional clouds making shadows", "colored ... birds in tropical jungles. Maybe
// a gray or black bird in cold regions"; "wave layers are lagging behind on drag and pan").
//
// One population of wavelets, each a place on the ground, a heading, a crest length in pixels and an age:
//   born   in open water, the more the rougher the sea's kind;
//   drift  with the current where one runs (or the prevailing wind of the latitude), bobbing in and out of sight;
//   join   others close by that head the same way, end to end, into streaks along the current;
//   swell  lines are also born 30 to 75 pixels off every shore in sight, heading straight in, growing to 22 to 48
//          pixels; a crest by the shore is laid out from its middle both ways, each step across the way to land
//          there, so it bends with the coast and rows of them lie parallel;
//   break  at the pale water against the sand, into single pixels that scatter along it and fade.
// Sizes and speeds are in screen pixels, so the sea looks the same at every zoom; places are on the ground, so
// everything pans and turns with the map. Two clocks: the rules step twelve times a second and leave a list of
// lit points on the ground; the drawing runs every frame and only puts those points where the ground now is, so
// nothing lags behind a drag. Everything is cleared when the layout changes.
//
// env: after (the map's canvas; this module's two canvases go right after it), toScreen(x,y) and toGround(sx,sy)
// (ground <-> CSS pixels), vec(ux,uy) (a ground direction as a screen direction), gpp() (ground units a CSS pixel),
// pix() (CSS pixels a picture pixel), sea(x,y) (the sea's kind there, or -1), coast(x,y) (how much land lies about,
// 0..1, -1 unknown), shore(x,y) ([distance to land on the ground, ux, uy towards it] or null), flow(x,y,currents)
// ([ux,uy,strength], a ground direction), where(x,y) ([the ground's kind, its latitude]), redraw() (ask the map to
// draw its last pass again: it lays the clouds' shadows), rocks() (the rocks standing in the sea in view, [x, y] on
// the ground), on(), currents(), hidden().
//
// What the picture itself says (17 November 2026; the author: "In alexandria the waves behind the buildings are in front
// of it now"; "use the height maps to reimplement the sea waves and the moving objects. I am excited to see boats"):
// env.heightAt(sx,sy) is how high the thing painted at a screen pixel stands, in CSS pixels: 0 open water, more for
// land and whatever stands on it, -1 not known yet; env.open(sx,sy) is "0 there". Every point of water (crests, foam,
// glitter, wakes) is drawn only on open water, wavelets are born only there, and a swell line breaks where the picture's
// own coast is. Birds and clouds fly over everything.
//
// Boats (the author: "Make some sailboats navigating in the sea. They leave a trail of white dots behind ... Also do the
// same for a shipping container. They should be both roughly the size of a house/building laying down"): sprites from
// the splat session's sheets (sailboats.png, containerships.png: twelve headings, the sailboats also heeled). The sea
// of the file's frame is cut into square cells; a cell's own numbers say whether it has a vessel, which one and where it
// starts, so the same water has the same boats whenever it is come back to. Sailboats keep near coasts and tack across
// the wind; container ships keep to open water and follow the current. Both move as game pieces from the middle of one of
// the map's finest hexagons to the next, in the six hexagon directions, never two on one (see `choose`), cast a shadow
// on the water, leave a wake of white dots that spreads and fades, and are hidden pixel by
// pixel behind anything that stands higher in the picture than that pixel of the boat stands above its waterline.
// They show from the scale where a house is drawn full size (the sheet's 2x frames) and one scale out (1x).
// More of env for this: file(x,y) and unfile(fx,fy) (ground of the view <-> the file's frame), spriteSet() ({name: the
// sheet's size key, m: its pixels a 1x pixel, cell: the cell's side} or null when boats are too small to show),
// sprite(name) (a promise of [the sheet's json, its picture]), maskVer() (a count that grows when more of the picture's
// heights come in).
const ROUGH={16:1,17:.5,18:.8,19:.25,20:.4,21:.6}; // by the sea's kind: 16 polar and subpolar, 17 and 18 temperate, 19 and 20 equatorial, 21 tropical (read off their latitudes; the roughness is this module's guess)
const WHITE='#ffffff',PALE='#bfe4f4',SHADE='#a3a9d4';
// Birds by where they fly: over jungle within 24 degrees of the equator each takes one of the bright pairs (body, wing
// tips); beyond 52 degrees they are grey or black; elsewhere white. A flock is two to four birds of one colour (the
// author: "birds of a feather flock together ... more flocks of smaller groups of 2 or 4"), up to four flocks at once.
const BRIGHT=[['#35b84a','#1f8f36'],['#e5463a','#b92c26'],['#3b82e6','#2560b8'],['#f4d33c','#d2a81e'],['#f08a2c','#c9661a'],['#19b3a6','#0e8a80']];
const FLAT=[[-4,0],[-3,0],[-2,0],[-1,0],[0,0],[1,0],[2,0],[3,0],[4,0],[0,1]],WING=[[[-4,-2],[-3,-1],[-2,-1],[-1,0],[0,0],[1,0],[2,-1],[3,-1],[4,-2],[0,1]],FLAT,[[-4,2],[-3,1],[-2,1],[-1,0],[0,0],[1,0],[2,1],[3,1],[4,2],[0,1]],FLAT];
export function start(env){
 const mk=blend=>{const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated'+(blend?';mix-blend-mode:multiply':'');c.setAttribute('aria-hidden','true');return c;};
 // Small shadows (the birds') go on a canvas of their own under the rest, laid over the map by multiplying, in the
 // colour the map's cast shadows multiply by. The clouds' shadows are the map's own work (see shadows, below).
 const cv=mk(false),cx=cv.getContext('2d'),cs=mk(true),sc=cs.getContext('2d');env.after.after(cv);env.after.after(cs);
 const R=Math.random,norm=(x,y)=>{const l=Math.hypot(x,y)||1;return [x/l,y/l];};
 let W=[],F=[],glit=null,nextGlit=performance.now()+6000+R()*9000,last=performance.now(),hadClouds=false,clouds=[],nextCloud=performance.now()+3000+R()*6000,flocks=[],nextFlock=performance.now()+2000+R()*5000;
 // What the rules leave for the drawing: lit points on the ground [x, y, colour], and the birds' shadows' points apart.
 let PTS=[],SPTS=[],live=false;
 // ---- boats
 const SE=.5773502691896258,hash3=(a,b,c)=>{let h=(Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;};
 let SHEETS=null,sheetAsk=false,boats=[],WAKE=[],boatSet=null,boatLvl=-1,relaid=false,freshTill=performance.now()+6000,seedAt=0;const cool=new Map();
 // Shadows from the 3D models (the author, 18 Nov 2026: "The shadow on the cargo container doesn't look right. We should probably generate it from the 3d splat (do for the others
 // too)"): the splat session's sheets <name>-shadow.png/.json hold, for every sprite frame, its shadow on flat ground by day and at sunset ({day, sunset}: x, y, w, h, and ax, ay =
 // where the sprite's own anchor falls in the shadow's frame). A boat's is laid with that point on the boat's anchor; a flying thing's is moved from the ground under it by the
 // sheet's own vector for each unit of height (as a share of what the sprite rises: SUNV below, read from the sheet when it is in). The tiles' sun is on the right of the picture by day,
 // so shadows fall to the left and a little down; the made-up shadows of before fell to the right, which is what looked wrong. Where a sheet is missing the made-up shadow stays.
 const SHAD={boat:null,ship:null,air:null},SUNV={day:[-.98,.3],sunset:[2.11,1.32]},sunKey=()=>LT.m==='sunset'?'sunset':'day',shadowOf=(kind,size,name)=>{const S=SHAD[kind];if(!S)return null;const J=S[0][size],f=J&&J[name];if(f&&S[0].meta&&S[0].meta.suns&&!S.v){S.v=1;try{for(const k of ['day','sunset']){const su=S[0].meta.suns[k],l=S[0].meta.liftPerHeight;SUNV[k]=[su.perHeight[size][0]/l[size],su.perHeight[size][1]/l[size]];}}catch{}}return f?{f:f[sunKey()],im:S[1]}:null;};
 const loadSheets=()=>{if(sheetAsk||!env.sprite)return;sheetAsk=true;env.sprite('sailboats-shadow').then(r=>{SHAD.boat=r;},()=>{});if(env.optional){env.optional('sailboats-lights').then(r=>{if(r)LITES.boat=r;});env.optional('containerships-lights').then(r=>{if(r)LITES.ship=r;});}env.sprite('containerships-shadow').then(r=>{SHAD.ship=r;},()=>{});Promise.all([env.sprite('sailboats'),env.sprite('containerships')]).then(([a,b])=>{SHEETS={boat:{j:a[0],im:a[1],n:a[0].meta.boats.length,sh:new Map()},ship:{j:b[0],im:b[1],n:b[0].meta.ships.length,sh:new Map()}};}).catch(()=>{});};
 // the heading's frame: @k has the bow k*30 degrees round from the screen's right on the ground, less one (read off the sheets: @2 sails straight up the screen, @11 to the right); a frame is kept until the heading is clearly past it
 const frameOf=b=>{const v=env.vec(b.hx,b.hy),th=Math.atan2(-v[1]/SE,v[0]),want=th/(Math.PI/6)-1;let dk=want-b.fk;dk-=Math.round(dk/12)*12;if(b.fk<0||Math.abs(dk)>.68)b.fk=((Math.round(want)%12)+12)%12;return b.kind==='boat'?'boat'+b.v+'@'+b.fk+(b.heel?'h':''):'ship'+b.v+'@'+b.fk;};
 // Boats are game pieces on the map's own hexagons (the author, 17 Nov 2026, on the first moving pictures: "the boats collided"; "keep the boats always centered on their hex. They should
 // walk in straight lines ... on hex directions ... as if they are game pieces. They should avoid each other"). A boat stands on the middle of a finest hexagon of the data (file frame:
 // XY(q,r) = [1.5q, sqrt3 (r+q/2)]) and goes in a straight line to the middle of one of the six next to it; there it mostly keeps its line, sometimes turns one sixth toward the way it
 // wants to go (a ship: with the current; a sailboat: across it, on one tack and then the other). A hexagon is free if it is sea, the picture shows open water at its middle, and no other
 // boat stands on it or is bound for it; a ship also keeps one hexagon clear all round. With nowhere to go a boat waits.
 const S3=Math.sqrt(3),HEXD=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],hexXY=(q,r)=>[1.5*q,S3*(r+q/2)],hexAt=(x,y)=>{const q=x/1.5,r=y/S3-q/2,s2=-q-r;let rq=Math.round(q),rr=Math.round(r),rs=Math.round(s2);const dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s2);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return [rq,rr];},
  place=(q,r)=>env.unfile(...hexXY(q,r)),hexDist=(q,r,q2,r2)=>(Math.abs(q-q2)+Math.abs(r-r2)+Math.abs(q+r-q2-r2))/2;
 const freeHex=(q,r,b,from)=>{const P=place(q,r);if(!P)return null;if(from&&Math.hypot(P[0]-from[0],P[1]-from[1])>2.2)return null; /* (not across a seam between pieces that lie apart) */ if(env.sea(P[0],P[1])<0)return null;const [sx,sy]=env.toScreen(P[0],P[1]);if(env.heightAt(sx,sy)>0)return null;
  if(from){const [mx,my]=env.toScreen((P[0]+from[0])/2,(P[1]+from[1])/2);if(env.heightAt(mx,my)>0)return null;}
  // A boat does not move onto a hexagon that is taken (the author, 18 Nov 2026: "Boats should not move into an occupied tile"). Taken by land: the picture shows land anywhere a boat's own
  // length round the hexagon's middle (six places), not only at the middle. Taken by a boat: a hull is longer than a hexagon is wide from scale 2 out, so "the same hexagon" is not
  // enough: two boats keep as many hexagons apart as their two half-lengths cover (a sailboat is 16 px of the 1x sheet, a ship 40), from where each stands and where each is bound.
  const m=boatSet?boatSet.m:2,u=env.gpp()*env.pix(),len=k=>k==='ship'?40:16,mine=len(b?b.kind:'boat'),rad=mine*m*.45*u;
  for(let a=0;a<6;a++){const [ex,ey]=env.toScreen(P[0]+Math.cos(a*1.0472)*rad,P[1]+Math.sin(a*1.0472)*rad);if(env.heightAt(ex,ey)>0)return null;}
  const hp=S3/u;for(const o of boats){if(o===b)continue;const far=(mine+len(o.kind))/2*m/hp+.5;if(hexDist(q,r,o.q,o.r)<far||o.B&&hexDist(q,r,o.q2,o.r2)<far)return null;}return P;};
 const course=(b,now)=>{const fl=env.flow(b.x,b.y,true);if(b.kind==='ship')return [fl[0]*b.tack,fl[1]*b.tack];if(now>b.tackAt){b.tack=-b.tack;b.tackAt=now+15000+R()*25000;}const an=b.tack*(.7+.5*b.ph/6.28),c=Math.cos(an),s=Math.sin(an);return [fl[0]*c-fl[1]*s,fl[0]*s+fl[1]*c];};
 const choose=(b,now)=>{const [gx,gy]=course(b,now),opts=[];b.B=null;for(let i=0;i<6;i++){const P=place(b.q+HEXD[i][0],b.r+HEXD[i][1]);if(!P)continue;const [ux,uy]=norm(P[0]-b.A[0],P[1]-b.A[1]),df=b.d<0?0:Math.min((i-b.d+6)%6,(b.d-i+6)%6);opts.push([ux*gx+uy*gy+(b.d>=0&&df===0?1.6:0)-(df===2?1.6:df===3?3.2:0)+R()*.5,i]);}
  opts.sort((a,c)=>c[0]-a[0]);for(const [,i] of opts){const q2=b.q+HEXD[i][0],r2=b.r+HEXD[i][1],P=freeHex(q2,r2,b,b.A);if(!P)continue;b.q2=q2;b.r2=r2;b.B=P;b.d=i;b.t=0;[b.hx,b.hy]=norm(P[0]-b.A[0],P[1]-b.A[1]);return;}b.wait=now+700+R()*600;};
 function sail(now,dt,w,h,g,pcss){const set=env.spriteSet?env.spriteSet():null,lvl=an('boats')?(env.boatLevel?env.boatLevel():2):0;
  // A boat in sight stays the same boat through zooming and panning (the author, 18 Nov 2026: "Boats should keep consistent accross zooms ... Once they leave the screen they can be gone but
  // while on the screen keep them accross zooms"). A boat is a hexagon of the file's frame, the one it is bound for and how far along it is, so nothing about it depends on the scale being
  // drawn: a change of scale only changes the sheet it is drawn from; further out than boats are shown they wait where they are, unseen; and when the pieces rearrange or the map turns
  // (`relaid`) each is put back on its own hexagon in the new layout. Only the page's slider, or switching the animation off, clears them.
  if(lvl!==boatLvl){boats=[];WAKE=[];boatLvl=lvl;freshTill=now+4000;seedAt=0;}boatSet=set;
  if(relaid){relaid=false;const k2=[];for(const b of boats){if(b.still)continue;const A=place(b.q,b.r);if(!A)continue;b.A=A;b.x=A[0];b.y=A[1];if(b.B){const B=place(b.q2,b.r2);if(!B||Math.hypot(B[0]-A[0],B[1]-A[1])>2.2){b.B=null;b.t=0;}else{b.B=B;[b.hx,b.hy]=norm(B[0]-A[0],B[1]-A[1]);b.x=A[0]+(B[0]-A[0])*b.t;b.y=A[1]+(B[1]-A[1])*b.t;}}b.ck='';k2.push(b);}boats=k2;WAKE=[];}
  if(!set&&env.file&&lvl)return; /* (too far out to show them: they wait) */ /* (how many: the page's slider, none 0, few 1, some 2, many 3: a change clears them and they are seeded again at once, in sight) */ if(!set||!env.file||!lvl){boats=[];WAKE=[];return;}if(!SHEETS){loadSheets();return;}
  const M=170,u=g*pcss; // (u: the ground a picture pixel covers)
  // seeded: the cells in and about the window; an empty one whose numbers give it a vessel gets it on the hexagon nearest its own starting place, out of sight (or anywhere just after a change of layout or scale)
  if(now>=seedAt&&!(env.moving&&env.moving())){seedAt=now+500;const C=16*(lvl>=3?.45:1),share=(lvl===1?.45:1)/4**Math.max(0,(set.k||2)-2),seen=new Set(), /* (many: smaller cells, about five times as many; few: under half the cells that would have one) */ fresh=now<freshTill,stp=Math.max(40,C/g*.3);
   for(let sy=-M;sy<=h+M;sy+=stp)for(let sx=-M;sx<=w+M;sx+=stp){const [x,y]=env.toGround(sx,sy),f=env.file(x,y);if(!f)continue;const ci=Math.floor(f[0]/C),cj=Math.floor(f[1]/C),key=ci+','+cj+','+C;if(seen.has(key))continue;seen.add(key);if((cool.get(key)||0)>now||boats.some(b=>b.key===key))continue;if(hash3(ci,cj,21)>share)continue; /* (the cells are the same at every scale; the further out, the fewer of them have their vessel: a quarter at each scale, so a window of sea holds about as many, and the boats of a wider view are among those of a closer one) */
    const [q,r]=hexAt((ci+.15+.7*hash3(ci,cj,11))*C,(cj+.15+.7*hash3(ci,cj,12))*C),p=place(q,r);if(!p)continue;const [bx,by]=p;if(env.sea(bx,by)<0||env.coast(bx,by)>.35)continue;
    const [px,py]=env.toScreen(bx,by);if(px<-M||py<-M||px>w+M||py>h+M)continue;const inside=px>-12&&py>-12&&px<w+12&&py<h+12;if(inside){if(!fresh)continue;const H=env.heightAt(px,py);if(H<0){freshTill=Math.max(freshTill,now+1200);continue;}if(H>0)continue;}
    if(!freeHex(q,r,null,null))continue;const sh=env.shore(bx,by),near=!!sh&&sh[0]<10,rnd=hash3(ci,cj,13),kind=near?(rnd<.7?'boat':rnd>.9?'ship':''):(rnd<.3?'ship':rnd<.42?'boat':'');if(!kind){cool.set(key,now+6e5);continue;}
    boats.push({key,kind,v:Math.floor(hash3(ci,cj,16)*SHEETS[kind].n),q,r,q2:q,r2:r,A:p,B:null,d:-1,t:0,wait:0,x:bx,y:by,hx:1,hy:0,sp:kind==='ship'?3.2+hash3(ci,cj,17):4+2.5*hash3(ci,cj,17),ph:hash3(ci,cj,15)*6.28,tack:hash3(ci,cj,14)<.5?-1:1,tackAt:now+6000+hash3(ci,cj,18)*20000,heel:hash3(ci,cj,19)<.6,age:0,stuck:0,wk:0,fk:-1,c:null,ck:''});}
   if(cool.size>400)for(const [k2,t] of cool)if(t<now)cool.delete(k2);}
  const keep=[];for(const b of boats){b.age+=dt;const ship=b.kind==='ship';if(b.still){keep.push(b);continue;}
   if(!b.B){if(now>=b.wait)choose(b,now);}
   if(b.B){b.t+=b.sp*set.m*dt*u/(Math.hypot(b.B[0]-b.A[0],b.B[1]-b.A[1])||1);if(b.t>=1){b.q=b.q2;b.r=b.r2;b.A=b.B;b.x=b.A[0];b.y=b.A[1];choose(b,now);}else{b.x=b.A[0]+(b.B[0]-b.A[0])*b.t;b.y=b.A[1]+(b.B[1]-b.A[1])*b.t;}}
   const [sx,sy]=env.toScreen(b.x,b.y);if(b.age>2&&(sx<-M-60||sy<-M-60||sx>w+M+60||sy>h+M+60))continue;
   const H=env.heightAt(sx,sy);if(H>0||H===0&&env.sea(b.x,b.y)<0){b.stuck+=dt;if(b.stuck>.8){cool.set(b.key,now+30000);continue;}}else if(H===0)b.stuck=0;
   // the wake: a dot off each quarter, drifting apart; and now and then one at the bow
   b.wk+=dt;if(b.B&&b.wk>(ship?.16:.26)&&H===0){b.wk=0;const back=(ship?17:6)*set.m*u,wd=(ship?2.5:1)*set.m*u;for(const side of [1,-1])WAKE.push({x:b.x-b.hx*back-b.hy*side*wd,y:b.y-b.hy*back+b.hx*side*wd,vx:-b.hy*side*(ship?1.6:1.1)*u,vy:b.hx*side*(ship?1.6:1.1)*u,age:0,life:(ship?5:3)+R()*1.5,n:(R()*8)|0});
    if(R()<.4){const fw=(ship?19:7)*set.m*u;WAKE.push({x:b.x+b.hx*fw,y:b.y+b.hy*fw,vx:0,vy:0,age:0,life:.3+R()*.3,n:0});}}
   keep.push(b);}boats=keep;
  const kw=[];for(const q of WAKE){q.age+=dt;if(q.age>q.life)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;kw.push(q);}WAKE=kw;}
 // ---- Aircraft (the author, 17 Nov 2026: "We should add at least a few airplanes. A balloon, a jetliner, and a signage airplane. They're rare."). Under the birds-and-clouds tick. At
 // most one at a time, and for most of the time none: the next is due forty seconds to two minutes after the last has gone. A jetliner flies high, fast and straight; a balloon drifts
 // slowly with the wind; a banner plane flies low along a coast (only when one is near the middle of the view), keeping a few hexagons off it. Each is a place on the ground, a heading
 // and a height in picture pixels: it is drawn that much up and half as much to the left of its place (as the clouds are of their shadows), and its outline darkens the ground at the
 // place itself. Sprites from the splat session's sheet aircraft.png/.json (frames jet<i>@<k>, banner<i>@<k>, balloon<i>@<k>; the boats' sizes and headings; ax, ay the middle of the craft), drawn in the map's own pixels.
 // Like a boat it keeps through zooms and pans while in sight, and through a rearrangement by its place in the file's frame.
 const AIRK={jet:{alt:48,sp:19},balloon:{alt:28,sp:2.2},banner:{alt:17,sp:5.5}}; // (height and speed in pixels of the sheet's 1x size)
 let AIRS=null,airAsk=false,air=null,airRelaid=false,wantAir='',nextAir=performance.now()+20000+R()*40000;
 const loadAir=()=>{if(airAsk||!env.sprite)return;airAsk=true;env.sprite('aircraft-shadow').then(r=>{SHAD.air=r;},()=>{});if(env.optional)env.optional('aircraft-lights').then(r=>{if(r)LITES.air=r;});env.sprite('aircraft').then(([j,im])=>{const J=j['2']||j['1']||{},sil=new Map();AIRS={};for(const k of ['jet','balloon','banner']){let n=0;while(J[k+n+'@0'])n++;AIRS[k]={j,im,n,sil};}},()=>{});};
 const airName=a=>{if(a.kind==='balloon')return 'balloon'+a.v+'@0';const v=env.vec(a.hx,a.hy),want=Math.atan2(-v[1]/SE,v[0])/(Math.PI/6)-1;let dk=want-a.fk;dk-=Math.round(dk/12)*12;if(a.fk<0||Math.abs(dk)>.68)a.fk=((Math.round(want)%12)+12)%12;return a.kind+a.v+'@'+a.fk;};
 function fly(now,dt,w,h,g,pcss){if(!an('aircraft')){air=null;return;}const set=env.spriteSet?env.spriteSet():null;if(!env.file||!env.unfile)return;if(!AIRS){loadAir();return;}
  if(airRelaid){airRelaid=false;if(air){const p=air.f&&env.unfile(air.f[0],air.f[1]),p2=air.f&&env.unfile(air.f[0]+air.fd[0],air.f[1]+air.fd[1]);if(!p||!p2)air=null;else{air.x=p[0];air.y=p[1];[air.hx,air.hy]=norm(p2[0]-p[0],p2[1]-p[1]);}}}
  if(!set)return; /* (too far out to show one: it waits where it is) */ const u=g*pcss;
  if(!air){if(now<nextAir)return;nextAir=now+40000+R()*80000;const [cx0,cy0]=env.toGround(w/2,h/2),sh=env.shore(cx0,cy0),coast=!!sh&&sh[0]<22&&AIRS.banner.n>0,r=R();
   let kind=wantAir||(coast&&r<.3?'banner':r<.62?'jet':'balloon');wantAir='';if(!AIRS[kind]||!AIRS[kind].n)kind=['jet','balloon','banner'].find(k2=>AIRS[k2].n);if(!kind)return;
   let hx,hy,px=cx0,py=cy0;if(kind==='banner'&&sh){const sgn=R()<.5?1:-1;hx=-sh[2]*sgn;hy=sh[1]*sgn;px+=sh[1]*(sh[0]-3);py+=sh[2]*(sh[0]-3);}else if(kind==='balloon'){const fl=env.flow(cx0,cy0,false);hx=fl[0];hy=fl[1];}else{const an=R()*6.2832;hx=Math.cos(an);hy=Math.sin(an);}
   // it comes in from just outside the window, on a line that passes near the middle (the banner plane: along the coast)
   const v=norm(...env.vec(hx,hy)),[qx,qy]=env.toScreen(px,py),far=(Math.abs(v[0])*w+Math.abs(v[1])*h)/2+70,off=kind==='banner'?0:(R()-.5)*Math.min(w,h)*.5,K=AIRK[kind],[x,y]=env.toGround(qx-v[0]*far-v[1]*off,qy-v[1]*far+v[0]*off+K.alt*set.m*pcss*.5);
   air={kind,v:Math.floor(R()*AIRS[kind].n),x,y,hx,hy,alt:K.alt,sp:K.sp,age:0,fk:-1,f:null,fd:[1,0]};}
  const a=air;a.age+=dt;
  if(a.kind==='banner'){const s2=env.shore(a.x,a.y);if(s2){const sg=(-s2[2]*a.hx+s2[1]*a.hy)>=0?1:-1,[tx,ty]=norm(-s2[2]*sg+s2[1]*(s2[0]-3)*.2,s2[1]*sg+s2[2]*(s2[0]-3)*.2),a0=Math.atan2(a.hy,a.hx);let da=Math.atan2(ty,tx)-a0;da-=Math.round(da/6.2832)*6.2832;const a1=a0+Math.max(-.3*dt,Math.min(.3*dt,da));a.hx=Math.cos(a1);a.hy=Math.sin(a1);}}
  else if(a.kind==='balloon'){const fl=env.flow(a.x,a.y,false);[a.hx,a.hy]=norm(a.hx+(fl[0]-a.hx)*.02,a.hy+(fl[1]-a.hy)*.02);}
  /* (23 Nov 2026, the author: "I just saw an airplane heading up but moving diagonally. Make sure the objects move according to the art they are showing, only one of the 12 clock directions". A craft's picture is the nearest of twelve headings, and on the flattened ground half a step of heading shows as a quarter turn of path near the vertical. So it now flies along the heading of the picture it shows: a jet's own heading is set to it; the banner plane still steers by the coast and goes the way its picture points.) */
  let mx=a.hx,my=a.hy;if(a.kind!=='balloon'){airName(a);const v0=env.vec(1,0),al=(a.fk+1)*Math.PI/6-Math.atan2(-v0[1]/SE,v0[0]);mx=Math.cos(al);my=Math.sin(al);if(a.kind==='jet'){a.hx=mx;a.hy=my;}}
  const st=a.sp*set.m*dt*u;a.x+=mx*st;a.y+=my*st;const f=env.file(a.x,a.y),f2=env.file(a.x+mx,a.y+my);if(f&&f2){a.f=f;a.fd=[f2[0]-f[0],f2[1]-f[1]];}
  const [sx,sy]=env.toScreen(a.x,a.y),lift=a.alt*set.m*pcss;if(a.age>6&&(sx<-160||sx>w+160+lift||sy<-160||sy>h+160+lift))air=null;}
 function drawAir(){if(!air||!AIRS||!boatSet)return;const A=AIRS[air.kind],J=A.j[boatSet.name];if(!J)return;const name=airName(air),f=J[name];if(!f)return;const [sx,sy]=env.toScreen(air.x,air.y),alt=air.alt*boatSet.m+(air.kind==='balloon'?Math.round(Math.sin(performance.now()/1400)*1.5):0),n=NX(sx)-Math.floor(f.ax),m=NY(sy)-Math.floor(f.ay);
  let sil=A.sil.get(boatSet.name+name);if(!sil){sil=document.createElement('canvas');sil.width=f.w;sil.height=f.h;const g2=sil.getContext('2d');g2.drawImage(A.im,f.x,f.y,f.w,f.h,0,0,f.w,f.h);g2.globalCompositeOperation='source-in';g2.fillStyle=SHADE;g2.fillRect(0,0,f.w,f.h);A.sil.set(boatSet.name+name,sil);}
  const s3=LT.m==='night'?null:shadowOf('air',boatSet.name,name),v=SUNV[sunKey()];
  if(owns){if(s3&&s3.f)shPut(s3.im,s3.f,NX(sx)+Math.round(v[0]*alt)-Math.round(s3.f.ax),NY(sy)+Math.round(v[1]*alt)-Math.round(s3.f.ay));else shPut(sil,{x:0,y:0,w:f.w,h:f.h},n+Math.round(v[0]*alt),m+Math.round(v[1]*alt));}
  else if(LT.m!=='night'){sc.imageSmoothingEnabled=false;if(s3&&s3.f){const a=NX(sx)+Math.round(v[0]*alt)-Math.round(s3.f.ax),b2=NY(sy)+Math.round(v[1]*alt)-Math.round(s3.f.ay);sc.globalAlpha=.3;sc.drawImage(s3.im,s3.f.x,s3.f.y,s3.f.w,s3.f.h,LX(a),LY(b2),LX(a+s3.f.w)-LX(a),LY(b2+s3.f.h)-LY(b2));}else{sc.globalAlpha=.75;sc.drawImage(sil,LX(n+Math.round(v[0]*alt)),LY(m+Math.round(v[1]*alt)),LX(n+f.w)-LX(n),LY(m+f.h)-LY(m));}sc.globalAlpha=1;}
  const shadedA=LT.m!=='night'&&clouds.length>0&&alt<CLOUD_H&&inShade(LX(NX(sx)+Math.round(v[0]*alt)),LY(NY(sy)+Math.round(v[1]*alt)));
  const n2=n,m2=m-alt;cx.drawImage(tinted(A.im,shadedA?shadeLT():LT),f.x,f.y,f.w,f.h,LX(n2),LY(m2),LX(n2+f.w)-LX(n2),LY(m2+f.h)-LY(m2));
  if(LT.m==='night'){const S=LITES.air,lf=S&&S[0][boatSet.name]&&S[0][boatSet.name][name];if(lf)cx.drawImage(S[1],lf.x,lf.y,lf.w,lf.h,LX(n2),LY(m2),LX(n2+f.w)-LX(n2),LY(m2+f.h)-LY(m2));else{cx.fillStyle=LAMP;for(const [x,y] of lampsOf(A.im,f,'air'+boatSet.name+name,false)){const X=LX(n2+x),Y=LY(m2+y);cx.fillRect(X,Y,LX(n2+x+1)-X,LY(m2+y+1)-Y);}}}}
 // The shadow a boat casts on the water (the author, 17 Nov 2026: "boats should both have a shadow side and cast shadows themselves"): the sun stands to the upper left, as in the tiles, so
 // each pixel of the boat, so many above the waterline, darkens the water that much to the right and a little down of its foot. Made once for each frame of the sheet.
 const SHX=.75,SHY=.28,shadeOf=(S,set,name,f)=>{let sh=S.sh.get(set+name);if(sh)return sh;const tc=document.createElement('canvas');tc.width=f.w;tc.height=f.h;const tg=tc.getContext('2d',{willReadFrequently:true});tg.drawImage(S.im,f.x,f.y,f.w,f.h,0,0,f.w,f.h);
  const px=tg.getImageData(0,0,f.w,f.h).data,ay=Math.floor(f.ay),ex=Math.ceil(ay*SHX)+2,ey=Math.ceil(ay*SHY)+1,c=document.createElement('canvas');c.width=f.w+ex;c.height=f.h+ey;const g=c.getContext('2d');g.fillStyle='#16224e';
  for(let r=0;r<f.h;r++)for(let q=0;q<f.w;q++)if(px[(r*f.w+q)*4+3]>128){const hb=Math.max(0,ay-r);g.fillRect(Math.round(q+hb*SHX),Math.round(Math.max(r,ay)+hb*SHY),2,1);}
  sh={c,ex,ey};S.sh.set(set+name,sh);return sh;};
 // A boat's picture with what is hidden cut away: each of its pixels is so many above the waterline, and is hidden where the map's picture stands higher than that there; its shadow shows
 // on open water only. Made again only when the boat has moved a picture pixel over the map, turned, or more of the picture's heights have come in.
 const bs=document.createElement('canvas'),bsg=bs.getContext('2d');
 function drawBoats(d,cp,CX,CY,w,h){if(!SHEETS||!boatSet||!boats.length)return;const mv=env.maskVer?env.maskVer():0,now=performance.now()/1000, /* (cp: a picture pixel in CSS pixels; CX, CY: the CSS place of a lattice column or row) */ moving=!!(env.moving&&env.moving());
  for(const b of boats){const S=SHEETS[b.kind],name=frameOf(b),f=S.j[boatSet.name]&&S.j[boatSet.name][name];if(!f)continue;const [sx,sy]=env.toScreen(b.x,b.y);if(sx<-120||sy<-90||sx>w+90||sy>h+90)continue;
   const shaded=LT.m!=='night'&&clouds.length>0&&inShade(sx*d,sy*d),X=NX(sx)-Math.floor(f.ax),Y=NY(sy)-Math.floor(f.ay)+(b.kind==='boat'&&Math.sin(now*1.9+b.ph)>.55?1:0),key=name+'|'+X+'|'+Y+'|'+cp.toFixed(3)+'|'+mv+'|'+LT.m+LT.things+(SHAD[b.kind]?1:0)+(LITES[b.kind]?1:0)+(owns?'o':'')+(shaded?'s':'');
   if(key!==b.ck&&!(moving&&b.c&&b.cn===name)){b.ck=key;b.cn=name; /* (while the map is being moved the cut-out is kept as it is: it moves with the map) */ const c=b.c||(b.c=document.createElement('canvas')),s3=LT.m==='night'||owns?null:shadowOf(b.kind,boatSet.name,name),old=s3||LT.m==='night'||owns?null:shadeOf(S,boatSet.name,name,f);
    // the cut-out holds the boat and its shadow: its corner is (ox, oy) from the sprite's own
    let ox=0,oy=0,cw=f.w,ch=f.h,sxo=0,syo=0;if(s3&&s3.f){sxo=Math.floor(f.ax)-Math.round(s3.f.ax);syo=Math.floor(f.ay)-Math.round(s3.f.ay);ox=Math.min(0,sxo);oy=Math.min(0,syo);cw=Math.max(f.w,sxo+s3.f.w)-ox;ch=Math.max(f.h,syo+s3.f.h)-oy;}else if(old){cw=f.w+old.ex;ch=f.h+old.ey;}
    c.width=cw;c.height=ch;b.ox=ox;b.oy=oy;const g2=c.getContext('2d');
    if(s3&&s3.f){g2.globalAlpha=.3;g2.drawImage(s3.im,s3.f.x,s3.f.y,s3.f.w,s3.f.h,sxo-ox,syo-oy,s3.f.w,s3.f.h);g2.globalAlpha=1;}else if(old){g2.globalAlpha=.34;g2.drawImage(old.c,0,0);g2.globalAlpha=1;}
    if(s3&&s3.f||old)for(let r=0;r<ch;r++){const py=CY(Y+oy+r+.5);let run=-1;for(let q=0;q<=cw;q++){const hide=q<cw&&env.heightAt(CX(X+ox+q+.5),py)!==0;if(hide){if(run<0)run=q;}else if(run>=0){g2.clearRect(run,r,q-run,1);run=-1;}}} /* (a shadow shows on open water only) */
    bs.width=f.w;bs.height=f.h;bsg.drawImage(tinted(S.im,shaded?shadeLT():LT),f.x,f.y,f.w,f.h,0,0,f.w,f.h);let left=0;
    for(let r=0;r<f.h;r++){const up=Math.max(0,Math.floor(f.ay)-r)*cp+.75*cp,py=CY(Y+r+.5);let run=-1;for(let q=0;q<=f.w;q++){let hide=false;if(q<f.w){const H=env.heightAt(CX(X+q+.5),py);hide=H<0||H>up;}if(hide){if(run<0)run=q;}else{if(run>=0){bsg.clearRect(run,r,q-run,1);left-=q-run;run=-1;}if(q<f.w)left++;}}}
    if(LT.m==='night'){const gl=bsg.globalCompositeOperation;bsg.globalCompositeOperation='source-atop';nightLights(bsg,b.kind,boatSet.name,name,S.im,f,0,0,1);bsg.globalCompositeOperation=gl;} /* (only on what of the boat is not hidden) */
    g2.drawImage(bs,-ox,-oy);b.vis=left>0;}
   if(owns&&b.vis){const q=shadowOf(b.kind,boatSet.name,name);if(q&&q.f)shPut(q.im,q.f,X+Math.floor(f.ax)-Math.round(q.f.ax),Y+Math.floor(f.ay)-Math.round(q.f.ay));}
   if(b.vis){const x0=LX(X+(b.ox||0)),y0=LY(Y+(b.oy||0));cx.drawImage(b.c,x0,y0,LX(X+(b.ox||0)+b.c.width)-x0,LY(Y+(b.oy||0)+b.c.height)-y0);}}}
 // Spray: where a rock stands in the sea (env.rocks: the cliff coasts' rocks and each lighthouse's), the water is
 // thrown up every few seconds, and at once when a swell line reaches it: a burst of pixels that fly up and fall
 // back (the author: "waves splashing on the rocks ... little pixels going up, splashing water up").
 let SPRAY=[];const due=new Map();
 // A cloud is made once as a small picture from a few ovals: white, a pale blue-grey belly, ragged where it thins.
 // Its shadow is handed to the map as the ovals.
 const mkCloud=()=>{let cw=Math.round(70+R()*110),ch=Math.round(cw*(.34+R()*.14));const k=document.createElement('canvas'),y=k.getContext('2d');let ov=[];for(let i=0;i<5;i++)ov.push([cw*(.2+R()*.6),ch*(.3+R()*.4),cw*(.16+R()*.2),ch*(.26+R()*.24)]);
  // The picture is as large as the ovals reach, with a pixel to spare (the author, 23 Nov 2026: "here's an old bug: clouds are being clipped on the side"): the ovals are laid about a box of
  // cw by ch but reach out of it on every side, by up to a sixth of its width and a fifth of its height, and a picture of just that box cut the cloud and its shadow off straight there.
  {const x0=Math.floor(Math.min(...ov.map(o=>o[0]-o[2])))-1,y0=Math.floor(Math.min(...ov.map(o=>o[1]-o[3])))-1,x1=Math.ceil(Math.max(...ov.map(o=>o[0]+o[2])))+1,y1=Math.ceil(Math.max(...ov.map(o=>o[1]+o[3])))+1;ov=ov.map(([ox,oy,rx,ry])=>[ox-x0,oy-y0,rx,ry]);cw=x1-x0;ch=y1-y0;k.width=cw;k.height=ch;}
  const val=(i,j)=>{let v=0;for(const [ox,oy,rx,ry] of ov)v=Math.max(v,1-Math.hypot((i-ox)/rx,(j-oy)/ry));return v;};
  for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const v=val(i,j);if(!(v>.16||(v>.04&&(i+j)%2===0)))continue;const below=val(i,j+3),belly=below<.1||(below<.22&&(i+j)%2===0);y.fillStyle=belly?'#c9d8ea':val(i,j-2)<.12?'#ffffff':'#f3f7fc';y.fillRect(i,j,1,1);}
  // its shadow is its own silhouette: the very pixels of the cloud, solid, so it is hard-edged and ragged as the cloud is and cut nowhere (the author, 18 Nov 2026: "Clouds's shadow
  // aren't pixelated, and their whole left side seems clipped": it had been the ovals, smooth, and larger than the cloud's picture, whose box cuts the cloud itself flat)
  {const m=document.createElement('canvas'),g=m.getContext('2d');m.width=cw;m.height=ch;g.drawImage(k,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,cw,ch);k.sh=m;k.sx0=0;k.sy0=0;}
  k.ov=ov;return k;};
 const clearAll=()=>{cx.clearRect(0,0,cv.width,cv.height);sc.clearRect(0,0,cs.width,cs.height);};
 const reset=hard=>{shWas='';shVer++;shx.clearRect(0,0,shc.width,shc.height);if(hard){boats=[];air=null;}else{relaid=true;airRelaid=true;}WAKE=[];freshTill=performance.now()+4000;W=[];F=[];SPRAY=[];due.clear();glit=null;clouds=[];flocks=[];PTS=[];SPTS=[];clearAll();};
 // ---- the rules, twelve times a second
 // Each moving thing has its own switch on the page (env.an(name): waves, foam, wakes, boats, birds, clouds, aircraft here; the viewer itself answers for rivers and warp), so one can be put off alone, to look or to find a fault.
 const an=n=>!env.an||env.an(n);
 function step(now,dt){const w=innerWidth,h=innerHeight,g=env.gpp(),cur=env.currents(),M=60,pcss=env.pix(),pts=[],spts=[];if(!an('waves')){W=[];glit=null;}
  // born: up to a number that goes with the window, tried at random places
  const want=an('waves')?Math.round(w*h/2300):0;for(let t=0;t<50&&W.length<want;t++){const sx=-M+R()*(w+2*M),sy=-M+R()*(h+2*M),[x,y]=env.toGround(sx,sy),k=env.sea(x,y);if(k<0)continue;const r=ROUGH[k]??.5;if(R()>r)continue;const f=env.coast(x,y);if(f<0||f>.3)continue;if(env.open&&!env.open(sx,sy))continue;
   const fl=env.flow(x,y,cur);W.push({x,y,ax:fl[0],ay:fl[1],len:r<.45?1:1+Math.floor(R()*(1+5*r*r)),age:0,life:3+R()*6,sp:3+11*r*(.6+.8*fl[2]),ph:R()*6.28,r,cap:r>.7&&R()<.5});}
  // swell off every shore in sight
  {let ns=0;for(const p of W)if(p.shore)ns++;const wantS=Math.round(want*.22),near=(sx,sy)=>{for(const q of W)if(q.shore&&Math.abs(q.sx-sx)<34&&Math.abs(q.sy-sy)<14)return true;return false;};
   for(let t=0;t<70&&ns<wantS;t++){const sx=-M+R()*(w+2*M),sy=-M+R()*(h+2*M),[x,y]=env.toGround(sx,sy),k=env.sea(x,y);if(k<0)continue;const s=env.shore(x,y);if(!s)continue;const dpx=s[0]/g;if(dpx<30||dpx>75||near(sx,sy))continue;if(env.open&&!env.open(sx,sy))continue;
    const r=ROUGH[k]??.5;if(R()>.35+.65*r)continue;W.push({x,y,ax:s[1],ay:s[2],sx,sy,len:r<.45?3:6,age:0,life:99,sp:3+9*r,ph:R()*6.28,r,shore:1,full:6+(24+R()*30)*r**1.2});ns++;}}
  // What stands in the sea (rocks, stacks, ice): a wave does not pass through it. It breaks against it, and no
  // crest is drawn across it (the author: "Waves should splash on these rocks not cross under/over it").
  const solids=[];if(env.rocks)for(const o of env.rocks()){const [sx,sy]=env.toScreen(o[0],o[1]);if(sx>-30&&sy>-30&&sx<w+30&&sy<h+30)solids.push([sx,sy,o]);}
  const hitAt=(sx,sy)=>{for(const q of solids)if(Math.abs(sx-q[0])<8*pcss&&sy-q[1]<3*pcss&&q[1]-sy<9*pcss)return q;return null;};
  // drift, shoal, break
  const keep=[];for(const p of W){const f=env.coast(p.x,p.y);if(f<0||env.sea(p.x,p.y)<0&&f<.25)continue;const fl=env.flow(p.x,p.y,cur);let tx=fl[0],ty=fl[1],t=0;
   const s=env.shore(p.x,p.y),dpx=s?s[0]/g:1e9;if(s&&dpx<70){t=Math.min(1,(70-dpx)/50);if(p.shore){t=1;tx=s[1];ty=s[2];}else [tx,ty]=norm(tx*(1-t)+s[1]*t*1.8,ty*(1-t)+s[2]*t*1.8);}else if(p.shore){if(p.age>3)continue;}
   [p.ax,p.ay]=norm(p.ax+(tx-p.ax)*.3,p.ay+(ty-p.ay)*.3);p.t=t;const v=p.sp*(1-.4*t)*dt*g,wasX=p.x,wasY=p.y;p.x+=p.ax*v;p.y+=p.ay*v;p.age+=dt;let ashore=false;if(p.shore){if(p.len<p.full)p.len+=dt*14;}else if(t>0&&p.len<4+8*t)p.len+=dt*4;
   {const [sx,sy]=env.toScreen(p.x,p.y),q=hitAt(sx,sy);if(env.heightAt&&env.heightAt(sx,sy)>0){if(!p.shore&&t<.3)continue;p.x=wasX;p.y=wasY;ashore=true;} /* (the picture's own coast: a swell line breaks there, a wavelet of the open sea just ends) */ if(q){if(!q[2].ice)due.set(Math.round(q[2][0]*8)+','+Math.round(q[2][1]*8),0);for(let i=0,nf=Math.round(1+5*p.r);i<nf;i++)F.push({x:p.x+(R()-.5)*g*7,y:p.y+(R()-.5)*g*7,vx:(R()-.5)*g*(4+12*p.r),vy:(R()-.5)*g*(4+12*p.r),age:0,life:.5+R()*.6});continue;}}
   if(ashore||f>=.4||dpx<2.5){const rr=p.r??.5,n=Math.max(2,Math.round(p.len/3*(.5+1.5*rr))),cxg=-p.ay,cyg=p.ax,kick=2+7*rr;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*g*pcss*3/(.5+1.5*rr);F.push({x:p.x+cxg*o,y:p.y+cyg*o,vx:(p.ax*(.2+.5*rr)+cxg*(R()-.5)*2.6)*g*kick,vy:(p.ay*(.2+.5*rr)+cyg*(R()-.5)*2.6)*g*kick,age:0,life:(.5+R()*1.2)*(.6+.9*rr)});}continue;}
   if(t===0&&p.age>p.life){if(p.cap)for(let i=0;i<3;i++)F.push({x:p.x+(R()-.5)*g*6,y:p.y+(R()-.5)*g*4,vx:p.ax*g*4,vy:p.ay*g*4,age:0,life:.4+R()*.5});continue;}keep.push(p);}W=keep;
  // join: open-sea wavelets close together that head the same way become one longer streak
  {const cell=new Map();for(const p of W){const [sx,sy]=env.toScreen(p.x,p.y);p.sx=sx;p.sy=sy;const key=(sx>>4)*4096+(sy>>4),o=cell.get(key);if(o&&!o.dead&&!o.shore&&!p.shore&&o.ax*p.ax+o.ay*p.ay>.8&&Math.hypot(o.sx-sx,o.sy-sy)<9){[o.ax,o.ay]=norm((o.ax+p.ax)/2,(o.ay+p.ay)/2);if(o.len<16){o.len=Math.min(16,o.len+p.len*.7);o.life=Math.max(o.life,p.life);o.age=Math.min(o.age,p.age);p.dead=true;}}else cell.set(key,p);}W=W.filter(p=>!p.dead);}
  // the lit points: each wavelet's crest, laid out on the ground
  const st=g*pcss;for(const p of W){if(p.sx<-60||p.sy<-60||p.sx>w+60||p.sy>h+60)continue;const t=p.t||0;
   if(p.shore||t>.5){for(const [back,part,c0] of (p.r>=.75&&p.shore?[[0,1,WHITE],[4,.6,PALE]]:[[0,1,WHITE]])){const half=Math.round(p.len*part/2),x0=p.x-p.ax*back*st,y0=p.y-p.ay*back*st;if(back&&env.sea(x0,y0)<0)continue;pts.push([x0,y0,c0]);for(const side of [1,-1]){let x=x0,y=y0,ux=p.ax,uy=p.ay;for(let i=1;i<=half;i++){if(i%3===1){const s=env.shore(x,y);if(!s)break;ux=s[1];uy=s[2];}x+=-uy*side*st;y+=ux*side*st;if(env.coast(x,y)>.44)break;if(solids.length&&hitAt(...env.toScreen(x,y)))break;pts.push([x,y,i>half-2?PALE:c0]);}}}continue;}
   if(Math.sin(p.age*2.3+p.ph)<-.25)continue;const n=Math.max(1,Math.round(p.len)),u=p.age/p.life,c=u>.2&&u<.75?WHITE:PALE;for(let i=0;i<n;i++){if(n>4&&((i*7+(p.ph*10|0))%5)===0)continue;const o=(i-(n-1)/2)*st;pts.push([p.x+p.ax*o,p.y+p.ay*o,c]);}}
  if(!an('foam'))F=[];
  {const keepF=[];for(const q of F){q.age+=dt;if(q.age>q.life)continue;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.86;q.vy*=.86;pts.push([q.x,q.y,q.age>q.life*.65?PALE:WHITE]);keepF.push(q);}F=keepF;}
  // spray on the rocks
  if(env.rocks){if(due.size>600)due.clear();for(const [sx,sy,o] of solids){if(o.ice)continue;const x=o[0],y=o[1];const key=Math.round(x*8)+','+Math.round(y*8);let t=due.get(key);if(t===undefined){t=now+R()*3000;due.set(key,t);}
    let hit=now>t;if(!hit)for(const p of W)if(p.shore&&Math.abs(p.sx-sx)<9&&Math.abs(p.sy-sy)<7){hit=now>t-1500;break;}
    if(hit){const rr=ROUGH[env.sea(x,y)]??.5,up=.55+.75*rr;due.set(key,now+(1800+R()*2800)/(.45+1.1*rr));const n=Math.round((6+R()*6)*(.35+1.2*rr));for(let i=0;i<n;i++)SPRAY.push({x,y,ox:(R()-.5)*5,oy:-1,vx:(R()-.5)*30*up,vy:-(26+R()*34)*up,age:0,life:(.55+R()*.5)*up});for(let i=0;i<4;i++)F.push({x:x+(R()-.5)*g*9,y:y+(R()-.5)*g*9,vx:(R()-.5)*g*8,vy:(R()-.5)*g*8,age:0,life:.6+R()*.6});}}
   const keepS=[];for(const q of SPRAY){q.age+=dt;if(q.age>q.life)continue;q.vy+=95*dt;q.ox+=q.vx*dt;q.oy+=q.vy*dt;if(q.oy>1)continue;const [sx,sy]=env.toScreen(q.x,q.y),[gx,gy]=env.toGround(sx+q.ox*pcss,sy+q.oy*pcss);pts.push([gx,gy,q.age>q.life*.6?PALE:WHITE]);keepS.push(q);}SPRAY=keepS;}
  // clouds: one comes in from upwind every half minute or so and crosses
  const cloudsOn=an('clouds'),birdsOn=an('birds');if(!cloudsOn)clouds=[];if(!birdsOn)flocks=[];
  if(cloudsOn&&now>nextCloud&&clouds.length<2){const [x0,y0]=env.toGround(w/2,h/2),fl=env.flow(x0,y0,false),[dx,dy]=norm(...env.vec(fl[0],fl[1])),far=Math.hypot(w,h)/2+70,off=(R()-.5)*Math.min(w,h)*.7,[x,y]=env.toGround(w/2-dx*far-dy*off,h/2-dy*far+dx*off);clouds.push({x,y,ux:fl[0],uy:fl[1],cv:mkCloud(),age:0});nextCloud=now+18000+R()*30000;}
  clouds=clouds.filter(c=>{c.age+=dt;c.x+=c.ux*18*dt*g;c.y+=c.uy*18*dt*g;const [sx,sy]=env.toScreen(c.x,c.y);return !(c.age>8&&(sx<-400||sy<-300||sx>w+400||sy>h+300));});
  // birds: a small flock crosses in a loose wedge, wings beating
  if(birdsOn&&now>nextFlock&&flocks.length<4){const an=R()*6.28,dx=Math.cos(an),dy=Math.sin(an)*.6,far=Math.hypot(w,h)/2+40,[x,y]=env.toGround(w/2-dx*far+(R()-.5)*w*.5,h/2-dy*far+(R()-.5)*h*.5),n=2+Math.floor(R()*3),bs=[],[kd,la]=env.where?env.where(...env.toGround(w/2,h/2)):[-1,0],jungle=(kd===8||kd===9)&&Math.abs(la)<24,cold=Math.abs(la)>52,pick=()=>jungle?BRIGHT[Math.floor(R()*BRIGHT.length)]:cold?(R()<.6?['#8f98a6','#737c8a']:['#2b2e35','#1d2026']):['#ffffff','#d5dde8'];
   const col=pick(); // birds of a feather: one colour to a flock
   for(let i=0;i<n;i++){const row=Math.ceil(i/2),side=i%2?1:-1;bs.push([-row*12+R()*4,side*row*9+R()*4,R()*6.28,col]);}flocks.push({x,y,dx,dy,bs,age:0});nextFlock=now+3000+R()*5000;}
  {const keepB=[];for(const f of flocks){f.age+=dt;const [sx0,sy0]=env.toScreen(f.x,f.y),sx=sx0+f.dx*26*dt,sy=sy0+f.dy*26*dt;[f.x,f.y]=env.toGround(sx,sy);if(f.age>6&&(sx<-80||sy<-80||sx>w+80||sy>h+80))continue;const l=Math.hypot(f.dx,f.dy)||1,ux=f.dx/l,uy=f.dy/l;
    for(const [a,b,ph,col] of f.bs){const bx=sx+(ux*a-uy*b)*pcss,by=sy+(uy*a+ux*b)*pcss+Math.sin(f.age*1.7+ph)*1.5,wg=WING[Math.floor(f.age*7+ph)%4];for(const [px,py] of wg){const [x,y]=env.toGround(bx+px*pcss,by+py*pcss);pts.push([x,y,col[Math.abs(px)>2?1:0],1]);const [xs,ys]=env.toGround(bx+(px+7)*pcss,by+(py+11)*pcss);spts.push([xs,ys]);}}keepB.push(f);}flocks=keepB;}
  // sun glitter, now and then: for some seconds a patch of open water twinkles
  if(!glit&&now>nextGlit&&an('waves')){const sx=R()*w,sy=R()*h,[x,y]=env.toGround(sx,sy);if(env.sea(x,y)>=0&&env.coast(x,y)<.1)glit={x,y,t0:now,dur:5000+R()*5000,rad:70+R()*90};nextGlit=now+(glit?14000+R()*20000:1500);}
  if(glit){const u=(now-glit.t0)/glit.dur;if(u>=1)glit=null;else{const a=Math.sin(Math.PI*u),[sx,sy]=env.toScreen(glit.x,glit.y),n=Math.round(26*a);for(let i=0;i<n;i++){const an=R()*6.28,rr=Math.sqrt(R())*glit.rad,[x,y]=env.toGround(sx+Math.cos(an)*rr*1.6,sy+Math.sin(an)*rr*.55);if(env.sea(x,y)>=0&&env.coast(x,y)<.35)pts.push([x,y,R()<.7?WHITE:PALE]);}}}
  // boats, and their wakes among the lit points; and the rare aircraft
  sail(now,dt,w,h,g,pcss);fly(now,dt,w,h,g,pcss);if(!an('wakes'))WAKE=[];for(const q of WAKE){const uu=q.age/q.life;if(uu>.6&&((q.n+Math.floor(q.age*6))&1))continue;pts.push([q.x,q.y,uu>.45?PALE:WHITE]);}
  PTS=pts;SPTS=spts;}
 // ---- the drawing, every frame: the points where the ground now is, in whole picture pixels
 // The light (the author, 18 Nov 2026: "At night/sunset, adapt the colors of the pixel waves also (and the clouds, birds, etc)"). env.light() is '' by day, 'sunset' or 'night'; env.tones()
 // gives the multipliers the map's own light uses, {lit, sh}. Crests, foam, wakes and glitter take the lit tone at sunset and a dim blue-white at night; birds the lit tone at sunset and
 // the shade tone at night; clouds, boats and aircraft are drawn from copies of their pictures multiplied by the same (one copy kept for each light). At night nothing here casts a dark shadow; a boat or an aircraft shows its lit pixels instead (see nightLights).
 let forceM=null; /* (for tests: a light put on this layer alone) */
 const NIGHTSEA=[.45,.55,.8],lightNow=()=>{const m=forceM!==null?forceM:env.light?env.light()||'':'',t=m&&env.tones?env.tones():null,lit=t&&t.lit||[1,1,1],sh=t&&t.sh||[1,1,1];return {m,sea:m==='night'?NIGHTSEA:lit,things:m==='night'?sh:lit};};
 const tintMemo=new Map(),tintOf=(c,mul)=>{const k=c+mul;let v=tintMemo.get(k);if(!v){if(tintMemo.size>400)tintMemo.clear();const n=parseInt(c.slice(1),16);v='rgb('+[(n>>16)&255,(n>>8)&255,n&255].map((x,i)=>Math.round(Math.min(255,x*mul[i]))).join()+')';tintMemo.set(k,v);}return v;};
 const TINTED=new WeakMap(),tinted=(im,LT)=>{if(!LT.m)return im;let t=TINTED.get(im);if(!t){t={};TINTED.set(im,t);}const key=LT.m+LT.things;if(!t[key]){if(Object.keys(t).length>3)for(const k in t)delete t[k];const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='multiply';g.fillStyle='rgb('+LT.things.map(v=>Math.round(Math.min(1,v)*255)).join()+')';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);t[key]=c;}return t[key];};
 let LT={m:'',sea:[1,1,1],things:[1,1,1]};
 // A thing under a cloud's shadow is drawn in the shade (the author, 18 Nov 2026: "Noticed the boat itself is not affected by a cloud shadow ... We can assume all vehicles to have some easy
 // constant flat shape that makes casting shadows easy"). Each is taken as a flat shape at one place: a boat by its anchor, a flying thing by where its own shadow falls (so one above
 // the clouds, CLOUD_H pixels up, is not shaded), a bird by its own shadow's place. If that place lies in a cloud's ovals the whole of it is drawn with the light's shade tone. Not at night.
 const inShade=(x,y)=>{for(const c of clouds){if(!c.ps)continue;for(const [ox,oy,rx,ry] of c.cv.ov)if(((x-c.left-ox*c.ps)/(rx*c.ps))**2+((y-c.top-oy*c.ps)/(ry*c.ps))**2<1)return true;}return false;},
  shadeLT=()=>{const t=env.tones?env.tones():null,sh=t&&t.sh||[.6,.62,.8];return {m:'shade'+LT.m,sea:sh,things:sh};};
 // At night a thing's "shadow" is turned round: not a dark shape on the ground but the pixels of the thing that stay lit (the author, 18 Nov 2026: "at night shadows are reverted, meaning
 // white where lights go. So vehicles should have shadows at night, what they are are just the pixels that should stay lit, like windows, lamps etc"). Where the splat session's sheet of
 // lit pixels is in (<name>-lights.png/.json, the sprite sheet's own frames: every pixel drawn there is laid over the darkened sprite as it is) that is used. Until then a stand-in: a
 // warm lamp at the top of the frame (a masthead, a bridge, a tail, a balloon's crown) and, on a ship, two more along the deck. LAMP is the lamps' colour.
 const LAMP='#ffe9a8',LITES={},lampMemo=new Map(),lampsOf=(im,f,key,ship)=>{let L=lampMemo.get(key);if(L)return L;const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,f.x,f.y,f.w,f.h,0,0,f.w,f.h);const px=g.getImageData(0,0,f.w,f.h).data,on=(x,y)=>x>=0&&y>=0&&x<f.w&&y<f.h&&px[(y*f.w+x)*4+3]>128;L=[];
   top:for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++)if(on(x,y)){let x1=x;while(on(x1+1,y))x1++;L.push([(x+x1)>>1,y]);break top;}
   if(ship)for(const fr of [.3,.7]){const x=Math.round(f.w*fr);for(let y=0;y<f.h;y++)if(on(x,y)){L.push([x,y]);break;}}
   if(lampMemo.size>600)lampMemo.clear();lampMemo.set(key,L);return L;};
 const nightLights=(g,kind,size,name,im,f,x0,y0,px1)=>{ // lays the lit pixels of a frame into g with the frame's corner at x0, y0 and px1 canvas pixels a sprite pixel (1 in a cut-out)
   const S=LITES[kind];if(S&&S[0][size]&&S[0][size][name]){const lf=S[0][size][name];g.drawImage(S[1],lf.x,lf.y,lf.w,lf.h,x0,y0,lf.w*px1,lf.h*px1);return;}
   g.fillStyle=LAMP;for(const [x,y] of lampsOf(im,f,kind+size+name,kind==='ship'))g.fillRect(x0+x*px1,y0+y*px1,px1,px1);};
 // The moving things' shadows as one picture for the viewer to lay (the author's oldest fault with them: "the shadow of the airplane is merging with the shadow of the lighthouse, and
 // they're casting a darker shadow. That's not how I want it": a shadow must darken only what the sun reaches, and two shadows on one pixel are simply shadow). When the viewer says it
 // lays shadows itself (env.ownsShadows()), nothing here darkens anything: the clouds' ovals, the boats' and aircraft's shadow frames and the birds' are drawn solid black, all at full
 // strength, on a canvas of their own that is never shown (shadowCanvas(): device pixels, the size of the others; null when there is none, or at night), at the very places they were
 // drawn before. The viewer cuts it by "not already in shadow" and lays its one shade tone. shadowStamp() grows whenever that picture has changed (and env.shadowsChanged() is called).
 // While the viewer does not own them, everything is drawn as before.
 const shc=document.createElement('canvas'),shx=shc.getContext('2d');let owns=false,shN=0,shK='',shWas='',shVer=0;let forceOwn=null; /* (for tests) */
 const shPut=(im,f,col,row)=>{const x=LX(col),y=LY(row);shx.drawImage(im,f.x,f.y,f.w,f.h,x,y,LX(col+f.w)-x,LY(row+f.h)-y);shN++;shK+=col+','+row+','+f.x+','+f.y+';';};
 const CLOUD_H=40; // how high a cloud stands over its shadow's place, in picture pixels (it was 70, which by the sun's vector put the shadow some 110 pixels from its cloud: too far at the scales where a building is twenty pixels)
 let LX,LY,NX,NY;function draw(){LT=lightNow();owns=!!(forceOwn!==null?forceOwn:env.ownsShadows&&env.ownsShadows())&&LT.m!=='night';shN=0;shK='';if(owns||shWas){if(shc.width!==cv.width||shc.height!==cv.height){shc.width=cv.width;shc.height=cv.height;}shx.setTransform(1,0,0,1,0,0);shx.clearRect(0,0,shc.width,shc.height);shx.imageSmoothingEnabled=false;shx.fillStyle='#000';}const d=window.devicePixelRatio||1,w=innerWidth,h=innerHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=cs.width=Math.round(w*d);cv.height=cs.height=Math.round(h*d);}clearAll();if(env.overlay)env.overlay(cx,d); /* (the viewer's own moving things that lie under the waves: the rivers' dots) */
  // Everything here is drawn in the map's own pixels, on the map's own lattice (the author, 18 Nov 2026: "In the last zooms when we are past the zoom level and all pixels are large, so
  // should be the pixels of fractals and waves etc so it's all consistent"). env.lat() gives the lattice: x0, y0 (where the corner of picture pixel 0,0 is, CSS pixels) and z (a picture
  // pixel's size). A point lights the whole picture pixel it falls in; a boat's or a cloud's pixel is one picture pixel. (A map that gives no lattice gets squares of the nearest whole size.)
  const ps=Math.max(1,Math.round(env.pix()*d)),L=env.lat?env.lat():null;LX=L?n=>Math.round((L.x0+n*L.z)*d):n=>n*ps;LY=L?n=>Math.round((L.y0+n*L.z)*d):n=>n*ps;NX=L?sx=>Math.floor((sx-L.x0)/L.z):sx=>Math.round(sx*d/ps);NY=L?sy=>Math.floor((sy-L.y0)/L.z):sy=>Math.round(sy*d/ps);
  const dot=(g,sx,sy)=>{const n=NX(sx),m=NY(sy),X=LX(n),Y=LY(m);g.fillRect(X,Y,Math.max(1,LX(n+1)-X),Math.max(1,LY(m+1)-Y));};
  let colour='';const open=env.open;for(const [x,y,c,sky] of PTS){const [sx,sy]=env.toScreen(x,y);if(sx<-4||sy<-4||sx>w+4||sy>h+4)continue;if(open&&!sky&&!open(sx,sy))continue;if(sky&&LT.m!=='night'&&clouds.length&&inShade((sx+7*ps/d)*d,(sy+11*ps/d)*d)){cx.fillStyle=tintOf(c,shadeLT().things);colour='';}else if(c!==colour){cx.fillStyle=LT.m?tintOf(c,sky?LT.things:LT.sea):c;colour=c;}dot(cx,sx,sy);}
  sc.fillStyle=SHADE;if(LT.m!=='night'){const g=owns?shx:sc;for(const [x,y] of SPTS){const [sx,sy]=env.toScreen(x,y);dot(g,sx,sy);}if(owns&&SPTS.length){shN+=SPTS.length;const [ax,ay]=env.toScreen(SPTS[0][0],SPTS[0][1]);shK+='b'+SPTS.length+','+NX(ax)+','+NY(ay)+';';}}
  cx.imageSmoothingEnabled=false;drawBoats(d,L?L.z:ps/d,L?c=>L.x0+c*L.z:c=>c*ps/d,L?c=>L.y0+c*L.z:c=>c*ps/d,w,h);drawAir();
  // the clouds themselves, over everything, up and to the left of their shadows (the sun is to the upper left)
  cx.imageSmoothingEnabled=false;for(const c of clouds){const k=c.cv,[sx,sy]=env.toScreen(c.x,c.y),n=NX(sx)-(k.width>>1),m=NY(sy)-(k.height>>1);c.left=LX(n);c.top=LY(m);c.ps=(LX(n+k.width)-c.left)/k.width;if(owns){const X=LX(n+k.sx0),Y=LY(m+k.sy0);shx.drawImage(k.sh,X,Y,LX(n+k.sx0+k.sh.width)-X,LY(m+k.sy0+k.sh.height)-Y);shN++;shK+='c'+n+','+m+';';}const v=SUNV[sunKey()],ux=-Math.round(v[0]*CLOUD_H),uy=-CLOUD_H-Math.round(v[1]*CLOUD_H),X=LX(n+ux),Y=LY(m+uy);cx.drawImage(tinted(k,LT),X,Y,LX(n+ux+k.width)-X,LY(m+uy+k.height)-Y);} /* (a cloud is CLOUD_H pixels up: it stands that far above the place its shadow would be with the sun overhead, and the shadow lies from there by the sun's vector, as the aircraft's do) */
  if(clouds.length||hadClouds)env.redraw&&env.redraw();hadClouds=clouds.length>0;
  if(shK!==shWas){shWas=shK;shVer++;if(env.shadowsChanged)env.shadowsChanged();}}
 let raf=0;function frame(){raf=requestAnimationFrame(frame);const now=performance.now();if(!env.on()||env.hidden()||document.hidden){if(live){reset(!env.on());live=false;env.redraw&&env.redraw();}last=now;return;}live=true;
  if(now-last>=83){step(now,Math.min(.25,(now-last)/1000));last=now;}draw();}
 raf=requestAnimationFrame(frame);
 return {reset,stop:()=>{cancelAnimationFrame(raf);cv.remove();cs.remove();},count:()=>[W.length,F.length,clouds.length,flocks.length,boats.length],canvases:[cv],put:(kind,sx,sy,an=0,v=0)=>{const [x,y]=env.toGround(sx,sy);boats.push({key:'put'+boats.length,kind,v,q:1e6+boats.length*9,r:0,q2:0,r2:0,A:[x,y],B:null,still:true,d:-1,x,y,hx:Math.cos(an),hy:Math.sin(an),sp:0,ph:0,tack:1,tackAt:1e18,heel:false,age:0,stuck:0,wk:0,fk:-1,c:null,ck:''});}, /* (for tests and stills: a vessel set down at a screen place, lying still) */boats:()=>boats.map(b=>({key:b.key,hex:b.q+','+b.r,kind:b.kind,v:b.v,at:env.toScreen(b.x,b.y).map(Math.round),frame:b.fk,vis:!!b.vis})),soon:kind=>{nextCloud=0;nextFlock=0;nextAir=0;wantAir=kind||'';},putAir:(kind,sx,sy,an=0,v=0)=>{if(!AIRS||!AIRS[kind]||!AIRS[kind].n)return false;const [x,y]=env.toGround(sx,sy);air={kind,v:v%AIRS[kind].n,x,y,hx:Math.cos(an),hy:Math.sin(an),alt:AIRK[kind].alt,sp:AIRK[kind].sp,age:0,fk:-1,f:null,fd:[1,0]};return true;}, /* (for tests and stills: one set down with its ground place at a screen place) */ air:()=>air&&{kind:air.kind,v:air.v,at:env.toScreen(air.x,air.y).map(Math.round),frame:air.fk},
  // the clouds' shadows for the map's own last pass, which lays them on the ground where it is not in shadow already: each oval as [x, y, rx, ry] in device pixels from the top left
  tone:()=>LT.m?LT.sea:[1,1,1],forceLight:m=>{forceM=m===undefined?null:m;},shadowCanvas:()=>owns&&shN>0?shc:null,forceOwnShadows:v=>{forceOwn=v===undefined?null:v;},shadowStamp:()=>shVer,shadows:()=>{const out=[];if(LT.m==='night'||owns)return out;for(const c of clouds)if(c.ps)for(const [ox,oy,rx,ry] of c.cv.ov)out.push(c.left+ox*c.ps,c.top+oy*c.ps,rx*c.ps,ry*c.ps);return out;}};
}
