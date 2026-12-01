// Draws the room: a concrete floor under one lamp, the jelly, and its eyes.
//
// The jelly is drawn as a clear solid. One pass adds up how much jelly lies along every line of sight, and another
// does the same from the lamp. The skin then bends what's behind it, soaks colour out of it by how thick the jelly
// is there, and glows where the lamp gets in. The floor's shadow is the light that came through.
import { compile, built, quad, bindTex } from './gl.js';
import { camera, lookAt, perspective, mul } from './math.js';
import { PATCH, ROW } from './surface.js';
import { LIGHT, FILL, FLAVOURS, SOAKED } from './world.js';
import { loadGlb } from './glb.js';

const TESS = 4;                         // each triangle is drawn as this many rows of smaller ones
const MAP = 1024;                       // the lamp's view
const FOG = [0.014, 0.014, 0.017];      // the dark of the room
const AMBIENT = [0.05, 0.055, 0.07];
const LAMP = [105, 99, 88];

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
`;

const LIGHTING = `
uniform vec3 uEye, uLightPos, uLightDir, uLightColor, uFog, uAmbient, uFillDir, uFill;
// By flavour: what a unit of that jelly soaks up of each colour, and the colour it glows.
uniform vec3 uSoaks[${FLAVOURS.length}], uTints[${FLAVOURS.length}];
const float SOAK = ${SOAKED.toFixed(3)};
uniform vec2 uCone;
uniform mat4 uLightVP;
uniform float uLightRef;
uniform sampler2D uLightMap;

// How much of the lamp reaches a point, and which way it comes from.
float beam(vec3 P, out vec3 l) {
    vec3 d = uLightPos - P;
    float r2 = dot(d, d);
    l = d * inversesqrt(r2);
    return smoothstep(uCone.y, uCone.x, dot(-l, uLightDir)) / r2;
}

vec2 lightUV(vec3 P) {
    vec4 c = uLightVP * vec4(P, 1.0);
    return c.xy / c.w * 0.5 + 0.5;
}

// Every flavour soaks up the same in all, so what's been soaked up says how much jelly it was.
float depthOf(vec3 soak) { return (soak.r + soak.g + soak.b) / SOAK; }

// What the jelly between the lamp and a point on or in it has soaked up, colour by colour.
vec3 lightSoak(vec3 P) {
    vec4 m = texture(uLightMap, lightUV(P));
    vec3 all = max(m.rgb, 0.0);
    float thick = depthOf(all);
    return thick > 1e-4 ? all * (clamp(distance(P, uLightPos) - uLightRef - m.a, 0.0, thick) / thick) : vec3(0.0);
}

float ggx(vec3 N, vec3 V, vec3 L, float rough) {
    vec3 H = normalize(V + L);
    float nh = max(dot(N, H), 0.0), nl = max(dot(N, L), 0.0), a = rough * rough, a2 = a * a;
    float d = nh * nh * (a2 - 1.0) + 1.0;
    return a2 / (3.14159 * d * d) * nl * 0.25;
}

// What a shiny thing reflects: the lit floor below, and a dim room above with a cold strip of light to one side.
vec3 room(vec3 r, vec3 P) {
    if (r.y < -0.002) {
        vec3 F = P + r * (-max(P.y, 0.0) / r.y);
        vec3 l;
        float b = beam(vec3(F.x, 0.0, F.z), l);
        vec3 c = 0.2 * (uLightColor * b * max(l.y, 0.0) + uAmbient);
        return mix(c, uFog, smoothstep(6.0, 22.0, length(F.xz)));
    }
    vec3 c = uFog + vec3(0.03, 0.035, 0.05) * r.y;
    c += vec3(0.2, 0.26, 0.36) * pow(smoothstep(0.3, 1.0, dot(r, normalize(vec3(0.85, 0.3, -0.45)))), 3.0);
    c += vec3(0.1, 0.08, 0.06) * pow(smoothstep(0.4, 1.0, dot(r, normalize(vec3(-0.6, 0.5, 0.62)))), 3.0);
    return c;
}
`;

const JELLY_VS = HEAD + `
layout(location = 0) in vec3 aB;
uniform sampler2D uPatch;
uniform mat4 uVP;
out vec3 vPos, vNormal;
out float vCut;
flat out float vKind;
#define T(i) texelFetch(uPatch, o + ivec2(i, 0), 0)
void main() {
    ivec2 o = ivec2((gl_InstanceID % ${ROW}) * ${PATCH}, gl_InstanceID / ${ROW});
    vec4 p0 = T(0);
    vec3 p1 = T(1).xyz, p2 = T(2).xyz;
    vec3 b01 = T(3).xyz, b10 = T(4).xyz, b12 = T(5).xyz, b21 = T(6).xyz, b20 = T(7).xyz, b02 = T(8).xyz, mid = T(9).xyz;
    float w = aB.x, u = aB.y, v = aB.z;
    vec3 p = p0.xyz * w * w * w + p1 * u * u * u + p2 * v * v * v
        + 3.0 * (b01 * w * w * u + b10 * w * u * u + b12 * u * u * v + b21 * u * v * v + b20 * v * v * w + b02 * v * w * w)
        + 6.0 * mid * u * v * w;
    vNormal = T(10).xyz * w + T(11).xyz * u + T(12).xyz * v;
    vPos = p;
    vCut = p0.w;
    vKind = T(1).w;
    gl_Position = uVP * vec4(p, 1.0);
}`;

// How much jelly lies along each line from a point: the far sides add their distance and the near sides take
// theirs away. The fourth number keeps the nearest.
const THICK_FS = HEAD + `
in vec3 vPos;
flat in float vKind;
uniform vec3 uFrom, uSoaks[${FLAVOURS.length}];
uniform float uRef;
out vec4 o;
void main() {
    float d = distance(vPos, uFrom) - uRef;
    // Counted in what it soaks up, so two flavours one behind the other each take their own colours out.
    o = vec4((gl_FrontFacing ? -d : d) * uSoaks[int(vKind + 0.5)], d);
}`;

// The surfaces inside: the far skin and any cut, seen through the jelly in front. They go into the picture the
// front skin bends.
const INNER_FS = HEAD + LIGHTING + `
in vec3 vPos, vNormal;
flat in float vKind;
uniform sampler2D uThick;
uniform vec2 uRes;
uniform float uRef;
out vec4 o;
void main() {
    vec4 th = texture(uThick, gl_FragCoord.xy / uRes);
    float inside = distance(vPos, uEye) - uRef - th.a;
    if (inside < 0.04) discard;
    vec3 N = normalize(vNormal), V = normalize(uEye - vPos);
    if (!gl_FrontFacing) N = -N;
    float nv = max(dot(N, V), 0.0);
    // From inside, a surface turns to a mirror once you look along it.
    float F = gl_FrontFacing ? 0.03 + 0.97 * pow(1.0 - nv, 5.0) : 0.05 + 0.75 * smoothstep(0.72, 0.3, nv);
    vec3 l;
    float b = beam(vPos, l);
    vec3 lit = uLightColor * b * exp(-lightSoak(vPos));
    vec3 col = F * room(reflect(-V, N), vPos) * 0.4 + lit * ggx(N, V, l, 0.2) * 0.05;
    // Never more than a sheen: a heap of cut surfaces one behind another used to add up to white.
    o = vec4(min(col * exp(-uSoaks[int(vKind + 0.5)] * inside * 0.7), vec3(0.35)), 1.0);
}`;

const JELLY_FS = HEAD + LIGHTING + `
in vec3 vPos, vNormal;
in float vCut;
flat in float vKind;
uniform sampler2D uScene, uThick;
uniform vec2 uRes;
uniform mat4 uVP;
out vec4 o;

vec2 screen(vec3 P) {
    vec4 c = uVP * vec4(P, 1.0);
    return c.xy / c.w * 0.5 + 0.5;
}

void main() {
    vec3 N = normalize(vNormal), V = normalize(uEye - vPos);
    float nv = dot(N, V);
    if (nv < 0.0) { N = normalize(N - 1.05 * nv * V); nv = dot(N, V); }
    vec2 uv = gl_FragCoord.xy / uRes;
    vec3 here = max(texture(uThick, uv).rgb, 0.0), uTint = uTints[int(vKind + 0.5)];
    float t = depthOf(here);

    // The light bends going in, so what's behind is seen a little to one side, more so through more jelly.
    vec3 R = refract(-V, N, 1.0 / 1.36);
    float reach = 0.1 + 0.45 * t;
    vec2 uv2 = screen(vPos + R * reach);
    vec3 soak = mix(here, max(texture(uThick, uv2).rgb, 0.0), 0.6);
    float path = depthOf(soak);
    // Each colour bends by its own amount, which fringes the edges.
    vec3 bg = vec3(
        texture(uScene, mix(uv, uv2, 0.94)).r,
        texture(uScene, uv2).g,
        texture(uScene, mix(uv, uv2, 1.06)).b);
    vec3 col = bg * exp(-soak);

    // The lamp's light, in here: it scatters back out as the jelly's own colour, more the more there is.
    vec3 l;
    float b = beam(vPos, l);
    vec3 dimmed = lightSoak(vPos);
    float lp = depthOf(dimmed);
    vec3 lit = uLightColor * b;
    float wrap = 0.4 + 0.6 * max(dot(N, l), 0.0);
    // Most of all when you're looking through it towards the lamp.
    float through = 1.0 + 2.5 * pow(max(dot(-l, V), 0.0), 2.0);
    vec3 glow = uTint * lit * exp(-dimmed * 0.55) * (1.0 - exp(-0.9 * path)) * wrap * 0.11 * through;
    // Thin edges facing away from the lamp light up with what came through.
    glow += uTint * lit * exp(-2.2 * lp) * pow(1.0 - nv, 2.0) * 0.08;
    col += glow + uTint * uAmbient * (1.0 - exp(-path)) * 0.5;

    // The wet skin on top.
    float F = 0.03 + 0.97 * pow(1.0 - max(nv, 0.0), 5.0);
    float rough = mix(0.11, 0.22, vCut);
    col = mix(col, room(reflect(-V, N), vPos), F);
    float shade = exp(-1.4 * lp);
    col += lit * shade * (ggx(N, V, l, rough) * 0.045 + ggx(N, V, l, 0.45) * 0.012);
    col += uFill * (ggx(N, V, uFillDir, 0.2) * 0.05 + ggx(N, V, uFillDir, 0.5) * 0.03);
    o = vec4(col, 1.0);
}`;

const FLOOR_VS = HEAD + `
layout(location = 0) in vec2 aP;
uniform mat4 uVP;
out vec3 vPos;
void main() {
    vPos = vec3(aP.x * 70.0, 0.0, aP.y * 70.0);
    gl_Position = uVP * vec4(vPos, 1.0);
}`;

const FLOOR_FS = HEAD + LIGHTING + `
in vec3 vPos;
uniform sampler2D uAlbedo, uNormalMap, uRough;
uniform vec4 uBalls[8];        // loose eyes, a mallet, a weight: where each is and how big, for their shadows
out vec4 o;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

void main() {
    // Two copies of the concrete at different sizes and angles, so it never visibly repeats.
    vec2 uv = vPos.xz * 0.31, uv2 = mat2(0.8, -0.6, 0.6, 0.8) * vPos.xz * 0.083 + 0.37;
    vec3 alb = pow(texture(uAlbedo, uv).rgb, vec3(2.2)) * (0.45 + 1.1 * pow(texture(uAlbedo, uv2).g, 2.2));
    alb *= 0.36;
    vec3 nm = texture(uNormalMap, uv).xyz * 2.0 - 1.0;
    vec3 N = normalize(vec3(nm.x * 0.9, 1.0, -nm.y * 0.9));
    float rough = mix(0.32, 0.85, texture(uRough, uv).r);
    vec3 V = normalize(uEye - vPos), l;
    float b = beam(vPos, l);

    // The shadow is the light that got through the jelly: red, and brighter in the middle where the jelly
    // gathers it like a lens.
    vec2 at = lightUV(vPos);
    float spin = hash(gl_FragCoord.xy) * 6.283;
    vec3 through = vec3(0.0);
    float cover = 0.0;
    for (int i = 0; i < 12; i++) {
        float a = float(i) * 2.39996 + spin, r = sqrt((float(i) + 0.5) / 12.0);
        vec3 soak = max(texture(uLightMap, at + vec2(cos(a), sin(a)) * r * 0.0035).rgb, 0.0);
        float th = depthOf(soak);
        through += exp(-soak) * (1.0 + 2.2 * smoothstep(0.1, 1.2, th));
        cover += smoothstep(0.0, 0.1, th);
    }
    through /= 12.0;
    cover /= 12.0;
    // An eye on the loose is a ball, and throws a round shadow.
    float ball = 1.0;
    for (int i = 0; i < 8; i++) {
        vec3 c = uBalls[i].xyz - vPos;
        float along = dot(c, l), r = uBalls[i].w;
        if (r > 0.0 && along > 0.0) ball *= smoothstep(r * 0.55, r * 1.3, length(c - l * along));
    }
    // Under the jelly itself there's contact shadow as well.
    vec3 lit = uLightColor * b * through * ball;
    vec3 col = alb * (lit * max(dot(N, l), 0.0) + uAmbient * (1.0 - 0.6 * cover) * (0.6 + 0.4 * ball));
    col += lit * ggx(N, V, l, rough) * 0.06;
    // A little of its colour spills on the floor around it.
    vec3 near = vec3(0.0);
    for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.785 + spin;
        vec3 soak = max(texture(uLightMap, at + vec2(cos(a), sin(a)) * 0.035).rgb, 0.0);
        float th = depthOf(soak);
        near += smoothstep(0.0, 0.3, th) * exp(-1.2 * soak / max(th, 0.05));
    }
    col += alb * near * uLightColor * b / 8.0 * 0.05 * (1.0 - cover);
    col = mix(col, uFog, smoothstep(5.0, 30.0, length(vPos.xz)));
    o = vec4(col, 1.0);
}`;

const EYE_VS = HEAD + `
layout(location = 0) in vec3 aP;
uniform mat4 uVP;
uniform mat3 uBasis;
uniform vec3 uAt;
uniform float uSize;
out vec3 vLocal, vPos;
void main() {
    vLocal = aP;
    vPos = uAt + uBasis * aP * uSize;
    gl_Position = uVP * vec4(vPos, 1.0);
}`;

// An eye is two balls: the eyeball, and a slightly bigger one that's only there where a lid covers it.
const EYE_FS = HEAD + LIGHTING + `
in vec3 vLocal, vPos;
uniform mat3 uBasis;
uniform vec3 uGaze, uLids, uSkin;
uniform float uPupil;
uniform int uLid;
out vec4 o;

void main() {
    vec3 n = normalize(vLocal);
    float ct = cos(uLids.z), st = sin(uLids.z);
    vec3 q = vec3(ct * n.x + st * n.y, ct * n.y - st * n.x, n.z);
    float up = dot(q, vec3(0.0, cos(uLids.x), -sin(uLids.x)));
    float low = dot(n, vec3(0.0, -cos(uLids.y), -sin(uLids.y)));
    vec3 N = normalize(uBasis * n), V = normalize(uEye - vPos), l;
    float b = beam(vPos, l);
    vec3 lit = uLightColor * b * exp(-lightSoak(vPos + N * 0.02) * 0.6);
    float nl = dot(N, l);
    vec3 col;
    if (uLid == 1) {
        if (up < 0.0 && low < 0.0) discard;
        // Lids of the same jelly, thick enough to be solid.
        vec3 skin = uSkin;
        float fill = 0.35 + 0.65 * max(dot(N, uFillDir), 0.0);
        col = skin * (lit * (0.25 + 0.75 * max(nl, 0.0)) * 0.3 + uAmbient + uFill * fill * 0.5);
        col += skin * lit * pow(1.0 - max(dot(N, V), 0.0), 2.0) * 0.12;
        float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col = mix(col, room(reflect(-V, N), vPos), F);
        col += lit * ggx(N, V, l, 0.16) * 0.045 + uFill * ggx(N, V, uFillDir, 0.2) * 0.05;
    } else if (uLid == 2) {
        // A drop of jelly: its colour, lit up round its edge by the lamp behind, and wet.
        float fill = 0.35 + 0.65 * max(dot(N, uFillDir), 0.0), rim = pow(1.0 - max(dot(N, V), 0.0), 1.5);
        col = uSkin * (lit * ((0.3 + 0.7 * max(nl, 0.0)) * 0.2 + rim * 0.3) + uAmbient * 2.0 + uFill * fill * 0.6);
        float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col = mix(col, room(reflect(-V, N), vPos), F);
        col += lit * ggx(N, V, l, 0.12) * 0.05 + uFill * ggx(N, V, uFillDir, 0.2) * 0.05;
    } else {
        float a = acos(clamp(dot(n, uGaze), -1.0, 1.0)), iris = 0.56, soft = 0.012;
        // Round the line of sight, for the threads of the iris.
        vec3 side = normalize(cross(uGaze, vec3(0.0, 1.0, 0.0))), top = cross(side, uGaze);
        float ang = atan(dot(n, top), dot(n, side));
        float fibre = 0.5 + 0.5 * sin(ang * 34.0 + sin(ang * 9.0) * 2.0 + a * 30.0);
        vec3 inner = vec3(0.95, 0.8, 0.25), outer = vec3(0.1, 0.42, 0.33);
        vec3 ic = mix(inner, outer, smoothstep(uPupil, iris * 0.85, a)) * (0.7 + 0.3 * fibre);
        ic *= 1.0 - 0.75 * smoothstep(iris * 0.78, iris, a);
        vec3 white = vec3(0.9, 0.89, 0.86) * (0.7 + 0.3 * smoothstep(-0.2, 0.9, n.z));
        vec3 base = mix(ic, white, smoothstep(iris - soft, iris + soft, a));
        base = mix(vec3(0.004), base, smoothstep(uPupil - soft, uPupil + soft, a));
        // The lids shade the top and bottom of the ball.
        float shadow = smoothstep(0.0, -0.3, up) * (0.6 + 0.4 * smoothstep(0.0, -0.2, low));
        float fill = 0.35 + 0.65 * max(dot(N, uFillDir), 0.0);
        col = base * (lit * (0.35 + 0.65 * max(nl, 0.0)) * 0.34 + uAmbient * 2.0 + uFill * fill * 0.85) * (0.35 + 0.65 * shadow);
        float F = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col = mix(col, room(reflect(-V, N), vPos), F * 0.7);
        col += lit * shadow * (ggx(N, V, l, 0.07) * 0.03 + ggx(N, V, l, 0.3) * 0.01);
        col += uFill * shadow * (ggx(N, V, uFillDir, 0.09) * 0.04 + ggx(N, V, uFillDir, 0.3) * 0.03);
    }
    o = vec4(col, 1.0);
}`;

// A hard thing with a picture wrapped round it: the mallet, the weight.
const THING_VS = HEAD + `
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec2 aUV;
uniform mat4 uVP, uModel;
out vec3 vPos, vN;
out vec2 vUV;
void main() {
    vec4 p = uModel * vec4(aP, 1.0);
    vPos = p.xyz;
    vN = mat3(uModel) * aN;
    vUV = aUV;
    gl_Position = uVP * p;
}`;

const THING_FS = HEAD + LIGHTING + `
in vec3 vPos, vN;
in vec2 vUV;
uniform sampler2D uTex;
uniform float uRough, uShine, uGain;
out vec4 o;
void main() {
    vec3 alb = pow(texture(uTex, vUV).rgb, vec3(2.2)) * uGain;
    vec3 N = normalize(vN), V = normalize(uEye - vPos), l;
    float b = beam(vPos, l);
    vec3 lit = uLightColor * b;
    float fill = 0.3 + 0.7 * max(dot(N, uFillDir), 0.0);
    vec3 col = alb * (lit * max(dot(N, l), 0.0) * 0.3 + uAmbient * 2.0 * (0.6 + 0.4 * N.y) + uFill * fill * 0.9);
    float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
    col = mix(col, room(reflect(-V, N), vPos), F * uShine);
    col += (lit * ggx(N, V, l, uRough) * 0.04 + uFill * ggx(N, V, uFillDir, uRough) * 0.06) * uShine;
    o = vec4(col, 1.0);
}`;

const QUAD_VS = HEAD + `
layout(location = 0) in vec2 aP;
out vec2 vUV;
void main() { vUV = aP; gl_Position = vec4(aP * 2.0 - 1.0, 0.0, 1.0); }`;

// Shafts of light in the air under the lamp, cut off and coloured where the jelly's in the way.
const AIR_FS = HEAD + LIGHTING + `
in vec2 vUV;
uniform mat4 uInv;
uniform sampler2D uDepth;
uniform float uTime;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
    vec4 f = uInv * vec4(vUV * 2.0 - 1.0, 1.0, 1.0);
    vec3 dir = normalize(f.xyz / f.w - uEye);
    // As far as the floor, or the far side of the lamp's cone.
    float far = dir.y < -0.001 ? min(-uEye.y / dir.y, 24.0) : 24.0;
    float near = 2.0, step = (far - near) / 18.0;
    float t = near + step * hash(gl_FragCoord.xy + uTime);
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 18; i++) {
        vec3 P = uEye + dir * t, l;
        float b = beam(P, l);
        if (b > 0.0) {
            vec4 m = texture(uLightMap, lightUV(P));
            vec3 soak = distance(P, uLightPos) - uLightRef > m.a ? max(m.rgb, 0.0) : vec3(0.0);
            sum += b * exp(-soak) * (1.0 + 0.8 * smoothstep(0.1, 1.0, depthOf(soak)));
        }
        t += step;
    }
    o = vec4(uLightColor * sum * step * 0.0016, 1.0);
}`;

const BRIGHT_FS = HEAD + `
in vec2 vUV;
uniform sampler2D uTex;
uniform vec2 uTexel;
out vec4 o;
void main() {
    vec3 c = texture(uTex, vUV + uTexel * vec2(-1.0, -1.0)).rgb + texture(uTex, vUV + uTexel * vec2(1.0, -1.0)).rgb
        + texture(uTex, vUV + uTexel * vec2(-1.0, 1.0)).rgb + texture(uTex, vUV + uTexel * vec2(1.0, 1.0)).rgb;
    c *= 0.25;
    float m = max(c.r, max(c.g, c.b));
    o = vec4(min(c * smoothstep(0.9, 2.2, m), vec3(30.0)), 1.0);
}`;

const BLUR_FS = HEAD + `
in vec2 vUV;
uniform sampler2D uTex;
uniform vec2 uStep;
out vec4 o;
void main() {
    vec3 c = texture(uTex, vUV).rgb * 0.227;
    c += (texture(uTex, vUV + uStep * 1.385).rgb + texture(uTex, vUV - uStep * 1.385).rgb) * 0.316;
    c += (texture(uTex, vUV + uStep * 3.231).rgb + texture(uTex, vUV - uStep * 3.231).rgb) * 0.070;
    o = vec4(c, 1.0);
}`;

const FINAL_FS = HEAD + `
in vec2 vUV;
uniform sampler2D uTex, uBloom, uBloom2;
uniform float uTime;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
    vec3 c = texture(uTex, vUV).rgb + texture(uBloom, vUV).rgb * 0.22 + texture(uBloom2, vUV).rgb * 0.3;
    vec2 q = vUV - 0.5;
    c *= 1.0 - 0.55 * dot(q, q);
    c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
    c = pow(c, vec3(1.0 / 2.2));
    c += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.022;
    o = vec4(c, 1.0);
}`;

// The knife's path: a bright streak that thins to nothing behind it.
const TRAIL_VS = HEAD + `
layout(location = 0) in vec4 aP;
out vec2 vE;
void main() { vE = aP.zw; gl_Position = vec4(aP.xy, 0.0, 1.0); }`;
const TRAIL_FS = HEAD + `
in vec2 vE;
out vec4 o;
void main() {
    float core = pow(1.0 - abs(vE.x), 3.0);
    o = vec4(vec3(1.0, 0.97, 0.9) * core * vE.y * 5.0, 1.0);
}`;

export async function createRenderer(gl, canvas) {
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
    gl.getExtension('OES_texture_float_linear');

    const P = {
        thick: compile(gl, JELLY_VS, THICK_FS),
        inner: compile(gl, JELLY_VS, INNER_FS),
        jelly: compile(gl, JELLY_VS, JELLY_FS),
        floor: compile(gl, FLOOR_VS, FLOOR_FS),
        eye: compile(gl, EYE_VS, EYE_FS),
        thing: compile(gl, THING_VS, THING_FS),
        air: compile(gl, QUAD_VS, AIR_FS),
        bright: compile(gl, QUAD_VS, BRIGHT_FS),
        blur: compile(gl, QUAD_VS, BLUR_FS),
        final: compile(gl, QUAD_VS, FINAL_FS),
        trail: compile(gl, TRAIL_VS, TRAIL_FS)
    };

    // ------------------------------------------------------------ shapes

    const fsq = quad(gl);

    // One triangle cut into TESS rows of smaller ones; every patch of the jelly is an instance of it.
    const patch = gl.createVertexArray();
    let patchIndices = 0;
    {
        const pts = [], idx = [], at = (i, j) => i * (TESS + 1) - (i * (i - 1)) / 2 + j;
        for (let i = 0; i <= TESS; i++) for (let j = 0; j <= TESS - i; j++) pts.push(1 - (i + j) / TESS, i / TESS, j / TESS);
        for (let i = 0; i < TESS; i++) for (let j = 0; j < TESS - i; j++) {
            idx.push(at(i, j), at(i + 1, j), at(i, j + 1));
            if (j < TESS - i - 1) idx.push(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
        }
        gl.bindVertexArray(patch);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
        patchIndices = idx.length;
    }

    const ball = gl.createVertexArray();
    let ballIndices = 0;
    {
        const pts = [], idx = [], A = 40, B = 24;
        for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
            const th = j / B * Math.PI, ph = i / A * Math.PI * 2;
            pts.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
        }
        for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
            const a = j * (A + 1) + i, b = a + A + 1;
            idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
        gl.bindVertexArray(ball);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
        ballIndices = idx.length;
    }

    // The mallet and the weight: models, loaded behind everything else and drawn once they're in.
    const things = {};
    for (const [name, rough, shine, gain] of [['mallet', 0.55, 0.35, 1], ['weight', 0.4, 0.8, 2.2]]) {
        loadGlb(`media/things/${name}.glb`).then(parts => {
            things[name] = parts.map(part => {
                const vao = gl.createVertexArray();
                gl.bindVertexArray(vao);
                [part.position, part.normal, part.uv].forEach((data, at) => {
                    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
                    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
                    gl.enableVertexAttribArray(at);
                    gl.vertexAttribPointer(at, at === 2 ? 2 : 3, gl.FLOAT, false, 0, 0);
                });
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
                gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, part.index, gl.STATIC_DRAW);
                gl.bindVertexArray(null);
                const tex = gl.createTexture();
                gl.bindTexture(gl.TEXTURE_2D, tex);
                if (part.colour) {
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, part.colour);
                    gl.generateMipmap(gl.TEXTURE_2D);
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
                return { vao, count: part.index.length, tex, rough, shine, gain };
            });
        }).catch(e => console.warn(e));
    }

    const ground = gl.createVertexArray();
    gl.bindVertexArray(ground);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const streak = gl.createVertexArray(), streakBuf = gl.createBuffer(), streakData = new Float32Array(4 * 2 * 96);
    gl.bindVertexArray(streak);
    gl.bindBuffer(gl.ARRAY_BUFFER, streakBuf);
    gl.bufferData(gl.ARRAY_BUFFER, streakData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // ------------------------------------------------------------ textures and targets

    const patchW = ROW * PATCH, patchH = 1024;
    const patchTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, patchTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, patchW, patchH, 0, gl.RGBA, gl.FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    function image(src, srgb) {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
        return new Promise((done, fail) => {
            const img = new Image();
            img.onload = () => {
                gl.bindTexture(gl.TEXTURE_2D, tex);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
                gl.generateMipmap(gl.TEXTURE_2D);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
                const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
                if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
                done(tex);
            };
            img.onerror = () => fail(new Error(`couldn't load ${src}`));
            img.src = src;
        });
    }
    const [albedo, normalMap, roughMap] = await Promise.all([image('media/concrete.jpg'), image('media/concrete-n.jpg'), image('media/concrete-r.jpg')]);

    function target(w, h, { depth = false, filter = gl.LINEAR } = {}) {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        let rb = null;
        if (depth) {
            rb = gl.createRenderbuffer();
            gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
            gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
        }
        return { fb, tex, rb, w, h, free() { gl.deleteFramebuffer(fb); gl.deleteTexture(tex); if (rb) gl.deleteRenderbuffer(rb); } };
    }

    // The picture itself is drawn smoothed, four samples a pixel, then copied down to a texture.
    function smoothed(w, h) {
        const fb = gl.createFramebuffer(), colour = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
        const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.bindRenderbuffer(gl.RENDERBUFFER, colour);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA16F, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour);
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        const free = () => { gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(colour); gl.deleteRenderbuffer(depth); };
        if (!ok) { free(); return null; }
        return { fb, w, h, free };
    }

    const lightMap = target(MAP, MAP);
    let W = 0, H = 0, thick = null, scene = null, main = null, flat = null, bloomA = null, bloomB = null, wideA = null, wideB = null;
    let cam = null;

    // The lamp: where it is, where it points, and its own view of the floor for the shadow.
    const lightDir = (() => {
        const d = [LIGHT.to[0] - LIGHT.at[0], LIGHT.to[1] - LIGHT.at[1], LIGHT.to[2] - LIGHT.at[2]], l = Math.hypot(...d);
        return d.map(v => v / l);
    })();
    const lightRef = Math.hypot(LIGHT.to[0] - LIGHT.at[0], LIGHT.to[1] - LIGHT.at[1], LIGHT.to[2] - LIGHT.at[2]);
    const lightVP = mul(perspective(1.05, 1, 2, 30), lookAt(LIGHT.at, LIGHT.to, [0, 0, 1]));
    const common = {
        uLightPos: LIGHT.at, uLightDir: lightDir, uLightColor: LAMP, uSoaks: FLAVOURS.flatMap(f => f.soak), uTints: FLAVOURS.flatMap(f => f.tint), uFog: FOG, uAmbient: AMBIENT,
        uCone: [Math.cos(LIGHT.inner), Math.cos(LIGHT.outer)], uLightVP: lightVP, uLightRef: lightRef, uLightMap: 5,
        uFillDir: (l => FILL.from.map(v => v / l))(Math.hypot(...FILL.from)), uFill: FILL.colour
    };

    function resize(w, h) {
        W = w; H = h;
        for (const t of [thick, scene, main, flat, bloomA, bloomB, wideA, wideB]) t?.free();
        const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1);
        thick = target(hw, hh);
        scene = target(hw, hh, { depth: true });
        main = smoothed(w, h);
        flat = target(w, h, { depth: !main });
        bloomA = target(Math.max(1, w >> 2), Math.max(1, h >> 2));
        bloomB = target(bloomA.w, bloomA.h);
        wideA = target(Math.max(1, w >> 4), Math.max(1, h >> 4));
        wideB = target(wideA.w, wideA.h);
        aim();
    }

    // Low, close and tight on the jelly: it fills the window, side to side or top to bottom, whichever runs out
    // first, and the camera closes in as it's cut down.
    const shot = { x: 0, half: 1.62, top: 1.26, want: { x: 0, half: 1.62, top: 1.26 } };
    let bump = 0, bumpV = 0, drawn = 0;     // a knock to the camera: how far it's out, and how fast it's going
    function aim() {
        // In a wide window it's the height that runs out: room is left under the jelly's foot, which is nearer
        // the camera than its top and so lower in the picture, and for the bar.
        const fov = 0.5, aspect = W / H, at = [shot.x, shot.top * 0.4 + bump, 0];
        const need = Math.max(shot.half / (Math.tan(fov / 2) * aspect), (shot.top * 0.5 + 0.68) / Math.tan(fov / 2));
        const d = [0, 0.25, 0.968];
        cam = camera([at[0] + d[0] * need, at[1] + d[1] * need, at[2] + d[2] * need], at, fov, W, H, 0.3, 80);
    }

    // The jelly lies between x0 and x1 and stands this high: ease the camera on to it, with the jelly in the
    // middle. `extra` backs it off a little, for bits lying further out.
    function follow(x0, x1, top, dt, extra = 0) {
        shot.want.x = (x0 + x1) / 2;
        shot.want.half = Math.max(0.95, Math.min(4.2, (x1 - x0) / 2 + 0.3 + extra));
        shot.want.top = Math.max(0.6, Math.min(1.5, top));
        if (Math.abs(shot.want.x - shot.x) < 1e-4 && Math.abs(shot.want.half - shot.half) < 1e-4 && Math.abs(shot.want.top - shot.top) < 1e-4) return;
        const k = Math.min(1, dt * 2.2);
        shot.x += (shot.want.x - shot.x) * k;
        shot.half += (shot.want.half - shot.half) * k;
        shot.top += (shot.want.top - shot.top) * k;
        aim();
    }

    // Something heavy landed: the picture jumps and settles.
    function jolt(hard) { bumpV -= hard; }
    function shudder(dt) {
        if (bump === 0 && bumpV === 0) return;
        for (let n = 0; n < 4; n++) {
            bumpV += (-900 * bump - 22 * bumpV) * dt / 4;
            bump += bumpV * dt / 4;
        }
        if (Math.abs(bump) < 2e-4 && Math.abs(bumpV) < 5e-3) bump = bumpV = 0;
        aim();
    }

    const bind = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); };
    const basis = new Float32Array(9);

    function drawEyes(prog, eyes) {
        gl.bindVertexArray(ball);
        for (const e of eyes) {
            basis.set(e.basis);
            prog.set({ uBasis: basis, uAt: e.at, uSize: e.size, uGaze: e.gaze, uPupil: e.pupil, uLids: e.lids, uSkin: e.skin, uLid: 0 });
            gl.drawElements(gl.TRIANGLES, ballIndices, gl.UNSIGNED_SHORT, 0);
            if (e.loose) continue;      // out of its jelly, an eye has left its lids behind
            prog.set({ uSize: e.size * 1.07, uLid: 1 });
            gl.drawElements(gl.TRIANGLES, ballIndices, gl.UNSIGNED_SHORT, 0);
        }
    }

    // Drops of jelly: the eye's ball again, plain.
    function drawBits(prog, bits) {
        if (!bits?.length) return;
        gl.bindVertexArray(ball);
        prog.set({ uLid: 2 });
        for (const b of bits) {
            prog.set({ uBasis: b.basis, uAt: b.at, uSize: b.size, uSkin: b.skin });
            gl.drawElements(gl.TRIANGLES, ballIndices, gl.UNSIGNED_SHORT, 0);
        }
    }

    function drawProps(props) {
        if (!props?.length) return;
        P.thing.use().set({ ...common, uVP: cam.vp, uEye: cam.eye, uTex: 0 });
        for (const p of props) {
            for (const part of things[p.name] ?? []) {
                bindTex(gl, 0, part.tex);
                P.thing.set({ uModel: p.matrix, uRough: part.rough, uShine: part.shine, uGain: part.gain });
                gl.bindVertexArray(part.vao);
                gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_INT, 0);
            }
        }
    }

    const balls = new Float32Array(32);
    function drawFloor(vp, eyes, props) {
        balls.fill(0);
        let n = 0;
        for (const e of eyes) if (e.loose && n < 4) { balls.set(e.at, n * 4); balls[n * 4 + 3] = e.size; n++; }
        for (const p of props ?? []) if (p.shadow[3] > 0 && n < 8) { balls.set(p.shadow, n * 4); n++; }
        bindTex(gl, 0, albedo); bindTex(gl, 1, normalMap); bindTex(gl, 2, roughMap);
        P.floor.use().set({ ...common, uVP: vp, uEye: cam.eye, uAlbedo: 0, uNormalMap: 1, uRough: 2, uBalls: balls });
        gl.bindVertexArray(ground);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // surface: the jelly's patches. eyes: [{ at, basis, size, gaze, pupil, lids }]. trail: [[x, y, life], ...] in pixels.
    function draw({ surface, eyes, trail, time, bits = null, props = null }) {
        shudder(Math.max(0, Math.min(0.05, time - drawn)));
        drawn = time;
        const count = surface.count, rows = Math.ceil(count / ROW);
        gl.bindTexture(gl.TEXTURE_2D, patchTex);
        if (rows) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, patchW, rows, gl.RGBA, gl.FLOAT, surface.data, 0);
        const jelly = () => {
            gl.bindVertexArray(patch);
            gl.drawElementsInstanced(gl.TRIANGLES, patchIndices, gl.UNSIGNED_SHORT, 0, count);
        };
        const camRef = Math.hypot(cam.eye[0] - cam.at[0], cam.eye[1] - cam.at[1], cam.eye[2] - cam.at[2]);
        bindTex(gl, 4, patchTex);
        bindTex(gl, 5, lightMap.tex);

        // How much jelly, from the lamp and from here.
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.enable(gl.BLEND);
        gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.clearColor(0, 0, 0, 100);
        bind(lightMap);
        gl.clear(gl.COLOR_BUFFER_BIT);
        P.thick.use().set({ uPatch: 4, uVP: lightVP, uFrom: LIGHT.at, uRef: lightRef, uSoaks: common.uSoaks });
        jelly();
        bind(thick);
        gl.clear(gl.COLOR_BUFFER_BIT);
        P.thick.use().set({ uPatch: 4, uVP: cam.vp, uFrom: cam.eye, uRef: camRef });
        jelly();
        gl.blendEquation(gl.FUNC_ADD);
        gl.disable(gl.BLEND);

        // What's behind the front of the jelly: the floor, the eyes, and its own far sides.
        gl.clearColor(FOG[0], FOG[1], FOG[2], 1);
        bind(scene);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        drawFloor(cam.vp, eyes, props);
        gl.enable(gl.CULL_FACE);
        P.eye.use().set({ ...common, uVP: cam.vp, uEye: cam.eye });
        drawEyes(P.eye, eyes);
        drawBits(P.eye, bits);
        drawProps(props);
        gl.disable(gl.CULL_FACE);
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
        bindTex(gl, 1, thick.tex);
        P.inner.use().set({ ...common, uPatch: 4, uVP: cam.vp, uEye: cam.eye, uThick: 1, uRes: [scene.w, scene.h], uRef: camRef });
        jelly();
        gl.disable(gl.BLEND);
        gl.depthMask(true);

        // The picture.
        const out = main ?? flat;
        bind(out);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        drawFloor(cam.vp, eyes, props);
        gl.enable(gl.CULL_FACE);
        P.eye.use().set({ ...common, uVP: cam.vp, uEye: cam.eye });
        drawEyes(P.eye, eyes);
        drawBits(P.eye, bits);
        drawProps(props);
        bindTex(gl, 0, scene.tex);
        bindTex(gl, 1, thick.tex);
        P.jelly.use().set({ ...common, uPatch: 4, uVP: cam.vp, uEye: cam.eye, uScene: 0, uThick: 1, uRes: [W, H] });
        jelly();
        gl.disable(gl.CULL_FACE);
        gl.disable(gl.DEPTH_TEST);

        // The lit air, and the knife.
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        P.air.use().set({ ...common, uEye: cam.eye, uInv: cam.inv, uTime: time % 10 });
        fsq.draw();
        if (trail && trail.length > 1) {
            let n = 0;
            const last = trail.length - 1;
            for (let i = 0; i <= last && n < streakData.length - 8; i++) {
                const a = trail[Math.max(0, i - 1)], b = trail[Math.min(last, i + 1)], p = trail[i];
                let dx = b[0] - a[0], dy = b[1] - a[1];
                const l = Math.hypot(dx, dy) || 1;
                dx /= l; dy /= l;
                // Thickest in the middle of its length, a point at both ends.
                const along = i / last, wide = (3 + 9 * Math.sin(along * Math.PI) ** 0.7) * p[2] * (W / 1400 + 0.5);
                for (const s of [-1, 1]) {
                    streakData[n++] = (p[0] - dy * wide * s) / W * 2 - 1;
                    streakData[n++] = 1 - (p[1] + dx * wide * s) / H * 2;
                    streakData[n++] = s;
                    streakData[n++] = p[2] * (0.25 + 0.75 * along);
                }
            }
            gl.bindVertexArray(streak);
            gl.bindBuffer(gl.ARRAY_BUFFER, streakBuf);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, streakData, 0, n);
            P.trail.use();
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, n / 4);
        }
        gl.disable(gl.BLEND);

        if (main) {
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, main.fb);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.fb);
            gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        }

        // The glow round anything bright: a tight one and a wide one.
        bind(bloomA);
        bindTex(gl, 0, flat.tex);
        P.bright.use().set({ uTex: 0, uTexel: [1 / W, 1 / H] });
        fsq.draw();
        const blur = (from, via, spread) => {
            bind(via); bindTex(gl, 0, from.tex);
            P.blur.use().set({ uTex: 0, uStep: [spread / from.w, 0] });
            fsq.draw();
            bind(from); bindTex(gl, 0, via.tex);
            P.blur.set({ uStep: [0, spread / from.h] });
            fsq.draw();
        };
        blur(bloomA, bloomB, 1);
        bind(wideA);
        bindTex(gl, 0, bloomA.tex);
        P.blur.use().set({ uTex: 0, uStep: [0, 0] });
        fsq.draw();
        blur(wideA, wideB, 1);
        blur(wideA, wideB, 2);

        bind(null);
        bindTex(gl, 0, flat.tex); bindTex(gl, 1, bloomA.tex); bindTex(gl, 2, wideA.tex);
        P.final.use().set({ uTex: 0, uBloom: 1, uBloom2: 2, uTime: time });
        fsq.draw();
    }

    await built(gl);
    return { resize, draw, follow, jolt, get cam() { return cam; } };
}
