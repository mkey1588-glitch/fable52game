import{E as e,en as t,h as n,pt as r,ur as i}from"./arcade-ui-WdUNoeaM.js";import{n as a,t as o}from"./thinfilm-math-DHW4V9DT.js";var s=null;function c(e,t,n){if(typeof document>`u`)return;let r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`);if(!i)return;let o=i.createImageData(t,n);o.data.set(a(t,n)),i.putImageData(o,0,0),e.dispose(),e.image=r,e.needsUpdate=!0}function l(){if(typeof window>`u`||typeof document>`u`){let i=a(256,32),o=new e(i,256,32,t);return o.wrapS=n,o.wrapT=n,o.minFilter=r,o.magFilter=r,o.generateMipmaps=!1,o.colorSpace=``,o.flipY=!1,o.premultiplyAlpha=!1,o.userData.shared=!0,o.needsUpdate=!0,{texture:o,ready:Promise.resolve()}}if(s)return s;let l=document.createElement(`canvas`);l.width=4,l.height=4;let u=l.getContext(`2d`);u&&(u.fillStyle=`rgba(128,128,128,1)`,u.fillRect(0,0,4,4));let d=new i(l);return d.wrapS=n,d.wrapT=n,d.minFilter=r,d.magFilter=r,d.generateMipmaps=!1,d.colorSpace=``,d.flipY=!1,d.premultiplyAlpha=!1,d.userData.shared=!0,d.needsUpdate=!0,s={texture:d,ready:(async()=>{try{let e=await fetch(o);if(e.ok){let t=await e.blob();if(typeof createImageBitmap==`function`){let e=await createImageBitmap(t,{premultiplyAlpha:`none`,colorSpaceConversion:`none`});d.dispose(),d.image=e,d.needsUpdate=!0;return}}}catch{}c(d,256,32)})()},s}function u(e,t){let n=t.strength??.55,r=t.baseThickness??.2,i=t.thicknessSpan??.62,a=t.swirlScale??1.5,o=t.swirlSpeed??.28,s=t.rimPower??1.85,c={value:t.lut},l={value:0},u=Object.prototype.hasOwnProperty.call(e,`onBeforeCompile`)?e.onBeforeCompile:null,d=Object.prototype.hasOwnProperty.call(e,`customProgramCacheKey`)?e.customProgramCacheKey:null;return e.onBeforeCompile=(t,d)=>{u?.call(e,t,d),t.uniforms.uThinFilmLut=c,t.uniforms.uThinFilmTime=l,e.userData.thinFilmShader=t,t.vertexShader=`varying vec3 vCaTfWorldPos;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
				#ifdef USE_INSTANCING
					vCaTfWorldPos = (modelMatrix * (instanceMatrix * vec4(transformed, 1.0))).xyz;
				#else
					vCaTfWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
				#endif`),t.fragmentShader=`uniform sampler2D uThinFilmLut;
uniform float uThinFilmTime;
varying vec3 vCaTfWorldPos;
`+t.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
				#ifdef FLAT_SHADED
					vec3 _caTfN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)) + vec3(1e-5));
				#else
					vec3 _caTfN = normalize(vNormal + vec3(1e-5));
				#endif
				vec3 _caTfV = normalize(vViewPosition + vec3(1e-5));
				float _caCos = clamp(abs(dot(_caTfN, _caTfV)), 0.05, 0.99);
				vec2 _caP = vCaTfWorldPos.xz * ${a.toFixed(4)};
				float _caWarp = sin(_caP.x * 1.9 + uThinFilmTime * ${o.toFixed(4)})
					* cos(_caP.y * 2.1 - uThinFilmTime * ${(o*.78).toFixed(4)})
					+ 0.45 * sin((_caP.x + _caP.y) * 3.1 - uThinFilmTime * ${(o*1.25).toFixed(4)});
				float _caThickU = clamp(${r.toFixed(4)} + ${i.toFixed(4)} * (0.5 + 0.34 * _caWarp) + (1.0 - _caCos) * 0.24, 0.02, 0.98);
				vec4 _caIr = texture2D(uThinFilmLut, vec2(_caThickU, _caCos));
				float _caFres = mix(0.32, 1.0, pow(max(0.0001, 1.0 - _caCos), ${s.toFixed(4)}));
				totalEmissiveRadiance += _caIr.rgb * _caFres * ${n.toFixed(4)};`)},e.customProgramCacheKey=()=>{let n=d?d.call(e):``;return n?`${n}|${t.cacheKey}`:t.cacheKey},{update(e){l.value=e}}}export{l as n,u as t};