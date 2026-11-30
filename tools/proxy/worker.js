// Proxy per PostHog (server UE) su Cloudflare Workers: il sito parla con questo indirizzo invece che con *.posthog.com,
// così i blocchi pubblicità non fermano le statistiche. /static/* = script (in cache), il resto = eventi.
const API_HOST = 'eu.i.posthog.com';
const ASSET_HOST = 'eu-assets.i.posthog.com';
const ALLOWED_ORIGINS = ['https://micheleciciolla.github.io', 'http://localhost:8000'];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const cors = origin && ALLOWED_ORIGINS.includes(origin)
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin' } : {};
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...cors,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': request.headers.get('Access-Control-Request-Headers') || 'Content-Type',
        'Access-Control-Max-Age': '86400' } });
    }
    // solo il sito può mandare eventi (gli script restano pubblici, come su PostHog)
    if (!url.pathname.startsWith('/static/') && origin && !ALLOWED_ORIGINS.includes(origin)) {
      return new Response('Forbidden', { status: 403 });
    }
    const target = new URL(url.pathname + url.search, 'https://' + (url.pathname.startsWith('/static/') ? ASSET_HOST : API_HOST));
    if (url.pathname.startsWith('/static/')) {
      const cache = caches.default;
      let res = await cache.match(request);
      if (!res) {
        res = await fetch(target, { headers: { 'Accept-Encoding': request.headers.get('Accept-Encoding') || '' } });
        if (res.ok) ctx.waitUntil(cache.put(request, res.clone()));
      }
      return withHeaders(res, cors);
    }
    const headers = new Headers(request.headers);
    headers.delete('cookie');
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) headers.set('X-Forwarded-For', ip);   // PostHog deduce paese e città dall'IP del visitatore, non del proxy
    const res = await fetch(new Request(target, { method: request.method, headers, body: request.body, redirect: 'follow' }));
    return withHeaders(res, cors);
  }
};

function withHeaders(res, extra) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(extra)) out.headers.set(k, v);
  return out;
}
