/* Arcfall · Constants, online state (NET), fighters (VEH), economy, shop, audio and music. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
const W=1280,H=640,G=380,PSPEED=8.4,WINDK=5.5,DT=1/240,SSMAX=3,TURN_TIME=30;
const TEAM=['#ff8a3d','#3db4ff'],OL='#1d2145';
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const tcv=mk(W,H),tctx=tcv.getContext('2d');
const bcv=mk(W,H),bctx=bcv.getContext('2d');
const pcv=mk(W,H),pctx=pcv.getContext('2d');
const fcv=mk(W,H),fctx=fcv.getContext('2d'),vcv=mk(W,H),cloudSpr=mk(260,110),ocv=mk(W,H),octx=ocv.getContext('2d');
let terrDirty=true;
const solid=new Uint8Array(W*H);
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const gauss=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)*0.87;
const isSolid=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&solid[(y|0)*W+(x|0)]===1;
const FONT=(px,w)=>(w||600)+' '+px+'px "Baloo 2","Trebuchet MS",system-ui,sans-serif';

const VEH={
  bulwark:{name:'Bulwark',hp:1010,move:70,accent:'#ffd93c',accentD:'#e09a10',desc:'Armoured turtle-fox. Thick shell, heavy acorns.',shots:[
    {name:'Slug',desc:'One heavy acorn. Reliable damage.',dmg:215,crater:26,blast:44,delay:700,wind:1},
    {name:'Twin',desc:'Two acorns, the second lands a little short.',dmg:135,crater:20,blast:36,count:2,delay:880,wind:1},
    {name:'Breaker',desc:'Super. A huge blast and a huge crater.',dmg:380,crater:46,blast:72,delay:1300,wind:1,ss:true}]},
  zephyr:{name:'Zephyr',hp:900,move:120,accent:'#fff27a',accentD:'#e0b820',desc:'Gliding squirrel. Fast, and wind bends its shots twice as much.',shots:[
    {name:'Dart',desc:'Light, sharp, and carried hard by the wind.',dmg:250,crater:20,blast:36,delay:660,wind:1.9},
    {name:'Scatter',desc:'Splits into three at the top of its arc.',dmg:110,crater:18,blast:34,split:3,delay:900,wind:1.9},
    {name:'Tempest',desc:'Super. Splits into five at the top of its arc.',dmg:150,crater:24,blast:44,split:5,delay:1300,wind:1.9,ss:true}]},
  delver:{name:'Delver',hp:1000,move:90,accent:'#ffd93c',accentD:'#e09a10',desc:'Mole with steel claws. Eats the ground out from under you.',shots:[
    {name:'Auger',desc:'Modest damage, very wide crater.',dmg:150,crater:42,blast:48,delay:680,wind:.8},
    {name:'Tunneler',desc:'Drills through the ground, then explodes.',dmg:240,crater:24,blast:40,burrow:90,delay:900,wind:.8},
    {name:'Sinkhole',desc:'Super. Removes a massive chunk of terrain.',dmg:260,crater:76,blast:82,delay:1300,wind:.8,ss:true}]},
  volt:{name:'Volt',hp:950,move:90,accent:'#fff27a',accentD:'#e0b820',desc:'Calls lightning down where its shot lands.',shots:[
    {name:'Spark',desc:'A plain charged round.',dmg:215,crater:22,blast:40,delay:680,wind:1},
    {name:'Skybolt',desc:'Small hit, then lightning strikes straight down.',dmg:110,crater:14,blast:30,bolt:{dmg:150,crater:20,blast:38,n:1,gap:0},delay:900,wind:1},
    {name:'Storm',desc:'Super. Three lightning strikes side by side.',dmg:110,crater:14,blast:30,bolt:{dmg:160,crater:22,blast:40,n:3,gap:34},delay:1300,wind:1,ss:true}]}
,
  glacier:{name:'Glacier',hp:940,move:80,accent:'#e8fbff',accentD:'#8cc7e0',desc:'Ice penguin. Chilled fighters wait longer for their turn.',shots:[
    {name:'Icicle',desc:'A sharp shard. Solid damage.',dmg:215,crater:22,blast:40,delay:690,wind:1},
    {name:'Chill',desc:'Light damage, but adds 220 delay to anything it hits.',dmg:160,crater:16,blast:46,chill:220,delay:820,wind:1},
    {name:'Whiteout',desc:'Super. Splits into three shards that each add 200 delay.',dmg:165,crater:22,blast:44,split:3,chill:200,delay:1300,wind:1,ss:true}]},
  ricochet:{name:'Ricochet',hp:1160,move:100,accent:'#c8ff5a',accentD:'#7fbf2a',desc:'Frog whose shots bounce off the ground before they blow.',shots:[
    {name:'Skip',desc:'Bounces once, then explodes on the next hit.',dmg:285,crater:24,blast:48,bounce:1,delay:680,wind:1},
    {name:'Hopscotch',desc:'Bounces three times with a small blast at every landing.',dmg:145,crater:15,blast:36,bounce:3,bounceBoom:true,delay:900,wind:1},
    {name:'Pinball',desc:'Super. Five heavy blasts, one at every landing.',dmg:170,crater:28,blast:50,bounce:4,bounceBoom:true,delay:1300,wind:1,ss:true}]},
  vortex:{name:'Vortex',hp:1110,move:90,accent:'#d9b8ff',accentD:'#9a62e6',desc:'Octopus with a gravity orb. Throws fighters around, ideally off the edge.',shots:[
    {name:'Shove',desc:'Blast that throws nearby fighters away from it.',dmg:220,crater:20,blast:46,knock:260,delay:700,wind:1},
    {name:'Drag',desc:'Implosion that yanks nearby fighters toward it.',dmg:185,crater:20,blast:46,knock:-300,delay:820,wind:1},
    {name:'Singularity',desc:'Super. A huge pull with a deep crater at the centre.',dmg:300,crater:58,blast:80,knock:-420,delay:1300,wind:1,ss:true}]},
  leech:{name:'Leech',hp:860,move:100,accent:'#b0ff7a',accentD:'#4fbe4a',desc:'Sprout that drains health from what it hits and can patch up friends.',shots:[
    {name:'Siphon',desc:'Heals you for 20% of the damage it deals.',dmg:190,crater:20,blast:40,leech:0.2,delay:700,wind:1},
    {name:'Patch',desc:'Heals your own fighters in the blast by 180. Barely scratches enemies.',dmg:60,crater:8,blast:46,heal:180,delay:760,wind:1},
    {name:'Feast',desc:'Super. A big hit that returns 40% of its damage as health.',dmg:310,crater:30,blast:56,leech:0.4,delay:1300,wind:1,ss:true}]},
  cinder:{name:'Cinder',hp:900,move:95,accent:'#ffb03a',accentD:'#c9401a',desc:'Fire salamander. Leaves the ground burning.',shots:[
    {name:'Flare',desc:'Solid hit that leaves the crater on fire.',dmg:200,crater:22,blast:40,burn:1,delay:700,wind:1},
    {name:'Wildfire',desc:'Light hit, but fire spreads along the ground both ways.',dmg:110,crater:12,blast:34,burn:1,spread:2,delay:820,wind:1},
    {name:'Inferno',desc:'Super. Huge blast, wide fire, and it sets any tornado alight.',dmg:350,crater:40,blast:68,burn:1,spread:1,ignite:1,delay:1300,wind:1,ss:true}]},
  tidal:{name:'Tidal',hp:1040,move:95,accent:'#8fdcff',accentD:'#1a7fd0',desc:'Otter with a water cannon. Shoves fighters and puts out fires.',shots:[
    {name:'Splash',desc:'Pushes nearby fighters back and douses fire.',dmg:205,crater:16,blast:46,knock:150,douse:1,delay:700,wind:1},
    {name:'Roller',desc:'A wave that rolls along the ground until it hits something.',dmg:210,crater:14,blast:40,roll:300,douse:1,delay:860,wind:1},
    {name:'Flood',desc:'Super. A big wave that soaks fighters, adding 700 delay.',dmg:240,crater:30,blast:72,knock:200,chill:700,chillTag:'SOAKED',douse:1,delay:1300,wind:1,ss:true}]},
  quill:{name:'Quill',hp:1100,move:100,accent:'#e8d8c0',accentD:'#6a3a7a',desc:'Porcupine. Fans of spines up close, traps on the ground.',shots:[
    {name:'Volley',desc:'Five spines in a fan. Strong up close.',dmg:100,fanGap:2,crater:8,blast:28,fan:5,delay:720,wind:1},
    {name:'Caltrops',desc:'Scatters four spines that hurt enemies who walk over them.',dmg:150,crater:8,blast:30,traps:4,delay:780,wind:1},
    {name:'Needle storm',desc:'Super. Nine spines rain down over a wide strip.',dmg:60,rainDmg:90,crater:6,blast:24,rain:9,delay:1300,wind:1,ss:true}]},
  mason:{name:'Mason',hp:920,move:85,accent:'#ffd93c',accentD:'#8a5a24',desc:'Beaver with a sling. Builds ground instead of removing it.',shots:[
    {name:'Mud ball',desc:'A plain, solid hit.',dmg:205,crater:18,blast:40,delay:700,wind:1},
    {name:'Dam',desc:'Builds a mound of earth where it lands.',dmg:60,crater:0,blast:30,mound:1,delay:760,wind:1},
    {name:'Fortress',desc:'Super. Raises a wall in front of you and heals 220. Any power will do.',self:'fort',dmg:0,crater:0,blast:0,delay:1100,wind:1,ss:true}]},
  mirage:{name:'Mirage',hp:1050,move:110,accent:'#b8f05a',accentD:'#3fa06a',desc:'Chameleon trickster. Swaps places and disappears.',shots:[
    {name:'Flick',desc:'Fast and flat, barely moved by wind.',dmg:260,crater:16,blast:34,speed:1.45,delay:680,wind:.25},
    {name:'Swap',desc:'Trades places with the fighter it hits.',dmg:80,crater:6,blast:36,swap:1,delay:800,wind:.6},
    {name:'Vanish',desc:'Super. You turn invisible until you next fire or get hit. Any power will do.',self:'vanish',dmg:0,crater:0,blast:0,delay:900,wind:1,ss:true}]},
  comet:{name:'Comet',hp:1000,move:105,accent:'#ffe14a',accentD:'#5a3ad0',desc:'Owl that drops star seeds. Rewards timing and high lobs.',shots:[
    {name:'Starfall',desc:'Hits harder the longer it flies, up to +90%.',dmg:185,crater:20,blast:40,air:1,delay:700,wind:1},
    {name:'Dive',desc:'Press fire again in flight to drop it straight down.',dmg:255,crater:20,blast:40,dive:1,delay:820,wind:1},
    {name:'Constellation',desc:'Super. Press fire up to three times in flight to drop a star each time.',dmg:60,crater:10,blast:26,drops:3,drop:{dmg:190,crater:20,blast:42},delay:1300,wind:1,ss:true}]},
  anchor:{name:'Anchor',hp:980,move:85,accent:'#8fdcff',accentD:'#1a5fa0',desc:'Walrus deckhand with a chain anchor. Drags fighters around the map.',shots:[
    {name:'Anchor',desc:'A heavy anchor. Solid damage.',dmg:200,crater:22,blast:40,delay:700,wind:1},
    {name:'Grapple',desc:'Hooks the nearest fighter and drags them about 110 towards you. On bare ground it hauls you there instead.',dmg:140,crater:10,blast:42,hook:110,delay:820,wind:1},
    {name:'Undertow',desc:'Super. A crushing blow that reels in every enemy around it.',dmg:320,crater:34,blast:66,hook:220,hookAll:1,delay:1300,wind:1,ss:true}]},
  seedling:{name:'Seedling',hp:910,move:95,accent:'#b8f05a',accentD:'#3a8a3a',desc:'Hedgehog gardener. Grows trees for cover, and the trees burst later.',shots:[
    {name:'Seed',desc:'A hard seed. Solid damage.',dmg:185,crater:20,blast:40,delay:700,wind:1},
    {name:'Sapling',desc:'Grows a tree where it lands: cover that bursts for 100 after four turns.',dmg:70,crater:0,blast:30,tree:1,delay:760,wind:1},
    {name:'Overgrowth',desc:'Super. A big hit that roots enemies (+200 delay) and leaves two trees.',dmg:250,crater:28,blast:60,chill:200,chillTag:'ROOTED',tree:2,delay:1300,wind:1,ss:true}]},
  prism:{name:'Prism',hp:1060,move:100,accent:'#ffe6ff',accentD:'#a04ad0',desc:'Crystal fox. Its light beams ignore most of the wind and split off the ground.',shots:[
    {name:'Ray',desc:'A light beam on a low, floaty arc that the wind barely moves.',dmg:250,crater:16,blast:34,grav:.72,speed:.9,delay:690,wind:.3},
    {name:'Refract',desc:'Hits the ground, then splits into two beams that bounce up and blast again.',dmg:150,crater:12,blast:32,refract:2,grav:.8,speed:.92,delay:860,wind:.5},
    {name:'Spectrum',desc:'Super. Three beams in a tight fan, barely moved by wind.',dmg:185,crater:18,blast:38,fan:3,fanGap:2,grav:.72,speed:.9,delay:1300,wind:.3,ss:true}]},
  magnet:{name:'Magnet',hp:1060,move:90,accent:'#ff6a6a',accentD:'#3a6ad0',desc:'Robot magpie. Its magnetic fields push enemy shots away.',shots:[
    {name:'Bolt',desc:'A charged bolt. Solid damage.',dmg:230,crater:20,blast:40,delay:700,wind:1},
    {name:'Repulsor',desc:'Light damage, and a magnetic field that pushes enemy shots away for three turns.',dmg:150,crater:10,blast:36,field:1,delay:800,wind:1},
    {name:'Attractor',desc:'Super. Drags fighters, crates and barrels to where it lands, then crushes them.',dmg:290,crater:30,blast:60,knock:-380,magnet:1,delay:1300,wind:1,ss:true}]},
  echo:{name:'Echo',hp:950,move:105,accent:'#d0a8ff',accentD:'#5a3aa0',desc:'Bat DJ. Its blasts ring out again a turn later.',shots:[
    {name:'Ping',desc:'A sharp sound wave. Solid damage.',dmg:195,crater:20,blast:38,delay:690,wind:1},
    {name:'Reverb',desc:'Explodes, then blasts the same spot again for 120 when the next turn starts.',dmg:120,crater:14,blast:40,echo:{dmg:120,crater:18,blast:46,n:1},delay:840,wind:1},
    {name:'Resonance',desc:'Super. A big blast that echoes again on each of the next two turns.',dmg:230,crater:26,blast:54,echo:{dmg:120,crater:20,blast:50,n:2},delay:1300,wind:1,ss:true}]}
};
/* between-round gold: damage dealt × perDmg, ko per knockout, base every round, win to the round winner, behind per round a side trails in the match score */
const ECON={perDmg:1/8,ko:75,base:200,win:75,behind:0}; /* tuned with tools/sim/econ.sh: round winners no longer snowball */
const SHOP=[
  {k:'armor',name:'Plating',desc:'+10% health for the rest of the match',cost:250,max:3},
  {k:'power',name:'Hot Loads',desc:'+8% damage for the rest of the match',cost:350,max:3},
  {k:'fuel',name:'Fuel Tank',desc:'+30% movement for the rest of the match',cost:100,max:2},
  {k:'head',name:'Capacitor',desc:'Super starts one step charged, for the rest of the match',cost:150,max:2},
  {k:'dual',name:'Dual',desc:'One extra Dual next round',cost:180,max:2},
  {k:'tele',name:'Teleport',desc:'One extra Teleport next round',cost:100,max:2},
  {k:'repair',name:'Repair',desc:'One extra Repair next round',cost:150,max:2},
  {k:'shield',name:'Shield',desc:'One extra Shield next round',cost:130,max:2},
  {k:'bridge',name:'Bridge',desc:'A shot that builds a plank bridge where it lands',cost:110,max:2},
  {k:'decoy',name:'Decoy',desc:'A fake copy of your fighter that draws fire',cost:110,max:2},
  {k:'wind',name:'Wind vane',desc:'Re-roll the wind once, without using your turn',cost:90,max:2}];
const SPARK={cinder:'#ffd93c',tidal:'#8fdcff',comet:'#ffe14a',mirage:'#ff9ab0',zephyr:'#9fefff',volt:'#fff9b0',glacier:'#eafaff',vortex:'#d9c2ff',leech:'#9aff8a',anchor:'#bff0ff',seedling:'#d8ff8a',prism:'#ffe6ff',magnet:'#ffb0b0',echo:'#e6d0ff'};
const TELE={name:'Teleport',tele:true,item:'tele',wind:1,delay:600,dmg:0,crater:0,blast:0};
const held={left:false,right:false,up:false,down:false,fire:false};
/* online play state (see the online section). team is the side this browser controls; remote marks input being applied for the other browser */
const NET={on:false,host:false,me:0,myTeam:0,conn:null,peer:null,code:'',players:[],heldBy:{},heldAtBy:{},remote:false,seeding:false,music:null,acc:0,cfg:null,inMatch:false};
/* a fighter this browser controls: everyone offline (hot seat), only our side online */
const isLocal=v=>!!v&&(!(S&&S.cfg&&S.cfg.online)||v.pid===NET.me);
/* a winner counts as 'ours': online by team, otherwise any human side */
const mine=w=>!!w&&(S&&S.cfg.online?w.team===NET.myTeam:S&&S.cfg.mode==='ai'?w.team===0:!w.isAI);
const heldAt={};
const heldL=held,heldAtL=heldAt; /* aliases so functions that shadow held/heldAt can still reach this browser's keys */
let S=null,lastCfg=null,M=null;

/* ---------- audio ---------- */
let AC=null,muted=false;
function initAudio(){if(AC)return;try{const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C();}catch(e){AC=null;}}
function tone(f1,f2,dur,type,vol){if(NET.seeding)return;netSound('tone',[f1,f2,dur,type,vol]);if(!AC||muted)return;try{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur);}catch(e){}}
function noise(dur,vol,cut){if(NET.seeding)return;netSound('noise',[dur,vol,cut]);if(!AC||muted)return;try{const n=Math.floor(AC.sampleRate*dur),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cut;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();}catch(e){}}
const sfx={
  shoot(){tone(rand(480,560),110,.24,'square',.07);tone(180,60,.18,'sine',.16);noise(.16,.2,1800);},
  boom(big){noise(big?.9:.5,big?.55:.38,big?420:800);tone(big?90:120,30,big?.6:.4,'sine',.3);if(big)tone(60,25,.8,'triangle',.2);},
  zap(){tone(1800,90,.25,'sawtooth',.12);tone(900,2400,.08,'square',.05);noise(.3,.3,3000);},
  tele(){tone(300,1400,.3,'sine',.12);tone(600,2800,.3,'triangle',.05);},
  heal(){tone(500,900,.25,'triangle',.12);tone(750,1350,.3,'sine',.06);},
  turn(){tone(660,660,.07,'triangle',.06);tone(990,990,.1,'triangle',.05);},
  click(){tone(880,620,.05,'triangle',.05);},
  coin(){tone(988,988,.07,'square',.05);setTimeout(()=>tone(1319,1319,.16,'square',.05),70);},
  win(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.2,'triangle',.1),i*110));},
  /* a heavy thud with a bright crack on top when a shot lands on a fighter; bigger for supers */
  hit(big){tone(big?140:190,big?38:55,big?.32:.2,'sine',big?.34:.24);tone(big?2400:1900,big?300:420,.07,'square',.05);noise(big?.22:.12,big?.4:.28,big?2600:3400);},
  /* rising clicks while power charges */
  charge(p){tone(240+p*7,260+p*7.4,.05,'triangle',.035+p*.0003);},
  /* super cut-in: a rising whoosh and a bright chord */
  cut(){tone(180,900,.5,'sawtooth',.07);noise(.5,.18,2400);[523,659,988].forEach((f,i)=>setTimeout(()=>tone(f,f*1.01,.32,'triangle',.06),90+i*45));},
  /* a fighter goes down */
  ko(){tone(880,110,.55,'square',.06);tone(300,40,.7,'sine',.22);setTimeout(()=>noise(.4,.25,900),80);},
  /* newer mechanics */
  chain(){tone(320,140,.18,'square',.06);setTimeout(()=>tone(260,120,.16,'square',.05),70);setTimeout(()=>tone(380,160,.14,'square',.05),140);noise(.25,.12,2600);},
  grow(){[392,523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,f*1.06,.16,'triangle',.06),i*60));noise(.3,.08,800);},
  field(){tone(110,220,.6,'sine',.12);tone(880,660,.5,'triangle',.03);},
  echo(){tone(300,90,.3,'sine',.14);setTimeout(()=>tone(300,90,.3,'sine',.07),140);setTimeout(()=>tone(300,90,.3,'sine',.035),280);},
  chime(){[1319,1760,2093].forEach((f,i)=>setTimeout(()=>tone(f,f,.18,'sine',.05),i*50));},
  warp(){tone(900,200,.25,'sine',.08);tone(300,1200,.3,'triangle',.05);},
  /* the ground shakes */
  rumble(){noise(1.1,.35,220);tone(55,30,1,'sine',.25);},
  /* something big falls into the liquid */
  splash(){noise(.5,.3,1400);tone(420,90,.4,'sine',.18);tone(900,300,.15,'triangle',.05);},
  lose(){[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,f*.97,.3,'triangle',.09),i*160));}
};
let musicOn=true,musT=null,musStep=0;
const MUS={meadow:{root:261.6,sc:[0,2,4,7,9],bpm:112,wave:'triangle'},frost:{root:220,sc:[0,2,3,7,8],bpm:92,wave:'sine'},dunes:{root:293.7,sc:[0,1,4,5,7,8],bpm:104,wave:'triangle'},ember:{root:164.8,sc:[0,3,5,7,10],bpm:126,wave:'square'}};
function stopMusic(){if(musT){clearInterval(musT);musT=null;}}
function startMusic(key){
  stopMusic();if(!AC)return;
  const m=MUS[key]||MUS.meadow,n=m.sc.length,seq=[],prog=[0,3,4,2];let d=n;
  for(let i=0;i<32;i++){if(i%2===0||Math.random()<.3){d=clamp(d+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)],n-2,n*2+1);seq.push(Math.random()<.18?-1:d);}else seq.push(-1);}
  const f=deg=>m.root*Math.pow(2,(m.sc[((deg%n)+n)%n]+12*Math.floor(deg/n))/12);
  musStep=0;
  musT=setInterval(()=>{
    if(muted||!musicOn||!AC||AC.state!=='running')return;
    NET.inMusic=true;
    const i=musStep++%32,ch=prog[(i>>3)%4];
    if(i%4===0)tone(f(ch)/2,f(ch)/2,.36,'sine',.07);
    if(i%2===1)tone(f(ch+2+((i>>1)%3)),f(ch+2+((i>>1)%3)),.12,'triangle',.02);
    if(seq[i]>=0)tone(f(seq[i]),f(seq[i]),.22,m.wave,m.wave==='square'?.016:.04);
    if(i%8===4)noise(.05,.03,6000);
    NET.inMusic=false;
  },60000/m.bpm/4);
}
