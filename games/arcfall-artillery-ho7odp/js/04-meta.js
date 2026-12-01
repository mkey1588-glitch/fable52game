/* Arcfall · Profile, wardrobe, campaign, challenges, missions, achievements, results screen, tutorial. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- profile, wardrobe, campaign, challenges ---------- */
let PF={coins:0,wins:0,losses:0,camp:0,chal:{},own:{},eq:{},pick:'bulwark',ts:0};
function loadPF(){try{const r=localStorage.getItem('arcfall.v1');if(r)PF=Object.assign(PF,JSON.parse(r));}catch(e){}if(!PF.name)PF.name='Player '+Math.floor(10+Math.random()*90);}
function savePF(){PF.ts=Date.now();try{localStorage.setItem('arcfall.v1',JSON.stringify(PF));}catch(e){}if(typeof acctSync==='function')acctSync(); /* signed in: also saved online (11-social.js) */}
const HUES=[{id:0,name:'Classic',cost:0},{id:55,name:'Meadow',cost:150},{id:150,name:'Lagoon',cost:150},{id:250,name:'Berry',cost:150}];
const HATS=[{id:'',name:'No hat',cost:0},{id:'party',name:'Party hat',cost:120},{id:'flower',name:'Flower',cost:120},{id:'prop',name:'Propeller cap',cost:180},{id:'top',name:'Top hat',cost:200},{id:'halo',name:'Halo',cost:250},{id:'crown',name:'Crown',cost:350}];
const HATPOS={bulwark:[.744,.48],zephyr:[.63,.19],delver:[.46,.09],volt:[.46,.29],glacier:[.66,.22],ricochet:[.65,.10],vortex:[.51,.27],leech:[.41,.22],cinder:[.80,.44],tidal:[.767,.418],quill:[.74,.44],mason:[.50,.085],mirage:[.585,.14],comet:[.586,.227],anchor:[.52,.03],seedling:[.66,.22],prism:[.78,.2],magnet:[.58,.1],echo:[.6,.24]};
/* difficulty and rewards from tools/sim/campaign.js (player's side played by the computer at the stage's level):
   win rates 54, 57, 46, 57, 36, 43, 39, 33%; chapter 2: 50, 37, 55, 53, 39, 29%; rewards grow with difficulty and stage number */
const STAGES=[
  {name:'First Steps',foe:['bulwark'],map:'rolling',theme:'meadow',diff:0,reward:100},
  {name:'Frozen Lake',foe:['glacier'],map:'rolling',theme:'frost',diff:0,reward:110},
  {name:'The Gap',foe:['vortex'],map:'twin',theme:'meadow',diff:1,reward:130},
  {name:'Thunder Peak',foe:['volt'],map:'peak',theme:'frost',diff:2,wx:'storm',reward:130},
  {name:'Dune Diggers',foe:['delver','ricochet'],foeMul:.5,map:'peak',theme:'dunes',diff:0,reward:170},
  {name:'Broken Sky',foe:['zephyr','leech'],foeMul:.38,map:'shattered',theme:'meadow',diff:1,reward:170},
  {name:'Cinder Bridge',foe:['bulwark','glacier'],foeMul:.4,map:'bridge',theme:'ember',diff:2,reward:190},
  {name:'The Abyss King',foe:['vortex'],boss:true,bossHp:1.35,bossDmg:1,map:'twin',theme:'ember',diff:2,reward:420},
  /* chapter 2: the newer fighters, settings, maps and weather */
  {name:'Neon Nights',foe:['echo'],map:'tower',theme:'neon',diff:1,reward:200},
  {name:'Coral Tide',foe:['anchor','tidal'],foeMul:.4,map:'tiers',theme:'deep',diff:1,reward:220},
  {name:'Sugar Quake',foe:['seedling'],map:'rolling',theme:'candy',diff:2,wx:'quake',reward:220},
  {name:'Hill of Lights',foe:['prism'],foeMul:1.2,koth:true,map:'peak',theme:'moon',diff:2,reward:240},
  {name:'Floating Grid',foe:['magnet','prism'],foeMul:.3,map:'isles',theme:'neon',diff:2,wx:'eclipse',reward:260},
  {name:'The Lunar Titan',foe:['magnet'],boss:true,bossName:'Lunar Titan',bossHp:1.2,bossDmg:1.05,map:'canyon',theme:'moon',diff:2,reward:500}];
/* the match settings for campaign stage i */
const stageCfg=i=>{const st=STAGES[i];return {mode:'ai',diff:st.diff,best:1,map:st.map,theme:st.theme,weather:'on',wxForce:st.wx,types:[[PF.pick],st.foe.slice()],ai:[false,true],campaign:i,foeMul:st.foeMul,boss:st.boss,bossHp:st.bossHp,bossDmg:st.bossDmg,bossName:st.bossName,koth:st.koth,rule:st.koth?'koth':undefined};};
const CHALS=[
  {id:'oneshot',name:'One Shot',desc:'The target has 220 health. You get one turn.',you:'bulwark',foe:'zephyr',map:'rolling',theme:'meadow',turns:1,foeHp:220,wind:4,reward:60},
  {id:'edge',name:'Mind the Gap',desc:'Throw the target off its island within 3 turns. Damage alone will not do it.',you:'vortex',foe:'bulwark',map:'twin',theme:'meadow',turns:3,foeHp:9999,edge:true,wind:0,reward:90},
  {id:'storm',name:'Ride the Storm',desc:'Use the tornado boost to remove 330 health in 2 turns.',you:'volt',foe:'glacier',map:'rolling',theme:'frost',turns:2,foeHp:330,tornado:true,wind:3,reward:90},
  {id:'dig',name:'Undermine',desc:'The target stands on the bridge. Drop it within 3 turns.',you:'delver',foe:'leech',map:'bridge',theme:'dunes',turns:3,foeHp:9999,mid:true,wind:2,reward:100},
  {id:'gale',name:'Gale Force',desc:'Wind 18, two turns, 280 health to remove.',you:'zephyr',foe:'delver',map:'peak',theme:'meadow',turns:2,foeHp:280,wind:18,reward:120},
  {id:'hook',name:'Overboard',desc:'Drag the target off its island with Grapple within 3 turns.',you:'anchor',foe:'bulwark',map:'twin',theme:'deep',turns:3,foeHp:9999,edge:true,wind:0,reward:110},
  {id:'reverb',name:'Double Tap',desc:'Remove 330 health in 2 turns. Reverb hits once now and once when the next turn starts.',you:'echo',foe:'glacier',map:'rolling',theme:'neon',turns:2,foeHp:330,wind:3,reward:110},
  {id:'spectrum',name:'Light Show',desc:'Your super is ready. Remove 420 health in 2 turns.',you:'prism',foe:'leech',map:'rolling',theme:'moon',turns:2,foeHp:420,wind:6,ss:true,reward:120}];
const SKINC={};
function skinned(type,hue){
  const im=SPR[type];if(!hue||!im)return im;const k=type+hue;if(SKINC[k])return SKINC[k];
  const c=mk(im.width,im.height),g=c.getContext('2d');
  try{g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),a=d.data,r=hue*Math.PI/180,co=Math.cos(r),si=Math.sin(r);
    const m=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,.213-co*.213+si*.143,.715+co*.285+si*.140,.072-co*.072-si*.283,.213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072];
    for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const R=a[i],G2=a[i+1],B=a[i+2];a[i]=R*m[0]+G2*m[1]+B*m[2];a[i+1]=R*m[3]+G2*m[4]+B*m[5];a[i+2]=R*m[6]+G2*m[7]+B*m[8];}
    g.putImageData(d,0,0);}
  catch(e){try{g.clearRect(0,0,c.width,c.height);g.filter='hue-rotate('+hue+'deg)';g.drawImage(im,0,0);g.filter='none';}catch(e2){return im;}}
  return SKINC[k]=c;
}
function drawHat(g,id,x,y,u,t){
  g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';const ol=w=>{g.strokeStyle=OL;g.lineWidth=w||u*.15;g.stroke();},fo=(c,w)=>{g.fillStyle=c;g.fill();ol(w);};
  if(id==='party'){g.rotate(-.12);g.beginPath();g.moveTo(-u*.55,0);g.lineTo(u*.05,-u*1.5);g.lineTo(u*.6,0);g.closePath();fo('#ff6b8a');g.save();g.clip();g.strokeStyle='#fff27a';g.lineWidth=u*.16;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-u,-u*.25-i*u*.4);g.lineTo(u,-u*.5-i*u*.4);g.stroke();}g.restore();g.beginPath();g.arc(u*.05,-u*1.5,u*.22,0,TAU);fo('#fff27a');}
  else if(id==='flower'){for(let i=0;i<5;i++){const a=i*TAU/5+t*.5;g.beginPath();g.arc(Math.cos(a)*u*.36,-u*.35+Math.sin(a)*u*.36,u*.28,0,TAU);fo('#ff9ac8',u*.1);}g.beginPath();g.arc(0,-u*.35,u*.22,0,TAU);fo('#ffd93c',u*.1);}
  else if(id==='prop'){g.beginPath();g.moveTo(-u*.75,0);g.arc(0,0,u*.75,Math.PI,0);g.closePath();fo('#ff5a4a');rr(g,u*.05,-u*.16,u*1,u*.26,u*.13);fo('#3db4ff');g.beginPath();g.moveTo(0,-u*.75);g.lineTo(0,-u*1.05);ol(u*.12);g.beginPath();g.ellipse(0,-u*1.08,Math.max(u*.14,Math.abs(Math.cos(t*14))*u*.95),u*.13,0,0,TAU);fo('#ffd93c',u*.1);}
  else if(id==='top'){g.beginPath();g.ellipse(0,0,u*.98,u*.22,0,0,TAU);fo('#2b3060');rr(g,-u*.58,-u*1.15,u*1.16,u*1.15,u*.1);fo('#2b3060');g.fillStyle='#ff5a4a';g.fillRect(-u*.58,-u*.42,u*1.16,u*.24);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-u*.42,-u*1.02,u*.16,u*.5);}
  else if(id==='halo'){const yy=-u*.8+Math.sin(t*3)*u*.07;g.shadowColor='#fff27a';g.shadowBlur=10;g.beginPath();g.ellipse(0,yy,u*.75,u*.2,0,0,TAU);g.strokeStyle=OL;g.lineWidth=u*.38;g.stroke();g.strokeStyle='#ffe14a';g.lineWidth=u*.2;g.stroke();g.shadowBlur=0;}
  else if(id==='crown'){g.beginPath();g.moveTo(-u*.72,0);g.lineTo(-u*.84,-u*.82);g.lineTo(-u*.36,-u*.42);g.lineTo(0,-u*1.02);g.lineTo(u*.36,-u*.42);g.lineTo(u*.84,-u*.82);g.lineTo(u*.72,0);g.closePath();fo('#ffd93c');g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-u*.6,-u*.14,u*1.2,u*.1);for(const q of[[-u*.84,-u*.82,'#ff5a4a'],[0,-u*1.02,'#3db4ff'],[u*.84,-u*.82,'#ff5a4a']]){g.beginPath();g.arc(q[0],q[1],u*.14,0,TAU);fo(q[2],u*.09);}}
  g.restore();
}
const hideAll=()=>document.querySelectorAll('.overlay').forEach(o=>o.classList.add('hidden'));
function show(id){if(id==='home')stopMusic();hideAll();if(id!=='over')$('coach').classList.add('hidden');$(id).classList.remove('hidden');if(id==='home')refreshHome();else if(id==='camp')renderCamp();else if(id==='chal')renderChal();else if(id==='ward')renderWard();else if(id==='online')renderOnline();else if(id==='prof')renderProf();}
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
function refreshHome(){
  $('goTut').classList.toggle('fresh',!PF.tut);if($('goProf'))$('goProf').classList.toggle('fresh',claimable());
  $('hCoins').textContent=String(PF.coins);$('coinN').textContent=String(PF.coins);$('hRec').textContent=PF.wins+' wins · '+PF.losses+' losses';
  $('hProg').textContent='Campaign '+Math.min(PF.camp,STAGES.length)+'/'+STAGES.length+' · Challenges '+Object.keys(PF.chal).length+'/'+CHALS.length;
  if(typeof renderHomeAcct==='function')renderHomeAcct();
}
function fighterCards(box,sel,onPick){
  box.textContent='';
  Object.keys(VEH).forEach(type=>{const b=el('button','card'+(sel===type?' on':''));b.type='button';b.style.setProperty('--pc',TEAM[0]);b.title=VEH[type].desc;
    const c=mk(180,150),g=c.getContext('2d'),e=PF.eq[type]||{};g.translate(90,142);g.scale(1.75,1.75);drawVehicle(g,{type,team:0,angle:32,tilt:0,facing:1,t:0,roll:0,recoil:0,hue:e.hue,hat:e.hat});
    b.appendChild(c);b.appendChild(el('b','',VEH[type].name));b.addEventListener('click',()=>onPick(type));box.appendChild(b);});
}
function renderCamp(){
  fighterCards($('campPick'),PF.pick,t=>{PF.pick=t;savePF();renderCamp();});
  const box=$('campList');box.textContent='';
  STAGES.forEach((st,i)=>{const done=i<PF.camp,open=i<=PF.camp,b=el('button','shopitem');b.type='button';b.disabled=!open;
    b.appendChild(el('b','',(i+1)+'. '+st.name+(st.boss?' · BOSS':'')+(st.koth?' · HILL':'')+(i===8?' · CHAPTER 2':'')));b.appendChild(el('em','',done?'cleared':open?st.reward+' coins':'locked'));
    b.appendChild(el('span','','vs '+st.foe.map(f=>VEH[f].name).join(' and ')+' · '+SHAPES[st.map]+' · '+THEMES[st.theme].name+' · '+['Easy','Normal','Hard'][st.diff]));
    b.addEventListener('click',()=>startMatch(stageCfg(i)));box.appendChild(b);});
}
function renderChal(){
  const box=$('chalList');box.textContent='';
  CHALS.forEach(c=>{const done=!!PF.chal[c.id],b=el('button','shopitem');b.type='button';
    b.appendChild(el('b','',c.name));b.appendChild(el('em','',done?'cleared':c.reward+' coins'));b.appendChild(el('span','',c.desc+' You play '+VEH[c.you].name+'.'));
    b.addEventListener('click',()=>startMatch({mode:'ai',diff:1,best:1,map:c.map,theme:c.theme,weather:'off',crates:false,types:[[c.you],[c.foe]],ai:[false,true],chal:c}));box.appendChild(b);});
}
let wardT=null;
function renderWard(){
  const type=PF.pick,e=PF.eq[type]||(PF.eq[type]={hue:0,hat:''});$('wCoins').textContent=String(PF.coins);
  fighterCards($('wardPick'),type,t=>{PF.pick=t;savePF();renderWard();});
  const list=(box,items,key,ownKey)=>{box.textContent='';items.forEach(it=>{const k=ownKey(it),own=it.cost===0||PF.own[k],on=(e[key]||(key==='hue'?0:''))===it.id,b=el('button','shopitem'+(on?' eq':''));b.type='button';b.disabled=!own&&PF.coins<it.cost;
    b.appendChild(el('b','',it.name));b.appendChild(el('em','',on?'wearing':own?'owned':it.cost+' coins'));
    b.addEventListener('click',()=>{if(!own){if(PF.coins<it.cost)return;PF.coins-=it.cost;PF.own[k]=1;tone(700,1100,.1,'triangle',.08);achNow();}e[key]=it.id;savePF();renderWard();});box.appendChild(b);});};
  list($('wardHue'),HUES,'hue',it=>'hue:'+type+':'+it.id);list($('wardHat'),HATS,'hat',it=>'hat:'+it.id);
}
function wardFrame(t){
  if($('ward').classList.contains('hidden'))return;const c=$('wardCv'),g=c.getContext('2d'),e=PF.eq[PF.pick]||{};
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,420,340);g.fillStyle='#bfeaff';rr(g,0,0,420,340,24);g.fill();g.fillStyle='#7fe05a';rr(g,0,270,420,70,24);g.fill();g.fillRect(0,270,420,30);
  g.translate(210,290);g.scale(3.6,3.6);drawVehicle(g,{type:PF.pick,team:0,angle:30,tilt:0,facing:1,t,roll:0,recoil:0,hue:e.hue,hat:e.hat});
}
function matchEnd(w){
  const cfg=S.cfg,win=mine(w);let gain=0;if(cfg.online&&NET.myTeam<0)return 0; /* spectators earn nothing */
  if(cfg.tut){gain=PF.tut?0:50;PF.tut=1;}
  else if(cfg.online){const r=(M&&M.round)||1;if(win){PF.wins++;gain=r*40+60;}else{PF.losses++;gain=r*20;}}
  else if(cfg.chal){if(win){if(!PF.chal[cfg.chal.id]){PF.chal[cfg.chal.id]=1;gain=cfg.chal.reward;}else gain=10;}}
  else if(cfg.campaign!==undefined){if(win){const i=cfg.campaign;if(i>=PF.camp){PF.camp=i+1;gain=STAGES[i].reward;}else gain=20;PF.wins++;}else{PF.losses++;gain=10;}}
  else if(cfg.mode==='ai'){
    /* quick match: paid per round actually played, scaled by difficulty (half if you lose), plus a win bonus,
       so harder settings earn more per minute and a long lost match still pays something */
    const d=cfg.diff||0,rounds=(M&&M.round)||1,per=[30,50,70][d]||50;
    if(win){PF.wins++;gain=rounds*per+[30,60,100][d];}else{PF.losses++;gain=Math.round(rounds*per/2);}}
  else gain=30;
  lastAch=cfg.tut||cfg.mode==='pvp'?[]:trackMatch(w,win);for(const a of lastAch)gain+=a.rw;
  PF.coins+=gain;savePF();if(win)sfx.win();else sfx.lose();if(gain)setTimeout(()=>sfx.coin(),700);return gain;
}
/* ----- daily missions, lifetime stats, achievements ----- */
/* PF.day = {d: local date, m: [{k, goal, prog, rw, f?, got}], bonus: claimed}; PF.streak counts days in a row;
   PF.fs[type] = {g, w}; PF.tot = {m, dmg, ko, best}; PF.ach[id] = 1 once paid. */
let lastAch=[];
const dayKey=(o)=>{const d=new Date(Date.now()+(o||0)*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const MISS=[
  {k:'play',goal:3,rw:40,t:()=>'Play 3 matches'},
  {k:'win',goal:2,rw:60,t:()=>'Win 2 matches'},
  {k:'dmg',goal:2500,rw:50,t:()=>'Deal 2500 damage'},
  {k:'ko',goal:4,rw:50,t:()=>'Knock out 4 fighters'},
  {k:'online',goal:1,rw:60,t:()=>'Finish an online match'},
  {k:'hard',goal:1,rw:80,t:()=>'Win a match on Hard'},
  {k:'big',goal:1,rw:50,t:()=>'Land a hit of 300 or more'},
  {k:'as',goal:1,rw:60,t:m=>'Win a match as '+(VEH[m.f]||{}).name},
  {k:'raid',goal:1,rw:70,t:()=>'Win a Boss Raid'},
  {k:'hill',goal:1,rw:60,t:()=>'Win a King of the Hill match'},
  {k:'brawl',goal:1,rw:60,t:()=>'Win a Brawl'},
  {k:'newf',goal:1,rw:50,t:()=>'Win with Anchor, Seedling, Prism, Magnet or Echo'}];
const NEWF=['anchor','seedling','prism','magnet','echo'];
function ensureDay(){
  const today=dayKey();if(PF.day&&PF.day.d===today)return;
  PF.streak=PF.lastDay===dayKey(-1)?(PF.streak||0)+1:1;PF.lastDay=today;
  let h=0;for(const ch of today)h=(Math.imul(h,31)+ch.charCodeAt(0))|0;const rnd=()=>{h=(Math.imul(h,1103515245)+12345)|0;return ((h>>>8)&0xffff)/65536;};
  const pool=MISS.slice(),m=[];while(m.length<3){const it=pool.splice(Math.floor(rnd()*pool.length),1)[0];const o={k:it.k,goal:it.goal,rw:it.rw,prog:0,got:0};if(it.k==='as'){const ks=Object.keys(VEH);o.f=ks[Math.floor(rnd()*ks.length)];}m.push(o);}
  PF.day={d:today,m,bonus:0};savePF();
}
const dailyBonus=()=>20+10*Math.min(5,Math.max(0,(PF.streak||1)-1));
const missText=o=>{const it=MISS.find(x=>x.k===o.k);return it?it.t(o):o.k;};
const ACH=[
  {id:'first',name:'First win',desc:'Win any match.',rw:50,ok:()=>PF.wins>=1},
  {id:'win10',name:'Ten up',desc:'Win 10 matches.',rw:100,ok:()=>PF.wins>=10},
  {id:'win50',name:'Veteran',desc:'Win 50 matches.',rw:300,ok:()=>PF.wins>=50},
  {id:'hard',name:'Hard as nails',desc:'Win a quick match on Hard.',rw:100,ok:()=>!!PF.hardWin},
  {id:'camp',name:'Campaign cleared',desc:'Finish both chapters of the campaign.',rw:200,ok:()=>PF.camp>=STAGES.length},
  {id:'chal',name:'Puzzle master',desc:'Clear every challenge.',rw:200,ok:()=>Object.keys(PF.chal).length>=CHALS.length},
  {id:'online',name:'Out in the world',desc:'Win an online match.',rw:100,ok:()=>!!PF.onWin},
  {id:'roster',name:'Full roster',desc:'Win a match with every fighter.',rw:400,ok:()=>Object.keys(VEH).every(k=>PF.fs&&PF.fs[k]&&PF.fs[k].w>0)},
  {id:'big',name:'Heavy hitter',desc:'Deal 400 or more with one shot.',rw:100,ok:()=>PF.tot&&PF.tot.best>=400},
  {id:'dmg',name:'Demolition',desc:'Deal 1500 damage in one match.',rw:100,ok:()=>!!PF.bigMatch},
  {id:'ko3',name:'Clean sweep',desc:'Knock out 3 fighters in one match.',rw:150,ok:()=>!!PF.ko3},
  {id:'hats',name:'Hat collector',desc:'Own 3 hats.',rw:80,ok:()=>HATS.filter(h=>h.cost&&PF.own['hat:'+h.id]).length>=3},
  {id:'streak',name:'Regular',desc:'Play on 7 days in a row.',rw:150,ok:()=>(PF.streak||0)>=7},
  {id:'raid',name:'Titan slayer',desc:'Win a Boss Raid.',rw:120,ok:()=>!!PF.raidWin},
  {id:'hill',name:'King of the hill',desc:'Win a King of the Hill match.',rw:100,ok:()=>!!PF.hillWin},
  {id:'brawl',name:'Last one standing',desc:'Win a Brawl.',rw:100,ok:()=>!!PF.brawlWin},
  {id:'newblood',name:'New blood',desc:'Win a match with each of Anchor, Seedling, Prism, Magnet and Echo.',rw:200,ok:()=>NEWF.every(k=>PF.fs&&PF.fs[k]&&PF.fs[k].w>0)},
  {id:'ch2',name:'Chapter two',desc:'Clear the Abyss King and open chapter 2.',rw:100,ok:()=>PF.camp>=8}];
/* pays for newly met achievements and returns them */
function checkAch(){PF.ach=PF.ach||{};const got=[];for(const a of ACH)if(!PF.ach[a.id]&&a.ok()){PF.ach[a.id]=1;got.push(a);}return got;}
/* outside a match (wardrobe, daily streak) the coins go straight in and a toast says so */
function achNow(){const got=checkAch();if(!got.length)return;for(const a of got)PF.coins+=a.rw;savePF();toast(got.map(a=>'Achievement: '+a.name+' +'+a.rw).join(' · '));sfx.coin();}
function toast(t){const e=$('toast');if(!e)return;e.textContent=t;e.classList.remove('hidden');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.add('hidden'),3200);}
function trackMatch(w,win){
  ensureDay();const cfg=S.cfg,on=!!cfg.online,team=on?NET.myTeam:0,st=((S.m&&S.m.st)||S.st)[team]||{dmg:0,ko:0,best:0};
  const types=on?S.vehicles.filter(v=>isLocal(v)&&!v.decoy).map(v=>v.type):(cfg.types&&cfg.types[0])||[];
  PF.fs=PF.fs||{};for(const t of new Set(types)){const f=PF.fs[t]||(PF.fs[t]={g:0,w:0});f.g++;if(win)f.w++;}
  const T=PF.tot||(PF.tot={m:0,dmg:0,ko:0,best:0});T.m++;T.dmg+=Math.round(st.dmg);T.ko+=st.ko;T.best=Math.max(T.best,Math.round(st.best));
  const hard=win&&cfg.mode==='ai'&&cfg.diff===2&&cfg.campaign===undefined&&!cfg.chal;
  if(win&&cfg.rule==='raid')PF.raidWin=1;if(win&&cfg.koth)PF.hillWin=1;if(win&&cfg.ffa)PF.brawlWin=1;
  if(hard)PF.hardWin=1;if(win&&on)PF.onWin=1;if(st.dmg>=1500)PF.bigMatch=1;if(st.ko>=3)PF.ko3=1;
  for(const o of PF.day.m){if(o.prog>=o.goal)continue;
    const add={play:1,win:win?1:0,dmg:Math.round(st.dmg),ko:st.ko,online:on?1:0,hard:hard?1:0,big:st.best>=300?1:0,as:win&&types.includes(o.f)?1:0,raid:win&&cfg.rule==='raid'?1:0,hill:win&&cfg.koth?1:0,brawl:win&&cfg.ffa?1:0,newf:win&&types.some(t=>NEWF.includes(t))?1:0}[o.k]||0;
    o.prog=Math.min(o.goal,o.prog+add);}
  return checkAch();
}
function claimMiss(i){ensureDay();const o=PF.day.m[i];if(!o||o.got||o.prog<o.goal)return;o.got=1;PF.coins+=o.rw;savePF();sfx.coin();renderProf();refreshHome();}
function claimBonus(){ensureDay();if(PF.day.bonus)return;PF.day.bonus=1;PF.coins+=dailyBonus();savePF();sfx.coin();achNow();renderProf();refreshHome();}
const claimable=()=>{ensureDay();return !PF.day.bonus||PF.day.m.some(o=>o.prog>=o.goal&&!o.got);};
function renderProf(){
  ensureDay();$('pCoins').textContent=String(PF.coins);
  const d=$('profDaily');d.textContent='';
  const b=el('button','shopitem'+(PF.day.bonus?' eq':''));b.type='button';b.disabled=!!PF.day.bonus;
  b.appendChild(el('b','','Daily bonus · day '+(PF.streak||1)+' in a row'));b.appendChild(el('em','',PF.day.bonus?'claimed':'+'+dailyBonus()+' coins'));
  b.appendChild(el('span','','Come back tomorrow for more; the bonus grows each day in a row, up to 70.'));b.addEventListener('click',claimBonus);d.appendChild(b);
  PF.day.m.forEach((o,i)=>{const done=o.prog>=o.goal,x=el('button','shopitem'+(o.got?' eq':''));x.type='button';x.disabled=!done||!!o.got;
    x.appendChild(el('b','',missText(o)));x.appendChild(el('em','',o.got?'claimed':done?'CLAIM +'+o.rw:o.rw+' coins'));
    const bar=el('i','mbar');const fill=el('i');fill.style.width=Math.round(100*o.prog/o.goal)+'%';bar.appendChild(fill);x.appendChild(bar);
    x.appendChild(el('span','',o.prog+' / '+o.goal));x.addEventListener('click',()=>claimMiss(i));d.appendChild(x);});
  const T=PF.tot||{m:0,dmg:0,ko:0,best:0},s=$('profStats');s.textContent='';
  for(const [k,v] of [['Matches',Math.max(T.m,PF.wins+PF.losses)],['Wins',PF.wins],['Losses',PF.losses],['Damage dealt',T.dmg],['Knockouts',T.ko],['Best hit',T.best]]){const c=el('div','pstat');c.appendChild(el('b','',String(v)));c.appendChild(el('span','',k));s.appendChild(c);}
  /* fighter records: the fighters you have played, most played first; the rest in one line */
  const f=$('profFighters');f.textContent='';const fs=PF.fs||{},played=Object.keys(VEH).filter(k=>fs[k]&&fs[k].g).sort((a,b)=>fs[b].g-fs[a].g),rest=Object.keys(VEH).filter(k=>!played.includes(k));
  for(const k of played){const r=fs[k],row=el('div','pfrow');const n=el('b','',VEH[k].name);n.dataset.notr='1';row.appendChild(n);
    const bar=el('i','mbar');const fill=el('i');fill.style.width=Math.round(100*r.w/r.g)+'%';bar.appendChild(fill);row.appendChild(bar);row.appendChild(el('span','',r.w+'/'+r.g+' won'));f.appendChild(row);}
  if(rest.length){const p=el('p','pfrest');p.appendChild(el('b','','Not played yet: '));const t=el('span','',rest.map(k=>VEH[k].name).join(', '));t.dataset.notr='1';p.appendChild(t);f.appendChild(p);}
  $('profFN').textContent=played.length+'/'+Object.keys(VEH).length;
  const a=$('profAch');a.textContent='';PF.ach=PF.ach||{};
  for(const x of ACH){const c=el('div','pach'+(PF.ach[x.id]?' on':''));c.appendChild(el('b','',x.name));c.appendChild(el('span','',x.desc));c.appendChild(el('em','',PF.ach[x.id]?'done':'+'+x.rw));a.appendChild(c);}
  $('profAchN').textContent=Object.keys(PF.ach).length+'/'+ACH.length;
}
/* ---------- results screen ---------- */
let RES=null,CONF=[];
function showResult(w,game,st,names){
  const won=game.cfg.online||game.cfg.mode==='ai'?mine(w):!!w;
  if(st.length>2){const me=game.cfg.online?Math.max(0,NET.myTeam):0,o=newSt();for(let i=0;i<st.length;i++){if(i===me)continue;const b=st[i];o.dmg+=b.dmg;o.atk+=b.atk;o.hit+=b.hit;o.ko+=b.ko;o.best=Math.max(o.best,b.best);}st=[st[me],o];names=['You','Rivals'];}
  const team=w?w.team:-1,who=game.vehicles.filter(v=>!v.decoy&&(team<0||v.team===team));
  RES={who:who.map(v=>({type:v.type,team:v.team,hue:v.hue,hat:v.hat})),won,draw:!w,t0:null,theme:game.cfg.theme};
  $('overRes').classList.toggle('lost',!!w&&!won);
  const box=$('overStats');box.textContent='';
  const head=(txt,cls)=>{const e=el('span','h'+(cls?' '+cls:''),txt);box.appendChild(e);};
  head('');head(names[0],'t0');head(names[1],'t1');
  const acc=x=>x.atk?Math.round(100*x.hit/x.atk):0;
  const rows=[['Damage dealt',x=>Math.round(x.dmg),x=>String(Math.round(x.dmg))],['Best hit',x=>x.best,x=>String(Math.round(x.best))],['Accuracy',acc,x=>x.atk?acc(x)+'%':'–'],['Knockouts',x=>x.ko,x=>String(x.ko)]];
  for(const [name,val,fmt] of rows){
    box.appendChild(el('span','',name));
    const a=val(st[0]),b=val(st[1]);
    box.appendChild(el('b',a>b?'top':'',fmt(st[0])));box.appendChild(el('b',b>a?'top':'',fmt(st[1])));
  }
  CONF=[];if(won)confettiBurst();
}
function confettiBurst(){
  const cols=['#ff6b4a','#ffd23c','#5fe0a0','#3db4ff','#ff9ac8','#fff'];
  for(let i=0;i<140;i++){const left=i%2===0;CONF.push({x:left?-.02:1.02,y:.75+Math.random()*.2,vx:(left?1:-1)*(.25+Math.random()*.45),vy:-(.75+Math.random()*.6),r:Math.random()*6.28,vr:rand(-9,9),s:rand(5,10),c:cols[i%cols.length],d:Math.random()*.5});}
}
function overFrame(t,dt){
  if($('over').classList.contains('hidden')){if(CONF.length)CONF=[];return;}
  /* winner portrait: fighters hop on a little stage; a loss leaves them standing still */
  if(RES){
    if(RES.t0===null)RES.t0=t;const a=t-RES.t0,c=$('overCv'),g=c.getContext('2d'),Wc=c.width,Hc=c.height;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,Wc,Hc);
    const sky=g.createLinearGradient(0,0,0,Hc);sky.addColorStop(0,RES.won||RES.draw?'#7fd4ff':'#8fa4c8');sky.addColorStop(1,RES.won||RES.draw?'#e3f7ff':'#cdd6e6');g.fillStyle=sky;g.fillRect(0,0,Wc,Hc);
    if(RES.won){g.save();g.translate(Wc/2,Hc*.62);g.rotate(a*.25);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(Wc,-34);g.lineTo(Wc,34);g.closePath();g.fill();}g.restore();}
    g.fillStyle='#7fe05a';g.beginPath();g.ellipse(Wc/2,Hc+30,Wc*.62,78,0,0,TAU);g.fill();g.strokeStyle=OL;g.lineWidth=4;g.stroke();
    const n=RES.who.length,sc=n>2?1.9:n>1?2.3:2.9;
    RES.who.forEach((o,i)=>{const x=Wc/2+(i-(n-1)/2)*(Wc/(n+.6)),hop=RES.won?Math.max(0,Math.sin(a*6+i*1.3))*16:0;
      g.save();g.translate(x,Hc-44-hop);g.scale(sc,sc);drawVehicle(g,{type:o.type,team:o.team,angle:RES.won?50:12,tilt:0,facing:x<Wc/2-4?1:x>Wc/2+4?-1:1,t:a*1.4,roll:0,recoil:0,hue:o.hue,hat:o.hat});g.restore();});
  }
  /* confetti, in viewport fractions so it fills any window */
  const cc=$('confetti'),dpr=Math.min(2,window.devicePixelRatio||1),cw=innerWidth,ch=innerHeight;
  if(cc.width!==Math.round(cw*dpr)||cc.height!==Math.round(ch*dpr)){cc.width=Math.round(cw*dpr);cc.height=Math.round(ch*dpr);}
  const g=cc.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
  if(!CONF.length)return;
  for(const p of CONF){if(p.d>0){p.d-=dt;continue;}p.vy+=.9*dt;p.vx*=1-.6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    g.save();g.translate(p.x*cw,p.y*ch);g.rotate(p.r);g.scale(1,Math.cos(p.r*1.7));g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);g.restore();}
  CONF=CONF.filter(p=>p.y<1.1);
}
/* ---------- tutorial ---------- */
/* each step: title, text (may hold <kbd>), optional enter(), and either done() (advances by itself) or next:true (a Next button) */
const TUT=[
  {t:'Welcome to Arcfall',x:'You are Bulwark, on the left. The fighter on the right is a practice target: it never shoots back, so take your time.',next:true},
  {t:'Aim',x:'Press <kbd>↑</kbd> and <kbd>↓</kbd> to tilt your barrel (on a touch screen, drag from your fighter). Raise it to at least <b>55°</b>.',done:v=>v.angle>=55},
  {t:'Power and fire',x:'Hold <kbd>Space</kbd> (or the HOLD TO FIRE button), watch the power bar fill, and let go to shoot.',enter:()=>{S.tut.a0=S.st[0].atk;},done:()=>S.st[0].atk>S.tut.a0},
  {t:'Hit the target',x:'The dashed line shows where your last shot went, with the angle and power you used. Adjust from it until you hit the target.',enter:()=>{S.tut.h0=S.st[0].hit;},done:()=>S.st[0].hit>S.tut.h0},
  {t:'Wind',x:'Wind now blows against you at <b>8</b>. The badge at the top shows its direction and strength, and every shot drifts with it. Hit the target again.',enter:()=>{S.tut.wind=8;setWind(false);S.tut.h0=S.st[0].hit;},done:()=>S.st[0].hit>S.tut.h0},
  {t:'Move',x:'Press <kbd>←</kbd> and <kbd>→</kbd> to walk. Walking uses fuel, the green strip next to the power readout. Walk a short way.',enter:v=>{S.tut.x0=v.x;},done:v=>Math.abs(v.x-S.tut.x0)>=30},
  {t:'Turn order',x:'Every action adds delay, and whoever has the least goes next. NEXT UP in the top-left shows the queue; the faded portrait shows where the selected shot would put you. Light shots come back sooner.',next:true},
  {t:'Super',x:'Your super is charged: its button glows. Press <kbd>3</kbd>, then fire it at the target.',enter:v=>{v.ss=SSMAX;S.tut.sup=false;S.tut.supDone=false;},done:()=>S.tut.supDone},
  {t:'Items',x:'The bottom row holds items: <kbd>Q</kbd> Dual, <kbd>E</kbd> Teleport, <kbd>R</kbd> Repair, <kbd>T</kbd> Shield. Crates and the between-round shop give you more. That is everything. Good luck!',next:true}
];
function tutGo(i){
  const T=S.tut,v=S.vehicles[0];T.i=i;
  if(i>=TUT.length){$('coach').classList.add('hidden');S.tut=null;sfx.win();gameOver(v);return;}
  const st=TUT[i];if(st.enter)st.enter(v);
  const c=$('coach');c.classList.remove('hidden','pop');void c.offsetWidth;if(i>0)c.classList.add('pop');
  $('coachT').textContent=st.t;$('coachP').innerHTML=st.x;$('coachNext').style.display=st.next?'':'none';
  const d=$('coachDots');d.textContent='';TUT.forEach((_,k)=>d.appendChild(el('i',k<i?'done':k===i?'on':'')));
}
function tutUpdate(){
  const T=S.tut,st=TUT[T.i],v=S.vehicles[0],foe=S.vehicles[1];
  if(st&&st.done&&st.done(v)){S.texts.push({x:v.x,y:v.y-150,text:'NICE!',life:1.2,color:'#5fe0a0',size:26,rot:-.05});sfx.coin();tutGo(T.i+1);}
}
function startTutorial(){startMatch({mode:'ai',diff:0,best:1,map:'rolling',theme:'meadow',weather:'off',crates:false,types:[['bulwark'],['zephyr']],ai:[false,true],tut:true});}
