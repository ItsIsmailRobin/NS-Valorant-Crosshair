// NoScope Valorant Crosshairs. Copyright (c) 2026 Ismail Robin (Revenger). All rights reserved.
// The time an early library update was last asked for. .github/workflows/sync.yml looks at it every few minutes.
import { get, put } from '@vercel/blob';
import { dangerouslyDeleteByTag } from '@vercel/functions';

const FILE = (process.env.VERCEL_ENV || 'local') + '/sync.json', TAG = 'sync';
const read = async () => {
  const f = await get(FILE, { access: 'private', useCache: false });
  return f ? +(await new Response(f.stream).json()).asked || 0 : 0;
};
const fail = e => { console.error(e); return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); };

export async function GET() {
  try {
    return Response.json({ asked: await read() }, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Vercel-CDN-Cache-Control': 'public, max-age=86400', 'Vercel-Cache-Tag': TAG } });
  } catch (e) { return fail(e); }
}

export async function POST(request) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return new Response(null, { status: 403 });
  try {
    const was = await read(), asked = Date.now();
    if (asked - was > 6e4) {
      await put(FILE, JSON.stringify({ asked }), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
      await dangerouslyDeleteByTag(TAG, { revalidationDeadlineSeconds: 0 }).catch(console.error);
    }
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return fail(e); }
}
