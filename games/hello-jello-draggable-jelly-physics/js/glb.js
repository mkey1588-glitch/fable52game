// A small GLB loader: just what generated models use. Every mesh in the file, each part with its positions,
// normals, texture coordinates, indices and colour texture, with each node's transform applied, so a part comes
// back in the file's own space.
//
// GLB is a header, a JSON chunk describing the file, and a binary chunk holding the data the JSON points into.
const FLOATS = 5126, SHORTS = 5123, INTS = 5125, BYTES = 5121;
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

export async function loadGlb(url) {
    const data = await (await fetch(url)).arrayBuffer();
    const head = new DataView(data);
    if (head.getUint32(0, true) !== 0x46546c67) throw new Error(`${url} isn't a GLB`);
    let at = 12, json = null, bin = null;
    while (at < data.byteLength) {
        const length = head.getUint32(at, true), type = head.getUint32(at + 4, true);
        if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(data, at + 8, length)));
        else if (type === 0x004e4942) bin = data.slice(at + 8, at + 8 + length);
        at += 8 + length;
    }

    const read = index => {
        const a = json.accessors[index], view = json.bufferViews[a.bufferView], n = a.count * SIZE[a.type];
        const kind = { [FLOATS]: Float32Array, [SHORTS]: Uint16Array, [INTS]: Uint32Array, [BYTES]: Uint8Array }[a.componentType];
        const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0), stride = view.byteStride;
        const width = SIZE[a.type], bytes = kind.BYTES_PER_ELEMENT;
        if (!stride || stride === width * bytes) return new kind(bin.slice(start, start + n * bytes));
        // Interleaved: pick each element out.
        const out = new kind(n), src = new DataView(bin);
        for (let i = 0; i < a.count; i++) {
            for (let k = 0; k < width; k++) {
                const o = start + i * stride + k * bytes;
                out[i * width + k] = kind === Float32Array ? src.getFloat32(o, true) : kind === Uint32Array ? src.getUint32(o, true) : kind === Uint16Array ? src.getUint16(o, true) : src.getUint8(o);
            }
        }
        return out;
    };

    const images = await Promise.all((json.images ?? []).map(async img => {
        const view = json.bufferViews[img.bufferView];
        const blob = new Blob([bin.slice(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)], { type: img.mimeType });
        return createImageBitmap(blob);
    }));
    const colourOf = material => {
        const t = json.materials?.[material]?.pbrMetallicRoughness?.baseColorTexture;
        return t ? images[json.textures[t.index].source] : null;
    };

    // Every node holding a mesh, with its transform and its parents'.
    const parts = [];
    const visit = (index, parent) => {
        const node = json.nodes[index], m = mul4(parent, local(node));
        if (node.mesh !== undefined) {
            for (const prim of json.meshes[node.mesh].primitives) {
                const position = transform(read(prim.attributes.POSITION), m, 1);
                const normal = prim.attributes.NORMAL !== undefined ? transform(read(prim.attributes.NORMAL), m, 0) : null;
                const uv = prim.attributes.TEXCOORD_0 !== undefined ? read(prim.attributes.TEXCOORD_0) : new Float32Array(position.length / 3 * 2);
                const index = prim.indices !== undefined ? read(prim.indices) : Uint32Array.from({ length: position.length / 3 }, (_, i) => i);
                parts.push({ position, normal: normal ?? normals(position, index), uv, index: Uint32Array.from(index), colour: colourOf(prim.material) });
            }
        }
        for (const child of node.children ?? []) visit(child, m);
    };
    const scene = json.scenes?.[json.scene ?? 0];
    for (const root of scene?.nodes ?? json.nodes.map((_, i) => i)) visit(root, IDENTITY);
    return parts;
}

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

// A node's own transform, column-major: its matrix, or translation, rotation and scale.
function local(node) {
    if (node.matrix) return node.matrix;
    const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = node.scale ?? [1, 1, 1], [tx, ty, tz] = node.translation ?? [0, 0, 0];
    return [
        (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
        2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
        2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
        tx, ty, tz, 1
    ];
}

function mul4(a, b) {
    const out = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return out;
}

// Points (w = 1) or directions (w = 0) through a matrix. Directions come back unit length.
function transform(v, m, w) {
    const out = new Float32Array(v.length);
    for (let i = 0; i < v.length; i += 3) {
        const x = v[i], y = v[i + 1], z = v[i + 2];
        let a = m[0] * x + m[4] * y + m[8] * z + m[12] * w, b = m[1] * x + m[5] * y + m[9] * z + m[13] * w, c = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
        if (!w) {
            const l = Math.hypot(a, b, c) || 1;
            a /= l; b /= l; c /= l;
        }
        out[i] = a; out[i + 1] = b; out[i + 2] = c;
    }
    return out;
}

// Smooth normals from the faces, for a file without them.
function normals(p, index) {
    const n = new Float32Array(p.length);
    for (let i = 0; i < index.length; i += 3) {
        const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
        const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        for (const k of [a, b, c]) { n[k] += nx; n[k + 1] += ny; n[k + 2] += nz; }
    }
    for (let i = 0; i < n.length; i += 3) {
        const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
        n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
    }
    return n;
}
