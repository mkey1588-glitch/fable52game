/* Arcfall · HUD, input, touch controls, menus, start-up. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- HUD ---------- */
const hc={};
const setTxt=(id,t)=>{if(hc[id]!==t){hc[id]=t;$(id).textContent=t;}};
const setCls=(id,c,on)=>{const k=id+'|'+c;if(hc[k]!==on){hc[k]=on;$(id).classList.toggle(c,on);}};
const setSty=(id,p,val)=>{const k=id+'#'+p;if(hc[k]!==val){hc[k]=val;if(p.startsWith('--'))$(id).style.setProperty(p,val);else $(id).style[p]=val;}};
const setDis=(id,d)=>{const k=id+'!';if(hc[k]!==d){hc[k]=d;$(id).disabled=d;}};
/* short damage summary for a shot button, e.g. "3×110" for a split or "110+190" for lightning */
function shotStat(s){
  if(s.self)return s.self==='fort'?'wall, heal 220':'invisible';
  if(s.heal)return '+'+s.heal+' heal';
  if(s.mound)return 'mound';
  if(s.swap)return 'swap '+s.dmg;
  if(s.bolt)return s.dmg+'+'+(s.bolt.n>1?s.bolt.n+'×':'')+s.bolt.dmg;
  if(s.echo)return s.dmg+'+'+(s.echo.n>1?s.echo.n+'×':'')+s.echo.dmg;
  if(s.tree&&!s.chill)return 'tree';
  if(s.refract)return s.dmg+'+'+s.refract+'×'+s.dmg;
  if(s.drops)return s.dmg+'+'+s.drops+'×'+s.drop.dmg;
  if(s.rain)return s.rain+'×'+(s.rainDmg||75);
  const n=s.fan||s.count||s.split||(s.bounceBoom?s.bounce+1:0);
  return (n?n+'×':'')+s.dmg+(s.traps?' +traps':'')+(s.air?' up to +90%':'');
}
function setIco(id,type,sp){
  const k=id+'@'+type;if(hc[k])return;for(const q in hc)if(q.startsWith(id+'@'))delete hc[q];hc[k]=1;
  const e=$(id);e.textContent='';const ps=PSPR[type];
  if(ps&&!sp.self){const im=document.createElement('img');im.src='sprites/'+ps[0]+'.webp?v='+SPRV;im.alt='';e.appendChild(im);}
  else{const d=document.createElement('i');d.style.setProperty('--dot',ELEM[type][0]);e.appendChild(d);}
}
function updateHUD(){
  if(!S)return;
  const v=S.cur,T=VEH[v.type],act=S.state==='aim'&&!v.isAI&&isLocal(v);
  for(let i=0;i<3;i++){const sp=T.shots[i];setTxt('s'+i+'t',sp.name);setCls('s'+i,'on',v.shot===i&&!v.tele&&!v.bridge);setTxt('s'+i+'d',shotStat(sp)+' · +'+sp.delay);setIco('s'+i+'i',v.type,sp);
    const tip=sp.name+': '+shotStat(sp)+', +'+sp.delay+' delay. '+sp.desc;if(hc['s'+i+'title']!==tip){hc['s'+i+'title']=tip;$('s'+i).title=tip;}}
  setDis('s2',v.ss<SSMAX);setCls('s2','ready',v.ss>=SSMAX);setSty('s2i','--chg',(100*Math.min(v.ss,SSMAX)/SSMAX).toFixed(0)+'%');
  setTxt('s2p',v.ss>=SSMAX?'ready':v.ss+'/'+SSMAX);
  setTxt('sdesc',v.bridge?'Bridge: builds a plank bridge where this shot lands. No damage.':v.tele?'Teleport: you move to where this shot lands. No damage.':T.shots[v.shot].desc+(v.dual?' Fired twice.':''));
  setTxt('iDualN','×'+v.items.dual);setTxt('iTeleN','×'+v.items.tele);setTxt('iRepN','×'+v.items.repair);
  for(const q of[['iShield','shield'],['iBridge','bridge'],['iDecoy','decoy'],['iWind','wind'],['iOd','od'],['iBeacon','beacon'],['iLock','lock']]){const c=v.items[q[1]]||0;setTxt(q[0]+'N','×'+c);setSty(q[0],'display',c>0?'':'none');}
  setCls('iBridge','on',!!v.bridge);setCls('iOd','on',!!v.od);setCls('iBeacon','on',!!v.beacon);
  setCls('iDual','on',v.dual);setCls('iTele','on',v.tele);
  setDis('iDual',v.items.dual<=0||v.shot===2);setDis('iTele',v.items.tele<=0);setDis('iRep',v.items.repair<=0||v.hp>=v.maxhp);
  setTxt('angv',Math.round(v.angle)+'°');setTxt('pwv',String(Math.round(v.power)));
  setSty('pfill','width',v.power.toFixed(1)+'%');
  setSty('plast','display',v.lastPower===null?'none':'block');
  if(v.lastPower!==null)setSty('plast','left',v.lastPower+'%');
  setSty('mfill','width',(v.moveLeft/v.moveMax*100).toFixed(0)+'%');
  setCls('hud','locked',!act);setCls('emoBar','hidden',!S.cfg.online);
  updateTouch(v,act);
  setTxt('who',S.over?'':v.owner+' · '+T.name+' · '+Math.round(v.hp)+' HP');
}

/* ---------- input ---------- */
function press(k){
  if(netGuestInput('press',[k]))return;
  const held=NET.remote!==false?heldOf(NET.remote):heldL,heldAt=NET.remote!==false?NET.heldAtBy[NET.remote]:heldAtL;
  if(k==='fire'&&S&&S.state==='flight'&&!held[k])flightAction(null,NET.remote!==false?NET.remote:NET.me);
  if(held[k])return;held[k]=true;heldAt[k]=performance.now();
  if((k==='up'||k==='down')&&canAct()){const v=S.cur;v.angle=clamp(Math.round(v.angle)+(k==='up'?1:-1),0,90);}
}
function release(k){if(netGuestInput('release',[k]))return;(NET.remote!==false?heldOf(NET.remote):held)[k]=false;}
function pickShot(i){if(!canAct())return;if(netGuestInput('pickShot',[i]))return;const v=S.cur;if(i===2&&v.ss<SSMAX)return;v.shot=i;v.tele=false;v.bridge=false;if(i===2)v.dual=false;}
function toggleItem(n){
  if(!canAct())return;if(netGuestInput('toggleItem',[n]))return;const v=S.cur;
  if(n==='dual'){if(v.items.dual>0&&v.shot!==2){v.dual=!v.dual;v.tele=false;v.bridge=false;}}
  else if(n==='tele'){if(v.items.tele>0){v.tele=!v.tele;v.dual=false;v.bridge=false;v.beacon=false;}}
  else if(n==='bridge'){if(v.items.bridge>0){v.bridge=!v.bridge;v.dual=false;v.tele=false;v.beacon=false;}}
  else if(n==='beacon'){if(v.items.beacon>0){v.beacon=!v.beacon;v.dual=false;v.tele=false;v.bridge=false;}}
  else if(n==='od'){if(v.items.od>0)v.od=!v.od;}
  else if(n==='lock')useLock(v);
  else if(n==='shield')useShield(v);else if(n==='decoy')useDecoy(v);else if(n==='wind')useWind(v);
  else if(n==='repair'){if(v.items.repair>0&&v.hp<v.maxhp)useRepair(v);}
}
let drag=null;
function cvPos(e){
  const r=cv.getBoundingClientRect(),sx=(e.clientX-r.left)*W/r.width,sy=(e.clientY-r.top)*H/r.height,z=S.cam.z,cx=clamp(S.cam.x,W/(2*z),W-W/(2*z)),cy=clamp(S.cam.y,H/(2*z),H-H/(2*z));
  return {x:(sx-W/2)/z+cx,y:(sy-H/2)/z+cy};
}
function aimAt(p){
  const v=S.cur,pv=pivotOf(v),dx=p.x-pv.x,dy=p.y-pv.y,d=Math.hypot(dx,dy);
  if(d<26){v.power=0;}
  else{v.facing=dx>=0?1:-1;v.angle=clamp(Math.round(Math.atan2(-dy,Math.abs(dx))*180/Math.PI),0,90);v.power=clamp((d-26)/3.1,0,100);}
  netGuestInput('aim',[v.angle,v.power,v.facing]);
}
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return; /* touch players use the on-screen controls; a stray tap must never aim or fire */
  if(S&&S.state==='flight'){if(!netGuestInput('press',['fire']))flightAction(null,NET.me);else netGuestInput('release',['fire']);return;}if(!canAct())return;initAudio();drag={moved:false};try{cv.setPointerCapture(e.pointerId);}catch(_){ }aimAt(cvPos(e));e.preventDefault();});
cv.addEventListener('pointermove',e=>{if(!drag)return;if(!canAct()){drag=null;return;}aimAt(cvPos(e));drag.moved=true;});
for(const ev of['pointerup','pointercancel'])cv.addEventListener(ev,e=>{if(!drag)return;const ok=ev==='pointerup'&&drag.moved&&canAct()&&S.cur.power>=8;drag=null;if(ok){if(!netGuestInput('fire',[]))fire(S.cur);}else if(S&&S.cur&&S.state==='aim')S.cur.power=0;});
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'fire'};
window.addEventListener('keydown',e=>{
  if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return; /* typing in chat or a name field */
  if(!S||S.over||document.querySelector('.overlay:not(.hidden)'))return;
  const k=KEYS[e.code];
  if(k){e.preventDefault();if(!e.repeat)press(k);return;}
  if(e.repeat)return;
  if(e.code==='Digit1')pickShot(0);else if(e.code==='Digit2')pickShot(1);else if(e.code==='Digit3')pickShot(2);
  else if(e.code==='KeyQ')toggleItem('dual');else if(e.code==='KeyE')toggleItem('tele');else if(e.code==='KeyR')toggleItem('repair');else if(e.code==='KeyT')toggleItem('shield');else if(e.code==='KeyG')toggleItem('bridge');else if(e.code==='KeyV')toggleItem('decoy');else if(e.code==='KeyO')toggleItem('od');else if(e.code==='KeyB')toggleItem('beacon');else if(e.code==='KeyL')toggleItem('lock');else if(e.code==='KeyF')toggleItem('wind');
});
window.addEventListener('keyup',e=>{const k=KEYS[e.code];if(k)release(k);});
window.addEventListener('blur',()=>{for(const k in held){if(held[k]||NET.on)release(k);held[k]=false;}});
[['bL','left'],['bR','right'],['bU','up'],['bD','down'],['bF','fire']].forEach(([id,k])=>{
  const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){ }press(k);});
  for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>release(k));
  el.addEventListener('contextmenu',e=>e.preventDefault());
});
[0,1,2].forEach(i=>$('s'+i).addEventListener('click',()=>pickShot(i)));
$('iDual').addEventListener('click',()=>toggleItem('dual'));
$('iTele').addEventListener('click',()=>toggleItem('tele'));
$('iRep').addEventListener('click',()=>toggleItem('repair'));
$('iShield').addEventListener('click',()=>toggleItem('shield'));$('iBridge').addEventListener('click',()=>toggleItem('bridge'));$('iDecoy').addEventListener('click',()=>toggleItem('decoy'));$('iWind').addEventListener('click',()=>toggleItem('wind'));
$('iOd').addEventListener('click',()=>toggleItem('od'));$('iBeacon').addEventListener('click',()=>toggleItem('beacon'));$('iLock').addEventListener('click',()=>toggleItem('lock'));
$('btnSound').addEventListener('click',()=>{initAudio();muted=!muted;$('btnSound').textContent=muted?'Sound off':'Sound on';});
for(const id of['btnGfx','tGfxB']){const b=$(id);if(b)b.addEventListener('click',cycleGfx);}
$('btnMusic').addEventListener('click',()=>{initAudio();musicOn=!musicOn;$('btnMusic').textContent=musicOn?'Music on':'Music off';});
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('button')){initAudio();sfx.click();}});


/* ---------- touch controls ---------- */
/* Phones on their side: a left-thumb joystick (walk, coarse angle), a right-thumb slide zone (1 degree per step),
   shot buttons and a big fire button (hold to charge, release to fire, slide off to cancel). Everything goes through
   press / release / pickShot / toggleItem, so it works the same online. */
const COARSE=matchMedia('(pointer:coarse)');
const isTouch=()=>COARSE.matches||(navigator.maxTouchPoints>0&&!matchMedia('(hover:hover)').matches);
function setTouchMode(){document.body.classList.toggle('touch',isTouch());}
setTouchMode();try{COARSE.addEventListener('change',setTouchMode);}catch(e){}
const buzz=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms);}catch(e){}};
/* drop a charge without firing (the fire button released off the button) */
function cancelCharge(){
  if(netGuestInput('cancel',[]))return;
  const v=S&&S.cur;if(v&&S.charging&&(NET.remote!==false?v.pid===NET.remote:isLocal(v)))v.power=0;
}
const stick={id:null,cx:0,cy:0,keys:{left:false,right:false,up:false,down:false}};
function stickKey(k,on){if(stick.keys[k]===on)return;stick.keys[k]=on;if(on)press(k);else release(k);}
function stickMove(x,y){
  const r=48;let dx=x-stick.cx,dy=y-stick.cy;const d=Math.hypot(dx,dy);if(d>r){dx*=r/d;dy*=r/d;}
  const jx=dx/r,jy=dy/r;$('tKnob').style.transform='translate('+dx.toFixed(0)+'px,'+dy.toFixed(0)+'px)';
  stickKey('left',jx<-.35);stickKey('right',jx>.35);
  const vert=Math.abs(jx)<.55;stickKey('up',vert&&jy<-.6);stickKey('down',vert&&jy>.6);
}
function stickEnd(){stick.id=null;$('tKnob').style.transition='';$('tKnob').style.transform='';for(const k in stick.keys)stickKey(k,false);}
$('tStick').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();const r=$('tStick').getBoundingClientRect();stick.id=e.pointerId;stick.cx=r.left+r.width/2;stick.cy=r.top+r.height/2;
  try{$('tStick').setPointerCapture(e.pointerId);}catch(_){}$('tKnob').style.transition='none';stickMove(e.clientX,e.clientY);});
$('tStick').addEventListener('pointermove',e=>{if(e.pointerId===stick.id)stickMove(e.clientX,e.clientY);});
for(const ev of['pointerup','pointercancel','lostpointercapture'])$('tStick').addEventListener(ev,e=>{if(e.pointerId===stick.id)stickEnd();});
/* angle slide zone: every 7 px of vertical slide is one degree */
const slide={id:null,y:0},STEP=7;
$('tAim').addEventListener('pointerdown',e=>{e.preventDefault();slide.id=e.pointerId;slide.y=e.clientY;$('tAim').classList.add('on');try{$('tAim').setPointerCapture(e.pointerId);}catch(_){}});
$('tAim').addEventListener('pointermove',e=>{if(e.pointerId!==slide.id)return;
  let d=slide.y-e.clientY;while(Math.abs(d)>=STEP){const k=d>0?'up':'down';press(k);release(k);slide.y-=d>0?STEP:-STEP;d=slide.y-e.clientY;}});
for(const ev of['pointerup','pointercancel','lostpointercapture'])$('tAim').addEventListener(ev,e=>{if(e.pointerId===slide.id){slide.id=null;$('tAim').classList.remove('on');}});
/* fire: hold to charge, release to fire; releasing more than 30 px off the button cancels */
const tf={id:null,out:false};
$('tFire').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();tf.id=e.pointerId;tf.out=false;try{$('tFire').setPointerCapture(e.pointerId);}catch(_){}
  $('tFire').classList.add('held');press('fire');buzz(12);});
$('tFire').addEventListener('pointermove',e=>{if(e.pointerId!==tf.id)return;const r=$('tFire').getBoundingClientRect(),m=30;
  tf.out=e.clientX<r.left-m||e.clientX>r.right+m||e.clientY<r.top-m||e.clientY>r.bottom+m;$('tFire').classList.toggle('cancel',tf.out);});
function fireEnd(cancel){if(tf.id===null)return;tf.id=null;$('tFire').classList.remove('held','cancel');if(cancel)cancelCharge();release('fire');buzz(cancel?6:28);}
$('tFire').addEventListener('pointerup',e=>{if(e.pointerId===tf.id)fireEnd(tf.out);});
$('tFire').addEventListener('pointercancel',e=>{if(e.pointerId===tf.id)fireEnd(true);});
[0,1,2].forEach(i=>$('tS'+i).addEventListener('click',()=>{pickShot(i);buzz(6);}));
/* one menu button: items, chat (online), sound, full screen, home */
const tMenu=open=>{const on=open===undefined?$('tMenu').classList.contains('hidden'):open;$('tMenu').classList.toggle('hidden',!on);$('tMenuB').classList.toggle('on',on);};
$('tMenuB').addEventListener('click',()=>tMenu());
$('tSoundB').addEventListener('click',()=>{$('btnSound').click();$('tSoundB').textContent=$('btnSound').textContent;});
$('tHomeB').addEventListener('click',()=>{tMenu(false);$('btnMenu').click();});
$('tFullB').addEventListener('click',()=>{tMenu(false);goFull(false);});
$('tTipOk').addEventListener('click',()=>{$('tTip').classList.add('hidden');PF.tipFull=1;savePF();});
[['dual','Dual'],['tele','Teleport'],['repair','Repair'],['shield','Shield'],['bridge','Bridge'],['decoy','Decoy'],['wind','Wind vane'],['od','Overdrive'],['beacon','Beacon'],['lock','Wind lock']].forEach(([k,n])=>{
  const b=document.createElement('button');b.className='btn';b.type='button';b.id='tI_'+k;b.dataset.n=n;b.addEventListener('click',()=>{toggleItem(k);tMenu(false);});b.textContent=n;$('tItemsBar').appendChild(b);});
EMOTES.forEach((t,k)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=t;b.addEventListener('click',()=>{sendEmote(k);tMenu(false);});$('tChat').appendChild(b);});
let tHtml=['','',''];
function updateTouch(v,act){
  if(!document.body.classList.contains('touch'))return;
  for(let i=0;i<3;i++){const b=$('tS'+i),nm=VEH[v.type].shots[i].name,h=$('s'+i+'i').innerHTML+'|'+nm;
    if(h!==tHtml[i]){tHtml[i]=h;b.textContent='';const ic=el('span','ico');ic.innerHTML=$('s'+i+'i').innerHTML;b.appendChild(ic);b.appendChild(el('em','tnum',String(i+1)));b.appendChild(el('i','tname',nm));b.setAttribute('aria-label',nm);}
    b.classList.toggle('on',v.shot===i&&!v.tele&&!v.bridge);b.disabled=!act||(i===2&&v.ss<SSMAX);if(i===2)b.classList.toggle('ready',v.ss>=SSMAX);}
  $('tAng').textContent=Math.round(v.angle)+'°';$('tPow').textContent=String(Math.round(v.power));$('tPowF').style.width=v.power.toFixed(1)+'%';
  $('tPowL').style.display=v.lastPower===null||v.lastPower===undefined?'none':'block';if(v.lastPower!=null)$('tPowL').style.left=v.lastPower+'%';
  $('tFire').style.setProperty('--p',v.power.toFixed(0)+'%');
  const steer=S.state==='flight'&&S.proj.some(p=>p.owner&&isLocal(p.owner)&&p.mode==='fly'&&((p.spec.dive&&!p.dived)||(p.spec.drops&&(p.dropped||0)<p.spec.drops)));
  $('tFireT').textContent=steer?'DROP':'FIRE';$('tFire').disabled=!(act||steer);$('tui').classList.toggle('idle',!(act||steer||S.charging&&isLocal(v)));
  $('tChat').classList.toggle('hidden',!S.cfg.online);
  for(const k of['dual','tele','repair','shield','bridge','decoy','wind','od','beacon','lock']){const b=$('tI_'+k),n=v.items[k]||0;b.textContent=b.dataset.n+' ×'+n;b.disabled=!act||n<=0;b.classList.toggle('on',(k==='dual'&&v.dual)||(k==='tele'&&v.tele)||(k==='bridge'&&v.bridge));b.classList.toggle('hidden',n<=0);}
  $('tFullB').classList.toggle('hidden',isFull());
  /* if the fighter taking its turn sits under a cluster of controls, that cluster turns see-through */
  const r=cv.getBoundingClientRect(),c=S.cam,z=c.z,ccx=clamp(c.x,W/(2*z),W-W/(2*z)),ccy=clamp(c.y,H/(2*z),H-H/(2*z));
  const sx=r.left+((v.x-ccx)*z+W/2)*r.width/W,sy=r.top+((v.y-30-ccy)*z+H/2)*r.height/H;
  $('tui').classList.toggle('peekR',sx>innerWidth-240&&sy>innerHeight-280);$('tui').classList.toggle('peekL',sx<170&&sy>innerHeight-180);
}
/* full screen: Android and iPad can go full screen (and lock landscape); iPhone Safari cannot, so explain Add to Home Screen once */
const canFull=()=>{const d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen);};
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function goFull(auto){
  if(!isTouch()||isFull())return;
  if(canFull()){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;
    try{const lock=()=>{try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}catch(e){}};const p=f.call(d);if(p&&p.then)p.then(lock).catch(()=>{});else lock();}catch(e){}}
  else if(!auto||!PF.tipFull)$('tTip').classList.remove('hidden');
}
for(const id of['onReady','nextRound','again','goTut'])$(id).addEventListener('click',()=>goFull(true));
/* ---------- menu ---------- */
const menu={rule:'classic',mode:'ai',diff:1,size:1,best:3,types:['bulwark','volt'],types2:[['bulwark','zephyr'],['delver','volt']],map:'random',theme:'random',weather:'on'};
function seg(id,key,cb){
  $(id).querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    $(id).querySelectorAll('button').forEach(o=>o.classList.toggle('on',o===b));
    menu[key]=(key==='diff'||key==='size'||key==='best')?Number(b.dataset.v):b.dataset.v;if(cb)cb();
  }));
}
/* rough expected damage of a shot (used for the picker's firepower bar) */
function shotTotal(s){
  if(s.self||s.heal||s.mound)return 0;
  /* extra pellets, drops and spines rarely all connect, so they count for about half */
  const n=s.fan||s.count||s.split||(s.bounceBoom?s.bounce+1:1);
  return s.dmg*(1+(n-1)*.5)+(s.bolt?s.bolt.dmg*s.bolt.n:0)+(s.drops?s.drops*s.drop.dmg*.5:0)+(s.rain?s.rain*(s.rainDmg||75)*.4:0)+(s.air?s.dmg*.45:0);
}
/* three bars, each scaled between the weakest and strongest fighter so differences are visible */
const STATDEF=[['Health','#5fe0a0',T=>T.hp],['Speed','#3db4ff',T=>T.move],['Firepower','#ff6b4a',T=>Math.max(shotTotal(T.shots[0]),shotTotal(T.shots[1]))/((T.shots[0].delay+T.shots[1].delay)/2)]];
function statBars(type){
  const box=document.createElement('div');box.className='fstats';
  for(const [name,c,f] of STATDEF){
    const all=Object.values(VEH).map(f),lo=Math.min(...all),hi=Math.max(...all),v=f(VEH[type]);
    const lab=document.createElement('span');lab.textContent=name;const bar=document.createElement('i');
    bar.style.setProperty('--c',c);bar.style.setProperty('--v',(22+78*(hi>lo?(v-lo)/(hi-lo):1)).toFixed(0)+'%');
    box.appendChild(lab);box.appendChild(bar);}
  return box;
}
function buildPicks(){
  for(let p=0;p<2;p++){
    const box=$('pick'+p),sel=menu.size===2?menu.types2[p]:[menu.types[p]];box.textContent='';
    Object.keys(VEH).forEach(type=>{
      const T=VEH[type],b=document.createElement('button');
      b.type='button';b.className='card'+(sel.includes(type)?' on':'');b.style.setProperty('--pc',TEAM[p]);b.title=T.desc;
      const c=mk(180,150);const g=c.getContext('2d');g.translate(90,142);g.scale(1.75,1.75);drawVehicle(g,{type,team:p,angle:32,tilt:0,facing:p===0?1:-1,t:0,roll:0,recoil:0});
      const n=document.createElement('b');n.textContent=T.name;
      b.appendChild(c);b.appendChild(n);
      b.addEventListener('click',()=>{if(menu.size===2){const a=menu.types2[p];if(!a.includes(type)){a.push(type);if(a.length>2)a.shift();}}else menu.types[p]=type;buildPicks();});
      box.appendChild(b);
    });
    const d=$('pdesc'+p);d.textContent='';
    sel.forEach(type=>{const T=VEH[type],l=document.createElement('div'),n=document.createElement('b');n.textContent=T.name+' ';l.appendChild(n);l.appendChild(document.createTextNode(T.desc+' '+T.hp+' HP.'));d.appendChild(l);d.appendChild(statBars(type));});
  }
}
function syncMenu(){
  $('setDesc').textContent=menu.theme==='random'?'Each setting has its own ground rule. Random picks one every round.':RULES[menu.theme].text;
  $('rowDiff').style.display=menu.mode==='ai'?'':'none';
  const two=menu.size===2?' · pick two':'';
  $('p1lbl').textContent=(menu.mode==='ai'?'You':'Player 1')+two;
  $('p2lbl').textContent=(menu.mode==='ai'?'Computer':'Player 2')+two;
  const r=menu.rule||'classic',rd=$('ruleDesc');
  if(rd)rd.textContent={classic:'Knock out every enemy fighter.',koth:'Score a point each time one of your fighters ends its turn on the hill. First to 6 wins, or knock everyone out.',raid:'You and two computer allies against one giant Titan, picked on the right. It fires twice and enrages every third turn.',brawl:'Every fighter for itself: you against three random computer fighters.'}[r];
  if(r==='raid'){$('p1lbl').textContent='You (allies are random)';$('p2lbl').textContent='Titan';}
  if(r==='brawl'){$('p1lbl').textContent='You';$('p2lbl').textContent='(rivals are random)';}
  $('rowDiff').style.display=menu.mode==='ai'||r==='raid'||r==='brawl'?'':'none';
}
/* the match settings from the quick-match menu, including the special rules */
function menuCfg(){
  const r=menu.rule||'classic',base={mode:menu.mode,diff:menu.diff,best:menu.best,map:menu.map,theme:menu.theme,weather:menu.weather,rule:r};
  const me=menu.size===2?menu.types2[0][0]:menu.types[0],foe=menu.size===2?menu.types2[1][0]:menu.types[1],pool=n=>Object.keys(VEH).filter(t=>t!==me).sort(()=>Math.random()-.5).slice(0,n);
  if(r==='brawl'){const o=pool(3);return Object.assign(base,{mode:'ai',best:1,ffa:true,types:[[me]].concat(o.map(t=>[t])),ai:[false,true,true,true]});}
  if(r==='raid')return Object.assign(base,{mode:'ai',best:1,types:[[me].concat(pool(2)),[foe]],ai:[false,true],aiSeats:[[false,true,true],[true]],boss:true,bossHp:5,bossDmg:1.3});
  const c=Object.assign(base,{types:menu.size===2?menu.types2.map(a=>a.slice()):menu.types.map(t=>[t]),ai:[false,menu.mode==='ai']});if(r==='koth')c.koth=true;return c;
}
function startMatch(cfg){
  goFull(true);
  initAudio();if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}
  hideAll();
  newMatch(cfg);newGame(cfg);
}
seg('segMode','mode',syncMenu);seg('segSize','size',()=>{buildPicks();syncMenu();});seg('segDiff','diff');seg('segBest','best');seg('segMap','map');seg('segTheme','theme',syncMenu);seg('segWx','weather');
seg('segRule','rule',syncMenu);
$('start').addEventListener('click',()=>startMatch(menuCfg()));
$('again').addEventListener('click',()=>{if(NET.on&&lastCfg&&lastCfg.online){show('online');return;}startMatch(lastCfg);});
$('nextRound').addEventListener('click',()=>{if(M&&M.cfg.online){netReady();return;}$('shop').classList.add('hidden');newGame(M.cfg);});
$('toMenu').addEventListener('click',()=>{netLeave();show('home');});$('btnMenu').addEventListener('click',()=>{netLeave();show('home');});$('btnHelp').addEventListener('click',()=>show('help'));
$('overNext').addEventListener('click',()=>startMatch(stageCfg(lastCfg.campaign+1)));
$('goTut').addEventListener('click',startTutorial);
$('goOnline').addEventListener('click',()=>show('online'));{const b=$('goProf');if(b)b.addEventListener('click',()=>show('prof'));}$('onBack').addEventListener('click',()=>{netLeave();show('home');});
$('onCreate').addEventListener('click',()=>netCreate());{const b=$('onQuick');if(b)b.addEventListener('click',()=>netQuick());}$('onJoin').addEventListener('click',()=>netJoin());
$('onCode').addEventListener('keydown',e=>{if(e.key==='Enter')netJoin();});
const copyBtn=(id,txt,label)=>{try{navigator.clipboard.writeText(txt());$(id).textContent='Copied';setTimeout(()=>$(id).textContent=label,1200);}catch(e){}};
$('onCopy').addEventListener('click',()=>copyBtn('onCopy',()=>NET.code,'Copy code'));
$('onInvite').addEventListener('click',()=>copyBtn('onInvite',inviteLink,'Copy invite link'));
$('onName').addEventListener('change',()=>{PF.name=cleanName($('onName').value);savePF();myUpdate({name:PF.name});});
$('onSwitch').addEventListener('click',()=>{const me=playerBy(NET.me);if(me)myUpdate({team:1-me.team});});
$('onReady').addEventListener('click',()=>{const me=playerBy(NET.me);if(me)myUpdate({ready:!me.ready});});
$('onGo').addEventListener('click',netStartMatch);
document.querySelectorAll('#onBest button').forEach(b=>b.addEventListener('click',()=>{NET.best=+b.dataset.v;netLobby();}));
document.querySelectorAll('#onMap button').forEach(b=>b.addEventListener('click',()=>{NET.map=b.dataset.v;netLobby();}));
document.querySelectorAll('#onRule button').forEach(b=>b.addEventListener('click',()=>{NET.rule=b.dataset.v;netLobby();}));
EMOTES.forEach((t,k)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=t;b.addEventListener('click',()=>sendEmote(k));$('emoBtns').appendChild(b);});
$('coachNext').addEventListener('click',()=>{if(S&&S.tut)tutGo(S.tut.i+1);});$('coachSkip').addEventListener('click',()=>{$('coach').classList.add('hidden');if(S)S.tut=null;show('home');});
$('goQuick').addEventListener('click',()=>show('menu'));$('goCamp').addEventListener('click',()=>show('camp'));$('goChal').addEventListener('click',()=>show('chal'));$('goWard').addEventListener('click',()=>show('ward'));$('goHelp').addEventListener('click',()=>show('help'));
document.querySelectorAll('.back').forEach(b=>b.addEventListener('click',()=>show('home')));
/* size the battlefield so header + battlefield + HUD fit the window height and nothing needs scrolling.
   Only the battlefield shrinks (centred); the HUD keeps the full width so it stays two short rows.
   Phones in portrait keep the normal flow. */
/* landscape phone: the battlefield must fit the part of the screen you can actually see. With viewport-fit=cover the page
   runs under the camera cutout, and 100vw/100dvh can be larger than the visible area on some phones, so measure the
   visual viewport and the safe-area insets and size the 2:1 stage to fit inside them, centred */
let safeProbe=null;
function safeInsets(){
  if(!safeProbe){safeProbe=document.createElement('div');safeProbe.style.cssText='position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(safeProbe);}
  const c=getComputedStyle(safeProbe);return {t:parseFloat(c.paddingTop)||0,r:parseFloat(c.paddingRight)||0,b:parseFloat(c.paddingBottom)||0,l:parseFloat(c.paddingLeft)||0};
}
function fitPhone(){
  /* CSS makes the stage cover the whole screen (style.css, landscape phones); here we only work out which part of the
     2:1 canvas is visible and clear of the camera cutout, so the battle HUD (turn order, wind, timer, map name) stays on screen */
  const app=$('app'),stage=$('stage'),vv=window.visualViewport,vw=Math.min(innerWidth,vv?vv.width:innerWidth),vh=Math.min(innerHeight,vv?vv.height:innerHeight),I=safeInsets();
  stage.style.width='';stage.style.maxWidth='';app.style.padding='';app.style.height='';app.style.boxSizing='';
  let ang=null;try{ang=screen.orientation?screen.orientation.angle:(typeof window.orientation==='number'?(window.orientation+360)%360:null);}catch(e){}
  const camL=ang===90?Math.max(I.l,I.r):ang===270?0:I.l,camR=ang===270?Math.max(I.l,I.r):ang===90?0:I.r;
  const r=cv.getBoundingClientRect();if(!r.width)return;const k=r.width/W;
  UIM.l=Math.max(0,(camL-r.left)/k);UIM.r=Math.max(0,(r.right-vw+camR)/k);UIM.t=Math.max(0,(I.t-r.top)/k);UIM.b=Math.max(0,(r.bottom-vh+I.b)/k);
}
function unPhone(){for(const k in UIM)UIM[k]=0;}
function fitStage(){
  const app=$('app'),stage=$('stage'),hud=$('hud'),hdr=document.querySelector('header');
  if(innerHeight<=500&&innerWidth>innerHeight){fitPhone();return;}
  app.style.padding='';app.style.height='';app.style.boxSizing='';stage.style.width='';unPhone();
  if(innerWidth<=760&&innerHeight>innerWidth){stage.style.maxWidth='';return;}
  const cs=getComputedStyle(app),padY=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom),gap=parseFloat(cs.rowGap)||14;
  stage.style.maxWidth='';
  const frameX=stage.offsetWidth-cv.offsetWidth,frameY=stage.offsetHeight-cv.offsetHeight;
  const room=innerHeight-padY-hdr.offsetHeight-hud.offsetHeight-gap*2-frameY-16; /* 16: drop shadows under stage and HUD */
  const w=Math.floor(room*W/H)+frameX,full=stage.offsetWidth;
  /* on very short screens (a phone on its side) fitting would make the battlefield tiny, so keep it full width and let the page scroll */
  stage.style.maxWidth=w<full&&w>=full*.6?w+'px':'';
}
addEventListener('resize',fitStage);
/* iOS reports the new size late after rotating or entering full screen, so fit again once it has settled */
for(const ev of['orientationchange','fullscreenchange','webkitfullscreenchange'])addEventListener(ev,()=>{fitStage();setTimeout(fitStage,350);});
try{if(window.visualViewport)visualViewport.addEventListener('resize',fitStage);}catch(e){}
/* toolbars sliding in and out do not always fire resize: check the phone fit once a second (cheap) */
setInterval(()=>{if(innerHeight<=500&&innerWidth>innerHeight)fitPhone();},500);
/* the blurred backdrop behind the stage on phones: a tiny copy of the battlefield, refreshed a few times a second */
const amb=$('amb'),ambx=amb&&amb.getContext?amb.getContext('2d'):null;let ambT=0;
function ambFrame(dt){
  if(!ambx||GQ===0||(ambT-=dt)>0)return;ambT=.2;
  if(!(innerHeight<=500&&innerWidth>innerHeight)||innerWidth-cv.offsetWidth<4&&innerHeight-cv.offsetHeight<4)return;
  try{ambx.drawImage(cv,0,0,amb.width,amb.height);}catch(e){}
}
/* the HUD's height can change mid-match (items picked up); the battlefield follows */
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>fitStage()).observe($('hud'));
loadPF();if(!PF.lang){let zhd=false;try{zhd=/^zh/i.test(navigator.language||'');}catch(e){}PF.lang=zhd?'zh':'en';}refreshHome();syncGfx();applyLang();
{const p=$('profTel');if(p)p.addEventListener('click',()=>{PF.tel=PF.tel===false;savePF();syncTel();});syncTel();}
{const b=$('btnLang');if(b)b.addEventListener('click',toggleLang);const t=$('tLangB');if(t)t.addEventListener('click',toggleLang);}
setTimeout(achNow,1500); /* achievements already earned before they existed are paid on the next visit */
buildVignette();buildPicks();syncMenu();loadSprites();
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});}catch(e){}
fitStage();if(document.fonts&&document.fonts.ready&&typeof document.fonts.ready.then==='function')document.fonts.ready.then(fitStage);

/* a quiet computer-vs-computer match plays behind the menu so the page is never an empty frame */
newGame({mode:'ai',diff:1,types:['zephyr','delver'],ai:[true,true],demo:true});
/* an invite link (?room=CODE) joins that room straight away */
try{const rc=new URLSearchParams(location.search).get('room');if(rc&&/^[A-Za-z0-9]{5}$/.test(rc)){show('online');$('onCode').value=rc.toUpperCase();netJoin(rc);}}catch(e){}

let last=performance.now();
function frame(now){
  const raw=(now-last)/1000,dt=Math.min(.033,raw);last=now;gqTick(raw);
  update(dt);netTick(dt);draw();ambFrame(dt);updateHUD();wardFrame(now/1000);overFrame(now/1000,dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__arcfall={L,toggleLang,stageCfg,CHALS,refract,plantTree,shiftRegion,addSnow,menuCfg,seaY,gooCount:()=>S.goo.length,THEMES,SHAPES,shotExtras,buildMound,buildWall,selfCast,flightAction,aiPlan,simulate,useDecoy,useShield,buildSlab,dropCrate,spawnWeather,weatherTurn,explode,fire,newGame,update,draw,updateHUD,state:()=>S,tutGo,ECON,SHOP,seeded,worldHash,netSnap,netApply,NET,sendEmote,emotes:()=>EMO,newMatch,aiBuy,match:()=>M,VEH,profile:()=>PF,STAGES,ensureDay,claimMiss,claimBonus,renderProf,hostAddBot,netStartMatch,GQ:()=>GQ,gqTick};
