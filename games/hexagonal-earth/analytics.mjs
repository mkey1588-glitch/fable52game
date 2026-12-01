// Public counting endpoint only: no API key or account credentials belong here.
export const goatCounterEndpoint='https://hexagonal-earth.goatcounter.com/count';
const formats=['dymaxion','felv','bighex','gosper','flower','infinite','single','double'];
const styles=['lifezones','satellite','elevation','political','topographic','gray-neutral','ivory','distortion-analysis'];
export function eventPayload(kind,value){
 const allowed={format:formats,style:styles,download:['pdf','2x-png','10x-png','instagram','poster-pdf','poster-png','poster-instagram']};
 return allowed[kind]?.includes(value)?{path:`${kind}-${value}`,title:`${kind}: ${value}`,event:true,referrer:''}:null;
}
export function analyticsAllowed(host,privacy,framed,endpoint){return ['hexagonal.earth','www.hexagonal.earth'].includes(host)&&!privacy&&!framed&&/^https:\/\/[a-z0-9-]+\.goatcounter\.com\/count$/.test(endpoint);}
let enabled=false,queue=[];
export function initAnalytics(path){
 const note=document.getElementById('analytics-note');
 if(!goatCounterEndpoint)return;
 if(note)note.innerHTML='We use <a href="https://www.goatcounter.com/" target="_blank" rel="noreferrer">GoatCounter</a> to count visits, format and style choices, completed downloads, and which areas of the isometric map are viewed. We don\'t track individual visitors: there are no cookies, and the tally of where the map is viewed is not tied to any other information, only added up for the whole site. <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noreferrer">How it works</a>';
 if(!analyticsAllowed(location.hostname,navigator.globalPrivacyControl||navigator.doNotTrack==='1',window.top!==window,goatCounterEndpoint))return;
 enabled=true;
 let referrer='';try{referrer=new URL(document.referrer).origin;}catch{}
 window.goatcounter={no_onload:true,endpoint:goatCounterEndpoint};
 const script=document.createElement('script');script.async=true;script.src='https://gc.zgo.at/count.js';script.referrerPolicy='no-referrer';
 script.onload=()=>{try{window.goatcounter.count({path,title:'Hexagonal World',referrer});for(const event of queue)window.goatcounter.count(event);}catch{}queue=[];};
 script.onerror=()=>{enabled=false;queue=[];};document.head.append(script);
}
export function trackEvent(kind,value){
 if(!enabled)return;const payload=eventPayload(kind,value);if(!payload)return;
 try{if(window.goatcounter?.count)window.goatcounter.count(payload);else if(queue.length<20)queue.push(payload);}catch{}
}

// ---- Where the isometric map is looked at (the author, 20 Nov 2026: "track the parent hex grid of the current view, so
// that we track 16 big hex grids onscreen as only one view for the parent. This way we are tracking both location and zoom
// level and in a coarse way"). The map reports the middle of the view in the file's frame (finest level-9 hexagon radii,
// the frame its #map= address uses, the same whatever way the pieces are laid out) and the level of the hexagon grid that
// shows. The tally counts the hexagon two levels coarser than that grid (one hexagon for every 16 of the grid), the one
// holding the middle of the view: its level says how close the view is, its place where. Nothing else goes with it.
const S3=Math.sqrt(3),FINEST=9;
const hexRound=(x,y)=>{const q=x/1.5,r=y/S3-q/2,s=-q-r;let rq=Math.round(q),rr=Math.round(r),rs=Math.round(s);const dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;return [rq+0,rr+0];};
export function parentHex(x,y,gridLevel){
 if(![x,y,gridLevel].every(Number.isFinite))return null;
 const level=Math.max(0,Math.min(FINEST,Math.round(gridLevel)-2)),g=2**(FINEST-level),[q,r]=hexRound(x/g,y/g);
 return {level,q,r,x:1.5*q*g,y:S3*(r+q/2)*g};
}
// A name for a tallied hexagon, from the map's own list of towns ([name, x, y, people, kind, country] in the file's
// frame): its largest town, or else the nearest within two of its radii ("near"), or else none (sea, ice, empty land).
export function placeName(towns,p){
 if(!p||!Array.isArray(towns))return '';const g=2**(FINEST-p.level);let best=null,near=null,nd=4*g*g;
 for(const t of towns){if(!Array.isArray(t)||typeof t[0]!=='string')continue;const [q,r]=hexRound(t[1]/g,t[2]/g);
  if(q===p.q&&r===p.r){if(!best||t[3]>best[3])best=t;continue;}const d=(t[1]-p.x)**2+(t[2]-p.y)**2;if(d<nd){nd=d;near=t;}}
 const t=best||near;return t?(best?'':'near ')+t[0]+(t[5]?', '+t[5]:''):'';
}
// The count itself: a path that names only the level and the hexagon, and a title with the place's name and an address
// that opens the map on it (zoom: the one at which that level's grid of 16 shows).
export function placePayload(p,name,zoom){
 if(!p||!Number.isInteger(p.level)||!Number.isInteger(p.q)||!Number.isInteger(p.r))return null;
 const link=Number.isFinite(zoom)&&zoom>0?` · #map=${p.x.toFixed(1)},${p.y.toFixed(1)},${zoom.toFixed(4)}`:'';
 return {path:`/isometric/L${p.level}/${p.q},${p.r}`,title:`${name||'unnamed'} · level ${p.level}${link}`,event:true,referrer:''};
}
// Called by the isometric page after each drawing. A place is counted once the view has rested on it for a few seconds,
// only when it differs from the last one counted, and at most PLACE_LIMIT times a page load.
const PLACE_REST=3000,PLACE_LIMIT=60;let placeTimer=0,pendingPlace='',lastPlace='',placesSent=0,townList=null,townsAsked=false;
export function notePlace(x,y,gridLevel,zoom,townsURL){
 if(!enabled||placesSent>=PLACE_LIMIT)return;
 if(!townsAsked&&townsURL){townsAsked=true;fetch(townsURL).then(r=>r.ok?r.json():null).then(j=>{townList=j&&Array.isArray(j.towns)?j.towns:[];}).catch(()=>{townList=[];});}
 // (the map draws again and again while its tiles arrive: only a change of hexagon starts the wait again)
 const p=parentHex(x,y,gridLevel);if(!p)return;const key=p.level+'/'+p.q+','+p.r;if(key===pendingPlace)return;pendingPlace=key;
 clearTimeout(placeTimer);if(key===lastPlace)return;
 placeTimer=setTimeout(()=>{
  if(document.hidden||pendingPlace!==key)return;
  const payload=placePayload(p,placeName(townList,p),zoom);if(!payload)return;lastPlace=key;placesSent++;
  try{if(window.goatcounter?.count)window.goatcounter.count(payload);else if(queue.length<20)queue.push(payload);}catch{}
 },PLACE_REST);
}
