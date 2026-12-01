// A hand-made scene: the Bay of Naples (14 November 2026).
//
// The author's challenge: forget the general rules and make this one piece of land look like the picture an image
// generator drew of it (diagnostics/diorama/ai-tiles-living/final/mosaic.png): little clustered villages, canopy as
// one textured mass, pale tracks, a drawn Vesuvius. But from DATA, not from a picture. So everything here is lists
// (villages, tracks, rivers, woods, rocks) and a painter that turns the lists into the ground's colours, plus a few
// sprites drawn pixel by pixel below. The page (diorama-ground3d.html) keeps its own hexagon grid, relief, light,
// sea and shore; it asks this file for three things:
//   bump(x, y)    extra height for the ground (Vesuvius's cone and crater, which the 6 km height data has lost)
//   sprites(ctx)  the hand-drawn sprites, drawn into the page's sprite sheet
//   build(env)    the ground painting (one colour per picture pixel of flat ground) and the list of things on it
//
// Places are written in hexagon coordinates of the finest level (q, r), fractions allowed, as the page's labels show
// them. The painting is made in the view's own axes: one texel is one picture pixel of flat ground when a finest
// hexagon is 128 pixels wide, so what is painted here is pixel art, not a texture that gets resampled.
const S3=Math.sqrt(3),EL=35.264389682754654*Math.PI/180,SE=Math.sin(EL),TURN=-240*Math.PI/180,CT=Math.cos(TURN),ST=Math.sin(TURN);
export const PXU=64,PXV=64*SE,MW=2048,MH=1344,VIEW=[-1975.5,1772.3,4.6],CENTRE=[-1977,1771.5];
const OX=CENTRE[0],OY=CENTRE[1];
const H=(q,r)=>[1.5*q,S3*(r+q/2)];                                   // hexagon coordinates -> the lattice
const toPx=(x,y)=>{x-=OX;y-=OY;return [MW/2+(x*CT-y*ST)*PXU,MH/2-(x*ST+y*CT)*PXV];};   // lattice -> painting pixel
const toXY=(i,j)=>{const u=(i-MW/2)/PXU,v=(MH/2-j)/PXV;return [OX+u*CT+v*ST,OY-u*ST+v*CT];};   // and back
const P=(q,r)=>toPx(...H(q,r));
export const inside=(x,y)=>{const [i,j]=toPx(x,y);return i>=0&&j>=0&&i<MW&&j<MH;};

// ---------------------------------------------------------------- the lists
// Vesuvius: where it stands and how it is shaped (in finest hexagon radii).
const VES={at:H(-1317.55,1680.75),base:2.8,height:3.5,crater:.42,craterDepth:.5,bare:.7,wooded:2.3};
// Villages: name, q, r, houses, [half width, half height of the cluster in pixels], churches. Places and rough sizes
// are the real towns'; how many houses each gets is my choice.
const VILLAGES=[
 ['Napoli',-1314.5,1681.15,60,[170,31],3],['Pozzuoli',-1312.75,1682.0,9],['Bacoli',-1313.45,1683.1,4],['Giugliano',-1312.3,1679.3,8],
 ['Aversa',-1311.8,1678.3,9,null,1],['Casal di Principe',-1310.15,1677.8,5],['Castel Volturno',-1307.5,1678.15,4],['Capua',-1310.4,1675.55,6,null,1],
 ['Santa Maria Capua Vetere',-1311.35,1676.0,6],['Caserta',-1312.7,1675.85,11,null,1],['Marcianise',-1312.65,1676.85,6],['Maddaloni',-1314.0,1676.45,6],
 ['Caivano',-1313.6,1678.3,5],['Afragola',-1314.1,1679.15,8],['Acerra',-1314.9,1678.35,8,null,1],['Pomigliano',-1315.5,1679.0,6],
 ['Marigliano',-1316.5,1678.5,5],['Nola',-1317.65,1678.2,8,null,1],['Somma Vesuviana',-1316.6,1679.45,5],['Ottaviano',-1317.9,1679.6,5],
 ['San Giuseppe',-1318.6,1680.0,5],['Terzigno',-1318.85,1680.85,3],['Portici',-1315.95,1681.2,7],['Torre del Greco',-1316.75,1681.75,9,null,1],
 ['Torre Annunziata',-1318.35,1682.05,7],['Pompei',-1319.2,1681.95,6,null,1],['Scafati',-1320.2,1681.45,5],['Castellammare',-1319.75,1682.9,8],
 ['Gragnano',-1320.45,1683.0,4],['Vico Equense',-1319.75,1684.1,4],['Sorrento',-1319.9,1685.35,8,null,1],['Massa Lubrense',-1320.25,1686.0,3],
 ['Positano',-1321.0,1685.3,4],['Amalfi',-1322.1,1684.25,5,null,1],['Sarno',-1320.55,1680.2,6],['Pagani',-1321.0,1681.75,5],['Nocera',-1321.9,1681.45,8,null,1],
 ['Cava',-1323.25,1682.2,6],['Salerno',-1324.9,1682.45,13,[52,18],1],['Avellino',-1322.05,1677.55,9,null,1],['Benevento',-1319.3,1673.2,8,null,1],
 ['Palma Campania',-1318.75,1679.2,4],['Poggiomarino',-1319.45,1680.65,4],['Battipaglia',-1328.8,1683.1,6],['Baronissi',-1323.75,1681.0,4],
 ['San Felice',-1315.9,1676.5,4],['Cicciano',-1317.3,1677.4,3],['Quarto',-1312.45,1680.75,4],['Marano',-1312.9,1680.0,4],['Montesarchio',-1317.6,1675.3,5],
 ['Solofra',-1323.2,1679.3,3],['Mercato San Severino',-1322.7,1680.4,4],['Agerola',-1321.4,1684.0,3],['Eboli',-1329.9,1682.7,5],['Ischia',-1313.85,1685.7,5,null,1]];
// Dirt tracks: which villages are joined.
const TRACKS=[['Napoli','Pozzuoli'],['Pozzuoli','Bacoli'],['Pozzuoli','Quarto'],['Quarto','Marano'],['Marano','Giugliano'],['Napoli','Marano'],['Giugliano','Aversa'],
 ['Aversa','Casal di Principe'],['Casal di Principe','Castel Volturno'],['Aversa','Santa Maria Capua Vetere'],['Santa Maria Capua Vetere','Capua'],
 ['Santa Maria Capua Vetere','Caserta'],['Caserta','Marcianise'],['Marcianise','Caivano'],['Caserta','Maddaloni'],['Maddaloni','Acerra'],['Caivano','Afragola'],
 ['Afragola','Napoli'],['Afragola','Acerra'],['Acerra','Pomigliano'],['Pomigliano','Marigliano'],['Marigliano','Nola'],['Pomigliano','Somma Vesuviana'],
 ['Somma Vesuviana','Ottaviano'],['Ottaviano','San Giuseppe'],['San Giuseppe','Terzigno'],['Terzigno','Torre Annunziata'],['San Giuseppe','Palma Campania'],
 ['Palma Campania','Nola'],['Palma Campania','Sarno'],['San Giuseppe','Poggiomarino'],['Poggiomarino','Scafati'],['Napoli','Portici'],['Portici','Torre del Greco'],
 ['Torre del Greco','Torre Annunziata'],['Torre Annunziata','Pompei'],['Pompei','Scafati'],['Scafati','Pagani'],['Pagani','Nocera'],['Nocera','Cava'],['Cava','Salerno'],
 ['Sarno','Mercato San Severino'],['Mercato San Severino','Baronissi'],['Baronissi','Salerno'],['Mercato San Severino','Solofra'],['Solofra','Avellino'],
 ['Nola','Cicciano'],['Cicciano','San Felice'],['San Felice','Maddaloni'],['Cicciano','Montesarchio'],['Montesarchio','Benevento'],['Nola','Avellino'],
 ['Pompei','Castellammare'],['Castellammare','Gragnano'],['Castellammare','Vico Equense'],['Vico Equense','Sorrento'],['Sorrento','Massa Lubrense'],
 ['Sorrento','Positano'],['Positano','Agerola'],['Agerola','Amalfi'],['Gragnano','Agerola'],['Salerno','Battipaglia'],['Battipaglia','Eboli']];
// Rivers: a name, a width in pixels, and the points they pass (source first).
const RIVERS=[
 ['Sarno',6,[[-1324.3,1679.75],[-1323.2,1680.0],[-1322.3,1680.2],[-1321.4,1680.55],[-1320.75,1680.95],[-1320.5,1681.5],[-1319.8,1681.85],[-1319.55,1682.35],[-1318.95,1682.75],[-1318.6,1683.1]]],
 ['Volturno',7,[[-1317.6,1671.6],[-1316.2,1672.6],[-1314.6,1673.3],[-1313.2,1674.2],[-1311.9,1674.7],[-1310.9,1675.5],[-1310.0,1675.75],[-1309.5,1676.5],[-1308.6,1677.1],[-1308.1,1677.8],[-1307.3,1678.35],[-1306.7,1678.9]]],
 ['Sabato',4,[[-1323.4,1678.3],[-1322.6,1677.6],[-1321.6,1677.0],[-1320.9,1675.9],[-1320.0,1674.6],[-1319.7,1673.6],[-1318.9,1672.6],[-1317.9,1671.9]]]];
// Woods: q, r, size in hexagon radii, and what grows there (0 broadleaf, 1 pines).
const WOODS=[[-1313.25,1680.55,.5,0],[-1313.05,1681.45,.3,0],[-1307.9,1678.7,.35,1],[-1308.7,1679.45,.35,1],[-1309.6,1680.1,.3,1],[-1311.0,1676.8,.35,0],
 [-1312.2,1677.6,.28,0],[-1314.6,1677.2,.4,0],[-1316.0,1677.65,.3,0],[-1318.2,1678.85,.3,0],[-1319.7,1679.6,.45,0],[-1321.2,1679.2,.7,0],[-1322.8,1681.0,.45,0],
 [-1323.9,1682.9,.4,0],[-1326.2,1682.2,.7,0],[-1309.2,1676.9,.3,0],[-1310.8,1679.4,.32,0],[-1316.9,1676.2,.5,0],[-1318.6,1677.1,.55,0],[-1320.4,1677.7,.6,0],
 [-1313.6,1674.6,.5,0],[-1317.4,1674.6,.7,0],[-1315.4,1675.4,.35,0],[-1311.3,1680.6,.25,1],[-1315.3,1680.25,.22,0],[-1324.6,1680.6,.7,0],[-1327.5,1681.6,.6,0],
 [-1322.3,1678.9,.5,0],[-1309.0,1675.2,.4,0],[-1325.6,1678.9,.8,0],[-1319.0,1675.0,.5,0],[-1313.0,1672.8,.6,0]];
// Pale limestone outcrops standing in the open: q, r, how many boulders.
const ROCKS=[[-1316.3,1675.65,5],[-1318.4,1676.4,4],[-1321.6,1678.35,4],[-1315.1,1674.2,3],[-1320.0,1678.6,3],[-1323.3,1680.3,3],[-1319.2,1684.6,3],[-1321.7,1684.9,3],[-1312.6,1681.0,2]];
// Landmarks, each drawn by hand below: what, q, r.
const LANDMARKS=[['ruin',-1319.05,1681.8],['ruin',-1318.95,1681.9],['light',-1313.62,1683.42],['light',-1320.5,1686.25],['castle',-1314.75,1681.62],['smoke',-1317.55,1680.75]];
// Boats in the bay.
const BOATS=[[-1314.2,1682.55],[-1314.9,1682.25],[-1315.4,1682.05],[-1316.1,1682.15],[-1319.4,1685.6],[-1318.2,1682.75],[-1312.5,1682.75]];
// The ground's colours, as the reference picture has them. Each kind of ground is a few tones.
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const C=Object.fromEntries(Object.entries({
 meadow:['#5f7333','#6e8238','#7f8f3b','#9ca243','#4e642e'],light:['#78873a','#8d9340','#a2a444','#b4b150','#6b7c38'],scrub:['#766b3c','#857a45','#928850','#a4985a','#5e6e35'],
 canopy:['#2c4529','#395230','#466634','#5d7836','#75883a'],dirt:['#b8935c','#c9a66a','#d9b87c','#e6c890','#c08a56'],track:['#ccb075','#dcbd88','#e8cb98'],
 water:['#4b93ab','#5ca8bc','#72bcc8','#a4d8d6','#c4e4dc'],bank:['#2f4a2c','#3f592f','#52703a'],rock:['#6f6170','#8f7c7c','#b0977c','#cdb08a','#e6cfa6'],
 sand:['#e0bd88','#f0d0a0','#f8ddb4'],cone:['#6e4640','#8a5a48','#96706a','#a58c92','#b9a2a4','#cfb49c'],crater:['#4a2622','#6a3329','#8a4532'],rim:['#a8623e','#c8875a','#e0a674'],
 slope:['#30502e','#3d6030','#4c7032','#5f8236','#7a963c'],ridge:['#74667c','#8a7a8a','#a2949c','#bcaeac','#d4c8bc'],field:['#8d9340','#a8a548','#bfb457','#7a8a3c','#9c8f4c'],plough:['#8f7446','#a58a54','#b99c62'],vine:['#55692f','#84903c','#a0a244']}).map(([k,v])=>[k,v.map(hex)]));

// ---------------------------------------------------------------- the relief
// Vesuvius: a cone that steepens towards the top, with a bowl cut in the summit. The height data has no trace of it.
const coneAt=d=>{const t=1-d/VES.base;return VES.height*t*t*(.55+.45*t);};
// Is this place in a hill's cast shadow (not just a house's or tree's own)? The page darkens things standing there.
export const shadeAt=(b,x,y)=>{const [i,j]=toPx(x,y);return i>=0&&j>=0&&i<MW&&j<MH&&b.cast[Math.floor(j)*MW+Math.floor(i)]===255;};
export function bump(x,y){const d=Math.hypot(x-VES.at[0],y-VES.at[1]);if(d>=VES.base)return 0;if(d>=VES.crater)return coneAt(d);const e=d/VES.crater;return coneAt(VES.crater)-VES.craterDepth*(1-e*e);}

// Ridges (the author, looking at the reference: "we can probably just fake them ... by drawing a random root like
// fractal pattern and using that to distort the hills"). Each hill range is a spine through a few points; ribs
// leave the spine to both sides and run downhill, and smaller ribs leave those, like roots. The pattern does two
// things. It reshapes the ground: where a range is, the data's blocky hill is replaced by the range's own body,
// crest and main ribs (the fine ribs are too small for the ground's mesh). And it is painted: pale rock along every
// crest, rows of green running down the fall of the slope between ribs, lit on one side and shaded on the other.
// name, height in finest radii, the spine's points, and optionally the style. 'ledge' leaves the range as the data
// has it: flat-topped slabs with bare rock faces (the look of the hills behind Rio or Cape Town), which the author
// wants kept beside the ridges, so that the kind of mountain changes from area to area.
const RIDGES=[['Lattari',2.3,[[-1320.3,1686.0],[-1320.65,1685.3],[-1321.2,1684.65],[-1321.9,1684.05],[-1322.7,1683.45],[-1323.5,1682.85]],'ledge'],
 ['Partenio',2.0,[[-1318.5,1676.5],[-1319.5,1677.0],[-1320.6,1677.3],[-1321.6,1677.0]]],['Picentini',2.4,[[-1324.1,1679.6],[-1325.2,1680.0],[-1326.3,1680.6],[-1327.4,1681.0]]],
 ['Taburno',1.9,[[-1316.5,1674.3],[-1317.6,1674.7],[-1318.6,1675.4]]],['Tifata',1.2,[[-1313.2,1674.9],[-1314.2,1675.2],[-1315.0,1675.7]]],
 ['Sarno hills',1.5,[[-1320.9,1679.3],[-1321.8,1679.7],[-1322.7,1679.4]]],['Camaldoli',.6,[[-1312.9,1680.35],[-1313.6,1680.75]]],['Matese foot',1.6,[[-1311.0,1673.2],[-1312.2,1673.0],[-1313.4,1673.4]]]];
// Cast shadows of the hills: how far towards the sun to look (steps of about a tenth of a radius) and how much the
// sun's ray climbs each step.
const SHOW={boulders:false,bridges:false};
const SHADOW={steps:26,rise:.085};
const hsh=(a,b,c)=>{let h=Math.imul(a*374761393^b*668265263^c*2147483647,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return ((h^h>>>16)>>>0)/4294967296;};
// For every pixel of the painting: the ribs' height there, the range's body, how near the nearest crest is (1 on it),
// how far along its branch, which kind of branch (0 spine, 1 rib, 2 small rib), whether it is on the lit side, and how
// far the range's hold on the ground reaches.
const RG={rib:new Float32Array(MW*MH),body:new Float32Array(MW*MH),near:new Float32Array(MW*MH),along:new Float32Array(MW*MH),inf:new Float32Array(MW*MH),level:new Uint8Array(MW*MH),lit:new Uint8Array(MW*MH)};
{const seg=(a,b,ha,hb,w,level,s0,body)=>{const pa=toPx(...a),pb=toPx(...b),reach=body?w:w*2.4,m=reach*PXU+2,x0=Math.max(0,Math.floor(Math.min(pa[0],pb[0])-m)),x1=Math.min(MW-1,Math.ceil(Math.max(pa[0],pb[0])+m)),y0=Math.max(0,Math.floor(Math.min(pa[1],pb[1])-m*SE)),y1=Math.min(MH-1,Math.ceil(Math.max(pa[1],pb[1])+m*SE)),dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9,len=Math.sqrt(L2);
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const [x,y]=toXY(i+.5,j+.5),t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L2)),d=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t),e=d/w,n=j*MW+i;
    if(body){if(e<1){const v=(ha+(hb-ha)*t)*(.5+.5*Math.cos(Math.PI*e));if(v>RG.body[n])RG.body[n]=v;}continue;}
    if(e<2.4){const f=1-e/2.4;if(f>RG.inf[n])RG.inf[n]=f;}
    if(e<1){const v=(ha+(hb-ha)*t)*Math.pow(1-e,1.2),near=(1-e)*(level===2?.8:1);if(v>RG.rib[n])RG.rib[n]=v;if(near>RG.near[n]){RG.near[n]=near;RG.along[n]=s0+t*len;RG.level[n]=level;const cp=toPx(a[0]+dx*t,a[1]+dy*t);RG.lit[n]=(i-cp[0])*-.6+(j-cp[1])*-.8>0?1:0;}}}};
 // a rib: a few steps downhill from its start, wandering a little, getting lower; small ribs leave it to both sides
 const rib=(x,y,ang,length,h0,seed,level)=>{const steps=level===1?5:2,w=level===1?.5:.2;let s=0;for(let k=0;k<steps;k++){const l=length/steps,nx=x+Math.cos(ang)*l,ny=y+Math.sin(ang)*l,ha=h0*(1-k/steps),hb=h0*(1-(k+1)/steps);seg([x,y],[nx,ny],level===1?ha:ha*.25,level===1?hb:hb*.25,w,level,s);
    if(level===1&&k>0)for(const side of [1,-1])if(hsh(seed,k*2+side,611)<.5)rib(nx,ny,ang+side*(.45+hsh(seed,k+side,613)*.6),.25+hsh(seed,k+side,615)*.5,hb,seed*7+k*2+side,2);
    x=nx;y=ny;s+=l;ang+=(hsh(seed,k,617)-.5)*.9;}};
 RIDGES.forEach(([name,H0,pts,style],ri)=>{if(style==='ledge')return;const P0=pts.map(p=>H(...p)),line=[];for(let k=0;k<P0.length-1;k++){const a=P0[k],b=P0[k+1],nn=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.4));for(let t=0;t<nn;t++)line.push([a[0]+(b[0]-a[0])*t/nn+(hsh(ri,k*9+t,601)-.5)*.16,a[1]+(b[1]-a[1])*t/nn+(hsh(ri,k*9+t,603)-.5)*.16]);}line.push(P0[P0.length-1]);
  const top=k=>H0*(.4+.6*Math.pow(Math.sin(Math.PI*k/(line.length-1)),.7))*(.85+.3*hsh(ri,k,605));let s=0;
  for(let k=0;k<line.length-1;k++){const a=line[k],b=line[k+1],ha=top(k),hb=top(k+1),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);seg(a,b,ha*.5,hb*.5,1.35,0,0,true);seg(a,b,ha*.5,hb*.5,.5,0,s);s+=Math.hypot(b[0]-a[0],b[1]-a[1]);
   for(const side of [1,-1])if(hsh(ri,k*2+side,607)<.55){const f=hsh(ri,k*5+side,623);rib(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,ang+side*(Math.PI/2+(hsh(ri,k+side,609)-.5)*1.3),(.45+hsh(ri,k*3+side,621)*1.25)*Math.min(1.3,H0/1.6),(ha+(hb-ha)*f)*.48,ri*1000+k*2+side,1);}}
  // the range ends in a rib each way, so it does not stop square
  rib(line[0][0],line[0][1],Math.atan2(line[0][1]-line[1][1],line[0][0]-line[1][0]),.9,top(0)*.45,ri*1000+901,1);const e=line.length-1;rib(line[e][0],line[e][1],Math.atan2(line[e][1]-line[e-1][1],line[e][0]-line[e-1][0]),.9,top(e)*.45,ri*1000+903,1);});
 // nothing of a range within reach of the painting's edge, where the page's own ground takes over
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const n=j*MW+i;if(!RG.inf[n])continue;const f=Math.max(0,Math.min(1,(Math.min(i,j,MW-1-i,MH-1-j)-70)/110));if(f<1){RG.body[n]*=f;RG.rib[n]*=f;RG.near[n]*=f;RG.inf[n]*=f;}}}
// Once the page can say what is sea: the ranges are brought down to nothing towards the shore (over about one finest
// radius), so they rise out of the coast instead of standing in the water as a wall.
export function init(env){const {kindAt,hexAt}=env,cw=MW>>2,ch=MH>>2,d=new Float32Array(cw*ch).fill(99),sx=4/PXU,sy=4/PXV,sd=Math.hypot(sx,sy);
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const [x,y]=toXY(i*4+2,j*4+2);if(kindAt(...hexAt(x,y))>=16)d[j*cw+i]=0;}
 const at=(i,j)=>i<0||j<0||i>=cw||j>=ch?99:d[j*cw+i];
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const n=j*cw+i;d[n]=Math.min(d[n],at(i-1,j)+sx,at(i,j-1)+sy,at(i-1,j-1)+sd,at(i+1,j-1)+sd);}
 for(let j=ch-1;j>=0;j--)for(let i=cw-1;i>=0;i--){const n=j*cw+i;d[n]=Math.min(d[n],at(i+1,j)+sx,at(i,j+1)+sy,at(i+1,j+1)+sd,at(i-1,j+1)+sd);}
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const n=j*MW+i;if(!RG.inf[n])continue;const t=Math.max(0,Math.min(1,(d[(j>>2)*cw+(i>>2)]-.08)/1.0)),f=t*t*(3-2*t);RG.body[n]*=f;RG.rib[n]*=f;}}
// The ground's height as the scene wants it: the page's own height v, replaced by a range's shape where one holds
// the ground, plus Vesuvius.
export function height(x,y,v){const [i,j]=toPx(x,y);if(i>=1&&j>=1&&i<MW-1&&j<MH-1){const n=Math.floor(j)*MW+Math.floor(i),w=Math.min(1,RG.inf[n]*1.7);if(w>0)v=v*(1-w)+(RG.body[n]+RG.rib[n])*Math.min(1,w*1.5);}return v+bump(x,y);}

// ---------------------------------------------------------------- the sprites, pixel by pixel
// One letter a pixel, with the light from the upper left as in the reference; the scene is shown at two in the
// afternoon, when the page's sun is there too.
// One letter a pixel. Greens: D G L Y (broadleaf, dark to light), P Q R (pine), C c e (cypress), v O o (olive).
// T t trunk. W w s S limestone, light to shade. B b k stone. H h boat. . nothing.
const INK={D:'#28482a',G:'#3f6c30',L:'#6a963a',Y:'#9db844',U:'#f09458',V:'#dd7242',J:'#d0653a',X:'#a94c36',n:'#b08a70',m:'#8a6c68',A:'#f6e8cc',a:'#c9b0a0',z:'#5a4a55',Z:'#70503c',P:'#274a33',Q:'#33633a',R:'#4f8443',C:'#1f3d2a',c:'#2c5634',e:'#44753f',v:'#4f6944',O:'#6d8a58',o:'#8ea66c',
 T:'#7a5636',t:'#4f3625',W:'#f4e2c6',w:'#dcc4a6',s:'#aa96a0',S:'#7a6a7c',B:'#d8c6a6',b:'#a8947c',k:'#5c5048',H:'#f4ecdc',h:'#8a5a3c',r:'#c8553a',y:'#e9c46a',K:'#3a2a26'};
const ART={
 roundA:{ax:4,rows:['...LLL...','.LYLLGG..','LYLLGGGD.','LLLGGGDD.','LGGGGDDD.','.GGDDDD..','..DDDD...','...Tt....','...Tt....']},
 roundB:{ax:3,rows:['..LLG..','.YLGGD.','LLGGGDD','LGGGDDD','.GDDDD.','...t...']},
 roundC:{ax:3,rows:['.LLG...','LYLGGD.','LLGGGDD','.GGGDD.','..DDD..']},
 roundD:{ax:5,rows:['....LLLG...','..LYLLGGGD.','.LYLLGLGGDD','LLLLGGGGDDD','LLGGLGGDDDD','.GGGGDDDDD.','..GDDDDDD..','....DTtD...','.....Tt....','.....Tt....']},
 bush:{ax:2,rows:['.LLG.','LYGGD','.GDD.']},
 bush2:{ax:1,rows:['.LG.','LGGD']},
 pineL:{ax:6,rows:['...RRRQQ.....','.RRRRQQQQQP..','RRRQRQQQQPPP.','RQQQQQQPPPPPP','.QQPPPPPPPPP.','...PPtPPtP...','.....Tt......','......T......','......Tt.....','......Tt.....','......Tt.....']},
 pineS:{ax:4,rows:['..RRQQ...','.RRQQQQP.','RRQQQPPPP','.QPPPPPP.','...PtPP..','....T....','....Tt...','....Tt...']},
 pineT:{ax:3,rows:['.RRQQ..','RRQQQPP','.QPPPP.','...t...','...T...','...T...']},
 cypL:{ax:2,rows:['.e..','.ec.','ecc.','eccC','eccC','eccC','eccC','ecCC','ccCC','ccCC','.CC.','.tt.']},
 cypS:{ax:1,rows:['.e.','ec.','ecC','ecC','ecC','ccC','cCC','.t.']},
 olive:{ax:3,rows:['..oOO..','.oOOOv.','oOOOvvv','.Ovvvv.','...t...']},
 olive2:{ax:2,rows:['.oOO.','oOOvv','.Ovv.','..t..']},
 rockL:{ax:5,rows:['....WW.....','..WWWWw....','.WWWWwwwss.','WWWwwwwsssS','WwwwwsssSSS','.wwsssSSSS.']},
 rockM:{ax:3,rows:['..WWw..','.WWwwss','WWwwssS','.wssSS.']},
 rockS:{ax:2,rows:['.WWs.','WwssS']},
 bridge:{ax:8,ay:6,rows:['BBBBBBBBBBBBBBBBB','BbbBBBBbbBBBBbbBB','bBBkkkkBBbkkkkBBb','bBkk..kkbbk..kkBb','bbk....kbk....kbb','.b......b......b.']},
 boat:{ax:3,ay:2,rows:['..H....','hHHHHHh','.hhhhh.']},
 boat2:{ax:3,ay:5,rows:['...H...','..HH...','.HHH...','...K...','rrrrrrr','.rrrrr.']},
 stack:{ax:2,rows:['.yy.','yyyy','yyhh','yhhh']},
 roundE:{ax:6,rows:['....LLLLG....','..LLYYLLGGG..','.LYYYLLGGGGD.','LLYYLLGGLGGDD','LLLLGGGGGGDDD','LLGGGGLGGDDDD','.GGGGGGDDDDD.','.GGDGDDDDDDD.','...DDDDDDD...','.....Tt......','.....Tt......']},
 pineX:{ax:8,rows:['.....RRRRRQQ.....','..RRRRRRRQQQQQP..','.RRRRQRRQQQQQPPP.','RRRQQQQQQQQPPPPPP','RQQQQQQQPPPPPPPPP','.QQQPPPPPPPPPPPP.','...PPPtPPPPtPP...','.......Tt.t......','........Tt.......','........Tt.......','........Tt.......','........Tt.......']},
 rockX:{ax:8,rows:['.....WWWW........','...WWWWWWw..WW...','..WWWWWWwwwWWWw..','.WWWWWwwwwWWWwws.','WWWWwwwwwsWWwwsss','WWwwwwwssswwwsssS','WwwwwssssSwwsssSS','.wwsssSSSSSssSSS.']},
 tower:{ax:4,rows:['....U....','...UVX...','..UVVVX..','.UVVVVVX.','UVVVVVVVX','nnnnnnmmm','AAAAAAaaa','AAzzAAaza','AAzzAAaza','AAzzAAaaa','AAAAAAaaa','nnnnnnmmm','AAAAAAaaa','AAAAAAaaa','AAAzAAaaa','AAAzAAaaa','AAAAAAaaa','AAAAAAaaa','AAAAAAaaa','AAAAAAaaa','AAAAAAaaa']},
 pineXX:{ax:10,rows:['.......RRRRRRQQ........','....RRRRRRRRQQQQQQ.....','..RRRRRQRRRQQQQQQQPP...','.RRRRQQQQRQQQQQQQPPPPP.','RRRQQQQQQQQQQQQPPPPPPPP','RQQQQQQQQQQPPPPPPPPPPPP','.QQQQPPPPPPPPPPPPPPPPP.','...PPPPtPPPPPPtPPPPP...','......PPtPPPPtPP.......','.........TtTt..........','..........Tt...........','..........Tt...........','..........Tt...........','..........Tt...........','..........Tt...........','.........TTt...........']},
 roundF:{ax:8,rows:['......LLLLLG.....','...LLYYYLLLGGG...','..LYYYYLLLGGGGD..','.LYYYLLLLGGLGGDD.','LLYYLLLGGGGGGGDDD','LLLLLLGGGLGGGDDDD','LLLGGGGGGGGGDDDDD','.LGGGLGGGGGDDDDD.','.GGGGGGGDGDDDDDD.','..GGDGDDDDDDDDD..','....DDDDDDDDD....','.......TTt.......','.......TTt.......','.......TTt.......']},
 cypX:{ax:2,rows:['..e..','.ec..','.ecc.','eccC.','eccC.','eccCC','eccCC','eccCC','eccCC','eccCC','ecCCC','ccCCC','ccCCC','.cCC.','.CCC.','..t..','..t..']},
 rockXX:{ax:13,rows:['........WWWWWW.............','......WWWWWWWWWw...........','....WWWWWWWWWWwww...WWWW...','...WWWWWWWWWWwwwww.WWWWWWw.','..WWWWWWWWWwwwwwwsWWWWWWwww','.WWWWWWWWwwwwwwwssWWWWWwwws','.WWWWWWwwwwwwwwsssWWWwwwwss','WWWWWwwwwwwwwwssssWwwwwwsss','WWWwwwwwwwwwssssssSwwwwssss','WWwwwwwwwwsssssssSSwwsssssS','WwwwwwwssssssssSSSSsssssSSS','.wwwwsssssssSSSSSS.ssssSSS.','..wsssssSSSSSSSS.....SSSS..']},
 bridgeX:{ax:12,ay:7,rows:['......BBBBBBBBBBBBB......','...BBBBBBBBBBBBBBBBBBB...','.BBBBBbbbbbbbbbbbbBBBBBB.','BBBBbbbkkkkkkkkkkkbbbBBBB','BBBbbkkk.........kkkbbBBB','BBbbkk.............kkbbBB','Bbbkk...............kkbbB','bbkk.................kkbb','bbk...................kbb']},
 ruin:{ax:4,rows:['W.W.W.W..','WwWwWwW..','W.W.W.s..','W.W.W.s.W','w.w.w.s.w','BBBBBBbbb']},
 light:{ax:1,rows:['.r.','ryr','.W.','.W.','.w.','.W.','.W.','.w.','WWs','WWs']},
 castle:{ax:6,rows:['B.B.B........','BBBBB..B.B.B.','BBbBB..BBBBB.','BBBBBBBBBbBBb','BbBBBBBBBBBBb','BBBBkBBBBBBbb','BBBkkBBBBBBbb']},
 smoke:{ax:3,rows:['....WW.','...WWWw','..WWww.','...Ww..','..WWw..','.WWw...','..Ww...','...w...','..Ww...','..w....']}};
// Houses as the reference draws them: seen from a corner, the near corner lowest, the front wall (to the left) pale
// and tall with dark openings, the side wall in shade, and a small tiled roof whose shaded face widens to the top.
// front and side: the two walls' widths in pixels; wall: its height; roof: the roof's; floors: rows of windows.
function house(front,side,wall,roof,floors,fs=4,ss=2){const W=front+side,H=roof+1+wall+Math.max(Math.floor((front-1)/fs),Math.floor(side/ss)),g=Array.from({length:H},()=>Array(W).fill('.')),base=x=>x<front?H-1-Math.floor((front-1-x)/fs):H-1-Math.floor((x-front+1)/ss);
 for(let x=0;x<W;x++){const b=base(x),lit=x<front;for(let k=0;k<wall;k++)g[b-k][x]=lit?'A':'a';g[b-wall][x]=lit?'n':'m';
  for(let k=0;k<roof;k++){if(x<k||x>W-1-k)continue;g[b-wall-1-k][x]=x<front-k?(k===roof-1||x===k?'U':k&1?'J':'V'):'X';}}
 const win=(x,f,ch)=>{if(x<0||x>=W)return;const top=base(x)-wall+2+f*4;for(let k=0;k<2;k++)if(g[top+k]&&top+k<base(x))g[top+k][x]=ch;};
 for(let f=0;f<floors;f++){for(const x of front>=15?[1,2,6,7,front-4,front-3]:front>=9?[1,2,front-4,front-3]:[1,2])win(x,f,'z');win(front+Math.floor(side/2),f,'z');}
 const mid=front>=15?10:Math.floor(front/2)-1;for(const x of [mid,mid+1])for(let k=0;k<3;k++)g[base(x)-k][x]='Z';
 return {ax:front-1,rows:g.map(r=>r.join(''))};}
// Every house comes turned four ways, so that villages need not all face the same way: as drawn (the long front to
// the left), turned towards the corner (front shorter, side longer, both walls at the same slant), and those two
// mirrored (the long wall to the right, in shade; the light stays at the upper left, so the small roof face is the bright one).
// Names: hA, hA1, hA2, hA3. HK keeps front, side, wall, roof, floors for each.
const HK={hA:[12,6,6,6,1],hB:[9,5,5,5,1],hC:[17,6,6,6,1],hD:[10,6,10,6,2],hE:[8,8,6,6,1]},SWAP={A:'a',a:'A',n:'m',m:'n',X:'U',U:'V',V:'J'},
 mirror=a=>({ax:a.rows[0].length-1-a.ax,rows:a.rows.map(r=>[...r].reverse().map(ch=>SWAP[ch]||ch).join(''))});
for(const [k,[f,sd,w,r,fl]] of Object.entries(HK)){const a=house(f,sd,w,r,fl),b=house(Math.round(f*.8),Math.round(sd*1.4),w,r,fl,3,3);ART[k]=a;ART[k+1]=b;ART[k+2]=mirror(b);ART[k+3]=mirror(a);}
// The colours, the sprites and the houses' sizes are shared with the painter of all Italy (diorama-scene-italy.mjs).
export {C,ART,HK};
// Draws them into the page's sheet from (X0, Y0): each at its own size and, beside it, twice that. Returns name ->
// [sprite, sprite twice the size], each {x, y, w, h, ax, ay} as the page wants them.
// The broadleaf trees come in three tints (as drawn, 'w' sunnier and more olive, 'd' deeper), so a wood is not one green.
const TINTS={'':{},w:{D:'#3b5a2d',G:'#5a7834',L:'#8a9c3c',Y:'#b4bc4c'},d:{D:'#203a26',G:'#2f552d',L:'#48743a',Y:'#6c963c'}},HOUSE_TINTS={'':{},q:{U:'#e58452',V:'#c95c3a',J:'#bc5234',X:'#983f30',A:'#f2dcbc',a:'#c4a596'},y:{U:'#f4a868',V:'#e88a4c',J:'#dc7c42',X:'#bd6540',A:'#f0d8a4',a:'#c8aa84'}};
export function sprites(ctx,X0,Y0){const out={};let x=X0,rowH=0;for(const [name,a] of Object.entries(ART))for(const [tint,ink] of Object.entries(/^h[A-E]\d?$|^tower$/.test(name)?HOUSE_TINTS:TINTS)){if(tint&&!/^(round|bush|h[A-E]\d?$|tower$)/.test(name))continue;const w=Math.max(...a.rows.map(r=>r.length)),h=a.rows.length,pair=[],flip=false,rows=flip?a.rows.map(r=>[...r.padEnd(w,'.')].reverse().join('')):a.rows,ax=flip?w-1-a.ax:a.ax;if(x+w*3+4>2040){x=X0;Y0+=rowH+2;rowH=0;}rowH=Math.max(rowH,h*2);
  for(const f of [1,2]){rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch==='.'||!INK[ch])continue;ctx.fillStyle=ink[ch]||INK[ch];ctx.fillRect(x+i*f,Y0+j*f,f,f);}});
   pair.push({x,y:Y0,w:w*f,h:h*f,ax:(ax+.5)*f,ay:(a.ay??h)*f});x+=w*f+2;}
  out[name+tint]=pair;}return out;}

// Any set of sprites written in the same letters (the 2x and 4x redrawings in diorama-splat-scene-art-hi.mjs) drawn
// into a sheet of width W from (X0, Y0), one pixel a letter, with the same tints: name (+ tint) -> {x, y, w, h, ax, ay}.
// There ax is in the larger sprite's own pixels and the foot is at x + ax + .5.
export function sheetOf(ctx,art,X0,Y0,W){const out={};let x=X0,rowH=0;for(const [name,a] of Object.entries(art))for(const [tint,ink] of Object.entries(/^h[A-E]\d?$|^tower$/.test(name)?HOUSE_TINTS:TINTS)){if(tint&&!/^(round|bush|h[A-E]\d?$|tower$)/.test(name))continue;const w=Math.max(...a.rows.map(r=>r.length)),h=a.rows.length;if(x+w+2>W){x=X0;Y0+=rowH+2;rowH=0;}rowH=Math.max(rowH,h);
  a.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch==='.'||!INK[ch])continue;ctx.fillStyle=ink[ch]||INK[ch];ctx.fillRect(x+i,Y0+j,1,1);}});out[name+tint]={x,y:Y0,w,h,ax:a.ax+.5,ay:a.ay??h};x+=w+2;}
 out.bottom=Y0+rowH;return out;}
export {INK};

// ---------------------------------------------------------------- the painting and the things on it
export function build(env){const {kindAt,hexAt,heightAt,rnd}=env,t0=performance.now();
 const vn=(x,y,s)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return (rnd(ix,iy,s)*(1-u)+rnd(ix+1,iy,s)*u)*(1-v)+(rnd(ix,iy+1,s)*(1-u)+rnd(ix+1,iy+1,s)*u)*v;},
  fbm=(x,y,s)=>vn(x,y,s)*.55+vn(x*2.1,y*2.1,s+3)*.3+vn(x*4.3,y*4.3,s+5)*.15;
 // Farmland is cut into parcels: each has a number (what grows there) and a hedge along its edge.
 const parcel=(i,j)=>{const gw=44,gh=26,gx=i/gw,gy=j/gh;let d1=9,d2=9,id=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ix=Math.floor(gx)+a,iy=Math.floor(gy)+b,d=Math.hypot(gx-(ix+.15+rnd(ix,iy,91)*.7),gy-(iy+.15+rnd(ix,iy,93)*.7));if(d<d1){d2=d1;d1=d;id=rnd(ix,iy,95);}else if(d<d2)d2=d;}return [id,d2-d1<.06];};
 const N=MW*MH,mat=new Uint8Array(N),aux=new Float32Array(N),land=new Uint8Array(N);
 const M={sea:0,meadow:1,light:2,scrub:3,canopy:4,dirt:5,track:6,water:7,bank:8,rock:9,sand:10,cone:11,crater:12,slope:13,field:14,pines:15,crest:16,rib:17};const tintAt=(i,j)=>{const t=vn(i/70,j/40,81)+(vn(i/23,j/13,83)-.5)*.5;return t>.62?'w':t<.4?'d':'';};
 // What is land, and the ground's height at every second pixel (for slopes).
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const [x,y]=toXY(i+.5,j+.5),k=kindAt(...hexAt(x,y));land[j*MW+i]=k<16?1:0;}
 const HW=MW/2+1,HH=MH/2+1,hg=new Float32Array(HW*HH);for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const [x,y]=toXY(i*2,j*2);hg[j*HW+i]=heightAt(x,y);}
 const hAt=(i,j)=>hg[Math.min(HH-1,Math.max(0,j>>1))*HW+Math.min(HW-1,Math.max(0,i>>1))];
 const [vx,vy]=toPx(...VES.at);
 // How high and how steep this land is, to set where woods and bare rock begin.
 const sorted=Array.from(hg).filter(v=>v>0).sort((a,b)=>a-b),HI=sorted[Math.floor(sorted.length*.62)]||.5;let sl=[];for(let j=4;j<MH-4;j+=8)for(let i=4;i<MW-4;i+=8)if(land[j*MW+i])sl.push(Math.hypot((hAt(i+2,j)-hAt(i-2,j))*PXU/4,(hAt(i,j-2)-hAt(i,j+2))*PXV/4));sl.sort((a,b)=>a-b);const STEEP=Math.max(.6,sl[Math.floor(sl.length*.93)]||1);console.log('Naples heights: high ground above '+HI.toFixed(2)+', rock steeper than '+STEEP.toFixed(2)+', highest '+sorted[sorted.length-1].toFixed(2));
 // The open country: meadow, with lighter fields and browner scrub in large soft patches; woods where the list says,
 // in small copses of their own accord, and on all high ground; bare rock where the ground is steep.
 const wood=new Float32Array(N);for(const [q,r,rad,kind] of WOODS){const [cx,cy]=P(q,r),ru=rad*PXU*1.25,rv=rad*PXV*1.25;for(let j=Math.max(0,Math.floor(cy-rv*1.5));j<Math.min(MH,cy+rv*1.5);j++)for(let i=Math.max(0,Math.floor(cx-ru*1.5));i<Math.min(MW,cx+ru*1.5);i++){
   const d=Math.hypot((i-cx)/ru,(j-cy)/rv)+(fbm(i/26,j/15,61)-.5)*1.1;if(d<1){wood[j*MW+i]=kind?2:1;}}}
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const n=j*MW+i;if(!land[n])continue;const h=hAt(i,j),gx=(hAt(i+2,j)-hAt(i-2,j))*PXU/4,gy=(hAt(i,j-2)-hAt(i,j+2))*PXV/4,steep=Math.hypot(gx,gy);
   const a=fbm(i/150,j/88,11),b=fbm(i/110+40,j/64,23),c=fbm(i/46,j/27,37);let m=M.meadow;
   if(a>.6)m=M.light;else if(b>.6)m=M.scrub;if(fbm(i/34+9,j/20,55)>.715+(rnd(i,j,57)-.5)*.05)m=M.dirt;
   if(c>.69)m=M.canopy;if(wood[n])m=wood[n]===2?M.pines:M.canopy;
   if(h>HI&&fbm(i/38,j/22,43)<.22+Math.min(.3,(h-HI)*.25))m=M.canopy;
   const dv=Math.hypot((i-vx)/PXU,(j-vy)/PXV);
   const ri=RG.inf[n];
   if(ri>.2){const nr=RG.near[n],lv=RG.level[n];if(nr>(lv===0?.84:lv===1?.89:.74)+(rnd(i,j,49)-.5)*.08)m=M.crest;else if(ri>.56+(fbm(i/16,j/9,51)-.5)*.3||nr>0)m=M.rib;}
   else if(dv>VES.base&&steep>STEEP+(fbm(i/20,j/12,47)-.5)*.5){m=M.rock;aux[n]=(-gx*.8+gy*.6)/STEEP;}
   mat[n]=m;}
 // Vesuvius: the bowl, its rim, the bare upper cone in streaks running down from the top, then wooded lower slopes
 // scored by ravines, fading into the country.
 for(let j=Math.max(0,Math.floor(vy-VES.base*PXV*1.2));j<Math.min(MH,vy+VES.base*PXV*1.2);j++)for(let i=Math.max(0,Math.floor(vx-VES.base*PXU*1.2));i<Math.min(MW,vx+VES.base*PXU*1.2);i++){const n=j*MW+i;if(!land[n])continue;if(mat[n]===M.rock)mat[n]=M.meadow;
   const du=(i-vx)/PXU,dw=(j-vy)/PXV,d=Math.hypot(du,dw),ang=Math.atan2(dw,du),wob=(vn(ang*6+9,d*2,71)-.5)*.22;
   if(d<VES.crater*.8){mat[n]=M.crater;aux[n]=d/VES.crater;}
   else if(d<VES.bare+wob*3.4+(vn(ang*19,1,75)-.5)*.5){mat[n]=M.cone;aux[n]=d;}
   else if(d<VES.wooded+wob*3+(vn(i/14,j/8,73)-.5)*.3){mat[n]=M.slope;aux[n]=d;}}
 // Rivers: a smooth line through their points, wandering a little, with a dark bank each side.
 const spline=(pts,step)=>{const out=[];for(let s=0;s<pts.length-1;s++){const p0=pts[Math.max(0,s-1)],p1=pts[s],p2=pts[s+1],p3=pts[Math.min(pts.length-1,s+2)],len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),nn=Math.max(2,Math.ceil(len/step));for(let k=0;k<nn;k++){const t=k/nn,t2=t*t,t3=t2*t;out.push([.5*(2*p1[0]+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);}}out.push(pts[pts.length-1]);return out;};
 const stamp=(x,y,rad,fn)=>{const ry=Math.max(.8,rad*.62);for(let j=Math.floor(y-ry-1);j<=y+ry+1;j++)for(let i=Math.floor(x-rad-1);i<=x+rad+1;i++){if(i<0||j<0||i>=MW||j>=MH)continue;const d=Math.hypot((i+.5-x)/rad,(j+.5-y)/ry);if(d<=1)fn(j*MW+i,d);}};
 const riverLines=[];RIVERS.forEach(([name,wide,pts],ri)=>{const line=spline(pts.map(p=>P(...p)),2);riverLines.push(line);line.forEach(([x,y],k)=>{const t=k/line.length,nx=Math.sin(k/15+ri)*9*Math.min(1,t*6),w=wide*(.5+.55*t);x+=nx;y+=Math.cos(k/11+ri*2)*7*Math.min(1,t*6);line[k]=[x,y];
   stamp(x,y,w+1.6,n=>{if(land[n]&&mat[n]!==M.water&&mat[n]!==M.cone&&mat[n]!==M.crater&&vn(n%MW/7,Math.floor(n/MW)/4,241)>.42)mat[n]=M.bank;});});
  line.forEach(([x,y],k)=>{const t=k/line.length,w=wide*(.55+.6*t);stamp(x,y,w,(n,d)=>{if(land[n]){mat[n]=M.water;aux[n]=d;}});});});
 // Each village: where its houses stand. A cluster is rows across the picture, every other row shifted half a house,
 // filled from the middle out, so roofs overlap and the cluster reads as one thing. The ground under it is bare.
 const things=[],houses=[],byName={},HOUSES=['hA','hA','hB','hB','hC','hD','hE'];
 // Which way houses face, like a flock: a slow drift across the country, so neighbours agree and far villages do
 // not; now and then one house is a step off. 0-3, the four ways a house is drawn. A village's rows lean with it.
 const turn=(x,y)=>{const t=vn(x/520,y/300,281)*2.6+vn(x/170,y/100,283)*.7;return t-Math.floor(t);},facing=(x,y,seed)=>Math.floor(turn(x,y)*4+(rnd(seed,7,285)-.5)*.8+4)%4,LEAN=[.25,.33,-.33,-.25],OR=['','1','2','3'];
 const blocked=(i,j)=>{i=Math.round(i);j=Math.round(j);if(i<3||j<3||i>=MW-3||j>=MH-3)return true;for(const [a,b] of [[0,0],[5,0],[-5,0],[0,3],[0,-3]]){const n=(j+b)*MW+i+a;if(!land[n]||mat[n]===M.water||mat[n]===M.cone||mat[n]===M.crater||mat[n]===M.rock||mat[n]===M.crest)return true;}return false;};
 VILLAGES.forEach(([name,q,r,count,size,churches=0],vi)=>{const [cx,cy]=P(q,r);byName[name]=[cx,cy];const lean=LEAN[Math.floor(turn(cx,cy)*4)]*.8;const b=size?size[1]:Math.max(9,Math.sqrt(count*185/(Math.PI*2.1))),a=size?size[0]:b*2.1,slots=[];
  for(let row=-Math.ceil(b/10);row<=Math.ceil(b/10);row++)for(let col=-Math.ceil(a/17)-1;col<=Math.ceil(a/17)+1;col++){const x=cx+(col+(row&1?.5:0))*17+(rnd(vi*31+col,row,203)-.5)*5,y0=cy+row*10+(rnd(vi*31+col,row,205)-.5)*3,e=Math.hypot((x-cx)/a,(y0-cy)/b)+(rnd(vi*31+col,row,207)-.5)*.5,y=y0+(x-cx)*lean;if(e<1.15&&!blocked(x,y))slots.push([e,x,y,col,row]);}
  slots.sort((s,t)=>s[0]-t[0]);const got=slots.slice(0,count);
  got.forEach(([e,x,y,col,row],hi)=>{const u=rnd(vi*17+hi,col,211),church=hi<churches,tint=['','','q','y'][Math.floor(rnd(vi*13+hi,row,213)*4)],o=facing(x,y,vi*977+hi),base=church?'hC':count>20&&u<.3?'hD':HOUSES[Math.floor(u*7)],kind=base+OR[o]+tint;
   houses.push({x,y,kind,base,o});if(church)houses.push({x:x+(o>1?-8:8),y:y-3,kind:'tower'+tint,base:'tower',o:0});});
  // open, trodden ground about the village
  for(let j=Math.max(0,Math.floor(cy-b*1.7));j<Math.min(MH,cy+b*1.7);j++)for(let i=Math.max(0,Math.floor(cx-a*1.5));i<Math.min(MW,cx+a*1.5);i++){const n=j*MW+i,m=mat[n];if(!land[n]||m===M.water||m===M.rock||m===M.cone||m===M.crater||m===M.slope)continue;const e=Math.hypot((i-cx)/(a*1.25),(j-cy)/(b*1.4))+(fbm(i/22,j/13,223+vi)-.5)*1.3;if(e<.5)mat[n]=M.dirt;else if(e<1&&(m===M.canopy||m===M.pines))mat[n]=M.meadow;}
  // bare ground under and about the houses
  for(const [,x,y] of got)for(let dj=-13;dj<=8;dj++)for(let di=-17;di<=17;di++){const i=Math.round(x)+di,j=Math.round(y)+dj;if(i<0||j<0||i>=MW||j>=MH)continue;const n=j*MW+i;if(!land[n]||mat[n]===M.water)continue;if(Math.hypot(di/17,(dj+2)/11)+(vn(i/5,j/3,221)-.5)*.7<1)mat[n]=M.dirt;}});
 // Farmsteads: a house or two a little way out of each village, each with its own path home.
 const farms=[];VILLAGES.forEach(([name,q,r,count],vi)=>{if(count<4)return;const [cx,cy]=byName[name];for(let f=0;f<(count>=20?6:count>=8?3:2);f++){const ang=rnd(vi,f,261)*Math.PI*2,dist=(count>=20?120:55)+rnd(vi,f,263)*70,x=cx+Math.cos(ang)*dist,y=cy+Math.sin(ang)*dist*.6;if(blocked(x,y))continue;const m=mat[Math.round(y)*MW+Math.round(x)];if(m===M.canopy||m===M.pines||m===M.slope||m===M.rib)continue;
   const two=rnd(vi,f,265)<.55,tint=['','q','y'][Math.floor(rnd(vi,f,267)*3)],o=facing(x,y,vi*991+f),got=[[x,y,['hB','hA','hE'][Math.floor(rnd(vi,f,269)*3)]]];if(two)got.push([x+15,y+15*LEAN[o],'hB']);
   for(const [hx,hy,kind] of got){houses.push({x:hx,y:hy,kind:kind+OR[o]+tint,base:kind,o});for(let dj=-11;dj<=7;dj++)for(let di=-14;di<=14;di++){const i=Math.round(hx)+di,j=Math.round(hy)+dj;if(i<0||j<0||i>=MW||j>=MH)continue;const n=j*MW+i;if(!land[n]||mat[n]===M.water)continue;if(Math.hypot(di/14,(dj+2)/9)+(vn(i/5,j/3,221)-.5)*.7<1)mat[n]=M.dirt;}}
   farms.push([[cx,cy],[x,y+4],vi*10+f]);}});
 // Tracks: from village to village and out to the farmsteads, never straight, pale on any ground but not over water
 // (a bridge goes there). Places along them are kept, for what grows at the wayside.
 const bridges=[],wayside=[];for(const [A,B,fs] of [...TRACKS,...farms]){const a=fs===undefined?byName[A]:A,b=fs===undefined?byName[B]:B;if(!a||!b)continue;const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nn=Math.ceil(len/1.2),px=-(b[1]-a[1])/len,py=(b[0]-a[0])/len,seed=fs===undefined?A.length*31+B.length*7+A.charCodeAt(1):900+fs,amp=Math.min(16,len*.11);let wet=false;
  for(let k=0;k<=nn;k++){const t=k/nn,env=Math.sin(Math.PI*t),off=((vn(t*len/38,seed,231)-.5)*2*amp+(vn(t*len/13,seed,233)-.5)*amp*.5)*env,x=a[0]+(b[0]-a[0])*t+px*off,y=a[1]+(b[1]-a[1])*t+py*off*.6,i=Math.round(x),j=Math.round(y);if(i<1||j<1||i>=MW-1||j>=MH-1)continue;const n=j*MW+i;
   if(mat[n]===M.water){if(!wet){bridges.push([x,y]);wet=true;}continue;}if(mat[n]!==M.bank)wet=false;if(k%7===0)wayside.push([x,y,px,py,seed+k]);
   for(const d of rnd(i,j,235)<.45?[0,1,MW,MW+1,-1]:[0,1,MW])if(land[n+d]&&mat[n+d]!==M.water&&mat[n+d]!==M.cone&&mat[n+d]!==M.crater&&mat[n+d]!==M.dirt){mat[n+d]=M.track;}}}
 // A beach wherever open ground meets the sea: wider in some places than others.
 for(let j=6;j<MH-6;j++)for(let i=8;i<MW-8;i++){const n=j*MW+i,m=mat[n];if(!land[n]||m===M.water||m===M.rock||m===M.cone)continue;const wd=3+vn(i/40,j/24,251)*9;let sea=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){if(!land[Math.round(j+b*wd*.62)*MW+Math.round(i+a*wd)]){sea=true;break;}}if(sea)mat[n]=M.sand;}
 // ---- the colours
 // Cast shadows go out as their own map (cast: 255 where a shadow falls), not into the colours, so the page can
 // set how dark they are apart from the light on the slopes.
 // Cast shadows, with the light where the sprites have it (upper left). Hills: from every
 // place look towards the sun; if the ground on the way stands above the sun's ray, the place is in shadow. Houses:
 // the footprint swept away from the sun, as long as the walls are high.
 const shT=new Uint8Array(HW*HH),sh=new Uint8Array(N),RISE=SHADOW.rise;
 for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const h0=hg[j*HW+i];for(let k=1;k<=SHADOW.steps;k++){const a=Math.round(i-k*3),b=Math.round(j-k*1.4);if(a<0||b<0)break;if(hg[b*HW+a]>h0+k*RISE+.04){shT[j*HW+i]=1;break;}}}
 for(const hs of houses){const tw=hs.base==='tower',[f,sd,w]=tw?[5,4,16]:HK[hs.base],mir=hs.o>1,L=tw?18:Math.round(w*1.5),lw=mir?sd:f,rw=mir?f:sd,sl=mir?.45:.27,sr=mir?.27:.45;
  for(let a=0;a<=lw;a++)for(let b=0;b<=rw;b++){const px=hs.x-a+b,py=hs.y-a*sl-b*sr;for(let t=0;t<=L;t++){const i=Math.round(px+t),j=Math.round(py+t*.36);if(i>=0&&j>=0&&i<MW&&j<MH)sh[j*MW+i]=1;}}}
 const cast=new Uint8Array(N),out=new Uint8Array(N*4),LIGHT=[1.12,1.08,1.0],pick=(pal,k)=>pal[Math.max(0,Math.min(pal.length-1,k))];
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const n=j*MW+i,m=mat[n];if(!m)continue;const r1=rnd(i,j,301),blot=vn(i/5,j/3.2,303),big=vn(i/17,j/10,305);let c,own=0,shade=0;
   if(m===M.meadow||m===M.light||m===M.scrub){const pal=m===M.meadow?C.meadow:m===M.light?C.light:C.scrub;c=pal[blot+big*.6>.95?2:blot+big*.6<.55?0:1];if(r1<.035)c=pal[3];else if(r1>.975)c=pal[4];
    {const tuft=vn(i/2.6,j/1.7,361);if(tuft>.82)c=pal[4];else if(tuft<.1)c=pal[3];}
    if(m===M.light){const [id,hedge]=parcel(i,j);if(hedge)c=C.canopy[r1<.5?2:3];else if(id<.22){const row=((i+j*2)%6+6)%6;c=row<2?C.vine[0]:C.vine[row<4?1:2];}else if(id<.4){const row=((i*2-j*3)%8+8)%8;c=C.plough[row<3?0:row<6?1:2];}else if(id<.62)c=C.field[blot>.6?2:1];else if(id<.8)c=C.light[blot>.55?2:1];}}
   else if(m===M.canopy||m===M.pines){// one crown to each small cell: lit from the upper left, dark below, darkest between crowns
    const cw=6,chh=4.2,gx=i/cw,gy=j/chh;let best=9,bx=0,by=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const ix=Math.floor(gx)+a,iy=Math.floor(gy)+b,px=(ix+.2+rnd(ix,iy,311)*.6)*cw,py=(iy+.2+rnd(ix,iy,313)*.6)*chh,d=Math.hypot((i-px)/cw,(j-py)/chh);if(d<best){best=d;bx=i-px;by=j-py;}}
    const lit=-(bx*.8+by*1.3),tn=tintAt(i,j);c=best>.62?C.canopy[0]:lit>2.2?C.canopy[4]:lit>.6?C.canopy[3]:lit>-1.2?C.canopy[2]:C.canopy[1];if(m===M.pines&&c!==C.canopy[0])c=[c[0]-10,c[1]-4,c[2]+6];else if(tn==='w')c=[c[0]+22,c[1]+14,c[2]+2];else if(tn==='d')c=[c[0]-8,c[1]-8,c[2]-2];}
   else if(m===M.dirt){c=C.dirt[r1<.05?4:blot>.66?3:blot<.3?1:2];if(vn(i/3,j/2,365)>.8)c=C.meadow[r1<.5?1:2];}
   else if(m===M.track)c=C.track[r1<.2?0:r1>.8?2:1];
   else if(m===M.water)c=C.water[aux[n]>.8?0:rnd(i>>2,j,321)>.9?3:aux[n]>.5?1:2];
   else if(m===M.bank)c=C.canopy[r1<.3?1:r1>.75?3:2];
   else if(m===M.rock){const f=aux[n]+(vn(i/3,j/14,307)-.5)*1.1+(big-.5)*.5;let k=f>1.5?4:f>.6?3:f>-.2?2:f>-.9?1:0;if((j+Math.floor(vn(i/26,j/60,371)*9))%8===0)k=Math.max(0,k-1);c=C.rock[k];const ledge=vn(i/13,j/2.6,309);if(ledge>.68)c=(ledge>.76?C.canopy:C.scrub)[r1<.5?2:3];}
   else if(m===M.sand)c=C.sand[blot>.6?2:blot<.3?0:1];
   else if(m===M.crater){const d=aux[n],far=(j-vy)<0,du=(i-vx)/PXU;c=d<.3?C.crater[0]:far?C.crater[d>.6?2:1]:C.crater[d>.62?1:0];if(far&&du>0&&d>.45)c=C.rim[0];own=1;}
   else if(m===M.cone){const du=(i-vx)/PXU,dw=(j-vy)/PXV,ang=Math.atan2(dw,du),d=aux[n],st=vn(ang*9.5+3,d*.5,331)*.65+vn(ang*23,d*1.2,333)*.35,sun=Math.cos(ang+2.31),f=st+sun*.13-(d-.5)*.1;
    c=d<VES.crater*1.22?C.rim[sun>.3?2:sun>-.5?1:0]:C.cone[f>.7?5:f>.6?4:f>.5?3:f>.4?2:f>.3?1:0];own=1;shade=d<VES.crater*1.2?0:sun+(st-.5)*.9<-.5?1:0;}
   else if(m===M.slope){const du=(i-vx)/PXU,dw=(j-vy)/PXV,ang=Math.atan2(dw,du),d=aux[n],st=vn(ang*17+1,d*.6,341)*.65+vn(ang*41,d*1.3,343)*.35,sun=Math.cos(ang+2.31),f=st+sun*.12+(r1-.5)*.08,up=(VES.bare+.45-d)/.45,steepness=Math.max(0,Math.min(1,(VES.wooded-d)/(VES.wooded-VES.bare)));
    const rowN=Math.floor(ang*46/Math.PI+vn(d*3,ang*5,345)*1.2),g=(rowN&1?1:2)+(f>.62?1:f<.36?-1:0)+(sun>.4?1:0);
    c=C.slope[Math.max(0,Math.min(4,g))];if(up>0&&st>.62-up*.3)c=C.cone[st>.7?3:2];own=1;const sv=(sun+(st-.5)*.6)*steepness;shade=sv<-.62?1:0;}
   else if(m===M.crest){const l=RG.lit[n],k=(l?3:1)+(blot>.6?1:blot<.3?-1:0);c=C.ridge[Math.max(0,Math.min(4,k))];if(r1<.06)c=C.dirt[2];own=1;}
   else if(m===M.rib){// rows of green down the fall of the slope; grey fingers of rock run down from the crest; tan earth in the gullies
    const l=RG.lit[n],nr=RG.near[n],al=RG.along[n],row=Math.floor(al*PXU/3+vn(al*4,nr*3,381)*1.5)&1,finger=vn(al*17,nr*.9,383)*.75+vn(al*41,nr*1.6,387)*.25;
    c=C.slope[Math.max(0,Math.min(4,(l?2:0)+row+(blot>.72?1:0)))];if(nr>.42&&finger>.98-nr*.42)c=C.ridge[l?(nr>.7?3:2):(nr>.7?1:0)];else if(nr<.1&&RG.inf[n]>.45&&vn(i/9,j/5,385)>.74)c=C.dirt[r1<.5?1:2];else if(RG.inf[n]<.34&&r1<.5)c=C.meadow[r1<.25?1:2];own=1;}
   else c=C.meadow[1];
   // the painting fades into the page's own ground near its edge
   // Ground with its own painted light (alpha 254 tells the page not to light it again): in shade it goes darker and bluer.
   if(shade)c=shade===2?[c[0]*.52,c[1]*.5,c[2]*.66]:[c[0]*.72,c[1]*.7,c[2]*.82];
   if((sh[n]||shT[(j>>1)*HW+(i>>1)])&&m!==M.water&&!shade)cast[n]=shT[(j>>1)*HW+(i>>1)]?255:254;
   const edge=Math.min(i,j,MW-1-i,MH-1-j),al=Math.max(0,Math.min(1,(edge-8)/70+(rnd(i>>1,j>>1,351)-.5)*.5));
   out[n*4]=Math.min(255,Math.max(0,c[0]/LIGHT[0]));out[n*4+1]=Math.min(255,Math.max(0,c[1]/LIGHT[1]));out[n*4+2]=Math.min(255,Math.max(0,c[2]/LIGHT[2]));out[n*4+3]=own?254:al>=1?255:Math.min(253,Math.round(al*255));}
 // ---- the things, each at a place of the lattice
 const add=(name,i,j,extra)=>{const [x,y]=toXY(i,j);things.push(Object.assign({name,x,y,rank:rnd(Math.round(i),Math.round(j),499)},extra||{}));
  // a tree's or bush's shadow goes into the same map as the hills' and houses'
  if(/^(round|pine|cyp|olive|bush)/.test(name)){const a=ART[name]||ART[name.slice(0,-1)],wd=a?a.rows[0].length:6;stamp(i+wd*.42,j+wd*.1,wd*.5,n=>{const m=mat[n];if(land[n]&&!cast[n]&&m!==M.water&&m!==M.canopy&&m!==M.pines)cast[n]=254;});}},near=new Uint8Array(N);
 for(const hs of houses){add(hs.kind,hs.x,hs.y,{house:1});stamp(hs.x,hs.y-3,13,n=>{near[n]=1;});}
 // Woods: a tree to every small cell of canopy, so the crowns close up; pines in the pine woods; taller trees inside.
 for(let j=3;j<MH-3;j+=4)for(let i0=3;i0<MW-3;i0+=6){const i=i0+((j>>2)&1?3:0)+Math.round((rnd(i0,j,401)-.5)*4),jj=j+Math.round((rnd(i0,j,403)-.5)*2);if(i<1||i>=MW-1)continue;const n=jj*MW+i,m=mat[n],u=rnd(i0,j,405);if(near[n])continue;
   if(m===M.canopy){if(u<.62)add((u<.09?'roundF':u<.2?'roundE':u<.32?'roundD':u<.44?'roundA':u<.54?'roundB':'roundC')+(rnd(i0,j,407)<.25?['','w','d'][Math.floor(rnd(i0,j,409)*3)]:tintAt(i,jj)),i,jj);}
   else if(m===M.pines){if(u<.5)add(u<.1?'pineXX':u<.24?'pineX':u<.38?'pineL':'pineS',i,jj);}
   else if(m===M.slope){if(u<.16*Math.min(1,(aux[n]-VES.bare-.5)/.6))add((u<.1?'roundA':u<.2?'roundB':'roundC')+tintAt(i,jj),i,jj);}}
 // Open country: now and then an olive, a round tree, a bush, a pine or a cypress; in the lighter fields the olives
 // stand in rows; a stack of hay here and there.
 for(let j=4;j<MH-4;j+=9)for(let i0=4;i0<MW-4;i0+=13){const i=i0+Math.round((rnd(i0,j,411)-.5)*9),jj=j+Math.round((rnd(i0,j,413)-.5)*6),n=jj*MW+i,m=mat[n],u=rnd(i0,j,415);if(near[n])continue;
   if(m===M.meadow||m===M.scrub){const t2=tintAt(i,jj);if(u<.2)add(u<.07?'roundC'+t2:u<.13?'bush'+t2:u<.19?'bush2'+t2:'olive2',i,jj);}
   else if(m===M.rib){if(u<.1)add(u<.06?'bush'+tintAt(i,jj):'bush2',i,jj);}
   else if(m===M.dirt){if(u<.08)add(u<.03?'bush2':u<.05?'olive2':u<.065?'rockS':'pineS',i,jj);}
   else if(m===M.light){const [id,hedge]=parcel(i0,j);if(hedge){if(u<.5)add(u<.2?'bush':u<.35?'roundC':'cypS',i0,j);}else if(id>=.8)add(u<.5?'olive':'olive2',i0,j);else if(id>=.4&&id<.62&&u<.1)add('stack',i,jj);}}
 // Plants in the open are not scattered one by one. They come as groups, each of one sort: a spinney (a big tree with
 // smaller ones and bushes close about it), a stand of umbrella pines, a file of cypresses, a thicket of bushes, a
 // small olive grove in rows.
 const open=(i,j)=>{i=Math.round(i);j=Math.round(j);if(i<4||j<4||i>=MW-4||j>=MH-4)return false;const n=j*MW+i,m=mat[n];return !near[n]&&(m===M.meadow||m===M.scrub||m===M.dirt);};
 for(let j0=10;j0<MH-10;j0+=34)for(let i0=10;i0<MW-10;i0+=56){const u=rnd(i0,j0,451);if(u>.8)continue;const cx=i0+rnd(i0,j0,453)*50,cy=j0+rnd(i0,j0,455)*30;if(!open(cx,cy))continue;const kind=rnd(i0,j0,457),t2=tintAt(cx,cy),put=(name,x,y)=>{if(open(x,y))add(name,x,y);};
   if(kind<.34){put((rnd(i0,j0,459)<.5?'roundF':'roundE')+t2,cx,cy);const k=4+Math.floor(rnd(i0,j0,461)*6);for(let t=0;t<k;t++){const a=t/k*Math.PI*2+rnd(i0+t,j0,463),d=7+rnd(i0,j0+t,465)*9;put((d<10?(t&1?'roundD':'roundA'):t%3?'bush':'roundC')+t2,cx+Math.cos(a)*d*1.3,cy+Math.sin(a)*d*.7+3);}}
   else if(kind<.52){const k=2+Math.floor(rnd(i0,j0,461)*3);for(let t=0;t<k;t++)put(t&1?'pineX':'pineXX',cx+t*13-(k-1)*6.5+(rnd(i0+t,j0,463)-.5)*5,cy+(rnd(i0,j0+t,465)-.5)*9);for(let t=0;t<3;t++)put('bush2'+t2,cx+(rnd(i0+t,j0,467)-.5)*36,cy+5+rnd(i0,j0+t,469)*4);}
   else if(kind<.66){const k=3+Math.floor(rnd(i0,j0,461)*3),sl=(rnd(i0,j0,471)-.5)*.5;for(let t=0;t<k;t++)put(t===1||rnd(i0+t,j0,473)<.6?'cypX':'cypL',cx+t*6,cy+t*6*sl);}
   else if(kind<.86){const k=7+Math.floor(rnd(i0,j0,461)*8);for(let t=0;t<k;t++){const a=rnd(i0+t,j0,463)*Math.PI*2,d=Math.sqrt(rnd(i0,j0+t,465))*13;put((t%4===0?'roundC':t&1?'bush':'bush2')+t2,cx+Math.cos(a)*d*1.5,cy+Math.sin(a)*d*.75);}}
   else{for(let r=0;r<2+Math.floor(rnd(i0,j0,461)*2);r++)for(let t=0;t<4;t++)put((r+t)&1?'olive':'olive2',cx+t*9+r*3,cy+r*7);}}
 // At the wayside: bushes and small trees close along the tracks, now and then a pine or a pair of cypresses.
 for(const [x,y,px,py,seed] of wayside){const u=rnd(seed,3,481),side=rnd(seed,5,483)<.5?1:-1,d=5+rnd(seed,7,485)*5,wx=x+px*d*side,wy=y+py*d*side*.6;if(u>.62||!open(wx,wy))continue;const t2=tintAt(wx,wy);
   if(u<.05){add('cypX',wx,wy);add('cypX',wx+6,wy+1);}else if(u<.1)add(u<.075?'pineXX':'pineX',wx,wy);else add((u<.3?'bush':u<.45?'roundC':u<.55?'bush2':'roundB')+t2,wx,wy);}
 // Round every village: a cypress or two against the houses, an umbrella pine or two at the edge.
 VILLAGES.forEach(([name,q,r,count,size],vi)=>{const [cx,cy]=byName[name],b=size?size[1]:Math.max(9,Math.sqrt(count*185/(Math.PI*2.1))),a=size?size[0]:b*2.1,k=Math.max(3,Math.round(count*.7));
  for(let t=0;t<k;t++){const ang=rnd(vi,t,421)*Math.PI*2,rr=.75+rnd(vi,t,423)*.6,x=cx+Math.cos(ang)*a*rr,y=cy+Math.sin(ang)*b*rr,u=rnd(vi,t,425),n=Math.round(y)*MW+Math.round(x);if(x<4||y<4||x>MW-4||y>MH-4||!land[n]||mat[n]===M.water||mat[n]===M.cone||mat[n]===M.crater)continue;if(u<.4){add('cypX',x,y);add('cypX',x+6,y+1);if(u<.2)add('cypL',x-5,y+2);}else add(u<.62?'pineXX':u<.76?'pineX':u<.9?'roundF':'roundE',x,y);}});
 // The groups of big pale boulders and the bridges are switched off: the author read the boulders as clouds and
 // did not like the bridges (nor the reference's); bridges are to come back later, drawn better.
 if(SHOW.boulders)for(const [q,r,count] of ROCKS){const [cx,cy]=P(q,r);for(let t=0;t<count;t++){const x=cx+(rnd(t,count,431)-.5)*46,y=cy+(rnd(t,count,433)-.5)*22,n=Math.round(y)*MW+Math.round(x);if(land[n]&&mat[n]!==M.water)add(t===0?'rockXX':t===1?'rockX':t<3?'rockL':'rockM',x,y);}}
 for(let j=2;j<MH-2;j+=7)for(let i=2;i<MW-2;i+=11){const n=j*MW+i;if(mat[n]===M.rock&&rnd(i,j,441)<.07)add(rnd(i,j,443)<.4?'rockM':'rockS',i,j);}
 if(SHOW.bridges)for(const [x,y] of bridges)add('bridgeX',x,y,{flat:1});
 for(const [what,q,r] of LANDMARKS){const [i,j]=P(q,r);add(what,i,j,what==='smoke'?{afloat:1,lift:1}:{mark:1});}
 BOATS.forEach(([q,r],k)=>{const [i,j]=P(q,r);if(!land[Math.round(j)*MW+Math.round(i)])add(k%3===1?'boat2':'boat',i,j,{afloat:1});});
 return {w:MW,h:MH,pixels:out,cast,things,ms:Math.round(performance.now()-t0),origin:[OX,OY]};}
