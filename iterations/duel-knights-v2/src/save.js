import {DEMO} from './util.js';

/* ───────────────────────── what the game remembers ─────────────────────────
   One JSON entry in localStorage. `fresh()` is the whole shape: a saved value is kept only where
   it has the same type as its default, so adding a plain field here is all a new feature needs, and a
   damaged or older save falls back to defaults field by field instead of failing. */
const KEY='duel-knights-v2',LEGACY_KEY='duel-knights',VERSION=2;
const fresh=()=>({
  v:VERSION,
  settings:{volume:1,muted:false,sens:1,quality:'auto',lang:'en'}, // volume · mouse sens · quality · en|zh
  diff:'knight',
  sel:{p:'caldwin',e:'varkos',arena:'courtyard'},
  record:{},                                             // matches fought as each knight: {id:{w,l}}
  mode:'duel',                                           // duel | lists | practice
  champion:{id:'',mine:false,defences:0},
  past:[],
  titles:{},
  lists:{entered:0,won:0},
  run:null,
});
function merge(def,raw){
  if(!raw||typeof raw!=='object')return def;
  for(const k in def){
    const d=def[k],r=raw[k];
    if(d===null||Array.isArray(d)||(typeof d==='object'&&!Object.keys(d).length))continue;
    if(typeof d==='object')def[k]=merge(d,r);else if(typeof r===typeof d&&r===r)def[k]=r;
  }
  return def;
}
function load(){
  const d=fresh();
  try{
    let rawStr=localStorage.getItem(KEY);
    let fromLegacy=false;
    if(!rawStr){
      rawStr=localStorage.getItem(LEGACY_KEY); // read-only one-time migration from V1 save
      fromLegacy=!!rawStr;
    }
    const raw=JSON.parse(rawStr);merge(d,raw);
    const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
    for(const id in obj(raw?.record)){const r=raw.record[id];if(r&&r.w>=0&&r.l>=0)d.record[id]={w:r.w|0,l:r.l|0};}
    for(const id in obj(raw?.titles))if(raw.titles[id]>0)d.titles[id]=raw.titles[id]|0;
    if(Array.isArray(raw?.past))d.past=raw.past.filter(c=>c&&typeof c.id==='string'&&c.id).slice(0,8).map(c=>({id:c.id,mine:!!c.mine,defences:c.defences|0}));
    if(!fromLegacy&&raw?.run&&typeof raw.run==='object')d.run=raw.run;
  }catch(e){}
  d.v=VERSION;return d;
}
export const Save={
  data:load(),
  write(){try{localStorage.setItem(KEY,JSON.stringify(this.data));}catch(e){}},
  result(id,won){
    if(DEMO)return;
    const r=this.data.record[id]||(this.data.record[id]={w:0,l:0});r[won?'w':'l']++;this.write();
  },
  wipe(){this.data=fresh();try{localStorage.removeItem(KEY);}catch(e){}},
};
