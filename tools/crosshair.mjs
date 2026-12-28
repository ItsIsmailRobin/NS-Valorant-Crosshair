// Reads, checks and compares VALORANT crosshair profile codes.
// The same rules as the page (public/index.html), but stricter about what is allowed in.
export const DEF = { c: 0, u: 'FFFFFFFF', h: 1, t: 1, o: .5, d: 0, b: 0, z: 2, a: 1, f: 1, s: 1, m: 0,
  '0b': 1, '0t': 2, '0l': 6, '0v': 6, '0g': 0, '0o': 3, '0a': .8, '0m': 0, '0s': 1, '0f': 1, '0e': 1,
  '1b': 1, '1t': 2, '1l': 2, '1v': 2, '1g': 0, '1o': 10, '1a': .35, '1m': 1, '1s': 1, '1f': 1, '1e': 1 };
const MAX = { c: 8, h: 1, t: 6, o: 1, d: 1, b: 1, z: 6, a: 1, f: 1, s: 1, m: 1 };
for (const n of '01') Object.assign(MAX, { [n + 'b']: 1, [n + 't']: 10, [n + 'l']: n === '0' ? 20 : 10, [n + 'v']: n === '0' ? 20 : 10, [n + 'g']: 1,
  [n + 'o']: n === '0' ? 20 : 40, [n + 'a']: 1, [n + 'm']: 1, [n + 's']: 3, [n + 'f']: 1, [n + 'e']: 3 });
const COL = ['FFFFFF', '00FF00', '7FFF00', 'DFFF00', 'FFFF00', '00FFFF', 'FF00FF', 'FF0000'];
const num = v => String(+Number(v).toFixed(3));

/** Finds anything in a text that has the form of a crosshair code. */
export const CODE = /0;(?:[a-z];[\w.]+;)*P;(?:[0-9a-zA-Z]{1,2};[\w.]+;?|[AS];){2,}/g;

/** A code taken apart, or null when any key or value is not one the game writes. */
export function parse(code) {
  const q = String(code).trim().replace(/[;.]+$/, '').split(';'); if (q[0] !== '0') return null;
  let sec = 'H', seen = false; const head = [], P = {}, tail = {};
  for (let i = 1; i < q.length;) {
    const k = q[i];
    if (k === 'P' || k === 'A' || k === 'S') {
      if (k === 'P' ? sec !== 'H' : k in tail) return null;
      sec = k; seen = true; if (k !== 'P') tail[k] = []; i++; continue;
    }
    const v = q[i + 1]; if (v === undefined || !/^(?:[a-z]|[01][a-z])$/.test(k)) return null;
    if (sec === 'P') {
      if (!(k in DEF) || k in P) return null;
      if (k === 'u') { if (!/^[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(v)) return null; P.u = (v.toUpperCase() + 'FF').slice(0, 8); }
      else { if (!/^\d+(?:\.\d+)?$/.test(v) || +v > MAX[k]) return null; P[k] = +v; }
    } else {
      // a colour, or a number: anything else means the code was cut off somewhere
      if (!(/^[ut]$/.test(k) && /^[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(v)) && !/^\d+(?:\.\d+)?$/.test(v)) return null;
      (sec === 'H' ? head : tail[sec]).push(k, 'ut'.includes(k) && v.length >= 6 ? v : /^\d+(?:\.\d+)?$/.test(v) ? num(v) : v);
    }
    i += 2;
  }
  return seen ? { head, P, tail } : null;
}
/** The code written in one fixed way, so that equal codes are equal strings. */
export function norm({ head, P, tail }) {
  const o = ['0', ...head, 'P'];
  const Q = P.c === 8 ? { ...P, b: 1 } : P;   // a custom colour only counts with b;1, in the game's own order
  for (const k of Object.keys(DEF)) if (k in Q) o.push(k, k === 'u' ? Q[k] : num(Q[k]));
  for (const s of 'AS') if (tail[s]) o.push(s, ...tail[s]);
  return o.join(';');
}
export const full = S => ({ ...DEF, ...S.P });
export const hex = P => P.c === 8 ? P.u.slice(0, 6) : COL[P.c];
/** What the game draws, as rectangles in whole pixels from the centre: x, y, width, height, opacity. */
export function parts(P) {
  const arms = n => {
    if (!P[n + 'b']) return [];
    const t = P[n + 't'], l = P[n + 'l'], v = P[n + 'g'] ? P[n + 'v'] : l, a = P[n + 'a'], s = -Math.ceil(t / 2), o = P[n + 'o'] + (P[n + 'f'] && !P.m ? 4 : 0), e = t % 2;
    return [[-o - e - l, s, l, t, a], [o, s, l, t, a], [s, -o - e - v, t, v, a], [s, o, t, v, a]].filter(r => r[2] > 0 && r[3] > 0);
  };
  const r = [...arms('1'), ...arms('0')]; if (P.d) r.push([-Math.ceil(P.z / 2), -Math.ceil(P.z / 2), P.z, P.z, P.a]); return r;
}
/** Two codes with the same key look the same on screen. */
export const lookKey = P => hex(P) + (P.h ? P.t + '/' + P.o : '') + JSON.stringify(parts(P));

/** Why a crosshair is not worth having, or '' when it is a good one. */
export function flaw(P) {
  const r = parts(P), seen = r.filter(p => p[4] >= .45); if (!seen.length) return 'cannot be seen';
  const reach = Math.max(...r.map(p => Math.max(-p[0], -p[1], p[0] + p[2], p[1] + p[3])));
  if (reach > 18) return 'too large';
  if (P['0b'] && P['0t'] > 6 || P['1b'] && P['1t'] > 6) return 'a drawing, not a crosshair';
  if (P.h && P.o > 0 && P.t > 3) return 'outline too thick';
  // how much of the middle, where the head is, stays free
  let cover = 0; for (let x = -5; x < 5; x++) for (let y = -5; y < 5; y++) if (r.some(p => p[4] > .2 && x >= p[0] && x < p[0] + p[2] && y >= p[1] && y < p[1] + p[3])) cover++;
  if (cover > 44) return 'hides the target';
  const c = hex(P), n = i => parseInt(c.slice(i, i + 2), 16); if (.2126 * n(0) + .7152 * n(2) + .0722 * n(4) < 45) return 'too dark';
  return '';
}

/** A code nobody put a name to has to be steady as well: lines that do not move while shooting, and no faint outer ring of lines. */
export function restless(P) {
  if (P['1b'] && parts({ ...P, '0b': 0, d: 0 }).length) return 'has outer lines';
  if (P['0b'] && P['0f'] && parts({ ...P, d: 0 }).length) return 'moves while shooting';
  return '';
}
