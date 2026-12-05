// Service commun du site (l'atelier et les jeux finis) : il permet de les installer comme des applications.
// Il prend toujours la dernière version en ligne (V14 : en la redemandant au site à chaque fois) ; il ne garde une copie que pour rouvrir une page sans réseau.
const CACHE = 'jeux';   // V14
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(res => {   // toujours demander au site (sinon le navigateur garde sa copie jusqu'à 10 minutes)
      if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(r, copie)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
