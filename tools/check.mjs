// Stops the monthly update when the library or the page would break.
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { Script } from 'node:vm';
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
// the 3D range and its engine must be there in full
for (const [f, min, word] of [['range.js', 30000, 'WebGLRenderer'], ['three.min.js', 500000, 'WebGLRenderer'], ['app.js', 60000, 'function ready('], ['app.css', 25000, '.hero']]) { const t = await get('public/' + f); if (t.length < min || !t.includes(word)) bad(`public/${f} is broken or cut off`); }
new Script(await get('public/app.js')); // throws when it cannot be read
// every page loads the script and style that are there, and nothing runs from inside a page
const ver = async f => `/${f}?v=${createHash('sha256').update(await get('public/' + f)).digest('hex').slice(0, 10)}"`, js = await ver('app.js'), css = await ver('app.css');
const pages = ['index', 'library', 'builder', 'random', 'guide', '404', ...(await readdir(path.join(R, 'public/player'))).map(f => 'player/' + f.slice(0, -5))];
if (pages.length < 40) bad('player pages are missing');
for (const f of pages) { const h = await get(`public/${f}.html`); if (!h.includes(js) || !h.includes(css)) bad(f + ' points at an old script or style'); if (/<script>/.test(h)) bad(f + ' has a script inside it'); }
console.log(rows.length, 'codes, all fine');
