// Service Worker: hält die App-Dateien offline bereit. Daten laufen nie über den Cache.
const VERSION = 'fwko-0.5.0';
const DATEIEN = ['./', './index.html', './styles.css', './app.js', './config.js', './manifest.webmanifest',
  './icons/icon-192-v2.png', './icons/icon-512-v2.png', './icons/icon-180-v2.png', './icons/icon-maskable-512-v2.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'fwko-meta').map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // Schnittstelle nie cachen
  e.respondWith(
    // no-cache: immer beim Server nachfragen, ob es eine neuere Datei gibt (umgeht GitHubs 10-Minuten-Puffer)
    fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' })
      .then((r) => {
        const kopie = r.clone();
        caches.open(VERSION).then((c) => c.put(e.request, kopie));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});

// ── Push-Benachrichtigungen ───────────────────────────────────
// Die Benachrichtigung selbst enthält keine Daten. Der Text wird mit dem Geräteschlüssel bei der Schnittstelle abgeholt.
async function nachrichtHolen() {
  try {
    const c = await caches.open('fwko-meta');
    const r = await c.match(new URL('__fwko_meta', self.registration.scope).href);
    if (r) {
      const m = await r.json();
      const a = await fetch(m.apiUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'push_abholen', key: m.key }) });
      const j = await a.json();
      if (j && j.ok && j.titel) return j;
    }
  } catch (e) { /* dann allgemeiner Text */ }
  return { titel: 'FWKO-App', text: 'Es gibt Neues. Tippen zum Öffnen.', ziel: '#/leute' };
}

self.addEventListener('push', (e) => {
  e.waitUntil(nachrichtHolen().then((n) => self.registration.showNotification(n.titel || 'FWKO-App', {
    body: n.text || '', icon: 'icons/icon-192-v2.png', badge: 'icons/icon-192-v2.png', tag: 'fwko', renotify: true, data: { ziel: n.ziel || '#/leute' },
  })));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const ziel = (e.notification.data && e.notification.data.ziel) || '#/leute';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((liste) => {
    for (const c of liste) {
      if (c.url.indexOf(self.registration.scope) === 0) { c.postMessage({ ziel: ziel }); return c.focus(); }
    }
    return self.clients.openWindow(new URL(ziel, self.registration.scope).href);
  }));
});
