// Gives every player with three or more listed codes an address of their own, /player/name, that search engines can read.
// It is the library page with that player's codes already written in it. Also writes the sitemap. Run after the library changes.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse, full, hex, parts } from './crosshair.mjs';
const PUB = path.resolve(import.meta.dirname, '../public'), DIR = path.join(PUB, 'player'), U = 'https://valorantcrosshairs.vercel.app/', SITE = 'NoScope Valorant Crosshairs';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const COLOUR = ['White', 'Green', 'Yellow green', 'Green yellow', 'Yellow', 'Cyan', 'Pink', 'Red'];

/** The same rule as people2() in app.js. */
export function players(rows) {
  const m = new Map();
  for (const r of rows) if (r.t === 'p' || r.t === 's') for (const n of r.n) {
    const k = n.toLowerCase(), e = m.get(k) || m.set(k, { k, n, s: slug(n), rows: [], pro: false }).get(k);
    e.rows.push({ c: r.c, d: r.d?.[n] }); if (r.t === 'p') e.pro = true;
  }
  return [...m.values()].filter(e => e.rows.length > 2 && e.pro && e.s).sort((a, b) => b.rows.length - a.rows.length || (a.k < b.k ? -1 : 1));
}
/** A crosshair in words. */
function words(code) {
  const P = full(parse(code)), on = n => parts({ ...P, d: 0, [n === '0' ? '1b' : '0b']: 0 }).some(r => r[4] > 0 || P.h && P.o), inner = on('0');
  const shape = on('1') ? 'layered crosshair' : !inner ? 'dot' : P.d ? 'cross with a dot' : P['0t'] > P['0l'] && P['0o'] > 0 ? 'box' : P['0o'] === 0 && (!P['0f'] || P.m) ? 'plus' : 'cross', col = P.c === 8 ? '#' + hex(P) : COLOUR[P.c];
  const more = []; if (inner) more.push(`inner lines ${P['0l']} long, ${P['0t']} thick, offset ${P['0o']}`); if (P.d) more.push(`center dot ${P.z}`); more.push(P.h && P.o ? 'outlined' : 'no outline');
  return { name: `${col} ${shape}`, more: more.join(', ').replace(/^./, c => c.toUpperCase()) };
}
const MONTH = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const when = d => { const m = /^([A-Za-z]{3})\w* (\d{4})$/.exec(d || ''); return m ? m[2] * 12 + MONTH[m[1].toLowerCase()] : 0; };
const swap = (h, a, b, where) => { if (h.split(a).length !== 2) throw Error(`${where}: expected once: ${String(a).slice(0, 80)}`); return h.replace(a, () => b); };
const between = (h, a, b, text) => { const i = h.indexOf(a); if (i < 0) throw Error('missing: ' + a); const j = h.indexOf(b, i + a.length); return h.slice(0, i + a.length) + text + h.slice(j); };
const item = (title, more, code) => `<div class="t"><h2>${esc(title)}</h2><p>${esc(more)}</p><code>${esc(code)}</code></div>`;

const rows = JSON.parse(await readFile(path.join(PUB, 'crosshairs.json'), 'utf8')), all = players(rows);
if (new Set(all.map(p => p.s)).size !== all.length) throw Error('Two players share an address');
const link = p => `<a href="/player/${p.s}" data-p="${p.s}">${esc(p.n)}</a>`;
const save = async (f, t) => { if (await readFile(f, 'utf8').catch(() => '') !== t) await writeFile(f, t); };

// links to the players on the home page, in every file, as each holds the whole site
const list = all.slice(0, 24).map(link).join('');
for (const f of ['index', 'library', 'builder', 'random', 'guide', '404']) {
  const p = path.join(PUB, f + '.html'); let h = between(await readFile(p, 'utf8'), '<div class="plist" id="plist">', '</div>', list);
  // codes in plain sight for anything that reads the page without running it; the page replaces them
  if (f === 'index') h = between(h, '<div class="pros" id="feat">', '</div></section>', all.slice(0, 16).map(p => { const r = [...p.rows].sort((a, b) => when(b.d) - when(a.d))[0], w = words(r.c); return item(`${p.n} crosshair code`, `${w.name}, ${w.more}`, r.c); }).join(''));
  if (f === 'library') h = between(h, '<div class="grid" id="lg">', '</div><div class="empty"', rows.filter(r => r.t === 'p').sort((a, b) => b.n.length - a.n.length).slice(0, 40).map(r => { const w = words(r.c); return item(w.name, `Listed for ${r.n.slice(0, 6).join(', ')}${r.n.length > 6 ? ' and more' : ''}. ${w.more}`, r.c); }).join(''));
  await save(p, h);
}
await mkdir(DIR, { recursive: true });
const base = await readFile(path.join(PUB, 'library.html'), 'utf8'), keep = new Set();
for (const p of all) {
  const u = `${U}player/${p.s}`, codes = [...p.rows].sort((a, b) => when(b.d) - when(a.d)), last = codes[0], w = words(last.c);
  const title = `${p.n} Crosshair Code | ${SITE}`, desc = `${p.n} crosshair codes for Valorant, ${codes.length} in all. ${last.d ? `Last listed in ${last.d}` : 'One of them'}: ${w.name.toLowerCase().replace(/#\w+/, m => m.toUpperCase())}. Copy a code or try it in the 3D range.`;
  let h = base; const z = (a, b) => h = swap(h, a, b, p.n);
  z('<html lang="en">', `<html lang="en" data-player="${p.s}">`);
  h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`).replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(desc)).replace(/(property="og:description" content=")[^"]*/, (_, a) => a + esc(desc)).replace(/(property="og:title" content=")[^"]*/, (_, a) => a + esc(`${p.n} Crosshair Code`));
  z(`<link rel="canonical" href="${U}library">`, `<link rel="canonical" href="${u}">`); z(`property="og:url" content="${U}library"`, `property="og:url" content="${u}"`);
  h = between(h, '<div class="grid" id="lg">', '</div><div class="empty"', codes.map(r => { const w = words(r.c); return item(`${p.n}: ${w.name}`, (r.d ? `Listed in ${r.d}. ` : '') + w.more, r.c); }).join(''));
  h = h.replace(/(<h1 id="cnt"[^>]*>)[^<]*/, (_, a) => a + esc(p.n + ' crosshairs'));
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', '@id': u, url: u, name: title, description: desc, inLanguage: 'en', isPartOf: { '@id': U + '#site' }, about: { '@type': 'Person', name: p.n } },
    { '@type': 'BreadcrumbList', itemListElement: [['Home', U], ['Library', U + 'library'], [p.n, u]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] };
  h = h.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(ld).replace(/</g, '\\u003c') + b);
  await save(path.join(DIR, p.s + '.html'), h); keep.add(p.s + '.html');
}
for (const f of await readdir(DIR)) if (!keep.has(f)) await rm(path.join(DIR, f));
const day = new Date().toISOString().slice(0, 10);
await writeFile(path.join(PUB, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ['', 'library', 'builder', 'random', 'guide', ...all.map(p => 'player/' + p.s)].map(x => `<url><loc>${U}${x}</loc><lastmod>${day}</lastmod></url>`).join('') + '</urlset>\n');
console.log(all.length, 'player pages');
