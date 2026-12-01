import{An as e,Bt as t,C as n,Ct as r,D as i,Dn as a,Dt as o,E as s,Et as c,G as l,H as u,In as d,Jn as f,Jt as p,Mt as m,Nt as h,Ot as g,P as _,Rn as v,T as y,Tt as b,U as x,V as S,Xn as C,Zn as w,_t as T,ar as E,bt as D,c as O,ct as ee,dr as k,et as te,fr as A,g as j,gr as M,h as ne,ht as N,i as re,kt as ie,lt as ae,m as P,nr as F,o as I,p as oe,qt as L,rr as se,s as R,st as ce,u as le,vt as ue,yt as de,zn as z,zt as fe}from"./three.core-BwAs0rhn.js";import{r as pe}from"./three.module-BmZ1QH7N.js";import{n as me,t as he}from"./GLTFLoader-CtD9ha52.js";import{t as ge}from"./pose-B4PbIgsH.js";var B={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},V=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},_e=new m(-1,1,1,-1,0,1),ve=new class extends O{constructor(){super(),this.setAttribute(`position`,new _([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new _([0,2,0,0,2,0],2))}},ye=class{constructor(e){this._mesh=new ue(ve,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,_e)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},be=class extends V{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof z?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=F.clone(e.uniforms),this.material=new z({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ye(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},xe=class extends V{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},Se=class extends V{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Ce=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new k);this._width=n.width,this._height=n.height,t=new M(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:u}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new be(B),this.copyPass.material.blending=0,this.timer=new w}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}xe!==void 0&&(r instanceof xe?n=!0:r instanceof Se&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new k);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},we=class extends V{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new P}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Te={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new P(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`},Ee=class e extends V{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new k(256,256):new k(e.x,e.y),this.clearColor=new P(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new M(i,a,{type:u,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new M(i,a,{type:u,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new M(i,a,{type:u,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=Te;this.highPassUniforms=F.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new z({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new k(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new A(1,1,1),new A(1,1,1),new A(1,1,1),new A(1,1,1),new A(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=F.clone(B.uniforms),this.blendMaterial=new z({uniforms:this.copyUniforms,vertexShader:B.vertexShader,fragmentShader:B.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new P,this._oldClearAlpha=1,this._basic=new de,this._fsQuad=new ye(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new k(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new z({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new k(.5,.5)},direction:{value:new k(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new z({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};Ee.BlurDirectionX=new k(1,0),Ee.BlurDirectionY=new k(0,1);var De={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},Oe=class extends V{constructor(){super(),this.isOutputPass=!0,this.uniforms=F.clone(De.uniforms),this.material=new a({name:De.name,uniforms:this.uniforms,vertexShader:De.vertexShader,fragmentShader:De.fragmentShader}),this._fsQuad=new ye(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ne.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},ke={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new k},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new T},cameraProjectionMatrixInverse:{value:new T},cameraWorldMatrix:{value:new T},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new A(-1,-1,-1)},sceneBoxMax:{value:new A(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},H={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},U={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Ae(t=5){let r=Math.floor(t)%2==0?Math.floor(t)+1:Math.floor(t),i=je(r),a=i.length,o=new Uint8Array(a*4);for(let e=0;e<a;++e){let t=i[e],n=2*Math.PI*t/a,r=new A(Math.cos(n),Math.sin(n),0).normalize();o[e*4]=(r.x*.5+.5)*255,o[e*4+1]=(r.y*.5+.5)*255,o[e*4+2]=127,o[e*4+3]=255}let s=new n(o,r,r);return s.wrapS=e,s.wrapT=e,s.needsUpdate=!0,s}function je(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var W={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Me(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new k},cameraProjectionMatrixInverse:{value:new T},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Me(e,t,n){let r=Ne(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Ne(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new A(Math.cos(a),Math.sin(a),o))}return r}var Pe=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,ee=_-C+2*d,k=v-w+2*d,te=g-1+3*d,A=_-1+3*d,j=v-1+3*d,M=c&255,ne=l&255,N=u&255,re=this.perm[M+this.perm[ne+this.perm[N]]]%12,ie=this.perm[M+y+this.perm[ne+b+this.perm[N+x]]]%12,ae=this.perm[M+S+this.perm[ne+C+this.perm[N+w]]]%12,P=this.perm[M+1+this.perm[ne+1+this.perm[N+1]]]%12,F=.6-g*g-_*_-v*v;F<0?r=0:(F*=F,r=F*F*this._dot3(this.grad3[re],g,_,v));let I=.6-T*T-E*E-D*D;I<0?i=0:(I*=I,i=I*I*this._dot3(this.grad3[ie],T,E,D));let oe=.6-O*O-ee*ee-k*k;oe<0?a=0:(oe*=oe,a=oe*oe*this._dot3(this.grad3[ae],O,ee,k));let L=.6-te*te-A*A-j*j;return L<0?o=0:(L*=L,o=L*L*this._dot3(this.grad3[P],te,A,j)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,ee=w>E?16:0,k=T>E?8:0,te=w>D?4:0,A=T>D?2:0,j=+(E>D),M=O+ee+k+te+A+j,ne=+(a[M][0]>=3),N=+(a[M][1]>=3),re=+(a[M][2]>=3),ie=+(a[M][3]>=3),ae=+(a[M][0]>=2),P=+(a[M][1]>=2),F=+(a[M][2]>=2),I=+(a[M][3]>=2),oe=+(a[M][0]>=1),L=+(a[M][1]>=1),se=+(a[M][2]>=1),R=+(a[M][3]>=1),ce=w-ne+c,le=T-N+c,ue=E-re+c,de=D-ie+c,z=w-ae+2*c,fe=T-P+2*c,pe=E-F+2*c,me=D-I+2*c,he=w-oe+3*c,ge=T-L+3*c,B=E-se+3*c,V=D-R+3*c,_e=w-1+4*c,ve=T-1+4*c,ye=E-1+4*c,be=D-1+4*c,xe=h&255,Se=g&255,Ce=_&255,we=v&255,Te=o[xe+o[Se+o[Ce+o[we]]]]%32,Ee=o[xe+ne+o[Se+N+o[Ce+re+o[we+ie]]]]%32,De=o[xe+ae+o[Se+P+o[Ce+F+o[we+I]]]]%32,Oe=o[xe+oe+o[Se+L+o[Ce+se+o[we+R]]]]%32,ke=o[xe+1+o[Se+1+o[Ce+1+o[we+1]]]]%32,H=.6-w*w-T*T-E*E-D*D;H<0?l=0:(H*=H,l=H*H*this._dot4(i[Te],w,T,E,D));let U=.6-ce*ce-le*le-ue*ue-de*de;U<0?u=0:(U*=U,u=U*U*this._dot4(i[Ee],ce,le,ue,de));let Ae=.6-z*z-fe*fe-pe*pe-me*me;Ae<0?d=0:(Ae*=Ae,d=Ae*Ae*this._dot4(i[De],z,fe,pe,me));let je=.6-he*he-ge*ge-B*B-V*V;je<0?f=0:(je*=je,f=je*je*this._dot4(i[Oe],he,ge,B,V));let W=.6-_e*_e-ve*ve-ye*ye-be*be;return W<0?p=0:(W*=W,p=W*W*this._dot4(i[ke],_e,ve,ye,be)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Fe=class t extends V{constructor(e,t,n=512,i=512,a,o,s){super(),this.width=n,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ae(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new M(this.width,this.height,{type:u,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new z({defines:Object.assign({},ke.defines),uniforms:F.clone(ke.uniforms),vertexShader:ke.vertexShader,fragmentShader:ke.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new r,this.normalMaterial.blending=0,this.pdMaterial=new z({defines:Object.assign({},W.defines),uniforms:F.clone(W.uniforms),vertexShader:W.vertexShader,fragmentShader:W.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new z({defines:Object.assign({},H.defines),uniforms:F.clone(H.uniforms),vertexShader:H.vertexShader,fragmentShader:H.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new z({uniforms:F.clone(B.uniforms),vertexShader:B.vertexShader,fragmentShader:B.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new z({uniforms:F.clone(U.uniforms),vertexShader:U.vertexShader,fragmentShader:U.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new ye(null),this._originalClearColor=new P,this.setGBuffer(a?a.depthTexture:void 0,a?a.normalTexture:void 0),o!==void 0&&this.updateGtaoMaterial(o),s!==void 0&&this.updatePdMaterial(s)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let e=new s;e.format=y,e.type=E,this.normalRenderTarget=new M(this.width,this.height,{minFilter:o,magFilter:o,type:u,depthTexture:e})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=+!!this.normalTexture;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Me(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case t.OUTPUT.Off:break;case t.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n);break;case t.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(t=64){let r=new Pe,i=t*t*4,a=new Uint8Array(i);for(let e=0;e<t;e++)for(let n=0;n<t;n++){let i=e,o=n;a[(e*t+n)*4]=(r.noise(i,o)*.5+.5)*255,a[(e*t+n)*4+1]=(r.noise(i+t,o)*.5+.5)*255,a[(e*t+n)*4+2]=(r.noise(i,o+t)*.5+.5)*255,a[(e*t+n)*4+3]=(r.noise(i+t,o+t)*.5+.5)*255}let o=new n(a,t,t,p,se);return o.wrapS=e,o.wrapT=e,o.needsUpdate=!0,o}};Fe.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ie={name:`BokehShader`,defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#include <common>

		varying vec2 vUv;

		uniform sampler2D tColor;
		uniform sampler2D tDepth;

		uniform float maxblur; // max blur amount
		uniform float aperture; // aperture - bigger values for shallower depth of field

		uniform float nearClip;
		uniform float farClip;

		uniform float focus;
		uniform float aspect;

		#include <packing>

		float getDepth( const in vec2 screenPosition ) {
			#if DEPTH_PACKING == 1
			return unpackRGBAToDepth( texture2D( tDepth, screenPosition ) );
			#else
			return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		float getViewZ( const in float depth ) {
			#if PERSPECTIVE_CAMERA == 1
			return perspectiveDepthToViewZ( depth, nearClip, farClip );
			#else
			return orthographicDepthToViewZ( depth, nearClip, farClip );
			#endif
		}


		void main() {

			vec2 aspectcorrect = vec2( 1.0, aspect );

			float viewZ = getViewZ( getDepth( vUv ) );

			float factor = ( focus + viewZ ); // viewZ is <= 0, so this is a difference equation

			vec2 dofblur = vec2 ( clamp( factor * aperture, -maxblur, maxblur ) );

			vec2 dofblur9 = dofblur * 0.9;
			vec2 dofblur7 = dofblur * 0.7;
			vec2 dofblur4 = dofblur * 0.4;

			vec4 col = vec4( 0.0 );

			col += texture2D( tColor, vUv.xy );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur9 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur7 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur4 );

			gl_FragColor = col / 41.0;
			gl_FragColor.a = 1.0;

		}`},Le=class extends V{constructor(e,t,n){super(),this.scene=e,this.camera=t;let r=n.focus===void 0?1:n.focus,i=n.aperture===void 0?.025:n.aperture,a=n.maxblur===void 0?1:n.maxblur;this._renderTargetDepth=new M(1,1,{minFilter:o,magFilter:o,type:u}),this._renderTargetDepth.texture.name=`BokehPass.depth`,this._materialDepth=new D,this._materialDepth.depthPacking=L,this._materialDepth.blending=0;let s=F.clone(Ie.uniforms);s.tDepth.value=this._renderTargetDepth.texture,s.focus.value=r,s.aspect.value=t.aspect,s.aperture.value=i,s.maxblur.value=a,s.nearClip.value=t.near,s.farClip.value=t.far,this.materialBokeh=new z({defines:Object.assign({},Ie.defines),uniforms:s,vertexShader:Ie.vertexShader,fragmentShader:Ie.fragmentShader}),this.uniforms=s,this._fsQuad=new ye(this.materialBokeh),this._oldClearColor=new P}render(e,t,n){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);let r=e.getClearAlpha(),i=e.autoClear;e.autoClear=!1,e.setClearColor(16777215),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=n.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(r),e.autoClear=i}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}},Re={uniforms:{tDiffuse:{value:null},uTime:{value:0},uAberration:{value:0},uRadial:{value:0},uCenter:{value:new k(.5,.5)},uVignette:{value:.55},uSaturation:{value:1.06},uContrast:{value:1},uGrain:{value:.035},uFlash:{value:0},uFlashColor:{value:new P(1,1,1)},uTint:{value:new P(1,1,1)},uInvert:{value:0},uRes:{value:new k(1920,1080)}},vertexShader:`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime, uAberration, uRadial, uVignette, uSaturation, uContrast, uGrain, uFlash, uInvert;
    uniform vec2 uCenter, uRes;
    uniform vec3 uFlashColor, uTint;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec3 tapCA(vec2 uv) {
      vec2 d = uv - 0.5;
      float k = uAberration * (0.35 + dot(d, d) * 3.0);
      return vec3(texture2D(tDiffuse, uv + d * k).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d * k).b);
    }
    void main() {
      vec3 col;
      if (uRadial > 0.0005) {
        col = vec3(0.0);
        vec2 d = vUv - uCenter;
        float j = hash(vUv * uRes + uTime) - 0.5;
        for (int i = 0; i < 12; i++) {
          float s = 1.0 - uRadial * ((float(i) + j) / 12.0);
          col += tapCA(uCenter + d * s);
        }
        col /= 12.0;
      } else {
        col = tapCA(vUv);
      }
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSaturation);
      // The linear contrast grade clips the iris and dark hair to black under a cast shadow.
      // Join it with a quadratic toe whose value and slope match at the knee.
      float offset = max(0.0, 0.2 * (uContrast - 1.0));
      float knee = 4.0 * offset / max(uContrast, 0.0001);
      vec3 toe = clamp(1.0 - col / max(knee, 0.0001), 0.0, 1.0);
      vec3 graded = max(mix(vec3(0.2), col, uContrast) + offset * toe * toe, 0.0);
      if (knee > 0.0 && l < 2.0 * knee) {
        // A separate toe on each channel turns shaded skin orange. Apply the same
        // curve to luminance in the shadows, then blend into the midtone grade.
        float lumaToe = clamp(1.0 - l / knee, 0.0, 1.0);
        float shadowLuma = max(mix(0.2, l, uContrast) + offset * lumaToe * lumaToe, 0.0);
        vec3 shadow = max(col, 0.0) * (shadowLuma / max(l, 1e-8));
        graded = mix(shadow, graded, smoothstep(knee, 2.0 * knee, l));
      }
      col = graded;
      col *= uTint;
      // The impact frame (issue #9). It was a part-negative: over a night scene that lifts the whole screen to a pale
      // grey - a flash, with nothing to read in it. A drawn impact frame is the opposite: ink. What is lit (the blow,
      // the fighters' lit edges, the sparks) goes to hot white and everything else to black, for two frames.
      // (negative uInvert: the old part-negative, for comparing)
      if (uInvert > 0.0) {
        float li = dot(col, vec3(0.2126, 0.7152, 0.0722));
        vec3 ink = mix(vec3(0.012, 0.016, 0.03), vec3(1.7, 1.6, 1.42), smoothstep(0.16, 0.5, li));
        col = mix(col, ink, uInvert);
      } else if (uInvert < 0.0) col = mix(col, vec3(1.6) * (1.0 - clamp(col * 0.9, 0.0, 1.0)) * vec3(0.75, 0.9, 1.1), -uInvert);
      vec2 vd = (vUv - 0.5) * vec2(1.0, 0.82);
      float v = smoothstep(0.92, 0.28, length(vd));
      col *= mix(1.0, v, uVignette);
      col = mix(col, uFlashColor, uFlash);
      float g = hash(vUv * uRes + fract(uTime) * 91.7) - 0.5;
      float grainVisibility = smoothstep(0.0, 0.042, dot(col, vec3(0.2126, 0.7152, 0.0722)));
      col += g * uGrain * (0.25 + l) * grainVisibility;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `},ze=[{scale:1,ao:1,msaa:4,mirror:1},{scale:.86,ao:1,msaa:4,mirror:1},{scale:.74,ao:1,msaa:4,mirror:1},{scale:.74,ao:.5,msaa:4,mirror:.75},{scale:.62,ao:.5,msaa:4,mirror:.75},{scale:.62,ao:0,msaa:2,mirror:.6},{scale:.5,ao:0,msaa:2,mirror:.5},{scale:.4,ao:0,msaa:0,mirror:.5}],Be=new URLSearchParams(location.search).get(`dof`)!==`0`;function Ve(e){return .2126*e.r+.7152*e.g+.0722*e.b}var He=class{canvas;renderer;scene;camera;composer;bloom;bokeh;final;gtao;aux=!1;post={aberration:.0015,radial:0,center:new k(.5,.5),flash:0,flashColor:new P(1,1,1),saturation:.97,contrast:1.14,tint:new P(1,1,1),invert:0,vignette:.55,bloom:+(new URLSearchParams(location.search).get(`bloom`)??.44),ao:1,dof:0,focus:8};width=1;height=1;onMirrorScale=null;mirrorK=1;maxPixels=3686400;baseW=0;baseH=0;tier=0;pinned=!1;paceT=0;ema=16.7;settle=90;slow=0;calm=0;wait=8;trial=0;hold=0;vain=0;vainFrom=0;downFrom=0;emaDown=1e9;time=0;eyeLights=[];setEyeLights(e){this.eyeLights=[],e.traverse(e=>{(e instanceof i||e instanceof x)&&this.eyeLights.push(e)})}adaptPupils(e){if(!this.eyeLights.length)return;let t=0;for(let e of this.eyeLights){if(!e.visible)continue;let n=e instanceof x?(Ve(e.color)+Ve(e.groundColor))*.5:Ve(e.color)*.25;t+=e.intensity*n}let n=N.clamp((1.37/Math.max(.05,t))**.24,.78,1.5),r=this.scene.userData.pupilScale??n;this.scene.userData.pupilScale=N.damp(r,n,n<r?3.8:1.45,e)}constructor(e){this.canvas=e;let t=new pe({canvas:e,antialias:!1,powerPreference:`high-performance`,stencil:!1});t.setPixelRatio(1),t.shadowMap.enabled=!0,t.shadowMap.type=1,t.toneMapping=4,t.toneMappingExposure=1.05,t.outputColorSpace=d,this.renderer=t,this.scene=new v,this.camera=new h(30,16/9,.1,600),this.camera.position.set(0,1.4,8.5);let n=new M(4,4,{type:u,samples:4});this.composer=new Ce(t,n),this.composer.addPass(new we(this.scene,this.camera));let r=new Fe(this.scene,this.camera,4,4);r.output=Fe.OUTPUT.Diffuse,r.copyMaterial.uniforms.visibilityMap={value:r.gtaoMap},r.copyMaterial.uniforms.aoStrength={value:1},r.copyMaterial.fragmentShader=`
      uniform sampler2D tDiffuse, visibilityMap;
      uniform float aoStrength;
      varying vec2 vUv;
      void main() {
        vec4 surface = texture2D(tDiffuse, vUv);
        vec3 visibility = texture2D(visibilityMap, vUv).rgb;
        gl_FragColor = vec4(surface.rgb * mix(vec3(1.0), visibility, aoStrength * clamp(surface.a, 0.0, 1.0)), 1.0);
      }`,r.updateGtaoMaterial({radius:.42,distanceExponent:1,thickness:1.6,scale:1.7,samples:16,distanceFallOff:1,screenSpaceRadius:!1}),r.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,radiusExponent:1,rings:2,samples:12});let i=r,a=i._overrideVisibility.bind(r),o=i._restoreVisibility.bind(r),s=[];i._overrideVisibility=()=>{a(),this.aux=!0,this.scene.traverse(e=>{if(!e.visible)return;let t=e.material,n=!!t&&!Array.isArray(t)&&(t.transparent||t.blending!==1||t.alphaTest>0);(e.userData.noAO||n)&&(e.visible=!1,s.push(e))})},i._restoreVisibility=()=>{for(let e of s)e.visible=!0;s.length=0,this.aux=!1,o()},this.gtao=r,this.composer.addPass(r);let c=new Le(this.scene,this.camera,{focus:8,aperture:0,maxblur:.007}),l=c.render.bind(c);c.render=(...e)=>{let t=[];this.aux=!0,this.scene.traverse(e=>{if(!e.visible)return;let n=e.material;(e.userData.noAO||n&&!Array.isArray(n)&&(n.transparent||n.blending!==1))&&(e.visible=!1,t.push(e))}),l(...e);for(let e of t)e.visible=!0;this.aux=!1},c.enabled=!1,this.bokeh=c,this.composer.addPass(c),this.bloom=new Ee(new k(4,4),this.post.bloom,.6,1),this.composer.addPass(this.bloom),this.final=new be(Re),this.composer.addPass(this.final),this.composer.addPass(new Oe)}resize(e,t,n=Math.min(window.devicePixelRatio||1,2)){let r=e*n,i=t*n,a=Math.sqrt(this.maxPixels/Math.max(1,r*i));a<1&&(r*=a,i*=a),r=Math.max(2,Math.round(r)),i=Math.max(2,Math.round(i)),(r!==this.baseW||i!==this.baseH)&&(this.baseW=r,this.baseH=i,this.apply())}apply(){let e=ze[this.tier],t=this.composer,n=Math.min(1,Math.max(e.scale,Math.sqrt(230400/Math.max(1,this.baseW*this.baseH)))),r=Math.max(2,Math.round(this.baseW*n)),i=Math.max(2,Math.round(this.baseH*n));this.width=r,this.height=i,this.renderer.setSize(r,i,!1),t.renderTarget1.samples!==e.msaa&&(t.renderTarget1.samples=t.renderTarget2.samples=e.msaa,t.renderTarget1.dispose(),t.renderTarget2.dispose()),t.setSize(r,i),e.ao>0&&this.gtao.setSize(Math.max(2,Math.round(r*e.ao)),Math.max(2,Math.round(i*e.ao)));let a=Math.min(1080,Math.max(540,i));this.bloom.setSize(Math.round(a*r/i),a),this.camera.aspect=r/i,this.camera.updateProjectionMatrix(),this.final.uniforms.uRes.value.set(r,i),e.mirror!==this.mirrorK&&(this.mirrorK=e.mirror,this.onMirrorScale?.(e.mirror))}get costTier(){return this.tier}pin(e){this.pinned=!0,this.setTier(e)}unpin(){this.pinned=!1,this.settle=Math.max(this.settle,40),this.slow=0,this.calm=0,this.vain=0,this.emaDown=1e9,this.hold=0}startAt(e,t=this.maxPixels){this.maxPixels=t,this.setTier(e)}setTier(e){e=Math.max(0,Math.min(ze.length-1,e)),e!==this.tier&&(this.tier=e,this.settle=40,this.baseW>0&&this.apply())}idle(e){this.paceT=e,this.settle=Math.max(this.settle,20)}pace(e){if(this.pinned)return;let t=e-this.paceT;if(this.paceT=e,!(t>0)||t>150){this.settle=Math.max(this.settle,30);return}if(this.settle>0){--this.settle===0&&(this.ema=Math.min(t,25));return}this.ema+=(t-this.ema)*.1;let n=t/1e3;if(this.trial=Math.max(0,this.trial-n),this.hold>0)this.hold-=n;else if(this.ema>19.5?(this.slow+=n,this.calm=0):(this.slow=Math.max(0,this.slow-n),this.calm+=n),this.slow>.7){if(this.slow=0,this.trial>0&&(this.wait=Math.min(120,this.wait*3)),this.ema>this.emaDown*.9?(this.vain===0&&(this.vainFrom=this.downFrom),this.vain+=this.tier-this.downFrom):this.vain=0,this.emaDown=this.ema,this.vain>=4){this.vain=0,this.emaDown=1e9,this.hold=45,this.setTier(this.vainFrom);return}this.downFrom=this.tier,this.setTier(this.tier+(this.ema>30?2:1))}else this.tier>0&&this.calm>(this.ema<11.5?Math.min(this.wait,2):this.wait)&&(this.calm=0,this.trial=4,this.vain=0,this.emaDown=1e9,this.setTier(this.tier-1))}render(e){this.time+=e,this.adaptPupils(e);let t=this.final.uniforms,n=this.post;if(t.uTime.value=this.time,t.uAberration.value=n.aberration,t.uRadial.value=n.radial,t.uCenter.value.copy(n.center),t.uFlash.value=n.flash,t.uFlashColor.value.copy(n.flashColor),t.uSaturation.value=n.saturation,t.uContrast.value=n.contrast,t.uTint.value.copy(n.tint),t.uInvert.value=n.invert,t.uVignette.value=n.vignette,this.bloom.strength=n.bloom,this.gtao.enabled=n.ao>.01&&ze[this.tier].ao>0,this.gtao.blendIntensity=n.ao,this.gtao.copyMaterial.uniforms.aoStrength.value=n.ao,this.bokeh.enabled=Be&&n.dof>.02&&ze[this.tier].ao>=1,this.bokeh.enabled){let e=this.bokeh.uniforms;e.focus.value=n.focus,e.aspect.value=this.camera.aspect,e.aperture.value=.0011*n.dof}this.camera.userData.skinAmbientShare=this.gtao.enabled;try{this.composer.render(e)}finally{this.camera.userData.skinAmbientShare=!1}}},Ue={POSITION:[`byte`,`byte normalized`,`unsigned byte`,`unsigned byte normalized`,`short`,`short normalized`,`unsigned short`,`unsigned short normalized`],NORMAL:[`byte normalized`,`short normalized`],TANGENT:[`byte normalized`,`short normalized`],TEXCOORD:[`byte`,`byte normalized`,`unsigned byte`,`short`,`short normalized`,`unsigned short`]},We=class{constructor(){this.textureUtils=null,this.pluginCallbacks=[],this.register(function(e){return new ct(e)}),this.register(function(e){return new lt(e)}),this.register(function(e){return new pt(e)}),this.register(function(e){return new mt(e)}),this.register(function(e){return new ht(e)}),this.register(function(e){return new gt(e)}),this.register(function(e){return new ut(e)}),this.register(function(e){return new dt(e)}),this.register(function(e){return new ft(e)}),this.register(function(e){return new _t(e)}),this.register(function(e){return new vt(e)}),this.register(function(e){return new yt(e)}),this.register(function(e){return new bt(e)}),this.register(function(e){return new xt(e)})}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}setTextureUtils(e){return this.textureUtils=e,this}parse(e,t,n,r){let i=new st,a=[];for(let e=0,t=this.pluginCallbacks.length;e<t;e++)a.push(this.pluginCallbacks[e](i));i.setPlugins(a),i.setTextureUtils(this.textureUtils),i.writeAsync(e,t,r).catch(n)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,r,i,t)})}},G={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,BYTE:5120,UNSIGNED_BYTE:5121,SHORT:5122,UNSIGNED_SHORT:5123,INT:5124,UNSIGNED_INT:5125,FLOAT:5126,ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,NEAREST:9728,LINEAR:9729,NEAREST_MIPMAP_NEAREST:9984,LINEAR_MIPMAP_NEAREST:9985,NEAREST_MIPMAP_LINEAR:9986,LINEAR_MIPMAP_LINEAR:9987,CLAMP_TO_EDGE:33071,MIRRORED_REPEAT:33648,REPEAT:10497},Ge=`KHR_mesh_quantization`,K={};K[o]=G.NEAREST,K[ie]=G.NEAREST_MIPMAP_NEAREST,K[g]=G.NEAREST_MIPMAP_LINEAR,K[ce]=G.LINEAR,K[ae]=G.LINEAR_MIPMAP_NEAREST,K[ee]=G.LINEAR_MIPMAP_LINEAR,K[oe]=G.CLAMP_TO_EDGE,K[e]=G.REPEAT,K[c]=G.MIRRORED_REPEAT;var Ke={scale:`scale`,position:`translation`,quaternion:`rotation`,morphTargetInfluences:`weights`},qe=new P,Je=12,Ye=1179937895,Xe=2,Ze=8,Qe=1313821514,$e=5130562;function q(e,t){return e.length===t.length&&e.every(function(e,n){return e===t[n]})}function et(e){return new TextEncoder().encode(e).buffer}function tt(e){return q(e.elements,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}function nt(e,t,n){let r={min:Array(e.itemSize).fill(1/0),max:Array(e.itemSize).fill(-1/0)};for(let i=t;i<t+n;i++)for(let t=0;t<e.itemSize;t++){let n;e.itemSize>4?n=e.array[i*e.itemSize+t]:(t===0?n=e.getX(i):t===1?n=e.getY(i):t===2?n=e.getZ(i):t===3&&(n=e.getW(i)),e.normalized===!0&&(n=N.normalize(n,e.array))),r.min[t]=Math.min(r.min[t],n),r.max[t]=Math.max(r.max[t],n)}return r}function rt(e){return Math.ceil(e/4)*4}function it(e,t=0){let n=rt(e.byteLength);if(n!==e.byteLength){let r=new Uint8Array(n);if(r.set(new Uint8Array(e)),t!==0)for(let i=e.byteLength;i<n;i++)r[i]=t;return r.buffer}return e}function at(){return typeof document>`u`&&typeof OffscreenCanvas<`u`?new OffscreenCanvas(1,1):document.createElement(`canvas`)}function ot(e,t){if(typeof OffscreenCanvas<`u`&&e instanceof OffscreenCanvas){let n;return t===`image/jpeg`?n=.92:t===`image/webp`&&(n=.8),e.convertToBlob({type:t,quality:n})}return new Promise(n=>e.toBlob(n,t))}var st=class{constructor(){this.plugins=[],this.options={},this.pending=[],this.buffers=[],this.byteOffset=0,this.buffers=[],this.nodeMap=new Map,this.skins=[],this.extensionsUsed={},this.extensionsRequired={},this.uids=new Map,this.uid=0,this.json={asset:{version:`2.0`,generator:`THREE.GLTFExporter r187`}},this.cache={meshes:new Map,attributes:new Map,attributesNormalized:new Map,materials:new Map,textures:new Map,images:new Map,normalMaps:new Map},this.textureUtils=null}setPlugins(e){this.plugins=e}setTextureUtils(e){this.textureUtils=e}async writeAsync(e,t,n={}){this.options=Object.assign({binary:!1,trs:!1,onlyVisible:!0,maxTextureSize:1/0,animations:[],includeCustomExtensions:!1,copyright:null},n),this.options.animations.length>0&&(this.options.trs=!0),await this.processInputAsync(e),await Promise.all(this.pending);let r=this,i=r.buffers,a=r.json;n=r.options;let o=r.extensionsUsed,s=r.extensionsRequired,c=new Blob(i,{type:`application/octet-stream`}),l=Object.keys(o),u=Object.keys(s);if(l.length>0&&(a.extensionsUsed=l),u.length>0&&(a.extensionsRequired=u),a.buffers&&a.buffers.length>0&&(a.buffers[0].byteLength=c.size),n.copyright&&(a.asset.copyright=n.copyright),n.binary===!0){let e=new FileReader;e.readAsArrayBuffer(c),e.onloadend=function(){let n=it(e.result),r=new DataView(new ArrayBuffer(Ze));r.setUint32(0,n.byteLength,!0),r.setUint32(4,$e,!0);let i=it(et(JSON.stringify(a)),32),o=new DataView(new ArrayBuffer(Ze));o.setUint32(0,i.byteLength,!0),o.setUint32(4,Qe,!0);let s=new ArrayBuffer(Je),c=new DataView(s);c.setUint32(0,Ye,!0),c.setUint32(4,Xe,!0);let l=Je+o.byteLength+i.byteLength+r.byteLength+n.byteLength;c.setUint32(8,l,!0);let u=new Blob([s,o,i,r,n],{type:`application/octet-stream`}),d=new FileReader;d.readAsArrayBuffer(u),d.onloadend=function(){t(d.result)}}}else if(a.buffers&&a.buffers.length>0){let e=new FileReader;e.readAsDataURL(c),e.onloadend=function(){let n=e.result;a.buffers[0].uri=n,t(a)}}else t(a)}serializeUserData(e,t){if(Object.keys(e.userData).length===0)return;let n=this.options,r=this.extensionsUsed;try{let i=JSON.parse(JSON.stringify(e.userData));if(n.includeCustomExtensions&&i.gltfExtensions){t.extensions===void 0&&(t.extensions={});for(let e in i.gltfExtensions)t.extensions[e]=i.gltfExtensions[e],r[e]=!0;delete i.gltfExtensions}Object.keys(i).length>0&&(t.extras=i)}catch(t){console.warn(`THREE.GLTFExporter: userData of '`+e.name+`' won't be serialized because of JSON.stringify error - `+t.message)}}getUID(e,t=!1){if(this.uids.has(e)===!1){let t=new Map;t.set(!0,this.uid++),t.set(!1,this.uid++),this.uids.set(e,t)}return this.uids.get(e).get(t)}isNormalizedNormalAttribute(e){if(this.cache.attributesNormalized.has(e))return!1;let t=new A;for(let n=0,r=e.count;n<r;n++)if(Math.abs(t.fromBufferAttribute(e,n).length()-1)>5e-4)return!1;return!0}createNormalizedNormalAttribute(e){let t=this.cache;if(t.attributesNormalized.has(e))return t.attributesNormalized.get(e);let n=e.clone(),r=new A;for(let e=0,t=n.count;e<t;e++)r.fromBufferAttribute(n,e),r.x===0&&r.y===0&&r.z===0?r.setX(1):r.normalize(),n.setXYZ(e,r.x,r.y,r.z);return t.attributesNormalized.set(e,n),n}applyTextureTransform(e,t){let n=!1,r={};(t.offset.x!==0||t.offset.y!==0)&&(r.offset=t.offset.toArray(),n=!0),t.rotation!==0&&(r.rotation=t.rotation,n=!0),(t.repeat.x!==1||t.repeat.y!==1)&&(r.scale=t.repeat.toArray(),n=!0),n&&(e.extensions=e.extensions||{},e.extensions.KHR_texture_transform=r,this.extensionsUsed.KHR_texture_transform=!0)}async buildMetalRoughTextureAsync(e,t){if(e===t)return e;function n(e){return e.colorSpace===`srgb`?function(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}:function(e){return e}}e instanceof j&&(e=await this.decompressTextureAsync(e)),t instanceof j&&(t=await this.decompressTextureAsync(t));let r=e?e.image:null,i=t?t.image:null,a=Math.max(r?r.width:0,i?i.width:0),o=Math.max(r?r.height:0,i?i.height:0),s=at();s.width=a,s.height=o;let c=s.getContext(`2d`,{willReadFrequently:!0});c.fillStyle=`#00ffff`,c.fillRect(0,0,a,o);let l=c.getImageData(0,0,a,o);if(r){c.drawImage(r,0,0,a,o);let t=n(e),i=c.getImageData(0,0,a,o).data;for(let e=2;e<i.length;e+=4)l.data[e]=t(i[e]/256)*256}if(i){c.drawImage(i,0,0,a,o);let e=n(t),r=c.getImageData(0,0,a,o).data;for(let t=1;t<r.length;t+=4)l.data[t]=e(r[t]/256)*256}c.putImageData(l,0,0);let u=(e||t).clone();return u.source=new C(s),u.colorSpace=``,u.channel=(e||t).channel,e&&t&&e.channel!==t.channel&&console.warn(`THREE.GLTFExporter: UV channels for metalnessMap and roughnessMap textures must match.`),console.warn(`THREE.GLTFExporter: Merged metalnessMap and roughnessMap textures.`),u}async buildNormalMapTextureAsync(e,t,n){e instanceof j&&(e=await this.decompressTextureAsync(e));let r=e.image,i=at();i.width=r.width,i.height=r.height;let a=i.getContext(`2d`,{willReadFrequently:!0});a.drawImage(r,0,0,i.width,i.height);let o=a.getImageData(0,0,i.width,i.height),s=o.data;for(let e=0;e<s.length;e+=4)t&&(s[e+0]=255-s[e+0]),n&&(s[e+1]=255-s[e+1]);a.putImageData(o,0,0);let c=e.clone();return c.source=new C(i),c}async decompressTextureAsync(e,t=1/0){if(this.textureUtils===null)throw Error(`THREE.GLTFExporter: setTextureUtils() must be called to process compressed textures.`);return await this.textureUtils.decompress(e,t)}processBuffer(e){let t=this.json,n=this.buffers;return t.buffers||=[{byteLength:0}],n.push(e),0}processBufferView(e,t,n,r,i){let a=this.json;a.bufferViews||=[];let o;switch(t){case G.BYTE:case G.UNSIGNED_BYTE:o=1;break;case G.SHORT:case G.UNSIGNED_SHORT:o=2;break;default:o=4}let s=e.itemSize*o;i===G.ARRAY_BUFFER&&(s=Math.ceil(s/4)*4);let c=rt(r*s),l=new DataView(new ArrayBuffer(c)),u=0;for(let i=n;i<n+r;i++){for(let n=0;n<e.itemSize;n++){let r;e.itemSize>4?r=e.array[i*e.itemSize+n]:(n===0?r=e.getX(i):n===1?r=e.getY(i):n===2?r=e.getZ(i):n===3&&(r=e.getW(i)),e.normalized===!0&&(r=N.normalize(r,e.array))),t===G.FLOAT?l.setFloat32(u,r,!0):t===G.INT?l.setInt32(u,r,!0):t===G.UNSIGNED_INT?l.setUint32(u,r,!0):t===G.SHORT?l.setInt16(u,r,!0):t===G.UNSIGNED_SHORT?l.setUint16(u,r,!0):t===G.BYTE?l.setInt8(u,r):t===G.UNSIGNED_BYTE&&l.setUint8(u,r),u+=o}u%s!==0&&(u+=s-u%s)}let d={buffer:this.processBuffer(l.buffer),byteOffset:this.byteOffset,byteLength:c};return i!==void 0&&(d.target=i),i===G.ARRAY_BUFFER&&(d.byteStride=s),this.byteOffset+=c,a.bufferViews.push(d),{id:a.bufferViews.length-1,byteLength:0}}processBufferViewImage(e){let t=this,n=t.json;return n.bufferViews||=[],new Promise(function(r){let i=new FileReader;i.readAsArrayBuffer(e),i.onloadend=function(){let e=it(i.result),a={buffer:t.processBuffer(e),byteOffset:t.byteOffset,byteLength:e.byteLength};t.byteOffset+=e.byteLength,r(n.bufferViews.push(a)-1)}})}processAccessor(e,t,n,r){let i=this.json,a={1:`SCALAR`,2:`VEC2`,3:`VEC3`,4:`VEC4`,9:`MAT3`,16:`MAT4`},o;if(e.array.constructor===Float32Array)o=G.FLOAT;else if(e.array.constructor===Int32Array)o=G.INT;else if(e.array.constructor===Uint32Array)o=G.UNSIGNED_INT;else if(e.array.constructor===Int16Array)o=G.SHORT;else if(e.array.constructor===Uint16Array)o=G.UNSIGNED_SHORT;else if(e.array.constructor===Int8Array)o=G.BYTE;else if(e.array.constructor===Uint8Array)o=G.UNSIGNED_BYTE;else throw Error(`THREE.GLTFExporter: Unsupported bufferAttribute component type: `+e.array.constructor.name);if(n===void 0&&(n=0),(r===void 0||r===1/0)&&(r=e.count),r===0)return null;let s=nt(e,n,r),c;t!==void 0&&(c=e===t.index?G.ELEMENT_ARRAY_BUFFER:G.ARRAY_BUFFER);let l=this.processBufferView(e,o,n,r,c),u={bufferView:l.id,byteOffset:l.byteOffset,componentType:o,count:r,max:s.max,min:s.min,type:a[e.itemSize]};return e.normalized===!0&&(u.normalized=!0),i.accessors||=[],i.accessors.push(u)-1}processImage(e,t,n,r=`image/png`){if(e!==null){let i=this,a=i.cache,o=i.json,s=i.options,c=i.pending;a.images.has(e)||a.images.set(e,{});let u=a.images.get(e),d=r+`:flipY/`+n.toString();if(u[d]!==void 0)return u[d];o.images||=[];let f={mimeType:r},p=at();p.width=Math.min(e.width,s.maxTextureSize),p.height=Math.min(e.height,s.maxTextureSize);let m=p.getContext(`2d`,{willReadFrequently:!0});if(n===!0&&(m.translate(0,p.height),m.scale(1,-1)),e.data!==void 0){t!==1023&&console.error(`GLTFExporter: Only RGBAFormat is supported.`,t),(e.width>s.maxTextureSize||e.height>s.maxTextureSize)&&console.warn(`GLTFExporter: Image size is bigger than maxTextureSize`,e);let n=new Uint8ClampedArray(e.height*e.width*4);for(let t=0;t<n.length;t+=4)n[t+0]=e.data[t+0],n[t+1]=e.data[t+1],n[t+2]=e.data[t+2],n[t+3]=e.data[t+3];m.putImageData(new ImageData(n,e.width,e.height),0,0)}else if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof OffscreenCanvas<`u`&&e instanceof OffscreenCanvas)m.drawImage(e,0,0,p.width,p.height);else throw Error(`THREE.GLTFExporter: Invalid image type. Use HTMLImageElement, HTMLCanvasElement, ImageBitmap or OffscreenCanvas.`);s.binary===!0?c.push(ot(p,r).then(e=>i.processBufferViewImage(e)).then(e=>{f.bufferView=e})):f.uri=l.getDataURL(p,r);let h=o.images.push(f)-1;return u[d]=h,h}throw Error(`THREE.GLTFExporter: No valid image data found. Unable to process texture.`)}processSampler(e){let t=this.json;t.samplers||=[];let n={magFilter:K[e.magFilter],minFilter:K[e.minFilter],wrapS:K[e.wrapS],wrapT:K[e.wrapT]};return t.samplers.push(n)-1}async processTextureAsync(e){let t=this.options,n=this.cache,r=this.json;if(n.textures.has(e))return n.textures.get(e);r.textures||=[],e instanceof j&&(e=await this.decompressTextureAsync(e,t.maxTextureSize));let i=e.userData.mimeType,a=this.processImage(e.image,e.format,e.flipY,i),o={sampler:this.processSampler(e)};i===`image/webp`?(o.extensions=o.extensions||{},o.extensions.EXT_texture_webp={source:a},this.extensionsUsed.EXT_texture_webp=!0,this.extensionsRequired.EXT_texture_webp=!0):o.source=a,e.name&&(o.name=e.name),await this._invokeAllAsync(async function(t){t.writeTexture&&await t.writeTexture(e,o)});let s=r.textures.push(o)-1;return n.textures.set(e,s),s}async processMaterialAsync(e,t){let n=this.cache,r=this.json,i=t!==void 0&&t.hasAttribute(`tangent`),a=e.normalMap?e.uuid+`:`+i:e.uuid;if(n.materials.has(a))return n.materials.get(a);if(e.isShaderMaterial)return console.warn(`GLTFExporter: THREE.ShaderMaterial not supported.`),null;r.materials||=[];let o={pbrMetallicRoughness:{}};e.isMeshStandardMaterial!==!0&&e.isMeshBasicMaterial!==!0&&console.warn(`GLTFExporter: Use MeshStandardMaterial or MeshBasicMaterial for best results.`);let s=e.color.toArray().concat([e.opacity]);if(q(s,[1,1,1,1])||(o.pbrMetallicRoughness.baseColorFactor=s),e.isMeshStandardMaterial?(o.pbrMetallicRoughness.metallicFactor=e.metalness,o.pbrMetallicRoughness.roughnessFactor=e.roughness):(o.pbrMetallicRoughness.metallicFactor=0,o.pbrMetallicRoughness.roughnessFactor=1),e.metalnessMap||e.roughnessMap){let t=await this.buildMetalRoughTextureAsync(e.metalnessMap,e.roughnessMap),n={index:await this.processTextureAsync(t),texCoord:t.channel};this.applyTextureTransform(n,t),o.pbrMetallicRoughness.metallicRoughnessTexture=n}if(e.map){let t={index:await this.processTextureAsync(e.map),texCoord:e.map.channel};this.applyTextureTransform(t,e.map),o.pbrMetallicRoughness.baseColorTexture=t}if(e.emissive){let t=e.emissive;if(Math.max(t.r,t.g,t.b)>0&&(o.emissiveFactor=e.emissive.toArray()),e.emissiveMap){let t={index:await this.processTextureAsync(e.emissiveMap),texCoord:e.emissiveMap.channel};this.applyTextureTransform(t,e.emissiveMap),o.emissiveTexture=t}}if(e.normalMap){let t=e.normalScale,r=t.x<0,a=i?t.y<0:t.y>0,s=e.normalMap;if(r||a){n.normalMaps.has(e.normalMap)===!1&&n.normalMaps.set(e.normalMap,{});let t=n.normalMaps.get(e.normalMap),i=`${r}:${a}`;t[i]===void 0&&(t[i]=await this.buildNormalMapTextureAsync(e.normalMap,r,a)),s=t[i]}let c={index:await this.processTextureAsync(s),texCoord:e.normalMap.channel};Math.abs(t.x)!==1&&(c.scale=Math.abs(t.x)),this.applyTextureTransform(c,e.normalMap),o.normalTexture=c}if(e.aoMap){let t={index:await this.processTextureAsync(e.aoMap),texCoord:e.aoMap.channel};e.aoMapIntensity!==1&&(t.strength=e.aoMapIntensity),this.applyTextureTransform(t,e.aoMap),o.occlusionTexture=t}e.transparent?o.alphaMode=`BLEND`:e.alphaTest>0&&(o.alphaMode=`MASK`,o.alphaCutoff=e.alphaTest),e.side===2&&(o.doubleSided=!0),e.name!==``&&(o.name=e.name),this.serializeUserData(e,o),await this._invokeAllAsync(async function(t){t.writeMaterialAsync&&await t.writeMaterialAsync(e,o)});let c=r.materials.push(o)-1;return n.materials.set(a,c),c}async processMeshAsync(e){let t=this.cache,n=this.json,r=[e.geometry.uuid];if(Array.isArray(e.material))for(let t=0,n=e.material.length;t<n;t++)r.push(e.material[t].uuid);else r.push(e.material.uuid);let i=r.join(`:`);if(t.meshes.has(i))return t.meshes.get(i);let a=e.geometry,o;o=e.isLineSegments?G.LINES:e.isLineLoop?G.LINE_LOOP:e.isLine?G.LINE_STRIP:e.isPoints?G.POINTS:e.material.wireframe?G.LINES:G.TRIANGLES;let s={},c={},l=[],u=[],d={uv:`TEXCOORD_0`,uv1:`TEXCOORD_1`,uv2:`TEXCOORD_2`,uv3:`TEXCOORD_3`,color:`COLOR_0`,skinWeight:`WEIGHTS_0`,skinIndex:`JOINTS_0`},f=a.getAttribute(`normal`);f!==void 0&&!this.isNormalizedNormalAttribute(f)&&(console.warn(`THREE.GLTFExporter: Creating normalized normal attribute from the non-normalized one.`),a.setAttribute(`normal`,this.createNormalizedNormalAttribute(f)));let p=null;for(let e in a.attributes){if(e.slice(0,5)===`morph`)continue;let n=a.attributes[e];if(e=d[e]||e.toUpperCase(),!/^(POSITION|NORMAL|TANGENT|TEXCOORD_\d+|COLOR_\d+|JOINTS_\d+|WEIGHTS_\d+)$/.test(e)&&!e.startsWith(`_`)&&(e=`_`+e),t.attributes.has(this.getUID(n))){c[e]=t.attributes.get(this.getUID(n));continue}p=null;let r=n.array;e===`JOINTS_0`&&!(r instanceof Uint16Array)&&!(r instanceof Uint8Array)?(console.warn(`GLTFExporter: Attribute "skinIndex" converted to type UNSIGNED_SHORT.`),p=We.Utils.toTypedBufferAttribute(n,Uint16Array)):(r instanceof Uint32Array||r instanceof Int32Array)&&!e.startsWith(`_`)&&(console.warn(`GLTFExporter: Attribute "${e}" converted to type FLOAT.`),p=We.Utils.toTypedBufferAttribute(n,Float32Array));let i=this.processAccessor(p||n,a);i!==null&&(e.startsWith(`_`)||this.detectMeshQuantization(e,n),c[e]=i,t.attributes.set(this.getUID(n),i))}if(f!==void 0&&a.setAttribute(`normal`,f),Object.keys(c).length===0)return null;if(e.morphTargetInfluences!==void 0&&e.morphTargetInfluences.length>0){let n=[],r=[],i={};if(e.morphTargetDictionary!==void 0)for(let t in e.morphTargetDictionary)i[e.morphTargetDictionary[t]]=t;for(let o=0;o<e.morphTargetInfluences.length;++o){let s={},c=!1;for(let e in a.morphAttributes){if(e!==`position`&&e!==`normal`){c||=(console.warn(`GLTFExporter: Only POSITION and NORMAL morph are supported.`),!0);continue}let n=a.morphAttributes[e][o],r=e.toUpperCase(),i=a.attributes[e];if(t.attributes.has(this.getUID(n,!0))){s[r]=t.attributes.get(this.getUID(n,!0));continue}let l=n.clone();if(!a.morphTargetsRelative)for(let e=0,t=n.count;e<t;e++)for(let t=0;t<n.itemSize;t++)t===0&&l.setX(e,n.getX(e)-i.getX(e)),t===1&&l.setY(e,n.getY(e)-i.getY(e)),t===2&&l.setZ(e,n.getZ(e)-i.getZ(e)),t===3&&l.setW(e,n.getW(e)-i.getW(e));s[r]=this.processAccessor(l,a),t.attributes.set(this.getUID(i,!0),s[r])}u.push(s),n.push(e.morphTargetInfluences[o]),e.morphTargetDictionary!==void 0&&r.push(i[o])}s.weights=n,r.length>0&&(s.extras={},s.extras.targetNames=r)}let m=Array.isArray(e.material);if(m&&a.groups.length===0)return null;let h=!1;if(m&&a.index===null){let e=[];for(let t=0,n=a.attributes.position.count;t<n;t++)e[t]=t;a.setIndex(e),h=!0}let g=m?e.material:[e.material],_=m?a.groups:[{materialIndex:0,start:void 0,count:void 0}];for(let e=0,n=_.length;e<n;e++){let n={mode:o,attributes:c};if(this.serializeUserData(a,n),u.length>0&&(n.targets=u),a.index!==null){let r=this.getUID(a.index);(_[e].start!==void 0||_[e].count!==void 0)&&(r+=`:`+_[e].start+`:`+_[e].count),t.attributes.has(r)?n.indices=t.attributes.get(r):(n.indices=this.processAccessor(a.index,a,_[e].start,_[e].count),t.attributes.set(r,n.indices)),n.indices===null&&delete n.indices}let r=await this.processMaterialAsync(g[_[e].materialIndex],a);r!==null&&(n.material=r),l.push(n)}h===!0&&a.setIndex(null),s.primitives=l,n.meshes||=[],await this._invokeAllAsync(function(t){t.writeMesh&&t.writeMesh(e,s)});let v=n.meshes.push(s)-1;return t.meshes.set(i,v),v}detectMeshQuantization(e,t){if(this.extensionsUsed[Ge])return;let n;switch(t.array.constructor){case Int8Array:n=`byte`;break;case Uint8Array:n=`unsigned byte`;break;case Int16Array:n=`short`;break;case Uint16Array:n=`unsigned short`;break;default:return}t.normalized&&(n+=` normalized`);let r=e.split(`_`,1)[0];Ue[r]&&Ue[r].includes(n)&&(this.extensionsUsed[Ge]=!0,this.extensionsRequired[Ge]=!0)}processCamera(e){let t=this.json;t.cameras||=[];let n=e.isOrthographicCamera,r={type:n?`orthographic`:`perspective`};return n?r.orthographic={xmag:e.right,ymag:e.top,zfar:e.far<=0?.001:e.far,znear:e.near<0?0:e.near}:r.perspective={aspectRatio:e.aspect,yfov:N.degToRad(e.fov),zfar:e.far<=0?.001:e.far,znear:e.near<0?0:e.near},e.name!==``&&(r.name=e.type),t.cameras.push(r)-1}processAnimation(e,t){let n=this.json,r=this.nodeMap;n.animations||=[],e=We.Utils.mergeMorphTargetTracks(e.clone(),t);let i=e.tracks,a=[],o=[];for(let e=0;e<i.length;++e){let n=i[e],s=fe.parseTrackName(n.name),c=fe.findNode(t,s.nodeName),l=Ke[s.propertyName];if(s.objectName===`bones`&&(c=c.isSkinnedMesh===!0?c.skeleton.getBoneByName(s.objectIndex):void 0),!c||!l){console.warn(`THREE.GLTFExporter: Could not export animation track "%s".`,n.name);continue}let u=n.values.length/n.times.length;l===Ke.morphTargetInfluences&&(u/=c.morphTargetInfluences.length);let d;n.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline===!0?(d=`CUBICSPLINE`,u/=3):d=n.getInterpolation()===2300?`STEP`:`LINEAR`,o.push({input:this.processAccessor(new R(n.times,1)),output:this.processAccessor(new R(n.values,u)),interpolation:d}),a.push({sampler:o.length-1,target:{node:r.get(c),path:l}})}let s={name:e.name||`clip_`+n.animations.length,samplers:o,channels:a};return this.serializeUserData(e,s),n.animations.push(s),n.animations.length-1}processSkin(e){let t=this.json,n=this.nodeMap,r=t.nodes[n.get(e)],i=e.skeleton;if(i===void 0)return null;let a=e.skeleton.bones[0];if(a===void 0)return null;let o=[],s=new Float32Array(i.bones.length*16),c=new T;for(let t=0;t<i.bones.length;++t)o.push(n.get(i.bones[t])),c.copy(i.boneInverses[t]),c.multiply(e.bindMatrix).toArray(s,t*16);return t.skins===void 0&&(t.skins=[]),t.skins.push({inverseBindMatrices:this.processAccessor(new R(s,16)),joints:o,skeleton:n.get(a)}),r.skin=t.skins.length-1}async processNodeAsync(e){let t=this.json,n=this.options,r=this.nodeMap;if(t.nodes||=[],e.pivot!==null)return await this._processNodeWithPivotAsync(e);let i={};if(n.trs){let t=e.quaternion.toArray(),n=e.position.toArray(),r=e.scale.toArray();q(t,[0,0,0,1])||(i.rotation=t),q(n,[0,0,0])||(i.translation=n),q(r,[1,1,1])||(i.scale=r)}else e.matrixAutoUpdate&&e.updateMatrix(),tt(e.matrix)===!1&&(i.matrix=e.matrix.elements);if(e.name!==``&&(i.name=String(e.name)),this.serializeUserData(e,i),e.isMesh||e.isLine||e.isPoints){let t=await this.processMeshAsync(e);t!==null&&(i.mesh=t)}else e.isCamera&&(i.camera=this.processCamera(e));e.isSkinnedMesh&&this.skins.push(e);let a=t.nodes.push(i)-1;if(r.set(e,a),e.children.length>0){let t=[];for(let r=0,i=e.children.length;r<i;r++){let i=e.children[r];if(i.visible||n.onlyVisible===!1){let e=await this.processNodeAsync(i);e!==null&&t.push(e)}}t.length>0&&(i.children=t)}return await this._invokeAllAsync(function(t){t.writeNode&&t.writeNode(e,i)}),a}async _processNodeWithPivotAsync(e){let t=this.json,n=this.options,r=this.nodeMap,i=e.pivot,a={},o=e.quaternion.toArray(),s=[e.position.x+i.x,e.position.y+i.y,e.position.z+i.z],c=e.scale.toArray();q(o,[0,0,0,1])||(a.rotation=o),q(s,[0,0,0])||(a.translation=s),q(c,[1,1,1])||(a.scale=c),a.extras={pivot:i.toArray()},e.name!==``&&(a.name=String(e.name)),this.serializeUserData(e,a);let l=t.nodes.push(a)-1;r.set(e,l);let u={},d=[-i.x,-i.y,-i.z];if(q(d,[0,0,0])||(u.translation=d),e.isMesh||e.isLine||e.isPoints){let t=await this.processMeshAsync(e);t!==null&&(u.mesh=t)}else e.isCamera&&(u.camera=this.processCamera(e));e.isSkinnedMesh&&this.skins.push(e);let f=[t.nodes.push(u)-1];if(e.children.length>0){let t=[];for(let r=0,i=e.children.length;r<i;r++){let i=e.children[r];if(i.visible||n.onlyVisible===!1){let e=await this.processNodeAsync(i);e!==null&&t.push(e)}}t.length>0&&(u.children=t)}return a.children=f,await this._invokeAllAsync(function(t){t.writeNode&&t.writeNode(e,a)}),l}async processSceneAsync(e){let t=this.json,n=this.options;t.scenes||(t.scenes=[],t.scene=0);let r={};e.name!==``&&(r.name=e.name),t.scenes.push(r);let i=[];for(let t=0,r=e.children.length;t<r;t++){let r=e.children[t];if(r.visible||n.onlyVisible===!1){let e=await this.processNodeAsync(r);e!==null&&i.push(e)}}i.length>0&&(r.nodes=i),this.serializeUserData(e,r)}async processObjectsAsync(e){let t=new v;t.name=`AuxScene`;for(let n=0;n<e.length;n++)t.children.push(e[n]);await this.processSceneAsync(t)}async processInputAsync(e){let t=this.options;e=e instanceof Array?e:[e],await this._invokeAllAsync(function(t){t.beforeParse&&t.beforeParse(e)});let n=[];for(let t=0;t<e.length;t++)e[t]instanceof v?await this.processSceneAsync(e[t]):n.push(e[t]);n.length>0&&await this.processObjectsAsync(n);for(let e=0;e<this.skins.length;++e)this.processSkin(this.skins[e]);if(e.length===1)for(let n=0;n<t.animations.length;++n)this.processAnimation(t.animations[n],e[0]);else for(let n=0;n<e.length;n++){let r=t.animations[n]||[];for(let t=0;t<r.length;++t)this.processAnimation(r[t],e[n])}await this._invokeAllAsync(function(t){t.afterParse&&t.afterParse(e)})}async _invokeAllAsync(e){for(let t=0,n=this.plugins.length;t<n;t++)await e(this.plugins[t])}},ct=class{constructor(e){this.writer=e,this.name=`KHR_lights_punctual`}writeNode(e,t){if(!e.isLight)return;if(!e.isDirectionalLight&&!e.isPointLight&&!e.isSpotLight){console.warn(`THREE.GLTFExporter: Only directional, point, and spot lights are supported.`,e);return}let n=this.writer,r=n.json,i=n.extensionsUsed,a={};e.name&&(a.name=e.name),a.color=e.color.toArray(),a.intensity=e.intensity,e.isDirectionalLight?a.type=`directional`:e.isPointLight?(a.type=`point`,e.distance>0&&(a.range=e.distance)):e.isSpotLight&&(a.type=`spot`,e.distance>0&&(a.range=e.distance),a.spot={},a.spot.innerConeAngle=(1-e.penumbra)*e.angle,a.spot.outerConeAngle=e.angle),e.decay!==void 0&&e.decay!==2&&console.warn(`THREE.GLTFExporter: Light decay may be lost. glTF is physically-based, and expects light.decay=2.`),e.target&&(e.target.parent!==e||e.target.position.x!==0||e.target.position.y!==0||e.target.position.z!==-1)&&console.warn(`THREE.GLTFExporter: Light direction may be lost. For best results, make light.target a child of the light with position 0,0,-1.`),i[this.name]||(r.extensions=r.extensions||{},r.extensions[this.name]={lights:[]},i[this.name]=!0);let o=r.extensions[this.name].lights;o.push(a),t.extensions=t.extensions||{},t.extensions[this.name]={light:o.length-1}}},lt=class{constructor(e){this.writer=e,this.name=`KHR_materials_unlit`}async writeMaterialAsync(e,t){if(!e.isMeshBasicMaterial)return;let n=this.writer.extensionsUsed;t.extensions=t.extensions||{},t.extensions[this.name]={},n[this.name]=!0,t.pbrMetallicRoughness.metallicFactor=0,t.pbrMetallicRoughness.roughnessFactor=.9}},ut=class{constructor(e){this.writer=e,this.name=`KHR_materials_clearcoat`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.clearcoat===0)return;let n=this.writer,r=n.extensionsUsed,i={};if(i.clearcoatFactor=e.clearcoat,e.clearcoatMap){let t={index:await n.processTextureAsync(e.clearcoatMap),texCoord:e.clearcoatMap.channel};n.applyTextureTransform(t,e.clearcoatMap),i.clearcoatTexture=t}if(i.clearcoatRoughnessFactor=e.clearcoatRoughness,e.clearcoatRoughnessMap){let t={index:await n.processTextureAsync(e.clearcoatRoughnessMap),texCoord:e.clearcoatRoughnessMap.channel};n.applyTextureTransform(t,e.clearcoatRoughnessMap),i.clearcoatRoughnessTexture=t}if(e.clearcoatNormalMap){let t={index:await n.processTextureAsync(e.clearcoatNormalMap),texCoord:e.clearcoatNormalMap.channel};e.clearcoatNormalScale.x!==1&&(t.scale=e.clearcoatNormalScale.x),n.applyTextureTransform(t,e.clearcoatNormalMap),i.clearcoatNormalTexture=t}t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},dt=class{constructor(e){this.writer=e,this.name=`KHR_materials_dispersion`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.dispersion===0)return;let n=this.writer.extensionsUsed,r={};r.dispersion=e.dispersion,t.extensions=t.extensions||{},t.extensions[this.name]=r,n[this.name]=!0}},ft=class{constructor(e){this.writer=e,this.name=`KHR_materials_iridescence`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.iridescence===0)return;let n=this.writer,r=n.extensionsUsed,i={};if(i.iridescenceFactor=e.iridescence,e.iridescenceMap){let t={index:await n.processTextureAsync(e.iridescenceMap),texCoord:e.iridescenceMap.channel};n.applyTextureTransform(t,e.iridescenceMap),i.iridescenceTexture=t}if(i.iridescenceIor=e.iridescenceIOR,i.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,i.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,e.iridescenceThicknessMap){let t={index:await n.processTextureAsync(e.iridescenceThicknessMap),texCoord:e.iridescenceThicknessMap.channel};n.applyTextureTransform(t,e.iridescenceThicknessMap),i.iridescenceThicknessTexture=t}t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},pt=class{constructor(e){this.writer=e,this.name=`KHR_materials_transmission`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.transmission===0)return;let n=this.writer,r=n.extensionsUsed,i={};if(i.transmissionFactor=e.transmission,e.transmissionMap){let t={index:await n.processTextureAsync(e.transmissionMap),texCoord:e.transmissionMap.channel};n.applyTextureTransform(t,e.transmissionMap),i.transmissionTexture=t}t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},mt=class{constructor(e){this.writer=e,this.name=`KHR_materials_volume`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.transmission===0)return;let n=this.writer,r=n.extensionsUsed,i={};if(i.thicknessFactor=e.thickness,e.thicknessMap){let t={index:await n.processTextureAsync(e.thicknessMap),texCoord:e.thicknessMap.channel};n.applyTextureTransform(t,e.thicknessMap),i.thicknessTexture=t}e.attenuationDistance!==1/0&&(i.attenuationDistance=e.attenuationDistance),i.attenuationColor=e.attenuationColor.toArray(),t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},ht=class{constructor(e){this.writer=e,this.name=`KHR_materials_ior`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.ior===1.5)return;let n=this.writer.extensionsUsed,r={};r.ior=e.ior,t.extensions=t.extensions||{},t.extensions[this.name]=r,n[this.name]=!0}},gt=class{constructor(e){this.writer=e,this.name=`KHR_materials_specular`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.specularIntensity===1&&e.specularColor.equals(qe)&&!e.specularIntensityMap&&!e.specularColorMap)return;let n=this.writer,r=n.extensionsUsed,i={};if(e.specularIntensityMap){let t={index:await n.processTextureAsync(e.specularIntensityMap),texCoord:e.specularIntensityMap.channel};n.applyTextureTransform(t,e.specularIntensityMap),i.specularTexture=t}if(e.specularColorMap){let t={index:await n.processTextureAsync(e.specularColorMap),texCoord:e.specularColorMap.channel};n.applyTextureTransform(t,e.specularColorMap),i.specularColorTexture=t}i.specularFactor=e.specularIntensity,i.specularColorFactor=e.specularColor.toArray(),t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},_t=class{constructor(e){this.writer=e,this.name=`KHR_materials_sheen`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.sheen==0)return;let n=this.writer,r=n.extensionsUsed,i={};if(e.sheenRoughnessMap){let t={index:await n.processTextureAsync(e.sheenRoughnessMap),texCoord:e.sheenRoughnessMap.channel};n.applyTextureTransform(t,e.sheenRoughnessMap),i.sheenRoughnessTexture=t}if(e.sheenColorMap){let t={index:await n.processTextureAsync(e.sheenColorMap),texCoord:e.sheenColorMap.channel};n.applyTextureTransform(t,e.sheenColorMap),i.sheenColorTexture=t}i.sheenRoughnessFactor=e.sheenRoughness,i.sheenColorFactor=e.sheenColor.toArray(),t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},vt=class{constructor(e){this.writer=e,this.name=`KHR_materials_anisotropy`}async writeMaterialAsync(e,t){if(!e.isMeshPhysicalMaterial||e.anisotropy==0)return;let n=this.writer,r=n.extensionsUsed,i={};if(e.anisotropyMap){let t={index:await n.processTextureAsync(e.anisotropyMap)};n.applyTextureTransform(t,e.anisotropyMap),i.anisotropyTexture=t}i.anisotropyStrength=e.anisotropy,i.anisotropyRotation=e.anisotropyRotation,t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},yt=class{constructor(e){this.writer=e,this.name=`KHR_materials_emissive_strength`}async writeMaterialAsync(e,t){if(!e.isMeshStandardMaterial||e.emissiveIntensity===1)return;let n=this.writer.extensionsUsed,r={};r.emissiveStrength=e.emissiveIntensity,t.extensions=t.extensions||{},t.extensions[this.name]=r,n[this.name]=!0}},bt=class{constructor(e){this.writer=e,this.name=`EXT_materials_bump`}async writeMaterialAsync(e,t){if(!e.isMeshStandardMaterial||e.bumpScale===1&&!e.bumpMap)return;let n=this.writer,r=n.extensionsUsed,i={};if(e.bumpMap){let t={index:await n.processTextureAsync(e.bumpMap),texCoord:e.bumpMap.channel};n.applyTextureTransform(t,e.bumpMap),i.bumpTexture=t}i.bumpFactor=e.bumpScale,t.extensions=t.extensions||{},t.extensions[this.name]=i,r[this.name]=!0}},xt=class{constructor(e){this.writer=e,this.name=`EXT_mesh_gpu_instancing`}writeNode(e,n){if(!e.isInstancedMesh)return;let r=this.writer,i=e,a=new Float32Array(i.count*3),o=new Float32Array(i.count*4),s=new Float32Array(i.count*3),c=new T,l=new A,u=new t,d=new A;for(let e=0;e<i.count;e++)i.getMatrixAt(e,c),c.decompose(l,u,d),l.toArray(a,e*3),u.toArray(o,e*4),d.toArray(s,e*3);let f={TRANSLATION:r.processAccessor(new R(a,3)),ROTATION:r.processAccessor(new R(o,4)),SCALE:r.processAccessor(new R(s,3))};i.instanceColor&&(f._COLOR_0=r.processAccessor(i.instanceColor)),n.extensions=n.extensions||{},n.extensions[this.name]={attributes:f},r.extensionsUsed[this.name]=!0,r.extensionsRequired[this.name]=!0}};We.Utils={insertKeyframe:function(e,t){let n=.001,r=e.getValueSize(),i=new e.TimeBufferType(e.times.length+1),a=new e.ValueBufferType(e.values.length+r),o=e.createInterpolant(new e.ValueBufferType(r)),s;if(e.times.length===0){i[0]=t;for(let e=0;e<r;e++)a[e]=0;s=0}else if(t<e.times[0]){if(Math.abs(e.times[0]-t)<n)return 0;i[0]=t,i.set(e.times,1),a.set(o.evaluate(t),0),a.set(e.values,r),s=0}else if(t>e.times[e.times.length-1]){if(Math.abs(e.times[e.times.length-1]-t)<n)return e.times.length-1;i[i.length-1]=t,i.set(e.times,0),a.set(e.values,0),a.set(o.evaluate(t),e.values.length),s=i.length-1}else for(let c=0;c<e.times.length;c++){if(Math.abs(e.times[c]-t)<n)return c;if(e.times[c]<t&&e.times[c+1]>t){i.set(e.times.slice(0,c+1),0),i[c+1]=t,i.set(e.times.slice(c+1),c+2),a.set(e.values.slice(0,(c+1)*r),0),a.set(o.evaluate(t),(c+1)*r),a.set(e.values.slice((c+1)*r),(c+2)*r),s=c+1;break}}return e.times=i,e.values=a,s},mergeMorphTargetTracks:function(e,t){let n=[],r={},i=e.tracks;for(let e=0;e<i.length;++e){let a=i[e],o=fe.parseTrackName(a.name),s=fe.findNode(t,o.nodeName);if(o.propertyName!==`morphTargetInfluences`||o.propertyIndex===void 0){n.push(a);continue}if(a.createInterpolant!==a.InterpolantFactoryMethodDiscrete&&a.createInterpolant!==a.InterpolantFactoryMethodLinear){if(a.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline)throw Error(`THREE.GLTFExporter: Cannot merge tracks with glTF CUBICSPLINE interpolation.`);console.warn(`THREE.GLTFExporter: Morph target interpolation mode not yet supported. Using LINEAR instead.`),a=a.clone(),a.setInterpolation(te)}let c=s.morphTargetInfluences.length,l=s.morphTargetDictionary[o.propertyIndex];if(l===void 0)throw Error(`THREE.GLTFExporter: Morph target name not found: `+o.propertyIndex);let u;if(r[s.uuid]===void 0){u=a.clone();let e=new u.ValueBufferType(c*u.times.length);for(let t=0;t<u.times.length;t++)e[t*c+l]=u.values[t];u.name=(o.nodeName||``)+`.morphTargetInfluences`,u.values=e,r[s.uuid]=u,n.push(u);continue}let d=a.createInterpolant(new a.ValueBufferType(1));u=r[s.uuid];for(let e=0;e<u.times.length;e++)u.values[e*c+l]=d.evaluate(u.times[e]);for(let e=0;e<a.times.length;e++){let t=this.insertKeyframe(u,a.times[e]);u.values[t*c+l]=a.values[e]}}return e.tracks=n,e},toTypedBufferAttribute:function(e,t){let n=new R(new t(e.count*e.itemSize),e.itemSize,!1);if(!e.normalized&&!e.isInterleavedBufferAttribute)return n.array.set(e.array),n;for(let t=0,r=e.count;t<r;t++)for(let r=0;r<e.itemSize;r++)n.setComponent(t,r,e.getComponent(t,r));return n}};var J=ge,St={[J.uaL]:`fold_left_elbow`,[J.uaR]:`fold_right_elbow`,[J.thL]:`fold_left_knee`,[J.thR]:`fold_right_knee`},Ct=[[J.hips,[`hips`,`pelvis`,`hip`]],[J.spine,[`spine`,`spine1`,`spine01`]],[J.chest,[`spine2`,`chest`,`upperchest`,`spine02`,`spine3`]],[J.neck,[`neck`,`neck1`]],[J.head,[`head`]],[J.uaL,[`leftarm`,`leftupperarm`,`upperarml`,`lupperarm`,`arml`]],[J.faL,[`leftforearm`,`leftlowerarm`,`lowerarml`,`forearml`,`lforearm`]],[J.hL,[`lefthand`,`handl`,`lhand`]],[J.uaR,[`rightarm`,`rightupperarm`,`upperarmr`,`rupperarm`,`armr`]],[J.faR,[`rightforearm`,`rightlowerarm`,`lowerarmr`,`forearmr`,`rforearm`]],[J.hR,[`righthand`,`handr`,`rhand`]],[J.thL,[`leftupleg`,`leftupperleg`,`thighl`,`lthigh`,`uplegl`]],[J.shL,[`leftleg`,`leftlowerleg`,`calfl`,`shinl`,`lcalf`,`legl`]],[J.ftL,[`leftfoot`,`footl`,`lfoot`]],[J.thR,[`rightupleg`,`rightupperleg`,`thighr`,`rthigh`,`uplegr`]],[J.shR,[`rightleg`,`rightlowerleg`,`calfr`,`shinr`,`rcalf`,`legr`]],[J.ftR,[`rightfoot`,`footr`,`rfoot`]]],wt={[J.hips]:J.spine,[J.spine]:J.chest,[J.chest]:J.neck,[J.neck]:J.head,[J.uaL]:J.faL,[J.faL]:J.hL,[J.uaR]:J.faR,[J.faR]:J.hR,[J.thL]:J.shL,[J.shL]:J.ftL,[J.thR]:J.shR,[J.shR]:J.ftR},Tt={[J.clL]:J.clR,[J.clR]:J.clL,[J.uaL]:J.uaR,[J.faL]:J.faR,[J.hL]:J.hR,[J.uaR]:J.uaL,[J.faR]:J.faL,[J.hR]:J.hL,[J.thL]:J.thR,[J.shL]:J.shR,[J.ftL]:J.ftR,[J.thR]:J.thL,[J.shR]:J.shL,[J.ftR]:J.ftL,[J.toeL]:J.toeR,[J.toeR]:J.toeL},Et={[J.hL]:J.faL,[J.hR]:J.faR},Dt=e=>e.toLowerCase().replace(/^.*[:|]/,``).replace(/mixamorig\d*/g,``).replace(/[^a-z0-9]/g,``),Ot=N.degToRad(28),kt=N.degToRad(18),At=Math.tan(Ot),jt=Math.tan(kt),Mt=new A,Nt=new T,Pt={attack:.2,hurt:.54,smile:.26,brace:1},Ft={brace:1},It=class{bind;braceWeights;group=new S;links=[];order=[];rest=new Map;world=new Map;target=new Map;limbs=[];tread=new Map;fingers=[];sway=[];beltMounts=[];trouserContacts=[];hairContacts=[];chinContact;hems=[];expressions=[];flinchClosure=0;gazeFrame;eyes=[];gazeH=0;gazeV=0;gazeVergence=0;lidOpenness=1;gazeLids=[];hips=null;hipsRest=new A;hipsParentInv=new T;scale=1;missing=[];palette=null;constructor(e,n,r=0,i=Pt){this.bind=n,this.braceWeights=i,e.rotation.y=Math.PI/2,this.group.add(e),this.group.updateMatrixWorld(!0);let a=new Map;e.traverse(e=>{let t=Dt(e.name);t&&!a.has(t)&&a.set(t,e)});let o=[];for(let[e,t]of Ct){let n=null;for(let e of t){let t=a.get(e);if(t&&!o.includes(t)){n=t;break}}o[e]=n,n||this.missing.push(t[0])}let s=o[J.head],c=s?.userData.gazeFrame;if(s&&Array.isArray(c)&&c.length===16&&c.every(Number.isFinite)){let e=s.userData.gazeEyeSeparation,t=s.userData.gazePitchCompensation;this.gazeFrame={head:s,local:new T().fromArray(c),eyeSeparation:Number.isFinite(e)&&e>0?e:0,pitchCompensation:Number.isFinite(t)&&t>0?t:1}}let l=s?.userData.chinContact;if(s&&Array.isArray(l?.frame)&&l.frame.length===16&&l.frame.every(Number.isFinite)&&Number.isFinite(l.release)&&l.release>1){let e=[];for(let t of[J.uaL,J.uaR]){let n=o[t]?.parent,r=n?.userData.chinContactPoints;n&&Array.isArray(r)&&r.length&&r.every(Y)&&e.push({bone:n,points:r.map(e=>new A().fromArray(e))})}e.length&&(this.chinContact={head:s,frame:new T().fromArray(l.frame),release:l.release,shoulders:e,shapes:[]})}this.hips=o[J.hips];let u=e=>new A().setFromMatrixPosition(e.matrixWorld),d=e=>new t().setFromRotationMatrix(new T().extractRotation(e.matrixWorld)),f=o[J.uaL],p=o[J.uaR];if(f&&p){let t=u(p).sub(u(f)),r=n[J.uaR].clone().sub(n[J.uaL]);Math.hypot(t.x,t.z)>1e-4&&Math.hypot(r.x,r.z)>1e-4&&(e.rotation.y+=Math.atan2(-r.z,r.x)-Math.atan2(-t.z,t.x),this.group.updateMatrixWorld(!0))}if(this.hips){let t=u(this.hips).y;t>1e-4&&(this.scale=n[J.hips].y/t),e.scale.multiplyScalar(this.scale),this.group.updateMatrixWorld(!0),this.hipsRest.copy(this.hips.position),this.hipsParentInv.copy(this.hips.parent.matrixWorld).invert()}let m=(e,t)=>{let r=e in Et?Et[e]:e,i=wt[r];if(i===void 0)return null;if(!t)return n[i].clone().sub(n[r]).normalize();let a=o[r],s=o[i];return a&&s?u(s).sub(u(a)).normalize():null};for(let[e]of Ct){let n=o[e];if(!n)continue;let i=d(n),a=m(e,!0),s=m(e,!1);a&&s&&a.lengthSq()>.5&&s.lengthSq()>.5&&i.premultiply(new t().setFromUnitVectors(a,s));let c=e===J.head?Zt??r:0;c&&i.premultiply(new t().setFromAxisAngle(new A(0,0,1),c*Math.PI/180));let l={node:n,joint:e,pre:i};this.links.push(l),this.target.set(n,l)}for(let[e,t]of[[J.clL,J.uaL],[J.clR,J.uaR]]){let n=o[t]?.parent;n&&/^(leftshoulder|rightshoulder|clavicle[lr])$/.test(Dt(n.name))&&this.target.set(n,{node:n,joint:e,pre:d(n)})}for(let[e,t,r,i]of[[J.thL,J.shL,J.ftL,1],[J.thR,J.shR,J.ftR,1],[J.uaL,J.faL,J.hL,0],[J.uaR,J.faR,J.hR,0]]){let a=o[e],s=o[t],c=o[r];if(!a||!s||!c||s.parent!==a||c.parent!==s)continue;let l=u(s).distanceTo(u(a))+u(c).distanceTo(u(s)),f=n[t].distanceTo(n[e])+n[r].distanceTo(n[t]),p=a.children.find(e=>e.name.startsWith(`flex_biceps_`)),m=p?.userData.flexGain,h=!i&&a.children.find(e=>e.userData.elbowVolume===!0),g=a.userData.cuffContactPoints,_=i?c.userData.soleContact:void 0,v=i?c.children.find(e=>Array.isArray(e.userData.soleFlexContact)):void 0,y=v?.userData.soleFlexContact,b=v&&Array.isArray(y)&&y.length>0&&y.every(Jt)?{toe:v,fromAnkle:v.matrix.clone().invert(),points:y}:void 0;if(b&&this.target.set(b.toe,{node:b.toe,joint:r===J.ftL?J.toeL:J.toeR,pre:d(b.toe)}),i&&v){let e=Gt(c),t=Gt(v);e&&t&&this.tread.set(r,[e,t])}f>1e-4&&this.limbs.push({up:a,mid:s,end:c,jUp:e,jEnd:r,ratio:l/f,leg:!!i,restY:u(c).y,sole:Array.isArray(_)&&_.length>0&&_.every(Y)?_:void 0,forefoot:b,cuff:!i&&this.chinContact&&Array.isArray(g)&&g.length&&g.every(Y)?{points:g.map(e=>new A().fromArray(e)),shapes:[]}:void 0,elbow:h?{bone:h,forearmAxis:c.position.clone().normalize(),restAxis:c.position.clone().normalize().applyQuaternion(s.quaternion)}:void 0,flex:p&&Number.isFinite(m)?{bone:p,gain:m}:void 0})}for(let e of this.limbs){let t=e.up.userData.trouserProfile,n=e.jUp===J.thL,r=o[n?J.thR:J.thL];if(!e.leg||!r||r.parent!==e.up.parent||!t||![t.endRadius,t.middleRadius,t.clearance,t.travel].every(Number.isFinite)||t.endRadius<=0||t.middleRadius<t.endRadius||t.clearance<0||t.travel<=0)continue;let i=e.mid.position.length();i>1e-5&&this.trouserContacts.push({up:e.up,left:n,profile:t,length:i,axis:e.mid.position.clone().normalize(),inward:r.position.clone().sub(e.up.position).normalize(),folds:[],samples:[]})}e.traverse(e=>{this.order.push(e),this.rest.set(e,e.quaternion.clone()),this.world.set(e,new t)}),[o[J.hL],o[J.hR]].forEach((e,n)=>{if(!e)return;let r=[];e.traverse(e=>{let t=/hand(index|middle|ring|pinky|thumb)(\d)$/.exec(Dt(e.name));t&&e.children.length&&r.push({o:e,kind:t[1],i:+t[2]})});let i=e=>r.find(t=>t.kind===e&&t.i===1)?.o,a=i(`index`),o=i(`pinky`);if(!a||!o)return;let s=u(o).sub(u(a)).normalize(),c=u(a).add(u(o)).multiplyScalar(.5).sub(u(e)).normalize(),l=s.clone().cross(c).normalize();l.y>0&&l.negate();for(let e of r){let r=this.rest.get(e.o).clone(),i=e.o.userData.gripRotation;if(Array.isArray(i)&&i.length===4&&i.every(Number.isFinite)&&Math.hypot(...i)>1e-6){let a=r.clone().multiply(new t().fromArray(i).normalize()),o=e.o.userData.gripExponent,s=Number.isFinite(o)&&o>0?o:void 0;this.fingers.push({o:e.o,side:n,open:r,fist:a,exponent:s});continue}let a=u(e.o.children[0]).sub(u(e.o)).normalize(),o=e.kind===`thumb`,c=o?a.clone().cross(l).normalize():s.clone(),f=(o?[0,.35,.5,.5]:[0,1.25,1.6,1])[e.i]??0;if(!f||c.lengthSq()<.5)continue;a.clone().applyAxisAngle(c,f).dot(l)<a.dot(l)&&(f=-f);let p=r.clone().multiply(new t().setFromAxisAngle(c.applyQuaternion(d(e.o).invert()).normalize(),f));this.fingers.push({o:e.o,side:n,open:r,fist:p})}}),e.traverse(e=>{let n=e.userData.beltMount;if(e.parent&&Array.isArray(n)&&n.length===4){let t=n.map(e=>Ut(e,a));t.every(e=>e!==void 0)&&this.beltMounts.push({bone:e,parent:e.parent,points:t,guide:zt(e.userData.webbingGuide,a)})}if(!/^sway_/.test(e.name)||!e.parent)return;let r=e.children.find(e=>/^sway_/.test(e.name)),i=this.sway.find(t=>t.o===e.parent),o=e.userData.swayMaxAngle,s=Number.isFinite(o)?N.clamp(o,0,nn):nn,c=e.userData.swayRootFollow,l=Number.isFinite(c)?N.clamp(c,0,1):0,u=e.userData.swayOutward,d=Y(u)&&Math.hypot(u[0],u[2])>1e-6?new A(u[0],0,u[2]).normalize():void 0,f=e.userData.swayHingeLength,p=Number.isFinite(f)&&f>0,m=p?f:r?.position.length()??i?.len??.05;this.sway.push({o:e,maxAngle:s,rootFollow:l,outward:d,hingeAngle:p?0:void 0,len:m,tip:new A,prev:new A,anchor:new A,frame:new t,live:!1})}),e.traverse(e=>{let t=e;if(!t.isMesh)return;t.castShadow=!vn||(t.geometry.index?t.geometry.index.count:t.geometry.attributes.position.count)>=9e3,t.receiveShadow=!0,t.frustumCulled=!1;for(let e of this.limbs){let n=St[e.jUp],r=t.morphTargetDictionary?.[n];if(r!==void 0&&t.morphTargetInfluences&&(e.folds??=[]).push({weights:t.morphTargetInfluences,slot:r}),e.cuff&&t.morphTargetInfluences){let n=t.morphTargetDictionary?.[e.jUp===J.uaL?`press_left_cuff`:`press_right_cuff`];n!==void 0&&e.cuff.shapes.push({weights:t.morphTargetInfluences,slot:n})}if(e.elbow&&t.morphTargetInfluences){let n=t.morphTargetDictionary?.[e.jUp===J.uaL?`compress_left_elbow`:`compress_right_elbow`];n!==void 0&&(e.elbow.folds??=[]).push({weights:t.morphTargetInfluences,slot:n})}if(e.forefoot&&t.morphTargetInfluences){let n=t.morphTargetDictionary?.[e.jEnd===J.ftL?`crease_left_vamp`:`crease_right_vamp`];n!==void 0&&(e.forefoot.creases??=[]).push({weights:t.morphTargetInfluences,slot:n})}}let n=t.morphTargetDictionary?.chin_pressure;n!==void 0&&t.morphTargetInfluences&&this.chinContact?.shapes.push({weights:t.morphTargetInfluences,slot:n});for(let e of this.trouserContacts){let n=t.morphTargetDictionary?.[e.left?`compress_left_thigh`:`compress_right_thigh`];n!==void 0&&t.morphTargetInfluences&&e.folds.push({weights:t.morphTargetInfluences,slot:n});let r=t,i=t.geometry.getAttribute(`_thigh_contact`);if(r.isSkinnedMesh&&i){let t=[];for(let n=0;n<i.count;n++)i.getX(n)===(e.left?1:2)&&t.push(n);t.length&&e.samples.push({mesh:r,vertices:t})}}let r=t,i=t.userData.templeHairContact,o=t.userData.hairContacts??(i&&{probes:i.probes,zones:[{...i,shape:`tuck_temple_hair`}]});if(s&&t.morphTargetInfluences&&Array.isArray(o?.probes)&&Array.isArray(o.zones)){let e=[];for(let t of o.probes){let n=typeof t?.bone==`string`&&a.get(Dt(t.bone));n&&Array.isArray(t.points)&&t.points.length&&t.points.every(Y)&&e.push({bone:n,points:t.points.map(e=>new A().fromArray(e))})}for(let n of o.zones){if(typeof n?.shape!=`string`)continue;let r=t.morphTargetDictionary?.[n.shape];r===void 0||!e.length||!Array.isArray(n.frame)||n.frame.length!==16||!n.frame.every(Number.isFinite)||!Number.isFinite(n.release)||n.release<=1||this.hairContacts.push({head:s,frame:new T().fromArray(n.frame),release:n.release,fingers:e,weights:t.morphTargetInfluences,slot:r})}}let{guide_left_webbing:c,guide_right_webbing:l}=t.morphTargetDictionary??{};r.isSkinnedMesh&&t.morphTargetInfluences&&c!==void 0&&l!==void 0&&this.beltMounts.find(e=>e.guide&&r.skeleton.bones.some(t=>t===e.bone))?.guide?.folds.push({weights:t.morphTargetInfluences,left:c,right:l});let u=t.userData.hemPoses;if(Array.isArray(u)&&t.morphTargetInfluences&&t.morphTargetDictionary){let e=this.limbs.find(e=>e.jUp===J.thL),n=this.limbs.find(e=>e.jUp===J.thR),r=[];for(let e of u){let n=t.morphTargetDictionary[e?.target];n===void 0||!Y(e.left)||!Y(e.right)||!Y(e.leftRoll)||!Y(e.rightRoll)||!Number.isFinite(e.radius)||e.radius<=0||r.push({slot:n,left:new A().fromArray(e.left),right:new A().fromArray(e.right),leftRoll:new A().fromArray(e.leftRoll),rightRoll:new A().fromArray(e.rightRoll),radiusSq:e.radius**2})}e&&n&&r.length&&this.hems.push({left:e,right:n,poses:r,weights:t.morphTargetInfluences})}let d=t.morphTargetDictionary;if(d?.lid_vertical!==void 0&&t.morphTargetInfluences){let{resting_fold_left:e,resting_fold_right:n,attack:r,hurt:i,smile:a}=d,o=[e,n,r,i,a].every(Number.isInteger)?{left:e,right:n,attack:r,hurt:i,smile:a}:void 0;this.gazeLids.push({weights:t.morphTargetInfluences,slot:d.lid_vertical,folds:o})}if(this.gazeFrame&&d&&t.morphTargetInfluences){let{gaze_right:e,gaze_left:n,gaze_up:r,gaze_down:i}=d;if([e,n,r,i].every(Number.isInteger)){let a=d.right_eye_gaze_right,o=d.right_eye_gaze_left,s=Number.isInteger(a)&&Number.isInteger(o)?[a,o]:void 0;this.eyes.push({weights:t.morphTargetInfluences,right:e,left:n,up:r,down:i,rightEye:s})}}for(let e of[`attack`,`hurt`,`smile`,`brace`,`blink`,`blink_arc`]){let n=t.morphTargetDictionary?.[e];n!==void 0&&t.morphTargetInfluences&&this.expressions.push({weights:t.morphTargetInfluences,slot:n,cue:e,closedSlot:d?.[`closed_${e}`]})}})}eyeFrameWorld(e){if(!this.gazeFrame)return!1;let{head:t,local:n}=this.gazeFrame;return t.updateWorldMatrix(!0,!1),e.multiplyMatrices(t.matrixWorld,n),!0}setGaze(e,t){if(!this.gazeFrame||!this.eyes.length)return;let n=0,r=0,i=0;if(e){let{eyeSeparation:t,pitchCompensation:a}=this.gazeFrame;this.eyeFrameWorld(Nt),Nt.invert();let o=Mt.copy(e).applyMatrix4(Nt),s=o.length(),c=N.smoothstep(o.x/Math.max(1e-6,s),0,.45),l=Math.min(t/2,s/8),u=(Math.abs(o.z)+l)/At,d=o.y/jt,f=Math.hypot(u,d),p=N.lerp(a,1,N.smoothstep(o.x/Math.max(f,1e-8),.55,1)),m=Math.max(o.x,Math.hypot(u,d*p)),h=Math.atan2(o.z+l,m)/Ot,g=Math.atan2(o.z-l,m)/Ot,_=Math.atan2(o.y*p,Math.hypot(m,o.z))/kt,v=c/Math.max(1,Math.hypot(Math.max(Math.abs(h),Math.abs(g)),_));n=(h+g)*.5*v,i=(h-g)*.5*v,r=_*v}let a=1-Math.exp(-18*Math.max(0,t));this.gazeH+=(n-this.gazeH)*a,this.gazeV+=(r-this.gazeV)*a,this.gazeVergence+=(i-this.gazeVergence)*a;for(let{weights:e,right:t,left:n,up:r,down:i,rightEye:a}of this.eyes){let o=a?this.gazeH+this.gazeVergence:this.gazeH;if(e[t]=Math.max(0,o),e[n]=Math.max(0,-o),a){let r=this.gazeH-this.gazeVergence;e[a[0]]=Math.max(0,r)-e[t],e[a[1]]=Math.max(0,-r)-e[n]}e[r]=Math.max(0,this.gazeV),e[i]=Math.max(0,-this.gazeV)}this.updateGazeLids()}updateGazeLids(){let e=this.gazeV*this.lidOpenness;for(let{weights:t,slot:n,folds:r}of this.gazeLids)if(t[n]=e,r){let e=Math.max(1-this.lidOpenness,t[r.attack],t[r.hurt],t[r.smile]),n=1-N.smoothstep(e,0,.5),i=Math.hypot(this.gazeH+this.gazeVergence,this.gazeV),a=Math.hypot(this.gazeH-this.gazeVergence,this.gazeV);t[r.left]=n*(1-N.smoothstep(i,0,.6)),t[r.right]=n*(1-N.smoothstep(a,0,.6))}}setExpression(e,t=1,n=0){let r=e===`ko`?`hurt`:e,i=e===`ko`?1:e===`hurt`?.68:e===`brace`?.34:0;this.flinchClosure=N.lerp(this.flinchClosure,i,t);let a=N.lerp(this.flinchClosure,1,e===`blink`?1:N.clamp(n,0,1));this.lidOpenness=1-a;for(let{weights:e,slot:n,cue:i,closedSlot:o}of this.expressions)if(i===`blink`)e[n]=a;else if(i===`blink_arc`)e[n]=4*a*(1-a);else{let s=r===`brace`?this.braceWeights[i]??0:Number(i===r);e[n]=N.lerp(e[n],s,t),o!==void 0&&(e[o]=a*e[n])}this.updateGazeLids()}get mapped(){return this.links.length}setHands(e,t){this.hands[0]=e,this.hands[1]=t}hands=[1,1];mxf=[];apply(e,n=!1,r=1/60){let i=this.group,a=n!==i.scale.x<0;if(n){i.rotation.y=Math.PI,i.scale.x=-1;for(let n=0;n<e.length;n++){let r=e[Tt[n]??n],i=this.mxf[n]??(this.mxf[n]={p:new A,q:new t});i.p.set(r.p.x,r.p.y,-r.p.z),i.q.set(-r.q.x,-r.q.y,r.q.z,r.q.w)}e=this.mxf}else i.rotation.y=0,i.scale.x=1;for(let e of this.fingers){let t=this.hands[n?1-e.side:e.side],r=e.exponent===void 0?t:1-(1-t)**e.exponent;this.rest.get(e.o).copy(e.fist).slerp(e.open,r)}let o=Q,s=this.world;for(let t of this.order){let n=t.parent&&s.has(t.parent)?s.get(t.parent):hn,r=this.target.get(t),i=s.get(t);r?(i.copy(e[r.joint].q).multiply(r.pre),t.quaternion.copy(o.copy(n).invert()).multiply(i)):(t.quaternion.copy(this.rest.get(t)),i.copy(n).multiply(t.quaternion))}if(this.hips&&($.copy(e[J.hips].p).sub(this.bind[J.hips]).transformDirection2(this.hipsParentInv),this.hips.position.copy(this.hipsRest).add($)),this.limbs.length){this.group.updateWorldMatrix(!0,!0),X.copy(this.group.matrixWorld).invert();for(let t of this.limbs)this.reach(t,e)}this.hems.length&&this.fitHems(),this.sway.length?this.swing(a):(this.trouserContacts.length||this.beltMounts.length||this.chinContact||this.hairContacts.length)&&this.group.updateMatrixWorld(!0);for(let e of this.beltMounts)Wt(e),e.guide&&Ht(e.bone,e.guide);for(let e of this.trouserContacts)this.pressTrousers(e);for(let{head:e,frame:t,release:n,fingers:i,weights:o,slot:s}of this.hairContacts){X.multiplyMatrices(e.matrixWorld,t).invert();let c=0;for(let{bone:e,points:t}of i)if(c=Math.max(c,qt(X,n,e,t)),c===1)break;o[s]=a?c:Math.max(c,o[s]*Math.exp(-18*Math.max(0,r)))}if(this.chinContact){let{head:e,frame:t,shoulders:n,shapes:r,release:i}=this.chinContact;X.multiplyMatrices(e.matrixWorld,t).invert();let a=0;for(let{bone:e,points:t}of n)a=Math.max(a,qt(X,i,e,t));for(let e of r)e.weights[e.slot]=a;for(let e of this.limbs){if(!e.cuff?.shapes.length)continue;let t=qt(X,i,e.up,e.cuff.points);for(let n of e.cuff.shapes)n.weights[n.slot]=t}}}pressTrousers(e){let{up:t,axis:n,length:r,profile:i}=e,a=Z.copy(n).multiply(t.scale).applyQuaternion(t.quaternion).normalize(),o=N.smoothstep(a.dot(e.inward),.18,.66),s=0;if(o>0){X.copy(t.matrixWorld).invert();for(let{mesh:t,vertices:a}of e.samples){Lt.multiplyMatrices(X,t.matrixWorld);for(let e of a){let a=t.getVertexPosition(e,rn).applyMatrix4(Lt).divideScalar(r),o=a.dot(n),c=a.addScaledVector(n,-o).length(),l=Math.min(1,2*Math.abs(o-.5)),u=N.lerp(i.middleRadius,i.endRadius,l),d=N.smoothstep(o,.075,.195)*(1-N.smoothstep(o,.97,1.11)),f=N.clamp((u+i.clearance-c)/i.travel,0,1);s=Math.max(s,d*f)}}}for(let t of e.folds)t.weights[t.slot]=o*s}fitHems(){for(let{left:e,right:t,poses:n,weights:r}of this.hems){Z.copy(e.mid.position).multiply(e.up.scale).applyQuaternion(e.up.quaternion).normalize(),rn.copy(t.mid.position).multiply(t.up.scale).applyQuaternion(t.up.quaternion).normalize(),an.set(1,0,0).applyQuaternion(e.up.quaternion),on.set(1,0,0).applyQuaternion(t.up.quaternion);let i=0,a=0;for(let e of n){let t=e.left.distanceToSquared(Z)+e.right.distanceToSquared(rn)+.48*(e.leftRoll.distanceToSquared(an)+e.rightRoll.distanceToSquared(on)),n=Math.max(0,1-t/e.radiusSq),o=(n/(.006+t))**2;r[e.slot]=o,i+=o,a=Math.max(a,n)}if(i>0){let e=N.smoothstep(a,0,.52)/i;for(let t of n)r[t.slot]*=e}}}swing(e){this.group.updateMatrixWorld(!0);for(let t of this.sway){let n=t.o,r=n.parent;r.matrixWorld.decompose(Z,fn,rn);let i=an.copy(n.position).applyMatrix4(r.matrixWorld),a=t.len*Math.abs(rn.y),o=pn.copy(fn).multiply(this.rest.get(n)),s=sn.set(0,1,0).applyQuaternion(o),c=on.copy(s).multiplyScalar(a).add(i),l=e?1:t.rootFollow;if(l>0&&t.live){let e=Q.copy(t.frame).invert().premultiply(o);e.slerp(hn,1-l);let n=$.lerpVectors(t.anchor,i,l);t.tip.sub(t.anchor).applyQuaternion(e).add(n),t.prev.sub(t.anchor).applyQuaternion(e).add(n)}t.anchor.copy(i),t.frame.copy(o),(!t.live||t.tip.distanceToSquared(c)>9*a*a)&&(t.tip.copy(c),t.prev.copy(c),t.live=!0),Qt?t.tip.copy(c).add(cn.set(Qt*a,0,Qt*a)):(cn.copy(t.tip).sub(t.prev).multiplyScalar(en),t.prev.copy(t.tip),t.tip.add(cn),t.tip.y-=tn,t.tip.lerp(c,$t));let u=ln.copy(t.tip).sub(i);if(t.hingeAngle!==void 0){let e=cn.set(0,0,1).applyQuaternion(o),r=t.maxAngle*Math.tanh(Math.atan2(u.dot(e),u.dot(s))/Math.max(1e-6,t.maxAngle)),c=t.maxAngle*Math.sqrt(Math.max(0,$t+tn/Math.max(a,1e-6))),l=t.hingeAngle+N.clamp(r-t.hingeAngle,-c,c);t.hingeAngle=l,t.tip.copy(i).addScaledVector(s,a*Math.cos(l)).addScaledVector(e,a*Math.sin(l)),n.quaternion.copy(this.rest.get(n)).multiply(Q.setFromAxisAngle(un.set(1,0,0),l)),n.updateMatrixWorld(!0);continue}if(t.outward){let e=cn.copy(t.outward).applyQuaternion(o);u.addScaledVector(e,-Math.min(0,u.dot(e)))}u.lengthSq()<1e-10?u.copy(s):u.normalize();let d=Q.setFromUnitVectors(s,u),f=2*Math.acos(Math.min(1,Math.abs(d.w)));f>t.maxAngle&&(d.slerp(hn,1-t.maxAngle/f),u.copy(s).applyQuaternion(d)),t.tip.copy(u).multiplyScalar(a).add(i),n.quaternion.copy(fn.invert()).multiply(d).multiply(o),n.updateMatrixWorld(!0)}}resetSway(){for(let{weights:e,slot:t}of this.hairContacts)e[t]=0;for(let e of this.sway)e.live=!1,e.hingeAngle!==void 0&&(e.hingeAngle=0)}get hasTreadPatches(){return this.tread.size===2}treadContact(e,t,n){let r=this.group.scale.x<0?!e:e,i=this.tread.get(r?J.ftL:J.ftR);return i?(Kt(i[0],t),Kt(i[1],n),!0):!1}reach(e,t){let n=this.world,r=Z.setFromMatrixPosition(e.up.matrixWorld).applyMatrix4(X),i=rn.setFromMatrixPosition(e.mid.matrixWorld).applyMatrix4(X),a=an.setFromMatrixPosition(e.end.matrixWorld).applyMatrix4(X),o=on.copy(t[e.jEnd].p).sub(t[e.jUp].p).multiplyScalar(e.ratio).add(r);if(e.leg&&(o.y=t[e.jEnd].p.y-this.bind[e.jEnd].y+e.restY),e.sole){let n=e.end.matrixWorld.elements,r=1/0;for(let[t,i,a]of e.sole)r=Math.min(r,n[1]*t+n[5]*i+n[9]*a);if(e.forefoot){if(e.forefoot.creases){let n=t[e.jEnd===J.ftL?J.toeL:J.toeR],r=$.set(1,0,0).applyQuaternion(Q.copy(t[e.jEnd].q).invert().multiply(n.q)),i=N.smoothstep(Math.atan2(r.y,r.x),.1,.95);for(let t of e.forefoot.creases)t.weights[t.slot]=i}let i=mn.multiplyMatrices(e.forefoot.toe.matrixWorld,e.forefoot.fromAnkle).elements;for(let[t,a,o,s]of e.forefoot.points){let e=n[1]*t+n[5]*a+n[9]*o,c=i[1]*t+i[5]*a+i[9]*o+i[13]-n[13];r=Math.min(r,e+s*(c-e))}}let i=$.copy(o).applyMatrix4(this.group.matrixWorld).y;i+r<0&&o.add($.set(0,-(i+r),0).transformDirection2(X))}let s=sn.copy(i).sub(r),c=cn.copy(a).sub(i),l=s.length(),u=c.length();if(l<1e-5||u<1e-5)return;let d=ln.copy(o).sub(r),f=Math.min(l+u-1e-4,Math.max(Math.abs(l-u)+1e-4,d.length()));if(d.lengthSq()<1e-8)return;let p=un.copy(s).cross(c);if(p.lengthSq()<1e-10&&p.set(0,0,e.leg?1:-1).cross(s),p.lengthSq()<1e-10)return;p.normalize();let m=s.angleTo(c),h=Math.PI-Math.acos(Math.max(-1,Math.min(1,(l*l+u*u-f*f)/(2*l*u))));if(e.folds){let t=N.smoothstep(h,.24,1.95);for(let n of e.folds)n.weights[n.slot]=t}if(e.flex){let t=e.flex.gain*N.smoothstep(h,.35,2.25);e.flex.bone.scale.set(1+t,1-.24*t,1+t)}fn.setFromAxisAngle(p,h-m),c.applyQuaternion(fn),pn.setFromUnitVectors(dn.copy(s).add(c).normalize(),d.normalize());let g=n.get(e.up),_=n.get(e.mid),v=n.get(e.end),y=e.up.parent&&n.has(e.up.parent)?n.get(e.up.parent):hn;if(g.premultiply(pn),_.premultiply(fn).premultiply(pn),e.up.quaternion.copy(Q.copy(y).invert()).multiply(g),e.mid.quaternion.copy(Q.copy(g).invert()).multiply(_),e.end.quaternion.copy(Q.copy(_).invert()).multiply(v),e.elbow){if(e.elbow.folds){let t=N.clamp((Math.tan(h*.5)-.36)/3,0,1);for(let n of e.elbow.folds)n.weights[n.slot]=t}let t=$.copy(e.elbow.forearmAxis).applyQuaternion(e.mid.quaternion);Q.setFromUnitVectors(e.elbow.restAxis,t),e.elbow.bone.quaternion.copy(hn).slerp(Q,.5).multiply(this.rest.get(e.elbow.bone))}}},Lt=new T,Rt=new T;function zt(e,t){if(!e||typeof e!=`object`)return;let{leftFit:n,rightFit:r,probeLength:i}=e;function a(e){if(!e||typeof e!=`object`)return;let{bone:n,samples:r}=e,i=typeof n==`string`&&t.get(Dt(n));if(!i||!Array.isArray(r))return;let a=[];for(let e of r){if(!e||!Y(e.root)||!Y(e.tip)||!Number.isFinite(e.radius)||e.radius<=0||!Number.isFinite(e.amount)||e.amount<0||e.amount>1)return;a.push({root:new A(...e.root),tip:new A(...e.tip),radiusSq:e.radius**2,amount:e.amount})}if(a.length)return{spring:i,samples:a}}let o=a(n),s=a(r);if(o&&s&&typeof i==`number`&&Number.isFinite(i)&&i>0)return{left:o,right:s,probeLength:i,folds:[]}}function Bt(e,t){Vt.multiplyMatrices(X,e.spring.matrixWorld);let n=Z.setFromMatrixPosition(Vt),r=rn.set(0,t,0).applyMatrix4(Vt),i=0,a=0,o=0;for(let t of e.samples){let e=.5*(n.distanceToSquared(t.root)+r.distanceToSquared(t.tip))/t.radiusSq;if(e>=1)continue;let s=1-e,c=(s/(.001+e))**2;i+=c*t.amount,a+=c,o=Math.max(o,s)}return a>0?i/a*N.smoothstep(o,0,.5):0}var Vt=new T;function Ht(e,t){X.copy(e.matrixWorld).invert();let n=Bt(t.left,t.probeLength),r=Bt(t.right,t.probeLength);for(let e of t.folds)e.weights[e.left]=n,e.weights[e.right]=r}function Ut(e,t){if(!e||typeof e!=`object`)return;let n=[],r=0;for(let[i,a]of Object.entries(e)){let e=t.get(Dt(i));if(!e||!Jt(a))return;n.push({bone:e,local:new A(a[0],a[1],a[2]),weight:a[3]}),r+=a[3]}if(Math.abs(r-1)<.001){for(let e of n)e.weight/=r;return{samples:n,position:new A}}}function Wt({bone:e,parent:t,points:n}){X.copy(t.matrixWorld).invert();for(let{position:e,samples:t}of n){e.set(0,0,0);for(let n of t)e.addScaledVector($.copy(n.local).applyMatrix4(n.bone.matrixWorld),n.weight);e.applyMatrix4(X)}let[r,i,a,o]=n,s=Z.subVectors(r.position,i.position).normalize(),c=rn.subVectors(a.position,o.position).cross(s);if(c.lengthSq()<1e-12)return;c.normalize();let l=an.crossVectors(s,c);e.position.copy(r.position).add(i.position).add(a.position).add(o.position).multiplyScalar(.25),e.quaternion.setFromRotationMatrix(X.makeBasis(c,l,s)),e.updateWorldMatrix(!1,!1)}function Gt(e){let t=e.userData.treadPatch;if(Array.isArray(t)&&t.length===4&&t.every(Number.isFinite)&&t[3]>0)return{bone:e,center:new A(t[0],t[1],t[2]),radius:t[3]}}function Kt(e,t){let n=e.bone.matrixWorld;$.copy(e.center).applyMatrix4(n),t.set($.x,$.y,$.z,e.radius*n.getMaxScaleOnAxis())}function qt(e,t,n,r){Rt.multiplyMatrices(e,n.matrixWorld);let i=t*t;for(let e of r)i=Math.min(i,Z.copy(e).applyMatrix4(Rt).lengthSq());return 1-N.smoothstep(Math.sqrt(i),1,t)}function Y(e){return Array.isArray(e)&&e.length===3&&e.every(Number.isFinite)}function Jt(e){return Array.isArray(e)&&e.length===4&&e.every(Number.isFinite)&&e[3]>0&&e[3]<=1}var Yt=new URLSearchParams(typeof location>`u`?``:location.search),Xt={mika:14},Zt=Yt.get(`headlift`)===null?null:+Yt.get(`headlift`),Qt=+(Yt.get(`swaytest`)||0),[$t,en,tn,nn]=(e=>[e[0]??.14,e[1]??.86,e[2]??.0025,e[3]??.9])((Yt.get(`sway`)||``).split(`,`).filter(Boolean).map(Number)),X=new T,Z=new A,rn=new A,an=new A,on=new A,sn=new A,cn=new A,ln=new A,un=new A,dn=new A,fn=new t,pn=new t,mn=new T,Q=new t,hn=new t,$=new A;$.transformDirection2=function(e){let t=e.elements,n=this.x,r=this.y,i=this.z;return this.set(t[0]*n+t[4]*r+t[8]*i,t[1]*n+t[5]*r+t[9]*i,t[2]*n+t[6]*r+t[10]*i)};var gn=new Map,_n=null,vn=(()=>{try{let e=new URLSearchParams(location.search).get(`lite`);return e===`1`||e===`0`?e===`1`:navigator.maxTouchPoints>0&&matchMedia(`(pointer: coarse)`).matches}catch{return!1}})();function yn(e){if(_n)return _n;let t=new URLSearchParams(location.search),n=t.get(`gltf`),r=new he().register(e=>{let t=e.loadImageSource.bind(e),n=new Map;return e.loadImageSource=async(r,i)=>{let a=e.json.images[r];if(a.bufferView===void 0)return t(r,i);let o=n.get(r);o||(o=e.getDependency(`bufferView`,a.bufferView).then(e=>createImageBitmap(new Blob([e],{type:a.mimeType}),{colorSpaceConversion:`none`,premultiplyAlpha:`none`})),n.set(r,o));let s=new f(await o);return s.anisotropy=8,s.needsUpdate=!0,s},{name:`embeddedFighterImages`}});return _n=Promise.all(e.map(async e=>{try{let i=null;if(n===`mannequin`)i=await On(kn(e===`mika`?3823064:14207136,t.get(`rest`)===`a`));else if(n!==`0`){let t=async e=>{let t=await fetch(`/models/${e}.glb`).catch(()=>null);if(t&&t.ok&&!(t.headers.get(`content-type`)||``).includes(`text/html`))return t.arrayBuffer();let n=await import(new URL(`models/${e}.js`,document.baseURI).href).catch(()=>null),r=e=>{let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n};if(n&&typeof n.default==`string`)return r(n.default).buffer;if(n&&typeof n.parts==`number`){let t=(await Promise.all(Array.from({length:n.parts},(t,n)=>import(new URL(`models/${e}.${n}.js`,document.baseURI).href)))).map(e=>r(e.default)),i=new Uint8Array(t.reduce((e,t)=>e+t.length,0)),a=0;for(let e of t)i.set(e,a),a+=e.length;return i.buffer}return null};vn&&(i=await t(e+`.lite`)),i||=await t(e)}let a=i?(await r.parseAsync(i,``)).scene:null;a&&gn.set(e,a)}catch{}})).then(()=>void 0),_n}var bn=e=>gn.has(e);function xn(e,t,n=0){let r=gn.get(e);if(!r)return null;let i=new It(me(r),t,Xt[e]??0,e===`ren`?Ft:Pt);return n>0&&(i.palette=Tn(e,r)),i.mapped>=13?i:null}var Sn={mika:(e,t,n)=>e>.55&&e<.8&&t>.22?[(e+.36)%1,Math.min(1,t*1.05),n]:null,ren:(e,t,n)=>{if((e<.12||e>.97)&&t>.6&&n>.48)return[.5,t*.85,n];let r=Cn(n,.26,.48)*(1-Cn(t,.17,.27));return r>.01?[e,t,n*(1-.68*r)]:null}},Cn=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-t)/(n-t)));return r*r*(3-2*r)},wn=new Map;function Tn(e,t){if(wn.has(e))return wn.get(e);let n=new Set,r;t.traverse(e=>{let t=e;if(!t.isMesh)return;let i=Array.isArray(t.material)?t.material:[t.material];for(let e of i){let t=e;t.map&&!t.userData.fixedPalette&&(t.userData.costumePalette?n.add(t.map):r??=t.map)}}),r&&n.add(r);let i=new Map;for(let t of n){let n=En(e,t);n&&i.set(t,n)}return wn.set(e,i),i}function En(e,t){try{let n=t.image;if(n){let r=Math.min(1,2048/Math.max(n.width,n.height)),i=document.createElement(`canvas`);i.width=Math.max(1,Math.round(n.width*r)),i.height=Math.max(1,Math.round(n.height*r));let a=i.getContext(`2d`,{willReadFrequently:!0});a.drawImage(n,0,0,i.width,i.height);let o=a.getImageData(0,0,i.width,i.height),s=o.data,c=Sn[e];for(let e=0;e<s.length;e+=4){let t=s[e]/255,n=s[e+1]/255,r=s[e+2]/255,i=Math.max(t,n,r),a=i-Math.min(t,n,r),o=0;a>1e-5&&(o=(i===t?((n-r)/a+6)%6:i===n?(r-t)/a+2:(t-n)/a+4)/6);let l=c(o,i>0?a/i:0,i);if(!l)continue;let[u,d,f]=l,p=Math.floor(u*6),m=u*6-p,h=f*(1-d),g=f*(1-m*d),_=f*(1-(1-m)*d),[v,y,b]=[[f,_,h],[g,f,h],[h,f,_],[h,g,f],[_,h,f],[f,h,g]][p%6];s[e]=v*255,s[e+1]=y*255,s[e+2]=b*255}a.putImageData(o,0,0);let l=new le(i);return l.flipY=t.flipY,l.colorSpace=t.colorSpace,l.wrapS=t.wrapS,l.wrapT=t.wrapT,l.anisotropy=t.anisotropy,l.needsUpdate=!0,l}}catch{}return null}function Dn(e){let t={buf:e,images:[],matImage:[],matEmissive:[]},n=new DataView(e);if(e.byteLength<28||n.getUint32(0,!0)!==1179937895)return t;let r=n.getUint32(12,!0),i=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,r)));if(!i.images?.length||e.byteLength<28+r)return t;let a=n.getUint32(20+r,!0),o=new Uint8Array(e,28+r,a),s=i.images.map(e=>{let t=e.bufferView===void 0?null:i.bufferViews[e.bufferView];return t?{bytes:o.slice(t.byteOffset??0,(t.byteOffset??0)+t.byteLength),mime:e.mimeType??`image/jpeg`}:null}),c=[],l=[];(i.materials??[]).forEach((e,t)=>{let n=e.pbrMetallicRoughness?.baseColorTexture?.index;n!==void 0&&i.textures?.[n]?.source!==void 0&&(c[t]=i.textures[n].source);let r=e.emissiveTexture?.index;r!==void 0&&i.textures?.[r]?.source!==void 0&&(l[t]=i.textures[r].source),e.pbrMetallicRoughness&&(delete e.pbrMetallicRoughness.baseColorTexture,delete e.pbrMetallicRoughness.metallicRoughnessTexture),delete e.normalTexture,delete e.occlusionTexture,delete e.emissiveTexture}),delete i.images,delete i.textures,delete i.samplers;let u=new TextEncoder().encode(JSON.stringify(i)),d=(4-u.length%4)%4;if(d){let e=new Uint8Array(u.length+d).fill(32);e.set(u),u=e}let f=new Uint8Array(20+u.length+8+a),p=new DataView(f.buffer);return p.setUint32(0,1179937895,!0),p.setUint32(4,2,!0),p.setUint32(8,f.length,!0),p.setUint32(12,u.length,!0),p.setUint32(16,1313821514,!0),f.set(u,20),p.setUint32(20+u.length,a,!0),p.setUint32(24+u.length,5130562,!0),f.set(o,28+u.length),{buf:f.buffer,images:s,matImage:c,matEmissive:l}}function On(e){return new Promise((t,n)=>new We().parse(e,e=>t(e),n,{binary:!0}))}function kn(e,t=!1){let n=new S;n.name=`Armature`;let r=new b({color:e,roughness:.6}),i=new b({color:2303534,roughness:.7}),a=(e,t,n,r,i)=>{let a=new re;return a.name=`mixamorig:`+e,a.position.set(n,r,i),t.add(a),a},o=(e,t,n,i=r)=>{let a=new A(...t),o=a.length(),s=new ue(new I(n*2,o,n*2),i);s.position.copy(a).multiplyScalar(.5),s.quaternion.setFromUnitVectors(new A(0,1,0),a.clone().normalize()),e.add(s)},s=a(`Hips`,n,0,1.02,0),c=a(`Spine`,s,0,.11,0),l=a(`Spine1`,c,0,.13,0),u=a(`Spine2`,l,0,.13,0),d=a(`Neck`,u,0,.17,0),f=a(`Head`,d,0,.1,0);o(s,[0,.11,0],.13,i),o(c,[0,.13,0],.12),o(l,[0,.13,0],.14),o(u,[0,.17,0],.16),o(d,[0,.1,0],.05),o(f,[0,.22,0],.1);let p=new ue(new I(.04,.05,.08),i);p.position.set(0,.1,.12),f.add(p);for(let e of[1,-1]){let n=e>0?`Left`:`Right`,r=a(n+`Shoulder`,u,e*.07,.13,0),c=a(n+`Arm`,r,e*.14,0,0);t&&(c.rotation.z=-e*.8);let l=a(n+`ForeArm`,c,e*.29,0,0),d=a(n+`Hand`,l,e*.27,0,0);o(r,[e*.14,0,0],.05),o(c,[e*.29,0,0],.055),o(l,[e*.27,0,0],.045),o(d,[e*.12,0,0],.04,i);let f=a(n+`UpLeg`,s,e*.1,-.06,0),p=a(n+`Leg`,f,0,-.46,0),m=a(n+`Foot`,p,0,-.44,0),h=a(n+`ToeBase`,m,0,-.08,.14);o(f,[0,-.46,0],.08,i),o(p,[0,-.44,0],.06,i),o(m,[0,-.08,.14],.045),o(h,[0,0,.07],.04)}return n}function An(e,t=1){let n=new x(11713489,10125682,.95),r=new i(16754296,1.65*t);r.position.set(-2.7,4.8,-11.5);let a=new i(7787487,2*t);a.position.set(2.7,4.8,-11.5);let o=new i(16756832,.9);o.position.set(0,6.5,-11);let s=new i(14674175,1.5);s.position.set(-8,4,-2);let c=new i(15131374,1.7);return c.position.set(6.8,5.3,6.7),e.add(n,r,a,o,s,c),n}export{Dn as a,yn as i,bn as n,He as o,xn as r,An as t};