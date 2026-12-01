/* Arcfall · Newer settings, maps, weather, fighter mechanics, items, turn hooks and rules. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- new content: settings, maps, weather, fighter mechanics, items, modes ---------- */
/* the liquid at the bottom of the world, per setting: [main, surface, depth] */
Object.assign(THEMES.meadow,{sea:['#3db4ff','#9adcff','#1a5fa0']});
Object.assign(THEMES.frost,{sea:['#7fc8f0','#e0f6ff','#3a78b8']});
Object.assign(THEMES.dunes,{sea:['#e0a85a','#ffd99a','#9a6428']});
Object.assign(THEMES.ember,{sea:['#ff6a2a','#ffd27a','#a0201a'],seaGlow:true});
Object.assign(THEMES,{
  neon:{name:'Neon City',sky:[[0,'#120a2e'],[.55,'#3a1466'],[1,'#ff4fa8']],stars:90,rays:null,
    sun:{y:.74,r:74,glow:'rgba(255,80,180,.5)',disc:['#ffe27a','#ff4fa8']},
    ridges:[['#3a1a70','#4a2088'],['#2a1258','#381870'],['#1c0c40','#281458']],
    soil:['#3a2a6a','#2a1d52','#180f36'],strata:'rgba(80,240,255,.7)',lava:true,rock:'120,100,190',grass:['#1a0f3a','#00e5ff','#7ff6ff','#ffffff'],blades:['#00e5ff','#ff4fd8'],sparse:true,
    far:{kind:'city',c:['#2a1660','#4a2088'],top:'#ff4fd8'},face:['#4a3aa0','#2e2270','#1a1240'],stal:'#180f36',debris:['#00e5ff','#ff4fd8'],dust:'#a080ff',cloud:['#ffb0e8','#c070ff','#5a2aa0'],amb:'neon',decor:'lamps',
    sea:['#c04dff','#ff9af0','#3a0a6a'],seaGlow:true},
  deep:{name:'Coral Deep',sky:[[0,'#0a5a98'],[.6,'#1aa0c0'],[1,'#7fe8e0']],stars:0,rays:'rgba(255,255,255,.16)',
    sun:{y:.04,r:60,glow:'rgba(200,255,255,.5)',disc:['#e0ffff','#9fefff']},
    ridges:[['#2a90b8','#3aa8c8'],['#1a7aa0','#2a90b0'],['#0e6488','#1a7aa0']],
    soil:['#f2d79a','#d9b46a','#a07a3a'],strata:'rgba(255,240,200,.3)',rock:'255,220,200',grass:['#ff6a8a','#ff9ab0','#ffd0d8','#fff4f6'],blades:['#2fd08a','#18a868'],
    far:{kind:'reef',c:['#1a6a98','#3aa0c0'],top:'#7fe8e0'},face:['#ffc0a0','#e09070','#a06048'],stal:'#a07a3a',debris:['#f2d79a','#ff9ab0'],dust:'#e8f4ff',cloud:['#e0ffff','#a0e8f0','#5ab8d0'],amb:'bubbles',decor:'coral',
    sea:['#1a5f9a','#5ab8e8','#0a2a5a']},
  candy:{name:'Candy Hills',sky:[[0,'#ff9ad0'],[.55,'#ffd0ea'],[1,'#fff4c8']],stars:0,rays:'rgba(255,255,255,.4)',
    sun:{y:.2,r:44,glow:'rgba(255,240,250,.6)',disc:['#fffbe0','#ffd0f0']},
    ridges:[['#ffd0ec','#ffe0f2'],['#ffb0dc','#ffc4e4'],['#ff90c8','#ffa8d6']],
    soil:['#c98a5a','#a8653a','#7a4024'],strata:'rgba(255,240,250,.65)',rock:'255,200,230',grass:['#ff6aa8','#ff9ac8','#ffd0e6','#ffffff'],blades:['#7fe0ff','#ffe066'],
    far:{kind:'cakes',c:['#f0a8d0','#ffd8ec'],top:'#ffffff'},face:['#ffb0d4','#ff80b8','#c04a8a'],stal:'#7a4024',debris:['#a8653a','#ff9ac8'],dust:'#ffe0f0',cloud:['#ffffff','#ffe0f4','#ffb0dc'],amb:'sprinkles',decor:'lollies',
    sea:['#ff7ab8','#ffc0dc','#c0306a']},
  moon:{name:'Lunar Base',sky:[[0,'#05061a'],[.7,'#141a40'],[1,'#2a3060']],stars:170,rays:null,
    sun:{y:.22,r:50,glow:'rgba(120,180,255,.35)',disc:['#9fd8ff','#3a7ad0']},
    ridges:[['#4a4e70','#5a5e80'],['#3a3e60','#4a4e70'],['#2a2e50','#3a3e60']],
    soil:['#b8bcd0','#8a8ea8','#5a5e78'],strata:'rgba(255,255,255,.18)',rock:'220,224,240',grass:['#9a9eb8','#d8dcef','#eef0fa','#ffffff'],blades:['#c8ccdf','#a8acc4'],sparse:true,
    far:{kind:'craters',c:['#3a3e60','#5a5e80'],top:'#c8ccdf'},face:['#e4e6f4','#b8bcd0','#7a7e98'],stal:'#5a5e78',debris:['#8a8ea8','#d8dcef'],dust:'#d8dcef',cloud:['#5a6090','#3a4070','#20264a'],amb:'dust',decor:'antennas',
    sea:['#8a90b8','#d0d4ec','#4a4e70']}
});
Object.assign(RULES,{
  neon:{ssStart:1,text:'Charged air: every fighter starts the round with one super step.'},
  deep:{drag:.2,tide:8,text:'Deep water: shots slow down as they fly, and the tide rises from turn 8.'},
  candy:{crater:1.35,text:'Soft cake: craters are 35% bigger.'},
  moon:{grav:.6,text:'Low gravity: shots fly higher and further, and fighters float.'}
});
Object.assign(MUS,{neon:{root:196,sc:[0,3,5,7,10],bpm:120,wave:'square'},deep:{root:174.6,sc:[0,2,5,7,9],bpm:84,wave:'sine'},candy:{root:329.6,sc:[0,2,4,7,9],bpm:128,wave:'triangle'},moon:{root:146.8,sc:[0,2,3,7,10],bpm:90,wave:'sine'}});
Object.assign(SHAPES,{isles:'Floating Isles',tiers:'Two Tiers',tower:'The Tower'});
TEAM.push('#5ad65a','#c070ff','#ffd23d','#ff5a8a');
PAL.push({main:'#5ad65a',light:'#a8f0a0',dark:'#2a9a3a'},{main:'#c070ff',light:'#e0b8ff',dark:'#8a3ad0'},{main:'#ffd23d',light:'#fff0a0',dark:'#d0a010'},{main:'#ff5a8a',light:'#ffb0c8',dark:'#d02a5a'});
const gravMul=()=>(S&&S.grav||1)*(S&&S.rule&&S.rule.grav||1);
const wxOn=k=>!!(S&&S.wx&&S.wx.k===k&&!S.wx.out);

/* ----- maps ----- */
function buildShapeX(shape,base,roll,under){
  if(shape==='isles'){
    /* islands in the sky: two per side, one high in the middle, and one in the middle that drifts every turn. Nothing below. */
    const out=[],isle=(x0,x1,y,th)=>{const ph=rand(0,6.28);const s=slab(x0,x1,x=>y+Math.sin(x*.04+ph)*5,(x,t)=>t+th+Math.sin(x*.07+ph)*6+Math.sin(clamp((x-x0)/(x1-x0),0,1)*Math.PI)*22,true,true,30);out.push(s);return s;};
    for(const [a,b,y] of [[24,rand(222,236),rand(330,380)],[rand(246,262),rand(430,446),rand(290,350)]]){isle(a,b,y,rand(40,52));isle(W-b,W-a,y+rand(-25,25),rand(40,52));}
    isle(W/2-80,W/2+80,rand(190,230),38);
    const d=isle(W/2-62,W/2+62,rand(400,430),36);d.drift=1;
    return out;
  }
  if(shape==='tiers'){
    /* a long floor with two shelves above it; the shelves have holes you can fall (or be knocked) through */
    const floor=rand(530,556),sh=rand(285,320),g1=rand(335,385),g2=W-rand(335,385),th=42,ph=rand(0,6.28);
    const shelf=(x0,x1,y)=>{const q=rand(0,6.28);return slab(x0,x1,x=>y+Math.sin(x*.02+q)*10,(x,t)=>t+th+Math.sin(x*.06+q)*5,x0>0,x1<W,30);};
    return [slab(0,W,x=>clamp(floor+Math.sin(x*.012+ph)*14+Math.sin(x*.04+ph)*5,500,590),()=>H+10,false,false),
      shelf(0,g1-34,sh),shelf(g1+34,W/2-70,sh+rand(-24,24)),shelf(W/2+70,g2-34,sh+rand(-24,24)),shelf(g2+34,W,sh)];
  }
  if(shape==='tower'){
    /* rolling ground with a tall tower in the middle that has to be shot down or lobbed over */
    const tw=rand(66,80),tt=rand(130,165),cx=W/2+rand(-30,30),g0=x=>clamp(base+roll(x,.55),330,560);
    return [slab(0,W,g0,under,false,false),slab(cx-tw/2,cx+tw/2,x=>tt+Math.abs(x-cx)*.18+(Math.abs(x-cx)>tw/2-9?8:0),(x,t)=>g0(x)+30,false,false)];
  }
  return null;
}
/* move a block of terrain sideways by dx (used by the drifting island); things standing on it ride along */
function shiftRegion(x0,y0,x1,y1,dx){
  x0=clamp(x0|0,2,W-3);x1=clamp(x1|0,2,W-3);y0=clamp(y0|0,0,H);y1=clamp(y1|0,0,H);if(x1<=x0||y1<=y0)return;
  for(let y=y0;y<y1;y++){const r=y*W;solid.copyWithin(r+x0+dx,r+x0,r+x1);if(dx>0)solid[r+x0]=0;else solid[r+x1-1]=0;}
  const w=x1-x0,h=y1-y0;if(!shiftRegion.c||shiftRegion.c.width<w||shiftRegion.c.height<h)shiftRegion.c=mk(Math.max(w,200),Math.max(h,200));
  const c=shiftRegion.c,cg=c.getContext('2d');cg.clearRect(0,0,c.width,c.height);cg.drawImage(tcv,x0,y0,w,h,0,0,w,h);tctx.clearRect(x0,y0,w,h);tctx.drawImage(c,0,0,w,h,x0+dx,y0,w,h);
  {const R=[x0-2,y0,x1+2,y1];dirtyR=terrDirty===2&&dirtyR?[Math.min(dirtyR[0],R[0]),Math.min(dirtyR[1],R[1]),Math.max(dirtyR[2],R[2]),Math.max(dirtyR[3],R[3])]:R;terrDirty=terrDirty===true?true:2;}
  if(S.drift){S.drift.x0+=dx;S.drift.x1+=dx;}
  if(NET.on&&!NET.host&&S.cfg.online)return;
  const on=(x,y)=>x>=x0-2&&x<=x1+2&&y>=y0-4&&y<=y1+6;
  for(const v of S.vehicles)if(v.alive&&!v.falling&&on(v.x,v.y))v.x+=dx;
  for(const a of [S.props,S.crates,S.traps,S.trees,S.burns,S.beacons])for(const o of a)if(on(o.x,o.y))o.x+=dx;
}
function initDrift(){
  S.drift=null;const d=slabs.find(s=>s.drift);if(!d)return;
  let y0=H,y1=0;for(let x=d.x0;x<d.x1;x++){y0=Math.min(y0,d.top[x]);y1=Math.max(y1,d.bot[x]);}
  S.drift={x0:d.x0-2,x1:d.x1+2,y0:Math.floor(y0)-30,y1:Math.ceil(y1)+4,off:0,dir:Math.random()<.5?-1:1,lim:92,left:0,acc:0};
}
function driftTurn(){const d=S.drift;if(!d)return;let m=46*d.dir;if(Math.abs(d.off+m)>d.lim){d.dir=-d.dir;m=-m;}d.left=m;d.off+=m;}
function driftUpdate(dt){
  const d=S.drift;if(!d||!d.left||(NET.on&&!NET.host&&S.cfg.online))return;
  d.acc+=70*dt;while(d.acc>=1&&d.left){d.acc-=1;const s=Math.sign(d.left);d.left-=s;shiftRegion(d.x0,d.y0,d.x1,d.y1,s);}
}

/* ----- settings: distant scenery, decorations and ambient motes ----- */
function paintFarX(g,F,grad,ph){
  if(F.kind==='city'){
    /* a skyline of glowing towers */
    let x=-20;while(x<W+20){const w=rand(40,90),h=rand(90,250),y=H*.7-h;g.fillStyle=grad(y,H*.7);g.fillRect(x,y,w,h+40);
      g.fillStyle=pick(['rgba(0,229,255,.55)','rgba(255,79,216,.5)','rgba(255,226,122,.45)']);
      for(let yy=y+10;yy<H*.7;yy+=14)for(let xx=x+6;xx<x+w-8;xx+=11)if(Math.random()<.45)g.fillRect(xx,yy,5,6);
      g.fillStyle=F.top;g.fillRect(x,y,w,3);if(Math.random()<.4){g.fillRect(x+w/2-1,y-24,2,24);g.beginPath();g.arc(x+w/2,y-26,3,0,TAU);g.fill();}
      x+=w+rand(4,24);}
  }else if(F.kind==='reef'){
    /* coral towers and kelp swaying up from the deep */
    for(let i=0;i<9;i++){const x=rand(0,W),h=rand(90,220),w=rand(30,60),y=H*.72-h;g.fillStyle=grad(y,H*.72);g.beginPath();g.moveTo(x-w,H*.75);g.quadraticCurveTo(x-w*.6,y+h*.3,x-w*.2,y);g.quadraticCurveTo(x,y-14,x+w*.25,y+6);g.quadraticCurveTo(x+w*.7,y+h*.4,x+w,H*.75);g.closePath();g.fill();
      g.fillStyle='rgba(255,255,255,.12)';for(let k=0;k<5;k++){g.beginPath();g.arc(x+rand(-w*.4,w*.4),y+rand(10,h),rand(4,9),0,TAU);g.fill();}}
    g.strokeStyle='rgba(60,200,140,.35)';g.lineWidth=5;g.lineCap='round';for(let i=0;i<14;i++){const x=rand(0,W);g.beginPath();g.moveTo(x,H*.78);for(let k=1;k<8;k++)g.lineTo(x+Math.sin(k*.9+ph+i)*10,H*.78-k*22);g.stroke();}
  }else if(F.kind==='cakes'){
    /* layer cakes and candy canes on the horizon */
    let x=-30;while(x<W+30){const w=rand(90,170),h=rand(60,130),y=H*.66-h;g.fillStyle=grad(y,H*.7);rr(g,x,y,w,h+60,14);g.fill();
      g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x,y+h*.45,w,6);g.fillStyle=F.top;g.beginPath();g.moveTo(x,y+14);for(let k=0;k<=8;k++)g.quadraticCurveTo(x+w*(k-.5)/8,y+(k%2?26:12),x+w*k/8,y+14);g.lineTo(x+w,y);g.lineTo(x,y);g.closePath();g.fill();
      g.fillStyle='#ff5a8a';g.beginPath();g.arc(x+w/2,y-8,8,0,TAU);g.fill();x+=w+rand(40,120);}
  }else if(F.kind==='craters'){
    /* a grey horizon with craters and a lander */
    const Y=x=>H*.66-Math.sin(x*.004+ph)*28-Math.sin(x*.013+ph)*10;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,Y(x));g.lineTo(W,H);g.closePath();g.fillStyle=grad(H*.55,H*.8);g.fill();
    for(let i=0;i<8;i++){const x=rand(0,W),r=rand(14,40);g.fillStyle='rgba(20,22,50,.25)';g.beginPath();g.ellipse(x,Y(x)+r*.5+6,r,r*.28,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;g.stroke();}
    const lx=rand(200,W-200),ly=Y(lx);g.fillStyle='rgba(220,224,240,.5)';g.fillRect(lx-14,ly-26,28,16);g.beginPath();g.moveTo(lx-14,ly-10);g.lineTo(lx-22,ly);g.moveTo(lx+14,ly-10);g.lineTo(lx+22,ly);g.strokeStyle='rgba(220,224,240,.5)';g.lineWidth=2;g.stroke();
  }
}
function decorX(g,kind,x,y){
  const out=w=>{g.strokeStyle=OL;g.lineWidth=w||1.2;g.lineJoin='round';g.stroke();};
  if(kind==='lamps'){g.fillStyle='#2a1d52';g.fillRect(x-1.2,y-22,2.4,23);g.beginPath();g.arc(x,y-24,4,0,TAU);g.fillStyle=pick(['#00e5ff','#ff4fd8','#ffe27a']);g.fill();out(1.2);g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(x,y-24,9,0,TAU);g.fill();g.globalCompositeOperation='source-over';}
  else if(kind==='coral'){const c=pick(['#ff6a8a','#ffb03a','#c070ff']);g.strokeStyle=c;g.lineCap='round';g.lineWidth=3.4;g.beginPath();g.moveTo(x,y+1);g.lineTo(x,y-12);g.moveTo(x,y-6);g.lineTo(x-5,y-12);g.moveTo(x,y-8);g.lineTo(x+5,y-15);g.stroke();}
  else if(kind==='lollies'){g.fillStyle='#fff';g.fillRect(x-.9,y-14,1.8,15);g.beginPath();g.arc(x,y-17,5,0,TAU);g.fillStyle=pick(['#ff5a8a','#7fe0ff','#ffe066','#b0ff7a']);g.fill();out(1.2);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;g.beginPath();g.arc(x,y-17,2.6,0,4.5);g.stroke();}
  else if(kind==='antennas'){g.strokeStyle='#c8ccdf';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y+1);g.lineTo(x,y-16);g.stroke();g.beginPath();g.arc(x,y-16,5,Math.PI*1.1,Math.PI*1.9);g.stroke();g.fillStyle='#ff5a4a';g.beginPath();g.arc(x,y-18,1.8,0,TAU);g.fill();}
}
function ambX(a,k,t,dt){
  if(k==='bubbles'){a.y-=(26+a.s*16)*dt;a.x+=Math.sin(t*2+a.p)*16*dt;return true;}
  if(k==='neon'){a.y-=(8+a.s*5)*dt;a.x+=(S.wind.x*5+Math.sin(t+a.p)*8)*dt;return true;}
  if(k==='sprinkles'){a.y+=(22+a.s*10)*dt;a.x+=(S.wind.x*7+Math.sin(t*1.3+a.p)*8)*dt;return true;}
  if(k==='dust'){a.x+=Math.cos(t*.3+a.p)*6*dt;a.y+=Math.sin(t*.4+a.p)*4*dt;return true;}
  return false;
}
function drawAmbX(g,k,t){
  if(k==='bubbles'){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;for(const a of S.amb){g.beginPath();g.arc(a.x,a.y,a.s*1.8,0,TAU);g.stroke();}return true;}
  if(k==='neon'){g.globalCompositeOperation='lighter';for(const a of S.amb){const f=.5+.5*Math.sin(t*3+a.p*4);g.fillStyle=(a.p>3?'rgba(0,229,255,':'rgba(255,79,216,')+(.5*f).toFixed(2)+')';g.fillRect(a.x-a.s,a.y-a.s,a.s*2,a.s*2);}g.globalCompositeOperation='source-over';return true;}
  if(k==='sprinkles'){for(const a of S.amb){g.save();g.translate(a.x,a.y);g.rotate(a.p+t);g.fillStyle=['#ff5a8a','#7fe0ff','#ffe066','#b0ff7a','#ffffff'][Math.floor(a.p*.8)%5];rr(g,-3,-1,6,2.2,1);g.fill();g.restore();}return true;}
  if(k==='dust'){g.fillStyle='rgba(220,226,255,.55)';for(const a of S.amb){g.beginPath();g.arc(a.x,a.y,a.s*.6,0,TAU);g.fill();}return true;}
  return false;
}

/* ----- weather ----- */
const WXN={quake:'Earthquake!',lowgrav:'Low gravity!',aurora:'Aurora: supers charge twice as fast',blizzard:'Blizzard: snow piles up',eclipse:'Eclipse: darkness falls'};
function pickWeather(hot){
  const r=Math.random();
  const k=r<.2?'tornado':r<.32?'rain':r<.44?'storm':r<.54?'fog':r<.64?'meteor':r<.73?'quake':r<.82?'lowgrav':r<.88?'aurora':r<.94?'blizzard':'eclipse';
  return hot&&(k==='blizzard')?'tornado':k;
}
function spawnWeatherX(k){
  S.wx={k,turns:{quake:3,lowgrav:4,aurora:3,blizzard:4,eclipse:3}[k],t:0,a:0,out:false};
  S.skill={name:WXN[k],look:{quake:'delver',lowgrav:'vortex',aurora:'leech',blizzard:'glacier',eclipse:'mirage'}[k],t:0,max:2.2,ss:true};noise(1,.2,k==='quake'?300:1100);
  if(k==='quake')sfx.rumble();
}
function weatherTurnX(k){
  if(k==='quake'){
    /* the ground cracks open in a couple of places and everyone standing is thrown up */
    S.shake=Math.max(S.shake,20);sfx.rumble();
    for(let n=0;n<2;n++){const x=Math.round(rand(80,W-80)),y=groundTop(x);if(y===null)continue;let cx=x,cy=y;for(let i=0;i<6;i++){carve(cx,cy,9-i*.6);cx+=rand(-9,9);cy+=13;}chunks(x,y,8,TH.soil.concat(TH.debris));}
    for(const v of S.vehicles)if(v.alive&&!v.falling&&!v.decoy){v.vy=-150;v.y-=3;v.air=true;jelly(v,-5);}
  }else if(k==='blizzard'){addSnow(5);for(const t of S.traps)t.snow=1;}
}
/* a layer of snow settles on every bit of ground that is open to the sky */
function addSnow(d){
  tctx.globalCompositeOperation='source-over';
  for(let x=1;x<W-1;x++){let y=0;while(y<H&&!solid[y*W+x])y++;if(y>=H||y<d+10)continue;
    for(let k=1;k<=d;k++)solid[(y-k)*W+x]=1;
    tctx.fillStyle='#ffffff';tctx.fillRect(x,y-d,1,d+1);tctx.fillStyle='rgba(160,200,240,.6)';tctx.fillRect(x,y,1,2);}
  terrDirty=true;
}
function drawWxX(g,t,w){
  const a=w.a;
  if(w.k==='lowgrav'){g.fillStyle='rgba(120,70,220,'+(.1*a).toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);g.globalCompositeOperation='lighter';
    for(let i=0;i<40;i++){const x=sr(3,i)*W,y=((sr(4,i)*H-t*(12+sr(5,i)*14))%H+H)%H,s=1+sr(6,i)*2.4;g.fillStyle='rgba(220,190,255,'+(.6*a).toFixed(2)+')';g.beginPath();g.arc(x+Math.sin(t+i)*8,y,s,0,TAU);g.fill();}g.globalCompositeOperation='source-over';}
  else if(w.k==='blizzard'){g.fillStyle='rgba(225,240,255,'+(.22*a).toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);g.fillStyle='rgba(255,255,255,'+(.9*a).toFixed(2)+')';const sl=S.wind.x*3+20;
    for(let i=0;i<220;i++){const ph=(t*(.5+sr(4,i)*.4)+sr(1,i))%1,x=((sr(2,i)*(W+400)+ph*sl*30)%(W+400)+W+400)%(W+400)-200,y=ph*(H+60)-30;g.beginPath();g.arc(x,y,1+sr(8,i)*2.2,0,TAU);g.fill();}}
  else if(w.k==='quake'){g.fillStyle='rgba(150,110,70,'+(.08*a).toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);g.fillStyle='rgba(120,90,60,'+(.6*a).toFixed(2)+')';
    for(let i=0;i<50;i++){const ph=(t*(.7+sr(4,i)*.5)+sr(1,i))%1;g.fillRect(sr(2,i)*W,ph*H,2,2);}}
  else if(w.k==='eclipse'){
    /* darkness everywhere except around fighters and shots */
    if(!drawWxX.c)drawWxX.c=mk(W,H);const c=drawWxX.c,cg=c.getContext('2d');cg.globalCompositeOperation='source-over';cg.clearRect(0,0,W,H);cg.fillStyle='rgba(6,4,20,'+(.86*a).toFixed(2)+')';cg.fillRect(0,0,W,H);
    cg.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const rg=cg.createRadialGradient(x,y,r*.35,x,y,r);rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=rg;cg.beginPath();cg.arc(x,y,r,0,TAU);cg.fill();};
    for(const v of S.vehicles)if(v.alive&&!(v.hidden&&v.isAI))hole(v.x,v.y-26,v===S.cur?190:120);for(const p of S.proj)hole(p.x,p.y,90);for(const f of S.fires)hole(f.x,f.y,f.r*3);
    cg.globalCompositeOperation='source-over';g.drawImage(c,0,0);
    g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,200,120,'+(.05*a).toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);g.globalCompositeOperation='source-over';}
}
/* sky effects drawn behind the terrain: the aurora's flowing curtains */
function drawSkyFx(g,t){
  if(!S.wx||S.wx.k!=='aurora')return;const a=S.wx.a;g.save();g.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){const cols=[['80,255,170','60,160,255'],['180,120,255','80,255,200'],['255,120,220','120,180,255']][k],base=90+k*46;
    g.beginPath();for(let x=-40;x<=W+40;x+=20){const y=base+Math.sin(x*.006+t*.6+k*2)*34+Math.sin(x*.017-t*.9+k)*14;if(x===-40)g.moveTo(x,y);else g.lineTo(x,y);}
    for(let x=W+40;x>=-40;x-=20){const y=base+170+Math.sin(x*.005+t*.5+k)*40;g.lineTo(x,y);}g.closePath();
    const gr=g.createLinearGradient(0,base-40,0,base+200);gr.addColorStop(0,'rgba('+cols[0]+','+(.42*a).toFixed(2)+')');gr.addColorStop(.5,'rgba('+cols[1]+','+(.18*a).toFixed(2)+')');gr.addColorStop(1,'rgba('+cols[1]+',0)');g.fillStyle=gr;g.fill();}
  g.restore();
}

/* ----- fighter mechanics ----- */
/* Magnet's force fields push enemy shots away. Read by stepP, so the computer's aim accounts for them. */
function fieldPush(p){
  const F=S.fields;for(let i=0;i<F.length;i++){const f=F[i];if(p.owner&&p.owner.team===f.team)continue;const dx=p.x-f.x,dy=p.y-f.y,d2=dx*dx+dy*dy;if(d2>f.r*f.r||d2<1)continue;
    const d=Math.sqrt(d2),k=(1-d/f.r)*2600*DT;p.vx+=dx/d*k;p.vy+=dy/d*k;}
}
function surfNormal(x,y){
  let nx=0,ny=0;const X=x|0,Y=y|0;for(let dy=-6;dy<=6;dy+=2)for(let dx=-6;dx<=6;dx+=2)if(isSolid(X+dx,Y+dy)){nx-=dx;ny-=dy;}
  const l=Math.hypot(nx,ny);return l<.01?{nx:0,ny:-1}:{nx:nx/l,ny:ny/l};
}
/* Prism's Refract: blast where it lands, then split into beams that bounce back up */
function refract(p){
  const hx=p.x,hy=p.y,s=p.spec;explode(hx,hy,s,p.look,p.owner,p.boost);p.dead=true;
  const n=surfNormal(hx,hy),dot=p.vx*n.nx+p.vy*n.ny;let rvx=(p.vx-2*dot*n.nx)*.72,rvy=(p.vy-2*dot*n.ny)*.72;if(rvy>-200)rvy=-200;
  for(let i=0;i<s.refract;i++){const an=(i-(s.refract-1)/2)*.34,c=Math.cos(an),si=Math.sin(an);
    S.proj.push({x:hx+n.nx*8,y:hy+n.ny*8,vx:rvx*c-rvy*si,vy:rvx*si+rvy*c,t:p.t,spec:Object.assign({},s,{refract:0}),owner:p.owner,wm:p.wm,gm:p.gm,mode:'fly',trail:[],split:0,dead:false,look:p.look,sc:p.sc*.85,boost:p.boost,bounces:0,refr:1});}
  sfx.chime();gooBurst(hx,hy,10,['#ffffff','#ffb8ff','#9fefff'],380,6,.8);
}
/* Seedling's trees: solid cover with a canopy, which bursts after four turns */
function buildTree(x,y){
  x=Math.round(clamp(x,34,W-34));y=Math.round(clamp(y,110,H-6));
  const fill=(cx,cy,r)=>{for(let yy=Math.max(0,cy-r|0);yy<=Math.min(H-1,cy+r);yy++)for(let xx=Math.max(0,cx-r|0);xx<=Math.min(W-1,cx+r);xx++){const dx=xx-cx,dy=yy-cy;if(dx*dx+dy*dy<=r*r)solid[yy*W+xx]=1;}};
  for(let yy=y-60;yy<=Math.min(H-1,y+6);yy++)for(let xx=x-6;xx<=x+6;xx++)solid[yy*W+xx]=1;
  fill(x,y-74,27);fill(x-21,y-60,17);fill(x+21,y-60,17);
  const g=tctx;g.globalCompositeOperation='source-over';g.lineJoin='round';
  g.beginPath();g.moveTo(x-6,y+6);g.lineTo(x-5,y-56);g.lineTo(x+5,y-56);g.lineTo(x+6,y+6);g.closePath();g.fillStyle='#9a6234';g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.stroke();
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-3,y-50,2,50);
  const blob=()=>{g.beginPath();g.arc(x,y-74,27,0,TAU);g.moveTo(x-4,y-60);g.arc(x-21,y-60,17,0,TAU);g.moveTo(x+38,y-60);g.arc(x+21,y-60,17,0,TAU);};
  blob();g.strokeStyle=OL;g.lineWidth=5;g.stroke();blob();g.fillStyle='#4fc45a';g.fill();
  g.fillStyle='#7fe06a';g.beginPath();g.arc(x-6,y-82,15,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(x-10,y-90,8,4,-.5,0,TAU);g.fill();
  g.fillStyle='#ff6a8a';for(const q of[[12,-80],[-16,-64],[20,-56],[-2,-66]]){g.beginPath();g.arc(x+q[0],y+q[1],3.2,0,TAU);g.fill();}
  terrDirty=true;
}
function plantTree(x,y,owner){
  if(S.trees.length>=6)return;buildTree(x,y);S.trees.push({x:Math.round(clamp(x,34,W-34)),y:Math.round(clamp(y,110,H-6)),turns:4,team:owner?owner.team:-1,owner});
  gooBurst(x,y-60,12,['#7fe06a','#4fc45a','#ffffff'],300,7,1.2);sfx.grow();
}
/* extra shot effects, called from shotExtras */
function shotExtrasX(x,y,s,owner){
  if(s.hook&&owner&&owner.alive){
    const R=s.blast*(s.hookAll?1.9:1.1),foes=S.vehicles.filter(v=>v.alive&&v!==owner&&v.team!==owner.team&&Math.hypot(v.x-x,v.y-v.cy-y)<R+v.rad).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    if(foes.length){for(const v of s.hookAll?foes:[foes[0]]){const dir=Math.sign(owner.x-v.x)||1,dist=Math.min(s.hook,Math.abs(owner.x-v.x)-44);if(dist<=8)continue;
        v.vx=dir*dist*1.4;v.vy=-220;v.y-=4;v.air=true;v.fx=0;v.lastBy=owner.team;v.lastByV=owner.id;v.lastT=S.time;S.chains.push({a:owner.id,b:v.id,t:0,max:.7});
        S.texts.push({x:v.x+12,y:v.y-146,text:'HOOKED!',life:1.4,color:'#bff0ff',size:24,rot:.07});}
      sfx.chain();}
    else if(!s.hookAll){const dx=x-owner.x,d=Math.min(Math.abs(dx),300);if(d>30){owner.vx=Math.sign(dx)*d*1.05;owner.vy=-280;owner.y-=4;owner.air=true;owner.fx=0;S.chains.push({a:owner.id,x,y,t:0,max:.6});sfx.chain();}}
  }
  if(s.tree)for(let i=0;i<s.tree;i++){const tx=Math.round(x+(i-(s.tree-1)/2)*72),gy=groundAt(tx,Math.round(y));if(gy!==null)plantTree(tx,gy,owner);}
  if(s.field){S.fields.push({x,y:y-24,r:140,team:owner?owner.team:-1,turns:3});while(S.fields.length>3)S.fields.shift();sfx.field();}
  if(s.magnet){
    for(const c of S.crates)if(!c.dead&&Math.abs(c.x-x)<280){c.x=Math.round(x+(c.x-x)*.25);c.y=Math.min(c.y,y-40);c.landed=false;}
    for(const o of S.props)if(!o.dead&&Math.abs(o.x-x)<280&&o.k==='barrel'){o.x=Math.round(x+(o.x-x)*.3);o.y-=12;}
    blastProps(x,y,s,owner);
  }
  if(s.echo&&!s.isEcho){S.echoes.push({x,y,s:Object.assign({isEcho:1},s.echo),owner,n:s.echo.n});}
}

/* ----- items ----- */
const BEACON={name:'Beacon',beacon:true,item:'beacon',wind:1,delay:450,dmg:0,crater:0,blast:0};
SHOP.push({k:'od',name:'Overdrive',desc:'One extra Overdrive next round: a shot with +25% damage',cost:140,max:2},
  {k:'beacon',name:'Beacon',desc:'One extra Beacon next round: shoot it, and warp there when your next turn starts',cost:90,max:2},
  {k:'lock',name:'Wind lock',desc:'One extra Wind lock next round: the wind stays as it is for three turns',cost:80,max:2});
Object.assign(CRATES,{od:['OD','#ff5a4a','+1 OVERDRIVE'],beacon:['BC','#8fffe0','+1 BEACON'],lock:['WL','#e0e8ff','+1 WIND LOCK']});
function useLock(v){if(v.items.lock<=0)return;v.items.lock--;S.windLock=3;S.texts.push({x:v.x,y:v.y-112,text:'WIND LOCKED',life:1.4,color:'#e0e8ff',size:24});tone(600,300,.2,'square',.07);}

/* ----- turn hooks ----- */
function startTurnX(v){
  /* the tide: rises late in the round (from turn 8 in Coral Deep), and anything under it takes damage */
  const ts=S.rule.tide||34;if(!S.cfg.tut&&!S.cfg.chal&&S.turnN>ts)S.seaT=Math.min(190,(S.turnN-ts)*10);
  if(v.alive&&!v.decoy&&v.y>seaY()+6){hurt(v,70,null);S.texts.push({x:v.x+10,y:v.y-146,text:'SUBMERGED',life:1.4,color:'#9adcff',size:24,rot:.07});}
  for(const f of S.fields)f.turns--;S.fields=S.fields.filter(f=>f.turns>0);
  for(const e of S.echoes){e.n--;const q=e;after(.3,()=>{sfx.echo();explode(q.x,q.y,q.s,'echo',q.owner);S.rings.push({x:q.x,y:q.y,r:q.s.blast*2,life:.6,max:.6,col:'#c8a0ff'});});}S.echoes=S.echoes.filter(e=>e.n>0);
  for(const t of S.trees){t.turns--;if(t.turns<=0){const q=t;after(.2,()=>{explode(q.x,q.y-64,{dmg:100,crater:38,blast:58},'seedling',q.owner);carve(q.x,q.y-30,13);carve(q.x,q.y-8,11);});}}S.trees=S.trees.filter(t=>t.turns>0);
  const b=S.beacons.find(o=>o.v===v.id);if(b&&v.alive){S.beacons=S.beacons.filter(o=>o!==b);burst(v.x,v.y-10,14,'#8fffe0');v.x=clamp(Math.round(b.x),14,W-14);v.y=Math.round(b.y);v.vy=0;burst(v.x,v.y-10,18,'#8fffe0');gooBurst(v.x,v.y-20,14,['#8fffe0','#ffffff'],300,7);sfx.tele();}
  v.beacon=false;v.od=false;
  if(v.raid&&v.alive){v.rt=(v.rt||0)+1;v.items.dual=9;if(v.rt%3===0&&v.ss<SSMAX){v.ss=SSMAX;S.texts.push({x:v.x,y:v.y-160,text:'ENRAGED',life:1.5,color:'#ff5a4a',size:30,rot:-.05});}}
  driftTurn();
  /* the first time you play one of the newer fighters, a tip says how its tricks work */
  if(!v.isAI&&isLocal(v)&&FTIP[v.type]&&!S.cfg.demo&&!S.cfg.tut){PF.tips=PF.tips||{};if(!PF.tips[v.type]){PF.tips[v.type]=1;savePF();toast(FTIP[v.type]);}}
}
const FTIP={anchor:'Anchor: Grapple drags the nearest enemy towards you. Pull them over a cliff edge, or fire at bare ground to haul yourself there.',
  seedling:'Seedling: Sapling grows a tree you can hide behind. Each tree bursts after four turns, so plant them next to enemies.',
  prism:'Prism: its beams barely feel the wind. Refract splits off the ground, so aim it at the floor just short of a target.',
  magnet:'Magnet: Repulsor leaves a force field that pushes enemy shots away for three turns. Drop one in front of yourself.',
  echo:'Echo: Reverb blasts again when the next turn starts. Aim where the enemy will still be standing.'};
/* returns true when the round ended here (King of the Hill) */
function finishTurnX(v){
  const K=S.koth;if(K&&v.alive&&!v.decoy&&Math.abs(v.x-K.x)<K.r&&!v.falling){K.sc[v.team]++;S.texts.push({x:K.x,y:(groundTop(K.x)||400)-120,text:'+1 '+(v.owner==='You'?'YOU':v.owner.toUpperCase()),life:1.6,color:TEAM[v.team],size:30});sfx.coin();
    if(K.sc[v.team]>=K.need){gameOver(v);return true;}}
  return false;
}
function updateExtra(dt){
  S.grav=wxOn('lowgrav')?.55:1;
  for(const c of S.chains)c.t+=dt;S.chains=S.chains.filter(c=>c.t<c.max);
  driftUpdate(dt);
}
function drawExtraWorld(g,t){
  /* force fields: a wobbling liquid bubble */
  for(const f of S.fields){g.save();g.translate(f.x,f.y);const C=PAL[f.team]||PAL[0];g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(0,0,f.r*.4,0,0,f.r);rg.addColorStop(0,'rgba(255,120,120,0)');rg.addColorStop(.85,hexA(C.main,.18));rg.addColorStop(1,hexA(C.light,.4));g.fillStyle=rg;
    g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=f.r*(1+.03*Math.sin(a*5+t*3)+.02*Math.sin(a*9-t*4));g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.fill();g.globalCompositeOperation='source-over';
    g.strokeStyle=hexA(C.light,.8);g.lineWidth=2.5;g.setLineDash([12,10]);g.lineDashOffset=-t*30;g.stroke();g.setLineDash([]);g.restore();}
  /* echo marks: rings that pulse until they go off */
  for(const e of S.echoes){const k=(t*1.6)%1;g.save();g.strokeStyle='rgba(200,160,255,'+(1-k).toFixed(2)+')';g.lineWidth=3;g.beginPath();g.arc(e.x,e.y,e.s.blast*(.4+k),0,TAU);g.stroke();g.font=FONT(16,800);g.textAlign='center';otext(g,'ECHO ×'+e.n,e.x,e.y-e.s.blast-10,'#e0c8ff',4);g.restore();}
  /* trees: a countdown leaf over each */
  for(const tr of S.trees){g.font=FONT(15,800);g.textAlign='center';otext(g,String(tr.turns),tr.x,tr.y-108+Math.sin(t*3+tr.x)*2,tr.turns<=1?'#ff6a4a':'#b8f05a',4);}
  /* beacons */
  for(const b of S.beacons){g.save();g.translate(b.x,b.y);g.globalCompositeOperation='lighter';const h=40+Math.sin(t*4)*6,gr=g.createLinearGradient(0,-h,0,0);gr.addColorStop(0,'rgba(143,255,224,0)');gr.addColorStop(1,'rgba(143,255,224,.6)');g.fillStyle=gr;g.fillRect(-8,-h,16,h);g.globalCompositeOperation='source-over';
    g.beginPath();g.moveTo(0,-14);g.lineTo(6,0);g.lineTo(-6,0);g.closePath();g.fillStyle='#8fffe0';g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke();g.restore();}
  /* grapple chains */
  for(const c of S.chains){const a=S.vehicles.find(v=>v.id===c.a);if(!a)continue;const b=c.b!==undefined?S.vehicles.find(v=>v.id===c.b):null,bx=b?b.x:c.x,by=b?b.y-b.cy:c.y,k=1-c.t/c.max;
    g.save();g.globalAlpha=k;g.strokeStyle=OL;g.lineWidth=5;g.beginPath();g.moveTo(a.x,a.y-a.cy);g.lineTo(bx,by);g.stroke();g.strokeStyle='#cfe6f7';g.lineWidth=2.6;g.setLineDash([7,5]);g.beginPath();g.moveTo(a.x,a.y-a.cy);g.lineTo(bx,by);g.stroke();g.setLineDash([]);g.restore();}
  /* King of the Hill zone: a column of glowing liquid light */
  const K=S.koth;if(K){const gy=Math.min(groundTopSafe(K.x),H),c=K.sc[0]>K.sc[1]?TEAM[0]:K.sc[1]>K.sc[0]?TEAM[1]:'#ffffff';g.save();g.globalCompositeOperation='lighter';
    const gr=g.createLinearGradient(0,gy-260,0,gy);gr.addColorStop(0,hexA(c,0));gr.addColorStop(1,hexA(c,.28));g.fillStyle=gr;g.beginPath();g.moveTo(K.x-K.r,gy);for(let i=0;i<=16;i++){const x=K.x-K.r+i*K.r/8;g.lineTo(x,gy-240-Math.sin(t*2+i*.8)*16);}g.lineTo(K.x+K.r,gy);g.closePath();g.fill();
    g.globalCompositeOperation='source-over';g.strokeStyle=hexA(c,.9);g.lineWidth=3;g.setLineDash([10,8]);g.lineDashOffset=t*20;g.beginPath();g.ellipse(K.x,gy,K.r,12,0,0,TAU);g.stroke();g.setLineDash([]);
    g.font=FONT(18,800);g.textAlign='center';otext(g,'HILL',K.x,gy-250,'#fff',4.5);g.restore();}
}
function drawExtraScreen(g,t){
  const K=S.koth;if(K){g.font=FONT(22,800);g.textAlign='center';const nm=S.cfg.online&&S.m?[sideName(S.m,0),sideName(S.m,1)]:S.m?S.m.names:['You','Computer'];
    otext(g,nm[0]+' '+K.sc[0]+'  ·  HILL to '+K.need+'  ·  '+K.sc[1]+' '+nm[1],W/2,124+UIM.t,'#fff',5);}
  if(S.windLock>0){g.font=FONT(13,800);g.textAlign='center';otext(g,'LOCKED '+S.windLock,W/2,124+UIM.t+(K?22:0),'#e0e8ff',4);}
}

/* ----- modes ----- */
function ffaX(i,n){const slot=(i+.5)/n;return 70+(W-140)*slot+rand(-24,24);}
function setupModes(cfg){
  S.koth=null;
  if(cfg.koth){let x=W/2,best=1e9;for(let d=0;d<=200;d+=10)for(const sd of[-1,1]){const xx=W/2+sd*d,gy=groundTop(xx);if(gy!==null&&gy<best-30){best=gy;x=xx;}}S.koth={x,r:88,sc:[0,0],need:6};}
  if(cfg.rule==='raid')for(const v of S.vehicles)if(v.team===0&&v.isAI){v.owner='Ally';}
  if(cfg.rule==='raid'){const b=S.vehicles.find(v=>v.team===1);if(b){b.raid=true;b.name='Titan '+VEH[b.type].name;b.hat='crown';}}
  if(S.rule.ssStart)for(const v of S.vehicles)v.ss=Math.max(v.ss,S.rule.ssStart);
  initDrift();
}
const newStN=n=>Array.from({length:n},newSt);
/* anonymous round results for balancing (live site only, off with PF.tel=false): fighters per side, map, setting,
   rules, which sides were human, who won, turns. No names, ids or IP (the server logs only the time and these fields). */
function sendStats(w){
  try{const c=S.cfg;if(c.demo||c.tut||c.chal||PF.tel===false||!/^arcfall\.ez8\.(games|tools)$/.test(location.hostname)||(c.online&&!NET.host))return;
    const sides=S.vehicles.filter(v=>!v.decoy).reduce((a,v)=>{(a[v.team]=a[v.team]||[]).push(v.type);return a;},[]);
    const human=c.online?c.pids.map((p,i)=>p.some(x=>!(c.bots||[]).includes(x))?i:-1).filter(i=>i>=0):c.mode==='pvp'?[0,1]:[0];
    const q=new URLSearchParams({v:1,m:c.online?'on':c.mode,r:c.rule||'classic',d:c.diff,mp:S.mapKey,th:S.themeKey,s:sides.map(a=>(a||[]).join('+')).join('|'),h:human.join(''),w:w?w.team:-1,t:S.turnN,c:c.campaign===undefined?'':c.campaign,k:Math.random().toString(36).slice(2,8)});
    const im=new Image();im.src='/t.gif?'+q.toString();}catch(e){}
}
function syncTel(){const b=$('profTel');if(b)b.textContent=PF.tel===false?'Anonymous stats: off':'Anonymous stats: on';}
/* online: what guests need to draw the new things (host-only objects are flattened) */
function extSnap(){return {fields:S.fields,echoes:S.echoes.map(e=>({x:e.x,y:e.y,n:e.n,s:{blast:e.s.blast}})),trees:S.trees.map(t=>({x:t.x,y:t.y,turns:t.turns})),beacons:S.beacons,koth:S.koth,lock:S.windLock||0,seaT:S.seaT,chains:S.chains};}
function extApply(x){S.fields=x.fields||[];S.echoes=x.echoes||[];S.trees=x.trees||[];S.beacons=x.beacons||[];S.koth=x.koth;S.windLock=x.lock;if(x.seaT!==undefined)S.seaT=x.seaT;S.chains=x.chains||[];S.grav=wxOn('lowgrav')?.55:1;}

/* terrain edits are replayed on guests: wrap every terrain-changing function (netWrap is in 05-online.js) */
carve=netWrap('carve',carve);buildMound=netWrap('buildMound',buildMound);buildWall=netWrap('buildWall',buildWall);buildSlab=netWrap('buildSlab',buildSlab);stain=netWrap('stain',stain);
const TERR={carve:(...a)=>carve(...a),buildMound:(...a)=>buildMound(...a),buildWall:(...a)=>buildWall(...a),buildSlab:(...a)=>buildSlab(...a),stain:(...a)=>stain(...a)};
shiftRegion=netWrap('shiftRegion',shiftRegion);buildTree=netWrap('buildTree',buildTree);addSnow=netWrap('addSnow',addSnow);
Object.assign(TERR,{shiftRegion:(...a)=>shiftRegion(...a),buildTree:(...a)=>buildTree(...a),addSnow:(...a)=>addSnow(...a)});
