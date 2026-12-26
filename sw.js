const NAME = 'thuis-8', FILES = ['./', 'index.html', 'app.js?v=8', 'basis.css?v=8', 'basis.js', 'iconen.js', 'gegevens.js', 'winkel.js', 'begin.js', 'sync.js', 'agenda.js', 'ical.min.js', ...['vandaag', 'week', 'koken', 'boodschappen', 'toevoegen', 'huis', 'plan', 'geld', 'budget', 'instellingen'].map(s => `schermen/${s}.js`), 'inter.woff2', ...['bowl', 'burger', 'curry', 'kip', 'nasi', 'oven', 'pan', 'pasta', 'pizza', 'salade', 'soep', 'taco', 'vis', 'wok'].flatMap(f => [`foto/${f}.jpg`, `foto/${f}-k.jpg`]), 'icon-180.png', 'icon-512.png', 'manifest.webmanifest', 'database.sql', 'ah.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Eerst het netwerk, zodat een nieuwe versie direct werkt. Zonder bereik in de winkel: de bewaarde versie.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), old = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 2500, old))]);
  })());
});
