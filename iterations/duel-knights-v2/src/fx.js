import * as THREE from 'three';
import {rand,damp,V} from './util.js';
import {scene} from './render.js';
import {cv,tex,softTex} from './textures.js';

/* sparks, dust, firelight flashes and the timing tricks: hit-stop, slow-motion, shake, FOV kick */
export const FX=(()=>{
  const N=420,pos=new Float32Array(N*6),col=new Float32Array(N*6),sp=[];let cur=0;
  for(let i=0;i<N;i++)sp.push({p:V(),v:V(),life:0,max:1,c:[1,1,1]});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
  lines.frustumCulled=false;scene.add(lines);
  const flash=new THREE.PointLight(0xffc070,0,9,1.6);scene.add(flash);
  const dusts=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:0x8a7f70,transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);dusts.push({s,life:0,v:V()});}
  const starTex=(()=>{const c=cv(64,64),ctx=c.getContext('2d'),gr=ctx.createRadialGradient(32,32,0,32,32,30);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.24,'rgba(255,255,255,.78)');gr.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=gr;ctx.fillRect(0,0,64,64);
    for(const a of [0,Math.PI/2]){ctx.save();ctx.translate(32,32);ctx.rotate(a);
      const sg=ctx.createLinearGradient(-30,0,30,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.95)');sg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=sg;ctx.beginPath();ctx.ellipse(0,0,30,2.6,0,0,Math.PI*2);ctx.fill();ctx.restore();}
    return tex(c);})();
  const mkStar=()=>new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
  const glints=[];for(let i=0;i<4;i++){const s=mkStar();s.visible=false;scene.add(s);glints.push({s,life:0,scale:1,gold:false});}
  const tell=mkStar();tell.visible=false;scene.add(tell);
  let dcur=0,gcur=0,trauma=0,hitStop=0,slowT=0,slowS=1,fovKick=0;
  return {
    sparks(p,n,speed,c=[3,1.6,.5],dir=null,spread=1){
      for(let i=0;i<n;i++){const s=sp[cur=(cur+1)%N];s.p.copy(p);
        s.v.set(rand(-1,1),rand(-.4,1.2),rand(-1,1)).normalize().multiplyScalar(speed*rand(.25,1)*spread);
        if(dir)s.v.addScaledVector(dir,speed*rand(.2,.8));s.max=s.life=rand(.25,.7);s.c=c;}
    },
    burst(p,power){flash.position.copy(p);flash.intensity=Math.max(flash.intensity,power);},
    glint(p,scale=1,gold=false){
      const gl=glints[gcur=(gcur+1)%glints.length];
      gl.s.visible=true;gl.s.position.copy(p);gl.life=1;gl.scale=scale;gl.gold=gold;
      gl.s.material.color.setRGB(gold?3.8:3.6,gold?3.1:1.0,gold?1.5:.32);
      gl.s.material.opacity=1;gl.s.material.rotation=rand(Math.PI);
      this.sparks(p,8,gold?4.5:3.2,gold?[3.5,2.8,1.2]:[3.2,1.1,.25]);
      this.burst(p,gold?14:9);
    },
    telegraph(p,u,inWindow){
      tell.visible=true;tell.position.copy(p);
      tell.scale.setScalar(.28+.54*u+(inWindow?.30:0));
      tell.material.rotation=u*2.2;
      if(inWindow)tell.material.color.setRGB(3.8,3.2,1.6);
      else tell.material.color.setRGB(3.3,.75+u*.9,.22);
      tell.material.opacity=.55+.45*u;
    },
    clearTelegraph(){tell.visible=false;},
    reset(){
      hitStop=0;slowT=0;slowS=1;trauma=0;fovKick=0;flash.intensity=0;tell.visible=false;
      for(const gl of glints){gl.life=0;gl.s.visible=false;}
    },
    dust(p,n){for(let i=0;i<n;i++){const d=dusts[dcur=(dcur+1)%dusts.length];d.s.visible=true;d.life=1;d.s.position.set(p.x+rand(-.25,.25),.12+rand(.15),p.z+rand(-.25,.25));d.v.set(rand(-.6,.6),rand(.2,.6),rand(-.6,.6));d.s.scale.setScalar(.3);}},
    shake(a){trauma=Math.min(1,trauma+a);},
    stop(t){hitStop=Math.max(hitStop,t);},
    slow(t,s){slowT=t;slowS=s;},
    kick(a){fovKick=Math.max(fovKick,a);},
    get trauma(){return trauma;},get fovKick(){return fovKick;},
    /** returns the simulation dt for this frame after hit-stop and slow-motion */
    time(real){
      trauma=Math.max(0,trauma-real*1.7);fovKick=damp(fovKick,0,7,real);
      if(hitStop>0){hitStop-=real;return 0;}
      if(slowT>0){slowT-=real;return real*slowS;}
      return real;
    },
    update(dt,real){
      flash.intensity=damp(flash.intensity,0,16,real);
      for(let i=0;i<N;i++){const s=sp[i],o=i*6;
        if(s.life<=0){pos[o]=pos[o+3]=0;pos[o+1]=pos[o+4]=-9;pos[o+2]=pos[o+5]=0;continue;}
        s.life-=dt;s.v.y-=13*dt;s.p.addScaledVector(s.v,dt);
        if(s.p.y<.02){s.p.y=.02;s.v.y*=-.4;s.v.x*=.6;s.v.z*=.6;}
        const k=Math.max(0,s.life/s.max),tl=.035;
        pos[o]=s.p.x;pos[o+1]=s.p.y;pos[o+2]=s.p.z;pos[o+3]=s.p.x-s.v.x*tl;pos[o+4]=s.p.y-s.v.y*tl;pos[o+5]=s.p.z-s.v.z*tl;
        col[o]=s.c[0]*k;col[o+1]=s.c[1]*k*k;col[o+2]=s.c[2]*k*k;col[o+3]=s.c[0]*k*.3;col[o+4]=s.c[1]*k*k*.3;col[o+5]=s.c[2]*k*k*.3;}
      g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
      for(const d of dusts){if(!d.s.visible)continue;d.life-=dt*1.5;if(d.life<=0){d.s.visible=false;continue;}
        d.s.position.addScaledVector(d.v,dt);d.s.scale.setScalar(.3+(1-d.life)*.9);d.s.material.opacity=d.life*.22;}
      for(const gl of glints){if(!gl.s.visible)continue;gl.life-=real*3.6;
        if(gl.life<=0){gl.s.visible=false;continue;}
        const k=gl.life;gl.s.scale.setScalar(gl.scale*(1.45-.75*k));
        gl.s.material.opacity=k;gl.s.material.rotation+=real*3.2;}
    }
  };
})();
