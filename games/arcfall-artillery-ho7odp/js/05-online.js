/* Arcfall · Online play: rooms, lobby, snapshots, input forwarding, rejoin, host migration, emotes. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- online play ---------- */
/* Host-authoritative, up to 3 v 3. The room's creator (pid 0) runs the game and is connected to every guest; guests build
   the same world from a shared seed, then only draw what the host streams (snapshots ~20 times a second, plus terrain edits,
   new effect objects and sounds) and send their own input back. Browser to browser over WebRTC, paired by PeerJS's free server.
   Each player controls one fighter; isLocal(v) is "this fighter is mine", mine(w) is "my team won". */
const PEER_SRC='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',SPECMAX=6,MAXP=6,TEAMMAX=3,GRACE=30000;
const peerId=c=>'arcfall-ez8-'+c.toLowerCase();
/* ICE servers: Google STUN, our own TURN relay on the game server (for networks that block direct browser-to-browser
   links; quota- and bandwidth-limited, private ranges denied, see tools/server/turnserver.conf) and PeerJS's public TURN */
const PEER_OPTS={config:{iceServers:[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:['turn:166.108.205.130:3478?transport=udp','turn:166.108.205.130:3478?transport=tcp'],username:'arcfall',credential:'8PnUHLXecdryZ3AvVARo'},
  {urls:'turn:eu-0.turn.peerjs.com:3478',username:'peerjs',credential:'peerjsp'}]}};
const onlineGame=()=>NET.on&&S&&S.cfg&&S.cfg.online;
const heldOf=pid=>NET.heldBy[pid]||(NET.heldBy[pid]={left:false,right:false,up:false,down:false,fire:false},NET.heldAtBy[pid]={},NET.heldBy[pid]);
const playerBy=pid=>NET.players.find(q=>q.pid===pid);
const cleanName=t=>String(t||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)||'Player';
/* the client id survives a reload of this tab (sessionStorage), so a dropped player can rejoin their own seat */
const CID=(()=>{try{let c=sessionStorage.getItem('arcfall.cid');if(!c){c=Math.random().toString(36).slice(2,10);sessionStorage.setItem('arcfall.cid',c);}return c;}catch(e){return Math.random().toString(36).slice(2,10);}})();
function teamSizes(m){const t=m&&m.cfg&&m.cfg.types;return t?[t[0].length,t[1].length]:[1,1];}
/* how a team is named from this browser's point of view */
function sideName(m,i){
  if(!(m&&m.cfg&&m.cfg.online))return m?m.names[i]:'';
  const big=teamSizes(m).some(n=>n>1);if(big)return i===NET.myTeam?'Your team':'Other team';
  if(i===NET.myTeam)return 'You';const nm=m.cfg.names&&m.cfg.names[i]&&m.cfg.names[i][0];return nm||'Opponent';
}
function loadPeer(){
  if(window.Peer)return Promise.resolve();
  return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=PEER_SRC;sc.onload=()=>res();sc.onerror=()=>rej(new Error('Could not load the networking library. Check the internet connection.'));document.head.appendChild(sc);});
}
function sendTo(conn,o){if(conn&&conn.open){try{conn.send(o);}catch(e){}}}
/* host: to every connected guest; guest: to the host */
function netSend(o){if(NET.host){for(const q of NET.players)if(q.conn&&q.connected!==false)sendTo(q.conn,o);}else sendTo(NET.conn,o);}
function netSound(k,a){if(NET.host&&!NET.inMusic&&onlineGame())(NET.snd||(NET.snd=[])).push([k,a]);}
/* on a guest, input is sent to the host instead of acted on; returns true when it was forwarded */
function netGuestInput(f,a){if(!(onlineGame()&&!NET.host)||NET.remote!==false)return false;netSend({t:'in',f,a});return true;}
function netApplyInput(pid,m){
  if(!onlineGame()||S.over)return;NET.remote=pid;
  try{
    if(m.f==='press')press(String(m.a[0]));else if(m.f==='release')release(String(m.a[0]));
    else if(m.f==='pickShot')pickShot(+m.a[0]);else if(m.f==='toggleItem')toggleItem(String(m.a[0]));
    else if(m.f==='aim'){if(canAct()){const v=S.cur;v.angle=clamp(+m.a[0]||0,0,90);v.power=clamp(+m.a[1]||0,0,100);v.facing=m.a[2]<0?-1:1;}}
    else if(m.f==='fire'){if(canAct()&&S.cur.power>=8)fire(S.cur);}
    else if(m.f==='cancel')cancelCharge();
  }finally{NET.remote=false;}
}
/* run fn with Math.random replaced by a seeded generator (mulberry32), so every browser builds the same world */
function seeded(seed,fn){
  const real=Math.random;let a=seed>>>0;
  Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
  NET.seeding=true;try{fn();}finally{Math.random=real;NET.seeding=false;}
}
function netNewGame(cfg,seed){
  initAudio();if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}
  NET.ev=[];NET.evlog=[];NET.snd=[];NET.pmap=new Map();NET.inMatch=true;for(const q of NET.players)q.ready=!!q.bot;
  $('nextRound').textContent='NEXT ROUND';
  hideAll();seeded(seed,()=>newGame(cfg));
  if(NET.music){startMusic(NET.music);NET.music=null;}
}
/* terrain edits are replayed on guests by calling the same function; the round's log lets a rejoining guest catch up */
let netDepth=0;
function netWrap(name,f){return function(...a){if(NET.host&&netDepth===0&&onlineGame()){NET.ev.push([name,a]);NET.evlog.push([name,a]);}netDepth++;try{return f.apply(this,a);}finally{netDepth--;}};}
/* the terrain functions are wrapped with netWrap at the end of 08-content.js, once they are all defined */
/* ----- host: snapshots ----- */
const VF=['id','team','pid','pname','type','x','y','hp','maxhp','angle','power','facing','alive','shield','hidden','falling','ss','shot','dual','tele','bridge','moveLeft','moveMax','hurtT','recoil','lastPower','slide','decoy','scale','cy','rad','boss','delay','hue','hat','items','isAI'];
const NEWK=['parts','gusts','texts','rings','fires','bolts','fx','goo'];
const plain=o=>{const c={};for(const k in o)if(k!=='_n'&&k!=='t0')c[k]=o[k];return c;};
function netSnap(){
  const vs=S.vehicles.map(v=>{const o={};for(const k of VF)o[k]=v[k];o.mv=S.time-(v.drv===undefined?-9:v.drv);
    if(v.lastPath&&S.state==='aim'&&v.lpSent!==v.lastPath){v.lpSent=v.lastPath;o.lp=v.lastPath;}return o;});
  const pr=S.proj.map(p=>({n:p.nid||(p.nid=++NET.projSeq),x:p.x,y:p.y,vx:p.vx,vy:p.vy,bx:p.bx,by:p.by,look:p.look,sc:p.sc,mode:p.mode,boost:p.boost,split:p.split,dived:p.dived,dropped:p.dropped,o:p.owner?p.owner.team:-1,op:p.owner?p.owner.pid:-1,
    sp:{bolt:!!p.spec.bolt,chill:p.spec.chill,heal:p.spec.heal,knock:p.spec.knock,ss:p.spec.ss,dive:p.spec.dive,drops:p.spec.drops}}));
  /* new effect objects since the last snapshot; particles are capped so a big explosion cannot make one huge message */
  const nw={};for(const k of NEWK){const out=[];for(const o of S[k])if(!o._n){o._n=1;if(k==='goo'&&(o.loc||out.length>=90))continue;if(k!=='parts'||out.length<160)out.push(plain(o));}if(out.length)nw[k]=out;}
  const c=S.cam;
  return {t:'s',state:S.state,cur:S.cur?S.cur.id:-1,timer:S.timer,over:S.over,time:S.time,turnN:S.turnN,wind:S.wind,cam:{tx:c.tx,ty:c.ty,tz:c.tz,hold:c.hold},charging:S.charging,
    banner:S.banner,skill:S.skill,cut:S.cut?{v:S.cut.v.id,t:S.cut.t,max:S.cut.max,name:S.cut.name,sub:S.cut.sub}:null,dim:S.dim,dimHold:S.dimHold,flash:S.flash,flashCol:S.flashCol,shake:S.shake,
    tw:S.tw,wx:S.wx,marks:S.marks,burns:S.burns,traps:S.traps,crates:S.crates,props:S.props,v:vs,p:pr,nw,x:extSnap(),ev:NET.ev.splice(0),snd:(NET.snd||[]).splice(0)};
}
function netTick(dt){
  if(!(NET.host&&onlineGame()))return;
  hostSeats();
  NET.acc+=dt;if(NET.acc<.05)return;NET.acc=0;netSend(netSnap());
}
/* a dropped player's turns are skipped for GRACE ms; after that the computer plays their fighter */
function hostSeats(){
  const now=Date.now();
  for(const q of NET.players)if(q.connected===false&&!q.ai&&now-q.dropT>GRACE){q.ai=true;for(const v of S.vehicles)if(v.pid===q.pid&&!v.decoy){v.isAI=true;S.texts.push({x:v.x,y:v.y-130,text:'CPU',life:1.6,color:'#d9d9e8',size:22});}netLobby();}
  const v=S.cur;
  if(v&&!S.over&&S.state==='aim'&&!v.isAI){const q=playerBy(v.pid);if(q&&q.connected===false){S.texts.push({x:v.x,y:v.y-130,text:'AWAY',life:1.4,color:'#d9d9e8',size:22});toResolve(v,500);}}
}
/* ----- guest: apply snapshots and keep effects moving between them ----- */
function netApply(m){
  if(!onlineGame()||NET.host)return;
  for(const e of m.ev||[])if(TERR[e[0]])TERR[e[0]](...e[1]);
  for(const d of m.snd||[]){if(d[0]==='tone')tone(...d[1]);else noise(...d[1]);}
  S.time=m.time;S.state=m.state;S.timer=m.timer;S.turnN=m.turnN;S.charging=m.charging;S.wind=m.wind;
  const c=S.cam;c.tx=m.cam.tx;c.ty=m.cam.ty;c.tz=m.cam.tz;c.hold=m.cam.hold;
  S.dim=m.dim;S.dimHold=m.dimHold;S.flash=m.flash;S.flashCol=m.flashCol;S.shake=Math.max(S.shake,m.shake);
  if(m.x)extApply(m.x);
  S.tw=m.tw;S.wx=m.wx;S.marks=m.marks;S.burns=m.burns;S.traps=m.traps;S.crates=m.crates;S.props=m.props;S.skill=m.skill;
  for(const o of m.v){let v=S.vehicles.find(q=>q.id===o.id);if(!v){v={vx:0,fx:0,air:false};S.vehicles.push(v);}
    for(const k of VF)v[k]=o[k];v.drv=S.time-o.mv;if(o.lp)v.lastPath=o.lp;
    v.owner=isLocal(v)?'You':v.pname||'Player';v.name=v.decoy?'Decoy':v.owner;}
  S.cur=S.vehicles.find(q=>q.id===m.cur)||S.cur;
  S.cut=m.cut?{v:S.vehicles.find(q=>q.id===m.cut.v)||S.cur,t:m.cut.t,max:m.cut.max,name:m.cut.name,sub:m.cut.sub}:null;
  if(m.banner){const b=Object.assign({},m.banner);if(b.turn!==undefined){const bv=S.vehicles.find(q=>q.id===b.turn);if(bv)b.text=(isLocal(bv)?'YOUR':String(bv.pname||'').toUpperCase()+"'S")+' TURN';}S.banner=b;}else S.banner=null;
  const map=new Map(),list=[];
  for(const q of m.p){const p=NET.pmap.get(q.n)||{trail:[],dead:false};Object.assign(p,q);p.spec=q.sp;p.owner=q.o>=0?{team:q.o,pid:q.op,isAI:false}:null;map.set(q.n,p);list.push(p);}
  NET.pmap=map;S.proj=list;
  for(const k in m.nw)for(const o of m.nw[k])S[k].push(o);
}
function guestUpdate(dt){
  const cm=S.cam;
  if(S.wipe>0)S.wipe-=dt;S.flash=Math.max(0,S.flash-dt*2.6);if(S.dimHold>0)S.dimHold-=dt;else S.dim=Math.max(0,S.dim-dt*1.4);
  {const k=Math.min(1,dt*8);cm.z+=(cm.tz-cm.z)*k;cm.x+=(cm.tx-cm.x)*k;cm.y+=(cm.ty-cm.y)*k;}
  if(S.cut){S.cut.t+=dt;if(S.cut.t>=S.cut.max)S.cut=null;}
  if(S.skill){S.skill.t+=dt;if(S.skill.t>S.skill.max)S.skill=null;}
  S.time+=dt;
  for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.max);
  for(const c of S.clouds){c.x+=(S.wind.x*1.6+4)*dt*(c.far?.4:1);if(c.x>W+240)c.x=-240;if(c.x<-240)c.x=W+240;}
  for(const p of S.proj){if(p.mode==='fly'&&p.twT===undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=G*dt;}p.trail.push(p.x,p.y);if(p.trail.length>(p.spec&&p.spec.ss?48:32))p.trail.splice(0,2);}
  for(const v of S.vehicles){if(v.hurtT>0)v.hurtT-=dt;if(v.recoil>0)v.recoil=Math.max(0,v.recoil-5*dt);}
  for(const p of S.parts)partStep(p,dt);S.parts=S.parts.filter(p=>p.life>0);
  for(const q of S.gusts){q.t+=dt;q.x+=S.wind.x*30*dt;q.y+=S.wind.y*30*dt;}S.gusts=S.gusts.filter(q=>q.t<q.max);
  for(const t of S.texts){t.y-=26*dt;t.life-=dt;}S.texts=S.texts.filter(t=>t.life>0);
  for(const b of S.bolts)b.life-=dt;S.bolts=S.bolts.filter(b=>b.life>0);
  for(const r of S.rings)r.life-=dt;S.rings=S.rings.filter(r=>r.life>0);
  for(const f of S.fires)f.life-=dt;S.fires=S.fires.filter(f=>f.life>0);
  if(S.tw)S.tw.t+=dt;
  for(const v of S.vehicles){if(v.hurtT>(v.hurt0||0)+.2)jelly(v,-4);v.hurt0=v.hurtT;updateJelly(v,dt);if(v.y>seaY()+6&&!v.wet){v.wet=1;seaSplash(v.x,true);}else if(v.y<seaY()-6)v.wet=0;}
  for(const p of S.proj){if(p.y>seaY()&&!p.wet){p.wet=1;seaSplash(p.x,!!(p.spec&&p.spec.ss));}if(p.mode!=='burrow')trailGoo(p,dt);}
  updateGoo(dt);updateSea(dt);if(S.koFx){S.koFx.t+=dt;if(S.koFx.t>S.koFx.max)S.koFx=null;}
  updateAmbient(dt);
  if(S.banner){S.banner.life-=dt;if(S.banner.life<=0)S.banner=null;}
  S.shake=Math.max(0,S.shake-40*dt);
}
/* ----- emotes: quick reactions shown over a player's fighter ----- */
const EMOTES=['Nice shot!','Oops','Ha ha','Wow','GG','Hurry up'];
let EMO=[];
function showEmote(pid,k){const text=EMOTES[k];if(!text)return;EMO=EMO.filter(e=>e.pid!==pid);EMO.push({pid,text,t:performance.now()});tone(880,1180,.08,'triangle',.05);}
function sendEmote(k){
  if(!onlineGame())return;const now=performance.now();if(now-(NET.lastEmote||0)<900)return;NET.lastEmote=now;
  if(NET.host){showEmote(NET.me,k);netSend({t:'emote',pid:NET.me,k});}else netSend({t:'emote',k});
}
function drawEmotes(g){
  if(!EMO.length||!S)return;const now=performance.now();EMO=EMO.filter(e=>now-e.t<3500);
  for(const e of EMO){const v=S.vehicles.find(q=>q.pid===e.pid&&!q.decoy&&q.alive);if(!v)continue;
    const age=(now-e.t)/1000,a=clamp(Math.min(age*6,(3.5-age)*3),0,1),pop=age<.15?.7+age*2:1,x=clamp(v.x,70,W-70),y=v.y-150-(v.scale-1)*70;
    g.save();g.globalAlpha=a;g.translate(x,y);g.scale(pop,pop);g.font=FONT(16,800);const w=g.measureText(e.text).width+22;
    g.fillStyle=OL;rr(g,-w/2-3,-17,w+6,32,15);g.fill();g.fillStyle='#fff';rr(g,-w/2,-14,w,26,12);g.fill();
    g.beginPath();g.moveTo(-6,12);g.lineTo(0,22);g.lineTo(6,12);g.closePath();g.fillStyle=OL;g.fill();g.beginPath();g.moveTo(-4,11);g.lineTo(0,18);g.lineTo(4,11);g.closePath();g.fillStyle='#fff';g.fill();
    g.fillStyle=OL;g.textAlign='center';g.fillText(e.text,0,5);g.restore();}
}
/* ----- lobby state (host keeps it, everyone renders it) ----- */
const pubPlayer=q=>({spec:!!q.spec,acct:q.acct||null,r:q.r||null,pid:q.pid,name:q.name,team:q.team,pick:q.pick,look:q.look,ready:!!q.ready,connected:q.connected!==false,ai:!!q.ai,bot:!!q.bot});
/* computer players the host adds to fill seats; they are always ready and play at Normal */
function hostAddBot(t){
  if(!NET.host||NET.inMatch||NET.players.length>=MAXP||NET.players.filter(q=>q.team===t).length>=TEAMMAX)return;
  const used=new Set(NET.players.map(q=>q.pick)),all=Object.keys(VEH),opts=all.filter(k=>!used.has(k)),list=opts.length?opts:all;
  let n=1;while(NET.players.some(q=>q.name==='CPU '+n))n++;
  NET.players.push({pid:++NET.pidSeq,cid:null,name:'CPU '+n,team:t,pick:list[Math.floor(Math.random()*list.length)],look:{},ready:true,connected:true,bot:true});netLobby();
}
function hostRemoveBot(pid){if(!NET.host||NET.inMatch)return;NET.players=NET.players.filter(q=>!(q.bot&&q.pid===pid));netLobby();}
function netLobby(){
  if(!NET.host)return;
  netSend({t:'lobby',players:NET.players.map(pubPlayer),best:NET.best,map:NET.map,rule:NET.rule,inMatch:NET.inMatch});renderOnline();
}
function netShare(){netSend({t:'m',M,players:NET.players.map(pubPlayer)});}
const RULEN={classic:'classic rules',koth:'King of the Hill',raid:'Boss Raid (everyone against a computer Titan)',brawl:'Brawl (every player for themselves)'};
function lobbyCanStart(){
  const P=NET.players.filter(q=>q.connected!==false&&!q.spec),a=P.filter(q=>q.team===0).length,b=P.filter(q=>q.team===1).length,ready=P.every(q=>q.ready&&q.pick);
  if(NET.rule==='raid')return P.length>=1&&P.length<=TEAMMAX&&ready&&P.some(q=>!q.bot);
  if(NET.rule==='brawl')return P.length>=2&&ready;
  return P.length>=2&&a>=1&&b>=1&&a<=TEAMMAX&&b<=TEAMMAX&&ready;
}
/* changes to my own lobby entry */
function myUpdate(ch){
  const me=playerBy(NET.me);if(!me)return;
  if(ch.pick&&ch.pick!==me.pick||ch.team!==undefined&&ch.team!==me.team)ch.ready=ch.ready===undefined?false:ch.ready;
  if(NET.host){applyPlayerUpdate(me,ch);netLobby();}else{Object.assign(me,ch);renderOnline();netSend(Object.assign({t:'me'},ch));}
}
function applyPlayerUpdate(q,ch){
  if(NET.inMatch&&(ch.pick||ch.team!==undefined))return;
  if(ch.name!==undefined)q.name=cleanName(ch.name);
  if(ch.pick&&VEH[ch.pick]){if(ch.pick!==q.pick)q.ready=false;q.pick=ch.pick;q.look=ch.look||{};}
  if(ch.team===0||ch.team===1){if(ch.team!==q.team&&NET.players.filter(o=>o.team===ch.team&&o.connected!==false).length<TEAMMAX){q.team=ch.team;q.ready=false;}}
  if(ch.ready!==undefined&&!q.spec)q.ready=!!ch.ready;
  if(ch.spec===false&&q.spec&&!NET.inMatch&&NET.players.filter(o=>!o.spec).length<MAXP){q.spec=false;q.watchOnly=false;q.ready=false;q.team=NET.players.filter(o=>o.team===0&&!o.spec).length<=NET.players.filter(o=>o.team===1&&!o.spec).length?0:1;}
}
/* ----- messages ----- */
function hostRecv(q,m){
  q.lastRx=Date.now();if(m.t==='hb')return;
  if(m.t==='in')netApplyInput(q.pid,m);
  else if(m.t==='me'){applyPlayerUpdate(q,m);netLobby();}
  else if(m.t==='buy'&&M&&M.cfg.online){const team=q.team,it=SHOP.find(x=>x.k===m.k);if(it&&M.gold[team]>=it.cost&&M.up[team][it.k]<it.max){M.gold[team]-=it.cost;M.up[team][it.k]++;}netShare();if(!$('shop').classList.contains('hidden'))renderShop();}
  else if(m.t==='ready'){q.ready=true;netCheckReady();}
  else if(m.t==='chat')chatAccept(q,m.text);
  else if(m.t==='emote'){const k=+m.k;if(EMOTES[k]&&Date.now()-(q.lastEmote||0)>800){q.lastEmote=Date.now();showEmote(q.pid,k);netSend({t:'emote',pid:q.pid,k});}}
  else if(m.t==='bye'){q.bye=true;try{q.conn.close();}catch(e){}hostDrop(q);}
}
function guestRecv(m){
  NET.lastRx=Date.now();if(m.t==='hb')return;
  if(m.t==='s')netApply(m);
  else if(m.t==='welcome'){NET.me=m.pid;NET.on=true;NET.retry=null;NET.migrate=null;NET.watchJoin=false;onStatus(m.spec?'A match is in progress: you are watching, and you join in when it ends.':'Connected. Pick a fighter and a team, then press Ready.');sfx.coin();}
  else if(m.t==='lobby'){NET.players=m.players;NET.best=m.best;NET.map=m.map;NET.rule=m.rule||'classic';NET.inMatch=m.inMatch;const me=playerBy(NET.me);if(me&&!m.inMatch)NET.myTeam=me.team; /* in a match the side comes from the match settings (raid and brawl differ from the room's teams) */renderOnline();if(!$('shop').classList.contains('hidden'))renderShop();}
  else if(m.t==='start'){M=m.M;NET.cfg=m.cfg;NET.myTeam=myTeamIn(m.cfg);netNewGame(m.cfg,m.seed);}
  else if(m.t==='resync'){M=m.M0;NET.cfg=m.cfg;NET.myTeam=myTeamIn(m.cfg);netNewGame(m.cfg,m.seed);for(const e of m.evlog)if(TERR[e[0]])TERR[e[0]](...e[1]);M=m.M;S.m=M;onStatus(NET.myTeam<0?'Watching the match in progress.':'Back in the match.');}
  else if(m.t==='chk'&&onlineGame()){if(m.h!==worldHash()){console.warn('Arcfall: world mismatch',m.h,worldHash());netLost('The games went out of sync.');}}
  else if(m.t==='end'&&onlineGame()){M=m.M;S.m=M;S.st=m.st;S.proj=[];const w=S.vehicles.find(v=>v.id===m.w)||null;gameOver(w);}
  else if(m.t==='m'){M=m.M;if(m.players)NET.players=m.players;if(!$('shop').classList.contains('hidden'))renderShop();}
  else if(m.t==='chat')chatAdd(m);
  else if(m.t==='emote')showEmote(m.pid,+m.k);
  else if(m.t==='full'){NET.noRetry=true;netLeave();show('online');onStatus(m.reason,true);}
  else if(m.t==='bye'){NET.noRetry=true;hostGone('The host closed the room.');}
}
const myTeamIn=cfg=>{for(let i=0;i<cfg.pids.length;i++)if(cfg.pids[i].includes(NET.me))return i;return -1;};
/* NEXT ROUND: everyone still connected confirms, then the host starts it */
function netReady(){
  const me=playerBy(NET.me);if(me)me.ready=true;$('nextRound').textContent='WAITING FOR OTHERS…';
  if(NET.host)netCheckReady();else netSend({t:'ready'});
}
function netCheckReady(){
  netShare();if(!$('shop').classList.contains('hidden'))renderShop();
  const P=NET.players.filter(q=>q.connected!==false);
  if(NET.inMatch&&S&&S.over&&!$('shop').classList.contains('hidden')&&P.filter(q=>!q.spec).every(q=>q.ready))netStartRound();
}
function netStartRound(){
  const seed=(Math.random()*2147483647)|0,M0=JSON.parse(JSON.stringify(M));
  NET.round0={cfg:NET.cfg,seed,M0};
  netSend({t:'start',cfg:NET.cfg,seed,M:M0});
  netNewGame(NET.cfg,seed);
  netSend({t:'chk',h:worldHash()});netLobby();
}
function netStartMatch(){
  if(!NET.host||!lobbyCanStart())return;
  const rule=NET.rule||'classic',P=NET.players.filter(o=>o.connected!==false&&!o.spec).sort((a,b)=>a.pid-b.pid);
  let types=[[],[]],pids=[[],[]],names=[[],[]],look=[[],[]];const extra={};
  if(rule==='brawl'){types=[];pids=[];names=[];look=[];for(const q of P){types.push([q.pick]);pids.push([q.pid]);names.push([q.name]);look.push([q.look||{}]);q.ai=false;}extra.ffa=true;}
  else if(rule==='raid'){
    /* everyone on one side against a computer Titan, which gets tougher with more heroes */
    for(const q of P){types[0].push(q.pick);pids[0].push(q.pid);names[0].push(q.name);look[0].push(q.look||{});q.ai=false;}
    const all=Object.keys(VEH),tp=all[Math.floor(Math.random()*all.length)],tid=++NET.pidSeq;
    types[1]=[tp];pids[1]=[tid];names[1]=['Titan '+VEH[tp].name];look[1]=[{}];Object.assign(extra,{boss:true,bossHp:1.8+1.1*P.length,bossDmg:1.3,titan:tid});}
  else for(const q of P){types[q.team].push(q.pick);pids[q.team].push(q.pid);names[q.team].push(q.name);look[q.team].push(q.look||{});q.ai=false;}
  const bots=NET.players.filter(q=>q.bot&&!q.spec).map(q=>q.pid);if(extra.titan)bots.push(extra.titan);
  if(rule==='classic')Object.assign(extra,rankedCfg(P)||{});
  NET.cfg=Object.assign({mode:'online',online:true,diff:1,best:rule==='brawl'||rule==='raid'?1:NET.best,map:NET.map,theme:'random',weather:'on',crates:true,types,pids,names,look,ai:types.map(()=>false),bots,rule,koth:rule==='koth'||undefined},extra);
  NET.myTeam=myTeamIn(NET.cfg);newMatch(NET.cfg);netStartRound();
}
/* the match is over: everyone goes back to the room with their picks kept but not ready, so they can re-pick or just ready up */
function hostMatchOver(){if(!NET.host)return;NET.inMatch=false;for(const q of NET.players){q.ready=!!q.bot;if(q.spec&&!q.watchOnly){q.spec=false;q.team=NET.players.filter(o=>o.team===0&&!o.spec).length<=NET.players.filter(o=>o.team===1&&!o.spec).length?0:1;}}NET.players=NET.players.filter(q=>q.connected!==false);netLobby();}
/* ----- connections ----- */
function hostAccept(conn){
  conn.on('open',()=>{
    conn.on('data',m=>{
      if(!m||typeof m!=='object')return;
      if(m.t==='peek'){const hum=NET.players.filter(o=>!o.bot&&o.connected!==false).length,bots=NET.players.filter(o=>o.bot).length;
        sendTo(conn,{t:'info',n:hum,bots,open:!NET.inMatch&&hum<MAXP,watch:NET.inMatch&&NET.players.filter(o=>o.spec).length<SPECMAX,pub:!!NET.pub});setTimeout(()=>{try{conn.close();}catch(e){}},400);return;}
      if(m.t==='hello'){
        let q=NET.players.find(o=>o.cid===m.cid&&o.cid);
        if(q&&q.connected===false){q.conn=conn;q.connected=true;q.ai=false;q.bye=false;q.lastRx=Date.now();
          for(const v of (S&&S.vehicles)||[])if(v.pid===q.pid&&!v.decoy)v.isAI=false;
          sendTo(conn,{t:'welcome',pid:q.pid});netLobby();
          if(NET.inMatch&&NET.round0&&onlineGame())sendTo(conn,{t:'resync',cfg:NET.round0.cfg,seed:NET.round0.seed,M0:NET.round0.M0,M,evlog:NET.evlog});
          if(S)S.texts.push({x:W/2,y:120,text:q.name+' is back',life:2,color:'#fff',size:24});
          conn.on('data',d=>{if(d&&typeof d==='object'&&d.t!=='hello')hostRecv(q,d);});conn.on('close',()=>{if(q.conn===conn)hostDrop(q);});return;}
        if(NET.inMatch||m.watch){
          /* a spectator: anyone who asks to watch, and anyone joining mid-match (who becomes a player when it ends) */
          if(NET.players.filter(o=>o.spec).length>=SPECMAX){sendTo(conn,{t:'full',reason:'That room is full (6 players).'});setTimeout(()=>conn.close(),300);return;}
          const sq={pid:++NET.pidSeq,cid:m.cid,name:cleanName(m.name),team:0,pick:VEH[m.pick]?m.pick:'bulwark',look:m.look||{},ready:false,connected:true,conn,lastRx:Date.now(),spec:true,watchOnly:!!m.watch,acct:acctClaim(m),r:+m.r||undefined};
          NET.players.push(sq);sendTo(conn,{t:'welcome',pid:sq.pid,spec:true});netLobby();
          if(NET.inMatch&&NET.round0&&onlineGame())sendTo(conn,{t:'resync',cfg:NET.round0.cfg,seed:NET.round0.seed,M0:NET.round0.M0,M,evlog:NET.evlog});
          if(S)S.texts.push({x:W/2,y:120,text:sq.name+' is watching',life:2,color:'#fff',size:24});
          conn.on('data',d=>{if(d&&typeof d==='object'&&d.t!=='hello')hostRecv(sq,d);});conn.on('close',()=>{if(sq.conn===conn){NET.players=NET.players.filter(o=>o!==sq);netLobby();}});return;}
        const seated=()=>NET.players.filter(o=>!o.spec).length;
        if(seated()>=MAXP){const b=NET.players.filter(o=>o.bot).pop();if(b)NET.players=NET.players.filter(o=>o!==b);}
        if(seated()>=MAXP){sendTo(conn,{t:'full',reason:'That room is full (6 players).'});setTimeout(()=>conn.close(),300);return;}
        const a=NET.players.filter(o=>o.team===0&&!o.spec).length,b=NET.players.filter(o=>o.team===1&&!o.spec).length;
        q={pid:++NET.pidSeq,cid:m.cid,name:cleanName(m.name),team:a<=b?0:1,pick:VEH[m.pick]?m.pick:'bulwark',look:m.look||{},ready:false,connected:true,conn,lastRx:Date.now(),acct:acctClaim(m),r:+m.r||undefined};
        NET.players.push(q);sendTo(conn,{t:'welcome',pid:q.pid});netLobby();sfx.coin();
        conn.on('data',d=>{if(d&&typeof d==='object'&&d.t!=='hello')hostRecv(q,d);});conn.on('close',()=>{if(q.conn===conn)hostDrop(q);});
      }
    });
  });
}
function hostDrop(q){
  if(q.connected===false)return;
  if(!NET.inMatch||q.bye&&!onlineGame()){NET.players=NET.players.filter(o=>o!==q);netLobby();return;}
  q.connected=false;q.dropT=Date.now();q.ready=false;
  if(S)S.texts.push({x:W/2,y:120,text:q.name+' dropped: 30 s to rejoin',life:2.4,color:'#fff',size:22});
  netLobby();if(!$('shop').classList.contains('hidden')){renderShop();netCheckReady();}
}
function onStatus(t,bad){const e=$('onStatus');e.textContent=t;e.classList.toggle('bad',!!bad);}
async function netCreate(pub,fixed){
  netLeave();onStatus(pub?'Opening a public room…':'Opening a room…');
  try{await loadPeer();}catch(e){onStatus(e.message,true);return;}
  const tryOpen=n=>{
    let code=fixed||(pub?pub[n]:'');while(!fixed&&!pub&&(!code||code.startsWith('PUB')))code=Array.from({length:5},()=>CODE_CH[Math.floor(Math.random()*CODE_CH.length)]).join('');
    if(!code){onStatus('Every public room is taken right now. Create a private room instead.',true);return;}
    const peer=new window.Peer(peerId(code),PEER_OPTS);NET.peer=peer;NET.host=true;NET.code=code;NET.pub=!!pub;
    peer.on('open',()=>{NET.on=true;NET.me=0;NET.myTeam=0;NET.pidSeq=0;NET.inMatch=false;
      NET.players=[{pid:0,cid:CID,name:cleanName(PF.name),team:0,pick:PF.pick||'bulwark',look:PF.eq[PF.pick||'bulwark']||{},ready:false,connected:true,acct:PF.acct&&PF.acct.token?PF.acct.name:null,r:PF.acct&&PF.acct.r||null}];
      setRoomUrl(code);renderOnline();onStatus(fixed?'The host left, so you host the room now (code '+code+'). The others are moving here.':pub?'Public room open. Anyone who presses Quick join lands here. Add computer players to start now, or wait for people.':'Room open. Share the code or the invite link; up to six players, three a side.');});
    peer.on('connection',hostAccept);
    peer.on('error',e=>{if(e.type==='unavailable-id'&&fixed&&n<8){peer.destroy();setTimeout(()=>tryOpen(n+1),1500);}else if(e.type==='unavailable-id'&&(pub?n+1<pub.length:n<4)){peer.destroy();tryOpen(n+1);}else if(e.type!=='peer-unavailable')onStatus('Room problem ('+(e.type||'network error')+').',true);});
  };
  tryOpen(0);
}
async function netJoin(code,rejoin){
  code=String(code||$('onCode').value).trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==5){onStatus('Room codes have 5 letters and numbers.',true);return;}
  if(!rejoin)netLeave();else{try{NET.peer&&NET.peer.destroy();}catch(e){}}
  NET.noRetry=false;onStatus((rejoin?'Reconnecting to ':'Connecting to room ')+code+'…');
  try{await loadPeer();}catch(e){onStatus(e.message,true);return;}
  const peer=new window.Peer(PEER_OPTS);NET.peer=peer;NET.host=false;NET.code=code;setRoomUrl(code);
  peer.on('open',()=>{
    const conn=peer.connect(peerId(code),{reliable:true});NET.conn=conn;
    conn.on('open',()=>{NET.lastRx=Date.now();sendTo(conn,{t:'hello',cid:CID,name:cleanName(PF.name),pick:PF.pick||'bulwark',look:PF.eq[PF.pick||'bulwark']||{},acct:PF.acct&&PF.acct.token?PF.acct.name:undefined,r:PF.acct&&PF.acct.r,watch:!!NET.watchJoin});});
    conn.on('data',m=>{if(m&&typeof m==='object')guestRecv(m);});
    conn.on('close',()=>{if(NET.conn===conn)guestDropped();});
    conn.on('error',e=>{console.warn('Arcfall connection error',e&&e.type,e);});
  });
  peer.on('error',e=>{if(e.type==='peer-unavailable'){if(NET.retry)return;if(NET.migrate&&NET.migrate.code===code&&Date.now()<NET.migrate.until){setTimeout(()=>{if(NET.migrate)netJoin(code,true);},2000);return;}onStatus('No room with code '+code+'. Check the code.',true);}else if(!NET.retry)onStatus('Could not connect ('+(e.type||'network error')+').',true);});
}
/* ----- quick join: public rooms live at fixed codes, so finding one needs no server of our own ----- */
const PUB=['PUB2A','PUB3A','PUB4A','PUB5A','PUB6A','PUB7A','PUB8A','PUB9A'];
/* ask each code how full its room is; resolves to [{code, info (room answered), free (nobody holds the code)}] */
function scanPub(codes){
  return new Promise(res=>{
    const out={};let done=false,peer;
    const fin=()=>{if(done)return;done=true;try{peer.destroy();}catch(e){}res(codes.map(c=>({code:c,info:out[c]&&out[c].info,free:!!(out[c]&&out[c].free)})));};
    const check=()=>{if(codes.every(c=>out[c]))fin();};
    try{peer=new window.Peer(PEER_OPTS);}catch(e){fin();return;}
    peer.on('open',()=>{for(const c of codes){const conn=peer.connect(peerId(c),{reliable:true});
      conn.on('open',()=>sendTo(conn,{t:'peek'}));conn.on('data',m=>{if(m&&m.t==='info'&&!out[c]){out[c]={info:m};check();}});}});
    peer.on('error',e=>{if(e.type==='peer-unavailable'){const mm=/arcfall-ez8-([a-z0-9]{5})/i.exec(e.message||'');if(mm){const c=mm[1].toUpperCase();if(!out[c]){out[c]={free:true};check();}}}else fin();});
    setTimeout(fin,7000);
  });
}
async function netQuick(){
  netLeave();onStatus('Looking for an open public room…');
  try{await loadPeer();}catch(e){onStatus(e.message,true);return;}
  const r=await scanPub(PUB);if(NET.code)return; /* the player did something else meanwhile */
  const open=r.filter(x=>x.info&&x.info.open&&x.info.pub).sort((a,b)=>b.info.n-a.info.n);
  if(open.length){netJoin(open[0].code);return;}
  const free=r.filter(x=>x.free).map(x=>x.code);
  if(!free.length){onStatus('Every public room is busy right now. Create a private room and share the link instead.',true);return;}
  netCreate(free);
}
/* two people pressing Quick join together can end up hosting separate rooms; the one in the later room moves over */
setInterval(async()=>{
  if(!(NET.on&&NET.host&&NET.pub&&!NET.inMatch)||NET.merging)return;
  const i=PUB.indexOf(NET.code);if(i<=0||NET.players.some(q=>q.pid!==0&&!q.bot))return;
  NET.merging=true;try{const r=await scanPub(PUB.slice(0,i));const o=r.find(x=>x.info&&x.info.open&&x.info.pub&&x.info.n>0);
    if(o&&NET.on&&NET.host&&!NET.inMatch&&!NET.players.some(q=>q.pid!==0&&!q.bot)){netJoin(o.code);onStatus('Found players in another public room. Moving you there…');}}
  finally{NET.merging=false;}
},9000);
/* guest lost the host: keep the screen and retry for GRACE ms (the host may have just blinked) */
function guestDropped(){
  if(NET.noRetry||!NET.code){netLost('The connection dropped.');return;}
  if(!NET.retry)NET.retry={until:Date.now()+GRACE};
  if(Date.now()>NET.retry.until){NET.retry=null;hostGone('Lost the connection to the host.');return;}
  if(S)S.texts.push({x:W/2,y:120,text:'Reconnecting…',life:2.6,color:'#fff',size:24});
  onStatus('Connection lost. Reconnecting…',true);
  const code=NET.code;setTimeout(()=>{if(NET.retry)netJoin(code,true);},2500);
}
/* the host is gone: the remaining player with the lowest seat re-opens the room at a backup code everyone can work out,
   and the rest move there (the match in progress ends; guests hold snapshots, not the host's full game) */
const succCode=code=>{let h=7;for(const ch of code+'~')h=(Math.imul(h,131)+ch.charCodeAt(0))>>>0;let c='';for(let i=0;i<5;i++){h=(Math.imul(h,1103515245)+12345)>>>0;c+=CODE_CH[(h>>>8)%CODE_CH.length];}return c.startsWith('PUB')?'Q'+c.slice(1):c;};
function hostGone(msg){
  const code=NET.code,me=NET.me,left=NET.players.filter(q=>q.pid!==0&&!q.bot&&q.connected!==false),succ=left.sort((a,b)=>a.pid-b.pid)[0];
  if(!code||!succ){netLost(msg);return;}
  const inGame=onlineGame(),nc=succCode(code),heir=succ.pid===me,name=succ.name;
  netLeave();if(inGame&&S)S.over=true;show('online');
  if(heir)netCreate(null,nc);
  else{NET.migrate={code:nc,until:Date.now()+30000};onStatus(msg+' Moving to '+name+"'s room ("+nc+')…');setTimeout(()=>{if(NET.migrate&&!NET.code)netJoin(nc,true);},2500);}
}
function netLeave(){
  if(NET.host){netSend({t:'bye'});for(const q of NET.players)if(q.conn){try{q.conn.close();}catch(e){}}}
  else if(NET.conn){NET.noRetry=true;try{NET.conn.send({t:'bye'});}catch(e){}try{NET.conn.close();}catch(e){}}
  if(NET.peer){try{NET.peer.destroy();}catch(e){}}
  const was=NET.on;Object.assign(NET,{on:false,conn:null,peer:null,code:'',host:false,pub:false,me:0,myTeam:0,players:[],inMatch:false,retry:null,remote:false});
  NET.heldBy={};NET.heldAtBy={};setRoomUrl(null);
  if(was&&S&&S.cfg&&S.cfg.online)S.over=true;
}
function netLost(msg){
  if(!NET.code&&!NET.on)return;
  const inGame=onlineGame();netLeave();
  show('online');onStatus(msg+(inGame?' The match has ended.':''),true);
}
/* the room code rides in the address bar, so the link can be shared and a reload rejoins */
function setRoomUrl(code){try{const u=new URL(location.href);if(code)u.searchParams.set('room',code);else u.searchParams.delete('room');history.replaceState(null,'',u);}catch(e){}}
const inviteLink=()=>{try{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('room',NET.code);return u.toString();}catch(e){return NET.code;}};
/* ----- lobby screen ----- */
function renderOnline(){
  const room=!!NET.code&&NET.on;$('onStartRow').classList.toggle('hidden',!!NET.code);$('onRoom').classList.toggle('hidden',!room);
  if(!room)return;
  $('onCodeShow').textContent=NET.code+(NET.pub||NET.code.startsWith('PUB')?' · public':'');
  const me=playerBy(NET.me)||{};
  if(document.activeElement!==$('onName'))$('onName').value=me.name||PF.name||'';
  for(let t=0;t<2;t++){
    const box=$('onTeam'+t);box.textContent='';
    const list=NET.players.filter(q=>q.team===t&&!q.spec).sort((a,b)=>a.pid-b.pid);
    box.appendChild(el('div','lbl',(t===0?'Orange':'Blue')+' team · '+list.length+'/'+TEAMMAX));
    for(const q of list){const row=el('div','onp'+(q.pid===NET.me?' me':'')+(q.connected?'':' gone'));
      const c=mk(64,54),g=c.getContext('2d');g.translate(32,50);g.scale(.72,.72);drawVehicle(g,{type:q.pick||'bulwark',team:t,angle:30,tilt:0,facing:1,t:0,roll:0,recoil:0,hue:(q.look||{}).hue,hat:(q.look||{}).hat,noRing:true});
      row.appendChild(c);const nm=el('span','',q.name+(q.acct?' ★'+(q.r||''):'')+(q.pid===0?' (host)':'')+(q.pid===NET.me?' · you':''));row.appendChild(nm);
      row.appendChild(el('em',q.connected?(q.ready?'ok':''):'off',q.connected?(q.ready?(q.bot?(VEH[q.pick]||{}).name||'CPU':'READY'):(VEH[q.pick]||{}).name||''):'away'));
      if(q.bot&&NET.host&&!NET.inMatch){const x=el('button','ghost onx','×');x.type='button';x.title='Remove this computer player';x.setAttribute('aria-label','Remove '+q.name);x.addEventListener('click',()=>hostRemoveBot(q.pid));row.appendChild(x);}
      box.appendChild(row);}
    if(!list.length)box.appendChild(el('p','note','Nobody yet'));
    if(NET.host&&!NET.inMatch&&list.length<TEAMMAX&&NET.players.length<MAXP){const b=el('button','ghost onadd','+ Computer player');b.type='button';b.addEventListener('click',()=>hostAddBot(t));box.appendChild(b);}
  }
  fighterCards($('onPick'),me.pick,t=>{PF.pick=t;savePF();myUpdate({pick:t,look:PF.eq[t]||{}});});
  $('onSwitch').textContent='Switch to '+(me.team===0?'Blue':'Orange')+' team';
  $('onSwitch').disabled=NET.players.filter(q=>q.team===1-me.team).length>=TEAMMAX||NET.inMatch;
  $('onReady').textContent=me.ready?'NOT READY':'READY';$('onReady').classList.toggle('on',!!me.ready);$('onReady').disabled=NET.inMatch;
  $('onRules').classList.toggle('hidden',!NET.host);$('onGuestRules').classList.toggle('hidden',NET.host);
  $('onGuestRules').textContent='Rules (set by the host): '+({1:'single round',3:'best of 3',5:'best of 5'}[NET.best]||'best of 3')+' · '+(NET.map==='random'?'random map':SHAPES[NET.map]||NET.map)+' · '+RULEN[NET.rule||'classic']+'.';
  const ok=lobbyCanStart(),P=NET.players.filter(q=>q.connected!==false),notReady=P.filter(q=>!q.ready).length;
  $('onGo').classList.toggle('hidden',!NET.host);$('onGo').disabled=!ok||NET.inMatch;
  $('onWait').textContent=NET.inMatch?'A match is in progress.':P.length<2?'Waiting for players to join…':(NET.rule!=='raid'&&NET.rule!=='brawl')&&(!P.some(q=>q.team===0)||!P.some(q=>q.team===1))?'Both teams need at least one player.':notReady?notReady+' player'+(notReady>1?'s':'')+' not ready yet.':NET.host?'Everyone is ready.':'Everyone is ready. Waiting for the host to start.';
  document.querySelectorAll('#onBest button').forEach(b=>b.classList.toggle('on',+b.dataset.v===NET.best));
  document.querySelectorAll('#onMap button').forEach(b=>b.classList.toggle('on',b.dataset.v===NET.map));
  document.querySelectorAll('#onRule button').forEach(b=>b.classList.toggle('on',b.dataset.v===(NET.rule||'classic')));
  socialLobby();
}
/* fingerprint of a freshly built world; guests check it against the host's so a mismatch is reported, not played */
function worldHash(){let h=0;for(let i=0;i<solid.length;i+=5)h=(Math.imul(h,31)+solid[i])|0;return h+'|'+S.vehicles.map(v=>v.type+v.x+','+v.y+','+v.hp).join(';')+'|'+S.wind.s+'|'+S.props.map(o=>o.k+o.x).join(',')+'|'+(S.cur?S.cur.id:-1)+'|'+TH.name;}
NET.best=3;NET.map='random';NET.rule='classic';NET.projSeq=0;NET.pidSeq=0;NET.ev=[];NET.evlog=[];NET.pmap=new Map();
addEventListener('pagehide',()=>{if(NET.code)netLeave();}); /* closing the tab tells the others at once */
/* heartbeat: everyone pings every second; ten silent seconds counts as a drop (WebRTC alone can take much longer to notice) */
setInterval(()=>{
  if(!NET.on)return;netSend({t:'hb'});const now=Date.now();
  if(NET.host){for(const q of NET.players)if(q.conn&&q.connected!==false&&now-(q.lastRx||now)>10000){try{q.conn.close();}catch(e){}hostDrop(q);}}
  else if(NET.conn&&!NET.retry&&now-(NET.lastRx||now)>10000){try{NET.conn.close();}catch(e){}guestDropped();}
},1000);
/* browsers pause animation frames in background tabs; while the host's tab is hidden a worker ticks the game instead */
let bgWorker=null,bgLast=0;
function bgStep(){
  if(!document.hidden||!(NET.host&&onlineGame()))return;
  const now=performance.now();let el2=Math.min(1,(now-bgLast)/1000);bgLast=now;
  while(el2>0){const d=Math.min(1/30,el2);update(d);netTick(d);el2-=d;}
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&NET.host&&NET.on){
    if(!bgWorker){try{bgWorker=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));bgWorker.onmessage=bgStep;}catch(e){bgWorker=null;}}
    bgLast=performance.now();
  }else{if(bgWorker){bgWorker.terminate();bgWorker=null;}last=performance.now();}
});
