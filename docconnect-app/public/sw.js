/* Keeps the app opening on a weak signal. Only the program itself
   and the public place lists are kept: answers from /api are personal and are
   never stored here. */
const CACHE = 'docconnect-v3';
const SHELL = new URL('./', self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = async (request, response) => {
  if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
  return response;
};
/** Files with a hash in their name never change. A host that answers a missing
 *  one with the page itself must not have that page kept as the file. */
const cacheFirst = async (request) => {
  const kept = await caches.match(request);
  if (kept) return kept;
  const fresh = await fetch(request);
  return (fresh.headers.get('content-type') ?? '').includes('text/html') ? new Response('', { status: 404 }) : keep(request, fresh);
};
/** Shows the kept copy at once and fetches a newer one for next time. */
const refresh = async (request) => {
  const kept = await caches.match(request);
  const fresh = fetch(request).then((r) => keep(request, r));
  if (kept) { fresh.catch(() => undefined); return kept; }
  return fresh;
};
const page = async (request) => {
  try {
    const fresh = await fetch(request);
    // Other addresses carry text of their own, so only the front page is kept
    // as the one that opens without a connection.
    return request.url === SHELL ? await keep(SHELL, fresh) : fresh;
  } catch {
    return (await caches.match(SHELL)) ?? Response.error();
  }
};

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api')) return;
  if (request.mode === 'navigate') e.respondWith(page(request));
  else if (url.pathname.includes('/assets/')) e.respondWith(cacheFirst(request));
  else if (/\/(data|icons)\//.test(url.pathname) || url.pathname.endsWith('/favicon.svg')) e.respondWith(refresh(request));
});
