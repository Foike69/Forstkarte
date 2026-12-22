const APP = 'forst-app-v18', TILES = 'forst-tiles-v2';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const isTile = /tile|arcgisonline|bev\.gv\.at/.test(u.host);
  if (e.request.method !== 'GET') return;
  if (u.host.indexOf('bev.gv.at') >= 0) return; // Katasterdienst nicht zwischenspeichern
  e.respondWith(caches.open(isTile ? TILES : APP).then(async c => {
    const hit = await c.match(e.request);
    if (isTile && hit) return hit;                 // Kacheln: erst Cache (offline im bereits besuchten Gebiet)
    try {
      const r = await fetch(u.origin === self.location.origin ? new Request(e.request.url, { cache: 'no-cache' }) : e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch (err) { if (hit) return hit; throw err; }
  }));
});
