/* Arcfall · The update loop, liquid effects, graphics quality. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- update ---------- */
const canAct=()=>S&&S.state==='aim'&&!S.cur.isAI&&!S.cur.falling&&!S.charging&&(NET.remote!==false?S.cur.pid===NET.remote:isLocal(S.cur));
function humanUpdate(v,dt){
  const remote=S.cfg.online&&!isLocal(v),held=remote?heldOf(v.pid):heldL,heldAt=remote?NET.heldAtBy[v.pid]:heldAtL; /* another browser's keys drive its fighter */
  if(S.cfg.tut)S.timer=TURN_TIME;else S.timer-=dt;
  if(S.timer<=0){if(S.charging&&v.power>=3)fire(v);else{S.texts.push({x:v.x,y:v.y-112,text:'TIME',life:1.2,color:'#ff6b6b'});toResolve(v,400);}return;}
  if(v.falling)return;
  if(held.fire){if(!S.charging){S.charging=true;v.power=0;}v.power=Math.min(100,v.power+42*dt);return;}
  if(S.charging){if(v.power<3){S.charging=false;v.power=0;}else fire(v);return;}
  if(held.left!==held.right)drive(v,held.left?-1:1,dt,false);
  if(held.up!==held.down){
    const k=held.up?'up':'down';
    if(performance.now()-heldAt[k]>280){S.angAcc+=38*dt;while(S.angAcc>=1){S.angAcc-=1;v.angle=clamp(Math.round(v.angle)+(held.up?1:-1),0,90);}}
  }
}
function update(dt){
  if(!S)return;
  if(NET.on&&!NET.host&&S.cfg.online){guestUpdate(dt);return;}
  const raw=dt,cm=S.cam;
  if(S.wipe>0)S.wipe-=raw;
  S.flash=Math.max(0,S.flash-raw*2.6);
  if(S.dimHold>0)S.dimHold-=raw;else S.dim=Math.max(0,S.dim-raw*1.4);
  if(cm.hold>0)cm.hold-=raw;else if(S.proj.length&&!S.over&&!S.cfg.demo){const p=S.proj[0];cm.tz=1.16;cm.tx=p.x;cm.ty=Math.max(140,p.y);}else cm.tz=1;
  {const k=Math.min(1,raw*8);cm.z+=(cm.tz-cm.z)*k;cm.x+=(cm.tx-cm.x)*k;cm.y+=(cm.ty-cm.y)*k;}
  if(S.cut){S.cut.t+=raw;if(S.cut.t>=S.cut.max)S.cut=null;return;}
  if(S.skill){S.skill.t+=raw;if(S.skill.t>S.skill.max)S.skill=null;}
  if(S.freeze>0){S.freeze-=raw;return;}
  if(S.slow>0){S.slow-=raw;dt*=.3;}
  S.time+=dt;
  if(S.charging&&S.cur&&!S.cfg.demo){const k=Math.floor(S.cur.power/8);if(k!==S.chgK){S.chgK=k;sfx.charge(S.cur.power);}}else S.chgK=-1;
  if(S.tut&&!S.over)tutUpdate();
  for(const f of S.fx){f.t+=dt;if(!f.b&&(f.k==='ice'||f.k==='rock')&&f.t>f.max*.72){f.b=1;for(let q=0;q<26;q++)S.parts.push({x:f.x+rand(-f.r,f.r)*.8,y:f.y-rand(0,f.r*1.4),vx:rand(-160,160),vy:rand(-220,40),life:rand(.5,1),max:1,color:f.k==='ice'?pick(['#dff4ff','#ffffff','#8fc8ff']):pick(TH.soil),size:rand(3,7),k:'d'});}}
  S.fx=S.fx.filter(f=>f.t<f.max);
  for(const v of S.vehicles)if(v.alive&&v.ss>=SSMAX&&Math.random()<dt*9)S.parts.push({x:v.x+rand(-18,18),y:v.y-rand(0,10),vx:rand(-8,8),vy:rand(-70,-40),life:rand(.5,.9),max:.9,color:ELEM[v.type][0],size:rand(1.6,3.2),g:-40});
  if(S.timers.length){const due=S.timers.filter(t=>t.t<=S.time);if(due.length){S.timers=S.timers.filter(t=>t.t>S.time);for(const t of due)t.fn();}}
  for(const c of S.clouds){c.x+=(S.wind.x*1.6+4)*dt*(c.far?.4:1);if(c.x>W+240)c.x=-240;if(c.x<-240)c.x=W+240;}
  if(!S.over){
    const v=S.cur;
    if(S.state==='aim')humanUpdate(v,dt);else if(S.state==='ai')aiUpdate(v,dt);
    if((S.state==='aim'||S.state==='ai')&&!v.alive)toResolve(v,0);
  }
  if(S.proj.length){
    const n=Math.max(1,Math.round(dt/DT));
    for(let i=0;i<n;i++)for(let j=0;j<S.proj.length;j++){const p=S.proj[j];if(!p.dead)updateProj(p);}
    S.proj=S.proj.filter(p=>!p.dead);
    for(const p of S.proj){p.trail.push(p.x,p.y);if(p.trail.length>(p.spec.ss?48:32))p.trail.splice(0,2);emitTrail(p,dt);if(p.y>seaY()&&!p.wet){p.wet=1;seaSplash(p.x,!!p.spec.ss);}if(p.spec.ss){S.dim=Math.max(S.dim,.3);S.dimHold=Math.max(S.dimHold,.05);}}
  }
  let falling=false;
  for(const v of S.vehicles){if(!v.alive)continue;settleVeh(v,dt);
    if(v.slide>=1&&!v.falling&&S.time-(v.drv||0)>.05){v.sAcc=(v.sAcc||0)+(30+v.slide*4)*dt;while(v.sAcc>=1&&v.slide>=1){v.sAcc-=1;v.slide-=1;if(!moveStep(v,v.slideDir,v.isAI&&!v.hitSlide)){v.slide=0;break;}if(Math.random()<.4)S.parts.push({x:v.x-v.slideDir*14,y:v.y-2,vx:-v.slideDir*rand(10,40),vy:rand(-30,-8),life:.4,max:.4,color:'#ffffff',size:rand(1.5,3),g:60});}}
    updateJelly(v,dt);if(v.y>seaY()+6&&!v.wet){v.wet=1;seaSplash(v.x,true);}else if(v.y<seaY()-6)v.wet=0;
    if(v.falling||v.slide>=1)falling=true;if(v.hurtT>0)v.hurtT-=dt;if(v.recoil>0)v.recoil=Math.max(0,v.recoil-5*dt);
    if(v.hp<v.maxhp*.3&&Math.random()<dt*14)S.parts.push({x:v.x+rand(-8,8),y:v.y-26,vx:rand(-12,12)+S.wind.x*2,vy:rand(-45,-25),life:rand(.6,1.1),max:1.1,color:'#4a4c5e',size:rand(4,7),g:-30,k:'s'});}
  for(const p of S.parts)partStep(p,dt);
  S.parts=S.parts.filter(p=>p.life>0);if(S.parts.length>partCap())S.parts.splice(0,S.parts.length-partCap());
  for(const t of S.texts){t.y-=26*dt;t.life-=dt;}S.texts=S.texts.filter(t=>t.life>0);
  for(const b of S.bolts)b.life-=dt;S.bolts=S.bolts.filter(b=>b.life>0);
  for(const r of S.rings)r.life-=dt;S.rings=S.rings.filter(r=>r.life>0);
  for(const f of S.fires)f.life-=dt;S.fires=S.fires.filter(f=>f.life>0);
  updateAmbient(dt);updateWeather(dt);updateStage(dt);updateGoo(dt);updateSea(dt);updateExtra(dt);
  if(S.koFx){S.koFx.t+=raw;if(S.koFx.t>S.koFx.max)S.koFx=null;}
  if(S.banner){S.banner.life-=dt;if(S.banner.life<=0)S.banner=null;}
  S.shake=Math.max(0,S.shake-40*dt);
  if(S.state==='flight'&&!S.over){
    if(!S.proj.length&&!S.timers.length&&!S.marks.length&&!falling){S.settle+=dt;if(S.settle>.75)finishTurn();}else S.settle=0;
  }
}

/* ---------- liquid ---------- */
/* Goo: liquid drops drawn as one body (shared ink outline, fill, shade and gloss), so nearby drops merge and pull
   apart like liquid. Shot trails, splashes, hits and knockouts all feed it. Visual only (never read by the simulation). */
const gooCap=()=>GQ===2?700:GQ===1?320:0;
function goo(x,y,vx,vy,r,c,life,o){
  if(!S||!S.goo||GQ===0||S.cfg.demo&&S.goo.length>200)return;
  const b={x,y,vx,vy,r,c,life,max:life,g:o&&o.g!==undefined?o.g:620,st:0,drag:o&&o.drag||0};if(o&&o.loc)b.loc=1;S.goo.push(b);
  if(S.goo.length>gooCap())S.goo.splice(0,S.goo.length-gooCap());
}
/* a splash: n drops thrown out from (x,y), biased upward, in the given colours */
function gooBurst(x,y,n,cols,sp,rr,up,loc){
  for(let i=0;i<n;i++){const a=-Math.PI/2+rand(-1,1)*(up||1.4),v=rand(.35,1)*(sp||340);goo(x+rand(-4,4),y+rand(-4,4),Math.cos(a)*v,Math.sin(a)*v,rand(.55,1)*(rr||8),pick(cols),rand(.7,1.4),loc?{loc:1}:null);}
}
function updateGoo(dt){
  const L=S.goo;if(!L||!L.length)return;const sy=seaY(),gm=gravMul();
  for(const b of L){b.life-=dt;
    if(b.st){b.y+=b.st*dt;if(!isSolid(b.x,b.y+b.r*.4))b.st=0;continue;}
    b.vy+=b.g*gm*dt;if(b.drag){const k=Math.max(0,1-b.drag*dt);b.vx*=k;b.vy*=k;}b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.g>0&&isSolid(b.x,b.y+b.r*.4)){b.st=rand(4,14);b.vx=b.vy=0;let n=0;while(isSolid(b.x,b.y)&&n++<12)b.y--;}
    if(b.y>sy&&b.g>0){b.life=0;if(Math.random()<.3)seaPoke(b.x,b.vy*.004);}}
  S.goo=L.filter(b=>b.life>0);
}
function drawGoo(g){
  const L=S.goo;if(!L||!L.length||GQ===0)return;
  /* three passes: every drop's ink outline, then every fill, then gloss. Overlapping drops share one outline, so they read as one body of liquid */
  const R=b=>{const k=b.life/b.max;return b.r*(k<.4?k/.4:1);};
  g.save();g.fillStyle=OL;g.beginPath();
  for(const b of L){const r=R(b);if(r<.6)continue;const sx=b.st?1.25:1,sy=b.st?.8:1;g.moveTo(b.x+r*sx+2.6,b.y);g.ellipse(b.x,b.y,r*sx+2.6,r*sy+2.6,0,0,TAU);}
  g.fill();
  let cur=null;
  for(const b of L){const r=R(b);if(r<.6)continue;if(b.c!==cur){if(cur)g.fill();cur=b.c;g.fillStyle=cur;g.beginPath();}const sx=b.st?1.25:1,sy=b.st?.8:1;g.moveTo(b.x+r*sx,b.y);g.ellipse(b.x,b.y,r*sx,r*sy,0,0,TAU);}
  if(cur)g.fill();
  g.fillStyle='rgba(29,33,69,.18)';g.beginPath();
  for(const b of L){const r=R(b);if(r<3)continue;g.moveTo(b.x+r*.8,b.y+r*.35);g.ellipse(b.x,b.y+r*.35,r*.8,r*.5,0,0,Math.PI);}
  g.fill();
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();
  for(const b of L){const r=R(b);if(r<2.6)continue;const hx=b.x-r*.35,hy=b.y-r*.42;g.moveTo(hx+r*.3,hy);g.ellipse(hx,hy,r*.3,r*.2,-.5,0,TAU);}
  g.fill();g.restore();
}
/* the liquid at the bottom of the world: a chain of springs that ripples when things fall in, in the theme's colour.
   The tide (S.tide) raises it late in a round; fighters under it take damage at the start of each turn. */
const SEAN=161;
const seaY=()=>H-14-(S&&S.tide||0);
function initSea(){S.sea={h:new Float32Array(SEAN),v:new Float32Array(SEAN)};S.tide=0;}
function seaPoke(x,f){if(!S.sea)return;const i=clamp(Math.round(x/(W/(SEAN-1))),0,SEAN-1);S.sea.v[i]+=f*60;if(i>0)S.sea.v[i-1]+=f*30;if(i<SEAN-1)S.sea.v[i+1]+=f*30;}
function seaSplash(x,big,col){
  seaPoke(x,big?6:2.4);const C=TH.sea||['#3db4ff','#9adcff'];
  gooBurst(x,seaY()-2,big?26:9,[C[0],C[1],'#ffffff'],big?520:300,big?9:6,.55,true);
  if(big)sfx.splash();else tone(500,180,.12,'sine',.06);
}
function updateSea(dt){
  const s=S.sea;if(!s)return;const h=s.h,v=s.v;
  for(let i=0;i<SEAN;i++){v[i]+=(-90*h[i]-3.2*v[i])*dt;}
  for(let k=0;k<2;k++)for(let i=0;i<SEAN;i++){const l=i>0?h[i-1]:h[i],r=i<SEAN-1?h[i+1]:h[i];v[i]+=(l+r-2*h[i])*120*dt;}
  for(let i=0;i<SEAN;i++)h[i]+=v[i]*dt;
  if(S.seaT!==undefined){const ty=S.seaT;S.tide+=(ty-S.tide)*Math.min(1,dt*1.5);}
}
function drawSea(g,t){
  if(!S.sea)return;const s=S.sea,C=TH.sea||['#3db4ff','#9adcff'],y0=seaY(),step=W/(SEAN-1);
  const Y=i=>y0+s.h[i]+Math.sin(t*1.7+i*.35)*1.6+Math.sin(t*2.9-i*.21)*1.1;
  g.save();g.beginPath();g.moveTo(-60,H+80);g.lineTo(-60,Y(0));for(let i=0;i<SEAN;i++)g.lineTo(i*step,Y(i));g.lineTo(W+60,Y(SEAN-1));g.lineTo(W+60,H+80);g.closePath();
  const gr=g.createLinearGradient(0,y0-6,0,H+40);gr.addColorStop(0,C[1]);gr.addColorStop(.25,C[0]);gr.addColorStop(1,C[2]||C[0]);g.fillStyle=gr;g.globalAlpha=.94;g.fill();g.globalAlpha=1;
  if(TH.seaGlow){g.globalCompositeOperation='lighter';g.globalAlpha=.25+.08*Math.sin(t*3);g.fillStyle=C[1];g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  g.lineJoin='round';g.beginPath();g.moveTo(-60,Y(0));for(let i=0;i<SEAN;i++)g.lineTo(i*step,Y(i));g.lineTo(W+60,Y(SEAN-1));g.strokeStyle=OL;g.lineWidth=4;g.stroke();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();for(let i=0;i<SEAN;i++)g.lineTo(i*step,Y(i)+3);g.stroke();
  g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<14;i++){const x=((sr(7,i)*W+t*(14+sr(3,i)*20))%(W+40))-20,yy=y0+10+sr(5,i)*22;g.beginPath();g.ellipse(x,yy,8+sr(2,i)*14,1.6,0,0,TAU);g.fill();}
  g.restore();
}
function partStep(p,dt){
  p.vy+=(p.g===undefined?420:p.g)*gravMul()*dt;const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
  if(p.k==='c'){p.a+=p.va*dt;if(isSolid(nx,ny+p.size*.5)){if(p.bn<2&&Math.abs(p.vy)>60){p.vy*=-.38;p.vx*=.6;p.va*=.5;p.bn++;}else{p.vx=p.vy=p.va=0;p.g=0;}p.life-=dt;return;}}
  p.x=nx;p.y=ny;p.life-=dt;
}
/* fighters wobble like jelly: a spring on vertical stretch, kicked by hits, landings and shots */
function jelly(v,k){v.jv=(v.jv||0)+k;}
function updateJelly(v,dt){const j=v.jy||0,jv=v.jv||0;v.jv=jv+(-230*j-13*jv)*dt;v.jy=clamp(j+v.jv*dt,-.4,.4);}
/* chunks of ground thrown by a blast: they spin, bounce once or twice and fade */
function chunks(x,y,n,cols){for(let i=0;i<n;i++){const a=-Math.PI/2+rand(-1.25,1.25),v=rand(160,460);S.parts.push({x:x+rand(-6,6),y:y+rand(-6,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(1.4,2.2),max:2.2,color:pick(cols),size:rand(4,9),k:'c',a:rand(0,TAU),va:rand(-12,12),sh:Math.floor(rand(0,4)),bn:0});}}
function drawChunks(g){
  for(const p of S.parts){if(p.k!=='c')continue;const s=p.size;g.save();g.globalAlpha=clamp(p.life/p.max*2.2,0,1);g.translate(p.x,p.y);g.rotate(p.a);
    g.beginPath();const q=[[-1,-.7],[.2,-1],[1,-.3],[.7,.8],[-.5,.9],[-1,.2]];for(let i=0;i<6;i++){const m=1+((p.sh+i)%3-1)*.18;g.lineTo(q[i][0]*s*m,q[i][1]*s*m);}g.closePath();
    g.fillStyle=p.color;g.fill();g.strokeStyle=OL;g.lineWidth=1.8;g.lineJoin='round';g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-s*.25,-s*.35,s*.35,s*.18,-.4,0,TAU);g.fill();g.restore();}
}
/* knockout: speed lines rushing to the fighter while time slows */
function drawKoFx(g){
  const k=S.koFx;if(!k)return;const a=1-k.t/k.max;if(a<=0)return;
  g.save();g.globalAlpha=a*.55;g.fillStyle='#ffffff';const cx=W/2,cy=H/2;
  for(let i=0;i<34;i++){const an=sr(k.seed,i)*TAU,r0=260+sr(k.seed+1,i)*120,r1=r0+500,w=.012+sr(k.seed+2,i)*.02;
    g.beginPath();g.moveTo(cx+Math.cos(an-w)*r1,cy+Math.sin(an-w)*r1);g.lineTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);g.lineTo(cx+Math.cos(an+w)*r1,cy+Math.sin(an+w)*r1);g.closePath();g.fill();}
  g.restore();
}

/* ---------- graphics quality ---------- */
/* PF.gfx is 'auto' (default), 'high' or 'low'. GQ is the level in use: 2 every effect; 1 drops super afterimages,
   glints and canvas glow blur; 0 also thins trails, drops halos on regular shots, caps particles and turns off the
   blurred backdrop on phones. Auto starts at 2, steps down after ~2 s of slow frames and climbs back slowly. */
let GQ=2;const GQS={ema:1/60,slow:0,fast:0,drops:0};
function setGQ(n){if(n===GQ)return;GQ=n;try{document.body.classList.toggle('gq0',GQ===0);}catch(e){}}
function gqTick(raw){
  if(PF.gfx==='high'||PF.gfx==='low'){setGQ(PF.gfx==='low'?0:2);return;}
  if(!(raw>0)||raw>.25)return; /* a hidden tab or a hitch, not a slow device */
  GQS.ema+=(raw-GQS.ema)*.05;
  if(GQS.ema>1/45){GQS.fast=0;GQS.slow+=raw;if(GQS.slow>2&&GQ>0){setGQ(GQ-1);GQS.slow=0;GQS.drops++;GQS.ema=1/60;}}
  else{GQS.slow=0;if(GQS.ema<1/56&&GQ<2){GQS.fast+=raw;if(GQS.fast>20*(1+GQS.drops)){setGQ(GQ+1);GQS.fast=0;}}}
}
const partCap=()=>GQ===2?2000:GQ===1?500:220;
/* canvas glow (shadowBlur) is the most expensive thing on phones; below full quality it is ignored on the battlefield */
try{const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');if(d&&d.set)Object.defineProperty(ctx,'shadowBlur',{get(){return d.get.call(this);},set(v){d.set.call(this,GQ>1?v:0);},configurable:true});}catch(e){}
const GFXL={auto:'Effects auto',high:'Effects high',low:'Effects low'};
function cycleGfx(){PF.gfx={auto:'high',high:'low',low:'auto'}[PF.gfx||'auto'];if(PF.gfx==='auto'){GQS.drops=0;GQS.slow=0;GQS.fast=0;setGQ(2);}savePF();syncGfx();}
function syncGfx(){const t=GFXL[PF.gfx||'auto'];for(const id of['btnGfx','tGfxB']){const b=$(id);if(b)b.textContent=t;}}
