/* Arcfall · Accounts (name + PIN, profile saved online), ranking, chat and watching. Loaded last by index.html. */
'use strict';
/* ---------- accounts ---------- */
/* PF.acct = {name, token, r (rating), rank}. The API is tools/server/api.py behind /api/. While signed in, every
   savePF() also uploads the profile (a few seconds later); on start-up a newer profile on the server replaces the
   local one. The account name is also the online name. */
const LOCALKEYS=['acct','acctAsked','lang','gfx','tel','tipFull'];
async function api(path,body){
  const h={'Content-Type':'application/json'};if(PF.acct&&PF.acct.token)h.Authorization='Bearer '+PF.acct.token;
  let r;try{r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:h,body:body?JSON.stringify(body):undefined,cache:'no-store'});}catch(e){throw new Error('No connection to the server.');}
  let j={};try{j=await r.json();}catch(e){}
  if(!r.ok){const e=new Error(j.error||'Server error.');e.status=r.status;throw e;}
  return j;
}
const profileOut=()=>{const o={};for(const k in PF)if(!LOCALKEYS.includes(k))o[k]=PF[k];return o;};
function adoptProfile(p){if(!p||typeof p!=='object')return;const keep={};for(const k of LOCALKEYS)keep[k]=PF[k];for(const k of Object.keys(PF))if(!LOCALKEYS.includes(k))delete PF[k];Object.assign(PF,p,keep);
  PF.own=PF.own||{};PF.eq=PF.eq||{};PF.chal=PF.chal||{};PF.coins=PF.coins||0;PF.camp=PF.camp||0;
  try{localStorage.setItem('arcfall.v1',JSON.stringify(PF));}catch(e){}refreshHome();syncGfx();}
let acctT=null;
function acctSync(){if(!PF.acct||!PF.acct.token)return;clearTimeout(acctT);acctT=setTimeout(()=>{api('profile',{profile:profileOut()}).catch(e=>{if(e.status===401)acctLost();});},2500);}
function acctLost(){if(PF.acct){PF.acct.token=null;saveLocal();}renderAcct();}
const saveLocal=()=>{try{localStorage.setItem('arcfall.v1',JSON.stringify(PF));}catch(e){}};
function acctSet(j){PF.acctAsked=1;PF.acct={name:j.me.name,token:j.token||PF.acct&&PF.acct.token,r:j.me.rating,rank:j.rank,w:j.me.wins,l:j.me.losses};PF.name=j.me.name;}
async function acctSignIn(create){
  const name=$('acName').value.trim(),pin=$('acPin').value.trim();acMsg('');
  if(!name||!pin){acMsg('Enter a name and a PIN.',true);return;}
  try{
    if(create){const j=await api('register',{name,pin,profile:profileOut()});acctSet(j);saveLocal();acMsg('Account created. Your progress is now saved online.');}
    else{const j=await api('login',{name,pin});acctSet(j);if(j.profile)adoptProfile(j.profile);else{saveLocal();acctSync();}acMsg('Signed in. This device now uses the profile saved to '+j.me.name+'.');}
    $('acPin').value='';renderAcct();renderProf();achNow();
  }catch(e){acMsg(e.message,true);}
}
async function acctSignOut(){try{await api('logout',{});}catch(e){}PF.acct=null;saveLocal();renderAcct();acMsg('Signed out. Progress on this device is no longer saved online.');}
async function acctPin(){
  const o=$('acOld').value.trim(),n=$('acNew').value.trim();
  try{await api('pin',{old:o,pin:n});$('acOld').value='';$('acNew').value='';$('acPinRow').classList.add('hidden');acMsg('PIN changed.');}catch(e){acMsg(e.message,true);}
}
function acMsg(t,bad){const e=$('acMsg');if(e){e.textContent=t;e.classList.toggle('bad',!!bad);e.classList.toggle('show',!!t);clearTimeout(acMsg.h);if(t&&!bad)acMsg.h=setTimeout(()=>e.classList.remove('show'),6000);}}
/* the home screen says whether progress is saved to an account, with a button to sign in or open the account */
function renderHomeAcct(){
  const t=$('hAcctT'),b=$('hAcctB'),n=$('hNote');if(!t||!b)return;const on=!!(PF.acct&&PF.acct.token),a=PF.acct||{};
  t.textContent=on?a.name+' · '+(a.r||1000):'Not signed in';t.dataset.notr=on?'1':'';if(!on)delete t.dataset.notr;
  b.textContent=on?'Account':'SIGN IN';b.className=on?'ghost':'primary';
  if(n)n.textContent=on?'Progress is saved to the account '+a.name+', so it follows you to any device.':'Progress is saved in this browser only, so it can reset if you clear site data or switch device. Sign in to keep it on any device.';
}
function openAcct(){show('prof');const i=$('acName');const box=document.querySelector('#prof .acct');if(box)box.scrollIntoView({block:'start'});if(i&&!(PF.acct&&PF.acct.token))setTimeout(()=>i.focus(),80);}
function renderAcct(){
  renderHomeAcct();
  const on=!!(PF.acct&&PF.acct.token),a=PF.acct||{};
  const s=$('acOut'),i=$('acIn');if(!s||!i)return;
  s.classList.toggle('hidden',on);i.classList.toggle('hidden',!on);
  if(on){$('acWho').textContent=a.name;$('acRating').textContent='Rating '+(a.r||1000)+(a.rank?' · rank #'+a.rank:' · no ranked matches yet');}
  else if(a.name&&!$('acName').value)$('acName').value=a.name;
  const n=$('onName');if(n){n.readOnly=on;n.title=on?'Your account name is your online name.':'';}
}
/* on start-up: check the session and take a newer profile from the server */
async function acctStart(){
  renderAcct();if(!PF.acct||!PF.acct.token)return;
  try{const m=await api('me');acctSet(Object.assign({token:PF.acct.token},m));const p=await api('profile');
    if(p.profile&&(p.profile.ts||0)>(PF.ts||0)+1000)adoptProfile(p.profile);else{saveLocal();acctSync();}renderAcct();}
  catch(e){if(e.status===401)acctLost();}
}

/* ---------- ranking ---------- */
/* an online classic match between signed-in players only (no computer seats, even sides) is ranked: the host puts a
   match id and the account names in cfg, and every player's browser reports the final result (api.py counts it once
   both sides agree) */
function rankedCfg(P){
  if((NET.rule||'classic')!=='classic'||P.some(q=>q.bot||!q.acct))return null;
  const a=P.filter(q=>q.team===0),b=P.filter(q=>q.team===1);if(!a.length||a.length!==b.length)return null;
  const mid=Array.from({length:14},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');
  return {ranked:true,mid,accts:[a.sort((x,y)=>x.pid-y.pid).map(q=>q.acct),b.sort((x,y)=>x.pid-y.pid).map(q=>q.acct)]};
}
/* add this round's per-player numbers to the match totals by account (host only; guests get M from the host) */
function rankedTally(){
  const c=S.cfg;if(!M)return;M.ps=M.ps||{};
  for(const v of S.vehicles){if(v.decoy||v.pid===undefined||!v.ps)continue;let name=null;for(let i=0;i<2;i++){const j=c.pids[i].indexOf(v.pid);if(j>=0)name=c.accts[i][j];}
    if(!name)continue;const t=M.ps[name]||(M.ps[name]={dmg:0,best:0,ko:0,atk:0,hit:0});t.dmg+=Math.round(v.ps.dmg);t.best=Math.max(t.best,Math.round(v.ps.best));t.ko+=v.ps.ko;t.atk+=v.ps.atk;t.hit+=v.ps.hit;}
}
function rankedReport(w,m){
  const c=S.cfg;if(!c.ranked||!PF.acct||!PF.acct.token||NET.myTeam<0)return '';
  const winner=m&&m.best>1?(m.wins[0]>m.wins[1]?0:m.wins[1]>m.wins[0]?1:-1):w?w.team:-1,r0=PF.acct.r||1000;
  const stats={};for(const s of c.accts)for(const n of s)stats[n.toLowerCase()]=(m&&m.ps&&m.ps[n])||{dmg:0,best:0,ko:0,atk:0,hit:0};
  api('report',{mid:c.mid,sides:c.accts,winner,stats}).then(async j=>{
    if(j.status!=='counted')return;const me=await api('me');acctSet(Object.assign({token:PF.acct.token},me));saveLocal();renderAcct();
    const d=PF.acct.r-r0;toast('Ranked: rating '+r0+' → '+PF.acct.r+' ('+(d>=0?'+':'')+d+')');}).catch(()=>{});
  return ' Ranked match: your rating updates once both sides have reported.';
}
/* the leaderboard by any metric (api.py BOARDS); rates appear after 5 ranked matches (accuracy after 20 shots) */
const RANKM=[['rating','Rating',r=>r.rating],['wins','Wins',r=>r.wins],['matches','Matches',r=>r.games],['winrate','Win rate',r=>r.winrate+'%'],['damage','Damage',r=>r.dmg],
  ['avgdmg','Damage per match',r=>r.avgdmg],['kos','Knockouts',r=>r.kos],['best','Best hit',r=>r.best],['accuracy','Accuracy',r=>r.accuracy+'%'],['streak','Best win streak',r=>r.best_streak]];
let rankBy='rating';
async function renderRank(){
  const box=$('rankList'),tabs=$('rankBy');if(!box)return;
  if(tabs&&!tabs.childNodes.length)for(const [k,n] of RANKM){const b=el('button','',n);b.type='button';b.dataset.v=k;b.addEventListener('click',()=>{rankBy=k;renderRank();});tabs.appendChild(b);}
  if(tabs)for(const b of tabs.childNodes)b.classList.toggle('on',b.dataset.v===rankBy);
  const M0=RANKM.find(x=>x[0]===rankBy);box.textContent='';$('rankMe').textContent='';box.appendChild(el('p','rkmsg','Loading…'));
  try{const j=await api('leaderboard?by='+rankBy);box.textContent='';
    if(!j.top.length)box.appendChild(el('p','rkmsg',rankBy==='winrate'||rankBy==='avgdmg'?'Nobody has played 5 ranked matches yet.':rankBy==='accuracy'?'Nobody has fired 20 ranked shots yet.':'No ranked matches yet. Sign in, then play an online classic match against other signed-in players.'));
    for(const r of j.top){const row=el('div','rkrow'+(PF.acct&&PF.acct.name===r.name?' me':''));row.appendChild(el('b','',String(r.rank)));const nm=el('span','',r.name);nm.dataset.notr='1';row.appendChild(nm);
      row.appendChild(el('em','',String(M0[2](r))));row.appendChild(el('i','',r.wins+' – '+r.losses));box.appendChild(row);}
    const card=$('rankCard');if(card)card.textContent='';
    if(PF.acct&&PF.acct.token){const m=await api('me');acctSet(Object.assign({token:PF.acct.token},m));saveLocal();const u=m.me;
      $('rankMe').textContent='You: rating '+u.rating+(m.rank?' · rank #'+m.rank+' of '+j.players:' · play a ranked match to get a rank');
      if(card&&u.games)for(const [n,v] of [['Matches',u.games],['Wins',u.wins+' – '+u.losses],['Win rate',u.winrate+'%'],['Damage',u.dmg],['Damage per match',u.avgdmg],['Knockouts',u.kos],['Best hit',u.best],['Accuracy',u.accuracy+'%'],['Win streak',u.streak+' (best '+u.best_streak+')']]){const d=el('div','pstat');d.appendChild(el('b','',String(v)));d.appendChild(el('span','',n));card.appendChild(d);}}
    else $('rankMe').textContent='Sign in on the Daily & profile screen to get a rating.';
  }catch(e){box.textContent='';box.appendChild(el('p','rkmsg bad',e.message));}
  const cd=$('rankCard');if(cd)cd.classList.toggle('hidden',!cd.childNodes.length);
}

/* ---------- chat ---------- */
/* players and spectators send text through the host, which cleans and rate-limits it and passes it to everyone */
const CHAT=[];
function chatClean(t){return String(t||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,100);}
function chatSend(t){t=chatClean(t);if(!t||!NET.on)return;if(NET.host)chatAccept(playerBy(NET.me),t);else netSend({t:'chat',text:t});}
function chatAccept(q,t){
  if(!q)return;t=chatClean(t);if(!t)return;const now=Date.now();q.chatT=(q.chatT||[]).filter(x=>now-x<20000);
  if(q.chatT.length>=8||now-(q.chatT[q.chatT.length-1]||0)<900)return;q.chatT.push(now);
  const msg={t:'chat',pid:q.pid,name:q.name,text:t,spec:!!q.spec};netSend(msg);chatAdd(msg);
}
function chatAdd(m){
  CHAT.push({pid:m.pid,name:String(m.name||'?').slice(0,12),text:chatClean(m.text),spec:!!m.spec,at:Date.now()});if(CHAT.length>60)CHAT.shift();
  renderChat();if(m.pid!==NET.me)tone(1320,1500,.05,'triangle',.035);
}
function chatLine(c){const d=el('div','chl');d.dataset.notr='1';const n=el('b','',c.name+(c.spec?' 👁':'')+':');n.style.color=c.pid===NET.me?'#ffd93c':'';d.appendChild(n);d.appendChild(document.createTextNode(' '+c.text));return d;}
function renderChat(){
  const log=$('onChatLog');if(log){log.textContent='';for(const c of CHAT.slice(-30))log.appendChild(chatLine(c));log.scrollTop=log.scrollHeight;}
  const feed=$('chatFeed');if(feed){feed.textContent='';const now=Date.now();for(const c of CHAT.slice(-6)){if(now-c.at>14000)continue;const l=chatLine(c);l.style.opacity=String(Math.min(1,(14000-(now-c.at))/3000));feed.appendChild(l);}}
}
setInterval(()=>{if(CHAT.length&&$('chatFeed')&&$('chatFeed').childNodes.length)renderChat();},1000);
function chatOpen(){if(!NET.on)return;const b=$('chatBar');if(!b)return;b.classList.remove('hidden');const i=$('chatIn');i.value='';setTimeout(()=>i.focus(),20);}
function chatClose(){const b=$('chatBar');if(b)b.classList.add('hidden');const i=$('chatIn');if(i)i.blur();}

/* ---------- watching ---------- */
/* join a room as a spectator: by code, or the first public room with a match on */
async function netWatch(code){
  code=String(code||$('onCode').value).trim().toUpperCase();
  if(code){NET.watchJoin=true;netJoin(code);return;}
  netLeave();onStatus('Looking for a public match to watch…');
  try{await loadPeer();}catch(e){onStatus(e.message,true);return;}
  const r=await scanPub(PUB);if(NET.code)return;const o=r.filter(x=>x.info&&x.info.watch).sort((a,b)=>b.info.n-a.info.n)[0];
  if(!o){onStatus('Nobody is playing a public match right now. Try Quick join instead.',true);return;}
  NET.watchJoin=true;netJoin(o.code);
}
/* the room screen's extra parts: who is watching, the spectator's own buttons, ranked status, chat */
function socialLobby(){
  const me=playerBy(NET.me)||{},W0=$('onWatchers');
  if(W0){const w=NET.players.filter(q=>q.spec);W0.textContent=w.length?'Watching: '+w.map(q=>q.name).join(', '):'';W0.dataset.notr='1';}
  const pb=$('onPlay');if(pb){pb.classList.toggle('hidden',!me.spec||NET.inMatch);}
  if(me.spec){$('onReady').disabled=true;$('onSwitch').disabled=true;}
  const rk=$('onRanked');if(rk){const P=NET.players.filter(q=>q.connected!==false&&!q.spec);const ok=(NET.rule||'classic')==='classic'&&P.length>=2&&P.every(q=>q.acct&&!q.bot)&&P.filter(q=>q.team===0).length===P.filter(q=>q.team===1).length;
    rk.classList.toggle('unranked',!ok);rk.textContent=ok?'★ Ranked: everyone is signed in, so this match counts for the ranking.':(NET.rule||'classic')==='classic'?'Unranked: a match is ranked when every player is signed in, sides are even and there are no computer players.':'';}
  const pn=$('onPickName');if(pn)pn.textContent=(VEH[me.pick]||{}).name||'';
  const rs=$('onRulesSum');if(rs)rs.textContent=({1:'Single round',3:'Best of 3',5:'Best of 5'}[NET.best]||'Best of 3')+' · '+({classic:'Classic',koth:'King of the Hill',raid:'Boss Raid',brawl:'Brawl'}[NET.rule||'classic'])+' · '+(NET.map==='random'?'Random':SHAPES[NET.map]||NET.map);
  renderChat();
}
/* keep what each player says about their account in the room list */
function acctClaim(m){const n=m&&typeof m.acct==='string'?m.acct.slice(0,12):'';return n&&/^[A-Za-z0-9_一-鿿]{2,12}$/.test(n)?n:null;}

/* ---------- wiring ---------- */
(()=>{
  const on=(id,ev,f)=>{const e=$(id);if(e)e.addEventListener(ev,f);};
  on('acLogin','click',()=>acctSignIn(false));on('acCreate','click',()=>acctSignIn(true));on('acLogout','click',acctSignOut);on('acPinB','click',acctPin);
  on('acPin','keydown',e=>{if(e.key==='Enter')acctSignIn(false);});
  on('acPinT','click',()=>{const r=$('acPinRow');r.classList.toggle('hidden');if(!r.classList.contains('hidden'))$('acOld').focus();});
  on('goRank','click',()=>{show('rank');renderRank();});
  on('hAcctB','click',openAcct);
  on('wcAcct','click',()=>{PF.acctAsked=1;saveLocal();openAcct();});on('wcGuest','click',()=>{PF.acctAsked=1;saveLocal();show('home');});
  /* first visit: ask once whether to make an account (not when arriving through a room link) */
  setTimeout(()=>{let room=false;try{room=new URLSearchParams(location.search).has('room');}catch(e){}
    if(!PF.acctAsked&&!(PF.acct&&PF.acct.token)&&!room&&$('welcome')&&!$('home').classList.contains('hidden')){$('home').classList.add('hidden');$('welcome').classList.remove('hidden');}},700);
  on('onWatch','click',()=>netWatch());on('onWatchLive','click',()=>netWatch(''));
  on('onPlay','click',()=>myUpdate({spec:false}));
  on('onChatSend','click',()=>{chatSend($('onChatIn').value);$('onChatIn').value='';});
  on('onChatIn','keydown',e=>{if(e.key==='Enter'){chatSend($('onChatIn').value);$('onChatIn').value='';}});
  on('chatIn','keydown',e=>{if(e.key==='Enter'){chatSend($('chatIn').value);chatClose();}else if(e.key==='Escape')chatClose();e.stopPropagation();});
  on('chatSendB','click',()=>{chatSend($('chatIn').value);chatClose();});
  on('tChatB','click',()=>{tMenu(false);chatOpen();});
  /* Enter opens the battle chat in an online match */
  window.addEventListener('keydown',e=>{if(e.key==='Enter'&&NET.on&&S&&S.cfg&&S.cfg.online&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')&&$('chatBar')&&$('chatBar').classList.contains('hidden')){e.preventDefault();chatOpen();}});
  acctStart();
})();
