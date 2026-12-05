/* L'atelier des jeux interactifs (V12 ; demandé par Luc le 05/12/2026).
   C'est l'outil, pas un jeu. Deux étages bien séparés :
   - les galeries (le stock de l'atelier, pour tous les jeux) : photos et dessins, personnages, voix, énigmes ;
   - les jeux : chacun a ses pages (l'accueil, puis les tableaux 1, 2, 3…) ; chaque page a ses éléments (images, textes, touches),
     avec une mise en page pour le téléphone et une pour l'ordinateur (place, taille, ordre, montré ou non) ; chaque touche a une fonction.
   Le menu ☰ : les jeux (＋ Nouveau jeu), puis les galeries. À droite : La page, Le jeu.
   La page (V12, Luc le 05/12 : « que ce soit plus intuitif ») : un onglet par sorte d'élément (Images, Titres, Textes, Touches),
   accroché à son cadre ; chaque élément est une carte qui s'ouvre, ses réglages dedans.
   Tout est dans atelier/atelier.json (format 3) ; les photos dans atelier/images/. « Mettre ce jeu en ligne » crée le jeu fini
   à son propre lien : jeux/<nom>/ (copie de moteur/index.html, projet.json, manifeste, icônes, ses photos), en un seul envoi.
   Les joueurs n'ont que ce lien. Les envois se font avec la clé que Luc a créée lui-même, gardée seulement sur son appareil.
   Le travail se garde tout seul (V11) : sur l'appareil à chaque changement, et, avec la clé, sur GitHub dans la branche
   atelier-travail (un seul commit, remplacé à chaque fois : le site n'est pas reconstruit). « Sauvegarder » garde une copie
   datée (atelier/sauvegardes/AAAA-MM-JJ_HHhMM.json sur le site ; sur l'appareil sans clé). ↶ ↷ : annuler, refaire. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SITE = 'https://jeu-interactif.github.io/';
const DEPOT = 'jeu-interactif/jeu-interactif.github.io', FICHIER = 'atelier/atelier.json';
const MOI = {name: 'LucMareel', email: '203576876+LucMareel@users.noreply.github.com'};   // jamais l'adresse personnelle
const K_CLE = 'atelier-cle', K_BROUILLON = 'atelier-brouillon', K_COURANT = 'atelier-courant', K_SAUVEGARDES = 'atelier-sauvegardes', K_VU = 'atelier-vu';
const BRANCHE = 'atelier-travail', SAUVEGARDES = 'atelier/sauvegardes/';
const AVANT_V11 = '2026-12-05T00:00:00.000Z';   // le travail gardé par la V10 n'a pas de date : il date d'avant la V11
const REGLAGES_DEPART = {heure: '18h', penombre: 'va-et-vient', nuages: 'quelques', brume: 'legere', hiboux: 'quelques', perche: true};
const DEFAUT = {   // l'atelier de départ : aucun jeu ; dans les galeries, le manoir dessiné par Claude
  format: 3, enregistre: null, modifie: null, jeux: [],
  images: [{id: 'manoir-crepuscule', nom: 'Le manoir au crépuscule', type: 'dessin', base: 'manoir', reglages: Object.assign({}, REGLAGES_DEPART)}],
  personnages: [], enigmes: [], tableaux: [], voix: {retenues: []}, idees: ''
};
const REGLAGES = [
  ['heure', "L'heure", [['17h', '17 h'], ['18h', '18 h'], ['19h', '19 h'], ['nuit', 'Nuit']]],
  ['penombre', 'La pénombre', [['va-et-vient', 'Va et vient'], ['fixe', 'Ne bouge pas']]],
  ['nuages', 'Les nuages', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['brume', 'La brume', [['aucune', 'Aucune'], ['legere', 'Légère'], ['epaisse', 'Épaisse']]],
  ['hiboux', 'Les hiboux qui passent', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['perche', 'Le hibou sur la tour', [[true, 'Oui'], [false, 'Non']]]
];
const GALERIES = [['images', '🖼', 'Galerie photos'], ['persos', '🎭', 'Galerie des personnages'], ['voix', '🎙', 'Galerie des voix'], ['enigmes', '🗝', 'Galerie des énigmes'], ['tableaux', '🗂', 'Galerie des tableaux']];
const TYPES = {image: ['▣', 'Image'], titre: ['T', 'Titre'], texte: ['¶', 'Texte'], touche: ['◉', 'Touche']};
const DEF = {   // la place d'un nouvel élément, en % de l'écran ; la taille du texte pour un écran de 390 px (téléphone) ou 1280 px (ordinateur)
  image: {tel: {x: 5, y: 4, l: 90, h: 28}, pc: {x: 30, y: 8, l: 40, h: 42}},
  titre: {tel: {x: 5, y: 35, l: 90, h: 7, taille: 40}, pc: {x: 10, y: 54, l: 80, h: 10, taille: 60}},
  texte: {tel: {x: 5, y: 44, l: 90, h: 9, taille: 16}, pc: {x: 20, y: 66, l: 60, h: 8, taille: 20}},
  touche: {tel: {x: 5, y: 56, l: 90, h: 6.5, taille: 18}, pc: {x: 38, y: 78, l: 24, h: 8, taille: 20}}
};
const FONDS = ['#0b1513', '#000000', '#16213a', '#2b1d2e', '#33261a', '#e9e1d3'];
const COULEURS = ['#7cc4b0', '#e8b15a', '#d98a8a', '#9fa8e0', '#c9a6e0', '#a9c98a', '#e0c9a6'];
const FORMATS = {tel: [390, 844], pc: [1280, 800]};
const AUTRE = {tel: 'pc', pc: 'tel'}, NOM_FORMAT = {tel: 'téléphone', pc: 'ordinateur'};

let P = clone(DEFAUT), cle = '', VOIX = [], onglet = 'bienvenue', format = 'tel', mode = 'modifier';
const sel = {jeu: '', page: '', el: null, image: ''};
const apercuSrc = {}, vignettes = {};   // photos tout juste ajoutées (avant que le site soit à jour) ; vignettes des dessins
try{ cle = localStorage.getItem(K_CLE) || localStorage.getItem('valmont-atelier-cle') || ''; sel.jeu = localStorage.getItem(K_COURANT) || ''; }catch(e){}

function clone(o){ return JSON.parse(JSON.stringify(o)); }
const nouvelId = pre => pre + Date.now().toString(36) + Math.floor(Math.random()*1e4).toString(36);
const trouver = (liste, id) => (liste || []).find(x => x.id === id);
const tableau = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && x.id) : null;
const pageVide = nom => ({id: nouvelId('pg'), nom, fond: FONDS[0], elements: [], mises: {tel: {}, pc: {}}});

/* ---------- le fichier de l'atelier ---------- */
function normImage(x){
  return x.type === 'photo' ? {id: x.id, nom: x.nom || 'Photo', type: 'photo', fichier: x.fichier || 'images/' + x.id + '.jpg', sha: x.sha || null}
                            : {id: x.id, nom: x.nom || 'Dessin', type: 'dessin', base: x.base || 'manoir', reglages: Object.assign({}, REGLAGES_DEPART, x.reglages || {})};
}
function normPage(p){
  const m = p.mises || {};
  return {id: p.id || nouvelId('pg'), nom: p.nom || 'Tableau', fond: p.fond || FONDS[0], elements: tableau(p.elements) || [],
          mises: {tel: Object.assign({}, m.tel || {}), pc: Object.assign({}, m.pc || {})}};
}
function completer(p){
  const o = clone(DEFAUT);
  if(!p || typeof p !== 'object') return o;
  // les anciens ateliers (V8 et avant) contenaient l'essai « L'Héritage Valmont » : on n'en reprend rien
  if(p.format !== 3) return o;
  o.enregistre = p.enregistre || null; o.modifie = p.modifie || null; o.idees = typeof p.idees === 'string' ? p.idees : '';
  o.images = (tableau(p.images) || o.images).map(normImage);
  o.personnages = tableau(p.personnages) || [];
  o.enigmes = tableau(p.enigmes) || [];
  o.tableaux = (tableau(p.tableaux) || []).filter(t => t && t.page).map(t => ({id: t.id || nouvelId('t'), nom: t.nom || 'Tableau', depuis: t.depuis || '', page: normPage(t.page)}));
  o.voix = Object.assign({retenues: []}, p.voix || {}); if(!Array.isArray(o.voix.retenues)) o.voix.retenues = [];
  o.jeux = (tableau(p.jeux) || []).map(j => {
    const pages = (tableau(j.pages) || []).map(normPage);
    return {id: j.id, nom: j.nom || 'Jeu', personnages: Array.isArray(j.personnages) ? j.personnages.slice() : [], enigmes: Array.isArray(j.enigmes) ? j.enigmes.slice() : [],
            adresse: j.adresse || null, enLigne: j.enLigne || null, pages: pages.length ? pages : [pageVide('Accueil')],
            cote: (tableau(j.cote) || []).map(normPage)};
  });
  return o;
}
const jeuCourant = () => trouver(P.jeux, sel.jeu) || null;
const toutes = j => j.pages.concat(j.cote || []);   // les pages du jeu, puis celles mises de côté
const pageCourante = () => { const j = jeuCourant(); return j ? (trouver(toutes(j), sel.page) || j.pages[0]) : null; };
const elCourant = () => { const p = pageCourante(); return p && sel.el ? trouver(p.elements, sel.el) || null : null; };
function verifierSelection(){
  if(sel.jeu && !trouver(P.jeux, sel.jeu)) sel.jeu = '';
  const j = jeuCourant();
  if(!j){ sel.page = ''; sel.el = null; }
  else {
    if(!trouver(toutes(j), sel.page)) sel.page = j.pages[0].id;
    if(sel.el && !trouver(pageCourante().elements, sel.el)) sel.el = null;
  }
  if(!trouver(P.images, sel.image)) sel.image = (P.images[0] || {}).id || '';
  try{ localStorage.setItem(K_COURANT, sel.jeu); }catch(e){}
}
const genre = e => e.type === 'texte' ? (e.style === 'titre' ? 'titre' : 'texte') : e.type;
function mise(p, f, id){
  p.mises[f] = p.mises[f] || {};
  if(!p.mises[f][id]){ const e = trouver(p.elements, id); p.mises[f][id] = Object.assign({z: 0}, DEF[e ? genre(e) : 'texte'][f]); }
  return p.mises[f][id];
}
const zDe = (p, f, e) => { const m = mise(p, f, e.id); return (m.plein && e.type === 'image' ? 0 : 1000) + (+m.z || 0); };
const parOrdre = (p, f) => p.elements.slice().sort((a, b) => zDe(p, f, b) - zDe(p, f, a));

/* ---------- un jeu, tel que le moteur le montre ---------- */
function resoudre(j, enLigne){
  const imgs = {};
  (enLigne ? j.pages : toutes(j)).forEach(p => p.elements.forEach(e => {
    if(e.type !== 'image') return;
    const im = trouver(P.images, e.image); if(!im) return;
    imgs[im.id] = im.type === 'photo' ? {type: 'photo', nom: im.nom, src: enLigne ? 'images/' + im.id + '.jpg' : (apercuSrc[im.id] || im.fichier)}
                                      : {type: 'dessin', nom: im.nom, base: im.base, reglages: clone(im.reglages)};
  }));
  // dans l'aperçu, le moteur est dans moteur/ : les photos de l'atelier sont dans ../atelier/images/
  if(!enLigne) Object.values(imgs).forEach(im => { if(im.type === 'photo' && !/^data:/.test(im.src)) im.src = '../atelier/' + im.src; });
  // dans l'aperçu, les pages mises de côté sont là aussi (pour les modifier), mais le jeu ne passe pas par elles ; le jeu fini ne les a pas
  const pages = enLigne ? clone(j.pages) : clone(j.pages).concat(clone(j.cote || []).map(p => Object.assign(p, {cote: true})));
  return {nom: j.nom, pages, images: imgs,
          personnages: j.personnages.map(id => trouver(P.personnages, id)).filter(Boolean).map(p => ({id: p.id, nom: p.nom, affiche: p.affiche || '', role: p.role || '', couleur: p.couleur, voix: p.voix})),
          enigmes: j.enigmes.map(id => trouver(P.enigmes, id)).filter(Boolean).map(e => ({id: e.id, nom: e.nom, question: e.question || '', reponse: e.reponse || '', indice: e.indice || ''}))};
}

/* ---------- l'état : le travail se garde tout seul, à chaque changement (V11, demandé par Luc le 05/12) ---------- */
let tMsg = 0, messageJusqua = 0, ennuiEnvoi = '';
function etat(texte, cls){   // un message passager ; ensuite, l'état du travail revient
  const e = $('etat'); e.className = cls || ''; e.textContent = texte; e.title = '';
  const duree = cls === 'err' ? 9000 : cls === 'sale' ? 8000 : cls ? 4000 : 120000;
  messageJusqua = Date.now() + duree; clearTimeout(tMsg); tMsg = setTimeout(() => { messageJusqua = 0; montrerEtat(); }, duree);
}
function montrerEtat(){
  if(Date.now() < messageJusqua) return;
  const e = $('etat');
  if(cle && ennuiEnvoi){ e.className = 'sale'; e.textContent = 'Gardé ici · pas encore sur le site'; e.title = ennuiEnvoi; }
  else if(!P.modifie && !P.enregistre){ e.className = 'ok'; e.textContent = 'Ton atelier de départ'; e.title = ''; }
  else {
    e.className = 'ok'; e.textContent = 'Enregistré ✓';
    e.title = cle ? 'Ton travail est gardé à chaque changement, sur cet appareil et sur ton site.' : 'Ton travail est gardé à chaque changement, sur cet appareil. Avec ta clé GitHub, il irait aussi sur ton site.';
  }
}
const sansDates = o => JSON.stringify(Object.assign({}, o, {modifie: undefined, enregistre: undefined}));
const temps = o => o ? (Date.parse(o.modifie || o.enregistre || '') || 0) : -1;
function garderIci(){ try{ localStorage.setItem(K_BROUILLON, JSON.stringify(P)); return true; }catch(e){ etat('Cet appareil n\'a plus de place pour garder ton travail.', 'err'); return false; } }
const lireVu = () => { try{ return localStorage.getItem(K_VU) || ''; }catch(e){ return ''; } };   // le dernier travail envoyé (ou repris) sur le site par cet appareil
const marquerVu = m => { try{ localStorage.setItem(K_VU, m || ''); }catch(e){} };
let tApp = 0, dernier = '';
function changer(direct){
  const s = sansDates(P);
  if(s !== dernier){   // un vrai changement : gardé tout de suite sur l'appareil, puis envoyé sur le site
    dernier = s; P.modifie = new Date().toISOString();
    garderIci(); clearTimeout(tNote); tNote = setTimeout(noter, 700); majAnnuler(); prevoirEnvoi(); montrerEtat();
  }
  if(direct === false) return;
  clearTimeout(tApp); tApp = setTimeout(appliquer, direct ? 0 : 150);
}

/* ---------- annuler, refaire : ↶ ↷ (Ctrl+Z, Ctrl+Y) ---------- */
let histo = [], pos = -1, tNote = 0;
function noter(){
  clearTimeout(tNote); tNote = 0;
  const s = sansDates(P);
  if(histo[pos] !== s){ histo = histo.slice(0, pos + 1); histo.push(s); if(histo.length > 100) histo.shift(); pos = histo.length - 1; }
  majAnnuler();
}
function majAnnuler(){
  $('annulerBtn').disabled = !(pos > 0 || tNote);
  $('refaireBtn').disabled = !!tNote || pos >= histo.length - 1;
}
const garderEnLigne = (q, depuis) => (q.jeux || []).forEach(j => {   // un jeu mis en ligne reste en ligne : ça ne se défait pas
  const a = trouver(depuis.jeux, j.id);
  if(a && a.enLigne && (!j.enLigne || a.enLigne > j.enLigne)){ j.adresse = a.adresse; j.enLigne = a.enLigne; }
});
function rafraichir(){
  verifierSelection(); $('idees').value = P.idees || '';
  if(!jeuCourant() && ONGLETS.includes(onglet)) choisirOnglet('bienvenue');
  else { rendreCote(); rendreMenu(); rendrePanneau(); appliquer(); }
}
function aller(n){   // -1 : annuler ; +1 : refaire
  const m = M(); if(m && m.ecrit && m.ecrit()) m.finirEcrire();
  noter();
  const i = pos + n; if(i < 0 || i >= histo.length) return;
  pos = i;
  const q = JSON.parse(histo[pos]); garderEnLigne(q, P); q.enregistre = P.enregistre;
  P = completer(q); histo[pos] = dernier = sansDates(P);
  P.modifie = new Date().toISOString(); garderIci(); prevoirEnvoi();
  fermerCtx(); rafraichir(); majAnnuler(); montrerEtat();
}
function remplacer(o){   // un autre état de l'atelier (une sauvegarde, le travail de l'autre appareil) ; ↶ permet de revenir
  const m = M(); if(m && m.ecrit && m.ecrit()) m.finirEcrire();
  noter();
  const q = completer(o); garderEnLigne(q, P); if(!q.enregistre) q.enregistre = P.enregistre;
  P = q; dernier = sansDates(P); garderIci(); noter();
  fermerCtx(); rafraichir(); montrerEtat();
}
$('annulerBtn').onclick = () => aller(-1);
$('refaireBtn').onclick = () => aller(1);
const champ = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
function toucheAnnuler(e){
  if(!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = (e.key || '').toLowerCase();
  if(k === 'z' && !e.shiftKey){ e.preventDefault(); aller(-1); }
  else if(k === 'y' || (k === 'z' && e.shiftKey)){ e.preventDefault(); aller(1); }
}
document.addEventListener('keydown', e => { if(!champ(e.target) && $('cleVoile').hidden) toucheAnnuler(e); });

/* ---------- l'aperçu : le moteur des jeux ---------- */
const jeu = $('jeu');
const M = () => { try{ return jeu.contentWindow && jeu.contentWindow.Jeu; }catch(e){ return null; } };
function appliquer(){
  const m = M(); if(!m) return;
  const j = jeuCourant();
  m.appliquer(j ? resoudre(j) : {pages: []});
  if(j && m.page() !== sel.page) m.montrer(sel.page);
  m.choisir(mode === 'modifier' ? sel.el : null);
}
function brancher(){
  const m = M();
  if(!m || !m.edition){ setTimeout(brancher, 80); return; }
  m.format(format); m.edition(mode === 'modifier'); cadrer();
  m.quandChange = (id, patch) => { const p = pageCourante(); if(!p) return; Object.assign(mise(p, format, id), patch); changer(true); rendreFiche(); };
  m.quandSelection = id => { sel.el = id; if(onglet !== 'page') choisirOnglet('page'); else { rendreCalques(); rendreFiche(); } };
  m.quandPage = id => { sel.page = id; sel.el = null; rendreCote(); rendrePanneau(); };
  m.quandTexte = (id, t, fini) => {   // le texte écrit directement dans l'aperçu
    const p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
    e.texte = t; changer(false);
    const f = $('fTexte'); if(f && sel.el === id && document.activeElement !== f) f.value = t;
    rendreCalques();
    if(fini) changer(true);
  };
  m.quandMenu = (id, x, y) => { const r = jeu.getBoundingClientRect(), k = r.width/(jeu.offsetWidth || 1); menuElement(id, r.left + x*k, r.top + y*k); };
  m.quandStyle = (id, quoi) => { const p = pageCourante(), e = p && trouver(p.elements, id); if(e){ basculer(e, quoi); rendreFiche(); } };
  try{ const w = jeu.contentWindow; w.addEventListener('pointerdown', fermerCtx, true); w.addEventListener('keydown', ev => { if(ev.key === 'Escape') fermerCtx(); else if(!(m.ecrit && m.ecrit()) && !champ(ev.target)) toucheAnnuler(ev); }); }catch(er){}
  appliquer();
}
jeu.addEventListener('load', brancher);
function cadrer(){
  const [w, h] = FORMATS[format], b = $('boite').getBoundingClientRect();
  const k = Math.max(.1, Math.min((b.width - 20)/w, (b.height - 20)/h, 1)), c = $('cadre');
  c.style.width = Math.floor(w*k) + 'px'; c.style.height = Math.floor(h*k) + 'px'; c.classList.toggle('pc', format === 'pc');
  jeu.style.width = w + 'px'; jeu.style.height = h + 'px'; jeu.style.transform = 'scale(' + k + ')';
  const m = M(); if(m && m.echelle) m.echelle(k);
}
if('ResizeObserver' in window) new ResizeObserver(cadrer).observe($('boite')); else addEventListener('resize', cadrer);
$('agrandir').onclick = () => { const g = $('app').classList.toggle('grand'); $('agrandir').setAttribute('aria-pressed', String(g)); $('agrandir').textContent = g ? 'Réduire' : 'Agrandir'; };

/* ---------- petites briques ---------- */
function seg(el, opts, lire, ecrire){
  el.innerHTML = opts.map(([v, t]) => `<button type="button" data-v="${esc(JSON.stringify(v))}">${esc(t)}</button>`).join('');
  const maj = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(JSON.stringify(lire()) === b.dataset.v)));
  el.onclick = e => { const b = e.target.closest('button'); if(!b) return; ecrire(JSON.parse(b.dataset.v)); maj(); };
  maj();
}
function liste(el, opts, val, quand){   // liste maison (jamais la liste native du téléphone)
  el.classList.add('liste');
  el.innerHTML = '<button type="button" class="liste-btn" aria-haspopup="listbox" aria-expanded="false"><span class="liste-txt"></span><span class="liste-fl" aria-hidden="true">▾</span></button><div class="liste-menu" role="listbox" hidden></div>';
  const btn = el.firstChild, menu = el.lastChild;
  if(el.dataset.lab){ btn.setAttribute('aria-labelledby', el.dataset.lab); menu.setAttribute('aria-labelledby', el.dataset.lab); }
  let cur = String(val);
  const dessiner = () => {
    const o = opts.find(x => x[0] === cur) || opts[0]; if(o) cur = o[0];
    btn.firstChild.textContent = o ? o[1] : '';
    menu.innerHTML = opts.map(([v, t, n]) => `<button type="button" role="option" data-v="${esc(v)}" aria-selected="${v === cur}">${esc(t)}${n ? '<br><small>' + esc(n) + '</small>' : ''}</button>`).join('');
  };
  el._close = () => { menu.hidden = true; el.classList.remove('ouverte'); btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = () => {
    const ouvrir = menu.hidden;
    document.querySelectorAll('.liste.ouverte').forEach(l => l._close());
    if(!ouvrir) return;
    menu.hidden = false; el.classList.add('ouverte'); btn.setAttribute('aria-expanded', 'true');
    menu.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'});
  };
  menu.onclick = e => { const b = e.target.closest('[data-v]'); if(!b) return; const ch = b.dataset.v !== cur; cur = b.dataset.v; dessiner(); el._close(); btn.focus(); if(ch) quand(cur); };
  dessiner();
}
document.addEventListener('click', e => document.querySelectorAll('.liste.ouverte').forEach(l => { if(!l.contains(e.target)) l._close(); }));
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  if(!$('menuCtx').hidden){ fermerCtx(); return; }
  if(!$('cleVoile').hidden){ fermerCle(); return; }
  if(!$('menu').hidden){ fermerMenu(); return; }
  document.querySelectorAll('.liste.ouverte').forEach(l => { l._close(); l.querySelector('.liste-btn').focus(); });
});
function confirmer(btn, action){   // deux touches pour supprimer
  let arme = 0; const t0 = btn.textContent;
  btn.onclick = () => {
    if(!arme){ btn.textContent = 'Sûr ? Toucher encore'; arme = setTimeout(() => { arme = 0; btn.textContent = t0; }, 4000); return; }
    clearTimeout(arme); arme = 0; btn.textContent = t0; action();
  };
}
function pas(el, lire, ecrire, {mini, maxi, saut, unite}){   // −  valeur  +
  el.classList.add('pas');
  el.innerHTML = `<button type="button" aria-label="Moins">−</button><output></output><button type="button" aria-label="Plus">+</button>`;
  const out = el.querySelector('output'), maj = () => { out.textContent = String(Math.round(lire()*10)/10).replace('.', ',') + (unite || ''); };
  const [moins, plus] = el.querySelectorAll('button');
  moins.onclick = () => { ecrire(Math.max(mini, Math.round((lire() - saut)*10)/10)); maj(); };
  plus.onclick = () => { ecrire(Math.min(maxi, Math.round((lire() + saut)*10)/10)); maj(); };
  maj();
}

/* ---------- le menu ☰ : les jeux, puis les galeries ---------- */
function ouvrirMenu(){ rendreMenu(); $('menu').hidden = false; $('menuBtn').setAttribute('aria-expanded', 'true'); setTimeout(() => $('mNouveau').focus(), 30); }
function fermerMenu(){ $('menu').hidden = true; $('menuBtn').setAttribute('aria-expanded', 'false'); }
$('menuBtn').onclick = () => $('menu').hidden ? ouvrirMenu() : fermerMenu();
$('menuFermer').onclick = fermerMenu;
$('menuFond').onclick = fermerMenu;
$('mJeux').onclick = () => { const o = $('mJeux').getAttribute('aria-expanded') !== 'true'; $('mJeux').setAttribute('aria-expanded', String(o)); $('mJeuxListe').hidden = !o; };
const dateCourte = iso => { const d = new Date(iso); if(isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' à ' + d.getHours() + ' h ' + z(d.getMinutes()); };
const compte = g => g === 'images' ? P.images.length : g === 'persos' ? P.personnages.length : g === 'voix' ? VOIX.filter(v => !v.ecoute).length : g === 'tableaux' ? P.tableaux.length : P.enigmes.length;
function rendreMenu(){
  $('mListe').innerHTML = P.jeux.map(j => `<button type="button" class="menu-item" data-j="${esc(j.id)}" aria-current="${j.id === sel.jeu}"><i aria-hidden="true">•</i>${esc(j.nom || 'Sans nom')}${j.enLigne ? '<small class="en-ligne">en ligne</small>' : ''}</button>`).join('');
  $('mListe').querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { ouvrirJeu(b.dataset.j); fermerMenu(); }; });
  $('mGaleries').innerHTML = GALERIES.map(([g, ic, nom]) => `<button type="button" class="menu-item" data-g="${g}" aria-current="${onglet === g}"><i aria-hidden="true">${ic}</i>${nom}<small>${compte(g)}</small></button>`).join('');
  $('mGaleries').querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { choisirOnglet(b.dataset.g); fermerMenu(); }; });
  $('mSauvegardes').setAttribute('aria-current', String(onglet === 'sauvegardes'));
}
function ouvrirJeu(id){ sel.jeu = id; sel.page = ''; sel.el = null; verifierSelection(); rendreCote(); choisirOnglet('page'); }
function nouveauJeu(){
  let n = P.jeux.length + 1; while(P.jeux.some(j => j.nom === 'Jeu ' + n)) n++;
  const j = {id: nouvelId('j'), nom: 'Jeu ' + n, personnages: [], enigmes: [], adresse: null, enLigne: null, pages: [pageVide('Accueil')], cote: []};
  P.jeux.push(j); changer(false); ouvrirJeu(j.id);
  etat('« ' + j.nom + ' » est créé : sa page d\'accueil est vierge.', 'ok'); setTimeout(montrerEtat, 3500);
}
$('mNouveau').onclick = () => { nouveauJeu(); fermerMenu(); };
$('mSauvegardes').onclick = () => { choisirOnglet('sauvegardes'); fermerMenu(); };
$('mCle').onclick = () => { fermerMenu(); ouvrirCle(); };
$('bNouveau').onclick = nouveauJeu;

/* ---------- les onglets (la construction du jeu) et les galeries ---------- */
const ONGLETS = ['page', 'jeu'], PANNEAUX = ['bienvenue', 'page', 'jeu', 'images', 'persos', 'voix', 'enigmes', 'tableaux', 'sauvegardes'];
function choisirOnglet(o){
  if(!jeuCourant() && ONGLETS.includes(o)) o = 'bienvenue';
  if(jeuCourant() && o === 'bienvenue') o = 'page';
  onglet = o;
  PANNEAUX.forEach(x => { $('p-' + x).hidden = x !== o; });
  ONGLETS.forEach(x => $('o-' + x).setAttribute('aria-selected', String(x === o)));
  $('retourPage').hidden = !(jeuCourant() && !ONGLETS.includes(o));
  $('app').classList.toggle('sans-jeu', !jeuCourant());
  if(o !== 'voix' && o !== 'persos') arreter();
  $('panneau').scrollTop = 0;
  rendrePanneau(); appliquer();
}
function rendrePanneau(){
  ({bienvenue: rendreBienvenue, page: rendreMiseEnPage, jeu: rendreJeu, images: rendreImages, persos: rendrePersos, voix: rendreVoix, enigmes: rendreEnigmes, tableaux: rendreTableaux, sauvegardes: rendreSauvegardes})[onglet]();
}
ONGLETS.forEach(x => { $('o-' + x).onclick = () => choisirOnglet(x); });
$('o-page').parentNode.addEventListener('keydown', e => {
  if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const i = (Math.max(0, ONGLETS.indexOf(onglet)) + (e.key === 'ArrowRight' ? 1 : ONGLETS.length - 1)) % ONGLETS.length;
  choisirOnglet(ONGLETS[i]); $('o-' + ONGLETS[i]).focus();
});
$('retourPageBtn').onclick = () => choisirOnglet('page');
function rendreBienvenue(){
  $('bGaleries').innerHTML = GALERIES.map(([g, ic, nom]) => `<button type="button" class="petit" data-g="${g}">${ic} ${nom}</button>`).join('');
  $('bGaleries').querySelectorAll('[data-g]').forEach(b => { b.onclick = () => choisirOnglet(b.dataset.g); });
}

/* ---------- la barre des pages (accueil, tableau 1, 2…) ---------- */
function rendreCote(){
  const j = jeuCourant(); $('app').classList.toggle('sans-jeu', !j); if(!j) return;
  $('jeuNom').textContent = j.nom || 'Sans nom';
  const bouton = p => `<button type="button" data-p="${esc(p.id)}" aria-pressed="${p.id === sel.page}">${esc(p.nom || 'Sans nom')}</button>`;
  $('pages').innerHTML = j.pages.map(bouton).join('');
  $('pagesCote').innerHTML = (j.cote || []).map(bouton).join('');
  $('coteTitre').hidden = $('pagesCote').hidden = !(j.cote || []).length;
  const c = $('cote'), b = c.querySelector('[data-p][aria-pressed="true"]');   // sur le téléphone, la page ouverte reste visible dans la bande
  if(b && c.scrollWidth > c.clientWidth + 2){ const r = b.getBoundingClientRect(), rc = c.getBoundingClientRect(); if(r.left < rc.left) c.scrollLeft += r.left - rc.left - 10; else if(r.right > rc.right) c.scrollLeft += r.right - rc.right + 10; }
}
function ouvrirPage(id){ sel.page = id; sel.el = null; rendreCote(); if(!ONGLETS.includes(onglet)) choisirOnglet('page'); else { rendrePanneau(); appliquer(); } }
// toucher : ouvrir la page ; clic droit : son menu ; appui long : la saisir pour la glisser plus haut ou plus bas (sans bouger : son menu)
let tirage = null, bloquerClic = 0;
$('cote').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if(!b || Date.now() - bloquerClic < 500) return; ouvrirPage(b.dataset.p); });
$('cote').addEventListener('contextmenu', e => {
  const b = e.target.closest('[data-p]'); if(!b) return;
  e.preventDefault();
  if((tirage && tirage.actif) || (e.pointerType && e.pointerType !== 'mouse')) return;   // l'appui long s'en occupe
  let x = e.clientX, y = e.clientY; if(!x && !y){ const r = b.getBoundingClientRect(); x = r.left; y = r.bottom; }
  menuPage(b.dataset.p, x, y);
});
$('cote').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-p]'); if(!b || e.button > 0) return;
  const j = jeuCourant(), t = {b, id: b.dataset.p, pid: e.pointerId, x0: e.clientX, y0: e.clientY, actif: false, trier: b.parentNode === $('pages') && j && j.pages.length > 1};
  t.minuterie = setTimeout(() => {
    if(tirage !== t) return;
    t.actif = true;
    if(t.trier){ b.classList.add('saisie'); $('pages').classList.add('tri'); try{ b.setPointerCapture(t.pid); }catch(er){} }
    try{ if(navigator.vibrate) navigator.vibrate(12); }catch(er){}
  }, 420);
  tirage = t;
});
$('cote').addEventListener('pointermove', e => {
  const t = tirage; if(!t || e.pointerId !== t.pid) return;
  if(!t.actif){
    if(!t.pan && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 8) return;
    clearTimeout(t.minuterie);
    if(e.pointerType === 'mouse'){ tirage = null; return; }
    if(!t.pan){ t.pan = true; t.sl0 = $('cote').scrollLeft; }   // le doigt fait défiler la bande des pages
    $('cote').scrollLeft = t.sl0 - (e.clientX - t.x0);
    return;
  }
  if(!t.trier) return;
  e.preventDefault();
  const liste = $('pages'), vertical = getComputedStyle(liste).flexDirection === 'column', pos = vertical ? e.clientY : e.clientX;
  let avant = null;
  for(const x of liste.children){ if(x === t.b) continue; const r = x.getBoundingClientRect(); if(pos < (vertical ? r.top + r.height/2 : r.left + r.width/2)){ avant = x; break; } }
  if(t.b.nextElementSibling !== avant){ liste.insertBefore(t.b, avant); t.bouge = true; }
});
const finTirage = e => {
  const t = tirage; if(!t || e.pointerId !== t.pid) return;
  clearTimeout(t.minuterie); tirage = null;
  if(t.pan){ bloquerClic = Date.now(); return; }
  if(!t.actif) return;
  bloquerClic = Date.now();
  t.b.classList.remove('saisie'); $('pages').classList.remove('tri');
  if(t.bouge){
    const j = jeuCourant(), avant = j.pages[0], ids = [...$('pages').children].map(x => x.dataset.p);
    j.pages.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    pagesBougees(j, avant);
  } else if(e.type === 'pointerup') menuPage(t.id, e.clientX, e.clientY);
};
$('cote').addEventListener('pointerup', finTirage); $('cote').addEventListener('pointercancel', finTirage);
function pagesBougees(j, ancienne){
  changer(true); rendreCote(); rendrePanneau();
  if(j.pages[0] !== ancienne){ etat('« ' + (j.pages[0].nom || 'Sans nom') + ' » est maintenant la 1re page du jeu.', 'ok'); setTimeout(montrerEtat, 4000); }
}
function bougerPage(j, p, d){
  const i = j.pages.indexOf(p), k = i + d; if(i < 0 || k < 0 || k >= j.pages.length) return;
  const avant = j.pages[0]; j.pages.splice(i, 1); j.pages.splice(k, 0, p); pagesBougees(j, avant);
}
function retirerDuJeu(j, p){   // la page quitte le jeu (ou les pages mises de côté)
  const liste = j.pages.includes(p) ? j.pages : j.cote, i = liste.indexOf(p);
  liste.splice(i, 1);
  if(sel.page === p.id){ sel.page = (liste === j.pages ? j.pages[Math.max(0, i - 1)] : j.pages[j.pages.length - 1]).id; sel.el = null; }
}
function fonctionsVers(j, id){ toutes(j).forEach(q => q.elements.forEach(e => { if(e.fonction && e.fonction.type === 'page' && e.fonction.cible === id) e.fonction = {type: 'rien'}; })); }
const peutPartir = (j, p) => j.cote.includes(p) || j.pages.length > 1;   // il reste toujours au moins une page dans le jeu
function supprimerPage(j, p){ if(!peutPartir(j, p)) return; retirerDuJeu(j, p); fonctionsVers(j, p.id); changer(true); rendreCote(); rendrePanneau(); }
function mettreDeCote(j, p){
  if(!j.pages.includes(p) || j.pages.length < 2) return;
  const avant = j.pages[0]; j.pages.splice(j.pages.indexOf(p), 1); j.cote.push(p);
  pagesBougees(j, avant);
  if(j.pages[0] === avant){ etat('« ' + (p.nom || 'Sans nom') + ' » est mis de côté (les joueurs ne le voient pas).', 'ok'); setTimeout(montrerEtat, 4000); }
}
function remettre(j, p){ j.cote.splice(j.cote.indexOf(p), 1); j.pages.push(p); changer(true); rendreCote(); rendrePanneau(); }
function archiverPage(j, p){
  if(!peutPartir(j, p)) return;
  P.tableaux.push({id: nouvelId('t'), nom: p.nom || 'Tableau', depuis: j.nom || '', page: clone(p)});
  retirerDuJeu(j, p); fonctionsVers(j, p.id);
  changer(true); rendreCote(); rendrePanneau(); rendreMenu();
  etat('« ' + (p.nom || 'Sans nom') + ' » est dans la Galerie des tableaux.', 'ok'); setTimeout(montrerEtat, 4000);
}
function renommerPage(id){   // le nom s'écrit à la place du bouton
  const j = jeuCourant(), p = j && trouver(toutes(j), id); if(!p) return;
  const b = $('cote').querySelector('[data-p="' + CSS.escape(id) + '"]'); if(!b) return;
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'renommer'; inp.value = p.nom || ''; inp.autocomplete = 'off';
  inp.setAttribute('aria-label', 'Le nom de la page');
  b.replaceWith(inp); inp.focus(); inp.select();
  let fini = false;
  const finir = garder => {
    if(fini) return; fini = true;
    const v = inp.value.trim();
    if(garder && v && v !== p.nom){ p.nom = v; changer(true); }
    rendreCote(); if(ONGLETS.includes(onglet)) rendrePanneau();
  };
  inp.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); finir(true); } else if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); finir(false); } };
  inp.onblur = () => finir(true);
}
function menuPage(id, x, y){
  const j = jeuCourant(); if(!j) return;
  const p = trouver(toutes(j), id); if(!p) return;
  const deCote = j.cote.includes(p), i = j.pages.indexOf(p), off = peutPartir(j, p) ? '' : ' disabled';
  const h = `<p class="ctx-titre">${esc(p.nom || 'Sans nom')}${deCote ? ' · mis de côté' : ''}</p>
    <button type="button" role="menuitem" data-a="nom"><i aria-hidden="true">✎</i>Changer son nom</button>
    ${deCote ? '' : `<button type="button" role="menuitem" data-a="haut"${i <= 0 ? ' disabled' : ''}><i aria-hidden="true">↑</i>Plus tôt dans le jeu</button>
    <button type="button" role="menuitem" data-a="bas"${i >= j.pages.length - 1 ? ' disabled' : ''}><i aria-hidden="true">↓</i>Plus tard dans le jeu</button>
    <p class="ctx-aide">Ou appui long sur la page, puis glisse-la.</p>`}
    <hr>
    ${deCote ? '<button type="button" role="menuitem" data-a="remettre"><i aria-hidden="true">↩</i>Remettre dans le jeu</button>'
             : `<button type="button" role="menuitem" data-a="cote"${off}><i aria-hidden="true">⇣</i>Mettre de côté</button>`}
    <button type="button" role="menuitem" data-a="archiver"${off}><i aria-hidden="true">🗂</i>Archiver dans la galerie</button>
    <button type="button" role="menuitem" class="danger" data-a="suppr"${off}><i aria-hidden="true">🗑</i><span>Supprimer</span></button>`;
  ouvrirCtx(h, x, y, (a, b) => {
    if(a === 'suppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.querySelector('span').textContent = 'Sûr ? Toucher encore'; return; } fermerCtx(); supprimerPage(j, p); return; }
    fermerCtx();
    if(a === 'nom') renommerPage(id);
    else if(a === 'haut' || a === 'bas') bougerPage(j, p, a === 'haut' ? -1 : 1);
    else if(a === 'cote') mettreDeCote(j, p);
    else if(a === 'remettre') remettre(j, p);
    else if(a === 'archiver') archiverPage(j, p);
  });
}

/* ---------- le menu du clic droit (appui long sur le téléphone) ---------- */
const MC = $('menuCtx');
let mcAction = null;
function ouvrirCtx(html, x, y, action){
  MC.innerHTML = html; mcAction = action;
  MC.hidden = false; MC.style.left = '0px'; MC.style.top = '0px';
  const w = MC.offsetWidth, h = MC.offsetHeight;
  MC.style.left = Math.round(Math.max(8, Math.min(x, innerWidth - w - 8))) + 'px';
  MC.style.top = Math.round(y + h > innerHeight - 8 ? Math.max(8, Math.min(y, innerHeight - 8) - h) : y) + 'px';
  const b = MC.querySelector('button:not(:disabled)'); if(b) b.focus({preventScroll: true});
}
function fermerCtx(){ if(MC.hidden) return; MC.hidden = true; MC.innerHTML = ''; mcAction = null; }
function redessinerCtx(html, a){ MC.innerHTML = html; const b = MC.querySelector('[data-a="' + a + '"]'); if(b) b.focus({preventScroll: true}); }
MC.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if(b && !b.disabled && mcAction) mcAction(b.dataset.a, b); });
MC.addEventListener('keydown', e => {
  if(e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const bs = [...MC.querySelectorAll('button:not(:disabled)')]; if(!bs.length) return;
  e.preventDefault(); bs[(bs.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
});
document.addEventListener('pointerdown', e => { if(!MC.hidden && !MC.contains(e.target)) fermerCtx(); }, true);
addEventListener('resize', fermerCtx);
$('panneau').addEventListener('scroll', fermerCtx, {passive: true});
const grasDe = e => typeof e.gras === 'boolean' ? e.gras : (e.type === 'touche' || e.style === 'titre');
function basculer(e, quoi){ if(quoi === 'gras') e.gras = !grasDe(e); else e.italique = !e.italique; changer(true); }
function ecrireDans(id){   // écrire le texte directement dans l'aperçu
  if(mode !== 'modifier') return;
  appliquer(); const m = M(); if(!m || !m.ecrire) return;
  try{ jeu.focus(); }catch(er){}
  m.ecrire(id);
}
function supprimerEl(p, e){
  p.elements.splice(p.elements.indexOf(e), 1); delete p.mises.tel[e.id]; delete p.mises.pc[e.id];
  sel.el = null; changer(true); rendreCalques(); rendreFiche();
}
function menuElement(id, x, y){
  const p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
  sel.el = id;
  const BORNES = {taille: [8, 200, 2, ''], l: [3, 100, 2, ' %'], h: [2, 100, 1, ' %']};
  const ligne = (k, lib, v) => `<div class="ctx-pas"><span>${lib}</span><button type="button" data-a="${k}-" aria-label="${lib} : moins">−</button><output>${String(Math.round(v*10)/10).replace('.', ',')}${BORNES[k][3]}</output><button type="button" data-a="${k}+" aria-label="${lib} : plus">+</button></div>`;
  const dessiner = () => {
    const m = mise(p, format, e.id), plein = !!(m.plein && e.type === 'image'), txt = e.type !== 'image';
    let h = `<p class="ctx-titre">${TYPES[genre(e)][0]} ${esc(libelle(e))}</p>`;
    if(txt) h += `<button type="button" role="menuitem" data-a="ecrire"><i aria-hidden="true">✎</i>Écrire le texte</button>
      <div class="ctx-ligne"><button type="button" role="menuitemcheckbox" data-a="gras" aria-checked="${grasDe(e)}"><b>G</b>&nbsp;Gras</button><button type="button" role="menuitemcheckbox" data-a="italique" aria-checked="${!!e.italique}"><em>I</em>&nbsp;<em>Italique</em></button></div>`;
    if(e.type === 'texte') h += `<div class="ctx-ligne" role="group" aria-label="L'alignement">${[['left', 'À gauche'], ['center', 'Au centre'], ['right', 'À droite']].map(([v, t]) => `<button type="button" role="menuitemradio" data-a="align:${v}" aria-checked="${(m.align || 'left') === v}">${t}</button>`).join('')}</div>`;
    if(txt) h += ligne('taille', 'Taille du texte', +m.taille || 18);
    if(!plein) h += ligne('l', 'Largeur', +m.l) + ligne('h', 'Hauteur', +m.h);
    if(e.type === 'image') h += `<button type="button" role="menuitemcheckbox" data-a="plein" aria-checked="${plein}"><i aria-hidden="true">▣</i>En fond, sur tout l'écran</button>`;
    h += `<hr><div class="ctx-ligne"><button type="button" role="menuitem" data-a="devant">Mettre devant</button><button type="button" role="menuitem" data-a="derriere">Mettre derrière</button></div>
      <button type="button" role="menuitem" data-a="reglages"><i aria-hidden="true">⚙</i>Tous ses réglages</button>
      <hr><button type="button" role="menuitem" class="danger" data-a="suppr"><i aria-hidden="true">🗑</i><span>Supprimer</span></button>`;
    return h;
  };
  ouvrirCtx(dessiner(), x, y, (a, b) => {
    const m = mise(p, format, e.id);
    if(a === 'ecrire'){ fermerCtx(); ecrireDans(e.id); return; }
    if(a === 'reglages'){ fermerCtx(); ficheOuverte = true; if(onglet !== 'page') choisirOnglet('page'); else { rendreCalques(); rendreFiche(); } const c = $('calques').querySelector('.carte-el.ouverte'); if(c) c.scrollIntoView({block: 'start', behavior: RM ? 'auto' : 'smooth'}); return; }
    if(a === 'suppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.querySelector('span').textContent = 'Sûr ? Toucher encore'; return; } fermerCtx(); supprimerEl(p, e); return; }
    if(a === 'gras' || a === 'italique'){ basculer(e, a); rendreFiche(); redessinerCtx(dessiner(), a); return; }
    if(a.indexOf('align:') === 0) m.align = a.slice(6);
    else if(a === 'plein') m.plein = !m.plein;
    else if(a === 'devant' || a === 'derriere') ordre(p, e, a === 'devant');
    else if(/^(taille|l|h)[+-]$/.test(a)){
      const k = a.slice(0, -1), [mini, maxi, saut] = BORNES[k], v = k === 'taille' ? (+m.taille || 18) : +m[k];
      m[k] = Math.min(maxi, Math.max(mini, Math.round((v + (a.slice(-1) === '+' ? saut : -saut))*10)/10));
    }
    changer(true); rendreCalques(); rendreFiche();
    if(a === 'devant' || a === 'derriere' || a === 'plein') fermerCtx(); else redessinerCtx(dessiner(), a);
  });
}

/* ---------- les volets repliables (le côté droit) : on se souvient de chacun ---------- */
(function(){
  const K_PLIS = 'atelier-plis'; let o = {};
  try{ o = JSON.parse(localStorage.getItem(K_PLIS) || '{}') || {}; }catch(e){}
  document.querySelectorAll('details.pli').forEach(d => {
    if(typeof o[d.id] === 'boolean') d.open = o[d.id];
    d.addEventListener('toggle', () => { o[d.id] = d.open; try{ localStorage.setItem(K_PLIS, JSON.stringify(o)); }catch(e){} });
  });
})();
$('jeuNom').onclick = () => choisirOnglet('jeu');
$('ajouterPage').onclick = () => {
  const j = jeuCourant(); if(!j) return;
  let n = j.pages.length; while(j.pages.some(p => p.nom === 'Tableau ' + n)) n++;
  const p = pageVide('Tableau ' + n); j.pages.push(p); sel.page = p.id; sel.el = null;
  changer(true); rendreCote(); choisirOnglet('page');
};

/* ---------- Mise en page ---------- */
function libelle(e){
  if(e.type === 'image'){ const im = trouver(P.images, e.image); return im ? 'Image ' + (P.images.indexOf(im) + 1) + ' · ' + im.nom : 'Image (vide)'; }
  return (e.texte || '').split('\n')[0].slice(0, 42) || TYPES[genre(e)][1];
}
function rendreMiseEnPage(){
  const p = pageCourante(); if(!p) return;
  $('pgTitre').textContent = p.nom + ' · version ' + NOM_FORMAT[format];
  rendreCalques(); rendreFiche();
  const j = jeuCourant(), i = j.pages.indexOf(p), deCote = j.cote.includes(p);
  if(deCote) $('pgTitre').textContent = p.nom + ' · mis de côté · version ' + NOM_FORMAT[format];
  $('pgNom').value = p.nom || '';
  $('pgFond').innerHTML = FONDS.map(c => `<button type="button" data-c="${c}" aria-label="Fond ${c}" aria-pressed="${c === p.fond}" style="background:${c}"></button>`).join('');
  $('pgFond').onclick = e => { const b = e.target.closest('[data-c]'); if(!b) return; p.fond = b.dataset.c; $('pgFond').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); changer(true); };
  $('pgCopier').textContent = 'Reprendre la mise en page de la version ' + NOM_FORMAT[AUTRE[format]];
  $('pgCopier').hidden = !p.elements.length;
  $('pgOrdre').hidden = deCote || j.pages.length < 2;
  $('pgAvant').disabled = i <= 0; $('pgApres').disabled = i >= j.pages.length - 1;
  $('pgCote').textContent = deCote ? '↩ Remettre dans le jeu' : '⇣ Mettre de côté';
  $('pgCote').disabled = !deCote && j.pages.length < 2;
  $('pgCote').onclick = () => deCote ? remettre(j, p) : mettreDeCote(j, p);
  $('pgArchiver').disabled = !peutPartir(j, p);
  $('pgArchiver').onclick = () => archiverPage(j, p);
  $('pgSuppr').hidden = !peutPartir(j, p);
  confirmer($('pgSuppr'), () => supprimerPage(j, p));
}
const FAMILLES = {   // l'onglet, « ajouter … », la liste vide, l'ordre
  image: ['Images', 'une image', 'Aucune image sur cette page.', 'La 1re de la liste est devant les autres.'],
  titre: ['Titres', 'un titre', 'Aucun titre sur cette page.', 'Le 1er de la liste est devant les autres.'],
  texte: ['Textes', 'un texte', 'Aucun texte sur cette page.', 'Le 1er de la liste est devant les autres.'],
  touche: ['Touches', 'une touche', 'Aucune touche sur cette page.', 'La 1re de la liste est devant les autres.']
};
let famille = 'image', ficheOuverte = false, cleCalques = '';
function sousTitre(p, e){
  const m = mise(p, format, e.id), t = [];
  if(e.type === 'image' && m.plein) t.push('en fond, sur tout l\'écran');
  if(e.type === 'touche'){ const o = optionsFonction(jeuCourant()).find(x => x[0] === valeurFonction(e)); if(o) t.push(o[1]); }
  if(m.cache) t.push('pas sur la version ' + NOM_FORMAT[format]);
  return t.join(' · ');
}
function rendreCalques(){
  const p = pageCourante(); if(!p) return;
  const e0 = elCourant(); if(e0 && genre(e0) !== famille) famille = genre(e0);   // l'onglet suit l'élément choisi
  const [, un, vide, ordreTxt] = FAMILLES[famille];
  const tous = parOrdre(p, format), els = tous.filter(e => genre(e) === famille);
  $('familles').querySelectorAll('[data-fam]').forEach(b => {
    const n = tous.filter(e => genre(e) === b.dataset.fam).length, oui = b.dataset.fam === famille;
    b.setAttribute('aria-selected', String(oui)); b.tabIndex = oui ? 0 : -1;
    b.querySelector('.nb').textContent = n ? String(n) : '';
  });
  $('famAide').textContent = els.length ? 'Choisis ' + un + ' pour ouvrir ses réglages. ' + ordreTxt : vide;
  $('ajoutFam').textContent = '＋ Ajouter ' + un; $('ajoutFam').dataset.ajout = famille;
  const ouvert = ficheOuverte && e0 && genre(e0) === famille ? e0.id : '';
  const box = $('calques'), cle = [p.id, format, famille, els.map(e => e.id).join(','), sel.el || '', ouvert].join('|');
  if(cle !== cleCalques || box.childElementCount !== els.length){   // sinon on ne refait que les textes : on ne perd pas ce qu'on écrit dans la fiche
    cleCalques = cle;
    box.innerHTML = els.map(e => `<div class="carte-el${e.id === ouvert ? ' ouverte' : ''}" data-ligne="${esc(e.id)}" aria-current="${e.id === sel.el}">
      <div class="entete-el"><button type="button" class="choix" data-el="${esc(e.id)}" aria-expanded="${e.id === ouvert}"><i aria-hidden="true"${famille === 'image' ? ' class="vign"' : ''}>${famille === 'image' ? '' : TYPES[famille][0]}</i><span><b class="nom"></b><small></small></span><em class="fleche" aria-hidden="true">▸</em></button><button type="button" class="oeil" data-oeil="${esc(e.id)}" aria-label="Montrer ou cacher sur la version ${NOM_FORMAT[format]}"></button></div>
      ${e.id === ouvert ? '<div class="fiche-el" id="elFiche"></div>' : ''}</div>`).join('');
    box.hidden = !els.length;
    box.querySelectorAll('[data-el]').forEach(b => { b.onclick = () => {
      const id = b.dataset.el;
      if(sel.el === id && ficheOuverte) ficheOuverte = false; else { sel.el = id; ficheOuverte = true; }   // toucher la carte ouverte la referme
      rendreCalques(); rendreFiche(); appliquer();
    }; });
    box.querySelectorAll('[data-oeil]').forEach(b => { b.onclick = () => { const m = mise(p, format, b.dataset.oeil); m.cache = !m.cache; changer(true); rendreCalques(); rendreFiche(); }; });
    if(ouvert) rendreFiche();
  }
  els.forEach(e => {
    const c = box.querySelector(`[data-ligne="${CSS.escape(e.id)}"]`); if(!c) return;
    const m = mise(p, format, e.id), s = sousTitre(p, e), sm = c.querySelector('small');
    c.classList.toggle('cache', !!m.cache);
    c.querySelector('.nom').textContent = libelle(e);
    sm.textContent = s; sm.hidden = !s;
    c.querySelector('.oeil').textContent = m.cache ? 'Caché' : 'Montré';
    const v = c.querySelector('.vign'), im = v && trouver(P.images, e.image);   // la vignette de l'image choisie
    if(v) v.style.backgroundImage = im ? `url('${srcImage(im)}')` : '';
  });
}
function optionsFonction(j){
  return [['rien', 'Ne fait rien pour l\'instant'], ['demarrer', 'Démarrer le jeu', 'plein écran, puis la page suivante'], ['suivant', 'Aller à la page suivante'],
          ['retour', 'Revenir à la page précédente'], ['accueil', 'Revenir à l\'accueil']].concat(j.pages.map(p => ['page:' + p.id, 'Aller à « ' + (p.nom || 'Sans nom') + ' »']))
          .concat((j.cote || []).map(p => ['page:' + p.id, 'Aller à « ' + (p.nom || 'Sans nom') + ' »', 'mis de côté : pas dans le jeu fini']));
}
const valeurFonction = e => { const f = e.fonction || {}; return f.type === 'page' ? 'page:' + f.cible : (f.type || 'rien'); };
const ecrireFonction = (e, v) => { e.fonction = v.indexOf('page:') === 0 ? {type: 'page', cible: v.slice(5)} : {type: v}; };
function ordre(p, e, devant){
  const m = mise(p, format, e.id), plein = !!(m.plein && e.type === 'image');
  const autres = p.elements.filter(x => x !== e && !!(mise(p, format, x.id).plein && x.type === 'image') === plein).map(x => +mise(p, format, x.id).z || 0);
  m.z = autres.length ? (devant ? Math.max(...autres) + 1 : Math.min(...autres) - 1) : 0;
}
function rendreFiche(){
  const p = pageCourante(), e = elCourant(), f = $('elFiche');   // la fiche n'existe que dans la carte ouverte
  if(!p || !e || !f) return;
  const m = mise(p, format, e.id), plein = !!(m.plein && e.type === 'image');
  let h = '';
  if(e.type === 'image') h += `<div class="champ"><span class="lib" id="lfImg">Quelle image (galerie photos)</span><div id="fImage" data-lab="lfImg"></div></div>
      <div class="oui-non"><span id="lfPlein">En fond, sur tout l'écran</span><div class="seg" id="fPlein" role="group" aria-labelledby="lfPlein"></div></div>`;
  const forme = `<p class="aide">Tu peux aussi écrire directement dans l'aperçu : touche le texte une 2e fois.</p>
      <div class="champ"><span class="lib" id="lfForme">Les lettres</span><div class="seg" id="fForme" role="group" aria-labelledby="lfForme"><button type="button" data-f="gras"><b>Gras</b></button><button type="button" data-f="italique"><em>Italique</em></button></div></div>`;
  if(e.type === 'texte') h += `<label class="champ"><span class="lib">Le texte</span><textarea id="fTexte"></textarea></label>${forme}
      <div class="champ"><span class="lib" id="lfStyle">Le style</span><div class="seg" id="fStyle" role="group" aria-labelledby="lfStyle"></div></div>
      <div class="champ"><span class="lib" id="lfAlign">L'alignement</span><div class="seg" id="fAlign" role="group" aria-labelledby="lfAlign"></div></div>`;
  if(e.type === 'touche') h += `<label class="champ"><span class="lib">Son nom (écrit sur la touche)</span><input type="text" id="fTexte" autocomplete="off"></label>${forme}
      <div class="champ"><span class="lib" id="lfFct">Sa fonction</span><div id="fFonction" data-lab="lfFct"></div></div>
      <div class="champ"><span class="lib" id="lfStyle">Le style</span><div class="seg" id="fStyle" role="group" aria-labelledby="lfStyle"></div></div>`;
  if(e.type !== 'image') h += `<div class="champ"><span class="lib">La taille du texte</span><div id="fTaille"></div></div>`;
  if(!plein) h += `<div class="grille2"><div class="champ"><span class="lib">La largeur</span><div id="fL"></div></div><div class="champ"><span class="lib">La hauteur</span><div id="fH"></div></div></div>`;
  h += `<div class="rangee"><button type="button" class="petit" id="fDevant">Mettre devant</button><button type="button" class="petit" id="fDerriere">Mettre derrière</button></div>
      <div class="oui-non"><span id="lfTel">Sur le téléphone</span><div class="seg" id="fTel" role="group" aria-labelledby="lfTel"></div></div>
      <div class="oui-non"><span id="lfPc">Sur l'ordinateur</span><div class="seg" id="fPc" role="group" aria-labelledby="lfPc"></div></div>
      <div class="rangee"><button type="button" class="petit" id="fCopier">Reprendre sa place de la version ${NOM_FORMAT[AUTRE[format]]}</button><button type="button" class="petit danger" id="fSuppr">Supprimer cet élément</button></div>`;
  f.innerHTML = h;
  const maj = () => { changer(true); rendreCalques(); };
  if(e.type === 'image'){
    liste($('fImage'), P.images.map((im, i) => [im.id, 'Image ' + (i + 1) + ' · ' + im.nom, im.type === 'photo' ? 'photo' : 'dessin animé']), e.image, v => { e.image = v; maj(); });
    seg($('fPlein'), [[true, 'Oui'], [false, 'Non']], () => !!m.plein, v => { m.plein = v; maj(); rendreFiche(); });
  }
  if(e.type !== 'image'){
    $('fTexte').value = e.texte || '';
    $('fTexte').onfocus = () => { const m2 = M(); if(m2 && m2.ecrit && m2.ecrit()) m2.finirEcrire(); };   // on n'écrit pas à deux endroits à la fois
    $('fTexte').oninput = () => { e.texte = $('fTexte').value; changer(); rendreCalques(); };
    pas($('fTaille'), () => +m.taille || 18, v => { m.taille = v; changer(true); }, {mini: 8, maxi: 200, saut: 2, unite: ''});
    $('fForme').querySelectorAll('[data-f]').forEach(b => {
      const lire = () => b.dataset.f === 'gras' ? grasDe(e) : !!e.italique;
      b.setAttribute('aria-pressed', String(lire()));
      b.onclick = () => { basculer(e, b.dataset.f); b.setAttribute('aria-pressed', String(lire())); };
    });
  }
  if(e.type === 'texte'){
    seg($('fStyle'), [['titre', 'Titre'], ['normal', 'Texte']], () => e.style === 'titre' ? 'titre' : 'normal', v => { e.style = v; maj(); });
    seg($('fAlign'), [['left', 'À gauche'], ['center', 'Au centre'], ['right', 'À droite']], () => m.align || 'left', v => { m.align = v; changer(true); });
  }
  if(e.type === 'touche'){
    liste($('fFonction'), optionsFonction(jeuCourant()), valeurFonction(e), v => { ecrireFonction(e, v); changer(false); rendreCalques(); });
    seg($('fStyle'), [['plein', 'Pleine'], ['contour', 'Contour']], () => e.style === 'contour' ? 'contour' : 'plein', v => { e.style = v; changer(true); });
  }
  if(!plein){
    pas($('fL'), () => +m.l, v => { m.l = v; changer(true); }, {mini: 3, maxi: 100, saut: 2, unite: ' %'});
    pas($('fH'), () => +m.h, v => { m.h = v; changer(true); }, {mini: 2, maxi: 100, saut: 1, unite: ' %'});
  }
  $('fDevant').onclick = () => { ordre(p, e, true); maj(); };
  $('fDerriere').onclick = () => { ordre(p, e, false); maj(); };
  seg($('fTel'), [[true, 'Montré'], [false, 'Caché']], () => !mise(p, 'tel', e.id).cache, v => { mise(p, 'tel', e.id).cache = !v; maj(); });
  seg($('fPc'), [[true, 'Montré'], [false, 'Caché']], () => !mise(p, 'pc', e.id).cache, v => { mise(p, 'pc', e.id).cache = !v; maj(); });
  $('fCopier').onclick = () => { const a = mise(p, AUTRE[format], e.id); Object.assign(m, clone(a)); maj(); rendreFiche(); };
  confirmer($('fSuppr'), () => supprimerEl(p, e));
}
function ajouter(g, image){
  const p = pageCourante(); if(!p) return null;
  const e = {id: nouvelId('e')};
  if(g === 'image'){ e.type = 'image'; e.image = image || (trouver(P.images, sel.image) ? sel.image : (P.images[0] || {}).id || ''); }
  else if(g === 'titre'){ e.type = 'texte'; e.style = 'titre'; e.texte = 'Un titre'; }
  else if(g === 'texte'){ e.type = 'texte'; e.style = 'normal'; e.texte = 'Un texte.'; }
  else { e.type = 'touche'; e.texte = 'Touche ' + (p.elements.filter(x => x.type === 'touche').length + 1); e.fonction = {type: 'rien'}; }
  const deja = p.elements.filter(x => genre(x) === g).length;
  p.elements.push(e);
  ['tel', 'pc'].forEach(f => {
    const zs = p.elements.filter(x => x !== e && !(mise(p, f, x.id).plein && x.type === 'image')).map(x => +mise(p, f, x.id).z || 0);
    const m = Object.assign({}, DEF[g][f], {z: zs.length ? Math.max(...zs) + 1 : 0});
    m.y = Math.min(90, m.y + deja*(g === 'touche' ? 8 : 5));
    p.mises[f][e.id] = m;
  });
  sel.el = e.id; ficheOuverte = true; changer(true);
  return e;
}
$('familles').onclick = ev => {
  const b = ev.target.closest('[data-fam]'); if(!b || b.dataset.fam === famille) return;
  famille = b.dataset.fam;
  const e = elCourant(); if(e && genre(e) !== famille){ sel.el = null; appliquer(); }   // on ne garde pas choisi un élément d'un autre onglet
  rendreCalques(); rendreFiche();
};
$('familles').onkeydown = ev => {
  if(ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
  const fs = Object.keys(FAMILLES), i = (fs.indexOf(famille) + (ev.key === 'ArrowRight' ? 1 : fs.length - 1)) % fs.length;
  ev.preventDefault(); $('familles').querySelector(`[data-fam="${fs[i]}"]`).click(); $('familles').querySelector(`[data-fam="${fs[i]}"]`).focus();
};
$('ajoutFam').onclick = () => { const e = ajouter(famille); rendreMiseEnPage(); if(e && e.type !== 'image') ecrireDans(e.id); };
$('pgNom').oninput = () => { const p = pageCourante(); if(!p) return; p.nom = $('pgNom').value; changer(false); rendreCote(); $('pgTitre').textContent = p.nom + ' · version ' + NOM_FORMAT[format]; };
$('pgCopier').onclick = () => { const p = pageCourante(); if(!p) return; p.mises[format] = clone(p.mises[AUTRE[format]] || {}); changer(true); rendreMiseEnPage(); };
function deplacerPage(d){ const j = jeuCourant(), p = pageCourante(); if(j && p) bougerPage(j, p, d); }
$('pgAvant').onclick = () => deplacerPage(-1);
$('pgApres').onclick = () => deplacerPage(1);

/* ---------- Le jeu ---------- */
const adresseDe = j => j.adresse ? SITE + 'jeux/' + j.adresse + '/' : '';
function bascules(el, liste_, choisis, vide){
  el.innerHTML = liste_.length ? liste_.map(x => `<button type="button" data-x="${esc(x.id)}" aria-pressed="${choisis.includes(x.id)}">${esc(x.nom || 'Sans nom')}</button>`).join('') : `<span class="aide">${vide}</span>`;
  el.onclick = e => {
    const b = e.target.closest('[data-x]'); if(!b) return;
    const i = choisis.indexOf(b.dataset.x); if(i < 0) choisis.push(b.dataset.x); else choisis.splice(i, 1);
    b.setAttribute('aria-pressed', String(i < 0)); changer(false);
  };
}
function rendreJeu(){
  const j = jeuCourant(); if(!j) return;
  $('jNom').value = j.nom || '';
  $('jPages').textContent = j.pages.length + (j.pages.length > 1 ? ' pages : ' : ' page : ') + j.pages.map(p => p.nom).join(', ') + '.'
    + (j.cote.length ? ' Mis de côté : ' + j.cote.map(p => p.nom).join(', ') + '.' : '');
  bascules($('jPersos'), P.personnages, j.personnages, 'La galerie des personnages est vide pour l\'instant (menu ☰).');
  bascules($('jEnigmes'), P.enigmes, j.enigmes, 'La galerie des énigmes est vide pour l\'instant (menu ☰).');
  const a = adresseDe(j);
  const sujet = 'Un jeu pour toi : ' + j.nom, corps = 'Bonjour,\r\n\r\nJe t\'invite à jouer à « ' + j.nom + ' ».\r\nTouche ce lien pour l\'ouvrir, sur un téléphone ou un ordinateur :\r\n' + a + '\r\n\r\nBon jeu !\r\n';
  const mail = 'mailto:?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps);
  $('jEnLigne').innerHTML = j.enLigne
    ? `<p class="en-ligne-titre">« ${esc(j.nom)} » est en ligne <small>depuis le ${esc(dateCourte(j.enLigne))}</small></p>
       <p class="aide">Son lien, à donner aux joueurs :</p><a class="lien" id="lienJeu" href="${esc(a)}" target="_blank" rel="noopener">${esc(a)}</a>
       <div class="rangee"><button type="button" class="petit" id="copierLien">Copier le lien</button><a class="petit bouton" id="mailJeu" href="${esc(mail)}">Envoyer par mail</a>${navigator.share ? '<button type="button" class="petit" id="partagerJeu">Partager…</button>' : ''}</div>
       <figure class="qr"><canvas id="qrJeu" role="img" aria-label="Le QR code du lien du jeu"></canvas><figcaption>Son QR code : on le vise avec l'appareil photo d'un téléphone, et le jeu s'ouvre.</figcaption></figure>
       <div class="rangee"><button type="button" class="petit" id="qrImage">Enregistrer l'image du QR code</button></div>
       <p class="aide">Après un changement, touche encore le bouton ci-dessous pour mettre le jeu à jour.</p>`
    : '<p class="aide">Pas encore en ligne. Le bouton crée le jeu fini à son propre lien, fait avec son nom : les joueurs n\'auront que ce lien, jamais l\'atelier. Ensuite, tu pourras copier le lien, l\'envoyer par mail ou montrer son QR code. Le jeu pourra aussi s\'installer comme une application.</p>';
  if(j.enLigne) brancherPartage(j, a);
  $('finaliser').textContent = j.enLigne ? 'Mettre à jour le jeu en ligne' : 'Mettre ce jeu en ligne';
  confirmer($('jSuppr'), () => {
    P.jeux.splice(P.jeux.indexOf(j), 1); sel.jeu = ''; verifierSelection(); changer(true); rendreCote(); choisirOnglet('bienvenue');
    if(j.enLigne) etat('Retiré de l\'atelier. Sa page en ligne reste : demande à Claude de l\'effacer si tu veux.', 'sale');
  });
}
const nomFichier = t => String(t).replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'jeu';
function brancherPartage(j, a){
  const cp = $('copierLien');
  cp.onclick = async () => {
    try{ await navigator.clipboard.writeText(a); cp.textContent = 'Lien copié ✓'; }
    catch(e){ const r = document.createRange(); r.selectNodeContents($('lienJeu')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Lien sélectionné : copie-le'; }
    setTimeout(() => { cp.textContent = 'Copier le lien'; }, 3000);
  };
  const pt = $('partagerJeu');
  if(pt) pt.onclick = async () => { try{ await navigator.share({title: j.nom, text: 'Je t\'invite à jouer à « ' + j.nom + ' » :', url: a}); }catch(e){} };
  try{ QR.dessiner($('qrJeu'), a, {px: 6}); }catch(e){ $('qrJeu').closest('figure').hidden = true; $('qrImage').hidden = true; }
  $('qrImage').onclick = () => {   // une image à imprimer ou à envoyer : le QR code, avec le nom du jeu dessous
    const c = document.createElement('canvas'); QR.dessiner(c, a, {px: 16, titre: j.nom});
    const l = document.createElement('a'); l.download = 'QR code - ' + nomFichier(j.nom) + '.png'; l.href = c.toDataURL('image/png');
    document.body.appendChild(l); l.click(); l.remove();
  };
}
$('jNom').oninput = () => { const j = jeuCourant(); if(!j) return; j.nom = $('jNom').value; changer(false); $('jeuNom').textContent = j.nom || 'Sans nom'; };

/* ---------- Galerie photos ---------- */
const filtreHeure = h => h === 'nuit' ? 'brightness(.45) saturate(.8)' : h === '19h' ? 'brightness(.72)' : h === '17h' ? 'brightness(1.08)' : 'none';
function vignetteDessin(im){
  const k = JSON.stringify(im.reglages);
  if(vignettes[k]) return vignettes[k];
  if(!window.Manoir || !window.Manoir.creer) return '';
  const c = document.createElement('canvas'); c.style.cssText = 'width:320px;height:220px;display:block'; $('cachette').appendChild(c);
  const m = window.Manoir.creer(c, im.reglages);
  try{ vignettes[k] = c.toDataURL('image/jpeg', .72); }catch(e){ vignettes[k] = ''; }
  if(m) m.arreter(); c.remove();
  return vignettes[k];
}
const srcImage = im => im.type === 'photo' ? (apercuSrc[im.id] || im.fichier) : vignetteDessin(im);
const usages = im => {
  const r = [], a = p => p.elements.some(e => e.type === 'image' && e.image === im.id);
  P.jeux.forEach(j => toutes(j).forEach(p => { if(a(p)) r.push(j.nom + ' › ' + p.nom); }));
  P.tableaux.forEach(t => { if(a(t.page)) r.push('Galerie des tableaux › ' + t.nom); });
  return r;
};
function rendreImages(){
  $('images').innerHTML = P.images.map((im, i) => `<button type="button" class="carte-image" data-i="${esc(im.id)}" aria-pressed="${im.id === sel.image}" style="background-image:url('${esc(srcImage(im))}')"><span class="num">Image ${i + 1}</span><span class="nom">${esc(im.nom)}</span></button>`).join('')
    + '<button type="button" class="carte-image nouveau" id="nouvellePhoto"><span><b>＋</b>Une photo</span></button>'
    + '<button type="button" class="carte-image nouveau" id="nouveauDessin"><span><b>＋</b>Une version du manoir</span></button>';
  $('images').querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { sel.image = b.dataset.i; rendreImages(); }; });
  $('nouvellePhoto').onclick = () => { if(!cle){ ouvrirCle('Pour ajouter une photo, il faut d\'abord ta clé GitHub (une fois sur cet appareil) : la photo est envoyée sur ton site.'); return; } $('fichierPhoto').click(); };
  $('nouveauDessin').onclick = () => {
    const src = trouver(P.images, sel.image), r = src && src.type === 'dessin' ? src.reglages : REGLAGES_DEPART;
    const im = {id: nouvelId('i'), nom: 'Le manoir (autre version)', type: 'dessin', base: 'manoir', reglages: clone(r)};
    P.images.push(im); sel.image = im.id; changer(true); rendreImages(); $('iNom').focus(); $('iNom').select();
  };
  const im = trouver(P.images, sel.image);
  $('imageFiche').hidden = !im; if(!im) return;
  $('iNom').value = im.nom || '';
  $('iBase').textContent = im.type === 'photo' ? 'Une photo.' : 'Un dessin animé : le manoir, dessiné par Claude. Ses réglages :';
  const r = $('reglagesImage'); r.innerHTML = '';
  if(im.type === 'dessin') REGLAGES.forEach(([k, lib, opts]) => {
    const bloc = document.createElement('div'); bloc.className = 'champ';
    bloc.innerHTML = `<span class="lib" id="lib-${k}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="lib-${k}"></div>`;
    r.appendChild(bloc);
    seg(bloc.lastChild, opts, () => im.reglages[k], v => { im.reglages[k] = v; changer(true); const b = $('images').querySelector(`[data-i="${CSS.escape(im.id)}"]`); if(b) b.style.backgroundImage = `url('${srcImage(im)}')`; });
  });
  const p = pageCourante();
  $('iPoser').hidden = !p;
  if(p){ $('iPoser').textContent = 'Mettre cette image sur « ' + p.nom + ' »'; $('iPoser').onclick = () => { ajouter('image', im.id); choisirOnglet('page'); }; }
  const u = usages(im);
  $('iUtilise').textContent = u.length ? 'Utilisée dans : ' + u.join(' ; ') + '.' : 'Pas encore utilisée.';
  confirmer($('iSuppr'), () => {
    if(u.length){ etat('Cette image sert dans ' + u.join(' ; ') + ' : retire-la d\'abord de ces pages.', 'err'); return; }
    P.images.splice(P.images.indexOf(im), 1); sel.image = ''; verifierSelection(); changer(false); rendreImages();
  });
}
$('iNom').oninput = () => { const im = trouver(P.images, sel.image); if(!im) return; im.nom = $('iNom').value; const c = $('images').querySelector(`[data-i="${CSS.escape(im.id)}"] .nom`); if(c) c.textContent = im.nom; changer(); };
$('idees').oninput = () => { P.idees = $('idees').value; changer(false); };
async function reduirePhoto(f){   // au plus 1600 px de côté, en JPEG : assez beau, et léger pour le téléphone
  const url = URL.createObjectURL(f), img = new Image();
  try{ await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; }); }
  finally{ setTimeout(() => URL.revokeObjectURL(url), 1000); }
  const k = Math.min(1, 1600/Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth*k)); c.height = Math.max(1, Math.round(img.naturalHeight*k));
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .85);
}
$('fichierPhoto').onchange = async ev => {
  const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
  if(!f || enCours) return;
  enCours = true; etat('Envoi de la photo sur ton site…');
  try{
    const data = await reduirePhoto(f), id = nouvelId('i'), fichier = 'images/' + id + '.jpg';
    const arbre = await envoyer([{chemin: 'atelier/' + fichier, b64: data.split(',')[1]}], 'Atelier : une photo ajoutée le ' + quand(new Date()));
    apercuSrc[id] = data;
    P.images.push({id, nom: (f.name || 'Photo').replace(/\.[^.]+$/, '').slice(0, 40) || 'Photo', type: 'photo', fichier, sha: arbre[0].sha});
    sel.image = id; changer(true); rendreImages(); montrerEtat(); etat('Photo ajoutée ✓', 'ok');
  }catch(r){ etat(r && typeof r.status === 'number' ? await raison(r) : 'Cette photo ne s\'ouvre pas ici (format inconnu ?).', 'err'); }
  finally{ enCours = false; }
};

/* ---------- Galerie des personnages ---------- */
const initiale = n => (String(n || '?').replace(/^(l'|l’|le |la |les )/i, '').trim().charAt(0) || '?').toUpperCase();
function optionsVoix(){
  const g = {jeu: 'voix de synthèse libre', femme: 'femme, Mistral', homme: 'homme, Mistral (accent)', luc: 'à enregistrer'};
  return VOIX.filter(v => !v.ecoute).map(v => [v.id, v.nom, (g[v.groupe] || '') + (v.fichier || v.groupe === 'luc' ? '' : ' · pas encore d\'échantillon')]);
}
function rendrePersos(){
  const box = $('persos'); box.innerHTML = '';
  P.personnages.forEach((p, i) => {
    const c = document.createElement('div'); c.className = 'perso';
    const dans = P.jeux.filter(j => j.personnages.includes(p.id)).map(j => j.nom);
    c.innerHTML = `
      <div class="perso-tete"><span class="pastille" style="background:${esc(p.couleur || COULEURS[0])}">${esc(initiale(p.nom))}</span>
        <input type="text" class="nom" aria-label="Nom du personnage" value="${esc(p.nom)}" autocomplete="off">
        <button type="button" class="petit danger suppr">Supprimer</button></div>
      <label class="champ"><span class="lib">Qui est-ce ? Son rôle</span><textarea class="role">${esc(p.role || '')}</textarea></label>
      <label class="champ"><span class="lib">Le nom qui s'affiche quand il appelle</span><input type="text" class="affiche" value="${esc(p.affiche || '')}" placeholder="Numéro masqué" autocomplete="off"></label>
      <div class="champ"><span class="lib" id="lv-${i}">Sa voix</span><div class="voix-choix"><div class="lv" data-lab="lv-${i}"></div><button type="button" class="petit ecoute">▶ Écouter</button></div></div>
      <div class="champ"><span class="lib">Sa couleur</span><div class="couleurs">${COULEURS.map(k => `<button type="button" data-k="${k}" aria-label="Couleur ${k}" aria-pressed="${k === p.couleur}" style="background:${k}"></button>`).join('')}</div></div>
      <p class="aide">${dans.length ? 'Dans : ' + esc(dans.join(', ')) : 'Dans aucun jeu pour l\'instant (onglet Le jeu).'}</p>`;
    box.appendChild(c);
    c.querySelector('.nom').oninput = e => { p.nom = e.target.value; c.querySelector('.pastille').textContent = initiale(p.nom); changer(false); };
    c.querySelector('.affiche').oninput = e => { p.affiche = e.target.value; changer(false); };
    c.querySelector('.role').oninput = e => { p.role = e.target.value; changer(false); };
    const ec = c.querySelector('.ecoute');
    const majEcoute = () => { const v = VOIX.find(x => x.id === p.voix); ec.disabled = !(v && v.fichier); ec.style.opacity = ec.disabled ? .4 : 1; };
    liste(c.querySelector('.lv'), optionsVoix(), p.voix || 'siwis', v => { p.voix = v; changer(false); majEcoute(); });
    majEcoute();
    ec.onclick = () => jouer(p.voix, ec);
    c.querySelector('.couleurs').onclick = e => { const b = e.target.closest('[data-k]'); if(!b) return; p.couleur = b.dataset.k; c.querySelectorAll('.couleurs button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); c.querySelector('.pastille').style.background = p.couleur; changer(false); };
    confirmer(c.querySelector('.suppr'), () => {
      P.personnages.splice(P.personnages.indexOf(p), 1);
      P.jeux.forEach(j => { j.personnages = j.personnages.filter(x => x !== p.id); });
      rendrePersos(); changer(false);
    });
  });
  if(!P.personnages.length) box.innerHTML = '<p class="aide">Aucun personnage pour l\'instant.</p>';
}
$('ajouterPerso').onclick = () => {
  const p = {id: nouvelId('p'), nom: 'Nouveau personnage', affiche: '', role: '', voix: 'siwis', couleur: COULEURS[P.personnages.length % COULEURS.length]};
  P.personnages.push(p); rendrePersos(); changer(false);
  const champs = $('persos').querySelectorAll('.nom'), dernier = champs[champs.length - 1];
  if(dernier){ dernier.focus(); dernier.select(); dernier.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); }
};

/* ---------- Galerie des énigmes ---------- */
function rendreEnigmes(){
  const box = $('enigmes'); box.innerHTML = '';
  P.enigmes.forEach(q => {
    const c = document.createElement('div'); c.className = 'enigme';
    const dans = P.jeux.filter(j => j.enigmes.includes(q.id)).map(j => j.nom);
    c.innerHTML = `<label class="champ"><span class="lib">Son nom</span><input type="text" class="nom" autocomplete="off"></label>
      <label class="champ"><span class="lib">L'énigme (ce que lit le joueur)</span><textarea class="question"></textarea></label>
      <label class="champ"><span class="lib">La réponse</span><input type="text" class="reponse" autocomplete="off"></label>
      <label class="champ"><span class="lib">Un indice, si le joueur bloque</span><textarea class="indice"></textarea></label>
      <p class="aide">${dans.length ? 'Dans : ' + esc(dans.join(', ')) : 'Dans aucun jeu pour l\'instant (onglet Le jeu).'}</p>
      <div class="rangee"><button type="button" class="petit danger suppr">Supprimer cette énigme</button></div>`;
    box.appendChild(c);
    ['nom', 'question', 'reponse', 'indice'].forEach(k => { const x = c.querySelector('.' + k); x.value = q[k] || ''; x.oninput = () => { q[k] = x.value; changer(false); }; });
    confirmer(c.querySelector('.suppr'), () => { P.enigmes.splice(P.enigmes.indexOf(q), 1); P.jeux.forEach(j => { j.enigmes = j.enigmes.filter(x => x !== q.id); }); rendreEnigmes(); changer(false); });
  });
  if(!P.enigmes.length) box.innerHTML = '<p class="aide">Aucune énigme pour l\'instant.</p>';
}
/* ---------- Galerie des tableaux : les tableaux archivés, des idées pour plus tard ---------- */
function rendreTableaux(){
  const box = $('tableaux'), j = jeuCourant();
  box.innerHTML = P.tableaux.length ? '' : '<p class="aide">Aucun tableau archivé pour l\'instant.</p>';
  P.tableaux.forEach(t => {
    const c = document.createElement('div'); c.className = 'enigme';
    const n = t.page.elements.length;
    c.innerHTML = `<label class="champ"><span class="lib">Son nom</span><input type="text" class="nom" autocomplete="off"></label>
      <p class="aide">${t.depuis ? 'Venu du jeu « ' + esc(t.depuis) + ' » · ' : ''}${n} élément${n > 1 ? 's' : ''}</p>
      <div class="rangee">${j ? '<button type="button" class="petit prendre">＋ En mettre une copie dans « ' + esc(j.nom || 'Sans nom') + ' »</button>' : ''}<button type="button" class="petit danger suppr">Supprimer de la galerie</button></div>`;
    box.appendChild(c);
    const nm = c.querySelector('.nom'); nm.value = t.nom || ''; nm.oninput = () => { t.nom = nm.value; changer(false); };
    if(j) c.querySelector('.prendre').onclick = () => reprendreTableau(t);
    confirmer(c.querySelector('.suppr'), () => { P.tableaux.splice(P.tableaux.indexOf(t), 1); changer(false); rendreTableaux(); rendreMenu(); });
  });
}
function reprendreTableau(t){   // une copie du tableau archivé, à la fin du jeu ouvert ; il reste dans la galerie
  const j = jeuCourant(); if(!j) return;
  const p = clone(t.page), ids = {};
  p.id = nouvelId('pg');
  p.elements.forEach(e => { ids[e.id] = nouvelId('e'); e.id = ids[e.id]; if(e.fonction && e.fonction.type === 'page' && !trouver(toutes(j), e.fonction.cible)) e.fonction = {type: 'rien'}; });
  ['tel', 'pc'].forEach(f => { const m = {}; Object.keys(p.mises[f] || {}).forEach(k => { if(ids[k]) m[ids[k]] = p.mises[f][k]; }); p.mises[f] = m; });
  j.pages.push(p); sel.page = p.id; sel.el = null;
  changer(true); rendreCote(); choisirOnglet('page');
  etat('« ' + (p.nom || 'Sans nom') + ' » est ajouté en dernière page.', 'ok'); setTimeout(montrerEtat, 4000);
}
$('ajouterEnigme').onclick = () => {
  const q = {id: nouvelId('q'), nom: 'Énigme ' + (P.enigmes.length + 1), question: '', reponse: '', indice: ''};
  P.enigmes.push(q); rendreEnigmes(); changer(false);
  const champs = $('enigmes').querySelectorAll('.nom'), dernier = champs[champs.length - 1];
  if(dernier){ dernier.focus(); dernier.select(); dernier.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); }
};

/* ---------- Galerie des voix ---------- */
const lecteur = new Audio(); let boutonJoue = null;
function arreter(){ try{ lecteur.pause(); }catch(e){} if(boutonJoue){ boutonJoue.classList.remove('joue'); boutonJoue.innerHTML = boutonJoue._txt; boutonJoue = null; } }
function jouer(id, b){
  const v = VOIX.find(x => x.id === id); if(!v || !v.fichier) return;
  const deja = boutonJoue === b; arreter(); if(deja) return;
  lecteur.src = 'voix/' + v.fichier; boutonJoue = b; b._txt = b.innerHTML; b.classList.add('joue'); b.innerHTML = b.classList.contains('jouer') ? '■' : '■ Arrêter';
  const p = lecteur.play(); if(p && p.catch) p.catch(() => { arreter(); etat('Le son ne démarre pas ici : monte le volume, ou ouvre la page dans Chrome ou Safari.', 'err'); });
}
lecteur.onended = arreter;
function rendreVoix(){
  const box = $('listeVoix'); if(!VOIX.length){ box.innerHTML = '<p class="aide">Chargement des voix…</p>'; return; }
  const qui = id => P.personnages.filter(p => p.voix === id).map(p => p.nom || 'sans nom');
  const ligne = v => {
    const q = qui(v.id), ret = P.voix.retenues.includes(v.id);
    return `<div class="voix"><button type="button" class="jouer" data-j="${esc(v.id)}" aria-label="Écouter ${esc(v.nom)}" ${v.fichier ? '' : 'disabled'}>▶</button>
      <div class="txt"><b>${esc(v.nom)}</b><small>${esc(v.note || '')}${v.fichier || v.groupe === 'luc' ? '' : ' · pas d\'échantillon gratuit'}</small>${q.length ? `<em>Voix de : ${esc(q.join(', '))}</em>` : ''}</div>
      ${v.ecoute ? '' : `<button type="button" class="etoile" data-e="${esc(v.id)}" aria-pressed="${ret}" aria-label="Garder ${esc(v.nom)}">${ret ? '★' : '☆'}</button>`}</div>`;
  };
  const groupe = (g, titre, aide) => { const l = VOIX.filter(v => v.groupe === g); return l.length ? `<h2>${titre}</h2>${aide ? `<p class="aide">${aide}</p>` : ''}${l.map(ligne).join('')}` : ''; };
  box.innerHTML =
    groupe('jeu', 'Voix libres, et un essai', 'Siwis, une voix de synthèse libre ; et un appel entier dit par une voix de Mistral.')
    + groupe('femme', 'Voix de femmes, en français (Mistral)', 'Mistral n\'a pas encore de voix d\'homme en français.')
    + groupe('homme', 'Voix d\'hommes (Mistral)', 'Leurs échantillons sont en anglais : en français, elles parleront avec un accent. Ça peut aller à un personnage étranger.')
    + groupe('luc', 'Ta voix', 'Quand tu auras lu le texte (5 humeurs), Claude la fabrique et elle sert à tes personnages.')
    + '<h2>Une vraie personne</h2><div class="encadre">Un proche peut aussi prêter sa voix, <b>avec son accord</b> : il lit le texte à voix haute, et Claude fabrique sa voix. Jamais la voix de quelqu\'un sans son accord.</div>'
    + '<div class="encadre">Les voix « pas d\'échantillon gratuit » : Claude peut leur faire dire une phrase pour les écouter (environ 0,002 $ chacune, sur le compte Mistral). Demande-lui.</div>';
  box.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => jouer(b.dataset.j, b); });
  box.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => {
    const id = b.dataset.e, r = P.voix.retenues, i = r.indexOf(id);
    if(i < 0) r.push(id); else r.splice(i, 1);
    b.setAttribute('aria-pressed', String(i < 0)); b.textContent = i < 0 ? '★' : '☆'; changer(false);
  }; });
}

function toutRendre(){ verifierSelection(); $('idees').value = P.idees || ''; rendreCote(); rendreMenu(); choisirOnglet(onglet); }

/* ---------- GitHub : lire, et envoyer plusieurs fichiers en une fois ---------- */
const versB64 = t => { const u = new TextEncoder().encode(t); let s = ''; for(let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
const depuisB64 = b => new TextDecoder().decode(Uint8Array.from(atob(String(b).replace(/\s/g, '')), c => c.charCodeAt(0)));
async function api(methode, chemin, corps){
  const r = await fetch('https://api.github.com/repos/' + DEPOT + chemin, {
    method: methode, cache: 'no-store',
    headers: Object.assign({'Authorization': 'Bearer ' + cle, 'Accept': 'application/vnd.github+json'}, corps ? {'Content-Type': 'application/json'} : {}),
    body: corps ? JSON.stringify(corps) : undefined
  });
  if(!r.ok) throw r;
  return r.status === 204 ? null : r.json();
}
async function envoyer(fichiers, message){   // un seul envoi (un seul « commit ») pour tous les fichiers ; rend la liste des fichiers envoyés
  for(let essai = 0; ; essai++){
    try{
      const ref = await api('GET', '/git/ref/heads/main'), parent = ref.object.sha;
      const c = await api('GET', '/git/commits/' + parent), arbre = [];
      for(const f of fichiers){
        if(f.sha){ arbre.push({path: f.chemin, mode: '100644', type: 'blob', sha: f.sha}); continue; }   // un fichier déjà sur GitHub (une photo) : rien à renvoyer
        const b = await api('POST', '/git/blobs', {content: f.b64 || versB64(f.texte), encoding: 'base64'});
        arbre.push({path: f.chemin, mode: '100644', type: 'blob', sha: b.sha});
      }
      const t = await api('POST', '/git/trees', {base_tree: c.tree.sha, tree: arbre});
      const n = await api('POST', '/git/commits', {message, tree: t.sha, parents: [parent], author: MOI, committer: MOI});
      await api('PATCH', '/git/refs/heads/main', {sha: n.sha});
      return arbre;
    }catch(r){
      if(essai < 1 && r && (r.status === 409 || r.status === 422)) continue;   // quelqu'un a envoyé entre-temps : on recommence une fois
      throw r;
    }
  }
}
async function raison(r){
  if(!r || typeof r.status !== 'number') return 'Pas de réponse de GitHub : le réseau est-il là ?';
  let m = ''; try{ m = (await r.json()).message || ''; }catch(e){}
  if(r.status === 401) return 'GitHub ne reconnaît pas la clé (fausse, ou expirée). Refais-en une : menu ☰ → Ta clé GitHub.';
  if(r.status === 403 || r.status === 404){
    if(/approv|pending/i.test(m)) return 'La clé attend ton approbation dans l\'organisation jeu-interactif (menu ☰ → Ta clé GitHub : la marche à suivre).';
    return 'La clé n\'a pas le droit d\'écrire sur le site. Vérifie : organisation jeu-interactif, dépôt jeu-interactif.github.io, « Contents » en Read and write.';
  }
  return 'GitHub refuse (' + r.status + (m ? ' : ' + m : '') + ').';
}
const quand = d => { const z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' à ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
let enCours = false;

/* ---------- le travail en cours sur le site : la branche atelier-travail ----------
   Un seul commit, remplacé à chaque envoi (pas d'historique qui grossit) ; GitHub Pages ne publie que main : le site n'est pas reconstruit. */
async function lireDistant(chemin, ref){   // un fichier du dépôt (avec la clé) ; null s'il n'existe pas
  const r = await fetch('https://api.github.com/repos/' + DEPOT + '/contents/' + chemin + '?ref=' + encodeURIComponent(ref), {cache: 'no-store', headers: {'Authorization': 'Bearer ' + cle, 'Accept': 'application/vnd.github.raw+json'}});
  if(r.status === 404) return null;
  if(!r.ok) throw r;
  let o = await r.json();
  if(o && o.encoding === 'base64' && typeof o.content === 'string') o = JSON.parse(depuisB64(o.content));
  return o;
}
let branche = null;   // la branche atelier-travail existe-t-elle ? (null : pas encore su)
async function lireTravail(){   // le travail en cours gardé sur le site ; null s'il n'y en a pas encore
  const l = await api('GET', '/git/matching-refs/heads/' + BRANCHE);
  branche = Array.isArray(l) && l.some(x => x.ref === 'refs/heads/' + BRANCHE);
  return branche ? lireDistant(FICHIER, BRANCHE) : null;
}
let envoye = '', tEnvoi = 0, envoiEnCours = false, dernierEnvoi = 0, tSynchro = 0;
function prevoirEnvoi(vite){   // quelques secondes après le dernier changement (et pas plus d'un envoi toutes les 15 s)
  if(!cle) return;
  clearTimeout(tEnvoi);
  tEnvoi = setTimeout(envoyerTravail, vite ? 0 : Math.max(4000, dernierEnvoi + 15000 - Date.now()));
}
async function envoyerTravail(){
  if(!cle) return;
  if(envoiEnCours){ prevoirEnvoi(); return; }
  const copie = clone(P), s = sansDates(copie);
  if(s === envoye){ if(ennuiEnvoi){ ennuiEnvoi = ''; montrerEtat(); } return; }
  envoiEnCours = true; dernierEnvoi = Date.now();
  try{
    const t = await api('POST', '/git/trees', {tree: [{path: FICHIER, mode: '100644', type: 'blob', content: JSON.stringify(copie, null, 2) + '\n'}]});
    const c = await api('POST', '/git/commits', {message: 'Atelier : le travail en cours, le ' + quand(new Date()), tree: t.sha, parents: [], author: MOI, committer: MOI});
    if(branche === false) await api('POST', '/git/refs', {ref: 'refs/heads/' + BRANCHE, sha: c.sha});
    else {
      try{ await api('PATCH', '/git/refs/heads/' + BRANCHE, {sha: c.sha, force: true}); }
      catch(r){ if(r && (r.status === 404 || r.status === 422)) await api('POST', '/git/refs', {ref: 'refs/heads/' + BRANCHE, sha: c.sha}); else throw r; }
    }
    branche = true; envoye = s; marquerVu(copie.modifie); ennuiEnvoi = '';
  }catch(r){
    const avant = ennuiEnvoi; ennuiEnvoi = await raison(r);
    if(ennuiEnvoi !== avant) etat(ennuiEnvoi, 'err');
    dernierEnvoi = Date.now() + 45000;   // on réessaie dans une minute
  }finally{
    envoiEnCours = false;
    if(sansDates(P) !== envoye) prevoirEnvoi();
    montrerEtat();
  }
}
async function synchroniser(){   // au retour sur l'atelier, ou quand la clé arrive : l'autre appareil a-t-il avancé ?
  if(!cle || envoiEnCours) return;
  tSynchro = Date.now();
  let o = null;
  try{ o = await lireTravail(); }catch(r){ return; }
  if(!o || o.format !== 3){ prevoirEnvoi(true); return; }
  const q = completer(o), sq = sansDates(q), vu = lireVu();
  if(sq === sansDates(P)){ envoye = sq; marquerVu(P.modifie); if(ennuiEnvoi){ ennuiEnvoi = ''; montrerEtat(); } return; }
  if(temps(q) > temps(P)){   // le plus récent gagne ; l'autre est gardé dans « Mes sauvegardes »
    if(P.modifie && P.modifie !== vu) garderSecurite(P, 'ton travail sur cet appareil, remplacé par celui de ton autre appareil (plus récent)');
    remplacer(q); envoye = sq; marquerVu(q.modifie); if(sansDates(P) !== envoye) prevoirEnvoi();
    etat('Repris le travail de ton autre appareil ✓', 'ok');
  } else {
    if(q.modifie && q.modifie !== vu) garderSecurite(q, 'le travail de ton autre appareil, remplacé par celui de cet appareil (plus récent)');
    prevoirEnvoi(true);
  }
}
document.addEventListener('visibilitychange', () => {
  if(document.hidden){ if(cle && sansDates(P) !== envoye && !envoiEnCours){ clearTimeout(tEnvoi); envoyerTravail(); } }
  else if(cle && Date.now() - tSynchro > 20000) synchroniser();
});

/* ---------- les sauvegardes : « Sauvegarder », comme une photo de l'atelier à ce moment-là ---------- */
function copiesIci(){ try{ const l = JSON.parse(localStorage.getItem(K_SAUVEGARDES) || '[]'); return Array.isArray(l) ? l : []; }catch(e){ return []; } }
function garderCopieIci(c){   // c : {nom, genre: 'sauvegarde' ou 'securite', note, quand, texte} ; les 20 dernières
  let l = copiesIci().filter(x => x.texte !== c.texte && !(x.genre === c.genre && x.nom === c.nom));
  l.unshift(c); l = l.slice(0, 20);
  for(;;){ try{ localStorage.setItem(K_SAUVEGARDES, JSON.stringify(l)); return true; }catch(e){ if(l.length <= 1) return false; l.pop(); } }
}
const nomDate = d => { const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + 'h' + z(d.getMinutes()); };
const dateDuNom = nom => { const r = /^(\d{4})-(\d\d)-(\d\d)_(\d\d)h(\d\d)/.exec(nom); return r ? new Date(+r[1], r[2] - 1, +r[3], +r[4], +r[5]) : null; };
function garderSecurite(o, note){ const d = new Date(); garderCopieIci({nom: nomDate(d), genre: 'securite', note, quand: d.toISOString(), texte: JSON.stringify(o)}); }
let dernierSauve = '', listeSite = null;
async function sauvegarder(){
  if(enCours) return;
  const m = M(); if(m && m.ecrit && m.ecrit()) m.finirEcrire();
  noter();
  if(sansDates(P) === dernierSauve){ etat('Déjà sauvegardé ✓', 'ok'); return; }
  const d = new Date(), nom = nomDate(d);
  P.enregistre = d.toISOString(); garderIci();
  const texte = JSON.stringify(P, null, 2) + '\n', s = sansDates(P);
  const ici = () => garderCopieIci({nom, genre: 'sauvegarde', quand: d.toISOString(), texte});
  if(!cle){ ici(); dernierSauve = s; etat('Sauvegardé sur cet appareil ✓', 'ok'); if(onglet === 'sauvegardes') rendreSauvegardes(); return; }
  enCours = true; etat('Sauvegarde…');
  try{
    await envoyer([{chemin: FICHIER, texte}, {chemin: SAUVEGARDES + nom + '.json', texte}], 'Atelier : sauvegarde du ' + quand(d));
    dernierSauve = s; listeSite = null; etat('Sauvegardé ✓', 'ok');
  }catch(r){ ici(); dernierSauve = s; etat('Sauvegardé sur cet appareil seulement. ' + await raison(r), 'err'); }
  finally{ enCours = false; if(onglet === 'sauvegardes') rendreSauvegardes(); }
}
$('sauvegarder').onclick = sauvegarder;
async function rendreSauvegardes(){
  $('sOu').textContent = cle
    ? 'Avec ta clé, ton travail et tes sauvegardes sont aussi sur ton site : tu les retrouves sur ton téléphone et sur ton ordinateur.'
    : 'Sans clé GitHub, ton travail et tes sauvegardes restent seulement sur cet appareil. Avec la clé (menu ☰ → Ta clé GitHub), ils iraient aussi sur ton site : tu les retrouverais sur ton téléphone et sur ton ordinateur.';
  const box = $('listeSauvegardes');
  if(cle && !listeSite){
    box.innerHTML = '<p class="aide">Lecture des sauvegardes de ton site…</p>';
    try{
      const l = await api('GET', '/contents/' + SAUVEGARDES.replace(/\/$/, '') + '?ref=main');
      listeSite = (Array.isArray(l) ? l : []).filter(f => /\.json$/.test(f.name)).map(f => ({ou: 'site', nom: f.name.replace(/\.json$/, ''), chemin: f.path}));
    }catch(r){ if(r && r.status === 404) listeSite = []; else { box.innerHTML = '<p class="aide">' + esc(await raison(r)) + '</p>'; return; } }
    if(onglet !== 'sauvegardes') return;
  }
  const tout = (cle ? listeSite : []).map(x => Object.assign(x, {d: dateDuNom(x.nom)}))
    .concat(copiesIci().map(c => ({ou: 'ici', nom: c.nom, genre: c.genre, note: c.note, texte: c.texte, d: new Date(c.quand)})))
    .sort((a, b) => (b.d || 0) - (a.d || 0));
  if(!tout.length){ box.innerHTML = '<p class="aide">Pas encore de sauvegarde. Touche « Sauvegarder », en haut, quand tu veux garder l\'état de ton atelier (le soir, par exemple).</p>'; return; }
  const date = x => x.d && !isNaN(x.d) ? quand(x.d) : x.nom;
  box.innerHTML = tout.map((x, i) => `<div class="sauv${x.genre === 'securite' ? ' securite' : ''}"><div class="txt"><b>${x.genre === 'securite' ? 'Copie de sécurité' : 'Sauvegarde'} du ${esc(date(x))}</b><small>${x.ou === 'site' ? 'sur ton site' : 'sur cet appareil'}${x.note ? ' · ' + esc(x.note) : ''}</small></div><button type="button" class="petit" data-i="${i}">Revenir à celle-ci</button></div>`).join('');
  box.querySelectorAll('[data-i]').forEach(b => confirmer(b, () => revenirA(tout[+b.dataset.i], date(tout[+b.dataset.i]))));
}
async function revenirA(x, date){
  let o = null;
  try{ o = x.ou === 'ici' ? JSON.parse(x.texte) : await lireDistant(x.chemin, 'main'); }catch(e){}
  if(!o || o.format !== 3){ etat('Cette sauvegarde ne s\'ouvre pas.', 'err'); return; }
  remplacer(o); P.modifie = new Date().toISOString(); garderIci(); prevoirEnvoi();
  etat('Revenu à la ' + (x.genre === 'securite' ? 'copie' : 'sauvegarde') + ' du ' + date + ' ✓ (↶ pour annuler)', 'ok');
}

/* ---------- mettre un jeu en ligne : le jeu fini, à son propre lien ---------- */
const sansAccent = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
function adresseLibre(j){
  const b = sansAccent(j.nom || 'jeu').toLowerCase().replace(/['’]/g, ' ').replace(/\b(l|le|la|les|un|une|des|d|de|du)\b/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'jeu';
  const prises = P.jeux.filter(x => x !== j).map(x => x.adresse);
  let a = b, n = 2; while(prises.includes(a)) a = b + '-' + n++;
  return a;
}
const versHtml = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function iconeLettre(t, nom){   // si l'accueil n'a pas d'image : l'initiale du jeu
  const c = document.createElement('canvas'); c.width = c.height = t; const g = c.getContext('2d');
  g.fillStyle = '#12201d'; g.fillRect(0, 0, t, t); g.fillStyle = '#7cc4b0'; g.font = '700 ' + Math.round(t*.55) + 'px Georgia,serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(initiale(nom), t/2, t*.54);
  return c;
}
async function finaliser(){
  if(enCours) return;
  if(!cle){ ouvrirCle('Pour mettre un jeu en ligne, il faut d\'abord ta clé GitHub (une fois sur cet appareil).'); return; }
  const j = jeuCourant(); if(!j) return;
  if(!(j.nom || '').trim()){ etat('Donne d\'abord un nom au jeu.', 'err'); $('jNom').focus(); return; }
  const photos = [];
  for(const p of j.pages) for(const e of p.elements){ const im = e.type === 'image' && trouver(P.images, e.image); if(im && im.type === 'photo' && !photos.includes(im)) photos.push(im); }
  const sansSha = photos.find(im => !im.sha);
  if(sansSha){ etat('La photo « ' + sansSha.nom + ' » n\'est pas sur le site : remets-la dans la galerie.', 'err'); return; }
  enCours = true; etat('Mise en ligne de « ' + j.nom + ' »…');
  const m = M();
  try{
    m.edition(false); m.montrer(j.pages[0].id); await new Promise(r => setTimeout(r, 500));
    const i192 = m.vignette(192) || iconeLettre(192, j.nom), i512 = m.vignette(512) || iconeLettre(512, j.nom);
    m.montrer(sel.page); m.edition(mode === 'modifier');
    const r = await fetch('../moteur/index.html', {cache: 'no-store'}); if(!r.ok) throw new Error('moteur');
    const adr = j.adresse || adresseLibre(j), dossier = 'jeux/' + adr + '/', d = new Date();
    const court = (j.nom.length > 14 ? j.nom.replace(/^(l'|l’|le |la |les )/i, '').split(/\s+/).slice(-1)[0] : j.nom).slice(0, 14);
    let html = await r.text();
    html = html.replace(/<title>[^<]*<\/title>/, '<title>' + versHtml(j.nom) + '</title>')
               .replace('<!--MANIFESTE-->', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" type="image/png" href="icone-192.png">\n<link rel="apple-touch-icon" href="icone-192.png">\n<meta name="apple-mobile-web-app-title" content="' + versHtml(court) + '">');
    const projet = Object.assign({format: 3, enLigne: d.toISOString()}, resoudre(j, true));
    const manifeste = {name: j.nom, short_name: court, description: 'Un jeu interactif.', id: '/' + dossier, start_url: '/' + dossier, scope: '/' + dossier,
                       display: 'standalone', background_color: '#0b1513', theme_color: '#0b1513', lang: 'fr',
                       icons: [{src: 'icone-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'}, {src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'}, {src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}]};
    const nouveau = clone(P), jn = trouver(nouveau.jeux, j.id); jn.adresse = adr; jn.enLigne = d.toISOString(); nouveau.enregistre = d.toISOString();
    const fichiers = [
      {chemin: dossier + 'index.html', texte: html},
      {chemin: dossier + 'projet.json', texte: JSON.stringify(projet, null, 2) + '\n'},
      {chemin: dossier + 'manifest.webmanifest', texte: JSON.stringify(manifeste, null, 2) + '\n'},
      {chemin: dossier + 'icone-192.png', b64: i192.toDataURL('image/png').split(',')[1]},
      {chemin: dossier + 'icone-512.png', b64: i512.toDataURL('image/png').split(',')[1]},
      {chemin: FICHIER, texte: JSON.stringify(nouveau, null, 2) + '\n'}
    ].concat(photos.map(im => ({chemin: dossier + 'images/' + im.id + '.jpg', sha: im.sha})));
    await envoyer(fichiers, (j.enLigne ? 'Atelier : le jeu « ' + j.nom + ' » mis à jour' : 'Atelier : le jeu « ' + j.nom + ' » mis en ligne') + ' le ' + quand(d));
    const jc = trouver(P.jeux, j.id); if(jc){ jc.adresse = adr; jc.enLigne = d.toISOString(); }   // ce qui a changé pendant l'envoi reste
    changer(false); prevoirEnvoi(true); rendreMenu();
    if(onglet === 'jeu') rendreJeu();
    etat('Jeu en ligne ✓ (lien prêt dans 1 à 2 min)', 'ok');
  }catch(r){ m.edition(mode === 'modifier'); etat(r instanceof Error ? 'Le moteur des jeux ne se charge pas : le réseau est-il là ?' : await raison(r), 'err'); }
  finally{ enCours = false; }
}
$('finaliser').onclick = finaliser;

/* ---------- la clé ---------- */
function ouvrirCle(msg){
  $('cleVoile').hidden = false; $('cleChamp').value = '';
  $('cleMsg').className = ''; $('cleMsg').textContent = msg || (cle ? 'Une clé est gardée sur cet appareil. Tu peux la remplacer.' : '');
  $('cleOublier').hidden = !cle;
  setTimeout(() => $('cleChamp').focus(), 50);
}
function fermerCle(){ $('cleVoile').hidden = true; $('menuBtn').focus(); }
$('cleFermer').onclick = fermerCle;
$('cleVoile').onclick = e => { if(e.target === $('cleVoile')) fermerCle(); };
$('cleOublier').onclick = () => { cle = ''; try{ localStorage.removeItem(K_CLE); localStorage.removeItem('valmont-atelier-cle'); }catch(e){} $('cleOublier').hidden = true; $('cleMsg').className = ''; $('cleMsg').textContent = 'La clé est oubliée sur cet appareil.'; clearTimeout(tEnvoi); ennuiEnvoi = ''; majCleBtn(); montrerEtat(); };
$('cleGarder').onclick = async () => {
  const k = $('cleChamp').value.trim(), msg = $('cleMsg');
  if(!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(k)){ msg.className = 'err'; msg.textContent = 'Ça ne ressemble pas à une clé GitHub : elle commence par github_pat_.'; return; }
  msg.className = ''; msg.textContent = 'Vérification auprès de GitHub…';
  const ancienne = cle; cle = k;
  try{
    await api('GET', '/git/ref/heads/main');
    try{ localStorage.setItem(K_CLE, k); localStorage.removeItem('valmont-atelier-cle'); }catch(e){}
    msg.className = 'ok'; msg.textContent = 'Clé gardée sur cet appareil ✓ Ton travail va maintenant aussi sur ton site.'; $('cleChamp').value = ''; majCleBtn(); dernierSauve = ''; listeSite = null; synchroniser();
    setTimeout(fermerCle, 2600);
  }catch(r){ cle = ancienne; msg.className = 'err'; msg.textContent = await raison(r); }
};
$('cleChamp').onkeydown = e => { if(e.key === 'Enter') $('cleGarder').click(); };
function majCleBtn(){ $('mCleEtat').textContent = cle ? '✓ sur cet appareil' : 'pas encore'; }

/* ---------- plein écran : pas de barre en haut (demandé par Luc le 05/12) ---------- */
const installe = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const enApp = new URLSearchParams(location.search).has('app') || installe();   // ouvert depuis l'icône du bureau, ou installé
const estPlein = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function pleinEcran(on){
  const d = document.documentElement;
  try{
    if(on && !estPlein()){ const f = d.requestFullscreen || d.webkitRequestFullscreen; if(f){ const p = f.call(d, {navigationUI: 'hide'}); if(p && p.catch) p.catch(() => {}); } }
    else if(!on && estPlein()){ const f = document.exitFullscreen || document.webkitExitFullscreen; if(f){ const p = f.call(document); if(p && p.catch) p.catch(() => {}); } }
  }catch(e){}
}
$('pleinBtn').onclick = () => pleinEcran(!estPlein());
if(!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('pleinBtn').hidden = true;   // iPhone : pas de plein écran pour une page
if(enApp) document.addEventListener('pointerdown', function premier(){ document.removeEventListener('pointerdown', premier, true); pleinEcran(true); }, true);

/* ---------- l'atelier comme une application ---------- */
const K_PLUS_TARD = 'atelier-installer-plus-tard';
let invite = null;
function proposer(texte, bouton){
  let tard = 0; try{ tard = +localStorage.getItem(K_PLUS_TARD) || 0; }catch(e){}
  if(installe() || Date.now() - tard < 7*864e5) return;
  if(texte) $('installerTxt').textContent = texte;
  $('installerBtn').hidden = !bouton; $('installer').hidden = false;
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; proposer('', true); });
addEventListener('appinstalled', () => { $('installer').hidden = true; invite = null; });
$('installerBtn').onclick = async () => {
  if(!invite) return;
  invite.prompt();
  try{ const r = await invite.userChoice; if(r && r.outcome === 'accepted') $('installer').hidden = true; }catch(e){}
  invite = null;
};
$('installerPlusTard').onclick = () => { try{ localStorage.setItem(K_PLUS_TARD, String(Date.now())); }catch(e){} $('installer').hidden = true; };
if(/iP(hone|ad|od)/.test(navigator.userAgent) && !installe())
  proposer('Pour l’avoir sur ton écran d’accueil : touche le bouton Partager de Safari, puis « Sur l’écran d’accueil ».', false);
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('../sw.js').catch(() => {});

/* ---------- l'aperçu : la version, et modifier ou essayer ---------- */
function choisirMode(v){
  mode = v; if(v !== 'modifier') sel.el = null;
  seg($('mode'), [['modifier', '✥ Modifier'], ['essayer', '▶ Essayer']], () => mode, choisirMode);
  const m = M(); if(m && m.edition){ m.edition(mode === 'modifier'); appliquer(); }
  if(onglet === 'page'){ rendreCalques(); rendreFiche(); }
}
seg($('format'), [['tel', 'Téléphone'], ['pc', 'Ordinateur']], () => format, v => {
  format = v; cadrer(); const m = M(); if(m && m.format) m.format(format); appliquer();
  if(ONGLETS.includes(onglet)) rendrePanneau();
});
choisirMode('modifier');

/* ---------- au démarrage ---------- */
async function charger(){
  let ici = null, travail = null, site = null;
  try{ const b = localStorage.getItem(K_BROUILLON); if(b) ici = JSON.parse(b); localStorage.removeItem('valmont-atelier-brouillon'); }catch(e){}
  if(!ici || ici.format !== 3) ici = null;
  else if(!('modifie' in ici)) ici.modifie = AVANT_V11;   // gardé par la V10 : c'est le travail en cours de cet appareil
  if(cle){
    try{ travail = await lireTravail(); }catch(e){}
    try{ site = await lireDistant(FICHIER, 'main'); }catch(e){}
  }
  if(!site){ try{ const r = await fetch('atelier.json', {cache: 'no-store'}); if(r.ok) site = await r.json(); }catch(e){} }
  if(travail && travail.format !== 3) travail = null;
  if(site && site.format !== 3) site = null;
  // le plus récent gagne (à égalité : celui de cet appareil) ; ce qu'il remplace est gardé dans « Mes sauvegardes »
  let choisi = ici || travail || site;
  [travail, site].forEach(o => { if(o && temps(o) > temps(choisi)) choisi = o; });
  P = completer(choisi); dernier = sansDates(P);
  const vu = lireVu(), autre = o => !!o && o !== choisi && sansDates(completer(o)) !== dernier;
  [ici, travail, site].forEach(o => { if(o) garderEnLigne(P, completer(o)); });   // un jeu mis en ligne (depuis n'importe quel appareil) reste en ligne
  histo = []; let repris = false;
  if(autre(ici)){
    if(ici.modifie && ici.modifie !== vu) garderSecurite(ici, 'ton travail sur cet appareil, remplacé par celui de ton site (plus récent)');
    histo.push(sansDates(completer(ici))); repris = true;
  }
  if(autre(travail) && travail.modifie && travail.modifie !== vu) garderSecurite(travail, 'le travail de ton autre appareil, remplacé par celui de cet appareil (plus récent)');
  envoye = travail ? sansDates(completer(travail)) : '';
  if(envoye === dernier) marquerVu(P.modifie);
  dernier = sansDates(P);
  histo.push(dernier); pos = histo.length - 1;
  garderIci(); tSynchro = Date.now();
  if(cle && envoye !== dernier) prevoirEnvoi();
  try{ const r = await fetch('voix/voix.json', {cache: 'no-cache'}); if(r.ok) VOIX = await r.json(); }catch(e){}
  if(!VOIX.length) VOIX = [{id: 'siwis', nom: 'Siwis', groupe: 'jeu', fichier: null}];
  if(!sel.jeu && P.jeux.length) sel.jeu = P.jeux[0].id;
  verifierSelection(); onglet = jeuCourant() ? 'page' : 'bienvenue';
  toutRendre(); majAnnuler(); montrerEtat();
  if(repris) etat('Repris ton travail le plus récent (fait sur ton autre appareil) ✓', 'ok');
}
majCleBtn(); cadrer(); brancher(); charger();
})();
