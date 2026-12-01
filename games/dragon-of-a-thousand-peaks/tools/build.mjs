// Build: inline three.js + every src/NN_name.js into one HTML file.
//   node tools/build.mjs [--out dist/thousand-peaks.html] [--only sky,rock,dragon] [--skip audio]
// Each module becomes its own <script> wrapped in an IIFE, so a syntax error in one
// module cannot take the others down. Module name = file name without NN_ prefix.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const _pi = process.argv.indexOf('--proj');
const root = _pi >= 0 ? path.join(base, process.argv[_pi + 1]) : base;   // --proj dir -> work inside ./dir (a second film in the same checkout)
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(root, opt('out', 'dist/thousand-peaks.html'));
const only = opt('only', '') ? opt('only', '').split(',') : null;
const skip = opt('skip', '') ? opt('skip', '').split(',') : [];

const srcDir = path.join(root, 'src');
const files = fs.readdirSync(srcDir).filter(f => /^\d\d_.+\.js$/.test(f)).sort();
let shell = fs.readFileSync(path.join(srcDir, 'shell.html'), 'utf8');
const three = fs.readFileSync(path.join(base, 'vendor/three.iife.min.js'), 'utf8');
const esc = s => s.replace(/<\/script/gi, '<\\/script');

let mods = '';
let total = 0;
for (const f of files) {
  const name = f.replace(/^\d\d_/, '').replace(/\.js$/, '');
  const always = name === 'core' || name === 'film' || name === 'post' || name === 'main';
  if (!always && only && !only.includes(name)) continue;
  if (skip.includes(name)) continue;
  const code = fs.readFileSync(path.join(srcDir, f), 'utf8');
  total += code.length;
  mods += `<script>(function(K,THREE){'use strict';\n${esc(code)}\n})(window.K=window.K||{},window.THREE);\n//# sourceURL=src/${f}\n</script>\n`;
}
shell = shell.replace('<!--THREE-->', () => `<script>/* three.js r180 — MIT, see vendor/THREE-LICENSE */\n${esc(three)}\nwindow.THREE=THREE;</script>`);
shell = shell.replace('<!--MODULES-->', () => mods);
fs.mkdirSync(path.dirname(out), { recursive: true });
const tmp = out + '.tmp' + process.pid;
fs.writeFileSync(tmp, shell);
fs.renameSync(tmp, out);
console.log(`built ${path.relative(root, out)}  (${(shell.length / 1024) | 0} KB, source ${(total / 1024) | 0} KB, ${files.length} files)`);
