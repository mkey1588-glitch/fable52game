// The reader of a RELEASE of the version 2 isometric tiles (23 Nov 2026). The contract is ISO-TILE-RELEASES.md, section 3.
// The author, 23 Nov 2026: "behind a switch at first and then I'll tell you to switch the default"; "I would like a system in which I can
// continuously render and publish new tiles daily with small releases".
//
// A release lives under one folder of the image host (`host`, ending in a slash). Only `current.json` (the pointer) ever changes; it
// names a generation's root (`gen/g<N>.json`), which names the index pieces (`ix/<turn>/<scale>/<bi>_<bj>.<hash>.json`, the tiles of
// one 32 by 32 square), which name each tile's picture and data by their own revisions. So: a tile exists only if its piece has a row
// for it, and NOTHING is ever asked of the host that the index does not name.
//
//   const rel = await openRelease(host)            throws if the pointer or the root cannot be read (the viewer then shows v1)
//   rel.state(turn, k, i, j) -> 1 | undefined      1: the index names the tile. undefined: it does not, OR its piece is still on its
//                                                  way; then rel.waited is set true (the caller clears it before asking), the piece
//                                                  is being fetched, and rel.onPiece() is called when it has come
//   rel.row(turn, k, i, j)  -> [p, d, vi, minutes] | undefined     (the same rule)
//   rel.picture(turn, k, i, j) -> URL | null       rel.side(turn, k, i, j, ending) -> URL | null     (null: not in the index)
//   rel.info(turn, k, i, j) -> {version, made}     the renderer's version of the row and the moment it was drawn (a Date)
//   rel.lean                                       the generation's data form: true = `.m2.webp` + `.h2.webp`, false = one `.d2.webp`
//   rel.maskEnd, rel.heightEnd                     the endings to ask (heightEnd '' when the height is inside the one data file)
//   rel.lights, rel.versions, rel.names            URLs of the lanterns and of the renderer's version list; the base for map-labels.mjs
//   rel.pieces(turn, k) -> Promise<rows[]>         every piece of a turn and scale, fetched (for the far stand-ins fetched at the start)
// `turn` is the folder's name: t0, t0h, t1 ... t5h.
export async function openRelease(host,{timeout=7000}={}){
 const get=async(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status+' '+u);return await r.json();}finally{clearTimeout(t);}};
 const pointer=await get(host+'current.json',timeout);if(!pointer||pointer.format!==1||typeof pointer.root!=='string'||/^[a-z]+:|^\/|\.\./i.test(pointer.root))throw Error('pointer not understood');
 const root=await get(host+pointer.root,timeout);if(!root||root.format!==1||!root.turns)throw Error('root not understood');
 const b=Number.isInteger(root.block)?root.block:5,sides=Array.isArray(root.sides)?root.sides:['.d2.webp'],maskEnd=root.masks||(sides.includes('.m2.webp')?'.m2.webp':sides[0]),heightEnd=root.height||(sides.includes('.h2.webp')?'.h2.webp':''),lean=!!heightEnd,P=new Map(); /* (root.masks and root.height name the two lean files, data tile format 3; a root without them, as the first sample of 23 Nov, has the one .d2.webp with the height inside it) */
 const rel={host,pointer,root,generation:root.generation,lean,maskEnd,heightEnd,waited:false,onPiece:null,asked:0,going:0,
  lights:root.small&&root.small.lights?host+root.small.lights:null,versions:root.small&&root.small.versions?host+root.small.versions:null,names:root.names?host+root.names:null};
 // one piece, fetched once; one that could not be read counts as empty for eight seconds and is then asked again
 const piece=(tn,k,bi,bj,h)=>{const key=tn+'/'+k+'/'+bi+'_'+bj;let p=P.get(key);if(!p){p={r:null,v:[],e:root.epoch||0};P.set(key,p);rel.asked++;rel.going++;
   p.wait=get(host+'ix/'+key+'.'+h+'.json',20000).then(j=>{p.r=j&&j.r||{};p.v=j&&j.v||[];if(j&&Number.isFinite(j.e))p.e=j.e;},()=>{p.r={};setTimeout(()=>P.delete(key),8000);}).finally(()=>{rel.going--;p.wait=null;if(rel.onPiece)rel.onPiece();});}return p;};
 const pieceOf=(tn,k,i,j)=>{const T=root.turns[tn],K=T&&T[k];if(!K)return null;const bi=i>>b,bj=j>>b,h=K[bi+','+bj];return h?piece(tn,k,bi,bj,h):null;};
 rel.row=(tn,k,i,j)=>{const p=pieceOf(tn,k,i,j);if(!p)return undefined;if(!p.r){rel.waited=true;return undefined;}return p.r[i+','+j];};
 rel.state=(tn,k,i,j)=>rel.row(tn,k,i,j)?1:undefined;
 rel.picture=(tn,k,i,j)=>{const r=rel.row(tn,k,i,j);return r?host+tn+'/'+k+'/'+i+'_'+j+'.'+r[0]+(root.picture||'.webp'):null;};
 rel.side=(tn,k,i,j,end)=>{const r=rel.row(tn,k,i,j);return r&&r[1]&&end&&(end===maskEnd||end===heightEnd)?host+tn+'/'+k+'/'+i+'_'+j+'.'+r[1]+end:null;};
 rel.info=(tn,k,i,j)=>{const p=pieceOf(tn,k,i,j),r=p&&p.r&&p.r[i+','+j];return r?{version:p.v[r[2]]||'',made:new Date((p.e+r[3]*60)*1000)}:null;};
 rel.pieces=(tn,k)=>{const T=root.turns[tn],K=T&&T[k];if(!K)return Promise.resolve([]);return Promise.all(Object.keys(K).map(bk=>{const [bi,bj]=bk.split(',').map(Number),p=piece(tn,k,bi,bj,K[bk]);return (p.wait||Promise.resolve()).then(()=>p.r||{});}));};
 return rel;}
