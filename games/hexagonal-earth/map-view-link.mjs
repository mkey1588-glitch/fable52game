// The same place when the map style is changed (23 Nov 2026). The author, trying the Abstract map: "when switching from
// isometric to abstract, keep the same location".
// The isometric map and the Abstract map are drawn on one lattice (the file's frame: a place is the same pair of numbers in
// both), so nothing is worked out through longitude and latitude: the place goes across as it is, and only the zoom is
// counted differently. Isometric: #map=x,y,s,0,turn, where s = 1 shows a lattice unit ISO_PX screen points wide (splat-map.mjs,
// R). Abstract: its framed page counts screen points to a lattice unit and takes a lattice place as xy=x,y,points; it then
// writes its own lasting address (#level=..&at=lon,lat,points&..), which is the one that is shared.
export const ISO_PX=28;
// "#map=x,y,s,turnGiven,turn" -> {x, y, px}: the place in the file's frame and screen points to a lattice unit; null if it is not one.
export const fromIsoHash=hash=>{if(!hash||!hash.startsWith('#map='))return null;const a=hash.slice(5).split(',').map(Number);if(a.length<3||!a.slice(0,3).every(Number.isFinite)||!(a[2]>0))return null;let x=a[0],y=a[1];
 if(Number.isFinite(a[3])&&Math.round(a[3])%6){const t=(6-(((Math.round(a[3])%6)+6)%6))%6,an=t*Math.PI/3,c=Math.cos(an),s=Math.sin(an);[x,y]=[x*c-y*s,x*s+y*c];} /* (older links gave the place in a turned frame and said which, fourth) */
 return {x,y,px:a[2]*ISO_PX};};
// The Abstract frame's key for a place handed over, and the isometric address for one.
export const abstractKey=p=>`xy=${p.x.toFixed(2)},${p.y.toFixed(2)},${p.px.toFixed(3)}`;
export const isoHash=p=>`#map=${p.x.toFixed(1)},${p.y.toFixed(1)},${(p.px/ISO_PX).toFixed(4)},0`;
// On the isometric page: a click on the Abstract style card takes the place along (the card's own address is plain /abstract/).
export const carryToAbstract=()=>{addEventListener('click',e=>{const a=e.target instanceof Element?e.target.closest('a.style-preset-card[href^="/abstract/"]'):null;if(!a)return;const p=fromIsoHash(location.hash);a.setAttribute('href','/abstract/'+(p?location.hash:''));},true);};
