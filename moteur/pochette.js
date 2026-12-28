/* V109 (points 20 et 21, Luc : « La pochette à découverte, sera un logo pochette. Et quand on l'ouvre, c'est une fenêtre qui s'ouvre […] ce sont tous les éléments des énigmes
   qui sont rajoutés ensemble […] Et l'énigme finale fonctionnera avec toute cette pochette […] une question qui imbrique tous les éléments […] dans les couleurs du thème du jeu,
   le fond qu'on utilise […] une pochette qui ressemble de style à la pochette Windows, de sa forme ») : partagé par le moteur et l'atelier (window.Pochette).
   - j.pochette (le réglage du jeu) : {on, couleur ('auto' ou #rrggbb), logo {x, y, taille, cache}, titre, vide, entree} ;
   - X.pochette (chaque énigme) : {on, texte, image, valeur, prend} : ce qu'elle apporte (texte, image : sinon son résultat), sa valeur (sinon sa bonne réponse),
     ce que l'énigme finale lui prend (« le 2e chiffre », « la 1re lettre », « tout ») ;
   - X.finale = {auto} : l'énigme finale ; sa bonne réponse se calcule (une part de chaque énigme, dans l'ordre), toujours modifiable (auto : false) ;
   - un élément image d'un tableau : e.pochette = true (elle quitte la page) ou 'copie' (elle y reste aussi) : le joueur la prend (deux touchers, ou glissée jusqu'au logo : V124.213). */
(function(){
'use strict';
const txt = (v, d) => typeof v === 'string' ? v : (d || '');
const JEU0 = {on: true, couleur: 'auto', logo: {x: null, y: null, taille: 40, cache: false, bloque: true}, titre: 'La pochette à découverte', vide: 'Rien encore : ce que tu prends viendra ici.',
  entree: 'Énigme {n} · {titre} :', tableau: 'Pris dans « {page} »', indice: 'Indice {n} · {page}', ouvrir: 'Ouvrir la pochette', geste: 'Touche-la deux fois, ou glisse-la jusqu’à la pochette.'};
/* V110 (Luc, 15/12 : « la pochette cachait le titre […] elle ne doit rien cacher : une place libre par défaut, plus discrète ») : logo.x / logo.y vides : sa place se trouve toute seule
   (un coin libre, sans rien recouvrir) ; posée par Luc (glissée dans l'aperçu) : elle n'en bouge plus. logo.bloque : fixe à l'écran (true) ou posée dans la page (elle défile avec).
   L'ancienne place proposée (88 %, 4 %, 54 px) redevient « libre ». Une page peut avoir son réglage à elle (p.pochette, propre : true) : pourPage */
function normJeu(o){ o = o && typeof o === 'object' ? o : {}; const l = o.logo && typeof o.logo === 'object' ? o.logo : {}, n = (v, a, b, d) => { const k = +v; return isFinite(k) && v !== '' && v != null ? Math.max(a, Math.min(b, Math.round(k*10)/10)) : d; };
  const ancien = +l.x === 88 && +l.y === 4, x = ancien ? null : n(l.x, 0, 100, null), y = ancien ? null : n(l.y, 0, 100, null), libre = x === null || y === null;
  return {on: o.on !== false, couleur: /^#[0-9a-f]{6}$/i.test(o.couleur || '') ? o.couleur : 'auto', logo: {x: libre ? null : x, y: libre ? null : y, taille: n(ancien && +l.taille === 54 ? null : l.taille, 24, 120, JEU0.logo.taille), cache: !!l.cache, bloque: l.bloque !== false},
    titre: txt(o.titre, JEU0.titre), vide: txt(o.vide, JEU0.vide), entree: txt(o.entree, JEU0.entree), tableau: txt(o.tableau, JEU0.tableau), indice: txt(o.indice, JEU0.indice), ouvrir: txt(o.ouvrir, JEU0.ouvrir), geste: txt(o.geste, JEU0.geste)}; }
function pourPage(o, p){ const P = p && p.pochette && typeof p.pochette === 'object' && p.pochette.propre ? p.pochette : null; if(!P) return normJeu(o);
  const J = o && typeof o === 'object' ? o : {}; return normJeu(Object.assign({}, J, {couleur: P.couleur || J.couleur, logo: Object.assign({}, J.logo || {}, P.logo || {})})); }
function normX(c){ c = c && typeof c === 'object' ? c : {}; return {on: c.on !== false, texte: txt(c.texte), image: txt(c.image), valeur: txt(c.valeur), prend: txt(c.prend)}; }
const estFinale = X => !!(X && X.finale && typeof X.finale === 'object');
/* le résultat d'une énigme : ce que la pochette montre (texte, image, images) et sa valeur (pour l'énigme finale) */
function resultat(X, gens){ X = X || {}; const P = normX(X.pochette), R = X.reponse || {}, m = X.modele || 'simple';
  let texte = '', image = '', images = [], valeur = '';
  const a0 = Array.isArray(R.acceptes) && typeof R.acceptes[0] === 'string' ? R.acceptes[0] : '';
  if(m === 'cartes'){ const L = (X.cartes && X.cartes.liste) || [], c = L.find(z => z.id === R.bonne); if(c){ texte = 'La carte désignée : ' + (c.nom || ''); image = c.photo || ''; valeur = c.nom || ''; } }
  else if(m === 'ordre'){ const O = X.ordre || {}, L = Array.isArray(O.liste) ? O.liste : [];
    if(O.sorte === 'puzzle'){ texte = 'Le puzzle reconstitué'; image = O.photo || ''; }
    else if(L.some(z => z.photo)){ texte = 'Les cases remises dans l’ordre'; images = L.map(z => z.photo).filter(Boolean); }
    else { texte = 'Dans l’ordre : ' + L.map(z => z.texte || '').filter(Boolean).join(' · '); }
    valeur = L.map(z => z.num || '').join(''); }
  else if(m === 'plan'){ const pe = (X.personnages || []).find(z => z.id === R.qui), h = Array.isArray(X.heures) ? X.heures[+R.quand] : ''; texte = 'Le coupable : ' + (pe ? pe.nom : '') + (h ? ', à ' + h : ''); valeur = pe ? pe.nom : ''; image = pe ? pe.photo || '' : ''; }
  else if(m === 'grille'){ texte = 'Le plateau est traversé.'; }
  else { const cl = R.clavier; texte = (cl === 'lettres' ? 'Le mot trouvé : ' : cl === 'chiffres' || cl === 'molettes' ? 'Le code : ' : 'La réponse : ') + a0; valeur = a0; }
  if(!image && !images.length && X.photo) image = X.photo;   // la photo de l'énigme
  return {texte: P.texte.trim() || texte, image: P.image || image, images: P.image ? [] : images, valeur: P.valeur.trim() || valeur, auto: {texte, valeur}}; }
/* ce que l'énigme finale prend d'une valeur : « le 2e chiffre », « la 1re lettre », « le dernier chiffre », « tout » */
function partDe(v, prend){ v = String(v || ''); const p = String(prend || '').toLowerCase().trim(); if(!p || /tout|entier|complet/.test(p)) return v;
  const chif = /chiffre/.test(p), lett = /lettre/.test(p), L = [...(chif ? v.replace(/\D/g, '') : lett ? v.replace(/[^\p{L}]/gu, '') : v.replace(/\s/g, ''))];
  if(/dernier|derni[eè]re/.test(p)) return L[L.length - 1] || '';
  if(/premier|premi[eè]re/.test(p)) return L[0] || '';
  const m = /(\d+)/.exec(p); if(m) return L[+m[1] - 1] || '';
  return v; }
/* les énigmes du jeu (dans l'ordre des pages) : pour la pochette et l'énigme finale */
function enigmesDe(pages, norm){ const L = []; (pages || []).forEach(p => { if(!p || p.type !== 'enigme' || !p.enigme || p.cote || p.hors) return; const X = norm ? norm(p.enigme) : p.enigme; L.push({p, X, finale: estFinale(X)}); }); return L; }
const prendDe = X => { const P = normX(X && X.pochette); if(P.prend.trim()) return P.prend; return /\d/.test(resultat(X).valeur) ? 'le 1er chiffre' : 'la 1re lettre'; };   // sinon : le 1er chiffre (ou la 1re lettre)
function reponseFinale(pages, norm){ return enigmesDe(pages, norm).filter(z => !z.finale && normX(z.X.pochette).on).map(z => partDe(resultat(z.X).valeur, prendDe(z.X))).join(''); }
/* les entrées de la pochette : une par énigme résolue (dans l'ordre du jeu), puis les photos des tableaux vus marquées « va dans la pochette » */
function entrees(pages, etat, cfg, norm, objets){ const T = new Set(etat.trouves || []), V = new Set(etat.pris || []), E = [], c = normJeu(cfg); let n = 0;
  enigmesDe(pages, norm).forEach(z => { if(z.finale) return; n++; if(!T.has(z.p.id) || !normX(z.X.pochette).on) return; const r = resultat(z.X);
    E.push({cle: 'q:' + z.p.id, tete: c.entree.replace(/\{n\}/g, n).replace(/\{titre\}/g, z.X.titre || z.p.nom || ''), texte: r.texte, image: r.image, images: r.images}); });
  (pages || []).forEach(p => { if(!p) return; (p.elements || []).forEach(e => { if(e.boite && e.gain && (etat.boites || {})[e.id]) E.push({cle: 'g:' + e.id, tete: '🎁 Gagné dans « ' + (p.nom || '') + ' »', texte: e.gain, image: (Array.isArray(e.gainIm) && e.gainIm[0]) || '', images: Array.isArray(e.gainIm) ? e.gainIm.slice(1) : []}); if(e.type === 'image' && (e.pochette || e.pochAuto) && e.image && V.has(e.id)) E.push({cle: 'e:' + e.id, tete: c.tableau.replace(/\{page\}/g, p.nom || ''), texte: e.expl || e.nom || '', image: e.image, images: []}); }); });
  (pages || []).forEach(p => { const L = p && (etat.indices || {})[p.id], X0 = L && L.length ? (p.type === 'enigme' ? p.enigme : p.ind) : null; if(!X0) return; const X = norm ? norm(X0) : X0, IW = (X.fenP || {}).indices || [], im = k => { const e = ((IW[k] || {}).elements || []).find(z => z.type === 'image' && (z.presente || z.photo360 || z.image)); return e ? e.presente || e.photo360 || e.image : ''; }, pl = (X.indices || []).map((t, k) => k).filter(k => String(X.indices[k] || '').trim() || im(k));   // V124.232 (Luc : « il y aura dans la pochette l'indice 1, l'indice 2, l'indice 3 »)
    pl.forEach((k, n) => { if(L.includes(k)) E.push({cle: 'i:' + p.id + ':' + k, tete: c.indice.replace(/\{n\}/g, n + 1).replace(/\{page\}/g, p.nom || ''), texte: String(X.indices[k] || ''), image: im(k), images: [], fen: {page: p.id, k, n: n + 1}}); }); });
  (pages || []).forEach(p => { const X0 = p && (etat.sols || {})[p.id] ? (p.type === 'enigme' ? p.enigme : p.ind) : null, W = X0 && (X0.fenP || {}).solution, t = q => String((((W || {}).elements || []).find(e => e.role === q) || {}).texte || '').trim(); if(!W || !(t('texte') || t('explique') || (W.elements || []).some(e => e.type === 'image' && e.role !== 'portrait' && e.image))) return;   // V124.437
    E.push({cle: 's:' + p.id, tete: (t('titre') || 'La solution') + ' · ' + (p.nom || ''), texte: t('texte') || t('par'), image: (((W.elements || []).find(e => e.role === 'portrait') || {}).image) || '', images: [], fen: {page: p.id, k: 'sol', n: 0}}); });
  (etat.photos || []).forEach(f => { const O = f.ix && (objets || {})[f.ix]; if(O && O.image){ E.push({cle: 'ph:' + f.id, tete: '🖐 ' + (O.nom || f.indice || 'Un objet'), texte: (O.texte || f.texte || '') + (O.glb ? (O.texte || f.texte ? ' ' : '') + '↻ Le regarder de près' : ''), image: O.image, images: [], objet: f.ix}); return; } E.push({cle: 'ph:' + f.id, tete: f.indice ? '🔎 ' + f.indice : '📷 Ta photo' + (f.page ? ' · ' + f.page : ''), texte: f.indice ? (f.texte || '') + (f.page ? (f.texte ? ' · ' : '') + f.page : '') : f.quand ? 'Prise à ' + f.quand : '', image: 'ph:' + f.id, images: []}); });   // V123.83 : les photos prises dans un 360°
  return E; }
/* les couleurs : tirées du fond de la page (sa couleur moyenne), une teinte assortie un peu plus claire ou plus foncée, pour qu'elle se voie sans détonner */
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function rgbDe(s){ s = String(s || '').trim(); let m = /^#([0-9a-f]{6})$/i.exec(s); if(m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  m = /^#([0-9a-f]{3})$/i.exec(s); if(m) return [...m[1]].map(h => parseInt(h + h, 16)); m = /rgba?\(([^)]+)\)/.exec(s); if(m){ const a = m[1].split(',').map(parseFloat); return a.slice(0, 3); } return null; }
function hsl([r, g, b]){ r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), mi = Math.min(r, g, b), l = (M + mi)/2; let h = 0, s = 0;
  if(M !== mi){ const d = M - mi; s = l > .5 ? d/(2 - M - mi) : d/(M + mi); h = M === r ? (g - b)/d + (g < b ? 6 : 0) : M === g ? (b - r)/d + 2 : (r - g)/d + 4; h /= 6; } return [h, s, l]; }
function rgb([h, s, l]){ if(!s) return [l*255, l*255, l*255]; const q = l < .5 ? l*(1 + s) : l + s - l*s, p = 2*l - q, f = t => { t = (t + 1) % 1; return t < 1/6 ? p + (q - p)*6*t : t < .5 ? q : t < 2/3 ? p + (q - p)*(2/3 - t)*6 : p; };
  return [f(h + 1/3)*255, f(h)*255, f(h - 1/3)*255]; }
function couleurs(base, choisie){ const c = rgbDe(choisie) || rgbDe(base) || [60, 80, 70], [h, s0, l0] = hsl(c), choix = !!rgbDe(choisie);
  const s = choix ? s0 : Math.max(.18, Math.min(.62, s0*1.05)), sombre = l0 < .5, l = choix ? l0 : sombre ? Math.min(.78, l0 + .3) : Math.max(.24, l0 - .3);
  const face = hex(rgb([h, s, l])), dos = hex(rgb([h, s, Math.max(.08, l - .1)])), trait = hex(rgb([h, Math.min(.7, s + .05), Math.max(.06, l - .3)])), feuille = hex(rgb([h, .12, .95]));
  return {face, dos, trait, feuille, pastille: l > .55 ? '#7a2d1f' : '#f3c34a', pastilleTxt: l > .55 ? '#fff' : '#2b1d05', base: hex(c)}; }
/* la couleur moyenne d'une image (un petit canvas) : null si on ne peut pas la lire */
function moyenne(src){ return new Promise(ok => { if(!src){ ok(null); return; } const i = new Image(); i.crossOrigin = 'anonymous';
  i.onload = () => { try{ const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 12, 12); const d = x.getImageData(0, 0, 12, 12).data; let r = 0, g = 0, b = 0, n = 0;
    for(let k = 0; k < d.length; k += 4){ r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; } ok(hex([r/n, g/n, b/n])); }catch(e){ ok(null); } }; i.onerror = () => ok(null); i.src = src; }); }
/* le logo : un petit dossier à onglet, la forme d'une pochette de Windows (dos avec son onglet, une feuille qui dépasse, la face devant) */
function logo(C){ return `<svg viewBox="0 0 64 52" aria-hidden="true" focusable="false"><path d="M3 9a4 4 0 0 1 4-4h15.5a3 3 0 0 1 2.2 1l4.6 5H57a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="${C.dos}" stroke="${C.trait}" stroke-width="1.6"/>`
  + `<rect x="9" y="12.5" width="43" height="22" rx="1.5" fill="${C.feuille}" stroke="${C.trait}" stroke-width=".8" opacity=".95"/><path d="M14 18h26M14 22.5h20" stroke="${C.trait}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>`
  + `<path d="M3 21.5a3.5 3.5 0 0 1 3.5-3.5H57.5a3.5 3.5 0 0 1 3.5 3.5V44a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="${C.face}" stroke="${C.trait}" stroke-width="1.6"/><path d="M5 22h54" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></svg>`; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let css = false;
function style(){ if(css) return; css = true; const s = document.createElement('style'); s.textContent = `
.poch-el{position:absolute;inset:0;display:grid;place-items:center;filter:drop-shadow(0 3px 5px rgba(0,0,0,.4));transition:transform .18s,filter .18s}
.poch-el > svg,.poch-el > img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
.poch-el .poch-n{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:var(--pn,#f3c34a);color:var(--pt,#2b1d05);font:700 13px/22px Inter,system-ui,sans-serif;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.4)}
body:not(.edition) .el.poche{cursor:pointer;-webkit-tap-highlight-color:transparent}body:not(.edition) .el.poche:hover > .poch-el{transform:scale(1.05)}body:not(.edition) .el.poche:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:10px}
.poch-el.vise{transform:scale(1.28)!important;filter:drop-shadow(0 0 12px #ffe08a)}
.poch-el.recoit{animation:poch-recoit .9s cubic-bezier(.3,1.6,.5,1)}
@keyframes poch-recoit{0%{transform:scale(1)}35%{transform:scale(1.28) rotate(-6deg)}70%{transform:scale(.94)}100%{transform:scale(1)}}
.poch-vole{position:fixed;z-index:8001;width:26px;height:20px;border-radius:3px;background:#fffdf5;box-shadow:0 2px 8px rgba(0,0,0,.4);pointer-events:none}
.poch-fen{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:max(14px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom));background:rgba(4,8,7,.72);font:15px/1.5 Inter,system-ui,sans-serif}
.poch-boite{position:relative;width:min(560px,100%);max-height:100%;overflow:auto;scrollbar-width:none;border-radius:18px;background:var(--pf,#14211e);color:#f4eee2;border:2px solid var(--pb,#7cc4b0);box-shadow:0 20px 50px rgba(0,0,0,.5);padding:18px 16px 16px}
.poch-boite::-webkit-scrollbar{display:none}
.poch-boite h2{display:flex;align-items:center;gap:10px;margin:0 34px 12px 0;font:700 22px/1.2 "Cormorant Garamond",Georgia,serif}
.poch-boite h2 svg,.poch-boite h2 img{width:42px;height:auto;flex:none}
.poch-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:inherit;font-size:18px;cursor:pointer}
.poch-vide{margin:6px 0;opacity:.8;font-style:italic}
.poch-e{display:flex;gap:12px;align-items:center;width:100%;margin:0 0 8px;padding:9px;border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font:inherit;text-align:left;cursor:zoom-in}
.poch-e img{width:68px;height:52px;object-fit:cover;border-radius:7px;flex:none;background:#0004}
.poch-e .poch-imgs{display:flex;gap:3px;flex:none}.poch-e .poch-imgs img{width:34px;height:34px}
.poch-e b{display:block;font-size:13px;opacity:.85;font-weight:700}
.poch-e span.poch-t{display:block;font-size:16px;font-weight:600;overflow-wrap:anywhere}
.poch-e.nouv{border-color:var(--pb,#7cc4b0);box-shadow:0 0 0 2px var(--pb,#7cc4b0) inset}
.poch-gens{cursor:pointer;background:rgba(255,255,255,.1)}.poch-tete{display:block;flex:none;width:62px;height:62px;border-radius:50%;background:#0004 50% 3%/215% auto no-repeat}.poch-vis{display:flex;flex:none}.poch-vis .poch-tete{width:40px;height:40px;margin-left:-12px;border:2px solid var(--pf,#14211e)}.poch-vis .poch-tete:first-child{margin-left:0}.poch-ret{width:36px;height:36px;flex:none;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:inherit;font-size:24px;line-height:1;cursor:pointer}
.poch-p{display:grid;grid-template-columns:62px 1fr 46px;gap:4px 12px;align-items:center;margin:0 0 9px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);border-left:4px solid var(--pc)}.poch-p b{font:700 20px/1.1 "Cormorant Garamond",Georgia,serif}.poch-p small{display:block;font-size:12.500px;opacity:.75;line-height:1.3}.poch-p p{grid-column:1/-1;margin:5px 0 0;font-size:15px;line-height:1.42}.poch-li{grid-column:1/-1;justify-self:start;border:0;background:none;color:inherit;font:inherit;font-size:13.500px;opacity:.75;text-decoration:underline;text-underline-offset:3px;padding:4px 0;cursor:pointer}.poch-ec{width:46px;height:46px;border:0;border-radius:50%;background:var(--pb,#7cc4b0);color:#10201b;font-size:17px;cursor:pointer}
.poch-g{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.88);color:#fff;font:16px/1.5 Inter,system-ui,sans-serif;text-align:center;cursor:zoom-out}
.poch-g img{max-width:100%;max-height:72vh;border-radius:10px}.poch-g .poch-imgs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.poch-g .poch-imgs img{max-width:44vw;max-height:36vh}
.poch-g p{margin:10px 0 0;font-size:18px}
@media (prefers-reduced-motion:reduce){.poch-el.recoit{animation:none}}`; document.head.appendChild(s); }
/* la fenêtre « La pochette à découverte » ; o : {cfg, entrees, couleurs, src(id) → l'adresse d'une image, nouv : clés nouvelles, fermer} */
function ouvrir(o){ style(); fermer(); const c = normJeu(o.cfg), C = o.couleurs || couleurs(), N = new Set(o.nouv || []), src = id => (o.src && o.src(id)) || '';
  const f = document.createElement('div'); f.className = 'poch-fen'; f.style.setProperty('--pb', C.face); f.style.setProperty('--pf', hex(rgb((h => [h[0], Math.min(.35, h[1]), .11])(hsl(rgbDe(C.trait) || [20, 30, 28])))));
  const im = (id, cl) => src(id) && !/\.(mp4|webm|mov)(\?|$)/i.test(src(id)) ? `<img src="${esc(src(id))}" alt=""${cl ? ` class="${cl}"` : ''}>` : '';
  f.innerHTML = `<div class="poch-boite" role="dialog" aria-modal="true" aria-label="${esc(c.titre)}"><button type="button" class="poch-x" aria-label="Fermer">✕</button><h2>${o.dessin || logo(C)}<span>${esc(c.titre)}</span></h2>${(o.persos || []).length ? `<button type="button" class="poch-e poch-gens"><span class="poch-vis">${o.persos.slice(0, 4).map(p => `<i class="poch-tete" style="background-image:url('${esc(src(p.photo))}')"></i>`).join('')}</span><span><b>Les personnages</b><span class="poch-t">Les revoir, les réécouter</span></span></button>` : ''}`
    + (o.entrees.length ? o.entrees.map((e, i) => `<button type="button" class="poch-e${N.has(e.cle) ? ' nouv' : ''}" data-i="${i}">${e.images && e.images.length ? `<span class="poch-imgs">${e.images.slice(0, 4).map(x => im(x)).join('')}</span>` : im(e.image)}<span><b>${esc(e.tete)}</b><span class="poch-t">${esc(e.texte)}</span></span></button>`).join('')
      : `<p class="poch-vide">${esc(c.vide)}</p>`) + '</div>';
  /* V124.269 (Luc, 23/12 : « dans les pochettes, il y a l'accès aux personnages. Et quand on referme l'accès au personnage et la pochette, on retombe dans la page dans laquelle on était ») : dans la même fenêtre, sans quitter la page */
  const vis = id => src(id) ? `<i class="poch-tete" style="background-image:url('${esc(src(id))}')"></i>` : '<i class="poch-tete"></i>', B0 = f.querySelector('.poch-boite'), h0 = B0.innerHTML, chut = () => { if(o.taire) o.taire(); B0.querySelectorAll('.poch-ec').forEach(x => { x.textContent = '▶'; x.classList.remove('joue'); }); }, gens = () => { B0.innerHTML = `<button type="button" class="poch-x" aria-label="Fermer">✕</button><h2><button type="button" class="poch-ret" aria-label="Revenir à la pochette">‹</button><span>Les personnages</span></h2>` + o.persos.map((p, i) => `<div class="poch-p" style="--pc:${esc(p.couleur || C.face)}">${vis(p.photo)}<div><b>${esc(p.nom)}</b><small>${esc(p.role || '')}</small></div>${o.ecouter && (p.enreg || p.histoire) ? `<button type="button" class="poch-ec" data-ec="${i}" aria-label="Écouter ${esc(p.nom)}">▶</button>` : ''}<p>${esc(p.resume || p.histoire || '')}</p>${p.histoire && p.resume ? `<button type="button" class="poch-li" data-li="${i}">Lire sa présentation</button>` : ''}</div>`).join(''); B0.scrollTop = 0; }; f._chut = chut;
  f.addEventListener('click', ev => { if(ev.target.closest('.poch-gens')){ gens(); return; } { const l = ev.target.closest('.poch-li'); if(l){ l.previousElementSibling.textContent = o.persos[+l.dataset.li].histoire; l.remove(); return; } } if(ev.target.closest('.poch-ret')){ chut(); B0.innerHTML = h0; return; } { const t = ev.target.closest('.poch-ec'); if(t){ const joue = t.classList.contains('joue'); chut(); if(!joue){ t.textContent = '❚❚'; t.classList.add('joue'); o.ecouter(o.persos[+t.dataset.ec], () => { t.textContent = '▶'; t.classList.remove('joue'); }); } return; } }
    if(ev.target === f || ev.target.closest('.poch-x')){ fermer(); return; } const b = ev.target.closest('.poch-e'); if(!b) return; const e = o.entrees[+b.dataset.i]; if(!e) return; if(e.fen && o.fenetre){ fermer(); o.fenetre(e.fen); return; } if(o.voir && o.voir(e)) return;   // V124.232 : un indice : sa fenêtre se rouvre
    const g = document.createElement('div'); g.className = 'poch-g'; g.setAttribute('role', 'dialog'); g.innerHTML = (e.images && e.images.length ? `<div class="poch-imgs">${e.images.map(x => im(x)).join('')}</div>` : im(e.image)) + `<p><b>${esc(e.tete)}</b><br>${esc(e.texte)}</p>`;
    g.onclick = () => g.remove(); document.body.appendChild(g); });
  document.body.appendChild(f); ouvert = f; ouvert._fin = o.fermer; setTimeout(() => { const x = f.querySelector('.poch-x'); if(x) x.focus({preventScroll: true}); }, 30); return f; }
let ouvert = null;
function fermer(){ document.querySelectorAll('.poch-g').forEach(g => g.remove()); if(ouvert){ if(ouvert._chut) try{ ouvert._chut(); }catch(e){} const fin = ouvert._fin; ouvert.remove(); ouvert = null; if(fin) try{ fin(); }catch(e){} } }
addEventListener('keydown', e => { if(e.key === 'Escape'){ const g = document.querySelector('.poch-g'); if(g){ g.remove(); return; } if(ouvert) fermer(); } });
window.Pochette = {version: 116, JEU0, normJeu, pourPage, normX, estFinale, resultat, partDe, prendDe, enigmesDe, reponseFinale, entrees, couleurs, moyenne, logo, ouvrir, fermer, style, rgbDe, ouverte: () => !!ouvert};
})();
