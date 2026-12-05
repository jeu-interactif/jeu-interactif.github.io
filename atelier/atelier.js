/* L'atelier des jeux interactifs (V8 ; demandé par Luc le 05/12/2026).
   C'est l'outil, pas un jeu. Deux étages bien séparés :
   - la bibliothèque de l'atelier : tous les décors, personnages, présentations et voix ;
   - les jeux en préparation : pour chacun, les choix pris dans la bibliothèque (son décor, sa présentation, ses personnages, ses textes).
   Tout est dans atelier/atelier.json. « Mettre ce jeu en ligne » crée le jeu fini à son propre lien : jeux/<nom>/
   (une copie de moteur/index.html, son projet.json, son manifeste et ses icônes), en un seul envoi sur GitHub.
   Les joueurs n'ont que ce lien : le jeu fini ne montre jamais l'atelier.
   Les envois se font avec la clé que Luc a créée lui-même, gardée seulement sur son appareil. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SITE = 'https://jeu-interactif.github.io/';
const DEPOT = 'jeu-interactif/jeu-interactif.github.io', FICHIER = 'atelier/atelier.json';
const MOI = {name: 'LucMareel', email: '203576876+LucMareel@users.noreply.github.com'};   // jamais l'adresse personnelle
const K_CLE = 'atelier-cle', K_BROUILLON = 'atelier-brouillon', K_COURANT = 'atelier-courant';
const REGLAGES_DEPART = {heure: '18h', penombre: 'va-et-vient', nuages: 'quelques', brume: 'legere', hiboux: 'quelques', perche: true};
const DEFAUT = {   // l'atelier de départ : une petite bibliothèque, et un premier jeu d'essai pour la remplir
  format: 2, enregistre: null,
  jeux: [{id: 'j-valmont', nom: "L'Héritage Valmont", titre: "L'Héritage Valmont",
          texte: "Une maison fermée depuis vingt ans, une clé ancienne, et quelqu'un qui en sait plus que toi.",
          bouton: 'Commencer le jeu', decor: 'manoir-crepuscule', presentation: 'classique', personnages: ['inconnu'], adresse: null, enLigne: null}],
  decors: [{id: 'manoir-crepuscule', nom: 'Le manoir au crépuscule', base: 'manoir', reglages: Object.assign({}, REGLAGES_DEPART)}],
  personnages: [{id: 'inconnu', nom: "L'inconnu", affiche: 'Numéro masqué',
                 role: "Il appelle le joueur en vidéo, parle à voix basse et donne le premier indice. On ne sait pas qui il est.",
                 voix: 'siwis', couleur: '#7cc4b0'}],
  presentations: [{id: 'classique', nom: 'Image en haut', disposition: 'carte', montrer: {texte: true, personnages: false}, positions: {}},
                  {id: 'plein-ecran', nom: 'Image en plein écran', disposition: 'fond', montrer: {texte: true, personnages: true}, positions: {}}],
  voix: {retenues: []}, idees: ''
};
const BASES = {manoir: 'le manoir (dessiné par Claude)'};
const REGLAGES = [
  ['heure', "L'heure", [['17h', '17 h'], ['18h', '18 h'], ['19h', '19 h'], ['nuit', 'Nuit']]],
  ['penombre', 'La pénombre', [['va-et-vient', 'Va et vient'], ['fixe', 'Ne bouge pas']]],
  ['nuages', 'Les nuages', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['brume', 'La brume', [['aucune', 'Aucune'], ['legere', 'Légère'], ['epaisse', 'Épaisse']]],
  ['hiboux', 'Les hiboux qui passent', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['perche', 'Le hibou sur la tour', [[true, 'Oui'], [false, 'Non']]]
];
const MONTRER = [['texte', "Le texte d'accueil"], ['personnages', 'Les personnages, sous le bouton']];
const COULEURS = ['#7cc4b0', '#e8b15a', '#d98a8a', '#9fa8e0', '#c9a6e0', '#a9c98a', '#e0c9a6'];
const FORMATS = {tel: [390, 844], pc: [1280, 800]};

let P = clone(DEFAUT), base = JSON.stringify(P), cle = '', VOIX = [], onglet = 'jeux', format = 'tel', bougeOn = false, vignette = '';
const sel = {jeu: '', decor: '', presentation: ''};
try{ cle = localStorage.getItem(K_CLE) || localStorage.getItem('valmont-atelier-cle') || ''; sel.jeu = localStorage.getItem(K_COURANT) || ''; }catch(e){}

function clone(o){ return JSON.parse(JSON.stringify(o)); }
const nouvelId = pre => pre + Date.now().toString(36) + Math.floor(Math.random()*1e3).toString(36);
const trouver = (liste, id) => liste.find(x => x.id === id);
const tableau = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : null;
function completer(p){
  const o = clone(DEFAUT);
  if(!p || typeof p !== 'object') return o;
  if(p.format !== 2) return depuisAncien(p, o);
  o.enregistre = p.enregistre || null; o.idees = typeof p.idees === 'string' ? p.idees : '';
  o.decors = (tableau(p.decors) || o.decors).map(d => Object.assign({base: 'manoir', nom: 'Décor'}, d, {reglages: Object.assign({}, REGLAGES_DEPART, d.reglages || {})}));
  o.personnages = tableau(p.personnages) || o.personnages;
  o.presentations = (tableau(p.presentations) || o.presentations).map(x => Object.assign({nom: 'Présentation', disposition: 'carte'}, x, {montrer: Object.assign({texte: true, personnages: false}, x.montrer || {}), positions: Object.assign({}, x.positions || {})}));
  o.jeux = (tableau(p.jeux) || o.jeux).map(j => Object.assign({nom: 'Nouveau jeu', titre: '', texte: '', bouton: 'Commencer le jeu', adresse: null, enLigne: null}, j, {personnages: Array.isArray(j.personnages) ? j.personnages.slice() : []}));
  o.voix = Object.assign({retenues: []}, p.voix || {}); if(!Array.isArray(o.voix.retenues)) o.voix.retenues = [];
  return o;
}
function depuisAncien(p, o){   // le brouillon de la toute première version de l'atelier (V6-V7), qui ne réglait que le jeu d'essai
  const a = p.accueil || {}, j = o.jeux[0], d = o.decors[0];
  Object.assign(d.reglages, p.decor || {}); delete d.reglages.choisi; delete d.reglages.idees;
  if(p.decor && p.decor.idees) o.idees = p.decor.idees;
  ['titre', 'texte', 'bouton'].forEach(k => { if(typeof a[k] === 'string') j[k] = a[k]; });
  if(a.disposition === 'fond' || (a.positions && Object.keys(a.positions).length)){
    o.presentations.push({id: 'ma-presentation', nom: 'Ma présentation', disposition: a.disposition === 'fond' ? 'fond' : 'carte',
                          montrer: {texte: !(a.montrer && a.montrer.texte === false), personnages: false}, positions: Object.assign({}, a.positions || {})});
    j.presentation = 'ma-presentation';
  }
  if(tableau(p.personnages) && p.personnages.length){
    o.personnages = p.personnages.map(x => { const y = Object.assign({}, x); delete y.appelle; return y; });
    j.personnages = o.personnages.map(x => x.id);
  }
  if(p.voix && Array.isArray(p.voix.retenues)) o.voix.retenues = p.voix.retenues.slice();
  return o;
}
const jeuCourant = () => trouver(P.jeux, sel.jeu) || P.jeux[0] || null;
function verifierSelection(){
  if(!trouver(P.jeux, sel.jeu)) sel.jeu = P.jeux[0] ? P.jeux[0].id : '';
  const j = jeuCourant();
  if(!trouver(P.decors, sel.decor)) sel.decor = (j && trouver(P.decors, j.decor) ? j.decor : (P.decors[0] || {}).id) || '';
  if(!trouver(P.presentations, sel.presentation)) sel.presentation = (j && trouver(P.presentations, j.presentation) ? j.presentation : (P.presentations[0] || {}).id) || '';
  try{ localStorage.setItem(K_COURANT, sel.jeu); }catch(e){}
}

/* ---------- un jeu, tel que le moteur le montre (les choix du jeu, pris dans la bibliothèque) ---------- */
function resoudre(j, opts){
  opts = opts || {};
  j = j || {nom: '', titre: 'Le titre du jeu', texte: "Ici, le texte d'accueil du jeu.", bouton: 'Commencer le jeu', personnages: []};
  const d = (opts.decor && trouver(P.decors, opts.decor)) || trouver(P.decors, j.decor) || P.decors[0] || {base: 'manoir', reglages: REGLAGES_DEPART};
  const pr = (opts.presentation && trouver(P.presentations, opts.presentation)) || trouver(P.presentations, j.presentation) || P.presentations[0] || {};
  return {nom: j.nom, titre: j.titre, texte: j.texte, bouton: j.bouton,
          decor: {id: d.id, nom: d.nom, base: d.base || 'manoir', reglages: clone(d.reglages || {})},
          presentation: {id: pr.id, nom: pr.nom, disposition: pr.disposition || 'carte', montrer: clone(pr.montrer || {}), positions: clone(pr.positions || {})},
          personnages: (j.personnages || []).map(id => trouver(P.personnages, id)).filter(Boolean).map(p => ({id: p.id, nom: p.nom, affiche: p.affiche || '', role: p.role || '', couleur: p.couleur, voix: p.voix}))};
}
const vuApercu = () => resoudre(jeuCourant(), {decor: onglet === 'decors' ? sel.decor : '', presentation: onglet === 'pres' ? sel.presentation : ''});

/* ---------- l'état : enregistré ou pas ---------- */
function etat(texte, cls){ const e = $('etat'); e.className = cls || ''; e.textContent = texte; }
const sale = () => JSON.stringify(P) !== base;
function montrerEtat(){
  if(sale()){
    $('etat').className = 'sale';
    $('etat').innerHTML = 'Pas encore enregistré · <button type="button" id="annuler">annuler</button>';
    $('annuler').onclick = () => { P = completer(JSON.parse(base)); oublierBrouillon(); verifierSelection(); toutRendre(); appliquer(); montrerEtat(); };
  } else etat(P.enregistre ? 'Tout est enregistré' : 'Ton atelier de départ', 'ok');
  $('enregistrer').setAttribute('aria-disabled', String(!sale()));
}
function oublierBrouillon(){ try{ localStorage.removeItem(K_BROUILLON); }catch(e){} $('brouillon').hidden = true; }
let tApp = 0;
function changer(direct){
  try{ if(sale()) localStorage.setItem(K_BROUILLON, JSON.stringify(P)); else localStorage.removeItem(K_BROUILLON); }catch(e){}
  montrerEtat();
  if(direct === false) return;
  clearTimeout(tApp); tApp = setTimeout(appliquer, direct ? 0 : 150);
}

/* ---------- l'aperçu : le moteur des jeux ---------- */
const jeu = $('jeu');
const M = () => { try{ return jeu.contentWindow && jeu.contentWindow.Jeu; }catch(e){ return null; } };
function appliquer(){ const m = M(); if(m) m.appliquer(vuApercu()); }
function brancher(){
  const m = M();
  if(!m){ setTimeout(brancher, 80); return; }
  m.appliquer(vuApercu()); m.bouger(bougeOn);
  m.quandDeplace = pos => { const pr = trouver(P.presentations, sel.presentation); if(pr){ pr.positions = pos; changer(false); } };
  if(!vignette) setTimeout(prendreVignette, 1200);
}
jeu.addEventListener('load', brancher);
function toileDecor(){ try{ return jeu.contentDocument.getElementById('scene'); }catch(e){ return null; } }
function carre(n){   // un carré du décor (le bas, au milieu : là où est le dessin principal)
  const c = toileDecor(); if(!c || !c.width) return null;
  const k = Math.min(c.width, c.height), o = document.createElement('canvas'); o.width = o.height = n;
  o.getContext('2d').drawImage(c, (c.width - k)/2, c.height - k, k, k, 0, 0, n, n);
  return o;
}
function prendreVignette(){ const o = carre(240); if(!o) return; try{ vignette = o.toDataURL('image/jpeg', .75); rendreVignettes(); }catch(e){} }
function cadrer(){
  const [w, h] = FORMATS[format], b = $('boite').getBoundingClientRect();
  const k = Math.max(.1, Math.min((b.width - 20)/w, (b.height - 20)/h, 1)), c = $('cadre');
  c.style.width = Math.floor(w*k) + 'px'; c.style.height = Math.floor(h*k) + 'px'; c.classList.toggle('pc', format === 'pc');
  jeu.style.width = w + 'px'; jeu.style.height = h + 'px'; jeu.style.transform = 'scale(' + k + ')';
}
if('ResizeObserver' in window) new ResizeObserver(cadrer).observe($('boite')); else addEventListener('resize', cadrer);
$('agrandir').onclick = () => { const g = $('app').classList.toggle('grand'); $('agrandir').setAttribute('aria-pressed', String(g)); $('agrandir').textContent = g ? 'Réduire' : 'Agrandir'; };
$('accueilBtn').onclick = () => { const m = M(); if(m) m.accueil(); };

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
  if(!$('cleVoile').hidden){ fermerCle(); return; }
  document.querySelectorAll('.liste.ouverte').forEach(l => { l._close(); l.querySelector('.liste-btn').focus(); });
});
function confirmer(btn, action){   // deux touches pour supprimer
  let arme = 0; const t0 = btn.textContent;
  btn.onclick = () => {
    if(!arme){ btn.textContent = 'Sûr ? Toucher encore'; arme = setTimeout(() => { arme = 0; btn.textContent = t0; }, 4000); return; }
    clearTimeout(arme); arme = 0; btn.textContent = t0; action();
  };
}
const filtreHeure = h => h === 'nuit' ? 'brightness(.45) saturate(.8)' : h === '19h' ? 'brightness(.72)' : h === '17h' ? 'brightness(1.08)' : 'none';
function fondVignette(d){
  return (vignette ? `background-image:url(${vignette});` : 'background-image:linear-gradient(#3a3a66,#cf8670 70%,#262234 71%);') + `filter:${filtreHeure(d && d.reglages && d.reglages.heure)}`;
}

/* ---------- les onglets ---------- */
const ONGLETS = ['jeux', 'decors', 'persos', 'pres', 'voix'];
function choisirOnglet(o){
  onglet = o;
  ONGLETS.forEach(x => { $('o-' + x).setAttribute('aria-selected', String(x === o)); $('p-' + x).hidden = x !== o; });
  if(o !== 'pres' && bougeOn) basculerBouger(false);
  if(o !== 'voix' && o !== 'persos') arreter();
  ({jeux: rendreJeux, decors: rendreDecors, persos: rendrePersos, pres: rendrePres, voix: rendreVoix})[o]();   // à jour des changements faits ailleurs
  $('panneau').scrollTop = 0;
  appliquer();
}
ONGLETS.forEach(x => { $('o-' + x).onclick = () => choisirOnglet(x); });
$('o-jeux').parentNode.addEventListener('keydown', e => {
  if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const i = (ONGLETS.indexOf(onglet) + (e.key === 'ArrowRight' ? 1 : ONGLETS.length - 1)) % ONGLETS.length;
  choisirOnglet(ONGLETS[i]); $('o-' + ONGLETS[i]).focus();
});

/* ---------- Jeux en préparation ---------- */
const adresseDe = j => j.adresse ? SITE + 'jeux/' + j.adresse + '/' : '';
function dateCourte(iso){ const d = new Date(iso); if(isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' à ' + d.getHours() + ' h ' + z(d.getMinutes()); }
function rendreJeux(){
  $('jeux').innerHTML = P.jeux.map(j => `<button type="button" class="carte-jeu" data-j="${esc(j.id)}" aria-pressed="${j.id === sel.jeu}"><b>${esc(j.nom || 'Sans nom')}</b>${j.enLigne ? `<small class="en-ligne">En ligne depuis le ${esc(dateCourte(j.enLigne))}</small>` : '<small>En préparation</small>'}</button>`).join('')
    + '<button type="button" class="carte-jeu nouveau" id="nouveauJeu"><b>＋</b>Préparer un nouveau jeu</button>';
  $('jeux').querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { sel.jeu = b.dataset.j; verifierSelection(); rendreJeux(); appliquer(); }; });
  $('nouveauJeu').onclick = () => {
    const j = {id: nouvelId('j'), nom: 'Nouveau jeu', titre: 'Nouveau jeu', texte: '', bouton: 'Commencer le jeu',
               decor: (P.decors[0] || {}).id || '', presentation: (P.presentations[0] || {}).id || '', personnages: [], adresse: null, enLigne: null};
    P.jeux.push(j); sel.jeu = j.id; verifierSelection(); rendreJeux(); changer(true);
    $('jNom').focus(); $('jNom').select();
  };
  const j = jeuCourant();
  $('jeuFiche').hidden = !j; if(!j) return;
  $('jNom').value = j.nom || ''; $('jTitre').value = j.titre || ''; $('jTexte').value = j.texte || ''; $('jBouton').value = j.bouton || '';
  $('jDecor').innerHTML = P.decors.map(d => `<button type="button" class="carte-decor" data-d="${esc(d.id)}" aria-pressed="${d.id === j.decor}" style="${fondVignette(d)}"><span>${esc(d.nom)}</span></button>`).join('');
  $('jDecor').querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { j.decor = b.dataset.d; $('jDecor').querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); changer(true); }; });
  seg($('jPres'), P.presentations.map(p => [p.id, p.nom]), () => j.presentation, v => { j.presentation = v; changer(true); });
  $('jPersos').innerHTML = P.personnages.length ? P.personnages.map(p => `<button type="button" data-p="${esc(p.id)}" aria-pressed="${j.personnages.includes(p.id)}">${esc(p.nom || 'Sans nom')}</button>`).join('') : '<span class="aide">La bibliothèque n\'a pas encore de personnage (onglet Personnages).</span>';
  $('jPersos').onclick = e => {
    const b = e.target.closest('[data-p]'); if(!b) return;
    const i = j.personnages.indexOf(b.dataset.p); if(i < 0) j.personnages.push(b.dataset.p); else j.personnages.splice(i, 1);
    b.setAttribute('aria-pressed', String(i < 0)); changer(true);
  };
  const a = adresseDe(j);
  $('jEnLigne').innerHTML = j.enLigne
    ? `En ligne depuis le ${esc(dateCourte(j.enLigne))}. Son lien, à donner aux joueurs :<a class="lien" id="lienJeu" href="${esc(a)}" target="_blank" rel="noopener">${esc(a)}</a><button type="button" class="petit" id="copierLien">Copier le lien</button><br>Après un changement, touche encore le bouton pour mettre le jeu à jour.`
    : 'Pas encore en ligne. Le bouton crée le jeu fini à son propre lien : les joueurs n\'auront que ce lien, jamais l\'atelier. Il pourra aussi s\'installer comme une application.';
  const cp = $('copierLien');
  if(cp) cp.onclick = async () => {
    try{ await navigator.clipboard.writeText(a); cp.textContent = 'Lien copié ✓'; }
    catch(e){ const r = document.createRange(); r.selectNodeContents($('lienJeu')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Lien sélectionné : copie-le'; }
    setTimeout(() => { cp.textContent = 'Copier le lien'; }, 3000);
  };
  $('finaliser').textContent = j.enLigne ? 'Mettre à jour le jeu en ligne' : 'Mettre ce jeu en ligne';
  confirmer($('jSuppr'), () => {
    P.jeux.splice(P.jeux.indexOf(j), 1); verifierSelection(); rendreJeux(); changer(true);
    if(j.enLigne) etat('Retiré de l\'atelier. Sa page en ligne reste : demande à Claude de l\'effacer si tu veux.', 'sale');
  });
}
[['jNom', 'nom'], ['jTitre', 'titre'], ['jTexte', 'texte'], ['jBouton', 'bouton']].forEach(([id, k]) => {
  $(id).oninput = () => { const j = jeuCourant(); if(!j) return; j[k] = $(id).value; if(k === 'nom'){ const c = $('jeux').querySelector(`[data-j="${CSS.escape(j.id)}"] b`); if(c) c.textContent = j.nom || 'Sans nom'; } changer(); };
});

/* ---------- Bibliothèque : décors ---------- */
function rendreVignettes(){ document.querySelectorAll('.carte-decor[data-d]').forEach(b => { const d = trouver(P.decors, b.dataset.d); b.setAttribute('style', fondVignette(d)); }); }
function rendreDecors(){
  $('decors').innerHTML = P.decors.map(d => `<button type="button" class="carte-decor" data-d="${esc(d.id)}" aria-pressed="${d.id === sel.decor}" style="${fondVignette(d)}"><span>${esc(d.nom)}</span></button>`).join('')
    + '<button type="button" class="carte-decor nouveau" id="nouveauDecor"><span style="position:static;background:none;padding:0;font-weight:500"><b>＋</b>Une autre version</span></button>';
  $('decors').querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { sel.decor = b.dataset.d; rendreDecors(); appliquer(); }; });
  $('nouveauDecor').onclick = () => {
    const src = trouver(P.decors, sel.decor) || P.decors[0] || {base: 'manoir', reglages: REGLAGES_DEPART};
    const d = {id: nouvelId('d'), nom: (src.nom || 'Décor') + ' (autre version)', base: src.base || 'manoir', reglages: clone(src.reglages || REGLAGES_DEPART)};
    P.decors.push(d); sel.decor = d.id; rendreDecors(); changer(true); $('dNom').focus(); $('dNom').select();
  };
  const d = trouver(P.decors, sel.decor);
  $('decorFiche').hidden = !d; if(!d) return;
  $('dNom').value = d.nom || '';
  $('dBase').textContent = 'Le dessin : ' + (BASES[d.base] || d.base) + '.';
  const r = $('reglagesDecor'); r.innerHTML = '';
  REGLAGES.forEach(([k, lib, opts]) => {
    const bloc = document.createElement('div'); bloc.className = 'champ';
    bloc.innerHTML = `<span class="lib" id="lib-${k}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="lib-${k}"></div>`;
    r.appendChild(bloc);
    seg(bloc.lastChild, opts, () => d.reglages[k], v => { d.reglages[k] = v; if(k === 'heure') rendreVignettes(); changer(true); });
  });
  const qui = P.jeux.filter(j => j.decor === d.id).map(j => j.nom);
  $('dUtilise').textContent = qui.length ? 'Choisi par : ' + qui.join(', ') + '.' : 'Aucun jeu ne l\'a choisi pour l\'instant.';
  confirmer($('dSuppr'), () => {
    if(qui.length){ etat('Ce décor est choisi par ' + qui.join(', ') + ' : donne-leur d\'abord un autre décor.', 'err'); return; }
    if(P.decors.length < 2){ etat('Il faut garder au moins un décor.', 'err'); return; }
    P.decors.splice(P.decors.indexOf(d), 1); sel.decor = ''; verifierSelection(); rendreDecors(); changer(true);
  });
}
$('dNom').oninput = () => { const d = trouver(P.decors, sel.decor); if(!d) return; d.nom = $('dNom').value; const c = $('decors').querySelector(`[data-d="${CSS.escape(d.id)}"] span`); if(c) c.textContent = d.nom; changer(false); };
$('idees').oninput = () => { P.idees = $('idees').value; changer(false); };

/* ---------- Bibliothèque : personnages ---------- */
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
      <p class="aide">${dans.length ? 'Choisi par : ' + esc(dans.join(', ')) : 'Aucun jeu ne l\'a choisi pour l\'instant (onglet Jeux).'}</p>`;
    box.appendChild(c);
    c.querySelector('.nom').oninput = e => { p.nom = e.target.value; c.querySelector('.pastille').textContent = initiale(p.nom); changer(); };
    c.querySelector('.affiche').oninput = e => { p.affiche = e.target.value; changer(false); };
    c.querySelector('.role').oninput = e => { p.role = e.target.value; changer(); };
    const ec = c.querySelector('.ecoute');
    const majEcoute = () => { const v = VOIX.find(x => x.id === p.voix); ec.disabled = !(v && v.fichier); ec.style.opacity = ec.disabled ? .4 : 1; };
    liste(c.querySelector('.lv'), optionsVoix(), p.voix || 'siwis', v => { p.voix = v; changer(false); rendreVoix(); majEcoute(); });
    majEcoute();
    ec.onclick = () => jouer(p.voix, ec);
    c.querySelector('.couleurs').onclick = e => { const b = e.target.closest('[data-k]'); if(!b) return; p.couleur = b.dataset.k; c.querySelectorAll('.couleurs button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); c.querySelector('.pastille').style.background = p.couleur; changer(true); };
    confirmer(c.querySelector('.suppr'), () => {
      P.personnages.splice(P.personnages.indexOf(p), 1);
      P.jeux.forEach(j => { j.personnages = j.personnages.filter(x => x !== p.id); });
      rendrePersos(); rendreJeux(); rendreVoix(); changer(true);
    });
  });
  if(!P.personnages.length) box.innerHTML = '<p class="aide">Aucun personnage pour l\'instant.</p>';
}
$('ajouterPerso').onclick = () => {
  const p = {id: nouvelId('p'), nom: 'Nouveau personnage', affiche: '', role: '', voix: 'siwis', couleur: COULEURS[P.personnages.length % COULEURS.length]};
  P.personnages.push(p); rendrePersos(); rendreJeux(); changer(true);
  const champs = $('persos').querySelectorAll('.nom'), dernier = champs[champs.length - 1];
  if(dernier){ dernier.focus(); dernier.select(); dernier.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); }
};

/* ---------- Bibliothèque : présentations ---------- */
function basculerBouger(on){
  bougeOn = on;
  $('bouger').setAttribute('aria-pressed', String(on));
  $('bouger').textContent = on ? '✓ Fini de déplacer' : '✥ Déplacer les éléments';
  $('conseil').hidden = !on;
  const m = M(); if(m){ m.accueil(); m.bouger(on); }
}
$('bouger').onclick = () => basculerBouger(!bougeOn);
$('replacer').onclick = () => { const pr = trouver(P.presentations, sel.presentation); if(pr){ pr.positions = {}; changer(true); } };
function rendrePres(){
  $('presListe').innerHTML = P.presentations.map(p => `<button type="button" data-pr="${esc(p.id)}" aria-pressed="${p.id === sel.presentation}">${esc(p.nom || 'Sans nom')}</button>`).join('') + '<button type="button" id="nouvellePres">＋ Nouvelle</button>';
  $('presListe').querySelectorAll('[data-pr]').forEach(b => { b.onclick = () => { sel.presentation = b.dataset.pr; rendrePres(); appliquer(); }; });
  $('nouvellePres').onclick = () => {
    const src = trouver(P.presentations, sel.presentation) || {disposition: 'carte', montrer: {texte: true, personnages: false}, positions: {}};
    const pr = {id: nouvelId('pr'), nom: 'Nouvelle présentation', disposition: src.disposition, montrer: clone(src.montrer), positions: clone(src.positions)};
    P.presentations.push(pr); sel.presentation = pr.id; rendrePres(); changer(true); $('prNom').focus(); $('prNom').select();
  };
  const pr = trouver(P.presentations, sel.presentation);
  $('presFiche').hidden = !pr; if(!pr) return;
  $('prNom').value = pr.nom || '';
  seg($('disposition'), [['carte', 'Image en haut'], ['fond', 'Image en fond (plein écran)']], () => pr.disposition, v => { pr.disposition = v; changer(true); });
  const m = $('montrer'); m.innerHTML = '';
  MONTRER.forEach(([k, lib]) => {
    const l = document.createElement('div'); l.className = 'oui-non';
    l.innerHTML = `<span id="m-${k}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="m-${k}"></div>`;
    m.appendChild(l);
    seg(l.lastChild, [[true, 'Oui'], [false, 'Non']], () => k === 'personnages' ? pr.montrer[k] === true : pr.montrer[k] !== false, v => { pr.montrer[k] = v; changer(true); });
  });
  const qui = P.jeux.filter(j => j.presentation === pr.id).map(j => j.nom);
  $('prUtilise').textContent = qui.length ? 'Choisie par : ' + qui.join(', ') + '.' : 'Aucun jeu ne l\'a choisie pour l\'instant.';
  confirmer($('prSuppr'), () => {
    if(qui.length){ etat('Cette présentation est choisie par ' + qui.join(', ') + ' : donne-leur d\'abord une autre présentation.', 'err'); return; }
    if(P.presentations.length < 2){ etat('Il faut garder au moins une présentation.', 'err'); return; }
    P.presentations.splice(P.presentations.indexOf(pr), 1); sel.presentation = ''; verifierSelection(); rendrePres(); changer(true);
  });
}
$('prNom').oninput = () => { const pr = trouver(P.presentations, sel.presentation); if(!pr) return; pr.nom = $('prNom').value; const b = $('presListe').querySelector(`[data-pr="${CSS.escape(pr.id)}"]`); if(b) b.textContent = pr.nom || 'Sans nom'; changer(false); };

/* ---------- Bibliothèque : voix ---------- */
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

function toutRendre(){ verifierSelection(); $('idees').value = P.idees || ''; rendreJeux(); rendreDecors(); rendrePersos(); rendrePres(); rendreVoix(); }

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
async function envoyer(fichiers, message){   // un seul envoi (un seul « commit ») pour tous les fichiers
  for(let essai = 0; ; essai++){
    try{
      const ref = await api('GET', '/git/ref/heads/main'), parent = ref.object.sha;
      const c = await api('GET', '/git/commits/' + parent), arbre = [];
      for(const f of fichiers){
        const b = await api('POST', '/git/blobs', {content: f.b64 || versB64(f.texte), encoding: 'base64'});
        arbre.push({path: f.chemin, mode: '100644', type: 'blob', sha: b.sha});
      }
      const t = await api('POST', '/git/trees', {base_tree: c.tree.sha, tree: arbre});
      const n = await api('POST', '/git/commits', {message, tree: t.sha, parents: [parent], author: MOI, committer: MOI});
      await api('PATCH', '/git/refs/heads/main', {sha: n.sha});
      return;
    }catch(r){
      if(essai < 1 && r && (r.status === 409 || r.status === 422)) continue;   // quelqu'un a envoyé entre-temps : on recommence une fois
      throw r;
    }
  }
}
async function raison(r){
  if(!r || typeof r.status !== 'number') return 'Pas de réponse de GitHub : le réseau est-il là ?';
  let m = ''; try{ m = (await r.json()).message || ''; }catch(e){}
  if(r.status === 401) return 'GitHub ne reconnaît pas la clé (fausse, ou expirée). Refais-en une : bouton « Clé ».';
  if(r.status === 403 || r.status === 404){
    if(/approv|pending/i.test(m)) return 'La clé attend ton approbation dans l\'organisation jeu-interactif (bouton « Clé » : la marche à suivre).';
    return 'La clé n\'a pas le droit d\'écrire sur le site. Vérifie : organisation jeu-interactif, dépôt jeu-interactif.github.io, « Contents » en Read and write.';
  }
  return 'GitHub refuse (' + r.status + (m ? ' : ' + m : '') + ').';
}
const quand = d => { const z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' à ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
let enCours = false;
async function enregistrer(){
  if(enCours) return;
  if(!cle){ ouvrirCle('Pour enregistrer, il faut d\'abord ta clé GitHub (une fois sur cet appareil).'); return; }
  if(!sale()){ etat('Rien de nouveau à enregistrer', 'ok'); setTimeout(montrerEtat, 2200); return; }
  enCours = true; etat('Enregistrement…');
  const nouveau = clone(P), d = new Date(); nouveau.enregistre = d.toISOString();
  try{
    await envoyer([{chemin: FICHIER, texte: JSON.stringify(nouveau, null, 2) + '\n'}], 'Atelier : enregistré le ' + quand(d));
    P = nouveau; base = JSON.stringify(P); oublierBrouillon(); montrerEtat(); etat('Enregistré ✓', 'ok');
    setTimeout(() => { if(!sale()) montrerEtat(); }, 6000);
  }catch(r){ etat(await raison(r), 'err'); }
  finally{ enCours = false; }
}
$('enregistrer').onclick = enregistrer;

/* ---------- mettre un jeu en ligne : le jeu fini, à son propre lien ---------- */
const sansAccent = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
function adresseLibre(j){
  const b = sansAccent(j.nom || 'jeu').toLowerCase().replace(/['’]/g, ' ').replace(/\b(l|le|la|les|un|une|des|d|de|du)\b/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'jeu';
  const prises = P.jeux.filter(x => x !== j).map(x => x.adresse);
  let a = b, n = 2; while(prises.includes(a)) a = b + '-' + n++;
  return a;
}
const versHtml = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function finaliser(){
  if(enCours) return;
  if(!cle){ ouvrirCle('Pour mettre un jeu en ligne, il faut d\'abord ta clé GitHub (une fois sur cet appareil).'); return; }
  const j = jeuCourant(); if(!j) return;
  if(!(j.nom || '').trim()){ etat('Donne d\'abord un nom au jeu.', 'err'); $('jNom').focus(); return; }
  enCours = true; etat('Mise en ligne de « ' + j.nom + ' »…');
  try{
    if(onglet !== 'jeux') choisirOnglet('jeux');
    appliquer(); await new Promise(r => setTimeout(r, 400));
    const i192 = carre(192), i512 = carre(512);
    const r = await fetch('../moteur/index.html', {cache: 'no-store'}); if(!r.ok) throw new Error('moteur');
    const adr = j.adresse || adresseLibre(j), dossier = 'jeux/' + adr + '/', d = new Date();
    const court = (j.nom.length > 14 ? j.nom.replace(/^(l'|l’|le |la |les )/i, '').split(/\s+/).slice(-1)[0] : j.nom).slice(0, 14);
    let html = await r.text();
    html = html.replace(/<title>[^<]*<\/title>/, '<title>' + versHtml(j.nom) + '</title>')
               .replace('<!--MANIFESTE-->', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" type="image/png" href="icone-192.png">\n<link rel="apple-touch-icon" href="icone-192.png">\n<meta name="apple-mobile-web-app-title" content="' + versHtml(court) + '">');
    const projet = Object.assign({format: 1, enLigne: d.toISOString()}, resoudre(j));
    const manifeste = {name: j.nom, short_name: court, description: 'Un jeu interactif.', id: '/' + dossier, start_url: '/' + dossier, scope: '/' + dossier,
                       display: 'standalone', background_color: '#0b1513', theme_color: '#0b1513', lang: 'fr',
                       icons: [{src: 'icone-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'}, {src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'}, {src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'}]};
    const nouveau = clone(P), jn = trouver(nouveau.jeux, j.id); jn.adresse = adr; jn.enLigne = d.toISOString(); nouveau.enregistre = d.toISOString();
    const fichiers = [
      {chemin: dossier + 'index.html', texte: html},
      {chemin: dossier + 'projet.json', texte: JSON.stringify(projet, null, 2) + '\n'},
      {chemin: dossier + 'manifest.webmanifest', texte: JSON.stringify(manifeste, null, 2) + '\n'},
      {chemin: FICHIER, texte: JSON.stringify(nouveau, null, 2) + '\n'}
    ];
    if(i192 && i512) fichiers.push({chemin: dossier + 'icone-192.png', b64: i192.toDataURL('image/png').split(',')[1]}, {chemin: dossier + 'icone-512.png', b64: i512.toDataURL('image/png').split(',')[1]});
    await envoyer(fichiers, (j.enLigne ? 'Atelier : le jeu « ' + j.nom + ' » mis à jour' : 'Atelier : le jeu « ' + j.nom + ' » mis en ligne') + ' le ' + quand(d));
    P = nouveau; base = JSON.stringify(P); oublierBrouillon(); rendreJeux(); montrerEtat();
    etat('« ' + j.nom + ' » est en ligne ✓ (son lien marche dans 1 à 2 minutes)', 'ok');
  }catch(r){ etat(r instanceof Error ? 'Le moteur des jeux ne se charge pas : le réseau est-il là ?' : await raison(r), 'err'); }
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
function fermerCle(){ $('cleVoile').hidden = true; $('cleBtn').focus(); }
$('cleBtn').onclick = () => ouvrirCle();
$('cleFermer').onclick = fermerCle;
$('cleVoile').onclick = e => { if(e.target === $('cleVoile')) fermerCle(); };
$('cleOublier').onclick = () => { cle = ''; try{ localStorage.removeItem(K_CLE); localStorage.removeItem('valmont-atelier-cle'); }catch(e){} $('cleOublier').hidden = true; $('cleMsg').className = ''; $('cleMsg').textContent = 'La clé est oubliée sur cet appareil.'; majCleBtn(); };
$('cleGarder').onclick = async () => {
  const k = $('cleChamp').value.trim(), msg = $('cleMsg');
  if(!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(k)){ msg.className = 'err'; msg.textContent = 'Ça ne ressemble pas à une clé GitHub : elle commence par github_pat_.'; return; }
  msg.className = ''; msg.textContent = 'Vérification auprès de GitHub…';
  const ancienne = cle; cle = k;
  try{
    await api('GET', '/git/ref/heads/main');
    try{ localStorage.setItem(K_CLE, k); localStorage.removeItem('valmont-atelier-cle'); }catch(e){}
    msg.className = 'ok'; msg.textContent = 'Clé gardée sur cet appareil ✓ Son droit d’écrire sera vérifié au premier enregistrement.'; $('cleChamp').value = ''; majCleBtn();
    setTimeout(fermerCle, 2600);
  }catch(r){ cle = ancienne; msg.className = 'err'; msg.textContent = await raison(r); }
};
$('cleChamp').onkeydown = e => { if(e.key === 'Enter') $('cleGarder').click(); };
function majCleBtn(){ $('cleBtn').textContent = cle ? 'Clé ✓' : 'Clé'; }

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

/* ---------- au démarrage ---------- */
async function charger(){
  let p = null;
  if(cle){ try{ const r = await fetch('https://api.github.com/repos/' + DEPOT + '/contents/' + FICHIER + '?ref=main', {cache: 'no-store', headers: {'Authorization': 'Bearer ' + cle, 'Accept': 'application/vnd.github+json'}}); if(r.ok) p = JSON.parse(depuisB64((await r.json()).content)); }catch(e){} }
  if(!p){ try{ const r = await fetch('atelier.json', {cache: 'no-store'}); if(r.ok) p = await r.json(); }catch(e){} }
  p = completer(p); base = JSON.stringify(p); P = p;
  let b = null; try{ b = localStorage.getItem(K_BROUILLON) || localStorage.getItem('valmont-atelier-brouillon'); localStorage.removeItem('valmont-atelier-brouillon'); }catch(e){}
  if(b){ try{ const q = completer(JSON.parse(b)); if(JSON.stringify(q) !== base){ P = q; $('brouillon').hidden = false; try{ localStorage.setItem(K_BROUILLON, JSON.stringify(P)); }catch(e){} } }catch(e){} }
  try{ const r = await fetch('voix/voix.json', {cache: 'no-cache'}); if(r.ok) VOIX = await r.json(); }catch(e){}
  if(!VOIX.length) VOIX = [{id: 'siwis', nom: 'Siwis', groupe: 'jeu', fichier: null}];
  toutRendre(); montrerEtat(); appliquer();
}
$('garderBrouillon').onclick = () => { $('brouillon').hidden = true; };
$('jeterBrouillon').onclick = () => { P = completer(JSON.parse(base)); oublierBrouillon(); toutRendre(); appliquer(); montrerEtat(); };
seg($('format'), [['tel', 'Téléphone'], ['pc', 'Ordinateur']], () => format, v => { format = v; cadrer(); });
majCleBtn(); cadrer(); brancher(); charger();
})();
