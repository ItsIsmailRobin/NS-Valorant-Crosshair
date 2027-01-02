// Stops the monthly update when the library or the page would break.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parse } from './crosshair.mjs';
const R = path.resolve(import.meta.dirname, '..'), get = f => readFile(path.join(R, f), 'utf8'), bad = m => { console.error('STOP:', m); process.exit(1); };
const rows = JSON.parse(await get('public/crosshairs.json'));
if (rows.length < 5000) bad('the library lost codes');
for (const r of rows) {
  if (typeof r.c !== 'string' || !/^0;[\w.;]+$/.test(r.c) || r.c.length > 400) bad('not a code: ' + r.c);
  if (!Array.isArray(r.n) || r.n.some(n => typeof n !== 'string' || /[<>]/.test(n)) || !'psfcn'.includes(r.t)) bad('bad entry: ' + JSON.stringify(r));
}
// VALORANT writes a custom colour as c;8;u;HEX with b;1 after the outline and dot switches
const loose = rows.filter(r => { const p = r.c.split(/;P;|;A;|;S;/)[1] || ''; return /(^|;)c;8(;|$)/.test(p) && !/^c;8(;u;[0-9A-F]{8})?(;[htod];[\d.]+)*;b;1(;|$)/.test(p); }).length; if (loose) bad(loose + ' custom colours are not written the way the game does');
const odd = rows.filter(r => !parse(r.c)).length; if (odd) bad(odd + ' codes cannot be read');
// the browser only runs the page's script when its fingerprint is the one in vercel.json
const csp = await get('vercel.json');
// the 3D range and its engine must be there in full
for (const [f, min, word] of [['range.js', 30000, 'WebGLRenderer'], ['three.min.js', 500000, 'WebGLRenderer']]) { const t = await get('public/' + f); if (t.length < min || !t.includes(word)) bad(`public/${f} is broken or cut off`); }
for (const f of ['index', 'library', 'builder', 'random', 'guide', '404']) {
  const html = await get(`public/${f}.html`);
  for (const [, s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) if (!csp.includes(createHash('sha256').update(s).digest('base64'))) bad('the page script changed in ' + f);
}
console.log(rows.length, 'codes, all fine');
