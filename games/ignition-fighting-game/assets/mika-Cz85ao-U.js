import{A as e,An as t,Bt as n,Hn as r,In as i,O as a,P as o,Qn as s,Tt as c,V as l,Vn as u,Wn as d,_t as f,b as p,bt as m,c as h,ct as g,d as _,dr as v,er as y,fr as b,ht as x,i as S,m as C,o as w,pr as T,s as E,st as D,u as O,vt as k,wt as A,xt as j}from"./three.core-BwAs0rhn.js";import{n as M}from"./three.module-BmZ1QH7N.js";import{t as ee}from"./BufferGeometryUtils-Zhi2NEN_.js";import{o as te,t as N,u as P}from"./pose-B4PbIgsH.js";function ne(e,t,n,r,i){let a=i*i,o=a*i;return .5*(2*t+(-e+n)*i+(2*e-5*t+4*n-r)*a+(-e+3*t-3*n+r)*o)}var re=new URLSearchParams(typeof location>`u`?``:location.search),F=+(re.get(`wr`)??.62),ie=+(re.get(`we`)??1),ae=re.get(`mat`)!==`0`,oe=`
  #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
    varying vec4 vSkinShadowPlane[ NUM_DIR_LIGHT_SHADOWS ];
    varying vec2 vSkinShadowMetric[ NUM_DIR_LIGHT_SHADOWS ];
    #ifdef USE_SKIN_DEPTH_RANGE
      varying float vSkinDepthRange[ NUM_DIR_LIGHT_SHADOWS ];
    #endif
    #ifdef USE_BOUNCE_DONOR
      varying vec4 vDonorOffset[ NUM_DIR_LIGHT_SHADOWS ];
    #endif
  #endif`,se=M.shadowmap_vertex.replace(/shadowWorldPosition = worldPosition \+ vec4\( shadowWorldNormal \* directionalLightShadows\[ i \]\.shadowNormalBias, 0 \);\s*vDirectionalShadowCoord\[ i \] = directionalShadowMatrix\[ i \] \* shadowWorldPosition;/,`{
    float normalOffset = directionalLightShadows[ i ].shadowNormalBias;
    float depthBias = directionalLightShadows[ i ].shadowBias;
    mat4 lightMatrix = directionalShadowMatrix[ i ];
    #ifdef SHADOWMAP_TYPE_PCF
      // One square texel of equivalent area in world space; works with rectangular frusta.
      mat3 rows = transpose(mat3(lightMatrix));
      #ifdef USE_BOUNCE_DONOR
        vDonorOffset[ i ] = vec4(mat3(lightMatrix) * donorWorldOffset, donorWeight);
      #endif
      vec3 units = vec3(length(rows[0]), length(rows[1]), length(rows[2]));
      vec2 density = directionalLightShadows[ i ].shadowMapSize * units.xy;
      // Express the smooth skinned tangent plane in (u, v, depth). Interpolate
      // its normal before division so the depth gradient stays continuous.
      float texel = inversesqrt(max(density.x * density.y, 1e-12));
      vSkinShadowMetric[ i ] = vec2(texel, texel * density.x);
      vec3 receiverNormal = shadowWorldNormal;
      #ifdef USE_SHADOW_FRAME
        // A stage texel spans several millimetres of skin. Use the fitted
        // surface over that footprint when projecting a tap across a lip fold.
        vec3 fitted = transformNormalByInverseViewMatrix(normalMatrix * fittedSkinNormal, viewMatrix);
        #ifdef FLIP_SIDED
          fitted = -fitted;
        #endif
        receiverNormal = normalize(mix(receiverNormal, fitted, smoothstep(0.001, 0.005, texel)));
      #endif
      vec3 plane = (receiverNormal * rows) * units.z / (units * units);
      vSkinShadowPlane[ i ] = vec4(plane, texel * units.z);
      float skin = smoothstep(0.005, 0.08, _skin_scatter.x);
      #ifdef USE_SKIN_DEPTH_RANGE
        // Bound the integration interval in world space as well as shadow texels.
        float range = _shadow_bias_scale.y * min(0.026, 4.5 * texel) * units.z;
        #ifdef USE_REVERSED_DEPTH_BUFFER
          vSkinDepthRange[ i ] = range;
        #else
          vSkinDepthRange[ i ] = -range;
        #endif
      #endif
      float depthLimit = 0.32 * texel * units.z;
      normalOffset = mix(normalOffset, clamp(normalOffset, -0.60 * texel, 0.60 * texel), skin);
      depthBias = mix(depthBias, clamp(depthBias, -depthLimit, depthLimit), skin);
    #endif
    #ifdef USE_SHADOW_BIAS_SCALE
      normalOffset *= _shadow_bias_scale.x;
      depthBias *= _shadow_bias_scale.x;
    #endif
    shadowWorldPosition = worldPosition + vec4(shadowWorldNormal * normalOffset, 0.0);
    vDirectionalShadowCoord[ i ] = lightMatrix * shadowWorldPosition;
    #ifdef SHADOWMAP_TYPE_PCF
      #ifdef USE_REVERSED_DEPTH_BUFFER
        vDirectionalShadowCoord[ i ].z -= depthBias * vDirectionalShadowCoord[ i ].w;
      #else
        vDirectionalShadowCoord[ i ].z += depthBias * vDirectionalShadowCoord[ i ].w;
      #endif
    #endif
  }`),ce=`
  #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
  vec2 skinReceiverSlope(vec3 plane) {
    float facing = abs(plane.z);
    return -plane.xy * sign(plane.z) * smoothstep(0.035, 0.22, facing) / max(0.10, facing);
  }
  float skinTap(sampler2DShadow map, vec3 p, vec2 offset, vec2 slope) {
    return texture(map, vec3(p.xy + offset, p.z + dot(slope, offset)));
  }
  // A shadow from distance d has disk variance proportional to d². Integrate
  // that moment over the light footprint, including rays that reach the skin.
  float skinPenumbra(sampler2DShadow map, vec2 size, vec4 coord, vec2 slope, float depthPerTexel, float texelAspect) {
    vec3 p = coord.xyz / coord.w;
    if (any(lessThan(p, vec3(0.0))) || any(greaterThan(p, vec3(1.0)))) return 0.0;
    #ifdef USE_REVERSED_DEPTH_BUFFER
      float towardLight = depthPerTexel;
    #else
      float towardLight = -depthPerTexel;
    #endif
    p.z += sign(towardLight) * 0.5 * dot(abs(slope), 1.0 / size);
    vec2 scale = 5.1 * vec2(texelAspect, 1.0 / texelAspect) / size; // 32 texels * tan(9 degrees)
    vec2 axis = vec2(0.924, 0.383);
    float secondMoment = 0.0;
    for (int tap = 0; tap < 8; tap++) {
      vec2 offset = sqrt((float(tap) + 0.5) / 8.0) * axis * scale;
      // Squared-distance increments for [0,4], [4,12], [12,32], sampled at their midpoints.
      secondMoment += 16.0 * (1.0 - skinTap(map, p + vec3(0.0, 0.0, 2.0 * towardLight), offset, slope));
      secondMoment += 128.0 * (1.0 - skinTap(map, p + vec3(0.0, 0.0, 8.0 * towardLight), offset, slope));
      secondMoment += 880.0 * (1.0 - skinTap(map, p + vec3(0.0, 0.0, 22.0 * towardLight), offset, slope));
      axis = mat2(-0.73737, 0.67549, -0.67549, -0.73737) * axis;
    }
    return 0.1584 * sqrt(secondMoment / 8.0);
  }
  float skinContactDisk(sampler2DShadow map, vec3 p, vec2 slope, vec2 scale, float radius, vec3 depthRange) {
    float sum = texture(map, p + 0.12 * depthRange);
    if (radius <= 1.5) {
      // Each comparison is already bilinearly filtered by the shadow sampler.
      vec2 axis = 0.79 * vec2(cos(0.45), sin(0.45));
      vec2 crossAxis = vec2(-axis.y, axis.x);
      // Symmetric pairs keep the shadow at the same light-space position.
      vec3 nearPair = p + 0.42 * depthRange, farPair = p + 0.82 * depthRange;
      sum += skinTap(map, nearPair, axis * scale, slope) + skinTap(map, nearPair, -axis * scale, slope);
      sum += skinTap(map, farPair, crossAxis * scale, slope) + skinTap(map, farPair, -crossAxis * scale, slope);
      sum /= 5.0;
    } else {
      // The two staggered hexagons cover the broad penumbra without shifting its center.
      vec2 inner = 0.51 * vec2(cos(0.17), sin(0.17));
      vec2 outer = 0.897 * vec2(cos(0.69), sin(0.69));
      const mat2 turn = mat2(0.5, 0.8660254, -0.8660254, 0.5);
      for (int tap = 0; tap < 6; tap++) {
        float layer = float(tap % 3) / 3.0;
        sum += skinTap(map, p + (layer + 0.10) * depthRange, inner * scale, slope)
             + skinTap(map, p + (layer + 0.27) * depthRange, outer * scale, slope);
        inner = turn * inner;
        outer = turn * outer;
      }
      sum /= 13.0;
    }
    return sum;
  }
  float skinDistantDisk(sampler2DShadow map, vec3 p, vec2 slope, vec2 scale) {
    // Equal-area samples avoid coherent copies of a strand along concentric rings.
    float sum = 0.0;
    vec2 axis = vec2(0.92, 0.392);
    for (int tap = 0; tap < 24; tap++) {
      vec2 offset = sqrt((float(tap) + 0.5) / 24.0) * axis * scale;
      sum += skinTap(map, p, offset, slope);
      axis = mat2(-0.73737, 0.67549, -0.67549, -0.73737) * axis;
    }
    return sum / 24.0;
  }
  float getSkinShadow(sampler2DShadow map, vec2 size, float intensity, float bias, vec2 radius, float spread, vec4 coord, vec2 slope, float depthSpan, float texelAspect) {
    float filterWeight = smoothstep(0.005, 0.08, vSkinScatter);
    #ifdef USE_SHADOW_BIAS_SCALE
      // Eyes and lash roots share the skin's stable filter without inheriting its diffuse response.
      filterWeight = max(filterWeight, 1.0 - vShadowBiasScale);
    #endif
    if (filterWeight == 0.0) return getShadow(map, size, intensity, 0.0, radius.x, coord);
    // For bilinear phase f, the positive offset of neighbouring texel centres
    // averages f*(1-f). Its mean over a texel is 1/6 along each axis.
    float receiverBias = (filterWeight / 6.0) * dot(abs(slope), 1.0 / size);
    #ifdef USE_REVERSED_DEPTH_BUFFER
      coord.z += receiverBias * coord.w;
    #else
      coord.z -= receiverBias * coord.w;
    #endif
    vec3 p = coord.xyz / coord.w;
    if (any(lessThan(p.xy, vec2(0.0))) || any(greaterThan(p, vec3(1.0)))) return 1.0;

    // Blend the quadrature rules continuously as a blocker detaches from the skin.
    float detached = smoothstep(0.0, 3.0, spread);
    float sum = 0.0;
    if (detached < 1.0) sum = skinContactDisk(map, p, slope, radius / size, max(radius.x, radius.y), vec3(0.0, 0.0, depthSpan));
    if (detached > 0.0) {
      vec2 penumbra = spread * vec2(texelAspect, 1.0 / texelAspect);
      vec2 scale = sqrt(radius * radius + penumbra * penumbra) / size;
      sum = mix(sum, skinDistantDisk(map, p + vec3(0.0, 0.0, 0.5 * depthSpan), slope, scale), detached);
    }
    float visibility = mix(1.0, sum, intensity);
    if (filterWeight < 1.0) visibility = mix(getShadow(map, size, intensity, 0.0, radius.x, coord), visibility, filterWeight);
    return visibility;
  }
  #else
    #define skinReceiverSlope(plane) vec2(0.0)
    #define getSkinShadow(map, size, intensity, bias, radius, spread, coord, slope, depthSpan, texelAspect) getShadow(map, size, intensity, bias, (radius).x, coord)
  #endif`,I=`
  #if defined(FIBER_AXIS_FROM_MAP) && defined(USE_ANISOTROPYMAP)
    vec3 axis = material.anisotropyT / max(length(material.anisotropyT), 1e-5);
  #else
    vec3 axis = vFiberFlow.xyz / max(length(vFiberFlow.xyz), 1e-5);
  #endif`,L=M.lights_physical_pars_fragment.replace(`reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;`,`vec3 surfaceSpecular = irradiance * specularBRDF * material.multiScatteringCompensation;`).replace(`reflectedLight.directDiffuse += irradiance * diffuseBRDF`,`vec3 surfaceIrradiance = irradiance;
   #ifdef USE_FIBER_FLOW
     if (vFiberFlow.w > 0.002) {
       ${I}
       vec3 side = geometryNormal - axis * dot(geometryNormal, axis);
       float axial = clamp(dot(axis, directLight.direction), -1.0, 1.0);
       float radial = sqrt(max(0.0, 1.0 - axial * axial));
       float cosine = clamp(dot(side, directLight.direction) / max(length(side) * radial, 1e-5), -1.0, 1.0);
       float visible = 0.25 * (sqrt(max(0.0, 1.0 - cosine * cosine)) + (PI - acos(cosine)) * cosine);
       float fiberDiffuse = radial * mix(visible, RECIPROCAL_PI, 0.35);
       surfaceIrradiance = mix(irradiance, fiberDiffuse * directLight.color, vFiberFlow.w);

       // A cylinder returns light on a cone about its shaft. Densities in
       // sin(elevation) and azimuth multiply to give density per solid angle.
       float viewAxial = clamp(dot(axis, geometryViewDir), -1.0, 1.0);
       float viewRadial = sqrt(max(0.0, 1.0 - viewAxial * viewAxial));
       float crossSection = radial * viewRadial;
       float cosPhi = clamp((dot(directLight.direction, geometryViewDir) - axial * viewAxial)
         / max(crossSection, 1e-4), -1.0, 1.0);
       float azimuth = mix(0.5 * RECIPROCAL_PI, 0.25 * sqrt(0.5 + 0.5 * cosPhi),
         smoothstep(0.0, 0.05, crossSection));
       float width = max(0.08, radial * mix(0.10, 0.58, material.roughness * material.roughness));
       float tilt = (axial + viewAxial) / width;
       // The surface reflection is neutral. Light reflected inside the
       // fibre has crossed the pigment twice and spans a broader cone.
       vec2 profile = 0.39894228 / width * exp(-0.5 * tilt * tilt * vec2(1.0, 0.25)) * vec2(1.0, 0.5);
       vec3 internal = (1.0 - F) * (1.0 - F) * material.diffuseContribution;
       vec3 specular = radial * azimuth * F * (profile.x + internal * profile.y);
       surfaceSpecular = mix(surfaceSpecular, directLight.color * specular, vFiberFlow.w);
     }
   #endif
   reflectedLight.directSpecular += surfaceSpecular;
   reflectedLight.directDiffuse += surfaceIrradiance * diffuseBRDF`),le=`
  #if defined(USE_FIBER_FLOW) && NUM_HEMI_LIGHTS > 0
    if (vFiberFlow.w > 0.002) {
      ${I}
      vec3 along = axis * dot(axis, geometryViewDir);
      vec3 normalView = geometryViewDir - along;
      vec3 around = cross(axis, normalView);
      float width = 0.12 + 0.45 * material.roughness * material.roughness;
      float viewRadial = length(normalView);
      #pragma unroll_loop_start
      for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
        {
          vec3 up = hemisphereLights[ i ].direction;
          float center = -dot(along, up), forward = dot(normalView, up), side = dot(around, up);
          vec3 returned = vec3(0.0);
          // Four Gauss-Legendre angles over a quarter circle; the weights
          // include its projected width. The last tap captures grazing Fresnel.
          const vec4 heights = vec4(0.108847, 0.495472, 0.868624, 0.994058);
          const vec4 weights = vec4(0.271581, 0.444904, 0.253777, 0.029738);
          for (int tap = 0; tap < 4; ++tap) {
            float h = heights[tap], cosine = heights[3-tap];
            float height = center + forward * (1.0 - 2.0 * h * h);
            float offset = side * 2.0 * h * cosine;
            vec2 z = height + vec2(offset, -offset);
            vec2 sky = 0.5 + 0.5 * z * inversesqrt(z*z + width*width * max(vec2(0.0), 1.0-z*z));
            vec3 color = mix(hemisphereLights[ i ].groundColor, hemisphereLights[ i ].skyColor, 0.5 * (sky.x + sky.y));
            returned += weights[tap] * F_Schlick(material.specularColor, material.specularF90, saturate(cosine * viewRadial)) * color;
          }
          // A strand viewed end-on covers less of the model's surface.
          reflectedLight.indirectSpecular += RECIPROCAL_PI * viewRadial * vFiberFlow.w * returned;
        }
      }
      #pragma unroll_loop_end
    }
  #endif`,ue=`vec3 skinDiffuseOffset = vec3(0.0);
`+L.replace(`surfaceIrradiance * diffuseBRDF * ( 1.0 - F );`,`(surfaceIrradiance + skinDiffuseOffset) * diffuseBRDF * ( 1.0 - F );
 skinDiffuseOffset = vec3(0.0);`),de=`
  #if defined(USE_SKIN_BOUNCE) && defined(RE_IndirectDiffuse)
    float slope = length(vSkinBounce.xyz);
    float bias = vSkinBounce.w;
    if (slope + bias > 0.0) {
      vec3 axis = slope > 1e-6 ? vSkinBounce.xyz / slope : geometryNormal;
      float energy = 4.0 * bias;
      float directionality = 0.5 * slope / max(bias, 1e-6);
      if (bias < slope) {
        energy = (slope + bias) * (slope + bias) / slope;
        directionality = min(1.0, 1.0 - 0.5 * bias / slope);
      }
      vec3 incident = getAmbientLightIrradiance(ambientLightColor);
      #if NUM_HEMI_LIGHTS > 0
        #pragma unroll_loop_start
        for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
          incident += getHemisphereLightIrradiance(hemisphereLights[ i ], directionality * axis);
        }
        #pragma unroll_loop_end
      #endif
      #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
        vec3 forward = getIBLIrradiance(axis);
        incident += forward;
        if (directionality < 0.999) {
          incident += (getIBLIrradiance(-axis) - forward) * (0.5 * (1.0 - directionality));
        }
      #endif
      vec3 returnedIrradiance = incident * energy * vec3(1.60, 0.86, 0.64);
      RE_IndirectDiffuse(returnedIrradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
    }
  #endif`,fe=`
  varying vec4 vIrisPlane;
  uniform float irisDepthRange;
  #ifdef USE_IRIS_APERTURE
    uniform vec4 irisApertures[2];
    uniform float pupilScale;
  #endif
  float irisDepth;
  const float cornealIor = 1.376;
  vec3 irisAxisVS, irisShellVS, irisViewVS;
  vec3 irisRaySlope(vec3 ray) {
    return ray / max(0.25, -dot(ray, irisAxisVS));
  }
  // Oren–Nayar diffuse response of the folded stroma under the smooth wet film.
  #ifdef IRIS_SLOPE_VARIANCE
  float irisDiffuseOffset(vec3 light, vec3 n) {
    if (irisDepth <= 0.0) return 0.0;
    vec3 insideLight = -refract(-light, irisShellVS, 1.0 / cornealIor);
    float cosIn = clamp(dot(irisShellVS, light), 0.0, 1.0);
    float cosOut = max(0.001, dot(irisShellVS, insideLight));
    float rs = (cosIn - cornealIor * cosOut) / (cosIn + cornealIor * cosOut);
    float rp = (cornealIor * cosIn - cosOut) / (cornealIor * cosIn + cosOut);
    // Project the flux crossing the tear film onto the refracted ray bundle.
    float transmission = (1.0 - 0.5 * (rs * rs + rp * rp)) * cosIn / cosOut;
    float nl = max(0.0, dot(n, insideLight)), nv = max(0.0, dot(n, irisViewVS));
    float projected = max(0.0, dot(insideLight, irisViewVS) - nl * nv);
    const float variance = IRIS_SLOPE_VARIANCE;
    const float a = 1.0 - 0.5 * variance / (variance + 0.33);
    const float b = 0.45 * variance / (variance + 0.09);
    float response = a + b * projected / max(0.05, max(nl, nv));
    float originalCosine = max(0.0, dot(n, light));
    return (transmission * nl * response - originalCosine) * smoothstep(0.0, 0.12, vIrisPlane.w);
  }
  #endif`,pe=`
  vec2 irisOffset = vec2(0.0);
  irisDepth = 0.0;
  // Evaluate derivatives before the material and grazing-angle branches.
  vec3 irisDx = -dFdx(vViewPosition), irisDy = -dFdy(vViewPosition);
  vec2 mapDx = dFdx(vMapUv), mapDy = dFdy(vMapUv);
  if (vIrisPlane.w > 0.0 && gl_FrontFacing) {
    irisAxisVS = normalize(vIrisPlane.xyz);
    irisShellVS = normalize(vNormal);
    vec3 view = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
    vec3 u = cross(irisDy, irisAxisVS), v = cross(irisAxisVS, irisDx);
    float det = dot(irisDx, u);
    if (abs(det) > 0.05 * length(cross(irisDx, irisDy)) && dot(irisShellVS, view) > 0.0 && dot(irisAxisVS, view) > 0.0) {
      irisDepth = vIrisPlane.w * irisDepthRange;
      irisViewVS = -refract(-view, irisShellVS, 1.0 / cornealIor);
      vec3 axialRay = refract(-irisAxisVS, irisShellVS, 1.0 / cornealIor);
      vec3 delta = (irisRaySlope(-irisViewVS) - irisRaySlope(axialRay)) * irisDepth;
      irisOffset = (mapDx * dot(delta, u) + mapDy * dot(delta, v)) / det;
      #ifdef USE_IRIS_APERTURE
        vec2 irisUv = vMapUv + irisOffset;
        vec4 chart = irisUv.x < 0.5 ? irisApertures[0] : irisApertures[1];
        vec2 fromCenter = irisUv - chart.xy;
        float radius = length(fromCenter / chart.zw);
        // The sphincter moves the inner stroma. The limbus and the corneal reflection stay put.
        irisOffset += fromCenter * (1.0 / pupilScale - 1.0) * (1.0 - smoothstep(0.44, 1.0, radius));
      #endif
    }
  }
`,me=`
  #if defined(USE_CLEARCOATMAP) && defined(RE_IndirectSpecular)
    vec3 filmRay = reflect(-geometryViewDir, geometryClearcoatNormal);
    float filmMask = texture2D(clearcoatMap, vClearcoatMapUv).b;
    float visibleSky = apertureVisibility(filmRay);
    // The lids also cover part of the reflection probe seen by the tear film.
    clearcoatRadiance *= mix(1.0, visibleSky, filmMask);
    #if NUM_HEMI_LIGHTS > 0
    float filmVisibility = filmMask * visibleSky;
    float lobeWidth = 2.0 * pow2(material.clearcoatRoughness);
    // Concentrate part of the sky into two extended openings over the ring.
    // Filter the angular profile over the tear-film lobe and the pixel footprint.
    vec3 ringAxis = viewMatrix[0].xyz;
    vec3 rayDx = dFdx(filmRay), rayDy = dFdy(filmRay);
    float variance = 0.011 + pow2(lobeWidth) + (dot(rayDx, rayDx) + dot(rayDy, rayDy)) / 24.0;
    float concentration = 1.0 / variance;
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
      {
        float height = dot(filmRay, hemisphereLights[ i ].direction);
        float width = max(lobeWidth, fwidth(height));
        float sky = 0.5 + 0.5 * height * inversesqrt(max(1e-6, height * height + width * width * (1.0 - height * height)));
        vec3 up = hemisphereLights[ i ].direction;
        vec3 bankAxis = ringAxis - up * dot(ringAxis, up);
        float axisLength = length(bankAxis);
        vec3 axis = bankAxis / max(axisLength, 0.0001);
        float longitudinal = dot(filmRay, axis) * 0.47;
        float elevation = height * 0.88267;
        // Each spherical Gaussian has solid angle approximately 2*pi/concentration.
        float openings = 0.5 * concentration * (
          exp(concentration * (elevation + longitudinal - 1.0)) +
          exp(concentration * (elevation - longitudinal - 1.0)));
        float skyRadiance = mix(sky, openings, 0.78 * smoothstep(2.0, 7.0, concentration) * smoothstep(0.05, 0.20, axisLength));
        clearcoatRadiance += filmVisibility * RECIPROCAL_PI *
          (hemisphereLights[ i ].groundColor * (1.0 - sky) + hemisphereLights[ i ].skyColor * skyRadiance);
      }
    }
    #pragma unroll_loop_end
    #endif
  #endif`,he=M.lights_fragment_begin.replace(`irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );`,`$&
    #ifdef USE_DIFFUSION_NORMAL
      // Hemisphere irradiance is affine in the normal, so its surface average uses the first moment directly.
      irradiance += diffusionChannels * vDiffusionNormal.w * vSkinScatter * 0.5
        * dot(hemisphereLights[ i ].direction, vDiffusionNormal.xyz - geometryNormal)
        * (hemisphereLights[ i ].skyColor - hemisphereLights[ i ].groundColor);
    #endif`).replace(`getDirectionalLightInfo( directionalLight, directLight );`,`$&
    {
      float surfaceShadow = 1.0;
      vec3 diffuseShadow = vec3(1.0);`).replace(/directLight\.color \*= [^;\n]*getShadow\( directionalShadowMap\[ i \][^;\n]*;\s*#endif/,`
      vec4 coord = vDirectionalShadowCoord[ i ];
      vec2 slope = skinReceiverSlope(vSkinShadowPlane[ i ].xyz);
      float spread = 0.0;
      float texelAspect = 1.0;
      vec2 surfaceRadius = vec2(directionalLightShadow.shadowRadius);
      vec2 broadRadius = surfaceRadius + 3.0;
      float depthSpan = 0.0;
      #if defined(SHADOWMAP_TYPE_PCF) && defined(USE_SKIN_DEPTH_RANGE)
        depthSpan = vSkinDepthRange[ i ];
      #endif
      #ifdef SHADOWMAP_TYPE_PCF
      texelAspect = vSkinShadowMetric[ i ].y;
      // Combine the shadow footprint and the skin diffusion footprint in world units.
      vec2 dermalRadius = (0.0038 / vSkinShadowMetric[ i ].x) * vec2(texelAspect, 1.0 / texelAspect);
      broadRadius = sqrt(surfaceRadius * surfaceRadius + dermalRadius * dermalRadius);
      if (vSkinScatter > 0.005 && directLight.visible && receiveShadow) {
        spread = skinPenumbra(directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, coord, slope, vSkinShadowPlane[ i ].w, texelAspect);
      }
      #endif
      surfaceShadow = directLight.visible && receiveShadow
        ? getSkinShadow(directionalShadowMap[ i ], directionalLightShadow.shadowMapSize,
            directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias,
            surfaceRadius, spread, coord, slope, depthSpan, texelAspect)
        : 1.0;
      float horizon = 1.0;
      #if defined(SHADOWMAP_TYPE_PCF) && !defined(FLAT_SHADED)
        if (receiveShadow && gl_FrontFacing && vSkinScatter > 0.005) {
          // The opaque side of the local skin surface hides a grazing area
          // light even when bias and PCF expose samples behind its tangent.
          float incidence = dot(normalize(vNormal), directLight.direction);
          float visibleDisc = smoothstep(-0.1564, 0.1564, incidence); // sin(9 degrees)
          horizon = mix(1.0, visibleDisc, clamp(vSkinScatter, 0.0, 1.0) * directionalLightShadow.shadowIntensity);
          surfaceShadow = min(surfaceShadow, horizon);
        }
      #endif
      diffuseShadow = vec3(surfaceShadow);
      if (vSkinScatter > 0.005 && directLight.visible && receiveShadow) {
        float broadShadow = getSkinShadow(directionalShadowMap[ i ], directionalLightShadow.shadowMapSize,
          directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias,
          broadRadius, spread, coord, slope, depthSpan, texelAspect);
        diffuseShadow = mix(diffuseShadow, vec3(min(broadShadow, horizon)), vec3(0.90, 0.55, 0.28));
      }
      #endif
      #ifdef USE_APERTURE_DIFFUSION
        vec3 visibilitySpread = diffuseApertureVisibility(directLight.direction, geometryPosition)
          - apertureVisibility(directLight.direction);
      #endif
      if (vSkinScatter > 0.005) {
        float incidence = dot(geometryNormal, directLight.direction);
        vec3 wrap = vec3(0.30, 0.13, 0.06);
        vec3 lobe = max(vec3(0.0), incidence + wrap) / ((1.0 + wrap) * (1.0 + wrap));
        #ifdef USE_DIFFUSION_NORMAL
          if (vDiffusionNormal.w > 0.0) {
            // Match the first angular moment of the area-weighted mixture of unit-energy wrapped cosines.
            float magnitude = clamp(length(vDiffusionNormal.xyz), 0.0, 1.0);
            float projected = dot(vDiffusionNormal.xyz, directLight.direction) / max(1e-6, magnitude);
            vec3 width = min(vec3(1.0), 2.0 - (2.0 - wrap) * magnitude);
            vec3 spreadLobe = max(vec3(0.0), projected + width) / ((1.0 + width) * (1.0 + width));
            lobe = mix(lobe, spreadLobe, diffusionChannels * vDiffusionNormal.w);
          }
        #endif
        skinDiffuseOffset = vSkinScatter * directLight.color
          * (diffuseShadow * lobe - surfaceShadow * max(0.0, incidence));
        #ifdef USE_APERTURE_DIFFUSION
          skinDiffuseOffset += directionalLight.color * diffuseShadow * lobe * vSkinScatter * visibilitySpread;
        #endif
      }
      #ifdef USE_SKIN_BOUNCE
        // Diffuse light reflected from nearby skin. The lobe already includes
        // the donor's albedo and local occlusion; stage shadows still apply.
        float bounce = max(0.0, dot(vSkinBounce.xyz, directLight.direction) + vSkinBounce.w);
        vec3 bounceShadow = diffuseShadow;
        #if defined(USE_BOUNCE_DONOR) && defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
          vec4 donor = vDonorOffset[ i ];
          if (bounce > 0.0005 && donor.w > 0.0 && directLight.visible && receiveShadow) {
            vec3 atDonor = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w + donor.xyz;
            if (all(greaterThanEqual(atDonor, vec3(0.0))) && all(lessThanEqual(atDonor, vec3(1.0)))) {
              float vis = texture(directionalShadowMap[ i ], atDonor);
              bounceShadow = mix(diffuseShadow, vec3(mix(1.0, vis, directionalLightShadow.shadowIntensity)), donor.w);
            }
          }
        #endif
        skinDiffuseOffset += directionalLight.color * bounceShadow * bounce * vec3(1.60, 0.86, 0.64);
      #endif
      directLight.color *= surfaceShadow;
    }`),ge=`
  varying vec4 vHairTransmission;
  varying vec4 vHairPath;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    varying float vHairProbeDepth[ NUM_DIR_LIGHT_SHADOWS ];
  #endif`,_e=`
  #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
    float hairLightReach(sampler2DShadow map, vec3 coord, float probeDepth) {
      float distance = 0.5;
      float stepSize = 0.5;
      for (int j = 0; j < 6; j++) {
        float visible = texture(map, vec3(coord.xy, coord.z + distance * probeDepth));
        distance += (0.5 - visible) * stepSize;
        stepSize *= 0.5;
      }
      return 1.0 - smoothstep(0.12, 0.98, distance);
    }
  #endif`,ve=`
  #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && (UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS)
    {
      float transfer = saturate(dot(vHairTransmission.xyz, directLight.direction) + vHairTransmission.w);
      vec3 blocked = max(vec3(0.0), HAIR_INCIDENT - directLight.color);
      if (transfer > 0.002 && dot(blocked, vec3(1.0)) > 0.001 && directLight.visible && receiveShadow) {
        vec3 coord = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w;
        float probeDepth = vHairProbeDepth[ i ] * saturate(dot(vHairPath.xyz, directLight.direction) + vHairPath.w);
        vec2 halfTexel = 0.5 / directionalLightShadow.shadowMapSize;
        float reach = 0.5 * (hairLightReach(directionalShadowMap[ i ], coord + vec3(halfTexel, 0.0), probeDepth)
          + hairLightReach(directionalShadowMap[ i ], coord - vec3(halfTexel, 0.0), probeDepth));
        float cosine = saturate(dot(geometryNormal, directLight.direction));
        #ifdef USE_FIBER_FLOW
          float axial = clamp(dot(vFiberFlow.xyz, directLight.direction), -1.0, 1.0);
          cosine = mix(cosine, 0.64 * sqrt(max(0.0, 1.0 - axial * axial)), vFiberFlow.w);
        #endif
        reflectedLight.directDiffuse += transfer * reach * cosine * blocked * BRDF_Lambert(material.diffuseContribution);
      }
    }
  #endif
`,ye=`
  #if defined(ALPHA_TO_COVERAGE) && defined(USE_MAP) && defined(USE_ALPHATEST)
    vec2 dx = dFdx(vMapUv), dy = dFdy(vMapUv);
    vec2 diag = 0.25 * (dx + dy), anti = 0.25 * (dx - dy);
    vec4 samples = vec4(
      textureGrad(map, vMapUv - diag, 0.5 * dx, 0.5 * dy).a,
      textureGrad(map, vMapUv + anti, 0.5 * dx, 0.5 * dy).a,
      textureGrad(map, vMapUv - anti, 0.5 * dx, 0.5 * dy).a,
      textureGrad(map, vMapUv + diag, 0.5 * dx, 0.5 * dy).a);
    vec4 width = max(0.5 * fwidth(samples), vec4(0.001));
    diffuseColor.a = dot(clamp(0.5 + (samples - alphaTest) / width, 0.0, 1.0), vec4(0.25));
    if (diffuseColor.a <= 0.0) discard;
  #else
    #include <alphatest_fragment>
  #endif`;function be(e,t){let n=t.onBeforeCompile.bind(t),r=t.customProgramCacheKey();t.customProgramCacheKey=()=>r+`StrandMask`,t.onBeforeCompile=(e,t)=>{n(e,t),e.fragmentShader=e.fragmentShader.replace(`#include <alphatest_fragment>`,ye)};let i=t.onBeforeRender.bind(t);t.blendSrc=201,t.blendDst=200,t.blendSrcAlpha=200,t.blendDstAlpha=200;let a=t.blending,o=a;t.onBeforeRender=(e,n,r,...s)=>{i(e,n,r,...s);let c=(e.getRenderTarget()?.samples??0)>1,l=r.userData.skinAmbientShare===!0?5:a;t.blending=l,(t.alphaToCoverage!==c||o!==l)&&(t.alphaToCoverage=c,o=l,t.needsUpdate=!0)};let s=e.onAfterRender.bind(e);e.onAfterRender=(...e)=>{t.blending=a,s(...e)};let c=e.onBeforeShadow.bind(e);e.onBeforeShadow=(e,n,r,i,a,o,s)=>{c(e,n,r,i,a,o,s),o.alphaTest=t.alphaTest}}function xe(e){return e.alphaHash=!0,e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float _strand_porosity; varying float vStrandPorosity;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vStrandPorosity = _strand_porosity / 255.0;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vStrandPorosity;`).replace(`#include <alphahash_fragment>`,`diffuseColor.a = 1.0 - vStrandPorosity;
#include <alphahash_fragment>`)},e}function Se(e,t,n=!1,r=!1,i=!1,a=!1,o=!1,s=!1){let c={value:!1},l={value:1};if(i&&!e.transparent&&!e.alphaToCoverage&&e.blending===1){let t=e.onBeforeRender.bind(e);e.onBeforeRender=(n,r,i,...a)=>{t(n,r,i,...a),c.value=i.userData.skinAmbientShare===!0,e.userData.irisApertures&&(l.value=r.userData.pupilScale??1)}}return e.onBeforeCompile=u=>{let d=e.defines;if(d?.USE_PORE_RELIEF&&(u.uniforms.poreFrame={value:e.userData.poreFrame},u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
uniform mat4 poreFrame; varying vec3 vPorePatch;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vPorePatch = (poreFrame * vec4(position, 1.0)).xyz;`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
          varying vec3 vPorePatch;
          vec2 poreSlope(vec2 p) {
            vec3 seed = fract(floor(p).xyx * vec3(0.1031, 0.1030, 0.0973));
            seed += dot(seed, seed.yzx + 33.33);
            vec3 jitter = fract((seed.xxy + seed.yzz) * seed.zyx);
            // Each depression ends inside its cell with zero slope at the rim.
            vec2 r = (fract(p) - (0.25 + 0.50 * jitter.xy)) / (0.18 + 0.06 * jitter.z);
            r.x *= 0.90 + 0.23 * jitter.y;
            return r * pow2(max(0.0, 1.0 - dot(r, r)));
          }
          vec3 skinPoreNormal(vec3 n, vec3 viewPos, float skin) {
            vec2 cells = vPorePatch.xy * vec2(34.0, 30.0);
            vec2 du = dFdx(cells), dv = dFdy(cells);
            vec3 viewDx = dFdx(viewPos), viewDy = dFdy(viewPos);
            // Fade subpixel relief before it can shimmer as the fight camera retreats.
            float resolved = 1.0 - smoothstep(0.22, 0.60, max(length(du), length(dv)));
            float weight = resolved * (1.0 - smoothstep(0.55, 1.0, length(vPorePatch.xy))) *
              (1.0 - smoothstep(0.68, 1.0, abs(vPorePatch.z))) * smoothstep(0.08, 0.30, skin);
            if (weight <= 0.0) return n;
            const mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
            vec2 slope = poreSlope(cells) + 0.52 * transpose(turn) * poreSlope(turn * cells * 0.78 + 17.11);
            vec3 t = viewDx * dv.y - viewDy * du.y;
            float orientation = sign(du.x * dv.y - du.y * dv.x);
            t = (t - n * dot(t, n)) * orientation;
            t *= inversesqrt(max(dot(t, t), 1e-16));
            vec3 b = cross(n, t) * sign(dot(cross(viewDx, viewDy), n)) * orientation;
            return normalize(n - 0.62 * weight * (slope.x * t + slope.y * b));
          }`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
normal = skinPoreNormal(normal, -vViewPosition, vSkinScatter);`)),d?.USE_LOCAL_REFLECTOR){u.uniforms.reflectorTint={value:new b().fromArray(e.userData.reflectorTint)};let t=`varying vec4 vReflectorTransfer, vReflectorSurface;`;u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 _reflector_transfer, _reflector_surface;
`+t).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          mat3 reflectorFrame = mat3(modelViewMatrix);
          #ifdef USE_SKINNING
            #ifdef REFLECTOR_SUPPORT_JOINT
              // The reflected cheek and ear follow the head while the metal turns on its pin.
              if (_reflector_surface.w > 0.0) {
                reflectorFrame *= mat3(bindMatrixInverse * getBoneMatrix(float(REFLECTOR_SUPPORT_JOINT)) * bindMatrix);
              }
            #else
              reflectorFrame *= mat3(skinMatrix);
            #endif
          #endif
          vec3 transfer = reflectorFrame * _reflector_transfer.xyz;
          vec3 surface = reflectorFrame * _reflector_surface.xyz;
          vReflectorTransfer = 4.0 * vec4(transfer * (length(_reflector_transfer.xyz) / max(length(transfer), 1e-8)), _reflector_transfer.w);
          vReflectorSurface = vec4(surface * (length(_reflector_surface.xyz) / max(length(surface), 1e-8)), _reflector_surface.w);`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 reflectorTint;
`+t).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>
          #ifdef RE_IndirectSpecular
          if (vReflectorSurface.w > 0.0) {
            vec3 ray = reflect(-geometryViewDir, geometryNormal);
            float coverage = saturate(dot(vReflectorTransfer.xyz, ray) + vReflectorTransfer.w);
            vec3 openLight = getAmbientLightIrradiance(ambientLightColor);
            vec3 localLight = reflectorDirect + openLight;
            #if NUM_HEMI_LIGHTS > 0
              #pragma unroll_loop_start
              for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
                {
                  localLight += getHemisphereLightIrradiance(hemisphereLights[ i ], vReflectorSurface.xyz);
                  float elevation = dot(hemisphereLights[ i ].direction, ray);
                  float width = max(0.02, 2.0 * pow2(material.roughness));
                  float sky = 0.5 + 0.5 * elevation * inversesqrt(max(1e-5,
                    elevation * elevation + width * width * (1.0 - elevation * elevation)));
                  openLight += mix(hemisphereLights[ i ].groundColor, hemisphereLights[ i ].skyColor, sky);
                }
              }
              #pragma unroll_loop_end
            #endif
            #ifdef USE_ENVMAP
              vec3 donorNormal = length(vReflectorSurface.xyz) > 0.01 ? normalize(vReflectorSurface.xyz) : geometryNormal;
              localLight += getIBLIrradiance(donorNormal);
            #endif
            // Where a reflected ray meets nearby skin, its lit diffuse colour replaces the distant stage.
            radiance = mix(radiance + openLight * RECIPROCAL_PI,
              localLight * RECIPROCAL_PI * reflectorTint * vReflectorSurface.w, coverage);
          }
          #endif`)}if(a&&d?.USE_OCULAR_SKY&&(u.fragmentShader=u.fragmentShader.replace(`#include <lights_fragment_end>`,me+`
$&`)),d?.PACKED_GAZE_IRIS&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 _gaze_iris;`)),d?.USE_IRIS_DEPTH&&(u.uniforms.irisDepthRange={value:e.userData.irisDepthRange},d.USE_IRIS_APERTURE&&(u.uniforms.irisApertures={value:e.userData.irisApertures.map(e=>new T().fromArray(e))},u.uniforms.pupilScale=l),u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
varying vec4 vIrisPlane;`).replace(`#include <morphnormal_vertex>`,`#include <morphnormal_vertex>
          vec4 plane = (mod(_gaze_iris, 256.0) - 128.0) / 127.0;
          vec3 irisAxis = plane.xyz;
          if (plane.w > 0.0) {
            vec3 rest = normalize(normal), posed = normalize(objectNormal);
            vec3 turn = cross(rest, posed);
            irisAxis += cross(turn, irisAxis) + cross(turn, cross(turn, irisAxis)) / max(0.001, 1.0 + dot(rest, posed));
          }`).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          #ifdef USE_SKINNING
            irisAxis = mat3(skinMatrix) * irisAxis;
          #endif
          irisAxis = mat3(modelViewMatrix) * irisAxis;
          vIrisPlane = vec4(irisAxis / max(length(irisAxis), 1e-8), plane.w);`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
`+fe).replace(`#include <map_fragment>`,pe+M.map_fragment.replace(`vMapUv`,`(vMapUv + irisOffset)`)).replace(`#include <normal_fragment_maps>`,M.normal_fragment_maps.replaceAll(`vNormalMapUv`,`(vNormalMapUv + irisOffset)`)),u.fragmentShader=u.fragmentShader.replace(`#include <lights_physical_fragment>`,`$&
        float stroma = smoothstep(0.0, 0.12, vIrisPlane.w);
        material.specularColor *= 1.0 - stroma;
        material.specularColorBlended *= 1.0 - stroma;
        material.specularF90 *= 1.0 - stroma;`)),d?.GAZE_RIGHT_SLOT!==void 0&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
#ifndef PACKED_GAZE_IRIS
attribute vec4 _gaze_uv_shift;
#endif`).replace(`#include <uv_vertex>`,`#if defined(GAZE_RIGHT_SLOT) && defined(USE_MORPHTARGETS) && !defined(USE_INSTANCING_MORPH)
          vec4 motion = vec4(morphTargetInfluences[GAZE_RIGHT_SLOT], morphTargetInfluences[GAZE_LEFT_SLOT],
            morphTargetInfluences[RIGHT_EYE_RIGHT_SLOT], morphTargetInfluences[RIGHT_EYE_LEFT_SLOT]);
          #ifdef PACKED_GAZE_IRIS
            vec4 gazeShift = (floor(_gaze_iris / 256.0) - 128.0) / 127.0;
          #else
            vec4 gazeShift = _gaze_uv_shift;
          #endif
          vec2 offsetUv = vec2(0.0, 0.125 * dot(gazeShift, motion));
          vec2 ocularUv = uv + offsetUv;
          #define uv ocularUv
          #ifdef USE_UV2
          vec2 irisUv = uv2 + offsetUv;
          #define uv2 irisUv
          #endif
          #endif
          #include <uv_vertex>
          #ifdef uv
          #undef uv
          #endif
          #ifdef uv2
          #undef uv2
          #endif`)),s&&(d?.STRAND_WIDTH_IN_SCATTER?(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
varying float vStrandWidth;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vStrandWidth = _skin_scatter.y;`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
#define USE_FIBER_FLOW
varying float vStrandWidth; vec4 vFiberFlow;`).replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
            vec3 shaft = dFdx(vViewPosition) * dFdy(vStrandWidth) - dFdy(vViewPosition) * dFdx(vStrandWidth);
            float shaftLength = dot(shaft, shaft);
            vFiberFlow = vec4(shaft * inversesqrt(max(shaftLength, 1e-24)),
              vStrandWidth > 0.0 && shaftLength > 1e-24 ? 1.0 : 0.0);`)):(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 _fiber_flow; varying vec4 vFiberFlow;`).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
            vec3 fiberAxis = _fiber_flow.xyz;
            #ifdef USE_SKINNING
              fiberAxis = mat3(skinMatrix) * fiberAxis;
            #endif
            fiberAxis = mat3(modelViewMatrix) * fiberAxis;
            vFiberFlow = vec4(fiberAxis / max(length(fiberAxis), 1e-8), _fiber_flow.w);`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
#define USE_FIBER_FLOW
varying vec4 vFiberFlow;`)),u.fragmentShader=u.fragmentShader.replace(`#include <lights_fragment_end>`,`$&
`+le),i||(u.fragmentShader=u.fragmentShader.replace(`#include <lights_physical_pars_fragment>`,L))),d?.USE_RIM_OCCLUSION&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 _rim_occlusion; varying vec4 vRimOcclusion;`).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          vec3 occlusionAxis = _rim_occlusion.xyz;
          #ifdef USE_SKINNING
            occlusionAxis = mat3(skinMatrix) * occlusionAxis;
          #endif
          occlusionAxis = mat3(modelViewMatrix) * occlusionAxis;
          occlusionAxis *= length(_rim_occlusion.xyz) / max(length(occlusionAxis), 1e-8);
          vRimOcclusion = 2.0 * vec4(occlusionAxis, _rim_occlusion.w);`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec4 vRimOcclusion;`)),o&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute float _rim_weight; varying float vRimWeight;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vRimWeight = _rim_weight;`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vRimWeight;`)),d?.POSE_ATTACK_SLOT!==void 0&&(d.USE_ORAL_APERTURE&&(u.uniforms.oralLiningReflectance={value:new b().fromArray(e.userData.oralLiningReflectance)}),d.USE_EVERTED_LIP&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 _everted_lip; varying vec4 vEvertedLip;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
            vEvertedLip = vec4(0.0);
            #if defined(USE_MORPHTARGETS) && !defined(USE_INSTANCING_MORPH)
              float exposed = _everted_lip.a * saturate(morphTargetInfluences[POSE_HURT_SLOT]);
              vEvertedLip = vec4(_everted_lip.rgb * exposed, exposed);
            #endif`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec4 vEvertedLip;`).replace(`#include <color_fragment>`,`#include <color_fragment>
            diffuseColor.rgb = diffuseColor.rgb * (1.0 - vEvertedLip.a) + diffuse * vEvertedLip.rgb;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
            if (vEvertedLip.a > 0.0) normal = normalize(mix(normal, nonPerturbedNormal, 0.82 * vEvertedLip.a));`).replace(`#include <clearcoat_normal_fragment_maps>`,`#include <clearcoat_normal_fragment_maps>
            #ifdef USE_CLEARCOAT_NORMALMAP
              if (vEvertedLip.a > 0.0) clearcoatNormal = normalize(mix(clearcoatNormal, nonPerturbedNormal, 0.82 * vEvertedLip.a));
            #endif`)),u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 POSE_VISIBILITY; varying float vPoseVisibility;
#ifdef USE_ORAL_APERTURE
attribute vec4 _oral_aperture; varying float vOralLightLimit;
#endif`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
          vPoseVisibility = POSE_VISIBILITY.x;
          #ifdef USE_ORAL_APERTURE
            vOralLightLimit = _oral_aperture.x;
          #endif
          #if defined(USE_MORPHTARGETS) && !defined(USE_INSTANCING_MORPH)
            vec3 weights = vec3(morphTargetInfluences[POSE_ATTACK_SLOT], morphTargetInfluences[POSE_HURT_SLOT],
              morphTargetInfluences[POSE_SMILE_SLOT]);
            vPoseVisibility += dot(weights, POSE_VISIBILITY.yzw - vec3(POSE_VISIBILITY.x));
            #ifdef USE_ORAL_APERTURE
              vOralLightLimit += dot(weights, _oral_aperture.yzw - vec3(_oral_aperture.x));
            #endif
          #endif`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vPoseVisibility;
#ifdef USE_ORAL_APERTURE
uniform vec3 oralLiningReflectance; varying float vOralLightLimit;
#endif`).replace(`#include <aomap_fragment>`,`float poseAO = saturate(vPoseVisibility);
          #ifdef USE_ORAL_APERTURE
            // Cap light leaking through a slit smaller than the stage light disc.
            float oralLimit = saturate(vOralLightLimit);
            // The lining returns diffuse colour, while the blocked part contributes no enamel highlight.
            reflectedLight.directDiffuse *= mix(oralLiningReflectance, vec3(1.0), oralLimit);
            reflectedLight.indirectDiffuse *= mix(oralLiningReflectance, vec3(1.0), poseAO);
            reflectedLight.directSpecular *= oralLimit;
            #ifdef USE_CLEARCOAT
              clearcoatSpecularDirect *= oralLimit;
            #endif
          #else
            reflectedLight.indirectDiffuse *= poseAO;
          #endif
          #ifdef USE_CLEARCOAT
            clearcoatSpecularIndirect *= poseAO;
          #endif
          #if defined(USE_ENVMAP) && defined(STANDARD)
            reflectedLight.indirectSpecular *= computeSpecularOcclusion(
              saturate(dot(geometryNormal, geometryViewDir)), poseAO, material.roughness);
          #endif
          #include <aomap_fragment>`)),i){u.uniforms.writeAmbientShare=c,d?.USE_BOUNCE_DONOR&&(u.uniforms.bounceDonorRange={value:e.userData.bounceDonorRange}),u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
          #ifdef USE_SHADOW_FRAME
            attribute vec4 _shadow_frame;
          #endif
          #ifdef USE_SKIN_BOUNCE
            #ifdef USE_BOUNCE_DONOR
              attribute vec4 _skin_bounce_donor;
              uniform float bounceDonorRange;
            #else
              attribute vec4 _skin_bounce;
            #endif
            varying vec4 vSkinBounce;
          #endif`).replace(`#include <morphnormal_vertex>`,`#include <morphnormal_vertex>
          #ifdef USE_SHADOW_FRAME
            vec4 q = normalize(_shadow_frame);
            vec3 fittedSkinNormal = objectNormal + 2.0 * cross(q.xyz, cross(q.xyz, objectNormal) + q.w * objectNormal);
          #endif`).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          #if defined(USE_SHADOW_FRAME) && defined(USE_SKINNING)
            fittedSkinNormal = mat3(skinMatrix) * fittedSkinNormal;
          #endif
          #ifdef USE_SKIN_BOUNCE
            #ifdef USE_BOUNCE_DONOR
              // Each unnormalized uint16 holds a signed lobe coefficient and a signed donor component.
              vec4 bounce = (floor(_skin_bounce_donor / 256.0) - 128.0) / 127.0;
              vec4 donor = (mod(_skin_bounce_donor, 256.0) - 128.0) / 127.0;
              vec3 donorDirection = donor.xyz;
              #ifdef USE_SKINNING
                donorDirection = mat3(skinMatrix) * donorDirection;
              #endif
              vec3 donorWorldOffset = mat3(modelMatrix) * donorDirection;
              donorWorldOffset *= bounceDonorRange * length(donor.xyz) / max(length(donorWorldOffset), 1e-8);
              float donorWeight = donor.w;
            #else
              vec4 bounce = _skin_bounce;
            #endif
            vec3 lobe = bounce.xyz;
            #ifdef USE_SKINNING
              lobe = mat3(skinMatrix) * lobe;
            #endif
            lobe = mat3(modelViewMatrix) * lobe;
            vSkinBounce = vec4(lobe * (length(bounce.xyz) / max(length(lobe), 1e-8)), bounce.w) * 0.125;
          #endif`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
        #ifdef USE_SKIN_BOUNCE
          varying vec4 vSkinBounce;
        #endif`),d?.USE_CHEEK_THICKNESS&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
varying float vCheekThickness;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vCheekThickness = _skin_scatter.y;`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vCheekThickness;`)),d?.SKIN_PIGMENT_IN_SCATTER&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vSkinPigmentGain;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
            // Byte 128 is neutral. The three spare channels carry a linear RGB multiplier.
            vSkinPigmentGain = 1.0 + (_skin_scatter.yzw * 255.0 - 128.0) / 127.0;`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vSkinPigmentGain;`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb *= vSkinPigmentGain;`));let t=d?.IRIS_SLOPE_VARIANCE?ue.replace(`(surfaceIrradiance + skinDiffuseOffset)`,`(surfaceIrradiance + directLight.color * irisDiffuseOffset(directLight.direction, geometryNormal) + skinDiffuseOffset)`):ue;u.fragmentShader=u.fragmentShader.replace(`#include <lights_physical_pars_fragment>`,t),u.fragmentShader=u.fragmentShader.replace(`#include <aomap_fragment>`,`$&
`+de),u.vertexShader=u.vertexShader.replace(`#include <shadowmap_vertex>`,se).replace(`#include <common>`,`#include <common>
          attribute vec4 _skin_scatter;
          varying float vSkinScatter;
          #ifdef USE_SHADOW_BIAS_SCALE
            #ifdef LID_BLINK_SLOT
              attribute vec4 _lid_lighting;
              #define _shadow_bias_scale vec2(mod(_lid_lighting.x, 256.0) / 255.0, 0.0)
              // Each float holds three signed direction bytes. Axis length encodes coverage.
              vec3 lidConeAxis(float code) {
                return (mod(floor(code / vec3(1.0, 256.0, 65536.0)), 256.0) - 128.0) / 127.0;
              }
            #else
              attribute vec2 _shadow_bias_scale;
            #endif
            varying float vShadowBiasScale;
          #endif`+oe).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vSkinScatter = _skin_scatter.x;
#ifdef USE_SHADOW_BIAS_SCALE
vShadowBiasScale = _shadow_bias_scale.x;
#endif`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vSkinScatter; uniform bool writeAmbientShare;
#ifdef USE_SHADOW_BIAS_SCALE
varying float vShadowBiasScale;
#endif`+oe).replace(`#include <premultiplied_alpha_fragment>`,`#include <premultiplied_alpha_fragment>
          if (writeAmbientShare) {
            vec3 ambient = reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular;
            #ifdef USE_SHEEN
              ambient += sheenSpecularIndirect;
            #endif
            #ifdef USE_CLEARCOAT
              ambient = ambient * (1.0 - material.clearcoat * Fcc) + material.clearcoat * clearcoatSpecularIndirect;
            #endif
            // Project the indirect RGB onto the final RGB: the least-squares fit in one channel.
            float share = clamp(dot(ambient, outgoingLight) / max(dot(outgoingLight, outgoingLight), 1e-8), 0.0, 1.0);
            gl_FragColor.a = mix(1.0, share, smoothstep(0.0, 0.18, vSkinScatter));
          }`).replace(`#include <shadowmap_pars_fragment>`,`#include <shadowmap_pars_fragment>
`+ce)}if(a&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
          attribute vec4 _cavity_cone;
          varying vec4 vCavityCone;
          #ifdef LID_BLINK_SLOT
            varying vec4 vNextLidCone;
            varying vec4 vLidLightMix;
            #ifdef USE_LID_CURVATURE
              varying vec3 vLidUp;
            #endif
          #endif`).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          vec4 aperture = _cavity_cone;
          #ifdef LID_BLINK_SLOT
            vNextLidCone = vec4(0.0, 0.0, 1.0, -1.0);
            vLidLightMix = vec4(0.0, 1.0, 0.0, 0.0);
            #ifdef USE_LID_CURVATURE
              // The fitted opening narrows faster vertically than along the lash line.
              vec3 lidUp = vec3(0.0, 1.0, 0.0);
              #ifdef USE_SKINNING
                lidUp = mat3(skinMatrix) * lidUp;
              #endif
              vLidUp = normalize(mat3(modelViewMatrix) * lidUp);
              vLidLightMix.zw = 2.0 * _skin_scatter.yz;
            #endif
            #if defined(USE_MORPHTARGETS) && !defined(USE_INSTANCING_MORPH)
              float blink = morphTargetInfluences[LID_BLINK_SLOT];
              if (uv.y < 0.496 && blink > 0.0) {
                // The two measured poses are 50% and 85% closed. Interpolate the
                // light passing through each opening, since their axes can diverge.
                vec2 cuts = (mod(floor(_lid_lighting.w / vec2(1.0, 256.0)), 256.0) - 128.0) / 127.0;
                vec2 fill = mod(floor(_lid_lighting.x / vec2(256.0, 65536.0)), 256.0) / 255.0;
                vec4 halfClosed = vec4(lidConeAxis(_lid_lighting.y), cuts.x);
                vec4 nextCone = halfClosed;
                float blend = 2.0 * blink;
                float indirect = mix(1.0, fill.x, min(blend, 1.0));
                if (blink > 0.5) {
                  aperture = halfClosed;
                  #ifdef USE_LID_CURVATURE
                    vLidLightMix.zw = 2.0 * _skin_scatter.zw;
                  #endif
                  nextCone = vec4(lidConeAxis(_lid_lighting.z), cuts.y);
                  blend = min((blink - 0.5) / 0.35, 1.0);
                  indirect = mix(fill.x, fill.y, blend);
                }
                vec3 nextAxis = nextCone.xyz;
                #ifdef USE_SKINNING
                  nextAxis = mat3(skinMatrix) * nextAxis;
                #endif
                vNextLidCone = vec4(normalize(mat3(modelViewMatrix) * nextAxis) * length(nextCone.xyz), nextCone.w);
                vLidLightMix.xy = vec2(blend, indirect);
              }
            #endif
          #endif
          vec3 apertureAxis = aperture.xyz;
          #ifdef USE_SKINNING
            apertureAxis = mat3(skinMatrix) * apertureAxis;
          #endif
          vCavityCone = vec4(normalize(mat3(modelViewMatrix) * apertureAxis), aperture.w);
          #ifdef OCULAR_APERTURE_WIDTH
            vCavityCone.xyz *= length(aperture.xyz);
          #endif`),u.fragmentShader=u.fragmentShader.replace(`#include <uv_pars_fragment>`,`#include <uv_pars_fragment>
        varying vec4 vCavityCone;
        #ifdef OCULAR_APERTURE_WIDTH
          // Globe UVs occupy the top half of the corneal atlas. The fitted cone
          // stores partial occlusion in its axis length, with 0.015 for an open socket.
          float ocularCoverage(vec4 cone) {
            return clamp((length(cone.xyz) - 0.015) / 0.985, 0.0, 1.0);
          }
          float ocularVisibility(vec4 cone, vec3 direction, float verticalPenalty) {
            float cosine = dot(normalize(cone.xyz), direction);
            float lobe = smoothstep(cone.w - OCULAR_APERTURE_WIDTH, cone.w + OCULAR_APERTURE_WIDTH, cosine - verticalPenalty);
            return mix(1.0, lobe, ocularCoverage(cone));
          }
          #ifdef LID_BLINK_SLOT
            varying vec4 vNextLidCone;
            varying vec4 vLidLightMix;
            #ifdef USE_LID_CURVATURE
              varying vec3 vLidUp;
            #endif
          #endif
        #endif
        #ifdef USE_APERTURE_DIFFUSION
        // Measure the shadow-edge gradient per world unit on the actual surface.
        // Filter diffuse visibility over a small patch of skin in each colour channel.
        vec3 diffuseApertureVisibility(vec3 lightDirection, vec3 positionVS) {
          float cutoff = vCavityCone.w;
          float margin = dot(normalize(vCavityCone.xyz), lightDirection) - cutoff;
          vec3 dx = dFdx(positionVS), dy = dFdy(positionVS), area = cross(dx, dy);
          vec3 gradient = (dFdx(margin) * cross(dy, area) + dFdy(margin) * cross(area, dx))
            / max(dot(area, area), 1e-23);
          vec3 span = clamp(length(gradient) * vec3(0.0026, 0.0013, 0.0008), vec3(0.055), vec3(0.92));
          return mix(vec3(1.0), smoothstep(-span, span, vec3(margin)), smoothstep(-1.0, -0.85, cutoff));
        }
        #endif
        float apertureVisibility(vec3 lightDirection) {
          #ifdef OCULAR_APERTURE_WIDTH
            if (vClearcoatMapUv.y < 0.496) {
              vec2 penalty = vec2(0.0);
              #ifdef USE_LID_CURVATURE
                float height = dot(normalize(vLidUp), lightDirection);
                penalty = vLidLightMix.zw * (height * height);
              #endif
              float visible = ocularVisibility(vCavityCone, lightDirection, penalty.x);
              #ifdef LID_BLINK_SLOT
                if (vLidLightMix.x > 0.0) {
                  visible = mix(visible, ocularVisibility(vNextLidCone, lightDirection, penalty.y), vLidLightMix.x);
                }
              #endif
              return visible;
            }
          #endif
          float cutoff = vCavityCone.w;
          float cosine = dot(normalize(vCavityCone.xyz), lightDirection);
          return mix(1.0, smoothstep(cutoff - 0.055, min(1.0, cutoff + 0.055), cosine),
                     smoothstep(-1.0, -0.85, cutoff));
        }`)),d?.USE_HAIR_TRANSMISSION&&(u.uniforms.hairProbeLength={value:e.userData.hairProbeLength},u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
          uniform float hairProbeLength;
          attribute vec4 _hair_transmission;
          attribute vec4 _hair_path;
          vec4 rotateHairLobe(mat3 frame, vec4 lobe) {
            vec3 axis = frame * lobe.xyz;
            return vec4(axis * (length(lobe.xyz) / max(length(axis), 1e-8)), lobe.w);
          }`+ge).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          mat3 hairFrame = mat3(modelViewMatrix);
          #ifdef USE_SKINNING
            hairFrame *= mat3(skinMatrix);
          #endif
          vHairTransmission = rotateHairLobe(hairFrame, _hair_transmission);
          vHairPath = rotateHairLobe(hairFrame, _hair_path);`).replace(`#include <project_vertex>`,`#include <project_vertex>
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            #pragma unroll_loop_start
            for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
              vHairProbeDepth[ i ] = hairProbeLength * length(transpose(mat3(directionalShadowMatrix[ i ]))[2]);
              #ifndef USE_REVERSED_DEPTH_BUFFER
                vHairProbeDepth[ i ] *= -1.0;
              #endif
            }
            #pragma unroll_loop_end
          #endif`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
`+ge+_e)),d?.USE_DIFFUSION_NORMAL&&(u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
          attribute vec4 _diffusion_normal;
          varying vec4 vDiffusionNormal;`).replace(`#include <morphnormal_vertex>`,`#include <morphnormal_vertex>
          vec3 diffusionAxis = _diffusion_normal.xyz;
          #if defined(USE_MORPHNORMALS)
            vec3 restNormal = normalize(normal);
            vec3 posedNormal = normalize(objectNormal);
            vec3 turn = cross(restNormal, posedNormal);
            diffusionAxis += cross(turn, diffusionAxis)
              + cross(turn, cross(turn, diffusionAxis)) / max(0.001, 1.0 + dot(restNormal, posedNormal));
          #endif`).replace(`#include <skinnormal_vertex>`,`#include <skinnormal_vertex>
          #ifdef USE_SKINNING
            diffusionAxis = mat3(skinMatrix) * diffusionAxis;
          #endif
          diffusionAxis = normalMatrix * diffusionAxis;
          diffusionAxis *= length(_diffusion_normal.xyz) / max(1e-8, length(diffusionAxis));
          vDiffusionNormal = vec4(diffusionAxis, _diffusion_normal.w);`),u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec4 vDiffusionNormal;
        const vec3 diffusionChannels = vec3(0.90, 0.60, 0.40);`)),i||a||d?.USE_HAIR_TRANSMISSION||d?.USE_LOCAL_REFLECTOR){let e=i?he:M.lights_fragment_begin;if(d?.USE_LOCAL_REFLECTOR&&(e=`vec3 reflectorDirect = vec3(0.0);
`+e.replaceAll(`RE_Direct( directLight,`,`reflectorDirect += directLight.color * max(dot(vReflectorSurface.xyz, directLight.direction), 0.0);
$&`)),d?.USE_HAIR_TRANSMISSION){let t=a?`(directionalLight.color * apertureVisibility(directLight.direction))`:`directionalLight.color`;e=e.replace(/(getDirectionalLightInfo\([^;]+;[\s\S]*?)(RE_Direct\( directLight)/,`$1`+ve.replace(`HAIR_INCIDENT`,t)+`$2`)}u.fragmentShader=u.fragmentShader.replace(`#include <lights_fragment_begin>`,a?e.replace(/get(?:Directional|Spot|Point)LightInfo\([^;\n]*\);/g,`$&
 directLight.color *= apertureVisibility(directLight.direction);`):e)}n&&(u.uniforms.uTime=t.uTime,u.uniforms.uSway=t.uSway,u.vertexShader=u.vertexShader.replace(`#include <common>`,`#include <common>
uniform float uTime; uniform vec4 uSway;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
          { float k = 1.0 - uv.y; k *= k;
            float ph = position.x * 31.0 + position.z * 47.0 + position.y * 13.0;
            transformed += k * (uSway.xyz + uSway.w * vec3(sin(uTime * 3.1 + ph), 0.35 * sin(uTime * 4.3 + ph * 1.7), cos(uTime * 2.6 + ph * 1.3))); }`)),u.uniforms.uFlash=t.uFlash,u.uniforms.uRim=t.uRim,u.uniforms.uRimPow=t.uRimPow,u.uniforms.uGlow=t.uGlow,u.uniforms.uGray=t.uGray,u.uniforms.uWet=t.uWet,u.fragmentShader=u.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 uFlash; uniform vec3 uRim; uniform float uRimPow; uniform float uGlow; uniform float uGray; uniform float uWet;`).replace(`#include <emissivemap_fragment>`,(d?.USE_IRIS_DEPTH?M.emissivemap_fragment.replace(`vEmissiveMapUv`,`(vEmissiveMapUv + irisOffset)`):`#include <emissivemap_fragment>`)+`
 totalEmissiveRadiance *= uGlow;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
        float wSkin = 0.0;
        ${r?`{
          vec3 c = diffuseColor.rgb;
          float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = mx > 1e-4 ? (mx - mn) / mx : 0.0, gr = c.g / max(c.r, 1e-4);
          // skin: warm, r > g > b, neither as grey as cloth in shadow nor as pure as dyed orange
          wSkin = smoothstep(0.36, 0.5, sat) * (1.0 - smoothstep(0.82, 0.92, sat)) * smoothstep(0.07, 0.16, mx)
                * smoothstep(0.3, 0.38, gr) * (1.0 - smoothstep(0.68, 0.78, gr)) * step(c.b, c.g);
          float leather = 1.0 - smoothstep(0.02, 0.07, mx);
          float cloth = smoothstep(0.55, 0.8, sat) * smoothstep(0.07, 0.18, mx) * (1.0 - wSkin);
          #ifndef USE_ROUGHNESSMAP
          roughnessFactor = mix(roughnessFactor, 0.86, cloth);        // dyed cloth soaks the light up
          roughnessFactor = mix(roughnessFactor, 0.4, wSkin * 0.85);   // wet skin: a tight highlight
          roughnessFactor = mix(roughnessFactor, 0.34, leather * 0.85); // black leather and rubber: glossy
          #endif
          diffuseColor.rgb *= 1.0 - 0.3 * uWet * cloth;                // soaked cloth goes darker
        }`:``}
        roughnessFactor *= 1.0 - 0.5 * uWet;                           // water on everything: tighter, brighter highlights`).replace(`#include <opaque_fragment>`,`
        {
          vec3 rv = normalize(vViewPosition);
          float ndv = clamp(dot(normalize(normal), rv), 0.0, 1.0);
          float rim = pow(1.0 - ndv, uRimPow);
          ${o?`rim *= vRimWeight;`:``}
          #ifdef USE_ORAL_APERTURE
            rim *= saturate(vOralLightLimit);
          #endif
          ${a&&d?.USE_OCULAR_SKY?`
          #if defined(USE_CLEARCOATMAP) && defined(RE_IndirectSpecular)
            // The tear film already reflects the stage lights at grazing angles.
            rim *= 1.0 - filmMask;
          #endif`:``}
          ${a?`float rimOcclusion = smoothstep(-0.20, 0.96, vCavityCone.w);
            #ifdef OCULAR_APERTURE_WIDTH
              if (vClearcoatMapUv.y < 0.496) {
                rimOcclusion *= ocularCoverage(vCavityCone);
                #ifdef LID_BLINK_SLOT
                  float nextRim = smoothstep(-0.20, 0.96, vNextLidCone.w) * ocularCoverage(vNextLidCone);
                  rimOcclusion = mix(rimOcclusion, nextRim, vLidLightMix.x);
                #endif
              }
            #endif
            rim *= 1.0 - rimOcclusion;`:``}
          float edgeVisibility = 1.0;
          float ambientSkinVisibility = 1.0;
          #ifdef USE_RIM_OCCLUSION
            // At grazing angles the reflected ray can point into the fighter's neck.
            vec3 edgeRay = reflect(-rv, normalize(normal));
            edgeVisibility -= saturate(dot(vRimOcclusion.xyz, edgeRay) + vRimOcclusion.w);
            // Cosine-weighted mean direction of the hemisphere for the broad skin response.
            ambientSkinVisibility -= saturate((2.0 / 3.0) * dot(vRimOcclusion.xyz, normalize(normal)) + vRimOcclusion.w);
          #endif
          outgoingLight += uRim * rim * edgeVisibility;
          // The cheek and chin still receive diffuse skin lighting. Their measured
          // thickness attenuates the extra grazing light used for thin tissue.
          #ifdef USE_CHEEK_THICKNESS
            wSkin *= 1.0 - vCheekThickness;
          #endif
          // light that entered the skin comes back out red where the surface turns away
          outgoingLight += wSkin * diffuseColor.rgb * vec3(1.0, 0.3, 0.18) * pow(1.0 - ndv, 2.0) * (0.25 * ambientSkinVisibility + dot(outgoingLight, vec3(0.5)));
          outgoingLight += uFlash * (0.1 + 0.9 * pow(1.0 - ndv, 1.6));   // flashes light the silhouette, they do not bleach the body
          // degenerate tangent frames (cap poles, card edges) can produce NaN / fireflies that bloom smears across the frame
          if (any(isnan(outgoingLight)) || any(isinf(outgoingLight))) outgoingLight = vec3(0.0);
          outgoingLight = min(outgoingLight, vec3(6.0));
          // (grayed out, not blacked out: the stage is dark while time runs back, and a figure at half its own brightness on
          // top of that read as a black ghost - it keeps its shading and a floor of light, as pale stone)
          { float lum = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); outgoingLight = mix(outgoingLight, (lum * 1.15 + 0.07) * vec3(0.8, 0.87, 0.97), uGray); }
        }
        #include <opaque_fragment>`),a&&d?.USE_OCULAR_SKY&&(u.fragmentShader=u.fragmentShader.replace(`#include <aomap_fragment>`,M.aomap_fragment.replace(`reflectedLight.indirectDiffuse *= ambientOcclusion;`,`$&
            #ifdef LID_BLINK_SLOT
              reflectedLight.indirectDiffuse *= vLidLightMix.y;
            #endif`).replace(`clearcoatSpecularIndirect *= ambientOcclusion;`,`#if defined(USE_CLEARCOATMAP) && defined(RE_IndirectSpecular)
             clearcoatSpecularIndirect *= mix(ambientOcclusion, 1.0, filmMask);
           #else
             clearcoatSpecularIndirect *= ambientOcclusion;
           #endif`)))},e.customProgramCacheKey=()=>(n?`fighterSway`:r?`fighterWorn`:`fighter`)+(i?`Skin`:``)+(a?`Cavity`:``)+(o?`RimWeight`:``)+(s?`FiberFlow`:``),e}var Ce=class{d;bind=[];parts=new Map;mats=new Map;tails=[];uniforms={uFlash:{value:new C(0,0,0)},uRim:{value:new C(.25,.4,.6)},uRimPow:{value:3},uGlow:{value:1},uGray:{value:0},uWet:{value:0},uTime:{value:0},uSway:{value:new T(0,0,0,.004)}};faceMat=null;faces={};faceRig=null;constructor(e){this.d=e;let t=N,n=this.bind;for(let e=0;e<31;e++)n.push(new b);let r=e.ankleH+e.shin+e.thigh+e.hipDrop;n[t.hips].set(0,r,0),n[t.spine].set(0,r+e.hipToSpine,0),n[t.chest].set(0,r+e.hipToSpine+e.spineToChest,0),n[t.neck].copy(n[t.chest]).add(new b(0,e.chestToNeck,0)),n[t.head].copy(n[t.neck]).add(new b(0,e.neckLen,0));for(let i of[-1,1]){let a=i<0?t.uaL:t.uaR,o=i<0?t.faL:t.faR,s=i<0?t.hL:t.hR;n[a].set(0,n[t.chest].y+e.shoulderY,i*e.shoulderZ),n[o].copy(n[a]).add(new b(0,-e.upperArm,0)),n[s].copy(n[o]).add(new b(0,-e.foreArm,0));let c=i<0?t.thL:t.thR,l=i<0?t.shL:t.shR,u=i<0?t.ftL:t.ftR;n[c].set(0,r-e.hipDrop,i*e.hipZ),n[l].copy(n[c]).add(new b(0,-e.thigh,0)),n[u].copy(n[l]).add(new b(0,-e.shin,0)),n[i<0?t.clL:t.clR].set(0,n[t.chest].y+e.shoulderY-.035,i*.035),n[i<0?t.dlL:t.dlR].copy(n[a]),n[i<0?t.elL:t.elR].copy(n[o]),n[i<0?t.fwL:t.fwR].copy(n[o]),n[i<0?t.knL:t.knR].copy(n[l]),n[i<0?t.toeL:t.toeR].set(.135,.03,n[u].z),P(e,i,n[i<0?t.spL:t.spR],new b),n[i<0?t.spL:t.spR].add(n[t.chest])}}mat(e,t,n=!1){return Se(t,this.uniforms,n),this.mats.set(e,t),t}add(e,t){if(!this.mats.has(e))throw Error(`unknown material `+e);let n=this.parts.get(e);n||(n=[],this.parts.set(e,n));for(let e of Object.keys(t.attributes))[`position`,`normal`,`uv`,`skinIndex`,`skinWeight`].includes(e)||t.deleteAttribute(e);n.push(t)}w1(e){return()=>[e,1,0,0]}w2(e,t,n,r=.06){return i=>{let a=x.smoothstep(i,n-r,n+r);return[e,a,t,1-a]}}wArm(e,t=.06,n=.5){let r=N,i=e<0,a=x.smoothstep,o=i?r.clL:r.clR,s=i?r.dlL:r.dlR,c=i?r.uaL:r.uaR,l=i?r.elL:r.elR,u=i?r.faL:r.faR,d=i?r.fwL:r.fwR,f=this.bind[c].y,p=this.bind[u].y,m=this.bind[i?r.hL:r.hR].y,h=i?.5:0;return(e,i)=>{if(e>f-.02){let t=a(e,f-.02,f+.05)*.9;return[o,t,s,1-t]}if(i!==void 0&&n>0&&e>f-.15){let t=Math.max(0,Math.cos((i-h)*Math.PI*2))*a(e,f-.15,f-.04)*n;if(t>.02)return[r.chest,t,s,1-t]}if(e>p+t){let t=a(e,f-.2,f-.02);return[s,t,c,1-t]}if(e>p){let n=a(e,p,p+t);return[c,n,l,1-n]}if(e>p-t){let n=a(e,p,p-t);return[u,n,l,1-n]}let g=x.clamp((p-t-e)/(p-t-m),0,1);return[d,g,u,1-g]}}wLeg(e,t=.085){let n=N,r=e<0,i=x.smoothstep,a=r?n.thL:n.thR,o=r?n.knL:n.knR,s=r?n.shL:n.shR,c=this.bind[a].y,l=this.bind[s].y;return e=>{if(e>c-.04){let t=i(e,c-.04,c+.05)*.6;return[n.hips,t,a,1-t]}if(e>l){let n=i(e,l,l+t);return[a,n,o,1-n]}if(e>l-t){let n=i(e,l,l-t);return[s,n,o,1-n]}return[s,1,0,0]}}wTorso(e=.07){let t=N,n=this.bind[t.spine].y,r=this.bind[t.chest].y;return i=>{if(i<(n+r)/2){let r=x.smoothstep(i,n-e,n+e);return[t.spine,r,t.hips,1-r]}let a=x.smoothstep(i,r-e,r+e);return[t.chest,a,t.spine,1-a]}}tube(e,t){let n=t.seg??4,r=t.radial??20,i=t.sq??2,a=t.rings,s=[],c=e=>a[Math.max(0,Math.min(a.length-1,e))];for(let e=0;e<a.length-1;e++)for(let t=0;t<n;t++){let r=t/n,i=c(e-1),a=c(e),o=c(e+1),l=c(e+2);s.push({y:a.y+(o.y-a.y)*r,rx:Math.max(.001,ne(i.rx,a.rx,o.rx,l.rx,r)),rz:Math.max(.001,ne(i.rz,a.rz,o.rz,l.rz,r)),cx:ne(i.cx??0,a.cx??0,o.cx??0,l.cx??0,r),cz:ne(i.cz??0,a.cz??0,o.cz??0,l.cz??0,r)})}let l=a[a.length-1];s.push({y:l.y,rx:l.rx,rz:l.rz,cx:l.cx??0,cz:l.cz??0});let u=(e,t,n)=>{let r=[];for(let[i,a]of[[.4,.9],[.72,.68],[.92,.38],[1,.02]])r.push({y:e.y+(n?1:-1)*t*i,rx:e.rx*a,rz:e.rz*a,cx:e.cx,cz:e.cz});return r};t.capTop&&s.unshift(...u(s[0],t.capTop,!0).reverse()),t.capBottom&&s.push(...u(s[s.length-1],t.capBottom,!1));let d=!t.arc&&!t.arcFn,f=t.grow??0,p=r+1,m=s.length*p,g=new Float32Array(m*3),_=new Float32Array(m*2),v=new Uint16Array(m*4),x=new Float32Array(m*4),[S,C,w,T]=t.uv??[0,0,1,1],D=s[0].y,O=s[s.length-1].y,k=(e,t)=>{v[e*4]=t[0],v[e*4+1]=t[2],x[e*4]=t[1],x[e*4+1]=t[3],v[e*4+2]=t[4]??0,x[e*4+2]=t[4]===void 0?0:t[5]??0};for(let e=0;e<s.length;e++){let n=s[e],a=(D-n.y)/(D-O||1),[o,c]=t.arcFn?t.arcFn(a):t.arc??[0,1];for(let s=0;s<p;s++){let l=o+(c-o)*s/r,u=t.weights(n.y,l),d=-Math.PI/2+l*Math.PI*2,m=Math.cos(d),h=Math.sin(d);i!==2&&(m=Math.sign(m)*Math.abs(m)**(2/i),h=Math.sign(h)*Math.abs(h)**(2/i));let v=t.bulge?t.bulge(l,a):1,y=e*p+s,b=(n.rx*v+f)*m,x=(n.rz*v+f)*h;if(g[y*3]=n.cx+b,g[y*3+1]=n.y,g[y*3+2]=n.cz+x,t.push){let e=t.push(l,a);g[y*3]+=e[0],g[y*3+1]+=e[1],g[y*3+2]+=e[2]}_[y*2]=S+(w-S)*l,_[y*2+1]=1-(C+(T-C)*a),k(y,u)}}let A=[],j=s.map(e=>(D-e.y)/(D-O||1)),M=e=>t.arcFn?t.arcFn(e):t.arc??[0,1],ee=(e,t)=>((e-t)%1+1.5)%1-.5,te=new b,N=new b,P=(e,t,n,i)=>{let[a,o]=M(j[e]),s=((t-a)%1+1)%1/(o-a)*r;s=d?(s%r+r)%r:Math.max(0,Math.min(r-1e-4,s));let c=Math.floor(s),l=s-c,u=(e*p+c)*3,f=u+3;return n.set(i[u]+(i[f]-i[u])*l,i[u+1]+(i[f+1]-i[u+1])*l,i[u+2]+(i[f+2]-i[u+2])*l)},re=e=>(t,n,r)=>{let i=0;for(;i<s.length-2&&j[i+1]<n;)i++;let a=Math.max(0,Math.min(1,(n-j[i])/(j[i+1]-j[i]||1)));return P(i,t,te,e),P(i+1,t,N,e),r.copy(te).lerp(N,a)},F=new Int8Array(m).fill(-1),ie=(e,t)=>{let[n,i]=M(j[e]);return n+(i-n)*t/r};if(t.holes)for(let e=0;e<s.length;e++)for(let n=0;n<p;n++){let r=ie(e,n),i=j[e];t.holes.forEach((t,a)=>{let o=ee(r,t.u)/t.ru,s=(i-t.t)/t.rt;o*o+s*s<1&&(F[e*p+n]=a)})}let ae=new Uint8Array(m);for(let e=0;e<s.length-1;e++)for(let n=0;n<r;n++){let r=e*p+n,i=r+1,a=r+p,o=a+1;t.holes&&F[r]>=0&&F[r]===F[i]&&F[r]===F[a]&&F[r]===F[o]||(ae[r]=ae[i]=ae[a]=ae[o]=1,t.inward?A.push(r,a,i,i,a,o):A.push(r,i,a,i,o,a))}if(t.holes){let e=re(g.slice()),n=new b;for(let r=0;r<s.length;r++)for(let i=0;i<p;i++){let a=r*p+i,o=F[a];if(o<0||!ae[a])continue;let s=t.holes[o],c=ee(ie(r,i),s.u)/s.ru,l=(j[r]-s.t)/s.rt,u=Math.hypot(c,l)||1e-6,d=s.u+c/u*s.ru,f=s.t+l/u*s.rt;e(d,f,n),g[a*3]=n.x,g[a*3+1]=n.y,g[a*3+2]=n.z,_[a*2]=S+(w-S)*d,_[a*2+1]=1-(C+(T-C)*f),k(a,t.weights(n.y,d))}}let oe=re(g);for(let n of t.holes??[]){if(!n.rim||t.inward)continue;let r=[],i=[];for(let e=0;e<56;e++){let t=e/56*Math.PI*2,a=n.u+Math.cos(t)*n.ru*1.01,o=n.t+Math.sin(t)*n.rt*1.01;r.push(oe(a,o,new b)),i.push(a)}let a=[],s=[],c=[],l=[],u=[],d=new b,f=new b,p=new b,m=new b;m.set(0,0,0);for(let e of r)m.add(e);m.multiplyScalar(1/56);for(let e=0;e<56;e++){let o=r[e];d.subVectors(r[(e+1)%56],r[(e+56-1)%56]).normalize(),f.subVectors(o,m),f.addScaledVector(d,-f.dot(d)).normalize(),p.crossVectors(d,f).normalize();let h=t.weights(o.y,i[e]);for(let t=0;t<8;t++){let r=t/8*Math.PI*2;a.push(o.x+(Math.cos(r)*f.x+Math.sin(r)*p.x)*n.rim,o.y+(Math.cos(r)*f.y+Math.sin(r)*p.y)*n.rim,o.z+(Math.cos(r)*f.z+Math.sin(r)*p.z)*n.rim),s.push(S+(w-S)*i[e],1-(C+(T-C)*n.t)),c.push(h[0],h[2],h[4]??0,0),l.push(h[1],h[3],h[5]??0,0);let d=e*8+t,m=e*8+(t+1)%8,g=(e+1)%56*8+t,_=(e+1)%56*8+(t+1)%8;u.push(d,g,m,m,g,_)}}let g=new h;g.setAttribute(`position`,new o(a,3)),g.setAttribute(`uv`,new o(s,2)),g.setAttribute(`skinIndex`,new y(c,4)),g.setAttribute(`skinWeight`,new o(l,4)),g.setIndex(u),g.computeVertexNormals();{let e=g.getAttribute(`position`),t=g.getAttribute(`normal`),n=0;for(let i=0;i<56;i++){let a=i*8;n+=(e.getX(a)-r[i].x)*t.getX(a)+(e.getY(a)-r[i].y)*t.getY(a)+(e.getZ(a)-r[i].z)*t.getZ(a)}if(n<0){let e=g.getIndex();for(let t=0;t<e.count;t+=3){let n=e.getX(t+1);e.setX(t+1,e.getX(t+2)),e.setX(t+2,n)}g.computeVertexNormals()}}this.add(n.rimKey??e,g)}let se=new h;if(se.setAttribute(`position`,new E(g,3)),se.setAttribute(`uv`,new E(_,2)),se.setAttribute(`skinIndex`,new E(v,4)),se.setAttribute(`skinWeight`,new E(x,4)),se.setIndex(A),se.computeVertexNormals(),d){let e=se.getAttribute(`normal`);for(let t=0;t<s.length;t++){let n=t*p,i=n+r,a=e.getX(n)+e.getX(i),o=e.getY(n)+e.getY(i),s=e.getZ(n)+e.getZ(i),c=Math.hypot(a,o,s)||1;e.setXYZ(n,a/c,o/c,s/c),e.setXYZ(i,a/c,o/c,s/c)}}this.add(e,se)}rigid(e,t,n,r,i,a){let o=t.clone();if(!o.index){let e=o.getAttribute(`position`).count;o.setIndex(Array.from({length:e},(e,t)=>t))}o.getAttribute(`normal`)||o.computeVertexNormals();let s=null,c=null;if(i){let e=o.clone().applyMatrix4(i.m),t=r?o.clone().applyMatrix4(r):o,n=e.getAttribute(`position`).array,a=t.getAttribute(`position`).array,l=e.getAttribute(`normal`).array,u=t.getAttribute(`normal`).array;s=new Float32Array(n.length),c=new Float32Array(l.length);for(let e=0;e<n.length;e++)s[e]=n[e]-a[e],c[e]=l[e]-u[e]}r&&o.applyMatrix4(r);let l=o.getAttribute(`position`).count;o.getAttribute(`uv`)||o.setAttribute(`uv`,new E(new Float32Array(l*2),2));let u=new Uint16Array(l*4),d=new Float32Array(l*4),f=o.getAttribute(`position`);for(let e=0;e<l;e++)if(a){let t=a(f.getX(e),f.getY(e),f.getZ(e));u[e*4]=t[0],d[e*4]=t[1],u[e*4+1]=t[2],d[e*4+1]=t[3],t[4]!==void 0&&(u[e*4+2]=t[4],d[e*4+2]=t[5]??0)}else u[e*4]=n,d[e*4]=1;if(o.setAttribute(`skinIndex`,new E(u,4)),o.setAttribute(`skinWeight`,new E(d,4)),i&&s&&c){let e=()=>new Float32Array(l*3);o.morphAttributes.position=Array.from({length:4},(t,n)=>new E(n===i.target?s:e(),3)),o.morphAttributes.normal=Array.from({length:4},(t,n)=>new E(n===i.target?c:e(),3))}this.add(e,o)}static M(t,r,i,a=0,o=0,s=0,c=1,l=c,u=c){return new f().compose(new b(t,r,i),new n().setFromEuler(new e(a,o,s)),new b(c,l,u))}build(){let e=new l,t=[];for(let n=0;n<31;n++){let r=new S;r.position.copy(this.bind[n]),e.add(r),t.push(r)}e.updateMatrixWorld(!0);let n=new u(t),i=[];for(let[t,a]of this.parts){if(a.some(e=>e.morphAttributes.position))for(let e of a){if(e.morphTargetsRelative=!0,e.morphAttributes.position)continue;let t=e.getAttribute(`position`).count;e.morphAttributes.position=Array.from({length:4},()=>new E(new Float32Array(t*3),3)),e.morphAttributes.normal=Array.from({length:4},()=>new E(new Float32Array(t*3),3))}let o=ee(a,!1);if(!o)throw Error(`merge failed for `+t);let s=new r(o,this.mats.get(t));s.castShadow=t!==`hairCard`,s.receiveShadow=!0,s.frustumCulled=!1,e.add(s),s.bind(n),o.morphAttributes.position&&(s.morphTargetInfluences=[,,,,].fill(0)),i.push(s)}return new ke(e,t,i,this)}},R=new b,z=new b,we=new b,Te=new b,Ee=class{spec;pts=[];prev=[];mesh;posAttr;init=!1;radial=6;cols=2;constructor(e,t){this.spec=e;let n=e.nodes;for(let e=0;e<n;e++)this.pts.push(new b),this.prev.push(new b);let r=new h,i=[],o;if(e.kind===`ribbon`){let t=this.cols=e.bow?3:2;o=n*t;let a=new Float32Array(o*2);for(let e=0;e<n;e++)for(let r=0;r<t;r++)a[(e*t+r)*2]=r/(t-1),a[(e*t+r)*2+1]=1-e/(n-1);for(let e=0;e<n-1;e++)for(let n=0;n<t-1;n++){let r=e*t+n;i.push(r,r+t,r+1,r+1,r+t,r+t+1)}r.setAttribute(`uv`,new E(a,2))}else{let e=this.radial;o=n*e+1;let t=new Float32Array(o*2);for(let r=0;r<n;r++)for(let i=0;i<e;i++)t[(r*e+i)*2]=i/e,t[(r*e+i)*2+1]=1-r/(n-1);for(let t=0;t<n-1;t++)for(let n=0;n<e;n++){let r=t*e+n,a=t*e+(n+1)%e,o=r+e,s=a+e;i.push(r,o,a,a,o,s)}let a=n*e;for(let t=0;t<e;t++)i.push((n-1)*e+t,a,(n-1)*e+(t+1)%e);r.setAttribute(`uv`,new E(t,2))}this.posAttr=new E(new Float32Array(o*3),3),this.posAttr.setUsage(a),r.setAttribute(`position`,this.posAttr),r.setAttribute(`normal`,new E(new Float32Array(o*3),3)),r.setIndex(i),this.mesh=new k(r,t),this.mesh.frustumCulled=!1,this.mesh.castShadow=!0}step(e,t,n,r,i,a=null){let o=this.spec,s=o.nodes;if(!this.init){for(let n=0;n<s;n++)this.pts[n].copy(e).addScaledVector(t,n*o.segLen),this.prev[n].copy(this.pts[n]);this.init=!0}let c=o.drag??.94,l=(o.gravity??9)*r*r,u=o.stiffness??.06;this.pts[0].copy(e);for(let e=1;e<s;e++){let n=this.pts[e],r=this.prev[e];R.subVectors(n,r).multiplyScalar(c),R.lengthSq()>.25&&R.setLength(.5),r.copy(n),n.add(R),n.y-=l,z.copy(this.pts[e-1]).addScaledVector(t,o.segLen),n.lerp(z,u*(1-e/s*.6))}for(let e=0;e<3;e++)for(let e=1;e<s;e++){let t=this.pts[e],n=this.pts[e-1];R.subVectors(t,n);let r=R.length()||1e-5;if(t.copy(n).addScaledVector(R,o.segLen/r),a&&o.collide)for(let e of a){z.subVectors(e.b,e.a);let n=x.clamp(we.subVectors(t,e.a).dot(z)/(z.lengthSq()||1e-6),0,1);we.copy(e.a).addScaledVector(z,n),Te.subVectors(t,we);let r=Te.length(),i=e.r+o.collide;r<i&&(r<1e-5&&Te.set(0,0,1),t.copy(we).addScaledVector(Te.normalize(),i))}t.y<i+.015&&(t.y=i+.015)}let d=this.posAttr;if(o.kind===`ribbon`)for(let e=0;e<s;e++){let t=o.width(e/(s-1));R.copy(this.pts[Math.min(s-1,e+1)]).sub(this.pts[Math.max(0,e-1)]).normalize(),z.copy(n).addScaledVector(R,-n.dot(R)).normalize();let r=this.pts[e];this.cols===3?(we.crossVectors(R,z).multiplyScalar((o.bow??0)*t),d.setXYZ(e*3,r.x-z.x*t,r.y-z.y*t,r.z-z.z*t),d.setXYZ(e*3+1,r.x+we.x,r.y+we.y,r.z+we.z),d.setXYZ(e*3+2,r.x+z.x*t,r.y+z.y*t,r.z+z.z*t)):(d.setXYZ(e*2,r.x-z.x*t,r.y-z.y*t,r.z-z.z*t),d.setXYZ(e*2+1,r.x+z.x*t,r.y+z.y*t,r.z+z.z*t))}else{let e=this.radial;for(let t=0;t<s;t++){let r=o.width(t/(s-1));R.copy(this.pts[Math.min(s-1,t+1)]).sub(this.pts[Math.max(0,t-1)]).normalize(),z.copy(n).addScaledVector(R,-n.dot(R)),z.lengthSq()<1e-6&&z.set(0,0,1),z.normalize(),we.crossVectors(R,z);let i=this.pts[t];for(let n=0;n<e;n++){let a=n/e*Math.PI*2,o=Math.cos(a)*r,s=Math.sin(a)*r;d.setXYZ(t*e+n,i.x+z.x*o+we.x*s,i.y+z.y*o+we.y*s,i.z+z.z*o+we.z*s)}}let t=this.pts[s-1];Te.copy(t).addScaledVector(R,o.segLen*.6),d.setXYZ(s*e,Te.x,Te.y,Te.z)}d.needsUpdate=!0,this.mesh.geometry.computeVertexNormals()}reset(){this.init=!1}},De={lh:N.hL,rh:N.hR,lf:N.ftL,rf:N.ftR,head:N.head,chest:N.chest,hips:N.hips},Oe={lh:new b(0,-.06,0),rh:new b(0,-.06,0),lf:new b(.07,-.03,0),rf:new b(.07,-.03,0),head:new b(0,.09,0),chest:new b(0,.05,0),hips:new b(0,0,0)},ke=class{root;bones;meshes;xf=te();dims;uniforms;tails=[];tailGroup=new l;skin=null;bind;faceMat;faces;faceRig;expr=`neutral`;strandShadows=[];baseRim=new C;constructor(e,t,n,r){this.root=e,this.bones=t,this.meshes=n,this.dims=r.d,this.bind=r.bind,this.uniforms=r.uniforms,this.faceMat=r.faceMat,this.faces=r.faces,this.faceRig=r.faceRig,this.baseRim.copy(r.uniforms.uRim.value);for(let e of r.tails){let t=new Ee(e,r.mats.get(e.mat));this.tails.push(t),this.tailGroup.add(t.mesh)}}applyPose(e=1/60){for(let e=0;e<31;e++){let t=this.bones[e],n=this.xf[e];t.position.copy(n.p),t.quaternion.copy(n.q),n.m&&(t.matrixAutoUpdate=!1,t.matrix.setFromMatrix3(n.m).setPosition(n.p))}this.skin&&this.skin.apply(this.xf,this.root.scale.x<0,e),this.root.updateMatrixWorld(!0)}wear(e){this.skin=e;for(let e of this.meshes)e.visible=!1;this.tailGroup.visible=!1,this.root.add(e.group),e.group.traverse(t=>{let n=t;if(!n.isMesh)return;let i=t=>{let i=t;if(!i.isMeshStandardMaterial)return t;let a=i.clone();if(a instanceof A&&a.transparent&&a.userData.tearMeniscus===!0)return n.castShadow=!1,a.depthWrite=!1,a.envMapIntensity=ie,a.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`
              // Transmit the underlying eye and lid; the curved film contributes only reflected light.
              float reflection = F_Schlick(material.specularColor, material.specularF90,
                saturate(dot(normal, geometryViewDir))).r;
              diffuseColor.a = reflection;
              outgoingLight = (reflectedLight.directSpecular + reflectedLight.indirectSpecular)
                / max(reflection, 0.0001);
              #include <opaque_fragment>
            `)},a;if(a.roughnessMap||(a.roughness=Math.min(a.roughness,F)),a.envMapIntensity=ie,a.userData.poreRelief===!0&&n instanceof r&&n.geometry.hasAttribute(`_skin_scatter`)){let e=n.skeleton.bones.findIndex(e=>Array.isArray(e.userData.poreFrame)),t=n.skeleton.bones[e]?.userData.poreFrame;t?.length===16&&t.every(Number.isFinite)&&(a.userData.poreFrame=new f().fromArray(t).multiply(n.skeleton.boneInverses[e]).multiply(n.bindMatrix),a.defines={...a.defines,USE_PORE_RELIEF:1})}let o=a.userData.reflectorTint;if(n.geometry.hasAttribute(`_reflector_transfer`)&&n.geometry.hasAttribute(`_reflector_surface`)&&Array.isArray(o)&&o.length===3&&o.every(Number.isFinite)){a.defines={...a.defines,USE_LOCAL_REFLECTOR:1};let e=a.userData.reflectorSupport;if(typeof e==`string`&&n instanceof r){let t=n.skeleton.bones.findIndex(t=>t.userData.name===e||t.name===e);t>=0&&(a.defines.REFLECTOR_SUPPORT_JOINT=t)}}a.userData.ocularSkyMask===`clearcoat.b`&&(a.defines={...a.defines,USE_OCULAR_SKY:1});let s=a.userData.ocularApertureWidth;a instanceof A&&a.clearcoatMap&&a.clearcoat>0&&n.geometry.hasAttribute(`_cavity_cone`)&&Number.isFinite(s)&&s>0&&s<=1&&(a.defines={...a.defines,OCULAR_APERTURE_WIDTH:s.toFixed(6)});let c=n.geometry.hasAttribute(`_gaze_iris`);if(c&&(a.defines={...a.defines,PACKED_GAZE_IRIS:1}),Number.isFinite(a.userData.irisDepthRange)&&a.userData.irisDepthRange>0&&c&&n.geometry.hasAttribute(`_skin_scatter`)&&a.map&&a.normalMap&&a.emissiveMap&&a.map.channel===a.normalMap.channel&&a.map.channel===a.emissiveMap.channel){a.userData.irisDepthRange*=e.scale,a.defines={...a.defines,USE_IRIS_DEPTH:1};let t=a.userData.irisApertures;Array.isArray(t)&&t.length===2&&t.every(e=>Array.isArray(e)&&e.length===4&&e.every(Number.isFinite)&&e[2]>0&&e[3]>0)&&(a.defines.USE_IRIS_APERTURE=1);let n=a.userData.irisDiffuseSlope;Number.isFinite(n)&&n>0&&n<=Math.PI/2&&(a.defines.IRIS_SLOPE_VARIANCE=(n*n).toFixed(8))}n.geometry.hasAttribute(`_skin_scatter`)&&n.geometry.hasAttribute(`_shadow_bias_scale`)&&(a.defines={...a.defines,USE_SHADOW_BIAS_SCALE:1},n.geometry.getAttribute(`_shadow_bias_scale`).itemSize===2&&(a.defines.USE_SKIN_DEPTH_RANGE=1)),Number.isFinite(a.userData.hairProbeLength)&&a.userData.hairProbeLength>0&&n.geometry.hasAttribute(`_hair_transmission`)&&n.geometry.hasAttribute(`_hair_path`)&&(a.userData.hairProbeLength*=e.scale,a.defines={...a.defines,USE_HAIR_TRANSMISSION:1}),Number.isFinite(a.userData.bounceDonorRange)&&a.userData.bounceDonorRange>0&&n.geometry.hasAttribute(`_skin_scatter`)&&n.geometry.hasAttribute(`_skin_bounce_donor`)?(a.userData.bounceDonorRange*=e.scale,a.defines={...a.defines,USE_SKIN_BOUNCE:1,USE_BOUNCE_DONOR:1}):n.geometry.hasAttribute(`_skin_bounce`)&&(a.defines={...a.defines,USE_SKIN_BOUNCE:1}),a.userData.cheekThicknessInScatter===!0&&n.geometry.getAttribute(`_skin_scatter`)?.itemSize===2&&(a.defines={...a.defines,USE_CHEEK_THICKNESS:1}),a.userData.skinPigmentInScatter===!0&&n.geometry.getAttribute(`_skin_scatter`)?.itemSize===4&&(a.defines={...a.defines,SKIN_PIGMENT_IN_SCATTER:1}),n.geometry.hasAttribute(`_skin_scatter`)&&n.geometry.hasAttribute(`_diffusion_normal`)&&(a.defines={...a.defines,USE_DIFFUSION_NORMAL:1}),a.userData.diffuseAperture===!0&&n.geometry.hasAttribute(`_skin_scatter`)&&n.geometry.hasAttribute(`_cavity_cone`)&&(a.defines={...a.defines,USE_APERTURE_DIFFUSION:1}),n.geometry.hasAttribute(`_rim_occlusion`)&&(a.defines={...a.defines,USE_RIM_OCCLUSION:1}),n.geometry.hasAttribute(`_shadow_frame`)&&(a.defines={...a.defines,USE_SHADOW_FRAME:1});let l=n.morphTargetDictionary;a.defines?.OCULAR_APERTURE_WIDTH&&a.defines.USE_SHADOW_BIAS_SCALE&&!a.defines.USE_SKIN_DEPTH_RANGE&&n.geometry.getAttribute(`_lid_lighting`)?.itemSize===4&&l&&Number.isInteger(l.blink)&&(a.defines.LID_BLINK_SLOT=l.blink,a.userData.lidCurvatureInScatter===!0&&n.geometry.getAttribute(`_skin_scatter`)?.itemSize===4&&(a.defines.USE_LID_CURVATURE=1));let u=n.geometry.hasAttribute(`_pose_visibility`)?`_pose_visibility`:`_lip_visibility`;if(l&&n.geometry.hasAttribute(u)){let e={POSE_ATTACK_SLOT:l.attack,POSE_HURT_SLOT:l.hurt,POSE_SMILE_SLOT:l.smile};if(Object.values(e).every(Number.isInteger)){a.defines={...a.defines,...e,POSE_VISIBILITY:u},n.geometry.hasAttribute(`_everted_lip`)&&(a.defines.USE_EVERTED_LIP=1);let t=a.userData.oralLiningReflectance;n.geometry.getAttribute(`_oral_aperture`)?.itemSize===4&&Array.isArray(t)&&t.length===3&&t.every(e=>Number.isFinite(e)&&e>=0&&e<=1)&&(a.defines.USE_ORAL_APERTURE=1)}}if(l&&(c||n.geometry.hasAttribute(`_gaze_uv_shift`))){let e={GAZE_RIGHT_SLOT:l.gaze_right,GAZE_LEFT_SLOT:l.gaze_left,RIGHT_EYE_RIGHT_SLOT:l.right_eye_gaze_right,RIGHT_EYE_LEFT_SLOT:l.right_eye_gaze_left};Object.values(e).every(Number.isInteger)&&(a.defines={...a.defines,...e})}let d=a.userData.strandWidthInScatter===!0&&n.geometry.getAttribute(`_skin_scatter`)?.itemSize===2;return d&&(a.defines={...a.defines,STRAND_WIDTH_IN_SCATTER:1}),a.userData.fiberDirectionFromAnisotropy===!0&&n.geometry.hasAttribute(`_fiber_flow`)&&(a.defines={...a.defines,FIBER_AXIS_FROM_MAP:1}),e.palette&&a.map&&(a.map=e.palette.get(a.map)??a.map),Se(a,this.uniforms,!1,ae,n.geometry.hasAttribute(`_skin_scatter`),n.geometry.hasAttribute(`_cavity_cone`),n.geometry.hasAttribute(`_rim_weight`),d||n.geometry.hasAttribute(`_fiber_flow`))};n.material=Array.isArray(n.material)?n.material.map(i):i(n.material);let a=n.material;a instanceof c&&a.alphaTest>0&&a.map&&(a.userData.strandMask===!0||a.name===`Fine hair`||a.name===`Silver hair locks`)&&be(n,a),a instanceof c&&!a.transparent&&a.alphaTest===0&&n.geometry.hasAttribute(`_strand_porosity`)&&(n.customDepthMaterial=xe(new m),n.customDistanceMaterial=xe(new j),this.strandShadows.push(n.customDepthMaterial,n.customDistanceMaterial))})}socket(e,t){return t.copy(Oe[e]).applyMatrix4(this.bones[De[e]].matrixWorld)}setExpression(e){if(this.skin){this.skin.setExpression(e);return}if(e===this.expr||!this.faceMat)return;let t=this.faces[e]||this.faces.neutral;t&&(this.expr=e,this.faceMat.map=t,this.faceMat.emissiveMap&&(this.faceMat.emissiveMap=t))}setMorph(e,t){for(let n of this.meshes)n.morphTargetInfluences&&(n.morphTargetInfluences[e]=t)}lastFaceTime=-1;resetFaceBlend(){this.lastFaceTime=-1}updateFace(e,t,n,r=n){if(this.skin){let n=r-this.lastFaceTime;this.skin.setExpression(e,this.lastFaceTime<0||n<0?1:1-Math.exp(-24*n),t),this.lastFaceTime=r}else this.faceRig?this.faceRig.update(this,e,t,n):this.setExpression(t>.5&&e===`neutral`?`blink`:e)}setHands(e,t){for(let n of this.meshes)n.morphTargetInfluences&&(n.morphTargetInfluences[0]=e,n.morphTargetInfluences[1]=t);this.skin&&this.skin.setHands(e,t)}setGray(e){this.uniforms.uGray.value=e}setWet(e){this.uniforms.uWet.value=Math.max(0,Math.min(1,e))}setFlash(e,t,n){this.uniforms.uFlash.value.setRGB(e,t,n)}setRimBoost(e,t){this.uniforms.uRim.value.copy(this.baseRim).multiplyScalar(1+e),t&&this.uniforms.uRim.value.lerp(t,Math.min(.8,e*.4))}setGlow(e){this.uniforms.uGlow.value=e}setSway(e,t,n,r){let i=this.uniforms.uSway.value;i.x=e,i.y=t,i.z=n,this.uniforms.uTime.value=r}_anchor=new b;_dir=new b;_side=new b;caps=[];capsFrame=-1;frameNo=0;capsules(){if(this.capsFrame===this.frameNo)return this.caps;this.capsFrame=this.frameNo;let e=N,t=this.dims,n=[[e.thL,e.shL,.1],[e.shL,e.ftL,.085],[e.thR,e.shR,.1],[e.shR,e.ftR,.085],[e.hips,e.spine,t.hipZ+.06]];for(let e=0;e<n.length;e++){let t=this.caps[e]??(this.caps[e]={a:new b,b:new b,r:0});t.a.setFromMatrixPosition(this.bones[n[e][0]].matrixWorld),t.b.setFromMatrixPosition(this.bones[n[e][1]].matrixWorld),t.r=n[e][2]}return this.caps}updateTails(e){this.frameNo++;let t=Math.max(1,Math.min(3,Math.round(e/(1/120)))),n=Math.min(e,1/30)/t,r=this.root.scale.x<0?-1:1;for(let e of this.tails){let i=e.spec;this._anchor.copy(i.offset).applyMatrix4(this.bones[i.bone].matrixWorld),this._dir.set(i.dir.x*r,i.dir.y,i.dir.z).normalize(),i.side?i.sideLocal?this._side.copy(i.side).transformDirection(this.bones[i.bone].matrixWorld):this._side.set(i.side.x*r,i.side.y,i.side.z):this._side.set(0,0,1);for(let r=0;r<t;r++)e.step(this._anchor,this._dir,this._side,n,0,i.collide?this.capsules():null)}}resetTails(){for(let e of this.tails)e.reset()}dispose(){for(let e of this.strandShadows)e.dispose();for(let e of this.meshes)e.geometry.dispose();for(let e of this.tails)e.mesh.geometry.dispose()}},Ae=new b;function je(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Ae.copy(t),Ae[r]=0,Ae.normalize();let l=.5*o/(o+s),u=1-Ae.angleTo(e)/c;return Math.sign(Ae[n])===1?u*l:s/(o+s)+l+l*(1-u)}var B=class e extends w{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new b,c=new b,l=new b(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new b,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=je(m,c,`z`,`y`,i,n),f[a+1]=1-je(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-je(m,c,`z`,`y`,i,n),f[a+1]=1-je(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-je(m,c,`x`,`z`,i,e),f[a+1]=je(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-je(m,c,`x`,`z`,i,e),f[a+1]=1-je(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-je(m,c,`x`,`y`,i,e),f[a+1]=1-je(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=je(m,c,`x`,`y`,i,e),f[a+1]=1-je(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function Me(e,t,n,r=!0){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`),e,t);let o=new O(a);return r&&(o.colorSpace=i),o.anisotropy=8,o.generateMipmaps=!0,o.minFilter=g,o}function Ne(e,t){let n=e*374761393+t*668265263|0;return n=(n^n>>>13)*1274126177,((n^n>>>16)>>>0)/4294967296}function Pe(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=e=>(e%n+n)%n,u=Ne(l(r),l(i)),d=Ne(l(r+1),l(i)),f=Ne(l(r),l(i+1)),p=Ne(l(r+1),l(i+1));return u+(d-u)*s+(f-u)*c+(u-d-f+p)*s*c}function V(e,t,n,r=4){let i=0,a=.5,o=1;for(let s=0;s<r;s++)i+=a*Pe(e*o,t*o,n*o),a*=.5,o*=2;return i}var H=Ce.M,U=N,W=e=>new C(e);function Fe(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296}var Ie=e=>Math.max(0,Math.min(1,e)),Le=e=>{let t=Math.sin(e*12.9898)*43758.5453;return t-Math.floor(t)},G=(e,t,n)=>{let r=Ie((n-e)/(t-e));return r*r*(3-2*r)},K=(e,t,n)=>{let r=(e-t)/n;return Math.exp(-r*r)},q=(e,t)=>((e-t+.5)%1+1)%1-.5,J=(e,t,n)=>{let r=q(e,t)/n;return Math.exp(-r*r)},Re=(e,t,n)=>G(.2,.85,Math.abs(e))*G(n-.165,n-.035,t)*(1-G(n+.035,n+.07,t));function ze(e,t,n={}){let r=n.amount??.75,i=t+(n.top??.04),a=n.depth??.1;return(n,o)=>{let s=Math.cos((o-.5)*Math.PI*2),c=s>0,l=Re(s,n,t)*r,u=a*(1+.35*G(.8,.97,Math.abs(s))),d=G(.3,.75,Math.abs(s))*G(i-u,i-u*.4,n);if(d<.02)return l>.02?[c?U.clR:U.clL,l,U.chest,1-l]:e(n);if(l>.02)return[c?U.spR:U.spL,d,c?U.clR:U.clL,(1-d)*l,U.chest,(1-d)*(1-l)];let f=e(n);return[c?U.spR:U.spL,d,f[0],f[1]*(1-d),f[2],f[3]*(1-d)]}}function Be(e,t,n,r=.03){let i=e.getAttribute(`uv`);for(let e=0;e<i.count;e++)i.setXY(e,t+(i.getX(e)-.5)*r,n+(i.getY(e)-.5)*r);return e}function Ve(e,t,n){return n.map(([n,r,i,a])=>({y:e-n,rx:r,rz:i,cx:a??0,cz:t}))}var He=new Map,Ue=``,We=0;function Ge(e){Ue=e,We=0}function Ke(e,t){let n=Ue+`@`+e;if(He.has(n))return He.get(n);let r=t();return He.set(n,r),r}function qe(e){let t=Ue+`#`+We++;if(He.has(t))return He.get(t);let n=e();return He.set(t,n),n}var Je=null;function Ye(){return Je||(Je=Me(1024,512,(e,t,n)=>{let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#1b2a44`),r.addColorStop(.3,`#0f1a2c`),r.addColorStop(.5,`#16202e`),r.addColorStop(.56,`#141012`),r.addColorStop(1,`#0a0808`),e.fillStyle=r,e.fillRect(0,0,t,n);let i=(r,i,a,o,s,c=1)=>{for(let l of[-1,0,1]){let u=(r+l)*t,d=(1-i)*n;e.save(),e.translate(u,d),e.scale(a*t,o*n);let f=e.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,s),f.addColorStop(1,`rgba(0,0,0,0)`),e.globalAlpha=c,e.fillStyle=f,e.beginPath(),e.arc(0,0,1,0,Math.PI*2),e.fill(),e.restore()}};e.globalCompositeOperation=`lighter`,i(.3,.92,.5,.3,`#3d5378`,.9),i(.8,.95,.5,.25,`#2c3c5c`,.8),i(.25,.56,.1,.16,`#ffb45a`,1),i(.25,.6,.05,.1,`#ffe0a0`,1),i(.06,.55,.13,.14,`#ff6a2a`,1),i(.97,.57,.1,.12,`#ff7a30`,1),i(.15,.6,.06,.07,`#ff9a4a`,.9),i(.9,.62,.035,.05,`#ffd9a0`,1),i(.02,.64,.03,.045,`#ffcf90`,1),i(.45,.56,.12,.15,`#22c8d0`,1),i(.52,.6,.07,.1,`#35e0e8`,.9),i(.38,.62,.035,.05,`#b8fbff`,1),i(.58,.66,.025,.04,`#d8ffff`,.9),i(.75,.62,.2,.3,`#56607a`,.9),i(.7,.78,.07,.1,`#aab6d0`,.8),i(.2,.36,.2,.12,`#7a3c18`,.8),i(.47,.36,.14,.1,`#0f5a60`,.7)}),Je.mapping=303,Je.generateMipmaps=!1,Je.minFilter=D,Je)}var Xe=1.25;function Ze(e,t,n=3,r=6){return qe(()=>Qe(e,t,n,r))}function Qe(e,n,r,i){let a=e,o=new Float32Array(a*a);for(let e=0;e<a;e++)for(let t=0;t<a;t++)o[e*a+t]=n((t+.5)/a,(e+.5)/a);let s=(e,t)=>o[Math.max(0,Math.min(a-1,t))*a+(e+a)%a],c=Me(a,a,e=>{let t=e.createImageData(a,a),n=t.data;for(let e=0;e<a;e++)for(let t=0;t<a;t++){let i=(s(t+1,e)-s(t-1,e))*r*(a/256),o=(s(t,e+1)-s(t,e-1))*r*(a/256),c=Math.hypot(i,o,1),l=(e*a+t)*4;n[l]=(-i/c*.5+.5)*255,n[l+1]=(o/c*.5+.5)*255,n[l+2]=(1/c*.5+.5)*255,n[l+3]=255}e.putImageData(t,0,0)},!1);c.wrapS=t;let l=new Float32Array(a*a),u=new Float32Array(a*a),d=i;for(let e=0;e<a;e++){let t=0;for(let n=-d;n<=d;n++)t+=s(n,e);for(let n=0;n<a;n++)l[e*a+n]=t/(2*d+1),t+=s(n+d+1,e)-s(n-d,e)}for(let e=0;e<a;e++){let t=0,n=t=>l[Math.max(0,Math.min(a-1,t))*a+e];for(let e=-d;e<=d;e++)t+=n(e);for(let r=0;r<a;r++)u[r*a+e]=t/(2*d+1),t+=n(r+d+1)-n(r-d)}let f=new Float32Array(a*a);for(let e=0;e<a*a;e++)f[e]=u[e]-o[e];return{size:a,height:o,cavity:f,normal:c}}function $e(e,t,n=2.2,r=.6,i=[.55,.3,.25]){let a=t.size,o=e.getImageData(0,0,a,a),s=o.data;for(let e=0;e<a*a;e++){let a=t.cavity[e],o=a>0?Math.max(0,1-a*n):1-a*r,c=e*4;if(o<1){let e=1-o;s[c]*=1-e*(1-i[0]),s[c+1]*=1-e*(1-i[1]),s[c+2]*=1-e*(1-i[2])}else s[c]=Math.min(255,s[c]*o),s[c+1]=Math.min(255,s[c+1]*o),s[c+2]=Math.min(255,s[c+2]*o)}e.putImageData(o,0,0)}function et(e,t,n,r,i=6,a=!0){let o=e.getImageData(0,0,t,n),s=o.data;for(let e=0;e<n;e++)for(let o=0;o<t;o++){let c=(V(o/t*i*4,e/n*i*4,i*4,4)-.5)*2*r*255,l=(e*t+o)*4;s[l]=Math.max(0,Math.min(255,s[l]+c)),s[l+1]=Math.max(0,Math.min(255,s[l+1]+c*(a?1:.8))),s[l+2]=Math.max(0,Math.min(255,s[l+2]+c*(a?1:.6)))}e.putImageData(o,0,0)}var tt=(e,t,n=90)=>{let r=Math.sin(e*Math.PI*2*n)*.5+.5,i=Math.sin(t*Math.PI*2*n)*.5+.5;return(Math.floor(e*n)+Math.floor(t*n))%2?r:i};function nt(e,t,n=0,r=1,i=7){let a=V(e*3+n,t*2+n*1.7,3,3),o=V(e*5+3.1+n,t*4+1.3,5,3),s=e=>{let t=Math.sin(e*Math.PI*2)*.5+.5;return t*t*(3-2*t)},c=s(e*i*.5+a*1.3+t*.6),l=s(t*2.6+e*2+a*2.2),u=Ie(1-Math.abs(t-r)*3.2),d=s(t*8.5+o*1.6+e*.8);return(c*.42+l*.38)*(1-u*.7)*(.6+.4*o)+d*u*.75+o*.12}function rt(e,t,n=.62,r=.94,i=0){let a=V(e*3+1.7+i,t*3+.4,3,2),o=Math.PI*2,s=Math.sin((e*5+a*1.2+t*.9)*o)*G(.06,.2,t)*(1-G(n-.17,n,t)),c=Math.sin((t*2.6+e+Math.sin(e*o)*.2+a*1.1)*o)*G(.22,.4,t)*(1-G(n,n+.12,t)),l=V(e*4+5.3+i,t*5+2.1,4,2),u=t*2.7/(r-n)+Math.sin(e*o+1)*.8+Math.sin(e*o*2+4)*.25+a*2.6,d=(Math.abs(Math.sin(u*Math.PI))**.55-.62)*G(n-.02,n+.14,t)*(1-G(r-.01,r+.015,t));return .06*s+.05*c+.1*d*(.3+.7*G(.25,.65,l))}function it(e,t,n,r,i=4){let a=e.getImageData(0,0,t,n),o=a.data;for(let e=0;e<n;e++)for(let a=0;a<t;a++){let s=r((a+.5)/t,(e+.5)/n)*i,c=s>0?1+s*1.2:1+s*.8,l=(e*t+a)*4;o[l]=Math.min(255,o[l]*c+(s>0?s*22:0)),o[l+1]=Math.min(255,o[l+1]*c+(s>0?s*22:0)),o[l+2]=Math.min(255,o[l+2]*c+(s>0?s*26:0))}e.putImageData(a,0,0)}function at(e){return new A({envMapIntensity:Xe,...e})}function ot(e){return new c({envMapIntensity:Xe,...e})}function st(e,n,r=512,i=3.2,a,o=[4.2,1.6]){let s=W(e.base),c=(e,t)=>{let n=e*34,r=t*34*1.6,i=Math.floor(n),a=Math.floor(r),o=Le(i*7.13+a*157.7),s=Le(i*31.7+a*11.3+3.1),c=Le(i*3.3+a*71.9+9.7);if(c>.3)return 0;let l=n-i-(.25+o*.5),u=(r-a-(.25+s*.5))*.75,d=.05+c*.3,f=(l*l+u*u)/(d*d);return f<1?Math.sqrt(1-f)*.05:0},l=(e,t)=>V(e*40,t*40,40,2)*.035+V(e*9,t*9,9,3)*.05+c(e,t),u=Ze(r,(e,t)=>(n?n(e,t):0)+l(e,t),i,Math.round(r/64)),d=qe(()=>Me(r,r,(t,n,r)=>{t.fillStyle=e.base,t.fillRect(0,0,n,r);let i=t.getImageData(0,0,n,r),s=i.data;for(let e=0;e<r;e++)for(let t=0;t<n;t++){let i=V(t/n*6,e/r*6,6,3)-.5,a=V(t/n*70,e/r*70,70,2)-.5,o=(e*n+t)*4,c=1+i*.22+a*.12;s[o]=Math.max(0,Math.min(255,s[o]*c+i*14)),s[o+1]=Math.max(0,Math.min(255,s[o+1]*c+i*2)),s[o+2]=Math.max(0,Math.min(255,s[o+2]*c-i*6))}t.putImageData(i,0,0),a&&a(t,n,r),$e(t,u,o[0],o[1],[.42,.2,.16])}));return d.wrapS=t,at({map:d,normalMap:u.normal,normalScale:new v(1,1),roughness:.54,metalness:0,envMapIntensity:Xe*.75,clearcoat:.42,clearcoatRoughness:.24,emissive:s.clone().multiplyScalar(.025),sheen:.06,sheenColor:W(e.flush??`#ff8a6a`),sheenRoughness:.5})}function ct(e){let n=e.size??512,r=Ze(n,e.height,e.strength??3,Math.round(n/64)),i=qe(()=>Me(n,n,(t,n,i)=>{e.paint(t,n,i),$e(t,r,e.cavity??2.4,e.ridge??.7,[.3,.3,.38])}));i.wrapS=t;let a=at({map:i,normalMap:r.normal,roughness:e.rough??.72,metalness:e.metal??.02,side:e.side??0,sheen:e.sheen??.15,sheenColor:W(e.sheenColor??`#ffffff`),sheenRoughness:.7,clearcoat:e.clearcoat??.1,clearcoatRoughness:.5});if(e.emissive&&e.glow){let r=qe(()=>Me(n,n,e.emissive,!1));r.wrapS=t,a.emissiveMap=r,a.emissive=W(e.glow),a.emissiveIntensity=e.glowInt??1.5}return a}function lt(e,n=.75,r=2,i=70){let a=Ze(256,(e,t)=>tt(e,t,i)*.08+V(e*6,t*6,6,3)*.7,2,4),o=qe(()=>Me(256,256,(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r),et(t,n,r,.05,5),$e(t,a,2,.6)}));return o.wrapS=o.wrapT=t,a.normal.wrapT=t,at({map:o,normalMap:a.normal,roughness:n,side:r,sheen:.12,sheenColor:W(`#ffffff`),sheenRoughness:.7,clearcoat:.08,clearcoatRoughness:.5})}function ut(e,t=.3){return ot({color:W(e),roughness:t,metalness:.95,envMapIntensity:Xe*1.4})}function dt(e,t=.6){return ot({color:W(e),roughness:t,metalness:.02})}function ft(e,t,r){let i=t<0?U.hL:U.hR,a=e.bind[i],o=r.size/.092,s=t<0?0:1,c=(e,n,r)=>new b(a.x+e*o,a.y+n*o,a.z+t*r*o),l=(e,t,r,i=1)=>{let a=new b().subVectors(t,e),o=a.length(),s=new n().setFromUnitVectors(new b(0,1,0),a.normalize());return new f().compose(new b().addVectors(e,t).multiplyScalar(.5),s,new b(1,1,i)).multiply(new f().makeScale(r,Math.max(.001,o),r))},u=new _(1,1,4,10);u.scale(1,1/3,1),e.rigid(r.back,new B(.084*o,.088*o,.032*o,4,.014*o),i,H(a.x+.004*o,a.y-.05*o,a.z+t*.004*o)),e.rigid(r.back,new d(1,12,10),i,H(a.x+.03*o,a.y-.04*o,a.z-t*.012*o,0,0,0,.022*o,.034*o,.016*o)),e.rigid(r.back,new d(1,12,10),i,H(a.x-.03*o,a.y-.05*o,a.z-t*.01*o,0,0,0,.016*o,.036*o,.014*o));let p=[[.044,.027,.022],[.048,.03,.023],[.045,.028,.022],[.036,.022,.02]],m=[.0098,.0102,.0096,.0086],h=(e,n)=>new b(Math.sin(n),-Math.cos(e),-t*Math.sin(e)).normalize();for(let n=0;n<4;n++){let a=c(.031-n*.0208,-.094+Math.abs(n-1)*.0045+(n===3?.004:0),.002),f=[[1.5,3.25,4.25],[.16,.34,.5]],g=[0,(1.3-n)*.07],_=f.map((e,t)=>{let r=[a.clone()];for(let i=0;i<3;i++)r.push(r[i].clone().addScaledVector(h(e[i],g[t]),p[n][i]*o));return r});e.rigid(r.knuckle??r.back,new d(m[n]*1.28*o,10,8),i,H(a.x,a.y+.002*o,a.z+t*.006*o));for(let t=0;t<3;t++){let a=m[n]*(1-t*.09)*o;e.rigid(t===0?r.sleeve??r.fingers:r.fingers,u,i,l(_[0][t],_[0][t+1],a,.92),{target:s,m:l(_[1][t],_[1][t+1],a,.92)})}r.pad&&e.rigid(r.pad,new B(.019*o,.03*o,.008*o,2,.003*o),i,H(a.x,a.y+.014*o,a.z+t*.018*o))}let g=c(.04,-.03,-.006),v=[g,c(.046,-.072,-.03),c(.022,-.1,-.044)],y=[g,c(.068,-.062,-.012),c(.084,-.096,-.016)];for(let t=0;t<2;t++){let n=(.0125-t*.0015)*o;e.rigid(r.thumb??r.fingers,u,i,l(v[t],v[t+1],n),{target:s,m:l(y[t],y[t+1],n)})}}function pt(e,t,n){let r=Math.PI*2,i=(e,t)=>G(.345+.018*Math.sin(e*r*2+1),.365+.018*Math.sin(e*r*2+1),t),a=(e,t)=>(1-G(.07,.085,Math.abs(q(e,0))))*G(.1,.12,t),o=(e,t)=>{let n=0;for(let r of[.25,.75]){let i=q(e,r)*(r<.5?1:-1);for(let e=0;e<3;e++)n=Math.max(n,(1-G(.008,.013,Math.abs(i+.035-e*.04-(t-.28)*.3)))*G(.17,.19,t)*(1-G(.34,.35,t)))}return n};return ct({size:512,rough:.82,strength:3.2,cavity:2.2,ridge:.6,sheen:.1,clearcoat:0,height:(e,t)=>.1*Math.sin(e*r*120)*Math.sin(t*r*80)*(1-i(e,t))+.55*i(e,t)+.5*a(e,t)+.6*o(e,t)+V(e*8,t*8,8,2)*.12,paint:(r,s,c)=>{r.fillStyle=e,r.fillRect(0,0,s,c),et(r,s,c,.04,3);let l=r.getImageData(0,0,s,c),u=l.data,d=W(t),f=W(n);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=(t+.5)/s,r=(e+.5)/c,l=(e*s+t)*4,p=Math.max(i(n,r),a(n,r))*.85,m=o(n,r);for(let e=0;e<3;e++){let t=u[l+e];t+=([d.r,d.g,d.b][e]*255-t)*p,t+=([f.r,f.g,f.b][e]*255-t)*m,u[l+e]=t}}r.putImageData(l,0,0)}})}function mt(e,t){let n=Math.PI*2,r=e=>G(.555,.575,e);return ct({size:512,rough:.7,strength:3.6,cavity:2.6,ridge:.5,sheen:0,clearcoat:.05,height:(e,t)=>{let i=G(-.2,.2,Math.sin(e*n*15+t*9)*Math.sin(t*n*17)),a=-.6*K(t,.47,.012)+.25*G(.3,.7,Math.sin(e*n*26))*K(t,.52,.02);return r(t)*i*.9+(1-r(t))*a},paint:(n,r,i)=>{n.fillStyle=e,n.fillRect(0,0,r,i),n.fillStyle=t,n.fillRect(0,Math.round(i*.565),r,i),et(n,r,i,.035,3)}})}function ht(e,t,n,r){let i=new d(1,28,18),a=i.getAttribute(`position`);for(let i=0;i<a.count;i++){let o=a.getX(i),s=a.getY(i),c=a.getZ(i),l=(o+1)/2,u=.82+.3*Math.sin(Math.min(1,l*1.25)*Math.PI*.62)-.34*(Math.max(0,l-.7)/.3)**2;c*=u;let d=r.toe+(1-r.toe)*(1-Math.min(1,l/.72))**.8*(.55+.45*r.instep)+r.heelUp*Math.max(0,.25-l);s=s>0?s*d:Math.max(s*.5,-r.flat),o=Math.sign(o)*Math.abs(o)**.82,a.setXYZ(i,o*e*.5,s*n,c*t*.5)}return i.computeVertexNormals(),i}function gt(e,t,n){let r=t<0?U.ftL:U.ftR,i=e.bind[r],a=t<0?U.toeL:U.toeR,{len:o,wid:c,hgt:l}=n,u=n.chunky??1,d=e=>{let t=G(.1,.175,e);return[a,t,r,1-t]},f=.03*u,m=i.x+o*.24,h=ht(o*1.06,c*1.12,f,{toe:1,heelUp:0,instep:0,flat:1}),g=h.getAttribute(`position`);for(let e=0;e<g.count;e++){let t=g.getX(e)/(o*.53);t>.45&&g.setY(e,g.getY(e)+((t-.45)/.55)**2*f*.7)}h.computeVertexNormals(),e.rigid(n.sole,h,r,H(m,f*.55+.002,i.z),null,d),e.rigid(n.sole,new B(o*.34,f*.6,c*1.06,3,f*.25),r,H(m-o*.33,f*1.2,i.z));let v=ht(o*.98,c,l*1.5,{toe:.42,heelUp:.9,instep:1,flat:.2});e.rigid(n.upper,v,r,H(m,f+l*.22,i.z),null,d);let y=ht(o*.34,c*.94,l*.72,{toe:.8,heelUp:0,instep:.2,flat:.3});e.rigid(n.accent??n.upper,y,r,H(m+o*.335,f+l*.2,i.z),null,d),e.rigid(n.accent??n.upper,new B(o*.3,l*.16,c*.46,2,l*.06),r,H(m+o*.02,f+l*1.02,i.z,0,0,-.5)),e.rigid(n.accent??n.upper,new B(o*.1,l*1,c*.8,2,l*.12),r,H(m-o*.45,f+l*.75,i.z,0,0,.12)),e.rigid(n.upper,new B(o*.13,l*1.15,c*.42,3,l*.1),r,H(m-o*.045,f+l*1.42,i.z,0,0,-.42));for(let t=0;t<5;t++){let a=m+o*(.13-t*.052),s=f+l*(.86+t*.105)+.007;for(let t of[-1,1]){let o=new _(.0034,c*.4,2,6);o.rotateX(Math.PI/2),o.rotateY(t*.42),e.rigid(n.lace??n.sole,o,r,H(a,s,i.z))}}e.rigid(n.accent??n.upper,new B(o*.03,l*.5,c*.2,2,l*.04),r,H(m-o*.5,f+l*1.5,i.z,0,0,.1));let b=i.y+.06,x=f+l*1.1;e.rigid(n.cuff??n.upper,new p(c*.48,c*.56,b-x,16),r,H(i.x-o*.01,(b+x)/2,i.z)),e.rigid(n.cuff??n.upper,new s(c*.47,.012,8,18),r,H(i.x-o*.01,x+.012,i.z,Math.PI/2,0,0))}var _t={ren:{url:`/art/chars/ren_sheet.jpg`,flip:!1,skinBox:[640,300,680,390],parts:{arm:[{u0:.75,u1:.25,ortho:!0,rows:[[0,293,627,694],[.13,302,624,695],[.35,330,622,691],[.58,398,639,684],[.72,440,650,692],[1,497,657,698]]}],jacket:[{u0:.75,u1:.34,rows:[[0,265,952,1e3],[.12,290,952,1034],[.4,360,952,1016],[.7,445,952,1008],[1,500,952,1003]],fade:[0,.1]},{u0:.75,u1:1.1,rows:[[0,265,952,907],[.12,290,952,870],[.4,360,952,886],[.7,445,952,890],[1,500,952,874]],fade:[0,.08]}],pants:[{u0:.75,u1:.25,ortho:!0,rows:[[0,548,605,718],[.2,575,601,720],[.45,640,592,714],[.7,715,588,706],[.9,780,588,698],[1,812,594,688]]}]}},mika:{url:`/art/chars/mika_sheet.jpg`,flip:!0,skinBox:[758,355,790,415],parts:{arm:[{u0:.75,u1:.25,ortho:!0,rows:[[0,225,730,776],[.44,350,745,784],[.585,392,760,795],[.9,422,773,800],[1,440,776,804]]}],sleeve:[{u0:.75,u1:.25,ortho:!0,rows:[[0,231,730,779],[.5,290,725,783],[.8,320,728,786],[1,348,733,790]]}],jacket:[{u0:.4,u1:.32,rows:[[0,232,780,800],[.5,280,786,806],[1,318,790,812]],fade:[.4,0]},{u0:.75,u1:.36,rows:[[0,237,515,452],[.5,285,515,462],[1,332,515,467]],fade:[0,.12]},{u0:.75,u1:1.12,rows:[[0,237,515,583],[.5,285,515,578],[1,332,515,570]],fade:[0,.1]}],pants:[{u0:.22,u1:1,rows:[[0,405,430,511],[.3,493,425,511],[.65,595,405,496],[.85,650,400,478],[1,697,412,463]],fade:[.1,.05]}],guard:[{u0:.75,u1:.25,ortho:!0,rows:[[0,702,740,799],[.5,770,752,798],[1,838,758,798]]}]}}},vt=new Map,yt=new Map,bt=null;function xt(){return bt||(bt=Promise.all(Object.keys(_t).map(e=>new Promise(t=>{let n=_t[e],r=new Image;r.onload=()=>{let i=document.createElement(`canvas`);i.width=r.naturalWidth,i.height=r.naturalHeight;let a=i.getContext(`2d`,{willReadFrequently:!0});n.flip&&(a.translate(i.width,0),a.scale(-1,1)),a.drawImage(r,0,0),a.setTransform(1,0,0,1,0,0);let o=a.getImageData(0,0,i.width,i.height);vt.set(e,o);let[s,c,l,u]=n.skinBox,d=0,f=0,p=0,m=0;for(let e=c;e<u;e++)for(let t=s;t<l;t++){let n=(e*o.width+t)*4;d+=o.data[n],f+=o.data[n+1],p+=o.data[n+2],m++}let h=e=>Math.round(Math.max(0,Math.min(255,e/m))).toString(16).padStart(2,`0`);yt.set(e,`#`+h(d)+h(f)+h(p)),t()},r.onerror=()=>t(),r.src=n.url}))).then(()=>void 0),bt)}var St=e=>vt.has(e);function Ct(e,t,n=1){let r=vt.get(e);if(!r)return null;let i=0,a=0,o=0,s=0;for(let e=t[1];e<t[3];e++)for(let n=t[0];n<t[2];n++){let t=(e*r.width+n)*4;i+=r.data[t],a+=r.data[t+1],o+=r.data[t+2],s++}let c=e=>Math.round(Math.max(0,Math.min(255,e/s*n))).toString(16).padStart(2,`0`);return`#`+c(i)+c(a)+c(o)}var wt=e=>yt.get(e)??null,Tt=e=>e-Math.floor(e);function Et(e,t,n,r,i,a=1){let o=vt.get(r),s=_t[r].parts[i];if(!o||!s)return!1;let c=o.data,l=o.width,u=o.height,d=s.map(e=>{let t=new Float32Array(n),r=new Float32Array(n),i=new Float32Array(n);for(let a=0;a<n;a++){let o=(a+.5)/n,s=e.rows,c=0;for(;c<s.length-2&&s[c+1][0]<=o;)c++;let l=Math.max(0,Math.min(1,(o-s[c][0])/(s[c+1][0]-s[c][0])));t[a]=s[c][1]+(s[c+1][1]-s[c][1])*l,r[a]=s[c][2]+(s[c+1][2]-s[c][2])*l,i[a]=s[c][3]+(s[c+1][3]-s[c][3])*l}return{st:e,y:t,a:r,b:i}}),f=e.getImageData(0,0,t,n),p=f.data,m=[0,0,0];for(let e=0;e<t;e++){let r=(e+.5)/t,i=[];for(let e of[r,Tt(.5-r+1)]){for(let t=0;t<s.length;t++){let n=s[t];for(let r of[-1,0,1]){let a=(e+r-n.u0)/(n.u1-n.u0);if(a<0||a>1)continue;let o=n.fade??[0,0],s=Math.min(o[0]>0?Math.min(1,a/o[0]):1,o[1]>0?Math.min(1,(1-a)/o[1]):1);i.push({k:t,q:n.ortho?(1-Math.cos(a*Math.PI))/2:a,w:s*s*(3-2*s),tMax:n.tMax??2});break}}if(i.length)break}if(i.length)for(let r=0;r<n;r++){let o=0;m[0]=m[1]=m[2]=0;let s=(r+.5)/n;for(let e of i){let t=d[e.k],n=e.w*Math.max(0,Math.min(1,(e.tMax-s)/.04));if(n<=0)continue;let i=Math.max(0,Math.min(l-1.001,t.a[r]+(t.b[r]-t.a[r])*e.q)),a=Math.max(0,Math.min(u-1.001,t.y[r])),f=i|0,p=a|0,h=i-f,g=a-p,_=(p*l+f)*4,v=_+4,y=_+l*4,b=y+4;for(let e=0;e<3;e++)m[e]+=n*((c[_+e]*(1-h)+c[v+e]*h)*(1-g)+(c[y+e]*(1-h)+c[b+e]*h)*g);o+=n}if(o<=0)continue;let f=(r*t+e)*4,h=Math.min(1,o);for(let e=0;e<3;e++)p[f+e]+=(Math.min(255,m[e]/o*a)-p[f+e])*h}}return e.putImageData(f,0,0),!0}var Dt={ren:{url:`/art/chars/ren_facetex.jpg`,flip:!1,init:[-40,-20,-15],lm:{eyeNC:[260,105],eyeNi:[280,108],eyeNo:[236,100],eyeFC:[358,138],eyeFi:[340,134],eyeFo:[376,145],browNo:[234,69],browNp:[258,64],browNi:[304,86],browFi:[334,100],browFo:[386,120],nasion:[319,108],noseTip:[335,158],subnasale:[320,176],alaN:[285,162],alaF:[345,173],mouthN:[256,208],mouthF:[332,214],lipTop:[309,197],stomion:[308,207],lipBot:[306,224],pogonion:[313,258],menton:[304,306],gonionN:[138,240],jawMidN:[208,286],tragus:[128,172],earTop:[89,114],earLobe:[108,204]}},mika:{url:`/art/chars/mika_facetex2.jpg`,flip:!1,init:[-30,-5,-5],lm:{eyeNC:[333,313],eyeNi:[377,323],eyeNo:[289,303],eyeFC:[513,312],eyeFi:[477,320],eyeFo:[549,304],browNo:[281,244],browNi:[392,278],browFi:[486,275],nasion:[432,300],noseTip:[450,441],subnasale:[435,468],alaN:[384,438],alaF:[471,443],mouthN:[353,509],mouthF:[478,504],lipTop:[434,497],stomion:[432,512],lipBot:[428,545],pogonion:[410,570],menton:[406,596],gonionN:[198,425],jawMidN:[303,550],tragus:[136,297],earTop:[80,209],earLobe:[132,345]}}},Ot=new Map,kt=null;function At(){return kt||(kt=Promise.all(Object.keys(Dt).map(e=>new Promise(t=>{let n=new Image;n.onload=()=>{let r=document.createElement(`canvas`);r.width=n.naturalWidth,r.height=n.naturalHeight;let i=r.getContext(`2d`,{willReadFrequently:!0});Dt[e].flip&&(i.translate(r.width,0),i.scale(-1,1)),i.drawImage(n,0,0),i.setTransform(1,0,0,1,0,0),Ot.set(e,i.getImageData(0,0,r.width,r.height)),t()},n.onerror=()=>t(),n.src=Dt[e].url})).concat([xt()])).then(()=>void 0),kt)}var jt=e=>Ot.get(e)??null,Mt=e=>Dt[e].lm,Nt=e=>Dt[e].init,Pt=e=>Dt[e].url,Ft=e=>Dt[e].flip;function It(e,t){let n=Ot.get(e);if(!n)return null;let r=[0,0,0],i=0;for(let e=t[1];e<t[3];e++)for(let a=t[0];a<t[2];a++){let t=(e*n.width+a)*4;r[0]+=n.data[t],r[1]+=n.data[t+1],r[2]+=n.data[t+2],i++}return[r[0]/i,r[1]/i,r[2]/i]}function Lt(e,t,n,r){let i=e.width,a=e.height,o=e.data,s=Math.max(0,Math.min(i-1.001,t)),c=Math.max(0,Math.min(a-1.001,n)),l=s|0,u=c|0,d=s-l,f=c-u,p=(u*i+l)*4,m=p+4,h=p+i*4,g=h+4;for(let e=0;e<3;e++)r[e]=(o[p+e]*(1-d)+o[m+e]*d)*(1-f)+(o[h+e]*(1-d)+o[g+e]*d)*f}var Rt=Math.PI/180;function zt(e,t,n){let r=Math.cos(e*Rt),i=Math.sin(e*Rt),a=Math.cos(t*Rt),o=Math.sin(t*Rt),s=Math.cos(n*Rt),c=Math.sin(n*Rt),l=[r,0,i,o*i,a,-o*r,-a*i,o,a*r];return[s*l[0]-c*l[3],s*l[1]-c*l[4],s*l[2]-c*l[5],c*l[0]+s*l[3],c*l[1]+s*l[4],c*l[2]+s*l[5],l[6],l[7],l[8]]}function Bt(e,t,n){let r=e.length,i=n=>{let i=zt(n[0],n[1],n[2]),a=0,o=0,s=0,c=0,l=[];for(let n=0;n<r;n++){let[r,u,d]=e[n],f=i[0]*r+i[1]*u+i[2]*d,p=-(i[3]*r+i[4]*u+i[5]*d);l.push([f,p]),a+=f,o+=p,s+=t[n][0],c+=t[n][1]}a/=r,o/=r,s/=r,c/=r;let u=0,d=0;for(let e=0;e<r;e++){let n=l[e][0]-a,r=l[e][1]-o;u+=n*(t[e][0]-s)+r*(t[e][1]-c),d+=n*n+r*r}let f=u/d,p=s-f*a,m=c-f*o,h=0;for(let e=0;e<r;e++){let n=f*l[e][0]+p-t[e][0],r=f*l[e][1]+m-t[e][1];h+=n*n+r*r}return{R:i,s:f,tx:p,ty:m,err:Math.sqrt(h/r)}},a=[n[0],n[1],n[2]],o=i(a);for(let e of[10,5,2.5,1.2,.6,.3,.15])for(let t=0;t<12;t++){let t=!1;for(let n=0;n<3;n++)for(let r of[-1,1]){let s=[a[0],a[1],a[2]];s[n]+=r*e;let c=i(s);c.err<o.err-1e-6&&(o=c,a=s,t=!0)}if(!t)break}let{R:s,s:c,tx:l,ty:u}=o;return{project(e,t,n,r){r[0]=c*(s[0]*e+s[1]*t+s[2]*n)+l,r[1]=-c*(s[3]*e+s[4]*t+s[5]*n)+u,r[2]=s[6]*e+s[7]*t+s[8]*n},dir:[s[6],s[7],s[8]],right:[s[0],s[1],s[2]],up:[s[3],s[4],s[5]],s:c,err:o.err,angles:a}}function Vt(e,t){let n=t.length;for(let r=0;r<n;r++){let i=r;for(let t=r+1;t<n;t++)Math.abs(e[t][r])>Math.abs(e[i][r])&&(i=t);[e[r],e[i]]=[e[i],e[r]],[t[r],t[i]]=[t[i],t[r]];let a=e[r][r]||1e-12;for(let i=r+1;i<n;i++){let o=e[i][r]/a;if(o){for(let t=r;t<n;t++)e[i][t]-=o*e[r][t];t[i]-=o*t[r]}}}let r=Array(n).fill(0);for(let i=n-1;i>=0;i--){let a=t[i];for(let t=i+1;t<n;t++)a-=e[i][t]*r[t];r[i]=a/(e[i][i]||1e-12)}return r}var Ht=e=>e<1e-12?0:e*Math.log(e)*.5;function Ut(e,t,n=.02){let r=e.length,i=r+3,a=1/100,o=e.map(([e,t])=>[e*a,t*a]),s=e=>{let t=Array.from({length:i},()=>Array(i).fill(0)),a=Array(i).fill(0);for(let i=0;i<r;i++){for(let e=0;e<r;e++){let n=o[i][0]-o[e][0],r=o[i][1]-o[e][1];t[i][e]=Ht(n*n+r*r)}t[i][i]+=n,t[i][r]=1,t[i][r+1]=o[i][0],t[i][r+2]=o[i][1],t[r][i]=1,t[r+1][i]=o[i][0],t[r+2][i]=o[i][1],a[i]=e[i]}return Vt(t,a)},c=s(t.map(e=>e[0])),l=s(t.map(e=>e[1]));return(e,t,n)=>{let i=e*a,s=t*a,u=c[r]+c[r+1]*i+c[r+2]*s,d=l[r]+l[r+1]*i+l[r+2]*s;for(let e=0;e<r;e++){let t=i-o[e][0],n=s-o[e][1],r=Ht(t*t+n*n);u+=c[e]*r,d+=l[e]*r}n[0]=u,n[1]=d}}var Y=Math.PI/180;function X(e){let t=e.slice().sort((e,t)=>e[0]-t[0]),n=t.length,r=[],i=[],a=Array(n).fill(0);for(let e=0;e<n-1;e++)r[e]=t[e+1][0]-t[e][0],i[e]=(t[e+1][1]-t[e][1])/r[e];a[0]=i[0],a[n-1]=i[n-2];for(let e=1;e<n-1;e++)a[e]=i[e-1]*i[e]<=0?0:3*(r[e-1]+r[e])/((2*r[e]+r[e-1])/i[e-1]+(r[e]+2*r[e-1])/i[e]);return e=>{if(e<=t[0][0])return t[0][1];if(e>=t[n-1][0])return t[n-1][1];let i=0;for(;e>t[i+1][0];)i++;let o=(e-t[i][0])/r[i],s=o*o,c=s*o;return(2*c-3*s+1)*t[i][1]+(c-2*s+o)*r[i]*a[i]+(-2*c+3*s)*t[i+1][1]+(c-s)*r[i]*a[i+1]}}function Wt(e){let t=X(e.mid),n=X(e.base),r=X(e.midW),i=X(e.side),a=X(e.back),o=X(e.expo),s=X(e.jaw),c=(e,t,n,r,i)=>((e/n)**+i+(t/r)**+i)**(-1/i),l=(e,t)=>Math.exp(-e*e-t*t);function u(u,d){let f=Math.abs(u),p=Math.abs(Math.cos(u)),m=Math.abs(Math.sin(u)),h=1,g=d;if(d>e.dome){let t=Math.min(1,(d-e.dome)/(e.top-e.dome));h=Math.sqrt(Math.max(0,1-t*t)),g=e.dome}let _;if(f<=Math.PI/2){let a=n(g);_=c(p,m,a,i(g),o(g));let s=_*m;_+=(t(g)-a)*Math.exp(-((s/r(g))**1.7));let u=s-e.eyeZ;_-=e.socket*l(u/.02,(g-.001)/.012),_-=e.inner*l((s-.0165)/.007,(g+.001)/.011),_+=e.ball*l(u/.0135,g/.0078);let d=e.cheekAt??[58,-.02,22,.02];_+=e.cheek*l((f/Y-d[0])/d[2],(g-d[1])/d[3]),_+=e.ala*l((s-(e.alaZ??.0145))/.0058,(g-e.y.tip+.0025)/.0068),_-=e.temple*l((f/Y-74)/15,(g-.024)/.02),_-=.0022*l((s-e.mouthW)/.006,(g-e.y.stom)/.006),_-=.0012*l(s/.0035,(g-(e.y.sub+e.y.lipTop)/2)/.005)}else _=c(p,m,a(g),i(g),2.35);_*=h;let v=s(f/Y),y=G(v-(.011+.02*G(50*Y,130*Y,f)),v+.0015+(e.jawSoft??0)*G(28*Y,62*Y,f),d);if(y<1){let t=e.neckX,n=Math.sin(u),r=(t*Math.cos(u)+Math.sqrt(Math.max(1e-6,e.neckR*e.neckR-t*t*n*n)))*(1+.1*G(v-.05,v,d))*(1-.24*G(e.bot+.022,e.bot,d)),i=(e.jawFlush??0)*G(40*Y,66*Y,f)*(1-G(112*Y,150*Y,f)),a=i>0?r+Math.max(0,_*.985-r)*i*G(v-.045,v,d):r;_=a+(_-a)*y}return _}let d=(e,t)=>{let n=e/.1;for(let r=0;r<8;r++)n=Math.asin(Math.max(-1,Math.min(1,e/u(n,t))));let r=u(n,t);return[r*Math.cos(n),t,r*Math.sin(n)]},f=(e,t)=>{let n=e*Y,r=u(n,t);return[r*Math.cos(n),t,r*Math.sin(n)]},p=[];for(let t=0;t<=20;t++)p.push(e.dome+(e.top-e.dome)*Math.cos(t/20*Math.PI/2));let m=e.y.brow+.012,g=e.y.menton-.01,_=(e,t,n)=>{let r=Math.max(1,Math.round((e-t)/n));for(let n=1;n<=r;n++)p.push(e+(t-e)*n/r)};_(e.dome,m,.003),_(m,g,.00135),_(g,e.bot,.003);let v=p.length,y=Float32Array.from(p),b=e=>{if(e>=y[0])return 0;if(e<=y[v-1])return 1;let t=0,n=v-1;for(;n-t>1;){let r=t+n>>1;y[r]>=e?t=r:n=r}return(t+(y[t]-e)/(y[t]-y[n]))/(v-1)},x=e=>[.5-Math.atan2(e[2],e[0])/(2*Math.PI),b(e[1])],S=209*v,C=new Float32Array(S*3),w=new Float32Array(S*2);for(let e=0;e<v;e++)for(let t=0;t<209;t++){let n=t/208,r=(.5-n)*2*Math.PI,i=y[e],a=e===0?0:u(r,i),o=e*209+t;C[o*3]=a*Math.cos(r),C[o*3+1]=i,C[o*3+2]=a*Math.sin(r),w[o*2]=n,w[o*2+1]=1-e/(v-1)}let T=[];for(let e=0;e<v-1;e++)for(let t=0;t<208;t++){let n=e*209+t,r=n+1,i=n+209,a=i+1;T.push(n,r,i,r,a,i)}let D=new h;D.setAttribute(`position`,new E(C,3)),D.setAttribute(`uv`,new E(w,2)),D.setIndex(T),D.computeVertexNormals();let O=D.getAttribute(`normal`);{let t=6792;if(O.getX(t)*C[t*3]+O.getZ(t)*C[20378]<0){for(let e=0;e<T.length;e+=3){let t=T[e+1];T[e+1]=T[e+2],T[e+2]=t}D.setIndex(T),D.computeVertexNormals()}for(let e=0;e<v;e++){let t=e*209,n=t+208,r=O.getX(t)+O.getX(n),i=O.getY(t)+O.getY(n),a=O.getZ(t)+O.getZ(n),o=Math.hypot(r,i,a)||1;O.setXYZ(t,r/o,i/o,a/o),O.setXYZ(n,r/o,i/o,a/o)}for(let e=0;e<209;e++)O.setXYZ(e,0,1,0);for(let t=0;t<v;t++){let n=G(e.bot+.04,e.bot+.016,y[t]);if(!(n<=0))for(let r=0;r<209;r++){let i=t*209+r,a=C[i*3]-e.neckX,o=C[i*3+2],s=Math.hypot(a,o)||1,c=O.getX(i)*(1-n)+a/s*n,l=O.getY(i)*(1-n),u=O.getZ(i)*(1-n)+o/s*n,d=Math.hypot(c,l,u)||1;O.setXYZ(i,c/d,l/d,u/d)}}}return{R:u,at:d,pol:f,yToV:b,uvOf:x,NU:208,NV:v,ys:y,pos:C,nrm:O.array,geometry:D}}function Gt(e,t){let n=e.y,r=e.eyeZ,i=e.ear,a=e.eyeW??.0138,o={eyeNC:[r,0],eyeNi:[r-a,-.001],eyeNo:[r+a,.001],eyeFC:[-r,0],eyeFi:[-r+a,-.001],eyeFo:[-r-a,.001],browNo:[.047,n.brow+.005],browNp:[.035,n.brow+.006],browNi:[.013,n.brow-.002],browFi:[-.013,n.brow-.002],browFo:[-.047,n.brow+.005],nasion:[0,n.nasion],noseTip:[0,n.tip],subnasale:[0,n.sub],alaN:[(e.alaZ??.0145)+.002,n.tip-.003],alaF:[-(e.alaZ??.0145)-.002,n.tip-.003],mouthN:[e.mouthW,n.stom],mouthF:[-e.mouthW,n.stom],lipTop:[0,n.lipTop],stomion:[0,n.stom],lipBot:[0,n.lipBot],pogonion:[0,n.pog],menton:[0,n.menton+.0015],...e.lm},s={};for(let e of Object.keys(o))s[e]=t.at(o[e][0],o[e][1]);let c=t.pol(90,i.y)[2];return s.gonionN=t.pol(70,n.gonion+.004),s.jawMidN=t.pol(40,X(e.jaw)(40)+.004),s.tragus=[i.x+i.w*.45,i.y-i.h*.14,t.pol(80,i.y-i.h*.14)[2]+.002],s.earTop=[i.x-i.w*.25,i.y+i.h*.5,c+.01],s.earLobe=[i.x+i.w*.1,i.y-i.h*.5,c+.004],s}function Kt(e,t,n,r,i,a){if(Lt(e,t,n,i),r)for(let o of r){let r=o.b[0]-o.a[0],s=o.b[1]-o.a[1],c=Math.max(0,Math.min(1,((t-o.a[0])*r+(n-o.a[1])*s)/(r*r+s*s))),l=1-G(o.r*.55,o.r,Math.hypot(t-o.a[0]-r*c,n-o.a[1]-s*c));l>0&&(Lt(e,t+o.shift[0],n+o.shift[1],a),i[0]+=(a[0]-i[0])*l,i[1]+=(a[1]-i[1])*l,i[2]+=(a[2]-i[2])*l)}}var qt=new Map,Jt=e=>{let t=W(e);return[t.r**(1/2.2)*255,t.g**(1/2.2)*255,t.b**(1/2.2)*255]};function Yt(e,t){let n=e.width,r=e.height,i=n*r,a=e.data,o=new Float32Array(i),s=new Float32Array(i),c=new Float32Array(i),l=0,u=0;for(let e=0;e<i;e++){let t=a[e*4],n=a[e*4+1],r=a[e*4+2],i=.3*t+.59*n+.11*r;t>n&&n>r*.95&&t-r>18&&i>70&&i<250&&(o[e]=i,s[e]=1,l+=i,u++)}if(!u)return e;let d=Math.max(4,Math.round(n/13)),f=e=>{for(let t=0;t<3;t++){for(let t=0;t<r;t++){let r=0,i=t*n;for(let t=-d;t<n;t++)t+d<n&&(r+=e[i+t+d]),t-d-1>=0&&(r-=e[i+t-d-1]),t>=0&&(c[i+t]=r/(2*d+1))}for(let t=0;t<n;t++){let i=0;for(let a=-d;a<r;a++)a+d<r&&(i+=c[(a+d)*n+t]),a-d-1>=0&&(i-=c[(a-d-1)*n+t]),a>=0&&(e[a*n+t]=i/(2*d+1))}}};f(o),f(s);let p=l/u*1.03,m=new ImageData(new Uint8ClampedArray(a),n,r),h=m.data;for(let e=0;e<i;e++){if(s[e]<.1)continue;let n=1+(Math.max(.8,Math.min(1.5,p/(o[e]/s[e])))-1)*t*G(.1,.35,s[e]);h[e*4]=Math.min(255,a[e*4]*n),h[e*4+1]=Math.min(255,a[e*4+1]*n),h[e*4+2]=Math.min(255,a[e*4+2]*n)}return m}function Xt(e,t,n){let r=jt(e.id);if(!r)return null;let i=e.paint?.delight??0,a=i>0?Ke(`head:delit:`+e.id+`:`+i,()=>Yt(r,i)):r,o=Mt(e.id),s=Object.keys(o).filter(e=>n[e]),c=s.filter(e=>e!==`menton`&&e!==`jawMidN`),l=Bt(c.map(e=>n[e]),c.map(e=>o[e]),Nt(e.id)),u=[0,0,0],d=e.jawWarp?s:c,f=Ut(d.map(e=>{let t=n[e];return l.project(t[0],t[1],t[2],u),[u[0],u[1]]}),d.map(e=>o[e]),.03),p=Math.ceil(a.width/4)+2,m=Math.ceil(a.height/4)+2,h=new Float32Array(p*m).fill(-1e9);for(let e=0;e<t.pos.length/3;e++){l.project(t.pos[e*3],t.pos[e*3+1],t.pos[e*3+2],u);let n=Math.floor(u[0]/4)+1,r=Math.floor(u[1]/4)+1;if(!(n<0||r<0||n>=p||r>=m))for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let i=n+t,a=r+e;if(i<0||a<0||i>=p||a>=m)continue;let o=a*p+i;u[2]>h[o]&&(h[o]=u[2])}}return{cam:l,warp:f,img:a,depth:h,dw:p,dh:m,cell:4}}function Zt(e,t,n,r,i,a,o,s,c=.014){let{cam:l}=e,u=[0,0,0];l.project(t,n,r,u);let d=G(.05,.24,i*l.dir[0]+a*l.dir[1]+o*l.dir[2]);if(d>0){let t=Math.floor(u[0]/e.cell)+1,n=Math.floor(u[1]/e.cell)+1;t<0||n<0||t>=e.dw||n>=e.dh?d=0:d*=1-G(c,c*2.2,e.depth[n*e.dw+t]-u[2])}let f=u[2];e.warp(u[0],u[1],u),(u[0]<2||u[1]<2||u[0]>e.img.width-3||u[1]>e.img.height-3)&&(d=0),s[0]=u[0],s[1]=u[1],s[2]=d,s[3]=f}function Qt(e,t,n,r,i){let a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`,{willReadFrequently:!0}),s=Jt(e.skin),c=Jt(e.scalp),l=e.tint??[1,1,1],u=s;if(n&&e.matchSkin){let[t,r,i,a]=e.matchSkin.box,o=[0,0,0],c=n.img.data,d=n.img.width,f=0;for(let e=r;e<a;e++)for(let n=t;n<i;n++){let t=(e*d+n)*4;o[0]+=c[t],o[1]+=c[t+1],o[2]+=c[t+2],f++}let p=e.matchSkin.amount;u=[0,1,2].map(e=>{let t=o[e]/f*l[e];return t+(s[e]-t)*p}),l=[0,1,2].map(e=>l[e]*u[e]/Math.max(1,o[e]/f*l[e]))}let d=t.NU+1,f=d*t.NV,p=new Float32Array(f*8),m=[0,0,0,0],h=e.spec,g=X(h.jaw);for(let r=0;r<f;r++){let i=t.pos[r*3],a=t.pos[r*3+1],o=t.pos[r*3+2],s=t.nrm[r*3],c=t.nrm[r*3+1],l=t.nrm[r*3+2];if(n){Zt(n,i,a,o,s,c,l,m);let t=g(Math.abs(Math.atan2(o,i))/Y),u=e.underFade??[-.014,-.034],d=G(t+u[1],t+u[0],a),f=e.artMix?e.artMix(o,a,i):1,h=m[2]*d*f;if(!e.farDirect){let t=e.seam?e.seam(a):-.004;h*=G(t-(e.seamWidth?e.seamWidth(a):.016),t,o)}p[r*8]=m[0],p[r*8+1]=m[1],p[r*8+2]=h,Zt(n,i,a,-o,s,c,-l,m),p[r*8+3]=m[0],p[r*8+4]=m[1],p[r*8+5]=m[2]*d*f}let u=Math.atan2(o,i)/Y;p[r*8+6]=e.scalpAt?e.scalpAt(u,a):0,p[r*8+7]=G(h.bot,h.bot+.018,a)}let _=o.createImageData(r,i),v=_.data,y=[0,0,0],b=[0,0,0],x=n?e.hairPaint:void 0,S=x?Jt(x.colour):[0,0,0],C=new Float32Array(x?f:0);if(x)for(let e=0;e<f;e++)C[e]=x.at(Math.atan2(t.pos[e*3+2],t.pos[e*3])/Y,t.pos[e*3+1]);let w=n?e.eyeLift??0:0,T=[0,0,0],E=[...e.heal??[],...e.nearOnly??[]],D=[1,-1].map(e=>{let n=t.uvOf(t.at(e*h.eyeZ,0)),r=t.uvOf(t.at(e*(h.eyeZ+.014),0)),i=t.yToV(-.0055)-t.yToV(.0055);return[n[0],n[1],Math.abs(r[0]-n[0]),i/2]});for(let a=0;a<i;a++){let o=(a+.5)/i*(t.NV-1),f=Math.min(t.NV-2,Math.floor(o)),m=o-f;for(let o=0;o<r;o++){let h=(o+.5)/r*t.NU,g=Math.min(t.NU-1,Math.floor(h)),_=h-g,O=(f*d+g)*8,k=O+8,A=O+d*8,j=A+8,M=(1-_)*(1-m),ee=_*(1-m),te=(1-_)*m,N=_*m,P=e=>p[O+e]*M+p[k+e]*ee+p[A+e]*te+p[j+e]*N,ne=P(6),re=P(7),F=ne>.01?.72+.56*_n(o*.731+a*57.13):1,ie=ne*(.82+.18*_n(o*1.931+a*23.17)),ae=n&&e.cleanDark?1-e.cleanDark*(1-Math.min(1,P(2)+P(5))):1,oe=u[0]*(ae+(1-ae)*.25),se=u[1]*ae,ce=u[2]*ae*ae,I=oe+(c[0]*F-oe)*ie,L=se+(c[1]*F-se)*ie,le=ce+(c[2]*F-ce)*ie;if(n){let t=P(2),r=P(5);r>.003&&(Kt(n.img,P(3),P(4),E,b,T),I+=(b[0]*l[0]-I)*r,L+=(b[1]*l[1]-L)*r,le+=(b[2]*l[2]-le)*r),t>.003&&(Kt(n.img,P(0),P(1),e.heal,y,T),I+=(y[0]*l[0]-I)*t,L+=(y[1]*l[1]-L)*t,le+=(y[2]*l[2]-le)*t)}if(x){let e=C[Math.min(t.NV-1,f+ +(m>.5))*d+g+ +(_>.5)];if(e>0){let t=.3*I+.59*L+.11*le,n=Math.max(I,L,le)-Math.min(I,L,le),r=e*(x.dark?G(80,42,t):G(120,165,t)*G(60,30,n)),i=x.dark?.62+.38*Math.min(1,t/80):.55+.45*Math.min(1,(t-110)/110);I+=(S[0]*i-I)*r,L+=(S[1]*i-L)*r,le+=(S[2]*i-le)*r}}if(w){let e=(o+.5)/r,t=(a+.5)/i;for(let n of D){let r=(e-n[0])/n[2],i=(t-n[1])/n[3],a=r*r+i*i;if(a<4){let e=1+w*Math.exp(-a*1.2);I*=e,L*=e,le*=e}}}let ue=(a*r+o)*4;v[ue]=s[0]+(I-s[0])*re,v[ue+1]=s[1]+(L-s[1])*re,v[ue+2]=s[2]+(le-s[2])*re,v[ue+3]=255}}return o.putImageData(_,0,0),n||$t(o,r,i,e,t),a}function $t(e,t,n,r,i){let a=r.spec,o=e=>{let[r,a]=i.uvOf(e);return[r*t,a*n]};for(let s of[-1,1]){let[c,l]=o(i.at(s*a.eyeZ,0)),u=t*.02,d=n*.008;e.fillStyle=`#efe9e2`,e.beginPath(),e.ellipse(c,l,u,d,0,0,Math.PI*2),e.fill(),e.fillStyle=r.eye,e.beginPath(),e.arc(c,l,d*1.05,0,Math.PI*2),e.fill(),e.fillStyle=`#060508`,e.beginPath(),e.arc(c,l,d*.5,0,Math.PI*2),e.fill(),e.strokeStyle=`#120a0a`,e.lineWidth=n*.004,e.beginPath(),e.ellipse(c,l,u,d,0,Math.PI,Math.PI*2),e.stroke();let[f,p]=o(i.at(s*.034,a.y.brow));e.strokeStyle=r.brow,e.lineWidth=n*.008,e.lineCap=`round`,e.beginPath(),e.moveTo(f-u*1.2,p),e.lineTo(f+u*1.2,p),e.stroke()}let[s,c]=o(i.at(0,a.y.stom)),l=o(i.at(-a.mouthW,a.y.stom))[0]-s;e.strokeStyle=r.lip,e.lineWidth=n*.012,e.beginPath(),e.moveTo(s-l,c),e.lineTo(s+l,c),e.stroke(),e.strokeStyle=`#2c0e0c`,e.lineWidth=n*.003,e.beginPath(),e.moveTo(s-l,c),e.lineTo(s+l,c),e.stroke()}function Z(e,t,n,r,i,a,o){let s=(e,i)=>{let[a,o]=t.uvOf(t.at(e,i));return[a*n,o*r]},c=.003,l=s(i,a),u=s(i+o*c,a),d=s(i-o*c,a),f=s(i,a+c),p=s(i,a-c),m=(u[0]-d[0])/(2*c),h=(u[1]-d[1])/(2*c),g=(f[0]-p[0])/(2*c),_=(f[1]-p[1])/(2*c);return e.setTransform(m,h,g,_,l[0],l[1]),Math.sqrt(Math.abs(m*_-g*h))}function en(e,t,n,r,i,a,o=5){let[s,c]=t.uvOf(t.at(i,a)),l=e.getImageData(Math.round(s*n)-o,Math.round(c*r)-o,2*o+1,2*o+1).data,u=0,d=0,f=0,p=l.length/4;for(let e=0;e<p;e++)u+=l[e*4],d+=l[e*4+1],f+=l[e*4+2];return[u/p,d/p,f/p]}var tn=(e,t=1,n=1)=>`rgba(${Math.round(Math.min(255,e[0]*n))},${Math.round(Math.min(255,e[1]*n))},${Math.round(Math.min(255,e[2]*n))},${t})`;function Q(e,t,n,r,i,a,o){let s=0,c=0,l=0,u=1;if(a[0]===`#`)s=parseInt(a.slice(1,3),16),c=parseInt(a.slice(3,5),16),l=parseInt(a.slice(5,7),16);else{let e=a.match(/[\d.]+/g).map(Number);s=e[0],c=e[1],l=e[2],u=e[3]??1}let d=e.getTransform(),f=o/(Math.sqrt(Math.abs(d.a*d.d-d.b*d.c))||1),p=r+f,m=i+f,h=Math.max(0,1-2*f/Math.min(p,m));e.save(),e.translate(t,n),e.scale(p,m);let g=e.createRadialGradient(0,0,h,0,0,1);for(let e=0;e<=6;e++){let t=e/6,n=1-t*t*(3-2*t);g.addColorStop(t,`rgba(${s},${c},${l},${u*n})`)}e.fillStyle=g,e.beginPath(),e.arc(0,0,1,0,Math.PI*2),e.fill(),e.restore()}var nn=(e,t,n,r,i)=>{let a=1-i,o=a*a*a,s=3*a*a*i,c=3*a*i*i,l=i*i*i;return[o*e[0]+s*t[0]+c*n[0]+l*r[0],o*e[1]+s*t[1]+c*n[1]+l*r[1]]};function rn(e){let t=e.halfW,n=e.up,r=e.down,i=e.lift,a=[-t,-9e-4],o=[t,i],s=[[a,[-t*.66,n*.78],[-t*.2,n*1.12],[t*.2,n]],[[t*.2,n],[t*.56,n*.9],[t*.84,i+n*.34],o]],c=[[a,[-t*.72,-r*.66],[-t*.36,-r],[t*.04,-r]],[[t*.04,-r],[t*.46,-r],[t*.8,-r*.5+i*.3],o]],l=(e,t)=>{let n=[];for(let r=0;r<=t;r++){let i=r/t*2,a=Math.min(1,Math.floor(i));n.push(nn(e[a][0],e[a][1],e[a][2],e[a][3],i-a))}return n};return{up:l(s,28),lo:l(c,28),inner:a,outer:o}}function an(e,t,n,r){Q(e,0,0,t.halfW+.0012,t.up+.0012,tn(r),.0022*n),Q(e,t.halfW*.12,t.up+.0016,t.halfW*.98,.0034,t.shadow,.003*n),Q(e,t.halfW*.86,t.lift+.0012,.0042,.003,t.shadow,.0026*n),Q(e,8e-4,-t.down-.0026,t.halfW*.7,.0012,tn(r,.35,1.08),.0018*n)}function on(e,t,n,r,i){let{up:a,lo:o,outer:s}=rn(t),c=t.halfW;an(e,t,n,i),e.save(),(()=>{e.beginPath(),e.moveTo(a[0][0],a[0][1]);for(let t of a)e.lineTo(t[0],t[1]);for(let t=o.length-1;t>=0;t--)e.lineTo(o[t][0],o[t][1]);e.closePath()})(),e.clip(),e.fillStyle=t.white??`#cfc9c7`,e.fillRect(-c-.002,-t.down-.002,2*c+.004,t.up+t.down+.004);let l=e.createRadialGradient(0,0,c*.4,0,0,c*1.08);l.addColorStop(0,`rgba(120,96,104,0)`),l.addColorStop(1,`rgba(120,96,104,0.5)`),e.fillStyle=l,e.fillRect(-c-.002,-t.down-.002,2*c+.004,t.up+t.down+.004),e.fillStyle=`rgba(198,128,122,0.8)`,e.beginPath(),e.ellipse(-c+.0012,-7e-4,.0017,.0013,0,0,Math.PI*2),e.fill();let u=3e-4,d=5e-4,f=t.irisR;l=e.createRadialGradient(u,d,0,u,d,f),l.addColorStop(0,t.irisDark),l.addColorStop(.42,t.irisDark),l.addColorStop(.6,t.iris),l.addColorStop(.8,t.iris),l.addColorStop(.9,t.irisDark),l.addColorStop(1,`#0c1012`),e.fillStyle=l,e.beginPath(),e.arc(u,d,f,0,Math.PI*2),e.fill(),e.lineWidth=22e-5;for(let t=0;t<30;t++){let n=t/30*Math.PI*2+t%3*.07,r=f*.44,i=f*(.78+.12*(t*7%5)/5);e.strokeStyle=t%2?`rgba(255,255,255,0.16)`:`rgba(10,14,16,0.2)`,e.beginPath(),e.moveTo(u+Math.cos(n)*r,d+Math.sin(n)*r),e.lineTo(u+Math.cos(n)*i,d+Math.sin(n)*i),e.stroke()}e.fillStyle=`rgba(255,255,255,0.2)`,e.beginPath(),e.ellipse(u,d-f*.46,f*.6,f*.32,0,0,Math.PI*2),e.fill(),e.fillStyle=`#050506`,e.beginPath(),e.arc(u,d,f*.4,0,Math.PI*2),e.fill(),l=e.createLinearGradient(0,t.up,0,t.up-.0042),l.addColorStop(0,`rgba(28,18,24,0.72)`),l.addColorStop(1,`rgba(28,18,24,0)`),e.fillStyle=l,e.fillRect(-c-.002,-t.down-.002,2*c+.004,t.up+t.down+.004),e.fillStyle=`#ffffff`,e.beginPath(),e.arc(u-.0021*r,.0026,.00125,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255,255,255,0.75)`,e.beginPath(),e.arc(u+.0022*r,-.0014,58e-5,0,Math.PI*2),e.fill(),e.restore(),e.strokeStyle=`rgba(70,40,42,0.5)`,e.lineWidth=42e-5,e.lineCap=`round`,e.beginPath(),e.moveTo(o[9][0],o[9][1]);for(let t=10;t<o.length;t++)e.lineTo(o[t][0],o[t][1]);e.stroke(),e.fillStyle=t.lash,e.beginPath(),e.moveTo(a[0][0],a[0][1]-2e-4);for(let t of a)e.lineTo(t[0],t[1]-25e-5);e.lineTo(s[0]+t.wing,s[1]+t.wing*.6);for(let t=a.length-1;t>=0;t--){let n=t/(a.length-1);e.lineTo(a[t][0],a[t][1]+5e-4+.0014*G(0,.5,n)+7e-4*G(.55,1,n))}e.closePath(),e.fill(),e.strokeStyle=t.lash,e.lineWidth=34e-5;for(let t=0;t<6;t++){let n=a[17+t*2],r=.0013+3e-4*t;e.beginPath(),e.moveTo(n[0],n[1]+.0012),e.lineTo(n[0]+r*.75,n[1]+.0012+r),e.stroke()}e.strokeStyle=`rgba(96,58,56,0.62)`,e.lineWidth=42e-5,e.beginPath(),e.moveTo(-c*.7,t.up*.7+.0021),e.bezierCurveTo(-c*.25,t.up+.0036,c*.4,t.up+.0034,c*.96,t.lift+.0034),e.stroke()}function sn(e,t,n,r,i){an(e,t,n,r);let a=t.halfW,o=i?-t.down*.1:-t.down*.62;e.strokeStyle=t.lash,e.lineCap=`round`,e.lineWidth=.0012,e.beginPath(),e.moveTo(-a*.94,-.0012),e.bezierCurveTo(-a*.4,o*1.25,a*.4,o*1.25,a,t.lift*.5-4e-4),e.stroke(),e.lineWidth=36e-5;for(let n=0;n<7;n++){let r=.3+n*.1,i=nn([-a*.94,-.0012],[-a*.4,o*1.25],[a*.4,o*1.25],[a,t.lift*.5-4e-4],r);e.beginPath(),e.moveTo(i[0],i[1]),e.lineTo(i[0]+6e-4+6e-4*r,i[1]-.0012-5e-4*r),e.stroke()}e.strokeStyle=`rgba(96,58,56,0.4)`,e.lineWidth=4e-4,e.beginPath(),e.moveTo(-a*.6,t.up*.5),e.bezierCurveTo(-a*.2,t.up*.9,a*.4,t.up*.9,a*.9,t.lift+.002),e.stroke()}function cn(e,t,n,r){let i=t.halfW,a=t.up,o=t.down,s=t.lift;Q(e,0,(a-o)/2,i+.0035,(a+o)/2+.003,tn(r),.004*n),Q(e,0,-o-.0024,i*.5,.0019,`rgba(120,72,62,0.3)`,.0022*n);let c=t=>{t&&e.moveTo(-i,s),e.bezierCurveTo(-i*.6,s*.2-2e-4,-i*.25,-4e-4,0,-8e-4),e.bezierCurveTo(i*.25,-4e-4,i*.6,s*.2-2e-4,i,s)};e.save(),e.shadowColor=t.upper,e.shadowBlur=5e-4*n;let l=e.createLinearGradient(0,a,0,-.001);l.addColorStop(0,t.upper),l.addColorStop(.55,t.upper),l.addColorStop(1,t.line),e.fillStyle=l,e.beginPath(),c(!0),e.bezierCurveTo(i*.7,s+a*.42,i*.42,a*.98,i*.2,a),e.quadraticCurveTo(i*.09,a-t.dip*.15,0,a-t.dip),e.quadraticCurveTo(-i*.09,a-t.dip*.15,-i*.2,a),e.bezierCurveTo(-i*.42,a*.98,-i*.7,s+a*.42,-i,s),e.fill(),l=e.createRadialGradient(0,-o*.42,o*.1,0,-o*.42,i*.95),l.addColorStop(0,t.lower),l.addColorStop(.45,t.lower),l.addColorStop(1,t.upper),e.shadowColor=t.lower,e.fillStyle=l,e.beginPath(),c(!0),e.bezierCurveTo(i*.9,-o*.28,i*.5,-o*1.04,0,-o),e.bezierCurveTo(-i*.5,-o*1.04,-i*.9,-o*.28,-i,s),e.fill(),e.restore(),e.strokeStyle=t.line,e.lineWidth=58e-5,e.lineCap=`round`,e.beginPath(),c(!0),e.stroke();for(let t of[-1,1])Q(e,t*(i+3e-4),s+3e-4,7e-4,6e-4,`rgba(84,38,40,0.32)`,.001*n);for(let t of[-1,1])Q(e,t*i*.8,s*.6+(a-o)*.2,i*.2,(a+o)*.42,`rgba(110,40,48,0.22)`,.0016*n);Q(e,0,a*.5,i*.3,a*.22,`rgba(255,236,232,0.16)`,.0012*n);let u=t.gloss??.3;Q(e,.0012,-o*.44,i*.24,o*.1,`rgba(255,255,255,${u})`,.0014*n),Q(e,0,a-t.dip+9e-4,i*.1,5e-4,`rgba(255,255,255,${u*.6})`,8e-4*n)}function ln(e,t,n,r){let i=Jt(t.colour),a=e=>{let n=1-e;return[n*n*t.inner[0]+2*n*e*(2*t.arch[0]-(t.inner[0]+t.tail[0])/2)+e*e*t.tail[0],n*n*t.inner[1]+2*n*e*(2*t.arch[1]-(t.inner[1]+t.tail[1])/2)+e*e*t.tail[1]]},o=e=>t.thick*(.5*(.6+.4*G(0,.28,e))*(1-.9*e**1.25)+.03);e.save(),e.shadowColor=tn(i,.7),e.shadowBlur=.0011*n,e.fillStyle=tn(i,.74),e.beginPath();for(let t=0;t<=20;t++){let n=a(t/20);t?e.lineTo(n[0],n[1]+o(t/20)):e.moveTo(n[0],n[1]+o(0))}for(let t=20;t>=0;t--){let n=a(t/20);e.lineTo(n[0],n[1]-o(t/20))}e.closePath(),e.fill(),e.restore(),e.strokeStyle=tn(i,.55,.7),e.lineWidth=22e-5,e.lineCap=`round`;for(let t=0;t<34;t++){let n=(t+.5)/34,r=a(n),i=o(n),s=t*37%11/11-.5;e.beginPath(),e.moveTo(r[0]-7e-4,r[1]+s*i*1.5-2e-4),e.lineTo(r[0]+.0011,r[1]+s*i*1.5+5e-4*(1-2*n)),e.stroke()}}function un(e,t,n){let r=e.getContext(`2d`,{willReadFrequently:!0}),i=e.width,a=e.height,o=t.spec,s=t.paint;if(s.eyes){let e=en(r,n,i,a,.02,o.y.brow+.024,7),t=en(r,n,i,a,.04,-.024,7),s=[(e[0]+t[0])/2,(e[1]+t[1])/2,(e[2]+t[2])/2];for(let e of[1,-1]){let t=Z(r,n,i,a,e*o.eyeZ,.006,e);Q(r,.001,0,.0255,.0165,tn(s),.006*t)}{let e=Z(r,n,i,a,0,.008,1);Q(r,0,0,.012,.0155,tn(s),.006*e)}let c=Z(r,n,i,a,0,(o.y.sub+o.y.lipTop)/2,1),l=(o.y.sub-o.y.lipTop)/2;Q(r,0,6e-4,.0165,l+.0022,tn(t),.0035*c),Q(r,0,l+.0034,.0145,.0038,tn(t,1,.93),.003*c);for(let e of[1,-1])Q(r,e*.0054,l+.0026,.0027,.0012,`rgba(70,34,30,0.62)`,.0012*c);Q(r,0,0,.0022,l*.8,`rgba(120,70,60,0.12)`,.0016*c);for(let e of[1,-1])Q(r,0,0,.0036,.006,`rgba(120,76,66,0.1)`,.004*Z(r,n,i,a,e*.0135,.004,e))}if(s.contour){let e=s.contour,t=o.y;{let o=Z(r,n,i,a,0,(t.brow+t.pog)/2,1);Q(r,0,0,.04,(t.brow-t.pog)/2+.006,`rgba(255,238,228,${.2*e})`,.02*o)}{let o=Z(r,n,i,a,0,(t.nasion+t.tip)/2,1),s=(t.nasion-t.tip)/2;Q(r,0,.001,.0017,s*.92,`rgba(255,250,244,${.3*e})`,.0022*o),Q(r,0,-s+.0026,.0026,.0022,`rgba(255,252,248,${.34*e})`,.0022*o);for(let t of[1,-1])Q(r,t*.0078,-s*.2,.0024,s*.72,`rgba(150,92,80,${.13*e})`,.0034*o)}for(let s of[1,-1]){let c=Z(r,n,i,a,s*o.eyeZ,t.brow*.62,s);Q(r,-.002,0,.014,.0036,`rgba(176,104,94,${.16*e})`,.004*c)}{let o=Z(r,n,i,a,0,t.pog+.002,1);Q(r,0,0,.0068,.0046,`rgba(255,246,238,${.2*e})`,.004*o)}for(let o of[1,-1]){let s=Z(r,n,i,a,o*.047,(t.stom+t.pog)/2,o);Q(r,0,0,.0085,.02,`rgba(150,92,80,${.12*e})`,.009*s)}}if(s.blush)for(let e of[1,-1]){let t=Z(r,n,i,a,e*.042,-.023,e);Q(r,0,0,.013,.0085,tn(Jt(s.blush[0]),s.blush[1]),.008*t)}if(s.brows)for(let e of[1,-1]){let t=en(r,n,i,a,e*o.eyeZ,o.y.brow+.013),c=Z(r,n,i,a,e*o.eyeZ,o.y.brow+(s.brows.drop??0),e);ln(r,s.brows,c,t)}if(s.lips){let e=en(r,n,i,a,o.mouthW+.012,o.y.stom-.004),t=Z(r,n,i,a,0,o.y.stom,1);cn(r,s.lips,t,e)}r.setTransform(1,0,0,1,0,0)}function dn(e,t,n,r){let i=e.width,a=e.height,o=document.createElement(`canvas`);o.width=i,o.height=a;let s=o.getContext(`2d`,{willReadFrequently:!0});if(s.drawImage(e,0,0),r===`neutral`&&!(t.paint?.eyes&&jt(t.id)))return o;let c=t.spec,l=e=>{let[t,r]=n.uvOf(e);return[t*i,r*a]},u=r===`blink`||r===`hurt`||r===`ko`,d=t.paint?.eyes&&jt(t.id)?t.paint.eyes:null;if(d){for(let e of[1,-1]){let t=en(s,n,i,a,e*c.eyeZ,(d.up+c.y.brow)/2+.001,3),o=Z(s,n,i,a,e*c.eyeZ,0,e),l=r===`smile`?{...d,up:d.up*.92,down:d.down*.66,lift:d.lift+5e-4}:d;u?sn(s,d,o,t,r===`hurt`):on(s,l,o,e,t)}s.setTransform(1,0,0,1,0,0)}else if(u)for(let o of[-1,1]){let[u,d]=l(n.at(o*c.eyeZ,0)),[f]=l(n.at(o*(c.eyeZ-.0155),0)),[p]=l(n.at(o*(c.eyeZ+.0155),0)),m=Math.abs(p-f)/2,h=(n.yToV(-.0058)-n.yToV(.0058))*a/2,g=Math.min(2.5*h,(n.yToV(0)-n.yToV(c.y.brow-.0045))*a),_=Math.round(u-m*1.3),v=Math.round(m*2.6),y=Math.round(d-g),b=Math.max(2,Math.round(g-h*.95)),x=Math.round(g+h*.85),S=document.createElement(`canvas`);S.width=v,S.height=x;let C=S.getContext(`2d`);C.drawImage(e,_,y,v,b,0,0,v,x),C.globalCompositeOperation=`destination-in`;let w=C.createLinearGradient(0,0,v,0);w.addColorStop(0,`rgba(0,0,0,0)`),w.addColorStop(.16,`#000`),w.addColorStop(.84,`#000`),w.addColorStop(1,`rgba(0,0,0,0)`),C.fillStyle=w,C.fillRect(0,0,v,x);let T=C.createLinearGradient(0,0,0,x);if(T.addColorStop(0,`rgba(0,0,0,0)`),T.addColorStop(.3,`#000`),T.addColorStop(1,`#000`),C.fillStyle=T,C.fillRect(0,0,v,x),s.save(),s.beginPath(),s.ellipse(u,d-g*.35,m*1.3,g*.65+h*.9,0,0,Math.PI*2),s.clip(),s.drawImage(S,_,y),t.lidTone){let e=en(s,n,i,a,o*c.eyeZ,-.016,4);s.setTransform(1,0,0,1,0,0),s.filter=`blur(${(h*.5).toFixed(1)}px)`,s.fillStyle=tn(e,t.lidTone),s.beginPath(),s.ellipse(u,d-g*.3,m*1.05,g*.5+h*.7,0,0,Math.PI*2),s.fill(),s.filter=`none`}s.restore();let E=f<p?1:-1,D=r===`hurt`?.35:.8;s.save(),s.lineCap=`round`,s.shadowColor=`rgba(20,10,10,0.55)`,s.shadowBlur=a*.003;for(let[e,t]of[[.0042,.55],[.0022,.9]])s.strokeStyle=`rgba(22,12,12,${t})`,s.lineWidth=a*e,s.beginPath(),s.moveTo(u-E*m*.92,d+h*.3),s.quadraticCurveTo(u+E*m*.1,d+h*(.3+D),u+E*m*1.02,d+h*.05),s.stroke();s.restore()}if(r===`smile`&&t.paint?.lips&&jt(t.id)){let e=t.paint.lips,r=en(s,n,i,a,c.mouthW+.012,c.y.stom-.004),o=Z(s,n,i,a,0,c.y.stom,1);cn(s,{...e,halfW:e.halfW*1.12,lift:e.lift+.0027,up:e.up*.94,down:e.down*.94},o,r),s.setTransform(1,0,0,1,0,0)}if(r===`smile`&&!(t.paint?.lips&&jt(t.id))&&jt(t.id)){let t=(n.yToV(c.y.stom-.001)-n.yToV(c.y.stom))*a*1e3,r=(t,n,r,i,a,o)=>{for(let c=Math.round(t-n);c<=Math.round(t+n);c++){let l=o((c-t)/n);Math.abs(l)<.25||(s.drawImage(e,c,r,1,i-r,c,r,1,i-r+l),s.drawImage(e,c,i,1,a-i,c,i+l,1,a-i-l))}},[i,o]=l(n.at(0,c.y.stom)),u=Math.abs(l(n.at(-c.mouthW,c.y.stom))[0]-i),d=.0034*t,f=1.9;r(i,u*f,o-.014*t,o,o+.014*t,e=>{let t=Math.abs(e)*f;return-d*(t<=1?t*t:Math.max(0,1-(t-1)/.8999999999999999)**2)});for(let e of[-1,1]){let[i,a]=l(n.at(e*c.eyeZ,0)),o=Math.abs(l(n.at(e*(c.eyeZ+.0155),0))[0]-i),s=.0058*t;r(i,o*1.5,a,a+s*.9,a+s*4,e=>-s*.3*Math.cos(Math.min(1,Math.abs(e))*Math.PI/2)**2)}}if(r!==`blink`&&r!==`neutral`&&r!==`smile`){let[e,t]=l(n.at(0,c.y.stom)),i=Math.abs(l(n.at(-c.mouthW,c.y.stom))[0]-e)*.92,o=(n.yToV(c.y.stom-.0034)-n.yToV(c.y.stom))*a,u=s.createLinearGradient(0,t-o*.2,0,t+o*1.25);if(u.addColorStop(0,`#1a0506`),u.addColorStop(.55,`#3a0d0e`),u.addColorStop(1,`#5a1a18`),s.fillStyle=u,s.beginPath(),s.ellipse(e,t+o*.52,i,o*.72,0,0,Math.PI*2),s.fill(),r===`attack`||r===`hurt`){let n=s.createLinearGradient(0,t,0,t+o*.42);n.addColorStop(0,`#6e625a`),n.addColorStop(.5,`#a89d92`),n.addColorStop(1,`#8f857b`),s.fillStyle=n,s.beginPath(),s.ellipse(e,t+o*.16,i*.6,o*.2,0,0,Math.PI*2),s.fill()}}return o}function fn(e,t,n){let r=pn(e.spec,e.surf),i=Math.round((t%1+1)%1*r.NS),a=(Math.round(n/1.38*r.NR)*r.cols+i)*3;return[r.pos[a],r.pos[a+1],r.pos[a+2]]}function pn(e,t){let n=e.ear,r=new Float32Array(3249),i=new Float32Array(2166),a=-12*Y,o=Math.cos(a),s=Math.sin(a);for(let e=0;e<=18;e++){let a=e/18*1.38;for(let c=0;c<=56;c++){let l=c/56*Math.PI*2,u=Math.cos(l),d=Math.sin(l),f=u>0?1+.1*u:1-.34*u*u,p=-n.w*.5*d*f,m=n.h*.5*u-.002,h=a<=1?a:1-(a-1)*.32;p*=h,m*=h;let g=(.0025+.0095*Math.max(0,-p/(n.w*.5)))*G(.08,.9,Math.min(a,1)),_=g+(.001+.0032*G(.42,.66,a)*(u>-.55?1:.4)-.0014*Math.exp(-(((a-.83)/.06)**2))+.003*Math.exp(-(((a-1)/.09)**2)));a>1&&(_=(g+.004)*(1-G(1,1.38,a))-.003*G(1.15,1.38,a));let v=n.x+p*o-m*s,y=n.y+p*s+m*o,b=t.pol(90-v/.08*40,y)[2],x=(e*57+c)*3;r[x]=v,r[x+1]=y,r[x+2]=b+_,i[(e*57+c)*2]=c/56,i[(e*57+c)*2+1]=1-e/18}}let c=[];for(let e=0;e<18;e++)for(let t=0;t<56;t++){let n=e*57+t,r=n+1,i=n+57,a=i+1;c.push(n,i,r,r,i,a)}return{pos:r,uv:i,idx:c,NS:56,NR:18,cols:57}}function mn(e,t){let n=t.pos.length/3,r=new Float32Array(n*3),i=.012,a=-.018,o=13*Y,s=Math.cos(o),c=Math.sin(o);for(let o=0;o<n;o++){let n=t.pos[o*3],l=t.pos[o*3+1],u=t.pos[o*3+2];if(n<.01||l>e.y.stom)continue;let d=Math.abs(Math.atan2(u,n))/Y,f=G(e.y.stom,e.y.stom-.0034,l)*(1-G(48,80,d));if(f*=1-.75*G(e.y.menton-.004,e.bot,l),f<=0)continue;let p=n-i,m=l-a;r[o*3]=(p*s+m*c+i-n)*f,r[o*3+1]=(-p*c+m*s+a-l)*f}return r}function hn(e,n){let r=n.spec,a=Wt(r),o=Gt(r,a),s=e.bind[U.head],c=new b(s.x+.012,s.y-.012-r.y.menton*n.scale,0),l=(e,t=new b)=>t.set(c.x+e[0]*n.scale,c.y+e[1]*n.scale,c.z+e[2]*n.scale),u=Xt(n,a,o),d=Ke(`head:`+n.key+`:neutral`,()=>{let e=Qt(n,a,u,2048,1024);return u&&n.paint&&un(e,n,a),e});for(let r of[`neutral`,`attack`,`hurt`,`ko`,`blink`,`smile`])e.faces[r]=Ke(`head:`+n.key+`:tex:`+r,()=>{let e=new O(dn(d,n,a,r));return e.colorSpace=i,e.anisotropy=8,e.wrapS=t,e});let f=W(n.skin);e.faceMat=wn(e.mat(`face`,at({map:e.faces.neutral,roughness:.6,metalness:0,clearcoat:.06,clearcoatRoughness:.45,envMapIntensity:Xe*.6,specularIntensity:.55,emissive:new C(16777215),emissiveMap:e.faces.neutral,emissiveIntensity:n.selfLight??.1,sheen:.08,sheenColor:W(`#ff8a6a`),sheenRoughness:.5})),.6,!0);let p=a.geometry.clone(),m=mn(r,a),g=p.getAttribute(`position`).count;p.scale(n.scale,n.scale,n.scale),p.translate(c.x,c.y,c.z);for(let e=0;e<m.length;e++)m[e]*=n.scale;p.morphAttributes.position=Array.from({length:4},(e,t)=>new E(t===3?m:new Float32Array(g*3),3)),p.morphAttributes.normal=Array.from({length:4},()=>new E(new Float32Array(g*3),3)),e.rigid(`face`,p,U.head);let _=pn(r,a),v=Ke(`head:`+n.key+`:ear`,()=>{let e=Me(256,96,e=>{let t=Jt(n.skin),r=n.tint??[1,1,1],i=e.createImageData(256,96),a=i.data,o=[0,0,0,0],s=[0,0,0],c=new Float32Array(_.cols*(_.NR+1)*3);if(u)for(let e=0;e<c.length/3;e++)Zt(u,_.pos[e*3],_.pos[e*3+1],_.pos[e*3+2],u.cam.dir[0],u.cam.dir[1],u.cam.dir[2],o,.05),c[e*3]=o[0],c[e*3+1]=o[1],c[e*3+2]=o[2];for(let e=0;e<96;e++)for(let n=0;n<256;n++){let i=(n+.5)/256*_.NS,o=Math.min(_.NS-1,Math.floor(i)),l=i-o,d=(e+.5)/96*_.NR,f=Math.min(_.NR-1,Math.floor(d)),p=d-f,m=(f*_.cols+o)*3,h=m+3,g=m+_.cols*3,v=g+3,y=e=>(c[m+e]*(1-l)+c[h+e]*l)*(1-p)+(c[g+e]*(1-l)+c[v+e]*l)*p,b=t[0],x=t[1],S=t[2],C=u?y(2)*(1-G(.95,1.2,d/_.NR*1.38)):0;C>.003&&u&&(Lt(u.img,y(0),y(1),s),b+=(s[0]*r[0]-b)*C,x+=(s[1]*r[1]-x)*C,S+=(s[2]*r[2]-S)*C);let w=(e*256+n)*4;a[w]=b,a[w+1]=x,a[w+2]=S,a[w+3]=255}e.putImageData(i,0,0)});return e.wrapS=t,e});wn(e.mat(`ear`,at({map:v,roughness:.6,clearcoat:.06,clearcoatRoughness:.45,envMapIntensity:Xe*.6,specularIntensity:.55,emissive:f.clone().multiplyScalar(.05),side:2})),.5,!0);for(let t of[1,-1]){let r=new h,i=new Float32Array(_.pos.length);for(let e=0;e<i.length/3;e++)i[e*3]=c.x+_.pos[e*3]*n.scale,i[e*3+1]=c.y+_.pos[e*3+1]*n.scale,i[e*3+2]=c.z+t*_.pos[e*3+2]*n.scale;r.setAttribute(`position`,new E(i,3)),r.setAttribute(`uv`,new E(_.uv.slice(),2));let a=_.idx.slice();if(t<0)for(let e=0;e<a.length;e+=3){let t=a[e+1];a[e+1]=a[e+2],a[e+2]=t}r.setIndex(a),r.computeVertexNormals(),e.rigid(`ear`,r,U.head)}let y=0,x=-1,S=``;e.faceRig={update(e,t,n,r){let i=t===`neutral`&&n>.45?`blink`:t;i!==S&&e.faceMat&&e.faces[i]&&(e.faceMat.map=e.faces[i],e.faceMat.emissiveMap&&(e.faceMat.emissiveMap=e.faces[i]),S=i);let a=t===`attack`?.75:t===`hurt`?.4:t===`ko`?.5:0,o=x<0?.016:Math.min(.1,Math.max(0,r-x));x=r,y+=(a-y)*Math.min(1,o*22),e.setMorph(3,y)}};let w={spec:r,surf:a,scale:n.scale,origin:c,cam:u?u.cam:null,toModel:l,lm:o,artAt:u?(e,t,n)=>{let r=[0,0,0,0];return Zt(u,e[0],e[1],e[2],t[0],t[1],t[2],r,.06),r[2]<.25?!1:(Lt(u.img,r[0],r[1],n),!0)}:null};return qt.set(n.id,w),w}var gn=e=>e-Math.floor(e),_n=e=>gn(Math.sin(e*127.1+311.7)*43758.5453);function vn(e,t){let n=(e,t)=>{let n=new C(e),r=Math.max(n.r,n.g,n.b),i=Math.min(1,t/Math.max(r,1e-4));return`#`+n.multiplyScalar(i).getHexString()};return{base:n(e,.05),light:n(t,.3)}}var yn=e=>{let t=Math.floor(e),n=e-t,r=n*n*(3-2*n);return _n(t)*(1-r)+_n(t+1)*r},bn=[0,.012,0];function xn(e,t,n,r=0){let i=e.surf,a=t*Y,o=Math.min(n,e.spec.top-5e-4),s=i.R(a,o),c=[s*Math.cos(a),o,s*Math.sin(a)],l=c[0]-bn[0],u=c[1]-bn[1],d=c[2]-bn[2];u<0&&(u*=.15);let f=Math.hypot(l,u,d)||1;return l/=f,u/=f,d/=f,{p:[c[0]+l*r,c[1]+u*r,c[2]+d*r],n:[l,u,d]}}function Sn(e,n){let r=n?256:1024,i=Jt(e.base),a=Jt(e.light),o=Jt(e.root),s=e.streak??1;return{map:Ke(`hair:`+e.key+(n?`:cmap`:`:map`),()=>{let e=Me(r,512,e=>{let t=e.createImageData(r,512),c=t.data;for(let e=0;e<r;e++){let t=e/r,l=yn(t*(n?9:46)),u=yn(t*(n?37:190)+17),d=_n(e*1.37);for(let f=0;f<512;f++){let p=f/512,m=yn(t*23+p*2.1)*.25,h=n?.3+.2*l*l+.36*u+.16*d+m-.35:.22+.5*l*l+.3*u+.12*d+m-.35;n&&(h+=.32*Math.exp(-(((p-.33-.06*l)/.12)**2))*(.4+.6*u)),h=Math.max(0,Math.min(1,h*s));let g=Math.max(0,1-p/.12)*.6,_=(f*r+e)*4;for(let e=0;e<3;e++){let t=i[e]+(a[e]-i[e])*h;c[_+e]=t+(o[e]-t)*g}c[_+3]=255}}e.putImageData(t,0,0)});return e.wrapS=t,e}),normal:Ke(`hair:`+e.key+(n?`:cnrm`:`:nrm`),()=>{let e=Me(r,64,e=>{let t=e.createImageData(r,64),i=t.data,a=e=>yn(e/r*(n?37:190)+17)*.7+yn(e/r*(n?90:460))*.4;for(let e=0;e<r;e++){let t=(a(e+1)-a(e-1))*2.2,n=Math.hypot(t,1);for(let a=0;a<64;a++){let o=(a*r+e)*4;i[o]=(-t/n*.5+.5)*255,i[o+1]=128,i[o+2]=(1/n*.5+.5)*255,i[o+3]=255}}e.putImageData(t,0,0)},!1);return e.wrapS=e.wrapT=t,e})}}function Cn(e,t,n,r=`hair`){let i=t.spec,a=e=>n.yMin+(i.top-6e-4-n.yMin)*Math.cos(e*Math.PI/2),o=new Float32Array(30003),s=new Float32Array(20002),c=new Uint8Array(10001),l=new b;for(let e=0;e<=72;e++){let r=e/72,i=a(r);for(let a=0;a<=136;a++){let u=a/136,d=(.5-u)*360,f=n.cover(d,i),p=xn(t,d,i,f>.01?n.thick(d,i)*G(.02,.7,f)+.0012:-.004);t.toModel(p.p,l);let m=e*137+a;o[m*3]=l.x,o[m*3+1]=l.y,o[m*3+2]=l.z,s[m*2]=u,s[m*2+1]=1-r,c[m]=+(f>.01)}}let u=[];for(let e=0;e<72;e++)for(let t=0;t<136;t++){let n=e*137+t,r=n+1,i=n+137,a=i+1;(c[n]||c[r]||c[i]||c[a])&&u.push(n,i,r,r,i,a)}let d=new h;d.setAttribute(`position`,new E(o,3)),d.setAttribute(`uv`,new E(s,2)),d.setIndex(u),d.computeVertexNormals();{let e=d.getAttribute(`normal`),n=2770,r=t.toModel(bn);if(e.getX(n)*(o[n*3]-r.x)+e.getY(n)*(o[8311]-r.y)+e.getZ(n)*(o[8312]-r.z)<0){for(let e=0;e<u.length;e+=3){let t=u[e+1];u[e+1]=u[e+2],u[e+2]=t}d.setIndex(u),d.computeVertexNormals()}let i=d.getAttribute(`normal`);for(let e=0;e<=72;e++){let t=e*137,n=t+136,r=i.getX(t)+i.getX(n),a=i.getY(t)+i.getY(n),o=i.getZ(t)+i.getZ(n),s=Math.hypot(r,a,o)||1;i.setXYZ(t,r/s,a/s,o/s),i.setXYZ(n,r/s,a/s,o/s)}}let{map:f,normal:p}=Sn(n,!1),m=Ke(`hair:`+n.key+`:alpha`,()=>Me(1024,512,(e,t,r)=>{let i=e.createImageData(t,r),o=i.data;for(let e=0;e<t;e++){let i=(e+.5)/t,s=(.5-i)*360,c=yn(i*230)-.5,l=yn(i*61+9)-.5;for(let i=0;i<r;i++){let u=n.cover(s,a((i+.5)/r)),d=G(.3,.6,u+(c*.55+l*.35)*4*u*(1-u)),f=(i*t+e)*4;o[f]=o[f+1]=o[f+2]=d*255,o[f+3]=255}}e.putImageData(i,0,0)},!1));wn(e.mat(r,at({map:f,normalMap:p,normalScale:new v(.5,.5),alphaMap:m,alphaTest:.5,alphaToCoverage:!0,roughness:(n.rough??.6)+.1,metalness:0,clearcoat:0,side:2,envMapIntensity:Xe*(n.env??.12)*.8,specularIntensity:(n.spec??.25)*.8})),n.rim??.2,!1,n.cap??.9,n.desat??0),e.rigid(r,d,U.head)}function wn(e,t,n=!1,r=0,i=0){let a=e.onBeforeCompile,o=e.customProgramCacheKey?e.customProgramCacheKey():``;return e.onBeforeCompile=(o,s)=>{a.call(e,o,s);let c=o.fragmentShader.replace(`outgoingLight += uRim * rim;`,`outgoingLight += uRim * rim * ${t.toFixed(3)}${n?` * smoothstep(-0.6, 0.1, normalize(normal).y)`:``};`);if(r>0){let e=(r*.6).toFixed(3),t=(r*.4).toFixed(3);c=c.replace(`outgoingLight = min(outgoingLight, vec3(6.0));`,`outgoingLight = min(outgoingLight, vec3(6.0));
          { float hm = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
            if (hm > ${e}) outgoingLight *= (${e} + ${t} * (1.0 - exp(-(hm - ${e}) / ${t}))) / hm; }`)}i>0&&(c=c.replace(`outgoingLight = min(outgoingLight, vec3(6.0));`,`outgoingLight = min(outgoingLight, vec3(6.0));
          outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722))), ${i.toFixed(3)});`)),o.fragmentShader=c},e.customProgramCacheKey=()=>o+`:rim`+t+(n?`s`:``)+`:`+r+`:`+i,e}var Tn=[-.008,.018,0];function En(e,t){let n=e.surf,r=e.spec.top,i=e.spec.bot+.004,a=.02,o=.22;for(let e=0;e<22;e++){let e=(a+o)/2,s=Tn[0]+t[0]*e,c=Tn[1]+t[1]*e,l=Tn[2]+t[2]*e;c>=r-2e-4||c<i||Math.hypot(s,l)>n.R(Math.atan2(l,s),c)?o=e:a=e}return[Tn[0]+t[0]*a,Tn[1]+t[1]*a,Tn[2]+t[2]*a]}var Dn=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},On=e=>Dn([e[0]-Tn[0],e[1]-Tn[1],e[2]-Tn[2]]);function kn(e,t,n){let r=n.seed>>>0,i=()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296,a=[],o=(t,r)=>{let o=[],s=[],c=t,l=Dn(r.dir),u=!1,d=r.yEnd===void 0?r.len/8:Math.min(n.step??.011,r.len/8),f=Math.round(r.len/d);for(let t=0;t<=f;t++){let n=u?s[s.length-1]:On(c);if(o.push(c),s.push(n),r.yEnd!==void 0&&t>=3&&c[1]<r.yEnd)break;if(u){let e=r.grav??.45;l=Dn([l[0]*(1-e),l[1]*(1-e)-e,l[2]*(1-e)]),c=[c[0]+l[0]*d,c[1]+l[1]*d,c[2]+l[2]*d];continue}let i=l[0]*n[0]+l[1]*n[1]+l[2]*n[2];l=Dn([l[0]-n[0]*i,l[1]-n[1]*i,l[2]-n[2]*i]);let a=[c[0]+l[0]*d,c[1]+l[1]*d,c[2]+l[2]*d],f=En(e,On(a));if((Math.hypot(f[0]-c[0],f[1]-c[1],f[2]-c[2])>d*1.35||r.freeBelow!==void 0&&f[1]<r.freeBelow)&&(u=!0),c=u?a:f,r.turn){let e=r.turn(c);l=Dn([l[0]+e[0],l[1]+e[1],l[2]+e[2]])}}let p=o.length,m=[];for(let e=0;e<p;e++){let t=e/(p-1),n=s[e],i=t*t,a=r.lift0+((r.lift1-r.lift0)*t**+(r.liftPow??1.6)+(r.bulge??0)*Math.sin(Math.PI*t))*(r.liftAt?r.liftAt(o[e]):1);m.push([o[e][0]+n[0]*a+(r.bend?r.bend[0]*i:0),o[e][1]+n[1]*a+(r.bend?r.bend[1]*i:0),o[e][2]+n[2]*a+(r.bend?r.bend[2]*i:0)])}a.push({pts:m,out:s,w:r.w,th:r.th??r.w*.36,u0:i(),uw:.22+i()*.2,tip:r.tip})},s=n.count,c=Math.PI*(3-Math.sqrt(5));for(let r=0;r<s;r++){let a=1-2*(r+.5)/s,l=Math.sqrt(1-a*a),u=r*c+(i()-.5)*.25,d=En(e,Dn([Math.cos(u)*l+(i()-.5)*.06,a+(i()-.5)*.06,Math.sin(u)*l+(i()-.5)*.06])),f=Math.atan2(d[2],d[0])/Y;if(t.cover(f,d[1])<.6)continue;let p=n.make(d,f,d[1],i);if(p){o(d,p);for(let e=0;e<(n.kids??0);e++){let e=On(d),t=Dn([p.dir[1]*e[2]-p.dir[2]*e[1],p.dir[2]*e[0]-p.dir[0]*e[2],p.dir[0]*e[1]-p.dir[1]*e[0]]),r=(i()-.5)*.9,a=n.spread??.7;o([d[0]+t[0]*p.w*r,d[1]+t[1]*p.w*r,d[2]+t[2]*p.w*r],{...p,dir:Dn([p.dir[0]+t[0]*r*a,p.dir[1]+t[1]*r*a,p.dir[2]+t[2]*r*a]),len:p.len*(.75+i()*.5),w:p.w*(.4+i()*.25),lift0:p.lift0+.001,lift1:p.lift1*(.9+i()*.55),th:void 0,yEnd:p.yEnd===void 0?void 0:p.yEnd+(i()-.35)*.02})}}}return a}function An(e,t,n,r,i=`hairCard`,a=6){let o=r.reduce((e,t)=>e+t.pts.length*a,0),s=new Float32Array(o*3),c=new Float32Array(o*2),l=[],u=new b,d=new b,f=new b,p=new b,m=new b,g=new Float32Array(o*3),_=0;for(let e of r){let n=e.pts.length;for(let r=0;r<n;r++){let i=r/(n-1),o=e.pts[Math.max(0,r-1)],l=e.pts[Math.min(n-1,r+1)];u.set(l[0]-o[0],l[1]-o[1],l[2]-o[2]).normalize(),f.set(e.out[r][0],e.out[r][1],e.out[r][2]),d.crossVectors(u,f),d.lengthSq()<1e-8&&d.set(0,0,1),d.normalize(),f.crossVectors(d,u).normalize();let h=Math.min(1,(e.root??.28)+2.6*i)*Math.max(0,1-i**+(e.tip??2.2))**.85+.012,v=e.w*h,y=e.th*(.35+.65*h);p.set(e.pts[r][0],e.pts[r][1],e.pts[r][2]);for(let n=0;n<a;n++){let o=n/a*Math.PI*2,l=Math.cos(o),u=Math.sin(o);m.copy(p).addScaledVector(d,v*l).addScaledVector(f,y*(u>0?u:u*.45));let h=(_+r*a+n)*3;s[h]=t.origin.x+m.x*t.scale,s[h+1]=t.origin.y+m.y*t.scale,s[h+2]=t.origin.z+m.z*t.scale,c[(_+r*a+n)*2]=e.u0+e.uw*(.5+.5*l),c[(_+r*a+n)*2+1]=1-i,m.copy(f).addScaledVector(d,l*.3).normalize(),g[h]=m.x,g[h+1]=m.y,g[h+2]=m.z}}for(let e=0;e<n-1;e++)for(let t=0;t<a;t++){let n=_+e*a+t,r=_+e*a+(t+1)%a,i=n+a,o=r+a;l.push(n,r,i,r,o,i)}_+=n*a}let v=new h;v.setAttribute(`position`,new E(s,3)),v.setAttribute(`uv`,new E(c,2)),v.setIndex(l),v.setAttribute(`normal`,new E(g,3));let{map:y}=Sn(n,!0);wn(e.mat(i,at({map:y,roughness:n.rough??.6,metalness:0,clearcoat:0,envMapIntensity:Xe*(n.env??.12),specularIntensity:n.spec??.25}),!0),n.rim??.12,!1,n.cap??.9,n.desat??0),e.rigid(i,v,U.head)}function jn(e,t,n){let r=n.centre??[-.008,.03,0],i=e.length,a=[],o=[],s=[0];for(let t=1;t<i;t++)s.push(s[t-1]+Math.max(1e-6,Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1],e[t][2]-e[t-1][2])));let c=e.map((t,n)=>{let r=Math.max(0,n-1),a=Math.min(i-1,n+1),o=s[a]-s[r];return[(e[a][0]-e[r][0])/o,(e[a][1]-e[r][1])/o,(e[a][2]-e[r][2])/o]}),l=0;for(let n=0;n<t;n++){let u=n/(t-1)*s[i-1];for(;l<i-2&&s[l+1]<u;)l++;let d=s[l+1]-s[l],f=Math.min(1,Math.max(0,(u-s[l])/d)),p=f*f,m=p*f,h=2*m-3*p+1,g=(m-2*p+f)*d,_=-2*m+3*p,v=(m-p)*d,y=[0,0,0];for(let t=0;t<3;t++)y[t]=h*e[l][t]+g*c[l][t]+_*e[l+1][t]+v*c[l+1][t];a.push(y),o.push(Dn([y[0]-r[0],Math.max(0,y[1]-r[1]),y[2]-r[2]]))}return{pts:a,out:o,w:n.w,th:n.th??n.w*.3,u0:n.u0,uw:n.uw??.3,tip:n.tip,root:n.root}}var Mn={top:.104,dome:.05,bot:-.129,mid:[[.05,.1035],[.038,.1035],[.022,.107],[.008,.1105],[-.004,.1085],[-.02,.1145],[-.034,.1225],[-.04,.1246],[-.0445,.121],[-.047,.1128],[-.052,.1118],[-.0574,.1138],[-.0644,.109],[-.0709,.1108],[-.0787,.105],[-.0922,.1076],[-.103,.1035],[-.1087,.0966]],base:[[.05,.1],[.038,.1],[.012,.1035],[.004,.0965],[0,.092],[-.008,.0905],[-.018,.0925],[-.03,.0975],[-.05,.1005],[-.065,.1005],[-.08,.098],[-.095,.097],[-.1087,.092]],midW:[[.05,.05],[.02,.03],[.006,.018],[-.004,.009],[-.02,.0085],[-.032,.0105],[-.041,.0125],[-.047,.0125],[-.0574,.021],[-.0644,.024],[-.0709,.022],[-.0787,.022],[-.0922,.024],[-.1087,.022]],side:[[.05,.0765],[.035,.0765],[.02,.075],[0,.0735],[-.02,.0725],[-.045,.067],[-.07,.059],[-.09,.051],[-.1087,.045]],back:[[.05,.096],[.035,.096],[.02,.097],[0,.095],[-.03,.088],[-.06,.076],[-.09,.068],[-.1087,.066]],expo:[[.05,2.4],[.01,2.6],[-.02,2.8],[-.05,2.5],[-.08,2.2],[-.1087,2.05]],jaw:[[0,-.1087],[30,-.105],[50,-.094],[66,-.071],[85,-.05],[105,-.04],[140,-.062],[180,-.066]],neckR:.064,neckX:-.012,eyeZ:.0305,mouthW:.0248,socket:.004,inner:.004,ball:.004,cheek:.006,ala:.0068,temple:.0035,y:{brow:.011,nasion:-.004,tip:-.04,sub:-.047,lipTop:-.0572,stom:-.0644,lipBot:-.0745,pog:-.0922,menton:-.1087,gonion:-.071},ear:{h:.06,w:.032,x:-.006,y:-.003}},Nn=X([[0,.057],[28,.059],[44,.062],[55,.046],[63,.004],[70,-.014],[77,.016],[84,.03],[102,.031],[112,.006],[124,-.034],[150,-.056],[180,-.06]]);function Pn(e,t){let n=vn(e.hair,e.hairLight);return{key:`ren:`+t,yMin:-.07,cover:(e,t)=>{let n=Nn(Math.abs(e));return G(n-.007,n+.007,t)},thick:()=>.002,base:t===0?`#0b0909`:n.base,light:t===0?`#52443b`:n.light,root:`#`+new C(t===0?`#0b0909`:n.base).multiplyScalar(.55).getHexString(),rough:.62,streak:1,env:.08,spec:.2,rim:.1,desat:.75}}function Fn(e,t,n,r){let i=Ln.indexOf(t),a=Pn(t,i),o=hn(e,{id:`ren`,spec:Mn,scale:1.03,skin:n,scalp:i===0?new C(t.hair).multiplyScalar(.6).getStyle():a.base,farDirect:!1,eye:t.eye,lip:`#8a4a3c`,brow:`#0f0c0e`,scalpAt:(e,t)=>G(.25,.9,a.cover(e,t-.003)),nearOnly:[{a:[158,212],b:[244,131],r:13,shift:[14,15]}],eyeLift:.3,hairPaint:i===0?void 0:{colour:a.light,dark:!0,at:(e,t)=>Math.max(G(Mn.y.brow+.006,Mn.y.brow+.014,t),G(50,60,Math.abs(e))*G(-.035,-.02,t))},cleanDark:.34,key:`ren:`+i+(r?`:art`:``)});Cn(e,o,a),An(e,o,a,kn(o,a,{seed:77,count:230,kids:1,make:(e,t,n,r)=>{let i=Math.abs(t),a=t>=0?1:-1,o=()=>r()-.5,s=e[0];if(s>.02&&n<.09&&i<64){let e=t>14?1:-1,n=G(14,-40,t);return{dir:[.5,-1,e*(.25+r()*.45)-n*.25],len:.07,yEnd:.03+r()*.02-n*(.012+r()*.022),w:.011+r()*.006,lift0:.006,lift1:.01+r()*.008,tip:1.8,liftPow:1}}if(n>=.068&&s>-.055){if(s>.045&&r()<.35)return{dir:[.75,-.4,a*.4+o()],len:.045+r()*.03,w:.012+r()*.005,lift0:.014,lift1:.016+r()*.008,tip:1.8};let e=G(-.01,.06,s);return{dir:[-1,.05,a*.3+o()*.9],len:.048+r()*.03,w:.015+r()*.008,lift0:.008+.01*e,lift1:.014+.014*e+r()*.012,tip:2.2}}if(i<118)return i<78&&n<.03?{dir:[-.25,-1,0],len:.014+r()*.01,w:.006+r()*.002,lift0:.003,lift1:.004,tip:1.6}:{dir:[-1,-.3+o()*.3,0],len:.036+r()*.025,w:.014+r()*.006,lift0:.006,lift1:.011+r()*.008,tip:2.2};let c=Math.max(.018,(n+.082)*1.05);return{dir:[-.12,-1,o()*.7],len:Math.min(c,.04+r()*.03),w:.014+r()*.007,lift0:.007,lift1:.012+r()*.012,tip:2}}}))}var In={hipToSpine:.12,spineToChest:.17,chestToNeck:.235,neckLen:.07,shoulderY:.155,shoulderZ:.236,shoulderR:.074,elbowR:.058,upperArm:.3,foreArm:.275,hipDrop:.06,hipZ:.105,thigh:.47,shin:.455,ankleH:.09,reach:1.1,spread:.2,drop:.055},Ln=[{skin:`#916a56`,hair:`#0b0a0e`,hairLight:`#2a2a36`,eye:`#6a3d22`,jacket:`#d0bc92`,jacketShade:`#a08a64`,lining:`#d8511a`,pants:`#1a1f30`,pantsLight:`#2c3550`,belt:`#39322e`,wrap:`#d9571b`,wrapDark:`#8f3410`,shoe:`#4a4138`,sole:`#2c2723`,metal:`#9a948a`,stripe:`#6f7684`,rim:[.16,.085,.04]},{skin:`#a8734f`,hair:`#d9d5cc`,hairLight:`#ffffff`,eye:`#3f6f8a`,jacket:`#2b2e36`,jacketShade:`#191b21`,lining:`#1c9fb0`,pants:`#4a2a22`,pantsLight:`#6a4034`,belt:`#15161a`,wrap:`#2aa7b8`,wrapDark:`#0f5560`,shoe:`#1b1c20`,sole:`#c9c6bd`,metal:`#b9b4a6`,stripe:`#b5957a`,rim:[.05,.11,.13]}],$=(e,t=.04,n=.95)=>G(t,n,e),Rn=(e,t,n)=>(Math.sin(e*Math.PI*2*t)*.5+.5)*n*.05;function zn(e,t){let n=J(e,.5,.2)*K(t,.19,.115),r=J(e,.3,.11)*K(t,.17,.095),i=J(e,.7,.1)*K(t,.18,.09),a=J(e,.24,.105)*K(t,.42,.1),o=J(e,.79,.12)*K(t,.37,.105),s=J(e,.62,.07)*K(t,.41,.085),c=J(e,.4,.1)*K(t,.69,.08),l=J(e,.08,.13)*K(t,.72,.095),u=J(e,.7,.1)*K(t,.74,.085),d=0;return d+=1*$(n)+.6*$(r)+.5*$(i)+Rn(e+t*.6,26,$(n)),d+=1*$(a)+.85*$(o)+.6*$(s),d+=.85*$(c)+.65*$(l)+.45*$(u)+Rn(e,30,$(c)+$(l))*.6,d-=.3*K(t,.585,.02),d+=.14*K(q(e,.32+Math.sin(t*22)*.012),0,.006)*G(.55,.65,t)*(1-G(.9,1,t)),d+=.12*K(q(e,.2+Math.sin(t*17+1)*.015),0,.005)*G(.3,.4,t)*(1-G(.52,.58,t)),d+=.1*K(q(e,.46+Math.sin(t*15+2)*.02),0,.005)*G(.6,.68,t)*(1-G(.92,1,t)),d*.5}function Bn(e,t){let n=0;for(let r of[-1,1]){let i=J(e,.25+r*.085,.075)*K(t,.33,.09);n+=1*$(i,.06,.8)+Rn(t*.5+e*r,22,$(i))*.5,n+=.5*$(J(e,.25+r*.2,.05)*K(t,.5,.12));for(let i=0;i<3;i++)n+=.45*$(J(e,.25+r*.037,.03)*K(t,.56+i*.115,.043),.08,.85);n+=.5*$(J(e,.25+r*.13,.04)*K(t,.72,.13)),n+=.7*$(J(e,.75+r*.1,.07)*K(t,.3,.12)),n+=.3*J(e,.75+r*.035,.025)*K(t,.7,.2)}return n-=.4*J(e,.75,.012),n+=.35*K(t,.1,.03)*(J(e,.35,.09)+J(e,.15,.09)),n*.5}function Vn(e){let t=Ln.indexOf(e),n=t===0&&St(`ren`);Ge(`ren:`+t+(n?`:art`:``));let r=n&&wt(`ren`)||e.skin,i=n?`#`+W(r).lerp(W(`#c79676`),.32).getHexString():r;n&&(e={...e,jacket:Ct(`ren`,[962,320,1002,400],1.34)??e.jacket,jacketShade:Ct(`ren`,[962,320,1002,400],1.1)??e.jacketShade});let a=new Ce(In),o=a.bind;a.uniforms.uRim.value.set(...e.rim);let c=o[U.neck].y,l=o[U.hips].y,u=o[U.uaR].y,f=a.wTorso(.07);a.mat(`skin`,st({base:i},null,256,2)),a.mat(`skinArm`,st({base:i},zn,512,n?3.8:5,(e,t,r)=>{if(n&&Et(e,t,r,`ren`,`arm`,1.14))return;let i=e.createLinearGradient(0,0,0,r);i.addColorStop(.5,`rgba(120,50,30,0)`),i.addColorStop(.59,`rgba(120,50,30,0.16)`),i.addColorStop(.68,`rgba(120,50,30,0)`),e.fillStyle=i,e.fillRect(0,0,t,r)},n?[1.7,.55]:void 0)),a.mat(`skinTorso`,st({base:i},Bn,512,5));let p=e=>.25+.05*Ie(e/.8),m=e=>.058*Ie(1-e/.47)**.85;a.mat(`jacket`,ct({size:1024,rough:.8,strength:n?1.3:2.4,cavity:n?.8:2.4,ridge:n?.3:.7,sheen:.12,sheenColor:`#fff2dd`,height:n?(e,t)=>tt(e,t,90)*.07+V(e*6,t*6,6,3)*.3+nt(e,t,2.3,.78,5)*.35:(e,t)=>{let n=q(e,p(t)+m(t)),r=q(e,p(t)-m(t)),i=tt(e,t,70)*.035+V(e*6,t*6,6,3)*.3;i+=nt(e,t,2.3,.78,5)*.55,i+=.6*(K(n,.012,.01)+K(r,-.012,.01)),i-=.5*(K(q(e,.5),0,.004)+K(q(e,0),0,.004)+K(q(e,.75),0,.004))*G(.12,.2,t);let a=.47-(t-.08)*.42;return i+=.9*(Math.abs(q(e,a))<.027&&t>.08&&t<.74),i-=.6*K(t,.795,.01),i},paint:(t,r,i)=>{let a=t.createLinearGradient(0,0,0,i);a.addColorStop(0,e.jacket),a.addColorStop(1,e.jacketShade),t.fillStyle=a,t.fillRect(0,0,r,i),et(t,r,i,.045,5,!1);let o=t.createLinearGradient(0,i*.6,0,i);o.addColorStop(0,`rgba(60,45,30,0)`),o.addColorStop(1,`rgba(60,45,30,0.3)`),t.fillStyle=o,t.fillRect(0,0,r,i);let s=Fe(3);for(let e=0;e<26;e++){let e=s()*r,n=i*(.3+s()*.7),a=10+s()*40,o=t.createRadialGradient(e,n,0,e,n,a);o.addColorStop(0,`rgba(70,52,36,0.2)`),o.addColorStop(1,`rgba(70,52,36,0)`),t.fillStyle=o,t.fillRect(e-a,n-a,a*2,a*2)}for(let e=0;e<i;e++){let n=e/i;if(n>.8)break;let a=(p(n)+m(n))*r;t.fillStyle=`#2a2622`,t.fillRect(a+1,e,13,1),t.fillStyle=e%8<4?`#c9c2b4`:`#55504a`,t.fillRect(a+5,e,5,1),t.fillStyle=`rgba(70,56,40,0.6)`,t.fillRect(a+34,e,3,1);let o=(p(n)-m(n)+1)%1*r;t.fillRect(o-30,e,3,1),t.fillStyle=`rgba(40,30,20,0.35)`,t.fillRect(o-6,e,6,1)}{t.fillStyle=e.belt;for(let e=Math.floor(i*.08);e<i*.74;e++){let n=.47-(e/i-.08)*.42;t.fillRect((n-.027)*r,e,.054*r,1.5)}let n=(.47-.084)*r,a=i*.28;t.save(),t.translate(n,a),t.rotate(-.42),t.fillStyle=e.metal,t.fillRect(-r*.04,-i*.03,r*.08,i*.06),t.fillStyle=e.belt,t.fillRect(-r*.026,-i*.016,r*.052,i*.032),t.restore()}t.strokeStyle=`rgba(86,84,88,0.9)`,t.lineWidth=r*.014,t.lineJoin=`miter`,t.lineCap=`butt`;let c=.75*r,l=.34*i,u=r*.05;t.beginPath(),t.moveTo(c+u,l-u*1.5),t.lineTo(c-u*.6,l-u*1.5),t.lineTo(c-u*.6,l-u*.2),t.lineTo(c+u*.6,l+u*.2),t.lineTo(c+u*.6,l+u*1.5),t.lineTo(c-u,l+u*1.5),t.stroke(),t.strokeStyle=`rgba(60,46,30,0.55)`,t.lineWidth=3;for(let e of[0,.5,.75,.62,.88])t.beginPath(),t.moveTo(e*r,i*.2),t.lineTo(e*r,i*.8),t.stroke();t.strokeStyle=`rgba(60,46,30,0.28)`,t.lineWidth=1.5,t.setLineDash([7,5]);for(let e=0;e<9;e++){let n=i*(.26+e*.058);t.beginPath(),t.moveTo(0,n),t.lineTo(r,n),t.stroke()}if(t.setLineDash([]),t.strokeStyle=`rgba(70,56,40,0.45)`,t.lineWidth=2,t.beginPath(),t.moveTo(0,i*.2),t.lineTo(r,i*.2),t.stroke(),t.fillStyle=`rgba(70,56,40,0.5)`,t.fillRect(0,i*.79,r,2),n&&Et(t,r,i,`ren`,`jacket`,1.34),n){let e=Fe(17);for(let n=0;n<2600;n++)t.fillStyle=e()<.7?`rgba(70,54,36,0.22)`:`rgba(255,244,224,0.16)`,t.fillRect(e()*r,e()*i*.8,1+e()*1.6,1+e()*1.6);for(let n=0;n<14;n++){let n=e()*r,a=i*(.15+e()*.6),o=14+e()*30,s=t.createRadialGradient(n,a,0,n,a,o);s.addColorStop(0,`rgba(80,60,40,0.13)`),s.addColorStop(1,`rgba(80,60,40,0)`),t.fillStyle=s,t.fillRect(n-o,a-o,o*2,o*2)}}let d=t.createLinearGradient(0,0,0,i*.3);d.addColorStop(0,`rgba(96,72,44,0.3)`),d.addColorStop(.6,`rgba(96,72,44,0.18)`),d.addColorStop(1,`rgba(96,72,44,0)`),t.fillStyle=d,t.fillRect(0,0,r,i*.3)}})),a.mat(`lining`,lt(e.lining,.62,0,60)),a.mat(`orange`,lt(e.lining,.66,2,60)),a.mat(`flap`,lt(e.jacket,.78,2,70));let h=(e,t)=>ct({size:256,rough:t,strength:3.2,cavity:2.4,ridge:.7,sheen:.1,side:2,height:(e,t)=>Math.sin((e*3+Math.sin(t*9)*.12)*Math.PI*2)*.32+tt(e,t,50)*.08+V(e*5,t*5,5,3)*.45,paint:(t,n,r)=>{t.fillStyle=e,t.fillRect(0,0,n,r),et(t,n,r,.06,5,!1);let i=t.createLinearGradient(0,0,0,r);i.addColorStop(0,`rgba(30,18,10,0.28)`),i.addColorStop(.25,`rgba(30,18,10,0.04)`),i.addColorStop(.7,`rgba(30,18,10,0.1)`),i.addColorStop(1,`rgba(30,18,10,0.42)`),t.fillStyle=i,t.fillRect(0,0,n,r);let a=t.createLinearGradient(0,0,n,0);a.addColorStop(0,`rgba(30,18,10,0.3)`),a.addColorStop(.12,`rgba(30,18,10,0)`),a.addColorStop(.88,`rgba(30,18,10,0)`),a.addColorStop(1,`rgba(30,18,10,0.3)`),t.fillStyle=a,t.fillRect(0,0,n,r),t.fillStyle=`rgba(40,26,14,0.5)`;for(let e=0;e<r;e+=7)t.fillRect(n*.06,e,2,4),t.fillRect(n*.93,e,2,4)}});a.mat(`sashO`,h(e.lining,.68)),a.mat(`sashF`,h(e.jacket,.8));let g=(e,t)=>{let n=V(e*5,t*5,5,3)*.2+V(e*60,t*60,60,2)*.03;return n+=nt(e,t,.7,.98,6)*1,n-=.5*K(q(e,.5),0,.005)+.4*K(q(e,0),0,.005),n+=.35*(Math.abs(q(e,.5))<.085&&t>.2&&t<.4),n+=.5*K(t,.965,.012),n};a.mat(`pants`,ct({size:1024,rough:.8,strength:n?4.6:5,cavity:n?2.4:3.4,ridge:n?.75:.7,sheen:n?.06:.2,sheenColor:n?`#aab0bc`:`#8fa0d0`,height:n?(e,t)=>g(e,t)*.85:g,paint:(t,r,i)=>{t.fillStyle=e.pants,t.fillRect(0,0,r,i),et(t,r,i,.03,6);let a=t.getImageData(0,0,r,i),o=a.data,s=W(e.pantsLight);for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=Ie(nt(t/r,e/i,.7,.98,6)-.52)*.9,a=(e*r+t)*4;o[a]+=(s.r*255-o[a])*n,o[a+1]+=(s.g*255-o[a+1])*n,o[a+2]+=(s.b*255-o[a+2])*n}t.putImageData(a,0,0),t.strokeStyle=e.stripe,t.lineWidth=r*.022,t.lineJoin=`miter`,t.lineCap=`butt`,t.globalAlpha=.85;for(let e of[0,.075])t.beginPath(),t.moveTo(.4*r,(.44+e)*i),t.lineTo(.52*r,(.56+e)*i),t.lineTo(.62*r,(.44+e)*i),t.stroke();t.globalAlpha=1,t.fillStyle=e.wrap,t.fillRect(.33*r,0,.022*r,.36*i),t.fillStyle=e.wrapDark;for(let e=0;e<.36*i;e+=9)t.fillRect(.333*r,e,.016*r,2);t.fillStyle=e.metal,t.fillRect(.326*r,.355*i,.036*r,.018*i),t.strokeStyle=`rgba(0,0,0,0.5)`,t.lineWidth=3,t.strokeRect(.415*r,.2*i,.17*r,.2*i),t.beginPath(),t.moveTo(.415*r,.255*i),t.lineTo(.585*r,.255*i),t.stroke(),t.fillStyle=`rgba(0,0,0,0.35)`,t.fillRect(0,.955*i,r,.045*i);let c=t.createLinearGradient(0,i*.7,0,i);if(c.addColorStop(0,`rgba(0,0,0,0)`),c.addColorStop(1,`rgba(0,0,0,0.3)`),t.fillStyle=c,t.fillRect(0,0,r,i),n&&Et(t,r,i,`ren`,`pants`,.74),n){t.globalCompositeOperation=`soft-light`,t.fillStyle=`rgba(60,80,150,0.08)`,t.fillRect(0,0,r,i),t.globalCompositeOperation=`source-over`,t.fillStyle=`rgba(30,36,56,0.16)`,t.fillRect(0,0,r,i);let e=t.getImageData(0,0,r,i),n=e.data;for(let e=0;e<n.length;e+=4){let t=.3*n[e]+.59*n[e+1]+.11*n[e+2];n[e]+=(t*.96-n[e])*.62,n[e+1]+=(t-n[e+1])*.62,n[e+2]+=(t*1.1-n[e+2])*.62}t.putImageData(e,0,0)}it(t,r,i,(e,t)=>rt(e,t),n?10:4)}})),a.mat(`pantsPlain`,lt(n?`#1f2128`:e.pants,.8,0,110)),a.mat(`belt`,ct({size:256,rough:.5,strength:2.6,cavity:1.8,ridge:.8,sheen:.05,clearcoat:.25,height:(e,t)=>V(e*30,t*6,30,3)*.35-.6*(K(t,.14,.02)+K(t,.86,.02))+.25*(K(t,.04,.03)+K(t,.96,.03)),paint:(t,n,r)=>{t.fillStyle=e.belt,t.fillRect(0,0,n,r),et(t,n,r,.08,5,!1);let i=t.createLinearGradient(0,0,0,r);i.addColorStop(0,`rgba(150,120,96,0.3)`),i.addColorStop(.2,`rgba(0,0,0,0)`),i.addColorStop(.8,`rgba(0,0,0,0.12)`),i.addColorStop(1,`rgba(150,120,96,0.24)`),t.fillStyle=i,t.fillRect(0,0,n,r),t.fillStyle=`rgba(196,170,138,0.75)`;for(let e=0;e<n;e+=6)t.fillRect(e,r*.14,3,1.5),t.fillRect(e+3,r*.86,3,1.5);t.fillStyle=`rgba(0,0,0,0.6)`;for(let e=0;e<5;e++)t.beginPath(),t.arc(n*(.3+e*.022),r*.5,1.6,0,Math.PI*2),t.fill();let a=Fe(57);for(let e=0;e<90;e++)t.fillStyle=`rgba(190,160,130,0.16)`,t.fillRect(a()*n,a()*r,3+a()*12,1)}})),a.mat(`wrap`,ct({size:256,rough:.86,strength:3.2,height:(e,t)=>((t*9+e*1)%1+1)%1*.8+tt(e,t,70)*.18+V(e*12,t*12,12,2)*.25,sheen:.5,sheenColor:`#ffc59a`,clearcoat:.05,paint:(t,n,r)=>{t.fillStyle=e.wrap,t.fillRect(0,0,n,r),et(t,n,r,.06,6,!1);let i=t.createLinearGradient(0,0,0,r);i.addColorStop(0,`rgba(0,0,0,0)`),i.addColorStop(1,`rgba(70,20,0,0.25)`),t.fillStyle=i,t.fillRect(0,0,n,r);let a=t.getImageData(0,0,n,r),o=a.data;for(let e=0;e<r;e++)for(let t=0;t<n;t++){let i=((e/r*9+t/n)%1+1)%1,a=.74+.26*Math.min(1,i*5)-.1*(V(t/n*5,e/r*5,5,3)-.5)*2,s=(e*n+t)*4;o[s]*=a*.9,o[s+1]*=a*.84,o[s+2]*=a*.8}t.putImageData(a,0,0);let s=Fe(41);for(let e=0;e<260;e++)t.fillStyle=s()<.5?`rgba(255,214,170,0.22)`:`rgba(60,20,6,0.25)`,t.fillRect(s()*n,s()*r,2+s()*7,1)}})),a.mat(`shoe`,pt(e.shoe,`#`+W(e.shoe).multiplyScalar(t===0?1.35:1.9).add(W(`#0c0a08`)).getHexString(),t===0?`#2e2823`:e.lining)),a.mat(`lace`,dt(`#8c8478`,.8)),a.mat(`shoeAccent`,ot({color:W(e.shoe).multiplyScalar(1.5),roughness:.55})),a.mat(`sole`,mt(e.sole,`#17150f`)),a.mat(`metal`,ut(e.metal,.34)),a.tube(`skinTorso`,{rings:[{y:c+.02,rx:.066,rz:.072},{y:c-.03,rx:.084,rz:.125},{y:c-.07,rx:.108,rz:.195},{y:c-.13,rx:.138,rz:.212,cx:.014},{y:c-.2,rx:.148,rz:.206,cx:.024},{y:c-.28,rx:.13,rz:.186,cx:.014},{y:c-.38,rx:.112,rz:.16},{y:c-.47,rx:.102,rz:.15},{y:c-.52,rx:.104,rz:.154}],radial:36,seg:5,weights:ze(e=>e>c-.02?[U.neck,.5,U.chest,.5]:f(e),u),sq:2.2,bulge:(e,t)=>1+.075*Bn(e,t)}),a.mat(`skinNeck`,st({base:i},null,256,2,(e,t,n)=>{let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`rgba(52,22,12,0.62)`),r.addColorStop(.45,`rgba(52,22,12,0.4)`),r.addColorStop(1,`rgba(52,22,12,0.12)`),e.fillStyle=r,e.fillRect(0,0,t,n)})),a.tube(`skinNeck`,{rings:[{y:c+.115,rx:.062,rz:.062},{y:c+.05,rx:.066,rz:.07},{y:c-.03,rx:.076,rz:.1}],radial:32,seg:4,weights:a.w2(U.head,U.neck,c+.06,.04)});let _=[{y:c,rx:.086,rz:.112},{y:c-.014,rx:.098,rz:.165},{y:c-.03,rx:.11,rz:.222},{y:c-.044,rx:.119,rz:.268},{y:c-.062,rx:.129,rz:.286},{y:c-.082,rx:.136,rz:.294},{y:c-.104,rx:.141,rz:.29},{y:c-.124,rx:.146,rz:.268},{y:c-.155,rx:.155,rz:.25,cx:.014},{y:c-.2,rx:.162,rz:.226,cx:.024},{y:c-.28,rx:.144,rz:.202,cx:.014},{y:c-.38,rx:.126,rz:.176},{y:c-.455,rx:.118,rz:.167},{y:c-.5,rx:.121,rz:.171},{y:c-.56,rx:.136,rz:.19},{y:c-.64,rx:.15,rz:.208},{y:c-.7,rx:.156,rz:.214}],v=ze(e=>e>c-.03?[U.neck,.35,U.chest,.65]:e<c-.53?[U.hips,1,0,0]:f(e),u),y=e=>{let t=e>.72?.02+(e-.72)*.34:m(e);return[p(e)+t,p(e)+1-t*(e>.72?.35:1)]},x=(e,t)=>1+.035*Bn(e,t*1.35)*(1-G(.5,.7,t))+.03*(nt(e,t,2.3,.72,5)-.5)+(t>.74?.07*Math.sin(e*Math.PI*2*4+1)*(t-.74)*4:0),S=[.5,0].map(e=>({u:e,t:.2436,ru:.105,rt:.092,rim:.0065,rimKey:`flap`}));a.tube(`jacket`,{rings:_,radial:56,seg:5,weights:v,arcFn:y,sq:2.2,bulge:x,holes:S}),a.tube(`lining`,{rings:_,radial:56,seg:5,weights:v,arcFn:y,sq:2.2,bulge:x,inward:!0,grow:-.004,holes:S});let C=[{y:c+.085,rx:.098,rz:.104,cx:-.012},{y:c+.04,rx:.088,rz:.1,cx:-.004},{y:c-.012,rx:.088,rz:.112}],w=e=>[.35-e*.04,1.15+e*.04],T=()=>[U.neck,.5,U.chest,.5],E=(e,t)=>{let n=Ie(Math.cos((e-.25)*Math.PI*2)*.5+.5)**2,r=(1-t)*n;return[.03*r,-.045*(1-t)*n,Math.sin((e-.25)*Math.PI*2)*.03*r]};a.tube(`flap`,{rings:C,radial:34,seg:3,weights:T,arcFn:w,push:E}),a.tube(`lining`,{rings:C,radial:34,seg:3,weights:T,arcFn:w,inward:!0,grow:-.004,push:E});let D=C[0],O=C[1],k=.2;a.tube(`orange`,{rings:[{...D,y:D.y+.003},{y:D.y+(O.y-D.y)*k,rx:D.rx+(O.rx-D.rx)*k,rz:D.rz+(O.rz-D.rz)*k,cx:(D.cx??0)+((O.cx??0)-(D.cx??0))*k}],radial:34,seg:1,weights:T,arcFn:()=>w(0),grow:.0025,push:(e,t)=>E(e,t*k*.5)});let A=c-.49;a.tube(`belt`,{rings:[{y:A+.036,rx:.124,rz:.175},{y:A,rx:.127,rz:.178},{y:A-.036,rx:.13,rz:.182}],radial:30,seg:2,weights:f,sq:2.2}),a.tube(`belt`,{rings:[{y:A+.078,rx:.125,rz:.176},{y:A+.056,rx:.1255,rz:.1765}],radial:30,seg:1,weights:f,sq:2.2,push:e=>[0,.03*Math.sin((e-.1)*Math.PI*2),0]}),a.rigid(`metal`,new B(.02,.07,.085,2,.008),U.spine,H(.132,A,.02)),a.rigid(`belt`,new B(.024,.044,.05,2,.006),U.spine,H(.135,A,.02)),a.rigid(`metal`,new B(.03,.05,.016,2,.006),U.spine,H(.02,A+.01,.182)),a.tube(`pantsPlain`,{rings:[{y:l+.07,rx:.108,rz:.158},{y:l-.02,rx:.138,rz:.2},{y:l-.11,rx:.146,rz:.22},{y:l-.21,rx:.11,rz:.15}],radial:26,seg:4,weights:a.w1(U.hips),capBottom:.05,sq:2.2});for(let e of[-1,1]){let t=e<0?U.uaL:U.uaR,n=e<0?U.faL:U.faR,r=o[t].y,i=o[t].z,s=o[n].y,c=t=>e>0?t:((.5-t)%1+1)%1;a.tube(`skinArm`,{rings:Ve(r,i,[[-.01,.06,.054],[.02,.078,.066],[.065,.082,.071],[.115,.075,.065],[.165,.077,.067],[.215,.073,.063],[.265,.06,.054],[.3,.057,.055],[.335,.067,.06],[.38,.066,.058],[.45,.056,.049],[.52,.046,.042],[.575,.042,.041]]),radial:30,seg:5,weights:a.wArm(e),capTop:.022,uv:e>0?[0,0,1,1]:[.5,0,-.5,1],bulge:(e,t)=>1+.2*zn(c(e),t)}),a.rigid(`skinArm`,Be(new d(.027,12,10),.75,1-(r+.032-s)/.607),e<0?U.elL:U.elR,H(-.028,s+.002,i,0,0,0,.9,1.3,.85)),a.tube(`wrap`,{rings:Ve(r,i,[[.495,.055,.05],[.52,.053,.048],[.55,.05,.046],[.585,.047,.045]]),radial:18,seg:4,weights:a.wArm(e),bulge:(e,t)=>1+.03*Math.sin((t*9+e)*Math.PI*2)}),ft(a,e,{size:.108,back:`wrap`,fingers:`skin`,thumb:`skin`,knuckle:`wrap`})}for(let e of[-1,1]){let t=e<0?U.thL:U.thR,n=e<0?U.shL:U.shR,r=o[t].y,i=o[t].z;o[n].y;let c=t=>e>0?t:((.5-t)%1+1)%1;a.tube(`pants`,{rings:Ve(r,i,[[-.04,.104,.106],[.06,.142,.132],[.16,.153,.141,.004],[.28,.147,.137,.006],[.39,.134,.127,.01],[.47,.125,.12,.016],[.55,.126,.121,.006],[.62,.134,.129,-.004],[.69,.144,.139,-.008],[.75,.151,.146,-.008],[.8,.152,.147,-.006],[.835,.14,.136,-.002],[.858,.112,.108],[.878,.076,.074],[.9,.061,.06]]),radial:36,seg:6,weights:a.wLeg(e,.11),uv:e>0?[0,0,1,1]:[.5,0,-.5,1],bulge:(e,t)=>1+2.2*rt(c(e),t)}),a.rigid(`pantsPlain`,new s(.06,.016,8,20),n,H(0,r-.9,i,Math.PI/2,0,0)),a.rigid(`pantsPlain`,new B(.15,.17,.05,3,.018),t,H(.005,r-.31,i+e*.142,0,0,.04)),a.rigid(`pantsPlain`,new B(.16,.055,.058,3,.016),t,H(.005,r-.235,i+e*.144,0,0,.04)),a.rigid(`metal`,new d(.009,8,6),t,H(.005,r-.245,i+e*.175)),a.rigid(`belt`,new B(.022,.1,.012,2,.004),t,H(.07,r-.12,i+e*.128,0,0,.1)),a.rigid(`metal`,new s(.014,.004,6,12),t,H(.074,r-.18,i+e*.134,0,Math.PI/2,0)),gt(a,e,{len:.295,wid:.116,hgt:.086,upper:`shoe`,sole:`sole`,accent:`shoeAccent`,lace:`lace`,chunky:1.25})}Fn(a,e,i,n);let j=(e,t,n)=>new b(e,t,n);a.tails.push({bone:U.hips,offset:j(.125,.015,.055),nodes:13,segLen:.056,kind:`ribbon`,mat:`sashO`,width:e=>.031-.004*e+.003*Math.sin(e*9),bow:.3,dir:j(.12,-.99,.03),side:j(.2,0,.98),sideLocal:!0,stiffness:.03,gravity:9,drag:.93,collide:.03}),a.tails.push({bone:U.hips,offset:j(.13,.01,-.06),nodes:9,segLen:.05,kind:`ribbon`,mat:`sashF`,width:e=>.092*(1-.94*G(.35,1,e)),bow:.22,dir:j(.14,-.99,-.03),side:j(-.15,0,.99),sideLocal:!0,stiffness:.045,gravity:9,drag:.92,collide:.03});for(let e of[0,1])a.tails.push({bone:U.hips,offset:j(.14,.02-e*.01,.1+e*.03),nodes:7,segLen:.05-e*.012,width:e=>.022-(e>.9?.006:0),kind:`ribbon`,mat:`sashO`,dir:j(.1,-.99,.02+e*.05),stiffness:.03,gravity:8,drag:.95,side:j(.25,0,.97),sideLocal:!0,collide:.02});return a.build()}function Hn(e,t,n){let r=e.y.sub,i=e.y.menton,a=r*t,o=a+(i-r)*n-i,s=e=>e>=0?e:e>=r?e*t:e>=i?a+(e-r)*n:e+o,c=e=>e.map(([e,t])=>[s(e),t]),l=Object.fromEntries(Object.entries(e.y).map(([e,t])=>[e,s(t)]));return{...e,mid:c(e.mid),base:c(e.base),midW:c(e.midW),side:c(e.side),back:c(e.back),expo:c(e.expo),jaw:e.jaw.map(([e,t])=>[e,s(t)]),y:l}}var Un=Hn({top:.1,dome:.05,bot:-.115,mid:[[.05,.0985],[.038,.0985],[.022,.1012],[.01,.1014],[.003,.099],[-.012,.1014],[-.027,.1092],[-.0358,.1162],[-.0398,.1148],[-.0434,.1072],[-.048,.1078],[-.0528,.1106],[-.0592,.1058],[-.066,.1086],[-.072,.1026],[-.0833,.1012],[-.0905,.0954],[-.0945,.0884]],base:[[.05,.096],[.038,.096],[.014,.0985],[.005,.094],[0,.0905],[-.008,.0895],[-.018,.0915],[-.03,.0955],[-.045,.098],[-.059,.0972],[-.072,.0932],[-.085,.0898],[-.0945,.0842]],midW:[[.05,.05],[.02,.03],[.008,.016],[.002,.008],[-.015,.0071],[-.03,.0086],[-.0375,.0098],[-.0434,.0102],[-.0528,.017],[-.0592,.0195],[-.066,.0185],[-.072,.0178],[-.0833,.0165],[-.0945,.0148]],side:[[.05,.0705],[.035,.0705],[.02,.0692],[0,.067],[-.02,.0642],[-.04,.0572],[-.066,.0438],[-.082,.0322],[-.0945,.0258]],back:[[.05,.092],[.035,.092],[.02,.093],[0,.091],[-.03,.084],[-.06,.068],[-.0945,.056]],expo:[[.05,2.4],[.01,2.5],[-.02,2.6],[-.045,2.35],[-.07,2.15],[-.0945,2.1]],jaw:[[0,-.0945],[10,-.094],[17,-.0922],[25,-.0895],[36,-.0835],[50,-.0755],[64,-.0685],[74,-.063],[82,-.0555],[90,-.0465],[105,-.036],[140,-.058],[180,-.062]],neckR:.045,neckX:-.012,eyeZ:.031,mouthW:.022,alaZ:.0122,jawSoft:.007,jawFlush:1,cheekAt:[52,-.026,28,.03],socket:.0028,inner:.0032,ball:.0042,cheek:.0056,ala:.0036,temple:.003,y:{brow:.016,nasion:.003,tip:-.0358,sub:-.0434,lipTop:-.05,stom:-.0592,lipBot:-.069,pog:-.0833,menton:-.0945,gonion:-.052},ear:{h:.056,w:.03,x:-.006,y:-.012}},1.04,1),Wn={...Un,lm:{browNi:[.013,Un.y.brow+.0015],browFi:[-.013,Un.y.brow+.0015]}},Gn=X([[0,.055],[30,.057],[45,.058],[56,.04],[64,.004],[70,-.01],[77,.008],[84,.022],[102,.022],[112,-.004],[124,-.04],[150,-.054],[180,-.058]]),Kn=X([[0,.056],[18,.062],[40,.069],[75,.066],[100,.053],[120,.036],[140,.006],[160,-.026],[180,-.04]]),qn=e=>e>=0?Math.max(Kn(e),Gn(e)):Gn(-e)+(Kn(0)-Gn(0))*G(-12,0,e),Jn=X([[-180,-.036],[-130,-.04],[-95,-.05],[-70,-.06],[-45,-.066],[-20,-.06]]);function Yn(e,t){let n=vn(e.hair,e.hairLight);return{key:`mika:`+t,yMin:-.066,cover:(e,t)=>{let n=qn(e)+.004*G(-52,-40,e),r=e>-40?.0022:.005;return G(n-r,n+r,t)},thick:()=>.0012,base:t===0?`#737784`:n.base,light:t===0?`#ccd0da`:n.light,root:t===0?`#474952`:`#`+new C(n.base).multiplyScalar(.6).getHexString(),rough:.62,streak:1,env:.12,spec:.24,rim:.12,cap:.86,desat:t===0?.58:0}}function Xn(e,t){let n=Fe(t),r=[],i=e.spec.top,a=(e=1)=>(n()-.5)*e,o=(e,t,n)=>e+(t-e)*n,s=(t,n,r,i=-.012)=>{let a=(t+540)%360-180,o=Math.max(n,i),s=xn(e,a,o,r).p;return[s[0],s[1]+(n-o),s[2]]},c=(e,t)=>Array.from({length:e},()=>({a:a(9),y:a(.026),off:n()<t?.006+n()*.012:-.009-n()*.009})),l=c(12,.3),u=c(9,.42),d=c(14,.2),f=c(5,.3),p=.005,m=.015,h=.014,g=(e,t)=>[e[0]+t,e[1],e[2]],_=(e,t,r)=>{let i=Math.max(0,Math.min(.9999,t))*e.length,a=Math.floor(i),o=e[a],s=i-a;return{tf:o,mid:(a+.5)/e.length,lay:r?1:s,ex:r?.0025+n()*.005:0,tipOut:r?.004+n()*.008:0,drop:r?n()*.01:0}},v=(e,t,i,a,o)=>{let s=i?.0011+n()*8e-4:t*(.9+n()*.2);r.push(jn(e,i?22:26,{w:s,th:i?s*.7:s*.13,tip:i?1.5:a,u0:n(),uw:i?.05:.2+n()*.2,root:o}))},y=(e,t=!1)=>{let r=32+76*e,c=e=>-(54+90*e**.9),u=1-G(.1,.55,e),d=G(.55,.95,e),{tf:f,mid:g,lay:y,ex:b,tipOut:x,drop:S}=_(l,e,t),C=c(e)+a(2),w=o(C,c(g)+f.a,.85),T=Kn(r),E=p*y+b,D=s(r,T+.017,-.004),O=s(r+3+5*d,T+.03,.0035+E*.25+m*.35),k=s(C*.9,.068+a(.003),.013+E+m*.8),A=[o(O[0],k[0],.46),i+.0045+m+.6*E+.004*u-.002*d,o(O[2],k[2],.44)],j=s(o(C,w,.3),.022+a(.004),.0235+E+.002*u+m*.45+h*.5*d),M=-.066*u-.05*(1-u)+.012*d+f.y+a(.004)-S,ee=s(o(C,w,.7),o(.022,M,.56),.0225+E*.8+f.off*.3+m*.2+h*.5*d),te=s(w+a(1.5),M,.014+f.off+E*.4+x);v([D,O,A,k,j,ee,te],.0084,t,2.6+n()*.8,1.15)},b=(e,t=!1)=>{let r=30-80*e,i=e=>o(-27,-80,e**.9),c=qn(r),{tf:l,mid:d,lay:f,ex:h,tipOut:y,drop:b}=_(u,e,t),x=i(e)+a(2),S=o(x,i(d)+l.a*.6,.85),C=p*f+h,w=.013*(1-e)**1.5,T=.026*(1-e)**1.2,E=o(-.07,-.056,e)+l.y*.8+a(.004)-b,D=s(r,c-.003+n()*.002,-.002),O=s(o(r,x,.1),c+.016+.006*(1-e),.0075+C+m*.6),k=g(s(o(r,x,.5),c+.012-.014*e,.0105+.004*(1-e)+C+m*.7),T*.5),A=g(s(o(r,x,.88),.026+a(.004),.021+C+w*.8+m*.3),T),j=g(s(o(x,S,.3),-.008+a(.004),.0235+C+w),T),M=g(s(o(x,S,.7),o(-.008,E,.6),.0215+C*.8+l.off*.3+w*.8,-.004),T*.8),ee=g(s(S+a(1.5),E,.013+l.off+C*.4+y+w*.15,-.004),T*.45);v([D,O,k,A,j,M,ee],.0082,t,2.5+n()*.8,.5)},x=(e,t=!1)=>{let r=26-52*e,i=qn(r)+.016+n()*.012,{tf:c,mid:l,lay:u,ex:d,tipOut:h,drop:g}=_(f,e,t),y=e=>-(60+44*e),b=y(e)+a(3),x=o(b,y(l)+c.a,.8),S=p*u+d,C=-.058+c.y+a(.004)-g;v([s(r,i,-.002),s(o(r,b,.16),i+.012,.0075+S*.8+m*.6),s(o(r,b,.55),.078+a(.003),.0125+S+m),s(b,.03+a(.004),.0225+S+m*.4),s(o(b,x,.6),o(.03,C,.55),.022+S*.8+c.off*.3+m*.2),s(x+a(1.5),C,.014+c.off+S*.4+h)],.0082,t,2.5+n()*.8)},S=(e,t=!1)=>{let r=e=>e<.26?o(100,180,e/.26):o(180,248,(e-.26)/.74),i=e=>(e+540)%360-180,{tf:c,mid:l,lay:u,ex:f,tipOut:g,drop:y}=_(d,e,t),b=r(e)+a(2),x=b<180,S=p*u+f;if(b<158){S=.009*(1-(b-98)/62)+f;let e=b-40,r=e=>Kn(Math.min(e,180)),i=b+15,l=Math.min(176,b+30+c.a*.5+a(3)),d=.091+a(.004),p=r(b)+.016+.004*u;v([s(e+a(4),d,m*.5),s(o(e,b,.3),o(d,p,.22),.006+S+m*.85),s(o(e,b,.72),o(d,p,.62),.0105+S+h*.6),s(b,p,.0125+S+h*.6,.004),s(i,r(i)+.009+.003*u,.0105+S*.8+h*.45,.004),s(l,Math.max(-.054,r(l)+.002+.003*u+c.y*.3),.006+c.off*.4+S*.4+g,.004)],.0088,t,2.2+n()*.8);return}let C=o(b,r(l)+c.a*.7,.85),w=x?b-30*G(178,150,b):b+16*G(182,248,b),T=(x?-.048:Jn(Math.max(-180,Math.min(-20,i(b)))))-.004+c.y*.7+a(.004)-y,E=e=>o(.091,T,e),D=.004;v([s(w+a(4),E(0)+a(.004),m*.5),s(o(w,b,.25),E(.14),.006+S+m*.95),s(o(w,b,.62),E(.4),.0115+S+h),s(b,E(.68),.0165+S+h,D),s(o(b,C,.7),E(.87),.0165+S*.8+c.off*.3+h*.7,D),s(C+a(1.5),T,.01+c.off+S*.4+g+h*.25,D)],.0096,t,2.4+n()*.9)},C=(e,t)=>{let r=24+62*e/(t-1),i=42+n()*8,a=.0016+.0017*(2-e%3),o=[];for(let e=0;e<=4;e++){let t=e/4,n=r+i*t;o.push(s(n,Kn(n)+.001+.003*Math.sin(Math.PI*t),e===0?-.002:a+.0048000000000000004*Math.sin(Math.PI*Math.min(1,t*1.2)),.004))}v(o,.0072,!1,2.4+n()*.8)},w=(e,t)=>{for(let n=0;n<e.length;n++)for(let r=0;r<3;r++)t((n+(r+.5)/3)/e.length)};for(let e=0;e<6;e++)C(e,6);w(l,e=>y(e)),w(u,e=>b(e)),w(f,e=>x(e)),w(d,e=>S(e));for(let e=0;e<14;e++)b(.2+.8*n(),!0);for(let e=0;e<12;e++)y(.08+.84*n(),!0);for(let e=0;e<12;e++)S(.3+.7*n(),!0);return r}var Zn=[290,370,380,440];function Qn(e,t){let n=t?wt(`mika`):null,r=t?It(`mika`,Zn):null;if(!n||!r)return{skin:n??e.skin,armTint:[1,1,1]};let i=new C(n),a=[i.r**(1/2.2)*255,i.g**(1/2.2)*255,i.b**(1/2.2)*255],o=a.map((e,t)=>(e*.3+r[t]*.7)*[.87,.85,.84][t]);return{skin:`#`+o.map(e=>Math.round(e).toString(16).padStart(2,`0`)).join(``),armTint:[o[0]/a[0],o[1]/a[1],o[2]/a[2]]}}function $n(t,n,r,i){let a=tr.indexOf(n),o=Yn(n,a);Wn.y;let c=hn(t,{id:`mika`,spec:Wn,scale:1.03,skin:r,scalp:n.stubble,farDirect:!1,eye:n.eye,lip:n.lip,brow:`#3c3a40`,scalpAt:(e,t)=>{let n=Gn(Math.abs(e));return G(n-.007,n+.005,t)},seam:()=>.003,seamWidth:()=>.006,underFade:[.012,.002],selfLight:.12,cleanDark:.2,paint:{delight:.75,blush:[`#ee8f96`,.18]},jawWarp:!0,eyeLift:.12,lidTone:.55,matchSkin:{box:Zn,amount:1},artMix:(e,t,n)=>1-.88*G(46,66,Math.abs(Math.atan2(e,n))*57.2958)*G(-.004,-.024,t),tint:a===0?[1,1,1]:[1,.92,.86],key:`mika:`+a+(i?`:art`:``)});Cn(t,c,o),An(t,c,o,[...kn(c,o,{seed:31,count:190,kids:1,spread:.12,step:.0135,make:(e,t,n,r)=>{let i=()=>r()-.5,a=e[2],o=.011+r()*.006;return t>112||a>-.02&&n>.05||t>-62?null:{dir:[.05,-1,i()*.35],len:.18,yEnd:Jn(t)+.016+.03*r(),w:o,lift0:-.002,lift1:.008+r()*.004,bulge:.008,freeBelow:.01,tip:1.5,liftPow:.35,bend:(t=>{let n=Math.hypot(e[0],e[2])||1;return[e[0]/n*t,0,e[2]/n*t]})(-.008+i()*.012)}}}),...Xn(c,911)]),t.mat(`earring`,ut(n.metal,.22));let l=(n,r,i,a,o,l)=>{let u=new s(r,i,8,22);u.applyMatrix4(new f().makeRotationFromEuler(new e(a,o,l)));let d=c.toModel(n);u.translate(d.x,d.y,d.z),t.rigid(`earring`,u,U.head)},u=fn(c,.15,1),d=fn(c,.235,1),p=fn(c,.5,.9);l([u[0],u[1],u[2]-.001],.0042,8e-4,0,.5,.5),l([d[0],d[1],d[2]-.001],.0042,8e-4,0,.9,.2),l([p[0]+.001,p[1]-.0075,p[2]+.001],.0095,.0011,0,1.05,0)}var er={hipToSpine:.11,spineToChest:.15,chestToNeck:.205,neckLen:.065,shoulderY:.132,shoulderZ:.176,shoulderR:.056,elbowR:.043,upperArm:.27,foreArm:.245,hipDrop:.06,hipZ:.098,thigh:.45,shin:.44,ankleH:.09,reach:.96,spread:.185,drop:.055},tr=[{skin:`#b48670`,hair:`#a9adb9`,hairLight:`#e6e9f0`,hairRoot:`#6f7482`,stubble:`#34363f`,eye:`#8a90a6`,lip:`#a8564e`,jacket:`#2334ac`,jacketDark:`#121a5c`,top:`#0b0c11`,pants:`#15171d`,pantsLight:`#2f323d`,strap:`#6a6e7a`,metal:`#b2b7c1`,shoe:`#101116`,sole:`#23262e`,glow:`#3de2ff`,rim:[.028,.07,.095]},{skin:`#b98566`,hair:`#17161c`,hairLight:`#4a4658`,hairRoot:`#0c0c10`,stubble:`#0c0c10`,eye:`#b0603a`,lip:`#9c4038`,jacket:`#8e1b28`,jacketDark:`#4a0c14`,top:`#e6e2da`,pants:`#23252c`,pantsLight:`#3c3f4a`,strap:`#b9a36a`,metal:`#c9b77a`,shoe:`#1a1b20`,sole:`#d5d2c8`,glow:`#ff6a4a`,rim:[.17,.08,.05]}],nr=(e,t=.04,n=.95)=>G(t,n,e);function rr(e,t){let n=0;for(let r of[-1,1])n+=.34*J(e,.25+r*.036,.034)*G(.5,.56,t)*(1-G(.84,.92,t)),n+=.5*nr(J(e,.25+r*.12,.035)*K(t,.74,.12)),n+=.25*J(e,.25+r*.15,.03)*(K(t,.52,.02)+K(t,.585,.02)),n+=.45*J(e,.75+r*.08,.06)*K(t,.3,.12),n+=.3*J(e,.75+r*.03,.022)*K(t,.72,.2),n+=.35*K(t,.115,.022)*J(e,.25+r*.09,.08),n+=.3*J(e,.25+r*.1,.03)*K(t,.93,.05);for(let r of[.615,.7,.785])n-=.2*J(e,.25,.075)*K(t,r,.009);return n-=.3*J(e,.25,.008)*G(.5,.58,t)*(1-G(.86,.94,t)),n-=.9*J(e,.25,.012)*K(t,.82,.012),n-=.4*J(e,.75,.012),n*.5}function ir(e,t){let n=0;return n+=.8*nr(J(e,.5,.19)*K(t,.2,.115)),n+=.7*nr(J(e,.25,.105)*K(t,.4,.095)),n+=.6*nr(J(e,.76,.12)*K(t,.36,.105)),n+=.7*nr(J(e,.4,.1)*K(t,.68,.08)),n+=.5*nr(J(e,.08,.13)*K(t,.7,.095)),n-=.25*K(t,.565,.02),n*.5}function ar(e,t,n,r,i){let a=e.getImageData(0,0,t,n),o=a.data;for(let e=0;e<o.length;e+=4){let t=.3*o[e]+.59*o[e+1]+.11*o[e+2];if(t>r){let n=(r+(t-r)*i)/t;o[e]*=n,o[e+1]*=n,o[e+2]*=n}}e.putImageData(a,0,0)}function or(e){let n=tr.indexOf(e),r=n===0&&St(`mika`);Ge(`mika:`+n+(r?`:art`:``));let{skin:i,armTint:a}=Qn(e,r),o=new Ce(er),c=o.bind;o.uniforms.uRim.value.set(...e.rim);let l=c[U.neck].y,u=c[U.hips].y,f=o.wTorso(.06);o.mat(`skin`,st({base:i},null,256,2)),o.mat(`skinArm`,st({base:i},ir,512,r?2.6:3.5,r?(e,t,n)=>{Et(e,t,n,`mika`,`arm`);let r=e.getImageData(0,0,t,n),i=r.data;for(let e=0;e<i.length;e+=4)i[e]=Math.min(255,i[e]*a[0]),i[e+1]=Math.min(255,i[e+1]*a[1]),i[e+2]=Math.min(255,i[e+2]*a[2]);e.putImageData(r,0,0)}:void 0,r?[2,.8]:void 0)),o.mat(`skinTorso`,st({base:i},rr,512,4.6,(e,t,n)=>{let r=e.createLinearGradient(0,0,0,n);r.addColorStop(.4,`rgba(96,44,30,0.22)`),r.addColorStop(.62,`rgba(96,44,30,0.04)`),r.addColorStop(.86,`rgba(96,44,30,0.1)`),r.addColorStop(1,`rgba(70,30,20,0.34)`),e.fillStyle=r,e.fillRect(0,0,t,n);for(let r of[0,.5]){let i=e.createRadialGradient(r*t,n*.7,0,r*t,n*.7,t*.14);i.addColorStop(0,`rgba(90,40,28,0.2)`),i.addColorStop(1,`rgba(90,40,28,0)`),e.fillStyle=i,e.fillRect(0,0,t,n)}let i=e.createRadialGradient(.25*t,n*.86,0,.25*t,n*.86,t*.012);i.addColorStop(0,`rgba(50,20,14,0.7)`),i.addColorStop(1,`rgba(50,20,14,0)`),e.fillStyle=i,e.fillRect(0,0,t,n)},[5,1.8]));let p=e=>.05+.04*e;o.mat(`jacket`,ct({size:1024,rough:r?.8:.5,strength:r?1.6:2.6,cavity:r?1.1:2.4,ridge:r?.4:.7,sheen:r?.1:.3,sheenColor:`#8fa0ff`,clearcoat:r?.02:.3,side:0,glow:e.glow,glowInt:r?0:.5,height:r?(e,t)=>tt(e,t,110)*.06+V(e*8,t*8,8,3)*.35+nt(e,t,4.1,.5,4)*.3:(e,t)=>{let n=V(e*8,t*8,8,3)*.35+V(e*50,t*50,50,2)*.06;n+=nt(e,t,4.1,.5,4)*.5;let r=q(e,.25+p(t)),i=q(e,.25-p(t));return n+=.7*(K(r,.014,.011)+K(i,-.014,.011)),n-=.5*(K(q(e,.5),0,.004)+K(q(e,0),0,.004)),n-=.45*K(t,.3,.006)*(1-J(e,.25,.1)),n+=.7*K(t,.95,.03),n+=.9*(Math.abs(q(e,.41))<.016&&t>.1&&t<.9),n+=.6*(Math.abs(q(e,.09))<.016&&t>.1&&t<.9),n},paint:(t,n,i)=>{let a=t.createLinearGradient(0,0,0,i);a.addColorStop(0,e.jacket),a.addColorStop(1,e.jacketDark),t.fillStyle=e.jacket,t.fillRect(0,0,n,i),t.globalAlpha=.55,t.fillStyle=a,t.fillRect(0,0,n,i),t.globalAlpha=1,et(t,n,i,.04,6);for(let e=0;e<i;e++){let r=e/i;for(let i of[.25+p(r),.25-p(r)]){let r=i*n;t.fillStyle=`#1a1c24`,t.fillRect(r-5,e,10,1),t.fillStyle=e%6<3?`#c6cad2`:`#5a5e68`,t.fillRect(r-2,e,4,1)}}for(let[r,a]of[[.41,.42],[.09,.5]])t.fillStyle=`#0c0d12`,t.fillRect((r-.016)*n,i*.1,.032*n,i*.8),t.fillStyle=e.metal,t.fillRect((r-.024)*n,i*a,.048*n,i*.06),t.fillStyle=`#0c0d12`,t.fillRect((r-.012)*n,i*(a+.015),.024*n,i*.03);if(t.save(),t.translate(.75*n,.5*i),t.rotate(-.5),t.fillStyle=`#b9bec9`,t.fillRect(-n*.022,-i*.26,n*.044,i*.52),t.restore(),t.fillStyle=`rgba(8,10,30,0.55)`,t.fillRect(0,i*.92,n,i*.08),r){Et(t,n,i,`mika`,`jacket`),ar(t,n,i,62,.22),t.fillStyle=`rgba(8,10,34,0.3)`,t.fillRect(0,0,n,i);let e=Fe(23);for(let r=0;r<2600;r++)t.fillStyle=e()<.6?`rgba(8,10,40,0.22)`:`rgba(170,185,255,0.14)`,t.fillRect(e()*n,e()*i,1+e()*1.6,1+e()*1.6)}},emissive:(e,t,n)=>{e.fillStyle=`#000`,e.fillRect(0,0,t,n),e.fillStyle=`#fff`;for(let r=0;r<n;r++){let i=r/n;for(let n of[.25+p(i)+.03,.25-p(i)-.03])e.fillRect(n*t-1.5,r,3,1)}e.fillRect(0,n*.915,t,3)}})),o.mat(`jacketIn`,lt(`#`+W(e.jacketDark).lerp(W(e.jacket),.45).getHexString(),.6,0,60)),o.mat(`sleeve`,ct({size:512,rough:r?.84:.6,strength:r?2.2:3.2,cavity:r?1.1:2.4,ridge:r?.4:.7,sheen:r?.08:.2,sheenColor:`#8fa0ff`,clearcoat:r?0:.15,height:(e,t)=>nt(e,t,6.3,.85,3)*.9+V(e*8,t*8,8,3)*.3+.7*K(t,.93,.04)-.5*K(q(e,0),0,.006),paint:(t,n,i)=>{let a=t.createLinearGradient(0,0,0,i);a.addColorStop(0,e.jacket),a.addColorStop(1,e.jacketDark),t.fillStyle=e.jacket,t.fillRect(0,0,n,i),t.globalAlpha=.45,t.fillStyle=a,t.fillRect(0,0,n,i),t.globalAlpha=1,et(t,n,i,.04,6),t.fillStyle=`#0c0d12`,t.fillRect(.44*n,i*.3,.12*n,i*.16),t.fillStyle=e.metal,t.fillRect(.46*n,i*.34,.08*n,i*.03),t.fillStyle=`rgba(8,10,30,0.5)`,t.fillRect(0,i*.86,n,i*.14),r&&(Et(t,n,i,`mika`,`sleeve`),ar(t,n,i,60,.2),t.fillStyle=`rgba(8,10,34,0.3)`,t.fillRect(0,0,n,i))}})),o.mat(`cobalt`,at({color:W(e.jacket),roughness:.56,metalness:.05,clearcoat:.25,clearcoatRoughness:.4})),o.mat(`top`,lt(e.top,.55,0,90));let m=(e,t)=>{let n=V(e*5,t*5,5,3)*.2+V(e*60,t*60,60,2)*.03;return n+=nt(e,t,1.9,.97,6)*1,n-=.5*K(q(e,.5),0,.005)+.4*K(q(e,0),0,.005),n+=.4*(Math.abs(q(e,.5))<.09&&t>.3&&t<.56),n+=.5*(Math.abs(q(e,.36))<.012&&t<.5),n};o.mat(`pants`,ct({size:1024,rough:.8,strength:r?3.8:5,cavity:r?1.6:3,ridge:r?.3:.7,sheen:r?.03:.25,sheenColor:r?`#a8aab0`:`#9aa4c8`,height:r?(e,t)=>m(e,t)*.85:m,paint:(t,n,i)=>{t.fillStyle=e.pants,t.fillRect(0,0,n,i),et(t,n,i,.025,6);let a=t.getImageData(0,0,n,i),o=a.data,s=W(e.pantsLight);for(let e=0;e<i;e++)for(let t=0;t<n;t++){let r=Ie(nt(t/n,e/i,1.9,.97,6)-.5)*1.1,a=(e*n+t)*4;o[a]+=(s.r*255-o[a])*r,o[a+1]+=(s.g*255-o[a+1])*r,o[a+2]+=(s.b*255-o[a+2])*r}if(t.putImageData(a,0,0),t.strokeStyle=`rgba(70,74,86,0.8)`,t.lineWidth=3,t.strokeRect(.41*n,.3*i,.18*n,.26*i),t.beginPath(),t.moveTo(.41*n,.37*i),t.lineTo(.59*n,.37*i),t.stroke(),t.fillStyle=e.strap,t.fillRect(.348*n,0,.024*n,.5*i),t.fillStyle=e.metal,t.fillRect(.34*n,.49*i,.04*n,.022*i),r){Et(t,n,i,`mika`,`pants`,.5);let e=t.getImageData(0,0,n,i),r=e.data;for(let e=0;e<r.length;e+=4){let t=.3*r[e]+.59*r[e+1]+.11*r[e+2];r[e]+=(t*.97-r[e])*.8,r[e+1]+=(t-r[e+1])*.8,r[e+2]+=(t*1.05-r[e+2])*.8}t.putImageData(e,0,0)}it(t,n,i,(e,t)=>rt(e,t,.74,.95,2.3),r?10:4)}})),o.mat(`pantsPlain`,lt(e.pants,.78,0,110)),o.mat(`strap`,lt(e.strap,.7,2,50)),o.mat(`belt`,ot({color:W(r?`#15236a`:`#0e0f14`),roughness:.5,metalness:.05}));let h=(e,t)=>{let n=J(e,.25,.2),r=.9*n+.5*J(e,.25,.07)*(1-Math.abs(t-.5));return r-=.6*(K(t,.2,.012)+K(t,.62,.012))*n,r+=(1-n)*(Math.sin(e*220)*Math.sin(t*120)*.12+.2),r+=.5*(K(t,.04,.03)+K(t,.96,.03)),r},g=Me(512,512,(t,n,r)=>{t.fillStyle=`#0d0e13`,t.fillRect(0,0,n,r);let i=t.createLinearGradient(.02*n,0,.48*n,0);i.addColorStop(0,e.jacketDark),i.addColorStop(.5,e.jacket),i.addColorStop(1,e.jacketDark),t.fillStyle=i,t.fillRect(.03*n,0,.44*n,r),t.fillStyle=e.metal,t.fillRect(.02*n,0,.02*n,r),t.fillRect(.46*n,0,.02*n,r),t.fillRect(0,0,n,r*.035),t.fillRect(0,r*.965,n,r*.035),t.fillRect(.03*n,r*.195,.44*n,r*.012),t.fillRect(.03*n,r*.615,.44*n,r*.012),t.fillStyle=`#0d0e13`;for(let e of[.3,.75])t.fillRect(.48*n,r*e,.54*n,r*.07);t.fillStyle=e.metal;for(let e of[.3,.75])t.fillRect(.5*n,r*e,.05*n,r*.07);et(t,n,r,.03,6)});g.wrapS=t;let _=ct({size:512,rough:.36,strength:r?1.5:3,cavity:r?.8:2.4,height:h,sheen:0,clearcoat:.7,paint:(e,t,n)=>{e.drawImage(g.image,0,0),r&&Et(e,t,n,`mika`,`guard`)}});_.metalness=.2,o.mat(`guard`,_),o.mat(`glove`,at({color:W(e.jacket),roughness:.48,metalness:.05,clearcoat:.35,clearcoatRoughness:.35})),o.mat(`black`,ot({color:W(`#0c0d12`),roughness:.6})),o.mat(`shoe`,pt(e.shoe,`#`+W(e.shoe).multiplyScalar(2.4).add(W(`#0d0e12`)).getHexString(),e.sole)),o.mat(`lace`,dt(`#3a3d46`,.8)),o.mat(`shoeAccent`,ot({color:W(e.shoe).multiplyScalar(2.2).add(W(`#0a0a0c`)),roughness:.5})),o.mat(`sole`,mt(e.sole,`#0c0d10`)),o.mat(`metal`,ut(e.metal,.3));let v=[{y:l+.02,rx:.046,rz:.05},{y:l-.03,rx:.06,rz:.096},{y:l-.065,rx:.082,rz:.158},{y:l-.12,rx:.102,rz:.158,cx:.014},{y:l-.18,rx:.106,rz:.146,cx:.022},{y:l-.24,rx:.095,rz:.132,cx:.012},{y:l-.32,rx:.083,rz:.116},{y:l-.39,rx:.08,rz:.112},{y:l-.45,rx:.09,rz:.13},{y:l-.5,rx:.098,rz:.144}],y=c[U.uaR].y,x={top:.03,depth:.085},S=ze(e=>e>l-.02?[U.neck,.5,U.chest,.5]:f(e),y,x),C=(e,t)=>.2*(J(e,.325,.062)+J(e,.175,.062))*K(t,.375,.07);o.tube(`skinTorso`,{rings:v,radial:36,seg:5,weights:S,sq:2.15,bulge:(e,t)=>1+.055*rr(e,t)+C(e,t)*.85}),o.tube(`skin`,{rings:[{y:l+.105,rx:.044,rz:.044},{y:l+.04,rx:.045,rz:.048},{y:l-.03,rx:.052,rz:.07}],radial:32,seg:4,weights:o.w2(U.head,U.neck,l+.05,.04)}),o.tube(`top`,{rings:v.slice(2,6).map(e=>({...e})),radial:72,seg:10,weights:S,sq:2.15,grow:.007,bulge:(e,t)=>{let n=.163+t*.337;return 1+.055*rr(e,n)+C(e,n)*.85},holes:[{u:.25,t:0,ru:.078,rt:.36}]});let w=[{y:l-0,rx:.07,rz:.088},{y:l-.016,rx:.078,rz:.125},{y:l-.034,rx:.088,rz:.168},{y:l-.052,rx:.098,rz:.212},{y:l-.07,rx:.106,rz:.242},{y:l-.095,rx:.114,rz:.236},{y:l-.135,rx:.125,rz:.196,cx:.014},{y:l-.19,rx:.132,rz:.17,cx:.022},{y:l-.25,rx:.124,rz:.158,cx:.014},{y:l-.285,rx:.122,rz:.156,cx:.01}],T=e=>[.25+p(e),1.25-p(e)],E=ze(e=>e>l-.03?[U.neck,.35,U.chest,.65]:f(e),y,x),D=(e,t)=>1+.03*(nt(e,t,4.1,.5,4)-.5)+(t>.85?.02:0);o.tube(`jacket`,{rings:w,radial:52,seg:5,weights:E,arcFn:T,sq:2.15,bulge:D}),o.tube(`jacketIn`,{rings:w,radial:52,seg:5,weights:E,arcFn:T,sq:2.15,bulge:D,inward:!0,grow:-.004});let O=[{y:l+.075,rx:.08,rz:.086,cx:-.012},{y:l+.035,rx:.072,rz:.082,cx:-.004},{y:l-.01,rx:.072,rz:.092}],k=e=>[.36-e*.04,1.14+e*.04],A=()=>[U.neck,.5,U.chest,.5],j=(e,t)=>{let n=Ie(Math.cos((e-.25)*Math.PI*2)*.5+.5)**2,r=(1-t)*n;return[.03*r,-.04*(1-t)*n,Math.sin((e-.25)*Math.PI*2)*.035*r]};o.tube(`cobalt`,{rings:O,radial:30,seg:3,weights:A,arcFn:k,push:j}),o.tube(`jacketIn`,{rings:O,radial:30,seg:3,weights:A,arcFn:k,push:j,inward:!0,grow:-.004});let M=u+.065;o.tube(`belt`,{rings:[{y:M+.028,rx:.094,rz:.136},{y:M,rx:.1,rz:.146},{y:M-.028,rx:.104,rz:.152}],radial:30,seg:2,weights:f,sq:2.15}),o.rigid(`metal`,new B(.016,.052,.07,2,.006),U.hips,H(.106,M,0)),o.rigid(`black`,new B(.02,.03,.04,2,.005),U.hips,H(.108,M,0));for(let e of[-.12,.12])o.rigid(`metal`,new s(.014,.004,6,12),U.hips,H(.05,M-.03,e*1.12,0,Math.PI/2,0));o.tube(`pantsPlain`,{rings:[{y:u+.05,rx:.1,rz:.148},{y:u-.03,rx:.126,rz:.182},{y:u-.11,rx:.134,rz:.2},{y:u-.2,rx:.1,rz:.136}],radial:26,seg:4,weights:o.w1(U.hips),capBottom:.05,sq:2.2});for(let e of[-1,1]){let t=e<0?U.uaL:U.uaR,n=e<0?U.faL:U.faR;e<0?U.hL:U.hR;let r=c[t].y,i=c[t].z,a=c[n].y,s=t=>e>0?t:((.5-t)%1+1)%1;o.tube(`skinArm`,{rings:Ve(r,i,[[-.005,.046,.044],[.025,.06,.056],[.08,.061,.055],[.13,.055,.049],[.17,.057,.05],[.22,.052,.046],[.25,.044,.041],[.27,.042,.041],[.3,.049,.045],[.345,.05,.044],[.41,.042,.037],[.47,.034,.031],[.515,.03,.031]]),radial:26,seg:5,weights:o.wArm(e),capTop:.025,uv:e>0?[0,0,1,1]:[.5,0,-.5,1],bulge:(e,t)=>1+.28*ir(s(e),t)*G(.2,.42,t)}),o.rigid(`skinArm`,Be(new d(.023,12,10),.75,1-(r+.03-a)/.545),e<0?U.elL:U.elR,H(-.024,a+.002,i,0,0,0,.9,1.3,.85));let l=Ve(r,i,[[-.012,.058,.052],[.02,.07,.064],[.07,.072,.066],[.12,.07,.064],[.15,.071,.065],[.162,.077,.071],[.182,.078,.072],[.196,.073,.068]]),u=o.wArm(e),f=e<0?U.spL:U.spR,p=e<0?U.dlL:U.dlR,m=e<0?0:.5;o.tube(`sleeve`,{rings:l,radial:26,seg:3,weights:(e,t)=>{let n=G(r-.035,r+.012,e);if(n<.02)return u(e,t);let i=n*(.4+.6*(.5+.5*Math.cos((t-m)*Math.PI*2)));return[f,i,p,1-i]},capTop:.018,uv:e>0?[0,0,1,1]:[.5,0,-.5,1],bulge:(t,n)=>1+.05*(nt(e>0?t:.5-t,n,6.3,.85,3)-.5)}),o.tube(`jacketIn`,{rings:Ve(r,i,[[.13,.064,.059],[.18,.066,.061],[.1965,.0728,.0678]]),radial:26,seg:2,weights:u,inward:!0}),o.tube(`black`,{rings:Ve(r,i,[[.455,.039,.036],[.485,.036,.033],[.52,.034,.032]]),radial:16,seg:2,weights:o.wArm(e)}),o.rigid(`metal`,new B(.012,.022,.03,2,.004),e<0?U.fwL:U.fwR,H(.034,r-.485,i)),ft(o,e,{size:.08,back:`glove`,fingers:`skin`,thumb:`skin`,knuckle:`glove`,pad:`glove`,sleeve:`glove`})}for(let e of[-1,1]){let t=e<0?U.thL:U.thR,n=e<0?U.shL:U.shR,r=c[t].y,i=c[t].z,a=c[n].y,l=t=>e>0?t:((.5-t)%1+1)%1;o.tube(`pants`,{rings:Ve(r,i,[[-.04,.096,.1],[.06,.13,.124],[.16,.142,.132,.004],[.28,.138,.13,.006],[.38,.128,.122,.01],[.45,.12,.116,.015],[.5,.123,.119,.005],[.55,.128,.124,-.003],[.59,.125,.121,-.004],[.62,.111,.107,-.002],[.645,.092,.088],[.668,.076,.072]]),radial:36,seg:6,weights:o.wLeg(e,.11),uv:e>0?[0,0,1,1]:[.5,0,-.5,1],bulge:(e,t)=>1+2.3*rt(l(e),t,.74,.95,2.3)}),o.tube(`guard`,{rings:Ve(r,i,[[.63,.07,.066,.004],[.67,.076,.067,.01],[.75,.072,.063,.01],[.83,.064,.057,.006],[.868,.06,.055]]),radial:24,seg:3,weights:o.w1(n),sq:2.5,uv:e>0?[0,0,1,1]:[.5,0,-.5,1],bulge:(e,t)=>1+.14*J(e,.25,.14)*(1-.5*t)}),o.tube(`metal`,{rings:Ve(r,i,[[.62,.072,.068,.004],[.642,.075,.069,.007]]),radial:24,seg:1,weights:o.w1(n),sq:2.5}),o.rigid(`cobalt`,new d(1,14,10),n,H(.058,a-.2,i,0,0,.15,.03,.055,.052)),o.rigid(`metal`,new s(.05,.005,6,16),n,H(.02,a-.27,i,Math.PI/2,0,0,1.25,1.1,1)),o.rigid(`black`,new B(.11,e>0?.15:.1,.05,3,.016),t,H(0,r-.26,i+e*.136,0,0,.05)),o.rigid(`black`,new B(.115,.045,.056,3,.014),t,H(0,r-(e>0?.2:.22),i+e*.138,0,0,.05)),o.rigid(`metal`,new B(.03,.02,.012,2,.004),t,H(0,r-(e>0?.215:.235),i+e*.168)),o.rigid(`black`,new s(.133,.007,6,26),t,H(.005,r-.2,i,Math.PI/2,0,0,1.07,1,1.6)),o.rigid(`black`,new s(.13,.007,6,26),t,H(.007,r-.31,i,Math.PI/2,0,0,1.07,1,1.6)),gt(o,e,{len:.275,wid:.106,hgt:.08,upper:`shoe`,sole:`sole`,accent:`shoeAccent`,lace:`lace`,chunky:1.3})}$n(o,e,i,r);let ee=(e,t,n)=>new b(e,t,n);for(let e of[-1,1])o.tails.push({bone:U.hips,offset:ee(.045,.03,e*.165),nodes:9,segLen:.052,width:e=>e>.93?.011:.018,kind:`ribbon`,mat:`strap`,dir:ee(-.05,-.99,e*.06),stiffness:.03,gravity:8,drag:.95,side:ee(1,0,0),sideLocal:!0,collide:.025});return o.tails.push({bone:U.hips,offset:ee(.105,.03,.07),nodes:8,segLen:.05,width:e=>e>.92?.011:.018,kind:`ribbon`,mat:`strap`,dir:ee(.1,-.99,.02),stiffness:.03,gravity:8,drag:.95,side:ee(.2,0,.98),sideLocal:!0,collide:.025}),o.build()}export{Ce as S,Ye as _,Qn as a,V as b,Vn as c,Ft as d,Mt as f,St as g,wt as h,$n as i,Fn as l,At as m,tr as n,In as o,Pt as p,or as r,Ln as s,er as t,qt as u,st as v,Ne as x,Me as y};