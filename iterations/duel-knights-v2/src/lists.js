import {ROSTER} from './characters.js';

/* ───────────────────────── the lists: a tournament ─────────────────────────
   Eight seats, three fights. The player sits in seat 0 and the reigning champion, when someone else holds the
   title, in seat 7: the far end of the other half, so the two can only meet in the final. The champion wins
   every bout the player does not see; the other knights' bouts are a coin toss. With seven entrants seat 6 is
   empty and seat 7 goes through unopposed.

   Only rules live here. Everything works on the saved data (see save.js): `champion`, `past`, `titles`,
   `lists`, and the run in progress, which is plain JSON so it can be left and come back to:
     p        the player's knight          base     the difficulty the player chose
     seats    eight knight ids, or null for the empty seat
     boss     is seat 7 the reigning champion?
     defending  does the player's own knight hold the title?
     round    0–2, the stage the player is at
     w        per stage, the seat that won each bout
     done     null while it runs, then 'won' or 'lost' */
export const STAGES=[
  {name:'Quarter-final',arena:'courtyard'},
  {name:'Semi-final',arena:'starfall'},
  {name:'Final',arena:'wyrmfire'},
];
const LEVELS=['squire','knight','warlord'];
/** each stage is a step harder than the last, around the difficulty the player chose */
export const stageDiff=(base,round)=>LEVELS[Math.min(2,Math.max(0,Math.max(0,LEVELS.indexOf(base))+round-1))];

const shuffle=(a,rnd)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ───────────────────────── tournament blessings (3-pick-1) ───────────────────────── */
export const BOONS=[
  {id:'keen_eye',name:'Eye of the Hawk',sigil:'◈',tag:'Keen Reflex',
    desc:'Widens parry window by +45% (0.29s) and restores +10 extra stamina on parry.',
    mods:{parryMul:1.45,parryStam:10}},
  {id:'blood_tithe',name:'Blood Tithe',sigil:'❖',tag:'Crimson Vow',
    desc:'Breaking a guard heals 12 HP; Ripostes leech 30% of damage dealt.',
    mods:{breakHeal:12,riposteLeech:.30}},
  {id:'second_wind',name:'Second Wind',sigil:'✦',tag:'Breath & Poise',
    desc:'Stamina recovery +32% and action recovery delay shortened by 25%.',
    apply(s){s.regen*=1.32;},mods:{regenDelayMul:.75}},
  {id:'iron_bulwark',name:'Iron Bulwark',sigil:'♜',tag:'Steadfast Shield',
    desc:'Block stamina cost -28% and negates shield chip damage.',
    apply(s){s.guard*=.72;},mods:{noChip:true}},
  {id:'executioner',name:'Executioner\u2019s Edge',sigil:'⚔',tag:'Merciless Blow',
    desc:'Riposte damage +30% and heavy attacks drain +25% more enemy guard.',
    apply(s){s.riposte+=.30;},mods:{heavyGuardMul:1.25}},
  {id:'fleet_spurs',name:'Fleetfoot Spurs',sigil:'✧',tag:'Swift Step',
    desc:'Dodge stamina cost -35% and footwork speed +10%.',
    apply(s){s.dodgeCost*=.65;s.speed*=1.10;},mods:{}},
  {id:'ember_temper',name:'Crucible Temper',sigil:'♢',tag:'Wyrmfire Steel',
    desc:'Heavy damage +18% with +4 shield chip; reduces fire & magma damage by 50%.',
    apply(s){s.heavyDmg*=1.18;},mods:{heavyChip:4,fireResist:.5}},
  {id:'stalwart_vow',name:'Stalwart Vow',sigil:'⛨',tag:'Tempered Plate',
    desc:'Max health +22 and heavy windup poise activates 25% earlier.',
    apply(s){s.hp+=22;},mods:{poiseMul:.75}},
];
export const BOON_MAP=Object.fromEntries(BOONS.map(b=>[b.id,b]));

/* ───────────────────────── rival champion affixes ───────────────────────── */
export const RIVAL_AFFIXES=[
  {id:'ironwall',sigil:'⛨',apply(s){s.guard*=.70;s.hp+=14;},mods:{}},
  {id:'tempest',sigil:'༄',apply(s){s.atkSpeed*=1.10;s.speed*=1.08;s.regen*=1.20;},mods:{}},
  {id:'emberblade',sigil:'🔥',apply(s){s.heavyDmg*=1.18;},mods:{heavyChip:4,fireResist:.5}},
  {id:'juggernaut',sigil:'⚒',apply(s){s.hp+=18;},mods:{poiseMul:.65,heavyGuardMul:1.25}},
];
export const AFFIX_MAP=Object.fromEntries(RIVAL_AFFIXES.map(a=>[a.id,a]));

export function rollBoons(owned=[],n=3,rnd=Math.random){
  const pool=BOONS.filter(b=>!owned.includes(b.id)).map(b=>b.id);
  return shuffle(pool,rnd).slice(0,n);
}

export function compileBoons(ids=[]){
  const uniq=[...new Set(ids||[])].filter(id=>BOON_MAP[id]).slice(0,3);
  const active=uniq.map(id=>BOON_MAP[id]);
  const mods={};
  for(const b of active){
    const m=b.mods||{};
    if(m.parryMul)mods.parryMul=(mods.parryMul||1)*m.parryMul;
    if(m.parryStam)mods.parryStam=(mods.parryStam||0)+m.parryStam;
    if(m.breakHeal)mods.breakHeal=(mods.breakHeal||0)+m.breakHeal;
    if(m.riposteLeech)mods.riposteLeech=(mods.riposteLeech||0)+m.riposteLeech;
    if(m.regenDelayMul)mods.regenDelayMul=(mods.regenDelayMul||1)*m.regenDelayMul;
    if(m.noChip)mods.noChip=true;
    if(m.heavyGuardMul)mods.heavyGuardMul=(mods.heavyGuardMul||1)*m.heavyGuardMul;
    if(m.heavyChip)mods.heavyChip=(mods.heavyChip||0)+m.heavyChip;
    if(m.fireResist!==undefined)mods.fireResist=mods.fireResist!==undefined?Math.min(mods.fireResist,m.fireResist):m.fireResist;
    if(m.poiseMul)mods.poiseMul=(mods.poiseMul||1)*m.poiseMul;
  }
  return {
    mods,
    applyStats(stats){for(const b of active)b.apply?.(stats);}
  };
}

export function compileAffixes(ids=[]){
  const active=[...new Set(ids||[])].map(id=>AFFIX_MAP[id]).filter(Boolean);
  const mods={};
  for(const a of active){
    const m=a.mods||{};
    if(m.heavyGuardMul)mods.heavyGuardMul=(mods.heavyGuardMul||1)*m.heavyGuardMul;
    if(m.heavyChip)mods.heavyChip=(mods.heavyChip||0)+m.heavyChip;
    if(m.fireResist!==undefined)mods.fireResist=mods.fireResist!==undefined?Math.min(mods.fireResist,m.fireResist):m.fireResist;
    if(m.poiseMul)mods.poiseMul=(mods.poiseMul||1)*m.poiseMul;
  }
  return {mods,applyStats(stats){for(const a of active)a.apply?.(stats);}};
}

export function compileRunModifiers(run){
  const base=compileBoons(run?.boons||[]);
  const armor=Math.max(25,Math.min(100,run?.armor??100));
  const missing=(100-armor)/100;
  const bonusHp=run?.bonusHp||0;
  const sharpened=!!run?.sharpened;
  return {
    mods:base.mods,
    applyStats(stats){
      base.applyStats(stats);
      stats.hp=Math.max(55,stats.hp-Math.round(missing*22)+bonusHp);
      stats.guard*=1+missing*.25;
      if(sharpened)stats.dmg*=1.15;
    },
  };
}

export function chooseBoon(run,id){
  if(!run||!Array.isArray(run.offer)||!run.offer.includes(id)||!BOON_MAP[id])return false;
  if(!Array.isArray(run.boons))run.boons=[];
  if(!run.boons.includes(id)&&run.boons.length<3)run.boons.push(id);
  run.offer=null;
  run.campPending=false;
  return true;
}

export function applyCampChoice(run,action,boonId=null){
  if(!run)return false;
  if(action==='repair'){
    run.armor=100;run.bonusHp=(run.bonusHp||0)+8;run.offer=null;run.campPending=false;return true;
  }
  if(action==='whetstone'){
    run.sharpened=true;run.armor=Math.min(100,(run.armor??100)+12);run.offer=null;run.campPending=false;return true;
  }
  if(action==='blessing'){
    return chooseBoon(run,boonId||run.offer?.[0]);
  }
  return false;
}

/** seat the knights and start a run (it is not saved until the caller stores it) */
export function newRun(data,p,base,rnd=Math.random){
  const c=data.champion,defending=c.id===p&&c.mine,boss=c.id&&!defending?c.id:null;
  const o=shuffle(ROSTER.map(k=>k.id).filter(id=>id!==p&&(id!==boss||boss===p)),rnd);
  const seats=[p,o[0],o[1],o[2],o[3],o[4],boss&&o.length>5?o[5]:null,boss||o[5]];
  const affPool=shuffle(RIVAL_AFFIXES.map(a=>a.id),rnd);
  const affixes=[[],[affPool[0]],[affPool[1],affPool[2]]];
  data.lists.entered++;
  return {p,base,seats,boss:!!boss,defending,round:0,w:[[],[],[]],done:null,
    armor:100,sharpened:false,bonusHp:0,campPending:false,affixes,
    boons:[],offer:rollBoons([],3,rnd),restNote:''};
}
/** the two seats of bout m at a stage */
const pair=(run,r,m)=>{const from=r?run.w[r-1]:[0,1,2,3,4,5,6,7];return [from[m*2],from[m*2+1]];};
/** the bout the player is about to fight */
export function bout(run){
  const r=run.round,seat=pair(run,r,0)[1];
  return {stage:STAGES[r],round:r,e:run.seats[seat],arena:STAGES[r].arena,diff:stageDiff(run.base,r),champion:run.boss&&seat===7,affixes:run.affixes?.[r]||[]};
}
/** decide every bout of stage r that has no winner yet */
function settle(run,r,rnd){
  for(let m=0;m<4>>r;m++){
    if(run.w[r][m]!==undefined)continue;
    const [a,b]=pair(run,r,m);
    run.w[r][m]=run.seats[a]==null?b:run.seats[b]==null?a:run.boss&&b===7?b:rnd()<.5?a:b;
  }
}
/** the player's bout is over: fill in the rest and, when the lists end, settle the title. Returns the run. */
export function report(data,run,won,rnd=Math.random,meta={}){
  const r=run.round,[me,foe]=pair(run,r,0);
  run.w[r][0]=won?me:foe;settle(run,r,rnd);
  run.sharpened=false;
  if(won&&r<2){
    const wear=Math.min(52,Math.max(20,18+(meta.roundsLost||0)*12+Math.round((meta.dmgTaken||0)*.08)));
    run.armor=Math.max(30,(run.armor??100)-wear);
    run.round++;
    run.boons=Array.isArray(run.boons)?run.boons:[];
    run.offer=rollBoons(run.boons,3,rnd);
    run.campPending=true;
    run.restNote='';
    return run;
  }
  run.offer=null;run.campPending=false;run.restNote='';
  if(!won)for(let s=r+1;s<3;s++)settle(run,s,rnd); // out: the lists go on without the player
  const seat=run.w[2][0],id=run.seats[seat],c=data.champion;
  run.done=won?'won':'lost';
  if(won){data.lists.won++;data.titles[id]=(data.titles[id]||0)+1;}
  if(won?run.defending:run.boss&&seat===7)c.defences++; // the title stays where it was
  else{
    if(c.id){data.past.unshift({id:c.id,mine:c.mine,defences:c.defences});data.past.length=Math.min(data.past.length,8);}
    data.champion={id,mine:won,defences:0};
  }
  return run;
}
/** is this saved run one the current game can pick up? (an edited save, or a roster that has since changed) */
export function validRun(run){
  const known=id=>ROSTER.some(k=>k.id===id),seat=v=>Number.isInteger(v)&&v>=0&&v<8;
  const boonsValid=run?.boons===undefined||(Array.isArray(run.boons)&&run.boons.length<=3&&new Set(run.boons).size===run.boons.length&&run.boons.every(id=>!!BOON_MAP[id]));
  const offerValid=run?.offer===undefined||run.offer===null||(Array.isArray(run.offer)&&run.offer.length>=1&&run.offer.length<=3&&new Set(run.offer).size===run.offer.length&&run.offer.every(id=>!!BOON_MAP[id]));
  const armorValid=run?.armor===undefined||(typeof run.armor==='number'&&Number.isFinite(run.armor)&&run.armor>=0&&run.armor<=100);
  const ok=!!run&&typeof run==='object'&&known(run.p)&&LEVELS.includes(run.base)&&run.done===null&&[0,1,2].includes(run.round)
    &&Array.isArray(run.seats)&&run.seats.length===8&&run.seats[0]===run.p&&run.seats.every((id,i)=>id===null?i===6:known(id))
    &&Array.isArray(run.w)&&run.w.length===3&&run.w.every((w,r)=>Array.isArray(w)&&w.length===(r<run.round?4>>r:0)&&w.every(seat))
    &&run.w.slice(0,run.round).every(w=>w[0]===0)&&boonsValid&&offerValid&&armorValid;
  if(ok){
    run.boons=run.boons||[];
    if(run.offer===undefined)run.offer=null;
    if(typeof run.restNote!=='string')run.restNote='';
    if(run.armor===undefined)run.armor=100;
    if(typeof run.sharpened!=='boolean')run.sharpened=false;
    if(typeof run.bonusHp!=='number')run.bonusHp=0;
    if(typeof run.campPending!=='boolean')run.campPending=false;
    if(!Array.isArray(run.affixes))run.affixes=[[],[RIVAL_AFFIXES[0].id],[RIVAL_AFFIXES[1].id,RIVAL_AFFIXES[2].id]];
  }
  return ok;
}
/** who sits in each bout, for drawing the bracket: per stage, a list of [seat,seat] with the winning seat (or undefined) */
export function bracket(run){
  return [0,1,2].map(r=>Array.from({length:4>>r},(_,m)=>{
    const known=r===0||run.w[r-1].length>m*2+1;
    return {seats:known?pair(run,r,m):[undefined,undefined],won:run.w[r][m]};
  }));
}
