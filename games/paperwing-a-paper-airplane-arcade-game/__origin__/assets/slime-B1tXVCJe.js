import{r as e,t}from"./rolldown-runtime-hePW80VL.js";import{t as n}from"./esm-D30MDdP8.js";import{a as r,i,n as a,o,r as s,t as c}from"./util-CwSEqrbC.js";var{GPUComposer:l,GPULayer:u,GPUProgram:d,FLOAT:f,INT:p,BOOL:m,LINEAR:h,CLAMP_TO_EDGE:g}=e(t(((e,t)=>{(function(n,r){typeof e==`object`&&t!==void 0?r(e):typeof define==`function`&&define.amd?define([`exports`],r):(n=typeof globalThis<`u`?globalThis:n||self,r(n.GPUIO={}))})(e,(function(e){var t=function(e,n){return t=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(e[n]=t[n])},t(e,n)};function n(e,n){if(typeof n!=`function`&&n!==null)throw TypeError(`Class extends value `+String(n)+` is not a constructor or null`);t(e,n);function r(){this.constructor=e}e.prototype=n===null?Object.create(n):(r.prototype=n.prototype,new r)}var r=function(){return r=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n],t)Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e},r.apply(this,arguments)};function i(e,t,n,r){function i(e){return e instanceof n?e:new n(function(t){t(e)})}return new(n||=Promise)(function(n,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?n(e.value):i(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function a(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(s){if(r)throw TypeError(`Generator is already executing.`);for(;o&&(o=0,s[0]&&(n=0)),n;)try{if(r=1,i&&(a=s[0]&2?i.return:s[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,s[1])).done)return a;switch(i=0,a&&(s=[s[0]&2,a.value]),s[0]){case 0:case 1:a=s;break;case 4:return n.label++,{value:s[1],done:!1};case 5:n.label++,i=s[1],s=[0];continue;case 7:s=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(s[0]===6||s[0]===2)){n=0;continue}if(s[0]===3&&(!a||s[1]>a[0]&&s[1]<a[3])){n.label=s[1];break}if(s[0]===6&&n.label<a[1]){n.label=a[1],a=s;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(s);break}a[2]&&n.ops.pop(),n.trys.pop();continue}s=t.call(e,n)}catch(e){s=[6,e],i=0}finally{r=a=0}if(s[0]&5)throw s[1];return{value:s[0]?s[1]:void 0,done:!0}}}function o(e,t,n){if(n||arguments.length===2)for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}var s=typeof globalThis<`u`?globalThis:typeof window<`u`?window:typeof global<`u`?global:typeof self<`u`?self:{},c={exports:{}};(function(e,t){(function(e,n){n(t)})(s,(function(e){function t(e){return!Number.isNaN(e)&&typeof e==`number`}function n(e){return t(e)&&Number.isFinite(e)}function r(e){return n(e)&&e%1==0}function i(e){return t(e)&&e>0}function a(e){return r(e)&&e>0}function o(e){return t(e)&&e<0}function s(e){return r(e)&&e<0}function c(e){return t(e)&&e>=0}function l(e){return r(e)&&e>=0}function u(e){return t(e)&&e<=0}function d(e){return r(e)&&e<=0}function f(e,n,r){return t(e)&&e>=n&&e<=r}function p(e,t,n){return r(e)&&e>=t&&e<=n}function m(e){return typeof e==`string`}function h(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function g(e){return Array.isArray(e)||h(e)}function _(e){return typeof e==`object`&&!g(e)&&e!==null&&!(e instanceof ArrayBuffer)&&!(e instanceof DataView)}function v(e){return typeof e==`boolean`}e.isArray=g,e.isBoolean=v,e.isFiniteNumber=n,e.isInteger=r,e.isIntegerInRange=p,e.isNegativeInteger=s,e.isNegativeNumber=o,e.isNonNegativeInteger=l,e.isNonNegativeNumber=c,e.isNonPositiveInteger=d,e.isNonPositiveNumber=u,e.isNumber=t,e.isNumberInRange=f,e.isObject=_,e.isPositiveInteger=a,e.isPositiveNumber=i,e.isString=m,e.isTypedArray=h,Object.defineProperty(e,"__esModule",{value:!0})}))})(c,c.exports);var l=c.exports,u=`HALF_FLOAT`,d=`FLOAT`,f=`UNSIGNED_BYTE`,p=`BYTE`,m=`UNSIGNED_SHORT`,h=`SHORT`,g=`UNSIGNED_INT`,_=`INT`,v=`BOOL`,y=`UINT`,b=`NEAREST`,x=`LINEAR`,S=`CLAMP_TO_EDGE`,C=`REPEAT`,w=[Float32Array,Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Array],T=[u,d,f,p,m,h,g,_],E=[b,x],D=[S,C],O=`RGB`,k=`RGBA`,A=[O,k],j=[f,d,u],M=`300 es`,N=`100`,P=`webgl2`,ee=`webgl`,F=`experimental-webgl`,te=`experimental-webgl2`,I=`lowp`,L=`mediump`,R=`highp`,ne=`FLOAT_1D_UNIFORM`,re=`FLOAT_2D_UNIFORM`,ie=`FLOAT_3D_UNIFORM`,ae=`FLOAT_4D_UNIFORM`,oe=`INT_1D_UNIFORM`,z=`INT_2D_UNIFORM`,se=`INT_3D_UNIFORM`,ce=`INT_4D_UNIFORM`,le=`UINT_1D_UNIFORM`,B=`UINT_2D_UNIFORM`,ue=`UINT_3D_UNIFORM`,de=`UINT_4D_UNIFORM`,fe=`BOOL_1D_UNIFORM`,pe=`BOOL_2D_UNIFORM`,me=`BOOL_3D_UNIFORM`,he=`BOOL_4D_UNIFORM`,ge=`DEFAULT`,_e=`SEGMENT`,ve=`LAYER_POINTS`,ye=`LAYER_LINES`,be=`LAYER_VECTOR_FIELD`,xe=`LAYER_MESH`,Se=`GPUIO_VS_WRAP_X`,Ce=`GPUIO_VS_WRAP_Y`,we=`GPUIO_VS_INDEXED_POSITIONS`,Te=`GPUIO_VS_UV_ATTRIBUTE`,Ee=`GPUIO_VS_NORMAL_ATTRIBUTE`,De=`GPUIO_VS_POSITION_W_ACCUM`,Oe=function(e){throw Error(e)},ke=18,Ae=0,je=255,Me=-128,Ne=127,Pe=0,Fe=2**16-1,Ie=-(2**15),Le=2**15-1,Re=0,ze=2**32-1,Be=-(2**31),Ve=2**31-1,He=-2048,Ue=2048,We=-16777216,Ge=16777216,Ke=`GPUIO_INT_PRECISION`,qe=`GPUIO_FLOAT_PRECISION`,Je=`BOUNDARY_TOP`,Ye=`BOUNDARY_BOTTOM`,Xe=`BOUNDARY_LEFT`,Ze=`BOUNDARY_RIGHT`;function Qe(e){if(e===R)return 2;if(e===L)return 1;if(e===I)return 0;throw Error(`Unknown shader precision value: ${JSON.stringify(e)}.`)}function $e(e,t){switch(e){case u:case d:return d;case f:case m:case g:return t===N?_:y;case p:case h:case _:return _;default:throw Error(`Invalid type: ${e} passed to glslKeyForType.`)}}function et(e,t){switch(t===void 0&&(t=!1),e){case u:return t?Float32Array:Uint16Array;case d:return Float32Array;case f:return Uint8Array;case p:return Int8Array;case m:return Uint16Array;case h:return Int16Array;case g:return Uint32Array;case _:return Int32Array;default:throw Error(`Unsupported type: "${e}".`)}}function V(e,t){switch(e){case u:case d:return t===1?`float`:`vec${t}`;case f:case m:case g:return t===1?`uint`:`uvec${t}`;case p:case h:case _:return t===1?`int`:`ivec${t}`}throw Error(`Invalid type: ${e} passed to glslTypeForType.`)}function tt(e){switch(e){case u:case d:return``;case f:case m:case g:return`u`;case p:case h:case _:return`i`}throw Error(`Invalid type: ${e} passed to glslPrefixForType.`)}function nt(e){switch(e){case 1:return`.x`;case 2:return`.xy`;case 3:return`.xyz`;case 4:return``}throw Error(`Invalid numComponents: ${e} passed to glslComponentSelectionForNumComponents.`)}var rt=Object.freeze({__proto__:null,arrayConstructorForType:et,glslComponentSelectionForNumComponents:nt,glslPrefixForType:tt,glslTypeForType:V,intForPrecision:Qe,uniformTypeForType:$e}),it=`
#if (${Ke} == ${Qe(I)})
	precision lowp int;
	#if (__VERSION__ == 300)
		precision lowp isampler2D;
		precision lowp usampler2D;
	#endif
#elif (${Ke} == ${Qe(L)})
	precision mediump int;
	#if (__VERSION__ == 300)
		precision mediump isampler2D;
		precision mediump usampler2D;
	#endif
#else 
	#ifdef GL_FRAGMENT_PRECISION_HIGH
		precision highp int;
		#if (__VERSION__ == 300)
			precision highp isampler2D;
			precision highp usampler2D;
		#endif
	#else
		precision mediump int;
		#if (__VERSION__ == 300)
			precision mediump isampler2D;
			precision mediump usampler2D;
		#endif
	#endif
#endif
#if (${qe} == ${Qe(I)})
	precision lowp float;
	precision lowp sampler2D;
#elif (${qe} == ${Qe(L)})
	precision mediump float;
	precision mediump sampler2D;
#else
	#ifdef GL_FRAGMENT_PRECISION_HIGH
		precision highp float;
		precision highp sampler2D;
	#else
		precision mediump float;
		precision mediump sampler2D;
	#endif
#endif
`;function at(e){return e.replace(/\bin\b/g,`attribute`)}function ot(e){return e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)}function st(e,t,n){var r=RegExp(`\\b${ot(t)}\\s*=\\s*\\S[^;]*;`,`sg`),i=e.match(r);if(i)for(var a=0;a<i.length;a++){var o=RegExp(`\\b${ot(t)}\\s*=\\s*(\\S[^;]*);`,`s`),s=i[a].match(o);if(s&&s[1]){var c=RegExp(`\\b${ot(t)}\\s*=\\s*${ot(s[1])}\\s*;`,`s`);e=e.replace(c,`${t} = ${n}(${s[1]});`)}else console.warn(`Could not find value in expression: "${i[a]}"`)}else console.warn(`No assignment found for shader variable ${t}.`);return e}function ct(e,t,n){var r=RegExp(`${t}\\s+\\S[^;]*;`,`g`),i=e.match(r);if(i){var a=RegExp(`${t}\\b`,`g`);e=e.replace(a,`varying ${n}`);for(var o=0;o<i.length;o++){var s=RegExp(`${t}\\s+(\\S[^;]*);`),c=i[o].match(s);c&&c[2]?e=st(e,c[2],n):console.warn(`Could not find variable name in expression: "${i[o]}"`)}}return e}function lt(e){return e=ct(e,`\\bvarying\\s+(u)?int`,`float`),e=ct(e,`\\bvarying\\s+(i|u)vec2`,`vec2`),e=ct(e,`\\bvarying\\s+(i|u)vec3`,`vec3`),e=ct(e,`\\bvarying\\s+(i|u)vec4`,`vec4`),e}function ut(e){return e=e.replace(/(\bflat\s+)?\bout\b/g,`varying`),e=lt(e),e}function dt(e){return e=e.replace(/(\bflat\s+)?\bin\b/g,`varying`),e=lt(e),e}function ft(e,t){for(var n={},r=0;;){var i=e.match(/\b(layout\s*\(\s*location\s*=\s*([0-9]+)\s*\)\s*)?out\s+((lowp|mediump|highp)\s+)?((float|int|uint|([iu]?vec[234]))\s+)?([_$a-zA-Z0-9]+)\s*;/);if(!i){if(Object.keys(n).length===0)return[];for(var a=Object.keys(n),o=a.length,s=Array(r).fill(void 0),c=0;c<o;c++){var l=a[c],u=n[l],d=u.location,f=u.type;if(s[d]!==void 0)throw Error(`Must be exactly one out declaration per layout location in GPUProgram "${t}", conflicting declarations found at location ${d}.`);s[d]={name:l,type:f}}if(a.length!==r+1)throw Error(`Must be exactly one out declaration per layout location in GPUProgram "${t}", layout locations must be sequential (no missing location numbers) starting from 0.`);for(var c=0;c<=r;c++)if(s[c]===void 0)throw Error(`Missing out declaration at location ${c} in GPUProgram "${t}", layout locations must be sequential (no missing location numbers) starting from 0.`);return s}var p=i[8],m=parseInt(i[2]||`0`),h=i[6];if(!h)throw Error(`No type found for out declaration "${i[0]}" for GPUProgram "${t}".`);if(!p)throw Error(`No variable name found for out declaration "${i[0]}" for GPUProgram "${t}".`);if(n[p]){if(n[p].location!==m)throw Error(`All out declarations for variable "${p}" must have same location in GPUProgram "${t}".`)}else m>r&&(r=m),n[p]={location:m,type:h};e=e.replace(i[0],``)}}function pt(e,t){var n=ft(e,t);if(n.length===0)return[e];e=e.replace(/\blayout\s*\(\s*location\s*=\s*([0-9]+)\s*\)\s*/g,``);for(var r=[],i=0,a=n.length;i<a;i++){var o=n[i],s=o.type,c=o.name,l=RegExp(`\\bout\\s+((lowp|mediump|highp)\\s+)?(float|int|uint|([iu]?vec[234]))\\s+${c}\\s*;`,`g`),u=e.replace(l,``);u=u.replace(/\bout\b/g,``);for(var d=!1,f=RegExp(`\\b${c}\\s*=\\s*(\\S.*?);`,`s`);;){var p=u.match(f);if(p&&p[1]){d=!0;var m=``;switch(s){case`float`:case`int`:case`uint`:m=`, 0, 0, 0`;break;case`vec2`:case`ivec2`:case`uvec2`:m=`, 0, 0`;break;case`vec3`:case`ivec3`:case`uvec3`:m=`, 0`}u=u.replace(f,`gl_FragColor = vec4(${p[1]}${m});`)}else{if(!d)throw Error(`No assignment found for out declaration in GPUProgram "${t}".`);break}}r.push(u)}return r}function mt(e){return!!e.match(/\bgl_FragColor\b/)}function ht(e,t,n){var r=mt(e);if(t===M&&r)throw Error(`Found "gl_FragColor" declaration in fragment shader for GPUProgram "${n}": either init GPUComposer with glslVersion = GLSL1 or use GLSL3 syntax in your fragment shader.`)}function gt(e){return e.replace(/\btexture\(/g,`texture2D(`)}function _t(e){return e.replace(/\b(i|u)sampler2D\b/g,`sampler2D`)}function vt(e){return e=e.replace(/\buint\b/g,`int`),e=e.replace(/\buvec2\b/g,`ivec2`),e=e.replace(/\buvec3\b/g,`ivec3`),e=e.replace(/\buvec4\b/g,`ivec4`),e=e.replace(/\buint\(/g,`int(`),e=e.replace(/\buvec2\(/g,`ivec2(`),e=e.replace(/\buvec3\(/g,`ivec3(`),e=e.replace(/\buvec4\(/g,`ivec4(`),e}function yt(e){return e.replace(/\bhighp\b/,`mediump`)}function bt(e){var t=e.length;return e=e.replace(/^\s*\#version\s+([0-9]+(\s+(es)+)?)\s*/,``),e.length!==t&&console.warn(`GPUIO expects shader source that does not contain #version declarations, removing....`),e}function xt(e){var t=e.length;return e=e.replace(/\s*precision\s+((highp)|(mediump)|(lowp))\s+[a-zA-Z0-9]+\s*;/g,``),e.length!==t&&console.warn(`GPUIO expects shader source that does not contain precision declarations, removing....`),e}function St(e){return e=e.replace(/[\t ]*\/\/.*\n/g,``),e=e.replace(/\/\*.*?\*\//gs,``),e}function Ct(e){var t={},n=`\\buniform\\s+(((highp)|(mediump)|(lowp))\\s+)?(i|u)?sampler2D\\s+(\\w+)\\s*;`,r=e.match(new RegExp(n,`g`));if(!r||r.length===0)return[];var i=new RegExp(n);return r.forEach(function(e){var n=e.match(i);if(!n||!n[7]){console.warn(`Could not find sampler2D uniform name in string "${e}".`);return}t[n[7]]=!0}),Object.keys(t)}var wt=Object.freeze({__proto__:null,castVaryingToFloat:lt,checkFragmentShaderForFragColor:ht,getFragmentOuts:ft,getSampler2DsInProgram:Ct,glsl1FragmentIn:dt,glsl1FragmentOut:pt,glsl1Sampler2D:_t,glsl1Texture:gt,glsl1Uint:vt,glsl1VertexIn:at,glsl1VertexOut:ut,highpToMediump:yt,stripComments:St,stripPrecision:xt,stripVersion:bt}),Tt=`GPUIO_WRAP_X`,Et=`GPUIO_WRAP_Y`,Dt=`GPUIO_CAST_INT`,Ot=`GPUIO_FILTER`,kt=`u_gpuio_half_px`,At=`u_gpuio_dimensions`;function jt(e){var t=e.match(/\btexture\(/g);if(!t||t.length===0)return{shaderSource:e,samplerUniforms:[]};var n=Ct(e);if(n.length===0)return{shaderSource:e,samplerUniforms:n};n.forEach(function(t,n){var r=RegExp(`\\btexture(2D)?\\(\\s?${t}\\b`,`gs`);e=e.replace(r,`GPUIO_TEXTURE_POLYFILL${n}(${t}`)}),e.match(/\btexture(2D)?\(/g)?.length&&console.warn(`Fragment shader polyfill has missed some calls to texture().`,e);for(var r={},i=0;i<n.length;i++)r[`${kt}${i}`]=`vec2`,r[`${At}${i}`]=`vec2`;function a(e,t,n){n===void 0&&(n=``);var r=n===``?``:`)`;return`
${n===``?t:`i`}vec4 GPUIO_TEXTURE_POLYFILL${e}(const ${t}sampler2D sampler, const vec2 uv) {
	${t===``?`#if (${Ot}${e} == 0)`:``}
		#if (${Tt}${e} == 0)
			#if (${Et}${e} == 0)
				return ${n}texture(sampler, uv)${r};
			#else
				return ${n}GPUIO_TEXTURE_WRAP_CLAMP_REPEAT(sampler, uv, ${kt}${e})${r};
			#endif
		#else
			#if (${Et}${e} == 0)
				return ${n}GPUIO_TEXTURE_WRAP_REPEAT_CLAMP(sampler, uv, ${kt}${e})${r};
			#else
				return ${n}GPUIO_TEXTURE_WRAP_REPEAT_REPEAT(sampler, uv, ${kt}${e})${r};
			#endif
		#endif
	${t===``?`#else
		#if (${Tt}${e} == 0)
			#if (${Et}${e} == 0)
				return ${n}GPUIO_TEXTURE_BILINEAR_INTERP(sampler, uv, ${kt}${e}, ${At}${e})${r};
			#else
				return ${n}GPUIO_TEXTURE_BILINEAR_INTERP_WRAP_CLAMP_REPEAT(sampler, uv, ${kt}${e}, ${At}${e})${r};
			#endif
		#else
			#if (${Et}${e} == 0)
				return ${n}GPUIO_TEXTURE_BILINEAR_INTERP_WRAP_REPEAT_CLAMP(sampler, uv, ${kt}${e}, ${At}${e})${r};
			#else
				return ${n}GPUIO_TEXTURE_BILINEAR_INTERP_WRAP_REPEAT_REPEAT(sampler, uv, ${kt}${e}, ${At}${e})${r};
			#endif
		#endif
	#endif`:``}
}
`}function o(e){return`
${e}vec4 GPUIO_TEXTURE_WRAP_REPEAT_REPEAT(const ${e}sampler2D sampler, const vec2 uv, const vec2 halfPx) {
	return texture(sampler, GPUIO_WRAP_REPEAT_UV(uv));
}
${e}vec4 GPUIO_TEXTURE_WRAP_REPEAT_CLAMP(const ${e}sampler2D sampler, vec2 uv, const vec2 halfPx) {
	uv.x = GPUIO_WRAP_REPEAT_UV_COORD(uv.x);
	// uv.y = GPUIO_WRAP_CLAMP_UV_COORD(uv.y, halfPx.y);
	return texture(sampler, uv);
}
${e}vec4 GPUIO_TEXTURE_WRAP_CLAMP_REPEAT(const ${e}sampler2D sampler, vec2 uv, const vec2 halfPx) {
	// uv.x = GPUIO_WRAP_CLAMP_UV_COORD(uv.x, halfPx.x);
	uv.y = GPUIO_WRAP_REPEAT_UV_COORD(uv.y);
	return texture(sampler, uv);
}
`}function s(e){var t=e?`GPUIO_TEXTURE_WRAP_${e}`:`texture`,n=e?`, halfPx`:``;return`
vec4 GPUIO_TEXTURE_BILINEAR_INTERP${e?`_WRAP_${e}`:``}(const sampler2D sampler, const vec2 uv, const vec2 halfPx, const vec2 dimensions) {
	vec2 pxFraction = fract(uv * dimensions);
	vec2 offset = halfPx - vec2(0.00001, 0.00001) * max(
			step(abs(pxFraction.x - 0.5), 0.001),
			step(abs(pxFraction.y - 0.5), 0.001)
		);
	vec2 baseUV = uv - offset;
	vec2 diagOffset = vec2(offset.x, -offset.y);
	vec4 minmin = ${t}(sampler, baseUV${n});
	vec4 maxmin = ${t}(sampler, uv + diagOffset${n});
	vec4 minmax = ${t}(sampler, uv - diagOffset${n});
	vec4 maxmax = ${t}(sampler, uv + offset${n});
	vec2 t = fract(baseUV * dimensions);
	vec4 yMin = mix(minmin, maxmin, t.x);
	vec4 yMax = mix(minmax, maxmax, t.x);
	return mix(yMin, yMax, t.y);
}
`}return e=`
${Object.keys(r).map(function(e){return`uniform ${r[e]} ${e};`}).join(`
`)}

float GPUIO_WRAP_REPEAT_UV_COORD(const float coord) {
	return fract(coord + ceil(abs(coord)));
}
vec2 GPUIO_WRAP_REPEAT_UV(const vec2 uv) {
	return fract(uv + ceil(abs(uv)));
}
// float GPUIO_WRAP_CLAMP_UV_COORD(const float coord, const float halfPx) {
// 	return clamp(coord, halfPx, 1.0 - halfPx);
// }

${o(``)}
#if (__VERSION__ == 300)
${[`u`,`i`].map(function(e){return o(e)}).join(`
`)}
#endif

${[null,`REPEAT_REPEAT`,`REPEAT_CLAMP`,`CLAMP_REPEAT`].map(function(e){return s(e)}).join(`
`)}

${n.map(function(e,t){return`#ifndef ${Dt}${t}
	${a(t,``)}
#endif`}).join(`
`)}
#if (__VERSION__ == 300)
${[`u`,`i`].map(function(e){return n.map(function(t,n){return a(n,e)}).join(`
`)}).join(`
`)}
#else
	${n.map(function(e,t){return`#ifdef ${Dt}${t}
	${a(t,``,`ivec4(`)}
#endif`}).join(`
`)}
#endif

${e}`,{shaderSource:e,samplerUniforms:n}}function H(e){switch(e){case`int`:case`uint`:return`float`;case`ivec2`:case`uvec2`:return`vec2`;case`ivec3`:case`uvec3`:return`vec3`;case`ivec4`:case`uvec4`:return`vec4`}throw Error(`Unknown type ${e}.`)}function Mt(e){switch(e){case`bool`:return`float`;case`bvec2`:return`vec2`;case`bvec3`:return`vec3`;case`bvec4`:return`vec4`}throw Error(`Unknown type ${e}.`)}function Nt(e){return`${e} abs(const ${e} a) { return ${e}(abs(${H(e)}(a))); }`}function Pt(e){return`${e} sign(const ${e} a) { return ${e}(sign(${H(e)}(a))); }`}function Ft(e){return`${e} trunc(const ${e} a) { return round(a - fract(a) * sign(a)); }`}function It(e){return`${e} round(const ${e} a) { return floor(a + 0.5); }`}function Lt(e){return`${e} roundEven(const ${e} a) { return 2.0 * round(a / 2.0); }`}function Rt(e,t){return`${e} min(const ${e} a, const ${t} b) { return ${e}(min(${H(e)}(a), ${H(t)}(b))); }`}function zt(e,t){return`${e} max(const ${e} a, const ${t} b) { return ${e}(max(${H(e)}(a), ${H(t)}(b))); }`}function Bt(e,t){return`${e} clamp(const ${e} a, const ${t} min, const ${t} max) { return ${e}(clamp(${H(e)}(a), ${H(t)}(min), ${H(t)}(max))); }`}function Vt(e,t){return`${e} mix(const ${e} a, const ${e} b, const ${t} c) { return mix(a, b, ${Mt(t)}(c)); }`}function Ht(e,t,n){return`a[${e}][${t}] * a[${(e+1)%n}][${(t+1)%n}] - a[${(e+1)%n}][${t}] * a[${e}][${(t+1)%n}]`}function Ut(e,t,n){return[0,1,2].map(function(r){return`a[${e}][${(t+r)%n}] * (${Ht((e+1)%n,(t+1+r)%n,n)})`}).join(` + `)}function Wt(e,t,n){return[0,1,2,3].map(function(r){return`a[${e}][${(t+r)%n}] * (${Ut((e+1)%n,(t+1+r)%n,n)})`}).join(` + `)}function Gt(e){var t=``;return e.includes(`abs`)&&(t+=`


${Nt(`int`)}
${Nt(`ivec2`)}
${Nt(`ivec3`)}
${Nt(`ivec4`)}
`),e.includes(`sign`)&&(t+=`


${Pt(`int`)}
${Pt(`ivec2`)}
${Pt(`ivec3`)}
${Pt(`ivec4`)}
`),e.includes(`round`)&&(t+=`


${It(`float`)}
${It(`vec2`)}
${It(`vec3`)}
${It(`vec4`)}
`),e.includes(`trunc`)&&(t+=`


${Ft(`float`)}
${Ft(`vec2`)}
${Ft(`vec3`)}
${Ft(`vec4`)}
`),e.includes(`roundEven`)&&(t+=`


${Lt(`float`)}
${Lt(`vec2`)}
${Lt(`vec3`)}
${Lt(`vec4`)}
`),e.includes(`min`)&&(t+=`


${Rt(`int`,`int`)}
${Rt(`ivec2`,`ivec2`)}
${Rt(`ivec3`,`ivec3`)}
${Rt(`ivec4`,`ivec4`)}
${Rt(`ivec2`,`int`)}
${Rt(`ivec3`,`int`)}
${Rt(`ivec4`,`int`)}
`),e.includes(`max`)&&(t+=`


${zt(`int`,`int`)}
${zt(`ivec2`,`ivec2`)}
${zt(`ivec3`,`ivec3`)}
${zt(`ivec4`,`ivec4`)}
${zt(`ivec2`,`int`)}
${zt(`ivec3`,`int`)}
${zt(`ivec4`,`int`)}
`),e.includes(`clamp`)&&(t+=`


${Bt(`int`,`int`)}
${Bt(`ivec2`,`ivec2`)}
${Bt(`ivec3`,`ivec3`)}
${Bt(`ivec4`,`ivec4`)}
${Bt(`ivec2`,`int`)}
${Bt(`ivec3`,`int`)}
${Bt(`ivec4`,`int`)}
`),e.includes(`mix`)&&(t+=`


${Vt(`float`,`bool`)}
${Vt(`vec2`,`bvec2`)}
${Vt(`vec3`,`bvec3`)}
${Vt(`vec4`,`bvec4`)}
`),e.includes(`outerProduct`)&&(t+=`


mat2 outerProduct(const vec2 a, const vec2 b) {
	return mat2(
		a.x * b.x, a.x * b.y,
		a.y * b.x, a.y * b.y
	);
}
mat3 outerProduct(const vec3 a, const vec3 b) {
	return mat3(
		a.x * b.x, a.x * b.y, a.x * b.z,
		a.y * b.x, a.y * b.y, a.y * b.z,
		a.z * b.x, a.z * b.y, a.z * b.z
	);
}
mat4 outerProduct(const vec4 a, const vec4 b) {
	return mat4(
		a.x * b.x, a.x * b.y, a.x * b.z, a.x * b.w,
		a.y * b.x, a.y * b.y, a.y * b.z, a.y * b.w,
		a.z * b.x, a.z * b.y, a.z * b.z, a.z * b.w,
		a.w * b.x, a.w * b.y, a.w * b.z, a.w * b.w
	);
}
`),e.includes(`transpose`)&&(t+=`


mat2 transpose(mat2 a) {
	float temp = a[0][1];
	a[0][1] = a[1][0];
	a[1][0] = temp;
	return a;
}
mat3 transpose(mat3 a) {
	float temp = a[0][2];
	a[0][2] = a[2][0];
	a[2][0] = temp;
	temp = a[0][1];
	a[0][1] = a[1][0];
	a[1][0] = temp;
	temp = a[1][2];
	a[1][2] = a[2][1];
	a[2][1] = temp;
	return a;
}
mat4 transpose(mat4 a) {
	float temp = a[0][3];
	a[0][3] = a[3][0];
	a[3][0] = temp;
	temp = a[0][2];
	a[0][2] = a[2][0];
	a[2][0] = temp;
	temp = a[2][3];
	a[2][3] = a[3][2];
	a[3][2] = temp;
	temp = a[0][1];
	a[0][1] = a[1][0];
	a[1][0] = temp;
	temp = a[1][2];
	a[1][2] = a[2][1];
	a[2][1] = temp;
	temp = a[2][3];
	a[2][3] = a[3][2];
	a[3][2] = temp;
	return a;
}
`),e.includes(`determinant`)&&(t+=`


float determinant(const mat2 a) {
	return ${Ht(0,0,2)};
}
float determinant(const mat3 a) {
	return ${Ut(0,0,3)};
}
float determinant(const mat4 a) {
	return ${Wt(0,0,4)};
}
`),e.includes(`sinh`)&&(t+=`


float sinh(const float x) {
	return (pow(${Math.E}, x) - pow(${Math.E}, -x)) / 2.0;
}
`),e.includes(`cosh`)&&(t+=`


float cosh(const float x) {
	return (pow(${Math.E}, x) + pow(${Math.E}, -x)) / 2.0; 
}
`),e.includes(`tanh`)&&(t+=`


float tanh(const float x) {
	float e = exp(2.0 * x);
	return (e - 1.0) / (e + 1.0);
}
`),e.includes(`asinh`)&&(t+=`


float asinh(const float x) {
	return log(x + sqrt(x * x + 1.0));
}
`),e.includes(`asinh`)&&(t+=`


float acosh(const float x) {
	return log(x + sqrt(x * x - 1.0));
}
`),e.includes(`asinh`)&&(t+=`


float atanh(float x) {
	x = (x + 1.0) / (x - 1.0);
	return 0.5 * log(x * sign(x));
}
`),t}function Kt(e,t){return`vec2 index1DToUV(const ${e} index1D, const ${t} dimensions) {
	${e} width = ${e}(dimensions.x);
	${e} y = index1D / width;
	${e} x = index1D - width * y;
	float u = (float(x) + 0.5) / float(dimensions.x);
	float v = (float(y) + 0.5) / float(dimensions.y);
	return vec2(u, v);
}`}function qt(e,t){return`${e} modi(const ${e} x, const ${t} y) { return x - y * (x / y); }`}function Jt(e,t){return`${t} stepi(const ${e} x, const ${t} y) { return ${t}(step(${H(e)}(x), ${H(t)}(y))); }`}function Yt(e,t){return`${e} bitshiftLeft(const ${e} a, const ${t} b) {
	#if (__VERSION__ == 300)
		return a << b;
	#else
		return a * ${e}(pow(${H(t)}(2.0), ${H(t)}(b)));
	#endif
}`}function Xt(e,t){return`${e} bitshiftRight(const ${e} a, const ${t} b) {
	#if (__VERSION__ == 300)
		return a >> b;
	#else
		return ${e}(round(${H(e)}(a) / pow(${H(t)}(2.0), ${H(t)}(b))));
	#endif
}`}function Zt(e){return`int bitwiseOr${e===32?``:e}(int a, int b) {
	#if (__VERSION__ == 300)
		return a | b;
	#else
		int result = 0;
		int n = 1;
		
		for (int i = 0; i < ${e}; i++) {
			if ((modi(a, 2) == 1) || (modi(b, 2) == 1)) {
				result += n;
			}
			a = a / 2;
			b = b / 2;
			n = n * 2;
			if(!(a > 0 || b > 0)) {
				break;
			}
		}
		return result;
	#endif
}`}function Qt(e){return`int bitwiseXOR${e===32?``:e}(int a, int b) {
	#if (__VERSION__ == 300)
		return a ^ b;
	#else
		int result = 0;
		int n = 1;
		
		for (int i = 0; i < ${e}; i++) {
			if ((modi(a, 2) == 1) != (modi(b, 2) == 1)) {
				result += n;
			}
			a = a / 2;
			b = b / 2;
			n = n * 2;
			if(!(a > 0 || b > 0)) {
				break;
			}
		}
		return result;
	#endif
}`}function $t(e){return`int bitwiseAnd${e===32?``:e}(int a, int b) {
	#if (__VERSION__ == 300)
		return a & b;
	#else
		int result = 0;
		int n = 1;
		for (int i = 0; i < ${e}; i++) {
			if ((modi(a, 2) == 1) && (modi(b, 2) == 1)) {
				result += n;
			}
			a = a / 2;
			b = b / 2;
			n = n * 2;
			if(!(a > 0 && b > 0)) {
				break;
			}
		}
		return result;
	#endif
}`}function en(e){return`int bitwiseNot${e===32?``:e}(int a) {
	#if (__VERSION__ == 300)
		return ~a;
	#else
		int result = 0;
		int n = 1;

		for (int i = 0; i < ${e}; i++) {
			if (modi(a, 2) == 0) {
				result += n;
			}
			a = a / 2;
			n = n * 2;
		}
		return result;
	#endif
}`}function tn(e,t){var n=``;return e.includes(`index1DToUV`)&&(n+=`

${Kt(`int`,`ivec2`)}
${Kt(`int`,`vec2`)}
#if (__VERSION__ == 300)
${Kt(`int`,`uvec2`)}
${Kt(`uint`,`uvec2`)}
${Kt(`uint`,`ivec2`)}
${Kt(`uint`,`vec2`)}
#endif
`),(e.includes(`modi`)||t===N&&e.includes(`bitwise`))&&(n+=`

${qt(`int`,`int`)}
${qt(`ivec2`,`ivec2`)}
${qt(`ivec3`,`ivec3`)}
${qt(`ivec4`,`ivec4`)}
${qt(`ivec2`,`int`)}
${qt(`ivec3`,`int`)}
${qt(`ivec4`,`int`)}
#if (__VERSION__ == 300)
${qt(`uint`,`uint`)}
${qt(`uvec2`,`uvec2`)}
${qt(`uvec3`,`uvec3`)}
${qt(`uvec4`,`uvec4`)}
${qt(`uvec2`,`uint`)}
${qt(`uvec3`,`uint`)}
${qt(`uvec4`,`uint`)}
#endif
`),e.includes(`stepi`)&&(n+=`

${Jt(`int`,`int`)}
${Jt(`ivec2`,`ivec2`)}
${Jt(`ivec3`,`ivec3`)}
${Jt(`ivec4`,`ivec4`)}
${Jt(`int`,`ivec2`)}
${Jt(`int`,`ivec3`)}
${Jt(`int`,`ivec4`)}
#if (__VERSION__ == 300)
${Jt(`uint`,`uint`)}
${Jt(`uvec2`,`uvec2`)}
${Jt(`uvec3`,`uvec3`)}
${Jt(`uvec4`,`uvec4`)}
${Jt(`uint`,`uvec2`)}
${Jt(`uint`,`uvec3`)}
${Jt(`uint`,`uvec4`)}
#endif
`),e.includes(`bitshiftLeft`)&&(n+=`

${Yt(`int`,`int`)}
${Yt(`ivec2`,`ivec2`)}
${Yt(`ivec3`,`ivec3`)}
${Yt(`ivec4`,`ivec4`)}
${Yt(`ivec2`,`int`)}
${Yt(`ivec3`,`int`)}
${Yt(`ivec4`,`int`)}
#if (__VERSION__ == 300)
${Yt(`uint`,`uint`)}
${Yt(`uvec2`,`uvec2`)}
${Yt(`uvec3`,`uvec3`)}
${Yt(`uvec4`,`uvec4`)}
${Yt(`uvec2`,`uint`)}
${Yt(`uvec3`,`uint`)}
${Yt(`uvec4`,`uint`)}
#endif
`),e.includes(`bitshiftRight`)&&(n+=`

${Xt(`int`,`int`)}
${Xt(`ivec2`,`ivec2`)}
${Xt(`ivec3`,`ivec3`)}
${Xt(`ivec4`,`ivec4`)}
${Xt(`ivec2`,`int`)}
${Xt(`ivec3`,`int`)}
${Xt(`ivec4`,`int`)}
#if (__VERSION__ == 300)
${Xt(`uint`,`uint`)}
${Xt(`uvec2`,`uvec2`)}
${Xt(`uvec3`,`uvec3`)}
${Xt(`uvec4`,`uvec4`)}
${Xt(`uvec2`,`uint`)}
${Xt(`uvec3`,`uint`)}
${Xt(`uvec4`,`uint`)}
#endif
`),e.includes(`bitwiseOr`)&&(n+=`

${Zt(8)}
${Zt(16)}
${Zt(32)}
#if (__VERSION__ == 300)
${[8,16,``].map(function(e){return`
uint bitwiseOr${e}(uint a, uint b) {
	return uint(bitwiseOr${e}(int(a), int(b)));
}`}).join(`
`)}
#endif
`),e.includes(`bitwiseXOR`)&&(n+=`

${Qt(8)}
${Qt(16)}
${Qt(32)}
#if (__VERSION__ == 300)
${[8,16,``].map(function(e){return`
uint bitwiseXOR${e}(uint a, uint b) {
	return uint(bitwiseXOR${e}(int(a), int(b)));
}`}).join(`
`)}
#endif
`),e.includes(`bitwiseAnd`)&&(n+=`

${$t(8)}
${$t(16)}
${$t(32)}
#if (__VERSION__ == 300)
${[8,16,``].map(function(e){return`
uint bitwiseAnd${e}(uint a, uint b) {
	return uint(bitwiseAnd${e}(int(a), int(b)));
}`}).join(`
`)}
#endif
`),e.includes(`bitwiseNot`)&&(n+=`

${en(8)}
${en(16)}
${en(32)}
#if (__VERSION__ == 300)
${[8,16,``].map(function(e){return`
uint bitwiseNot${e}(uint a) {
	return uint(bitwiseNot${e}(int(a)));
}`}).join(`
`)}
#endif
`),n}var nn=Object.freeze({__proto__:null,GLSL1Polyfills:Gt,SAMPLER2D_CAST_INT:Dt,SAMPLER2D_DIMENSIONS_UNIFORM:At,SAMPLER2D_FILTER:Ot,SAMPLER2D_HALF_PX_UNIFORM:kt,SAMPLER2D_WRAP_X:Tt,SAMPLER2D_WRAP_Y:Et,fragmentShaderPolyfills:tn,texturePolyfill:jt}),U={supportsWebGL2:void 0,supportsHighpVertex:void 0,supportsHighpFragment:void 0,mediumpVertexPrecision:void 0,mediumpFragmentPrecision:void 0};function rn(e){return e===d||e===u}function an(e){return e===f||e===m||e===g}function on(e){return e===p||e===h||e===_}function sn(e){return an(e)||on(e)}function cn(e){for(var t=``,n=Object.keys(e),r=0;r<n.length;r++){var i=n[r];if(!l.isString(i)||!l.isString(e[i]))throw Error(`GPUProgram compile time constants must be passed in as key value pairs that are both strings, got key value pair of type [${typeof i} : ${typeof e[i]}] for key ${i}.`);t+=`#define ${i} ${e[i]}
`}return t}function ln(e,t,n,r,i){var a,o=e===M?`#version ${M}
`:``,s=r?cn(r):``,c=cn((a={},a[Ke]=`${Qe(t)}`,a[qe]=`${Qe(n)}`,a));return``.concat(o,i||``,s,c,it)}function un(e,t,n,r,i,a,o,s,c,l,u){u===void 0&&(u=!1);var d=e.createShader(a);if(!d)return s(`Unable to init gl shader.`),null;var f=`${ln(t,n,r,c,l)}${i}`;return e.shaderSource(d,f),e.compileShader(d),u&&!e.getShaderParameter(d,e.COMPILE_STATUS)?(console.log(f.split(`
`).map(function(e,t){return`${t}	${e}`}).join(`
`)),s(`Could not compile ${a===e.FRAGMENT_SHADER?`fragment`:`vertex`} shader for program "${o}": ${e.getShaderInfoLog(d)}.`),null):d}function dn(e,t,n,r,i){var a=e.createProgram();if(!a){i(`Unable to init GL program for GPUProgram "${r}", gl.createProgram() has failed.`);return}if(e.attachShader(a,t),e.attachShader(a,n),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS)){i(`GPUProgram "${r}" failed to link: ${e.getProgramInfoLog(a)}`);return}return a}function fn(e){return typeof WebGL2RenderingContext<`u`&&e instanceof WebGL2RenderingContext||typeof WebGL2ComputeRenderingContext<`u`&&e instanceof WebGL2ComputeRenderingContext}function pn(){return U.supportsWebGL2===void 0&&(U.supportsWebGL2=fn(document.createElement(`canvas`).getContext(P))),U.supportsWebGL2}function mn(e){return e.checkFramebufferStatus(e.FRAMEBUFFER)==e.FRAMEBUFFER_COMPLETE}function hn(e,t){var n=document.createElement(`canvas`).getContext(ee);if(!n)throw Error(`Unable to init webgl context.`);try{var r=un(n,N,R,R,e,n.VERTEX_SHADER,`highpFragmentTest`,Oe),i=un(n,N,R,R,t,n.FRAGMENT_SHADER,`highpFragmentTest`,Oe),a=dn(n,r,i,`highpFragmentTest`,Oe);n.deleteProgram(a),n.deleteShader(r),n.deleteShader(i)}catch{return!1}return!0}function gn(){return U.supportsHighpVertex===void 0&&(U.supportsHighpVertex=hn(`void main() { highp float test = 0.524; gl_Position = vec4(test, test, 0, 1); }`,`void main() { gl_FragColor = vec4(0); }`)),U.supportsHighpVertex}function _n(){return U.supportsHighpFragment===void 0&&(U.supportsHighpFragment=hn(`void main() { gl_Position = vec4(0.5, 0.5, 0, 1); }`,`void main() { highp float test = 1.35; gl_FragColor = vec4(test); }`)),U.supportsHighpFragment}function vn(e,t,n,r,i){var a=dn(t,r,n,e,Oe);if(!a)throw Error(`Unable to init WebGLProgram.`);var o=t.getAttribLocation(a,`position`),s=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,s),t.bufferData(t.ARRAY_BUFFER,1,t.STATIC_DRAW),t.enableVertexAttribArray(o),t.vertexAttribPointer(o,1,t.UNSIGNED_BYTE,!1,0,0),t.viewport(0,0,1,1),t.useProgram(a),i(a),t.drawArrays(t.POINTS,0,1);var c=new Uint8Array(4);return t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,c),t.disableVertexAttribArray(o),t.deleteProgram(a),t.deleteShader(r),t.deleteShader(n),t.deleteBuffer(s),c}function yn(){if(U.mediumpVertexPrecision===void 0){var e=document.createElement(`canvas`).getContext(`webgl`);if(!e)throw Error(`Unable to init webgl context.`);var t=un(e,N,L,L,`
	attribute vec4 position;  // needed because of another bug in Safari
	uniform mediump vec3 v;
	varying mediump vec4 v_result;
	void main() {
		gl_Position = position;
		gl_PointSize = 1.0;
		v_result = vec4(normalize(v) * 0.5 + 0.5, 1);
	}
		`,e.VERTEX_SHADER,`mediumpPrecisionVertexTest`,Oe);if(!t)throw Error(`Unable to init vertex shader.`);var n=un(e,N,L,L,`
	varying mediump vec4 v_result;
	void main() {
		gl_FragColor = v_result;
	}
		`,e.FRAGMENT_SHADER,`mediumpPrecisionVertexTest`,Oe);if(!n)throw Error(`Unable to init fragment shader.`);var r=Math.sqrt(2**31-1),i=(r/Math.sqrt(r*r*3)*.5+.5)*255|0,a=vn(`mediumpPrecisionVertexTest`,e,n,t,function(t){var n=e.getUniformLocation(t,`v`);e.uniform3f(n,r,r,r)});U.mediumpVertexPrecision=Math.abs(a[0]-i)>16?L:R}return U.mediumpVertexPrecision}function bn(){if(U.mediumpFragmentPrecision===void 0){var e=document.createElement(`canvas`).getContext(`webgl`);if(!e)throw Error(`Unable to init webgl context.`);var t=un(e,N,L,L,`
	attribute vec4 position;  // needed because of another bug in Safari
	void main() {
		gl_Position = position;
		gl_PointSize = 1.0;
	}
		`,e.VERTEX_SHADER,`mediumpPrecisionFragmentTest`,Oe);if(!t)throw Error(`Unable to init vertex shader.`);var n=un(e,N,L,L,`
	uniform mediump vec3 v;
	void main() {
		gl_FragColor = vec4(normalize(v) * 0.5 + 0.5, 1);
	}
		`,e.FRAGMENT_SHADER,`mediumpPrecisionFragmentTest`,Oe);if(!n)throw Error(`Unable to init fragment shader.`);var r=Math.sqrt(2**31-1),i=(r/Math.sqrt(r*r*3)*.5+.5)*255|0,a=vn(`mediumpPrecisionFragmentTest`,e,n,t,function(t){var n=e.getUniformLocation(t,`v`);e.uniform3f(n,r,r,r)});U.mediumpFragmentPrecision=Math.abs(a[0]-i)>16?L:R}return U.mediumpFragmentPrecision}function xn(e){return e>0&&!(e&e-1)}function Sn(e){for(var t=new Float32Array(e),n=0;n<e;n++)t[n]=n;return t}function Cn(e){return e=bt(e),e=xt(e),e=St(e),e}function wn(e){return e=_t(e),e=vt(e),e=gt(e),e}function Tn(e){return e=wn(e),e=at(e),e=ut(e),e}function En(e,t){return e=wn(e),e=dt(e),pt(e,t)}function Dn(e,t){return e=Cn(e),gn()||(console.warn(`highp not supported in vertex shader in this browser, falling back to mediump.`),e=yt(e)),t===M?e:Tn(e)}function On(e,t,n){var r;e=Cn(e),ht(e,t,n),_n()||(console.warn(`highp not supported in fragment shader in this browser, falling back to mediump.`),e=yt(e)),e=tn(e,t)+e;var i;if(r=jt(e),e=r.shaderSource,i=r.samplerUniforms,t!==M){for(var a=En(e,n),o=0,s=a.length;o<s;o++)a[o]=Gt(a[o])+a[o];if(e=a.shift(),a.length)return{shaderSource:e,samplerUniforms:i,additionalSources:a}}return{shaderSource:e,samplerUniforms:i}}function kn(e,t,n,r){if(t===d){if(l.isArray(e)){for(var i=0;i<e.length;i++)if(!l.isFiniteNumber(e[i]))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected float or float[] of length 1-4.`)}else if(!l.isFiniteNumber(e))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected float or float[] of length 1-4.`);if(!l.isArray(e)||e.length===1)return ne;if(e.length===2)return re;if(e.length===3)return ie;if(e.length===4)return ae;throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected float or float[] of length 1-4.`)}if(t===_){if(l.isArray(e)){for(var i=0;i<e.length;i++)if(!l.isInteger(e[i]))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected int or int[] of length 1-4.`)}else if(!l.isInteger(e))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected int or int[] of length 1-4.`);if(!l.isArray(e)||e.length===1)return oe;if(e.length===2)return z;if(e.length===3)return se;if(e.length===4)return ce;throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected int or int[] of length 1-4.`)}if(t===y){if(l.isArray(e)){for(var i=0;i<e.length;i++)if(!l.isNonNegativeInteger(e[i]))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected uint or uint[] of length 1-4.`)}else if(!l.isNonNegativeInteger(e))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected uint or uint[] of length 1-4.`);if(!l.isArray(e)||e.length===1)return le;if(e.length===2)return B;if(e.length===3)return ue;if(e.length===4)return de;throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected uint or uint[] of length 1-4.`)}if(t===v){if(l.isArray(e)){for(var i=0;i<e.length;i++)if(!l.isBoolean(e[i]))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected bool or bool[] of length 1-4.`)}else if(!l.isBoolean(e))throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected bool or bool[] of length 1-4.`);if(!l.isArray(e)||e.length===1)return fe;if(e.length===2)return pe;if(e.length===3)return me;if(e.length===4)return he;throw Error(`Invalid value ${JSON.stringify(e)} for uniform "${n}" in program "${r}", expected boolean.`)}throw Error(`Invalid type "${t}" for uniform "${n}" in program "${r}", expected ${d} or ${_} or ${v}.`)}function An(e,t){return t.findIndex(function(t){return t===e||t.layer===e})}function jn(e,t,n,r){return new Promise(function(i,a){function o(){var s=e.clientWaitSync(t,n,0);if(s===e.WAIT_FAILED){a();return}if(s===e.TIMEOUT_EXPIRED){setTimeout(o,r);return}i()}o()})}function Mn(e,t,n,r,o){return i(this,void 0,void 0,function(){var i;return a(this,function(a){switch(a.label){case 0:return i=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0),e.flush(),[4,jn(e,i,0,10)];case 1:return a.sent(),e.deleteSync(i),e.bindBuffer(t,n),e.getBufferSubData(t,r,o),e.bindBuffer(t,null),[2]}})})}function Nn(e,t,n,r,o,s,c,l){return i(this,void 0,void 0,function(){var i;return a(this,function(a){switch(a.label){case 0:return i=e.createBuffer(),e.bindBuffer(e.PIXEL_PACK_BUFFER,i),e.bufferData(e.PIXEL_PACK_BUFFER,l.byteLength,e.STREAM_READ),e.readPixels(t,n,r,o,s,c,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),[4,Mn(e,e.PIXEL_PACK_BUFFER,i,0,l)];case 1:return a.sent(),e.deleteBuffer(i),[2,l]}})})}var Pn={};Object.defineProperty(Pn,"__esModule",{value:!0});var Fn=Pn.changeDpiBlob=Yn;Pn.changeDpiDataUrl=Xn;function In(e){if(Array.isArray(e)){for(var t=0,n=Array(e.length);t<e.length;t++)n[t]=e[t];return n}return Array.from(e)}function Ln(){for(var e=new Int32Array(256),t=0;t<256;t++){for(var n=t,r=0;r<8;r++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n}return e}function Rn(e){var t=-1;zn||=Ln();for(var n=0;n<e.length;n++)t=zn[(t^e[n])&255]^t>>>8;return t^-1}var zn=void 0,Bn=`image/png`,Vn=`image/jpeg`,Hn=`AAlwSFlz`,Un=`AAAJcEhZ`,Wn=`AAAACXBI`,Gn=112,Kn=72,qn=89,Jn=115;function Yn(e,t){var n=e.slice(0,33);return new Promise(function(r,i){var a=new FileReader;a.onload=function(){var n=new Uint8Array(a.result),i=e.slice(33),o=$n(n,t,e.type);r(new Blob([o,i],{type:e.type}))},a.readAsArrayBuffer(n)})}function Xn(e,t){var n=e.split(`,`),r=n[0],i=n[1],a=void 0,o=void 0,s=!1;if(r.indexOf(Bn)!==-1){a=Bn;var c=Zn(i);c>=0?(o=Math.ceil((c+28)/3)*4,s=!0):o=44}r.indexOf(Vn)!==-1&&(a=Vn,o=24);for(var l=i.substring(0,o),u=i.substring(o),d=atob(l),f=new Uint8Array(d.length),p=0;p<f.length;p++)f[p]=d.charCodeAt(p);var m=$n(f,t,a,s);return[r,`,`,btoa(String.fromCharCode.apply(String,In(m))),u].join(``)}function Zn(e){var t=e.indexOf(Hn);return t===-1&&(t=e.indexOf(Un)),t===-1&&(t=e.indexOf(Wn)),t}function Qn(e){for(var t=e.length-1;t>=4;t--)if(e[t-4]===9&&e[t-3]===Gn&&e[t-2]===Kn&&e[t-1]===qn&&e[t]===Jn)return t-3}function $n(e,t,n,r){if(n===Vn)return e[13]=1,e[14]=t>>8,e[15]=t&255,e[16]=t>>8,e[17]=t&255,e;if(n===Bn){var i=new Uint8Array(13);t*=39.3701,i[0]=Gn,i[1]=Kn,i[2]=qn,i[3]=Jn,i[4]=t>>>24,i[5]=t>>>16,i[6]=t>>>8,i[7]=t&255,i[8]=i[4],i[9]=i[5],i[10]=i[6],i[11]=i[7],i[12]=1;var a=Rn(i),o=new Uint8Array(4);if(o[0]=a>>>24,o[1]=a>>>16,o[2]=a>>>8,o[3]=a&255,r){var s=Qn(e);return e.set(i,s),e.set(o,s+13),e}var c=new Uint8Array(4);c[0]=0,c[1]=0,c[2]=0,c[3]=9;var l=new Uint8Array(54);return l.set(e,0),l.set(c,33),l.set(i,37),l.set(o,50),l}}let er=`This constructor is not a subclass of Float16Array`,tr=`The constructor property value is not an object`,nr=`Attempting to access detached ArrayBuffer`,rr=`Cannot convert undefined or null to object`,ir=`Cannot mix BigInt and other types, use explicit conversions`,ar=`@@iterator property is not callable`,or=`Reduce of empty array with no initial value`,sr=`Offset is out of bounds`;function W(e){return(t,...n)=>lr(e,t,n)}function cr(e,t){return W(pr(e,t).get)}let{apply:lr,construct:ur,defineProperty:dr,get:fr,getOwnPropertyDescriptor:pr,getPrototypeOf:mr,has:hr,ownKeys:gr,set:_r,setPrototypeOf:vr}=Reflect,yr=Proxy,{MAX_SAFE_INTEGER:br,isFinite:xr,isNaN:Sr}=Number,{iterator:Cr,species:wr,toStringTag:Tr,for:Er}=Symbol,Dr=Object,{create:Or,defineProperty:kr,freeze:Ar,is:jr}=Dr,Mr=Dr.prototype,Nr=Mr.__lookupGetter__?W(Mr.__lookupGetter__):(e,t)=>{if(e==null)throw q(rr);let n=Dr(e);do{let e=pr(n,t);if(e!==void 0)return Pr(e,`get`)?e.get:void 0}while((n=mr(n))!==null)},Pr=Dr.hasOwn||W(Mr.hasOwnProperty),Fr=Array,Ir=Fr.isArray,Lr=Fr.prototype,Rr=W(Lr.join),zr=W(Lr.push),Br=W(Lr.toLocaleString),Vr=Lr[Cr],Hr=W(Vr),Ur=Math.trunc,Wr=ArrayBuffer,Gr=Wr.isView,Kr=Wr.prototype,qr=W(Kr.slice),Jr=cr(Kr,`byteLength`),Yr=typeof SharedArrayBuffer<`u`?SharedArrayBuffer:null,Xr=Yr&&cr(Yr.prototype,`byteLength`),Zr=mr(Uint8Array),Qr=Zr.from,G=Zr.prototype,$r=G[Cr],ei=W(G.keys),ti=W(G.values),ni=W(G.entries),ri=W(G.set),ii=W(G.reverse),ai=W(G.fill),oi=W(G.copyWithin),si=W(G.sort),ci=W(G.slice),li=W(G.subarray),ui=cr(G,`buffer`),di=cr(G,`byteOffset`),K=cr(G,`length`),fi=cr(G,Tr),pi=Uint16Array,mi=(...e)=>lr(Qr,pi,e),hi=Uint32Array,gi=Float32Array,_i=mr([][Cr]()),vi=W(_i.next),yi=W((function*(){})().next),bi=mr(_i),xi=DataView.prototype,Si=W(xi.getUint16),Ci=W(xi.setUint16),q=TypeError,wi=RangeError,Ti=WeakSet,Ei=Ti.prototype,Di=W(Ei.add),Oi=W(Ei.has),ki=WeakMap,Ai=ki.prototype,ji=W(Ai.get),Mi=W(Ai.has),Ni=W(Ai.set),Pi=new ki,Fi=Or(null,{next:{value:function(){let e=ji(Pi,this);return vi(e)}},[Cr]:{value:function(){return this}}});function Ii(e){if(e[Cr]===Vr)return e;let t=Or(Fi);return Ni(Pi,t,Hr(e)),t}let Li=new ki,Ri=Or(bi,{next:{value:function(){let e=ji(Li,this);return yi(e)},writable:!0,configurable:!0}});for(let e of gr(_i))e!==`next`&&kr(Ri,e,pr(_i,e));function zi(e){let t=Or(Ri);return Ni(Li,t,e),t}function Bi(e){return typeof e==`object`&&!!e||typeof e==`function`}function Vi(e){return typeof e==`object`&&!!e}function Hi(e){return fi(e)!==void 0}function Ui(e){let t=fi(e);return t===`BigInt64Array`||t===`BigUint64Array`}function Wi(e){try{return Jr(e),!0}catch{return!1}}function Gi(e){if(Yr===null)return!1;try{return Xr(e),!0}catch{return!1}}function Ki(e){return Ir(e)?e[Cr]===Vr||e[Cr]()[Tr]===`Array Iterator`:!1}function qi(e){return Hi(e)?e[Cr]===$r||e[Cr]()[Tr]===`Array Iterator`:!1}function Ji(e){if(typeof e!=`string`)return!1;let t=+e;return e!==t+``||!xr(t)?!1:t===Ur(t)}let Yi=Er(`__Float16Array__`);function Xi(e){if(!Vi(e))return!1;let t=mr(e);if(!Vi(t))return!1;let n=t.constructor;if(n===void 0)return!1;if(!Bi(n))throw q(tr);return hr(n,Yi)}let Zi=new Wr(4),Qi=new gi(Zi),$i=new hi(Zi),ea=new hi(512),ta=new hi(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(ea[e]=0,ea[e|256]=32768,ta[e]=24,ta[e|256]=24):t<-14?(ea[e]=1024>>-t-14,ea[e|256]=1024>>-t-14|32768,ta[e]=-t-1,ta[e|256]=-t-1):t<=15?(ea[e]=t+15<<10,ea[e|256]=t+15<<10|32768,ta[e]=13,ta[e|256]=13):t<128?(ea[e]=31744,ea[e|256]=64512,ta[e]=24,ta[e|256]=24):(ea[e]=31744,ea[e|256]=64512,ta[e]=13,ta[e|256]=13)}function na(e){Qi[0]=e;let t=$i[0],n=t>>23&511;return ea[n]+((t&8388607)>>ta[n])}let ra=new hi(2048),ia=new hi(64),aa=new hi(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,ra[e]=t|n}for(let e=1024;e<2048;++e)ra[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)ia[e]=e<<23;ia[31]=1199570944,ia[32]=2147483648;for(let e=33;e<63;++e)ia[e]=2147483648+(e-32<<23);ia[63]=3347054592;for(let e=1;e<64;++e)e!==32&&(aa[e]=1024);function J(e){let t=e>>10;return $i[0]=ra[aa[t]+(e&1023)]+ia[t],Qi[0]}function oa(e){let t=+e;return Sr(t)||t===0?0:Ur(t)}function sa(e){let t=oa(e);return t<0?0:t<br?t:br}function ca(e,t){if(!Bi(e))throw q(`This is not an object`);let n=e.constructor;if(n===void 0)return t;if(!Bi(n))throw q(tr);return n[wr]??t}function la(e){if(Gi(e))return!1;try{return qr(e,0,0),!1}catch{}return!0}function ua(e,t){let n=Sr(e),r=Sr(t);if(n&&r)return 0;if(n)return 1;if(r||e<t)return-1;if(e>t)return 1;if(e===0&&t===0){let n=jr(e,0),r=jr(t,0);if(!n&&r)return-1;if(n&&!r)return 1}return 0}let da=new ki;function fa(e){return Mi(da,e)||!Gr(e)&&Xi(e)}function Y(e){if(!fa(e))throw q(`This is not a Float16Array object`)}function pa(e,t){let n=fa(e),r=Hi(e);if(!n&&!r)throw q(`Species constructor didn't return TypedArray object`);if(typeof t==`number`){let r;if(n){let t=X(e);r=K(t)}else r=K(e);if(r<t)throw q(`Derived constructor created TypedArray object which was too small length`)}if(Ui(e))throw q(ir)}function X(e){let t=ji(da,e);if(t!==void 0){if(la(ui(t)))throw q(nr);return t}let n=e.buffer;if(la(n))throw q(nr);let r=ur(Z,[n,e.byteOffset,e.length],e.constructor);return ji(da,r)}function ma(e){let t=K(e),n=[];for(let r=0;r<t;++r)n[r]=J(e[r]);return n}let ha=new Ti;for(let e of gr(G)){if(e===Tr)continue;let t=pr(G,e);Pr(t,`get`)&&typeof t.get==`function`&&Di(ha,t.get)}let ga=Ar({get(e,t,n){return Ji(t)&&Pr(e,t)?J(fr(e,t)):Oi(ha,Nr(e,t))?fr(e,t):fr(e,t,n)},set(e,t,n,r){return Ji(t)&&Pr(e,t)?_r(e,t,na(n)):_r(e,t,n,r)},getOwnPropertyDescriptor(e,t){if(Ji(t)&&Pr(e,t)){let n=pr(e,t);return n.value=J(n.value),n}return pr(e,t)},defineProperty(e,t,n){return Ji(t)&&Pr(e,t)&&Pr(n,`value`)&&(n.value=na(n.value)),dr(e,t,n)}});class Z{constructor(e,t,n){let r;if(fa(e))r=ur(pi,[X(e)],new.target);else if(Bi(e)&&!Wi(e)){let t,n;if(Hi(e)){t=e,n=K(e);let i=ui(e),a=Gi(i)?Wr:ca(i,Wr);if(la(i))throw q(nr);if(Ui(e))throw q(ir);let o=new a(n*2);r=ur(pi,[o],new.target)}else{let i=e[Cr];if(i!=null&&typeof i!=`function`)throw q(ar);i==null?(t=e,n=sa(t.length)):Ki(e)?(t=e,n=e.length):(t=[...e],n=t.length),r=ur(pi,[n],new.target)}for(let e=0;e<n;++e)r[e]=na(t[e])}else r=ur(pi,arguments,new.target);let i=new yr(r,ga);return Ni(da,i,r),i}static from(e,...t){let n=this;if(!hr(n,Yi))throw q(er);if(n===Z){if(fa(e)&&t.length===0){let t=X(e),n=new pi(ui(t),di(t),K(t));return new Z(ui(ci(n)))}if(t.length===0)return new Z(ui(mi(e,na)));let n=t[0],r=t[1];return new Z(ui(mi(e,function(e,...t){return na(lr(n,this,[e,...Ii(t)]))},r)))}let r,i,a=e[Cr];if(a!=null&&typeof a!=`function`)throw q(ar);if(a!=null)Ki(e)?(r=e,i=e.length):qi(e)?(r=e,i=K(e)):(r=[...e],i=r.length);else{if(e==null)throw q(rr);r=Dr(e),i=sa(r.length)}let o=new n(i);if(t.length===0)for(let e=0;e<i;++e)o[e]=r[e];else{let e=t[0],n=t[1];for(let t=0;t<i;++t)o[t]=lr(e,n,[r[t],t])}return o}static of(...e){let t=this;if(!hr(t,Yi))throw q(er);let n=e.length;if(t===Z){let t=new Z(n),r=X(t);for(let t=0;t<n;++t)r[t]=na(e[t]);return t}let r=new t(n);for(let t=0;t<n;++t)r[t]=e[t];return r}keys(){Y(this);let e=X(this);return ei(e)}values(){Y(this);let e=X(this);return zi((function*(){for(let t of ti(e))yield J(t)})())}entries(){Y(this);let e=X(this);return zi((function*(){for(let[t,n]of ni(e))yield[t,J(n)]})())}at(e){Y(this);let t=X(this),n=K(t),r=oa(e),i=r>=0?r:n+r;if(!(i<0||i>=n))return J(t[i])}map(e,...t){Y(this);let n=X(this),r=K(n),i=t[0],a=ca(n,Z);if(a===Z){let t=new Z(r),a=X(t);for(let t=0;t<r;++t){let r=J(n[t]);a[t]=na(lr(e,i,[r,t,this]))}return t}let o=new a(r);pa(o,r);for(let t=0;t<r;++t){let r=J(n[t]);o[t]=lr(e,i,[r,t,this])}return o}filter(e,...t){Y(this);let n=X(this),r=K(n),i=t[0],a=[];for(let t=0;t<r;++t){let r=J(n[t]);lr(e,i,[r,t,this])&&zr(a,r)}let o=new(ca(n,Z))(a);return pa(o),o}reduce(e,...t){Y(this);let n=X(this),r=K(n);if(r===0&&t.length===0)throw q(or);let i,a;t.length===0?(i=J(n[0]),a=1):(i=t[0],a=0);for(let t=a;t<r;++t)i=e(i,J(n[t]),t,this);return i}reduceRight(e,...t){Y(this);let n=X(this),r=K(n);if(r===0&&t.length===0)throw q(or);let i,a;t.length===0?(i=J(n[r-1]),a=r-2):(i=t[0],a=r-1);for(let t=a;t>=0;--t)i=e(i,J(n[t]),t,this);return i}forEach(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=0;t<r;++t)lr(e,i,[J(n[t]),t,this])}find(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=0;t<r;++t){let r=J(n[t]);if(lr(e,i,[r,t,this]))return r}}findIndex(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=0;t<r;++t){let r=J(n[t]);if(lr(e,i,[r,t,this]))return t}return-1}findLast(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=r-1;t>=0;--t){let r=J(n[t]);if(lr(e,i,[r,t,this]))return r}}findLastIndex(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=r-1;t>=0;--t){let r=J(n[t]);if(lr(e,i,[r,t,this]))return t}return-1}every(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=0;t<r;++t)if(!lr(e,i,[J(n[t]),t,this]))return!1;return!0}some(e,...t){Y(this);let n=X(this),r=K(n),i=t[0];for(let t=0;t<r;++t)if(lr(e,i,[J(n[t]),t,this]))return!0;return!1}set(e,...t){Y(this);let n=X(this),r=oa(t[0]);if(r<0)throw wi(sr);if(e==null)throw q(rr);if(Ui(e))throw q(ir);if(fa(e))return ri(X(this),X(e),r);if(Hi(e)&&la(ui(e)))throw q(nr);let i=K(n),a=Dr(e),o=sa(a.length);if(r===1/0||o+r>i)throw wi(sr);for(let e=0;e<o;++e)n[e+r]=na(a[e])}reverse(){Y(this);let e=X(this);return ii(e),this}fill(e,...t){Y(this);let n=X(this);return ai(n,na(e),...Ii(t)),this}copyWithin(e,t,...n){Y(this);let r=X(this);return oi(r,e,t,...Ii(n)),this}sort(e){Y(this);let t=X(this),n=e===void 0?ua:e;return si(t,(e,t)=>n(J(e),J(t))),this}slice(e,t){Y(this);let n=X(this),r=ca(n,Z);if(r===Z){let r=new pi(ui(n),di(n),K(n));return new Z(ui(ci(r,e,t)))}let i=K(n),a=oa(e),o=t===void 0?i:oa(t),s;s=a===-1/0?0:a<0?i+a>0?i+a:0:i<a?i:a;let c;c=o===-1/0?0:o<0?i+o>0?i+o:0:i<o?i:o;let l=c-s>0?c-s:0,u=new r(l);if(pa(u,l),l===0)return u;if(la(ui(n)))throw q(nr);let d=0;for(;s<c;)u[d]=J(n[s]),++s,++d;return u}subarray(e,t){Y(this);let n=X(this),r=ca(n,Z),i=new pi(ui(n),di(n),K(n)),a=li(i,e,t),o=new r(ui(a),di(a),K(a));return pa(o),o}indexOf(e,...t){Y(this);let n=X(this),r=K(n),i=oa(t[0]);if(i===1/0)return-1;i<0&&(i+=r,i<0&&(i=0));for(let t=i;t<r;++t)if(Pr(n,t)&&J(n[t])===e)return t;return-1}lastIndexOf(e,...t){Y(this);let n=X(this),r=K(n),i=t.length>=1?oa(t[0]):r-1;if(i===-1/0)return-1;i>=0?i=i<r-1?i:r-1:i+=r;for(let t=i;t>=0;--t)if(Pr(n,t)&&J(n[t])===e)return t;return-1}includes(e,...t){Y(this);let n=X(this),r=K(n),i=oa(t[0]);if(i===1/0)return!1;i<0&&(i+=r,i<0&&(i=0));let a=Sr(e);for(let t=i;t<r;++t){let r=J(n[t]);if(a&&Sr(r)||r===e)return!0}return!1}join(e){Y(this);let t=ma(X(this));return Rr(t,e)}toLocaleString(...e){Y(this);let t=ma(X(this));return Br(t,...Ii(e))}get[Tr](){if(fa(this))return`Float16Array`}}kr(Z,`BYTES_PER_ELEMENT`,{value:2}),kr(Z,Yi,{}),vr(Z,Zr);let _a=Z.prototype;kr(_a,`BYTES_PER_ELEMENT`,{value:2}),kr(_a,Cr,{value:_a.values,writable:!0,configurable:!0}),vr(_a,G);function va(e){return Hi(e)||fa(e)}function ya(e,t,...n){return J(Si(e,t,...Ii(n)))}function ba(e,t,n,...r){return Ci(e,t,na(n),...Ii(r))}var xa={exports:{}};(function(e,t){(function(e,t){t()})(s,function(){function t(e,t){return t===void 0?t={autoBom:!1}:typeof t!=`object`&&(console.warn(`Deprecated: Expected third argument to be a object`),t={autoBom:!t}),t.autoBom&&/^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type)?new Blob([`﻿`,e],{type:e.type}):e}function n(e,t,n){var r=new XMLHttpRequest;r.open(`GET`,e),r.responseType=`blob`,r.onload=function(){c(r.response,t,n)},r.onerror=function(){console.error(`could not download file`)},r.send()}function r(e){var t=new XMLHttpRequest;t.open(`HEAD`,e,!1);try{t.send()}catch{}return 200<=t.status&&299>=t.status}function i(e){try{e.dispatchEvent(new MouseEvent(`click`))}catch{var t=document.createEvent(`MouseEvents`);t.initMouseEvent(`click`,!0,!0,window,0,0,0,80,20,!1,!1,!1,!1,0,null),e.dispatchEvent(t)}}var a=typeof window==`object`&&window.window===window?window:typeof self==`object`&&self.self===self?self:typeof s==`object`&&s.global===s?s:void 0,o=a.navigator&&/Macintosh/.test(navigator.userAgent)&&/AppleWebKit/.test(navigator.userAgent)&&!/Safari/.test(navigator.userAgent),c=a.saveAs||(typeof window!=`object`||window!==a?function(){}:`download`in HTMLAnchorElement.prototype&&!o?function(e,t,o){var s=a.URL||a.webkitURL,c=document.createElement(`a`);t=t||e.name||`download`,c.download=t,c.rel=`noopener`,typeof e==`string`?(c.href=e,c.origin===location.origin?i(c):r(c.href)?n(e,t,o):i(c,c.target=`_blank`)):(c.href=s.createObjectURL(e),setTimeout(function(){s.revokeObjectURL(c.href)},4e4),setTimeout(function(){i(c)},0))}:`msSaveOrOpenBlob`in navigator?function(e,a,o){if(a=a||e.name||`download`,typeof e!=`string`)navigator.msSaveOrOpenBlob(t(e,o),a);else if(r(e))n(e,a,o);else{var s=document.createElement(`a`);s.href=e,s.target=`_blank`,setTimeout(function(){i(s)})}}:function(e,t,r,i){if(i||=open(``,`_blank`),i&&(i.document.title=i.document.body.innerText=`downloading...`),typeof e==`string`)return n(e,t,r);var s=e.type===`application/octet-stream`,c=/constructor/i.test(a.HTMLElement)||a.safari,l=/CriOS\/[\d]+/.test(navigator.userAgent);if((l||s&&c||o)&&typeof FileReader<`u`){var u=new FileReader;u.onloadend=function(){var e=u.result;e=l?e:e.replace(/^data:[^;]*;/,`data:attachment/file;`),i?i.location.href=e:location=e,i=null},u.readAsDataURL(e)}else{var d=a.URL||a.webkitURL,f=d.createObjectURL(e);i?i.location=f:location.href=f,i=null,setTimeout(function(){d.revokeObjectURL(f)},4e4)}});a.saveAs=c.saveAs=c,e.exports=c})})(xa);var Sa=xa.exports;function Ca(e){return T.indexOf(e)>-1}function wa(e){return E.indexOf(e)>-1}function Ta(e){return D.indexOf(e)>-1}function Ea(e){return A.indexOf(e)>-1}function Da(e){return j.indexOf(e)>-1}function Oa(e,t,n){if(l.isArray(e)){if(e.length!==t)return!1;for(var r=0;r<e.length;r++)if(!ka(e[r],n))return!1}else if(!ka(e,n))return!1;return!0}function ka(e,t){switch(t){case u:case d:return l.isFiniteNumber(e);case p:return e<-128||e>127?!1:l.isInteger(e);case h:return e<-32768||e>32767?!1:l.isInteger(e);case _:return e<-2147483648||e>2147483647?!1:l.isInteger(e);case f:return e>255?!1:l.isNonNegativeInteger(e);case m:return e>65535?!1:l.isNonNegativeInteger(e);case g:return e>4294967295?!1:l.isNonNegativeInteger(e);default:throw Error(`Unknown type ${t}`)}}function Q(e,t,n,r){e.forEach(function(e){t.indexOf(e)<0&&console.warn(`Invalid params key "${e}" passed to ${n}${r?` with name "${r}"`:``}.  Valid keys are ${JSON.stringify(t)}.`)})}function Aa(e,t,n,r){t.forEach(function(t){if(e.indexOf(t)<0)throw Error(`Required params key "${t}" was not passed to ${n}${r?` with name "${r}"`:``}.`)})}var ja=Object.freeze({__proto__:null,checkRequiredKeys:Aa,checkValidKeys:Q,isNumberOfType:ka,isValidClearValue:Oa,isValidDataType:Ca,isValidFilter:wa,isValidImageFormat:Ea,isValidImageType:Da,isValidWrap:Ta}),Ma=new WeakMap,Na=new WeakMap;function Pa(e,t,n,r){var i=e.gl,a=e._errorCallback,o=e.isWebGL2,s=i.createFramebuffer();if(!s){a(`Could not init framebuffer for GPULayer "${t.name}": ${i.getError()}.`);return}if(i.bindFramebuffer(i.FRAMEBUFFER,s),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,n,0),r){if(!o)throw Error(`WebGL1 does not support drawing to multiple outputs.`);if(r.length>15)throw Error(`Can't draw to more than 16 outputs.`);for(var c=0,l=r.length;c<l;c++)i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+c+1,i.TEXTURE_2D,r[c],0)}var u=i.checkFramebufferStatus(i.FRAMEBUFFER);return u!==i.FRAMEBUFFER_COMPLETE&&a(`Invalid status for framebuffer for GPULayer "${t.name}": ${u}.`),s}function Fa(e,t,n,r){var i=e.gl,a=r?o([n],r,!0):n,s=Ma.get(a);if(!s){if(s=Pa(e,t,n,r),!s)return;Ma.set(a,s);var c=Na.get(n)||[];if(c.push(s),Na.set(n,c),r)for(var l=0,u=r.length;l<u;l++){var d=r[l],f=Na.get(d)||[];f.push(s),Na.set(d,f)}}i.bindFramebuffer(i.FRAMEBUFFER,s)}function Ia(e,t){e.bindFramebuffer(e.FRAMEBUFFER,null);var n=Na.get(t);if(n)for(var r=0,i=n.length;r<i;r++)e.deleteFramebuffer(n[r]);Na.delete(t)}var La=function(){function e(t,n){this._clearValue=0,this._bufferIndex=0,this._buffers=[];var r=(n||{}).name;if(!t)throw Error(`Error initing GPULayer "${r}": must pass GPUComposer instance to GPULayer(composer, params).`);if(!n)throw Error(`Error initing GPULayer: must pass params to GPULayer(composer, params).`);if(!l.isObject(n))throw Error(`Error initing GPULayer: must pass valid params object to GPULayer(composer, params), got ${JSON.stringify(n)}.`);var i=[`name`,`type`,`numComponents`,`dimensions`,`filter`,`wrapX`,`wrapY`,`numBuffers`,`clearValue`,`array`],a=[`name`,`type`,`numComponents`,`dimensions`],o=Object.keys(n);Q(o,i,`GPULayer(composer, params)`,n.name),Aa(o,a,`GPULayer(composer, params)`,n.name);var s=n.dimensions,c=n.type,f=n.numComponents,p=t.gl;if(this._composer=t,this.name=r,!l.isPositiveInteger(f)||f>4)throw Error(`Invalid numComponents: ${JSON.stringify(f)} for GPULayer "${r}", must be number in range [1-4].`);this.numComponents=f;var m=e.calcGPULayerSize(s,r,t.verboseLogging),h=m.length,g=m.width,_=m.height;this._length=h,this._width=g,this._height=_;var v=h===void 0&&(c===d||c==u)?x:b,y=n.filter===void 0?v:n.filter;if(!wa(y))throw Error(`Invalid filter: ${JSON.stringify(y)} for GPULayer "${r}", must be one of ${JSON.stringify(E)}.`);if(y===x&&c!==d&&c!=u)throw Error(`LINEAR filtering is not supported on integer types, please use NEAREST filtering for GPULayer "${r}" with type: ${c}.`);this.filter=y;var C=n.wrapX===void 0?S:n.wrapX;if(!Ta(C))throw Error(`Invalid wrapX: ${JSON.stringify(C)} for GPULayer "${r}", must be one of ${JSON.stringify(D)}.`);this.wrapX=C;var w=n.wrapY===void 0?S:n.wrapY;if(!Ta(w))throw Error(`Invalid wrapY: ${JSON.stringify(w)} for GPULayer "${r}", must be one of ${JSON.stringify(D)}.`);if(this.wrapY=w,!Ca(c))throw Error(`Invalid type: ${JSON.stringify(c)} for GPULayer "${r}", must be one of ${JSON.stringify(T)}.`);this.type=c;var O=e.getGPULayerInternalType({composer:t,type:c,name:r});this._internalType=O;var k=e.getGLTextureParameters({composer:t,name:r,numComponents:f,internalType:O}),A=k.glFormat,j=k.glInternalFormat,M=k.glType,N=k.glNumChannels;this._glInternalFormat=j,this._glFormat=A,this._glType=M,this._glNumChannels=N;var P=e.getGPULayerInternalFilter({composer:t,filter:y,wrapX:C,wrapY:w,internalType:O,name:r});this._internalFilter=P,this._glFilter=p[P],this._internalWrapX=e.getGPULayerInternalWrap({composer:t,wrap:C,internalFilter:P,internalType:O,name:r}),this._glWrapS=p[this._internalWrapX],this._internalWrapY=e.getGPULayerInternalWrap({composer:t,wrap:w,internalFilter:P,internalType:O,name:r}),this._glWrapT=p[this._internalWrapY];var ee=n.numBuffers===void 0?1:n.numBuffers;if(!l.isPositiveInteger(ee))throw Error(`Invalid numBuffers: ${JSON.stringify(ee)} for GPULayer "${r}", must be positive integer.`);this.numBuffers=ee,n.clearValue!==void 0&&(this.clearValue=n.clearValue),this._initBuffers(n.array)}return e.initFromImageURL=function(t,n){return i(this,void 0,void 0,function(){return a(this,function(r){return[2,new Promise(function(r,i){if(!n)throw Error(`Error initing GPULayer: must pass params to GPULayer.initFromImageURL(composer, params).`);if(!l.isObject(n))throw Error(`Error initing GPULayer: must pass valid params object to GPULayer.initFromImageURL(composer, params), got ${JSON.stringify(n)}.`);var a=[`name`,`url`,`filter`,`wrapX`,`wrapY`,`format`,`type`,`clearValue`],o=[`name`,`url`],s=Object.keys(n);Q(s,a,`GPULayer.initFromImageURL(composer, params)`,n.name),Aa(s,o,`GPULayer.initFromImageURL(composer, params)`,n.name);var c=n.url,u=n.name,f=n.filter,p=n.wrapX,m=n.wrapY,h=n.type,g=n.format;if(!l.isString(c))throw Error(`Expected GPULayer.initFromImageURL params to have url of type string, got ${c} of type ${typeof c}.`);if(h&&!Da(h))throw Error(`Invalid type: "${h}" for GPULayer.initFromImageURL "${u}", must be one of ${JSON.stringify(j)}.`);if(g&&!Ea(g))throw Error(`Invalid format: "${g}" for GPULayer.initFromImageURL "${u}", must be one of ${JSON.stringify(A)}.`);var _=new e(t,{name:u,type:h||d,numComponents:g?g.length:4,dimensions:[1,1],filter:f,wrapX:p,wrapY:m,numBuffers:1,clearValue:n.clearValue}),v=new Image;v.onload=function(){_.resize([v.width,v.height],v),r(_)},v.onerror=function(e){i(Error(`Error loading image "${u}": ${e}`))},v.src=c})]})})},Object.defineProperty(e.prototype,"width",{get:function(){return this._width},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"height",{get:function(){return this._height},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"length",{get:function(){if(!this._length)throw Error(`Cannot access length on 2D GPULayer "${this.name}".`);return this._length},enumerable:!1,configurable:!0}),e.prototype.is1D=function(){return this._length!==void 0},e.prototype.is2D=function(){return!this.is1D()},e.prototype._usingTextureOverrideForCurrentBuffer=function(){return!!(this._textureOverrides&&this._textureOverrides[this.bufferIndex])},e.prototype.copyCurrentStateToGPULayer=function(e){var t=this._composer;if(this===e)throw Error(`Can't call GPULayer.copyCurrentStateToGPULayer() on self.`);var n=t._copyProgramForType(this._internalType);t.step({program:n,input:this,output:e})},e.prototype._initBuffers=function(t){var n=this,r=n.name,i=n.numBuffers,a=n._composer,o=n._glInternalFormat,s=n._glFormat,c=n._glType,u=n._glFilter,d=n._glWrapS,f=n._glWrapT,p=n.width,m=n.height,h=a.gl,g=a._errorCallback,_=null;l.isArray(t)?_=e.validateGPULayerArray(t,this):t?.constructor===HTMLImageElement&&(_=t);for(var v=0;v<i;v++){var y=h.createTexture();if(!y){g(`Could not init texture for GPULayer "${r}": ${h.getError()}.`);return}h.bindTexture(h.TEXTURE_2D,y),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_S,d),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_T,f),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,u),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MAG_FILTER,u),h.texImage2D(h.TEXTURE_2D,0,o,p,m,0,s,c,_),this._buffers.push(y)}h.bindTexture(h.TEXTURE_2D,null),h.bindFramebuffer(h.FRAMEBUFFER,null)},Object.defineProperty(e.prototype,"bufferIndex",{get:function(){return this._bufferIndex},enumerable:!1,configurable:!0}),e.prototype.incrementBufferIndex=function(){var e=this.numBuffers;e!==1&&(this._bufferIndex=(this.bufferIndex+1)%e)},e.prototype.decrementBufferIndex=function(){var e=this.numBuffers;e!==1&&(this._bufferIndex=(this.bufferIndex-1+e)%e)},Object.defineProperty(e.prototype,"currentState",{get:function(){return this.getStateAtIndex(this.bufferIndex)},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"_currentTexture",{get:function(){var e=this,t=e._buffers,n=e._bufferIndex,r=e._textureOverrides;return r&&r[n]?r[n]:t[n]},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"lastState",{get:function(){if(this.numBuffers===1)throw Error(`Cannot access lastState on GPULayer "${this.name}" with only one buffer.`);return this.getStateAtIndex((this.bufferIndex-1+this.numBuffers)%this.numBuffers)},enumerable:!1,configurable:!0}),e.prototype.getStateAtIndex=function(e){var t=this,n=t.numBuffers,r=t._textureOverrides,i=t._buffers;e<0&&e>-n&&(e+=n),(e<0||e>=n)&&(console.warn(`Out of range buffer index: ${e} for GPULayer "${this.name}" with \$.numBuffers} buffer${n>1?`s`:``}.  Was this intentional?`),e<0?e+=n*Math.ceil(Math.abs(e)/n):e%=n);var a=i[e];return r&&r[e]&&(a=r[e]),{texture:a,layer:this}},e.prototype._prepareForWrite=function(e){e&&this.incrementBufferIndex(),this._textureOverrides&&(this._textureOverrides[this.bufferIndex]=void 0)},e.prototype.setFromArray=function(t){var n=this,r=n._composer,i=n._glInternalFormat,a=n._glFormat,o=n._glType,s=n.width,c=n.height,l=n._currentTexture,u=r.gl,d=e.validateGPULayerArray(t,this);u.bindTexture(u.TEXTURE_2D,l),u.texImage2D(u.TEXTURE_2D,0,i,s,c,0,a,o,d),u.bindTexture(u.TEXTURE_2D,null)},e.prototype.resize=function(t,n){var r=this,i=r.name,a=r._composer.verboseLogging;a&&console.log(`Resizing GPULayer "${i}" to ${JSON.stringify(t)}.`);var o=e.calcGPULayerSize(t,i,a),s=o.length,c=o.width,l=o.height;this._length=s,this._width=c,this._height=l,this._destroyBuffers(),this._initBuffers(n)},Object.defineProperty(e.prototype,"clearValue",{get:function(){return this._clearValue},set:function(e){var t=this,n=t.numComponents,r=t.type;if(!Oa(e,n,r))throw Error(`Invalid clearValue: ${JSON.stringify(e)} for GPULayer "${this.name}", expected ${r} or array of ${r} of length ${n}.`);this._clearValue=l.isArray(e)?e.slice():e,this._clearValueVec4=void 0},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"clearValueVec4",{get:function(){var e=this._clearValueVec4;if(!e){var t=this.clearValue;if(e=[],l.isFiniteNumber(t))e.push(t,t,t,t);else{e.push.apply(e,t);for(var n=e.length;n<4;n++)e.push(0)}this._clearValueVec4=e}return e},enumerable:!1,configurable:!0}),e.prototype.clear=function(e){e===void 0&&(e=!1);var t=this,n=t.name,r=t._composer,i=t.clearValueVec4,a=t.numBuffers,o=t.type;r.verboseLogging&&console.log(`Clearing GPULayer "${n}".`);var s=r._setValueProgramForType(o);s.setUniform(`u_value`,i),this.decrementBufferIndex();for(var c=e?a:1,l=0;l<c;l++)r.step({program:s,output:this});e&&this.incrementBufferIndex()},e.prototype._getValuesSetup=function(){var e=this,t=e.width,n=e.height,r=e._composer,i=e._currentTexture,a=this._valuesRaw,o=r.gl;Fa(r,this,i);var s=this,c=s._glNumChannels,l=s._glType,v=s._glFormat,y=s._internalType;switch(y){case u:o.FLOAT===void 0?a||=new Uint16Array(t*n*c):(c=4,v=o.RGBA,l=o.FLOAT,a||=new Float32Array(t*n*c));break;case d:c=4,v=o.RGBA,a||=new Float32Array(t*n*c);break;case f:c=4,v=o.RGBA_INTEGER,l=o.UNSIGNED_INT,a||=new Uint32Array(t*n*c);break;case m:c=4,v=o.RGBA_INTEGER,l=o.UNSIGNED_INT,a||=new Uint32Array(t*n*c);break;case g:c=4,v=o.RGBA_INTEGER,a||=new Uint32Array(t*n*c);break;case p:c=4,v=o.RGBA_INTEGER,l=o.INT,a||=new Int32Array(t*n*c);break;case h:c=4,v=o.RGBA_INTEGER,l=o.INT,a||=new Int32Array(t*n*c);break;case _:c=4,v=o.RGBA_INTEGER,a||=new Int32Array(t*n*c);break;default:throw Error(`Unsupported internalType ${y} for getValues().`)}if(this._valuesRaw=a,mn(o))return{_glFormat:v,_glType:l,_valuesRaw:a,_glNumChannels:c,_internalType:y};throw Error(`Unable to read values from Buffer with status: ${o.checkFramebufferStatus(o.FRAMEBUFFER)}.`)},e.prototype._getValuesPost=function(t,n,r){var i=this,a=i.width,o=i.height,s=i.numComponents,c=i.type,l=(this._length?this._length:a*o)*s,d=r===u&&t.constructor===Uint16Array,f=this._valuesBufferView;d&&!f&&(f=new DataView(t.buffer),this._valuesBufferView=f),t.length===l&&et(c,!0)===t.constructor?this._values=t:this._values||=e.initArrayForType(c,l,!0);var p=this._values;if(f||p!==t||s!==n)for(var m=0,h=a*o;m<h;m++){var g=m*n,_=m*s;if(_>=l)break;for(var v=0;v<s;v++)f?p[_+v]=ya(f,2*(g+v),!0):p[_+v]=t[g+v]}return p},e.prototype.getValues=function(){var e=this,t=e.width,n=e.height,r=e._composer.gl,i=this._getValuesSetup(),a=i._glFormat,o=i._glType,s=i._valuesRaw,c=i._glNumChannels,l=i._internalType;return r.readPixels(0,0,t,n,a,o,s),this._getValuesPost(s,c,l)},e.prototype.getValuesAsync=function(){return i(this,void 0,void 0,function(){var e,t,n,r,i,o,s,c,l,u,d,f;return a(this,function(a){switch(a.label){case 0:return e=this,t=e.width,n=e.height,r=e._composer,i=r.gl,o=r.isWebGL2,o?(s=this._getValuesSetup(),c=s._glFormat,l=s._glType,u=s._valuesRaw,d=s._glNumChannels,f=s._internalType,[4,Nn(i,0,0,t,n,c,l,u)]):[2,this.getValues()];case 1:return a.sent(),[2,this._getValuesPost(u,d,f)]}})})},e.prototype._getCanvasWithImageData=function(e){var t=this.getValues(),n=this,r=n.width,i=n.height,a=n.numComponents,o=n.type;e||=o===d||o===u?255:1;var s=document.createElement(`canvas`);s.width=r,s.height=i;for(var c=s.getContext(`2d`),l=c.getImageData(0,0,r,i),f=l.data,p=0;p<i;p++)for(var m=0;m<r;m++){for(var h=p*r+m,g=(i-1-p)*r+m,_=0;_<a;_++)f[4*g+_]=t[a*h+_]*e;a===1&&(f[4*g+1]=f[4*g],f[4*g+2]=f[4*g]),a<4&&(f[4*g+3]=255)}return c.putImageData(l,0,0),s},e.prototype.getImage=function(e){e&&Q(Object.keys(e),[`multiplier`],`GPULayer.getImage(params)`);var t=this._getCanvasWithImageData(e&&e.multiplier),n=new Image;return n.src=t.toDataURL(),n},e.prototype.savePNG=function(e){e===void 0&&(e={}),Q(Object.keys(e),[`filename`,`dpi`,`multiplier`,`callback`],`GPULayer.savePNG(params)`);var t=this.name,n=e.callback||Sa.saveAs,r=e.filename||t;this._getCanvasWithImageData(e.multiplier).toBlob(function(i){if(!i){console.warn(`Problem saving PNG from GPULayer "${t}", unable to init blob.`);return}e.dpi?Fn(i,e.dpi).then(function(e){n(e,`${r}.png`)}):n(i,`${r}.png`)},`image/png`)},e.prototype.attachToThreeTexture=function(e){var t=this,n=t._composer,r=t.numBuffers,i=t.currentState,a=t.name,o=n._threeRenderer,s=n.gl;if(!o)throw Error(`GPUComposer was not inited with a renderer.`);if(r>1)throw Error(`GPULayer "${a}" contains multiple WebGL textures (one for each buffer) that are flip-flopped during compute cycles, please choose a GPULayer with one buffer.  You can copy the current state of this GPULayer to a single buffer GPULayer during your render loop.`);var c=o.properties.get(e);s.deleteTexture(c.__webglTexture),c.__webglTexture=i.texture,c.__webglInit=!0},e.prototype._destroyBuffers=function(){var e=this,t=e._composer,n=e._buffers,r=t.gl;n.forEach(function(e){r.deleteTexture(e),Ia(r,e)}),n.length=0,delete this._textureOverrides},e.prototype.clone=function(e){return this._composer._cloneGPULayer(this,e)},e.prototype.dispose=function(){var e=this,t=e.name,n=e._composer,r=n.gl;if(n.verboseLogging&&console.log(`Deallocating GPULayer "${t}".`),!r)throw Error(`Must call dispose() on all GPULayers before calling dispose() on GPUComposer.`);this._destroyBuffers(),delete this._buffers,delete this._composer,this._values&&delete this._values,this._valuesRaw&&delete this._valuesRaw},e}(),Ra=`OES_texture_float`,za=`OES_texture_half_float`,Ba=`OES_texture_float_linear`,Va=`OES_texture_half_float_linear`,Ha=`WEBGL_depth_texture`,Ua=`EXT_color_buffer_float`,Wa=`EXT_color_buffer_half_float`,Ga=`OES_vertex_array_object`,Ka=`OES_element_index_uint`,qa=`OES_standard_derivatives`;function Ja(e,t,n){if(n===void 0&&(n=!1),e._extensions[t]!==void 0)return e._extensions[t];var r=e.gl,i=e._errorCallback,a=e._extensions;e.verboseLogging;var o;try{o=r.getExtension(t)}catch{}return o?(a[t]=o,e.verboseLogging&&console.log(`Loaded extension: ${t}.`)):(a[t]=!1,e.verboseLogging&&console.log(`Unsupported ${n?`optional `:``}extension: ${t}.`)),!o&&!n&&i(`Required extension unsupported by this device / browser: ${t}.`),o}var Ya=Object.freeze({__proto__:null,EXT_COLOR_BUFFER_FLOAT:Ua,EXT_COLOR_BUFFER_HALF_FLOAT:Wa,OES_ELEMENT_INDEX_UINT:Ka,OES_STANDARD_DERIVATIVES:qa,OES_TEXTURE_FLOAT:Ra,OES_TEXTURE_FLOAT_LINEAR:Ba,OES_TEXTURE_HALF_FLOAT:za,OES_TEXTURE_HAlF_FLOAT_LINEAR:Va,OES_VERTEX_ARRAY_OBJECT:Ga,WEBGL_DEPTH_TEXTURE:Ha,getExtension:Ja}),$={writeSupport:{},filterWrapSupport:{}};La.initArrayForType=function(e,t,n){return n===void 0&&(n=!1),new(et(e,n))(t)},La.calcGPULayerSize=function(e,t,n){if(l.isNumber(e)){if(!l.isPositiveInteger(e))throw Error(`Invalid length: ${JSON.stringify(e)} for GPULayer "${t}", must be positive integer.`);var r=e,i=Math.ceil(Math.sqrt(r)),a=Math.ceil(r/i);return n&&console.log(`Using [${i}, ${a}] for 1D array of length ${e} in GPULayer "${t}".`),{width:i,height:a,length:r}}var o=e[0];if(!l.isPositiveInteger(o))throw Error(`Invalid width: ${JSON.stringify(o)} for GPULayer "${t}", must be positive integer.`);var s=e[1];if(!l.isPositiveInteger(s))throw Error(`Invalid height: ${JSON.stringify(s)} for GPULayer "${t}", must be positive integer.`);return{width:o,height:s}},La.getGPULayerInternalWrap=function(e){var t=e.composer,n=e.wrap,r=e.internalFilter,i=e.internalType;return n===S||Qa(t,i,r,n)?n:S},La.getGPULayerInternalFilter=function(e){var t=e.filter;if(t===b)return t;var n=e.composer,r=e.internalType,i=e.wrapX,a=e.wrapY,o=e.name;if(r===u){var s=Ja(n,Va,!0)||Ja(n,Ba,!0);(!s||!Qa(n,r,t,i)||!Qa(n,r,t,a))&&(console.warn(`This browser does not support ${t} filtering for type ${r} and wrap [${i}, ${a}].  Falling back to NEAREST filter for GPULayer "${o}" with ${t} polyfill in fragment shader.`),t=b)}if(r===d){var s=Ja(n,Ba,!0);(!s||!Qa(n,r,t,i)||!Qa(n,r,t,a))&&(console.warn(`This browser does not support ${t} filtering for type ${r} and wrap [${i}, ${a}].  Falling back to NEAREST filter for GPULayer "${o}" with ${t} polyfill in fragment shader.`),t=b)}return t};function Xa(e,t){var n=e.glslVersion,r=e.isWebGL2;return n===M&&r?!1:t===f||t===p||t===h||t===_||t===m||t===g}La.getGLTextureParameters=function(e){var t=e.composer,n=e.name,r=e.numComponents,i=e.internalType,a=t.gl,o=t.glslVersion,s=t.isWebGL2,c,l,v,y;if(s){if(y=r,r===3&&(y=4),i===d||i===u)switch(y){case 1:l=a.RED;break;case 2:l=a.RG;break;case 4:l=a.RGBA;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}else switch(y){case 1:l=a.RED_INTEGER;break;case 2:l=a.RG_INTEGER;break;case 4:l=a.RGBA_INTEGER;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}switch(i){case u:switch(c=a.HALF_FLOAT,y){case 1:v=a.R16F;break;case 2:v=a.RG16F;break;case 4:v=a.RGBA16F;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case d:switch(c=a.FLOAT,y){case 1:v=a.R32F;break;case 2:v=a.RG32F;break;case 4:v=a.RGBA32F;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case f:if(c=a.UNSIGNED_BYTE,o===N&&i===f)v=l;else switch(y){case 1:v=a.R8UI;break;case 2:v=a.RG8UI;break;case 4:v=a.RGBA8UI;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case p:switch(c=a.BYTE,y){case 1:v=a.R8I;break;case 2:v=a.RG8I;break;case 4:v=a.RGBA8I;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case h:switch(c=a.SHORT,y){case 1:v=a.R16I;break;case 2:v=a.RG16I;break;case 4:v=a.RGBA16I;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case m:switch(c=a.UNSIGNED_SHORT,y){case 1:v=a.R16UI;break;case 2:v=a.RG16UI;break;case 4:v=a.RGBA16UI;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case _:switch(c=a.INT,y){case 1:v=a.R32I;break;case 2:v=a.RG32I;break;case 4:v=a.RGBA32I;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;case g:switch(c=a.UNSIGNED_INT,y){case 1:v=a.R32UI;break;case 2:v=a.RG32UI;break;case 4:v=a.RGBA32UI;break;default:throw Error(`Unsupported glNumChannels: ${y} for GPULayer "${n}".`)}break;default:throw Error(`Unsupported type: "${i}" for GPULayer "${n}".`)}}else{if(r<1||r>4)throw Error(`Unsupported numComponents: ${r} for GPULayer "${n}".`);switch(y=4,l=a.RGBA,v=a.RGBA,i){case d:c=a.FLOAT;break;case u:c=a.HALF_FLOAT||Ja(t,za).HALF_FLOAT_OES;break;default:throw Error(`Unsupported type: "${i}" in WebGL 1.0 for GPULayer "${n}".`)}}if(c===void 0||l===void 0||v===void 0){var b=[];throw c===void 0&&b.push(`glType`),l===void 0&&b.push(`glFormat`),v===void 0&&b.push(`glInternalFormat`),Error(`Invalid type: ${i} for numComponents: ${r}, unable to init parameter${b.length>1?`s`:``} ${b.join(`, `)} for GPULayer "${n}".`)}if(y===void 0||r<1||r>4||y<r)throw Error(`Invalid numChannels: ${y} for numComponents: ${r} for GPULayer "${n}".`);return{glFormat:l,glInternalFormat:v,glType:c,glNumChannels:y}};function Za(e,t){var n=e.gl,r=e.glslVersion,i=`${e.isWebGL2},${t},${r===M?`3`:`1`}`;if($.writeSupport[i]!==void 0)return $.writeSupport[i];var a=n.createTexture();if(!a)return $.writeSupport[i]=!1,$.writeSupport[i];n.bindTexture(n.TEXTURE_2D,a);var o=n[S],s=n[b],c=10,l=10;n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,o),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,o),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,s),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,s);var u=La.getGLTextureParameters({composer:e,name:`testWriteSupport`,numComponents:1,internalType:t}),d=u.glInternalFormat,f=u.glFormat,p=u.glType;n.texImage2D(n.TEXTURE_2D,0,d,c,l,0,f,p,null);var m=n.createFramebuffer();if(!m)return n.deleteTexture(a),$.writeSupport[i]=!1,$.writeSupport[i];n.bindFramebuffer(n.FRAMEBUFFER,m),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,a,0);var h=n.checkFramebufferStatus(n.FRAMEBUFFER)===n.FRAMEBUFFER_COMPLETE;return n.deleteTexture(a),n.deleteFramebuffer(m),$.writeSupport[i]=h,$.writeSupport[i]}function Qa(e,t,n,r){var i,a=e.gl,o=e.glslVersion,s=e.intPrecision,c=e.floatPrecision,l=e._errorCallback,d=`${e.isWebGL2},${t},${n},${r},${o===M?`3`:`1`}`;if($.filterWrapSupport[d]!==void 0)return $.filterWrapSupport[d];var f=a.createTexture();if(!f)return $.filterWrapSupport[d]=!1,$.filterWrapSupport[d];a.bindTexture(a.TEXTURE_2D,f);var p=a[r],m=a[n],h=3,g=3,_=1;a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,p),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,p),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,m),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,m);for(var v=La.getGLTextureParameters({composer:e,name:`testFilterWrap`,numComponents:_,internalType:t}),y=v.glInternalFormat,C=v.glFormat,w=v.glType,T=v.glNumChannels,E=[3,56.5,834,-53.6,.003,96.2,23,90.2,32],D=La.initArrayForType(t,E.length*T,!0),O=0;O<E.length;O++)D[O*T]=E[O],E[O]=D[O*T];if(t===u){for(var k=new Uint16Array(D.length),A=new DataView(k.buffer),O=0;O<D.length;O++)ba(A,2*O,D[O],!0);D=k}a.texImage2D(a.TEXTURE_2D,0,y,h,g,0,C,w,D);var j=new La(e,{name:`testFloatLinearFiltering-output`,type:t,numComponents:_,dimensions:[h,g],wrapX:S,wrapY:S,filter:b}),N=n===x?.5:1,P=`testFilterWrap-program`,ee=`
in vec2 v_uv;
uniform vec2 u_offset;
#ifdef GPUIO_INT
	uniform isampler2D u_input;
	out int out_result;
#endif
#ifdef GPUIO_UINT
	uniform usampler2D u_input;
	out uint out_result;
#endif
#ifdef GPUIO_FLOAT
	uniform sampler2D u_input;
	out float out_result;
#endif
void main() {
	out_result = texture(u_input, v_uv + offset).x;
}`;o!==M&&(ee=En(ee,P)[0]);var F=un(a,o,s,c,ee,a.FRAGMENT_SHADER,P,l,(i={offset:`vec2(${N/h}, ${N/g})`},i[an(t)?`GPUIO_UINT`:sn(t)?`GPUIO_INT`:`GPUIO_FLOAT`]=`1`,i),void 0,!0);function te(e,t){return r===S?Math.max(0,Math.min(t-1,e)):(e+t)%t}var I=e._getVertexShader(ge,``,{},P);if(I&&F){var L=dn(a,I,F,P,l);if(L){j._prepareForWrite(!1),Fa(e,j,j._currentTexture),a.viewport(0,0,h,g),a.useProgram(L),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,f),a.uniform2fv(a.getUniformLocation(L,`u_gpuio_scale`),[1,1]),a.uniform2fv(a.getUniformLocation(L,`u_gpuio_translation`),[0,0]),a.bindBuffer(a.ARRAY_BUFFER,e._getQuadPositionsBuffer()),e._setPositionAttribute(L,P),a.drawArrays(a.TRIANGLE_STRIP,0,4),a.disable(a.BLEND);for(var R=j.getValues(),ne=!0,re=sn(t)?0:t===u?.01:1e-4,ie=0;ie<h;ie++)for(var ae=0;ae<g;ae++){var oe=void 0;if(n===x)oe=(E[ae*h+ie]+E[ae*h+te(ie+1,h)]+E[te(ae+1,g)*h+ie]+E[te(ae+1,g)*h+te(ie+1,h)])/4;else{var z=te(ie+N,h);oe=E[te(ae+N,g)*h+z]}var O=ae*h+ie;if(Math.abs((oe-R[O])/oe)>re){ne=!1;break}}$.filterWrapSupport[d]=ne,a.deleteProgram(L)}else $.filterWrapSupport[d]=!1;a.deleteShader(F)}else $.filterWrapSupport[d]=!1;return j.dispose(),a.deleteTexture(f),$.filterWrapSupport[d]}La.getGPULayerInternalType=function(e){var t=e.composer,n=e.name,r=t._errorCallback,i=t.isWebGL2,a=e.type,o=a;if(Xa(t,a)&&(o===f||o===p?o=u:(console.warn(`Falling back ${o} type to FLOAT type for glsl1.x support for GPULayer "${n}".
Large UNSIGNED_INT or INT with absolute value > 16,777,216 are not supported, on mobile UNSIGNED_INT, INT, UNSIGNED_SHORT, and SHORT with absolute value > 2,048 may not be supported.`),o=d)),i){if(o===d){var s=Ja(t,Ua,!0);if(!s)console.warn(`FLOAT not supported in this browser, falling back to HALF_FLOAT type for GPULayer "${n}".`),o=u;else{var c=Za(t,o);c||(console.warn(`FLOAT not supported for writing operations in this browser, falling back to HALF_FLOAT type for GPULayer "${n}".`),o=u)}}if(o===u){Ja(t,Wa,!0)||Ja(t,Ua,!0);var c=Za(t,o);c||(console.warn(`This browser does not support writing to HALF_FLOAT textures.`),r(`This browser does not support writing to HALF_FLOAT textures.`))}}else{if(o===d){var s=Ja(t,Ra,!0);if(s){var c=Za(t,o);c||(console.warn(`FLOAT not supported for writing operations in this browser, falling back to HALF_FLOAT type for GPULayer "${n}".`),o=u)}else console.warn(`FLOAT not supported in this browser, falling back to HALF_FLOAT type for GPULayer "${n}".`),o=u}if(o===u){Ja(t,za,!0);var c=Za(t,o);c||console.warn(`This browser does not support writing to HALF_FLOAT textures.`)}}return o};function $a(e){var t=-1/0,n=1/0;switch(e){case f:t=Ae,n=je;break;case p:t=Me,n=Ne;break;case m:t=Pe,n=Fe;break;case h:t=Ie,n=Le;break;case g:t=Re,n=ze;break;case _:t=Be,n=Ve}return{min:t,max:n}}La.validateGPULayerArray=function(e,t){var n=t.numComponents,r=t.width,i=t.height,a=t.name,o=t._glNumChannels,s=t._internalType,c=t.is1D()?t.length:null;if(e.length!==r*i*n&&(!c||c&&e.length!==c*n))throw Error(`Invalid data length: ${e.length} for GPULayer "${a}" of ${c?`length ${c} and `:``}dimensions: [${r}, ${i}] and numComponents: ${n}.`);var l=!1;switch(e.constructor){case Array:l=!0;break;case Float32Array:l=s!==d;break;case Uint8Array:l=s!==f;break;case Int8Array:l=s!==p;break;case Uint16Array:l=s!==m;break;case Int16Array:l=s!==h;break;case Uint32Array:l=s!==g;break;case Int32Array:l=s!==_;break;default:throw Error(`Invalid array type: ${e.constructor.name} for GPULayer "${a}", please use one of [${w.map(function(e){return e.name}).join(`, `)}].`)}var v=$a(s),y=v.min,b=v.max,x=r*i*o,S=e.length!==x,C=e;if(l||S){C=La.initArrayForType(s,x);for(var T=s===u&&l?new DataView(C.buffer):null,E=0,D=e.length/n;E<D;E++)for(var O=0;O<n;O++){var k=e[E*n+O],A=k,j=!1;A<y?(A=y,j=!0):A>b&&(A=b,j=!0),j&&console.warn(`Clipping out of range value ${k} to ${A} for GPULayer "${a}" with internal type ${s}.`);var M=E*o+O;T?ba(T,2*M,A,!0):C[M]=A}}return C};var eo=Object.freeze({__proto__:null,minMaxValuesForType:$a,shouldCastIntTypeAsFloat:Xa,testFilterWrap:Qa,testWriteSupport:Za}),to=function(){function e(e,t,n,r){e===void 0&&(e=0),t===void 0&&(t=0),n===void 0&&(n=0),r===void 0&&(r=1),this.x=e,this.y=t,this.z=n,this.w=r}return Object.defineProperty(e.prototype,"width",{get:function(){return this.z},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"height",{get:function(){return this.w},enumerable:!1,configurable:!0}),e.prototype.copy=function(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w,this},e}(),no=`
in vec2 a_gpuio_position;
#ifdef ${Te}
	in vec2 a_gpuio_uv;
#endif
#ifdef ${Ee}
	in vec2 a_gpuio_normal;
#endif

uniform vec2 u_gpuio_scale;
uniform vec2 u_gpuio_translation;

out vec2 v_uv;
out vec2 v_uv_local;
#ifdef ${Ee}
	out vec2 v_normal;
#endif

void main() {
	// Optional varyings.
	#ifdef ${Te}
		v_uv_local = a_gpuio_uv;
	#else
		v_uv_local = 0.5 * (a_gpuio_position + 1.0);
	#endif
	#ifdef ${Ee}
		v_normal = a_gpuio_normal;
	#endif

	// Apply transformations.
	vec2 position = u_gpuio_scale * a_gpuio_position + u_gpuio_translation;

	// Calculate a global uv for the viewport.
	v_uv = 0.5 * (position + 1.0);

	// Calculate vertex position.
	gl_Position = vec4(position, 0, 1);
}`,ro=`
/**
 * Create UV coordinates from a 1D index for data stored in a texture of size "dimensions".
 */
vec2 uvFromIndex(const float index, const vec2 dimensions) {
	float y = floor((index + 0.5) / dimensions.x);
	float x = floor(index - y * dimensions.x + 0.5);
	return vec2(x + 0.5, y + 0.5) / dimensions;
}
vec2 uvFromIndex(const int index, const vec2 dimensions) {
	int width = int(dimensions.x);
	int y = index / width;
	int x = index - y * width;
	return vec2(float(x) + 0.5, float(y) + 0.5) / dimensions;
}
vec2 uvFromIndex(const float index, const ivec2 dimensions) {
	float width = float(dimensions.x);
	float y = floor((index + 0.5) / width);
	float x = floor(index - y * width + 0.5);
	return vec2(x + 0.5, y + 0.5) / vec2(dimensions);
}
vec2 uvFromIndex(const int index, const ivec2 dimensions) {
	int y = index / dimensions.x;
	int x = index - y * dimensions.x;
	return vec2(float(x) + 0.5, float(y) + 0.5) / vec2(dimensions);
}`,io=`
${ro}

#if (__VERSION__ != 300 || ${we} == 1)
	// Cannot use int vertex attributes.
	// https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/vertexAttribPointer
	in float a_gpuio_index;
#endif

uniform sampler2D u_gpuio_positions; // Texture lookup with position data.
uniform vec2 u_gpuio_positionsDimensions;
uniform vec2 u_gpuio_scale;

out vec2 v_uv;
out vec2 v_lineWrapping; // Use this to test if line is only half wrapped and should not be rendered.
flat out int v_index;

void main() {
	// Calculate a uv based on the point's index attribute.
	#if (__VERSION__ != 300 || ${we} == 1)
		vec2 positionUV = uvFromIndex(a_gpuio_index, u_gpuio_positionsDimensions);
		v_index = int(a_gpuio_index);
	#else
		vec2 positionUV = uvFromIndex(gl_VertexID, u_gpuio_positionsDimensions);
		v_index = gl_VertexID;
	#endif

	// Calculate a global uv for the viewport.
	// Lookup vertex position and scale to [0, 1] range.
	#ifdef ${De}
		// We have packed a 2D displacement with the position.
		vec4 positionData = texture(u_gpuio_positions, positionUV);
		// position = first two components plus last two components (optional accumulation buffer).
		v_uv = (positionData.rg + positionData.ba) * u_gpuio_scale;
	#else
		v_uv = texture(u_gpuio_positions, positionUV).rg  * u_gpuio_scale;
	#endif

	// Wrap if needed.
	v_lineWrapping = vec2(0.0);
	#ifdef ${Se}
		v_lineWrapping.x = max(step(1.0, v_uv.x), step(v_uv.x, 0.0));
		v_ux.x = fract(v_uv.x + 1.0);
	#endif
	#ifdef ${Ce}
		v_lineWrapping.y = max(step(1.0, v_uv.y), step(v_uv.y, 0.0));
		v_ux.y = fract(v_uv.y + 1.0);
	#endif

	// Calculate position in [-1, 1] range.
	vec2 position = v_uv * 2.0 - 1.0;

	gl_Position = vec4(position, 0, 1);
}`,ao=`
in vec2 a_gpuio_position;

uniform float u_gpuio_halfThickness;
uniform vec2 u_gpuio_scale;
uniform float u_gpuio_length;
uniform float u_gpuio_rotation;
uniform vec2 u_gpuio_translation;

out vec2 v_uv_local;
out vec2 v_uv;

mat2 rotate2d(float _angle){
	return mat2(cos(_angle), -sin(_angle), sin(_angle), cos(_angle));
}

void main() {
	// Calculate UV coordinates of current rendered object.
	v_uv_local = 0.5 * (a_gpuio_position + 1.0);

	vec2 position = a_gpuio_position;
	// Apply thickness / radius.
	position *= u_gpuio_halfThickness;
	// Stretch center of shape to form a round-capped line segment.
	float signX = sign(position.x);
	position.x += signX * u_gpuio_length / 2.0;
	v_uv_local.x = (signX + 1.0) / 2.0;// Set entire cap uv.x to 1 or 0.
	// Apply transformations.
	position = u_gpuio_scale * (rotate2d(-u_gpuio_rotation) * position) + u_gpuio_translation;

	// Calculate a global uv for the viewport.
	v_uv = 0.5 * (position + 1.0);

	// Calculate vertex position.
	gl_Position = vec4(position, 0, 1);
}`,oo=`
${ro}

#if (__VERSION__ != 300)
	// Cannot use int vertex attributes.
	// https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/vertexAttribPointer
	in float a_gpuio_index;
#endif

uniform sampler2D u_gpuio_positions; // Texture lookup with position data.
uniform vec2 u_gpuio_positionsDimensions;
uniform vec2 u_gpuio_scale;
uniform float u_gpuio_pointSize;

out vec2 v_uv;
out vec2 v_uv_position;
out vec2 v_position;
flat out int v_index;

void main() {
	// Calculate a uv based on the point's index attribute.
	#if (__VERSION__ == 300)
		v_uv_position = uvFromIndex(gl_VertexID, u_gpuio_positionsDimensions);
		v_index = gl_VertexID;
	#else
		v_uv_position = uvFromIndex(a_gpuio_index, u_gpuio_positionsDimensions);
		v_index = int(a_gpuio_index);
	#endif

	// Calculate a global uv for the viewport.
	// Lookup vertex position and scale to [0, 1] range.
	#ifdef ${De}
		// We have packed a 2D displacement with the position.
		vec4 positionData = texture(u_gpuio_positions, v_uv_position);
		// position = first two components plus last two components (optional accumulation buffer).
		v_position = positionData.rg + positionData.ba;
		v_uv = v_position * u_gpuio_scale;
	#else
		v_position = texture(u_gpuio_positions, v_uv_position).rg;
		v_uv = v_position * u_gpuio_scale;
	#endif

	// Wrap if needed.
	#ifdef ${Se}
		v_uv.x = fract(v_uv.x + ceil(abs(v_uv.x)));
	#endif
	#ifdef ${Ce}
		v_uv.y = fract(v_uv.y + ceil(abs(v_uv.y)));
	#endif

	// Calculate position in [-1, 1] range.
	vec2 position = v_uv * 2.0 - 1.0;

	gl_PointSize = u_gpuio_pointSize;
	gl_Position = vec4(position, 0, 1);
}`,so=`
${ro}

#if (__VERSION__ != 300)
	// Cannot use int vertex attributes.
	// https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/vertexAttribPointer
	in float a_gpuio_index;
#endif

uniform sampler2D u_gpuio_vectors; // Texture lookup with vector data.
uniform vec2 u_gpuio_dimensions;
uniform vec2 u_gpuio_scale;

out vec2 v_uv;
flat out int v_index;

void main() {
	#if (__VERSION__ == 300)
		// Divide index by 2.
		int index = gl_VertexID / 2;
		v_index = index;
	#else
		// Divide index by 2.
		float index = floor((a_gpuio_index + 0.5) / 2.0);
		v_index = int(index);
	#endif

	// Calculate a uv based on the vertex index attribute.
	v_uv = uvFromIndex(index, u_gpuio_dimensions);
	#if (__VERSION__ == 300)
		// Add vector displacement if needed.
		v_uv += float(gl_VertexID - 2 * index) * texture(u_gpuio_vectors, v_uv).xy * u_gpuio_scale;
	#else
		// Add vector displacement if needed.
		v_uv += (a_gpuio_index - 2.0 * index) * texture(u_gpuio_vectors, v_uv).xy * u_gpuio_scale;
	#endif


	// Calculate position in [-1, 1] range.
	vec2 position = v_uv * 2.0 - 1.0;

	gl_Position = vec4(position, 0, 1);
}`,co=`
${ro}

#if (__VERSION__ != 300)
	// Cannot use int vertex attributes.
	// https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/vertexAttribPointer
	in float a_gpuio_index;
#endif

uniform sampler2D u_gpuio_positions; // Texture lookup with position data.
uniform vec2 u_gpuio_positionsDimensions;
uniform vec2 u_gpuio_scale;

out vec2 v_uv;
out vec2 v_uv_position;
out vec2 v_position;
flat out int v_index;

void main() {
	// Calculate a uv based on the point's index attribute.
	#if (__VERSION__ == 300)
		v_uv_position = uvFromIndex(gl_VertexID, u_gpuio_positionsDimensions);
		v_index = gl_VertexID;
	#else
		v_uv_position = uvFromIndex(a_gpuio_index, u_gpuio_positionsDimensions);
		v_index = int(a_gpuio_index);
	#endif

	// Calculate a global uv for the viewport.
	// Lookup vertex position and scale to [0, 1] range.
	#ifdef ${De}
		// We have packed a 2D displacement with the position.
		vec4 positionData = texture(u_gpuio_positions, v_uv_position);
		// position = first two components plus last two components (optional accumulation buffer).
		v_position = positionData.rg + positionData.ba;
		v_uv = v_position * u_gpuio_scale;
	#else
		v_position = texture(u_gpuio_positions, v_uv_position).rg;
		v_uv = v_position * u_gpuio_scale;
	#endif

	// Calculate position in [-1, 1] range.
	vec2 position = v_uv * 2.0 - 1.0;

	gl_Position = vec4(position, 0, 1);
}`,lo=function(){function e(t,n){var i=this;this._fragmentShaders={},this._compileTimeConstants={},this._uniforms={},this._programs={},this._programsKeyLookup=new WeakMap,this._samplerUniformsIndices=[];var a=(n||{}).name;if(!t)throw Error(`Error initing GPUProgram "${a}": must pass GPUComposer instance to GPUProgram(composer, params).`);if(!n)throw Error(`Error initing GPUProgram: must pass params to GPUProgram(composer, params).`);if(!l.isObject(n))throw Error(`Error initing GPUProgram: must pass valid params object to GPUProgram(composer, params), got ${JSON.stringify(n)}.`);var o=[`name`,`fragmentShader`,`uniforms`,`compileTimeConstants`],s=[`name`,`fragmentShader`],c=Object.keys(n);Q(c,o,`GPUProgram(composer, params)`,n.name),Aa(c,s,`GPUProgram(composer, params)`,n.name);var u=n.fragmentShader,d=n.uniforms,f=n.compileTimeConstants;this._composer=t,this.name=a;var p=On(l.isString(u)?u:u.join(`
`),t.glslVersion,a),m=p.shaderSource,h=p.samplerUniforms,g=p.additionalSources;if(this._fragmentShaderSource=m,h.forEach(function(e,t){i._samplerUniformsIndices.push({name:e,inputIndex:0,shaderIndex:t})}),this.constructor===e&&g){this._childPrograms=[];for(var _=0,v=g.length;_<v;_++)this._childPrograms.push(new uo(t,n,{fragmentShaderSource:g[_]}))}if(f&&(this._compileTimeConstants=r({},f)),t.glslVersion===N&&(m.includes(`dFdx`)||m.includes(`dFdy`)||m.includes(`fwidth`))&&Ja(t,qa,!0)&&(this._extensions=`#extension GL_OES_standard_derivatives : enable
`),d)for(var _=0;_<d.length;_++){var y=d[_],b=y.name,x=y.value,S=y.type;this.setUniform(b,x,S)}}return e.prototype.recompile=function(e){var t=this._compileTimeConstants,n=!1;if(Object.keys(e).forEach(function(r){t[r]!==e[r]&&(n=!0,t[r]=e[r])}),n){for(var r=this,i=r._fragmentShaders,a=r._programs,o=r._programsKeyLookup,s=r._composer,c=r._uniforms,l=s.gl,u=Object.keys(a),d=0,f=u.length;d<f;d++){var p=u[d],m=a[p];l.deleteProgram(m),o.delete(m),delete a[p]}for(var h=Object.keys(i),d=0,g=h.length;d<g;d++){var p=h[d];l.deleteShader(i[p]),delete i[p]}for(var _=Object.values(c),d=0,v=_.length;d<v;d++)_[d].location=new WeakMap;if(this._childPrograms)for(var d=0,y=this._childPrograms.length;d<y;d++)this._childPrograms[d].recompile(e)}},e.prototype._getFragmentShader=function(e,t){var n=this._fragmentShaders;if(n[e])return n[e];for(var r=this,i=r._composer,a=r.name,o=r._fragmentShaderSource,s=r._compileTimeConstants,c=r._extensions,l=i.gl,u=i._errorCallback,d=i.verboseLogging,f=i.glslVersion,p=i.floatPrecision,m=i.intPrecision,h=Object.keys(t),g=0;g<h.length;g++){var _=h[g];s[_]=t[_]}d&&console.log(`Compiling fragment shader for GPUProgram "${a}" with compile time constants: ${JSON.stringify(s)}`);var v=un(l,f,m,p,o,l.FRAGMENT_SHADER,a,u,s,c,Object.keys(n).length===0);if(!v){u(`Unable to compile fragment shader for GPUProgram "${a}".`);return}return n[e]=v,n[e]},e.prototype._getProgramWithName=function(e,t,n){for(var r=this,i=r._samplerUniformsIndices,a=r._composer,o=``,s={},c=0,l=i.length;c<l;c++){var u=n[i[c].inputIndex].layer,d=u.filter,f=u.wrapX,p=u.wrapY,m=u.type,h=u._internalFilter,g=u._internalWrapX,_=u._internalWrapY,v=f===g?0:+(f===C),y=p===_?0:+(p===C),b=d===h?0:+(d===x);o+=`_IN${c}_${v}_${y}_${b}`,s[`${Tt}${c}`]=`${v}`,s[`${Et}${c}`]=`${y}`,s[`${Ot}${c}`]=`${b}`,a.glslVersion===N&&sn(m)&&(s[`${Dt}${c}`]=`1`)}var S=Object.keys(t).map(function(e){return`_${e}_${t[e]}`}).join(),w=`${e}${S}${o}`;if(this._programs[w])return this._programs[w];var T=this,E=T._uniforms,D=T._programs,O=T._programsKeyLookup,k=a.gl,A=a._errorCallback,j=a._getVertexShader(e,S,t,this.name);if(j===void 0){A(`Unable to init vertex shader "${e}${S}" for GPUProgram "${this.name}".`);return}var M=this._getFragmentShader(o,s);if(M===void 0){A(`Unable to init fragment shader "${o}" for GPUProgram "${this.name}".`);return}var P=dn(k,j,M,this.name,A);if(P===void 0){k.deleteShader(M),A(`Unable to init program "${w}" for GPUProgram "${this.name}".`);return}k.useProgram(P);for(var ee=Object.keys(E),c=0,F=ee.length;c<F;c++){var te=ee[c],I=E[te],L=I.value,m=I.type;this._setProgramUniform(P,te,L,m)}return D[w]=P,O.set(P,w),P},e.prototype._setProgramUniform=function(e,t,n,r){var i=this,a=i._composer,o=i._uniforms,s=a.gl,c=a._errorCallback,u=a.glslVersion===M,d=o[t]?.location.get(e);if(d===void 0){var f=s.getUniformLocation(e,t);if(f===null){console.warn(`Could not init uniform "${t}" for program "${this.name}". Check that uniform is present in shader code, unused uniforms may be removed by compiler. Also check that uniform type in shader code matches type ${r}. Error code: ${s.getError()}.`);return}d=f,o[t]&&o[t].location.set(e,d);var p=s.getUniform(e,d),m=!1;if(r===fe||r===pe||r===me||r===he?!l.isBoolean(p)&&p.constructor!==Array&&(m=!0):r===ne||r===re||r===ie||r===ae?!l.isFiniteNumber(p)&&p.constructor!==Float32Array&&(m=!0):r===oe||r===z||r===se||r===ce?!l.isInteger(p)&&p.constructor!==Int32Array&&(m=!0):(r===le||r===B||r===ue||r===de)&&(u?!l.isNonNegativeInteger(p)&&p.constructor!==Uint32Array&&(m=!0):!l.isNonNegativeInteger(p)&&p.constructor!==Int32Array&&(m=!0)),m){c(`Invalid uniform "${t}" for program "${this.name}". Check that uniform type in shader code matches type ${r}, gl.getUniform(program, location) returned type: ${p.constructor.name}.`);return}}switch(r){case fe:s.uniform1i(d,+!!n);break;case pe:s.uniform2i(d,+!!n[0],+!!n[1]);break;case me:s.uniform3i(d,+!!n[0],+!!n[1],+!!n[2]);break;case he:s.uniform4i(d,+!!n[0],+!!n[1],+!!n[2],+!!n[3]);break;case ne:s.uniform1f(d,n);break;case re:s.uniform2fv(d,n);break;case ie:s.uniform3fv(d,n);break;case ae:s.uniform4fv(d,n);break;case oe:s.uniform1i(d,n);break;case z:s.uniform2iv(d,n);break;case se:s.uniform3iv(d,n);break;case ce:s.uniform4iv(d,n);break;case le:u?s.uniform1ui(d,n):s.uniform1i(d,n);break;case B:u?s.uniform2uiv(d,n):s.uniform2iv(d,n);break;case ue:u?s.uniform3uiv(d,n):s.uniform3iv(d,n);break;case de:u?s.uniform4uiv(d,n):s.uniform4iv(d,n);break;default:throw Error(`Unknown uniform type ${r} for GPUProgram "${this.name}".`)}},e.prototype._cacheUniformValue=function(e,t,n){var r=this._uniforms,i=r[e];if(!i)return r[e]={location:new WeakMap,value:l.isArray(t)?t.slice():t,type:n},!0;var a=i.value;if(i.value=l.isArray(t)?t.slice():t,l.isArray(t)){for(var o=0,s=t.length;o<s;o++)if(t[o]!==a[o])return!0;return!1}return t!==a},e.prototype.setUniform=function(e,t,n){var r=this,i=r._programs,a=r._uniforms,o=r._composer,s=r._samplerUniformsIndices,c=o.verboseLogging,u=o.gl;if(l.isArray(t)&&t.length>4)throw Error(`Invalid uniform value: [${t.join(`, `)}] passed to GPUProgram "${this.name}, uniforms must be of type number[] with length <= 4, number, or boolean."`);var d=a[e]?.type;if(n){var f=kn(t,n,e,this.name);if(d===void 0)d=f;else if(d!==f)throw Error(`Uniform "${e}" for GPUProgram "${this.name}" cannot change from type ${d} to type ${f}.`)}if(d===void 0)throw Error(`Unknown type for uniform "${e}", please pass in type to GPUProgram.setUniform(name, value, type) when initing a new uniform.`);if(this._cacheUniformValue(e,t,d)){var p=s.find(function(t){return t.name===e});p&&l.isInteger(t)&&(p.inputIndex=t),c&&console.log(`Setting uniform "${e}" for program "${this.name}" to value ${JSON.stringify(t)}.`);for(var m=Object.keys(i),h=0,g=m.length;h<g;h++){var _=i[m[h]];u.useProgram(_),this._setProgramUniform(_,e,t,d)}if(this._childPrograms)for(var h=0,v=this._childPrograms.length;h<v;h++)this._childPrograms[h].setUniform(e,t,n)}},e.prototype._setInternalFragmentUniforms=function(e,t){if(t.length!==0){if(!e)throw Error(`Must pass in valid WebGLProgram to GPUProgram._setInternalFragmentUniforms, got undefined.`);var n=this,r=n._programsKeyLookup,i=n._samplerUniformsIndices;if(!r.get(e))throw Error(`Could not find valid programName for WebGLProgram in GPUProgram "${this.name}".`);for(var a=Array(Math.max(t.length,i.length)).fill(-1),o=0,s=i.length;o<s;o++){var c=i[o],l=c.inputIndex,u=c.shaderIndex;a[l]>=0?console.warn(`Found > 1 sampler2D uniforms at texture index ${l} for GPUProgram "${this.name}".`):a[l]=u}for(var o=0,d=t.length;o<d;o++){var f=t[o].layer,p=f.width,m=f.height,h=a[o];if(!(h<0)){var g=f.filter,_=f.wrapX,v=f.wrapY,y=f._internalFilter,b=f._internalWrapX,x=f._internalWrapY,S=g!==y;if(S||_!==b||v!==x){var C=[.5/p,.5/m],w=`${kt}${h}`;if(this._cacheUniformValue(w,C,re)&&this._setProgramUniform(e,w,C,re),S){var T=[p,m],E=`${At}${h}`;this._cacheUniformValue(E,T,re)&&this._setProgramUniform(e,E,T,re)}}}}}},e.prototype._setVertexUniform=function(e,t,n,r){if(!e)throw Error(`Must pass in valid WebGLProgram to GPUProgram._setVertexUniform, got undefined.`);if(!this._programsKeyLookup.get(e))throw Error(`Could not find valid programName for WebGLProgram in GPUProgram "${this.name}".`);var i=kn(n,r,t,this.name);this._setProgramUniform(e,t,n,i)},e.prototype.dispose=function(){var e=this,t=e._composer,n=e._fragmentShaders,r=e._programs,i=e._programsKeyLookup,a=t.gl;if(t.verboseLogging&&console.log(`Deallocating GPUProgram "${this.name}".`),!a)throw Error(`Must call dispose() on all GPUPrograms before calling dispose() on GPUComposer.`);if(Object.values(r).forEach(function(e){e&&(a.deleteProgram(e),i.delete(e))}),Object.keys(r).forEach(function(e){delete r[e]}),Object.values(n).forEach(function(e){a.deleteShader(e)}),Object.keys(n).forEach(function(e){delete n[e]}),this._childPrograms){for(var o=0,s=this._childPrograms.length;o<s;o++)this._childPrograms[o].dispose();this._childPrograms.length}delete this._childPrograms,delete this._composer,delete this.name,delete this._fragmentShaderSource,delete this._compileTimeConstants,delete this._extensions,delete this._uniforms,delete this._programs,delete this._programsKeyLookup,delete this._fragmentShaders,delete this._samplerUniformsIndices},e}(),uo=function(e){n(t,e);function t(t,n,r){var i=e.call(this,t,n)||this;return i._fragmentShaderSource=r.fragmentShaderSource,i}return t}(lo);function fo(e,t){var n=t.type,r=t.precision||``,i=V(n,4);return new lo(e,{name:t.name||`copy_${$e(n,e.glslVersion)}_layer`,fragmentShader:`
in vec2 v_uv;
uniform ${r} ${tt(n)}sampler2D u_state;
out ${r} ${i} out_result;
void main() {
	out_result = texture(u_state, v_uv);
}`,uniforms:[{name:`u_state`,value:0,type:_}]})}function po(e,t){var n=t.type,r=t.numInputs||2,i=t.precision||``,a=t.components||`xyzw`,o=V(n,a.length),s=Array(r);return new lo(e,{name:t.name||`${r}-way_add_${$e(n,e.glslVersion)}_${a}`,fragmentShader:`
in vec2 v_uv;
${s.map(function(e,t){return`uniform ${i} ${tt(n)}sampler2D u_state${t};`}).join(`
`)}
out ${i} ${o} out_result;
void main() {
	out_result = ${s.map(function(e,t){return`texture(u_state${t}, v_uv).${a}`}).join(` + `)};
}`,uniforms:s.map(function(e,t){return{name:`u_state${t}`,value:t,type:_}})})}function mo(e,t){var n=t.type,r=t.value,i=t.precision||``,a=l.isArray(r)?r.length:1,o=V(n,a),s=a===1?4:a,c=V(n,s),u=nt(s);return new lo(e,{name:t.name||`addValue_${o}_w_length_${a}`,fragmentShader:`
in vec2 v_uv;
uniform ${i} ${o} u_value;
uniform ${i} ${tt(n)}sampler2D u_state;
out ${i} ${c} out_result;
void main() {
	out_result = ${o===c?``:c}(u_value) + texture(u_state, v_uv)${u};
}`,uniforms:[{name:`u_state`,value:0,type:_},{name:`u_value`,value:r,type:$e(n,e.glslVersion)}]})}function ho(e,t){var n=t.type,r=t.value,i=t.precision||``,a=l.isArray(r)?r.length:1,o=V(n,a),s=a===1?4:a,c=V(n,s),u=nt(s);return new lo(e,{name:t.name||`addValue_${o}_w_length_${a}`,fragmentShader:`
in vec2 v_uv;
uniform ${i} ${o} u_value;
uniform ${i} ${tt(n)}sampler2D u_state;
out ${i} ${c} out_result;
void main() {
	out_result = ${o===c?``:c}(u_value) * texture(u_state, v_uv)${u};
}`,uniforms:[{name:`u_state`,value:0,type:_},{name:`u_value`,value:r,type:$e(n,e.glslVersion)}]})}function go(e,t){var n=t.type,r=t.value,i=t.precision||``,a=l.isArray(r)?r.length:1,o=V(n,a),s=V(n,a===1?4:a);return new lo(e,{name:t.name||`setValue_${o}_w_length_${a}`,fragmentShader:`
uniform ${i} ${o} u_value;
out ${i} ${s} out_result;
void main() {
	out_result = ${o===s?``:s}(u_value);
}`,uniforms:[{name:`u_value`,value:r,type:$e(n,e.glslVersion)}]})}function _o(e,t){var n=t.type,r=t.precision||``,i=t.opacity===void 0?1:t.opacity,a=t.color||[0,0,0],o=t.name||`setColor`,s=V(n,4);return new lo(e,{name:o,fragmentShader:`
uniform ${r} vec3 u_color;
uniform ${r} float u_opacity;
out ${r} ${s} out_result;
void main() {
	out_result = ${s}(u_color, u_opacity);
}`,uniforms:[{name:`u_color`,value:a,type:d},{name:`u_opacity`,value:i,type:d}]})}function vo(e,t){return go(e,{type:d,value:0,name:t.name})}function yo(e,t){var n=t.type,r=t.precision||``,i=3,a=V(n,i),o=V(d,i),s=tt(n),c=o===a;return new lo(e,{name:t.name||`renderRGB_${a}`,fragmentShader:`
in vec2 v_uv;
uniform float u_opacity;
uniform float u_scale;
uniform ${r} ${s}sampler2D u_state;
out vec4 out_result;
void main() {
	vec3 color = u_scale * (${c?``:o}(texture(u_state, v_uv).rgb));
	out_result = vec4(color, u_opacity);
}`,uniforms:[{name:`u_state`,value:0,type:_},{name:`u_scale`,value:t.scale===void 0?1:t.scale,type:d},{name:`u_opacity`,value:t.opacity===void 0?1:t.opacity,type:d}]})}function bo(e,t){var n=t.type,r=t.precision||``,i=t.components||`xyzw`,a=i.length,o=V(n,a),s=V(d,a),c=tt(n),l=s===o;return new lo(e,{name:t.name||`renderAmplitude_${o}_w_${a}_components`,fragmentShader:`
in vec2 v_uv;
uniform float u_opacity;
uniform float u_scale;
uniform vec3 u_colorMax;
uniform vec3 u_colorMin;
uniform ${r} ${c}sampler2D u_state;
out vec4 out_result;
void main() {
	float amplitude = u_scale * ${a===1?`abs`:`length`}(${l?``:s}(texture(u_state, v_uv)${i===`xyzw`||i===`rgba`||i===`stpq`?``:`.${i}`}));
	vec3 color = mix(u_colorMin, u_colorMax, amplitude);
	out_result = vec4(color, u_opacity);
}`,uniforms:[{name:`u_state`,value:0,type:_},{name:`u_scale`,value:t.scale===void 0?1:t.scale,type:d},{name:`u_opacity`,value:t.opacity===void 0?1:t.opacity,type:d},{name:`u_colorMax`,value:t.colorMax||[1,1,1],type:d},{name:`u_colorMin`,value:t.colorMin||[0,0,0],type:d}]})}function xo(e,t){var n=t.type,r=t.precision||``,i=V(n,1),a=tt(n),o=i===`float`,s=t.component||`x`;return new lo(e,{name:t.name||`renderAmplitude_${i}_${s}`,fragmentShader:`
in vec2 v_uv;
uniform float u_opacity;
uniform float u_scale;
uniform float u_bias;
uniform vec3 u_colorMin;
uniform vec3 u_colorMax;
uniform vec3 u_colorCenter;
uniform ${r} ${a}sampler2D u_state;
out vec4 out_result;
void main() {
	float signedAmplitude = u_scale * (${o?``:`float`}(texture(u_state, v_uv).${s}) - u_bias);
	float amplitudeSign = sign(signedAmplitude);
	vec3 interpColor = mix(u_colorMin, u_colorMax, amplitudeSign / 2.0 + 0.5);
	vec3 color = mix(u_colorCenter, interpColor, signedAmplitude * amplitudeSign);
	out_result = vec4(color, u_opacity);
}`,uniforms:[{name:`u_state`,value:0,type:_},{name:`u_scale`,value:t.scale===void 0?1:t.scale,type:d},{name:`u_bias`,value:t.bias||0,type:d},{name:`u_opacity`,value:t.opacity===void 0?1:t.opacity,type:d},{name:`u_colorMin`,value:t.colorMin||[0,0,1],type:d},{name:`u_colorMax`,value:t.colorMax||[1,0,0],type:d},{name:`u_colorCenter`,value:t.colorCenter||[1,1,1],type:d}]})}var So=function(){function e(e){var t;this._errorState=!1,this._circlePositionsBuffer={},this._vertexAttributeLocations={},this._enabledVertexAttributes={},this._extensions={},this._clearValue=0,this._copyPrograms={},this._setValuePrograms={},this._vertexShaders=(t={},t[ge]={src:no,compiledShaders:{}},t[_e]={src:ao,compiledShaders:{}},t[ve]={src:oo,compiledShaders:{}},t[be]={src:so,compiledShaders:{}},t[ye]={src:io,compiledShaders:{}},t[xe]={src:co,compiledShaders:{}},t),this.verboseLogging=!1,this._numTicks=0;var n=[`canvas`,`context`,`contextID`,`contextAttributes`,`glslVersion`,`intPrecision`,`floatPrecision`,`clearValue`,`verboseLogging`,`errorCallback`],r=[`canvas`],i=Object.keys(e);Q(i,n,`GPUComposer(params)`),Aa(i,r,`GPUComposer(params)`),e.verboseLogging!==void 0&&(this.verboseLogging=e.verboseLogging);var a=this;this._errorCallback=function(t){a._errorState||(a._errorState=!0,e.errorCallback?e.errorCallback(t):Oe(t))};var o=e.canvas,s=e.context;if(!s){if(e.contextID){var c=o.getContext(e.contextID,e.contextAttributes);c?s=c:console.warn(`Unable to initialize WebGL context with contextID: ${e.contextID}.`)}if(!s){var c=o.getContext(P,e.contextAttributes)||o.getContext(ee,e.contextAttributes)||o.getContext(te,e.contextAttributes)||o.getContext(F,e.contextAttributes);c&&(s=c)}if(!s){this._errorCallback(`Unable to initialize WebGL context.`);return}}this.isWebGL2=fn(s),this.isWebGL2?this.verboseLogging&&console.log(`Using WebGL 2.0 context.`):this.verboseLogging&&console.log(`Using WebGL 1.0 context.`),this.gl=s;var l=e.glslVersion||(this.isWebGL2?M:N);!this.isWebGL2&&l===M&&(console.warn(`GLSL3.x is incompatible with WebGL1.0 contexts, falling back to GLSL1.`),l=N),this.glslVersion=l,this.intPrecision=e.intPrecision||R,this.floatPrecision=e.floatPrecision||R,s.disable(s.DEPTH_TEST),s.pixelStorei(s.UNPACK_ALIGNMENT,1),this.isWebGL2?s.bindVertexArray(null):Ja(this,Ga,!0).bindVertexArrayOES(null),s.bindBuffer(s.ARRAY_BUFFER,null),e.clearValue!==void 0&&(this.clearValue=e.clearValue),this.resize([o.clientWidth,o.clientHeight]),this.verboseLogging&&console.log(`${this.gl.getParameter(this.gl.MAX_TEXTURE_IMAGE_UNITS)} textures max.`)}return e.initWithThreeRenderer=function(t,n){var i=new e(r(r({floatPrecision:t.capabilities.precision,intPrecision:t.capabilities.precision},n),{canvas:t.domElement,context:t.getContext()}));return i._threeRenderer=t,i},Object.defineProperty(e.prototype,"canvas",{get:function(){return this.gl.canvas},enumerable:!1,configurable:!0}),e.prototype._setValueProgramForType=function(e){var t=this._setValuePrograms,n=$e(e,this.glslVersion);return t[n]===void 0&&(t[n]=go(this,{type:e,value:[0,0,0,0]})),t[n]},e.prototype._copyProgramForType=function(e){var t=this._copyPrograms,n=$e(e,this.glslVersion);return t[n]===void 0&&(t[n]=fo(this,{type:e})),t[n]},e.prototype._initVertexBuffer=function(e){var t=this,n=t._errorCallback,r=t.gl;t.isWebGL2?r.bindVertexArray(null):Ja(this,Ga,!0).bindVertexArrayOES(null);var i=r.createBuffer();if(!i){n(`Unable to allocate gl buffer.`);return}return r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferData(r.ARRAY_BUFFER,e,r.STATIC_DRAW),i},e.prototype._getQuadPositionsBuffer=function(){if(this._quadPositionsBuffer===void 0){var e=new Float32Array([-1,-1,1,-1,-1,1,1,1]);this._quadPositionsBuffer=this._initVertexBuffer(e)}return this._quadPositionsBuffer},e.prototype._getBoundaryPositionsBuffer=function(){if(this._boundaryPositionsBuffer===void 0){var e=new Float32Array([-1,-1,1,-1,1,1,-1,1,-1,-1]);this._boundaryPositionsBuffer=this._initVertexBuffer(e)}return this._boundaryPositionsBuffer},e.prototype._getCirclePositionsBuffer=function(e){var t=this._circlePositionsBuffer;if(t[e]==null){for(var n=[0,0],r=0;r<e;r++)n.push(Math.cos(2*Math.PI*r/e),Math.sin(2*Math.PI*r/e));n.push(Math.cos(0),Math.sin(0));var i=new Float32Array(n);t[e]=this._initVertexBuffer(i)}return t[e]},e.prototype._cloneGPULayer=function(e,t){for(var n=e.is1D()?e.length:[e.width,e.height],r=new La(this,{name:t||`${e.name}-clone`,dimensions:n,type:e.type,numComponents:e.numComponents,filter:e.filter,wrapX:e.wrapX,wrapY:e.wrapY,numBuffers:e.numBuffers,clearValue:e.clearValue}),i=this._copyProgramForType(e.type),a=0;a<e.numBuffers-1;a++)r.incrementBufferIndex();for(var a=0;a<e.numBuffers;a++)this.step({program:i,input:e.getStateAtIndex(a),output:r});for(var a=-1;a<e.bufferIndex;a++)r.incrementBufferIndex();return r},e.prototype._getVertexShader=function(e,t,n,r){var i=this,a=i._errorCallback,o=i._vertexShaders,s=i.gl,c=i.glslVersion,l=i.intPrecision,u=i.floatPrecision,d=o[e],f=d.compiledShaders,p=d.src;if(t===``&&(t=`_default`),f[t]===void 0){if(p===``)throw Error(`Error compiling GPUProgram "${r}": no source for vertex shader with name "${e}".`);var m=un(s,c,l,u,Dn(p,c),s.VERTEX_SHADER,r,a,n,void 0,!0);if(!m){a(`Unable to compile "${e}${t}" vertex shader for GPUProgram "${r}".`);return}f[t]=m}return f[t]},e.prototype.resize=function(e){var t=this.canvas,n=e[0],r=e[1];if(!l.isNonNegativeInteger(n)||!l.isNonNegativeInteger(r))throw l.isArray(e)?Error(`Invalid dimensions parameter supplied to GPUComposer.resize(), expected positive integers, got: ${n}, ${r}`):Error(`Invalid dimensions parameter supplied to GPUComposer.resize(), expected dimensions array of length 2, got: ${JSON.stringify(e)}`);t.width=n,t.height=r,this._width=n,this._height=r},e.prototype._drawSetup=function(e,t,n,r,i,a){var o=this.gl,s=[];if(i){if(i.layer)s.push(i);else if(i.constructor===La)s.push(i.currentState);else for(var c=0;c<i.length;c++){var l=i[c];s.push(l.currentState?l.currentState:l)}}var u=e._getProgramWithName(t,n,s);this._setOutputLayer(e.name,r,i,a),o.useProgram(u);for(var c=0;c<s.length;c++)o.activeTexture(o.TEXTURE0+c),o.bindTexture(o.TEXTURE_2D,s[c].texture);return e._setInternalFragmentUniforms(u,s),u},e.prototype._setBlendMode=function(e){var t=this.gl;e&&(t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA))},e.prototype._addLayerToInputs=function(e,t){return t===void 0?[e]:l.isArray(t)?An(e,t)>=0?t:o(o([],t,!0),[e],!1):t===e||t.layer===e?[t]:[t,e]},e.prototype._passThroughLayerDataFromInputToOutput=function(e){var t=this._copyProgramForType(e._internalType);this.step({program:t,input:e,output:e})},e.prototype._setOutputLayer=function(e,t,n,r){var i=this,a=i.gl,o=i.isWebGL2;if(!r){a.bindFramebuffer(a.FRAMEBUFFER,null);var s=this,c=s._width,u=s._height;a.viewport(0,0,c,u);return}for(var d=l.isArray(r)?r:[r],f=0,p=d.length;f<p;f++){var m=d[f];if(n&&(n===r||n.layer===r||l.isArray(n)&&An(m,n)>=0)){if(m.numBuffers===1)throw Error(`Cannot use same buffer "${m.name}" for input and output of a program. Try increasing the number of buffers in your output layer to at least 2 so you can render to nextState using currentState as an input.`);t?m._prepareForWrite(!0):(this._passThroughLayerDataFromInputToOutput(m),m._prepareForWrite(!1))}else t?m._prepareForWrite(!0):(m._usingTextureOverrideForCurrentBuffer()&&this._passThroughLayerDataFromInputToOutput(m),m._prepareForWrite(!1))}var h=d[0],g=void 0,_=[a.COLOR_ATTACHMENT0];if(d.length>1){g=[];for(var f=1,p=d.length;f<p;f++)g.push(d[f]._currentTexture),_.push(a.COLOR_ATTACHMENT0+f)}Fa(this,h,h._currentTexture,g),o&&a.drawBuffers(_);var v=this._widthHeightForOutput(e,r),y=v.width,b=v.height;a.viewport(0,0,y,b)},e.prototype._setVertexAttribute=function(e,t,n,r){var i=this,a=i.gl,o=i._vertexAttributeLocations,s=i._enabledVertexAttributes,c=o[t],l;if(c||(c=new WeakMap,o[t]=c),l===void 0){if(l=a.getAttribLocation(e,t),l<0)throw Error(`Unable to find vertex attribute "${t}" in program "${r}".`);c.set(e,l)}a.vertexAttribPointer(l,n,a.FLOAT,!1,0,0),a.enableVertexAttribArray(l),s[l]=!0},e.prototype._disableVertexAttributes=function(){for(var e=this,t=e._enabledVertexAttributes,n=e.gl,r=Object.keys(t),i=0,a=r.length;i<a;i++){var o=r[i];t[o]&&(n.disableVertexAttribArray(o),delete t[o])}},e.prototype._setPositionAttribute=function(e,t){this._setVertexAttribute(e,`a_gpuio_position`,2,t)},e.prototype._setIndexAttribute=function(e,t){this._setVertexAttribute(e,`a_gpuio_index`,1,t)},e.prototype._setUVAttribute=function(e,t){this._setVertexAttribute(e,`a_gpuio_uv`,2,t)},e.prototype._widthHeightForOutput=function(e,t){if(l.isArray(t)){for(var n=t[0],r=n?n.width:this._width,i=n?n.height:this._height,a=1,o=t.length;a<o;a++){var s=t[a];if(s.width!==r||s.height!==i)throw Error(`Output GPULayers must have the same dimensions, got dimensions [${r}, ${i}] and [${s.width}, ${s.height}] for program "${e}".`)}return{width:r,height:i}}return{width:t?t.width:this._width,height:t?t.height:this._height}},e.prototype._iterateOverOutputsIfNeeded=function(e,t){if(e.output&&l.isArray(e.output)&&this.glslVersion===N){for(var n=0,i=e.output.length;n<i;n++)this[t](r(r({},e),{program:n===0?e.program:e.program._childPrograms[n-1],output:e.output[n]}));return!0}return!1},e.prototype._drawFinish=function(e){var t=this.gl;e.blendAlpha&&t.disable(t.BLEND)},e.prototype.step=function(e){var t=[`program`,`input`,`output`,`blendAlpha`],n=[`program`],r=Object.keys(e);if(Q(r,t,`GPUComposer.step(params)`),Aa(r,n,`GPUComposer.step(params)`),!this._iterateOverOutputsIfNeeded(e,`step`)){var i=this,a=i.gl,o=i._errorState,s=e.program,c=e.input,l=e.output;if(!o){var u=this._drawSetup(s,ge,{},!0,c,l);s._setVertexUniform(u,`u_gpuio_scale`,[1,1],d),s._setVertexUniform(u,`u_gpuio_translation`,[0,0],d),a.bindBuffer(a.ARRAY_BUFFER,this._getQuadPositionsBuffer()),this._setPositionAttribute(u,s.name),this._setBlendMode(e.blendAlpha),a.drawArrays(a.TRIANGLE_STRIP,0,4),this._drawFinish(e)}}},e.prototype.stepBoundary=function(e){var t=[`program`,`input`,`output`,`edges`,`blendAlpha`],n=[`program`],r=Object.keys(e);if(Q(r,t,`GPUComposer.stepBoundary(params)`),Aa(r,n,`GPUComposer.stepBoundary(params)`),!this._iterateOverOutputsIfNeeded(e,`stepBoundary`)){var i=this,a=i.gl,o=i._errorState,s=e.program,c=e.input,u=e.output;if(!o){var f=this._widthHeightForOutput(s.name,u),p=f.width,m=f.height,h=this._drawSetup(s,ge,{},!1,c,u),g=[1/p,1/m];if(s._setVertexUniform(h,`u_gpuio_scale`,[1-g[0],1-g[1]],d),s._setVertexUniform(h,`u_gpuio_translation`,g,d),a.bindBuffer(a.ARRAY_BUFFER,this._getBoundaryPositionsBuffer()),this._setPositionAttribute(h,s.name),this._setBlendMode(e.blendAlpha),e.edges){var _=e.edges;l.isArray(_)||(_=[_]);for(var v=0,y=_.length;v<y;v++){var b=_[v];b===Xe&&a.drawArrays(a.LINES,3,2),b===Ze&&a.drawArrays(a.LINES,1,2),b===Je&&a.drawArrays(a.LINES,2,2),b===Ye&&a.drawArrays(a.LINES,0,2)}}else a.drawArrays(a.LINE_LOOP,0,4);this._drawFinish(e)}}},e.prototype.stepNonBoundary=function(e){var t=[`program`,`input`,`output`,`blendAlpha`],n=[`program`],r=Object.keys(e);if(Q(r,t,`GPUComposer.stepNonBoundary(params)`),Aa(r,n,`GPUComposer.stepNonBoundary(params)`),!this._iterateOverOutputsIfNeeded(e,`stepNonBoundary`)){var i=this,a=i.gl,o=i._errorState,s=e.program,c=e.input,l=e.output;if(!o){var u=this._widthHeightForOutput(s.name,l),f=u.width,p=u.height,m=this._drawSetup(s,ge,{},!1,c,l),h=[1/f,1/p];s._setVertexUniform(m,`u_gpuio_scale`,[1-2*h[0],1-2*h[1]],d),s._setVertexUniform(m,`u_gpuio_translation`,h,d),a.bindBuffer(a.ARRAY_BUFFER,this._getQuadPositionsBuffer()),this._setPositionAttribute(m,s.name),this._setBlendMode(e.blendAlpha),a.drawArrays(a.TRIANGLE_STRIP,0,4),this._drawFinish(e)}}},e.prototype.stepCircle=function(e){var t,n=[`program`,`position`,`diameter`,`useOutputScale`,`input`,`output`,`numSegments`,`blendAlpha`],r=[`program`,`position`,`diameter`],i=Object.keys(e);if(Q(i,n,`GPUComposer.stepCircle(params)`),Aa(i,r,`GPUComposer.stepCircle(params)`),!this._iterateOverOutputsIfNeeded(e,`stepCircle`)){var a=this,o=a.gl,s=a._errorState,c=e.program,l=e.position,u=e.diameter,f=e.input,p=e.output;if(!s){var m=this._width,h=this._height;e.useOutputScale&&(t=this._widthHeightForOutput(c.name,p),m=t.width,h=t.height);var g=this._drawSetup(c,ge,{},!1,f,p);c._setVertexUniform(g,`u_gpuio_scale`,[u/m,u/h],d),c._setVertexUniform(g,`u_gpuio_translation`,[2*l[0]/m-1,2*l[1]/h-1],d);var _=e.numSegments?e.numSegments:ke;if(_<3)throw Error(`numSegments for GPUComposer.stepCircle must be greater than 2, got ${_}.`);o.bindBuffer(o.ARRAY_BUFFER,this._getCirclePositionsBuffer(_)),this._setPositionAttribute(g,c.name),this._setBlendMode(e.blendAlpha),o.drawArrays(o.TRIANGLE_FAN,0,_+2),this._drawFinish(e)}}},e.prototype.stepSegment=function(e){var t,n=[`program`,`position1`,`position2`,`thickness`,`useOutputScale`,`input`,`output`,`endCaps`,`numCapSegments`,`blendAlpha`],r=[`program`,`position1`,`position2`,`thickness`],i=Object.keys(e);if(Q(i,n,`GPUComposer.stepSegment(params)`),Aa(i,r,`GPUComposer.stepSegment(params)`),!this._iterateOverOutputsIfNeeded(e,`stepSegment`)){var a=this,o=a.gl,s=a._errorState,c=e.program,l=e.position1,u=e.position2,f=e.thickness,p=e.input,m=e.output;if(!s){var h=this._width,g=this._height;e.useOutputScale&&(t=this._widthHeightForOutput(c.name,m),h=t.width,g=t.height);var _=this._drawSetup(c,_e,{},!1,p,m);c._setVertexUniform(_,`u_gpuio_halfThickness`,f/2,d),c._setVertexUniform(_,`u_gpuio_scale`,[2/h,2/g],d);var v=l[0]-u[0],y=l[1]-u[1],b=Math.atan2(y,v);c._setVertexUniform(_,`u_gpuio_rotation`,b,d);var x=(l[0]+u[0])/2,S=(l[1]+u[1])/2;c._setVertexUniform(_,`u_gpuio_translation`,[2*x/h-1,2*S/g-1],d);var C=Math.sqrt(v*v+y*y),w=e.numCapSegments?e.numCapSegments*2:ke;if(e.endCaps){if(w<6||w%6!=0)throw Error(`numCapSegments for GPUComposer.stepSegment must be divisible by 3, got ${w/2}.`);c._setVertexUniform(_,`u_gpuio_length`,C,d),o.bindBuffer(o.ARRAY_BUFFER,this._getCirclePositionsBuffer(w))}else c._setVertexUniform(_,`u_gpuio_length`,C-f,d),o.bindBuffer(o.ARRAY_BUFFER,this._getQuadPositionsBuffer());this._setPositionAttribute(_,c.name),this._setBlendMode(e.blendAlpha),e.endCaps?o.drawArrays(o.TRIANGLE_FAN,0,w+2):o.drawArrays(o.TRIANGLE_STRIP,0,4),this._drawFinish(e)}}},e.prototype.stepRect=function(e){var t=[`program`,`position`,`size`,`useOutputScale`,`input`,`output`,`blendAlpha`],n=[`program`,`position`,`size`],r=Object.keys(e);if(Q(r,t,`GPUComposer.stepRect(params)`),Aa(r,n,`GPUComposer.stepRect(params)`),!this._iterateOverOutputsIfNeeded(e,`stepRect`)){var i=[e.position[0],e.position[1]+e.size[1]/2],a=[e.position[0]+e.size[0],i[1]];this.stepSegment({program:e.program,position1:i,position2:a,thickness:e.size[1],useOutputScale:e.useOutputScale,input:e.input,output:e.output,endCaps:!1,blendAlpha:e.blendAlpha})}},e.prototype.drawLayerAsPoints=function(e){var t,n=[`layer`,`program`,`input`,`output`,`pointSize`,`useOutputScale`,`count`,`color`,`wrapX`,`wrapY`,`blendAlpha`],r=[`layer`],i=Object.keys(e);if(Q(i,n,`GPUComposer.drawLayerAsPoints(params)`),Aa(i,r,`GPUComposer.drawLayerAsPoints(params)`),!this._iterateOverOutputsIfNeeded(e,`drawLayerAsPoints`)){var a=this,s=a.gl,c=a._pointIndexArray,l=a.glslVersion,u=a._errorState,f=e.layer,p=e.output;if(!u){if(f.numComponents!==2&&f.numComponents!==4)throw Error(`GPUComposer.drawLayerAsPoints() must be passed a layer parameter with either 2 or 4 components, got layer "${f.name}" with ${f.numComponents} components.`);var m=f.length,h=e.count||m;if(h>m)throw Error(`Invalid count ${h} for layer parameter of length ${m}.`);l===N&&h>Ge&&console.warn(`Points positions array length: ${h} is longer than what is supported by GLSL1 : ${Ge}.`);var g=e.program;if(g===void 0){g=this._setValueProgramForType(d);var v=e.color||[1,0,0];if(v.length!==3)throw Error(`Color parameter must have length 3, got ${JSON.stringify(v)}.`);g.setUniform(`u_value`,o(o([],v,!0),[1],!1),d)}var y=this._addLayerToInputs(f,e.input),b={};f.numComponents===4&&(b[De]=`1`),e.wrapX&&(b[Se]=`1`),e.wrapY&&(b[Ce]=`1`);var x=this._drawSetup(g,ve,b,!1,y,p);g._setVertexUniform(x,`u_gpuio_positions`,An(f,y),_);var S=this._width,C=this._height;e.useOutputScale&&(t=this._widthHeightForOutput(g.name,p),S=t.width,C=t.height),g._setVertexUniform(x,`u_gpuio_scale`,[1/S,1/C],d);var w=e.pointSize||1;g._setVertexUniform(x,`u_gpuio_pointSize`,w,d);var T=[f.width,f.height];if(g._setVertexUniform(x,`u_gpuio_positionsDimensions`,T,d),l===N){if(this._pointIndexBuffer===void 0||c&&c.length<h){var E=Sn(m);this._pointIndexArray=E,this._pointIndexBuffer=this._initVertexBuffer(E)}s.bindBuffer(s.ARRAY_BUFFER,this._pointIndexBuffer),this._setIndexAttribute(x,g.name)}this._setBlendMode(e.blendAlpha),s.drawArrays(s.POINTS,0,h),this._drawFinish(e)}}},e.prototype.drawLayerAsVectorField=function(e){var t=[`layer`,`program`,`input`,`output`,`vectorSpacing`,`vectorScale`,`color`,`blendAlpha`],n=[`layer`],r=Object.keys(e);if(Q(r,t,`GPUComposer.drawLayerAsVectorField(params)`),Aa(r,n,`GPUComposer.drawLayerAsVectorField(params)`),!this._iterateOverOutputsIfNeeded(e,`drawLayerAsVectorField`)){var i=this,a=i.gl,s=i._vectorFieldIndexArray,c=i._width,l=i._height,u=i.glslVersion,f=i._errorState,p=e.layer,m=e.output;if(!f){if(p.numComponents!==2)throw Error(`GPUComposer.drawLayerAsVectorField() must be passed a fieldLayer with 2 components, got fieldLayer "${p.name}" with ${p.numComponents} components.`);var h=e.program;if(h===void 0){h=this._setValueProgramForType(d);var g=e.color||[1,0,0];if(g.length!==3)throw Error(`color parameter must have length 3, got ${JSON.stringify(g)}.`);h.setUniform(`u_value`,o(o([],g,!0),[1],!1),d)}var v=this._addLayerToInputs(p,e.input),y=this._drawSetup(h,be,{},!1,v,m);h._setVertexUniform(y,`u_gpuio_vectors`,An(p,v),_);var b=e.vectorScale||1;h._setVertexUniform(y,`u_gpuio_scale`,[b/c,b/l],d);var x=e.vectorSpacing||10,S=[Math.floor(c/x),Math.floor(l/x)];h._setVertexUniform(y,`u_gpuio_dimensions`,S,d);var C=2*S[0]*S[1];if(u===N){if(this._vectorFieldIndexBuffer===void 0||s&&s.length<C){var w=Sn(C);this._vectorFieldIndexArray=w,this._vectorFieldIndexBuffer=this._initVertexBuffer(w)}a.bindBuffer(a.ARRAY_BUFFER,this._vectorFieldIndexBuffer),this._setIndexAttribute(y,h.name)}this._setBlendMode(e.blendAlpha),a.drawArrays(a.LINES,0,C),this._drawFinish(e)}}},e.prototype.drawLayerAsMesh=function(e){var t,n=[`layer`,`indices`,`program`,`input`,`output`,`useOutputScale`,`color`,`blendAlpha`],r=[`layer`],i=Object.keys(e);if(Q(i,n,`GPUComposer.drawLayerAsMesh(params)`),Aa(i,r,`GPUComposer.drawLayerAsMesh(params)`),!this._iterateOverOutputsIfNeeded(e,`drawLayerAsMesh`)){var a=this,s=a.gl,c=a._width,l=a._height,u=a.glslVersion,f=a._errorState,p=a._meshIndexBuffer,m=a._meshIndexArray,h=e.layer,g=e.output;if(!f){if(h.numComponents!==2&&h.numComponents!==4)throw Error(`GPUComposer.drawLayerAsMesh() must be passed a layer parameter with either 2 or 4 components, got position GPULayer "${h.name}" with ${h.numComponents} components.`);var v=h.is1D()?h.length:h.width*h.height;u===N&&v>Ge&&console.warn(`Mesh positions array length: ${v} is longer than what is supported by GLSL1 : ${Ge}.`);var y=e.program;if(y===void 0){y=this._setValueProgramForType(d);var b=e.color||[1,0,0];if(b.length!==3)throw Error(`Color parameter must have length 3, got ${JSON.stringify(b)}.`);y.setUniform(`u_value`,o(o([],b,!0),[1],!1),d)}var x=this._addLayerToInputs(h,e.input),S={};h.numComponents===4&&(S[De]=`1`);var C=this._drawSetup(y,xe,S,!1,x,g);y._setVertexUniform(C,`u_gpuio_positions`,An(h,x),_);var w=c,T=l;e.useOutputScale&&(t=this._widthHeightForOutput(y.name,g),w=t.width,T=t.height),y._setVertexUniform(C,`u_gpuio_scale`,[1/w,1/T],d);var E=[h.width,h.height];if(y._setVertexUniform(C,`u_gpuio_positionsDimensions`,E,d),u===N){if(p===void 0||m&&m.length<v){var D=Sn(v);this._meshIndexArray=D,this._meshIndexBuffer=this._initVertexBuffer(D)}s.bindBuffer(s.ARRAY_BUFFER,this._meshIndexBuffer),this._setIndexAttribute(C,y.name)}if(this._setBlendMode(e.blendAlpha),e.indices){var O=e.indices,k=O.glType,A=O.count,j=O.buffer;s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,j),s.drawElements(s.TRIANGLES,A,k,0)}else s.drawArrays(s.TRIANGLES,0,v);this._drawFinish(e)}}},Object.defineProperty(e.prototype,"clearValue",{get:function(){return this._clearValue},set:function(e){var t=d,n=4;if(!Oa(e,n,t))throw Error(`Invalid clearValue: ${JSON.stringify(e)} for GPUComposer, expected ${t} or array of ${t} of length ${n}.`);this._clearValue=l.isArray(e)?e.slice():e,this._clearValueVec4=void 0},enumerable:!1,configurable:!0}),Object.defineProperty(e.prototype,"clearValueVec4",{get:function(){var e=this._clearValueVec4;if(!e){var t=this.clearValue;if(e=[],l.isFiniteNumber(t))e.push(t,t,t,t);else{e.push.apply(e,t);for(var n=e.length;n<4;n++)e.push(0)}this._clearValueVec4=e}return e},enumerable:!1,configurable:!0}),e.prototype.clear=function(){var e=this,t=e.verboseLogging,n=e.clearValueVec4;t&&console.log(`Clearing GPUComoser.`);var r=this._setValueProgramForType(d);r.setUniform(`u_value`,n),this.step({program:r})},e.prototype.undoThreeState=function(){var e=this,t=e.gl,n=e._threeRenderer,r=e.isWebGL2;if(!n)throw Error(`Can't call undoThreeState() on a GPUComposer that was not inited with GPUComposer.initWithThreeRenderer().`);t.disable(t.BLEND),n&&(r?t.bindVertexArray(null):Ja(this,Ga,!0).bindVertexArrayOES(null))},e.prototype.resetThreeState=function(){var e=this,t=e.gl,n=e._threeRenderer;if(!n)throw Error(`Can't call resetThreeState() on a GPUComposer that was not inited with GPUComposer.initWithThreeRenderer().`);var r=n.getViewport(new to);t.viewport(r.x,r.y,r.width,r.height),n.resetState()},e.prototype.savePNG=function(e){e===void 0&&(e={}),Q(Object.keys(e),[`filename`,`dpi`,`callback`],`GPUComposer.savePNG(params)`);var t=this.canvas,n=e.filename||`output`,r=e.callback||saveAs;t.toBlob(function(t){if(!t){console.warn(`Problem saving PNG, unable to init blob from canvas.`);return}e.dpi?Fn(t,e.dpi).then(function(e){r(e,`${n}.png`)}):r(t,`${n}.png`)},`image/png`)},e.prototype.tick=function(){this._numTicks+=1;var e=this,t=e._lastTickTime,n=e._lastTickFPS,r=performance.now();if(this._lastTickTime=r,!t)return{fps:0,numTicks:this._numTicks};var i=1e3/(r-t);n||=i;var a=.9,o=Number.parseFloat((a*n+(1-a)*i).toFixed(1));return this._lastTickFPS=o,{fps:o,numTicks:this._numTicks}},Object.defineProperty(e.prototype,"numTicks",{get:function(){return this._numTicks},enumerable:!1,configurable:!0}),e.prototype.dispose=function(){var e=this,t,n=this,r=n.gl;n.verboseLogging&&console.log(`Deallocating GPUComposer.`),this._quadPositionsBuffer&&(r.deleteBuffer(this._quadPositionsBuffer),delete this._quadPositionsBuffer),this._boundaryPositionsBuffer&&(r.deleteBuffer(this._boundaryPositionsBuffer),delete this._boundaryPositionsBuffer),Object.keys(this._circlePositionsBuffer).forEach(function(t){r.deleteBuffer(e._circlePositionsBuffer[t])}),delete this._circlePositionsBuffer,delete this._pointIndexArray,this._pointIndexBuffer&&(r.deleteBuffer(this._pointIndexBuffer),delete this._pointIndexBuffer),delete this._vectorFieldIndexArray,this._vectorFieldIndexBuffer&&(r.deleteBuffer(this._vectorFieldIndexBuffer),delete this._vectorFieldIndexBuffer),this._indexedLinesIndexBuffer&&(r.deleteBuffer(this._indexedLinesIndexBuffer),delete this._indexedLinesIndexBuffer),Object.keys(this._vertexAttributeLocations).forEach(function(t){delete e._vertexAttributeLocations[t]}),delete this._vertexAttributeLocations,delete this._enabledVertexAttributes,Object.values(this._vertexShaders).forEach(function(e){var t=e.compiledShaders;Object.keys(t).forEach(function(e){r.deleteShader(t[e]),delete t[e]})}),delete this._vertexShaders,Object.values(this._copyPrograms).forEach(function(e){e.dispose()}),Object.keys(this._copyPrograms).forEach(function(t){delete e._copyPrograms[t]}),delete this._copyPrograms,Object.values(this._setValuePrograms).forEach(function(e){e.dispose()}),Object.keys(this._setValuePrograms).forEach(function(t){delete e._setValuePrograms[t]}),delete this._setValuePrograms,(t=this._wrappedLineColorProgram)==null||t.dispose(),delete this._wrappedLineColorProgram,delete this._threeRenderer,delete this.gl,delete this.canvas,delete this._errorCallback,delete this._extensions,delete this._errorState,delete this.verboseLogging,delete this._numTicks,delete this.isWebGL2,delete this.glslVersion,delete this.intPrecision,delete this.floatPrecision,delete this._width,delete this._height,delete this._clearValue,delete this._clearValueVec4},e}(),Co=function(){function e(e,t){if(this._composer=e,!t)throw Error(`Error initing GPUIndexBuffer: must pass params to GPUIndexBuffer(composer, params).`);if(!l.isObject(t))throw Error(`Error initing GPUIndexBuffer: must pass valid params object to GPUIndexBuffer(composer, params), got ${JSON.stringify(t)}.`);var n=[`indices`,`name`],r=[`indices`],i=Object.keys(t);Q(i,n,`GPUIndexBuffer(composer, params)`,t.name),Aa(i,r,`GPUIndexBuffer(composer, params)`,t.name);var a=t.indices,o=e.gl,s=e.isWebGL2,c=o.createBuffer();o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,c),va(a)||(a=new Uint32Array(a));var u;switch(a.constructor){case Uint8Array:u=o.UNSIGNED_BYTE;break;case Uint16Array:u=o.UNSIGNED_SHORT;break;case Uint32Array:if(!s&&!Ja(e,Ka,!0)){u=o.UNSIGNED_SHORT,a=Uint16Array.from(a);break}u=o.UNSIGNED_INT}o.bufferData(o.ELEMENT_ARRAY_BUFFER,a,o.STATIC_DRAW),this.buffer=c,this.glType=u,this.count=a.length}return e.prototype.dispose=function(){var e=this,t=e._composer,n=e.buffer;t.gl.deleteBuffer(n),delete this._composer,delete this.buffer,delete this.glType,delete this.count},e}(),wo=r(r(r(r(r(r({isFloatType:rn,isUnsignedIntType:an,isSignedIntType:on,isIntType:sn,makeShaderHeader:ln,compileShader:un,initGLProgram:dn,readyToRead:mn,preprocessVertexShader:Dn,preprocessFragmentShader:On,isPowerOf2:xn,initSequentialFloatArray:Sn,uniformInternalTypeForValue:kn,indexOfLayerInArray:An,readPixelsAsync:Nn},Ya),wt),ja),eo),nn),rt),To=fn,Eo=pn,Do=gn,Oo=_n,ko=yn,Ao=bn,jo=fo,Mo=po,No=mo,Po=ho,Fo=go,Io=_o,Lo=vo,Ro=yo,zo=bo,Bo=xo;e.BOOL=v,e.BOOL_1D_UNIFORM=fe,e.BOOL_2D_UNIFORM=pe,e.BOOL_3D_UNIFORM=me,e.BOOL_4D_UNIFORM=he,e.BOUNDARY_BOTTOM=Ye,e.BOUNDARY_LEFT=Xe,e.BOUNDARY_RIGHT=Ze,e.BOUNDARY_TOP=Je,e.BYTE=p,e.CLAMP_TO_EDGE=S,e.DEFAULT_CIRCLE_NUM_SEGMENTS=ke,e.DEFAULT_ERROR_CALLBACK=Oe,e.DEFAULT_PROGRAM_NAME=ge,e.EXPERIMENTAL_WEBGL=F,e.EXPERIMENTAL_WEBGL2=te,e.FLOAT=d,e.FLOAT_1D_UNIFORM=ne,e.FLOAT_2D_UNIFORM=re,e.FLOAT_3D_UNIFORM=ie,e.FLOAT_4D_UNIFORM=ae,e.GLSL1=N,e.GLSL3=M,e.GPUComposer=So,e.GPUIO_FLOAT_PRECISION=qe,e.GPUIO_INT_PRECISION=Ke,e.GPUIO_VS_INDEXED_POSITIONS=we,e.GPUIO_VS_NORMAL_ATTRIBUTE=Ee,e.GPUIO_VS_POSITION_W_ACCUM=De,e.GPUIO_VS_UV_ATTRIBUTE=Te,e.GPUIO_VS_WRAP_X=Se,e.GPUIO_VS_WRAP_Y=Ce,e.GPUIndexBuffer=Co,e.GPULayer=La,e.GPUProgram=lo,e.HALF_FLOAT=u,e.INT=_,e.INT_1D_UNIFORM=oe,e.INT_2D_UNIFORM=z,e.INT_3D_UNIFORM=se,e.INT_4D_UNIFORM=ce,e.LAYER_LINES_PROGRAM_NAME=ye,e.LAYER_MESH_PROGRAM_NAME=xe,e.LAYER_POINTS_PROGRAM_NAME=ve,e.LAYER_VECTOR_FIELD_PROGRAM_NAME=be,e.LINEAR=x,e.MAX_BYTE=Ne,e.MAX_FLOAT_INT=Ge,e.MAX_HALF_FLOAT_INT=Ue,e.MAX_INT=Ve,e.MAX_SHORT=Le,e.MAX_UNSIGNED_BYTE=je,e.MAX_UNSIGNED_INT=ze,e.MAX_UNSIGNED_SHORT=Fe,e.MIN_BYTE=Me,e.MIN_FLOAT_INT=We,e.MIN_HALF_FLOAT_INT=He,e.MIN_INT=Be,e.MIN_SHORT=Ie,e.MIN_UNSIGNED_BYTE=Ae,e.MIN_UNSIGNED_INT=Re,e.MIN_UNSIGNED_SHORT=Pe,e.NEAREST=b,e.PRECISION_HIGH_P=R,e.PRECISION_LOW_P=I,e.PRECISION_MEDIUM_P=L,e.REPEAT=C,e.RGB=O,e.RGBA=k,e.SEGMENT_PROGRAM_NAME=_e,e.SHORT=h,e.UINT=y,e.UINT_1D_UNIFORM=le,e.UINT_2D_UNIFORM=B,e.UINT_3D_UNIFORM=ue,e.UINT_4D_UNIFORM=de,e.UNSIGNED_BYTE=f,e.UNSIGNED_INT=g,e.UNSIGNED_SHORT=m,e.WEBGL1=ee,e.WEBGL2=P,e._testing=wo,e.addLayersProgram=Mo,e.addValueProgram=No,e.copyProgram=jo,e.getFragmentShaderMediumpPrecision=Ao,e.getVertexShaderMediumpPrecision=ko,e.isHighpSupportedInFragmentShader=Oo,e.isHighpSupportedInVertexShader=Do,e.isWebGL2=To,e.isWebGL2Supported=Eo,e.multiplyValueProgram=Po,e.renderAmplitudeProgram=zo,e.renderRGBProgram=Ro,e.renderSignedAmplitudeProgram=Bo,e.setColorProgram=Io,e.setValueProgram=Fo,e.validArrayTypes=w,e.validDataTypes=T,e.validFilters=E,e.validImageFormats=A,e.validImageTypes=j,e.validWraps=D,e.zeroProgram=Lo}))}))(),1),_=7,v=14,y=5,b=1.3;function x(e){let t=new Set([0]),n=0;for(;t.size<e.length;){let r=1/0,i=-1;for(let n of t)e.forEach((a,o)=>{if(t.has(o))return;let s=Math.hypot(a[0]-e[n][0],a[1]-e[n][1]);s<r&&(r=s,i=o)});t.add(i),n+=r}return n}function S(e,t,n,r){let i=e.slice();for(let[e,a]of r)for(let r=-9;r<=9;r++)for(let o=-9;o<=9;o++){let s=Math.round(e)+o,c=Math.round(a)+r;o*o+r*r<=81&&s>=0&&c>=0&&s<t&&c<n&&(i[s+c*t]=1)}let a=new Uint8Array(i.length),o=[Math.round(r[0][0])+Math.round(r[0][1])*t];for(a[o[0]]=1;o.length;){let e=o.pop(),n=e%t;for(let r of[e-1,e+1,e-t,e+t])r<0||r>=i.length||a[r]||!i[r]||Math.abs(r%t-n)>1||(a[r]=1,o.push(r))}let s=r.filter(([e,n])=>a[Math.round(e)+Math.round(n)*t]).length,c=0;for(let t of e)c+=t;return{connected:s,ink:Math.round(c/y)}}function C(e){e.style.background=`#0d0f0a`,e.classList.add(`lab-narrow`);let t=s(`canvas`,``,e),C=s(`canvas`,``,e),w=C.getContext(`2d`),T=s(`div`,`lab-hud`,e),E=s(`span`,``,T),D=s(`span`,``,T),O=s(`div`,`lab-bar`,e),k=s(`button`,`lab-btn ghost`,O,`Undo`),A=s(`button`,`lab-btn`,O,`Release the slime`),j=Math.max(64,e.clientWidth),M=Math.max(64,e.clientHeight);t.width=j,t.height=M;let N=Math.min(window.devicePixelRatio||1,2);C.width=Math.round(e.clientWidth*N),C.height=Math.round(e.clientHeight*N);let P=C.width/j,ee=0,F=[],te=0,I=[],L=null,R=`draw`,ne=0,re=null;function ie(){let e=i(c()+ee*977);F=[];let t=j*.12,n=M*.12,r=M*.2,a=0;for(;F.length<_&&a++<4e3;){let i=[t+e()*(j-t*2),n+e()*(M-n-r)];F.every(e=>Math.hypot(e[0]-i[0],e[1]-i[1])>Math.min(j,M)*.24)&&F.push(i)}te=x(F)*b}let ae=e=>e.reduce((t,n,r)=>r?t+Math.hypot(n[0]-e[r-1][0],n[1]-e[r-1][1]):0,0),oe=()=>I.reduce((e,t)=>e+ae(t),0)+(L?ae(L):0),z=new l({canvas:t}),se=Math.round(j*M*.12),ce=new u(z,{name:`positions`,dimensions:se,numComponents:4,type:f,numBuffers:2}),le=new u(z,{name:`headings`,dimensions:se,numComponents:1,type:f,numBuffers:2}),B=new u(z,{name:`trail`,dimensions:[j,M],numComponents:1,type:f,filter:h,numBuffers:2,wrapX:g,wrapY:g}),ue=Math.min(j,M)*.108,de=new d(z,{name:`update`,fragmentShader:`
			in vec2 v_uv;
			#define TWO_PI 6.28318530718
			uniform sampler2D u_headings;
			uniform sampler2D u_positions;
			uniform sampler2D u_trail;
			uniform vec2 u_dimensions;
			uniform float u_sensorAngle;
			uniform float u_sensorDistance;
			uniform float u_rotationAngle;
			uniform bool u_randomDir;
			uniform float u_stepSize;
			layout (location = 0) out float out_heading;
			layout (location = 1) out vec4 out_position;
			float sense(vec2 position, float angle) {
				vec2 at = position + u_sensorDistance * vec2(cos(angle), sin(angle));
				return texture(u_trail, at / u_dimensions).x;
			}
			void main() {
				float heading = texture(u_headings, v_uv).r;
				vec4 info = texture(u_positions, v_uv);
				vec2 absolute = info.xy;
				vec2 displacement = info.zw;
				vec2 position = absolute + displacement;
				float middle = sense(position, heading);
				float left = sense(position, heading + u_sensorAngle);
				float right = sense(position, heading - u_sensorAngle);
				float rightWeight = step(middle, right);
				float leftWeight = step(middle, left);
				heading += mix(
					rightWeight * mix(u_rotationAngle, -u_rotationAngle, float(u_randomDir)),
					mix(u_rotationAngle, -u_rotationAngle, rightWeight),
					abs(leftWeight - rightWeight)
				);
				vec2 move = u_stepSize * vec2(cos(heading), sin(heading));
				vec2 next = position + move;
				// Agents turn back at the edges instead of wrapping, so the network stays on the map.
				float outside = float(next.x < 3.0 || next.y < 3.0 || next.x > u_dimensions.x - 3.0 || next.y > u_dimensions.y - 3.0);
				heading = mod(heading + outside * 3.14159265 + TWO_PI, TWO_PI);
				out_heading = heading;
				vec2 nextDisplacement = displacement + move * (1.0 - outside);
				float merge = step(30.0, dot(nextDisplacement, nextDisplacement));
				absolute += merge * nextDisplacement;
				nextDisplacement *= (1.0 - merge);
				out_position = vec4(absolute, nextDisplacement);
			}`,uniforms:[{name:`u_headings`,value:0,type:p},{name:`u_positions`,value:1,type:p},{name:`u_trail`,value:2,type:p},{name:`u_dimensions`,value:[j,M],type:f},{name:`u_sensorAngle`,value:Math.PI/2,type:f},{name:`u_sensorDistance`,value:ue,type:f},{name:`u_rotationAngle`,value:-16*Math.PI/180,type:f},{name:`u_randomDir`,value:!1,type:m},{name:`u_stepSize`,value:2,type:f}]}),fe=(e,t)=>new d(z,{name:e,fragmentShader:`
			in vec2 v_uv;
			uniform sampler2D u_state;
			uniform float u_value;
			out float out_state;
			void main() { out_state = texture(u_state, v_uv).x + u_value; }`,uniforms:[{name:`u_state`,value:0,type:p},{name:`u_value`,value:t,type:f}]}),pe=fe(`deposit`,4),me=fe(`feed`,120),he=new d(z,{name:`diffuse`,fragmentShader:`
			in vec2 v_uv;
			uniform sampler2D u_trail;
			uniform float u_decay;
			uniform vec2 u_pxSize;
			out float out_state;
			void main() {
				vec2 halfPx = u_pxSize / 2.0;
				float sum = texture(u_trail, v_uv + halfPx).x + texture(u_trail, v_uv + vec2(-halfPx.x, halfPx.y)).x
					+ texture(u_trail, v_uv + vec2(halfPx.x, -halfPx.y)).x + texture(u_trail, v_uv - halfPx).x;
				out_state = u_decay * sum / 4.0;
			}`,uniforms:[{name:`u_trail`,value:0,type:p},{name:`u_decay`,value:.9,type:f},{name:`u_pxSize`,value:[1/j,1/M],type:f}]}),ge=new d(z,{name:`show`,fragmentShader:`
			in vec2 v_uv;
			uniform sampler2D u_trail;
			out vec4 out_color;
			void main() {
				float value = clamp(texture(u_trail, v_uv).x * 0.05, 0.0, 1.0);
				vec3 color = mix(vec3(0.05, 0.06, 0.04), vec3(0.98, 0.86, 0.2), smoothstep(0.0, 0.9, value));
				out_color = vec4(color + vec3(0.25) * smoothstep(0.8, 1.0, value), 1.0);
			}`,uniforms:[{name:`u_trail`,value:0,type:p}]});function _e(){let e=i(c()+5),t=new Float32Array(se*4),n=new Float32Array(se);for(let r=0;r<se;r++){let[i,a]=F[r%F.length],o=Math.sqrt(e())*10,s=e()*Math.PI*2;t[r*4]=i+Math.cos(s)*o,t[r*4+1]=M-a+Math.sin(s)*o,n[r]=s}ce.setFromArray(t),le.setFromArray(n),B.clear()}function ve(){de.setUniform(`u_randomDir`,Math.random()<.5),z.step({program:de,input:[le,ce,B],output:[le,ce]}),z.drawLayerAsPoints({layer:ce,program:pe,input:B,output:B,pointSize:1});for(let[e,t]of F)z.stepCircle({program:me,position:[e,M-t],diameter:18,input:B,output:B});z.step({program:he,input:B,output:B})}function ye(){R=`done`;let t=document.createElement(`canvas`);t.width=j,t.height=M;let n=t.getContext(`2d`,{willReadFrequently:!0});n.strokeStyle=`#fff`,n.lineWidth=y,n.lineCap=n.lineJoin=`round`;for(let e of I)n.beginPath(),e.forEach(([e,t],r)=>r?n.lineTo(e,t):n.moveTo(e,t)),n.stroke();let i=n.getImageData(0,0,j,M).data,c=new Uint8Array(j*M);for(let e=0;e<c.length;e++)c[e]=+(i[e*4]>127);let l=S(c,j,M,F),u=null;try{let e=B.getValues(),t=new Uint8Array(j*M);for(let n=0;n<M;n++)for(let r=0;r<j;r++)t[r+n*j]=+(e[r+(M-1-n)*j]>3);u=S(t,j,M,F)}catch{u=null}let d=F.length,f=u?l.connected===d&&(u.connected<d||l.ink<u.ink):!1;r(.5,0,f?700:220,.02,.15,.3,0,1,f?6:-3),re=s(`div`,`lab-panel`,e);let p=s(`div`,``,re);s(`h2`,``,p,u?f?`You beat the slime`:`The slime wins`:`Could not read the slime`),s(`p`,``,p,`You: ${l.connected}/${F.length} cities, ${l.ink} ink.`),u&&s(`p`,``,p,`Slime: ${u.connected}/${F.length} cities, about ${u.ink} ink.`);let m=`Beat the Slime #${a()}${ee?`.${ee}`:``}\nMe: ${l.connected}/${F.length} cities, ${l.ink} ink\nSlime: ${u?`${u.connected}/${F.length} cities, ${u.ink} ink`:`?`}`,h=s(`button`,`lab-btn`,p,`Look at the map`);h.onclick=()=>{re?.remove(),re=null};let g=s(`button`,`lab-btn ghost`,p,`Try again`);g.onclick=()=>be(!1);let _=s(`button`,`lab-btn ghost`,p,`New map`);_.onclick=()=>be(!0);let v=s(`button`,`lab-btn ghost`,p,`Share`);v.onclick=async()=>{v.textContent=await o(m)===`failed`?`Could not share`:`Copied`}}function be(e){e&&ee++,ie(),I=[],L=null,R=`draw`,re?.remove(),re=null,B.clear(),z.step({program:ge,input:B}),A.textContent=`Release the slime`}function xe(e){let t=C.getBoundingClientRect();return[(e.clientX-t.left)/t.width*j,(e.clientY-t.top)/t.height*M]}function Se(e){e.target!==C||R!==`draw`||oe()>=te||(L=[xe(e)])}function Ce(e){if(!L)return;let t=xe(e),n=L[L.length-1],i=Math.hypot(t[0]-n[0],t[1]-n[1]);if(!(i<3)){if(oe()+i>te){we(),r(.4,0,150,.01,.03,.1,2,1);return}L.push(t)}}function we(){L&&L.length>1&&I.push(L),L=null}e.addEventListener(`pointerdown`,Se),e.addEventListener(`pointermove`,Ce),window.addEventListener(`pointerup`,we),window.addEventListener(`pointercancel`,we),k.onclick=()=>{R===`draw`&&I.pop()},A.onclick=()=>{R===`draw`?(_e(),R=`grow`,ne=performance.now(),r(.5,0,120,.05,.3,.5,0,1,2)):be(!1)};function Te(){w.clearRect(0,0,C.width,C.height),w.fillStyle=R===`draw`?`#f4efe4`:`rgba(120, 200, 255, 0.75)`;for(let e of L?[...I,L]:I){if(e.length<2)continue;let t=n(e.map(([e,t])=>[e*P,t*P]),{size:y*P,thinning:.2,smoothing:.6,streamline:.4});w.beginPath(),t.forEach(([e,t],n)=>n?w.lineTo(e,t):w.moveTo(e,t)),w.closePath(),w.fill()}for(let[e,t]of F)w.beginPath(),w.arc(e*P,t*P,7*P,0,Math.PI*2),w.fillStyle=`#0d0f0a`,w.fill(),w.lineWidth=2.5*P,w.strokeStyle=`#ff6b4a`,w.stroke()}let Ee=0;function De(e){Ee=requestAnimationFrame(De),R===`grow`?(ve(),ve(),z.step({program:ge,input:B}),e-ne>v*1e3&&ye()):R===`done`&&(ve(),z.step({program:ge,input:B})),Te();let t=Math.max(0,1-oe()/te);E.textContent=R===`draw`?`ink ${Math.round(t*100)}%`:R===`grow`?`the slime is exploring…`:``,D.textContent=R===`draw`?`draw lines to join every city`:``,k.style.display=R===`draw`?``:`none`,A.textContent=R===`draw`?`Release the slime`:`Start over`}return be(!1),Ee=requestAnimationFrame(De),()=>{cancelAnimationFrame(Ee),e.removeEventListener(`pointerdown`,Se),e.removeEventListener(`pointermove`,Ce),window.removeEventListener(`pointerup`,we),window.removeEventListener(`pointercancel`,we),z.dispose(),e.replaceChildren()}}export{C as start};