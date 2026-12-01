import{At as e,B as t,Bt as n,Ct as r,D as i,Ot as a,P as o,Q as s,Qt as c,St as l,Un as u,Vt as d,W as f,Wt as p,X as m,Y as h,fr as g,ft as _,h as v,ir as y,l as b,mr as x,nr as S,pr as C,u as ee,w,zt as T}from"./three.core-Xv2swFyl.js";import{burnFor as E,t as D}from"./entry-BgqO4ytv.js";import{r as O}from"./settings-ChoovLqF.js";import{s as te}from"./sceneLook-r6gP5YlY.js";import{a as k}from"./solids-CJ08OgF8.js";import{i as A,r as j,t as M}from"./build-C46U2mpB.js";import{t as N}from"./rng-ByRlkTZl.js";import{r as P}from"./world-UUcKr8ob.js";var F=`
uniform sampler2D uFireMap;
uniform vec4 uFireGrid;
uniform vec2 uFireSize;
uniform mat4 uInvProj;
uniform mat4 uCamWorld;
uniform vec3 uCam;


uniform vec4 uSmoke;
uniform vec3 uShade;
uniform vec3 uLit;
uniform vec3 uGlow;
uniform vec2 uWind;
uniform float uTime;
uniform float uSteps;
uniform float uShimmer;

vec4 airFire( vec2 xz ) {
	vec2 c = ( xz - uFireGrid.xy ) * uFireGrid.z + 0.5;
	return texture2D( uFireMap, c / uFireSize );
}
float airHash( vec3 p ) {
	p = fract( p * vec3( 0.1031, 0.1099, 0.1312 ) );
	p += dot( p, p.yzx + 33.33 );
	return fract( ( p.x + p.y ) * p.z );
}
float airNoise( vec3 p ) {
	vec3 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	vec3 e = vec3( 1.0, 0.0, 0.0 );
	return mix(
		mix( mix( airHash( i ), airHash( i + e.xyy ), f.x ), mix( airHash( i + e.yxy ), airHash( i + e.xxy ), f.x ), f.y ),
		mix( mix( airHash( i + e.yyx ), airHash( i + e.xyx ), f.x ), mix( airHash( i + e.yxx ), airHash( i + 1.0 ), f.x ), f.y ),
		f.z );
}

void mainImage( const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor ) {
	vec4 v = uInvProj * vec4( uv * 2.0 - 1.0, 1.0, 1.0 );
	vec3 dirV = normalize( v.xyz / v.w );
	float dist;
	if ( depth >= 0.99999 ) dist = 1e5;
	else {
		float viewZ = getViewZ( depth );
		dist = viewZ / dirV.z;
	}
	vec3 dir = normalize( ( uCamWorld * vec4( dirV, 0.0 ) ).xyz );
	float reach = min( dist, uSmoke.w );
	float stepLen = reach / uSteps;
	
	
	float jitter = 0.5;
	float trans = 1.0;
	vec3 light = vec3( 0.0 );
	float shimmer = 0.0;
	vec3 drift = vec3( uWind.x, 0.0, uWind.y ) * uTime;
	for ( float i = 0.0; i < 24.0; i++ ) {
		if ( i >= uSteps ) break;
		float s = ( i + jitter ) * stepLen;
		vec3 p = uCam + dir * s;
		vec4 f = airFire( p.xz );
		float rise = p.y - uCam.y;
		
		float banks = airNoise( ( p - drift ) * vec3( 0.025, 0.08, 0.025 ) ) * 0.7 + airNoise( ( p - drift * 1.7 ) * 0.09 ) * 0.3;
		float dens = uSmoke.x * exp( -uSmoke.y * rise ) * ( 0.35 + 1.3 * banks );
		
		dens *= 0.6 + 0.8 * max( f.r, f.g );
		
		
		dens *= 1.0 - uSmoke.z * f.a * ( 1.0 - smoothstep( 15.0, 45.0, s ) );
		float a = 1.0 - exp( -dens * stepLen );
		
		
		shimmer += trans * f.g * ( 1.0 - f.a ) * exp( -max( 0.0, p.y - uCam.y + 2.0 ) * 0.12 ) * stepLen
			* smoothstep( 4.0, 15.0, s ) * ( 1.0 - smoothstep( 30.0, 80.0, s ) );
		
		vec3 c = mix( uShade, uLit, smoothstep( -30.0, 60.0, rise ) * 0.6 + 0.2 * banks );
		c += uGlow * ( f.b * 0.6 + f.g * 0.5 ) * exp( -max( 0.0, rise + 6.0 ) * 0.04 );
		light += trans * a * c;
		trans *= 1.0 - a;
		if ( trans < 0.01 ) break;
	}
	
	if ( dist > reach ) {
		float far = min( dist, 2500.0 ) - reach;
		float upward = max( dir.y, 0.0 );
		
		float tail = uSmoke.x * 0.09 * far * exp( -upward * 14.0 ) / ( 1.0 + far * upward * uSmoke.y );
		float a = 1.0 - exp( -tail );
		vec3 c = mix( uLit, uShade, smoothstep( 0.0, 0.4, upward ) ) + uGlow * 0.25 * ( 1.0 - smoothstep( 0.0, 0.15, upward ) );
		light += trans * a * c;
		trans *= 1.0 - a;
	}
	vec3 base = inputColor.rgb;
	if ( shimmer > 0.02 && uShimmer > 0.0 ) {
		
		
		vec2 w = vec2( airNoise( vec3( gl_FragCoord.xy * 0.045, uTime * 2.3 ) ), airNoise( vec3( gl_FragCoord.xy * 0.045 + 17.0, uTime * 2.9 - 3.0 ) ) ) - 0.5;
		vec2 off = w * min( shimmer, 5.0 ) * uShimmer * 0.0006 + vec2( 0.0, min( shimmer, 5.0 ) * uShimmer * 0.0001 );
		base += texture2D( inputBuffer, uv + off ).rgb - texture2D( inputBuffer, uv ).rgb;
	}
	outputColor = vec4( max( base, 0.0 ) * trans + light, inputColor.a );
}
`,I=class extends j{smoke=new x(.012,.012,.75,220);invProj=new l;camWorld=new l;cam=new C;camera;time;constructor(e,t,n,r){super(`EmberSmokeAir`,F,{blendFunction:M.NORMAL,attributes:A.DEPTH,uniforms:new Map([[`uFireMap`,new S(t.texture)],[`uFireGrid`,new S(t.grid)],[`uFireSize`,new S(t.size)],[`uInvProj`,new S(new l)],[`uCamWorld`,new S(new l)],[`uCam`,new S(new C)],[`uSmoke`,new S(new x)],[`uShade`,new S(new v)],[`uLit`,new S(new v)],[`uGlow`,new S(new v)],[`uWind`,new S(n)],[`uTime`,new S(0)],[`uSteps`,new S(12)],[`uShimmer`,new S(1)]])}),this.camera=e,this.time=r,this.uniforms.get(`uSmoke`).value=this.smoke,this.uniforms.get(`uInvProj`).value=this.invProj,this.uniforms.get(`uCamWorld`).value=this.camWorld,this.uniforms.get(`uCam`).value=this.cam}setColors(e,t,n){this.uniforms.get(`uShade`).value.copy(e),this.uniforms.get(`uLit`).value.copy(t),this.uniforms.get(`uGlow`).value.copy(n)}setShimmer(e){this.uniforms.get(`uShimmer`).value=e}setSteps(e){this.uniforms.get(`uSteps`).value=e}update(){this.invProj.copy(this.camera.projectionMatrixInverse),this.camWorld.copy(this.camera.matrixWorld),this.cam.setFromMatrixPosition(this.camera.matrixWorld),this.uniforms.get(`uTime`).value=this.time.value}},L={exposure:.85,bloom:.8,bloomAt:1,sun:1,sky:.06,fill:.6,sunShadow:.4,environment:.25,smoke:.006,smokeClear:.8,smokeSteps:12,shimmer:1,contrast:1.08,saturation:1,vignette:.25};function ne(e,t,n,r,i){let a=new v(1,.5,.24),o=new v(1,.55,.32),s=new v(.22,.13,.09),c=new v(.03,.025,.023),l=new v(.075,.06,.052),u=new v(.45,.13,.03),d={bloom:i.bloom,bloomAt:i.bloomAt,bloomRadius:.78,contrast:i.contrast,saturation:i.saturation,split:.15,vignette:i.vignette},f={smoke:null,finish:d,noAerial:!0,effects(e){let i=new I(e,t,n,r);return i.setColors(c,l,u),f.smoke=i,[i]},afterLight(t){t.toneMappingExposure=i.exposure;for(let t of e.children)if(t.isLightProbe&&(t.intensity=i.sky),t.name===`sky`){for(let e of t.children)if(e.name===`sun`&&e.isDirectionalLight&&(e.color.copy(a),e.intensity=i.sun,e.shadow.intensity=i.sunShadow),e.isHemisphereLight){let t=e;t.color.copy(o),t.groundColor.copy(s),t.intensity=i.fill}}d.bloom=i.bloom,d.bloomAt=i.bloomAt,d.contrast=i.contrast,d.saturation=i.saturation,d.vignette=i.vignette,e.environmentIntensity=i.environment,f.smoke&&(f.smoke.smoke.x=i.smoke,f.smoke.smoke.z=i.smokeClear,f.smoke.setSteps(i.smokeSteps),f.smoke.setShimmer(i.shimmer))}};return f}function re(e){let t=new Uint8Array(e.cols*e.rows*4);for(let n=0;n<t.length;n++)t[n]=Math.round(Math.min(1,Math.max(0,e.data[n]))*255);let n=new i(t,e.cols,e.rows,c,y);return n.magFilter=_,n.minFilter=_,n.generateMipmaps=!1,n.needsUpdate=!0,n}var R=`
uniform sampler2D uFireMap;
uniform vec4 uFireGrid;
uniform vec2 uFireSize;
varying vec3 vFireW;
varying float vFireH;
flat varying float vFireFace;
vec4 fireAt( vec2 xz ) {
	vec2 c = ( xz - uFireGrid.xy ) * uFireGrid.z + 0.5;
	return texture2D( uFireMap, c / uFireSize );
}
float fireHash( vec3 p ) {
	p = fract( p * vec3( 0.1031, 0.1099, 0.1312 ) );
	p += dot( p, p.yzx + 33.33 );
	return fract( ( p.x + p.y ) * p.z );
}
float fireNoise( vec3 p ) {
	vec3 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	vec3 e = vec3( 1.0, 0.0, 0.0 );
	return mix(
		mix( mix( fireHash( i ), fireHash( i + e.xyy ), f.x ), mix( fireHash( i + e.yxy ), fireHash( i + e.xxy ), f.x ), f.y ),
		mix( mix( fireHash( i + e.yyx ), fireHash( i + e.xyx ), f.x ), mix( fireHash( i + e.yxx ), fireHash( i + 1.0 ), f.x ), f.y ),
		f.z );
}
float fireLum( vec3 c ) { return dot( c, vec3( 0.3, 0.59, 0.11 ) ); }
`,z=`
varying vec3 vFireW;
varying float vFireH;


flat varying float vFireFace;
`,B=`
#include <fog_vertex>
{
	vec4 flFireP = vec4( position, 1.0 );
	vec4 flFireR = vec4( 0.0, 0.0, 0.0, 1.0 );
	#ifdef USE_BATCHING
		flFireP = batchingMatrix * flFireP;
		flFireR = batchingMatrix * flFireR;
	#endif
	#ifdef USE_INSTANCING
		flFireP = instanceMatrix * flFireP;
		flFireR = instanceMatrix * flFireR;
	#endif
	vFireW = ( modelMatrix * flFireP ).xyz;
	vec3 flRoot = ( modelMatrix * flFireR ).xyz;
	vec3 q = fract( ( flRoot * 3.17 + position * 7.31 ) * vec3( 0.1031, 0.1099, 0.1312 ) );
	q += dot( q, q.yzx + 33.33 );
	vFireFace = fract( ( q.x + q.y ) * q.z );
}
vFireH = position.y;
`,V=`
#include <color_fragment>
vec4 flFire = fireAt( vFireW.xz );
{
	vec3 c = diffuseColor.rgb;
	
	float k = clamp( fireLum( c ) / 0.11, 0.65, 1.35 );
	
	float drift = fireNoise( vFireW * 0.11 ) * 0.7 + fireNoise( vFireW * 0.37 + 3.0 ) * 0.3;
	float ashy = step( 0.52, drift * 0.8 + vFireFace * 0.2 );
	vec3 ash = mix( vec3( 0.022, 0.019, 0.017 ), vec3( 0.17, 0.163, 0.156 ), ashy ) * k;
	float ch = smoothstep( 0.15, 0.8, flFire.r );
	diffuseColor.rgb = mix( c, ash, ch * ( 1.0 - flFire.a ) );
	
	diffuseColor.rgb = mix( diffuseColor.rgb, vec3( fireLum( c ) ) * vec3( 1.05, 0.98, 0.9 ), flFire.r * flFire.a * 0.4 );
}
`,H=`
#include <emissivemap_fragment>
{
	float t = uFireGrid.w;
	
	float bed = fireNoise( vFireW * 0.23 + 11.0 );
	float lit = step( 1.0 - 0.5 * flFire.g, bed * 0.75 + vFireFace * 0.25 ) * flFire.g * ( 1.0 - flFire.a );
	float breathe = 0.55 + 0.45 * sin( t * ( 1.3 + 2.0 * vFireFace ) + vFireFace * 60.0 );
	totalEmissiveRadiance += vec3( 1.0, 0.25, 0.03 ) * lit * breathe * 1.6;
	totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.45, 0.16 ) * flFire.b * 0.55;
}
`,ie=e=>`
#include <color_fragment>
vec4 flFire = fireAt( vFireW.xz );
float flNatural = 0.0;
float flLeafy = 0.0;
{
	vec3 c = diffuseColor.rgb;
	float mx = max( c.r, max( c.g, c.b ) ), mn = min( c.r, min( c.g, c.b ) );
	float sat = ( mx - mn ) / max( mx, 1e-4 );
	flLeafy = step( c.r, c.g ) * step( c.b, c.g * 1.05 ) * step( mx, 0.8 );
	float bark = step( c.g, c.r ) * step( c.b, c.g ) * step( mx, 0.3 );
	float grey = step( sat, 0.3 ) * step( mx, 0.45 );
	flNatural = max( flLeafy, max( bark, grey ) );
	float ch = flFire.r * flNatural * ( 1.0 - ${e?`0.5`:`0.85`} * flFire.a );
	
	float k = clamp( fireLum( c ) / ${e?`0.12`:`0.05`}, 0.55, 1.6 );
	vec3 coal = vec3( 0.02, 0.017, 0.015 ) * k;
	vec3 rust = mix( vec3( 0.16, 0.05, 0.014 ), vec3( 0.24, 0.11, 0.03 ), vFireFace ) * k;
	vec3 leaf = vFireFace < smoothstep( 0.45, 0.95, flFire.r ) ? coal : rust;
	vec3 target = flLeafy > 0.5 ? leaf : bark > 0.5 ? coal * 1.4 : c * 0.3;
	diffuseColor.rgb = mix( c, target, smoothstep( 0.15, 0.5, ch ) );
	${e?`// The black's plants burnt away, facet by facet: bare ground left.
	float gone = ( flFire.r - 0.4 ) * 2.2 * ( 1.0 - 0.5 * flFire.a );
	if ( flLeafy > 0.5 && fract( vFireFace * 7.13 ) < gone ) discard;`:`// (A tree's crown is charred whole, never cut away facet by facet: a low-poly crown with
	// some of its facets gone is a spray of loose shards round the trunk.)`}
}
`,ae=`
#include <emissivemap_fragment>
{
	float t = uFireGrid.w;
	
	float glow = flFire.g * flNatural * ( 1.0 - flLeafy ) * smoothstep( 3.5, 0.3, vFireH );
	glow *= step( 0.62, vFireFace ) * ( 0.5 + 0.5 * sin( t * ( 1.7 + 2.5 * vFireFace ) + vFireFace * 40.0 ) );
	totalEmissiveRadiance += vec3( 1.0, 0.28, 0.04 ) * glow * 1.8;
	totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.45, 0.16 ) * flFire.b * ( 1.0 - smoothstep( 3.0, 22.0, vFireH ) ) * 0.5;
}
`;function oe(e,t,n){let r=e.onBeforeCompile,i=e.customProgramCacheKey;return e.onBeforeCompile=function(e,i){r.call(this,e,i),e.uniforms.uFireMap=n.uFireMap,e.uniforms.uFireGrid=n.uFireGrid,e.uniforms.uFireSize=n.uFireSize,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${z}`).replace(`#include <fog_vertex>`,B),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${R}`).replace(`#include <color_fragment>`,t===`terrain`?V:ie(t===`cover`)).replace(`#include <emissivemap_fragment>`,t===`terrain`?H:ae)},e.customProgramCacheKey=function(){return i.call(this)+`|ember-`+t},e.needsUpdate=!0,()=>{e.onBeforeCompile=r,e.customProgramCacheKey=i,e.needsUpdate=!0}}function se(t,n){let{cols:r,rows:a,originX:o,originZ:s,cell:l}=t.map,u=new Uint8Array(r*a*4),d=new Set(t.torching);for(let e of n.solids){if(!d.has(e.id))continue;let t=Math.round((e.position.x-o)/l),n=Math.round((e.position.z-s)/l);t<0||n<0||t>=r||n>=a||(u[(n*r+t)*4]=255)}let f=new i(u,r,a,c,y);return f.magFilter=e,f.minFilter=e,f.generateMipmaps=!1,f.needsUpdate=!0,f}var U=`
varying vec3 vFireW;
flat varying vec3 vFireRoot;
`,ce=`
#include <fog_vertex>
{
	vec4 flFireP = vec4( position, 1.0 );
	vec4 flFireR = vec4( 0.0, 0.0, 0.0, 1.0 );
	#ifdef USE_BATCHING
		flFireP = batchingMatrix * flFireP;
		flFireR = batchingMatrix * flFireR;
	#endif
	#ifdef USE_INSTANCING
		flFireP = instanceMatrix * flFireP;
		flFireR = instanceMatrix * flFireR;
	#endif
	vFireW = ( modelMatrix * flFireP ).xyz;
	vFireRoot = ( modelMatrix * flFireR ).xyz;
}
`,le=`
${R.replace(`varying float vFireH;`,``).replace(`flat varying float vFireFace;`,``)}
flat varying vec3 vFireRoot;
uniform sampler2D uTorchMap;
uniform vec4 uFireLook;
uniform float uTreadLum;
uniform float uTreadDetail;
float torchAt( vec2 xz ) {
	vec2 c = ( xz - uFireGrid.xy ) * uFireGrid.z + 0.5;
	return texture2D( uTorchMap, c / uFireSize ).r;
}
float fireFbm( vec3 p ) {
	return 0.5 * fireNoise( p ) + 0.27 * fireNoise( p * 2.03 + 7.1 ) + 0.15 * fireNoise( p * 4.11 - 3.3 ) + 0.08 * fireNoise( p * 8.3 + 1.7 );
}


vec3 smokeLight( vec3 albedo ) {
	return albedo * vec3( 1.0, 0.62, 0.42 ) * uFireLook.w;
}
vec3 fireHeat( float h ) {
	vec3 c = mix( vec3( 0.55, 0.04, 0.005 ), vec3( 1.0, 0.24, 0.02 ), smoothstep( 0.0, 0.45, h ) );
	return mix( c, vec3( 1.0, 0.62, 0.22 ), smoothstep( 0.5, 1.0, h ) );
}
`,ue={ground:`
{
	float t = uFireGrid.w;
	vec4 flFire = fireAt( vFireW.xz );
	// The line's colour evened out: tread that bakes darker than the line usually is is lifted to
	// it, smoothly (the bake is read filtered), the scans' grain kept.
	if ( uTreadLum > 0.0 ) {
		vec2 flBg = ( ( vRealPos.xz - uRealGrid.xy ) * uRealGrid.z + 0.5 ) / uRealSize;
		vec3 flBk = texture2D( uRealBake, flBg ).rgb;
		flBk *= flBk;
		float flLift = clamp( uTreadLum / max( fireLum( flBk ), 1e-3 ), 1.0, 2.8 );
		diffuseColor.rgb *= mix( 1.0, flLift, smoothstep( 0.4, 0.95, flFire.a ) );
	}
	// The tread's own ground, varied the whole way down and telling the forest's story: in the black
	// ash drifted into its hollows, charcoal and cracked baked earth, pale where a log burnt out,
	// soot at its edges; at the front embers on it and scorched litter at its verges; in the green
	// needles and cones, roots across it, damp in places; everywhere a worn, dusty middle, firmer
	// edges and ruts. Broken up at every scale by noise in the world (nothing tiles, nothing has a
	// straight edge), and always lighter than the ground beside it. How far in from the tread's edge
	// a point lies comes from the forest floor's own edge map.
	// (Drawn where there is tread only, each zone's details only in that zone, and on the low tier not
	// at all: a few shared noises, not one per detail.)
	float wT = smoothstep( 0.45, 0.95, flFire.a );
	if ( wT > 0.01 && uTreadDetail > 0.5 ) {
		vec2 flBg = ( ( vRealPos.xz - uRealGrid.xy ) * uRealGrid.z + 0.5 ) / uRealSize;
		float inside = uFloorTone.x > 0.0 ? max( 0.0, -( texture2D( uFloorEdge, flBg ).r * uFloorEdgeCode.y + uFloorEdgeCode.x ) ) : 1.0;
		vec3 p = vFireW;
		float big = fireFbm( p * vec3( 0.07, 0.0, 0.07 ) );
		float mid = fireFbm( p * vec3( 0.45, 0.0, 0.45 ) + 5.0 );
		float fine = fireNoise( p * 7.5 + 2.0 );
		float black = smoothstep( 0.3, 0.55, flFire.r );
		float green = 1.0 - smoothstep( 0.04, 0.22, flFire.r );
		float front = ( 1.0 - black ) * ( 1.0 - green );
		vec3 g = diffuseColor.rgb;
		float lg = fireLum( g );
		// Patches lighter and darker every few metres and every stride (stronger in the green).
		g *= ( 0.86 - 0.1 * green + ( 0.28 + 0.22 * green ) * big ) * ( 0.93 - 0.05 * green + ( 0.14 + 0.1 * green ) * mid );
		// A worn, dusty middle; firmer, darker edges; ruts a stride in from each edge, coming and going.
		float worn = smoothstep( 0.5, 1.5, inside ) * smoothstep( 0.3, 0.6, mid + 0.1 );
		g = mix( g, mix( vec3( lg ), g, 0.55 ) * 1.15, worn * 0.65 );
		float edgeBand = 1.0 - smoothstep( 0.1, 0.7, inside );
		g *= 1.0 - 0.1 * edgeBand;
		float rut = exp( -pow( ( inside - 0.85 - 0.15 * ( mid - 0.5 ) ) / 0.13, 2.0 ) ) * smoothstep( 0.45, 0.7, 1.0 - big + 0.1 );
		g *= 1.0 - 0.16 * rut * ( 1.0 - 0.7 * black );
		float a = fireNoise( p * vec3( 0.32, 0.0, 0.32 ) + 13.0 );
		if ( black > 0.01 ) {
			// The black: ash in drifts and hollows, charcoal in pieces, cracked baked earth, a burnt-out
			// log's pale ash, soot at the edges.
			float drift = smoothstep( 0.52, 0.66, 0.6 * a + 0.4 * mid + 0.18 * edgeBand );
			g = mix( g, vec3( 0.21, 0.205, 0.2 ) * ( 0.85 + 0.3 * fine ), drift * 0.8 * black );
			float charcoal = smoothstep( 0.86, 0.92, fireNoise( vec3( 0.8 * p.x - 0.6 * p.z, 0.0, 0.6 * p.x + 0.8 * p.z ) * 11.0 + vec3( 4.0, 1.7 * fine, 2.0 ) ) + 0.25 * ( a - 0.5 ) ) * smoothstep( 0.45, 0.75, mid + 0.25 * drift );
			g = mix( g, vec3( 0.02, 0.018, 0.016 ), charcoal * 0.85 * black );
			float crack = ( 1.0 - smoothstep( 0.0, 0.028, abs( fireNoise( p * vec3( 1.3, 0.0, 1.3 ) + 31.0 ) - 0.5 ) ) ) * smoothstep( 0.4, 0.6, mid );
			g *= 1.0 - 0.35 * crack * black * ( 1.0 - drift );
			float logAsh = smoothstep( 0.8, 0.88, fireNoise( p * vec3( 0.11, 0.0, 0.11 ) + 17.0 ) );
			g = mix( g, vec3( 0.34, 0.33, 0.31 ) * ( 0.9 + 0.2 * fine ), logAsh * 0.7 * black );
			g *= 1.0 - 0.25 * edgeBand * black;
		}
		if ( green > 0.01 ) {
			// The green: needles, litter spilling in from the verges in tongues, darker streaks along
			// the line, short broken roots near the edges, damp in places.
			float needles = smoothstep( 0.72, 0.84, fireNoise( p * vec3( 6.0, 0.0, 6.0 ) + vec3( 0.0, 0.0, fine ) ) ) * ( 0.4 + 0.6 * edgeBand );
			g = mix( g, vec3( 0.09, 0.055, 0.03 ), needles * 0.75 * green );
			float litter = smoothstep( 0.45, 0.75, 0.5 * a + 0.5 * mid + 0.55 * edgeBand - 0.25 );
			g = mix( g, vec3( 0.15, 0.095, 0.05 ) * ( 0.8 + 0.4 * fine ), litter * 0.75 * green );
			float streak = smoothstep( 0.5, 0.75, fireNoise( vec3( p.x * 0.12, 0.0, p.z * 0.9 ) + 61.0 ) );
			g = mix( g, g * vec3( 0.78, 0.74, 0.7 ), streak * green * 0.8 );
			float rootLine = ( 1.0 - smoothstep( 0.0, 0.03, abs( fireNoise( p * vec3( 0.35, 0.0, 0.35 ) + 41.0 ) - 0.5 ) ) )
				* smoothstep( 0.55, 0.7, fireNoise( p * vec3( 0.5, 0.0, 0.5 ) + 3.0 ) ) * ( 0.35 + 0.65 * edgeBand );
			g = mix( g, vec3( 0.13, 0.085, 0.05 ) * ( 0.8 + 0.4 * fine ), rootLine * 0.55 * green );
			float damp = smoothstep( 0.62, 0.78, 1.0 - big + 0.25 * ( a - 0.5 ) );
			g = mix( g, g * vec3( 0.58, 0.56, 0.56 ), damp * green );
		}
		if ( front > 0.01 ) {
			// The front: scorched litter at the verges, a few embers lying on the tread, breathing.
			g = mix( g, g * vec3( 0.55, 0.42, 0.32 ), edgeBand * front * smoothstep( 0.5, 0.7, mid ) * 0.7 );
			float ember = smoothstep( 0.86, 0.9, fireNoise( p * 11.0 + 7.0 ) ) * front * wT * smoothstep( 0.4, 0.7, big + 0.2 );
			totalEmissiveRadiance += vec3( 1.0, 0.3, 0.05 ) * ember * ( 0.5 + 0.5 * sin( uFireGrid.w * 2.3 + fine * 30.0 ) ) * uFireLook.x * 1.2;
		}
		diffuseColor.rgb = mix( diffuseColor.rgb, g, wT );
	}
	vec3 c = diffuseColor.rgb;
	float l = fireLum( c );
	// The scan's own grain, kept: its value relative to the ground's mean.
	float grain = pow( clamp( l / 0.13, 0.35, 1.8 ), 0.8 );
	float drift = fireFbm( vFireW * vec3( 0.22, 0.0, 0.22 ) + vec3( 0.0, 3.0, 0.0 ) );
	float fine = fireNoise( vFireW * 2.7 + 11.0 );
	float ashy = smoothstep( 0.48, 0.62, drift * 0.85 + fine * 0.15 );
	vec3 coal = vec3( 0.018, 0.016, 0.015 );
	vec3 ash = mix( vec3( 0.13, 0.125, 0.12 ), vec3( 0.26, 0.25, 0.24 ), fine );
	vec3 burnt = mix( coal, ash, ashy ) * grain;
	// Scorched litter at the edge of the burn: browner, not yet black.
	vec3 scorched = c * vec3( 0.55, 0.42, 0.33 );
	float ch = smoothstep( 0.1, 0.45, flFire.r );
	float black = smoothstep( 0.45, 0.85, flFire.r + ( drift - 0.5 ) * 0.25 );
	float off = 1.0 - flFire.a;
	vec3 g = mix( c, scorched, ch * off );
	g = mix( g, burnt, black * off );
	// The tread: a dusting of grey ash over its own colour, never char (it stays the palest thing).
	g = mix( g, mix( c, vec3( l ) * vec3( 1.08, 1.0, 0.92 ), 0.5 ) * 1.05, flFire.a * smoothstep( 0.2, 0.7, flFire.r ) * 0.55 );
	diffuseColor.rgb = g;
	roughnessFactor = mix( roughnessFactor, 0.97, black * off );
	// Coal beds where it burns: cells of heat, each breathing at its own pace.
	float cell = fireNoise( vFireW * 3.1 + vec3( 0.0, t * 0.05, 0.0 ) );
	float vein = fireNoise( vFireW * 9.7 - 4.0 );
	// Coals in patches, and a net of glowing cracks through the ash between them.
	float crack = 1.0 - smoothstep( 0.0, 0.035, abs( fireNoise( vFireW * vec3( 1.9, 0.0, 1.9 ) + 21.0 ) - 0.5 ) );
	crack *= smoothstep( 0.35, 0.6, vein );
	float bed = max( smoothstep( 0.66, 0.88, cell * 0.65 + vein * 0.35 + flFire.g * 0.2 ), crack * 0.8 ) * smoothstep( 0.08, 0.4, flFire.g ) * off;
	// (On and at the line, hot ground under ash shows as specks and cracks, not as beds.)
	bed *= mix( 1.0, 0.35 + 0.65 * smoothstep( 0.6, 0.75, vein ), smoothstep( 0.2, 0.6, flFire.a ) );
	// (Each bed its own pace, by a slow noise: a phase from the fine noise drew rings, one per
	// grid cell drew squares.)
	float id = fireNoise( vFireW * vec3( 0.45, 0.0, 0.45 ) + 3.0 );
	float breathe = 0.6 + 0.4 * sin( t * ( 0.9 + 1.4 * id ) + id * 6.283 );
	float heat = clamp( bed * breathe * ( 0.6 + 0.6 * flFire.g ), 0.0, 1.0 );
	diffuseColor.rgb *= 1.0 - 0.8 * bed;
	totalEmissiveRadiance += fireHeat( heat ) * heat * uFireLook.x * 0.9;
	// (Where a tyre went through hot ground the broken crust is drawn by tyreEmbers.ts, laid on
	// the ground: no loop over its marks in every ground pixel.)
	// The fires' light thrown about, a little, on what faces them (the point lights do the rest).
	totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.42, 0.13 ) * flFire.b * uFireLook.y * 0.18;
	// (The tread, pale dust, takes it best: the line stays the palest thing in the smoke.)
	totalEmissiveRadiance += smokeLight( diffuseColor.rgb ) * ( 1.0 + 0.6 * flFire.a ) * ( 1.0 - 0.75 * flFire.b );
}
`,bark:`
{
	float t = uFireGrid.w;
	vec4 root = fireAt( vFireRoot.xz );
	float torch = torchAt( vFireRoot.xz );
	float h = vFireW.y - vFireRoot.y;
	vec3 c = diffuseColor.rgb;
	float l = fireLum( c );
	float crevice = 1.0 - smoothstep( 0.015, 0.06, l );
	float n = fireFbm( vFireW * vec3( 1.3, 0.35, 1.3 ) );
	// Char climbs the trunk: a little where the fire has only passed by, the whole tree in the black.
	float reach = mix( 0.0, 3.5, smoothstep( 0.1, 0.5, root.r ) ) + 22.0 * smoothstep( 0.6, 0.95, root.r ) + 14.0 * torch;
	float charred = ( 1.0 - smoothstep( reach - 1.2, reach + 0.6, h + ( n - 0.5 ) * 2.0 ) ) * smoothstep( 0.08, 0.2, root.r );
	vec3 coal = mix( vec3( 0.012, 0.011, 0.01 ), vec3( 0.06, 0.055, 0.05 ), smoothstep( 0.04, 0.25, l ) );
	diffuseColor.rgb = mix( c, coal, charred );
	roughnessFactor = mix( roughnessFactor, 0.9, charred );
	// A burning trunk's crevices glow, low down (and all up a torching tree).
	float burning = max( smoothstep( 0.3, 0.7, root.g ) * ( 1.0 - smoothstep( 0.4, 2.2, h ) ), torch * 0.6 * ( 1.0 - smoothstep( 2.0, 7.0, h ) ) );
	float pulse = 0.5 + 0.5 * sin( t * ( 2.1 + 1.7 * n ) + n * 40.0 + h * 1.3 );
	float glow = burning * charred * crevice * smoothstep( 0.35, 0.75, n + pulse * 0.25 );
	totalEmissiveRadiance += fireHeat( glow * 0.7 ) * glow * uFireLook.x * 0.9;
	totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.42, 0.13 ) * root.b * uFireLook.y * 0.3 * ( 1.0 - smoothstep( 2.0, 14.0, h ) );
	totalEmissiveRadiance += smokeLight( diffuseColor.rgb ) * 0.6 * ( 1.0 - 0.75 * root.b );
}
`,needles:`
{
	float t = uFireGrid.w;
	vec4 root = fireAt( vFireRoot.xz );
	float torch = torchAt( vFireRoot.xz );
	vec3 c = diffuseColor.rgb;
	float l = fireLum( c );
	float n = fireFbm( vFireW * 0.55 + vFireRoot * 0.37 );
	// Ahead of the front the heat scorches the crown rust, from below; in the black it is gone.
	float h = vFireW.y - vFireRoot.y;
	float scorch = smoothstep( 0.15, 0.55, root.r + ( n - 0.5 ) * 0.3 - h * 0.006 );
	float burnt = smoothstep( 0.55, 0.9, root.r + ( n - 0.5 ) * 0.25 );
	// The living forest beside a fire, seen under smoke: almost no green left to the eye. Ochre and
	// brown on the side that faces the fire, near-black inside the crown and in its shadow, a dull
	// olive at most on top where the smoke sky lights it; needles browning from the fire's side,
	// whole crowns already brown nearer the front. Its form from its light: the outer needles lit,
	// the inner dark, the top lit from above. (The fire stands behind the front and on the high
	// ground left of the firebreak: toward -x and -z.)
	{
		float tree = fireHash( floor( vFireRoot * 0.7 ) + 7.0 );
		float k = clamp( l / 0.07, 0.5, 1.4 );
		vec3 nW = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
		float toFire = clamp( dot( nW, normalize( vec3( -0.7, 0.15, -0.7 ) ) ) * 0.5 + 0.5, 0.0, 1.0 );
		float r = length( vFireW.xz - vFireRoot.xz );
		float outer = smoothstep( 0.4, 2.6, r + 0.8 * ( n - 0.5 ) );
		float top = smoothstep( 2.0, 14.0, h ) * smoothstep( 0.2, 0.8, nW.y + 0.3 );
		vec3 olive = vec3( 0.075, 0.072, 0.038 ) * k;
		vec3 ochre = vec3( 0.19, 0.105, 0.04 ) * k;
		vec3 dark = vec3( 0.022, 0.019, 0.014 ) * k;
		float near = smoothstep( 0.0, 0.25, root.b ) + smoothstep( 0.02, 0.2, root.r );
		float browned = smoothstep( 0.6, 0.95, toFire + 0.2 * near + 0.3 * ( n - 0.5 ) ) * 0.8 + smoothstep( 0.88 - 0.4 * near, 1.0, tree );
		vec3 col = mix( olive, ochre, clamp( browned, 0.0, 1.0 ) );
		col = mix( dark, col, 0.12 + 0.88 * outer * outer );
		col *= 0.75 + 0.35 * top;
		c = col;
		diffuseColor.rgb = c;
		// Lit by the fire on its fire side, by the smoke sky on its top.
		totalEmissiveRadiance += c * vec3( 1.0, 0.5, 0.2 ) * ( 0.2 + root.b ) * toFire * outer * 0.5 * uFireLook.y;
		totalEmissiveRadiance += c * vec3( 1.0, 0.66, 0.45 ) * uFireLook.w * 0.45 * top;
	}
	vec3 rust = mix( vec3( 0.16, 0.075, 0.035 ), vec3( 0.29, 0.16, 0.07 ), n ) * clamp( l / 0.08, 0.4, 1.5 );
	// Charred foliage: black-brown, a little lighter where it caught the heat less.
	vec3 coal = mix( vec3( 0.014, 0.012, 0.01 ), vec3( 0.05, 0.035, 0.024 ), n ) * clamp( l / 0.08, 0.5, 1.5 );
	diffuseColor.rgb = mix( mix( c, rust, scorch ), coal, max( burnt, torch * 0.7 ) );
	// Burnt off in sprays: a slow noise over the crown, so bare branches are left, not confetti.
	float gone = burnt * uFireLook.z;
	if ( n < gone * 0.9 ) discard;
	// Inside a torching crown, the needles glow.
	float pulse = 0.6 + 0.4 * sin( t * 6.0 + n * 50.0 );
	// (Flecks, not the whole crown: a fine noise picks the needles that glow.)
	float fleck = smoothstep( 0.62, 0.8, fireNoise( vFireW * 3.3 + t * vec3( 0.0, 0.8, 0.0 ) ) );
	totalEmissiveRadiance += fireHeat( 0.4 + 0.4 * n ) * torch * pulse * fleck * uFireLook.x * 0.6;
	totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.42, 0.13 ) * root.b * uFireLook.y * 0.25;
	totalEmissiveRadiance += smokeLight( diffuseColor.rgb ) * 0.6 * ( 1.0 - 0.75 * root.b );
}
`,rock:`
{
	vec4 flFire = fireAt( vFireW.xz );
	vec3 c = diffuseColor.rgb;
	float n = fireFbm( vFireW * 0.9 );
	float up = clamp( normalize( vNormal ).y, 0.0, 1.0 );
	// (Stones at the tread keep their own colour, and take pale ash on top: they mark the line's
	// edges, as the stone bands either side of a garden's lane do.)
	float soot = smoothstep( 0.2, 0.8, flFire.r ) * smoothstep( 0.2, 0.75, n + 0.35 ) * ( 1.0 - flFire.a );
	diffuseColor.rgb = mix( c, c * 0.12, soot );
	float ashTop = smoothstep( 0.6, 0.9, up ) * smoothstep( 0.2, 0.6, flFire.r );
	diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.24, 0.23, 0.22 ) * ( 0.75 + 0.5 * n ), ashTop * mix( 0.6 * soot, 0.55, flFire.a ) );
	totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.42, 0.13 ) * flFire.b * uFireLook.y * 0.35;
	totalEmissiveRadiance += smokeLight( diffuseColor.rgb ) * 0.8 * ( 1.0 - 0.75 * flFire.b );
}
`};function de(e,t,n,r){let i=e.onBeforeCompile,a=e.customProgramCacheKey;return e.onBeforeCompile=function(e,a){i.call(this,e,a),r?.(e.uniforms),Object.assign(e.uniforms,n),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${U}`).replace(`#include <fog_vertex>`,ce),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${le}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>\n${ue[t]}`)},e.customProgramCacheKey=function(){return a.call(this)+`|ember-forest-`+t},e.needsUpdate=!0,()=>{e.onBeforeCompile=i,e.customProgramCacheKey=a,e.needsUpdate=!0}}function fe(){return{uTime:{value:0},uWind:{value:new g(1.3,-.7)},uFogRange:{value:new g(60,400)},uFogColor:{value:new C(.3,.2,.15)}}}var W=`
float fxHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float fxNoise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( fxHash( i ), fxHash( i + vec2( 1.0, 0.0 ) ), f.x ),
		mix( fxHash( i + vec2( 0.0, 1.0 ) ), fxHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float fxFbm( vec2 p ) {
	return 0.55 * fxNoise( p ) + 0.3 * fxNoise( p * 2.07 + 13.1 ) + 0.15 * fxNoise( p * 4.13 - 7.7 );
}
`;function G(){return{position:new b(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3),uv:new b(new Float32Array([0,0,1,0,1,1,0,1]),2),index:[0,1,2,0,2,3]}}var K=`
attribute vec4 iA;
attribute vec4 iB;
uniform float uTime;
uniform vec2 uWind;
uniform vec2 uFogRange;
varying vec2 vUv;
varying float vSeed;
varying float vHeat;
varying float vFog;
void main() {
	vUv = uv;
	vSeed = iA.w;
	vHeat = iB.z;
	vec3 base = iA.xyz;
	vec3 toCam = cameraPosition - base;
	vec3 facing = normalize( vec3( toCam.x, 0.0, toCam.z ) + vec3( 1e-4, 0.0, 0.0 ) );
	vec3 side = vec3( facing.z, 0.0, -facing.x );
	float t = uTime;
	float pulse = 1.0 + 0.16 * sin( t * ( 5.0 + 3.0 * vSeed ) + vSeed * 90.0 ) + 0.08 * sin( t * 11.3 + vSeed * 17.0 );
	float h = iB.y * pulse;
	
	float lick = sin( t * ( 1.9 + vSeed ) + vSeed * 40.0 ) * 0.14 + sin( t * 4.3 + vSeed * 13.0 ) * 0.07;
	vec3 lean = vec3( uWind.x, 0.0, uWind.y ) * 0.12 * h;
	float u = uv.y * uv.y;
	vec3 p = base + side * ( ( uv.x - 0.5 ) * iB.x + lick * u * iB.x ) + vec3( 0.0, uv.y * h, 0.0 ) + lean * u;
	
	p += facing * 0.25 * iB.x;
	vec4 mv = viewMatrix * vec4( p, 1.0 );
	vFog = smoothstep( uFogRange.x, uFogRange.y, -mv.z );
	gl_Position = projectionMatrix * mv;
}
`,pe=`
uniform float uTime;
uniform float uGain;
varying vec2 vUv;
varying float vSeed;
varying float vHeat;
varying float vFog;
${W}
void main() {
	vec2 p = vec2( vUv.x * 2.0 - 1.0, vUv.y );
	float t = uTime * ( 1.1 + 0.6 * vSeed );
	float n = fxFbm( vec2( p.x * 1.8 + vSeed * 17.0, p.y * 2.3 - t * 2.4 ) );
	float n2 = fxFbm( vec2( p.x * 3.6 - vSeed * 9.0, p.y * 4.6 - t * 3.9 ) );
	float y = p.y;
	float x = p.x + ( n2 - 0.5 ) * 0.65 * y;
	
	float r = pow( max( 0.0, 1.0 - y ), 1.15 ) * ( 0.62 + 0.38 * smoothstep( 0.0, 0.18, y ) );
	float body = 1.0 - smoothstep( r * 0.5, r + 0.02, abs( x ) );
	body *= smoothstep( 0.0, 0.06, y );
	body *= smoothstep( 0.0, 0.35, ( 1.0 - y ) - ( n - 0.45 ) * 0.9 );
	float core = ( 1.0 - smoothstep( 0.0, r * 0.55, abs( x ) ) ) * ( 1.0 - smoothstep( 0.05, 0.6, y + ( n - 0.5 ) * 0.4 ) );
	float temp = clamp( body * ( 0.55 - 0.35 * y ) + core * 0.7 + ( n2 - 0.5 ) * 0.15, 0.0, 1.0 );
	vec3 col = mix( vec3( 0.75, 0.09, 0.01 ), vec3( 1.0, 0.38, 0.04 ), smoothstep( 0.05, 0.35, temp ) );
	col = mix( col, vec3( 1.0, 0.72, 0.22 ), smoothstep( 0.35, 0.65, temp ) );
	col = mix( col, vec3( 1.0, 0.93, 0.75 ), smoothstep( 0.7, 0.95, temp ) );
	float a = body * ( 0.55 + 0.45 * vHeat );
	if ( a < 0.004 ) discard;
	
	gl_FragColor = vec4( col * a * 2.2 * uGain * ( 1.0 - 0.65 * vFog ), 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}
`;function me(e,t){let n={value:1},i=new m,a=G();i.setAttribute(`position`,a.position),i.setAttribute(`uv`,a.uv),i.setIndex(a.index);let o=new Float32Array(e.length*4),s=new Float32Array(e.length*4);e.forEach((e,t)=>{o.set([e.x,e.y,e.z,e.seed],t*4),s.set([e.width,e.height,e.heat,0],t*4)}),i.setAttribute(`iA`,new h(o,4)),i.setAttribute(`iB`,new h(s,4)),i.instanceCount=e.length;let c=new u({name:`ember-flames`,uniforms:{uTime:t.uTime,uWind:t.uWind,uFogRange:t.uFogRange,uGain:n},vertexShader:K,fragmentShader:pe,transparent:!0,depthWrite:!1,blending:2,side:2}),l=new r(i,c);return l.name=`ember-flames`,l.frustumCulled=!1,l.renderOrder=2,{mesh:l,gain:n,dispose(){i.dispose(),c.dispose()}}}var he=`
attribute vec4 iA;
attribute vec4 iB;
attribute float iPhase;
uniform float uTime;
uniform vec2 uWind;
uniform vec2 uFogRange;
uniform float uDensity;
varying vec2 vUv;
varying float vAge;
varying float vAlpha;
varying float vFog;
varying float vSeed;
varying float vLow;
void main() {
	vUv = uv;
	vSeed = iA.w;
	float life = 11.0 + 8.0 * fract( iA.w * 7.31 );
	float age = fract( uTime / life + iPhase + iA.w );
	vAge = age;
	float tl = age * life;
	vec3 c = iA.xyz;
	
	c.y += iB.w * tl * ( 1.0 - 0.3 * age );
	c.xz += uWind * tl * ( 0.5 + age );
	c.x += sin( tl * 0.37 + iA.w * 40.0 ) * 1.5 * age;
	c.z += cos( tl * 0.29 + iA.w * 23.0 ) * 1.5 * age;
	float size = mix( iB.x, iB.y, sqrt( age ) );
	
	
	c.y += size * 0.4;

	vec3 right = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] );
	vec3 up = vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] );
	float spin = iA.w * 6.283 + age * ( iA.w - 0.5 ) * 2.0;
	vec2 o = uv - 0.5;
	o = vec2( o.x * cos( spin ) - o.y * sin( spin ), o.x * sin( spin ) + o.y * cos( spin ) );
	vec3 p = c + ( right * o.x + up * o.y ) * size;
	
	vLow = ( p.y - iA.y ) / max( 0.5, size );
	vec4 mv = viewMatrix * vec4( p, 1.0 );
	float dist = -mv.z;
	vAlpha = iB.z * uDensity * smoothstep( 0.0, 0.1, age ) * pow( 1.0 - age, 1.4 );
	
	vAlpha *= smoothstep( size * 0.35 + 2.0, size * 0.9 + 8.0, dist );
	vFog = smoothstep( uFogRange.x, uFogRange.y, dist );
	gl_Position = projectionMatrix * mv;
}
`,ge=`
uniform float uTime;
uniform vec3 uFogColor;
varying vec2 vUv;
varying float vAge;
varying float vAlpha;
varying float vFog;
varying float vSeed;
varying float vLow;
${W}
void main() {
	vec2 o = vUv - 0.5;
	float d = length( o ) * 2.0;
	float n = fxFbm( vUv * 3.1 + vSeed * 31.0 + vAge * 1.7 );
	
	
	float mask = ( 1.0 - smoothstep( 0.25, 1.0, d + ( n - 0.5 ) * 0.7 ) ) * ( 1.0 - smoothstep( 0.55, 0.98, d ) );
	float a = min( 1.0, mask * vAlpha * ( 0.8 + 0.6 * n ) * 1.5 );
	
	a *= smoothstep( 0.0, 0.35, vLow );
	if ( a < 0.004 ) discard;
	
	vec3 col = mix( vec3( 0.06, 0.05, 0.045 ), vec3( 0.36, 0.33, 0.31 ), smoothstep( 0.05, 0.85, vAge ) );
	col += vec3( 0.5, 0.16, 0.03 ) * ( 1.0 - smoothstep( 0.0, 0.3, vAge ) ) * ( 1.0 - d );
	col *= 0.8 + 0.35 * smoothstep( -0.2, 0.4, o.y );
	col = mix( col, uFogColor, vFog * 0.85 );
	gl_FragColor = vec4( col, a );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}
`;function _e(e,t){let n={value:1},i=[...e].sort((e,t)=>Number(!!t.plume)-Number(!!e.plume)||t.density*t.size1-e.density*e.size1).slice(0,170),a=e=>e.plume?10:3,o=0;for(let e of i)o+=a(e);let s=new m,c=G();s.setAttribute(`position`,c.position),s.setAttribute(`uv`,c.uv),s.setIndex(c.index);let l=new Float32Array(o*4),d=new Float32Array(o*4),f=new Float32Array(o),p=0;for(let e of i)for(let t=0,n=a(e);t<n;t++,p++)l.set([e.x,e.y,e.z,e.seed],p*4),d.set([e.size0,e.size1,e.density,e.rise],p*4),f[p]=t/n;s.setAttribute(`iA`,new h(l,4)),s.setAttribute(`iB`,new h(d,4)),s.setAttribute(`iPhase`,new h(f,1)),s.instanceCount=o;let g=new u({name:`ember-smoke`,uniforms:{uTime:t.uTime,uWind:t.uWind,uFogRange:t.uFogRange,uFogColor:t.uFogColor,uDensity:n},vertexShader:he,fragmentShader:ge,transparent:!0,depthWrite:!1,blending:1,side:2}),_=new r(s,g);return _.name=`ember-smoke`,_.frustumCulled=!1,_.renderOrder=3,{mesh:_,count:o,density:n,setCount(e){s.instanceCount=Math.min(o,Math.max(0,Math.round(e)))},dispose(){s.dispose(),g.dispose()}}}var ve=`
${R}
attribute float aSeed;
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uCenter;
uniform vec3 uBox;
uniform float uPixel;
varying float vBright;
void main() {
	float s = aSeed;
	vec3 drift = vec3( uWind.x * ( 1.2 + s ), 1.6 + 2.4 * fract( s * 13.7 ), uWind.y * ( 1.2 + s ) );
	vec3 w = position * uBox + drift * uTime;
	w.x += sin( uTime * ( 0.8 + s ) + s * 50.0 ) * 1.2;
	w.z += cos( uTime * ( 0.7 + s ) + s * 31.0 ) * 1.2;
	vec3 rel = mod( w - uCenter + uBox * 0.5, uBox ) - uBox * 0.5;
	vec3 p = uCenter + rel;
	vec4 fm = fireAt( p.xz );
	float edge = ( 1.0 - smoothstep( 0.38, 0.5, abs( rel.x ) / uBox.x ) ) * ( 1.0 - smoothstep( 0.38, 0.5, abs( rel.z ) / uBox.z ) )
		* ( 1.0 - smoothstep( 0.3, 0.5, abs( rel.y ) / uBox.y ) );
	float flick = 0.55 + 0.45 * sin( uTime * ( 9.0 + 7.0 * s ) + s * 100.0 );
	vBright = clamp( fm.b * 1.4 + fm.g * 0.8, 0.0, 1.0 ) * edge * flick;
	vec4 mv = viewMatrix * vec4( p, 1.0 );
	gl_Position = projectionMatrix * mv;
	gl_PointSize = vBright < 0.02 ? 0.0 : ( 0.05 + 0.07 * fract( s * 5.3 ) ) * uPixel / max( 0.5, -mv.z );
	gl_PointSize = min( gl_PointSize, 9.0 );
}
`,q=`
varying float vBright;
void main() {
	float d = length( gl_PointCoord - 0.5 ) * 2.0;
	float a = ( 1.0 - smoothstep( 0.2, 1.0, d ) ) * vBright;
	if ( a < 0.01 ) discard;
	vec3 col = mix( vec3( 1.0, 0.3, 0.04 ), vec3( 1.0, 0.8, 0.4 ), 1.0 - d );
	gl_FragColor = vec4( col * a * 2.5, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}
`;function ye(e,t,n,r){let i=N(t),a=new Float32Array(e*3),o=new Float32Array(e);for(let t=0;t<e;t++)a[t*3]=i.float(),a[t*3+1]=i.float(),a[t*3+2]=i.float(),o[t]=i.float();let s=new ee;s.setAttribute(`position`,new b(a,3)),s.setAttribute(`aSeed`,new b(o,1));let c=new C,l={value:600},f=new u({name:`ember-sparks`,uniforms:{uTime:n.uTime,uWind:n.uWind,uCenter:{value:c},uBox:{value:new C(70,30,70)},uPixel:l,uFireMap:{value:r.texture},uFireGrid:{value:r.grid},uFireSize:{value:r.size}},vertexShader:ve,fragmentShader:q,transparent:!0,depthWrite:!1,blending:2}),p=new d(s,f);return p.name=`ember-sparks`,p.frustumCulled=!1,p.renderOrder=2,{points:p,center:c,pixel:l,dispose(){s.dispose(),f.dispose()}}}var be=`
attribute vec4 iA; 
attribute vec4 iB; 
uniform float uTime;
uniform vec2 uWind;
uniform vec2 uFogRange;
varying vec2 vUv;
varying float vSeed;
varying float vHeat;
varying float vFog;
varying float vSheet;
varying float vDeck;
void main() {
	vUv = uv;
	vSeed = iA.w + iB.w * 0.37;
	vHeat = iB.z > 1.5 ? iB.z - 2.0 : iB.z;
	vDeck = iB.z > 1.5 ? 1.0 : 0.0;
	vSheet = iB.w;
	vec3 base = iA.xyz;
	vec3 toCam = cameraPosition - base;
	float dist = length( toCam );
	vec3 facing = normalize( vec3( toCam.x, 0.0, toCam.z ) + vec3( 1e-4, 0.0, 0.0 ) );
	
	
	float steepNow = smoothstep( 0.12, 0.4, normalize( toCam ).y );
	float turn = ( ( iB.w - 1.0 ) * 0.75 + ( fract( iA.w * 13.1 ) - 0.5 ) * 0.4 ) * ( 1.0 - steepNow );
	vec3 f = vec3( facing.x * cos( turn ) - facing.z * sin( turn ), 0.0, facing.x * sin( turn ) + facing.z * cos( turn ) );
	vec3 side = vec3( f.z, 0.0, -f.x );
	float t = uTime;
	float pulse = 1.0 + 0.12 * sin( t * ( 4.0 + 3.0 * vSeed ) + vSeed * 90.0 ) + 0.07 * sin( t * 10.3 + vSeed * 17.0 );
	float w = iB.x * ( 1.0 - 0.18 * abs( iB.w - 1.0 ) );
	float h = iB.y * pulse * ( 1.0 - 0.12 * abs( iB.w - 1.0 ) );
	vec3 lean = vec3( uWind.x, 0.0, uWind.y ) * 0.1 * h;
	float u = uv.y * uv.y;
	
	
	vec3 toEye = normalize( toCam );
	float steep = smoothstep( 0.35, 0.9, toEye.y );
	vec3 rise = normalize( mix( vec3( 0.0, 1.0, 0.0 ), normalize( vec3( 0.0, 1.0, 0.0 ) - toEye * toEye.y ) * 0.6 + toEye * 0.4, steep * 0.3 ) );
	vec3 p = base + side * ( uv.x - 0.5 ) * w + rise * uv.y * h + lean * u;
	
	
	p += facing * ( ( iB.w - 1.0 ) * 0.22 * w + 0.2 * w );
	vec4 mv = viewMatrix * vec4( p, 1.0 );
	vFog = smoothstep( uFogRange.x, uFogRange.y, -mv.z );
	gl_Position = projectionMatrix * mv;
}
`,xe=`
uniform float uTime;
uniform float uGain;
varying vec2 vUv;
varying float vSeed;
varying float vHeat;
varying float vFog;
varying float vSheet;
varying float vDeck;
float fHash( vec3 p ) {
	p = fract( p * vec3( 0.1031, 0.1099, 0.1312 ) );
	p += dot( p, p.yzx + 33.33 );
	return fract( ( p.x + p.y ) * p.z );
}
float fNoise( vec3 p ) {
	vec3 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	vec3 e = vec3( 1.0, 0.0, 0.0 );
	return mix(
		mix( mix( fHash( i ), fHash( i + e.xyy ), f.x ), mix( fHash( i + e.yxy ), fHash( i + e.xxy ), f.x ), f.y ),
		mix( mix( fHash( i + e.yyx ), fHash( i + e.xyx ), f.x ), mix( fHash( i + e.yxx ), fHash( i + 1.0 ), f.x ), f.y ),
		f.z );
}
float fFbm( vec3 p ) {
	return 0.5 * fNoise( p ) + 0.27 * fNoise( p * 2.1 + 5.3 ) + 0.15 * fNoise( p * 4.3 - 2.7 ) + 0.08 * fNoise( p * 8.7 + 9.1 );
}

vec3 heatColor( float h ) {
	vec3 c = mix( vec3( 0.5, 0.03, 0.0 ), vec3( 1.0, 0.22, 0.01 ), smoothstep( 0.0, 0.3, h ) );
	c = mix( c, vec3( 1.0, 0.55, 0.1 ), smoothstep( 0.3, 0.6, h ) );
	return mix( c, vec3( 1.0, 0.88, 0.62 ), smoothstep( 0.65, 1.0, h ) );
}
void main() {
	float x = vUv.x * 2.0 - 1.0;
	float y = vUv.y;
	float t = uTime * ( 0.9 + 0.4 * fract( vSeed * 7.7 ) );
	vec3 s = vec3( vSeed * 31.0, vSeed * 17.0, 0.0 );
	
	vec3 q = vec3( x * 1.6, y * 2.2 - t * 1.9, t * 0.6 ) + s;
	float warp = fFbm( q * 0.8 + vec3( 0.0, 0.0, t * 0.3 ) );
	float n = fFbm( q + vec3( ( warp - 0.5 ) * 1.6, ( warp - 0.5 ) * 0.8, 0.0 ) );
	float n2 = fFbm( q * 2.3 + 11.0 );
	
	float xs = x + ( warp - 0.5 ) * 0.9 * y;
	float r = pow( max( 0.0, 1.0 - y ), 0.75 ) * ( 0.6 + 0.4 * smoothstep( 0.0, 0.25, y ) );
	float shape = r - abs( xs ) * ( 0.9 + 0.3 * n2 );
	
	float body = shape + ( n - 0.5 ) * ( 0.3 + 1.0 * y ) - 0.1;
	float a = smoothstep( 0.0, 0.14, body );
	
	float n3 = fFbm( vec3( x * 3.1, y * 4.4 - t * 3.3, t * 0.9 ) + s * 1.7 );
	a *= mix( 1.0, smoothstep( 0.3, 0.5, n3 ), smoothstep( 0.2, 0.75, y ) );
	
	a *= smoothstep( 0.0, 0.07, y ) * ( 1.0 - smoothstep( 0.85, 1.0, abs( x ) ) ) * ( 1.0 - smoothstep( 0.9, 1.0, y ) );
	if ( a < 0.003 ) discard;
	
	
	float core = smoothstep( 0.18, 0.55, body ) * ( 1.0 - smoothstep( 0.1, 0.6, y ) );
	float heat = clamp( body * 1.15 * ( 1.0 - 0.5 * y ) + core * 0.45 + ( n2 - 0.5 ) * 0.2 + 0.1 * vHeat, 0.0, 1.0 );
	vec3 col = heatColor( heat );
	
	float lum = mix( 0.25, 4.2, heat * heat ) * ( 0.6 + 0.5 * vHeat );
	
	float sheet = ( vSheet == 1.0 ? 1.0 : 0.6 ) * ( vDeck > 0.5 ? 0.3 : 1.0 );
	gl_FragColor = vec4( col * lum * a * sheet * uGain * ( 1.0 - 0.7 * vFog ), 1.0 );
}
`;function Se(e,t,n=3){let i={value:1},a=new m;a.setAttribute(`position`,new b(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3)),a.setAttribute(`uv`,new b(new Float32Array([0,0,1,0,1,1,0,1]),2)),a.setIndex([0,1,2,0,2,3]);let o=e.length*n,s=new Float32Array(o*4),c=new Float32Array(o*4),l=[];for(let e=0;e<n;e++)l.push(n===1?1:e*2/(n-1));l.sort((e,t)=>Math.abs(e-1)-Math.abs(t-1));let d=0;for(let t of l)for(let n of e){let e=d++;s.set([n.x,n.y,n.z,n.seed],e*4);let r=n.crown?2.1:n.deck?1.9:1.15,i=n.crown?1.45:n.deck?2.4:1.1;c.set([n.width*r,n.height*i,n.deck?2+n.heat:n.heat,t],e*4)}a.setAttribute(`iA`,new h(s,4)),a.setAttribute(`iB`,new h(c,4)),a.instanceCount=o;let f=new u({name:`ember-flames-hd`,uniforms:{uTime:t.uTime,uWind:t.uWind,uFogRange:t.uFogRange,uGain:i},vertexShader:be,fragmentShader:xe,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),p=new r(a,f);return p.name=`ember-flames`,p.frustumCulled=!1,p.renderOrder=2,{mesh:p,gain:i,count:o,setSheets(t){a.instanceCount=e.length*Math.min(n,Math.max(1,Math.round(t)))},dispose(){a.dispose(),f.dispose()}}}var Ce=`
attribute float aSeed;
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uCenter;
uniform vec3 uBox;
uniform float uPixel;
uniform float uAmount;
varying float vAlpha;
varying float vShade;
void main() {
	float s = aSeed;
	
	vec3 drift = vec3( uWind.x * ( 0.8 + s ), -0.35 - 0.5 * fract( s * 7.3 ), uWind.y * ( 0.8 + s ) );
	vec3 w = position * uBox + drift * uTime;
	w.x += sin( uTime * ( 0.6 + s ) + s * 40.0 ) * 0.9;
	w.z += cos( uTime * ( 0.5 + s ) + s * 23.0 ) * 0.9;
	vec3 rel = mod( w - uCenter + uBox * 0.5, uBox ) - uBox * 0.5;
	vec3 p = uCenter + rel;
	float edge = ( 1.0 - smoothstep( 0.38, 0.5, abs( rel.x ) / uBox.x ) ) * ( 1.0 - smoothstep( 0.38, 0.5, abs( rel.z ) / uBox.z ) )
		* ( 1.0 - smoothstep( 0.3, 0.5, abs( rel.y ) / uBox.y ) );
	vec4 mv = viewMatrix * vec4( p, 1.0 );
	float d = -mv.z;
	
	vAlpha = edge * step( fract( s * 31.7 ), uAmount ) * smoothstep( 1.5, 4.0, d ) * ( 1.0 - smoothstep( 40.0, 70.0, d ) );
	vShade = 0.6 + 0.4 * fract( s * 3.1 );
	gl_Position = projectionMatrix * mv;
	gl_PointSize = vAlpha < 0.01 ? 0.0 : clamp( ( 0.035 + 0.04 * fract( s * 5.7 ) ) * uPixel / max( 0.5, d ), 1.0, 9.0 );
}
`,we=`
varying float vAlpha;
varying float vShade;
void main() {
	vec2 q = gl_PointCoord - 0.5;
	float r = length( q * vec2( 1.0, 1.6 ) ) * 2.0;
	float a = ( 1.0 - smoothstep( 0.5, 1.0, r ) ) * vAlpha * 0.7;
	if ( a < 0.01 ) discard;
	gl_FragColor = vec4( vec3( 0.23, 0.215, 0.2 ) * vShade, a );
}
`;function Te(e,t,n){let r=N(t^165),i=new Float32Array(e*3),a=new Float32Array(e);for(let t=0;t<e;t++)i[t*3]=r.float(),i[t*3+1]=r.float(),i[t*3+2]=r.float(),a[t]=r.float();let o=new ee;o.setAttribute(`position`,new b(i,3)),o.setAttribute(`aSeed`,new b(a,1));let s=new C,c={value:600},l={value:1},f=new u({name:`ember-ash`,uniforms:{uTime:n.uTime,uWind:n.uWind,uCenter:{value:s},uBox:{value:new C(60,24,60)},uPixel:c,uAmount:l},vertexShader:Ce,fragmentShader:we,transparent:!0,depthWrite:!1,blending:1,toneMapped:!1}),p=new d(o,f);return p.name=`ember-ash`,p.frustumCulled=!1,p.renderOrder=3,{points:p,center:s,pixel:c,amount:l,dispose(){o.dispose(),f.dispose()}}}function Ee(e,t,n,r){let i=N(r^268),o=Math.max(0,Math.round(t.length*2.2)),c=new w(1,.85,1,7,1);c.rotateZ(Math.PI/2);let u=new a({color:789001,roughness:.92,metalness:0});u.name=`ember-deck-logs`,u.onBeforeCompile=e=>{e.uniforms.uDeckTime=n,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vDeckP;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vDeckP = position * 3.0 + instanceMatrix[3].xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uDeckTime;
varying vec3 vDeckP;
float dkHash( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1099, 0.1312 ) ); p += dot( p, p.yzx + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float dkNoise( vec3 p ) {
	vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); vec3 e = vec3( 1.0, 0.0, 0.0 );
	return mix( mix( mix( dkHash( i ), dkHash( i + e.xyy ), f.x ), mix( dkHash( i + e.yxy ), dkHash( i + e.xxy ), f.x ), f.y ),
		mix( mix( dkHash( i + e.yyx ), dkHash( i + e.xyx ), f.x ), mix( dkHash( i + e.yxx ), dkHash( i + 1.0 ), f.x ), f.y ), f.z );
}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
{
	
	float n = dkNoise( vDeckP * 2.6 );
	float crack = 1.0 - smoothstep( 0.0, 0.06, abs( n - 0.5 ) );
	float hot = dkNoise( vDeckP * 0.7 + uDeckTime * 0.15 );
	float glow = crack * smoothstep( 0.3, 0.7, hot ) * ( 0.6 + 0.4 * sin( uDeckTime * 2.0 + hot * 20.0 ) );
	totalEmissiveRadiance += mix( vec3( 1.0, 0.2, 0.02 ), vec3( 1.0, 0.55, 0.15 ), hot ) * glow * 3.0;
}`)},u.customProgramCacheKey=()=>`ember-deck-logs`;let d=new s(c,u,Math.max(1,o));d.name=`ember-deck-logs`,d.count=o;let f=new l,m=new p,h=new C,g=new C,_=new C(0,1,0);for(let n=0;n<o;n++){let r=t[Math.min(t.length-1,Math.floor(i.float()*t.length))],a=-Math.sin(r.heading),o=Math.cos(r.heading),s=i.range(-2.1,2.1),c=r.x+a*s+i.range(-.4,.4),l=r.z+o*s+i.range(-.4,.4),u=i.float()<.45,p=u?i.range(.04,.07):i.range(.1,.18),v=u?i.range(.8,1.6):i.range(1.4,2.6);m.setFromAxisAngle(_,-(r.heading+Math.PI/2+i.range(-.7,.7))),h.set(v,p,p),g.set(c,P(e.terrain,c,l)+p*.7,l),f.compose(g,m,h),d.setMatrixAt(n,f)}return d.instanceMatrix.needsUpdate=!0,d.castShadow=!1,d.receiveShadow=!0,{mesh:d,dispose(){c.dispose(),u.dispose()}}}var De=`
${R}
attribute vec4 iSeed; 
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uCenter;
uniform vec3 uBox;
uniform vec3 uCamVel;
uniform vec2 uView; 
uniform float uShutter;
uniform float uGain;
varying float vBright;
varying float vHot;
varying vec2 vUv;
vec3 sparkAt( float t, float s ) {
	vec3 drift = vec3( uWind.x * ( 1.2 + s ), 1.6 + 2.4 * fract( s * 13.7 ), uWind.y * ( 1.2 + s ) );
	vec3 w = iSeed.xyz * uBox + drift * t;
	w.x += sin( t * ( 0.8 + s ) + s * 50.0 ) * 1.2;
	w.z += cos( t * ( 0.7 + s ) + s * 31.0 ) * 1.2;
	w.y += sin( t * ( 2.3 + 2.0 * s ) + s * 70.0 ) * 0.35;
	return w;
}
void main() {
	float s = iSeed.w;
	vec3 w = sparkAt( uTime, s );
	vec3 rel = mod( w - uCenter + uBox * 0.5, uBox ) - uBox * 0.5;
	vec3 p = uCenter + rel;
	
	vec3 vel = ( w - sparkAt( uTime - 0.05, s ) ) / 0.05;
	vec3 q = p - ( vel - uCamVel ) * uShutter;
	vec4 fm = fireAt( p.xz );
	float edge = ( 1.0 - smoothstep( 0.38, 0.5, abs( rel.x ) / uBox.x ) ) * ( 1.0 - smoothstep( 0.38, 0.5, abs( rel.z ) / uBox.z ) )
		* ( 1.0 - smoothstep( 0.3, 0.5, abs( rel.y ) / uBox.y ) );
	float flick = 0.55 + 0.45 * sin( uTime * ( 9.0 + 7.0 * s ) + s * 100.0 );
	vHot = fract( s * 3.7 );
	
	vBright = clamp( fm.b * 1.4 + fm.g * 0.8 + 0.12 * step( 0.6, fract( s * 17.3 ) ), 0.0, 1.0 ) * edge * flick * uGain;
	vec4 a = projectionMatrix * viewMatrix * vec4( p, 1.0 );
	vec4 b = projectionMatrix * viewMatrix * vec4( q, 1.0 );
	
	if ( vBright < 0.01 || a.w < 0.3 || b.w < 0.3 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vUv = vec2( 0.0 ); return; }
	vec2 sa = a.xy / a.w * uView * 0.5, sb = b.xy / b.w * uView * 0.5;
	vec2 d = sb - sa;
	float len = length( d );
	vec2 dir = len > 0.5 ? d / len : vec2( 0.0, 1.0 );
	vec2 nrm = vec2( -dir.y, dir.x );
	
	float px = clamp( ( 0.025 + 0.03 * fract( s * 5.3 ) ) * uView.y / a.w, 1.5, uView.y * 0.003 );
	
	vBright *= smoothstep( 1.5, 4.0, a.w );
	
	vBright *= min( 1.0, ( px * 2.0 ) / max( px * 2.0, len ) ) * 0.7 + 0.3;
	vec2 corner = position.xy; 
	
	vec2 sp = mix( sa - dir * px * 0.5, sb + dir * px * 0.5, corner.x ) + nrm * corner.y * px * 0.5;
	vec4 at = mix( a, b, corner.x );
	gl_Position = vec4( sp / ( uView * 0.5 ) * at.w, at.z, at.w );
	vUv = vec2( corner.x, corner.y );
}
`,J=`
varying float vBright;
varying float vHot;
varying vec2 vUv;
void main() {
	float across = 1.0 - smoothstep( 0.2, 1.0, abs( vUv.y ) );
	float along = 1.0 - smoothstep( 0.4, 1.0, vUv.x );
	float a = across * ( 0.35 + 0.65 * along ) * vBright;
	if ( a < 0.004 ) discard;
	vec3 hot = vec3( 1.0, 0.75, 0.38 ), cool = vec3( 1.0, 0.25, 0.03 );
	vec3 col = mix( cool, hot, vHot ) * mix( 1.5, 5.0, vHot * along );
	gl_FragColor = vec4( col * a, 1.0 );
}
`;function Oe(e,t,n,i){let a=N(t^90),o=new Float32Array(e*4);for(let t=0;t<e*4;t++)o[t]=a.float();let s=new m;s.setAttribute(`position`,new b(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),s.setIndex([0,1,2,0,2,3]),s.setAttribute(`iSeed`,new h(o,4)),s.instanceCount=e;let c=new C,l=new C,d=new g(1920,1080),f={value:1},p=new u({name:`ember-sparks-hd`,uniforms:{uTime:n.uTime,uWind:n.uWind,uCenter:{value:c},uBox:{value:new C(70,30,70)},uCamVel:{value:l},uView:{value:d},uShutter:{value:.03},uGain:f,uFireMap:{value:i.texture},uFireGrid:{value:i.grid},uFireSize:{value:i.size}},vertexShader:De,fragmentShader:J,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),_=new r(s,p);return _.name=`ember-sparks`,_.frustumCulled=!1,_.renderOrder=2,{mesh:_,center:c,camVel:l,view:d,gain:f,setCount(t){s.instanceCount=Math.min(e,Math.max(0,t))},dispose(){s.dispose(),p.dispose()}}}var Y=`
attribute vec4 iP; 
attribute vec4 iV; 
attribute float iG; 
uniform float uTime;
uniform vec2 uView;
uniform float uGain;
uniform float uShutter;
varying float vBright;
varying vec2 vUv;
varying float vHot;
const float G = ${6.5.toFixed(1)};

vec3 at( float a, out float landed ) {
	landed = 0.0;
	vec3 v = iV.xyz;
	if ( iV.w < 0.0 ) {
		
		return iP.xyz + vec3( v.x, 0.0, v.z ) * ( 1.0 - exp( -a * 1.5 ) ) / 1.5 + vec3( 0.0, v.y * a + 0.6 * a * a, 0.0 );
	}
	
	float dy = iP.y - iG;
	float t1 = ( v.y + sqrt( v.y * v.y + 2.0 * G * max( dy, 0.0 ) ) ) / G;
	if ( a < t1 ) return iP.xyz + v * a + vec3( 0.0, -0.5 * G * a * a, 0.0 );
	landed = 1.0;
	vec3 p1 = iP.xyz + v * t1 + vec3( 0.0, -0.5 * G * t1 * t1, 0.0 );
	float vy1 = ( v.y - G * t1 ) * -0.3;
	float b = a - t1;
	vec3 p = p1 + vec3( v.x * 0.35, 0.0, v.z * 0.35 ) * b + vec3( 0.0, vy1 * b - 0.5 * G * b * b, 0.0 );
	p.y = max( p.y, iG + 0.01 );
	return p;
}
void main() {
	float a = uTime - iP.w;
	float life = abs( iV.w );
	vUv = position.xy;
	if ( a < 0.0 || a > life || life <= 0.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vBright = 0.0; vHot = 0.0; return; }
	float landed, l2;
	vec3 p = at( a, landed );
	
	
	vec3 q = at( max( 0.0, a - uShutter ), l2 );
	vec4 ca = projectionMatrix * viewMatrix * vec4( p, 1.0 );
	vec4 cb = projectionMatrix * viewMatrix * vec4( q, 1.0 );
	if ( ca.w < 0.15 || cb.w < 0.15 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vBright = 0.0; vHot = 0.0; return; }
	vec2 sa = ca.xy / ca.w * uView * 0.5, sb = cb.xy / cb.w * uView * 0.5;
	vec2 d = sb - sa;
	float len = length( d );
	vec2 dir = len > 0.5 ? d / len : vec2( 0.0, 1.0 );
	vec2 nrm = vec2( -dir.y, dir.x );
	
	float px = clamp( 0.016 * uView.y / ca.w, 1.5, uView.y * 0.006 );
	vec2 sp = mix( sa - dir * px * 0.5, sb + dir * px * 0.5, position.x ) + nrm * position.y * px * 0.5;
	vec4 c = mix( ca, cb, position.x );
	gl_Position = vec4( sp / ( uView * 0.5 ) * c.w, c.z, c.w );
	float t = a / life;
	
	vHot = ( 1.0 - t ) * ( 1.0 - 0.5 * landed );
	vBright = ( 1.0 - smoothstep( 0.55, 1.0, t ) ) * uGain;
	
	vBright *= min( 1.0, ( px * 2.5 ) / max( px * 2.5, len ) ) * 0.6 + 0.4;
}
`,ke=`
varying float vBright;
varying vec2 vUv;
varying float vHot;
void main() {
	
	float across = 1.0 - smoothstep( 0.25, 1.0, abs( vUv.y ) );
	float tail = 1.0 - 0.85 * smoothstep( 0.0, 1.0, vUv.x );
	float a = across * tail * vBright;
	if ( a < 0.004 ) discard;
	
	vec3 col = mix( vec3( 1.0, 0.14, 0.01 ), vec3( 1.0, 0.42, 0.06 ), smoothstep( 0.1, 0.6, vHot ) );
	col = mix( col, vec3( 1.0, 0.7, 0.3 ), smoothstep( 0.85, 1.0, vHot ) );
	gl_FragColor = vec4( col * a * mix( 1.2, 4.5, vHot ), 1.0 );
}
`,X=`
attribute vec4 aT; 
uniform float uTime;
varying vec4 vT;
varying vec3 vW;
void main() {
	vT = aT;
	vec4 w = modelMatrix * vec4( position, 1.0 );
	vW = w.xyz;
	gl_Position = projectionMatrix * viewMatrix * w;
}
`,Ae=`
uniform float uTime;
uniform vec2 uWind;
uniform float uGain;
varying vec4 vT;
varying vec3 vW;
float tHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float tNoise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( tHash( i ), tHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( tHash( i + vec2( 0.0, 1.0 ) ), tHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
void main() {
	float age = uTime - vT.x;
	if ( age < 0.0 || age > 5.0 || vT.y <= 0.0 ) discard;
	
	
	vec2 q = vec2( vT.z * 9.0, vT.w * 2.2 );
	float plates = tNoise( q ) * 0.65 + tNoise( q * 2.3 + 7.0 ) * 0.35;
	float crack = 1.0 - smoothstep( 0.0, 0.07, abs( plates - 0.5 ) );
	float turned = smoothstep( 0.72, 0.8, tNoise( q * 1.7 + 3.0 ) );
	float edge = 1.0 - smoothstep( 0.55, 1.0, abs( vT.w ) + 0.25 * ( tNoise( vec2( vT.z * 4.0, 1.0 ) ) - 0.5 ) );
	float glow = max( crack, turned * 0.8 ) * edge;
	
	float wind = 0.65 + 0.35 * tNoise( vW.xz * 0.8 - uWind * uTime * 0.9 ) * ( 0.7 + 0.3 * sin( uTime * 5.0 + vW.x * 3.0 ) );
	float heat = vT.y * exp( -age * 0.7 ) * ( 1.0 - smoothstep( 3.5, 5.0, age ) );
	float k = glow * heat * wind;
	if ( k < 0.003 ) discard;
	vec3 col = mix( vec3( 0.9, 0.12, 0.01 ), vec3( 1.0, 0.45, 0.08 ), smoothstep( 0.2, 0.8, heat ) );
	gl_FragColor = vec4( col * k * 2.6 * uGain, 1.0 );
}
`;function je(e,t,n,i){let a=new m;a.setAttribute(`position`,new b(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),a.setIndex([0,1,2,0,2,3]);let s=new Float32Array(e*4).fill(-1e6),c=new Float32Array(e*4),l=new Float32Array(e),d=new h(s,4).setUsage(o),f=new h(c,4).setUsage(o),p=new h(l,1).setUsage(o);a.setAttribute(`iP`,d),a.setAttribute(`iV`,f),a.setAttribute(`iG`,p),a.instanceCount=e;let _=new g(1920,1080),v={value:1},y=new u({name:`ember-tyre-sparks`,uniforms:{uTime:n,uView:{value:_},uGain:v,uShutter:{value:1/60}},vertexShader:Y,fragmentShader:ke,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),x=new r(a,y);x.name=`ember-tyre-sparks`,x.frustumCulled=!1,x.renderOrder=2;let S=new ee,C=new Float32Array(5760),w=new Float32Array(7680),T=new Uint32Array(2880);for(let e=0;e<480;e++)T.set([e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3],e*6);let E=new b(C,3).setUsage(o),O=new b(w,4).setUsage(o);S.setAttribute(`position`,E),S.setAttribute(`aT`,O),S.setIndex(new b(T,1));let te=new u({name:`ember-tyre-track`,uniforms:{uTime:n,uWind:i,uGain:v},vertexShader:X,fragmentShader:Ae,transparent:!0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),k=new r(S,te);k.name=`ember-tyre-track`,k.frustumCulled=!1,k.renderOrder=1;let A=0,j=480,M=-1,N=[0,0],P=[new Float64Array([NaN,0,0]),new Float64Array([NaN,0,0])],F=0,I=e,L=-1,ne=[0,0],re=[!0,!0],R=[new Float64Array([NaN,0,0]),new Float64Array([NaN,0,0])],z=new Float32Array(4),B=2654435769,V=()=>(B^=B<<13,B^=B>>>17,B^=B<<5,(B>>>0)/4294967296);function H(t,n,r,i,a,o,u){let d=F;F=(F+1)%e;let f=Math.hypot(i,a),p=f>.3?i/f:1,m=f>.3?a/f:0,h=(.15+.35*V())*f*.3+V()*1.5*o,g=(V()-.5)*(3.2+2.5*o),_=V()<.08;s[d*4]=t+(V()-.5)*.12,s[d*4+1]=n+.03+V()*.05,s[d*4+2]=r+(V()-.5)*.12,s[d*4+3]=u,c[d*4]=p*f*.25-p*h-m*g,c[d*4+1]=_?.4+.6*V():(1.6+3*V())*(.8+.5*o),c[d*4+2]=m*f*.25-m*h+p*g,c[d*4+3]=_?-(1.8+1.5*V()):.55+.7*V(),l[d]=n,I=Math.min(I,d),L=Math.max(L,d)}function ie(e,t,r,i,a){let o=P[e];if(Number.isNaN(o[0])){o.set([t,r,i]);return}let s=t-o[0],c=i-o[2],l=Math.hypot(s,c);if(l<.18)return;if(l>3){o.set([t,r,i]);return}let u=-c/l*.08,d=s/l*.08,f=A;A=(A+1)%480;let p=N[e],m=p+l;N[e]=m;let h=.025,g=[[o[0]-u,o[1]+h,o[2]-d,p,-1],[o[0]+u,o[1]+h,o[2]+d,p,1],[t+u,r+h,i+d,m,1],[t-u,r+h,i-d,m,-1]];for(let e=0;e<4;e++){let t=g[e];C.set([t[0],t[1],t[2]],(f*4+e)*3),w.set([n.value,a,t[3],t[4]],(f*4+e)*4)}j=Math.min(j,f),M=Math.max(M,f),o.set([t,r,i])}return{mesh:x,track:k,view:_,gain:v,update(r,i,a){y.uniforms.uShutter.value=Math.min(1/60,Math.max(1/480,i));let o=r.bike,s=o.velocity.x,c=o.velocity.z,l=[o.front,o.rear];for(let e=0;e<2;e++){let r=l[e],o=r.grounded&&!re[e];re[e]=r.grounded;let u=R[e];if(!r.grounded){u[0]=NaN,P[e][0]=NaN;continue}let{x:d,y:f,z:p}=r.contact;D(t,d,p,z);let m=Math.min(1,Math.max(0,(z[1]-.15)/.4));if(m<=0){ne[e]=0,u[0]=NaN,P[e][0]=NaN;continue}ie(e,d,f,p,m*(o?1.3:1)*(.75+.5*Math.min(1,r.skid)));let h=Math.min(1,r.skid+.15*Math.min(6,r.slideSpeed)),g=m*a*(e===1?1:.45)*(Math.hypot(s,c)*7+320*h),_=o?m*a*70*Math.min(2.2,r.load/800+.4):0,v=ne[e]+g*i+_,y=Math.min(160,Math.floor(v));ne[e]=v-y;let b=Math.min(2,h*1.5+(o?1.2:0)),x=!Number.isNaN(u[0]);for(;y-->0;){let e=V(),t=x?u[0]+(d-u[0])*e:d,r=x?u[2]+(p-u[2])*e:p;H(t,x?u[1]+(f-u[1])*e:f,r,s,c,b,n.value-i*(1-e))}u.set([d,f,p])}if(L>=I){for(let e of[d,f])e.clearUpdateRanges(),e.addUpdateRange(I*4,(L-I+1)*4),e.needsUpdate=!0;p.clearUpdateRanges(),p.addUpdateRange(I,L-I+1),p.needsUpdate=!0,I=e,L=-1}M>=j&&(E.clearUpdateRanges(),E.addUpdateRange(j*12,(M-j+1)*12),E.needsUpdate=!0,O.clearUpdateRanges(),O.addUpdateRange(j*16,(M-j+1)*16),O.needsUpdate=!0,j=480,M=-1)},clear(){s.fill(-1e6),d.clearUpdateRanges(),d.needsUpdate=!0,w.fill(0),O.clearUpdateRanges(),O.needsUpdate=!0},dispose(){a.dispose(),y.dispose(),S.dispose(),te.dispose()}}}var Z=`
varying vec3 vDir;
void main() {
	vec4 clip = vec4( position.xy, 1.0, 1.0 );
	vec4 view = inverse( projectionMatrix ) * clip;
	view /= view.w;
	vDir = ( inverse( viewMatrix ) * vec4( view.xyz, 0.0 ) ).xyz;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}
`,Me=`
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uSun;
uniform float uBright;
varying vec3 vDir;
float skyHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float skyNoise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( skyHash( i ), skyHash( i + vec2( 1.0, 0.0 ) ), f.x ),
		mix( skyHash( i + vec2( 0.0, 1.0 ) ), skyHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float skyFbm( vec2 p ) {
	float s = 0.0, a = 0.5;
	for ( int i = 0; i < 5; i++ ) { s += a * skyNoise( p ); p = p * 2.03 + 17.1; a *= 0.5; }
	return s;
}
void main() {
	vec3 d = normalize( vDir );
	float e = d.y;
	
	vec2 q = d.xz / max( 0.06, e + 0.12 ) * 0.9 - uWind * uTime * 0.004;
	float billow = skyFbm( q );
	float fine = skyFbm( q * 3.1 + billow * 1.7 );
	float smoke = clamp( billow * 0.75 + fine * 0.35, 0.0, 1.0 );
	
	vec3 top = vec3( 0.02, 0.018, 0.017 );
	vec3 low = vec3( 0.3, 0.1, 0.03 );
	float glow = exp( -max( e, 0.0 ) * 9.0 );
	vec3 c = mix( top * ( 0.6 + 0.8 * smoke ), low * ( 0.55 + 0.7 * fine ), glow );
	
	c += vec3( 0.3, 0.1, 0.03 ) * glow * smoothstep( 0.45, 0.8, billow ) * ( 1.0 - fine );
	
	float cosSun = dot( d, normalize( uSun ) );
	float disc = smoothstep( 0.9993, 0.9996, cosSun );
	float halo = pow( max( cosSun, 0.0 ), 60.0 );
	float through = 1.0 - smoothstep( 0.35, 0.85, smoke );
	c += vec3( 1.6, 0.45, 0.1 ) * disc * ( 0.4 + 0.6 * through ) + vec3( 0.35, 0.1, 0.025 ) * halo * ( 0.5 + 0.5 * through );
	
	if ( e < 0.0 ) c = mix( low * 0.8, vec3( 0.08, 0.035, 0.02 ), smoothstep( 0.0, -0.25, e ) );
	gl_FragColor = vec4( c * uBright, 1.0 );
}
`;function Ne(e,t){let n=new u({name:`ember-sky`,vertexShader:Z,fragmentShader:Me,uniforms:{uTime:e,uWind:t,uSun:{value:new C(.3,.2,.5)},uBright:{value:1}},depthWrite:!1,depthTest:!0,toneMapped:!1}),i=new r(new T(2,2),n);return i.name=`ember-sky`,i.frustumCulled=!1,{mesh:i,sun:n.uniforms.uSun,bright:n.uniforms.uBright,dispose(){i.geometry.dispose(),n.dispose()}}}var Pe={zenith:2827555,horizon:10243878,below:3810072},Fe={color:16756858,intensity:1.05},Ie={sky:9207158,ground:4074530,intensity:1},Q={color:5654078,near:34,far:380},Le=1,$={color:16742956,intensity:240,distance:34,slots:3,atRider:1.3,rise:.7,fall:.9},Re=.3,ze=2.5,Be=3200,Ve=2500,He=2400,Ue=.22,We=.5,Ge=1,Ke={near:300,far:2400};function qe({world:e,scene:r,renderer:i}){let a=E(e);if(!a)throw Error(`Ember Ridge view needs its own world instance`);let o=new f;o.name=`ember-ridge`,r.add(o);let s=re(a.map),c=new x(a.map.originX,a.map.originZ,1/a.map.cell,0),l=new g(a.map.cols,a.map.rows),u={uFireMap:{value:s},uFireGrid:{value:c},uFireSize:{value:l}},d=se(a,e),p={...u,uTorchMap:{value:d},uFireLook:{value:new x(1,1,We,Ue)},uTreadLum:{value:0},uTreadDetail:{value:1}},m=null,h=null;function _(){let e=m?.uRealBake?.value,t=m?.uRealGrid?.value,n=m?.uRealSize?.value;e&&t&&n&&e!==h&&e.image?.data&&(h=e,p.uTreadLum.value=Je(a.map,e,t,n))}let y={"real-ground":`ground`,"real-bark":`bark`,"real-needles":`needles`,"real-tree-cards":`needles`,"real-rock":`rock`},b=new Map,S=(e,t)=>{e?.traverse(e=>{let n=e.material;if(!n||Array.isArray(n)||b.has(n)||!(`emissive`in n))return;let r=y[n.name]??(n.name.startsWith(`floor-plants-`)?`needles`:void 0);r?b.set(n,de(n,r,p,e=>{r===`ground`&&(m=e)})):n.name!==`view-edge`&&b.set(n,oe(n,t,u))})},ee=()=>{S(r.getObjectByName(`terrain`),`terrain`),S(r.getObjectByName(`real-solids`),`solids`),S(r.getObjectByName(`solids`),`solids`),S(r.getObjectByName(`cover`),`cover`),S(r.getObjectByName(`forest-floor`),`cover`)};ee();let w=fe(),T=me(a.flames,w),D=_e(a.smoke,w),A=ye(2400,e.seed,w,{texture:s,grid:c,size:l});o.add(T.mesh,D.mesh,A.points);let j={...L},M=Ne(w.uTime,w.uWind),N=null,P=null,F=!1,I=null,R=null,z=null,B=null,V=null,H=new C,ie=!1;function ae(t){F=!0,N=t,t.visible=!1,o.add(M.mesh),P=r.getObjectByName(`edge`)?.getObjectByName(`ridges`)??null,P&&(P.visible=!1),T.mesh.visible=!1,I=Se(a.flames,w),I.gain.value=Ge,o.add(I.mesh),A.points.visible=!1,R=Oe(Be,e.seed,w,{texture:s,grid:c,size:l}),o.add(R.mesh),z=Te(Ve,e.seed,w),o.add(z.points),B=Ee(e,a.deck,w.uTime,e.seed),o.add(B.mesh),V=je(He,a.map,w.uTime,w.uWind),o.add(V.mesh,V.track),ce()}let U=k.medium;function ce(){let e=U.effects;p.uTreadDetail.value=U.groundDetail,I?.setSheets(e.flameSheets),D.setCount(D.count*(F?e.smoke:1)),F&&(j.smokeSteps=e.smokeSteps),F&&te(ne(r,{texture:s,grid:c,size:l},w.uWind.value,w.uTime,j))}function le(){let t=O(e,`season.fireBright`,1),n=O(e,`season.firelight`,1),r=O(e,`season.smoke`,1);p.uFireLook.value.x=t,p.uFireLook.value.y=n,T.gain.value=t,I&&(I.gain.value=Ge*t),R&&(R.gain.value=t,R.setCount(Be*O(e,`season.sparks`,1)*U.effects.sparks)),ue=n,D.density.value=r,j.smoke=L.smoke*r,j.smokeClear=O(e,`season.smokeClear`,L.smokeClear),j.shimmer=U.effects.heatShimmer?O(e,`season.shimmer`,1):0,j.exposure=L.exposure*O(e,`season.exposure`,1)}let ue=1,W=Array.from({length:$.slots},(e,t)=>{let r=new n($.color,0,$.distance,2);return r.castShadow=!1,o.add(r),{light:r,site:null,level:0,index:t}}),G=Array($.slots).fill(null),K=new Float32Array($.slots),pe=new t(Q.color,Q.near,Q.far),he=r.fog,ge=i.toneMappingExposure,ve=r.environmentIntensity,q=[],be,xe=null;function Ce(e){be=e;let t=e.getObjectByName(`sun`);xe=t??null;let n=e.getObjectByProperty(`type`,`HemisphereLight`);if(t){let e=t.color.clone(),n=t.intensity;q.push(()=>{t.color.copy(e),t.intensity=n}),t.color.set(Fe.color),t.intensity=Fe.intensity}if(n){let e=n.color.clone(),t=n.groundColor.clone(),r=n.intensity;q.push(()=>{n.color.copy(e),n.groundColor.copy(t),n.intensity=r}),n.color.set(Ie.sky),n.groundColor.set(Ie.ground),n.intensity=Ie.intensity}e.traverse(e=>{let t=e;if(!t.isMesh)return;if(t.isInstancedMesh){let e=t.visible;q.push(()=>t.visible=e),t.visible=!1;return}let n=t.material;if(n.uniforms?.uZenith)for(let[e,t]of[[`uZenith`,Pe.zenith],[`uHorizon`,Pe.horizon],[`uBelow`,Pe.below]]){let r=n.uniforms[e];if(!r)continue;let i=r.value.clone(),a=new v(t);r.value.set(a.r,a.g,a.b),q.push(()=>r.value.copy(i))}})}let we=new v(Q.color);w.uFogColor.value.set(we.r,we.g,we.b),w.uFogRange.value.set(Q.near,Q.far);let De=null,J=null,Y=NaN;function ke(){let e=null;for(let t of r.children)t.name===`fx`&&(e=t);e!==De&&(De=e,J=null,Y=NaN,e?.traverse(e=>{let t=e.material;t?.name===`view-dust`&&t.uniforms?.uDust&&(J=t.uniforms.uDust)})),J&&J.value.x!==Y&&(Y=J.value.x*Re,J.value.x=Y)}let X=new C,Ae=new g,Z=0,Me=0;function qe(e,t){G.fill(null),K.fill(0);for(let t of a.lights){let n=(t.x-e.x)**2+(t.z-e.z)**2;if(n>2500)continue;let r=t.heat/(1+n/150);for(let e=0;e<G.length;e++)if(!(r<=K[e])){for(let t=G.length-1;t>e;t--)G[t]=G[t-1],K[t]=K[t-1];G[e]=t,K[e]=r;break}}for(let n of W){let r=!1;for(let e of G)e!==null&&e===n.site&&(r=!0);if(r)n.level=Math.min(1,n.level+t*$.rise);else if(n.level=Math.max(0,n.level-t*$.fall),n.level===0){n.site=null;for(let e of G){if(!e)continue;let t=!1;for(let n of W)n.site===e&&(t=!0);if(!t){n.site=e;break}}}let i=n.site;if(!i){n.light.intensity=0;continue}{let t=e.x-i.x,r=e.z-i.z,a=ze/Math.max(ze,Math.hypot(t,r));n.light.position.set(i.x+t*a,i.y,i.z+r*a)}let a=.78+.14*Math.sin(Z*9.1+i.x)+.08*Math.sin(Z*23.7+i.z*1.3),o=(i.x-e.x)**2+(i.y-e.y)**2+(i.z-e.z)**2,s=$.atRider*Math.max(4,o),c=Math.round(W.length*U.effects.lightShare),l=F&&n.index>=c?0:ue;n.light.intensity=Math.min($.intensity*Math.min(1.4,i.heat),s)*n.level*a*l}}return{setQuality(e){U=e,ce()},update(t,n,a){Z+=Math.min(.1,Math.max(0,t)),w.uTime.value=Z,c.w=Z;for(let e of r.children)e.name===`sky`&&e!==be&&Ce(e);if(b.size<3||(Me+=t)>1){if(Me=0,ee(),F){let e=r.getObjectByName(`edge`)?.getObjectByName(`ridges`)??null;e&&e!==P&&(P&&(P.visible=!0),P=e,e.visible=!1)}else{let e=r.getObjectByName(`forest-atmosphere`);e&&ae(e)}}if(le(),_(),r.fog=pe,F?(pe.near=Ke.near,pe.far=Ke.far,xe&&M.sun.value.copy(xe.position).sub(xe.target.position)):i.toneMappingExposure=Le,n.getWorldDirection(X),A.center.set(n.position.x+X.x*18,n.position.y-3,n.position.z+X.z*18),i.getDrawingBufferSize(Ae),A.pixel.value=Ae.y/(2*Math.tan(n.fov*Math.PI/360)),z&&(z.center.set(n.position.x+X.x*14,n.position.y,n.position.z+X.z*14),z.pixel.value=A.pixel.value,z.amount.value=Math.min(1,O(e,`season.smoke`,1))*U.effects.ash),R){R.center.copy(A.center),R.view.copy(Ae);let e=Math.min(.1,Math.max(0,t));ie&&e>0&&n.position.distanceToSquared(H)<900&&R.camVel.lerp(H.subVectors(n.position,H).divideScalar(e),Math.min(1,e*12)),H.copy(n.position),ie=!0}qe(a.rider.mode===`ragdoll`?a.rider.com:a.bike.position,Math.min(.1,Math.max(0,t))),V&&(V.view.copy(Ae),V.gain.value=O(e,`season.fireBright`,1),V.update(a,Math.min(.1,Math.max(0,t)),O(e,`season.sparks`,1)*U.effects.wheelEmbers)),ke()},dispose(){J&&J.value.x===Y&&(J.value.x=Y/Re);for(let e of b.values())e();b.clear();for(let e of q)e();r.fog=he,i.toneMappingExposure=ge,F&&(te(null),r.environmentIntensity=ve),N&&(N.visible=!0),P&&(P.visible=!0),M.dispose(),d.dispose(),o.removeFromParent(),T.dispose(),I?.dispose(),R?.dispose(),z?.dispose(),B?.dispose(),V?.dispose(),D.dispose(),A.dispose();for(let e of W)e.light.dispose();s.dispose()}}}function Je(e,t,n,r){let i=t.image.data,a=r.x,o=r.y,s=[];for(let t=0;t<e.rows;t++)for(let r=0;r<e.cols;r++){let c=t*e.cols+r;if(e.data[c*4+3]<.95)continue;let l=e.originX+r*e.cell,u=e.originZ+t*e.cell,d=Math.round((l-n.x)*n.z),f=Math.round((u-n.y)*n.z);if(d<0||f<0||d>=a||f>=o)continue;let p=(f*a+d)*4,m=e=>(e/255)**2;s.push(.3*m(i[p])+.59*m(i[p+1])+.11*m(i[p+2]))}return s.length<20?0:(s.sort((e,t)=>e-t),s[Math.floor(s.length*.7)])}export{qe as createSeasonView};