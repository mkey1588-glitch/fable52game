// Additions to the shaders of the built-in materials. Several parts of the viewer add to the
// same material (the stone grain, the ground detail, the water's ripples, the cover of the
// sky): each registers its change here under a key, and they are applied in the order they
// were added. (A material has a single onBeforeCompile hook; setting it directly from two
// places silently drops one of the two.)
const patches = new WeakMap();

/**
 * Adds a change to a material's shader. `fn(shader)` edits shader.vertexShader and
 * shader.fragmentShader and adds uniforms; `key` names the change (materials with the same
 * set of keys share a compiled program). Returns false if the material already has it.
 */
export function addShaderPatch(material, key, fn) {
  let list = patches.get(material);
  if (!list) {
    list = [];
    patches.set(material, list);
    material.onBeforeCompile = (shader, renderer) => { for (const patch of list) patch.fn(shader, renderer); };
    material.customProgramCacheKey = () => list.map((patch) => patch.key).join('+');
  }
  if (list.some((patch) => patch.key === key)) return false;
  list.push({ key, fn });
  material.needsUpdate = true;
  return true;
}
