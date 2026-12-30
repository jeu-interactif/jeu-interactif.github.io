/* Les énigmes et la page de paramétrage (V32, Luc le 06/12/2026 : « quand on clique ajouter, on aura le choix entre tableau, page de paramétrage, énigme »).
   Partagé par le moteur des jeux (donc l'aperçu de l'atelier et les jeux finis) et par l'atelier (les modèles, les noms des blocs).
   Une énigme est une page du jeu (p.type 'enigme', ses réglages dans p.enigme) : des blocs dans l'ordre choisi par Luc (le titre et les étiquettes,
   la photo, le texte, les règles, les heures, le plan, les témoignages, le carnet, la réponse, les indices), chacun montré ou caché, et sur l'ordinateur
   à gauche, à droite ou sur toute la largeur. Quand la réponse est trouvée, le jeu passe à la page suivante.
   Deux modèles : « plan » (le plan et les trajets : l'énigme 15 des démos, sa structure de départ) et « simple » (un texte, une photo, une réponse à écrire).
   La page de paramétrage (p.type 'parametrage') : le nombre de joueurs, leurs prénoms, et sur quel téléphone joue chacun. */
(function(){
'use strict';
const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const zk = k => ` data-zk="${esc(k)}"`;   // V62 (Luc : « Je veux une présentation où il y a une touche discrète qui me permet à chaque fois de changer la mise en page ») : chaque écriture porte sa clé ; le moteur lui donne sa mise en page à elle
const clone = o => JSON.parse(JSON.stringify(o));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
/* V106 (« 2012 » passait pour « 12 », « dehors » pour « or ») : une réponse qui CONTIENT la bonne n'est acceptée que si la bonne est longue (5 signes au moins) et n'est pas un nombre */
/* V106 : « contient » : une réponse de 5 lettres et plus peut être dans une phrase ; une plus courte (ou un nombre) seulement comme un mot entier (« le chat » oui, « 2012 » pour « 12 » non) ; un code : exact */
const motsR = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const juste = (v, a, code, brut) => { if(v === a) return true; if(code) return false; if(a.length >= 5 && !/^\d+$/.test(a) && v.includes(a)) return true;
  const M = motsR(brut); for(let i = 0; i < M.length; i++){ let t = ''; for(let j = i; j < M.length && t.length < a.length; j++){ t += M[j]; if(t === a) return true; } } return false; };
const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };
const MOINS = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const NOMS = {titre: 'Le titre',   // V64 : plus d'étiquettes (Luc : « j'en ai pas besoin »)
               photo: 'La photo', texte: 'Le texte', son: 'La bande sonore', video: 'La vidéo', regles: 'Les règles', heures: 'Les heures', plan: 'Le plan',
              temoignages: 'Les témoignages', carnet: 'Le carnet', reponse: 'La réponse', indices: 'Les indices', pions: 'Les pions à placer', etat: 'Les messages du plan',
              cartes: 'Les cartes', ordre: 'À remettre dans l’ordre', grille: 'Le plateau', pieges: 'Les pièges', coupe: 'La feuille découpée', code: 'Le message codé', reponse2: 'Énigme 2 (sa case)', reponse3: 'Énigme 3 (sa case)', reponse4: 'Énigme 4 (sa case)'};   // V73   // V47 ; V48 : le plateau
const BLOCS = {plan: ['titre', 'photo', 'texte', 'son', 'video', 'coupe', 'code', 'regles', 'heures', 'plan', 'pions', 'etat', 'temoignages', 'carnet', 'pieges', 'reponse', 'reponse2', 'reponse3', 'reponse4', 'indices'],   // V73 : « Les pièges », avant « La réponse »   // V39 : les pions à placer et les messages du plan, à part du plan
               simple: ['titre', 'photo', 'texte', 'son', 'video', 'coupe', 'code', 'pieges', 'reponse', 'reponse2', 'reponse3', 'reponse4', 'indices'],
               cartes: ['titre', 'photo', 'texte', 'son', 'video', 'coupe', 'code', 'cartes', 'pieges', 'reponse', 'reponse2', 'reponse3', 'reponse4', 'indices'],   // V47 : des cartes à écarter, comme « Qui est-ce ? »
               ordre: ['titre', 'photo', 'texte', 'son', 'video', 'coupe', 'code', 'ordre', 'pieges', 'reponse', 'reponse2', 'reponse3', 'reponse4', 'indices'],   // V47 : des images, des témoignages ou les morceaux d'un puzzle, à remettre dans l'ordre
               grille: ['titre', 'photo', 'texte', 'son', 'video', 'coupe', 'code', 'grille', 'pieges', 'indices']};   // V73 : pas de « La réponse » : « Les pièges » avant « Les indices »   // V48 : un plateau à traverser, case par case (la ronde d'un gardien, les dalles sûres)
/* V47 (Luc, 07/12 : « fais un usage de toutes les énigmes que l'on a mises en stock. Il faut que tu les fasses évoluer. Peut-être qu'elles sont trop de base ») :
   quatre modèles. « simple » : une réponse à écrire, ou un code sur un pavé de chiffres (reponse.clavier 'chiffres'), ou un mot à deviner lettre par lettre
   (le pendu : 'lettres') ; « plan » : le plan et les trajets ; « cartes » : des cartes (des suspects, des chaussures…) que le joueur écarte une à une, puis il désigne
   la bonne ; « ordre » : des images (une histoire), des témoignages ou les morceaux d'une photo (un puzzle), mélangés, que le joueur remet dans l'ordre. */
/* V48 (Luc, 07/12, la suite de la V47 : « Ne pas se faire prendre » et « Les zones au sol ») : « grille » : un plateau vu de dessus, que le joueur traverse case par case.
   La ronde : un gardien suit son chemin, un pas chaque fois que le joueur en fait un (ou attend) ; il voit droit devant lui, jusqu'à « vue » cases, jamais derrière,
   et les étagères (murs) lui cachent la vue : entrer dans son regard, c'est être pris (retour au départ). Les dalles : seules les dalles sûres portent le joueur ;
   chacune porte un nombre ou un signe, et la règle (dans le texte) dit lesquelles sont sûres ; une mauvaise dalle cède (retour au départ, elle reste cassée).
   Les deux se jouent aussi « en vrai », au sol : le plateau dessiné par terre, le téléphone dans la main du meneur. */
const MODELES = ['simple', 'plan', 'cartes', 'ordre', 'grille'];
const MODELE_NOMS = {simple: 'Une réponse à trouver', plan: 'Le plan et les trajets', cartes: 'Des cartes à écarter', ordre: 'À remettre dans l’ordre', grille: 'Un plateau à traverser'};
const CLAVIERS = {texte: 'En l’écrivant', chiffres: 'Sur un pavé de chiffres', lettres: 'Lettre par lettre (le pendu)', molettes: 'Un cadenas à molettes', paires: 'En reliant par paires', zones: 'En touchant la photo'};   // V106 : molettes, paires, zones
/* V106 (proposition V106, 3.7) : le cadenas à molettes : chaque molette tourne au doigt (▲ ▼ ou glisser) ; il s'ouvre tout seul quand la combinaison est la bonne.
   Ses symboles : des chiffres, des lettres, des couleurs (R O J V B I) ou des petits dessins ; la combinaison s'écrit dans « Le code » (une lettre ou un chiffre par molette) */
const SYMBOLES_M = {chiffres: 'Des chiffres', lettres: 'Des lettres', couleurs: 'Des couleurs', dessins: 'Des petits dessins'};
const SYM_M = {chiffres: '0123456789'.split(''), lettres: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), couleurs: ['R', 'O', 'J', 'V', 'B', 'I'], dessins: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']};
const COUL_M = {R: ['#d94a3d', 'Rouge'], O: ['#ef8a2e', 'Orange'], J: ['#e9c93b', 'Jaune'], V: ['#4caf6a', 'Vert'], B: ['#3f7fd4', 'Bleu'], I: ['#8a5bd1', 'Violet']};
const DESSINS_M = {A: ['★', 'L’étoile'], B: ['♥', 'Le cœur'], C: ['♣', 'Le trèfle'], D: ['☀', 'Le soleil'], E: ['☾', 'La lune'], F: ['⚓', 'L’ancre'], G: ['♪', 'La note'], H: ['✿', 'La fleur']};
const MAXI_M = 6, MAXI_PA = 6, MAXI_Z = 10, MAXI_SERIE = 13;
/* V106 (proposition V106, 5.3) : le dessin du pendu : la potence, ou une série d'images qui avance jusqu'à la catastrophe (N = erreurs permises + 1 ; une série plus courte marche quand même) ;
   « Plus que N erreurs » est une pastille posée sur l'image, toujours visible */
const DESSINS_P = {potence: 'La potence', serie: 'Une série d’images (jusqu’à la catastrophe)'};
const AVANCE_S = {erreurs: 'À chaque erreur', temps: 'Avec le temps'};
const RESTE_V0 = 'Erreurs permises : {n}', RESTE0 = {reste: 'Plus que {n} erreurs', reste1: 'Plus qu’une erreur !', reste0: 'Dernière chance…'};
/* V107 (proposition V106, 4.1 : « un sablier visible qui se vide ») : le sablier du temps (le piège « Le temps presse », la série qui avance avec le temps) ; {s} : les secondes qui restent */
const SABLIER0 = '{s} s', AGE_CHRONO = 8;   // « Le temps presse » : pas pour les moins de 8 ans (l'âge vient de la page des joueurs)
/* V107 (étape 3 du plan) : à plusieurs téléphones, le pendu, le pavé, les cartes et l'ordre sont UNE seule partie (« commun »), ou chacun sa copie (« chacun ») */
const PARTAGE = {commun: 'Une seule partie, partagée', chacun: 'Chacun sa copie'}, PARTAGES = ['lettres', 'chiffres', 'cartes', 'ordre'];
function semence(s){ let h = 2166136261; for(const c of String(s)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }   // un hasard qui donne le même mélange sur tous les téléphones de la partie
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const normSerie = v => { const x = v && typeof v === 'object' ? v : {};
  return {images: (Array.isArray(x.images) ? x.images : []).filter(z => z && typeof z === 'object').slice(0, MAXI_SERIE).map(z => { const o = {image: txt(z.image), idee: txt(z.idee)}, n = (v, a, b) => Number.isFinite(+v) && v !== '' && v != null ? Math.max(a, Math.min(b, +v)) : null;   // V123.33 : sa taille intérieure et son cadrage
      const cx = n(z.cx, 0, 100), cy = n(z.cy, 0, 100), zm = n(z.zoom, 100, 400); if(cx != null) o.cx = cx; if(cy != null) o.cy = cy; if(zm != null && zm !== 100) o.zoom = zm; return o; }),
    vue: Number.isInteger(x.vue) && x.vue >= 0 ? x.vue : -1, pastille: x.pastille && typeof x.pastille === 'object' && Number.isFinite(+x.pastille.x) && Number.isFinite(+x.pastille.y) ? {x: Math.max(0, Math.min(100, +x.pastille.x)), y: Math.max(0, Math.min(100, +x.pastille.y))} : null,
    avance: x.avance === 'temps' ? 'temps' : 'erreurs', secondes: Math.max(5, Math.min(120, Math.round(+x.secondes) || 20)), chapitre: txt(x.chapitre),
    fin: txt(x.fin, 'Catastrophe ! On recommence.'), aide: x.aide !== false}; };
const normPaires = v => (Array.isArray(v) ? v : []).filter(z => z && typeof z === 'object').slice(0, MAXI_PA).map((z, i) => ({g: txt(z.g, 'Voix ' + (i + 1)), gEnreg: txt(z.gEnreg), gVoix: VOIX_ID.has(z.gVoix) ? z.gVoix : '', d: txt(z.d, 'Portrait ' + (i + 1)), dPhoto: txt(z.dPhoto), dIdee: txt(z.dIdee)}));
const normZones = v => { const x = v && typeof v === 'object' ? v : {}, n = (a, d) => Number.isFinite(+a) ? Math.max(0, Math.min(100, +a)) : d;
  return {photo: txt(x.photo), photoIdee: txt(x.photoIdee), liste: (Array.isArray(x.liste) ? x.liste : []).filter(z => z && typeof z === 'object').slice(0, MAXI_Z).map((z, i) => ({x: n(z.x, 50), y: n(z.y, 50), r: Math.max(3, Math.min(30, +z.r || 8)), nom: txt(z.nom, 'Différence ' + (i + 1))})),
    compte: txt(x.compte, '{n} sur {t} trouvées')}; };
/* V106 (3.3) : le coup de téléphone : au bout de N secondes, un téléphone sonne (vibration, fenêtre plein écran « Appel de Victor… », Décrocher / Raccrocher) ; celui qui décroche entend le message */
const normAppel = v => { const x = v && typeof v === 'object' ? v : {};
  return {on: !!x.on, apres: Math.max(2, Math.min(600, Math.round(+x.apres) || 20)), de: txt(x.de, 'Victor'), titre: txt(x.titre, 'Appel de {de}…'), texte: txt(x.texte), voix: VOIX_ID.has(x.voix) ? x.voix : 'homme',
    enreg: txt(x.enreg), decrocher: txt(x.decrocher).trim() ? x.decrocher : 'Décrocher', raccrocher: txt(x.raccrocher).trim() ? x.raccrocher : 'Raccrocher', rappel: txt(x.rappel, '📞 Réécouter l’appel')}; };
const SORTES_O = {images: 'Des images', textes: 'Des témoignages audio', videos: 'Des témoignages vidéo', puzzle: 'Un puzzle', bd: 'Des cases de BD'};   // V106 (Luc : « des cases de BD ») : la bulle est posée par le jeu (jamais dans l'image)
const COINS_BD = {hg: 'En haut à gauche', hd: 'En haut à droite', bg: 'En bas à gauche', bd: 'En bas à droite'};   // V61 : les témoignages en voix enregistrée, ou filmés
const MAXI_C = 12, MAXI_O = 9;
/* V69 (Luc, 09/12 : « je veux aussi une case la réponse pour remettre les images dans l'ordre […] Soit on a deux méthodes pour remettre dans l'ordre […] mettre un numéro sur les photos
   […] Quand on clique sur la photo, elle fait un tour et on voit son numéro […] Quand c'est une vidéo […] on voit un chiffre par-dessus […] que ça ressemble un peu au code de l'alarme
   […] merci d'indiquer l'ordre à mettre […] s'il y a 4 photos, il y aura 4 cases à remplir […] des petits dessins qui reprennent la photo visuelle de la vidéo et on n'a plus qu'à les
   glisser dans l'ordre […] les sons […] des dessins avec le petit haut-parleur dessus […] quand ce sont des photos, ce sera des numéros. Quand ce seront des vidéos ou des audios, ce sera
   les photos qu'on mettra dans l'ordre ») : « La réponse » d'un ordre (images, témoignages audio, témoignages vidéo) : les numéros des cases sur un pavé (comme le code de l'alarme),
   ou des vignettes à glisser dans l'ordre. Chaque case a son numéro (num : de 1 à n, chacun une fois ; au départ mélangés : la bonne réponse n'est jamais 1 2 3…).
   Sans « La réponse » sur la page (une page d'avant : elle y arrive cachée), on range les cases elles-mêmes, comme avant. */
const MODES_O = {numeros: 'Par les numéros', vignettes: 'En glissant les vignettes'};
const QO = {numeros: 'Merci d’indiquer l’ordre à mettre', vignettes: 'Glisse les vignettes dans l’ordre'};
const PERM_O = {2: [2, 1], 3: [2, 3, 1], 4: [3, 1, 4, 2], 5: [4, 1, 5, 2, 3], 6: [3, 6, 1, 5, 2, 4], 7: [4, 7, 1, 6, 2, 3, 5], 8: [6, 3, 8, 1, 7, 2, 4, 5], 9: [7, 4, 9, 2, 6, 1, 8, 3, 5]};
function numeroter(L){   // V69 : chaque case a son numéro, de 1 à n, une fois chacun ; une case ajoutée prend le plus petit libre
  const n = L.length, vus = new Set();
  L.forEach(z => { const v = Math.round(+z.num); z.num = v >= 1 && v <= n && !vus.has(v) ? (vus.add(v), v) : 0; });
  if(!vus.size){ const P = PERM_O[n] || L.map((z, i) => i + 1); L.forEach((z, i) => { z.num = P[i]; }); return L; }
  let k = 1; L.forEach(z => { if(z.num) return; while(vus.has(k)) k++; z.num = k; vus.add(k); });
  return L;
}
const AIDE_O0 = 'Tiens une case appuyée, puis glisse-la à sa place.';
const aideO = (sorte, mode) => !mode ? AIDE_O0 : sorte === 'textes' ? (mode === 'numeros' ? 'Écoute chaque témoin (🎙) et retiens son numéro. Puis indique l’ordre des numéros.' : 'Écoute chaque témoin (🎙). Puis glisse les vignettes dans l’ordre.')
  : sorte === 'videos' ? (mode === 'numeros' ? 'Regarde chaque témoin (▶) et retiens son numéro. Puis indique l’ordre des numéros.' : 'Regarde chaque témoin (▶). Puis glisse les vignettes dans l’ordre.')
  : sorte === 'bd' ? (mode === 'numeros' ? 'Touche une case : elle se retourne et montre son numéro. Puis indique l’ordre des numéros.' : 'Lis chaque case de la BD. Puis glisse les vignettes dans l’ordre.')   // V106
  : mode === 'numeros' ? 'Touche une photo : elle se retourne et montre son numéro. Puis indique l’ordre des numéros.' : 'Regarde bien chaque photo. Puis glisse les vignettes dans l’ordre.';
const AIDES_O = [AIDE_O0].concat(...['images', 'textes', 'videos', 'bd'].map(so => ['numeros', 'vignettes'].map(m => aideO(so, m))));   // les aides de départ (l'atelier les fait suivre)
const SORTES_G = {ronde: 'Un gardien qui fait sa ronde', dalles: 'Des dalles sûres'};   // V48
/* V71 (Luc, 09/12 : « il faut trouver un moyen que ça soit collaboratif. Il faut donc, à mon avis, s'il y a 4 joueurs, que chacun des joueurs ait une flèche pour diriger le personnage
   et qu'un seul ait la possibilité de regarder l'image. Et il faut qu'il y en ait peut-être un qui sache dans quel sens regarde Victor […] une tête vue de dessus avec une flèche avec deux
   petites flèches à la hauteur des yeux […] on déplace le personnage et là soudain Victor regarde dans un autre sens. Et donc il faudra pas colorer le sol ») : la ronde se joue avec des
   flèches (↑ → ↓ ←) ; la tête du gardien, vue de dessus, dit où il regarde ; son regard ne colore plus le sol (sauf dans l'atelier, ou si on le veut).
   À plusieurs téléphones (chacun le sien) : le 1er voit le plan (lui seul), le 2e voit la tête (lui seul), les flèches sont partagées entre tous, « Attendre » est à chacun ;
   une flèche touchée part au serveur ; le téléphone du plan fait le pas, puis dit à tous où en est le plateau. Un seul téléphone : tout est sur le même écran. */
const DIRS_G = [['haut', -1, 0, '↑'], ['droite', 0, 1, '→'], ['bas', 1, 0, '↓'], ['gauche', 0, -1, '←']];
const SENS_G = {0: 'le haut', 90: 'la droite', 180: 'le bas', 270: 'la gauche'};
const ROLES_G = {plan: 'Toi seul vois le plan : guide les autres, à voix haute.', regard: 'Toi seul sais où regarde {nom} : dis-le aux autres.',
  fleches: 'À toi : {fleches}. Avance quand on te le dit.', rien: 'Écoute les autres : « {attendre} » quand il le faut.'};
/* V72 (Luc, 09/12 : « des règles qui se modifient avec le temps […] soudain, il doit marcher sur les chiffres pairs, puis après sur les chiffres impairs […] La règle va devenir trouble […]
   le personnage est bloqué […] il faut que dans les textes, on ait plusieurs règles […] le plan, il va changer de main de joueur […] dessiner une vraie sortie ») : les dalles, des règles qui changent avec le temps */
const REGLES_D = {pairs: 'Les nombres pairs', impairs: 'Les nombres impairs', table: 'La table de…', plus: 'Plus grands que…', moins: 'Plus petits que…', vertes: 'Les dalles vertes'};
const TEXTE_R = {pairs: 'Marche sur les nombres pairs.', impairs: 'Marche sur les nombres impairs.', table: 'Marche sur la table de {n}.', plus: 'Marche sur les nombres plus grands que {n}.',
  moins: 'Marche sur les nombres plus petits que {n}.', vertes: 'Marche sur les dalles du carnet.'};
const N_R = {table: [2, 3, 4, 5, 6, 7, 8, 9], plus: [5, 10, 15, 20, 25, 30], moins: [5, 10, 15, 20, 25, 30]};
const TEMPS_R = {lire: [6, 2, 30], encore: [3, 0, 10], trouble: [3, 1, 10]};   // [de départ, au moins, au plus], en secondes
const ROLES_D = {plan: 'À toi le plan : avance sur les dalles que les autres te disent.', regle: 'Lis la règle, et dis-la vite à {plan} !', rien: 'Le plan est chez {plan}, la règle chez {regle}. Ton tour viendra.'};
const regle0 = (k, n) => { const N = N_R[k]; n = N ? (N.includes(+n) ? +n : N[0]) : 0; return {texte: TEXTE_R[k].replace('{n}', n), k, n, tel: 0}; };
const texteR = r => r.texte.trim() ? r.texte : TEXTE_R[r.k].replace('{n}', r.n);
function normRegles(r0){   // on : elles jouent ; liste : 1 à 6 règles (k : la sorte, n : son nombre, tel : le téléphone qui la lit, 0 : tous sauf le plan) ; lire, encore, trouble : les secondes
  const r = r0 && typeof r0 === 'object' ? r0 : {}, nb = (v, [d, a, b]) => v !== null && v !== '' && Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d;
  const L = (Array.isArray(r.liste) ? r.liste : []).filter(x => x && REGLES_D[x.k]).slice(0, 6).map(x => Object.assign(regle0(x.k, x.n), {texte: txt(x.texte), tel: [1, 2, 3, 4].includes(+x.tel) ? +x.tel : 0}));
  return {on: !!r.on, liste: L.length ? L : [regle0('pairs'), regle0('impairs')], lire: nb(r.lire, TEMPS_R.lire), encore: nb(r.encore, TEMPS_R.encore), trouble: nb(r.trouble, TEMPS_R.trouble),
    plan: r.plan === 'un' ? 'un' : 'tourne', titre: txt(r.titre, 'La règle'), encoreTxt: txt(r.encoreTxt, 'Vite ! Plus que {s} s pour avancer.'),
    troubleTxt: txt(r.troubleTxt, 'La règle se brouille… Ne bouge plus !'), bloque: txt(r.bloque, 'Trop tard : la règle se brouille. Attends la suivante.')};
}
function sureR(g, i, r){   // V72 : cette dalle porte-t-elle le joueur, avec cette règle ? (le départ et l'arrivée : toujours)
  if(i === g.depart || i === g.arrivee) return true; if(!r) return false;
  if(r.k === 'vertes') return g.sures.includes(i);
  const t = String(g.signes[i] || '').trim(); if(!/^-?\d+$/.test(t)) return false; const v = +t;
  return r.k === 'pairs' ? v % 2 === 0 : r.k === 'impairs' ? Math.abs(v % 2) === 1 : r.k === 'table' ? v % r.n === 0 : r.k === 'plus' ? v > r.n : r.k === 'moins' ? v < r.n : false;
}
const PORTE_S = '<defs><linearGradient id="gLumS" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff4c2"/><stop offset="1" stop-color="#fff4c2" stop-opacity="0"/></linearGradient></defs>'   // V72 : la porte, vue de dessus (le mur en y = 50 ; dehors : en haut)
  + '<path d="M22 50 L6 0 H94 L78 50 Z" fill="url(#gLumS)"/><path d="M14 46 H86 V54 H14 Z" fill="#fff8de"/>'
  + '<rect x="6" y="44" width="12" height="12" rx="2" fill="#5a3a1f"/><rect x="82" y="44" width="12" height="12" rx="2" fill="#5a3a1f"/>'
  + '<path d="M22 50 A60 60 0 0 1 52 -2" fill="none" stroke="#fff8de" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/>'
  + '<g transform="rotate(-30 82 50)"><rect x="78" y="-9" width="8" height="60" rx="2" fill="#a26f3f" stroke="#5a3a1f" stroke-width="2"/><circle cx="82" cy="2" r="2.4" fill="#f0c95a"/></g>';
const TRAPPE_S = '<rect x="14" y="14" width="72" height="72" rx="5" fill="#2a1d12" stroke="#5a3a1f" stroke-width="5"/><path d="M24 32 H76 M24 46 H76 M24 60 H76 M24 74 H76" stroke="#8a6a46" stroke-width="5" stroke-linecap="round"/>';
const MINI_G = 3, MAXI_G = 14;   /* V109 (point 22) : des plateaux jusqu'à 14 × 14 */
/* ---- V46 (Luc, 07/12 : « il y en a un qui a le digicode et l'autre qui a l'énigme […] un qui a le plan, l'autre qui a les témoignages, et le troisième qui doit mettre la réponse.
   C'est collaboratif […] Facile, les enfants de moins de 10 ans […] Réflexion, les plus âgés […] Sympathique, les adolescents ») : à plusieurs, chaque partie de l'énigme
   (b.pour) va à un joueur, d'après son âge : au plus jeune la plus facile, au plus âgé la plus dure, aux adolescents les plus amusantes ---- */
const POUR = ['tous', 'facile', 'reflexion', 'sympathique'];
const POUR_NOMS = {tous: 'Pour tous', facile: 'Facile', reflexion: 'Réflexion', sympathique: 'Sympathique'};
const POUR0 = {simple: {texte: 'reflexion', reponse: 'facile', indices: 'sympathique'},
               plan: {heures: 'sympathique', plan: 'sympathique', pions: 'sympathique', etat: 'sympathique', carnet: 'sympathique', temoignages: 'reflexion', reponse: 'facile', indices: 'sympathique'},
               cartes: {texte: 'reflexion', cartes: 'facile', reponse: 'sympathique', indices: 'sympathique'},   // V47 : le plus âgé lit les indices, le plus jeune écarte les cartes
               ordre: {texte: 'reflexion', ordre: 'facile', indices: 'sympathique'},
               grille: {texte: 'reflexion', grille: 'facile', indices: 'sympathique'}};   // V48 : le plus âgé lit la règle, le plus jeune avance le pion
const pour0 = (t, id) => (POUR0[t] || {})[id] || 'tous';
const CIBLE_AGE = {facile: 6, sympathique: 14, reflexion: 40};
const sorteAge = a => a < 10 ? 'facile' : a < 18 ? 'sympathique' : 'reflexion';
function repartir(J, N){   // J : les joueurs ({prenom, age}) ; N : les sortes de parties de l'énigme ; rend {sorte : [rangs des joueurs]}
  const R = {}, I = J.map((j, i) => i), ages = J.map(j => +j.age > 0 ? +j.age : null), ordre = ['facile', 'reflexion', 'sympathique'].filter(n => N.includes(n));
  if(!ordre.length || !J.length) return R;
  if(ages.every(a => a === null)){ I.forEach(i => { const n = ordre[i % ordre.length]; (R[n] = R[n] || []).push(i); }); ordre.forEach((n, k) => { if(!R[n]) R[n] = [k % J.length]; }); return R; }   // sans les âges : dans l'ordre des joueurs
  const age = i => ages[i] === null ? 30 : ages[i], cle = n => n === 'facile' ? i => age(i) : n === 'reflexion' ? i => -age(i) : i => Math.abs(age(i) - 14), pris = new Set();
  ordre.forEach(n => { const L = I.filter(i => !pris.has(i)), i = (L.length ? L : I).slice().sort((a, b) => cle(n)(a) - cle(n)(b))[0]; R[n] = [i]; pris.add(i); });   // d'abord, à chaque sorte son joueur
  I.filter(i => !pris.has(i)).forEach(i => { const s = sorteAge(age(i)), n = ordre.includes(s) ? s : ordre.slice().sort((a, b) => Math.abs(age(i) - CIBLE_AGE[a]) - Math.abs(age(i) - CIBLE_AGE[b]))[0]; R[n].push(i); });   // les autres aident ceux de leur âge
  return R;
}
const PC0 = {titre: 'large', photo: 'large', texte: 'large', son: 'large', video: 'large', coupe: 'large', code: 'large', regles: 'droite', heures: 'gauche', plan: 'gauche', pions: 'gauche', etat: 'gauche', temoignages: 'droite', carnet: 'droite', reponse: 'droite', reponse2: 'droite', reponse3: 'droite', reponse4: 'droite', indices: 'large', cartes: 'gauche', ordre: 'large', grille: 'large', pieges: 'large'};
const COULEURS = ['#c2412d', '#2f6fb0', '#a8790a', '#6b3fa0', '#2e8b57', '#c2185b', '#00838f', '#6d4c41'];
const MAXI_P = 8, MAXI_H = 8;

/* ---- la maison (le plan dessiné : 400 de large ; les murs, les portes) ---- */
const PIECES = {
  cui: {r: [10, 10, 120, 110], nom: 'Cuisine', court: 'Cuisine', dans: 'dans la cuisine', de: 'de la cuisine', a: 'à la cuisine', ecrit: 'La cuisine', sol: '#e5e1d6'},
  sam: {r: [130, 10, 140, 110], nom: 'Salle à manger', court: 'S. à manger', dans: 'dans la salle à manger', de: 'de la salle à manger', a: 'à la salle à manger', ecrit: 'La salle à manger', sol: '#ecdcc0'},
  bib: {r: [270, 10, 120, 160], nom: 'Bibliothèque', court: 'Biblio.', dans: 'dans la bibliothèque', de: 'de la bibliothèque', a: 'à la bibliothèque', ecrit: 'La bibliothèque', sol: '#e7d2ae'},
  cou: {r: [10, 120, 260, 50], nom: 'Couloir', court: 'Couloir', dans: 'dans le couloir', de: 'du couloir', a: 'au couloir', ecrit: 'Le couloir', sol: '#efe5d3'},
  sal: {r: [10, 170, 140, 130], nom: 'Salon', court: 'Salon', dans: 'au salon', de: 'du salon', a: 'au salon', ecrit: 'Le salon', sol: '#ead5b3'},
  bur: {r: [150, 170, 120, 130], nom: 'Bureau', court: 'Bureau', dans: 'dans le bureau', de: 'du bureau', a: 'au bureau', ecrit: 'Le bureau', sol: '#e4d0ad'},
  ver: {r: [270, 170, 120, 130], nom: 'Véranda', court: 'Véranda', dans: 'dans la véranda', de: 'de la véranda', a: 'à la véranda', ecrit: 'La véranda', sol: '#dde8d6'}
};
// [pièce, pièce, gond x, gond y, autre bord x, y, sens d'ouverture dx, dy]
const PORTES = [['cui', 'sam', 130, 50, 130, 80, 1, 0], ['cui', 'cou', 60, 120, 90, 120, 0, -1], ['sam', 'cou', 185, 120, 215, 120, 0, -1],
                ['cou', 'bib', 270, 130, 270, 160, 1, 0], ['bib', 'ver', 375, 170, 345, 170, 0, 1], ['cou', 'sal', 65, 170, 95, 170, 0, 1], ['cou', 'bur', 255, 170, 225, 170, 0, 1]];
const MURS = [[10, 10, 390, 10], [10, 10, 10, 300], [10, 300, 270, 300], [390, 10, 390, 170], [130, 10, 130, 120], [270, 10, 270, 300], [10, 120, 270, 120], [10, 170, 390, 170], [150, 170, 150, 300]];
// les photos du plan déjà repérées : où est chaque pièce (en pixels de la photo), le milieu de chaque porte, l'objet
const PHOTOS = {
  'i-plan-manoir': {w: 1430, h: 1100,   // « Le plan du manoir, vu de dessus » (Galerie photos, 1.2.4), la même maison que le dessin
    zones: {cui: [48, 40, 445, 345], sam: [465, 40, 948, 345], bib: [972, 40, 1388, 490], cou: [48, 360, 958, 492], sal: [48, 512, 522, 1008], bur: [545, 512, 942, 1008], ver: [968, 512, 1402, 1012]},
    portes: {'cui-sam': [455, 195], 'cui-cou': [248, 352], 'sam-cou': [672, 352], 'cou-bib': [962, 425], 'bib-ver': [1270, 500], 'cou-sal': [250, 502], 'cou-bur': [830, 502]},
    objet: [1320, 448]}
};
/* V59 (le Jeu 3, une boulangerie : Luc, 06/12 : « les énigmes sont des éléments en tiroir […] une boulangerie ») : chaque pièce peut changer de nom (X.pieces : {code : son nom}),
   le plan et les portes restent ; « dans le fournil », « au fournil », « du fournil » se font d'après l'article (le, la, l', les) */
function pieceDe(X, k){
  const d = PIECES[k], n = X && X.pieces && typeof X.pieces[k] === 'string' ? X.pieces[k].trim() : ''; if(!d || !n) return d;
  const m = /^(le|la|les|l['’])\s*(.+)$/i.exec(n), art = m ? m[1].toLowerCase().replace('’', "'") : '', reste = m ? m[2] : n;
  const court = reste.charAt(0).toUpperCase() + reste.slice(1), nom = art ? court : n.charAt(0).toUpperCase() + n.slice(1);   // sur le plan, sans son article (comme « Couloir »)
  if(!art) return Object.assign({}, d, {nom, court, dans: 'dans « ' + nom + ' »', de: 'de « ' + nom + ' »', a: 'à « ' + nom + ' »'});
  const lo = art + (art === "l'" ? '' : ' ') + reste;
  return Object.assign({}, d, {nom, court, dans: 'dans ' + lo, de: art === 'le' ? 'du ' + reste : art === 'les' ? 'des ' + reste : 'de ' + lo, a: art === 'le' ? 'au ' + reste : art === 'les' ? 'aux ' + reste : 'à ' + lo});
}
// V59 : l'objet du plan : sa forme (un vase, un livre ou un carnet, une clé, un bijou), et ce qu'il devient (cassé, ou disparu : sa place vide en pointillé)
const OBJETS = {vase: 'Un vase', livre: 'Un livre', cle: 'Une clé', bijou: 'Un bijou'};
function dessinObjet(f, x, y, etat){   // etat : 'la' (il est là), 'casse', 'disparu'
  const C = {vase: ['#3f6fb5', '#1f3f6b'], livre: ['#8a3b22', '#4a1e10'], cle: ['#c9a227', '#7a5c10'], bijou: ['#d4a017', '#7a5c10']}[f] || ['#3f6fb5', '#1f3f6b'];
  if(etat === 'casse') return `<g transform="translate(${x - 350} ${y - 150})"><path d="M341 145l5-4 2 6zM355 154l7 1-3 5zM345 157l5-1 1 6zM356 142l5 2-4 4zM349 149l3-2 2 3z" fill="${C[0]}" stroke="${C[1]}" stroke-width=".8"/></g>`;
  const v = etat === 'disparu', st = v ? `fill="none" stroke="#8a7a62" stroke-width="1.3" stroke-dasharray="2.5 2"` : '';
  if(f === 'livre') return `<rect x="${x - 7}" y="${y - 5}" width="14" height="10" rx="1.5" ${st || `fill="${C[0]}" stroke="${C[1]}" stroke-width="1"`}/>` + (v ? '' : `<path d="M${x - 4} ${y - 5}V${y + 5}" stroke="#e8c98a" stroke-width="1.3"/>`);
  if(f === 'cle') return `<g ${st || `fill="none" stroke="${C[0]}" stroke-width="2"`}><circle cx="${x - 4}" cy="${y}" r="3.5"/><path d="M${x - .5} ${y}H${x + 7}M${x + 4} ${y}v3M${x + 6.5} ${y}v2.5"/></g>`;
  if(f === 'bijou') return `<circle cx="${x}" cy="${y + 1.5}" r="4.5" ${st || `fill="none" stroke="${C[0]}" stroke-width="2"`}/>` + (v ? '' : `<path d="M${x - 2.5} ${y - 3.5}l2.5-3 2.5 3z" fill="#7fd3e8" stroke="#3a8aa0" stroke-width=".8"/>`);
  return v ? `<circle cx="${x}" cy="${y}" r="6.5" ${st}/>` : `<circle cx="${x}" cy="${y}" r="6.5" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.2"/><circle cx="${x - 2}" cy="${y - 2}" r="1.8" fill="#cfe0f5"/>`;
}
const porte = (a, b) => PORTES.find(d => (d[0] === a && d[1] === b) || (d[0] === b && d[1] === a));
const voisin = (a, b) => a === b || !!porte(a, b);

/* ---- les modèles : la proposition de départ ---- */
const PLAN = {
  modele: 'plan', source: 'q-plan', titre: 'Le plan et les trajets', etiquettes: ['Seul ou à plusieurs', 'Même écran', 'Déduction'], photo: '',
  texte: "À 21 h 00, le vase bleu de la bibliothèque a été retrouvé en morceaux. Quatre invités étaient dans la maison. Lis leurs témoignages et déplace chacun sur le plan, heure par heure : qui l'a cassé, et quand ?",
  regles: {titre: 'Les règles de la maison', texte: "En un quart d'heure, chacun franchit une porte au plus, ou reste sur place. Deux personnes se croisent quand elles sont dans la même pièce à la même heure. Les témoins disent vrai… mais pas toujours tout."},
  heures: ['20 h 00', '20 h 15', '20 h 30', '20 h 45', '21 h 00'],
  plan: {fond: 'i-plan-manoir'}, objet: {intact: 1},
  personnages: [
    {id: 'h', nom: 'Hélène', couleur: '#c2412d', photo: '', voix: 'femme', dit: "Je venais d'arriver : à 20 h 00, j'accrochais mon manteau dans le couloir. Puis je suis allée admirer le fameux vase bleu de la bibliothèque : à 20 h 15, il était intact. En ressortant, à 20 h 30, j'ai croisé Victor dans le couloir. À 21 h 00, j'étais au salon quand Margaux a crié."},
    {id: 'p', nom: 'Paul', couleur: '#2f6fb0', photo: '', voix: 'homme', dit: "Margaux est passée me dire bonjour dans la salle à manger à 20 h 00. J'y suis resté jusqu'à 20 h 15, puis, à 20 h 30 et 20 h 45, j'aidais en cuisine. À 21 h 00, j'étais revenu dans la salle à manger."},
    {id: 'm', nom: 'Margaux', couleur: '#a8790a', photo: '', voix: 'jeune-femme', dit: "À 20 h 15, j'étais seule dans la cuisine. À 20 h 30, je suis repassée par la salle à manger, puis je suis allée à la bibliothèque. Dans le couloir, je n'ai croisé personne. À 21 h 00, en entrant dans la bibliothèque, j'ai trouvé le vase en morceaux !"},
    {id: 'v', nom: 'Victor', couleur: '#6b3fa0', photo: '', voix: 'homme-age', dit: "J'ai travaillé dans le bureau jusqu'à 20 h 15. Ensuite, je suis allé lire au calme dans la véranda : à 21 h 00, j'y étais quand Margaux a crié. Je n'ai rien vu, rien entendu."}
  ],
  solution: [{h: 'cou', p: 'sam', m: 'sam', v: 'bur'}, {h: 'bib', p: 'sam', m: 'cui', v: 'bur'}, {h: 'cou', p: 'cui', m: 'sam', v: 'cou'}, {h: 'sal', p: 'cui', m: 'cou', v: 'bib'}, {h: 'sal', p: 'sam', m: 'bib', v: 'ver'}],
  temoignages: {titre: 'Les témoignages', ecouter: 'Écouter son témoignage', regarder: 'Regarder son témoignage'}, carnet: {titre: 'Ton carnet'},
  reponse: {question: 'Qui a cassé le vase, et à quelle heure ?', aide: 'Quand tes trajets sont prêts, accuse.', qui: 'v', quand: 3,
            gagneTitre: 'Victor, à 20 h 45 !', gagneTexte: "Pour aller du couloir à la véranda, Victor a dû traverser la bibliothèque : la véranda n'a pas d'autre porte. À 20 h 45, il y était seul avec le vase… et il s'est bien gardé de le dire.",
            fauxHeure: "C'est bien lui… mais pas à cette heure-là.", fauxQui: 'La bonne heure, mais pas la bonne personne.', faux: "Ce n'est pas ça… regarde qui est passé par la bibliothèque."},
  indices: ['Commence par Paul : son témoignage le place à toutes les heures.', "La véranda n'a qu'une porte, et elle donne sur la bibliothèque. Pour y entrer, il faut la traverser.",
            'Le vase était intact à 20 h 15 et brisé à 21 h 00. Qui était dans la bibliothèque entre les deux ?']
};
const CARTES = {titre: 'Les suspects', aide: 'Touche une carte pour l’écarter ; touche-la encore pour la reprendre.', sorte: 'personnes',
  liste: [1, 2, 3, 4].map(i => ({id: 'c' + i, nom: 'Carte ' + i, texte: '', photo: '', photoIdee: ''}))};
/* V70 (Luc, 09/12 : « la possibilité de plusieurs cartes. Et les cartes ne seront pas obligatoirement que des personnages. Il y aura aussi des cartes d'objets et des cartes de lieux.
   […] si il y a 3 séries de cartes, il y aura donc 3 séries de réponses […] au lieu qu'il soit marqué son nom, il sera plutôt marqué désignation » ; « soit il y a les 3 réponses qui ont
   été faites, et donc c'est bon, ça validera, et il y aura le message de félicitations, soit il y aura, quand on clique sur une des 3 touches, et que ça attend les 2 autres touches […]
   « Réponse enregistrée en attente du résultat des autres indices » ») : jusqu'à 4 séries de cartes (des personnes, des objets, des lieux), chacune sa question, sa bonne carte,
   sa touche « Désigner ». La 1re reste X.cartes (sa réponse : X.reponse.question, bonne, bouton) ; les autres : X.plus.cartes. Une seule série : comme avant. Plusieurs : une réponse
   désignée attend les autres (la fenêtre « En attente ») ; toutes désignées et justes : gagné ; sinon, le message d'une mauvaise réponse, combien sont justes, et on désigne à nouveau. */
const SORTES_C = {personnes: 'Des personnes', objets: 'Des objets', lieux: 'Des lieux'};
const SERIE0 = {personnes: {titre: 'Les suspects', question: 'Qui est-ce ?'}, objets: {titre: 'Les objets', question: 'Quel objet ?'}, lieux: {titre: 'Les lieux', question: 'Quel lieu ?'}};
const ATTENTE_P = {attenteTitre: 'Réponse enregistrée', attente: 'En attente de la réponse à la seconde question.', attenteBouton: 'D’accord'};   // V83 : le plan, entre ses deux réponses
const ATTENTE = {attenteTitre: 'En attente', attente: 'Réponse enregistrée. Il reste : {reste}.',   /* V118 (Luc : « Bravo » faisait croire que c'était gagné) */ attenteBouton: 'D’accord', justes: 'Justes : {n} sur {t}.'};
const ATTENTE_V0 = 'Réponse enregistrée, en attente du résultat des autres indices.';   // V106 : l'ancien texte de départ (faux quand on joue seul) : il devient le nouveau
/* V106 (Luc, 14/12 : « plusieurs énigmes simultanées dans un même tableau […] félicitations seulement quand TOUTES les réponses sont justes en même temps ») : comment on vérifie
   (chacune tout de suite, ou toutes à la fin, ensemble), le compteur en haut de « La réponse », et la fenêtre « En attente » du mode « toutes » */
const ENSEMBLE = {chacune: 'Chacune tout de suite', toutes: 'Toutes à la fin, ensemble', cadenas: 'Le cadenas : la 1re ouvre la malle'};   // V122
const MULTI0 = {cadMot: '', cadMalle: 'Une malle fermée par un cadenas. Trouvez d’abord l’autre énigme : sa réponse en est la clé.', cadOuvre: 'La clé tourne… la malle s’ouvre !', compteur: '', attenteT: 'Réponse enregistrée. Il reste : {reste}. On saura si tout est juste quand tout sera donné.'};   /* V118.4 (Luc : « il n'est peut-être pas utile de préciser qu'il y a 2 énigmes » ; « attendre la réponse de l'autre sans dire si la première était bonne ») */
const nouvelleSerie = (sorte, neuf) => { const so = SORTES_C[sorte] ? sorte : 'objets';   // une série de plus, dans l'atelier : 3 cartes à remplir
  return {titre: SERIE0[so].titre, aide: CARTES.aide, sorte: so, liste: [1, 2, 3].map(i => ({id: neuf(), nom: 'Carte ' + i, texte: '', photo: '', photoIdee: ''})), question: SERIE0[so].question, bonne: '', bouton: 'Désigner'}; };
const ORDRE = {sorte: 'images', grille: 3, titre: '', aide: aideO('images', 'numeros'), verifier: 'Vérifier l’ordre', bien: '{n} sur {t} à la bonne place.', photo: '', photoIdee: '',
  liste: [1, 2, 3, 4].map(i => ({id: 'o' + i, texte: 'Image ' + i, qui: '', voix: '', photo: '', photoIdee: ''}))};
// V48 : les deux plateaux de départ, vérifiés (on peut gagner : la ronde en 15 pas, dont 4 attentes ; les dalles en 9 pas)
const GRILLE_RONDE = {sorte: 'ronde', cols: 7, rangs: 6, murs: [3, 7, 9, 12, 22, 23, 25, 26, 38], depart: 35, arrivee: 6, chemin: [31, 30, 29, 28, 21, 14, 15, 16, 17, 18, 19, 20, 27, 34, 33, 32], vue: 3};
const GRILLE_DALLES = {sorte: 'dalles', cols: 5, rangs: 6, depart: 25, arrivee: 4, sures: [3, 4, 8, 13, 17, 18, 20, 21, 22, 23, 25],
  signes: ['14', '22', '8', '30', '33', '25', '19', '7', '27', '16', '11', '20', '13', '24', '26', '10', '17', '21', '15', '28', '12', '9', '18', '36', '29', '3', '31', '34', '35', '32']};
const MENEUR_G = {dalles: '🏠 L’écran du meneur : toi seul vois les dalles sûres (en vert). Touche la dalle où le joueur pose le pied : si elle cède, le téléphone fait « crac », et il repart du départ.',
  ronde: '🏠 L’écran du meneur : le chemin du gardien est numéroté. Touche la case où va le joueur, ou « Attendre » : le gardien avance d’un pas, et le téléphone dit s’il le voit.'};   // V52
const AIDE_G = {ronde: 'Avance avec les flèches (ou touche une case à côté de toi), ou « Attendre ». À chaque fois, le gardien fait un pas.', dalles: 'Touche une dalle à côté de toi pour y poser le pied.'};
function modele(type, q){   // une nouvelle énigme, d'après une énigme de la galerie (q)
  const blocs = t => BLOCS[t].map(id => NEUFS.includes(id) ? {id, cache: true, neuf: true, pc: PC0[id]} : {id, cache: false, pc: PC0[id]});   // V67 : la bande sonore et la vidéo, cachées tant qu'elles sont vides
  if(type === 'plan'){ const x = clone(PLAN); if(q){ x.source = q.id; if(q.nom) x.titre = q.nom; } x.blocs = blocs('plan'); return x; }
  const msg = {gagneTitre: 'Bravo !', gagneTexte: q && q.reponse ? '' : '', faux: "Ce n'est pas ça…"};
  if(type === 'cartes') return {modele: 'cartes', source: q ? q.id : '', titre: q && q.nom ? q.nom : 'Énigme', etiquettes: [], photo: '', texte: q && q.question ? q.question : '',
    cartes: clone(CARTES), reponse: Object.assign({question: 'Qui est-ce ?', bonne: 'c1', bouton: 'Valider'}, msg), indices: q && q.indice ? [q.indice] : [], blocs: blocs('cartes')};
  if(type === 'ordre') return {modele: 'ordre', source: q ? q.id : '', titre: q && q.nom ? q.nom : 'Énigme', etiquettes: [], photo: '', texte: q && q.question ? q.question : '',
    ordre: clone(ORDRE), reponse: Object.assign({}, msg, {faux: 'Pas encore dans le bon ordre…'}), indices: q && q.indice ? [q.indice] : [], blocs: blocs('ordre')};
  if(type === 'grille') return {modele: 'grille', source: q ? q.id : '', titre: q && q.nom ? q.nom : 'Énigme', etiquettes: [], photo: '', texte: q && q.question ? q.question : '',
    grille: clone(GRILLE_RONDE), reponse: Object.assign({}, msg, {faux: 'Le gardien t’a vu ! Retour au départ.'}), indices: q && q.indice ? [q.indice] : [], blocs: blocs('grille')};   // V48
  return {modele: 'simple', source: q ? q.id : '', titre: q && q.nom ? q.nom : 'Énigme', etiquettes: [], photo: '', texte: q && q.question ? q.question : '',
          reponse: {question: 'Ta réponse', acceptes: q && q.reponse ? [q.reponse] : [], gagneTitre: 'Bravo !', gagneTexte: '', faux: "Ce n'est pas ça…"},
          indices: q && q.indice ? [q.indice] : [], blocs: blocs('simple')};
}
const typeDe = q => !q ? 'simple' : MODELES.includes(q.modele) ? q.modele : q.id === 'q-plan' ? 'plan' : 'simple';
const txt = (v, d) => typeof v === 'string' ? v : (d || '');
/* V42 (Luc, 06/12 : « avoir la possibilité de mettre un son aussi si besoin est la vibration, mais on peut mettre un message sonore […] la réponse,
   on pourrait avoir plusieurs fonds différents et avec un texte différent. Encore une fois, la possibilité de gérer la mise en page ») :
   chaque message de l'énigme à la carte : bon (quand c'est trouvé), faux (une mauvaise réponse) : son fond (une couleur ou une image), ses lettres
   (police, gras, italique, taille, couleur), sa place (en haut, au milieu, en bas), son son (aucun, un petit son, une voix qui le lit), la vibration.
   Une mauvaise réponse peut avoir d'autres versions (reponse.fauxAutres : [{texte, fond}]) : une à chaque nouvelle erreur, chacune à son tour. */
const MSG0 = {bon: {place: 'milieu'}, faux: {place: 'haut'}, vote: {place: 'milieu'}, indice: {place: 'milieu'}, attente: {place: 'milieu'}};   // V70 : « En attente » (les séries de cartes)   // V65 : la demande d'un indice, la fenêtre de l'indice
const HEX = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '';
const ATTENDRE0 = 'En attente de la validation des autres joueurs…';   // V86 : « Continuer », à plusieurs téléphones : la touche devient ce texte, jusqu'à ce que tous aient touché
function normMsg(m0, k){
  const m = m0 && typeof m0 === 'object' ? m0 : {};
  return {fond: HEX(m.fond), image: txt(m.image), idee: txt(m.idee), police: txt(m.police), gras: typeof m.gras === 'boolean' ? m.gras : null, italique: !!m.italique,
          souligne: ['simple', 'double', 'pointille', 'tirets', 'ondule'].includes(m.souligne) ? m.souligne : '', souligneCouleur: HEX(m.souligneCouleur), barre: !!m.barre,   // V56
          taille: ['petite', 'moyenne', 'grande'].includes(m.taille) ? m.taille : 'moyenne', couleur: HEX(m.couleur),
          place: ['haut', 'milieu', 'bas'].includes(m.place) ? m.place : MSG0[k].place, son: ['aucun', 'petit', 'voix'].includes(m.son) ? m.son : 'petit',
          timbre: typeof m.timbre === 'string' && m.timbre ? m.timbre : 'femme', vibrer: m.vibrer !== false, video: txt(m.video), musique: txt(m.musique),   // V83 : une vidéo, une musique
          pos: normPos(m.pos, 900), parts: Object.fromEntries(['titre', 'texte', 'bouton'].map(c => [c, normPos(m.parts && m.parts[c], 400)]).filter(x => x[1]))};   /* V86 (Luc : « positionner l'ensemble, aussi bien la fenêtre pop-up depuis la page centrale que les éléments qui sont dans la fenêtre ») */
function normPos(o, mx){ if(!o || typeof o !== 'object') return null; const M = mx || 400, x = Math.max(-M, Math.min(M, Math.round((+o.x || 0)*10)/10)), y = Math.max(-M, Math.min(M, Math.round((+o.y || 0)*10)/10)); return x || y ? {x, y} : null; }   // V83 : une vidéo, une musique
}
const normMessages = m => { const x = m && typeof m === 'object' ? m : {}; return {bon: normMsg(x.bon, 'bon'), faux: normMsg(x.faux, 'faux'), vote: normMsg(x.vote, 'vote'), indice: normMsg(x.indice, 'indice'), attente: normMsg(x.attente, 'attente')}; };
/* V65 (Luc, 08/12 : « quand il y en a un qui clique sur indice, cela va faire apparaître une fenêtre qui dit « Un des joueurs réclame un indice. Êtes-vous d'accord ? » […] « Oui », « Non » […]
   quand tous cliqueront sur « Oui », il y aura l'indice qui va apparaître comme une fenêtre pop-up pour tous et il se placera en bas de la page quand […] ils auront cliqué […] sur « C'est noté » ») :
   les mots de ces fenêtres (X.vote) ; {prenom} : qui n'est pas d'accord ; {n} : le numéro de l'indice */
const VOTE0 = {question: 'Un des joueurs réclame un indice. Êtes-vous d’accord ?', oui: 'Oui', non: 'Non', attente: 'On attend l’accord des autres…',
  refus: 'Pas d’indice pour l’instant.', refusDe: '{prenom} n’est pas d’accord.', titre: 'Indice {n}', note: 'C’est noté',
  delai: 'Pas de réponse de {prenom} : on continue sans lui.', plus: 'Tu as déjà tous les indices de cette page : ils sont dans ta pochette.',
  refusSol: 'Pas de solution pour l’instant : on cherche encore.', suite: 'Continuer', versSol: 'Voir la solution', toucheSol: 'La solution ?'};   // V124.455 : la touche du dernier indice, et celle de la page quand il n'y a plus d'indices   // V124.439 : suite : la touche, quand le jeu a posé les réponses   // V124.437 : la solution, après le dernier indice
     // V106 : au bout de 60 s, celui qui ne répond pas ne compte plus
const DELAI_VOTE = 60;   // V106 : secondes
const normVote = v => { const x = v && typeof v === 'object' ? v : {}, o = {}; Object.keys(VOTE0).forEach(k => { o[k] = typeof x[k] === 'string' ? x[k] : VOTE0[k]; }); return o; };
/* V95 (Luc, 11/12 : « toutes les fenêtres pop-up qui apparaissaient, je voulais pouvoir y avoir la possibilité de modification […] dans « Le bloc », on pourrait mettre
   une photo de fond, et je décide de sa position et de sa taille […] l'indice soit une fenêtre avec soit du texte, soit une image, soit une vidéo ») :
   « La fenêtre » : ce qui habille une fenêtre qui s'ouvre par-dessus le jeu, comme une petite page : son fond (une couleur, ou une image de la galerie, sa position
   cx, cy en %, sa taille zoom en %), sa largeur et sa hauteur (l, h en % de l'écran ; 0 : comme avant), ses éléments (images, titres, textes, touches : x, y, l, h
   en % de la fenêtre, une seule disposition pour le téléphone et l'ordinateur) et son son à l'ouverture. Faite pour toutes les fenêtres : X.fenetres.indice (l'indice
   et la demande d'un indice), chaque indice la sienne (X.indicesF[k].fen, ajoutée à celle des indices), la vidéo envoyée (X.envoi.fen, e.envoi.fen) ; plus tard
   bon, faux, attente (les clés de X.fenetres). */
const FEN_TYPES = ['image', 'titre', 'texte', 'touche'];
const FEN_EL0 = {image: {x: 30, y: 22, l: 40, h: 40}, titre: {x: 8, y: 6, l: 84, h: 16, taille: 28, texte: 'Titre'}, texte: {x: 8, y: 30, l: 84, h: 24, taille: 16, texte: 'Texte'},
  touche: {x: 30, y: 80, l: 40, h: 12, taille: 16, texte: 'Touche'}};
const pc100 = (v, d, mi, ma) => { const n = +v; return isFinite(n) && v !== '' && v != null ? Math.max(mi, Math.min(ma, Math.round(n*10)/10)) : d; };
function normFenEl(e0, i){
  const e = e0 && typeof e0 === 'object' ? e0 : {}, t = FEN_TYPES.includes(e.type) ? e.type : 'texte', d = FEN_EL0[t];
  const o = {id: txt(e.id) || 'fe' + i, type: t, x: pc100(e.x, d.x, -50, 150), y: pc100(e.y, d.y, -50, 150), l: pc100(e.l, d.l, 2, 200), h: pc100(e.h, d.h, 2, 200)};
  if(t === 'image') o.image = txt(e.image);
  else { o.texte = txt(e.texte, d.texte); o.taille = pc100(e.taille, d.taille, 6, 120); o.police = txt(e.police); o.couleur = HEX(e.couleur); o.gras = typeof e.gras === 'boolean' ? e.gras : null; o.italique = !!e.italique;
    o.align = ['left', 'center', 'right'].includes(e.align) ? e.align : 'center'; }
  if(t === 'touche'){ o.fond = HEX(e.fond); o.fonction = e.fonction === 'fermer' ? 'fermer' : 'rien'; }
  return o;
}
const FEN_MSG = ['indice', 'bon', 'faux', 'attente'];   // V96 : les fenêtres des messages (leur fond, leur son : ceux du message, X.messages)
function normFenetre(f0){
  const f = f0 && typeof f0 === 'object' ? f0 : {}, F = f.fond && typeof f.fond === 'object' ? f.fond : {}, vus = new Set();
  return {fond: {couleur: HEX(F.couleur), image: txt(F.image), cx: pc100(F.cx, 50, 0, 100), cy: pc100(F.cy, 50, 0, 100), zoom: pc100(F.zoom, 100, 100, 400)},
    l: pc100(f.l, 0, 0, 100), h: pc100(f.h, 0, 0, 100), son: txt(f.son),
    els: (Array.isArray(f.els) ? f.els : []).slice(0, 24).map(normFenEl).filter(e => !vus.has(e.id) && vus.add(e.id))};
}
const fenVide = F => !F || (!F.fond.couleur && !F.fond.image && !F.l && !F.h && !F.son && !F.els.length);
function fenDe(base, propre){   // V95 : la fenêtre d'un indice : son fond (s'il en a un) passe devant ; ses éléments s'ajoutent à ceux de toutes
  const B = normFenetre(base), P = propre ? normFenetre(propre) : null; if(!P) return B;
  return Object.assign({}, B, {fond: P.fond.couleur || P.fond.image ? P.fond : B.fond, els: B.els.concat(P.els.map(e => Object.assign({}, e, {id: e.id, propre: true})))});
}
const normIndiceF = z0 => { const z = z0 && typeof z0 === 'object' ? z0 : {}; const so = z.son && typeof z.son === 'object' ? z.son : {}; return {sorte: ['texte', 'image', 'video', 'son'].includes(z.sorte) ? z.sorte : 'texte', image: txt(z.image), video: txt(z.video), fen: normFenetre(z.fen), idee: txt(z.idee).slice(0, 1200),
    son: {texte: txt(so.texte).slice(0, 2000), voix: txt(so.voix), enreg: txt(so.enreg), bouton: txt(so.bouton).trim() ? txt(so.bouton) : 'Écouter'}}; };   /* V118.1 (Luc, 17/12 : « Je veux bien que tu construises l'indice en audio ») : un indice qu'on écoute (une voix de l'appareil, ou un enregistrement de la galerie), jamais écrit */   // V112 : idee : ce que doit montrer l'image ou la vidéo de l'indice (sa demande Flow, son croquis)
/* V97 (Luc, 11/12 : « je veux que ce soit complètement modulable, comme on l'a toujours dit, avec les présentations qu'on a faites sur toutes les autres zones […] cette fenêtre
   doit avoir toutes les mêmes fonctions que les tableaux : choisir ses dimensions, son fond, supprimer ce qu'il y a dedans, déplacer ce qu'il y a dedans ») : chaque fenêtre qui
   s'ouvre par-dessus le jeu est une petite page (X.fenP) : ses fonds (comme p.fonds), ses éléments (images, titres, textes, touches : les mêmes que sur une page, avec leur place
   par version dans mises.tel / mises.pc, en % de la fenêtre) et sa boîte (boite.tel / boite.pc : sa place et sa taille, en % de l'écran). L'atelier la fait avec le même
   code que les pages ; le jeu la dessine avec le même code que les pages (moteur : dessinerFen). Ce qu'elle a de toujours (le titre de l'indice, son texte, « C'est noté »,
   la question, « Oui », « Non »…) sont des éléments ordinaires, marqués d'un rôle (e.role) : le jeu y met ce qui change (le numéro de l'indice, la mauvaise réponse du moment,
   qui a répondu) et l'énigme en garde le texte (X.indices, X.vote, X.reponse). Clés : demande (celui qui demande un indice), autres (ceux qui doivent répondre), bon, faux,
   attente, et indices[k] (la fenêtre de l'indice k). Sans X.fenP (un jeu d'avant), les fenêtres d'avant. */
const FENP_CLES = ['demandeSol', 'solution', 'note', 'demande', 'autres', 'refus', 'bon', 'faux', 'attente', 'pasrep', 'pieges', 'piege', 'astuce'];   // V101 : pieges (l'annonce des pièges), piege (quand un piège se déclenche), astuce (les petits messages du jeu : « Par là, on ne passe pas »…)   // V98 : pasrep (« Pour ceux qui n'ont pas répondu »)   // V98 : refus (« Si quelqu'un dit non »)
/* V98 (Luc : « pour le bloc Un indice, je veux la possibilité de mettre un fond, un texte, une photo, une vidéo, comme partout ») : chaque bloc de l'énigme a sa zone (X.fenP.zones[bloc]),
   une petite page posée dans le bloc, derrière ce qu'il montre ; celle des indices porte la touche « Un indice ? » (rôle indice). Sans zone : le bloc d'avant */
const ZONE0 = {x: 0, y: 0, l: 100, h: 100};
const BOITE0 = {tel: {x: 7, y: 24, l: 86, h: 46}, pc: {x: 30, y: 22, l: 40, h: 52}};
const objet = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
/* V124.439 (Luc, 28/12 : « à la fin de l'explication on peut avoir la touche visualiser la réponse ») : ajoutée une fois à chaque fenêtre de solution (W.voir le retient : supprimée par Luc, elle ne revient pas) */
const SOL_T = {seul: {tel: {x: 26, y: 90, l: 48, h: 7.5}, pc: {x: 48, y: 88, l: 32, h: 8}}, ok: {tel: {x: 3, y: 90, l: 33, h: 7.5}, pc: {x: 33, y: 88, l: 22, h: 8}}, voir: {tel: {x: 40, y: 90, l: 57, h: 7.5}, pc: {x: 58, y: 88, l: 38, h: 8}}};
function solTouches(W){ if(!W || W.voir || W.zone || !Array.isArray(W.elements)) return W; W.voir = true; if(W.elements.some(e => e.role === 'voir')) return W;
  const ok = W.elements.find(e => e.role === 'ok'), e = {id: W.id + '-ev', type: 'touche', texte: 'Visualiser la réponse', role: 'voir', fonction: {type: 'fenetre', action: 'reponse'}}; W.elements.push(e); W.mises = W.mises || {};
  ['tel', 'pc'].forEach(f => { const Z = W.mises[f] = W.mises[f] || {}, m = ok && Z[ok.id], s = SOL_T.seul[f]; if(m && ['x', 'y', 'l', 'h'].every(k => Math.abs((+m[k] || 0) - s[k]) < .6)) Object.assign(m, SOL_T.ok[f]); Z[e.id] = Object.assign({z: 0, taille: m && +m.taille || (f === 'pc' ? 17 : 16)}, SOL_T.voir[f]); }); return W; }
function normBoite(b, f, d0){ const d = d0 || BOITE0[f], z = objet(b); return {x: pc100(z.x, d.x, -40, 100), y: pc100(z.y, d.y, -40, 100), l: pc100(z.l, d.l, 8, 100), h: pc100(z.h, d.h, 5, 100)}; }
/* V101 (Luc : « je me rappelle bien avoir demandé de pouvoir manipuler tous les éléments où il y a un cadre ») : le cadre de tout ce qui a un cadre (une fenêtre, un bloc, la fenêtre
   d'attente), le même que celui des blocs (V40, el.carte) : sans, plein ou flou ; son fond, son bord ; et ses coins (carrés, arrondis, très arrondis). Rien de réglé : comme avant */
const COINS_C = {carre: 0, arrondi: 18, rond: 40};
function normCadre(c0){ const c = objet(c0), o = {};
  if(['sans', 'plein', 'flou'].includes(c.forme)) o.forme = c.forme; if(HEX(c.fond)) o.fond = c.fond; if(HEX(c.bord)) o.bord = c.bord;
  if(COINS_C[c.coins] !== undefined) o.coins = c.coins;
  return o; }
function normW(w0){
  if(!w0 || typeof w0 !== 'object') return null;
  const c = JSON.parse(JSON.stringify(w0)), vus = new Set();
  const o = {id: txt(c.id).trim() || 'fw-0', type: 'fenetre', nom: txt(c.nom), cle: txt(c.cle),
    fonds: (Array.isArray(c.fonds) ? c.fonds : []).filter(f => f && typeof f === 'object' && !Array.isArray(f)).slice(0, 8),
    elements: (Array.isArray(c.elements) ? c.elements : []).filter(e => e && typeof e === 'object' && ['image', 'texte', 'touche'].includes(e.type) && typeof e.id === 'string' && e.id && !vus.has(e.id) && vus.add(e.id)).slice(0, 40),
    mises: {tel: objet(objet(c.mises).tel), pc: objet(objet(c.mises).pc)}, boite: {tel: normBoite(objet(c.boite).tel, 'tel'), pc: normBoite(objet(c.boite).pc, 'pc')},
    sons: (Array.isArray(c.sons) ? c.sons : []).filter(s => s && typeof s === 'object').slice(0, 4)};
  if(c.cadre && typeof c.cadre === 'object'){ const k = normCadre(c.cadre); if(Object.keys(k).length) o.cadre = k; }   // V101 : son cadre
  if(c.voir) o.voir = true;   // V124.439
  if(c.versol) o.versol = true;   // V124.455
  if(c.zone){ o.zone = true; o.boite = {tel: Object.assign({}, ZONE0), pc: Object.assign({}, ZONE0)}; return o; }   // V98 : une zone : la place de son bloc, sans fond imposé
  if(!o.fonds.length) o.fonds = [{id: o.id + '-f', nom: '', couleur: '#13221e', image: ''}];
  return o;
}
/* V124.455 (Luc, 30/12) : dans la fenêtre du DERNIER indice, « Voir la solution » à côté de « C'est noté ». Ajoutée une fois (W.versol le retient : supprimée par Luc, elle ne revient pas) ;
   un indice de plus : elle passe au nouveau dernier, avec son texte. « C'est noté », à sa place d'origine, se serre à gauche */
const VSOL_T = {tel: {ok: {x: 4, l: 40}, vers: {x: 47, l: 49}}, pc: {ok: {x: 10, l: 36}, vers: {x: 49, l: 41}}};
function indSolTouche(L, mot){ if(!Array.isArray(L) || !L.length) return L; const pres = (a, b) => Math.abs((+a || 0) - b) < .6, der = L.length - 1, trouve = (W, q) => W && Array.isArray(W.elements) ? W.elements.find(y => y.role === q) : null; let t = '';
  L.forEach((W, k) => { if(!W || k === der) return; const v = trouve(W, 'versol'), ok = trouve(W, 'ok'); if(v){ t = t || txt(v.texte); W.elements.splice(W.elements.indexOf(v), 1); }
    if(v || W.versol) ['tel', 'pc'].forEach(f => { const M = objet((W.mises || {})[f]), m = ok && M[ok.id], z = VSOL_T[f].ok; if(v) delete M[v.id]; if(m && pres(m.x, z.x) && pres(m.l, z.l)) Object.assign(m, {x: 26, l: 48}); }); delete W.versol; });
  const W = L[der]; if(!W || !Array.isArray(W.elements)) return L; const ok = trouve(W, 'ok'); let v = trouve(W, 'versol');
  if(!v){ if(W.versol || !ok) return L; v = Object.assign({}, ok, {id: W.id + '-es', texte: t || mot || VOTE0.versSol, role: 'versol', fonction: {type: 'fenetre', action: 'solution'}}); W.elements.push(v); }
  W.versol = true; W.mises = W.mises || {};
  ['tel', 'pc'].forEach(f => { const M = W.mises[f] = W.mises[f] || {}, m = ok && M[ok.id], z = VSOL_T[f], n = M[v.id]; if(!m){ if(!n) M[v.id] = {x: 26, y: 84, l: 48, h: 11, z: 0, taille: f === 'pc' ? 18 : 16}; return; }
    if(pres(m.x, 26) && pres(m.l, 48)){ Object.assign(m, z.ok); M[v.id] = Object.assign({}, m, z.vers); } else if(!n){ const y = (+m.y || 0) + (+m.h || 11) + 1.5; M[v.id] = Object.assign({}, m, {y: y + (+m.h || 11) <= 99 ? y : Math.max(1, (+m.y || 0) - (+m.h || 11) - 1.5)}); } });
  return L; }
function normFenP(x, mot){ const z = objet(x), o = {}; FENP_CLES.forEach(k => { o[k] = normW(z[k]); }); if(o.solution) solTouches(o.solution); o.indices = (Array.isArray(z.indices) ? z.indices : []).slice(0, 12).map(normW); indSolTouche(o.indices, mot);
  o.zones = {}; Object.entries(objet(z.zones)).forEach(([b, W]) => { if(/^[\w-]{1,30}$/.test(b) && W && typeof W === 'object') o.zones[b] = normW(Object.assign({}, W, {zone: true})); });   // V98
  return o; }
/* V124.232 (Luc, 22/12 : « les indices » sur n'importe quel tableau) : la partie « indices » d'une énigme, seule (p.ind) */
function normInd(x){ const X = normaliser(Object.assign({}, x && typeof x === 'object' ? x : {}, {modele: 'simple', indices: x && Array.isArray(x.indices) ? x.indices : []})), W = X.fenP || normFenP({});
  return Object.assign({modele: 'simple', indices: X.indices, vote: X.vote, messages: {vote: X.messages.vote, indice: X.messages.indice}, fenP: {note: W.note, demande: W.demande, autres: W.autres, refus: W.refus, demandeSol: W.demandeSol, solution: W.solution, indices: W.indices}}, X.indNote ? {indNote: true} : {}); }
const roleEl = (W, r) => W ? W.elements.find(e => e.role === r) || null : null;
const roleT = (W, r) => { const e = roleEl(W, r); return e ? txt(e.texte) : null; };
function deriverFenP(o){   // l'énigme garde le texte de ce qui est dans ses fenêtres (pour la voix qui les lit, les indices rangés en bas, l'atelier)
  const F = o.fenP; if(!F) return;
  const mettre = (z, k, v) => { if(z && v !== null) z[k] = v; };
  F.indices.forEach((W, k) => { const t = roleT(W, 'texte'); if(W && t !== null && k < o.indices.length) o.indices[k] = t; });
  if(o.pieges){ const t = roleT(F.pieges, 'texte'); if(t !== null) o.pieges.annonce = t; }   // V101 : l'annonce des pièges, dans sa fenêtre
  mettre(o.vote, 'refus', roleT(F.refus, 'refus')); mettre(o.vote, 'refusDe', roleT(F.refus, 'refusDe'));   // V98
  mettre(o.vote, 'versSol', roleT(F.indices[F.indices.length - 1] || null, 'versol'));   // V124.455
  if(F.zones && F.zones.indices){ const t = roleT(F.zones.indices, 'indice'); if(t !== null && t.trim()) o.indiceBouton = t; }   // V98 : la touche « Un indice ? »
  mettre(o.vote, 'question', roleT(F.autres, 'titre')); mettre(o.vote, 'oui', roleT(F.autres, 'oui')); mettre(o.vote, 'non', roleT(F.autres, 'non')); mettre(o.vote, 'attente', roleT(F.demande, 'titre'));
  if(!o.reponse) return;
  mettre(o.reponse, 'gagneTitre', roleT(F.bon, 'titre')); mettre(o.reponse, 'gagneTexte', roleT(F.bon, 'texte')); mettre(o.reponse, 'continuer', roleT(F.bon, 'continuer'));
  mettre(o.reponse, 'faux', roleT(F.faux, 'texte'));
  if(typeof o.reponse.attenteTitre === 'string'){ mettre(o.reponse, 'attenteTitre', roleT(F.attente, 'titre')); mettre(o.reponse, 'attente', roleT(F.attente, 'texte')); mettre(o.reponse, 'attenteBouton', roleT(F.attente, 'ok')); }
}
/* V98 : la zone d'un bloc, faite une fois : sans fond (le bloc d'avant se voit) ; celle des indices : la touche « Un indice ? », avec l'allure qu'elle avait (eb.zones.indiceBouton) */
function zoneNeuve(X0, b, allure){
  const X = normaliser(X0), id = 'fz-' + b + '-' + Math.random().toString(36).slice(2, 7), a = allure || {};
  const W = {id, type: 'fenetre', nom: '', cle: 'zone:' + b, zone: true, fonds: [], elements: [], mises: {tel: {}, pc: {}}, boite: {}, sons: []};
  if(b === 'indices'){ const e = {id: id + '-e1', type: 'touche', texte: X.indiceBouton || 'Un indice ?', role: 'indice', style: 'contour', fonction: {type: 'fenetre', action: 'indice'}};
    if(typeof a.gras === 'boolean') e.gras = a.gras; if(a.italique) e.italique = true; if(a.police) e.police = a.police; if(a.couleur) e.encre = a.couleur; if(a.fond){ e.couleur = a.fond; e.style = 'plein'; }
    W.elements.push(e); ['tel', 'pc'].forEach(f => { W.mises[f][e.id] = {x: 20, y: 18, l: 60, h: 64, z: 0, taille: f === 'pc' ? 17 : 16}; }); }
  return normW(W);
}
/* la fenêtre faite une fois, d'après ce qu'il y avait avant (l'atelier l'appelle quand on l'ouvre) : ses textes, son allure (X.messages), « La fenêtre » de la V95 (X.fenetres, X.indicesF) */
const TAILLE_M = {petite: .85, moyenne: 1, grande: 1.2};
function fenPNeuve(X0, cle, k){
  if(cle === 'zone') return zoneNeuve(X0, k);   // V98
  const X = normaliser(X0), id = (cle === 'indice' ? 'fw-i' + k : 'fw-' + cle) + '-' + Math.random().toString(36).slice(2, 7);
  const mk = cle === 'indice' ? 'indice' : cle === 'demande' || cle === 'autres' || cle === 'demandeSol' ? 'vote' : cle === 'solution' ? 'indice' : cle === 'pasrep' ? 'attente' : cle === 'pieges' ? 'indice' : cle === 'piege' || cle === 'astuce' ? 'faux' : cle, M = X.messages[mk] || normMsg(null, 'bon'), kt = TAILLE_M[M.taille] || 1;
  const W = {id, type: 'fenetre', nom: '', cle: cle === 'indice' ? 'i' + k : cle, fonds: [{id: id + '-f', nom: '', couleur: M.fond || '#13221e', image: M.image || ''}], elements: [], mises: {tel: {}, pc: {}}, boite: {}, sons: []};
  if(M.musique) W.sons.push({id: id + '-s', son: M.musique, boucle: true});
  let n = 0;
  const lettres = (e, titre) => { if(M.police) e.police = M.police; if(M.couleur) e.couleur = M.couleur; if(M.italique) e.italique = true; if(M.gras !== null) e.gras = titre ? M.gras !== false : !!M.gras; return e; };
  const poser = (e, w, taille) => { e.id = id + '-e' + (++n); W.elements.push(e); ['tel', 'pc'].forEach(f => { W.mises[f][e.id] = Object.assign({z: 0}, w, taille ? {taille: Math.round(taille*(f === 'pc' ? 1.15 : 1)*kt)} : {}, e.type === 'texte' ? {align: 'center'} : {}); }); return e; };
  const titre = (t, r, w, ta) => poser(lettres({type: 'texte', style: 'titre', texte: t, role: r}, true), w, ta || 26);
  const texte = (t, r, w, ta) => poser(lettres({type: 'texte', style: 'normal', texte: t, role: r}, false), w, ta || 16);
  const touche = (t, r, action, w) => poser({type: 'touche', texte: t, role: r, fonction: {type: 'fenetre', action}}, w, 16);
  const V = X.vote, R = X.reponse || {};
  let B = {tel: {x: 7, y: M.place === 'haut' ? 8 : M.place === 'bas' ? 46 : 24, l: 86, h: 46}, pc: {x: 30, y: M.place === 'haut' ? 6 : M.place === 'bas' ? 40 : 22, l: 40, h: 52}};
  if(cle === 'indice'){
    const z = X.indicesF[k] || normIndiceF(null), med = z.sorte === 'image' ? z.image : z.sorte === 'video' ? z.video : '';
    titre(V.titre, 'titre', {x: 6, y: 6, l: 88, h: 14});
    if(med) poser({type: 'image', image: med, role: 'media'}, {x: 14, y: 22, l: 72, h: 36});
    texte(String(X.indices[k] || ''), 'texte', med ? {x: 6, y: 60, l: 88, h: 18} : {x: 6, y: 24, l: 88, h: 50});
    touche(V.note, 'ok', 'fermer', {x: 26, y: 82, l: 48, h: 12});
    if(med) B = {tel: {x: 6, y: 12, l: 88, h: 70}, pc: {x: 28, y: 10, l: 44, h: 78}};
  }
  else if(cle === 'autres'){
    titre(V.question, 'titre', {x: 6, y: 8, l: 88, h: 30}, 22);
    touche(V.oui, 'oui', 'valider', {x: 8, y: 50, l: 40, h: 16}); touche(V.non, 'non', 'refuser', {x: 52, y: 50, l: 40, h: 16});
    texte('', 'qui', {x: 6, y: 74, l: 88, h: 16}, 14);
  }
  else if(cle === 'demandeSol'){   // V124.437 (Luc, 28/12 : « il n'y a plus d'indices. Voulez-vous la solution ? Oui, non. »)
    titre('Il n’y a plus d’indices. Voulez-vous la solution ?', 'titre', {x: 6, y: 8, l: 88, h: 32}, 22);
    touche('Oui', 'oui', 'valider', {x: 8, y: 50, l: 40, h: 16}); touche('Non', 'non', 'refuser', {x: 52, y: 50, l: 40, h: 16});
    texte('', 'qui', {x: 6, y: 74, l: 88, h: 16}, 14);
  }
  else if(cle === 'solution'){   // V124.437 : « la solution, et l'explication » : qui la raconte (son image), la solution, puis pourquoi ; une vidéo BD se met à la place du texte
    const deux = (e, t, p, tt, tp) => { const o = poser(e, t, tt); Object.assign(W.mises.pc[o.id], p, tp ? {taille: tp} : {}); return o; };
    const v = deux({type: 'image', image: '', role: 'portrait'}, {x: 3, y: 2, l: 24, h: 21}, {x: 1, y: 18, l: 31, h: 62}); v.attente = 'Celui qui l’explique';
    deux(lettres({type: 'texte', style: 'titre', texte: 'La solution', role: 'titre'}, true), {x: 29, y: 4, l: 67, h: 9}, {x: 33, y: 6, l: 63, h: 10}, 26, 30);
    deux(lettres({type: 'texte', style: 'normal', texte: '', role: 'par'}, false), {x: 29, y: 14, l: 67, h: 6}, {x: 33, y: 16, l: 63, h: 6}, 14, 16);
    const s = deux(lettres({type: 'texte', style: 'normal', texte: '', role: 'texte'}, false), {x: 5, y: 24, l: 90, h: 17}, {x: 33, y: 24, l: 63, h: 18}, 15, 17); s.gras = true;
    const x = deux(lettres({type: 'texte', style: 'normal', texte: '', role: 'explique'}, false), {x: 5, y: 42, l: 90, h: 46}, {x: 33, y: 43, l: 63, h: 41}, 15, 17); ['tel', 'pc'].forEach(f => { W.mises[f][x.id].align = 'left'; });
    deux({type: 'touche', texte: 'J’ai compris', role: 'ok', fonction: {type: 'fenetre', action: 'fermer'}}, {x: 26, y: 90, l: 48, h: 7.5}, {x: 48, y: 88, l: 32, h: 8}, 16, 17);
    B = {tel: {x: 3, y: 4, l: 94, h: 90}, pc: {x: 20, y: 5, l: 60, h: 90}};
  }
  else if(cle === 'refus'){ texte(V.refus, 'refus', {x: 5, y: 10, l: 90, h: 40}, 17); texte(V.refusDe, 'refusDe', {x: 5, y: 52, l: 90, h: 36}, 15);   // V98 : « Si quelqu'un dit non » ({prenom} : qui)
    B = {tel: {x: 6, y: 7, l: 88, h: 18}, pc: {x: 30, y: 6, l: 40, h: 16}}; }
  else if(cle === 'note'){ const v = poser({type: 'image', image: '', video: true, son: true, demarre: 'auto'}, {x: 6, y: 6, l: 88, h: 52}); v.attente = 'Le personnage qui le dit'; texte('Cet indice est rangé dans votre pochette.', 'texte', {x: 6, y: 62, l: 88, h: 16}, 17); touche('Merci', 'ok', 'fermer', {x: 28, y: 82, l: 44, h: 12});   // V124.232
    B = {tel: {x: 6, y: 18, l: 88, h: 52}, pc: {x: 29, y: 14, l: 42, h: 68}}; }
  else if(cle === 'demande'){ titre(V.attente, 'titre', {x: 6, y: 18, l: 88, h: 34}, 22); texte('', 'qui', {x: 6, y: 62, l: 88, h: 20}, 14); B = {tel: {x: 7, y: 30, l: 86, h: 34}, pc: {x: 30, y: 28, l: 40, h: 40}}; }
  else if(cle === 'bon'){ titre(R.gagneTitre || '', 'titre', {x: 6, y: 8, l: 88, h: 18}, 28); texte(R.gagneTexte || '', 'texte', {x: 6, y: 30, l: 88, h: 40}); touche(R.continuer || 'Continuer', 'continuer', 'continuer', {x: 25, y: 78, l: 50, h: 14}); }
  else if(cle === 'faux'){ texte(R.faux || '', 'texte', {x: 5, y: 12, l: 90, h: 76}, 17);
    B = {tel: {x: 6, y: M.place === 'bas' ? 76 : M.place === 'milieu' ? 42 : 7, l: 88, h: 15}, pc: {x: 30, y: M.place === 'bas' ? 78 : M.place === 'milieu' ? 42 : 6, l: 40, h: 14}}; }
  else if(cle === 'pieges'){ texte(X.pieges.annonce || ANNONCE_P, 'texte', {x: 6, y: 10, l: 88, h: 50}, 18); touche(V.note || 'C’est noté', 'ok', 'fermer', {x: 26, y: 68, l: 48, h: 20});   // V101 : l'annonce des pièges (son texte d'avant)
    B = {tel: {x: 7, y: 30, l: 86, h: 28}, pc: {x: 30, y: 28, l: 40, h: 30}}; }
  else if(cle === 'piege' || cle === 'astuce'){ const kp = Object.keys(PIEGES).find(q => X.pieges[q] && X.pieges[q].on) || Object.keys(PIEGES).find(q => PIEGES[q].pour.includes(sorteP(X))) || 'effacer';
    texte(cle === 'piege' ? X.pieges[kp].message : X.astuces[X.modele === 'plan' ? 'pion' : X.modele === 'ordre' ? 'glisse' : 'mur'], 'texte', {x: 5, y: 12, l: 90, h: 76}, 17);   // V101 : un exemple : le jeu y met son message
    B = cle === 'piege' ? {tel: {x: 6, y: 7, l: 88, h: 15}, pc: {x: 30, y: 6, l: 40, h: 14}} : {tel: {x: 8, y: 78, l: 84, h: 12}, pc: {x: 32, y: 80, l: 36, h: 11}}; }
  else if(cle === 'pasrep'){ titre('Une réponse est trouvée', 'titre', {x: 6, y: 8, l: 88, h: 18}, 24); texte('Un autre joueur vient de trouver une réponse. Il en manque encore : cherchez la vôtre !', 'texte', {x: 6, y: 30, l: 88, h: 38}); touche('D’accord', 'ok', 'fermer', {x: 25, y: 76, l: 50, h: 14}); }   // V98 : « Gestion des réponses multiples » : sur les téléphones qui n'ont pas répondu
  else if(cle === 'attente'){ titre(R.attenteTitre || ATTENTE.attenteTitre, 'titre', {x: 6, y: 8, l: 88, h: 18}, 24); texte(R.attente || (X.modele === 'simple' ? 'Réponse enregistrée, en attente des autres réponses.' : ATTENTE.attente), 'texte', {x: 6, y: 30, l: 88, h: 38}); touche(R.attenteBouton || ATTENTE.attenteBouton, 'ok', 'fermer', {x: 25, y: 76, l: 50, h: 14}); }
  // « La fenêtre » de la V95-V96 : son fond, sa taille, ce qu'on y avait posé (une seule disposition : la même sur les deux versions)
  const Fs = [cle === 'indice' || cle === 'demande' || cle === 'autres' || cle === 'demandeSol' ? X.fenetres.indice : X.fenetres[cle], cle === 'indice' && X.indicesF[k] ? X.indicesF[k].fen : null].filter(Boolean);
  Fs.forEach(F => {
    if(F.fond.image){ W.fonds[0].image = F.fond.image; if(F.fond.cx !== 50 || F.fond.cy !== 50) W.fonds[0].cadre = {tel: {x: F.fond.cx, y: F.fond.cy}, pc: {x: F.fond.cx, y: F.fond.cy}}; }
    else if(F.fond.couleur) W.fonds[0].couleur = F.fond.couleur;
    if(F.l){ B.tel.l = Math.max(B.tel.l, F.l); B.tel.x = Math.max(0, (100 - B.tel.l)/2); }
    if(F.h){ B.tel.h = F.h; B.tel.y = Math.max(0, Math.min(B.tel.y, 100 - F.h)); }
    F.els.forEach(e => { const w = {x: e.x, y: e.y, l: e.l, h: e.h};
      if(e.type === 'image') poser({type: 'image', image: e.image}, w);
      else if(e.type === 'touche') poser({type: 'touche', texte: e.texte, police: e.police, couleur: e.fond, encre: e.couleur, fonction: {type: 'fenetre', action: e.fonction === 'fermer' ? 'fermer' : 'rien'}}, w, e.taille);
      else poser({type: 'texte', style: e.type === 'titre' ? 'titre' : 'normal', texte: e.texte, police: e.police, couleur: e.couleur, gras: e.gras, italique: e.italique}, Object.assign(w, {align: e.align}), e.taille); });
  });
  W.boite = {tel: normBoite(B.tel, 'tel'), pc: normBoite(B.pc, 'pc')};
  return cle === 'solution' ? solTouches(normW(W)) : normW(W);
}
/* V95 (Luc, 11/12 : « quand la vidéo a été vue par le premier joueur, sur l'image de la vidéo, je veux « Réécouter » et « Envoyer vers » […] « Téléphone 1 : » et les prénoms […]
   une fenêtre pop-up qui dit « Une vidéo vous est envoyée » (cette phrase doit être modifiable) […] « Lire » […] « Relire » […] la croix en haut à droite ») : ses mots, sa fenêtre */
const ENVOI0 = {ecran: 'Lire sur l’écran commun', reecouter: 'Réécouter', envoyer: 'Envoyer vers', telephone: 'Téléphone', envoyee: 'Vidéo envoyée.', recue: 'Une vidéo vous est envoyée', lire: 'Lire', relire: 'Relire'};
/* V97 (Luc : « les touches « Réécouter » et « Envoyer vers » […] je veux un onglet Touche dans la zone de la vidéo, avec la même présentation que les touches de la page ») :
   leur allure (o.t.reecouter, o.t.envoyer) : celle d'une touche de la page (son cadre, sa couleur, son bord, ses lettres, sa taille, sa largeur, sa hauteur, sa place sur la vidéo) */
const T_ENV0 = {style: 'flou', bord: '#ffffff', taille: 14};   // comme avant : sombre, translucide, un bord blanc
const POL_T = {elegante: '"Cormorant Garamond",Georgia,serif', simple: 'Inter,system-ui,sans-serif', gravee: 'Cinzel,Georgia,serif', manuscrite: '"Dancing Script",cursive', machine: '"Special Elite","Courier New",monospace', gothique: 'UnifrakturMaguntia,Georgia,serif'};
const normToucheE = t => { const x = t && typeof t === 'object' ? t : {}, o = {};
  ['style', 'couleur', 'bord', 'encre', 'police'].forEach(k => { if(typeof x[k] === 'string' && x[k]) o[k] = x[k]; });
  ['gras', 'italique', 'barre'].forEach(k => { if(typeof x[k] === 'boolean') o[k] = x[k]; });
  ['taille', 'l', 'h', 'x', 'y'].forEach(k => { if(x[k] !== undefined && x[k] !== null && x[k] !== '' && isFinite(+x[k])) o[k] = +x[k]; });
  return o; };
function allureT(T0){   // les classes et le style d'une touche de l'envoi, comme une touche de la page (moteur : styler)
  const T = Object.assign({}, T_ENV0, T0 || {}), fo = ['contour', 'flou', 'sans'].includes(T.style) ? T.style : 'plein', cls = ['el', 'touche', 'env-t'];
  if(fo === 'contour') cls.push('contour'); if(fo === 'flou') cls.push('t-flou'); if(fo === 'sans') cls.push('t-sans');
  const tc = HEX(T.couleur), enc = HEX(T.encre), bd = HEX(T.bord), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(','), st = [];
  const bg = fo === 'plein' ? tc : fo === 'contour' && enc && !clairC(enc) ? 'rgba(255,250,240,.85)' : fo === 'flou' && tc ? 'rgba(' + rgb(tc) + ',' + (clairC(tc) ? '.72' : '.45') + ')' : '';
  if(bg) st.push('background:' + bg);
  const bc = fo === 'contour' ? bd || tc : fo !== 'sans' ? bd : ''; if(bc) st.push('border-color:' + bc);
  if(bd && (fo === 'plein' || fo === 'flou')) cls.push('t-bord');
  const co = enc || (tc && (fo === 'plein' || fo === 'flou') ? (clairC(tc) ? '#10140f' : '#fbf7ef') : ''); if(co) st.push('color:' + co);
  if(POL_T[T.police]) st.push('font-family:' + POL_T[T.police]);
  if(T.gras === true) st.push('font-weight:700'); else if(T.gras === false) st.push('font-weight:400');
  if(T.italique) st.push('font-style:italic'); if(T.barre) st.push('text-decoration:line-through');
  st.push('font-size:calc(var(--k,1)*' + (+T.taille || 14) + 'px)');
  if(T.l) st.push('width:' + T.l + '%'); if(T.h) st.push('height:' + T.h + '%');
  if(Number.isFinite(T.x) && Number.isFinite(T.y)) st.push('position:absolute;left:' + T.x + '%;top:' + T.y + '%'); else st.push('position:relative');
  return {cls: cls.join(' '), style: st.join(';')};
}
const attrT = T => { const a = allureT(T); return ` class="${a.cls}" style="${a.style.replace(/"/g, '&quot;')}"`; };
const normEnvoi = v => { const x = v && typeof v === 'object' ? v : {}, o = {}; Object.keys(ENVOI0).forEach(k => { o[k] = typeof x[k] === 'string' ? x[k] : ENVOI0[k]; }); o.fen = normFenetre(x.fen);
  if(o.ecran === 'Lancer sur l’écran commun') o.ecran = ENVOI0.ecran;   // V104 D : l'ancien mot de départ
  const t = x.t && typeof x.t === 'object' ? x.t : {}; o.t = {reecouter: normToucheE(t.reecouter), envoyer: normToucheE(t.envoyer), ecran: normToucheE(t.ecran)};   // V104 D : « Lire sur l'écran commun », une touche à part   // V97 : l'allure de ses deux touches
  if(x.fenP && typeof x.fenP === 'object'){ o.fenP = normW(x.fenP); const r = roleT(o.fenP, 'recue'), l = roleT(o.fenP, 'lire'); if(r !== null) o.recue = r; if(l !== null) o.lire = l; }   // V97 : la fenêtre reçue, faite comme une page
  return o; };
/* V97 : la fenêtre de la vidéo reçue, une petite page : sa phrase (role recue), la vidéo (role media : celle qu'on envoie), la touche « Lire » (role lire) ; d'après « La fenêtre » de la V95 */
function fenPEnvoi(env0, media){
  const env = normEnvoi(env0), F = env.fen, id = 'fw-env-' + Math.random().toString(36).slice(2, 7), W = {id, type: 'fenetre', nom: '', cle: 'envoi', fonds: [{id: id + '-f', nom: '', couleur: F.fond.couleur || '#13221e', image: F.fond.image || ''}], elements: [], mises: {tel: {}, pc: {}}, boite: {}, sons: []};
  let n = 0; const poser = (e, w, ta) => { e.id = id + '-e' + (++n); W.elements.push(e); ['tel', 'pc'].forEach(f => { W.mises[f][e.id] = Object.assign({z: 0}, w, ta ? {taille: Math.round(ta*(f === 'pc' ? 1.15 : 1))} : {}, e.type === 'texte' ? {align: 'center'} : {}); }); };
  poser({type: 'texte', style: 'titre', texte: env.recue, role: 'recue'}, {x: 6, y: 6, l: 88, h: 16}, 24);
  poser({type: 'image', image: media || '', role: 'media'}, {x: 8, y: 25, l: 84, h: 50});
  poser({type: 'touche', texte: env.lire, role: 'lire', fonction: {type: 'fenetre', action: 'lire'}}, {x: 28, y: 80, l: 44, h: 13}, 16);
  const B = {tel: {x: 6, y: 18, l: 88, h: 60}, pc: {x: 28, y: 14, l: 44, h: 70}}; if(F.l){ B.tel.l = Math.max(B.tel.l, F.l); B.tel.x = Math.max(0, (100 - B.tel.l)/2); } if(F.h){ B.tel.h = F.h; B.tel.y = Math.max(0, Math.min(B.tel.y, 100 - F.h)); }
  W.boite = {tel: normBoite(B.tel, 'tel'), pc: normBoite(B.pc, 'pc')};
  return normW(W);
}
const normAutres = L => (Array.isArray(L) ? L : []).filter(v => v && typeof v === 'object' && typeof v.texte === 'string').map(v => ({texte: v.texte, fond: HEX(v.fond)}));
/* V67 (Luc, 08/12 : « pour les énigmes, là où il y a le texte, surprise, il faut pouvoir aussi mettre à la place des bandes sonores ou des vidéos […] chapitre 3, le texte,
   chapitre 4, bande sonore, chapitre 5, vidéo […] le texte de la bande sonore qu'on écrit, Et il y aura la voix et il y aura aussi le carré enregistrement avec le haut-parleur ») :
   deux blocs après le texte. La bande sonore (X.son) : son texte, lu par une voix de l'appareil, ou un enregistrement de la galerie à la place ; le joueur l'écoute avec sa touche.
   La vidéo (X.video) : une vidéo de la galerie, que le joueur regarde en grand, avec le son ; son texte (ce qui y est dit) et son storyboard. Cachés tant qu'ils sont vides (neuf). */
const NEUFS = ['son', 'video', 'coupe', 'code', 'pieges', 'reponse2', 'reponse3', 'reponse4'];   // V123.38 : la case à part d'une énigme rajoutée
   // V120 : la feuille découpée aussi : on ne la met qu'aux énigmes qui en ont besoin
   // V73 : « Les pièges » aussi : cachés tant qu'aucun n'est choisi
/* V73 (Luc, 09/12 : « pour le pendu, on va rajouter […] le chapitre les pièges. Et par exemple, comme piège numéro 1, c'est que toutes les 3 secondes, il y a une série de lettres qu'ils
   avaient données qui va redisparaître et qui sera obligé de refaire. Ou piège numéro 2, à la fin, quand il est presque à la fin, pour un mot qui n'a pas de S, eh ben, on rajoute un petit
   tiret pour mettre le mot au pluriel. Cela ne marche pas s'il y a un S dans le mot. […] Et si tu as d'autres idées de pièges, autant le préciser. Il faut d'ailleurs peut-être penser à faire
   des pièges dans les autres énigmes. Donc, il faudrait peut-être créer la case les pièges. À chaque fois avant la case la réponse. Ou s'il n'y a pas de case la réponse, le mettre avant la
   case les indices ») : chaque énigme a « Les pièges » ; chaque piège : allumé ou non, ses réglages, son message. Ils jouent tant que la case se voit (son œil ouvert).
   Ils comptent dès que le joueur touche l'énigme ; jamais dans l'atelier quand on la modifie. pour : là où le piège marche (le pendu : 'lettres', le pavé : 'chiffres', les cartes, l'ordre). */
const PIEGES = {
  effacer: {nom: 'Des lettres trouvées s’effacent', noms: {chiffres: 'Les chiffres tapés s’effacent'}, seul: {nombre: ['lettres']}, pour: ['lettres', 'chiffres'], p: {secondes: [20, 2, 120], nombre: [2, 1, 5], fois: [3, 1, 30]},
    message: 'Piège ! Une partie de ce que tu avais trouvé s’est effacée : refais-la.',
    aide: 'Toutes les quelques secondes, des lettres déjà trouvées disparaissent du mot (sur le pavé : les chiffres tapés s’effacent). Le joueur doit les refaire.'},
  pluriel: {nom: 'Le mot passe au pluriel', pour: ['lettres'], p: {reste: [1, 1, 3]}, message: 'Piège ! Le mot passe au pluriel : il lui manque une lettre.',
    aide: 'Presque à la fin, une case de plus s’ajoute au bout du mot : le S du pluriel. Il faut le trouver aussi.'},
  melange: {nom: 'Les touches changent de place', pour: ['lettres', 'chiffres'], p: {}, message: 'Piège ! Les touches ont changé de place.',
    aide: 'À chaque erreur, les lettres (ou les chiffres du pavé) se mélangent : il faut les chercher de nouveau.'},
  chrono: {nom: 'Le temps presse', pour: ['lettres'], p: {secondes: [15, 5, 120]}, message: 'Trop lent ! Le dessin avance.',
    aide: 'Si le joueur ne trouve pas de bonne lettre à temps, le dessin avance tout seul, comme une erreur. Un sablier montre le temps qui reste. Pas pour les moins de 8 ans (l’âge vient de la page des joueurs).'},
  revenir: {nom: 'Les cartes écartées reviennent', pour: ['cartes'], p: {secondes: [20, 3, 300], fois: [3, 1, 30]}, message: 'Piège ! Une carte écartée est revenue.',
    aide: 'De temps en temps, une carte que le joueur avait écartée revient : il doit se souvenir pourquoi il l’avait écartée.'},
  bouger: {nom: 'Des cases changent de place', noms: {cartes: 'Des cartes changent de place'}, pour: ['cartes', 'ordre'], p: {secondes: [20, 3, 300], fois: [3, 1, 30]}, message: 'Piège ! Deux cases ont changé de place.',
    aide: 'De temps en temps, deux cartes (ou deux cases à remettre dans l’ordre) échangent leur place.'}};
/* V106 (proposition V106, 4.2) : sept pièges agréables de plus ; chacun a toujours une issue et un nombre de fois limité */
const TOUS_P = ['texte', 'chiffres', 'lettres', 'molettes', 'paires', 'zones', 'cartes', 'ordre', 'grille', 'plan'];
Object.assign(PIEGES, {
  brouillard: {nom: 'Le brouillard', pour: TOUS_P, photo: true, p: {secondes: [25, 5, 120], fois: [3, 1, 10]}, message: 'Piège ! La photo s’embue : frotte-la du doigt pour l’essuyer.',
    aide: 'De temps en temps, la photo de l’énigme s’embue peu à peu. Le joueur l’essuie en la frottant du doigt (ou à la souris). 3 fois au plus.'},
  lampe: {nom: 'La lampe torche', pour: TOUS_P, photo: true, p: {secondes: [60, 15, 300]}, message: 'Piège ! Plus de lumière : promène la lampe du doigt sur la photo.',
    aide: 'La photo est dans le noir : on ne voit que le rond de lumière sous le doigt. Une touche « Allumer » arrive au bout du temps réglé.'},
  temoin: {nom: 'Le témoin pressé', pour: ['ordre'], p: {fois: [2, 1, 5]}, message: 'Ce témoin est pressé : il ne parle que {n} fois.',
    aide: 'Pour des témoignages audio : chaque témoin ne veut parler que quelques fois. Un indice redonne une écoute à chacun.'},
  vue: {nom: 'Vue unique', pour: TOUS_P, video: true, p: {}, message: 'Attention : la vidéo ne passe qu’une fois !',
    aide: 'Chaque vidéo de l’énigme ne se regarde qu’une fois. Un indice la rejoue une fois.'},
  relais: {nom: 'Le relais', pour: TOUS_P, p: {secondes: [45, 15, 300], fois: [2, 1, 5]}, message: 'Piège ! Le texte de l’énigme est parti chez {prenom} !',
    aide: 'À plusieurs téléphones : au bout du temps réglé, le texte de l’énigme ne se lit plus que sur un autre téléphone ; il revient au tour suivant. Sur un seul téléphone : rien.'},
  collee: {nom: 'La touche collée', pour: ['lettres', 'chiffres', 'molettes'], p: {fois: [3, 1, 10]}, message: 'Piège ! Une touche est collée : elle se décolle dans 8 secondes.',
    aide: 'Après une erreur, une touche au hasard (jamais une lettre ou un chiffre de la réponse) se colle 8 secondes.'},
  chat: {nom: 'Le chat qui passe', pour: ['cartes', 'ordre', 'grille', 'zones', 'paires'], p: {secondes: [40, 10, 300], fois: [2, 1, 10]}, message: 'Un chat passe… et s’assoit dessus ! Touche-le pour le chasser.',
    aide: 'Un chat traverse l’écran et s’assoit 4 secondes sur une carte ou une case. On peut le chasser d’un toucher ; il part toujours tout seul.'}});
/* V106 (4.1) : les règles de tous les pièges : un seul à la fois (10 s au moins entre deux), jamais pendant qu'une fenêtre est ouverte, et après 3 pièges subis sans progrès, ils se calment */
const ECART_P = 10, CALME_P = 3;
const PIEGES_P = {secondes: 'Toutes les combien de secondes', nombre: 'Combien de lettres à chaque fois', fois: 'Combien de fois en tout', reste: 'Quand il reste combien de lettres à trouver'};
const ANNONCE_P = 'Attention, ce jeu contient des pièges';   // V104 (Luc) : l'annonce, une seule fois dans la partie (texte modifiable)
const ANNONCE_P0 = 'Attention : cette énigme cache des pièges !';   // le texte d'avant (pas écrit par Luc) : il devient le nouveau
/* V104 (Luc : « l'annonce des pièges ne doit plus revenir à chaque clic ») : ce qui a déjà été dit pendant cette partie (cette page du moteur) : l'annonce (une fois),
   le message de chaque piège (une fois par énigme ; ensuite le piège joue sans fenêtre : la case qui clignote et la vibration suffisent). Remis à zéro à chaque « Essayer ». */
const PG_DITS = new Set();
const oublierPieges = () => PG_DITS.clear();
const ASTUCES0 = {vue: 'Déjà vue', presse: 'Ce témoin ne veut plus parler. Un indice lui redonnera une écoute.', paire: 'Touche d’abord à gauche, puis ce qui va avec à droite.', relier: 'Relie d’abord tout ({n} sur {t}).', allumer: '💡 Allumer', mur: 'Par là, on ne passe pas.', pion: 'Touche d’abord un pion, ou fais-le glisser', glisse: 'Tiens-la appuyée, puis glisse-la à sa place', enregistre: '✓ Réponse enregistrée', rejouer: 'Rejouer',
  choisi: '{nom} est choisi(e) : touche une pièce pour l’y mettre, ou le bac pour le retirer.', personne: 'À {heure}, personne n’est encore placé. Glisse les pions sur le plan (au doigt : reste appuyé sur un pion, puis glisse-le), ou touche un pion puis une pièce.',
  impossible: '{nom} : {trajet}, c’est impossible : une porte au plus en un quart d’heure.', croise: 'À {heure}, {noms} se croisent {lieu}.'};   // V102 : les phrases d'état du plan   // V102 : « ✓ Réponse enregistrée » et « Rejouer » s'écrivent aussi dans l'atelier   // V101 : les petits messages du jeu (avant : écrits dans le moteur)
const nomP = (d, so) => (d.noms && d.noms[so]) || d.nom;   // V73 : le nom d'un piège, selon l'énigme
const sorteP = X => X.modele === 'simple' ? (X.reponse && X.reponse.clavier) || 'texte' : X.modele;   // là où un piège peut jouer
function normPieges(v){ const x = v && typeof v === 'object' ? v : {}, o = {annonce: x.annonce === ANNONCE_P0 ? ANNONCE_P : txt(x.annonce, ANNONCE_P), informer: x.informer !== false};   // V104 : « Le joueur est-il informé des pièges ? » (Non : aucune annonce)
  Object.entries(PIEGES).forEach(([k, d]) => { const z = x[k] && typeof x[k] === 'object' ? x[k] : {}; o[k] = {on: !!z.on, message: txt(z.message, d.message)};
    Object.entries(d.p).forEach(([q, [v0, mi, ma]]) => { const n = Math.round(+z[q]); o[k][q] = Number.isFinite(n) && z[q] !== '' && z[q] != null ? Math.max(mi, Math.min(ma, n)) : v0; }); });
  return o; }
const normBS = v => { const x = v && typeof v === 'object' ? v : {}; return {texte: txt(x.texte), voix: VOIX_ID.has(x.voix) ? x.voix : '', enreg: txt(x.enreg), bouton: txt(x.bouton).trim() ? x.bouton : 'Écouter'}; };
/* V120 (Luc, 17/12 : « la phrase d'énigme coupée en 4 verticalement […] mettre les 4 téléphones les uns à côté des autres pour avoir le texte complet […] soit un texte,
   soit une photo […] la touche grand écran […] avec les 2 doigts d'agrandir ou de rétrécir […] quand il y a 3 téléphones, ça se divise en 3 […] il faut que ça soit automatisé ») :
   X.coupe : un texte (ou une photo) posé sur une feuille, coupée en autant de bandes verticales qu'il y a de téléphones dans la partie ; chaque téléphone a SA bande (le téléphone 1
   la 1re…), personne n'a à répartir. La feuille est mise en page une fois pour N téléphones (LARG_FC px par bande) : les lignes se coupent au même endroit sur tous les téléphones,
   quelle que soit leur taille. Seul sur un téléphone : la feuille entière. Pas dans chaque énigme (Luc : « une énigme où c'est un texte qui est divisé en 3, une énigme où c'est
   une photo […] par jeu 2 fois le même concept ») : cachée tant qu'elle est vide (NEUFS). */
const LARG_FC = 300;
const normCoupe = v => { const x = v && typeof v === 'object' ? v : {}, t = Math.round(+x.taille);
  return {sorte: x.sorte === 'photo' ? 'photo' : 'texte', texte: txt(x.texte), photo: txt(x.photo), idee: txt(x.idee), police: txt(x.police), fond: HEX(x.fond) || '#efe3c8', encre: HEX(x.encre) || '#2b2116',
    taille: Number.isFinite(t) && t >= 14 && t <= 48 ? t : 24, aide: txt(x.aide, 'Mettez vos téléphones côte à côte, dans l’ordre des numéros, pour lire la feuille entière.'),
    bouton: txt(x.bouton).trim() ? x.bouton : '⤢ Plein écran', morceau: txt(x.morceau, 'Morceau {k} sur {n}')}; };
/* V121 (Luc, 17/12 : « Dans une vidéo, si on appuie sur pause, on peut voir un genre de code marqué sur un mur […] divisé comme un téléphone avec 9 touches et le A serait un seul
   point vers le 1 […] sur un autre document, il y a une phrase marquée avec ce codage […] on doit retrouver la phrase qui va nous permettre de résoudre la seconde énigme ») :
   le code du CLAVIER : 9 touches comme un téléphone (ABC, DEF… YZ) ; une lettre s'écrit par la forme de sa touche dans la grille (les traits qui la bordent) et autant de points
   que sa place sur la touche (A : la touche 1, un point ; B : deux points…). La clé (cle) se pose sur une vidéo (de l'énigme, ou de la page) : on ne la voit que la vidéo mise
   en pause, entre « de » et « a » secondes (0 et 0 : à tout moment), à sa place (x, y, l en % de la vidéo). Le message codé (X.code) : une phrase écrite avec ce code. */
const CLAVIER_C = ['ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQR', 'STU', 'VWX', 'YZ'];
const majSansAcc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Œ/gi, 'OE').replace(/Æ/gi, 'AE').toUpperCase();
const lettreC = ch => { const k = CLAVIER_C.findIndex(g => g.includes(ch)); return k < 0 ? null : {k, n: CLAVIER_C[k].indexOf(ch) + 1}; };
function glypheC(k, n, cls){ const r = Math.floor(k/3), c = k % 3, L = [];
  if(c > 0) L.push('M4 4L4 26'); if(c < 2) L.push('M26 4L26 26'); if(r > 0) L.push('M4 4L26 4'); if(r < 2) L.push('M4 26L26 26');
  const P = n === 1 ? [15] : n === 2 ? [11, 19] : [8.5, 15, 21.5];
  return `<svg class="${cls || 'cg'}" viewBox="0 0 30 30" aria-hidden="true"><path d="${L.join('')}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>${P.map(x => `<circle cx="${x}" cy="15" r="2.5" fill="currentColor"/>`).join('')}</svg>`; }
function texteCode(t){ return majSansAcc(t).split(/\s+/).filter(Boolean).map(w => `<span class="cw">${[...w].map(ch => { const z = lettreC(ch); return z ? glypheC(z.k, z.n) : `<span class="cx">${esc(ch)}</span>`; }).join('')}</span>`).join(' '); }
/* la clé : la grille de 9 cases (comme un dièse) ; dans chaque case, son numéro, et chaque lettre avec ses points dessous */
function cleSVG(){ let s = '<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M100 8L100 292M200 8L200 292M8 100L292 100M8 200L292 200"/></g>';
  CLAVIER_C.forEach((g, k) => { const x0 = (k % 3)*100, y0 = Math.floor(k/3)*100, w = 100/(g.length + 1);
    s += `<text x="${x0 + 10}" y="${y0 + 24}" font-size="17" fill="currentColor" opacity=".7" font-family="Special Elite, Courier New, monospace">${k + 1}</text>`;
    [...g].forEach((ch, i) => { const cx = x0 + w*(i + 1); s += `<text x="${cx}" y="${y0 + 62}" font-size="30" text-anchor="middle" fill="currentColor" font-family="Special Elite, Courier New, monospace">${ch}</text>`;
      for(let d = 0; d <= i; d++) s += `<circle cx="${cx - i*5 + d*10}" cy="${y0 + 80}" r="3.4" fill="currentColor"/>`; }); });
  return s + '</svg>'; }
/* V122 (Luc, 17/12 : « la première énigme donne un mot qui permet de résoudre une partie de la seconde énigme. Comme si on ouvrait une clé […] à partir d'un cadenas, la clé sortir
   du cadenas et aller en dessous et ouvrir une malle ») : « Comment on vérifie » = « Le cadenas » (reponse.ensemble 'cadenas') : la 2e énigme (et les suivantes) reste dans une malle
   fermée tant que la 1re n'est pas trouvée ; trouvée, son mot est gravé sur le cadenas, la clé en sort, descend, tourne dans la serrure de la malle, le couvercle s'ouvre, l'énigme en sort */
const MALLE_SVG = (cad) => `<svg viewBox="0 0 200 130" aria-hidden="true"><ellipse cx="100" cy="124" rx="86" ry="6" fill="rgba(0,0,0,.35)"/>`
  + `<path d="M24 50 Q24 18 100 18 Q176 18 176 50 Z" fill="#7a4a22" stroke="#3b220e" stroke-width="3"/><path d="M40 46 Q42 26 100 26 Q158 26 160 46" fill="none" stroke="#a36a35" stroke-width="3"/>`
  + `<rect x="20" y="48" width="160" height="72" rx="6" fill="#8b5529" stroke="#3b220e" stroke-width="3"/><rect x="20" y="48" width="160" height="10" fill="#c79a3d" stroke="#3b220e" stroke-width="2"/>`
  + `<rect x="40" y="48" width="10" height="72" fill="#c79a3d" opacity=".9"/><rect x="150" y="48" width="10" height="72" fill="#c79a3d" opacity=".9"/>`
  + `<rect x="86" y="56" width="28" height="30" rx="4" fill="#d9b04a" stroke="#5a3d10" stroke-width="2"/><circle cx="100" cy="67" r="4" fill="#2a1a08"/><rect x="98" y="68" width="4" height="10" fill="#2a1a08"/>`
  + (cad ? `<path d="M90 80 V70 Q90 58 100 58 Q110 58 110 70 V80" fill="none" stroke="#9aa4ad" stroke-width="5" transform="translate(0 22)"/><rect x="84" y="98" width="32" height="24" rx="4" fill="#b8c2cb" stroke="#4d565e" stroke-width="2"/><circle cx="100" cy="108" r="3" fill="#2b3036"/>` : '') + '</svg>';
function ouvrirMalle(hote, o, fini){
  o = o || {}; const fin = () => { if(fini) try{ fini(); }catch(e){} };
  if(MOINS || !hote){ fin(); return null; }
  const z = document.createElement('div'); z.className = 'enq-malle'; z.setAttribute('role', 'status');
  const mot = String(o.mot || '').trim().toUpperCase().slice(0, 14), fs = mot.length > 9 ? 9 : mot.length > 6 ? 11 : 14;
  z.innerHTML = `<div class="ml-box"><svg viewBox="0 0 200 330" aria-hidden="true">`
    + `<g class="ml-cadenas"><path class="ml-anse" d="M76 66 V44 Q76 16 100 16 Q124 16 124 44 V66" fill="none" stroke="#aeb8c1" stroke-width="10" stroke-linecap="round"/>`
    + `<rect x="62" y="60" width="76" height="66" rx="10" fill="#d8b24c" stroke="#6b4c12" stroke-width="3"/><rect x="68" y="66" width="64" height="20" rx="4" fill="#b8902e" opacity=".7"/>`
    + `<text x="100" y="${80 + (14 - fs) / 3}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${fs}" fill="#3a2608" letter-spacing="1">${esc(mot)}</text>`
    + `<circle cx="100" cy="100" r="6" fill="#2a1a08"/><rect x="97.5" y="101" width="5" height="13" fill="#2a1a08"/></g>`
    + `<g transform="translate(0 200)"><ellipse cx="100" cy="124" rx="90" ry="7" fill="rgba(0,0,0,.45)"/>`
    + `<ellipse class="ml-lueur" cx="100" cy="46" rx="70" ry="44" fill="#ffe08a" opacity="0"/>`
    + `<rect x="20" y="48" width="160" height="72" rx="6" fill="#8b5529" stroke="#3b220e" stroke-width="3"/><rect x="40" y="48" width="10" height="72" fill="#c79a3d"/><rect x="150" y="48" width="10" height="72" fill="#c79a3d"/>`
    + `<rect x="86" y="54" width="28" height="30" rx="4" fill="#d9b04a" stroke="#5a3d10" stroke-width="2"/><circle cx="100" cy="62" r="4" fill="#2a1a08"/><rect x="98" y="63" width="4" height="10" fill="#2a1a08"/>`
    + `<g class="ml-couv"><path d="M20 50 Q20 16 100 16 Q180 16 180 50 Z" fill="#7a4a22" stroke="#3b220e" stroke-width="3"/><rect x="20" y="44" width="160" height="8" fill="#c79a3d" stroke="#3b220e" stroke-width="2"/></g></g>`
    + `<g transform="translate(100 92)"><g class="ml-cle"><rect x="0" y="-2.5" width="34" height="5" rx="2" fill="#f1cf5d" stroke="#7a5a10" stroke-width="1"/><rect x="5" y="2" width="4" height="7" fill="#f1cf5d" stroke="#7a5a10" stroke-width="1"/><rect x="12" y="2" width="4" height="5" fill="#f1cf5d" stroke="#7a5a10" stroke-width="1"/>`
    + `<circle cx="42" cy="0" r="10" fill="none" stroke="#f1cf5d" stroke-width="5"/><circle cx="42" cy="0" r="10" fill="none" stroke="#7a5a10" stroke-width="1" opacity=".6"/></g></g>`
    + `</svg><p class="ml-t">${esc(o.texte || '')}</p></div>`;
  (document.body || hote).appendChild(z);
  setTimeout(() => { try{ son('ok'); }catch(e){} vib(30); }, 2900);
  const t1 = setTimeout(fin, 3900), t2 = setTimeout(() => z.remove(), 4700);
  z.addEventListener('click', () => { clearTimeout(t1); clearTimeout(t2); z.remove(); fin(); }, {once: true});   // toucher : on passe
  return z; }
const normCleV = v => { const x = v && typeof v === 'object' ? v : {}, n = (k, a, b, d) => { const z = +x[k]; return x[k] !== '' && x[k] != null && Number.isFinite(z) ? Math.max(a, Math.min(b, z)) : d; };
  return {on: !!x.on, de: n('de', 0, 600, 0), a: n('a', 0, 600, 0), x: n('x', 0, 90, 62), y: n('y', 0, 90, 6), l: n('l', 10, 80, 32)}; };
const POS_CLE = {hg: [4, 6], hd: [62, 6], mi: [34, 22], bg: [4, 40], bd: [62, 40]}, TAILLE_CLE = {petite: 24, moyenne: 32, grande: 44};
/* la clé posée sur une vidéo (n : son cadre, v : la vidéo ou l'aperçu) ; bascule : un toucher la met en pause ou la relance (là où rien d'autre ne le fait) */
function cleVideo(n, v, c, bascule){ if(!n || !v) return; n.querySelectorAll(':scope > .cv-cle').forEach(x => x.remove()); const C = normCleV(c); if(!C.on) return; style();
  const d = document.createElement('div'); d.className = 'cv-cle'; d.style.cssText = `left:${Math.min(C.x, 99 - C.l)}%;top:${C.y}%;width:${C.l}%`; d.innerHTML = cleSVG(); n.appendChild(d);
  let vu = false; const maj = () => { const t = +v.currentTime || 0; if(!v.paused) vu = true; d.classList.toggle('vue', !!v.paused && !v.ended && vu && t > .05 && (!(C.a > C.de) || (t >= C.de && t <= C.a))); };
  ['play', 'pause', 'ended', 'seeked', 'timeupdate'].forEach(e => v.addEventListener(e, maj)); maj();
  if(bascule) n.addEventListener('click', e => { if(e.target.closest && e.target.closest('button')) return; if(v.paused){ const j = v.play(); if(j && j.catch) j.catch(() => {}); } else v.pause(); });
  return d; }
const normCode = v => { const x = v && typeof v === 'object' ? v : {}; return {texte: txt(x.texte), titre: txt(x.titre), taille: Math.max(14, Math.min(40, Math.round(+x.taille) || 22))}; };
const normBV = v => { const x = v && typeof v === 'object' ? v : {}; return {cle: normCleV(x.cle), texte: txt(x.texte), video: txt(x.video), idee: txt(x.idee), fois: Math.max(0, Math.min(5, Math.round(+x.fois) || 0))}; };   // V106 (3.1) : fois : on ne la voit que N fois (0 : sans limite)
/* V68 (Luc, 08-09/12 : « j'aurais besoin de plusieurs photos et j'aurais besoin de plusieurs textes […] quatre textes permettent de résoudre l'énigme […] quand il n'y a qu'un seul
   téléphone, qu'il y ait tous les indices sur le même téléphone […] 4 photos […] Il faudra la même chose donc pour les textes […] chaque ligne pourront être séparées en 4. Excepté le titre ») :
   jusqu'à 4 photos, 4 textes, 4 bandes sonores, 4 vidéos ; la 1re reste X.photo / X.texte / X.son / X.video, les autres sont dans X.plus (3 au plus chacune) ; un seul téléphone : tout se voit */
const MAXI_CODE = 12;   // V106 : un code de 9 chiffres ou plus était impossible à taper (8 cases au plus)
const MAXI_V = 4, VARS = ['photo', 'texte', 'son', 'video'];
const normPlus = v => { const x = v && typeof v === 'object' ? v : {}, L = (a, f) => (Array.isArray(a) ? a : []).filter(z => z && typeof z === 'object').slice(0, MAXI_V - 1).map(f);
  return {photo: L(x.photo, z => ({photo: txt(z.photo), idee: txt(z.idee)})), texte: L(x.texte, z => ({texte: txt(z.texte), voix: VOIX_ID.has(z.voix) ? z.voix : '', enreg: txt(z.enreg)})), son: L(x.son, normBS), video: L(x.video, normBV)}; };
// les versions d'un bloc, la 1re comprise : {v : ses données, k : le début de leur chemin dans l'énigme (pour l'atelier et la mise en page des écritures)}
/* V78-V79 (Luc, 09/12) : répartir entre les téléphones. Luc : « je vais avoir 5 téléphones à l'écran […] Le téléphone principal […] jeu au complet […] je clique
   sur un élément, il est proposé sur tous les téléphones, ou […] téléphone 1, téléphone 2, téléphone 3, téléphone 4 […] un appui long […] je le fais glisser sur le
   téléphone 1 ». La page garde p.repart = {« e-… » (un élément de la page, un bloc de l'énigme) ou « photo.1 », « texte.0 », « ordre.3 »… (une partie d'un bloc) :
   [les téléphones, sur 4]} ; rien (ou les 4) : sur tous. Les règles du jeu (j.repart) : avec 3 téléphones, où va ce qui est sur les téléphones 1 à 4 ; avec 2 aussi ;
   un seul téléphone a tout. moteur/projet.js les donne à chaque page (p.repartRegles) et à son énigme (X.repartir = {ou, regles}). */
const REGLES0 = {3: [1, 2, 3, 1], 2: [1, 2, 1, 2]};
const normReglesR = v => { const x = v && typeof v === 'object' ? v : {}, o = {};
  [3, 2].forEach(N => { const a = Array.isArray(x[N]) ? x[N] : REGLES0[N]; o[N] = [0, 1, 2, 3].map(k => { const n = Math.round(+a[k]); return n >= 1 && n <= N ? n : REGLES0[N][k]; }); });
  return o; };
const normListe = v => [...new Set((Array.isArray(v) ? v : [v]).map(n => Math.round(+n)).filter(n => (n >= 1 && n <= 4) || n === 99))].sort((a, b) => a - b);   // V110 : 99, l'écran commun (comme un téléphone)   // V80 : [1, 2, 3, 4] : sur tous ; rien : pas encore placé
const normRepart = v => { const o = {}; if(v && typeof v === 'object') Object.keys(v).forEach(k => { if(k.length > 80) return; const L = normListe(v[k]); if(L.length) o[k] = L; }); return o; };
const normRep = v => { const x = v && typeof v === 'object' ? v : {}, bl = {}; if(x.blocs && typeof x.blocs === 'object') Object.keys(x.blocs).forEach(k => { if(x.blocs[k]) bl[k] = true; });
  return {ou: normRepart(x.ou), regles: normReglesR(x.regles), blocs: bl}; };   // V80 : blocs : les blocs placés entiers
function repA(liste, Rp, regles){   // sur ce téléphone ? Rp : {N : combien de téléphones, moi : lequel} ; null : un seul téléphone, ou l'atelier : tout
  if(!Rp || !Array.isArray(liste) || !liste.length) return true;
  if(Rp.N >= 4) return liste.includes(Rp.moi);
  const G = normReglesR(regles)[Rp.N]; return liste.some(t => G[t - 1] === Rp.moi); }
function telIci(pa, sansRep){   // le téléphone de cette partie : {N, moi}, ou null
  if(pa && pa.ecran) return {N: 4, moi: 99};   // V110 : l'écran commun : ce qui y est placé, seulement
  if(sansRep || !pa || pa.ensemble !== 'chacun') return null;
  const T = [...new Set((Array.isArray(pa.joueurs) ? pa.joueurs : []).filter(j => j && String(j.prenom || '').trim()).map(j => +j.tel || 1))].sort((a, b) => a - b), i = T.indexOf(+pa.moi || 0), N = T.length;
  return N >= 2 && N <= 4 && i >= 0 ? {N, moi: i + 1} : null; }
function versions(X, id){ const P = X.plus || {photo: [], texte: [], son: [], video: []};
  if(id === 'cartes') return X.cartes ? [{v: X.cartes, k: 'cartes.', kr: 'reponse.'}].concat((P.cartes || []).map((z, i) => ({v: z, k: 'plus.cartes.' + i + '.', kr: 'plus.cartes.' + i + '.'}))) : [];   // V70 : les séries de cartes
  if(id === 'photo') return [{v: {photo: X.photo, idee: X.photoIdee}, k: '', kp: 'photo', ki: 'photoIdee'}].concat(P.photo.map((z, i) => ({v: z, k: 'plus.photo.' + i + '.', kp: 'plus.photo.' + i + '.photo', ki: 'plus.photo.' + i + '.idee'})));
  if(id === 'texte') return [{v: {texte: X.texte, voix: X.texteVoix || '', enreg: X.texteEnreg || ''}, k: '', kt: 'texte'}].concat(P.texte.map((z, i) => ({v: z, k: 'plus.texte.' + i + '.', kt: 'plus.texte.' + i + '.texte'})));
  if(id === 'son') return [{v: X.son, k: 'son.'}].concat(P.son.map((z, i) => ({v: z, k: 'plus.son.' + i + '.'})));
  if(id === 'video') return [{v: X.video, k: 'video.'}].concat(P.video.map((z, i) => ({v: z, k: 'plus.video.' + i + '.'})));
  return []; }
/* V86 (Luc, 10/12 : « en bas de La réponse : Ajouter une réponse → Réponse 1, Réponse 2, qui commence par « Quel type de réponse désirez-vous ? » ») :
   d'autres réponses, après celle de l'énigme : X.plus.reponses = [{nom, type: texte | chiffres, question, acceptes, bouton}] (3 au plus) ;
   l'énigme est gagnée quand toutes sont trouvées ; une réponse trouvée pendant que d'autres manquent : la fenêtre « En attente » */
const TYPES_R = {texte: 'Une réponse écrite', chiffres: 'Un code en chiffres'};
/* V98 (Luc : « je veux tous les types de réponse ») : une énigme rajoutée (enigme: true) peut être de toutes les sortes : un mot à deviner, à remettre dans l'ordre,
   un plateau (dalles, ronde), des cartes, le plan ; elle est alors une énigme entière (z.enq), jouée dans sa case de la réponse ; trouvée, elle compte comme une réponse */
const TYPES_SOUS = {lettres: 'Un mot à deviner (lettre par lettre)', ordre: 'À remettre dans l’ordre', dalles: 'Un plateau : les dalles', ronde: 'Un plateau : la ronde du gardien', cartes: 'Des cartes à écarter', plan: 'Le plan et les trajets'};
const TYPES_ENQ = Object.assign({}, TYPES_R, TYPES_SOUS);
function sousNeuve(type, z){   // une énigme rajoutée : ce qu'il faut pour la jouer (le titre, la photo, le texte, les indices : cachés) ; z : la réponse d'avant (V86)
  const t = type === 'dalles' || type === 'ronde' ? 'grille' : type === 'lettres' || TYPES_R[type] ? 'simple' : type, x = modele(t);
  if(TYPES_R[type]){ const a = z || {}; x.reponse = Object.assign({}, x.reponse, {clavier: type === 'chiffres' ? 'chiffres' : 'texte', question: txt(a.question).trim() || 'La réponse', acceptes: Array.isArray(a.acceptes) && a.acceptes.some(s => typeof s === 'string') ? a.acceptes.filter(s => typeof s === 'string') : [''], bouton: txt(a.bouton).trim() || 'Valider'}); }
  if(type === 'lettres'){ x.reponse = Object.assign({}, x.reponse, {clavier: 'lettres', question: 'Le mot à trouver', acceptes: ['horloge']}); }
  if(t === 'grille') x.grille = clone(type === 'dalles' ? GRILLE_DALLES : GRILLE_RONDE);
  x.blocs = (x.blocs || []).map(b => ['titre', 'photo', 'texte', 'son', 'video', 'pieges'].includes(b.id) ? Object.assign({}, b, {cache: true}) : b);   // ses indices, ses pièges (cachés tant qu'ils sont vides) : les siens
  return x;
}
const intC = z => { const o = {}; if(+z.iz > 100) o.iz = Math.min(400, +z.iz); ['ix', 'iy'].forEach(k => { if(z[k] != null && isFinite(+z[k])) o[k] = Math.max(0, Math.min(100, +z[k])); }); return o; };   // V86 : l'intérieur d'une photo de carte
const intS = c => c.iz || c.ix != null || c.iy != null ? ` style="--ix:${c.ix == null ? 50 : c.ix}%;--iy:${c.iy == null ? 50 : c.iy}%;--iz:${(c.iz || 100) / 100}"` : '';
function normaliser(x0){
  const o = normaliser0(x0), x = x0 && typeof x0 === 'object' ? x0 : {}, L = x.plus && Array.isArray(x.plus.reponses) ? x.plus.reponses : [];
  o.plus.reponses = L.filter(z => z && typeof z === 'object').slice(0, MAXI_V - 1).map((z, i) => ({nom: txt(z.nom), type: TYPES_R[z.type] ? z.type : 'texte', question: txt(z.question, 'Réponse ' + (i + 2)),
    acceptes: (Array.isArray(z.acceptes) ? z.acceptes : []).filter(a => typeof a === 'string'), bouton: txt(z.bouton).trim() ? z.bouton : 'Valider', ...(z.enigme ? {enigme: true} : {}),
    ...(z.enigme ? {type: TYPES_ENQ[z.type] ? z.type : 'texte', enq: normaliser(Object.assign({}, z.enq && typeof z.enq === 'object' ? z.enq : sousNeuve(TYPES_ENQ[z.type] ? z.type : 'texte', z), {plus: Object.assign({}, (z.enq || {}).plus, {reponses: []})}))} : {})}));   // V98 : une énigme rajoutée : une énigme entière (celles d'avant aussi)
  if(o.plus.reponses.length && o.reponse){ const rx = x.reponse && typeof x.reponse === 'object' ? x.reponse : {}; Object.keys(ATTENTE).forEach(k => { if(typeof o.reponse[k] !== 'string') o.reponse[k] = typeof rx[k] === 'string' ? rx[k] : ATTENTE[k]; }); if(o.reponse.attente === ATTENTE_V0 || o.reponse.attente === 'Bravo ! Encore {n} à trouver.') o.reponse.attente = ATTENTE.attente;   /* V118 : ce qui est écrit dans l'atelier est gardé (une réponse simple le perdait) */
    const r = x.reponse && typeof x.reponse === 'object' ? x.reponse : {}; o.reponse.ensemble = r.ensemble === 'chacune' ? 'chacune' : r.ensemble === 'cadenas' ? 'cadenas' : 'toutes';   // V122 : le cadenas   // V106 ; V118.4 (Luc : « il les fallait en même temps ») : par défaut, toutes vérifiées ensemble
    Object.keys(MULTI0).forEach(k => { o.reponse[k] = typeof r[k] === 'string' ? r[k] : MULTI0[k]; }); }
  if(x.fenP && typeof x.fenP === 'object'){ o.fenP = normFenP(x.fenP, txt(objet(x.vote).versSol)); deriverFenP(o); }   // V97 : les fenêtres, des petites pages
  if(x.pochette && typeof x.pochette === 'object'){ const c = x.pochette; o.pochette = {on: c.on !== false, texte: txt(c.texte), image: txt(c.image), valeur: txt(c.valeur), prend: txt(c.prend)}; }   // V109 (point 20) : ce qu'elle apporte à la pochette
  if(x.finale && typeof x.finale === 'object') o.finale = {auto: x.finale.auto !== false};   // V109 (point 20) : l'énigme finale (sa réponse se calcule avec la pochette)
  return o;
}
function normaliser0(x0){   // répare une énigme (venue d'un ancien atelier, ou abîmée) : jamais d'erreur dans le jeu
  const x = x0 && typeof x0 === 'object' ? x0 : {}, t = MODELES.includes(x.modele) ? x.modele : 'simple', d = modele(t), o = {modele: t, source: txt(x.source)};
  o.titre = txt(x.titre, d.titre); o.etiquettes = Array.isArray(x.etiquettes) ? x.etiquettes.filter(s => typeof s === 'string') : d.etiquettes;
  o.photo = txt(x.photo); o.texte = txt(x.texte, d.texte);
  o.texteVoix = VOIX_ID.has(x.texteVoix) ? x.texteVoix : ''; o.texteEnreg = txt(x.texteEnreg);   // V77 : le texte a sa voix, comme un texte de la page (le petit micro à côté)
  o.photoIdee = txt(x.photoIdee);   // V43 (Luc : « si on n'a pas encore généré la photo […] on pourrait écrire ce qu'on voudrait faire de la photo ») : ce qu'elle doit montrer
  o.indices = Array.isArray(x.indices) ? x.indices.filter(s => typeof s === 'string') : d.indices;
  o.son = normBS(x.son); o.video = normBV(x.video); o.coupe = normCoupe(x.coupe); o.code = normCode(x.code);   // V67 ; V120 : la feuille découpée
  o.plus = normPlus(x.plus);   // V68 : les autres photos, textes, bandes sonores, vidéos
  o.repartir = normRep(x.repartir);   // V78 : répartir entre les téléphones
  o.appel = normAppel(x.appel);   // V106 : le coup de téléphone
  if(x.partage === 'chacun') o.partage = 'chacun';   // V107 : à plusieurs téléphones, chacun sa copie (sinon : une seule partie, partagée)
  o.indiceBouton = txt(x.indiceBouton).trim() ? x.indiceBouton : 'Un indice ?';   // V39 (Luc : « Voulez-vous un petit coup de pouce ? ») : le texte de la touche
  const vus = new Set();
  o.blocs = (Array.isArray(x.blocs) ? x.blocs : []).filter(b => b && BLOCS[t].includes(b.id) && !vus.has(b.id) && vus.add(b.id))
    .map(b => Object.assign({id: b.id, cache: !!b.cache, pc: ['large', 'gauche', 'droite'].includes(b.pc) ? b.pc : PC0[b.id], pour: POUR.includes(b.pour) ? b.pour : pour0(t, b.id)}, b.neuf && b.cache ? {neuf: true} : {}));   // V46 : à qui va la partie ; V67 : neuf (jamais montré)
  const neufO = id => t === 'ordre' && id === 'reponse' && !!(x.ordre && x.ordre.sorte === 'puzzle');   // V99 (Luc) : « La réponse » partout, sauf le puzzle   // V69 : une page d'avant (ou un puzzle) : « La réponse » cachée
  BLOCS[t].forEach((id, k) => { if(vus.has(id)) return; vus.add(id);   // un bloc qui manque : après celui qui le précède d'habitude (V39 : les pions et les messages, juste après le plan)
    const av = BLOCS[t].slice(0, k).reverse().find(a => o.blocs.some(b => b.id === a)), i = av ? o.blocs.findIndex(b => b.id === av) + 1 : 0;
    o.blocs.splice(i, 0, NEUFS.includes(id) || neufO(id) ? {id, cache: true, pc: PC0[id], pour: 'tous', neuf: true} : {id, cache: false, pc: PC0[id], pour: pour0(t, id)}); });   // V67 : la bande sonore, la vidéo : cachées, juste après le texte
  if(x.indNote) o.indNote = true;   // V124.232 : après « C'est noté », un personnage le dit (X.fenP.note)
  if(x.toucheI) o.toucheI = true;   // V101 : la touche « Un indice ? » est devenue une touche de la page (l'atelier)
  if(x.troncV99) o.troncV99 = true; if(Array.isArray(x.tronc)) o.tronc = x.tronc.filter(s => typeof s === 'string');   // V99 : son tronc commun est devenu des éléments de la page (l'atelier)
  if(t === 'ordre'){ if(!x.repV99 && !(x.ordre && x.ordre.sorte === 'puzzle')){ const b = o.blocs.find(z => z.id === 'reponse'); if(b && b.cache){ b.cache = false; delete b.neuf; } } o.repV99 = true; }   /* V99 (Luc, V69 et encore le 11/12 :
     « un bloc réponse pour les énigmes à remettre dans l'ordre », les témoignages séparés) : « La réponse » d'une énigme d'avant se montre, une fois (cachée ensuite par Luc, elle le reste) */
  const r = x.reponse && typeof x.reponse === 'object' ? x.reponse : {};
  o.messages = normMessages(x.messages);   // V42
  o.vote = normVote(x.vote);   // V65
  { const FS = x.fenetres && typeof x.fenetres === 'object' ? x.fenetres : {}; o.fenetres = {};   // V95 : « La fenêtre » des indices (et de la demande d'un indice)
    FEN_MSG.forEach(k => { const F = o.fenetres[k] = normFenetre(FS[k]), M = o.messages[k], fo = F.fond;   // V96 : et de « Quand c'est trouvé », « Une mauvaise réponse », « En attente »
      if(M && (fo.couleur || fo.image)){ if(!M.fond && !M.image){ if(fo.image) M.image = fo.image; else M.fond = fo.couleur; } fo.couleur = ''; fo.image = ''; } }); }   // sa place et sa taille (cx, cy, zoom) : celles de l'image du message   // V96 : le fond d'une fenêtre de message : un seul, celui du message
  o.indicesF = o.indices.map((t, k) => normIndiceF(Array.isArray(x.indicesF) ? x.indicesF[k] : null));   // V95 : chaque indice : texte, image ou vidéo, et sa fenêtre à lui
  o.envoi = normEnvoi(x.envoi);   // V95 : la vidéo envoyée à un autre téléphone
  o.pieges = normPieges(x.pieges);   // V73
  o.astuces = {}; Object.entries(ASTUCES0).forEach(([k, t]) => { o.astuces[k] = txt((x.astuces || {})[k]).trim() ? x.astuces[k] : t; });   // V101 : les petits messages du jeu, écrits dans l'atelier
  if(t === 'simple'){
    o.reponse = {question: txt(r.question, d.reponse.question), acceptes: Array.isArray(r.acceptes) ? r.acceptes.filter(s => typeof s === 'string') : [],
                 gagneTitre: txt(r.gagneTitre, d.reponse.gagneTitre), gagneTexte: txt(r.gagneTexte), faux: txt(r.faux, d.reponse.faux),
                 bouton: txt(r.bouton).trim() ? r.bouton : 'Valider',   // V40 : le mot de la touche
                 continuer: txt(r.continuer).trim() ? r.continuer : 'Continuer', attendre: typeof r.attendre === 'string' ? r.attendre : ATTENDRE0, fauxAutres: normAutres(r.fauxAutres),   // V42
                 clavier: CLAVIERS[r.clavier] ? r.clavier : 'texte', essais: Math.max(3, Math.min(12, Math.round(+r.essais || 7))),   // V47 : un pavé de chiffres, le pendu
                 reste: txt(r.reste).trim() && r.reste !== RESTE_V0 ? r.reste : RESTE0.reste, reste1: typeof r.reste1 === 'string' ? r.reste1 : RESTE0.reste1, reste0: typeof r.reste0 === 'string' ? r.reste0 : RESTE0.reste0,   // V106 : « Plus que N erreurs »
                 dessin: r.dessin === 'serie' ? 'serie' : 'potence', serie: normSerie(r.serie),   // V106 : la série catastrophe
                 sablier: typeof r.sablier === 'string' ? r.sablier : SABLIER0,   // V107 : le texte du sablier
                 molettes: SYMBOLES_M[r.molettes] ? r.molettes : 'chiffres', paires: normPaires(r.paires), zones: normZones(r.zones),   // V106
                 justesP: txt(r.justesP, 'Bien reliées : {n} sur {t}.')};
    return o;
  }
  const msgs = () => ({gagneTitre: txt(r.gagneTitre, d.reponse.gagneTitre), gagneTexte: txt(r.gagneTexte), faux: txt(r.faux, d.reponse.faux),
                       continuer: txt(r.continuer).trim() ? r.continuer : 'Continuer', attendre: typeof r.attendre === 'string' ? r.attendre : ATTENDRE0, fauxAutres: normAutres(r.fauxAutres)});
  const liste = (L0, n, f) => { const ids = new Set(); return (Array.isArray(L0) ? L0 : []).filter(z => z && typeof z === 'object').slice(0, n)
    .map((z, i) => { let id = txt(z.id).trim() || 'x' + (i + 1); while(ids.has(id)) id += 'b'; ids.add(id); return Object.assign({id}, f(z, i)); }); };
  if(t === 'cartes'){   // V47
    const c = x.cartes && typeof x.cartes === 'object' ? x.cartes : {};
    const fC = (z, i) => ({nom: txt(z.nom, 'Carte ' + (i + 1)), texte: txt(z.texte), photo: txt(z.photo), photoIdee: txt(z.photoIdee), ...intC(z)}), vus = new Set();
    const uniques = (L, b) => { L.forEach(z => { if(vus.has(z.id)){ const v = z.id; while(vus.has(z.id)) z.id += 'b'; if(b === v) b = z.id; } vus.add(z.id); }); return b; };   // V70 : une carte, un id, toutes séries comprises
    let L = liste(c.liste, MAXI_C, fC);
    if(L.length < 2) L = clone(d.cartes.liste);
    uniques(L, '');
    o.cartes = {titre: txt(c.titre, d.cartes.titre), aide: txt(c.aide, d.cartes.aide), sorte: SORTES_C[c.sorte] ? c.sorte : 'personnes', liste: L};
    o.reponse = Object.assign({question: txt(r.question, d.reponse.question), bonne: L.some(z => z.id === r.bonne) ? r.bonne : '', bouton: txt(r.bouton).trim() ? r.bouton : d.reponse.bouton},
      ...Object.keys(ATTENTE).map(k => ({[k]: typeof r[k] === 'string' && (r[k].trim() || k === 'attente') ? r[k] : ATTENTE[k]})), msgs());   // V70 : la fenêtre « En attente »
    o.plus.cartes = (x.plus && Array.isArray(x.plus.cartes) ? x.plus.cartes : []).filter(z => z && typeof z === 'object').slice(0, MAXI_V - 1).map((z, i) => {   // V70 : les autres séries
      const so = SORTES_C[z.sorte] ? z.sorte : 'objets'; let L2 = liste(z.liste, MAXI_C, fC);
      if(L2.length < 2) L2 = [1, 2, 3].map(k => ({id: 's' + (i + 2) + 'c' + k, nom: 'Carte ' + k, texte: '', photo: '', photoIdee: ''}));
      const b = uniques(L2, txt(z.bonne));
      return {titre: txt(z.titre, SERIE0[so].titre), aide: txt(z.aide, d.cartes.aide), sorte: so, liste: L2, question: txt(z.question, SERIE0[so].question), bonne: L2.some(w => w.id === b) ? b : '', bouton: txt(z.bouton).trim() ? z.bouton : 'Désigner'}; });
    return o;
  }
  if(t === 'ordre'){   // V47
    const c = x.ordre && typeof x.ordre === 'object' ? x.ordre : {};
    let L = liste(c.liste, MAXI_O, (z, i) => ({texte: txt(z.texte), qui: txt(z.qui), voix: VOIX_ID.has(z.voix) ? z.voix : '', photo: txt(z.photo), photoIdee: txt(z.photoIdee),
      enreg: txt(z.enreg), enregIdee: txt(z.enregIdee), sansTexte: !!z.sansTexte, num: Math.round(+z.num) || 0, ...intC(z),
      bulle: txt(z.bulle), bulleQui: txt(z.bulleQui), coin: COINS_BD[z.coin] ? z.coin : 'hg'}));   // V106 : une case de BD : sa bulle (son texte, qui parle, son coin)   // V89 : l'intérieur de son image   // V61 : sa voix enregistrée (un son) ou filmée (une vidéo), et ce qui est écrit caché au joueur
    if(L.length < 2) L = clone(d.ordre.liste);
    numeroter(L);   // V69
    const so = SORTES_O[c.sorte] ? c.sorte : 'images', modeO = MODES_O[r.mode] ? r.mode : so === 'images' ? 'numeros' : 'vignettes';   // V69 : les photos, par les numéros ; les témoignages, par les vignettes
    o.ordre = {sorte: so, grille: [2, 3, 4].includes(+c.grille) ? +c.grille : 3, titre: txt(c.titre, d.ordre.titre), aide: txt(c.aide, d.ordre.aide),
               verifier: txt(c.verifier).trim() ? c.verifier : d.ordre.verifier, bien: txt(c.bien, d.ordre.bien), photo: txt(c.photo), photoIdee: txt(c.photoIdee),
               numeros: typeof c.numeros === 'boolean' ? c.numeros : modeO === 'numeros', liste: L, ...intC(c)};   // V89 : l'intérieur de la photo du puzzle   // V69 : les numéros sur les cases (montrés ou cachés)
    o.reponse = Object.assign({mode: modeO, question: typeof r.question === 'string' ? r.question : QO[modeO], bouton: txt(r.bouton).trim() ? r.bouton : 'Valider'}, msgs());   // V69
    if(so !== 'puzzle' && AIDES_O.includes(o.ordre.aide)) o.ordre.aide = aideO(so, o.blocs.some(b => b.id === 'reponse' && !b.cache) ? modeO : '');   // V69 : une aide de départ suit la façon de jouer
    return o;
  }
  if(t === 'grille'){ o.grille = normGrille(x.grille); o.reponse = msgs(); return o; }   // V48
  const rg = x.regles && typeof x.regles === 'object' ? x.regles : {};
  o.regles = {titre: txt(rg.titre, d.regles.titre), texte: txt(rg.texte, d.regles.texte)};
  o.heures = (Array.isArray(x.heures) ? x.heures.filter(s => typeof s === 'string') : d.heures).slice(0, MAXI_H); if(o.heures.length < 2) o.heures = d.heures.slice();
  const ids = new Set();
  o.personnages = (Array.isArray(x.personnages) ? x.personnages : d.personnages).filter(p => p && typeof p.id === 'string' && p.id && !ids.has(p.id) && ids.add(p.id)).slice(0, MAXI_P)
    .map((p, i) => ({id: p.id, nom: txt(p.nom, 'Personnage'), couleur: /^#[0-9a-f]{6}$/i.test(p.couleur || '') ? p.couleur : COULEURS[i % COULEURS.length], photo: txt(p.photo), dit: txt(p.dit),
      voix: VOIX_ID.has(p.voix) ? p.voix : '', pion: txt(p.pion), photoIdee: txt(p.photoIdee), pionIdee: txt(p.pionIdee), enreg: txt(p.enreg), enregIdee: txt(p.enregIdee), sansTexte: !!p.sansTexte}));   // V61 : son témoignage enregistré (un son) ou filmé (une vidéo)   // V36 : sa voix, sa figurine sur le plan ; V43 : ce que doivent montrer sa photo et sa figurine
  if(o.personnages.length < 2) o.personnages = clone(d.personnages);
  const sol = Array.isArray(x.solution) ? x.solution : [];
  o.solution = o.heures.map((h, k) => { const s = sol[k] && typeof sol[k] === 'object' ? sol[k] : {}, z = {}; o.personnages.forEach(p => { if(PIECES[s[p.id]]) z[p.id] = s[p.id]; }); return z; });
  const pl = x.plan && typeof x.plan === 'object' ? x.plan : {}; o.plan = {fond: txt(pl.fond, 'dessin') || 'dessin', idee: txt(pl.idee)};   // V43 : ce que doit montrer la photo du plan
  const ob = x.objet && typeof x.objet === 'object' ? x.objet : {}; o.objet = {intact: Math.max(0, Math.min(o.heures.length - 2, Math.round(+ob.intact >= 0 ? +ob.intact : 1))),
    nom: txt(ob.nom).slice(0, 60), forme: OBJETS[ob.forme] ? ob.forme : 'vase', fin: ob.fin === 'disparu' ? 'disparu' : 'casse'};   // V59 : son nom, sa forme, ce qu'il devient
  const pi = x.pieces && typeof x.pieces === 'object' ? x.pieces : {}; o.pieces = {};   // V59 : le nom de chaque pièce (vide : celui de départ)
  Object.keys(PIECES).forEach(k => { const v = txt(pi[k]).trim().slice(0, 30); if(v) o.pieces[k] = v; });
  const tm = x.temoignages && typeof x.temoignages === 'object' ? x.temoignages : {};
  o.temoignages = {titre: txt(tm.titre, d.temoignages.titre), ecouter: txt(tm.ecouter, d.temoignages.ecouter), regarder: txt(tm.regarder, d.temoignages.regarder)};   // V61 : les mots des touches d'un témoignage enregistré
  const cn = x.carnet && typeof x.carnet === 'object' ? x.carnet : {};   // V40 : les mots de ses touches
  o.carnet = {titre: txt(cn.titre, d.carnet.titre), verifier: txt(cn.verifier).trim() ? cn.verifier : 'Vérifier mes trajets', effacer: txt(cn.effacer).trim() ? cn.effacer : 'Tout effacer'};
  o.reponse = {};
  ['question', 'aide', 'gagneTitre', 'gagneTexte', 'fauxHeure', 'fauxQui', 'faux'].forEach(k => { o.reponse[k] = txt(r[k], d.reponse[k]); });
  o.reponse.qui = o.personnages.some(p => p.id === r.qui) ? r.qui : '';
  o.reponse.quand = Number.isInteger(r.quand) && r.quand >= 0 && r.quand < o.heures.length ? r.quand : -1;
  o.reponse.libQui = txt(r.libQui, 'Qui ?'); o.reponse.libQuand = txt(r.libQuand, 'À quelle heure ?'); o.reponse.bouton = txt(r.bouton).trim() ? r.bouton : 'Accuser';   // V40
  o.reponse.continuer = txt(r.continuer).trim() ? r.continuer : 'Continuer'; o.reponse.fauxAutres = normAutres(r.fauxAutres);   // V42
  o.reponse.boutonQuand = txt(r.boutonQuand).trim() ? r.boutonQuand : 'Valider';   // V83 : deux réponses, chacune sa touche ; entre les deux, « Réponse enregistrée »
  Object.keys(ATTENTE_P).forEach(k => { o.reponse[k] = typeof r[k] === 'string' && (r[k].trim() || k === 'attente') ? r[k] : ATTENTE_P[k]; });
  return o;
}
/* ---- V48 : la grille : ses réglages réparés, ses voisins, la ronde du gardien, ce qu'il voit, et la plus courte façon de gagner ---- */
function normGrille(c0){
  const c = c0 && typeof c0 === 'object' ? c0 : {}, sorte = SORTES_G[c.sorte] ? c.sorte : 'ronde', D = sorte === 'dalles' ? GRILLE_DALLES : GRILLE_RONDE;
  const borne = v => Math.max(MINI_G, Math.min(MAXI_G, Math.round(+v)));
  const cols = +c.cols >= MINI_G ? borne(c.cols) : D.cols, rangs = +c.rangs >= MINI_G ? borne(c.rangs) : D.rangs, n = cols*rangs, meme = cols === D.cols && rangs === D.rangs;
  const ok = v => Number.isInteger(v) && v >= 0 && v < n, uns = a => Array.isArray(a) ? [...new Set(a.filter(ok))] : null;
  const depart = ok(c.depart) ? c.depart : meme ? D.depart : n - cols;
  const arrivee = ok(c.arrivee) && c.arrivee !== depart ? c.arrivee : meme && D.arrivee !== depart ? D.arrivee : depart === cols - 1 ? 0 : cols - 1;
  const murs = (uns(c.murs) || (sorte === 'ronde' && meme ? D.murs.slice() : [])).filter(i => i !== depart && i !== arrivee), M = new Set(murs);
  let chemin = Array.isArray(c.chemin) ? c.chemin.filter(i => ok(i) && !M.has(i)).slice(0, 80) : sorte === 'ronde' && meme ? D.chemin.slice() : [];
  chemin = chemin.filter((v, i) => !i || v !== chemin[i - 1]);   // deux fois la même case de suite : une seule
  const sures = uns(c.sures) || (sorte === 'dalles' && meme ? D.sures.slice() : []);
  const s0 = Array.isArray(c.signes) ? c.signes : sorte === 'dalles' && meme ? D.signes : [];
  const fig = (f, nom) => { f = f && typeof f === 'object' ? f : {}; return {nom: txt(f.nom, nom), photo: txt(f.photo), photoIdee: txt(f.photoIdee)}; };
  return {sorte, cols, rangs, murs, depart, arrivee, chemin, vue: Math.max(1, Math.min(8, Math.round(+c.vue || 3))), sures,
          signes: Array.from({length: n}, (v, i) => txt(s0[i]).slice(0, 6)), gardien: fig(c.gardien, 'Le gardien'), joueur: fig(c.joueur, 'Toi'),
          titre: txt(c.titre), aide: txt(c.aide, AIDE_G[sorte]), attendre: txt(c.attendre).trim() ? c.attendre : 'Attendre',
          sol: !!c.sol, roles: c.roles !== false, regardTxt: txt(c.regardTxt, '{nom} regarde vers {sens}.'),   // V71 : le regard au sol, les rôles à plusieurs, la phrase sous la tête
          rolePlan: txt(c.rolePlan, ROLES_G.plan), roleRegard: txt(c.roleRegard, ROLES_G.regard), roleFleches: txt(c.roleFleches, ROLES_G.fleches), roleRien: txt(c.roleRien, ROLES_G.rien),
          regles: normRegles(c.regles), but: c.but === 'sortie' ? 'sortie' : 'etoile', sortieTxt: txt(c.sortieTxt, 'Sortie'),   // V72 : les règles qui changent ; une vraie sortie dessinée
          rolePlanD: txt(c.rolePlanD, ROLES_D.plan), roleRegle: txt(c.roleRegle, ROLES_D.regle), roleRienD: txt(c.roleRienD, ROLES_D.rien),
          fond: txt(c.fond), fondIdee: txt(c.fondIdee)};   /* V109 (point 22) : le décor du plateau, une image vue de dessus (Google Flow) ; les cases par-dessus, en transparence */
}
const rcG = (g, i) => [Math.floor(i/g.cols), i % g.cols];
const colleG = (g, a, b) => { const [r, c] = rcG(g, a), [r2, c2] = rcG(g, b); return Math.abs(r - r2) + Math.abs(c - c2) === 1; };
function voisinsG(g, i){   // les cases où l'on peut aller d'un pas (pas sur une étagère)
  const [r, c] = rcG(g, i), M = new Set(g.murs), L = [];
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc, j = rr*g.cols + cc; if(rr >= 0 && rr < g.rangs && cc >= 0 && cc < g.cols && !M.has(j)) L.push(j); });
  return L;
}
function rondeG(g){   // le tour complet du gardien : son chemin, en boucle ; s'il ne revient pas à son point de départ, il refait le chemin à l'envers
  let L = g.chemin.slice(); if(L.length > 1 && L[L.length - 1] === L[0]) L.pop();
  if(L.length < 3 || colleG(g, L[L.length - 1], L[0])) return L;
  return L.concat(L.slice(1, -1).reverse());
}
const sautsG = g => g.chemin.map((v, i) => i && !colleG(g, g.chemin[i - 1], v) ? i : 0).filter(Boolean);   // les pas du gardien qui sautent une case
const dirG = (g, a, b) => { if(a === b) return 180; const [r, c] = rcG(g, a), [r2, c2] = rcG(g, b); return r2 < r ? 0 : c2 > c ? 90 : r2 > r ? 180 : 270; };
function vueG(g, k, R){   // ce que voit le gardien à son pas k : sa case, et droit devant lui jusqu'à « vue » cases (une étagère arrête son regard)
  R = R || rondeG(g); const v = new Set(); if(!R.length) return v;
  const a = R[k % R.length], b = R[(k + 1) % R.length]; v.add(a); if(a === b || !colleG(g, a, b)) return v;
  const [r0, c0] = rcG(g, a), [r1, c1] = rcG(g, b), dr = r1 - r0, dc = c1 - c0, M = new Set(g.murs);
  for(let s = 1; s <= g.vue; s++){ const r = r0 + dr*s, c = c0 + dc*s, j = r*g.cols + c; if(r < 0 || r >= g.rangs || c < 0 || c >= g.cols || M.has(j)) break; v.add(j); }
  return v;
}
function resoudreGrille(g0){   // la plus courte façon de gagner : {ok, pas, attentes, chemin} ; sinon {ok: false, pb} (ce qui ne va pas, pour l'atelier)
  const g = normGrille(g0);
  if(g.sorte === 'dalles' && g.regles.on){   // V72 : les règles changent : on peut aussi attendre la suivante, sur sa dalle (le temps de chaque règle n'est pas compté)
    const L = g.regles.liste, n = L.length, cle = (p, k) => p*n + k, prev = new Map([[cle(g.depart, 0), -1]]), Q = [[g.depart, 0]]; let fin = -1;
    for(let h = 0; h < Q.length && fin < 0; h++){ const [p, k] = Q[h];
      const suite = voisinsG(g, p).filter(q => sureR(g, q, L[k])).map(q => [q, k]).concat([[p, (k + 1) % n]]);
      for(const [q, k2] of suite){ const z = cle(q, k2); if(prev.has(z)) continue; prev.set(z, cle(p, k)); if(q === g.arrivee){ fin = z; break; } Q.push([q, k2]); } }
    if(fin < 0) return {ok: false, pb: 'Aucun chemin ne mène du départ à l’arrivée, même en attendant les autres règles : change les règles ou les nombres.'};
    const Z = []; for(let z = fin; z >= 0; z = prev.get(z)) Z.unshift(z);
    const ch = Z.map(z => Math.floor(z/n)), rk = Z.map(z => z % n);
    return {ok: true, pas: ch.filter((v, i) => i && v !== ch[i - 1]).length, attentes: rk.filter((v, i) => i && v !== rk[i - 1]).length, chemin: ch, regles: rk};
  }
  if(g.sorte === 'dalles'){
    const S = new Set(g.sures);
    if(!S.has(g.depart)) return {ok: false, pb: 'La dalle du départ n’est pas une dalle sûre.'};
    if(!S.has(g.arrivee)) return {ok: false, pb: 'La dalle de l’arrivée n’est pas une dalle sûre.'};
    const prev = new Map([[g.depart, -1]]), Q = [g.depart];
    for(let h = 0; h < Q.length; h++) voisinsG(g, Q[h]).forEach(q => { if(S.has(q) && !prev.has(q)){ prev.set(q, Q[h]); Q.push(q); } });
    if(!prev.has(g.arrivee)) return {ok: false, pb: 'Aucun chemin de dalles sûres ne mène du départ à l’arrivée.'};
    const ch = []; for(let p = g.arrivee; p >= 0; p = prev.get(p)) ch.unshift(p);
    return {ok: true, pas: ch.length - 1, attentes: 0, chemin: ch};
  }
  const sa = sautsG(g); if(sa.length) return {ok: false, pb: 'Le chemin du gardien saute des cases, après son pas ' + sa[0] + ' : chaque pas doit toucher le précédent.'};
  const R = rondeG(g), L = Math.max(1, R.length), V = Array.from({length: L}, (v, k) => vueG(g, k, R));
  if(V[0].has(g.depart)) return {ok: false, pb: 'Le gardien voit le départ dès le début : le joueur serait pris tout de suite.'};
  const cle = (p, k) => p*L + k, prev = new Map([[cle(g.depart, 0), -1]]), Q = [[g.depart, 0]];
  let fin = null;
  for(let h = 0; h < Q.length && !fin; h++){ const [p, k] = Q[h];
    for(const q of [p].concat(voisinsG(g, p))){
      if(V[k].has(q)) continue;   // il entre dans son regard
      if(q === g.arrivee){ fin = [q, cle(p, k)]; break; }
      const k2 = (k + 1) % L; if(V[k2].has(q)) continue;   // le gardien avance, et le voit
      const z = cle(q, k2); if(!prev.has(z)){ prev.set(z, cle(p, k)); Q.push([q, k2]); } } }
  if(!fin) return {ok: false, pb: 'Personne ne peut arriver sans être vu : change le chemin du gardien, sa vue ou les étagères.'};
  const ch = [fin[0]]; for(let z = fin[1]; z >= 0; z = prev.get(z)) ch.unshift(Math.floor(z/L));
  return {ok: true, pas: ch.length - 1, attentes: ch.filter((v, i) => i && v === ch[i - 1]).length, chemin: ch};
}
const manque = x => x.modele !== 'plan' ? 0 : x.heures.reduce((n, h, k) => n + x.personnages.filter(p => !(x.solution[k] || {})[p.id]).length, 0);   // les places pas encore données dans la solution
function imagesFen(x, s){   // V95 : ce dont ont besoin les fenêtres (aussi celle d'une vidéo envoyée, x = un élément de la page)
  const F = f => { if(!f || typeof f !== 'object') return; const fo = f.fond || {}; if(fo.image) s.add(fo.image); if(f.son && !/^[ae]:/.test(f.son)) s.add(f.son);
    (Array.isArray(f.els) ? f.els : []).forEach(e => { if(e && e.image) s.add(e.image); }); };
  Object.values(x.fenetres || {}).forEach(F);
  (Array.isArray(x.indicesF) ? x.indicesF : []).forEach(z => { if(!z) return; if(z.sorte === 'image' && z.image) s.add(z.image); if(z.sorte === 'video' && z.video) s.add(z.video); if(z.sorte === 'son' && z.son && z.son.enreg) s.add(z.son.enreg); F(z.fen); });
  if(x.envoi) F(x.envoi.fen);
  if(x.fenP) [...FENP_CLES.map(k => x.fenP[k]), ...(Array.isArray(x.fenP.indices) ? x.fenP.indices : []), ...Object.values(x.fenP.zones || {})].forEach(W => { if(!W || typeof W !== 'object') return;   // V97 : leurs fonds, leurs images, leurs sons
    (W.fonds || []).forEach(f => { if(f && f.image) s.add(f.image); }); (W.elements || []).forEach(e => { if(e) [e.image, e.photo360, e.presente, e.enreg].forEach(v => { if(v && !/^[ae]:/.test(v)) s.add(v); }); }); (W.sons || []).forEach(z => { if(z && z.son && !/^[ae]:/.test(z.son)) s.add(z.son); }); });
  return s;
}
function images(x){   // les images de la galerie dont l'énigme a besoin (pour le jeu fini)
  const s = new Set(); if(!x) return [];
  if(x.photo) s.add(x.photo); if(x.pochette && x.pochette.image) s.add(x.pochette.image);   // V109 : l'image de la pochette
  if(x.grille && x.grille.fond) s.add(x.grille.fond);   // V109 (point 22) : le décor du plateau
  if(x.son && x.son.enreg) s.add(x.son.enreg); if(x.video && x.video.video) s.add(x.video.video); if(x.coupe && x.coupe.sorte === 'photo' && x.coupe.photo) s.add(x.coupe.photo);   // V67 ; V120 : la bande sonore, la vidéo
  const PL = x.plus || {}; (PL.photo || []).forEach(z => { if(z && z.photo) s.add(z.photo); }); (PL.son || []).forEach(z => { if(z && z.enreg) s.add(z.enreg); });   // V68 : les autres
  (PL.video || []).forEach(z => { if(z && z.video) s.add(z.video); });
  Object.keys(x.messages || {}).forEach(k => { const m = x.messages[k]; if(!m) return; [m.image, m.video, m.musique].forEach(v => { if(v && !/^[ae]:/.test(v)) s.add(v); }); });   // V42 : l'image derrière un message ; V83 : toutes les fenêtres, leur vidéo, leur musique
  imagesFen(x, s);   // V95 : les fenêtres (leur fond, leurs images, leur son), les images et vidéos des indices
  if(x.modele === 'plan'){ if(x.plan && x.plan.fond && x.plan.fond !== 'dessin') s.add(x.plan.fond); (x.personnages || []).forEach(p => { if(p.photo) s.add(p.photo); if(p.pion) s.add(p.pion); if(p.enreg) s.add(p.enreg); }); }
  if(x.modele === 'cartes') [x.cartes || {}].concat(x.plus && Array.isArray(x.plus.cartes) ? x.plus.cartes : []).forEach(C => ((C && C.liste) || []).forEach(c => { if(c && c.photo) s.add(c.photo); }));   // V47 ; V70 : toutes les séries
  if(x.modele === 'ordre'){ const R = x.ordre || {}; if(R.sorte === 'puzzle'){ if(R.photo) s.add(R.photo); } else (R.liste || []).forEach(e => { if(e.photo) s.add(e.photo); if(e.enreg) s.add(e.enreg); }); }
  if(x.modele === 'grille'){ const g = x.grille || {}; ['gardien', 'joueur'].forEach(k => { if(g[k] && g[k].photo) s.add(g[k].photo); }); }   // V48 : les figurines
  /* V107 (trouvé par l'essai : la série prise dans un chapitre ne se voyait pas dans l'aperçu) : ce que la V106 a ajouté : les images de la série, la photo des différences,
     les portraits et les voix des paires, l'enregistrement de l'appel ; et chaque énigme rajoutée */
  const R = x.reponse || {}; if(R.serie && Array.isArray(R.serie.images)) R.serie.images.forEach(z => { if(z && z.image) s.add(z.image); });
  if(R.zones && R.zones.photo) s.add(R.zones.photo); if(Array.isArray(R.paires)) R.paires.forEach(z => { if(z && z.dPhoto) s.add(z.dPhoto); if(z && z.gEnreg) s.add(z.gEnreg); });
  if(x.appel && x.appel.enreg) s.add(x.appel.enreg);
  (PL.reponses || []).forEach(r => { if(r && r.enq) images(r.enq).forEach(v => s.add(v)); });
  return [...s];
}
const PARAM0 = {titre: 'Les joueurs', texte: 'Qui joue ? Écrivez vos prénoms.', question: 'Combien de joueurs ?', valider: 'Valider', avant: '', mini: 1, maxi: 6, telephones: true, bouton: "C'est parti",
  joueur: 'Joueur', prenom: 'Son prénom', quelTel: 'Sur quel téléphone :', telephone: 'Téléphone', libAge: 'Âge :',   // V62 : devant l'âge   // V40 : tout mot visible s'écrit dans l'atelier
  ages: true, age: 'Son âge', ans: 'ans', plusieurs: 'Chacun joue sur son téléphone ?', unSeul: 'Non, un seul pour tous', chacun: 'Oui, chacun le sien',   // V46 : à plusieurs
  videos: 'Les vidéos, sur quel téléphone ?', videosEnsemble: true, videoAilleurs: 'La vidéo passe sur le téléphone de',   // V58 : un seul téléphone lance tout seul les vidéos avec le son ; les autres la regardent avec lui
  qr: 'Les autres joueurs : flashez ce code avec votre téléphone.', quiEs: 'Qui es-tu ?', autre: 'Cette partie est chez', suite: 'C’est trouvé ? Continuer',
  recap: '{n} téléphones : {liste}', recapUn: '1 téléphone : {liste}', recapTel: '{telephone} {t} : {noms}', et: ' et ', recapManque: 'Il manque le téléphone de {noms} : touche « {telephone} » sous son prénom.', renum: 'Les téléphones sont renumérotés sans trou : {de} ➜ {vers}.',   // V109 (Luc) : le récapitulatif des téléphones, avant la touche pour commencer
  manque: 'Écris le prénom de chaque joueur', rejoint: '{prenom} a rejoint la partie.', pret: '{prenom} est prêt : touchez « {touche} » pour continuer.', compte: ''};   // V101 : compte vide : « 2 téléphones prêts sur 4 » : les messages des téléphones, écrits dans l'atelier
function normParam(x0){
  const x = x0 && typeof x0 === 'object' ? x0 : {}, o = {};
  o.titre = txt(x.titre, PARAM0.titre); o.texte = txt(x.texte, PARAM0.texte); o.bouton = txt(x.bouton, PARAM0.bouton) || PARAM0.bouton;
  o.mini = Math.max(1, Math.min(12, Math.round(+x.mini || PARAM0.mini))); o.maxi = Math.max(o.mini, Math.min(12, Math.round(+x.maxi || PARAM0.maxi)));
  o.telephones = x.telephones === undefined ? PARAM0.telephones : !!x.telephones;
  o.question = txt(x.question, PARAM0.question); o.valider = txt(x.valider, PARAM0.valider) || PARAM0.valider; o.avant = txt(x.avant, PARAM0.avant);   // V38
  o.joueur = txt(x.joueur, PARAM0.joueur); o.prenom = txt(x.prenom, PARAM0.prenom); o.quelTel = x.quelTel === 'Sur quel téléphone ?' ? PARAM0.quelTel : txt(x.quelTel, PARAM0.quelTel); o.telephone = txt(x.telephone, PARAM0.telephone) || PARAM0.telephone;   // V40   // V62 (Luc : « sur quel téléphone, 2 points. Et là, il y a la proposition des téléphones ») : l'ancien mot de départ suit
  o.ages = x.ages === undefined ? PARAM0.ages : !!x.ages; o.age = txt(x.age, PARAM0.age); o.ans = txt(x.ans, PARAM0.ans); o.libAge = txt(x.libAge, PARAM0.libAge); o.plusieurs = txt(x.plusieurs, PARAM0.plusieurs);   // V46
  ['unSeul', 'chacun', 'quiEs', 'suite'].forEach(k => { o[k] = txt(x[k]).trim() ? x[k] : PARAM0[k]; }); o.qr = txt(x.qr, PARAM0.qr); o.autre = txt(x.autre, PARAM0.autre);
  ['manque', 'rejoint', 'pret', 'compte'].forEach(k => { o[k] = txt(x[k]).trim() ? x[k] : PARAM0[k]; });   // V101
  ['recap', 'recapUn', 'recapTel', 'recapManque', 'renum'].forEach(k => { o[k] = typeof x[k] === 'string' ? x[k] : PARAM0[k]; }); o.et = typeof x.et === 'string' && x.et ? x.et : PARAM0.et;   // V109 (vide : rien n'est dit)
  { const c = normCadre(x.cadreMsg); if(Object.keys(c).length) o.cadreMsg = c; }   // V101 : le cadre des messages des téléphones
  o.videos = txt(x.videos, PARAM0.videos); o.videosEnsemble = x.videosEnsemble === undefined ? PARAM0.videosEnsemble : !!x.videosEnsemble; o.videoAilleurs = txt(x.videoAilleurs).trim() ? x.videoAilleurs : PARAM0.videoAilleurs;   // V58
  return o;
}

/* ---- les sons (fabriqués : rien à télécharger) ---- */
const SR = 22050, sons = {};
function wav(d){
  const n = d.length, b = new ArrayBuffer(44 + n*2), v = new DataView(b), w = (o, s) => { for(let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n*2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR*2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n*2, true);
  for(let i = 0; i < n; i++) v.setInt16(44 + i*2, Math.max(-1, Math.min(1, d[i]))*32767, true);
  return URL.createObjectURL(new Blob([b], {type: 'audio/wav'}));
}
function synthese(total, notes){
  const d = new Float32Array(Math.floor(total*SR));
  for(const [t0, fs, dur, vol, dec] of notes){
    const s0 = Math.floor(t0*SR), len = Math.floor(dur*SR);
    for(let k = 0; k < len && s0 + k < d.length; k++){ const t = k/SR, a = Math.min(1, t/.008, (dur - t)/.01)*(dec ? Math.exp(-t/dec) : 1); let y = 0; for(const f of fs) y += Math.sin(2*Math.PI*f*t); d[s0 + k] += vol*a*y/fs.length; }
  }
  return d;
}
function crac(){   // V52 : l'écran du meneur : la dalle cède : un craquement de bois, puis un choc sourd ; le téléphone vibre
  try{
    if(!sons.crac){ const d = new Float32Array(Math.floor(.9*SR)); let x = 0;
      for(let k = 0; k < d.length; k++){ const t = k/SR, e1 = Math.exp(-t/.035), e2 = t > .07 ? .6*Math.exp(-(t - .07)/.05) : 0, e3 = t > .16 ? .35*Math.exp(-(t - .16)/.08) : 0;
        const b = (Math.random()*2 - 1)*(e1 + e2 + e3), choc = t > .05 ? .8*Math.sin(2*Math.PI*58*(t - .05))*Math.exp(-(t - .05)/.18) : 0;
        x = .55*x + .45*b; d[k] = .7*(.6*b + .4*x) + choc; }
      sons.crac = wav(d); }
    const a = new Audio(sons.crac); if(window.Sons && Sons.suivreVolume) Sons.suivreVolume(a, 'bruits'); const p = a.play(); if(p && p.catch) p.catch(() => {});
  }catch(e){}
  vib([40, 30, 220]);
}
function son(nom){
  try{
    if(!sons[nom]) sons[nom] = wav(nom === 'indice' ? synthese(1.9, [[0, [146.8, 293.7], 1.5, .13, 0], [.2, [220], 1.6, .12, 0]]) : nom === 'ok' ? synthese(1.6, [[0, [523.3], .9, .16, 0], [.13, [659.3], .9, .15, 0], [.26, [784], 1.1, .15, 0]])   /* V124.333 (Luc : « trop violent, il fait mal aux oreilles […] plus doux et plus grave ») */ : synthese(.4, [[0, [146, 155], .35, .5, 0]]));
    const a = new Audio(sons[nom]); if(window.Sons && Sons.suivreVolume) Sons.suivreVolume(a, 'bruits'); const p = a.play(); if(p && p.catch) p.catch(() => {});
  }catch(e){}
}

/* ---- V36 (Luc, 06/12/2026 : « Pour chacun des témoignages, je voudrais que ça soit connecté à une voix. Et qu'il y ait le petit micro qui soit
   sur le côté ») : la voix du navigateur, gratuite, qui lit le texte tel qu'il est écrit. Chaque timbre prend une voix française d'homme ou de
   femme, si l'appareil en a une, puis règle la hauteur et le débit ; les voix exactes dépendent de l'appareil (ordinateur, téléphone) ---- */
const VOIX = [
  {id: 'homme-age', nom: 'Homme âgé', genre: 'h', hauteur: .72, debit: .86},
  {id: 'homme', nom: 'Homme', genre: 'h', hauteur: .95, debit: .97},
  {id: 'jeune-homme', nom: 'Jeune homme', genre: 'h', hauteur: 1.12, debit: 1.05},
  {id: 'femme-agee', nom: 'Femme âgée', genre: 'f', hauteur: .86, debit: .86},
  {id: 'femme', nom: 'Femme', genre: 'f', hauteur: 1.02, debit: 1},
  {id: 'jeune-femme', nom: 'Jeune femme', genre: 'f', hauteur: 1.2, debit: 1.05},
  {id: 'enfant', nom: 'Enfant', genre: 'f', hauteur: 1.55, debit: 1.06}
];
const VOIX_ID = new Set(VOIX.map(v => v.id));
const peutParler = typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance === 'function';
if(peutParler) try{ speechSynthesis.getVoices(); }catch(e){}   // Chrome charge ses voix au premier appel
const HOMMES = /henri|paul|thomas|daniel|r[eé]my|claude|antoine|jean|mathieu|nicolas|yves|g[eé]rard|alain|fabrice|j[eé]r[oô]me|guillaume|\bmale\b|homme/i;
const FEMMES = /denise|hortense|julie|am[eé]lie|marie|audrey|aur[eé]lie|[eé]lo[iï]se|vivienne|c[eé]leste|jos[eé]phine|coralie|brigitte|sylvie|virginie|charline|yvette|female|femme|google/i;
function voixFr(genre){
  let L = []; try{ L = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); }catch(e){}
  if(!L.length) return null;
  const fr = L.filter(v => /^fr[-_]fr/i.test(v.lang)), B = fr.length ? fr : L, re = genre === 'h' ? HOMMES : FEMMES;
  const nat = B.filter(v => /natural|online|neural|premium|enhanced/i.test(v.name));
  return nat.find(v => re.test(v.name)) || B.find(v => re.test(v.name)) || nat[0] || B[0];
}
const plH = n => +n > 1 ? ' heures' : ' heure';
const pourDire = t => String(t || '').replace(/(\d{1,2})\s*h\s*(\d{2})/g, (m, h, mn) => h + plH(h) + (mn === '00' ? '' : ' ' + mn))   // « 20 h 15 » : vingt heures quinze
  .replace(/(\d{1,2})\s*h(?![a-zà-ÿ0-9])/gi, (m, h) => h + plH(h)).replace(/[«»"]/g, ' ').replace(/\s+/g, ' ').trim();
let parole = null;   // ce qui parle en ce moment : {fin} (et {a} : un son enregistré)
const baisseV = on => { try{ if(window.Sons && Sons.baisser) Sons.baisser('voix', on); }catch(e){} };   // V111 : pendant qu'une voix parle, la musique de la page baisse
function taire(){ const p = parole; parole = null; if(p) baisseV(false); if(p && p.a) try{ p.a.pause(); p.a.removeAttribute('src'); p.a.load(); }catch(e){} if(peutParler) try{ speechSynthesis.cancel(); }catch(e){} if(p && p.fin) p.fin(); }
function jouerSon(src, fin){   // V61 : une voix enregistrée (un son de la galerie) ; fin() quand c'est fini ou arrêté
  taire(); if(!src || typeof Audio !== 'function') return false;
  const a = new Audio(src), moi = {fin, a}; parole = moi; a.__sons = true; if(window.Sons && Sons.suivreVolume) Sons.suivreVolume(a, 'voix'); baisseV(true);
  const fini = () => { if(parole === moi){ parole = null; baisseV(false); if(fin) fin(); } };
  a.onended = fini; a.onerror = fini;
  try{ const r = a.play(); if(r && r.catch) r.catch(fini); }catch(e){ fini(); return false; }
  return true;
}
const sonDe = im => { if(im && im.type === 'son' && im.src && im.coupe && window.Sons && Sons.regler) Sons.regler(im.src, im.coupe); return im && im.type === 'son' && im.src ? im.src : ''; };   // V111 : sa coupe (début, fin, fondus) suit le son
function ecouterEnreg(im, texte, voix, fin){ const s = sonDe(im); return s ? jouerSon(s, fin) : dire(texte, voix, fin); }   // V61 : l'enregistrement (pas « ecouter » : une énigme a déjà sa fonction ecouter, qui la cachait) s'il y en a un, sinon la voix de l'appareil
function dire(texte, voix, fin){   // lit le texte, phrase par phrase (Chrome coupe les longs textes) ; fin() quand c'est fini ou arrêté
  taire(); if(!peutParler) return false;
  const T = VOIX.find(v => v.id === voix) || VOIX.find(v => v.id === 'femme'), moi = {fin}, v = voixFr(T.genre);
  const morceaux = (pourDire(texte).match(/[^.!?…;:]+[.!?…;:]*/g) || []).map(s => s.trim()).filter(Boolean);
  if(!morceaux.length) return false;
  parole = moi; baisseV(true); let i = 0;
  const suite = () => {
    if(parole !== moi) return;
    if(i >= morceaux.length){ parole = null; baisseV(false); if(fin) fin(); return; }
    const u = new SpeechSynthesisUtterance(morceaux[i++]);
    u.lang = v ? v.lang : 'fr-FR'; if(v) u.voice = v; u.pitch = T.hauteur; u.rate = T.debit;
    u.onend = suite; u.onerror = suite;
    try{ speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){ parole = null; baisseV(false); if(fin) fin(); }
  };
  suite(); return true;
}
const MICRO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z"/></svg>';

/* ---- l'allure (une seule fois dans la page ; tout est rangé sous .enq) ---- */
const CSS = `
.enq .cartes-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px;margin-top:10px}
.enq .carte{position:relative;display:flex;flex-direction:column;gap:4px;padding:0 0 10px;border:1px solid var(--e-line);border-radius:14px;background:var(--e-bg2);color:#ece4d6;font:inherit;text-align:center;cursor:pointer;overflow:hidden;transition:filter .2s,opacity .2s,transform .12s}
.enq .carte:active{transform:scale(.98)}
.enq .carte:focus-visible,.enq .tuile:focus-visible,.enq .p-touche:focus-visible,.enq .lettres button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.enq .c-img{display:block;aspect-ratio:1;background:#0b1513;overflow:hidden}
.enq .c-photo{display:block;width:100%;height:100%;object-fit:cover}
.enq .c-img[style*='--iz'] .c-photo{object-position:var(--ix) var(--iy);transform:scale(var(--iz));transform-origin:var(--ix) var(--iy)}.enq .c-img[style*='--iz']{overflow:hidden}
.enq .c-ini,.enq .c-afaire{display:grid;place-items:center;width:100%;height:100%;font:700 44px "Cormorant Garamond",Georgia,serif;color:var(--e-warm)}
.enq .c-afaire{font-size:28px;opacity:.65}
.enq .c-nom{font-weight:600;font-size:15px;padding:0 8px;line-height:1.25}
.enq .c-txt{font-size:13px;color:var(--e-soft);padding:0 8px;line-height:1.35;white-space:pre-line}
.enq .c-x{position:absolute;inset:0;pointer-events:none}
.enq .carte.barree{filter:grayscale(1);opacity:.42}
.enq .carte.barree .c-x::before,.enq .carte.barree .c-x::after{content:"";position:absolute;left:50%;top:40%;width:72%;height:5px;border-radius:3px;background:#e0645a;transform:translate(-50%,-50%) rotate(45deg)}
.enq .carte.barree .c-x::after{transform:translate(-50%,-50%) rotate(-45deg)}
.enq .cq .t-choix.ecartee{opacity:.45;text-decoration:line-through}
/* V70 : plusieurs séries de cartes, l'une sous l'autre (un trait fin entre elles) ; une réponse par série ; désignée : « ✓ Réponse enregistrée » */
.enq .c-serie + .c-serie{margin-top:18px;padding-top:14px;border-top:1px solid var(--e-line)}
.enq .c-reps{display:flex;flex-direction:column;gap:12px}
.enq .c-rep.fait{border-color:rgba(124,196,176,.55)}
.enq .c-enreg{margin:8px 0 0;color:var(--e-acc);text-align:center;font-weight:600}
.enq .rp-compteur{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;margin:0 0 8px;font-size:.88em;opacity:.92}
.enq .rp-pass{display:inline-flex;gap:4px}.enq .rp-pas{min-width:1.7em;padding:1px 6px;border-radius:999px;border:1px solid currentColor;text-align:center;opacity:.6;font-size:.9em}
.enq .rp-pas.dit{opacity:.85;border-style:dashed}.enq .rp-pas.ok{opacity:1;background:var(--e-acc);border-color:var(--e-acc);color:#10201c;font-weight:700}
.enq .rp-justes{width:100%;text-align:center;font-weight:600;color:var(--e-acc)}
.enq .c-etat:empty{display:none}
.enq .c-etat{margin:0;text-align:center}
.enq .ordre-g{display:grid;gap:10px;margin-top:10px}
.enq .o-images{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.enq .o-textes{grid-template-columns:minmax(0,1fr)}
.enq .o-puzzle{grid-template-columns:repeat(var(--o-cols,3),minmax(0,1fr));gap:3px;max-width:680px;margin-left:auto;margin-right:auto;transition:gap .5s}
.enq .o-puzzle.fini{gap:0}
.enq .tuile{position:relative;display:flex;flex-direction:column;gap:6px;width:100%;padding:8px;border:1px solid var(--e-line);border-radius:14px;background:var(--e-bg2);color:#ece4d6;font:inherit;text-align:left;cursor:pointer;transition:transform .15s,box-shadow .15s}
.enq .tuile.sel{box-shadow:0 0 0 3px var(--e-warm);transform:scale(1.03);z-index:1}
.enq .o-pos{position:absolute;top:6px;left:6px;z-index:1;min-width:26px;height:26px;padding:0 7px;border-radius:13px;background:rgba(11,21,19,.85);color:var(--e-warm);font:700 14px/26px Inter,system-ui,sans-serif;text-align:center}
.enq .o-img{display:block;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#0b1513}
.enq .o-img:empty{display:none}
.enq .o-images .o-img:empty + .o-txt{padding-top:28px}
.enq .o-photo{display:block;width:100%;height:100%;object-fit:cover}
.enq .o-img[style*='--iz'] .o-photo{object-position:var(--ix) var(--iy);transform:scale(var(--iz));transform-origin:var(--ix) var(--iy)}   /* V89 : l'intérieur */
.enq .o-txt{font-size:14.5px;line-height:1.4;white-space:pre-line}
.enq .o-case{display:flex;gap:8px;align-items:center}
.enq .o-case .tuile{flex:1 1 auto}
.enq .o-case .micro{margin-left:0}
.enq .o-textes .tuile{flex-direction:row;align-items:flex-start;padding:12px 12px 12px 46px;min-height:56px}
.enq .o-textes .o-pos{top:12px;left:10px}
.enq .o-corps{display:grid;gap:2px}
.enq .o-qui{font-size:13px;color:var(--e-warm);font-weight:600}
.enq .o-videos{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.enq .o-videos .o-case{display:block;position:relative}
.enq .o-videos .o-img:empty + .o-corps{padding-top:28px}
.enq .o-vplay{position:absolute;left:9px;right:9px;top:9px;aspect-ratio:16/9;display:grid;place-items:center;pointer-events:none}
.enq .o-voir{pointer-events:auto;width:50px;height:50px;padding:0 0 0 4px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:rgba(11,21,19,.62);color:#fff;font-size:19px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45)}
.enq .mc{display:grid;gap:8px}   /* V121 : le message codé, la clé sur une vidéo */
.enq .mc-t{margin:0}
.enq .mc-txt{display:flex;flex-wrap:wrap;gap:.45em 1em;justify-content:var(--q-justif,center);align-items:center;color:var(--q-couleur,inherit);line-height:1}
.cw{display:inline-flex;gap:.14em;white-space:nowrap;align-items:center}
.cg{width:1.3em;height:1.3em;flex:none}
.cx{font-family:'Special Elite','Courier New',monospace;font-size:1.1em}
.cv-cadre{position:relative;display:inline-block;max-width:100%;line-height:0;cursor:pointer}
.cv-cle{position:absolute;z-index:4;pointer-events:none;opacity:0;transition:opacity .3s;transform:rotate(-4deg);color:#f4efe2;filter:drop-shadow(0 0 1.5px rgba(0,0,0,.8))}
.cv-cle.vue{opacity:.92}
.enq h2,.enq h3,.enq .btn,.enq .lead,.enq-gagne p,.enq-gagne h2{white-space:pre-line}   /* V122.2 : Maj + Entrée : à la ligne */
/* V122 : le cadenas et la malle */
.rp-malle{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 10px;text-align:center}
.rp-malle svg{width:min(150px,46%);height:auto;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.rp-malle p{margin:0;font-size:.95em;opacity:.9}
.rp-malle-note{margin:0 0 6px;font-size:.85em;opacity:.75}
.sort-malle{animation:sortMalle .9s cubic-bezier(.2,.8,.3,1.2) both}
@keyframes sortMalle{from{opacity:0;transform:translateY(40px) scale(.8)}to{opacity:1;transform:none}}
.enq-malle{position:fixed;inset:0;z-index:9600;display:grid;place-items:center;background:rgba(5,10,12,.78);animation:mlVoile 4.6s ease both;pointer-events:auto}
.enq-malle .ml-box{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(340px,86vw)}
.enq-malle svg{width:100%;height:auto;overflow:visible}
.enq-malle .ml-t{color:#f6e7b8;font:600 20px/1.3 Georgia,serif;text-align:center;opacity:0;animation:mlTexte 4.6s ease both;min-height:1.3em}
.enq-malle g,.enq-malle path,.enq-malle rect,.enq-malle ellipse{transform-box:fill-box}
.enq-malle .ml-anse{animation:mlAnse 4.6s ease both;transform-origin:50% 100%}
.enq-malle .ml-cadenas{animation:mlCad 4.6s ease both;transform-origin:50% 50%}
.enq-malle .ml-cle{animation:mlCle 4.6s cubic-bezier(.45,.05,.4,1) both;transform-origin:0% 50%}
.enq-malle .ml-couv{animation:mlCouv 4.6s ease both;transform-origin:50% 100%}
.enq-malle .ml-lueur{animation:mlLueur 4.6s ease both;transform-origin:50% 100%}
@keyframes mlVoile{0%{opacity:0}6%{opacity:1}88%{opacity:1}100%{opacity:0}}
@keyframes mlTexte{0%,58%{opacity:0;transform:translateY(8px)}66%,90%{opacity:1;transform:none}100%{opacity:0}}
@keyframes mlAnse{0%,8%{transform:none}16%,100%{transform:translateY(-14px)}}
@keyframes mlCad{0%{transform:none}4%{transform:rotate(-6deg)}8%{transform:rotate(6deg)}12%{transform:none}60%{opacity:1}70%,100%{opacity:.25}}
@keyframes mlCle{0%,12%{opacity:0;transform:translate(0,0) scale(.3)}18%{opacity:1;transform:translate(6px,0) scale(.5)}30%{opacity:1;transform:translate(40px,0) scale(1)}48%{transform:translate(40px,170px) scale(1)}56%{transform:translate(0,170px) scale(1)}64%{opacity:1;transform:translate(0,170px) rotate(90deg)}74%{opacity:1;transform:translate(0,170px) rotate(90deg)}82%,100%{opacity:0;transform:translate(0,170px) rotate(90deg)}}
@keyframes mlCouv{0%,64%{transform:none}76%,100%{transform:scaleY(-.55)}}
@keyframes mlLueur{0%,66%{opacity:0;transform:scaleY(.2)}78%{opacity:.95;transform:scaleY(1.1)}92%{opacity:.8}100%{opacity:0}}
.cv-cle svg{display:block;width:100%;height:auto}
.enq .fc{display:grid;gap:8px}   /* V120 : la feuille découpée */
.enq .fc-vue{position:relative;width:100%;min-height:40px;overflow:hidden;border-radius:4px;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.fc-feuille{position:absolute;left:0;top:0;transform-origin:0 0;box-sizing:border-box}
.fc-feuille .fc-txt{padding:18px 16px;font-family:'Special Elite','Courier New',monospace;line-height:1.5;overflow-wrap:break-word;text-align:left}
.fc-feuille img{display:block;width:100%;height:auto}
.fc-feuille .enq-place{width:100%;min-height:220px}
.fc-coupe{position:absolute;top:0;bottom:0;border-left:2px dashed rgba(150,40,30,.6)}
.enq .fc-bas{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.enq .fc-num{font-size:.9em;opacity:.85}
.enq .fc-aide{margin:0;font-size:.9em;opacity:.85}
.enq-fc{position:fixed;inset:0;z-index:2147483000;background:#050807;touch-action:none;overflow:hidden;-webkit-user-select:none;user-select:none;font:16px/1.4 Inter,system-ui,sans-serif;color:#fff}
.enq-fc .fcg-clip{position:absolute;left:0;top:0;overflow:hidden}
.enq-fc .fcg-bas{position:fixed;left:0;right:0;bottom:max(10px,env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;gap:10px;pointer-events:none}
.enq-fc .fcg-b{pointer-events:auto;position:static;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(10,18,16,.6);color:#fff;font-size:20px;line-height:1;cursor:pointer;opacity:.75}
.enq-fc .fcg-b:hover,.enq-fc .fcg-b:focus-visible{opacity:1}
.enq-fc .fcg-num{padding:4px 10px;border-radius:12px;background:rgba(10,18,16,.6);font-size:14px;opacity:.8}
.enq-fc .fcg-aide{position:fixed;top:max(10px,env(safe-area-inset-top));left:12px;right:12px;margin:0;text-align:center;font-size:14px;padding:6px 10px;border-radius:10px;background:rgba(10,18,16,.7);pointer-events:none;transition:opacity .8s}
.enq-fc .fcg-aide.parti{opacity:0}
.enq .bs{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:var(--q-justif,center);min-height:100%}   /* V67 : la bande sonore, la vidéo */
.enq .bs-joue{min-width:9em}
.enq .bs-joue.on{box-shadow:0 0 0 3px rgba(242,183,102,.55)}
.enq .bv{position:relative;width:100%;height:100%;min-height:120px;border-radius:12px;overflow:hidden;background:#05090a}
.enq:not(.enq-libre) .bv{height:auto;aspect-ratio:16/9}
.enq .bv > img,.enq .bv > video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.enq .bv-voir{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:auto;width:64px;height:64px;padding:0 0 0 5px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:rgba(11,21,19,.62);color:#fff;font-size:24px;line-height:1;cursor:pointer}
.enq .bv-voir:hover{background:rgba(242,183,102,.85);color:#0b1513}
.enq .bv-voir:focus-visible{outline:3px solid #fff;outline-offset:2px}
.enq-libre[data-b=video]{padding:0;overflow:hidden}
/* V68 : plusieurs photos ou vidéos dans le même cadre : côte à côte (2), en carré (4), deux en haut et une en bas (3) ; plusieurs textes, l'un sous l'autre, un trait fin entre eux */
.enq .multi{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:12px}
.enq .multi.m-3 > :last-child{grid-column:1 / -1}
.enq .multi > .photo,.enq .multi > .a-faire{margin:0;min-height:0;min-width:0}
.enq:not(.enq-libre) .multi > .photo{height:auto;aspect-ratio:16/10;max-height:none}
.enq.enq-libre .multi{height:100%;margin:0;grid-auto-rows:minmax(0,1fr)}
.enq.enq-libre .multi.m-2{grid-template-rows:minmax(0,1fr)}
.enq.enq-libre .multi > .photo{width:100%;height:100%}
.enq .multi.bvs .bv{min-height:0}
.enq:not(.enq-libre) .multi.bvs{margin-top:0}
.enq .lead + .lead{border-top:1px solid color-mix(in srgb,currentColor 22%,transparent);padding-top:10px;margin-top:4px}
.enq-libre[data-b=video] > .enq-b{height:100%}
.enq .o-voir:hover{background:rgba(242,183,102,.85);color:#0b1513}
.enq .o-vplay .micro{pointer-events:auto;margin:0}
.enq .ordre-g .o-vplay button{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}   /* V61 : tenu, le ▶ soulève sa case */
.enq .o-voir:focus-visible,.enq .t-vid:focus-visible{outline:3px solid #fff;outline-offset:2px}
.enq .o-cache{opacity:.5;font-style:italic}
.enq .o-cache::before{content:'Caché au joueur : ';font-style:normal;font-weight:600}
.enq .o-sans{font-size:20px;opacity:.7}
.enq .t-vid{position:relative;display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;color:inherit}
.enq .t-vid .portrait{margin:4px 0 8px}
.enq .t-noir{height:160px}
.enq .t-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;padding-left:5px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(11,21,19,.6);color:#fff;font-size:22px;display:grid;place-items:center;box-shadow:0 4px 16px rgba(0,0,0,.5)}
.enq .t-vid:hover .t-play{background:rgba(242,183,102,.9);color:#0b1513}
.enq .t-row{margin-top:6px}
.enq .t-ecoute{display:inline-flex;align-items:center;gap:8px}
.enq .t-ecoute.on{background:var(--e-warm);color:#0b1513}
.enq .o-puzzle .tuile{padding:0;border:0;border-radius:3px;aspect-ratio:16/9;background-color:#0b1513;background-repeat:no-repeat}
.enq .o-puzzle .tuile.sel{transform:scale(.94)}
/* V57 : ranger en glissant (Luc : « maintenir le doigt appuyé […] la main qui agrippe […] on les voit tous se déplacer au fur et à mesure ») */
.enq .ordre-g .tuile{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.enq .ordre-g:not(.fixe) .tuile{cursor:grab}
.enq .ordre-g.range{position:relative;z-index:3}
.enq .ordre-g .tenue{position:relative;z-index:6;cursor:grabbing}
.enq .ordre-g .tuile.tenue,.enq .ordre-g .tenue .tuile{box-shadow:0 0 0 3px var(--e-warm),0 16px 36px rgba(0,0,0,.55)}
html.enq-agrippe,html.enq-agrippe *{cursor:grabbing!important}
.enq .o-num{margin:auto;font:700 22px Inter,system-ui,sans-serif;color:var(--e-soft)}
/* V69 : « La réponse » d'un ordre : le numéro de chaque case (une photo se retourne pour le montrer) ; les numéros sur un pavé ; les vignettes à glisser */
.enq .o-numero{position:absolute;top:6px;right:6px;z-index:2;min-width:30px;height:30px;padding:0 8px;border-radius:15px;border:1.5px solid var(--e-warm);background:rgba(11,21,19,.88);color:var(--e-warm);font:700 16px/27px Inter,system-ui,sans-serif;text-align:center;pointer-events:none}
.enq .o-textes .o-numero{top:12px;left:10px;right:auto}
.enq .o-textes.o-sansnum .tuile{padding-left:12px}
.enq .ordre-g.o-rep .tuile{cursor:default}
.enq .ordre-g.o-rep .tuile.o-flip{cursor:pointer;transform:perspective(900px) rotateY(0deg);transition:transform .6s cubic-bezier(.3,.7,.3,1);transform-style:preserve-3d}
.enq .ordre-g.o-rep .tuile.o-flip.tourne{transform:perspective(900px) rotateY(180deg)}
.enq .o-flip .o-face{display:flex;flex-direction:column;gap:6px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.enq .o-flip .o-dos{position:absolute;inset:-1px;display:grid;place-items:center;border-radius:14px;border:1.5px solid var(--e-warm);background:radial-gradient(circle at 50% 42%,#1f3a33,#0b1513 72%);color:var(--e-warm);transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.enq .o-flip .o-dos b{font:700 clamp(36px,8vw,60px)/1 Inter,system-ui,sans-serif}
@media (prefers-reduced-motion:reduce){.enq .ordre-g.o-rep .tuile.o-flip{transition:none}}
.enq .o-code .code-cases{gap:6px}
.enq .o-code .code-cases span{width:auto;flex:0 1 44px;min-width:0}
.enq .o-vign{grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px;margin:6px 0 10px}
.enq .o-vign .tuile{gap:4px;padding:4px;border-radius:10px}
.enq .o-vign .o-img{border-radius:7px}
.enq .o-vign .o-vcache .o-img{display:grid;place-items:center;background:repeating-linear-gradient(135deg,#16231f 0 8px,#1b2a25 8px 16px);min-height:48px}.enq .o-vq{font-size:20px;opacity:.7}
.enq .o-dessin{display:block;width:100%;height:100%}
.enq .o-hp{position:absolute;top:8px;right:8px;width:22px;height:22px;border-radius:50%;background:rgba(11,21,19,.82);color:#fff;display:grid;place-items:center;font-size:11px;line-height:1;pointer-events:none}
.enq .o-vnom{font-size:12.5px;line-height:1.25;text-align:center;color:var(--e-warm);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.enq .o-vign .tuile.on{box-shadow:0 0 0 3px rgba(242,183,102,.55)}
.enq .o-vign.fini .tuile{box-shadow:0 0 0 2px var(--e-acc)}
.enq .code-cases{display:flex;gap:8px;justify-content:center;margin:8px 0 14px}
.enq .code-cases span{width:44px;height:56px;border-radius:12px;border:1px solid var(--e-line);background:#0b1513;display:grid;place-items:center;font:700 26px Inter,system-ui,sans-serif;color:var(--e-warm)}
.enq .code-cases span.ici{border-color:var(--e-acc);box-shadow:0 0 0 2px rgba(124,196,176,.35)}
.enq .pave{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:290px;margin:0 auto}
.enq .p-touche{min-height:54px;border-radius:14px;border:1px solid var(--e-line);background:rgba(255,255,255,.05);color:#ece4d6;font:600 22px Inter,system-ui,sans-serif;cursor:pointer}
.enq .p-touche:active{background:var(--e-bg3)}
.enq .code .row{max-width:290px;margin-left:auto;margin-right:auto}
.enq .pendu .p-haut{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap}
.enq .potence{width:96px;height:auto;flex:none;color:var(--e-warm)}
.enq .code:focus,.enq .pendu:focus{outline:none}
/* V106 : le dessin du pendu (potence ou série) et sa pastille ; la série : sur téléphone l'image en haut (34vh au plus, 4:3), sur ordinateur à gauche (45 %) */
.enq .p-dessin{position:relative;flex:none;display:grid;place-items:center}
.enq .p-reste{position:absolute;top:4px;right:4px;z-index:2;padding:3px 9px;border-radius:999px;background:rgba(11,21,19,.85);border:1px solid var(--e-line);color:#ece4d6;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap}
.enq .p-dessin:not(.p-dessin-s) .p-reste{position:static;margin-top:6px}
.enq .p-reste.fort{background:#8c2f25;border-color:#d94a3d;color:#fff}
/* V107 : le sablier du temps, en haut à gauche de l'image (sous la potence : à côté de la pastille) */
.enq .p-sab{position:absolute;top:4px;left:4px;z-index:2;display:inline-flex;align-items:center;gap:4px;padding:3px 8px 3px 5px;border-radius:999px;background:rgba(11,21,19,.85);border:1px solid var(--e-line);color:#ece4d6;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap}
.enq .p-dessin:not(.p-dessin-s) .p-sab{position:static;margin-top:6px}
.enq .p-sab .sab-ic{width:12px;height:18px;color:#f3d77e;flex:none}
.enq .p-sab.fort{background:#8c2f25;border-color:#d94a3d;color:#fff}
.enq .p-dessin-s{width:100%;max-width:min(100%,calc(34vh * 4 / 3));aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#0e1a17;border:1px solid var(--e-line);margin:0 auto}
.enq .p-dessin-s .p-im{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s}
.enq .p-dessin-s .p-im.on{opacity:1}
.enq .p-dessin-s .potence{width:42%}
.enq .p-dessin-s .c-afaire{font-size:20px}
.enq .p-serie .p-haut{flex-direction:column}
.enq.pc .p-serie .p-haut,.enq.pc .code.a-serie{display:grid;grid-template-columns:45% 1fr;align-items:center;gap:18px}
.enq.pc .code.a-serie > h3{grid-column:1 / -1}
.enq.pc .p-serie .p-dessin-s{max-width:none}
.enq .code.a-serie .p-dessin-s{margin-bottom:12px}
.enq .lettres button.collee,.enq .p-touche.collee,.enq .mol.collee{opacity:.35;filter:grayscale(1);box-shadow:inset 0 0 0 2px #d98a3a}
/* V106 : le cadenas à molettes */
.enq .mol-cad{position:relative;margin:26px auto 6px;width:max-content;max-width:100%;padding:14px 14px 12px;border-radius:18px;background:linear-gradient(180deg,#c9a24a,#8a6a24);box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 6px 16px rgba(0,0,0,.35)}
.enq .mol-anse{position:absolute;left:50%;top:-24px;width:56%;height:34px;transform:translateX(-50%);border:8px solid #9aa3a8;border-bottom:none;border-radius:40px 40px 0 0;transition:transform .5s}
.enq .molettes.ouvert .mol-anse{transform:translate(-50%,-12px)}
.enq .mol-rang{display:flex;gap:6px}
.enq .mol{display:flex;flex-direction:column;align-items:center;width:46px;border-radius:10px;background:#1b1712;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5)}
.enq .mol button{width:100%;min-height:34px;border:none;background:none;color:#e9d9a8;font-size:14px;cursor:pointer}
.enq .mol button:disabled{opacity:.3;cursor:default}
.enq .mol-v{display:grid;place-items:center;width:100%;height:46px;background:linear-gradient(180deg,#2c261d,#4a4033 50%,#2c261d);color:#fff;font:700 24px Inter,system-ui,sans-serif}
.enq .mol-coul{width:26px;height:26px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.5)}
.enq .mol-des{font-size:26px}
.enq .mol.ailleurs{opacity:.55}
/* V106 : relier par paires */
.enq .pa-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.enq .pa-g,.enq .pa-d{display:flex;flex-direction:column;gap:8px}
.enq .pa-it{display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 10px;border-radius:12px;border:2px solid var(--e-line);background:rgba(255,255,255,.04);color:#ece4d6;font:500 15px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}
.enq .pa-it img{width:42px;height:42px;border-radius:50%;object-fit:cover;flex:none}
.enq .pa-it.sel{border-color:#fff;box-shadow:0 0 0 3px var(--pa)}
.enq .pa-it.lie{border-color:var(--pa)}
.enq .pa-it.ailleurs{opacity:.5}
.enq .pa-etat{text-align:center;min-height:1.2em}
/* V106 : toucher sur la photo */
.enq .zq-ph{position:relative;margin:12px auto 0;max-width:640px;border-radius:12px;overflow:hidden;cursor:crosshair;touch-action:manipulation}
.enq .zq-ph img{display:block;width:100%;height:auto;pointer-events:none}
.enq .zq-sans{aspect-ratio:4/3;display:grid;place-items:center;background:#0e1a17;border:1px dashed var(--e-line)}
.enq .zq-rond{position:absolute;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:3px dashed rgba(255,255,255,.6);pointer-events:none}
.enq .zq-rond.ok{border:4px solid #7cdb94;box-shadow:0 0 12px rgba(124,219,148,.8)}
.enq .zq-rond .zq-n{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 11px Inter,system-ui,sans-serif;color:#fff;text-shadow:0 0 3px #000}
.enq .zq-rond.ici{border-color:#f3d77e;border-style:solid;box-shadow:0 0 0 2px rgba(243,215,126,.35)}
.enq .zq-non{position:absolute;width:30px;height:30px;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #d94a3d;animation:zqnon .7s forwards;pointer-events:none}
@keyframes zqnon{to{opacity:0;transform:translate(-50%,-50%) scale(1.6)}}
.enq .zq-etat{text-align:center}
/* V106 : la vidéo vue N fois */
.enq .bv-fin{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(0,0,0,.6);color:#ece4d6;font-size:13px}
.enq .bv-fois{position:absolute;top:6px;left:6px;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font-size:12px}
/* V106 : les pièges : le brouillard, la lampe, le relais, le chat */
.enq .pg-brume{position:absolute;inset:0;z-index:3;background:radial-gradient(circle at 40% 40%,rgba(235,240,242,.95),rgba(205,214,218,.92));backdrop-filter:blur(6px);touch-action:none;cursor:grab;transition:opacity .15s}
.enq .pg-lampe{--lx:50%;--ly:50%;position:absolute;inset:0;z-index:3;background:radial-gradient(circle 70px at var(--lx) var(--ly),transparent 0 60%,rgba(0,0,0,.97) 100%);touch-action:none}
.enq .pg-allumer{position:absolute;right:10px;bottom:10px}
.enq [data-b="photo"]{position:relative}
.enq .pg-relais{filter:blur(7px);pointer-events:none;user-select:none}
.pg-chat{position:absolute;z-index:40;transform:translate(-50%,-50%);font-size:54px;line-height:1;background:none;border:none;cursor:pointer;animation:pgchat .6s ease-out}
.pg-chat.part{transition:transform .4s,opacity .4s;transform:translate(120%,-50%);opacity:0}
@keyframes pgchat{from{transform:translate(-260%,-50%)}}
/* V106 : le coup de téléphone */
.enq-appel .ap-box{text-align:center}
.enq-appel .ap-ico{font-size:52px;animation:apsonne .5s infinite alternate}
@keyframes apsonne{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
.enq-appel .ap-btns{display:flex;gap:12px;justify-content:center;margin-top:16px}
.enq-appel .ap-oui{background:#3c9a5f;color:#fff}
.enq-appel .ap-non{background:#b8433a;color:#fff}
/* V106 : les cases de BD : la bulle posée par le jeu */
.enq .o-img{position:relative}
.enq .o-bulle{position:absolute;z-index:2;max-width:78%;padding:5px 9px;border-radius:14px;background:#fffdf6;color:#1b1712;border:2px solid #1b1712;font:500 12px/1.25 'Comic Neue','Comic Sans MS',Inter,sans-serif;text-align:left}
.enq .o-bulle b{font-weight:800}.enq .o-bulle.c-hg{top:6px;left:6px}.enq .o-bulle.c-hd{top:6px;right:6px}.enq .o-bulle.c-bg{bottom:6px;left:6px}.enq .o-bulle.c-bd{bottom:6px;right:6px}
.enq .o-bd-vide{display:grid;place-items:center;aspect-ratio:4/3;width:100%;padding:8px;background:#f4ecd8;color:#5a4a30;font:500 12px Inter,sans-serif;text-align:center;border:2px solid #1b1712}
.enq .g-plateau{position:relative;display:grid;grid-template-columns:repeat(var(--g-cols),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);width:100%;max-width:calc(var(--g-cols) * 66px);aspect-ratio:var(--g-cols)/var(--g-rangs);margin:16px auto 0;border:4px solid #3b2a1c;border-radius:6px;background:#3b2a1c;container-type:inline-size;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none;box-shadow:0 10px 26px rgba(0,0,0,.35)}
.enq.pc .g-plateau{max-width:calc(var(--g-cols) * 78px)}
.enq .g-plateau:focus-visible{outline:3px solid #fff;outline-offset:3px}
/* V109 (point 22) : le décor est une image vue de dessus ; les cases restent la logique du jeu, en traits fins, sans fond plein ; les étagères sont dans l'image */
.enq .g-plateau.g-photo{background:#1b1610 var(--g-fond) center/100% 100% no-repeat;border-width:2px}
.enq .g-plateau.g-photo .g-case{background:none!important;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.22)!important}
.enq .g-plateau.g-photo .g-case.mur{background:none!important}
.enq .g-plateau.g-photo.g-sol .g-case.mur{background:repeating-linear-gradient(45deg,rgba(0,0,0,.28) 0 4px,transparent 4px 9px)!important}
.enq .g-plateau.g-photo.g-sol .g-case.vu{background:rgba(243,215,126,.45)!important}
.enq .g-plateau.g-photo .g-case.casse{background:rgba(20,10,5,.6)!important}
.enq .g-plateau.g-photo .g-case.sure{background:rgba(70,160,90,.35)!important}
.enq .g-case{position:relative;display:grid;place-items:center;min-width:0;min-height:0;transition:background-color .25s,box-shadow .25s}
.enq .g-ronde .g-case{background:#c9a679 linear-gradient(180deg,rgba(255,255,255,.08),rgba(80,50,20,.1));box-shadow:inset 0 0 0 .5px rgba(70,45,20,.4)}
.enq .g-ronde .g-case.mur{background:repeating-linear-gradient(90deg,#8c2f25 0 6px,#2f5a4a 6px 11px,#c79b3b 11px 15px,#5a3d7a 15px 21px,#3b2a1c 21px 23px);box-shadow:inset 0 0 0 4px #4a3322,inset 0 -7px 0 4px #4a3322}
.enq .g-ronde.g-sol .g-case.vu{background-color:#f3d77e;box-shadow:inset 0 0 16px rgba(255,180,40,.95)}   /* V71 : le regard au sol : dans l'atelier, ou si on le veut */
/* V71 : la tête du gardien vue de dessus ; les flèches ; ce que fait ce téléphone ; le plan caché (un autre téléphone l'a) */
.enq .g-tete{display:flex;flex-direction:column;align-items:center;margin-top:12px}
.enq .g-tete svg{width:132px;height:132px;overflow:visible}
.enq .g-tete-r{transform:rotate(var(--a));transition:transform .55s cubic-bezier(.3,1.4,.5,1)}
.enq .g-sens{margin:4px 0 0;text-align:center;font-weight:600}
.enq .g-fleches{display:flex;justify-content:center;gap:10px;margin-top:12px;flex-wrap:wrap}
.enq .btn.g-fleche{min-width:64px;min-height:52px;font-size:28px;line-height:1;font-weight:700}
.enq .g-regle{position:relative;max-width:420px;margin:12px auto 0;padding:10px 14px 15px;border-radius:12px;background:rgba(255,248,225,.96);color:#2b2118;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.28);overflow:hidden}
.enq .g-regle-t{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7a5a3a;font-weight:700}
.enq .g-regle-t small{font-size:11px;letter-spacing:0;color:#9b7b5a}
.enq p.g-regle-x{margin:4px 0 0;font:700 22px/1.25 "Cormorant Garamond",Georgia,serif;color:#2b2118;transition:filter .7s,opacity .7s}
.enq p.g-regle-n{margin:6px 0 0;font-size:13px;font-weight:700;color:#b5452a}
.enq .g-regle-b{position:absolute;left:0;bottom:0;width:100%;height:5px;background:#2f8f6f;transform-origin:left center;transform:scaleX(var(--p));transition:transform 1s linear,background-color .3s}
.enq .g-regle.ph-encore .g-regle-x{opacity:.5}
.enq .g-regle.ph-encore .g-regle-b{background:#d9822b}
.enq .g-regle.ph-trouble .g-regle-x{filter:blur(6px);opacity:.65}
.enq .g-regle.ph-trouble .g-regle-b{background:#9b948a}
.enq .g-regle.ailleurs .g-regle-x{opacity:.45}
.enq .g-plateau.g-brouille .g-case{filter:saturate(.45) brightness(.82)}
.enq .g-plateau.g-a-haut{margin-top:38px}
.enq .g-plateau.g-a-bas{margin-bottom:24px}
.enq .g-plateau.g-a-gauche,.enq .g-plateau.g-a-droite{width:calc(100% - 44px)}
.enq .g-sortie{position:absolute;inset:0;z-index:2;pointer-events:none}
.enq .g-porte{position:absolute;overflow:visible}
.enq .s-haut .g-porte{left:0;top:calc(-50% - 2px);width:100%;height:80%}
.enq .s-bas .g-porte{left:0;top:calc(70% + 2px);width:100%;height:80%}
.enq .s-gauche .g-porte{top:0;left:calc(-50% - 2px);width:80%;height:100%}
.enq .s-droite .g-porte{top:0;left:calc(70% + 2px);width:80%;height:100%}
.enq .s-milieu .g-porte{left:6%;top:6%;width:88%;height:88%}
.enq .g-sortie-t{position:absolute;left:50%;top:6%;transform:translateX(-50%);padding:1px 5px;border-radius:4px;background:#1f8a4c;color:#fff;font:800 10px/1.3 system-ui,-apple-system,sans-serif;font-size:calc(15cqw / var(--g-cols));letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.45)}
.enq .s-bas .g-sortie-t{top:auto;bottom:6%}
.enq .s-gauche .g-sortie-t{left:5%;transform:none}
.enq .s-droite .g-sortie-t{left:auto;right:5%;transform:none}
.enq .g-case.arr .g-signe{z-index:3}
.enq .g-role{margin:0 0 8px;text-align:center;font-weight:600}
.enq .g-plateau.g-cache{display:none}
@media (prefers-reduced-motion: reduce){.enq .g-tete-r{transition:none}}
.enq .g-case.dep{outline:3px solid rgba(47,143,111,.85);outline-offset:-6px}
.enq .g-but{position:relative;z-index:1;font-size:26px;font-size:calc(52cqw / var(--g-cols));line-height:1;color:#ffd666;text-shadow:0 1px 3px rgba(0,0,0,.65)}
.enq .g-num{position:absolute;left:3px;top:2px;z-index:1;font:600 10px/1 Inter,system-ui,sans-serif;color:rgba(60,35,15,.75)}
.enq .g-case.peut{cursor:pointer}
.enq .g-case.peut::after{content:"";position:absolute;inset:24%;z-index:1;border-radius:50%;border:2px dashed rgba(255,255,255,.9);pointer-events:none}
.enq .g-dalles .g-case::before{content:"";position:absolute;inset:2px;border-radius:5px;background:linear-gradient(135deg,#ebe2cf,#c9bca2);box-shadow:inset 0 -2px 0 rgba(0,0,0,.12)}
.enq .g-dalles .g-case.sure::before{background:linear-gradient(135deg,#d4ecc6,#a7cf92)}
.enq .g-dalles .g-case.pas::before{background:linear-gradient(135deg,#f6efdf,#e2d6bc);box-shadow:inset 0 0 0 2px rgba(47,143,111,.8)}
.enq .g-dalles .g-case.casse::before{background:linear-gradient(115deg,transparent 44%,#7a6650 45% 48%,transparent 49%),linear-gradient(35deg,transparent 54%,#7a6650 55% 58%,transparent 59%),#2b241d;box-shadow:inset 0 0 0 2px #17120d}
.enq .g-signe{position:relative;z-index:1;font:700 20px/1 "Cormorant Garamond",Georgia,serif;font-size:calc(40cqw / var(--g-cols));font-variant-numeric:lining-nums;color:#3b2f22}
.enq .g-dalles .g-but{position:absolute;right:7%;top:5%;font-size:14px;font-size:calc(22cqw / var(--g-cols))}
.enq .g-case.casse .g-signe{color:rgba(255,255,255,.3)}
.enq .g-pion{position:absolute;left:0;top:0;z-index:calc(3 + var(--y));width:calc(100% / var(--g-cols));height:calc(100% / var(--g-rangs));display:grid;place-items:center;transform:translate(calc(var(--x) * 100%),calc(var(--y) * 100%));transition:transform .3s ease;pointer-events:none}
.enq .g-pion::before{content:"";position:absolute;left:22%;right:22%;bottom:7%;height:15%;border-radius:50%;background:rgba(20,10,0,.4)}
.enq .g-fig{position:absolute;left:50%;bottom:9%;height:150%;width:auto;max-width:none;transform:translateX(-50%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}
.enq .g-dalles .g-fig{height:100%;bottom:5%}   /* V49 : sur les dalles, la figurine reste sur sa dalle : elle ne cache plus le nombre de celle du dessus */
.enq .g-jeton{position:relative;width:66%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font:700 18px Inter,system-ui,sans-serif;font-size:calc(24cqw / var(--g-cols));color:#fff;border:2px solid #fff8ec;box-shadow:0 2px 5px rgba(0,0,0,.45)}
.enq .g-moi .g-jeton{background:#2f8f6f}
.enq .g-garde .g-jeton{background:#b5452f}
.enq .g-dir{position:absolute;inset:-16%;transform:rotate(var(--a));transition:transform .3s;pointer-events:none}
.enq .g-dir::before{content:"";position:absolute;left:50%;top:0;transform:translateX(-50%);border:7px solid transparent;border-top:0;border-bottom:10px solid #ffcf4a;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
.enq .g-moi.pris > *{animation:g-pris .32s 4}
@keyframes g-pris{50%{filter:drop-shadow(0 0 7px #ff4d3d) brightness(1.5)}}
.enq .g-moi.tombe > *{animation:g-tombe .7s ease-in forwards}
@keyframes g-tombe{to{scale:.15;opacity:0}}
.enq .g-plateau.fini .g-case.arr{background-color:#ffe08a;box-shadow:inset 0 0 18px rgba(255,190,40,.95)}
.enq .g-touches{justify-content:center;margin-top:12px}
.enq .g-meneur{margin:0 0 10px!important;padding:8px 12px;border-radius:10px;background:rgba(255,214,102,.1);border:1px solid rgba(255,214,102,.32);color:#f3e6c4;font-size:14px;line-height:1.45}   /* V52 : l'écran du meneur */
.enq .mot{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0!important}
.enq .mot .m-w{display:inline-flex;flex-wrap:nowrap;gap:6px}
.enq .mot .m-l{min-width:24px;min-height:36px;padding:0 1px;border-bottom:3px solid var(--e-soft);display:grid;place-items:center;font:700 23px Inter,system-ui,sans-serif;color:#ece4d6}
.enq .mot .m-esp{width:16px}
.enq .mot .m-sig{font:700 23px/36px Inter,system-ui,sans-serif;color:var(--e-soft)}
.enq .pendu .reste{text-align:center;margin-top:4px}
/* V73 : les pièges : l'annonce ; la case du pluriel qui arrive ; ce qui vient de bouger */
.enq p.pg-annonce{margin:0;text-align:center;color:#e8b07a;font-weight:600}
.enq .mot .m-pl{animation:pgPl .6s ease}
@keyframes pgPl{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.25)}100%{transform:none;opacity:1}}
.enq .pg-flash{animation:pgFl .9s ease}
@keyframes pgFl{0%,100%{box-shadow:none}30%{box-shadow:0 0 0 3px rgba(232,176,122,.85)}}
@media (prefers-reduced-motion: reduce){.enq .mot .m-pl,.enq .pg-flash{animation:none}}
.enq .lettres{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:6px;margin-top:10px}
.enq .lettres button{min-height:42px;padding:0;border-radius:10px;border:1px solid var(--e-line);background:rgba(255,255,255,.05);color:#ece4d6;font:600 17px Inter,system-ui,sans-serif;cursor:pointer}
.enq .lettres button.bon{background:rgba(95,191,138,.25);border-color:#5fbf8a;opacity:1}
.enq .lettres button.rate{opacity:.3;text-decoration:line-through}
.enq.enq-libre .cartes-g,.enq.enq-libre .ordre-g{margin-top:0}
.enq.enq-libre h2 + .note,.enq.enq-libre h2 + .ordre-g,.enq.enq-libre h2 + .cartes-g{margin-top:4px}
.enq.enq-libre .c-aide,.enq.enq-libre .o-aide{margin:0 0 8px}
.enq-hote{position:absolute;inset:0;z-index:1500;overflow:hidden}
.enq{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;color:#ece4d6;font:16px/1.55 Inter,system-ui,sans-serif;
  --e-bg2:#12201d;--e-bg3:#18302a;--e-soft:#a9b3ad;--e-line:#24372f;--e-acc:#7cc4b0;--e-warm:#f2b766;padding:max(14px,env(safe-area-inset-top)) 16px max(36px,env(safe-area-inset-bottom))}
.enq *{box-sizing:border-box;min-width:0}
.enq [hidden]{display:none!important}
.enq-int{max-width:560px;margin:0 auto}
.enq.pc .enq-int{max-width:1120px}
.enq-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 28px;align-items:start}
.enq-b{position:relative;border-radius:14px}
.enq.edition .enq-b{cursor:pointer}
.enq.edition .enq-b:hover{outline:1.5px dashed rgba(124,196,176,.8);outline-offset:4px}
.enq.edition .enq-b.choisi{outline:2px solid #fff;outline-offset:4px;box-shadow:0 0 0 8px rgba(124,196,176,.35)}
.enq.edition .enq-b.vide{min-height:48px;border:1.5px dashed var(--e-line);margin-top:12px}
.enq h1{font:700 clamp(30px,8vw,44px)/1.05 "Cormorant Garamond",Georgia,serif;margin:6px 0 8px;text-wrap:balance}
.enq.pc h1{font-size:52px}
.enq h2{font:700 26px/1.1 "Cormorant Garamond",Georgia,serif;margin:22px 0 8px}
.enq .lead{color:var(--e-soft);margin:6px 0 12px;white-space:pre-line}
.enq .tags{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}
.enq .tag{font-size:13px;padding:3px 10px;border-radius:12px;background:var(--e-bg3);color:var(--e-soft)}
.enq .card{border:1px solid var(--e-line);background:var(--e-bg2);border-radius:16px;padding:16px;margin-top:14px}
.enq .card h3{margin:0 0 6px;font-size:15px;font-weight:600}
.enq .dit-carte h3{display:flex;align-items:center;gap:2px;min-height:40px}
.enq .micro{margin-left:auto;flex:none;width:40px;height:40px;padding:0;border-radius:50%;border:1px solid var(--e-line);background:rgba(255,255,255,.06);color:var(--e-warm);display:grid;place-items:center;cursor:pointer}
.enq .t-voix{display:flex;align-items:flex-start;gap:10px}.enq .t-voix .lead{flex:1;min-width:0}.enq .t-voix .micro{margin-left:0;margin-top:4px}
.enq .micro:hover{background:rgba(242,183,102,.14)}
.enq .micro.on{background:var(--e-warm);border-color:var(--e-warm);color:#0b1513;animation:enq-micro 1.3s ease-in-out infinite}
@keyframes enq-micro{50%{box-shadow:0 0 0 7px rgba(242,183,102,.22)}}
@media (prefers-reduced-motion:reduce){.enq .micro.on{animation:none}}
.enq .card p{margin:0;color:var(--e-soft);white-space:pre-line}
.enq .photo{display:block;width:100%;max-height:60vh;object-fit:cover;border-radius:16px;margin-top:12px;background:#08100f}
.enq .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 22px;border:0;border-radius:14px;background:var(--e-acc);color:#06201a;font:600 17px Inter,system-ui,sans-serif;cursor:pointer}
.enq .btn.full{width:100%}
.enq .btn.ghost{background:transparent;color:#ece4d6;border:1px solid var(--e-line);min-height:46px;font-weight:500;font-size:16px}
.enq .btn.ghost.on{border-color:var(--e-acc);background:var(--e-bg3);color:var(--e-acc)}
.enq .btn:disabled{opacity:.45}
.enq .btn:focus-visible,.enq input:focus-visible{outline:3px solid #fff;outline-offset:3px}
.enq .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.enq input[type=text]{width:100%;font:17px Inter,system-ui,sans-serif;padding:13px 14px;border-radius:12px;border:1px solid var(--e-line);background:var(--e-bg2);color:#ece4d6}
.enq .note{font-size:14px;color:var(--e-soft);margin-top:12px}
.enq .onglets{display:flex;gap:6px;margin-top:12px;overflow-x:auto;scrollbar-width:none}
.enq .onglets button{flex:1 0 auto;min-height:44px;border-radius:12px;border:1px solid var(--e-line);background:transparent;color:#ece4d6;font:500 15px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;padding:0 8px}
.enq .onglets button.on{background:var(--e-acc);color:#06201a;border-color:var(--e-acc)}
.enq .plan{margin-top:12px;border-radius:18px;overflow:hidden;background:#efe6d4;border:1px solid var(--e-line);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.enq .plan.photo-plan{background:#1a140e}
.enq .plan.solution{box-shadow:0 0 0 3px var(--e-warm),0 10px 30px rgba(0,0,0,.35)}
.enq .plan svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.enq .piece{cursor:pointer;outline:none}
.enq .piece.survol{fill:#fff3d6}
.enq .photo-plan .piece.survol{fill:rgba(255,236,190,.32)}
.enq .piece:focus-visible{stroke:#0b1513;stroke-width:3}
.enq .bac,.enq .bacpions{cursor:pointer}
/* V39 (Luc : « les personnages, je puisse les déplacer aussi ailleurs […] verticalement, comme une cartouche sur le côté ») : les pions à placer, dans leur cartouche */
.enq .bacpions{margin-top:10px;border-radius:14px;background:#e3d6bf;border:1px solid #c9b899;padding:4px 6px;outline:none;transition:box-shadow .15s}
.enq .bacpions svg{display:block;width:100%;height:auto;overflow:visible;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.enq .bacpions.survol,.enq .bacpions:focus-visible{box-shadow:0 0 0 3px var(--e-acc)}
.enq .pion.parti{opacity:.28}
.enq .pion.parti .etiq{opacity:0!important}
.enq-fantome{position:fixed;left:0;top:0;width:1px;height:1px;pointer-events:none;z-index:9500;filter:drop-shadow(0 8px 12px rgba(0,0,0,.45))}
.enq-fantome svg{overflow:visible;display:block}
.enq .pion{cursor:grab;outline:none;touch-action:none}
.enq .pion.tient{cursor:grabbing}
.enq .pion:focus-visible .rond{stroke:#0b1513;stroke-width:3.5}
.enq .etat{min-height:3em;margin:10px 0 0;font-size:15px}
.enq .etat span{display:block}
.enq .etat .mal{color:#ff9c8f}
.enq .etat .croise{color:var(--e-warm)}
.enq .sol-titre{margin:10px 0 0;color:var(--e-warm);font-weight:600;font-size:15px}
.enq .pt{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:0}
.enq .dit{margin:8px 0 0;color:#ece4d6!important;font:italic 600 21px/1.35 "Cormorant Garamond",Georgia,serif}
.enq .portrait{display:block;width:100%;max-height:220px;object-fit:contain;border-radius:12px;margin:4px 0 8px;background:#08100f}
.enq .carnet-boite{overflow-x:auto}
.enq .carnet{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}
.enq .carnet th,.enq .carnet td{padding:8px 3px;text-align:center;border-bottom:1px solid var(--e-line)}
.enq .carnet th{font-weight:600;color:var(--e-soft)}
.enq .carnet td:first-child{text-align:left;color:var(--e-soft);white-space:nowrap}
.enq .carnet tbody tr{cursor:pointer}
.enq .carnet tr.on td{background:var(--e-bg3)}
.enq .carnet td.x{color:var(--e-warm);font-weight:600}
.enq .choix .btn.ghost{min-height:44px;padding:0 13px}
.enq .choix .row{margin-top:8px}
.enq .choix .lib{margin:12px 0 0;font-size:14px;color:var(--e-soft)}
.enq .shake{animation:enq-shake .4s}
@keyframes enq-shake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.enq-gagne{position:absolute;inset:0;z-index:30;display:grid;place-items:center;padding:24px;background:rgba(5,12,10,.86);font:16px/1.55 Inter,system-ui,sans-serif;color:#ece4d6}
.enq-gagne .m-video{display:block;width:100%;max-height:34vh;object-fit:cover;border-radius:12px;margin:0 0 10px}   /* V83 */
.enq-gagne .box{max-width:420px;width:100%;text-align:center;background:#12201d;border:1px solid #7cc4b0;border-radius:20px;padding:26px 20px}
.enq-gagne h2{margin:0 0 8px;font:700 34px/1.1 "Cormorant Garamond",Georgia,serif;color:#7cc4b0}
.enq-gagne p{margin:0 0 18px;white-space:pre-line}
.enq-gagne .btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;border:0;border-radius:14px;background:#7cc4b0;color:#06201a;font:600 17px Inter,system-ui,sans-serif;cursor:pointer}
.enq-toast{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 18px);transform:translate(-50%,-16px);width:max-content;max-width:min(92%,560px);box-sizing:border-box;background:#0d1715;color:#f4efe4;border:1px solid rgba(255,255,255,.16);border-top:3px solid var(--e-acc,#7fd1b9);padding:14px 22px 15px;border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.5);font:500 17px/1.45 Inter,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .3s,transform .35s cubic-bezier(.2,.8,.3,1.2);pointer-events:none;z-index:40}
.enq-toast.faux{border-top-color:#e8946f}
.enq-toast.on{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){.enq-toast{transition:opacity .3s}}
/* V42 : l'allure d'un message (enq-toast : une mauvaise réponse ; enq-gagne : quand c'est trouvé) */
.enq-toast{font-size:calc(17px * var(--m-k,1))}
/* V43 : une photo pas encore faite : ce qu'elle doit montrer (dans l'atelier seulement) */
.enq-place.a-faire,.enq-libre .enq-place.a-faire{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:100%;min-height:80px;box-sizing:border-box;padding:10px 14px;text-align:center;border:1.5px dashed rgba(232,193,112,.6);border-radius:12px;color:#e8c170}
.enq-place.a-faire span,.enq-libre .enq-place.a-faire span{color:#d9d2c2;font-style:italic;font-size:.92em;line-height:1.4}
.enq-gagne h2{font-size:calc(34px * var(--m-k,1))}
.enq-gagne p,.enq-gagne .btn{font-size:calc(16px * var(--m-k,1))}
.enq-toast.m-pol,.enq-gagne.m-pol h2,.enq-gagne.m-pol p,.enq-gagne.m-pol .btn{font-family:var(--m-police)}
.enq-toast.m-gras,.enq-gagne.m-gras p{font-weight:700}
.enq-toast.m-fin,.enq-gagne.m-fin h2{font-weight:400}
.enq-toast.m-ital,.enq-gagne.m-ital h2,.enq-gagne.m-ital p{font-style:italic}
.enq-toast.m-deco,.enq-gagne.m-deco h2,.enq-gagne.m-deco p{text-decoration-line:var(--m-deco);text-decoration-style:var(--m-dstyle,solid);text-decoration-color:var(--m-dcoul,currentColor);text-underline-offset:.16em}
.enq-toast.m-coul,.enq-gagne.m-coul h2,.enq-gagne.m-coul p{color:var(--m-coul)}
.enq-toast.m-fond,.enq-gagne.m-fond .box{background:var(--m-fond)}
.enq-toast.m-clair,.enq-gagne.m-clair h2,.enq-gagne.m-clair p{color:#14201d}
.enq-toast.m-image,.enq-gagne.m-image .box{background:linear-gradient(rgba(5,12,10,.5),rgba(5,12,10,.62)),var(--m-image) center/cover no-repeat;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.enq-toast.p-milieu{top:50%;transform:translate(-50%,-44%)}
.enq-toast.p-milieu.on{transform:translate(-50%,-50%)}
.enq-toast.p-bas{top:auto;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translate(-50%,16px)}
.enq-toast.p-bas.on{transform:translate(-50%,0)}
/* V65 : la demande d'un indice (Oui / Non, qui a répondu) et la fenêtre de l'indice */
.tel-recap{margin:10px 0 8px;padding:10px 14px;border-radius:12px;background:rgba(124,196,176,.14);border:1px solid rgba(124,196,176,.5);font-size:calc(15px * var(--m-k,1));line-height:1.45}
.tel-recap p{margin:0}.tel-recap.manque{background:rgba(232,140,90,.14);border-color:rgba(232,140,90,.6)}.tel-recap .tel-renum{margin-top:4px;opacity:.85;font-size:.92em}
.enq-gagne.enq-vote .rang{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.enq-gagne.enq-vote h2{font-size:calc(26px * var(--m-k,1));line-height:1.25}
.enq-gagne .btn.attend{opacity:.85;cursor:default;background:var(--m-att-fond,#7cc4b0)}   /* V86 */
.m-dep,.m-dep .box,.m-dep [data-mpart]{cursor:move;touch-action:none}.m-dep [data-mpart]:hover{outline:1px dashed rgba(124,196,176,.7);outline-offset:3px}
.enq-gagne .btn.non{background:transparent;color:inherit;border:1.5px solid currentColor}
.enq-gagne .vote-qui{margin:14px 0 0;font-size:calc(14px * var(--m-k,1));opacity:.85}
.enq-gagne .vote-qui span{display:inline-block;margin:2px 6px}
.enq-gagne .vote-qui .ok{color:#7cc4b0}
.enq-gagne.enq-indice p{white-space:pre-line}
/* V95 : « La fenêtre » : son fond (une couleur, une image cadrée), sa taille, ses éléments libres ; le contenu d'un indice (une image, une vidéo) */
.enq-gagne .box.fen-a{position:relative;isolation:isolate}
.enq-toast.fen-a{isolation:isolate}.enq-toast.fen-a > .t-txt{position:relative;z-index:1}.enq-toast.fen-l{max-width:none;width:var(--fen-l)}.enq-toast.fen-h{min-height:var(--fen-h)}   /* V96 : une mauvaise réponse */
.enq-gagne .box.fen-a > :not(.fen-fond):not(.fen-el):not(.g-x):not(.env-x){position:relative;z-index:1}
.enq-gagne .box.fen-l{max-width:none;width:var(--fen-l)}
.enq-gagne .box.fen-h{min-height:var(--fen-h)}
.enq-gagne .box.fen-c,.enq-gagne .box.fen-c h2,.enq-gagne .box.fen-c p{color:#14201d}
.fen-fond{position:absolute;inset:0;z-index:0;border-radius:inherit;overflow:hidden;pointer-events:none}
.fen-fond > img,.fen-fond > video{display:block;width:100%;height:100%;object-fit:cover}
.fen-el{position:absolute;z-index:2;box-sizing:border-box;margin:0;overflow:hidden;white-space:pre-line;line-height:1.25;overflow-wrap:anywhere}
.fen-el.fen-titre{font-family:"Cormorant Garamond",Georgia,serif;font-weight:700}
.fen-el.fen-image > img,.fen-el.fen-image > video{display:block;width:100%;height:100%;object-fit:contain;border-radius:10px}
.fen-el.fen-vide{border:1.5px dashed rgba(124,196,176,.55);border-radius:10px}
.enq-gagne .fen-el.btn{min-height:0;padding:0 10px}
.enq-gagne .box.m-dep .fen-el,.enq-edit .fen-el{cursor:move;touch-action:none}
.enq-gagne .fen-media{display:block;width:100%;max-height:46vh;object-fit:contain;border-radius:12px;margin:0 0 14px;background:#000}
.enq-gagne img.fen-media{background:transparent}
.enq .hints .note-im{display:block;max-width:160px;max-height:90px;margin:6px 0 0;border-radius:8px;cursor:zoom-in}
.enq .hints .note-vid{margin-left:8px;min-height:30px;padding:0 12px;border-radius:15px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer}
/* V95 : la vidéo vue : « Réécouter » et « Envoyer vers » sur son image ; le menu des téléphones ; la fenêtre de la vidéo reçue */
.enq .bv-acts,.env-acts{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:flex-end;align-items:flex-end;justify-content:center;gap:6px 8px;padding-bottom:10px;pointer-events:none;z-index:3}   /* V97 : toute l'image de la vidéo (une touche peut y avoir sa place) */
.enq .bv-acts .env-t,.env-acts .env-t{pointer-events:auto;min-height:calc(var(--k,1)*34px);padding:0 1em;white-space:nowrap;cursor:pointer;line-height:1.15}
.enq .bv-acts .env-t:not([style*="font-family"]),.env-acts .env-t:not([style*="font-family"]){font-family:Inter,system-ui,sans-serif}
.env-menu{position:fixed;z-index:9600;min-width:200px;padding:6px;border-radius:12px;background:#10201c;border:1px solid rgba(255,255,255,.18);box-shadow:0 12px 30px rgba(0,0,0,.5);font:14px/1.3 Inter,system-ui,sans-serif}
.env-menu button{display:block;width:100%;text-align:left;padding:9px 10px;border:0;border-radius:8px;background:transparent;color:#ece4d6;font:inherit;cursor:pointer}
.env-menu button:hover,.env-menu button:focus-visible{background:rgba(124,196,176,.18);outline:0}
.env-mot{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:4;padding:6px 12px;border-radius:14px;background:rgba(11,21,19,.85);color:#fff;font:14px Inter,system-ui,sans-serif;pointer-events:none}
.enq-gagne.enq-envoi{position:fixed;z-index:9500}
.enq-gagne.enq-envoi .box{position:relative}
.enq-gagne.enq-envoi .env-x{position:absolute;top:8px;right:8px;z-index:3;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(10,18,16,.75);color:#fff;font-size:16px;cursor:pointer}
.enq-gagne.enq-envoi .env-lire[hidden]{display:none}
.enq-gagne.enq-envoi h2{font-size:calc(26px * var(--m-k,1));line-height:1.25;padding:0 30px}
.enq-gagne.enq-envoi video{display:block;width:100%;max-height:52vh;border-radius:12px;background:#000;margin:4px 0 14px}
.enq .hints .note.neuf{animation:enq-neuf 2.4s ease-out}
@keyframes enq-neuf{0%{background:rgba(124,196,176,.38)}100%{background:transparent}}
.enq-gagne.p-haut{place-items:start center}
.enq-gagne.p-bas{place-items:end center}
.enq .joueur{display:grid;gap:8px}
.enq .joueur .lib{font-size:14px;color:var(--e-soft)}
.enq .nb{display:flex;align-items:center;gap:14px;margin-top:6px}
.enq .nb button{width:52px;height:52px;border-radius:50%;border:1px solid var(--e-line);background:transparent;color:#ece4d6;font:600 24px Inter,system-ui,sans-serif;cursor:pointer}
.enq .nb output{min-width:2ch;text-align:center;font:700 34px "Cormorant Garamond",Georgia,serif}
.enq .tels{display:flex;flex-wrap:wrap;gap:6px}
.enq .tels button{min-height:40px;padding:0 12px;border-radius:20px;border:1px solid var(--e-line);background:transparent;color:#ece4d6;font:500 14px Inter,system-ui,sans-serif;cursor:pointer}
.enq .tels button.on{background:var(--e-acc);border-color:var(--e-acc);color:#06201a;font-weight:600}
@media (prefers-reduced-motion:reduce){.enq .shake{animation:none}}
/* V37 (Luc : « pouvoir déplacer les éléments, pouvoir aussi changer la police ») : chaque bloc est un élément de la page, placé dans l'atelier ;
   le moteur donne sa boîte à chaque bloc (opts.libre) ; --s : sa taille (celle du texte de l'élément), --q-police, --q-couleur : sa police et sa couleur */
.enq-hote.libre{overflow-y:auto;overflow-x:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.enq-hote,.enq-hote *,.enq,.enq *{scrollbar-width:none}   /* V40 (Luc : « je veux pas d'ascenseur dans l'application ») : on fait défiler au doigt ou à la molette */
.enq-hote::-webkit-scrollbar,.enq-hote *::-webkit-scrollbar,.enq::-webkit-scrollbar,.enq *::-webkit-scrollbar{display:none}
.enq-hote.libre > .enq-gagne,.enq-hote.libre > .enq-toast{position:fixed;z-index:9000}
.enq-gagne.enq-fenp{display:block;padding:0}   /* V97 : une fenêtre faite comme une page : sa boîte, à sa place */
.enq-b.a-zone{position:relative;isolation:isolate}   /* V98 : la zone du bloc, derrière ce qu'il montre */
.enq-b.a-zone > :not(.enq-bz){position:relative;z-index:1}
.enq-b.a-zone > .bz-place{min-height:calc(64px * var(--m-k,1));pointer-events:none}
.enq-bz{position:absolute;inset:0}
.rp-sous .enq-sous{position:relative}.rp-sous .enq-sous .enq{position:relative;inset:auto;height:auto;overflow:visible;padding:0;background:none}   /* V98 : une énigme rajoutée, jouée dans sa case */
.enq-bz.fenp-zone{position:absolute;z-index:0;background:transparent;box-shadow:none;border-radius:inherit;overflow:hidden;cursor:auto;outline:none}
.enq-bz .el.indice[hidden]{display:none!important}
.enq-fenp-toast{position:absolute;inset:0;z-index:40;pointer-events:none;opacity:0;transition:opacity .25s}
.enq-fenp-toast.on{opacity:1}
.enq-fenp-toast > .fenp-boite{pointer-events:auto}
.enq-hote.libre > .enq-fenp-toast{position:fixed;z-index:9000}
.enq-hote.ind{pointer-events:none;overflow:visible}.enq-hote.ind > .enq{display:none}.enq-hote.ind > .enq-gagne{pointer-events:auto}.enq-hote.ind > .enq-gagne,.enq-hote.ind > .enq-fenp-toast,.enq-hote.ind > .enq-toast{position:fixed;z-index:9000}.ind-revu.enq-gagne{position:fixed;z-index:9000}   /* V124.232 : les indices d'un tableau */
.enq.enq-libre{inset:auto;left:0;top:0;width:calc(100% / var(--s,1));height:calc(100% / var(--s,1));transform:scale(var(--s,1));transform-origin:0 0;padding:4px 6px;scrollbar-width:thin;
  font-family:var(--q-police,Inter,system-ui,sans-serif);color:var(--q-couleur,#ece4d6)}
.enq-libre > .enq-b{min-height:100%;display:flow-root}   /* V40 : la marge du haut d'une ligne ne sort plus du bloc (le bloc des indices dépassait toujours de 14 px : un ascenseur dans « Désarmer l'alarme ») */
.enq-libre .hints:empty + .row{margin-top:0}
.enq.enq-libre.pc h1{font-size:48px}
.enq.enq-libre h1{font-size:34px;margin:0 0 6px;font-family:var(--q-police,"Cormorant Garamond",Georgia,serif)}
.enq.enq-libre h2{margin:0 0 8px;font-family:var(--q-police,"Cormorant Garamond",Georgia,serif)}
.enq.enq-libre .dit{font-family:var(--q-police,"Cormorant Garamond",Georgia,serif);color:var(--q-couleur,#ece4d6)!important}
.enq.enq-libre .lead,.enq.enq-libre .card p{color:var(--q-couleur,var(--e-soft))}
.enq.enq-libre .lead,.enq.enq-libre .card,.enq.enq-libre .onglets{margin-top:0}
.enq.enq-libre .lead{margin-bottom:0}
/* V54 : un texte posé sur une photo claire (le salon, le bureau) se lit : plus clair, avec une ombre douce autour des lettres */
.enq.enq-libre .lead{color:var(--q-couleur,#e2e8e5);text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 14px rgba(0,0,0,.75)}
.enq.enq-libre :is(h1,h2,.note,.etiq){text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 14px rgba(0,0,0,.6)}
.enq-libre[data-b=photo]{padding:0;overflow:hidden}
.enq-libre[data-b=photo] > .enq-b{height:100%}
.enq.enq-libre .photo{height:100%;max-height:none;margin:0;object-fit:contain;background:transparent;border-radius:0}
.enq-libre[data-b=plan] > .enq-b{display:flex;flex-direction:column;height:100%}
.enq.enq-libre .plan{flex:1 1 0;min-height:90px;margin-top:0;background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible}
.enq.enq-libre .plan svg{height:100%;filter:drop-shadow(0 8px 16px rgba(0,0,0,.35))}
.enq.enq-libre .plan.solution{box-shadow:none}
.enq.enq-libre .sol-titre{margin:0 0 6px}
.enq.enq-libre .etat{min-height:0;margin-top:6px}
.enq-libre[data-b=pions]{padding:0}
.enq-libre[data-b=pions] > .enq-b{height:100%}
.enq.enq-libre[data-b=pions] .bacpions{height:100%;margin:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
.enq.enq-libre[data-b=pions] .bacpions svg{height:100%;max-height:100%}
.enq.enq-libre[data-b=etat] .etat{margin-top:0}
.enq-libre[data-b=plan] .row{margin-top:4px!important}
.enq.enq-libre{text-align:var(--q-align,left)}
.enq.enq-libre .tags,.enq.enq-libre .nb,.enq.enq-libre .tels,.enq.enq-libre .row,.enq.enq-libre .heures{justify-content:var(--q-justif,flex-start)}
.enq.enq-libre .btn{font-family:var(--q-police,Inter,system-ui,sans-serif)}
.enq .nb .valider{width:auto;height:46px;min-height:46px;margin-left:12px;padding:0 18px;border:0;border-radius:14px;background:var(--e-acc);color:#06201a;font:600 16px Inter,system-ui,sans-serif}
.enq .joueurs{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:14px}
.enq .joueurs .card{margin-top:0}
.enq.enq-libre .joueurs{margin-top:0}
.enq input.prenom::placeholder{color:rgba(236,228,214,.4)}
.enq.enq-libre[data-pb=bouton]{padding:0;display:flex}
.enq.enq-libre[data-pb=bouton] .go{flex:1 1 auto;height:100%;min-height:0;background:var(--q-couleur,var(--e-acc));color:var(--q-sur,#06201a)}
.enq.enq-libre[data-pb=bouton]:has(.tel-recap){flex-direction:column}.enq.enq-libre[data-pb=bouton]:has(.tel-recap) .tel-recap{flex:none;margin:0 0 8px}.enq.enq-libre[data-pb=bouton]:has(.tel-recap) .go{height:auto;min-height:2.8em}   /* V109 : le récapitulatif des téléphones au-dessus de la touche ; le bloc grandit (moteur : etendre) */
.enq .avant{margin:0}
.enq-vient{animation:enq-vient .7s ease both}
@keyframes enq-vient{from{opacity:0}}
.enq .plan svg{overflow:visible}
.enq .pion .etiq{opacity:0;transition:opacity .15s;pointer-events:none}
.enq .pion:hover .etiq,.enq .pion.montre .etiq,.enq .pion.tient .etiq,.enq .pion:focus-visible .etiq{opacity:1}
.enq .pion.leve{filter:drop-shadow(0 6px 6px rgba(0,0,0,.45))}
.enq-libre .enq-place{height:100%;min-height:40px;display:grid;place-items:center;border:1.5px dashed var(--e-line);border-radius:12px;color:var(--e-soft);font:500 14px Inter,system-ui,sans-serif;text-align:center;padding:6px}
/* V40 (Luc, 07/12 : « je ne peux pas changer le style d'écriture des chiffres […] ni du mot valider, ni son écriture, ni sa couleur de texte ») : chaque partie d'un bloc
   a son allure : les chiffres (c-…), les touches (t-…) ; le moteur pose ces classes et ces variables sur l'élément du bloc */
.enq.enq-libre .nb output{font-family:var(--q-police,"Cormorant Garamond",Georgia,serif);color:var(--q-couleur,#ece4d6)}
.enq.enq-libre .nb .moins,.enq.enq-libre .nb .plus{font-family:var(--q-police,Inter,system-ui,sans-serif);color:var(--q-couleur,#ece4d6)}
.c-pol .enq-libre :is(.nb output,.nb .moins,.nb .plus){font-family:var(--c-police)!important}
.c-gras .enq-libre .nb output{font-weight:700!important}
.c-maigre .enq-libre .nb output{font-weight:400!important}
.c-ital .enq-libre .nb output{font-style:italic!important}
.c-taille .enq-libre .nb output{font-size:var(--c-taille)!important}
.c-coul .enq-libre :is(.nb output,.nb .moins,.nb .plus){color:var(--c-couleur)!important}
.c-deco .enq-libre :is(.nb output,.p-touche,.code-cases span,.mot .m-l,.lettres button,.g-signe){text-decoration-line:var(--c-deco)!important;text-decoration-style:var(--c-dstyle,solid)!important;text-decoration-color:var(--c-dcoul,currentColor)!important;text-underline-offset:.16em}
.c-surl .enq-libre :is(.nb output,.code-cases span,.mot .m-l,.g-signe){background:var(--c-surl)!important;color:#10140f!important;border-radius:.15em}
.t-deco .enq-libre .t-bloc{text-decoration-line:var(--t-deco)!important;text-decoration-style:var(--t-dstyle,solid)!important;text-decoration-color:var(--t-dcoul,currentColor)!important;text-underline-offset:.16em}
.enq.enq-libre .tels button{min-height:32px;padding:0 12px;font-size:13px}
.t-petite .enq-libre .t-bloc{min-height:32px!important;height:auto!important;padding:0 12px!important;font-size:13px!important}
.t-moyenne .enq-libre .t-bloc{min-height:46px!important;height:auto!important;padding:0 18px!important;font-size:16px!important}
.t-grande .enq-libre .t-bloc{min-height:58px!important;height:auto!important;padding:0 28px!important;font-size:19px!important}
.t-pol .enq-libre .t-bloc{font-family:var(--t-police)!important}
.t-gras .enq-libre .t-bloc{font-weight:700!important}
.t-maigre .enq-libre .t-bloc{font-weight:400!important}
.t-ital .enq-libre .t-bloc{font-style:italic!important}
.t-taille .enq-libre .t-bloc{font-size:var(--t-taille)!important}
.t-fond .enq-libre .t-bloc:not(.t-choix),.t-fond .enq-libre .t-choix.on{background:var(--t-fond)!important;border-color:var(--t-fond)!important;color:var(--t-sur)!important}
.t-coul .enq-libre .t-bloc{color:var(--t-couleur)!important}
/* V40 (Luc : « l'usage des carrés est très grossier […] joueur 1, deux points, à la ligne, son prénom […] On n'a pas besoin de créer une case ») */
.enq .joueurs{gap:20px 28px}
.enq .joueur{display:grid;gap:6px}
.enq .j-nom{display:flex;align-items:baseline;gap:10px}   /* V62 : « Joueur 1 : » et son prénom sur la même ligne */
.enq .j-nom .lib{flex:none}
.enq .j-nom input.prenom{flex:1 1 auto;min-width:0;width:auto}
.enq .joueur .lib{font-size:14px;color:var(--q-couleur,var(--e-soft))}
.enq input.prenom{background:transparent;border:0;border-bottom:1.5px solid rgba(236,228,214,.3);border-radius:0;padding:6px 2px 7px;font-size:19px;color:var(--q-couleur,#ece4d6);font-family:var(--q-police,Inter,system-ui,sans-serif)}
.enq input.prenom:focus,.enq input.prenom:focus-visible{outline:none;border-bottom:2px solid var(--e-acc);padding-bottom:6.5px}
.enq .j-tel{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:4px}
.enq .j-tel .lib{flex:none}
/* V46 : à plusieurs : l'âge, un seul téléphone ou chacun le sien, le QR code, « Qui es-tu ? » ; dans l'énigme, à qui va chaque partie */
.enq .j-age{display:flex;align-items:baseline;gap:8px}
.enq input.age{width:92px;background:transparent;border:0;border-bottom:1.5px solid rgba(236,228,214,.3);border-radius:0;padding:4px 2px 5px;font-size:16px;color:var(--q-couleur,#ece4d6);font-family:var(--q-police,Inter,system-ui,sans-serif)}
.enq input.age::placeholder{color:rgba(236,228,214,.4)}
.enq input.age:focus,.enq input.age:focus-visible{outline:none;border-bottom:2px solid var(--e-acc);padding-bottom:4.5px}
.enq .ensemble{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 16px}
.enq .ensemble .lib{flex:none;font-size:14px;color:var(--q-couleur,var(--e-soft))}
.enq .ens-videos{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:4px}.enq .vid-seul .ens-videos{margin-top:0}   /* V58 : le téléphone des vidéos */
.enq-libre :is(.ensemble .lib,.j-age .lib,.qr-rej figcaption,.qui-es h3){text-shadow:0 1px 3px rgba(0,0,0,.65)}
.enq .qr-rej{margin:18px 0 0;display:flex;align-items:center;gap:14px}
.enq .qr-rej[hidden]{display:none}
.enq .qr-rej canvas{width:132px;height:auto;flex:none;border-radius:8px;image-rendering:pixelated}
.enq .qr-rej figcaption{font-size:14px;line-height:1.4;color:var(--q-couleur,var(--e-soft))}
.enq .qui-es h3{margin:0 0 10px}
.enq .qui-es .tels{display:flex;flex-wrap:wrap;gap:10px}
.enq .qui-es .btn{min-height:48px}
.enq .enq-qui-l{display:flex;justify-content:flex-end;margin:0 0 6px}
.enq .enq-qui{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:999px;background:rgba(11,21,19,.55);color:#ece4d6;font:600 12.5px/1.6 Inter,system-ui,sans-serif}
.enq .enq-qui::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--q-pour,#e0b860)}
.enq .q-facile{--q-pour:#5fbf8a}
.enq .q-reflexion{--q-pour:#7aa2ec}
.enq .q-sympathique{--q-pour:#f0a24a}
.enq .enq-ailleurs .ailleurs{margin:0;padding:14px 16px;border:1.5px dashed rgba(236,228,214,.28);border-radius:14px;color:#cfc6b6;font-size:15px;text-align:center}
.enq .enq-ailleurs .row{justify-content:center;margin-top:10px}
/* V40 (Luc : « la couleur des fonds, là où il est marqué combien de joueurs, ou joueur 1 […] un encadré d'une autre couleur […] le fond de ces encadrés […] qui puisse être flou
   pour qu'on puisse lire les écritures, mais qu'on puisse deviner le manoir ») : le cadre d'un bloc : sans, plein ou flou ; son fond, son bord (k-…) */
.k-plein .enq-libre .joueur,.k-flou .enq-libre .joueur{border:1px solid var(--e-line);border-radius:16px;padding:14px 16px}
.k-plein .enq-libre :is(.ens-seul,.qr-seul),.k-flou .enq-libre :is(.ens-seul,.qr-seul){border:1px solid var(--e-line);border-radius:14px;padding:10px 14px}
.k-plein .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul){background:var(--k-fond,var(--e-bg2))!important}
.k-flou .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul){background:var(--k-voile,rgba(11,21,19,.45))!important;-webkit-backdrop-filter:blur(10px) saturate(1.15);backdrop-filter:blur(10px) saturate(1.15)}
.k-bord .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul){border-color:var(--k-bord)!important}
.k-flou:not(.k-bord) .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul){border-color:rgba(255,255,255,.16)!important}
.enq .ensemble.ens-seul{margin:0}
.enq .qr-rej.qr-seul{margin:0}
.k-sans .enq-libre .card{border-color:transparent!important;background:transparent!important;box-shadow:none!important;padding-left:0!important;padding-right:0!important}
/* V58 (Luc, 08/12 : « si par exemple je choisis blanc, il faudra bien sûr que les écritures joueur 1, joueur 2 puissent, eux, apparaître […] il faut que tu fasses des tests ») :
   un cadre au fond clair (blanc, ivoire…) : ses lettres, ses cases et ses touches deviennent sombres ; une couleur choisie dans l'atelier reste la sienne */
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul){--e-soft:#4a5550;--e-line:rgba(20,30,27,.26);color:var(--q-couleur,#17201c);text-shadow:none}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) :is(h1,h2,h3,h4,p,.lib,.note,.etiq,figcaption,.dit,.f-nom,.f-role,.f-resume,.u-hist,.u-nom,output){text-shadow:none!important}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) :is(h2,h3,h4,.f-nom,.f-resume,.u-hist,.u-nom){color:var(--q-couleur,#17201c)}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) .dit{color:var(--q-couleur,#17201c)!important}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) :is(input.prenom,input.age){color:var(--q-couleur,#17201c);border-bottom-color:rgba(20,30,27,.42)}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) :is(input.prenom,input.age)::placeholder{color:rgba(20,30,27,.6)}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) :is(.tels button:not(.on),.btn.ghost:not(.on)){color:#17201c;border-color:rgba(20,30,27,.34)}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) .nb :is(output,.moins,.plus){color:var(--q-couleur,#17201c)}
.k-clair .enq-libre :is(.card,.joueur,.ens-seul,.qr-seul) .nb :is(.moins,.plus){border-color:rgba(20,30,27,.34)}
/* V41 : la carte d'un personnage (présentation générale) ; un personnage à la fois (un à un) ; la vidéo en grand */
.enq.enq-libre .fiche{margin:0;padding:0;overflow:hidden;display:flex;flex-direction:column;cursor:pointer}
.enq-libre.edition .fiche{cursor:inherit}
.enq.enq-libre .f-photo{aspect-ratio:16/9;background:rgba(0,0,0,.25);display:grid;place-items:center;overflow:hidden;flex:none}
.enq.enq-libre .f-img{display:block;width:100%;height:100%;object-fit:cover}
.enq.enq-libre .f-init{font:700 46px/1 "Cormorant Garamond",Georgia,serif;color:var(--pc,#7cc4b0)}
.enq.enq-libre .f-txt{padding:10px 14px 14px}
.k-sans .enq-libre .fiche .f-txt{padding-left:0;padding-right:0}
.enq.enq-libre .f-nom{margin:0;font:700 22px/1.15 var(--q-police,"Cormorant Garamond",Georgia,serif);color:var(--q-couleur,#f3e6c8);border-bottom:2px solid var(--pc,transparent);padding-bottom:4px;display:inline-block}
.enq.enq-libre .f-role{margin:4px 0 0;font-size:14px;color:var(--q-couleur,var(--e-soft));opacity:.85}
.enq.enq-libre .f-resume{margin:6px 0 0;color:var(--q-couleur,#ece4d6);white-space:pre-line}
.enq.enq-libre .f-touches{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;justify-content:var(--q-justif,flex-start)}
.enq.enq-libre .f-touches .btn{min-height:38px;padding:0 14px;font-size:14px;gap:6px;border-radius:19px}
.enq.enq-libre .f-touches .btn svg{width:16px;height:16px}
.enq.enq-libre .f-ecoute.on{border-color:var(--e-warm);color:var(--e-warm)}
.enq.enq-libre .u-carte{margin:0}
.enq.enq-libre .u-nom{font-size:32px}
.enq.enq-libre .u-hist{margin:0;white-space:pre-line;color:var(--q-couleur,#ece4d6)}
.enq-libre[data-pb=u-photo],.enq-libre[data-pb=u-pion],.enq-libre[data-pb=u-video],.enq-libre[data-pb=u-nav]{padding:0}
.enq-libre[data-pb=u-photo] .u-cadre,.enq-libre[data-pb=u-pion] .u-cadre,.enq-libre[data-pb=u-video] .u-cadre{height:100%;border-radius:14px;overflow:hidden}
.enq.enq-libre .u-img{display:block;width:100%;height:100%;object-fit:cover}
.enq.enq-libre .u-fig .u-img{object-fit:contain}
/* V54 : la fiche type : chaque partie à sa place dans la carte ; la photo cadrée (le visage gardé au milieu, plus ou moins près) */
.enq.enq-libre .fiche.f-type{position:relative;display:block;height:100%;min-height:100%}
.enq.enq-libre .f-type .f-part{position:absolute;margin:0;box-sizing:border-box;min-width:0}
.enq.enq-libre .f-type .f-photo{aspect-ratio:auto;display:block;overflow:hidden}
.enq.enq-libre .f-type .f-photo .f-img,.enq.enq-libre .u-cadrage .u-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--cx,50%) var(--cy,50%);transform:scale(var(--z,1));transform-origin:var(--cx,50%) var(--cy,50%)}
.enq.enq-libre .u-cadrage{position:relative}
.enq.enq-libre .f-type .f-init{position:absolute;inset:0;display:grid;place-items:center}
.enq.enq-libre .f-type .f-role,.enq.enq-libre .f-type .f-resume{margin:0;overflow-wrap:anywhere}
.enq.enq-libre .f-type :is(.f-role,.f-resume,.f-nom-b){overflow:hidden}
.enq-libre .f-type .f-photo > .f-poignee{right:calc(3px/var(--e,1));bottom:calc(3px/var(--e,1))}
.enq.enq-libre .f-type .f-touches{margin:0;align-content:flex-start}
.enq.enq-libre .f-type .f-nom-b{line-height:1}
/* V55 : le texte d'une carte tient dans sa partie (sur le téléphone, « Écouter » était coupé en bas, la phrase aussi) : --fk le rapetisse un peu, le même pour toutes les cartes */
.enq.enq-libre .fiche.f-type{font-size:calc(16px * var(--fk,1))}
.enq.enq-libre .f-type .f-nom{font-size:1.375em}
.enq.enq-libre .f-type .f-role{font-size:.875em}
.enq.enq-libre .f-type .f-resume{font-size:1em}
.enq.enq-libre .f-type .f-touches{flex-wrap:nowrap;align-items:flex-start;gap:.5em}
.enq.enq-libre .f-type .f-touches .btn{flex:none;min-height:0;height:min(2.7em,100%);padding:0 1em;font-size:.875em;gap:.43em;border-radius:1.36em}
.enq.enq-libre .f-type .f-touches .btn svg{width:1.15em;height:1.15em}
.f-poignee,.f-bouger{display:none}
.el.choisi .enq-libre.edition .f-type .f-part{outline:calc(1px/var(--e,1)) dashed rgba(255,255,255,.55);outline-offset:calc(-1px/var(--e,1));cursor:move}
.el.choisi .enq-libre.edition .f-type .f-photo,.el.choisi .enq-libre.edition .u-cadrage{cursor:grab}
.enq-hote[data-fpart="photo"] .el.choisi .enq-libre.edition .f-part[data-part="photo"]{outline:calc(2px/var(--e,1)) solid #fff;z-index:3}
.enq-hote[data-fpart="photo"] .el.choisi .enq-libre.edition .f-part[data-part="photo"] > :is(.f-poignee,.f-bouger){display:block}
.enq-hote[data-fpart="nom"] .el.choisi .enq-libre.edition .f-part[data-part="nom"]{outline:calc(2px/var(--e,1)) solid #fff;z-index:3;overflow:visible}
.enq-hote[data-fpart="nom"] .el.choisi .enq-libre.edition .f-part[data-part="nom"] > :is(.f-poignee,.f-bouger){display:block}
.enq-hote[data-fpart="role"] .el.choisi .enq-libre.edition .f-part[data-part="role"]{outline:calc(2px/var(--e,1)) solid #fff;z-index:3;overflow:visible}
.enq-hote[data-fpart="role"] .el.choisi .enq-libre.edition .f-part[data-part="role"] > :is(.f-poignee,.f-bouger){display:block}
.enq-hote[data-fpart="resume"] .el.choisi .enq-libre.edition .f-part[data-part="resume"]{outline:calc(2px/var(--e,1)) solid #fff;z-index:3;overflow:visible}
.enq-hote[data-fpart="resume"] .el.choisi .enq-libre.edition .f-part[data-part="resume"] > :is(.f-poignee,.f-bouger){display:block}
.enq-hote[data-fpart="touches"] .el.choisi .enq-libre.edition .f-part[data-part="touches"]{outline:calc(2px/var(--e,1)) solid #fff;z-index:3;overflow:visible}
.enq-hote[data-fpart="touches"] .el.choisi .enq-libre.edition .f-part[data-part="touches"] > :is(.f-poignee,.f-bouger){display:block}
.enq-libre .f-poignee{position:absolute;right:calc(-11px/var(--e,1));bottom:calc(-11px/var(--e,1));width:calc(22px/var(--e,1));height:calc(22px/var(--e,1));border-radius:50%;background:#fff;border:calc(4px/var(--e,1)) solid #7cc4b0;cursor:nwse-resize;z-index:4;font-style:normal}
.enq-libre .f-bouger{position:absolute;left:calc(4px/var(--e,1));top:calc(4px/var(--e,1));width:calc(30px/var(--e,1));height:calc(30px/var(--e,1));border-radius:50%;background:rgba(6,16,14,.78);color:#fff;border:calc(1.5px/var(--e,1)) solid #fff;font:normal calc(17px/var(--e,1))/calc(27px/var(--e,1)) system-ui,sans-serif;text-align:center;cursor:move;z-index:4}
.enq.enq-libre .u-vid{display:block;width:100%;height:100%;object-fit:contain;background:#000;border-radius:14px}
.enq.enq-libre .u-nav{height:100%;display:flex;align-items:center;justify-content:var(--q-justif,space-between);gap:12px}
.enq.enq-libre .u-nav .btn{min-height:44px}
.enq.enq-libre .u-num{color:var(--q-couleur,var(--e-soft));font-size:14px}
.n-pol .enq-libre .f-nom{font-family:var(--n-police)!important}
.n-gras .enq-libre .f-nom{font-weight:700!important}
.n-maigre .enq-libre .f-nom{font-weight:400!important}
.n-ital .enq-libre .f-nom{font-style:italic!important}
.n-taille .enq-libre .f-nom{font-size:var(--n-taille)!important}
.n-taille .enq-libre .f-type .f-nom{font-size:calc(var(--n-taille) * var(--fk,1))!important}
.n-coul .enq-libre .f-nom{color:var(--n-couleur)!important}
/* V47 : les nouvelles parties ont leur allure : les chiffres du pavé et du code, les lettres du pendu (c-…) ; les noms des cartes et des témoignages (n-…) */
.c-pol .enq-libre :is(.o-numero,.o-dos b,.p-touche,.code-cases span,.mot .m-l,.mot .m-sig,.lettres button,.g-signe){font-family:var(--c-police)!important}
.c-gras .enq-libre :is(.o-numero,.o-dos b,.p-touche,.code-cases span,.mot .m-l,.lettres button,.g-signe){font-weight:700!important}
.c-maigre .enq-libre :is(.o-numero,.o-dos b,.p-touche,.code-cases span,.mot .m-l,.lettres button,.g-signe){font-weight:400!important}
.c-ital .enq-libre :is(.o-numero,.o-dos b,.p-touche,.code-cases span,.mot .m-l,.lettres button,.g-signe){font-style:italic!important}
.c-taille .enq-libre :is(.p-touche,.code-cases span,.mot .m-l,.mot .m-sig,.g-signe){font-size:var(--c-taille)!important}
.c-coul .enq-libre :is(.o-numero,.o-dos b,.p-touche,.code-cases span,.mot .m-l,.lettres button,.g-signe){color:var(--c-couleur)!important}
.n-pol .enq-libre :is(.c-nom,.o-qui){font-family:var(--n-police)!important}
.n-gras .enq-libre :is(.c-nom,.o-qui){font-weight:700!important}
.n-maigre .enq-libre :is(.c-nom,.o-qui){font-weight:400!important}
.n-ital .enq-libre :is(.c-nom,.o-qui){font-style:italic!important}
.n-taille .enq-libre :is(.c-nom,.o-qui){font-size:var(--n-taille)!important}
.n-coul .enq-libre :is(.c-nom,.o-qui){color:var(--n-couleur)!important}
/* V56 : le nom d'un personnage : souligné, barré, surligné ; sur sa carte, le souligné est le trait sous son nom (sa forme ; aucun : sans trait) */
.n-deco .enq-libre :is(.c-nom,.o-qui){text-decoration-line:var(--n-deco)!important;text-decoration-style:var(--n-dstyle,solid)!important;text-decoration-color:var(--n-dcoul,currentColor)!important;text-underline-offset:.16em}
.n-barre .enq-libre .f-nom{text-decoration:line-through!important}
.n-trait .enq-libre .f-nom{border-bottom-style:var(--n-trait)!important;border-bottom-width:3px!important}
.n-sans-trait .enq-libre .f-nom{border-bottom-color:transparent!important}
.n-surl .enq-libre :is(.f-nom,.c-nom,.o-qui){background:var(--n-surl)!important;color:#10140f!important;-webkit-box-decoration-break:clone;box-decoration-break:clone;padding-left:.15em;padding-right:.15em;border-radius:.15em}
.enq-grand{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:rgba(3,8,7,.9);font:16px/1.55 Inter,system-ui,sans-serif;color:#ece4d6;animation:enq-g .25s ease-out}
@keyframes enq-g{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.enq-grand{animation:none}}
.enq-grand .g-box{max-width:100%;max-height:100%;display:grid;place-items:center;overflow:auto;scrollbar-width:none}
.enq-grand .g-box::-webkit-scrollbar{display:none}
.enq-grand .g-video{display:block;max-width:min(100%,1280px);max-height:calc(100vh - 40px);border-radius:12px;background:#000;box-shadow:0 20px 60px rgba(0,0,0,.6)}
.enq-grand .g-x{position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(10,18,16,.8);color:#fff;font-size:20px;cursor:pointer}
.enq-grand .g-x:focus-visible{outline:3px solid #fff;outline-offset:3px}
.enq-grand .g-fiche{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;max-width:760px;background:#0f1d1a;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:16px}
@media (min-width:700px){.enq-grand .g-fiche{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start}}
.enq-grand .g-photo{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px}
.enq-grand h2{margin:0;font:700 30px/1.1 "Cormorant Garamond",Georgia,serif;color:#f3e6c8}
.enq-grand .g-role{margin:4px 0 0;color:#a9b3ad}
.enq-grand .g-hist{margin:10px 0 0;white-space:pre-line}
.enq-grand .g-micro{margin-top:12px;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:0 16px;border-radius:21px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#f2b766;font:500 15px Inter,system-ui,sans-serif;cursor:pointer}
.enq-grand .g-micro.on{background:#f2b766;color:#0b1513}
`;
function style(){ if(document.getElementById('enq-style')) return; const s = document.createElement('style'); s.id = 'enq-style'; s.textContent = CSS; document.head.appendChild(s); }

/* ---- petits outils de page ---- */
const clairC = c => { const v = parseInt(c.slice(1), 16); return .299*(v >> 16) + .587*((v >> 8) & 255) + .114*(v & 255) > 150; };
const TAILLE_MSG = {petite: .84, moyenne: 1, grande: 1.24};
function habiller(el, M, O, fond){   // V42 : l'allure d'un message (M : normMsg) ; fond : celui d'une autre version d'une mauvaise réponse
  if(el.classList.contains('enq-gagne') && M){ const bx = el.querySelector('.box');   // V83 : sa vidéo (en haut, en boucle, muette), sa musique (tant qu'elle est ouverte)
    if(bx && !bx.querySelector('.m-video')){ const v = M.video && O ? srcDe(O, M.video) : null; if(v && v.type === 'video' && v.src){ const z = document.createElement('video'); z.className = 'm-video'; z.src = v.src; z.muted = true; z.loop = true; z.autoplay = true; z.playsInline = true; if(v.affiche) z.poster = v.affiche; bx.prepend(z); } }
    if(M.musique && window.Sons && !el.__mus){ const src = /^[ae]:/.test(M.musique) ? M.musique : sonDe(O && O.images ? O.images[M.musique] : null); if(src){ const c = window.Sons.jouer(src, {volume: .5, boucle: true, fondu: .6}); el.__mus = c;
      const t = setInterval(() => { if(!el.isConnected){ clearInterval(t); try{ c.arreter(.6); }catch(e){} } }, 400); } } }
  const L = el.classList, s = el.style;
  [...L].filter(c => /^(m|p)-/.test(c)).forEach(c => L.remove(c));
  ['--m-police', '--m-coul', '--m-fond', '--m-image', '--m-k', '--m-deco', '--m-dstyle', '--m-dcoul'].forEach(v => s.removeProperty(v));
  if(!M) return;
  const pol = ((O && O.polices) || {})[M.police], im = M.image && O ? srcDe(O, M.image) : null, src = im ? (im.type === 'video' ? im.affiche : im.src) : '', f = HEX(fond) || M.fond;
  if(pol){ L.add('m-pol'); s.setProperty('--m-police', pol); }
  if(M.gras === true) L.add('m-gras'); else if(M.gras === false) L.add('m-fin');
  if(M.italique) L.add('m-ital');
  { const st = {simple: 'solid', double: 'double', pointille: 'dotted', tirets: 'dashed', ondule: 'wavy'}[M.souligne] || '', dl = ((st ? 'underline' : '') + (M.barre ? ' line-through' : '')).trim();   // V56
    if(dl){ L.add('m-deco'); s.setProperty('--m-deco', dl); s.setProperty('--m-dstyle', st || 'solid'); if(st && M.souligneCouleur) s.setProperty('--m-dcoul', M.souligneCouleur); } }
  if(M.couleur){ L.add('m-coul'); s.setProperty('--m-coul', M.couleur); }
  if(src && !HEX(fond)){ L.add('m-image'); s.setProperty('--m-image', `url("${String(src).replace(/["\\]/g, '')}")`); }
  else if(f){ L.add('m-fond'); s.setProperty('--m-fond', f); if(!M.couleur && clairC(f)) L.add('m-clair'); }
  s.setProperty('--m-k', TAILLE_MSG[M.taille] || 1);
  L.add('p-' + M.place);
  placerMsg(el, M);
}
/* V95 : « La fenêtre » posée dans la boîte d'une fenêtre (box) : son fond (couleur, ou image cadrée et agrandie), sa taille, ses éléments ; cle : qui la règle (l'atelier la
   reçoit quand on glisse un élément) ; dans l'atelier (calme), ses éléments se glissent ; en jouant, son son à l'ouverture, et ses touches « Fermer la fenêtre » */
function poserFen(box, F, O, cle, o){
  o = o || {}; if(!box) return;
  box.querySelectorAll(':scope > .fen-fond, :scope > .fen-el').forEach(n => n.remove()); delete box.dataset.fenCle; delete box.dataset.fenPropre;
  const s = box.style; s.removeProperty('--fen-l'); s.removeProperty('--fen-h'); box.classList.remove('fen-a', 'fen-l', 'fen-h', 'fen-c');
  if(!F) return;
  box.classList.add('fen-a'); box.dataset.fenCle = cle || ''; box.dataset.fenPropre = o.propre || '';   // V96 : l'atelier la retrouve (où poser un nouvel élément)
  if(F.l){ box.classList.add('fen-l'); s.setProperty('--fen-l', F.l + '%'); }
  if(F.h){ box.classList.add('fen-h'); s.setProperty('--fen-h', F.h + '%'); }
  const fo = F.fond, im = fo.image && O ? srcDe(O, fo.image) : null;
  if(fo.couleur || (im && im.src)){
    const d = document.createElement('div'); d.className = 'fen-fond'; d.setAttribute('aria-hidden', 'true');
    if(im && im.src){ const n = document.createElement(im.type === 'video' ? 'video' : 'img'); n.src = im.src; n.alt = '';
      if(im.type === 'video'){ n.muted = true; n.loop = true; n.autoplay = true; n.playsInline = true; if(im.affiche) n.poster = im.affiche; }
      n.style.objectPosition = fo.cx + '% ' + fo.cy + '%'; n.style.transformOrigin = fo.cx + '% ' + fo.cy + '%'; if(fo.zoom > 100) n.style.transform = 'scale(' + fo.zoom/100 + ')'; d.appendChild(n); }
    else { d.style.background = fo.couleur; if(clairC(fo.couleur)) box.classList.add('fen-c'); }
    box.prepend(d);
  }
  else if(fo.cx !== 50 || fo.cy !== 50 || fo.zoom > 100){   // V96 : l'image d'un message (son fond) : placée et agrandie, comme le fond d'une fenêtre
    const hote = box.classList.contains('enq-toast') ? box : box.closest('.enq-gagne'), u = hote && hote.classList.contains('m-image') ? hote.style.getPropertyValue('--m-image') : '';
    if(u){ const d = document.createElement('div'), n = document.createElement('div'); d.className = 'fen-fond'; d.setAttribute('aria-hidden', 'true');
      n.style.cssText = `position:absolute;inset:0;background:linear-gradient(rgba(5,12,10,.5),rgba(5,12,10,.62)),${u} ${fo.cx}% ${fo.cy}%/cover no-repeat;transform-origin:${fo.cx}% ${fo.cy}%` + (fo.zoom > 100 ? `;transform:scale(${fo.zoom/100})` : '');
      d.appendChild(n); box.prepend(d); }
  }
  const pol = (O && O.polices) || {};
  F.els.forEach(e => {
    const n = document.createElement(e.type === 'touche' ? 'button' : 'div'); n.className = 'fen-el fen-' + e.type; n.dataset.fid = e.id; n.dataset.fen = e.propre ? o.propre || cle : cle;
    n.style.left = e.x + '%'; n.style.top = e.y + '%'; n.style.width = e.l + '%'; n.style.height = e.h + '%';
    if(e.type === 'image'){ const x = e.image && O ? srcDe(O, e.image) : null;
      if(x && x.src){ const m = document.createElement(x.type === 'video' ? 'video' : 'img'); m.src = x.src; m.alt = ''; m.draggable = false; if(x.type === 'video'){ m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true; if(x.affiche) m.poster = x.affiche; } n.appendChild(m); }
      else if(o.edition) n.classList.add('fen-vide'); }
    else { if(e.type === 'touche'){ n.type = 'button'; n.classList.add('btn'); if(e.fond){ n.style.background = e.fond; n.style.color = clairC(e.fond) ? '#10140f' : '#fbf7ef'; } }
      n.textContent = e.texte; n.style.fontSize = 'calc(' + e.taille + 'px * var(--m-k,1))'; n.style.textAlign = e.align;
      if(pol[e.police]) n.style.fontFamily = pol[e.police]; if(e.couleur) n.style.color = e.couleur; if(e.gras !== null) n.style.fontWeight = e.gras ? '700' : '400'; if(e.italique) n.style.fontStyle = 'italic'; }
    box.appendChild(n);
  });
  if(o.fermer) box.querySelectorAll(':scope > .fen-touche').forEach(b => { const e = F.els.find(z => z.id === b.dataset.fid); if(e && e.fonction === 'fermer') b.onclick = o.fermer; });
  if(o.edition && O && O.quandFen) fenGlisser(box, O);
  if(!o.calme && !o.edition && F.son && window.Sons){ const src = /^[ae]:/.test(F.son) ? F.son : sonDe(O && O.images ? O.images[F.son] : null); if(src) try{ window.Sons.jouer(src, {volume: .7, boucle: false}); }catch(e){} }
}
/* V96 (« un nouveau titre se pose sur le titre de l'indice ») : un nouvel élément se pose sous ce qui est déjà dans la fenêtre (son titre, son texte, sa touche, les éléments posés),
   comme un ajout sur une page ; s'il n'y a pas la place, la fenêtre grandit : Fh (sa hauteur, en % de l'écran) et echelle (pour garder la place des éléments déjà posés) */
function placeFen(box, h, px){   // h : sa hauteur d'origine (en % de la fenêtre) ; px : sa hauteur à l'écran (un titre, un texte : selon ses lettres)
  if(!box || !box.isConnected) return null;
  const rb = box.getBoundingClientRect(), Hb = box.clientHeight; if(!Hb) return null;
  let B = 0; [...box.childNodes].forEach(n => { let r = null;   // ce qui est déjà là (un texte posé tel quel aussi : une mauvaise réponse)
    if(n.nodeType === 3){ if(!n.textContent.trim()) return; const g = document.createRange(); g.selectNodeContents(n); r = g.getBoundingClientRect(); }
    else if(n.nodeType === 1 && !n.classList.contains('fen-fond') && !n.classList.contains('env-x') && !n.hidden) r = n.getBoundingClientRect();
    if(r && r.height) B = Math.max(B, r.bottom - rb.top); });
  const gap = 8, hp = px > 0 ? px : h/100*Hb, bas = parseFloat(getComputedStyle(box).paddingBottom) || 0, r1 = v => Math.round(v*10)/10;
  if(B + gap + hp + bas <= Hb) return {y: r1((B + gap)/Hb*100), h: r1(hp/Hb*100)};
  const t = box.classList.contains('enq-toast'), par = t ? box.offsetParent || box.parentElement : box.parentElement, cs = par ? getComputedStyle(par) : null;
  const Ho = t && getComputedStyle(box).position === 'fixed' ? innerHeight : par ? par.clientHeight - (t ? 0 : (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)) : 0, N = B + gap + hp + bas;
  if(!Ho || N > Ho) return {y: r1(Math.max(0, 100 - hp/Hb*100 - 2)), h: r1(Math.min(100, hp/Hb*100)), plein: true};   // plus de place à l'écran : en bas
  return {y: r1((B + gap)/N*100), h: r1(hp/N*100), Fh: Math.min(100, Math.ceil(N/Ho*100)), echelle: Hb/N};
}
function fenGlisser(box, O){   // V95 : dans l'atelier, un élément de la fenêtre se glisse (sa place en % de la fenêtre) ; l'atelier la garde (O.quandFen)
  if(box.__fenG) return; box.__fenG = true;
  box.addEventListener('pointerdown', ev => {
    const n = ev.target.closest('.fen-el'); if(!n || !box.contains(n) || ev.button > 0) return;
    ev.preventDefault(); ev.stopImmediatePropagation();   // V96 : pas le glisser de la fenêtre entière (deplacable), pas le toucher qui ferme un message
    const r = box.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, l0 = parseFloat(n.style.left) || 0, t0 = parseFloat(n.style.top) || 0; let P = null;
    try{ n.setPointerCapture(ev.pointerId); }catch(e){}
    const bouge = e => { P = {x: Math.round((l0 + (e.clientX - x0)/Math.max(1, r.width)*100)*10)/10, y: Math.round((t0 + (e.clientY - y0)/Math.max(1, r.height)*100)*10)/10}; n.style.left = P.x + '%'; n.style.top = P.y + '%'; };
    const fin = () => { n.removeEventListener('pointermove', bouge); n.removeEventListener('pointerup', fin); n.removeEventListener('pointercancel', fin);
      if(O.quandFen) O.quandFen(n.dataset.fen, n.dataset.fid, P); };   // P vide : seulement touché (l'atelier ouvre son dossier)
    n.addEventListener('pointermove', bouge); n.addEventListener('pointerup', fin); n.addEventListener('pointercancel', fin);
  }, true);
}
function placerMsg(el, M){   // V86 : la fenêtre déplacée (en px de l'écran du jeu) ; dedans, son titre, son texte, sa touche
  const g = el.classList.contains('enq-gagne'), cible = g ? el.querySelector('.box') : el, P = (M && M.pos) || null;
  if(cible) cible.style.translate = P ? P.x + 'px ' + P.y + 'px' : '';
  if(g){ const Q = (M && M.parts) || {}; [['titre', 'h2'], ['texte', 'p'], ['bouton', '.btn']].forEach(([c, q]) => { const n = el.querySelector('.box > ' + q); if(n){ const o = Q[c]; n.style.translate = o ? o.x + 'px ' + o.y + 'px' : ''; n.dataset.mpart = c; } }); }
}
function toast(hote, t, faux, M, O, fond, k, reste, fen){   // V96 : fen {F, cle, edition} : « La fenêtre » d'une mauvaise réponse   // V38 : en haut, au centre ; un peu plus long à lire si le message est long ; « faux » : une mauvaise réponse (liseré orangé) ; V42 : M, son allure ; V62 : k, la clé de son écriture ; reste : il ne s'en va pas
  let el = hote.querySelector('.enq-toast'); if(!el){ el = document.createElement('div'); el.className = 'enq-toast'; el.setAttribute('role', 'status'); hote.appendChild(el); }
  const re = el.classList.contains('on') && !reste; el.classList.remove('on');
  habiller(el, M, O, fond);
  if(k) el.dataset.zk = k; else delete el.dataset.zk;
  el.textContent = t; el.classList.toggle('faux', !!faux);
  if(fen && fen.F){ const s0 = document.createElement('span'); s0.className = 't-txt'; s0.textContent = t; el.textContent = ''; el.appendChild(s0); }   // le texte, devant le fond de la fenêtre
  poserFen(el, fen && fen.F, O, fen ? fen.cle : '', {edition: !!(fen && fen.edition), calme: true}); if(re) void el.offsetWidth; el.classList.add('on'); clearTimeout(el._t);
  if(!reste) el._t = setTimeout(() => el.classList.remove('on'), Math.min(6500, Math.max(3200, String(t || '').length * 60)));
  if(!reste && faux){ const doc = hote.ownerDocument || document; if(el._ferme) doc.removeEventListener('pointerdown', el._ferme, true);   /* V86 (Luc : « qu'elle disparaisse, la fenêtre mauvaise réponse, dès lors que le joueur touche son écran […] pas besoin d'être synchronisé ») */
    const f = () => { clearTimeout(el._t); el.classList.remove('on'); doc.removeEventListener('pointerdown', f, true); el._ferme = null; };
    el._ferme = f; setTimeout(() => { if(el._ferme === f) doc.addEventListener('pointerdown', f, true); }, 250); }
}
function bravo(hote, titre, texte, bouton, quand, M, O, calme, attend, F, W){   // V97 : W, sa fenêtre (une petite page)   // V96 : F, « La fenêtre » de « Quand c'est trouvé »   // V86 : attend(touche) : vrai : on attend les autres téléphones (la fenêtre reste, la touche change)   // V42 : M : l'allure du message, son son, sa voix, sa vibration ; V62 : calme (l'atelier, pendant qu'on l'écrit) : sans son ni vibration, la touche ne prend pas la main
  if(!calme){ if(!M || M.son === 'petit') son('ok'); else if(M.son === 'voix') dire([titre, texte].filter(Boolean).join('. '), M.timbre);
    if(!M || M.vibrer) vib([80, 60, 160]); }
  hote.querySelectorAll('.enq-toast').forEach(x => x.classList.remove('on')); hote.querySelectorAll('.enq-gagne').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'enq-gagne';
  if(W && O && O.dessinerFen){   // V97 : la fenêtre de l'atelier, telle quelle ; sa touche « Continuer »
    const clic = b => { if(M && M.son === 'voix') taire(); if(attend && attend(b)) return; ov.remove(); quand(); };
    ov.classList.add('enq-fenp'); const box = fenPOuvrir(ov, W, O, {textes: {titre, texte, continuer: bouton}, actions: {continuer: clic, fermer: clic, valider: clic}}); hote.appendChild(ov);
    if(!calme) setTimeout(() => { const b = box.querySelector('.r-continuer') || box.querySelector('.el.touche'); if(b) b.focus({preventScroll: true}); }, 30);
    return; }
  ov.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h2${zk('reponse.gagneTitre')}>${esc(titre)}</h2>${texte ? `<p${zk('reponse.gagneTexte')}>${esc(texte)}</p>` : ''}<button class="btn" type="button"${zk('reponse.continuer')}>${esc(bouton)}</button></div>`;
  habiller(ov, M, O);
  const b0 = ov.querySelector('button');
  b0.onclick = ev => { if(M && M.son === 'voix') taire(); if(attend && attend(ev.currentTarget)) return; ov.remove(); quand(); };
  poserFen(ov.querySelector('.box'), F, O, 'bon', {edition: !!(O && O.edition), calme: !!calme || !!(O && O.edition), fermer: () => b0.click()});   // « Fermer la fenêtre » : comme sa touche
  hote.appendChild(ov); if(!calme) setTimeout(() => { const b = ov.querySelector('button'); if(b) b.focus({preventScroll: true}); }, 30);
}
/* V97 : une fenêtre faite comme une page (X.fenP), dessinée par le moteur (O.dessinerFen) dans ov ; ses touches gardent leurs noms d'avant (oui, non, note-ok) */
function fenPOuvrir(ov, W, O, x){
  const box = document.createElement('div'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); ov.appendChild(box); O.dessinerFen(box, W, x);
  [['r-oui', 'oui'], ['r-non', 'non'], ['r-ok', 'note-ok']].forEach(([a, b]) => box.querySelectorAll('.' + a).forEach(n => n.classList.add(b)));
  return box;
}
function toastFen(hote, t, W, fond, O, reste, textes, sansToucher){   // V101 : sansToucher : il ne s'en va qu'avec le temps (le message d'un piège : on continue de jouer)   // V97 : une mauvaise réponse dans sa fenêtre ; elle s'en va toute seule, ou dès qu'on touche l'écran
  hote.querySelectorAll('.enq-toast').forEach(x => { clearTimeout(x._t); x.classList.remove('on'); });
  hote.querySelectorAll('.enq-fenp-toast').forEach(x => { clearTimeout(x._t); if(x._ferme) (hote.ownerDocument || document).removeEventListener('pointerdown', x._ferme, true); x.remove(); });
  const el = document.createElement('div'); el.className = 'enq-fenp-toast'; el.setAttribute('role', 'status'); hote.appendChild(el);
  const W2 = HEX(fond) ? Object.assign({}, W, {fonds: [Object.assign({}, W.fonds[0], {couleur: fond, image: ''})].concat(W.fonds.slice(1))}) : W;   // une autre version : son fond
  const doc = hote.ownerDocument || document, fini = () => { clearTimeout(el._t); if(el._ferme) doc.removeEventListener('pointerdown', el._ferme, true); el._ferme = null; el.classList.remove('on'); setTimeout(() => el.remove(), 350); };
  O.dessinerFen(el.appendChild(document.createElement('div')), W2, {textes: textes || {texte: t}, actions: {fermer: fini, continuer: fini, valider: fini}});
  void el.offsetWidth; el.classList.add('on');
  if(!reste){ el._t = setTimeout(fini, Math.min(6500, Math.max(3200, String(t || '').length * 60)));
    const f = () => fini(); if(!sansToucher) setTimeout(() => { if(el.isConnected && el.classList.contains('on')){ el._ferme = f; doc.addEventListener('pointerdown', f, true); } }, 250); }
  return el;
}
const srcDe = (opts, id) => { const im = id && (opts.images || {})[id]; return im ? im : null; };
const aFaire = t => `<div class="enq-place a-faire"><b>📷 La photo, à faire</b>${String(t || '').trim() ? `<span>${esc(t)}</span>` : '<span>Écris ce qu’elle doit montrer, dans son dossier.</span>'}</div>`;   // V43 : dans l'atelier, une photo pas encore faite
function media(im, cls){
  if(!im || !im.src) return '';
  if(im.type === 'video') return `<video class="${cls}" muted loop playsinline autoplay preload="auto" ${im.affiche ? `poster="${esc(im.affiche)}"` : ''} src="${esc(im.src)}"></video>`;
  return `<img class="${cls}" alt="" src="${esc(im.src)}" draggable="false">`;
}

/* ---- une énigme ---- */
function rendre(hote, data0, opts0){
  style();
  let X = normaliser(data0), O = opts0 || {}, choisi = '', sol = false;
  // ce que le joueur a fait : gardé quand l'atelier change un texte
  const S = {pos: [], t: 0, pion: null, temoin: 0, qui: null, quand: null, dq: null, dh: null, ind: Math.max(0, +O.indDeja || 0), solVu: !!O.solDeja, rep: '', fin: false,   // V124.232 : les indices déjà reçus sur ce téléphone   // V83 : dq, dh : les réponses validées (qui, quand)
             barrees: new Set(), carte: null, choix: [], desig: [], justes: '', ordre: null, osel: -1, ordreR: null, tourne: new Set(), lettres: new Set(), nErr: 0, trouve: new Set(), dits: {}, mol: null, paires: {}, pSel: -1, pJustes: '', zTrouves: new Set(), vusN: {}, ecoutes: {}, vBonus: 0, repP: [],   // V47 : les cartes écartées, la carte choisie, l'ordre des cases, les lettres essayées
             gp: null, gk: 0, gbloque: false, casses: new Set(), gvus: new Set(),   // V48 : la case du joueur, le pas du gardien, les dalles cassées, celles où il a marché
             gquoi: '', rk: 0, rn: 0, rph: 'lire', rt: 0,   // V72 : la règle du moment, sa phase (lire, encore, trouble), ses secondes ; V71 : ce qui vient d'arriver sur le plateau (pris, tombe, gagne), dit aux autres téléphones
             pgGo: false, pgT: 0, pgEff: 0, pgBon: 0, pgPluriel: false, pgClav: null, pgPave: null, pgRev: 0, pgBou: 0, pgSans: 0, pgDer0: -99, pgBr: 0, pgCh: 0, pgRel: 0, pgCol: 0, collee: null, lampe: false, brume: 0};   // V106 : les compteurs des pièges   // V73 : les pièges (partis ? depuis combien de secondes, déjà effacé combien de fois…)
  let glisse = null, effT = null;
  const racine = document.createElement('div'); racine.className = 'enq'; hote.appendChild(racine);
  const boites = () => O.libre && typeof O.libre === 'object' ? O.libre : null;   // V37 : chaque bloc dans sa boîte, placée dans l'atelier comme un élément
  const zones = () => { const l = boites(); return l ? Object.values(l).filter(Boolean) : [racine]; };
  const $r = s => { for(const z of zones()){ const x = z.querySelector(s); if(x) return x; } return null; };
  const enColonne = b => !!boites() && b.clientHeight > b.clientWidth*1.15;   // V39 : un bac plus haut que large : les pions en colonne
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { const b = $r('.bacpions'); if(b && b._vert !== undefined && enColonne(b) !== b._vert) dessiner(); }) : null;
  const GESTES = [], geste = (t, f, o) => GESTES.push([t, f, o]), ecoutes = new Set();
  function ecouter(z){ if(ecoutes.has(z)) return; ecoutes.add(z); GESTES.forEach(([t, f, o]) => z.addEventListener(t, f, o)); }
  const nbP = () => X.personnages.length;
  function remettre(){   // les positions suivent le nombre d'heures et les personnages
    S.pos = X.modele === 'plan' ? X.heures.map((h, k) => { const a = S.pos[k] || {}, z = {}; X.personnages.forEach(p => { if(PIECES[a[p.id]]) z[p.id] = a[p.id]; }); return z; }) : [];
    if(X.modele === 'ordre'){ const n = nbO(); if(!S.ordre || S.ordre.length !== n){ S.ordre = melanger(n, 'o'); S.osel = -1; } if(!S.ordreR || S.ordreR.length !== n) S.ordreR = melanger(n, 'r'); }   // V69 : les vignettes, mélangées à part   // V47
    if(X.modele === 'cartes'){ const L = series(), ids = new Set(L.flatMap(z => z.C.liste.map(c => c.id))); [...S.barrees].forEach(id => { if(!ids.has(id)) S.barrees.delete(id); });   // V70 : chaque série
      S.choix = L.map(z => z.C.liste.some(c => c.id === S.choix[z.i]) ? S.choix[z.i] : null); S.desig = L.map(z => S.desig[z.i] && S.desig[z.i] === S.choix[z.i] ? S.desig[z.i] : null); }
    if(X.modele === 'grille'){ const g = X.grille;   // V48 : dans l'atelier, toujours au départ
      if(O.edition || S.gp === null || S.gp >= g.cols*g.rangs || g.murs.includes(S.gp)){ S.gp = g.depart; S.gk = 0; S.gbloque = false; S.casses.clear(); S.gvus.clear(); }
      if(S.gk >= Math.max(1, rondeG(g).length)) S.gk = 0; }
    if(X.modele !== 'plan'){ S.t = 0; S.temoin = 0; S.qui = S.quand = null; return; }   // une énigme simple : ni heures, ni personnages
    if(S.t >= X.heures.length) S.t = 0; if(S.temoin >= nbP()) S.temoin = 0;
    if(S.qui && !X.personnages.some(p => p.id === S.qui)) S.qui = null; if(S.quand !== null && S.quand >= X.heures.length) S.quand = null;
  }
  const P = () => sol ? X.solution : S.pos;   // en mode solution, on place la vraie position de chacun
  /* -- V47 : les cartes, l'ordre, le pavé de chiffres, le pendu -- */
  const nbO = () => X.ordre.sorte === 'puzzle' ? X.ordre.grille*X.ordre.grille : X.ordre.liste.length;
  function melanger(n, sel){   // un ordre mélangé : jamais le bon, et au moins la moitié des cases à déplacer ; V107 : une partie partagée : le même sur tous les téléphones
    let a = Array.from({length: n}, (v, i) => i); const R = partage() ? semence((O.partie.code || '') + ':' + (O.page || X.titre) + ':' + (O.sousK || 0) + ':' + (sel || '') + ':' + (S.tour || 0)) : Math.random;
    for(let k = 0; k < 30; k++){ for(let i = n - 1; i > 0; i--){ const j = Math.floor(R()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      if(n < 2 || a.filter((v, i) => v !== i).length >= Math.ceil(n/2)) break; }
    return a;
  }
  const image = id => { const im = srcDe(O, id); return im && im.src ? im : null; };
  const cssUrl = s => String(s).replace(/["'\\()\s]/g, c => '\\' + c);
  function series(){ return versions(X, 'cartes').map((V, i) => ({i, C: V.v, k: V.k, kr: V.kr, q: i ? V.v.question : X.reponse.question, bonne: i ? V.v.bonne : X.reponse.bonne, bouton: i ? V.v.bouton : X.reponse.bouton})); }   // V70
  function hCartes(){ return series().map(z => `<div class="c-serie" data-s="${z.i}">${hSerie(z)}</div>`).join(''); }   // V70 : chaque série, l'une sous l'autre
  function hSerie(z){
    const C = z.C, P = z.k;
    return (C.titre.trim() ? `<h2${zk(P + 'titre')}>${esc(C.titre)}</h2>` : '') + (C.aide.trim() ? `<p class="note c-aide"${zk(P + 'aide')}>${esc(C.aide)}</p>` : '') + `<div class="cartes-g">${C.liste.map((c, k) => {
      const im = image(c.photo), b = S.barrees.has(c.id);
      return `<button type="button" class="carte${b ? ' barree' : ''}" data-c="${esc(c.id)}" aria-pressed="${b}"><span class="c-img"${intS(c)}>${im ? media(im, 'c-photo') : O.edition && c.photoIdee.trim() ? '<span class="c-afaire" title="La photo, à faire">📷</span>' : `<span class="c-ini">${esc(initialeDe(c.nom))}</span>`}</span>`
        + `<span class="c-nom"${zk(P + 'liste.' + k + '.nom')}>${esc(c.nom)}</span>${c.texte.trim() ? `<span class="c-txt"${zk(P + 'liste.' + k + '.texte')}>${esc(c.texte)}</span>` : ''}<span class="c-x" aria-hidden="true"></span></button>`; }).join('')}</div>`;
  }
  const hChoixCartes = z => z.C.liste.map(c => `<button class="btn ghost t-bloc t-choix${S.choix[z.i] === c.id ? ' on' : ''}${S.barrees.has(c.id) ? ' ecartee' : ''}" type="button" data-cq="${esc(c.id)}">${esc(c.nom)}</button>`).join('');
  function hRepC(){   // V70 : une réponse par série : sa question, ses cartes, sa touche « Désigner » ; désignée (plusieurs séries) : « ✓ Réponse enregistrée »
    const L = series(), pl = L.length > 1;
    return `<div class="c-reps">` + L.map(z => { const fait = pl && !!S.desig[z.i] && S.desig[z.i] === S.choix[z.i];
      return `<div class="card choix c-rep${fait ? ' fait' : ''}" data-s="${z.i}"><h3${zk(z.kr + 'question')}>${esc(z.q)}</h3><div class="row cq">${hChoixCartes(z)}</div>`
        + `<div class="row"><button class="btn full designer t-bloc" type="button"${S.choix[z.i] && !fait ? '' : ' disabled'}${zk(z.kr + 'bouton')}>${esc(z.bouton)}</button></div>`
        + (fait ? `<p class="note c-enreg">${esc(X.astuces.enregistre)}</p>` : '') + '</div>'; }).join('') + (pl ? `<p class="note c-etat" aria-live="polite"${zk('reponse.justes')}></p>` : '') + '</div>';
  }
  function majRepC(){ zones().forEach(z => z.querySelectorAll('.c-reps').forEach(r => { r.outerHTML = hRepC(); }));
    const e = $r('.c-reps .c-etat'); if(e && S.justes) e.textContent = S.justes; }
  function enAttente(b){ b.textContent = X.reponse.attendre || ATTENDRE0; b.setAttribute('data-zk', 'reponse.attendre'); b.classList.add('attend'); b.disabled = true; }   // V86
  function deplacable(el, k){   /* V86 (Luc : « positionner l'ensemble, aussi bien la fenêtre pop-up depuis la page centrale que les éléments qui sont dans la fenêtre pop-up ») : dans l'atelier,
     on glisse la fenêtre (son fond) ou, dedans, son titre, son texte, sa touche ; l'atelier garde la place (O.quandMsg) */
    if(!el || el.__dep) return; el.__dep = true; el.classList.add('m-dep');
    el.addEventListener('pointerdown', e => {
      if(e.target.closest('.fen-el')) return;   // V96 : un élément de « La fenêtre » se glisse seul (fenGlisser)
      const part = e.target.closest('[data-mpart]'), box = el.classList.contains('enq-gagne') ? el.querySelector('.box') : el;
      if(!box || !box.contains(e.target)) return; e.preventDefault(); e.stopPropagation();
      const M = X.messages[k], cle = part ? part.dataset.mpart : '', P0 = (cle ? (M.parts || {})[cle] : M.pos) || {x: 0, y: 0}, cible = part || box, x0 = e.clientX, y0 = e.clientY; let P = P0;
      try{ cible.setPointerCapture(e.pointerId); }catch(er){}
      const bouge = ev => { P = {x: Math.round(P0.x + ev.clientX - x0), y: Math.round(P0.y + ev.clientY - y0)}; cible.style.translate = P.x + 'px ' + P.y + 'px'; };
      const fin = () => { cible.removeEventListener('pointermove', bouge); cible.removeEventListener('pointerup', fin); cible.removeEventListener('pointercancel', fin);
        if(P === P0) return; if(cle){ M.parts = Object.assign({}, M.parts, {[cle]: P}); } else M.pos = P; if(O.quandMsg) O.quandMsg(k, cle, P); };
      cible.addEventListener('pointermove', bouge); cible.addEventListener('pointerup', fin); cible.addEventListener('pointercancel', fin);
    }, true);
  }
  function pasRep(calme){   // V98 : une réponse trouvée ailleurs, d'autres manquent : sa fenêtre (seulement si elle a été faite dans l'atelier)
    const W = X.fenP && X.fenP.pasrep; if(!W || !O.dessinerFen || S.fin) return; hote.querySelectorAll('.enq-gagne').forEach(x => x.remove());
    const ov = document.createElement('div'); ov.className = 'enq-gagne enq-attente enq-pasrep enq-fenp'; const M = X.messages.attente, fermerP = () => ov.remove();
    fenPOuvrir(ov, W, O, {actions: {fermer: fermerP, continuer: fermerP, valider: fermerP}}); hote.appendChild(ov);
    if(!calme){ if(M.son === 'petit') son('ok'); if(M.vibrer) vib(40); }
  }
  function restants(){   // V106 : combien restent à trouver ({n}) sur combien ({t}) : les séries de cartes, ou les énigmes et réponses de la page
    if(X.modele === 'cartes'){ const L = series(); if(L.length > 1) return [L.filter(z => !S.desig[z.i]).length, L.length]; }
    const L = aTrouver(); return [L.filter(z => !donnee(z)).length, L.length]; }
  /* V118.4 (Luc, 17/12 : « Quand je résous une énigme sur les deux, il me dit de continuer de résoudre l'énigme que j'ai déjà réalisée, alors qu'il ne me dit pas de poursuivre l'autre ») :
     {reste} : le nom de ce qui reste à donner (sa question, sinon son titre) */
  const nomR = k => { const pr = (x, d) => String(x || '').trim() || d; if(!k) return pr(X.reponse && X.reponse.question, pr(X.titre, 'l’autre énigme'));
    const r = (X.plus && X.plus.reponses || [])[k - 1] || {}; return pr(r.question, pr(r.nom, pr(r.enq && r.enq.reponse && r.enq.reponse.question, pr(r.enq && r.enq.titre, 'l’autre énigme')))); };
  const resteNoms = () => { if(X.modele === 'cartes'){ const L = series(); if(L.length > 1) return L.filter(z => !S.desig[z.i]).map(z => '« ' + String(z.question || z.titre || '').trim() + ' »').join(', '); }
    return aTrouver().filter(z => !donnee(z)).map(z => '« ' + nomR(z).replace(/[\s?.!:]+$/, '') + ' »').join(', '); };
  function motsAttente(ov){   // V106 : {n} et {t} dans la fenêtre « En attente » ; en mode « toutes », son texte à elle (on ne dit pas si c'est juste)
    const R = X.reponse, [n, t] = restants(), sub = v => String(v).replace(/\{n\}/g, n).replace(/\{t\}/g, t).replace(/\{reste\}/g, resteNoms()), T = toutes() && typeof R.attenteT === 'string' ? R.attenteT : null;
    const w = document.createTreeWalker(ov, NodeFilter.SHOW_TEXT); const L = []; while(w.nextNode()) L.push(w.currentNode);
    L.forEach(z => { let v = z.nodeValue; if(T && R.attente.trim() && v.trim() === R.attente.trim()) v = T; if(/\{(n|t|reste)\}/.test(v) || v !== z.nodeValue) z.nodeValue = sub(v); }); }
  function attendre(calme){   // V70 : la fenêtre « En attente » : une réponse désignée attend celles des autres séries
    const R = X.reponse; hote.querySelectorAll('.enq-gagne').forEach(x => x.remove());
    const ov = document.createElement('div'); ov.className = 'enq-gagne enq-attente';
    const W = X.fenP && X.fenP.attente;
    if(W && O.dessinerFen){ const M = X.messages.attente, fermerA = () => { if(M.son === 'voix') taire(); ov.remove(); };   // V97 : sa fenêtre
      ov.classList.add('enq-fenp'); const box = fenPOuvrir(ov, W, O, {actions: {fermer: fermerA, continuer: fermerA, valider: fermerA}}); if(!O.edition || !calme) motsAttente(ov); hote.appendChild(ov);
      if(!calme){ if(M.son === 'petit') son('ok'); else if(M.son === 'voix') dire([R.attenteTitre, R.attente].filter(Boolean).join('. '), M.timbre); if(M.vibrer) vib(40);
        setTimeout(() => { const b = box.querySelector('.el.touche'); if(b) b.focus({preventScroll: true}); }, 30); }
      return; }
    ov.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h2${zk('reponse.attenteTitre')}>${esc(R.attenteTitre)}</h2>${R.attente.trim() ? `<p${zk('reponse.attente')}>${esc(R.attente)}</p>` : ''}<button class="btn" type="button"${zk('reponse.attenteBouton')}>${esc(R.attenteBouton)}</button></div>`;
    if(!O.edition || !calme) motsAttente(ov);   // V106 : « Encore 2 à trouver » (dans l'atelier, pendant qu'on l'écrit : {n} reste visible)
    habiller(ov, X.messages.attente, O);
    const fermerA = () => { if(X.messages.attente.son === 'voix') taire(); ov.remove(); };
    ov.querySelector('button').onclick = fermerA;
    poserFen(ov.querySelector('.box'), X.fenetres.attente, O, 'attente', {edition: O.edition, calme: !!calme || O.edition, fermer: fermerA});   // V96 : « La fenêtre » d'« En attente »
    hote.appendChild(ov);
    if(!calme){ const M = X.messages.attente; if(M.son === 'petit') son('ok'); else if(M.son === 'voix') dire([R.attenteTitre, R.attente].filter(Boolean).join('. '), M.timbre); if(M.vibrer) vib(40);
      setTimeout(() => { const b = ov.querySelector('button'); if(b) b.focus({preventScroll: true}); }, 30); }
  }
  /* V83 (Luc, 09/12 : « qui a cassé le vase et à quelle heure ? Il fallait qu'il y ait 2 cases de réponse […] réponse 1, réponse 2. Et quand la réponse 1 était validée, il fallait marquer
     réponse enregistrée en attente de la réponse de la seconde question avec une fenêtre pop-up […] Et quand les deux sont bonnes, ça valide ») : le plan : « Qui ? » et « À quelle heure ? »,
     chacune sa touche (et chacune peut aller sur son téléphone : reponse.qui, reponse.quand) ; à plusieurs, par le serveur (« geste » {k: 'rep'}) : tous les téléphones savent les deux */
  function validerPart(part){
    const v = part === 'qui' ? S.qui : S.quand; if(S.fin || v === null || v === '' || O.edition) return;
    if(O.direct && O.direct({t: 'geste', g: {k: 'rep', part, v}})){ vib(8); return; }   // il revient par le serveur, à tous (celui-ci aussi)
    recuPart(part, v, true);
  }
  function recuPart(part, v, ici){
    if(S.fin) return; if(part === 'qui'){ if(!X.personnages.some(p => p.id === v)) return; S.dq = v; } else { if(!Number.isInteger(v) || v < 0 || v >= X.heures.length) return; S.dh = v; }
    if(S.dq === null || S.dh === null){ majChoix(); if(ici) attendre(); return; }
    const r = X.reponse, a = S.dq, h = S.dh; S.dq = S.dh = null; majChoix();
    if(a === r.qui && h === r.quand){ gagne(r.gagneTitre, r.gagneTexte); return; }
    rate(a === r.qui ? r.fauxHeure : h === r.quand ? r.fauxQui : null, a === r.qui ? 'reponse.fauxHeure' : h === r.quand ? 'reponse.fauxQui' : '');
  }
  function designer(i){   // V70 : la touche « Désigner » d'une série
    if(S.fin || !S.choix[i]) return; const L = series();
    if(L.length < 2 && (O.donneSous || toutes()) && donner(0, S.choix[0] === X.reponse.bonne)) return;   // V118.4
    if(L.length < 2){ if(S.choix[0] === X.reponse.bonne) gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); else { rate(null); partager('faux'); } return; }   // une seule série : comme avant
    S.desig[i] = S.choix[i]; S.justes = '';
    if(L.some(z => !S.desig[z.i])){ majRepC(); attendre(); partager(); return; }
    const n = L.filter(z => S.desig[z.i] === z.bonne).length;
    if(n === L.length){ majRepC(); gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); return; }
    S.desig = []; S.justes = X.reponse.justes.replace('{n}', n).replace('{t}', L.length); majRepC(); rate(null); partager('faux');   // toutes désignées, pas toutes justes : on désigne à nouveau
  }
  function tuile(i, pos){
    const R = X.ordre, sel = S.osel === pos && !O.edition ? ' sel' : '';
    if(R.sorte === 'puzzle'){
      const g = R.grille, im = image(R.photo), cx = i % g, cy = Math.floor(i/g), z = Math.max(1, (+R.iz || 100)/100), f = 1/z;   // V89 : agrandie, la partie choisie (ix, iy) seulement
      const ox = (R.ix == null ? 50 : +R.ix)/100*(1 - f), oy = (R.iy == null ? 50 : +R.iy)/100*(1 - f), po = (o, c) => { const L = o + c*f/g, k = 1 - f/g; return k > 0 ? +(L/k*100).toFixed(3) : 0; };
      const st = im && im.type !== 'video' ? `background-image:url("${cssUrl(im.src)}");background-size:${+(g*z*100).toFixed(2)}% ${+(g*z*100).toFixed(2)}%;background-position:${po(ox, cx)}% ${po(oy, cy)}%` : '';
      return `<button type="button" class="tuile${sel}" data-p="${pos}" data-i="${i}" aria-label="Morceau ${pos + 1}"${st ? ` style="${esc(st)}"` : ''}>${st ? '' : `<span class="o-num">${i + 1}</span>`}</button>`;
    }
    const e = R.liste[i], ph = image(e.photo), rp = repO(), nb = rp && R.numeros;   // V69 : avec « La réponse », chaque case garde sa place et montre son numéro (une photo : au dos)
    const num = !rp ? `<span class="o-pos">${pos + 1}</span>` : nb && (!['images', 'bd'].includes(R.sorte) || O.edition) ? `<span class="o-numero" title="Son numéro">${e.num}</span>` : '';
    if(R.sorte === 'textes' || R.sorte === 'videos'){   // V61 : un témoignage, écrit, enregistré (un son) ou filmé (une vidéo) ; ce qui est écrit peut être caché au joueur
      const en = image(e.enreg), vid = R.sorte === 'videos' && en && en.type === 'video', ecrit = e.texte.trim() && (!e.sansTexte || O.edition || !(vid || sonDe(en)));   // caché seulement s'il y a l'enregistrement
      const corps = `<span class="o-corps">${e.qui.trim() ? `<b class="o-qui"${zk('ordre.liste.' + i + '.qui')}>${esc(e.qui)}</b>` : ''}${ecrit ? `<span class="o-txt${e.sansTexte && O.edition ? ' o-cache' : ''}"${zk('ordre.liste.' + i + '.texte')}>${esc(e.texte)}</span>` : e.qui.trim() ? '' : `<span class="o-txt o-sans" aria-hidden="true">${R.sorte === 'videos' ? '▶' : '🔊'}</span>`}</span>`;
      if(R.sorte === 'videos'){
        const af = vid ? (en.affiche ? `<img class="o-photo" alt="" src="${esc(en.affiche)}" draggable="false">` : `<video class="o-photo" muted playsinline preload="metadata" src="${esc(en.src)}#t=0.5"></video>`)
          : O.edition && e.enregIdee.trim() ? '<span class="c-afaire" title="La vidéo, à faire">🎬</span>' : '';
        return `<div class="o-case o-vcase"><button type="button" class="tuile${sel}" data-p="${pos}" data-i="${i}">${num}<span class="o-img">${af}</span>${corps}</button>`
          + (vid ? `<span class="o-vplay"><button type="button" class="o-voir" data-voir-o="${i}" aria-label="Regarder${e.qui.trim() ? ' ' + esc(e.qui) : ''}">▶</button></span>`
            : peutParler && e.texte.trim() ? `<span class="o-vplay"><button type="button" class="micro o-dire" data-dire="${i}" aria-label="Écouter" aria-pressed="false">${MICRO}</button></span>` : '') + '</div>';
      }
      return `<div class="o-case"><button type="button" class="tuile${sel}" data-p="${pos}" data-i="${i}">${num}${corps}</button>`
        + (sonDe(en) || (peutParler && e.texte.trim()) ? `<button type="button" class="micro o-dire" data-dire="${i}" aria-label="Écouter${e.qui.trim() ? ' ' + esc(e.qui) : ''}" aria-pressed="false">${MICRO}</button>` : '') + '</div>';
    }
    const bd = R.sorte === 'bd', bul = bd && e.bulle.trim() ? `<span class="o-bulle c-${e.coin}"${zk('ordre.liste.' + i + '.bulle')}>${e.bulleQui.trim() ? `<b>${esc(e.bulleQui)} :</b> ` : ''}${esc(e.bulle)}</span>` : '';   // V106 : la bulle, posée par le jeu
    const dedans = `<span class="o-img"${ph ? intS(e) : ''}>${ph ? media(ph, 'o-photo') : O.edition && e.photoIdee.trim() ? '<span class="c-afaire" title="L’image, à faire">📷</span>' : bd ? `<span class="o-bd-vide">${esc(e.photoIdee || e.texte || '…')}</span>` : ''}${bul}</span>${e.texte.trim() ? `<span class="o-txt"${zk('ordre.liste.' + i + '.texte')}>${esc(e.texte)}</span>` : ''}`;
    if(nb && !O.edition){ const t = S.tourne.has(i);   // V69 (Luc : « Quand on clique sur la photo, elle fait un tour et on voit son numéro ») : son numéro au dos
      return `<button type="button" class="tuile o-flip${t ? ' tourne' : ''}" data-p="${pos}" data-i="${i}" aria-pressed="${t}" aria-label="${t ? 'Numéro ' + e.num : 'Retourner la photo'}"><span class="o-face">${dedans}</span><span class="o-dos" aria-hidden="true"><b>${e.num}</b></span></button>`; }
    return `<button type="button" class="tuile${sel}" data-p="${pos}" data-i="${i}">${num}${dedans}</button>`;
  }
  const tuileR = (i, pos) => tuile(i, pos).replace(/^<(\w+)/, '<$1 data-rep="ordre.' + i + '"');   // V79 : chaque case, sa clé (répartir)
  const ordreVu = () => O.edition ? Array.from({length: nbO()}, (v, i) => i) : S.ordre;   // dans l'atelier : le bon ordre
  const repO = () => X.modele === 'ordre' && X.ordre.sorte !== 'puzzle' && X.blocs.some(b => b.id === 'reponse' && !b.cache) && (!boites() || !!boites().reponse);   // V99 : une page sans la boîte de « La réponse » (un jeu semé tel quel) : les cases se rangent comme avant   // V69 : « La réponse » est sur la page
  const codeO = () => X.ordre.liste.map(e => e.num).join('');   // V69 : la bonne réponse : les numéros des cases, dans l'ordre
  const ordreVuR = () => O.edition ? Array.from({length: nbO()}, (v, i) => i) : S.ordreR;
  const DESSIN_O = (k, son) => `<svg class="o-dessin" viewBox="0 0 64 36" aria-hidden="true"><rect width="64" height="36" fill="hsl(${(k*67 + 24) % 360} 34% 27%)"/>` + (son
    ? '<path d="M20 14h5l7-6v20l-7-6h-5z" fill="#fff" fill-opacity=".92"/><path d="M36.5 12.5a7.5 7.5 0 0 1 0 11M40.5 9a12.5 12.5 0 0 1 0 18" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round"/>'
    : '<circle cx="32" cy="18" r="10" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2"/><path d="M29 13.5v9l8-4.5z" fill="#fff"/>') + '</svg>';
  function vignette(i, pos){   // V69 : une petite vignette à glisser : la photo, l'image de la vidéo, ou un dessin avec un haut-parleur pour un son
    const R = X.ordre, e = R.liste[i], en = image(e.enreg), ph = image(e.photo), vid = R.sorte === 'videos' && en && en.type === 'video', son = R.sorte === 'textes';
    if(!O.edition && ['images', 'bd'].includes(R.sorte) && !aMoi('ordre', i))   // V106 : une image répartie sur un autre téléphone : sa vignette ne la montre pas ici (on se la décrit)
      return `<button type="button" class="tuile o-vt o-vcache" data-p="${pos}" data-i="${i}" aria-label="Vignette ${pos + 1} (sur un autre téléphone)"><span class="o-img"><span class="o-vq" aria-hidden="true">📱</span></span></button>`;
    const im = vid ? (en.affiche ? `<img class="o-photo" alt="" src="${esc(en.affiche)}" draggable="false">` : `<video class="o-photo" muted playsinline preload="metadata" src="${esc(en.src)}#t=0.5"></video>`)
      : ph ? media(ph, 'o-photo') : son || R.sorte === 'videos' ? DESSIN_O(i, son) : O.edition && e.photoIdee.trim() ? '<span class="c-afaire" title="L’image, à faire">📷</span>' : '';
    const nom = e.qui.trim() || (['images', 'bd'].includes(R.sorte) && !ph && !e.bulle.trim() ? e.texte.trim() : '');
    return `<button type="button" class="tuile o-vt" data-p="${pos}" data-i="${i}" aria-label="${esc(nom || 'Vignette ' + (pos + 1))}"><span class="o-img"${ph && !vid ? intS(e) : ''}>${im}</span>`
      + (son && ph ? '<span class="o-hp" aria-hidden="true">🔊</span>' : vid ? '<span class="o-hp" aria-hidden="true">▶</span>' : '') + (nom ? `<span class="o-vnom">${esc(nom)}</span>` : '') + '</button>';
  }
  function hRepO(){   // V69 : « La réponse » : les numéros sur un pavé (comme le code de l'alarme), ou les vignettes à glisser
    const R = X.ordre, Q = X.reponse; if(R.sorte === 'puzzle') return '';
    const q = Q.question.trim() ? `<h3${zk('reponse.question')}>${esc(Q.question)}</h3>` : '';
    if(Q.mode === 'numeros') return `<div class="card choix code o-code" tabindex="-1">${q}${hPave()}<p class="note o-etat" aria-live="polite"${zk('ordre.bien')}></p></div>`;
    return `<div class="card choix o-vrep">${q}<div class="ordre-g o-vign o-v${R.sorte}${O.edition ? ' fixe' : ''}"${O.edition ? ' title="Dans l’atelier : le bon ordre. Le joueur reçoit les vignettes mélangées."' : ''}>${ordreVuR().map(vignette).join('')}</div>`
      + `<div class="row"><button type="button" class="btn full verifier-o t-bloc"${zk('reponse.bouton')}>${esc(Q.bouton)}</button></div><p class="note o-etat" aria-live="polite"${zk('ordre.bien')}></p></div>`;
  }
  function hOrdre(){
    const R = X.ordre, pz = R.sorte === 'puzzle', rp = repO();   // V69 : avec « La réponse », les cases ne se rangent plus : la touche est dans la réponse
    // V62 : dans l'atelier aussi, ce qui est écrit sous le titre (sa mise en page se voit) ; « le bon ordre » se dit au survol
    return (R.titre.trim() ? `<h2${zk('ordre.titre')}>${esc(R.titre)}</h2>` : '') + (R.aide.trim() ? `<p class="note o-aide"${zk('ordre.aide')}>${esc(R.aide)}</p>` : '')
      + `<div class="ordre-g o-${R.sorte}${O.edition || rp ? ' fixe' : ''}${rp ? ' o-rep' + (R.numeros ? '' : ' o-sansnum') : ''}"${pz ? ` style="--o-cols:${R.grille}"` : ''}${O.edition ? ' title="Dans l’atelier : le bon ordre. Le joueur reçoit les cases mélangées."' : ''}>${ordreVu().map((i, pos) => rp && !aMoi('ordre', i) ? '' : tuileR(i, pos)).join('')}</div>`
      + (pz || rp ? '' : `<div class="row"><button type="button" class="btn verifier-o t-bloc"${zk('ordre.verifier')}>${esc(R.verifier)}</button></div><p class="note o-etat" aria-live="polite"${zk('ordre.bien')}></p>`);
  }
  const indF = k => X.indicesF[k] || normIndiceF(null);   // V95 : ce que montre l'indice k (texte, image, vidéo) et sa fenêtre
  const indMedia = k => { const W = X.fenP && X.fenP.indices[k]; if(W){ const e = W.elements.find(z => z.type === 'image' && z.image); return e ? image(e.image) : null; }   // V97 : l'image posée dans sa fenêtre
    const z = indF(k), id = z.sorte === 'image' ? z.image : z.sorte === 'video' ? z.video : ''; return id ? image(id) : null; };
  const indSon = k => { const z = indF(k); return z.sorte === 'son' && (!!String(z.son.texte || '').trim() || !!sonDe(image(z.son.enreg))) ? z.son : null; };   // V118.1 : l'indice qu'on écoute
  const indPlein = k => !!String(X.indices[k] || '').trim() || !!indMedia(k) || !!indSon(k);
  const indicesL = () => X.indices.map((t, k) => [t, k]).filter(([t, k]) => indPlein(k));   // V62 : [l'indice, son rang dans l'atelier] ; V95 : une image ou une vidéo seule compte aussi
  function majOrdre(){ const g = $r('.ordre-g:not(.o-vign)'); if(g) g.innerHTML = ordreVu().map((i, pos) => repO() && !aMoi('ordre', i) ? '' : tuileR(i, pos)).join(''); const v = $r('.o-vign'); if(v) v.innerHTML = ordreVuR().map(vignette).join('');   // V69 : les vignettes aussi
    zones().forEach(z => z.querySelectorAll('.o-etat').forEach(e => { e.textContent = ''; })); }
  const longCode = () => { if(X.modele === 'ordre') return nbO();   // V69 : une case par image
    const n = Math.max(0, ...X.reponse.acceptes.map(a => String(a).replace(/\D/g, '')).filter(Boolean).map(a => a.length)); return Math.max(1, Math.min(MAXI_CODE, n || 4)); };   // V106 : la plus longue des réponses acceptées (12 chiffres au plus) ; une plus courte se valide avec la touche
  const hCases = () => Array.from({length: longCode()}, (v, k) => `<span class="${k === S.rep.length ? 'ici' : ''}">${esc(S.rep[k] || '')}</span>`).join('');
  const PAVE0 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'vide'];
  const paveK = () => { if(!S.pgPave) return PAVE0; const d = [...S.pgPave]; return PAVE0.map(k => /^\d$/.test(k) ? d.shift() : k); };   // V73 : les chiffres mélangés (un piège)
  const hPave = () => `<div class="code-cases" aria-live="polite">${hCases()}</div><div class="pave">${paveK().map(k => k === 'vide' ? '<span></span>'
    : `<button type="button" class="p-touche${S.collee && S.collee.k === k ? ' collee' : ''}" data-pk="${k}"${k === 'del' ? ' aria-label="Effacer"' : ''}${S.collee && S.collee.k === k ? ' disabled' : ''}>${k === 'del' ? '⌫' : k}</button>`).join('')}</div>`
    + `<div class="row"><button class="btn full valider t-bloc" type="button"${zk('reponse.bouton')}>${esc(X.reponse.bouton)}</button></div>`;
  const motBase = () => (X.reponse.acceptes.find(s => s.trim()) || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const motPendu = () => motBase() + (S.pgPluriel ? 'S' : '');   // V73 : le piège du pluriel : un S de plus au bout
  function svgPendu(err, n){
    const k = Math.min(10, Math.round(err*10/n)), T = ['<path d="M8 112H72"/>', '<path d="M24 112V8"/>', '<path d="M24 8H76"/>', '<path d="M24 30L46 8"/>', '<path d="M76 8V24"/>',
      '<circle cx="76" cy="33" r="9"/>', '<path d="M76 42V72"/>', '<path d="M76 50L63 62"/>', '<path d="M76 50L89 62"/>', '<path d="M76 72L66 93M76 72L86 93"/>'];
    return `<svg class="potence" viewBox="0 0 100 118" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><g opacity=".14">${T.slice(k).join('')}</g>${T.slice(0, k).join('')}</g></svg>`;   // ce qui reste à dessiner, en très pâle
  }
  function hPendu(){
    const mot = motPendu(), L = S.lettres, n = X.reponse.essais;
    const m = '<span class="m-w">' + [...mot].map((ch, i) => /[A-Z]/.test(ch) ? `<span class="m-l${S.pgPluriel && i === mot.length - 1 ? ' m-pl' : ''}">${L.has(ch) ? ch : ''}</span>` : ch === ' ' ? '</span><span class="m-esp"></span><span class="m-w">' : `<span class="m-sig">${esc(ch)}</span>`).join('') + '</span>';   // V121 (Luc : « j'en compte 4 ») : un mot ne se coupe jamais au bout de la ligne
    const col = S.collee && S.collee.k;   // V106 : la touche collée
    return `<div class="card choix pendu${X.reponse.dessin === 'serie' ? ' p-serie' : ''}" tabindex="-1"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3><div class="p-haut">${hDessin(n)}<p class="mot" aria-live="polite">${m}</p></div>`
      + `<div class="lettres">${(S.pgClav || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).map(ch => `<button type="button" class="${L.has(ch) ? (mot.includes(ch) ? 'bon' : 'rate') : ''}${col === ch ? ' collee' : ''}" data-l="${ch}"${L.has(ch) || S.fin || col === ch ? ' disabled' : ''}>${ch}</button>`).join('')}</div></div>`;
  }
  /* V106 (5.3) : le dessin : la potence, ou l'image k de la série (k = erreurs × (N − 1) / erreurs permises ; toutes chargées d'avance, en fondu) ; une image manquante : la potence ;
     la pastille « Plus que N erreurs », sur l'image, en haut à droite */
  const serieIms = () => X.reponse.serie.images.map(z => z.image ? image(z.image) : null);
  const serieSty = z => { const cx = z.cx == null ? 50 : z.cx, cy = z.cy == null ? 50 : z.cy, zm = (z.zoom || 100)/100;   // V123.33 : sa taille intérieure, son cadrage
    return ` style="object-position:${cx}% ${cy}%;transform-origin:${cx}% ${cy}%${zm !== 1 ? `;transform:scale(${zm})` : ''}"`; };
  function hDessin(n){
    const R = X.reponse, reste = Math.max(0, n - S.nErr), t = reste === 0 ? R.reste0 : reste === 1 ? R.reste1 : R.reste, cle = reste === 0 ? 'reponse.reste0' : reste === 1 ? 'reponse.reste1' : 'reponse.reste';
    const past = (String(t).trim() ? `<span class="p-reste${reste <= 1 ? ' fort' : ''}"${zk(cle)}>${esc(String(t).replace('{n}', reste))}</span>` : '') + hSab();   // V107 : et le sablier
    if(R.dessin !== 'serie') return `<div class="p-dessin">${svgPendu(S.nErr, n)}${past}</div>`;
    const L = serieIms(), N = L.length, vu = R.serie.vue, k = N ? (O.edition && vu >= 0 && vu < N ? vu : Math.min(N - 1, Math.round(S.nErr*(N - 1)/n))) : 0;   // V123.33 : dans l'atelier, l'image choisie à droite
    if(!N || !L[k]) return `<div class="p-dessin p-dessin-s${O.edition ? ' p-afaire' : ''}">${O.edition ? `<span class="c-afaire" title="L’image ${k + 1} de la série, à faire">📷 ${k + 1}/${Math.max(N, n + 1)}</span>` : svgPendu(S.nErr, n)}${past}</div>`;
    const pa = R.serie.pastille, pst = pa ? past.replace('<span class="p-reste', `<span style="left:${pa.x}%;top:${pa.y}%;right:auto;transform:translate(-50%,-50%)" class="p-reste`) : past;   // V123.33 : la pastille où Luc l'a mise
    return `<div class="p-dessin p-dessin-s">${L.map((im, i) => im ? `<img class="p-im${i === k ? ' on' : ''}" alt=""${serieSty(R.serie.images[i] || {})} src="${esc(im.type === 'video' && im.affiche ? im.affiche : im.src)}" draggable="false">` : '').join('')}${pst}</div>`;
  }
  function majDessin(){ const n = X.reponse.essais; zones().forEach(z => z.querySelectorAll('.p-dessin').forEach(d => { d.outerHTML = hDessin(n); })); }
  /* V107 : le sablier (en haut à gauche de l'image) : il se vide avec le temps ; dans l'atelier, il est plein (et son texte s'écrit) */
  const sabTemps = () => X.modele === 'simple' && X.reponse.dessin === 'serie' && X.reponse.serie.avance === 'temps';
  const sabTot = () => sabTemps() ? X.reponse.serie.secondes : sorteP(X) === 'lettres' && pgOn('chrono') ? X.pieges.chrono.secondes : 0;
  function sabReste(){ const tot = sabTot(); if(!tot || O.edition || !S.pgGo) return tot;
    return Math.max(0, Math.min(tot, sabTemps() ? tot - (S.pgT % tot) : tot - (S.pgT - S.pgBon))); }
  function hSab(){ const tot = sabTot(); if(!tot) return ''; const r = sabReste(), f = r/tot, t = String(X.reponse.sablier == null ? SABLIER0 : X.reponse.sablier);
    const h = Math.round(9*f), b = 9 - h;   // le sable du haut, celui du bas
    return `<span class="p-sab${r <= 5 && !O.edition ? ' fort' : ''}" role="timer" aria-label="${r} s"><svg class="sab-ic" viewBox="0 0 16 24" aria-hidden="true"><path d="M2 1h12M2 23h12M3 1c0 6 5 8 5 11 0-3 5-5 5-11M3 23c0-6 5-8 5-11 0 3 5 5 5 11" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`
      + (h ? `<path d="M${8 - h*.55} ${11 - h} h${h*1.1} L8 11.5 Z" fill="#f3d77e"/>` : '') + (b ? `<path d="M${8 - b*.6} 22.3 h${b*1.2} L8 ${22.3 - b*1.1} Z" fill="#f3d77e"/>` : '') + `</svg>`
      + (t.trim() ? `<span class="sab-t"${zk('reponse.sablier')}>${esc(t.replace(/\{s\}/g, r))}</span>` : '') + '</span>'; }
  function majSab(){ if(!sabTot()) return; zones().forEach(z => z.querySelectorAll('.p-sab').forEach(n => { n.outerHTML = hSab(); })); }
  /* V107 (étape 3 du plan, Luc : jouer ensemble) : à plusieurs téléphones, une seule partie pour le pendu, le pavé, les cartes et l'ordre : chaque lettre jouée, chiffre tapé,
     carte écartée, cases échangées part à tous (« geste » {k: 'st', s : l'état, ev : ce qui vient d'arriver}) ; le serveur garde le dernier état (un téléphone rechargé le retrouve).
     Les pièges qui changent l'état ne jouent que sur un téléphone (le plus petit numéro présent), qui dit l'état aux autres. Le mélange de départ est le même partout (semence). */
  const moiP = () => +((O.partie || {}).moi || 0);
  function partage(){ const pa = O.partie; return !O.edition && !O.meneur && typeof O.direct === 'function' && X.partage !== 'chacun' && !!pa && pa.ensemble === 'chacun' && moiP() > 0 && PARTAGES.includes(sorteP(X)); }
  function chefP(){ if(!partage()) return true; const T = telsG(); return !T.length || !T.includes(moiP()) || T[0] === moiP(); }
  function etatP(){ const so = sorteP(X);
    if(so === 'lettres') return {l: [...S.lettres].join(''), e: S.nErr, pl: S.pgPluriel ? 1 : 0};
    if(so === 'chiffres') return {r: S.rep, e: S.nErr};
    if(so === 'cartes') return {b: [...S.barrees], c: S.choix.map(v => v || ''), d: S.desig.map(v => v || ''), j: S.justes || ''};
    if(so === 'ordre') return {o: S.ordre, q: S.ordreR, r: S.rep};
    return null; }
  function partager(ev){ if(!partage()) return; const s = etatP(); if(!s) return; const g = {k: 'st', s}; if(ev) g.ev = String(ev).slice(0, 20); try{ O.direct({t: 'geste', g}); }catch(e){} }
  function majCartes(){ zones().forEach(w => w.querySelectorAll('.carte[data-c]').forEach(b => { const on = S.barrees.has(b.dataset.c); b.classList.toggle('barree', on); b.setAttribute('aria-pressed', String(on)); })); majRepC(); }
  function majCases(){ zones().forEach(z => z.querySelectorAll('.code-cases').forEach(c => { c.innerHTML = hCases(); })); }
  function recuSt(s, ev, calme){
    if(!s || typeof s !== 'object' || S.fin) return; const so = sorteP(X), ent = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0)); S.pgGo = true;
    if(so === 'lettres' && typeof s.l === 'string'){ const av = new Set(S.lettres), mot = motPendu();
      S.lettres = new Set([...s.l.toUpperCase()].filter(c => /[A-Z]/.test(c))); S.nErr = ent(s.e, 0, X.reponse.essais); S.pgPluriel = !!s.pl;
      if([...S.lettres].some(c => !av.has(c) && mot.includes(c))){ S.pgBon = S.pgT; S.pgSans = 0; } majPendu(); }
    else if(so === 'chiffres' && typeof s.r === 'string'){ S.rep = s.r.replace(/\D/g, '').slice(0, longCode()); if(serieA()){ const e = ent(s.e, 0, X.reponse.essais); if(e !== S.nErr){ S.nErr = e; majDessin(); } } majCases(); }
    else if(so === 'cartes' && Array.isArray(s.b)){ const L = series(), ids = new Set(L.flatMap(z => z.C.liste.map(c => c.id)));
      S.barrees = new Set(s.b.filter(id => ids.has(id))); S.choix = L.map(z => Array.isArray(s.c) && z.C.liste.some(c => c.id === s.c[z.i]) ? s.c[z.i] : null);
      S.desig = L.map(z => Array.isArray(s.d) && s.d[z.i] && z.C.liste.some(c => c.id === s.d[z.i]) ? s.d[z.i] : null); S.justes = typeof s.j === 'string' ? s.j.slice(0, 200) : ''; majCartes(); }
    else if(so === 'ordre'){ const n = nbO(), ok = a => Array.isArray(a) && a.length === n && new Set(a).size === n && a.every(v => Number.isInteger(v) && v >= 0 && v < n);
      if(ok(s.o)) S.ordre = s.o.slice(); if(ok(s.q)) S.ordreR = s.q.slice(); if(typeof s.r === 'string') S.rep = s.r.replace(/\D/g, '').slice(0, longCode()); S.osel = -1;
      if(!rg) majOrdre(); majCases(); }
    else return;
    if(calme || !ev) return;
    if(ev === 'faux' || ev === 'perdu') rate(null); else if(PIEGES[ev] && X.pieges[ev]) toastP(ev);   // ce qui vient d'arriver chez l'autre : une mauvaise réponse, un piège
  }
  /* la catastrophe (série) : la dernière image reste 2 s, son message, puis tout repart ; avec le temps (le gâteau), un indice est offert */
  function catastrophe(){
    if(S.catT) return; const R = X.reponse; S.catT = setTimeout(() => { S.catT = 0; S.nErr = 0; if(R.clavier === 'lettres'){ S.lettres.clear(); S.pgPluriel = false; majPendu(); } else majDessin(); partager();   // V107 : tout repart, chez tous
      if(R.serie.avance === 'temps' && indicesL().length > S.ind) montrerIndice(S.ind); }, 2000);
    if(R.clavier === 'lettres') majPendu(); else majDessin(); rate(R.dessin === 'serie' && R.serie.fin.trim() ? R.serie.fin : null); }
  function majPendu(){ const z = $r('.pendu'); if(!z) return; const f = z.contains(z.ownerDocument.activeElement); z.outerHTML = hPendu();
    if(f){ const n = $r('.pendu'); if(n) n.focus({preventScroll: true}); } }   // le clavier de l'ordinateur continue de taper dedans
  const resteP = () => new Set([...motPendu()].filter(c => /[A-Z]/.test(c) && !S.lettres.has(c))).size;   // V73 : combien de lettres restent à trouver
  function perduP(){ if(X.reponse.dessin === 'serie'){ catastrophe(); return; } rate(null); setTimeout(() => { S.lettres.clear(); S.nErr = 0; S.pgPluriel = false; majPendu(); partager(); }, 1600); }   // perdu : le mot revient, tout neuf ; V106 : la série : la catastrophe
  function lettre(ch){
    const mot = motPendu(); if(S.fin || S.trouve.has(0) || !mot || S.lettres.has(ch) || S.nErr >= X.reponse.essais) return;
    S.pgGo = true; S.lettres.add(ch); vib(10);
    if(!mot.includes(ch)){ S.nErr++; collerTouche(); if(pgOn('melange')){ S.pgClav = melangerL('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')); toastP('melange'); } }   // V73 : les touches se mélangent
    else { S.pgBon = S.pgT; S.pgDer = ch; S.pgSans = 0; }
    let pl = false; if(pgOn('pluriel') && !S.pgPluriel && !motBase().includes('S') && resteP() <= X.pieges.pluriel.reste){ S.pgPluriel = true; S.lettres.delete('S'); toastP('pluriel'); pl = true; }   // V73 : presque à la fin : au pluriel
    majPendu(); majSab();
    partager(resteP() && S.nErr >= X.reponse.essais ? 'perdu' : pl ? 'pluriel' : '');   // V107 : la lettre jouée, chez tous
    if(!resteP()){ setTimeout(() => trouveR(0), 450); return; }   // V86 : d'autres réponses peuvent manquer
    if(S.nErr >= X.reponse.essais) perduP();
  }
  /* V73 : les pièges : chaque seconde (le joueur a commencé, l'énigme n'est pas finie, la page se voit) */
  const melangerL = L => { const a = [...L]; for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* V101 : une fenêtre de l'énigme (X.fenP) ; pas encore faite dans l'atelier : faite ici, d'après ce qu'il y avait avant (la même que l'atelier fera) */
  const FW = {};
  function fenW(k){ return (X.fenP && X.fenP[k]) || FW[k] || (FW[k] = fenPNeuve(X, k, 0)); }
  function astuce(t){ if(!String(t || '').trim()) return; if(O.dessinerFen) toastFen(hote, t, fenW('astuce'), '', O, false, {texte: t}); else toast(hote, t); }   // V101 : les petits messages, dans leur fenêtre
  function annoncerP(calme){   // V101 (Luc : « L'annonce sur la page […] je ne peux pas la voir ni la modifier ») : l'annonce des pièges, une fenêtre, à l'arrivée sur l'énigme
    if(!O.dessinerFen || !X.pieges.annonce.trim()) return; hote.querySelectorAll('.enq-pieges').forEach(x => x.remove());
    const ov = document.createElement('div'), fin = () => ov.remove(); ov.className = 'enq-gagne enq-fenp enq-pieges';
    fenPOuvrir(ov, fenW('pieges'), O, {textes: {texte: X.pieges.annonce}, actions: {fermer: fin, continuer: fin, valider: fin, refuser: fin}}); hote.appendChild(ov);
    if(!calme){ son('ok'); setTimeout(() => { const b = ov.querySelector('.el.touche'); if(b) b.focus({preventScroll: true}); }, 30); } }
  function pgOn(k){ const b = X.blocs.find(z => z.id === 'pieges'), d = PIEGES[k]; return !!(b && !b.cache && X.pieges[k] && X.pieges[k].on && d && d.pour.includes(sorteP(X)) && (k !== 'temoin' || (X.ordre && X.ordre.sorte === 'textes'))
    && (k !== 'chrono' || !joueursO().some(j => +j.age > 0 && +j.age < AGE_CHRONO))); }   // V107 : « Le temps presse » : pas pour les moins de 8 ans
  function toastP(k, v){ const t0 = X.pieges[k].message; if(!t0.trim()) return; S.pgDer0 = S.pgT; const t = t0.replace(/\{(\w+)\}/g, (m, c) => v && v[c] != null ? v[c] : c === 'n' ? String((X.pieges[k] || {}).fois || '') : m);   // V106 : {n}, {prenom}
    const cle = 'p:' + (O.page || X.titre || '') + ':' + (O.sousK || 0) + ':' + k;   // V106 : chaque énigme de la page a son « déjà dit » if(!O.edition && PG_DITS.has(cle)){ vib(60); return; } PG_DITS.add(cle);   // V104 : déjà dit : le piège joue sans fenêtre (la case clignote, le téléphone vibre)
    if(O.dessinerFen){ toastFen(hote, t, fenW('piege'), '', O, false, {texte: t}, true); vib(60); if(X.messages.faux.son === 'voix') dire(t, X.messages.faux.timbre); return; }   // V101 : dans sa fenêtre
    toast(hote, t, true, X.messages.faux, O, '', 'pieges.' + k + '.message'); vib(60); if(X.messages.faux.son === 'voix') dire(t, X.messages.faux.timbre); }
  const echanger = (A, i, j) => { const t = A[i]; A[i] = A[j]; A[j] = t; };
  const deuxAuHasard = n => { const i = Math.floor(Math.random()*n); let j = Math.floor(Math.random()*(n - 1)); if(j >= i) j++; return [i, j]; };
  function ticP(){
    if(O.edition || S.fin || document.hidden || !racine.isConnected) return;
    S.apT = (S.apT || 0) + 1; if(X.appel.on && !S.appelVu && S.apT >= X.appel.apres){ S.appelVu = true; appelArrive(); }   // V106 : le téléphone sonne
    if(!S.pgGo) return;
    S.pgT++; const P = X.pieges, so = sorteP(X), t = S.pgT, chef = chefP();   // V107 : une partie partagée : les pièges qui changent l'état ne jouent que chez le « chef »
    majSab();   // V107 : le sablier se vide
    if(chef && X.modele === 'simple' && X.reponse.dessin === 'serie' && X.reponse.serie.avance === 'temps' && !donnee(0) && !S.catT && t % X.reponse.serie.secondes === 0){   // V106 : la série avance avec le temps (le gâteau)
      S.nErr++; if(X.reponse.clavier === 'lettres') majPendu(); else majDessin(); if(S.nErr >= X.reponse.essais){ catastrophe(); partager('perdu'); } else partager(); }
    const ok = peutP(), dit = () => { S.pgDer0 = t; S.pgSans = (S.pgSans || 0) + 1; };   // V106 : un seul piège à la fois, pas pendant une fenêtre, calmé après 3
    if(pgOn('brouillard') && ok && S.pgBr < P.brouillard.fois && t % P.brouillard.secondes === 0 && photoBloc() && !(S.brume > 0)){ S.pgBr++; S.brume = .92; dit(); poserPieges(); toastP('brouillard'); }
    if(pgOn('lampe') && !S.lampeFait && photoBloc() && t >= 3){ S.lampeFait = true; S.lampe = true; dit(); poserPieges(); toastP('lampe'); }
    if(S.lampe && !S.lampeOn && t >= 3 + P.lampe.secondes){ S.lampeOn = true; const m = $r('.pg-lampe'); if(m) m.remove(); poserPieges(); }
    if(pgOn('relais') && t % P.relais.secondes === 0){ const T = telsG(), moi = +((O.partie || {}).moi || 0);
      if(O.partie && O.partie.ensemble === 'chacun' && T.length > 1 && moi){ if(S.pgRel < P.relais.fois && ok){ S.pgRel++; const ch = T[S.pgRel % T.length], j = joueursO().find(z => (+z.tel || 1) === ch);
          S.relaisLoin = ch !== moi; dit(); poserPieges(); if(S.relaisLoin) toastP('relais', {prenom: j ? txt(j.prenom) : '…'}); }
        else if(S.relaisLoin){ S.relaisLoin = false; poserPieges(); } } }
    if(pgOn('chat') && ok && S.pgCh < P.chat.fois && t % P.chat.secondes === 0 && chatPasse()){ S.pgCh++; dit(); toastP('chat'); }
    if(chef && pgOn('effacer') && ok && S.pgEff < P.effacer.fois && t % P.effacer.secondes === 0){
      if(so === 'lettres'){ const mot = motPendu(), bons = [...S.lettres].filter(c => mot.includes(c));
        const pris = bons.filter(c => c !== S.pgDer);   // V106 : jamais la dernière lettre trouvée ; pas avant 3 bonnes lettres
        if(bons.length >= 3 && pris.length && resteP()){ melangerL(pris).slice(0, P.effacer.nombre).forEach(c => S.lettres.delete(c)); S.pgEff++; majPendu(); toastP('effacer'); partager('effacer'); } }
      else if(so === 'chiffres' && S.rep && S.rep.length < longCode()){ S.rep = S.rep.slice(0, -1); S.pgEff++; /* V106 : seulement le dernier chiffre tapé */ majCases(); toastP('effacer'); partager('effacer'); }   // V104 : jamais un code complet (peut-être le bon) : il se valide d'abord
    }
    if(chef && pgOn('chrono') && so === 'lettres' && resteP() && t - S.pgBon >= P.chrono.secondes && S.nErr < X.reponse.essais && !hote.querySelector('.enq-gagne')){   // V104 : jamais quand le mot est trouvé
      S.pgBon = t; S.nErr++; majPendu(); toastP('chrono'); const perdu = S.nErr >= X.reponse.essais; partager(perdu ? 'perdu' : 'chrono'); if(perdu) perduP(); }
    if(chef && pgOn('revenir') && ok && (S.pgRev || 0) < P.revenir.fois && t % P.revenir.secondes === 0 && S.barrees.size){   // V106 : un nombre de fois limité (3 au départ)
      const id = melangerL([...S.barrees])[0]; S.barrees.delete(id); S.pgRev = (S.pgRev || 0) + 1;
      zones().forEach(w => w.querySelectorAll(`.carte[data-c="${id}"]`).forEach(b => { b.classList.remove('barree'); b.setAttribute('aria-pressed', 'false'); b.classList.add('pg-flash'); setTimeout(() => b.classList.remove('pg-flash'), 900); }));
      majRepC(); toastP('revenir'); partager('revenir'); }
    if(pgOn('bouger') && ok && (S.pgBou || 0) < P.bouger.fois && t % P.bouger.secondes === 0 && !(so === 'ordre' && repO() && X.reponse.mode === 'numeros')){   // V106 : limité ; jamais en mode « numéros » (la place des photos n'y compte pas)
      if(so === 'cartes'){ const G = zones().flatMap(w => [...w.querySelectorAll('.cartes-g')]).filter(g => g.children.length > 1), g = G[Math.floor(Math.random()*G.length)];
        if(g){ const [i, j] = deuxAuHasard(g.children.length), A = g.children[i], B = g.children[j], tmp = document.createElement('span');
          g.replaceChild(tmp, A); g.replaceChild(A, B); g.replaceChild(B, tmp); [A, B].forEach(n => { n.classList.add('pg-flash'); setTimeout(() => n.classList.remove('pg-flash'), 900); }); S.pgBou = (S.pgBou || 0) + 1; toastP('bouger'); } }
      else if(so === 'ordre'){ const vg = repO() && X.reponse.mode === 'vignettes', A = vg ? S.ordreR : S.ordre;
        if(A && A.length > 1 && !A.every((v, i) => v === i)){ const [i, j] = deuxAuHasard(A.length); if(!chef) return; echanger(A, i, j); S.pgBou = (S.pgBou || 0) + 1; majOrdre(); toastP('bouger'); partager('bouger'); if(!vg) finiPuzzle(); } }   // V106 : le puzzle refait par le piège : gagné tout de suite   // V104 : jamais quand l'ordre est déjà le bon
    }
  }
  function chiffre(k){
    if(S.fin) return; S.pgGo = true;   // V73 : les pièges partent
    if(k === 'del') S.rep = S.rep.slice(0, -1); else if(S.rep.length < longCode()) S.rep += k;
    vib(8); majCases(); partager();   // V107 : le chiffre tapé, chez tous
    if(k !== 'del' && S.rep.length === longCode()) setTimeout(valider, 250);   // le code est complet : on essaie, comme un vrai digicode
  }
  /* -- V106 : la série avec un code ou une réponse écrite (le gâteau qui va brûler) -- */
  const serieA = () => X.modele === 'simple' && X.reponse.dessin === 'serie' && X.reponse.clavier !== 'lettres';
  /* -- V106 (3.7) : le cadenas à molettes ; à plusieurs téléphones, chaque molette tournée part à tous (« geste » {k: 'mol'}) : le cadenas est commun -- */
  const comboM = () => (X.reponse.acceptes.find(a => String(a).trim()) || '').toUpperCase().replace(/\s/g, '').slice(0, MAXI_M);
  const symM = () => SYM_M[X.reponse.molettes] || SYM_M.chiffres;
  function molInit(){ if(S.mol && S.mol.length === comboM().length) return; const sy = symM(), c = comboM(); S.mol = [...c].map(() => 0);
    if(S.mol.map(i => sy[i]).join('') === c && c.length) S.mol[0] = (S.mol[0] + 1) % sy.length; }   // jamais ouvert au départ
  function symH(v){ const m = X.reponse.molettes; if(m === 'couleurs'){ const C = COUL_M[v] || ['#888', v]; return `<span class="mol-coul" style="background:${C[0]}" title="${esc(C[1])}"></span>`; }
    if(m === 'dessins'){ const D = DESSINS_M[v] || [v, v]; return `<span class="mol-des" title="${esc(D[1])}">${D[0]}</span>`; } return esc(v); }
  function hMolettes(){ molInit(); const sy = symM(), c = comboM();
    return `<div class="card choix molettes${S.molOuvert ? ' ouvert' : ''}" tabindex="-1"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3>`
      + `<div class="mol-cad" aria-label="Le cadenas"><span class="mol-anse" aria-hidden="true"></span><div class="mol-rang">${S.mol.map((v, i) => { const a = aMoi('molettes', i), col = S.collee && S.collee.k === 'm' + i;
        return `<div class="mol${a ? '' : ' ailleurs'}${col ? ' collee' : ''}" data-m="${i}" data-rep="molettes.${i}"><button type="button" class="mol-h" data-mh="${i}" aria-label="Molette ${i + 1} : monter"${a && !col ? '' : ' disabled'}>▲</button>`
          + `<span class="mol-v" aria-live="polite">${a ? symH(sy[v]) : '📱'}</span><button type="button" class="mol-b" data-mb="${i}" aria-label="Molette ${i + 1} : descendre"${a && !col ? '' : ' disabled'}>▼</button></div>`; }).join('')}</div></div>`
      + (c ? '' : O.edition ? '<p class="note">Écris la combinaison dans « Le code ».</p>' : '') + '</div>'; }
  function tourner(i, d){ if(S.fin || donnee(0) || O.edition) return; molInit(); const sy = symM(), v = (S.mol[i] + d + sy.length) % sy.length; S.pgGo = true;
    if(O.direct && O.direct({t: 'geste', g: {k: 'mol', i, v}})){ vib(6); return; } recuMol(i, v); }
  function recuMol(i, v){ molInit(); if(!Number.isInteger(i) || i < 0 || i >= S.mol.length || S.fin) return; S.mol[i] = Math.max(0, Math.min(symM().length - 1, v | 0)); vib(6);
    zones().forEach(z => z.querySelectorAll(`.mol[data-m="${i}"] .mol-v`).forEach(n => { if(!n.closest('.ailleurs')) n.innerHTML = symH(symM()[S.mol[i]]); }));
    const sy = symM(), mot = S.mol.map(k => sy[k]).join(''), ok = X.reponse.acceptes.map(a => String(a).toUpperCase().replace(/\s/g, '')).filter(Boolean).includes(mot);
    if(ok && !S.molOuvert){ S.molOuvert = true; zones().forEach(z => z.querySelectorAll('.molettes').forEach(n => n.classList.add('ouvert'))); son('ok'); vib([30, 40, 80]); setTimeout(() => trouveR(0), 700); } }
  /* -- V106 (3.6) : relier par paires (une voix et un visage) : toucher à gauche, puis à droite ; « Vérifier » : bien reliées n sur t -- */
  const ordreD = () => { if(!S.pOrd || S.pOrd.length !== X.reponse.paires.length){ const n = X.reponse.paires.length; let a = Array.from({length: n}, (v, i) => i);
    if(!O.edition && n > 1){ do { a = melangerL(a); } while(a.every((v, i) => v === i)); } S.pOrd = a; } return S.pOrd; };
  const PCOUL = ['#7cc4b0', '#f2b766', '#d98ad1', '#8fb3f2', '#e98a7a', '#b5d36b'];
  function hPaires(){ const L = X.reponse.paires, D = ordreD(), lien = S.paires, coul = g => PCOUL[g % PCOUL.length];
    const dDe = j => Object.keys(lien).find(g => lien[g] === j);
    return `<div class="card choix paires" tabindex="-1"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3><div class="pa-cols"><div class="pa-g">`
      + L.map((z, g) => { const en = image(z.gEnreg), a = aMoi('paires', 'g' + g); return `<button type="button" class="pa-it pa-gi${S.pSel === g ? ' sel' : ''}${lien[g] != null ? ' lie' : ''}${a ? '' : ' ailleurs'}" data-pg="${g}" data-rep="paires.g${g}" style="--pa:${coul(g)}"${a ? '' : ' disabled'}>`
        + `<span class="pa-hp" aria-hidden="true">${en || z.gVoix ? '🔊' : '•'}</span><span class="pa-t"${zk('reponse.paires.' + g + '.g')}>${a ? esc(z.g) : '📱'}</span></button>`; }).join('')
      + `</div><div class="pa-d">` + D.map(j => { const z = L[j], ph = image(z.dPhoto), g = dDe(j), a = aMoi('paires', 'd' + j);
        return `<button type="button" class="pa-it pa-di${g != null ? ' lie' : ''}${a ? '' : ' ailleurs'}" data-pd="${j}" data-rep="paires.d${j}"${g != null ? ` style="--pa:${coul(+g)}"` : ''}${a ? '' : ' disabled'}>`
          + (ph && a ? `<img alt="" src="${esc(ph.src)}" draggable="false">` : O.edition && z.dIdee.trim() ? '<span class="c-afaire">📷</span>' : '') + `<span class="pa-t"${zk('reponse.paires.' + j + '.d')}>${a ? esc(z.d) : '📱'}</span></button>`; }).join('')
      + `</div></div><div class="row"><button type="button" class="btn full verifier-pa t-bloc"${zk('reponse.bouton')}>${esc(X.reponse.bouton)}</button></div><p class="note pa-etat" aria-live="polite">${esc(S.pJustes)}</p></div>`; }
  function majPaires(){ zones().forEach(z => z.querySelectorAll('.paires').forEach(n => { n.outerHTML = hPaires(); })); }
  function toucherPaire(cote, i){ if(S.fin || O.edition) return; S.pgGo = true;
    if(cote === 'g'){ const z = X.reponse.paires[i]; S.pSel = S.pSel === i ? -1 : i; if(z && S.pSel === i){ taire(); const en = image(z.gEnreg); if(en || z.gVoix) ecouterEnreg(en, z.g, z.gVoix || 'femme'); } majPaires(); return; }
    if(S.pSel < 0){ astuce(X.astuces.paire || 'Touche d’abord à gauche, puis ce qui va avec à droite.'); return; }
    Object.keys(S.paires).forEach(g => { if(S.paires[g] === i) delete S.paires[g]; }); S.paires[S.pSel] = i; S.pSel = -1; S.pJustes = ''; S.pgSans = 0; vib(8); majPaires(); }
  function verifierPaires(){ const L = X.reponse.paires, t = L.length; if(S.fin || !t) return;
    if(Object.keys(S.paires).length < t){ S.pJustes = (X.astuces.relier || 'Relie d’abord tout ({n} sur {t}).').replace('{n}', Object.keys(S.paires).length).replace('{t}', t); majPaires(); return; }
    const n = L.filter((z, g) => S.paires[g] === g).length; if(n === t){ trouveR(0); return; }
    S.pJustes = X.reponse.justesP.replace('{n}', n).replace('{t}', t); majPaires(); rate(null); }
  /* -- V106 (3.8) : toucher sur la photo (les différences, l'objet caché) : chaque bon endroit touché se marque ; tous : trouvé -- */
  function hZones(){ const Z = X.reponse.zones, ph = image(Z.photo), n = Z.liste.filter((z, i) => S.zTrouves.has(i)).length;
    return `<div class="card choix zones-q" tabindex="-1"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3><div class="zq-ph${ph ? '' : ' zq-sans'}">${ph ? `<img alt="" src="${esc(ph.src)}" draggable="false">` : `<span class="zq-vide">${O.edition && Z.photoIdee.trim() ? '📷 ' + esc(Z.photoIdee) : '📷'}</span>`}`
      + Z.liste.map((z, i) => O.edition || S.zTrouves.has(i) ? `<span class="zq-rond${S.zTrouves.has(i) ? ' ok' : ''}${O.edition && O.zoneIci === i ? ' ici' : ''}" data-z="${i}" style="left:${z.x}%;top:${z.y}%;width:${z.r*2}%;" title="${esc(z.nom)}">${O.edition ? `<b class="zq-n">${i + 1}</b>` : ''}</span>` : '').join('')   // V107 : dans l'atelier, son numéro (celui qu'on place : en couleur)
      + `</div><p class="note zq-etat"${zk('reponse.zones.compte')}>${esc(Z.compte.replace('{n}', n).replace('{t}', Z.liste.length))}</p></div>`; }
  function toucherZone(e, ph){
    if(O.edition && e && typeof O.quandZone === 'function'){ const r = ph.getBoundingClientRect(); if(r.width && r.height) O.quandZone(Math.round((e.clientX - r.left)/r.width*1000)/10, Math.round((e.clientY - r.top)/r.height*1000)/10); return; }   // V107 : dans l'atelier, toucher la photo place le rond choisi
    if(S.fin || O.edition || donnee(0) || !e) return; const r = ph.getBoundingClientRect(), x = (e.clientX - r.left)/r.width*100, y = (e.clientY - r.top)/r.height*100, H = r.height/r.width; S.pgGo = true;
    const i = X.reponse.zones.liste.findIndex((z, k) => !S.zTrouves.has(k) && Math.hypot(x - z.x, (y - z.y)*H) <= z.r);
    if(i < 0){ const m = document.createElement('span'); m.className = 'zq-non'; m.style.left = x + '%'; m.style.top = y + '%'; ph.appendChild(m); setTimeout(() => m.remove(), 700); vib(30); return; }
    if(O.direct && O.direct({t: 'geste', g: {k: 'zone', i}})){ vib(8); return; } recuZone(i); }
  function recuZone(i){ const L = X.reponse.zones.liste; if(S.fin || !L[i] || S.zTrouves.has(i)) return; S.zTrouves.add(i); S.pgSans = 0; vib(15); zones().forEach(z => z.querySelectorAll('.zones-q').forEach(n => { n.outerHTML = hZones(); }));
    if(L.every((z, k) => S.zTrouves.has(k))) setTimeout(() => trouveR(0), 500); }
  /* -- V106 (3.1) : une vidéo vue N fois au plus (ou le piège « Vue unique ») ; un indice la rejoue une fois -- */
  const foisV = i => { const o = VV().find(z => z.i === i), f = o ? +o.v.fois || 0 : 0; return f || (pgOn('vue') ? 1 : 0); };
  const finiV = i => { const f = foisV(i); return f > 0 && (S.vusN[i] || 0) >= f + (S.vBonus || 0); };
  /* -- V106 (4.2) : la touche collée -- */
  function collerTouche(){ if(!pgOn('collee') || !peutP() || S.pgCol >= X.pieges.collee.fois) return; const R = X.reponse, so = sorteP(X);
    let L = so === 'lettres' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => !motPendu().includes(c) && !S.lettres.has(c))
      : so === 'chiffres' ? '0123456789'.split('').filter(c => !R.acceptes.some(a => String(a).includes(c))) : (S.mol || []).map((v, i) => 'm' + i);
    if(!L.length) return; const k = melangerL(L)[0]; S.pgCol++; S.collee = {k}; toastP('collee'); rafraichirClavier();
    setTimeout(() => { if(S.collee && S.collee.k === k){ S.collee = null; rafraichirClavier(); } }, 8000); }
  function rafraichirClavier(){ const so = sorteP(X); if(so === 'lettres') majPendu(); else if(so === 'molettes') zones().forEach(z => z.querySelectorAll('.molettes').forEach(n => { n.outerHTML = hMolettes(); }));
    else if(so === 'chiffres'){ const z = $r('.code .pave'), h = hPave(); if(z) z.outerHTML = h.slice(h.indexOf('<div class="pave">'), h.indexOf('<div class="row">')); } }
  /* -- V106 (4.1) : un piège peut-il jouer maintenant ? -- */
  const peutP = () => !hote.querySelector('.enq-gagne') && S.pgT - (S.pgDer0 == null ? -99 : S.pgDer0) >= ECART_P && (S.pgSans || 0) < CALME_P;
  /* -- V106 (4.2) : le brouillard, la lampe torche, le relais, le chat : posés sur la page (refaits après chaque dessin) -- */
  const photoBloc = () => { const b = $r('.enq-libre[data-b="photo"]') || $r('[data-b="photo"]'); return b && (b.querySelector('img, video') ? b : null); };
  function poserPieges(){ if(O.edition) return; const b = photoBloc();
    if(b && S.brume > 0 && !b.querySelector('.pg-brume')){ const m = document.createElement('div'); m.className = 'pg-brume'; m.style.opacity = S.brume; b.appendChild(m);
      const frotter = e => { if(e.type === 'pointermove' && !(e.buttons || e.pointerType === 'touch')) return; S.brume = Math.max(0, S.brume - .035); m.style.opacity = S.brume; if(S.brume < .12){ S.brume = 0; m.remove(); } };
      m.addEventListener('pointermove', frotter); m.addEventListener('pointerdown', frotter); }
    if(b && S.lampe && !b.querySelector('.pg-lampe')){ const m = document.createElement('div'); m.className = 'pg-lampe'; b.appendChild(m);
      const suivre = e => { const r = m.getBoundingClientRect(); m.style.setProperty('--lx', (e.clientX - r.left) + 'px'); m.style.setProperty('--ly', (e.clientY - r.top) + 'px'); };
      m.addEventListener('pointermove', suivre); m.addEventListener('pointerdown', suivre);
      if(S.lampeOn){ const a = document.createElement('button'); a.type = 'button'; a.className = 'btn ghost pg-allumer'; a.textContent = X.astuces.allumer || '💡 Allumer'; a.onclick = ev => { ev.stopPropagation(); S.lampe = false; m.remove(); }; m.appendChild(a); } }
    zones().forEach(z => z.querySelectorAll('[data-b="texte"]').forEach(t => t.classList.toggle('pg-relais', !!S.relaisLoin)));
  }
  function chatPasse(){ const C = zones().flatMap(z => [...z.querySelectorAll('.carte, .tuile, .g-case, .zq-ph, .pa-it')]).filter(n => n.offsetWidth); if(!C.length) return false;
    const n = C[Math.floor(Math.random()*C.length)], r = n.getBoundingClientRect(), h = hote.getBoundingClientRect(), c = document.createElement('button');
    c.type = 'button'; c.className = 'pg-chat'; c.textContent = '🐈'; c.setAttribute('aria-label', 'Le chat : touche-le pour le chasser');
    c.style.left = (r.left - h.left + r.width/2) + 'px'; c.style.top = (r.top - h.top + r.height/2) + 'px'; hote.appendChild(c);
    const part = () => { c.classList.add('part'); setTimeout(() => c.remove(), 400); }; c.onclick = e => { e.stopPropagation(); part(); }; setTimeout(part, 4000); return true; }
  /* -- V106 (3.3) : le coup de téléphone -- */
  function appelArrive(calme){ const A = X.appel; if(!A.on) return;
    if(!O.edition){ const ou = (X.repartir || {}).ou || {}; if(ou['appel.0'] != null){ if(!aMoi('appel', '0')) return; }   // réparti : sur son téléphone
      else { const T = telsG(), moi = +((O.partie || {}).moi || 0); if(T.length > 1 && moi && moi !== T[0]) return; } }   // sinon : un seul téléphone sonne (le premier) hote.querySelectorAll('.enq-appel').forEach(x => x.remove());
    const ov = document.createElement('div'); ov.className = 'enq-gagne enq-appel'; const t = A.titre.replace(/\{de\}/g, A.de);
    ov.innerHTML = `<div class="box ap-box" role="dialog" aria-modal="true"><div class="ap-ico" aria-hidden="true">📞</div><h2${zk('appel.titre')}>${esc(t)}</h2><p class="ap-de"${zk('appel.texte')}>${esc(O.edition ? A.texte : '')}</p>`
      + `<div class="ap-btns"><button type="button" class="btn ap-non"${zk('appel.raccrocher')}>${esc(A.raccrocher)}</button><button type="button" class="btn ap-oui"${zk('appel.decrocher')}>${esc(A.decrocher)}</button></div></div>`;
    hote.appendChild(ov); if(!calme){ vib([400, 200, 400, 200, 400]); son('ok'); }
    const fin = () => { taire(); ov.remove(); };
    ov.querySelector('.ap-non').onclick = fin;
    ov.querySelector('.ap-oui').onclick = () => { if(O.edition) return; const B = ov.querySelector('.ap-btns'); B.innerHTML = `<button type="button" class="btn ap-non">${esc(A.raccrocher)}</button>`; B.querySelector('.ap-non').onclick = fin;
      ov.querySelector('.ap-de').textContent = A.texte; ecouterEnreg(image(A.enreg), A.texte, A.voix); }; }
  /* -- V48 : le plateau -- */
  const PARTIS = new Set();   // V106 : les téléphones partis (ou en veille) : le plateau se répartit sans eux, et le chef passe la main au suivant
  const telsG = () => [...new Set(joueursO().map(j => +j.tel || 1))].filter(t => !PARTIS.has(t)).sort((a, b) => a - b);
  function rolesG(){   // V71 : ce que voit ce téléphone : le plan, la tête du gardien, ses flèches ; chef : c'est lui qui fait les pas
    const g = X.grille, pa = O.partie, T = telsG(), moi = pa && pa.ensemble === 'chacun' ? +pa.moi || 0 : 0, i = T.indexOf(moi), N = T.length;
    const dal = g.sorte === 'dalles' && g.regles.on;   // V72 : les dalles aux règles qui changent : le plan change de main, les autres lisent la règle
    if(O.edition || O.meneur || !(g.sorte === 'ronde' || dal) || !g.roles || N < 2 || i < 0) return {seul: true, plan: true, regard: g.sorte === 'ronde', regle: true, fleches: DIRS_G.map(d => d[0]), chef: true};
    if(dal){ const h = g.regles.plan === 'un' ? 0 : S.rn % N, lit = liseurD(T, h); return {seul: false, plan: i === h, regle: lit.includes(i), fleches: [], chef: i === 0, h, lit, T}; }
    return {seul: false, plan: i === 0, regard: i === 1, fleches: DIRS_G.filter((d, k) => k % N === i).map(d => d[0]), chef: i === 0};
  }
  const sensG = () => { const g = X.grille, R = rondeG(g); if(!R.length) return 180; const a = R[S.gk % R.length]; return dirG(g, a, R[(S.gk + 1) % R.length]); };
  const regardTxt = d => X.grille.regardTxt.replace(/\{nom\}/g, X.grille.gardien.nom).replace(/\{sens\}/g, SENS_G[d] || '');
  /* la tête du gardien, vue de dessus, le nez vers le haut (puis tournée) : ses cheveux, son visage, ses yeux ; une flèche devant le nez, et deux petites aux yeux */
  const TETE_G = '<path d="M0 -12 L-30 -50 L30 -50 Z" fill="rgba(243,215,126,.22)"/>'
    + '<ellipse cx="-27" cy="2" rx="5" ry="9" fill="#d9a77c"/><ellipse cx="27" cy="2" rx="5" ry="9" fill="#d9a77c"/><circle r="26" fill="#4a3022"/>'
    + '<path d="M-23 -12 A26 26 0 0 1 23 -12 Q0 -3 -23 -12 Z" fill="#d9a77c"/><path d="M-4 -25 Q0 -31 4 -25 Z" fill="#c88f66"/>'
    + '<ellipse cx="-9" cy="-17" rx="4" ry="3" fill="#fff"/><ellipse cx="9" cy="-17" rx="4" ry="3" fill="#fff"/><circle cx="-9" cy="-18" r="1.8" fill="#1a1a1a"/><circle cx="9" cy="-18" r="1.8" fill="#1a1a1a"/>'
    + '<g fill="none" stroke="#ffcf4a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -31 V-46 M-6 -40 L0 -46 L6 -40"/>'
    + '<path d="M-9 -22 V-30 M-12 -27 L-9 -30 L-6 -27"/><path d="M9 -22 V-30 M6 -27 L9 -30 L12 -27"/></g>';
  const hTete = () => { const d = sensG();
    return `<div class="g-tete"><svg viewBox="-52 -52 104 104" aria-hidden="true"><g class="g-tete-r" style="--a:${d}deg">${TETE_G}</g></svg><p class="note g-sens" aria-live="polite"${zk('grille.regardTxt')}>${esc(regardTxt(d))}</p></div>`; };
  const hFleches = ro => `<div class="g-fleches">${DIRS_G.filter(d => ro.fleches.includes(d[0])).map(d => `<button type="button" class="btn ghost g-fleche" data-gd="${d[0]}" aria-label="Vers ${d[0] === 'haut' ? 'le haut' : d[0] === 'bas' ? 'le bas' : 'la ' + d[0]}">${d[3]}</button>`).join('')}</div>`;
  function hRole(ro){   // V71 : à plusieurs téléphones : ce que fait celui-ci
    const g = X.grille, f = DIRS_G.filter(d => ro.fleches.includes(d[0])).map(d => d[3]).join(' ');
    const L = [ro.plan ? ['rolePlan', g.rolePlan] : null, ro.regard ? ['roleRegard', g.roleRegard] : null, ro.fleches.length ? ['roleFleches', g.roleFleches] : ['roleRien', g.roleRien]].filter(Boolean);
    return L.map(([k, t]) => `<p class="note g-role"${zk('grille.' + k)}>${esc(t.replace(/\{nom\}/g, g.gardien.nom).replace(/\{fleches\}/g, f).replace(/\{attendre\}/g, g.attendre))}</p>`).join('');
  }
  function hGrille(){
    const g = X.grille, ed = !!O.edition, ronde = g.sorte === 'ronde', n = g.cols*g.rangs, M = new Set(g.murs), sur = surD(), ro = rolesG(), dalR = regOn();   // V72
    if(!S.rt) S.rt = g.regles.lire;
    const R = ronde ? rondeG(g) : [], vue = R.length ? vueG(g, S.gk, R) : new Set(), peut = ed || S.fin || S.gbloque || (dalR && S.rph === 'trouble') ? new Set() : new Set(voisinsG(g, S.gp));
    const num = new Map(); if((ed || O.meneur) && ronde) g.chemin.forEach((c, i) => { if(!num.has(c)) num.set(c, i + 1); });   // dans l'atelier : le chemin du gardien, numéroté
    let h = '';
    for(let i = 0; i < n; i++){
      const cl = ['g-case', M.has(i) ? 'mur' : '', i === g.depart ? 'dep' : '', i === g.arrivee ? 'arr' : '', vue.has(i) ? 'vu' : '', peut.has(i) ? 'peut' : '',
        (ed || O.meneur) && !ronde && sur.has(i) ? 'sure' : '', S.casses.has(i) ? 'casse' : '', S.gvus.has(i) ? 'pas' : ''].filter(Boolean).join(' ');
      h += `<div class="${cl}" data-g="${i}">${!ronde && g.signes[i] ? `<span class="g-signe"${zk('grille.signes.' + i)}>${esc(g.signes[i])}</span>` : ''}${num.has(i) ? `<span class="g-num">${num.get(i)}</span>` : ''}${i === g.arrivee ? (g.but === 'sortie' ? hSortie(g) : '<span class="g-but" aria-hidden="true">★</span>') : ''}</div>`;
    }
    const fondG = (im => im && im.type === 'photo' && im.src ? im : null)(image(g.fond));   /* V109 (point 22) : le décor sous les cases */
    const pion = (f, cls, i, en, k) => { const [r, c] = rcG(g, i), im = image(f.photo);
      return `<div class="g-pion ${cls}" style="--x:${c};--y:${r}" aria-hidden="true">${im ? media(im, 'g-fig') : `<span class="g-jeton"${zk('grille.' + k + '.nom')}>${esc(initialeDe(f.nom))}</span>`}${en || ''}</div>`; };
    if(R.length){ const a = R[S.gk % R.length]; h += pion(g.gardien, 'g-garde', a, ed || O.meneur ? `<i class="g-dir" style="--a:${dirG(g, a, R[(S.gk + 1) % R.length])}deg"></i>` : '', 'gardien'); }   // V71 : en jouant, c'est sa tête qui dit où il regarde
    h += pion(g.joueur, 'g-moi', S.gp, '', 'joueur');
    return (g.titre.trim() ? `<h2${zk('grille.titre')}>${esc(g.titre)}</h2>` : '')   // V62 : dans l'atelier aussi, ce qui est écrit sous le titre ; ce que montre l'atelier se dit au survol du plateau
      + (O.meneur ? `<p class="note g-meneur">${esc(MENEUR_G[g.sorte])}</p>` : g.aide.trim() && ro.seul ? `<p class="note g-aide"${zk('grille.aide')}>${esc(g.aide)}</p>` : '')   /* V71 : à plusieurs, ce que fait chacun */
      + (ro.seul ? '' : dalR ? `<div class="g-roles">${hRoleD(ro)}</div>` : hRole(ro)) + (dalR ? hRegle(ro) : '')   /* V72 : la règle du moment, au-dessus du plan */
      + `<div class="g-plateau g-${g.sorte}${fondG ? ' g-photo' : ''}${ed || O.meneur || g.sol ? ' g-sol' : ''}${S.fin ? ' fini' : ''}${ro.plan ? '' : ' g-cache'}${g.but === 'sortie' ? ' g-a-' + coteG(g) : ''}${dalR && S.rph === 'trouble' ? ' g-brouille' : ''}" style="--g-cols:${g.cols};--g-rangs:${g.rangs}${fondG ? ';--g-fond:url(&quot;' + esc(fondG.src) + '&quot;)' : ''}" tabindex="0" role="group" aria-label="${esc(NOMS.grille)}"${ed && !O.meneur ? ` title="${ronde ? 'Dans l’atelier : le chemin du gardien, pas à pas, et ce qu’il voit au départ (en jaune).' : 'Dans l’atelier : les dalles sûres, en vert. Le joueur ne les voit pas.'}"` : ''}>${h}</div>`
      + (ronde && !O.meneur && ro.regard ? hTete() : '') + (ronde && !O.meneur ? hFleches(ro) : '')   // V71 : la tête du gardien ; les flèches
      + (ronde ? `<div class="row g-touches"><button type="button" class="btn ghost g-attendre t-bloc"${zk('grille.attendre')}>${esc(g.attendre)}</button></div>` : '')
      + (O.meneur ? '<div class="row g-touches"><button type="button" class="btn ghost g-repart">↺ Tout recommencer</button></div>' : '');   // V52 : une autre partie, les dalles réparées
  }
  function majGrille(){   // après un pas : les pions glissent, le regard du gardien se déplace
    const t = $r('.g-tete'); if(t && X.grille.sorte === 'ronde'){ const d = sensG(), r = t.querySelector('.g-tete-r'), p = t.querySelector('.g-sens');   // V71 : la tête tourne
      if(r){ const a0 = parseFloat(r.dataset.a || r.style.getPropertyValue('--a')) || 0, a1 = a0 + ((((d - a0) % 360) + 540) % 360) - 180; r.dataset.a = a1; r.style.setProperty('--a', a1 + 'deg'); }   // par le plus court
      if(p) p.textContent = regardTxt(d); }
    diffG();
    const z = $r('.g-plateau'); if(!z) return;
    const g = X.grille, R = g.sorte === 'ronde' ? rondeG(g) : [], vue = R.length ? vueG(g, S.gk, R) : new Set(), peut = O.edition || S.fin || S.gbloque || (regOn() && S.rph === 'trouble') ? new Set() : new Set(voisinsG(g, S.gp));
    const su = (O.edition || O.meneur) && g.sorte === 'dalles' ? surD() : null; z.classList.toggle('g-brouille', regOn() && S.rph === 'trouble');   // V72 : les dalles sûres de la règle du moment
    z.querySelectorAll('.g-case').forEach(n => { const i = +n.dataset.g; if(su) n.classList.toggle('sure', su.has(i)); n.classList.toggle('vu', vue.has(i)); n.classList.toggle('peut', peut.has(i)); n.classList.toggle('casse', S.casses.has(i)); n.classList.toggle('pas', S.gvus.has(i)); });
    const pose = (el, i) => { if(!el) return; const [r, c] = rcG(g, i); el.style.setProperty('--x', c); el.style.setProperty('--y', r); };
    const mo = z.querySelector('.g-moi'); pose(mo, S.gp); if(mo) mo.classList.remove('pris', 'tombe');
    const ga = z.querySelector('.g-garde'); if(ga && R.length){ const a = R[S.gk % R.length]; pose(ga, a); const d = ga.querySelector('.g-dir'); if(d) d.style.setProperty('--a', dirG(g, a, R[(S.gk + 1) % R.length]) + 'deg'); }
    z.classList.toggle('fini', S.fin);
  }
  function bougerG(q){   // un pas du joueur vers la case q (-1, ou sa propre case : il attend)
    const g = X.grille, ronde = g.sorte === 'ronde';
    if(O.edition || S.fin || S.gbloque) return;
    if(q < 0 || q === S.gp){ if(!ronde) return; q = S.gp; }
    else if(!voisinsG(g, S.gp).includes(q)) return;
    if(ronde){
      const R = rondeG(g), L = R.length;
      if(L && vueG(g, S.gk, R).has(q)){ S.gp = q; finG('pris'); return; }   // il entre dans son regard
      S.gp = q;
      if(q === g.arrivee){ majGrille(); finG('gagne'); return; }
      if(L){ S.gk = (S.gk + 1) % L; if(vueG(g, S.gk, R).has(q)){ majGrille(); finG('pris'); return; } }   // le gardien avance, et le voit
      vib(8); majGrille(); return;
    }
    if(regOn()){   // V72 : la règle du moment ; brouillée, on ne bouge plus
      if(S.rph === 'trouble'){ vib(30); astuce(g.regles.bloque); return; }
      S.gp = q;
      if(!sureR(g, q, regleC())){ S.casses.add(q); majGrille(); finG('tombe'); return; }
      S.gvus.add(q); vib(8); majGrille(); if(q === g.arrivee) finG('gagne'); return;
    }
    S.gp = q;
    if(!g.sures.includes(q)){ S.casses.add(q); majGrille(); finG('tombe'); return; }   // la dalle cède
    S.gvus.add(q); vib(8); majGrille();
    if(q === g.arrivee) finG('gagne');
  }
  function finG(k){
    const z = $r('.g-plateau');
    if(k === 'gagne'){ S.fin = true; S.gquoi = 'gagne'; diffG(); if(z) z.classList.add('fini'); setTimeout(() => gagne(X.reponse.gagneTitre, X.reponse.gagneTexte), 600); return; }
    S.gbloque = true; S.gquoi = k; majGrille(); const mo = z && z.querySelector('.g-moi'); if(mo) mo.classList.add(k);
    if(O.meneur && k === 'tombe') crac();   // V52 : chez le meneur, la dalle fait « crac »   // pris : il clignote ; la dalle cède : il tombe
    rate(null);
    setTimeout(() => { S.gbloque = false; S.gquoi = ''; S.gp = X.grille.depart; S.gk = 0; S.gvus.clear(); if(regOn()) S.casses.clear(); majGrille(); }, MOINS ? 700 : 1400);   // retour au départ ; les dalles cassées le restent
  }
  /* V71 : à plusieurs téléphones : une flèche part au serveur ; le téléphone du plan (le chef) fait le pas et dit à tous où en est le plateau */
  function flecheG(d){
    if(O.edition || S.fin) return; const ro = rolesG();
    if(!ro.seul && O.direct && O.direct({t: 'geste', g: {k: 'veut', d}})){ vib(8); return; }
    pasG(d);
  }
  function pasG(d){
    const g = X.grille; if(S.fin || S.gbloque) return;
    if(d === 'attendre'){ bougerG(-1); return; }
    const D = DIRS_G.find(z => z[0] === d); if(!D) return;
    const [r, c] = rcG(g, S.gp), rr = r + D[1], cc = c + D[2], q = rr*g.cols + cc;
    if(rr < 0 || rr >= g.rangs || cc < 0 || cc >= g.cols || g.murs.includes(q)){ vib(30); astuce(X.astuces.mur); return; }
    bougerG(q);
  }
  let diffV = '';
  function diffG(){   // le chef dit à tous où en est le plateau (une seule fois par état)
    const ro = rolesG(); if(ro.seul || !ro.chef || !O.direct) return;
    const e = {k: 'etat', gp: S.gp, gk: S.gk, fin: S.fin, bloque: S.gbloque, quoi: S.gquoi, rk: S.rk, rn: S.rn, ph: S.rph, rt: S.rt, cs: [...S.casses], vs: [...S.gvus]}, v = JSON.stringify(e);   /* V72 : la règle, les dalles */ if(v === diffV) return; diffV = v; O.direct({t: 'geste', g: e});
  }
  function etatG(e){   // un autre téléphone reçoit l'état du plateau
    if(typeof e.gp !== 'number' || typeof e.gk !== 'number') return;
    S.gp = e.gp; S.gk = e.gk; S.gbloque = !!e.bloque; if(e.fin) S.fin = true;
    if(Number.isInteger(e.rk)){ S.rk = e.rk; if(Number.isInteger(e.rn)) S.rn = e.rn; S.rph = ['lire', 'encore', 'trouble'].includes(e.ph) ? e.ph : 'lire'; S.rt = Math.max(0, +e.rt || 0); }   // V72 : la règle du moment
    if(Array.isArray(e.cs)){ S.casses.clear(); e.cs.filter(Number.isInteger).forEach(i => S.casses.add(i)); }
    if(Array.isArray(e.vs)){ S.gvus.clear(); e.vs.filter(Number.isInteger).forEach(i => S.gvus.add(i)); }
    const q = ['pris', 'tombe', 'gagne'].includes(e.quoi) ? e.quoi : '', neuf = q && q !== S.gquoi; S.gquoi = q;
    majRegle(); majGrille(); const mo = $r('.g-moi'); if(neuf && q !== 'gagne'){ if(mo) mo.classList.add(q); rate(null); }
  }
  /* V72 : les dalles aux règles qui changent : la règle du moment, ses phases, qui lit, qui a le plan ; la sortie dessinée */
  function regOn(){ const g = X.grille; return X.modele === 'grille' && g.sorte === 'dalles' && g.regles.on; }
  function regleC(){ const L = X.grille.regles.liste; return L[S.rk % L.length]; }
  function surD(){ const g = X.grille; if(g.sorte !== 'dalles' || !g.regles.on) return new Set(g.sures); const r = regleC(), L = new Set(); for(let i = 0; i < g.cols*g.rangs; i++) if(sureR(g, i, r)) L.add(i); return L; }
  function liseurD(T, h){   // ceux qui lisent la règle : son téléphone (s'il joue ; sinon un autre, à la suite), ou tous sauf celui du plan
    const r = regleC(), N = T.length; if(r && r.tel){ const j = T.indexOf(r.tel); return [j >= 0 ? j : (r.tel - 1) % N]; }
    return T.map((t, j) => j).filter(j => j !== h);
  }
  function prenomsT(L){ const P = joueursO().filter(j => L.includes(+j.tel || 1)).map(j => j.prenom); return P.length ? P.join(' et ') : L.map(t => 'le téléphone ' + t).join(' et '); }
  function hRoleD(ro){   // à plusieurs : ce que fait ce téléphone (le plan, la règle, ou attendre son tour)
    const g = X.grille, pl = prenomsT([ro.T[ro.h]]), rg = prenomsT(ro.lit.map(j => ro.T[j])), f = t => esc(t.replace(/\{plan\}/g, pl).replace(/\{regle\}/g, rg));
    const L = [ro.plan ? ['rolePlanD', g.rolePlanD] : null, ro.regle && !ro.plan ? ['roleRegle', g.roleRegle] : null, !ro.plan && !ro.regle ? ['roleRienD', g.roleRienD] : null].filter(Boolean);
    return L.map(([k, t]) => `<p class="note g-role"${zk('grille.' + k)}>${f(t)}</p>`).join('');
  }
  function hRegle(ro){   // la règle du moment : nette (lire), pâlie avec « Vite ! » (encore), puis brouillée (trouble : on ne bouge plus) ; ailleurs : « … »
    const R = X.grille.regles, k = S.rk % R.liste.length, r = R.liste[k], voit = !!ro.regle, tot = S.rph === 'lire' ? R.lire : S.rph === 'encore' ? R.encore : R.trouble;
    const note = S.rph === 'encore' ? R.encoreTxt.replace(/\{s\}/g, S.rt) : S.rph === 'trouble' ? R.troubleTxt : '';
    return `<div class="g-regle ph-${S.rph}${voit ? '' : ' ailleurs'}" aria-live="polite"><span class="g-regle-t"><span${zk('grille.regles.titre')}>${esc(R.titre)}</span>${R.liste.length > 1 ? ` <small>${k + 1} / ${R.liste.length}</small>` : ''}</span>`
      + `<p class="g-regle-x"${voit ? zk('grille.regles.liste.' + k + '.texte') : ''}>${esc(voit ? texteR(r) : '…')}</p>`
      + `<p class="g-regle-n"${note ? '' : ' hidden'}>${esc(note)}</p><i class="g-regle-b" style="--p:${tot ? Math.max(0, Math.min(1, S.rt/tot)) : 0}"></i></div>`;
  }
  function majRegle(){   // la règle, sa barre, ce que fait chaque téléphone ; le plan qui change de main
    if(!regOn()) return; const ro = rolesG(), d = document.createElement('div'); d.innerHTML = hRegle(ro); const y = d.firstElementChild;
    zones().forEach(w => {
      const z = w.querySelector('.g-regle'); if(z){ z.className = y.className; ['.g-regle-t', '.g-regle-x', '.g-regle-n'].forEach(q => { const a = z.querySelector(q), b = y.querySelector(q); if(a && b && a.outerHTML !== b.outerHTML) a.replaceWith(b.cloneNode(true)); });
        const b = z.querySelector('.g-regle-b'); if(b) b.style.setProperty('--p', y.querySelector('.g-regle-b').style.getPropertyValue('--p')); }
      const rr = w.querySelector('.g-roles'); if(rr && !ro.seul){ const h = hRoleD(ro); if(rr.innerHTML !== h) rr.innerHTML = h; }
      const p = w.querySelector('.g-plateau'); if(p) p.classList.toggle('g-cache', !ro.plan);
    });
  }
  function ticR(){   // chaque seconde : nette (lire), « Vite ! » (encore), brouillée (trouble), puis la suivante ; à plusieurs, le chef compte et le dit aux autres
    if(!regOn() || O.edition || S.fin || document.hidden || !racine.isConnected) return;
    const ro = rolesG(); if(!ro.seul && !ro.chef) return;
    const R = X.grille.regles; if(!S.rt) S.rt = R.lire;
    if(S.rt > 1){ S.rt--; majRegle(); diffG(); return; }
    if(S.rph === 'lire' && R.encore){ S.rph = 'encore'; S.rt = R.encore; }
    else if(S.rph !== 'trouble'){ S.rph = 'trouble'; S.rt = R.trouble; }
    else { S.rk = (S.rk + 1) % R.liste.length; S.rn++; S.rph = 'lire'; S.rt = R.lire; }   // rn : combien de règles depuis le début (le plan change de main)
    majRegle(); majGrille(); diffG();
  }
  function dalleD(q){   // à plusieurs : le téléphone du plan touche une dalle ; le chef fait le pas
    const g = X.grille; if(S.fin || S.gbloque || q === S.gp || !voisinsG(g, S.gp).includes(q)) return;
    if(S.rph === 'trouble'){ vib(30); astuce(g.regles.bloque); return; }
    if(O.direct && O.direct({t: 'geste', g: {k: 'dalle', q}})){ vib(8); return; }
    bougerG(q);
  }
  function coteG(g){ const [r, c] = rcG(g, g.arrivee); return r === 0 ? 'haut' : r === g.rangs - 1 ? 'bas' : c === 0 ? 'gauche' : c === g.cols - 1 ? 'droite' : 'milieu'; }
  function hSortie(g){   // une vraie sortie : la porte ouverte dans le mur, la lumière du dehors, et son panneau ; au milieu du plateau : une trappe et ses marches
    const c = coteG(g), v = c === 'gauche' || c === 'droite' ? '0 0 80 100' : c === 'milieu' ? '0 0 100 100' : '0 0 100 80';
    const t = {haut: '', bas: 'rotate(180 50 40)', gauche: 'translate(0 100) rotate(-90)', droite: 'translate(80 0) rotate(90)', milieu: ''}[c];
    return `<span class="g-sortie s-${c}"><svg class="g-porte" viewBox="${v}" aria-hidden="true"><g${t ? ` transform="${t}"` : ''}>${c === 'milieu' ? TRAPPE_S : PORTE_S}</g></svg>`
      + (g.sortieTxt.trim() ? `<b class="g-sortie-t"${zk('grille.sortieTxt')}>${esc(g.sortieTxt)} ${{haut: '↑', bas: '↓', gauche: '←', droite: '→', milieu: '↓'}[c]}</b>` : '') + '</span>';
  }
  /* -- le plan -- */
  function geo(){   // où est chaque pièce, chaque porte, l'objet, dans le dessin (400 de large)
    const f = X.plan.fond, im = f !== 'dessin' && srcDe(O, f), ph = im && im.src ? PHOTOS[f] : null;
    if(!im || !im.src){ const g = {photo: null, H: 300, z: {}, portes: {}, objet: [350, 150]}; for(const [k, q] of Object.entries(PIECES)) g.z[k] = q.r; PORTES.forEach(d => { g.portes[d[0] + '-' + d[1]] = [(d[2] + d[4])/2, (d[3] + d[5])/2, d[2] === d[4]]; }); return g; }
    if(ph){ const k = 400/ph.w, H = ph.h*k, g = {photo: im.src, H, z: {}, portes: {}, objet: [ph.objet[0]*k, ph.objet[1]*k]};
      for(const [n, [a, b, c, d]] of Object.entries(ph.zones)) g.z[n] = [a*k, b*k, (c - a)*k, (d - b)*k];
      PORTES.forEach(d => { const m = ph.portes[d[0] + '-' + d[1]]; g.portes[d[0] + '-' + d[1]] = [m[0]*k, m[1]*k, d[2] === d[4]]; }); return g; }
    const H = 300, sx = x => (x - 10)/380*400, sy = y => (y - 10)/290*H, g = {photo: im.src, H, z: {}, portes: {}, objet: [sx(350), sy(150)]};   // une autre photo : la maison étirée sur toute la photo
    for(const [k, q] of Object.entries(PIECES)) g.z[k] = [sx(q.r[0]), sy(q.r[1]), q.r[2]/380*400, q.r[3]/290*H];
    PORTES.forEach(d => { g.portes[d[0] + '-' + d[1]] = [sx((d[2] + d[4])/2), sy((d[3] + d[5])/2), d[2] === d[4]]; });
    return g;
  }
  const rayon = () => nbP() <= 4 ? 14 : nbP() <= 6 ? 12 : 10.5;
  function slot(G, r, i){
    const [x, y, w, h] = G.z[r], n = nbP(), cx = x + w/2, cy = y + h/2;
    if(w/h > 2.5){ const sp = Math.min(36, (w - 30)/n); return [cx + (w > 200 ? 14 : 0) + (i - (n - 1)/2)*sp, cy]; }
    const cols = n <= 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n/cols), sx = Math.min(36, (w - 20)/cols), sy = Math.min(34, (h - 30)/rows), c = i % cols, l = Math.floor(i/cols);
    return [cx + (c - (cols - 1)/2)*sx, cy + 8 + (l - (rows - 1)/2)*sy];
  }
  const figurines = () => X.personnages.some(p => { const im = srcDe(O, p.pion); return im && im.src; });   // V36 : les figurines de Luc
  function troue([x1, y1, x2, y2]){   // le mur, moins les portes qui sont dessus
    const v = x1 === x2, s0 = v ? y1 : x1, s1 = v ? y2 : x2;
    const trous = PORTES.filter(d => v ? d[2] === x1 && d[4] === x1 : d[3] === y1 && d[5] === y1).map(d => v ? [Math.min(d[3], d[5]), Math.max(d[3], d[5])] : [Math.min(d[2], d[4]), Math.max(d[2], d[4])]).filter(([a]) => a > s0 && a < s1).sort((p, q) => p[0] - q[0]);
    const bouts = []; let s = s0; for(const [a, b] of trous){ bouts.push([s, a]); s = b; } bouts.push([s, s1]);
    return bouts.map(([a, b]) => v ? [x1, a, x1, b] : [a, y1, b, y1]);
  }
  function svgPlan(G){
    const H = G.H, VH = G.photo ? H : H + 10;   // V39 : le bac des pions n'est plus sous le plan : le plan remplit son cadre
    let s = `<svg viewBox="0 0 400 ${VH}" role="group" aria-label="Plan de la maison vu de dessus">`;
    if(G.photo){
      s += `<rect width="400" height="${VH}" fill="#1a140e"/><image class="plan-fond" href="${esc(G.photo)}" x="0" y="0" width="400" height="${H}" preserveAspectRatio="none"/>`;
      for(const [k, z] of Object.entries(G.z)) s += `<rect class="piece" data-r="${k}" tabindex="0" role="button" aria-label="${esc(pieceDe(X, k).nom)}" x="${z[0]}" y="${z[1]}" width="${z[2]}" height="${z[3]}" fill="transparent"/>`;
    } else {
      s += `<defs><pattern id="enq-parquet" width="14" height="7" patternUnits="userSpaceOnUse"><path d="M0 6.5H14M7 0V6.5" stroke="rgba(110,80,40,.13)" stroke-width="1"/></pattern>
        <pattern id="enq-carreaux" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 11.5H12M11.5 0V12" stroke="rgba(90,90,90,.14)" stroke-width="1"/></pattern>
        <pattern id="enq-dalles" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 15.5H16M15.5 0V16" stroke="rgba(70,110,60,.14)" stroke-width="1"/></pattern></defs>
        <rect width="400" height="${VH}" fill="#efe6d4"/>`;
      for(const [k, q] of Object.entries(PIECES)) s += `<rect class="piece" data-r="${k}" tabindex="0" role="button" aria-label="${esc(pieceDe(X, k).nom)}" x="${q.r[0]}" y="${q.r[1]}" width="${q.r[2]}" height="${q.r[3]}" fill="${q.sol}"/>`;
      const TEX = {cui: 'carreaux', ver: 'dalles'};
      for(const [k, q] of Object.entries(PIECES)) s += `<rect x="${q.r[0]}" y="${q.r[1]}" width="${q.r[2]}" height="${q.r[3]}" fill="url(#enq-${TEX[k] || 'parquet'})" pointer-events="none"/>`;
      s += `<g pointer-events="none" fill="#d6c3a0" stroke="#9c8a6c" stroke-width="1"><rect x="96" y="14" width="30" height="24" rx="2"/><circle cx="104" cy="21" r="3.5" fill="none"/><circle cx="118" cy="21" r="3.5" fill="none"/><circle cx="104" cy="31" r="3.5" fill="none"/><circle cx="118" cy="31" r="3.5" fill="none"/>
        <rect x="112" y="40" width="14" height="48" rx="2"/><rect x="200" y="14" width="64" height="10" rx="2"/><rect x="178" y="63" width="44" height="22" rx="4"/>
        <rect x="374" y="14" width="12" height="112" rx="1"/><path d="M374 30H386M374 46H386M374 62H386M374 78H386M374 94H386M374 110H386" fill="none"/>
        <rect x="84" y="138" width="150" height="14" rx="3" fill="#e2cfae" stroke="#c4ad87"/><ellipse cx="80" cy="243" rx="48" ry="32" fill="#e3c9a4" stroke="#c4ad87"/><rect x="12" y="222" width="8" height="38" fill="#b9a27e"/><rect x="38" y="282" width="84" height="13" rx="4"/>
        <rect x="172" y="280" width="76" height="15" rx="2"/><g fill="#9cbf8f" stroke="#6f9463"><circle cx="286" cy="285" r="9"/><circle cx="376" cy="285" r="9"/></g></g>`;
      for(const [k, q] of Object.entries(PIECES)) s += `<text x="${q.r[0] + 8}" y="${q.r[1] + (k === 'cou' ? 30 : 21)}" font-family="'Cormorant Garamond',Georgia,serif" font-style="italic" font-weight="600" font-size="15" fill="#6a5b49" pointer-events="none"${zk('pieces.' + k)}>${esc(pieceDe(X, k).nom)}</text>`;
      s += '<g pointer-events="none" fill="none" stroke="#2b2520" stroke-linecap="square">';
      MURS.forEach((m, i) => troue(m).forEach(([a, b, c, d]) => { s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${i < 4 ? 8 : 5}"/>`; }));
      s += '</g><g pointer-events="none" stroke-linecap="square"><path d="M270 300H390M390 170V300" stroke="#cfe0e6" stroke-width="7" fill="none"/><path d="M270 300H390M390 170V300" stroke="#6c8f9c" stroke-width="1.3" fill="none"/></g><g pointer-events="none" fill="none" stroke="#8d7b62" stroke-width="1.2">';
      PORTES.forEach(([, , x1, y1, x2, y2, dx, dy]) => {
        const L = Math.hypot(x2 - x1, y2 - y1), sx = x1 + dx*L, sy = y1 + dy*L;
        let da = Math.atan2(y2 - y1, x2 - x1) - Math.atan2(sy - y1, sx - x1); while(da > Math.PI) da -= 2*Math.PI; while(da <= -Math.PI) da += 2*Math.PI;
        s += `<line x1="${x1}" y1="${y1}" x2="${sx}" y2="${sy}" stroke-width="2"/><path d="M${sx} ${sy}A${L} ${L} 0 0 ${da > 0 ? 1 : 0} ${x2} ${y2}" stroke-dasharray="3 3"/>`;
      });
      s += '</g>';
    }
    s += `<g class="traj" pointer-events="none"></g><g class="marques" pointer-events="none"></g><g class="pions"></g></svg>`;
    return s;
  }
  /* -- les blocs -- */
  const vu = b => !b.cache;
  // V39 : les pions à placer et les messages du plan ont leur bloc ; un jeu mis en ligne avant (sans leur boîte) les garde sous le plan ; des pions cachés restent sous le plan
  const H_PIONS = '<div class="bacpions" tabindex="0" role="group" aria-label="Les pions à placer"></div>';
  const H_ETAT = '<p class="etat" aria-live="polite"></p><div class="row" style="margin-top:8px"><button class="btn ghost copie t-bloc" type="button" hidden></button></div>';
  const dans = id => { const bx = boites(); if(!bx) return false; const b = X.blocs.find(x => x.id === id); return !bx[id] || !b || (id === 'pions' && b.cache); };
  // V68 : chaque version (jusqu'à 4) : une photo, un texte, une bande sonore, une vidéo ; un seul téléphone : toutes se voient
  const aMoi = (id, k) => { const r = X.repartir || {}, ou = r.ou || {}, Rp = telIci(O.partie, O.edition || O.meneur); if(!Rp) return true;   // V79 : cette partie d'un bloc, sur ce téléphone ?
    const L = ou[id + '.' + k]; if(L) return repA(L, Rp, r.regles);
    if(!Object.keys(ou).length && !(O.partie && (O.partie.apercuRep || O.partie.ecran))) return true;   // V80 : rien de réparti sur cette page : tout partout
    return !!(r.blocs || {})[id]; };   // V80 : pas encore placée : seulement si son bloc entier l'est (il est caché ailleurs)
  const VPi = () => versions(X, 'photo').map((o, i) => ({i, v: o.v})).filter(o => aMoi('photo', o.i) && o.v.photo && srcDe(O, o.v.photo)), VP = () => VPi().map(o => o.v);
  const VT = () => versions(X, 'texte').map((o, i) => Object.assign({i}, o)).filter(o => aMoi('texte', o.i) && o.v.texte.trim());
  const VS = () => versions(X, 'son').map((o, i) => Object.assign({i}, o)).filter(o => aMoi('son', o.i) && (sonDe(image(o.v.enreg)) || (o.v.texte.trim() && (peutParler || O.edition))));
  const VV = () => versions(X, 'video').map((o, i) => Object.assign({i}, o)).filter(o => aMoi('video', o.i) && image(o.v.video));
  const plein = b => b.id === 'photo' ? (O.edition && X.plus.photo.length ? true : VP().length > 0) : b.id === 'texte' ? VT().length > 0 : b.id === 'indices' ? X.indices.some((s, k) => indPlein(k))
    : b.id === 'son' ? VS().length > 0 : b.id === 'video' ? VV().length > 0 : b.id === 'coupe' ? coupePleine() : b.id === 'code' ? !!X.code.texte.trim() : b.id === 'pieges' ? !O.dessinerFen && X.pieges.informer && !!X.pieges.annonce.trim() && Object.keys(PIEGES).some(pgOn) :   /* V101 : l'annonce est une fenêtre */ /^reponse[234]$/.test(b.id) ? !!hRepK(+b.id.slice(7) - 1) : b.id === 'reponse' ? (X.modele === 'plan' ? aMoi('reponse', 'qui') || aMoi('reponse', 'quand') : X.modele !== 'ordre' || X.ordre.sorte !== 'puzzle')
    : b.id === 'ordre' && repO() ? X.ordre.liste.some((e, i) => aMoi('ordre', i)) : b.id === 'temoignages' ? X.personnages.some((p, i) => aMoi('temoignages', i)) : true;   // V81 : chaque témoignage sur son téléphone   // V67 ; V69 : un puzzle n'a pas de réponse ; V79 : la réponse et les cases, chacune sur son téléphone
  const libSon = (L, o) => o.v.bouton + (L.length > 1 && L.every(z => z.v.bouton === o.v.bouton) ? ' ' + (o.i + 1) : '');   // V68 : plusieurs bandes sonores au même nom : numérotées
  const hVideo = (o, n) => { const v = image(o.v.video); if(!v) return '';
    return `<div class="bv" data-i="${o.i}" data-rep="video.${o.i}">${v.type === 'video' && v.affiche ? `<img alt="" src="${esc(v.affiche)}" draggable="false">` : v.type === 'video' ? `<video muted playsinline preload="metadata" src="${esc(v.src)}#t=0.5"></video>` : `<img alt="" src="${esc(v.src)}" draggable="false">`}`
      + (finiV(o.i) && !O.edition ? `<span class="bv-fin">${esc(X.astuces.vue)}</span>` : VUV.has(o.i) ? bvActs(o.i) : `<button type="button" class="bv-voir" data-i="${o.i}" aria-label="Regarder la vidéo${n > 1 ? ' ' + (o.i + 1) : ''}">▶</button>`)
      + (O.edition && foisV(o.i) ? `<span class="bv-fois">👁 ${foisV(o.i)}×</span>` : '') + '</div>'; };   // V106 : vue N fois
  /* V95 : la vidéo vue (fermée, ou finie) : « Réécouter » et, à plusieurs téléphones en direct, « Envoyer vers » */
  const VUV = new Set();
  const bvT = (c, k, i, plus) => { const a = allureT(X.envoi.t[k]); return `<button type="button" class="${c} ${a.cls}" style="${a.style.replace(/"/g, '&quot;')}" data-i="${i}"${plus || ''}><span class="contenu">${esc(X.envoi[k])}</span></button>`; };   // V97 : l'allure d'une touche de la page
  const bvActs = i => `<div class="bv-acts">` + bvT('bv-re', 'reecouter', i) + (peutEnvoyer() ? bvT('bv-env', 'envoyer', i, ' aria-haspopup="true"') : '') + (peutEcran() ? bvT('bv-ec', 'ecran', i) : '') + '</div>';
  const peutEnvoyer = () => !O.edition && !!O.envoyerVideo && autresTels(O.partie).length > 0;
  const peutEcran = () => !O.edition && !!O.envoyerVideo && !!window.ECRAN_COMMUN && !!O.partie && O.partie.ensemble === 'chacun' && !!telIci(O.partie);   // V104 D : « Lire sur l'écran commun »
  function vueVideo(i){ const deja = VUV.has(i); VUV.add(i); zones().forEach(z => z.querySelectorAll('.bv[data-i="' + i + '"]').forEach(b => { const x = b.querySelector('.bv-voir, .bv-acts');
    if(finiV(i)){ if(x) x.outerHTML = `<span class="bv-fin">${esc(X.astuces.vue)}</span>`; } else if(!deja && x && x.classList.contains('bv-voir')) x.outerHTML = bvActs(i); })); }
  function regarderV(i){ const o = VV().find(z => z.i === i), v = o && image(o.v.video); if(!v || (!O.edition && finiV(i))) return; if(!O.edition){ S.vusN[i] = (S.vusN[i] || 0) + 1; if(foisV(i) && S.vusN[i] === 1 && pgOn('vue')) toastP('vue'); }
    taire(); const g = voirVideo(v, ''); if(!g) return;
    if(o.v.cle && o.v.cle.on){ const w = g.querySelector('.g-video, video, .anim'); if(w){ const c = document.createElement('div'); c.className = 'cv-cadre'; w.parentNode.insertBefore(c, w); c.appendChild(w); cleVideo(c, w, o.v.cle, !!w.apercu); } }   // V121 : la clé, seulement en pause
    const fin = () => vueVideo(i), w = g.querySelector('video, .anim'); if(w) w.addEventListener('ended', fin);   // V112 : .anim : l'aperçu
    const t = setInterval(() => { if(!g.isConnected){ clearInterval(t); fin(); } }, 400); }
  /* V120 : la feuille découpée : ma bande (k sur N) ; dans l'atelier, la feuille entière, mise en page pour 4 téléphones, avec ses coupes en pointillés ;
     sur l'écran commun ou seul : la feuille entière */
  const coupePleine = () => { const C = X.coupe; return C.sorte === 'photo' ? !!(C.photo && image(C.photo)) || (O.edition && !!C.photo) : !!C.texte.trim(); };
  const hCoupe = () => { const C = X.coupe, Rp = O.edition ? null : telIci(O.partie, O.meneur), N = O.edition ? 4 : Rp && Rp.moi !== 99 ? Rp.N : 1, k = O.edition || N < 2 ? 0 : Math.min(Rp.moi, N);
    const im = C.sorte === 'photo' && C.photo ? image(C.photo) : null, pol = ((O.polices || {})[C.police]) || '';
    const fe = C.sorte === 'photo' ? (im && im.src ? `<img alt="" src="${esc(im.type === 'video' && im.affiche ? im.affiche : im.src)}" draggable="false">` : O.edition ? aFaire(C.idee) : '')
      : `<div class="fc-txt" style="font-size:${C.taille}px${pol ? ';font-family:' + esc(pol) : ''}">${esc(C.texte).replace(/\n/g, '<br>')}</div>`;
    const coupes = !k && N > 1 ? Array.from({length: N - 1}, (z, i) => `<span class="fc-coupe" style="left:${(i + 1)*LARG_FC}px"></span>`).join('') : '';
    return `<div class="fc" data-n="${N}" data-k="${k}"><div class="fc-vue"><div class="fc-feuille${C.sorte === 'photo' ? ' fc-ph' : ''}" style="width:${N*LARG_FC}px;background:${C.fond};color:${C.encre}">${fe}${coupes}</div></div>`
      + `<div class="fc-bas">${k ? `<span class="fc-num"${zk('coupe.morceau')}>${esc(C.morceau.replace(/\{k\}/g, k).replace(/\{n\}/g, N))}</span>` : '<span></span>'}<button type="button" class="btn ghost fc-grand t-bloc"${zk('coupe.bouton')}>${esc(C.bouton)}</button></div>`
      + ((N > 1 || O.edition) && C.aide.trim() ? `<p class="note fc-aide"${zk('coupe.aide')}>${esc(C.aide)}</p>` : '') + '</div>'; };
  let PARTS = null;
  // V64 (Luc, 08/12 : « On va enlever les étiquettes où il est marqué facile. Et le chapitre, là où il est marqué à plusieurs, facile, sympathique, ça on va l'enlever ») :
  // l'atelier ne règle plus à qui va chaque partie : à plusieurs, chacun voit toute l'énigme (b.pour reste dans les données ; PARTAGER remet la répartition d'avant)
  const PARTAGER = false;
  function parts(){   // V46 : à plusieurs, à qui va chaque partie (O.partie : les joueurs, leur âge, leur téléphone ; moi : le téléphone que voici)
    const pa = O.partie, J = pa && Array.isArray(pa.joueurs) ? pa.joueurs.filter(j => j && txt(j.prenom).trim()) : [];
    if(!PARTAGER || O.edition || J.length < 2) return null;
    const N = [...new Set(X.blocs.filter(b => !b.cache && b.pour !== 'tous').map(b => b.pour))];
    const debut = new Set(); let av = '';   // le prénom (ou « chez qui ») une fois, au début de chaque suite de parties pour le même joueur
    X.blocs.forEach(b => { if(b.cache || !plein(b)) return; if(b.pour !== 'tous' && b.pour !== av) debut.add(b.id); av = b.pour; });
    return N.length ? {J, R: repartir(J, N), debut, moi: pa.ensemble === 'chacun' && +pa.moi > 0 ? +pa.moi : 0, mots: pa.mots && typeof pa.mots === 'object' ? pa.mots : {}} : null;
  }
  function bloc(b){
    const id = b.id;
    const h = {
      titre: () => `<h1${zk('titre')}>${esc(X.titre)}</h1>`,   // V64 (Luc : « enlever les étiquettes […] sur toutes les zones du jeu […] j'en ai pas besoin ») : X.etiquettes reste dans les données, sans se montrer
      photo: () => { const L = O.edition ? versions(X, 'photo').map((o, i) => ({i, v: o.v})) : VPi();   // V68 : plusieurs photos : côte à côte, dans le même cadre (dans l'atelier : aussi celles à faire)
        if(L.length < 2) return L.length && L[0].i ? media(srcDe(O, L[0].v.photo), 'photo') : media(srcDe(O, X.photo), 'photo');   // V79 : la seule photo de ce téléphone
        return `<div class="multi m-${L.length}">${L.map(o => { const v = o.v, im = v.photo && srcDe(O, v.photo); return (im ? media(im, 'photo') : aFaire(v.idee)).replace(/^<(\w+)/, '<$1 data-rep="photo.' + o.i + '"'); }).join('')}</div>`; },   // V79 : sa clé (répartir), sans changer la mise en page
      texte: () => VT().map((o, i) => { const a = sonDe(image(o.v.enreg)) || (peutParler && o.v.voix);   // V77 : sa voix : le petit micro à côté
        const p = `<p class="lead" data-rep="texte.${o.i}"${zk(o.kt)}>${esc(o.v.texte)}</p>`;
        return a ? `<div class="t-voix" data-rep="texte.${o.i}">${p}<button type="button" class="micro t-dire" data-tv="${i}" aria-label="Écouter" aria-pressed="false">${MICRO}</button></div>` : p; }).join(''),   // V68 : plusieurs textes, l'un sous l'autre
      son: () => { const L = VS(); return `<div class="bs">${L.map(o => `<button type="button" class="btn bs-joue t-bloc" data-i="${o.i}" data-rep="son.${o.i}" aria-pressed="false"${zk(o.k + 'bouton')}>🔊 ${esc(libSon(L, o))}</button>`).join('')}</div>`; },   // V67 : la bande sonore : sa touche ; V68 : une par bande sonore
      video: () => { const L = VV(); if(!L.length) return '';   // V67 : la vidéo : son image, ▶ : en grand, avec le son ; V68 : plusieurs, côte à côte
        return L.length < 2 ? hVideo(L[0], 1) : `<div class="multi bvs m-${L.length}">${L.map(o => hVideo(o, L.length)).join('')}</div>`; },
      coupe: () => hCoupe(),   // V120
      code: () => `<div class="mc">${X.code.titre.trim() ? `<p class="mc-t"${zk('code.titre')}>${esc(X.code.titre)}</p>` : ''}<div class="mc-txt" style="font-size:${X.code.taille}px" role="img" aria-label="Un message écrit en code">${texteCode(X.code.texte)}</div></div>`,   // V121
      regles: () => `<div class="card"><h3${zk('regles.titre')}>${esc(X.regles.titre)}</h3><p${zk('regles.texte')}>${esc(X.regles.texte)}</p></div>`,
      heures: () => `<div class="onglets heures" aria-label="L'heure"></div>`,
      plan: () => `${sol ? '<p class="sol-titre">La solution : place chacun où il était vraiment.</p>' : ''}<div class="plan"></div>${dans('pions') ? H_PIONS : ''}${dans('etat') ? H_ETAT : ''}`,
      pions: () => H_PIONS,
      etat: () => H_ETAT,
      temoignages: () => `<h2${zk('temoignages.titre')}>${esc(X.temoignages.titre)}</h2><div class="onglets temoins"></div><div class="card dit-carte" style="margin-top:10px"></div>`,
      carnet: () => `<h2${zk('carnet.titre')}>${esc(X.carnet.titre)}</h2><div class="carnet-boite"><table class="carnet"></table></div><div class="row"><button class="btn ghost verifier t-bloc" type="button"${zk('carnet.verifier')}>${esc(X.carnet.verifier)}</button><button class="btn ghost effacer t-bloc" type="button"${zk('carnet.effacer')}>${esc(X.carnet.effacer)}</button></div><p class="note verif"></p>`,
      cartes: () => hCartes(),   // V47
      ordre: () => hOrdre() + (X.blocs.some(b => b.id === 'reponse' && !b.cache) ? '' : hCompteur() + hRepPlus()),   // V107 : sans « La réponse » (le puzzle), les autres réponses viennent sous les cases
      grille: () => hGrille() + (BLOCS.grille.includes('reponse') ? '' : hCompteur() + hRepPlus()),   // V48   // V98 : un plateau n'a pas « La réponse » : les autres énigmes, dessous
      pieges: () => `<p class="note pg-annonce"${zk('pieges.annonce')}>${esc(X.pieges.annonce)}</p>`,   // V73 : l'annonce des pièges
      reponse: () => hCompteur() + (X.modele === 'cartes' ? hRepC()
        : X.modele === 'ordre' ? hRepO()   // V69
        : X.modele === 'simple' && X.reponse.clavier === 'chiffres' ? `<div class="card choix code${serieA() ? ' a-serie' : ''}" tabindex="-1"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3>${serieA() ? hDessin(X.reponse.essais) : ''}${hPave()}</div>`
        : X.modele === 'simple' && X.reponse.clavier === 'lettres' ? hPendu()
        : X.modele === 'simple' && X.reponse.clavier === 'molettes' ? hMolettes()   // V106
        : X.modele === 'simple' && X.reponse.clavier === 'paires' ? hPaires()
        : X.modele === 'simple' && X.reponse.clavier === 'zones' ? hZones()
        : X.modele === 'plan'
        ? `<div class="card choix"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3>${X.reponse.aide ? `<p${zk('reponse.aide')}>${esc(X.reponse.aide)}</p>` : ''}${aMoi('reponse', 'qui') ? `<div class="rp-part" data-rep="reponse.qui">${X.reponse.libQui.trim() ? `<p class="lib"${zk('reponse.libQui')}>${esc(X.reponse.libQui)}</p>` : ''}<div class="row qui"></div><div class="row"><button class="btn full accuser valp t-bloc" data-part="qui" type="button" disabled${zk('reponse.bouton')}>${esc(X.reponse.bouton)}</button></div><p class="rp-ok" data-part="qui" hidden>✓ ${esc(X.reponse.attenteTitre)}</p></div>` : ''}${aMoi('reponse', 'quand') ? `<div class="rp-part" data-rep="reponse.quand">${X.reponse.libQuand.trim() ? `<p class="lib"${zk('reponse.libQuand')}>${esc(X.reponse.libQuand)}</p>` : ''}<div class="row quand"></div><div class="row"><button class="btn full valp t-bloc" data-part="quand" type="button" disabled${zk('reponse.boutonQuand')}>${esc(X.reponse.boutonQuand)}</button></div><p class="rp-ok" data-part="quand" hidden>✓ ${esc(X.reponse.attenteTitre)}</p></div>` : ''}</div>`
        : `<div class="card choix"><h3${zk('reponse.question')}>${esc(X.reponse.question)}</h3><div class="row" style="flex-wrap:nowrap"><input type="text" class="rep" autocomplete="off" autocapitalize="off" aria-label="${esc(X.reponse.question)}"><button class="btn valider t-bloc" type="button"${zk('reponse.bouton')}>${esc(X.reponse.bouton)}</button></div></div>`).replace(/^<div class="card choix/, m => X.modele === 'simple' && (X.plus.reponses || []).length ? (aMoi('reponse', '0') ? '<div data-rep="reponse.0" class="card choix' : '<div hidden class="card choix') : m) + hRepPlus(),   // V86 : les autres réponses ; chacune peut aller sur son téléphone
      reponse2: () => hRepK(1), reponse3: () => hRepK(2), reponse4: () => hRepK(3),
      indices: () => X.indices.some((s, k) => indPlein(k)) ? (O.toucheIndice ? '<div class="hints"></div>' : zoneDe('indices') ?   /* V101 : la touche « Un indice ? » est une touche de la page */ '<div class="hints"></div><div class="bz-place"></div>' : `<div class="hints"></div><div class="row"><button class="btn ghost indice t-bloc" type="button"${zk('indiceBouton')}>${esc(X.indiceBouton)}</button></div>`) : ''
    }[id]();
    const A = PARTS, qui = A && b.pour !== 'tous' && A.R[b.pour];
    if(qui && qui.length){ const noms = qui.map(i => txt(A.J[i].prenom)).join(' et '), tete = A.debut.has(id);
      if(A.moi && !qui.some(i => (+A.J[i].tel || 1) === A.moi)){   // sur un autre téléphone : on dit chez qui elle est
        const cle = X.modele === 'ordre' ? (repO() ? 'reponse' : 'ordre') : X.modele === 'grille' ? 'grille' : 'reponse';   // V47 : là où l'on gagne
        if(!tete && id !== cle) return `<section class="enq-b enq-ailleurs" data-b="${id}"></section>`;
        return `<section class="enq-b enq-ailleurs" data-b="${id}"><p class="ailleurs"${zk('autre')}><span aria-hidden="true">📱</span> ${esc(txt(A.mots.autre, PARAM0.autre))} <b>${esc(noms)}</b></p>`
          + (id === cle ? `<div class="row"><button class="btn ghost trouve t-bloc" type="button"${zk('suite')}>${esc(txt(A.mots.suite).trim() ? A.mots.suite : PARAM0.suite)}</button></div>` : '') + '</section>'; }
      return `<section class="enq-b${choisi === id ? ' choisi' : ''}${plein(b) ? '' : ' vide'}" data-b="${id}">${tete ? `<div class="enq-qui-l"><span class="enq-qui q-${b.pour}">${esc(noms)}</span></div>` : ''}${h}</section>`;
    }
    return `<section class="enq-b${choisi === id ? ' choisi' : ''}${plein(b) ? '' : ' vide'}" data-b="${id}">${h}</section>`;
  }
  function tout(){
    const pc = O.format === 'pc', bx = boites();
    PARTS = parts();
    if(bx){   // V37 : chaque bloc dans sa boîte ; un bloc vide ne montre rien au joueur (dans l'atelier : sa place, avec son nom)
      racine.hidden = true; racine.innerHTML = '';
      X.blocs.forEach(b => {
        const z = bx[b.id]; if(!z || b.cache) return;
        const v = z.firstElementChild, haut = v ? v.scrollTop : 0, h = plein(b) ? bloc(b) : O.edition ? (b.id === 'photo' ? aFaire(X.photoIdee) : `<div class="enq-place">${esc(NOMS[b.id])}</div>`) : '';
        z.innerHTML = `<div class="enq enq-libre${pc ? ' pc' : ''}" data-b="${b.id}">${h}</div>`;
        z.firstElementChild.scrollTop = haut;
        z.classList.toggle('solution', sol && ['heures', 'plan', 'pions', 'etat', 'carnet'].includes(b.id));   // en plaçant la solution, l'atelier laisse toucher le plan
        ecouter(z);
      });
    } else {
      const L = X.blocs.filter(b => (vu(b) || b.id === 'pions') && (O.edition || plein(b)));
      let h = '', run = [];
      const vider = () => { if(!run.length) return; const g = run.filter(b => b.pc === 'gauche'), d = run.filter(b => b.pc === 'droite');
        h += g.length && d.length ? `<div class="enq-cols"><div>${g.map(bloc).join('')}</div><div>${d.map(bloc).join('')}</div></div>` : run.map(bloc).join(''); run = []; };
      L.forEach(b => { if(pc && b.pc !== 'large') run.push(b); else { vider(); h += bloc(b); } });
      vider();
      const haut = racine.scrollTop;
      racine.hidden = false;
      racine.className = 'enq' + (pc ? ' pc' : '') + (O.edition ? ' edition' : '');
      racine.innerHTML = `<div class="enq-int">${h}</div>`;
      racine.scrollTop = haut;
    }
    if(X.modele === 'plan'){
      const pl = $r('.plan'); if(pl){ const G = geo(); pl.innerHTML = svgPlan(G); pl.classList.toggle('photo-plan', !!G.photo); pl.classList.toggle('solution', sol); }
      rendreTemoin(); majChoix();
    }
    poserZones(); poserSous(); poserIndices(); poserPieges();   // V106
    const rep = $r('.rep'); if(rep) rep.value = S.rep;
    if(X.modele === 'plan') dessiner();
  }
  /* -- le plan : ce qui bouge -- */
  function etiquette(p, haut){   // V38 (Luc : « quand la souris glisse sur les personnages, que ça fasse apparaître son prénom ») : au survol, au toucher, en le tenant
    const fs = 13, w = Math.round(String(p.nom).length*fs*.56 + 16), h = fs + 9;
    return `<g class="etiq" aria-hidden="true"><rect x="${-w/2}" y="${haut - h - 3}" width="${w}" height="${h}" rx="${h/2}" fill="rgba(11,21,19,.9)" stroke="${p.couleur}" stroke-width="1.5"/>`
      + `<text y="${haut - 3 - h/2 + fs*.36}" text-anchor="middle" fill="#fbf7ef" font-family="Inter,system-ui,sans-serif" font-weight="600" font-size="${fs}">${esc(p.nom)}</text></g>`;
  }
  function figure(p, R, G){
    const im = srcDe(O, p.pion), choisi = S.pion === p.id, trait = G.photo ? '#fff' : '#0b1513';
    if(im && im.src){   // V36 (Luc : « Je t'avais donné les personnages avec leurs figurines. Il faut donc que ça soit les personnages. »)
      const FH = R*3.3, FW = FH*.56, bas = R*.75;
      return `<rect x="${-R - 4}" y="${bas - FH - 2}" width="${2*R + 8}" height="${FH + 6}" fill="transparent"/>
        <ellipse cx="1.5" cy="${R*.42 + 2}" rx="${R + 1}" ry="${R*.5}" fill="rgba(40,25,10,.35)"/>
        ${choisi ? `<ellipse cy="${R*.42}" rx="${R + 6}" ry="${R*.5 + 5}" fill="none" stroke="${trait}" stroke-width="2" stroke-dasharray="4 3"/>` : ''}
        <ellipse class="rond" cy="${R*.42}" rx="${R}" ry="${R*.46}" fill="${p.couleur}" stroke="#fff8ec" stroke-width="2"/>
        <image class="fig" href="${esc(im.src)}" x="${-FW/2}" y="${bas - FH}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMax meet"/>${etiquette(p, bas - FH)}`;
    }
    return `<circle r="${R + 7}" fill="transparent"/><circle cx="1.5" cy="3" r="${R}" fill="rgba(40,25,10,.3)"/>
      ${choisi ? `<circle r="${R + 5.5}" fill="none" stroke="${trait}" stroke-width="2" stroke-dasharray="4 3"/>` : ''}
      <circle class="rond" r="${R}" fill="${p.couleur}" stroke="#fff8ec" stroke-width="2.5"/>
      <text y="${R*.39}" text-anchor="middle" fill="#fff" font-family="Inter,system-ui,sans-serif" font-weight="600" font-size="${R + 1}">${esc((p.nom || '?')[0])}</text>${etiquette(p, -R - 8)}`;
  }
  function dessiner(){
    const svg = $r('.plan svg'), pos = P(), t = S.t, H = X.heures, PERS = X.personnages;
    const hs = $r('.heures'); if(hs) hs.innerHTML = H.map((h, k) => `<button type="button" data-t="${k}" class="${k === t ? 'on' : ''}" aria-pressed="${k === t}"${zk('heures.' + k)}>${esc(h)}</button>`).join('');
    const aF = document.activeElement, fP = aF && aF.closest && aF.closest('.pion') ? aF.closest('.pion').dataset.p : null;
    if(svg){
      const G = geo(), R = rayon(), focus = document.activeElement && document.activeElement.closest && document.activeElement.closest('.pion') ? document.activeElement.closest('.pion').dataset.p : null;
      let tr = '';
      if(t > 0) PERS.forEach((p, i) => {
        const a = pos[t - 1][p.id], b = pos[t][p.id]; if(!a || !b || a === b) return;
        const [x1, y1] = slot(G, a, i), [x2, y2] = slot(G, b, i), d = porte(a, b);
        if(d){ const m = G.portes[d[0] + '-' + d[1]], o = (i - (PERS.length - 1)/2)*5, mx = m[0] + (m[2] ? 0 : o), my = m[1] + (m[2] ? o : 0);
          tr += `<path d="M${x1} ${y1}L${mx} ${my}L${x2} ${y2}" fill="none" stroke="${p.couleur}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`; }
        else tr += `<path class="impossible" d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="#d1301f" stroke-width="2.5" stroke-dasharray="6 5" opacity=".9"/>`;
      });
      if(t > 0) PERS.forEach((p, i) => { const a = pos[t - 1][p.id]; if(!a || a === pos[t][p.id]) return; const [x, y] = slot(G, a, i); tr += `<circle class="fantome" cx="${x}" cy="${y}" r="${R*.65}" fill="${p.couleur}" opacity=".35"/>`; });
      svg.querySelector('.traj').innerHTML = tr;
      const groupes = {}; PERS.forEach(p => { const r = pos[t][p.id]; if(r) (groupes[r] = groupes[r] || []).push(p.nom); });
      let mq = '';
      for(const [r, l] of Object.entries(groupes)) if(l.length > 1){ const z = G.z[r]; mq += `<rect class="croise" x="${z[0] + 6}" y="${z[1] + 6}" width="${z[2] - 12}" height="${z[3] - 12}" rx="8" fill="none" stroke="#c46a12" stroke-width="${G.photo ? 3.5 : 2.5}" stroke-dasharray="7 5"/>`; }
      const [VX, VY] = G.objet, last = H.length - 1;
      mq += `<circle cx="${VX}" cy="${VY}" r="11" fill="#d6c3a0" stroke="#9c8a6c"/>`;
      if(t <= X.objet.intact) mq += dessinObjet(X.objet.forme, VX, VY, 'la');   // V59 : sa forme
      else if(t < last) mq += `<text x="${VX}" y="${VY + 5}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#6a5b49">?</text>`;
      else mq += dessinObjet(X.objet.forme, VX, VY, X.objet.fin);   // V59 : cassé, ou disparu
      svg.querySelector('.marques').innerHTML = mq;
      svg.querySelector('.pions').innerHTML = PERS.map((p, i) => {
        const r = pos[t][p.id]; if(!r) return '';
        const [x, y] = slot(G, r, i);
        return `<g class="pion${S.pion === p.id ? ' montre' : ''}" data-p="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(p.nom)}, ${esc(pieceDe(X, r).dans)}${S.pion === p.id ? ', choisi' : ''}" transform="translate(${x} ${y})">
          ${figure(p, R, G)}</g>`;
      }).join('');
    }
    dessinerBac(pos, t);
    if(fP){ const g = $r(`.pion[data-p="${fP}"]`); if(g && document.activeElement !== g) g.focus({preventScroll: true}); }
    const l = [], nom = id => (PERS.find(p => p.id === id) || {}).nom || '';
    const AS = (k, o) => esc(String(X.astuces[k] || ASTUCES0[k]).replace(/\{(\w+)\}/g, (m, c) => o[c] != null ? o[c] : m));   // V102 : écrites dans l'atelier
    if(S.pion) l.push(`<span>${AS('choisi', {nom: nom(S.pion)})}</span>`);
    if(!Object.keys(pos[t] || {}).length) l.push(`<span>${AS('personne', {heure: H[t]})}</span>`);
    PERS.forEach(p => {
      const a = t > 0 && pos[t - 1][p.id], b = pos[t][p.id], c = t < H.length - 1 && pos[t + 1][p.id];
      if(a && b && !voisin(a, b)) l.push(`<span class="mal">${AS('impossible', {nom: p.nom, trajet: pieceDe(X, a).de + ' (' + H[t - 1] + ') ' + pieceDe(X, b).a + ' (' + H[t] + ')'})}</span>`);
      if(b && c && !voisin(b, c)) l.push(`<span class="mal">${AS('impossible', {nom: p.nom, trajet: pieceDe(X, b).de + ' (' + H[t] + ') ' + pieceDe(X, c).a + ' (' + H[t + 1] + ')'})}</span>`);
    });
    const groupes = {}; PERS.forEach(p => { const r = (pos[t] || {})[p.id]; if(r) (groupes[r] = groupes[r] || []).push(p.nom); });
    for(const [r, n] of Object.entries(groupes)) if(n.length > 1) l.push(`<span class="croise">${AS('croise', {heure: H[t], noms: n.slice(0, -1).join(', ') + ' et ' + n[n.length - 1], lieu: pieceDe(X, r).dans})}</span>`);
    const et = $r('.etat'); if(et) et.innerHTML = l.join('');
    const cp = $r('.copie'); if(cp){ const peut = t > 0 && PERS.some(p => pos[t - 1][p.id] && !pos[t][p.id]); cp.hidden = !peut; cp.textContent = t > 0 ? `Reprendre les positions de ${H[t - 1]}` : ''; }
    const ca = $r('.carnet');
    if(ca) ca.innerHTML = `<thead><tr><th scope="col">Heure</th>${PERS.map(p => `<th scope="col"><span class="pt" style="background:${p.couleur}"></span>${esc(p.nom)}</th>`).join('')}</tr></thead><tbody>${H.map((h, k) => {
      const n = {}; PERS.forEach(p => { const r = pos[k][p.id]; if(r) n[r] = (n[r] || 0) + 1; });
      return `<tr data-t="${k}" class="${k === t ? 'on' : ''}"><td>${esc(h)}</td>${PERS.map(p => { const r = pos[k][p.id]; return `<td class="${r && n[r] > 1 ? 'x' : ''}">${r ? esc(pieceDe(X, r).court) : '·'}</td>`; }).join('')}</tr>`;
    }).join('')}</tbody>`;
  }
  function dessinerBac(pos, t){   // V39 (Luc : « j'aurais presque voulu pouvoir les mettre aussi verticalement, comme une cartouche sur le côté ») : les pions pas encore placés
    const bz = $r('.bacpions'); if(!bz) return;
    const PERS = X.personnages, N = Math.max(1, PERS.length), R = rayon(), fig = figurines(), FH = R*3.3, vert = enColonne(bz);
    const hh = fig ? FH + R*.2 : 2*R + 6, oy = fig ? FH - R*.75 : R + 3, SW = 2*R + 24, PAD = 8, LW = 92;
    let W, VH, place;
    if(vert){ const SH = hh + 10; W = Math.max(SW + 20, 100); VH = 34 + N*SH + 4; place = i => [W/2, 34 + i*SH + 5 + oy]; }
    else { W = LW + N*SW + 8; VH = hh + 2*PAD; place = i => [LW + (i + .5)*SW, PAD + oy]; }
    let k = 0;
    const pions = PERS.map(p => { if(pos[t][p.id]) return ''; const [x, y] = place(k++);
      return `<g class="pion${S.pion === p.id ? ' montre' : ''}" data-p="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(p.nom)}, à placer${S.pion === p.id ? ', choisi' : ''}" transform="translate(${x} ${y})">${figure(p, R, {photo: null})}</g>`; }).join('');
    bz.innerHTML = `<svg viewBox="0 0 ${W} ${VH}" aria-hidden="false"><text x="${vert ? W/2 : 16}" y="${vert ? 24 : VH/2 + 6}"${vert ? ' text-anchor="middle"' : ''} font-family="'Cormorant Garamond',Georgia,serif" font-style="italic" font-weight="600" font-size="17" fill="#6a5b49" pointer-events="none">À placer</text>${pions}</svg>`;
    bz._vert = vert;
    if(ro){ ro.disconnect(); ro.observe(bz); }
  }
  function rendreTemoin(){
    const tb = $r('.temoins'), c = $r('.dit-carte'); if(!tb || !c) return;
    const ici = X.personnages.map((p, i) => i).filter(i => aMoi('temoignages', i)); if(!ici.length) return;   // V81 (Luc, 09/12 : « celui d'Oscar, sur le téléphone 1, le témoignage de Lise sur le téléphone 2 ») : ceux de ce téléphone
    if(!ici.includes(S.temoin)) S.temoin = ici[0]; c.dataset.rep = 'temoignages.' + S.temoin;
    tb.innerHTML = X.personnages.map((p, i) => !ici.includes(i) ? '' : `<button type="button" data-i="${i}" data-rep="temoignages.${i}" class="${i === S.temoin ? 'on' : ''}" aria-pressed="${i === S.temoin}"><span class="pt" style="background:${p.couleur}"></span><span${zk('personnages.' + i + '.nom')}>${esc(p.nom)}</span></button>`).join('');
    const p = X.personnages[S.temoin], en = image(p.enreg), vid = en && en.type === 'video', son = sonDe(en), T = X.temoignages;
    taire();
    const ph = vid ? `<button type="button" class="t-vid" aria-label="${esc(T.regarder || 'Regarder')} : ${esc(p.nom)}">${en.affiche ? `<img class="portrait" alt="" src="${esc(en.affiche)}" draggable="false">` : media(srcDe(O, p.photo), 'portrait') || '<span class="portrait t-noir"></span>'}<span class="t-play" aria-hidden="true">▶</span></button>`
      : media(srcDe(O, p.photo), 'portrait');   // V61 : filmé, la vidéo (son image, ▶) prend la place de la photo
    const mic = !vid && (son || (peutParler && p.dit)) ? `<button type="button" class="micro" aria-pressed="false" aria-label="Écouter ${esc(p.nom)}" title="Écouter ${esc(p.nom)}">${MICRO}</button>` : '';
    const ecrit = p.dit.trim() && (!p.sansTexte || O.edition || !(vid || son));   // V61 : ce qui est écrit peut être caché au joueur (il écoute, il regarde)
    const tch = !ecrit && vid && T.regarder.trim() ? `<button type="button" class="btn ghost t-bloc t-voir-t">▶ ${esc(T.regarder)}</button>`
      : !ecrit && son && T.ecouter.trim() ? `<button type="button" class="btn ghost t-bloc t-ecoute" aria-pressed="false">${MICRO}${esc(T.ecouter)}</button>` : '';
    c.innerHTML = `${ph}<h3><span class="pt" style="background:${p.couleur}"></span><span class="nom-temoin"${zk('personnages.' + S.temoin + '.nom')}>${esc(p.nom)}</span>${mic}</h3>${ecrit ? `<p class="dit${p.sansTexte && O.edition ? ' o-cache' : ''}"${zk('personnages.' + S.temoin + '.dit')}>« ${esc(p.dit)} »</p>` : ''}${tch ? `<div class="row t-row">${tch}</div>` : ''}`;
  }
  function majChoix(){
    const qu = $r('.qui'), qd = $r('.quand');
    if(qu) qu.innerHTML = X.personnages.map((p, i) => `<button class="btn ghost t-bloc t-choix${S.qui === p.id ? ' on' : ''}" type="button" data-q="${esc(p.id)}"><span class="pt" style="background:${p.couleur}"></span><span${zk('personnages.' + i + '.nom')}>${esc(p.nom)}</span></button>`).join('');
    if(qd) qd.innerHTML = X.heures.map((h, k) => `<button class="btn ghost t-bloc t-choix${S.quand === k ? ' on' : ''}" type="button" data-k="${k}"${zk('heures.' + k)}>${esc(h)}</button>`).join('');
    zones().forEach(z => z.querySelectorAll('.valp').forEach(b => { const q = b.dataset.part === 'qui'; b.disabled = S.fin || (q ? !S.qui || S.dq !== null : S.quand === null || S.dh !== null); }));   // V83 : chaque réponse, sa touche
    zones().forEach(z => z.querySelectorAll('.rp-ok').forEach(o => { o.hidden = (o.dataset.part === 'qui' ? S.dq : S.dh) === null; }));
  }
  function poser(id, r){
    const pos = P();
    if(r) pos[S.t][id] = r; else delete pos[S.t][id];
    S.pion = null; vib(15); const v = $r('.verif'); if(v) v.textContent = '';
    dessiner();
    if(sol && O.quandSolution) O.quandSolution(clone(X.solution));
  }
  /* V65 : un indice, avec l'accord de tous les joueurs ; puis sa fenêtre (« C'est noté »), puis il se range en bas de son bloc.
     À plusieurs téléphones (O.direct : par le serveur du jeu) : chacun répond, l'indice vient quand tous ont dit oui ; sur un seul téléphone à plusieurs : une fois ; seul : tout de suite */
  let VO = null;   // le vote en cours : {id, n, votes: {moi: oui ou non}, tous: [{moi, prenom}], moi, local, calme, nonDe}
  const joueursO = () => { const pa = O.partie; return pa && Array.isArray(pa.joueurs) ? pa.joueurs.filter(j => j && txt(j.prenom).trim()) : []; };
  const vt = (k, o) => String(X.vote[k] || '').replace(/\{(\w+)\}/g, (m, c) => o && o[c] != null ? o[c] : '');
  /* V124.437 (Luc, 28/12) : la solution, quand tous les indices ont été donnés : on demande d'abord (« Voulez-vous la solution ? »), à tous les téléphones ; vue une fois, la touche la remontre. V124.439 : « Visualiser la réponse » : le jeu pose alors les réponses (O.reveler), puis « Continuer » */
  const solPlein = () => { const W = O.dessinerFen && X.fenP && X.fenP.solution; return !!(W && W.elements.some(e => (e.type === 'texte' && (e.role === 'texte' || e.role === 'explique') && txt(e.texte).trim()) || (e.type === 'image' && e.role !== 'portrait' && (e.image || e.presente || e.photo360)))); };
  const solNue = () => !solPlein() && !S.fin && !!(O.peutReveler && O.peutReveler());   // V124.439 : pas de solution écrite : on peut quand même voir la réponse, et passer à la suite
  const estSol = n => n > 0 && n >= indicesL().length && (solPlein() || solNue());
  const motSol = () => !O.edition && !S.fin && estSol(S.ind) ? String(X.vote.toucheSol || '').trim() : '';   // V124.455 : ce que dit la touche « Un indice ? » quand il n'y a plus d'indices
  function noterOuvert(){ if(!O.edition) hote.querySelectorAll('.enq-gagne.enq-indice').forEach(x => { const f = x._noter; x._noter = null; if(f) f(); }); }   // V124.455
  function fenSolution(calme){ if(!calme) noterOuvert(); const W = X.fenP && X.fenP.solution, M = X.messages.indice; if(!solPlein()){ if(!calme && !O.edition && solNue()){ hote.querySelectorAll('.enq-gagne.enq-vote, .enq-gagne.enq-indice').forEach(x => x.remove()); if(!O.reveler() && X.reponse) gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); } return; } if(!W || !O.dessinerFen) return;
    if(!calme){ if(M.son === 'petit') son('indice'); else if(M.son === 'voix') dire(['titre', 'texte', 'explique'].map(k => roleT(W, k) || '').filter(t => t.trim()).join('. '), M.timbre); if(M.vibrer) vib(40); }
    hote.querySelectorAll('.enq-gagne.enq-vote, .enq-gagne.enq-indice').forEach(x => x.remove()); const ov = document.createElement('div'); ov.className = 'enq-gagne enq-indice enq-fenp enq-sol';
    const f = () => { if(M.son === 'voix') taire(); ov.remove(); if(calme || O.edition) return; if(!S.solVu){ S.solVu = true; if(O.quandSol) try{ O.quandSol(); }catch(e){} } };
    const reponse = () => { f(); if(calme || O.edition || (O.reveler && O.reveler())) return; if(X.reponse && !S.fin) gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); };
    const box = fenPOuvrir(ov, W, O, {chrono: !calme, cacher: !calme && !O.edition && O.revele && O.revele() ? ['voir'] : [], actions: {fermer: f, continuer: f, valider: f, reponse}}); hote.appendChild(ov); if(!box.querySelector('.el.touche')) ov.addEventListener('click', f);
    if(!calme) setTimeout(() => { const b = box.querySelector('.r-ok') || box.querySelector('.el.touche'); if(b && b.isConnected) b.focus({preventScroll: true}); }, 30); }
  function refuser(pr, deSol){   // V98 : « Si quelqu'un dit non » : sa fenêtre (X.fenP.refus), ou le message d'avant ; V124.437 : deSol : c'était la solution
    if(deSol){ const de = pr ? vt('refusDe', {prenom: pr}) : ''; if(X.fenP && X.fenP.refus && O.dessinerFen) toastFen(hote, X.vote.refusSol, X.fenP.refus, '', O, false, {refus: X.vote.refusSol, refusDe: de}); else toast(hote, [X.vote.refusSol, de].filter(t => String(t).trim()).join(' '), true, X.messages.vote, O, '', 'vote.refusSol'); return; }
    if(X.fenP && X.fenP.refus && O.dessinerFen){ const W = X.fenP.refus, de = pr ? vt('refusDe', {prenom: pr}) : '';
      toastFen(hote, X.vote.refus, W, '', O, false, {refus: X.vote.refus, refusDe: de}); return; }
    toast(hote, refusTexte(pr), true, X.messages.vote, O, '', pr ? '' : 'vote.refus');
  }
  const refusTexte = pr => [X.vote.refus, pr ? vt('refusDe', {prenom: pr}) : ''].filter(t => String(t).trim()).join(' ');
  /* V98 : la zone de chaque bloc (une petite page, derrière ce qu'il montre) ; celle des indices : la touche « Un indice ? » */
  function zoneDe(b){ return O.dessinerFen && X.fenP && X.fenP.zones && X.fenP.zones[b] || null; }
  function poserZones(){
    if(!O.dessinerFen || ((!X.fenP || !X.fenP.zones) && !O.zoneSauf)) return;
    zones().forEach(z => z.querySelectorAll('section.enq-b[data-b]').forEach(sec => { if(O.zoneSauf && sec.dataset.b === O.zoneSauf){ if(!sec.querySelector(':scope > .enq-bz')){ const v = document.createElement('div'); v.className = 'enq-bz zone-ici'; sec.prepend(v); sec.classList.add('a-zone'); } return; }   // V98 : la zone qu'on fait : l'atelier y pose ses éléments
      const W = zoneDe(sec.dataset.b); if(!W || sec.querySelector(':scope > .enq-bz')) return;
      const box = document.createElement('div'); box.className = 'enq-bz fenp-zone'; sec.prepend(box); sec.classList.add('a-zone');
      O.dessinerFen(box, W, {textes: {indice: X.indiceBouton}, actions: {indice: () => demanderIndice(), fermer: () => {}}});
      box.querySelectorAll('.r-indice').forEach(n => n.classList.add('indice')); }));
  }
  /* V106 (D2) : une énigme rajoutée parle aux autres téléphones par le « direct » de la page : ses gestes portent son numéro ({sous: k}) et reviennent à elle (geste) ;
     ses indices et ses votes restent ceux de la page (elle n'en envoie pas) */
  const directSous = k => m => !O.edition && O.direct && m && m.t === 'geste' && m.g && typeof m.g === 'object' ? O.direct({t: 'geste', g: Object.assign({}, m.g, {sous: k})}) : false;
  const SOUS = {};   // V98 : les énigmes rajoutées d'une autre sorte : chacune son jeu (gardé quand la page se redessine)
  function poserSous(){
    const L = X.plus && X.plus.reponses || [];
    zones().forEach(z => z.querySelectorAll('.rp-sous-h[data-rps]').forEach(h => { const k = +h.dataset.rps, r = L[k - 1]; if(!r || !r.enq) return;
      const ou = (X.repartir || {}).ou || {}, pre = 'e' + k + ':', so = {};   // V99 : sa répartition à elle (« e1:ordre.3 » : sa case 3, ses témoignages séparés)
      Object.keys(ou).forEach(c => { if(c.startsWith(pre)) so[c.slice(pre.length)] = ou[c]; });
      const rq = Object.assign({}, r.enq, {repartir: {ou: so, regles: (X.repartir || {}).regles || null, blocs: {}}});
      let s = SOUS[k]; const cle = JSON.stringify(rq);
      if(!s){ const n = document.createElement('div'); n.className = 'enq-sous';
        s = SOUS[k] = {n, cle, inst: rendre(n, rq, Object.assign({}, O, {libre: null, suite: false, direct: directSous(k), sousK: k, quandGagne: null, quandFini: null, quandBloc: null, gagneSous: () => trouveR(k), donneSous: toutes() ? ok => donner(k, ok) : null}))}; }
      else if(s.cle !== cle && s.inst && s.inst.maj){ s.cle = cle; s.inst.maj(rq, Object.assign({}, O, {libre: null, suite: false, direct: directSous(k), sousK: k, quandGagne: null, quandFini: null, quandBloc: null, gagneSous: () => trouveR(k), donneSous: toutes() ? ok => donner(k, ok) : null})); }
      if(!s.isole){ s.isole = true; ['click', 'input', 'change', 'keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'touchstart', 'dragstart', 'dragover', 'drop', 'contextmenu'].forEach(t => s.n.addEventListener(t, e => e.stopPropagation())); }   // ses touches, ses écritures : les siennes (pas celles de l'énigme 1)
      h.appendChild(s.n); }));
  }
  function poserIndices(neuf){   // les indices déjà donnés, en bas de leur bloc (le dernier s'éclaire un instant)
    if(O.quandTouche) try{ O.quandTouche(); }catch(e){}   // V124.455
    const hi = $r('.hints'); if(!hi) return; hi.innerHTML = '';
    const l = indicesL();
    l.slice(0, S.ind).forEach(([t, k], i) => { const p = document.createElement('p'); p.className = 'note' + (neuf && i === S.ind - 1 ? ' neuf' : ''); p.dataset.zk = 'indices.' + k; p.textContent = 'Indice ' + (i + 1) + (t.trim() ? ' : ' + t : '');
      const m = indMedia(k);   // V95 : une image (la toucher : en grand), une vidéo (▶ pour la revoir)
      if(m && m.type === 'video'){ const b = document.createElement('button'); b.type = 'button'; b.className = 'note-vid'; b.textContent = '▶'; b.setAttribute('aria-label', 'Revoir la vidéo de l’indice ' + (i + 1)); b.onclick = () => { taire(); voirVideo(m, ''); }; p.appendChild(b); }
      else if(m){ const g = document.createElement('img'); g.className = 'note-im'; g.alt = ''; g.src = m.src; g.onclick = () => voirVideo(m, ''); p.appendChild(g); }
      hi.appendChild(p); });
    const b = $r('.indice'); if(b){ b.hidden = S.ind >= l.length && !solPlein() && !solNue(); if(!O.edition) b.textContent = motSol() || X.indiceBouton; }
    if(neuf && hi.lastElementChild) hi.lastElementChild.scrollIntoView({behavior: MOINS ? 'auto' : 'smooth', block: 'nearest'});
  }
  function fenetre(cls, M, html, F, cle, fermer, propre){   // V95 : F : « La fenêtre » (son fond, ses éléments) ; cle : qui la règle dans l'atelier
    hote.querySelectorAll('.enq-gagne.enq-vote, .enq-gagne.enq-indice').forEach(x => x.remove());
    const ov = document.createElement('div'); ov.className = 'enq-gagne ' + cls;
    ov.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`;
    habiller(ov, M, O); poserFen(ov.querySelector('.box'), F, O, cle, {edition: O.edition, calme: O.edition, fermer, propre}); hote.appendChild(ov); return ov;
  }
  function montrerIndice(n, calme){   // la fenêtre de l'indice n (0 : le premier)
    if(estSol(n)){ fenSolution(calme); return; }   // V124.437
    const e = indicesL()[n]; if(!e) return;
    if(!calme && !O.edition){ S.vBonus = (S.vBonus || 0) + 1; setTimeout(() => { if(racine.isConnected) VV().forEach(o => { if(!finiV(o.i)) zones().forEach(z => z.querySelectorAll('.bv[data-i="' + o.i + '"] .bv-fin').forEach(f => { f.outerHTML = `<button type="button" class="bv-voir" data-i="${o.i}" aria-label="Regarder la vidéo">▶</button>`; })); }); }, 50); }   // V106 : un indice rejoue la vidéo, redonne une écoute
    fenIndice(e[1], n, calme);
  }
  /* V118.1 : la touche « Écouter » d'un indice audio, dans sa fenêtre ; un second toucher l'arrête ; la fenêtre fermée, il se tait */
  function ecouteInd(box, k){ const s = indSon(k); if(!s || !box) return; const ici = box.querySelector('.ind-ec-ici');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ind-ecouter t-bloc'; b.textContent = '🔊 ' + s.bouton; b.setAttribute('aria-pressed', 'false');
    if(ici) ici.replaceWith(b); else { b.style.cssText = 'position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:5;min-width:46%;padding:12px 18px;font-size:17px'; box.appendChild(b); }
    let on = false; const fin = () => { on = false; b.setAttribute('aria-pressed', 'false'); b.textContent = '🔊 ' + s.bouton; };
    b.addEventListener('click', ev => { ev.stopPropagation(); if(on){ taire(); fin(); return; } on = true; b.setAttribute('aria-pressed', 'true'); b.textContent = '■ ' + s.bouton;
      ecouterEnreg(image(s.enreg), s.texte, s.voix, fin); });
    const obs = new MutationObserver(() => { if(!b.isConnected){ obs.disconnect(); if(on) taire(); } }); obs.observe(hote, {childList: true, subtree: true}); }
  function fenIndice(k, n, calme){ if(!calme) noterOuvert();   // V95 : l'indice k (son rang dans l'atelier), le n-ième donné : son texte, son image ou sa vidéo, dans sa fenêtre
    const M = X.messages.indice, titre = vt('titre', {n: n + 1}), t = String(X.indices[k] || ''), m = indMedia(k);
    const med = !m ? '' : m.apercu && window.Animatique ? apHtml(m, 'fen-media') : m.type === 'video' ? `<video class="fen-media" controls playsinline preload="auto"${m.affiche ? ` poster="${esc(m.affiche)}"` : ''} src="${esc(m.src)}"></video>` : `<img class="fen-media" alt="" src="${esc(m.src)}" draggable="false">`;
    let ov = null;
    const W = X.fenP && X.fenP.indices[k];
    if(W && O.dessinerFen){   // V97 : sa fenêtre, une petite page ; {n} : son numéro ; « C'est noté » la ferme
      const tt = (roleT(W, 'titre') || '').replace(/\{n\}/g, n + 1);
      if(!calme){ if(M.son === 'petit') son('indice'); else if(M.son === 'voix') dire([tt, t].filter(x => String(x).trim()).join('. '), M.timbre); if(M.vibrer) vib(40); }
      hote.querySelectorAll('.enq-gagne.enq-vote, .enq-gagne.enq-indice').forEach(x => x.remove());
      ov = document.createElement('div'); ov.className = 'enq-gagne enq-indice enq-fenp'; if(!calme) ov._noter = () => fermerW();
      const fermerS = suite => { if(M.son === 'voix') taire(); ov.remove(); if(calme || O.edition) return; const av = S.ind; S.ind = Math.max(S.ind, n + 1); poserIndices(S.ind > av); donneInd(k, n, suite); }, fermerW = () => fermerS(), versS = !calme && !O.edition && estSol(n + 1);   // V124.455
      const box = fenPOuvrir(ov, W, O, {n: n + 1, chrono: !calme, cacher: O.edition || versS ? [] : ['versol'], actions: {fermer: fermerW, continuer: fermerW, valider: fermerW, solution: () => fermerS(demanderIndice)}}); hote.appendChild(ov); ecouteInd(box, k);
      if(!calme) setTimeout(() => { const b = box.querySelector('.r-ok') || box.querySelector('.el.touche'); if(b && b.isConnected) b.focus({preventScroll: true}); }, 30);
      return; }
    if(!calme){ if(M.son === 'petit') son('indice'); else if(M.son === 'voix') dire([titre, t].filter(x => String(x).trim()).join('. '), M.timbre); if(M.vibrer) vib(40); }
    const versS = !calme && !O.edition && estSol(n + 1), fermerS = suite => { if(M.son === 'voix') taire(); const v = ov && ov.querySelector('video.fen-media'); if(v) try{ v.pause(); }catch(er){} if(ov) ov.remove(); if(calme || O.edition) return; const av = S.ind; S.ind = Math.max(S.ind, n + 1); poserIndices(S.ind > av); donneInd(k, n, suite); }, fermer = () => fermerS();
    ov = fenetre('enq-indice', M, `${titre.trim() ? `<h2${zk('vote.titre')}>${esc(titre)}</h2>` : ''}${med}${indSon(k) ? '<p class="ind-ec-ici"></p>' : ''}${t.trim() || (O.edition && !m) ? `<p${zk('indices.' + k)}>${esc(t)}</p>` : ''}<button class="btn note-ok" type="button"${zk('vote.note')}>${esc(X.vote.note)}</button>${versS ? `<button class="btn ghost note-sol" type="button"${zk('vote.versSol')}>${esc(X.vote.versSol)}</button>` : ''}`,
      fenDe(X.fenetres.indice, indF(k).fen), 'indice', fermer, 'i' + k);
    ov.querySelector('.note-ok').onclick = fermer; { const s9 = ov.querySelector('.note-sol'); if(s9) s9.onclick = () => fermerS(demanderIndice); } ecouteInd(ov, k);   // V118.1
    if(!calme) setTimeout(() => { const b = ov.querySelector('.note-ok'); if(b && b.isConnected) b.focus({preventScroll: true}); }, 30);
  }
  /* V124.232 (Luc : « quand les gens diront « c'est noté », on pourrait même lancer une vidéo d'un des personnages qui dit […] cet indice sera rangé dans votre pochette ») */
  function donneInd(k, n, suite){ const W = X.indNote && O.dessinerFen && X.fenP && X.fenP.note; if(O.quandIndice) try{ O.quandIndice(k, n, !W); }catch(e){} if(!W){ if(suite) suite(); return; }
    const ov = document.createElement('div'); ov.className = 'enq-gagne enq-indice enq-fenp enq-note'; let fini = false, t = 0; const f = () => { if(fini) return; fini = true; clearTimeout(t); ov.remove(); if(O.quandIndice) try{ O.quandIndice(k, n, true); }catch(e){} if(suite) suite(); };
    const box = fenPOuvrir(ov, W, O, {n: n + 1, chrono: true, actions: {fermer: f, continuer: f, valider: f}}); hote.appendChild(ov); const V = box.querySelectorAll('video, .anim-bd'); V.forEach(v => v.addEventListener('ended', () => { t = setTimeout(f, 900); }));   // la vidéo finie : la fenêtre se ferme toute seule
    if(!box.querySelector('.el.touche')){ ov.addEventListener('click', f); if(!V.length) t = setTimeout(f, 5000); } }
  function fenetreVote(){
    const v = VO; if(!v) return; if(!v.calme) noterOuvert();   // V124.455
    const M = X.messages.vote, fait = v.votes[v.moi] === true && !v.local && !v.calme;   // ce téléphone a dit oui (ou il a demandé) : il attend les autres
    let h = fait ? `<h2${zk('vote.attente')}>${esc(X.vote.attente)}</h2>`
      : `<h2${zk('vote.question')}>${esc(X.vote.question)}</h2><div class="rang"><button class="btn oui" type="button"${zk('vote.oui')}>${esc(X.vote.oui)}</button><button class="btn non" type="button"${zk('vote.non')}>${esc(X.vote.non)}</button></div>`;
    const W = v.sol ? fenW(fait ? 'demande' : 'demandeSol') : X.fenP && (fait ? X.fenP.demande : X.fenP.autres);   // V124.437 : v.sol
    if(W && O.dessinerFen){   // V97 : la fenêtre de celui qui demande (il attend), ou celle des autres (« Oui », « Non ») ; qui a répondu
      const qui = v.tous.length > 1 ? v.tous.map(z => (z.prenom || '…') + ' ' + (v.votes[z.moi] === true ? '✓' : '…')).join('   ') : '';
      let ov = hote.querySelector('.enq-gagne.enq-vote'); const neuf = !ov || ov.dataset.w !== W.id;
      if(neuf){ hote.querySelectorAll('.enq-gagne.enq-vote, .enq-gagne.enq-indice').forEach(x => x.remove()); ov = document.createElement('div'); ov.className = 'enq-gagne enq-vote enq-fenp'; ov.dataset.w = W.id; hote.appendChild(ov); }
      ov.replaceChildren(); const box = fenPOuvrir(ov, W, O, {textes: {qui}, actions: {valider: () => repondre(true), refuser: () => repondre(false), fermer: () => repondre(false)}});
      if(neuf && !fait && !v.local && !v.calme){ if(M.son === 'petit') son('ok'); else if(M.son === 'voix') dire((v.sol && roleT(W, 'titre')) || X.vote.question, M.timbre); if(M.vibrer) vib([60, 50, 60]); }
      const bo = box.querySelector('.r-oui'); if(bo && neuf && !v.calme) setTimeout(() => { if(bo.isConnected) bo.focus({preventScroll: true}); }, 30);
      return; }
    if(v.tous.length > 1) h += `<p class="vote-qui">${v.tous.map(t => `<span${v.votes[t.moi] === true ? ' class="ok"' : ''}>${esc(t.prenom || '…')} ${v.votes[t.moi] === true ? '✓' : '…'}</span>`).join('')}</p>`;
    let ov = hote.querySelector('.enq-gagne.enq-vote'); if(ov && !ov.querySelector('.box')){ ov.remove(); ov = null; }   // V124.437 : l'autre sorte de fenêtre était là
    const fermerV = () => repondre(false);   // V95 : une touche « Fermer la fenêtre » : comme « Non »
    if(ov){ ov.querySelector('.box').innerHTML = h; poserFen(ov.querySelector('.box'), X.fenetres.indice, O, 'indice', {edition: O.edition, calme: true, fermer: fermerV}); }   // V95 : « La fenêtre » des indices
    else{ ov = fenetre('enq-vote', M, h, X.fenetres.indice, 'indice', fermerV);
      if(!fait && !v.local && !v.calme){ if(M.son === 'petit') son('ok'); else if(M.son === 'voix') dire(X.vote.question, M.timbre); if(M.vibrer) vib([60, 50, 60]); } }   // sur les autres téléphones : on l'entend
    const bo = ov.querySelector('.oui'), bn = ov.querySelector('.non');
    if(bo) bo.onclick = () => repondre(true);
    if(bn) bn.onclick = () => repondre(false);
    if(bo && !v.calme) setTimeout(() => { if(bo.isConnected) bo.focus({preventScroll: true}); }, 30);
  }
  let voteT = 0;
  function fermerVote(){ VO = null; clearTimeout(voteT); hote.querySelectorAll('.enq-gagne.enq-vote').forEach(x => x.remove()); }
  function repondre(oui){
    const v = VO; if(!v) return;
    if(X.messages.vote.son === 'voix') taire();
    if(v.calme){ fermerVote(); return; }   // l'atelier : on la regarde seulement
    if(v.local && v.sol){ fermerVote(); if(!oui) return; if(O.direct && O.direct({t: 'indice', etat: 'demande', n: v.n, id: Math.random().toString(36).slice(2, 12)})) return; montrerIndice(v.n); return; }   // V124.437 : il a dit oui : aux autres téléphones de répondre ; seul : tout de suite
    if(v.local){ fermerVote(); if(oui) montrerIndice(v.n); else refuser(''); return; }
    v.votes[v.moi] = !!oui; if(!oui) v.nonDe = (v.tous.find(t => t.moi === v.moi) || {}).prenom || '';
    if(O.direct) O.direct({t: 'indice', etat: oui ? 'oui' : 'non', id: v.id, n: v.n});
    verifierVote();
  }
  function verifierVote(){
    const v = VO; if(!v || v.local || v.calme) return;
    const non = v.tous.find(t => v.votes[t.moi] === false) || (Object.values(v.votes).includes(false) ? {prenom: v.nonDe || ''} : null);
    if(non){ const s = v.sol; fermerVote(); refuser(non.prenom, s); return; }
    if(v.tous.every(t => v.votes[t.moi] === true)){ const n = v.n; fermerVote(); montrerIndice(n); return; }
    fenetreVote();
  }
  function demanderIndice(){
    if(!VO && !O.edition && estSol(S.ind)){ if(S.solVu){ fenSolution(); return; } VO = {local: true, sol: true, n: indicesL().length, votes: {}, tous: [], moi: 0}; fenetreVote(); return; }   // V124.437
    const n = S.ind; if(n >= indicesL().length && !VO && n && O.quandIndice && !O.edition && String(X.vote.plus || '').trim()){ toast(hote, X.vote.plus, true, X.messages.vote, O, '', 'vote.plus'); return; } if(n >= indicesL().length || VO) return;
    if(!O.edition && O.direct && O.direct({t: 'indice', etat: 'demande', n, id: Math.random().toString(36).slice(2, 12)})) return;   // à plusieurs téléphones : le serveur le dit à tous, à ce téléphone aussi
    if(!O.edition && joueursO().length >= 2){ VO = {local: true, n, votes: {}, tous: [], moi: 0}; fenetreVote(); return; }   // un seul téléphone pour tous : une fois
    montrerIndice(n);   // seul : tout de suite
  }
  function gagne(titre, texte, ailleurs){
    if(O.gagneSous){ S.fin = true; if(!O.edition) son('ok'); O.gagneSous(); return; }
    if(!ailleurs && X.modele !== 'simple' && aTrouver().length > 1 && !S.trouve.has(0) && !S.bravoVu){ trouveR(0); return; }   // V107 : même quand l'énigme 1 s'est arrêtée (plateau, puzzle)   // V98 : l'énigme 1 trouvée, une autre manque : « En attente »   // V98 : une énigme rajoutée : trouvée, elle compte comme une réponse de l'énigme
    S.fin = true; S.bravoVu = true;   // V73 : la fenêtre « gagné » est montrée (un plateau à plusieurs : S.fin arrive avant, avec l'état du chef)
    if(!ailleurs && !O.edition && O.quandGagne) try{ O.quandGagne(titre, texte); }catch(e){}   // V51 : les autres téléphones de la partie le voient
    const suite = !!O.suite && !O.edition;
    bravo(hote, titre, texte, suite ? X.reponse.continuer : X.astuces.rejouer, () => { if(suite && O.quandFini) O.quandFini(); else { S.pos = []; S.t = 0; S.qui = S.quand = null; S.ind = 0; S.rep = ''; S.fin = false; S.bravoVu = false; S.nFaux = 0;
      S.barrees.clear(); S.carte = null; S.choix = []; S.desig = []; S.justes = ''; S.ordre = null; S.ordreR = null; S.tourne.clear(); S.osel = -1; S.lettres.clear(); S.nErr = 0; S.trouve = new Set(); S.dits = {}; S.mol = null; S.molOuvert = false; S.paires = {}; S.pSel = -1; S.pJustes = ''; S.zTrouves = new Set(); S.vusN = {}; S.ecoutes = {}; S.vBonus = 0; S.repP = []; Object.assign(S, {pgGo: false, pgT: 0, pgEff: 0, pgBon: 0, pgPluriel: false, pgClav: null, pgPave: null, pgRev: 0, pgBou: 0, pgSans: 0, pgDer0: -99, pgBr: 0, pgCh: 0, pgRel: 0, pgCol: 0, collee: null, lampe: false, lampeFait: false, lampeOn: false, brume: 0, relaisLoin: false}); S.gp = null; S.gk = 0; S.gbloque = false; S.gquoi = ''; S.rk = 0; S.rn = 0; S.rph = 'lire'; S.rt = 0; S.casses.clear(); S.gvus.clear(); remettre(); tout(); } }, X.messages.bon, O, false,
      suite && O.attendreFin ? b => { if(!O.attendreFin()) return false; enAttente(b); return true; } : null, X.fenetres.bon, X.fenP && X.fenP.bon);   // V96 : sa fenêtre   /* V86 (Luc : « Quand c'est une bonne réponse et qu'on clique sur continuer, il faut attendre […] la validation de tous pour que tout le monde ait le temps de lire la phrase ») */
  }
  function secouer(){ const M = X.messages.faux; if(M.son === 'petit') son('non'); if(M.vibrer) vib(200); const c = $r('.choix') || $r('.ordre-g') || $r('.g-plateau'); if(c){ c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); } }
  function rate(t, k){   // V42 : une mauvaise réponse : son message (ou, à tour de rôle, ses autres versions), son son, sa voix, sa vibration ; V62 : k, la clé de son écriture
    const M = X.messages.faux, L = [{texte: X.reponse.faux, fond: '', zk: 'reponse.faux'}].concat(X.reponse.fauxAutres.map((v, i) => Object.assign({zk: 'reponse.fauxAutres.' + i + '.texte'}, v)).filter(v => v.texte.trim()));
    let v = {texte: t, fond: '', zk: k || ''}; if(t == null){ v = L[(S.nFaux || 0) % L.length]; S.nFaux = (S.nFaux || 0) + 1; }
    secouer(); if(X.fenP && X.fenP.faux && O.dessinerFen) toastFen(hote, v.texte, X.fenP.faux, v.fond, O); else toast(hote, v.texte, true, M, O, v.fond, v.zk, false, {F: X.fenetres.faux, cle: 'faux'});   // V97 : sa fenêtre   // V96 : sa fenêtre
    if(M.son === 'voix') dire(v.texte, M.timbre);
  }
  /* -- les gestes -- */
  function svgPt(svg, e){ const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; }
  function pieceA(x, y){ const G = geo(); for(const [k, z] of Object.entries(G.z)) if(x >= z[0] && x <= z[0] + z[2] && y >= z[1] && y <= z[1] + z[3]) return k; return null; }
  function dedans(n, e){ if(!n) return false; const b = n.getBoundingClientRect(); return b.width > 0 && e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; }
  function cible(e){   // V39 : sous le doigt : le bac des pions à placer, une pièce du plan, ou rien
    if(dedans($r('.bacpions'), e)) return 'bac';
    const pl = $r('.plan svg'); if(!dedans(pl, e)) return null;
    const [x, y] = svgPt(pl, e); return pieceA(x, y);
  }
  function fantome(d){   // V39 : la figurine qui suit le doigt, à la taille du plan, au-dessus de tous les blocs
    const p = X.personnages.find(q => q.id === d.id); if(!p) return;
    const pl = $r('.plan svg') || d.svg, m = pl.getScreenCTM(), k = (m ? Math.hypot(m.a, m.b) : 1)*1.15;
    const f = document.createElement('div'); f.className = 'enq-fantome'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = `<svg width="1" height="1"><g transform="scale(${k})"><g class="pion tient">${figure(p, rayon(), {photo: null})}</g></g></svg>`;
    document.body.appendChild(f); d.f = f; d.kg = k;
  }
  function survoler(r){ zones().forEach(z => z.querySelectorAll('.survol').forEach(s => s.classList.remove('survol'))); const s = r === 'bac' ? $r('.bacpions') : r ? $r(`.plan .piece[data-r="${r}"]`) : null; if(s) s.classList.add('survol'); }
  geste('touchstart', e => { if(e.target.closest('.pion')) e.preventDefault(); }, {passive: false});
  geste('pointerdown', e => {   // dans l'atelier, toucher un bloc ouvre son dossier (en plaçant la solution, les heures et le carnet servent au plan)
    if(O.edition && !boites()){ const b = e.target.closest('.enq-b'); if(b && O.quandBloc && !(sol && ['heures', 'plan', 'pions', 'etat', 'carnet'].includes(b.dataset.b))){ choisi = b.dataset.b; racine.querySelectorAll('.enq-b').forEach(x => x.classList.toggle('choisi', x === b)); O.quandBloc(choisi); } }
    const g = e.target.closest('.pion'); if(!g) return;
    e.preventDefault();
    const svg = g.ownerSVGElement, m = g.getScreenCTM();
    const doigt = e.pointerType === 'touch' || e.pointerType === 'pen';
    glisse = {id: g.dataset.p, g, svg, x0: e.clientX, y0: e.clientY, bouge: false, sur: null, doigt, tenu: !doigt,
              ox: m ? m.e : e.clientX, oy: m ? m.f : e.clientY, ko: m ? Math.hypot(m.a, m.b) || 1 : 1};
    if(doigt){ g.classList.add('montre'); glisse.t = setTimeout(() => { if(!glisse || glisse.g !== g) return; glisse.tenu = true; vib(25); g.classList.add('tient', 'leve'); }, 320); }   // V38 (Luc : « quand on maintient appuyé, on puisse le déplacer »)
    try{ svg.setPointerCapture(e.pointerId); }catch(er){}
  });
  geste('pointermove', e => {
    if(!glisse) return;
    if(!glisse.tenu){ if(Math.hypot(e.clientX - glisse.x0, e.clientY - glisse.y0) > 12){ clearTimeout(glisse.t); glisse.rate = true; } return; }   // le doigt a bougé avant d'avoir tenu : pas de déplacement
    if(!glisse.bouge && Math.hypot(e.clientX - glisse.x0, e.clientY - glisse.y0) < 6) return;
    if(!glisse.bouge){ glisse.bouge = true; glisse.g.classList.add('tient', 'parti'); fantome(glisse); }
    if(glisse.f){ const q = (glisse.kg || 1)/glisse.ko; glisse.f.style.transform = `translate(${e.clientX - (glisse.x0 - glisse.ox)*q}px, ${e.clientY - (glisse.y0 - glisse.oy)*q}px)`; }
    const r = cible(e);
    if(r !== glisse.sur){ survoler(r); glisse.sur = r; }
  });
  function lacher(e, annule){
    if(!glisse) return; const d = glisse; glisse = null; clearTimeout(d.t); d.g.classList.remove('leve');
    if(d.f) d.f.remove();
    if(d.rate) return dessiner();
    survoler(null);
    if(annule) return dessiner();
    if(!d.bouge){ S.pion = S.pion === d.id ? null : d.id; return dessiner(); }
    const r = cible(e);
    if(r === 'bac') poser(d.id, null); else if(r) poser(d.id, r); else dessiner();
  }
  geste('pointerup', e => lacher(e, false));
  geste('pointercancel', e => lacher(e, true));
  /* -- V57 (Luc, 08/12 : « Je n'aime pas cliquer sur 1 puis cliquer sur 2 pour que ça inverse. Je préfère prendre le 1, maintenir le doigt appuyé […] Ça fait apparaître la main
     qui agrippe […] je le fais glisser vers le chapitre 2. Et on voit le chapitre 2 se déplacer pour prendre la place du 1 […] si je le descends, on les voit tous se déplacer au
     fur et à mesure pour laisser place […] la même chose quand on est sur le téléphone ») : les cases à remettre dans l'ordre (images, témoignages, puzzle) se tiennent et se glissent ;
     les autres se poussent pour lui faire la place ; lâchée, elle la prend. À la souris : la tenir un instant ou la tirer ; au doigt : la tenir 0,3 s (le téléphone vibre), sinon la page défile. -- */
  let rg = null;
  const caseO = t => t.closest('.o-case') || t;   // un témoignage glisse avec son micro
  function defileur(n){ for(let p = n.parentElement; p && p !== document.body; p = p.parentElement){ const st = getComputedStyle(p); if(/(auto|scroll)/.test(st.overflowY) && p.scrollHeight > p.clientHeight + 1) return p; }
    return document.scrollingElement || document.documentElement; }
  function finiPuzzle(){ const a = S.ordre; if(X.ordre.sorte === 'puzzle' && a.every((v, i) => v === i) && !S.fin && !donnee(0)){ if(aTrouver().length < 2) S.fin = true; const g = $r('.ordre-g'); if(g) g.classList.add('fini'); setTimeout(() => gagne(X.reponse.gagneTitre, X.reponse.gagneTexte), 700); } }
  function rgSoulever(){
    const r = rg, g = r.g0 && r.g0.isConnected ? r.g0 : $r('.ordre-g'); if(!g){ rg = null; return; }   // V69 : les cases ou les vignettes
    const T = [...g.querySelectorAll('.tuile[data-p]')].sort((a, b) => a.dataset.p - b.dataset.p);
    r.L = T.map(caseO); r.R = r.L.map(n => n.getBoundingClientRect()); r.g = g; r.n = r.L[r.de]; r.vers = r.de; if(!r.n){ rg = null; return; }
    r.col = r.R.every(q => Math.abs(q.left - r.R[0].left) < 2);   // une seule colonne (les témoignages) : chacune garde sa hauteur
    r.ecart = r.col && r.R.length > 1 ? r.R[1].top - r.R[0].bottom : 0;
    r.sc = defileur(g); r.st0 = r.sc.scrollTop; r.tenu = true;
    g.classList.add('range'); r.n.classList.add('tenue'); document.documentElement.classList.add('enq-agrippe'); vib(20);
    r.L.forEach(n => { n.style.transition = n === r.n || MOINS ? 'none' : 'transform .2s ease'; });
  }
  /* V69 (Luc, 09/12 : « Je ne peux pas déplacer la photo depuis l'emplacement 3 vers l'emplacement numéro 6 sans que ça déplace les photos 4 et 5. Alors que normalement, 3 et 6
     devraient s'inverser. Le 6 devrait prendre la position de 3 ») : la case lâchée sur une autre l'échange avec elle ; les autres ne bougent pas (le puzzle, les photos, les témoignages, les vignettes) */
  const rgOrdre = r => { const a = r.L.map((n, k) => k); a[r.de] = r.vers; a[r.vers] = r.de; return a; };
  function rgPlaces(r){   // le décalage de chacune, de sa place de départ à sa place dans l'ordre essayé
    const a = rgOrdre(r), D = [];
    if(r.col){ let y = r.R[0].top; a.forEach(o => { D[o] = [0, y - r.R[o].top]; y += r.R[o].height + r.ecart; }); }
    else a.forEach((o, k) => { D[o] = [r.R[k].left - r.R[o].left, r.R[k].top - r.R[o].top]; });
    return D;
  }
  function rgBouger(x, y){
    const r = rg; if(!r || !r.tenu) return; r.x = x; r.y = y;
    const dx = x - r.x0, dy = y - r.y0 + (r.sc.scrollTop - r.st0);
    r.n.style.transform = `translate(${dx}px, ${dy}px)${r.col ? '' : ' scale(1.03)'}`;   // un témoignage (toute la largeur) ne grossit pas : son 🎙 reste visible
    const c = r.R[r.de], cx = c.left + c.width/2 + dx, cy = c.top + c.height/2 + dy;
    let vers = r.de, mieux = Infinity;
    r.R.forEach((q, k) => { const d = r.col ? Math.abs(cy - (q.top + q.height/2)) : Math.hypot(cx - (q.left + q.width/2), cy - (q.top + q.height/2)); if(d < mieux){ mieux = d; vers = k; } });
    if(vers !== r.vers){ r.vers = vers; vib(6); const D = rgPlaces(r); r.L.forEach((n, o) => { if(o !== r.de) n.style.transform = D[o][0] || D[o][1] ? `translate(${D[o][0]}px, ${D[o][1]}px)` : ''; }); }
    const z = r.sc === (document.scrollingElement || document.documentElement) ? {top: 0, bottom: innerHeight} : r.sc.getBoundingClientRect(), bord = 56;   // près du bord : ça défile tout seul
    const v = y < z.top + bord ? y - (z.top + bord) : y > z.bottom - bord ? y - (z.bottom - bord) : 0;
    r.vit = v ? Math.max(-16, Math.min(16, v/3)) : 0;
    if(r.vit && !r.raf) r.raf = requestAnimationFrame(() => { if(rg !== r) return; r.raf = 0; if(!r.vit) return; r.sc.scrollTop += r.vit; rgBouger(r.x, r.y); });
  }
  function rgPoser(annule){
    const r = rg; rg = null; if(!r) return; clearTimeout(r.t); if(r.raf) cancelAnimationFrame(r.raf);
    document.documentElement.classList.remove('enq-agrippe');
    if(!r.tenu) return;
    S.rgFin = Date.now();
    const a = annule ? null : rgOrdre(r), D = a ? rgPlaces(r) : null;
    const ko = r.g.classList.contains('o-vign') ? 'ordreR' : 'ordre';   // V69 : les vignettes ont leur ordre à elles
    const fin = () => { r.g.classList.remove('range'); if(a && a.some((o, k) => o !== k)){ const o0 = S[ko].slice(); S[ko] = a.map(o => o0[o]); vib(15); partager(); } majOrdre(); if(a && ko === 'ordre') finiPuzzle(); };   // V107 : les cases échangées, chez tous
    if(MOINS){ fin(); return; }
    r.n.style.transition = 'transform .16s ease';
    r.n.style.transform = D && (D[r.de][0] || D[r.de][1]) ? `translate(${D[r.de][0]}px, ${D[r.de][1]}px)` : '';
    if(!a) r.L.forEach(n => { if(n !== r.n) n.style.transform = ''; });
    setTimeout(fin, 170);
  }
  geste('pointerdown', e => {   // V61 : tenir le ▶ d'une vidéo (au milieu de sa case) la soulève aussi ; le toucher sans le tenir la lance
    const vp = e.target.closest('.ordre-g .o-vplay'), t = e.target.closest('.ordre-g .tuile[data-p]') || (vp && vp.closest('.o-case') && vp.closest('.o-case').querySelector('.tuile[data-p]'));
    if(!t || t.closest('.o-rep') || O.edition || S.fin || rg || (e.pointerType === 'mouse' && e.button !== 0)) return;   // V69 : avec « La réponse », les cases ne se glissent pas
    const doigt = e.pointerType !== 'mouse';
    if(!doigt) e.preventDefault();   // à la souris : pas de texte sélectionné
    rg = {g0: t.closest('.ordre-g'), de: +t.dataset.p, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, pid: e.pointerId, doigt, tenu: false};
    rg.t = setTimeout(() => { if(rg && !rg.tenu){ rgSoulever(); if(rg) rgBouger(rg.x, rg.y); } }, doigt ? 300 : 200);
    try{ (vp && e.target.closest('button') || t).setPointerCapture(e.pointerId); }catch(er){}   // le ▶ garde son toucher : touché sans être tenu, il lance la vidéo
  });
  geste('pointermove', e => {
    if(!rg || e.pointerId !== rg.pid) return;
    rg.x = e.clientX; rg.y = e.clientY;
    if(!rg.tenu){
      const d = Math.hypot(e.clientX - rg.x0, e.clientY - rg.y0);
      if(rg.doigt){ if(d > 10){ clearTimeout(rg.t); rg = null; } return; }   // le doigt a bougé avant d'avoir tenu : la page défile
      if(d < 5) return;
      clearTimeout(rg.t); rgSoulever(); if(!rg) return;
    }
    e.preventDefault(); rgBouger(e.clientX, e.clientY);
  });
  geste('pointerup', e => { if(rg && e.pointerId === rg.pid) rgPoser(false); });
  geste('pointercancel', e => { if(rg && e.pointerId === rg.pid) rgPoser(true); });
  geste('touchmove', e => { if(rg && rg.tenu) e.preventDefault(); }, {passive: false});   // la case tenue : la page ne défile pas sous le doigt
  geste('contextmenu', e => { if(!O.edition && e.target.closest('.ordre-g .tuile, .ordre-g .o-vplay')) e.preventDefault(); });   // l'appui long ne montre pas de menu
  geste('pointerdown', () => { if(!O.edition) S.pgGo = true; });   // V73 : les pièges comptent dès que le joueur touche l'énigme
  geste('click', e => {
    const T = e.target, c = s => T.closest(s);
    if(c('.trouve')){ if(O.quandFini && !O.edition) O.quandFini(); return; }   // V46 : la réponse est sur un autre téléphone : on passe à la suite ensemble
    T0 = e; if(clicV47(c)) return;   // V47
    if((c('.plan svg') || c('.bacpions')) && !c('.pion')){
      const p = c('.piece'), b = c('.bacpions');
      if(!S.pion){ if(p) astuce(X.astuces.pion); return; }
      if(p) poser(S.pion, p.dataset.r); else if(b) poser(S.pion, null);
      return;
    }
    let b;
    if((b = c('.heures [data-t]'))){ S.t = +b.dataset.t; S.pion = null; dessiner(); }
    else if((b = c('.carnet tr[data-t]'))){ S.t = +b.dataset.t; S.pion = null; dessiner(); const pl = $r('.plan'); if(pl) pl.scrollIntoView({behavior: MOINS ? 'auto' : 'smooth', block: 'center'}); }
    else if(c('.copie')){ const pos = P(); X.personnages.forEach(p => { if(pos[S.t - 1][p.id] && !pos[S.t][p.id]) pos[S.t][p.id] = pos[S.t - 1][p.id]; }); dessiner(); if(sol && O.quandSolution) O.quandSolution(clone(X.solution)); }
    else if((b = c('.temoins [data-i]'))){ S.temoin = +b.dataset.i; rendreTemoin(); }
    else if((b = c('.dit-carte .micro') || c('.dit-carte .t-ecoute'))){   // V36 : le témoin lit son témoignage, avec sa voix ; un second appui l'arrête ; V61 : sa voix enregistrée s'il y en a une
      if(b.classList.contains('on')){ taire(); return; }
      const p = X.personnages[S.temoin]; if(!p) return;
      const B = [...b.closest('.dit-carte').querySelectorAll('.micro,.t-ecoute')], marque = on => B.forEach(x => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      if(ecouterEnreg(image(p.enreg), p.dit, p.voix, () => marque(false))) marque(true);
    }
    else if(c('.dit-carte .t-vid') || c('.dit-carte .t-voir-t')){ const p = X.personnages[S.temoin], v = p && image(p.enreg); if(v){ taire(); voirVideo(v, p.nom); } }   // V61 : son témoignage filmé, en grand, avec le son
    else if(c('.verifier')){
      let faux = 0, manquent = 0;
      X.heures.forEach((h, k) => X.personnages.forEach(p => { const r = S.pos[k][p.id], v = (X.solution[k] || {})[p.id]; if(!r) manquent++; else if(v && r !== v) faux++; }));
      const l = []; if(faux) l.push(`${faux} position${faux > 1 ? 's ne collent' : ' ne colle'} pas avec les témoignages`); if(manquent) l.push(`${manquent} position${manquent > 1 ? 's manquent' : ' manque'} encore`);
      const v = $r('.verif'); if(v) v.textContent = l.length ? l.join(', ') + '.' : "Tous tes trajets collent avec les témoignages. À toi d'accuser !";
    }
    else if((b = c('.effacer'))){
      if(!effT){ b.textContent = 'Sûr ? Touche encore'; effT = setTimeout(() => { const x = $r('.effacer'); if(x) x.textContent = X.carnet.effacer; effT = null; }, 3000); return; }
      clearTimeout(effT); effT = null; b.textContent = X.carnet.effacer;
      if(sol){ X.solution = X.heures.map(() => ({})); if(O.quandSolution) O.quandSolution(clone(X.solution)); } else S.pos = X.heures.map(() => ({}));
      S.t = 0; S.pion = null; const v = $r('.verif'); if(v) v.textContent = ''; dessiner();
    }
    else if((b = c('.qui [data-q]'))){ S.qui = b.dataset.q; majChoix(); }
    else if((b = c('.quand [data-k]'))){ S.quand = +b.dataset.k; majChoix(); }
    else if((b = c('.valp'))) validerPart(b.dataset.part);
    else if(c('.valider')) valider();
    else if((b = c('.valider-p'))) validerP(+b.closest('[data-rp]').dataset.rp);   // V86 : une autre réponse
    else if(c('.indice')) demanderIndice();   // V65 : avec l'accord de tous
  });
  let T0 = null;
  function temoinParle(i){ if(O.edition || !pgOn('temoin')) return true; const f = X.pieges.temoin.fois + (S.vBonus || 0), n = S.ecoutes[i] || 0;   // V106 : le témoin pressé
    if(n >= f){ astuce(X.astuces.presse); vib(40); return false; }
    S.ecoutes[i] = n + 1; if(!n) toastP('temoin', {n: X.pieges.temoin.fois}); return true; }
  function clicV47(c){   // V47 : les cartes, l'ordre, le pavé, le pendu ; V48 : le plateau ; rend true si le geste est pris
    let b;
    if((b = c('.g-case[data-g]'))){ const ro = O.edition ? null : rolesG(); if(ro && ro.seul){ bougerG(+b.dataset.g); const z = $r('.g-plateau'); if(z) z.focus({preventScroll: true}); } else if(ro && ro.plan && regOn()) dalleD(+b.dataset.g); return true; }   /* V72 : à plusieurs, le téléphone du plan */   // V48 : un pas (sa propre case : attendre)
    if(c('.g-attendre')){ flecheG('attendre'); return true; }   // V71 : à plusieurs téléphones, par le chef
    if((b = c('.g-fleche[data-gd]'))){ flecheG(b.dataset.gd); return true; }   // V71 : une flèche
    if(c('.g-repart')){ S.fin = false; S.gbloque = false; S.gp = X.grille.depart; S.gk = 0; S.casses.clear(); S.gvus.clear(); S.rk = 0; S.rn = 0; S.rph = 'lire'; S.rt = X.grille.regles.lire; majRegle(); majGrille(); return true; }   // V52 : l'écran du meneur : tout recommencer
    if((b = c('.carte[data-c]'))){ const id = b.dataset.c, on = !S.barrees.has(id); if(on) S.barrees.add(id); else S.barrees.delete(id); vib(12);
      b.classList.toggle('barree', on); b.setAttribute('aria-pressed', String(on)); series().forEach(z => zones().forEach(w => w.querySelectorAll(`.c-rep[data-s="${z.i}"] .cq`).forEach(q => { q.innerHTML = hChoixCartes(z); }))); partager(); return true; }   // V70 : chaque série
    if((b = c('.cq [data-cq]'))){ const w = b.closest('[data-s]'), i = w ? +w.dataset.s : 0; if(S.fin) return true; S.choix[i] = b.dataset.cq; if(S.desig[i] && S.desig[i] !== S.choix[i]) S.desig[i] = null; majRepC(); partager(); return true; }   // V70 : la carte choisie de cette série
    if((b = c('.designer'))){ const w = b.closest('[data-s]'); designer(w ? +w.dataset.s : 0); return true; }
    if((b = c('.bs-joue'))){ if(b.classList.contains('on')){ taire(); return true; }   // V67 : la bande sonore : l'enregistrement, sinon la voix lit son texte ; retouchée, elle s'arrête
      const L = VS(), o = L.find(z => z.i === +(b.dataset.i || 0)); if(!o) return true;   // V68 : laquelle
      zones().flatMap(z0 => [...z0.querySelectorAll(".bs-joue.on")]).forEach(z => { z.classList.remove('on'); z.setAttribute('aria-pressed', 'false'); const w = L.find(y => y.i === +(z.dataset.i || 0)); if(w) z.textContent = '🔊 ' + libSon(L, w); });
      const fini = () => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); b.textContent = '🔊 ' + libSon(L, o); };
      if(ecouterEnreg(image(o.v.enreg), o.v.texte, o.v.voix || 'femme', fini)){ b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); b.textContent = '■ ' + libSon(L, o); } return true; }
    if((b = c('.fc-grand'))){ voirCoupe(b.closest('.fc')); return true; }   // V120 : la feuille découpée, en plein écran
    if((b = c('.bv-voir, .bv-re'))){ regarderV(+(b.dataset.i || 0)); return true; }   // V67 : la vidéo, en grand ; V68 : laquelle ; V95 : vue, elle se réécoute
    if((b = c('.bv-ec'))){ const i = +(b.dataset.i || 0); if(O.envoyerVideo(ECRAN_TEL, 'q:' + i)) motEnvoi(b.closest('.bv'), X.envoi.envoyee); return true; }   // V104 D : sur l'écran commun
    if((b = c('.bv-env'))){ const i = +(b.dataset.i || 0); menuEnvoi(b, O.partie, X.envoi, n => { O.envoyerVideo(n, 'q:' + i); motEnvoi(b.closest('.bv'), X.envoi.envoyee); }); return true; }   // V95 : vers un autre téléphone
    if((b = c('.t-dire'))){ if(O.edition) return true; if(b.classList.contains('on')){ taire(); return true; } const o = VT()[+b.dataset.tv]; if(!o) return true;   // V77 : la voix du texte
      const fini = () => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); };
      if(ecouterEnreg(image(o.v.enreg), o.v.texte, o.v.voix || 'femme', fini)){ b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); } return true; }
    if((b = c('.o-dire'))){ if(Date.now() - (S.rgFin || 0) < 500) return true; if(b.classList.contains('on')){ taire(); return true; } const e = X.ordre.liste[+b.dataset.dire]; if(!e) return true;
      if(!temoinParle(+b.dataset.dire)) return true;   // V106 : le témoin pressé
      const fini = () => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); };
      if(ecouterEnreg(image(e.enreg), e.texte, e.voix || 'femme', fini)){ b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); } return true; }
    if((b = c('.o-voir'))){ if(Date.now() - (S.rgFin || 0) < 500) return true; const e = X.ordre.liste[+b.dataset.voirO], v = e && image(e.enreg); if(v){ taire(); voirVideo(v, e.qui); } return true; }   // V61 : le témoignage filmé, en grand, avec le son
    if((b = c('.o-vign .tuile[data-p]'))){ if(O.edition || Date.now() - (S.rgFin || 0) < 500) return true;   // V69 : une vignette touchée : on écoute le témoin, on regarde sa vidéo
      const e = X.ordre.liste[+b.dataset.i], en = e && image(e.enreg); if(!e) return true;
      if(X.ordre.sorte === 'videos' && en && en.type === 'video'){ taire(); voirVideo(en, e.qui); }
      else if(X.ordre.sorte === 'textes'){ if(b.classList.contains('on')){ taire(); return true; } if(!temoinParle(+b.dataset.i)) return true; const fini = () => b.classList.remove('on'); if(ecouterEnreg(en, e.texte, e.voix || 'femme', fini)) b.classList.add('on'); }
      if(!S.rgAstuce){ S.rgAstuce = true; astuce(X.astuces.glisse); }
      return true; }
    if((b = c('.ordre-g.o-rep .tuile[data-p]'))){ if(O.edition || !b.classList.contains('o-flip')) return true;   // V69 : la photo se retourne : son numéro
      const i = +b.dataset.i, t = !S.tourne.has(i); if(t) S.tourne.add(i); else S.tourne.delete(i);
      b.classList.toggle('tourne', t); b.setAttribute('aria-pressed', String(t)); b.setAttribute('aria-label', t ? 'Numéro ' + (X.ordre.liste[i] || {}).num : 'Retourner la photo'); vib(8); return true; }
    if((b = c('.tuile[data-p]'))){ if(O.edition || S.fin || Date.now() - (S.rgFin || 0) < 500) return true;   // V57 : on ne range plus en touchant deux cases, mais en glissant
      if(!S.rgAstuce){ S.rgAstuce = true; astuce(X.astuces.glisse); }
      return true; }
    if((b = c('.verifier-o'))){ if(S.fin) return true; const vg = !!b.closest('.o-vrep'), A = vg ? S.ordreR : S.ordre, n = A.filter((v, i) => v === i).length, t = A.length;   // V69 : les vignettes, ou les cases
      if(n === t){ if(vg){ const g = $r('.o-vign'); if(g) g.classList.add('fini'); } gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); return true; }
      const e = $r(vg ? '.o-vrep .o-etat' : '.o-etat'); if(e) e.textContent = X.ordre.bien.replace('{n}', n).replace('{t}', t); rate(null); partager('faux'); return true; }
    if((b = c('.pave [data-pk]'))){ chiffre(b.dataset.pk); return true; }
    if((b = c('[data-mh]'))){ tourner(+b.dataset.mh, -1); return true; }   // V106 : les molettes
    if((b = c('[data-mb]'))){ tourner(+b.dataset.mb, 1); return true; }
    if((b = c('[data-pg]'))){ toucherPaire('g', +b.dataset.pg); return true; }   // V106 : les paires
    if((b = c('[data-pd]'))){ toucherPaire('d', +b.dataset.pd); return true; }
    if(c('.verifier-pa')){ verifierPaires(); return true; }
    if((b = c('.zq-ph'))){ toucherZone(T0, b); return true; }   // V106 : toucher la photo
    if((b = c('.lettres [data-l]'))){ lettre(b.dataset.l); return true; }
    return false;
  }
  geste('input', e => { if(e.target.classList.contains('rep')) S.rep = e.target.value; if(e.target.classList.contains('rep-p')) S.repP[+e.target.closest('[data-rp]').dataset.rp] = e.target.value; });
  geste('keydown', e => {
    if(e.target.classList.contains('rep') && e.key === 'Enter'){ e.preventDefault(); valider(); return; }
    if(e.target.classList.contains('rep-p') && e.key === 'Enter'){ e.preventDefault(); validerP(+e.target.closest('[data-rp]').dataset.rp); return; }
    if(e.target.closest('.code') && !e.ctrlKey && !e.metaKey){ if(/^[0-9]$/.test(e.key)){ e.preventDefault(); chiffre(e.key); return; } if(e.key === 'Backspace'){ e.preventDefault(); chiffre('del'); return; } }   // V47 : au clavier aussi
    if(e.target.closest('.pendu') && /^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey){ e.preventDefault(); lettre(e.key.toUpperCase()); return; }
    if(e.target.closest('.g-plateau') && !e.ctrlKey && !e.metaKey && !e.altKey){   // V48 : les flèches du clavier ; Espace ou Entrée : attendre
      const D = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}[e.key];
      if(D){ e.preventDefault(); const ro = rolesG(), dd = DIRS_G.find(z => z[1] === D[0] && z[2] === D[1])[0];   // V71 : à plusieurs téléphones, seulement ses flèches
        if(!ro.seul && regOn()){ if(ro.plan){ const gr = X.grille, [r, c] = rcG(gr, S.gp), rr = r + D[0], cc = c + D[1]; if(rr >= 0 && rr < gr.rangs && cc >= 0 && cc < gr.cols) dalleD(rr*gr.cols + cc); } return; }   // V72
        if(!ro.seul){ if(ro.fleches.includes(dd)) flecheG(dd); return; }
        const gr = X.grille, [r, c] = rcG(gr, S.gp), rr = r + D[0], cc = c + D[1]; if(rr >= 0 && rr < gr.rangs && cc >= 0 && cc < gr.cols) bougerG(rr*gr.cols + cc); return; }
      if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); flecheG('attendre'); return; } }
    const tu = e.target.closest('.ordre-g .tuile[data-p]');
    if(tu && !tu.closest('.o-rep') && !O.edition && !S.fin && !e.ctrlKey && !e.metaKey && !e.altKey){   // V57 ; V69 : les vignettes aussi : au clavier, les flèches la déplacent d'une place
      const L = [...tu.closest('.ordre-g').querySelectorAll('.tuile[data-p]')].sort((a, b) => a.dataset.p - b.dataset.p).map(n => caseO(n).getBoundingClientRect());
      const cols = Math.max(1, L.filter(q => Math.abs(q.top - L[0].top) < 2).length);   // une grille : ↑ ↓ changent de rangée
      const d = {ArrowUp: -cols, ArrowLeft: -1, ArrowDown: cols, ArrowRight: 1}[e.key];
      if(d){ e.preventDefault(); const vg = !!tu.closest('.o-vign'), p = +tu.dataset.p, q = p + d, a = vg ? S.ordreR : S.ordre; if(q < 0 || q >= a.length) return;
        [a[p], a[q]] = [a[q], a[p]]; vib(8); partager(); majOrdre(); const n = $r((vg ? '.o-vign' : '.ordre-g:not(.o-vign)') + ` .tuile[data-p="${q}"]`); if(n) n.focus(); finiPuzzle(); return; }
    }
    if(e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest('.pion'), p = e.target.closest('.piece');
    if(g){ e.preventDefault(); S.pion = S.pion === g.dataset.p ? null : g.dataset.p; dessiner(); }
    else if(p && S.pion){ e.preventDefault(); poser(S.pion, p.dataset.r); }
    else if(e.target.closest('.bacpions') && S.pion){ e.preventDefault(); poser(S.pion, null); }
  });
  function validerO(){   // V69 : les numéros des cases, dans l'ordre (comme le code de l'alarme)
    if(S.fin || !S.rep) return; const c = codeO(), t = c.length, n = [...c].filter((ch, i) => S.rep[i] === ch).length;
    if((O.donneSous || toutes()) && donner(0, S.rep === c)){ S.rep = ''; return; }   // V118.4 : vérifié avec l'autre
    if(S.rep === c){ gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); return; }
    const e = $r('.o-code .o-etat'); if(e) e.textContent = X.ordre.bien.replace('{n}', n).replace('{t}', t);
    rate(null); S.rep = ''; partager('faux'); setTimeout(() => { const z = $r('.o-code .code-cases'); if(z) z.innerHTML = hCases(); }, 500);
  }
  function hRepPlus(){   // V86 : les autres réponses de l'énigme (Réponse 2, 3…)
    const L = X.plus && X.plus.reponses || []; if(!L.length) return '';   // V98 : une énigme rajoutée : avec toutes les sortes ; V107 : une réponse écrite aussi (après des cartes, un ordre…)
    const ferme = cadenas() && !S.trouve.has(0) && !O.edition;   // V122 : dans la malle, tant que l'énigme 1 n'est pas trouvée
    return L.map((r, i) => { const k = i + 1, fait = donnee(k);   /* V118.4 : donnée (pas encore jugée) : « Réponse enregistrée » aussi */ if(!aMoi('reponse', String(k)) || sepR(k)) return '';   // V123.38 : dans sa propre case   // V86 : répartie sur un autre téléphone
      if(ferme) return k > 1 ? '' : `<div class="card rp-plus rp-malle" data-rp="${k}" data-rep="reponse.${k}">${MALLE_SVG(true)}<p${zk('reponse.cadMalle')}>${esc(X.reponse.cadMalle || '')}</p></div>`;
      const sm = S.malleNeuve ? ' sort-malle' : '', nm = cadenas() && O.edition && k === 1 ? `<p class="rp-malle-note">🔒 Dans la malle : elle s’ouvre quand l’énigme 1 est trouvée</p>` : '';
      if(sm || nm){ const h0 = hRepUne(r, i, k, fait); return nm + (sm ? h0.replace(/class="([^"]*rp-plus)/, 'class="$1' + sm) : h0); }
      return hRepUne(r, i, k, fait); }).join('');
  }
  /* V123.38 (Luc, 19/12 : « elle a été insérée dans la première. Or, normalement, elle aurait dû être dans la case énigme numéro 2. Comme ça, je pouvais aussi la décaler […]
     la réponse énigme numéro 1 […] téléphone 2 […] l'énigme numéro 2 […] téléphone numéro 3 ») : une énigme (ou réponse) rajoutée peut avoir sa case à elle (bloc reponse2…4) */
  function sepR(k){ const id = 'reponse' + (k + 1), bx = boites(); return k >= 1 && k <= 3 && X.blocs.some(b => b.id === id && !b.cache) && (!bx || !!bx[id]); }
  function hRepK(k){ const L = X.plus && X.plus.reponses || [], r = L[k - 1]; if(!r || !aMoi('reponse', String(k))) return '';
    const ferme = cadenas() && !S.trouve.has(0) && !O.edition, fait = donnee(k);
    if(ferme) return `<div class="card rp-plus rp-malle" data-rp="${k}" data-rep="reponse.${k}">${MALLE_SVG(true)}<p${zk('reponse.cadMalle')}>${esc(X.reponse.cadMalle || '')}</p></div>`;
    const nm = cadenas() && O.edition ? `<p class="rp-malle-note">🔒 Dans la malle : elle s’ouvre quand l’énigme 1 est trouvée</p>` : '', h0 = hRepUne(r, k - 1, k, fait);
    return nm + (S.malleNeuve ? h0.replace(/class="([^"]*rp-plus)/, 'class="$1 sort-malle') : h0); }
  function hRepUne(r, i, k, fait){
      if(r.enq) return `<div class="rp-plus rp-sous${fait && !O.edition ? ' fait' : ''}" data-rp="${k}" data-rep="reponse.${k}">` + (fait && !O.edition ? `<p class="note c-enreg">${esc(X.astuces.enregistre)}</p>` : `<div class="rp-sous-h" data-rps="${k}"></div>`) + '</div>';   // V98 : une énigme entière   // V98 : dans l'atelier, elle se voit toujours
      return `<div class="card choix rp-plus${fait ? ' fait' : ''}" data-rp="${k}" data-rep="reponse.${k}"><h3${zk('plus.reponses.' + i + '.question')}>${esc(r.question)}</h3>`
        + (fait ? `<p class="note c-enreg">${esc(X.astuces.enregistre)}</p>` : `<div class="row" style="flex-wrap:nowrap"><input type="text" class="rep-p" autocomplete="off" autocapitalize="off"${r.type === 'chiffres' ? ' inputmode="numeric"' : ''} aria-label="${esc(r.question)}" value="${esc(S.repP[k] || '')}"><button class="btn valider-p t-bloc" type="button"${zk('plus.reponses.' + i + '.bouton')}>${esc(r.bouton)}</button></div>`) + '</div>';
  }
  /* V106 (D1) : les réponses à trouver : la 1re (0), et chaque réponse de plus (une énigme entière ; V107 : une réponse écrite aussi, quelle que soit l'énigme 1 : cartes, ordre…) */
  const aTrouver = () => [0].concat((X.plus && X.plus.reponses || []).map((r, i) => i + 1));
  const toutes = () => X.reponse && X.reponse.ensemble === 'toutes' && aTrouver().length > 1;
  const cadenas = () => !!(X.reponse && X.reponse.ensemble === 'cadenas' && aTrouver().length > 1);   // V122
  const motCad = () => { const R = X.reponse || {}; if(String(R.cadMot || '').trim()) return R.cadMot; const a = (R.acceptes || []).find(v => String(v).trim()); if(a) return a;
    if(X.modele === 'cartes' && X.cartes){ const c = (X.cartes.liste || []).find(z => z.id === R.bonne); if(c) return c.nom; } return ''; };
  function malleS(calme){   // V122 : l'énigme 1 trouvée : la clé ouvre la malle (sur chaque téléphone), puis l'énigme 2 en sort
    marquerR(); if(calme || O.edition){ tout(); marquerR(); return; }
    ouvrirMalle(hote, {mot: motCad(), texte: X.reponse.cadOuvre}, () => { S.malleNeuve = true; tout(); marquerR(); S.malleNeuve = false;
      const n = zones().map(z => z.querySelector('.rp-sous, .rp-plus')).find(Boolean); if(n) n.scrollIntoView({behavior: MOINS ? 'auto' : 'smooth', block: 'center'}); }); }
  const donnee = k => S.trouve.has(k) || Object.prototype.hasOwnProperty.call(S.dits, k);   // trouvée, ou donnée (mode « toutes ») : « ✓ Réponse enregistrée »
  function trouveR(k){   // V86 : une réponse trouvée ; toutes : gagné ; sinon « En attente »
    if(aTrouver().length < 2){ gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); return; }   // V98 : toutes les sortes
    if(!O.edition && O.direct && O.direct({t: 'geste', g: {k: 'trouve', n: k}})){ vib(8); return; }   // à plusieurs : par le serveur, à tous les téléphones (celui-ci aussi)
    recuTrouve(k, true);
  }
  function recuTrouve(k, ici, calme){
    const L = aTrouver(); if(S.bravoVu || !Number.isInteger(k) || !L.includes(k)) return; S.trouve.add(k); delete S.dits[k];   // V107 : S.bravoVu (un plateau gagné a déjà S.fin)
    if(L.every(z => S.trouve.has(z))){ gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); return; }
    if(toutes() && L.every(donnee)){ juger(ici, calme); return; }
    if(k === 0 && cadenas()){ malleS(calme); return; }   // V122 : la clé du cadenas ouvre la malle
    tout(); marquerR(); if(calme) return; if(ici) attendre(); else pasRep();   // V98 : les autres téléphones : « Pour ceux qui n'ont pas répondu »
  }
  /* V106 : mode « toutes » : une réponse écrite (ou un code) donnée est enregistrée sans dire si elle est juste ; quand toutes sont données : « Justes : 2 sur 3 »,
     les justes restent, on redonne les fausses. À plusieurs : par le serveur (« geste » {k: 'dit'}), chaque téléphone juge de la même façon */
  function donner(k, ok){
    if(O.donneSous){ O.donneSous(!!ok); return true; }   // V118.4 : une énigme rajoutée, la page vérifie tout ensemble : sa réponse est donnée à la page, sans dire si elle est juste
    if(!toutes()){ if(ok) trouveR(k); return false; }
    if(!O.edition && O.direct && O.direct({t: 'geste', g: {k: 'dit', n: k, ok: !!ok}})){ vib(8); return true; }
    recuDit(k, !!ok, true); return true;
  }
  function recuDit(k, ok, ici, calme){
    const L = aTrouver(); if(S.bravoVu || !L.includes(k) || S.trouve.has(k)) return; S.dits[k] = !!ok; S.justes = '';
    if(L.every(donnee)){ juger(ici, calme); return; }
    tout(); marquerR(); if(calme) return; if(ici) attendre(); else pasRep();
  }
  function juger(ici, calme){
    const L = aTrouver(), n = L.filter(z => S.trouve.has(z) || S.dits[z] === true).length;
    if(n === L.length){ L.forEach(z => S.trouve.add(z)); S.dits = {}; gagne(X.reponse.gagneTitre, X.reponse.gagneTexte); return; }
    Object.keys(S.dits).forEach(z => { if(S.dits[z] === true) S.trouve.add(+z); }); S.dits = {};   // les justes restent : on ne redonne que les fausses
    S.justes = (X.reponse.justes || ATTENTE.justes).replace('{n}', n).replace('{t}', L.length); S.repP = []; S.rep = '';
    tout(); if(calme) return; if(ici) rate(null); else secouer();
  }
  function hCompteur(){   // V106 : « 1 sur 3 trouvées » et une pastille par énigme (✓ trouvée) ; dans l'atelier aussi (il s'écrit dans « Gestion des réponses multiples »)
    const L = aTrouver(); if(L.length < 2) return ''; const R = X.reponse, n = L.filter(z => S.trouve.has(z)).length, t = String(R.compteur || ''); if(!t.trim() && !S.justes && !O.edition) return '';   // V118.4 : pas d'annonce « 2 énigmes »
    const pas = L.map((z, i) => `<span class="rp-pas${S.trouve.has(z) ? ' ok' : donnee(z) ? ' dit' : ''}">${i + 1}${S.trouve.has(z) ? ' ✓' : ''}</span>`).join('');
    return `<div class="rp-compteur" aria-live="polite">${t.trim() ? `<span class="rp-c-t"${zk('reponse.compteur')}>${esc(t.replace('{n}', n).replace('{t}', L.length))}</span>` : ''}<span class="rp-pass">${pas}</span>${S.justes ? `<span class="rp-justes"${zk('reponse.justes')}>${esc(S.justes)}</span>` : ''}</div>`;
  }
  function marquerR(){   // la réponse de l'énigme trouvée, d'autres manquent : « ✓ Réponse enregistrée » à sa place
    if(!donnee(0) || S.fin) return; zones().forEach(z => z.querySelectorAll('.card.choix:not(.rp-plus) .rep').forEach(i => { if(i.closest('.enq-sous')) return;   // V98 : pas celle d'une énigme rajoutée
      const r = i.closest('.row'); if(r) r.outerHTML = `<p class="note c-enreg">${esc(X.astuces.enregistre)}</p>`; }));
  }
  function validerP(k){
    const r = (X.plus && X.plus.reponses || [])[k - 1], v = norm(S.repP[k] || ''); if(!r || !v || S.bravoVu || donnee(k)) return;   // V107 : un plateau gagné (S.fin) laisse encore écrire la réponse de plus
    const ok = r.acceptes.map(norm).filter(Boolean), bon = ok.some(a => juste(v, a, r.type === 'chiffres', S.repP[k]));
    if(donner(k, bon)) return;
    if(bon) trouveR(k); else { rate(null); S.repP[k] = ''; const z = $r(`[data-rp="${k}"] .rep-p`); if(z) z.value = ''; }
  }
  function valider(){
    if(X.modele === 'ordre'){ validerO(); return; }
    if(X.modele === 'simple' && donnee(0)) return;
    const v = norm(S.rep); if(!v || S.fin) return;
    const ok = X.reponse.acceptes.map(norm).filter(Boolean), code = X.reponse.clavier === 'chiffres', bon = ok.some(a => juste(v, a, code, S.rep));
    if(donner(0, bon)){ if(code){ S.rep = ''; partager(); } return; }
    if(bon) trouveR(0);
    else { if(serieA() && X.reponse.serie.avance === 'erreurs'){ S.nErr++; majDessin(); if(S.nErr >= X.reponse.essais){ catastrophe(); if(code){ S.rep = ''; setTimeout(majCases, 500); } partager('perdu'); return; } }   // V106 : la série avance à chaque erreur
      rate(null); if(code){ collerTouche(); S.rep = ''; partager('faux'); setTimeout(majCases, 500);   // V47 : un mauvais code s'efface ; V107 : chez tous
      if(pgOn('melange')){ S.pgPave = melangerL('0123456789'.split('')); setTimeout(() => { const z = $r('.code .pave'), h = hPave(); if(z) z.outerHTML = h.slice(h.indexOf('<div class="pave">'), h.indexOf('<div class="row">')); toastP('melange'); }, 700); } } }   // V73 : les chiffres changent de place
  }
  ecouter(racine); remettre(); tout();
  if(!O.edition && !O.meneur && O.dessinerFen && X.pieges.informer && X.pieges.annonce.trim() && !PG_DITS.has('annonce') && Object.keys(PIEGES).some(pgOn)){ PG_DITS.add('annonce');   // V104 : une seule fois dans la partie ; jamais si le joueur n'est pas informé
    setTimeout(() => { if(racine.isConnected && !S.fin) annoncerP(); }, 450); }   // V101 : l'annonce des pièges, en arrivant
  const tP = O.edition ? 0 : setInterval(ticP, 1000), tR = O.edition ? 0 : setInterval(ticR, 1000);   // V72 : la règle des dalles   // V73 : les pièges
  return {
    maj(d, o){ X = normaliser(d); if(o) O = o; Object.keys(FW).forEach(k => delete FW[k]); remettre(); tout(); },
    indice(){ if(!S.fin) demanderIndice(); },   // V101 : la touche « Un indice ? » de la page
    aIndices(){ return X.indices.some((s, k) => indPlein(k)); }, motSol(){ return motSol(); },
    choisir(id){ if(boites()) return; choisi = id || ''; racine.querySelectorAll('.enq-b').forEach(x => x.classList.toggle('choisi', x.dataset.b === choisi));
      const b = choisi && racine.querySelector(`.enq-b[data-b="${choisi}"]`); if(b) b.scrollIntoView({behavior: MOINS ? 'auto' : 'smooth', block: 'nearest'}); },
    solution(on){ sol = !!on && X.modele === 'plan'; S.pion = null; tout(); if(sol){ const pl = $r('.plan'); if(pl) pl.scrollIntoView({block: 'nearest'}); } },
    message(k, i, calme){   // V42 : l'atelier montre un message dans l'aperçu (« ▶ Voir ce message ») ; V62 : calme, pendant qu'on l'écrit : sans son, sans secousse, et il reste (k vide : il s'en va)
      if(!k || calme){ VO = null; hote.querySelectorAll('.enq-gagne, .enq-fenp-toast').forEach(x => x.remove()); hote.querySelectorAll('.enq-toast').forEach(x => { clearTimeout(x._t); x.classList.remove('on'); }); if(!k) return; }   // calme : un seul message à la fois
      if(k === 'pieges'){ annoncerP(true); return; }   // V101
      if(k === 'appel'){ appelArrive(true); return; }   // V106 : le coup de téléphone, vu dans l'atelier
      if(k === 'piege' || k === 'astuce'){ const t = roleT(fenW(k), 'texte') || ''; toastFen(hote, t, fenW(k), '', O, true, {texte: t}); return; }
      if(k === 'solution'){ if(solPlein()) fenSolution(!!calme); return; }   // V124.437
      if(k === 'demandeSol'){ VO = {calme: true, sol: true, n: 0, votes: {}, tous: [], moi: 0}; fenetreVote(); return; }
      if(k === 'vote'){ VO = {calme: true, n: 0, votes: {}, tous: [], moi: 0}; fenetreVote(); return; }   // V65 : la demande d'un indice
      if(k === 'indice'){ if(/^k\d+$/.test(String(i))){ const r = +String(i).slice(1), L = indicesL(), n = L.findIndex(z => z[1] === r); if(r < X.indices.length) fenIndice(r, n < 0 ? L.length : n, !!calme); return; }   // V95 : l'indice r de l'atelier (même vide)
        montrerIndice(Math.max(0, Math.min(indicesL().length - 1, +i || 0)), !!calme); return; }   // V65 : la fenêtre de l'indice
      if(k === 'envoi'){ const L = VV(), o = L[Math.max(0, Math.min(L.length - 1, +i || 0))], v = o ? image(o.v.video) : null; videoRecue(hote, {im: v, env: X.envoi, O, calme: true, cle: 'envoi'}); return; }   // V95 : la vidéo envoyée, vue sur l'autre téléphone
      if(k === 'attente'){ if(X.reponse && typeof X.reponse.attente === 'string') attendre(!!calme); return; }   // V70
      if(k === 'bon'){ bravo(hote, X.reponse.gagneTitre, X.reponse.gagneTexte, O.suite ? X.reponse.continuer : X.reponse.continuer, () => {}, X.messages.bon, O, calme, null, X.fenetres.bon, X.fenP && X.fenP.bon); if(calme && O.edition) deplacable(hote.querySelector('.enq-gagne'), 'bon'); return; }
      if(k === 'attendre'){ bravo(hote, X.reponse.gagneTitre, X.reponse.gagneTexte, X.reponse.continuer, () => {}, X.messages.bon, O, calme, null, X.fenetres.bon, X.fenP && X.fenP.bon); const b = hote.querySelector('.enq-gagne .btn, .enq-gagne .r-continuer'); if(b) enAttente(b); if(calme && O.edition) deplacable(hote.querySelector('.enq-gagne'), 'bon'); return; }   // V86 : la touche, pendant qu'on attend les autres
      const L = [{texte: X.reponse.faux, fond: '', zk: 'reponse.faux'}].concat(X.reponse.fauxAutres.map((v, j) => Object.assign({zk: 'reponse.fauxAutres.' + j + '.texte'}, v))),
        v = typeof i === 'string' ? {texte: X.reponse[i] || '', fond: '', zk: 'reponse.' + i} : L[Math.max(0, Math.min(L.length - 1, +i || 0))];   // V62 : i 'fauxHeure', 'fauxQui' (le plan)
      if(!calme) secouer(); if(X.fenP && X.fenP.faux && O.dessinerFen){ toastFen(hote, v.texte, X.fenP.faux, v.fond, O, calme); return; }   // V97
      toast(hote, v.texte, true, X.messages.faux, O, v.fond, v.zk, calme, {F: X.fenetres.faux, cle: 'faux', edition: !!(calme && O.edition)});   // V96 : sa fenêtre if(!calme && X.messages.faux.son === 'voix') dire(v.texte, X.messages.faux.timbre);
      if(calme && O.edition) deplacable(hote.querySelector('.enq-toast'), 'faux');
    },
    vote(m){   // V65 : la demande d'un indice et les réponses, venues du serveur (celles de ce téléphone aussi)
      if(!m || S.fin || O.edition) return;
      const moi = +(O.partie && O.partie.moi) || 0, de = +m.moi || 0;
      if(m.etat === 'demande'){
        if(VO && VO.id === m.id) return;
        if(VO && !VO.local && !VO.calme && !(de < VO.de || (de === VO.de && String(m.id) < String(VO.id)))) return;   // V106 : deux demandes en même temps : une seule, celle du plus petit numéro (tous les téléphones gardent la même)
        const tous = (Array.isArray(m.tous) ? m.tous : []).filter(t => t && +t.moi > 0).map(t => ({moi: +t.moi, prenom: txt(t.prenom)}));
        [[de, m.de], [moi, joueursO().filter(j => (+j.tel || 1) === moi).map(j => j.prenom).join(' et ')]].forEach(([x, pr]) => { if(x > 0 && !tous.some(t => t.moi === x)) tous.push({moi: x, prenom: txt(pr)}); });
        if(VO) fermerVote();
        VO = {id: m.id, de, n: Math.max(0, +m.n || 0), sol: estSol(Math.max(0, +m.n || 0)), votes: {[de]: true}, tous, moi};
        const v0 = VO; clearTimeout(voteT); voteT = setTimeout(() => { if(VO !== v0 || S.fin) return;   // V106 : 60 s sans réponse : on continue sans ceux qui n'ont pas répondu
          const absents = v0.tous.filter(t => v0.votes[t.moi] !== true && v0.votes[t.moi] !== false); if(!absents.length) return;
          v0.tous = v0.tous.filter(t => !absents.includes(t)); astuce(vt('delai', {prenom: absents.map(t => t.prenom || '…').join(' et ')})); verifierVote(); }, DELAI_VOTE*1000);
        verifierVote(); return;
      }
      if(!VO || VO.local || m.id !== VO.id) return;
      if(m.etat === 'oui') VO.votes[de] = true;
      else if(m.etat === 'non'){ VO.votes[de] = false; VO.nonDe = txt(m.de); }
      verifierVote();
    },
    regle(i){ if(X.modele !== 'grille' || !X.grille.regles) return; const R = X.grille.regles; S.rk = S.rn = Math.max(0, Math.min(R.liste.length - 1, Math.round(+i) || 0)); S.rph = 'lire'; S.rt = R.lire; majRegle(); majGrille(); },   // V72 : l'atelier montre cette règle dans l'aperçu
    geste(m){   // V71 : un geste venu du serveur (celui de ce téléphone aussi) : une flèche (le chef fait le pas), ou l'état du plateau (les autres)
      if(m && !O.edition && m.g && Number.isInteger(+m.g.sous) && +m.g.sous > 0){ const s = SOUS[+m.g.sous], g = Object.assign({}, m.g); delete g.sous; if(s && s.inst && s.inst.geste) s.inst.geste(Object.assign({}, m, {g})); return; }   // V106 (D2) : un geste d'une énigme rajoutée (son plateau à rôles, son plan) : à elle
      if(m && !O.edition && m.g && m.g.k === 'st'){ if(m.rejoue || +m.moi !== moiP()) recuSt(m.g.s, m.g.ev, !!m.rejoue); return; }   // V107 : l'état partagé (pendu, pavé, cartes, ordre) : celui d'un autre téléphone, ou le dernier gardé (rechargé)
      if(m && !O.edition && m.g && m.g.k === 'mol'){ recuMol(+m.g.i, +m.g.v); return; }   // V106 : une molette tournée sur un téléphone
      if(m && !O.edition && m.g && m.g.k === 'zone'){ recuZone(+m.g.i); return; }   // V106 : un endroit trouvé sur la photo
      if(m && !O.edition && m.g && m.g.k === 'dit'){ recuDit(+m.g.n, !!m.g.ok, !m.rejoue && +m.moi === +((O.partie || {}).moi || 0), !!m.rejoue); return; }   // V106 : mode « toutes » : une réponse donnée sur un téléphone
      if(m && !O.edition && m.g && m.g.k === 'trouve'){ recuTrouve(+m.g.n, !m.rejoue && +m.moi === +((O.partie || {}).moi || 0), !!m.rejoue); return; }   // V106 : rejoue : un téléphone rechargé, sans fenêtre   // V86 : une réponse trouvée sur un téléphone ; V106 (D1) : quelle que soit la sorte de l'énigme 1 (cartes, ordre, plateau, plan)
      if(m && !O.edition && X.modele === 'plan' && m.g && m.g.k === 'rep'){ recuPart(m.g.part === 'qui' ? 'qui' : 'quand', m.g.v, +m.moi === +((O.partie || {}).moi || 0)); return; }   // V83 : une réponse validée, sur un téléphone
      if(!m || O.edition || X.modele !== 'grille' || !m.g || typeof m.g !== 'object') return; const ro = rolesG();
      if(m.g.k === 'veut' && ro.chef && !ro.seul && (DIRS_G.some(d => d[0] === m.g.d) || m.g.d === 'attendre')) pasG(m.g.d);
      else if(m.g.k === 'dalle' && ro.chef && !ro.seul && regOn() && Number.isInteger(m.g.q) && (!m.moi || ro.T[ro.h] === +m.moi)) bougerG(m.g.q);   // V72 : le téléphone du plan a touché une dalle
      else if(m.g.k === 'etat' && !ro.chef) etatG(m.g);
    },
    arrive(moi){ Object.values(SOUS).forEach(z => { if(z.inst && z.inst.arrive) z.inst.arrive(moi); }); if(PARTIS.delete(+moi) && X.modele === 'grille' && !S.fin) tout(); },   // V106 : revenu : il reprend sa place
    part(moi){ Object.values(SOUS).forEach(z => { if(z.inst && z.inst.part) z.inst.part(moi); }); if(+moi > 0 && +moi !== +((O.partie || {}).moi || 0) && X.modele === 'grille' && !PARTIS.has(+moi)){ PARTIS.add(+moi); if(!S.fin){ tout(); diffG(); } }   // V106 : le chef parti : le suivant fait les pas
      if(VO && !VO.local && !VO.calme){ VO.tous = VO.tous.filter(t => t.moi !== +moi || t.moi === VO.moi); verifierVote(); } },   // V65 : un téléphone qui s'en va ne compte plus
    gagneAilleurs(prenom, titre, texte){ if(S.bravoVu || O.edition) return; gagne(titre || X.reponse.gagneTitre || 'Trouvé !', [prenom ? prenom + ' a trouvé.' : '', texte || ''].filter(Boolean).join(' '), true); },   // V51 : trouvé sur un autre téléphone
    detruire(){ clearTimeout(effT); clearInterval(tP); clearInterval(tR); taire(); if(glisse && glisse.f) glisse.f.remove(); glisse = null; if(ro) ro.disconnect();
      ecoutes.forEach(z => { GESTES.forEach(([t, f, o]) => z.removeEventListener(t, f, o)); if(z !== racine){ z.innerHTML = ''; z.classList.remove('solution'); } }); ecoutes.clear();
      racine.remove(); hote.querySelectorAll('.enq-gagne,.enq-toast').forEach(x => x.remove()); }
  };
}

/* ---- la page de paramétrage : combien de joueurs, leurs prénoms, sur quel téléphone ---- */
/* ---- V38 : la page de paramétrage (Luc : « qu'on puisse dire combien de joueurs et qu'on valide. Et c'est après avoir validé qu'on a joueur 1, joueur 2 […]
   Le mot son prénom […] je le veux en gris dans la case […] quand tous les prénoms seront remplis et que la souris sera sortie du dernier prénom,
   on peut avoir la touche […] je pourrais aussi mettre un texte avant cette touche ») : ses parties sont des blocs, libres comme ceux d'une énigme
   (O.libre : {bloc : sa boîte}) ; sans boîtes (un jeu d'avant la V38), une colonne, comme avant. ---- */
const PNOMS = {nombre: 'Le nombre de joueurs', ensemble: 'Chacun son téléphone ?', joueurs: 'Les prénoms', videos: 'Les vidéos, sur quel téléphone ?', qr: 'Le QR code', bouton: 'La touche pour commencer'};   // V84
/* V58 (Luc, 08/12 : « le QR code, j'aurais voulu le déplacer un peu par rapport aux autres, aux 6 fiches […] Il faut trouver une solution pour que les éléments puissent être déplaçables » ;
   « là où il est marqué « Chacun joue sur son téléphone », j'ai du mal à lire parce que il n'y a pas la possibilité de mettre un fond uni derrière ») : la question et le QR code
   sont des blocs à part : chacun se déplace, a son cadre et son fond. Une page d'avant la V58 (sans ces blocs) les garde dans « Les prénoms ». */
const PBLOCS = ['nombre', 'ensemble', 'joueurs', 'videos', 'qr', 'bouton'];   /* V84 (Luc, 09/12 : « Il faut que ça soit 2 chapitres différents […] c'est quand on a rempli les joueurs que il faut savoir sur quel téléphone seront envoyées les vidéos ») : « Les vidéos » : son bloc, sous les joueurs */   // V40 : plus de « texte avant la touche » (Luc : « ne sert à rien ») ; un ancien devient un texte de la page (atelier)
function parametrage(hote, data0, opts0){
  style();
  let X = normParam(data0), O = opts0 || {};
  const p0 = O.partie && Array.isArray(O.partie.joueurs) ? O.partie.joueurs : [];
  const S = {n: Math.max(X.mini, Math.min(X.maxi, p0.length || X.mini)), joueurs: p0.map(j => ({prenom: txt(j.prenom), tel: Math.max(1, +j.tel || 1), age: +j.age > 0 ? String(+j.age) : ''})), valide: p0.length > 0, pret: false,
    ensemble: O.partie && O.partie.ensemble === 'chacun' ? 'chacun' : 'un',   // V46 : un seul téléphone pour tous, ou chacun le sien
    videos: O.partie && +O.partie.videos > 0 ? +O.partie.videos : 0,   // V58 : le téléphone qui lance les vidéos (0 : celui du joueur 1)
    rejoint: !O.edition && !!(O.partie && O.partie.rejoint && !(+O.partie.moi > 0))};   // V46 : ce téléphone vient du QR code d'un autre : « Qui es-tu ? »
  const racine = document.createElement('div'); racine.className = 'enq'; hote.appendChild(racine);
  const boites = () => O.libre && typeof O.libre === 'object' ? O.libre : null;
  const zone = b => { const l = boites(); return l ? l[b] || null : racine.querySelector(`[data-pb="${b}"]`); };
  const prenoms = () => { const z = zone('joueurs'); return z ? [...z.querySelectorAll('.prenom')] : []; };
  const complet = () => S.joueurs.slice(0, S.n).every(j => j.prenom.trim());
  const voit = b => O.edition || (S.rejoint ? b === 'joueurs' : b === 'nombre' || (b === 'videos' ? S.valide && complet() : (['ensemble', 'joueurs', 'qr'].includes(b) ? S.valide : S.valide && S.pret)));   // dans l'atelier : tout, pour le placer
  const aPart = b => !boites() || (Array.isArray(O.blocs) ? O.blocs.includes(b) : !!zone(b));   // V58 : la page a ce bloc (sinon, il reste dans « Les prénoms »)
  const qrVu = () => X.telephones && !S.rejoint && (O.edition || (chacun() && complet()));   // V58 : le QR code arrive quand tous les prénoms sont écrits
  const chacun = () => X.telephones && S.ensemble === 'chacun' && S.n > 1;
  /* V109 (Luc, 15/12 : « le nombre de téléphones n'est PAS le nombre de joueurs ») : plusieurs joueurs peuvent être sur le même téléphone (un enfant avec un adulte) ;
     le nombre de téléphones = les téléphones DIFFÉRENTS choisis, renumérotés sans trou (1, 3 ➜ 1, 2) ; 0 : pas encore choisi */
  const telsChoisis = () => [...new Set(S.joueurs.slice(0, S.n).map(j => Math.min(+j.tel || 0, S.n)).filter(n => n > 0))].sort((a, b) => a - b);
  const renum = n => { const T = telsChoisis(), i = T.indexOf(Math.min(+n || 0, S.n)); return i >= 0 ? i + 1 : 0; };
  const liste = ch => S.joueurs.slice(0, S.n).map(j => ({prenom: j.prenom.trim(), tel: ch ? renum(j.tel) || 1 : 1, sans: ch && !renum(j.tel), age: +j.age > 0 ? +j.age : null}));
  const sansTel = () => chacun() ? S.joueurs.slice(0, S.n).map((j, i) => [j, i]).filter(([j]) => !renum(j.tel)) : [];
  const etNoms = L => L.length > 1 ? L.slice(0, -1).join(', ') + X.et + L[L.length - 1] : L.join('');
  const nomTel = t => (X.telephone + ' ' + t).trim() + (k => k ? ' · ' + k : '')(etNoms(liste(true).filter(j => j.tel === t && j.prenom && !j.sans).map(j => j.prenom)));   // « Téléphone 1 · Luc et Jeanne »
  function recapH(){ if(!chacun() && !O.edition) return '';   // V109 : la vérification, avant la touche : « 3 téléphones : Téléphone 1 : Luc et Jeanne · Téléphone 2 : Emma · … »
    const L = liste(true), T = [...new Set(L.map(j => j.tel))].sort((a, b) => a - b), ma = sansTel(), zr = c => zk(c);
    const lst = T.map(t => X.recapTel.replace('{telephone}', X.telephone).replace('{t}', t).replace('{noms}', etNoms(L.filter((j, i) => j.tel === t && !ma.some(m => m[1] === i)).map(j => j.prenom || '…')))).join(' · ');
    const ch = telsChoisis(), re = ch.some((n, i) => n !== i + 1) ? X.renum.replace('{de}', ch.join(', ')).replace('{vers}', ch.map((n, i) => i + 1).join(', ')) : '';
    const h = ma.length ? X.recapManque.replace('{noms}', etNoms(ma.map(([j, i]) => j.prenom.trim() || (X.joueur + ' ' + (i + 1)).trim()))).replace('{telephone}', X.telephone)
      : (T.length === 1 ? X.recapUn : X.recap).replace('{n}', T.length).replace('{liste}', lst);
    return `<div class="tel-recap${ma.length ? ' manque' : ''}" role="status"><p${zr(ma.length ? 'recapManque' : T.length === 1 ? 'recapUn' : 'recap')}>${esc(h)}</p>${re && !ma.length ? `<p class="tel-renum"${zr('renum')}>${esc(re)}</p>` : ''}</div>`; }
  const mots = () => ({autre: X.autre, suite: X.suite, video: X.videoAilleurs, rejoint: X.rejoint, pret: X.pret, compte: X.compte, cadre: X.cadreMsg || null});   // V101 : les messages des téléphones   // V58 : « La vidéo passe sur le téléphone de »
  /* V58 (Luc, 08/12 : « on choisit lequel de tous aura les vidéos EN AUTOMATIQUE. Et les autres n'auront pas les vidéos en automatique, ils auront les vidéos à la demande ») */
  const vidVu = () => X.telephones && !S.rejoint && (O.edition || chacun());
  const telsVid = () => { const T = [...new Set(liste(true).filter(j => !j.sans).map(j => j.tel))].sort((a, b) => a - b); return O.edition && T.length < 2 ? [1, 2] : T; };
  const telVideos = () => { const T = telsVid(), L = liste(true); return T.includes(S.videos) ? S.videos : (L[0] ? L[0].tel : 1); };   // au départ : celui du joueur 1
  const nomVid = t => nomTel(t);   // V109 : « Téléphone 1 · Luc et Jeanne »
  const vidH = () => vidVu() ? `<div class="ens-videos">${X.videos.trim() ? `<span class="lib"${zk('videos')}>${esc(X.videos)}</span>` : ''}<div class="tels">${telsVid().map(t => `<button type="button" data-vid="${t}" class="t-bloc t-choix${telVideos() === t ? ' on' : ''}" aria-pressed="${telVideos() === t}"${zk('telephone')}>${esc(nomVid(t))}</button>`).join('')}</div></div>` : '';
  const majEns = () => poser(aPart('ensemble') ? 'ensemble' : 'joueurs');
  function majQR(){   // V46 : le QR code des autres téléphones : le même jeu, avec les prénoms, les âges, les téléphones ; il arrive quand tous les prénoms sont écrits
    if(aPart('videos')){ const z = zone('videos'), a = !!(z && z.querySelector('.ens-videos')); if(a !== !!(voit('videos') && vidVu())) poser('videos'); }   // V84 : les prénoms écrits : « Les vidéos » arrive
    if(aPart('qr') && voit('qr')){ const z = zone('qr'), a = !!(z && z.querySelector('.qr-rej')); if(a !== !!qrVu()){ poser('qr'); return; } }   // V58 : son bloc arrive (ou repart)
    const z = zone(aPart('qr') ? 'qr' : 'joueurs'), f = z && z.querySelector('.qr-rej'); if(!f) return;
    f.hidden = !O.edition && !complet(); if(f.hidden) return;
    const c = f.querySelector('canvas'), L = O.edition && !complet() ? [{prenom: 'Luc', tel: 1, age: 45}, {prenom: 'Emma', tel: 2, age: 9}] : liste(true);
    try{ window.QR.dessiner(c, typeof O.lien === 'function' ? O.lien(L, telVideos() !== (L[0] || {}).tel ? telVideos() : 0) : location.href, {px: 4}); }catch(e){ f.hidden = true; }   // V58 : avec le téléphone des vidéos (s'il n'est pas celui du joueur 1)
  }
  function html(b){
    if(b === 'nombre') return `<div class="card nombre"><h3${zk('question')}>${esc(X.question)}</h3><div class="nb"><button type="button" class="moins" aria-label="Un joueur de moins"${S.n <= X.mini ? ' disabled' : ''}>−</button><output aria-live="polite">${S.n}</output><button type="button" class="plus" aria-label="Un joueur de plus"${S.n >= X.maxi ? ' disabled' : ''}>+</button>`
      + (S.valide && !O.edition ? '' : `<button type="button" class="btn valider t-bloc"${zk('valider')}>${esc(X.valider)}</button>`) + '</div></div>';
    if(b === 'joueurs' && S.rejoint){   // V46 (Luc : « on leur demande s'ils sont le joueur 1, 2 ou 3 ») : les joueurs des autres téléphones
      const t1 = (S.joueurs[0] || {}).tel || 1, T = [...new Set(S.joueurs.slice(0, S.n).map(j => +j.tel || 1))].sort((a, b) => a - b), M = T.filter(t => t !== t1);   // V109 (Luc) : on choisit un téléphone (« Téléphone 2 · Emma »), pas un joueur
      const nomR = t => (X.telephone + ' ' + t).trim() + (k => k ? ' · ' + k : '')(etNoms(S.joueurs.slice(0, S.n).filter(j => (+j.tel || 1) === t && j.prenom.trim()).map(j => j.prenom.trim())));
      return `<div class="qui-es"><h3${zk('quiEs')}>${esc(X.quiEs)}</h3><div class="tels">${(M.length ? M : T).map(t => `<button type="button" class="btn t-bloc" data-moi="${t}">${esc(nomR(t))}</button>`).join('')}</div></div>`;
    }
    const tels = X.telephones && (O.edition || chacun());
    const qrH = c => `<figure class="qr-rej${c}" hidden><canvas role="img" aria-label="QR code"></canvas>${X.qr.trim() ? `<figcaption${zk('qr')}>${esc(X.qr)}</figcaption>` : ''}${window.ECRAN_COMMUN && O.codePartie ? `<figcaption class="qr-ecran">${esc(window.ECRAN_COMMUN)} : <b>${esc(O.codePartie())}</b></figcaption>` : ''}</figure>`;   // V102 : le code que l'écran commun tape pour rejoindre   // V46 (Luc : « un QR code sous Joueur 1, Joueur 2 »)
    const ensH = c => X.telephones && (O.edition || S.n > 1) ? `<div class="ensemble${c}">${X.plusieurs.trim() ? `<span class="lib"${zk('plusieurs')}>${esc(X.plusieurs)}</span>` : ''}<div class="tels">${[['un', X.unSeul, 'unSeul'], ['chacun', X.chacun, 'chacun']].map(([k, t, z]) => `<button type="button" data-ens="${k}" class="t-bloc t-choix${S.ensemble === k ? ' on' : ''}" aria-pressed="${S.ensemble === k}"${zk(z)}>${esc(t)}</button>`).join('')}</div>${aPart('videos') ? '' : vidH()}</div>` : '';
    if(b === 'ensemble') return ensH(' ens-seul');   // V58 : son bloc à elle
    if(b === 'videos') return vidVu() ? `<div class="ensemble ens-seul vid-seul">${vidH()}</div>` : '';   // V84 : son bloc à lui
    if(b === 'qr') return qrVu() ? qrH(' qr-seul') : '';   // V58 : son bloc à lui
    if(b === 'joueurs') return (aPart('ensemble') ? '' : ensH(''))   // V58 : une page d'avant : la question reste ici
      + `<div class="joueurs">${S.joueurs.slice(0, S.n).map((j, i) => `<div class="joueur" data-j="${i}"><label class="j-nom"><span class="lib"${zk('joueur')}>${esc((X.joueur + ' ' + (i + 1)).trim())} :</span><input type="text" class="prenom" autocomplete="off" placeholder="${esc(X.prenom)}" aria-label="${esc((X.joueur + ' ' + (i + 1)).trim())} : ${esc(X.prenom || 'son prénom')}" value="${esc(j.prenom)}"${zk('prenom')}></label>`
      + (X.ages ? `<label class="j-age">${X.libAge.trim() ? `<span class="lib j-lage"${zk('libAge')}>${esc(X.libAge)}</span>` : ''}<input type="text" class="age" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="${esc(X.age)}" aria-label="${esc((X.joueur + ' ' + (i + 1)).trim())} : ${esc(X.age || 'son âge')}" value="${esc(j.age)}"${zk('age')}>${X.ans.trim() ? `<span class="lib"${zk('ans')}>${esc(X.ans)}</span>` : ''}</label>` : '')   // V46 : son âge ; V62 : « Âge : » devant
      + (tels ? `<div class="j-tel">${X.quelTel.trim() ? `<span class="lib"${zk('quelTel')}>${esc(X.quelTel)}</span>` : ''}<div class="tels">${Array.from({length: S.n}, (x, k) => `<button type="button" data-tel="${k + 1}" class="t-bloc t-choix${j.tel === k + 1 ? ' on' : ''}" aria-pressed="${j.tel === k + 1}"${zk('telephone')}>${esc(X.telephone)} ${k + 1}</button>`).join('')}</div></div>` : '') + '</div>').join('')}</div>`
      + (tels && !aPart('qr') ? qrH('') : '');
    return recapH() + (sansTel().length && !O.edition ? '' : `<button class="btn full go" type="button"${zk('bouton')}>${esc(X.bouton)}</button>`);   // V109 : le récapitulatif des téléphones ; s'il en manque un, la touche n'arrive pas
  }
  function poser(b, vient){
    const z = zone(b); if(!z) return;
    let h = voit(b) ? html(b) : '';
    if(boites()){ if(!h && O.edition) h = `<div class="enq-place">${esc(PNOMS[b])}</div>`;
      z.innerHTML = h ? `<div class="enq enq-libre${O.format === 'pc' ? ' pc' : ''}${vient ? ' enq-vient' : ''}" data-pb="${b}">${h}</div>` : ''; }
    else { z.innerHTML = h; z.classList.toggle('enq-vient', !!vient && !!h); }
    if(b === 'joueurs' || b === 'qr') majQR();
  }
  function tout(){
    S.n = Math.max(X.mini, Math.min(X.maxi, S.n));
    while(S.joueurs.length < S.n) S.joueurs.push({prenom: '', tel: chacun() ? S.joueurs.length + 1 : 1});
    if(boites()){ racine.hidden = true; racine.innerHTML = ''; }
    else {
      racine.hidden = false; racine.className = 'enq' + (O.format === 'pc' ? ' pc' : '') + (O.edition ? ' edition' : '');
      racine.innerHTML = `<div class="enq-int"><section class="enq-b" data-b="param">${X.titre.trim() ? `<h1>${esc(X.titre)}</h1>` : ''}${X.texte.trim() ? `<p class="lead">${esc(X.texte)}</p>` : ''}`
        + PBLOCS.map(b => `<div data-pb="${b}"${b === 'bouton' ? ' class="row"' : ''}></div>`).join('') + '</section></div>';
    }
    PBLOCS.forEach(b => poser(b));
  }
  function devientPret(){ if(S.pret || !S.valide || !complet()) return; S.pret = true; poser('bouton', true); }
  const clic = e => {
    const c = s => e.target.closest(s); let b;
    if(c('.moins')){ S.n--; S.pret = S.pret && complet(); tout(); }
    else if(c('.plus')){ S.n++; S.pret = false; tout(); }   // V109 : le nouveau joueur reçoit le téléphone suivant (retouché : aucun ; ou celui d'un autre)
    else if(c('.valider')){ S.valide = true; tout(); const f = prenoms().find(x => !x.value.trim()); if(f) f.focus(); }
    else if((b = c('[data-tel]'))){ const j = S.joueurs[+c('[data-j]').dataset.j], v = +b.dataset.tel; j.tel = j.tel === v && chacun() ? 0 : v; poser('joueurs'); if(S.pret) poser('bouton'); /* V109 : plusieurs joueurs sur un même téléphone ; retoucher le sien l'enlève (pas encore choisi) */ if(aPart('qr')) majQR(); if(aPart('ensemble')) poser('ensemble'); if(aPart('videos')) poser('videos'); }   // V58 : les téléphones des vidéos suivent
    else if((b = c('[data-vid]'))){ S.videos = +b.dataset.vid || 0; if(aPart('videos')) poser('videos'); else majEns(); majQR(); }   // V58 : le téléphone qui lance les vidéos
    else if((b = c('[data-ens]'))){ S.ensemble = b.dataset.ens === 'chacun' ? 'chacun' : 'un';   // V46 : chacun le sien : au départ, chaque joueur sur son téléphone
      if(S.ensemble === 'chacun' && S.joueurs.every(j => j.tel === 1)) S.joueurs.forEach((j, i) => { j.tel = i + 1; }); poser('ensemble'); poser('joueurs'); poser('videos'); poser('qr'); if(S.pret) poser('bouton'); }   // V58 : chacun son bloc
    else if((b = c('[data-moi]'))){   // V46 : un autre téléphone : « Qui es-tu ? »
      if(O.edition){ toast(hote, 'Dans le jeu, on passe à la page suivante.'); return; }
      if(O.quandFini) O.quandFini({joueurs: liste(true), ensemble: 'chacun', moi: +b.dataset.moi || 1, mots: mots(), videos: S.videos, vidEnsemble: X.videosEnsemble});   // V58 : le téléphone des vidéos, venu du QR code
    }
    else if(c('.go')){
      const ch = chacun(), L = liste(ch);
      if(L.some(j => !j.prenom)){ toast(hote, X.manque, false, null, O, '', 'manque'); const i = L.findIndex(j => !j.prenom), f = prenoms()[i]; if(f) f.focus(); return; }
      if(ch && sansTel().length && !O.edition){ poser('bouton'); return; }   // V109 : un joueur sans téléphone : on ne commence pas
      if(O.edition){ toast(hote, 'Dans le jeu, on passe à la page suivante.'); return; }
      if(O.quandFini) O.quandFini({joueurs: L, ensemble: ch ? 'chacun' : 'un', moi: L[0].tel, mots: mots(), videos: ch ? telVideos() : 0, vidEnsemble: X.videosEnsemble});   // V46 : ce téléphone est celui du joueur 1 ; V58 : celui des vidéos
    }
  };
  const saisie = e => {
    if(e.target.classList.contains('age')){ const v = e.target.value.replace(/\D/g, '').slice(0, 3); if(v !== e.target.value) e.target.value = v; S.joueurs[+e.target.closest('[data-j]').dataset.j].age = v; majQR(); return; }   // V46
    if(!e.target.classList.contains('prenom')) return;
    S.joueurs[+e.target.closest('[data-j]').dataset.j].prenom = e.target.value;
    if(S.pret && !complet()){ S.pret = false; poser('bouton'); }   // un prénom effacé : la touche repart
    else if(S.pret){ const z = zone('bouton'), r = z && z.querySelector('.tel-recap'); if(r){ const d = document.createElement('div'); d.innerHTML = recapH(); if(d.firstChild) r.replaceWith(d.firstChild); } }   // V109 : les prénoms dans le récapitulatif
    const zv = zone(aPart('videos') ? 'videos' : aPart('ensemble') ? 'ensemble' : 'joueurs'); if(zv) zv.querySelectorAll('[data-vid]').forEach(t => { const v = nomVid(+t.dataset.vid); if(t.textContent !== v) t.textContent = v; });   // V58 : les prénoms sur les touches des vidéos
    majQR();
  };
  const sortie = e => { if(e.target.classList && (e.target.classList.contains('prenom') || e.target.classList.contains('age'))) setTimeout(devientPret, 0); };   // V46 : son âge aussi   // sorti d'une case : tout est écrit ? la touche arrive
  const touche = e => {
    if(!e.target.classList.contains('prenom') || e.key !== 'Enter') return;
    e.preventDefault(); const L = prenoms(), i = L.indexOf(e.target), v = L.find((f, k) => k > i && !f.value.trim()) || L.find(f => !f.value.trim());
    if(v) v.focus(); else e.target.blur();
  };
  const appui = () => { if(O.edition && !boites() && O.quandBloc) O.quandBloc('param'); };
  const ECOUTE = [['click', clic], ['input', saisie], ['focusout', sortie], ['keydown', touche], ['pointerdown', appui]];
  ECOUTE.forEach(([t, f]) => hote.addEventListener(t, f));
  S.n = Math.max(X.mini, Math.min(X.maxi, S.n)); while(S.joueurs.length < S.n) S.joueurs.push({prenom: '', tel: 1});
  S.pret = S.valide && complet();   // revenir sur la page d'une partie commencée : la touche est là
  tout();
  return {maj(d, o){ X = normParam(d); if(o) O = o; tout(); }, choisir(){}, solution(){},
    detruire(){ ECOUTE.forEach(([t, f]) => hote.removeEventListener(t, f)); PBLOCS.forEach(b => { const l = boites(), z = l && l[b]; if(z) z.innerHTML = ''; }); racine.remove(); hote.querySelectorAll('.enq-toast').forEach(x => x.remove()); }};
}

/* ---- V41 (Luc, 06/12/2026 : « les fiches d'identité personnage 1, personnage 2 […] sa photo de près, son pion, son histoire, son synoptique court, son audio […]
   une présentation générale des personnages […] quand on clique sur ce personnage, on a sa vidéo qui apparaît. Juste pour lui […] présentation générale et un à un ») :
   la page des personnages. Ses personnages sont ceux du jeu (opts.gens : leurs fiches) ; vue « general » : une carte par personnage (bloc « f-<son id> ») ;
   vue « un » : un personnage à la fois, chaque partie de sa fiche dans son bloc (u-photo, u-nom…), et ‹ › pour passer de l'un à l'autre. ---- */
const PERSOS0 = {vue: 'general', voir: '▶ Sa vidéo', ecouter: 'Écouter', precedent: '‹ Précédent', suivant: 'Suivant ›'};
/* V54 (Luc, 07/12 : « je n'arrive pas à modifier à l'intérieur des cases […] la photo soit plus au centre […] la bouche est coupée […] créer une fiche type […]
   On peut déplacer le visage, on peut écarter, on peut déplacer le titre, et ainsi toutes les fiches vont se synchroniser à cette présentation pour ce jeu ») :
   la fiche type : la place de chaque partie dans la carte (x, y, l, h en % de la carte), par format ; la photo a son cadrage (cx, cy : le point de la photo
   gardé au milieu ; zoom) ; « uphoto » : le cadrage de la photo d'un « un à un ». Toutes les cartes de la page la suivent. */
const PARTS_F = ['photo', 'nom', 'role', 'resume', 'touches'];
const PNOMS_F = {photo: 'La photo', nom: 'Le nom', role: 'Qui il est', resume: 'En une phrase', touches: 'Les touches'};
const CARTE0 = {tel: {photo: {x: 0, y: 0, l: 100, h: 38, cx: 50, cy: 40, zoom: 1}, nom: {x: 6, y: 39.5, l: 88, h: 9}, role: {x: 6, y: 48.5, l: 88, h: 14}, resume: {x: 6, y: 63, l: 88, h: 26}, touches: {x: 6, y: 89.5, l: 88, h: 10}, uphoto: {cx: 50, cy: 40, zoom: 1}},
                pc: {photo: {x: 0, y: 0, l: 100, h: 48, cx: 50, cy: 40, zoom: 1}, nom: {x: 6, y: 49.5, l: 88, h: 8.5}, role: {x: 6, y: 58, l: 88, h: 8}, resume: {x: 6, y: 66.5, l: 88, h: 22}, touches: {x: 6, y: 89.5, l: 88, h: 9}, uphoto: {cx: 50, cy: 40, zoom: 1}}};
const born = (v, a, b, d) => { const n = +v; return isFinite(n) && v !== '' && v !== null ? Math.max(a, Math.min(b, Math.round(n*10)/10)) : d; };
function normCarte(c){
  if(!c || typeof c !== 'object') return null;
  const o = {};
  ['tel', 'pc'].forEach(f => { const a = c[f]; if(!a || typeof a !== 'object') return; const z = {};
    PARTS_F.concat('uphoto').forEach(k => { const v = a[k]; if(!v || typeof v !== 'object') return; const d = CARTE0[f][k], w = {};
      if(k !== 'uphoto'){ w.x = born(v.x, -60, 100, d.x); w.y = born(v.y, -60, 100, d.y); w.l = born(v.l, 3, 200, d.l); w.h = born(v.h, 3, 200, d.h); if(v.cache === true) w.cache = true; }
      if(k === 'photo' || k === 'uphoto'){ w.cx = born(v.cx, 0, 100, d.cx); w.cy = born(v.cy, 0, 100, d.cy); const zz = +v.zoom; w.zoom = isFinite(zz) && zz > 0 ? Math.max(.5, Math.min(4, Math.round(zz*100)/100)) : 1; }
      z[k] = w; });
    if(Object.keys(z).length) o[f] = z; });
  return Object.keys(o).length ? o : null;
}
function carteDe(X, f){ const k = f === 'pc' ? 'pc' : 'tel', c = (X && X.carte && X.carte[k]) || {}, r = {}; PARTS_F.concat('uphoto').forEach(p => { r[p] = Object.assign({}, CARTE0[k][p], c[p] || {}); }); return r; }   // la fiche type, complète
/* V124.251 (vu en vrai : la page des personnages montrait des capes sans têtes) : une image en hauteur, jamais recadrée à la main, se cale sur le visage */
document.addEventListener('load', ev => { const i = ev.target; if(!i || !i.matches || !i.matches('.f-photo .f-img,.u-cadrage .u-img') || i.naturalHeight < i.naturalWidth * 1.15) return; const s = i.parentElement.style; if([40, 50].includes(parseFloat(s.getPropertyValue('--cy'))) && parseFloat(s.getPropertyValue('--cx')) === 50 && (parseFloat(s.getPropertyValue('--z')) || 1) === 1){ s.setProperty('--cy', '3%'); if(i.naturalHeight > i.naturalWidth * 1.4) s.setProperty('--z', '1.25'); } }, true);
const cadrageCss = v => `--cx:${v.cx}%;--cy:${v.cy}%;--z:${v.zoom}`;
function normPersos(x0){
  const x = x0 && typeof x0 === 'object' ? x0 : {};
  const o = {vue: x.vue === 'un' ? 'un' : 'general', voir: txt(x.voir, PERSOS0.voir), ecouter: txt(x.ecouter, PERSOS0.ecouter),
          precedent: txt(x.precedent, PERSOS0.precedent) || PERSOS0.precedent, suivant: txt(x.suivant, PERSOS0.suivant) || PERSOS0.suivant};
  const c = normCarte(x.carte); if(c) o.carte = c;   // V54 : la fiche type
  return o;
}
const FNOMS = {'u-photo': 'Sa photo de près', 'u-nom': 'Son nom et qui il est', 'u-resume': 'En une phrase', 'u-histoire': 'Son histoire', 'u-pion': 'Son pion', 'u-video': 'Sa vidéo', 'u-nav': 'Les touches ‹ ›'};
const FBLOCS = ['u-photo', 'u-nom', 'u-resume', 'u-histoire', 'u-pion', 'u-video', 'u-nav'];
const initialeDe = n => (String(n || '?').replace(/^(l'|l’|le |la |les )/i, '').trim().charAt(0) || '?').toUpperCase();
/* la vidéo (ou la fiche) en grand, par-dessus tout, avec le son ; ✕, Échap ou un toucher à côté la ferment */
let grand = null;
function fermerGrand(){ const g = grand; grand = null; if(!g) return; taire(); const v = g.querySelector('video'); if(v) try{ v.pause(); }catch(e){} g.remove(); document.removeEventListener('keydown', echapGrand, true); }
function echapGrand(e){ if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); fermerGrand(); } }
function voirGrand(h, nom){
  style(); fermerGrand();
  const g = document.createElement('div'); g.className = 'enq-grand';
  g.innerHTML = `<div class="g-box" role="dialog" aria-modal="true" aria-label="${esc(nom || 'En grand')}">${h}</div><button type="button" class="g-x" aria-label="Fermer">✕</button>`;
  g.addEventListener('click', e => { if(e.target === g || e.target.closest('.g-x')) fermerGrand();
    const m = e.target.closest('.g-micro'); if(m){ if(m.classList.contains('on')){ taire(); return; } const f = () => m.classList.remove('on'); if(m.dataset.son ? jouerSon(m.dataset.son, f) : dire(m.dataset.dit, m.dataset.voix, f)) m.classList.add('on'); } });
  document.body.appendChild(g); grand = g; document.addEventListener('keydown', echapGrand, true);
  const v = g.querySelector('video'); if(v){ const r = v.play(); if(r && r.catch) r.catch(() => {}); }
  setTimeout(() => { const x = g.querySelector('.g-x'); if(x && grand === g) x.focus({preventScroll: true}); }, 30);
  return g;
}
/* V112 : une vidéo pas encore faite qui a son aperçu (im.apercu : l'animatique, posée par Projet.resoudre) se joue à la place de la vidéo, partout dans l'énigme :
   en grand (voirVideo), dans la fenêtre d'un indice (une place .ap-ici, remplie dès qu'elle est dans la page). */
const APX = new Map(); let apN = 0;
function apHtml(im, cls){ const k = 'ap' + (++apN); APX.set(k, im.apercu); if(APX.size > 200) APX.delete(APX.keys().next().value); return `<div class="${cls} ap-ici" data-ap="${k}"></div>`; }
function apPoser(r){ if(!window.Animatique || !r || !r.querySelectorAll) return; r.querySelectorAll('.ap-ici[data-ap]').forEach(d => { const A = APX.get(d.dataset.ap); d.removeAttribute('data-ap'); if(!A) return;
  const n = Animatique.lecteur(A, {couvrir: false, muted: false, loop: false}); n.className += ' ' + d.className.replace('ap-ici', '').trim(); n.style.cssText = 'aspect-ratio:16/9;width:min(94vw,760px);max-width:100%;height:auto;max-height:60vh;background:#000;border-radius:12px;position:relative;overflow:hidden'; d.replaceWith(n); try{ n.play(); }catch(e){} }); }
if(typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') new MutationObserver(L => { if(L.some(m => m.addedNodes.length)) apPoser(document); }).observe(document.documentElement, {childList: true, subtree: true});
function voirVideo(im, nom){   // une vidéo de la galerie (ou une photo), en grand
  if(!im || (!im.src && !im.apercu)) return null;   // V124.276 : une séquence BD n'a pas de fichier
  if(im.apercu && window.Animatique){ const g = voirGrand(apHtml(im, 'g-video'), nom); apPoser(g); return g; }   // V112 : l'aperçu de la vidéo à faire
  return voirGrand(im.type === 'video' ? `<video class="g-video" controls playsinline preload="auto"${im.affiche ? ` poster="${esc(im.affiche)}"` : ''} src="${esc(im.src)}"></video>` : `<img class="g-video" alt="" src="${esc(im.src)}">`, nom);
}
/* V120 : la feuille découpée. fcMesurer : la bande tient toute la largeur de sa case (la feuille est mise à l'échelle, décalée jusqu'à la bande du téléphone) ;
   voirCoupe : en plein écran, la bande sur toute la largeur de l'écran ; deux doigts (ou la molette, ou − ＋) l'agrandissent ou la rétrécissent, un doigt la déplace,
   pour que les lignes se suivent d'un téléphone à l'autre quand ils n'ont pas la même taille ; ce réglage est gardé sur le téléphone (localStorage fc-zoom). */
function fcMesurer(v){ const fc = v.closest('.fc'), f = v.querySelector('.fc-feuille'); if(!fc || !f) return; const n = +fc.dataset.n || 1, k = +fc.dataset.k || 0, W = v.clientWidth; if(!W) return;
  const s = W/(k ? LARG_FC : n*LARG_FC); f.style.transform = `scale(${s})` + (k > 1 ? ` translateX(${-(k - 1)*LARG_FC}px)` : ''); const h = Math.ceil(f.offsetHeight*s) + 'px'; if(v.style.height !== h) v.style.height = h; }
const FC_RO = typeof ResizeObserver === 'function' ? new ResizeObserver(L => L.forEach(z => { const v = z.target.closest('.fc-vue'); if(v) fcMesurer(v); })) : null;
function fcPoser(r){ if(!r || !r.querySelectorAll) return; r.querySelectorAll('.fc-vue:not([data-fco])').forEach(v => { v.dataset.fco = '1'; fcMesurer(v);
  const f = v.querySelector('.fc-feuille'); if(FC_RO){ FC_RO.observe(v); if(f) FC_RO.observe(f); } v.querySelectorAll('img').forEach(i => { if(!i.complete) i.addEventListener('load', () => fcMesurer(v)); }); }); }
if(typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') new MutationObserver(L => { if(L.some(m => m.addedNodes.length)) fcPoser(document); }).observe(document.documentElement, {childList: true, subtree: true});
function voirCoupe(fc){
  if(!fc) return null; const f0 = fc.querySelector('.fc-feuille'); if(!f0) return null;
  style(); fermerGrand();
  const n = +fc.dataset.n || 1, k = +fc.dataset.k || 0, base = k ? LARG_FC : n*LARG_FC, f = f0.cloneNode(true); f.style.transform = '';
  const g = document.createElement('div'); g.className = 'enq-fc';
  g.innerHTML = `<div class="fcg-clip" role="img" aria-label="La feuille${k ? ', morceau ' + k + ' sur ' + n : ''}"></div><p class="fcg-aide">Deux doigts pour agrandir ou rétrécir, un doigt pour déplacer.</p>`
    + `<div class="fcg-bas"><button type="button" class="fcg-b" data-z="-1" aria-label="Plus petit">−</button><button type="button" class="fcg-b" data-z="0" aria-label="Remettre">⟲</button><button type="button" class="fcg-b" data-z="1" aria-label="Plus grand">＋</button>${k ? `<span class="fcg-num">${k} / ${n}</span>` : ''}<button type="button" class="fcg-b g-x" aria-label="Fermer">✕</button></div>`;
  const clip = g.firstElementChild; clip.appendChild(f);
  document.body.appendChild(g); grand = g; document.addEventListener('keydown', echapGrand, true);
  let z = 1; try{ const v = +localStorage.getItem('fc-zoom'); if(v >= .3 && v <= 4) z = v; }catch(e){}
  let tx = 0, ty = 0;
  const S = () => innerWidth/base*z, haut = () => f.offsetHeight*S();
  const poser = () => { const s = S(); clip.style.width = base*s + 'px'; clip.style.height = haut() + 'px'; clip.style.transform = `translate(${tx}px,${ty}px)`;
    f.style.transform = `scale(${s})` + (k > 1 ? ` translateX(${-(k - 1)*LARG_FC}px)` : ''); };
  const centrer = () => { tx = (innerWidth - base*S())/2; ty = Math.max(0, (innerHeight - haut())/2); poser(); };
  const zoomer = (z1, cx, cy) => { z1 = Math.max(.3, Math.min(4, z1)); const r = z1/z; tx = cx - (cx - tx)*r; ty = cy - (cy - ty)*r; z = z1; poser(); try{ localStorage.setItem('fc-zoom', String(+z.toFixed(3))); }catch(e){} };
  centrer(); f.querySelectorAll('img').forEach(i => { if(!i.complete) i.addEventListener('load', centrer); });
  const P = new Map(); let d0 = 0, z0 = 1;
  const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }, milieu = () => { const [a, b] = [...P.values()]; return {x: (a.x + b.x)/2, y: (a.y + b.y)/2}; };
  g.addEventListener('pointerdown', e => { if(e.target.closest('button')) return; P.set(e.pointerId, {x: e.clientX, y: e.clientY}); try{ g.setPointerCapture(e.pointerId); }catch(er){} if(P.size === 2){ d0 = dist(); z0 = z; } });
  g.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if(!p) return; e.preventDefault();
    if(P.size >= 2){ const m0 = milieu(); p.x = e.clientX; p.y = e.clientY; const m = milieu(); tx += m.x - m0.x; ty += m.y - m0.y; if(d0 > 10) zoomer(z0*dist()/d0, m.x, m.y); else poser(); }
    else { tx += e.clientX - p.x; ty += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; poser(); } });
  const fin = e => { P.delete(e.pointerId); if(P.size === 2){ d0 = dist(); z0 = z; } };
  g.addEventListener('pointerup', fin); g.addEventListener('pointercancel', fin);
  g.addEventListener('wheel', e => { e.preventDefault(); zoomer(z*Math.exp(-e.deltaY*.0015), e.clientX, e.clientY); }, {passive: false});
  g.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; if(b.classList.contains('g-x')){ fermerGrand(); return; }
    const d = +b.dataset.z; if(!d){ z = 1; try{ localStorage.removeItem('fc-zoom'); }catch(er){} centrer(); } else zoomer(z*(d > 0 ? 1.15 : 1/1.15), innerWidth/2, innerHeight/2); });
  const surTaille = () => { if(!g.isConnected){ removeEventListener('resize', surTaille); return; } centrer(); }; addEventListener('resize', surTaille);
  if(typeof document.fonts !== 'undefined' && document.fonts.ready) document.fonts.ready.then(() => { if(g.isConnected) centrer(); });
  setTimeout(() => { const a = g.querySelector('.fcg-aide'); if(a) a.classList.add('parti'); }, 3500);
  return g;
}
/* V95 : envoyer une vidéo vue à un autre téléphone de la partie. autresTels : les autres téléphones, avec les prénoms liés à chacun (la page des joueurs) ;
   menuEnvoi : « Téléphone 2 : Emma », … sous la touche « Envoyer vers » ; videoRecue : sur le téléphone qui la reçoit, la fenêtre « Une vidéo vous est envoyée »,
   « Lire », la vidéo, « Relire » à la fin ; la croix la ferme : elle n'est gardée que par le premier joueur */
function autresTels(pa){
  const Rp = telIci(pa); if(!Rp) return [];
  const J = (Array.isArray(pa.joueurs) ? pa.joueurs : []).filter(j => j && String(j.prenom || '').trim()), moi = +pa.moi || 0;
  return [...new Set(J.map(j => +j.tel || 1))].sort((a, b) => a - b).filter(t => t !== moi).map(t => ({tel: t, noms: J.filter(j => (+j.tel || 1) === t).map(j => String(j.prenom).trim()).join(' et ')}));   // V104 D : l'écran commun n'est plus dans « Envoyer vers » : il a sa touche, « Lire sur l'écran commun »
}
const ECRAN_TEL = 99;   // le « téléphone » de l'écran commun (moteur/ecran.js)
function ecranLa(pa){ return !!(window.ECRAN_COMMUN && pa && pa.ensemble === 'chacun' && telIci(pa)); }
let menuE = null;
function fermerMenuE(){ if(menuE){ menuE.remove(); menuE = null; } document.removeEventListener('pointerdown', horsMenuE, true); }
function horsMenuE(e){ if(menuE && !menuE.contains(e.target) && !(e.target.closest && e.target.closest('.bv-env, .env-env'))) fermerMenuE(); }
function menuEnvoi(btn, pa, env, choisir){
  style(); const ouvert = menuE && menuE.__de === btn; fermerMenuE(); if(ouvert) return;
  const L = autresTels(pa); if(!L.length) return;
  const m = document.createElement('div'); m.className = 'env-menu'; m.setAttribute('role', 'menu'); m.__de = btn;
  m.innerHTML = L.map(t => `<button type="button" role="menuitem" data-tel="${t.tel}">${esc(t.ecran ? (env.ecran || ENVOI0.ecran) : env.telephone + ' ' + t.tel + (t.noms ? ' · ' + t.noms : ''))}</button>`).join('');   // V102
  m.onclick = e => { const b = e.target.closest('[data-tel]'); if(!b) return; fermerMenuE(); choisir(+b.dataset.tel); };
  document.body.appendChild(m);   // par-dessus tout, sous sa touche (au-dessus s'il n'y a pas la place), sans rien pousser
  const rb = btn.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight;
  m.style.left = Math.max(6, Math.min(W - m.offsetWidth - 6, rb.left)) + 'px';
  m.style.top = (rb.bottom + 6 + m.offsetHeight > H && rb.top - m.offsetHeight - 6 > 0 ? rb.top - m.offsetHeight - 6 : rb.bottom + 6) + 'px';
  menuE = m; setTimeout(() => document.addEventListener('pointerdown', horsMenuE, true), 0);
  const p0 = m.querySelector('button'); if(p0) p0.focus({preventScroll: true});
}
function motEnvoi(el, t){ if(!el || !String(t || '').trim()) return; const n = document.createElement('p'); n.className = 'env-mot'; n.setAttribute('role', 'status'); n.textContent = t; el.appendChild(n); setTimeout(() => n.remove(), 2600); }
function videoRecue(hote, o){   // o : {im (la vidéo), env (normEnvoi), O (images, polices), calme (l'atelier), cle, de (qui l'envoie)}
  style(); const env = o.env || normEnvoi(null), im = o.im, O = o.O || {}, M = normMsg(null, 'indice');
  hote.querySelectorAll('.enq-gagne.enq-envoi').forEach(x => x.remove());
  if(env.fenP && O.dessinerFen){   // V97 : la fenêtre faite comme une page
    const ov = document.createElement('div'); ov.className = 'enq-gagne enq-envoi enq-fenp'; let v = null, b = null;
    const fermer = () => { if(v) try{ v.pause(); }catch(e){} ov.remove(); };
    const lire = () => { if(!v || o.calme) return; v.controls = true; v.currentTime = 0; const r = v.play(); if(r && r.catch) r.catch(() => { if(b) b.hidden = false; }); };
    const box = fenPOuvrir(ov, env.fenP, O, {textes: {recue: String(env.recue || '').replace(/\{prenom\}/g, o.de || '')}, actions: {lire, fermer, continuer: fermer, valider: fermer}});
    const x = document.createElement('button'); x.type = 'button'; x.className = 'env-x'; x.setAttribute('aria-label', 'Fermer'); x.textContent = '✕'; x.onclick = fermer; box.appendChild(x);
    const md = box.querySelector('.r-media'); b = box.querySelector('.r-lire');
    if(md && im && im.src){ md.replaceChildren(); md.style.backgroundImage = ''; const z = document.createElement(im.type === 'video' ? 'video' : 'img'); z.src = im.src; z.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit';
      if(im.type === 'video'){ z.playsInline = true; z.preload = 'auto'; if(im.affiche) z.poster = im.affiche; v = z; } md.appendChild(z); }
    if(v && b){ const s = b.querySelector('.contenu') || b; v.addEventListener('ended', () => { s.textContent = env.relire; b.hidden = false; }); v.addEventListener('playing', () => { b.hidden = true; }); }
    hote.appendChild(ov);
    if(!o.calme){ son('ok'); vib([60, 40, 60]); }
    return ov;
  }
  const ov = document.createElement('div'); ov.className = 'enq-gagne enq-envoi';
  const t = String(env.recue || '').replace(/\{prenom\}/g, o.de || '');
  ov.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="${esc(t)}"><button type="button" class="env-x" aria-label="Fermer">✕</button>`
    + (t.trim() ? `<h2${zk('envoi.recue')}>${esc(t)}</h2>` : '')
    + (im && im.src ? (im.type === 'video' ? `<video playsinline preload="auto"${im.affiche ? ` poster="${esc(im.affiche)}"` : ''} src="${esc(im.src)}"></video>` : `<img class="fen-media" alt="" src="${esc(im.src)}">`) : '')
    + `<button type="button" class="btn env-lire"${zk('envoi.lire')}>${esc(env.lire)}</button></div>`;
  habiller(ov, M, O);
  const box = ov.querySelector('.box'), v = ov.querySelector('video'), b = ov.querySelector('.env-lire');
  const fermer = () => { if(v) try{ v.pause(); }catch(e){} ov.remove(); };
  poserFen(box, env.fen, O, o.cle || 'envoi', {edition: !!o.calme && !!O.edition, calme: !!o.calme, fermer});
  ov.querySelector('.env-x').onclick = fermer;
  if(v){ v.addEventListener('ended', () => { b.textContent = env.relire; b.dataset.zk = 'envoi.relire'; b.hidden = false; });
    v.addEventListener('playing', () => { b.hidden = true; }); }
  b.onclick = () => { if(!v || o.calme) return; v.controls = true; v.currentTime = 0; const r = v.play(); if(r && r.catch) r.catch(() => { b.hidden = false; }); };
  hote.appendChild(ov);
  if(!o.calme){ son('ok'); vib([60, 40, 60]); setTimeout(() => { if(b.isConnected) b.focus({preventScroll: true}); }, 30); }
  return ov;
}
function personnages(hote, data0, opts0){
  style();
  let X = normPersos(data0), O = opts0 || {};
  const S = {i: 0, parle: ''};
  const racine = document.createElement('div'); racine.className = 'enq'; racine.hidden = true; hote.appendChild(racine);
  const boites = () => O.libre && typeof O.libre === 'object' ? O.libre : {};
  const gens = () => (Array.isArray(O.gens) ? O.gens : []).filter(g => g && g.id);
  const im = id => srcDe(O, id);
  const vide = t => O.edition ? `<div class="enq-place">${esc(t)}</div>` : '';
  const touches = g => {
    const ec = (sonDe(im(g.enreg)) || (g.histoire && g.histoire.trim() && peutParler)) && X.ecouter.trim() ? `<button type="button" class="btn ghost t-bloc f-ecoute${S.parle === g.id ? ' on' : ''}" data-dit="${esc(g.id)}"${zk('ecouter')}>${MICRO}${esc(X.ecouter)}</button>` : '';
    const vo = g.video && im(g.video) && X.voir.trim() ? `<button type="button" class="btn ghost t-bloc f-voir" data-voir="${esc(g.id)}"${zk('voir')}>${esc(X.voir)}</button>` : '';
    return ec || vo ? `<div class="f-touches">${ec}${vo}</div>` : '';
  };
  function carte(g){   // vue générale : sa carte (sa photo de près, son nom, qui il est, en une phrase, ses touches), chaque partie à sa place dans la fiche type (V54)
    const ph = im(g.photo), L = carteDe(X, O.format), ed = !!O.edition, poi = ed ? '<i class="f-poignee" aria-hidden="true"></i>' : '';
    const pos = (k, plus) => L[k].cache ? '' : ` data-part="${k}" style="left:${L[k].x}%;top:${L[k].y}%;width:${L[k].l}%;height:${L[k].h}%${plus || ''}"`;
    const part = (k, tag, cls, h) => L[k].cache || !h ? '' : `<${tag} class="f-part ${cls}"${pos(k)}>${h}${poi}</${tag}>`;
    const to = touches(g), role = g.role && g.role.trim(), res = g.resume && g.resume.trim();
    return `<div class="card fiche f-type${g.video && im(g.video) ? ' a-video' : ''}" data-pid="${esc(g.id)}" style="--pc:${esc(g.couleur || '#7cc4b0')}">`
      + (L.photo.cache ? '' : `<div class="f-part f-photo"${pos('photo', ';' + cadrageCss(L.photo))}>${ph ? media(ph, 'f-img') : `<span class="f-init">${esc(initialeDe(g.nom))}</span>`}${ed ? '<i class="f-bouger" aria-hidden="true" title="Déplacer la photo">✥</i>' : ''}${poi}</div>`)
      + part('nom', 'div', 'f-nom-b', `<h3 class="f-nom">${esc(g.nom || '')}</h3>`)
      + part('role', 'p', 'f-role', role ? `<span${zk('role')}>${esc(g.role)}</span>` : '') + part('resume', 'p', 'f-resume', res ? `<span${zk('resume')}>${esc(g.resume)}</span>` : '')
      + part('touches', 'div', 'f-touches', to ? to.replace(/^<div class="f-touches">|<\/div>$/g, '') : '') + '</div>';
  }
  function partieUn(b, g){   // vue un à un : une partie de sa fiche
    if(!g) return vide(FNOMS[b]);
    if(b === 'u-photo'){ const x = im(g.photo); return x ? `<div class="u-cadre u-cadrage" data-part="uphoto" style="${cadrageCss(carteDe(X, O.format).uphoto)}">${media(x, 'u-img')}</div>` : vide('Sa photo de près'); }   // V54 : son cadrage
    if(b === 'u-pion'){ const x = im(g.pion); return x ? `<div class="u-cadre u-fig">${media(x, 'u-img')}</div>` : vide('Son pion'); }
    if(b === 'u-video'){ const x = im(g.video); return x ? (x.type === 'video' ? `<video class="u-vid" controls playsinline preload="metadata"${x.affiche ? ` poster="${esc(x.affiche)}"` : ''} src="${esc(x.src)}"></video>` : `<div class="u-cadre">${media(x, 'u-img')}</div>`) : vide('Sa vidéo'); }
    if(b === 'u-nom') return `<div class="card u-carte"><h2 class="u-nom f-nom">${esc(g.nom || '')}</h2>${g.role && g.role.trim() ? `<p class="f-role"${zk('role')}>${esc(g.role)}</p>` : ''}</div>`;
    if(b === 'u-resume') return g.resume && g.resume.trim() ? `<div class="card u-carte"><p class="f-resume"${zk('resume')}>${esc(g.resume)}</p></div>` : vide('En une phrase');
    if(b === 'u-histoire') return g.histoire && g.histoire.trim() ? `<div class="card u-carte"><p class="u-hist"${zk('histoire')}>${esc(g.histoire)}</p>${touches(Object.assign({}, g, {video: ''}))}</div>` : vide('Son histoire');
    const n = gens().length;
    return `<div class="u-nav"><button type="button" class="btn ghost t-bloc u-prec"${S.i <= 0 ? ' disabled' : ''}${zk('precedent')}>${esc(X.precedent)}</button><span class="u-num"${zk('num')}>${S.i + 1} / ${n}</span><button type="button" class="btn t-bloc u-suiv"${zk('suivant')}>${esc(X.suivant)}</button></div>`;
  }
  function tout(){
    const L = gens(); S.i = Math.max(0, Math.min(S.i, L.length - 1));
    Object.entries(boites()).forEach(([b, z]) => {
      if(!z) return; let h = '';
      if(X.vue === 'general'){ const g = /^f-/.test(b) && L.find(x => 'f-' + x.id === b); h = g ? carte(g) : vide('Un personnage'); }
      else if(FBLOCS.includes(b)) h = partieUn(b, L[S.i]);
      z.innerHTML = h ? `<div class="enq enq-libre${O.format === 'pc' ? ' pc' : ''}${O.edition ? ' edition' : ''}" data-pb="${esc(b)}">${h}</div>` : '';
    });
    if(X.vue === 'general') ajuster();
  }
  // V55 : le texte de chaque carte tient dans sa partie ; sinon il rapetisse (jusqu'aux deux tiers), le même pour toutes les cartes de la page
  const cartes = () => Object.values(boites()).map(z => z && z.querySelector('.f-type')).filter(Boolean);
  const deborde = c => [...c.querySelectorAll('.f-nom-b,.f-role,.f-resume,.f-touches')].some(p => p.clientHeight > 0 && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1));
  function ajuster(){
    const C = cartes(); if(!C.length) return;
    let k = 1; C.forEach(c => c.style.setProperty('--fk', k));
    while(k > .66 && C.some(deborde)){ k = Math.round((k - .04)*100)/100; C.forEach(c => c.style.setProperty('--fk', k)); }
    if(ro){ obs = obs.filter(c => { if(c.isConnected) return true; ro.unobserve(c); return false; }); C.forEach(c => { if(!obs.includes(c)){ obs.push(c); ro.observe(c); } }); }
  }
  let tAj = 0, obs = [];
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { cancelAnimationFrame(tAj); tAj = requestAnimationFrame(ajuster); }) : null;   // la carte change de taille : on refait
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if(racine.isConnected) ajuster(); });
  const qui = id => gens().find(g => g.id === id);
  const clic = e => {
    const c = s => e.target.closest(s); let b;
    if((b = c('[data-dit]'))){ const g = qui(b.dataset.dit); if(!g) return; e.stopPropagation();
      if(S.parle === g.id){ taire(); return; }
      if(ecouterEnreg(im(g.enreg), g.histoire, g.timbre || 'femme', () => { if(S.parle === g.id){ S.parle = ''; tout(); } })){ S.parle = g.id; tout(); } return; }   // V61 : son histoire enregistrée, s'il y en a une
    if((b = c('[data-voir]'))){ const g = qui(b.dataset.voir); if(g) voirVideo(im(g.video), g.nom); return; }
    if(c('.u-prec')){ if(S.i > 0){ taire(); S.i--; tout(); } return; }
    if(c('.u-suiv')){ taire(); if(S.i < gens().length - 1){ S.i++; tout(); } else if(O.edition) toast(hote, 'Dans le jeu, on passe à la page suivante.'); else if(O.quandFini) O.quandFini(null); return; }
    if(O.edition || !(b = c('.fiche'))) return;   // dans l'atelier : toucher une carte la choisit (pour la placer)
    const g = qui(b.dataset.pid); if(!g) return;
    if(g.video && im(g.video)) voirVideo(im(g.video), g.nom);   // Luc : « quand on clique sur ce personnage, on a sa vidéo qui apparaît. Juste pour lui »
    else {   // sans vidéo : sa fiche en grand (sa photo, son nom, son histoire, sa voix)
      const ph = im(g.photo);
      voirGrand(`<div class="g-fiche" data-pid="${esc(g.id)}">${ph ? media(ph, 'g-photo') : ''}<div class="g-txt"><h2>${esc(g.nom || '')}</h2>${g.role ? `<p class="g-role"${zk('role')}>${esc(g.role)}</p>` : ''}${g.histoire ? `<p class="g-hist"${zk('histoire')}>${esc(g.histoire)}</p>` : g.resume ? `<p class="g-hist"${zk('resume')}>${esc(g.resume)}</p>` : ''}`   // V62 : la mise en page de chaque écriture de sa carte
        + (sonDe(im(g.enreg)) || (g.histoire && peutParler) ? `<button type="button" class="g-micro"${zk('ecouter')} data-dit="${esc(g.histoire || '')}" data-voix="${esc(g.timbre || 'femme')}" data-son="${esc(sonDe(im(g.enreg)))}">${MICRO}${esc(X.ecouter || 'Écouter')}</button>` : '') + '</div></div>', g.nom);
    }
  };
  hote.addEventListener('click', clic);
  tout();
  return {maj(d, o){ X = normPersos(d); if(o) O = o; tout(); },
    choisir(id){ const k = gens().findIndex(g => 'perso:' + g.id === id); if(k >= 0 && k !== S.i){ taire(); S.i = k; tout(); } },   // l'atelier : le personnage ouvert dans son dossier
    solution(){},
    detruire(){ hote.removeEventListener('click', clic); if(ro) ro.disconnect(); cancelAnimationFrame(tAj); taire(); fermerGrand(); Object.values(boites()).forEach(z => { if(z) z.innerHTML = ''; }); racine.remove(); hote.querySelectorAll('.enq-toast').forEach(x => x.remove()); }};
}

const CADRE0 = {joueurs: 'sans', ensemble: 'sans', qr: 'sans', 'u-nom': 'sans', 'u-resume': 'sans', 'u-histoire': 'flou'};   // V40 : le cadre d'un bloc quand Luc ne l'a pas choisi : plein, sauf les prénoms (Luc : « l'usage des carrés est très grossier »)
const cadre0 = b => CADRE0[b] || (/^f-/.test(String(b || '')) ? 'flou' : 'plein');   // V41 : les cartes des personnages : floues (on devine le fond derrière)
/* ---------- V66 (Luc, 08/12 : « la photo tourne sur un axe vertical, par exemple toutes les 4 secondes, à une vitesse de 1 rotation par 1 seconde, et reste en place pendant
   10 secondes […] devenir floue ou tout banalement disparaître pendant 3 secondes ou se mettre à l'envers […] tourner sur elle-même sans s'arrêter pendant 30 secondes et rester
   sur place pendant 4 secondes […] C'est pour rendre difficile le fait de deviner l'énigme […] noircir petit à petit entièrement, et la faire juste un petit filigrane léger […]
   la touche se déplacera vers la gauche et disparaîtra vers la gauche, et puis hop, elle se remettra au centre et puis elle redisparaîtra vers la droite ») : l'effet visuel
   d'un élément (image, titre, texte, touche, bloc d'énigme) ou d'un fond : x.effet = {type, en, pendant, tour, pause, apres, force, sens, boucle}. Une animation du navigateur,
   une fois, ou en boucle (V67, boucle) : l'effet (« pendant »), puis tel quel (« pause »), et de nouveau ; elle part « apres » secondes après que l'élément est arrivé. Elle joue sur des propriétés
   à part (filter, rotate, scale, translate, clip-path) : l'apparition et la disparition (transform, opacity) ne sont pas gênées. ---------- */
const FX_P = {en: 'En', pendant: 'Pendant', tour: 'Un tour en', pause: 'Puis comme avant pendant', apres: 'Commence après', force: 'Force', sens: 'Comment'};
const FORCE_F = [['legere', 'Légère'], ['moyenne', 'Moyenne'], ['forte', 'Forte']], FORCE_M = [['leger', 'Léger'], ['moyen', 'Moyen'], ['fort', 'Fort']];
const EFFETS = {   // p : [clé, son nom ici, sa valeur de départ] ; o : les choix d'une clé (force, sens)
  disparait: {nom: 'Disparaît', g: 'c', p: [['en', 'Disparaît en', .5], ['pendant', 'Disparue pendant', 3], ['pause', 'Puis là pendant', 4]]},
  flou: {nom: 'Devient floue', g: 'c', p: [['force', 'Le flou', 'moyenne'], ['en', 'Devient floue en', 1], ['pendant', 'Floue pendant', 3], ['pause', 'Puis nette pendant', 4]], o: {force: FORCE_F}},
  filigrane: {nom: 'S’assombrit jusqu’au filigrane', g: 'c', p: [['en', 'S’assombrit en', 4], ['pendant', 'En filigrane pendant', 3], ['pause', 'Puis là pendant', 5]]},
  envers: {nom: 'Se met à l’envers', g: 'c', p: [['sens', 'Comment', 'bas'], ['en', 'Se retourne en', .6], ['pendant', 'À l’envers pendant', 3], ['pause', 'Puis à l’endroit pendant', 4]],
           o: {sens: [['bas', 'La tête en bas'], ['miroir', 'En miroir']]}},
  couleurs: {nom: 'Change de couleurs', g: 'c', p: [['sens', 'Comment', 'gris'], ['en', 'Change en', 1], ['pendant', 'Pendant', 3], ['pause', 'Puis normale pendant', 4]],
           o: {sens: [['gris', 'En noir et blanc'], ['negatif', 'En négatif'], ['sepia', 'Comme une vieille photo']]}},
  lumiere: {nom: 'Un rond de lumière', g: 'c', p: [['force', 'Le rond', 'moyen'], ['tour', 'Un tour en', 6], ['pendant', 'Pendant', 12], ['pause', 'Puis tout visible pendant', 0]],
           o: {force: [['petit', 'Petit'], ['moyen', 'Moyen'], ['grand', 'Grand']]}},
  clignote: {nom: 'Clignote', g: 'c', p: [['tour', 'Un clignement en', .4], ['pendant', 'Pendant', 2], ['pause', 'Puis là pendant', 4]]},
  porte: {nom: 'Tourne sur un axe vertical', g: 'b', p: [['tour', 'Un tour en', 1], ['pendant', 'Tourne pendant', 4], ['pause', 'Puis immobile pendant', 10]]},
  toupie: {nom: 'Tourne sur elle-même', g: 'b', p: [['sens', 'Sens', 'horaire'], ['tour', 'Un tour en', 2], ['pendant', 'Tourne pendant', 30], ['pause', 'Puis immobile pendant', 4]],
           o: {sens: [['horaire', 'Comme les aiguilles d’une montre'], ['inverse', 'Dans l’autre sens']]}},
  glisse: {nom: 'Glisse d’un bord à l’autre', g: 'b', p: [['sens', 'Vers où', 'alterne'], ['tour', 'Une traversée en', 2], ['pause', 'Puis immobile pendant', 2]],
           o: {sens: [['gauche', 'Vers la gauche'], ['droite', 'Vers la droite'], ['alterne', 'À gauche, puis à droite'], ['defile', 'Défile : sort à droite, revient par la gauche']]}},
  vaevient: {nom: 'Va et vient d’un bord à l’autre', g: 'b', p: [['sens', 'Jusqu’où', 'bord'], ['tour', 'Un aller-retour en', 4], ['pendant', 'Va et vient pendant', 8], ['pause', 'Puis immobile pendant', 0]],   // V67
           o: {sens: [['bord', 'Jusqu’aux bords'], ['dehors', 'Un peu au-delà des bords'], ['moitie', 'À mi-chemin'], ['peu', 'Un peu']]}},
  tremble: {nom: 'Tremble', g: 'b', p: [['force', 'Force', 'moyen'], ['pendant', 'Tremble pendant', 1.5], ['pause', 'Puis immobile pendant', 4]], o: {force: FORCE_M}},
  bat: {nom: 'Bat comme un cœur', g: 'b', p: [['force', 'Force', 'moyen'], ['tour', 'Un battement en', .9], ['pendant', 'Bat pendant', 3], ['pause', 'Puis immobile pendant', 4]], o: {force: FORCE_M}},
  flotte: {nom: 'Flotte', g: 'b', p: [['force', 'Force', 'moyen'], ['tour', 'Un balancement en', 3], ['pendant', 'Flotte pendant', 6], ['pause', 'Puis immobile pendant', 0]], o: {force: FORCE_M}}
};
const FX_GROUPES = [['c', 'Pour cacher, un moment'], ['b', 'Pour bouger']];
const FX_APRES = 1;   // au départ : 1 s après son arrivée
function normEffet(x){   // rend null (aucun effet) ou l'effet complet, chaque réglage à sa valeur (sinon celle de départ)
  if(!x || typeof x !== 'object' || !EFFETS[x.type]) return null;
  const D = EFFETS[x.type], r = {type: x.type}, n = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v*10)/10));
  D.p.forEach(([k, , d]) => {
    if(k === 'force' || k === 'sens'){ const o = D.o[k]; r[k] = o.some(c => c[0] === x[k]) ? x[k] : d; return; }
    const v = x[k] !== undefined && x[k] !== null && x[k] !== '' && isFinite(x[k]) ? +x[k] : d;
    r[k] = k === 'tour' ? n(v, .1, 120) : n(v, 0, 600);
  });
  r.apres = x.apres !== undefined && x.apres !== null && isFinite(x.apres) ? n(x.apres, 0, 600) : FX_APRES;
  if(r.en !== undefined) r.retour = x.retour !== undefined && x.retour !== null && x.retour !== '' && isFinite(x.retour) ? n(x.retour, 0, 600) : r.en;   // V124.214 (Luc : « réapparaît en X secondes ») : le retour a sa durée (sinon celle de l'aller)
  r.boucle = !!x.boucle;   // V67 (Luc, 09/12 : « la touche "tourne en boucle" pour permettre un effet qui se répète ») : sinon, une fois
  return r;
}
const FX_BOUGE = new Set(['porte', 'toupie', 'glisse', 'vaevient', 'tremble', 'bat', 'flotte']);
function placeFx(n){   // V67 : la place d'un élément de chaque côté, jusqu'au bord de l'écran, en % de sa largeur (sans ce qui bouge : offsetLeft ignore les animations)
  const p = n && n.offsetParent, w = n && n.offsetWidth; if(!p || !w) return null;
  return {d: Math.max(0, p.clientWidth - n.offsetLeft - w)/w*100, g: Math.max(0, n.offsetLeft)/w*100};
}
function kfEffet(fx, k, une, n){   // les images clés d'un tour de l'effet : {kf, T (s)} ; une : une seule fois (l'atelier le montre), sans le long repos ; n : le nœud (sa place)
  const pause = une ? .3 : fx.pause, F = 'filter', N = 'none';
  const etat = (prop, off, on) => {   // il change (en), reste (pendant), revient (en), puis repos
    const en = fx.en, re = fx.retour === undefined ? en : fx.retour, T = Math.max(.1, en + re + fx.pendant + pause), a = en/T, b = (en + fx.pendant)/T, c = Math.min(1, (en + re + fx.pendant)/T);
    return {T, kf: [{[prop]: off, offset: 0, easing: 'ease-in-out'}, {[prop]: on, offset: a}, {[prop]: on, offset: b, easing: 'ease-in-out'}, {[prop]: off, offset: c}, {[prop]: off, offset: 1}]};
  };
  const boucles = () => Math.max(1, Math.round(fx.pendant/fx.tour));   // un nombre entier de tours : il finit comme il a commencé
  if(fx.pendant !== undefined && fx.pendant < .1 && !['disparait', 'flou', 'filigrane', 'couleurs', 'envers'].includes(fx.type)) return null;   // il ne bouge jamais
  switch(fx.type){
    case 'disparait': return etat(F, N, 'opacity(0)');
    case 'flou': return etat(F, N, 'blur(' + Math.round({legere: 3, moyenne: 7, forte: 14}[fx.force]*k*10)/10 + 'px)');
    case 'filigrane': return etat(F, N, 'brightness(.35) contrast(.6) opacity(.13)');
    case 'couleurs': return etat(F, N, {gris: 'grayscale(1)', negatif: 'invert(1)', sepia: 'sepia(1) contrast(.9)'}[fx.sens]);
    case 'envers': return fx.sens === 'miroir' ? etat('scale', '1 1', '-1 1') : etat('rotate', '0deg', '180deg');
    case 'porte': case 'toupie': {
      const n = boucles(), T = Math.max(.1, fx.pendant + pause), a = fx.pendant/T, ax = fx.type === 'porte' ? 'y ' : '', fin = (fx.sens === 'inverse' ? -360 : 360)*n;
      return {T, kf: [{rotate: ax + '0deg', offset: 0, easing: 'ease-in-out'}, {rotate: ax + fin + 'deg', offset: a}, {rotate: ax + fin + 'deg', offset: 1}]};
    }
    case 'clignote': {
      const n = boucles(), T = Math.max(.1, fx.pendant + pause), b = fx.pendant/n/T, kf = [];
      for(let i = 0; i < n; i++){ const o = i*b; kf.push({[F]: N, offset: o}, {[F]: 'opacity(0)', offset: o + .15*b}, {[F]: 'opacity(0)', offset: o + .5*b}, {[F]: N, offset: o + .65*b}); }
      kf.push({[F]: N, offset: 1}); return {T, kf};
    }
    case 'tremble': {
      const a = {leger: 2, moyen: 5, fort: 10}[fx.force]*k, T = Math.max(.1, fx.pendant + pause), n = Math.max(2, Math.round(fx.pendant*14)), kf = [{translate: '0px 0px', offset: 0}];
      const X = [.9, -.7, .5, -1, .8, -.4, 1, -.8, .3, -.6], Y = [-.5, .8, -1, .4, -.3, .9, -.6, .2, -.9, .7];
      for(let i = 1; i < n; i++) kf.push({translate: Math.round(X[i % 10]*a*10)/10 + 'px ' + Math.round(Y[i % 10]*a*10)/10 + 'px', offset: i/n*fx.pendant/T});
      kf.push({translate: '0px 0px', offset: fx.pendant/T}, {translate: '0px 0px', offset: 1}); return {T, kf};
    }
    case 'bat': {
      const s = {leger: 1.05, moyen: 1.12, fort: 1.22}[fx.force], n = boucles(), T = Math.max(.1, fx.pendant + pause), b = fx.pendant/n/T, kf = [], v = x => x + ' ' + x;
      for(let i = 0; i < n; i++){ const o = i*b; kf.push({scale: v(1), offset: o, easing: 'ease-out'}, {scale: v(s), offset: o + .14*b, easing: 'ease-in'}, {scale: v(1), offset: o + .3*b, easing: 'ease-out'},
        {scale: v(Math.round((1 + (s - 1)*.7)*1000)/1000), offset: o + .42*b, easing: 'ease-in'}, {scale: v(1), offset: o + .6*b}); }   // deux coups : « poum-poum »
      kf.push({scale: v(1), offset: 1}); return {T, kf};
    }
    case 'flotte': {
      const a = {leger: 4, moyen: 10, fort: 20}[fx.force]*k, n = boucles(), T = Math.max(.1, fx.pendant + pause), b = fx.pendant/n/T, kf = [], y = d => '0px ' + Math.round(d*10)/10 + 'px';
      for(let i = 0; i < n; i++){ const o = i*b; kf.push({translate: y(0), offset: o, easing: 'ease-out'}, {translate: y(-a), offset: o + .25*b, easing: 'ease-in-out'}, {translate: y(a), offset: o + .75*b, easing: 'ease-in'}); }
      kf.push({translate: y(0), offset: fx.pendant/T}, {translate: y(0), offset: 1}); return {T, kf};
    }
    case 'glisse': {   // il part d'un côté en s'effaçant ; « hop », il revient à sa place (« défile » : il revient par l'autre côté)
      const tr = fx.tour, hop = Math.min(.35, tr/3), X = v => v + 'vw 0px', o = (t, T) => Math.min(1, t/T);
      if(fx.sens === 'defile'){ const T = Math.max(.1, tr + pause), m = tr/2/T;
        return {T, kf: [{translate: X(0), [F]: N, offset: 0, easing: 'ease-in'}, {translate: X(75), [F]: 'opacity(0)', offset: m}, {translate: X(-75), [F]: 'opacity(0)', offset: m, easing: 'ease-out'},
          {translate: X(0), [F]: N, offset: o(tr, T)}, {translate: X(0), [F]: N, offset: 1}]}; }
      const un = (d, t0, T) => [{translate: X(0), [F]: N, offset: o(t0, T), easing: 'ease-in'}, {translate: X(d*75), [F]: 'opacity(0)', offset: o(t0 + tr, T)},
        {translate: X(0), [F]: 'opacity(0)', offset: o(t0 + tr, T)}, {translate: X(0), [F]: N, offset: o(t0 + tr + hop, T)}];
      if(fx.sens === 'alterne'){ const T = Math.max(.1, 2*(tr + hop + pause)); return {T, kf: un(-1, 0, T).concat(un(1, tr + hop + pause, T), [{translate: X(0), [F]: N, offset: 1}])}; }
      const T = Math.max(.1, tr + hop + pause); return {T, kf: un(fx.sens === 'droite' ? 1 : -1, 0, T).concat([{translate: X(0), [F]: N, offset: 1}])};
    }
    case 'vaevient': {   /* V67 (Luc, 09/12 : « la photo qui commence du centre, elle va vers la droite, puis de la droite, elle circule et elle va jusqu'à la gauche, puis de la gauche, elle
         circule, elle va vers la droite, et peut tourner en boucle (sans défaut) ») : de sa place, jusqu'au bord droit, puis au bord gauche, puis de retour à sa place, en douceur (un sinus :
         elle ralentit aux bords) ; chaque côté prend un temps à sa mesure : elle passe à sa place à la même vitesse dans les deux sens, et un tour finit comme il commence (pas d'à-coup) */
      const pl = placeFx(n) || {d: 0, g: 0}, f = {bord: 1, dehors: 1, moitie: .5, peu: .25}[fx.sens] || 1, plus = fx.sens === 'dehors' ? 30 : 0;   // au-delà : 30 % de sa largeur hors de l'écran
      let R = pl.d*f, L = pl.g*f; if(R + L < 4){ R = L = 25*f; } R += plus; L += plus;   // plus large que l'écran (un fond) : un quart de sa largeur
      const nb = boucles(), T = Math.max(.1, fx.pendant + pause), c = fx.pendant/nb/T, tR = c*R/(R + L), tL = c - tR, kf = [], X = v => (Math.round(v*10)/10) + '% 0px';
      const SO = 'cubic-bezier(.61,1,.88,1)', SI = 'cubic-bezier(.12,0,.39,0)';   // le sinus : il ralentit vers le bord, puis repart
      for(let i = 0; i < nb; i++){ const o = i*c; kf.push({translate: X(0), offset: o, easing: SO}, {translate: X(R), offset: o + tR/2, easing: SI}, {translate: X(0), offset: o + tR, easing: SO}, {translate: X(-L), offset: o + tR + tL/2, easing: SI}); }
      kf.push({translate: X(0), offset: Math.min(1, fx.pendant/T)}); if(fx.pendant/T < 1) kf.push({translate: X(0), offset: 1}); return {T, kf};
    }
    case 'lumiere': {   // seul un rond se voit ; il se promène sur l'élément (une boucle qui revient à son départ) ; ensuite, tout se voit
      const R = {petit: 14, moyen: 22, grand: 32}[fx.force], n = boucles(), P = une ? .3 : pause, ouvre = P > 0, ent = ouvre ? Math.min(.8, fx.pendant/4) : 0;
      const tr = ouvre ? fx.tour : fx.pendant/n;   // sans repos : la boucle se referme
      const T = Math.max(.1, fx.pendant + P), c = (t, r) => { const a = 2*Math.PI*t/tr; return 'circle(' + r + '% at ' + (50 + 30*Math.sin(a)).toFixed(1) + '% ' + (50 + 26*Math.sin(2*a)).toFixed(1) + '%)'; };
      const kf = [], pas = Math.max(8, Math.round(16*fx.pendant/fx.tour)), plein = 'circle(150% at 50% 50%)';
      if(ouvre) kf.push({clipPath: plein, offset: 0});
      for(let i = 0; i <= pas; i++){ const t = ent + (fx.pendant - 2*ent)*i/pas; kf.push({clipPath: c(t - ent, R), offset: t/T}); }
      if(ouvre) kf.push({clipPath: plein, offset: fx.pendant/T}, {clipPath: plein, offset: 1}); else kf[kf.length - 1].offset = 1;
      return {T, kf};
    }
  }
  return null;
}
function animerEffet(n, x, debut, k, une){   // pose l'effet x.effet (ou x lui-même) sur le nœud n ; debut : en ms ; rend l'animation (ou null)
  const fx = normEffet(x && x.type ? x : x && x.effet); if(!fx || !n || !n.animate) return null;
  if(MOINS && FX_BOUGE.has(fx.type)) return null;   // l'appareil demande moins d'animations : rien ne bouge (ce qui cache, si)
  const r = kfEffet(fx, k || 1, !fx.boucle, n); if(!r) return null;   // V67 : une fois (sans le long repos), ou en boucle ; l'atelier (une) montre la boucle trois fois
  try{ return n.animate(r.kf, {duration: Math.round(r.T*1000), delay: Math.max(0, debut || 0), iterations: fx.boucle ? (une ? 3 : Infinity) : 1, easing: 'linear'}); }catch(e){ return null; }
}
const dureeEffet = (x, une) => { const fx = normEffet(x); if(!fx) return 0; const r = kfEffet(fx, 1, !fx.boucle); return r ? r.T*1000*(fx.boucle && une ? 3 : 1) : 0; };

/* V107 : un téléphone rechargé (ou arrivé en cours de partie) : le dernier état partagé de la page (pendu, pavé, cartes, ordre), puis les réponses trouvées, sans fenêtre */
function rejouer(inst, page, reps, sts){ if(!inst || typeof inst.geste !== 'function') return;
  const E = sts && typeof sts === 'object' && sts[page] && typeof sts[page] === 'object' ? sts[page] : {};
  Object.keys(E).forEach(k => { const g = E[k]; if(g && typeof g === 'object') try{ inst.geste({t: 'geste', page, g, moi: +g.moi || 0, rejoue: true}); }catch(e){} });
  const L = reps && Array.isArray(reps[page]) ? reps[page] : []; L.forEach(g => { try{ inst.geste({t: 'geste', page, g, moi: +g.moi || 0, rejoue: true}); }catch(e){} }); }
window.Enigmes = {solTouches, SOL_T, indSolTouche, normInd, VOTE0, ouvrirMalle, MALLE_SVG, normCode, normCleV, cleVideo, cleSVG, texteCode, glypheC, lettreC, CLAVIER_C, POS_CLE, TAILLE_CLE, normCoupe, LARG_FC, PARTAGE, PARTAGES, SABLIER0, AGE_CHRONO, rejouer, SYMBOLES_M, SYM_M, COUL_M, DESSINS_M, MAXI_M, MAXI_PA, MAXI_Z, MAXI_SERIE, DESSINS_P, AVANCE_S, COINS_BD, RESTE0, normAppel, ENSEMBLE, MULTI0, MAXI_CODE, juste, DELAI_VOTE, oublierPieges, ANNONCE_P0, normCadre, COINS_C, ASTUCES0, TYPES_ENQ, TYPES_SOUS, sousNeuve, zoneNeuve, fenPEnvoi, allureT, normToucheE, T_ENV0, version: 116, apPoser, fenPNeuve, normW, normFenP, FENP_CLES, REGLES0, normReglesR, normListe, normRepart, normRep, repA, telIci, REGLES_D, TEXTE_R, N_R, TEMPS_R, ROLES_D, regle0, texteR, normRegles, sureR, PIEGES, PIEGES_P, ANNONCE_P, sorteP, nomP, normPieges, SORTES_C, SERIE0, ATTENTE, nouvelleSerie, MODES_O, QO, aideO, AIDES_O, numeroter, NEUFS, normBS, normBV, MAXI_V, VARS, normPlus, versions, EFFETS, FX_GROUPES, FX_P, normEffet, animerEffet, dureeEffet, VOTE0, normVote, pieceDe, OBJETS, MODELES, MODELE_NOMS, CLAVIERS, SORTES_O, MAXI_C, MAXI_O, SORTES_G, MINI_G, MAXI_G, GRILLE_RONDE, GRILLE_DALLES, normGrille, rondeG, vueG, voisinsG, sautsG, resoudreGrille, POUR, POUR_NOMS, POUR0, repartir, voisin, CADRE0, cadre0, NOMS, BLOCS, PNOMS, PBLOCS, COULEURS, PIECES, MAXI_P, MAXI_H, modele, typeDe, normaliser, manque, images, normParam, PARAM0, rendre, parametrage,
  VOIX, peutParler, dire, taire, pourDire, MICRO, jouerSon, ecouter: ecouterEnreg, sonDe, personnages, normPersos, PERSOS0, normMessages, MSG0, FNOMS, FBLOCS, voirVideo, voirGrand, fermerGrand, FEN_TYPES, FEN_EL0, FEN_MSG, placeFen, normFenEl, normFenetre, fenDe, fenVide, normIndiceF, ENVOI0, normEnvoi, imagesFen, poserFen, autresTels, menuEnvoi, motEnvoi, videoRecue, ecranLa, ECRAN_TEL, style, PARTS_F, PNOMS_F, CARTE0, normCarte, carteDe};
})();
