/* Arcfall · Drawing: sprites, health bars, turn order, shots, effects, the battlefield. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- drawing ---------- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
const TAU=6.2832,INK='#11132a';
const PAL=[{main:'#ff8a3d',light:'#ffc08a',dark:'#d95f1a'},{main:'#3db4ff',light:'#9adcff',dark:'#1a7fd0'}];
const PIV=34,BAR=30;
function lg(g,x0,y0,x1,y1,a,b,c){const r=g.createLinearGradient(x0,y0,x1,y1);r.addColorStop(0,a);if(c){r.addColorStop(.5,b);r.addColorStop(1,c);}else r.addColorStop(1,b);return r;}
function inked(g,w){g.strokeStyle=INK;g.lineWidth=w||1.1;g.lineJoin='round';g.stroke();}
/* sprites load as WebP (made from the PNGs by tools/art/webp.html), falling back to PNG; bump when pictures change: Cloudflare caches images at the edge for hours */
const SPRV=2;
const SPR={},SPRINFO={bulwark:{h:60,ax:.5},zephyr:{h:62,ax:.52,hover:10},delver:{h:54,ax:.47},volt:{h:64,ax:.5},glacier:{h:66,ax:.5},ricochet:{h:54,ax:.5,hover:3},vortex:{h:58,ax:.5,hover:6},leech:{h:64,ax:.42},cinder:{h:66,ax:.5},tidal:{h:66,ax:.52},quill:{h:64,ax:.55},mason:{h:64,ax:.52},mirage:{h:50,ax:.4},comet:{h:64,ax:.5,hover:14},anchor:{h:64,ax:.48},seedling:{h:62,ax:.47},prism:{h:60,ax:.58},magnet:{h:60,ax:.54},echo:{h:62,ax:.55,hover:12}};
const PSPR={bulwark:['p_acorn',27,0],glacier:['p_ice',42,.38],ricochet:['p_ball',23,'spin'],vortex:['p_orb',36,'spin'],delver:['p_rock',23,'spin'],leech:['p_drop',21,-Math.PI/2],cinder:['p_fire',34,0],tidal:['p_jet',42,0],quill:['p_spine',36,.6],mason:['p_mud',32,0],comet:['p_star',24,'spin'],anchor:['p_anchor',32,0],seedling:['p_seed',22,'spin'],magnet:['p_bolt',30,0],echo:['p_wave',28,'spin']};
function loadSprites(){
  if(typeof Image==='undefined')return;
  for(const k of Object.keys(SPRINFO).concat(Object.values(PSPR).map(q=>q[0]),['p_trap'])){const im=new Image();im.onload=()=>{SPR[k]=im;if(SPRINFO[k]){buildPicks();if(!$('camp').classList.contains('hidden'))renderCamp();if(!$('ward').classList.contains('hidden'))renderWard();}};im.onerror=()=>{if(!im.fb){im.fb=1;im.src='sprites/'+k+'.png?v='+SPRV;}};im.src='sprites/'+k+'.webp?v='+SPRV;}
}
function drawSprite(g,o){
  const im=skinned(o.type,o.hue||0),I=SPRINFO[o.type],h=I.h*(o.scale||1),w=im.width*h/im.height,f=o.facing,rec=o.recoil||0,t=o.t;
  g.save();if(o.alpha!==undefined)g.globalAlpha=o.alpha;
  if(!o.noRing){g.fillStyle='rgba(29,33,69,.22)';g.beginPath();g.ellipse(0,2,w*.36,5,0,0,TAU);g.fill();
  g.strokeStyle=PAL[o.team].main;g.lineWidth=3;g.beginPath();g.ellipse(0,2,w*.42,6.5,0,0,TAU);g.stroke();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.beginPath();g.ellipse(0,2,w*.42-2.5,5,0,0,TAU);g.stroke();}
  const hop=(I.hover?I.hover+Math.sin(t*3)*2.5:0)+(o.mov?Math.abs(Math.sin((o.roll||0)*1.1))*5:0),br=Math.sin(t*3.2)*.025;
  g.scale(f,1);g.rotate(o.tilt*f*.55-rec*.14);g.translate(0,-hop);{const j=o.jelly||0;g.scale((1+rec*.1-br)*(1-j*.55),(1-rec*.1+br)*(1+j));}
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,-w*I.ax,-h+2,w,h);
  if(o.hat){const hp=HATPOS[o.type];drawHat(g,o.hat,-w*I.ax+hp[0]*w,-h+2+hp[1]*h,h*.2,t);}
  g.restore();
}
function drawVehicle(g,o){
  if(SPR[o.type]){drawSprite(g,o);return;}
  /* placeholder while (or if) the fighter's sprite has not loaded */
  g.save();if(o.alpha!==undefined)g.globalAlpha=o.alpha;g.fillStyle=PAL[o.team].main;g.beginPath();g.arc(0,-24,22,0,TAU);g.fill();g.strokeStyle=OL;g.lineWidth=3;g.stroke();g.restore();
}
const scv=mk(260,260),sctx=scv.getContext('2d');
function drawVehicleFlash(g,o,x,y,col){
  sctx.setTransform(1,0,0,1,0,0);sctx.globalCompositeOperation='source-over';sctx.clearRect(0,0,260,260);
  sctx.translate(130,180);drawVehicle(sctx,o);
  sctx.setTransform(1,0,0,1,0,0);sctx.globalCompositeOperation='source-atop';sctx.fillStyle=col?hexA(col,.8):'rgba(255,255,255,.85)';sctx.fillRect(0,0,260,260);
  sctx.globalCompositeOperation='source-over';g.drawImage(scv,x-130,y-180);
}
function tiltOf(v){
  const f=x=>{let y=v.y-14;for(let i=0;i<28;i++){if(isSolid(x,y))return y;y++;}return v.y;};
  return clamp(Math.atan2(f(v.x+10)-f(v.x-10),20),-.55,.55);
}
function pivotOf(v){const th=v.falling?0:tiltOf(v);return {x:v.x+Math.sin(th)*PIV,y:v.y-Math.cos(th)*PIV};}
const LOOK={bulwark:{trail:'#ffc27a',tw:3,ta:.45,add:false},zephyr:{trail:'#6fe3ff',tw:6,ta:.7,add:true},delver:{trail:'#d9b27a',tw:3,ta:.4,add:false},volt:{trail:'#fff27a',tw:4,ta:.6,add:true},tele:{trail:'#b58cff',tw:5,ta:.6,add:true},glacier:{trail:'#cfefff',tw:5,ta:.6,add:true},ricochet:{trail:'#d8ff8a',tw:3,ta:.4,add:false},vortex:{trail:'#b58cff',tw:5,ta:.6,add:true},leech:{trail:'#8aff7a',tw:5,ta:.55,add:true},cinder:{trail:'#ffb03a',tw:6,ta:.65,add:true},tidal:{trail:'#8fdcff',tw:6,ta:.6,add:true},quill:{trail:'#e8d8c0',tw:2,ta:.5,add:false},mason:{trail:'#b98a5a',tw:3,ta:.4,add:false},mirage:{trail:'#ff9ab0',tw:4,ta:.5,add:false},comet:{trail:'#ffe14a',tw:5,ta:.65,add:true},anchor:{trail:'#bff0ff',tw:3,ta:.45,add:false},seedling:{trail:'#c8ff7a',tw:4,ta:.5,add:true},prism:{trail:'#ffffff',tw:6,ta:.75,add:true},magnet:{trail:'#ff8a8a',tw:4,ta:.6,add:true},echo:{trail:'#d0a8ff',tw:5,ta:.6,add:true}};
const FIRE={def:['255,205,95','255,100,40'],zephyr:['160,238,255','60,140,255'],volt:['255,250,185','150,130,255'],tele:['220,200,255','130,80,255'],glacier:['225,246,255','120,190,255'],vortex:['215,190,255','120,70,255'],leech:['205,255,175','60,200,90'],tidal:['175,228,255','60,150,255'],comet:['255,240,170','180,150,255'],mirage:['220,255,170','90,200,110'],anchor:['200,240,255','60,140,220'],seedling:['220,255,170','70,190,70'],prism:['255,240,255','190,110,255'],magnet:['255,200,200','80,120,255'],echo:['235,215,255','140,90,255']};
const hexA=(h,a)=>{const n=parseInt(h.slice(1,7),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')';};
/* a tapered strip along a trail of points (x0,y0,x1,y1,...), transparent at the tail */
function ribbon(g,tr,hx,hy,wmax,col,a){
  const m=tr.length/2+1;if(m<3)return;const P=tr.concat([hx,hy]),Lf=[],Rt=[];
  for(let i=0;i<m;i++){const i0=Math.max(0,i-1),i1=Math.min(m-1,i+1);let dx=P[i1*2]-P[i0*2],dy=P[i1*2+1]-P[i0*2+1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const w=wmax*.5*Math.pow(i/(m-1),.9);Lf.push(P[i*2]-dy*w,P[i*2+1]+dx*w);Rt.push(P[i*2]+dy*w,P[i*2+1]-dx*w);}
  g.beginPath();g.moveTo(Lf[0],Lf[1]);for(let i=1;i<m;i++)g.lineTo(Lf[i*2],Lf[i*2+1]);for(let i=m-1;i>=0;i--)g.lineTo(Rt[i*2],Rt[i*2+1]);g.closePath();
  const gr=g.createLinearGradient(P[0],P[1],hx,hy);gr.addColorStop(0,hexA(col,0));gr.addColorStop(1,hexA(col,a));g.fillStyle=gr;g.fill();
}
function glint(g,x,y,s){g.beginPath();g.moveTo(x,y-s*2);g.lineTo(x+s*.35,y-s*.35);g.lineTo(x+s*2,y);g.lineTo(x+s*.35,y+s*.35);g.lineTo(x,y+s*2);g.lineTo(x-s*.35,y+s*.35);g.lineTo(x-s*2,y);g.lineTo(x-s*.35,y-s*.35);g.closePath();g.fill();}
function halo(g,r,c0,c1){const h=g.createRadialGradient(0,0,0,0,0,r);h.addColorStop(0,c0);h.addColorStop(1,c1);g.globalCompositeOperation='lighter';g.fillStyle=h;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.globalCompositeOperation='source-over';}
/* fast shots stretch along their flight like a drop of liquid */
function stretchP(g,p,a){const st=clamp(Math.hypot(p.vx||0,p.vy||0)/1500,0,.32);if(st<.02)return;g.rotate(a);g.scale(1+st,1-st*.55);g.rotate(-a);}
function drawProj(g,p,t){
  const bur=p.mode==='burrow',a=bur?Math.atan2(p.by,p.bx):Math.atan2(p.vy,p.vx),ss=!!p.spec.ss;
  {const PS=PSPR[p.look],pim=PS&&SPR[PS[0]];
    if(pim&&!bur&&!(p.look==='glacier'&&p.spec.chill&&!ss)&&!(p.look==='leech'&&p.spec.heal)&&!(p.look==='delver'&&ss)){
      const L=PS[1]*p.sc*1.2,k=L/Math.max(pim.width,pim.height);g.save();g.translate(p.x,p.y);stretchP(g,p,a);g.rotate(PS[2]==='spin'?t*10*(p.vx<0?-1:1):a+PS[2]);g.imageSmoothingQuality='high';g.drawImage(pim,-pim.width*k/2,-pim.height*k/2,pim.width*k,pim.height*k);g.restore();return;}}
  g.save();g.translate(p.x,p.y);if(!bur)stretchP(g,p,a);g.scale(p.sc*1.25,p.sc*1.25);g.lineJoin='round';
  if(p.look==='tele'){
    halo(g,15,'rgba(205,175,255,.9)','rgba(120,70,255,0)');
    g.strokeStyle='#eadfff';g.lineWidth=1.4;g.lineCap='round';for(let i=0;i<2;i++){g.beginPath();g.arc(0,0,7,t*9+i*Math.PI,t*9+i*Math.PI+2);g.stroke();}
    g.fillStyle='#fff';g.beginPath();g.arc(0,0,3,0,TAU);g.fill();
  }else if(p.look==='volt'){
    halo(g,17,'rgba(255,250,190,.95)','rgba(150,130,255,0)');
    g.strokeStyle='#fffbe0';g.lineWidth=.9;
    for(let i=0;i<3;i++){const b=rand(0,TAU);g.beginPath();g.moveTo(Math.cos(b)*3,Math.sin(b)*3);g.lineTo(Math.cos(b+.5)*7+rand(-1.5,1.5),Math.sin(b+.5)*7+rand(-1.5,1.5));const R=10+rand(0,4);g.lineTo(Math.cos(b+.2)*R,Math.sin(b+.2)*R);g.stroke();}
    const c=g.createRadialGradient(-1,-1,0,0,0,4.8);c.addColorStop(0,'#ffffff');c.addColorStop(1,'#ffe95a');g.fillStyle=c;g.beginPath();g.arc(0,0,4.8,0,TAU);g.fill();
    if(p.spec.bolt){g.rotate(t*5);g.strokeStyle='rgba(200,180,255,.95)';g.lineWidth=1.3;g.beginPath();g.ellipse(0,0,9.5,3.4,0,0,TAU);g.stroke();if(ss){g.beginPath();g.ellipse(0,0,3.4,9.5,0,0,TAU);g.stroke();}}
  }else if(p.look==='zephyr'){
    g.rotate(a);halo(g,ss?19:15,'rgba(170,240,255,.85)','rgba(60,160,255,0)');
    g.fillStyle='#2fa9de';for(const s of[-1,1]){g.beginPath();g.moveTo(-3,-2*s);g.lineTo(-12,-7.5*s);g.lineTo(-8,-1.2*s);g.closePath();g.fill();inked(g,.8);}
    if(p.split){
      g.fillStyle=lg(g,0,-4.6,0,4.6,'#ffffff','#bfeaff','#4f9cc8');rr(g,-9,-4.6,18.5,9.2,4.6);g.fill();inked(g,.9);
      g.strokeStyle='rgba(17,19,42,.4)';g.lineWidth=.8;g.beginPath();g.moveTo(-5,-4.4);g.lineTo(-5,4.4);g.stroke();
      g.fillStyle='#fff';g.shadowColor='#6fe3ff';g.shadowBlur=5;for(const x of[-1.5,2.5,6.5]){g.beginPath();g.arc(x,0,1.2,0,TAU);g.fill();}g.shadowBlur=0;
    }else{
      g.fillStyle=lg(g,0,-3,0,3,'#ffffff','#b5f1ff','#49b9e8');g.beginPath();g.moveTo(13,0);g.lineTo(-2,-2.9);g.lineTo(-9.5,0);g.lineTo(-2,2.9);g.closePath();g.fill();inked(g,.8);
      g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.8;g.beginPath();g.moveTo(-6,0);g.lineTo(10,0);g.stroke();
    }
  }else if(p.look==='delver'){
    if(ss){
      halo(g,22,'rgba(175,115,255,'+(.5+.2*Math.sin(t*12)).toFixed(2)+')','rgba(60,20,120,0)');
      const c=g.createRadialGradient(-2.5,-3,0,0,0,7.8);c.addColorStop(0,'#a98ad0');c.addColorStop(.5,'#4a2f6a');c.addColorStop(1,'#150a20');g.fillStyle=c;g.beginPath();g.arc(0,0,7.8,0,TAU);g.fill();inked(g,1);
      g.fillStyle='#c9b79c';for(let i=0;i<3;i++){const b=t*7+i*2.09;g.beginPath();g.arc(Math.cos(b)*12.5,Math.sin(b)*5,1.7,0,TAU);g.fill();inked(g,.6);}
    }else{
      g.rotate(a);
      g.fillStyle='#2a2f4a';rr(g,-11.5,-2.4,4,4.8,1);g.fill();inked(g,.8);rr(g,-8.5,-4.8,4.5,9.6,1);g.fill();inked(g,.9);
      g.save();g.beginPath();g.moveTo(13,0);g.lineTo(-4,-5.8);g.lineTo(-4,5.8);g.closePath();g.fillStyle=lg(g,0,-5.8,0,5.8,'#fff3c4','#e8b53f','#8a5f14');g.fill();g.clip();
      g.strokeStyle='rgba(17,19,42,.6)';g.lineWidth=1.2;const o=(t*26)%4;for(let x=-8+o;x<14;x+=4){g.beginPath();g.moveTo(x,-6);g.lineTo(x+3,6);g.stroke();}
      g.restore();g.beginPath();g.moveTo(13,0);g.lineTo(-4,-5.8);g.lineTo(-4,5.8);g.closePath();inked(g,.9);
    }
  }else if(p.look==='glacier'){
    halo(g,ss?18:15,'rgba(225,246,255,.8)','rgba(110,190,255,0)');
    if(p.spec.chill&&!ss){g.rotate(t*4);g.strokeStyle='#ffffff';g.lineWidth=1.4;g.lineCap='round';for(let i=0;i<3;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(-7.5,0);g.lineTo(7.5,0);g.moveTo(5,-2);g.lineTo(7.5,0);g.lineTo(5,2);g.moveTo(-5,-2);g.lineTo(-7.5,0);g.lineTo(-5,2);g.stroke();}
      g.fillStyle='#cfefff';g.beginPath();g.arc(0,0,2.4,0,TAU);g.fill();}
    else{g.rotate(a);g.fillStyle=lg(g,0,-3.4,0,3.4,'#ffffff','#bfeaff','#5aa9d6');g.beginPath();g.moveTo(13,0);g.lineTo(1,-3.6);g.lineTo(-9,-1.6);g.lineTo(-11,0);g.lineTo(-9,1.6);g.lineTo(1,3.6);g.closePath();g.fill();inked(g,.8);
      g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.8;g.beginPath();g.moveTo(-9,0);g.lineTo(13,0);g.moveTo(1,-3.6);g.lineTo(4,0);g.lineTo(1,3.6);g.stroke();}
  }else if(p.look==='ricochet'){
    g.rotate(t*9*(p.vx<0?-1:1));const c=g.createRadialGradient(-2,-2,0,0,0,6);c.addColorStop(0,'#ffffff');c.addColorStop(.4,'#d8ff8a');c.addColorStop(1,'#6f9f2a');
    if(ss){g.fillStyle='#ff5d5d';for(let i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(5,-1.8);g.lineTo(9,0);g.lineTo(5,1.8);g.closePath();g.fill();inked(g,.7);}}
    g.fillStyle=c;g.beginPath();g.arc(0,0,5.8,0,TAU);g.fill();inked(g,1);
    g.strokeStyle=INK;g.lineWidth=1.3;g.beginPath();g.moveTo(-5.8,0);g.lineTo(5.8,0);g.stroke();
  }else if(p.look==='vortex'){
    const push=p.spec.knock>0;halo(g,ss?22:16,push?'rgba(240,225,255,.9)':'rgba(180,120,255,.75)','rgba(90,40,200,0)');
    g.rotate(t*(push?8:-8));g.strokeStyle=push?'#ffffff':'#d9c2ff';g.lineWidth=1.3;g.lineCap='round';
    for(let i=0;i<3;i++){g.rotate(TAU/3);g.beginPath();g.arc(0,0,7.5,0,1.3);g.stroke();g.beginPath();g.arc(0,0,10.5,.5,1.5);g.stroke();}
    g.fillStyle=push?'#ffffff':'#0d0618';g.beginPath();g.arc(0,0,4.2,0,TAU);g.fill();g.strokeStyle=push?'#b58cff':'#c9a8ff';g.lineWidth=1.2;g.stroke();
  }else if(p.look==='leech'){
    const heal=!!p.spec.heal;halo(g,ss?19:15,heal?'rgba(235,255,225,.9)':'rgba(170,255,140,.75)','rgba(40,180,70,0)');
    if(heal){const c=g.createRadialGradient(-1,-1,0,0,0,6);c.addColorStop(0,'#ffffff');c.addColorStop(1,'#9aff8a');g.fillStyle=c;g.beginPath();g.arc(0,0,5.6,0,TAU);g.fill();inked(g,.9);g.fillStyle='#2f9a44';g.fillRect(-3.2,-1,6.4,2);g.fillRect(-1,-3.2,2,6.4);}
    else{g.rotate(a);const w=1+.14*Math.sin(t*22),c=g.createRadialGradient(1,-1.5,0,0,0,7);c.addColorStop(0,'#eaffd8');c.addColorStop(.5,'#7be05a');c.addColorStop(1,'#1f7a34');g.fillStyle=c;g.beginPath();g.moveTo(7*w,0);g.quadraticCurveTo(4,-5.5/w,-3,-4/w);g.quadraticCurveTo(-13,-1,-14,0);g.quadraticCurveTo(-13,1,-3,4/w);g.quadraticCurveTo(4,5.5/w,7*w,0);g.closePath();g.fill();inked(g,.9);
      g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(2,-1.8,1.3,0,TAU);g.fill();}
  }else if(p.look==='mirage'){
    g.rotate(a);g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-4,-3.4,3,-3);g.lineTo(3,3);g.quadraticCurveTo(-4,3.4,-14,0);g.closePath();g.fillStyle='#ff6b8a';g.fill();inked(g,.9);g.beginPath();g.arc(5,0,5.2,0,TAU);g.fillStyle='#ff9ab0';g.fill();inked(g,1);g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(3.4,-1.8,1.5,0,TAU);g.fill();
  }else if(p.look==='prism'){
    /* a spinning crystal with a rainbow glow */
    g.rotate(a);halo(g,ss?22:17,'rgba(255,230,255,.95)','rgba(160,80,255,0)');
    const hue=(t*240)%360;g.globalCompositeOperation='lighter';g.fillStyle='hsla('+hue+',100%,70%,.55)';g.beginPath();g.ellipse(-6,0,12,3.6,0,0,TAU);g.fill();g.globalCompositeOperation='source-over';
    g.rotate(t*6);g.beginPath();g.moveTo(0,-7.5);g.lineTo(5,0);g.lineTo(0,7.5);g.lineTo(-5,0);g.closePath();g.fillStyle=lg(g,-5,-7,5,7,'#ffffff','#ffc8ff','#9a6aff');g.fill();inked(g,1);
    g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.moveTo(0,-7.5);g.lineTo(2,0);g.lineTo(0,2);g.lineTo(-2,0);g.closePath();g.fill();
  }else if(ELEM[p.look]&&p.look!=='bulwark'&&!PSPR[p.look]||(PSPR[p.look]&&!SPR[PSPR[p.look][0]]&&['anchor','seedling','magnet','echo'].includes(p.look))){
    const C=ELEM[p.look];halo(g,ss?20:15,hexA(C[0],.9),hexA(C[1],0));g.beginPath();g.arc(0,0,5.5,0,TAU);g.fillStyle=lg(g,0,-5,0,5,'#ffffff',C[0],C[1]);g.fill();inked(g,1);
  }else{
    g.rotate(a);
    if(ss)halo(g,19,'rgba(255,150,80,.6)','rgba(255,60,20,0)');
    const len=(8+rand(0,7))*(ss?1.5:1);g.globalCompositeOperation='lighter';g.fillStyle=lg(g,-8,0,-8-len,0,'rgba(255,235,160,.95)','rgba(255,90,30,0)');g.beginPath();g.moveTo(-8,-2.7);g.lineTo(-8-len,0);g.lineTo(-8,2.7);g.closePath();g.fill();g.globalCompositeOperation='source-over';
    g.fillStyle=lg(g,0,-3.3,0,3.3,'#fff3c4','#e0a53a','#7d5010');g.beginPath();g.moveTo(-8,-3.3);g.lineTo(4,-3.3);g.quadraticCurveTo(9.5,-2.7,11.5,0);g.quadraticCurveTo(9.5,2.7,4,3.3);g.lineTo(-8,3.3);g.closePath();g.fill();inked(g,.9);
    g.fillStyle=lg(g,0,-3,0,3,'#e8ecfa','#8d96b3','#3d4366');g.beginPath();g.moveTo(5,-3.1);g.quadraticCurveTo(9.5,-2.6,11.5,0);g.quadraticCurveTo(9.5,2.6,5,3.1);g.closePath();g.fill();inked(g,.8);
    g.fillStyle=ss?'#e0362a':'#c8562a';g.fillRect(-5.5,-3.3,2,6.6);if(ss)g.fillRect(-1.5,-3.3,2,6.6);
    g.fillStyle='#2a2f4a';g.fillRect(-8,-3.3,1.4,6.6);
    g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-6,-2.4,10,.9);
  }
  g.restore();
}
function trailGoo(p,dt){
  if(!GQ||S.cfg.demo&&S.goo.length>160)return;const C=ELEM[p.look]||ELEM.tele,ss=!!(p.spec&&p.spec.ss);p.gd=(p.gd||0)+Math.hypot(p.vx,p.vy)*dt;
  while(p.gd>5){p.gd-=5;goo(p.x+rand(-1.5,1.5),p.y+rand(-1.5,1.5),p.vx*.04+rand(-14,14),p.vy*.04+rand(-14,14),(ss?9:6.2)*(p.sc||1)*rand(.85,1.1),Math.random()<.22?'#ffffff':C[0],ss?.5:.36,{g:ss?40:90,drag:2,loc:1});}
}
function emitTrail(p,dt){
  if(p.mode!=='burrow')trailGoo(p,dt);
  if(p.boost&&Math.random()<dt*70)S.parts.push({x:p.x+rand(-5,5),y:p.y+rand(-5,5),vx:rand(-30,30),vy:rand(-50,10),life:rand(.25,.55),max:.55,color:p.boost>1.3?pick(['#ffd93c','#ff8a2a','#fff6a0']):pick(['#ffffff','#bff4ff']),size:rand(2,4.2),g:p.boost>1.3?-80:0});
  if(p.inTw){p.inTw=false;if(!p.twS){p.twS=1;const fire=!!(S.tw&&S.tw.fire);if(!p.spec.tele)p.boost=fire?1.4:1.2;noise(.5,.22,1200);if(fire)tone(200,700,.3,'sawtooth',.07);S.texts.push({x:p.x,y:p.y-26,text:p.spec.tele?'WHOOSH!':fire?'IGNITED! +40%':'BOOSTED! +20%',life:1.3,color:fire?'#ffb03a':'#bff4ff',size:24,rot:-.08});}
    for(let i=0;i<2;i++)S.parts.push({x:p.x+rand(-12,12),y:p.y+rand(-12,12),vx:rand(-120,120),vy:rand(-200,-60),life:rand(.3,.6),max:.6,color:S.tw&&S.tw.fire?'#ffd93c':'#ffffff',size:rand(2,4),g:0});}
  const bur=p.mode==='burrow',sp=Math.hypot(p.vx,p.vy)||1,ux=bur?p.bx:p.vx/sp,uy=bur?p.by:p.vy/sp,bx=p.x-ux*10,by=p.y-uy*10,ss=!!p.spec.ss;
  const P=o=>S.parts.push(o);
  if(ss&&Math.random()<dt*70){const C=ELEM[p.look]||ELEM.bulwark;P({x:bx+rand(-7,7),y:by+rand(-7,7),vx:rand(-45,45),vy:rand(-45,45),life:rand(.3,.7),max:.7,color:Math.random()<.5?C[0]:'#ffffff',size:rand(1.6,3.4),g:0});}
  if(p.look==='bulwark'){
    if(Math.random()<dt*(ss?70:45))P({x:bx,y:by,vx:rand(-12,12),vy:rand(-12,12),life:rand(.45,.9),max:.9,color:ss?'#6a5560':'#9a9aae',size:ss?rand(5,8):rand(3,5),g:-15,k:'s'});
    if(ss&&Math.random()<dt*50)P({x:bx,y:by,vx:rand(-40,40),vy:rand(-40,40),life:rand(.2,.45),max:.45,color:'#ff9a4a',size:rand(1.5,3),g:60});
  }else if(p.look==='zephyr'){
    if(Math.random()<dt*(ss?90:60))P({x:bx+rand(-4,4),y:by+rand(-4,4),vx:rand(-20,20),vy:rand(-20,20),life:rand(.25,.55),max:.55,color:'#aef4ff',size:rand(1.5,2.8),g:0});
  }else if(p.look==='delver'){
    if(bur){for(let i=0;i<2;i++)P({x:p.x,y:p.y,vx:-ux*rand(60,180)+rand(-70,70),vy:-uy*rand(60,180)+rand(-90,30),life:rand(.3,.6),max:.6,color:Math.random()<.5?TH.debris[0]:TH.soil[1],size:rand(2.5,4.5),k:'d'});}
    else if(ss){if(Math.random()<dt*60)P({x:bx+rand(-5,5),y:by+rand(-5,5),vx:rand(-15,15),vy:rand(-15,15),life:rand(.3,.6),max:.6,color:'#b98cff',size:rand(1.5,3),g:0});}
    else if(Math.random()<dt*40)P({x:bx,y:by,vx:-ux*40+rand(-25,25),vy:-uy*40+rand(-25,25),life:rand(.3,.55),max:.55,color:'#b9a78c',size:rand(2,3.2),g:200,k:'d'});
  }else if(p.look==='volt'){
    if(Math.random()<dt*55)P({x:p.x+rand(-7,7),y:p.y+rand(-7,7),vx:rand(-30,30),vy:rand(-30,30),life:rand(.15,.4),max:.4,color:'#fff9b0',size:rand(1.2,2.4),g:0});
  }else if(p.look==='glacier'){
    if(Math.random()<dt*60)P({x:bx+rand(-4,4),y:by+rand(-4,4),vx:rand(-15,15),vy:rand(-10,25),life:rand(.3,.6),max:.6,color:'#eafaff',size:rand(1.4,2.6),g:70});
  }else if(p.look==='ricochet'){
  }else if(p.look==='vortex'){
    if(Math.random()<dt*55)P({x:p.x+rand(-9,9),y:p.y+rand(-9,9),vx:rand(-20,20),vy:rand(-20,20),life:rand(.2,.45),max:.45,color:'#d9c2ff',size:rand(1.3,2.4),g:0});
  }else if(p.look==='leech'){
    if(Math.random()<dt*50)P({x:bx,y:by,vx:rand(-12,12),vy:rand(0,30),life:rand(.3,.6),max:.6,color:'#9aff8a',size:rand(1.5,2.8),g:260});
  }else if(p.look!=='tele'&&ELEM[p.look]){
    if(Math.random()<dt*(p.look==='quill'?12:48))P({x:bx+rand(-4,4),y:by+rand(-4,4),vx:rand(-25,25),vy:rand(-25,25),life:rand(.25,.55),max:.55,color:p.look==='cinder'?pick(['#ffd93c','#ff8a2a']):SPARK[p.look]||ELEM[p.look][0],size:rand(1.6,3.4),g:p.look==='mason'?240:0});
  }else if(Math.random()<dt*50)P({x:bx+rand(-4,4),y:by+rand(-4,4),vx:rand(-15,15),vy:rand(-15,15),life:rand(.3,.6),max:.6,color:'#c9a8ff',size:rand(1.5,2.8),g:0});
}
const ELEM={bulwark:['#ff9a4d','#c9401a'],zephyr:['#4fd8ff','#1a86c9'],delver:['#e0a85e','#8a5a24'],volt:['#c39aff','#6a3ad6'],glacier:['#8fd8ff','#3a86d6'],ricochet:['#b8f05a','#5fa01a'],vortex:['#c79aff','#6a2ad0'],leech:['#7be05a','#2a8a3a'],cinder:['#ff9a3d','#c9401a'],tidal:['#5ac8ff','#1a7fd0'],quill:['#c79ad0','#6a3a7a'],mason:['#d9a05a','#8a5a24'],mirage:['#b8f05a','#3fa06a'],comet:['#b9a0ff','#5a3ad0'],tele:['#c9a8ff','#7a4ae0'],anchor:['#7fd0ff','#1a5fa0'],seedling:['#a8f05a','#3a8a3a'],prism:['#ffb8ff','#8a4ae0'],magnet:['#ff7a7a','#3a6ad0'],echo:['#c8a0ff','#5a3aa0']};
const FXK={bulwark:'fire',zephyr:'wind',delver:'rock',volt:'bolt',glacier:'ice',ricochet:'pow',vortex:'void',leech:'toxic',cinder:'fire',tidal:'wind',quill:'pow',mason:'rock',mirage:'pow',comet:'pow',anchor:'rock',seedling:'toxic',prism:'bolt',magnet:'void',echo:'void'};
const FXMAX={fire:.8,wind:.7,rock:1,bolt:.7,ice:1.15,pow:.5,void:.9,toxic:1};
const STAR={bulwark:1,ricochet:1,delver:1,cinder:1,quill:1,mason:1,comet:1,mirage:1,anchor:1,seedling:1};
const easeOut=x=>1-Math.pow(1-clamp(x,0,1),3);
const sr=(s,i)=>{const v=Math.sin(s+i*12.9898)*43758.5453;return v-Math.floor(v);};
function zoomTo(x,y,z,hold){const c=S.cam;c.tx=x;c.ty=y;c.tz=z;c.hold=hold;}
const STAIN={glacier:'225,246,255,.8',leech:'120,230,90,.55',vortex:'120,60,200,.5',volt:'70,40,140,.45',bulwark:'30,18,18,.42'};
const LINGER={ice:2.6,fire:2.4,toxic:2.6,bolt:1.6,void:1.4};
function stain(x,y,r,rgba){
  tctx.globalCompositeOperation='source-atop';const g=tctx.createRadialGradient(x,y,r*.8,x,y,r*2);g.addColorStop(0,'rgba('+rgba+')');g.addColorStop(1,'rgba('+rgba.replace(/,[^,]+$/,',0')+')');
  tctx.fillStyle=g;tctx.beginPath();tctx.arc(x,y,r*2,0,6.2832);tctx.fill();tctx.globalCompositeOperation='source-over';terrDirty=true;
}
function groundAt(x,y0){for(let y=y0-40;y<y0+80;y++)if(isSolid(x,y))return y;return null;}
function spawnFx(look,x,y,s){
  const k=FXK[look];if(!k)return;
  const ss=!!s.ss,P=o=>S.parts.push(o),n=ss?2:1;
  S.fx.push({k,look,x,y,r:s.blast*2.1,t:0,max:FXMAX[k]*(ss?1.35:1.1),seed:Math.random()*1000,ss,push:s.knock>0});
  if(LINGER[k])S.fx.push({k:'linger',sub:k,look,x,y:y+s.crater*.5,r:s.blast,t:0,max:LINGER[k]*(ss?1.3:1),seed:Math.random()*1000,ss});
  if(STAIN[look]&&s.crater>0)stain(x,y,s.crater,STAIN[look]);
  S.dim=Math.max(S.dim,ss?.62:.36);S.dimHold=ss?.85:.42;
  if(k==='ice'){for(let i=0;i<16*n;i++)P({x,y,vx:rand(-260,260),vy:rand(-420,-80),life:rand(.6,1.2),max:1.2,color:pick(['#bfeaff','#ffffff','#7fc4f5']),size:rand(3,7),k:'d'});
    for(let i=0;i<26*n;i++)P({x:x+rand(-s.blast*2,s.blast*2),y:y-rand(0,s.blast*3),vx:rand(-20,20),vy:rand(20,70),life:rand(.8,1.8),max:1.8,color:'#ffffff',size:rand(1.4,3),g:30});}
  else if(k==='fire'){for(let i=0;i<26*n;i++)P({x:x+rand(-20,20),y,vx:rand(-150,150),vy:rand(-380,-60),life:rand(.6,1.5),max:1.5,color:pick(['#ffd93c','#ff8a2a','#fff6a0']),size:rand(1.6,3.6),g:160});}
  else if(k==='bolt'){for(let i=0;i<20*n;i++)P({x,y,vx:rand(-420,420),vy:rand(-420,220),life:rand(.2,.5),max:.5,color:pick(['#f6ecff','#c58cff','#fff27a']),size:rand(1.5,3),g:0});
    for(let b=0;b<(ss?4:2);b++){const bx=x+rand(-s.blast,s.blast)*(b?1.4:.2),pts=[];for(let yy=0;yy<y;yy+=24)pts.push({x:bx+rand(-12,12),y:yy});pts.push({x,y});S.bolts.push({pts,life:.3+b*.05,max:.35});}sfx.zap();}
  else if(k==='toxic'){for(let i=0;i<16*n;i++)P({x,y,vx:rand(-200,200),vy:rand(-360,-80),life:rand(.6,1.2),max:1.2,color:pick(['#7be05a','#b0ff7a','#3fd06a']),size:rand(3,6.5),k:'d'});}
  else if(k==='rock'){for(let i=0;i<18*n;i++)P({x,y,vx:rand(-240,240),vy:rand(-460,-120),life:rand(.7,1.3),max:1.3,color:pick(TH.soil),size:rand(4,9),k:'d'});
    for(let i=0;i<10;i++)P({x:x+rand(-s.blast,s.blast),y,vx:rand(-90,90),vy:rand(-60,-10),life:rand(.7,1.3),max:1.3,color:TH.dust,size:rand(8,15),g:-10,k:'s'});}
  else if(k==='wind'){for(let i=0;i<14*n;i++)P({x,y,vx:rand(-320,320),vy:rand(-360,-40),life:rand(.6,1.2),max:1.2,color:pick([TH.grass[1],TH.grass[2],'#ffffff']),size:rand(2.5,5),g:120,k:'d'});}
  else if(k==='void'){for(let i=0;i<22*n;i++){const a=rand(0,6.28),d=s.blast*rand(2.5,4.5),dir=s.knock>0?1:-1;P({x:x+Math.cos(a)*(dir>0?10:d),y:y+Math.sin(a)*(dir>0?10:d),vx:Math.cos(a)*dir*rand(260,460),vy:Math.sin(a)*dir*rand(260,460),life:rand(.3,.55),max:.55,color:pick(['#d9b8ff','#ffffff','#9a62e6']),size:rand(1.6,3.4),g:0});}}
  else{for(let i=0;i<22*n;i++)P({x,y,vx:rand(-300,300),vy:rand(-440,-80),life:rand(.7,1.3),max:1.3,color:pick(['#c8ff5a','#ff8ad0','#ffd93c','#7fe9ff','#ffffff']),size:rand(3,6),k:'d'});}
}
function shard(g,len,w,cols,a,blunt,plain){
  g.beginPath();
  if(blunt){g.moveTo(-w,0);g.lineTo(-w*.8,-len*.8);g.lineTo(-w*.3,-len);g.lineTo(w*.4,-len*.93);g.lineTo(w*.85,-len*.7);g.lineTo(w,0);}
  else{g.moveTo(-w,0);g.lineTo(-w*.72,-len*.55);g.lineTo(0,-len);g.lineTo(w*.72,-len*.55);g.lineTo(w,0);}
  g.closePath();const gr=g.createLinearGradient(0,0,0,-len);gr.addColorStop(0,cols[0]);gr.addColorStop(.55,cols[1]);gr.addColorStop(1,cols[2]);
  g.globalAlpha=a;g.fillStyle=gr;g.fill();if(plain)return;g.strokeStyle=OL;g.lineWidth=2.6;g.lineJoin='round';g.stroke();
  g.fillStyle='rgba(255,255,255,.42)';g.beginPath();g.moveTo(blunt?-w*.3:0,-len);g.lineTo(-w*.72,-len*.55);g.lineTo(-w*.25,0);g.lineTo(0,0);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;g.beginPath();g.moveTo(blunt?-w*.3:0,-len);g.lineTo(w*.1,0);g.stroke();
}
function drawLinger(g,f,t){
  const p=f.t/f.max,fade=p>.6?1-(p-.6)/.4:Math.min(1,p*6),r=f.r,x=f.x,y=f.y,S0=f.seed;
  g.save();g.lineJoin='round';g.lineCap='round';
  if(f.sub==='ice'){
    g.globalAlpha=.4*fade;g.fillStyle='#ffffff';for(let i=0;i<4;i++){g.beginPath();g.ellipse(x+Math.sin(t*.9+i*2)*r*.8,y-6-i*5,r*(1.5-i*.2),r*.26,0,0,TAU);g.fill();}
    g.globalAlpha=fade;g.fillStyle='#fff';for(let i=0;i<12;i++){const sx=x+(sr(S0,i)-.5)*r*3.6,sy=y-sr(S0,i+20)*r*1.8-p*20,sz=(2+sr(S0,i+40)*4.5)*Math.abs(Math.sin(t*6+i*1.3));g.beginPath();g.moveTo(sx,sy-sz);g.lineTo(sx+sz*.22,sy-sz*.22);g.lineTo(sx+sz,sy);g.lineTo(sx+sz*.22,sy+sz*.22);g.lineTo(sx,sy+sz);g.lineTo(sx-sz*.22,sy+sz*.22);g.lineTo(sx-sz,sy);g.lineTo(sx-sz*.22,sy-sz*.22);g.closePath();g.fill();}
  }else if(f.sub==='fire'){
    for(let i=0;i<(f.ss?9:6);i++){const fx=Math.round(x+(sr(S0,i)-.5)*r*2.6),gy=groundAt(fx,Math.round(y));if(gy===null)continue;
      const h=(13+sr(S0,i+9)*16)*(.75+.25*Math.sin(t*19+i*2.1))*fade,w=h*.42,sw=Math.sin(t*11+i)*h*.18;
      g.globalAlpha=Math.min(1,fade*1.4);g.beginPath();g.moveTo(fx-w,gy);g.quadraticCurveTo(fx-w*1.1,gy-h*.5,fx+sw,gy-h);g.quadraticCurveTo(fx+w*1.1,gy-h*.5,fx+w,gy);g.closePath();g.fillStyle='#ff7a22';g.fill();g.strokeStyle=OL;g.lineWidth=1.8;g.stroke();
      g.beginPath();g.moveTo(fx-w*.5,gy);g.quadraticCurveTo(fx-w*.5,gy-h*.3,fx+sw*.5,gy-h*.58);g.quadraticCurveTo(fx+w*.5,gy-h*.3,fx+w*.5,gy);g.closePath();g.fillStyle='#ffe14a';g.fill();}
  }else if(f.sub==='toxic'){
    g.globalAlpha=.3*fade;g.fillStyle='#7be05a';g.beginPath();g.ellipse(x,y-4,r*1.6,r*.3,0,0,TAU);g.fill();
    for(let i=0;i<10;i++){const q=((t*.7+sr(S0,i))%1),bx=x+(sr(S0,i+11)-.5)*r*2.6,by=y-q*r*1.9,br=(2+sr(S0,i+22)*4)*(1-q*.4);g.globalAlpha=fade*(1-q);g.beginPath();g.arc(bx,by,br,0,TAU);g.fillStyle='rgba(170,255,130,.6)';g.fill();g.strokeStyle='#2a8a3a';g.lineWidth=1.3;g.stroke();}
  }else if(f.sub==='bolt'){
    g.globalAlpha=fade;for(let b=0;b<3;b++){let ax=x+rand(-r,r)*1.3,ay=y+rand(-r*.9,r*.2);g.beginPath();g.moveTo(ax,ay);for(let j=0;j<4;j++){ax+=rand(-16,16);ay+=rand(-14,14);g.lineTo(ax,ay);}g.strokeStyle='#5a2ac0';g.lineWidth=4.5;g.stroke();g.strokeStyle='#f6ecff';g.lineWidth=1.6;g.stroke();}
  }else{
    for(let a=0;a<3;a++)for(let j=0;j<10;j++){const q=j/10,rad=r*1.6*(1-q*.8),an=S0+a*TAU/3+q*4+t*5;g.globalAlpha=fade*.8*(1-q*.4);g.fillStyle='#c79aff';g.beginPath();g.arc(x+Math.cos(an)*rad,y+Math.sin(an)*rad*.7,2.6*(1-q*.5),0,TAU);g.fill();}
  }
  g.restore();
}
function drawFx(g,f,t){
  if(f.k==='linger'){drawLinger(g,f,t);return;}
  const p=f.t/f.max,r=f.r,x=f.x,y=f.y,S0=f.seed,big=f.ss,C=ELEM[f.look]||ELEM.bulwark;
  g.save();g.lineJoin='round';g.lineCap='round';
  /* rune circle on the ground */
  {const a=clamp(Math.min(p*9,(1-p)*2.4),0,1),R=r*(big?1:.72);g.save();g.translate(x,y+6);g.scale(1,.3);g.rotate(t*2.6);g.globalAlpha=a;g.strokeStyle=C[0];g.shadowColor=C[0];g.shadowBlur=12;
    g.lineWidth=5;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.lineWidth=2.4;g.beginPath();g.arc(0,0,R*.8,0,TAU);g.stroke();
    for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<3;i++){const an=k*Math.PI/3+i*TAU/3;g.lineTo(Math.cos(an)*R*.8,Math.sin(an)*R*.8);}g.closePath();g.stroke();}
    g.lineWidth=3;for(let i=0;i<16;i++){const an=i*TAU/16;g.beginPath();g.moveTo(Math.cos(an)*R*.85,Math.sin(an)*R*.85);g.lineTo(Math.cos(an)*R*.95,Math.sin(an)*R*.95);g.stroke();}
    g.restore();}
  /* light rays */
  g.save();g.globalCompositeOperation='lighter';g.translate(x,y);g.rotate(S0+t*.7);g.fillStyle=C[0];g.globalAlpha=Math.pow(1-p,2)*.55;
  for(let i=0;i<12;i++){g.rotate(TAU/12);const L=r*(1.5+sr(S0,i+3)*1.3)*(big?1.5:1);g.beginPath();g.moveTo(0,0);g.lineTo(L,-L*.08);g.lineTo(L,L*.08);g.closePath();g.fill();}g.restore();
  /* speed lines */
  if(p<.45){g.save();g.globalAlpha=1-p/.45;g.strokeStyle='#fff';g.lineWidth=2.4;const n=big?46:18;for(let i=0;i<n;i++){const an=rand(0,TAU),a0=r*rand(1,1.7),a1=a0+r*rand(.5,1.9)*(big?1.7:1);g.beginPath();g.moveTo(x+Math.cos(an)*a0,y+Math.sin(an)*a0);g.lineTo(x+Math.cos(an)*a1,y+Math.sin(an)*a1);g.stroke();}g.restore();}
  if(f.k==='ice'||f.k==='rock'){
    const ice=f.k==='ice',n=ice?(big?13:9):(big?9:7),grow=easeOut(p/.14),fade=p>.72?1-(p-.72)/.28:1,spread=ice?2.4:1.6;
    const cols=ice?['#4a9af0','#bfeaff','#ffffff']:[TH.soil[2],TH.soil[1],TH.soil[0]];
    g.globalAlpha=.6*fade;g.fillStyle=ice?'#ffffff':TH.dust;g.beginPath();g.ellipse(x,y+4,r*1.5*grow,r*.3*grow,0,0,TAU);g.fill();
    if(ice)for(let i=0;i<5;i++){const ang=(i/4-.5)*1.7,len=r*(1.9+sr(S0,i+90)*1.1)*grow*(big?1.25:1);g.save();g.translate(x+Math.sin(ang)*r*.3,y+10);g.rotate(ang);shard(g,len,len*.2,['#8fc8ff','#cfeeff','#ffffff'],.42*fade,false,true);g.restore();}
    const order=[];for(let i=0;i<n;i++)order.push(i);order.sort((a,b)=>Math.abs(a-(n-1)/2)<Math.abs(b-(n-1)/2)?1:-1);
    for(const i of order){const u=i/(n-1)-.5,ang=u*spread+(sr(S0,i)-.5)*.22,len=r*((ice?.8:.6)+sr(S0,i+20)*(ice?1:.7))*(1-Math.abs(u)*.75)*grow*(big?1.25:1),w=len*(ice?.15:.26)+5;
      g.save();g.translate(x+Math.sin(ang)*r*.22,y+8);g.rotate(ang);shard(g,len,w,cols,fade,!ice);g.restore();}
    if(ice){g.globalAlpha=fade;g.fillStyle='#fff';for(let i=0;i<14;i++){const sx=x+(sr(S0,i+40)-.5)*r*2.6,sy=y-sr(S0,i+60)*r*1.9,sz=(2+sr(S0,i+80)*6)*Math.abs(Math.sin(t*9+i));g.beginPath();g.moveTo(sx,sy-sz);g.lineTo(sx+sz*.22,sy-sz*.22);g.lineTo(sx+sz,sy);g.lineTo(sx+sz*.22,sy+sz*.22);g.lineTo(sx,sy+sz);g.lineTo(sx-sz*.22,sy+sz*.22);g.lineTo(sx-sz,sy);g.lineTo(sx-sz*.22,sy-sz*.22);g.closePath();g.fill();}}
  }else if(f.k==='bolt'){
    const grow=easeOut(p/.14),fade=1-p,R=r*1.05*grow*(big?1.25:1);
    g.globalAlpha=.9*fade;g.beginPath();for(let i=0;i<28;i++){const rr2=i%2?R*(.34+sr(S0,i)*.14):R*(.8+sr(S0,i)*.6),an=S0+i*Math.PI/14;g.lineTo(x+Math.cos(an)*rr2,y+Math.sin(an)*rr2);}g.closePath();
    g.fillStyle='#1a0a33';g.fill();g.shadowColor='#b46cff';g.shadowBlur=18;g.strokeStyle='#c58cff';g.lineWidth=4;g.stroke();g.shadowBlur=0;
    g.globalAlpha=fade;
    for(let b=0;b<(big?11:7);b++){const an=rand(0,TAU),L=r*rand(1,1.9)*grow;g.beginPath();g.moveTo(x,y);let px=x,py=y;for(let j=1;j<=6;j++){const d=L*j/6,o=rand(-1,1)*L*.14;px=x+Math.cos(an)*d-Math.sin(an)*o;py=y+Math.sin(an)*d+Math.cos(an)*o;g.lineTo(px,py);if(j===3){g.moveTo(px,py);g.lineTo(px+rand(-1,1)*L*.3,py+rand(-1,1)*L*.3);g.moveTo(px,py);}}
      g.strokeStyle='#5a2ac0';g.lineWidth=8;g.stroke();g.strokeStyle='#f6ecff';g.lineWidth=3;g.shadowColor='#c58cff';g.shadowBlur=12;g.stroke();g.shadowBlur=0;}
    for(let i=0;i<2;i++){g.strokeStyle='rgba(214,170,255,'+fade.toFixed(2)+')';g.lineWidth=5*fade+1;g.beginPath();g.ellipse(x,y+4,r*(1.3+i*.5)*grow,r*(.26+i*.1)*grow,0,0,TAU);g.stroke();}
  }else if(f.k==='toxic'){
    const grow=easeOut(p/.2),fade=p>.6?1-(p-.6)/.4:1;
    g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(x,y,0,x,y,r*1.2);rg.addColorStop(0,'rgba(190,255,150,'+(.85*fade).toFixed(2)+')');rg.addColorStop(1,'rgba(40,200,80,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y,r*1.2,0,TAU);g.fill();g.globalCompositeOperation='source-over';
    g.globalAlpha=fade;
    for(let i=0;i<(big?10:7);i++){const m=big?10:7,bx=x+(i-(m-1)/2)*r*(1.9/m),h=r*(.9+sr(S0,i)*1.3)*grow*(big?1.2:1),ph=S0+i*1.7;g.beginPath();g.moveTo(bx,y+4);for(let j=1;j<=12;j++){const yy=y+4-h*j/12;g.lineTo(bx+Math.sin(ph+j*.8+t*9)*r*.14*(j/12)*2,yy);}
      g.strokeStyle=OL;g.lineWidth=11*(1-p*.5);g.stroke();g.strokeStyle=i%2?'#8aff5a':'#3fd06a';g.lineWidth=7*(1-p*.5);g.stroke();g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1.6;g.stroke();}
    for(let i=0;i<5;i++){const yy=y-i*r*.36*grow-p*r*.7,rx=r*(.95-i*.14)*grow;g.strokeStyle='#d6ffb0';g.shadowColor='#5aff5a';g.shadowBlur=12;g.lineWidth=3.6;g.beginPath();g.ellipse(x,yy,rx,rx*.28,0,0,TAU);g.stroke();}
    g.shadowBlur=0;
    for(let i=0;i<14;i++){const bx=x+(sr(S0,i+30)-.5)*r*2,by=y-p*r*(.8+sr(S0,i+50)*1.6),br=2+sr(S0,i+70)*6;g.beginPath();g.arc(bx,by,br,0,TAU);g.fillStyle='rgba(170,255,130,.55)';g.fill();g.strokeStyle='#2a8a3a';g.lineWidth=1.4;g.stroke();}
  }else if(f.k==='void'){
    const fade=1-p,grow=easeOut(p/.2),dir=f.push?1:-1;
    if(f.push){
      g.globalAlpha=fade;for(let i=0;i<3;i++){const R=r*(.3+1.25*easeOut(p*1.2-i*.12));if(R<=0)continue;g.strokeStyle=OL;g.lineWidth=13*fade+2;g.beginPath();g.arc(x,y,R,Math.PI*1.02,Math.PI*1.98);g.stroke();g.strokeStyle=i%2?'#d9b8ff':'#ffffff';g.lineWidth=8*fade+1;g.stroke();}
      g.strokeStyle='#ffffff';g.lineWidth=3.4;for(let i=0;i<18;i++){const an=S0+i*TAU/18,a=r*(.35+p*1.1),b2=a+r*.36*fade;g.beginPath();g.moveTo(x+Math.cos(an)*a,y+Math.sin(an)*a);g.lineTo(x+Math.cos(an)*b2,y+Math.sin(an)*b2);g.stroke();}
    }else{
      const R=r*(big?.75:.58)*(p<.75?grow:1-(p-.75)/.25);
      const rg=g.createRadialGradient(x,y,R*.3,x,y,R*1.3);rg.addColorStop(0,'rgba(16,4,34,.97)');rg.addColorStop(.75,'rgba(60,20,120,.88)');rg.addColorStop(1,'rgba(160,100,255,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y,R*1.3,0,TAU);g.fill();
      g.strokeStyle='#d9b8ff';g.shadowColor='#b46cff';g.shadowBlur=16;g.lineWidth=3.5;g.beginPath();g.arc(x,y,R,0,TAU);g.stroke();g.lineWidth=2;g.beginPath();g.ellipse(x,y,R*1.7,R*.4,S0+t*2,0,TAU);g.stroke();g.shadowBlur=0;
      for(let a=0;a<4;a++)for(let j=0;j<18;j++){const q=j/18,rad=r*(1.5*(1-p*.6))*(1-q*.82),an=S0+a*TAU/4+q*4.4+t*9*dir;g.globalAlpha=fade*(1-q*.3);g.fillStyle=j%3?'#c79aff':'#ffffff';g.beginPath();g.arc(x+Math.cos(an)*rad,y+Math.sin(an)*rad*.8,4*(1-q*.6),0,TAU);g.fill();}
    }
  }else if(f.k==='fire'){
    const grow=easeOut(p/.2),fade=p>.45?1-(p-.45)/.55:1,n=big?15:11;
    /* rising puff column */
    {const rise=easeOut(p/.7),puffs=[[0,-.25,.5],[-.28,-.55,.42],[.3,-.6,.42],[0,-.95,.55],[-.42,-1.2,.42],[.42,-1.25,.44],[0,-1.5,.5]],col=p<.25?'#fff6a0':p<.5?'#ffab2e':'#6e6478';
      g.globalAlpha=fade;for(let pass=0;pass<2;pass++)for(const q of puffs){const px=x+q[0]*r*.8,py=y+q[1]*r*.8*rise*1.3,pr=q[2]*r*.75*(.5+.5*grow);g.beginPath();g.arc(px,py,pr+(pass?0:3),0,TAU);g.fillStyle=pass?col:OL;g.fill();}
      g.fillStyle='rgba(255,255,255,.35)';for(const q of puffs){const px=x+q[0]*r*.8,py=y+q[1]*r*.8*rise*1.3,pr=q[2]*r*.75*(.5+.5*grow);g.beginPath();g.arc(px-pr*.3,py-pr*.3,pr*.4,0,TAU);g.fill();}}
    for(let i=0;i<n;i++){const an=-Math.PI/2+(i/(n-1)-.5)*3.8+(sr(S0,i)-.5)*.3,len=r*(.6+sr(S0,i+9)*.75)*grow*(.55+.45*fade)*(big?1.25:1),w=len*.26+4;
      g.save();g.translate(x,y);g.rotate(an+Math.PI/2);g.globalAlpha=fade;
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-w,-len*.35,-w*.25,-len*.7);g.quadraticCurveTo(-w*.1,-len*.9,0,-len);g.quadraticCurveTo(w*.6,-len*.6,w*.9,-len*.35);g.quadraticCurveTo(w*.7,-len*.1,0,0);g.closePath();
      const gr=g.createLinearGradient(0,0,0,-len);gr.addColorStop(0,'#fff6a0');gr.addColorStop(.45,'#ffab2e');gr.addColorStop(1,'#ff4a2a');g.fillStyle=gr;g.fill();g.strokeStyle=OL;g.lineWidth=2.6;g.stroke();
      g.fillStyle='rgba(255,255,220,.8)';g.beginPath();g.ellipse(0,-len*.28,w*.3,len*.22,0,0,TAU);g.fill();g.restore();}
    g.globalAlpha=.75*fade;g.fillStyle=TH.dust;for(const d of[-1,1])for(let j=0;j<2;j++){g.beginPath();g.ellipse(x+d*r*(.4+p*(1.2+j*.6)),y+2-j*5,r*.32*(1-p*.4),r*.14,0,0,TAU);g.fill();}
  }else if(f.k==='wind'){
    const grow=easeOut(p/.2),fade=1-p,H2=r*(big?2.6:2);g.globalAlpha=fade;
    for(let i=0;i<9;i++){const q=i/8,yy=y-q*H2*grow,rx=r*(.16+q*.62)*grow,a0=S0+i*1.3+t*(16-q*6);
      g.beginPath();g.ellipse(x+Math.sin(t*5+q*3)*r*.12*q,yy,rx,rx*.3,0,a0,a0+3.6);g.strokeStyle=OL;g.lineWidth=9*fade+3;g.stroke();g.strokeStyle=i%2?'#bff4ff':'#ffffff';g.lineWidth=5.5*fade+1.5;g.stroke();}
    for(let i=0;i<4;i++){const R=r*(.4+i*.3)*grow,a0=S0+i*1.9+t*(14-i*2);g.beginPath();g.arc(x,y,R,a0,a0+1.8);g.strokeStyle=OL;g.lineWidth=8*fade+2;g.stroke();g.strokeStyle='#ffffff';g.lineWidth=4.5*fade+1;g.stroke();}
  }else{
    const fade=1-p;g.globalAlpha=fade;const cs=['#c8ff5a','#ff8ad0','#ffd93c','#7fe9ff'];
    for(let i=0;i<18;i++){const an=S0+i*TAU/18,a=r*(.4+p*1.2),b2=a+r*.3;g.beginPath();g.moveTo(x+Math.cos(an)*a,y+Math.sin(an)*a);g.lineTo(x+Math.cos(an)*b2,y+Math.sin(an)*b2);g.strokeStyle=OL;g.lineWidth=9;g.stroke();g.strokeStyle=cs[i%4];g.lineWidth=5;g.stroke();}
    for(let i=0;i<2;i++){g.strokeStyle=OL;g.lineWidth=8*fade+2;g.beginPath();g.arc(x,y,r*(.3+p*(1+i*.4)),0,TAU);g.stroke();g.strokeStyle=cs[i];g.lineWidth=4.5*fade+1;g.stroke();}
  }
  g.restore();
}
/* the line under a skill's name: its element and what it does, e.g. "ICE · SLOWS" */
const ELN={bulwark:'FIRE',zephyr:'WIND',delver:'EARTH',volt:'THUNDER',glacier:'ICE',ricochet:'FORCE',vortex:'VOID',leech:'NATURE',cinder:'FIRE',tidal:'WATER',quill:'FORCE',mason:'EARTH',mirage:'NATURE',comet:'STAR',tele:'WARP',anchor:'TIDE',seedling:'NATURE',prism:'LIGHT',magnet:'MAGNET',echo:'SOUND'};
function skillSub(look,s){
  const e=[];if(!s)return ELN[look]||'';
  if(s.self)e.push(s.self==='fort'?'WALL + HEAL':'VANISH');
  if(s.heal)e.push('HEALS ALLIES');if(s.chill)e.push('SLOWS');if(s.leech)e.push('DRAINS');if(s.knock)e.push(s.knock>0?'KNOCKBACK':'PULLS');if(s.burn)e.push('BURNS');
  if(s.swap)e.push('SWAP');if(s.mound)e.push('BUILDS');if(s.traps)e.push('TRAPS');if(s.dive)e.push('DIVE');if(s.drops)e.push('BOMBS');if(s.rain)e.push('RAIN');
  if(s.hook)e.push(s.hookAll?'REELS IN':'GRAPPLE');if(s.tree)e.push('GROWS TREES');if(s.refract)e.push('REFRACTS');if(s.field)e.push('FORCE FIELD');if(s.magnet)e.push('MAGNETISES');if(s.echo)e.push('ECHOES');if(s.bolt)e.push('CHAIN BOLT');if(s.split)e.push('SPLITS');if(s.fan)e.push('SPREAD');if(s.bounce)e.push('BOUNCES');if(s.burrow)e.push('DRILLS');if(s.roll)e.push('ROLLS');if(s.air)e.push('AIR BONUS');
  return [ELN[look]||''].concat(e.slice(0,2)).filter(Boolean).join(' · ');
}
/* floating texts that would overlap an older one are lifted above it, so a number and its status words read as a stack */
function layoutTexts(g){
  for(const x of S.texts){if(x.bw!==undefined)continue;const sz=x.size||26;g.font=FONT(sz,800);x.bw=g.measureText(x.text).width*.92+6;x.bh=sz*1.02+5; /* glyphs plus their ink outline */
    for(let k=0;k<8;k++){let mv=false;for(const o of S.texts){if(o===x||o.bw===undefined)continue;const cx=x.y-(x.size||26)*.33,co=o.y-(o.size||26)*.33;
      if(Math.abs(x.x-o.x)<(x.bw+o.bw)/2&&Math.abs(cx-co)<(x.bh+o.bh)/2){x.y=co-(x.bh+o.bh)/2+(x.size||26)*.33-2;mv=true;}}if(!mv)break;}}
}
/* the part of the canvas actually on screen, in canvas pixels from each edge (phones on their side crop the 2:1 canvas to fill the screen; 10-ui.js fitPhone) */
const UIM={l:0,t:0,r:0,b:0};
function drawSkill(g){
  const s=S.skill;if(!s||S.cut)return;
  const a=clamp(Math.min(s.t*7,(s.max-s.t)*3.5),0,1),C=ELEM[s.look]||ELEM.bulwark,name=s.name.toUpperCase(),big=s.ss;
  g.save();g.globalAlpha=a;g.translate(W/2+(1-easeOut(s.t/.22))*-90,170);g.font=FONT(big?34:28,800);g.textAlign='center';
  const w=g.measureText(name).width+130,h=big?27:23;
  const path=(ww,hh)=>{g.beginPath();g.moveTo(-ww/2,0);g.lineTo(-ww/2+hh*1.2,-hh);g.lineTo(ww/2-hh*1.2,-hh);g.lineTo(ww/2,0);g.lineTo(ww/2-hh*1.2,hh);g.lineTo(-ww/2+hh*1.2,hh);g.closePath();};
  g.strokeStyle='#ffd93c';g.lineWidth=3;g.lineCap='round';
  for(const d of[-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(d*(w/2+14),(i-1)*9);g.lineTo(d*(w/2+70-i%2*-18-Math.abs(i-1)*26),(i-1)*13);g.strokeStyle=OL;g.lineWidth=7;g.stroke();g.strokeStyle='#ffd93c';g.lineWidth=3.4;g.stroke();}
  g.fillStyle='rgba(29,33,69,.3)';g.save();g.translate(0,6);path(w,h);g.fill();g.restore();
  path(w,h);const gr=g.createLinearGradient(0,-h,0,h);gr.addColorStop(0,C[0]);gr.addColorStop(1,C[1]);g.fillStyle=gr;g.fill();g.strokeStyle=OL;g.lineWidth=5;g.lineJoin='round';g.stroke();
  path(w-14,h-6);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.8;g.stroke();
  for(const d of[-1,1]){g.save();g.translate(d*(w/2+4),0);g.rotate(Math.PI/4);g.fillStyle='#ffd93c';g.fillRect(-7,-7,14,14);g.strokeStyle=OL;g.lineWidth=3;g.strokeRect(-7,-7,14,14);g.restore();}
  otext(g,name,0,big?12:10,'#fff',6);
  if(s.sub){g.font=FONT(14,800);const sw=g.measureText(s.sub).width+34;g.fillStyle='rgba(29,33,69,.72)';rr(g,-sw/2,h+5,sw,22,11);g.fill();g.strokeStyle=C[0];g.lineWidth=2;g.stroke();otext(g,s.sub,0,h+21,C[0],0.01);}
  g.restore();
}
function drawWipe(g){
  if(S.wipe<=0)return;const a=clamp(S.wipe/.55,0,1),cols=[TH.sky[0][1],TH.grass[2],'#ffffff',PAL[0].main,PAL[1].main,TH.soil[0]];
  g.save();g.globalAlpha=a*.5;g.fillStyle='#fff';g.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){const y=sr(7,i)*H,h=6+sr(11,i)*46,off=(1-a)*W*(1.2+sr(3,i));g.globalAlpha=a*(.45+.5*sr(5,i));g.fillStyle=cols[i%cols.length];g.fillRect(-W+off*(i%2?1:-1)+(i%2?0:W),y,W*2,h);}
  g.restore();
}
function drawCut(g){
  const c=S.cut;if(!c)return;
  const p=c.t/c.max,inn=easeOut(p/.22),out=p>.84?1-(p-.84)/.16:1,a=Math.min(inn,out),v=c.v,P=PAL[v.team],L=v.team===0,C=ELEM[v.type];
  g.save();g.fillStyle='rgba(29,33,69,'+(.6*a).toFixed(2)+')';g.fillRect(0,0,W,H);
  g.globalAlpha=out;g.translate((1-inn)*(L?-W:W),0);
  const y0=H/2-125,y1=H/2+125,sk=46;
  const band=()=>{g.beginPath();g.moveTo(-30,y0+sk);g.lineTo(W+30,y0-sk);g.lineTo(W+30,y1-sk);g.lineTo(-30,y1+sk);g.closePath();};
  band();const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(L?0:1,C[1]);gr.addColorStop(.55,C[0]);gr.addColorStop(L?1:0,C[1]);g.fillStyle=gr;g.fill();g.strokeStyle=OL;g.lineWidth=8;g.stroke();
  g.save();band();g.clip();
  g.strokeStyle=P.main;g.lineWidth=7;g.beginPath();g.moveTo(-30,y0+sk+9);g.lineTo(W+30,y0-sk+9);g.moveTo(-30,y1+sk-9);g.lineTo(W+30,y1-sk-9);g.stroke(); /* team stripes */
  {const ax=L?W*.25:W*.75,ay=H/2,ag=g.createRadialGradient(ax,ay,0,ax,ay,260);ag.addColorStop(0,'rgba(255,255,255,.85)');ag.addColorStop(.3,hexA(C[0],.6));ag.addColorStop(1,hexA(C[0],0));g.globalCompositeOperation='lighter';g.fillStyle=ag;g.fillRect(ax-260,ay-260,520,520);
   g.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<12;i++){const an=i*TAU/12+c.t*1.6;g.beginPath();g.moveTo(ax,ay);g.arc(ax,ay,520,an,an+.12);g.closePath();g.fill();}g.globalCompositeOperation='source-over';}
  for(let i=0;i<34;i++){const yy=y0-sk+sr(2,i)*(y1-y0+sk*2),len=120+sr(4,i)*320,xx=((sr(6,i)*W+c.t*(2200+sr(8,i)*1800)*(L?1:-1))%(W+600)+W+600)%(W+600)-300;g.fillStyle='rgba(255,255,255,'+(.18+sr(9,i)*.3).toFixed(2)+')';g.fillRect(xx,yy,len,3+sr(1,i)*7);}

  g.save();if(SPR[v.type]){g.translate(L?W*.25:W*.75,H/2+112+(L?1:-1)*sk*.5);g.scale(3.9,3.9);}else{g.translate(L?W*.37:W*.63,H/2+92+(L?1:-1)*sk*.25);g.scale(3.3,3.3);}drawVehicle(g,{type:v.type,team:v.team,angle:26,tilt:0,facing:L?1:-1,t:S.time+c.t*4,roll:c.t*22,recoil:0,noRing:true,hue:v.hue,hat:v.hat});g.restore();
  g.restore();
  g.save();g.translate(L?W*.74:W*.26,H/2+(L?-1:1)*sk*.42);g.transform(1,0,-.18,1,0,0);g.textAlign='center';
  g.font=FONT(24,800);otext(g,VEH[v.type].name.toUpperCase()+"'S SUPER SHOT",0,-40,'#fff',6);
  g.font=FONT(66,800);g.lineJoin='round';g.lineWidth=18;g.strokeStyle=OL;g.strokeText(c.name.toUpperCase(),0,34);otext(g,c.name.toUpperCase(),0,28,'#ffe14a',11);
  if(c.sub){g.font=FONT(22,800);otext(g,c.sub,0,74,'#fff',6);}
  g.restore();g.restore();
}
const RULES={
  meadow:{text:'Standard ground, no special rule.'},
  frost:{ice:true,text:'Icy ground: fighters slide after moving or being hit.'},
  dunes:{crater:1.25,text:'Soft sand: craters are 25% bigger.'},
  ember:{burn:true,text:'Craters stay on fire for a few turns and burn fighters that start a turn in them.'}
};
function spawnTwister(){
  const xs=S.vehicles.filter(v=>v.alive).map(v=>v.x),lo=Math.max(120,Math.min(...xs)+110),hi=Math.min(W-120,Math.max(...xs)-110);
  let bx=W/2,bd=-1;for(let i=0;i<14;i++){const x=hi>lo?rand(lo,hi):rand(160,W-160);let d=1e9;for(const v of S.vehicles)if(v.alive)d=Math.min(d,Math.abs(v.x-x));if(d>bd){bd=d;bx=x;}}
  const fire=!!S.rule.burn,gy=H+30;
  S.tw={x:Math.round(bx),gy,turns:6,fire,t:0,a:0,out:false,seed:Math.random()*100};
  S.skill={name:fire?'Fire tornado!':'Tornado!',look:fire?'bulwark':'zephyr',t:0,max:2.2,ss:true};noise(1.2,.25,700);
}
function groundTop(x){const xi=clamp(x|0,0,W-1);for(let y=0;y<H;y++)if(solid[y*W+xi])return y;return null;}
function updateWeather(dt){
  const w=S.wind,P=o=>S.parts.push(o);
  /* wind streaks and blown bits */
  if(Math.random()<dt*w.s*1.1)S.gusts.push({x:rand(-60,W+60),y:rand(20,H-40),t:0,max:rand(.6,1),ph:rand(0,6.28)});
  for(const q of S.gusts){q.t+=dt;q.x+=w.x*30*dt;q.y+=w.y*30*dt;}
  S.gusts=S.gusts.filter(q=>q.t<q.max);
  if(w.s>2&&Math.random()<dt*w.s*.7){const hx=Math.abs(w.x)>=Math.abs(w.y),cs={flowers:['#ff9ac0','#ffffff','#7fe05a'],pines:['#ffffff','#dff1ff'],cacti:['#f2c45a','#ffe08a'],crystals:['#ff8a2a','#ffbe3a']}[TH.decor]||['#fff'];
    P({x:hx?(w.x>0?-10:W+10):rand(0,W),y:hx?rand(0,H*.85):(w.y>0?-10:H+10),vx:w.x*rand(22,34),vy:w.y*rand(22,34)+rand(-20,20),life:4,max:4,color:pick(cs),size:rand(2.5,4.5),g:12,k:'d'});}
  /* burning craters */
  for(const b of S.burns)if(Math.random()<dt*5)P({x:b.x+rand(-b.r,b.r),y:b.y-rand(0,10),vx:rand(-10,10)+w.x*2,vy:rand(-70,-30),life:rand(.5,1),max:1,color:pick(['#ffd93c','#ff8a2a']),size:rand(1.5,3),g:-30});
  /* tornado */
  const tw=S.tw;if(!tw)return;
  tw.t+=dt;tw.a=clamp(tw.a+(tw.out?-dt*1.6:dt*1.6),0,1);if(tw.out&&tw.a<=0){S.tw=null;return;}
  const gt=groundTop(tw.x);
  if(gt!==null&&Math.random()<dt*14)P({x:tw.x+rand(-30,30),y:gt-rand(0,8),vx:rand(-90,90),vy:rand(-110,-30),life:rand(.5,1),max:1,color:tw.fire?pick(['#ffd93c','#ff8a2a']):TH.dust,size:tw.fire?rand(2,4):rand(5,10),g:tw.fire?-60:-10,k:tw.fire?undefined:'s'});
}
function drawGusts(g){
  const w=S.wind;if(w.s<1)return;const an=Math.atan2(w.y,w.x);
  g.save();g.lineCap='round';
  for(const q of S.gusts){const a=Math.sin(Math.PI*q.t/q.max),L=50+w.s*9;g.save();g.translate(q.x,q.y);g.rotate(an);g.globalAlpha=a*.75;
    g.beginPath();g.moveTo(-L,0);for(let i=1;i<=8;i++){const u=i/8;g.lineTo(-L+L*2*u,Math.sin(u*5+q.ph+q.t*6)*5*u);}
    g.strokeStyle='rgba(29,33,69,.22)';g.lineWidth=5;g.stroke();g.strokeStyle='#ffffff';g.lineWidth=2.6;g.stroke();
    g.beginPath();g.arc(L+3,-5,6,-.4,Math.PI*1.25,false);g.lineWidth=2.2;g.stroke();g.restore();}
  g.restore();
}
function drawBurns(g,t){
  for(const b of S.burns){const k=Math.min(1,b.turns/3);
    for(let i=0;i<6;i++){const fx=Math.round(b.x+(sr(b.x,i)-.5)*b.r*2),gy=groundAt(fx,Math.round(b.y));if(gy===null)continue;
      const h=(12+sr(b.x,i+9)*15)*(.75+.25*Math.sin(t*19+i*2.1))*(.5+.5*k),w=h*.42,sw=Math.sin(t*11+i)*h*.18;
      g.beginPath();g.moveTo(fx-w,gy);g.quadraticCurveTo(fx-w*1.1,gy-h*.5,fx+sw,gy-h);g.quadraticCurveTo(fx+w*1.1,gy-h*.5,fx+w,gy);g.closePath();g.fillStyle='#ff7a22';g.fill();g.strokeStyle=OL;g.lineWidth=1.8;g.lineJoin='round';g.stroke();
      g.beginPath();g.moveTo(fx-w*.5,gy);g.quadraticCurveTo(fx-w*.5,gy-h*.3,fx+sw*.5,gy-h*.58);g.quadraticCurveTo(fx+w*.5,gy-h*.3,fx+w*.5,gy);g.closePath();g.fillStyle='#ffe14a';g.fill();}}
}
function drawTwister(g,tw,t){
  const H2=tw.gy+50,N=28,fire=tw.fire,x=tw.x,gy=tw.gy;
  const cx=q=>x+Math.sin(t*2.2+q*5)*16*q,rx=q=>24+q*q*62+Math.sin(t*5+q*9)*3,yy=q=>gy-q*H2;
  g.save();g.globalAlpha=tw.a;g.lineCap='round';g.lineJoin='round';
  if(fire){g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(x,gy-H2*.45,10,x,gy-H2*.45,190);rg.addColorStop(0,'rgba(255,170,60,.45)');rg.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=rg;g.fillRect(x-200,gy-H2-60,400,H2+120);g.globalCompositeOperation='source-over';}
  g.fillStyle=fire?'rgba(255,200,120,.5)':'rgba(255,255,255,.6)';g.beginPath();g.ellipse(x,gy+2,46+Math.sin(t*7)*6,9,0,0,TAU);g.fill();
  g.beginPath();for(let i=0;i<=N;i++){const q=i/N;g.lineTo(cx(q)-rx(q),yy(q));}for(let i=N;i>=0;i--){const q=i/N;g.lineTo(cx(q)+rx(q),yy(q));}g.closePath();
  const gr=g.createLinearGradient(0,gy,0,gy-H2);if(fire){gr.addColorStop(0,'rgba(255,240,150,.9)');gr.addColorStop(.4,'rgba(255,150,40,.82)');gr.addColorStop(1,'rgba(230,60,30,.7)');}else{gr.addColorStop(0,'rgba(240,246,255,.85)');gr.addColorStop(1,'rgba(170,190,225,.62)');}
  g.fillStyle=gr;g.fill();g.strokeStyle=OL;g.lineWidth=3;g.stroke();
  for(let i=1;i<N;i++){const q=i/N,a0=t*(13-q*5)+i*1.1;g.beginPath();g.ellipse(cx(q),yy(q),rx(q),rx(q)*.28+2,0,a0%TAU*0+.15,Math.PI-.15);g.strokeStyle=fire?(i%2?'#fff6a0':'#ffd93c'):(i%2?'#ffffff':'rgba(120,140,190,.7)');g.lineWidth=3.2;g.setLineDash([rx(q)*.9,rx(q)*.5]);g.lineDashOffset=-a0*rx(q)*.4;g.stroke();}
  g.setLineDash([]);
  if(fire)for(let i=0;i<16;i++){const q=.06+sr(tw.seed,i)*.9,side=i%2?1:-1,fxp=cx(q)+side*rx(q),fyp=yy(q),h=(14+sr(tw.seed,i+5)*16)*(.7+.3*Math.sin(t*17+i));
    g.beginPath();g.moveTo(fxp-side*5,fyp+6);g.quadraticCurveTo(fxp+side*10,fyp,fxp+side*4+Math.sin(t*9+i)*4,fyp-h);g.quadraticCurveTo(fxp-side*2,fyp-h*.3,fxp-side*5,fyp-6);g.closePath();g.fillStyle=i%3?'#ff8a2a':'#ffd93c';g.fill();g.strokeStyle=OL;g.lineWidth=1.8;g.stroke();}
  for(let i=0;i<26;i++){const q=.05+sr(tw.seed,i+20)*.92,an=t*(8-q*3.5)+i*2.1;if(Math.sin(an)<-.25)continue;const px=cx(q)+Math.cos(an)*rx(q)*1.18,py=yy(q)+Math.sin(an)*rx(q)*.3,sz=2.2+sr(tw.seed,i+40)*3.4;
    g.beginPath();g.arc(px,py,sz,0,TAU);g.fillStyle=fire?pick(['#ffe14a','#ff8a2a']):TH.debris[i%2];g.fill();g.strokeStyle=OL;g.lineWidth=1.3;g.stroke();}
  g.restore();
}
function otext(g,tx,x,y,fill,lw){g.lineJoin='round';g.lineWidth=lw||4;g.strokeStyle=OL;g.strokeText(tx,x,y);g.fillStyle=fill||'#fff';g.fillText(tx,x,y);}
/* health bar with a trailing "chip" of lost health that drains after a short hold, a white flash on hits and the number on top */
const HPW=68,HPH=13;
function drawHpBar(g,v,cx,y,t){
  const dt=clamp(t-(v.hpT??t),0,.1);v.hpT=t;
  if(v.hpShow===undefined){v.hpShow=v.hp;v.ghost=v.hp;v.ghostHold=0;}
  if(v.hp<v.hpShow){v.hpShow=v.hp;v.ghostHold=.5;}                      /* damage: bar drops at once, chip lingers */
  else if(v.hp>v.hpShow)v.hpShow=Math.min(v.hp,v.hpShow+Math.max(60,(v.hp-v.hpShow)*4)*dt); /* heal: bar grows */
  if(v.ghost<v.hpShow)v.ghost=v.hpShow;
  if(v.ghostHold>0)v.ghostHold-=dt;else if(v.ghost>v.hpShow)v.ghost=Math.max(v.hpShow,v.ghost-Math.max(140,(v.ghost-v.hpShow)*3)*dt);
  const x=cx-HPW/2,P=PAL[v.team],fr=v.hpShow/v.maxhp,gf=v.ghost/v.maxhp,low=fr<=.3,heal=v.hp>v.hpShow+1;
  g.fillStyle='rgba(29,33,69,.25)';rr(g,x-3,y-1,HPW+6,HPH+6,9);g.fill();
  g.fillStyle=OL;rr(g,x-3,y-3,HPW+6,HPH+6,9);g.fill();
  g.fillStyle='#fff';rr(g,x,y,HPW,HPH,6.5);g.fill();
  g.save();rr(g,x,y,HPW,HPH,6.5);g.clip();
  if(gf>fr){g.fillStyle=v.ghostHold>0?'#fff27a':'#ffb03a';g.fillRect(x,y,HPW*gf,HPH);}
  if(heal){g.fillStyle='#7dffa8';g.fillRect(x,y,HPW*v.hp/v.maxhp,HPH);}
  g.fillStyle=low?(Math.sin(t*10)>0?'#ff4a4a':'#ff7a6a'):P.main;g.fillRect(x,y,HPW*fr,HPH);
  g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x,y+1.5,HPW*fr,3);
  g.fillStyle='rgba(29,33,69,.18)';g.fillRect(x,y+HPH-3,HPW*fr,3);
  for(let k=1;k<4;k++){g.fillStyle='rgba(29,33,69,.22)';g.fillRect(x+HPW*k/4-.5,y,1,HPH);}
  if(v.hurtT>0){g.fillStyle='rgba(255,255,255,'+clamp(v.hurtT*2.4,0,.85).toFixed(2)+')';g.fillRect(x,y,HPW,HPH);}
  g.restore();
  g.font=FONT(12,800);g.textAlign='center';otext(g,String(Math.round(v.hpShow)),cx,y+HPH-2,'#fff',3);
}
/* delay the current fighter would add with what is selected right now (matches fire() and the item helpers) */
function actionCost(v){
  if(v.tele&&v.items.tele>0)return TELE.delay;if(v.bridge&&v.items.bridge>0)return BRIDGE.delay;
  const s=shotOf(v);return s.delay+(v.dual&&v.items.dual>0&&!s.ss?350:0);
}
function drawPortrait(g,o,cx,cy,R,t,alpha){
  g.save();g.globalAlpha=alpha;
  g.fillStyle='rgba(29,33,69,.28)';g.beginPath();g.arc(cx,cy+4,R+3,0,TAU);g.fill();
  g.fillStyle=OL;g.beginPath();g.arc(cx,cy,R+3,0,TAU);g.fill();
  g.fillStyle=PAL[o.team].main;g.beginPath();g.arc(cx,cy,R+1,0,TAU);g.fill();
  const bg=g.createLinearGradient(0,cy-R,0,cy+R);bg.addColorStop(0,'#e9fbff');bg.addColorStop(1,'#9fdcff');
  g.fillStyle=bg;g.beginPath();g.arc(cx,cy,R-2,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(cx,cy,R-2,0,TAU);g.clip();
  const I=SPRINFO[o.type],s=R*2.5/((I&&I.h)||60);g.translate(cx,cy+R*1.3);g.scale(s,s);
  drawVehicle(g,{type:o.type,team:o.team,angle:30,tilt:0,facing:o.team===1?-1:1,t:0,roll:0,recoil:0,hue:o.hue,hat:o.hat,noRing:true});
  g.restore();g.restore();
}
function drawTurnOrder(g,t){
  const order=S.vehicles.filter(o=>o.alive&&!o.decoy).sort((a,b)=>a.delay-b.delay);if(!order.length)return;
  const cur=S.cur&&order.includes(S.cur)&&!S.over?S.cur:null;
  const seq=order.map(o=>({o}));
  if(cur&&S.state==='aim'&&!cur.isAI&&isLocal(cur)){
    /* preview where the current fighter lands in the queue after this action */
    const cost=actionCost(cur),pd=cur.delay+cost,rest=seq.filter(q=>q.o!==cur);let i=0;while(i<rest.length&&rest[i].o.delay<=pd)i++;
    rest.splice(i,0,{o:cur,ghost:true,cost});seq.length=0;seq.push({o:cur},...rest);
  }
  g.textAlign='left';g.font=FONT(13,800);otext(g,'NEXT UP',18,22,'#fff',4);
  let x=18;const cy=56;
  seq.forEach((q,i)=>{
    const first=i===0&&q.o===cur,R=first?25:19,cx=x+R+3;
    if(i>0){g.fillStyle='#fff';g.strokeStyle=OL;g.lineWidth=2;g.beginPath();g.moveTo(x-9,cy-5);g.lineTo(x-3,cy);g.lineTo(x-9,cy+5);g.closePath();g.fill();g.stroke();}
    if(first){g.strokeStyle='#ffd93c';g.lineWidth=4;g.beginPath();g.arc(cx,cy,R+7+Math.sin(t*5)*1.5,0,TAU);g.stroke();}
    drawPortrait(g,q.o,cx,cy,R,t,q.ghost?.55:1);
    if(q.ghost){g.save();g.setLineDash([5,4]);g.lineDashOffset=-t*20;g.strokeStyle='#fff27a';g.lineWidth=3;g.beginPath();g.arc(cx,cy,R+6,0,TAU);g.stroke();g.restore();
      g.font=FONT(13,800);g.textAlign='center';otext(g,'+'+q.cost,cx,cy+R+19,'#fff27a',3.5);}
    else if(first){g.font=FONT(12,800);g.textAlign='center';otext(g,'NOW',cx,cy+R+19,'#ffd93c',3.5);}
    x=cx+R+18;
  });
}
/* dashed ghost of this fighter's previous shot, with a landing mark and the angle/power used, so the next shot can be adjusted from it */
function drawLastPath(g,lp,t){
  const P=lp.pts,n=P.length;if(n<4)return;
  g.save();g.lineCap='round';g.lineJoin='round';
  const path=()=>{g.beginPath();g.moveTo(P[0],P[1]);for(let i=2;i<n;i+=2)g.lineTo(P[i],P[i+1]);};
  g.setLineDash([2,9]);g.lineDashOffset=-t*14;
  path();g.strokeStyle='rgba(29,33,69,.35)';g.lineWidth=5;g.stroke();
  path();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.6;g.stroke();
  g.setLineDash([]);
  const ex=P[n-2],ey=P[n-1],r=7;
  g.strokeStyle=OL;g.lineWidth=5;g.beginPath();g.moveTo(ex-r,ey-r);g.lineTo(ex+r,ey+r);g.moveTo(ex+r,ey-r);g.lineTo(ex-r,ey+r);g.stroke();
  g.strokeStyle='#fff27a';g.lineWidth=2.6;g.stroke();
  g.font=FONT(13,800);g.textAlign='center';otext(g,lp.ang+'° · '+lp.pw,clamp(ex,40,W-40),Math.max(28,ey-14),'#fff',3.5);
  g.restore();
}
function draw(){
  if(!S)return;
  const g=ctx,t=S.time;
  if(terrDirty){rebuildFace(terrDirty===2?dirtyR:null);terrDirty=false;dirtyR=null;}
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  /* backdrop, far to near: sky, distant scenery, clouds, three ridges; each follows the camera less than the world does */
  layerXf(g,.04);g.drawImage(bcv,0,0);
  layerXf(g,.18);g.drawImage(FARCV,0,0);
  for(const c of S.clouds){layerXf(g,c.far?.22:.38);g.globalAlpha=c.far?.6:.92;const w=260*c.s,h=110*c.s;g.drawImage(cloudSpr,c.x-w/2,c.y-h/2,w,h);}
  g.globalAlpha=1;
  layerXf(g,.34);g.drawImage(RIDGE[0],0,0);layerXf(g,.5);g.drawImage(RIDGE[1],0,0);layerXf(g,.66);g.drawImage(RIDGE[2],0,0);
  {const z=S.cam.z,cx=clamp(S.cam.x,W/(2*z),W-W/(2*z)),cy=clamp(S.cam.y,H/(2*z),H-H/(2*z));g.setTransform(z,0,0,z,W/2-cx*z,H/2-cy*z);}
  g.save();
  if(S.shake>0)g.translate(rand(-1,1)*S.shake,rand(-1,1)*S.shake);
  drawSkyFx(g,t);if(S.tw)drawTwister(g,S.tw,t);
  g.drawImage(ocv,0,0);g.drawImage(fcv,0,0);g.drawImage(tcv,0,0);
  drawBurns(g,t);drawProps(g,t);drawTraps(g);
  if(S.state==='aim'&&S.cur&&!S.cur.isAI&&isLocal(S.cur)&&S.cur.lastPath)drawLastPath(g,S.cur.lastPath,t);
  for(const v of S.vehicles){
    if(!v.alive)continue;
    const vo={type:v.type,team:v.team,angle:v.angle,tilt:v.falling?0:tiltOf(v),facing:v.facing,t:t+v.id*1.7,roll:v.x/4,recoil:v.recoil,hurt:v.hurtT>0,alpha:v.decoy?.72:v.hidden?(v.isAI?.07:.4):1,hue:v.hue,hat:v.hat,scale:v.scale,jelly:v.jy||0,mov:S.time-(v.drv===undefined?-9:v.drv)<.12};
    if(v.hurtT>0&&Math.floor(v.hurtT*20)%2===0)drawVehicleFlash(g,vo,v.x,v.y,v.hurtCol&&ELEM[v.hurtCol]&&Math.floor(v.hurtT*10)%2===0?ELEM[v.hurtCol][0]:null);
    else{g.save();g.translate(v.x,v.y);drawVehicle(g,vo);g.restore();}
    if(v.hidden&&v.isAI)continue;
    if(v.shield>0){const R=44+Math.sin(t*6)*2;g.save();g.globalAlpha=.35+.1*Math.sin(t*8);g.fillStyle='#7fe9ff';g.beginPath();g.arc(v.x,v.y-v.cy-4,R,0,TAU);g.fill();g.globalAlpha=.9;g.strokeStyle='#ffffff';g.lineWidth=2.5;g.stroke();g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.arc(v.x,v.y-v.cy-4,R+2,0,TAU);g.stroke();g.restore();}
    const by=v.y-92-(v.scale-1)*70,P=PAL[v.team],lx=clamp(v.x,HPW/2+10,W-HPW/2-10); /* keep bar and name on screen at the map edges */
    drawHpBar(g,v,lx,by,t);
    g.font=FONT(15,800);g.textAlign='center';otext(g,v.name,lx,by-9,'#fff',4.5);
    if(v===S.cur&&!S.over){
      const yy=by-36+Math.sin(t*5)*3.5;g.beginPath();g.moveTo(v.x-9,yy);g.lineTo(v.x+9,yy);g.lineTo(v.x,yy+11);g.closePath();g.fillStyle='#ffd93c';g.fill();g.strokeStyle=OL;g.lineWidth=2.6;g.lineJoin='round';g.stroke();
      if((S.state==='aim'||S.state==='ai')&&!v.falling){const a=v.angle*Math.PI/180,pv=pivotOf(v);g.save();g.translate(pv.x,pv.y);g.rotate(v.facing>0?-a:Math.PI+a);g.translate(BAR-4,0);g.beginPath();g.moveTo(9,0);g.lineTo(-4,-7);g.lineTo(-1,0);g.lineTo(-4,7);g.closePath();g.fillStyle=P.main;g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.lineJoin='round';g.stroke();g.restore();}
      if(S.state==='aim'&&!v.falling){
        const a=v.angle*Math.PI/180,c=Math.cos(a)*v.facing,s=-Math.sin(a),pv=pivotOf(v);
        for(let i=0;i<7;i++){const d=BAR+10+i*12*(drag?.45+v.power/55:1),r=3-i*.25;g.beginPath();g.arc(pv.x+c*d,pv.y+s*d,r,0,6.2832);g.fillStyle='#fff';g.fill();g.strokeStyle=OL;g.lineWidth=1.6;g.stroke();}
      }
    }
  }
  drawSea(g,t);drawExtraWorld(g,t);
  drawGusts(g);
  drawWx(g,t);
  if(S.dim>0){g.fillStyle='rgba(18,14,52,'+S.dim.toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);}
  drawGoo(g);
  for(const p of S.proj){
    const L=LOOK[p.look]||LOOK.bulwark,n=p.trail.length,ss=!!(p.spec&&p.spec.ss),C=ELEM[p.look]||ELEM.bulwark,sc=p.sc||1;
    if(!L.add){g.lineCap='round';g.strokeStyle=L.trail;for(let i=2;i<n;i+=2){const k=i/n;g.globalAlpha=k*L.ta;g.lineWidth=(1+k*L.tw)*sc;g.beginPath();g.moveTo(p.trail[i-2],p.trail[i-1]);g.lineTo(p.trail[i],p.trail[i+1]);g.stroke();}g.globalAlpha=1;}
    if(p.mode!=='burrow'){
      /* a tapered ribbon of light: a wide element-coloured glow and a thin white core */
      g.globalCompositeOperation='lighter';
      ribbon(g,p.trail,p.x,p.y,(ss?30:17)*sc*(GQ?1:.7),C[0],L.add?(ss?.6:.42):.26);if(GQ)ribbon(g,p.trail,p.x,p.y,(ss?9:5)*sc,'#ffffff',ss?.85:.55);
      if(GQ||ss){const R=(ss?40:21)*sc*(1+.08*Math.sin(t*22+p.x*.05)),hg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,R);
      hg.addColorStop(0,'rgba(255,255,255,'+(ss?.75:.5)+')');hg.addColorStop(.35,hexA(C[0],ss?.55:.35));hg.addColorStop(1,hexA(C[0],0));g.fillStyle=hg;g.beginPath();g.arc(p.x,p.y,R,0,TAU);g.fill();}
      if(ss&&GQ>1){g.fillStyle='#ffffff';for(let i=0;i<4;i++){const an=t*7+i*TAU/4,rr0=24*sc,gx=p.x+Math.cos(an)*rr0,gy=p.y+Math.sin(an)*rr0,sz=3.4+1.6*Math.sin(t*16+i);glint(g,gx,gy,sz);}}
      g.globalCompositeOperation='source-over';
      if(ss&&GQ>1&&n>=20)for(let j=3;j>=1;j--){const i=n-2-j*6;if(i<0)continue;g.save();g.globalAlpha=.12*(4-j);drawProj(g,Object.assign({},p,{x:p.trail[i],y:p.trail[i+1]}),t);g.restore();}
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    if(p.boost){const hot=p.boost>1.3,R=22+Math.sin(t*26)*4;g.globalCompositeOperation='lighter';const bg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,R);bg.addColorStop(0,hot?'rgba(255,230,150,.95)':'rgba(255,255,255,.9)');bg.addColorStop(.45,hot?'rgba(255,130,40,.6)':'rgba(150,225,255,.55)');bg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=bg;g.beginPath();g.arc(p.x,p.y,R,0,6.2832);g.fill();g.globalCompositeOperation='source-over';
      g.strokeStyle=hot?'#ffd93c':'#ffffff';g.lineWidth=2.2;g.beginPath();g.arc(p.x,p.y,13*p.sc,t*10,t*10+4);g.stroke();}
    drawProj(g,p,t);
    if(p.owner&&!p.owner.isAI&&isLocal(p.owner)&&p.mode==='fly'&&((p.spec.dive&&!p.dived)||(p.spec.drops&&(p.dropped||0)<p.spec.drops))){g.font=FONT(16,800);g.textAlign='center';otext(g,p.spec.drops?'TAP TO DROP ('+(p.spec.drops-(p.dropped||0))+')':'TAP TO DIVE',p.x,p.y-24,'#ffe14a',4);}
    if(p.y<-6){const px=clamp(p.x,16,W-16);g.beginPath();g.moveTo(px-8,18);g.lineTo(px+8,18);g.lineTo(px,6);g.closePath();g.fillStyle='#ffd93c';g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.lineJoin='round';g.stroke();g.font=FONT(13,800);g.textAlign='center';otext(g,Math.round(-p.y)+'',px,34,'#fff',3.5);}
  }
  for(const b of S.bolts){
    const a=b.life/b.max;g.lineJoin='round';g.strokeStyle='rgba(29,33,69,'+a.toFixed(2)+')';g.lineWidth=6+5*a;g.beginPath();g.moveTo(b.pts[0].x,b.pts[0].y);for(const q of b.pts)g.lineTo(q.x,q.y);g.stroke();
    g.strokeStyle='rgba(255,246,140,'+a.toFixed(2)+')';g.shadowColor='#fff27a';g.shadowBlur=18;g.lineWidth=2.5+4*a;g.beginPath();g.moveTo(b.pts[0].x,b.pts[0].y);for(const q of b.pts)g.lineTo(q.x,q.y);g.stroke();g.shadowBlur=0;
  }
  for(const p of S.parts){if(p.k!=='s')continue;const k=p.life/p.max;g.globalAlpha=clamp(k*1.3,0,1)*.8;g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,p.size*(1.9-k),0,6.2832);g.fill();}
  g.globalAlpha=1;
  for(const f of S.fires){const k=1-f.life/f.max;if(k>.5||(f.tint&&!STAR[f.tint]))continue;const R=f.r*(.55+1.1*k),a=1-k*2,rot=(f.x*.37+f.y*.11)%6.28;
    g.globalAlpha=a;g.beginPath();for(let i=0;i<20;i++){const rr2=i%2?R*.58:R,an=rot+i*Math.PI/10;g.lineTo(f.x+Math.cos(an)*rr2,f.y+Math.sin(an)*rr2);}g.closePath();
    g.fillStyle='#fffbe0';g.fill();g.strokeStyle='#ffb020';g.lineWidth=4;g.lineJoin='round';g.stroke();}
  g.globalAlpha=1;g.globalCompositeOperation='lighter';
  for(const f of S.fires){const k=1-f.life/f.max,R=f.r*(.45+.8*k),a=1-k*k;const rg=g.createRadialGradient(f.x,f.y,0,f.x,f.y,R);
    rg.addColorStop(0,'rgba(255,255,235,'+a.toFixed(2)+')');const C=FIRE[f.tint]||FIRE.def;rg.addColorStop(.35,'rgba('+C[0]+','+(a*.9).toFixed(2)+')');rg.addColorStop(.7,'rgba('+C[1]+','+(a*.5).toFixed(2)+')');rg.addColorStop(1,'rgba('+C[1]+',0)');
    g.fillStyle=rg;g.beginPath();g.arc(f.x,f.y,R,0,6.2832);g.fill();}
  for(const p of S.parts){if(p.k)continue;g.globalAlpha=clamp(p.life/p.max*1.6,0,1);g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,p.size*.6+.4,0,6.2832);g.fill();}
  g.globalCompositeOperation='source-over';
  drawChunks(g);
  for(const p of S.parts){if(p.k!=='d')continue;g.globalAlpha=clamp(p.life/p.max*1.6,0,1);g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,p.size*.6,0,6.2832);g.fill();g.strokeStyle='rgba(29,33,69,.6)';g.lineWidth=1.2;g.stroke();}
  g.globalAlpha=1;
  for(const r of S.rings){const k=1-r.life/r.max;if(r.col){g.globalCompositeOperation='lighter';g.strokeStyle=hexA(r.col,((1-k)*.75).toFixed(2));g.lineWidth=18*(1-k)+2;g.beginPath();g.arc(r.x,r.y,r.r*(.3+.9*easeOut(k)),0,6.2832);g.stroke();g.globalCompositeOperation='source-over';continue;}g.strokeStyle='rgba(255,255,255,'+((1-k)*.9).toFixed(2)+')';g.lineWidth=6*(1-k)+1;g.beginPath();g.arc(r.x,r.y,r.r*(r.inw?1.1-.9*k:.3+.9*k),0,6.2832);g.stroke();}
  for(const f of S.fx)drawFx(g,f,t);
  if(S.charging&&S.cur&&S.cur.alive){const v=S.cur,a=v.angle*Math.PI/180,pv=pivotOf(v),tx=pv.x+Math.cos(a)*v.facing*(BAR+4),ty=pv.y-Math.sin(a)*(BAR+4),C=ELEM[v.type][0],pw=v.power/100;
    g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(tx,ty,0,tx,ty,10+pw*26);rg.addColorStop(0,'rgba(255,255,255,.95)');rg.addColorStop(.4,C);rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.globalAlpha=.55+.4*Math.sin(t*30)*.5;g.beginPath();g.arc(tx,ty,10+pw*26,0,6.2832);g.fill();g.globalAlpha=1;
    g.fillStyle='#fff';for(let i=0;i<7;i++){const q=((t*1.8+i/7)%1),an=i*2.4+t*3,rd=(1-q)*(26+pw*34);g.beginPath();g.arc(tx+Math.cos(an)*rd,ty+Math.sin(an)*rd,1.2+q*2.2,0,6.2832);g.fill();}
    g.globalCompositeOperation='source-over';}
  layoutTexts(g);
  const rt=typeof performance!=='undefined'?performance.now()/1000:t; /* real time, so texts still pop during hit-stop */
  for(const x of S.texts){if(x.t0===undefined)x.t0=rt;const age=rt-x.t0,sz=x.size||26,pop=x.dmg?(age<.08?1.9-age/.08*1.05:age<.18?.85+(age-.08)/.1*.15:1):(age<.16?1.9-age/.16*.9:1);
    g.save();g.globalAlpha=clamp(x.life*1.6,0,1);g.translate(x.x,x.y);g.rotate(x.rot||0);g.scale(pop,pop);g.font=FONT(sz,800);g.textAlign='center';
    g.lineJoin='round';g.lineWidth=sz*.3+3;g.strokeStyle=OL;g.strokeText(x.text,0,3);
    if(x.dmg&&x.el&&ELEM[x.el]){const C=ELEM[x.el],gr=g.createLinearGradient(0,-sz*.8,0,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(.42,C[0]);gr.addColorStop(1,C[1]);
      g.lineWidth=sz*.22+3;g.strokeStyle=OL;g.strokeText(x.text,0,0);if(age<.25){g.shadowColor=C[0];g.shadowBlur=24*(1-age/.25);}g.fillStyle=gr;g.fillText(x.text,0,0);g.shadowBlur=0;}
    else otext(g,x.text,0,0,x.color,sz*.2+2);
    g.fillStyle='rgba(255,255,255,.45)';g.save();g.beginPath();g.rect(-200,-sz,400,sz*.55);g.clip();g.fillText(x.text,0,0);g.restore();g.restore();}
  g.globalAlpha=1;drawEmotes(g);g.restore();
  drawAmbient(g);
  g.setTransform(1,0,0,1,0,0);
  if(S.flash>0){g.fillStyle='rgba('+S.flashCol+','+(S.flash*.55).toFixed(2)+')';g.fillRect(0,0,W,H);}
  drawKoFx(g);drawExtraScreen(g,t);
  g.drawImage(vcv,0,0);
  g.font=FONT(14,700);g.textAlign='left';otext(g,S.mapName,20+UIM.l,H-16-UIM.b,'#fff',4);
  if(S.rule!==RULES.meadow){g.font=FONT(13,600);otext(g,S.rule.text,20+UIM.l,H-36-UIM.b,'#fff7c4',3.5);}
  if(S.cfg.tut){g.textAlign='right';otext(g,'Tutorial',W-20-UIM.r,H-16-UIM.b,'#fff',4);}
  else if(S.cfg.chal){g.textAlign='right';otext(g,'Challenge · '+S.cfg.chal.name+' · turns left '+Math.max(0,S.cfg.chal.turns-S.chalN),W-20-UIM.r,H-16-UIM.b,'#fff',4);}
  else if(S.cfg.campaign!==undefined){g.textAlign='right';otext(g,'Campaign · stage '+(S.cfg.campaign+1)+' · '+STAGES[S.cfg.campaign].name,W-20-UIM.r,H-16-UIM.b,'#fff',4);}
  else if(S.m&&S.m.best>1){const m=S.m,me=S.cfg.online?NET.myTeam:0,tx='Round '+m.round+' · '+sideName(m,0)+' '+m.wins[0]+' – '+m.wins[1]+' '+sideName(m,1)+' · first to '+m.need+(S.cfg.mode==='ai'||S.cfg.online?' · '+Math.round(m.gold[me]+m.earned[me])+' gold':'');g.textAlign='right';otext(g,tx,W-20-UIM.r,H-16-UIM.b,'#fff',4);}

  /* wind badge */
  const w=S.wind,wx=W/2,wy=48+UIM.t,R=32;
  g.fillStyle='rgba(29,33,69,.25)';g.beginPath();g.arc(wx,wy+5,R+3,0,6.2832);g.fill();
  g.fillStyle=OL;g.beginPath();g.arc(wx,wy,R+3,0,6.2832);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(wx,wy,R,0,6.2832);g.fill();
  g.fillStyle='#bfeaff';g.beginPath();g.arc(wx,wy,R-5,0,6.2832);g.fill();
  g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(wx-7,wy-13,10,4.5,-.5,0,6.2832);g.fill();
  if(w.s>0){g.save();g.translate(wx,wy);g.rotate(w.a);const L=9+w.s*.6;g.beginPath();g.moveTo(-L,-3.2);g.lineTo(L-8,-3.2);g.lineTo(L-8,-8.5);g.lineTo(L+3,0);g.lineTo(L-8,8.5);g.lineTo(L-8,3.2);g.lineTo(-L,3.2);g.closePath();g.fillStyle='#ff6b4a';g.fill();g.strokeStyle=OL;g.lineWidth=2.4;g.lineJoin='round';g.stroke();g.restore();}
  else{g.beginPath();g.arc(wx,wy,5,0,6.2832);g.fillStyle='#ff6b4a';g.fill();g.strokeStyle=OL;g.lineWidth=2.4;g.stroke();}
  g.fillStyle=OL;rr(g,wx-45,wy+R+6,90,27,13.5);g.fill();g.fillStyle=w.s>=13?'#ffb03a':'#fff';rr(g,wx-42,wy+R+9,84,21,10.5);g.fill();
  g.font=FONT(15,800);g.textAlign='center';g.fillStyle=OL;g.fillText('WIND '+w.s,wx,wy+R+25);

  /* turn order */
  g.save();g.translate(UIM.l,UIM.t);drawTurnOrder(g,t);g.restore();

  /* timer */
  g.textAlign='right';
  if(S.state==='aim'&&!S.cfg.tut){const s=Math.ceil(S.timer),tx='0:'+(s<10?'0':'')+s;g.font=FONT(36,800);otext(g,tx,W-22-UIM.r,50+UIM.t,s<=5?'#ff5a4a':'#fff',7);}
  else if(S.state==='ai'){g.font=FONT(17,700);otext(g,S.cur.owner+(S.two?' ('+S.cur.name+')':'')+' is aiming…',W-22-UIM.r,40+UIM.t,'#fff',4.5);}

  if(S.banner){const b=S.banner,a=clamp(b.life*2.5,0,1),sc=1+clamp(b.life-1.3,0,.2)*2.2;g.save();g.globalAlpha=a;g.translate(W/2,176);g.scale(sc,sc);g.rotate(-.03);g.textAlign='center';g.font=FONT(50,800);
    g.lineJoin='round';g.lineWidth=14;g.strokeStyle=OL;g.strokeText(b.text,0,5);g.lineWidth=9;g.strokeText(b.text,0,0);g.fillStyle=b.color;g.fillText(b.text,0,0);g.restore();}
  drawSkill(g);drawWipe(g);drawCut(g);
}
