// The colour-cycled rivers as a layer over the map (18 Nov 2026). A TEST, switched on with ?cycle in the address and fed from
// assets/diorama-italy/splat-cycle-test (the water session's index tiles for Italy, turn t0, scales 2 and 3, made from the tiles
// as they are). The author, of the drawn rivers: "I like that" and "I think we can render all italian tiles with this style as a test".
// The rule itself is the water session's (diorama-cycle.mjs: CYCLE_GLSL); this module only runs it: one WebGL2 pass over two
// pictures of the window in device pixels, the map as drawn (`pic`) and the index bytes laid as the tiles are (`code`, one byte
// in red, sampled hard), and it returns a canvas that is clear except where a pixel cycles. No WebGL2: makeCycle returns null.
import {CYCLE_GLSL} from './diorama-cycle.mjs';
const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const FS = `#version 300 es
precision mediump float;precision highp int;
in vec2 v;out vec4 o;uniform sampler2D uPic,uCode;uniform vec2 uSize;uniform float uPx;
${CYCLE_GLSL}
void main(){vec4 c=texture(uCode,v);if(c.a<.5){o=vec4(0.);return;}float code=floor(c.r*255.+.5);if(cycleKind(code)==0){o=vec4(0.);return;}
  vec4 p=texture(uPic,v);if(p.a<.5){o=vec4(0.);return;}vec3 left=texture(uPic,v-vec2(uPx/uSize.x,0.)).rgb;o=vec4(cycle(p.rgb,left,code),1.);}`;
export function makeCycle() {
  const c = document.createElement('canvas'); let gl = null; try { gl = c.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false}); } catch {}
  if (!gl) return null; const L = {canvas: c, ok: false, ver: -1}; let U = null, T = null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o) || 'shader'); return o; };
  const setup = () => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link'); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ['uPic', 'uCode', 'uSize', 'uPx', 'uCyT', 'uCyAmt', 'uCyTone']) U[n] = gl.getUniformLocation(pr, n);
    T = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; });
    gl.uniform1i(U.uPic, 0); gl.uniform1i(U.uCode, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.disable(gl.BLEND); L.ok = true; L.ver = -1; };
  try { setup(); } catch (e) { console.warn('the cycle layer did not start', e); return null; }
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); L.ok = false; }); c.addEventListener('webglcontextrestored', () => { try { setup(); } catch {} });
  // o: {pic, code (canvases of one size, device pixels), ver (changes when either picture does: they are sent again only then), px (device pixels to a picture pixel), time (seconds), tone [r,g,b]}
  L.render = o => { if (!L.ok) return null; const w = o.pic.width, h = o.pic.height; if (!w || !h || o.code.width !== w || o.code.height !== h) return null; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; L.ver = -1; } gl.viewport(0, 0, w, h);
    if (o.ver !== L.ver) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[0]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.pic); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[1]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.code); L.ver = o.ver; }
    gl.uniform2f(U.uSize, w, h); gl.uniform1f(U.uPx, o.px || 1); gl.uniform1f(U.uCyT, (o.time || 0) % 48); gl.uniform1f(U.uCyAmt, 1); gl.uniform3fv(U.uCyTone, o.tone || [1, 1, 1]); gl.drawArrays(gl.TRIANGLES, 0, 3); return c; };
  return L;
}
