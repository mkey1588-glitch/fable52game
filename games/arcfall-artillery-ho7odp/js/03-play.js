/* Arcfall · Game flow, vehicles, shots, fighter mechanics, items, crates, weather, computer player. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- game flow ---------- */
const shotOf=v=>VEH[v.type].shots[v.shot];
const after=(d,fn)=>S.timers.push({t:S.time+d,fn});
function newGame(cfg){
  lastCfg=cfg;$('coach').classList.add('hidden');
  S={st:newStN(Math.max(2,cfg.types.length)),tAtk:null,traps:[],wx:null,marks:[],crates:[],props:[],rule:RULES.meadow,gusts:[],burns:[],tw:null,turnN:0,fx:[],dim:0,dimHold:0,freeze:0,slow:0,flash:0,flashCol:'255,255,255',cam:{z:1,x:W/2,y:H/2,tz:1,tx:W/2,ty:H/2,hold:0},skill:null,cut:null,wipe:.55,m:cfg.demo?null:M,cfg,vehicles:[],proj:[],parts:[],fires:[],texts:[],bolts:[],rings:[],timers:[],clouds:[],goo:[],koFx:null,chains:[],windLock:0,fields:[],echoes:[],trees:[],beacons:[],grav:1,wind:{s:0,a:0,x:0,y:0},
     state:'flight',cur:null,timer:0,charging:false,shake:0,banner:null,time:0,ai:null,over:false,after:null,settle:0,moveAcc:0,angAcc:0};
  const shape=cfg.map&&cfg.map!=='random'?cfg.map:pick(Object.keys(SHAPES));
  const tk=cfg.theme&&cfg.theme!=='random'?cfg.theme:pick(Object.keys(THEMES));TH=THEMES[tk];S.rule=RULES[tk];
  initSea();genTerrain(shape);paintBackground();buildClouds();initAmbient();S.mapName=SHAPES[shape]+' · '+TH.name;S.mapKey=shape;S.themeKey=tk;if(!cfg.demo){if(NET.seeding)NET.music=tk;else startMusic(tk);}
  for(let i=0;i<8;i++){const far=i<4;S.clouds.push({x:rand(0,W),y:far?rand(40,200):rand(30,260),s:far?rand(.45,.8):rand(1,1.7),far});}
  const owners=cfg.demo?['Red','Blue']:cfg.ffa?['You'].concat(cfg.types.slice(1).map(t=>VEH[t[0]].name)):cfg.mode==='ai'?['You','Computer']:['Player 1','Player 2'];
  const teams=cfg.types.map(t=>Array.isArray(t)?t:[t]);let id=0;
  for(let i=0;i<teams.length;i++)teams[i].forEach((type,j)=>{
    const two=teams[i].length>1,n=teams[i].length,x0=n>=3?[rand(60,120),rand(200,260),rand(340,400)][j]:two?(j===0?rand(90,180):rand(290,360)):rand(150,300);
    let x=Math.round(cfg.ffa?ffaX(i,teams.length):i===0?x0:W-x0),y=0;for(let tries=0;tries<12;tries++){y=0;while(y<H&&!isSolid(x,y))y++;if(y<H)break;x+=i===0?-12:12;}
    const T=VEH[type],up=S.m&&S.m.up[i]?S.m.up[i]:{armor:0,fuel:0,head:0,dual:0,tele:0,repair:0,shield:0,wind:0,bridge:0,decoy:0},hp0=Math.round(T.hp*(1+up.armor*.1));
    const pid=cfg.pids?cfg.pids[i][j]:undefined,pname=cfg.names?cfg.names[i][j]:undefined,own=cfg.online?(pid===NET.me?'You':pname):owners[i];
    S.vehicles.push({id:id++,team:i,pid,pname,name:cfg.online?own:two?T.name:owners[i],owner:own,type,x,y,hp:hp0,maxhp:hp0,moveMax:Math.round(T.move*(1+up.fuel*.3)),vx:0,fx:0,air:false,cy:26,rad:24,scale:1,shield:0,hue:cfg.look?((cfg.look[i]||[])[j]||{}).hue||0:!cfg.demo&&!cfg.ai[i]?(PF.eq[type]||{}).hue||0:0,hat:cfg.look?((cfg.look[i]||[])[j]||{}).hat||'':!cfg.demo&&!cfg.ai[i]?(PF.eq[type]||{}).hat||'':'',facing:i===0?1:-1,angle:45,power:0,lastPower:null,
      ps:{dmg:0,best:0,ko:0,atk:0,hit:0},delay:0,ss:Math.min(SSMAX,up.head),ssUsed:false,shot:0,items:{dual:1+up.dual,tele:1+up.tele,repair:1+up.repair,shield:1+up.shield,wind:up.wind,bridge:up.bridge,decoy:up.decoy,od:up.od||0,beacon:up.beacon||0,lock:up.lock||0},dual:false,tele:false,alive:true,isAI:!!cfg.ai[i]||!!(cfg.aiSeats&&cfg.aiSeats[i]&&cfg.aiSeats[i][j])||!!(cfg.bots&&pid!==undefined&&cfg.bots.includes(pid)),vy:0,falling:false,moveLeft:0,hurtT:0,recoil:0});
  });
  S.two=teams[0].length>1||teams[1].length>1;
  if(S.m){S.m.round++;S.m.earned=[0,0];for(const u of S.m.up){u.dual=0;u.tele=0;u.repair=0;u.shield=0;u.wind=0;u.bridge=0;u.decoy=0;u.od=0;u.beacon=0;u.lock=0;}}
  if(cfg.foeMul)for(const v of S.vehicles)if(v.team===1)v.maxhp=v.hp=Math.round(v.hp*cfg.foeMul);
  if(cfg.boss){const b=S.vehicles.find(v=>v.team===1);b.boss=true;b.scale=1.6;b.cy=42;b.rad=38;b.maxhp=b.hp=Math.round(b.hp*(cfg.bossHp||2.6));b.dmgMul=cfg.bossDmg||1.25;b.name=cfg.bossName||'Abyss King';b.hat='crown';}
  if(cfg.chal){const c=cfg.chal,foe=S.vehicles[1];foe.maxhp=foe.hp=c.foeHp;foe.delay=1e7;S.chalN=0;if(c.ss)S.vehicles[0].ss=SSMAX;
    if(c.edge){let gx=null;for(let d=0;d<320&&gx===null;d+=4)for(const sd of[1,-1]){const x=W/2+sd*d;if(groundTop(x)===null){gx=x;break;}}
      if(gx!==null){let x=gx;while(x<W-80&&groundTop(x)===null)x+=2;foe.x=Math.round(x+36);foe.y=groundTop(foe.x)||foe.y;}}
    if(c.mid){foe.x=W/2;const gy=groundTop(W/2);if(gy!==null)foe.y=gy;}
    if(c.tornado)S.tw={x:W/2,gy:H+30,turns:99,fire:false,t:0,a:0,out:false,seed:5};}
  if(cfg.tut){const foe=S.vehicles[1];foe.maxhp=foe.hp=3000;foe.delay=1e7;foe.name='Target';S.tut={i:-1,wind:0,x0:0,sup:false};}
  placeProps();setupModes(cfg);
  setWind(true);
  startTurn(cfg.chal||cfg.tut?S.vehicles[0]:pick(S.vehicles));
  if(cfg.tut)tutGo(0);
}
function setWind(init){
  const w=S.wind;
  if(S.cfg.tut&&S.tut){w.a=Math.PI;w.s=S.tut.wind;w.x=-w.s;w.y=0;return;} /* tutorial: a set headwind */
  if(S.cfg.chal&&S.cfg.chal.wind!==undefined){if(init)w.a=Math.random()<.5?0:Math.PI;w.s=S.cfg.chal.wind;w.x=Math.cos(w.a)*w.s;w.y=0;return;}
  if(init){w.s=rand(0,12);w.a=rand(0,Math.PI*2);}else{w.s=clamp(w.s+rand(-5,5),0,20);w.a+=rand(-.9,.9);}
  w.s=Math.round(w.s);w.x=Math.cos(w.a)*w.s;w.y=Math.sin(w.a)*w.s;
}
function startTurn(v){
  S.turnN++;
  if(S.turnN>40&&!S.cfg.chal&&!S.cfg.tut){if(S.turnN===41)S.skill={name:'Sudden death!',look:'bulwark',t:0,max:2.2,ss:true};for(const o of S.vehicles)if(o.alive&&!o.decoy)hurt(o,60,null);}
  for(const b of S.burns)if(v.alive&&Math.abs(v.x-b.x)<b.r+8&&Math.abs(v.y-b.y)<b.r+30){const hp0=v.hp;hurt(v,60,null);if(b.team>=0&&b.team!==v.team&&!v.decoy){const st=S.st[b.team],dealt=Math.max(0,hp0-Math.max(0,v.hp));st.dmg+=dealt;st.best=Math.max(st.best,dealt);}S.texts.push({x:v.x+10,y:v.y-146,text:'BURNED!',life:1.5,color:'#ff8a2a',size:26,rot:.07});break;}
  for(const b of S.burns)b.turns--;S.burns=S.burns.filter(b=>b.turns>0);
  if(S.tw&&--S.tw.turns<=0)S.tw.out=true;
  if(S.wx&&--S.wx.turns<=0)S.wx.out=true;
  if(!S.tw&&!S.wx&&S.cfg.weather!=='off'&&S.turnN>2&&Math.random()<.27)spawnWeather();
  if(S.wx&&!S.wx.out)weatherTurn();
  if(S.turnN>1&&S.crates.length<2&&S.cfg.crates!==false&&Math.random()<.3)dropCrate();
  startTurnX(v);
  if(S.tut)S.vehicles[1].hp=S.vehicles[1].maxhp; /* tutorial target starts every turn full */
  S.cur=v;v.moveLeft=v.moveMax;v.dual=false;v.tele=false;v.bridge=false;v.power=0; /* a shield stays up until it has soaked its 300 */
  if(!S.cfg.demo)zoomTo(v.x,v.y-70,1.16,.9);
  if(v.shot===2&&v.ss<SSMAX)v.shot=0;
  S.timer=TURN_TIME;S.charging=false;S.moveAcc=0;S.angAcc=0;
  for(const k in held)held[k]=false;for(const p in NET.heldBy)for(const k in NET.heldBy[p])NET.heldBy[p][k]=false;
  S.state=v.isAI?'ai':'aim';
  if(v.isAI)S.ai={phase:'think',t:rand(.7,1.2),dir:1,plan:null};
  S.banner={text:(v.owner==='You'?'YOUR':v.owner.toUpperCase()+"'S")+' TURN'+(S.two?' · '+VEH[v.type].name.toUpperCase():''),life:1.5,color:TEAM[v.team],turn:v.id};
  sfx.turn();
  document.documentElement.style.setProperty('--turn',TEAM[v.team]);
}
function toResolve(v,delay){S.state='flight';S.after={v,delay};S.settle=0;S.charging=false;}
function finishTurn(){
  if(S.tut&&S.tut.sup)S.tut.supDone=true; /* the super's turn has played out */
  if(S.tAtk){const st=S.st[S.tAtk.team];st.atk++;if(S.tAtk.hit)st.hit++;const av=S.vehicles.find(o=>o.id===S.tAtk.v);if(av&&av.ps){av.ps.atk++;if(S.tAtk.hit)av.ps.hit++;}S.tAtk=null;}
  const v=S.after.v;v.delay+=S.after.delay;
  if(v.ssUsed){v.ss=0;v.ssUsed=false;v.shot=0;}else v.ss=Math.min(SSMAX,v.ss+(wxOn('aurora')?2:1));
  const alive=S.vehicles.filter(o=>o.alive&&!o.decoy);
  const teams=new Set(alive.map(o=>o.team));
  if(teams.size<=1){gameOver(alive.length?alive[0]:null);return;}
  if(finishTurnX(v))return;
  if(S.cfg.chal&&++S.chalN>=S.cfg.chal.turns){gameOver(alive.find(o=>o.team===1)||null);return;}
  alive.sort((a,b)=>a.delay-b.delay||((a===v)-(b===v))||((a.team===v.team)-(b.team===v.team)));
  const m=alive[0].delay;for(const o of alive)o.delay-=m;
  if(S.windLock>0)S.windLock--;else setWind(false);
  startTurn(alive[0]);
}
/* per-side match stats for the results screen: damage dealt, best single hit, attacking turns, turns that hurt an enemy, knockouts */
const newSt=()=>({dmg:0,best:0,atk:0,hit:0,ko:0});
function newMatch(cfg){
  const best=cfg.best||1;
  const n=Math.max(2,cfg.types.length),z=()=>Array(n).fill(0);
  M={cfg,best,need:Math.ceil(best/2),wins:z(),gold:z(),earned:z(),last:z(),round:0,bought:Array.from({length:n},()=>[]),
     st:newStN(n),names:cfg.ffa&&cfg.online?cfg.names.map(a=>a[0]):cfg.ffa?['You'].concat(cfg.types.slice(1).map(t=>VEH[t[0]].name)):cfg.rule==='raid'?['Heroes','Titan']:cfg.mode==='ai'?['You','Computer']:['Player 1','Player 2'],up:Array.from({length:n},()=>({armor:0,power:0,fuel:0,head:0,dual:0,tele:0,repair:0,shield:0,wind:0,bridge:0,decoy:0,od:0,beacon:0,lock:0}))};
}
function aiBuy(i){
  const m=M;m.bought[i]=[];
  for(let n=0;n<6;n++){const opts=SHOP.filter(it=>m.gold[i]>=it.cost&&m.up[i][it.k]<it.max);if(!opts.length||Math.random()<.2)break;const it=pick(opts);m.gold[i]-=it.cost;m.up[i][it.k]++;m.bought[i].push(it.name);}
}
function renderShop(){
  const m=M,box=$('shopCols');box.textContent='';
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
  for(let i=0;i<2;i++){
    const col=el('div','shopcol');col.style.setProperty('--pc',TEAM[i]);
    col.appendChild(el('div','lbl',sideName(m,i)));
    const gold=el('div','gold');gold.appendChild(el('b','',String(m.gold[i])));gold.appendChild(el('span','',' gold · earned '+m.last[i]+' this round'));col.appendChild(gold);
    const own=SHOP.filter(it=>m.up[i][it.k]>0).map(it=>it.name+' ×'+m.up[i][it.k]).join(', ');
    if(m.cfg.online&&i!==NET.myTeam){
      const tp=NET.players.filter(q=>q.team===i&&q.connected!==false);col.appendChild(el('p','',tp.length&&tp.every(q=>q.ready)?'Ready for the next round.':'Shopping…'));
      if(own)col.appendChild(el('p','','Has '+own+'.'));
    }else if(m.cfg.ai[i]){
      col.appendChild(el('p','',m.bought[i].length?'Bought '+m.bought[i].join(', ')+'.':'Saved its gold this round.'));
      if(own)col.appendChild(el('p','','Now has '+own+'.'));
    }else{
      const list=el('div','shoplist');
      SHOP.forEach(it=>{const n=m.up[i][it.k],b=el('button','shopitem');b.type='button';b.disabled=m.gold[i]<it.cost||n>=it.max;
        b.appendChild(el('b','',it.name));b.appendChild(el('em','',n>=it.max?'max':it.cost+' gold'));b.appendChild(el('span','',it.desc+(n?' · owned '+n+'/'+it.max:'')));
        b.addEventListener('click',()=>{if(m.gold[i]<it.cost||m.up[i][it.k]>=it.max)return;tone(700,1100,.1,'triangle',.08);if(m.cfg.online&&!NET.host){netSend({t:'buy',k:it.k});return;}m.gold[i]-=it.cost;m.up[i][it.k]++;if(m.cfg.online)netShare();renderShop();});list.appendChild(b);});
      col.appendChild(list);
    }
    box.appendChild(col);
  }
}
function openShop(t,p){
  for(let i=0;i<2;i++)if(M.cfg.ai[i])aiBuy(i);
  if(M.cfg.online&&NET.host&&M.cfg.bots&&M.cfg.bots.length){for(let i=0;i<2;i++)if(M.cfg.pids[i].every(p=>M.cfg.bots.includes(p)))aiBuy(i);netShare();}
  $('shopT').textContent=t;$('shopP').textContent=p+(S.two?' Purchases apply to both of your fighters.':'');
  renderShop();$('shop').classList.remove('hidden');
}
function gameOver(w){
  if(S.cfg.ranked&&!(NET.on&&!NET.host))rankedTally();
  if(NET.on&&NET.host&&S.cfg.online)netSend({t:'end',w:w?w.id:-1,M:JSON.parse(JSON.stringify(M)),st:S.st});
  S.over=true;S.state='over';const game=S;sendStats(w);
  if(S.cfg.demo){setTimeout(()=>{if(S===game)newGame(game.cfg);},2500);return;}
  const m=S.m,ai=S.cfg.mode==='ai',on=!!S.cfg.online;let t,p;
  if(!w){t='DRAW';p='Both sides went down together.';}
  else if(on&&NET.myTeam<0){t=w?String(w.pname||'A player').toUpperCase()+' WINS':'DRAW';p='You watched this one. You can join the next match from the room.';}
  else if(on){t=mine(w)?'VICTORY':'DEFEAT';p=S.two?(mine(w)?'Your team won the round.':'The other team won the round.'):mine(w)?'You won with '+Math.max(0,Math.round(w.hp))+' health left.':(w.pname||'Your opponent')+' won this one.';}
  else if(ai){t=mine(w)?'VICTORY':'DEFEAT';p=!mine(w)?'The computer outlasted you. Watch the wind dial and use the white marker on the power bar to adjust from your last shot.':(S.two?'Your team knocked out both computer fighters.':'You knocked out the computer with '+Math.max(0,Math.round(w.hp))+' health left.');}
  else{t=w.owner.toUpperCase()+' WINS';p=S.two?w.owner+"'s team outlasted the other side.":VEH[w.type].name+' is the last fighter standing.';}
  let final=true;
  if(ai&&w){const c=S.cfg;if(c.ffa)p=mine(w)?'You are the last fighter standing.':w.name+' won the brawl.';else if(c.rule==='raid')p=mine(w)?'Your party brought down the Titan.':'The Titan crushed your party.';else if(S.koth&&S.koth.sc[w.team]>=S.koth.need)p=mine(w)?'You held the hill.':'The computer held the hill.';}
  if(m&&m.st)for(let i=0;i<m.st.length;i++){const a=m.st[i],b=S.st[i];if(!a||!b)continue;a.dmg+=b.dmg;a.atk+=b.atk;a.hit+=b.hit;a.ko+=b.ko;a.best=Math.max(a.best,b.best);}
  if(m){
    if(w)m.wins[w.team]++;
    for(let i=0;i<m.wins.length;i++){const behind=m.wins.length===2?Math.max(0,m.wins[1-i]-m.wins[i]):0;m.last[i]=Math.round(m.earned[i])+ECON.base+(w&&w.team===i?ECON.win:0)+behind*ECON.behind;m.gold[i]+=m.last[i];m.earned[i]=0;}
    final=m.best===1||m.wins[0]>=m.need||m.wins[1]>=m.need;
    if(m.best>1){const sc=m.wins[0]+' – '+m.wins[1];
      if(final){const tw=m.wins[0]>m.wins[1]?0:1;t=on?(tw===NET.myTeam?'MATCH WON':'MATCH LOST'):ai?(tw===0?'MATCH WON':'MATCH LOST'):m.names[tw].toUpperCase()+' WINS THE MATCH';p='Final score '+sc+' after '+m.round+' rounds.';}
      else{t='ROUND '+m.round+' · '+t;p+=' Score '+sc+', first to '+m.need+'.';}}
  }
  let next=false;
  if(final){const win=mine(w),c=S.cfg;
    if(c.tut){t='TUTORIAL COMPLETE';p='You know the basics: angle, power, wind, moving, turn order and supers.';}
    else if(c.chal){t=win?'CHALLENGE CLEARED':'CHALLENGE FAILED';p=win?'You solved "'+c.chal.name+'".':'Out of turns. '+c.chal.desc;}
    else if(c.campaign!==undefined){t=win?'STAGE CLEARED':'STAGE FAILED';p=win?(c.boss&&c.campaign===STAGES.length-1?'The '+(c.bossName||'Abyss King')+' is down. You finished the campaign.':c.boss?'The '+(c.bossName||'Abyss King')+' is down. Chapter 2 is open.':'You beat stage '+(c.campaign+1)+', '+STAGES[c.campaign].name+'.'):'Stage '+(c.campaign+1)+', '+STAGES[c.campaign].name+', got the better of you.';next=win&&c.campaign+1<STAGES.length;}
    const gain=matchEnd(w);if(gain)p+=' You earned '+gain+' coins.';if(on)p+=rankedReport(w,m);if(lastAch.length)p+=' Achievement'+(lastAch.length>1?'s':'')+': '+lastAch.map(a=>a.name).join(', ')+'!';
    if(on){p+=' Head back to the room to play again, with the same fighter or a new one.';hostMatchOver();}}
  setTimeout(()=>{if(S!==game)return;if(final){$('overT').textContent=t;$('overP').textContent=p;showResult(w,game,m&&m.best>1&&m.st?m.st:game.st,game.cfg.tut?['You','Target']:on?[sideName(m,0),sideName(m,1)]:m?m.names:['You','Computer']);$('overNext').style.display=next?'':'none';$('again').textContent=on?'BACK TO ROOM':'PLAY AGAIN';refreshHome();$('over').classList.remove('hidden');}else openShop(t,p);},1100);
}

/* ---------- vehicles ---------- */
let hitLook=null; /* the look of the shot whose blast is being resolved, so numbers and flashes take its colour */
function hurt(v,d,owner){
  if(!v.alive||d<=0)return;
  if(v.shield>0){const ab=Math.min(v.shield,Math.round(d*.7));v.shield-=ab;d-=ab;S.texts.push({x:v.x-14,y:v.y-140,text:'SHIELD -'+ab,life:1.3,color:'#7fe9ff',size:22,rot:-.06});if(d<=0)return;}
  v.hp-=d;v.hurtT=.35;v.hidden=false;v.hurtCol=hitLook;jelly(v,-Math.min(7,2+d/60));
  if(GQ){const C=ELEM[hitLook];gooBurst(v.x,v.y-v.cy,Math.min(14,3+d/30|0),C?[C[0],C[1]]:['#ffffff','#ffd0d0'],240,5,1.1);}
  if(owner&&owner.team!==v.team&&!v.decoy&&S.st){const st=S.st[owner.team],dealt=d+Math.min(0,v.hp);st.dmg+=dealt;st.best=Math.max(st.best,dealt); /* overkill does not count */if(S.tAtk&&S.tAtk.team===owner.team)S.tAtk.hit=true;if(owner.ps){owner.ps.dmg+=dealt;owner.ps.best=Math.max(owner.ps.best,dealt);}}
  if(owner){v.lastBy=owner.team;v.lastByV=owner.id;v.lastT=S.time;if(S.m&&owner.team!==v.team)S.m.earned[owner.team]+=d*ECON.perDmg;}
  S.texts.push({x:v.x+rand(-10,10),y:v.y-124,text:'-'+d,life:1.5,color:d<150?'#fff27a':d<260?'#ffb03a':'#ff5a4a',size:Math.min(60,28+d/9),rot:rand(-.06,.06),dmg:1,el:hitLook});
  if(v.hp<=0){v.hp=0;kill(v,false);}
}
function kill(v,fell){
  if(!v.alive)return;
  /* the tutorial target cannot be knocked out: refill it, and put it back on the ground if it fell */
  if(S.tut&&v.team===1){v.hp=v.maxhp;if(fell){v.x=Math.round(W*.8);const gy=groundTop(v.x);v.y=gy===null?300:gy;v.vx=v.vy=0;v.falling=false;}return;}v.alive=false;v.falling=false;
  if(!v.decoy&&S.st&&v.lastBy!==undefined&&v.lastBy!==v.team){S.st[v.lastBy].ko++;const kv=S.vehicles.find(o=>o.id===v.lastByV);if(kv&&kv.ps&&kv.team!==v.team)kv.ps.ko++;}
  if(v.decoy){burst(v.x,v.y-20,18,'#b0ff7a');S.texts.push({x:v.x,y:v.y-70,text:'POOF',life:1.2,color:'#b0ff7a',size:24});return;}
  if(!S.cfg.demo)sfx.ko();
  if(S.m&&v.lastBy!==undefined&&v.lastBy!==v.team&&S.time-v.lastT<6)S.m.earned[v.lastBy]+=ECON.ko;
  if(!fell){burst(v.x,v.y-10,28,TEAM[v.team]);S.rings.push({x:v.x,y:v.y-10,r:50,life:.5,max:.5});sfx.boom(true);S.shake=Math.max(S.shake,12);}
  S.texts.push({x:v.x,y:Math.min(v.y,H-40)-60,text:fell?'FELL!':'K.O.!',life:2,color:'#ff5a4a',size:52,rot:-.08});
  S.slow=1.25;S.flash=.7;S.flashCol='255,255,255';zoomTo(v.x,Math.min(v.y,H-80)-30,1.45,1.3);
  if(!S.cfg.demo){S.koFx={t:0,max:1.3,seed:Math.random()*99};gooBurst(v.x,Math.min(v.y,seaY())-20,30,[TEAM[v.team],PAL[v.team].light,'#ffffff'],560,10,1.5);}
}
function settleVeh(v,dt){
  let xi=v.x|0,yi=Math.round(v.y);
  if(isSolid(xi,yi)&&(!v.air||v.vy>=0)){v.falling=false;v.air=false;v.vx=0;v.vy=0;let n=0;while(isSolid(xi,yi-1)&&n++<60)yi--;v.y=yi;return;}
  v.falling=true;v.vy+=G*1.5*gravMul()*dt;
  if(v.vx){let dx=Math.abs(v.vx*dt)+v.fx;const sx=Math.sign(v.vx);
    while(dx>=1){dx-=1;const nx=v.x+sx;if(nx<14||nx>W-14||isSolid(nx,Math.round(v.y)-7)){v.vx=0;dx=0;break;}v.x=nx;}
    v.fx=dx;xi=v.x|0;}
  let dy=v.vy*dt;
  if(dy<0){if(isSolid(xi,Math.round(v.y+dy)-24))v.vy=0;else v.y+=dy;return;}
  while(dy>0){const st=Math.min(1,dy);v.y+=st;dy-=st;yi=Math.round(v.y);
    if(yi>=H+40){kill(v,true);return;}
    if(isSolid(xi,yi)){if(v.vy>160)jelly(v,-Math.min(7,v.vy/80));v.y=yi;v.falling=false;v.air=false;v.vx=0;v.vy=0;return;}}
}
function moveStep(v,dir,safe){
  const nx=v.x+dir;if(nx<14||nx>W-14)return false;
  const y=v.y;if(isSolid(nx,y-5))return false;
  let ny=y-5;while(ny<y+3&&!isSolid(nx,ny))ny++;
  if(isSolid(nx,ny)){v.x=nx;v.y=ny;return true;}
  if(safe){let k=ny,ok=false;while(k<y+16){if(isSolid(nx,k)){ok=true;break;}k++;}if(!ok)return false;}
  v.x=nx;return true;
}
function drive(v,dir,dt,safe){
  v.facing=dir;if(v.moveLeft<=0)return;
  S.moveAcc+=58*dt;
  while(S.moveAcc>=1&&v.moveLeft>0){S.moveAcc-=1;if(moveStep(v,dir,safe)){v.moveLeft--;v.drv=S.time;if(slick()){v.slideDir=dir;v.slide=Math.min(20,(v.slide||0)+1.1);v.hitSlide=false;}if(v.type!=='zephyr'&&Math.random()<.3)S.parts.push({x:v.x-dir*16,y:v.y-2,vx:-dir*rand(10,40),vy:rand(-50,-15),life:rand(.25,.5),max:.5,color:TH.dust,size:rand(2.5,4.5),g:-10,k:'s'});}else{S.moveAcc=0;break;}}
}

/* ---------- shots ---------- */
function makeProj(v,ang,pw,spec){
  const a=ang*Math.PI/180,c=Math.cos(a)*v.facing,s=-Math.sin(a),sp=pw*PSPEED*(spec.speed||1);
  const o=pivotOf(v);
  return {x:o.x+c*BAR,y:o.y+s*BAR,vx:c*sp,vy:s*sp,t:0,spec,owner:v,wm:spec.wind||1,mode:'fly',trail:[],split:spec.split||0,dead:false,look:(spec.tele||spec.bridge||spec.beacon)?'tele':v.type,gm:spec.grav||1,sc:spec.ss?1.45:1,bounces:spec.bounce||0};
}
const TWT=.6,FOGR=330; /* fog half-width */
function stepP(p,wind){
  if(p.twT!==undefined&&p.twT<TWT){
    /* caught by the tornado: one and a half turns up the funnel, then flung onward */
    p.twT+=DT;p.t+=DT;const u=Math.min(1,p.twT/TWT),y=p.tw0y-160*u,q=clamp((H+30-y)/(H+30),0,1.4),r=(26+q*q*60)*.85,an=p.twDir*(-Math.PI/2+u*3*Math.PI),nx=p.twX+Math.sin(an)*r;
    p.vx=(nx-p.x)/DT;p.vy=(y-p.y)/DT;p.x=nx;p.y=y;
    if(u>=1){const sp=clamp(p.twSp*.8,120,600);p.vx=p.twDir*sp*.64;p.vy=-sp*.77;}
  }else{
    p.vx+=wind.x*WINDK*p.wm*DT;p.vy+=(G*(p.gm||1)*gravMul()+wind.y*WINDK*p.wm)*DT;
    if(S.rule.drag){const k=1-S.rule.drag*DT;p.vx*=k;p.vy*=k;}if(S.fields.length)fieldPush(p);
    p.x+=p.vx*DT;p.y+=p.vy*DT;p.t+=DT;
    const tw=S.tw;
    if(tw&&!tw.out&&p.twT===undefined&&p.y<H+10){const q=clamp((tw.gy-p.y)/tw.gy,0,1.4),hw=26+q*q*60,dx=p.x-tw.x;
      if(dx<hw&&dx>-hw){p.twT=0;p.tw0y=p.y;p.twX=tw.x;p.twSp=Math.hypot(p.vx,p.vy);p.twDir=p.vx>=0?1:-1;p.inTw=true;}}
    if(p.y>=0&&p.x>=0&&p.x<W&&p.y<H&&solid[(p.y|0)*W+(p.x|0)])return 2;
  }
  if(p.x<-150||p.x>W+150||p.y>H+30)return 1;
  {const ps=S.props;for(let i=0;i<ps.length;i++){const o=ps[i];if(o.dead||p.pcd===o)continue;if(propHit(o,p.x,p.y)){p.hitProp=o;return 4;}}}
  const vs=S.vehicles;
  for(let i=0;i<vs.length;i++){const v=vs[i];if(!v.alive||(v===p.owner&&p.t<.35))continue;const dx=p.x-v.x,dy=p.y-(v.y-v.cy);if(dx*dx+dy*dy<v.rad*v.rad)return 3;}
  return 0;
}
function simulate(v,ang,pw,spec){
  const p=makeProj(v,ang,pw,spec);
  for(let i=0;i<3400;i++){const h=stepP(p,S.wind);if(h===1)return null;if(h===2&&p.bounces>0&&!spec.bounceBoom){if(bounceP(p))continue;return p;}if(h)return p;}
  return null;
}
function fire(v){
  const spec=shotOf(v),sp=v.tele&&v.items.tele>0?TELE:(v.bridge&&v.items.bridge>0?BRIDGE:(v.beacon&&v.items.beacon>0?BEACON:null)),isTele=!!sp;
  v.hidden=false;
  if(!isTele&&spec.self){selfCast(v,spec);return;}
  if(!isTele&&!spec.heal&&!spec.mound)S.tAtk={team:v.team,hit:false,v:v.id};
  if(S.tut&&spec.ss&&!isTele)S.tut.sup=true;
  const vol=(!isTele&&v.dual&&v.items.dual>0&&!spec.ss)?2:1,od=!isTele&&v.od&&v.items.od>0;if(od){v.items.od--;v.od=false;}
  let delay;
  if(isTele){v.items[sp.item]--;delay=sp.delay;}
  else{delay=spec.delay;if(vol===2){v.items.dual--;delay+=350;}if(spec.ss)v.ssUsed=true;}
  v.lastPower=Math.round(v.power);
  const ang=v.angle,pw=v.power;let k=0;
  for(let j=0;j<vol;j++){
    const n=isTele?1:(spec.fan||spec.count||1),fan=!isTele&&spec.fan;
    for(let i=0;i<n;i++){const pwr=fan?pw:pw*(1-i*.035),an=fan?ang+(i-(n-1)/2)*(spec.fanGap||5):ang;const first=j===0&&i===0;after((fan?j:k)*.28,()=>{if(v.alive){const np=makeProj(v,an,pwr,sp||spec);if(od)np.boost=(np.boost||1)*1.25;S.proj.push(np);if(first&&!isTele){np.rec=[np.x,np.y];v.lastPath={pts:np.rec,ang:Math.round(ang),pw:Math.round(pw)};}v.recoil=1;jelly(v,3.4);S.rings.push({x:np.x,y:np.y,r:26,life:.2,max:.2});S.shake=Math.max(S.shake,3);for(let q=0;q<7;q++)S.parts.push({x:np.x,y:np.y,vx:np.vx*.12+rand(-50,50),vy:np.vy*.12+rand(-50,50),life:rand(.15,.35),max:.35,color:'#ffe9a8',size:rand(1.5,3),g:0});sfx.shoot();}});k++;}
  }
  S.skill={name:isTele?sp.name:spec.name,look:isTele?'tele':v.type,t:0,max:1.6,ss:!!spec.ss&&!isTele,sub:skillSub(isTele?'tele':v.type,isTele?sp:spec)};
  if(spec.ss&&!isTele){S.cut={v,t:0,max:.95,name:spec.name,sub:S.skill.sub};sfx.cut();}
  toResolve(v,delay);
}
function bounceP(p){
  let nx=0,ny=0;const X=p.x|0,Y=p.y|0;
  for(let dy=-6;dy<=6;dy+=2)for(let dx=-6;dx<=6;dx+=2)if(isSolid(X+dx,Y+dy)){nx-=dx;ny-=dy;}
  const l=Math.hypot(nx,ny);if(l<.01){nx=0;ny=-1;}else{nx/=l;ny/=l;}
  const dot=p.vx*nx+p.vy*ny;if(dot<0){p.vx=(p.vx-2*dot*nx)*.62;p.vy=(p.vy-2*dot*ny)*.62;}
  let n=0;while(isSolid(p.x,p.y)&&n++<14){p.x+=nx;p.y+=ny;}
  p.bounces--;return Math.hypot(p.vx,p.vy)>70&&!isSolid(p.x,p.y);
}
function explode(x,y,s,look,owner,boost){
  hitLook=ELEM[look]?look:null;
  if(s.crater>0)carve(x,y,s.crater*(S.rule.crater||1));
  if((S.rule.burn||s.burn)&&!raining()&&s.crater>0&&(s.blast>=30||s.burn)){S.burns.push({x,y:y+s.crater*.5,r:s.crater+14,turns:4,team:owner?owner.team:-1});if(S.burns.length>10)S.burns.shift();}
  if(S.tw&&!S.tw.out&&Math.abs(x-S.tw.x)<70&&y<S.tw.gy+40){
    if(look==='glacier'){S.tw.out=true;S.texts.push({x:S.tw.x,y:S.tw.gy-180,text:'FROZEN OUT!',life:1.6,color:'#bfeaff',size:30,rot:-.05});}
    else if(look==='bulwark'&&!S.tw.fire){S.tw.fire=true;S.skill={name:'Fire tornado!',look:'bulwark',t:0,max:2,ss:true};}}
  blastProps(x,y,s,owner);
  const mul=(owner&&S.m?1+.08*S.m.up[owner.team].power:1)*(owner&&owner.dmgMul||1)*(boost||1);let dealt=0;
  for(const v of S.vehicles){if(!v.alive)continue;
    const d=Math.hypot(x-v.x,y-(v.y-v.cy));
    if(d<s.blast+v.rad-4){const f=clamp(1-Math.max(0,d-(v.rad-4))/s.blast,0,1);
      if(s.heal&&owner&&v.team===owner.team){const h=Math.round(Math.min(s.heal,v.maxhp-v.hp));v.hp+=h;S.texts.push({x:v.x,y:v.y-112,text:'+'+h,life:1.3,color:'#7dffa8'});sfx.heal();}
      else{const dm=Math.round(s.dmg*(.35+.65*f)*mul);hurt(v,dm,owner);if(owner&&v.team!==owner.team)dealt+=dm;
        if(f>.93&&owner&&v!==owner)S.texts.push({x:v.x,y:v.y-174,text:'DIRECT HIT!',life:1.3,color:'#ffffff',size:22,rot:-.06});
        const tag=s.leech?['DRAINED','#9aff8a']:s.knock?[s.knock>0?'SHOVED':'PULLED','#d9b8ff']:(look==='volt'&&s.n!==undefined)?['ZAPPED','#fff27a']:null;if(tag&&v.alive&&v!==owner)S.texts.push({x:v.x+12,y:v.y-146,text:tag[0],life:1.4,color:tag[1],size:24,rot:.07});
        if(s.chill&&v.alive){v.delay+=s.chill;S.texts.push({x:v.x+12,y:v.y-146,text:s.chillTag||'SLOWED',life:1.4,color:'#bfeaff',size:24,rot:.07});}}}
    if(slick()&&v.alive&&d<s.blast+15){v.slideDir=v.x>=x?1:-1;v.slide=Math.max(v.slide||0,10+22*clamp(1-d/(s.blast+15),0,1));v.hitSlide=true;}
    if(s.knock&&v.alive){const R=s.blast*1.7+20;if(d<R){const f=1-d/R,dir=(v.x===x?(Math.random()<.5?-1:1):Math.sign(v.x-x))*Math.sign(s.knock);
      v.vx=dir*Math.abs(s.knock)*(.35+.65*f);v.vy=-170*(.4+.6*f);v.y-=4;v.air=true;v.fx=0;if(owner){v.lastBy=owner.team;v.lastByV=owner.id;v.lastT=S.time;}}}
  }
  shotExtras(x,y,s,owner);
  if(s.leech&&owner&&owner.alive&&dealt>0){const h=Math.round(Math.min(dealt*s.leech,owner.maxhp-owner.hp));if(h>0){owner.hp+=h;S.texts.push({x:owner.x,y:owner.y-126,text:'+'+h,life:1.4,color:'#7dffa8'});}}
  {const C=ELEM[look]||ELEM.bulwark,ss=!!s.ss;gooBurst(x,y,Math.round(8+s.blast*.22*(ss?1.6:1)),[C[0],C[1],'#ffffff'],260+s.blast*3,6+s.blast*.06,1.3);if(s.crater>0)chunks(x,y,Math.round(3+s.crater*.18),TH.soil.concat(TH.debris));}
  burst(x,y,Math.round(8+s.blast*.3),SPARK[look]||'#ffc45a');burst(x,y,Math.round(6+s.crater*.25),pick(TH.debris),'d');
  for(let i=0;i<6;i++)S.parts.push({x:x+rand(-s.blast*.3,s.blast*.3),y:y+rand(-s.blast*.3,s.blast*.2),vx:rand(-25,25)+S.wind.x*2,vy:rand(-70,-25),life:rand(.7,1.3),max:1.3,color:'#fffdf5',size:rand(6,12),g:-20,k:'s'});
  S.fires.push({x,y,r:s.blast,life:.45,max:.45,tint:look});S.rings.push({x,y,r:s.blast,life:.35,max:.35});
  spawnFx(look,x,y,s);S.freeze=Math.max(S.freeze,Math.min(.13,s.blast/520));
  S.flash=Math.max(S.flash,Math.min(.55,s.blast/120));S.flashCol=(FIRE[look]||FIRE.def)[0];
  if(s.ss||s.blast>=60)zoomTo(x,y-40,1.26,.7);else zoomTo(x,y-40,1.1,.35);
  if(s.knock)S.rings.push({x,y,r:s.blast*1.7+20,life:.45,max:.45,inw:s.knock<0});
  S.shake=Math.max(S.shake,s.blast*.14);sfx.boom(s.blast>60);
  {const C=ELEM[look]||ELEM.bulwark;S.rings.push({x,y,r:s.blast*1.25,life:.42,max:.42,col:C[0]});if(s.ss)S.rings.push({x,y,r:s.blast*2.6,life:.65,max:.65,col:C[0]});
   if(dealt>0){S.freeze=Math.max(S.freeze,s.ss?.2:.09);sfx.hit(!!s.ss||dealt>=250);}} /* a beat of hit-stop when a shot lands on a fighter */
  hitLook=null;
}
function burst(x,y,n,color,k){for(let i=0;i<n;i++){const a=rand(0,6.28),sp=rand(40,260);S.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,life:rand(.3,.8),max:.8,color,size:k?rand(2.5,5.5):rand(1.5,4),k});}}
function strike(bx,bs,owner,boost){
  const xi=clamp(bx|0,0,W-1);let hy=-1;
  for(let y=0;y<H;y++)if(solid[y*W+xi]){hy=y;break;}
  for(const v of S.vehicles)if(v.alive&&Math.abs(v.x-bx)<v.rad){const top=v.y-v.cy*1.85;if(hy<0||top<hy)hy=top;}
  const end=hy<0?H:hy,pts=[];
  for(let y=0;y<end;y+=22)pts.push({x:bx+rand(-9,9),y});pts.push({x:bx,y:end});
  S.bolts.push({pts,life:.38,max:.38});sfx.zap();
  if(hy>=0)explode(bx,hy,bs,'volt',owner,boost);
}
function detonate(p){
  p.dead=true;const s=p.spec;
  explode(p.x,p.y,s,p.look,p.owner,(p.boost||1)*(s.air?1+Math.min(1,p.t/3.5)*.9:1));
  if(s.bolt){const b=s.bolt,x=p.x;for(let i=0;i<b.n;i++){const bx=x+(i-(b.n-1)/2)*b.gap;const ow=p.owner,bo=p.boost;after(.28+i*.16,()=>strike(bx,b,ow,bo));}}
}
function updateProj(p){
  if(p.mode==='roll'){
    const st=300*DT;p.rac=(p.rac||0)+st;p.left-=st;
    while(p.rac>=1){p.rac-=1;const nx=p.x+p.dir,y=Math.round(p.y)+1;
      if(nx<6||nx>W-6||isSolid(nx,y-10)){detonate(p);return;}
      let ny=y-10;while(ny<y+12&&!isSolid(nx,ny))ny++;
      if(!isSolid(nx,ny)){p.mode='fly';p.x=nx;p.vx=p.dir*150;p.vy=40;p.spec=Object.assign({},p.spec,{roll:0});return;}
      p.x=nx;p.y=ny-1;}
    for(const v of S.vehicles){if(!v.alive||v===p.owner)continue;if(Math.hypot(p.x-v.x,p.y-(v.y-v.cy))<v.rad+8){detonate(p);return;}}
    if(p.left<=0)detonate(p);
    return;
  }
  if(p.mode==='fly'&&p.owner&&p.owner.isAI&&(p.spec.dive||p.spec.drops))aiFlight(p);
  if(p.mode==='burrow'){
    const st=260*DT;p.x+=p.bx*st;p.y+=p.by*st;p.left-=st;p.acc+=st;
    if(p.acc>=4){p.acc=0;carve(p.x,p.y,7);}
    let hit=false;
    for(const v of S.vehicles){if(!v.alive||v===p.owner)continue;if(Math.hypot(p.x-v.x,p.y-(v.y-v.cy))<v.rad+2)hit=true;}
    if(hit||p.left<=0||p.x<0||p.x>W||p.y>H||p.y<0)detonate(p);
    return;
  }
  const was=p.vy,h=stepP(p,S.wind);
  if(p.rec&&p.rec.length<2400&&(h||((p.recN=(p.recN||0)+1)%5===0)))p.rec.push(p.x,p.y); /* last-shot ghost path */
  if(!h){
    if(p.split&&was<0&&p.vy>=0){
      p.dead=true;const n=p.split;
      for(let i=0;i<n;i++)S.proj.push({x:p.x,y:p.y,vx:p.vx+(i-(n-1)/2)*42,vy:p.vy,t:p.t,spec:p.spec,owner:p.owner,wm:p.wm,mode:'fly',trail:[],split:0,dead:false,look:p.look,sc:p.sc*.8,boost:p.boost,twS:p.twS,twT:p.twT});
      tone(900,400,.12,'triangle',.08);
    }
    return;
  }
  if(h===1){p.dead=true;return;}
  if(h===4&&p.hitProp.k==='shroom'&&(p.mb||0)<4){const o=p.hitProp,nx=p.x-o.x,ny=p.y-(o.y-16),l=Math.hypot(nx,ny)||1,ux=nx/l,uy=ny/l,dot=p.vx*ux+p.vy*uy;if(dot<0){p.vx-=2*dot*ux;p.vy-=2*dot*uy;}
    const sp=Math.hypot(p.vx,p.vy)||1,k=Math.max(sp*1.08,440)/sp;p.vx*=k;p.vy*=k;if(p.vy>-140)p.vy-=180;p.x=o.x+ux*24;p.y=o.y-16+uy*24;p.mb=(p.mb||0)+1;p.pcd=o;o.t=S.time;tone(280,640,.18,'sine',.14);burst(p.x,p.y,8,'#ff8ac0');S.texts.push({x:o.x,y:o.y-56,text:'BOING!',life:1,color:'#ff8ac0',size:22,rot:.08});return;}
  if(p.spec.bridge){p.dead=true;if(h===2||h===4)buildSlab(p.x,p.y);return;}
  if(p.spec.beacon){p.dead=true;if(h===2||h===4){const id=p.owner.id;S.beacons=S.beacons.filter(b=>b.v!==id);S.beacons.push({x:Math.round(p.x),y:Math.round(p.y)-1,v:id});burst(p.x,p.y,12,'#8fffe0');sfx.warp();}return;}
  if(p.spec.tele){
    p.dead=true;
    if(h===2){const v=p.owner;burst(v.x,v.y-10,14,'#b58cff');v.x=clamp(Math.round(p.x),14,W-14);v.y=Math.round(p.y);v.vy=0;burst(v.x,v.y-10,14,'#b58cff');sfx.tele();}
    return;
  }
  if(h===2&&p.bounces>0){
    const hx=p.x,hy=p.y,ok=bounceP(p);
    if(p.spec.bounceBoom)explode(hx,hy,p.spec,p.look,p.owner,p.boost);else{burst(hx,hy,6,TH.dust,'d');tone(240,420,.09,'triangle',.1);}
    if(ok)return;if(p.spec.bounceBoom){p.dead=true;return;}
  }
  if(h===2&&p.spec.refract&&!p.refr){refract(p);return;}
  if(h===2&&p.spec.roll){p.mode='roll';p.dir=p.vx>=0?1:-1;p.vx=p.dir*300;p.vy=0;p.left=p.spec.roll;p.y-=2;tone(300,180,.3,'sine',.1);return;}
  if(h===2&&p.spec.burrow){const sp=Math.hypot(p.vx,p.vy)||1;p.mode='burrow';p.bx=p.vx/sp;p.by=p.vy/sp;p.left=p.spec.burrow;p.acc=0;return;}
  detonate(p);
}
function useRepair(v){
  if(v.items.repair<=0)return;v.items.repair--;
  const h=Math.min(260,v.maxhp-v.hp);v.hp+=h;
  S.texts.push({x:v.x,y:v.y-112,text:'+'+Math.round(h),life:1.3,color:'#7dffa8'});sfx.heal();
  toResolve(v,500);
}

/* ---------- extra fighter mechanics ---------- */
const raining=()=>!!(S.wx&&S.wx.k==='rain'&&!S.wx.out);
function paintLump(path,x0,y0,x1,y1){
  const g=tctx;g.globalCompositeOperation='source-over';path(g);const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,TH.soil[0]);gr.addColorStop(1,TH.soil[1]);g.fillStyle=gr;g.fill();
  g.save();path(g);g.clip();g.strokeStyle=TH.grass[1];g.lineWidth=16;g.lineJoin='round';path(g);g.stroke();g.strokeStyle=TH.grass[2];g.lineWidth=7;g.stroke();g.fillStyle=gr;g.fillRect(x0-4,y0+11,x1-x0+8,y1-y0);g.restore();
  terrDirty=true;
}
function buildMound(x,y,rw,rh){
  x=Math.round(clamp(x,rw+4,W-rw-4));y=Math.round(clamp(y,rh+30,H-10));
  for(let dx=-rw;dx<=rw;dx++){const h=Math.round(rh*Math.sqrt(1-dx*dx/(rw*rw)));for(let yy=y-h;yy<=Math.min(H-1,y+8);yy++)solid[yy*W+x+dx]=1;}
  paintLump(g=>{g.beginPath();g.moveTo(x-rw,y+8);g.lineTo(x-rw,y);g.ellipse(x,y,rw,rh,0,Math.PI,0);g.lineTo(x+rw,y+8);g.closePath();},x-rw,y-rh,x+rw,y+8);
  burst(x,y-rh/2,18,TH.soil[0],'d');tone(160,90,.25,'triangle',.12);
}
function buildWall(x,y){
  const w=17,h=94;x=Math.round(clamp(x,w+4,W-w-4));y=Math.round(clamp(y,h+30,H-10));
  for(let dx=-w;dx<=w;dx++)for(let yy=y-h+(Math.abs(dx)>w-6?6:0);yy<=Math.min(H-1,y+8);yy++)solid[yy*W+x+dx]=1;
  paintLump(g=>{g.beginPath();g.moveTo(x-w,y+8);g.lineTo(x-w,y-h+8);g.quadraticCurveTo(x-w,y-h,x-w+8,y-h);g.lineTo(x+w-8,y-h);g.quadraticCurveTo(x+w,y-h,x+w,y-h+8);g.lineTo(x+w,y+8);g.closePath();},x-w,y-h,x+w,y+8);
  burst(x,y-h/2,24,TH.soil[0],'d');tone(140,70,.35,'triangle',.14);S.shake=Math.max(S.shake,6);
}
function selfCast(v,spec){
  v.lastPower=Math.round(v.power);if(spec.ss)v.ssUsed=true;
  S.skill={name:spec.name,look:v.type,t:0,max:1.6,ss:true,sub:skillSub(v.type,spec)};S.cut={v,t:0,max:.95,name:spec.name,sub:S.skill.sub};sfx.cut();
  after(.05,()=>{if(!v.alive)return;
    if(spec.self==='fort'){buildWall(v.x+v.facing*50,v.y);const h=Math.round(Math.min(220,v.maxhp-v.hp));v.hp+=h;S.texts.push({x:v.x,y:v.y-112,text:'+'+h,life:1.4,color:'#7dffa8',size:26});sfx.heal();}
    else{v.hidden=true;burst(v.x,v.y-26,26,'#b8f05a');S.texts.push({x:v.x,y:v.y-112,text:'VANISHED',life:1.4,color:'#b8f05a',size:26});sfx.tele();}});
  toResolve(v,spec.delay);
}
function shotExtras(x,y,s,owner){
  if(s.spread&&!raining())for(let i=1;i<=s.spread+1;i++)for(const d of[-1,1]){const bx=Math.round(x+d*i*58),gy=groundAt(bx,Math.round(y));if(gy!==null){S.burns.push({x:bx,y:gy,r:30,turns:4,team:owner?owner.team:-1});burst(bx,gy,6,'#ff8a2a');}}
  while(S.burns.length>14)S.burns.shift();
  if(s.ignite&&S.tw&&!S.tw.out&&!S.tw.fire){S.tw.fire=true;S.texts.push({x:S.tw.x,y:200,text:'FIRE TORNADO!',life:1.6,color:'#ffb03a',size:30});}
  if(s.douse){S.burns=S.burns.filter(b=>Math.hypot(b.x-x,b.y-y)>s.blast+90);if(S.tw&&S.tw.fire&&Math.abs(S.tw.x-x)<130)S.tw.fire=false;
    for(let i=0;i<22;i++)S.parts.push({x,y,vx:rand(-240,240),vy:rand(-420,-120),life:rand(.5,1),max:1,color:pick(['#8fdcff','#ffffff','#3db4ff']),size:rand(3,6),k:'d'});}
  if(s.mound)buildMound(x,y,48,40);
  if(s.traps)for(let i=0;i<s.traps;i++){const tx=Math.round(x+(i-(s.traps-1)/2)*30+rand(-6,6)),gy=groundAt(tx,Math.round(y));if(gy!==null)S.traps.push({x:tx,y:gy,team:owner?owner.team:-1});}
  if(s.swap&&owner&&owner.alive){let b=null;for(const v of S.vehicles)if(v.alive&&v!==owner){const d=Math.hypot(v.x-x,v.y-v.cy-y);if(d<s.blast+v.rad&&(!b||d<b.d))b={v,d};}
    if(b){const o=b.v,tx=o.x,ty=o.y;o.x=owner.x;o.y=owner.y;owner.x=tx;owner.y=ty;o.vy=owner.vy=0;o.air=owner.air=false;burst(o.x,o.y-24,18,'#b8f05a');burst(owner.x,owner.y-24,18,'#b8f05a');sfx.tele();S.texts.push({x:owner.x,y:owner.y-146,text:'SWAPPED!',life:1.5,color:'#b8f05a',size:26,rot:-.06});}}
  if(s.rain)for(let i=0;i<s.rain;i++){const rx=x+(i-(s.rain-1)/2)*34+rand(-8,8);after(.25+i*.09,()=>S.proj.push({x:rx-56,y:-30,vx:90,vy:560,t:1,spec:{dmg:s.rainDmg||75,crater:6,blast:24,wind:0},owner,wm:0,mode:'fly',trail:[],split:0,dead:false,look:'quill',sc:1,bounces:0,twT:9}));}
  shotExtrasX(x,y,s,owner);
}
function flightAction(ai,team){
  for(const p of S.proj){if(p.dead||!p.owner||p.mode!=='fly'||(!ai&&p.owner.isAI)||(!ai&&NET.on&&team!==undefined&&p.owner.pid!==team)||(ai&&p!==ai))continue;
    if(p.spec.dive&&!p.dived){p.dived=1;p.vx=0;p.vy=Math.max(p.vy,560);p.wm=0;p.twT=9;tone(900,300,.2,'triangle',.1);return true;}
    if(p.spec.drops&&(p.dropped||0)<p.spec.drops){p.dropped=(p.dropped||0)+1;p.lastDropX=p.x;S.proj.push({x:p.x,y:p.y+8,vx:0,vy:420,t:1,spec:Object.assign({wind:0},p.spec.drop),owner:p.owner,wm:0,mode:'fly',trail:[],split:0,dead:false,look:'comet',sc:1,bounces:0,twT:9,boost:p.boost});tone(1200,700,.12,'triangle',.1);return true;}}
  return false;
}
function aiFlight(p){
  for(const f of S.vehicles){if(!f.alive||f.team===p.owner.team||p.y>f.y-60||Math.abs(p.x-f.x)>8)continue;
    if(p.spec.dive&&!p.dived){flightAction(p);return;}
    if(p.spec.drops&&(p.lastDropX===undefined||Math.abs(p.x-p.lastDropX)>30)){flightAction(p);return;}}
}
function updateTraps(dt){
  for(const t of S.traps){if(!isSolid(t.x,t.y)){t.y+=260*dt;if(t.y>H+20)t.dead=true;}else{let n=0;while(isSolid(t.x,t.y-1)&&n++<30)t.y--;}
    for(const v of S.vehicles)if(v.alive&&!v.decoy&&!t.dead&&v.team!==t.team&&Math.abs(v.x-t.x)<17&&Math.abs(v.y-t.y)<26){t.dead=true;hurt(v,90,null);S.texts.push({x:v.x+10,y:v.y-146,text:'SPIKED!',life:1.4,color:'#e8d8c0',size:24,rot:.07});tone(700,200,.15,'square',.08);}}
  S.traps=S.traps.filter(t=>!t.dead);
}
function drawTraps(g){
  const im=SPR.p_trap;for(const t of S.traps){if(im)g.drawImage(im,t.x-11,t.y-17,22,22*im.height/im.width);else{g.beginPath();g.moveTo(t.x-7,t.y);g.lineTo(t.x,t.y-13);g.lineTo(t.x+7,t.y);g.closePath();g.fillStyle='#e8d8c0';g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke();}
    g.fillStyle=PAL[t.team]?PAL[t.team].main:'#fff';g.beginPath();g.arc(t.x,t.y+3,2.5,0,TAU);g.fill();}
}
/* ---------- items, crates, props, weather ---------- */
const BRIDGE={name:'Bridge',bridge:true,item:'bridge',wind:1,delay:600,dmg:0,crater:0,blast:0};
const slick=()=>S.rule.ice||(S.wx&&S.wx.k==='rain'&&!S.wx.out);
const CRATES={heal:['+','#ff6b8a','+200 HP'],dual:['×2','#ffd93c','+1 DUAL'],tele:['TP','#c9a8ff','+1 TELEPORT'],shield:['SH','#7fe9ff','+1 SHIELD'],super:['★','#ffb03a','SUPER READY'],bridge:['BR','#d9a05a','+1 BRIDGE'],decoy:['DC','#b0ff7a','+1 DECOY'],wind:['WN','#bff4ff','+1 WIND VANE']};
function useShield(v){
  if(v.items.shield<=0)return;v.items.shield--;v.shield=300;
  S.texts.push({x:v.x,y:v.y-112,text:'SHIELD UP',life:1.3,color:'#7fe9ff',size:24});tone(500,1200,.25,'sine',.12);
  toResolve(v,450);
}
function useWind(v){
  if(v.items.wind<=0)return;v.items.wind--;const w=S.wind;w.s=Math.round(rand(0,20));w.a=rand(0,Math.PI*2);w.x=Math.cos(w.a)*w.s;w.y=Math.sin(w.a)*w.s;
  S.skill={name:'Wind shift!',look:'zephyr',t:0,max:1.4,ss:false};noise(.6,.2,900);
}
function useDecoy(v){
  if(v.items.decoy<=0)return;v.items.decoy--;
  let x=clamp(v.x+v.facing*54,20,W-20),y=groundAt(x,v.y);if(y===null){x=v.x;y=v.y;}
  S.vehicles.push({id:90+S.vehicles.length,decoy:true,team:v.team,name:'Decoy',owner:v.owner,type:v.type,x,y,hp:150,maxhp:150,moveMax:0,vx:0,fx:0,air:false,facing:v.facing,angle:45,power:0,lastPower:null,cy:26,rad:24,scale:1,
    delay:1e9,ss:0,shot:0,items:{},alive:true,isAI:false,vy:0,falling:false,moveLeft:0,hurtT:0,recoil:0});
  burst(x,y-20,14,'#b0ff7a');tone(700,400,.15,'triangle',.1);
}
function buildSlab(x,y){
  const w=150,h=16,x0=Math.round(clamp(x-w/2,4,W-w-4)),y0=Math.round(clamp(y-4,40,H-30));
  for(let yy=y0;yy<y0+h;yy++)for(let xx=x0;xx<x0+w;xx++)solid[yy*W+xx]=1;
  const g=tctx;g.globalCompositeOperation='source-over';g.fillStyle='#c98a4a';g.beginPath();g.moveTo(x0+6,y0);g.lineTo(x0+w-6,y0);g.arcTo(x0+w,y0,x0+w,y0+6,6);g.lineTo(x0+w,y0+h-6);g.arcTo(x0+w,y0+h,x0+w-6,y0+h,6);g.lineTo(x0+6,y0+h);g.arcTo(x0,y0+h,x0,y0+h-6,6);g.lineTo(x0,y0+6);g.arcTo(x0,y0,x0+6,y0,6);g.closePath();g.fill();
  g.fillStyle='#e8b070';g.fillRect(x0+4,y0+2,w-8,4);g.fillStyle='rgba(29,33,69,.35)';for(let i=1;i<6;i++)g.fillRect(x0+i*w/6,y0+1,2,h-2);
  terrDirty=true;burst(x,y,16,'#e8b070','d');tone(200,500,.2,'square',.08);
}
function dropCrate(){
  const ks=['heal','heal','heal','dual','tele','shield','shield','super','bridge','decoy','wind'];
  S.crates.push({x:Math.round(rand(70,W-70)),y:-30,vy:0,k:pick(ks),landed:false,t:0});
}
function takeCrate(c,v){
  c.dead=true;const I=CRATES[c.k];
  if(c.k==='heal'){v.hp=Math.min(v.maxhp,v.hp+200);}else if(c.k==='super'){v.ss=SSMAX;}else v.items[c.k]=(v.items[c.k]||0)+1;
  S.texts.push({x:v.x,y:v.y-126,text:I[2],life:1.5,color:I[1],size:24,rot:-.05});burst(c.x,c.y-10,14,I[1]);
  tone(660,990,.1,'triangle',.12);after(.1,()=>tone(990,1480,.14,'triangle',.12));
}
function placeProps(){
  const want={flowers:['shroom','shroom','barrel'],pines:['pillar','pillar','barrel'],cacti:['barrel','barrel','shroom'],crystals:['barrel','barrel','barrel'],lamps:['barrel','pillar','barrel'],coral:['shroom','barrel','shroom'],lollies:['shroom','shroom','barrel'],antennas:['barrel','pillar','barrel']}[TH.decor]||['barrel'];
  for(const k of want)for(let tries=0;tries<14;tries++){const x=Math.round(rand(190,W-190)),y=groundTop(x);if(y===null||y<120)continue;
    if(S.vehicles.some(v=>Math.abs(v.x-x)<90)||S.props.some(o=>Math.abs(o.x-x)<70))continue;S.props.push({k,x,y,t:-9});break;}
}
function propHit(o,x,y){
  const dx=x-o.x;
  if(o.k==='pillar')return dx<11&&dx>-11&&y>o.y-56&&y<o.y;
  if(o.k==='shroom'){const dy=y-(o.y-16);return dx*dx+dy*dy<361&&y<o.y-5;}
  const dy=y-(o.y-14);return dx*dx+dy*dy<225;
}
function spawnWeather(){
  const r=Math.random(),hot=!!S.rule.burn,k=S.cfg.wxForce||(r>=0?pickWeather(hot):'fog');
  if(k==='tornado'){spawnTwister();return;}
  if(k==='rain'&&hot){spawnTwister();return;}
  if(WXN[k]){spawnWeatherX(k);return;}
  S.wx={k,turns:{rain:5,storm:4,fog:4,meteor:3}[k],t:0,a:0,out:false};
  if(k==='rain'){S.burns=[];}
  S.skill={name:{rain:'Rain: slippery ground',storm:'Lightning storm!',fog:'Fog rolls in',meteor:'Meteor shower!'}[k],look:{rain:'zephyr',storm:'volt',fog:'glacier',meteor:'bulwark'}[k],t:0,max:2.2,ss:true};noise(1,.2,k==='storm'?400:1200);
}
function weatherTurn(){
  const k=S.wx.k,n=k==='storm'?2:k==='meteor'?3:0;
  for(let i=0;i<n;i++)S.marks.push({x:Math.round(rand(70,W-70)),t:1.5+i*.4,max:1.5+i*.4,k});
  weatherTurnX(k);
}
function updateStage(dt){
  /* warning marks, then the strike */
  for(const m of S.marks){m.t-=dt;if(m.t<=0){m.dead=true;
    if(m.k==='storm')strike(m.x,{dmg:120,crater:16,blast:34,n:1},null);
    else{const gy=(groundTop(m.x)||H*.7)+40,tt=(-520+Math.sqrt(520*520+760*gy))/380;S.proj.push({x:m.x-240*tt,y:-40,vx:240,vy:520,t:1,spec:{dmg:150,crater:26,blast:46,wind:0},owner:null,wm:0,mode:'fly',trail:[],split:0,dead:false,look:'bulwark',sc:1.5,bounces:0,twT:9});}}}
  S.marks=S.marks.filter(m=>!m.dead);
  if(S.wx){const w=S.wx;w.t+=dt;w.a=clamp(w.a+(w.out?-dt:dt)*1.2,0,1);if(w.out&&w.a<=0)S.wx=null;}
  /* crates */
  for(const c of S.crates){c.t+=dt;
    if(!isSolid(c.x,c.y+1)){c.landed=false;c.vy=Math.min(c.vy+300*dt,c.t<60&&c.y<groundTopSafe(c.x)-40?85:420);c.y+=c.vy*dt;if(c.y>H+50)c.dead=true;}else{c.landed=true;c.vy=0;let n=0;while(isSolid(c.x,c.y)&&n++<40)c.y--;}
    for(const v of S.vehicles)if(v.alive&&!v.decoy&&!c.dead&&Math.abs(v.x-c.x)<32&&Math.abs(v.y-16-c.y)<46)takeCrate(c,v);}
  S.crates=S.crates.filter(c=>!c.dead);
  /* props follow the ground */
  for(const o of S.props){if(!isSolid(o.x,o.y)){o.y+=280*dt;if(o.y>H+50)o.dead=true;}else{let n=0;while(isSolid(o.x,o.y-1)&&n++<40)o.y--;}}
  S.props=S.props.filter(o=>!o.dead);
  updateTraps(dt);
}
function groundTopSafe(x){const g=groundTop(x);return g===null?H+200:g;}
function blastProps(x,y,s,owner){
  for(const o of S.props){if(o.dead)continue;const d=Math.hypot(x-o.x,y-(o.y-16));if(d>s.blast+18)continue;
    if(o.k==='barrel'){if(!o.fuse){o.fuse=1;after(.2,()=>{if(o.dead)return;o.dead=true;explode(o.x,o.y-14,{dmg:170,crater:30,blast:64},'bulwark',owner);});}}
    else if(o.k==='pillar'){o.dead=true;for(let q=0;q<18;q++)S.parts.push({x:o.x+rand(-10,10),y:o.y-rand(0,56),vx:rand(-180,180),vy:rand(-260,20),life:rand(.5,1),max:1,color:pick(['#dff4ff','#ffffff','#8fc8ff']),size:rand(3,7),k:'d'});tone(1400,500,.2,'triangle',.1);}
    else o.t=S.time;}
  for(const c of S.crates)if(!c.dead&&Math.hypot(x-c.x,y-(c.y-10))<s.blast+10){c.dead=true;burst(c.x,c.y-10,12,'#d9a05a','d');}
}
function drawProps(g,t){
  for(const o of S.props){g.save();g.translate(o.x,o.y);g.lineJoin='round';
    if(o.k==='barrel'){const f=o.fuse?Math.sin(t*60)>0:false;rr(g,-11,-28,22,28,5);g.fillStyle=f?'#fff':'#ff5a4a';g.fill();g.strokeStyle=OL;g.lineWidth=2.4;g.stroke();g.fillStyle='rgba(29,33,69,.3)';g.fillRect(-11,-22,22,3);g.fillRect(-11,-9,22,3);
      g.fillStyle='#ffd93c';g.beginPath();g.moveTo(0,-21);g.lineTo(6,-15.5);g.lineTo(0,-10);g.lineTo(-6,-15.5);g.closePath();g.fill();g.lineWidth=1.4;g.stroke();g.fillStyle=OL;g.fillRect(-.9,-19,1.8,4.6);g.fillRect(-.9,-13.4,1.8,1.6);g.fillStyle='rgba(255,255,255,.5)';rr(g,-8,-26,3,10,1.5);g.fill();}
    else if(o.k==='shroom'){const sq=clamp((t-o.t)/.3,0,1),sy=1-.28*Math.sin(sq*Math.PI);g.scale(2-sy,sy);rr(g,-6,-15,12,15,4);g.fillStyle='#fff3da';g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.stroke();
      g.beginPath();g.moveTo(-20,-13);g.quadraticCurveTo(-20,-36,0,-36);g.quadraticCurveTo(20,-36,20,-13);g.closePath();g.fillStyle='#ff5a8a';g.fill();g.stroke();g.fillStyle='#fff';for(const q of[[-10,-21,3.6],[2,-28,3],[11,-19,2.8],[-2,-17.5,2]]){g.beginPath();g.arc(q[0],q[1],q[2],0,TAU);g.fill();}}
    else{shard(g,58,12,['#4a9af0','#bfeaff','#ffffff'],1);g.globalAlpha=1;g.save();g.translate(-9,0);g.rotate(-.35);shard(g,30,7,['#4a9af0','#bfeaff','#ffffff'],1);g.restore();g.globalAlpha=1;}
    g.restore();}
  for(const c of S.crates){const I=CRATES[c.k];g.save();g.translate(c.x,c.y);g.lineJoin='round';
    if(!c.landed&&c.vy<120){g.strokeStyle=OL;g.lineWidth=1.6;g.beginPath();g.moveTo(-11,-22);g.lineTo(-22,-48);g.moveTo(11,-22);g.lineTo(22,-48);g.moveTo(0,-24);g.lineTo(0,-52);g.stroke();g.beginPath();g.moveTo(-26,-46);g.quadraticCurveTo(0,-84,26,-46);g.quadraticCurveTo(13,-52,0,-46);g.quadraticCurveTo(-13,-52,-26,-46);g.closePath();g.fillStyle='#ff6b4a';g.fill();g.lineWidth=2.2;g.stroke();g.rotate(Math.sin(t*3)*.08);}
    rr(g,-13,-24,26,24,5);g.fillStyle=I[1];g.fill();g.strokeStyle=OL;g.lineWidth=2.4;g.stroke();g.fillStyle='rgba(255,255,255,.45)';rr(g,-10,-22,20,4,2);g.fill();
    g.font=FONT(13,800);g.textAlign='center';g.fillStyle=OL;g.fillText(I[0],0,-7);g.restore();}
  for(const m of S.marks){const gy=groundTopSafe(m.x),y=Math.min(gy,H-20),a=.5+.5*Math.sin(t*18),col=m.k==='storm'?'#fff27a':'#ff6b4a';
    g.save();g.globalAlpha=.35+.5*a;g.strokeStyle=col;g.lineWidth=3;g.setLineDash([10,10]);g.beginPath();g.moveTo(m.x,0);g.lineTo(m.x,y);g.stroke();g.setLineDash([]);
    g.globalAlpha=1;g.lineWidth=4;g.strokeStyle=OL;g.beginPath();g.ellipse(m.x,y,26+a*6,8+a*2,0,0,TAU);g.stroke();g.strokeStyle=col;g.lineWidth=2.4;g.stroke();g.font=FONT(22,800);g.textAlign='center';otext(g,'!',m.x,y-18,col,5);g.restore();}
}
function drawWx(g,t){
  const w=S.wx;if(!w)return;const a=w.a;g.save();
  if(w.k==='rain'||w.k==='storm'){
    g.fillStyle=w.k==='storm'?'rgba(20,24,70,'+(.3*a).toFixed(2)+')':'rgba(40,70,140,'+(.16*a).toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);
    g.strokeStyle='rgba(255,255,255,'+(.6*a).toFixed(2)+')';g.lineWidth=1.8;g.lineCap='round';const sl=S.wind.x*1.4;g.beginPath();
    for(let i=0;i<130;i++){const ph=(t*(1.5+sr(4,i)*.6)+sr(1,i))%1,x=((sr(2,i)*(W+300)-150+ph*sl*20)%(W+300)+W+300)%(W+300)-150,y=ph*(H+80)-40;g.moveTo(x,y);g.lineTo(x+sl,y+20);}
    g.stroke();
  }else if(w.k==='fog'){
    /* fog covers the band within FOGR of the centre, the same band that makes the AI's aim worse (aiPlan); the sides stay clear */
    for(let i=0;i<4;i++){const x=W/2+(i-1.5)*110+Math.sin(t*.25+i*2)*40,y=H*.55+Math.cos(t*.2+i)*30;g.save();g.translate(x,y);g.scale(1,1.15);const rg=g.createRadialGradient(0,0,30,0,0,FOGR-100);rg.addColorStop(0,'rgba(245,250,255,'+(.9*a).toFixed(2)+')');rg.addColorStop(.55,'rgba(245,250,255,'+(.7*a).toFixed(2)+')');rg.addColorStop(1,'rgba(245,250,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,FOGR-100,0,TAU);g.fill();g.restore();}
  }else if(WXN[w.k])drawWxX(g,t,w);else{g.fillStyle='rgba(255,110,40,'+(.12*a).toFixed(2)+')';g.fillRect(-60,-60,W+120,H+120);}
  g.restore();
}
/* ---------- computer player ---------- */
function nearVoid(x,y){
  let best=null;for(const dir of[-1,1])for(let d=10;d<=170;d+=10){const xx=x+dir*d;if(xx<10||xx>W-10)break;let ok=false;for(let yy=Math.max(0,y-70);yy<H;yy+=6)if(isSolid(xx,yy)){ok=true;break;}if(!ok){if(!best||d<best.d)best={d,dir};break;}}
  return best;
}
function groundDepth(x,y){let n=0;for(let yy=y;yy<H&&isSolid(x,yy);yy+=2)n+=2;return n;}
function openSky(x,y){for(let yy=y-44;yy>0;yy-=6)if(isSolid(x,yy))return false;return true;}
const inBurn=(x,y)=>S.burns.some(b=>Math.abs(x-b.x)<b.r+26&&Math.abs(y-b.y)<b.r+40);
const foeTrapAt=(v,x,y)=>S.traps.some(t=>t.team!==v.team&&Math.abs(x-t.x)<24&&Math.abs(y-t.y)<30);
/* is there already ground rising in front of v (towards dir), high enough to soak low shots? */
function hasCover(v,dir){for(let d=36;d<=130;d+=6){const x=Math.round(v.x+dir*d);if(isSolid(x,Math.round(v.y)-34))return true;}return false;}
/* a spot is dangerous to stand on: fire, next to a drop, or on an enemy trap */
const unsafeSpot=(v,x,y)=>{const nv=nearVoid(x,y);return inBurn(x,y)||(nv&&nv.d<60)||foeTrapAt(v,x,y);};
function aiPlan(v){
  const smart=S.cfg.diff>0||S.cfg.campaign!==undefined;
  /* Hard sees through decoys; Normal falls for one about half the time; Easy always does */
  const fooled=o=>!o.decoy||S.cfg.diff===0||(S.cfg.diff===1&&Math.random()<.5);
  const foes=S.vehicles.filter(o=>o.alive&&o.team!==v.team&&fooled(o)),mates=S.vehicles.filter(o=>o.alive&&o.team===v.team&&!o.decoy);
  const sc=o=>Math.abs(o.x-v.x)*.35+o.hp*.45+o.jit;for(const o of foes)o.jit=rand(0,140);foes.sort((a,b)=>sc(a)-sc(b));
  const tg=foes[0];if(!tg)return {ang:60,pw:50};
  const ready=v.ss>=SSMAX,T=v.type;let shot=ready?2:(Math.random()<.4?1:0),aimX=tg.x,aimY=tg.y-tg.cy;
  if(smart){
    if(T==='vortex'){const nv=nearVoid(tg.x,tg.y);if(nv&&nv.d<150){if(!ready)shot=Math.random()<.5?0:1;aimX=tg.x+(shot===0?-nv.dir:nv.dir)*34;}}
    else if(T==='delver'){const dep=groundDepth(tg.x|0,tg.y);if(!ready)shot=dep<95?0:(openSky(tg.x|0,tg.y)?(Math.random()<.5?0:1):1);if(shot!==1)aimY=tg.y+4;}
    else if(T==='volt'){if(!ready)shot=openSky(tg.x|0,tg.y)?1:0;}
    else if(T==='glacier'){if(!ready)shot=Math.random()<.5?1:0;}
    else if(T==='leech'){if(!ready)shot=0;}
    else if(T==='anchor'){
      /* Grapple when the target stands near a drop on our side: dragging it towards us pulls it over the edge */
      const nv=nearVoid(tg.x,tg.y),toUs=Math.sign(v.x-tg.x);shot=ready?2:0;
      if(!ready&&nv&&nv.dir===toUs&&nv.d<100&&Math.random()<.6)shot=1;}
    else if(T==='magnet'){
      /* Repulsor near ourselves when hurt and unprotected, so the next enemy shots bend away */
      shot=ready?2:0;
      if(!ready&&v.hp<v.maxhp*.4&&!S.fields.some(f=>f.team===v.team)&&Math.random()<.35){const dir=tg.x>=v.x?1:-1,cx=Math.round(v.x+dir*70),gy=groundAt(cx,Math.round(v.y));if(gy!==null){shot=1;aimX=cx;aimY=gy;}}}
    else if(T==='echo'){if(!ready)shot=Math.random()<.5?1:0;}
    else if(T==='prism'){if(!ready)shot=openSky(tg.x|0,tg.y)&&Math.random()<.25?1:0;}
    else if(T==='mason'||T==='seedling'){
      /* Dam: raise a mound between us and the target when we are hurt or in close and nothing shields us yet */
      const dir=tg.x>=v.x?1:-1,dist=Math.abs(tg.x-v.x);shot=ready?2:0;
      if(!ready&&dist>170&&!hasCover(v,dir)&&v.hp<v.maxhp*.45&&tg.hp>v.hp&&S.turnN-(v.damT??-9)>=4&&Math.random()<.6){
        const cx=Math.round(v.x+dir*clamp(dist*.18,70,110)),gy=groundAt(cx,Math.round(v.y));
        if(gy!==null){shot=1;aimX=cx;aimY=gy;}}
    }
    else if(T==='mirage'){
      /* Swap: trade places when our spot is dangerous and the target's is not, so the target inherits the danger */
      shot=ready?2:0;
      const nv=nearVoid(v.x,v.y),stuck=(nv&&nv.d<60)||(inBurn(v.x,v.y)&&v.moveLeft<40);
      if(!ready&&stuck&&!unsafeSpot(v,tg.x,tg.y)&&!tg.hidden&&!tg.decoy&&Math.abs(tg.x-v.x)>80)shot=1;
    }
    else if(T==='quill'){if(!ready)shot=Math.abs(tg.x-v.x)<380?0:(Math.random()<.5?1:0);}
  }
  if(tg.hidden)aimX+=rand(-170,170);
  v.shot=shot;if(shotOf(v).heal)v.shot=0;
  v.facing=tg.x>=v.x?1:-1;
  const search=spec=>{
    let best=null;
    const tryIt=(ang,pw)=>{const r=simulate(v,ang,pw,spec);if(!r)return;let d=Math.hypot(r.x-aimX,r.y-aimY);for(const m of mates)if(Math.hypot(r.x-m.x,r.y-(m.y-m.cy))<spec.blast+30)d+=600;if(smart&&r.twT<9&&r.twT>=TWT&&d<50)d-=10;if(!best||d<best.d)best={ang,pw,d};};
    for(let ang=12;ang<=88;ang+=4)for(let pw=16;pw<=100;pw+=3)tryIt(ang,pw);
    if(best){const b0=best;for(let a=b0.ang-3;a<=b0.ang+3;a++)for(let p=b0.pw-2;p<=b0.pw+2;p++)tryIt(clamp(a,0,90),clamp(p,5,100));}
    return best;
  };
  const exact=s=>s.swap||s.mound||(s.tree&&!s.chill)||(s.field&&Math.abs(aimX-tg.x)>40);
  let best=search(shotOf(v));
  /* Swap and Dam only pay off when they land where intended: otherwise fall back to the basic shot at the target */
  if(exact(shotOf(v))&&(!best||best.d>(shotOf(v).swap?24:30))){v.shot=0;aimX=tg.x;aimY=tg.y-tg.cy;if(tg.hidden)aimX+=rand(-170,170);best=search(shotOf(v));}
  if(!best)best={ang:60,pw:60,d:999};
  if(shotOf(v).mound||shotOf(v).tree)v.damT=S.turnN;
  /* a second Swap would swap straight back, and a second Dam is wasted */
  v.dual=v.items.dual>0&&v.shot!==2&&!exact(shotOf(v))&&(v.raid||(smart?best.d<28:Math.random()<.25));
  v.od=smart&&v.items.od>0&&!exact(shotOf(v))&&best.d<36;
  const n=[{a:6,p:9},{a:2.4,p:4.5},{a:.8,p:1.6}][S.cfg.diff]||{a:2.4,p:4.5},fg=(S.wx&&S.wx.k==='fog'&&!S.wx.out&&Math.abs(tg.x-W/2)<FOGR?1.9:1)*(wxOn('eclipse')?1.7:1);
  return {ang:clamp(best.ang+gauss()*n.a*fg,0,90),pw:clamp(best.pw+gauss()*n.p*fg,8,100)};
}
function aiMove(v){
  /* decide where to walk before shooting: out of danger first, then towards a crate */
  for(const b of S.burns)if(Math.abs(v.x-b.x)<b.r+26&&Math.abs(v.y-b.y)<b.r+40)return {dir:v.x>=b.x?1:-1,t:1.2};
  const nv=nearVoid(v.x,v.y);if(nv&&nv.d<46)return {dir:-nv.dir,t:.8};
  if(S.koth){const dz=S.koth.x-v.x;if(Math.abs(dz)>S.koth.r*.5&&!trapBetween(v,v.x,S.koth.x))return {dir:Math.sign(dz),t:Math.min(Math.abs(dz)-S.koth.r*.3,v.moveLeft)/58+.1};}
  if(v.y>seaY()-10){const up=[-1,1].map(d=>{const gy=groundTop(v.x+d*80);return gy===null?H:gy;});return {dir:up[0]<up[1]?-1:1,t:1.4};}
  let c=null;for(const q of S.crates)if(q.landed&&Math.abs(q.x-v.x)<v.moveLeft*.9&&Math.abs(q.y-v.y)<70&&!trapBetween(v,v.x,q.x)&&(!c||Math.abs(q.x-v.x)<Math.abs(c.x-v.x)))c=q;
  if(c)return {dir:c.x>=v.x?1:-1,t:Math.abs(c.x-v.x)/58+.15};
  let dir=Math.random()<.5?-1:1;if(trapBetween(v,v.x,v.x+dir*45))dir=-dir;
  return {dir,t:Math.random()<.4?rand(.2,.7):0};
}
/* an enemy trap lies on the ground between x0 and x1 at roughly v's height */
const trapBetween=(v,x0,x1)=>S.traps.some(t=>t.team!==v.team&&t.x>Math.min(x0,x1)-20&&t.x<Math.max(x0,x1)+20&&Math.abs(t.y-v.y)<40);
/* the next few pixels of walking in dir would step onto an enemy trap */
const trapAhead=(v,dir)=>S.traps.some(t=>t.team!==v.team&&(t.x-v.x)*dir>0&&Math.abs(t.x-v.x)<22&&Math.abs(t.y-v.y)<30);
function aiUpdate(v,dt){
  const A=S.ai;if(v.falling)return;
  const smart=S.cfg.diff>0||S.cfg.campaign!==undefined;
  A.t-=dt;
  if(A.phase==='think'){
    if(A.t<=0){
      if(v.items.repair>0&&v.hp<v.maxhp*.35&&Math.random()<.7){useRepair(v);return;}
      if(smart&&v.items.shield>0&&!v.shield&&v.hp<v.maxhp*.55&&Math.random()<.45){useShield(v);return;}
      if(smart&&v.items.decoy>0&&Math.random()<.6)useDecoy(v);
      const mv=smart?aiMove(v):{dir:Math.random()<.5?-1:1,t:Math.random()<.5?rand(.2,.8):0};
      A.phase='move';A.dir=mv.dir;A.t=mv.t;
    }
  }else if(A.phase==='move'){
    if(smart&&A.t>0&&trapAhead(v,A.dir))A.t=0;
    if(A.t>0&&v.moveLeft>0)drive(v,A.dir,dt,true);
    else{A.plan=aiPlan(v);A.phase='aim';}
  }else if(A.phase==='aim'){
    const d=A.plan.ang-v.angle,st=70*dt;
    if(Math.abs(d)<=st){v.angle=A.plan.ang;A.phase='charge';v.power=0;S.charging=true;}else v.angle+=Math.sign(d)*st;
  }else if(A.phase==='charge'){
    v.power=Math.min(A.plan.pw,v.power+55*dt);
    if(v.power>=A.plan.pw)fire(v);
  }
}
