#!/usr/bin/env node
// Assemble src/*.js (sorted by name) into one offline pelican.html.
//   node tools/build.mjs [--out pelican.html] [--only 00,10,90]
// Each source file becomes its own inline script block, so a file that fails to parse cannot take the
// others down with it; a file with a syntax error is reported and left out of the build.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const outArg = opt('out', '');
const outs = outArg ? [path.resolve(ROOT, outArg)] : [path.resolve(ROOT, 'pelican.html'), path.resolve(ROOT, 'index.html')];
const only = opt('only', '');

let files = fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.js')).sort();
if (only) { const keep = only.split(','); files = files.filter(f => keep.some(k => f.startsWith(k))); }

let blocks = '', bad = [];
for (const f of files) {
  const fp = path.join(ROOT, 'src', f), s = fs.readFileSync(fp, 'utf8');
  if (/<\/script/i.test(s)) { console.error('LEFT OUT ' + f + ': contains closing script tag text'); bad.push(f); continue; }
  const chk = spawnSync(process.execPath, ['--check', fp], { encoding: 'utf8' });
  if (chk.status !== 0) { console.error('LEFT OUT ' + f + ' (syntax error):\n' + chk.stderr.split('\n').slice(0, 6).join('\n')); bad.push(f); continue; }
  blocks += '<script>\n/* ===== ' + f + ' ===== */\n' + s + '\n</' + 'script>\n';
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Last Good Pelican</title>
<style>
html,body{margin:0;height:100%;background:#0d0c10;overflow:hidden}
canvas#film{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:block;cursor:pointer}
</style>
</head>
<body>
<canvas id="film" width="1920" height="1080"></canvas>
${blocks}</body>
</html>
`;
for (const out of outs) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('built ' + path.relative(ROOT, out) + '  ' + (html.length / 1024).toFixed(1) + ' KB  ' + (files.length - bad.length) + '/' + files.length + ' files' + (bad.length ? '  LEFT OUT: ' + bad.join(' ') : ''));
}
process.exit(bad.length ? 3 : 0);
