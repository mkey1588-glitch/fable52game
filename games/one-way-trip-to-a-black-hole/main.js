let language='zh';
try{language=localStorage.getItem('zondark-language')==='en'?'en':'zh'}catch{}
// Preserve links shared before services and about became separate pages.
const legacyQuery=new URLSearchParams(location.search);
if(location.pathname==='/'){
 if(legacyQuery.get('about')==='1')location.replace('/about/');
 else if(legacyQuery.get('services')==='1')location.replace('/services/');
}
function setLanguage(lang){
 language=lang;
 document.documentElement.lang=lang==='en'?'en':'zh-CN';
 document.querySelectorAll('[data-zh]').forEach(el=>el.innerHTML=el.dataset[lang]);
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
 document.querySelector('.nav-pill').setAttribute('aria-label',lang==='en'?'Main navigation':'主导航');
 document.querySelector('.related-services')?.setAttribute('aria-label',lang==='en'?'Other services':'其他服务');
 document.title=document.body.dataset[lang==='en'?'titleEn':'titleZh'];
 document.querySelectorAll('[data-ph-zh]').forEach(el=>el.placeholder=el.dataset[lang==='en'?'phEn':'phZh']);
 const profile=document.querySelector('.profile-image');
 if(profile)profile.alt=lang==='en'?'Zondark’s avatar':'Zondark 的头像';
 try{localStorage.setItem('zondark-language',lang)}catch{}
}
setLanguage(language);
document.querySelectorAll('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>setLanguage(btn.dataset.lang)));
document.querySelector('#year').textContent=new Date().getFullYear();

// ---- Effects ----
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
// One animation loop for everything; sv is the smoothed scroll velocity in px/frame.
// With reduced motion there is no loop: the same ticks run once per scroll event instead.
const ticks=[];let sv=0,lastY=scrollY,warp=0,quality=1,tickNo=0,lastT=0,slow=0;
function frame(t){
 if(!calm)requestAnimationFrame(frame);
 // On screens faster than 100 Hz everything still runs about 60 times a second.
 const dt=t-lastT;if(t&&dt<10)return;
 lastT=t;tickNo++;
 // If frames keep running late, the heavy canvases drop resolution, one step at a time, and never climb back.
 if(dt>0&&dt<100){slow=dt>22?slow+2:Math.max(0,slow-1);if(slow>30&&quality>.5){quality=Math.max(.5,quality*.8);slow=0}}
 sv+=(clamp(scrollY-lastY,-60,60)-sv)*.15;lastY=scrollY;ticks.forEach(f=>f(t));
}

const header=document.querySelector('.header');
ticks.push(()=>header.classList.toggle('scrolled',scrollY>60));

// WebGL helpers shared by the scene and the planet renderer.
const SPACE='/assets/space/';
function program(gl,frag){
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);gl.useProgram(prog);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 return name=>gl.getUniformLocation(prog,name);
}
// Equirectangular map: wraps around in longitude, clamps at the poles. Resolves once the image is on the GPU.
function texture(gl,file,done){
 const tex=gl.createTexture(),img=new Image();
 img.onload=()=>{
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  tex.ready=true;done?.();
 };
 img.src=SPACE+file;return tex;
}
const NOISE=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*noise(p);p*=2.02;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}`;


// Copy email, with a toast.
let toastTimer;
document.querySelectorAll('.copy-email').forEach(btn=>btn.addEventListener('click',async()=>{
 const toast=document.querySelector('#toast');
 try{await navigator.clipboard.writeText('hi@zondark.com');toast.textContent=language==='en'?'Email copied':'邮箱已复制'}catch{toast.textContent=language==='en'?'Please copy: hi@zondark.com':'请复制：hi@zondark.com'}
 toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2300);
}));

// Starfield behind every page. Stars stream outward from the centre as if flying through them, stretch
// into radial warp lines at scroll speed. When the black hole is on screen they fall toward it, faster
// the closer they get, swept around it as they go, and their images are bent around it
// (point-lens mapping: a star at distance r from the hole is seen at (r + sqrt(r² + 4θ²)) / 2).
const sky=document.createElement('canvas');sky.className='stars';sky.setAttribute('aria-hidden','true');document.body.prepend(sky);
const lens={x:0,y:0,r:0,pull:0};
// The pointer has gravity too: starlight bends into a ring around it, stars drift toward it, and holding
// the button down makes it heavier.
const mouse={x:0,y:0,live:false,down:false,on:0,hold:0};
if(fine&&!calm){
 addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.live=true},{passive:true});
 addEventListener('pointerdown',()=>mouse.down=true,{passive:true});
 for(const type of['pointerup','pointercancel','blur'])addEventListener(type,()=>mouse.down=false);
 document.documentElement.addEventListener('pointerleave',()=>mouse.live=false);
}
{
 const ctx=sky.getContext('2d');let stars=[],w=0,h=0,shoot=null;
 const spawn=s=>{s.x=Math.random()*w;s.y=Math.random()*h;s.z=.15+Math.random()**2*.85;s.tw=Math.random()*6.3;s.a=0;return s};
 function size(){
  const dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;sky.width=w*dpr;sky.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  stars=Array.from({length:Math.min(520,Math.round(w*h/2800))},()=>{const s=spawn({});s.a=1;return s});
 }
 size();
 addEventListener('resize',()=>{if(innerWidth!==w)size()});
 ticks.push(t=>{
  const cx=w/2,cy=h/2,R=Math.hypot(w,h)/2,pull=lens.r>0&&!calm?lens.pull:0,speed=(calm?0:.05+sv*.55+warp*30)*(1-pull);
  mouse.on+=((mouse.live?1:0)-mouse.on)*.08;mouse.hold+=((mouse.down?1:0)-mouse.hold)*.1;
  const mr=mouse.on*(34+70*mouse.hold);
  ctx.clearRect(0,0,w,h);ctx.fillStyle=ctx.strokeStyle='#fff';ctx.lineCap='round';
  for(const s of stars){
   const dx=s.x-cx,dy=s.y-cy,d=Math.hypot(dx,dy)||1,v=speed*s.z*(d/R*1.3+.12);
   let vx=dx/d*v,vy=dy/d*v,dim=1;
   if(pull>0){
    const gx=lens.x-s.x,gy=lens.y-s.y,gr=Math.hypot(gx,gy)||1,fall=pull*s.z*(.9+6*lens.r/gr)*(1+Math.abs(sv)*.35);
    vx+=(gx-gy*.45)/gr*fall;vy+=(gy+gx*.45)/gr*fall;dim=clamp(gr/(lens.r*1.2));
    // Swallowed: the star starts again far out.
    if(gr<lens.r*.5){const a=Math.random()*6.2832,far=R*(.75+.5*Math.random());s.x=lens.x+Math.cos(a)*far;s.y=lens.y+Math.sin(a)*far;s.a=0;continue}
   }
   s.x+=vx;s.y+=vy;s.a=Math.min(1,s.a+.03);
   if(s.x<-20||s.x>w+20||s.y<-20||s.y>h+20||(!pull&&d<6))spawn(s);
   let x=s.x,y=s.y,gain=1;
   if(lens.r>0){
    const lx=x-lens.x,ly=y-lens.y,r=Math.hypot(lx,ly)||1,bent=(r+Math.sqrt(r*r+4*lens.r*lens.r))/2;
    x=lens.x+lx/r*bent;y=lens.y+ly/r*bent;gain=Math.min(2.6,bent/r);
   }
   if(mr>1){
    const lx=x-mouse.x,ly=y-mouse.y,r=Math.hypot(lx,ly)||1;
    if(r<mr*7){
     const bent=(r+Math.sqrt(r*r+4*mr*mr))/2,drift=(.2+2.4*mouse.hold)*mr/(r+mr);
     x=mouse.x+lx/r*bent;y=mouse.y+ly/r*bent;gain=Math.min(2.6,gain*bent/r);
     s.x-=(lx+ly*.5)/r*drift;s.y-=(ly-lx*.5)/r*drift;
     if(r<4)spawn(s);
    }
   }
   const alpha=ctx.globalAlpha=Math.min(1,(.25+.75*s.z)*(.72+.28*Math.sin(t*.002+s.tw))*s.a*gain*dim);
   const sp=Math.hypot(vx,vy)||1,len=Math.min(170,sp*(3.2+2.6*pull));
   if(len>2.5){
    const ex=x-vx/sp*len,ey=y-vy/sp*len;
    ctx.lineWidth=s.z*1.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
    // At speed the streaks split into colour fringes, the way a fast lens smears light.
    if(len>16){
     const ox=-vy/sp*1.6,oy=vx/sp*1.6;ctx.globalAlpha=alpha*.55;
     ctx.strokeStyle='#ff3b6b';ctx.beginPath();ctx.moveTo(x+ox,y+oy);ctx.lineTo(ex+ox,ey+oy);ctx.stroke();
     ctx.strokeStyle='#22d3ee';ctx.beginPath();ctx.moveTo(x-ox,y-oy);ctx.lineTo(ex-ox,ey-oy);ctx.stroke();
     ctx.strokeStyle='#fff';
    }
   }
   else{const q=s.z*1.8*Math.sqrt(gain);ctx.fillRect(x,y,q,q)}
  }
  if(!calm&&!shoot&&Math.random()<.004)shoot={x:Math.random()*w,y:Math.random()*h*.5,life:1};
  if(shoot){
   const g=ctx.createLinearGradient(shoot.x,shoot.y,shoot.x-120,shoot.y-60);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');
   ctx.globalAlpha=shoot.life;ctx.strokeStyle=g;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(shoot.x,shoot.y);ctx.lineTo(shoot.x-120,shoot.y-60);ctx.stroke();
   shoot.x+=14;shoot.y+=7;shoot.life-=.03;if(shoot.life<=0)shoot=null;
  }
  ctx.globalAlpha=1;
 });
}

const stations=document.querySelector('.stations');
if(stations){
 // ---- Homepage journey: Earth -> horizon -> deep space -> black hole ----
 const track=stations.querySelector('.stations-track'),cards=[...track.children];
 const intro=document.querySelector('.intro'),contact=document.querySelector('#contact'),finale=contact.querySelector('.finale');
 // Layout is measured once (and again on resize / language change), never inside the animation loop.
 let M={};
 function measure(){
  const vh=innerHeight;
  M={vh,vw:innerWidth,top:stations.offsetTop,range:stations.offsetHeight-vh,focus:innerWidth*(innerWidth>600?.28:.5),rest:innerWidth>600?.46:.2,craft:clamp(innerWidth/innerHeight*1.15,.5,1),
   centers:cards.map(c=>c.offsetLeft+c.offsetWidth/2),introTop:intro.offsetTop,cTop:contact.offsetTop,cH:contact.offsetHeight,end:document.documentElement.scrollHeight-vh};
 }
 // E: leaving Earth (0 on the pad, 1 when the services begin). S: progress through the pinned services.
 // H: the black-hole finale, from the moment its section enters to the end of the page.
 // All three ease toward the scroll position, so wheel steps turn into continuous motion.
 let E=0,S=0,H=0,thrust=0,first=true,snap=null;
 ticks.push(()=>{
  const y=scrollY,k=calm||first?1:.18;first=false;
  // Easing lands exactly on its target, so the scene can tell when the Earth or the hole is out of the picture.
  const to=(v,goal)=>Math.abs(goal-v)<1e-4?goal:v+(goal-v)*k;
  E=to(E,clamp(y/M.top));S=to(S,clamp((y-M.top)/M.range));H=to(H,clamp((y-(M.cTop-M.vh))/M.cH));
  thrust+=(clamp(Math.abs(sv)/5)-thrust)*.15;
 });

 // Scene: the real Earth (day, night-lights and cloud maps on a sphere, lit from behind the limb, with
 // layered atmosphere and a sunrise), then the black hole. One fragment shader behind the page.
 const scene=document.createElement('canvas');scene.className='scene';scene.setAttribute('aria-hidden','true');sky.after(scene);
 const gl=scene.getContext('webgl',{premultipliedAlpha:true,antialias:false});
 if(gl){
  const U=program(gl,`precision highp float;uniform vec2 R;uniform float T,E,H,TX,A;uniform vec2 M;uniform sampler2D D,N,C;
${NOISE}
float disk(vec2 q){
 float r=length(q),band=smoothstep(1.5,2.,r)*smoothstep(5.4,2.4,r);
 if(band<=0.)return 0.;
 float w=1.8/pow(max(r,1.),1.5),t1=fract(T/9.),t2=fract(T/9.+.5),k=1.-abs(1.-2.*t1);
 float n=fbm(rot(t1*9.*w)*q*1.5)*k+fbm(rot(t2*9.*w)*q*1.5+17.)*(1.-k);
 return band*(.2+2.4*n*n)*(.55+.9*fbm(vec2(r*5.,3.7)));
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 col=vec3(0.);float a=0.;
 if(E<1.){
  float rad=1.3*pow(.09,E),k=smoothstep(1.,.88,E),thick=.3+.7*rad/1.3;
  vec2 c=vec2(.1*E,-.26+.12*E-1.3*E*E*E*E-rad),q=(uv-c)/rad,sd=normalize(vec2(-.17*clamp(R.x/R.y,.4,1.8),1.));
  float d=length(q),sun=max(dot(q/max(d,1e-4),sd),0.);
  if(d<1.){
   float z=sqrt(1.-d*d);vec3 n=vec3(q,z);
   float nl=dot(n,normalize(vec3(sd.x*.5,.45,-.9))),lit=smoothstep(-.08,.3,nl);
   // View is tilted 28 degrees so the cap facing the camera sits over East Asia.
   vec3 m=vec3(n.x,n.y*.883-n.z*.469,n.y*.469+n.z*.883);
   vec2 tu=vec2((atan(m.x,m.z)+1.92+T*.004)/6.2832+.5,asin(clamp(m.y,-1.,1.))/3.1416+.5);
   vec3 day=texture2D(D,tu).rgb,ngt=texture2D(N,tu).rgb;
   float cl=clamp(texture2D(C,tu+vec2(T*.0006,0.)).r*(.7+.6*fbm(tu*vec2(700.,350.))),0.,1.);
   vec3 dayc=mix(day,vec3(1.),cl*.85)*lit*mix(vec3(1.,.48,.22),vec3(1.),smoothstep(0.,.4,nl));
   vec3 nightc=pow(ngt,vec3(1.4))*2.4*(1.-cl*.8)*(1.-lit)+vec3(.006,.01,.02)*(1.+cl*2.5);
   col=(dayc+nightc)*TX+vec3(.25,.5,1.)*pow(1.-z,3.)*(.1+1.3*smoothstep(-.3,.4,nl));
   a=1.;
  }else{
   float hgt=(d-1.)*rad/thick,sw=pow(sun,2.);
   col=vec3(1.,.95,.9)*exp(-hgt/.005)*sw*sw*1.3+vec3(.25,.55,1.)*exp(-hgt/.02)*(.2+.95*sw)+vec3(.22,.16,.65)*exp(-hgt/.07)*.4*sw;
  }
  vec2 f=uv-(c+sd*rad);float fl=length(f);
  float flare=.0009/(fl*fl+.0004)+.012/(fl+.09)+.03*exp(-abs(f.y)*150.)*exp(-abs(f.x)*2.6)+pow(abs(cos(atan(f.y,f.x)*3.+.3)),60.)*.006/(fl+.03);
  col+=vec3(1.,.87,.7)*flare*A*A*(.75+.5*smoothstep(0.,.3,E))*(d<1.?.25*smoothstep(.9,1.,d):1.);
  col*=k*(.2+.8*A);a*=k;
 }
 if(H>0.){
  float rs=.13*clamp(R.x/R.y,.5,1.)*mix(.08,1.,H*H);
  vec2 p=rot(.22+M.x*.2)*((uv-vec2(0.,.16))/rs);
  float r=length(p),dk=disk(vec2(p.x,p.y/(.2+M.y*.08)));
  float vis=p.y<0.?1.:smoothstep(1.,1.25,r);
  float th=atan(p.y,p.x),tk=mix(.26,1.25,smoothstep(-.7,.7,sin(th))),rho=1.6+(r-1.04)/tk*3.6;
  float halo=disk(vec2(rho*cos(th),rho*sin(th)))*smoothstep(1.02,1.1,r)*1.25;
  float I=(dk*vis*1.5+halo+exp(-pow((r-1.035)*42.,2.))*1.2)*mix(1.6,.5,smoothstep(-4.,4.,p.x));
  I+=.07*exp(-max(r-1.,0.)*.7)*smoothstep(.95,1.1,r);
  float on=smoothstep(0.,.25,H),hm=smoothstep(1.03,.97,r)*on;
  col=col*(1.-hm)+mix(vec3(1.,.42,.12),vec3(1.,.93,.82),clamp(I*.8,0.,1.))*mix(vec3(.9,.97,1.12),vec3(1.12,.82,.62),smoothstep(-4.,4.,p.x))*I*on;a=max(a,hm);
 }
 col=min(col,vec3(1.));
 gl_FragColor=vec4(col,clamp(max(a,max(col.r,max(col.g,col.b))),0.,1.));
}`);
  const maps=['earth-day.jpg','earth-night.jpg','earth-clouds.jpg'].map(f=>texture(gl,f));
  ['D','N','C'].forEach((n,i)=>gl.uniform1i(U(n),i));
  const uR=U('R'),uT=U('T'),uE=U('E'),uH=U('H'),uM=U('M'),uTX=U('TX'),uA=U('A');
  let w=0,h=0,q=0,deep=false,mx=0,my=0,tx=0,ty=0,blank=false,born=0;
  if(fine)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=.5-e.clientY/innerHeight},{passive:true});
  ticks.push(t=>{
   if(innerWidth!==w||innerHeight!==h||quality!==q||E>=1!==deep){w=innerWidth;h=innerHeight;q=quality;deep=E>=1;const dpr=Math.min(devicePixelRatio||1,deep?1:1.25)*q;scene.width=w*dpr;scene.height=h*dpr;gl.viewport(0,0,scene.width,scene.height);blank=false}
   if(E>=1&&H<=0){if(!blank){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);blank=true}return}
   if(tickNo&1&&H<=0&&Math.abs(sv)<.05&&!snap&&born&&t-born>3200&&!blank)return;
   blank=false;mx+=(tx-mx)*.05;my+=(ty-my)*.05;
   maps.forEach((m,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,m)});
   gl.uniform2f(uR,scene.width,scene.height);gl.uniform1f(uT,t/1000+20);gl.uniform1f(uE,E);gl.uniform1f(uH,H);gl.uniform2f(uM,mx,my);gl.uniform1f(uTX,maps.every(m=>m.ready)?1:0);
   if(!born&&maps.every(m=>m.ready))born=t;gl.uniform1f(uA,calm?1:born?smooth(0,2800,t-born):0);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(snap){const take=snap;snap=null;take()}
  });
 }

 // The vehicle: far away it is drawn as light, the way a launch looks from orbit: a white-hot engine point with a flare,
 // trailing a luminous exhaust that falls back toward Earth. At the end it spirals around the hole and in.
 const fx=document.createElement('canvas');fx.className='fx';fx.setAttribute('aria-hidden','true');scene.after(fx);
 const fctx=fx.getContext('2d'),trail=[],craft=Object.fromEntries(['stack','climb','orbiter','tank','srb'].map(n=>{const i=new Image();i.src=SPACE+'sts-'+n+'.webp';return[n,i]}));let fw=0,fh=0,heading=0,px=0,py=0;
 ticks.push(t=>{
  const{vw,vh}=M;
  if(vw!==fw||vh!==fh){fw=vw;fh=vh;const dpr=Math.min(devicePixelRatio||1,1.5);fx.width=vw*dpr;fx.height=vh*dpr;fctx.setTransform(dpr,0,0,dpr,0,0)}
  const lift=smooth(0,.3,E),k=smooth(.08,.62,H),xh=.18*vw/vh;
  const x0=vw*(.68+.21*smooth(.05,.36,E)),pad=vh*(.76+1.3-Math.sqrt(1.69-xh*xh)),y0=pad+(vh*M.rest-pad)*lift+Math.sin(t/700)*6*lift;
  // Hole geometry, shared with the starfield lens.
  const hx=vw*.5,hy=vh*.34,rs=.13*clamp(vw/vh,.5,1)*vh*(.08+.92*H*H);
  lens.x=hx;lens.y=hy;lens.r=H>0?rs*1.9*smooth(0,.25,H):0;lens.pull=smooth(0,.3,H);
  // Inspiral: an ellipse in the disk plane whose radius collapses while the angle runs away.
  const far=Math.hypot(x0-hx,y0-hy),rho=far*(1-k)**1.3,phi=-.4+k*k*15,ex=rho*Math.cos(phi),ey=rho*Math.sin(phi)*.42;
  const sx=hx+ex*.976+ey*.218,sy=hy-ex*.218+ey*.976,b=smooth(0,.2,k);
  const x=x0+(sx-x0)*b,y=y0+(sy-y0)*b,seen=k?smooth(rs*.7,rs*1.8,Math.hypot(x-hx,y-hy)):1;
  // One vehicle the whole way: a Space Shuttle rendered from NASA's models. The boosters burn out and
  // fall away, then the external tank, and the orbiter flies on alone. (x, y) is the orbiter's centre;
  // distances below are in inches, as in the models. Scrolling back up runs it in reverse.
  const sepB=smooth(.34,.5,E),sepT=smooth(.6,.76,E),cruise=smooth(.86,.95,E);
  const vx=x-px,vy=y-py,aim=k<=.02?0:Math.hypot(vx,vy)>.3?Math.atan2(vx,-vy):heading;
  px=x;py=y;heading+=Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*.12;
  const tall=vh*.24*M.craft*(.2+.8*lift)*(1+.7*smooth(.76,.95,E))*(1-k)**.9,u=tall/2300;
  const rot=heading+.5*cruise*(1-smooth(0,.12,k)),ax=Math.sin(rot),ay=-Math.cos(rot),rx=Math.cos(rot),ry=Math.sin(rot);
  // The sheets hold 24 frames of a slow roll about the orbiter's axis; th is that frame's roll angle,
  // which says where the tank and boosters sit beside the orbiter.
  const fr=calm?0:Math.floor(t/190)%24,th=.489+.384*Math.sin(fr/24*6.2832),lat=350*Math.sin(th)*u,boost=E<.34;
  // The brightest engine: booster exhaust at first, then the orbiter's main engines.
  const gl=boost?lat:0,gd=(boost?916:700)*u,gx=x+rx*gl-ax*gd,gy=y+ry*gl-ay*gd;
  const glow=(2+11*lift)*(boost?1.5:1)*(1-.45*k),power=.5+.5*Math.max(thrust,smooth(0,.04,E)*smooth(.4,.15,E));
  if(!calm&&seen>0)trail.push({x:gx,y:gy,life:1});
  fctx.clearRect(0,0,vw,vh);fctx.globalCompositeOperation='lighter';fctx.lineCap='round';
  const fade=k?.007:.011+.02*(1-power),fall=k?0:(1.2+Math.abs(sv)*.55)*lift;
  for(let i=trail.length-1;i>=0;i--){const p=trail[i];p.life-=fade;p.x-=ax*fall;p.y-=ay*fall;if(p.life<=0)trail.splice(i,1)}
  for(const[width,color]of[[.9,'255,150,70'],[.28,'215,232,255']]){
   for(let i=1;i<trail.length;i++){
    const a=trail[i-1],p=trail[i];
    if(Math.hypot(p.x-a.x,p.y-a.y)>140)continue;
    fctx.strokeStyle=`rgba(${color},${p.life*p.life*(width>.5?.3:.75)*power})`;fctx.lineWidth=Math.max(.6,glow*width*p.life);
    fctx.beginPath();fctx.moveTo(a.x,a.y);fctx.lineTo(p.x,p.y);fctx.stroke();
   }
  }
  // Climbing through the atmosphere, air tears past the edges of the frame.
  const rush=calm?0:smooth(.04,.12,E)*smooth(.42,.26,E)*(.25+.75*clamp(Math.abs(sv)/5));
  if(rush>.01){
   fctx.strokeStyle='#fff';
   for(let i=0;i<46;i++){
    const a=Math.sin(i*127.1)*43758.5453,r1=a-Math.floor(a),b=Math.sin(i*311.7)*43758.5453,r2=b-Math.floor(b);
    const side=r1<.5?r1*.44:1-(r1-.5)*.44,len=vh*(.12+.3*r2),top=(t*(.8+1.5*r2)+r2*9999)%(vh+len*2)-len;
    fctx.globalAlpha=rush*(.05+.16*r2);fctx.lineWidth=1+2.5*r1;
    fctx.beginPath();fctx.moveTo(vw*side,top);fctx.lineTo(vw*side-len*.08,top+len);fctx.stroke();
   }
   fctx.globalAlpha=1;
  }
  // From far away only the light shows; the vehicle resolves as it climbs toward the camera.
  const near=smooth(.04,.3,E)*seen;
  fctx.globalCompositeOperation='source-over';
  const put=(img,sx,sw,sh,dx,dy,w,h,spin,alpha)=>{
   if(!img.naturalWidth||alpha<=0)return;
   fctx.save();fctx.globalAlpha=alpha;fctx.translate(x,y);fctx.rotate(rot);fctx.translate(dx,dy);fctx.rotate(spin);
   fctx.drawImage(img,sx,0,sw,sh,-w/2,-h/2,w,h);fctx.restore();
  };
  if(near>0){
   if(sepB>0&&sepB<1)for(const s of[-1,1])put(craft.srb,0,64,400,s*318*Math.cos(th)*u+lat+s*sepB*tall*.35,25*u+sepB*sepB*tall*.5,368*u,tall,s*sepB*1.2,near*(1-sepB*sepB));
   if(sepT>0&&sepT<1)put(craft.tank,0,104,400,lat+sepT*tall*.2,-174*u+sepT*sepT*tall*.6,598*u,tall,sepT*.7,near*(1-sepT*sepT));
   if(E<.6)put(boost?craft.stack:craft.climb,fr*240,240,400,0,-99*u,tall*.6,tall,0,near);
   else put(craft.orbiter,fr*300,300,300,0,-29.5*u,1650*u,1650*u,0,near);
  }
  fctx.globalCompositeOperation='lighter';
  const reach=glow*(4-2*near);
  if(seen>0){
   const halo=fctx.createRadialGradient(gx,gy,0,gx,gy,reach);
   halo.addColorStop(0,`rgba(255,255,255,${seen})`);halo.addColorStop(.12,`rgba(205,228,255,${.85*seen})`);halo.addColorStop(.4,`rgba(120,170,255,${.16*seen})`);halo.addColorStop(1,'rgba(120,170,255,0)');
   fctx.fillStyle=halo;fctx.beginPath();fctx.arc(gx,gy,reach,0,7);fctx.fill();
   const flare=fctx.createLinearGradient(gx-glow*9,gy,gx+glow*9,gy);
   flare.addColorStop(0,'rgba(170,205,255,0)');flare.addColorStop(.5,`rgba(235,244,255,${.8*seen*power})`);flare.addColorStop(1,'rgba(170,205,255,0)');
   fctx.fillStyle=flare;fctx.fillRect(gx-glow*9,gy-Math.max(.5,glow*.07),glow*18,Math.max(1,glow*.14));
  }
  fctx.globalCompositeOperation='source-over';
 });

 // Two physical beats: the frame shakes while the engines lift the ship off, and the end of the climb is a
 // jump — stars tear into radial streaks (warp feeds the starfield).
 if(!calm)ticks.push(()=>{
  warp=smooth(.68,.89,E)*(1-smooth(.89,.97,E));
  const shake=thrust*smooth(0,.03,E)*smooth(.36,.1,E)*15+warp*3+smooth(.05,.4,H)*(1-smooth(.5,.85,H))*Math.min(7,Math.abs(sv)*.5);
  scene.style.transform=sky.style.transform=fx.style.transform=shake>.1?`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`:'';
 });

 // Film treatment. Leaving the ground lights the frame from the pad, then the air glows at the edges of
 // the frame and the sky thins from blue to black. Any fast move darkens the corners, and while a page
 // is turning, letterbox bars close in. A layer of grain sits over everything.
 const air=document.createElement('div'),dusk=document.createElement('div'),grain=document.createElement('div');
 air.className='air';dusk.className='dusk';grain.className='grain';
 for(const el of[air,dusk,grain,...['top','bottom'].map(side=>{const bar=document.createElement('div');bar.className='bar bar-'+side;return bar})]){el.setAttribute('aria-hidden','true');document.body.append(el)}
 {
  const tile=document.createElement('canvas'),pen=tile.getContext('2d'),dots=pen.createImageData(tile.width=tile.height=160,160);
  for(let i=0;i<dots.data.length;i+=4){dots.data[i]=dots.data[i+1]=dots.data[i+2]=255;dots.data[i+3]=Math.random()*255}
  pen.putImageData(dots,0,0);grain.style.backgroundImage=`url(${tile.toDataURL()})`;
 }
 let airWas=0,duskWas=0;
 if(!calm)ticks.push(()=>{
  const move=clamp(Math.abs(sv)/6),fire=smooth(0,.02,E)*smooth(.14,.04,E),haze=smooth(0,.07,E)*smooth(.36,.16,E),heat=smooth(.1,.2,E)*smooth(.42,.3,E)*(.35+.65*move);
  const mix=Math.round(fire*50)+Math.round(haze*50)*100+Math.round(heat*50)*1e4;
  if(mix!==airWas){
   airWas=mix;air.style.opacity=mix?1:0;
   air.style.setProperty('--fire',fire.toFixed(2));air.style.setProperty('--haze',haze.toFixed(2));air.style.setProperty('--heat',(heat*(.8+.2*Math.random())).toFixed(2));
  }
  const dark=Math.round(move*20)/20;
  if(dark!==duskWas)dusk.style.opacity=duskWas=dark;
  document.documentElement.classList.toggle('moving',!!glide);
 });

 // Sound, off until asked for: an engine rumble that follows scroll speed over a low drone that sinks near the hole.
 const sound=document.createElement('button');sound.type='button';sound.className='sound';document.body.append(sound);
 let audio=null,loud=false;
 sound.addEventListener('click',()=>{
  if(!audio){
   const ac=new AudioContext(),master=ac.createGain(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0);
   for(let i=0,last=0;i<data.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;data[i]=last*3.5}
   const noise=ac.createBufferSource(),filter=ac.createBiquadFilter(),rumble=ac.createGain(),drone=ac.createGain(),o1=ac.createOscillator(),o2=ac.createOscillator();
   noise.buffer=buf;noise.loop=true;filter.type='lowpass';rumble.gain.value=0;drone.gain.value=.05;o1.frequency.value=48;o2.frequency.value=72.3;
   noise.connect(filter).connect(rumble).connect(master);o1.connect(drone);o2.connect(drone);drone.connect(master);master.connect(ac.destination);
   noise.start();o1.start();o2.start();audio={ac,master,filter,rumble,drone,o1,o2};
  }
  loud=!loud;audio.ac.resume();audio.master.gain.setTargetAtTime(loud?.7:0,audio.ac.currentTime,.1);
 });
 ticks.push(()=>{
  const en=language==='en',label=(en?'SOUND ':'声音 ')+(loud?(en?'ON':'开'):(en?'OFF':'关'));
  if(sound.textContent!==label)sound.textContent=label;
  sound.style.opacity=H>.9?0:1;sound.style.pointerEvents=H>.9?'none':'';
  if(!audio||!loud)return;
  const now=audio.ac.currentTime;
  audio.filter.frequency.setTargetAtTime(90+thrust*1100,now,.08);audio.rumble.gain.setTargetAtTime(thrust*.9,now,.08);
  audio.drone.gain.setTargetAtTime(.05+H*.12,now,.2);audio.o1.frequency.setTargetAtTime(48-H*14,now,.2);audio.o2.frequency.setTargetAtTime(72.3-H*20,now,.2);
 });

 // Mission control: a console with the mission code, stage, altitude, velocity, a mission clock, and a
 // callout at every flight event. Once the visitor types an idea at the end, the mission takes its name.
 const STAGES=[['地球','EARTH','#home'],['天际线','HORIZON','#about'],['太空','DEEP SPACE','#services'],['黑洞','BLACK HOLE','#contact']];
 const EVENTS=[[()=>E,.03,'起飞','LIFTOFF'],[()=>E,.36,'助推器分离','BOOSTER SEPARATION'],[()=>E,.62,'燃料箱分离','TANK SEPARATION'],[()=>E,.9,'跃迁','JUMP'],[()=>H,.14,'接近黑洞','APPROACH'],[()=>H,.6,'事件视界','EVENT HORIZON']];
 const hud=document.createElement('div');hud.className='hud';hud.setAttribute('aria-hidden','true');
 hud.innerHTML='<u></u><b></b><span></span><span></span><span></span><em></em>';document.body.append(hud);
 const[hName,hStage,hAlt,hVel,hClock,hLog]=hud.children;
 const nav=document.createElement('nav');nav.className='stage-nav';nav.innerHTML='<button type="button" aria-label="Previous">↑</button>'+STAGES.map(s=>`<a href="${s[2]}" aria-label="${s[1]}"></a>`).join('')+'<button type="button" aria-label="Next">↓</button>';document.body.append(nav);
 let stageNow=-1,mission='ZK-'+String(Date.now()%1e6).padStart(6,'0'),passed=EVENTS.map(()=>false),logTimer;
 const born=performance.now();
 ticks.push(()=>{
  const stage=H>.12?3:E>.995?2:E>.35?1:0,en=language==='en',km=E<.995?10**(E*5.6)-1:4e5*10**(S*8);
  const alt=H>.6?(en?'EVENT HORIZON':'事件视界'):km<1e9?Math.round(km).toLocaleString('en')+' km':(km/9.46e12).toFixed(2)+(en?' ly':' 光年');
  const vel=E<.995?(E*7.8+thrust*2.4).toFixed(2)+' km/s':(.12+.8*Math.max(S,H)+thrust*.05).toFixed(3)+' c';
  const sec=Math.floor((performance.now()-born)/1000);
  const say=(el,s)=>{if(el.textContent!==s)el.textContent=s};
  say(hName,(en?'MISSION · ':'任务 · ')+mission);
  say(hStage,`0${stage+1} / ${STAGES[stage][en?1:0]}`);
  say(hAlt,(en?'ALT ':'高度 ')+alt);say(hVel,(en?'VEL ':'速度 ')+vel);
  say(hClock,'T+'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'));
  hud.style.opacity=H>.9?0:1;
  if(stage!==stageNow){stageNow=stage;nav.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('on',i===stage))}
  // Callouts fire when a threshold is crossed on the way out, and re-arm once you are back below it.
  EVENTS.forEach(([value,at,zh,english],i)=>{
   const over=value()>at;
   if(over&&!passed[i]&&stageNow>=0){hLog.textContent='▸ '+(en?english:zh);hLog.classList.add('on');clearTimeout(logTimer);logTimer=setTimeout(()=>hLog.classList.remove('on'),2600)}
   passed[i]=over;
  });
 });
 // Pinned services: each service is a world. The planets are taken out of their cards and set on one
 // stage beside the text. Scrolling flies from one to the next: the world you leave swells and sweeps
 // past the camera, and the next one, a small disc in the distance, grows until it fills the stage.
 const worlds=cards.map(card=>{
  const canvas=card.querySelector('canvas.planet'),el=document.createElement('div');
  el.className='world';el.dataset.kind=canvas.dataset.kind;el.append(document.createElement('i'),canvas);canvas.width=canvas.height=768;canvas.stage=true;
  return{el,canvas};
 });
 const stage=document.createElement('div');stage.className='worlds';stage.append(...worlds.map(w=>w.el));stations.querySelector('.stations-pin').prepend(stage);
 ticks.push(()=>{
  const last=cards.length-1,shift=M.centers[0]-M.focus+S*(M.centers[last]-M.centers[0]),at=S*last;
  track.style.transform=`translate3d(${-shift}px,0,0)`;
  cards.forEach((card,i)=>{
   // Only the card in focus is readable; its neighbours fade out as they turn away.
   const c=(M.centers[i]-shift-M.focus)/M.vw,far=Math.min(1,Math.abs(c)*M.vw/(M.centers[1]-M.centers[0])*1.5);
   card.style.transform=`perspective(1400px) rotateY(${c*-22}deg) scale(${1-far*.12})`;card.style.opacity=1-far;card.style.pointerEvents=far>.6?'none':'';
   const d=at-i,t=Math.abs(d),behind=d>0,w=worlds[i];
   const x=behind?-t*90:t*18,y=behind?t*10:t*33,size=behind?1+t*2.4:1/(1+t*4),seen=behind?1-smooth(.2,.75,t):clamp(1.5-t);
   w.el.style.transform=`translate(-50%,-50%) translate3d(${x}vw,${y}vh,0) scale(${size})`;w.el.style.opacity=seen;w.canvas.off=seen<.02;
  });
 });

 measure();document.querySelectorAll('[data-lang]').forEach(btn=>btn.addEventListener('click',measure));
 addEventListener('resize',measure);addEventListener('load',measure);document.fonts?.ready.then(measure);
 // The visitor's idea, written in particles and simulated on the GPU (each particle's position and velocity
 // are advanced by a vertex shader through transform feedback): sink() spells the words in front of the
 // hole and lets the hole take them apart. It only runs while that plays.
 const swarm=(()=>{
  const COUNT=fine?110000:40000,FAMILY='Inter,"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
  let g,sim,pic,buffers,arrays,goalBuffer,feedback,layer,current=0,play=null;
  const goals=new Float32Array(COUNT*3),state=new Float32Array(COUNT*4);
  for(let i=0;i<COUNT;i++)goals[i*3+2]=Math.random();
  const build=(vs,fs,varyings)=>{
   const p=g.createProgram();
   for(const[type,src]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const s=g.createShader(type);g.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(s));g.attachShader(p,s)}
   if(varyings)g.transformFeedbackVaryings(p,varyings,g.INTERLEAVED_ATTRIBS);
   g.linkProgram(p);return{p,u:name=>g.getUniformLocation(p,name)};
  };
  const IN='layout(location=0) in vec4 aState;layout(location=1) in vec3 aGoal;uniform float uDt,uForm,uSink,uSpan,uPx,uFade,uScroll;uniform vec3 uHole;uniform vec2 uView;';
  function init(){
   layer=document.createElement('canvas');layer.className='swarm';layer.setAttribute('aria-hidden','true');document.body.append(layer);
   g=layer.getContext('webgl2',{premultipliedAlpha:true,antialias:false});
   if(!g)return;
   // aState: position and velocity in page pixels. aGoal: the particle's place in the words, and its seed.
   sim=build(IN+`out vec4 oState;
void main(){
 vec2 p=aState.xy,v=aState.zw;float seed=aGoal.z;
 if(uSink<=0.){
  // Forming: particles set off one after another and settle into the letters.
  float on=smoothstep(seed*.55,seed*.55+.35,uForm);
  v+=(aGoal.xy-p)*70.*on*uDt;v*=exp(-uDt*mix(1.,11.,on));
 }else{
  // Sinking: the letters nearest the hole go first; each particle is swept into an inward spiral that
  // tightens and speeds up as it falls.
  vec2 d=uHole.xy-p;float r=length(d)+1.;vec2 n=d/r;
  float go=smoothstep(0.,.35,uSink-length(aGoal.xy-uHole.xy)/uSpan*.9-seed*.2);
  vec2 fall=(n*.9+vec2(-n.y,n.x))*(380.+500.*uHole.z/r);
  v+=(aGoal.xy-p)*70.*(1.-go)*uDt;v*=exp(-uDt*11.*(1.-go));v=mix(v,fall,go*(1.-exp(-uDt*14.)));
 }
 oState=vec4(p+v*uDt,v);
}`,'out vec4 o;void main(){o=vec4(0.);}',['oState']);
   pic=build(IN+`out vec4 vCol;
void main(){
 vec2 p=aState.xy;float seed=aGoal.z;
 gl_Position=vec4(p.x/uView.x*2.-1.,1.-(p.y-uScroll)/uView.y*2.,0.,1.);
 gl_PointSize=uPx*(1.+.8*fract(seed*91.7));
 float a=smoothstep(seed*.55-.02,seed*.55+.1,uForm)*uFade;
 // Past the horizon nothing is seen again.
 if(uSink>0.)a*=smoothstep(uHole.z*.9,uHole.z*1.7,length(p-uHole.xy));
 vCol=vec4(mix(vec3(1.,.97,.92),vec3(1.,.5,.15),clamp(length(aState.zw)/1400.,0.,1.)),1.)*a*.55;
}`,'in vec4 vCol;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vCol*exp(-r*2.);}');
   goalBuffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,goalBuffer);g.bufferData(g.ARRAY_BUFFER,goals,g.DYNAMIC_DRAW);
   buffers=[0,1].map(()=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,state,g.DYNAMIC_COPY);return b});
   arrays=buffers.map(b=>{
    const v=g.createVertexArray();g.bindVertexArray(v);
    g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);
    g.bindBuffer(g.ARRAY_BUFFER,goalBuffer);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.FLOAT,false,0,0);
    return v;
   });
   g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,null);feedback=g.createTransformFeedback();
   ticks.push(t=>{
    if(!play)return;
    const dt=Math.min((t-(play.last||t))/1000,1/30);play.last=t;play.time+=dt;
    const sink=Math.max(0,play.time-play.sinkAt);
    if(play.time>play.doneAt&&play.done){play.done();play.done=null}
    if(play.time>play.endAt){play=null;layer.style.display='none';return}
    for(const prog of[sim,pic]){
     g.useProgram(prog.p);
     g.uniform1f(prog.u('uDt'),dt);g.uniform1f(prog.u('uForm'),play.time);g.uniform1f(prog.u('uSink'),sink);g.uniform1f(prog.u('uSpan'),play.span);
     g.uniform1f(prog.u('uFade'),play.time<play.fadeAt?1:1-clamp((play.time-play.fadeAt)/(play.endAt-play.fadeAt)));g.uniform1f(prog.u('uScroll'),scrollY);
     g.uniform3f(prog.u('uHole'),play.hx,play.hy,play.rs);g.uniform2f(prog.u('uView'),M.vw,M.vh);g.uniform1f(prog.u('uPx'),1.7*layer.width/M.vw);
    }
    g.useProgram(sim.p);g.bindVertexArray(arrays[current]);
    g.bindTransformFeedback(g.TRANSFORM_FEEDBACK,feedback);g.bindBufferBase(g.TRANSFORM_FEEDBACK_BUFFER,0,buffers[1-current]);
    g.enable(g.RASTERIZER_DISCARD);g.beginTransformFeedback(g.POINTS);g.drawArrays(g.POINTS,0,COUNT);g.endTransformFeedback();g.disable(g.RASTERIZER_DISCARD);
    g.bindBufferBase(g.TRANSFORM_FEEDBACK_BUFFER,0,null);g.bindTransformFeedback(g.TRANSFORM_FEEDBACK,null);
    current=1-current;
    g.useProgram(pic.p);g.viewport(0,0,layer.width,layer.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
    g.bindVertexArray(arrays[current]);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,COUNT);g.disable(g.BLEND);
   });
  }
  // Words are drawn on a hidden canvas (paint), whose top edge sits at page height `top`; its filled pixels
  // are the places particles can take. from() says where each particle starts. Returns false when this
  // cannot play (no WebGL2, nothing drawn, or something is already playing), so the caller can fall back.
  const launch=(height,top,paint,from,timing)=>{
   if(!layer)init();
   if(!g||play)return false;
   const{vw,vh}=M,dpr=Math.min(devicePixelRatio||1,1.5),bw=Math.round(vw),bh=Math.round(height);
   const pad=document.createElement('canvas'),pen=pad.getContext('2d');pad.width=bw;pad.height=bh;
   pen.fillStyle='#fff';paint(pen,bw,bh);
   const data=pen.getImageData(0,0,bw,bh).data,filled=[];
   for(let i=3,n=0;i<data.length;i+=4,n++)if(data[i]>128)filled.push(n);
   if(!filled.length)return false;
   layer.style.display='';layer.width=vw*dpr;layer.height=vh*dpr;
   const hx=vw*.5,hy=vh*.34+scrollY;let span=1;
   for(let i=0;i<COUNT;i++){
    const n=filled[Math.floor(Math.random()*filled.length)],x=n%bw+Math.random(),y=top+Math.floor(n/bw)+Math.random(),[sx,sy]=from();
    goals[i*3]=x;goals[i*3+1]=y;span=Math.max(span,Math.hypot(x-hx,y-hy));
    state[i*4]=sx;state[i*4+1]=sy;state[i*4+2]=state[i*4+3]=0;
   }
   g.bindBuffer(g.ARRAY_BUFFER,goalBuffer);g.bufferSubData(g.ARRAY_BUFFER,0,goals);
   g.bindBuffer(g.ARRAY_BUFFER,buffers[current]);g.bufferSubData(g.ARRAY_BUFFER,0,state);g.bindBuffer(g.ARRAY_BUFFER,null);
   play={time:0,last:0,span,hx,hy,rs:.13*clamp(vw/vh,.5,1)*vh,...timing};
   return true;
  };
  return{
   // The idea pours out of the input box, spells itself in front of the hole, and is pulled in.
   sink(text,box,done){
    const{vw,vh}=M,chars=[...text];let lines=[text];
    if(chars.length>10){const mid=chars.length>>1,gap=text.lastIndexOf(' ',mid);lines=gap>0?[text.slice(0,gap),text.slice(gap+1)]:[chars.slice(0,mid).join(''),chars.slice(mid).join('')]}
    return launch(vh*.6,vh*.04+scrollY,(pen,bw,bh)=>{
     let size=Math.min(vh*(lines.length>1?.13:.2),220);
     const font=()=>pen.font='900 '+size+'px '+FAMILY;
     font();const widest=Math.max(...lines.map(l=>pen.measureText(l).width));
     if(widest>bw*.86){size*=bw*.86/widest;font()}
     pen.textAlign='center';pen.textBaseline='middle';
     lines.forEach((l,i)=>pen.fillText(l,bw/2,bh/2+(i-(lines.length-1)/2)*size*1.15));
    },()=>[box.left+Math.random()*box.width,box.top+scrollY+Math.random()*box.height],{sinkAt:2.1,doneAt:4.2,fadeAt:1e9,endAt:5,done});
   },
  };
 })();
 // The headline opens like a film title: oversized and out of focus, then pulled sharp. The lines under
 // it follow.
 if(!calm){
  const ease='cubic-bezier(.16,1,.3,1)';
  document.querySelector('h1').animate([{opacity:0,transform:'scale(1.45)',filter:'blur(26px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:1000,easing:ease,fill:'backwards'});
  document.querySelectorAll('.hero-intro,.hero-actions').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:600,delay:420+i*120,easing:ease,fill:'backwards'}));
 }
 // The self-introduction arrives at speed, the way the shuttle is climbing: each line sweeps in from the
 // right, leaning and smeared, and stops with a small recoil.
 const statement=document.querySelector('.statement');let said=calm;
 if(!said)statement.style.opacity=0;
 ticks.push(()=>{
  if(said||scrollY+M.vh*.45<M.introTop)return;
  said=true;statement.style.opacity='';
  // Find where the page has broken the sentence into lines, so that each line can move on its own.
  const text=statement.textContent,lines=[];let top;
  statement.textContent='';
  for(const ch of text){const s=document.createElement('span');s.textContent=ch;statement.append(s)}
  for(const s of statement.children){if(s.offsetTop!==top){top=s.offsetTop;lines.push('')}lines[lines.length-1]+=s.textContent}
  statement.textContent='';
  lines.forEach((line,i)=>{
   const el=document.createElement('span');el.className='ln';el.textContent=line;statement.append(el);
   const move=el.animate([{opacity:0,transform:'translateX(55vw) skewX(-26deg)',filter:'blur(14px)'},{opacity:1,offset:.5},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:850,delay:i*130,easing:'cubic-bezier(.2,1.25,.35,1)',fill:'backwards'});
   // Plain text again afterwards, so it wraps normally if the window changes.
   if(i===lines.length-1)move.finished.then(()=>statement.innerHTML=statement.dataset[language]);
  });
 });

 // Finale: the prompt surfaces once the hole has filled the sky.
 ticks.push(()=>{const v=smooth(.5,.8,H);finale.style.opacity=v;finale.style.transform=`translateY(${(1-v)*40}px)`;finale.style.pointerEvents=v>.5?'':'none'});
 // When an idea is launched the hole takes the page with it: every piece of the interface is stretched
 // toward it and swallowed, nearest first. Closing the mission card lets it all back out.
 let swallowed=[];
 const gulp=()=>{
  const hx=innerWidth/2,hy=innerHeight*.34;
  swallowed=[...finale.children,header].map(el=>{const r=el.getBoundingClientRect();return{el,dx:hx-r.left-r.width/2,dy:hy-r.top-r.height/2}})
   .sort((a,b)=>Math.hypot(a.dx,a.dy)-Math.hypot(b.dx,b.dy))
   .map(({el,dx,dy},i)=>el.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.3}px,${dy*.3}px) rotate(${dx<0?-8:8}deg) scale(.72,1.55)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) rotate(${dx<0?-70:70}deg) scale(0)`,opacity:0}],{duration:950,delay:i*110,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}));
  swallowed.push(nav.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}));
 };
 // Typing an idea and launching it sends the words into the hole.
 const pitch=finale.querySelector('.pitch'),idea=pitch.querySelector('input');
 pitch.addEventListener('submit',e=>{
  e.preventDefault();
  const text=idea.value.trim(),en=language==='en';
  if(text)mission=text;
  if(!text){pitch.classList.remove('shake');void pitch.offsetWidth;pitch.classList.add('shake');idea.focus();return}
  // The idea falls into the hole, and comes back out as a mission card the visitor can keep or post.
  const card=()=>{
   const c=document.createElement('canvas'),g=c.getContext('2d'),W=c.width=1200,Ht=c.height=630;
   g.fillStyle='#000';g.fillRect(0,0,W,Ht);
   for(const layer of[sky,scene]){const s=Math.max(W/layer.width,Ht/layer.height);g.drawImage(layer,(W-layer.width*s)/2,(Ht-layer.height*s)*.3,layer.width*s,layer.height*s)}
   const shade=g.createLinearGradient(0,Ht*.35,0,Ht);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(0,0,0,.92)');g.fillStyle=shade;g.fillRect(0,0,W,Ht);
   const id='ZK-'+String(Date.now()%1e6).padStart(6,'0');
   g.fillStyle='#fff';g.font='900 40px Inter,"Noto Sans SC",sans-serif';g.fillText('Zondark',60,84);
   g.font='700 20px ui-monospace,Menlo,Consolas,monospace';g.fillStyle='#9aa0a6';g.textAlign='right';g.fillText('MISSION '+id,W-60,80);g.textAlign='left';
   g.fillStyle='#fff';g.font='900 58px Inter,"Noto Sans SC",sans-serif';
   const lines=[];let line='';
   for(const ch of text){if(g.measureText(line+ch).width>W-120&&line){lines.push(line);line=''}line+=ch}
   lines.push(line);if(lines.length>3){lines.length=3;lines[2]=lines[2].slice(0,-1)+'…'}
   lines.forEach((l,i)=>g.fillText(l,60,Ht-120-(lines.length-1-i)*72));
   g.font='700 22px ui-monospace,Menlo,Consolas,monospace';g.fillStyle='#9aa0a6';
   g.fillText((en?'SENT PAST THE EVENT HORIZON':'已送入事件视界')+'  ·  zondark.com',60,Ht-58);
   const url=c.toDataURL('image/jpeg',.9),box=document.createElement('div');box.className='mission';
   const share='https://x.com/intent/post?text='+encodeURIComponent(en?'I just threw an idea into a black hole. @ZondarkAI':'我刚把一个想法丢进了黑洞。@ZondarkAI')+'&url='+encodeURIComponent('https://zondark.com/');
   box.innerHTML=`<div class="mission-box"><img alt=""><div class="contact-row"><a class="button button-white" download="zondark-mission-${id}.jpg">${en?'Save image':'保存图片'}</a><a class="button button-outline" target="_blank" rel="noopener">${en?'Share on X ↗':'分享到 X ↗'}</a><a class="button button-outline">${en?'Email it to Zondark':'发邮件给 Zondark'}</a><button type="button" class="button button-outline">${en?'Close':'关闭'}</button></div></div>`;
   const[save,post,send,close]=box.querySelectorAll('.button');
   box.querySelector('img').src=save.href=url;post.href=share;
   send.href='mailto:hi@zondark.com?subject='+encodeURIComponent(en?'Project idea':'合作想法')+'&body='+encodeURIComponent(text);
   const shut=e=>{if(e.type==='keydown'&&e.key!=='Escape')return;box.remove();removeEventListener('keydown',shut);swallowed.forEach(a=>a.reverse());swallowed=[]};
   close.addEventListener('click',shut);box.addEventListener('click',e=>{if(e.target===box)shut(e)});addEventListener('keydown',shut);
   document.body.append(box);
  };
  const reveal=()=>{if(gl)snap=card;else card()};
  idea.value='';
  if(calm){reveal();return}
  const r=idea.getBoundingClientRect(),burn=()=>{scene.animate([{filter:'brightness(2.2)'},{filter:'brightness(1)'}],{duration:700});setTimeout(reveal,650)};
  if(swarm.sink(text,r,burn)){setTimeout(gulp,1900);return}
  // Without WebGL2 the words fly in as a plain chip.
  const chip=document.createElement('div');chip.className='idea-fly';chip.textContent=text;document.body.append(chip);
  const tx=innerWidth/2-chip.offsetWidth/2,ty=innerHeight*.34-chip.offsetHeight/2;
  chip.animate([{transform:`translate(${r.left}px,${r.top}px)`},{transform:`translate(${tx}px,${ty}px) rotate(220deg) scale(.02)`}],{duration:1200,easing:'cubic-bezier(.5,0,.9,.3)',fill:'forwards'}).onfinish=()=>{
   chip.remove();burn();
  };
 });

 // Four pages, one move each: the wheel, the arrow buttons and the keyboard (↑ ↓, PageUp / PageDown, J / K)
 // all glide to the next stop, and the flight plays out on the way. The services page has a stop per card.
 const stops=()=>[0,M.introTop,...cards.map((_,i)=>M.top+M.range*i/(cards.length-1)),M.end];
 let glide=null;
 const go=top=>{
  if(calm){scrollTo({top,behavior:'instant'});return}
  const fall=top>=M.cTop&&scrollY<M.cTop-M.vh*.5;
  // The moves with something to watch take their time: the climb out of the atmosphere, and the jump to the services.
  const climb=scrollY<M.introTop-10&&top>=M.introTop,jump=!climb&&scrollY<M.top-10&&top>=M.top;
  glide={from:scrollY,to:top,start:0,fall,ms:fall?2600:climb?2600:jump?1900:clamp(Math.abs(top-scrollY)*.9,650,1300)};
 };
 ticks.push(t=>{
  if(!glide)return;
  glide.start||=t;
  const p=clamp((t-glide.start)/glide.ms),e=glide.fall?p**2.4:p<.5?4*p*p*p:1-(2-2*p)**3/2;
  scrollTo({top:glide.from+(glide.to-glide.from)*e,behavior:'instant'});
  if(p>=1)glide=null;
 });
 const hop=dir=>{
  const list=stops(),y=glide?glide.to:scrollY,next=dir>0?list.find(v=>v>y+12):[...list].reverse().find(v=>v<y-12);
  if(next!==undefined)go(next);
 };
 // Dragging the scrollbar or touching the page takes over from a glide.
 for(const type of['pointerdown','touchstart'])addEventListener(type,()=>glide=null,{passive:true});
 nav.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>hop(i?1:-1)));
 nav.querySelectorAll('a').forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();go([0,M.introTop,M.top,M.end][i])}));
 // Links to the contact section land where the prompt is on screen, not at the top of the fall.
 document.querySelectorAll('a[href="#contact"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go(M.end)}));
 addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|BUTTON|A)$/.test(e.target.tagName)||document.querySelector('.mission'))return;
  const dir={ArrowDown:1,PageDown:1,j:1,J:1,ArrowUp:-1,PageUp:-1,k:-1,K:-1}[e.key];
  if(dir){e.preventDefault();hop(dir)}
 });
 // One wheel gesture turns one page. A trackpad keeps sending fading deltas after the fingers lift; only a
 // new push (a pause, or deltas that are not fading) counts as the next gesture.
 let wheelAt=0,wheelDy=0;
 if(!calm)addEventListener('wheel',e=>{
  if(e.ctrlKey||document.querySelector('.mission'))return;
  e.preventDefault();
  const dy=Math.abs(e.deltaY),fresh=e.timeStamp-wheelAt>90||dy>wheelDy||(dy===wheelDy&&dy>=50);
  wheelAt=e.timeStamp;wheelDy=dy;
  if(!glide&&fresh&&dy>=2)hop(e.deltaY>0?1:-1);
 },{passive:false});
 // Touch: the page does not scroll under the finger; a swipe turns one page, like the wheel.
 if(!calm){
  document.documentElement.classList.add('paged');
  let fromX=0,fromY=null;
  addEventListener('touchstart',e=>{fromY=e.touches.length===1?e.touches[0].clientY:null;fromX=e.touches[0].clientX},{passive:true});
  addEventListener('touchend',e=>{
   if(fromY===null||document.querySelector('.mission'))return;
   const dx=fromX-e.changedTouches[0].clientX,dy=fromY-e.changedTouches[0].clientY;fromY=null;
   if(Math.abs(dy)>40&&Math.abs(dy)>Math.abs(dx))hop(dy>0?1:-1);
  },{passive:true});
 }
}

// Service pages: each service is a world. Its planet hangs over the page heading and drifts away as you
// read on; the overview shows all four as destinations.
if(!stations){
 const kindOf=path=>['business','development','creative','consulting'].findIndex(n=>path.includes('/'+n));
 const orb=(kind,cls)=>{const c=document.createElement('canvas');c.className='planet '+cls;c.dataset.kind=kind;c.width=c.height=768;c.setAttribute('aria-hidden','true');return c};
 const here=kindOf(location.pathname);
 if(here>=0){
  const world=orb(here,'page-planet');document.body.prepend(world);
  ticks.push(()=>{world.style.transform=`translateY(${-scrollY*.35}px) scale(${1+scrollY*.0004})`;world.style.opacity=clamp(1-scrollY/620)});
  // Chips under the heading jump to each thing on offer; a dock keeps "talk" and the next service in reach.
  const label=(el,zh,en)=>{el.dataset.zh=zh;el.dataset.en=en;el.innerHTML=el.dataset[language]};
  const tags=document.createElement('div');tags.className='hero-tags';
  document.querySelectorAll('.detail-service').forEach((item,i)=>{
   const a=document.createElement('a'),h3=item.querySelector('h3');
   item.id='s'+(i+1);a.href='#'+item.id;label(a,h3.dataset.zh,h3.dataset.en);tags.append(a);
  });
  document.querySelector('.detail-heading').append(tags);
  const dock=document.createElement('div'),h1=document.querySelector('h1'),next=document.querySelectorAll('.related-services a')[here%3];
  dock.className='dock';dock.innerHTML='<span></span><a class="button button-white"></a><a class="button button-outline"></a>';
  const[name,talk,onward]=dock.children;
  label(name,h1.dataset.zh,h1.dataset.en);label(talk,'聊聊这个需求 ↗','Talk it over ↗');label(onward,'下一项：'+next.dataset.zh+' →','Next: '+next.dataset.en+' →');
  talk.href='mailto:hi@zondark.com?subject='+encodeURIComponent(h1.dataset.zh);onward.href=next.getAttribute('href');
  document.body.append(dock);
  ticks.push(()=>dock.classList.toggle('on',scrollY>360));
 }
 document.querySelectorAll('.overview-card').forEach(a=>{const k=kindOf(a.getAttribute('href'));if(k>=0)a.append(orb(k,'card-planet'))});
}

// Planets: real maps of Neptune, Jupiter, Saturn (with rings) and the Moon, wrapped on spinning, lit
// spheres. One offscreen WebGL canvas renders each visible planet in turn and copies it into its 2D canvas.
{
 const orbs=[...document.querySelectorAll('canvas.planet')],pg=document.createElement('canvas');pg.width=pg.height=768;
 const pgl=orbs.length&&pg.getContext('webgl',{premultipliedAlpha:true,antialias:false});
 if(pgl){
  const P=program(pgl,`precision highp float;uniform sampler2D TEX,RING;uniform float T,KIND;
void main(){
 vec2 uv=gl_FragCoord.xy/384.-1.;
 float r0=KIND==2.?.46:.92,pitch=KIND==2.?.42:.22,roll=KIND==2.?-.32:-.12;
 float cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
 vec3 L=normalize(vec3(-.6,.45,.66));
 vec2 q=uv/r0;float d=length(q),zs=-9.;vec4 o=vec4(0.);
 if(d<1.){
  zs=sqrt(1.-d*d);vec3 n=vec3(q,zs);
  vec3 b=vec3(n.x*cr+n.y*sr,-n.x*sr+n.y*cr,n.z);b=vec3(b.x,b.y*cp+b.z*sp,-b.y*sp+b.z*cp);
  vec3 tex=texture2D(TEX,vec2((atan(b.x,b.z)+T*(KIND==3.?.03:.07))/6.2832+.5,asin(clamp(b.y,-1.,1.))/3.1416+.5)).rgb;
  float nl=dot(n,L),lit=KIND==3.?smoothstep(-.02,.3,nl):smoothstep(-.15,.55,nl);
  vec3 c=tex*lit*(.6+.4*sqrt(zs))*(KIND==3.?1.45:1.08);
  if(KIND<3.)c+=(KIND==0.?vec3(.3,.5,1.):vec3(1.,.85,.65))*pow(1.-zs,4.)*lit*.45;
  o=vec4(c,1.)*smoothstep(1.,.985,d);
 }
 if(KIND==2.){
  vec3 nr=vec3(-sr*cp,cr*cp,sp);float z=-(nr.x*q.x+nr.y*q.y)/nr.z,rho=length(vec3(q,z));
  if(rho>1.25&&rho<2.3&&(d>=1.||z>zs)){
   vec4 ring=texture2D(RING,vec2((rho-1.25)/1.05,.5));vec3 p=vec3(q,z);float along=dot(p,L);
   float ra=ring.a*.95,shade=along<0.&&length(p-L*along)<1.?.12:1.;
   o=vec4(ring.rgb*shade*ra,ra)+o*(1.-ra);
  }
 }
 gl_FragColor=o;
}`);
  // Only the maps this page shows are fetched.
  const kinds=new Set(orbs.map(o=>+o.dataset.kind));
  const maps=['neptune.jpg','jupiter.jpg','saturn.jpg','moon.jpg'].map((f,i)=>kinds.has(i)?texture(pgl,f):{}),ring=kinds.has(2)?texture(pgl,'saturn-ring.png'):null;
  pgl.uniform1i(P('TEX'),0);pgl.uniform1i(P('RING'),1);
  const uT=P('T'),uK=P('KIND');
  // Only planets near the viewport are drawn.
  const watch=new IntersectionObserver(es=>es.forEach(e=>e.target.live=e.isIntersecting),{rootMargin:'200px'});
  orbs.forEach(o=>{o.live=true;watch.observe(o)});
  // Planets turn slowly, so one is redrawn per frame, in turn.
  ticks.push(t=>{
   const live=orbs.filter(o=>(o.live||o.stage)&&!o.off&&maps[+o.dataset.kind].ready),o=live.find(o=>!o.drawn)||live[tickNo%Math.max(live.length,3)];
   if(!o)return;
   const k=+o.dataset.kind;if(!o.drawn)o.classList.add('drawn');o.drawn=true;
   pgl.activeTexture(pgl.TEXTURE0);pgl.bindTexture(pgl.TEXTURE_2D,maps[k]);pgl.activeTexture(pgl.TEXTURE1);pgl.bindTexture(pgl.TEXTURE_2D,ring);
   pgl.uniform1f(uT,t/1000+k*40);pgl.uniform1f(uK,k);pgl.drawArrays(pgl.TRIANGLES,0,3);
   const ctx=o.getContext('2d');ctx.clearRect(0,0,o.width,o.height);ctx.drawImage(pg,0,0,o.width,o.height);
  });
 }
}

// Pointer effects: a soft light follows the cursor across cards, the hero headline leans toward it, and
// every click sends out a ring.
if(fine&&!calm){
 document.querySelectorAll('.station,.overview-card,.prepare-section').forEach(el=>el.addEventListener('pointermove',e=>{
  const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px');
 }));
 const lean=document.querySelector('.hero-copy');
 if(lean)addEventListener('pointermove',e=>{lean.style.setProperty('--ty',(e.clientX/innerWidth-.5)*9+'deg');lean.style.setProperty('--tx',(.5-e.clientY/innerHeight)*7+'deg')},{passive:true});
}
if(!calm)addEventListener('pointerdown',e=>{
 const ring=document.createElement('div');ring.className='ring';ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';document.body.append(ring);
 ring.animate([{transform:'scale(.05)',opacity:.9},{transform:'scale(1)',opacity:0}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=()=>ring.remove();
});

// Headline decode: characters scramble, then resolve left to right.
const pick=s=>s[Math.floor(Math.random()*s.length)];
function scramble(el){
 if(calm||!el)return;
 const nodes=[],walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 while(walker.nextNode())nodes.push([walker.currentNode,walker.currentNode.data]);
 const total=nodes.reduce((n,[,s])=>n+s.length,0),start=performance.now();
 (function step(now){
  const done=(now-start)/900*total;let seen=0;
  for(const[node,text]of nodes){
   if(!node.isConnected)return;
   node.data=text.split('').map((c,i)=>seen+i<done||!/[\w一-鿿]/.test(c)?c:pick(c>'ÿ'?'智能生产力模型数据代码创造增长未来':c<'a'?'ABCDEFGHKNPRSTUVXYZ0123456789':'abcdeghknopqsuvxyz')).join('');
   seen+=text.length;
  }
  if(done<total)requestAnimationFrame(step);
 })(start);
}
if(!stations)scramble(document.querySelector('h1'));
document.querySelectorAll('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>scramble(document.querySelector('h1'))));

// Sections rise in as they scroll into view.
if(!calm&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.filter(e=>e.isIntersecting).forEach((e,i)=>{
  io.unobserve(e.target);e.target.style.opacity='';
  e.target.animate([{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],{duration:520,delay:i*45,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
 }),{threshold:.1});
 document.querySelectorAll('.intro>:not(.statement),.stations-head,.inner-page .contact-section>*,.overview-card,.audience-section,.detail-service,.process-list li,.prepare-section,.related-services,.about-heading,.biography,.about-contact').forEach(el=>{el.style.opacity=0;io.observe(el)});
}

// Blend-mode cursor that trails the pointer and swells over links; buttons pull toward it.
if(fine&&!calm){
 const cursor=document.createElement('div');cursor.className='cursor';document.body.append(cursor);
 let cx=0,cy=0,tx=0,ty=0;
 addEventListener('pointermove',e=>{
  if(!cursor.classList.contains('on')){cx=e.clientX;cy=e.clientY;cursor.classList.add('on')}
  tx=e.clientX;ty=e.clientY;cursor.classList.toggle('big',!!e.target.closest?.('a,button'));
 },{passive:true});
 ticks.push(()=>{cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;cursor.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`});
 document.querySelectorAll('.button,.header-contact').forEach(b=>{
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.4}px)`});
  b.addEventListener('pointerleave',()=>b.style.transform='');
 });
}

// Marquee speeds up and leans with scroll velocity.
const marquee=document.querySelector('.marquee-track');
if(marquee&&!calm){
 const anim=marquee.getAnimations()[0];let rate=1;
 ticks.push(()=>{
  const r=Math.round(10+Math.min(100,Math.abs(sv)*3.5))/10;
  if(anim&&r!==rate)anim.playbackRate=rate=r;
  marquee.style.setProperty('--skew',clamp(-sv*.6,-16,16).toFixed(1)+'deg');
 });
}

frame(0);
if(calm){addEventListener('scroll',()=>frame(0),{passive:true});addEventListener('resize',()=>frame(0))}
