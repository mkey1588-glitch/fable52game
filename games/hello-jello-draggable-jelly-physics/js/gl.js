// Small WebGL2 helpers: programs with cached uniforms, textures, render targets and a unit quad.

// Programs build in the background. Asking whether one worked blocks until it's finished, which on Windows
// can take seconds, so nothing asks until built() says they're all done.
const programs = [];
const parallel = gl => gl.getExtension('KHR_parallel_shader_compile');

export function compile(gl, vs, fs) {
    parallel(gl);
    const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return [s, src];
    };
    const prog = gl.createProgram();
    const shaders = [shader(gl.VERTEX_SHADER, vs), shader(gl.FRAGMENT_SHADER, fs)];
    for (const [s] of shaders) gl.attachShader(prog, s);
    gl.linkProgram(prog);

    const cache = {};
    const loc = name => (name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(prog, name)));

    // p.set({ uTime: 1.2, uRect: [0, 0, 1, 1] }) picks the call from the uniform's declared type.
    let types = null;

    function check() {
        if (types) return;
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            for (const [s, src] of shaders) {
                if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) continue;
                const lines = src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n');
                throw new Error(`${gl.getShaderInfoLog(s)}\n${lines}`);
            }
            throw new Error(gl.getProgramInfoLog(prog));
        }
        types = {};
        for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) {
            const info = gl.getActiveUniform(prog, i);
            types[info.name.replace(/\[0\]$/, '')] = info.type;
        }
    }

    const p = {
        prog,
        check,
        use() { check(); gl.useProgram(prog); return this; },
        set(values) {
            check();
            for (const name in values) {
                const l = loc(name);
                if (l === null) continue;
                const v = values[name];
                switch (types[name]) {
                    case gl.FLOAT: Array.isArray(v) || v instanceof Float32Array ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); break;
                    case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break;
                    case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break;
                    case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break;
                    case gl.FLOAT_MAT3: gl.uniformMatrix3fv(l, false, v); break;
                    case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v); break;
                    case gl.INT: case gl.BOOL: case gl.SAMPLER_2D: gl.uniform1i(l, v); break;
                }
            }
            return this;
        }
    };
    programs.push(p);
    return p;
}

// The next frame, or a quarter of a second if there isn't one: a page that isn't on show gets no frames, and
// would otherwise never finish loading.
export const nextFrame = () => new Promise(done => {
    const late = setTimeout(done, 250);
    requestAnimationFrame(() => { clearTimeout(late); done(); });
});

// Resolves once every program is built, checking once a frame so the page keeps moving meanwhile.
// Without the extension it just waits for them.
export async function built(gl) {
    const ext = parallel(gl);
    if (ext) {
        while (!programs.every(p => gl.getProgramParameter(p.prog, ext.COMPLETION_STATUS_KHR))) await nextFrame();
    }
    programs.forEach(p => p.check());
}

export function texture(gl, { filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE } = {}) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    return tex;
}

// Images and canvases go in premultiplied, so cutouts blend cleanly over everything else.
export function upload(gl, tex, source) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
}

export function target(gl, w, h, { depth = false, filter = gl.LINEAR } = {}) {
    const tex = texture(gl, { filter });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (depth) {
        const rb = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb, tex, w, h };
}

export function bindTarget(gl, t) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null);
    gl.viewport(0, 0, t ? t.w : gl.drawingBufferWidth, t ? t.h : gl.drawingBufferHeight);
}

// A unit quad (0..1) on attribute 0, shared by every 2D pass.
export function quad(gl) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    return { draw() { gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
}

export function bindTex(gl, unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
}
