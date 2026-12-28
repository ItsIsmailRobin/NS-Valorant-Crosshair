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
const odd = rows.filter(r => !parse(r.c)).length; if (odd) bad(odd + ' codes cannot be read');
// the browser only runs the page's script when its fingerprint is the one in vercel.json
const html = await get('public/index.html'), csp = await get('vercel.json');
for (const [, s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) if (!csp.includes(createHash('sha256').update(s).digest('base64'))) bad('the page script changed');
console.log(rows.length, 'codes, all fine');
