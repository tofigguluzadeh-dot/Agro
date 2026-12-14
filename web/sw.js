// AgroPulse — service worker (veb versiya: GitHub Pages və Windows tətbiqi)
// Android tətbiqində işləmir (orada fayllar paketin içindədir, bildiriş FCM ilə gəlir).
// 1) Oflayn: saytın öz faylları əvvəlcə internetdən, alınmasa yaddaşdan götürülür.
// 2) Push: push-notify funksiyasının göndərdiyi {title, body, tag, nav} bildirişini göstərir.
// 3) Bildirişə basanda tətbiq açılır və uyğun bölməyə keçir.
const CACHE = 'agropulse-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase, hava, xəritə: brauzer özü
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (_) {
      const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (hit) return hit;
      if (req.mode === 'navigate') { const idx = await cache.match('./index.html') || await cache.match('./'); if (idx) return idx; }
      return Response.error();
    }
  })());
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'AgroPulse', {
    body: d.body || '',
    tag: d.tag || undefined,
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { nav: d.nav || null }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const nav = e.notification.data && e.notification.data.nav;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if (new URL(c.url).origin === self.location.origin) {
        await c.focus();
        if (nav) c.postMessage({ type: 'nav', nav });
        return;
      }
    }
    await self.clients.openWindow('./');
  })());
});
