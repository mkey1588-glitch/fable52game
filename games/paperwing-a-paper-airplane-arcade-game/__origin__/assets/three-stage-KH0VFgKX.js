import{Ct as e,Dr as t,Ht as n,Kt as r,Qn as i,Y as a,Yn as o,Zn as s,jr as c,pt as l,ut as u}from"./arcade-ui-WdUNoeaM.js";import{r as d}from"./three.module-9wXgegpo.js";import{n as f,r as p,t as m}from"./RenderPass-Xpiz2p6O.js";import{n as h,r as g}from"./ShaderPass-BvCsT5h9.js";import{i as _}from"./ImpactPostPass-x66a7BuV.js";var v=`
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`,y=`
	uniform sampler2D tDiffuse;
	uniform vec2 uTexelSize;
	uniform float uThreshold;
	varying vec2 vUv;

	float luma(vec3 c) {
		return dot(c, vec3(0.2126, 0.7152, 0.0722));
	}

	void main() {
		vec2 d = uTexelSize * 0.5;
		vec3 s0 = texture2D(tDiffuse, vUv + vec2(-d.x, -d.y)).rgb;
		vec3 s1 = texture2D(tDiffuse, vUv + vec2( d.x, -d.y)).rgb;
		vec3 s2 = texture2D(tDiffuse, vUv + vec2(-d.x,  d.y)).rgb;
		vec3 s3 = texture2D(tDiffuse, vUv + vec2( d.x,  d.y)).rgb;
		// Clamp runaway NaN/Inf and apply soft-knee HDR threshold
		vec3 col = clamp((s0 + s1 + s2 + s3) * 0.25, vec3(0.0), vec3(64.0));
		float br = max(max(col.r, col.g), max(col.b, luma(col)));
		float knee = 0.08 + uThreshold * 0.12;
		float soft = clamp((br - uThreshold + knee) / (2.0 * knee), 0.0, 1.0);
		float w = max(br - uThreshold, soft * soft * knee) / max(br, 1e-4);
		gl_FragColor = vec4(col * clamp(w, 0.0, 1.0), 1.0);
	}
`,b=`
	uniform sampler2D tDiffuse;
	uniform vec2 uHalfPixel;
	varying vec2 vUv;

	void main() {
		vec3 sum = texture2D(tDiffuse, vUv).rgb * 4.0;
		sum += texture2D(tDiffuse, vUv - uHalfPixel).rgb;
		sum += texture2D(tDiffuse, vUv + uHalfPixel).rgb;
		sum += texture2D(tDiffuse, vUv + vec2( uHalfPixel.x, -uHalfPixel.y)).rgb;
		sum += texture2D(tDiffuse, vUv + vec2(-uHalfPixel.x,  uHalfPixel.y)).rgb;
		gl_FragColor = vec4(sum * 0.125, 1.0);
	}
`,x=`
	uniform sampler2D tDiffuse;
	uniform sampler2D tCurrentMip;
	uniform vec2 uHalfPixel;
	uniform float uRadiusScale;
	varying vec2 vUv;

	void main() {
		vec2 hp = uHalfPixel * (1.0 + uRadiusScale * 0.75);
		vec3 sum = texture2D(tDiffuse, vUv + vec2(-hp.x * 2.0, 0.0)).rgb;
		sum += texture2D(tDiffuse, vUv + vec2(-hp.x,  hp.y)).rgb * 2.0;
		sum += texture2D(tDiffuse, vUv + vec2(0.0,    hp.y * 2.0)).rgb;
		sum += texture2D(tDiffuse, vUv + vec2( hp.x,  hp.y)).rgb * 2.0;
		sum += texture2D(tDiffuse, vUv + vec2( hp.x * 2.0, 0.0)).rgb;
		sum += texture2D(tDiffuse, vUv + vec2( hp.x, -hp.y)).rgb * 2.0;
		sum += texture2D(tDiffuse, vUv + vec2(0.0,   -hp.y * 2.0)).rgb;
		sum += texture2D(tDiffuse, vUv + vec2(-hp.x, -hp.y)).rgb * 2.0;
		vec3 base = texture2D(tCurrentMip, vUv).rgb;
		gl_FragColor = vec4(mix(base, sum / 12.0, 0.65 + uRadiusScale * 0.25), 1.0);
	}
`,S=`
	uniform sampler2D tScene;
	uniform sampler2D tBloom;
	uniform float uStrength;
	varying vec2 vUv;

	void main() {
		vec4 sceneCol = texture2D(tScene, vUv);
		vec3 bloomCol = texture2D(tBloom, vUv).rgb * uStrength;
		gl_FragColor = vec4(sceneCol.rgb + bloomCol, sceneCol.a);
	}
`,C=4,w=class extends g{strength;radius;threshold;resolutionScale;downTargets=[];upTargets=[];prefilterMat;downMat;upMat;compositeMat;fsQuad;constructor(e,n=.35,r=.28,a=1.05,o=.5){super(),this.strength=n,this.radius=r,this.threshold=a,this.resolutionScale=o,this.needsSwap=!0,this.prefilterMat=new i({vertexShader:v,fragmentShader:y,uniforms:{tDiffuse:{value:null},uTexelSize:{value:new t(1/640,1/360)},uThreshold:{value:a}},depthTest:!1,depthWrite:!1}),this.downMat=new i({vertexShader:v,fragmentShader:b,uniforms:{tDiffuse:{value:null},uHalfPixel:{value:new t(1/320,1/180)}},depthTest:!1,depthWrite:!1}),this.upMat=new i({vertexShader:v,fragmentShader:x,uniforms:{tDiffuse:{value:null},tCurrentMip:{value:null},uHalfPixel:{value:new t(1/320,1/180)},uRadiusScale:{value:r}},depthTest:!1,depthWrite:!1}),this.compositeMat=new i({vertexShader:v,fragmentShader:S,uniforms:{tScene:{value:null},tBloom:{value:null},uStrength:{value:n}},depthTest:!1,depthWrite:!1}),this.fsQuad=new h(this.prefilterMat),this.rebuildTargets(Math.max(16,e.x),Math.max(16,e.y))}createMipTarget(e,t){let n=new c(e,t,{type:a,minFilter:l,magFilter:l,depthBuffer:!1,stencilBuffer:!1});return n.texture.generateMipmaps=!1,n}rebuildTargets(e,t){for(let e of this.downTargets)e.dispose();for(let e of this.upTargets)e.dispose();this.downTargets.length=0,this.upTargets.length=0;let n=Math.max(16,Math.round(e*this.resolutionScale)),r=Math.max(16,Math.round(t*this.resolutionScale));for(let e=0;e<C;e++)this.downTargets.push(this.createMipTarget(n,r)),e<3&&this.upTargets.push(this.createMipTarget(n,r)),n=Math.max(4,Math.floor(n/2)),r=Math.max(4,Math.floor(r/2))}setSize(e,t){e<=0||t<=0||this.rebuildTargets(e,t)}render(e,t,n){let r=e.autoClear;e.autoClear=!1,this.prefilterMat.uniforms.tDiffuse.value=n.texture,this.prefilterMat.uniforms.uTexelSize.value.set(1/Math.max(1,n.width),1/Math.max(1,n.height)),this.prefilterMat.uniforms.uThreshold.value=this.threshold,this.fsQuad.material=this.prefilterMat,e.setRenderTarget(this.downTargets[0]),this.fsQuad.render(e),this.fsQuad.material=this.downMat;for(let t=1;t<C;t++){let n=this.downTargets[t-1],r=this.downTargets[t];this.downMat.uniforms.tDiffuse.value=n.texture,this.downMat.uniforms.uHalfPixel.value.set(.5/r.width,.5/r.height),e.setRenderTarget(r),this.fsQuad.render(e)}this.fsQuad.material=this.upMat,this.upMat.uniforms.uRadiusScale.value=this.radius;let i=this.downTargets[3].texture;for(let t=2;t>=0;t--){let n=this.downTargets[t],r=this.upTargets[t];this.upMat.uniforms.tDiffuse.value=i,this.upMat.uniforms.tCurrentMip.value=n.texture,this.upMat.uniforms.uHalfPixel.value.set(.5/n.width,.5/n.height),e.setRenderTarget(r),this.fsQuad.render(e),i=r.texture}this.compositeMat.uniforms.tScene.value=n.texture,this.compositeMat.uniforms.tBloom.value=i,this.compositeMat.uniforms.uStrength.value=this.strength,this.fsQuad.material=this.compositeMat,e.setRenderTarget(this.renderToScreen?null:t),this.fsQuad.render(e),e.autoClear=r}dispose(){for(let e of this.downTargets)e.dispose();for(let e of this.upTargets)e.dispose();this.downTargets.length=0,this.upTargets.length=0,this.prefilterMat.dispose(),this.downMat.dispose(),this.upMat.dispose(),this.compositeMat.dispose(),this.fsQuad.dispose()}};function T(i,l={}){let h=document.createElement(`canvas`);h.className=`game-canvas`,i.appendChild(h);let g=new d({canvas:h,antialias:!0,powerPreference:`high-performance`}),v=l.maxDpr??2,y=l.minDpr??1,b=()=>Math.max(y,Math.min(window.devicePixelRatio||1,v)),x=b();g.setPixelRatio(x),g.toneMapping=4,g.toneMappingExposure=l.exposure??1.08,g.outputColorSpace=o,(l.shadows??!0)&&(g.shadowMap.enabled=!0,g.shadowMap.type=1);let S=new s,C=new n(l.fov??46,1,.5,280),T={width:Math.max(1,i.clientWidth),height:Math.max(1,i.clientHeight)};g.setSize(T.width,T.height,!1),C.aspect=T.width/T.height,C.updateProjectionMatrix();let E=null,D=null,O=null,k=l.bloom?.resolutionScale??.5;if(l.bloom||l.createPostPass){let e=l.samples??(l.createPostPass?2:4),n=new c(T.width,T.height,{type:a,samples:e});E=new p(g,n),E.setPixelRatio(x),E.addPass(new m(S,C)),l.bloom&&(D=new w(new t(Math.max(1,Math.round(T.width*x)),Math.max(1,Math.round(T.height*x))),l.bloom.strength,l.bloom.radius,l.bloom.threshold,k),E.addPass(D)),l.createPostPass&&(O=l.createPostPass({renderer:g,scene:S,camera:C,size:T,dpr:x}),E.addPass(O.pass)),E.addPass(new f)}function A(e,t,n){if(e===T.width&&t===T.height&&Math.abs(n-x)<.001)return;let r=Math.abs(n-x)>=.001,i=e!==T.width||t!==T.height;T.width=e,T.height=t,x=n,g.setPixelRatio(n),g.setSize(e,t,!1),C.aspect=e/t,C.updateProjectionMatrix(),E&&(r&&E.setPixelRatio(n),(i||r)&&E.setSize(e,t),O?.setSize?.(e,t,n))}let j=new ResizeObserver(()=>{A(Math.max(1,i.clientWidth),Math.max(1,i.clientHeight),b())});j.observe(i);let M=!0;return{canvas:h,renderer:g,scene:S,camera:C,composer:E,bloomPass:D,size:T,render(e){if(E){if(O?.beforeRender?.(g,S,C),O?.pass&&`uniforms`in O.pass){let e=O.pass.uniforms;e&&`uImpactFrame`in e&&_(O.pass,M)}M=!1,E.render()}else g.render(S,C)},setBloomEnabled(e){D&&(D.enabled=e)},dispose(){if(j.disconnect(),O?.dispose?.(),E)for(let e of E.passes)e!==O?.pass&&e.dispose?.();E?.dispose();let t=new Set,n=new Set;S.traverse(i=>{if(i instanceof e||i instanceof r||i instanceof u){let e=i.geometry;e&&!e.userData?.shared&&!t.has(e)&&(t.add(e),e.dispose());let r=Array.isArray(i.material)?i.material:[i.material];for(let e of r){if(!e||e.userData?.shared||n.has(e))continue;n.add(e);let t=e;t.map&&!t.map.userData?.shared&&t.map.dispose(),t.emissiveMap&&!t.emissiveMap.userData?.shared&&t.emissiveMap.dispose(),e.dispose()}}}),g.dispose(),h.remove()}}}export{T as t};