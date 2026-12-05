/* L'atelier de L'Héritage Valmont (V6, demandé par Luc le 05/12/2026).
   Les choix sont dans projet.json, à la racine du site : le jeu les lit à chaque ouverture.
   « Enregistrer » écrit projet.json sur GitHub avec la clé que Luc a créée lui-même (gardée seulement sur cet appareil).
   L'aperçu est le vrai jeu (../?atelier) : les choix y sont appliqués en direct. */
(function(){
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const DEPOT = 'jeu-interactif/jeu-interactif.github.io', CHEMIN = 'projet.json';
const MOI = {name: 'LucMareel', email: '203576876+LucMareel@users.noreply.github.com'};   // jamais l'adresse personnelle
const K_CLE = 'valmont-atelier-cle', K_BROUILLON = 'valmont-atelier-brouillon';
const DEFAUT = {
  format: 1, enregistre: null,
  decor: {choisi: 'manoir-crepuscule', heure: '18h', penombre: 'va-et-vient', nuages: 'quelques', brume: 'legere', hiboux: 'quelques', perche: true, idees: ''},
  accueil: {disposition: 'carte', titre: "L'Héritage Valmont",
            texte: "Une maison fermée depuis vingt ans, une clé ancienne, et quelqu'un qui en sait plus que toi. Démo de l'appel mystère.",
            bouton: 'Commencer le jeu', montrer: {texte: true, essais: true, reglages: true, note: true}, positions: {}},
  personnages: [{id: 'inconnu', nom: "L'inconnu", affiche: 'Numéro masqué',
                 role: "Il appelle le joueur en vidéo, parle à voix basse et donne le premier indice. On ne sait pas qui il est.",
                 voix: 'siwis', couleur: '#7cc4b0', appelle: true}],
  voix: {retenues: []}
};
const DECORS = [{id: 'manoir-crepuscule', nom: 'Le manoir au crépuscule'}];
const REGLAGES = [
  ['heure', "L'heure", [['17h', '17 h'], ['18h', '18 h'], ['19h', '19 h'], ['nuit', 'Nuit']]],
  ['penombre', 'La pénombre', [['va-et-vient', 'Va et vient'], ['fixe', 'Ne bouge pas']]],
  ['nuages', 'Les nuages', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['brume', 'La brume', [['aucune', 'Aucune'], ['legere', 'Légère'], ['epaisse', 'Épaisse']]],
  ['hiboux', 'Les hiboux qui passent', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['perche', 'Le hibou sur la tour', [[true, 'Oui'], [false, 'Non']]]
];
const MONTRER = [['texte', "Le texte d'accueil"], ['essais', "Les boutons d'essai (sonnerie, voix)"], ['reglages', 'Les réglages du test'], ['note', 'La note du bas (volume)']];
const COULEURS = ['#7cc4b0', '#e8b15a', '#d98a8a', '#9fa8e0', '#c9a6e0', '#a9c98a', '#e0c9a6'];
const FORMATS = {tel: [390, 844], pc: [1280, 800]};

let P = clone(DEFAUT), base = JSON.stringify(P), cle = '', VOIX = [], onglet = 'decor', format = 'tel', bougeOn = false, vignette = '';
try{ cle = localStorage.getItem(K_CLE) || ''; }catch(e){}

function clone(o){ return JSON.parse(JSON.stringify(o)); }
function completer(p){
  const o = clone(DEFAUT);
  if(!p || typeof p !== 'object') return o;
  const a = p.accueil && typeof p.accueil === 'object' ? p.accueil : {};
  Object.assign(o, p);
  o.decor = Object.assign({}, DEFAUT.decor, p.decor || {});
  o.accueil = Object.assign({}, DEFAUT.accueil, a);
  o.accueil.montrer = Object.assign({}, DEFAUT.accueil.montrer, a.montrer || {});
  o.accueil.positions = Object.assign({}, a.positions || {});
  o.personnages = Array.isArray(p.personnages) ? p.personnages.filter(x => x && typeof x === 'object') : clone(DEFAUT.personnages);
  o.voix = Object.assign({retenues: []}, p.voix || {});
  if(!Array.isArray(o.voix.retenues)) o.voix.retenues = [];
  return o;
}

/* ---------- l'état : enregistré ou pas ---------- */
function etat(texte, cls){ const e = $('etat'); e.className = cls || ''; e.textContent = texte; }
function sale(){ return JSON.stringify(P) !== base; }
function montrerEtat(){
  if(sale()){
    $('etat').className = 'sale';
    $('etat').innerHTML = 'Pas encore enregistré · <button type="button" id="annuler">annuler</button>';
    $('annuler').onclick = () => { P = completer(JSON.parse(base)); oublierBrouillon(); toutRendre(); appliquer(); montrerEtat(); };
  } else etat(P.enregistre ? 'Tout est enregistré' : 'Réglages de départ', 'ok');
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

/* ---------- l'aperçu : le vrai jeu ---------- */
const jeu = $('jeu');
const V = () => { try{ return jeu.contentWindow && jeu.contentWindow.Valmont; }catch(e){ return null; } };
function appliquer(){ const v = V(); if(v) v.appliquer(clone(P)); }
function brancher(){
  const v = V();
  if(!v){ setTimeout(brancher, 80); return; }
  v.appliquer(clone(P)); v.bouger(bougeOn);
  v.quandDeplace = pos => { P.accueil.positions = pos; changer(false); };
  if(!vignette) setTimeout(prendreVignette, 1200);
}
jeu.addEventListener('load', brancher);
function prendreVignette(){
  try{
    const c = jeu.contentDocument.getElementById('manoir');
    if(!c || !c.width || P.accueil.disposition === 'fond') return;
    vignette = c.toDataURL('image/jpeg', .7); rendreDecors();
  }catch(e){}
}
function cadrer(){
  const [w, h] = FORMATS[format], b = $('boite').getBoundingClientRect();
  const k = Math.max(.1, Math.min((b.width - 20)/w, (b.height - 20)/h, 1));
  const c = $('cadre');
  c.style.width = Math.floor(w*k) + 'px'; c.style.height = Math.floor(h*k) + 'px'; c.classList.toggle('pc', format === 'pc');
  jeu.style.width = w + 'px'; jeu.style.height = h + 'px'; jeu.style.transform = 'scale(' + k + ')';
}
if('ResizeObserver' in window) new ResizeObserver(cadrer).observe($('boite')); else addEventListener('resize', cadrer);
seg($('format'), [['tel', 'Téléphone'], ['pc', 'Ordinateur']], () => format, v => { format = v; cadrer(); });
$('agrandir').onclick = () => { const g = $('app').classList.toggle('grand'); $('agrandir').setAttribute('aria-pressed', String(g)); $('agrandir').textContent = g ? 'Réduire' : 'Agrandir'; };
$('accueilBtn').onclick = () => { const v = V(); if(v) v.accueil(); };

/* ---------- petites briques ---------- */
function seg(el, opts, lire, ecrire){
  el.innerHTML = opts.map(([v, t]) => `<button type="button" data-v="${esc(JSON.stringify(v))}">${esc(t)}</button>`).join('');
  const maj = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(JSON.stringify(lire()) === b.dataset.v)));
  el.onclick = e => { const b = e.target.closest('button'); if(!b) return; ecrire(JSON.parse(b.dataset.v)); maj(); };
  el._maj = maj; maj();
}
/* liste maison (jamais la liste native du téléphone), comme dans le jeu */
function liste(el, opts, val, quand){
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

/* ---------- les onglets ---------- */
const ONGLETS = ['decor', 'page', 'persos', 'voix'];
function choisirOnglet(o){
  onglet = o;
  ONGLETS.forEach(x => { $('o-' + x).setAttribute('aria-selected', String(x === o)); $('p-' + x).hidden = x !== o; });
  if(o !== 'page' && bougeOn) basculerBouger(false);
  if(o !== 'voix') arreter();
  $('panneau').scrollTop = 0;
}
ONGLETS.forEach(x => { $('o-' + x).onclick = () => choisirOnglet(x); });
$('o-decor').parentNode.addEventListener('keydown', e => {
  if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const i = (ONGLETS.indexOf(onglet) + (e.key === 'ArrowRight' ? 1 : ONGLETS.length - 1)) % ONGLETS.length;
  choisirOnglet(ONGLETS[i]); $('o-' + ONGLETS[i]).focus();
});

/* ---------- Décor ---------- */
let ideesOuvert = false;
function rendreDecors(){
  $('decors').innerHTML = DECORS.map(d => `<button type="button" class="carte-decor" data-d="${esc(d.id)}" aria-pressed="${P.decor.choisi === d.id}" style="${vignette ? `background-image:url(${vignette})` : 'background-image:linear-gradient(#3a3a66,#cf8670 70%,#262234 71%)'}"><span>${esc(d.nom)}</span></button>`).join('')
    + `<button type="button" class="carte-decor nouveau" id="nouveauDecor" aria-expanded="${ideesOuvert || !!P.decor.idees}"><span style="position:static;background:none;padding:0;font-weight:500"><b>＋</b>Un nouveau décor</span></button>`;
  $('decors').querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { P.decor.choisi = b.dataset.d; rendreDecors(); changer(true); }; });
  $('nouveauDecor').onclick = () => { ideesOuvert = true; $('ideesBloc').hidden = false; $('idees').focus(); };
  $('ideesBloc').hidden = !(ideesOuvert || P.decor.idees);
}
function rendreDecor(){
  rendreDecors();
  $('idees').value = P.decor.idees || '';
  const r = $('reglagesDecor'); r.innerHTML = '';
  REGLAGES.forEach(([cleR, lib, opts]) => {
    const bloc = document.createElement('div'); bloc.className = 'champ';
    bloc.innerHTML = `<span class="lib" id="lib-${cleR}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="lib-${cleR}"></div>`;
    r.appendChild(bloc);
    seg(bloc.lastChild, opts, () => P.decor[cleR], v => { P.decor[cleR] = v; changer(true); });
  });
}
$('idees').oninput = () => { P.decor.idees = $('idees').value; changer(false); };

/* ---------- Mise en page ---------- */
function basculerBouger(on){
  bougeOn = on;
  $('bouger').setAttribute('aria-pressed', String(on));
  $('bouger').textContent = on ? '✓ Fini de déplacer' : '✥ Déplacer les éléments';
  $('conseil').hidden = !on;
  const v = V(); if(v){ v.accueil(); v.bouger(on); }
}
$('bouger').onclick = () => basculerBouger(!bougeOn);
$('replacer').onclick = () => { P.accueil.positions = {}; changer(true); };
function rendrePage(){
  seg($('disposition'), [['carte', 'Image en haut'], ['fond', 'Image en fond (plein écran)']], () => P.accueil.disposition, v => { P.accueil.disposition = v; changer(true); });
  $('tTitre').value = P.accueil.titre; $('tTexte').value = P.accueil.texte; $('tBouton').value = P.accueil.bouton;
  const m = $('montrer'); m.innerHTML = '';
  MONTRER.forEach(([k, lib]) => {
    const l = document.createElement('div'); l.className = 'oui-non';
    l.innerHTML = `<span id="m-${k}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="m-${k}"></div>`;
    m.appendChild(l);
    seg(l.lastChild, [[true, 'Oui'], [false, 'Non']], () => P.accueil.montrer[k] !== false, v => { P.accueil.montrer[k] = v; changer(true); });
  });
}
[['tTitre', 'titre'], ['tTexte', 'texte'], ['tBouton', 'bouton']].forEach(([id, k]) => { $(id).oninput = () => { P.accueil[k] = $(id).value; changer(); }; });

/* ---------- Personnages ---------- */
const nomVoix = id => { const v = VOIX.find(x => x.id === id); return v ? v.nom : id; };
function optionsVoix(){
  const g = {jeu: 'dans le jeu aujourd\'hui', femme: 'femme, Mistral', homme: 'homme, Mistral (accent)', luc: 'à enregistrer'};
  return VOIX.filter(v => !v.ecoute).map(v => [v.id, v.nom, g[v.groupe] + (v.fichier || v.groupe === 'luc' ? '' : ' · pas encore d\'échantillon')]);
}
function rendrePersos(){
  const box = $('persos'); box.innerHTML = '';
  P.personnages.forEach((p, i) => {
    const c = document.createElement('div'); c.className = 'perso';
    const ini = (p.nom || '?').replace(/^(l'|le |la |les )/i, '').trim().charAt(0).toUpperCase() || '?';
    c.innerHTML = `
      <div class="perso-tete"><span class="pastille" style="background:${esc(p.couleur || COULEURS[0])}">${esc(ini)}</span>
        <input type="text" class="nom" aria-label="Nom du personnage" value="${esc(p.nom)}" autocomplete="off">
        <button type="button" class="petit danger suppr">Supprimer</button></div>
      <label class="champ"><span class="lib">Ce qui s'affiche quand il appelle</span><input type="text" class="affiche" value="${esc(p.affiche || '')}" placeholder="Numéro masqué" autocomplete="off"></label>
      <label class="champ"><span class="lib">Qui est-ce ? Son rôle dans l'histoire</span><textarea class="role">${esc(p.role || '')}</textarea></label>
      <div class="champ"><span class="lib" id="lv-${i}">Sa voix</span><div class="voix-choix"><div class="lv" data-lab="lv-${i}"></div><button type="button" class="petit ecoute">▶ Écouter</button></div></div>
      <div class="champ"><span class="lib">Sa couleur</span><div class="couleurs">${COULEURS.map(k => `<button type="button" data-k="${k}" aria-label="Couleur ${k}" aria-pressed="${k === p.couleur}" style="background:${k}"></button>`).join('')}</div></div>
      <button type="button" class="appelle" aria-pressed="${!!p.appelle}">${p.appelle ? '☎ C\'est lui qui appelle dans la démo' : 'Faire de lui celui qui appelle dans la démo'}</button>`;
    box.appendChild(c);
    c.querySelector('.nom').oninput = e => { p.nom = e.target.value; c.querySelector('.pastille').textContent = (p.nom || '?').replace(/^(l'|le |la |les )/i, '').trim().charAt(0).toUpperCase() || '?'; changer(); };
    c.querySelector('.affiche').oninput = e => { p.affiche = e.target.value; changer(); };
    c.querySelector('.role').oninput = e => { p.role = e.target.value; changer(false); };
    liste(c.querySelector('.lv'), optionsVoix(), p.voix || 'siwis', v => { p.voix = v; changer(false); rendreVoix(); majEcoute(); });
    const ec = c.querySelector('.ecoute');
    const majEcoute = () => { const v = VOIX.find(x => x.id === p.voix); ec.disabled = !(v && v.fichier); ec.style.opacity = ec.disabled ? .4 : 1; };
    majEcoute();
    ec.onclick = () => jouer(p.voix, ec);
    c.querySelector('.couleurs').onclick = e => { const b = e.target.closest('[data-k]'); if(!b) return; p.couleur = b.dataset.k; c.querySelectorAll('.couleurs button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); c.querySelector('.pastille').style.background = p.couleur; changer(false); };
    c.querySelector('.appelle').onclick = () => { P.personnages.forEach(x => { x.appelle = x === p; }); rendrePersos(); changer(true); };
    const sup = c.querySelector('.suppr'); let arme = 0;
    sup.onclick = () => {
      if(!arme){ sup.textContent = 'Sûr ? Toucher encore'; arme = setTimeout(() => { arme = 0; sup.textContent = 'Supprimer'; }, 4000); return; }
      clearTimeout(arme); P.personnages.splice(P.personnages.indexOf(p), 1); rendrePersos(); rendreVoix(); changer(true);
    };
  });
  if(!P.personnages.length) box.innerHTML = '<p class="aide">Aucun personnage pour l\'instant.</p>';
}
$('ajouterPerso').onclick = () => {
  const p = {id: 'p' + Date.now().toString(36), nom: 'Nouveau personnage', affiche: '', role: '', voix: 'siwis', couleur: COULEURS[P.personnages.length % COULEURS.length], appelle: !P.personnages.some(x => x.appelle)};
  P.personnages.push(p); rendrePersos(); rendreVoix(); changer(true);
  const champs = $('persos').querySelectorAll('.nom'); const dernier = champs[champs.length - 1];
  if(dernier){ dernier.focus(); dernier.select(); dernier.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); }
};

/* ---------- Voix ---------- */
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
    groupe('jeu', 'Dans le jeu aujourd\'hui', 'La voix actuelle de l\'appel, et le même appel dit par une voix de Mistral.')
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

/* ---------- tout dessiner ---------- */
function toutRendre(){ rendreDecor(); rendrePage(); rendrePersos(); rendreVoix(); }

/* ---------- GitHub : lire et écrire projet.json ---------- */
function gh(methode, corps){
  return fetch('https://api.github.com/repos/' + DEPOT + '/contents/' + CHEMIN + (methode === 'GET' ? '?ref=main' : ''), {
    method: methode, cache: 'no-store',
    headers: Object.assign({'Authorization': 'Bearer ' + cle, 'Accept': 'application/vnd.github+json'}, corps ? {'Content-Type': 'application/json'} : {}),
    body: corps ? JSON.stringify(corps) : undefined
  });
}
const versB64 = t => { const u = new TextEncoder().encode(t); let s = ''; for(let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
const depuisB64 = b => new TextDecoder().decode(Uint8Array.from(atob(String(b).replace(/\s/g, '')), c => c.charCodeAt(0)));
async function raison(r){
  let m = ''; try{ m = (await r.json()).message || ''; }catch(e){}
  if(r.status === 401) return 'GitHub ne reconnaît pas la clé (fausse, ou expirée). Refais-en une : bouton « Clé ».';
  if(r.status === 403 || r.status === 404){
    if(/approv|pending/i.test(m)) return 'La clé attend ton approbation dans l\'organisation jeu-interactif (bouton « Clé » : la marche à suivre).';
    return 'La clé n\'a pas le droit d\'écrire sur le site. Vérifie : organisation jeu-interactif, dépôt jeu-interactif.github.io, « Contents » en Read and write.';
  }
  if(r.status === 409) return 'Le fichier a changé entre-temps : réessaie.';
  return 'GitHub refuse (' + r.status + (m ? ' : ' + m : '') + ').';
}
let enCours = false;
async function enregistrer(){
  if(enCours) return;
  if(!cle){ ouvrirCle('Pour enregistrer, il faut d\'abord ta clé GitHub (une fois sur cet appareil).'); return; }
  if(!sale()){ etat('Rien de nouveau à enregistrer', 'ok'); setTimeout(montrerEtat, 2200); return; }
  enCours = true; etat('Enregistrement…');
  const nouveau = clone(P); nouveau.enregistre = new Date().toISOString();
  const d = new Date(nouveau.enregistre), z = n => String(n).padStart(2, '0');
  try{
    for(let essai = 0; essai < 2; essai++){
      let sha;
      const g = await gh('GET');
      if(g.ok) sha = (await g.json()).sha;
      else if(g.status !== 404){ etat(await raison(g), 'err'); return; }
      const r = await gh('PUT', {message: 'Atelier : choix du ' + z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' à ' + z(d.getHours()) + ':' + z(d.getMinutes()),
                                content: versB64(JSON.stringify(nouveau, null, 2) + '\n'), sha, branch: 'main', committer: MOI, author: MOI});
      if(r.ok){
        P = nouveau; base = JSON.stringify(P); oublierBrouillon(); appliquer();
        etat('Enregistré ✓ Le jeu sera à jour dans 1 à 2 minutes.', 'ok'); $('enregistrer').setAttribute('aria-disabled', 'true');
        setTimeout(() => { if(!sale()) montrerEtat(); }, 8000);
        return;
      }
      if(r.status !== 409 || essai){ etat(await raison(r), 'err'); return; }
    }
  }catch(e){ etat('Pas de réponse de GitHub : le réseau est-il là ?', 'err'); }
  finally{ enCours = false; }
}
$('enregistrer').onclick = enregistrer;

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
$('cleOublier').onclick = () => { cle = ''; try{ localStorage.removeItem(K_CLE); }catch(e){} $('cleOublier').hidden = true; $('cleMsg').className = ''; $('cleMsg').textContent = 'La clé est oubliée sur cet appareil.'; majCleBtn(); };
$('cleGarder').onclick = async () => {
  const k = $('cleChamp').value.trim(), msg = $('cleMsg');
  if(!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(k)){ msg.className = 'err'; msg.textContent = 'Ça ne ressemble pas à une clé GitHub : elle commence par github_pat_.'; return; }
  msg.className = ''; msg.textContent = 'Vérification auprès de GitHub…';
  const ancienne = cle; cle = k;
  try{
    const r = await gh('GET');
    if(r.ok || r.status === 404){
      try{ localStorage.setItem(K_CLE, k); }catch(e){}
      msg.className = 'ok'; msg.textContent = 'Clé gardée sur cet appareil ✓ Son droit d’écrire sera vérifié au premier enregistrement.'; $('cleChamp').value = ''; majCleBtn();
      setTimeout(fermerCle, 2600);
    } else { cle = ancienne; msg.className = 'err'; msg.textContent = await raison(r); }
  }catch(e){ cle = ancienne; msg.className = 'err'; msg.textContent = 'Pas de réponse de GitHub : le réseau est-il là ?'; }
};
$('cleChamp').onkeydown = e => { if(e.key === 'Enter') $('cleGarder').click(); };
function majCleBtn(){ $('cleBtn').textContent = cle ? 'Clé ✓' : 'Clé'; }

/* ---------- au démarrage ---------- */
async function charger(){
  let p = null;
  if(cle){ try{ const r = await gh('GET'); if(r.ok) p = JSON.parse(depuisB64((await r.json()).content)); }catch(e){} }
  if(!p){ try{ const r = await fetch('../projet.json', {cache: 'no-store'}); if(r.ok) p = await r.json(); }catch(e){} }
  p = completer(p); base = JSON.stringify(p); P = p;
  let b = null; try{ b = localStorage.getItem(K_BROUILLON); }catch(e){}
  if(b && b !== base){ try{ P = completer(JSON.parse(b)); $('brouillon').hidden = false; }catch(e){ P = p; } }
  try{ const r = await fetch('voix/voix.json', {cache: 'no-cache'}); if(r.ok) VOIX = await r.json(); }catch(e){}
  if(!VOIX.length) VOIX = [{id: 'siwis', nom: 'Siwis (la voix du jeu aujourd\'hui)', groupe: 'jeu', fichier: null}];
  toutRendre(); montrerEtat(); appliquer();
}
$('garderBrouillon').onclick = () => { $('brouillon').hidden = true; };
$('jeterBrouillon').onclick = () => { P = completer(JSON.parse(base)); oublierBrouillon(); toutRendre(); appliquer(); montrerEtat(); };
/* ---------- l'atelier comme une application (écran d'accueil, sans la barre du navigateur) ---------- */
const K_PLUS_TARD = 'valmont-atelier-installer-plus-tard';
const installe = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let invite = null;
function proposer(texte, bouton){
  let tard = 0; try{ tard = +localStorage.getItem(K_PLUS_TARD) || 0; }catch(e){}
  if(installe() || Date.now() - tard < 7*864e5) return;   // « Plus tard » : on n'en reparle pas avant une semaine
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
if(/iP(hone|ad|od)/.test(navigator.userAgent) && !installe())   // l'iPhone ne propose pas d'installer : on dit comment faire
  proposer('Pour l’avoir sur ton écran d’accueil : touche le bouton Partager de Safari, puis « Sur l’écran d’accueil ».', false);
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('../sw.js').catch(() => {});

majCleBtn(); cadrer(); brancher(); charger();
})();
