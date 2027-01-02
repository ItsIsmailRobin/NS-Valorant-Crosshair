// Once a month (see .github/workflows/library.yml): look through public GitHub lists for crosshair codes the library does not have yet.
//   node tools/update-library.mjs          look, check and write
//   node tools/update-library.mjs --dry    look and check only
// Files from other repositories are only read as text. Nothing in them is ever run.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, rm, readdir, readFile, writeFile, lstat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { CODE, parse, norm, full, lookKey, flaw, restless } from './crosshair.mjs';

const run = promisify(execFile), nap = ms => new Promise(f => setTimeout(f, ms));
const ROOT = path.resolve(import.meta.dirname, '..'), LIB = path.join(ROOT, 'public/crosshairs.json'), STATE = path.join(ROOT, 'tools/last-run.json');
const DRY = process.argv.includes('--dry'), MOST = +process.env.MOST || 400, OWNER = 'itsismailrobin';

const SEARCHES = ['valorant crosshair', 'valorant crosshairs', 'valorant crosshair codes', 'valorant crosshair generator', 'valorant crosshair database', 'valorant crosshair gallery',
  'valorant crosshair maker', 'valorant crosshair preview', 'valorant crosshair website', 'valorant crosshair bot', 'valorant pro settings', 'valorant pro players crosshair', 'crosshair codes',
  'valorant miras', 'valorant mira', 'valorant retícula', 'valorant nişangah', 'valorant 准星', '无畏契约 准星', 'valorant クロスヘア', 'valorant 조준점', 'valorant прицел'];
// Lists that say whose code it is. Only these may put a name on a crosshair. They are read every month.
const NAMED = [
  { repo: 'junfeng-lv/valorant-crosshair-library', file: /dist\/data\.json$/, read: d => d.flatMap(x => (x.crosshairs || []).map(c => [c.code, x.player, 's'])) },
  { repo: 'deyoyk/Valotrack', file: /data\/crosshairs\.json$/, read: d => (Array.isArray(d) ? d : Object.values(d)[0]).filter(x => x.cat === 'Pro').map(x => [x.code, x.name, 'p']) },
  { repo: 'lemonkcc/valorant-crosshair-collector', file: /data\/crosshairs\.json$/, read: d => (d.pros || []).map(x => [x.code, x.name, 'p']) },
  { repo: 'DoGood-Studio/cs2-valorant-fps-boost-digital-vibrance', file: /ProSettings\.json$/, read: d => (d.players || []).flatMap(x => (JSON.stringify(x).match(CODE) || []).map(c => [c, x.name || x.nick || x.player, 'p'])) }];
// Names that never go on the site, kept unreadable here on purpose.
const RUDE = new RegExp(Buffer.from('bmlnfGZhZ3xyYXBlfGhpdGxlcnxuYXppfGN1bnR8cG9ybnxwZW5pc3xkaWNrKD8heSl8c2V4fGtra3xzdWljaWR8XGJnYXlcYnxyZXRhcmR8d2hvcmV8c2x1dHxwdXNzfGN1bVxifGZ1Y2t8c2hpdHxzd2FzdA==', 'base64').toString(), 'i');
const okName = n => typeof n === 'string' && /^[\p{Script=Latin}\d][\p{Script=Latin}\d _.\-]{1,19}$/u.test(n) && !RUDE.test(n) && !/crosshair|https?|^(pro|aim|player|unknown|default|xms)$/i.test(n);
const SKIP = /(^|\/)(node_modules|\.git|tests?|__tests__|fixtures?|vendor)(\/|$)|\.(test|spec)\.|parser|benchmark|\.(png|jpe?g|gif|webp|ico|mp4|webm|zip|exe|dll|woff2?|ttf|pdf|db)$/i;

async function find() {
  const all = new Map(); let failed = 0;
  for (const q of SEARCHES) {
    try { const { stdout } = await run('gh', ['search', 'repos', q, '--limit', '100', '--json', 'fullName,size,pushedAt'], { timeout: 6e4, maxBuffer: 2e7 }); for (const r of JSON.parse(stdout)) all.set(r.fullName.toLowerCase(), r); }
    catch (e) { failed++; console.log('search failed:', q, String(e.stderr || e).slice(0, 120)); }
    await nap(2500);
  }
  if (failed > SEARCHES.length / 2) throw Error('Most searches failed, so nothing is changed this time');
  return all;
}
// Single files anywhere on GitHub that hold a code: configs, bots, notes. Found by the way a code begins.
const STARTS = [...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(c => [`0;P;c;${c}`, `0;s;1;P;c;${c}`]), '0;P;h;0', '0;P;o;1', '0;P;d;1', '0;p;0;s;1;P', '0;s;1;P;h;0', '0;s;1;P;o;1', '0;P;c;5;o;1;d;1', '0;P;c;1;h;0;f;0', '0;P;u;', '0f;0;1b;0'];
async function files() {
  // GitHub lets a run ask only now and then: eight minutes of asking, in another order every time
  const all = new Map(), end = Date.now() + 48e4, order = STARTS.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let failed = 0;
  for (const q of order) for (let page = 1; page <= 4 && failed < 6 && Date.now() < end; page++) {
    let items; for (let t = 0; t < 4 && !items && Date.now() < end; t++) {
      try { const { stdout } = await run('gh', ['api', '-X', 'GET', 'search/code', '-f', `q="${q}"`, '-F', 'per_page=100', '-F', 'page=' + page], { timeout: 6e4, maxBuffer: 5e7 }); items = JSON.parse(stdout).items; }
      catch (e) { const m = String(e.stderr || e), w = +m.match(/again in ([\d.]+)s/)?.[1]; if (t === 3 || !/429|403|rate/i.test(m)) { console.log('file search failed:', q, m.slice(0, 120)); break; } await nap(Math.min(w || 60, 180) * 1e3 + 3e3); }   // GitHub says how long to wait
    }
    if (!items) { failed++; break; }
    for (const i of items) if (!SKIP.test(i.path) && !i.repository.full_name.toLowerCase().startsWith(OWNER + '/')) all.set(i.html_url.replace('https://github.com/', 'https://raw.githubusercontent.com/').replace('/blob/', '/'), i.repository.full_name);
    await nap(7500); if (items.length < 100) break;
  }
  return [...all];
}
async function walk(dir, base, out) {
  for (const f of await readdir(dir)) {
    const p = path.join(dir, f), rel = path.relative(base, p); if (SKIP.test(rel)) continue;
    const s = await lstat(p); if (s.isSymbolicLink()) continue;
    if (s.isDirectory()) await walk(p, base, out); else if (s.isFile() && s.size < 2e7) out.push([rel, p]);
  }
}
/** Every file of a repository that holds at least one code, as [path, text]. */
async function read(repo) {
  const d = await mkdtemp(path.join(tmpdir(), 'lib-'));
  try {
    await run('git', ['-c', 'core.symlinks=false', '-c', 'core.hooksPath=/dev/null', '-c', 'filter.lfs.smudge=', '-c', 'filter.lfs.required=false', 'clone', '-q', '--depth', '1', '--no-tags', `https://github.com/${repo}`, d + '/r'], { timeout: 9e4, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_LFS_SKIP_SMUDGE: '1' } });
    const L = [], out = []; await walk(d + '/r', d + '/r', L);
    for (const [rel, p] of L) { const t = await readFile(p, 'utf8').catch(() => ''); if (t.search(CODE) >= 0) out.push([rel, t]); }
    return out;
  } catch { return null; } finally { await rm(d, { recursive: true, force: true }); }
}

const rows = JSON.parse(await readFile(LIB, 'utf8')), before = rows.length, state = JSON.parse(await readFile(STATE, 'utf8').catch(() => '{}'));
const codes = new Map(), looks = new Map(), known = new Map();
for (const r of rows) {
  const S = parse(r.c); codes.set(r.c, r); if (!S) continue; codes.set(norm(S), r); const k = lookKey(full(S));
  looks.has(k) ? looks.get(k).push(r) : looks.set(k, [r]); for (const n of r.n) known.set(n.toLowerCase(), n);
}
const since = state.last ? Date.parse(state.last) - 3 * 864e5 : 0, found = await find(), named = new Set(NAMED.map(n => n.repo.toLowerCase()));
const list = [...NAMED.map(n => n.repo), ...[...found.values()].filter(r => !named.has(r.fullName.toLowerCase()) && !r.fullName.toLowerCase().startsWith(OWNER + '/') && r.size < 2e5 && Date.parse(r.pushedAt) >= since).map(r => r.fullName)];
console.log(`${found.size} repositories found, ${list.length} to read`);

const plain = new Map(), withName = []; let unread = 0, next = 0; // plain: code -> repositories that list it
await Promise.all(Array.from({ length: 6 }, async () => {
  while (next < list.length) {
    const repo = list[next++], files = await read(repo); if (!files) { unread++; continue; }
    const N = NAMED.find(n => n.repo === repo);
    for (const [rel, text] of files) {
      if (N?.file.test(rel)) try { for (const x of N.read(JSON.parse(text))) withName.push(x); } catch (e) { console.log('could not read the names in', repo, rel); }
      for (const c of text.match(CODE) || []) { const S = parse(c); if (S) { const k = norm(S); (plain.get(k) || plain.set(k, new Set()).get(k)).add(repo); } }
    }
  }
}));

// the same for single files, in repositories that were not read above
const loose = process.env.FILES ? JSON.parse(await readFile(process.env.FILES, 'utf8')) : await files(), done = new Set(list); let at = 0, got = 0;
await Promise.all(Array.from({ length: 10 }, async () => {
  while (at < loose.length) {
    const [url, repo] = loose[at++]; if (done.has(repo)) continue;
    try { const q = await fetch(url, { signal: AbortSignal.timeout(3e4) }); if (!q.ok || +q.headers.get('content-length') > 2e7) continue; got++;
      for (const c of (await q.text()).match(CODE) || []) { const S = parse(c); if (S) { const k = norm(S); (plain.get(k) || plain.set(k, new Set()).get(k)).add(repo); } } } catch {}
  }
}));
console.log(`${loose.length} single files found, ${got} read`);

const add = [], why = {}; let names = 0;
const reject = w => { why[w] = (why[w] || 0) + 1; };
// 1. codes with a player's name on them
for (const [code, raw, t] of withName) {
  const name0 = typeof raw === 'string' ? raw.replace(/^[\s_.\-]+|[\s_.\-]+$/g, '') : '';
  const S = parse(code); if (!S || !okName(name0)) { reject('bad code or name'); continue; }
  const c = norm(S), P = full(S), name = known.get(name0.toLowerCase()) || name0, k = lookKey(P), same = looks.get(k) || [], has = same.some(r => r.n.some(n => n.toLowerCase() === name.toLowerCase()));
  if (has) continue;
  const f = flaw(P); if (f) { reject(f); continue; }
  const old = codes.get(c);
  if (old && old.t !== 'n') { old.n.push(name); if ('psfc'.indexOf(t) < 'psfc'.indexOf(old.t)) old.t = t; names++; if (DRY) console.log('  name', name, t, 'on', old.n.slice(0, -1).slice(0, 4).join('/') || '(no name)', old.t); known.set(name.toLowerCase(), name); continue; }
  if (old) continue;
  const r = { c, n: [name], t, new: 1 }; add.push(r); codes.set(c, r); looks.set(k, [...same, r]); known.set(name.toLowerCase(), name);
}
// 2. everything else, without a name, and only when it looks like nothing we have
for (const [c, from] of [...plain].sort((a, b) => b[1].size - a[1].size)) {
  if (codes.has(c)) continue; const P = full(parse(c)), k = lookKey(P); if (looks.has(k)) { reject('looks like one we have'); continue; }
  const f = flaw(P) || restless(P); if (f) { reject(f); continue; }
  const r = { c, n: [], t: 'c', new: 1 }; add.push(r); codes.set(c, r); looks.set(k, [r]);
}
const take = add.slice(0, MOST); for (const r of take) delete r.new;
console.log(`${plain.size} proper codes read, ${unread} repositories could not be read`); console.log('left out:', why);
console.log(`new: ${take.length} (${take.filter(r => r.n.length).length} with a name), names added to known codes: ${names}`);

// new ones go after the listed codes and before our own set
const cut = rows.findIndex(r => r.t === 'n'), all = cut < 0 ? [...rows, ...take] : [...rows.slice(0, cut), ...take, ...rows.slice(cut)];
if (all.length !== before + take.length || new Set(all.map(r => r.c)).size !== new Set(rows.map(r => r.c)).size + take.length) throw Error('The new list does not add up, so nothing is written');
if (DRY) { console.log(take.slice(0, 40).map(r => `${r.t} ${r.n.join(', ') || '-'}  ${r.c}`).join('\n')); process.exit(); }

await writeFile(LIB, '[\n' + all.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
await writeFile(STATE, JSON.stringify({ last: new Date().toISOString().slice(0, 10), added: take.length, names, total: all.length }, null, 1) + '\n');
// the number of codes in the descriptions
const N = all.length.toLocaleString('en-US');
for (const f of ['index', 'library', 'builder', 'random', 'guide', '404'].map(p => `public/${p}.html`).concat('public/site.webmanifest', 'README.md')) { const p = path.join(ROOT, f), s = await readFile(p, 'utf8'), t = s.replace(/\b\d{1,3}(?:,\d{3})+(?= (?:Valorant crosshair )?codes\b)|(?<=id="n1">)[\d,]+/g, N); if (t !== s) await writeFile(p, t); }
// the players' own pages and the sitemap follow the library
await import('./players.mjs');
