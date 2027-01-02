// NoScope Valorant Crosshairs. Copyright (c) 2026 Ismail Robin (Revenger). All rights reserved.
// One number for the whole world: how far the home page set has been moved on. Kept in storage, read through the CDN.
import { get, put } from '@vercel/blob';
import { dangerouslyDeleteByTag } from '@vercel/functions';

const FILE = (process.env.VERCEL_ENV || 'local') + '/turn.json', TAG = 'turn';
const read = async () => {
  const f = await get(FILE, { access: 'private', useCache: false });
  if (!f) return 0;
  const { n } = await new Response(f.stream).json();
  return Number.isSafeInteger(n) ? n : 0;
};
const fail = e => { console.error(e); return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); };

export async function GET() {
  try {
    return Response.json({ n: await read() }, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Vercel-CDN-Cache-Control': 'public, max-age=86400', 'Vercel-Cache-Tag': TAG } });
  } catch (e) { return fail(e); }
}

export async function POST(request) {
  // only from our own pages
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return new Response(null, { status: 403 });
  try {
    const n = await read() + 1;
    await put(FILE, JSON.stringify({ n }), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
    await dangerouslyDeleteByTag(TAG, { revalidationDeadlineSeconds: 0 }).catch(console.error);
    return Response.json({ n }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return fail(e); }
}
