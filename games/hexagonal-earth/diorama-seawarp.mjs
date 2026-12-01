// The sea made alive by a fractal warp of the map's own picture (18 November 2026). The author, putting the row-and-column
// ripple out: "I think the wave warp is what's causing the slow down. The effect isn't even that nice. Another project
// used this trick which might be useful for you", with the write-up kept at diagnostics/diorama/notes/
// fractal-warp-background.md (from Triangle's src/bg-noise.js). This is that technique, fitted to a map of hard pixels:
//
//   - One small WebGL2 canvas over the map and under the wave dots and boats, ONE CANVAS PIXEL TO ONE PICTURE PIXEL, set
//     exactly on the tiles' own pixel grid and shown enlarged with hard pixels. So the shader runs once for each picture
//     pixel (a few hundred thousand, not millions of device pixels) and what it shows is pixel art by construction.
//   - Two textures the viewer hands over when the map comes to rest: the picture (the tiles in sight, 1:1) and the land
//     (alpha 1 where a pixel is not open water: from the tiles' height layer or their colours). Only water is redrawn:
//     a land pixel is left clear, so the map shows through untouched.
//   - Each water pixel shows the picture's colour from a displaced place: a double domain warp of 3D gradient noise
//     (time is the third coordinate), octaves pinned to the map with golden-angle turns, their offsets worked out in
//     doubles here and wrapped mod 256 (the note's "precision trick"), each octave moving pixels by a share of its own
//     wavelength. The displacement fades to nothing toward land (the land texture's coarse mip levels say how near it
//     is), and a pixel is never fetched from land. Nothing else: the note's faint multiplied light and its smooth (B-spline) sampling are
//     left out on the author's word, "It should be pixelated yes, and no change to color just moving pixels around":
//     every pixel shown is some pixel of the picture, whole, only taken from another place.
//   - Where the note lets in only octaves finer than a fixed size of the painting (to add detail past its resolution),
//     here the octaves in play are those between about 3 to 8 picture pixels and 2*S screen pixels, at every zoom: the
//     pattern is the same family of lattices at all scales, and zooming slides octaves in at one end and out at the
//     other. That is what makes the sea move at every zoom and not only past the finest tiles.
//   - Clouds' shadows are laid here too (ovals from the waves layer), looked up at the displaced place on water, so they
//     bend with it; on land they are a flat darkening.
//   - It runs about fifteen times a second, is hidden while the map moves (the viewer says when), and if the context is
//     lost or WebGL2 is missing it reports dead and the viewer carries on without it.
//
// start({after}) -> {ok, canvas, set(o), hide(), frame(now, ovals), box()}; set: {pic, mask (canvases, same size),
// left, top, z (CSS pixels: where the canvas's corner goes, and the size of a picture pixel), camX, camY (the canvas's
// middle in scale-2 picture pixels, doubles), toS2 (scale-2 pixels a picture pixel)}. Knobs: warp, S, speed, drift (the note's defaults but warp, which is a little stronger: the author found the old ripple
// "very subtle").
const VS = `#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D uPic,uMask;uniform vec2 uSize;uniform float uTime,uWarp,uDetail,uRidge,uS,uZ;uniform int uN,uNov,uSmooth,uMode;uniform float uClock,uRow0;
uniform float uLam[8],uIdx[8];uniform vec2 uRot[8],uOff[8];uniform vec4 uOv[12];out vec4 o;
uvec3 pcg3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 grad(ivec3 c){uvec3 h=pcg3(uvec3(uint(c.x)&255u,uint(c.y)&255u,uint(c.z)));return normalize(vec3(h&1023u)/511.5-1.+1e-4);}
float gnoise(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);ivec3 c=ivec3(i);
 return 1.6*mix(mix(mix(dot(grad(c),f),dot(grad(c+ivec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(grad(c+ivec3(0,1,0)),f-vec3(0,1,0)),dot(grad(c+ivec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
  mix(mix(dot(grad(c+ivec3(0,0,1)),f-vec3(0,0,1)),dot(grad(c+ivec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(grad(c+ivec3(0,1,1)),f-vec3(0,1,1)),dot(grad(c+ivec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
float env(float lam){return smoothstep(3.,8.,lam)*(1.-smoothstep(uS,2.*uS,lam*uZ));}
vec3 at(int i,vec2 d,float ch){return vec3(mat2(uRot[i].x,uRot[i].y,-uRot[i].y,uRot[i].x)*d/uLam[i]+uOff[i]+ch*vec2(17.3,53.9),uTime*(1.+.12*uIdx[i])+uIdx[i]*13.7+ch*31.);}
vec2 fbmVec(vec2 d,float ch){vec2 s=vec2(0);for(int i=0;i<uN;i++){vec3 p=at(i,d,ch);s+=env(uLam[i])*uLam[i]*vec2(gnoise(p),gnoise(p+vec3(71.3,11.9,23.1)));}return s;}
float shade(vec2 p){float a=0.;vec2 q=vec2(p.x,uSize.y-p.y);for(int i=0;i<uNov;i++){vec2 e=(q-uOv[i].xy)/uOv[i].zw;if(dot(e,e)<1.)a=1.;}return a;}
void main(){vec2 fc=gl_FragCoord.xy;ivec2 lim=ivec2(uSize)-1;
 if(texelFetch(uMask,ivec2(fc),0).a>.5){float a=.2*shade(fc);o=vec4(vec3(22.,30.,74.)/255.*a,a);return;}
 vec2 d=vec2(fc.x-uSize.x*.5,uSize.y*.5-fc.y);float amt=1.-smoothstep(.02,.4,textureLod(uMask,fc/uSize,3.).a);
 vec2 sp=fc;
 // (mode 1, a trial: the painted map's first distortion, 16 Nov 2026. Nothing of the picture moves; only the place a shadow is looked up at slides a pixel or two along the row, each row in its own time, eight times a second, so the edge of a shadow lying on the water ripples.)
 if(uMode==1){float row=uRow0+uSize.y-fc.y;vec2 e=fc+vec2(floor(sin(floor(uClock*8.)/8.*2.3+floor(row)*.8)*1.6+.5),0.);vec4 c0=texelFetch(uPic,ivec2(fc),0);if(c0.a<.5){o=vec4(0);return;}bool wet=texelFetch(uMask,clamp(ivec2(e),ivec2(0),lim),0).a<.5;vec3 k=c0.rgb;k=mix(k,k*.8+vec3(22.,30.,74.)/255.*.2,shade(wet?e:fc));o=vec4(k,1.);return;}
 if(uWarp>0.){vec2 q=fbmVec(d,2.),disp=uWarp*amt*fbmVec(d+1.5*q,3.);sp=fc+vec2(disp.x,-disp.y);}
 if(texelFetch(uMask,clamp(ivec2(sp),ivec2(0),lim),0).a>.5)sp=fc;
 vec4 c=texelFetch(uPic,clamp(ivec2(sp),ivec2(0),lim),0);if(c.a<.5){o=vec4(0);return;}
 vec3 col=c.rgb; // (no light or shade is added: the author, 18 Nov 2026, "It should be pixelated yes, and no change to color just moving pixels around")

 col=mix(col,col*.8+vec3(22.,30.,74.)/255.*.2,shade(sp));o=vec4(col,1.);}`;
export function start(env) {
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'tilt-band';   // (the page fades that class while the map moves)
  cv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;image-rendering:pixelated;transform-origin:0 0;visibility:hidden';
  const dead = {ok: false, canvas: cv, set() {}, hide() {}, frame() {}, box: () => null};
  const gl = cv.getContext('webgl2', {antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true});
  if (!gl) return dead;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  let pr; try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)); } catch (e) { console.warn('the sea warp did not start', e); return dead; }
  gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), tex = unit => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  tex(0); tex(1); gl.uniform1i(U('uPic'), 0); gl.uniform1i(U('uMask'), 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const api = {ok: true, canvas: cv, mode: /[?&]seawarp=edges/.test(location.search) ? 1 : 0, warp: .22, detail: .04, ridge: .53, S: 40, speed: .09, driftRate: .095};
  let st = null, time = 0, drift = 0, last = 0, lastDraw = 0, shown = false;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); api.ok = false; st = null; cv.style.visibility = 'hidden'; if (env.lost) env.lost(); });
  env.after.after(cv);
  api.set = o => { if (!api.ok) return; st = o; const w = o.pic.width, h = o.pic.height; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.style.transform = `translate(${o.left}px,${o.top}px) scale(${o.z})`; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.pic); const f = o.smooth ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.mask); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    lastDraw = 0; };
  api.hide = () => { st = null; if (shown) { cv.style.visibility = 'hidden'; shown = false; } };
  api.box = () => st && shown ? {c: cv, left: st.left, top: st.top, w: cv.width * st.z, h: cv.height * st.z} : null;
  // One frame, if one is due (about fifteen a second). ovals: the clouds' shadows as [x, y, rx, ry, ...] in CSS pixels.
  api.frame = (now, ovals) => { if (!api.ok || !st) return; const dt = Math.min(.1, (now - (last || now)) / 1000); last = now; time += dt * api.speed; drift = (drift + dt * api.driftRate) % 256; if (now - lastDraw < 62) return; lastDraw = now;
    const w = cv.width, h = cv.height, lam = [], idx = [], rot = [], off = [], mod = v => ((v % 256) + 256) % 256;
    // the octaves in play: wavelength 8192 * 2^-j in scale-2 picture pixels; from about 2*S screen pixels down to 3 picture pixels (finer ones only speckle the edges of hard pixels)
    for (let j = 0; j < 30 && lam.length < 8; j++) { const l2 = 8192 * 2 ** -j, lp = l2 / st.toS2; if (lp * st.z > 2 * api.S) continue; if (lp < 3) break; const a = j * 2.39996, c = Math.cos(a), s = Math.sin(a);
      lam.push(lp); idx.push(j); rot.push(c, s); off.push(mod((c * st.camX - s * st.camY) / l2 + drift), mod((s * st.camX + c * st.camY) / l2 + drift * .37)); }
    const ov = []; if (ovals) for (let i = 0; i + 3 < ovals.length && ov.length < 48; i += 4) if (ovals[i + 2] > 0) ov.push((ovals[i] - st.left) / st.z, (ovals[i + 1] - st.top) / st.z, ovals[i + 2] / st.z, ovals[i + 3] / st.z);
    if ((api.warp <= 0 || api.mode === 1) && !ov.length) { if (shown) { cv.style.visibility = 'hidden'; shown = false; } return; }   // (the warp switched off and no cloud about: nothing to show)
    gl.viewport(0, 0, w, h); gl.uniform2f(U('uSize'), w, h); gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uWarp'), api.warp); gl.uniform1f(U('uDetail'), api.detail); gl.uniform1f(U('uRidge'), api.ridge); gl.uniform1f(U('uS'), api.S); gl.uniform1f(U('uZ'), st.z);
    gl.uniform1i(U('uMode'), api.mode); gl.uniform1f(U('uClock'), now / 1000 % 4096); gl.uniform1f(U('uRow0'), st.camY / st.toS2 - h / 2); gl.uniform1i(U('uN'), lam.length); gl.uniform1i(U('uSmooth'), st.smooth ? 1 : 0); gl.uniform1i(U('uNov'), ov.length / 4); if (lam.length) { gl.uniform1fv(U('uLam'), lam); gl.uniform1fv(U('uIdx'), idx); gl.uniform2fv(U('uRot'), rot); gl.uniform2fv(U('uOff'), off); } if (ov.length) gl.uniform4fv(U('uOv'), ov);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (!shown) { cv.style.visibility = ''; shown = true; } };
  return api;
}
