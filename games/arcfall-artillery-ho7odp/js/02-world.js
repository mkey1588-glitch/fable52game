/* Arcfall · Terrain shapes and painting, settings, parallax backdrop, carve. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- world ---------- */
let topLine=null,botLine=null;
const SHAPES={rolling:'Rolling Hills',twin:'Twin Isles',peak:'High Peak',shattered:'Shattered',bridge:'The Bridge',canyon:'The Canyon'};
const THEMES={
  meadow:{name:'Sunny Meadow',sky:[[0,'#2fa8ff'],[.55,'#8fdcff'],[1,'#dff8ff']],stars:0,rays:'rgba(255,255,255,.35)',
    sun:{y:.17,r:42,glow:'rgba(255,250,200,.55)',disc:['#fff6a8','#ffd93c']},
    ridges:[['#b4efc0','#c9f4d0'],['#7fdb96','#9be5ac'],['#4fc474','#66d088']],
    soil:['#d49a5e','#b0733f','#7f4a2a'],strata:'rgba(255,232,190,.28)',rock:'240,220,196',grass:['#2a963c','#45bd4c','#7fe05a','#d2ff9a'],blades:['#7fe05a','#45bd4c'],
    far:{kind:'isles',c:['#6fb8cf','#a6dcd8'],top:'#7fd394'},face:['#3fae4c','#33953f','#256f30'],stal:'#7f4a2a',debris:['#b0733f','#45bd4c'],dust:'#f0dcb8',cloud:['#ffffff','#ffffff','#c9e9ff'],amb:'pollen',decor:'flowers'},
  frost:{name:'Frostfall',sky:[[0,'#4a9cff'],[.55,'#a6dcff'],[1,'#f0fbff']],stars:0,rays:'rgba(255,255,255,.3)',
    sun:{y:.2,r:34,glow:'rgba(255,255,255,.6)',disc:['#ffffff','#e6f6ff']},
    ridges:[['#dcf1ff','#eaf7ff'],['#b4dbf7','#cbe8fb'],['#86bfea','#a4d0f1']],
    soil:['#9ccbf0','#70a6da','#4a7cb8'],strata:'rgba(255,255,255,.35)',rock:'232,244,255',grass:['#a9d3f2','#d9eefb','#f2faff','#ffffff'],blades:['#ffffff','#dff1ff'],
    far:{kind:'peaks',c:['#a9cdf0','#d4e8fa'],top:'#ffffff'},face:['#f4fbff','#cfe6f7','#98bcdc'],stal:'#dff3ff',debris:['#9ccbf0','#ffffff'],dust:'#ffffff',cloud:['#ffffff','#ffffff','#cfe6fa'],amb:'snow',decor:'pines'},
  dunes:{name:'Sunscorch Dunes',sky:[[0,'#2ea6f0'],[.6,'#a9e2ff'],[1,'#ffeec4']],stars:0,rays:'rgba(255,255,255,.38)',
    sun:{y:.2,r:46,glow:'rgba(255,244,190,.6)',disc:['#fff4a0','#ffcf3c']},
    ridges:[['#ffe6a8','#ffedc0'],['#f9cd7c','#fcd994'],['#f0b358','#f6c572']],
    soil:['#f2bb62','#de9642','#b96f2c'],strata:'rgba(255,246,206,.34)',rock:'255,230,178',grass:['#dc9c36','#f2c45a','#ffe08a','#fff6cc'],blades:['#6cc04c','#f2c45a'],sparse:true,
    far:{kind:'mesas',c:['#f0bf94','#f8dcbc'],top:'#ffe1c0'},face:['#ffeaa8','#f2c668','#cb903c'],stal:'#b96f2c',debris:['#de9642','#ffe08a'],dust:'#fff0c4',cloud:['#ffffff','#ffffff','#ffe4bf'],amb:null,decor:'cacti'},
  ember:{name:'Cinder Reach',sky:[[0,'#3a1c5c'],[.45,'#9a386e'],[.8,'#ff7a4a'],[1,'#ffd27a']],stars:70,rays:null,
    sun:{y:.9,r:64,glow:'rgba(255,200,120,.6)',disc:['#fff0a8','#ffb43c']},
    ridges:[['#9a4282','#bb5a82'],['#6a2f70','#86407a'],['#42205a','#582a66']],
    soil:['#7a5490','#553a70','#352252'],strata:'rgba(255,160,70,.85)',lava:true,rock:'168,136,190',grass:['#e8421c','#ff7a22','#ffbe3a','#fff2a8'],blades:['#ffbe3a','#ff7a22'],sparse:true,
    far:{kind:'volcano',c:['#5a2766','#7d3a78'],top:'#ff9a3c'},face:['#d2462a','#952e3c','#4e1e3e'],stal:'#352252',debris:['#553a70','#ff7a22'],dust:'#c0a0d0',cloud:['#ffe0c4','#ffa890','#c4607e'],amb:'ember',decor:'crystals'}
};
const pick=a=>a[Math.floor(Math.random()*a.length)];
let TH=THEMES.meadow,slabs=[];
function slab(x0,x1,topF,botF,tl,tr,tw){
  x0=Math.max(0,Math.round(x0));x1=Math.min(W,Math.round(x1));tw=tw||46;
  const top=new Float32Array(W),bot=new Float32Array(W);
  for(let x=x0;x<x1;x++){let t=topF(x),b=botF(x,t);const e=clamp(Math.min(tl?(x-x0+1)/tw:1,tr?(x1-x)/tw:1),0,1);
    if(e<1){const s=Math.sqrt(e),m=t+(b-t)*.35;t=m-(m-t)*s;b=m+(b-m)*s;}
    top[x]=t;bot[x]=b;}
  return {x0,x1,top,bot};
}
function buildShape(shape){
  const a=rand(0,6.28),b=rand(0,6.28),c=rand(0,6.28),d=rand(0,6.28),base=rand(395,440);
  const roll=(x,amp)=>Math.sin(x*.006+a)*62*amp+Math.sin(x*.017+b)*30*amp+Math.sin(x*.043+c)*9;
  const under=(x,t)=>t+120+Math.sin(x*.011+d)*34+Math.sin(x*.05+a)*8;
  {const ex=buildShapeX(shape,base,roll,under);if(ex)return ex;}
  if(shape==='twin'){
    const gc=W/2+rand(-70,70),gw=rand(130,190),o1=rand(-35,35),o2=rand(-35,35);
    return [slab(0,gc-gw/2,x=>clamp(base+o1+roll(x,.7),240,560),under,false,true),slab(gc+gw/2,W,x=>clamp(base+o2+roll(x,.7),240,560),under,true,false)];
  }
  if(shape==='peak'){
    const pc=W/2+rand(-60,60),ph=rand(190,240),fl=x=>base+30+roll(x,.45);
    return [slab(0,W,x=>clamp(fl(x)-ph*Math.exp(-Math.pow((x-pc)/140,2)),150,570),x=>fl(x)+125+Math.sin(x*.011+d)*30,false,false)];
  }
  if(shape==='shattered'){
    const g1=W*.36+rand(-40,40),g2=W*.66+rand(-40,40),gw=rand(50,80),o=[rand(-40,30),rand(-30,40),rand(-40,30)];
    const out=[slab(0,g1-gw/2,x=>clamp(base+o[0]+roll(x,.6),240,560),under,false,true),slab(g1+gw/2,g2-gw/2,x=>clamp(base+o[1]+roll(x,.6),240,560),under,true,true),slab(g2+gw/2,W,x=>clamp(base+o[2]+roll(x,.6),240,560),under,true,false)];
    const n=2+(Math.random()<.5?1:0);
    for(let i=0;i<n;i++){const w=rand(110,170),cx=430+(i+.5)*(420/n)+rand(-30,30),y=rand(150,250),ph=rand(0,6.28);
      out.push(slab(cx-w/2,cx+w/2,x=>y+Math.sin(x*.05+ph)*4,(x,t)=>t+34+Math.sin(x*.08+ph)*5,true,true,24));}
    return out;
  }
  if(shape==='bridge'){
    const hl=base-rand(10,50),hr=base-rand(10,50),xl=rand(380,440),xr=W-rand(380,440),by=Math.max(hl,hr)+rand(20,32);
    return [slab(0,xl,x=>clamp(hl+roll(x,.45),240,560),under,false,true),slab(xr,W,x=>clamp(hr+roll(x,.45),240,560),under,true,false),
      slab(xl-80,xr+80,x=>by+Math.sin(clamp((x-xl)/(xr-xl),0,1)*Math.PI)*14,(x,t)=>t+26,false,false)];
  }
  if(shape==='canyon'){
    /* two high plateaus, cliffs down to a deep floor, and a flat-topped pillar in the middle that shots must clear */
    const lh=rand(250,295),rh=rand(250,295),floor=rand(520,550),mt=rand(345,385),mw=rand(70,95),L0=W*rand(.29,.32),L1=W*rand(.39,.41),R1=W-W*rand(.39,.41),R0=W-W*rand(.29,.32);
    const sm=t=>t*t*(3-2*t),bump=x=>Math.sin(x*.021+a)*9+Math.sin(x*.052+b)*4;
    const top=x=>{let y;
      if(x<L0)y=lh;else if(x<L1)y=lh+(floor-lh)*sm((x-L0)/(L1-L0));else if(x<R1)y=floor;else if(x<R0)y=floor+(rh-floor)*sm((x-R1)/(R0-R1));else y=rh;
      const dm=Math.abs(x-W/2);if(dm<mw/2+26)y=Math.min(y,dm<mw/2?mt:mt+(floor-mt)*sm((dm-mw/2)/26));
      return clamp(y+bump(x),150,575);};
    return [slab(0,W,top,(x,t)=>Math.max(t+60,600+Math.sin(x*.011+d)*16),false,false)];
  }
  const feat=(Math.random()<.5?-1:1)*rand(50,105);
  return [slab(0,W,x=>clamp(base+roll(x,1)-feat*Math.exp(-Math.pow((x-W/2)/170,2)),230,560),under,false,false)];
}
function decor(g,kind,x,y){
  const out=(w)=>{g.strokeStyle=OL;g.lineWidth=w||1.2;g.lineJoin='round';g.stroke();};
  if(kind==='flowers'){
    g.strokeStyle='#2a963c';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y+1);g.lineTo(x,y-7);g.stroke();
    g.fillStyle=pick(['#ffffff','#ffd0ea','#fff27a','#ff9ac0','#bfe0ff']);for(let i=0;i<5;i++){const a=i*1.2566;g.beginPath();g.arc(x+Math.cos(a)*2.4,y-8+Math.sin(a)*2.4,1.9,0,6.2832);g.fill();}
    g.fillStyle='#ffb020';g.beginPath();g.arc(x,y-8,1.5,0,6.2832);g.fill();
  }else if(kind==='pines'){
    const h=rand(15,22);g.fillStyle='#8a5a34';g.fillRect(x-1.5,y-4,3,6);
    for(let i=0;i<3;i++){const yy=y-3-i*h*.27,w=7.5-i*1.8;g.beginPath();g.moveTo(x-w,yy);g.lineTo(x,yy-h*.42);g.lineTo(x+w,yy);g.closePath();g.fillStyle='#3fb984';g.fill();out(1.2);}
    g.fillStyle='#fff';g.beginPath();g.moveTo(x-3,y-3-h*.54-h*.2);g.lineTo(x,y-3-h*.54-h*.42);g.lineTo(x+3,y-3-h*.54-h*.2);g.closePath();g.fill();
  }else if(kind==='cacti'){
    const h=rand(12,18);g.lineCap='round';
    const body=()=>{g.beginPath();g.moveTo(x,y+1);g.lineTo(x,y-h);g.moveTo(x,y-h*.45);g.lineTo(x+5,y-h*.45);g.lineTo(x+5,y-h*.8);g.moveTo(x,y-h*.3);g.lineTo(x-4.5,y-h*.3);g.lineTo(x-4.5,y-h*.62);};
    body();g.strokeStyle=OL;g.lineWidth=6.6;g.lineJoin='round';g.stroke();body();g.strokeStyle='#4fc26a';g.lineWidth=4.2;g.stroke();
    g.fillStyle='#ff8ab8';g.beginPath();g.arc(x,y-h-1.5,1.8,0,6.2832);g.fill();
  }else if(kind==='crystals'){
    const c=pick(['#ffd24a','#ff8ad0','#8ae0ff']);
    for(const d of[[-3,8,-.35],[2,12,.15],[6,7,.5]]){g.save();g.translate(x+d[0],y+1);g.rotate(d[2]);g.beginPath();g.moveTo(-2.6,0);g.lineTo(-2.6,-d[1]+3);g.lineTo(0,-d[1]);g.lineTo(2.6,-d[1]+3);g.lineTo(2.6,0);g.closePath();g.fillStyle=c;g.fill();out(1.2);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(-1.6,-d[1]+3,1.2,d[1]-4);g.restore();}
  }
  else decorX(g,kind,x,y);
}
function paintSlab(sl){
  const x0=sl.x0,x1=sl.x1,top=sl.top,bot=sl.bot,T=TH,g=pctx,wd=x1-x0;
  let th=0,n=0;for(let x=x0;x<x1;x+=8){th+=bot[x]-top[x];n++;}th/=Math.max(1,n);const k=clamp(th/120,.3,1),gk=th<50?.7:1;
  const line=(arr,off)=>{g.beginPath();g.moveTo(x0,arr[x0]+off);for(let x=x0+1;x<x1;x++)g.lineTo(x,arr[x]+off);g.stroke();};
  g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(x0,top[x0]);for(let x=x0+1;x<x1;x++)g.lineTo(x,top[x]);for(let x=x1-1;x>=x0;x--)g.lineTo(x,bot[x]);g.closePath();
  const gr=g.createLinearGradient(0,th<50?top[x0]-10:240,0,th<50?top[x0]+60:H);gr.addColorStop(0,T.soil[0]);gr.addColorStop(.45,T.soil[1]);gr.addColorStop(1,T.soil[2]);g.fillStyle=gr;g.fill();
  g.globalCompositeOperation='source-atop';
  [[40,T.lava?4:18,T.strata],[80,26,'rgba(29,33,69,.09)'],[118,T.lava?3:14,T.strata]].forEach(b=>{g.strokeStyle=b[2];g.lineWidth=b[1];line(top,b[0]);});
  if(th>50)for(let i=0;i<wd/34;i++){const x=rand(x0+6,x1-6),xi=x|0,y=rand(top[xi]+26,bot[xi]-10),rx=rand(5,11),ry=rx*rand(.6,.8);
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.2832);g.fillStyle='rgb('+T.rock+')';g.fill();g.strokeStyle='rgba(29,33,69,.4)';g.lineWidth=1.6;g.stroke();
    g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(x-rx*.25,y-ry*.35,rx*.4,ry*.25,0,0,6.2832);g.fill();}
  g.strokeStyle='rgba(29,33,69,.2)';g.lineWidth=34*k;line(bot,0);
  g.strokeStyle='rgba(29,33,69,.22)';g.lineWidth=5;line(top,16*gk);
  [28,19,10,3.5].forEach((w,i)=>{g.strokeStyle=T.grass[i];g.lineWidth=w*gk;line(top,0);});
  g.globalCompositeOperation='source-over';
  for(let x=x0+3;x<x1-3;x+=T.sparse?rand(10,26):rand(5,11)){const y=top[x|0],h=rand(4,9);g.fillStyle=pick(T.blades);g.beginPath();g.moveTo(x-2.4,y+1);g.lineTo(x+2.4,y+1);g.lineTo(x+rand(-3,3),y-h);g.closePath();g.fill();}
  if(T.decor&&th>50)for(let i=0;i<wd/({flowers:42,pines:120,cacti:150,crystals:130,lamps:90,coral:60,lollies:70,antennas:160}[T.decor]);i++){const x=rand(x0+50,x1-50);if(x>x0&&x<x1)decor(g,T.decor,x,top[x|0]);}
  g.fillStyle=T.stal;
  for(let i=0;i<wd/22;i++){const x=rand(x0+5,x1-5),y=bot[x|0];if(y>=H)continue;const w=rand(3,6),h=rand(6,16)*(k+.3);g.beginPath();g.moveTo(x-w,y-1);g.quadraticCurveTo(x,y+h*1.6,x+w,y-1);g.closePath();g.fill();}
  tctx.drawImage(pcv,0,0);
}
function genTerrain(shape){
  solid.fill(0);slabs=buildShape(shape);
  for(const s of slabs)for(let x=s.x0;x<s.x1;x++){const y0=Math.max(0,Math.ceil(s.top[x])),y1=Math.min(H,Math.floor(s.bot[x]));for(let y=y0;y<y1;y++)solid[y*W+x]=1;}
  tctx.globalCompositeOperation='source-over';tctx.clearRect(0,0,W,H);
  for(const s of slabs)paintSlab(s);
  terrDirty=true;
}
/* rebuild the cliff-face shading and the ink outline from the terrain; r limits it to a rectangle (the drifting island) */
let dirtyR=null;
function rebuildFace(r){
  if(r){const x=Math.max(0,r[0]-14|0),y=Math.max(0,r[1]-14|0),w=Math.min(W,r[2]+14)-x,h=Math.min(H,r[3]+14)-y;for(const c of[fctx,octx]){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.clearRect(x,y,w,h);}rebuildFace0();fctx.restore();octx.restore();return;}
  rebuildFace0();
}
function rebuildFace0(){
  fctx.globalCompositeOperation='source-over';fctx.clearRect(0,0,W,H);fctx.drawImage(tcv,0,-9);
  fctx.globalCompositeOperation='source-in';
  const g=fctx.createLinearGradient(0,150,0,H);g.addColorStop(0,TH.face[0]);g.addColorStop(.5,TH.face[1]);g.addColorStop(1,TH.face[2]);
  fctx.fillStyle=g;fctx.fillRect(0,0,W,H);fctx.globalCompositeOperation='source-over';
  octx.globalCompositeOperation='source-over';octx.clearRect(0,0,W,H);
  for(const d of[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]]){octx.drawImage(tcv,d[0],d[1]);octx.drawImage(tcv,d[0],d[1]-9);}
  octx.globalCompositeOperation='source-in';octx.fillStyle=OL;octx.fillRect(0,0,W,H);octx.globalCompositeOperation='source-over';
}
function buildVignette(){
  const v=vcv.getContext('2d'),r=v.createRadialGradient(W/2,H*.48,H*.55,W/2,H*.48,W*.75);r.addColorStop(0,'rgba(29,33,69,0)');r.addColorStop(1,'rgba(29,33,69,.2)');v.fillStyle=r;v.fillRect(0,0,W,H);
}
function buildClouds(){
  const c=cloudSpr.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,260,110);c.fillStyle='#fff';
  for(const b of[[130,58,34],[92,68,26],[170,68,27],[112,46,24],[154,44,22],[60,78,17],[206,78,16]]){c.beginPath();c.arc(b[0],b[1],b[2],0,6.2832);c.fill();}
  c.fillRect(60,72,146,23);
  c.globalCompositeOperation='source-atop';const t=c.createLinearGradient(0,40,0,96);t.addColorStop(0,TH.cloud[0]);t.addColorStop(.6,TH.cloud[1]);t.addColorStop(1,TH.cloud[2]);c.fillStyle=t;c.fillRect(0,0,260,110);c.globalCompositeOperation='source-over';
}
function paintBackground(){
  const T=TH,g=bctx;g.globalCompositeOperation='source-over';
  const sk=g.createLinearGradient(0,0,0,H);for(const s of T.sky)sk.addColorStop(s[0],s[1]);g.fillStyle=sk;g.fillRect(0,0,W,H);
  for(let i=0;i<T.stars;i++){g.fillStyle='rgba(255,255,255,'+rand(.3,.95).toFixed(2)+')';g.beginPath();g.arc(rand(0,W),rand(0,H*.45),rand(.6,1.6),0,6.2832);g.fill();}
  const sx=rand(220,W-220),sy=H*T.sun.y,R=T.sun.r;
  const sg=g.createRadialGradient(sx,sy,R*.5,sx,sy,R*5);sg.addColorStop(0,T.sun.glow);sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(0,0,W,H);
  if(T.rays){g.save();g.translate(sx,sy);g.fillStyle=T.rays;for(let i=0;i<12;i++){g.rotate(6.2832/12);g.beginPath();g.moveTo(R*1.28,-R*.17);g.lineTo(R*2.2,0);g.lineTo(R*1.28,R*.17);g.closePath();g.fill();}g.restore();}
  g.fillStyle=T.sun.disc[1];g.beginPath();g.arc(sx,sy,R,0,6.2832);g.fill();g.fillStyle=T.sun.disc[0];g.beginPath();g.arc(sx-R*.12,sy-R*.12,R*.76,0,6.2832);g.fill();
  paintFar(T);
  /* each ridge goes on its own canvas so it can scroll at its own parallax rate */
  const hill=(g,base,amp,f,c)=>{g.clearRect(0,0,W,H);const p=rand(0,6.28),Y=x=>base+Math.sin(x*f+p)*amp+Math.sin(x*f*2.3+p*1.7)*amp*.35;
    const r=g.createLinearGradient(0,base-amp*1.4,0,H);r.addColorStop(0,c[0]);r.addColorStop(1,c[1]);g.fillStyle=r;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,Y(x));g.lineTo(W,H);g.closePath();g.fill();
    g.strokeStyle='rgba(255,255,255,.38)';g.lineWidth=3;g.beginPath();g.moveTo(0,Y(0)+1.5);for(let x=8;x<=W;x+=8)g.lineTo(x,Y(x)+1.5);g.stroke();};
  hill(RIDGE[0].getContext('2d'),H*.66,40,.0042,T.ridges[0]);hill(RIDGE[1].getContext('2d'),H*.76,34,.0065,T.ridges[1]);hill(RIDGE[2].getContext('2d'),H*.87,26,.009,T.ridges[2]);
}
/* ---------- parallax backdrop ---------- */
const FARCV=mk(W,H),RIDGE=[mk(W,H),mk(W,H),mk(W,H)];
/* distant scenery, one look per theme, softened towards the horizon so it reads as far away */
function paintFar(T){
  const g=FARCV.getContext('2d'),F=T.far;g.clearRect(0,0,W,H);g.lineJoin='round';
  const grad=(y0,y1)=>{const r=g.createLinearGradient(0,y0,0,y1);r.addColorStop(0,F.c[0]);r.addColorStop(1,F.c[1]);return r;};
  const ph=rand(0,6.28);
  if(F.kind==='isles'||F.kind==='peaks'){
    /* a mountain range: rounded for the meadow, jagged with snow caps for frost */
    const jag=F.kind==='peaks',base=H*.62,Y=x=>base-(jag?Math.abs(Math.sin(x*.0062+ph))*130+Math.abs(Math.sin(x*.017+ph*2))*38:Math.sin(x*.0045+ph)*55+70+Math.sin(x*.013+ph)*18);
    g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,Y(x));g.lineTo(W,H);g.closePath();g.fillStyle=grad(base-180,base+60);g.fill();
    if(jag){g.save();g.clip();g.fillStyle=F.top;g.beginPath();g.moveTo(0,0);for(let x=0;x<=W;x+=6)g.lineTo(x,Math.max(Y(x)+26+Math.sin(x*.09)*6,base-120));g.lineTo(W,0);g.closePath();g.globalAlpha=.85;g.fill();g.restore();g.globalAlpha=1;}
    else{g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=3;g.beginPath();for(let x=0;x<=W;x+=6)g.lineTo(x,Y(x)+2);g.stroke();}
    if(!jag)for(let i=0;i<3;i++){
      /* small floating islands with a thread of waterfall */
      const x=W*(.18+i*.32)+rand(-60,60),y=rand(150,250),w=rand(46,80);
      g.fillStyle=grad(y,y+70);g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.4,y+w*.9,x+w*.1,y+w*1.05);g.quadraticCurveTo(x+w*.5,y+w*.7,x+w,y);g.closePath();g.fill();g.strokeStyle='rgba(29,33,69,.22)';g.lineWidth=2;g.stroke();
      g.fillStyle=F.top;g.beginPath();g.ellipse(x,y,w,9,0,0,TAU);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.moveTo(x+w*.55,y+3);g.lineTo(x+w*.55,y+w*1.4);g.stroke();
    }
  }else if(F.kind==='mesas'){
    /* flat-topped buttes with banded cliffs */
    let x=-40;while(x<W+40){const w=rand(90,220),h=rand(70,150),y=H*.64-h,lean=rand(10,26);
      g.beginPath();g.moveTo(x,H*.7);g.lineTo(x+lean,y+8);g.quadraticCurveTo(x+lean,y,x+lean+8,y);g.lineTo(x+w-lean-8,y);g.quadraticCurveTo(x+w-lean,y,x+w-lean,y+8);g.lineTo(x+w,H*.7);g.closePath();
      g.fillStyle=grad(y,H*.7);g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.18)';for(let k=1;k<4;k++)g.fillRect(x,y+h*k/4.2,w,5);g.fillStyle=F.top;g.fillRect(x,y,w,5);g.restore();
      x+=w+rand(30,140);}
  }else if(F.kind==='volcano'){
    /* two volcanoes with glowing mouths and frozen smoke columns */
    for(const [cx,hh,ww] of [[W*rand(.15,.32),rand(210,250),rand(230,280)],[W*rand(.62,.85),rand(160,200),rand(190,230)]]){
      const top=H*.7-hh;
      for(let k=0;k<7;k++){const yy=top-20-k*34,rr=18+k*9;g.fillStyle='rgba(70,40,90,'+(.32-k*.035).toFixed(2)+')';g.beginPath();g.arc(cx+Math.sin(k*.9+ph)*14+k*6,yy,rr,0,TAU);g.fill();}
      g.beginPath();g.moveTo(cx-ww,H*.72);g.quadraticCurveTo(cx-ww*.3,top+40,cx-26,top);g.lineTo(cx+26,top);g.quadraticCurveTo(cx+ww*.3,top+40,cx+ww,H*.72);g.closePath();g.fillStyle=grad(top,H*.72);g.fill();
      const gl=g.createRadialGradient(cx,top,2,cx,top,60);gl.addColorStop(0,'rgba(255,200,90,.95)');gl.addColorStop(.35,'rgba(255,120,50,.55)');gl.addColorStop(1,'rgba(255,90,40,0)');g.fillStyle=gl;g.beginPath();g.arc(cx,top,60,0,TAU);g.fill();
      g.strokeStyle='rgba(255,140,60,.75)';g.lineWidth=3;g.beginPath();g.moveTo(cx-8,top+2);g.quadraticCurveTo(cx-14,top+50,cx-30,top+110);g.stroke();
    }
  }else paintFarX(g,F,grad,ph);
  /* atmospheric haze: fade the scenery into the sky's horizon colour */
  const hz=g.createLinearGradient(0,H*.3,0,H*.72),hc=T.sky[T.sky.length-1][1];hz.addColorStop(0,'rgba(255,255,255,0)');hz.addColorStop(1,hc);
  g.globalCompositeOperation='source-atop';g.globalAlpha=.4;g.fillStyle=hz;g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
/* set a transform that moves a backdrop layer by fraction f of the camera's pan and zoom (0 = fixed, 1 = moves with the world) */
function layerXf(g,f){
  const c=S.cam,z=c.z,cx=clamp(c.x,W/(2*z),W-W/(2*z)),cy=clamp(c.y,H/(2*z),H-H/(2*z)),zl=1+(z-1)*f;
  const lx=clamp(W/2+(cx-W/2)*f,W/(2*zl),W-W/(2*zl)),ly=clamp(H/2+(cy-H/2)*f,H/(2*zl),H-H/(2*zl));
  g.setTransform(zl,0,0,zl,W/2-lx*zl,H/2-ly*zl);
}
function initAmbient(){
  S.amb=[];const n={snow:120,ember:45,pollen:26,bubbles:40,neon:40,sprinkles:60,dust:50}[TH.amb]||0;
  for(let i=0;i<n;i++)S.amb.push({x:rand(0,W),y:rand(0,H),s:rand(1,2.6),p:rand(0,6.28)});
}
function updateAmbient(dt){
  const k=TH.amb,t=S.time;
  for(const a of S.amb){
    if(ambX(a,k,t,dt)){}
    else if(k==='snow'){a.y+=(35+a.s*18)*dt;a.x+=(S.wind.x*11+Math.sin(t*1.5+a.p)*12)*dt;}
    else if(k==='ember'){a.y-=(22+a.s*14)*dt;a.x+=(S.wind.x*8+Math.sin(t*2+a.p)*10)*dt;}
    else{a.x+=Math.cos(t*.6+a.p)*14*dt;a.y+=Math.sin(t*.8+a.p*2)*10*dt;}
    if(a.y>H+5)a.y=-5;if(a.y<-5)a.y=H+5;if(a.x>W+5)a.x=-5;if(a.x<-5)a.x=W+5;
  }
}
function drawAmbient(g){
  const k=TH.amb,t=S.time;if(!k)return;
  if(drawAmbX(g,k,t))return;
  if(k==='snow'||k==='pollen'){g.fillStyle='rgba(255,255,255,.85)';for(const a of S.amb){g.beginPath();g.arc(a.x,a.y,a.s*(k==='snow'?.9:.7),0,6.2832);g.fill();}return;}
  g.globalCompositeOperation='lighter';
  for(const a of S.amb){const f=.45+.55*Math.sin(t*(k==='ember'?6:2.5)+a.p*3),c=k==='ember'?'255,150,60':'225,255,150';
    g.fillStyle='rgba('+c+','+(.14*f).toFixed(2)+')';g.beginPath();g.arc(a.x,a.y,a.s*3,0,6.2832);g.fill();
    g.fillStyle='rgba('+c+','+(.9*f).toFixed(2)+')';g.beginPath();g.arc(a.x,a.y,a.s*.7,0,6.2832);g.fill();}
  g.globalCompositeOperation='source-over';
}
function carve(cx,cy,r){
  const x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(W-1,Math.ceil(cx+r)),y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(H-1,Math.ceil(cy+r)),r2=r*r;
  for(let y=y0;y<=y1;y++){const dy=y-cy,row=y*W;for(let x=x0;x<=x1;x++){const dx=x-cx;if(dx*dx+dy*dy<=r2)solid[row+x]=0;}}
  tctx.globalCompositeOperation='source-atop';
  /* scorch: a wobbly burnt ring rather than a perfect circle, plus soot flecks thrown past it (painted only onto existing ground) */
  const rr=r+13,ph=rand(0,6.28),wob=a=>rr+Math.sin(a*5+ph)*3.5+Math.sin(a*11+ph*2)*2;
  const rg=tctx.createRadialGradient(cx,cy,r,cx,cy,rr+5);rg.addColorStop(0,'rgba(10,6,12,.82)');rg.addColorStop(.6,'rgba(10,6,12,.35)');rg.addColorStop(1,'rgba(10,6,12,0)');
  tctx.fillStyle=rg;tctx.beginPath();for(let i=0;i<=36;i++){const a=i/36*TAU,d=wob(a);tctx.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);}tctx.closePath();tctx.fill();
  tctx.fillStyle='rgba(18,10,20,.55)';
  for(let i=0,n=Math.round(5+r*.25);i<n;i++){const a=rand(0,TAU),d=rr+rand(-2,14),q=rand(1.2,3.6);tctx.beginPath();tctx.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,q,0,TAU);tctx.fill();}
  if(TH.lava){tctx.strokeStyle='rgba(255,130,50,.55)';tctx.lineWidth=3;tctx.beginPath();tctx.arc(cx,cy,r+2.5,0,TAU);tctx.stroke();}
  tctx.globalCompositeOperation='destination-out';tctx.fillStyle='#000';tctx.beginPath();tctx.arc(cx,cy,r+.5,0,6.2832);tctx.fill();
  tctx.globalCompositeOperation='source-over';terrDirty=true;
}
