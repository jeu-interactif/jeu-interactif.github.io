// Service de l'application « L'Héritage Valmont » : il permet d'installer le jeu comme une application.
// Il prend toujours la dernière version en ligne ; il ne garde une copie que pour rouvrir le jeu sans réseau.
const CACHE = 'valmont';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(r, copie)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
