// (21 Nov 2026) "Embed image" in the isometric map's download menu: a small dialog that sets up the embed page (/embed/, embed.mjs) for the
// view on screen and gives the code to paste. The author: "embed any tile, any position, and you set like how you want to look it, if it's going
// to have animation or not, if the user can pan around or not ... You set that up and then it will create later embed code."
// The place and turn are the map's own address (#map=...) at the moment the dialog opens; the choices start from what the map shows now.
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(v==null)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='html')e.innerHTML=v;else if(k==='checked')e.checked=v;else e.setAttribute(k,v);}e.append(...kids);return e;};
const CSS=`#iso-embed{width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 24px);padding:20px 22px 18px;border:0;border-radius:14px;color:#18343d;font:14px/1.4 'DM Sans',system-ui,sans-serif;box-shadow:0 18px 50px rgba(6,6,74,.3)}
#iso-embed::backdrop{background:rgba(6,6,40,.35)}
#iso-embed h2{margin:0 0 4px;font-size:18px}
#iso-embed .sub{margin:0 0 14px;color:#647c83;font-size:12.5px}
#iso-embed .x{position:absolute;right:12px;top:10px;width:32px;height:32px;padding:0;border:0;background:none;font-size:22px;color:#647c83;cursor:pointer}
#iso-embed fieldset{border:0;margin:0 0 12px;padding:0;display:grid;gap:7px}
#iso-embed label.ck{display:flex;align-items:center;gap:8px}
#iso-embed .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#iso-embed .row>span{min-width:76px;color:#42606a}
#iso-embed select,#iso-embed input[type=number]{width:auto;min-width:0;margin:0;font:inherit;padding:5px 7px;border:1px solid #d7e1e3;border-radius:6px;background:#f8fafb;color:inherit}
#iso-embed input[type=number]{width:74px}
#iso-embed textarea{display:block;width:100%;box-sizing:border-box;height:96px;margin:4px 0 10px;padding:8px;font:12px/1.4 ui-monospace,Menlo,monospace;border:1px solid #d7e1e3;border-radius:8px;background:#f8fafb;color:inherit;resize:vertical}
#iso-embed .acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#iso-embed .acts button,#iso-embed .acts a{padding:9px 14px;border-radius:7px;font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
#iso-embed .copy{background:#163d48;color:#fff;border:0}
#iso-embed .prev{background:#eef4f3;color:#163d48;border:1px solid #c9d9d8}
#iso-embed .lic{margin:12px 0 0;font-size:11.5px;color:#647c83}
#iso-embed .lic a{color:inherit}`;
let dlg=null;
export function openEmbedBuilder(map){
 if(!document.getElementById('iso-embed-css'))document.head.append(el('style',{id:'iso-embed-css',text:CSS}));
 if(dlg)dlg.remove();
 const now=id=>document.getElementById(id),hash=location.hash.startsWith('#map=')?location.hash:'',place=map.nearName?String(map.nearName()||'').trim():'';
 const anim=el('input',{type:'checkbox',checked:!now('iso-waves')||now('iso-waves').checked}),pan=el('input',{type:'checkbox',checked:true}),names=el('input',{type:'checkbox',checked:!now('iso-names')||now('iso-names').checked}),
  tilt=el('input',{type:'checkbox',checked:!now('iso-tilt')||+now('iso-tilt').value>0}),
  light=el('select',{},...['day','sunset','night'].map(v=>el('option',{value:v,text:v[0].toUpperCase()+v.slice(1)}))),
  size=el('select',{},el('option',{value:'fluid',text:'Fit the page width'}),el('option',{value:'fixed',text:'Fixed size'})),
  w=el('input',{type:'number',min:200,max:3000,step:10,value:800,'aria-label':'Width in pixels'}),h=el('input',{type:'number',min:150,max:3000,step:10,value:500,'aria-label':'Height in pixels'}),
  dims=el('span',{class:'row'},w,el('span',{text:'×'}),h,el('span',{text:'px'})),
  code=el('textarea',{readonly:'',spellcheck:'false','aria-label':'Embed code'}),copy=el('button',{type:'button',class:'copy',text:'Copy code'}),prev=el('a',{class:'prev',target:'_blank',rel:'noopener',text:'Preview ↗'});
 light.value=map.lightName?map.lightName():'day';
 const tiltV=now('iso-tilt')?+now('iso-tilt').value/2:1,boats=now('iso-boats')?+now('iso-boats').value:1;
 const url=()=>{const p=new URLSearchParams();p.set('anim',anim.checked?'1':'0');p.set('pan',pan.checked?'1':'0');p.set('names',names.checked?'1':'0');p.set('light',light.value);p.set('tilt',tilt.checked?String(+(tiltV>0?tiltV:1).toFixed(2)):'0');if(anim.checked)p.set('boats',String(boats));return location.origin+'/embed/?'+p+hash;};
 const make=()=>{dims.style.display=size.value==='fixed'?'':'none';const u=url(),t='Hexagonal Earth: isometric map'+(place?' of '+place:''),esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
  code.value=size.value==='fixed'?`<iframe src="${esc(u)}" width="${+w.value||800}" height="${+h.value||500}" style="border:0;border-radius:8px" title="${esc(t)}" loading="lazy" allowfullscreen></iframe>`
   :`<iframe src="${esc(u)}" style="display:block;width:100%;aspect-ratio:16/10;border:0;border-radius:8px" title="${esc(t)}" loading="lazy" allowfullscreen></iframe>`;prev.href=u;};
 for(const c of [anim,pan,names,tilt,light,size,w,h])c.addEventListener(c.tagName==='INPUT'&&c.type==='number'?'input':'change',make);
 copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code.value);}catch{code.select();document.execCommand&&document.execCommand('copy');}copy.textContent='Copied';setTimeout(()=>{copy.textContent='Copy code';},1800);});
 const x=el('button',{type:'button',class:'x','aria-label':'Close',text:'×'});
 dlg=el('dialog',{id:'iso-embed','aria-labelledby':'iso-embed-title'},x,el('h2',{id:'iso-embed-title',text:'Embed this view'}),el('p',{class:'sub',text:'The map as it is now'+(place?', near '+place:'')+', for another web page.'}),
  el('fieldset',{},el('label',{class:'ck'},anim,'Animation (waves, boats, birds, clouds)'),el('label',{class:'ck'},pan,'Visitors can pan and zoom'),el('label',{class:'ck'},names,'Place names'),el('label',{class:'ck'},tilt,'Tilt-shift'),
   el('label',{class:'row'},el('span',{text:'Light'}),light),el('div',{class:'row'},el('span',{text:'Size'}),size,dims)),
  code,el('div',{class:'acts'},copy,prev),
  el('p',{class:'lic',html:'The embedded map carries its credit and licence: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, Hexagonal Earth by Alex Van de Sande.'}));
 x.addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
 document.body.append(dlg);make();dlg.showModal();
 window.__isoEmbed={dialog:dlg,url,code:()=>code.value};
}
