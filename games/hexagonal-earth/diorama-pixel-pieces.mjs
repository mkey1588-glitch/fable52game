// The four pieces of the map and the ways they can be joined, for the pixel-map viewer.
// The world is four big hexagons (each three faces of a rhombic dodecahedron), laid out by default as the
// app's "Spaceship Earth". A piece may be moved to any other place where its edge meets the edge of another
// piece that it also meets on the globe; such a move is always a shift by whole big cells and a turn of 0, 120
// or 240 degrees about the piece's own middle. This is the rule of dist/geometry.mjs and the dance in
// dist/app.mjs, restated as tables (checked there on all 144 cases).
// Units: "net" coordinates, y up, one ordinary hexagon of radius 1 at x = 1.5 q, y = sqrt(3) (r + q/2); a big
// cell is 343 ordinary hexagons across, so its middle is 343 times its axial coordinates.
export const S3=Math.sqrt(3),CELL=343;
export const DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
// Home placement (Spaceship Earth): piece id -> big cell (Q, S) and rotation r (60 degree steps).
export const HOME={0:{Q:0,S:0,r:1},3:{Q:-1,S:1,r:5},2:{Q:1,S:0,r:2},1:{Q:-1,S:0,r:0}};
// matching[id][e] = [other piece, its edge]: local edge e of a piece meets that edge of the other on the globe.
export const MATCH={0:[[3,1],[3,0],[1,0],[1,5],[2,2],[2,1]],1:[[0,2],[3,5],[3,4],[2,4],[2,3],[0,3]],2:[[3,2],[0,5],[0,4],[1,4],[1,3],[3,3]],3:[[0,1],[0,0],[2,0],[2,5],[1,2],[1,1]]};
export const centre=p=>{const q=p.Q*CELL,s=p.S*CELL;return [1.5*q,S3*(s+q/2)];};
// The piece across local edge e of a placed piece {id, Q, S, r}.
export function join(p,e){const w=(e+p.r)%6,[id,oe]=MATCH[p.id][e];return {id,Q:p.Q+DIRS[w][0],S:p.S+DIRS[w][1],r:(w+3-oe+6)%6};}
// Is a set of placed pieces a valid net: no two in one cell, connected, and every pair that touches is a true join?
export function valid(net){const at=new Map(net.map(p=>[p.Q+','+p.S,p]));if(at.size!==net.length)return false;
 for(const p of net)for(let e=0;e<6;e++){const j=join(p,e),o=at.get(j.Q+','+j.S);if(o&&(o.id!==j.id||o.r!==j.r))return false;}
 const seen=new Set([net[0].id]);let grew=true;while(grew){grew=false;for(const p of net)if(seen.has(p.id))for(let e=0;e<6;e++){const j=join(p,e),o=at.get(j.Q+','+j.S);if(o&&!seen.has(o.id)){seen.add(o.id);grew=true;}}}
 return seen.size===net.length;}
// Every valid net of the four pieces that keeps `anchor` where it is.
export function netsWith(anchor){const out=[],seen=new Set();
 (function grow(net){if(net.length===4){const k=net.map(p=>p.id+':'+p.Q+','+p.S+','+p.r).sort().join('|');if(!seen.has(k)&&valid(net)){seen.add(k);out.push(net.slice());}return;}
  for(const p of net)for(let e=0;e<6;e++){const j=join(p,e);if(net.some(o=>o.id===j.id||(o.Q===j.Q&&o.S===j.S)))continue;net.push(j);grow(net);net.pop();}})([anchor]);
 return out;}
export const homeNet=()=>[0,3,2,1].map(id=>({id,...HOME[id]}));
// Which piece of a net holds a net point (x, y), if any: a big flat-top hexagon of circumradius CELL.
export function pieceAt(net,x,y){for(const p of net){const [cx,cy]=centre(p),dx=Math.abs(x-cx)/CELL,dy=Math.abs(y-cy)/CELL;if(dx<=1&&dy<=Math.min(S3/2,S3*(1-dx)))return p;}return null;}
// Where a point of a piece's own home content shows when the piece stands at placement p, and back.
const rot=(x,y,k)=>{const a=k*Math.PI/3,c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c];};
export function toPlaced(p,x,y){const h=HOME[p.id],[hx,hy]=centre(h),[cx,cy]=centre(p),[rx,ry]=rot(x-hx,y-hy,(p.r-h.r+6)%6);return [cx+rx,cy+ry];}
export function toHome(p,x,y){const h=HOME[p.id],[hx,hy]=centre(h),[cx,cy]=centre(p),[rx,ry]=rot(x-cx,y-cy,(h.r-p.r+6)%6);return [hx+rx,hy+ry];}
// The net to show for an eye at net point (x, y): among the nets that keep the piece under the eye in place
// (or the nearest piece), the one whose pieces lie closest about the eye; the present net is kept unless
// another is clearly better, so the map does not reshuffle at every step.
export function choose(current,x,y,{margin=.2}={}){
 const dist=p=>{const [cx,cy]=centre(p);return Math.hypot(cx-x,cy-y)/(CELL*S3);},anchor=pieceAt(current,x,y)||current.slice().sort((a,b)=>dist(a)-dist(b))[0];
 const cost=net=>net.reduce((a,p)=>a+dist(p)**2,0);let best=current,bc=cost(current)-margin;
 for(const net of netsWith(anchor)){const c=cost(net);if(c<bc-1e-9){best=net;bc=c;}}
 return best;}
