// Service commun du site (l'atelier et les jeux finis) : il permet de les installer comme des applications.
// Il prend toujours la dernière version en ligne (V14 : en la redemandant au site à chaque fois) ; il ne garde une copie que pour rouvrir une page sans réseau.
const CACHE = 'jeux';   // V14
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
// (27/12/2026) Tant que l'atelier travaille, il envoie une image toutes les quelques secondes et chaque envoi repousse la mise en ligne du site : une image toute neuve y manque encore (404).
// On va alors la chercher là où l'atelier vient de la poser (le dépôt public), pour que le jeu se remplisse sous les yeux de celui qui regarde.
const DEPOT = 'https://raw.githubusercontent.com/jeu-interactif/jeu-interactif.github.io/main', SORTES = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', glb: 'model/gltf-binary', json: 'application/json' };
const toutNeuf = async u => { const m = u.pathname.match(/^\/atelier\/(?:images|modeles|livre-lu)\/[\w./-]+\.(\w+)$/), s = m && SORTES[m[1].toLowerCase()]; if (!s) return null; const q = await fetch(DEPOT + u.pathname).catch(() => null); return q && q.ok ? new Response(await q.blob(), { status: 200, headers: { 'Content-Type': s } }) : null; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(async res => {   // toujours demander au site (sinon le navigateur garde sa copie jusqu'à 10 minutes)
      if (res.status === 404) res = (await toutNeuf(new URL(r.url))) || res;
      if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(r, copie)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
