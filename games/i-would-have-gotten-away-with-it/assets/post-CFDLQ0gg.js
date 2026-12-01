import{Ct as e,Ht as t,Ot as n,Rt as r,Ut as i,Vt as a,Yt as o,_n as s,bn as c,bt as l,en as u,in as d,jt as f,kt as p,mn as m,mt as h,n as g,qt as _,rn as v,vn as y,xn as b,yn as x}from"./index-C_8V-4tu.js";var S={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},C=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},w=new _(-1,1,1,-1,0,1),T=new class extends h{constructor(){super(),this.setAttribute(`position`,new n([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new n([0,2,0,0,2,0],2))}},E=class{constructor(e){this._mesh=new t(T,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,w)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},D=class extends C{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof d?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=s.clone(e.uniforms),this.material=new d({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new E(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},O=class extends C{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ee=class extends C{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},k=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new y);this._width=n.width,this._height=n.height,t=new b(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:f}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new D(S),this.copyPass.material.blending=0,this.timer=new m}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}O!==void 0&&(r instanceof O?n=!0:r instanceof ee&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new y);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},A={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new l(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},j=class e extends C{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new y(256,256):new y(e.x,e.y),this.clearColor=new l(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let a=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new b(a,o,{type:f,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new b(a,o,{type:f,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new b(a,o,{type:f,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),a=Math.round(a/2),o=Math.round(o/2)}let c=A;this.highPassUniforms=s.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new d({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];let u=[6,10,14,18,22];a=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(u[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new y(1/a,1/o),a=Math.round(a/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let p=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=p,this.bloomTintColors=[new x(1,1,1),new x(1,1,1),new x(1,1,1),new x(1,1,1),new x(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=s.clone(S.uniforms),this.blendMaterial=new d({uniforms:this.copyUniforms,vertexShader:S.vertexShader,fragmentShader:S.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new l,this._oldClearAlpha=1,this._basic=new i,this._fsQuad=new E(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new y(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new d({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new y(.5,.5)},direction:{value:new y(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new d({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};j.BlurDirectionX=new y(1,0),j.BlurDirectionY=new y(0,1);var M=`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,N=`
vec3 toLin(vec3 e){ return mix(pow((e + 0.055) / 1.055, vec3(2.4)), e / 12.92, vec3(lessThanEqual(e, vec3(0.04045)))); }`,P=`
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }`,F=`
precision highp float;
uniform highp sampler2D tDepth;
uniform vec2 uDepthPx;
uniform mat4 uProjInv;
uniform float uFar;
varying vec2 vUv;
vec3 vpos(vec2 uv, float z){ vec4 p = uProjInv * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main(){
  // snap to ONE depth texel (at half res vUv sits exactly on a texel corner and "nearest" would flip-flop)
  vec2 uv = (floor(vUv / uDepthPx + 0.25) + 0.5) * uDepthPx;
  float zc = texture2D(tDepth, uv).x;
  if (zc >= 0.99999994) { gl_FragColor = vec4(0.0, 0.0, 1.0 / uFar, 0.0); return; }   // sky / nothing drawn
  vec3 C = vpos(uv, zc);
#ifdef NORMALS
  vec2 ox = vec2(uDepthPx.x, 0.0), oy = vec2(0.0, uDepthPx.y);
  float zl = texture2D(tDepth, uv - ox).x, zr = texture2D(tDepth, uv + ox).x;
  float zd = texture2D(tDepth, uv - oy).x, zu = texture2D(tDepth, uv + oy).x;
  // nearest side — but never a tap that falls off the picture (it would clamp to this same texel, give a
  // screen-parallel "normal" and ink a frame round the whole screen)
  bool left = abs(zl - zc) < abs(zr - zc), down = abs(zd - zc) < abs(zu - zc);
  if (uv.x < uDepthPx.x) left = false; else if (uv.x > 1.0 - uDepthPx.x) left = true;
  if (uv.y < uDepthPx.y) down = false; else if (uv.y > 1.0 - uDepthPx.y) down = true;
  vec3 dx = left ? C - vpos(uv - ox, zl) : vpos(uv + ox, zr) - C;
  vec3 dy = down ? C - vpos(uv - oy, zd) : vpos(uv + oy, zu) - C;
  vec3 n = normalize(cross(dx, dy) + vec3(0.0, 0.0, 1e-12));
  gl_FragColor = vec4(n.xy, 1.0 / max(-C.z, 1e-3), 1.0);
#else
  gl_FragColor = vec4(0.0, 0.0, 1.0 / max(-C.z, 1e-3), 1.0);
#endif
}`,I=`
precision highp float;
uniform sampler2D tG;
uniform vec2 uGPx;        // 1 / G size
uniform vec2 uRef;        // reference pixel grid (720-line picture): (720 * aspect, 720)
uniform float uTexPerRef; // G texels per reference pixel
uniform float uTime, uFog, uPx, uWobble, uStrength, uBoil;
uniform vec3 uInk;
varying vec2 vUv;
${P}
const float NEAR_FAT = 1.4, FAR_THIN = 0.7;   // line weight: ×1.4 within ~3 m, ×0.7 beyond ~6 m
vec3 nrm(vec4 g){ return vec3(g.xy, sqrt(max(0.0, 1.0 - dot(g.xy, g.xy)))); }
// far-side depth step, relative: > 0 when the centre lies BEHIND the line through its two neighbours
float farStep(float iA, float iB, float iC){ return (iA + iB - 2.0 * iC) / max(max(iA, iB), iC); }
float depthEdge(vec2 uv, vec2 o, float iC, out float iNear){
  float iR = textureLod(tG, uv + vec2(o.x, 0.0), 0.0).z, iL = textureLod(tG, uv - vec2(o.x, 0.0), 0.0).z;
  float iU = textureLod(tG, uv + vec2(0.0, o.y), 0.0).z, iD = textureLod(tG, uv - vec2(0.0, o.y), 0.0).z;
  iNear = max(max(max(iR, iL), max(iU, iD)), iC);
  return max(farStep(iR, iL, iC), farStep(iU, iD, iC));
}
void main(){
  float boil = floor(uTime * uBoil);
  vec2 q = vUv * uRef;
  vec2 wob = (vec2(vnoise(q / 64.0 + boil * 13.1), vnoise(q / 64.0 + 37.0 + boil * 7.7)) - 0.5) * 2.0 * uWobble;
  // snap the centre to a texel (exact normal / depth there); the taps stay fractional, so line WIDTH
  // is anti-aliased while detection never falls between two half-blended texels
  vec2 uv = (floor((vUv + wob / uRef) / uGPx) + 0.5) * uGPx;
  vec4 gC = textureLod(tG, uv, 0.0);
  float iC = gC.z;
  float press = 0.7 + 0.7 * vnoise(q / 34.0 + boil * 3.0);          // brush pressure
  float wMax = uPx * press * NEAR_FAT;                                // reference px
  // ring 1: is there anything nearer within the fattest line?
  float iNear;
  float s = depthEdge(uv, max(vec2(1.0), vec2(wMax * uTexPerRef)) * uGPx, iC, iNear);
  float e = 0.0, eDist = 1.0 / iC, wLine = uPx * press * clamp(4.0 * iC, FAR_THIN, NEAR_FAT);
  if (s > 0.003) {
    // ring 2: re-test at the width the NEAR surface has earned
    float wN = uPx * press * clamp(4.0 * iNear, FAR_THIN, NEAR_FAT);
    if (wN < wMax - 0.2) { float tmp; s = depthEdge(uv, max(vec2(1.0), vec2(wN * uTexPerRef)) * uGPx, iC, tmp); }
    e = smoothstep(0.004, 0.012, s);
    eDist = 1.0 / iNear; wLine = wN;
  }
#ifdef NORMALS
  if (gC.a > 0.5) {
    vec2 o = max(vec2(1.0), vec2(wLine * uTexPerRef)) * uGPx;
    vec4 gR = textureLod(tG, uv + vec2(o.x, 0.0), 0.0), gU = textureLod(tG, uv + vec2(0.0, o.y), 0.0);
    vec3 nC = nrm(gC);
    // a neighbour that is a real step further away belongs to the depth edge, not to a crease
    float kR = gR.a * (1.0 - smoothstep(0.05, 0.10, (iC - gR.z) / iC));
    float kU = gU.a * (1.0 - smoothstep(0.05, 0.10, (iC - gU.z) / iC));
    float c = max(length(nrm(gR) - nC) * kR, length(nrm(gU) - nC) * kU);
    float ec = smoothstep(0.78, 1.12, c);
    if (ec > e) { e = ec; eDist = 1.0 / iC; }
  }
#endif
  // sub-texel lines cannot get thinner, so they get lighter instead
  e *= clamp(wLine * uTexPerRef, 0.6, 1.0);
  e *= exp(-uFog * uFog * eDist * eDist);                             // ink dissolves into the fog
  gl_FragColor = vec4(uInk, e * uStrength);
}`,L=`
precision highp float;
uniform sampler2D tMask;
uniform vec2 uMaskPx;
uniform vec3 uInk;
uniform float uGain;
varying vec2 vUv;
void main(){
#ifdef SOFT
  vec2 h = uMaskPx * 0.5;
  float a = 0.25 * (texture2D(tMask, vUv + h).a + texture2D(tMask, vUv - h).a + texture2D(tMask, vUv + vec2(h.x, -h.y)).a + texture2D(tMask, vUv + vec2(-h.x, h.y)).a);
#else
  float a = texture2D(tMask, vUv).a;
#endif
  gl_FragColor = vec4(uInk, min(1.0, a * uGain));
}`,te=`
precision highp float;
uniform sampler2D tDiffuse;
uniform float luminosityThreshold, uKnee, uCeil;
varying vec2 vUv;
${N}
void main(){
  vec3 c = toLin(max(texture2D(tDiffuse, vUv).rgb, 0.0));
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c *= min(1.0, uCeil / max(l, 1e-4));
  gl_FragColor = vec4(c * smoothstep(luminosityThreshold, luminosityThreshold + uKnee, l), 1.0);
}`,R=`
precision highp float;
uniform sampler2D tDiffuse;   // the picture, sRGB-encoded HDR
uniform sampler2D tBloom;     // the glow (linear light), added after the decode
uniform float uBloom;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uLift, uGamma, uGain, uShadow;
uniform float uSat, uGrain, uFilm, uGrainScale;
uniform float uVig, uVigIn; uniform vec3 uVigCol;
uniform vec2 uWeave;
uniform vec3 uInk;
// persistent looks (already smoothed on the CPU)
uniform float uUnder, uPeep, uMasked, uVanish, uDim, uStreak;
uniform vec3 uTint, uTintLift; uniform float uTintAmt;
uniform float uDawn;       // 0..1 dawn glow from screen-right
uniform vec4 uEdge;        // premultiplied coloured edge glow (chase magenta, danger red, ember, bone) rgb + coverage
// pulses (envelopes computed on the CPU)
uniform float uScare;      // chromatic kick + punch zoom
uniform vec3 uFlash;       // exposure kick (BOO, splash)
uniform float uIris;       // 0 open … 1 shut
uniform vec4 uSplash;      // age (s), strength, seed, on
// the lightning drawing (a LOOK, driven by whoever owns the storm: G.post.look.storm)
uniform float uStorm;      // 0..1
uniform sampler2D tG;      // the ink G-buffer: b = 1 / distance, a = 0 on the sky
uniform vec4 uStormDark;   // rgb = what a lit surface is multiplied by (its dark, cold silhouette colour), a = how far it loses its own hue first
uniform vec4 uStormRim;    // rgb = the cold rim light, a = its strength
uniform vec4 uStormLit;    // rgb = the cold light on whatever lies open to the flash (× the surface's own tone), a = how far
uniform vec3 uStormUp;     // the world's up, in view space
uniform vec4 uStormSky;    // rgb = the white-blue the open sky goes, a = how far (the sky is the lamp: it must be the brightest thing out of doors)
const float STORM_SKY_FULL = 0.3;   // up to this share of the picture the sky gets the whole lift; past it the lift thins (same light in total)
uniform vec3 uStormKey;    // x..y = luminance above which a pixel GIVES light and keeps it (HDR emitters); z = rim width, px at 720 lines
uniform sampler2D tDebug; uniform float uDebug;   // 1 = G-buffer normals, 2 = G-buffer distance, 3 = ink mask alpha
varying vec2 vUv;
${P}
${N}
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
#ifdef FXAA
// Edge anti-aliasing (the scene is drawn into an off-screen HDR target, so the canvas's own MSAA never
// sees it). Classic 9-tap FXAA on the encoded picture (a perceptual luma for free); flat areas leave
// after 5 taps. Runs BEFORE the paper grain, so hull edges and ink lines come out smooth and the tooth
// of the paper stays crisp.
vec3 aaTap(vec2 uv){ return min(max(texture2D(tDiffuse, uv).rgb, 0.0), vec3(2.2)); }
float aaLuma(vec3 c){ return dot(min(c, 1.0), LUMA); }
vec3 aa(vec2 uv){
  vec2 px = 1.0 / uRes;
  vec3 M = aaTap(uv);
  float lM = aaLuma(M);
  float lNW = aaLuma(aaTap(uv + vec2(-px.x, -px.y))), lNE = aaLuma(aaTap(uv + vec2(px.x, -px.y)));
  float lSW = aaLuma(aaTap(uv + vec2(-px.x, px.y))), lSE = aaLuma(aaTap(uv + px));
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (lMax - lMin < max(0.035, lMax * 0.14)) return M;
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -6.0, 6.0) * px;
  vec3 A = 0.5 * (aaTap(uv + dir * (1.0 / 3.0 - 0.5)) + aaTap(uv + dir * (2.0 / 3.0 - 0.5)));
  vec3 B = A * 0.5 + 0.25 * (aaTap(uv - dir * 0.5) + aaTap(uv + dir * 0.5));
  float lB = aaLuma(B);
  return (lB < lMin || lB > lMax) ? A : B;
}
#endif
void main(){
  if (uDebug > 0.5) {
    vec4 g = texture2D(tDebug, vUv);
    vec3 d = uDebug < 1.5 ? vec3(g.xy * 0.5 + 0.5, g.a) : uDebug < 2.5 ? vec3(fract(1.0 / g.z), 1.0 / g.z / 30.0, g.a) : vec3(g.a);
    gl_FragColor = vec4(d, 1.0); return;
  }
  float asp = uRes.x / uRes.y;
  vec2 cuv = vUv - 0.5;
  vec2 uv = 0.5 + cuv * (1.0 - uScare * 0.05) + uWeave;
  float glint = 0.0;

  // underwater: slow sine wobble + rising bubbles that lens the picture
  if (uUnder > 0.002) {
    float t = uTime;
    uv += vec2(sin(uv.y * 11.0 + t * 1.3) + 0.5 * sin(uv.y * 23.0 - t * 0.9), cos(uv.x * 9.0 + t * 1.1)) * 0.0045 * uUnder;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float sp = 0.10 + 0.08 * hash(vec2(fi, 1.3));
      float ph = t * sp + hash(vec2(fi, 7.1));
      float life = floor(ph); ph = fract(ph);
      vec2 bc = vec2(0.06 + 0.88 * hash(vec2(fi + 0.5, life)) + sin(t * 2.0 + fi * 2.4) * 0.012, ph * 1.3 - 0.15);
      float br = 0.02 + 0.035 * hash(vec2(life, fi + 3.0));
      vec2 d = (uv - bc) * vec2(asp, 1.0);
      float r = length(d) / br;
      if (r < 1.0) {
        uv -= d / vec2(asp, 1.0) * (1.0 - r * r) * 0.6 * uUnder;
        glint += (smoothstep(0.72, 0.96, r) * 0.10 + smoothstep(0.30, 0.0, length(d / br - vec2(-0.38, 0.38))) * 0.35) * uUnder;
      }
    }
  }

  // splash: a ripple ring, then drops running down the lens
  if (uSplash.w > 0.5) {
    float age = uSplash.x, st = uSplash.y, seed = uSplash.z;
    float rp = age / 0.45;
    if (rp < 1.0) {
      vec2 d = cuv * vec2(asp, 1.0); float r = length(d);
      float ring = sin((r - rp * 0.95) * 42.0) * exp(-abs(r - rp * 0.95) * 9.0) * (1.0 - rp);
      uv += normalize(d + 1e-5) / vec2(asp, 1.0) * ring * 0.022 * st;
      glint += max(ring, 0.0) * 0.10 * st;
    }
    float fade = 1.0 - smoothstep(1.0, 1.5, age);
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float h1 = hash(vec2(fi, seed)), h2 = hash(vec2(seed + 3.1, fi + 5.0)), h3 = hash(vec2(fi * 1.7 + 2.0, seed * 0.37));
      float x = (fi + 0.15 + 0.7 * h1) / 8.0 + sin(age * 3.0 + fi * 1.9) * 0.004;
      float y0 = 1.02 - 0.55 * h2;
      float y = y0 - (0.10 + 0.34 * h3) * age - 0.22 * h3 * age * age;
      float rad = (0.016 + 0.020 * h2) * mix(0.7, 1.0, min(st, 1.0)) * fade;
      vec2 d = (uv - vec2(x, y)) * vec2(asp, 0.72);
      float r = length(d) / max(rad, 1e-4);
      if (r < 1.0) {
        uv -= d / vec2(asp, 0.72) * (1.0 - r * r) * 0.7;
        glint += (smoothstep(0.70, 0.97, r) * 0.12 + smoothstep(0.32, 0.0, length(d / rad - vec2(-0.35, 0.35))) * 0.45) * fade;
      } else if (abs(d.x) < rad * 0.33 && uv.y > y && uv.y < y0) {
        float tr = (1.0 - (uv.y - y) / max(y0 - y, 1e-3));            // the wet trail it leaves
        uv.x += d.x / asp * 0.5 * tr;
        glint += 0.035 * tr * fade;
      }
    }
  }

  // sample (three taps only while a chromatic kick is running)
  vec3 c;
  float ca = uScare * 0.016 + uUnder * 0.0015;
  if (ca > 0.0002) {
    vec2 dir = uv - 0.5;
    c = vec3(texture2D(tDiffuse, uv + dir * ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - dir * ca).b);
  } else {
#ifdef FXAA
    c = aa(uv);
#else
    c = texture2D(tDiffuse, uv).rgb;
#endif
  }
  c = toLin(max(c, 0.0));
  // THE LIGHTNING DRAWING. A 1969 strike is two drawings: in the second, whatever GIVES light keeps it (the sky and
  // the panes, which the storm's owner has just turned white-blue; flames; walls right by a lamp) and everything else
  // drops to its dark silhouette colour, cold, with a rim of light on the edges that face the flash. The ink is
  // already in the picture and only gets darker: every figure stays a readable shape. The one thing that gains
  // light is the open sky, the lamp of the whole drawing, and the more of the picture it fills the less each bit
  // of it is lifted, so the picture as a whole never jumps by much more than a quarter.
  if (uStorm > 0.002) {
    vec4 g = texture2D(tG, uv);
    float l0 = dot(c, LUMA);
    float emit = max(1.0 - g.a, smoothstep(uStormKey.x, uStormKey.y, l0));
    // the rim: the neighbour up-screen and to the left (where the flash comes from) is a step further away. Not
    // against the sky (there the black shape IS the drawing) and never on an ink line (the rim sits inside it).
    vec2 ro = vec2(-0.6, 0.8) * uStormKey.z * clamp(4.0 * g.z, 0.5, 1.4) / vec2(720.0 * asp, 720.0);
    vec4 gn = texture2D(tG, uv + ro);
    float rim = g.a * gn.a * smoothstep(0.10, 0.20, (g.z - gn.z) / max(g.z, 1e-4)) * (1.0 - emit) * smoothstep(0.012, 0.05, l0) * uStormRim.a;
    vec3 d = mix(mix(c, vec3(l0), uStormDark.a) * uStormDark.rgb, c, emit);
    // THE SPILL (round 2: indoors the strike read as a DIP, the room only went dark and the mean fell to 0.8).
    // Whatever lies open to the flash takes its light: floors, table tops, the lids of things, anything that faces
    // UP (uStormUp = the world's up in view space) gets the cold light on its own tone, cut hard like any cel
    // shadow; walls and the sides of figures keep the silhouette colour and the rim. Up-facing only, because the
    // G-buffer's normals are rebuilt from depth: on a flat floor they are exact, on a face they are facets. The
    // light is about 1.5 x the surface's own tone, so a picture that is all floor gains about a sixth (measured 1.13).
    // (Without G-buffer normals, low quality, every normal faces the lens and only a floor seen from above is lit.)
    vec3 fn = vec3(g.xy, sqrt(max(0.0, 1.0 - dot(g.xy, g.xy))));
    float share = 0.0;        // how much of the picture is sky: 16 taps of the G-buffer, the same for every pixel
    for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) share += 1.0 - texture2D(tG, vec2(0.125 + 0.25 * float(i), 0.125 + 0.25 * float(j))).a;
    share *= 0.0625;
    // indoors there is no sky in the picture to be the lamp: the silhouette print is a touch lighter there, so that
    // with the spill the room's mean stays about where it was instead of dipping
    d *= 1.0 + 0.14 * (1.0 - emit) * (1.0 - min(1.0, share / STORM_SKY_FULL));
    // (out of doors the sky is already the lamp and fills the picture: the ground takes two thirds of the spill, so
    // the yard's strike stays under the 1.3 the eye forgives)
    float lit = smoothstep(0.80, 0.92, dot(fn, uStormUp)) * g.a * (1.0 - emit) * uStormLit.a * (1.0 - 0.35 * min(1.0, share / STORM_SKY_FULL));
    d = mix(d, mix(c, vec3(l0), 0.45) * uStormLit.rgb, lit);
    d = mix(d, uStormRim.rgb, rim);
    if (g.a < 0.999) d = mix(d, uStormSky.rgb, (1.0 - g.a) * uStormSky.a * min(1.0, STORM_SKY_FULL / max(share, 0.02)));
    c = mix(c, d, uStorm);
  }
  c += texture2D(tBloom, uv).rgb * uBloom;

  // pond water in the lens
  c = mix(c, c * vec3(0.26, 1.04, 0.60) + vec3(0.0, 0.034, 0.020), uUnder * 0.85);
  c += glint * vec3(0.72, 1.0, 0.92);
  c *= 1.0 + uFlash;

  // soft shoulder per channel: nothing blows out to white, hues survive the lamps
  c = c / pow(1.0 + pow(c, vec3(4.0)), vec3(0.25));
  // lift / gamma / gain (+ the worn mask's glow in the lift)
  c = pow(c, 1.0 / uGamma) * uGain + (uLift + uTintLift * uTintAmt) * (1.0 - c);
  // saturation
  float l = dot(c, LUMA);
  c = mix(vec3(l), c, uSat);
  // split tone: indigo in the shadows, marmalade in the lights
  c += (1.0 - smoothstep(0.0, 0.22, l)) * uShadow;
  c *= mix(vec3(1.0), vec3(1.06, 1.0, 0.92), smoothstep(0.35, 0.9, l));
  // the outfit's own grade
  c = mix(c, c * uTint, 0.20 * uTintAmt);
  // Vanish: the world drains to a ghost-blue monochrome
  l = dot(c, LUMA);
  c = mix(c, mix(vec3(l), c, 0.3) * vec3(0.62, 0.98, 1.22) + vec3(0.0, 0.004, 0.010), uVanish);

  // paper: fixed tooth + fibres; the cel on top flickers a hair at 6 fps
  vec2 q = gl_FragCoord.xy / uGrainScale;
  // (smooth noise only: hard 1.5 px cells alternate 1 px / 2 px wide and show up as a faint screen-door lattice)
  float tooth = vnoise(q * 0.9 + 17.0) * 0.7 + vnoise(q / 3.0) * 0.4 - 0.05;
  float fibre = vnoise(vec2(q.x / 60.0, q.y / 2.5));
  float flick = hash(vec2(floor(uTime * 6.0), 3.7)) * 0.012;
  float film = (hash(floor(q) + floor(uTime * 12.0) * 17.13) - 0.5) * uFilm;
  c *= 1.0 + (tooth - 0.5) * uGrain + (fibre - 0.5) * uGrain * 0.5 - flick + film;

  // vignette toward indigo, not black
  vec2 v = cuv * vec2(asp * 0.82, 1.0);
  float rad = length(v) * 1.18;
  float vig = min(1.0, smoothstep(uVigIn, 1.0, rad) * uVig);
  c = mix(c, c * uVigCol, vig);
  // peeping: the far corners of the eye-holes fall into shadow (the canvas matte is the player module's; the holes
  // now span most of the screen, so this only shades their outer ends: it used to close in from 0.30)
  c *= 1.0 - uPeep * 0.5 * smoothstep(0.62, 1.08, rad);
  // masked: the corners of your eye-holes lose their colour
  c = mix(c, vec3(dot(c, LUMA)), smoothstep(0.34, 1.04, rad) * 0.45 * uMasked);
  float edge = smoothstep(0.50, 1.12, rad); edge *= edge;
  // coloured edge glows (chase pulse, danger throb, ember, winded)
  c = c * (1.0 - edge * uEdge.a) + uEdge.rgb * edge;
  // dawn is breaking: marmalade light creeps in from screen-right over the last 20 s of the night
  if (uDawn > 0.002) {
    float dk = smoothstep(0.30, 1.05, vUv.x + (vnoise(vec2(vUv.y * 5.0, 2.7)) - 0.5) * 0.08) * uDawn;
    c = mix(c, c * vec3(1.25, 1.0, 0.72) + vec3(1.0, 0.45, 0.10) * 0.5, dk * 0.25);
  }

  // speed streaks: thin cartoon wedges converging on the centre, re-drawn 12×/s
  if (uStreak > 0.002) {
    vec2 p = cuv * vec2(asp, 1.0);
    float a = atan(p.y, p.x) / 6.2831853 * 72.0 + 0.5, r = length(p);
    float cell = floor(a), tick = floor(uTime * 12.0);
    float on = step(0.80, hash(vec2(cell + 0.5, tick)));
    float start = 0.46 + 0.30 * hash(vec2(cell, tick + 9.0));
    float across = abs(fract(a) - 0.5) * 2.0;
    float grow = clamp((r - start) / 0.5, 0.0, 1.0);
    float lineK = on * step(start, r) * (1.0 - smoothstep(grow * 0.42 - 0.10, grow * 0.42, across));
    c = mix(c, vec3(1.0, 0.97, 0.90), lineK * 0.30 * uStreak);
  }

  // iris wipe in the ink colour
  if (uIris > 0.0005) {
    vec2 p = cuv * vec2(asp, 1.0);
    float R = (1.0 - uIris) * 0.5 * length(vec2(asp, 1.0)) * 1.03;
    float px = 1.5 / uRes.y;
    float rr = length(p) + (vnoise(vec2(atan(p.y, p.x) * 2.5, floor(uTime * 8.0))) - 0.5) * 0.014;
    c = mix(c, uInk, smoothstep(R - px, R + px, rr));
  }
  c *= 1.0 - uDim;

  // output: sRGB OETF (no tone-mapping curve: the palette stays saturated) + a static dither against banding
  c = max(c, 0.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  c += (hash(gl_FragCoord.xy * 0.71 + 3.3) + hash(gl_FragCoord.xy * 1.37 + 11.0) - 1.0) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`,ne=2;function z(e,t,n={}){return new d({uniforms:t,vertexShader:M,fragmentShader:e,depthTest:!1,depthWrite:!1,toneMapped:!1,...n})}var B=class extends C{constructor(e,t,n){super(),this.scene=e,this.camera=t,this.needsSwap=!1,this.ink=!0,this.normals=!0,this.inkScale=1,this.inkGain=1.5,this.fog=.022,this.time=0,this.gAfter=!1,this.width=1,this.height=1;let i=n.floatG?p:f;this.gRT=new b(1,1,{type:i,depthBuffer:!1,minFilter:r,magFilter:r,generateMipmaps:!1}),this.gRT.texture.name=`post.gbuffer`,this.maskRT=new b(1,1,{depthBuffer:!1,minFilter:r,magFilter:r,generateMipmaps:!1}),this.maskRT.texture.name=`post.inkMask`,this.gMat=z(F,{tDepth:{value:null},uDepthPx:{value:new y(1,1)},uProjInv:{value:new a},uFar:{value:220}},{defines:{NORMALS:1}}),this.inkMat=z(I,{tG:{value:this.gRT.texture},uGPx:{value:new y(1,1)},uRef:{value:new y(1280,720)},uTexPerRef:{value:1},uTime:{value:0},uFog:{value:.022},uPx:{value:2},uWobble:{value:1.3},uStrength:{value:.92},uBoil:{value:8},uInk:{value:new l(g.ink)}},{defines:{NORMALS:1}});let o=()=>({tMask:{value:this.maskRT.texture},uMaskPx:{value:new y(1,1)},uInk:{value:new l(g.ink).convertLinearToSRGB()},uGain:{value:1}});this.compMat=z(L,o(),{transparent:!0,blending:1}),this.compSoftMat=z(L,o(),{transparent:!0,blending:1,defines:{SOFT:1}}),this.quad=new E(this.gMat)}setNormals(e){if(this.normals!==e){this.normals=e;for(let t of[this.gMat,this.inkMat])e?t.defines.NORMALS=1:delete t.defines.NORMALS,t.needsUpdate=!0}}setSize(e,t){this.width=e,this.height=t;let n=Math.max(1,Math.round(e*this.inkScale)),r=Math.max(1,Math.round(t*this.inkScale));this.gRT.setSize(n,r),this.maskRT.setSize(n,r);let i=this.inkMat.uniforms;i.uGPx.value.set(1/n,1/r),i.uRef.value.set(720*e/t,720),i.uTexPerRef.value=r/720,this.gMat.uniforms.uDepthPx.value.set(1/e,1/t),this.compMat.uniforms.uMaskPx.value.set(1/n,1/r),this.compSoftMat.uniforms.uMaskPx.value.set(1/n,1/r)}render(e,t,n){let{scene:r,camera:i}=this,a=this.renderToScreen?null:n,o=e.autoClear,s=i.layers.mask,c=(s&ne)!==0,l=this.ink&&a!==null&&a.depthTexture;if(i.layers.mask=s&~ne,e.autoClear=!0,e.setRenderTarget(a),e.render(r,i),e.autoClear=!1,l){let t=this.gMat.uniforms;t.tDepth.value=a.depthTexture,t.uProjInv.value.copy(i.projectionMatrixInverse),t.uFar.value=i.far,this.quad.material=this.gMat,e.setRenderTarget(this.gRT),this.quad.render(e);let n=this.inkMat.uniforms;n.uTime.value=this.time,n.uFog.value=this.fog,this.quad.material=this.inkMat,e.setRenderTarget(this.maskRT),this.quad.render(e);let r=this.inkScale>=1?this.compSoftMat:this.compMat;r.uniforms.uGain.value=this.inkScale>=1?this.inkGain:1,this.quad.material=r,e.setRenderTarget(a),this.quad.render(e)}if(c){let t=r.background,n=r.matrixWorldAutoUpdate;r.background=null,r.matrixWorldAutoUpdate=!1,i.layers.mask=ne,e.setRenderTarget(a);try{e.render(r,i)}finally{r.background=t,r.matrixWorldAutoUpdate=n}}l&&c&&this.gAfter&&(this.quad.material=this.gMat,e.setRenderTarget(this.gRT),this.quad.render(e)),i.layers.mask=s,e.autoClear=o}dispose(){this.gRT.dispose(),this.maskRT.dispose(),this.gMat.dispose(),this.inkMat.dispose(),this.compMat.dispose(),this.compSoftMat.dispose(),this.quad.dispose()}},re=class extends j{constructor(...e){super(...e),this.resScale=1,this._w=2,this._h=2,this.materialHighPassFilter.dispose(),this.highPassUniforms={tDiffuse:{value:null},luminosityThreshold:{value:this.threshold},smoothWidth:{value:.01},uKnee:{value:.15},uCeil:{value:3}},this.materialHighPassFilter=z(te,this.highPassUniforms)}setSize(e,t){this._w=e,this._h=t,super.setSize(Math.max(2,e*this.resScale),Math.max(2,t*this.resScale))}setScale(e){e!==this.resScale&&(this.resScale=e,this.setSize(this._w,this._h))}get texture(){return this.renderTargetsHorizontal[0].texture}render(e,t,n){let r=this._fsQuad;this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,r.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),r.render(e);let i=this.renderTargetBright;for(let t=0;t<this.nMips;t++){let n=this.separableBlurMaterials[t];r.material=n,n.uniforms.colorTexture.value=i.texture,n.uniforms.direction.value=j.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[t]),r.render(e),n.uniforms.colorTexture.value=this.renderTargetsHorizontal[t].texture,n.uniforms.direction.value=j.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[t]),r.render(e),i=this.renderTargetsVertical[t]}let a=this.compositeMaterial.uniforms;a.bloomStrength.value=this.strength,a.bloomRadius.value=this.radius,a.bloomTintColors.value=this.bloomTintColors,r.material=this.compositeMaterial,e.setRenderTarget(this.renderTargetsHorizontal[0]),r.render(e)}},ie=class extends C{constructor(){super(),this.material=z(R,{tDiffuse:{value:null},tBloom:{value:null},uBloom:{value:0},uRes:{value:new y(1,1)},uTime:{value:0},uLift:{value:new x(.01,.004,.03)},uShadow:{value:new x(.006,.002,.03)},uGamma:{value:new x(1.04,1,.96)},uGain:{value:new x(1.05,1,.97)},uSat:{value:1.18},uGrain:{value:.085},uFilm:{value:.016},uGrainScale:{value:1},uVig:{value:.62},uVigIn:{value:.42},uVigCol:{value:new x(.3,.26,.55)},uWeave:{value:new y},uInk:{value:new l(g.ink)},uUnder:{value:0},uPeep:{value:0},uMasked:{value:0},uVanish:{value:0},uDim:{value:0},uStreak:{value:0},uTint:{value:new x(1,1,1)},uTintLift:{value:new x},uTintAmt:{value:0},uEdge:{value:new c(0,0,0,0)},uScare:{value:0},uFlash:{value:new x},uIris:{value:0},uSplash:{value:new c(0,0,0,0)},uDawn:{value:0},uStorm:{value:0},tG:{value:null},uStormDark:{value:new c(.26,.37,.8,.55)},uStormRim:{value:new c(.62,.8,1,.9)},uStormSky:{value:new c(.6,.78,1,.4)},uStormLit:{value:new c(1.3,1.62,2.45,.9)},uStormUp:{value:new x(0,1,0)},uStormKey:{value:new x(.85,1.25,6)},tDebug:{value:null},uDebug:{value:0}}),this.material.defines={FXAA:1},this.aa=!0,this.quad=new E(this.material),this.needsSwap=!1}setAA(e){this.aa!==e&&(this.aa=e,e?this.material.defines.FXAA=1:delete this.material.defines.FXAA,this.material.needsUpdate=!0)}setSize(e,t){let n=this.material.uniforms;n.uRes.value.set(e,t),n.uGrainScale.value=Math.max(1,t/900)}render(e,t,n){this.material.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(this.renderToScreen?null:t),this.quad.render(e)}dispose(){this.material.dispose(),this.quad.dispose()}};function ae(e,t=!1){let n=e.extensions,r=e.getContext(),i=typeof WebGL2RenderingContext<`u`&&r instanceof WebGL2RenderingContext,a=!!n.has(`EXT_color_buffer_float`),o=a||!!n.has(`EXT_color_buffer_half_float`);return{webgl2:i,hdr:i&&o,floatG:i&&a&&!t&&!!n.has(`OES_texture_float_linear`)}}function oe(t,n,i,a=!1){let o=ae(t,a);if(!o.webgl2)throw Error(`WebGL2 is required for the cel pipeline`);if(!o.hdr)throw Error(`no renderable half-float colour buffer`);let s=t.getSize(new y),c=t.getPixelRatio(),l=Math.max(1,Math.round(s.x*c)),u=Math.max(1,Math.round(s.y*c)),d=new b(l,u,{type:f,depthTexture:new e(l,u),minFilter:r,magFilter:r,generateMipmaps:!1});d.texture.name=`post.scene`;let p=new k(t,d);for(let e of[p.renderTarget1,p.renderTarget2])e.isXRRenderTarget=!0,e.texture.colorSpace=v;let m=new B(n,i,o),h=new re(new y(l,u),.45,.3,1.15),g=new ie;p.addPass(m),p.addPass(h),p.addPass(g),g.material.uniforms.tBloom.value=h.texture,g.material.uniforms.tG.value=m.gRT.texture;let _=e=>{e.isLight&&e.layers.enable(1)},x=0,S={composer:p,scenePass:m,bloom:h,grade:g,caps:o,syncLights(){n.traverse(_)},render(e){(x<8||x%24==0)&&n.traverse(_),x++,m.time=e,g.material.uniforms.uTime.value=e,g.material.uniforms.uBloom.value=+!!h.enabled;let r=t.info,i=r.autoReset;r.autoReset=!1,r.reset();try{p.render(0)}finally{r.autoReset=i}},setSize(e,t,n){p._pixelRatio=1,p.setSize(Math.max(1,Math.floor(e*n)),Math.max(1,Math.floor(t*n))),p.writeBuffer.setSize(1,1)},thumb(t=64,n=36){let i=new b(t,n,{type:f,depthTexture:new e(t,n),minFilter:r,magFilter:r,generateMipmaps:!1});return i.texture.name=`post.thumb`,i.isXRRenderTarget=!0,i.texture.colorSpace=v,i},selfTest(){let e=t.getContext(),n=t.getRenderTarget(),r=[],i=[p.readBuffer];m.ink&&i.push(m.gRT,m.maskRT);for(let n of i)t.setRenderTarget(n),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE&&r.push(`framebuffer ${n.texture.name||`?`} incomplete`);t.setRenderTarget(n);let a=[g.material];m.ink&&a.push(m.gMat,m.inkMat,m.inkScale>=1?m.compSoftMat:m.compMat);for(let n of a){let i=t.properties.get(n).currentProgram;i&&i.program&&!e.getProgramParameter(i.program,e.LINK_STATUS)&&r.push(`shader failed to link`)}return r.length?r.join(`; `):null},debugView(e=0){let t=g.material.uniforms;t.uDebug.value=e,t.tDebug.value=e===3?m.maskRT.texture:e?m.gRT.texture:null},dispose(){p.dispose(),m.dispose(),h.dispose(),g.dispose()}};return S.setSize(s.x,s.y,c),S}var se=22,V=19,H=8,ce=1.5,U=420,le=.75,ue=`
precision highp float;
uniform sampler2D tDiffuse;   // the small picture, sRGB-encoded HDR (same convention as the big one)
uniform vec2 uRes;            // its size in texels
uniform float uTime, uLift, uPaper, uPrint, uGrain;
uniform vec3 uTone;
varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
vec3 toLin(vec3 e){ return mix(pow((e + 0.055) / 1.055, vec3(2.4)), e / 12.92, vec3(lessThanEqual(e, vec3(0.04045)))); }
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
void main(){
  vec3 c = toLin(max(texture2D(tDiffuse, vUv).rgb, 0.0));
  c *= uLift;                                                   // a small picture needs open shadows
  c = c / pow(1.0 + pow(c, vec3(4.0)), vec3(0.25));             // the film's shoulder
  c = pow(c, 1.0 / vec3(1.04, 1.0, 0.96)) * vec3(1.05, 1.0, 0.97);
  float l = dot(c, LUMA);
  c = mix(vec3(l), c, 1.18);
  c *= mix(vec3(1.0), vec3(1.06, 1.0, 0.92), smoothstep(0.35, 0.9, l));
  // printed on the page: the blacks are ink on paper (never darker than the ink), the whole thing a touch warm
  c = mix(c, c * uTone + vec3(0.012, 0.006, 0.022), uPaper);
  // the page's tooth, a little coarser than the big picture's
  vec2 q = vUv * uRes;
  float tooth = vnoise(q * 0.8 + 31.0) * 0.7 + vnoise(q / 2.5) * 0.4 - 0.05;
  c *= 1.0 + (tooth - 0.5) * uGrain - hash(vec2(floor(uTime * 6.0), 5.1)) * 0.012;
  // the frame's shadow on the picture: top and left, like a cel under a matte
  vec2 e = min(vUv, 1.0 - vUv) * uRes;
  c *= 0.78 + 0.22 * smoothstep(0.0, 9.0, min(e.x, e.y));
  // printing in: the first drawings of a new panel are the bare page with the picture coming up
  c = mix(vec3(0.83, 0.76, 0.58), c, uPrint);
  c = max(c, 0.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  c += (hash(gl_FragCoord.xy * 0.71 + 3.3) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;function de(t,n){let i=t.renderer,a=t.scene,s=new o(46,1.6,.12,70);s.rotation.order=`YXZ`,s.layers.enable(1),s.name=`post:inset`,s.userData.sightDepth=1;let c=null,l=null,u=null,d=null,p=null,m=0,h=0,g=-99,_=-99,S=!1,C=null,w={calls:0,triangles:0,ms:0,draws:0,size:[0,0],deferred:0,frameMs:0,slow:!1},T={last:0,sum:0,n:0},D=-1,O=!0;function ee(){let e=performance.now();T.last>0&&(T.sum+=Math.min(250,e-T.last),T.n++,T.sum>=1e3&&(w.frameMs=T.sum/T.n,w.slow=w.frameMs>(w.slow?V:se),T.sum=0,T.n=0)),T.last=e}let k=()=>Math.min(c&&c.hz||12,w.slow?H:12),A=[],j=new y;function M(t,n,i){if(p||(p=z(ue,{tDiffuse:{value:null},uRes:{value:new y(1,1)},uTime:{value:0},uLift:{value:1.45},uPaper:{value:1},uPrint:{value:1},uGrain:{value:.1},uTone:{value:new x(1.05,1,.9)}}),d=new E(p)),u||(u=new B(a,s,i.caps),u.inkScale=1),l&&m===t&&h===n)return;l&&(l.depthTexture?.dispose(),l.dispose()),m=t,h=n,l=new b(t,n,{type:f,depthTexture:new e(t,n),minFilter:r,magFilter:r,generateMipmaps:!1}),l.texture.name=`post.inset`,l.isXRRenderTarget=!0,l.texture.colorSpace=v,u.setSize(t,n);let o=u.inkMat.uniforms,c=.45;o.uRef.value.set(t/c,n/c),o.uTexPerRef.value=c,p.uniforms.uRes.value.set(t,n),w.size=[t,n]}let N=null,P=null,F=null,I=0,L=0;function te(e,t){P||(P=z(`precision highp float; uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb, 1.0); }`,{tDiffuse:{value:null}}),F=new E(P)),!(N&&I===e&&L===t)&&(N&&N.dispose(),I=e,L=t,N=new b(e,t,{depthBuffer:!0,minFilter:r,magFilter:r,generateMipmaps:!1}),N.texture.name=`post.inset.plain`,N.isXRRenderTarget=!0,N.texture.colorSpace=v,w.size=[e,t])}function R(e){for(let t=0;t<e.length;t++){let n=e[t];n.userData.ownLens===!0?n.visible&&(n.visible=!1,A.push(n)):n.isCamera&&n.children.length&&R(n.children)}}function ne(){A.length=0,R(a.children)}function re(){for(let e=0;e<A.length;e++)A[e].visible=!0;A.length=0}function ie(e){let n=performance.now(),r=i.info,o=r.autoReset,c=r.render.calls,d=r.render.triangles;r.autoReset=!1,ne();let f=t.world&&t.world.lendLights?(t.world.lendLights(s.position.x,s.position.y,s.position.z),!0):!1;try{if(s.updateMatrixWorld(),e){let n=e.scenePass,r=t.post.params,a=u.inkMat.uniforms;u.time=t.time,u.fog=n.fog,u.inkGain=r.inkGain,u.setNormals(n.normals),a.uStrength.value=r.inkStrength,a.uPx.value=r.inkPx,a.uWobble.value=r.inkWobble*.6,a.uBoil.value=t.settings.reduceMotion?0:r.inkBoil,u.render(i,null,l)}else i.setRenderTarget(N),i.autoClear=!0,i.render(a,s)}finally{re(),f&&t.world.returnLights(),a.onBeforeRender&&a.onBeforeRender(i,a,t.camera,null),w.calls=r.render.calls-c,w.triangles=r.render.triangles-d,w.ms=performance.now()-n,w.draws++,r.autoReset=o}}function ae(){if(ee(),!c||C||!(c.w>4)||!(c.h>4))return;let e=n(),r=!!e&&t.post.enabled!==!1,a=i.getSize(j),o=a.x,s=a.y,u=i.getRenderTarget(),f=i.autoClear;try{let n=c.ph||c.h,a=c.pw||c.w,o=Math.min(i.getPixelRatio(),ce,U/Math.max(1,n),c.maxW>0?c.maxW/Math.max(1,a):9,c.maxH>0?c.maxH/Math.max(1,n):9),u=Math.max(16,Math.round(a*o)),f=Math.max(16,Math.round(n*o));r?M(u,f,e):te(u,f);let m=t.time,h=m-_>=1/k()-1e-4||m<_;if(O!==r&&(S=!1,O=r),!S||h&&t.frame-g>=2){let n=r&&!!e.scenePass.gAfter;n&&D<0&&(D=m),n&&m>=D&&m-D<le?w.deferred++:(ie(r?e:null),g=t.frame,_=m,S=!0,D=-1)}if(i.setRenderTarget(null),i.setViewport(c.x,s-c.y-c.h,c.w,c.h),i.setScissor(c.x,s-c.y-c.h,c.w,c.h),i.setScissorTest(!0),r){let e=p.uniforms;e.tDiffuse.value=l.texture,e.uTime.value=t.time,e.uPrint.value=S?c.print===void 0?1:c.print:0,e.uLift.value=t.post.params.insetLift??1.45,i.autoClear=!1,d.render(i)}else S&&(P.uniforms.tDiffuse.value=N.texture,i.autoClear=!1,F.render(i))}catch(e){C=String(e&&e.message||e),console.error(`[post] the inset view failed (the big picture carries on)`,e)}finally{i.setScissorTest(!1),i.setViewport(0,0,o,s),i.setRenderTarget(u),i.autoClear=f}}return{camera:s,set(e){if(!e){c=null,S=!1,D=-1;return}(e!==c||e.cut)&&(S=!1,e.cut=!1,D=-1),c=e},get active(){return!!c&&!C},draw:ae,stats(){return{...w,active:!!c,failed:C,hz:c?k():0}},dispose(){l&&(l.depthTexture?.dispose(),l.dispose()),u&&u.dispose(),p&&p.dispose(),d&&d.dispose(),N&&N.dispose(),P&&P.dispose(),F&&F.dispose(),l=u=p=d=N=P=F=null}}}var fe=new u,pe={high:{dpr:2,normals:!0,inkScale:1,bloom:!0,bloomScale:1,aa:!0},medium:{dpr:1.5,normals:!0,inkScale:.5,bloom:!0,bloomScale:.5,aa:!0},low:{dpr:1,normals:!1,inkScale:.5,bloom:!1,bloomScale:.5,aa:!1}},me=[`high`,`medium`,`low`],he={high:14e5,medium:1e6,low:1e6},ge={scare:.2,boo:.1,danger:.7,swap:.35,splash:1.5,lightning:.2},_e={scare:.05,boo:.05,danger:.15,swap:.05,splash:.4,lightning:.05},W=e=>e>0?e<1?e:1:0,G=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),K=e=>{let t=new l(e);return[t.r,t.g,t.b]},ve=Math.PI*2;function q(e){let t=e.renderer,n=e.scene,r=e.camera,i=()=>t.render(n,r),a=e.post.look;for(let e of[`watched`,`chase`,`underwater`,`peep`,`masked`,`vanish`,`armor`,`speed`,`dim`,`heat`,`winded`,`dawn`,`danger`,`storm`])typeof a[e]!=`number`&&(a[e]=0);if(t.toneMapping=0,e.touch){let t=e.settings.quality;e.settings.quality=me.includes(e.settings.touchQuality)?e.settings.touchQuality:`medium`,Object.defineProperty(e.settings,"toJSON",{value(){return{...this,quality:t}}})}let o=e.post={quality:me.includes(e.settings.quality)?e.settings.quality:`high`,autoStepped:0,mode:`cel`,enabled:!0,look:a,auto:{chase:!0,underwater:!0,peep:!0,mask:!0,vanish:!0,speed:!0,case90:!0,winded:!0,book:!0,dawn:!0,close:!0,events:!0,quality:!e.test},params:{inkStrength:.92,inkPx:2.8,inkGain:1.5,inkWobble:1.3,inkBoil:8,bloomStrength:.45,bloomRadius:.3,bloomThreshold:1.15,bloomKnee:.15,bloomCeil:2,stormDark:[.26,.37,.8,.55],stormRim:[.62,.8,1,1],stormSky:[.6,.78,1,.4],stormKey:[.85,1.25,8],stormLit:[1.3,1.62,2.45,.9],insetLift:1.45,sat:1.18,chaseSat:1.3,vig:.62,chaseVig:.75,grain:.085,film:.016,weave:.4,lift:.25},pipeline:null,setInset(e){D.set(e)},get insetCamera(){return D.camera},insetStats(){return D.stats()},warmTarget(){return w?w.thumb():null},warm(){J()},setQuality(e,t){ue(e,t)},pulse(e,t=1){V(e,t)},snap(){ae=!0},hold(e,t){if(e===void 0)for(let e in u)u[e]=-1;else e in u&&(u[e]=t??-1)},state(){let e=t.getSize(new y);return{mode:o.mode,quality:o.quality,autoStepped:o.autoStepped,css:[e.x,e.y],pixelRatio:t.getPixelRatio(),look:{...s},tint:+s.tint.toFixed(3),calls:j,triangles:M,frames:k,caps:w?w.caps:null,failed:T,updateError:E}}},s={watched:0,chase:0,underwater:0,peep:0,masked:0,vanish:0,speed:0,dim:0,heat:0,winded:0,dawn:0,danger:0,tint:0},c={scare:{t0:-99,k:0},boo:{t0:-99,k:0},danger:{t0:-99,k:0},swap:{t0:-99,k:0},splash:{t0:-99,k:0},lightning:{t0:-99,k:0}},u={scare:-1,boo:-1,danger:-1,swap:-1,splash:-1,lightning:-1},d=new x(1,1,1),f=new x(1,1,1),p=new x,m=new x,h={},g=K(`#d43f8d`),_=K(`#ff3526`),v=K(e.PAL.ember),b=K(e.PAL.bone),S=[.3,.26,.55],C=[.1,.07,.26],w=null,T=null,E=null,D=de(e,()=>w),O=()=>{i(),D.draw()},ee=e.time,k=0,A=2,j=0,M=0,N=e.settings.quality,P=window.devicePixelRatio||1,F=e.settings.quality,I=0,L=performance.now()/1e3,te=L+6,R=!1,ne=e.touch?24:40,z=!1,B=-99,re=!1,ie=1,ae=!1;function se(t){if(h[t])return h[t];let n=e.cfg.MASKS?.[t]?.glow||`#ffffff`,r=new l(n),i=Math.max(.05,.2126*r.r+.7152*r.g+.0722*r.b),a=e=>Math.max(.55,Math.min(1.6,e/i)),o=new x(a(r.r),a(r.g),a(r.b));return o.lift=new x(r.r,r.g,r.b).multiplyScalar(.018),h[t]=o}function V(t,n=1){let r=c[t];if(!r)return;let i=e.time,a=i-r.t0,o=Math.max(0,Math.min(2,+n||0));if(a>=0&&a<_e[t]){r.k=Math.max(r.k,o);return}if(t===`swap`){if(a<ge.swap)return;B=i}t===`splash`&&(ie=1+(ie*7.31+3.7)%97),r.t0=i,r.k=o}function H(e,t){if(u[e]>=0)return Math.min(.9999,u[e]);let n=(t-c[e].t0)/ge[e];return n>=0&&n<1?n:-1}function ce(){let n=pe[o.quality],r=e.touch?le(n):Math.min(window.devicePixelRatio||1,n.dpr);if(Math.abs(t.getPixelRatio()-r)>.001&&t.setPixelRatio(r),!w)return;let i=w.scenePass;i.ink=!0,i.inkScale=n.inkScale,i.setNormals(n.normals),w.bloom.enabled=n.bloom,w.bloom.resScale=n.bloomScale,w.grade.setAA(n.aa);let a=t.getSize(U);w.setSize(a.x,a.y,r),A=k+2}let U=new y;function le(e){let n=t.getSize(U);return Math.min(window.devicePixelRatio||1,e.dpr,Math.max(1,Math.sqrt(he[o.quality]/Math.max(1,n.x*n.y))))}function ue(t,n){if(!me.includes(t))return;let r=o.quality,i=!!(n&&n.auto);if(!i){if(t===F&&o.autoStepped>0&&!R)return;t!==F&&o.autoStepped>0&&(R=!0),e.touch&&t!==F&&(e.settings.touchQuality=t),F=t}t===r&&w&&w._applied===t||(o.quality=t,ce(),w&&(w._applied=t),t!==r&&e.bus.emit(`post:quality`,{quality:t,from:r,auto:i}))}function q(n){T=String(n&&n.message?n.message:n),o.mode=`plain`,console.warn(`[post] cel pipeline unavailable, falling back to plain rendering: ${T}`);try{r.layers.enable(1),t.autoClear=!0,t.setRenderTarget(null),w&&w.dispose()}catch{}w=o.pipeline=null,e.renderFrame=O}function ye(t){let r=Math.max(0,t-ee);ee=t;let i=ae?1e3:r;ae=!1;let l=o.params,u=o.auto,h=e.player,y=e.run,x=e.mode;e.settings.quality!==N&&(N=e.settings.quality,ue(N));let T=window.devicePixelRatio||1;T!==P&&(P=T,ce());let E=performance.now()/1e3,D=E-L;L=E,u.quality&&!R&&o.quality!==`low`&&(document.hidden||E<te||x===`boot`?I=0:(e.fpsAvg||60)<ne?(I+=Math.min(D,.25),I>=4&&(I=0,te=E+3,o.autoStepped++,ue(me[me.indexOf(o.quality)+1],{auto:!0}))):I=0);let O=x===`build`||x===`night`,k=O||x===`cutscene`,A=0,j=0,M=0,F=0,B=0,oe=0,U=0,le=0,de=0,pe=0,he=W(a.dim),_e=0,K=0;if(k&&(A=W(a.watched),j=W(a.chase),M=W(a.underwater),F=W(a.peep),F=Math.max(F,W(a.armor)*.55),B=W(a.masked),oe=W(a.vanish),U=W(a.speed),le=W(a.heat),de=W(a.winded),_e=W(a.dawn),K=W(a.danger)),O&&h){if(u.chase&&x===`night`&&y&&!y.ended&&y.chasing>0&&(j=1),u.underwater&&h.hidden&&h.hideKind===`water`&&(M=1),u.peep&&h.peeping&&(F=1),u.vanish&&h.hidden&&h.hideKind===`vanish`&&(oe=1),u.speed&&(h.sprinting&&h.moving||h.headAway)&&(U=Math.max(U,.6)),u.case90&&x===`night`&&y&&!y.ended&&y.case>=90&&(le=1),u.winded&&(h.stamina<=.01?re=!0:h.stamina>=.25&&(re=!1),re&&(de=1)),u.book&&e.items.open&&(he=1),x===`night`&&y&&!y.ended&&(u.dawn&&y.duration-y.t<20&&(_e=Math.max(_e,W(1-(y.duration-y.t)/20))),u.close&&y.chasing>0&&!h.hidden)){let t=e.npcs,n=h.pos.x,r=h.pos.z;for(let e=0;e<t.length;e++){let i=t[e];if(i.chasing&&i.alive&&(i.pos.x-n)**2+(i.pos.z-r)**2<9){K=1;break}}}if(u.mask&&h.mask){B=1,pe=1;let e=se(h.mask);f.copy(e),m.copy(e.lift)}u.events&&h.changing&&!z&&V(`swap`,1),z=!!h.changing}if(s.watched=G(s.watched,A,6,i),s.chase=G(s.chase,j,10,i),s.underwater=G(s.underwater,M,7,i),s.peep=G(s.peep,F,9,i),s.masked=G(s.masked,B,5,i),s.vanish=G(s.vanish,oe,8,i),s.speed=G(s.speed,U,8,i),s.dim=G(s.dim,he,10,i),s.dawn=G(s.dawn,_e,3,i),s.danger=G(s.danger,K,8,i),s.heat=G(s.heat,le,2,i),s.winded=G(s.winded,de,6,i),s.tint=G(s.tint,pe,5,i),s.tint<.02)d.copy(f),p.copy(m);else{let e=1-Math.exp(-6*i);d.lerp(f,e),p.lerp(m,e)}if(!w)return;let q=w.scenePass,ye=q.inkMat.uniforms,J=w.grade.material.uniforms,be=!!e.settings.reduceMotion;ye.uStrength.value=l.inkStrength,ye.uPx.value=l.inkPx,ye.uWobble.value=l.inkWobble,ye.uBoil.value=be?0:l.inkBoil,q.inkGain=l.inkGain;let xe=n.fog;q.fog=xe?xe.isFogExp2?xe.density:1.2/Math.max(1,xe.far):0,w.bloom.strength=l.bloomStrength,w.bloom.radius=l.bloomRadius,w.bloom.threshold=l.bloomThreshold,w.bloom.highPassUniforms.uKnee.value=l.bloomKnee,w.bloom.highPassUniforms.uCeil.value=l.bloomCeil;let Y=.5+.5*Math.sin(t*ve*1.15);J.uSat.value=l.sat+(l.chaseSat-l.sat)*s.chase,J.uLift.value.set(.01*l.lift,.004*l.lift,.03*l.lift),J.uShadow.value.set(.006*l.lift,.002*l.lift,.03*l.lift),J.uGrain.value=l.grain,J.uFilm.value=l.film,J.uVig.value=l.vig+(l.chaseVig-l.vig)*s.chase+s.watched*(.3+.16*Y)+s.peep*.15,J.uVigIn.value=.42-s.watched*(.2+.1*Y)-s.peep*.04;let X=J.uVigCol.value,Se=Math.max(s.watched,s.peep);X.set(S[0]+(C[0]-S[0])*Se,S[1]+(C[1]-S[1])*Se,S[2]+(C[2]-S[2])*Se),J.uUnder.value=s.underwater,J.uPeep.value=s.peep,J.uMasked.value=s.masked,J.uVanish.value=s.vanish,J.uDim.value=s.dim*.25,J.uDawn.value=s.dawn,J.uStreak.value=Math.max(s.chase*.85,s.speed),J.uTint.value.copy(d),J.uTintLift.value.copy(p).multiplyScalar(l.lift),J.uTintAmt.value=s.tint;let Ce=J.uRes.value,we=(be?0:l.weave)*Ce.y/720;J.uWeave.value.set((Math.sin(t*2.1)*.6+Math.sin(t*5.3+1.7)*.4)*we/Ce.x,(Math.sin(t*1.7+.4)*.6+Math.sin(t*4.1)*.4)*we/Ce.y);let Z=H(`scare`,t);J.uScare.value=Z<0?0:(1-Z)*(1-Z)*Math.min(1.6,c.scare.k||1);let Te=0,Ee=0,De=0;if(Z=H(`boo`,t),Z>=0){let e=.08*(1-Z)*(c.boo.k||1);Te+=e,Ee+=e,De+=e}let Oe=W(a.storm);if(Z=H(`lightning`,t),Z>=0){let e=Z*ge.lightning,t=Math.min(1,c.lightning.k||1);Oe=Math.max(Oe,t*(be?.3*Math.sin(Math.PI*Z)**2:e<=.075?1:e>.15&&e<=.19?.6:0))}if(J.uStorm.value=Oe,q.gAfter=Oe>.002,J.uStormDark.value.fromArray(l.stormDark),J.uStormRim.value.fromArray(l.stormRim),J.uStormSky.value.fromArray(l.stormSky),J.uStormLit.value.fromArray(l.stormLit),Oe>.002&&J.uStormUp.value.set(0,1,0).applyQuaternion(fe.copy(e.camera.quaternion).invert()),J.uStormKey.value.fromArray(l.stormKey),Z=H(`swap`,t),Z<0)J.uIris.value=0;else{let e=Math.min(1,1.25*(1-Math.abs(2*Z-1)));J.uIris.value=e*e*(3-2*e)}if(Z=H(`splash`,t),Z<0)J.uSplash.value.w=0;else{let e=Z*ge.splash,t=c.splash.k||1;if(J.uSplash.value.set(e,t,ie,1),e<.14){let n=(1-e/.14)*.4*Math.min(1,t);Te+=.3*n,Ee+=.9*n,De+=.8*n}}J.uFlash.value.set(Te,Ee,De);let ke=0,Ae=0,je=0,Q=0,$;if(s.chase>.002&&($=s.chase*(.2+.22*(.5+.5*Math.sin(t*ve*2.6))),ke+=g[0]*$,Ae+=g[1]*$,je+=g[2]*$,Q+=$),Z=H(`danger`,t),Z>=0&&($=.62*(Z<.22?Z/.22:(1-(Z-.22)/.78)**2)*Math.min(1.4,c.danger.k||1),ke+=_[0]*$,Ae+=_[1]*$,je+=_[2]*$,Q+=$),s.danger>.002){let e=Math.max(0,Math.sin(t*ve*2.2))**2;$=s.danger*(.22+.36*e),ke+=_[0]*$,Ae+=_[1]*$,je+=_[2]*$,Q+=$}s.heat>.002&&($=s.heat*.2,ke+=v[0]*$,Ae+=v[1]*$,je+=v[2]*$,Q+=$),s.winded>.002&&($=s.winded*(.1+.22*(.5+.5*Math.sin(t*ve*2))),ke+=b[0]*$,Ae+=b[1]*$,je+=b[2]*$,Q+=$),J.uEdge.value.set(ke,Ae,je,Math.min(.9,Q))}function J(){if(!w)return;let e=w.scenePass,t=e.normals,n=e.inkScale,r=w.grade.aa;try{e.setNormals(!t),e.inkScale=n>=1?.5:1,w.grade.setAA(!r),D.set({x:0,y:0,w:64,h:40}),be()}finally{e.setNormals(t),e.inkScale=n,w.grade.setAA(r),D.set(null)}}function be(){if(!w||!o.enabled){O();return}let n=e.time;try{ye(n)}catch(e){E||(E=String(e&&e.message||e),console.error(`[post] look update threw (still rendering)`,e))}try{if(w.render(n),j=t.info.render.calls,M=t.info.render.triangles,k++,k===A){let e=w.selfTest();e&&q(e)}}catch(e){q(e),i()}D.draw()}try{if(e.params.get(`postfail`))throw Error(`forced by ?postfail (QA: exercises the plain-rendering fallback)`);w=o.pipeline=oe(t,n,r,e.touch)}catch(e){q(e),ce();return}let xe=e.params.get(`pq`);me.includes(xe)&&(o.quality=F=xe,o.auto.quality=!1),ce(),w._applied=o.quality,e.resizeHooks.push(()=>{if(e.touch)ce();else if(w){let e=t.getSize(U);w.setSize(e.x,e.y,t.getPixelRatio())}}),e.renderFrame=be;let Y=e.EV,X=(t,n)=>e.bus.on(t,e=>{o.auto.events&&n(e||{})});X(Y.BOO,e=>{if(e.feeble)return;let t=e.whiff?[]:e.hits||[],n=.25;if(t.length){n=e.surprise?1:.6;for(let e of t)e&&e.surprise&&(n=1)}V(`boo`,t.length?1:.4),V(`scare`,n)}),X(Y.MASK_CHANGE,t=>{e.time-B>1&&e.mode!==`boot`&&e.mode!==`title`&&V(`swap`,1),t.witnesses&&t.witnesses.length&&V(`danger`,1.2)});let Se=!1;X(Y.PLAYER_HIDE,e=>{let t=!!e.hidden&&e.kind===`water`;t?V(`splash`,.5):Se&&!e.hidden&&V(`splash`,1),Se=t}),X(Y.CAUGHT,()=>{V(`scare`,1.4),V(`danger`,1.2)}),X(Y.CHASE_START,()=>V(`scare`,.45)),X(Y.CASE,e=>{e.delta>=8&&V(`danger`,Math.min(1.2,.45+e.delta/40))});let Ce=()=>{for(let e in c)c[e].t0=-99;re=!1,Se=!1,z=!1};e.bus.on(Y.BUILD_START,Ce),e.bus.on(Y.MODE,e=>{(e.mode===`title`||e.mode===`results`)&&Ce()})}export{q as init};