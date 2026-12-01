import {rand,angDiff,segSeg,V} from './util.js';
import {Snd} from './audio.js';
import {FX} from './fx.js';
import {Ragdoll} from './ragdoll.js';
import {PARRY_WINDOW} from './moves.js';
import {sweepArenaPillar} from './arena.js';

/* combat resolution. `game` supplies stats, callouts, the vignette and endRound(). */
let game,activeFoe=null,activeSerial=-1,pinged=false,lastTipStage=0;
export function initCombat(g){game=g;}
export const parryWindow=D=>PARRY_WINDOW*(D?.mods?.parryMul||1);
const dist2XZ=(u,v)=>{const dx=u.x-v.x,dz=u.z-v.z;return dx*dx+dz*dz;};

const _hp=V(),_hq=V(),_dir=V(),_a=V(),_b=V();
const isBlunt=(A,atk)=>atk.blunt??A.weapon.blunt; // a shield blow is blunt whatever the weapon
const inFront=(D,A)=>Math.abs(angDiff(D.yaw,Math.atan2(A.pos.x-D.pos.x,A.pos.z-D.pos.z)))<1.4;
const side=f=>f.isPlayer?0:1;

function kill(D,A,dir,atk){
  D.hp=0;D.state='dead';D.blocking=false;D.iframes=false;D.atk=null;
  D.ragdoll=new Ragdoll(D,dir,(atk.kind==='heavy'?6.5:4.2)*(isBlunt(A,atk)?1.15:1));
  FX.stop(.2);FX.slow(1.5,.22);FX.shake(.8);FX.kick(7);
  game.endRound(A);
}
function resolveHit(A,D,pt,atk){
  A.swingHit=A.swingContact=true;
  const open=D.state==='parried'||D.state==='broken',heavy=atk.kind==='heavy',blunt=isBlunt(A,atk);
  const dmg=atk.dmg*(open?A.stats.riposte:1)*(inFront(D,A)?1:1.15);
  D.hp-=dmg;D.ghostT=.5;D.regenDelay=Math.max(D.regenDelay,.5*(D.mods?.regenDelayMul||1));D.practRecover=1.6;
  const si=side(A);game.stats.hits[si]++;game.stats.dmg[si]+=Math.min(dmg,D.hp+dmg);
  if(open&&A.mods?.riposteLeech){A.hp=Math.min(A.maxHp,A.hp+dmg*A.mods.riposteLeech);FX.sparks(A.pos,10,3.5,[3,.5,.4]);}
  _dir.subVectors(D.pos,A.pos).setY(0).normalize();
  if(blunt){ // a mace crumples rather than cuts: fewer, duller sparks and a bigger jolt
    FX.sparks(pt,heavy?14:8,heavy?5:3.5,[2.2,1.1,.35],_dir);FX.sparks(pt,heavy?16:8,2.6,[1.4,.05,.03],_dir,.7);
    FX.burst(pt,heavy?18:9);FX.stop(heavy?.16:.09);FX.shake(heavy?.75:.42);FX.kick(heavy?5:1.5);FX.dust(D.pos,2);
  }else{
    FX.sparks(pt,heavy?26:14,heavy?7:5,[3,1.4,.4],_dir);FX.sparks(pt,heavy?22:10,3.5,[1.6,.05,.03],_dir,.8);
    FX.burst(pt,heavy?26:12);FX.stop(heavy?.13:.07);FX.shake(heavy?.6:.32);if(heavy)FX.kick(4);
  }
  Snd.hit(heavy,blunt);if(D.isPlayer)game.vig=Math.min(1,game.vig+(heavy?.9:.5));
  if(open)game.callout('Riposte');
  A.emit('gotHit');D.emit('landed');
  if(game.isPractice&&D.hp<=1){D.hp=1;game.callout('Lethal blow');}
  else if(D.hp<=0){kill(D,A,_dir.clone(),atk);return;}
  D.flPv-=heavy?7:4;D.flRv+=rand(-4,4);
  const poise=(D.atk?.poise||0)*(D.mods?.poiseMul||1);
  const poised=D.state==='attack'&&D.atk.kind==='heavy'&&D.st>poise&&!heavy;
  if(!poised){D.stun('hit',atk.stun+(open?.05:0));D.vel.copy(_dir).multiplyScalar(atk.kb);}
}
function resolveBlock(A,D,pt,atk){
  A.swingHit=A.swingContact=true;const heavy=atk.kind==='heavy',si=side(D),blunt=isBlunt(A,atk);
  _dir.subVectors(D.pos,A.pos).setY(0).normalize();
  const pw=parryWindow(D);
  if(D.parryOK&&D.blockT<=pw){ // parry
    D.parryOK=false;D.stam=Math.min(D.maxSt,D.stam+20+(D.mods?.parryStam||0));D.regenDelay=0;game.stats.parries[si]++;
    A.stun('parried',heavy?1.1:.95);A.vel.copy(_dir).multiplyScalar(-3);A.flPv-=6;
    D.setClip([{t:.07,p:D.poseOf('parryPunch'),e:2},{t:.3,p:D.poseOf('block'),e:1}]);D.stance='block';
    FX.sparks(pt,46,9,[3,2.4,1.2]);FX.burst(pt,40);FX.stop(.15);FX.slow(.35,.3);FX.shake(.5);FX.kick(3);
    Snd.parry();game.callout('Parry');
    if(D.isPlayer)game.onPlayerParry?.(D.blockT,pw);
    return;
  }
  if(D.isPlayer)game.onPlayerBlock?.(D.parryOK?D.blockT:-1,pw);
  game.stats.blocks[si]++;
  D.stam-=atk.bs*(heavy?(A.mods?.heavyGuardMul||1):1)*D.stats.guard;D.regenDelay=.95*(D.mods?.regenDelayMul||1);
  D.vel.addScaledVector(_dir,atk.kb*.55);D.flPv-=heavy?4:(blunt?3:1.5);
  if(!D.mods?.noChip){
    const chip=(atk.chip||0)+(heavy?(A.mods?.heavyChip||0):0);
    if(chip>0){const c=Math.min(chip,D.hp-1);if(c>0){D.hp-=c;D.ghostT=.5;game.stats.dmg[side(A)]+=c;}}
  }
  A.chainLock=true;A.emit('landed');D.emit('myBlocked');
  FX.sparks(pt,heavy?26:12,heavy?7:5,[3,1.7,.55],_dir.multiplyScalar(-1));FX.burst(pt,heavy?20:9);
  if(D.stam<=0){
    D.stam=0;D.regenDelay=1.7*(D.mods?.regenDelayMul||1);D.stun('broken',1.15);FX.stop(.12);FX.shake(.55);Snd.guard();game.callout('Guard broken');
    if(A.mods?.breakHeal){A.hp=Math.min(A.maxHp,A.hp+A.mods.breakHeal);FX.sparks(A.pos,14,4,[3,.5,.4]);}
  }else if(blunt){FX.stop(heavy?.1:.06);FX.shake(heavy?.5:.28);Snd.thunk(heavy?1.2:.85);}
  else{FX.stop(heavy?.08:.04);FX.shake(heavy?.4:.18);Snd.clang(heavy?1.2:.8);}
}
function clash(A,D,pt){
  A.swingHit=D.swingHit=A.swingContact=D.swingContact=true;
  _dir.subVectors(D.pos,A.pos).setY(0).normalize();
  A.stun('clash',.4);D.stun('clash',.4);A.vel.copy(_dir).multiplyScalar(-3.2);D.vel.copy(_dir).multiplyScalar(3.2);
  FX.sparks(pt,40,8,[3,2.2,1]);FX.burst(pt,34);FX.stop(.11);FX.shake(.45);Snd.clang(1.3);game.callout('Clash');
}
export function hazardHit(D,dmg,dir,calloutText=null,burst=false){
  if(!D||D.state==='dead')return;
  const d=dmg*(D.mods?.fireResist??1);
  D.hp-=d;D.ghostT=.45;D.practRecover=1.6;
  if(!game.isPractice)game.stats.dmg[D.isPlayer?1:0]+=Math.min(d,D.hp+d);
  if(D.isPlayer&&burst)game.vig=Math.min(1,game.vig+.55);
  if(calloutText)game.callout(calloutText);
  if(game.isPractice&&D.hp<=1){D.hp=1;if(burst)game.callout('Lethal hazard');}
  else if(D.hp<=0){kill(D,D.other,dir.clone(),{kind:'heavy',blunt:false});return;}
  if(burst){
    D.flPv-=5;
    const open=D.state==='parried'||D.state==='broken';
    const poised=D.state==='attack'&&D.atk.kind==='heavy'&&D.st>(D.atk.poise||0)*(D.mods?.poiseMul||1);
    if(open){D.vel.copy(dir).multiplyScalar(1.8);}
    else if(!poised){D.stun('hit',.28);D.vel.copy(dir).multiplyScalar(3.2);}
  }
}
export function clearTelegraph(){
  if(activeFoe){Snd.stopTell();activeFoe=null;}
  activeSerial=-1;pinged=false;
  FX.clearTelegraph();
  if(game){
    if(game.enemyTrack)game.enemyTrack.active=false;
    if(lastTipStage!==0){lastTipStage=0;game.onHeavyTelegraph?.(0,0,0,false,0);}
  }else lastTipStage=0;
}
export function updateTelegraph(foe,player){
  const inAtk=foe&&foe.state==='attack'&&!foe.swingHit&&(foe.phase==='wind'||(foe.phase==='active'&&foe.st<=foe.atk.wind+foe.atk.act*.75));
  if(inAtk&&game){
    const wind=foe.atk.wind,act=foe.atk.act,hitEta=wind+act*.55,pw=parryWindow(player),rem=Math.max(0,hitEta-foe.st);
    const u=Math.min(1,foe.st/hitEta),winStartU=Math.max(0,1-(pw*.85)/hitEta);
    game.enemyTrack={active:true,kind:foe.atk.kind,u,winStartU,hitEta,pw,st:foe.st,serial:foe.serial};
  }else if(game?.enemyTrack){
    game.enemyTrack.active=false;
  }
  if(inAtk&&foe.atk?.kind==='heavy'){
    _hp.lerpVectors(foe.blade[0],foe.blade[1],.72);
    const wind=foe.atk.wind,act=foe.atk.act,hitEta=wind+act*.55,rem=Math.max(0,hitEta-foe.st),u=Math.min(1,foe.st/hitEta),pw=parryWindow(player),inWin=rem<=pw*.85;
    if(foe!==activeFoe||foe.serial!==activeSerial){
      activeFoe=foe;activeSerial=foe.serial;pinged=false;
      FX.glint(_hp,1.15,false);Snd.heavyWindup(hitEta);
    }
    FX.telegraph(_hp,u,inWin);
    if(inWin&&!pinged){pinged=true;FX.glint(_hp,1.45,true);Snd.parryCue();}
    const stage=inWin?2:1;
    if(stage!==lastTipStage){lastTipStage=stage;game?.onHeavyTelegraph?.(u,rem,pw,inWin,hitEta);}
  }else if(activeFoe){
    if(activeFoe.state!=='attack'||activeFoe.phase==='wind')Snd.stopTell();
    activeFoe=null;activeSerial=-1;pinged=false;
    FX.clearTelegraph();
    if(lastTipStage!==0){lastTipStage=0;game?.onHeavyTelegraph?.(0,0,0,false,0);}
  }
}
/** sweep the attacker's weapon from last step to this one against the defender's body.
    A shield blow tests the shield's centre as a ball instead (it moves too little in a step to need sweeping). */
export function sweep(A,D){
  if(A.state!=='attack'||A.phase!=='active'||A.swingHit||D.state==='dead')return;
  const vols=D.volumes(),bash=A.atk.shield,SUB=bash?1:4,wr=bash?A.atk.radius*A.root.scale.x:A.wr;
  const deflect=pHit=>{
    pHit.pillar.flash=1;
    A.swingHit=A.swingContact=A.chainLock=true;
    A.stun('clash',.28);A.vel.multiplyScalar(-.35);
    FX.sparks(pHit.pt,26,6.5,[1.2,2.3,3.0]);FX.burst(pHit.pt,20);
    FX.stop(.07);FX.shake(.28);Snd.clang(1.08);game.callout('Deflected');
  };
  for(let s=1;s<=SUB;s++){
    const k=s/SUB;
    let pHit=null;
    if(bash){A.b.shieldC.getWorldPosition(_a);_b.copy(_a);}
    else{
      _a.lerpVectors(A.pBlade[0],A.blade[0],k);_b.lerpVectors(A.pBlade[1],A.blade[1],k);
      pHit=sweepArenaPillar(_a,_b,wr);
    }
    if(D.state==='attack'&&D.phase==='active'&&!D.swingHit&&segSeg(_a,_b,D.blade[0],D.blade[1],_hp,_hq)<.07+wr+D.wr){clash(A,D,_hp.clone());return;}
    let hitType=null,hitPt=null;
    if(!D.iframes){
      if(D.blocking&&inFront(D,A)){
        D.b.shieldC.getWorldPosition(_hq);
        if(segSeg(_a,_b,_hq,_hq,_hp)<.36+wr){hitType='block';hitPt=_hp.clone();}
      }
      if(!hitType){
        for(const v of vols){
          if(segSeg(_a,_b,v.a,v.b,_hp,_hq)<v.r+wr){
            if(D.blocking&&inFront(D,A)){D.b.shieldC.getWorldPosition(_hq);hitType='block';hitPt=_hq.clone();}
            else{hitType='hit';hitPt=_hp.clone();}
            break;
          }
        }
      }
    }
    if(hitType){
      if(pHit&&dist2XZ(_a,pHit.pt)<dist2XZ(_a,hitPt)-.08){deflect(pHit);return;}
      if(hitType==='block')resolveBlock(A,D,hitPt,A.atk);else resolveHit(A,D,hitPt,A.atk);
      return;
    }
    if(pHit){deflect(pHit);return;}
  }
}
