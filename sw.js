// Kitchen Notebook service worker: makes the app work offline.
// Strategy: try the network first (so updates show immediately), but fall back to the saved copy when
// offline OR when the connection is so slow/flaky that it takes more than a few seconds.
const CACHE = 'kitchen-notebook-v17';
const SHELL = [
  './', 'index.html', 'styles.css', 'app.js', 'config.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  // add files one by one so a single missing file can never block the update
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const SLOW_MS = 4000;
const saved = async (req) => {
  const cache = await caches.open(CACHE);
  return (await cache.match(req, { ignoreSearch: true }))
    || (req.mode === 'navigate' ? ((await cache.match('./')) || (await cache.match('index.html'))) : undefined);
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const network = fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    });
    const fallback = await saved(req);
    if (!fallback) return network.catch(() => Response.error());
    // a saved copy exists: use the network if it answers quickly, otherwise the saved copy
    const slow = new Promise((resolve) => setTimeout(() => resolve(fallback), SLOW_MS));
    return Promise.race([network.catch(() => fallback), slow]);
  })());
});