var e=Math.PI*2,t=Math.PI*2/3;function n(e,t){let n=t/3.35,r=1-n*n,i=.48*n;return(r*Math.cos(t*e)+i*Math.sin(t*e))/(r*r+i*i)}function r(t,r,i,a=0){let o=Math.max(0,Math.min(1,i));if(o<=0||r<=0)return{bend:0,roll:0,flutter:0};let s=e*((t%r+r)%r/r),c=.5-.5*Math.cos(s);c*=c,c*=c;let l=(35-56*n(s,1)+28*n(s,2)-8*n(s,3)+n(s,4))/128,u=o*c,d=Math.max(0,Math.min(1,(u-.18)/(.76-.18))),f=d*d*(3-2*d);return{bend:o*l,roll:.16*u+.43*f*Math.sin(8*s+a-.55),flutter:f*Math.sin(8*s+a-1.18)}}function i(e,t){let n=Math.imul(e>>>0,747796405)+Math.imul(t>>>0,2891336453)+1>>>0;return n^=n>>>16,n=Math.imul(n,2246822519)>>>0,n^=n>>>13,n=Math.imul(n,3266489917)>>>0,n^=n>>>16,(n>>>8)/16777216}function a(n,a,o,s,c,l){if(a<=0||o<=0)return{bend:0,roll:0,flutter:0};let u=s[0]*c[0]+s[1]*c[1]+s[2]*c[2],d=((n/a-u)%3+3)%3,f=.84+.16*Math.cos(t*d),p=.035*(i(l,0)-.5),m=e*i(l,1),h=r((d-p)*a,a,Math.max(0,Math.min(1,o))*f,m),g=i(l,2),_=i(l,3);return h.bend*=.82+.36*g,h.roll*=.75+.5*_,h.flutter*=.75+.5*_,h}var o=`
float caWindSpringHarmonic(float phase, float n) {
	float ratio = n / 3.35;
	float realPart = 1.0 - ratio * ratio;
	float loss = 2.0 * 0.24 * ratio;
	return (realPart * cos(n * phase) + loss * sin(n * phase))
		/ max(realPart * realPart + loss * loss, 1e-6);
}

vec3 caWindResponse(float seconds, float period, float intensity, float flutterPhase) {
	float strength = clamp(intensity, 0.0, 1.0);
	if (strength <= 0.0 || period <= 0.0) return vec3(0.0);
	float phase = 6.28318530718 * fract(seconds / period);
	float gust = 0.5 - 0.5 * cos(phase);
	gust *= gust;
	gust *= gust;
	float bend = (35.0
		- 56.0 * caWindSpringHarmonic(phase, 1.0)
		+ 28.0 * caWindSpringHarmonic(phase, 2.0)
		- 8.0 * caWindSpringHarmonic(phase, 3.0)
		+ caWindSpringHarmonic(phase, 4.0)) / 128.0;
	float load = strength * gust;
	float flutter = smoothstep(0.18, 0.76, load);
	return vec3(
		strength * bend,
		0.16 * load + 0.43 * flutter * sin(8.0 * phase + flutterPhase - 0.55),
		flutter * sin(8.0 * phase + flutterPhase - 1.18)
	);
}

vec3 caWindWorldGust(float seconds, float period, float intensity, vec3 worldAnchor, vec3 waveVec) {
	if (period <= 0.0 || intensity <= 0.0) return vec3(0.0);
	float rawCycles = seconds / period - dot(worldAnchor, waveVec);
	float cycles = fract(rawCycles / 3.0) * 3.0;
	float envelope = 0.84 + 0.16 * cos(2.09439510239 * cycles);
	float lagPhase = dot(worldAnchor.xz, vec2(0.37, 0.59));
	return caWindResponse(cycles * period, period, clamp(intensity, 0.0, 1.0) * envelope, lagPhase);
}
`;function s(e,t){let n=t.period??4.6,r=t.intensity??.68,i=t.amplitude??.12,a=t.swayAxis??[.86,.51],s=Math.hypot(a[0],a[1])||1,c=a[0]/s,l=a[1]/s,u=t.waveVec??[.075,0,.055],d=t.heightMin??.15,f=Math.max(d+.05,t.heightMax??2.4),p=t.useWorldHeight?`_caWindAnchor.y`:`transformed.y`,m={value:0},h={value:0},g=Object.prototype.hasOwnProperty.call(e,`onBeforeCompile`)?e.onBeforeCompile:null,_=Object.prototype.hasOwnProperty.call(e,`customProgramCacheKey`)?e.customProgramCacheKey:null;return e.onBeforeCompile=(t,a)=>{g?.call(e,t,a),t.uniforms.uWindTime=m,t.uniforms.uWindBoost=h,e.userData.windShader=t,t.vertexShader=`uniform float uWindTime;\nuniform float uWindBoost;\n${o}\n`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
				#ifdef USE_INSTANCING
					vec3 _caWindAnchor = (modelMatrix * (instanceMatrix * vec4(transformed, 1.0))).xyz;
				#else
					vec3 _caWindAnchor = (modelMatrix * vec4(transformed, 1.0)).xyz;
				#endif
				float _caWindW = smoothstep(${d.toFixed(4)}, ${f.toFixed(4)}, ${p});
				float _caWindInt = clamp(${r.toFixed(4)} + uWindBoost * 0.45, 0.0, 1.0);
				vec3 _caGust = caWindWorldGust(
					uWindTime,
					${n.toFixed(4)},
					_caWindInt,
					_caWindAnchor,
					vec3(${u[0].toFixed(4)}, ${u[1].toFixed(4)}, ${u[2].toFixed(4)})
				);
				float _caAmp = ${i.toFixed(4)} * (1.0 + uWindBoost * 0.85) * _caWindW;
				transformed.x += (${c.toFixed(5)} * _caGust.x + ${(-l).toFixed(5)} * _caGust.z * 0.22) * _caAmp;
				transformed.z += (${l.toFixed(5)} * _caGust.x + ${c.toFixed(5)} * _caGust.z * 0.22) * _caAmp;
				transformed.y -= abs(_caGust.x) * _caAmp * 0.14;`)},e.customProgramCacheKey=()=>{let n=_?_.call(e):``;return n?`${n}|${t.cacheKey}`:t.cacheKey},{update(e,t=0){m.value=e,h.value=Math.max(0,Math.min(1,t))}}}export{s as n,a as r,o as t};