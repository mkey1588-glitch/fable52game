import {$,clamp,angDiff,V,params,DEMO} from './util.js';
import {renderer,scene,camera,canvas,gfx} from './render.js';
import {Snd} from './audio.js';
import {FX} from './fx.js';
import {ARENA_R,WALL_R,ARENAS,arenaId,arenaMech,buildArena,buildEmbers,updateEnvironment,setBannerEmblems,setArenaQuality,resetArenaMechanic,collideArena,clipCameraArena,updateArenaMechanics} from './arena.js';
import {emblemCanvas} from './textures.js';
import {Fighter} from './fighter.js';
import {WEAPONS} from './weapons.js';
import {DIFF,Brain,PracticeBrain} from './brain.js';
import {ROSTER,CHARACTERS} from './characters.js';
import {initCombat,sweep,hazardHit,updateTelegraph,clearTelegraph,parryWindow} from './combat.js';
import {Save} from './save.js';
import {newRun,bout as nextBout,report,bracket,validRun,BOON_MAP,AFFIX_MAP,compileBoons,compileAffixes,compileRunModifiers,chooseBoon,applyCampChoice} from './lists.js';
import {Pad} from './gamepad.js';
import {getLang,setLang,t,strBlock,knightText,arenaText,boonText,affixText,moveText,campText,trCallout,trWeapon} from './i18n.js';

setLang(Save.data.settings.lang||'en');
buildArena(params.get('arena')||Save.data.sel.arena);buildEmbers();

const ui={hud:$('#hud'),pHp:$('#pHp'),pGhost:$('#pGhost'),pSt:$('#pSt'),eHp:$('#eHp'),eGhost:$('#eGhost'),eSt:$('#eSt'),pStBar:$('#pStBar'),
  callout:$('#callout'),banner:$('#banner'),round:$('#roundLabel'),vig:$('#vig'),focus:$('#focus'),help:$('#help'),pName:$('#pName'),eName:$('#eName'),arena:$('#arenaLabel'),
  parryTip:$('#parryTip'),practiceBar:$('#practiceBar'),boonPills:$('#boonPills'),eAffixPills:$('#eAffixPills'),restCamp:$('#restCamp'),
  parryBarWrap:$('#parryBarWrap'),ptbLabel:$('#ptbLabel'),ptbWind:$('#ptbWind'),ptbGold:$('#ptbGold'),ptbHead:$('#ptbHead'),ptbDot:$('#ptbDot')};
const ROMAN=['I','II','III','IV','V'];
const MODES=['duel','lists','practice'];
const inp={keys:{},light:false,heavy:false,dodge:false,blockPressed:false,aim:0,pitch:.24,locked:false,noLock:false,focus:false,mx:0};
const pick=(id,fallback)=>CHARACTERS[id]?id:fallback;
const practice={drill:'heavy',guide:true,infStam:true};
let player=null,enemy=null,pickedBoon=null,campAction='blessing',tipTimer=0,tipLastText='',tipLastCls='',tipLastVis=false;
let lastTelegraph=false,parryMastered=false,wasPadActive=false,prevTrauma=0,manualUnlock=false,menuConsumed=false;
let barPressU=null,barPressSerial=-1,barPressTimer=0,ptbLastLabel='';

if(!validRun(Save.data.run))Save.data.run=null;
if(!CHARACTERS[Save.data.champion.id])Save.data.champion={id:'',mine:false,defences:0};
Save.data.past=Save.data.past.filter(c=>CHARACTERS[c.id]);
let run=Save.data.run,shown=null;

function showTip(text,cls='',dur=3.5){
  if(!text){
    tipTimer=0;
    if(tipLastVis){ui.parryTip.classList.add('hidden');ui.parryTip.textContent='';tipLastVis=false;tipLastText='';tipLastCls='';}
    return;
  }
  tipTimer=dur;
  if(text!==tipLastText){ui.parryTip.textContent=text;tipLastText=text;}
  if(!tipLastVis||cls!==tipLastCls){ui.parryTip.className='parry-tip'+(cls?' '+cls:'');tipLastCls=cls;tipLastVis=true;}
}
function renderBoonPills(ids=[],sharpened=false){
  const list=(ids||[]).map(id=>BOON_MAP[id]).filter(Boolean).map(b=>{
    const loc=boonText(b);
    return `<span class="boon-pill" title="${loc.desc}">${b.sigil} ${loc.name}</span>`;
  });
  if(sharpened)list.push(`<span class="boon-pill">${'⚔'} ${t('honedTag')}</span>`);
  ui.boonPills.innerHTML=list.join('');
}
function renderAffixPills(ids=[]){
  ui.eAffixPills.innerHTML=(ids||[]).map(id=>AFFIX_MAP[id]).filter(Boolean).map(a=>{
    const loc=affixText(a);
    return `<span class="boon-pill affix" title="${loc.desc}">${a.sigil} ${loc.name}</span>`;
  }).join('');
}
const DRILLS=[['idle','idle'],['light','light'],['heavy','heavy'],['mix','mix'],['guard','guard'],['spar','spar']];
function renderPracticeBar(){
  const on=game.isPractice&&(game.phase==='fight'||game.phase==='intro');
  ui.practiceBar.classList.toggle('hidden',!on);
  if(!on)return;
  const dNames=strBlock('drills');
  ui.practiceBar.innerHTML=DRILLS.map(([id])=>`<button class="${practice.drill===id?'sel':''}" data-drill="${id}">${dNames[id]}</button>`).join('')
    +`<span class="sep"></span>`
    +`<button class="${practice.guide?'sel':''}" data-act="guide">${t('guideBtn')}</button>`
    +`<button class="${practice.infStam?'sel':''}" data-act="inf">${t('infBtn')}</button>`
    +`<button data-act="cursor">${inp.locked?t('lockBtn'):t('unlockBtn')}</button>`
    +`<button data-act="reset">${t('resetBtn')}</button>`;
}
function updateHelpBar(padOn){
  const key=game.isPractice?(padOn?'helpPadPractice':'helpKbPractice'):(padOn?'helpPad':'helpKb');
  ui.help.innerHTML=t(key);
}
function setDrill(d){
  if(!DRILLS.some(([id])=>id===d))return;
  practice.drill=d;
  if(enemy?.brain?.setDrill)enemy.brain.setDrill(d);
  renderPracticeBar();
  showTip(t('dummyDrill',{d:strBlock('drills')[d]}),'',1.6);
}
function togglePracticeGuide(){
  practice.guide=!practice.guide;
  player?.applyModifiers({mods:{infStam:practice.infStam,showGuide:practice.guide}});
  renderPracticeBar();
  showTip(t(practice.guide?'guideOn':'guideOff'),'',1.4);
}
function togglePracticeCursor(){
  if(document.pointerLockElement===canvas){manualUnlock=true;document.exitPointerLock();}
  else tryLock();
}
function resetPractice(){
  if(!game.isPractice||!player||!enemy)return;
  FX.reset();
  player.reset(V(0,0,-2.4),0);enemy.reset(V(0,0,2.4),Math.PI);
  player.applyModifiers({mods:{infStam:practice.infStam,showGuide:practice.guide}});
  enemy.applyModifiers(null);
  enemy.brain?.reset();resetArenaMechanic();clearTelegraph();
  barPressU=null;barPressSerial=-1;barPressTimer=0;
  showTip(t('practiceReset'),'',1.4);
}
ui.practiceBar.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  Snd.init();Snd.click();
  if(b.dataset.drill)setDrill(b.dataset.drill);
  else if(b.dataset.act==='guide')togglePracticeGuide();
  else if(b.dataset.act==='inf'){practice.infStam=!practice.infStam;player?.applyModifiers({mods:{infStam:practice.infStam,showGuide:practice.guide}});renderPracticeBar();}
  else if(b.dataset.act==='cursor')togglePracticeCursor();
  else if(b.dataset.act==='reset')resetPractice();
});

const game={
  phase:'title',paused:false,mode:!DEMO&&MODES.includes(Save.data.mode)?Save.data.mode:'duel',bout:null,diff:DIFF[Save.data.diff]?Save.data.diff:'knight',round:1,score:[0,0],timer:0,time:0,vig:0,winner:null,stats:null,camYaw:0,orbit:ARENAS.find(a=>a.id===arenaId()).orbit,
  sel:{p:pick(params.get('p'),pick(Save.data.sel.p,'caldwin')),e:pick(params.get('e'),pick(Save.data.sel.e,'varkos')),arena:arenaId()},
  enemyTrack:{active:false,kind:'light',u:0,winStartU:.7,hitEta:.6,pw:.2,st:0,serial:-1},
  get isPractice(){return this.mode==='practice'&&!this.bout;},
  callout(txt){ui.callout.textContent=trCallout(txt);ui.callout.classList.remove('go');void ui.callout.offsetWidth;ui.callout.classList.add('go');},
  banner(big,sub=''){ui.banner.children[0].textContent=big;ui.banner.children[1].textContent=sub;ui.banner.classList.toggle('on',!!big);},
  stamFail(){Snd.fail();ui.pStBar.classList.remove('fail');void ui.pStBar.offsetWidth;ui.pStBar.classList.add('fail');},
  pips(){for(const [el,n] of [[$('#pPips'),this.score[0]],[$('#ePips'),this.score[1]]]){el.innerHTML='';if(this.isPractice)continue;for(let i=0;i<3;i++){const d=document.createElement('div');d.className='pip'+(i<n?' on':'');el.appendChild(d);}}},
  onHeavyTelegraph(u,rem,pw,inWin){
    const teach=(this.isPractice&&practice.guide)||(this.phase==='fight'&&!this.isPractice&&this.round===1&&!parryMastered);
    if(!teach){lastTelegraph=false;return;}
    if(u>0){
      lastTelegraph=true;
      if(inWin)showTip(t('parryNow',{s:pw.toFixed(2)}),'hot',.6);
      else showTip(t('heavyIncoming'),'warn',.8);
    }else if(lastTelegraph){lastTelegraph=false;}
  },
  onPlayerParry(bt,pw){
    if(!this.isPractice)parryMastered=true;
    if((this.isPractice&&practice.guide)||(!this.isPractice&&this.round===1)){
      showTip(t('parryMastered',{ms:Math.round(bt*1000),pw:Math.round(pw*1000)}),'good',2.4);
    }
  },
  onPlayerBlock(bt,pw){
    const teach=(this.isPractice&&practice.guide)||(this.phase==='fight'&&!this.isPractice&&this.round===1&&!parryMastered);
    if(!teach)return;
    if(bt>pw)showTip(t('earlyBlock',{ms:Math.round((bt-pw)*1000)}),'warn',2.2);
    else if(bt<0)showTip(t('guardedHint'),'warn',2.0);
  },
  startMatch(){
    const b=this.bout;
    if(b){buildArena(b.arena);const ad=arenaText(ARENAS.find(a=>a.id===b.arena));ui.arena.textContent=`${ad.name} · ${ad.mechanic}`;}
    makeFighters();
    this.score=[0,0];this.round=1;this.stats={hits:[0,0],parries:[0,0],dmg:[0,0],blocks:[0,0]};parryMastered=false;
    barPressU=null;barPressSerial=-1;barPressTimer=0;this.enemyTrack.active=false;
    if(this.isPractice){
      player.applyModifiers({mods:{infStam:practice.infStam,showGuide:practice.guide}});
      enemy.applyModifiers(null);
      enemy.brain=new PracticeBrain(enemy,player,practice.drill);
      player.brain=null;
      renderBoonPills([],false);renderAffixPills([]);
    }else{
      if(b){
        player.applyModifiers(compileRunModifiers(run));
        enemy.applyModifiers(compileAffixes(b.affixes||[]));
        renderBoonPills(run?.boons||[],!!run?.sharpened);
        renderAffixPills(b.affixes||[]);
      }else{
        player.applyModifiers(null);enemy.applyModifiers(null);
        renderBoonPills([],false);renderAffixPills([]);
      }
      enemy.brain=new Brain(enemy,player,DIFF[b?b.diff:this.diff]);
      player.brain=DEMO?new Brain(player,enemy,DIFF.knight):null;
    }
    for(const id of ['#title','#how','#end','#lists'])$(id).classList.add('hidden');ui.hud.classList.remove('off');
    updateHelpBar(Pad.active);
    ui.help.style.opacity='';clearTimeout(this.helpT);
    if(!this.isPractice)this.helpT=setTimeout(()=>ui.help.style.opacity=0,14000);
    if(this.isPractice){
      player.reset(V(0,0,-2.4),0);enemy.reset(V(0,0,2.4),Math.PI);
      enemy.brain.reset();resetArenaMechanic();clearTelegraph();FX.reset();
      inp.aim=0;inp.pitch=.24;this.camYaw=0;this.phase='fight';this.timer=0;this.winner=null;
      ui.round.textContent=t('practiceLabel');this.pips();this.banner('');
      renderPracticeBar();
      showTip(practice.guide?t('practiceInitTip'):'', '', 4.5);
    }else{
      ui.practiceBar.classList.add('hidden');
      this.startRound();
    }
  },
  startRound(){
    player.reset(V(0,0,-3.3),0);enemy.reset(V(0,0,3.3),Math.PI);
    enemy.brain.reset();player.brain&&player.brain.reset();
    resetArenaMechanic();clearTelegraph();
    inp.aim=0;inp.pitch=.24;this.camYaw=0;this.phase='intro';this.timer=0;this.winner=null;
    ui.round.textContent=`${t('roundWord')} ${ROMAN[this.round-1]}`;this.pips();
    const stNames=[t('qf'),t('sf'),t('fn')];
    const sub=this.score[0]===2&&this.score[1]===2?t('finalRound'):this.bout?stNames[this.bout.round]+(this.bout.champion?` · ${t('champTag')}`:''):t('firstToThree');
    this.banner(`${t('roundWord')} ${ROMAN[this.round-1]}`,sub);this.gonged=false;
    if(this.round===1)showTip(t('round1Tip',{s:parryWindow(player).toFixed(2)}),'',6.5);
    else showTip('');
  },
  endRound(winner){
    clearTelegraph();
    this.phase='roundEnd';this.timer=0;this.winner=winner;this.score[winner===player?0:1]++;
    winner.victory=true;
  },
  endMatch(){
    clearTelegraph();showTip('');
    this.phase='matchEnd';const win=this.score[0]>this.score[1],L=knightText(enemy.char);
    $('#endTitle').textContent=t(win?'victory':'defeat');$('#endSub').textContent=win?L.fall:L.win;
    const s=this.stats;$('#stats').innerHTML=[
      [t('roundsWon'),this.score],[t('blowsLanded'),s.hits],[t('parries'),s.parries],[t('blocks'),s.blocks],[t('dmgDealt'),s.dmg.map(Math.round)]]
      .map(([n,v])=>`<span>${v[0]}</span><span>${n}</span><span>${v[1]}</span>`).join('');
    Save.result(player.char.id,win);syncDiffButtons();
    if(this.bout){
      shown=report(Save.data,run,win,Math.random,{roundsLost:this.score[1],dmgTaken:s.dmg[1]});
      if(run.done)run=Save.data.run=null;Save.write();
      if(shown.done==='won'){$('#endTitle').textContent=t('champion');$('#endSub').textContent=t('listsYours');}
      $('#onward').textContent=t(shown.done?'seeLists':'onward');
    }
    $('#end').dataset.mode=this.bout?'lists':'duel';
    $('#end').classList.remove('hidden');ui.hud.classList.add('off');this.banner('');
    if(document.pointerLockElement){manualUnlock=true;document.exitPointerLock();}
    Snd.horn(win);
  },
  toTitle(){
    this.phase='title';setPause(false);this.banner('');
    clearTelegraph();resetArenaMechanic();showTip('');ui.practiceBar.classList.add('hidden');ui.parryBarWrap.classList.add('hidden');
    renderBoonPills([],false);renderAffixPills([]);
    $('#end').classList.add('hidden');$('#lists').classList.add('hidden');ui.hud.classList.add('off');$('#title').classList.remove('hidden');
    if(document.pointerLockElement){manualUnlock=true;document.exitPointerLock();}
    if(this.bout){this.bout=null;buildArena(this.sel.arena);refreshArena();}
    if(player)player.rest=false;
    refreshMode();refreshSelect();
  },
  onEvent(src,type,data){
    const o=src.other;if(o.brain)o.brain.notify(type,data);
    if(type==='feint'&&src===player&&this.isPractice&&practice.guide)showTip(t('feintGood'),'good',1.6);
  },
};
initCombat(game);

function foeId(){
  if(game.bout)return game.bout.e;
  const c=Save.data.champion;
  return game.mode==='lists'&&c.id&&!(c.mine&&c.id===game.sel.p)?c.id:game.sel.e;
}
function makeFighters(){
  const pc=CHARACTERS[game.sel.p],ec=CHARACTERS[foeId()],mirror=pc===ec;
  if(!player||player.char!==pc){player&&player.dispose();player=new Fighter(pc,true);}
  if(!enemy||enemy.char!==ec||enemy.mirror!==mirror){enemy&&enemy.dispose();enemy=new Fighter(ec,false,mirror?ec.alt:{});enemy.mirror=mirror;}
  player.other=enemy;enemy.other=player;
  player.emit=(t,d)=>game.onEvent(player,t,d);enemy.emit=(t,d)=>game.onEvent(enemy,t,d);
  player.onStamFail=()=>game.stamFail();
  const pt=knightText(pc),et=knightText(ec);
  ui.pName.innerHTML=`${pt.name}<small>${pt.title}</small>`;ui.eName.innerHTML=`<small>${et.title}</small>${et.name}`;
  setBannerEmblems(pc.look.emblem,ec.look.emblem);
}
function placeForTitle(){player.reset(V(0,0,-1.25),0);enemy.reset(V(0,0,1.25),Math.PI);}

const pips=n=>`<span class="meter">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
function buildSelect(){
  for(const [side,el] of [['p',$('#pCards')],['e',$('#eCards')]]){
    el.innerHTML=ROSTER.map(c=>{const kc=knightText(c),label=`${kc.name}, ${kc.title} (${trWeapon(WEAPONS[c.weapon].name)})`;
      return `<button class="card" data-id="${c.id}" title="${label}" aria-label="${label}"><img alt="" src="${emblemCanvas(c.look.emblem).toDataURL()}"></button>`;}).join('');
    if(!el.dataset.bound){
      el.dataset.bound='1';
      el.addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;Snd.init();Snd.click();game.sel[side]=b.dataset.id;refreshSelect();remember();});
    }
  }
  $('#arenaCards').innerHTML=ARENAS.map(a=>{const la=arenaText(a);return `<button class="arena-card ${a.id}" data-arena="${a.id}" aria-pressed="false" aria-describedby="arenaDescription">
    <span class="arena-sigil" aria-hidden="true">${a.sigil}</span>
    <span><small>${la.tag}</small><b>${la.name}</b><em class="arena-mech">${la.mechanic}</em></span><span class="arena-check" aria-hidden="true">✓</span></button>`;}).join('');
  if(!$('#arenaCards').dataset.bound){
    $('#arenaCards').dataset.bound='1';
    $('#arenaCards').addEventListener('click',e=>{
      const b=e.target.closest('[data-arena]');if(!b)return;
      Snd.init();Snd.click();selectArena(b.dataset.arena);remember();
    });
  }
  refreshArena();refreshSelect();
}
function selectArena(id){
  if(game.phase!=='title'||!ARENAS.some(a=>a.id===id))return;
  game.sel.arena=id;game.orbit=ARENAS.find(a=>a.id===id).orbit;buildArena(id);setBannerEmblems(player.char.look.emblem,enemy.char.look.emblem);refreshArena();
}
function refreshArena(){
  const a=arenaText(ARENAS.find(a=>a.id===game.sel.arena));
  document.querySelectorAll('[data-arena]').forEach(b=>{const on=b.dataset.arena===a.id;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
  $('#arenaDescription').textContent=a.description;ui.arena.textContent=`${a.name} · ${a.mechanic}`;
}
function remember(){Object.assign(Save.data.sel,game.sel);Save.data.diff=game.diff;Save.data.mode=game.mode;Save.write();}

const emblems={},emblem=id=>emblems[id]||(emblems[id]=emblemCanvas(CHARACTERS[id].look.emblem).toDataURL());
const full=id=>{const k=knightText(CHARACTERS[id]);return `${k.name}, ${k.title}`;};
const times=n=>getLang()==='zh'?String(n):(n===1?'once':n===2?'twice':n+' times');
const diffName=d=>t({squire:'diffSquire',knight:'diffKnight',warlord:'diffWarlord'}[d]||'diffKnight');
function refreshMode(){
  $('#title').dataset.mode=game.mode;
  document.querySelectorAll('#modes button').forEach(b=>{const on=b.dataset.m===game.mode;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
  const c=Save.data.champion,L=Save.data.lists,past=Save.data.past;
  $('#listsCard').innerHTML=`<div class="pickLabel">${t('theLists')}</div>
    ${c.id?`<div class="champ"><img alt="" src="${emblem(c.id)}"><div><small>${t(c.mine?'yourChamp':'reigningChamp')}</small><b>${full(c.id)}</b>
      <span>${c.defences?t('keptTitle',{n:times(c.defences)}):t('newlyCrowned')}</span></div></div>`
      :`<div class="champ"><div><small>${t('reigningChamp')}</small><b>${t('vacantTitle')}</b><span>${t('winToTake')}</span></div></div>`}
    <p>${t('listsBlurb')}</p>
    ${past.length?`<p class="past">${t(c.mine?'beforeYou':'beforeThem')} ${past.slice(0,4).map(q=>`<img alt="${full(q.id)}" title="${full(q.id)}${q.mine?` (${t('you')})`:''}" src="${emblem(q.id)}">`).join('')}</p>`:''}
    ${L.entered?`<div class="arm">${t('enteredWon',{e:times(L.entered),w:times(L.won)})}</div>`:''}`;
  const at=run&&nextBout(run);
  const stNames=[t('qf'),t('sf'),t('fn')];
  $('#begin').textContent=game.mode==='lists'?t(run?'returnLists':'enterLists'):game.mode==='practice'?t('enterPractice'):t('enterRing');
  $('#runNote').innerHTML=game.mode==='lists'&&run?`${full(run.p)} · ${stNames[at.round]} ${t('nextUp')} <button class="link" id="abandon">${t('abandon')}</button>`:'';
}
function renderRestCamp(r){
  const el=ui.restCamp;
  el.innerHTML='';
  const owned=(r.boons||[]).map(id=>BOON_MAP[id]).filter(Boolean);
  if(!r.done&&(r.campPending||(r.round===0&&Array.isArray(r.offer)&&r.offer.length))){
    if(r.offer?.length&&!r.offer.includes(pickedBoon))pickedBoon=r.offer[0];
    if(r.round===0)campAction='blessing';
    else if(!['repair','whetstone','blessing'].includes(campAction))campAction='blessing';

    const head=document.createElement('div');head.className='rest-head';
    head.textContent=t(r.round===0?'openingVigil':'pavilionRest');
    el.appendChild(head);

    if(r.restNote){
      const sub=document.createElement('p');sub.className='rest-sub';
      sub.textContent=r.restNote; // strictly textContent (XSS-safe)
      el.appendChild(sub);
    }

    const status=document.createElement('div');status.className='camp-status';
    const armor=Math.round(r.armor??100);
    status.innerHTML=`<span>${t('armorLabel')}: <b>${armor}%</b></span><span class="armor-bar"><i style="width:${armor}%"></i></span>${r.sharpened?`<span class="boon-pill">⚔ ${t('honedTag')}</span>`:''}`;
    const nextB=nextBout(r);
    if(nextB.affixes?.length){
      const afWrap=document.createElement('span');
      afWrap.innerHTML=`${t('upcomingFoeAffix')} `+nextB.affixes.map(id=>AFFIX_MAP[id]).filter(Boolean).map(a=>{const la=affixText(a);return `<span class="boon-pill affix" title="${la.desc}">${a.sigil} ${la.name}</span>`;}).join(' ');
      status.appendChild(afWrap);
    }
    el.appendChild(status);

    if(owned.length){
      const ow=document.createElement('div');ow.className='boon-owned';
      ow.innerHTML=owned.map(b=>{const lb=boonText(b);return `<span class="boon-pill" title="${lb.desc}">${b.sigil} ${lb.name}</span>`;}).join('');
      el.appendChild(ow);
    }

    if(r.campPending){
      const choices=document.createElement('div');choices.className='camp-choices';
      const cOpts=[['repair','⛨'],['whetstone','⚔'],['blessing','✦']];
      choices.innerHTML=cOpts.map(([id,sigil])=>{const c=campText(id);return `<button class="camp-card${campAction===id?' sel':''}" data-camp="${id}">
        <div class="boon-top"><span class="boon-sigil" aria-hidden="true">${sigil}</span><div><b>${c.name}</b><br><small>${c.tag}</small></div></div>
        <p>${c.desc}</p></button>`;}).join('');
      el.appendChild(choices);
    }

    if(Array.isArray(r.offer)&&r.offer.length){
      const grid=document.createElement('div');
      grid.className='boon-grid'+(r.campPending&&campAction!=='blessing'?' dim':'');
      grid.innerHTML=r.offer.map(id=>BOON_MAP[id]).filter(Boolean).map(b=>{const lb=boonText(b);return `<button class="boon-card${b.id===pickedBoon?' sel':''}" data-boon="${b.id}">
        <div class="boon-top"><span class="boon-sigil" aria-hidden="true">${b.sigil}</span><div><b>${lb.name}</b><br><small>${lb.tag}</small></div></div>
        <p>${lb.desc}</p></button>`;}).join('');
      el.appendChild(grid);
    }
    el.classList.remove('hidden');
  }else if(owned.length){
    const head=document.createElement('div');head.className='rest-head';head.textContent=t('activeBlessings');
    const ow=document.createElement('div');ow.className='boon-owned';
    ow.innerHTML=owned.map(b=>{const lb=boonText(b);return `<span class="boon-pill" title="${lb.desc}">${b.sigil} ${lb.name}</span>`;}).join('');
    el.append(head,ow);
    el.classList.remove('hidden');
  }else{
    el.classList.add('hidden');
  }
}
ui.restCamp.addEventListener('click',e=>{
  const cBtn=e.target.closest('[data-camp]');
  if(cBtn){
    campAction=cBtn.dataset.camp;Snd.init();Snd.click();
    ui.restCamp.querySelectorAll('.camp-card').forEach(c=>c.classList.toggle('sel',c.dataset.camp===campAction));
    const g=ui.restCamp.querySelector('.boon-grid');if(g)g.classList.toggle('dim',campAction!=='blessing');
    return;
  }
  const b=e.target.closest('[data-boon]');if(!b)return;
  pickedBoon=b.dataset.boon;campAction='blessing';Snd.init();Snd.boon();
  ui.restCamp.querySelectorAll('.camp-card').forEach(c=>c.classList.toggle('sel',c.dataset.camp==='blessing'));
  const g=ui.restCamp.querySelector('.boon-grid');if(g)g.classList.remove('dim');
  ui.restCamp.querySelectorAll('.boon-card').forEach(c=>c.classList.toggle('sel',c.dataset.boon===pickedBoon));
});
function showLists(r){
  shown=r;const B=bracket(r),names=[t('colQf'),t('colSf'),t('colFn')];
  if(player){if(game.phase==='matchEnd')placeForTitle();player.rest=!r.done&&r.round>0;}
  const seat=(i,b)=>{
    if(i===undefined)return `<div class="seat tbd">${t('tbd')}</div>`;
    const id=r.seats[i];if(id==null)return `<div class="seat bye">${t('bye')}</div>`;
    const tag=i===0?t('you'):r.boss&&i===7?t('champTag'):'';
    return `<div class="seat${i===0?' me':''}${b.won===i?' won':b.won!==undefined?' lost':''}"><img alt="" src="${emblem(id)}"><span>${knightText(CHARACTERS[id]).name}</span>${tag?`<small>${tag}</small>`:''}</div>`;
  };
  $('#bracket').innerHTML=B.map((col,s)=>`<div class="col"><h4>${names[s]}</h4><div class="bouts">${col.map(b=>`<div class="bout${!r.done&&s===r.round&&b.seats[0]===0?' next':''}">${seat(b.seats[0],b)}${seat(b.seats[1],b)}</div>`).join('')}</div></div>`).join('');
  renderRestCamp(r);
  const c=Save.data.champion;
  if(!r.done){
    const b=nextBout(r),a=arenaText(ARENAS.find(a=>a.id===b.arena)),stNames=[t('qf'),t('sf'),t('fn')];
    $('#listsTitle').textContent=t('listsTitle');$('#listsTag').textContent=`${stNames[b.round]} · ${a.name}`;
    $('#listsNote').innerHTML=`<b>${full(b.e)}</b>${b.champion?` (${t('champTag')})`:''} · ${diffName(b.diff)} · ${t('firstToThree')}`;
    $('#listsGo').textContent=t('toRing');$('#listsHome').textContent=t('leaveNow');
  }else if(r.done==='won'){
    $('#listsTitle').textContent=t('champion');$('#listsTag').textContent=t('listsYours');
    $('#listsNote').innerHTML=`<b>${full(c.id)}</b>`;
    $('#listsGo').textContent=t('home');$('#listsHome').textContent='';
  }else{
    $('#listsTitle').textContent=t('listsTitle');$('#listsTag').textContent=t('listsOut');
    $('#listsNote').innerHTML=`<b>${full(c.id)}</b>`;
    $('#listsGo').textContent=t('enterAgain');$('#listsHome').textContent=t('home');
  }
  $('#listsHome').classList.toggle('hidden',!$('#listsHome').textContent);
  for(const id of ['#title','#end'])$(id).classList.add('hidden');ui.hud.classList.add('off');$('#lists').classList.remove('hidden');$('#listsGo').focus();
}
function enterLists(){
  if(!run){run=Save.data.run=newRun(Save.data,game.sel.p,game.diff);Save.write();}
  if(game.sel.p!==run.p){game.sel.p=run.p;refreshSelect();}
  showLists(run);
}
$('#modes').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;const m=b.dataset.m;if(!m||m===game.mode)return;Snd.init();Snd.click();game.mode=m;refreshMode();refreshSelect();remember();});
$('#runNote').addEventListener('click',e=>{if(e.target.id!=='abandon')return;Snd.click();run=Save.data.run=null;Save.write();refreshMode();});
$('#listsGo').addEventListener('click',()=>{
  Snd.init();Snd.click();
  if(!shown.done){
    if(run){
      if(run.campPending){applyCampChoice(run,campAction,pickedBoon);Save.write();}
      else if(Array.isArray(run.offer)&&run.offer.length){chooseBoon(run,pickedBoon||run.offer[0]);Save.write();}
    }
    game.bout=nextBout(run);fight();
  }
  else if(shown.done==='won')game.toTitle();
  else{if(game.phase!=='title')game.toTitle();enterLists();}
});
$('#listsHome').addEventListener('click',()=>{Snd.click();game.toTitle();});
function refreshSelect(){
  const slots=strBlock('slots');
  for(const side of ['p','e']){
    document.querySelectorAll(`#${side}Cards .card`).forEach(b=>{const on=b.dataset.id===game.sel[side];b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
    const rawC=CHARACTERS[game.sel[side]],c=knightText(rawC),r=rawC.rating,rec=side==='p'&&Save.data.record[rawC.id],won=side==='p'&&Save.data.titles[rawC.id],
      crown=side==='p'&&Save.data.champion.mine&&Save.data.champion.id===rawC.id;
    const own=Object.entries(rawC.moves||{}).map(([slot,m])=>{const lm=moveText(m);return `<div class="own"><b>${lm.name}</b>${slots[slot]} · ${lm.tip}</div>`;}).join('');
    $(`#${side}Bio`).innerHTML=`<h3>${c.name}<small>${c.title}</small></h3><div class="arm">${trWeapon(WEAPONS[rawC.weapon].name)}${rec?` · ${rec.w}W/${rec.l}L`:''}${crown?` · ${t('champTag')}`:won?` · ${won}★`:''}</div><p>${c.blurb}</p>${own}
      <div class="meters"><span>${t('health')}</span>${pips(r.health)}<span>${t('power')}</span>${pips(r.power)}<span>${t('speed')}</span>${pips(r.speed)}<span>${t('guard')}</span>${pips(r.guard)}</div>`;
  }
  if(game.phase==='title'){makeFighters();placeForTitle();}
}
function syncDiffButtons(){document.querySelectorAll('.diffs button[data-d]').forEach(b=>b.classList.toggle('sel',b.dataset.d===game.diff));}

function applyI18n(){
  document.documentElement.lang=getLang()==='zh'?'zh-CN':'en';
  $('#titleHeading').textContent=t('title');
  $('#langBtn').textContent=t('langToggle');
  const mMap={duel:'modeDuel',lists:'modeLists',practice:'modePractice'};
  document.querySelectorAll('#modes button').forEach(b=>b.textContent=t(mMap[b.dataset.m]));
  const pickLabels=document.querySelectorAll('#title .side-pick .pickLabel');
  if(pickLabels[0])pickLabels[0].textContent=t('yourKnight');
  if(pickLabels[1])pickLabels[1].textContent=t('yourFoe');
  $('#arenaHeading').textContent=t('chooseArena');
  document.querySelectorAll('.diffs button[data-d]').forEach(b=>b.textContent=diffName(b.dataset.d));
  $('#practiceNote').textContent=t('practiceNote');
  $('#howBtn').textContent=t('howBtn');$('#setBtn').textContent=t('setBtn');
  $('#how h1').textContent=t('howTitle');$('#how .tag').textContent=t('howTag');$('#howBack').textContent=t('howBack');
  $('#how .keys').innerHTML=strBlock('howKeys').map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join('');
  $('#how .note').innerHTML=t('howFoot');
  $('#pause h1').textContent=t('pauseTitle');$('#pause .tag').textContent=t('pauseTag');
  $('#resume').textContent=t('resume');$('#pauseSet').textContent=t('pauseSet');$('#quit').textContent=t('quit');
  $('#settings h1').textContent=t('setTitle');$('#settings .tag').textContent=t('setTag');
  $('label[for=optVol]').textContent=t('vol');$('label[for=optSens]').textContent=t('sens');
  $('#optGfxLabel').textContent=t('gfx');$('#optLangLabel').textContent=t('langLabel');
  const qMap={auto:'qAuto',high:'qHigh',medium:'qMedium',low:'qLow'};
  document.querySelectorAll('#optGfx button').forEach(b=>b.textContent=t(qMap[b.dataset.q]));
  document.querySelectorAll('#optLang button').forEach(b=>b.classList.toggle('sel',b.dataset.lang===getLang()));
  $('#settings .note').innerHTML=t('setNote');$('#setBack').textContent=t('setBack');
  if(!$('#wipe').dataset.sure)$('#wipe').textContent=t('wipe');
  $('#again').textContent=t('again');$('#menu span').textContent=t('home');
  ui.focus.textContent=t(inp.focus?'focusedHint':'focusHint');
  updateHelpBar(Pad.active);
  syncSettings();buildSelect();refreshMode();
  if(game.isPractice){ui.round.textContent=t('practiceLabel');renderPracticeBar();}
  if(isOpen('#lists')&&shown)showLists(shown);
}

if(DEMO||params.has('debug'))window.__duel={game,FX,inp,renderer,scene,camera,gfx,selectArena,setArenaQuality,step:dt=>step(dt),begin:()=>begin(),
  Pad,Snd,arenaMech,setDrill,resetPractice,validRun,compileBoons,showLists,renderRestCamp,
  setLang:l=>{setLang(l);Save.data.settings.lang=getLang();Save.write();applyI18n();},getLang,
  get player(){return player;},get enemy(){return enemy;},get run(){return run;},select(p,e){game.sel.p=pick(p,game.sel.p);game.sel.e=pick(e,game.sel.e);refreshSelect();},
  cam(p,l){camHold=p?{p:V(...p),l:V(...l)}:null;}};

/* ── input ── */
function tryLock(){if(inp.noLock||document.pointerLockElement)return;try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{inp.noLock=true;});}catch(e){inp.noLock=true;}}
document.addEventListener('pointerlockchange',()=>{
  const was=inp.locked;inp.locked=document.pointerLockElement===canvas;
  if(game.isPractice)renderPracticeBar();
  if(was&&!inp.locked){
    if(manualUnlock){manualUnlock=false;return;}
    if(game.phase==='fight'||game.phase==='intro'||game.phase==='roundEnd')setPause(true);
  }
});
document.addEventListener('pointerlockerror',()=>{inp.noLock=true;});
function setPause(p){
  game.paused=p;$('#pause').classList.toggle('hidden',!p);
  if(p){if(document.pointerLockElement){manualUnlock=true;document.exitPointerLock();}Snd.stopTell();Snd.suspend();}
  else{Snd.resume();showSettings(false);}
}
$('#resume').addEventListener('click',()=>{Snd.click();setPause(false);if(!game.isPractice)tryLock();});
$('#quit').addEventListener('click',()=>{Snd.click();game.toTitle();});

/* ── settings ── */
const QUALITY={high:2,medium:1,low:0},S=Save.data.settings;
const isOpen=id=>!$(id).classList.contains('hidden');
function showSettings(on){$('#settings').classList.toggle('hidden',!on);if(on){disarm();$('#setBack').focus();}}
const disarm=()=>{const w=$('#wipe');delete w.dataset.sure;w.textContent=t('wipe');};
function setQuality(name){
  autoQ=!(name in QUALITY);applyQuality(autoQ?2:QUALITY[name]);fpsAcc=fpsN=0;
  document.querySelectorAll('#optGfx button').forEach(b=>{const on=b.dataset.q===(autoQ?'auto':name);b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});
}
function applyQuality(q){
  quality=q;gfx.pixelRatio=q===2?Math.min(devicePixelRatio||1,2):1;renderer.setPixelRatio(gfx.pixelRatio);gfx.composer&&gfx.composer.setPixelRatio(gfx.pixelRatio);
  gfx.bloomOn=!!gfx.composer&&q>0;setArenaQuality(q);
}
function syncSettings(){
  Snd.volume(S.volume);Snd.mute(S.muted);
  $('#optVol').value=Math.round(S.volume*100);$('#optVolOut').textContent=S.muted?t('muted'):Math.round(S.volume*100)+'%';
  $('#optSens').value=Math.round(S.sens*100);$('#optSensOut').textContent=Math.round(S.sens*100)+'%';
}
function toggleMute(){S.muted=!S.muted;syncSettings();Save.write();}
$('#optVol').addEventListener('input',e=>{S.volume=clamp(e.target.value/100,0,1);S.muted=false;syncSettings();Save.write();});
$('#optVol').addEventListener('change',()=>{Snd.init();Snd.clang(.8);});
$('#optSens').addEventListener('input',e=>{S.sens=clamp(e.target.value/100,.4,2);syncSettings();Save.write();});
$('#optGfx').addEventListener('click',e=>{const q=e.target.dataset.q;if(!q)return;Snd.init();Snd.click();S.quality=q;setQuality(q);Save.write();});
$('#optLang').addEventListener('click',e=>{const l=e.target.dataset.lang;if(!l)return;Snd.init();Snd.click();S.lang=setLang(l);Save.write();applyI18n();});
$('#langBtn').addEventListener('click',()=>{Snd.init();Snd.click();S.lang=setLang(getLang()==='zh'?'en':'zh');Save.write();applyI18n();});
for(const id of ['#setBtn','#pauseSet'])$(id).addEventListener('click',()=>{Snd.init();Snd.click();showSettings(true);});
$('#setBack').addEventListener('click',()=>{Snd.click();showSettings(false);});
$('#wipe').addEventListener('click',e=>{
  if(e.target.dataset.sure){Save.wipe();location.reload();return;}
  e.target.dataset.sure=1;e.target.textContent=t('wipeConfirm');setTimeout(disarm,4000);
});

addEventListener('mousemove',e=>{
  if(Math.hypot(e.movementX,e.movementY)>6)Pad.setKeyboard();
  if(inp.locked){
    if(!inp.focus)inp.aim-=clamp(e.movementX,-160,160)*.0026*S.sens;inp.pitch=clamp(inp.pitch+clamp(e.movementY,-160,160)*.0018*S.sens,-.05,.75);}
  inp.mx=(e.clientX/innerWidth)*2-1;
});
const inMenu=()=>game.phase==='title'||game.phase==='matchEnd';
const onButton=e=>{const b=e.target.closest('button');return !!b&&b.getClientRects().length>0;};
addEventListener('mousedown',e=>{
  if(inMenu()||game.paused||e.target.closest('#practiceBar'))return;
  Pad.setKeyboard();
  if(!inp.locked&&!game.isPractice)tryLock();
  if(e.button===0)inp.light=true;else if(e.button===2)inp.heavy=true;
});
addEventListener('contextmenu',e=>e.preventDefault());
function toggleFocus(){inp.focus=!inp.focus;ui.focus.classList.toggle('on',inp.focus);ui.focus.textContent=t(inp.focus?'focusedHint':'focusHint');}
addEventListener('keydown',e=>{
  if(e.repeat)return;const k=e.code;inp.keys[k]=true;Pad.setKeyboard();
  if(k==='KeyM')toggleMute();
  if(k==='Escape'&&isOpen('#settings')){showSettings(false);return;}
  if(inMenu()){
    if(isOpen('#settings'))return;
    if(isOpen('#lists')){if(k==='Enter'&&!onButton(e)){e.preventDefault();$('#listsGo').click();}if(k==='Escape')game.toTitle();return;}
    if((k==='Enter'||k==='KeyR')&&game.phase==='matchEnd'&&!onButton(e)){e.preventDefault();again();}
    if(k==='Escape'&&game.phase==='matchEnd')game.toTitle();
    if(k==='Enter'&&game.phase==='title'&&!isOpen('#how')&&!onButton(e)){e.preventDefault();begin();}
    return;
  }
  if(k==='KeyP'){setPause(!game.paused);if(!game.paused&&!game.isPractice)tryLock();}
  if(game.paused)return;
  if(game.isPractice&&game.phase==='fight'){
    const dIdx=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'].indexOf(k);
    if(dIdx>=0){setDrill(DRILLS[dIdx][0]);return;}
    if(k==='KeyG'){togglePracticeGuide();return;}
    if(k==='KeyI'){practice.infStam=!practice.infStam;player?.applyModifiers({mods:{infStam:practice.infStam,showGuide:practice.guide}});renderPracticeBar();return;}
    if(k==='KeyR'){resetPractice();return;}
    if(k==='Tab'){e.preventDefault();togglePracticeCursor();return;}
  }
  if(['Space','ShiftLeft','ShiftRight','KeyW','KeyA','KeyS','KeyD','Tab'].includes(k))e.preventDefault();
  if(k==='Space')inp.blockPressed=true;
  if(k==='ShiftLeft'||k==='ShiftRight')inp.dodge=true;
  if(k==='KeyJ')inp.light=true;if(k==='KeyK')inp.heavy=true;
  if(k==='KeyQ'||k==='Tab')toggleFocus();
});
addEventListener('keyup',e=>{inp.keys[e.code]=false;});
function pauseOnHide(){
  inp.keys={};inp.light=inp.heavy=inp.dodge=inp.blockPressed=false;Pad.clearLatch();
  if((game.phase==='fight'||game.phase==='intro'||game.phase==='roundEnd')&&!DEMO)setPause(true);
  else Snd.suspend();
}
addEventListener('blur',pauseOnHide);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pauseOnHide();
  else{last=performance.now();if(!game.paused)Snd.resume();}
});
function fight(){if(!game.isPractice)tryLock();setPause(false);game.startMatch();}
function begin(){Snd.init();Snd.click();if(game.mode==='lists')enterLists();else fight();}
function again(){Snd.init();Snd.click();if(game.bout)showLists(shown);else fight();}
$('#begin').addEventListener('click',begin);$('#again').addEventListener('click',again);$('#onward').addEventListener('click',again);
$('#menu').addEventListener('click',()=>{Snd.click();game.toTitle();});
$('#howBtn').addEventListener('click',()=>{Snd.init();Snd.click();$('#how').classList.remove('hidden');});
$('#howBack').addEventListener('click',()=>{Snd.click();$('#how').classList.add('hidden');});
for(const id of ['#diffs','#diffs2'])$(id).addEventListener('click',e=>{const d=e.target.dataset.d;if(!d)return;game.diff=d;Snd.init();Snd.click();syncDiffButtons();remember();});

function playerIntent(dt){
  const I=player.intent,k=inp.keys,gp=Pad.state,gc=Pad.consumeCombat(),toE=Math.atan2(enemy.pos.x-player.pos.x,enemy.pos.z-player.pos.z);
  if(inp.focus&&enemy.state!=='dead')inp.aim+=angDiff(inp.aim,toE)*(1-Math.exp(-12*dt));
  else{
    if(Math.abs(gp.rx)>.01)inp.aim-=gp.rx*2.6*S.sens*dt;
    else if(!inp.locked&&Math.abs(inp.mx)>.14)inp.aim-=Math.sign(inp.mx)*(Math.abs(inp.mx)-.14)*3.4*dt;
  }
  if(Math.abs(gp.ry)>.01)inp.pitch=clamp(inp.pitch+gp.ry*1.4*S.sens*dt,-.05,.75);
  const f=clamp((k.KeyW?1:0)-(k.KeyS?1:0)-gp.ly,-1,1),r=clamp((k.KeyD?1:0)-(k.KeyA?1:0)+gp.lx,-1,1),sn=Math.sin(inp.aim),cs=Math.cos(inp.aim);
  let mx=sn*f-cs*r,mz=cs*f+sn*r;const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m;}
  I.mx=mx;I.mz=mz;I.face=inp.aim;I.block=!!(k.Space||k.KeyL||gp.block);
  I.light=inp.light||gc.light;I.heavy=inp.heavy||gc.heavy;I.dodge=inp.dodge||gc.dodge;I.blockPressed=inp.blockPressed||gc.blockPressed;
  if(I.blockPressed&&game.isPractice&&game.enemyTrack.active){
    barPressU=game.enemyTrack.u;barPressSerial=game.enemyTrack.serial;barPressTimer=1.6;
  }
  inp.light=inp.heavy=inp.dodge=inp.blockPressed=false;
}
function padMenuStep(gp){
  const activeId=['#settings','#how','#pause','#lists','#end','#title'].find(id=>isOpen(id));
  if(!activeId)return false;
  if(gp.back){
    if(activeId==='#settings'){showSettings(false);return true;}
    if(activeId==='#how'){$('#how').classList.add('hidden');return true;}
    if(activeId==='#pause'){setPause(false);if(!game.isPractice)tryLock();return true;}
    if(activeId==='#lists'||activeId==='#end'){game.toTitle();return true;}
  }
  const items=Array.from(document.querySelectorAll(`${activeId} button, ${activeId} input[type=range]`)).filter(el=>el.getClientRects().length>0&&!el.disabled);
  if(!items.length)return false;
  let idx=items.indexOf(document.activeElement);
  const dir=gp.dpad.down||gp.dpad.right?1:gp.dpad.up||gp.dpad.left?-1:0;
  if(dir){
    if(idx>=0&&items[idx].tagName==='INPUT'&&(gp.dpad.left||gp.dpad.right)){
      const el=items[idx],s=Number(el.step)||5;
      el.value=clamp(Number(el.value)+(gp.dpad.right?s:-s),Number(el.min),Number(el.max));
      el.dispatchEvent(new Event('input',{bubbles:true}));return false;
    }
    idx=idx<0?0:(idx+dir+items.length)%items.length;items[idx].focus();
  }
  if(gp.confirm){const el=idx>=0?items[idx]:items[0];el.focus();if(el.tagName==='BUTTON'){el.click();return true;}}
  return false;
}
const idle=f=>{const I=f.intent;I.mx=I.mz=0;I.block=I.light=I.heavy=I.dodge=I.blockPressed=I.taunt=false;};

/* ── simulation step ── */
function step(dt){
  game.time+=dt;game.timer+=dt;
  const fight=game.phase==='fight';
  if(fight){if(player.brain)player.brain.update(dt);else playerIntent(dt);enemy.brain.update(dt);}
  else{
    idle(player);idle(enemy);inp.light=inp.heavy=inp.dodge=inp.blockPressed=false;Pad.clearLatch();
    if(game.phase==='intro'||game.phase==='roundEnd'){
      if(!inp.locked&&!player.brain&&Math.abs(inp.mx)>.14&&game.phase==='intro')inp.aim-=Math.sign(inp.mx)*(Math.abs(inp.mx)-.14)*3.4*dt;
      player.intent.face=player.brain?player.yaw:inp.aim;enemy.intent.face=Math.atan2(player.pos.x-enemy.pos.x,player.pos.z-enemy.pos.z);
    }else if(game.phase==='title'){player.intent.face=0;enemy.intent.face=Math.PI;}
  }
  for(const f of [player,enemy]){
    f.pBlade[0].copy(f.blade[0]);f.pBlade[1].copy(f.blade[1]);
    f.update(dt);
  }
  if(player.state!=='dead'&&enemy.state!=='dead'){
    const dx=enemy.pos.x-player.pos.x,dz=enemy.pos.z-player.pos.z,d=Math.hypot(dx,dz)||1e-3,min=.41*(player.root.scale.x+enemy.root.scale.x);
    if(d<min){const push=(min-d)/2;player.pos.x-=dx/d*push;player.pos.z-=dz/d*push;enemy.pos.x+=dx/d*push;enemy.pos.z+=dz/d*push;}
    for(const f of [player,enemy]){
      const r=Math.hypot(f.pos.x,f.pos.z);if(r>ARENA_R){f.pos.x*=ARENA_R/r;f.pos.z*=ARENA_R/r;}
      collideArena(f.pos,.36*f.root.scale.x,f.vel);
    }
  }
  for(const f of [player,enemy]){
    if(f.ragdoll)f.ragdoll.update(dt);else f.animate(dt);
    f.root.updateMatrixWorld(true);
    if(!f.ragdoll)f.readBlade();
  }
  if(fight){
    const [f1,f2]=Math.random()<.5?[player,enemy]:[enemy,player];
    sweep(f1,f2);if(game.phase==='fight')sweep(f2,f1);
    updateArenaMechanics(dt,[player,enemy],{fighting:true,hazardHit});
    updateTelegraph(enemy,player);
    if(game.isPractice){
      for(const f of [player,enemy]){
        if(f.practRecover>0)f.practRecover-=dt;
        else if(f.hp<f.maxHp)f.hp=Math.min(f.maxHp,f.hp+45*dt);
      }
    }
  }else{
    updateArenaMechanics(dt,[player,enemy],{fighting:false,hazardHit});
    clearTelegraph();
  }
  if(game.phase==='intro'){
    if(game.timer>1.5&&!game.gonged){game.gonged=true;Snd.gong();game.banner(t('fightBanner'),'');}
    if(game.timer>2.1){game.phase='fight';game.banner('');}
  }else if(game.phase==='roundEnd'){
    const won=game.winner===player,over=game.score[0]>=3||game.score[1]>=3;
    if(game.timer>1.3&&game.timer<1.3+dt*1.5)game.banner(t(won?'roundWon':'roundLost'),over?'':`${game.score[0]} — ${game.score[1]}`);
    if(game.timer>4.2){if(over)game.endMatch();else{game.round++;game.startRound();}}
  }
}

/* ── per-frame visuals ── */
const camPos=V(0,3,-8),camLook=V(0,1.2,0),_cp=V(),_cl=V(),_co=V(),_a=V();
let camHold=null;
function updateCamera(dt,real){
  if(camHold){camera.position.copy(camHold.p);camera.lookAt(camHold.l);return;}
  const ph=game.phase;
  if(ph==='title'||ph==='matchEnd'){
    game.orbit+=real*.11;const c=ph==='matchEnd'&&game.winner?game.winner.pos:_cl.set(0,0,0);
    _cp.set(c.x+Math.sin(game.orbit)*6.6,2.1+Math.sin(game.orbit*.7)*.5,c.z+Math.cos(game.orbit)*6.6);
    camPos.lerp(_cp,1-Math.exp(-2*real));camLook.lerp(_cl.set(c.x,1.15,c.z),1-Math.exp(-2*real));
  }else{
    const yaw=player.brain?player.yaw:inp.aim;game.camYaw+=angDiff(game.camYaw,yaw)*(1-Math.exp(-(player.brain?3:16)*real));
    const sn=Math.sin(game.camYaw),cs=Math.cos(game.camYaw),dist=3.9*Math.sqrt(player.root.scale.x),pit=inp.pitch;
    const P_=player.ragdoll?player.b.hips.position:player.pos;
    _cp.set(P_.x-sn*dist*Math.cos(pit)-cs*.95,1.7+dist*Math.sin(pit),P_.z-cs*dist*Math.cos(pit)+sn*.95);
    const r=Math.hypot(_cp.x,_cp.z),mx=WALL_R-.9;if(r>mx){_cp.x*=mx/r;_cp.z*=mx/r;}
    _cl.set(P_.x+sn*2.6,1.25-pit*.9,P_.z+cs*2.6);
    if(ph==='roundEnd'&&game.winner===enemy)_cl.lerp(enemy.pos,.5).setY(1.1);
    clipCameraArena(_co.set(P_.x,1.45,P_.z),_cp);
    camPos.lerp(_cp,1-Math.exp(-14*real));camLook.lerp(_cl,1-Math.exp(-14*real));
  }
  const tr=FX.trauma*FX.trauma,tm=performance.now()*.001;
  camera.position.set(camPos.x+Math.sin(tm*61)*tr*.22,camPos.y+Math.sin(tm*73+1)*tr*.2,camPos.z+Math.sin(tm*67+2)*tr*.22);
  camera.lookAt(camLook);camera.rotateZ(Math.sin(tm*53)*tr*.035);
  const fov=56+FX.fovKick;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
}
function updateTimingBar(real){
  const show=game.isPractice&&practice.guide&&game.phase==='fight';
  ui.parryBarWrap.classList.toggle('hidden',!show);
  if(!show)return;
  const tr=game.enemyTrack;
  if(barPressTimer>0&&!game.paused)barPressTimer-=real;
  if(tr.active){
    const wp=(tr.winStartU*100).toFixed(1),gp=((1-tr.winStartU)*100).toFixed(1),hp=(tr.u*100).toFixed(1);
    ui.ptbWind.style.width=wp+'%';
    ui.ptbGold.style.left=wp+'%';ui.ptbGold.style.width=gp+'%';
    ui.ptbHead.style.left=hp+'%';
    const lbl=tr.u>=tr.winStartU?t('ptbWin'):t(tr.kind==='heavy'?'ptbWind':'ptbLight',{ms:Math.round(tr.hitEta*1000)});
    if(lbl!==ptbLastLabel){ui.ptbLabel.textContent=lbl;ptbLastLabel=lbl;}
    if(barPressU!==null&&barPressSerial===tr.serial){
      ui.ptbDot.classList.remove('hidden');ui.ptbDot.style.left=(barPressU*100).toFixed(1)+'%';
    }else if(barPressTimer<=0){
      ui.ptbDot.classList.add('hidden');
    }
  }else{
    ui.ptbHead.style.left='0%';
    if(barPressTimer<=0)ui.ptbDot.classList.add('hidden');
    const lbl=t('ptbIdle');
    if(lbl!==ptbLastLabel){ui.ptbLabel.textContent=lbl;ptbLastLabel=lbl;}
  }
}
function updateHud(real){
  const bar=(el,v,max)=>el.style.transform=`scaleX(${Math.max(0,v)/max})`;
  bar(ui.pHp,player.hp,player.maxHp);bar(ui.pGhost,player.ghost,player.maxHp);bar(ui.pSt,player.stam,player.maxSt);
  bar(ui.eHp,enemy.hp,enemy.maxHp);bar(ui.eGhost,enemy.ghost,enemy.maxHp);bar(ui.eSt,enemy.stam,enemy.maxSt);
  game.vig=Math.max(0,game.vig-real*1.6);
  const low=game.phase==='fight'&&player.hp<player.maxHp*.3?(.25+.12*Math.sin(game.time*5)):0;
  ui.vig.style.opacity=Math.max(game.vig,low);
  if(!game.paused&&tipTimer>0){tipTimer-=real;if(tipTimer<=0)showTip('');}
  updateTimingBar(real);
}
function updateTrails(){
  for(const f of [player,enemy]){
    let s=0,hot=false;
    if(f.state==='attack'){s=f.phase==='active'?1:f.phase==='wind'?(f.st>f.atk.wind-.08?.5:0):Math.max(0,.6-(f.st-f.atk.wind-f.atk.act)*5);hot=f.atk.kind==='heavy'&&!f.atk.charged;if(f.atk.shield)s=0;}
    _a.lerpVectors(f.blade[0],f.blade[1],.35);f.trail.push(_a,f.blade[1],f.ragdoll?0:s,hot);
    const ey=f.root.userData.eyes;
    if(ey){const k=f.state==='attack'&&f.atk.kind==='heavy'&&f.phase==='wind'?1:0;ey.color.setRGB(6+k*14,.5+k*2,.2);}
    const ch=f.root.userData.charge;
    if(ch){const a=f.atk,on=f.state==='attack'&&a.charged&&!f.ragdoll;
      const k=!on?0:f.phase==='wind'?Math.pow(f.st/a.wind,2.2)*.8:f.phase==='active'?1.8:Math.max(0,1.2-(f.st-a.wind-a.act)*5);
      ch.emissiveIntensity+=(k*3.2-ch.emissiveIntensity)*.3;}
  }
}

/* ── main loop ── */
let last=performance.now(),fpsAcc=0,fpsN=0,quality=2,autoQ=true;
function frame(now){
  requestAnimationFrame(frame);
  const real=Math.min(.05,(now-last)/1000);last=now;
  const gp=Pad.poll();
  if(gp.active!==wasPadActive){wasPadActive=gp.active;updateHelpBar(gp.active);ui.help.style.opacity='';}
  if(gp.pause&&!inMenu()&&!isOpen('#settings')&&!isOpen('#how')){
    setPause(!game.paused);if(!game.paused&&!game.isPractice)tryLock();Pad.clearLatch();menuConsumed=true;
  }else if(inMenu()||game.paused||isOpen('#lists')||isOpen('#settings')||isOpen('#how')){
    if(padMenuStep(gp)){Pad.clearLatch();menuConsumed=true;}
  }else if(game.phase==='fight'&&!game.paused){
    if(!menuConsumed)Pad.latchCombat();
    menuConsumed=false;
    if(gp.focus)toggleFocus();
    if(game.isPractice){
      if(gp.dpad.right||gp.dpad.left){
        const cur=DRILLS.findIndex(d=>d[0]===practice.drill);
        setDrill(DRILLS[(cur+(gp.dpad.right?1:-1)+DRILLS.length)%DRILLS.length][0]);
      }
      if(gp.dpad.up)togglePracticeGuide();
      if(gp.dpad.down)resetPractice();
    }
  }
  if(!game.paused){
    let dt=FX.time(real);
    for(let n=Math.ceil(dt/(1/90));n>0&&dt>0;n--){const h=Math.min(dt,1/90);step(h);dt-=h;}
    const sdt=real*(game.phase==='roundEnd'&&game.timer<1.2?.4:1);
    FX.update(sdt,real);updateTrails();
    if(FX.trauma>prevTrauma+.08)Pad.rumble(FX.trauma);
    prevTrauma=FX.trauma;
    Snd.tick(real,game.phase==='fight',1-Math.min(player.hp/player.maxHp,enemy.hp/enemy.maxHp));
  }
  updateEnvironment(real,now*.001);updateCamera(real,real);updateHud(real);
  if(gfx.composer&&gfx.bloomOn)gfx.composer.render();else renderer.render(scene,camera);
  fpsAcc+=real;fpsN++;
  if(fpsAcc>3){const fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;
    if(autoQ&&fps<38&&quality>0)applyQuality(quality-1);}
}
applyI18n();syncDiffButtons();game.pips();setQuality(S.quality);
window.__booted=true;
if(DEMO)begin();
requestAnimationFrame(frame);
