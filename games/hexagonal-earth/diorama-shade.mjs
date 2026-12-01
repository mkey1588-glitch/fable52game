// Moving shadows bent over the ground (the author, 18 Nov 2026: shadows "should be distorted by the height layer of objects underneath. It's what sells them as 3d";
// "the shadow will be sort of projected using the height layer through the tops of trees and the mountains and the buildings"). The waves layer gives every moving
// shadow as a silhouette where it would fall on flat ground. A pixel that shows something h high is in that shadow if the silhouette covers the place its own shadow
// point would fall on the flat: the pixel moved by h times (the shadow's shift per unit of height + how far a unit of height lifts a thing on the picture). So a
// shadow climbs a hillside, steps up onto a roof and leaves the far side of a tree clear. One WebGL pass over two pictures of the window, both in device pixels:
//   sil   the silhouettes (alpha);   data  the shown tiles' data pictures (red = height, green = the lights' shadow bits), laid as the tiles are.
// Out: the shadow colour, opaque where a pixel is newly in shadow (inside a silhouette, bent, and not already in the light's own cast shadow), clear elsewhere.
// makeShade() returns null without WebGL; the viewer then lays the silhouettes unbent.
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `precision mediump float;
varying vec2 v; uniform sampler2D uSil,uData; uniform vec2 uSize,uE; uniform float uHk,uBit,uDbg,uF,uTwice; uniform vec3 uTint;
float hAt(vec2 p){vec4 t=texture2D(uData,p);return t.a<.5?1e3:t.r*255./uHk;}
void main(){vec4 d=texture2D(uData,v); float g=floor(d.g*255.+.5), in128=step(128.,g), in64=step(64.,g-128.*in128), already=d.a<.5?0.:(uBit>100.?in128:in64);
  // The height that bends a shadow is the height above the land round about, not above the sea (18 Nov 2026): the things that fly are taken to keep their height over the country under them.
  // With heights above the sea, inland ground stood near the clouds' own height and their shadows slid up under them and were gone. The land round about is the lowest of sixteen
  // places on two rings (6 and 22 picture pixels of scale 3 out), so a tree stands over its field, a roof over its street and a peak over its valley; all of that height counts
  // (the author: "I like true physics shadows"; of peaks left sunlit and shadows broken over tall trees: "These all sound like intended issues").
  float h=d.a<.5?0.:d.r*255./uHk,b=0.,n=0.;for(int i=0;i<8;i++){float a=float(i)*.7853982;vec2 dir=vec2(cos(a),sin(a))/uSize;float x=hAt(v+dir*5.*uF),y=hAt(v+dir*11.*uF);if(x<999.){b+=min(x,h);n+=1.;}if(y<999.){b+=min(y,h);n+=1.;}}
  /* (second try the same day: the lowest of two wide rings still took a whole hillside for height and carried the shadow up to the cloud. Now the land round about is the mean of sixteen places 5 and 11 pixels out, none counted higher than the pixel itself: what stands out is a tree, a roof, a crag; a slope does not) */ h=n>0.?max(0.,h-b/n):0.;h=h<.6?0.:h;h*=uDbg; vec2 q=v+vec2(h*uE.x,-h*uE.y)/uSize; float s=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:step(.5,texture2D(uSil,q).a);
  float on=s*(1.-(1.-uTwice)*already); gl_FragColor=vec4(uTint*on,on);}`;
export function makeShade() {
  const c = document.createElement('canvas'); let gl = null; try { gl = c.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false}); } catch {}
  if (!gl) return null; const S = {canvas: c, ok: false}; let U = null, T = null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o) || 'shader'); return o; };
  const setup = () => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link'); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ['uSil', 'uData', 'uSize', 'uE', 'uHk', 'uBit', 'uTint', 'uDbg', 'uF', 'uTwice']) U[n] = gl.getUniformLocation(pr, n);
    T = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; });
    gl.uniform1i(U.uSil, 0); gl.uniform1i(U.uData, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.disable(gl.BLEND); S.ok = true; };
  try { setup(); } catch { return null; }
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); S.ok = false; S.dver = undefined; }); c.addEventListener('webglcontextrestored', () => { try { setup(); } catch {} });
  // o: {sil, data (canvases of one size, device pixels), ex, ey (device pixels a height unit moves the lookup: right, down), hk (data steps to a height unit: 4 by day, 8 under a light), bit (64 day, 128 sunset), tint [r,g,b] 0..1}
  S.render = o => { if (!S.ok) return null; const w = o.sil.width, h = o.sil.height; if (!w || !h || o.data.width !== w || o.data.height !== h) return null; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[0]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.sil);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[1]); if (o.dver === undefined || o.dver !== S.dver || S.dw !== w || S.dh !== h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.data); S.dver = o.dver; S.dw = w; S.dh = h; } /* (the heights change only when the map moves: sent again only then) */
    gl.uniform2f(U.uSize, w, h); gl.uniform2f(U.uE, o.ex, o.ey); gl.uniform1f(U.uHk, o.hk); gl.uniform1f(U.uBit, o.bit); gl.uniform1f(U.uF, o.f || 1); gl.uniform1f(U.uTwice, o.twice || 0); gl.uniform1f(U.uDbg, typeof window !== 'undefined' && window.__bend !== undefined ? window.__bend : 1); gl.uniform3fv(U.uTint, o.tint); gl.drawArrays(gl.TRIANGLES, 0, 3); return c; };
  return S;
}
// What a unit of height does on the picture at scale 3 (Splatty's shadow sheets, meta.suns and meta.liftPerHeight at size 1): the shadow's shift on the ground, and the lift.
export const SUNS = {day: {per: [-1.922, .591]}, sunset: {per: [4.141, 2.593]}}, LIFT3 = 1.96;
