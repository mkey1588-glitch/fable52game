// Sun and moon shadow filtering for every lit material (GLSL injected into three's light loop).
// Each cascade is a depth map read twice: the packed copy three draws (blocker search, raw depths) and the
// depth attachment through a comparison sampler (2x2 bilinear compare per tap). The penumbra widens with the
// distance from the occluder; the reference depth follows the receiver's own plane, so wide kernels need
// almost no bias. Cascades are chosen by position inside each map and cross-faded over their outer ring.

// Functions and uniforms (appended to three's shadowmap_pars_fragment).
export const SHADOW_PARS = /* glsl */`
#if defined( USE_CSM ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform highp sampler2DShadow romeShD[ NUM_DIR_LIGHT_SHADOWS ];
uniform mat4 romeShM[ NUM_DIR_LIGHT_SHADOWS ];     // camera-relative world position -> map uv and depth
uniform vec4 romeShP[ NUM_DIR_LIGHT_SHADOWS ];     // penumbra texels per unit of depth, normal offset (m), depth bias, largest plane offset
uniform vec4 romeShK;                              // search radius, smallest and largest filter radius (texels), 1 = reversed depth
const vec2 ROME_V8[ 8 ] = vec2[ 8 ]( vec2( 0.2500, 0.0000 ), vec2( -0.3193, 0.2925 ), vec2( 0.0489, -0.5569 ), vec2( 0.4024, 0.5249 ),
	vec2( -0.7385, -0.1306 ), vec2( 0.6996, -0.4450 ), vec2( -0.2340, 0.8705 ), vec2( -0.4463, -0.8593 ) );
float romeIGN( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
// c: map uv and depth of the receiver; g: change of that depth per unit of uv on the receiver's plane
float romeShadow( sampler2D packed, sampler2DShadow cmp, vec2 size, vec4 P, vec3 c, vec2 g, mat2 rot ) {
	vec2 tex = 1.0 / size;
	float sgn = romeShK.w > 0.5 ? 1.0 : - 1.0;                           // towards the light in depth units
	float ref = c.z + sgn * ( P.z + min( ( abs( g.x ) + abs( g.y ) ) * tex.x, P.w ) );
	float sum = 0.0, cnt = 0.0, zb, r; vec2 o;
	zb = unpackRGBAToDepth( texture2D( packed, c.xy ) );
	if ( ( zb - ref ) * sgn > 0.0 ) { sum += abs( zb - c.z ); cnt += 1.0; }
	for ( int i = 0; i < 4; i ++ ) {                                     // four more on the ring of the widest kernel
		o = rot * ( i < 2 ? vec2( float( i ) * 2.0 - 1.0, 0.0 ) : vec2( 0.0, float( i ) * 2.0 - 5.0 ) ) * romeShK.x * tex;
		r = ref + clamp( dot( o, g ), - P.w, P.w );
		zb = unpackRGBAToDepth( texture2D( packed, c.xy + o ) );
		if ( ( zb - r ) * sgn > 0.0 ) { sum += abs( zb - r ); cnt += 1.0; }
	}
	if ( cnt < 0.5 ) return 1.0;                                         // nothing between here and the light
	if ( cnt > 4.5 ) return 0.0;                                         // covered all round
	float rad = clamp( sum / cnt * P.x, romeShK.y, romeShK.z );
	float s = 0.0;
	for ( int i = 0; i < 8; i ++ ) {
		o = rot * ROME_V8[ i ] * rad * tex;
		s += texture( cmp, vec3( c.xy + o, ref + clamp( dot( o, g ), - P.w, P.w ) ) );
	}
	return s * 0.125;
}
#endif
`;

// The sun in the light loop: one light, its shadow from the cascades. Replaces the directional block of
// three's lights_fragment_begin for materials set up with csm.setupMaterial (define USE_CSM).
export const SHADOW_SUN = /* glsl */`
	DirectionalLight directionalLight;
	directionalLight = directionalLights[ 0 ];
	getDirectionalLightInfo( directionalLight, directLight );
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	{
		float romeRest = 1.0, romeAcc = 0.0, romeK, romeDet;
		vec3 romeC, romeDx, romeDy; vec2 romeG;
		float romeNL = dot( nonPerturbedNormal, directLight.direction );
		bool romeFacing = receiveShadow && directLight.visible && dot( geometryNormal, directLight.direction ) > 0.0;
		vec3 romeRel = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
		vec3 romeWN = ( vec4( nonPerturbedNormal, 0.0 ) * viewMatrix ).xyz * ( 0.25 + sqrt( max( 1.0 - romeNL * romeNL, 0.0 ) ) );
		float romeA = romeIGN( gl_FragCoord.xy ) * 6.2831853;
		mat2 romeRot = mat2( cos( romeA ), sin( romeA ), - sin( romeA ), cos( romeA ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			romeC = ( romeShM[ i ] * vec4( romeRel + romeWN * romeShP[ i ].y, 1.0 ) ).xyz;
			romeDx = dFdx( romeC ); romeDy = dFdy( romeC );
			if ( romeFacing && romeRest > 0.004 ) {
				romeK = 1.0 - smoothstep( 0.84, 0.97, length( romeC.xy - 0.5 ) * 2.0 );
				if ( romeC.z < 0.0 || romeC.z > 1.0 ) romeK = 0.0;
				if ( romeK > 0.0 ) {
					romeDet = romeDx.x * romeDy.y - romeDx.y * romeDy.x;
					romeG = abs( romeDet ) > 1e-16 ? vec2( romeDy.y * romeDx.z - romeDx.y * romeDy.z, romeDx.x * romeDy.z - romeDy.x * romeDx.z ) / romeDet : vec2( 0.0 );
					romeAcc += romeRest * romeK * romeShadow( directionalShadowMap[ i ], romeShD[ i ], directionalLightShadows[ i ].shadowMapSize, romeShP[ i ], romeC, romeG, romeRot );
					romeRest *= 1.0 - romeK;
				}
			}
		}
		#pragma unroll_loop_end
		directLight.color *= romeAcc + romeRest;
	}
	#endif
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
`;

// The same cascades for full-screen passes. Uniforms: shadowPassUniforms(SHADOW.u).
//   float romeSunVis(vec3 rel, vec3 offset): 1 lit .. 0 shadowed; rel = world position minus camera position,
//   offset = world normal scaled as wanted (it is multiplied by each cascade's own texel size).
export const SUN_VIS_GLSL = /* glsl */`
uniform highp sampler2DShadow uShD0, uShD1, uShD2, uShD3; uniform mat4 romeShM[4]; uniform vec4 romeShP[4]; uniform vec4 romeShK;
float romeShTap(int i, vec3 c){
  return i == 0 ? texture(uShD0, c) : i == 1 ? texture(uShD1, c) : i == 2 ? texture(uShD2, c) : texture(uShD3, c);
}
float romeSunVis(vec3 rel, vec3 offset){
  float sgn = romeShK.w > 0.5 ? 1.0 : -1.0;
  for (int i = 0; i < 4; i++) {
    vec3 c = (romeShM[i] * vec4(rel + offset * romeShP[i].y, 1.0)).xyz;
    if (length(c.xy - 0.5) < 0.47 && c.z > 0.0 && c.z < 1.0) return romeShTap(i, vec3(c.xy, c.z + sgn * romeShP[i].z * 2.0));
  }
  return 1.0;
}
`;
export function shadowPassUniforms(u) {
  const d = u.romeShD.value;
  return { uShD0: { value: d[0] }, uShD1: { value: d[1] }, uShD2: { value: d[2] }, uShD3: { value: d[3] }, romeShM: u.romeShM, romeShP: u.romeShP, romeShK: u.romeShK };
}
