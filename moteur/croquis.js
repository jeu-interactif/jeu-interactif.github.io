/* V112 (Luc, 16/12 : « à l'issue de son travail, normalement, j'aurais dû avoir un jeu qui fonctionne avec des dessins basiques et des vidéos basiques ») :
   le CROQUIS de base de chaque image fixe (fonds, images des tableaux et des énigmes, séries, cartes, indices, portraits), en attendant l'image de Google Flow.
   Même principe que l'aperçu des vidéos (moteur/animatique.js) : l'IA DÉCRIT des formes en JSON (un plan de 160 × 90 : fond, sol, formes, persos, objets),
   jamais du SVG ni du code ; norm() nettoie (nombres bornés, couleurs #rrggbb, chemins M/L/Q/C/Z seulement, textes sans < >), svg() écrit le dessin par le code
   (chaque valeur échappée), url() en fait une image (data:image/svg+xml) que le moteur montre comme une photo. auto() : le croquis fait par le code seul,
   d'après le texte de la demande (quand l'IA n'a pas répondu) : le jeu n'a jamais une image vide.
   Gardé dans j.flowEtat[id].croquis (avec sa place : ou.cles) ; Projet.resoudre le pose à la place de l'image à faire ; « croquis » marqué dans l'atelier seulement. */
(function(){
'use strict';
const W = 160, H = 90, MAX = 12000;
const num = (v, a, b, d) => { const n = +v; return isFinite(n) && v !== '' && v !== null && v !== undefined ? Math.max(a, Math.min(b, n)) : d; };
const coul = (c, d) => /^#[0-9a-f]{6}$|^#[0-9a-f]{3}$/i.test(String(c || '')) ? String(c) : d;
const txt = (s, n) => String(s == null ? '' : s).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 60);
const chemin = s => { s = String(s || '').trim(); return /^[MLQCZmlqcz0-9.,\s-]{1,400}$/.test(s) && /^[Mm]/.test(s) ? s : ''; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function norm(o){ o = o && typeof o === 'object' ? o : {};
  const formes = (Array.isArray(o.formes) ? o.formes : []).filter(f => f && typeof f === 'object').slice(0, 18).map(f => { const t = ['rect', 'cercle', 'chemin', 'texte'].includes(f.f) ? f.f : 'rect';
    return {f: t, x: num(f.x, -20, 180, 0), y: num(f.y, -20, 110, 0), l: num(f.l, 0, 180, 20), h: num(f.h, 0, 110, 10), r: num(f.r, 0, 90, 6), d: t === 'chemin' ? chemin(f.d) : '', c: coul(f.c, '#5b6b66'), t: t === 'texte' ? txt(f.t, 40) : ''}; })
    .filter(f => f.f !== 'chemin' || f.d);
  const persos = (Array.isArray(o.persos) ? o.persos : []).filter(p => p && typeof p === 'object').slice(0, 6).map(p => ({nom: txt(p.nom, 24), c: coul(p.c, '#e9d8b4'), x: num(p.x, 0, 160, 80), y: num(p.y, 20, 90, 72)}));
  const objets = (Array.isArray(o.objets) ? o.objets : []).filter(b => b && typeof b === 'object').slice(0, 6).map(b => ({nom: txt(b.nom, 30), c: coul(b.c, '#f3c34a'), x: num(b.x, 0, 160, 80), y: num(b.y, 0, 90, 60),
    forme: ['cercle', 'rect', 'etoile'].includes(b.forme) ? b.forme : 'cercle'}));
  const r = {fond: coul(o.fond, '#1f2d2a'), sol: coul(o.sol, '#33443f'), formes, persos, objets, titre: txt(o.titre, 40), auto: !!o.auto};
  while(JSON.stringify(r).length > MAX && r.formes.length) r.formes = r.formes.slice(0, r.formes.length - 3);
  return r; }
const ok = A => !!(A && typeof A === 'object' && /^#/.test(A.fond || ''));
const ff = 'Inter, system-ui, sans-serif';
/* le dessin, écrit par le code (comme Animatique.dessiner, figé) ; marque : le mot « croquis » en haut, au milieu (la bande qui reste sur un téléphone debout ; dans l'atelier seulement) */
/* V115 (Luc, 16/12 : « il marque le mot croquis dessus […] je ne peux plus voir le mot grande porte » ; « il ne faut pas qu'il surcharge ») : plus de mot « croquis »
   ni de bande de titre dans le dessin (l'atelier le marque en pointillés autour) ; les étiquettes restent dans l'image (jamais coupées au bord) ; nu : un FOND, sans aucune
   étiquette (sur un téléphone debout, un fond est agrandi et ses mots devenaient énormes, par-dessus la page). marque n'est plus dessiné (gardé pour les appels d'avant). */
function svg(A, marque, nu){ A = norm(A); const L = [];
  L.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" width="${W * 4}" height="${H * 4}">`);
  L.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${A.fond}"/><rect x="-40" y="70" width="${W + 80}" height="40" fill="${A.sol}"/>`);
  A.formes.forEach(f => { if(f.f === 'rect') L.push(`<rect x="${f.x}" y="${f.y}" width="${f.l}" height="${f.h}" rx="1.5" fill="${f.c}" opacity=".9"/>`);
    else if(f.f === 'cercle') L.push(`<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="${f.c}" opacity=".9"/>`);
    else if(f.f === 'chemin') L.push(`<path d="${esc(f.d)}" fill="none" stroke="${f.c}" stroke-width="1.4" stroke-linecap="round"/>`);
    else if(!nu) L.push(`<text x="${f.x}" y="${f.y}" fill="${f.c}" font-size="6" font-family="${ff}">${esc(f.t)}</text>`); });
  const etiq = (x, y, t, n) => { if(!t || nu) return ''; const w = String(t).length * n * .3 + 2; x = Math.max(w, Math.min(W - w, x)); return `<text x="${x}" y="${y}" fill="#fff" font-size="${n}" text-anchor="middle" font-family="${ff}" paint-order="stroke" stroke="#0009" stroke-width="1.1">${esc(t)}</text>`; };
  A.objets.forEach(b => { let f;
    if(b.forme === 'rect') f = `<rect x="${b.x - 4}" y="${b.y - 3}" width="8" height="6" rx="1" fill="${b.c}" stroke="#fff" stroke-width=".6"/>`;
    else if(b.forme === 'etoile') f = `<path d="M${b.x} ${b.y - 5} L${b.x + 1.6} ${b.y - 1.5} L${b.x + 5} ${b.y - 1.2} L${b.x + 2.4} ${b.y + 1.2} L${b.x + 3.2} ${b.y + 5} L${b.x} ${b.y + 3} L${b.x - 3.2} ${b.y + 5} L${b.x - 2.4} ${b.y + 1.2} L${b.x - 5} ${b.y - 1.2} L${b.x - 1.6} ${b.y - 1.5} Z" fill="${b.c}" stroke="#fff" stroke-width=".5"/>`;
    else f = `<circle cx="${b.x}" cy="${b.y}" r="3.6" fill="${b.c}" stroke="#fff" stroke-width=".6"/>`;
    L.push(f + etiq(b.x, b.y - 6.5, b.nom, 4.6)); });
  A.persos.forEach(p => { L.push(`<g transform="translate(${p.x} ${p.y})"><circle cx="0" cy="-19" r="4.2" fill="${p.c}"/><path d="M-6 0 Q-6 -14 0 -14 Q6 -14 6 0 Z" fill="${p.c}"/>${etiq(0, -25.5, p.nom, 5)}</g>`); });
  L.push('</svg>'); return L.join(''); }
const url = (A, marque, nu) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(A, marque, nu));
/* le croquis du code seul (l'IA n'a pas répondu) : des couleurs d'après le texte, les personnages présents, les objets nommés, un petit titre */
const OBJETS = [['porte', 'rect', '#8a5a2b'], ['heurtoir', 'cercle', '#d4a73a'], ['hibou', 'cercle', '#b88a4a'], ['clé', 'etoile', '#f3c34a'], ['cle', 'etoile', '#f3c34a'], ['livre', 'rect', '#7a3b2e'],
  ['grimoire', 'rect', '#5b3b7a'], ['parchemin', 'rect', '#e8d6a8'], ['chapeau', 'cercle', '#6b4aa0'], ['bougie', 'etoile', '#ffd56b'], ['escalier', 'rect', '#9a9a8a'], ['coffre', 'rect', '#8a5a2b'],
  ['cadenas', 'rect', '#d4a73a'], ['horloge', 'cercle', '#c9b48a'], ['lettre', 'rect', '#f1e6c8'], ['carte', 'rect', '#e8d6a8'], ['pochette', 'rect', '#c99a3c'], ['portrait', 'rect', '#a07850'],
  ['chaudron', 'cercle', '#3b3b3b'], ['soleil', 'cercle', '#ffb347'], ['lune', 'cercle', '#e6e6c8'], ['étoile', 'etoile', '#fff3a0'], ['gâteau', 'cercle', '#f0a0b0'], ['téléphone', 'rect', '#333'],
  ['photo', 'rect', '#d8d8d8'], ['tableau', 'rect', '#a07850'], ['fenêtre', 'rect', '#9fc4e8'], ['arbre', 'cercle', '#3f7a3a'], ['table', 'rect', '#7a5a3a'], ['bureau', 'rect', '#7a5a3a']];
function hache(s){ let h = 0; s = String(s || ''); for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
const hsl = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
function auto(d){ d = d || {}; const t = String(d.description || d.titre || ''), h = hache(t + '|' + (d.titre || '')), nuit = /nuit|soir|sombre|lune|crépuscule|bougie/i.test(t), jour = /soleil|jour|matin|lumière dorée|été/i.test(t);
  const teinte = nuit ? 220 + h % 40 : jour ? 30 + h % 30 : h % 360, fond = hsl(teinte, 30, nuit ? 18 : 30), sol = hsl((teinte + 20) % 360, 25, nuit ? 26 : 38);
  const formes = [], n = 2 + h % 3; for(let i = 0; i < n; i++){ const x = 10 + ((h >> (i * 3)) % 130), hh = 25 + ((h >> (i * 5)) % 35); formes.push({f: 'rect', x, y: 70 - hh, l: 10 + (h >> i) % 18, h: hh, c: hsl((teinte + 40 * (i + 1)) % 360, 22, nuit ? 30 : 45)}); }
  if(nuit) formes.push({f: 'cercle', x: 130, y: 16, r: 6, c: '#e6e6c8'}); else if(jour) formes.push({f: 'cercle', x: 132, y: 16, r: 7, c: '#ffcf6b'});
  const objets = [], vu = new Set(), bas = t.toLowerCase(); OBJETS.forEach(([m, fo, c]) => { if(objets.length < 3 && !vu.has(fo + m) && bas.includes(m)){ vu.add(fo + m); objets.push({nom: m, forme: fo, c, x: 40 + objets.length * 40, y: 52}); } });
  const P = (Array.isArray(d.personnages) ? d.personnages : []).slice(0, 3), persos = P.map((nom, i) => ({nom: String(nom).split(/\s+/)[0], c: hsl((hache(nom) % 360), 45, 70), x: 30 + i * (100 / Math.max(1, P.length - 1 || 1)), y: 76}));
  return norm({fond, sol, formes, objets, persos, titre: d.court || '', auto: true}); }
/* un aperçu de vidéo fait par le code seul (l'IA n'a pas répondu) : un plan par texte, le même décor, les répliques en sous-titres */
function apercuAuto(d, D){ const A = auto(d), T = Array.isArray(d.texte) && d.texte.length ? d.texte : [{passe: d.description || '', dit: ''}], n = Array.isArray(D) && D.length ? D.length : T.length;
  return {plans: Array.from({length: n}, (_, k) => { const x = T[k] || T[T.length - 1] || {}; return {du: (D || [])[k] || 2, fond: A.fond, sol: A.sol, formes: A.formes, objets: A.objets.map(b => Object.assign({apparait: .3}, b)),
    persos: A.persos.map((p, i) => Object.assign({}, p, {vers: [Math.min(150, p.x + 12 - i * 6), p.y]})), zoom: 1.1, dit: txt(x.dit, 200), passe: txt(x.passe, 200)}; }), auto: true}; }
window.Croquis = {version: 115, W, H, norm, ok, svg, url, auto, apercuAuto};
})();
