/* L'atelier des jeux interactifs (V62 ; demandé par Luc le 05/12/2026).
   C'est l'outil, pas un jeu. Deux étages bien séparés :
   - les galeries (le stock de l'atelier, pour tous les jeux) : photos et dessins, personnages, voix, énigmes ;
   - les jeux : chacun a ses pages (l'accueil, puis les tableaux 1, 2, 3…) ; chaque page a ses éléments (images, textes, touches),
     avec une mise en page pour le téléphone et une pour l'ordinateur (place, taille, ordre, montré ou non) ; chaque touche a une fonction.
   Le menu ☰ : les jeux (＋ Nouveau jeu), puis les galeries. À droite (V13, plus d'onglets) : ce qu'on a touché à gauche, le jeu ou une page.
   La page (V13, Luc : « épurer au maximum ») : sous son nom, de petites touches légères (Fond, Images, Titres, Textes, Touches)
   qui grossissent sous la souris ; puis des onglets de dossier « Image 1, Image 2… » : le dossier choisi s'ouvre dessous,
   ses réglages dedans, les autres dépassent derrière. Clic droit sur un onglet : renommer, mettre de côté (gardé sur la page,
   mais ni dans l'aperçu ni pour les joueurs), mettre dans la galerie, supprimer. Le nom et la place de la page : à gauche.
   Un titre, un texte (V14, Luc : « la police, la taille, la couleur d'écriture et son mode d'apparition ») : rien d'autre dans son dossier ; V25 : et le texte lui-même.
   Le fond (V16) : une couleur unie, ou une image de la galerie, animée ou fixe (V24 : plus de case « Chercher », Luc : inutile).
   V17 : plusieurs fonds par page (Luc : « fond 1, fond 2, fond 3 ») : p.fonds = [{id, nom, couleur, image}], Fond 1 tout en dessous ;
   le même sur le téléphone et l'ordinateur (Luc : « ce sera les deux » ; la V16 en avait un par version).
   Les images n'ont plus « En fond, sur tout l'écran » (Luc, 06/12 : le fond a son onglet) : une ancienne image en fond devient le fond de sa version.
   V25 (Luc, 06/12) : le dossier d'une image : « Choisir » (la galerie : Toutes, Animées, Fixes) à la place de « Montré » (déjà plus bas) ; son nom
   s'écrit en haut, sans case ; un dessin : animée ou fixe (e.fixe), et ses réglages à lui (e.reglages : seulement ce qu'on change ici).
   V28 (Luc, 06/12 : « quand l'image n'a pas été choisie, que la ligne soit vide ») : « ＋ » pose une image vide (e.image = '') : ni nom ni vignette
   en haut, une place vide dans l'aperçu, jusqu'à ce qu'il la choisisse dans la galerie.
   V29 (Luc, 06/12 : « la page devient trouble et elle se retransforme en une autre page […] ces transitions, il faut les définir ») : la petite touche
   « Chronologie de la page », puis « Transition entre les pages » : comment on quitte cette page (p.transition : {type, duree}).
   V30 (Luc, 06/12) : la Galerie photos rangée par chapitres numérotés (1 Les manoirs, 1.1 Manoir enfantin, 1.2 Manoir réaliste…), titres à changer,
   fixe ou animée marqué ; l'arbre à gauche, l'image choisie en petit à droite ; et les vidéos (type 'video' : elles tournent en boucle, sans le son).
   V31 (Luc, 06/12 : « je veux aussi trier par jeu […] faire glisser toutes ces photos-là dans le jeu […] alimenter les photos directement dans la galerie du jeu ») :
   chaque jeu a sa sélection d'images (j.images) ; en haut de la Galerie photos : « Toute la galerie » ou un jeu ; les nouvelles photos de ses Téléchargements.
   L'atelier n'écrit rien (appareil, site) tant qu'il n'a pas lu le travail gardé (V16 : le 06/12, une vieille copie du programme
   avait laissé l'atelier vide, puis « Nouveau jeu » avait écrit par-dessus le travail de Luc). À chaque nouvelle version : une copie de sécurité.
   Pas de textes d'explication (Luc, 05/12) : menu ☰ → « Mode d'emploi » (V13), une bulle explique chaque chose sous la souris.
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
  personnages: [], enigmes: [], graines: [], tableaux: [], voix: {retenues: []}, idees: '', ideesJeux: [], corbeille: [], chapitres: [], utilisateurs: []
};
const IDEES_DEPART = [   // V22, Luc (06/12/2026) : ses idées de jeux
  {id: 'i-infiltration', nom: 'Les experts : l\'origine d\'une infiltration', texte: 'Un jeu pour les experts : déterminer l\'origine d\'une infiltration.'},
  {id: 'i-metiers', nom: 'Des jeux selon les métiers', texte: 'Des jeux en fonction des différents métiers.'}
];
const ENIGMES_DEPART = [   // V20, Luc (06/12/2026) : les énigmes de départ de la galerie, avec leur principe quand il l'a donné
  {id: 'q-planning', nom: 'Rechercher le responsable grâce au planning', principe: ''},
  {id: 'q-cle', nom: 'Reconstituer une clé pour ouvrir une porte', principe: ''},
  {id: 'q-mots', nom: 'Rechercher une liste de mots', principe: 'Une personne mime ; une deuxième personne dit ce que la première mime ; la troisième personne doit deviner.'},
  {id: 'q-intrus', nom: 'Rechercher l\'intrus', principe: 'Dans le genre du jeu « Qui est-ce ? ».'},
  {id: 'q-pris', nom: 'Ne pas se faire prendre', principe: 'Une plateforme de jeu : les joueurs déplacent leur personnage sans se faire prendre, soit par le méchant, soit par un patron qui surveille.'},
  {id: 'q-puzzle', nom: 'Puzzle', principe: ''},
  {id: 'q-pendu', nom: 'Le pendu', principe: ''},
  {id: 'q-coffre', nom: 'Composer un code dans un coffre-fort caché dans un mur', principe: ''},
  {id: 'q-indice', nom: 'Retrouver un indice', principe: 'Un maître de cérémonie cache un indice dans sa propre maison et le prend en photo. Une IA crée des mots autour de cette photo pour faire comprendre l\'indice, mais sans dire les mots principaux.'},
  {id: 'q-sol', nom: 'Les zones au sol', principe: 'Au sol, des zones où il ne faut pas marcher et des zones où il faut marcher. Le téléphone ou la tablette du joueur principal (celui qui fait le jeu) lui permet de regarder ses pieds ; le téléphone d\'un autre joueur regarde s\'il respecte le jeu ; et le jeu surveille les pieds du joueur pour voir s\'il gagne ou perd.'},
  {id: 'q-ordre', nom: 'Remettre les images dans l\'ordre', principe: 'Plusieurs images qui racontent une histoire, comme une BD : le joueur doit les remettre dans le bon ordre pour résoudre l\'énigme.'},
  {id: 'q-temoignages', nom: 'Remettre les témoignages audio dans l\'ordre', principe: 'Les témoignages des gens qui étaient là, en voix enregistrées : le joueur les écoute et les remet dans l\'ordre pour comprendre ce qui s\'est passé. On mène l\'enquête avec ces chronologies.'},
  {id: 'q-temoignages-video', apres: 'q-temoignages', nom: 'Remettre les témoignages vidéo dans l\'ordre', principe: 'Les témoignages des gens qui étaient là, en petites séquences vidéo : le joueur les regarde et les remet dans l\'ordre pour comprendre ce qui s\'est passé. On mène l\'enquête avec ces chronologies.'},   // V61 (Luc, 08/12 : « ces 3 cas, puzzle, témoignage ou photo, soient séparés […] soit sur la base de audio, soit sur la base de vidéo. Donc j'en veux 4 »)
  {id: 'q-empreinte', nom: 'Reconnaître une empreinte', principe: 'Reconnaître la forme laissée par un objet : une empreinte de pied dans la terre, la marque d\'un objet qui s\'est cassé, ou une voiture qui a peut-être percuté quelque chose et qu\'on reconnaît à sa couleur.'},
  {id: 'q-ment', nom: 'Savoir qui ment', principe: 'Plusieurs témoignages : le joueur les confronte aux indices. L’un d’eux ne tient pas, les indices montrent que ce qu’il dit est faux : ce témoin ment, on comprend qu’il est responsable, et l’enquête se dirige vers lui.'},
  {id: 'q-plan', nom: 'Le plan et les trajets', principe: 'Un plan du lieu vu de dessus, comme un plateau de Cluedo : à partir des témoignages des personnes présentes, on y déplace chaque personnage le long de son trajet, en marquant les moments où ils se sont croisés. On retrouve ainsi à quel moment le crime a été commis, ou l’objet cassé.'},
  {id: 'q-alarme', nom: 'Désarmer l\'alarme pour entrer dans la maison', principe: 'Composer un code pour désarmer l\'alarme : c\'est ce qui permet d\'entrer dans la maison.'}   // V30, Luc (06/12)
];
// V30, Luc (06/12/2026) : « Galerie photo, chapitre 1, les manoirs, […] 1.1 manoir enfantin, 1.2 manoir réaliste » ; ses deux images du manoir aux grilles
// (« le même manoir […] les classer ensemble et marquer fixe ou animé ») : dans atelier/images/ ; sha : le fichier déjà sur GitHub (copié dans un jeu sans être renvoyé)
const CHAPITRES_DEPART = [
  {id: 'ch-manoirs', nom: 'Les manoirs', parent: ''},
  {id: 'ch-manoir-enfantin', nom: 'Manoir enfantin', parent: 'ch-manoirs'},
  {id: 'ch-manoir-realiste', nom: 'Manoir réaliste', parent: 'ch-manoirs'},
  {id: 'ch-manoir-grilles', nom: 'Le manoir aux grilles', parent: 'ch-manoir-realiste'},
  {id: 'ch-manoir-jardin', nom: 'Le manoir au jardin fleuri', parent: 'ch-manoir-realiste'},   // V31 : pour les photos des Téléchargements de Luc (06/12)
  {id: 'ch-manoir-entree', nom: 'L\'entrée du manoir', parent: 'ch-manoir-realiste'},
  {id: 'ch-manoir-interieur', nom: 'L\'intérieur du manoir', parent: 'ch-manoir-realiste'},
  {id: 'ch-personnages', nom: 'Les personnages', parent: ''},
  {id: 'ch-figurines', nom: 'Les figurines (les pions)', parent: 'ch-personnages'},   // V36
  {id: 'ch-visages', nom: 'Les visages', parent: 'ch-personnages'},
  {id: 'ch-voix', nom: 'Les voix et les vidéos des invités', parent: 'ch-personnages'}   // V61 : les témoignages enregistrés et filmés des exemples de la boîte à énigmes
];
const IMAGES_DEPART = [
  {id: 'i-grilles-crepuscule', nom: 'Au crépuscule', type: 'photo', fichier: 'images/i-grilles-crepuscule.jpg', sha: 'd0f40e7d31da48873524177d1cc1ea13e9255e85', vignette: 'images/i-grilles-crepuscule-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-grilles-anime', nom: 'Au crépuscule (animé)', type: 'video', fichier: 'images/i-grilles-anime.mp4', sha: '50d18eceecfac7b5402df70fecd1bed0f9b48b89',
   affiche: 'images/i-grilles-anime.jpg', shaAffiche: 'f0e2f0363a6c800dd697cb07e3ad107395e810a3', vignette: 'images/i-grilles-anime-v.jpg', chapitre: 'ch-manoir-grilles'},
  // V31 (Luc, 06/12 : « dans le téléchargement de l'ordinateur, il y a de nouvelles photos que je veux que tu classes dans la galerie »)
  {id: 'i-grilles-anime-long', nom: 'Au crépuscule, version longue', type: 'video', fichier: 'images/i-grilles-anime-long.mp4', sha: 'e99da52c617ad747297b0f80da2b12f923859faa',
   affiche: 'images/i-grilles-anime-long.jpg', shaAffiche: '3d67ce1422bede8ee712b86a16fc974721c2ae07', vignette: 'images/i-grilles-anime-long-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-grilles-ferme', nom: 'Le portail fermé', type: 'photo', fichier: 'images/i-grilles-ferme.jpg', sha: '1c2bc86b69348139d10d62d40677b81550ab5e14', vignette: 'images/i-grilles-ferme-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-grilles-ferme-anime', nom: 'Le portail fermé (animé)', type: 'video', fichier: 'images/i-grilles-ferme-anime.mp4', sha: 'b8e8b98427c5fee5641cc7a935e3395fe97acda6',
   affiche: 'images/i-grilles-ferme-anime.jpg', shaAffiche: 'ad74a1fbc65f459671c862aa900455bdd479cb6e', vignette: 'images/i-grilles-ferme-anime-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-grilles-ouverture', nom: 'Le portail s\'ouvre', type: 'video', fichier: 'images/i-grilles-ouverture.mp4', sha: '114115293aa5d8593a13ebc098ddcac6bb7ba7c5',
   affiche: 'images/i-grilles-ouverture.jpg', shaAffiche: 'ad74a1fbc65f459671c862aa900455bdd479cb6e', vignette: 'images/i-grilles-ouverture-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-grilles-ouverture-sans-chat', nom: 'Le portail s\'ouvre, sans le chat', type: 'video', fichier: 'images/i-grilles-ouverture-sans-chat.mp4', sha: 'cc38664662f58cfba1bbb6c9c584bd0ca90efe08',
   affiche: 'images/i-grilles-ouverture-sans-chat.jpg', shaAffiche: 'ad74a1fbc65f459671c862aa900455bdd479cb6e', vignette: 'images/i-grilles-ouverture-sans-chat-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-grilles-ouvert-anime', nom: 'Le portail grand ouvert', type: 'video', fichier: 'images/i-grilles-ouvert-anime.mp4', sha: 'f4770e129305f5a182bc20b2c8c3f9ab18b0a7b9',
   affiche: 'images/i-grilles-ouvert-anime.jpg', shaAffiche: 'fc0b1e169d2705856b92cdf1ba7e459e39502870', vignette: 'images/i-grilles-ouvert-anime-v.jpg', chapitre: 'ch-manoir-grilles'},
  {id: 'i-jardin-fleuri', nom: 'En plein jour, au jardin fleuri', type: 'photo', fichier: 'images/i-jardin-fleuri.jpg', sha: '48d8552b97c47ffac1b261316cb9fb7c1f75284b', vignette: 'images/i-jardin-fleuri-v.jpg', chapitre: 'ch-manoir-jardin'},
  {id: 'i-entree-crepuscule', nom: 'La porte et son digicode, au crépuscule', type: 'photo', fichier: 'images/i-entree-crepuscule.jpg', sha: 'b653689862d0f35edddb6f8ad090b8268e753821', vignette: 'images/i-entree-crepuscule-v.jpg', chapitre: 'ch-manoir-entree'},
  {id: 'i-digicode', nom: 'Le digicode, en gros plan', type: 'photo', fichier: 'images/i-digicode.jpg', sha: '6dc8f84cd08248db5737c835abf3b6c83204fa92', vignette: 'images/i-digicode-v.jpg', chapitre: 'ch-manoir-entree'},
  {id: 'i-hall-heure-bleue', nom: 'Le hall à l\'heure bleue', type: 'photo', fichier: 'images/i-hall-heure-bleue.jpg', sha: 'a0271e4cec4b4b590678cab5c8a622c9dfd1f4e1', vignette: 'images/i-hall-heure-bleue-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-plan-manoir', nom: 'Le plan du manoir, vu de dessus', type: 'photo', fichier: 'images/i-plan-manoir.jpg', sha: 'd6a3e9a6b910d5baa5173544e63bca8fa70a4118', vignette: 'images/i-plan-manoir-v.jpg', chapitre: 'ch-manoir-interieur'},
  // V34 (Luc, 06/12 : « j'ai encore ajouté des images […] pour alimenter la galerie ») : les pièces du plan, de ses Téléchargements
  {id: 'i-apercu-pieces', nom: 'Les pièces du manoir, en un coup d\'œil', type: 'photo', fichier: 'images/i-apercu-pieces.jpg', sha: '646b2f1ae49e03bbc3046d1ca4f61b6e726fcab9', vignette: 'images/i-apercu-pieces-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-cuisine', nom: 'La cuisine à l\'heure bleue', type: 'photo', fichier: 'images/i-piece-cuisine.jpg', sha: '59dc92f1a5a0da8307fbb0a7f049b0aa395e7171', vignette: 'images/i-piece-cuisine-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-salle-a-manger', nom: 'La salle à manger au crépuscule', type: 'photo', fichier: 'images/i-piece-salle-a-manger.jpg', sha: '1a9cd816b70826facf69a63b25734943be76db27', vignette: 'images/i-piece-salle-a-manger-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-bibliotheque', nom: 'La bibliothèque au crépuscule', type: 'photo', fichier: 'images/i-piece-bibliotheque.jpg', sha: 'e88b79c83a365f99f474d109c3898a22f0956bc6', vignette: 'images/i-piece-bibliotheque-v.jpg', chapitre: 'ch-manoir-interieur'},
  // V84 (Luc, 09/12 : « Les 5 photos sont dans la zone de téléchargement de l'ordinateur pour l'histoire avec le chat ») : « Le chat et le vase bleu », dans l'ordre de l'histoire
  {id: 'i-chat-vase-1', nom: 'Le chat dort (le vase bleu)', type: 'photo', fichier: 'images/i-chat-vase-1.jpg', sha: 'b4750f116431afb5bae2d12aca54f090be7e256b', vignette: 'images/i-chat-vase-1-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-chat-vase-2', nom: 'La souris file sous l’étagère', type: 'photo', fichier: 'images/i-chat-vase-2.jpg', sha: '9f9051bfd3d6535e0bb9f221f3c33371592725c6', vignette: 'images/i-chat-vase-2-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-chat-vase-3', nom: 'Le chat bondit vers le vase', type: 'photo', fichier: 'images/i-chat-vase-3.jpg', sha: 'cf507ae2d4cef2dc60232a22c6bb3604ba8a96bb', vignette: 'images/i-chat-vase-3-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-chat-vase-4', nom: 'Le vase bleu vacille', type: 'photo', fichier: 'images/i-chat-vase-4.jpg', sha: 'ab419d7823f66288d092568277e3ebf165654878', vignette: 'images/i-chat-vase-4-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-chat-vase-5', nom: 'Le vase en morceaux, le chat s’enfuit', type: 'photo', fichier: 'images/i-chat-vase-5.jpg', sha: 'a79e303aee64c88e6249a26ed26fdedfb6ee30e3', vignette: 'images/i-chat-vase-5-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-couloir', nom: 'Le couloir vers la bibliothèque', type: 'photo', fichier: 'images/i-piece-couloir.jpg', sha: 'a7646fcf33796133ecf8279b3cf7601cb2d4e83d', vignette: 'images/i-piece-couloir-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-salon', nom: 'Le salon à l\'heure bleue', type: 'photo', fichier: 'images/i-piece-salon.jpg', sha: 'fd824671b885c9ecf9550ae610bbe60974a9b0f3', vignette: 'images/i-piece-salon-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-bureau', nom: 'Le bureau (cabinet d\'enquête) au crépuscule', type: 'photo', fichier: 'images/i-piece-bureau.jpg', sha: 'b8a101207e0b8a8255fb744c8719871a12325845', vignette: 'images/i-piece-bureau-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-piece-veranda', nom: 'La véranda à l\'heure bleue', type: 'photo', fichier: 'images/i-piece-veranda.jpg', sha: '546531364150ccbe1626a8cff576452af81a4a47', vignette: 'images/i-piece-veranda-v.jpg', chapitre: 'ch-manoir-interieur'},
  {id: 'i-trombinoscope', nom: 'Le trombinoscope : les 10 personnages', type: 'photo', fichier: 'images/i-trombinoscope.jpg', sha: 'bca0931b8439469e37473709ebad6f427d0f5511', vignette: 'images/i-trombinoscope-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-jeanne-vignal', nom: 'Jeanne Vignal, 76 ans, ancienne propriétaire', type: 'photo', fichier: 'images/i-p-jeanne-vignal.jpg', sha: '988ba2ed27737abf4efe0be613695e47a56d7a35', vignette: 'images/i-p-jeanne-vignal-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-malik-benali', nom: 'Malik Benali, 29 ans, photographe', type: 'photo', fichier: 'images/i-p-malik-benali.jpg', sha: 'e9708fe96e9aa6e1d450c6e87ca95f3354580775', vignette: 'images/i-p-malik-benali-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-nora-diallo', nom: 'Nora Diallo, 34 ans, restauratrice de tableaux', type: 'photo', fichier: 'images/i-p-nora-diallo.jpg', sha: '4ac0fcb1b0a741b13ef6277657107f41fbdfad77', vignette: 'images/i-p-nora-diallo-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-paul-kermeur', nom: 'Paul Kermeur, 67 ans, jardinier', type: 'photo', fichier: 'images/i-p-paul-kermeur.jpg', sha: '52c9f6da92617f26f8a045b0c42371e4f2a3f1eb', vignette: 'images/i-p-paul-kermeur-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-lise-morel', nom: 'Lise Morel, 22 ans, étudiante en histoire de l\'art', type: 'photo', fichier: 'images/i-p-lise-morel.jpg', sha: 'd2ccb2a6620d962eabf69d11ad878a8dde8a40be', vignette: 'images/i-p-lise-morel-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-gabriel-roussel', nom: 'Gabriel Roussel, 48 ans, notaire', type: 'photo', fichier: 'images/i-p-gabriel-roussel.jpg', sha: '53b50881d728a4da489dc533b043b406a09628a4', vignette: 'images/i-p-gabriel-roussel-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-claire-sorel', nom: 'Claire Sorel, 55 ans, médecin', type: 'photo', fichier: 'images/i-p-claire-sorel.jpg', sha: '7e659f487d9ec8bbd153c1834676b61832143d30', vignette: 'images/i-p-claire-sorel-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-oscar-le-goff', nom: 'Oscar Le Goff, 21 ans, apprenti cuisinier', type: 'photo', fichier: 'images/i-p-oscar-le-goff.jpg', sha: '14922e0e9e3bfcafb1262ed6958f6a7e9632570b', vignette: 'images/i-p-oscar-le-goff-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-ines-vidal', nom: 'Inès Vidal, 44 ans, régisseuse du domaine', type: 'photo', fichier: 'images/i-p-ines-vidal.jpg', sha: '4e07ca625f719b72eab6e85767f8f47883f8688b', vignette: 'images/i-p-ines-vidal-v.jpg', chapitre: 'ch-personnages'},
  {id: 'i-p-victor-delmas', nom: 'Victor Delmas, 83 ans, horloger retraité', type: 'photo', fichier: 'images/i-p-victor-delmas.jpg', sha: 'a9c8087841b4991dccb409c87abd33a56a1f33a0', vignette: 'images/i-p-victor-delmas-v.jpg', chapitre: 'ch-personnages'},
  // V36 (Luc, 06/12 : « Je t'avais donné les personnages avec leurs figurines ») : chaque figurine découpée, pour les pions du plan ;
  // et le visage de chacun (la première case de sa planche), pour la présentation des personnages
  {id: 'i-pion-jeanne-vignal', nom: 'Figurine : Jeanne Vignal', type: 'photo', fichier: 'images/i-pion-jeanne-vignal.png', sha: '78dc6d58ced3a0f8a5638954361875af60df3472', vignette: 'images/i-pion-jeanne-vignal-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-malik-benali', nom: 'Figurine : Malik Benali', type: 'photo', fichier: 'images/i-pion-malik-benali.png', sha: '2ea8345b8b4ed0ac4719604fe6ed4b96e0532841', vignette: 'images/i-pion-malik-benali-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-nora-diallo', nom: 'Figurine : Nora Diallo', type: 'photo', fichier: 'images/i-pion-nora-diallo.png', sha: '8e26bc52d9e413706ead06c7ce2a772f2039ef50', vignette: 'images/i-pion-nora-diallo-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-paul-kermeur', nom: 'Figurine : Paul Kermeur', type: 'photo', fichier: 'images/i-pion-paul-kermeur.png', sha: 'c3540afb93d5f496622d2600361e7a9820e47da9', vignette: 'images/i-pion-paul-kermeur-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-lise-morel', nom: 'Figurine : Lise Morel', type: 'photo', fichier: 'images/i-pion-lise-morel.png', sha: '2732417d4a2bb16dfff17acb5443bd8fd5d125af', vignette: 'images/i-pion-lise-morel-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-gabriel-roussel', nom: 'Figurine : Gabriel Roussel', type: 'photo', fichier: 'images/i-pion-gabriel-roussel.png', sha: 'b21842bac6f56883cf1804e21ad3e47efd4b4c9e', vignette: 'images/i-pion-gabriel-roussel-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-claire-sorel', nom: 'Figurine : Claire Sorel', type: 'photo', fichier: 'images/i-pion-claire-sorel.png', sha: 'd32b445f549e2e304737db96c90ad04fe1672025', vignette: 'images/i-pion-claire-sorel-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-oscar-le-goff', nom: 'Figurine : Oscar Le Goff', type: 'photo', fichier: 'images/i-pion-oscar-le-goff.png', sha: '501a6a9d83abd81d590be36a662775bee9899f5c', vignette: 'images/i-pion-oscar-le-goff-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-ines-vidal', nom: 'Figurine : Inès Vidal', type: 'photo', fichier: 'images/i-pion-ines-vidal.png', sha: 'bb39bfd8bbec165aeda79c8adc195669619bef5a', vignette: 'images/i-pion-ines-vidal-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-pion-victor-delmas', nom: 'Figurine : Victor Delmas', type: 'photo', fichier: 'images/i-pion-victor-delmas.png', sha: 'ffb22f8194d22dd174063decd2057bbd7cf35bc7', vignette: 'images/i-pion-victor-delmas-v.jpg', chapitre: 'ch-figurines'},
  {id: 'i-visage-jeanne-vignal', nom: 'Visage : Jeanne Vignal', type: 'photo', fichier: 'images/i-visage-jeanne-vignal.jpg', sha: '5266c137e53bad4d91c96106f4eb6e9c60836a9e', vignette: 'images/i-visage-jeanne-vignal-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-malik-benali', nom: 'Visage : Malik Benali', type: 'photo', fichier: 'images/i-visage-malik-benali.jpg', sha: 'ca32197c419bb0fc3a3fff361d1eddfe014c7b92', vignette: 'images/i-visage-malik-benali-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-nora-diallo', nom: 'Visage : Nora Diallo', type: 'photo', fichier: 'images/i-visage-nora-diallo.jpg', sha: '6812a8500b3c94caadd98336e0cd8defa891695a', vignette: 'images/i-visage-nora-diallo-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-paul-kermeur', nom: 'Visage : Paul Kermeur', type: 'photo', fichier: 'images/i-visage-paul-kermeur.jpg', sha: '9425b6e3400b630e4e2dbe0faa24abcbec6ae6b4', vignette: 'images/i-visage-paul-kermeur-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-lise-morel', nom: 'Visage : Lise Morel', type: 'photo', fichier: 'images/i-visage-lise-morel.jpg', sha: '6aa0d708ac1702477782d915cea35b7773dfee25', vignette: 'images/i-visage-lise-morel-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-gabriel-roussel', nom: 'Visage : Gabriel Roussel', type: 'photo', fichier: 'images/i-visage-gabriel-roussel.jpg', sha: 'a2a3e0ff0c3efa3ed94f60937a69984dbf0a2362', vignette: 'images/i-visage-gabriel-roussel-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-claire-sorel', nom: 'Visage : Claire Sorel', type: 'photo', fichier: 'images/i-visage-claire-sorel.jpg', sha: '2df9d78d5ba1807b7a41f87d43c938131de8be24', vignette: 'images/i-visage-claire-sorel-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-oscar-le-goff', nom: 'Visage : Oscar Le Goff', type: 'photo', fichier: 'images/i-visage-oscar-le-goff.jpg', sha: '25b159c8a91dc42c5d95e2d144021e1f012614df', vignette: 'images/i-visage-oscar-le-goff-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-ines-vidal', nom: 'Visage : Inès Vidal', type: 'photo', fichier: 'images/i-visage-ines-vidal.jpg', sha: '310296de7b13821d40955cab49994e7083d9e36d', vignette: 'images/i-visage-ines-vidal-v.jpg', chapitre: 'ch-visages'},
  {id: 'i-visage-victor-delmas', nom: 'Visage : Victor Delmas', type: 'photo', fichier: 'images/i-visage-victor-delmas.jpg', sha: '4312ad535eee643e308c6f4ff90d273af93ca28c', vignette: 'images/i-visage-victor-delmas-v.jpg', chapitre: 'ch-visages'},
  // V34 : les dix figurines de Luc (« j'ai les pions »), sur fond transparent
  {id: 'i-figurines', nom: 'Les dix figurines (les pions)', type: 'photo', fichier: 'images/i-figurines.png', sha: '1016f4b6d26e23cb9c8f5085cf0689351c7a0db1', vignette: 'images/i-figurines-v.jpg', chapitre: 'ch-personnages'},
  // V34 (Luc, 06/12 : « est-ce que tu peux la mettre sur la galerie de jeux interactifs pour voir si la lecture est bonne ? ») : l'essai Google Flow, 8 s avec le son
  {id: 'i-conteur-flow', nom: 'Le conteur au coin du feu (essai Google Flow, avec le son)', type: 'video', fichier: 'images/i-conteur-flow.mp4', sha: '6520337fc4440e34746cfda12ec6c8f53aa4cee8',
   affiche: 'images/i-conteur-flow.jpg', shaAffiche: '0c41e7533e27ef3f32b1ca10d8fa99877c2d6f30', vignette: 'images/i-conteur-flow-v.jpg', chapitre: 'ch-personnages'},
  // V61 (Luc, 08/12 : « des voix enregistrées et des vidéos enregistrées […] soit sur la base de audio, soit sur la base de vidéo ») : les invités témoignent,
  // enregistrés (« Dans le noir ») et filmés (« La boîte à musique ») : les voix de Windows (outils/jeu3/manoir.py)
  {id: 'i-voix-oscar', nom: 'Oscar : la vitrine fermée à clé (voix)', type: 'son', fichier: 'images/i-voix-oscar.m4a', sha: '567f772313d1f7913cbc2f63ebad9b6c3137f769', duree: 7.1, chapitre: 'ch-voix'},
  {id: 'i-voix-ines', nom: 'Inès : la veste sur la chaise (voix)', type: 'son', fichier: 'images/i-voix-ines.m4a', sha: 'e47d2eb080a9f5c2d26f693834eefe36d29718ed', duree: 6.0, chapitre: 'ch-voix'},
  {id: 'i-voix-jeanne', nom: 'Jeanne : la pendule (voix)', type: 'son', fichier: 'images/i-voix-jeanne.m4a', sha: 'c704a058864c58c112cbba1f557a1182bc5bdd1b', duree: 6.2, chapitre: 'ch-voix'},
  {id: 'i-voix-paul', nom: 'Paul : dans le noir (voix)', type: 'son', fichier: 'images/i-voix-paul.m4a', sha: 'ff6ce659af5987a1b3fb2694337823592e80e6b3', duree: 6.0, chapitre: 'ch-voix'},
  {id: 'i-voix-lise', nom: 'Lise : la vitrine ouverte (voix)', type: 'son', fichier: 'images/i-voix-lise.m4a', sha: '80a2cd9229972a4ec8f212c6d473ac49d8ee6ff6', duree: 5.7, chapitre: 'ch-voix'},
  {id: 'i-film-claire', nom: 'Claire : la valse (vidéo)', type: 'video', fichier: 'images/i-film-claire.mp4', sha: '38ee52afd30111f1fb40bb3ab926f762ef6a34b0',
   affiche: 'images/i-film-claire.jpg', shaAffiche: 'e0d90dc659219c0caef730e3e8289c1f3096d027', vignette: 'images/i-film-claire-v.jpg', chapitre: 'ch-voix'},
  {id: 'i-film-gabriel', nom: 'Gabriel : le couvercle (vidéo)', type: 'video', fichier: 'images/i-film-gabriel.mp4', sha: '2b48524f44b284ea628f046e9e98388952c6d921',
   affiche: 'images/i-film-gabriel.jpg', shaAffiche: '9f9060e4ed8feeacc1fd3df375fba08c1b95df8a', vignette: 'images/i-film-gabriel-v.jpg', chapitre: 'ch-voix'},
  {id: 'i-film-nora', nom: 'Nora : l’escalier de service (vidéo)', type: 'video', fichier: 'images/i-film-nora.mp4', sha: '29c52f110b8ab4a05165d471715910916948903f',
   affiche: 'images/i-film-nora.jpg', shaAffiche: '664e98afeb7a84586e46ab3008b9669d15de8462', vignette: 'images/i-film-nora-v.jpg', chapitre: 'ch-voix'},
  {id: 'i-film-oscar', nom: 'Oscar : le café (vidéo)', type: 'video', fichier: 'images/i-film-oscar.mp4', sha: '18b24bbf6aaa11591d102e55975a0d92b2f63c14',
   affiche: 'images/i-film-oscar.jpg', shaAffiche: '433742254f2742b17af7b0468bf3ba31633a5ba8', vignette: 'images/i-film-oscar-v.jpg', chapitre: 'ch-voix'}
];
// une énigme de départ que Luc a précisée ensuite : [id, son ancien texte] ; mise à jour seulement s'il n'a pas changé ce texte lui-même
const RETOUCHES = [['q-plan', 'À partir des témoignages des personnes présentes, on dessine le plan du lieu et le trajet de chacun, avec les moments où ils se sont croisés : on retrouve ainsi à quel moment le crime a été commis, ou l’objet cassé.'],
  ['q-temoignages', 'Remettre les témoignages dans l\'ordre', 'nom'],   // V61 : les témoignages audio, à part des vidéo
  ['q-temoignages', 'Les témoignages des gens qui étaient là, en petites séquences vidéo ou audio : le joueur les remet dans l\'ordre pour comprendre ce qui s\'est passé. On mène l\'enquête avec ces chronologies.']];
/* ---------- V35 (Luc, 06/12/2026 : « créer un autre jeu numéro 2 que tu inventes entièrement avec ce qu'on a déjà préparé en utilisant des énigmes,
   les pages, des touches qui permettent d'aller de l'un à l'autre […] et même mettre la séquence vidéo à un endroit pour montrer comment on pourrait s'en servir ») ----------
   « Jeu 2 : La Nuit de l'horloger », inventé par Claude avec la galerie : les photos du manoir, Victor Delmas (le conteur de la vidéo, avec le son),
   quatre personnages du trombinoscope, l'énigme de l'alarme et celle du plan. Semé UNE fois (graine EXEMPLE), seulement dans un atelier qui a déjà
   un jeu (au départ, un atelier reste sans jeu) ; ensuite il est à Luc : changé ou supprimé, il ne revient pas. Ids fixes : le même sur tous ses appareils. */
const EXEMPLE = 'j-nuit-horloger';
/* V36 (Luc, 06/12/2026 : « Il me faut aussi une page de présentation des gens susceptibles d'être les suspects, les coupables ou les personnes
   envisagées dans l'histoire […] il faut que ça soit dans la construction de l'atelier ») : une page faite d'éléments libres (Luc : « pouvoir déplacer
   les éléments, pouvoir aussi changer la police ») ; ceci n'est que la disposition proposée au départ. Le téléphone : une ligne par personne, son
   visage à gauche ; l'ordinateur : une colonne par personne. Son histoire a sa voix : le petit micro la lit. */
function presElements(gens, titre, bouton){   // gens : [{nom, photo, histoire, voix}] ; rend [élément, mise téléphone, mise ordinateur]
  const n = Math.max(1, gens.length), rh = 77.5/n, cw = 92/n, CREME = '#f3e6c8', L = [];
  L.push([{id: 'titre', type: 'texte', style: 'titre', texte: titre, police: 'elegante', couleur: CREME, apparition: 'fondu', duree: 1},
          {x: 5, y: 2.5, l: 90, h: 6, taille: 32, align: 'center'}, {x: 10, y: 3.5, l: 80, h: 9, taille: 52, align: 'center'}]);
  gens.forEach((g, i) => {
    const y = 10.5 + i*rh, ph = Math.min(rh - 2.5, 16), pw = ph*16/9, x = 4 + i*cw, d = +(.4 + i*.35).toFixed(2);
    const cote = Math.min(cw - 3, 17), ch = cote*16/9, tx = g.photo ? +(4 + pw + 3).toFixed(1) : 4, tl = +(96 - tx).toFixed(1), r1 = v => +v.toFixed(1);
    if(g.photo) L.push([{id: 'photo' + i, type: 'image', image: g.photo, apparition: 'fondu', delai: d, duree: .8},
      {x: 4, y: r1(y), l: r1(pw), h: r1(ph)}, {x: r1(x + (cw - cote)/2), y: 16, l: r1(cote), h: r1(ch)}]);
    L.push([{id: 'nom' + i, type: 'texte', style: 'titre', texte: g.nom, police: 'elegante', couleur: CREME, apparition: 'fondu', delai: r1(d + .2), duree: .8},
      {x: tx, y: r1(y + .2), l: tl, h: 4, taille: 21}, {x: r1(x + .3), y: r1(16 + ch + 1.5), l: r1(cw - .6), h: 6, taille: 27, align: 'center'}]);
    L.push([{id: 'histoire' + i, type: 'texte', style: 'normal', texte: g.histoire, voix: g.voix || 'femme', apparition: 'fondu', delai: r1(d + .4), duree: .8},
      {x: tx, y: r1(y + 4.3), l: tl, h: r1(Math.max(4, rh - 5.5)), taille: 12.5}, {x: r1(x + .3), y: r1(16 + ch + 8.5), l: r1(cw - .6), h: 26, taille: 15, align: 'center'}]);
  });
  if(bouton) L.push([{id: 'suite', type: 'touche', texte: bouton, fonction: {type: 'suivant'}, couleur: '#e0b860', apparition: 'fondu', delai: +(1 + n*.35).toFixed(2), duree: 1},
    {x: 20, y: 90.5, l: 60, h: 6.5, taille: 18}, {x: 40, y: 86, l: 20, h: 8, taille: 20}]);
  return L;
}
function gensDuJeu(j){   // les personnages des énigmes du jeu, pour sa page de présentation (Luc complète leur histoire)
  const vus = new Set(), L = [];
  (j.pages || []).forEach(p => { if(p.type !== 'enigme' || !p.enigme) return; (p.enigme.personnages || []).forEach(pe => {
    const m = /^i-(?:p|visage|pion)-(.+)$/.exec(pe.photo || ''), fiche = trouver(P.images, m ? 'i-p-' + m[1] : pe.photo);   // son nom entier et son métier : ceux de sa planche
    const [n0, ...r] = (fiche && fiche.nom || '').split(', ');
    const nom = n0 && pe.nom && n0.indexOf(pe.nom) === 0 ? n0 : (pe.nom || 'Personnage');
    if(vus.has(nom)) return; vus.add(nom);
    const h = r.join(', ');
    L.push({nom, photo: m && trouver(P.images, 'i-visage-' + m[1]) ? 'i-visage-' + m[1] : pe.photo, voix: pe.voix || 'femme', histoire: h ? h.charAt(0).toUpperCase() + h.slice(1) + '. ' + 'Son histoire, en une ou deux phrases.' : 'Son histoire, en une ou deux phrases.'});
  }); });
  return L.length ? L.slice(0, 8) : [1, 2, 3].map(i => ({nom: 'Personnage ' + i, photo: '', voix: 'femme', histoire: 'Son histoire, en une ou deux phrases.'}));
}
function jeuExemple(){
  const E = window.Enigmes; if(!E) return null;
  const OR = '#e0b860', CREME = '#f3e6c8';
  const pg = (id, nom, fond, tr, els) => {   // els : [élément, mise téléphone, mise ordinateur]
    const p = {id: 'pg-h-' + id, nom, fonds: [Object.assign({id: 'fd-h-' + id, nom: '', couleur: '#0b1513', image: ''}, fond)], elements: [], mises: {tel: {}, pc: {}}};
    if(tr) p.transition = tr;
    (els || []).forEach(([e, tel, pc], z) => { e.id = 'e-h-' + id + '-' + e.id; p.elements.push(e); p.mises.tel[e.id] = Object.assign({z}, tel); p.mises.pc[e.id] = Object.assign({z}, pc); });
    return p;
  };
  const titre = (id, texte, o) => Object.assign({id, type: 'texte', style: 'titre', texte, police: 'elegante', couleur: CREME}, o || {});
  const texte = (id, texte, o) => Object.assign({id, type: 'texte', style: 'normal', texte}, o || {});
  const touche = (id, texte, fonction, o) => Object.assign({id, type: 'touche', texte, fonction, couleur: OR}, o || {});
  const conteur = {type: 'voir', cible: 'pg-h-conteur'};   // V64 : on vient le revoir, puis « Poursuivre » ramène
  const reecouter = id => [touche(id, '↺ Réécouter Victor', conteur, {style: 'contour'}), {x: 15, y: 86.5, l: 70, h: 6.5, taille: 17}, {x: 52, y: 84, l: 20, h: 8, taille: 19}];
  // l'énigme de l'alarme (le modèle simple) : le code est une heure, celle où Victor remonte ses horloges
  const alarme = E.modele('simple', {id: 'q-alarme', nom: 'Désarmer l\'alarme'});
  Object.assign(alarme, {etiquettes: ['Seul ou à plusieurs', 'Réflexion'], photo: 'i-digicode',
    texte: 'Victor oublie toujours son code. Alors il l\'a caché dans un petit mot, glissé sous le paillasson :\n« Mon code, c\'est l\'heure où je remonte toutes mes horloges, chaque soir. À cette heure-là, la grande aiguille est sur le 9, et la petite entre le 9 et le 10. »\nCompose les quatre chiffres de cette heure (20 h 30 s\'écrirait 2030).',
    reponse: {question: 'Le code de l\'alarme', acceptes: ['2145', '21h45'], clavier: 'chiffres', gagneTitre: 'L\'alarme se tait.', gagneTexte: '21 h 45 : l\'heure où Victor remonte ses horloges. Un déclic… la porte s\'ouvre.', faux: 'Un bip sec : ce n\'est pas le bon code.'},
    indices: ['Quand la grande aiguille est sur le 9, il est « moins le quart » : 45 minutes.', 'La petite aiguille est entre le 9 et le 10, et c\'est le soir : il est 21 heures passées.']});
  // l'énigme du plan : celle des démos, avec quatre invités du trombinoscope (Gabriel, le notaire, prend la place du coupable)
  const plan = E.modele('plan', {id: 'q-plan', nom: 'Qui a cassé le vase bleu ?'});
  const qui = {h: ['Lise', 'i-p-lise-morel', 'Je venais d\'arriver : à 20 h 00, j\'accrochais mon manteau dans le couloir. Puis je suis allée admirer le fameux vase bleu de la bibliothèque : à 20 h 15, il était intact. En ressortant, à 20 h 30, j\'ai croisé Gabriel dans le couloir. À 21 h 00, j\'étais au salon quand Nora a crié.'],
               p: ['Oscar', 'i-p-oscar-le-goff', 'Nora est passée me dire bonjour dans la salle à manger à 20 h 00. J\'y suis resté jusqu\'à 20 h 15, puis, à 20 h 30 et 20 h 45, je préparais le dessert en cuisine. À 21 h 00, j\'étais revenu dans la salle à manger.'],
               m: ['Nora', 'i-p-nora-diallo', 'À 20 h 15, j\'étais seule dans la cuisine. À 20 h 30, je suis repassée par la salle à manger, puis je suis allée à la bibliothèque. Dans le couloir, je n\'ai croisé personne. À 21 h 00, en entrant dans la bibliothèque, j\'ai trouvé le vase en morceaux !'],
               v: ['Gabriel', 'i-p-gabriel-roussel', 'J\'ai relu les papiers de Victor dans le bureau jusqu\'à 20 h 15. Ensuite, je suis allé lire au calme dans la véranda : à 21 h 00, j\'y étais quand Nora a crié. Je n\'ai rien vu, rien entendu.']};
  plan.personnages.forEach(x => { const q = qui[x.id]; if(q){ x.nom = q[0]; x.photo = q[1]; x.dit = q[2]; } });
  retoucherPlan(plan, true);   // V36 : leurs visages, leurs voix, leurs figurines
  plan.texte = 'À 21 h 00, le vase bleu de Victor a été retrouvé en morceaux dans la bibliothèque. Quatre invités étaient dans la maison. Lis leurs témoignages et déplace chacun sur le plan, heure par heure : qui l\'a cassé, et quand ?';
  Object.assign(plan.reponse, {gagneTitre: 'Gabriel, à 20 h 45 !', gagneTexte: 'Pour aller du couloir à la véranda, Gabriel a dû traverser la bibliothèque : la véranda n\'a pas d\'autre porte. À 20 h 45, il y était seul avec le vase… et il s\'est bien gardé de le dire.'});
  plan.indices[0] = 'Commence par Oscar : son témoignage le place à toutes les heures.';
  const pages = [
    pg('accueil', 'Accueil', {image: 'i-grilles-anime', apparition: 'fondu', duree: 2}, {type: 'noir', duree: 1.5}, [
      [titre('titre', 'La Nuit de l\'horloger', {apparition: 'lettres', delai: 1, duree: 1.8}), {x: 5, y: 54, l: 90, h: 12, taille: 46, align: 'center'}, {x: 10, y: 57, l: 80, h: 12, taille: 78, align: 'center'}],
      [texte('sous', 'Une enquête au manoir Delmas.\nCe soir, Victor vous attend.', {apparition: 'fondu', delai: 3, duree: 1.2}), {x: 8, y: 67, l: 84, h: 8, taille: 17, align: 'center'}, {x: 20, y: 71, l: 60, h: 7, taille: 22, align: 'center'}],
      [touche('go', 'Commencer', {type: 'demarrer'}, {apparition: 'fondu', delai: 4, duree: 1}), {x: 20, y: 80, l: 60, h: 7, taille: 20}, {x: 40, y: 82, l: 20, h: 8, taille: 22}]]),
    Object.assign(pg('joueurs', 'Les enquêteurs', {image: 'i-grilles-ferme'}, {type: 'fondu', duree: 1.2}), {type: 'parametrage',
      parametrage: E.normParam({titre: 'Les enquêteurs', texte: 'Qui mène l\'enquête ce soir ? Écrivez vos prénoms.', mini: 1, maxi: 6, telephones: true, bouton: 'Entrer dans le domaine'})}),
    // la vidéo du conteur : avec le son, une fois (son dossier : « Le son ») ; le texte et la touche arrivent quand Victor a fini de parler (la Chronologie)
    pg('conteur', 'Victor, le conteur', {couleur: '#000000'}, {type: 'fondu', duree: 1.5}, [
      [texte('son', '🔊 Monte le son', {apparition: 'fondu', duree: .8, sortie: 'fondu', sortieA: 6, sortieDuree: 1}), {x: 5, y: 3.5, l: 90, h: 4, taille: 15, align: 'center'}, {x: 30, y: .8, l: 40, h: 3.5, taille: 15, align: 'center'}],
      [{id: 'video', type: 'image', image: 'i-conteur-flow', son: true}, {x: 0, y: 9, l: 100, h: 47}, {x: 12, y: 5.5, l: 76, h: 68}],
      [texte('recit', '« Ce soir, j\'ai réuni quatre amis au manoir. À 21 h, un cri : le vase bleu de ma bibliothèque gisait en morceaux. Je compte sur vous pour trouver le coupable… Mais d\'abord, il faut entrer ! »',
             {police: 'elegante', couleur: CREME, apparition: 'fondu', delai: 8.5, duree: 1.5}), {x: 7, y: 58, l: 86, h: 22, taille: 19, align: 'center'}, {x: 14, y: 75, l: 72, h: 10, taille: 22, align: 'center'}],
      [touche('suivre', 'Suivre Victor', {type: 'suivant'}, {apparition: 'fondu', delai: 10, duree: 1}), {x: 20, y: 85, l: 60, h: 7, taille: 19}, {x: 40, y: 88, l: 20, h: 7.5, taille: 20}],
      [touche('poursuivre', 'Poursuivre', {type: 'revenir'}, {apparition: 'fondu', delai: 10, duree: 1, voir: true}), {x: 20, y: 85, l: 60, h: 7, taille: 19}, {x: 40, y: 88, l: 20, h: 7.5, taille: 20}]]),   // V64
    pageInvites(pg),
    pg('porte', 'Devant la porte', {image: 'i-entree-crepuscule'}, {type: 'flou', duree: 1.2}, [
      [titre('titre', 'Devant la porte', {apparition: 'fondu', duree: 1}), {x: 5, y: 5, l: 90, h: 7, taille: 38, align: 'center'}, {x: 8, y: 57, l: 64, h: 10, taille: 58, align: 'center'}],
      [texte('txt', 'La porte du manoir est fermée, et l\'alarme veille. Pour entrer, il faut composer le bon code sur le digicode.', {apparition: 'fondu', delai: .8, duree: 1.2, gras: true}), {x: 7, y: 13, l: 86, h: 12, taille: 17, align: 'center'}, {x: 12, y: 68, l: 56, h: 8, taille: 22, align: 'center'}],
      [touche('code', 'Approcher du digicode', {type: 'suivant'}, {apparition: 'fondu', delai: 1.6, duree: 1}), {x: 15, y: 77, l: 70, h: 7, taille: 19}, {x: 28, y: 84, l: 20, h: 8, taille: 19}],
      reecouter('revoir')]),
    Object.assign(pg('alarme', 'Désarmer l\'alarme', {couleur: '#0b1513'}, {type: 'fondu', duree: 1.2}), {type: 'enigme', enigme: alarme}),
    pg('hall', 'Le hall', {image: 'i-hall-heure-bleue'}, {type: 'noir', duree: 1.5}, [
      [titre('titre', 'Le hall, 21 h 45', {apparition: 'fondu', duree: 1}), {x: 5, y: 5, l: 90, h: 7, taille: 38, align: 'center'}, {x: 10, y: 5, l: 80, h: 10, taille: 58, align: 'center'}],
      [texte('txt', 'Victor vous attendait. « Il y a trois quarts d\'heure, Nora a crié : le vase bleu de la bibliothèque était en morceaux. Quatre invités étaient là. Voici mon plan de la maison… et ce qu\'ils m\'ont dit. »',
             {apparition: 'lettres', delai: .8, duree: 4}), {x: 7, y: 13, l: 86, h: 20, taille: 17, align: 'center'}, {x: 20, y: 17, l: 60, h: 12, taille: 22, align: 'center'}],
      [touche('plan', 'Ouvrir le plan', {type: 'suivant'}, {apparition: 'fondu', delai: 5, duree: 1}), {x: 15, y: 77, l: 70, h: 7, taille: 19}, {x: 28, y: 84, l: 20, h: 8, taille: 19}],
      reecouter('revoir')]),
    Object.assign(pg('plan', 'Qui a cassé le vase bleu ?', {couleur: '#0b1513'}, {type: 'fondu', duree: 1.2}), {type: 'enigme', enigme: plan}),
    pg('fin', 'Le mot de la fin', {image: 'i-piece-bibliotheque'}, null, [
      [titre('titre', 'Affaire résolue', {apparition: 'lettres', duree: 1.2}), {x: 5, y: 5, l: 90, h: 7, taille: 40, align: 'center'}, {x: 10, y: 5, l: 80, h: 10, taille: 62, align: 'center'}],
      [texte('txt', 'Gabriel finit par avouer : il cherchait, derrière les livres, le testament de Victor… et son coude a heurté le vase.\nVictor sourit : « Le vrai trésor de ce manoir, ce sont ses histoires. Revenez quand vous voulez. »',
             {apparition: 'fondu', delai: 1.5, duree: 1.5}), {x: 7, y: 14, l: 86, h: 24, taille: 17, align: 'center'}, {x: 20, y: 18, l: 60, h: 14, taille: 22, align: 'center'}],
      [touche('rejouer', 'Rejouer', {type: 'accueil'}, {apparition: 'fondu', delai: 3, duree: 1}), {x: 15, y: 77, l: 70, h: 7, taille: 19}, {x: 28, y: 84, l: 20, h: 8, taille: 19}],
      reecouter('revoir')])
  ].map(normPage);
  return {id: EXEMPLE, nom: 'Jeu 2 : La Nuit de l\'horloger', personnages: [], enigmes: ['q-alarme', 'q-plan'], images: [], adresse: null, enLigne: null, pages, cote: [],
          concept: 'Le jeu n° 2, inventé par Claude avec la galerie, pour montrer ce que l\'atelier sait faire : des pages, des touches pour aller de l\'une à l\'autre (et revenir en arrière), deux énigmes (le code de l\'alarme, le plan et les trajets) et Victor, le conteur de la vidéo, qui parle avec le son.',
          joueurs: 1, prix: 'gratuit'};
}
// V36 : les invités du manoir (la présentation des personnages) ; les voix, les figurines et les visages du plan
const INVITES = [['victor-delmas', 'Victor Delmas', 'homme-age', 'Horloger à la retraite, 83 ans, votre hôte. Ce manoir et ses cent horloges, c\'est toute ma vie.'],
  ['lise-morel', 'Lise Morel', 'jeune-femme', 'Étudiante en histoire de l\'art, 22 ans. Je suis venue voir le fameux vase bleu de Victor.'],
  ['oscar-le-goff', 'Oscar Le Goff', 'jeune-homme', 'Apprenti cuisinier, 21 ans. Ce soir, c\'est moi qui prépare le dîner… et le dessert !'],
  ['nora-diallo', 'Nora Diallo', 'femme', 'Restauratrice de tableaux, 34 ans. Victor m\'a confié ses vieilles toiles à remettre en état.'],
  ['gabriel-roussel', 'Gabriel Roussel', 'homme', 'Notaire, 48 ans. Je suis venu relire les papiers de Victor… rien de plus.']];
const PLAN_JEU2 = {h: ['lise-morel', 'jeune-femme'], p: ['oscar-le-goff', 'jeune-homme'], m: ['nora-diallo', 'femme'], v: ['gabriel-roussel', 'homme']};
function pageInvites(pg){
  const gens = INVITES.map(([s, nom, voix, histoire]) => ({nom, voix, histoire, photo: 'i-visage-' + s}));
  return pg('invites', 'Les invités du manoir', {couleur: '#0b1513'}, {type: 'fondu', duree: 1.2}, presElements(gens, 'Les invités du manoir', 'Aller à la porte'));
}
function retoucherPlan(X, neuf){   // les personnages du plan du Jeu 2 : chacun son visage, sa voix, sa figurine (sans rien changer de ce que Luc a choisi)
  (X.personnages || []).forEach(pe => { const q = PLAN_JEU2[pe.id]; if(!q) return;
    if(neuf || !pe.voix) pe.voix = q[1];
    if(neuf || !pe.pion) pe.pion = 'i-pion-' + q[0];
    if(pe.photo === 'i-p-' + q[0]) pe.photo = 'i-visage-' + q[0];
  });
}
function semer(o){   // ajoutées UNE fois dans chaque atelier (o.graines) ; ensuite elles sont à Luc : changées ou supprimées, elles ne reviennent pas
  if(!Array.isArray(o.graines)) o.graines = [];
  if(!Array.isArray(o.ideesJeux)) o.ideesJeux = [];
  IDEES_DEPART.forEach(q => {
    if(o.graines.includes(q.id)) return;
    o.graines.push(q.id);
    if(!o.ideesJeux.some(x => x.id === q.id)) o.ideesJeux.push(Object.assign({}, q));
  });
  ENIGMES_DEPART.forEach(q => {
    if(o.graines.includes(q.id)) return;
    o.graines.push(q.id);
    if(o.enigmes.some(x => x.id === q.id)) return;
    const z = Object.assign({question: '', reponse: '', indice: ''}, q), i = q.apres ? o.enigmes.findIndex(x => x.id === q.apres) : -1; delete z.apres;
    if(i >= 0) o.enigmes.splice(i + 1, 0, z); else o.enigmes.push(z);   // V61 : à côté de sa voisine (les témoignages vidéo après les témoignages audio)
  });
  RETOUCHES.forEach(([id, avant, cle]) => {   // V27 : le principe précisé par Luc remplace l'ancien, s'il est resté tel quel ; V61 : aussi le nom (cle)
    const q = o.enigmes.find(x => x.id === id), d = ENIGMES_DEPART.find(x => x.id === id), k = cle || 'principe';
    if(q && d && q[k] === avant) q[k] = d[k];
  });
  if(!Array.isArray(o.chapitres)) o.chapitres = [];
  CHAPITRES_DEPART.forEach(c => {   // V30 : les chapitres de départ de la Galerie photos
    if(o.graines.includes(c.id)) return;
    o.graines.push(c.id);
    if(!o.chapitres.some(x => x.id === c.id)) o.chapitres.push(Object.assign({}, c, {parent: o.chapitres.some(x => x.id === c.parent) ? c.parent : ''}));
  });
  IMAGES_DEPART.forEach(im => {
    if(o.graines.includes(im.id)) return;
    o.graines.push(im.id);
    if(!o.images.some(x => x.id === im.id)) o.images.push(normImage(Object.assign({}, im, {chapitre: o.chapitres.some(x => x.id === im.chapitre) ? im.chapitre : ''})));
  });
  IMAGES_DEPART.forEach(d => {   // V31 : une image semée avant la V31 reçoit sa petite vignette (si elle a gardé son fichier)
    const im = o.images.find(x => x.id === d.id);
    if(im && d.vignette && !im.vignette && im.fichier === d.fichier) im.vignette = d.vignette;
  });
  if(!o.graines.includes('g-stock47')){   // V47 : les énigmes du stock, enrichies : leur principe, ce que lit le joueur, la réponse, un indice (seulement là où rien n'est écrit)
    o.graines.push('g-stock47');
    (o.enigmes || []).forEach(q => { const s = (window.STOCK_ENIGMES || {})[q.id]; if(!s) return; const vide = k => !String(q[k] || '').trim();
      if(vide('principe') && s.principe) q.principe = s.principe;
      const x = s.enigme; if(!x) return;
      if(vide('question')) q.question = x.texte || '';
      if(vide('reponse')) q.reponse = x.modele === 'cartes' ? ((x.cartes.liste.find(c => c.id === x.reponse.bonne) || {}).nom || '') : x.modele === 'simple' ? (x.reponse.acceptes || [])[0] || '' : '';
      if(vide('indice')) q.indice = (x.indices || [])[0] || ''; });
  }
  if(!o.graines.includes('g-stock48')){   // V48 : les deux énigmes du plateau (la ronde, les dalles) : leur texte et leur premier indice dans la galerie (seulement là où rien n'est écrit)
    o.graines.push('g-stock48');
    (o.enigmes || []).forEach(q => { const s = (window.STOCK_ENIGMES || {})[q.id], x = s && s.enigme; if(!x || x.modele !== 'grille') return; const vide = k => !String(q[k] || '').trim();
      if(vide('question')) q.question = x.texte || ''; if(vide('indice')) q.indice = (x.indices || [])[0] || ''; });
  }
  if(!o.graines.includes('g-stock61')){   // V61 : l'énigme des témoignages vidéo, nouvelle : son texte et son premier indice dans la galerie (seulement là où rien n'est écrit)
    o.graines.push('g-stock61');
    const q = (o.enigmes || []).find(x => x.id === 'q-temoignages-video'), s = (window.STOCK_ENIGMES || {})['q-temoignages-video'], x = s && s.enigme;
    if(q && x){ if(!String(q.question || '').trim()) q.question = x.texte || ''; if(!String(q.indice || '').trim()) q.indice = (x.indices || [])[0] || ''; }
  }
  if(!o.graines.includes('g-stock72')){   /* V72 : « Les zones au sol » : les règles qui changent ; dans la galerie, son texte et son 1er indice suivent (seulement s'ils sont encore ceux de départ) */
    o.graines.push('g-stock72');
    const q = (o.enigmes || []).find(x => x.id === 'q-sol'), s = (window.STOCK_ENIGMES || {})['q-sol'], x = s && s.enigme;
    if(q && x){ if(String(q.question || '').startsWith('Pour protéger sa plus belle orchidée (l’étoile)')) q.question = x.texte || ''; if(q.indice === 'Les dalles qui portent : 3, 6, 9, 12, 15… Compte de trois en trois.') q.indice = (x.indices || [])[0] || ''; }
  }
  if(!o.graines.includes('g-ranger-dessins')){   // V30 : les dessins du manoir (faits par Claude) vont dans « Manoir enfantin », une fois
    o.graines.push('g-ranger-dessins');
    if(o.chapitres.some(x => x.id === 'ch-manoir-enfantin')) o.images.forEach(im => { if(im.type === 'dessin' && !im.chapitre) im.chapitre = 'ch-manoir-enfantin'; });
  }
  normChapitres(o);
  if(!o.graines.includes(EXEMPLE)){   // V35 : le jeu n° 2 inventé par Claude, une fois, et seulement si l'atelier a déjà un jeu
    o.graines.push(EXEMPLE);
    const j = o.jeux.length && !o.jeux.some(x => x.id === EXEMPLE) ? jeuExemple() : null;
    if(j){ const ids = new Set(o.images.map(im => im.id)); j.images = [...imagesPosees(j)].filter(id => ids.has(id)); o.jeux.push(j); }
  }
  if(!o.graines.includes('g-jeu2-invites')){   // V36 : le Jeu 2 déjà semé (en V35) : la page des invités après Victor, les voix et les figurines du plan
    o.graines.push('g-jeu2-invites');
    const j = o.jeux.find(x => x.id === EXEMPLE);
    if(j && Array.isArray(j.pages)){
      const pl = j.pages.find(p => p.id === 'pg-h-plan' && p.type === 'enigme' && p.enigme);
      if(pl) retoucherPlan(pl.enigme);
      if(!j.pages.some(p => p.id === 'pg-h-invites')){
        const pg = (id, nom, fond, tr, els) => {
          const p = {id: 'pg-h-' + id, nom, fonds: [Object.assign({id: 'fd-h-' + id, nom: '', couleur: '#0b1513', image: ''}, fond)], elements: [], mises: {tel: {}, pc: {}}, transition: tr};
          els.forEach(([e, tel, pc], z) => { e.id = 'e-h-' + id + '-' + e.id; p.elements.push(e); p.mises.tel[e.id] = Object.assign({z}, tel); p.mises.pc[e.id] = Object.assign({z}, pc); });
          return p;
        };
        const k = j.pages.findIndex(p => p.id === 'pg-h-conteur');
        j.pages.splice(k >= 0 ? k + 1 : Math.min(3, j.pages.length), 0, normPage(pageInvites(pg)));
      }
      const ids = new Set(o.images.map(im => im.id));
      j.images = [...new Set((j.images || []).concat([...imagesPosees(j)]))].filter(id => ids.has(id));
    }
  }
  Projet.retoucher(o);   // V50 : dans le Jeu 2 de Luc, l'alarme au pavé de chiffres et « chacun sur son téléphone » (moteur/projet.js : la page « Les jeux » le fait aussi)
  if(!o.graines.includes('g-v79-noir') && (o.jeux || []).some(j => (j.pages || []).some(p => p.id === 'pg-m-noir'))){ o.graines.push('g-v79-noir');   /* V79 (Luc, 09/12 : « un téléphone a le témoignage de la personne numéro 1, un autre […] numéro 2 […] et ça soit une autre
     personne qui remplit les réponses ») : « Dans le noir » (Jeu 4) : « La réponse » (les vignettes) se montre ; réparti : la réponse sur le téléphone 1, les témoignages sur les 2, 3, 4 */
    (o.jeux || []).forEach(j => (j.pages || []).forEach(p => { if(p.id !== 'pg-m-noir' || !p.enigme || p.enigme.modele !== 'ordre') return; const X = p.enigme, b = (X.blocs || []).find(z => z.id === 'reponse');
      if(b && b.cache && b.neuf){ try{ montrerNeuf(p, 'reponse'); }catch(e){ b.cache = false; delete b.neuf; } }
      if(X.ordre && /^Tiens un témoignage appuyé/.test(X.ordre.aide || '')) X.ordre.aide = 'Chacun ses témoignages (🎙 pour les entendre) : racontez-les à celui qui a « La réponse ». Lui les range dans l’ordre.';
      const er = elBloc(p, 'reponse'); p.repart = Object.assign({'ordre.0': [2], 'ordre.1': [3], 'ordre.2': [4], 'ordre.3': [2], 'ordre.4': [3]}, er ? {[er.id]: [1]} : {}, p.repart || {}); })); }
  if(!o.graines.includes('g-v84-chat')){ o.graines.push('g-v84-chat');   // V84 : les 5 photos du chat : dans chaque « Le chat et le vase bleu », les cases encore vides (rien de ce que Luc a posé ne bouge)
    const SQ = (window.STOCK_ENIGMES || {})['q-ordre'], C = (SQ && SQ.enigme && SQ.enigme.ordre && SQ.enigme.ordre.liste) || [], M = new Map(C.filter(c => c.photo).map(c => [String(c.photoIdee || '').trim(), c.photo]));
    (o.jeux || []).forEach(j => (j.pages || []).forEach(p => { const R = p.enigme && p.enigme.ordre; if(!R || !Array.isArray(R.liste)) return;
      R.liste.forEach(e => { const id = M.get(String(e.photoIdee || '').trim()); if(id && !e.photo) e.photo = id; }); })); }
  if(!o.graines.includes('g-v80-noir') && (o.jeux || []).some(j => (j.pages || []).some(p => p.id === 'pg-m-noir' && p.repart))){ o.graines.push('g-v80-noir');   // V80 : ce qui n'était pas réparti (le titre, la photo, le texte…) : sur tous les téléphones
    (o.jeux || []).forEach(j => (j.pages || []).forEach(p => { if(p.id !== 'pg-m-noir' || !p.repart) return; ['tel', 'pc'].forEach(f => unitesR(p, f).forEach(u => { if(!placeR(p, u)) p.repart[u.cle] = [1, 2, 3, 4]; })); })); }
  return o;
}
function normChapitres(o){   // un parent disparu (ou une boucle) : au premier niveau ; une image dans un chapitre disparu : « À classer »
  const ids = new Set(o.chapitres.map(c => c.id));
  o.chapitres.forEach(c => { if(!ids.has(c.parent) || c.parent === c.id) c.parent = ''; });
  o.chapitres.forEach(c => { const vus = new Set([c.id]); for(let x = c; x && x.parent; x = o.chapitres.find(y => y.id === x.parent)){ if(vus.has(x.parent)){ c.parent = ''; break; } vus.add(x.parent); } });
  o.images.forEach(im => { if(im.chapitre && !ids.has(im.chapitre)) im.chapitre = ''; });
}
const REGLAGES = [
  ['heure', "L'heure", [['17h', '17 h'], ['18h', '18 h'], ['19h', '19 h'], ['nuit', 'Nuit']]],
  ['penombre', 'La pénombre', [['va-et-vient', 'Va et vient'], ['fixe', 'Ne bouge pas']]],
  ['nuages', 'Les nuages', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['brume', 'La brume', [['aucune', 'Aucune'], ['legere', 'Légère'], ['epaisse', 'Épaisse']]],
  ['hiboux', 'Les hiboux qui passent', [['aucun', 'Aucun'], ['quelques', 'Quelques-uns'], ['beaucoup', 'Beaucoup']]],
  ['perche', 'Le hibou sur la tour', [[true, 'Oui'], [false, 'Non']]]
];
// V29 : comment on quitte une page (le moteur les joue : « aucune » = d'un coup, comme avant)
const TRANSITIONS = [['aucune', 'Directe'], ['flou', 'Trouble'], ['fondu', 'Fondu enchaîné'], ['noir', 'Fondu au noir'], ['glisse', 'Glissement']];
const GALERIES = [['images', '🖼', 'Galerie photos'], ['persos', '🎭', 'Galerie des personnages'], ['voix', '🎙', 'Galerie des voix'], ['enigmes', '🗝', 'Galerie des énigmes'], ['tableaux', '🗂', 'Galerie des tableaux']];
const TYPES = {question: ['?', 'Question'], photo: ['📷', 'Photo'], fiche: ['▤', 'Fiche'], recap: ['✎', 'Carnet'], image: ['▣', 'Image'], video: ['▶', 'Vidéo'], titre: ['T', 'Titre'], texte: ['¶', 'Texte'], touche: ['◉', 'Touche'], bloc: ['🗝', 'Bloc'], espace: ['⇕', 'Espace']};   // V37 : un bloc d'énigme ; V43 : un espace
const DEF = {   // la place d'un nouvel élément, en % de l'écran ; la taille du texte pour un écran de 390 px (téléphone) ou 1280 px (ordinateur)
  image: {tel: {x: 5, y: 4, l: 90, h: 28}, pc: {x: 30, y: 8, l: 40, h: 42}},
  video: {tel: {x: 5, y: 4, l: 90, h: 28}, pc: {x: 30, y: 8, l: 40, h: 42}},   // V97 : une vidéo (un élément image dont le choix est une vidéo)
  titre: {tel: {x: 5, y: 35, l: 90, h: 7, taille: 40}, pc: {x: 10, y: 54, l: 80, h: 10, taille: 60}},
  texte: {tel: {x: 5, y: 44, l: 90, h: 9, taille: 16}, pc: {x: 20, y: 66, l: 60, h: 8, taille: 20}},
  touche: {tel: {x: 5, y: 56, l: 90, h: 6.5, taille: 18}, pc: {x: 38, y: 78, l: 24, h: 8, taille: 20}},
  bloc: {tel: {x: 4, y: 4, l: 92, h: 20, taille: 16}, pc: {x: 6, y: 6, l: 44, h: 30, taille: 16}},   // V37 : un bloc d'énigme (sa vraie place : dispositionEnigme)
  espace: {tel: {x: 0, y: 50, l: 100, h: 8}, pc: {x: 0, y: 50, l: 100, h: 10}},   // V43 : un espace (toute la largeur)
  question: {tel: {x: 5, y: 30, l: 90, h: 17, taille: 17}, pc: {x: 25, y: 28, l: 50, h: 18, taille: 20}},   // V94 : une question (son titre, l'encadré de la réponse)
  photo: {tel: {x: 15, y: 30, l: 70, h: 26, taille: 16}, pc: {x: 36, y: 22, l: 28, h: 42, taille: 18}},
  fiche: {tel: {x: 5, y: 30, l: 90, h: 20, taille: 16}, pc: {x: 20, y: 30, l: 60, h: 20, taille: 17}},   // V102 : une fiche dépliable du parcours (personnages, animal, pièces, cachettes)
  recap: {tel: {x: 5, y: 30, l: 90, h: 30, taille: 16}, pc: {x: 20, y: 30, l: 60, h: 30, taille: 17}}   // V102 : le carnet d'enquête (le récapitulatif)   // V94 : une demande photo (son texte, le carré de l'appareil)
};
const FONDS = ['#0b1513', '#000000', '#16213a', '#2b1d2e', '#33261a', '#e9e1d3'];
const COULEURS = ['#7cc4b0', '#e8b15a', '#d98a8a', '#9fa8e0', '#c9a6e0', '#a9c98a', '#e0c9a6'];
const FORMATS = {tel: [390, 844], pc: [1280, 800]};
const AUTRE = {tel: 'pc', pc: 'tel'}, NOM_FORMAT = {tel: 'téléphone', pc: 'ordinateur'};

let P = clone(DEFAUT), cle = '', VOIX = [], onglet = 'bienvenue', format = 'tel', mode = 'modifier', nTel = 1, telsCode = '';   // V75 : nTel : les téléphones de l'essai
const sel = {jeu: '', page: '', el: null, image: ''};
const apercuSrc = {}, vignettes = {};   // photos tout juste ajoutées (avant que le site soit à jour) ; vignettes des dessins
try{ cle = localStorage.getItem(K_CLE) || localStorage.getItem('valmont-atelier-cle') || ''; sel.jeu = localStorage.getItem(K_COURANT) || ''; }catch(e){}

function clone(o){ return JSON.parse(JSON.stringify(o)); }
const nouvelId = pre => pre + Date.now().toString(36) + Math.floor(Math.random()*1e4).toString(36);
const trouver = (liste, id) => (liste || []).find(x => x.id === id);
const tableau = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && x.id) : null;
const fondNouveau = () => ({id: nouvelId('fd'), nom: '', couleur: FONDS[0], image: '', vide: true});   // V57 : vide : pas encore choisi (sa case : « Choisir le fond »)
const pageVide = nom => ({id: nouvelId('pg'), nom, fonds: [fondNouveau()], elements: [], mises: {tel: {}, pc: {}}});

/* ---------- le fichier de l'atelier ---------- */
function normImage(x){   // V30 : son chapitre (im.chapitre), et les vidéos (le fichier, et son image d'attente : affiche)
  const chapitre = typeof x.chapitre === 'string' ? x.chapitre : '';
  const vg = typeof x.vignette === 'string' && x.vignette ? {vignette: x.vignette} : {};   // V31 : sa petite vignette (la liste, « Choisir »)
  if(x.type === 'photo') return Object.assign({id: x.id, nom: x.nom || 'Photo', type: 'photo', fichier: x.fichier || 'images/' + x.id + '.jpg', sha: x.sha || null, chapitre}, vg);
  if(x.type === 'video') return Object.assign({id: x.id, nom: x.nom || 'Vidéo', type: 'video', fichier: x.fichier || 'images/' + x.id + '.mp4', sha: x.sha || null,
                                 affiche: x.affiche || 'images/' + x.id + '.jpg', shaAffiche: x.shaAffiche || null, chapitre}, vg);
  if(x.type === 'son') return Object.assign({id: x.id, nom: x.nom || 'Son', type: 'son', fichier: x.fichier || 'images/' + x.id + '.m4a', sha: x.sha || null,   // V61 : une voix enregistrée
                                 duree: +x.duree > 0 ? Math.round(+x.duree*10)/10 : 0, chapitre}, vg);
  return {id: x.id, nom: x.nom || 'Dessin', type: 'dessin', base: x.base || 'manoir', reglages: Object.assign({}, REGLAGES_DEPART, x.reglages || {}), chapitre};
}
const TEMPS = ['apparition', 'delai', 'duree', 'sortie', 'sortieA', 'sortieDuree'];   // V21 : la Chronologie d'un fond
const tempsDe = x => { const r = {}; TEMPS.forEach(k => { if(x[k] !== undefined && x[k] !== null) r[k] = x[k]; }); return r; };
function normFond(x, d){   // un fond : {id, nom, couleur, image} ; celui de la V16 avait {tel: {couleur, image}, pc: {…}} : on prend le téléphone (l'image de l'ordinateur s'il n'en a pas)
  const t = x.tel && typeof x.tel === 'object' ? x.tel : x, c = x.pc && typeof x.pc === 'object' ? x.pc : {};
  const im = [t.image, c.image].find(v => typeof v === 'string' && v);
  return Object.assign(tempsDe(x), {id: x.id || nouvelId('fd'), nom: typeof x.nom === 'string' ? x.nom : '',
          couleur: /^#[0-9a-f]{3,8}$/i.test(t.couleur || '') ? t.couleur : d.couleur, image: im || (typeof t.image === 'string' ? '' : d.image)}, x.vide === true && !im ? {vide: true} : {},
          cadreDe(x.cadre), x.effet && typeof x.effet === 'object' && x.effet.type ? {effet: x.effet} : {},   // V66 : son effet visuel
          typeof x.montrer === 'string' && x.montrer.trim() ? {montrer: x.montrer} : {});   // V74 : ce qu'il doit montrer (gardé au rechargement)
}
/* V59 (le Jeu 3 : un dessin en paysage, sur le téléphone, ne montrait que son milieu : l'étagère du fournil n'y était plus) : le cadrage d'un fond, pour chaque
   version (où est le milieu de ce qu'on voit, en % de l'image : 0 = son bord gauche ou haut, 50 = son milieu) */
function cadreDe(c){
  const r = {}, n = v => Math.max(0, Math.min(100, Math.round(+v*10)/10));   // V63 : au dixième (la flèche tenue glisse en douceur)
  ['tel', 'pc'].forEach(f => { const v = c && typeof c === 'object' && c[f]; if(v && isFinite(v.x) && isFinite(v.y) && (+v.x !== 50 || +v.y !== 50)) r[f] = {x: n(v.x), y: n(v.y)}; });
  return Object.keys(r).length ? {cadre: r} : {};
}
function normPage(p){
  const m = p.mises || {}, d = {couleur: p.fond || FONDS[0], image: p.fondImage || ''};   // avant la V16 : un seul fond (p.fond, p.fondImage)
  let L = p.fonds;
  if(L && typeof L === 'object' && !Array.isArray(L)) L = [L];   // V16 : un seul fond
  L = (Array.isArray(L) ? L : []).filter(x => x && typeof x === 'object');
  if(!L.length) L = [{}];
  const q = {id: p.id || nouvelId('pg'), nom: p.nom || 'Tableau',
             fonds: L.map(x => normFond(x, d)),
             elements: tableau(p.elements) || [],
             mises: {tel: Object.assign({}, m.tel || {}), pc: Object.assign({}, m.pc || {})}};
  if(typeof p.ia === 'string' && p.ia) q.ia = p.ia;   // V86 : l'énigme de « Création de l'histoire » d'où vient la page
  const tr = p.transition;   // V29 : comment on quitte la page
  if(tr && typeof tr === 'object' && tr.type !== 'aucune' && TRANSITIONS.some(x => x[0] === tr.type)) q.transition = {type: tr.type, duree: Math.max(.5, Math.min(5, +tr.duree || 1.5))};
  if(tr && typeof tr === 'object' && tr.son) q.transition = Object.assign(q.transition || {type: 'aucune'}, {son: String(tr.son)});   // V63 : le son du passage (même sans transition)
  if(Array.isArray(p.sons)){ const S = p.sons.filter(x => x && typeof x === 'object').map(normSon); if(S.length) q.sons = S; }   // V63 : ses fonds sonores
  if(p.fin && typeof p.fin === 'object' && +p.fin.a > 0) q.fin = Object.assign({a: Math.max(.5, Math.min(600, +p.fin.a))}, typeof p.fin.vers === 'string' && p.fin.vers ? {vers: p.fin.vers} : {});   // V74 : il se ferme tout seul (gardé au rechargement)
  if(p.repart && typeof p.repart === 'object' && window.Enigmes && Enigmes.normRepart){ const r = Enigmes.normRepart(p.repart); if(Object.keys(r).length) q.repart = r; }   // V79 : ses éléments répartis entre les téléphones
  if(p.type === 'enigme'){ q.type = 'enigme'; q.enigme = window.Enigmes ? Enigmes.normaliser(p.enigme) : p.enigme; }   // V32 : une page énigme, ou de paramétrage
  else if(p.type === 'parametrage'){ q.type = 'parametrage'; q.parametrage = window.Enigmes ? Enigmes.normParam(p.parametrage) : p.parametrage; }
  else if(p.type === 'personnages'){ q.type = 'personnages'; q.personnages = window.Enigmes && Enigmes.normPersos ? Enigmes.normPersos(p.personnages) : p.personnages; }   // V41
  // V16 : une image « en fond, sur tout l'écran » devient le fond de sa version ; l'élément ne reste que là où il était une image ordinaire
  q.elements = q.elements.filter(e => {
    if(e.type !== 'image') return true;
    let plein = false;
    for(const f of ['tel', 'pc']){
      const x = q.mises[f][e.id]; if(!x || !x.plein) continue;
      const y = q.mises[f][e.id] = Object.assign({}, x); delete y.plein;
      if(e.cote) continue;
      plein = true; y.cache = true;
      if(!q.fonds[0].image) q.fonds[0].image = e.image;
    }
    if(!plein || ['tel', 'pc'].some(f => !(q.mises[f][e.id] || {}).cache)) return true;
    delete q.mises.tel[e.id]; delete q.mises.pc[e.id]; return false;
  });
  return assurerBlocs(q);
}
/* ---------- V37 (Luc, 06/12/2026 : « je ne peux pas déplacer les images dans les énigmes […] ce que je voulais, c'était de pouvoir déplacer les éléments,
   pouvoir aussi changer la police […] quand on crée l'énigme, pour la première fois, il y aurait la proposition ») : chaque bloc d'une énigme est un élément
   de la page ({type: 'bloc', bloc}) : on le déplace, l'agrandit, change sa police, ses lettres, sa couleur, sa taille. L'atelier les place d'abord comme avant
   (dispositionEnigme : une colonne sur le téléphone, deux sur l'ordinateur ; la page peut être plus haute que l'écran : elle défile) : ce n'est qu'une proposition. ---------- */
const idBloc = b => 'bloc-' + b;
const elBloc = (p, b) => (p && p.elements || []).find(e => e.type === 'bloc' && e.bloc === b) || null;
const blocsLibres = p => !!p && p.type === 'enigme' && (p.elements || []).some(e => e.type === 'bloc');
function dispositionEnigme(X, f){   // rend {id de l'élément : {x, y, l, h, z, taille}}, en % de l'écran (FORMATS)
  const [W, H] = FORMATS[f], pc = f === 'pc', GAP = pc ? 16 : 12, r = {}, P = X.personnages || [], plan = X.modele === 'plan';
  const lignes = (t, cpl) => String(t || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length/Math.max(8, cpl))), 0);
  const haut = (id, w) => {   // la hauteur du bloc, en px, pour un écran de W px de large
    const cw = w - 12;
    if(id === 'titre'){ const fs = pc ? 48 : 34; return Math.round(14 + lignes(X.titre, cw/(fs*.45))*fs*1.08); }
    if(id === 'photo') return Math.round(pc ? Math.min(w*9/16, H*.5) : w*.8);   // la photo entière, sans rien couper (le moteur : contain)
    const VS = k => window.Enigmes && Enigmes.versions ? Enigmes.versions(X, k).map(o => o.v) : [];   // V68 : toutes les versions du bloc
    if(id === 'texte'){ const T = VS('texte').filter(v => v.texte.trim()); return T.length > 1 ? T.reduce((n, v) => n + 16 + lignes(v.texte, cw/9.2)*25, 0) : 16 + lignes(X.texte, cw/9.2)*25; }
    if(id === 'son') return 64 + 50*(Math.ceil(Math.max(1, VS('son').length)/(pc ? 4 : 2)) - 1);   // V67 : la bande sonore (sa touche) ; la vidéo, en 16:9 ; V68 : une touche par bande sonore
    if(id === 'video') return Math.round(pc ? Math.min(w*9/16, H*.5) : w*9/16);
    if(id === 'regles') return 76 + lignes(X.regles.texte, (cw - 34)/9.2)*25;
    if(id === 'heures') return 56;
    if(id === 'pieges') return 16 + lignes(X.pieges ? X.pieges.annonce : '', cw/9.2)*24;   // V73 : l'annonce des pièges
    if(id === 'plan') return Math.round(Math.min(cw, pc ? 560 : cw)*.78);   // V39 : le plan seul (les pions et les messages ont leur bloc)
    if(id === 'pions') return Math.round(Math.min(120, Math.max(64, cw*.22)));
    if(id === 'etat') return 56;
    if(id === 'temoignages') return 37 + 44 + 10 + 34 + (P.some(p => p.photo) ? 228 : 0) + 44 + Math.max(1, ...P.map(p => lignes(p.dit, (cw - 34)/10)))*29 + 12;
    if(id === 'carnet') return 37 + 36*((X.heures || []).length + 1) + 100;
    if(id === 'cartes'){ const par = Math.max(2, Math.floor((cw + 10)/138)), w1 = (cw - (par - 1)*10)/par, SC = window.Enigmes ? Enigmes.versions(X, 'cartes').map(V => V.v) : [X.cartes];   // V47 ; V70 : chaque série
      return Math.round(SC.reduce((h0, C, i) => { const tx = Math.max(0, ...C.liste.map(c => c.texte.trim() ? lignes(c.texte, w1/7.2) : 0));
        return h0 + (i ? 32 : 0) + (C.titre.trim() ? 40 : 0) + (C.aide.trim() ? 34 : 0) + Math.ceil(C.liste.length/par)*(w1 + 34 + tx*18 + 22) + 6; }, 0)); }
    if(id === 'ordre'){ const R = X.ordre, tete = (R.titre.trim() ? 40 : 0) + 34, pied = R.sorte !== 'puzzle' && X.blocs.some(z => z.id === 'reponse' && !z.cache) ? 24 : 90;   // V69 : avec « La réponse », sans la touche
      if(R.sorte === 'puzzle') return Math.round(tete + Math.min(cw, 680)*9/16 + 8);
      if(R.sorte === 'textes') return Math.round(tete + R.liste.reduce((n, e) => n + 24 + 18 + lignes(e.texte, (cw - 110)/8)*21 + 10, 0) + pied);
      const par = Math.max(1, Math.floor((cw + 10)/160)), w1 = (cw - (par - 1)*10)/par, tx = Math.max(1, ...R.liste.map(e => lignes(e.texte, w1/7.6)));
      return Math.round(tete + Math.ceil(R.liste.length/par)*(w1*9/16 + 16 + tx*20 + 16) + pied); }
    if(id === 'grille'){ const g = X.grille, w = Math.min(cw, g.cols*(pc ? 78 : 66) + 8);   // V48 : le plateau, sa phrase d'aide, sa touche
      return Math.round((g.titre.trim() ? 40 : 0) + 14 + Math.max(lignes(g.aide, cw/8.4), lignes('x'.repeat(95), cw/8.4))*21 + 22 + w*g.rangs/g.cols + (g.sorte === 'ronde' ? 68 + 176 + 76 : 12 + (g.regles && g.regles.on ? 118 : 0) + (g.but === 'sortie' ? 30 : 0))); }   // V71 : la tête du gardien, les flèches
    if(id === 'reponse'){ if(X.modele === 'ordre') return hautRepO(X, w);   // V69
      const rang = L => Math.max(1, Math.ceil(L.reduce((n, t) => n + 56 + String(t).length*8.5, 0)/(cw - 32)));
      if(X.modele === 'cartes'){ const SC = window.Enigmes ? Enigmes.versions(X, 'cartes').map(V => V.v) : [X.cartes];   // V47 ; V70 : une réponse par série
        return SC.reduce((h0, C) => h0 + 64 + rang(C.liste.map(c => c.nom))*54 + 70, 0) + (SC.length - 1)*12 + (SC.length > 1 ? 30 : 0); }
      if(!plan){ const cl = X.reponse.clavier; return cl === 'chiffres' ? 470 : cl === 'lettres' ? 190 + Math.ceil(26/Math.max(1, Math.floor((cw - 32)/42)))*48 : 140; }
      return 64 + (X.reponse.aide ? lignes(X.reponse.aide, (cw - 34)/9.2)*25 : 0) + 34 + rang(P.map(p => p.nom))*54 + 34 + rang(X.heures)*54 + 70; }
    if(id === 'indices') return 66;
    return 80;
  };
  const pose = (b, x, y, w, h) => { r[idBloc(b.id)] = Object.assign({x: +(x/W*100).toFixed(1), y: +(y/H*100).toFixed(1), l: +(w/W*100).toFixed(1), h: +(h/H*100).toFixed(1), z: 0, taille: 16}, b.id === 'grille' ? {align: 'center'} : {}); };   // V48 : le plateau et sa touche, au centre
  const VV = k => window.Enigmes && Enigmes.versions ? Enigmes.versions(X, k).map(o => o.v) : [];   // V68 : plein si une de ses versions l'est
  const plein = b => b.id === 'photo' ? !!X.photo || VV('photo').some(v => v.photo) : b.id === 'texte' ? VV('texte').some(v => v.texte.trim()) || !!X.texte.trim() : b.id === 'indices' ? X.indices.some(t => t.trim())
    : b.id === 'son' ? VV('son').some(v => v.texte.trim() || v.enreg) || !!(X.son.texte.trim() || X.son.enreg) : b.id === 'video' ? VV('video').some(v => v.video) || !!X.video.video : true;   // V67
  const L = X.blocs.filter(b => !b.cache && (plein(b) || b.id === 'photo')).concat(X.blocs.filter(b => b.cache || (!plein(b) && b.id !== 'photo')));   // cachés ou vides : à la suite, s'ils viennent un jour ; V39 : la photo garde sa place sous le titre, même vide
  let y = pc ? 24 : 16;
  if(!pc){ const x = W*.04, w = W*.92; L.forEach(b => { const h = haut(b.id, w); pose(b, x, y, w, h); y += h + GAP; }); return r; }
  const M = (W - 1120)/2, CW = (1120 - 28)/2;
  let run = [];
  const vider = () => {
    if(!run.length) return;
    const g = run.filter(b => b.pc === 'gauche'), d = run.filter(b => b.pc === 'droite');
    if(g.length && d.length){ let yg = y, yd = y;
      g.forEach(b => { const h = haut(b.id, CW); pose(b, M, yg, CW, h); yg += h + GAP; });
      d.forEach(b => { const h = haut(b.id, CW); pose(b, M + CW + 28, yd, CW, h); yd += h + GAP; });
      y = Math.max(yg, yd); }
    else run.forEach(b => { const h = haut(b.id, 1120); pose(b, M, y, 1120, h); y += h + GAP; });
    run = [];
  };
  L.forEach(b => { if(b.pc !== 'large') run.push(b); else { vider(); const h = haut(b.id, 1120); pose(b, M, y, 1120, h); y += h + GAP; } });
  vider();
  return r;
}
/* V99 (Luc : « il y a un tronc commun entre les tableaux et les énigmes […] plus d'éléments texte, photo, vidéo à part pour l'énigme, puisque ce sont les éléments
   communs de la page ») : le titre, la photo, le texte, la bande sonore, la vidéo d'une énigme deviennent des éléments de la page (Titres, Images, Textes, Sons, Vidéos),
   à la même place, avec leur écriture (police, couleur, gras, taille), leur voix, leur téléphone (Répartir) ; une fois, en mémoire (gardé au prochain changement) */
const Q_TRONC0 = ['titre', 'photo', 'texte', 'son', 'video'];
function migrerTronc(p){
  const X = p && p.enigme; if(!X || !Array.isArray(X.blocs) || !Array.isArray(p.elements)) return false;
  p.mises = p.mises || {tel: {}, pc: {}}; const RQ = p.repart && typeof p.repart === 'object' ? p.repart : {}, P = X.plus || {}, fait = X.tronc = Array.isArray(X.tronc) ? X.tronc : [];
  let D = null; const dispo = (f, id) => { if(!D) D = {tel: dispositionEnigme(Object.assign({}, X, {blocs: X.blocs.map(b => Object.assign({}, b, {cache: false}))}), 'tel'),
    pc: dispositionEnigme(Object.assign({}, X, {blocs: X.blocs.map(b => Object.assign({}, b, {cache: false}))}), 'pc')}; return D[f][idBloc(id)] || {x: 4, y: 3, l: 92, h: 8, z: 0, taille: 16}; };
  const poser = (b, L) => { const eb = p.elements.find(e => e.type === 'bloc' && e.bloc === b.id), n = Math.max(1, L.length);
    const N = L.map((o, k) => { const e = Object.assign({id: nouvelId('e')}, o.e, {de: b.id + '.' + k}), z = eb && eb.zones && o.zone && eb.zones[o.zone];
      if(z && e.type === 'texte'){ if(z.police) e.police = z.police; if(z.couleur) e.couleur = z.couleur; if(typeof z.gras === 'boolean') e.gras = z.gras; if(typeof z.italique === 'boolean') e.italique = z.italique; }
      ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; const m = (eb && p.mises[f][eb.id]) || dispo(f, b.id), h = (+m.h || 10)/n;
        p.mises[f][e.id] = Object.assign({}, m, {y: +((+m.y || 0) + h*k).toFixed(1), h: +h.toFixed(1)}, e.type === 'texte' ? {taille: z && +z.taille ? +z.taille : o.taille || 16} : {}, e.type === 'texte' && z && z.align ? {align: z.align} : {}); });
      const LR = RQ[o.cle] || (eb && RQ[eb.id]); if(Array.isArray(LR) && LR.length){ p.repart = RQ; RQ[e.id] = LR.slice(); } return e; });   // son téléphone (Répartir) le suit
    L.forEach(o => { delete RQ[o.cle]; }); if(eb) delete RQ[eb.id]; if(p.repart && !Object.keys(p.repart).length) delete p.repart;
    const i0 = eb ? p.elements.indexOf(eb) : p.elements.length; p.elements.splice(i0, eb ? 1 : 0, ...N); if(eb) ['tel', 'pc'].forEach(f => { if(p.mises[f]) delete p.mises[f][eb.id]; }); return N.length; };
  const plein = t => typeof t === 'string' && t.trim();
  const premiere = !X.troncV99; let neuf = false;
  X.blocs.forEach(b => { if(!Q_TRONC0.includes(b.id)) return; const vu = premiere ? !b.cache : true; b.cache = true;
    if(p.elements.some(e => (e.de || '').startsWith(b.id + '.'))){ if(!fait.includes(b.id)) fait.push(b.id); return; }   // déjà fait : l'énigme choisie de nouveau remplit les mêmes éléments (syncTronc)
    if(fait.includes(b.id) || !vu){ const eb = p.elements.find(e => e.type === 'bloc' && e.bloc === b.id); if(eb){ p.elements.splice(p.elements.indexOf(eb), 1); ['tel', 'pc'].forEach(f => { if(p.mises[f]) delete p.mises[f][eb.id]; }); } if(!vu && !fait.includes(b.id)) fait.push(b.id); return; }
    let n = 0;
    if(b.id === 'titre') n = poser(b, plein(X.titre) ? [{e: {type: 'texte', style: 'titre', texte: X.titre}, cle: 'titre.0', zone: 'titre', taille: 26}] : []);
    else if(b.id === 'texte') n = poser(b, [{texte: X.texte, voix: X.texteVoix, enreg: X.texteEnreg}].concat(P.texte || []).map((t, k) => ({t, k})).filter(o => plein(o.t.texte))
      .map(o => ({e: Object.assign({type: 'texte', style: 'normal', texte: o.t.texte}, o.t.voix ? {voix: o.t.voix} : {}, o.t.enreg ? {enreg: o.t.enreg} : {}), cle: 'texte.' + o.k, zone: o.k ? 'plus.texte.' + (o.k - 1) + '.texte' : 'texte', taille: 16})));
    else if(b.id === 'photo'){ const L = [{photo: X.photo, idee: X.photoIdee}].concat(P.photo || []).map((t, k) => ({t, k})).filter(o => o.t.photo || plein(o.t.idee));   // une photo pas encore faite : ce qu'elle doit montrer
      n = poser(b, (L.length ? L : [{t: {}, k: 0}]).map(o => ({e: Object.assign({type: 'image', image: o.t.photo || ''}, plein(o.t.idee) ? {montrer: o.t.idee} : {}), cle: 'photo.' + o.k}))); }   // montrée et vide : sa place, « à faire »
    else if(b.id === 'video') n = poser(b, [X.video || {}].concat(P.video || []).map((t, k) => ({t, k})).filter(o => o.t.video).map(o => ({e: Object.assign({type: 'image', image: o.t.video, son: true}, !o.k && X.envoi ? {envoi: JSON.parse(JSON.stringify(X.envoi))} : {}), cle: 'video.' + o.k})));   // ses touches (Réécouter, Envoyer vers), « La vidéo reçue »
    else if(b.id === 'son'){ const L = [X.son || {}].concat(P.son || []).map((t, k) => ({t, k}));   // la bande sonore : un enregistrement, un son de la page ; un texte lu, un texte de la page (sa voix)
      L.filter(o => o.t.enreg && !plein(o.t.texte)).forEach(o => { p.sons = Array.isArray(p.sons) ? p.sons : []; p.sons.push({id: nouvelId('sn'), son: o.t.enreg}); n++; });
      n += poser(b, L.filter(o => plein(o.t.texte)).map(o => ({e: Object.assign({type: 'texte', style: 'normal', texte: o.t.texte}, o.t.voix ? {voix: o.t.voix} : {}, o.t.enreg ? {enreg: o.t.enreg} : {}), cle: 'son.' + o.k, zone: o.k ? 'plus.son.' + (o.k - 1) + '.texte' : 'son.texte', taille: 16}))); }
    if(n){ fait.push(b.id); neuf = true; }   // vide : l’énigme choisie plus tard le remplira
  });
  syncTronc(p); X.troncV99 = true; return neuf;
}
function syncTronc(p){   // V99 : ce que l'IA a écrit (le titre, le texte, la photo) va dans les éléments qui viennent de l'énigme
  const X = p && p.enigme; if(!X) return; const P = X.plus || {};
  (p.elements || []).forEach(e => { const m = /^(titre|texte|photo)\.(\d+)$/.exec(e.de || ''); if(!m) return; const k = +m[2];
    if(m[1] === 'titre' && X.titre) e.texte = X.titre;
    else if(m[1] === 'texte'){ const t = k ? (P.texte || [])[k - 1] : {texte: X.texte}; if(t && t.texte) e.texte = t.texte; }
    else if(m[1] === 'photo'){ const t = k ? (P.photo || [])[k - 1] : {photo: X.photo}; if(t && t.photo) e.image = t.photo; } });
}
function assurerBlocs(p){ const r = assurerBlocs0(p); if(p && p.type === 'enigme' && p.enigme){ migrerTronc(p); assurerToucheIndice(p); } return r; }
/* V101 (Luc : « Après la touche Un indice, pour moi c'était juste une touche. Tu l'as mise dans un cadre […] il faut juste une touche ») : « Un indice ? » devient une touche de la page
   (fonction : demander un indice), à la place et avec l'allure qu'elle avait (sa zone V98, ou l'allure du bloc) ; la zone des indices s'en va. Une fois (X.toucheI) */
const sansBlocQ = (p, b) => b === 'pieges' || (b === 'indices' && (p.elements || []).some(e => e.type === 'touche' && e.fonction && e.fonction.type === 'indice'));   // V101
function assurerToucheIndice(p, force){
  const X = p && p.enigme; if(!X || p.type !== 'enigme' || !Array.isArray(p.elements)) return false;
  const deja = p.elements.find(e => e.type === 'touche' && e.fonction && e.fonction.type === 'indice'), F = X.fenP && X.fenP.zones;
  if(deja || (X.toucheI && !force)){ if(F && F.indices){ delete F.indices; return true; } return false; }
  const b = (X.blocs || []).find(z => z.id === 'indices'); if(!b || (!X.indices.length && !force)) return false;
  const eb = elBloc(p, 'indices'), W = F && F.indices, t0 = W && (W.elements || []).find(e => e.role === 'indice'), al = eb && eb.zones ? eb.zones.indiceBouton || {} : {};
  const e = {id: nouvelId('e'), type: 'touche', texte: (t0 && t0.texte) || X.indiceBouton || 'Un indice ?', fonction: {type: 'indice'}, style: 'contour'};
  if(t0) ['style', 'police', 'couleur', 'encre', 'gras', 'italique', 'image', 'imageTexte', 'bord', 'taille'].forEach(k => { if(t0[k] !== undefined) e[k] = t0[k]; });
  else { if(typeof al.gras === 'boolean') e.gras = al.gras; if(al.italique) e.italique = true; if(al.police) e.police = al.police; if(al.couleur) e.encre = al.couleur; if(al.fond){ e.couleur = al.fond; e.style = 'plein'; } }
  p.mises = p.mises || {tel: {}, pc: {}};
  ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; const mb = (eb && p.mises[f][eb.id]) || {x: 4, y: 80, l: 92, h: 12}, mt = t0 && ((W.mises || {})[f] || {})[t0.id], r = v => +(+v).toFixed(1);
    const bx = +mb.x || 0, by = +mb.y || 0, bl = +mb.l || 92, bh = +mb.h || 12;
    p.mises[f][e.id] = mt ? {x: r(bx + (+mt.x || 0)*bl/100), y: r(by + (+mt.y || 0)*bh/100), l: r((+mt.l || 60)*bl/100), h: r((+mt.h || 60)*bh/100), z: 0, taille: +mt.taille || 16}
      : (() => { const l = Math.min(bl, f === 'pc' ? 30 : 60), h = f === 'pc' ? 6 : 6.5; return {x: r(bx + (bl - l)/2), y: r(Math.max(by, by + bh - h - .5)), l: r(l), h, z: 0, taille: f === 'pc' ? 17 : 16}; })(); });
  const i0 = eb ? p.elements.indexOf(eb) + 1 : p.elements.length; p.elements.splice(i0, 0, e);
  if(F && F.indices) delete F.indices; X.toucheI = true; return true;
}
function assurerBlocs0(p){   // chaque bloc de l'énigme a son élément (ceux qui manquent : à leur place proposée) ; une page d'avant la V37 est convertie une fois
  if(p && p.type === 'parametrage') return assurerParam(p);   // V38
  if(p && p.type === 'personnages') return assurerPersos(p, null);   // V41 (sans le jeu : rien n'est retiré)
  if(!p || p.type !== 'enigme' || !window.Enigmes || !Array.isArray(p.elements)) return p;
  const X = p.enigme = Enigmes.normaliser(p.enigme), vus = new Set();
  p.elements = p.elements.filter(e => e.type !== 'bloc' || (X.blocs.some(b => b.id === e.bloc) && !vus.has(e.bloc) && vus.add(e.bloc)));
  const manque = X.blocs.filter(b => !vus.has(b.id) && !(X.troncV99 && Q_TRONC0.includes(b.id))); if(!manque.length) return p;
  const D = {tel: dispositionEnigme(X, 'tel'), pc: dispositionEnigme(X, 'pc')};
  const ePlan = p.elements.find(e => e.type === 'bloc' && e.bloc === 'plan');
  if(ePlan && manque.some(b => b.id === 'pions')) ['tel', 'pc'].forEach(f => {   // V39 (Luc : « j'aurais voulu juste agrandir le plan ») : une page d'avant : le bas du cadre du plan
    remonterPhoto(p, X, f);
    const mp = p.mises[f] && p.mises[f][ePlan.id]; if(!mp) return;
    const [W, H] = FORMATS[f], hp = mp.h/100*H, y0 = mp.y/100*H, g = 8, hb = Math.round(Math.min(Math.max(64, hp*.16), 110)), he = Math.round(Math.min(Math.max(40, hp*.08), 60));
    const nh = Math.max(hp*.4, hp - hb - he - 2*g), pc = v => +(v/H*100).toFixed(1);
    D[f][idBloc('pions')] = {x: mp.x, y: pc(y0 + nh + g), l: mp.l, h: pc(hb), z: mp.z || 0, taille: 16};
    D[f][idBloc('etat')] = {x: mp.x, y: pc(y0 + nh + g + hb + g), l: mp.l, h: pc(he), z: mp.z || 0, taille: mp.taille || 16};
    mp.h = pc(nh);
  });
  manque.forEach(b => { let id = idBloc(b.id); while(p.elements.some(e => e.id === id)) id += '-';
    p.elements.push({id, type: 'bloc', bloc: b.id});
    ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; p.mises[f][id] = Object.assign({}, D[f][idBloc(b.id)]); }); });
  return p;
}
/* V67 : la bande sonore ou la vidéo, remplie (ou montrée) pour la première fois : elle se montre sous le texte (sinon la photo, le titre), à sa largeur ;
   ce qui est dessous descend d'autant, sur le téléphone et l'ordinateur (comme un espace qu'on insère). Ensuite, elle est à Luc. */
const hautRepO = (X, w) => X.reponse.mode === 'numeros' ? 470 : Math.round(70 + Math.ceil(X.ordre.liste.length/Math.max(1, Math.floor((w - 24)/94)))*(w < 500 ? 84 : 96) + 86);   // V69 : la réponse d'un ordre (le pavé, ou les vignettes)
function montrerNeuf(p, id){
  const X = p && p.enigme, b = X && X.blocs.find(z => z.id === id); if(!b || !b.neuf) return false;
  delete b.neuf; b.cache = false;
  const e = elBloc(p, id); if(!e) return true;
  const avant = id === 'pieges' ? ['pieges', 'grille', 'cartes', 'ordre', 'video', 'son', 'texte', 'photo', 'titre'] : ['ordre', 'video', 'son', 'texte', 'photo', 'titre'], ref = avant.slice(avant.indexOf(id) + 1)   /* V73 : les pièges : sous ce qui se joue */.map(r => X.blocs.find(z => z.id === r)).find(z => z && !z.cache && elBloc(p, z.id));
  ['tel', 'pc'].forEach(f => {
    const [W, H] = FORMATS[f], M = p.mises[f] = p.mises[f] || {}, mr = ref && M[elBloc(p, ref.id).id], g = (f === 'pc' ? 16 : 12)/H*100, m0 = M[e.id] || {};
    const l = mr ? +mr.l : f === 'pc' ? +(1120/W*100).toFixed(1) : 92, x = mr ? +mr.x : +((100 - l)/2).toFixed(1), wpx = l/100*W;
    const h = +((id === 'son' ? 64 : id === 'pieges' ? 16 + Math.ceil(X.pieges.annonce.length*9.2/Math.max(100, wpx - 12))*24 : id === 'reponse' ? hautRepO(X, wpx) : Math.min(wpx*9/16, H*(f === 'pc' ? .5 : .45)))/H*100).toFixed(1), y = mr ? +(+mr.y + +mr.h + g).toFixed(1) : 2;
    pousser(p, f, y, +(h + g).toFixed(1), e.id);
    M[e.id] = Object.assign({}, m0, {x, y, l, h, z: m0.z || 0, taille: m0.taille || 16, cache: false});
  });
  return true;
}
/* V77 (Luc, 09/12 : « Quand je touche et que je réenlève tout, ça ne redevient pas en barré ce chapitre ») : la bande sonore, la vidéo, les pièges
   redevenus vides se cachent de nouveau (l'œil barré), et ce qui était descendu pour eux remonte d'autant : comme au départ. */
function videNeuf(X, id){
  const L = k => [X[k]].concat(((X.plus || {})[k]) || []).filter(Boolean);
  if(id === 'son') return L('son').every(v => !String(v.texte || '').trim() && !v.enreg);
  if(id === 'video') return L('video').every(v => !String(v.texte || '').trim() && !v.video);
  if(id === 'pieges') return !Object.values(X.pieges || {}).some(z => z && typeof z === 'object' && z.on);
  return false;
}
function cacherNeuf(p, id){
  const X = p && p.enigme, b = X && X.blocs.find(z => z.id === id); if(!b || b.neuf || !videNeuf(X, id)) return false;
  const e = elBloc(p, id);
  if(e && !b.cache) ['tel', 'pc'].forEach(f => { const m = (p.mises[f] || {})[e.id]; if(!m || m.cache) return;
    const g = (f === 'pc' ? 16 : 12)/FORMATS[f][1]*100; pousser(p, f, +m.y + +m.h, -(+m.h + g), e.id); });
  b.cache = true; b.neuf = true;
  return true;
}
function remonterPhoto(p, X, f){   // V39, une fois (page d'avant) : une photo rangée tout en bas revient sous le titre ; ce qui est dessous descend d'autant
  const M = p.mises[f] || {}, eb = b => p.elements.find(e => e.type === 'bloc' && e.bloc === b), eP = eb('photo'), eT = eb('titre');
  const mP = eP && M[eP.id], mT = eT && M[eT.id], bP = X.blocs.find(b => b.id === 'photo'), bT = X.blocs.find(b => b.id === 'titre');
  if(!mP || !mT || !bP || bP.cache || !bT || bT.cache) return;
  const autres = p.elements.filter(e => e.type === 'bloc' && e !== eP && !((X.blocs.find(b => b.id === e.bloc) || {}).cache)).map(e => M[e.id]).filter(Boolean);
  if(!autres.length || !autres.every(m => m.y < mP.y)) return;   // la photo n'est pas la dernière : Luc l'a placée, on n'y touche pas
  const [, H] = FORMATS[f], g = (f === 'pc' ? 16 : 12)/H*100, ny = +(mT.y + mT.h + g).toFixed(1), dh = mP.h + g;
  p.elements.forEach(e => { const m = M[e.id]; if(m && e !== eP && m.y >= ny - .05) m.y = +(m.y + dh).toFixed(1); });
  mP.y = ny; mP.x = mT.x;
}
function remettreDisposition(p){   // « Remettre la disposition proposée » : sur le téléphone et l'ordinateur, d'après ce qu'il y a maintenant dans l'énigme
  if(p.type === 'personnages'){ const X = Enigmes.normPersos(p.personnages), bl = p.elements.filter(e => e.type === 'bloc');   // V41 : ses blocs et ce que la page avait proposé (titre, touches…)
    ['tel', 'pc'].forEach(f => { const D = dispositionPersos(X.vue, bl.length, f), M = p.mises[f] = p.mises[f] || {};
      bl.forEach((e, k) => { const d = X.vue === 'un' ? D[e.bloc] : D['f:' + k]; if(d) M[e.id] = Object.assign({z: 1}, d); });
      p.elements.forEach(e => { if(e.pp && D[e.pp]) M[e.id] = Object.assign({z: (M[e.id] || {}).z || 0}, D[e.pp]); }); }); return; }
  if(p.type === 'parametrage'){ const X = Enigmes.normParam(p.parametrage);   // V38 : ses blocs (son titre et son texte sont à Luc)
    ['tel', 'pc'].forEach(f => { const D = dispositionParam(X, f); p.mises[f] = p.mises[f] || {}; p.elements.filter(e => e.type === 'bloc').forEach(e => { if(D[e.bloc]) p.mises[f][e.id] = Object.assign({}, D[e.bloc]); }); }); return; }
  const X = p.enigme = Enigmes.normaliser(p.enigme);
  ['tel', 'pc'].forEach(f => { const D = dispositionEnigme(X, f); p.mises[f] = p.mises[f] || {}; p.elements.filter(e => e.type === 'bloc').forEach(e => { if(D[idBloc(e.bloc)]) p.mises[f][e.id] = Object.assign({}, D[idBloc(e.bloc)]); }); });
}
/* ---------- V38 (Luc : « je regrette que ça ne soit pas modifiable et que les éléments soient fermés […] le texte les enquêteurs […] je ne peux pas la déplacer
   dans la page ») : la page de paramétrage, comme l'énigme. Son titre et son texte deviennent un titre et un texte de la page ; ses autres parties
   (le nombre de joueurs, les prénoms, le texte avant la touche, la touche) sont des blocs libres, placés d'abord à une place proposée. ---------- */
function dispositionParam(X, f){   // rend {bloc ou 'titre' / 'texte' : {x, y, l, h, z, taille, align}}, en % de l'écran (FORMATS)
  const pc = f === 'pc', H = FORMATS[f][1], n = Math.max(1, Math.min(X.maxi, pc ? 4 : 3)), carte = 92 + (X.telephones ? 70 : 0) + 10;
  const hj = +((pc ? Math.ceil(n/2) : n)*carte/H*100).toFixed(1), r1 = v => +v.toFixed(1);
  const he = r1((pc ? 52 : 76)/H*100), hq = r1(150/H*100), hv = r1((pc ? 52 : 76)/H*100);   // V84 : « Les vidéos », sous les joueurs   // V58 : la question « Chacun joue… » et le QR code ont leur bloc
  if(pc){ const ye = 42, yj = r1(ye + he + .5), yv = r1(yj + hj + 1), yq = r1(yv + hv + 1.5);
    return {titre: {x: 10, y: 7, l: 80, h: 9, taille: 56, align: 'center'}, texte: {x: 15, y: 17, l: 70, h: 5, taille: 20, align: 'center'},
            nombre: {x: 30, y: 25, l: 40, h: 16, z: 0, taille: 16, align: 'center'}, ensemble: {x: 20, y: ye, l: 60, h: he, z: 0, taille: 16}, joueurs: {x: 20, y: yj, l: 60, h: hj, z: 0, taille: 16}, videos: {x: 20, y: yv, l: 60, h: hv, z: 0, taille: 16},
            qr: {x: 20, y: yq, l: 36, h: hq, z: 0, taille: 16}, bouton: {x: 57.5, y: r1(yq + (hq - 8)/2), l: 22.5, h: 8, z: 0, taille: 16}}; }
  const ye = 34, yj = r1(ye + he + .5), yv = r1(yj + hj + 1), yq = r1(yv + hv + 1);
  return {titre: {x: 5, y: 3.5, l: 90, h: 6, taille: 34, align: 'center'}, texte: {x: 6, y: 10, l: 88, h: 6, taille: 16, align: 'center'},
          nombre: {x: 4, y: 17, l: 92, h: 16, z: 0, taille: 16, align: 'center'}, ensemble: {x: 4, y: ye, l: 92, h: he, z: 0, taille: 16}, joueurs: {x: 4, y: yj, l: 92, h: hj, z: 0, taille: 16}, videos: {x: 4, y: yv, l: 92, h: hv, z: 0, taille: 16},
          qr: {x: 4, y: yq, l: 92, h: hq, z: 0, taille: 16}, bouton: {x: 4, y: r1(yq + hq + 1), l: 92, h: 6.5, z: 0, taille: 16}};
}
/* V97 (Luc : « une zone de texte dans la zone de la vidéo […] la vidéo, c'est simplement l'image que je veux. Je ne veux pas de texte qui n'apparaît qu'avec la vidéo […]
   je préfère travailler le texte depuis l'onglet Textes ») : plus de texte attaché à une vidéo. Ce qui y était écrit (une vidéo de la page : videoTexte ; la vidéo d'une énigme
   et ses versions : video.texte) devient, une fois, un texte de la page, posé juste sous la vidéo : rien de ce que Luc a écrit ne se perd */
function texteSousVideo(p, src, t){
  const id = nouvelId('e'); p.elements.push({id, type: 'texte', style: 'normal', texte: t});
  ['tel', 'pc'].forEach(f => { p.mises = p.mises || {}; p.mises[f] = p.mises[f] || {}; const m = src && p.mises[f][src.id], d = DEF.texte[f];
    p.mises[f][id] = m ? {x: +m.x || 0, y: Math.min(94, (+m.y || 0) + (+m.h || 20) + 1), l: +m.l || d.l, h: d.h, z: (+m.z || 0) + 1, taille: d.taille, align: 'center'} : Object.assign({z: 0}, d); });
}
function assurerVideoTexte(p){
  if(!p || !Array.isArray(p.elements)) return false; let fait = false;
  p.elements.slice().forEach(e => { if(e.type === 'image' && typeof e.videoTexte === 'string'){ if(e.videoTexte.trim()) texteSousVideo(p, e, e.videoTexte.trim()); delete e.videoTexte; fait = true; } });
  const X = p.type === 'enigme' && p.enigme, E = QE();
  if(X && E && E.versions){ const L = [X.video].concat((X.plus && X.plus.video) || []).filter(v => v && typeof v.texte === 'string' && v.texte.trim());
    if(L.length){ const b = elBloc(p, 'video'); L.forEach(v => { texteSousVideo(p, b, v.texte.trim()); v.texte = ''; }); fait = true; } }
  return fait;
}
function assurerParam(p){   // chaque partie de la page de paramétrage a son bloc ; une page d'avant la V38 est convertie une fois
  const E = window.Enigmes; if(!p || p.type !== 'parametrage' || !E || !E.PBLOCS || !Array.isArray(p.elements)) return p;
  const X = p.parametrage = E.normParam(p.parametrage), vus = new Set();
  const eAv = p.elements.find(e => e.type === 'bloc' && e.bloc === 'avant');   // V40 (Luc : « ce texte avant la touche ne sert à rien ») : écrit, il devient un texte de la page, à sa place
  if(eAv && X.avant.trim()){ const id = nouvelId('e'); p.elements.push({id, type: 'texte', style: 'normal', texte: X.avant});
    ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; const m = p.mises[f][eAv.id]; if(m) p.mises[f][id] = {x: m.x, y: m.y, l: m.l, h: m.h, z: m.z || 0, taille: Math.round((+m.taille || 16)*(f === 'pc' ? 1.25 : 1)), align: m.align || 'center'}; }); }
  if(eAv){ X.avant = ''; ['tel', 'pc'].forEach(f => { if(p.mises[f]) delete p.mises[f][eAv.id]; }); }
  p.elements = p.elements.filter(e => e.type !== 'bloc' || (E.PBLOCS.includes(e.bloc) && !vus.has(e.bloc) && vus.add(e.bloc)));
  const manque = E.PBLOCS.filter(b => !vus.has(b)); if(!manque.length) return p;
  const D = {tel: dispositionParam(X, 'tel'), pc: dispositionParam(X, 'pc')};
  const poser = (id, k) => ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; p.mises[f][id] = Object.assign({}, D[f][k]); });
  if(!vus.size){   // la première fois : le titre et le texte d'avant deviennent un titre et un texte de la page (Luc : les déplacer, les centrer)
    if(X.titre.trim()){ const id = nouvelId('e'); p.elements.push({id, type: 'texte', style: 'titre', texte: X.titre, police: 'elegante'}); poser(id, 'titre'); }
    if(X.texte.trim()){ const id = nouvelId('e'); p.elements.push({id, type: 'texte', style: 'normal', texte: X.texte}); poser(id, 'texte'); }
    X.titre = ''; X.texte = '';
  }
  const J = p.elements.find(e => e.type === 'bloc' && e.bloc === 'joueurs');
  manque.forEach(b => { let id = idBloc(b); while(p.elements.some(e => e.id === id)) id += '-';
    const e = {id, type: 'bloc', bloc: b};
    if(!J || (b !== 'ensemble' && b !== 'qr' && b !== 'videos')){ p.elements.push(e); poser(id, b); return; }
    /* V58 (Luc : « le QR code, j'aurais voulu le déplacer un peu par rapport aux autres, aux 6 fiches ») : une page d'avant : la question (en haut des prénoms)
       et le QR code (dessous) deviennent des blocs, là où ils étaient ; ce qui était sous les prénoms descend d'autant (le QR code le poussait déjà) */
    ['police', 'couleur', 'gras', 'italique', 'souligne', 'souligneCouleur', 'barre', 'surligne'].concat(b === 'ensemble' ? ['parties'] : []).forEach(k => { if(J[k] !== undefined) e[k] = clone(J[k]); });
    const k0 = p.elements.indexOf(J); p.elements.splice(b === 'ensemble' ? k0 : k0 + 1, 0, e);
    ['tel', 'pc'].forEach(f => {
      const M = p.mises[f] = p.mises[f] || {}; if(!M[J.id]){ M[id] = Object.assign({}, D[f][b]); return; }
      const j = M[J.id] = Object.assign({}, M[J.id]);   // une copie : une autre copie de la page garde les siennes
      const H = FORMATS[f][1], k = (+j.taille || 16)/16, r1 = v => +(+v).toFixed(1), m = {x: +j.x, l: +j.l, z: +j.z || 0, taille: +j.taille || 16};
      if(j.align) m.align = j.align; if(j.cache) m.cache = true;
      if(b === 'ensemble'){ const he = r1((f === 'pc' ? 52 : 76)*k/H*100); M[id] = Object.assign(m, {y: +j.y, h: he}); j.y = r1(+j.y + he); j.h = Math.max(3, r1(+j.h - he)); return; }
      const hq = r1((b === 'videos' ? (f === 'pc' ? 52 : 76) : 150)*k/H*100), bas = r1(+j.y + +j.h);   // V84 : « Les vidéos » aussi, sous les joueurs
      p.elements.forEach(x => { if(x.id === id || x.id === J.id) return; const q = M[x.id]; if(!q || (q.plein && x.type === 'image')) return;
        if(+q.y >= bas - .3 && +q.x < +j.x + +j.l && +q.x + +q.l > +j.x) M[x.id] = Object.assign({}, q, {y: r1(+q.y + hq)}); });
      M[id] = Object.assign(m, {y: bas, h: hq});
    });
  });
  return p;
}
let fondSel = '';   // le fond ouvert dans l'onglet Fond
const fondCourant = p => { if(!Array.isArray(p.fonds) || !p.fonds.length) p.fonds = [fondNouveau()]; return trouver(p.fonds, fondSel) || p.fonds[0]; };
const imagesDuFond = p => (Array.isArray(p.fonds) ? p.fonds : []).filter(x => x && x.image).map(x => ({type: 'image', image: x.image}));
const imagesEnigme = p => p.type === 'enigme' && window.Enigmes ? Enigmes.images(p.enigme).map(id => ({type: 'image', image: id})) : [];   // V32 : la photo, le plan, les personnages
const imagesPersos = (p, j) => p.type === 'personnages' && j ? (j.personnages || []).map(id => trouver(P.personnages, id)).filter(Boolean)   // V41 : la photo de près, le pion, la vidéo de chacun
  .flatMap(f => ['photo', 'pion', 'video', 'enreg'].map(k => f[k])).filter(Boolean).map(id => ({type: 'image', image: id})) : [];   // V61 : son histoire enregistrée
const imagesTouches = p => (p.elements || []).filter(e => e.type === 'touche' && !e.cote && e.fonction && e.fonction.type === 'video' && e.fonction.video).map(e => ({type: 'image', image: e.fonction.video}))
  .concat((p.elements || []).filter(e => e.type === 'touche' && !e.cote && e.clic && !/^[ae]:/.test(e.clic)).map(e => ({type: 'image', image: e.clic})))   // V66 : le son d'une touche (un son de la galerie)   // V41 : « Montrer une vidéo »
  .concat((p.elements || []).filter(e => e.type === 'touche' && !e.cote && e.fonction && e.fonction.type === 'son' && e.fonction.enreg).map(e => ({type: 'image', image: e.fonction.enreg})))   // V67 : sa bande son enregistrée
  .concat((p.elements || []).filter(e => e.type === 'touche' && !e.cote && e.image).map(e => ({type: 'image', image: e.image})));   // V67 : une touche avec une image
const imagesVoix = p => (p.elements || []).filter(e => e.type === 'texte' && !e.cote && e.enreg).map(e => ({type: 'image', image: e.enreg}));   // V61 : la voix enregistrée d'un texte
const imagesSons = p => (p.sons || []).map(x => x && x.son).concat([(p.transition || {}).son]).filter(v => v && !/^[ae]:/.test(v)).map(id => ({type: 'image', image: id}));   // V63 : ses fonds sonores, le son du passage
const imagesPage = (p, j) => imagesEnigme(p).concat(imagesPersos(p, j), imagesTouches(p), imagesVoix(p), imagesSons(p));
function imagesPosees(j){   // V31 : les images posées sur les pages d'un jeu (fonds compris ; pages et éléments mis de côté aussi)
  const s = new Set();
  (j.pages || []).concat(j.cote || []).forEach(p => imagesDuFond(p).concat(p.elements || [], imagesPage(p, j)).forEach(e => { if(e.type === 'image' && e.image) s.add(e.image); }));
  return s;
}
function lierImages(o){   // V31 : une image posée sur une page entre toute seule dans la sélection de son jeu (j.images)
  const ids = new Set(o.images.map(im => im.id));
  (o.jeux || []).forEach(j => { if(!Array.isArray(j.images)) j.images = []; imagesPosees(j).forEach(id => { if(ids.has(id) && !j.images.includes(id)) j.images.push(id); }); });
}
function completer(p){ const o = semer(completer0(p)); (o.jeux || []).forEach(j => j.pages.concat(j.cote || []).forEach(assurerBlocs)); return o; }   // V37 : les énigmes semées ont aussi leurs blocs libres   // V20 : avec les énigmes de départ (sans changer la date : rien à envoyer pour elles seules)
function completer0(p){
  const o = clone(DEFAUT);
  if(!p || typeof p !== 'object') return o;
  // les anciens ateliers (V8 et avant) contenaient l'essai « L'Héritage Valmont » : on n'en reprend rien
  if(p.format !== 3) return o;
  o.enregistre = p.enregistre || null; o.modifie = p.modifie || null; o.idees = typeof p.idees === 'string' ? p.idees : '';
  o.images = (tableau(p.images) || o.images).map(normImage);
  o.chapitres = (tableau(p.chapitres) || []).map(c => ({id: c.id, nom: typeof c.nom === 'string' ? c.nom : 'Chapitre', parent: typeof c.parent === 'string' ? c.parent : ''}));
  normChapitres(o);
  o.personnages = tableau(p.personnages) || [];
  o.enigmes = tableau(p.enigmes) || [];
  o.ideesJeux = tableau(p.ideesJeux) || [];
  o.dossiersJeux = (tableau(p.dossiersJeux) || []).filter(d => d && d.id).map(d => ({id: String(d.id), nom: String(d.nom || 'Dossier')}));   // V102 : les dossiers des jeux (le classement)
  o.utilisateurs = (tableau(p.utilisateurs) || []).map(normUtil);   // V86 : les jeux personnalisés
  o.graines = Array.isArray(p.graines) ? p.graines.filter(x => typeof x === 'string') : [];
  o.tableaux = (tableau(p.tableaux) || []).filter(t => t && t.page).map(t => ({id: t.id || nouvelId('t'), nom: t.nom || 'Tableau', depuis: t.depuis || '', page: normPage(t.page)}));
  o.voix = Object.assign({retenues: []}, p.voix || {}); if(!Array.isArray(o.voix.retenues)) o.voix.retenues = [];
  const idsIm = new Set(o.images.map(im => im.id));   // V31 : la sélection d'images de chaque jeu (j.images)
  const normJeu = j => {
    const pages = (tableau(j.pages) || []).map(normPage);
    return {id: j.id, nom: j.nom || 'Jeu', personnages: Array.isArray(j.personnages) ? j.personnages.slice() : [], enigmes: Array.isArray(j.enigmes) ? j.enigmes.slice() : [], images: Array.isArray(j.images) ? [...new Set(j.images.filter(x => idsIm.has(x)))] : [],
            adresse: j.adresse || null, enLigne: j.enLigne || null, pages: pages.length ? pages : [pageVide('Accueil')],
            cote: (tableau(j.cote) || []).map(normPage),
            concept: typeof j.concept === 'string' ? j.concept : '', chapitre: typeof j.chapitre === 'string' ? j.chapitre : '', joueurs: Math.max(1, Math.round(+j.joueurs || 1)), prix: j.prix === 'payant' ? 'payant' : 'gratuit',
            ambiance: typeof j.ambiance === 'string' ? j.ambiance : '', ambianceTexte: typeof j.ambianceTexte === 'string' ? j.ambianceTexte : '', objectif: typeof j.objectif === 'string' ? j.objectif : '',   // V86 : son concept
            ...(j.histoireIA ? {histoireIA: j.histoireIA} : {}),   // V86 : « Création de l'histoire »
            ...(j.repart ? {repart: normRegl(j.repart)} : {}),   // V79 : les règles de répartition entre les téléphones
            ...(j.parcours && typeof j.parcours === 'object' ? {parcours: j.parcours} : {}), ...(j.ecran && typeof j.ecran === 'object' ? {ecran: j.ecran} : {}),   // V102 : l'écran commun (non joueur)
   // V102 : le parcours du jeu personnalisé (son style, ses textes, son lien)
            ...(j.classe && typeof j.classe === 'object' ? {classe: j.classe} : {}), ...(j.cree ? {cree: j.cree} : {}), ...(j.maj ? {maj: j.maj} : {}),   // V102 : le classement des jeux
            ...(Array.isArray(j.gens) ? {gens: j.gens} : {}), ...(j.origine && typeof j.origine === 'object' ? {origine: j.origine} : {})};   // V102 : les personnages du jeu (photos) ; d'où vient le jeu   // V79 : les règles de répartition entre les téléphones
  };
  o.jeux = (tableau(p.jeux) || []).map(normJeu);
  o.perso = p.perso && typeof p.perso === 'object' ? normJeu(Object.assign({}, window.Parcours ? Parcours.migrer(p.perso) : p.perso, {id: PERSO_ID, nom: 'Création d’un jeu personnalisé'})) : null;   // V94
  o.corbeille = (tableau(p.corbeille) || []).filter(x => x && x.jeu).map(x => ({quand: x.quand || null, jeu: normJeu(x.jeu)}));   // les jeux supprimés (V13)
  lierImages(o);
  return o;
}
const PERSO_ID = 'j-perso';   // V94 : la création d'un jeu personnalisé (le questionnaire de l'utilisateur), construite comme un jeu
const jeuCourant = () => trouver(P.jeux, sel.jeu) || (sel.jeu === PERSO_ID ? persoJeu() : null);
const estPerso = j => !!j && j.id === PERSO_ID;
const toutes = j => j.pages.concat(j.cote || []);   // les pages du jeu, puis celles mises de côté
const pageReelle = () => { const j = jeuCourant(); return j ? (trouver(toutes(j), sel.page) || j.pages[0]) : null; };
const pageCourante = () => { if(FENW){ const W = fenWDe(FENW); if(W) return W; FENW = null; } return pageReelle(); };   // V97 : une fenêtre ouverte : c'est elle qu'on fait
const elCourant = () => { const p = pageCourante(); return p && sel.el ? trouver(p.elements, sel.el) || null : null; };
function verifierSelection(){
  if(sel.jeu && sel.jeu !== PERSO_ID && !trouver(P.jeux, sel.jeu)) sel.jeu = '';
  const j = jeuCourant();
  if(!j){ sel.page = ''; sel.el = null; }
  else {
    if(!trouver(toutes(j), sel.page)) sel.page = j.pages[0].id;
    if(sel.el && !trouver(pageCourante().elements, sel.el)) sel.el = null;
  }
  if(!trouver(P.images, sel.image)) sel.image = (P.images[0] || {}).id || '';
  try{ localStorage.setItem(K_COURANT, sel.jeu); }catch(e){}
}
const estVideo = e => { if(e.type !== 'image') return false; const im = e.image && trouver(P.images, e.image); return im ? im.type === 'video' : !!e.video; };   // V97 : une vidéo de la galerie (ou une vidéo pas encore choisie)
const genre = e => e.type === 'texte' ? (e.style === 'titre' ? 'titre' : 'texte') : estVideo(e) ? 'video' : e.type;
function mise(p, f, id){
  p.mises[f] = p.mises[f] || {};
  if(!p.mises[f][id]){ const e = trouver(p.elements, id); p.mises[f][id] = Object.assign({z: 0}, DEF[e ? genre(e) : 'texte'][f]); }
  return p.mises[f][id];
}
const zDe = (p, f, e) => { const m = mise(p, f, e.id); return (m.plein && e.type === 'image' ? 0 : 1000) + (+m.z || 0); };
const parOrdre = (p, f) => p.elements.slice().sort((a, b) => zDe(p, f, b) - zDe(p, f, a));

/* ---------- un jeu, tel que le moteur le montre ---------- */
const extDe = im => (/\.png$/i.test(im.fichier || '') ? '.png' : '.jpg');   // V36 : les figurines gardent leur fond transparent
function resoudre(j, enLigne){ return Projet.resoudre(P, j, enLigne, apercuSrc); }   // V45 : le calcul est dans moteur/projet.js (la page « Les jeux » s'en sert aussi)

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
  else { e.className = ''; e.textContent = ''; e.title = ''; }   // V25 (Luc : « Enregistré ✓ […] ça met un doute ») : rien quand tout va bien ; le travail se garde tout seul, à chaque changement
}
const sansDates = o => JSON.stringify(Object.assign({}, o, {modifie: undefined, enregistre: undefined}));
const temps = o => o ? (Date.parse(o.modifie || o.enregistre || '') || 0) : -1;
let charge = false;   // vrai quand le travail gardé a été lu : avant, on n'écrit rien nulle part
function garderIci(){ if(!charge) return false; try{ localStorage.setItem(K_BROUILLON, JSON.stringify(P)); return true; }catch(e){ etat('Cet appareil n\'a plus de place pour garder ton travail.', 'err'); return false; } }
const lireVu = () => { try{ return localStorage.getItem(K_VU) || ''; }catch(e){ return ''; } };   // le dernier travail envoyé (ou repris) sur le site par cet appareil
const marquerVu = m => { try{ localStorage.setItem(K_VU, m || ''); }catch(e){} };
let tApp = 0, dernier = '';
function changer(direct){
  if(!charge) return;   // l'atelier n'a pas encore lu ton travail : surtout ne rien écrire par-dessus
  lierImages(P);   // V31 : une image posée sur une page entre dans la sélection de son jeu
  const s = sansDates(P);
  if(s !== dernier){   // un vrai changement : gardé tout de suite sur l'appareil, puis envoyé sur le site
    dernier = s; P.modifie = new Date().toISOString();
    { const jc = sel.jeu && P.jeux.find(x => x.id === sel.jeu); if(jc){ jc.maj = P.modifie; if(!jc.cree) jc.cree = P.modifie; dernier = sansDates(P); } }   // V102 : le classement (par modification, par création)
    garderIci(); clearTimeout(tNote); tNote = setTimeout(noter, 700); majAnnuler(); prevoirEnvoi(); montrerEtat(); copieDuJour();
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
  const j = jeuCourant(), W = j && FENW && FENW.cle !== 'sous' ? fenWDe(FENW) : null;   // V98 : une énigme rajoutée : la page elle-même (elle y est jouée)
  if(W){ const pz = W.zone ? trouver(toutes(j), FENW.pid) : null, eb = pz && elBloc(pz, FENW.k), bz = eb ? {tel: zoneVue(mise(pz, 'tel', eb.id)), pc: zoneVue(mise(pz, 'pc', eb.id))} : null;   // V98 : une zone : la taille de son bloc, au milieu de l'écran (sa place se règle sur la page)
    const jj = Object.assign({}, j, {pages: j.pages.concat([Object.assign({}, W, {sous: FENW.pid, n: FENW.cle === 'indice' ? FENW.k + 1 : 0}, bz ? {boite: bz} : {})])});   // V97 : la fenêtre ouverte, une page de plus dans l'aperçu
    m.appliquer(Object.assign(resoudre(jj), {id: j.id})); if(m.page() !== W.id) m.montrer(W.id); }
  else { m.appliquer(j ? Object.assign(resoudre(j), {id: j.id}) : {pages: []});   // V58 : son id (le QR code mène à ce jeu)
  if(j && m.page() !== sel.page) m.montrer(sel.page); }
  if(envTOuv && envTOuv.indexOf('el~') === 0) envTVoir();   // V97 : les touches de l'envoi, sur la vidéo
  m.choisir(mode === 'modifier' ? sel.el : null);
  if(mode === 'repartir'){ repAutres(); if(!$('reglesR').hidden) rendreReglesR(); } majCompteR();   // V79 : les téléphones suivent ; V80 : le compteur, le rouge
}
function brancher(){
  const m = M();
  if(!m || !m.edition){ setTimeout(brancher, 80); return; }
  m.format(format); m.edition(mode === 'modifier'); cadrer();
  m.quandInterieur = (id, w) => { const p = pageCourante(); if(!p) return; const mI = mise(p, format, id);   // V88 : la photo glissée dans son cadre (tenue, dans l'aperçu)
    mI.ix = w.ix; mI.iy = w.iy; if(mI.ix === 50) delete mI.ix; if(mI.iy === 50) delete mI.iy; changer(true);
    const eI = trouver(p.elements, id); if(eI && eI.type === 'bloc') rendreQ(p); else rendreFiche(); };
  m.quandChange = (id, patch) => { const p = pageCourante(); if(!p) return; const eE = trouver(p.elements, id), mE = mise(p, format, id);
    if(eE && eE.type === 'espace'){ patch = Object.assign({}, patch); if('h' in patch) pousser(p, format, +mE.y + +mE.h, +patch.h - +mE.h, id); patch.x = 0; patch.l = 100; }   // V43 : un espace plus haut pousse ce qui est dessous ; toujours toute la largeur
    Object.assign(mE, patch); if(eE && eE.type === 'bloc' && /^f-/.test(eE.bloc) && ('l' in patch || 'h' in patch)) synchroFiches(p, eE);   // V54 : toutes les cartes ont la taille de la fiche type
    if(eE && eE.type === 'bloc' && /^f-/.test(eE.bloc) && ('l' in patch || 'h' in patch)) rangerCartes(p, eE);   // V84 : les autres cartes se rangent
    changer(true); rendreFiche(); const e = trouver(p.elements, id); if(e && e.type === 'bloc'){ if(famille === 'enigme') rendreQ(p); else if(famille === 'param') rendreParam(p); else if(famille === 'persos') rendrePersosPage(p); } };
  m.quandOrdre = (id, avant) => { const p = pageCourante(); if(!p || !estPerso(jeuCourant())) return;   // V102 : en colonne, glisser un élément change son ordre (les deux formats)
    const L = p.elements.slice().sort((a, b) => (+mise(p, format, a.id).y || 0) - (+mise(p, format, b.id).y || 0)).filter(x => x.id !== id), e = trouver(p.elements, id); if(!e) return;
    const k = avant ? L.findIndex(x => x.id === avant) : -1; L.splice(k < 0 ? L.length : k, 0, e);
    L.forEach((x, i) => ['tel', 'pc'].forEach(f => { mise(p, f, x.id).y = i*6; })); changer(true); rendreCalques(); };
  m.quandSelection = id => { sel.el = id; if(id) ficheOuverte = true; if(id && famille === 'chrono') chrOuvert = id; if(onglet !== 'page') choisirOnglet('page'); else { rendreCalques(); rendreFiche(); }
    const p = pageCourante(), e = p && id ? trouver(p.elements, id) : null;
    if(e && e.type === 'bloc'){ const r = $(panneauBlocs(p)).querySelector('.q-ligne.ouvert'); if(p.type === 'personnages') voirPerso(); if(r) r.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'}); } };   // V37 : un bloc touché dans l'aperçu : son dossier
  brancherFenP(m);   // V97
  m.quandPage = id => { if(FENW){ const W = fenWDe(FENW); if(W && W.id === id) return; FENW = null; } sel.page = id; sel.el = null; rendreCote(); rendrePanneau(); if(mode === 'essayer'){ majNTel(); if(document.querySelectorAll('#boite .cadre.autre').length + 1 !== telsVus() && !partieNoms) telsPoser(); } };
  m.quandMsg = (pid, k, part, pos) => {   // V86 : la fenêtre « trouvé » / « mauvaise réponse » glissée dans l'aperçu (part : son titre, son texte, sa touche)
    const j = jeuCourant(), pg = j && j.pages.find(x => x.id === pid), X = pg && pg.enigme, Mx = X && X.messages && X.messages[k]; if(!Mx) return;
    if(part) Mx.parts = Object.assign({}, Mx.parts, {[part]: pos}); else Mx.pos = pos;
    changer(); if(famille === 'enigme' && pageCourante() === pg){ rendreQ(pg); setTimeout(() => montrerMsg({k, i: 0}, true), 60); }   // « ⊙ Remettre au centre » apparaît
    etat(part ? 'Déplacé dans la fenêtre (« Remettre au centre » pour revenir)' : 'La fenêtre est déplacée (« Remettre au centre » pour revenir)', 'info'); };
  m.quandFen = (pid, cle, id, pos) => {   // V95 : un élément de « La fenêtre » glissé dans l'aperçu (pos) ou touché (son dossier s'ouvre)
    const p = pageCourante(); if(!p || p.id !== pid) return; const c = fenCible(cle), e = c && c.F.els.find(x => x.id === id); if(!e) return;
    if(pos){ e.x = pos.x; e.y = pos.y; } fenFam[cle] = e.type; fenOuv[cle] = id; if(/^i\d+$/.test(cle)) indOuv = +cle.slice(1);
    if(pos) etat('Déplacé dans la fenêtre', 'info'); fenRefaire(c); };
  m.quandNoms = x => {   // V84 : le téléphone 1 a validé les noms : à plusieurs, les autres téléphones arrivent, avec ces prénoms
    if(mode !== 'essayer' || !x || x.ensemble !== 'chacun') return; const N = Math.max(1, Math.min(4, new Set((x.joueurs || []).map(z => +z.tel || 1)).size)); if(N < 2) return;
    if(nTel < 2) return;   // V84 : « Essayer » seul : un seul téléphone, même à plusieurs joueurs
    partieNoms = x; nTel = Math.min(nTel, N); setTimeout(() => { majNTel(); if(nTel > 1 && format !== 'tel') choisirFormat('tel'); telsPoser(); }, 900); };
  m.quandTexte = (id, t, fini) => {   // le texte écrit directement dans l'aperçu
    const p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
    e.texte = t; changer(false);
    const f = $('fTexte') || $('fEcrit'); if(f && sel.el === id && document.activeElement !== f) f.value = t;   // le dossier suit ce qu'on écrit dans l'aperçu
    rendreCalques();
    if(fini) changer(true);
  };
  m.quandMenu = (id, x, y) => { const r = jeu.getBoundingClientRect(), k = r.width/(jeu.offsetWidth || 1); menuElement(id, r.left + x*k, r.top + y*k); };
  m.quandStyle = (id, quoi) => { const p = pageCourante(), e = p && trouver(p.elements, id); if(e){ basculer(e, quoi); rendreFiche(); } };
  m.quandBloc = id => {   // V32 : un bloc de l'énigme touché dans l'aperçu : son dossier s'ouvre à droite
    const p = pageCourante(); if(!p || !p.type || onglet !== 'page') return;
    if(p.type === 'enigme'){ if(qOuvert === 'plan' && id !== 'plan') finSolution(); if(qOuvert !== id) qPhoto = ''; qOuvert = id; famille = 'enigme'; } else famille = 'param';
    rendreCalques(); const r = $('pgEnigme').querySelector('.q-ligne.ouvert'); if(r) r.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'});
  };
  m.quandCarte = (part, w) => {   // V54 : dans l'aperçu, une partie de la carte déplacée, agrandie, la photo cadrée : la fiche type
    const p = pageCourante(); if(!p || p.type !== 'personnages' || !w) return;
    typeChange(p, (c, L, f) => { const v = Object.assign({}, L[part], c[part] || {}); if(f === format) Object.assign(v, w); else ['cx', 'cy', 'zoom'].forEach(k => { if(w[k] !== undefined) v[k] = w[k]; }); c[part] = v; });
    changer(true); montrerPartie(p, part);
  };
  m.quandPartie = (id, part) => { const p = pageCourante(); if(!p || p.type !== 'personnages') return; sel.el = id; montrerPartie(p, part); };
  m.quandSolution = s => {   // V32 : la vraie position de chacun, placée sur le plan de l'aperçu
    const p = qPagePlan(); if(!p) return; p.enigme.solution = s; changer(false);
    const n = QE().manque(QE().normaliser(p.enigme)), e = $('qSolEtat'); if(e){ e.textContent = n ? 'Il manque ' + n + ' place' + (n > 1 ? 's' : '') + ' dans la solution.' : 'La solution est complète ✓'; e.classList.toggle('ok', !n); }
  };
  try{ brancherAideApercu(jeu.contentWindow); }catch(er){}
  try{ const w = jeu.contentWindow; w.addEventListener('pointerdown', fermerCtx, true); w.addEventListener('keydown', ev => { if(ev.key === 'Escape'){ fermerCtx(); if(mode === 'essayer') choisirMode('modifier'); } else if(!(m.ecrit && m.ecrit()) && !champ(ev.target)){ if(toucheSuppr(ev, true) && $('menuCtx').hidden){ if(supprimerParTouche()) ev.preventDefault(); } else toucheAnnuler(ev); } }); }catch(er){}   // V56 : Suppr (ou ⌫) dans l'aperçu
  appliquer();
}
jeu.addEventListener('load', brancher);
function cadrer(){
  const [w, h] = FORMATS[format], b = $('boite').getBoundingClientRect(), n = telsVus() + (mode === 'repartir' && document.querySelector('#boite .ecran-r') ? 1 : 0);   // V75 : n téléphones côte à côte, leur nom au-dessus ; V102 : et l'écran commun
  const pcR = mode === 'repartir' && format === 'pc', k1 = pcR ? Math.max(.05, Math.min((b.width - 20 - 5*16)/5/w, (b.height - 20 - 2*26 - 8)/2/h, 1)) : 0;   // V79
  const k0 = pcR ? Math.min(2*k1, (b.height - 46)/h) : Math.max(.1, Math.min((b.width - 20 - (n - 1)*16)/n/w, (b.height - 20 - (n > 1 ? 26 : 0))/h, 1));
  [[$('cadre'), jeu]].concat([...document.querySelectorAll('#boite .cadre.autre')].map(c => [c, c.querySelector('iframe')])).forEach(([c, f]) => { const k = c.id === 'cadre' || !pcR ? k0 : k1;
    c.style.width = Math.floor(w*k) + 'px'; c.style.height = Math.floor(h*k) + 'px'; c.classList.toggle('pc', format === 'pc');
    f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = 'scale(' + k + ')';
    try{ const m = f.contentWindow && f.contentWindow.Jeu; if(m && m.echelle) m.echelle(k); }catch(e){}
  });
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
    const vide = !!el.dataset.vide && !opts.some(x => x[0] === cur);   // V57 : rien de choisi : sa phrase en gris, en italique
    const o = vide ? null : opts.find(x => x[0] === cur) || opts[0]; if(o) cur = o[0];
    btn.firstChild.textContent = vide ? el.dataset.vide : o ? o[1] : ''; btn.classList.toggle('liste-vide', vide);
    menu.innerHTML = opts.map(([v, t, n]) => v[0] === '#' ? `<div class="liste-sec" role="presentation">${esc(t)}</div>`   // V64 : un titre de section (rien à choisir)
      : `<button type="button" role="option" data-v="${esc(v)}" aria-selected="${v === cur}">${esc(t)}${n ? '<br><small>' + esc(n) + '</small>' : ''}</button>`).join('');
  };
  el._close = () => { menu.hidden = true; el.classList.remove('ouverte'); btn.setAttribute('aria-expanded', 'false'); };
  btn.onclick = () => {
    const ouvrir = menu.hidden;
    document.querySelectorAll('.liste.ouverte').forEach(l => l._close());
    if(!ouvrir) return;
    menu.hidden = false; el.classList.add('ouverte'); btn.setAttribute('aria-expanded', 'true');
    placerListe(el); const c = menu.querySelector('[aria-selected="true"]'); if(c) menu.scrollTop = Math.max(0, c.offsetTop - menu.clientHeight/2 + c.offsetHeight/2);
  };
  menu.onclick = e => { const b = e.target.closest('[data-v]'); if(!b) return; const ch = b.dataset.v !== cur; cur = b.dataset.v; dessiner(); el._close(); btn.focus(); if(ch) quand(cur); };
  dessiner();
}
/* V57 (Luc, 08/12 : « Si je le développe, moi ce que je m'attends, c'est que tout reste à sa place, excepté qu'il y a un truc qui s'ouvre par-dessus […] Inutile de faire déplacer
   toute la page. Et de faire scintiller, c'est très gênant à la vue » ; « je veux pareil pour tous les éléments où on ouvre un développé ») : une liste s'ouvre par-dessus, sous sa case
   (au-dessus s'il n'y a pas la place) ; rien ne bouge, rien ne défile */
function placerListe(el){
  const b = el.querySelector(':scope > .liste-btn'), m = el.querySelector(':scope > .liste-menu'); if(!b || !m || m.hidden) return;
  const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight;
  m.style.maxHeight = ''; m.style.width = Math.min(W - 12, Math.max(r.width, 180)) + 'px';
  const bas = H - r.bottom - 10, haut = r.top - 10, h0 = m.scrollHeight + 2, dessous = bas >= Math.min(h0, 240) || bas >= haut;
  const mh = Math.max(110, Math.min(dessous ? bas : haut, 420)), h = Math.min(h0, mh), w = m.offsetWidth;
  m.style.maxHeight = mh + 'px';
  m.style.top = (dessous ? r.bottom + 3 : r.top - 3 - h) + 'px';
  m.style.left = Math.max(6, Math.min(W - w - 6, r.left)) + 'px';
}
addEventListener('scroll', e => document.querySelectorAll('.liste.ouverte').forEach(l => { if(!(e.target && e.target.nodeType === 1 && l.contains(e.target))) placerListe(l); }), {capture: true, passive: true});
addEventListener('resize', () => document.querySelectorAll('.liste.ouverte').forEach(l => l._close()));
document.addEventListener('click', e => document.querySelectorAll('.liste.ouverte').forEach(l => { if(!l.contains(e.target)) l._close(); }));
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  const dO = document.querySelector('.dd.ouverte'); if(dO){ fermerDD(); const b = dO.querySelector('.dd-btn'); if(b) b.focus(); return; }   // V56
  if(!$('menuCtx').hidden){ fermerCtx(); return; }
  if(!$('confVoile').hidden){ fermerConf(); return; }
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
function pas(el, lire, ecrire, {mini, maxi, saut, unite, fleches}){   // valeur ▲▼ (V56 : partout, les petites flèches discrètes ; fleches: false : −  valeur  +)
  const fl = fleches !== false;
  el.classList.add('pas'); el.classList.toggle('fleches', fl);
  el.innerHTML = fl ? `<output></output><span class="pas-fl"><button type="button" aria-label="Plus">▲</button><button type="button" aria-label="Moins">▼</button></span>`
                    : `<button type="button" aria-label="Moins">−</button><output></output><button type="button" aria-label="Plus">+</button>`;
  const out = el.querySelector('output'), maj = () => { out.textContent = String(Math.round(lire()*10)/10).replace('.', ',') + (unite || ''); };
  const moins = el.querySelector('[aria-label=Moins]'), plus = el.querySelector('[aria-label=Plus]');
  const un = k => { ecrire(Math.max(mini, Math.min(maxi, Math.round((lire() + k*saut)*10)/10))); maj(); };
  moins.onclick = e => { if(!e.detail) un(-1); };   // au clavier (Entrée, Espace) ; à la souris, au doigt : en la tenant (V63)
  plus.onclick = e => { if(!e.detail) un(1); };
  [[moins, -1], [plus, 1]].forEach(([b, k]) => b.addEventListener('pointerdown', ev => { let r = 0;   // V63 : un pas tout de suite ; tenue, la flèche en refait, régulièrement
    tenir(ev, b, {pas: 1, vitesse: 8, bouger: d => { r += d; while(r > .999){ r -= 1; un(k); } }, fin(){}}); }));
  maj();
}
/* V63 (Luc, 08/12 : « Les déplacements sont trop d'un coup et trop grands. Il faudrait avoir plusieurs étapes de déplacement. Et limite, quand on garde appuyé,
   c'est un déplacement qui se fait fluide et régulier, qui permettrait de s'interrompre ») : une flèche qu'on tient (souris, doigt) : un petit pas tout de suite,
   puis, après un instant, un glissement régulier (o.vitesse par seconde) jusqu'à ce qu'on la lâche. o.bouger(d) reçoit chaque morceau ; o.fin() garde le résultat.
   Le clic qui suit (souris, doigt : e.detail) ne compte pas ; au clavier, le clic fait un petit pas. */
const TENIR = 350;
function tenir(ev, b, o){
  if(ev.button > 0 || !b || b.disabled) return false;
  ev.preventDefault();
  try{ b.setPointerCapture(ev.pointerId); }catch(e){}
  b.classList.add('tenu');
  o.bouger(o.pas);
  let der = performance.now() + TENIR, raf = 0, fini = false;
  const tic = t => { if(fini) return; if(t > der){ o.bouger(o.vitesse*Math.min(t - der, 100)/1000); der = t; } raf = requestAnimationFrame(tic); };
  raf = requestAnimationFrame(tic);
  const EV = ['pointerup', 'pointercancel', 'lostpointercapture'], W = ['pointerup', 'pointercancel'];
  const lache = e => { if(e.pointerId === ev.pointerId) stop(); };   // une flèche refaite pendant qu'on la tient (la Chronologie se redessine) : on la lâche ailleurs, la fenêtre l'entend
  const stop = () => { if(fini) return; fini = true; cancelAnimationFrame(raf); b.classList.remove('tenu'); EV.forEach(k => b.removeEventListener(k, stop)); W.forEach(k => window.removeEventListener(k, lache, true)); o.fin(); };
  EV.forEach(k => b.addEventListener(k, stop)); W.forEach(k => window.addEventListener(k, lache, true));
  return true;
}
document.addEventListener('contextmenu', e => { if(e.target.closest && e.target.closest('.tenir, .pas button')) e.preventDefault(); }, true);   // l'appui long du doigt : pas de menu
/* ---------- V56 (Luc, 07/12 : « le même menu déroulant que Word […] on clique sur la petite flèche, ça développe et on peut choisir. Et comme ça, on n'est pas écœuré
   par toute cette présentation qui prend beaucoup de place » ; « des lettres blanches sur le fond […] il faudra pas que ça soit des cases blanches […] je veux que le tout
   prenne moins de place […] pour toute la colonne de droite à chaque fois. Donc le même principe pour les photos aussi ») :
   dd : une liste déroulante comme dans Word (fermée : ce qui est choisi, puis ▾) ; dans la colonne de droite, toute rangée de choix en devient une (compacter) ;
   outilsT : sous chaque texte, une seule ligne d'outils (G I S ab, la police, la taille, le surligneur, la couleur des lettres) ; casePh : le carré d'une photo ---------- */
const DD_FL = '<span class="dd-fl" aria-hidden="true">▾</span>';
const dd = (t, items, o) => { o = o || {};
  return `<div class="dd${o.cls ? ' ' + o.cls : ''}"><button type="button" class="dd-btn"${o.titre ? ` title="${esc(o.titre)}" aria-label="${esc(o.titre)}"` : ''} aria-haspopup="true" aria-expanded="false"><span class="dd-txt">${t}</span>${DD_FL}</button><div class="dd-menu" role="group" hidden>${items}</div></div>`; };
const ddOpt = (a, oui, t, style, titre) => `<button type="button" data-a="${esc(a)}" aria-pressed="${!!oui}"${style ? ` style="${esc(style)}"` : ''}${titre ? ` title="${esc(titre)}" aria-label="${esc(titre)}"` : ''}>${t}</button>`;
function placerDD(d){   // le menu s'ouvre sous sa touche (au-dessus s'il n'y a pas la place), sans rien pousser
  const b = d.querySelector(':scope > .dd-btn'), m = d.querySelector(':scope > .dd-menu'); if(!b || !m || m.hidden) return;
  const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight;
  m.style.maxHeight = ''; m.style.minWidth = Math.max(r.width, 120) + 'px';
  m.style.left = '0px'; m.style.top = '0px';   // V66 (Luc : « la colonne de droite […] se bloque sur l'extrémité droite de mon écran ») : mesurée à gauche, elle prend sa vraie largeur
  const bas = H - r.bottom - 10, haut = r.top - 10, h0 = m.scrollHeight + 2, dessous = bas >= Math.min(h0, 240) || bas >= haut;
  const mh = Math.max(110, Math.min(dessous ? bas : haut, 380)), h = Math.min(h0, mh), w = m.offsetWidth;
  m.style.maxHeight = mh + 'px';
  m.style.top = (dessous ? r.bottom + 3 : r.top - 3 - h) + 'px';
  const x0 = w > 320 ? r.left + r.width/2 - w/2 : r.left;   // une large (les voix, les sons) : au milieu de sa touche, quitte à passer sur l'aperçu (Luc : « un peu plus au centre »)
  m.style.left = Math.max(8, Math.min(W - w - 12, x0)) + 'px';
}
function fermerDD(sauf){ document.querySelectorAll('.dd.ouverte').forEach(d => { if(d === sauf) return; d.classList.remove('ouverte');
  if(d.classList.contains('dd-voix') && d.querySelector('.joue')){ if(window.Enigmes) Enigmes.taire(); if(window.Sons) Sons.taireEssai(); }   // V63 : la liste des voix (ou des sons) se range : elle se tait
  const m = d.querySelector(':scope > .dd-menu'), b = d.querySelector(':scope > .dd-btn'); if(m) m.hidden = true; if(b) b.setAttribute('aria-expanded', 'false'); }); }
function ouvrirDD(d){
  fermerDD(); const b = d.querySelector(':scope > .dd-btn'), m = d.querySelector(':scope > .dd-menu'); if(!b || !m) return;
  m.hidden = false; d.classList.add('ouverte'); b.setAttribute('aria-expanded', 'true'); placerDD(d);
  const c = m.querySelector('[aria-pressed="true"]'); if(c) m.scrollTop = Math.max(0, c.offsetTop - m.clientHeight/2);
}
function majDD(d){   // une liste faite d'une rangée de choix : elle montre celui qui est choisi
  if(!d.classList.contains('dd-auto')) return;
  const m = d.querySelector(':scope > .dd-menu'), t = d.querySelector(':scope > .dd-btn > .dd-txt'); if(!m || !t) return;
  const c = [...m.children].find(b => b.getAttribute('aria-pressed') === 'true'), h = c ? c.innerHTML : 'Choisir…', st = c ? c.getAttribute('style') || '' : '';
  if(t.innerHTML !== h) t.innerHTML = h;
  if((t.getAttribute('style') || '') !== st){ if(st) t.setAttribute('style', st); else t.removeAttribute('style'); }
}
function compacter(){   // dans la colonne de droite, une rangée de choix (un seul choisi à la fois) devient une liste déroulante ; ses touches restent les mêmes (elles font la même chose)
  const C = $('panneau'); if(!C) return;
  C.querySelectorAll('.seg, .q-chips').forEach(g => {
    if(g.classList.contains('dd-menu') || g.classList.contains('garder') || g.closest('.dd')) return;
    const bs = [...g.children].filter(b => b.tagName === 'BUTTON'); if(bs.length < 2) return;
    if(bs.filter(b => b.getAttribute('aria-pressed') === 'true').length > 1) return;   // plusieurs à la fois : ce n'est pas une liste
    const d = document.createElement('div'); d.className = 'dd dd-auto';
    d.innerHTML = `<button type="button" class="dd-btn" aria-haspopup="true" aria-expanded="false"><span class="dd-txt"></span>${DD_FL}</button>`;
    g.parentNode.insertBefore(d, g); d.appendChild(g); g.classList.add('dd-menu'); g.hidden = true; majDD(d);
  });
  C.querySelectorAll('.dd.dd-auto').forEach(majDD);
}
document.addEventListener('click', e => {
  const t = e.target; if(!t || !t.closest) return;
  const b = t.closest('.dd-btn');
  if(b){ const d = b.parentNode; if(d.classList.contains('ouverte')) fermerDD(); else ouvrirDD(d); return; }
  const vx = t.closest('.voix-menu [data-vx]'); if(vx){ choisirVoix(vx); return; }   // V63 : une voix : choisie et lue ; la liste reste ouverte
  const o = t.closest('.dd-menu button');
  if(o){ const d = o.closest('.dd'); fermerDD(); if(d && d.isConnected) majDD(d); return; }
  if(!t.closest('.dd-menu')) fermerDD();
  const r = t.closest('.cph-redige');   // « Rédiger le storyboard » : sa case s'ouvre à la place
  if(r){ const z = r.nextElementSibling; r.hidden = true; if(z){ z.hidden = false; const ta = z.querySelector('textarea'); if(ta) ta.focus(); } return; }
  const qa = t.closest('#panneau .q-aide'); if(qa && !t.closest('a,button')) qa.classList.toggle('deplie');   // une aide sur deux lignes : la toucher la montre en entier
});
addEventListener('resize', () => fermerDD());
if($('panneau')) $('panneau').addEventListener('scroll', () => document.querySelectorAll('.dd.ouverte').forEach(placerDD), {passive: true});
// la ligne d'outils (Luc : « caractère gras, italique, souligné […] » ; « il faut faire une lettre colorée pour que ça soit la touche de la lettre. Et quand c'est une lettre
// avec le trait coloré, ce sera la touche du trait, si c'est souligné »)
const SOULIGNES = [['simple', 'Simple'], ['double', 'Double'], ['pointille', 'Pointillé'], ['tirets', 'Tirets'], ['ondule', 'Ondulé']];
const SOUL_CSS = {simple: 'solid', double: 'double', pointille: 'dotted', tirets: 'dashed', ondule: 'wavy'};
const SURLIGNEURS = [['#fff176', 'Jaune'], ['#b9f6ca', 'Vert'], ['#80d8ff', 'Bleu'], ['#ff9ec7', 'Rose'], ['#ffd180', 'Orange'], ['#e0e0e0', 'Gris']];
const decoS = (st, c) => 'text-decoration-line:underline;text-decoration-style:' + (SOUL_CSS[st] || 'solid') + ';text-decoration-color:' + (c || 'currentColor') + ';text-decoration-thickness:2px;text-underline-offset:3px';
// la position du texte : les quatre petits logos de Windows (Luc, 07/12 : « inutile de me faire des énormes touches écœurantes […] des logos qu'on a l'habitude sur Windows »)
const icAlign = a => { const x = a === 'center' ? 3 : a === 'right' ? 6 : 0, w = a === 'justify' ? 16 : 10; return `<svg class="ot-al" viewBox="0 0 16 12" aria-hidden="true"><path d="M0 1h16M${x} 4.5h${w}M0 8h16M${x} 11.5h${w}" stroke="currentColor" stroke-width="1.5"/></svg>`; };
const ALIGNS = [['left', 'Aligné à gauche'], ['center', 'Centré'], ['right', 'Aligné à droite'], ['justify', 'Justifié']];
const ptsDe = L => L.map(x => Array.isArray(x) ? x : [x, x]);
function ddCoul(titre, A, v, L, forme, sansOrig){   // une couleur dans sa liste ; sa touche montre ce qu'elle colore : la lettre (A), le trait (S), le fond, le bord, un point
  const c = esc(v || ''), ic = forme === 'lettre' ? `<span class="ot-a" style="color:${c || 'inherit'}">A</span>`
    : forme === 'trait' ? `<span class="ot-s" style="${esc(decoS('simple', v))};text-decoration-thickness:3px">S</span>`
    : forme === 'bord' ? `<span class="ot-bord" style="border-color:${c || 'rgba(255,255,255,.35)'}"></span>`
    : `<span class="${forme === 'pt' ? 'ot-pt' : 'ot-fond'}" style="background:${c || 'transparent'}"></span>`;
  return dd(ic, (sansOrig ? '' : ddOpt(A(''), !v, 'D’origine')) + '<div class="dd-pts">' + ptsDe(L).map(([k, t]) => ddOpt(A(k), v === k, '', 'background:' + k, t)).join('') + '</div>',
    {cls: 'ot-dd ot-coul ot-c-' + (forme || 'fond'), titre});
}
function outilsT(o){   // o.A(outil, valeur) : l'action de chaque outil ; chaque outil n'est là que si sa valeur est donnée
  const A = o.A, sep = '<i class="ot-sep" aria-hidden="true"></i>';
  const b = (k, oui, t, titre, cls) => `<button type="button" class="ot-b ${cls}" data-a="${esc(A(k))}" aria-pressed="${!!oui}" title="${titre}" aria-label="${titre}">${t}</button>`;
  let h = '';
  if(o.gras !== undefined) h += b('gras', o.gras, '<b>G</b>', 'Gras', 'ot-g');
  if(o.ital !== undefined) h += b('ital', o.ital, '<i>I</i>', 'Italique', 'ot-i');
  if(o.soul !== undefined){   // S ▾ : la forme du trait, puis sa couleur ; la carte d'un personnage : son nom a un trait d'origine (« Sans trait » l'enlève)
    const st = o.soul === 'aucun' ? '' : o.soul, tc = o.traits ? o.traits.v : o.scoul, oui = !!st || (o.sansTrait && !o.soul);
    const items = (o.sansTrait ? ddOpt(A('soul', ''), !o.soul, 'Le trait d’origine') + ddOpt(A('soul', 'aucun'), o.soul === 'aucun', 'Sans trait') : ddOpt(A('soul', ''), !st, 'Pas souligné'))
      + SOULIGNES.map(([k, t]) => ddOpt(A('soul', k), st === k, `<span style="${esc(decoS(k, tc))}">${t}</span>`)).join('')
      + (o.traits ? '<p class="dd-sous">La couleur du trait</p><div class="dd-pts">' + ptsDe(o.traits.L).map(([k, t]) => ddOpt(o.traits.A(k), o.traits.v === k, '', 'background:' + k, t)).join('') + '</div>'
        : o.scouls ? '<p class="dd-sous">La couleur du trait</p>' + ddOpt(A('scoul', ''), !o.scoul, 'Celle des lettres') + '<div class="dd-pts">' + ptsDe(o.scouls).map(([k, t]) => ddOpt(A('scoul', k), o.scoul === k, '', 'background:' + k, t)).join('') + '</div>' : '');
    h += dd(`<span class="ot-s" style="${esc(decoS(st || 'simple', oui ? tc : ''))}">S</span>`, items, {cls: 'ot-dd ot-soul' + (oui ? ' oui' : ''), titre: o.sansTrait ? 'Le trait sous son nom' : 'Souligné'});
  }
  if(o.barre !== undefined) h += b('barre', o.barre, '<s>ab</s>', 'Barré', 'ot-barre');
  if(o.police !== undefined){ const P0 = POLICES.find(x => x[0] === o.police), nom = P0 ? P0[1] : (o.pol0 || 'D’origine');
    h += sep + dd(`<span${P0 ? ` style="${esc('font-family:' + P0[2])}"` : ''}>${esc(nom)}</span>`, (o.sansOrigine ? '' : ddOpt(A('police', ''), !P0, esc(o.pol0 || 'D’origine')))
      + POLICES.map(([k, t, fam]) => ddOpt(A('police', k), !!P0 && P0[0] === k, esc(t), 'font-family:' + fam)).join(''), {cls: 'ot-dd ot-pol', titre: 'La police'}); }
  if(o.tailleId) h += `<span class="ot-taille" id="${o.tailleId}" title="La taille des lettres"></span>`;
  if(o.tailleZone) h += `<span class="ot-taille zt-taille" data-ztk="${esc(o.tailleZone)}" title="La taille des lettres"></span>`;   // V62 : la taille d'une écriture
  if(o.tailles){ const T = o.tailles, c = T.L.find(x => x[0] === T.v) || T.L[0];
    h += dd(esc(c[1]), T.L.map(([k, t]) => ddOpt(T.A(k), T.v === k, esc(t))).join(''), {cls: 'ot-dd ot-tailles', titre: T.titre || 'La taille'}); }
  if(o.surl !== undefined) h += sep + dd(`<span class="ot-surl"${o.surl ? ` style="${esc('background:' + o.surl + ';color:#10140f')}"` : ''}>ab</span>`,
    ddOpt(A('surl', ''), !o.surl, 'Sans surligner') + '<div class="dd-pts">' + SURLIGNEURS.map(([k, t]) => ddOpt(A('surl', k), o.surl === k, '', 'background:' + k, t)).join('') + '</div>',
    {cls: 'ot-dd ot-surligne' + (o.surl ? ' oui' : ''), titre: 'Surligné'});
  if(o.encres) h += (o.surl === undefined ? sep : '') + ddCoul('La couleur des lettres', v => A('encre', v), o.encre, o.encres, 'lettre', o.sansOrigineEncre);
  if(o.fonds) h += ddCoul(o.fondTitre || 'Son fond', v => A('fond', v), o.fond, o.fonds, 'fond', o.sansOrigineFond);
  if(o.style !== undefined) h += dd(o.style === 'contour' ? 'Contour' : 'Pleine', ddOpt(A('style', 'plein'), o.style !== 'contour', 'Pleine') + ddOpt(A('style', 'contour'), o.style === 'contour', 'Contour'), {cls: 'ot-dd ot-style', titre: 'Le style de la touche'});
  if(o.align) h += sep + '<span class="ot-groupe" role="group" aria-label="La position du texte">' + ALIGNS.map(([k, t]) => `<button type="button" class="ot-b ot-al-b" data-a="${esc(A('align', k))}" aria-pressed="${o.align === k}" title="${t}" aria-label="${t}">${icAlign(k)}</button>`).join('') + '</span>';
  return `<div class="outils-t" role="toolbar" aria-label="Les lettres">${h}</div>`;
}
/* ---------- V62 (Luc, 08/12 : « au bout de ce carré, je veux qu'il y ait une touche avec un stylo […] quand on clique dessus, ça fait apparaître les éléments, caractères gras,
   italiques, police, taille […] comme ça allège la visibilité de la colonne de droite » ; « tant que je suis dans la case, le cadre de la mise en page reste là » ;
   « le titre et ce qu'il y a sous le titre […] il aurait fallu faire pour le titre un élément […] et pour ce qui est sous le titre, aussi un autre » ;
   « je vois des zones d'écriture où il n'y a pas la proposition de la mise en page de l'écriture […] je le veux, cette proposition partout » ;
   « la pointe soit en bas à gauche et la base du stylo en haut à droite ») :
   au bout de chaque case qui s'écrit, un petit stylo ; il ouvre la ligne d'outils de CE qui s'écrit là (sa mise en page à elle : eb.zones[clé] ; dans le jeu, data-zk) ;
   elle reste ouverte tant qu'on est dans la case ou dans ses outils. Une partie sans case (les chiffres, les noms…) ou tout le bloc : le stylo au bout de son titre ---------- */
const IC_STYLO = '<svg class="zt-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M11.3 2a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3l-8.6 8.6-3.5.9.9-3.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.8 3.5l2.7 2.7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
let ztOuvert = '';   // la mise en page ouverte : 'z|<élément>|<clé>' une écriture, 'p|<élément>|<partie>', 'm|<élément>|<message>', 'b|<élément>' le bloc, 'el|<élément>' un titre, un texte, une touche
let ZC = null;       // le dossier qu'on fait : {eb, pre, seul : {clé : partie} (une partie d'une seule case : ses outils au bout de sa case), seuls, traits}
const ZONE_TOUCHE = /(^|\.)(bouton|continuer|verifier|effacer|attendre|valider|unSeul|chacun|telephone|suite|ecouter|voir|precedent|suivant)$|^indiceBouton$|^vote\.(oui|non|note)$|^envoi\.(reecouter|envoyer|lire|relire)$/;   // V95 : « Oui », « Non », « C'est noté » ; les touches de la vidéo envoyée
const ZONE_SANS = /^(objet\.nom|plan\.idee|ordre\.code)$|\.acceptes(\.\d+)?$|Idee$/;   // ce qui s'écrit sans se voir dans le jeu
const ztB = (c, quoi) => { const t = 'La mise en page' + (quoi ? ' : ' + quoi : '');
  return `<button type="button" class="zt-b" data-zt-b="${esc(c)}" aria-expanded="${ztOuvert === c}" title="${esc(t)}" aria-label="${esc(t)}">${IC_STYLO}</button>`; };
const ztO = (c, x) => `<div class="zt-o" data-zt="${esc(c)}"${ztOuvert === c ? '' : ' hidden'}>${x}</div>`;
function ztCase(k, ctrl, quoi){   // une case : {l : la case et son stylo, o : ses outils (cachés)}
  if(!ZC || !k || ZONE_SANS.test(k)) return {l: ctrl, o: ''};
  const part = ZC.seul && ZC.seul[k], c = (part ? 'p|' : 'z|') + ZC.eb.id + '|' + (part || k);
  if(part) ZC.seuls.add(part);
  return {l: `<span class="zt-l" data-zt="${esc(c)}">${ctrl}${ztB(c, quoi)}</span>`,
    o: ztO(c, part ? qPartie(ZC.eb, part, ZC.pre, part === 'nom' ? ZC.traits : undefined) : qZone(ZC.eb, k))};
}
function ztTitre(t, c, x, o){ o = o || {};   // un titre et son stylo (l'œil avant lui)
  return `<p class="q-partie-t zt-t${o.oeil ? ' t-oeil' : ''}" data-zt="${esc(c)}"${o.tp ? ` data-tp="${o.tp}"` : ''}><span>${esc(t)}</span>${o.oeil || ''}${ztB(c, o.quoi || t)}</p>` + ztO(c, x); }
const ztZone = (t, k, o) => ZC ? ztTitre(t, 'z|' + ZC.eb.id + '|' + k, qZone(ZC.eb, k), o) : (o && o.oeil ? qTitreOeil(t, o.oeil, o.tp) : qTitre(t));   // une écriture sans case (Qui il est, sur la carte)
const ztPart = (t, part, o) => ZC ? ztTitre(t, 'p|' + ZC.eb.id + '|' + part, qPartie(ZC.eb, part, ZC.pre, part === 'nom' ? ZC.traits : undefined), o) : (o && o.oeil ? qTitreOeil(t, o.oeil, o.tp) : qTitre(t));
function zCalc(eb, k){ const m = M(); try{ return m && m.zoneCalc ? m.zoneCalc(eb && eb.id, k) : null; }catch(e){ return null; } }   // ce que montre l'aperçu : gras ou non, sa taille, sa place
function qZone(eb, k){   // les outils d'une écriture : G I S ab, la police, la taille, le surligneur, la couleur, la position ; une touche : son fond
  const z = (eb.zones || {})[k] || {}, c = zCalc(eb, k) || {}, tch = ZONE_TOUCHE.test(k);
  const A = (o, v) => 'zone:' + k + '|' + ({gras: 'gras', ital: 'italique', soul: 'souligne', scoul: 'souligneCouleur', barre: 'barre', surl: 'surligne', police: 'police', encre: 'couleur', fond: 'fond', align: 'align'}[o]) + '|' + (v || '');
  return '<div class="q-pres q-zone">' + outilsT({A, gras: typeof z.gras === 'boolean' ? z.gras : !!c.gras, ital: typeof z.italique === 'boolean' ? z.italique : !!c.ital,
    soul: z.souligne || '', scoul: z.souligneCouleur || '', scouls: ENCRES, barre: !!z.barre, police: POLICES.some(x => x[0] === z.police) ? z.police : '', pol0: 'D’origine', tailleZone: k,
    surl: tch ? undefined : z.surligne || '', encre: z.couleur || '', encres: ENCRES, fond: tch ? z.fond || '' : undefined, fonds: tch ? COULEURS_TOUCHE : null, fondTitre: 'Le fond de la touche',
    align: tch ? '' : z.align || c.align || 'left'}) + '</div>';
}
function ztFermer(){ if(!ztOuvert) return; ztOuvert = '';
  document.querySelectorAll('.zt-o').forEach(o => { o.hidden = true; });
  document.querySelectorAll('.zt-b[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
document.addEventListener('click', e => {   // le stylo : ses outils s'ouvrent (ou se ferment) ; on reste dans la case
  const b = e.target.closest && e.target.closest('.zt-b'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  const c = b.dataset.ztB, ouvrir = ztOuvert !== c; ztFermer(); if(!ouvrir) return;
  ztOuvert = c; document.querySelectorAll('.zt-o').forEach(o => { if(o.dataset.zt === c) o.hidden = false; }); b.setAttribute('aria-expanded', 'true');
  const l = b.closest('.zt-l, .dos-tete'), ch = l && l.querySelector('input, textarea, [contenteditable="true"]'); if(ch && document.activeElement !== ch) try{ ch.focus({preventScroll: true}); }catch(er){}
}, true);
const ztDedans = t => { const g = t && t.closest && t.closest('[data-zt]'); return !!(g && g.dataset.zt === ztOuvert); };
/* V63 (Luc, 08/12 : « quand je clique sur le stylo […] ça fait apparaître les éléments en partie basse […] ça déplace tout le reste […] la case de texte comme une
   fenêtre par-dessus la colonne de droite, en partie basse du texte […] tout le reste reste à sa place, pour pas avoir ce phénomène de scintillement […] Je n'aime pas
   quand on développe une touche, que tout le reste se déplace ») : les outils du stylo (.zt-o) et ce qu'ouvre un carré « Choisir » (.cph-choix : la galerie, le
   storyboard, le choix du fond) s'ouvrent PAR-DESSUS la colonne, juste sous leur case (au-dessus s'il n'y a pas la place dessous) : rien d'autre ne bouge.
   Ils suivent leur case quand la colonne défile ; ailleurs, ils se rangent (le toucher fini). */
const FLOTTE = '.zt-o:not([hidden]), .cph.ouvert > .cph-choix:not([hidden])';
function ancreFlotte(o){   // {a : la case (ou le titre) sous laquelle il s'ouvre, w : ce qui donne sa largeur}
  if(o.classList.contains('zt-o')){ const c = o.dataset.zt; for(const a of document.querySelectorAll('[data-zt]')) if(a !== o && a.dataset.zt === c && !a.classList.contains('zt-o')) return {a, w: a}; return null; }
  const c = o.parentNode, l = c && c.querySelector(':scope > .cph-ligne'); return l ? {a: l, w: c.closest('.dossier, #panneau') || c} : null;
}
function placerFlotte(o){
  const A = ancreFlotte(o); if(!A){ o.style.visibility = 'hidden'; return; }
  const r = A.a.getBoundingClientRect(), z = A.w.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight;
  // il reste dans la colonne (sur le téléphone, elle est sous l'aperçu : l'aperçu reste visible, et se touche)
  const pn = $('panneau'), Q = pn && pn.offsetParent ? pn.getBoundingClientRect() : {top: 0, bottom: H}, T = Math.max(6, Q.top + 4), B = Math.min(H - 6, Q.bottom - 4);
  const vu = r.width > 0 && r.bottom > T && r.top < B; o.style.visibility = vu ? '' : 'hidden'; if(!vu) return;
  const zt = o.classList.contains('zt-o'), w = Math.round(Math.min(W - 12, zt ? Math.max(r.width, 300) : Math.max(z.width - 8, 260)));
  o.style.width = w + 'px'; o.style.left = Math.round(Math.max(6, Math.min(W - w - 6, zt ? r.left : z.left + 4))) + 'px';
  const h0 = o.scrollHeight + 2, bas = B - r.bottom - 4, haut = r.top - T - 4, dessous = bas >= Math.min(h0, 220) || bas >= haut;
  const mh = Math.max(120, dessous ? bas : haut), h = Math.min(h0, mh);
  o.style.maxHeight = mh + 'px'; o.style.top = Math.round(dessous ? r.bottom + 4 : r.top - 4 - h) + 'px';
}
const flotterTout = () => document.querySelectorAll(FLOTTE).forEach(placerFlotte);
let tFlotte = 0;
const flotter = () => { if(!tFlotte) tFlotte = requestAnimationFrame(() => { tFlotte = 0; flotterTout(); }); };
addEventListener('scroll', e => { if(!(e.target && e.target.closest && e.target.closest('.zt-o, .cph-choix'))) flotter(); }, {capture: true, passive: true});
addEventListener('resize', flotter);
document.addEventListener('input', flotter, true);
new MutationObserver(flotterTout).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class']});   // avant d'être dessiné : rien ne saute
// ce qu'a ouvert un carré « Choisir » se range quand on touche ailleurs (une fois le toucher fini) : on retouche sa case (elle l'ouvre et le ferme)
let cphPointe = null;
document.addEventListener('pointerdown', e => { cphPointe = null; const t = e.target;
  if(!document.querySelector('.cph.ouvert') || (t.closest && t.closest('.cph.ouvert > .cph-choix, .cph.ouvert > .cph-ligne, .dd-menu, .liste-menu, #menuCtx, #confVoile'))) return;
  cphPointe = [...document.querySelectorAll('.cph.ouvert > .cph-ligne [aria-expanded="true"]')].map(b => (b.dataset.a || '') + '#' + (b.id || '')); }, true);
document.addEventListener('pointerup', () => { const L = cphPointe; cphPointe = null; if(!L || !L.length) return;
  setTimeout(() => document.querySelectorAll('.cph.ouvert > .cph-ligne [aria-expanded="true"]').forEach(b => { if(L.includes((b.dataset.a || '') + '#' + (b.id || ''))) b.click(); }), 0); }, true);
document.addEventListener('pointercancel', () => { cphPointe = null; }, true);
// ailleurs : elle se ferme, mais une fois le toucher fini : fermée à l'appui, tout ce qui est dessous remontait sous le doigt et le toucher tombait à côté
let ztPointe = false;
const ztPlusTard = () => { if(!ztPointe) return; ztPointe = false; setTimeout(ztFermer, 0); };
document.addEventListener('pointerdown', e => { ztPointe = !!(ztOuvert && !ztDedans(e.target) && !(e.target.closest && e.target.closest('.zt-b, .dd-menu, .liste-menu, #menuCtx'))); }, true);
document.addEventListener('pointerup', ztPlusTard, true);
document.addEventListener('pointercancel', ztPlusTard, true);
document.addEventListener('focusin', e => { if(!ztPointe && ztOuvert && !ztDedans(e.target) && !(e.target.closest && e.target.closest('.zt-b, .dd-menu'))) ztFermer(); });
/* V62 (Luc, 08/12 : « Je n'ai pas accès à la mise en page de quand c'est trouvé […] cette page n'est pas visible au centre […] quand je clique « Quand c'est trouvé »,
   apparaisse cette page ou cette fenêtre pop-up qui apparaît au-dessus ») : tant qu'on est dans un message (son titre, ses cases, ses outils), l'aperçu le montre, calme */
let msgVu = '', tMsgVu = 0;
function msgDe(t){
  const g = t && t.closest && t.closest('#panneau .q-msgpart'); if(!g) return null;
  const v = t.closest('.q-version, .zt-l, .champ'), c = v && v.querySelector('[data-k]'), k = c ? c.dataset.k : '', m = /^reponse\.fauxAutres\.(\d+)\./.exec(k);
  if(k === 'reponse.attendre') return {k: 'attendre', i: 0};   // V86 : l'aperçu montre la touche qui attend
  if(g.dataset.msgi) return {k: g.dataset.msg, i: /^\d+$/.test(g.dataset.msgi) ? +g.dataset.msgi : g.dataset.msgi};   // V95 : l'indice ouvert ('k2'), la vidéo ouverte
  return {k: g.dataset.msg, i: m ? +m[1] + 1 : k === 'reponse.fauxHeure' ? 'fauxHeure' : k === 'reponse.fauxQui' ? 'fauxQui' : 0};
}
function montrerMsg(o, encore){
  const m = M(), c = o ? o.k + '|' + o.i : ''; if(!m || !m.message || (c === msgVu && !encore)) return;
  msgVu = c; try{ m.message(o ? o.k : '', o ? o.i : 0, true); }catch(e){}
}
const msgDeCle = c => { const [k, i] = c.split('|'); return {k, i: /^\d+$/.test(i) ? +i : i}; };
document.addEventListener('focusin', e => { if(!e.target.closest || !e.target.closest('#panneau')) return; const o = msgDe(e.target); if(o) montrerMsg(o); else if(msgVu) montrerMsg(null); });
document.addEventListener('pointerdown', e => { if(!e.target.closest || !e.target.closest('#panneau') || e.target.closest('.dd-menu, .liste-menu')) return;
  const o = msgDe(e.target); if(o) montrerMsg(o); else if(msgVu) montrerMsg(null); }, true);
document.addEventListener('input', e => { if(!msgVu || !e.target.closest || !e.target.closest('#panneau')) return;   // ce qu'on écrit s'y voit
  clearTimeout(tMsgVu); tMsgVu = setTimeout(() => { if(msgVu) montrerMsg(msgDeCle(msgVu), true); }, 380); });
// le carré d'une photo (Luc : « on laisse un carré avec la place de la photo en pointillé […] à l'intérieur on met choisir. Quand on clique choisir, ça développe toutes
// les photos […] dès que la photo est choisie, hop, il n'y a que la photo qui est dessus. Et sur le côté, on a, de façon discrète, la taille […] et la hauteur » ;
// « quand je glisse la flèche sur le cadre que tu peux faire apparaître le texte » ; « en premier, il pourrait y avoir « Voulez-vous rédiger la storyboard de cette photo ? » […]
// au lieu de la zone photo, il sera marqué storyboard de la photo […] la storyboard soit gardée en masqué […] Si on reclique dessus pour choisir, on voit encore la storyboard » ;
// la vidéo : « le mot choisir et le logo de la caméra qui est en dessous […] l'image caractéristique de la vidéo […] avec le petit logo vidéo dessus, avec la touche play »)
const IC_PHOTO = '<svg class="cph-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8.5" cy="9.5" r="1.8" fill="currentColor"/><path d="M3.5 17.5l5.5-5.5 4 4 3-3 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const IC_SON = '<svg class="cph-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.5H7L11.5 5.5v13L7 14.5H3.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 9a4 4 0 0 1 0 6M17.8 6.4a7.6 7.6 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';   // V61 : un son
const IC_VIDEO = '<svg class="cph-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const AIDE_MONTRER_FD = 'Ce que le fond doit montrer (pour le demander à une IA, Google Flow…) : le lieu, le moment, la lumière ; une image, ou une vidéo de quelques secondes';   // V74
const AIDE_MONTRER_CT = 'Ce qu’elle doit montrer (pour la demander à une IA) : le lieu, le moment, la lumière, ce qui doit se voir au milieu ; couchée, 16:9';
function casePh(o){   // o : act (l'ouvre), im (son id), sorte (photo, image, figurine, video), ouvert, galerie (html), aide (au survol), idee {attr, v, ph} (le storyboard), sans, cote (sa taille, à côté), lib, id, idChoix
  const s = o.sorte || 'photo', x = o.im && trouver(P.images, o.im), son = x ? x.type === 'son' : s === 'son' || s === 'enreg', vid = !son && (s === 'video' || !!(x && x.type === 'video'));   // V61 : un son, un enregistrement (son ou vidéo)
  const mot = s === 'video' ? 'vidéo' : s === 'enreg' ? 'enregistrement' : s;
  const la = o.la || (mot === 'image' ? 'l’image' : mot === 'son' ? 'le son' : mot === 'enregistrement' ? 'l’enregistrement' : 'la ' + mot), coul = !x && o.couleur ? o.couleur : '';   // V57 : le fond : une couleur unie remplit le carré
  const sbT = 'Storyboard ' + (/^le /.test(la) ? 'du ' + la.slice(3) : 'de ' + la), I = o.idee, sb = !!(I && !x && String(I.v || '').trim());   // pas encore de photo, un storyboard écrit : il prend la place du carré
  const ta = I ? `<textarea ${I.attr} rows="3" aria-label="${esc(sbT)}" placeholder="${esc(I.ph || AIDE_MONTRER_CT)}">${esc(I.v || '')}</textarea>` : '';
  const dans = x ? `<img src="${esc(vign(x))}" alt="">${vid ? '<span class="cph-play" aria-hidden="true">▶</span>' : son ? `<span class="cph-snom">${esc(x.nom || 'Son')}</span>` : ''}` : coul ? `<span class="cph-coul" style="background:${esc(coul)}"></span>`
    : son ? `${s === 'enreg' ? '<span class="cph-ics">' + IC_SON + IC_VIDEO + '</span>' : IC_SON}<span class="cph-mot">Choisir</span>` : vid ? `<span class="cph-mot">Choisir</span>${IC_VIDEO}` : `${IC_PHOTO}<span class="cph-mot">${esc(o.mot || 'Choisir')}</span>`;
  const bulle = (I && String(I.v || '').trim()) || o.aide;   // au survol : son storyboard (sinon une aide)
  const ouvre = `data-a="${esc(o.act)}"${o.id ? ` id="${o.id}"` : ''} aria-expanded="${!!o.ouvert}"`;
  const z = sb ? `<div class="cph-sbz"><p class="cph-sbt">${esc(sbT)}</p>${ta}<button type="button" class="cph-autre" ${ouvre}>${vid ? IC_VIDEO : IC_PHOTO}Choisir ${la}</button></div>`
    : `<div class="cph-z"><button type="button" class="cph-case${x || coul ? ' plein' : ''}${s === 'figurine' ? ' fig' : ''}${vid ? ' vid' : ''}${o.cls ? ' ' + o.cls : ''}" ${ouvre} aria-label="${esc((x || coul ? 'Changer ' : 'Choisir ') + la + (x && x.nom ? ' : ' + x.nom : coul ? ' : la couleur unie' : ''))}">${dans}</button>`
      + (bulle ? `<span class="cph-bulle" role="tooltip">${esc(bulle)}</span>` : '') + '</div>';
  const choix = (I && !sb ? (String(I.v || '').trim() ? `<div class="cph-sbe"><p class="cph-sbt">${esc(sbT)}</p>${ta}</div>`
      : `<button type="button" class="cph-redige">✎ Rédiger le storyboard de cette ${mot} ?</button><div class="cph-sbe" hidden><p class="cph-sbt">${esc(sbT)}</p>${ta}</div>`) : '')
    + (o.sans && x ? `<button type="button" class="petit cph-sans" data-a="${esc(o.sans)}">Sans ${s === 'enreg' || s === 'son' ? 'enregistrement' : mot}</button>` : '') + (o.galerie || '');
  return `<div class="cph${o.ouvert ? ' ouvert' : ''}${sb ? ' sb' : ''}">${o.lib ? `<span class="lib cph-lib">${esc(o.lib)}</span>` : ''}<div class="cph-ligne">${z}${o.plus || ''}${o.cote ? `<div class="cph-cote">${o.cote}</div>` : ''}</div>`
    + (o.idChoix ? `<div class="cph-choix" id="${o.idChoix}"${o.ouvert ? '' : ' hidden'}>${choix}</div>` : o.ouvert ? `<div class="cph-choix">${choix}</div>` : '') + '</div>';
}
// la voix : une liste (Luc : « ce sera homme, voix d'homme, voix de femme, et on clique sur la petite flèche, ça développe et on peut choisir »), et ▶ Écouter à côté
/* V63 (Luc, 08/12 : « Il y a 2 zones, apparemment, pour cliquer pour mettre une voix. Or, ça n'a pas de logique […] je préférerais que ça soit comme la première ligne,
   la voix, là où il y a la case « Aucune ». Quand on clique, ça développe le menu qui peut se faire sur une colonne, voire même 2 colonnes […] classée par voix d'homme,
   par voix de femme […] il peut y avoir les voix enregistrées […] quand je clique dessus, le déroulé ne se replie pas, ça permet d'écouter le texte avec lequel c'est
   connecté […] quand je clique ailleurs, soudain, le développé se réduit. Et je veux ça pour toutes les zones de voix » ; « le petit logo bizarre […] tu peux l'enlever ») :
   UNE liste pour la voix : à gauche les voix de l'appareil (femmes, hommes, enfant), à droite les voix enregistrées (les sons de la galerie) ; toucher une voix la
   choisit et lit le texte avec elle, la liste reste ouverte ; la retoucher pendant qu'elle lit l'arrête ; ailleurs, la liste se range. */
const VOIXC = new Map();   // la clé d'une liste → o : {t : la voix de l'appareil, s : le son choisi, ecrire(t, s), texte(), sauf, aucune, def, sons, lib}
const GROUPES_VOIX = [['f', 'Voix de femme'], ['h', 'Voix d’homme'], ['e', 'Voix d’enfant']];
const sonDeGalerie = id => { const x = id && trouver(P.images, id); return x && x.type === 'son' ? x : null; };
function ditVoix(o, son){ if(!son) return ''; const D = ditSon(son.id, o.sauf), t = o.texte(), autre = D.length && !D.some(x => memeTexte(x, t)) ? D[0] : '';
  return autre ? 'Elle ne lit pas ce texte. Elle dit : « ' + (autre.length > 110 ? autre.slice(0, 108) + '…' : autre) + ' »' : ''; }
function ddVoix(cle, o){
  VOIXC.set(cle, o);
  const V = VOIX_JEU(), son = sonDeGalerie(o.s), cur = son ? 's:' + son.id : o.t ? 't:' + o.t : o.aucune ? '' : 't:' + (o.def || 'femme');
  const it = (v, nom, titre) => `<button type="button" data-vx="${esc(v)}" aria-pressed="${v === cur}"${titre ? ` title="${esc(titre)}"` : ''}>${esc(nom)}</button>`;
  let g1 = '<div class="vx-col"><p class="vx-t">Voix de l’appareil</p>' + (o.aucune ? it('', 'Aucune') : '');
  GROUPES_VOIX.forEach(([g, t]) => { const L = V.filter(v => g === 'e' ? v.id === 'enfant' : v.genre === g && v.id !== 'enfant'); if(L.length) g1 += `<p class="vx-s">${t}</p>` + L.map(v => it('t:' + v.id, v.nom)).join(''); });
  g1 += '</div>';
  let g2 = '';
  if(o.sons !== false){ const S = ordreImages().filter(im => im.type === 'son');
    g2 = '<div class="vx-col"><p class="vx-t">Voix enregistrées</p>' + (S.length ? S.map(im => { const D = ditSon(im.id); return it('s:' + im.id, im.nom || 'Sans nom', (im.nom || '') + (D.length ? ' — « ' + D[0] + ' »' : '')); }).join('')
      : '<p class="vx-vide">Pas encore de voix enregistrée : ajoute un son dans la galerie.</p>') + '</div>'; }
  const nom = son ? son.nom || 'Sans nom' : cur ? (V.find(v => 't:' + v.id === cur) || {}).nom || '' : 'Aucune', dit = ditVoix(o, son);
  return `<div class="ligne-voix vx-ligne">${o.lib === '' ? '' : `<span class="lib">${esc(o.lib || 'La voix')}</span>`}<div class="dd dd-voix" data-voix="${esc(cle)}">`
    + `<button type="button" class="dd-btn" aria-haspopup="true" aria-expanded="false" aria-label="${esc((o.lib || 'La voix') + ' : ' + nom)}"><span class="dd-txt">${esc(nom)}</span>${DD_FL}</button>`
    + `<div class="dd-menu voix-menu${g2 ? ' deux' : ''}" role="group" aria-label="Les voix" hidden>${g1}${g2}</div></div></div><p class="cph-dit vx-dit"${dit ? '' : ' hidden'}>${esc(dit)}</p>`;
}
/* V63 (Luc, 08/12 : « Juste après touche, il faudra la touche son […] un fond sonore sur cette page […] plusieurs fonds sonores […] avec chronologie […] un autre son
   pendant la transition entre les pages […] comme je t'ai demandé pour la voix, 2 points, et là où il est marqué, que ce soit en menu déroulant, qui ne déplace pas tout […]
   un système généralisé dans la présentation ») : « Fond sonore : » et la même liste que pour la voix : toucher un son le choisit et le fait entendre, la liste reste ouverte ;
   ailleurs, elle se range et se tait. Les ambiances (moteur/sons.js) sont fabriquées par le code ; à droite, les sons de la galerie. */
const nomSon = v => !v ? 'Aucun' : /^[ae]:/.test(v) ? (window.Sons && Sons.nom(v)) || 'Un son' : ((trouver(P.images, v) || {}).nom || 'Sans nom');
const srcSonore = v => /^[ae]:/.test(v || '') ? v : srcSon(v);
function ddSon(cle, o){   // o : {v, ecrire(v), effets (des sons courts : la transition), lib, apres()}
  o.sorte = 'son'; VOIXC.set(cle, o);
  const S = window.Sons, cur = o.v || '', it = (v, nom) => `<button type="button" data-vx="${esc(v)}" aria-pressed="${v === cur}">${esc(nom)}</button>`;
  const L = ordreImages().filter(im => im.type === 'son');
  const gal = '<div class="vx-col"><p class="vx-t">Tes sons (la galerie)</p>' + (L.length ? L.map(im => it(im.id, im.nom || 'Sans nom')).join('')
    : '<p class="vx-vide">Pas encore de son : ajoute-en un dans la Galerie photos (＋ Une photo, une vidéo ou un son).</p>') + '</div>';
  const A = S ? S.AMB : [], grp = g => A.filter(x => x.g === g).map(x => it('a:' + x.id, x.nom)).join('');
  const cols = o.effets ? '<div class="vx-col"><p class="vx-t">Pour passer</p>' + it('', 'Aucun') + (S ? S.EFFETS.map(x => it('e:' + x.id, x.nom)).join('') : '') + '</div>' + gal
    : '<div class="vx-col"><p class="vx-t">Dehors</p>' + it('', 'Aucun') + grp('Dehors') + '</div>'
      + '<div class="vx-col"><p class="vx-t">Dedans</p>' + grp('Dedans') + '<p class="vx-s">Le suspense</p>' + grp('Le suspense') + '<p class="vx-s">La musique</p>' + grp('La musique') + '</div>' + gal;
  const lib = o.lib || 'Fond sonore', nom = nomSon(cur);
  return `<div class="ligne-voix vx-ligne son-ligne"><span class="lib">${esc(lib)}</span><div class="dd dd-voix dd-son" data-voix="${esc(cle)}">`
    + `<button type="button" class="dd-btn" aria-haspopup="true" aria-expanded="false" aria-label="${esc(lib + ' : ' + nom)}"><span class="dd-txt">${esc(nom)}</span>${DD_FL}</button>`
    + `<div class="dd-menu voix-menu ${o.effets ? 'deux' : 'trois'}" role="group" aria-label="Les sons" hidden>${cols}</div></div></div>`;
}
function choisirSon(b, d, o){
  const v = b.dataset.vx, lisait = b.classList.contains('joue');
  if(window.Sons) Sons.taireEssai(); d.querySelectorAll('.voix-menu .joue').forEach(x => x.classList.remove('joue'));
  if(v !== (o.v || '')){
    o.ecrire(v); o.v = v; changer(true);
    d.querySelectorAll('.voix-menu [data-vx]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    d.querySelector('.dd-txt').textContent = b.textContent;
    if(o.apres) o.apres();
  }
  if(lisait || !v || !window.Sons) return;   // retouché pendant qu'il joue : il s'arrête
  const src = srcSonore(v);
  if(src && Sons.essai(src, () => b.classList.remove('joue'))) b.classList.add('joue');
}
let sonSel = '';   // le fond sonore ouvert dans l'onglet Sons
const sonCourant = p => trouver(p.sons || [], sonSel) || (p.sons || [])[0] || null;
const VOL_SONS = ['doux', 'fort'];
function normSon(x){
  const r = {id: x.id || nouvelId('sn'), son: String(x.son || '')};
  if(VOL_SONS.includes(x.volume)) r.volume = x.volume;
  if(x.boucle === false) r.boucle = false;
  if(x.apparition === 'fondu') r.apparition = 'fondu';
  if(x.sortie === 'fondu' || x.sortie === 'direct') r.sortie = x.sortie;
  ['delai', 'duree', 'sortieA', 'sortieDuree'].forEach(k => { if(+x[k] > 0) r[k] = Math.round(+x[k]*10)/10; });
  return r;
}
function rendreSons(p){   // V63 : l'onglet Sons : Son 1, Son 2… ; chacun : le fond sonore, son volume, en boucle ou une fois ; quand : dans la Chronologie
  const L = Array.isArray(p.sons) ? p.sons : [], cur = sonCourant(p); sonSel = cur ? cur.id : '';
  const gal = !!(cur && cur.son && !/^[ae]:/.test(cur.son));
  const onglets = (L.length ? L : [null]).map((x, k) => `<button type="button" role="tab" class="dos" data-sn="${x ? esc(x.id) : ''}" aria-selected="${x === cur}">Son ${k + 1}</button>`).join('')
    + `<button type="button" class="dos ajout" id="ajoutSon" aria-label="Ajouter un fond sonore"${L.length ? '' : ' hidden'}>＋</button>`;
  const seg = (id, items, v) => `<div class="seg" id="${id}" role="group">${items.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div>`;
  $('pgSons').innerHTML = `<div class="onglets-dos ouvert" role="tablist" aria-label="Les fonds sonores">${onglets}</div>
    <div class="dossier son-dossier" role="tabpanel">
      <div class="son-tete">${ddSon('sn:' + p.id + ':' + sonSel, {v: cur ? cur.son : '', apres: () => majSons(p), ecrire: v => {
          let x = sonCourant(p); if(!x){ x = {id: nouvelId('sn'), son: ''}; p.sons = [x]; sonSel = x.id; } x.son = v; }})}
        <button type="button" class="dos-suppr" id="sonSuppr"${cur ? '' : ' hidden'}>Supprimer</button></div>
      <div class="ligne-voix son-l" id="snVolL"${cur ? '' : ' hidden'}><span class="lib">Le volume</span>${seg('snVol', [['doux', 'Doux'], ['moyen', 'Moyen'], ['fort', 'Fort']], (cur && cur.volume) || 'moyen')}</div>
      <div class="ligne-voix son-l" id="snBouL"${gal ? '' : ' hidden'}><span class="lib">Il joue</span>${seg('snBou', [['oui', 'En boucle'], ['non', 'Une fois']], cur && cur.boucle === false ? 'non' : 'oui')}</div>
      <div class="son-l" id="snChrL"${cur ? '' : ' hidden'}><button type="button" class="petit" id="snChr">⏱ Quand il commence et s’arrête : la Chronologie ›</button></div>
    </div>`;
  $('pgSons').querySelector('.onglets-dos').onclick = ev => {
    const b = ev.target.closest('[data-sn]'); if(b){ if(b.dataset.sn && b.dataset.sn !== sonSel){ sonSel = b.dataset.sn; rendreSons(p); } return; }
    if(ev.target.closest('#ajoutSon')){ const x = {id: nouvelId('sn'), son: ''}; (p.sons = p.sons || []).push(x); sonSel = x.id; changer(true); rendreSons(p); }
  };
  confirmer($('sonSuppr'), () => { const x = sonCourant(p); if(!x) return; const i = p.sons.indexOf(x); p.sons.splice(i, 1); if(!p.sons.length) delete p.sons; sonSel = ((p.sons || [])[Math.max(0, i - 1)] || {}).id || ''; changer(true); rendreSons(p); });
  $('snVol').onclick = ev => { const b = ev.target.closest('[data-v]'), x = sonCourant(p); if(!b || !x) return; if(b.dataset.v === 'moyen') delete x.volume; else x.volume = b.dataset.v; changer(true); rendreSons(p); };
  $('snBou').onclick = ev => { const b = ev.target.closest('[data-v]'), x = sonCourant(p); if(!b || !x) return; if(b.dataset.v === 'non') x.boucle = false; else delete x.boucle; changer(true); rendreSons(p); };
  $('snChr').onclick = () => { const x = sonCourant(p); if(!x) return; chrOuvert = x.id; famille = 'chrono'; rendreCalques(); };
}
function majSons(p){   // un son choisi dans la liste (qui reste ouverte) : le reste du dossier suit, sans être refait
  const x = sonCourant(p), gal = !!(x && x.son && !/^[ae]:/.test(x.son));
  ['snVolL', 'snChrL', 'sonSuppr', 'ajoutSon'].forEach(id => { const n = $(id); if(n) n.hidden = !x; });
  const b = $('snBouL'); if(b) b.hidden = !gal;
  const t = document.querySelector('#pgSons .dos[data-sn=""]'); if(t && x) t.dataset.sn = x.id;
}
function choisirVoix(b){
  const d = b.closest('.dd-voix'), o = d && VOIXC.get(d.dataset.voix); if(o && o.sorte === 'son'){ choisirSon(b, d, o); return; }
  if(!o || !window.Enigmes) return;
  const v = b.dataset.vx, t = v.indexOf('t:') === 0 ? v.slice(2) : '', sn = v.indexOf('s:') === 0 ? v.slice(2) : '', lisait = b.classList.contains('joue');
  Enigmes.taire(); d.querySelectorAll('.voix-menu .joue').forEach(x => x.classList.remove('joue'));
  o.ecrire(t, sn); o.t = t; o.s = sn; changer(true);
  d.querySelectorAll('.voix-menu [data-vx]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  d.querySelector('.dd-txt').textContent = b.textContent;
  const n = d.closest('.vx-ligne').nextElementSibling; if(n && n.classList.contains('vx-dit')){ const m = ditVoix(o, sonDeGalerie(sn)); n.textContent = m; n.hidden = !m; }
  if(lisait) return;   // retouchée pendant qu'elle lit : elle s'arrête
  const texte = o.texte(), fin = () => b.classList.remove('joue'), src = sn && srcSon(sn);
  if(src ? Enigmes.jouerSon(src, fin) : t && Enigmes.dire(texte, t, fin)) b.classList.add('joue');
  else if(t && !String(texte || '').trim()) etat('Rien à lire : le texte est vide', 'err');
}

/* ---------- le menu ☰ : les jeux, puis les galeries ---------- */
function ouvrirMenu(){ rendreMenu(); $('menu').hidden = false; $('menuBtn').setAttribute('aria-expanded', 'true'); setTimeout(() => $('mNouveau').focus(), 30); }
function fermerMenu(){ const bu = $('mBulle'); if(bu) bu.hidden = true; $('menu').hidden = true; $('menuBtn').setAttribute('aria-expanded', 'false'); }
$('menuBtn').onclick = () => $('menu').hidden ? ouvrirMenu() : fermerMenu();
$('menuFermer').onclick = fermerMenu;
$('menuFond').onclick = fermerMenu;
$('mJeux').onclick = () => { const o = $('mJeux').getAttribute('aria-expanded') !== 'true'; $('mJeux').setAttribute('aria-expanded', String(o)); $('mJeuxListe').hidden = !o; };
const dateCourte = iso => { const d = new Date(iso); if(isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' à ' + d.getHours() + ' h ' + z(d.getMinutes()); };
const compte = g => g === 'images' ? P.images.length : g === 'persos' ? P.personnages.length : g === 'voix' ? VOIX.filter(v => !v.ecoute).length : g === 'tableaux' ? P.tableaux.length : P.enigmes.length;
function rendreMenu(){
  rendreClasse();   // V102 : le classement des jeux (trier, filtrer, dossiers, chercher)
  $('mGaleries').innerHTML = GALERIES.map(([g, ic, nom]) => `<button type="button" class="menu-item" data-g="${g}" aria-current="${onglet === g}"><i aria-hidden="true">${ic}</i>${nom}<small>${compte(g)}</small></button>`).join('');
  $('mGaleries').querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { if(b.dataset.g === 'images') galJeu = ''; choisirOnglet(b.dataset.g); fermerMenu(); }; });
  $('mSauvegardes').setAttribute('aria-current', String(onglet === 'sauvegardes'));
  $('mIdees').setAttribute('aria-current', String(onglet === 'ideesJeux')); $('mIdeesNb').textContent = P.ideesJeux.length;
  $('mUtil').setAttribute('aria-current', String(estPerso(jeuCourant()) && onglet === 'page')); $('mUtilNb').textContent = P.utilisateurs.length || ''; $('mParam').setAttribute('aria-current', String(onglet === 'parametres'));   // V86 (V92 : ⚙ Paramètres)
  const jA = jeuCourant(), LA = jA ? emplacements(jA) : [];   // V76
  $('mAfaire').hidden = !jA; $('mAfaire').setAttribute('aria-current', String(onglet === 'afaire')); $('mAfaireNb').textContent = LA.length ? LA.filter(s => !s.im).length + ' / ' + LA.length : '';
  rendreCorbeille();
}
function persoJeu(){ if(!P.perso) P.perso = creerPerso(); return P.perso; }
function creerPerso(){   // V94 : le questionnaire de départ : l'accueil, le jeu, les gens de la maison, les pièces (des demandes photo), merci
  if(window.Parcours) return Parcours.jeuDefaut();   // V102 : le parcours proposé (moteur/parcours.js : la même liste de questions pour le parcours, son IA et l'atelier)
  const pg = (nom, L) => { const p = pageVide(nom); let y = 6;
    L.forEach(([g, o]) => { const e = Object.assign({id: nouvelId('e')}, o), d = DEF[g === 'titre' || g === 'texte' ? g : g];
      p.elements.push(e); ['tel', 'pc'].forEach(f => { const m = Object.assign({}, d[f]); m.y = f === 'tel' ? y : Math.min(85, y * 0.9); m.z = p.elements.length; p.mises[f][e.id] = m; });
      y += (DEF[g].tel.h || 8) + 3; });
    return p; };
  const T = t => ['titre', {type: 'texte', style: 'titre', texte: t, police: 'elegante'}], X = t => ['texte', {type: 'texte', style: 'normal', texte: t}];
  const Q = (t, ph) => ['question', {type: 'question', texte: t, rep: {ph: ph || '', fond: '#fbf7ef', forme: 'arrondi', contour: '#7cc4b0', epais: 'fin'}}];
  const F = (th, t, gd, aide) => ['photo', {type: 'photo', theme: th, texte: t, guide: gd || 'aucun', aide: aide || ''}];
  const S = (t, f) => ['touche', {type: 'touche', texte: t, fonction: {type: f || 'suivant'}}];
  const pages = [
    pg('Accueil', [T('Créons ton jeu'), X('Réponds à quelques questions et prends quelques photos de ta maison : nous fabriquons ton jeu d’énigmes, rien que pour vous.'), S('Commencer')]),
    pg('Le jeu', [T('Le jeu'), Q('Pour quelle occasion ?', 'Un anniversaire, Noël, une soirée en famille, un week-end…'), Q('Le nom du jeu (si tu as une idée)', 'Ex. : Le mystère de la famille Martin'), Q('Ce qui s’est passé (ou laisse-nous inventer)', 'Ex. : Le gâteau d’anniversaire de Léa a disparu de la cuisine.'), S('Suivant')]),
    pg('Les joueurs', [T('Les joueurs'), Q('Qui va jouer ?', 'Les prénoms et les âges'), Q('Combien de temps doit durer le jeu ?', '30 minutes, une heure, tout l’après-midi…'), Q('Plutôt facile ou plutôt difficile ?', 'Ex. : facile pour les petits, plus dur pour les grands'), S('Suivant')]),
    pg('Les gens de la maison', [T('Les gens de la maison'), Q('Qui vit dans la maison ?', 'Les prénoms, les âges, un détail sur chacun (ses lunettes, sa manie…)'), Q('Un animal ?', 'Son nom, ce qu’il fait de drôle'), Q('Qui pourrait être « le coupable » pour rire ?', 'Ex. : Papa, toujours dans la cuisine'), S('Suivant')]),
    pg('L’ambiance', [T('L’ambiance'), Q('Quel ton ?', 'Mystérieux, gai, qui fait un peu peur…'), Q('Un thème qu’ils aiment ?', 'Les pirates, les détectives, la magie, l’espace…'), S('Suivant')]),
    pg('Vos souvenirs', [T('Vos souvenirs'), Q('Une date importante (pour un code)', 'Ex. : le 12 mars, l’anniversaire de mariage'), Q('Un mot ou un surnom de la famille', 'Ex. : Cannelle, le nom du chat'), Q('Un souvenir ou une blague de famille', 'Ex. : les vacances où la tente s’est envolée'), Q('Un objet précieux de la maison', 'Ex. : la boîte à musique de grand-mère'), S('Suivant')]),
    pg('Les pièces de la maison', [T('Les pièces de la maison'), F('L’entrée', 'L’entrée : pour le code de la porte', 'porte', 'Mets la porte au milieu du cadre'), F('Le séjour', 'Le séjour', 'horizon'), F('La cuisine', 'La cuisine', 'meuble', 'La table ou le plan de travail au milieu'), S('Suivant')]),
    pg('Les cachettes', [T('Les cachettes'), F('Une cachette', 'Une cachette (un tiroir, un placard…)', 'meuble', 'La cachette au milieu du cadre'), F('L’objet précieux', 'L’objet précieux', 'aucun', 'L’objet au milieu, bien éclairé'), Q('Où peut-on cacher des indices ?', 'Ex. : sous le tapis, dans la boîte aux lettres, derrière le cadre'), S('Suivant')]),
    pg('Merci', [T('Merci !'), X('Nous préparons ton jeu. Tu le recevras bientôt.')])];
  return {id: PERSO_ID, nom: 'Création d’un jeu personnalisé', personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages, cote: [], concept: '', joueurs: 1, prix: 'gratuit'};
}
function reponsesPerso(){   // les questions, ce qu'on y a répondu (dans l'essai, ou sur ce téléphone), les photos prises
  let R = {}; try{ R = JSON.parse(localStorage.getItem('jeu-perso-reponses') || '{}') || {}; }catch(e){}
  const L = []; persoJeu().pages.forEach(p => p.elements.forEach(e => {
    if(e.type === 'question') L.push('- ' + p.nom + ' — ' + e.texte + ' : ' + (String(R[e.id] || '').trim() || '(pas de réponse : invente au plus juste)'));
    if(e.type === 'photo') L.push('- ' + p.nom + ' — photo « ' + (e.theme || e.texte) + ' » : ' + (R[e.id] ? 'prise' : 'pas encore prise')); }));
  return L.join('\n'); }
async function creerPersoIA(){   // « Pour que moi, je n'ai rien à faire » : l'IA écrit le jeu entier d'après les réponses ; Luc le retrouve dans « Le jeu »
  if(iaEnCours) return; if(!iaDispo()){ etat('Pour créer le jeu : la clé de l’IA, dans « ⚙ Paramètres ».', 'err'); return; }
  const sys = 'Tu es l’auteur des jeux d’énigmes de l’atelier de Luc. Tu écris en français, simplement, pour des familles. Un utilisateur a répondu au questionnaire de « Création d’un jeu personnalisé » : crée tout son jeu, personnalisé avec ses réponses (les prénoms, la maison, les souvenirs, les dates pour les codes, les photos de ses pièces comme décors).\n\nSes réponses :\n' + reponsesPerso()
    + '\n\nLes types d’ambiance : ' + AMBIANCES.map(a => a[0] + ' (' + a[1] + ')').join(', ') + '.\nLes types d’objectif : ' + OBJECTIFS.map(o => o[0] + ' (' + o[1] + ')').join(', ') + '.\nLes modèles d’énigmes de l’atelier : ' + P.enigmes.map(x => x.id + ' (' + nomType(x) + ')').join(', ') + '.\n'
    + '\nChoisis toi-même le nombre d’énigmes (selon la durée et l’âge des joueurs, de 3 à 8). Réponds seulement ce JSON : {"nom": "le nom du jeu", "joueurs": 4, "ambiance": "un type d’ambiance", "ambianceTexte": "2 phrases pour l’IA qui dessine", "objectif": "un type d’objectif", "principe": "3 à 5 phrases", "histoire": "l’histoire générale, 5 à 8 phrases", "personnages": [{"nom": "", "age": "", "role": "", "rang": "principal|secondaire", "allure": ""}], "enigmes": [{"titre": "", "histoire": "3 à 5 phrases, avec la réponse", "modele": "q-…", "decor": "sa photo : la pièce de la maison, une phrase"}]}';
  iaEnCours = true; etat('L’IA crée le jeu d’après les réponses…');
  try{ const o = lireJSON(await appelDS(sys, [{qui: 'moi', texte: 'Crée le jeu.'}])); if(!o || !o.histoire) throw {status: 'réponse illisible'};
    let n = P.jeux.length + 1; while(P.jeux.some(x => x.nom === 'Jeu ' + n)) n++;
    const j = {id: nouvelId('j'), nom: String(o.nom || '').trim() || 'Jeu ' + n, personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages: [pageVide('Accueil')], cote: [], concept: '', joueurs: 1, prix: 'gratuit'};
    poserConcept(j, o);
    const H = normHist({histoire: String(o.histoire).trim()}); HNORM.add(H); j.histoireIA = H;
    if(Array.isArray(o.personnages)) poserListe(H, LST.persosH, o.personnages.filter(x => x && typeof x === 'object'));
    (Array.isArray(o.enigmes) ? o.enigmes : []).forEach(x => { const e = normHist({enigmes: [{}]}).enigmes[0]; if(poserEnigme(e, x)) H.enigmes.push(e); });
    P.jeux.push(j); changer(false); ouvrirJeu(j.id); choisirOnglet('jeu'); choisirJOng('histoire');
    etat('Le jeu est créé ✓ : son concept, son histoire, ' + H.personnages.length + ' personnages, ' + H.enigmes.length + ' énigmes.', 'ok'); }
  catch(err){ etat(raisonIA(err), 'err'); }
  finally{ iaEnCours = false; }
}
$('persoCreer').onclick = () => creerPersoIA();
function ouvrirPerso(){ persoJeu(); changer(false); ouvrirJeu(PERSO_ID); fermerMenu(); }
function ouvrirJeu(id){ sel.jeu = id; sel.page = ''; sel.el = null; verifierSelection(); rendreCote(); choisirOnglet('page'); }
function nouveauJeu(idee){   // V22 : depuis une idée (« En faire un jeu ») : son nom, et l'idée pour concept ; sinon « Jeu 1, Jeu 2… »
  let n = P.jeux.length + 1; while(P.jeux.some(j => j.nom === 'Jeu ' + n)) n++;
  const ok = !!(idee && typeof idee.nom === 'string' && idee.nom.trim());
  const j = {id: nouvelId('j'), nom: ok ? idee.nom.trim() : 'Jeu ' + n, personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages: [pageVide('Accueil')], cote: [],
             concept: ok ? idee.texte || '' : '', joueurs: 1, prix: 'gratuit'};
  P.jeux.push(j); changer(false); ouvrirJeu(j.id);
  etat('« ' + j.nom + ' » est créé : sa page d\'accueil est vierge.', 'ok'); setTimeout(montrerEtat, 3500);
  return j;   // V102 : creerJeuConcept s'en sert
}
$('mNouveau').onclick = () => { nouveauJeu(); fermerMenu(); };
$('mSauvegardes').onclick = () => { choisirOnglet('sauvegardes'); fermerMenu(); };
$('mIdees').onclick = () => { choisirOnglet('ideesJeux'); fermerMenu(); };
$('mAfaire').onclick = () => { choisirOnglet('afaire'); fermerMenu(); };   // V76
$('mCle').onclick = () => { fermerMenu(); ouvrirCle(); };
$('bNouveau').onclick = nouveauJeu;

/* ---------- les onglets (la construction du jeu) et les galeries ---------- */
const ONGLETS = ['page', 'jeu', 'afaire'], PANNEAUX = ['bienvenue', 'page', 'jeu', 'afaire', 'images', 'persos', 'voix', 'enigmes', 'tableaux', 'sauvegardes', 'ideesJeux', 'utilisateur', 'parametres'];
function choisirOnglet(o){
  if(!jeuCourant() && ONGLETS.includes(o)) o = 'bienvenue';
  if(jeuCourant() && o === 'bienvenue') o = 'page';
  if(o === 'images' && onglet !== 'images') galOuvert = LARGE.matches;   // V30 : sur le téléphone, on arrive sur la liste ; toucher une image l'ouvre dessous
  onglet = o;
  PANNEAUX.forEach(x => { $('p-' + x).hidden = x !== o; });
  const galerie = o !== 'bienvenue' && !ONGLETS.includes(o);   // une galerie, Mes sauvegardes : l'espace de l'atelier, sans le jeu (ni ses pages, ni son aperçu)
  if(galerie && mode === 'essayer') choisirMode('modifier');
  $('app').classList.toggle('sans-jeu', !jeuCourant());
  $('app').classList.toggle('galerie', galerie);
  majDiscussion();   // V90
  if(o !== 'images') vueImage(null);
  if(o !== 'voix' && o !== 'persos') arreter();
  if(jeuCourant()) rendreCote();   // à gauche, ce qui est ouvert à droite : le jeu, ou une page
  $('panneau').scrollTop = 0;
  rendrePanneau(); appliquer();
}
function rendrePanneau(){
  ({bienvenue: rendreBienvenue, page: rendreMiseEnPage, jeu: rendreJeu, afaire: rendreAfaire, images: rendreImages, persos: rendrePersos, voix: rendreVoix, enigmes: rendreEnigmes, tableaux: rendreTableaux, sauvegardes: rendreSauvegardes, ideesJeux: rendreIdees, utilisateur: rendreUtil, parametres: rendreParametres})[onglet]();
}
function rendreBienvenue(){
  $('bGaleries').innerHTML = GALERIES.map(([g, ic, nom]) => `<button type="button" class="petit" data-g="${g}">${ic} ${nom}</button>`).join('');
  $('bGaleries').querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { if(b.dataset.g === 'images') galJeu = ''; choisirOnglet(b.dataset.g); }; });
}

/* ---------- la barre des pages (accueil, tableau 1, 2…) ---------- */
function rendreCote(){
  const j = jeuCourant(); $('app').classList.toggle('sans-jeu', !j); if(!j) return;
  $('jeuNom').textContent = j.nom || 'Sans nom'; $('jeuNom').setAttribute('aria-pressed', String(onglet === 'jeu'));
  $('jeuTitre').textContent = estPerso(j) ? 'Création d’un jeu personnalisé' : 'Le jeu'; $('jeuNom').hidden = estPerso(j); $('app').classList.toggle('perso', estPerso(j)); $('persoCreer').hidden = !estPerso(j);   // V94
  const bouton = p => `<button type="button" data-p="${esc(p.id)}" aria-pressed="${onglet === 'page' && p.id === sel.page}">${p.type === 'enigme' ? '<i class="ic" aria-hidden="true">🗝</i>' : p.type === 'parametrage' ? '<i class="ic" aria-hidden="true">⚙</i>' : p.type === 'personnages' ? '<i class="ic" aria-hidden="true">👥</i>' : ''}${esc(p.nom || 'Sans nom')}</button>`;
  $('pages').innerHTML = j.pages.map(bouton).join('');
  $('pagesCote').innerHTML = (j.cote || []).map(bouton).join('');
  $('coteTitre').hidden = $('pagesCote').hidden = !(j.cote || []).length;
  const c = $('cote'), b = c.querySelector('[data-p][aria-pressed="true"]');   // sur le téléphone, la page ouverte reste visible dans la bande
  if(b && c.scrollWidth > c.clientWidth + 2){ const r = b.getBoundingClientRect(), rc = c.getBoundingClientRect(); if(r.left < rc.left) c.scrollLeft += r.left - rc.left - 10; else if(r.right > rc.right) c.scrollLeft += r.right - rc.right + 10; }
}
function ouvrirPage(id){
  if(FENW){ FENW = null; cleCalques = ''; }   // V97 : une autre page : la fenêtre se referme
  const j = jeuCourant(), av = j && trouver(toutes(j), sel.page), ap = j && trouver(toutes(j), id), ty = x => x ? x.type || '' : '';
  if(ap && ty(ap) !== ty(av)) famille = ap.type === 'enigme' ? 'enigme' : ap.type === 'parametrage' ? 'param' : ap.type === 'personnages' ? 'persos' : 'fond';   // V32 : une énigme s'ouvre sur sa structure
  sel.page = id; sel.el = null; if(onglet !== 'page') choisirOnglet('page'); else { rendreCote(); rendrePanneau(); appliquer(); } }
/* V63 : ranger en glissant (Luc, 08/12 : « la case que je maintiens, elle se déplace avec ma flèche, mais la case qui va se déplacer en automatique derrière, elle, on la voit
   se glisser et remonter ou redescendre en fonction de mon déplacement, mais de façon régulière, pas d'un coup sec » ; « à allure raisonnable ») : la chose tenue suit la souris
   ou le doigt ; les autres se poussent en 0,22 s pour lui faire la place ; lâchée, elle glisse à sa place (0,16 s), puis o.fin(l'ordre) (null : rien n'a changé).
   L : les choses, dans l'ordre ; de : celle qui est tenue ; o.axe : 'y' (une colonne), 'x' (une ligne) ou '' (des onglets sur plusieurs rangs) ; o.sc : ce qui défile. */
function glisseur(L, de, o){
  const R = L.map(n => n.getBoundingClientRect()), n = L[de], ax = o.axe || '', sc = o.sc || null, zoom = o.zoom || 1;
  const ecart = R.map((q, i) => i < R.length - 1 ? (ax === 'y' ? R[i + 1].top - q.bottom : R[i + 1].left - q.right) : 0);   // l'écart après chaque rang
  const g = {vers: de, x: o.x, y: o.y, s0: sc ? [sc.scrollLeft, sc.scrollTop] : [0, 0], vit: 0, raf: 0};
  n.classList.add('tenu'); document.documentElement.classList.add('agrippe');
  L.forEach(m => { m.style.transition = m === n || RM ? 'none' : 'transform .22s ease'; });
  const ordre = () => { const a = L.map((m, k) => k).filter(k => k !== de); a.splice(g.vers, 0, de); return a; };
  const places = () => { const a = ordre(), D = [];
    if(ax === 'y'){ let y = R[0].top; a.forEach((k, i) => { D[k] = [0, Math.round((y - R[k].top)*10)/10]; y += R[k].height + ecart[i]; }); }
    else if(ax === 'x'){ let x = R[0].left; a.forEach((k, i) => { D[k] = [Math.round((x - R[k].left)*10)/10, 0]; x += R[k].width + ecart[i]; }); }
    else a.forEach((k, i) => { D[k] = [R[i].left - R[k].left, R[i].bottom - R[k].bottom]; });   // le bas : l'onglet ouvert est plus haut
    return D; };
  const tr = (d, plus) => d[0] || d[1] || plus ? `translate(${d[0]}px, ${d[1]}px)${plus || ''}` : '';
  g.bouger = (x, y) => {
    g.x = x; g.y = y;
    const ds = sc ? [sc.scrollLeft - g.s0[0], sc.scrollTop - g.s0[1]] : [0, 0];
    const dx = ax === 'y' ? 0 : x - o.x + ds[0], dy = ax === 'x' ? 0 : y - o.y + ds[1];
    n.style.transform = tr([dx, dy], zoom !== 1 ? ` scale(${zoom})` : '');
    const c = R[de], cx = c.left + c.width/2 + dx, cy = c.top + c.height/2 + dy;
    let vers = de, mieux = Infinity;
    R.forEach((q, k) => { const e = ax === 'y' ? Math.abs(cy - (q.top + q.height/2)) : ax === 'x' ? Math.abs(cx - (q.left + q.width/2)) : Math.hypot(cx - (q.left + q.width/2), (cy - (q.top + q.height/2))*1.6);
      if(e < mieux){ mieux = e; vers = k; } });
    if(vers !== g.vers){ g.vers = vers; try{ if(o.doigt && navigator.vibrate) navigator.vibrate(6); }catch(er){} const D = places(); L.forEach((m, k) => { if(k !== de) m.style.transform = tr(D[k]); }); }
    if(sc){   // près du bord de ce qui défile : ça défile tout seul
      const z = sc.getBoundingClientRect(), bord = 36, p = ax === 'x' ? x : y, a0 = ax === 'x' ? z.left : z.top, a1 = ax === 'x' ? z.right : z.bottom;
      const v = p < a0 + bord ? p - (a0 + bord) : p > a1 - bord ? p - (a1 - bord) : 0; g.vit = v ? Math.max(-8, Math.min(8, v/4)) : 0;
      if(g.vit && !g.raf) g.raf = requestAnimationFrame(() => { g.raf = 0; if(!g.vit || g.fini) return; if(ax === 'x') sc.scrollLeft += g.vit; else sc.scrollTop += g.vit; g.bouger(g.x, g.y); });
    }
  };
  g.poser = annule => {
    g.fini = true; if(g.raf) cancelAnimationFrame(g.raf); document.documentElement.classList.remove('agrippe');
    const a = annule ? null : ordre(), bouge = !!a && a.some((k, i) => k !== i), D = bouge ? places() : null;
    const fin = () => { L.forEach(m => { m.style.transition = ''; m.style.transform = ''; }); n.classList.remove('tenu'); o.fin(bouge ? a : null); };
    if(RM){ fin(); return bouge; }
    n.style.transition = 'transform .16s ease'; n.style.transform = D ? tr(D[de]) : '';
    if(!bouge) L.forEach(m => { if(m !== n) m.style.transform = ''; });
    setTimeout(fin, 170);
    return bouge;
  };
  return g;
}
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
  if(!t.g){ const liste = $('pages'), L = [...liste.children].filter(x => x.dataset.p);   // V63 : elle suit la flèche ; les autres glissent en douceur
    t.g = glisseur(L, L.indexOf(t.b), {axe: getComputedStyle(liste).flexDirection === 'column' ? 'y' : 'x', sc: $('cote'), x: t.x0, y: t.y0, zoom: 1.04, doigt: e.pointerType !== 'mouse',
      fin: a => { if(!a) return; const j = jeuCourant(), avant = j.pages[0], ids = a.map(k => L[k].dataset.p);
        j.pages.sort((x, y) => ids.indexOf(x.id) - ids.indexOf(y.id)); pagesBougees(j, avant); }}); }
  if(Math.hypot(e.clientX - t.x0, e.clientY - t.y0) > 6) t.bouge = true;
  t.g.bouger(e.clientX, e.clientY);
});
$('cote').addEventListener('touchmove', e => { if(tirage && tirage.actif && tirage.trier) e.preventDefault(); }, {passive: false});   // la page tenue : la bande ne défile pas sous le doigt
const finTirage = e => {
  const t = tirage; if(!t || e.pointerId !== t.pid) return;
  clearTimeout(t.minuterie); tirage = null;
  if(t.pan){ bloquerClic = Date.now(); return; }
  if(!t.actif) return;
  bloquerClic = Date.now();
  t.b.classList.remove('saisie'); $('pages').classList.remove('tri');
  const bouge = t.g ? t.g.poser(e.type !== 'pointerup') : false;   // V63 : elle glisse à sa place, puis l'ordre est gardé
  if(!bouge && !t.bouge && e.type === 'pointerup') menuPage(t.id, e.clientX, e.clientY);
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
function fonctionsVers(j, id){ toutes(j).forEach(q => q.elements.forEach(e => { if(e.fonction && (e.fonction.type === 'page' || e.fonction.type === 'voir') && e.fonction.cible === id) e.fonction = {type: 'rien'}; })); }   // V64 : « Voir » aussi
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
  const inp = document.createElement('textarea'); inp.rows = 1; inp.className = 't1 renommer'; inp.value = p.nom || ''; inp.autocomplete = 'off';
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
    <button type="button" role="menuitem" data-a="nom"><i aria-hidden="true">✎</i>Renommer</button>
    ${p.elements.length ? `<button type="button" role="menuitem" data-a="copier"><i aria-hidden="true">⇄</i>Reprendre la mise en page ${format === 'tel' ? 'de l\'ordinateur' : 'du téléphone'}</button>` : ''}
    ${deCote ? '' : `<hr><button type="button" role="menuitem" data-a="haut"${i <= 0 ? ' disabled' : ''}><i aria-hidden="true">↑</i>Plus tôt dans le jeu</button>
    <button type="button" role="menuitem" data-a="bas"${i >= j.pages.length - 1 ? ' disabled' : ''}><i aria-hidden="true">↓</i>Plus tard dans le jeu</button>`}
    <hr>
    ${deCote ? '<button type="button" role="menuitem" data-a="remettre"><i aria-hidden="true">↩</i>Remettre dans le jeu</button>'
             : `<button type="button" role="menuitem" data-a="cote"${off}><i aria-hidden="true">⇣</i>Mettre de côté</button>`}
    <button type="button" role="menuitem" data-a="archiver"${off}><i aria-hidden="true">🗂</i>Archiver dans la galerie</button>
    <button type="button" role="menuitem" class="danger" data-a="suppr"${off}><i aria-hidden="true">🗑</i><span>Supprimer</span></button>`;
  ouvrirCtx(h, x, y, (a, b) => {
    if(a === 'suppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.querySelector('span').textContent = 'Sûr ? Toucher encore'; return; } fermerCtx(); supprimerPage(j, p); return; }
    fermerCtx();
    if(a === 'nom') renommerPage(id);
    else if(a === 'copier'){ p.mises[format] = clone(p.mises[AUTRE[format]] || {}); changer(true); if(ONGLETS.includes(onglet)) rendrePanneau(); }
    else if(a === 'haut' || a === 'bas') bougerPage(j, p, a === 'haut' ? -1 : 1);
    else if(a === 'cote') mettreDeCote(j, p);
    else if(a === 'remettre') remettre(j, p);
    else if(a === 'archiver') archiverPage(j, p);
  });
}

/* ---------- le menu du clic droit (appui long sur le téléphone) ---------- */
const MC = $('menuCtx');
let mcAction = null;
let ctxA = 0;   // V31 : quand le menu s'est ouvert (la liste qui finit de défiler juste avant ne le referme pas)
function ouvrirCtx(html, x, y, action){
  MC.innerHTML = html; mcAction = action; ctxA = Date.now();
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
$('panneau').addEventListener('scroll', () => { if(Date.now() - ctxA > 250) fermerCtx(); }, {passive: true});
const grasDe = e => typeof e.gras === 'boolean' ? e.gras : (e.type === 'touche' || e.style === 'titre');
function basculer(e, quoi){ if(quoi === 'gras') e.gras = !grasDe(e); else e.italique = !e.italique; changer(true); }
function ecrireDans(id){   // écrire le texte directement dans l'aperçu
  if(mode !== 'modifier') return;
  appliquer(); const m = M(); if(!m || !m.ecrire) return;
  try{ jeu.focus(); }catch(er){}
  m.ecrire(id);
}
/* V43 (Luc, 06/12 : « faire des insertions qui permettent de descendre tout l'ensemble de ce qu'il y a après […] Et que cet espace libre, je puisse le réguler […]
   j'ai toujours les traits de l'espace libre » ; « mettre des éléments qui étaient sur l'un au-dessus de l'autre, pas de les mettre gauche-droite […] sans avoir à
   tout déplacer un par un ») : un espace (type 'espace', toute la largeur, sur ce format seulement) pousse tout ce qui est dessous ; plus haut ou plus bas, ce qui
   est dessous suit ; retiré, tout remonte. Sur l'ordinateur, « En une colonne » range toute la page au centre, l'un au-dessus de l'autre, dans l'ordre. */
function pousser(p, f, y0, d, sauf){   // tout ce qui commence à y0 ou plus bas descend de d (ou remonte, si d < 0)
  if(!d) return;
  p.elements.forEach(x => { if(x.id === sauf) return; const m = mise(p, f, x.id); if(m.plein && x.type === 'image') return; if(+m.y >= y0 - .3) m.y = Math.max(0, +(+m.y + d).toFixed(1)); });
}
function insererEspace(p, e, ou){
  const f = format, m = mise(p, f, e.id), y0 = +(ou === 'dessus' ? +m.y : +m.y + +m.h).toFixed(1), H = DEF.espace[f].h, s = {id: nouvelId('es'), type: 'espace'};
  pousser(p, f, y0, H, null);
  p.elements.push(s); p.mises[f][s.id] = {x: 0, y: y0, l: 100, h: H, z: 0};
  p.mises[AUTRE[f]][s.id] = Object.assign({z: 0}, DEF.espace[AUTRE[f]], {cache: true});   // sur l'autre format, rien ne bouge
  sel.el = s.id; changer(true); rendreCalques(); rendreFiche();
  etat('Un espace ' + (ou === 'dessus' ? 'au-dessus' : 'au-dessous') + ' : tire son rond blanc pour le régler ; clic droit pour le retirer.', 'ok');
}
function retirerEspace(p, e){
  ['tel', 'pc'].forEach(f => { const m = (p.mises[f] || {})[e.id]; if(m && !m.cache) pousser(p, f, +m.y + +m.h, -(+m.h), e.id); });
  supprimerEl(p, e);
}
function enColonne(p){   // sur l'ordinateur : tout au centre, l'un au-dessus de l'autre, dans l'ordre où on lit la page
  const f = 'pc', L = p.elements.filter(e => !e.cote).map(e => ({e, m: mise(p, f, e.id)})).filter(x => !x.m.cache && !(x.m.plein && x.e.type === 'image'));
  if(!L.length) return;
  let doc = null; try{ doc = $('jeu').contentDocument; }catch(er){}
  const sc = doc && doc.getElementById('scene'), H = sc ? sc.clientHeight : 0;
  const vrai = x => { const n = doc && doc.querySelector('.el[data-id="' + x.e.id + '"]'); return n && H ? n.offsetHeight/H*100 : 0; };
  L.forEach(x => { x.y = +x.m.y || 0; x.b = x.y + Math.max(+x.m.h || 0, vrai(x)); x.x = +x.m.x || 0; x.d = x.x + (+x.m.l || 0); });
  // l'ordre de lecture : ce qui est l'un sous l'autre, de même largeur et tout près (une photo, son nom, son histoire) reste ensemble ;
  // puis ces groupes, de haut en bas, et ceux qui sont côte à côte, de gauche à droite
  const chef = L.map((x, k) => k), racine = k => chef[k] === k ? k : (chef[k] = racine(chef[k]));
  L.forEach((a, i) => L.forEach((b, k) => { if(k <= i) return;
    const recouvre = Math.min(a.d, b.d) - Math.max(a.x, b.x), large = Math.max(a.d - a.x, b.d - b.x), ecart = Math.max(a.y, b.y) - Math.min(a.b, b.b);
    if(large > 0 && recouvre > .5*large && ecart < 5) chef[racine(i)] = racine(k); }));
  const G = {}; L.forEach((x, k) => { const r = racine(k); (G[r] = G[r] || {L: [], y: 1e9, x: 1e9, b: -1e9}).L.push(x); });
  const groupes = Object.values(G); groupes.forEach(g => { g.y = Math.min(...g.L.map(x => x.y)); g.b = Math.max(...g.L.map(x => x.b)); g.x = Math.min(...g.L.map(x => x.x)); g.L.sort((a, b) => a.y - b.y || a.x - b.x); });
  const ordre = [], tri = groupes.sort((a, b) => a.y - b.y || a.x - b.x);
  for(let k = 0; k < tri.length;){
    const bande = [tri[k]]; let bas = tri[k].b; k++;
    while(k < tri.length && tri[k].y < bas - .5){ bande.push(tri[k]); bas = Math.max(bas, tri[k].b); k++; }
    bande.sort((a, b) => a.x - b.x).forEach(g => ordre.push(...g.L));
  }
  ordre.forEach(x => { const m = x.m;
    if(x.e.type === 'espace'){ m.x = 0; m.l = 100; return; }
    const l0 = +m.l || 50, l = x.e.type === 'texte' ? Math.min(70, Math.max(l0, 50)) : Math.min(l0, 70);   // un texte se lit sur une bonne largeur ; le reste garde la sienne
    if(x.e.type === 'image') m.h = +(+m.h*l/l0).toFixed(1);   // une image garde sa forme
    if(x.e.type === 'texte' && doc) m.h = 1;   // plus large, un texte est moins haut : sa hauteur se relit dans l'aperçu
    m.l = +l.toFixed(1); m.x = +((100 - l)/2).toFixed(1); });
  appliquer();
  let y = Math.max(2, Math.min(...L.map(x => x.y)));
  ordre.forEach(x => { if(x.e.type === 'texte' && doc) x.m.h = +Math.max(2, vrai(x)).toFixed(1);
    x.m.y = +y.toFixed(1); y += Math.max(+x.m.h || 0, vrai(x)) + 2; });
}
const IC_OEIL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const IC_CACHE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/><path d="M4 20L20 4" stroke="currentColor" stroke-width="1.8"/></svg>';
/* V57 (Luc, 08/12 : « l'œil qui permet de dire vu, et quand l'œil est barré, masqué, je veux la même chose pour toutes les zones où il est marqué sur le téléphone, montré […]
   les deux yeux soient au même alignement vertical […] inutile d'aller sur le côté droit de la colonne, il faut être pas loin du mot ») : partout, « Montré / Caché » devient un œil,
   juste après son mot ; le toucher montre ou cache (l'œil barré : caché) */
const oeilB = (vu, a, quoi, id) => { const t = (vu ? 'Montré' : 'Caché') + (quoi ? ' ' + quoi : '') + ' : le toucher pour ' + (vu ? 'le cacher' : 'le montrer');
  return `<button type="button" class="oeil-b"${id ? ` id="${id}"` : ''}${a ? ` data-a="${esc(a)}"` : ''} aria-pressed="${!!vu}" title="${esc(t)}" aria-label="${esc(t)}">${vu ? IC_OEIL : IC_CACHE}</button>`; };
const ligneOeil = (lib, vu, a, quoi, cls) => `<div class="ligne-oeil${cls ? ' ' + cls : ''}"><span class="lib">${esc(lib)}</span>${oeilB(vu, a, quoi)}</div>`;
function supprimerParTouche(){   // V56 : la touche Suppr retire l'élément choisi (un bloc de l'énigme se cache, comme dans son menu) ; ↶ le fait revenir
  if(mode !== 'modifier') return false;
  const p = pageCourante(), e = p && sel.el && trouver(p.elements, sel.el); if(!e || e.cote) return false;
  if(e.type === 'bloc'){ if(p.type !== 'enigme' || e.bloc === 'pions') return false;
    const bl = (p.enigme.blocs || []).find(x => x.id === e.bloc); if(!bl) return false; bl.cache = true; sel.el = null; changer(true); rendreCalques(); }
  else supprimerEl(p, e);
  fermerCtx(); return true;
}
const toucheSuppr = (ev, retour) => (ev.key === 'Delete' || (retour && ev.key === 'Backspace')) && !ev.ctrlKey && !ev.metaKey && !ev.altKey;
document.addEventListener('keydown', ev => {   // V58 : les flèches du clavier déplacent un peu ce qui est choisi dans l'aperçu (Maj : dix fois plus), quand rien d'autre ne les prend
  if(!/^Arrow/.test(ev.key) || ev.ctrlKey || ev.metaKey || ev.altKey || mode !== 'modifier' || champ(ev.target) || !$('menuCtx').hidden || !$('confVoile').hidden || !$('cleVoile').hidden || !$('menu').hidden) return;
  if(ev.target !== document.body && !ev.target.closest('#boite')) return;
  const m = M(); if(m && m.fleche && m.fleche(ev.key, ev.shiftKey)) ev.preventDefault();
});
document.addEventListener('keydown', ev => {   // dans l'atelier : seulement Suppr (pas la touche ⌫), et pas dans une case ni un menu
  if(!toucheSuppr(ev, false) || champ(ev.target) || !$('menuCtx').hidden || !$('confVoile').hidden || !$('cleVoile').hidden || !$('menu').hidden) return;
  if(ev.target !== document.body && !ev.target.closest('#boite, #calques, .onglets-dos')) return;
  if(supprimerParTouche()) ev.preventDefault();
});
function supprimerEl(p, e){
  p.elements.splice(p.elements.indexOf(e), 1); delete p.mises.tel[e.id]; delete p.mises.pc[e.id];
  sel.el = null; changer(true); rendreCalques(); rendreFiche();
}
/* V100 (Luc, sur sa tablette : « ça déplaçait l'énigme sur la page et je n'arrivais pas à la bloquer ») : « Bloquer à sa place » (le menu de l'élément, et une ligne de son dossier) ;
   bloqué, il ne se glisse ni ne s'agrandit plus dans l'aperçu (le glisser y fait défiler), il se choisit toujours pour être réglé. Gardé sur ce format (sa mise : bloque) ; le jeu l'ignore */
const bloqueDe = (p, id) => !!(p && id && mise(p, format, id).bloque);
const libBloque = v => v ? '🔓 Débloquer' : '🔒 Bloquer à sa place';
function basculerBloque(p, id){ const m = mise(p, format, id); if(m.bloque) delete m.bloque; else m.bloque = true; changer(true);
  document.querySelectorAll('[data-bloque]').forEach(b => { if(b.dataset.bloque !== id) return; b.setAttribute('aria-pressed', String(!!m.bloque)); b.textContent = libBloque(!!m.bloque); }); }
const ligneBloque = (p, e) => e ? `<div class="rangee r-bloque"><button type="button" class="petit b-bloque" data-bloque="${esc(e.id)}" aria-pressed="${bloqueDe(p, e.id)}" title="Bloqué : il ne se déplace plus en le glissant dans l’aperçu (il se règle toujours)">${libBloque(bloqueDe(p, e.id))}</button></div>` : '';
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-bloque]'); if(!b) return; const p = pageCourante(); if(p && trouver(p.elements, b.dataset.bloque)) basculerBloque(p, b.dataset.bloque); });
function menuElement(id, x, y){
  const p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
  sel.el = id;
  const blocE = e.type === 'bloc', T0 = blocE ? 16 : 18, bacE = blocE && e.bloc === 'pions';   // V39 : le bac des pions n'a ni lettres ni alignement   // V37 : un bloc d'énigme : ses lettres, sa taille, sa place ; il se cache au lieu de se supprimer
  const BORNES = {taille: [8, 200, 2, ''], l: [3, 100, 2, ' %'], h: [2, 100, 1, ' %']};
  const ligne = (k, lib, v) => `<div class="ctx-pas"><span>${lib}</span><button type="button" data-a="${k}-" aria-label="${lib} : moins">−</button><output>${String(Math.round(v*10)/10).replace('.', ',')}${BORNES[k][3]}</output><button type="button" data-a="${k}+" aria-label="${lib} : plus">+</button></div>`;
  const dessiner = () => {
    const m = mise(p, format, e.id), plein = !!(m.plein && e.type === 'image'), txt = e.type === 'texte' || e.type === 'touche';
    let h = `<p class="ctx-titre">${TYPES[genre(e)][0]} ${esc(nomDe(e))}</p>`;
    if(e.type === 'espace') return h + ligne('h', 'Sa hauteur', +m.h) + '<p class="ctx-note">Tout ce qui est dessous suit.</p>'   // V43
      + '<hr><button type="button" role="menuitem" class="danger" data-a="sansespace"><i aria-hidden="true">✕</i><span>Retirer l’espace</span></button>';
    if(txt) h += `<button type="button" role="menuitem" data-a="ecrire"><i aria-hidden="true">✎</i>Écrire le texte</button>`;
    if(txt || (blocE && !bacE)) h += `<div class="ctx-ligne"><button type="button" role="menuitemcheckbox" data-a="gras" aria-checked="${grasDe(e)}"><b>G</b>&nbsp;Gras</button><button type="button" role="menuitemcheckbox" data-a="italique" aria-checked="${!!e.italique}"><em>I</em>&nbsp;<em>Italique</em></button></div>`;
    if(e.type === 'texte' || (blocE && !bacE)) h += `<div class="ctx-ligne" role="group" aria-label="L'alignement">${ALIGNS.map(([v, t]) => `<button type="button" role="menuitemradio" class="ctx-al" data-a="align:${v}" aria-checked="${(m.align || 'left') === v}" title="${t}" aria-label="${t}">${icAlign(v)}</button>`).join('')}</div>`;   // V56 : les logos de Windows
    if(txt || (blocE && !bacE)) h += ligne('taille', 'Taille du texte', +m.taille || T0);
    if(!plein) h += ligne('l', 'Largeur', +m.l) + ligne('h', 'Hauteur', +m.h);
    if(!plein) h += '<hr><div class="ctx-ligne"><button type="button" role="menuitem" data-a="espace:dessus">⇡ Un espace au-dessus</button><button type="button" role="menuitem" data-a="espace:dessous">⇣ Un espace au-dessous</button></div>';   // V43
    h += `<hr><div class="ctx-ligne"><button type="button" role="menuitem" data-a="devant">Mettre devant</button><button type="button" role="menuitem" data-a="derriere">Mettre derrière</button></div>
      <button type="button" role="menuitemcheckbox" data-a="bloquer" aria-checked="${!!m.bloque}"><i aria-hidden="true">${m.bloque ? '🔓' : '🔒'}</i>${m.bloque ? 'Débloquer' : 'Bloquer à sa place'}</button>
      <button type="button" role="menuitem" data-a="reglages"><i aria-hidden="true">⚙</i>Tous ses réglages</button>
      ${blocE ? (p.type === 'enigme' && !bacE ? '<hr><button type="button" role="menuitem" data-a="cacher"><i aria-hidden="true">◌</i>Cacher ce bloc</button>' : '')
        : '<hr><button type="button" role="menuitem" class="danger" data-a="suppr"><i aria-hidden="true">🗑</i><span>Supprimer</span></button>'}`;
    return h;
  };
  ouvrirCtx(dessiner(), x, y, (a, b) => {
    const m = mise(p, format, e.id);
    if(a === 'ecrire'){ fermerCtx(); ecrireDans(e.id); return; }
    if(a.indexOf('espace:') === 0){ fermerCtx(); insererEspace(p, e, a.slice(7)); return; }   // V43
    if(a === 'sansespace'){ fermerCtx(); retirerEspace(p, e); return; }
    if(a === 'cacher'){ fermerCtx(); const bl = (p.enigme.blocs || []).find(x => x.id === e.bloc); if(bl) bl.cache = true; sel.el = null; changer(true); rendreCalques(); return; }
    if(a === 'reglages'){ fermerCtx(); ficheOuverte = true; if(onglet !== 'page') choisirOnglet('page'); else { rendreCalques(); rendreFiche(); } const c = blocE ? $(panneauBlocs(p)).querySelector('.q-ligne.ouvert') : $('calques').querySelector('.dossier'); if(c) c.scrollIntoView({block: 'start', behavior: RM ? 'auto' : 'smooth'}); return; }
    if(a === 'suppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.querySelector('span').textContent = 'Sûr ? Toucher encore'; return; } fermerCtx(); supprimerEl(p, e); return; }
    if(a === 'gras' || a === 'italique'){ basculer(e, a); rendreFiche(); redessinerCtx(dessiner(), a); return; }
    if(a === 'bloquer'){ basculerBloque(p, e.id); redessinerCtx(dessiner(), a); return; }   // V100
    if(a.indexOf('align:') === 0) m.align = a.slice(6);
    else if(a === 'devant' || a === 'derriere') ordre(p, e, a === 'devant');
    else if(/^(taille|l|h)[+-]$/.test(a)){
      const k = a.slice(0, -1), [mini, maxi, saut] = BORNES[k], v = k === 'taille' ? (+m.taille || T0) : +m[k];
      const nv = Math.min(maxi, Math.max(mini, Math.round((v + (a.slice(-1) === '+' ? saut : -saut))*10)/10));
      if(e.type === 'espace' && k === 'h') pousser(p, format, +m.y + +m.h, nv - +m.h, e.id);   // V43 : ce qui est dessous suit
      m[k] = nv;
    }
    changer(true); rendreCalques(); rendreFiche();
    if(a === 'devant' || a === 'derriere') fermerCtx(); else redessinerCtx(dessiner(), a);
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
/* V84 (Luc, 09/12 : « quand je clique sur le jeu, j'ai la proposition du jeu 1, ou le jeu 2, le jeu 3, le jeu 4. Je peux changer […] de jeu » ; « que visuellement rien ne change ») :
   toucher le nom du jeu : la liste des jeux (le jeu ouvert coché) ; en bas, sa fiche (« Le jeu ») */
// V85 (Luc, 10/12 : « c'est en cliquant sur la ligne de jeu que se développait la proposition des 4 jeux. Pas quand je cliquais sur jeu 4 ») :
// la liste s'ouvre sous le titre « Le jeu » ; le nom du jeu ouvre sa fiche. Sur téléphone, le titre est caché : le nom garde la liste.
const titreJeuVu = () => !!$('jeuTitre').offsetParent;
$('jeuTitre').onclick = () => { if(!estPerso(jeuCourant())) listeJeux(); };
$('jeuTitre').onkeydown = e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); listeJeux(); } };
$('jeuNom').onclick = () => { if(titreJeuVu()) choisirOnglet('jeu'); else listeJeux(); };
function listeJeux(){
  const r = (titreJeuVu() ? $('jeuTitre') : $('jeuNom')).getBoundingClientRect();
  ouvrirCtx(P.jeux.map(j => `<button type="button" role="menuitemradio" aria-checked="${j.id === sel.jeu}" data-a="j:${esc(j.id)}"><i aria-hidden="true">${j.id === sel.jeu ? '✓' : ''}</i>${esc(j.nom || 'Sans nom')}</button>`).join('')
    + `<hr class="ctx-sep"><button type="button" role="menuitem" data-a="neuf"><i aria-hidden="true">＋</i>Nouveau jeu</button>`, r.left, r.bottom + 4,   // V102 (Luc, 11/12 : « au lieu de son concept, ses images […] le logo plus […] nouveau jeu »)
    a => { fermerCtx(); if(a === 'neuf') nouveauJeu(); else if(a.indexOf('j:') === 0 && a.slice(2) !== sel.jeu) ouvrirJeu(a.slice(2)); else if(a.indexOf('j:') === 0) choisirOnglet('jeu'); });
}
$('jeuNom').addEventListener('contextmenu', e => {   // clic droit (appui long sur le téléphone) : son menu
  e.preventDefault();
  const j = jeuCourant(); if(!j) return;
  let x = e.clientX, y = e.clientY; if(!x && !y){ const r = $('jeuNom').getBoundingClientRect(); x = r.left; y = r.bottom; }
  ouvrirCtx(`<p class="ctx-titre">${esc(j.nom || 'Sans nom')}</p><button type="button" role="menuitem" data-a="nom"><i aria-hidden="true">✎</i>Renommer</button>`
    + `<button type="button" role="menuitem" data-a="suppr"><i aria-hidden="true">🗑</i>Supprimer</button>`, x, y, a => { fermerCtx(); if(a === 'suppr') supprimerJeuDemande(j); if(a === 'nom') renommerJeu(); });   // V37 (Luc : « je veux qu'il soit marqué renommer »)
});
function renommerJeu(){   // le nom s'écrit à la place du bouton, comme pour une page
  const j = jeuCourant(), b = $('jeuNom'); if(!j) return;
  const inp = document.createElement('textarea'); inp.rows = 1; inp.className = 't1 renommer'; inp.id = 'jeuNomEcrit'; inp.value = j.nom || ''; inp.autocomplete = 'off';
  inp.setAttribute('aria-label', 'Le nom du jeu');
  b.hidden = true; b.after(inp); inp.focus(); inp.select();
  let fini = false;
  const finir = garder => {
    if(fini) return; fini = true;
    const v = inp.value.trim(); inp.remove(); b.hidden = false;
    if(garder && v && v !== j.nom){ j.nom = v; changer(false); }
    rendreCote(); if(onglet === 'jeu') rendreJeu();
  };
  inp.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); finir(true); } else if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); finir(false); } };
  inp.onblur = () => finir(true);
}
$('ajouterPage').onclick = () => { const r = $('ajouterPage').getBoundingClientRect(); menuAjouter(r.left, r.bottom + 4); };   // V32 : un tableau, une énigme, ou la page de paramétrage

/* ---------- Mise en page ---------- */
function libelle(e){
  if(e.type === 'bloc'){ if(/^f-/.test(e.bloc || '')){ const f = trouver(P.personnages, e.bloc.slice(2)); return 'Carte : ' + (f ? f.nom || 'Sans nom' : 'un personnage'); }   // V41
    return (QE() && (QE().NOMS[e.bloc] || (QE().PNOMS || {})[e.bloc] || (QE().FNOMS || {})[e.bloc])) || ''; }   // V37 ; V38 : un bloc de la page de paramétrage
  if(e.type === 'image'){ const im = trouver(P.images, e.image); return e.nom || (im ? im.nom : ''); }   // V28 : pas encore choisie : rien
  if(e.type === 'photo') return e.theme || (e.texte || '').split('\n')[0].slice(0, 42) || 'Photo';   // V94
  return (e.texte || '').split('\n')[0].slice(0, 42) || TYPES[genre(e)][1];
}
const nomDe = e => libelle(e) || TYPES[genre(e)][1];   // dans les menus et les bulles : « Image » plutôt que rien
function rendreMiseEnPage(){
  const p = pageCourante(); if(!p) return;
  if(assurerVideoTexte(p)) changer(true);   // V97 : le texte d'une vidéo devient un texte de la page
  if(document.activeElement !== $('pgTitre')) $('pgTitre').textContent = p.nom || '';   // V37 : le nom s'écrit dans le titre même
  const fw = p.type === 'fenetre' && FENW, bar = $('fenpBarre'); $('pgTitre').hidden = !!fw; bar.hidden = !fw;   // V97 : une fenêtre : son nom, le retour à l'énigme
  if(fw){ const pg = pageReelle(); $('fenpNom').textContent = fenNom(FENW); $('fenpDe').textContent = pg ? pg.nom || '' : ''; $('fenpSuppr').hidden = FENW.cle !== 'indice'; $('fenpRetour').textContent = FENW.cle === 'pf' ? '↩ La page' : FENW.el ? '↩ La vidéo' : FENW.cle === 'sous' ? '↩ L’énigme 1' : '↩ L’énigme'; }
  rendreCalques(); rendreFiche();   // la page elle-même (nom, fond, place…) : clic droit sur elle, dans la liste des pages
}
const POLICES = [['elegante', 'Élégante', '"Cormorant Garamond",Georgia,serif'], ['simple', 'Simple', 'Inter,system-ui,sans-serif'], ['gravee', 'Gravée', 'Cinzel,Georgia,serif'],
                 ['manuscrite', 'Manuscrite', '"Dancing Script",cursive'], ['machine', 'Machine à écrire', '"Special Elite","Courier New",monospace'], ['gothique', 'Gothique', 'UnifrakturMaguntia,Georgia,serif']];
const ENCRES = [['#ece4d6', 'Ivoire'], ['#ffffff', 'Blanc'], ['#e8c170', 'Or'], ['#b3261e', 'Rouge sang'], ['#7cc4b0', 'Vert d\'eau'], ['#9fc3e8', 'Bleu pâle'], ['#b9a3d6', 'Lilas'], ['#14201d', 'Noir']];
// V21 : la Chronologie : comment chaque fond, chaque élément arrive (et repart)
const ARRIVEES = [['direct', 'D\'un coup'], ['fondu', 'En fondu'], ['arriere', 'Depuis l\'arrière'], ['agrandir', 'En s\'agrandissant'], ['dessus', 'Du dessus'],
                  ['droite', 'De la droite'], ['cotegauche', 'De la gauche'], ['dessous', 'Du bas']];
const ARRIVEES_TEXTE = [['lettres', 'Lettre par lettre'], ['gauche', 'Dévoilé de gauche à droite'], ['bas', 'En montant']];
const DEPARTS = [['aucune', 'Aucune : il reste'], ['fondu', 'En fondu'], ['arriere', 'Vers l\'arrière'], ['agrandir', 'En rétrécissant'], ['dessus', 'Vers le haut'],
                 ['droite', 'Vers la droite'], ['cotegauche', 'Vers la gauche'], ['dessous', 'Vers le bas'], ['direct', 'D\'un coup']];
const DUREE0 = {fondu: 1.2, gauche: 1.6, bas: 1.1};
const ARR_SON = [['direct', 'D\'un coup'], ['fondu', 'En fondu']], DEP_SON = [['aucune', 'Aucune : il continue'], ['fondu', 'En fondu'], ['direct', 'D\'un coup']];   // V63 : un fond sonore   // comme le moteur, quand rien n'est réglé
const sec = v => String(Math.round(v*10)/10).replace('.', ',') + ' s';
let chrOuvert = '';   // la ligne ouverte dans la Chronologie (l'id du fond ou de l'élément)
const FAMILLES = {fond: ['Fond'], enigme: ['Énigmes'], param: ['Paramétrage'], persos: ['Les personnages'], question: ['Les questions', 'une question', 'Question'], photo: ['Les demandes photo', 'une demande photo', 'Photo'],
  fiche: ['Les fiches', 'une fiche', 'Fiche'], recap: ['Le carnet d’enquête', 'un carnet', 'Carnet'], parcours: ['Le parcours'], lien: ['Le lien internet'],   // V102
  titre: ['Titres', 'un titre', 'Titre'], texte: ['Textes', 'un texte', 'Texte'], image: ['Images', 'une image', 'Image'], video: ['Vidéos', 'une vidéo', 'Vidéo'], touche: ['Touches', 'une touche', 'Touche'],   // V97 : les vidéos à part (Luc : « sépare les vidéos des images »)
  son: ['Sons'], chrono: ['Chronologie de la page'], transition: ['Transition entre les pages']};   // V97 (Luc) : fond, titre, texte, image, vidéo, touche, son, chronologie, transition
let famille = 'fond', ficheOuverte = false, cleCalques = '';
function sousTitre(p, e, sansFonction){   // V33 : le haut du dossier d'une touche ne redit pas sa fonction (elle est juste dessous)
  const m = mise(p, format, e.id), t = [];
  if(e.type === 'touche' && !sansFonction){ const o = optionsFonction(jeuCourant(), e).find(x => x[0] === valeurFonction(e)); if(o) t.push(o[1]); }
  const a = ARRIVEES.concat(ARRIVEES_TEXTE).find(x => x[0] === e.apparition), d = +e.delai || 0;   // réglés dans la Chronologie (V21)
  if(a && a[0] !== 'direct') t.push(a[1].toLowerCase()); if(d) t.push('à ' + sec(d));
  if(m.cache) t.push('pas sur la version ' + NOM_FORMAT[format]);
  return t.join(' · ');
}
let fondSorte = 'tous', fondOuvert = '';   // V57 : le fond dont la case est ouverte (ses choix dessous)
function poserFond(p, quoi){ const F = fondCourant(p); Object.assign(F, quoi); delete F.vide; fondOuvert = ''; changer(true); rendreFond(p); }   // V57 : choisi, tout se referme sur sa case
/* V57 (Luc, 08/12 : « le fond, c'est pareil [que l'image]. Donc, je veux une case où tant que le fond n'est pas choisi dans la case, il est marqué « Choisir le fond ». Et quand on clique
   sur la case, on a la première proposition, les fonds unis ou les images […] couleur unie, on a une case dans laquelle il y a la couleur qui est dedans et on a ce petit développé […]
   Puis, de la galerie, on est le mot « tous » qui soit à droite avec son petit développé […] Et quand on a choisi […] tous, couleur unie et galerie disparaissent pour ne laisser que
   la case, le fond qui a été choisi ») : la case du fond ; dessous, quand elle est ouverte : « Couleur unie » et sa case ▾, « De la galerie » et « Tous ▾ », puis les images */
function rendreFond(p){   // l'onglet Fond : Fond 1, Fond 2… (onglets de dossier) ; chacun : une couleur unie, ou une image de la galerie (animée : un dessin ; fixe : une photo)
  const cur = fondCourant(p), i = p.fonds.indexOf(cur), dos = $('fondsDos'); fondSel = cur.id;
  dos.innerHTML = p.fonds.map((x, k) => `<button type="button" role="tab" class="dos" data-fd="${esc(x.id)}" aria-selected="${x === cur}">${esc(x.nom || 'Fond ' + (k + 1))}</button>`).join('')
    + '<button type="button" class="dos ajout" id="ajoutFond" aria-label="Ajouter un fond">＋</button>';
  dos.onclick = ev => {
    const b = ev.target.closest('[data-fd]');
    if(b){ if(b.dataset.fd !== fondSel){ fondSel = b.dataset.fd; rendreFond(p); } return; }
    if(ev.target.closest('#ajoutFond')){ const x = fondNouveau(); p.fonds.push(x); fondSel = x.id; fondOuvert = ''; changer(true); rendreFond(p); }
  };
  const sup = $('fondSuppr'); sup.hidden = i === 0; sup.textContent = 'Supprimer';   // V57 : à côté de sa case, comme pour une image
  confirmer(sup, () => { p.fonds.splice(p.fonds.indexOf(cur), 1); fondSel = (p.fonds[Math.max(0, i - 1)] || {}).id || ''; changer(true); rendreFond(p); });
  const mv = M(); if(mv && mv.voirFond) mv.voirFond(i);   // dans l'aperçu : le fond ouvert, sans ceux qui sont par-dessus
  const F = cur, im0 = trouver(P.images, F.image), vide = !!F.vide && !im0, ouvert = fondOuvert === F.id;
  const uni = !im0 && !vide ? F.couleur : '', dosF = $('fondZone').parentNode;
  if(sup.parentNode !== dosF) dosF.appendChild(sup);   // « Supprimer ce fond » sort de la case avant qu'on la refasse
  const quoi = im0 ? `<b class="fond-nom">${esc(im0.nom || 'Sans nom')}</b><small>${anime(im0) ? 'animé' : 'fixe'}</small>` : vide ? '' : '<b class="fond-nom">Couleur unie</b>';   // à côté de la case : ce qui a été choisi
  $('fondZone').innerHTML = casePh({cote: quoi, act: 'fondchoisir', id: 'fondChoisir', idChoix: 'fondChoix', im: im0 ? F.image : '', couleur: vide ? '' : F.couleur, sorte: 'image', la: 'le fond', mot: 'Choisir le fond', idee: {attr: 'id="fondIdee"', v: F.montrer, ph: AIDE_MONTRER_FD},   // V74 : son storyboard (ce qu'il doit montrer)
   
    cls: 'fond-case' + (format === 'tel' ? ' tel' : ''), ouvert,
    galerie: `<div class="oui-non fond-ligne"><span class="lib" id="lfUni">Couleur unie</span><div id="fondsUnis">${dd(`<span class="ot-fond" style="background:${esc(uni || 'transparent')}"></span>`,
        '<div class="dd-pts">' + FONDS.map(c => `<button type="button" data-fond="${c}" aria-pressed="${c === uni}" aria-label="Fond ${c}" title="Fond ${c}" style="background:${c}"></button>`).join('') + '</div>',
        {cls: 'ot-dd ot-coul fond-unis', titre: 'La couleur unie'})}</div></div>`
      + '<div class="oui-non fond-ligne"><span class="lib" id="lfGal">De la galerie</span><div class="seg" id="fondSorte" role="group" aria-label="Tous, animés ou fixes"></div></div>'
      + '<div class="fonds-galerie" id="fondsGalerie" role="group" aria-labelledby="lfGal"></div>'});
  $('fondChoisir').onclick = () => { fondOuvert = ouvert ? '' : F.id; rendreFond(p); };
  const fi = $('fondIdee'); if(fi) fi.oninput = () => { if(fi.value.trim()) F.montrer = fi.value; else delete F.montrer; changer(); };   // V74
  if(im0 && !ouvert){   // V59 : son cadrage, sur cette version (la même croix que pour un visage)
    const v = (F.cadre && F.cadre[format]) || {x: 50, y: 50}, b = (d, t, l) => `<button type="button" class="ot-b${d === 'c' ? '' : ' tenir'}" data-fcad="${d}" aria-label="${esc(l)}" title="${esc(l)}">${t}</button>`;
    $('fondZone').insertAdjacentHTML('beforeend', `<div class="ligne-pas q-cadrage" id="fondCadre"><span class="lib-pas">Le cadrage ${format === 'tel' ? 'sur le téléphone' : 'sur l’ordinateur'}</span>`
      + `<span class="joy" role="group" aria-label="L’image dans l’écran">${b('h', '▲', 'L’image vers le haut')}${b('g', '◀', 'L’image vers la gauche')}${b('c', '⊙', 'L’image au milieu')}${b('d', '▶', 'L’image vers la droite')}${b('b', '▼', 'L’image vers le bas')}</span>`
      + `<span class="q-val"></span></div>`);
    // V63 (Luc : « trop d'un coup et trop grands […] quand on garde appuyé, c'est un déplacement qui se fait fluide et régulier ») : 1 % par toucher ;
    // tenue, la flèche fait glisser l'image (10 % par seconde), l'aperçu suit en direct ; lâchée, c'est gardé
    const zc = $('fondCadre'), val = zc.querySelector('.q-val'), iF = p.fonds.indexOf(F), DIR = {g: [1, 0], d: [-1, 0], h: [0, 1], b: [0, -1]};   // l'image vers la gauche : on voit plus de sa droite
    const lire = () => Object.assign({x: 50, y: 50}, F.cadre && F.cadre[format]), bord = x => Math.max(0, Math.min(100, x));
    const dire = w => { val.textContent = w.x === 50 && w.y === 50 ? 'au milieu' : Math.round(w.x) + ' % · ' + Math.round(w.y) + ' %'; };
    const garder = w => { const c = cadreDe(Object.assign({}, F.cadre, {[format]: w})).cadre; if(c) F.cadre = c; else delete F.cadre; changer(true); };
    dire(lire());
    zc.addEventListener('pointerdown', ev => {
      const t = ev.target.closest('[data-fcad]'), D = t && DIR[t.dataset.fcad]; if(!D) return;
      const w = lire(), m = M();
      tenir(ev, t, {pas: 1, vitesse: 10, bouger: d => { w.x = bord(w.x + D[0]*d); w.y = bord(w.y + D[1]*d); dire(w); if(m && m.cadrerFond) m.cadrerFond(iF, w.x, w.y); }, fin: () => garder(w)});
    });
    zc.onclick = ev => {
      const t = ev.target.closest('[data-fcad]'); if(!t) return;
      const d = t.dataset.fcad; if(d !== 'c' && ev.detail) return;   // à la souris, au doigt : déjà fait en la tenant
      const w = lire(); if(d === 'c'){ w.x = 50; w.y = 50; } else { w.x = bord(w.x + DIR[d][0]); w.y = bord(w.y + DIR[d][1]); }
      garder(w); rendreFond(p);
      const n = $('fondCadre') && $('fondCadre').querySelector('[data-fcad="' + d + '"]'); if(n) n.focus();
    };
  }
  if(!ouvert && !vide) $('fondZone').insertAdjacentHTML('beforeend', htmlEffet(F, F.id));   // V66 : son effet visuel
  const lg = $('fondZone').querySelector('.cph-ligne'); if(lg) lg.appendChild(sup);   // V57 : comme une image : « Supprimer » à droite de la case, en haut
  $('fondsUnis').onclick = ev => {
    const b = ev.target.closest('[data-fond]'); if(!b) return;
    poserFond(p, {couleur: b.dataset.fond, image: ''});
  };
  seg($('fondSorte'), [['tous', 'Tous'], ['anime', 'Animés'], ['fixe', 'Fixes']], () => fondSorte, v => { fondSorte = v; rendreGalerieFond(p); });
  rendreGalerieFond(p);
}
function rendreGalerieFond(p){
  const box = $('fondsGalerie'), F = fondCourant(p); if(!box) return;
  box.classList.toggle('tel', format === 'tel');   // les vignettes ont la forme de l'écran : debout pour le téléphone, couchées pour l'ordinateur
  box.innerHTML = grilleImages(fondSorte, F.image, false, jeuCourant());   // V30 : rangée par chapitre ; V31 : d'abord les images du jeu
  box.onclick = ev => {
    const b = ev.target.closest('[data-fim]'); if(!b) return;
    poserFond(p, {image: b.dataset.fim});
  };
}
function rendreCalques(){
  const p = pageCourante(); if(!p) return;
  const e0 = elCourant();
  if(e0 && e0.type === 'bloc' && famille !== 'chrono'){   // V37 : un bloc de l'énigme choisi : son dossier ; V38 : de la page de paramétrage aussi (la Chronologie les a tous)
    if(p.type === 'parametrage'){ pOuvert = e0.bloc; famille = 'param'; }
    else if(p.type === 'personnages'){ const k = cleBloc(e0.bloc); if(fOuvert !== k){ fOuvert = k; fPhoto = ''; } famille = 'persos'; }   // V41
    else { if(qOuvert !== e0.bloc){ if(qOuvert === 'plan') finSolution(); qPhoto = ''; qOuvert = e0.bloc; } famille = 'enigme'; } }
  else if(e0 && famille !== 'chrono' && genre(e0) !== famille && e0.type !== 'espace') famille = genre(e0);   // l'onglet suit l'élément choisi (pas la Chronologie : elle les a tous ; V43 : ni un espace, qui se règle au clic droit)
  const typ = p.type === 'enigme' ? 'enigme' : p.type === 'parametrage' ? 'param' : p.type === 'personnages' ? 'persos' : '';   // V32 : une énigme, la page de paramétrage : le fond, elle, la transition
  const permis = FENW && FENW.cle === 'sous' ? ['fond', 'titre', 'texte', 'image', 'video', 'touche', 'son', 'enigme', 'chrono', 'transition'] : p.type === 'fenetre' ? (p.zone ? ['fond', 'titre', 'texte', 'image', 'video', 'touche'] : ['fond', 'titre', 'texte', 'image', 'video', 'touche', 'son'])   // V98 : une zone : sans son   // V97 : une fenêtre
    : typ === 'enigme' || !typ && !estPerso(jeuCourant()) && p.type !== 'fenetre' ? ['fond', 'titre', 'texte', 'image', 'video', 'touche', 'son', 'enigme', 'chrono', 'transition']   // V99 (Luc) : « Énigme(s) » entre Son et la Chronologie, sur chaque tableau
    : typ ? ['fond', typ, 'titre', 'texte', 'image', 'video', 'touche', 'son', 'chrono', 'transition']   // V63 : les sons, juste après les touches   // V37 (Luc : « image, texte, titre, touche, chronologie de la page, en plus de ce qu'il y a déjà ») ; V38 : le paramétrage aussi
    : estPerso(jeuCourant()) ? ['fond', 'parcours', 'question', 'photo', 'fiche', 'recap', 'titre', 'texte', 'image', 'video', 'touche', 'son', 'chrono', 'transition', 'lien']   // V102 : le parcours (son style, ses fenêtres), les fiches, le carnet, le lien internet   // V94 : le questionnaire : ses questions, ses demandes photo
    : ['fond', 'titre', 'texte', 'image', 'video', 'touche', 'son', 'chrono', 'transition'];
  if(!permis.includes(famille)) famille = typ && typ !== 'enigme' ? typ : 'fond';
  if(famille !== 'enigme') finSolution();
  $('familles').querySelectorAll('[data-fam]').forEach(b => { b.hidden = !permis.includes(b.dataset.fam); });
  $('familles').querySelectorAll('[data-fam]').forEach(b => { const oui = b.dataset.fam === famille; b.setAttribute('aria-selected', String(oui)); b.tabIndex = oui ? 0 : -1;
    if(oui && famVue !== famille){ famVue = famille; const f = $('familles'), rf = f.getBoundingClientRect(), rb = b.getBoundingClientRect();   // la touche choisie se voit en entier (hors du fondu des bords)
      if(rb.left < rf.left + 26) f.scrollLeft -= rf.left + 26 - rb.left; else if(rb.right > rf.right - 26) f.scrollLeft += rb.right - rf.right + 26; } });
  requestAnimationFrame(majFleches);
  $('titreFam').textContent = FAMILLES[famille][0];
  const sansMot = t => String(t || '').toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, ' ').trim();
  $('titreFam').classList.toggle('doublon', sansMot(FAMILLES[famille][0]) === sansMot(p.nom));   // V63 (Luc : « Ça n'a pas de sens de marquer 2 fois le même mot »)
  const box = $('calques'), fond = famille === 'fond', chrono = famille === 'chrono', trans = famille === 'transition', sn = famille === 'son';
  const qq = famille === 'enigme', pa = famille === 'param', pf = famille === 'persos';
  $('pgFonds').hidden = !fond; box.hidden = fond || chrono || trans || sn || qq || pa || pf; $('pgChrono').hidden = !chrono; $('pgTrans').hidden = !trans; $('pgSons').hidden = !sn; $('pgEnigme').hidden = !qq; $('pgParam').hidden = !pa; $('pgPersos').hidden = !pf;
  $('pgParcours').hidden = famille !== 'parcours'; $('pgLien').hidden = famille !== 'lien';   // V102 : le parcours, le lien internet
  if(famille !== 'parcours'){ const mv = M(); if(mv && mv.voirParcours) mv.voirParcours(''); }
  if(!fond){ const mv = M(); if(mv && mv.voirFond) mv.voirFond(null); }   // hors de l'onglet Fond : l'aperçu montre tous les fonds
  if(fond){ rendreFond(p); fenpTaille(p); cleCalques = ''; return; }   // V97 : une fenêtre : sa taille, sa place, puis son fond
  if(chrono){ rendreChrono(p); cleCalques = ''; return; }
  if(trans){ rendreTrans(p); cleCalques = ''; return; }
  if(famille === 'parcours'){ box.hidden = true; rendreParcours(); cleCalques = ''; return; }
  if(famille === 'lien'){ box.hidden = true; rendreLien(); cleCalques = ''; return; }
  if(sn){ rendreSons(p); if(p.type === 'fenetre') $('pgSons').insertAdjacentHTML('beforeend', fenMsgSon()); cleCalques = ''; return; }   // V63 ; V97 : une fenêtre : le son de son message
  if(qq){ if(p.type === 'enigme') rendreQ(p); else rendreQVide(p); cleCalques = ''; return; }   // V99 : un tableau sans énigme : « Énigme 1 », sa case pour la choisir
  if(pa){ rendreParam(p); cleCalques = ''; return; }
  if(pf){ rendrePersosPage(p); cleCalques = ''; return; }
  const [nom, un, mot] = FAMILLES[famille];
  const els = p.elements.filter(e => genre(e) === famille);   // numérotés dans l'ordre où on les a posés : « Image 1 » reste « Image 1 »
  const ouvert = ficheOuverte && e0 && genre(e0) === famille ? e0.id : '';
  const cle = [p.id, format, famille, els.map(e => e.id + (e.cote ? '*' : '')).join(','), sel.el || '', ouvert].join('|');
  if(cle !== cleCalques || !box.firstChild){   // sinon on ne refait que les textes : on ne perd pas ce qu'on écrit dans le dossier
    cleCalques = cle;
    const x = ouvert ? trouver(p.elements, ouvert) : null;
    const onglets = els.map((e, i) => `<button type="button" role="tab" class="dos${e.cote ? ' de-cote' : ''}${e.voir ? ' d-voir' : ''}${e.id === sel.el ? ' choisi' : ''}" data-el="${esc(e.id)}" aria-selected="${e.id === ouvert}"${e.voir ? ' title="Elle se montre quand on vient voir cette page"' : ''}>${p.type === 'fenetre' && e.type === 'touche' && (e.texte || '').trim() ? esc(e.texte.trim().slice(0, 24)) : p.type === 'fenetre' && FENW && FENW.cle === 'pf' && e.role && window.Parcours && Parcours.ROLES_PF[e.role] && e.role !== 'texte' && e.role !== 'titre' ? esc(Parcours.ROLES_PF[e.role]) : mot + ' ' + (i + 1)}</button>`).join('')   // V103 : dans une fenêtre du parcours, « La case où l'on écrit », « Les messages »…   // V97 : dans une fenêtre, une touche a son nom (Oui, Non, C’est noté)   // V64
      + `<button type="button" class="dos ajout" id="ajoutFam" aria-label="Ajouter ${un}">${els.length ? '＋' : '＋ Ajouter'}</button>`;
    const toZ = x && famille === 'touche' && !x.cote ? 'el|' + x.id : '';   // V62 : une touche : le stylo au bout de son nom
    const dossier = x ? `<div class="dossier${(famille === 'image' || famille === 'video') && !x.cote ? ' d-image' : ''}" data-ligne="${esc(x.id)}" role="tabpanel">
        <div class="dos-tete"${toZ ? ` data-zt="${esc(toZ)}"` : ''}><span>${x.cote ? '<b class="nom"></b><small></small>'
          : famille === 'image' || famille === 'video' ? '<b class="nom" id="imNom" contenteditable="true" spellcheck="false" role="textbox" aria-label="Le nom de l\'image"></b>'
          : famille === 'touche' ? '<b class="nom" id="toNom" contenteditable="true" spellcheck="false" role="textbox" aria-label="Ce qui est écrit sur la touche"></b>'   // V33 : son nom s'écrit ici
          : `<b class="dos-sorte">${famille === 'titre' ? 'Le titre' : famille === 'question' ? 'La question' : famille === 'photo' ? 'La demande photo' : famille === 'fiche' ? 'La fiche' : famille === 'recap' ? 'Le carnet' : 'Le texte'}</b>`}</span>${toZ ? ztB(toZ, 'la touche') : ''}${x.cote
          ? `<button type="button" class="oeil" data-remettre="${esc(x.id)}">↩ Remettre</button>`
          : (famille === 'titre' || famille === 'texte' || famille === 'question' || famille === 'photo' || famille === 'fiche' || famille === 'recap' ? `<button type="button" class="oeil oeil-ic" data-oeil="${esc(x.id)}" aria-label="Montrer ou cacher sur la version ${NOM_FORMAT[format]}"></button>` : '')   // une image, une touche : « Sur le téléphone / Sur l'ordinateur », dans son dossier
            + '<button type="button" class="dos-suppr" id="fSuppr" title="Supprimer (ou la touche Suppr du clavier)">Supprimer</button>'}</div>
        ${x.cote ? '' : '<div class="fiche-el" id="elFiche"></div>'}</div>` : '';
    box.innerHTML = `<div class="onglets-dos${x ? ' ouvert' : ''}" role="tablist" aria-label="${esc(nom)}">${onglets}</div>${dossier}`;
    box.querySelectorAll('.dos[data-el]').forEach(b => { b.onclick = () => {
      if(Date.now() - sansClicCarte < 600) return;   // un appui long vient d'ouvrir son menu
      const id = b.dataset.el;
      if(sel.el === id && ficheOuverte) ficheOuverte = false; else { sel.el = id; ficheOuverte = true; }   // toucher l'onglet du dossier ouvert le referme
      rendreCalques(); rendreFiche(); appliquer();
    }; });
    $('ajoutFam').onclick = () => { const e = ajouter(famille); rendreMiseEnPage(); if(e && e.type !== 'image') ecrireDans(e.id); else if(e) imOuvert = ''; };   // V57 (Luc, 08/12 : « je ne veux pas toutes les photos affichées nativement. Ce sera que quand je vais cliquer sur choisir ») : une image : son carré « Choisir », la galerie fermée
    box.querySelectorAll('[data-oeil]').forEach(b => { b.onclick = () => { const m = mise(p, format, b.dataset.oeil); m.cache = !m.cache; changer(true); rendreCalques(); rendreFiche(); }; });
    box.querySelectorAll('[data-remettre]').forEach(b => { b.onclick = () => { const y = trouver(p.elements, b.dataset.remettre); if(y) elDeCote(p, y, false); }; });
    if(x && (famille === 'image' || famille === 'video') && !x.cote) brancherImage(p, x);
    if(x && famille === 'touche' && !x.cote) brancherTouche(p, x);
    if(x && !x.cote){ confirmer($('fSuppr'), () => supprimerEl(p, x)); rendreFiche(); }
  }
  const d = box.querySelector('.dossier'), e = d && trouver(p.elements, d.dataset.ligne); if(!e) return;
  const m = mise(p, format, e.id), s = e.cote ? 'Mis de côté' : sousTitre(p, e, true), sm = d.querySelector('.dos-tete small'), nm = d.querySelector('.dos-tete .nom'), o = d.querySelector('[data-oeil]');
  d.classList.toggle('cache', !e.cote && !!m.cache);
  if(nm && document.activeElement !== nm) nm.textContent = libelle(e);   // pas pendant qu'on l'écrit
  if(sm){ sm.textContent = s; sm.hidden = !s; }
  if(o){ o.innerHTML = m.cache ? IC_CACHE : IC_OEIL; o.setAttribute('aria-pressed', String(!m.cache)); o.title = (m.cache ? 'Caché' : 'Montré') + ' sur la version ' + NOM_FORMAT[format] + ' : le toucher pour ' + (m.cache ? 'le montrer' : 'le cacher'); }   // V56 : un petit œil
  const v = d.querySelector('.vign'), im = v && imageDe(e);   // la vignette de l'image choisie (avec ses réglages à elle)
  if(v){ v.style.backgroundImage = im ? `url('${vign(im)}')` : ''; v.hidden = !im; }   // V28 : pas encore choisie : pas de vignette
}
/* ---------- le dossier d'une image (V25, Luc : « au lieu de la touche Montré, ce serait plutôt Choisir […] je pourrais choisir l'image dans la galerie […]
   toutes, ou celles qui sont dynamiques, ou celles qui sont statiques […] les fonctions qu'elle a dans la galerie, je ne les ai plus ») ----------
   « Choisir » ouvre la galerie dessous ; son nom s'écrit en haut (vide : celui de la galerie) ; un dessin : animée ou fixe (e.fixe),
   et ses réglages à lui (e.reglages : seulement ce qu'on a changé ici ; le reste suit la galerie). */
let imSorte = 'tous', imOuvert = '';   // V56 : l'image dont le carré est ouvert (la galerie dessous)
const reglagesDe = (e, im) => Object.assign({}, im.reglages || {}, e.reglages || {});
function imageDe(e){ const im = trouver(P.images, e.image); return im && im.type === 'dessin' ? Object.assign({}, im, {reglages: reglagesDe(e, im)}) : im; }
function ouvrirChoix(p, e, oui){
  imOuvert = oui ? e.id : '';
  const c = $('imChoix'), b = $('imChoisir'); if(!c || !b) return;
  c.hidden = !oui; b.setAttribute('aria-expanded', String(!!oui)); const z = c.closest('.cph'); if(z) z.classList.toggle('ouvert', !!oui);
  if(oui) rendreChoix(p, e);
}
function rendreChoix(p, e){
  const box = $('imGalerie'); if(!box) return; const vid = genre(e) === 'video', ls = $('imSorte').closest('.oui-non'); if(ls) ls.hidden = vid;   // V97 : une vidéo : les vidéos seules ; une image : les images seules
  seg($('imSorte'), [['tous', 'Toutes'], ['anime', 'Animées'], ['fixe', 'Fixes']], () => imSorte, v => { imSorte = v; rendreChoix(p, e); });
  box.innerHTML = grilleImages(vid ? 'video' : 'i-' + imSorte, e.image, true, jeuCourant());   // V30 : rangée par chapitre ; V31 : d'abord les images du jeu
  box.onclick = ev => {
    const b = ev.target.closest('[data-fim]'); if(!b) return;
    if(b.dataset.fim !== e.image){ e.image = b.dataset.fim; delete e.reglages; changer(true); }   // une autre image : ses réglages repartent de ceux de la galerie
    ouvrirChoix(p, e, false); rendreCalques(); rendreFiche();
  };
}
function brancherImage(p, e){   // (V56 : le carré de la photo se branche dans rendreFiche)
  const n = $('imNom');
  n.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); n.blur(); } };
  n.oninput = () => {   // le nom de cette image sur cette page ; vide (ou celui de la galerie) : elle reprend celui de la galerie
    const v = n.textContent.replace(/\s+/g, ' ').trim(), im = trouver(P.images, e.image);
    if(v && !(im && v === im.nom)) e.nom = v; else delete e.nom;
    changer(false);
  };
  n.onblur = () => { n.textContent = libelle(e); n.scrollLeft = 0; };
  n.onpaste = ev => { ev.preventDefault(); const t = ((ev.clipboardData || window.clipboardData).getData('text') || '').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); };
}
function brancherTouche(p, e){   // V33 (Luc : « touche 1, la première ligne, ça devrait être son nom, que je peux marquer directement ») : ce qui est écrit sur la touche
  const n = $('toNom');
  n.onfocus = () => { const m2 = M(); if(m2 && m2.ecrit && m2.ecrit()) m2.finirEcrire(); };   // on n'écrit pas à deux endroits à la fois
  n.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); n.blur(); } };
  n.oninput = () => { const v = n.textContent.replace(/\s+/g, ' ').trim(); if(v){ e.texte = v; changer(); } };   // vide : on garde l'ancien nom
  n.onblur = () => { n.textContent = libelle(e); n.scrollLeft = 0; };
  n.onpaste = ev => { ev.preventDefault(); const t = ((ev.clipboardData || window.clipboardData).getData('text') || '').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); };
}
/* ---------- la transition entre les pages (V29, Luc : « on clique et soudain, la page devient trouble et elle se retransforme en une autre page.
   Et bien, ces transitions, il faut les définir ») ----------
   chaque page a la sienne (p.transition : {type, duree}) : le moteur la joue quand on quitte la page, vers n'importe quelle autre (aller()).
   Rien de choisi (« Directe ») : d'un coup, comme avant. Choisir une transition : l'aperçu l'essaie aussitôt (de cette page à la suivante, puis retour). */
function rendreTrans(p){
  const box = $('pgTrans'), type = (p.transition || {}).type || 'aucune';
  box.innerHTML = `<span class="lib" id="ltQuitte">Quand on quitte cette page</span>
    <div class="trans-choix" id="tChoix" role="group" aria-labelledby="ltQuitte">${TRANSITIONS.map(([k, n]) =>
      `<button type="button" data-t="${k}" aria-pressed="${k === type}"><i class="tr-mini tr-${k}" aria-hidden="true"></i><span>${n}</span></button>`).join('')}</div>
    ${type === 'aucune' ? '' : '<div class="trans-reglage"><span class="lib">La durée</span><div id="tDuree"></div><button type="button" class="petit" id="tEssai">▶ Essayer</button></div>'}
    <div class="trans-son">${ddSon('tr:' + p.id, {v: (p.transition || {}).son || '', effets: true, ecrire: v => {   // V63 : le son qu'on entend en quittant la page
      if(v) p.transition = Object.assign(p.transition || {type: 'aucune'}, {son: v}); else if(p.transition){ delete p.transition.son; if(p.transition.type === 'aucune') delete p.transition; } }})}</div>`;
  $('tChoix').onclick = ev => {
    const b = ev.target.closest('[data-t]'); if(!b) return;
    const son = (p.transition || {}).son;   // V63 : le son du passage reste
    if(b.dataset.t === 'aucune'){ if(son) p.transition = {type: 'aucune', son}; else delete p.transition; } else p.transition = Object.assign({type: b.dataset.t, duree: +(p.transition || {}).duree || 1.5}, son ? {son} : {});
    changer(false); rendreTrans(p); essayerTrans();
  };
  if(type === 'aucune') return;
  pas($('tDuree'), () => +p.transition.duree || 1.5, v => { p.transition.duree = v; changer(false); }, {mini: .5, maxi: 5, saut: .5, unite: ' s'});
  $('tEssai').onclick = essayerTrans;
}
function essayerTrans(){ appliquer(); const m = M(); if(m && m.essayerTransition) m.essayerTransition(); }
/* ---------- la Chronologie (V21, Luc : « le fond arrive au temps 0 […] l'image 2 secondes après […] il faut marquer une zone finie à 5 secondes ») ----------
   chaque fond, chaque élément de la page sur sa ligne du temps, en secondes ; dessous, le dossier de la ligne touchée :
   son apparition (comment, à quelle seconde, en combien de temps : fini à…), sa disparition (pareil). Rien de réglé : tout apparaît d'un coup.
   Le moteur joue tout ça (programmer, Jeu.jouer) : « Essayer », le jeu fini, et « ▶ Jouer la page » ici. */
function dureeChr(x, mode, champ){
  if(!mode || mode === 'direct' || mode === 'aucune') return 0;
  if(+x[champ] > 0) return +x[champ];
  if(mode === 'lettres'){ const n = Math.max(1, [...(x.texte || '')].length); return Math.max(25, Math.min(70, 4500/n))*n/1000; }
  return DUREE0[mode] || 1;
}
function tempsChr(x){   // a : il commence à arriver ; b : il est arrivé ; s : il commence à repartir ; t : il est parti (s et t : null s'il reste)
  const a = +x.delai || 0, b = a + dureeChr(x, x.apparition, 'duree');
  const s = x.sortie && x.sortie !== 'aucune' ? +x.sortieA || 0 : null;
  return {a, b, s, t: s === null ? null : s + dureeChr(x, x.sortie, 'sortieDuree')};
}
function lignesChrono(p){   // les fonds, puis les images, les titres, les textes, les touches, numérotés comme leurs onglets
  const L = p.fonds.map((F, i) => ({k: F.id, nom: F.nom || 'Fond ' + (i + 1), x: F, g: 'fond'}));
  ['image', 'video', 'titre', 'texte', 'touche'].forEach(g => p.elements.filter(e => genre(e) === g).forEach((e, i) => {   // V97 : « Vidéo 1 »
    if(!e.cote) L.push({k: e.id, nom: FAMILLES[g][2] + ' ' + (i + 1), x: e, g, cache: !!mise(p, format, e.id).cache});
  }));
  (p.sons || []).forEach((x, i) => { if(x.son) L.push({k: x.id, nom: 'Son ' + (i + 1), x, g: 'son'}); });   // V63 : les fonds sonores, après les touches (comme leurs onglets)
  const caches = p.type === 'enigme' && window.Enigmes ? Enigmes.normaliser(p.enigme).blocs.filter(b => b.cache).map(b => b.id) : [];
  p.elements.filter(e => e.type === 'bloc' && !e.cote).forEach(e => L.push({k: e.id, nom: libelle(e), x: e, g: 'bloc', cache: !!mise(p, format, e.id).cache || caches.includes(e.bloc)}));   // V38 (Luc : « cette image apparaît avec des éléments de paramétrage ou avec des éléments de l'énigme »)
  if(!p.type) L.push({k: '#fin', nom: 'Transition finale', x: {}, g: 'fin', cache: !finA(p)});   // V74 : un tableau : quand il se ferme, et comment on passe à la suite
  return L;
}
/* V74 (Luc, 09/12 : « dans la chronologie, dans lequel on peut demander la fermeture du tableau aussi au bout de 5 secondes, de passer à la transition finale. Donc de placer
   la transition finale dans la chronologie ») : la dernière ligne d'un tableau : p.fin = {a, vers} (il se ferme tout seul à a s, vers la page suivante ou vers une autre),
   puis sa transition (p.transition, la même que l'onglet « Transition ») ; sans p.fin : le joueur le quitte par une touche */
const finA = p => !p.type && p.fin && +p.fin.a > 0 ? +p.fin.a : 0;
const dureeTr = p => p.transition && p.transition.type && p.transition.type !== 'aucune' ? Math.max(.2, Math.min(10, +p.transition.duree || 1.5)) : 0;
function tempsL(p, l){ if(l.g !== 'fin') return tempsChr(l.x); const a = finA(p); return a ? {a, b: a + dureeTr(p), s: null, t: null} : {a: 0, b: 0, s: null, t: null}; }
function finDesAutres(p, L){ return L.filter(l => l.g !== 'fin').reduce((m, l) => { const t = tempsChr(l.x); return Math.max(m, t.b, t.t || 0); }, 0); }
function rendreChrono(p){
  const box = $('pgChrono'), L = lignesChrono(p);
  if(!L.some(l => l.k === chrOuvert)) chrOuvert = '';
  const T = L.reduce((m, l) => { const t = tempsL(p, l); return Math.max(m, t.b, t.t || 0); }, 0);   // V74 : la transition finale aussi
  const E = Math.max(5, Math.ceil(T + .5)), pc = v => (Math.max(0, v)/E*100).toFixed(2) + '%', pasR = E <= 12 ? 1 : E <= 30 ? 5 : 10;
  let regle = ''; for(let s = 0; s <= E; s += pasR) regle += `<span style="left:${pc(s)}">${s}</span>`;
  const lignes = L.map(l => {
    if(l.g === 'fin'){ const t = tempsL(p, l), a = finA(p);   // V74 : la fermeture (un losange), puis la transition finale (sa barre)
      const pi = !a ? '<em class="chr-touche">Par une touche</em>' : `<i class="chr-f point" style="left:${pc(t.a)}"></i>` + (t.b > t.a ? `<i class="chr-s" style="left:${pc(t.a)};width:${pc(t.b - t.a)}"></i>` : '');
      return `<button type="button" class="chr-ligne chr-finl${l.k === chrOuvert ? ' ouverte' : ''}${l.cache ? ' cache' : ''}" data-k="${esc(l.k)}" aria-expanded="${l.k === chrOuvert}">`
        + `<span class="chr-nom">${esc(l.nom)}</span><span class="chr-piste">${pi}</span></button>`; }
    const t = tempsChr(l.x), fin = t.s === null ? E : t.s;
    const arr = t.b > t.a ? `<i class="chr-a" style="left:${pc(t.a)};width:${pc(t.b - t.a)}"></i>` : `<i class="chr-a point" style="left:${pc(t.a)}"></i>`;
    const dep = t.s === null ? '' : t.t > t.s ? `<i class="chr-s" style="left:${pc(t.s)};width:${pc(t.t - t.s)}"></i>` : `<i class="chr-s point" style="left:${pc(t.s)}"></i>`;
    return `<button type="button" class="chr-ligne${l.k === chrOuvert ? ' ouverte' : ''}${l.cache ? ' cache' : ''}" data-k="${esc(l.k)}" aria-expanded="${l.k === chrOuvert}">`
      + `<span class="chr-nom">${esc(l.nom)}</span><span class="chr-piste"><i class="chr-la" style="left:${pc(t.b)};width:${pc(fin - t.b)}"></i>${arr}${dep}</span></button>`;
  }).join('');
  box.innerHTML = `<div class="chr-tete"><button type="button" class="petit" id="chrJouer">▶ Jouer la page</button><span id="chrTotal">${T ? 'Tout est fini à <b>' + sec(T) + '</b>' : 'Rien de réglé : tout apparaît d\'un coup'}</span></div>
    <div class="chr-zone"><div class="chr-regle" aria-hidden="true">${regle}</div>${lignes}<div class="chr-lecture" id="chrLecture" hidden><i></i></div></div>
    <div id="chrDossier"></div>`;
  box.querySelectorAll('.chr-ligne').forEach(b => { b.onclick = () => {
    chrOuvert = chrOuvert === b.dataset.k ? '' : b.dataset.k;
    sel.el = chrOuvert && trouver(p.elements, chrOuvert) ? chrOuvert : null; appliquer();   // l'élément est choisi dans l'aperçu : on voit lequel c'est
    rendreChrono(p);
  }; });
  $('chrJouer').onclick = () => {   // l'aperçu joue la page depuis son ouverture ; un trait blanc avance sur la ligne du temps
    const m = M(); if(!m || !m.jouer) return;
    const fin = m.jouer() || 0, lec = $('chrLecture'); if(!fin) return;
    lec.hidden = false;
    const an = lec.firstChild.animate([{left: '0%'}, {left: pc(fin/1000)}], {duration: fin, easing: 'linear', fill: 'forwards'});
    an.onfinish = () => setTimeout(() => { lec.hidden = true; }, 700);
  };
  const l = L.find(z => z.k === chrOuvert); if(l) (l.g === 'fin' ? dossierFin : dossierChrono)(p, L, l);
}
function dossierFin(p, L, l){   // V74 : la transition finale d'un tableau : quand il se ferme, vers où, et comment
  const a = finA(p), ty = (p.transition || {}).type || 'aucune', D = dureeTr(p), avant = Math.round(finDesAutres(p, L)*10)/10, j = jeuCourant();
  const vers = p.fin && p.fin.vers && j.pages.some(x => x.id === p.fin.vers) ? p.fin.vers : 'suivant';
  $('chrDossier').innerHTML = `<div class="dossier chr-dos" data-k="#fin">
      <p class="chr-titre">Transition finale</p>
      <div class="champ chr-l"><span class="lib chap" id="lcFin">La page se ferme</span><div id="cFin" data-lab="lcFin"></div></div>
      ${a ? `<div class="ligne-pas"><span class="lib-pas">À</span><div id="cFinA"></div></div>
      ${avant && Math.abs(avant - a) > .01 ? `<button type="button" class="petit" id="cFinSuite">Quand tout est arrivé : à ${sec(avant)}</button>` : ''}
      <div class="champ chr-l"><span class="lib chap" id="lcVers">Vers</span><div id="cVers" data-lab="lcVers"></div></div>` : '<p class="q-aide">Le joueur la quitte par une touche. « Toute seule » : elle se ferme au bout du temps choisi (une image, une vidéo de 5 s… puis la suite).</p>'}
      <div class="champ chr-l"><span class="lib chap" id="lcTr">La transition</span><div id="cTr" data-lab="lcTr"></div></div>
      ${ty !== 'aucune' ? '<div class="ligne-pas"><span class="lib-pas">En</span><div id="cTrD"></div></div>' : ''}
      ${a ? `<p class="chr-fini">${D ? 'Fini à <b>' + sec(a + D) + '</b>' : 'Partie d’un coup à <b>' + sec(a) + '</b>'}</p>` : ''}
    </div>`;
  const maj = () => { changer(false); appliquer(); rendreChrono(p); };
  liste($('cFin'), [['touche', 'Par une touche'], ['seule', 'Toute seule, au bout d’un temps']], a ? 'seule' : 'touche', v => {
    if(v === 'touche') delete p.fin; else p.fin = Object.assign({}, p.fin, {a: Math.max(5, Math.ceil(avant))});   // Luc : « 5 secondes » ; plus, si tout n'est pas encore arrivé
    maj(); });
  if($('cFinA')) pas($('cFinA'), () => finA(p), v => { p.fin.a = Math.max(.5, v); maj(); }, {mini: .5, maxi: 600, saut: .5, unite: ' s', fleches: true});
  const su = $('cFinSuite'); if(su) su.onclick = () => { p.fin.a = Math.max(.5, avant); maj(); };
  if($('cVers')) liste($('cVers'), [['suivant', 'La page suivante']].concat(j.pages.filter(x => x !== p).map(x => [x.id, x.nom || 'Sans nom'])), vers, v => { if(v === 'suivant') delete p.fin.vers; else p.fin.vers = v; maj(); });
  liste($('cTr'), TRANSITIONS, ty, v => { const son = (p.transition || {}).son;   // la même que l'onglet « Transition » (son son reste)
    if(v === 'aucune'){ if(son) p.transition = {type: 'aucune', son}; else delete p.transition; } else p.transition = Object.assign({type: v, duree: +(p.transition || {}).duree || 1.5}, son ? {son} : {});
    maj(); if(v !== 'aucune') essayerTrans(); });
  if($('cTrD')) pas($('cTrD'), () => D, v => { p.transition.duree = v; maj(); }, {mini: .2, maxi: 10, saut: .1, unite: ' s', fleches: true});
}
function dossierChrono(p, L, l){
  const x = l.x, t = tempsChr(x), txt = l.g === 'titre' || l.g === 'texte', i = L.indexOf(l), av = i > 0 ? L[i - 1] : null;
  const so = l.g === 'son', arr = so ? ARR_SON : txt ? ARRIVEES.concat(ARRIVEES_TEXTE) : ARRIVEES, dep = so ? DEP_SON : txt ? DEPARTS.concat([['lettres', 'Lettre par lettre']]) : DEPARTS;   // V63 : un son arrive d'un coup ou en fondu
  const a = arr.some(o => o[0] === x.apparition) ? x.apparition : 'direct', s = dep.some(o => o[0] === x.sortie) ? x.sortie : 'aucune';
  const avFin = av ? Math.round(tempsChr(av.x).b*10)/10 : 0;
  $('chrDossier').innerHTML = `<div class="dossier chr-dos" data-k="${esc(l.k)}">
      <p class="chr-titre">${esc(l.nom)}${so ? ' : ' + esc(nomSon(x.son)) : ''}</p>
      <div class="champ chr-l"><span class="lib chap" id="lcArr">Apparition</span><div id="cArr" data-lab="lcArr"></div></div>
      <div class="ligne-pas"><span class="lib-pas">Commence à</span><div id="cDebut"></div>${a !== 'direct' ? '<span class="lib-pas">En</span><div id="cDuree"></div>' : ''}</div>
      <p class="chr-fini">${a !== 'direct' ? 'Fini à <b>' + sec(t.b) + '</b>' : 'Là d\'un coup à <b>' + sec(t.a) + '</b>'}</p>
      ${av && Math.abs(avFin - t.a) > .01 ? `<button type="button" class="petit" id="cSuite">À la suite de ${esc(av.nom)} : à ${sec(avFin)}</button>` : ''}
      <div class="champ chr-l"><span class="lib chap" id="lcDep">Disparition</span><div id="cDep" data-lab="lcDep"></div></div>
      ${s !== 'aucune' ? `<div class="ligne-pas"><span class="lib-pas">Commence à</span><div id="cSortieA"></div>${s !== 'direct' ? '<span class="lib-pas">En</span><div id="cSortieD"></div>' : ''}</div>
      <p class="chr-fini">Parti à <b>${sec(t.t)}</b></p>` : ''}
    </div>`;
  const maj = jouer => { changer(false); appliquer(); rendreChrono(p); if(jouer){ const m = M(); if(m && m.jouer) m.jouer(x.id); } };   // un nouveau mode : l'aperçu le joue aussitôt
  const temps = {mini: 0, maxi: 600, saut: .5, unite: ' s', fleches: true}, duree = {mini: .1, maxi: 120, saut: .5, unite: ' s', fleches: true};
  liste($('cArr'), arr, a, v => { x.apparition = v; maj(true); });
  pas($('cDebut'), () => +x.delai || 0, v => { x.delai = v; maj(); }, temps);
  if($('cDuree')) pas($('cDuree'), () => dureeChr(x, a, 'duree'), v => { x.duree = v; maj(); }, duree);
  const suite = $('cSuite'); if(suite) suite.onclick = () => { x.delai = avFin; maj(); };
  liste($('cDep'), dep, s, v => {
    if(v === 'aucune'){ delete x.sortie; maj(); return; }
    if(s === 'aucune') x.sortieA = Math.round((t.b + 2)*10)/10;   // au départ : 2 s après son arrivée
    x.sortie = v; maj(true);
  });
  if($('cSortieA')) pas($('cSortieA'), () => +x.sortieA || 0, v => { x.sortieA = v; maj(); }, temps);
  if($('cSortieD')) pas($('cSortieD'), () => dureeChr(x, s, 'sortieDuree'), v => { x.sortieDuree = v; maj(); }, duree);
}
/* V64 (Luc, 08/12 : « Soit c'est une touche qui revient à cette page et qui recommence la chronologie normale, soit c'est une touche qui refait juste d'y aller une fois […]
   reprendre depuis Victor le conteur […] ce sera voir Victor le conteur ») : pour chaque page, « Reprendre depuis » (le jeu continue depuis elle) et « Voir » (on y va, puis
   « Poursuivre » ramène ici) ; la touche « Poursuivre » d'une page (e.voir) n'a qu'une fonction : revenir là d'où l'on vient */
function optionsFonction(j, e){
  if(FENW && FENW.cle === 'zone') return (FENW.k === 'indices' ? [['fen:indice', 'Demander un indice (« Un indice ? »)']] : []).concat([['rien', 'Ne fait rien']]);   // V98 : la zone d'un bloc
  if(FENW && FENW.cle === 'pf') return PF_FONCTIONS;   // V103 : une fenêtre du parcours : ce que ses touches peuvent faire
  if((pageCourante() || {}).type === 'fenetre') return (FENW && FENW.cle === 'envoi' ? [['fen:lire', 'Lire la vidéo (« Lire »)']] : []).concat([['fen:fermer', 'Fermer la fenêtre (« C’est noté »)'], ['fen:continuer', 'Continuer (la suite du jeu)'], ['fen:valider', 'Valider (Oui)'], ['fen:refuser', 'Refuser (Non)'], ['rien', 'Ne fait rien']]);   // V97
  if(e && e.voir) return [['revenir', 'Revenir là d’où l’on vient', 'elle se montre quand on vient voir cette page']];
  const nom = p => p.nom || 'Sans nom', MC = 'mis de côté : pas dans le jeu fini', autres = L => L.filter(p => p.id !== sel.page);
  return [['rien', 'Ne fait rien pour l\'instant']].concat((pageCourante() || {}).type === 'enigme' ? [['indice', 'Demander un indice (« Un indice ? »)']] : [])
    .concat(estPerso(j) ? [['passer', 'Passer (la page suivante, sans répondre)'], ['telecharger', 'Télécharger les réponses', 'un fichier, photos comprises'], ['envoyer', 'Envoyer les réponses', 'propose de créer un compte'],
      ['emploi', 'Ouvrir le mode d’emploi', 'sa fenêtre'], ['ia', 'Discuter avec l’IA', 'sa fenêtre'], ['espace', 'Ouvrir Mon espace', 'se connecter, créer un compte'],
      ['identifier', 'S’identifier', 'Mon espace, onglet connexion ; puis l’étape 1'], ['inscrire', 'Créer un nouveau compte', 'Mon espace, onglet création ; puis l’étape 1'], ['reprendre', 'Reprendre mon jeu', 'l’étape 1 (une fois connecté)'], ['sanscompte', 'Continuer sans compte', 'la page suivante']] : [])   // V102 ; V103 (Luc) : les touches de l'en-tête, à refaire n'importe où ; V103 : celles de l'accueil
    .concat([['demarrer', 'Démarrer le jeu', 'plein écran, puis la page suivante'], ['son', 'Démarrer une bande son', 'une voix lit un texte, ou un enregistrement'], ['suivant', 'Aller à la page suivante'],
          ['retour', 'Revenir à la page d’avant'], ['accueil', 'Revenir à l\'accueil'], ['video', 'Montrer une vidéo', 'en grand, avec le son'],
          ['#r', 'Reprendre depuis une page : le jeu continue depuis elle']]
    .concat(j.pages.map(p => ['page:' + p.id, 'Reprendre depuis « ' + nom(p) + ' »']), (j.cote || []).map(p => ['page:' + p.id, 'Reprendre depuis « ' + nom(p) + ' »', MC]),
            [['#v', 'Voir une page, puis revenir ici avec « Poursuivre »']],
            autres(j.pages).map(p => ['voir:' + p.id, 'Voir « ' + nom(p) + ' »']), autres(j.cote || []).map(p => ['voir:' + p.id, 'Voir « ' + nom(p) + ' »', MC])));
}
/* V103 : les touches d'une fenêtre du parcours (« Envoyer » à l'IA, « Créer mon compte »…) */
const PF_FONCTIONS = [['fen:fermer', 'Fermer la fenêtre'], ['fen:dire', 'Envoyer le message à l’IA'], ['fen:oui', 'Remplir les cases (ce que l’IA propose)'], ['fen:non', 'Ne pas remplir les cases'],
  ['fen:creer', 'Montrer « Créer un compte »'], ['fen:connexion', 'Montrer « Se reconnecter »'], ['fen:valider', 'Valider (créer le compte ou se reconnecter)'], ['fen:sans', 'Envoyer les réponses sans compte'],
  ['fen:sauver', 'Envoyer les réponses (avec le compte)'], ['fen:deco', 'Se déconnecter'], ['fen:camera', 'Prendre une photo (l’appareil)'], ['fen:fichier', 'Choisir un fichier (une image)'], ['fen:rien', 'Ne fait rien']];   // V103 : la fenêtre « Ajouter une photo »
const MENE_F = ['demarrer', 'page', 'suivant', 'retour', 'accueil', 'voir'];   // V64 : les touches qui mènent à une autre page (cachées quand on vient voir la page)
function assurerPoursuivre(q){   // V64 : la touche « Poursuivre » de la page qu'on vient voir (une seule, pour toutes les touches qui viennent la voir) : à la place, avec l'allure et l'heure de la touche qui y mène ailleurs
  if(!q || !Array.isArray(q.elements)) return null;
  let t = q.elements.find(e => e.type === 'touche' && e.voir); if(t) return t;
  const nav = q.elements.find(e => e.type === 'touche' && !e.cote && e.fonction && MENE_F.includes(e.fonction.type));
  t = {id: nouvelId('e'), type: 'touche', voir: true, texte: 'Poursuivre', fonction: {type: 'revenir'}};
  if(nav) Object.keys(nav).forEach(k => { if(!['id', 'texte', 'fonction', 'nom', 'cote', 'voir'].includes(k)) t[k] = clone(nav[k]); });
  q.elements.push(t); q.mises = q.mises || {};
  ['tel', 'pc'].forEach(f => { q.mises[f] = q.mises[f] || {}; const m0 = nav && q.mises[f][nav.id]; q.mises[f][t.id] = m0 ? clone(m0) : Object.assign({z: 0}, DEF.touche[f], {y: 86}); });
  return t;
}
function voirPoursuivre(cible){   // V64 : la petite page touchée : on y va, « Poursuivre » choisie, son dossier ouvert (comme toute touche)
  const j = jeuCourant(), q = j && trouver(toutes(j), cible); if(!q) return;
  const t = assurerPoursuivre(q); if(!t) return;
  changer(false); ouvrirPage(cible);
  sel.el = t.id; ficheOuverte = true; famille = 'touche';
  rendreCalques(); rendreFiche(); appliquer();
  const d = document.querySelector('#calques .dossier'); if(d) d.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'});
}
/* V64 (Luc : « quand on a cliqué sur touche 2 et qu'on a marqué voir Victor le conteur, il faudra qu'apparaisse une image en partie basse qui ressemble donc à la page de
   Victor le conteur, et on clique dessus et là à droite on a la possibilité de modifier la touche ») : la page q en petit, comme le joueur la voit quand il vient la voir
   (son fond, ses images, ses textes, ses touches à leur place ; « Poursuivre » à la place des touches qui mènent ailleurs, mise en avant) */
function miniPage(q, f){
  const W = f === 'pc' ? 232 : 112, H = Math.round(f === 'pc' ? W*9/16 : W*844/390), k = W/(f === 'pc' ? 1280 : 390), ms = (q.mises || {})[f] || {};
  const coul = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '', pol = (e, d) => ((POLICES.find(x => x[0] === e.police) || POLICES.find(x => x[0] === d) || [])[2] || '');
  let h = '';
  (q.fonds || []).forEach((x, i) => { const im = x.image && trouver(P.images, x.image), c = ((x.cadre || {})[f]) || {x: 50, y: 50};
    if(i && !im) return;   // un fond uni par-dessus le Fond 1 : rien à montrer en petit
    h += `<i class="mp-f" style="background:${i ? '' : coul(x.couleur) || '#0b1513'}${im ? ` url('${esc(vign(im))}') ${+c.x}% ${+c.y}%/cover no-repeat` : ''}"></i>`; });
  (q.elements || []).forEach(e => {
    if(e.cote || e.type === 'espace' || !DEF[genre(e)]) return;
    const m = Object.assign({z: 0}, DEF[genre(e)][f], ms[e.id] || {}); if(m.cache) return;
    if(e.type === 'touche' && !e.voir && e.fonction && MENE_F.includes(e.fonction.type)) return;
    const pos = m.plein && e.type === 'image' ? 'inset:0' : `left:${+m.x}%;top:${+m.y}%;width:${+m.l}%;height:${+m.h}%`, z = `;z-index:${10 + (+m.z || 0)}`;
    if(e.type === 'image'){ const im = trouver(P.images, e.image); h += `<i class="mp-im" style="${pos}${z}${im ? `;background-image:url('${esc(vign(im))}')` : ''}"></i>`; return; }
    if(e.type === 'bloc'){ h += `<i class="mp-bl" style="${pos}${z}"></i>`; return; }
    const fs = `;font-size:${Math.max(2.5, Math.round((+m.taille || 18)*k*10)/10)}px`;
    if(e.type === 'touche'){ const c = coul(e.couleur) || COULEURS_TOUCHE[0][0], im = e.image && trouver(P.images, e.image), fo = formeT(e);   // V67 : son cadre, son image
      h += `<i class="mp-to${e.voir ? ' mp-voir' : ''}${fo !== 'plein' ? ' ' + fo : ''}${im ? ' img' : ''}" style="${pos}${z}${fs};--c:${c};font-family:${esc(pol(e, 'simple'))}${im ? `;--i:url('${esc(vign(im))}')` : ''}">${im && e.imageTexte === 'sans' ? '' : esc(e.texte || '')}</i>`; return; }
    h += `<i class="mp-tx" style="${pos}${z}${fs};color:${coul(e.couleur) || '#ece4d6'};text-align:${['left', 'center', 'right', 'justify'].includes(m.align) ? m.align : 'left'};font-family:${esc(pol(e, e.style === 'titre' ? 'elegante' : 'simple'))}">${esc(e.texte || '')}</i>`;
  });
  return `<span class="mini-page ${f}" style="width:${W}px;height:${H}px" aria-hidden="true">${h}</span>`;
}
const COULEURS_TOUCHE = [['#7cc4b0', 'Vert d\'eau'], ['#e0b860', 'Or'], ['#d98b5f', 'Cuivre'], ['#c2412d', 'Rouge'], ['#2f6fb3', 'Bleu'], ['#6b3fa0', 'Violet'], ['#ece4d6', 'Ivoire'], ['#5b3a29', 'Bois']];   // V33 : la 1re, celle de toujours
const valeurFonction = e => { const f = e.fonction || {}; if(f.type === 'fenetre') return 'fen:' + (f.action || 'fermer'); return f.type === 'page' || f.type === 'voir' ? f.type + ':' + f.cible : (f.type || 'rien'); };
const ecrireFonction = (e, v) => { const f0 = e.fonction && e.fonction.type === 'video' ? e.fonction : {}, fb = e.fonction && e.fonction.type === 'son' ? e.fonction : {};   // V56 : la vidéo garde son storyboard et son texte ; V67 : la bande son, son texte, sa voix, son enregistrement
  e.fonction = v.indexOf('fen:') === 0 ? {type: 'fenetre', action: v.slice(4)} : v.indexOf('page:') === 0 ? {type: 'page', cible: v.slice(5)} : v.indexOf('voir:') === 0 ? {type: 'voir', cible: v.slice(5)} : v === 'video' ? Object.assign({}, f0, {type: 'video', video: f0.video || ''})
    : v === 'son' ? Object.assign({}, fb, {type: 'son'}) : {type: v};
  if(e.fonction.type === 'voir'){ const j = jeuCourant(); assurerPoursuivre(j && trouver(toutes(j), e.fonction.cible)); } };   // V64 : la page qu'on vient voir a sa touche « Poursuivre »
let toVideo = false;   // V41 : la galerie des vidéos ouverte, dans le dossier d'une touche
let toBande = false;   // V67 : la galerie des sons ouverte (la bande son d'une touche)
function ordre(p, e, devant){
  const m = mise(p, format, e.id), plein = !!(m.plein && e.type === 'image');
  const autres = p.elements.filter(x => x !== e && !!(mise(p, format, x.id).plein && x.type === 'image') === plein).map(x => +mise(p, format, x.id).z || 0);
  m.z = autres.length ? (devant ? Math.max(...autres) + 1 : Math.min(...autres) - 1) : 0;
}
const VOIX_JEU = () => window.Enigmes && Enigmes.VOIX ? Enigmes.VOIX : [];   // V36 : les voix des personnages (celles du navigateur)
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ecson]'); if(!b) return; e.stopPropagation(); e.preventDefault(); ecouter(b, '', '', b.dataset.ecson); }, true);   // V61 : ▶ Écouter un son choisi
function ecouter(b, texte, voix, enreg){   // ▶ Écouter / ■ Arrêter : la voix d'un texte, d'un témoignage ; V61 : sa voix enregistrée (un son), s'il y en a une
  if(!window.Enigmes || !Enigmes.dire) return;
  if(b.classList.contains('joue')){ Enigmes.taire(); return; }
  const lib = b.dataset.lib || (b.dataset.lib = b.textContent), fin = () => { b.classList.remove('joue'); b.textContent = lib; }, s = srcSon(enreg);   // V63 : elle reprend ses mots (« ▶ Écouter l’enregistrement »)
  if(s ? Enigmes.jouerSon(s, fin) : Enigmes.dire(texte, voix, fin)){ b.classList.add('joue'); b.textContent = '■ Arrêter'; }
  else etat(Enigmes.peutParler ? 'Rien à lire : le texte est vide' : 'Ce navigateur ne sait pas lire à voix haute', 'err');
}
function actEl(p, e, m, k, v){   // V56 : la ligne d'outils d'un titre, d'un texte, d'une touche
  if(k === 'gras' || k === 'ital'){ basculer(e, k === 'gras' ? 'gras' : 'italique'); rendreFiche(); return; }
  if(k === 'barre'){ if(e.barre) delete e.barre; else e.barre = true; }
  else if(k === 'align') m.align = v || 'left';
  else if(k === 'fond'){ if(!v || v === COULEURS_TOUCHE[0][0]) delete e.couleur; else e.couleur = v; }   // la couleur de la touche (la 1re : celle de toujours)
  else if(k === 'style') e.style = FORMES_T.some(x => x[0] === v) ? v : 'plein';   // V67 : plein, contour, flou ou sans
  else if(k === 'bord'){ if(v) e.bord = v; else delete e.bord; }   // V67 : son bord
  else if(k === 'attoui' || k === 'attplace'){ e.attente = Object.assign({}, e.attente || {});   // V83 : la fenêtre d'attente
    if(k === 'attoui'){ if(v === '0') e.attente.non = true; else delete e.attente.non; } else { if(v === 'milieu') delete e.attente.place; else e.attente.place = v; } }
  else if(k === 'attc'){ const [q, w] = String(v || '').split('='); e.attente = Object.assign({}, e.attente || {}); const C = e.attente.cadre = Object.assign({}, e.attente.cadre || {}); if(w) C[q] = w; else delete C[q]; if(!Object.keys(C).length) delete e.attente.cadre; }   // V101 : le cadre de la fenêtre d'attente
  else if(k === 'imsans'){ e.image = ''; delete e.reglages; imOuvert = ''; }   // V97 : « Sans photo » (ou « Sans vidéo ») : la case redevient vide
  else if(k === 'imgtexte'){ if(v === 'sous' || v === 'sans') e.imageTexte = v; else delete e.imageTexte; }   // V67 : le texte d'une touche image : dessus, dessous, caché
  else { const c = {soul: 'souligne', scoul: 'souligneCouleur', surl: 'surligne', police: 'police', encre: e.type === 'touche' ? 'encre' : 'couleur'}[k]; if(!c) return; if(v) e[c] = v; else delete e[c]; }
  changer(true); rendreFiche();
}
let teOuvert = '';   // V61 : le texte dont le carré de la voix enregistrée est ouvert
/* ---------- V66 (Luc, 08/12 : « on va rajouter une ligne qui s'appelle « Effet visuel » et on va avoir sur la droite de « Effet visuel » un menu déroulant […] quand on aura
   sélectionné l'effet visuel, en dessous il y aura les éléments de réglage. De nouveau, je ne veux pas que tu me fasses des touches qui soient gênantes à la vue […] Il faudra
   faire les effets visuels aussi pour tout type d'éléments ») : la même ligne pour une image, un titre, un texte, une touche, un fond, un bloc d'énigme (x.effet ;
   moteur/enigmes.js : EFFETS, normEffet). Choisir un effet, ou changer un réglage : l'aperçu le montre (Jeu.essayerEffet) ; en jouant, une fois, ou sans fin s'il « tourne en boucle »
   (V67, Luc, 09/12 : « A côté de voir l'effet, il faut aussi la touche "tourne en boucle" pour permettre un effet qui se répète » ; x.effet.boucle ; le repos d'après, « Puis … pendant »,
   ne se montre qu'en boucle ; « Voir l'effet » : basse, grise, « Le blanc est trop fort »). ---------- */
const FXC = new Map(); let fxN = 0, tFxVoir = 0;
function htmlEffet(x, id){   // sa place dans un dossier ; elle se remplit toute seule (lierEffet)
  if(FXC.size > 60) FXC.forEach((o, k) => { if(!document.querySelector('.fx[data-fx="' + k + '"]')) FXC.delete(k); });
  const k = 'fx' + (++fxN); FXC.set(k, {x, id}); return `<div class="fx" data-fx="${k}"></div>`;
}
function voirEffet(id){ clearTimeout(tFxVoir); tFxVoir = setTimeout(() => { const m = M(); if(m && m.essayerEffet) m.essayerEffet(id); }, 220); }
function lierEffet(z){
  z.classList.add('lie'); const o = FXC.get(z.dataset.fx), E = QE(); if(!o || !E || !E.EFFETS) return;
  const x = o.x, fx = E.normEffet(x.effet), D = fx && E.EFFETS[fx.type], k0 = z.dataset.fx;
  let h = `<div class="ligne-to fx-l"><span class="lib-to" id="l-${k0}">Effet visuel</span><div class="fx-choix" data-lab="l-${k0}"></div></div>`;
  if(D){
    const choix = D.p.filter(([k]) => D.o && D.o[k]), nb = D.p.filter(([k]) => !(D.o && D.o[k]) && (k !== 'pause' || fx.boucle)).concat([['apres', 'Commence après']]);
    h += '<div class="fx-r">' + choix.map(([k, lib]) => `<div class="ligne-to fx-o"><span class="lib-to" id="l-${k0}-${k}">${esc(lib)}</span><div data-fxo="${k}" data-lab="l-${k0}-${k}"></div></div>`).join('')
      + '<div class="ligne-pas fx-n">' + nb.map(([k, lib]) => `<span class="fx-pas"><span class="lib-pas">${esc(lib)}</span><div data-fxn="${k}"></div></span>`).join('') + '</div>'
      + `<div class="fx-act"><button type="button" class="fx-voir">▶ Voir l’effet</button><button type="button" class="fx-boucle" aria-pressed="${fx.boucle}">↻ Tourne en boucle</button></div></div>`;
  }
  z.innerHTML = h;
  const opts = [['aucun', 'Aucun']];
  E.FX_GROUPES.forEach(([g, t]) => { opts.push(['#' + g, t]); Object.keys(E.EFFETS).filter(k => E.EFFETS[k].g === g).forEach(k => opts.push([k, E.EFFETS[k].nom])); });
  liste(z.querySelector('.fx-choix'), opts, fx ? fx.type : 'aucun', v => {
    if(v === 'aucun') delete x.effet; else x.effet = Object.assign({type: v}, x.effet && x.effet.apres !== undefined ? {apres: x.effet.apres} : {});   // un autre effet : ses réglages de départ (l'heure du début reste)
    changer(true); lierEffet(z); if(v !== 'aucun') voirEffet(o.id);
  });
  if(!D) return;
  const ecr = (k, v) => { x.effet = Object.assign({}, x.effet, {[k]: v}); changer(true); voirEffet(o.id); };
  z.querySelectorAll('[data-fxo]').forEach(n => { const k = n.dataset.fxo; liste(n, D.o[k], fx[k], v => ecr(k, v)); });
  z.querySelectorAll('[data-fxn]').forEach(n => { const k = n.dataset.fxn, fin = k === 'tour' || k === 'en';
    pas(n, () => (E.normEffet(x.effet) || {})[k] || 0, v => ecr(k, v), {mini: k === 'tour' ? .1 : 0, maxi: k === 'tour' ? 120 : 600, saut: fin ? .1 : .5, unite: ' s'}); });
  z.querySelector('.fx-voir').onclick = () => voirEffet(o.id);
  z.querySelector('.fx-boucle').onclick = () => { const e = Object.assign({}, x.effet); if(fx.boucle) delete e.boucle; else e.boucle = true; x.effet = e; changer(true); lierEffet(z); voirEffet(o.id); };
}
if(window.MutationObserver && $('panneau')) new MutationObserver(() => document.querySelectorAll('.fx[data-fx]:not(.lie)').forEach(lierEffet)).observe($('panneau'), {childList: true, subtree: true});
/* V67 (Luc, 09/12 : « je n'ai pas le texte complet. Il n'est pas revenu à la ligne et je ne peux pas étendre le texte […] Il faut faire en sorte que dans cette application, les textes
   ne se cachent pas vers la droite ») : plus de case d'une ligne (<input>) : une case « t1 » (un textarea d'une ligne) passe à la ligne et grandit avec son texte ; Entrée n'y fait pas
   de saut de ligne (un texte collé sur plusieurs lignes en fait une seule). Sans field-sizing (navigateurs d'avant), sa hauteur suit son texte (tailleT1). */
const T1_CSS = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));
function tailleT1(n){ if(T1_CSS || !n || !n.isConnected) return; n.style.height = 'auto'; n.style.height = (n.scrollHeight + (n.offsetHeight - n.clientHeight)) + 'px'; }
document.addEventListener('keydown', ev => { if(ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('t1') && !ev.isComposing) ev.preventDefault(); }, true);
document.addEventListener('input', ev => { const n = ev.target; if(!n.classList || !n.classList.contains('t1')) return;
  if(/[\r\n]/.test(n.value)){ const a = n.selectionStart; n.value = n.value.replace(/\s*[\r\n]+\s*/g, ' '); try{ n.setSelectionRange(Math.min(a, n.value.length), Math.min(a, n.value.length)); }catch(e){} }
  tailleT1(n); }, true);
if(!T1_CSS && window.MutationObserver) new MutationObserver(() => document.querySelectorAll('textarea.t1').forEach(tailleT1)).observe(document.body, {childList: true, subtree: true});
/* V66 (Luc, 08/12 : « Dans les zones qui concernent les touches, il faut rajouter un chapitre qui s'appelle le son. Comme ça, quand on clique une touche, ça peut lancer un son » ;
   « c'est un peu la même chose qu'il faut faire pour les touches ») : e.clic (un son court, ou un son de la galerie) et e.clicVolume ; la même liste que le son d'une transition */
function majSonT(e){ const n = $('fSonVolL'); if(n) n.hidden = !e.clic; }
/* V67 (Luc, 08/12 : « Il faudrait aussi peut-être la possibilité de faire des touches personnalisées. Donc après les lignes sur le téléphone, sur l'ordinateur, avec les petits
   œils […] il faudrait un trait horizontal […] "le bloc" […] et la ligne supplémentaire proposer une touche avec image et donc ça soit un carré avec une touche qui a une image ») :
   « Le bloc » d'une touche, comme celui d'un bloc d'énigme : le cadre (e.style : plein, contour, flou, sans), son fond (e.couleur), son bord (e.bord), sa largeur, sa hauteur ;
   puis « Une image » (e.image, de la galerie) : la touche devient cette image, un carré au premier choix ; son texte dessus, dessous ou caché (e.imageTexte). */
const FORMES_T = [['plein', 'Plein'], ['contour', 'Contour'], ['flou', 'Flou'], ['sans', 'Sans']];
const BORDS_T = COULEURS_TOUCHE.concat([['#ffffff', 'Blanc'], ['#14201d', 'Noir']]);
const formeT = e => ['contour', 'flou', 'sans'].includes(e.style) ? e.style : 'plein';
let toImage = '';   // la touche dont la galerie de l'image est ouverte
/* V83 (Luc, 09/12 : « il faut que tous les téléphones soient d'accord à aller à l'étape suivante […] une fenêtre pop-up […] nous sommes heureux que vous arriviez […] en attente des
   autres joueurs. Et cette fenêtre pop-up, on peut lui faire une image, on peut lui faire une musique, on peut la placer sur le cadre, on peut lui mettre du texte. On peut même lui
   mettre une vidéo ») : dans le dossier d'une touche qui mène à une autre page, « La fenêtre d'attente » (e.attente) */
const ATT_FT = ['suivant', 'page', 'retour', 'accueil'];
const ATT_T0 = {titre: 'Nous sommes heureux que vous arriviez', texte: 'En attente des autres joueurs…'};
let toAtt = '';   // la galerie ouverte : 'image' ou 'video'
function fenAttT(e){
  const A = e.attente || {}, oui = !A.non, B = (k, v) => 'el:' + k + '|' + v;
  let h = `<div id="fAtt">${qTitre('La fenêtre d’attente')}<p class="q-aide">À plusieurs, on ne passe à la suite que quand tous les téléphones ont touché « ${esc(e.texte || 'la touche')} ». En attendant, cette fenêtre.</p>`
    + `<div class="oui-non"><span>Attendre tous les téléphones</span><div class="seg">${qPuce(B('attoui', '1'), oui, 'Oui')}${qPuce(B('attoui', '0'), !oui, 'Non')}</div></div>`;
  if(oui){
    h += [['titre', 'Son titre'], ['texte', 'Son message'], ['bouton', 'Une touche (facultative : « Je ne suis plus prêt »)']].map(([k, l]) =>
      `<label class="champ"><span class="lib">${l}</span><textarea rows="1" class="t1" data-fat="${k}" placeholder="${esc(ATT_T0[k] || '')}">${esc(A[k] != null ? A[k] : (ATT_T0[k] || ''))}</textarea></label>`).join('')
      + casePh({act: 'toattimg', im: A.image || '', sorte: 'image', ouvert: toAtt === 'image', lib: 'Une image', sans: 'toattimsans', aide: 'Une image dans la fenêtre (facultative).',
          galerie: toAtt === 'image' ? `<div class="fonds-galerie q-galerie" data-att="image">${grilleImages('tous', A.image, false, jeuCourant())}</div>` : ''})
      + casePh({act: 'toattvid', im: A.video || '', sorte: 'video', ouvert: toAtt === 'video', lib: 'Une vidéo', sans: 'toattvisans', aide: 'Une vidéo qui tourne en boucle, muette, dans la fenêtre (facultative).',
          galerie: toAtt === 'video' ? `<div class="fonds-galerie q-galerie" data-att="video">${grilleImages('video', A.video, false, jeuCourant())}</div>` : ''})
      + ddSon('ta:' + e.id, {v: A.son || '', lib: 'Une musique, pendant l’attente', ecrire: v => { e.attente = Object.assign({}, e.attente || {}); if(v) e.attente.son = v; else delete e.attente.son; }, apres: () => { changer(false); }})
      + `<div class="oui-non"><span>Sa place</span><div class="seg">${[['haut', 'En haut'], ['milieu', 'Au milieu'], ['bas', 'En bas']].map(([k, t]) => qPuce(B('attplace', k), (A.place || 'milieu') === k, t)).join('')}</div></div>`
      + cadreLignes((k, v) => B('attc', k + '=' + v), A.cadre, {forme: 'plein', coins: 'arrondi', fond: false})   // V101 : son cadre
      + `<button type="button" class="petit" id="fAttVoir">👁 Voir la fenêtre</button>`;
  }
  return h + '</div>';
}
function blocTouche(e, LH){
  const f = formeT(e), A = (k, v) => 'el:' + k + '|' + v, im = e.image && trouver(P.images, e.image);
  let h = `<div id="fBlocT">${qTitre('Le bloc')}<div class="oui-non"><span>Le cadre</span><div class="seg">${FORMES_T.map(([k, t]) => qPuce(A('style', k), f === k, t)).join('')}</div></div>`;
  if(f !== 'sans') h += '<div class="ligne-coul">'
    + (f !== 'contour' ? `<span class="lib">Son fond</span>${ddCoul('Son fond', v => A('fond', v), COULEURS_TOUCHE.some(c => c[0] === e.couleur) ? e.couleur : COULEURS_TOUCHE[0][0], COULEURS_TOUCHE, 'fond', true)}` : '')
    + `<span class="lib">Son bord</span>${ddCoul('Son bord', v => A('bord', v), e.bord || (f === 'contour' ? e.couleur || COULEURS_TOUCHE[0][0] : ''), BORDS_T, 'bord', f === 'contour')}</div>`;   // un contour a toujours son bord
  h += `<div class="ligne-pas">${LH}</div>`;
  const it = e.imageTexte === 'sous' || e.imageTexte === 'sans' ? e.imageTexte : 'sur';
  h += '<div id="fImgT">' + casePh({act: 'toimage', im: e.image || '', sorte: 'image', ouvert: toImage === e.id, lib: 'Une image', sans: 'toimsans',
      aide: 'La touche devient cette image (un carré) ; son texte se met dessus, dessous, ou se cache.',
      galerie: toImage === e.id ? `<div class="fonds-galerie q-galerie">${grilleImages('tous', e.image, false, jeuCourant())}</div>` : '',
      cote: im ? `<div class="oui-non"><span>Son texte</span><div class="seg">${[['sur', 'Dessus'], ['sous', 'Dessous'], ['sans', 'Caché']].map(([k, t]) => qPuce(A('imgtexte', k), it === k, t)).join('')}</div></div>` : ''}) + '</div>';
  return h + '</div>';
}
function carrerTouche(p, e){   // la première image : la touche devient un carré (sur chaque format), centré sur sa place, pas plus large qu'avant ; ce qui est dessous descend d'autant (comme un espace)
  ['tel', 'pc'].forEach(f => { const m = mise(p, f, e.id), [W, H] = FORMATS[f], l0 = +m.l || 40, h0 = +m.h || 7, bas = +(+m.y + h0).toFixed(1);
    const c = Math.min(l0/100*W, f === 'pc' ? .16*W : .42*W, .45*H), l = +(c/W*100).toFixed(1), h = +(c/H*100).toFixed(1);
    m.x = +((+m.x || 0) + (l0 - l)/2).toFixed(1); m.l = l; m.h = h; if(h > h0) pousser(p, f, bas, +(h - h0).toFixed(1), e.id); });
}
/* V94 : l'encadré de la réponse (son texte dedans, son fond, sa forme, son contour) ; la demande photo (son thème, le filigrane de l'appareil, ce qu'on lit dessus) */
const Q_FONDS = [['#fbf7ef', 'Crème'], ['#ffffff', 'Blanc'], ['#0b1513', 'Sombre'], ['transparent', 'Transparent'], ['#e8f3ef', 'Vert pâle'], ['#f6e7c9', 'Doré pâle']];
const Q_CONT = [['', 'Aucun'], ['#7cc4b0', 'Vert'], ['#e8b15a', 'Doré'], ['#ffffff', 'Blanc'], ['#10140f', 'Noir']];
const GUIDES = [['aucun', 'Aucun'], ['porte', 'Une porte au milieu'], ['meuble', 'Un meuble au milieu'], ['horizon', 'L’horizon au milieu'], ['visage', 'Un visage au milieu']]
  .concat(window.Parcours ? Parcours.ANGLES.map(a => ['mq-' + a[0], 'Mannequin : ' + a[1].toLowerCase()]).concat(Parcours.ANGLES_CHIEN.map(a => ['mq-chien-' + a[0], 'Chien : ' + a[1].toLowerCase()])) : []);   // V102 : les mannequins (la tête tous les 45°, le chien)
const PLUS_Q = [['oui', 'Oui'], ['non', 'Non']];
const SORTES_F = [['personnage', 'Des personnages'], ['animal', 'Un animal'], ['piece', 'Des pièces'], ['cachette', 'Des cachettes']];
const segQ = (k, L, v) => `<div class="seg" data-qseg="${k}" role="group">${L.map(([x, n]) => `<button type="button" data-v="${esc(x)}" aria-pressed="${x === v}">${n}</button>`).join('')}</div>`;
function encadreQ(e){
  if(e.type === 'question'){ const r = e.rep || (e.rep = {});
    return qTitre('L’encadré de la réponse') + `<label class="champ"><span class="lib">Ce qui est écrit dedans (avant la réponse)</span><textarea rows="1" data-qch="ph">${esc(r.ph || '')}</textarea></label>`
      + `<div class="oui-non"><span class="lib">Son fond</span>${segQ('fond', Q_FONDS, r.fond || '#fbf7ef')}</div>`
      + `<div class="oui-non"><span class="lib">Sa forme</span>${segQ('forme', [['carre', 'Carrée'], ['arrondi', 'Arrondie'], ['pilule', 'Pilule']], r.forme || 'arrondi')}</div>`
      + `<div class="oui-non"><span class="lib">Son contour</span>${segQ('contour', Q_CONT, r.contour == null ? '#7cc4b0' : r.contour)}</div>`
      + `<div class="oui-non"><span class="lib">Son épaisseur</span>${segQ('epais', [['fin', 'Fin'], ['epais', 'Épais']], r.epais || 'fin')}</div>`
      + `<div class="oui-non"><span class="lib">La réponse</span>${segQ('lignes', [['1', 'Une ligne'], ['3', 'Plusieurs lignes']], String(r.lignes || 3))}</div>`
      + `<div class="oui-non"><span class="lib">Le « ＋ » dessous</span>${segQ('plus', PLUS_Q, e.plus === false ? 'non' : 'oui')}</div>`; }   // V102 : une case de plus, une fois celle-ci remplie
  if(e.type === 'fiche' && window.Parcours){ const F = Parcours.FICHES[e.sorte] || Parcours.FICHES.personnage, C = e.champs || {};   // V102 : la fiche : sa sorte, ses cases (leur titre, ce qui est écrit dedans), sa touche « ＋ »
    return qTitre('La fiche') + `<div class="oui-non"><span class="lib">Ce qu’elle demande</span>${segQ('sorte', SORTES_F, e.sorte || 'personnage')}</div>`
      + `<label class="champ"><span class="lib">Écrit après « ＋ »</span><textarea rows="1" class="t1" data-qch="ajout" placeholder="${esc(F.ajout + (F.nomme || F.liste ? '' : ' 2'))}">${esc(e.ajout || '')}</textarea></label>`
      + (F.champs || []).map(c => qTitre('La case « ' + c[1] + ' »') + `<label class="champ"><span class="lib">Son titre</span><textarea rows="1" class="t1" data-fch="${c[0]}|lib" placeholder="${esc(c[1])}">${esc((C[c[0]] || {}).lib || '')}</textarea></label>`
        + `<label class="champ"><span class="lib">Écrit dedans, en gris</span><textarea rows="1" class="t1" data-fch="${c[0]}|ph" placeholder="${esc(c[2] || '—')}">${esc((C[c[0]] || {}).ph || '')}</textarea></label>`).join('')
      + (F.angles ? qTitre('Les photos') + `<label class="champ"><span class="lib">Leur titre</span><textarea rows="1" class="t1" data-fch="photos|lib" placeholder="${esc(F.libPhotos)}">${esc((C.photos || {}).lib || '')}</textarea></label>`
        + `<div class="pf-mqs" aria-hidden="true">${F.angles.map(a => `<span title="${esc(a[1])}">${Parcours.mannequin(F.chien ? 'chien' : 'tete', a[0])}</span>`).join('')}</div>` : '')
      + (F.note ? `<label class="champ"><span class="lib">Sous les photos</span><textarea rows="2" data-qch="note" placeholder="${esc(F.note)}">${esc(e.note || '')}</textarea></label>` : ''); }
  if(e.type === 'recap') return qTitre('Le carnet') + '<p class="aide">Il reprend chaque page du parcours : chaque question et sa réponse (« — » si elle est vide), les photos en petit, « Modifier » pour revenir à la page. Ses mots se changent dans « Le parcours ».</p>';
  if(e.type === 'photo') return qTitre('La photo') + `<label class="champ"><span class="lib">Son thème</span><textarea rows="1" class="t1" data-qch="theme" placeholder="Ex. : L’entrée">${esc(e.theme || '')}</textarea></label>`
      + `<div class="oui-non"><span class="lib">Le filigrane de l’appareil</span>${segQ('guide', GUIDES, e.guide || 'aucun')}</div>`
      + `<label class="champ"><span class="lib">Ce qu’on lit sur l’appareil photo</span><textarea rows="1" data-qch="aide" placeholder="Ex. : Mets la porte au milieu du cadre">${esc(e.aide || '')}</textarea></label>`;
  return '';
}
function brancherEncadreQ(f, e){
  if((e.type === 'photo' || e.type === 'fiche') && window.Parcours && !f.querySelector('[data-pfen=photo]')){   // V103 : au toucher d'une case photo : la fenêtre « Ajouter une photo » (photo ou fichier), réglée comme une page
    f.insertAdjacentHTML('beforeend', `<div class="onglets-dos q-fenp" role="tablist" aria-label="Sa fenêtre"><button type="button" role="tab" class="dos" data-pfen="photo">La fenêtre « Ajouter une photo »</button></div>`);
    f.querySelector('[data-pfen=photo]').onclick = () => ouvrirFenPf('photo'); }
  if(e.type !== 'question' && e.type !== 'photo' && e.type !== 'fiche') return;
  const cible = k => e.type === 'question' && k !== 'theme' && k !== 'guide' && k !== 'aide' && k !== 'plus' ? (e.rep || (e.rep = {})) : e;
  f.querySelectorAll('[data-fch]').forEach(t => t.oninput = () => { const [c, k] = t.dataset.fch.split('|'); e.champs = e.champs || {}; e.champs[c] = e.champs[c] || {}; e.champs[c][k] = t.value; changer(true); });   // V102
  f.querySelectorAll('[data-qch]').forEach(t => t.oninput = () => { cible(t.dataset.qch)[t.dataset.qch] = t.value; changer(true); if(t.dataset.qch === 'theme') rendreCalques(); });
  f.querySelectorAll('[data-qseg]').forEach(g => g.addEventListener('click', ev => { const b = ev.target.closest('[data-v]'); if(!b) return; const k = g.dataset.qseg;
    cible(k)[k] = k === 'lignes' ? +b.dataset.v : k === 'plus' ? b.dataset.v !== 'non' : b.dataset.v;
    if(k === 'sorte' && window.Parcours){ const F = Parcours.FICHES[b.dataset.v]; e.texte = F.nom; e.cle = {personnage: 'personnages', animal: 'animal', piece: 'pieces', cachette: 'cachettes'}[b.dataset.v]; delete e.champs; setTimeout(() => { rendreCalques(); rendreFiche(); }, 0); } g.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); changer(true); }));
}
/* V103 (Luc : « tout doit se déplacer au pixel près comme dans les énigmes […] place libre en % ») : sur une page du parcours, chaque élément (titre, texte, case, fiche, touche)
   a sa place libre, à partir de sa place proposée : glissé dans l'aperçu, ou ici (en % de la largeur de la page). Rien ne le range tout seul */
function placeLibre(f, p, e, m){
  if(!estPerso(jeuCourant()) || p.type === 'fenetre' || !window.Parcours || e.type === 'son' || e.type === 'fond' || $('fLibre')) return;
  f.insertAdjacentHTML('beforeend', `<div class="ligne-to" id="fLibre"><span class="lib-to" title="À partir de sa place proposée, en % de la largeur de la page">Sa place libre</span><span class="lib-pas">→</span><div id="fDx"></div><span class="lib-pas">↓</span><div id="fDy"></div></div>`);
  const fixe = v => Math.round(v*100)/100;
  pas($('fDx'), () => +m.dx || 0, v => { if(v) m.dx = fixe(v); else delete m.dx; changer(true); }, {mini: -100, maxi: 100, saut: 1, unite: ' %'});
  pas($('fDy'), () => +m.dy || 0, v => { if(v) m.dy = fixe(v); else delete m.dy; changer(true); }, {mini: -300, maxi: 300, saut: 1, unite: ' %'});
}
function rendreFiche(){
  const p = pageCourante(), e = elCourant(), f = $('elFiche');   // la fiche n'existe que dans le dossier ouvert
  if(!p || !e || !f || e.type === 'bloc') return;   // V37 : un bloc a son dossier dans « L'énigme »
  const m = mise(p, format, e.id), plein = !!(m.plein && e.type === 'image');
  const sup = $('fSuppr'), tete = f.parentNode.querySelector(':scope > .dos-tete');
  if(sup && tete && f.contains(sup)) tete.appendChild(sup);   // V57 : « Supprimer » revient en haut avant de refaire le dossier (une image l'a à côté de son carré)
  let h = '';
  const imF = e.type === 'image' ? trouver(P.images, e.image) : null, dessin = !!imF && imF.type === 'dessin', bouge = !!imF && anime(imF);   // V25 : un dessin : animée ou fixe, et ses réglages à lui ; V30 : une vidéo aussi (sans réglages)
  const LH = '<span class="lib-pas">Largeur</span><div id="fL"></div><span class="lib-pas">Hauteur</span><div id="fH"></div>';
  const bj = (d, t, l) => `<button type="button" class="ot-b${d === 'c' ? '' : ' tenir'}" data-icad="${d}" aria-label="${esc(l)}" title="${esc(l)}">${t}</button>`;   // V86 : l'intérieur et le joystick
  const LHI = LH + '<span class="lib-pas">Intérieur</span><div id="fI"></div>' + `<span class="lib-pas">Dans le cadre</span><span class="joy" id="fJoy" role="group" aria-label="La photo dans son cadre">${bj('h', '▲', 'La photo vers le haut')}${bj('g', '◀', 'La photo vers la gauche')}${bj('c', '⊙', 'La photo au milieu')}${bj('d', '▶', 'La photo vers la droite')}${bj('b', '▼', 'La photo vers le bas')}</span>`;
  const A = (k, v) => 'el:' + k + (v === undefined ? '' : '|' + v), clic = ev => { const b = ev.target.closest('[data-a^="el:"]'); if(!b) return;
    const a = b.dataset.a.slice(3), i = a.indexOf('|'); actEl(p, e, m, i < 0 ? a : a.slice(0, i), i < 0 ? '' : a.slice(i + 1)); };
  if(e.type === 'image'){   // V56 : en haut, le carré de la photo (« Choisir » dedans) ; à côté, sa largeur et sa hauteur
    if(imOuvert && imOuvert !== e.id) imOuvert = '';
    const vid = genre(e) === 'video';
    h += casePh({act: 'imchoisir', id: 'imChoisir', idChoix: 'imChoix', im: e.image, sorte: vid ? 'video' : 'image', ouvert: imOuvert === e.id,
      aide: e.montrer || '', idee: {attr: 'id="fMontrer"', v: e.montrer, ph: vid ? 'Ce que doit montrer la vidéo' : undefined}, sans: 'el:imsans',   // V97 : la case ouverte : changer, ou « Sans photo »   // V57 (Luc, 08/12 : « inutile de faire apparaître cette phrase […] ça semble évident ») : au survol, seulement son storyboard
      galerie: '<div class="oui-non fond-ligne"><span class="lib">De la galerie</span><div class="seg" id="imSorte" role="group" aria-label="Toutes, animées ou fixes"></div></div><div class="fonds-galerie" id="imGalerie"></div>', cote: plein ? '' : LHI});   // V57 : « De la galerie » et « Toutes ▾ » sur une ligne
  }
  if(bouge) h += `<div class="oui-non"><span id="lfAnime">L'image</span><div class="seg" id="fAnime" role="group" aria-labelledby="lfAnime"></div></div>`;
  if(imF && imF.type === 'video' && !e.fixe) h += `<div class="oui-non"><span id="lfSon">Le son</span><div class="seg" id="fSon" role="group" aria-labelledby="lfSon"></div></div>`;   // V35
  if(imF && imF.type === 'video' && e.son && !e.fixe) h += envoiElUI(e);   // V95 : vue sur un téléphone, elle s'envoie à un autre
  if(dessin) h += '<div class="reglages-el" id="fReglages"></div>';
  if(e.type === 'image') h += htmlEffet(e, e.id);   // V66
  f.classList.toggle('fiche-to', e.type === 'touche');   // V33 : le dossier d'une touche, serré (Luc : « l'objectif étant de gagner en hauteur »)
  if(e.type === 'touche'){   // V33 : son nom (en haut), sa fonction, puis son allure ; V56 : son allure sur une ligne d'outils ; une vidéo : son carré, son storyboard, son texte
    const fv = e.fonction && e.fonction.type === 'video' ? e.fonction : null, fs = e.fonction && e.fonction.type === 'son' ? e.fonction : null;
    h += ztO('el|' + e.id, outilsT({A, gras: grasDe(e), ital: !!e.italique, soul: e.souligne || '', scoul: e.souligneCouleur || '', scouls: ENCRES, barre: !!e.barre, police: e.police || '', pol0: 'D’origine', tailleId: 'fTaille',
          encre: e.encre || '', encres: ENCRES}))   // V62 : ses outils sous son nom, au bout duquel est le stylo ; V67 : son cadre et son fond sont dans « Le bloc »
      + `<div class="ligne-to"><span class="lib-to" id="lfFct">Sa fonction</span><div id="fFonction" data-lab="lfFct"></div></div>`
      + (estPerso(jeuCourant()) && p.type !== 'fenetre' && window.Parcours ? `<div class="ligne-to"><span class="lib-to" id="lfPlace" title="Une place proposée : de là, elle se glisse où l’on veut dans l’aperçu">Sa place proposée</span><div id="fPlace" data-lab="lfPlace"></div></div>`
        + `<div class="ligne-to"><span class="lib-to" id="lfSi">Quand la voir</span><div id="fSi" data-lab="lfSi"></div></div>`   // V103 : toujours, sans compte (S'identifier), une fois connecté (Reprendre mon jeu)   // V103 : en haut, à côté de l'étape, dans la page, en bas
        + (e.fonction && ['emploi', 'ia', 'espace'].includes(e.fonction.type) ? `<div class="onglets-dos q-fenp" role="tablist" aria-label="Sa fenêtre">${(e.fonction.type === 'espace' ? [['espace', 'La fenêtre'], ['compte', 'Une fois connecté']] : [[e.fonction.type, 'La fenêtre']])
            .map(([k, t]) => `<button type="button" role="tab" class="dos" data-pfen="${k}">${t}</button>`).join('')}</div>` : '') : '')
      + (fv ? '<div id="fVideo">' + qTitre('La vidéo')   // V63 : le texte de la vidéo d'abord, puis son carré (comme « Sa vidéo » d'un personnage)
        + `<label class="champ"><span class="lib">Le texte de la vidéo</span><textarea data-fv="texte" rows="2" placeholder="Ce qui est dit dans la vidéo">${esc(fv.texte || '')}</textarea></label>`
        + casePh({act: 'tovideo', im: fv.video, sorte: 'video', ouvert: toVideo, aide: 'La vidéo que la touche montre en grand, avec le son.',
          idee: {attr: 'data-fv="idee"', v: fv.idee, ph: 'Ce que la vidéo doit montrer (pour la demander à une IA, Google Flow…)'},
          galerie: toVideo ? `<div class="fonds-galerie q-galerie">${grilleImages('video', fv.video, false, jeuCourant())}</div>` : ''}) + '</div>' : '')
      + (fs ? '<div id="fBande">' + qTitre('La bande son')   // V67 (Luc : « le texte à dire, le choix de la voix ou le petit carré qui dit choisir un enregistrement »)
        + `<label class="champ"><span class="lib">Le texte à dire</span><textarea data-fb="texte" rows="2" placeholder="Ce que la voix lit quand on touche la touche">${esc(fs.texte || '')}</textarea></label>`
        + ddVoix('tb:' + e.id, {t: fs.voix || '', def: 'femme', sons: false, lib: 'La voix', texte: () => fs.texte || '', ecrire: t => { if(t) fs.voix = t; }})
        + caseEnreg({act: 'tobande', im: fs.enreg, sorte: 'son', ouvert: toBande, lib: 'Ou un enregistrement', aide: AIDE_BS, sans: 'tobsans',
          galerie: toBande ? `<div class="fonds-galerie q-galerie">${grilleImages('son', fs.enreg, false, jeuCourant())}</div>` : ''}, fs.enreg, fs.texte) + '</div>' : '')
      + htmlEffet(e, e.id);   // V66 : son effet visuel
  }
  if(e.type === 'texte' || e.type === 'question' || e.type === 'photo' || e.type === 'fiche' || e.type === 'recap'){   // un titre, un texte : son texte, puis sa ligne d'outils, puis sa voix (V94 : une question, une demande photo : pareil, puis leur encadré) (sa place, sa largeur : dans l'aperçu ; le reste : clic droit)
    const pol0 = e.style === 'titre' ? 'elegante' : 'simple';
    const ce = 'el|' + e.id;   // V62 : ses outils au bout de sa case (le stylo)
    f.innerHTML = `<div class="champ champ-seul"><span class="zt-l" data-zt="${esc(ce)}"><textarea id="fEcrit" rows="1" spellcheck="true" aria-label="${e.style === 'titre' ? 'Le titre' : 'Le texte'}"></textarea>${ztB(ce, e.style === 'titre' ? 'le titre' : 'le texte')}</span></div>`
      + ztO(ce, outilsT({A, gras: grasDe(e), ital: !!e.italique, soul: e.souligne || '', scoul: e.souligneCouleur || '', scouls: ENCRES, barre: !!e.barre, police: POLICES.some(x => x[0] === e.police) ? e.police : pol0, sansOrigine: true,
          tailleId: 'fTaille', surl: e.surligne || '', encre: e.couleur || ENCRES[0][0], encres: ENCRES, sansOrigineEncre: true, align: m.align || 'left'}))   // V38 (Luc : « coller le texte sur le côté gauche ou le mettre centré »)
      + ddVoix('el:' + e.id, {t: e.voix || '', s: e.enreg || '', aucune: true, texte: () => e.texte || '', sauf: e,   // V63 : une seule liste (la voix de l'appareil ou une voix enregistrée)
          ecrire: (t, sn) => { if(t) e.voix = t; else delete e.voix; if(sn) e.enreg = sn; else delete e.enreg; }})
      + encadreQ(e)   // V94
      + qTitre('Le bloc') + `<div class="ligne-pas">${LH}</div>`   // V77 (Luc : « là où il n'y a pas le bloc, mettre le bloc ») : comme le texte d'une énigme
      + ligneBloque(p, e)   // V100
      + htmlEffet(e, e.id);   // V66 : son effet visuel
    f.onclick = clic;
    pas($('fL'), () => +m.l, v => { m.l = v; changer(true); }, {mini: 3, maxi: 100, saut: 2, unite: ' %'});
    pas($('fH'), () => +m.h, v => { m.h = v; changer(true); }, {mini: 2, maxi: 100, saut: 1, unite: ' %'});
    const fe = $('fEcrit'); fe.value = e.texte || '';   // V25 (Luc : « je veux pouvoir entrer aussi le texte dans le titre ») : le texte s'écrit aussi ici
    const grandir = () => { fe.style.height = 'auto'; fe.style.height = Math.min(240, fe.scrollHeight + 2) + 'px'; }; requestAnimationFrame(grandir);
    fe.onfocus = () => { const m2 = M(); if(m2 && m2.ecrit && m2.ecrit()) m2.finirEcrire(); };   // on n'écrit pas à deux endroits à la fois
    fe.oninput = () => { e.texte = fe.value; grandir(); changer(); rendreCalques(); };
    if($('fTaille')) pas($('fTaille'), () => +m.taille || 18, v => { m.taille = v; changer(true); }, {mini: 8, maxi: 200, saut: 2, unite: ''});
    brancherEncadreQ(f, e);   // V94
    placeLibre(f, p, e, m);   // V103
    return;   // V36 : un texte qui a une voix montre le petit micro ; le joueur l'écoute (V63 : la voix se choisit et s'écoute dans sa liste)
  }
  if(!plein && e.type !== 'image' && e.type !== 'touche') h += `<div class="ligne-pas">${LH}</div>`;   // V67 : une touche les a dans « Le bloc »
  h += `<div class="rangee"><button type="button" class="petit" id="fDevant">Mettre devant</button><button type="button" class="petit" id="fDerriere">Mettre derrière</button></div>${ligneBloque(p, e)}
      <div class="yeux"><span class="lib" id="lfTel">Sur le téléphone</span>${oeilB(!mise(p, 'tel', e.id).cache, '', 'sur le téléphone', 'fTel')}<span class="lib" id="lfPc">Sur l'ordinateur</span>${oeilB(!mise(p, 'pc', e.id).cache, '', 'sur l’ordinateur', 'fPc')}</div>`;   // V57 : deux yeux, l'un sous l'autre   // V56 : « Supprimer » est dans la première ligne du dossier
  if(e.type === 'touche') h += blocTouche(e, LH);   // V67 : sous les yeux, « Le bloc »
  if(e.type === 'touche') h += '<div id="fSonT">' + qTitre('Le son') + ddSon('to:' + e.id, {v: e.clic || '', effets: true, lib: 'Quand on la touche', apres: () => majSonT(e),   // V66
      ecrire: v => { if(v) e.clic = v; else { delete e.clic; delete e.clicVolume; } }})
    + `<div class="ligne-voix son-l" id="fSonVolL"${e.clic ? '' : ' hidden'}><span class="lib">Le volume</span><div class="seg" id="fSonVol" role="group">${[['doux', 'Doux'], ['moyen', 'Moyen'], ['fort', 'Fort']].map(([k, n]) =>
        `<button type="button" data-v="${k}" aria-pressed="${k === (e.clicVolume || 'moyen')}">${n}</button>`).join('')}</div></div></div>`;
  if(e.type === 'touche' && !e.voir && e.fonction && ATT_FT.includes(e.fonction.type)) h += fenAttT(e);   // V83 : la fenêtre d'attente
  const qv = e.type === 'touche' && e.fonction && e.fonction.type === 'voir' && jeuCourant() ? trouver(toutes(jeuCourant()), e.fonction.cible) : null;
  if(qv){ const n0 = qv.elements.length; assurerPoursuivre(qv); if(qv.elements.length !== n0) changer(true); h += `<div id="fVoir">${qTitre('Sur « ' + (qv.nom || 'Sans nom') + ' »')}<button type="button" class="mp-btn" id="fVoirPage" data-cible="${esc(qv.id)}" aria-label="Régler la touche « Poursuivre » de « ${esc(qv.nom || 'Sans nom')} »">${miniPage(qv, format)}</button></div>`; }   // V64
  f.innerHTML = h; f.onclick = clic; brancherFenPas();   // V95 : les ▲▼ de « La fenêtre » (une vidéo envoyée)
  if(e.type === 'image'){   // V57 (Luc, 08/12 : « ce trait je veux qu'il disparaisse […] le haut de la touche supprimer soit à la même hauteur que le haut de la case choisir la photo. Comme ça nous fera gagner de la hauteur »)
    const lg = f.querySelector('.cph-ligne'), n = $('imNom'); if(sup && lg) lg.appendChild(sup);
    const jy = $('fJoy'); if(sup && lg && jy){ const d = document.createElement('div'); d.className = 'cph-droite'; const l = jy.previousElementSibling; if(l && l.classList.contains('lib-pas')) l.remove(); lg.appendChild(d); d.append(sup, jy); }   // V86 (Luc : « en dessous du mot supprimer […] comme un petit joystick »)
    if(tete) tete.classList.toggle('sans-nom', !!n && !n.textContent.trim());
  }
  const maj = () => { changer(true); rendreCalques(); };
  if($('fMontrer')){ const fm = $('fMontrer'); fm.oninput = () => { if(fm.value.trim()) e.montrer = fm.value; else delete e.montrer; changer(); }; }   // V43 ; V56 : le storyboard, dans le carré
  if(bouge) seg($('fAnime'), [[false, 'Animée'], [true, 'Fixe']], () => !!e.fixe, v => { if(v) e.fixe = true; else delete e.fixe; changer(true); rendreFiche(); });
  if($('fSon')) seg($('fSon'), [[false, 'Sans, en boucle'], [true, 'Avec, une fois']], () => !!e.son, v => { if(v) e.son = true; else delete e.son; changer(true); rendreFiche(); });   // V95 : avec le son, « Envoyer vers » se règle dessous   // V35 : un personnage qui parle
  if(dessin){
    const r = $('fReglages');
    REGLAGES.forEach(([k, lib, opts]) => {
      if(e.fixe && (k === 'penombre' || k === 'hiboux')) return;   // fixe : rien ne va et vient, aucun hibou ne passe
      const bloc = document.createElement('div'); bloc.className = 'oui-non';
      bloc.innerHTML = `<span id="lr-${k}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="lr-${k}"></div>`;
      r.appendChild(bloc);
      seg(bloc.lastChild, opts, () => reglagesDe(e, imF)[k], v => { e.reglages = Object.assign({}, e.reglages || {}, {[k]: v}); changer(true); rendreCalques(); });
    });
  }
  if(e.type === 'image'){ const c = $('imChoisir'); if(c) c.onclick = () => ouvrirChoix(p, e, $('imChoix').hidden); if(imOuvert === e.id) rendreChoix(p, e); }
  if(e.type === 'touche'){
    if($('fTaille')) pas($('fTaille'), () => +m.taille || 18, v => { m.taille = v; changer(true); }, {mini: 8, maxi: 200, saut: 2, unite: ''});   // V33 : ▲▼ discrètes, comme Largeur et Hauteur
    liste($('fFonction'), optionsFonction(jeuCourant(), e), valeurFonction(e), v => { ecrireFonction(e, v); toVideo = v === 'video' && !e.fonction.video; toBande = false; changer(e.fonction.type === 'voir'); rendreCalques(); rendreFiche(); });
    if($('fVoirPage')) $('fVoirPage').onclick = () => voirPoursuivre($('fVoirPage').dataset.cible);   // V64 : régler « Poursuivre » comme toute touche
    if($('fPlace')){ const acc = (jeuCourant().pages || [])[0] === p; liste($('fPlace'), Parcours.ZONES, Parcours.zoneDe(e, acc), v => { e.zone = v; if(v !== 'tete') delete e.pile; changer(true); rendreFiche(); }); }   // V103
    if($('fSi')) liste($('fSi'), Parcours.SI, e.si || '', v => { if(v) e.si = v; else delete e.si; changer(true); rendreFiche(); });   // V103
    f.querySelectorAll('[data-pfen]').forEach(b => { b.onclick = () => ouvrirFenPf(b.dataset.pfen); });   // V103 : la fenêtre qu'elle ouvre
    if($('fSonVol')) $('fSonVol').onclick = ev => { const b = ev.target.closest('[data-v]'); if(!b) return; if(b.dataset.v === 'moyen') delete e.clicVolume; else e.clicVolume = b.dataset.v;   // V66
      changer(false); $('fSonVol').querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const d = $('fSonVol').closest('.dd'); if(d) majDD(d);
      const m = M(); if(m && m.sonTouche) m.sonTouche(e); };   // on l'entend à ce volume
    if($('fVideo')) $('fVideo').onclick = ev => {   // V41 : la vidéo que la touche montre en grand
      const t = ev.target.closest('[data-fim]'); if(t){ e.fonction.video = t.dataset.fim; toVideo = false; changer(true); rendreFiche(); return; }
      if(ev.target.closest('[data-a=tovideo]')){ toVideo = !toVideo; rendreFiche(); } };
    if($('fBande')) $('fBande').onclick = ev => {   // V67 : la bande son de la touche
      const t = ev.target.closest('[data-fim]'); if(t){ Enigmes.taire(); e.fonction.enreg = t.dataset.fim; toBande = false; changer(true); rendreFiche(); return; }
      if(ev.target.closest('[data-a=tobande]')){ toBande = !toBande; rendreFiche(); return; }
      if(ev.target.closest('[data-a=tobsans]')){ Enigmes.taire(); delete e.fonction.enreg; changer(true); rendreFiche(); } };
    if($('fAtt')){ const z = $('fAtt'), A0 = () => (e.attente = Object.assign({}, e.attente || {}));   // V83 : la fenêtre d'attente
      z.querySelectorAll('[data-fat]').forEach(t => { t.oninput = () => { const k = t.dataset.fat, A = A0(); if(t.value === (ATT_T0[k] || '')) delete A[k]; else A[k] = t.value; changer(); }; });
      z.addEventListener('click', ev => { const g = ev.target.closest('[data-att]'), t = ev.target.closest('[data-fim]');
        if(g && t){ A0()[g.dataset.att] = t.dataset.fim; toAtt = ''; changer(false); rendreFiche(); return; }
        if(ev.target.closest('[data-a=toattimg]')){ toAtt = toAtt === 'image' ? '' : 'image'; rendreFiche(); return; }
        if(ev.target.closest('[data-a=toattvid]')){ toAtt = toAtt === 'video' ? '' : 'video'; rendreFiche(); return; }
        if(ev.target.closest('[data-a=toattimsans]')){ delete A0().image; changer(false); rendreFiche(); return; }
        if(ev.target.closest('[data-a=toattvisans]')){ delete A0().video; changer(false); rendreFiche(); return; }
        if(ev.target.closest('#fAttVoir')){ const m = M(); if(m && m.voirAttente){ changer(false); appliquer(); setTimeout(() => m.voirAttente(e.id), 60); } } }); }
    if($('fImgT')) $('fImgT').onclick = ev => {   // V67 : l'image de la touche
      const t = ev.target.closest('[data-fim]'); if(t){ const av = e.image; e.image = t.dataset.fim; toImage = ''; if(!av) carrerTouche(p, e); changer(true); rendreCalques(); rendreFiche(); return; }
      if(ev.target.closest('[data-a=toimage]')){ toImage = toImage === e.id ? '' : e.id; rendreFiche(); return; }
      if(ev.target.closest('[data-a=toimsans]')){ delete e.image; delete e.imageTexte; toImage = ''; changer(true); rendreFiche(); } };
    f.querySelectorAll('[data-fb]').forEach(z => { z.oninput = () => { if(z.value.trim()) e.fonction[z.dataset.fb] = z.value; else delete e.fonction[z.dataset.fb]; changer(); }; });
    f.querySelectorAll('[data-fv]').forEach(z => { z.oninput = () => { if(z.value.trim()) e.fonction[z.dataset.fv] = z.value; else delete e.fonction[z.dataset.fv]; changer(); }; });   // V56 : son storyboard, son texte
  }
  placeLibre(f, p, e, m);   // V103
  if($('fL')){
    pas($('fL'), () => +m.l, v => { m.l = v; changer(true); }, {mini: 3, maxi: 100, saut: 2, unite: ' %'});
    pas($('fH'), () => +m.h, v => { m.h = v; changer(true); }, {mini: 2, maxi: 100, saut: 1, unite: ' %'});
  }
  if($('fI')){   /* V86 (Luc, 10/12) : « Intérieur » : la photo agrandie dans son cadre (100 % : entière) ; le joystick : la partie montrée (1 % par toucher, tenu : elle glisse) */
    const g = () => { if(!(+m.iz > 100)) delete m.iz; if(m.ix === 50 || m.ix == null) delete m.ix; if(m.iy === 50 || m.iy == null) delete m.iy; changer(true); };
    pas($('fI'), () => +m.iz || 100, v => { m.iz = v; g(); }, {mini: 100, maxi: 400, saut: 5, unite: ' %'});
    const jz = $('fJoy'), DIR = {g: [1, 0], d: [-1, 0], h: [0, 1], b: [0, -1]}, bord = x => Math.max(0, Math.min(100, Math.round(x*10)/10));
    const lire = () => ({ix: m.ix == null ? 50 : +m.ix, iy: m.iy == null ? 50 : +m.iy, iz: +m.iz || 100});
    jz.addEventListener('pointerdown', ev => { const t = ev.target.closest('[data-icad]'), D = t && DIR[t.dataset.icad]; if(!D) return; const w = lire(), j = M();
      tenir(ev, t, {pas: 1, vitesse: 10, bouger: d => { w.ix = bord(w.ix + D[0]*d); w.iy = bord(w.iy + D[1]*d); if(j && j.cadrerEl) j.cadrerEl(e.id, w); }, fin: () => { m.ix = w.ix; m.iy = w.iy; g(); }}); });
    jz.onclick = ev => { const t = ev.target.closest('[data-icad]'); if(!t) return; const d = t.dataset.icad; if(d !== 'c' && ev.detail) return;
      if(d === 'c'){ delete m.ix; delete m.iy; } else { const w = lire(); m.ix = bord(w.ix + DIR[d][0]); m.iy = bord(w.iy + DIR[d][1]); } g(); };
  }
  $('fDevant').onclick = () => { ordre(p, e, true); maj(); };
  $('fDerriere').onclick = () => { ordre(p, e, false); maj(); };
  const basc = (k, id) => { const x = mise(p, k, e.id); x.cache = !x.cache; maj();   // V57 : l'œil (il se redessine : ouvert, ou barré)
    const b = $(id); if(b){ b.outerHTML = oeilB(!x.cache, '', k === 'tel' ? 'sur le téléphone' : 'sur l’ordinateur', id); $(id).onclick = () => basc(k, id); } };
  $('fTel').onclick = () => basc('tel', 'fTel'); $('fPc').onclick = () => basc('pc', 'fPc');
}
function ajouter(g, image){
  const p = pageCourante(); if(!p) return null;
  const e = {id: nouvelId('e')};
  if(g === 'image' || g === 'video'){ e.type = 'image'; e.image = image || ''; if(g === 'video') e.video = true; }   // V97 : une vidéo, à choisir parmi les vidéos   // V28 : « ＋ » : vide, jusqu'à ce que Luc la choisisse (la galerie s'ouvre)
  else if(g === 'titre'){ e.type = 'texte'; e.style = 'titre'; e.texte = 'Un titre'; }
  else if(g === 'texte'){ e.type = 'texte'; e.style = 'normal'; e.texte = 'Un texte.'; }
  else if(g === 'question'){ e.type = 'question'; e.texte = 'Question ' + (p.elements.filter(x => x.type === 'question').length + 1) + ' ?'; e.rep = {ph: 'Ta réponse', fond: '#fbf7ef', forme: 'arrondi', contour: '#7cc4b0', epais: 'fin'}; }   // V94
  else if(g === 'photo'){ e.type = 'photo'; const n = p.elements.filter(x => x.type === 'photo').length + 1; e.theme = 'Photo ' + n; e.texte = 'Photo ' + n; e.guide = 'aucun'; e.aide = ''; }   // V94
  else if(g === 'fiche'){ e.type = 'fiche'; e.sorte = 'personnage'; e.cle = 'personnages'; e.texte = 'Personnage'; }   // V102
  else if(g === 'recap'){ e.type = 'recap'; e.texte = ''; }   // V102
  else { e.type = 'touche'; e.texte = 'Touche ' + (p.elements.filter(x => x.type === 'touche').length + 1); e.fonction = {type: 'rien'}; }
  const deja = p.elements.filter(x => genre(x) === g).length;
  p.elements.push(e);
  ['tel', 'pc'].forEach(f => {
    const zs = p.elements.filter(x => x !== e && !(mise(p, f, x.id).plein && x.type === 'image')).map(x => +mise(p, f, x.id).z || 0);
    const m = Object.assign({}, DEF[g][f], {z: zs.length ? Math.max(...zs) + 1 : 0});
    m.y = Math.min(90, m.y + deja*(g === 'touche' ? 8 : 5));
    p.mises[f][e.id] = m;
    if(p.type === 'fenetre') placerDansFen(p, f, e, g);   // V97 : dans une fenêtre, sous ce qui y est déjà
    if(estPerso(jeuCourant())) m.y = Math.max(0, ...p.elements.filter(x => x !== e).map(x => +mise(p, f, x.id).y || 0)) + 6;   // V102 : le parcours est en colonne : à la suite
  });
  sel.el = e.id; ficheOuverte = true; changer(true);
  return e;
}
/* ---------- V32 : une page énigme (Luc : « quand on clique sur l'élément, on a la proposition de la structure de base de l'énigme, dans laquelle
   on va insérer des photos, des images, le texte, les éléments. Ce sera une première proposition. On pourra remplir ou modifier ») ----------
   À droite, l'onglet « L'énigme » : ses blocs dans l'ordre (le titre, la photo, le texte, les règles, les heures, le plan, les témoignages, le carnet,
   la réponse, les indices) ; toucher un bloc ouvre son dossier dessous : montré ou caché, sa place sur l'ordinateur, plus haut / plus bas, ses textes,
   ses photos, ses personnages. La page fait l'énigme dans l'aperçu (moteur/enigmes.js) ; toucher un bloc de l'aperçu ouvre son dossier ici. */
const QE = () => window.Enigmes;
/* ---------- V47 (Luc, 07/12 : « fais un usage de toutes les énigmes que l'on a mises en stock. Il faut que tu les fasses évoluer […] pour que les énigmes soient jolies
   […] que l'atelier les présente bien ») : chaque énigme de la galerie a, dans atelier/stock.js, une énigme toute prête (cartes, ordre, puzzle, code, pendu…) ---------- */
const STOCK = () => window.STOCK_ENIGMES || {};
const typeQ = q => { const s = q && STOCK()[q.id]; return s && s.enigme ? QE().typeDe(s.enigme) : QE().typeDe(q); };
function modeleQ(q){   // la proposition de départ d'une énigme de la galerie : celle du stock, sinon le modèle ; ce que Luc a écrit dans la galerie passe devant
  const E = QE(), s = q && STOCK()[q.id];
  if(!s || !s.enigme) return E.modele(E.typeDe(q), q || null);
  const X = E.normaliser(Object.assign(clone(s.enigme), {source: q.id})), ok = id => id && trouver(P.images, id) ? id : '', T = v => typeof v === 'string' ? v.trim() : '';
  X.photo = ok(X.photo);   // une image qui n'est pas dans la galerie de cet atelier : pas d'image (ce qu'elle doit montrer reste écrit)
  if(X.modele === 'cartes') X.cartes.liste.forEach(c => { c.photo = ok(c.photo); });
  if(X.modele === 'ordre'){ X.ordre.photo = ok(X.ordre.photo); X.ordre.liste.forEach(e => { e.photo = ok(e.photo); }); }
  if(X.modele === 'grille') ['gardien', 'joueur'].forEach(k => { X.grille[k].photo = ok(X.grille[k].photo); });   // V48 : les figurines
  if(T(q.question) && T(q.question) !== T(s.enigme.texte)) X.texte = q.question;
  if(T(q.reponse)){
    const r = X.modele === 'simple' && X.reponse.clavier === 'chiffres' ? q.reponse.replace(/\D/g, '') : q.reponse.trim();   // un code : ses chiffres seulement (« 21h45 » → 2145)
    if(X.modele === 'simple' && r && !X.reponse.acceptes.some(a => normNom(a) === normNom(r))) X.reponse.acceptes = [r];
    if(X.modele === 'cartes'){ const c = X.cartes.liste.find(z => normNom(z.nom) === normNom(q.reponse)); if(c) X.reponse.bonne = c.id; } }
  if(T(q.indice) && !X.indices.includes(q.indice)) X.indices[0] = q.indice;
  return X;
}
function badgeQ(q){   // ce qu'elle a de particulier, dans la liste de la galerie
  const s = STOCK()[q.id], x = s && s.enigme, t = typeQ(q), R = x && x.ordre, cl = x && x.reponse && x.reponse.clavier;
  if(t === 'plan') return 'avec son plan';
  if(t === 'cartes') return 'des cartes';
  if(t === 'grille') return x && x.grille && x.grille.sorte === 'dalles' ? 'des dalles au sol' : x ? 'une ronde à éviter' : 'un plateau';   // V48
  if(t === 'ordre') return R && R.sorte === 'puzzle' ? 'un puzzle' : R && R.sorte === 'textes' ? 'des voix à ranger' : R && R.sorte === 'videos' ? 'des vidéos à ranger' : 'des images à ranger';
  return cl === 'chiffres' ? 'un code' : cl === 'lettres' ? 'lettre par lettre' : '';
}
const coupeQ = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
function detailBloc(X, id){   // une ligne de « Ce que voit le joueur »
  if(id === 'titre') return '« ' + X.titre + ' »';
  if(id === 'photo') return X.photo ? '« ' + (qNomImage(X.photo) || 'choisie') + ' »' : X.photoIdee ? 'à faire' : 'aucune';
  if(id === 'texte') return coupeQ(X.texte, 90);
  if(id === 'son') return X.son.enreg ? '« ' + (qNomImage(X.son.enreg) || 'un enregistrement') + ' »' : coupeQ(X.son.texte, 90);   // V67
  if(id === 'video') return X.video.video ? '« ' + (qNomImage(X.video.video) || 'une vidéo') + ' »' : X.video.idee ? 'à faire' : 'aucune';
  if(id === 'cartes') return X.cartes.liste.length + ' cartes (' + X.cartes.liste.map(c => c.nom).join(', ') + ')';
  if(id === 'grille'){ const g = X.grille; return g.sorte === 'dalles' ? g.cols + ' × ' + g.rangs + ' dalles, dont ' + g.sures.length + ' sûres' : 'un plateau de ' + g.cols + ' × ' + g.rangs + ' cases : ' + g.gardien.nom + ' fait sa ronde'; }   // V48
  if(id === 'ordre'){ const R = X.ordre; return R.sorte === 'puzzle' ? 'un puzzle de ' + R.grille + ' × ' + R.grille + (R.photo ? ', « ' + (qNomImage(R.photo) || 'sa photo') + ' »' : ', sa photo à faire')
    : R.liste.length + (R.sorte === 'textes' ? ' témoignages audio' : R.sorte === 'videos' ? ' témoignages vidéo' : ' images') + ' à remettre dans l’ordre'; }
  if(id === 'reponse'){ if(X.modele === 'plan') return 'qui, et à quelle heure';
    if(X.modele === 'ordre') return X.ordre.sorte === 'puzzle' ? 'aucune : le puzzle se gagne tout seul' : X.reponse.mode === 'numeros' ? 'les numéros des cases, dans l’ordre, sur un pavé (' + X.ordre.liste.map(e => e.num).join(' ') + ')' : 'les vignettes, à glisser dans l’ordre';   // V69
    return '« ' + X.reponse.question + ' »' + (X.modele === 'simple' ? ', ' + {texte: 'à écrire', chiffres: 'sur un pavé de chiffres', lettres: 'lettre par lettre'}[X.reponse.clavier] : ''); }
  if(id === 'indices'){ const n = X.indices.filter(t => t.trim()).length; return n ? n + (n > 1 ? ' indices' : ' indice') : 'aucun'; }
  if(id === 'temoignages') return X.personnages.length + ' personnages';
  if(id === 'heures') return X.heures.join(', ');
  return '';
}
function solutionQ(X){
  if(X.modele === 'simple') return X.reponse.acceptes.find(t => t.trim()) || '';
  if(X.modele === 'cartes') return QE().versions(X, 'cartes').map((V, i) => (V.v.liste.find(c => c.id === (i ? V.v.bonne : X.reponse.bonne)) || {}).nom || '').filter(Boolean).join(' ; ');   // V70 : chaque série
  if(X.modele === 'plan'){ const pe = X.personnages.find(z => z.id === X.reponse.qui); return pe && X.reponse.quand >= 0 ? pe.nom + ', à ' + X.heures[X.reponse.quand] : ''; }
  if(X.modele === 'grille'){ const g = X.grille, r = QE().resoudreGrille(g); if(!r.ok) return '';   // V48 : le plus court chemin
    return g.sorte === 'dalles' ? (r.regles ? cheminR(g, r) : r.chemin.map(i => g.signes[i] || '·').join(' → ')) : 'arriver en ' + r.pas + ' pas, dont ' + r.attentes + ' fois « ' + g.attendre + ' » (le plus court)'; }
  return X.ordre.sorte === 'puzzle' ? 'la photo entière' : X.ordre.liste.map(e => e.qui || coupeQ(e.texte, 30)).join(' → ');
}
function ficheQ(s, X, AF){   // la fiche d'une énigme de la galerie : comment elle se joue, ce que voit le joueur (V64 : plus « À plusieurs »), la solution, ses images à faire
  const E = QE(), h = [];
  if(s.comment) h.push(`<p class="q-f"><b>Comment elle se joue.</b> ${esc(s.comment)}</p>`);
  if(s.enVrai) h.push(`<p class="q-f"><b>🏠 En vrai, au sol.</b> ${esc(s.enVrai)}</p>`);   // V48
  if(s.enigme || X.modele === 'plan'){
    h.push(`<div class="q-f"><b>Ce que voit le joueur</b><ol class="q-struct">${X.blocs.filter(b => !b.cache).map(b => { const d = detailBloc(X, b.id);
      return `<li><span>${esc(E.NOMS[b.id])}${d ? ` <i>${esc(d)}</i>` : ''}</span></li>`; }).join('')}</ol></div>`);
    const so = solutionQ(X); if(so) h.push(`<p class="q-f"><b>La solution :</b> ${esc(so)}</p>`);
  }
  if(AF.length) h.push(`<div class="q-f"><b>📷 Les images à faire (${AF.length})</b><p class="q-aide">Copie la demande, colle-la dans ChatGPT, puis mets l’image dans la galerie ; une fois la page faite, choisis-la dans son bloc.</p>`
    + (X.modele === 'ordre' && X.ordre.sorte === 'images' ? `<div class="rangee"><button type="button" class="petit" data-gs="1">Copier le storyboard (${X.ordre.liste.length} images)</button></div>` : '')
    + AF.map((it, i) => `<div class="g-af"><b>${esc(it.quoi)}</b><span>${esc(it.idee || 'Pas encore décrite.')}</span>${it.idee ? `<div class="rangee"><button type="button" class="petit" data-gi="${i}">Copier la demande d’image</button></div>` : ''}</div>`).join('') + '</div>');
  return h.length ? `<div class="q-fiche">${h.join('')}</div>` : '';
}
function demandeStoryboard(X){   // toutes les images d'une histoire, d'un coup, pour qu'elles se ressemblent
  const R = X.ordre, L = ['Crée ' + R.liste.length + ' images réalistes, l’une après l’autre, pour une histoire en images : c’est « ' + X.titre + ' », une énigme d’un jeu d’enquête (le joueur doit les remettre dans l’ordre).',
    'Toutes au format paysage 16:9, sans aucun texte écrit dans l’image, l’essentiel au milieu. Le même lieu, le même cadrage, la même lumière et les mêmes personnages d’une image à l’autre : seul ce qui se passe change.', ''];
  R.liste.forEach((e, i) => L.push('Image ' + (i + 1) + (e.texte ? ' (' + e.texte + ')' : '') + ' : ' + (e.photoIdee || e.texte || '')));
  return L.join('\n');
}
const panneauBlocs = p => p.type === 'parametrage' ? 'pgParam' : p.type === 'personnages' ? 'pgPersos' : 'pgEnigme';   // le panneau où sont les dossiers des blocs de la page
let qVar = {};   // V68 : la version ouverte de chaque bloc (photo, texte, son, video : 0 = la 1re)
let qOuvert = '', qSol = false, qPhoto = '', qPage = '';   // le bloc ouvert ; placer la solution sur le plan ; la galerie ouverte (photo, plan, perso:<id>) ; la page énigme montrée
function finSolution(){ if(!qSol) return; qSol = false; const m = M(); if(m && m.solution) m.solution(false); }
const qPagePlan = () => { const p = pageCourante(); return p && p.type === 'enigme' ? p : null; };
function qRefaire(p){ p.enigme = QE().normaliser(p.enigme); changer(); rendreQ(p); }

/* V44 (Luc, 06/12 : un thème, « une boulangerie » → la demande toute prête pour ChatGPT → je colle sa réponse → l'énigme se remplit ;
   à la fin, le récapitulatif des photos et figurines à faire) : en haut du dossier de l'énigme, « ✨ Avec ChatGPT » et « 📷 Les photos à faire » */
let qOutil = '';   // l'outil ouvert en haut du dossier de l'énigme : 'gpt' ou 'afaire'
const GPT = {};    // par page : {theme, pour, sorte, colle, fait} (le temps de la séance) ; fait : l'énigme juste après « Remplir »
const POUR_GPT = [['enfants', 'Enfants'], ['famille', 'Famille'], ['adultes', 'Adultes']];
const POUR_TXT = {enfants: 'des enfants de 7 à 12 ans (phrases simples, rien qui fasse peur)', famille: 'une famille : des enfants dès 8 ans, des adolescents et des adultes, qui jouent ensemble', adultes: 'des adultes'};
const AIDE_GPT = 'Écris le thème (et, si tu veux, l’énigme que tu imagines), copie la demande et colle-la dans ChatGPT (ou une autre IA). Colle sa réponse dans la dernière case : l’énigme dessous se remplit toute seule (son titre, son texte, la réponse, les indices, les messages, ce que doivent montrer ses photos). ↶ pour revenir.';
const MODELE_SIMPLE = {titre: 'le titre de l’énigme, court', texte: 'le texte qui pose l’énigme : 3 à 6 phrases, au présent',
  photoIdee: 'ce que la photo doit montrer', question: 'la question, juste au-dessus de la case de réponse', reponses: ['la bonne réponse', 'une autre façon de l’écrire'],
  gagneTitre: 'le titre quand c’est trouvé', gagneTexte: 'une ou deux phrases qui expliquent la solution', faux: 'le message d’une mauvaise réponse',
  fauxAutres: ['le message de la 2e erreur', 'celui de la 3e'], indices: ['un 1er indice, discret', 'un 2e, plus net', 'un 3e, presque la solution']};
const MODELE_PLAN = {titre: 'le titre de l’énigme, court', texte: 'ce qui s’est passé, où et quand : 3 à 5 phrases',
  photoIdee: 'ce que la photo doit montrer', regles: 'les règles de la maison, en 2 phrases', heures: ['20 h 00', '20 h 15', '20 h 30', '20 h 45', '21 h 00'],
  intactJusqua: 'la dernière heure où l’objet était intact (une des heures)',
  personnages: [{nom: 'son prénom (et son nom)', voix: 'femme', dit: 'son témoignage, à la première personne', trajet: ['sam', 'sam', 'cui', 'cou', 'sal'],
    photoIdee: 'son portrait : âge, allure, vêtements, expression', pionIdee: 'sa figurine'}],
  coupable: 'le nom du coupable (un des personnages)', heure: 'l’heure du méfait (une des heures)', question: 'ex. Qui a cassé le vase, et à quelle heure ?',
  aide: 'une phrase sous la question', gagneTitre: 'le titre quand c’est trouvé', gagneTexte: 'l’explication de la solution',
  fauxHeure: 'le message : le bon coupable, pas la bonne heure', fauxQui: 'le message : la bonne heure, pas le bon coupable', faux: 'le message : ni l’un ni l’autre',
  indices: ['un 1er indice, discret', 'un 2e, plus net', 'un 3e, presque la solution']};
function demandeGPT(p){
  const E = QE(), X = p.enigme, g = GPT[p.id] || {}, q = trouver(P.enigmes, X.source), plan = X.modele === 'plan';   // V57 : l'énigme choisie tout en haut du dossier
  const theme = (g.theme || '').trim() || 'à toi de le choisir (un lieu, une époque, une ambiance)';
  const L = ['Tu m’aides à écrire une énigme pour un jeu d’enquête interactif, joué sur un téléphone, une tablette ou un ordinateur.', '',
    'Le thème : ' + theme + '.', 'Pour qui : ' + POUR_TXT[g.pour || 'famille'] + '. L’énigme peut se faire seul ou à plusieurs.'];
  if(q) L.push('La sorte d’énigme : « ' + q.nom + ' »' + (q.principe ? '. ' + q.principe : '.'));
  const idee = (g.idee || '').trim(), rep = (g.colle || '').trim();   // V57 : ce que Luc imagine déjà
  if(idee) L.push('', 'L’énigme que je voudrais : ' + idee);
  if(rep && !lireGPT(rep)){ if(!idee) L.push(''); L.push('Mon idée pour la réponse : ' + rep); }
  L.push('', 'Ce que je veux :', '- une vraie énigme, qui se résout en réfléchissant avec ce qui est écrit (et ce que montre la photo) : rien au hasard, une seule bonne réponse ;',
    '- un texte vivant, en français, au présent ; des phrases courtes ;', '- trois indices, du plus discret au plus clair ;',
    '- pour chaque photo : ce qu’elle doit montrer, assez précis pour la fabriquer avec une IA : le lieu, le moment, la lumière, ce qui doit se voir au milieu de l’image (une photo couchée, 16:9) ; si l’énigme se lit sur la photo (un code, un objet, un détail), dis exactement ce qui doit s’y voir.');
  const M = X.modele;
  if(M === 'cartes') L.push('- de 5 à 8 cartes (des suspects, des objets, des témoignages…) ; ce qui est écrit permet d’écarter toutes les cartes sauf une, sans hasard ;',   // V47
    '- une mauvaise réponse : un message court, puis deux autres versions pour les erreurs suivantes.');
  else if(M === 'grille') L.push('- le plateau (ses cases, ' + (X.grille.sorte === 'dalles' ? 'ses dalles et ce qui est écrit dessus' : 'ses étagères, le chemin du gardien') + ') est déjà fait : écris seulement l’histoire, les noms, les messages et les indices ;',   // V48
    X.grille.sorte === 'dalles' ? '- la règle qui dit quelles dalles portent le joueur reste la même ; garde-la dans le texte (avec tes mots) : « ' + coupeQ(X.texte, 500) + ' » ;'
      : '- un gardien fait sa ronde ; le joueur doit atteindre l’étoile sans entrer dans son regard (il voit droit devant lui, jamais derrière ; les étagères lui cachent la vue) ;',
    '- quand le joueur est pris (ou que la dalle cède), il repart du départ : un message court, puis deux autres versions pour les fois suivantes.');
  else if(M === 'ordre' && X.ordre.sorte === 'puzzle') L.push('- un puzzle : le joueur reconstitue une photo découpée en morceaux ; décris précisément cette photo.');
  else if(M === 'ordre') L.push(X.ordre.sorte === 'textes' ? '- des témoignages enregistrés : le joueur les ÉCOUTE (une voix par témoin), il ne les lit pas ; chacun parle à la première personne, en une ou deux phrases faciles à dire à voix haute ;'   // V61
      : X.ordre.sorte === 'videos' ? '- des témoignages filmés : le joueur REGARDE chaque témoin parler (une courte vidéo) ; chacun parle à la première personne, en une ou deux phrases ; pour chacun, ce que montre sa vidéo (le témoin, le lieu, son geste) ;'
      : '- une histoire en images : le joueur remet les images dans l’ordre ;',
    '- de 4 à 6 cases, données DANS LE BON ORDRE (le jeu les mélange) ; l’ordre se trouve en réfléchissant (des heures, des détails, des causes et leurs conséquences), pas au hasard ;',
    '- pour des images : le même lieu et le même cadrage d’une image à l’autre ; pour des témoignages, les voix possibles : homme-age, homme, jeune-homme, femme-agee, femme, jeune-femme, enfant ;',
    '- une mauvaise réponse : un message court, puis deux autres versions pour les erreurs suivantes.');
  else if(!plan) L.push('- une réponse courte (un mot, un nombre ou un code), avec les autres façons de l’écrire qu’il faut accepter (avec ou sans accent, en chiffres ou en lettres…) ;'
      + (X.reponse.clavier === 'chiffres' ? ' le joueur la compose sur un pavé de chiffres : un code en chiffres seulement ;' : X.reponse.clavier === 'lettres' ? ' le joueur la devine lettre par lettre (le pendu) : un seul mot ;' : ''),
    '- une mauvaise réponse : un message court, puis deux autres versions pour les erreurs suivantes.');
  else {
    const C = Object.keys(E.PIECES), portes = [];
    const pn = c => E.pieceDe(X, c).nom;   // V59 : les noms choisis pour les pièces
    C.forEach((a, i) => C.slice(i + 1).forEach(b => { if(E.voisin(a, b)) portes.push(pn(a).toLowerCase() + ' – ' + pn(b).toLowerCase()); }));
    L.push('', 'Le lieu : un plan vu de dessus, toujours le même (on ne change ni les pièces ni les portes ; leurs noms sont déjà choisis). Ses pièces, avec leur code : ' + C.map(c => c + ' = ' + pn(c)).join(', ') + '.',
      'Ses portes : ' + portes.join(', ') + '.', 'L’objet' + (X.objet.nom ? ' (' + X.objet.nom + ')' : ' (cassé, volé ou abîmé)') + ' est ' + E.pieceDe(X, 'bib').dans + '.',
      'Les règles : d’une heure à la suivante (un quart d’heure), chacun franchit une porte au plus, ou reste sur place.',
      '- de 3 à 5 personnages, de 4 à 6 heures ; pour chacun, son trajet : une pièce par heure (seulement les codes ci-dessus) ;',
      '- chaque témoignage raconte ses heures à la première personne, assez pour retrouver tout son trajet ; le coupable cache le moment clé, mais ses propres mots ou ceux des autres doivent le trahir ;',
      '- le coupable est seul dans la bibliothèque à l’heure du méfait, après la dernière heure où l’objet était intact ;',
      '- les voix possibles : homme-age, homme, jeune-homme, femme-agee, femme, jeune-femme, enfant ;',
      '- pour chaque personnage, ce que doivent montrer sa photo (un portrait) et sa figurine (un pion du jeu).');
  }
  L.push('', 'Réponds seulement avec ce bloc, rempli (garde les noms entre guillemets avant les deux-points, remplace les textes après) :', '', JSON.stringify(plan ? MODELE_PLAN : M === 'cartes' ? MODELE_CARTES : M === 'grille' ? MODELE_GRILLE : M === 'ordre' ? (X.ordre.sorte === 'puzzle' ? MODELE_PUZZLE : MODELE_ORDRE) : MODELE_SIMPLE, null, 2));
  return L.join('\n');
}
function lireGPT(t){   // la réponse de ChatGPT : le bloc { … }, même entouré de texte ou de ```json
  t = String(t || ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if(a < 0 || b <= a) return null;
  let s = t.slice(a, b + 1);
  try{ const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; }catch(e){}
  s = s.replace(/,\s*([}\]])/g, '$1');   // une virgule de trop
  try{ const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; }catch(e){ return null; }
}
const minutesDe = v => { const m = String(v || '').match(/(\d{1,2})\s*[h:]\s*(\d{0,2})/i); return m ? +m[1]*60 + (+m[2] || 0) : -1; };
function codePiece(v){ const E = QE(), t = String(v || '').trim(); if(E.PIECES[t]) return t; const n = normNom(t); return Object.keys(E.PIECES).find(c => normNom(E.PIECES[c].nom) === n || normNom(E.PIECES[c].court) === n) || ''; }
const normNom = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
function problemesQ(X){ const pb = problemesQ0(X), w = pieDanger(X); return w ? pb.concat([w]) : pb; }   // V73 : un piège qui ne peut pas marcher
/* V73 (Luc : « Cela ne marche pas s'il y a un S dans le mot. Et donc, il faudra alerter, attention, le piège numéro 2 ne marche pas s'il y a un S ») */
function pieDanger(X){ const P = X.pieges, b = X.blocs.find(z => z.id === 'pieges'); if(!P || !b || b.cache || !P.pluriel.on || QE().sorteP(X) !== 'lettres') return '';
  const a = (X.reponse.acceptes.find(z => z.trim()) || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  return a.includes('S') ? 'Attention : le piège « ' + QE().PIEGES.pluriel.nom + ' » ne marche pas : le mot a déjà un S.' : ''; }
function problemesQ0(X){
  if(X.modele === 'plan') return verifierPlan(X);
  if(X.modele === 'cartes'){ const VV = QE().versions(X, 'cartes');   // V47 ; V70 : chaque série
    return VV.length < 2 ? (X.reponse.bonne ? [] : ['La bonne carte n’est pas choisie.']) : VV.map((V, i) => (i ? V.v.bonne : X.reponse.bonne) ? '' : 'Série ' + (i + 1) + ' : la bonne carte n’est pas choisie.').filter(Boolean); }
  if(X.modele === 'grille'){ const r = QE().resoudreGrille(X.grille); return r.ok ? [] : [r.pb]; }   // V48 : on doit pouvoir gagner
  if(X.modele === 'ordre'){ const pb = X.ordre.sorte === 'puzzle' || X.ordre.liste.filter(e => e.texte.trim() || e.photo || e.photoIdee.trim()).length >= 2 ? [] : ['Il faut au moins deux cases à remettre dans l’ordre.'];
    if(X.ordre.sorte !== 'puzzle' && !X.ordre.numeros && X.reponse.mode === 'numeros' && X.blocs.some(b => b.id === 'reponse' && !b.cache)) pb.push('Les numéros sont cachés sur les cases : le joueur ne peut pas répondre par les numéros.');   // V69
    return pb; }
  const a = X.reponse.acceptes.find(s => s.trim()); if(!a) return ['Il manque la bonne réponse.'];
  if(X.reponse.clavier === 'chiffres' && !/^\d+$/.test(a.replace(/\s/g, ''))) return ['Sur le pavé de chiffres, la bonne réponse doit être un nombre.'];
  return [];
}
const MODELE_CARTES = {titre: 'le titre de l’énigme, court', texte: 'ce que sait le joueur : les indices qui permettent d’écarter les cartes, une à une (3 à 6 phrases)',
  photoIdee: 'ce que la photo doit montrer', titreCartes: 'le titre au-dessus des cartes (ex. Les suspects)',
  cartes: [{nom: 'son nom', texte: 'une petite phrase sous la carte (ce qui sert à l’écarter, ou non)', photoIdee: 'ce que doit montrer sa photo'}],
  bonne: 'le nom de la bonne carte (une des cartes)', question: 'ex. Qui est-ce ?', gagneTitre: 'le titre quand c’est trouvé', gagneTexte: 'une ou deux phrases qui expliquent la solution',
  faux: 'le message d’une mauvaise réponse', fauxAutres: ['le message de la 2e erreur', 'celui de la 3e'], indices: ['un 1er indice, discret', 'un 2e, plus net', 'un 3e, presque la solution']};   // V47
const MODELE_ORDRE = {titre: 'le titre de l’énigme, court', texte: 'ce qui s’est passé, et ce que le joueur doit remettre dans l’ordre (3 à 5 phrases)',
  photoIdee: 'ce que la photo doit montrer',
  cases: [{texte: 'la légende de l’image, ou le témoignage (à la première personne)', qui: 'qui parle (pour des témoignages)', voix: 'femme', photoIdee: 'ce que doit montrer l’image (pour des images), ou sa vidéo (pour des témoignages filmés)'}],
  gagneTitre: 'le titre quand c’est trouvé', gagneTexte: 'ce que l’ordre retrouvé fait comprendre', faux: 'le message quand l’ordre n’est pas encore le bon',
  fauxAutres: ['le message de la 2e erreur', 'celui de la 3e'], indices: ['un 1er indice, discret', 'un 2e, plus net', 'un 3e, presque la solution']};
const MODELE_GRILLE = {titre: 'le titre de l’énigme, court', texte: 'l’histoire, et ce que le joueur doit faire (3 à 5 phrases, au présent)',
  photoIdee: 'ce que la photo doit montrer', gardien: 'le nom du gardien (pour une ronde)', joueur: 'le nom du personnage que le joueur avance', aide: 'une phrase sous le plateau, pour dire comment on avance',
  gagneTitre: 'le titre quand c’est gagné', gagneTexte: 'une ou deux phrases', faux: 'le message quand il est pris (ou que la dalle cède)', fauxAutres: ['le message de la 2e fois', 'celui de la 3e'],
  indices: ['un 1er indice, discret', 'un 2e, plus net', 'un 3e, presque la solution']};   // V48
const MODELE_PUZZLE = {titre: 'le titre de l’énigme, court', texte: 'l’histoire : pourquoi la photo est en morceaux, et ce qu’on découvre quand elle est entière (2 à 4 phrases)',
  photoIdee: 'ce que doit montrer la photo du puzzle : très détaillée, des couleurs variées partout', gagneTitre: 'le titre quand c’est trouvé', gagneTexte: 'ce qu’on découvre',
  indices: ['un 1er indice, discret', 'un 2e, plus net', 'un 3e, presque la solution']};
const sansFenP = X => JSON.stringify(Object.assign({}, X, {fenP: undefined}));   // V97 : ses fenêtres (faites ensuite) ne comptent pas pour « remplie »
function remplirGPT(p, o){
  if(p.enigme && p.enigme.fenP) delete p.enigme.fenP;   // V97 : ses fenêtres se refont d'après ce que l'IA a écrit (les indices, les messages)
  const E = QE(), X = E.normaliser(p.enigme), S = v => typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v) : '');
  const L = v => (Array.isArray(v) ? v : (S(v) ? [v] : [])).map(S).filter(Boolean);
  const r = o.reponse && typeof o.reponse === 'object' && !Array.isArray(o.reponse) ? Object.assign({}, o, o.reponse) : o, avant = X.titre;
  if(S(o.titre)) X.titre = S(o.titre);
  if(S(o.texte)) X.texte = S(o.texte);
  if(S(o.photoIdee)) X.photoIdee = S(o.photoIdee);
  if(L(o.indices).length){ X.indices = L(o.indices).slice(0, 6); X.indicesF = []; }   // V95 : de nouveaux indices (leurs fenêtres repartent de zéro)
  ['question', 'gagneTitre', 'gagneTexte', 'faux'].forEach(k => { if(S(r[k])) X.reponse[k] = S(r[k]); });
  const fa = L(r.fauxAutres); if(fa.length) X.reponse.fauxAutres = fa.slice(0, 4).map(t => ({texte: t, fond: ''}));
  if(X.modele === 'simple'){
    const ac = L(r.reponses || r.acceptes || (typeof o.reponse === 'string' ? o.reponse : r.reponse)); if(ac.length) X.reponse.acceptes = ac;
  } else if(X.modele === 'cartes'){   // V47
    if(S(o.titreCartes)) X.cartes.titre = S(o.titreCartes);
    const CA = (Array.isArray(o.cartes) ? o.cartes : []).filter(z => z && typeof z === 'object' && S(z.nom)).slice(0, E.MAXI_C);
    if(CA.length >= 2){ const vieux = X.cartes.liste;   // une carte qui garde son nom garde sa photo
      const pris = new Set(CA.map(z => (vieux.find(w => normNom(w.nom) === normNom(z.nom)) || {}).id).filter(Boolean)), neuf = () => { let id; do id = nouvelId('c'); while(pris.has(id)); pris.add(id); return id; };
      X.cartes.liste = CA.map((z, i) => { const v = vieux.find(w => normNom(w.nom) === normNom(z.nom)) || {}; return {id: v.id || neuf(), nom: S(z.nom), texte: S(z.texte), photo: v.photo || '', photoIdee: S(z.photoIdee) || v.photoIdee || ''}; }); }
    const bo = X.cartes.liste.find(z => normNom(z.nom) === normNom(r.bonne || o.bonne || o.coupable)); if(bo) X.reponse.bonne = bo.id;
  } else if(X.modele === 'ordre'){
    if(X.ordre.sorte === 'puzzle'){ if(S(o.photoIdee)) X.ordre.photoIdee = S(o.photoIdee); }
    else {   // V61 : la sorte reste celle de l'énigme choisie (images, témoignages audio, témoignages vidéo : des énigmes à part)
      const CS = (Array.isArray(o.cases) ? o.cases : []).filter(z => z && typeof z === 'object' && (S(z.texte) || S(z.photoIdee))).slice(0, E.MAXI_O);
      if(CS.length >= 2) X.ordre.liste = CS.map((z, i) => ({id: 'o' + (i + 1), texte: S(z.texte), qui: S(z.qui), voix: E.VOIX.some(v => v.id === S(z.voix)) ? S(z.voix) : '', photo: '', photoIdee: X.ordre.sorte === 'images' ? S(z.photoIdee) : '',
        enreg: '', enregIdee: X.ordre.sorte === 'videos' ? S(z.photoIdee) : '', sansTexte: false})); }
  } else if(X.modele === 'grille'){   // V48 : les noms et la phrase d'aide ; le plateau reste celui de l'atelier
    const g = X.grille, nom = v => S(v && typeof v === 'object' ? v.nom : v);
    if(nom(o.gardien)) g.gardien.nom = nom(o.gardien); if(nom(o.joueur)) g.joueur.nom = nom(o.joueur); if(S(o.aide)) g.aide = S(o.aide);
  } else {
    if(S(o.regles)) X.regles.texte = S(o.regles); else if(o.regles && typeof o.regles === 'object'){ if(S(o.regles.titre)) X.regles.titre = S(o.regles.titre); if(S(o.regles.texte)) X.regles.texte = S(o.regles.texte); }
    const hs = L(o.heures).slice(0, E.MAXI_H); if(hs.length >= 2) X.heures = hs;
    const iH = v => { const m = minutesDe(v); return m < 0 ? -1 : X.heures.findIndex(h => minutesDe(h) === m); };
    const PE = (Array.isArray(o.personnages) ? o.personnages : []).filter(x => x && typeof x === 'object' && S(x.nom)).slice(0, E.MAXI_P);
    if(PE.length >= 2){
      const vieux = X.personnages;   // un personnage qui garde son nom garde sa photo, sa figurine et sa voix
      X.personnages = PE.map((x, i) => { const v = vieux.find(z => normNom(z.nom) === normNom(x.nom)) || {};
        return {id: 'p' + (i + 1), nom: S(x.nom), couleur: v.couleur || E.COULEURS[i % E.COULEURS.length], photo: v.photo || '', pion: v.pion || '', dit: S(x.dit), voix: S(x.voix) || v.voix || '',
                photoIdee: S(x.photoIdee) || v.photoIdee || '', pionIdee: S(x.pionIdee) || v.pionIdee || ''}; });
      X.solution = X.heures.map((h, k) => { const z = {}; PE.forEach((x, i) => { const c = codePiece((Array.isArray(x.trajet) ? x.trajet : [])[k]); if(c) z['p' + (i + 1)] = c; }); return z; });
      const qui = PE.findIndex(x => normNom(x.nom) === normNom(o.coupable)); X.reponse.qui = qui >= 0 ? 'p' + (qui + 1) : '';
    }
    const quand = iH(o.heure || o.quand); if(quand >= 0) X.reponse.quand = quand;
    const ij = iH(o.intactJusqua); if(ij >= 0) X.objet.intact = ij;
    ['aide', 'fauxHeure', 'fauxQui'].forEach(k => { if(S(r[k])) X.reponse[k] = S(r[k]); });
  }
  p.enigme = E.normaliser(X);
  if(p.nom === 'Énigme' || p.nom === avant) p.nom = p.enigme.titre;   // la page prend le titre de l'énigme
}
function verifierPlan(X){   // les trajets et la solution tiennent-ils debout ?
  const E = QE(), pb = [], nom = id => (X.personnages.find(z => z.id === id) || {}).nom || '?', pc = c => E.pieceDe(X, c).nom.toLowerCase();   // V59 : le nom choisi
  X.personnages.forEach(pe => X.heures.forEach((h, k) => {
    const a = (X.solution[k] || {})[pe.id]; if(!a){ pb.push(pe.nom + ' : où est-il à ' + h + ' ?'); return; }
    const b = k ? (X.solution[k - 1] || {})[pe.id] : ''; if(b && !E.voisin(b, a)) pb.push(pe.nom + ' : de la pièce « ' + pc(b) + ' » à « ' + pc(a) + ' » entre ' + X.heures[k - 1] + ' et ' + h + ', il faut passer plus d’une porte.'); }));
  const qui = X.reponse.qui, k = X.reponse.quand;
  if(!qui) pb.push('Le coupable n’est pas un des personnages.');
  if(k < 0) pb.push('L’heure du méfait n’est pas une des heures.');
  if(qui && k >= 0){ const s = X.solution[k] || {};
    if(s[qui] !== 'bib') pb.push(nom(qui) + ' n’est pas ' + E.pieceDe(X, 'bib').dans + ' à ' + X.heures[k] + '.');
    const aussi = X.personnages.filter(z => z.id !== qui && s[z.id] === 'bib'); if(aussi.length) pb.push('À ' + X.heures[k] + ', ' + aussi.map(z => z.nom).join(', ') + ' aussi ' + E.pieceDe(X, 'bib').dans + ' : le coupable doit y être seul.');
    if(k <= X.objet.intact) pb.push('L’objet est encore intact à ' + X.heures[X.objet.intact] + ' : le méfait doit venir après.'); }
  return pb;
}
function aFaireQ(X){   // les photos et figurines qui manquent à l'énigme, avec ce qu'elles doivent montrer
  const L = [];
  const PP = (X.plus && X.plus.photo) || [];   // V68 : les autres photos de l'énigme
  if(!X.photo) L.push({quoi: PP.length ? 'La photo 1 de l’énigme' : 'La photo de l’énigme', idee: X.photoIdee || '', bloc: 'photo', k: 'photo'});
  PP.forEach((z, i) => { if(!z.photo) L.push({quoi: 'La photo ' + (i + 2) + ' de l’énigme', idee: z.idee || '', bloc: 'photo', k: 'photo'}); });
  if(X.modele === 'plan'){
    if(X.plan.fond === 'dessin' && X.plan.idee) L.push({quoi: 'La photo du plan', idee: X.plan.idee, bloc: 'plan', k: 'plan'});
    X.personnages.forEach(pe => { if(!pe.photo) L.push({quoi: 'La photo de ' + pe.nom, idee: pe.photoIdee || '', bloc: 'temoignages', k: 'portrait'});
      if(!pe.pion) L.push({quoi: 'La figurine de ' + pe.nom, idee: pe.pionIdee || '', bloc: 'temoignages', k: 'pion'}); });
  }
  if(X.modele === 'cartes') QE().versions(X, 'cartes').forEach(V => V.v.liste.forEach(c => { if(!c.photo) L.push({quoi: 'La carte « ' + c.nom + ' »', idee: c.photoIdee || '', bloc: 'cartes', k: 'carte'}); }));   // V47 ; V70
  if(X.modele === 'grille'){ const g = X.grille;   // V48 : une figurine décrite mais pas encore faite (sans elle : un rond avec l'initiale)
    if(g.sorte === 'ronde' && !g.gardien.photo && g.gardien.photoIdee.trim()) L.push({quoi: 'La figurine de ' + g.gardien.nom, idee: g.gardien.photoIdee, bloc: 'grille', k: 'pion'});
    if(!g.joueur.photo && g.joueur.photoIdee.trim()) L.push({quoi: 'La figurine de ' + g.joueur.nom, idee: g.joueur.photoIdee, bloc: 'grille', k: 'pion'}); }
  if(X.modele === 'ordre'){ const R = X.ordre;
    if(R.sorte === 'puzzle'){ if(!R.photo) L.push({quoi: 'La photo du puzzle', idee: R.photoIdee || '', bloc: 'ordre', k: 'puzzle'}); }
    else if(R.sorte === 'images') R.liste.forEach((e, i) => { if(!e.photo) L.push({quoi: 'L’image ' + (i + 1) + (e.texte ? ' : ' + e.texte : ''), idee: e.photoIdee || '', bloc: 'ordre', k: 'case', i}); }); }
  return L;
}
function demandeImage(X, it){
  const ctx = 'C’est pour « ' + X.titre + ' », une énigme d’un jeu d’enquête. ';
  if(it.k === 'pion') return 'Crée l’image d’une figurine de jeu de société (un pion), en pied, vue un peu de dessus, posée sur un socle rond, sur un fond uni et clair, sans aucun texte. Format paysage 16:9, la figurine bien au milieu, avec de l’espace autour. ' + ctx + 'La figurine : ' + it.idee;
  if(it.k === 'carte') return 'Crée une photo réaliste pour une carte de jeu (comme au « Qui est-ce ? »), au format paysage 16:9, sans aucun texte écrit dans l’image, le sujet bien au milieu (l’image sera recadrée en carré). ' + ctx + 'La carte : ' + it.idee;   // V47
  if(it.k === 'puzzle') return 'Crée une photo réaliste pour un puzzle, au format paysage 16:9, sans aucun texte écrit dans l’image : très détaillée, avec des couleurs et des formes variées dans toute l’image (pour qu’on reconnaisse chaque morceau). ' + ctx + 'Ce qu’elle doit montrer : ' + it.idee;
  if(it.k === 'case') return 'Crée une image réaliste, au format paysage 16:9, sans aucun texte écrit dans l’image : c’est l’image n° ' + (it.i + 1) + ' d’une histoire en ' + X.ordre.liste.length + ' images (le même lieu, le même cadrage, la même lumière, les mêmes personnages d’une image à l’autre). ' + ctx + 'Ce qu’elle doit montrer : ' + it.idee;
  if(it.k === 'portrait') return 'Crée une photo réaliste : un portrait en buste, de face, regard vers l’objectif, sans aucun texte. Format paysage 16:9, le visage bien au milieu (l’image sera recadrée). ' + ctx + 'La personne : ' + it.idee;
  return 'Crée une photo réaliste, au format paysage 16:9, sans aucun texte écrit dans l’image. L’essentiel doit être au milieu (l’image sera recadrée sur un téléphone). ' + ctx + 'Ce qu’elle doit montrer : ' + it.idee;
}
function copier(t, msg){
  const vieux = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try{ ok = document.execCommand('copy'); }catch(e){} a.remove(); return ok; };
  const fin = ok => etat(ok ? msg : 'La copie n’a pas marché : sélectionne le texte et copie-le', ok ? 'ok' : 'err');
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => fin(true), () => fin(vieux())); else fin(vieux());
}
function outilsQ(p, X){
  const g = GPT[p.id] || (GPT[p.id] = {theme: '', pour: 'famille', idee: '', colle: '', fait: ''}), AF = aFaireQ(X);
  const pb = g.fait ? problemesQ(X) : [], fait = !!g.fait && g.fait === sansFenP(X);   // ce qui ne tient pas debout se relit à chaque fois (corrigé dans les blocs, il s'en va)
  const ligne = (id, ic, nom, n, dos) => `<div class="q-ligne q-outil${qOutil === id ? ' ouvert' : ''}" data-o="${id}"><button type="button" class="q-btn q-obtn" aria-expanded="${qOutil === id}"><span class="q-num">${ic}</span><span class="q-nom">${nom}</span>${n ? `<small>${n}</small>` : ''}</button>`
    + (qOutil === id ? `<div class="dossier q-dos">${dos()}</div>` : '') + '</div>';
  /* V57 (Luc, 08/12 : « au lieu que ça soit le titre « La demande pour ChatGPT », on peut marquer l'énigme que l'on voudrait rédiger […] quand il n'y a rien d'écrit […] en écriture grise […]
     rédiger l'énigme […] un petit exemple […] la question est juste au-dessus, la réponse se met en dessous […] l'idée pour répondre à l'énigme, entre parenthèses, pouvant être vue avec l'IA […]
     « Colle ici une réponse, une idée d'énigme » […] À quoi sert la case à remplir l'énigme? Il faudrait que tu fasses quelque chose de logique ») : sans traits entre les cases qui vont ensemble ;
     la réponse de l'IA collée remplit l'énigme toute seule (plus de touche « Remplir l'énigme ») ; une idée à soi y reste et part avec la demande */
  return '<div class="q-outils">' + ligne('gpt', '✨', 'Construire avec une IA', '', () => `<p class="q-aide">${esc(AIDE_GPT)}</p>`
      + `<label class="champ"><span class="lib">Le thème</span><textarea rows="1" id="gTheme" class="t1 g-theme" autocomplete="off" placeholder="Ex. : une boulangerie, au petit matin">${esc(g.theme)}</textarea></label>`
      + `<div class="oui-non"><span id="lgPour">Pour qui</span><div class="seg" id="gPour" role="group" aria-labelledby="lgPour"></div></div>`
      + `<label class="champ"><span class="lib">L’énigme que tu voudrais rédiger</span><textarea id="gIdee" rows="2" placeholder="Rédiger l’énigme… Ex. : pendant la coupure de courant, la montre de Victor disparaît ; chacun raconte ce qu’il a vu, et un détail trahit le voleur.">${esc(g.idee || '')}</textarea></label>`
      + `<div class="rangee"><button type="button" class="petit" data-a="gcopier">Copier la demande pour l’IA</button><a class="petit g-lien" href="https://chatgpt.com/" target="_blank" rel="noopener">Ouvrir ChatGPT ↗</a></div>`
      + `<label class="champ g-rep"><span class="lib">L’idée pour répondre à l’énigme <small>(pouvant être vue avec l’IA)</small></span><textarea id="gColle" rows="2" placeholder="Colle ici une réponse, une idée d’énigme"></textarea></label>`
      + `<p class="g-etat" id="gEtat" hidden></p>`
      + (pb.length ? `<div class="g-pb"><b>À revoir</b><ul>${pb.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="q-aide">Demande à ChatGPT de corriger (« Corrige : … »), puis colle sa nouvelle réponse ; ou corrige dans les blocs.</p></div>`
         : fait ? `<p class="g-ok">✓ L’énigme est remplie.${AF.length ? ' Ses photos à faire sont juste dessous.' : ''}</p>` : ''))
    + (AF.length ? ligne('afaire', '📷', 'Les photos à faire', AF.length, () => `<p class="q-aide">Ce qui manque encore à cette énigme. « Copier la demande d’image » : colle-la dans ChatGPT (ou Google Flow), mets l’image dans la galerie, puis choisis-la dans son bloc.</p><div class="rangee"><button type="button" class="petit" data-a="afjeu">📋 Toutes celles du jeu, sur une page ›</button></div>`
      + AF.map((it, i) => `<div class="g-af"><b>${esc(it.quoi)}</b><span>${it.idee ? esc(it.idee) : 'Pas encore décrite.'}</span><div class="rangee">${it.idee ? `<button type="button" class="petit" data-a="gimg:${i}">Copier la demande d’image</button>` : ''}<button type="button" class="petit" data-a="gbloc:${it.bloc}">${it.idee ? 'Son bloc' : 'L’écrire dans son bloc'}</button></div></div>`).join('')) : '')
    + '</div>';
}
function brancherGPT(p){
  const g = GPT[p.id]; if(!g || !$('gTheme')) return;
  const maj = () => {};   // V57 : la demande se fait au moment de la copier (elle ne se montre plus)
  $('gTheme').oninput = e => { g.theme = e.target.value; maj(); };
  seg($('gPour'), POUR_GPT, () => g.pour, v => { g.pour = v; maj(); });
  const gi = $('gIdee'); gi.oninput = () => { g.idee = gi.value; maj(); };
  const E = QE(), c = $('gColle'), ge = $('gEtat'); c.value = g.colle || '';
  const dire = (t, k) => { ge.textContent = t; ge.className = 'g-etat' + (k ? ' ' + k : ''); ge.hidden = !t; };
  let tc = 0;
  c.oninput = () => { g.colle = c.value; maj(); clearTimeout(tc); tc = setTimeout(() => {   // V57 : la réponse de l'IA collée : l'énigme se remplit toute seule ; une idée à soi reste là (elle part avec la demande)
    const t = c.value.trim(), o = t ? lireGPT(t) : null;
    if(!o){ dire(/[{}]/.test(t) ? 'Je ne trouve pas l’énigme dans ce texte : colle toute la réponse de l’IA, avec ses accolades { }' : '', 'err'); return; }
    if(g.rempli === t) return;
    g.rempli = t; finSolution(); remplirGPT(p, o); assurerBlocs(p); g.fait = sansFenP(E.normaliser(p.enigme)); changer(true); rendreCote(); rendreQ(p);
    const n = problemesQ(p.enigme).length; etat(n ? 'L’énigme est remplie : ' + (n > 1 ? n + ' points' : 'un point') + ' à revoir' : 'L’énigme est remplie ✓ (↶ pour revenir)', n ? '' : 'ok');
  }, 350); };
}
function qPoser(X, k, v){ const ch = k.split('.'); let o = X; for(let i = 0; i < ch.length - 1; i++){ o = o[/^\d+$/.test(ch[i]) ? +ch[i] : ch[i]]; if(!o) return; } o[/^\d+$/.test(ch[ch.length - 1]) ? +ch[ch.length - 1] : ch[ch.length - 1]] = v; }
const qChamp = (lib, k, v, long) => { if(lib === 'Son texte') return qSeul(`data-k="${k}"`, v, 'Son texte');   // V57 : sous son titre, sans « Son texte »
  const z = ztCase(k, long ? `<textarea data-k="${k}">${esc(v)}</textarea>` : `<textarea rows="1" class="t1" data-k="${k}" autocomplete="off">${esc(v)}</textarea>`, lib);   // V62 : son stylo
  return `<label class="champ"><span class="lib">${esc(lib)}</span>${z.l}</label>` + z.o; };
/* V57 (Luc, 08/12 : « juste en dessous de mettre les mots « son texte » ne sert à rien aussi. Nativement, il faut mettre "combien de joueurs ?" ») :
   sous un titre (« La question », « La touche »), sa case vient seule ; vide, elle montre en gris ce qu'on y met d'habitude */
const qSeul = (attr, v, aria, ph) => { const mk = /data-[a-z]*k="([^"]+)"/.exec(attr),   // V62 : son stylo (la clé : data-k, data-pk, data-xk)
    z = ztCase(mk ? mk[1] : '', `<textarea rows="1" class="t1" ${attr} autocomplete="off" aria-label="${esc(aria)}"${ph ? ` placeholder="${esc(ph)}"` : ''}>${esc(v)}</textarea>`, aria);
  return `<div class="champ champ-seul">${z.l}</div>` + z.o; };
const qListe = (L, k, a, long, mini) => L.map((v, i) => { const z = ztCase(k + '.' + i, long ? `<textarea data-k="${k}.${i}" aria-label="${i + 1}">${esc(v)}</textarea>` : `<textarea rows="1" class="t1" data-k="${k}.${i}" autocomplete="off" aria-label="${i + 1}">${esc(v)}</textarea>`, String(i + 1));
  return `<div class="q-item">${z.l}${L.length > (mini || 0) ? `<button type="button" data-a="${a}-:${i}" aria-label="Retirer">×</button>` : ''}</div>` + z.o; }).join('');
// V61 : ce qu'il dit, écrit ; l'œil juste après le titre : montré au joueur, ou caché (il l'écoute, il le regarde)
const qDit = (lib, k, v, vu, a) => { const z = ztCase(k, `<textarea data-k="${k}" aria-label="${esc(lib)}">${esc(v)}</textarea>`, lib);
  return `<div class="champ"><span class="lib lib-oeil">${esc(lib)}${oeilB(vu, a, 'au joueur')}</span>${z.l}</div>` + z.o; };   // pas un label : toucher le titre ne bascule pas l'œil
const qPuce = (a, oui, t, style) => `<button type="button" data-a="${a}" aria-pressed="${!!oui}"${style ? ` style="${style}"` : ''}>${t}</button>`;
const qNomImage = id => { const im = trouver(P.images, id); return im ? im.nom : ''; };
function qGalerie(pour, choisi, chap, sorte){ return qPhoto === pour ? `<div class="fonds-galerie q-galerie" data-pour="${esc(pour)}">${grilleImages(sorte || 'tous', choisi, false, jeuCourant(), chap)}</div>` : ''; }   // V61 : sorte : son, video, enreg
// V61 : le carré d'un enregistrement (un son, une vidéo, ou l'un des deux) ; un son choisi : « ▶ Écouter » à côté
/* V63 (Luc, 08/12 : « je ne sais pas à qui est la voix, puisque tu dis sa voix enregistrée, c'est qui "sa". Et quand j'appuie sur écouter, j'entends pas le texte qui est
   juste au-dessus, j'entends un autre texte ») : à côté d'un enregistrement choisi : son nom en entier (à qui est la voix), « ▶ Écouter l'enregistrement » ; et s'il sert
   ailleurs avec un autre texte (ditSon), ce qu'il dit vraiment */
const normT = t => String(t || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const memeTexte = (a, b) => { const x = normT(a), y = normT(b); return !!x && !!y && (x === y || x.includes(y) || y.includes(x)); };
function ditSon(id, sauf){   // ce que dit un enregistrement, d'après là où il sert : les énigmes du stock, les pages des jeux, les fiches des personnages (sauf : celui qu'on regarde)
  const T = [], voir = (o, x, t) => { if(o !== sauf && x === id && t && String(t).trim() && !T.some(u => memeTexte(u, t))) T.push(String(t).trim()); };
  const dansQ = X => { if(!X || typeof X !== 'object') return; if(X.son) voir(X.son, X.son.enreg, X.son.texte); ((X.ordre || {}).liste || []).forEach(c => voir(c, c.enreg, c.texte)); (X.personnages || []).forEach(q => voir(q, q.enreg, q.dit)); };
  (P.jeux || []).forEach(j => toutes(j).forEach(p => { dansQ(p.enigme); (p.elements || []).forEach(e => voir(e, e.enreg, e.texte)); }));
  (P.personnages || []).forEach(f => voir(f, f.enreg, f.histoire));
  Object.values(window.STOCK_ENIGMES || {}).forEach(z => dansQ(z && z.enigme));
  return T;
}
const coteEnreg = (id, attendu, sauf) => { const x = id && trouver(P.images, id); if(!x) return '';
  const D = attendu !== undefined && x.type === 'son' ? ditSon(id, sauf) : [], autre = D.length && !D.some(t => memeTexte(t, attendu)) ? D[0] : '';
  return `<div class="cph-enreg"><span class="cph-qui">${esc(x.nom || 'Sans nom')}</span>${srcSon(id) ? `<button type="button" class="petit" data-ecson="${esc(id)}">▶ Écouter l’enregistrement</button>` : ''}`
    + (autre ? `<p class="cph-dit">Il ne lit pas ${attendu && String(attendu).trim() ? 'ce texte' : 'ce qui est écrit'}. Il dit : « ${esc(autre.length > 110 ? autre.slice(0, 108) + '…' : autre)} »</p>` : '') + '</div>'; };
const caseEnreg = (o, id, attendu, sauf) => casePh(Object.assign({cote: coteEnreg(id, attendu, sauf)}, o));
// V36 (Luc : « sur le bandeau droit, il n'y a pas la photo choisie […] au moins que ça me donne suffisamment de détails pour comprendre quelle est la photo ») :
// la photo choisie, en petit, avec son nom ; la toucher ouvre la galerie
const qApercu = (id, act, vide, fig) => { const im = id && trouver(P.images, id);
  return im ? `<button type="button" class="q-apercu${fig ? ' fig' : ''}" data-a="${esc(act)}" title="Changer"><img src="${esc(vign(im))}" alt=""><span>${esc(im.nom || 'Sans nom')}</span></button>` : `<p class="q-etat">${esc(vide)}</p>`; };
// V36 (Luc, 06/12/2026 : « les énigmes sont des éléments en tiroir […] on pourrait penser plus tard à une boulangerie […] il faut qu'il y ait une petite
// zone d'aide pour dire ce qu'on doit rédiger dans chacun des endroits ») : ce qu'on écrit dans chaque bloc, quel que soit le lieu de l'histoire
const AIDE_BLOC = {
  titre: 'Le nom de l’énigme, en haut de la page : court, et qui donne envie (par exemple « Qui a mangé la galette ? »).',
  photo: 'Une image qui pose le décor : le lieu, ou l’objet de l’énigme. Facultative.',
  texte: 'L’histoire en deux ou trois phrases : ce qui s’est passé, puis ce que le joueur doit trouver.',
  son: 'Le texte, lu par une voix, ou un enregistrement : le joueur l’écoute avec sa touche. Elle peut remplacer le texte (cache-le alors : l’œil de « Le bloc »).',
  video: 'Une vidéo que le joueur regarde en grand, avec le son. Elle peut remplacer le texte (cache-le alors : l’œil de « Le bloc »).',
  regles: 'Ce qu’il faut savoir pour jouer : comment on se déplace d’une pièce à l’autre, et ce qui compte pour trouver.',
  heures: 'Les moments de l’histoire, dans l’ordre. Des heures (« 20 h 15 ») ou des moments qui vont avec le lieu (« À l’ouverture », « La fournée de midi »). Le joueur place chacun à chaque moment.',
  plan: 'Le lieu vu de dessus, et la solution : où était vraiment chacun, à chaque moment. Les témoignages doivent permettre de la retrouver.',
  pions: 'Le bac des pions que le joueur n’a pas encore posés sur le plan. Mets-le où tu veux : sous le plan, en ligne, ou sur le côté, en colonne.',
  etat: 'Les petites phrases qui guident le joueur sous le plan : qui reste à placer, un trajet impossible, deux personnes qui se croisent. Elles changent toutes seules pendant le jeu.',
  temoignages: 'Ce que dit chaque personnage, à la première personne : où il était, à quel moment, qui il a croisé. Ils disent vrai… mais pas toujours tout.',
  carnet: 'Le tableau où le joueur voit ses placements, moment par moment. Seul son titre se change.',
  reponse: 'La question finale, la bonne réponse, et les phrases qui s’affichent quand le joueur gagne ou se trompe.',
  indices: 'Des coups de pouce, du plus léger au plus fort : le joueur les demande un par un s’il est bloqué, avec la touche (« Un indice ? », ou ce que tu veux : « Un petit coup de pouce ? »).'
};
const AIDE_BS = 'Une voix enregistrée (un son de la galerie) : le joueur l’entend à la place de la voix qui lit le texte.';   // V67
/* V69 (Luc, 09/12 : « je veux aussi une case la réponse pour remettre les images dans l'ordre […] ça ressemble un peu au code de l'alarme […] merci d'indiquer l'ordre à mettre […]
   des petits dessins qui reprennent la photo visuelle de la vidéo et on n'a plus qu'à les glisser dans l'ordre ») : « La réponse » d'un ordre */
const AIDE_REPONSE_ORDRE = 'Comment le joueur donne l’ordre : il écrit les numéros des cases sur un pavé, comme le code de l’alarme, ou il glisse de petites vignettes dans l’ordre.';
const AIDE_NUM_O = {images: 'Touchée, la photo se retourne et montre son numéro.', textes: 'Le numéro se voit sur chaque témoignage.', videos: 'Le numéro se voit par-dessus chaque vidéo.'};
const AIDE_NUMEROS_O = 'Une case par image : le joueur écrit les numéros dans l’ordre. Le code complet s’essaie tout seul.';
const AIDE_VIGNETTES_O = {images: 'Le joueur glisse les petites photos dans l’ordre.', textes: 'Chaque son a son dessin avec un haut-parleur (ou la photo de celui qui parle) : le joueur le touche pour l’écouter, puis le glisse à sa place.',
  videos: 'Chaque vidéo a sa petite image : le joueur la touche pour la regarder, puis la glisse à sa place.'};
const AIDES_O_AVANT = ['Tiens une photo appuyée, glisse-la à sa place, puis vérifie.', 'Touche 🎙 pour écouter un témoin ; tiens son témoignage appuyé et glisse-le à sa place.',
  'Touche ▶ pour regarder un témoin ; tiens sa vidéo appuyée et glisse-la à sa place.', 'Tiens un témoignage appuyé, glisse-le à sa place ; 🎙 pour l’entendre.'];   // les aides de départ d'avant la V69
function aideOrdre(X){   // V69 : l'aide sous le titre suit la façon de jouer (glisser les cases, les numéros, les vignettes), si Luc ne l'a pas écrite lui-même
  const E = QE(), R = X.ordre; if(!R || R.sorte === 'puzzle' || !E.aideO) return;
  if(!E.AIDES_O.concat(AIDES_O_AVANT).includes(R.aide.trim())) return;
  R.aide = E.aideO(R.sorte, X.blocs.some(z => z.id === 'reponse' && !z.cache) ? X.reponse.mode : '');
}
function codeOrdre(p, v0){   // V69 : la bonne réponse écrite (les numéros des cases, dans l'ordre) : chaque case prend son numéro
  const L = p.enigme.ordre.liste, n = L.length, v = String(v0).replace(/\D/g, ''), m = $('qOCode');
  const ok = v.length === n && new Set(v).size === n && [...v].every(ch => +ch >= 1 && +ch <= n);
  if(ok){ [...v].forEach((ch, i) => { L[i].num = +ch; }); changer(); document.querySelectorAll('#pgEnigme .q-case-num').forEach((z, i) => { if(L[i]) z.textContent = 'n° ' + L[i].num; }); }
  if(m){ m.hidden = ok || !v; m.textContent = ok ? '' : 'Il faut les ' + n + ' numéros, de 1 à ' + n + ', chacun une fois.'; }
}
const AIDE_REPONSE_SIMPLE = 'La question, les réponses acceptées (toutes les façons de l’écrire), et les phrases qui s’affichent quand le joueur gagne ou se trompe.';
AIDE_BLOC.cartes = 'Les cartes que le joueur écarte une à une, comme au « Qui est-ce ? » : des suspects, des chaussures, des témoignages… Chacune a un nom, une petite phrase et une photo.';   // V47
AIDE_BLOC.ordre = 'Ce que le joueur remet dans l’ordre : des images qui racontent une histoire, des témoignages, ou les morceaux d’une photo (un puzzle). Écris les cases ici DANS LE BON ORDRE : le jeu les mélange.';
AIDE_BLOC.grille = 'Le plateau vu de dessus, que le joueur traverse case par case : un gardien qui fait sa ronde (il ne faut pas entrer dans son regard), ou des dalles dont seules certaines portent le joueur (la règle est dans le texte). Il se joue aussi en vrai, au sol.';   // V48
const OUTILS_G = {ronde: [['mur', 'Étagère'], ['chemin', 'Le chemin du gardien'], ['dep', 'Départ'], ['arr', 'Arrivée']], dalles: [['sure', 'Sûre ou piège'], ['signe', 'Ce qui est écrit'], ['dep', 'Départ'], ['arr', 'Arrivée']]};
const AIDE_OUTIL_G = {mur: 'Touche une case pour y mettre une étagère (le gardien ne voit pas à travers) ; touche-la encore pour l’enlever.',
  chemin: 'Touche les cases du chemin du gardien, pas à pas : chacune à côté de la précédente. S’il revient à côté de sa première case, il refait le tour ; sinon, il revient sur ses pas.',
  dep: 'Touche la case où le joueur commence (D).', arr: 'Touche la case à atteindre (l’étoile ★).',
  sure: 'Touche une dalle pour la rendre sûre (en vert : elle porte le joueur) ; touche-la encore : c’est un piège.', signe: 'Touche une dalle, puis écris ce qui est écrit dessus (un nombre, une lettre, un signe).'};
const AIDE_VRAI = {ronde: 'Dessine le plateau par terre (du ruban adhésif, ou des feuilles), avec des chaises pour les étagères. Un joueur fait le gardien et suit sa ronde ; le meneur, sur son téléphone (l’écran du meneur, ci-dessous), touche chaque pas de l’autre joueur : le téléphone dit s’il est vu, et où va le gardien.',
  dalles: 'Pose des feuilles par terre, une par dalle, avec ce qui est écrit dessus. Le joueur marche de feuille en feuille ; le meneur, sur son téléphone (l’écran du meneur, ci-dessous), touche la dalle où il pose le pied : le téléphone dit si elle tient.'};
const AIDE_MENEUR = {dalles: 'Sur un deuxième téléphone, celui du meneur : il y voit les dalles sûres (en vert ; le joueur ne les voit pas), touche la dalle où le joueur pose le pied, et le téléphone fait « crac » quand elle cède. Flashe ce code avec ce téléphone.',
  ronde: 'Sur un deuxième téléphone, celui du meneur : il y voit le chemin du gardien, numéroté, touche la case où va le joueur (ou « Attendre »), et le téléphone dit où va le gardien et s’il le voit. Flashe ce code avec ce téléphone.'};   // V52
function lienMeneur(p){ const j = jeuCourant(); return location.origin + '/jeux/#' + encodeURIComponent(j ? j.id : '') + '&meneur=' + encodeURIComponent(p.id); }   // V52 : l'écran du meneur, sur la page « Les jeux »
function qMeneur(g){ return `<div class="q-meneur"><span class="lib">📱 L’écran du meneur</span><p class="q-aide">${esc(AIDE_MENEUR[g.sorte])}</p><canvas id="qMeneurQR" width="1" height="1"></canvas>`
  + '<div class="rangee"><button type="button" class="petit" data-a="gmen:copier">Copier son lien</button><button type="button" class="petit" data-a="gmen:ouvrir">Ouvrir ↗</button></div>'
  + '<p class="q-aide">Une énigme toute neuve met quelques minutes à y arriver : le temps que l’atelier l’enregistre.</p></div>'; }
const AIDE_FAUX_G = 'Ce qui s’affiche quand le joueur est pris, ou quand la dalle cède : il repart du départ. Les autres versions viennent les fois suivantes, à tour de rôle.';
const TAILLES_G = [4, 5, 6, 7, 8, 9];
let qOutilG = '', qCaseG = -1, qPageG = '';   // V48 : l'outil choisi pour changer les cases du plateau ; la dalle choisie (ce qui est écrit dessus)
function qGrilleEd(g){   // V48 : le plateau en petit, dans son dossier : toucher une case la change, selon l'outil choisi
  const ronde = g.sorte === 'ronde', M = new Set(g.murs), sur = new Set(g.sures), num = new Map(); g.chemin.forEach((c, i) => { if(!num.has(c)) num.set(c, i + 1); });
  let h = '';
  for(let i = 0; i < g.cols*g.rangs; i++){
    const cl = [M.has(i) ? 'mur' : '', !ronde ? (sur.has(i) ? 'sure' : 'piege') : '', i === g.depart ? 'dep' : '', i === g.arrivee ? 'arr' : '', ronde && num.has(i) ? 'ch' : '', !ronde && qOutilG === 'signe' && i === qCaseG ? 'choisie' : ''].filter(Boolean).join(' ');
    const t = ronde ? (i === g.depart ? 'D' : i === g.arrivee ? '★' : num.has(i) ? String(num.get(i)) : '') : g.signes[i];
    h += `<button type="button" class="${cl}" data-a="gcase:${i}" aria-label="Rang ${Math.floor(i/g.cols) + 1}, case ${i % g.cols + 1}">${esc(t)}</button>`;
  }
  return `<div class="q-gr q-gr-${g.sorte}" style="--g-cols:${g.cols}">${h}</div><p class="q-aide">${ronde ? 'D : le départ · ★ : l’arrivée · les numéros : le chemin du gardien.' : 'Vert : une dalle sûre · bord vert : le départ · bord doré : l’arrivée.'}</p>`;
}
function redimG(g, C, R){   // V48 : une autre taille : chaque case garde sa place (son rang, sa colonne) ; ce qui sort du plateau s'en va
  const v = i => { const r = Math.floor(i/g.cols), c = i % g.cols; return r < R && c < C ? r*C + c : -1; }, L = a => a.map(v).filter(i => i >= 0);
  const sg = Array.from({length: C*R}, () => ''); g.signes.forEach((t, i) => { const j = v(i); if(j >= 0) sg[j] = t; });
  const dep = v(g.depart), arr = v(g.arrivee);
  Object.assign(g, {murs: L(g.murs), chemin: L(g.chemin), sures: L(g.sures), signes: sg, depart: dep >= 0 ? dep : (R - 1)*C, arrivee: arr >= 0 ? arr : C - 1, cols: C, rangs: R});
}
function planGrille(X){   // V48 : le plan à dessiner par terre, pour jouer en vrai
  const E = QE(), g = X.grille, ronde = g.sorte === 'ronde', M = new Set(g.murs), num = new Map(); g.chemin.forEach((c, i) => { if(!num.has(c)) num.set(c, i + 1); });
  const L = ['« ' + X.titre + ' » : le plan pour jouer en vrai, au sol (' + g.cols + ' colonnes, ' + g.rangs + ' rangs).', ''];
  for(let r = 0; r < g.rangs; r++){ let l = ''; for(let c = 0; c < g.cols; c++){ const i = r*g.cols + c;
    const t = ronde ? (i === g.depart ? 'D' : i === g.arrivee ? '*' : M.has(i) ? '##' : num.has(i) ? String(num.get(i)) : '.') : (i === g.depart ? 'D' : i === g.arrivee ? '*' : '') + (g.signes[i] || '.');
    l += t.padStart(5); } L.push(l); }
  L.push('');
  if(ronde) L.push('D : le départ · * : l’arrivée · ## : une étagère (une chaise) · 1, 2, 3… : le chemin de ' + g.gardien.nom + ', pas à pas'
      + (E.rondeG(g).length > g.chemin.length ? ' ; au bout, il revient sur ses pas.' : ' ; au bout, il recommence le tour.'),
    g.gardien.nom + ' voit droit devant lui, jusqu’à ' + g.vue + (g.vue > 1 ? ' cases' : ' case') + ', jamais derrière ; les étagères lui cachent la vue. À chaque pas du joueur (ou s’il attend), ' + g.gardien.nom + ' fait un pas.');
  else L.push('D : le départ · * : l’arrivée. Une feuille par dalle, avec ce qui est écrit dessus.', 'Pour le meneur seulement, les dalles sûres : ' + g.sures.map(i => g.signes[i] || 'rang ' + (Math.floor(i/g.cols) + 1) + ', case ' + (i % g.cols + 1)).join(', ') + '.');
  return L.join('\n');
}
const AIDE_REPONSE_CARTES = 'La question, la bonne carte (une par série de cartes), et les phrases qui s’affichent quand le joueur gagne, attend les autres ou se trompe.';
const AIDE_CHIFFRES = 'Un pavé de chiffres, comme un digicode : la première bonne réponse donne le nombre de cases (4 chiffres : 4 cases). Le code complet s’essaie tout seul.';
const AIDE_LETTRES = 'Le pendu : le joueur touche les lettres une à une ; la première bonne réponse est le mot à deviner (les accents ne comptent pas). Trop d’erreurs : le mot repart à zéro.';
/* V68 (Luc, 08-09/12 : « là où il y a la photo, avoir possibilité d'avoir un petit plus à côté pour faire comprendre que je peux mettre de 3, 4 photos […] Et quand je clique sur plus,
   là où il est marqué la photo, ce sera marqué photo 1. Et ça deviendra un onglet à l'intérieur de cet espace numéro 2. Et il y aura un autre onglet qui va apparaître, photo 2,
   avec le petit plus à droite […] On ne va pas agrandir et alourdir visuellement […] on va transiter à l'intérieur de cet espace […] Il faudra la même chose donc pour les textes ») :
   une photo, un texte, une bande sonore, une vidéo : jusqu'à 4 versions ; une seule : un petit ＋ à côté ; plusieurs : de petits onglets « Photo 1, Photo 2… ＋ » en haut du dossier,
   la version ouverte dessous, à la même place (le ✕ de l'onglet ouvert la retire, en deux touches) */
const VNOM = {photo: ['Photo', 'la photo', 'Une autre photo'], texte: ['Texte', 'le texte', 'Un autre texte'], son: ['Son', 'la bande sonore', 'Une autre bande sonore'], video: ['Vidéo', 'la vidéo', 'Une autre vidéo'], cartes: ['Série', 'la série', 'Une autre série de cartes']};   // V70 : les séries de cartes
const qVers = (X, id) => QE().versions(X, id);
const qVi = (X, id) => Math.max(0, Math.min(qVar[id] || 0, qVers(X, id).length - 1));
function qSetV(X, id, f, v){ const k = qVi(X, id);   // une case de la version ouverte (la 1re : X.photo, X.photoIdee, X.texte, X.son, X.video)
  if(k) X.plus[id][k - 1][f] = v; else if(id === 'photo') X[f === 'idee' ? 'photoIdee' : 'photo'] = v; else if(id === 'texte') X.texte = v; else X[id][f] = v; }
function qOnglets(X, id){ const L = qVers(X, id), k = qVi(X, id), N = VNOM[id]; if(L.length < 2) return '';
  return `<div class="q-vars" role="tablist" aria-label="${esc(N[0])}s">` + L.map((o, i) => `<span class="q-var${i === k ? ' on' : ''}"><button type="button" role="tab" aria-selected="${i === k}" data-a="qvar:${id}:${i}">${N[0]} ${i + 1}</button>`
      + (i === k ? `<button type="button" class="q-var-x" data-a="qvarx:${id}:${i}" title="Retirer ${N[1]} ${i + 1}" aria-label="Retirer ${N[1]} ${i + 1}">✕</button>` : '') + '</span>').join('')
    + (L.length < QE().MAXI_V ? `<button type="button" class="q-var-plus" data-a="qvar+:${id}" title="${N[2]} (jusqu’à ${QE().MAXI_V})" aria-label="${N[2]}">＋</button>` : '') + '</div>'; }
const qPlusB = (X, id) => qVers(X, id).length < 2 ? `<button type="button" class="q-var-plus seul" data-a="qvar+:${id}" title="${VNOM[id][2]} (jusqu’à ${QE().MAXI_V})" aria-label="${VNOM[id][2]}">＋</button>` : '';
const qChampV = (lib, k, v, plus) => { const z = ztCase(k, `<textarea data-k="${k}">${esc(v)}</textarea>`, lib);   // une case de plusieurs lignes, un petit ＋ au bout de son titre
  return `<div class="champ"><span class="lib">${esc(lib)}${plus || ''}</span>${z.l}</div>` + z.o; };
function retirerVersion(p, X, id, k){ const L = X.plus[id]; if(!L || !L.length) return;   // la version k s'en va ; les suivantes prennent sa place
  const n = L.length + 1;
  if(id === 'cartes'){ if(k === 0){ const z = L.shift(); X.cartes = {titre: z.titre, aide: z.aide, sorte: z.sorte, liste: z.liste}; Object.assign(X.reponse, {question: z.question, bonne: z.bonne, bouton: z.bouton}); }   // V70 : la 2e série devient la 1re (sa réponse aussi)
    else L.splice(k - 1, 1); return; }
  if(k === 0){ const z = L.shift(); if(id === 'photo'){ X.photo = z.photo; X.photoIdee = z.idee; } else if(id === 'texte') X.texte = z.texte; else X[id] = z; }
  else L.splice(k - 1, 1);
  const eb = elBloc(p, id), Z = eb && eb.zones;   // la mise en page des écritures (le texte, la touche d'une bande sonore) suit sa version
  if(Z && (id === 'texte' || id === 'son')){ const c = j => id === 'texte' ? (j ? 'plus.texte.' + (j - 1) + '.texte' : 'texte') : (j ? 'plus.son.' + (j - 1) + '.bouton' : 'son.bouton');
    for(let j = k; j < n - 1; j++){ if(Z[c(j + 1)]) Z[c(j)] = Z[c(j + 1)]; else delete Z[c(j)]; } delete Z[c(n - 1)]; }
}
/* V70 (Luc, 09/12 : « plusieurs cartes […] des cartes d'objets et des cartes de lieux […] 3 séries de cartes, il y aura donc 3 séries de réponses […] au lieu qu'il soit marqué son nom,
   il sera plutôt marqué désignation ») : la série ouverte (ses cartes, sa réponse) ; la 1re : X.cartes et X.reponse */
const serieO = X => { const V = qVers(X, 'cartes')[qVi(X, 'cartes')]; return V ? V.v : X.cartes; };
const bonneO = X => qVi(X, 'cartes') ? serieO(X).bonne : X.reponse.bonne;
const poserBonne = (X, v) => { if(qVi(X, 'cartes')) serieO(X).bonne = v; else X.reponse.bonne = v; };
const AIDE_ATTENTE = 'Plusieurs séries de cartes : chaque réponse désignée attend les autres. Le joueur voit alors cette fenêtre. Toutes désignées et justes : « Quand c’est trouvé ».';
const AIDE_SORTE_C = 'Des personnes, des objets ou des lieux : chaque série a sa question et sa touche « Désigner », dans « La réponse ».';
/* V73 : « Les pièges » */
const AIDE_PIEGES = 'Des pièges pour corser l’énigme. Ils jouent dès que le joueur commence, tant que cette case se voit. Chacun a son message.';
const AIDE_ANNONCE_P = 'Une fenêtre qui prévient le joueur, quand il arrive sur l’énigme (elle ne s’ouvre que si un piège joue) : son texte, son fond, son cadre, une image, sa touche.';   // V101
const AIDE_PIEGE_F = 'Le message d’un piège s’ouvre dans cette fenêtre (son texte : celui de chaque piège, plus haut) : son fond, son cadre, ses lettres.';
const AIDE_ASTUCE = 'Les petits messages que le jeu montre pendant qu’on joue : leurs mots ici ; leur fenêtre (son fond, son cadre, ses lettres) est la même pour tous.';
/* V101 : « La fenêtre » d'une fenêtre de l'énigme (X.fenP[cle]) : un onglet, comme partout */
const fenOuvre = (cle, nom, t) => `<div class="onglets-dos q-fenp" role="tablist" aria-label="${esc(nom)}"><button type="button" role="tab" class="dos" data-a="fenp:${cle}:0"${t && t.trim() ? ` title="${esc(t.length > 80 ? t.slice(0, 78) + '…' : t)}"` : ''}>La fenêtre</button></div>`;
const CHOIX_P = {secondes: [2, 3, 5, 10, 15, 20, 30, 45, 60], nombre: [1, 2, 3, 4], fois: [1, 2, 3, 5, 10, 20], reste: [0, 1, 2, 3]};
const PAS_DE_PIEGE = {texte: 'Pas encore de piège pour une réponse à écrire : passe-la en pendu ou en pavé de chiffres, ou garde-la simple.',
  grille: 'Pas encore de piège pour le plateau. Idées : une dalle sûre qui cède après un passage ; le gardien qui fait demi-tour sans prévenir ; le plateau qui s’assombrit.',
  plan: 'Pas encore de piège pour le plan. Idées : un témoin qui change sa déposition ; une heure qui se brouille ; un pion qui revient à sa place.',
  autre: 'Pas encore de piège pour cette énigme.'};
/* V72 : les dalles aux règles qui changent ; une vraie sortie */
const AIDE_SORTIE_G = 'Une sortie : une porte ouverte dessinée dans le mur, au bord de la case d’arrivée, avec son panneau (au milieu du plateau : une trappe).';
const AIDE_REGLES_D = 'Allumé : les dalles qui portent le joueur changent avec le temps. Chaque règle est nette (le temps de la lire), puis « Vite ! », puis brouillée : le joueur ne peut plus bouger, jusqu’à la règle suivante. « Les dalles vertes » : celles que tu rends sûres dans « Les cases ».';
const AIDE_ROLES_D = 'Chacun sur son téléphone : un seul a le plan (il change de main à chaque règle, ou reste au téléphone 1) ; les autres lisent la règle et la lui disent, vite. Sur un seul téléphone : la règle et le plan sur le même écran.';
function qReglesD(g){   // V72 : les règles, une à une ; leurs temps ; ce qui s'écrit
  const R = g.regles, E = QE();
  let h = ligneOeil('Des règles qui changent avec le temps', R.on, 'gregles', 'les règles') + `<p class="q-aide">${esc(AIDE_REGLES_D)}</p>`;
  if(!R.on) return h;
  R.liste.forEach((r, i) => { const N = E.N_R[r.k];
    h += `<div class="q-perso q-regle"><span class="lib">Règle ${i + 1}</span>`
      + `<div class="champ"><span class="lib">Les dalles qui portent</span><div class="seg">${Object.entries(E.REGLES_D).map(([o, t]) => qPuce('grk:' + i + ':' + o, r.k === o, esc(t))).join('')}</div></div>`
      + (N ? `<div class="champ"><span class="lib">${r.k === 'table' ? 'La table de' : r.k === 'plus' ? 'Plus grands que' : 'Plus petits que'}</span><div class="seg">${N.map(v => qPuce('grn:' + i + ':' + v, r.n === v, String(v))).join('')}</div></div>` : '')
      + qChamp('Ce qui est écrit', 'grille.regles.liste.' + i + '.texte', r.texte)
      + `<div class="champ"><span class="lib">À plusieurs téléphones : qui la lit</span><div class="seg">${[0, 1, 2, 3, 4].map(t => qPuce('grt:' + i + ':' + t, r.tel === t, t ? 'Téléphone ' + t : 'Tous, sauf le plan')).join('')}</div></div>`
      + `<div class="rangee"><button type="button" class="petit" data-a="grv:${i}">▶ La voir dans l’aperçu</button>${R.liste.length > 1 ? `<button type="button" class="petit danger" data-a="gr-:${i}">Retirer cette règle</button>` : ''}</div></div>`; });
  if(R.liste.length < 6) h += '<div class="rangee"><button type="button" class="petit" data-a="gr+">＋ Une autre règle</button></div>';
  const T = (lib, a, L, v) => `<div class="ligne-pas"><span class="lib-pas">${esc(lib)}</span><div class="seg">${L.map(x => qPuce(a + ':' + x, v === x, x + ' s')).join('')}</div></div>`;
  return h + `<div class="champ"><span class="lib">Le temps de chaque règle</span>${T('Nette, à lire', 'grl', [3, 4, 5, 6, 8, 10, 15, 20], R.lire)}${T('Puis « Vite ! »', 'gre', [0, 1, 2, 3, 4, 5], R.encore)}${T('Brouillée : on ne bouge plus', 'grb', [1, 2, 3, 4, 5, 8], R.trouble)}</div>`
    + qChamp('Au-dessus de la règle', 'grille.regles.titre', R.titre) + qChamp('Pendant « Vite ! » ({s} : les secondes qui restent)', 'grille.regles.encoreTxt', R.encoreTxt)
    + qChamp('Quand elle se brouille', 'grille.regles.troubleTxt', R.troubleTxt) + qChamp('Si le joueur bouge trop tard', 'grille.regles.bloque', R.bloque);
}
function cheminR(g, r){   // V72 : le chemin, règle par règle : « règle 1 : 3 → 12 → 10 ; règle 2 : … »
  const L = []; r.chemin.forEach((c, j) => { const k = r.regles[j]; let z = L[L.length - 1]; if(!z || z.k !== k){ z = {k, c: []}; L.push(z); } if(z.c[z.c.length - 1] !== c) z.c.push(c); });
  return L.map(z => 'règle ' + (z.k + 1) + ' : ' + z.c.map(i => g.signes[i] || '·').join(' → ')).join(' ; ');
}
function qRolesD(g){   // V72 : à plusieurs téléphones : le plan (qui change de main), la règle
  return ligneOeil('Chacun son rôle', g.roles, 'groles', 'les rôles') + `<p class="q-aide">${esc(AIDE_ROLES_D)}</p>`
    + (g.roles ? `<div class="champ"><span class="lib">Le plan</span><div class="seg">${[['tourne', 'Change de main à chaque règle'], ['un', 'Reste au téléphone 1']].map(([o, t]) => qPuce('grp:' + o, g.regles.plan === o, esc(t))).join('')}</div></div>`
      + qChamp('Sur le téléphone du plan', 'grille.rolePlanD', g.rolePlanD, true) + qChamp('Sur le téléphone qui lit la règle ({plan} : qui a le plan)', 'grille.roleRegle', g.roleRegle, true)
      + qChamp('Sur les autres ({plan}, {regle} : qui les a)', 'grille.roleRienD', g.roleRienD, true) : '');
}
/* V71 : la ronde à plusieurs */
const AIDE_SOL_G = 'Éteint (conseillé) : le joueur ne voit pas les cases que regarde le gardien ; c’est sa tête qui dit où il regarde. Dans l’atelier, son regard reste en jaune.';
const AIDE_TETE_G = 'Sous le plateau, la tête du gardien vue de dessus : une flèche devant son nez, deux petites à ses yeux. Elle tourne quand il change de sens.';
const AIDE_ROLES_G = 'Chacun sur son téléphone : le 1er voit le plan (lui seul), le 2e voit la tête du gardien (lui seul) ; les flèches ↑ → ↓ ← sont partagées entre tous ; chacun a « Attendre ». Sur un seul téléphone : tout est sur le même écran.';
function dossierQ(p, X, b){
  const E = QE(), i = X.blocs.indexOf(b), eb = elBloc(p, b.id);
  if(b.id === 'pions' && eb){   // V39 (Luc : « les mettre aussi verticalement, comme une cartouche sur le côté que je peux déplacer à ma guise »)
    const col = bacEnColonne(p, eb);
    return `<p class="q-aide q-aide-bloc">${esc(AIDE_BLOC.pions)}</p>`
      + `<div class="oui-non"><span>Les pions</span><div class="seg">${qPuce('bac:ligne', !col, 'En ligne')}${qPuce('bac:colonne', col, 'En colonne')}</div></div>`
      + `<div class="ligne-pas"><span class="lib-pas">Largeur</span><div id="qL"></div><span class="lib-pas">Hauteur</span><div id="qH"></div></div>`;
  }
  if(b.id === 'photo' && eb){   // V37 : comme le dossier d'une image ; V56 : le carré de la photo (« Choisir » dedans), sa largeur et sa hauteur à côté
    const V = qVers(X, 'photo')[qVi(X, 'photo')];   // V68 : la photo ouverte (Photo 1, Photo 2…)
    return qOnglets(X, 'photo') + casePh({act: 'photo', im: V.v.photo, sorte: 'photo', ouvert: qPhoto === 'photo', aide: AIDE_BLOC.photo, idee: {attr: `data-k="${V.ki}"`, v: V.v.idee}, sans: 'sansphoto',
        galerie: qGalerie('photo', V.v.photo), plus: qPlusB(X, 'photo'), cote: '<span class="lib-pas">Largeur</span><div id="qL"></div><span class="lib-pas">Hauteur</span><div id="qH"></div>' + (V.v.photo ? intHtml() : '') + oeilB(!b.cache, b.cache ? 'montre' : 'cache', 'sur la page')}) + htmlEffet(eb, eb.id);   // V57 : l'œil ; V58 : à côté de sa taille
  }
  ZC = eb && (!b.cache || E.NEUFS.includes(b.id)) ? {eb, pre: 'q', seul: {'reponse.bouton': 'touche', 'indiceBouton': 'touche', 'son.bouton': 'touche', 'grille.attendre': 'touche', 'ordre.verifier': 'touche'}, seuls: new Set()} : null;   // V62
  const vu = oeilB(!b.cache, b.cache ? 'montre' : 'cache', 'sur la page'), apres = [];   // V57 : l'œil ; V58 : à côté de « Le bloc »   // V40 : dans « Le bloc », à la fin ; apres : les autres parties du bloc
  let h = eb ? '' : `<div class="q-haut">${ligneOeil('Sur la page', !b.cache, b.cache ? 'montre' : 'cache', 'sur la page')}`
    + (eb ? '' : (format === 'pc' ? `<div class="seg" aria-label="Sur l'ordinateur">${qPuce('pc:large', b.pc === 'large', 'Toute la largeur')}${qPuce('pc:gauche', b.pc === 'gauche', 'À gauche')}${qPuce('pc:droite', b.pc === 'droite', 'À droite')}</div>` : '')
      + `<span class="q-fl"><button type="button" data-a="haut" aria-label="Plus haut"${i <= 0 ? ' disabled' : ''}>↑</button><button type="button" data-a="bas" aria-label="Plus bas"${i >= X.blocs.length - 1 ? ' disabled' : ''}>↓</button></span>`) + '</div>';
  const plan = X.modele === 'plan', aide = b.id === 'reponse' && X.modele === 'cartes' ? AIDE_REPONSE_CARTES : b.id === 'reponse' && X.modele === 'ordre' ? AIDE_REPONSE_ORDRE : b.id === 'reponse' && !plan ? AIDE_REPONSE_SIMPLE : AIDE_BLOC[b.id];
  if(aide) h += `<p class="q-aide q-aide-bloc">${esc(aide)}</p>`;
  if(b.id === 'titre') h += qChamp('Le titre', 'titre', X.titre);   // V64 : plus d'étiquettes
  else if(b.id === 'photo'){ const V = qVers(X, 'photo')[qVi(X, 'photo')];   // V68 : la photo ouverte
    h += qOnglets(X, 'photo') + casePh({act: 'photo', im: V.v.photo, sorte: 'photo', ouvert: qPhoto === 'photo', idee: {attr: `data-k="${V.ki}"`, v: V.v.idee}, sans: 'sansphoto', galerie: qGalerie('photo', V.v.photo), plus: qPlusB(X, 'photo'), cote: V.v.photo && elBloc(p, 'photo') ? intHtml() : ''}); }
  else if(b.id === 'texte'){ const L = qVers(X, 'texte'), V = L[qVi(X, 'texte')];   // V68 : une seule : « Le texte ＋ » ; plusieurs : les onglets, puis la case du texte ouvert
    if(L.length < 2) h += qChampV('Le texte', 'texte', X.texte, qPlusB(X, 'texte'));
    else { const z = ztCase(V.kt, `<textarea data-k="${V.kt}" aria-label="Texte ${qVi(X, 'texte') + 1}">${esc(V.v.texte)}</textarea>`, 'Texte ' + (qVi(X, 'texte') + 1)); h += qOnglets(X, 'texte') + `<div class="champ">${z.l}</div>` + z.o; }
    const kt = qVi(X, 'texte'), T = kt ? X.plus.texte[kt - 1] : null;   // V77 (Luc : « dans celui où il n'y a pas la voix, mettre la voix ») : comme un texte de la page
    h += ddVoix('qt:' + p.id + (kt ? ':' + kt : ''), {t: (T ? T.voix : X.texteVoix) || '', s: (T ? T.enreg : X.texteEnreg) || '', aucune: true, texte: () => (T ? T.texte : X.texte) || '',
      ecrire: (t, sn) => { if(T){ T.voix = t || ''; T.enreg = sn || ''; } else { X.texteVoix = t || ''; X.texteEnreg = sn || ''; } }}); }
  else if(b.id === 'son'){   // V67 (Luc : « le texte de la bande sonore qu'on écrit, Et il y aura la voix et il y aura aussi le carré enregistrement avec le haut-parleur ») : puis sa touche
    const k = qVi(X, 'son'), V = qVers(X, 'son')[k], S = V.v, P = V.k;   // V68 : la bande sonore ouverte
    if(ZC && k) ZC.seul[P + 'bouton'] = 'touche';
    h += qOnglets(X, 'son') + qChampV('Le texte de la bande sonore', P + 'texte', S.texte, qPlusB(X, 'son'))
      + ddVoix('qs:' + p.id + (k ? ':' + k : ''), {t: S.voix || '', def: 'femme', sons: false, lib: 'La voix', texte: () => S.texte || '', ecrire: t => { if(t) S.voix = t; }})
      + caseEnreg({act: 'senreg', im: S.enreg, sorte: 'son', ouvert: qPhoto === 'senreg', lib: 'Ou un enregistrement', aide: AIDE_BS, sans: 'sensans', galerie: qGalerie('senreg', S.enreg, '', 'son')}, S.enreg, S.texte);
    apres.push(['La touche', qChamp('Son texte', P + 'bouton', S.bouton), 'touche']);
  }
  else if(b.id === 'video'){   // V67 : le texte de la vidéo d'abord, puis son carré (comme « Sa vidéo » d'un personnage)
    const V = qVers(X, 'video')[qVi(X, 'video')], W = V.v, P = V.k;   // V68 : la vidéo ouverte
    h += qOnglets(X, 'video')   // V97 : sans « Le texte de la vidéo » (un texte de la page, dans l'onglet Textes)
      + casePh({act: 'qvideo', im: W.video, sorte: 'video', ouvert: qPhoto === 'qvideo', aide: 'La vidéo que le joueur regarde en grand, avec le son.', sans: 'vsans', plus: qPlusB(X, 'video'),
          idee: {attr: `data-k="${P}idee"`, v: W.idee, ph: 'Ce que la vidéo doit montrer (pour la demander à une IA, Google Flow…)'}, galerie: qGalerie('qvideo', W.video, '', 'video')});
    envoiUI(X).forEach(z => apres.push(z)); }   // V95 : vue, elle s'envoie à un autre téléphone ; la fenêtre qu'il reçoit
  else if(b.id === 'regles') h += qChamp('Le titre', 'regles.titre', X.regles.titre) + qChamp('Les règles', 'regles.texte', X.regles.texte, true);
  else if(b.id === 'heures') h += `<div class="champ"><span class="lib">Les heures (${X.heures.length})</span>${qListe(X.heures, 'heures', 'heure', false, 2)}${X.heures.length < E.MAXI_H ? '<button type="button" class="petit" data-a="heure+">＋ Une heure</button>' : ''}</div>`;
  else if(b.id === 'plan'){
    const n = E.manque(X), photo = X.plan.fond !== 'dessin';
    h += `<div class="champ"><span class="lib">Le plan</span><div class="seg">${qPuce('fond:dessin', !photo, 'Le dessin')}${qPuce('fond:photo', photo, 'Une photo')}</div></div>`
      + (photo ? casePh({act: 'planphoto', im: X.plan.fond, sorte: 'photo', ouvert: qPhoto === 'plan', aide: 'Le lieu vu de dessus.', galerie: qGalerie('plan', X.plan.fond)})
        : qMontrer('La photo du plan, à faire : ce qu’elle doit montrer', 'plan.idee', X.plan.idee))   // V43 ; V56 : son carré
      // V59 (le Jeu 3, une boulangerie) : l'objet a son nom, sa forme, ce qu'il devient ; chaque pièce, son nom (le plan et les portes restent)
      + qTitre('L’objet') + qSeul('data-k="objet.nom"', X.objet.nom, 'Son nom', 'Son nom (ex. : le vase bleu, le carnet de recettes)')
      + `<div class="champ"><span class="lib">Sa forme sur le plan</span><div class="seg">${Object.entries(E.OBJETS).map(([f, n]) => qPuce('objforme:' + f, X.objet.forme === f, esc(n))).join('')}</div></div>`
      + `<div class="champ"><span class="lib">Il est là jusqu'à</span><div class="q-chips">${X.heures.slice(0, -1).map((t, k) => qPuce('intact:' + k, X.objet.intact === k, esc(t))).join('')}</div></div>`
      + `<div class="champ"><span class="lib">Ensuite</span><div class="seg">${qPuce('objfin:casse', X.objet.fin !== 'disparu', 'Il est cassé')}${qPuce('objfin:disparu', X.objet.fin === 'disparu', 'Il a disparu')}</div></div>`
      + qTitre('Les pièces') + `<div class="q-pieces">${Object.keys(E.PIECES).map(c => { const z = ztCase('pieces.' + c, `<textarea rows="1" class="t1" data-k="pieces.${c}" autocomplete="off" aria-labelledby="lpc-${c}" placeholder="${esc(E.PIECES[c].ecrit + (c === 'bib' ? ' (l’objet est ici)' : c === 'ver' ? ' (sa seule porte : ' + E.pieceDe(X, 'bib').nom.toLowerCase() + ')' : ''))}">${esc(X.pieces[c] || '')}</textarea>`, E.PIECES[c].nom);
        return `<div class="champ q-piece"><span class="lib" id="lpc-${c}">${esc(E.PIECES[c].nom)}</span>${z.l}</div>` + z.o; }).join('')}</div>`   // V59 : devant chaque case, la pièce du manoir qu'elle renomme
      + `<div class="champ"><span class="lib">La solution : la vraie place de chacun, heure par heure</span><p class="q-etat${n ? '' : ' ok'}" id="qSolEtat">${n ? 'Il manque ' + n + ' place' + (n > 1 ? 's' : '') + ' dans la solution.' : 'La solution est complète ✓'}</p>`
      + `<button type="button" class="petit${qSol ? ' actif' : ''}" id="qSol" data-a="sol" aria-pressed="${qSol}">${qSol ? '✓ Fini de placer' : '✥ Placer la solution sur le plan'}</button></div>`;
  }
  else if(b.id === 'temoignages'){
    h += qChamp('Le titre', 'temoignages.titre', X.temoignages.titre) + qChamp('La touche d’un témoignage enregistré', 'temoignages.ecouter', X.temoignages.ecouter) + qChamp('La touche d’un témoignage filmé', 'temoignages.regarder', X.temoignages.regarder)   // V102 : « Écouter / Regarder son témoignage » s'écrivent
      + `<span class="lib">Les personnages (${X.personnages.length})</span>`;
    X.personnages.forEach((pe, k) => {
      h += `<div class="q-perso" data-perso="${esc(pe.id)}">${qChamp('Son nom', 'personnages.' + k + '.nom', pe.nom)}
        <div class="ligne-coul"><span class="lib">Sa couleur</span>${ddCoul('Sa couleur', c => 'coul:' + k + ':' + c, pe.couleur, E.COULEURS, 'pt', true)}</div>
        <div class="q-duo">${casePh({act: 'pphoto:' + k, im: pe.photo, sorte: 'photo', ouvert: qPhoto === 'perso:' + pe.id, lib: 'Sa photo', aide: 'Son portrait, à côté de son témoignage.',
            idee: {attr: `data-k="personnages.${k}.photoIdee"`, v: pe.photoIdee}, sans: 'psans:' + k, galerie: qGalerie('perso:' + pe.id, pe.photo)})}
          ${casePh({act: 'ppion:' + k, im: pe.pion, sorte: 'figurine', ouvert: qPhoto === 'pion:' + pe.id, lib: 'Son pion', aide: 'Sa figurine sur le plan (sans figurine : un rond avec son initiale).',
            idee: {attr: `data-k="personnages.${k}.pionIdee"`, v: pe.pionIdee}, sans: 'pnopion:' + k, galerie: qGalerie('pion:' + pe.id, pe.pion, 'ch-figurines')})}</div>
        ${caseEnreg({act: 'penreg:' + k, im: sonDeGalerie(pe.enreg) ? '' : pe.enreg, sorte: 'video', ouvert: qPhoto === 'pen:' + pe.id, lib: 'Son témoignage filmé',   // V63 : la vidéo ici ; sa voix (enregistrée ou non) dans sa liste
            aide: 'Une vidéo où on le voit parler (facultative). Sans : on entend sa voix.', sans: 'pensans:' + k, galerie: qGalerie('pen:' + pe.id, pe.enreg, '', 'video')}, sonDeGalerie(pe.enreg) ? '' : pe.enreg)}
        ${qDit('Son témoignage', 'personnages.' + k + '.dit', pe.dit, !pe.sansTexte, 'psansT:' + k)}
        ${pe.enreg && !sonDeGalerie(pe.enreg) ? '' : ddVoix('pe:' + pe.id, {t: pe.voix || '', s: pe.enreg, def: 'femme', lib: 'Sa voix', texte: () => pe.dit || '', sauf: pe,
            ecrire: (t, sn) => { if(t) pe.voix = t; pe.enreg = sn || ''; }})}
        <div class="rangee"><button type="button" class="petit" data-a="perso^:${k}"${k ? '' : ' disabled'}>↑</button><button type="button" class="petit" data-a="persov:${k}"${k < X.personnages.length - 1 ? '' : ' disabled'}>↓</button>${X.personnages.length > 2 ? `<button type="button" class="petit danger" data-a="perso-:${k}">Retirer ce personnage</button>` : ''}</div></div>`;
    });
    if(X.personnages.length < E.MAXI_P) h += '<button type="button" class="petit" data-a="perso+">＋ Un personnage</button>';
  }
  else if(b.id === 'carnet'){ h += qChamp('Le titre', 'carnet.titre', X.carnet.titre);
    apres.push(['Les touches', qChamp('Pour vérifier', 'carnet.verifier', X.carnet.verifier) + qChamp('Pour tout effacer', 'carnet.effacer', X.carnet.effacer), 'touche']); }
  else if(b.id === 'cartes'){   // V47 : les cartes, comme les personnages : leur nom, leur phrase, leur photo
    const V = qVers(X, 'cartes')[qVi(X, 'cartes')], C = V.v, P = V.k, n = C.liste.length;   // V70 : la série ouverte (Série 1, Série 2…)
    h += qOnglets(X, 'cartes')
      + `<div class="champ"><span class="lib">Ce que montrent ces cartes${qPlusB(X, 'cartes')}</span><div class="seg q-csorte">${Object.entries(E.SORTES_C).map(([so, t]) => qPuce('csorte:' + so, C.sorte === so, esc(t))).join('')}</div></div>`
      + `<p class="q-aide">${esc(AIDE_SORTE_C)}</p>`
      + qChamp('Le titre', P + 'titre', C.titre) + qChamp('Sous le titre (pour aider le joueur)', P + 'aide', C.aide) + `<span class="lib">Les cartes (${n})</span>`;
    C.liste.forEach((c, k) => {
      h += `<div class="q-perso q-carte" data-carte="${esc(c.id)}">${qChamp('Désignation', P + 'liste.' + k + '.nom', c.nom)}${qChamp('Ce qui est écrit dessous', P + 'liste.' + k + '.texte', c.texte, true)}`
        + casePh({act: 'cphoto:' + k, im: c.photo, sorte: 'photo', ouvert: qPhoto === 'carte:' + c.id, lib: 'Sa photo', aide: 'Sans photo : son initiale.', idee: {attr: `data-k="${P}liste.${k}.photoIdee"`, v: c.photoIdee},
            sans: 'csans:' + k, galerie: qGalerie('carte:' + c.id, c.photo), cote: `<span class="int-grp" data-intc="${esc(c.id)}">${intHtml()}</span>`})   // V89 : tout de suite, comme une image de la page   // V86 : l'intérieur de sa photo
        + `<div class="rangee"><button type="button" class="petit" data-a="carte^:${k}"${k ? '' : ' disabled'}>↑</button><button type="button" class="petit" data-a="cartev:${k}"${k < n - 1 ? '' : ' disabled'}>↓</button>${n > 2 ? `<button type="button" class="petit danger" data-a="carte-:${k}">Retirer cette carte</button>` : ''}</div></div>`;
    });
    if(n < E.MAXI_C) h += '<button type="button" class="petit" data-a="carte+">＋ Une carte</button>';
    apres.push(['Les désignations', '<p class="q-aide">La désignation écrite sur chaque carte : une personne, un objet ou un lieu.</p>', 'nom']);   // chaque partie visible a son allure ; V70 : « Désignation » (Luc)
  }
  else if(b.id === 'ordre'){   // V47 : des images, des témoignages, ou un puzzle
    const R = X.ordre, pz = R.sorte === 'puzzle', n = R.liste.length, tem = R.sorte === 'textes' || R.sorte === 'videos', vidO = R.sorte === 'videos', rpO = !pz && X.blocs.some(z => z.id === 'reponse' && !z.cache);   // V69 : « La réponse » est sur la page   // V61 : la sorte vient de l'énigme choisie en haut
    h += qChamp('Le titre', 'ordre.titre', R.titre) + qChamp('Sous le titre (pour aider le joueur)', 'ordre.aide', R.aide);
    if(pz) h += casePh({act: 'opuzzle', im: R.photo, sorte: 'photo', ouvert: qPhoto === 'opuzzle', lib: 'La photo du puzzle', aide: 'Pas encore de photo : des morceaux numérotés.',
        idee: {attr: 'data-k="ordre.photoIdee"', v: R.photoIdee}, sans: 'opsans', galerie: qGalerie('opuzzle', R.photo), cote: `<span class="int-grp" data-into="puzzle">${intHtml()}</span>`})   // V89
      + `<div class="champ"><span class="lib">Les morceaux</span><div class="seg">${[2, 3, 4].map(g => qPuce('ogrille:' + g, R.grille === g, g + ' × ' + g)).join('')}</div></div>`;
    else {
      if(rpO) h += ligneOeil('Les numéros sur les cases', R.numeros, 'onum', 'les numéros') + `<p class="q-aide">${esc(AIDE_NUM_O[R.sorte] || '')}</p>`;   // V69
      h += `<span class="lib">${tem ? 'Les témoignages' : 'Les images'}, dans le bon ordre (${n})</span>`;
      R.liste.forEach((e, k) => {
        h += `<div class="q-perso q-case"><p class="q-case-n">${k + 1}${rpO && R.numeros ? `<span class="q-case-num" title="Son numéro, sur la case">n° ${e.num}</span>` : ''}</p>` + (tem
          ? qChamp('Qui parle', 'ordre.liste.' + k + '.qui', e.qui)
            + (vidO ? caseEnreg({act: 'oenreg:' + k, im: sonDeGalerie(e.enreg) ? '' : e.enreg, sorte: 'video', ouvert: qPhoto === 'oen:' + e.id, lib: 'Son témoignage filmé',
                aide: 'Sa vidéo : le joueur la regarde en grand, avec le son.', sans: 'oensans:' + k, galerie: qGalerie('oen:' + e.id, e.enreg, '', 'video')}, sonDeGalerie(e.enreg) ? '' : e.enreg) : '')
            + qDit('Ce qu’il dit', 'ordre.liste.' + k + '.texte', e.texte, !e.sansTexte, 'osansT:' + k)
            + (e.enreg && !sonDeGalerie(e.enreg) ? '' : ddVoix('oc:' + e.id, {t: e.voix || '', s: e.enreg, def: 'femme', lib: 'Sa voix', texte: () => e.texte || '', sauf: e,   // V63 : une seule liste (sa voix enregistrée y est)
                ecrire: (t, sn) => { if(t) e.voix = t; e.enreg = sn || ''; }}))
          : qChamp('Sa légende (sous l’image)', 'ordre.liste.' + k + '.texte', e.texte) + casePh({act: 'ophoto:' + k, im: e.photo, sorte: 'image', ouvert: qPhoto === 'oel:' + e.id, lib: 'Son image',
              idee: {attr: `data-k="ordre.liste.${k}.photoIdee"`, v: e.photoIdee}, sans: 'osans:' + k, galerie: qGalerie('oel:' + e.id, e.photo), cote: `<span class="int-grp" data-into="${k}">${intHtml()}</span>`}))   // V89
          + `<div class="rangee"><button type="button" class="petit" data-a="o^:${k}"${k ? '' : ' disabled'}>↑</button><button type="button" class="petit" data-a="ov:${k}"${k < n - 1 ? '' : ' disabled'}>↓</button>${n > 2 ? `<button type="button" class="petit danger" data-a="o-:${k}">Retirer</button>` : ''}</div></div>`;
      });
      if(n < E.MAXI_O) h += `<button type="button" class="petit" data-a="o+">＋ ${tem ? 'Un témoignage' : 'Une image'}</button>`;
      if(R.sorte === 'images' && R.liste.some(e => !e.photo)) h += '<div class="rangee"><button type="button" class="petit" data-a="ostory">Copier le storyboard pour ChatGPT</button></div>';
      if(tem) apres.push(['Les noms', '<p class="q-aide">Le nom de celui qui parle, au-dessus de chaque témoignage.</p>', 'nom']);
      if(!rpO) apres.push(['La touche', qChamp('Son texte', 'ordre.verifier', R.verifier) + qChamp('Quand ce n’est pas encore ça ({n} : combien sont à leur place ; {t} : combien en tout)', 'ordre.bien', R.bien), 'touche']);
    }
    if(!rpO) apres.push(['Quand c\'est trouvé', qBon(X), 'msg:bon']);   // V69 : sinon, dans « La réponse »
    if(!pz && !rpO) apres.push(['Une mauvaise réponse', `<p class="q-aide">${esc(AIDE_FAUX)}</p>` + qFaux(X, 'Première possibilité de réponse') + qAutres(X), 'msg:faux']);
  }
  else if(b.id === 'grille'){   // V48 : le plateau : sa sorte, sa taille, ses cases ; le gardien et sa ronde, ou les dalles ; les figurines ; jouer en vrai
    const g = X.grille, ronde = g.sorte === 'ronde', r = E.resoudreGrille(g);
    if(qPageG !== p.id){ qPageG = p.id; qOutilG = ''; qCaseG = -1; }   // une autre énigme : on repart du premier outil
    if(!OUTILS_G[g.sorte].some(([o]) => o === qOutilG)) qOutilG = OUTILS_G[g.sorte][0][0];
    h += `<div class="champ"><span class="lib">La sorte de plateau</span><div class="seg">${Object.entries(E.SORTES_G).map(([o, t]) => qPuce('gsorte:' + o, g.sorte === o, esc(t))).join('')}</div></div>`
      + qChamp('Le titre', 'grille.titre', g.titre) + qChamp('Sous le titre (pour aider le joueur)', 'grille.aide', g.aide, true)
      + `<div class="champ"><span class="lib">La taille</span><div class="ligne-pas"><span class="lib-pas">Colonnes</span><div class="seg">${TAILLES_G.map(v => qPuce('gcols:' + v, g.cols === v, String(v))).join('')}</div></div>`
      + `<div class="ligne-pas"><span class="lib-pas">Rangs</span><div class="seg">${TAILLES_G.map(v => qPuce('grangs:' + v, g.rangs === v, String(v))).join('')}</div></div></div>`
      + `<div class="champ"><span class="lib">Les cases</span><div class="seg q-goutils garder">${OUTILS_G[g.sorte].map(([o, t]) => qPuce('goutil:' + o, qOutilG === o, esc(t))).join('')}</div><p class="q-aide">${esc(AIDE_OUTIL_G[qOutilG])}</p>`
      + qGrilleEd(g)
      + (ronde && qOutilG === 'chemin' ? `<div class="rangee"><button type="button" class="petit" data-a="gch-"${g.chemin.length ? '' : ' disabled'}>↶ Retirer son dernier pas</button><button type="button" class="petit danger" data-a="gch0"${g.chemin.length ? '' : ' disabled'}>Effacer son chemin</button></div>` : '')
      + (!ronde && qOutilG === 'signe' && qCaseG >= 0 && qCaseG < g.cols*g.rangs ? qChamp('Sur la dalle choisie', 'grille.signes.' + qCaseG, g.signes[qCaseG]) : '')
      + `<p class="q-etat${r.ok ? ' ok' : ''}" id="qGrilleEtat">${esc(r.ok ? '✓ On peut gagner : ' + r.pas + ' pas au plus court' + (ronde ? ', dont ' + r.attentes + ' fois « ' + g.attendre + ' ».' : r.regles ? (r.attentes ? ', en attendant ' + r.attentes + (r.attentes > 1 ? ' fois' : ' fois') + ' une autre règle.' : ', sans changer de règle.') : '.') : r.pb)}</p></div>`;
    if(ronde) h += `<div class="champ"><span class="lib">Jusqu’où le gardien voit, droit devant lui</span><div class="seg">${[1, 2, 3, 4, 5].map(v => qPuce('gvue:' + v, g.vue === v, v + (v > 1 ? ' cases' : ' case'))).join('')}</div></div>`
      + ligneOeil('Son regard coloré au sol, en jouant', g.sol, 'gsol', 'son regard au sol') + `<p class="q-aide">${esc(AIDE_SOL_G)}</p>`;   // V71
    h += `<div class="champ"><span class="lib">L’arrivée</span><div class="seg q-gbut">${[['etoile', '★ Une étoile'], ['sortie', '🚪 Une sortie dessinée']].map(([k, t]) => qPuce('gbut:' + k, g.but === k, esc(t))).join('')}</div>`
      + `<p class="q-aide">${esc(AIDE_SORTIE_G)}</p>${g.but === 'sortie' ? qChamp('Écrit sur son panneau', 'grille.sortieTxt', g.sortieTxt) : ''}</div>`;   /* V72 : une vraie sortie dessinée */
    const fig = (o, lib, f) => `<div class="q-perso q-gfig"><span class="lib">${esc(lib)}</span>${qChamp('Son nom', 'grille.' + o + '.nom', f.nom)}`
      + casePh({act: 'gfig:' + o, im: f.photo, sorte: 'figurine', ouvert: qPhoto === 'gfig:' + o, lib: 'Sa figurine', aide: 'Pas de figurine : un rond avec son initiale.',
          idee: {attr: `data-k="grille.${o}.photoIdee"`, v: f.photoIdee}, sans: 'gfsans:' + o, galerie: qGalerie('gfig:' + o, f.photo, 'ch-figurines')}) + '</div>';
    if(ronde) h += fig('gardien', 'Le gardien', g.gardien);
    h += fig('joueur', 'Le pion du joueur', g.joueur);
    h += `<div class="champ"><span class="lib">🏠 Jouer en vrai, au sol</span><p class="q-aide">${esc(AIDE_VRAI[g.sorte])}</p><div class="rangee"><button type="button" class="petit" data-a="gvrai">Copier le plan pour jouer en vrai</button></div>${qMeneur(g)}</div>`;
    if(ronde) apres.push(['La touche', qChamp('Son texte', 'grille.attendre', g.attendre), 'touche']);
    if(ronde) apres.push(['La tête du gardien', `<p class="q-aide">${esc(AIDE_TETE_G)}</p>` + qChamp('La phrase sous la tête ({nom} : le gardien ; {sens} : le haut, la droite, le bas, la gauche)', 'grille.regardTxt', g.regardTxt)]);   // V71
    if(ronde) apres.push(['À plusieurs téléphones : chacun son rôle', ligneOeil('Chacun son rôle', g.roles, 'groles', 'les rôles') + `<p class="q-aide">${esc(AIDE_ROLES_G)}</p>`
      + (g.roles ? qChamp('Sur le téléphone du plan', 'grille.rolePlan', g.rolePlan, true) + qChamp('Sur le téléphone de la tête ({nom} : le gardien)', 'grille.roleRegard', g.roleRegard, true)
        + qChamp('Sur chaque téléphone qui a des flèches ({fleches} : ses flèches)', 'grille.roleFleches', g.roleFleches, true) + qChamp('Sur un téléphone sans flèche ({attendre} : la touche)', 'grille.roleRien', g.roleRien, true) : '')]);
    else { apres.push(['Ce qui est écrit sur les dalles', '<p class="q-aide">Les nombres (ou les signes) sur chaque dalle.</p>', 'chiffres']);
      apres.push(['Les règles qui changent avec le temps', qReglesD(g)]); if(g.regles.on) apres.push(['À plusieurs téléphones : la règle et le plan', qRolesD(g)]); }   // V72
    apres.push(['Quand c\'est gagné', qBon(X), 'msg:bon']);
    apres.push([ronde ? 'Quand il est pris' : 'Quand la dalle cède', `<p class="q-aide">${esc(AIDE_FAUX_G)}</p>` + qFaux(X, 'Première possibilité de réponse') + qAutres(X), 'msg:faux']);
  }
  else if(b.id === 'reponse' && X.modele === 'ordre'){   // V69 : par les numéros (comme le code de l'alarme), ou en glissant les vignettes
    const R = X.ordre, Q = X.reponse;
    if(R.sorte === 'puzzle') h += '<p class="q-aide">Un puzzle se gagne tout seul, quand chaque morceau est à sa place : il n’a pas besoin de « La réponse ».</p>';
    else if(b.cache) h += `<p class="q-etat">La case est cachée : le joueur range les cases, puis touche « ${esc(R.verifier)} ». Sa touche et ses messages sont dans « ${esc(E.NOMS.ordre)} ». Ouvre son œil pour qu’il réponde ici, par les numéros des cases ou en rangeant les vignettes.</p>`;   // V70 : pas deux fois les mêmes cases (celles-ci, sans leur stylo)
    else {
      h += qChamp('La question', 'reponse.question', Q.question)
        + `<div class="champ"><span class="lib">Comment le joueur répond</span><div class="seg q-omode">${Object.entries(E.MODES_O).map(([k, t]) => qPuce('omode:' + k, Q.mode === k, esc(t))).join('')}</div></div>`;
      if(Q.mode === 'numeros'){
        h += `<p class="q-aide">${esc(AIDE_NUMEROS_O)}</p>` + qChamp('La bonne réponse (les numéros des cases, dans l’ordre)', 'ordre.code', R.liste.map(e => e.num).join(''))
          + '<p class="q-etat" id="qOCode" hidden></p>'
          + (R.numeros ? '' : '<p class="q-etat">Les numéros sont cachés sur les cases : le joueur ne peut pas les lire. Montre-les avec l’œil de « Les numéros sur les cases ».</p>');
        apres.push(['Les chiffres', '<p class="q-aide">Les chiffres du pavé, ceux qui s’écrivent dans les cases, et les numéros sur les cases à ranger.</p>', 'chiffres']);
      } else h += `<p class="q-aide">${esc(AIDE_VIGNETTES_O[R.sorte] || '')}</p>`;
      apres.push(['La touche', qChamp('Son texte', 'reponse.bouton', Q.bouton), 'touche']);
      apres.push(['Quand c\'est trouvé', qBon(X), 'msg:bon']);
      apres.push(['Une mauvaise réponse', `<p class="q-aide">${esc(AIDE_FAUX)}</p>` + qChamp('Première possibilité de réponse', 'reponse.faux', Q.faux)
        + qChamp('Sous la réponse ({n} : combien sont à leur place ; {t} : combien en tout)', 'ordre.bien', R.bien) + qAutres(X), 'msg:faux']);
    }
  }
  else if(b.id === 'reponse' && X.modele === 'cartes'){   // V47 ; V70 : une réponse par série (ses onglets), puis les messages de toutes
    const VV = qVers(X, 'cartes'), ks = qVi(X, 'cartes'), C = VV[ks].v, kr = VV[ks].kr, Q = ks ? C : X.reponse, bo = bonneO(X), pl = VV.length > 1;
    h += qOnglets(X, 'cartes') + qChamp('La question', kr + 'question', Q.question)
      + `<div class="champ"><span class="lib">La bonne carte</span><div class="q-chips">${C.liste.map(c => qPuce('bonne:' + c.id, bo === c.id, esc(c.nom))).join('')}</div></div>`
      + (bo ? '' : '<p class="q-etat">Choisis la bonne carte : sinon, personne ne peut trouver.</p>');
    apres.push(['La touche', qChamp('Son texte', kr + 'bouton', Q.bouton), 'touche']);
    apres.push(['Quand c\'est trouvé', (pl ? '<p class="q-aide">Quand toutes les réponses désignées sont justes.</p>' : '') + qBon(X), 'msg:bon']);
    if(pl) apres.push(['En attente des autres', `<p class="q-aide">${esc(AIDE_ATTENTE)}</p>` + qAtt(X), 'msg:attente']);
    apres.push(['Une mauvaise réponse', `<p class="q-aide">${esc(AIDE_FAUX)}</p>` + qFaux(X, 'Première possibilité de réponse')
      + (pl ? qChamp('Sous les réponses ({n} : combien sont justes ; {t} : combien en tout)', 'reponse.justes', X.reponse.justes) : '') + qAutres(X), 'msg:faux']);
  }
  else if(b.id === 'reponse' && plan){
    const pret = X.reponse.qui && X.reponse.quand >= 0;
    h += qChamp('La question', 'reponse.question', X.reponse.question) + qChamp('Sous la question', 'reponse.aide', X.reponse.aide);
    apres.push(['Le choix', qChamp('Avant les personnages', 'reponse.libQui', X.reponse.libQui)
      + `<div class="champ"><span class="lib">Le coupable</span><div class="q-chips">${X.personnages.map(pe => qPuce('qui:' + pe.id, X.reponse.qui === pe.id, `<span class="pt" style="background:${pe.couleur}"></span>${esc(pe.nom)}`)).join('')}</div></div>`
      + qChamp('Avant les heures', 'reponse.libQuand', X.reponse.libQuand)
      + `<div class="champ"><span class="lib">À quelle heure</span><div class="q-chips">${X.heures.map((t, k) => qPuce('quand:' + k, X.reponse.quand === k, esc(t))).join('')}</div></div>`
      + (pret ? '' : '<p class="q-etat">Choisis le coupable et l\'heure : sinon, personne ne peut trouver.</p>')]);
    apres.push(['Les touches', qChamp('La touche de la réponse 1 (qui)', 'reponse.bouton', X.reponse.bouton) + qChamp('La touche de la réponse 2 (l’heure)', 'reponse.boutonQuand', X.reponse.boutonQuand), 'touche']);   // V83 : deux réponses, chacune sa touche
    apres.push(['Entre les deux réponses', '<p class="q-aide">Une réponse validée attend l’autre (peut-être sur un autre téléphone) : cette fenêtre, sur le téléphone qui l’a validée.</p>' + qAtt(X), 'msg:attente']);
    apres.push(['Quand c\'est trouvé', qBon(X), 'msg:bon']);   // V42 : chaque message : son texte, puis son allure
    apres.push(['Une mauvaise réponse', `<p class="q-aide">${esc(AIDE_FAUX)}</p>` + qChamp('Le bon coupable, à une autre heure', 'reponse.fauxHeure', X.reponse.fauxHeure) + qChamp('La bonne heure, un autre coupable', 'reponse.fauxQui', X.reponse.fauxQui)
      + qFaux(X, 'Sinon') + qAutres(X), 'msg:faux']);
  }
  else if(b.id === 'reponse'){
    const cl = X.reponse.clavier;   // V47 : en l'écrivant, sur un pavé de chiffres, lettre par lettre
    h += qChamp('La question', 'reponse.question', X.reponse.question)
      + `<div class="champ"><span class="lib">Comment le joueur répond</span><div class="seg q-clavier">${Object.entries(E.CLAVIERS).map(([k, t]) => qPuce('clavier:' + k, cl === k, esc(t))).join('')}</div></div>`
      + (cl === 'chiffres' ? `<p class="q-aide">${esc(AIDE_CHIFFRES)}</p>` : cl === 'lettres' ? `<p class="q-aide">${esc(AIDE_LETTRES)}</p>`
        + `<div class="champ"><span class="lib">Les erreurs permises</span><div class="seg">${[5, 6, 7, 8, 10].map(v => qPuce('essais:' + v, X.reponse.essais === v, String(v))).join('')}</div></div>`
        + qChamp('Sous le mot ({n} : les erreurs qui restent)', 'reponse.reste', X.reponse.reste) : '');
    if(cl !== 'texte') apres.push([cl === 'chiffres' ? 'Les chiffres' : 'Les lettres', `<p class="q-aide">${cl === 'chiffres' ? 'Les chiffres du pavé, et ceux qui s’écrivent dans les cases.' : 'Les lettres du mot, et celles que le joueur touche.'}</p>`, 'chiffres']);   // V47
    if(cl !== 'lettres') apres.push(['La touche', qChamp('Son texte', 'reponse.bouton', X.reponse.bouton), 'touche']);
    apres.push([cl === 'chiffres' ? 'Le code' : cl === 'lettres' ? 'Le mot à deviner' : 'Les bonnes réponses', `<div class="champ"><span class="lib">${cl === 'chiffres' ? 'En chiffres (la première donne le nombre de cases)' : cl === 'lettres' ? 'La première est le mot à deviner' : 'Sans compter les accents ni les majuscules'}</span>${qListe(X.reponse.acceptes, 'reponse.acceptes', 'acc')}<button type="button" class="petit" data-a="acc+">＋ Une bonne réponse</button></div>`
      + `<p class="q-etat" id="qSansRep"${X.reponse.acceptes.some(s => s.trim()) ? ' hidden' : ''}>Aucune bonne réponse : personne ne peut trouver.</p>`]);
    apres.push(['Quand c\'est trouvé', qBon(X), 'msg:bon']);   // V42
    apres.push(['Une mauvaise réponse', `<p class="q-aide">${esc(AIDE_FAUX)}</p>` + qFaux(X, 'Première possibilité de réponse') + qAutres(X), 'msg:faux']);
  }
  else if(b.id === 'pieges'){   // V73 : les pièges de cette énigme : chacun allumé ou non, ses réglages, son message
    const P = X.pieges, so = E.sorteP(X), L = Object.entries(E.PIEGES).filter(([k, d]) => d.pour.includes(so));
    h += `<p class="q-aide">${esc(AIDE_PIEGES)}</p>`;
    if(b.cache) h += '<p class="q-etat">La case est cachée : les pièges ne jouent pas. Ouvre son œil pour qu’ils jouent.</p>';
    if(!L.length) h += `<p class="q-etat">${esc(PAS_DE_PIEGE[so] || PAS_DE_PIEGE.autre)}</p>`;
    L.forEach(([k, d], i) => { const z = P[k];
      let x = `<p class="q-aide">${esc(d.aide)}</p>` + ligneOeil('Ce piège joue', z.on, 'pg:' + k, 'ce piège');
      if(z.on){ Object.keys(d.p).filter(q => !d.seul || !d.seul[q] || d.seul[q].includes(so)).forEach(q => { x += `<div class="champ"><span class="lib">${esc(E.PIEGES_P[q])}</span><div class="seg q-pgp">${CHOIX_P[q].filter(v => v >= d.p[q][1] && v <= d.p[q][2]).map(v => qPuce('pgp:' + k + '.' + q + ':' + v, z[q] === v, String(v))).join('')}</div></div>`; });
        if(k === 'pluriel'){ const w = pieDanger(X); if(w) x += `<p class="q-etat">${esc(w)}</p>`; }
        x += qChamp('Le message quand il se déclenche', 'pieges.' + k + '.message', z.message, true); }
      apres.push(['Piège ' + (i + 1) + ' : ' + E.nomP(d, so), x]); });
    if(L.length){ apres.push(['L’annonce', `<p class="q-aide">${esc(AIDE_ANNONCE_P)}</p>` + fenOuvre('pieges', 'L’annonce des pièges', P.annonce)]);   // V101 (Luc : « tu avais fait la touche fenêtre sur d'autres éléments. Je veux que tu le fasses ») : une fenêtre
      apres.push(['Quand un piège se déclenche', `<p class="q-aide">${esc(AIDE_PIEGE_F)}</p>` + fenOuvre('piege', 'Quand un piège se déclenche')]); }
  }
  else if(b.id === 'indices'){ const V = X.vote || {}, F = X.fenP || {};
    /* V97 (Luc : « dans le chapitre 9, Les indices, il me faut deux onglets : le premier, pour celui qui demande l'indice […] le second, pour les autres, qui doivent répondre à la demande »
       ; « quand je clique sur Indice 1, directement Fond, Images, Titres, Textes ») : chaque onglet ouvre sa fenêtre, faite comme une page */
    const T = (cle, k, nom, t) => `<button type="button" role="tab" class="dos" data-a="fenp:${cle}:${k}"${t && t.trim() ? ` title="${esc(t.length > 80 ? t.slice(0, 78) + '…' : t)}"` : ''}>${esc(nom)}</button>`;
    h += `<p class="q-aide">${esc(AIDE_FENP)}</p><div class="onglets-dos q-fenp" role="tablist" aria-label="La demande d’un indice">` + T('demande', 0, 'Celui qui demande', V.attente) + T('autres', 0, 'Les autres', V.question) + T('refus', 0, 'Si quelqu’un dit non', V.refus) + '</div>'
      + qTitre('Les indices') + `<div class="onglets-dos q-fenp q-inds" role="tablist" aria-label="Les indices">` + X.indices.map((t, k) => T('indice', k, 'Indice ' + (k + 1), t)).join('')
      + `<button type="button" class="dos ajout" data-a="fenp+:0" aria-label="Un indice de plus">${X.indices.length ? '＋' : '＋ Ajouter'}</button></div>`;
    apres.push(['La touche', `<p class="q-aide">${esc(AIDE_ZONE_I)}</p>` + `<div class="onglets-dos q-fenp" role="tablist" aria-label="La touche"><button type="button" role="tab" class="dos" data-a="tind:0">${esc(X.indiceBouton || 'Un indice ?')}</button></div>`]); }   // V101 (Luc : « il faut juste une touche ») : une touche de la page   // V98 : la zone de la touche « Un indice ? » (son fond, ses textes, ses images…)
  if(b.id === 'etat' && X.astuces) h += qChamp('Un pion choisi ({nom})', 'astuces.choisi', X.astuces.choisi, true) + qChamp('Personne n’est placé ({heure})', 'astuces.personne', X.astuces.personne, true) + qChamp('Un trajet impossible ({nom}, {trajet})', 'astuces.impossible', X.astuces.impossible, true) + qChamp('Ils se croisent ({heure}, {noms}, {lieu})', 'astuces.croise', X.astuces.croise, true);   // V102 : les phrases d'état du plan
  if(b.id === 'reponse' && X.astuces) apres.push(['Les mots de la fin', qChamp('Une réponse donnée, quand d’autres manquent', 'astuces.enregistre', X.astuces.enregistre) + qChamp('La touche pour rejouer (quand il n’y a pas de suite)', 'astuces.rejouer', X.astuces.rejouer), 'mots']);   // V102 : « ✓ Réponse enregistrée », « Rejouer »
  if(b.id === 'reponse' && ['grille', 'plan', 'ordre'].includes(X.modele) && X.astuces){ const k = X.modele === 'plan' ? 'pion' : X.modele === 'ordre' ? 'glisse' : 'mur';   // V101 : les petits messages du jeu (avant : écrits dans le moteur)
    apres.push(['Les petits messages du jeu', `<p class="q-aide">${esc(AIDE_ASTUCE)}</p>` + qChamp({mur: 'Contre un mur', pion: 'Quand aucun pion n’est choisi', glisse: 'Pour glisser une vignette'}[k], 'astuces.' + k, X.astuces[k], true) + fenOuvre('astuce', 'Les petits messages du jeu', X.astuces[k])]); }
  if(b.id !== 'indices' && b.id !== 'pieges' && (eb || p.sousDe) && !b.cache) apres.push(['La zone', `<p class="q-aide">${esc(AIDE_ZONE)}</p>` + zoneOuvre(b.id, 'Fond, textes, images')]);   // V98 : chaque bloc : sa zone
  const partieT = ([t, x, part]) => part && part.indexOf('msg:') === 0 ? qMsgPart(X, part.slice(4), t, x, eb)   // V62 : un message
    : !part || !ZC || ZC.seuls.has(part) ? qTitre(t) + x : ztTitre(t, 'p|' + eb.id + '|' + part, qPartie(eb, part, 'q')) + x;   // une partie (les chiffres, les touches…) : ses outils au bout de son titre
  const rp = b.id === 'reponse' && X.modele === 'simple' ? qRepPlus(X) : '';   // V86 : « Ajouter une réponse »
  if(!eb) return h + apres.map(partieT).join('') + rp;
  const m = mise(p, format, eb.id);
  h += apres.map(partieT).join('') + rp;   // V40 : chaque partie : son contenu ; V62 : son allure au bout de sa case, ou de son titre
  if(sansBlocQ(p, b.id)) return h;   // V101 : l'annonce des pièges est une fenêtre ; « Un indice ? », une touche de la page : pas de bloc
  return h + qPlace(eb, 'q', b.id, vu, b.cache, () => qAllure(eb, m, 'q'));   // le bloc (V62 : l'allure de tout le bloc, au bout de « Le bloc »)
}
const AIDE_ZONE_I = 'La touche « Un indice ? » est une touche de la page : touche-la pour la régler (son texte, son cadre, une image) ; glisse-la où tu veux.';   // V101
const AIDE_ZONE = 'La zone du bloc, faite comme une page : un fond, des textes, une photo, une vidéo, derrière ce que montre le bloc.';
const qTitre = t => `<p class="q-partie-t">${esc(t)}</p>`;   // V40 : une partie du bloc (la question, les chiffres, la touche…)
const qTitreOeil = (t, oeil, k) => `<p class="q-partie-t t-oeil"${k ? ` data-tp="${k}"` : ''}><span>${esc(t)}</span>${oeil}</p>`;   // V58 : le titre, puis son œil (sans « Sur la page », « Sur la carte »)
/* V54 (Luc : « Ça n'a pas de sens de marquer 2 fois le même mot ») : partout, sous le titre d'une partie, l'étiquette qui redit ce titre est retirée */
const motsDe = t => String(t || '').toLowerCase().replace(/[^a-z0-9àâäçéèêëîïôöùûüÿœæ]+/gi, ' ').trim();
function epurer(){
  document.querySelectorAll('.q-partie-t').forEach(t => { let n = t.nextElementSibling; while(n && n.classList.contains('zt-o')) n = n.nextElementSibling; if(!n) return;   // V62 : sans ses outils
    const l = n.matches('.champ') ? n.querySelector(':scope > .lib') : n.matches('.oui-non') ? n.querySelector(':scope > span') : null;
    if(!l || l.classList.contains('lib-double') || motsDe(l.textContent) !== motsDe(t.textContent)) return;
    l.classList.add('lib-double'); const c = n.querySelector('input,textarea'); if(c && !c.getAttribute('aria-label')) c.setAttribute('aria-label', t.textContent.trim()); });
}
let tEpurer = 0;
if(window.MutationObserver) new MutationObserver(() => { cancelAnimationFrame(tEpurer); tEpurer = requestAnimationFrame(() => { epurer(); compacter(); aidesAuSurvol(); }); }).observe(document.body, {childList: true, subtree: true});   // V56 : compacter ; V57 : les aides au survol
/* V57 (Luc, 08/12 : « les petites pastilles sous les titres […] je voudrais que ce texte-là apparaisse que quand je mets la flèche sur le mot étiquette. Pour que comme ça soit pas écœurant
   d'informations ») : dans la colonne de droite, une explication en gris se range dans le titre qu'elle explique (son titre, sa case, son bloc) ; elle se lit dans une bulle, au survol de ce titre
   (au toucher sur le téléphone) */
function titreAide(a){
  let p = a.previousElementSibling;
  while(p && (p.classList.contains('a-rangee') || p.matches('.lib-double, .zt-o'))) p = p.previousElementSibling;   // V62 : les outils (cachés) d'un titre
  if(p){
    if(p.matches('.q-partie-t, .lib, .lib-to, .cph-sbt')) return p;
    if(p.matches('.champ, .oui-non, .ligne-coul, .ligne-voix')) return p.querySelector(':scope > .lib:not(.lib-double), :scope > span:not(.lib-double)');
    return null;
  }
  const par = a.parentElement; if(!par) return null;
  if(par.matches('.champ, .q-meneur')) return par.querySelector(':scope > .lib');
  if(par.matches('.q-dos')){ const l = par.closest('.q-ligne'); return l ? l.querySelector(':scope > .q-btn .q-nom') : null; }
  return null;
}
function aidesAuSurvol(){
  const C = $('panneau'); if(!C) return;
  C.querySelectorAll('.q-aide:not(.a-rangee)').forEach(a => {
    if(!a.textContent.trim() || a.closest('.g-pb')) return;
    const t = titreAide(a); if(!t) return;
    t.classList.add('a-aide'); t._aide = a; a.classList.add('a-rangee');
  });
  C.querySelectorAll('.a-aide').forEach(t => { if(t._aide && t._aide.isConnected) t.dataset.aide = t._aide.textContent.trim(); });
}
const bulleAide = document.createElement('div'); bulleAide.id = 'bulleTitre'; bulleAide.setAttribute('role', 'tooltip'); bulleAide.hidden = true; document.body.appendChild(bulleAide);
let aideDe = null;
function montrerBulle(t){
  if(!t || !t.dataset.aide || aideOn) return;   // en mode « ? », l'aide de l'atelier a déjà sa bulle
  aideDe = t; bulleAide.textContent = t.dataset.aide; bulleAide.hidden = false;
  const r = t.getBoundingClientRect(), w = Math.min(300, innerWidth - 16), x = Math.max(8, Math.min(r.left, innerWidth - w - 8));
  bulleAide.style.width = w + 'px'; bulleAide.style.left = x + 'px';
  const h = bulleAide.offsetHeight, bas = r.bottom + 6 + h < innerHeight - 8;
  bulleAide.style.top = (bas ? r.bottom + 6 : Math.max(8, r.top - 6 - h)) + 'px';
}
function cacherBulle(){ aideDe = null; bulleAide.hidden = true; }
document.addEventListener('mouseover', e => { const t = e.target.closest && e.target.closest('#panneau .a-aide'); if(t){ if(t !== aideDe) montrerBulle(t); } else if(aideDe) cacherBulle(); });
document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('#panneau .a-aide'); if(t) montrerBulle(t); else if(aideDe) cacherBulle(); });
document.addEventListener('pointerdown', e => {   // au toucher : le titre montre son aide (une 2e fois, la cache) ; ailleurs, elle se cache
  const t = e.target.closest && e.target.closest('#panneau .a-aide');
  if(e.pointerType !== 'mouse' && t && !t.closest('button')){ if(aideDe === t) cacherBulle(); else montrerBulle(t); return; }
  if(aideDe && !(t && t === aideDe)) cacherBulle();
}, true);
if($('panneau')) $('panneau').addEventListener('scroll', () => { if(aideDe) cacherBulle(); }, {passive: true});
// V43 (Luc : « là où il y a la photo, si on n'a pas encore généré la photo […] on pourrait écrire ce qu'on voudrait faire de la photo […] soit tout seul, soit à l'aide de l'IA »)
const AIDE_MONTRER = 'La photo n’est pas encore faite : écris ce qu’elle doit montrer (le lieu, le moment, la lumière, ce qui doit se voir au milieu ; une photo couchée, 16:9). Ce texte se lit dans la case vide de l’aperçu ; il servira à la demander à ChatGPT.';
const qMontrer = (lib, k, v) => qChamp(lib, k, v, true) + `<p class="q-aide">${esc(AIDE_MONTRER)}</p>`;
/* V42 (Luc, 06/12 : « avoir la possibilité de mettre un son aussi si besoin est la vibration, mais on peut mettre un message sonore […] la réponse,
   on pourrait avoir plusieurs fonds différents et avec un texte différent. Encore une fois, la possibilité de gérer la mise en page ») :
   chaque message de l'énigme : son texte, puis son allure (son fond, une image, ses lettres, sa place, son son ou sa voix, la vibration) */
const AIDE_BON = 'Ce qui s’affiche quand le joueur trouve : un titre, l’explication, puis la touche pour continuer. Le stylo ✎ du titre « Quand c’est trouvé » : son fond, une image, une vidéo, une musique, sa place ; dans l’écran du centre, on la glisse.';   // V86
const AIDE_VOTE = 'À plusieurs, il faut l’accord de tous : sur chaque téléphone, la question s’ouvre avec « Oui » et « Non » ; l’indice vient quand tous ont dit oui, et il ne vient pas si quelqu’un dit non. Sur un seul téléphone pour tous : une seule réponse. Seul, l’indice vient tout de suite.';   // V65
const AIDE_INDICE = 'L’indice s’ouvre en grand, pour tous en même temps ; après « C’est noté », il se range en bas de son bloc.';   // V65
const AIDE_FAUX = 'Ce qui s’affiche quand le joueur se trompe, jusqu’à ce qu’il touche l’écran. À chaque nouvelle erreur, la possibilité suivante, dans l’ordre, chacune avec son fond. Le stylo ✎ du titre : son fond, une image, sa place ; dans l’écran du centre, on la glisse.';   // V86
const PLACES_MSG = [['haut', 'En haut'], ['milieu', 'Au milieu'], ['bas', 'En bas']];
const SONS_MSG = [['aucun', 'Aucun'], ['petit', 'Un petit son'], ['voix', 'Une voix qui le lit']];
const qFaux = (X, lib) => X.fenP && X.fenP.faux ? `<p class="q-aide">${esc(lib)} : son texte s’écrit dans sa fenêtre (« La fenêtre », ci-dessous).</p>` : qChamp(lib, 'reponse.faux', X.reponse.faux);   // V97
const AIDE_BON_F = 'Le titre, l’explication et la touche « Continuer » s’écrivent dans sa fenêtre (« La fenêtre », ci-dessous), comme sur une page.';
const AIDE_FENP = 'Chaque fenêtre se fait comme une page : touche son onglet, la colonne montre son fond, ses titres, ses textes, ses images, ses vidéos, ses touches, son son ; dans l’écran du centre, glisse la fenêtre ou ce qu’il y a dedans.';
const qAtt = X => X.fenP && X.fenP.attente ? '' : qChamp('Son titre', 'reponse.attenteTitre', X.reponse.attenteTitre) + qChamp('Le message', 'reponse.attente', X.reponse.attente, true) + qChamp('Sa touche', 'reponse.attenteBouton', X.reponse.attenteBouton);   // V97 : dans sa fenêtre
const qBon = X => `<p class="q-aide">${esc(X.fenP && X.fenP.bon ? AIDE_BON_F : AIDE_BON)}</p>` + (X.fenP && X.fenP.bon ? '' : qChamp('Le titre', 'reponse.gagneTitre', X.reponse.gagneTitre) + qChamp('L\'explication', 'reponse.gagneTexte', X.reponse.gagneTexte, true)
  + qChamp('Sa touche', 'reponse.continuer', X.reponse.continuer))   // V97 : le titre, l'explication, la touche sont dans sa fenêtre
  + qChamp('En attente de la validation des autres joueurs', 'reponse.attendre', X.reponse.attendre)   /* V86 (Luc : « cette touche se transforme avec un nouveau fond, une nouvelle écriture, un nouveau texte […] cette nouvelle phrase, il faut la mettre sous le texte message d'attente de la validation des autres joueurs ») */
  + `<p class="q-aide">À plusieurs téléphones, « ${esc(X.reponse.continuer || 'Continuer')} » attend que tous l’aient touchée : la touche montre alors ce texte. Le stylo : son allure.</p>`;   // V86 : plus « Juste après » (Luc : « n'a aucun intérêt »)
/* V74 (Luc, 09/12 : « quand on a réussi l'énigme […] On a une petite fenêtre pop-up, mais juste après, il faudrait la possibilité d'un tableau où on voit par exemple […] la porte
   qui s'ouvre ») : sous « Quand c'est trouvé » : la page qui vient juste après ; « ＋ Un tableau juste après la victoire » : un tableau neuf, juste après cette énigme, qui se ferme
   tout seul au bout de 5 s (sa Chronologie : « Transition finale ») ; son fond est à choisir : une image, ou une vidéo (jouée une fois) */
function qApres(){
  const j = jeuCourant(), p = pageCourante(); if(!j || !p || !j.pages.includes(p)) return '';
  const s = j.pages[j.pages.indexOf(p) + 1], fa = s && finA(s);
  return `<div class="champ q-apres"><span class="lib">Juste après</span>`
    + (s ? `<p class="q-etat">« ${esc(s.nom || 'Sans nom')} »${!s.type ? ' : un tableau' + (fa ? ', qui se ferme tout seul à ' + sec(fa) : '') : ''}.</p>` : '<p class="q-etat">La fin du jeu.</p>')
    + `<div class="q-boutons">${s ? '<button type="button" class="petit" data-a="apresvoir">Voir cette page ›</button>' : ''}${fa ? '' : '<button type="button" class="petit" data-a="apres+">＋ Un tableau juste après la victoire</button>'}</div></div>`;
}
function tableauApres(p){   // V74
  const j = jeuCourant(); if(!j || !j.pages.includes(p)) return null;
  const t = pageVide('Après « ' + (p.nom || 'l’énigme') + ' »'); t.fin = {a: 5}; t.transition = {type: 'fondu', duree: 1.5};
  t.fonds[0].montrer = 'Ce qu’on voit juste après la victoire (par exemple, la porte qui s’ouvre) : une image, ou une vidéo de 5 s';
  j.pages.splice(j.pages.indexOf(p) + 1, 0, t); sel.page = t.id; sel.el = null; famille = 'chrono'; chrOuvert = '#fin';
  changer(true); rendreCote(); choisirOnglet('page'); return t;
}   // V62 : son allure au bout de son titre (qMsgPart)
const ORDINAUX = ['Première', 'Seconde', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième', 'Dixième'];
/* V86 (Luc : « quand on clique plus une autre version, il faut marquer […] première possibilité de réponse, puis […] seconde possibilité de réponse […] et il faut après la touche supprimer […]
   si on en ouvre 4 ou 5 […] Le principe […] il faut le mettre pour toutes les énigmes ») : chaque autre version : son rang, sa case, son fond, et « Supprimer » */
const qAutres = X => `<div class="champ q-autres">`
  + X.reponse.fauxAutres.map((v, i) => { const lib = (ORDINAUX[i + 1] || (i + 2) + 'e') + ' possibilité de réponse', z = ztCase('reponse.fauxAutres.' + i + '.texte', `<textarea rows="1" class="t1" data-k="reponse.fauxAutres.${i}.texte" autocomplete="off" aria-label="${esc(lib)}">${esc(v.texte)}</textarea>`, lib);
      return `<div class="q-version"><span class="lib">${esc(lib)}</span><div class="q-item">${z.l}</div>`
    + `<div class="q-v-outils">${ddCoul('Son fond', c => 'fvfond:' + i + ':' + c, v.fond, FONDS_CADRE, 'fond')}<button type="button" class="petit q-suppr" data-a="fv-:${i}">Supprimer</button></div></div>` + z.o; }).join('')
  + '<button type="button" class="petit" data-a="fv+">＋ Une autre possibilité de réponse</button></div>';
function qMsg(X, k, o){   // V42 : l'allure d'un message : k = 'bon' (quand c'est trouvé) ou 'faux' (une mauvaise réponse) ; V56 : une ligne d'outils, des listes
  // V96 : o.fen : son fond et son son sont dans « La fenêtre » (ses onglets Fond et Son : msgFond, msgSon) ; au bout du stylo, ses lettres et sa place
  o = o || {}; const M = X.messages[k], a = v => 'msg:' + k + '|' + v, gras = M.gras === null ? k === 'bon' : M.gras;
  const A = (o, v) => a({gras: 'gras|', ital: 'italique|', soul: 'souligne|', scoul: 'souligneCouleur|', barre: 'barre|', police: 'pol|', encre: 'couleur|', fond: 'fond|'}[o] + (v || ''));
  return `<div class="q-pres q-msg">`
    + outilsT({A, gras, ital: !!M.italique, soul: M.souligne || '', scoul: M.souligneCouleur || '', scouls: ENCRES, barre: !!M.barre, police: M.police || '', pol0: 'D’origine',
        tailles: {A: c => a('taille|' + c), v: M.taille, L: [['petite', 'Petite'], ['moyenne', 'Moyenne'], ['grande', 'Grande']], titre: 'La taille des lettres'},
        encre: M.couleur || '', encres: ENCRES, fond: o.fen ? undefined : M.image ? '' : M.fond, fonds: o.fen ? null : FONDS_CADRE, fondTitre: 'Son fond'})
    + (o.fen ? '' : msgFond(X, k) + msgSon(X, k, true))
    + `<div class="oui-non"><span>Sa place</span><div class="seg">${PLACES_MSG.map(([c, t]) => qPuce(a('place|' + c), M.place === c, t)).join('')}</div></div>`
    + (o.fen ? '' : msgSon(X, k, false))
    + `<p class="q-aide">Dans l’écran du centre, glisse la fenêtre, ou dedans son titre, son texte, sa touche.</p>`   // V86
    + `<div class="rangee"><button type="button" class="petit" data-a="msgvoir:${k}">▶ Voir ce message</button>${M.pos || Object.keys(M.parts || {}).length ? `<button type="button" class="petit" data-a="msgcentre:${k}">⊙ Remettre au centre</button>` : ''}</div></div>`;
}
function msgFond(X, k){ const M = X.messages[k];   // V96 : l'image et la vidéo d'un message (dans son stylo, ou dans l'onglet Fond de « La fenêtre »)
  return '<div class="msg-medias">' + casePh({act: 'msgimg:' + k, im: M.image, sorte: 'image', ouvert: qPhoto === 'msg:' + k, lib: 'Une image derrière', aide: 'Une image derrière le message, à la place de son fond (facultative).',
        idee: {attr: `data-k="messages.${k}.idee"`, v: M.idee}, sans: 'msgsans:' + k, galerie: qGalerie('msg:' + k, M.image)})
    + casePh({act: 'msgvid:' + k, im: M.video, sorte: 'video', ouvert: qPhoto === 'msgv:' + k, lib: 'Une vidéo', aide: 'Une vidéo en haut de la fenêtre : elle tourne en boucle, muette (facultative).',
        sans: 'msgvsans:' + k, galerie: qGalerie('msgv:' + k, M.video, '', 'video')}) + '</div>';   // V83 (Luc : « On peut même lui mettre une vidéo ») ; l'image et la vidéo côte à côte
}
function msgSon(X, k, mus){ const M = X.messages[k], a = v => 'msg:' + k + '|' + v;   // V96 : mus : sa musique ; sinon le son à l'ouverture, la voix qui le lit, le vibreur
  if(mus) return ddSon('mm:' + k, {v: M.musique || '', lib: 'Une musique, tant qu’elle est ouverte', ecrire: v => { M.musique = v || ''; }, apres: () => { changer(false); }});   // V83 : « on peut lui faire une musique »
  return `<div class="oui-non"><span>Le son</span><div class="seg">${SONS_MSG.map(([c, t]) => qPuce(a('son|' + c), M.son === c, t)).join('')}</div></div>`
    + (M.son === 'voix' ? ddVoix('m:' + k, {t: M.timbre || '', def: 'femme', sons: false, lib: 'La voix qui le lit', texte: () => { if(k === 'vote') return (X.vote || {}).question || ''; if(k === 'indice') return X.indices.find(t => t.trim()) || ''; if(k !== 'bon') return X.reponse.faux || ''; const T = String(X.reponse.gagneTitre || '').trim(), E = X.reponse.gagneTexte || ''; return T && E ? T + (/[.!?…]$/.test(T) ? ' ' : '. ') + E : T || E; },
        ecrire: t => { M.timbre = t || M.timbre; }}) : '')   // V63 : la liste des voix (toucher une voix lit le message)
    + `<div class="oui-non"><span>Le téléphone vibre</span><div class="seg">${qPuce(a('vibrer|1'), M.vibrer, 'Oui')}${qPuce(a('vibrer|0'), !M.vibrer, 'Non')}</div></div>`;
}
const voirMsg = (k, i) => setTimeout(() => { const m = M(); if(m && m.message){ msgVu = k + '|' + (i || 0); m.message(k, i || 0); } }, 280);   // V42 : dans l'aperçu
const qMsgPart = (X, k, t, x, eb) => { if(X.fenP && X.fenP[k]) return `<div class="q-msgpart" data-msg="${k}">` + qTitre(t) + x   // V97 : sa fenêtre, faite comme une page
    + `<div class="onglets-dos q-fenp" role="tablist" aria-label="${esc(t)}"><button type="button" role="tab" class="dos" data-a="fenp:${k}:0">La fenêtre</button></div></div>`;
  const f = /^(bon|faux|attente)$/.test(k) && X.fenetres && X.fenetres[k];   // V96 : son contenu, puis « La fenêtre » (son fond, ce qu'on y pose, son son)
  return `<div class="q-msgpart" data-msg="${k}">` + ztTitre(t, 'm|' + (eb ? eb.id : 'q') + '|' + k, qMsg(X, k, {fen: !!f})) + x
    + (f ? qTitre('La fenêtre') + fenUI(k, X.fenetres[k], {msg: k, taille: true}) : '') + '</div>'; };   // V62 : un message : son allure au bout de son titre ; l'aperçu le montre
/* ---------- V97 (Luc, 11/12 : « je suis de nouveau limité […] je veux que ce soit complètement modulable, comme on l'a toujours dit, avec les présentations qu'on a faites
   sur toutes les autres zones […] Indice 1, et tout de suite les onglets Fond, Images, Titres, Textes […] cette fenêtre doit avoir toutes les mêmes fonctions que les tableaux ») :
   une fenêtre de l'énigme (X.fenP, faite une fois par Enigmes.fenPNeuve) se fait exactement comme une page : quand elle est ouverte, pageCourante() la rend, la colonne de droite
   montre ses familles (Fond, Titres, Textes, Images, Vidéos, Touches, Son) et l'aperçu la montre, posée sur la page de l'énigme (sa boîte se glisse et s'agrandit) ---------- */
let FENW = null;   // la fenêtre ouverte : {pid : la page de l'énigme, cle : demande, autres, bon, faux, attente ou indice, k : le rang de l'indice}
const NOMS_FENP = {pieges: 'L’annonce des pièges', piege: 'Quand un piège se déclenche', astuce: 'Les petits messages du jeu', demande: 'Celui qui demande un indice', autres: 'Les autres (la demande d’un indice)', refus: 'Si quelqu’un dit non', bon: 'Quand c’est trouvé', faux: 'Une mauvaise réponse', attente: 'Pour celui qui a répondu (en attente)', pasrep: 'Pour ceux qui n’ont pas répondu'};
function fenWDe(f){ const j = jeuCourant(), p = j && f && trouver(toutes(j), f.pid); if(!p) return null;
  if(f.cle === 'pf') return estPerso(j) ? ((parcoursDe().fenetres || {})[f.k] || null) : null;   // V103 : une fenêtre du parcours
  if(f.cle === 'sous') return sousPage(p, f.k);   // V98 : une énigme rajoutée d'une autre sorte : faite comme une énigme
  const XQ = f.sq != null ? ((((p.enigme || {}).plus || {}).reponses || [])[f.sq] || {}).enq : p.enigme;   // V99 : une fenêtre (une zone) de l'Énigme 2 : la sienne
  if(f.cle === 'envoi'){ const env = f.el ? (trouver(p.elements || [], f.el) || {}).envoi : XQ && XQ.envoi; return env && env.fenP || null; }   // V97 : la vidéo reçue
  const F = XQ && XQ.fenP; if(!F) return null; return (f.cle === 'indice' ? (F.indices || [])[f.k] : f.cle === 'zone' ? (F.zones || {})[f.k] : F[f.cle]) || null; }
const fenNom = f => f.cle === 'pf' ? (window.Parcours ? Parcours.NOMS_FEN[f.k] : '') || 'La fenêtre' : f.cle === 'sous' ? (() => { const p = pageReelle(), X = p && p.enigme, r = X && X.plus.reponses[f.k], E = QE(); return 'Énigme ' + (X ? sousRang(X, f.k) : 2) + ' : ' + ((E && r && E.TYPES_ENQ[r.type]) || '').toLowerCase(); })() : f.cle === 'indice' ? 'Indice ' + (f.k + 1) : f.cle === 'envoi' ? 'La vidéo reçue' : f.cle === 'zone' ? zoneNom(f.k) : NOMS_FENP[f.cle] || 'La fenêtre';
/* V98 (Luc : « pour le bloc Un indice, je veux la possibilité de mettre un fond, un texte, une photo, une vidéo, comme partout ») : la zone d'un bloc de l'énigme (X.fenP.zones[bloc]) se fait
   comme une fenêtre : ses familles ; elle est à la place de son bloc (sa place et sa taille se règlent sur la page, « Le bloc ») ; celle des indices porte la touche « Un indice ? » */
const zoneVue = m => { const l = Math.min(100, Math.max(8, +m.l || 90)), h = Math.min(100, Math.max(5, +m.h || 15)); return {x: (100 - l)/2, y: (100 - h)/2, l, h}; };
/* V98 (Luc : « je veux tous les types de réponse ») : une énigme rajoutée (Énigme 2, 3…) d'une autre sorte (à remettre dans l'ordre, un plateau…) est une énigme entière (r.enq) :
   « Ouvrir l'énigme 2 » la fait comme une page énigme (ses chapitres, son aperçu), puis « ↩ L'énigme 1 » */
function allerEnq(v){   // V98 : un onglet Énigme 1, Énigme 2… ; ＋ : une énigme de plus
  const R = pageReelle(); if(!R || R.type !== 'enigme') return;
  if(FENW){ FENW = null; cleCalques = ''; }
  if(v === 'plus'){ const n = R.enigme.plus.reponses.length; ajouterRep(R, true); if(R.enigme.plus.reponses.length === n) return; v = String(n); }
  if(+v < 0){ qPage = R.id; qOuvert = 'enigmes'; rendrePanneau(); appliquer(); return; }
  ouvrirFenP('sous', +v);
}
function sousApres(w, R){   // V98 : une énigme rajoutée, choisie dans la liste : son tronc commun (le titre, la photo, le texte…) caché, c'est celui de la page ; sa sorte de réponse en découle
  const X = w.enigme, r = R && R.enigme.plus.reponses[w.sousI]; if(!X || !r) return;
  X.blocs.forEach(b => { if(Q_TRONC.includes(b.id)) b.cache = true; });
  r.type = X.modele === 'grille' ? (X.grille && X.grille.sorte === 'ronde' ? 'ronde' : 'dalles') : X.modele === 'simple' ? (X.reponse.clavier === 'chiffres' ? 'chiffres' : X.reponse.clavier === 'lettres' ? 'lettres' : 'texte') : X.modele;
}
function sousPage(p, i){ const R = () => ((p.enigme || {}).plus || {}).reponses || [], r = R()[i]; if(!r || !r.enq) return null;
  const w = {id: p.id + '~e' + i, type: 'enigme', nom: p.nom || '', elements: [], mises: {tel: {}, pc: {}}, fonds: p.fonds, sousDe: p.id, sousI: i};
  Object.defineProperty(w, 'enigme', {enumerable: true, get: () => { const z = R()[i]; return z && z.enq; }, set: v => { const z = R()[i]; if(z) z.enq = v; }});
  return w; }
const sousRang = (X, i) => ((X.plus || {}).reponses || []).filter((r, k) => r.enigme && k <= i).length + 1;   // Énigme 2, 3…
function zoneNom(b){ const p = pageReelle(), X = p && p.enigme, E = QE(); if(b === 'indices') return 'La zone « ' + ((X && X.indiceBouton) || 'Un indice ?') + ' »'; return 'La zone : ' + ((E && E.NOMS && E.NOMS[b]) || b).replace(/^L(e|a|es) /, m => m.toLowerCase()); }
function assurerZone(p, b){ const E = QE(), X = p && p.enigme; if(!E || !E.zoneNeuve || !X || !X.blocs.some(z => z.id === b)) return false;
  if(!X.fenP) X.fenP = {}; if(!X.fenP.zones) X.fenP.zones = {}; if(X.fenP.zones[b]) return true;
  const eb = elBloc(p, b), al = b === 'indices' && eb && eb.zones ? eb.zones.indiceBouton : null;   // l'allure qu'avait la touche « Un indice ? »
  X.fenP.zones[b] = E.zoneNeuve(X, b, al); p.enigme = E.normaliser(X); return true; }
const zoneOuvre = (b, t) => `<div class="onglets-dos q-fenp q-zone-o" role="tablist" aria-label="La zone du bloc"><button type="button" role="tab" class="dos" data-a="fenp:zone:${esc(b)}">${esc(t)}</button></div>`;
function assurerEnvoiFen(p, el){   // la fenêtre de la vidéo reçue, faite une fois d'après « La fenêtre » d'avant
  const E = QE(); if(!E || !E.fenPEnvoi) return false;
  if(el){ const e = trouver(p.elements || [], el); if(!e) return false; e.envoi = E.normEnvoi(e.envoi); if(!e.envoi.fenP) e.envoi.fenP = E.fenPEnvoi(e.envoi, e.image); return true; }
  const X = p.enigme; if(!X) return false; X.envoi = E.normEnvoi(X.envoi); if(!X.envoi.fenP) X.envoi.fenP = E.fenPEnvoi(X.envoi, (X.video || {}).video || ''); return true;
}
const fenCles = X => ['demande', 'autres', 'refus', 'indices'].concat(X.reponse ? ['bon', 'faux', 'pasrep', 'attente'] : []);   // V98 : « Pour celui qui a répondu » (En attente) : toutes les énigmes
function assurerFenP(p, cles){   // les fenêtres de l'énigme, faites une fois d'après ce qu'il y avait avant (en mémoire ; gardées au prochain changement)
  const E = QE(), X = p && p.enigme; if(!E || !E.fenPNeuve || !X || p.type !== 'enigme') return false;
  let neuf = !X.fenP; if(neuf) X.fenP = {}; if(!Array.isArray(X.fenP.indices)){ X.fenP.indices = []; neuf = true; }
  cles.forEach(c => { if(c === 'indices'){ X.indices.forEach((t, k) => { if(!X.fenP.indices[k]){ X.fenP.indices[k] = E.fenPNeuve(X, 'indice', k); neuf = true; } }); if(X.fenP.indices.length > X.indices.length){ X.fenP.indices.length = X.indices.length; neuf = true; } }
    else if(!X.fenP[c]){ X.fenP[c] = E.fenPNeuve(X, c, 0); neuf = true; } });
  if(neuf) p.enigme = E.normaliser(X);
  return neuf;
}
function ouvrirFenP(cle, k, el){
  const SQ = FENW && FENW.cle === 'sous' && cle !== 'sous' ? FENW.k : null, SQQ = SQ != null ? FENW.q : '';   // V99 : dans l'Énigme 2 : ses zones, ses fenêtres
  const p = FENW ? (SQ != null ? fenWDe(FENW) : null) : pageCourante(); if(!p || (p.type !== 'enigme' && !el)) return;
  if(cle === 'envoi'){ if(!assurerEnvoiFen(p, el)) return; } else if(cle === 'zone'){ if(!assurerZone(p, k)){ return; } changer(true); } else assurerFenP(p, cle === 'indice' ? ['indices'] : [cle]);
  const F0 = FENW; FENW = {pid: SQ != null ? pageReelle().id : p.id, cle, k: cle === 'zone' ? String(k) : +k || 0, el: el || '', q: qOuvert}; if(SQ != null){ FENW.sq = SQ; FENW.sqq = SQQ; }
  if(!fenWDe(FENW)){ FENW = F0; return; }
  if(cle === 'sous'){ sel.el = null; ficheOuverte = false; famille = 'enigme'; qPage = p.id + '~e' + FENW.k; qOuvert = 'enigmes'; cleCalques = ''; if(onglet !== 'page') choisirOnglet('page'); else { rendrePanneau(); appliquer(); } return; }   // V98 : sa réponse, ouverte
  const W0 = fenWDe(FENW); fondSel = (W0.fonds[0] || {}).id || '';   // V97 : elle s'ouvre sur son premier fond (sa couleur, son image)
  sel.el = null; ficheOuverte = false; famille = 'fond'; fondOuvert = ''; cleCalques = '';   // V97 : sur son premier fond (sa case : sa couleur, son image)
  if(onglet !== 'page') choisirOnglet('page'); else { rendrePanneau(); appliquer(); }
}
/* V103 (Luc : « l'intérieur de ces fenêtres doit être visible et modifiable dans l'atelier, comme les fenêtres d'indice ») : « Mode d'emploi », « Discuter avec l'IA », « Mon espace »,
   l'envoi des réponses : J.parcours.fenetres[k] (moteur/parcours.js : fenNeuve), ouverte sur la page du parcours ; elle se fait comme une page : Fond (sa taille, son cadre), Titres, Textes,
   Images, Vidéos, Touches, Son ; « ↩ La page » la referme et la colonne revient où elle était */
function assurerFenPf(k){ if(!window.Parcours || !Parcours.FENS.includes(k)) return null; const X = parcoursDe(); if(!X.fenetres || typeof X.fenetres !== 'object') X.fenetres = {};
  if(!X.fenetres[k] || !Array.isArray(X.fenetres[k].elements)){ X.fenetres[k] = Parcours.fenNeuve(k, X.textes); changer(true); } return X.fenetres[k]; }
function ouvrirFenPf(k){
  const j = jeuCourant(); if(!estPerso(j)) return; if(FENW) fermerFenP();
  const p = pageReelle(), W = assurerFenPf(k); if(!p || !W) return;
  FENW = {pid: p.id, cle: 'pf', k, el: '', q: '', fam: famille, sel: sel.el};
  fondSel = (W.fonds[0] || {}).id || ''; sel.el = null; ficheOuverte = false; famille = 'fond'; fondOuvert = ''; cleCalques = '';
  if(onglet !== 'page') choisirOnglet('page'); else { rendrePanneau(); appliquer(); }
}
function fermerFenP(){
  if(!FENW) return; const f = FENW; FENW = null; sel.el = null; ficheOuverte = false; cleCalques = '';
  if(f.cle === 'pf'){ famille = f.fam || 'parcours'; if(f.sel){ sel.el = f.sel; ficheOuverte = true; } rendrePanneau(); appliquer(); return; }   // V103 : retour où l'on était (la touche, « Le parcours »)
  const j = jeuCourant(), p = j && trouver(toutes(j), f.pid); if(p && p.enigme && window.Enigmes){ const av = JSON.stringify(p.enigme); p.enigme = Enigmes.normaliser(p.enigme); if(JSON.stringify(p.enigme) !== av) changer(true); }   // l'énigme reprend les textes de ses fenêtres (gardés)
  if(f.el){ const e = p && trouver(p.elements || [], f.el); if(e && window.Enigmes) e.envoi = Enigmes.normEnvoi(e.envoi); sel.el = f.el; ficheOuverte = true; famille = 'video'; }   // retour au dossier de la vidéo
  else if(f.sq != null && p){ FENW = {pid: p.id, cle: 'sous', k: f.sq, el: '', q: f.sqq}; famille = 'enigme'; qPage = p.id + '~e' + f.sq; qOuvert = f.q || 'enigmes'; }   // V99 : retour dans l'Énigme 2
  else { famille = 'enigme'; if(f.q && p){ qOuvert = f.q; qPage = p.id; } }   // V98 : la colonne revient où elle était (le chapitre, l'onglet)
  rendrePanneau(); appliquer();
}
function supprimerIndiceFenP(){   // « Supprimer cet indice » : sa fenêtre, son texte
  const f = FENW; if(!f || f.cle !== 'indice') return; const j = jeuCourant(), p = j && trouver(toutes(j), f.pid), X = p && (f.sq != null ? (((p.enigme.plus || {}).reponses || [])[f.sq] || {}).enq : p.enigme); if(!X) return;
  X.indices.splice(f.k, 1); if(Array.isArray(X.indicesF)) X.indicesF.splice(f.k, 1); if(X.fenP && Array.isArray(X.fenP.indices)) X.fenP.indices.splice(f.k, 1);
  changer(true); fermerFenP();
}
function ajouterIndiceFenP(p){   // « ＋ » : un indice de plus ; sa fenêtre reprend la disposition de celle d'avant (ses textes vides)
  const E = QE(), X = p.enigme; assurerFenP(p, ['indices']); const k = X.indices.length, av = X.fenP.indices[k - 1];
  X.indices.push(''); if(Array.isArray(X.indicesF)) X.indicesF.push(E.normIndiceF(null));
  if(!p.sousDe) assurerToucheIndice(p, true);   // V101 : le premier indice : sa touche « Un indice ? » sur la page
  let W = null;
  if(av){ W = JSON.parse(JSON.stringify(av)); const id = 'fw-i' + k + '-' + Math.random().toString(36).slice(2, 7), ren = {};
    W.id = id; W.fonds.forEach((f, i) => { f.id = id + '-f' + i; });
    W.elements = W.elements.filter(e => e.role !== 'media'); W.elements.forEach((e, i) => { ren[e.id] = id + '-e' + (i + 1); e.id = ren[e.id]; if(e.role === 'texte') e.texte = ''; });
    ['tel', 'pc'].forEach(fm => { const o = {}; Object.keys(W.mises[fm] || {}).forEach(a => { if(ren[a]) o[ren[a]] = W.mises[fm][a]; }); W.mises[fm] = o; }); }
  X.fenP.indices[k] = W || E.fenPNeuve(X, 'indice', k);
  p.enigme = E.normaliser(X); changer(true); ouvrirFenP('indice', k);
}
function placerDansFen(W, f, e, g){   // un nouvel élément d'une fenêtre : sous ce qui y est déjà, sans rien couvrir ; s'il n'y a pas la place, la fenêtre grandit et le reste se resserre
  const m = W.mises[f][e.id], r = v => Math.round(v*10)/10, H = {image: 34, video: 34, titre: 12, texte: 16, touche: 12}[g] || 14, L = g === 'touche' ? 50 : g === 'image' || g === 'video' ? 76 : 88;
  const autres = W.elements.filter(x => x !== e).map(x => mise(W, f, x.id)).filter(q => !q.cache), bas = autres.length ? Math.max(...autres.map(q => (+q.y || 0) + (+q.h || 0))) : 0;
  Object.assign(m, {x: r((100 - L)/2), y: r(bas + 2), l: L, h: H});
  const fin = m.y + m.h + 2; if(fin <= 100) return;
  if(W.zone){ const k = fin/100; W.elements.forEach(x => { const q = mise(W, f, x.id); q.y = r((+q.y || 0)/k); q.h = r((+q.h || 0)/k); }); return; }   // V98 : une zone garde la taille de son bloc : tout se resserre
  const B = W.boite[f] = Object.assign({x: 7, y: 24, l: 86, h: 46}, W.boite[f] || {}), k = fin/100, h2 = Math.min(100, B.h*k);
  B.h = r(h2); if(B.y + B.h > 100) B.y = r(Math.max(0, 100 - B.h));
  W.elements.forEach(x => { const q = mise(W, f, x.id); q.y = r((+q.y || 0)/k); q.h = r((+q.h || 0)/k); });
}
function brancherFenP(m){   // l'aperçu : la fenêtre glissée ou agrandie
  m.quandBoite = w => { const W = pageCourante(); if(!W || W.type !== 'fenetre') return; W.boite[format] = Object.assign({}, W.boite[format], w); changer(true); if(famille === 'fond') rendreFond(W); etat('La fenêtre est ' + (w.l !== undefined ? 'agrandie' : 'déplacée'), 'info'); };
}
function fenpTaille(W){   // dans l'onglet Fond d'une fenêtre : sa largeur, sa hauteur, sa place (en % de l'écran)
  const z = $('fondZone'); if(!z || !W || W.type !== 'fenetre' || W.zone) return;   // V98 : une zone : la place de son bloc
  z.insertAdjacentHTML('afterbegin', '<div class="fenp-taille"><p class="q-partie-t">La fenêtre</p><div class="ligne-pas"><span class="lib-pas">Largeur</span><div id="fenpL"></div><span class="lib-pas">Hauteur</span><div id="fenpH"></div></div>'
    + '<div class="ligne-pas"><span class="lib-pas">De la gauche</span><div id="fenpX"></div><span class="lib-pas">Du haut</span><div id="fenpY"></div></div>'
    + '<p class="q-partie-t">Son cadre</p>' + cadreLignes((k, v) => 'wcadre:' + k + '|' + v, W.cadre, {forme: 'plein', coins: 'arrondi', fond: false}) + '<p class="q-partie-t">Son fond</p></div>');   // V101 : son cadre
  const B = () => W.boite[format] = W.boite[format] || {x: 7, y: 24, l: 86, h: 46};
  [['fenpL', 'l', 8, 100], ['fenpH', 'h', 5, 100], ['fenpX', 'x', -40, 100], ['fenpY', 'y', -40, 100]].forEach(([id, k, mi, ma]) =>
    pas($(id), () => +B()[k], v => { B()[k] = v; changer(true); appliquer(); }, {mini: mi, maxi: ma, saut: 1, unite: ' %', fleches: true}));
}
/* ---------- V95 (Luc, 11/12 : « toutes les fenêtres pop-up qui apparaissaient, je voulais pouvoir y avoir la possibilité de modification […] La fenêtre, et dedans les onglets :
   le fond, image, titre, texte, touche, son […] puis le titre « Les indices », et de nouveau des onglets, comme les images, avec la mention plus […] utilise les MÊMES présentations
   qu'on a déjà faites […] des onglets quand on rajoute des éléments, comme sur un tableau ») : « La fenêtre » d'une fenêtre qui s'ouvre par-dessus le jeu (Enigmes.normFenetre) :
   ses petites touches Fond, Images, Titres, Textes, Touches, Son (comme les petits onglets « Photo 1, Photo 2 » d'un bloc), puis, comme sur une page, les onglets « Image 1,
   Image 2… ＋ » et le dossier de chacun (son contenu d'abord, puis son allure au bout du stylo, sa place). Les actions : data-a="fen|<cle>|<geste>|<id>|<valeur>" ;
   cle : 'indice' (la fenêtre des indices), 'i<k>' (celle de l'indice k), 'envoi' (la vidéo envoyée, dans l'énigme), 'el~<élément>' (une vidéo de la page) ---------- */
const FAM_FEN = [['fond', 'Fond'], ['image', 'Images'], ['titre', 'Titres'], ['texte', 'Textes'], ['touche', 'Touches'], ['son', 'Son']];
const NOM_FEN = {image: 'Image', titre: 'Titre', texte: 'Texte', touche: 'Touche'};
const fenFam = {}, fenOuv = {};   // la petite touche ouverte de chaque fenêtre ; l'élément (son onglet) ouvert
let fenPh = '', indOuv = -1, FENPAS = [];   // le carré « Choisir » ouvert ('cle|cible') ; l'indice ouvert ; les ▲▼ à brancher après le dessin
const AIDE_FEN = 'La fenêtre qui s’ouvre par-dessus le jeu : son fond (une couleur, ou une image placée et agrandie), sa taille, et ce qu’on y pose (images, titres, textes, touches), comme sur une page. Dans l’écran du centre, glisse ce que tu as posé.';
const AIDE_IND = 'Chaque indice est une fenêtre : un texte, une image ou une vidéo ; il peut avoir son propre fond, ses images, ses titres, ses textes (en plus de ceux de « La fenêtre »).';
const AIDE_ENVOI = 'À plusieurs téléphones : la vidéo vue, son image montre « Réécouter » et « Envoyer vers » ; « Envoyer vers » propose les autres téléphones avec les prénoms de la page des joueurs. Sur un seul téléphone : rien de tout cela.';
const AIDE_RECUE = 'Sur le téléphone qui la reçoit : cette fenêtre, « Lire », la vidéo, puis « Relire ». La croix en haut à droite la ferme : la vidéo n’y reste pas.';
const fenA = (cle, ...x) => ['fen', cle].concat(x).join('|');
function fenCible(cle){   // la fenêtre réglée : {F, p, X, e, voir()}
  const p = pageCourante(), E = QE(); if(!p || !E || !cle) return null;
  if(cle.indexOf('el~') === 0){ const e = trouver(p.elements, cle.slice(3)); if(!e) return null; e.envoi = E.normEnvoi(e.envoi); return {p, e, F: e.envoi.fen, voir: () => voirEnvoiEl(e.id)}; }
  const X = p.enigme; if(!X || !X.fenetres) return null;
  if(cle === 'indice') return {p, X, F: X.fenetres.indice, voir: () => { const v = fenVoteVu(X); voirFenMsg(v ? 'vote' : 'indice', v ? 0 : 'k' + Math.max(0, Math.min(X.indices.length - 1, indOuv))); }};
  if(/^i\d+$/.test(cle)){ const z = X.indicesF[+cle.slice(1)]; return z ? {p, X, F: z.fen, voir: () => voirFenMsg('indice', 'k' + cle.slice(1))} : null; }
  if(cle === 'envoi') return {p, X, F: X.envoi.fen, voir: () => voirFenMsg('envoi', qVi(X, 'video'))};
  if(/^(bon|faux|attente)$/.test(cle) && X.fenetres[cle]) return {p, X, F: X.fenetres[cle], voir: () => voirFenMsg(cle, msgVu.indexOf(cle + '|') === 0 ? msgDeCle(msgVu).i : 0)};   // V96
  return null;
}
const fenVoteVu = X => !X.indices.length || /^n:vote\.(oui|non)$/.test(fenOuv.indice || '');   // Oui, Non : la demande d'un indice ; sinon la fenêtre d'un indice
function voirFenMsg(k, i){ setTimeout(() => montrerMsg({k, i}, true), 60); }
function voirEnvoiEl(id){ const m = M(); if(m && m.voirEnvoi) try{ m.voirEnvoi(id, true); }catch(e){} }
function fenRefaire(c, sans){ changer(true);
  if(famille === 'enigme' && c.X) rendreQ(c.p); else { rendreCalques(); rendreFiche(); }
  if(!sans) c.voir(); }
const fenGal = (cle, cible, choisi, sorte) => fenPh === cle + '|' + cible ? `<div class="fonds-galerie fen-galerie" data-fpour="${esc(cle + '|' + cible)}">${grilleImages(sorte || 'tous', choisi, false, jeuCourant())}</div>` : '';
const fenVal = (cle, id, ch) => { const c = fenCible(cle); if(!c) return null; const o = ch === 'zoom' ? c.F.fond : id ? c.F.els.find(x => x.id === id) : c.F; return o ? {c, o} : null; };   // retrouvée à chaque fois (l'énigme peut avoir été refaite)
const fenPas = (cle, id, ch, def, o) => { const k = 'fp-' + (cle + '-' + id + '-' + ch).replace(/[^\w-]/g, '_'); FENPAS.push([k, cle, id, ch, def, o]); return k; };
function brancherFenPas(){ lierEnvT(); /* V97 */ const L = FENPAS; FENPAS = []; L.forEach(([k, cle, id, ch, def, o]) => { const z = document.getElementById(k); if(!z) return;
  pas(z, () => { const w = fenVal(cle, id, ch); return w ? +w.o[ch] || def : def; }, v => { const w = fenVal(cle, id, ch); if(!w) return; w.o[ch] = v; changer(true); w.c.voir(); }, Object.assign({fleches: true}, o)); }); }
const fenJoy = (cle, id) => { const bj = (d, t, l) => `<button type="button" class="ot-b${d === 'c' ? '' : ' tenir'}" data-icad="${d}" aria-label="${esc(l)}" title="${esc(l)}">${t}</button>`;
  return `<span class="joy" data-fjoy="${esc(cle + '|' + id)}" role="group" aria-label="Sa place">${bj('h', '▲', 'Plus haut')}${bj('g', '◀', 'À gauche')}${bj('c', '⊙', 'Au milieu')}${bj('d', '▶', 'À droite')}${bj('b', '▼', 'Plus bas')}</span>`; };
function fenUI(cle, F, o){   // o : {fams, natifs: {titre: [{k, nom, v}], touche: [...]}, taille (largeur et hauteur de la fenêtre)}
  o = o || {}; const fams = o.fams || FAM_FEN.map(f => f[0]), fam = fams.includes(fenFam[cle]) ? fenFam[cle] : fams[0];
  let h = `<div class="fen-ui" data-fen="${esc(cle)}"><div class="q-vars fen-fams" role="tablist" aria-label="La fenêtre">` + FAM_FEN.filter(f => fams.includes(f[0])).map(([k, t]) =>
    `<span class="q-var${k === fam ? ' on' : ''}"><button type="button" role="tab" aria-selected="${k === fam}" data-a="${esc(fenA(cle, 'fam', k))}">${t}</button></span>`).join('') + '</div>';
  const tailleF = () => o.taille ? `<div class="ligne-pas"><span class="lib-pas">Largeur</span><div id="${fenPas(cle, '', 'l', 90, {mini: 20, maxi: 100, saut: 2, unite: ' %'})}"></div>`
      + `<span class="lib-pas">Hauteur</span><div id="${fenPas(cle, '', 'h', 40, {mini: 10, maxi: 100, saut: 2, unite: ' %'})}"></div>`
      + (F.l || F.h ? `<button type="button" class="petit" data-a="${esc(fenA(cle, 'auto'))}">Taille d’origine</button>` : '') + '</div>' : '';
  if(o.msg && fam === 'fond'){ const X = pageCourante().enigme, M = X.messages[o.msg];   // V96 : le fond d'un message : sa couleur, son image, sa vidéo (les mêmes que son stylo d'avant)
    return h + `<div class="ligne-coul"><span class="lib">Sa couleur</span>${ddCoul('Sa couleur', v => 'msg:' + o.msg + '|fond|' + v, M.image ? '' : M.fond, FONDS_CADRE, 'fond')}</div>` + msgFond(X, o.msg)
      + (M.image ? `<div class="ligne-pas fen-imfond"><span class="lib-pas">Taille</span><div id="${fenPas(cle, '', 'zoom', 100, {mini: 100, maxi: 400, saut: 5, unite: ' %'})}"></div><span class="lib-pas">Sa position</span>${fenJoy(cle, '')}</div>` : '')   // V96 : l'image derrière : sa taille, sa place (comme le fond d'une fenêtre)
      + tailleF() + '</div>'; }
  if(o.msg && fam === 'son'){ const X = pageCourante().enigme; return h + msgSon(X, o.msg, true) + msgSon(X, o.msg, false) + '</div>'; }   // V96 : sa musique, le son à l'ouverture, la voix, le vibreur
  if(fam === 'fond'){ const fo = F.fond, im = fo.image && trouver(P.images, fo.image);
    h += `<div class="ligne-coul"><span class="lib">Sa couleur</span>${ddCoul('Sa couleur', v => fenA(cle, 'fcoul', '', v), fo.couleur, FONDS_CADRE, 'fond')}</div>`
      + casePh({act: fenA(cle, 'fimg'), im: fo.image, sorte: 'image', ouvert: fenPh === cle + '|fond', lib: 'Ou une image', aide: 'Une image (ou une vidéo) de la galerie, derrière tout ce qui est dans la fenêtre.', sans: fenA(cle, 'fimgsans'),
        galerie: fenGal(cle, 'fond', fo.image), cote: im ? `<span class="lib-pas">Taille</span><div id="${fenPas(cle, '', 'zoom', 100, {mini: 100, maxi: 400, saut: 5, unite: ' %'})}"></div><span class="lib-pas">Sa position</span>${fenJoy(cle, '')}` : ''});
    return h + tailleF() + '</div>'; }
  if(fam === 'son') return h + ddSon('fen:' + cle, {v: F.son || '', effets: true, lib: 'Quand elle s’ouvre', ecrire: v => { const c = fenCible(cle); if(c) c.F.son = v || ''; }, apres: () => { changer(true); }}) + '</div>';
  const nat = ((o.natifs || {})[fam] || []), els = F.els.filter(e => e.type === fam), ouv = fenOuv[cle] || '';
  const x = els.find(e => e.id === ouv), xn = !x && nat.find(n => 'n:' + n.k === ouv);
  h += `<div class="onglets-dos fen-onglets${x || xn ? ' ouvert' : ''}" role="tablist" aria-label="${esc(FAM_FEN.find(f => f[0] === fam)[1])}">`
    + nat.map(n => `<button type="button" role="tab" class="dos" data-a="${esc(fenA(cle, 'el', 'n:' + n.k))}" aria-selected="${'n:' + n.k === ouv}">${esc(n.nom)}</button>`).join('')
    + els.map((e, i) => `<button type="button" role="tab" class="dos" data-a="${esc(fenA(cle, 'el', e.id))}" aria-selected="${e.id === ouv}">${NOM_FEN[fam]} ${i + 1}</button>`).join('')
    + `<button type="button" class="dos ajout" data-a="${esc(fenA(cle, 'add', fam))}" aria-label="Ajouter : ${esc(NOM_FEN[fam].toLowerCase())}">${els.length || nat.length ? '＋' : '＋ Ajouter'}</button></div>`;
  if(xn) h += `<div class="dossier fen-dos" role="tabpanel"><div class="dos-tete"><span><b class="dos-sorte">${esc(xn.nom)}</b></span></div>${qSeul(`data-k="${xn.k}"`, xn.v, xn.nom, xn.ph || '')}${xn.aide ? `<p class="q-aide">${esc(xn.aide)}</p>` : ''}</div>`;
  if(x) h += fenDossier(cle, x, els.indexOf(x));
  return h + '</div>';
}
function fenDossier(cle, e, i){   // le dossier d'un élément de la fenêtre : son contenu (en haut), puis son allure (le stylo), puis sa place
  const A = (...v) => esc(fenA(cle, ...v)), z = 'f|' + cle + '|' + e.id, sup = `<button type="button" class="dos-suppr" data-a="${A('suppr', e.id)}">Supprimer</button>`;
  const T = (k, v) => fenA(cle, 't-' + k, e.id, v === undefined ? '' : v);
  const outils = () => outilsT({A: T, gras: e.gras === null ? e.type === 'titre' : e.gras, ital: !!e.italique, police: POLICES.some(p => p[0] === e.police) ? e.police : '', pol0: 'D’origine',
    tailleId: fenPas(cle, e.id, 'taille', 16, {mini: 6, maxi: 120, saut: 1, unite: ''}), encre: e.couleur || '', encres: ENCRES,
    fond: e.type === 'touche' ? e.fond || '' : undefined, fonds: e.type === 'touche' ? COULEURS_TOUCHE : null, fondTitre: 'Le fond de la touche', align: e.type === 'touche' ? '' : e.align});
  const place = (lh) => `<div class="ligne-pas">${lh ? `<span class="lib-pas">Largeur</span><div id="${fenPas(cle, e.id, 'l', 40, {mini: 2, maxi: 200, saut: 2, unite: ' %'})}"></div><span class="lib-pas">Hauteur</span><div id="${fenPas(cle, e.id, 'h', 20, {mini: 2, maxi: 200, saut: 1, unite: ' %'})}"></div>` : ''}<span class="lib-pas">Sa place</span>${fenJoy(cle, e.id)}</div>`;
  let h = `<div class="dossier fen-dos" role="tabpanel" data-fel="${esc(e.id)}">`;
  if(e.type === 'touche') return h + `<div class="dos-tete" data-zt="${esc(z)}"><span><b class="nom" contenteditable="true" spellcheck="false" role="textbox" aria-label="Ce qui est écrit sur la touche" data-fk="${esc(cle + '|' + e.id + '|texte')}">${esc(e.texte)}</b></span>${ztB(z, 'la touche')}${sup}</div>`
    + ztO(z, outils())
    + `<div class="ligne-to"><span class="lib-to">Sa fonction</span><div class="seg">${qPuce(A('fct', e.id, 'rien'), e.fonction !== 'fermer', 'Rien')}${qPuce(A('fct', e.id, 'fermer'), e.fonction === 'fermer', 'Fermer la fenêtre')}</div></div>`
    + qTitre('Sa place') + place(true) + '</div>';
  if(e.type === 'image') return h + `<div class="dos-tete"><span><b class="dos-sorte">Image ${i + 1}</b></span>${sup}</div>`
    + casePh({act: A('eimg', e.id), im: e.image, sorte: 'image', ouvert: fenPh === cle + '|' + e.id, galerie: fenGal(cle, e.id, e.image), sans: fenA(cle, 'eimgsans', e.id),
      cote: `<span class="lib-pas">Largeur</span><div id="${fenPas(cle, e.id, 'l', 40, {mini: 2, maxi: 200, saut: 2, unite: ' %'})}"></div><span class="lib-pas">Hauteur</span><div id="${fenPas(cle, e.id, 'h', 20, {mini: 2, maxi: 200, saut: 1, unite: ' %'})}"></div>`})
    + place(false) + '</div>';
  return h + `<div class="dos-tete"><span><b class="dos-sorte">${e.type === 'titre' ? 'Le titre' : 'Le texte'}</b></span>${sup}</div>`
    + `<div class="champ champ-seul"><span class="zt-l" data-zt="${esc(z)}"><textarea rows="${e.type === 'titre' ? 1 : 2}" data-fk="${esc(cle + '|' + e.id + '|texte')}" aria-label="${e.type === 'titre' ? 'Le titre' : 'Le texte'}">${esc(e.texte)}</textarea>${ztB(z, e.type === 'titre' ? 'le titre' : 'le texte')}</span></div>`
    + ztO(z, outils()) + qTitre('Sa place') + place(true) + '</div>';
}
/* les indices : « Indice 1, Indice 2… ＋ », comme les images d'une page ; le dossier d'un indice : son contenu (un texte, une image, une vidéo), puis sa fenêtre à lui */
function indicesUI(X){
  const L = X.indices; if(indOuv >= L.length) indOuv = -1;
  let h = `<div class="onglets-dos fen-inds${indOuv >= 0 ? ' ouvert' : ''}" role="tablist" aria-label="Les indices">`
    + L.map((t, k) => `<button type="button" role="tab" class="dos" data-a="${esc(fenA('i', 'ouv', k))}" aria-selected="${k === indOuv}"${t.trim() ? ` title="${esc(t.length > 80 ? t.slice(0, 78) + '…' : t)}"` : ''}>Indice ${k + 1}</button>`).join('')
    + `<button type="button" class="dos ajout" data-a="${esc(fenA('i', 'add'))}" aria-label="Un indice de plus">${L.length ? '＋' : '＋ Ajouter'}</button></div>`;
  if(indOuv < 0) return h;
  const k = indOuv, z = X.indicesF[k] || QE().normIndiceF(null), so = z.sorte, A = (...v) => esc(fenA('i', ...v));
  const zt = ztCase('indices.' + k, `<textarea data-k="indices.${k}" aria-label="Le texte de l’indice ${k + 1}">${esc(L[k])}</textarea>`, 'Le texte');
  h += `<div class="q-msgpart" data-msg="indice" data-msgi="k${k}"><div class="dossier fen-dos fen-ind" role="tabpanel">`
    + `<div class="dos-tete"><span><b class="dos-sorte">Indice ${k + 1}</b></span><button type="button" class="dos-suppr" data-a="${A('suppr', k)}">Supprimer</button></div>`
    + `<div class="oui-non"><span>Son contenu</span><div class="seg">${qPuce(A('sorte', k, 'texte'), so === 'texte', 'Un texte')}${qPuce(A('sorte', k, 'image'), so === 'image', 'Une image')}${qPuce(A('sorte', k, 'video'), so === 'video', 'Une vidéo')}</div></div>`
    + (so === 'image' ? casePh({act: fenA('i', 'med', k), im: z.image, sorte: 'image', ouvert: fenPh === 'i' + k + '|med', galerie: fenGal('i' + k, 'med', z.image, 'fixe'), sans: fenA('i', 'medsans', k), aide: 'L’image de l’indice, en grand dans sa fenêtre.'})
      : so === 'video' ? casePh({act: fenA('i', 'med', k), im: z.video, sorte: 'video', ouvert: fenPh === 'i' + k + '|med', galerie: fenGal('i' + k, 'med', z.video, 'video'), sans: fenA('i', 'medsans', k), aide: 'La vidéo de l’indice : le joueur la regarde dans sa fenêtre, avec le son.'}) : '')
    + `<div class="champ"><span class="lib">${so === 'texte' ? 'Le texte' : 'Le texte, sous ' + (so === 'image' ? 'l’image' : 'la vidéo')}</span>${zt.l}</div>` + zt.o
    + qTitre('Sa fenêtre à lui') + fenUI('i' + k, z.fen, {fams: ['fond', 'image', 'titre', 'texte']})
    + '</div></div>';
  return h;
}
/* la vidéo envoyée à un autre téléphone : ses mots (sur la vidéo vue ; dans la fenêtre reçue), puis « La fenêtre » de la vidéo reçue */
function envoiUI(X){
  const V = X.envoi;
  return [['Envoyer vers un autre téléphone', `<p class="q-aide">${esc(AIDE_ENVOI)}</p>` + envTUI('envoi', V)   // V97
      + qChamp('Devant le numéro du téléphone', 'envoi.telephone', V.telephone) + qChamp('Quand elle est partie', 'envoi.envoyee', V.envoyee)],
    ['La vidéo reçue', `<p class="q-aide">${esc(AIDE_RECUE)}</p>` + qChamp('À la fin, pour la revoir', 'envoi.relire', V.relire)   // V97 : sa phrase, la vidéo, « Lire » : dans sa fenêtre, faite comme une page
      + `<div class="onglets-dos q-fenp" role="tablist" aria-label="La vidéo reçue"><button type="button" role="tab" class="dos" data-a="fenp:envoi:0">La fenêtre</button></div>`]];
}
/* V97 (Luc : « les touches « Réécouter » et « Envoyer vers » : je n'arrive pas à les gérer, ni leur couleur, ni leur taille, ni leurs lettres. Je veux un onglet Touche dans la zone
   de la vidéo, avec la même présentation que les touches de la page ») : dans le dossier d'une vidéo (de la page, ou de l'énigme), « Les touches » : Réécouter, Envoyer vers ;
   chacune s'ouvre comme le dossier d'une touche : son nom écrit en haut (son texte), le stylo (gras, italique, police, couleur des lettres, taille), « Le bloc » (le cadre,
   son fond, son bord, largeur, hauteur, sa place sur la vidéo). Rangé dans envoi.t (moteur/enigmes.js : normToucheE, allureT) */
let envTOuv = '';   // 'clé|touche' : la touche ouverte ; clé : 'envoi' (l'énigme) ou 'el~<élément>' (une vidéo de la page)
const ENVT_NOMS = [['reecouter', 'Réécouter'], ['envoyer', 'Envoyer vers']];
function envTCible(cle){ const p = pageCourante(), E = QE(); if(!p || !E) return null;
  if(cle === 'envoi'){ const X = p.enigme; if(!X) return null; X.envoi = E.normEnvoi(X.envoi); return X.envoi; }
  const e = trouver(p.elements || [], cle.slice(3)); if(!e) return null; e.envoi = E.normEnvoi(e.envoi); return e.envoi; }
function envTUI(cle, V){
  const ouv = envTOuv.indexOf(cle + '|') === 0 ? envTOuv.slice(cle.length + 1) : '', A = k0 => (k, v) => 'envt|' + cle + '|' + k0 + '|' + k + (v === undefined ? '' : '|' + v);
  let h = qTitre('Les touches') + `<div class="onglets-dos envt-o${ouv ? ' ouvert' : ''}" role="tablist" aria-label="Les touches sur la vidéo">`
    + ENVT_NOMS.map(([k, n]) => `<button type="button" role="tab" class="dos" data-a="${esc(A(k)('ouvrir'))}" data-envt-o="${k}" aria-selected="${k === ouv}">${esc(n)}</button>`).join('') + '</div>';
  if(!ouv) return h;
  const T = (V.t || {})[ouv] || {}, a = A(ouv), zc = 'envt|' + cle + '|' + ouv, f = ['contour', 'flou', 'sans'].includes(T.style) ? T.style : T.style === 'plein' ? 'plein' : 'flou';
  h += `<div class="dossier envt-dos" data-envt="${esc(cle + '|' + ouv)}" role="tabpanel"><div class="dos-tete" data-zt="${esc(zc)}"><span><b class="nom" id="envtNom" contenteditable="true" spellcheck="false" role="textbox" aria-label="Ce qui est écrit sur la touche">${esc(V[ouv] || '')}</b></span>${ztB(zc, 'la touche')}</div>`
    + ztO(zc, outilsT({A: a, gras: T.gras === true, ital: !!T.italique, barre: !!T.barre, police: T.police || '', pol0: 'D’origine', tailleId: 'envtTaille', encre: T.encre || '', encres: ENCRES}))
    + `${qTitre('Le bloc')}<div class="oui-non"><span>Le cadre</span><div class="seg">${FORMES_T.map(([k, t]) => qPuce(a('style', k), f === k, t)).join('')}</div></div>`
    + (f !== 'sans' ? '<div class="ligne-coul">' + (f !== 'contour' ? `<span class="lib">Son fond</span>${ddCoul('Son fond', v => a('fond', v), T.couleur || '', COULEURS_TOUCHE, 'fond', true)}` : '')
      + `<span class="lib">Son bord</span>${ddCoul('Son bord', v => a('bord', v), T.bord || (f === 'flou' ? '#ffffff' : ''), BORDS_T, 'bord', f === 'contour')}</div>` : '')
    + '<div class="ligne-pas"><span class="lib-pas">Largeur</span><div id="envtL"></div><span class="lib-pas">Hauteur</span><div id="envtH"></div></div>'
    + '<div class="ligne-pas"><span class="lib-pas">De la gauche</span><div id="envtX"></div><span class="lib-pas">Du haut</span><div id="envtY"></div></div>'
    + `<p class="q-aide">${esc('Sa place sur l’image de la vidéo (en %). Sans place choisie, les deux touches se mettent côte à côte, en bas.')}</p></div>`;
  return h;
}
function envTRefaire(cle){ if(famille === 'enigme') rendreQ(pageCourante()); else rendreFiche(); envTVoir(); }
function envTVoir(){ const m = M(); if(!m || !m.voirEnvoiT) return; const c = envTOuv.split('|')[0]; if(c && m.voirEnvoi) try{ m.voirEnvoi(""); }catch(e){} /* la fenêtre reçue se range : on voit les touches sur la vidéo */ try{ m.voirEnvoiT(c.indexOf('el~') === 0 ? c.slice(3) : ''); }catch(e){} }
function envTAgir(b){
  const [, cle, k0, k, v] = b.dataset.a.split('|'), V = envTCible(cle); if(!V) return;
  if(k === 'ouvrir'){ envTOuv = envTOuv === cle + '|' + k0 ? '' : cle + '|' + k0; envTRefaire(cle); return; }
  const T = V.t[k0] = Object.assign({}, V.t[k0] || {});
  if(k === 'gras') T.gras = !(T.gras === true); else if(k === 'ital') T.italique = !T.italique; else if(k === 'barre') T.barre = !T.barre;
  else if(k === 'style') T.style = v; else if(k === 'fond'){ if(v) T.couleur = v; else delete T.couleur; } else if(k === 'bord'){ if(v) T.bord = v; else delete T.bord; }
  else if(k === 'police' || k === 'encre'){ if(v) T[k] = v; else delete T[k]; } else return;
  changer(true); envTRefaire(cle);
}
function lierEnvT(){   // ses ▲▼ et son nom (le dossier ouvert)
  const d = [...document.querySelectorAll('.envt-dos')].find(x => x.offsetParent); if(!d) return; const [cle, k0] = d.dataset.envt.split('|'); if(!envTCible(cle)) return;
  const V = () => envTCible(cle) || {t: {}}, T = () => { const v = V(); return v.t[k0] = v.t[k0] || {}; };
  const P0 = {x: k0 === 'reecouter' ? 18 : 52, y: 84};
  const n = $('envtNom'); if(n){ n.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === 'Escape'){ ev.preventDefault(); n.blur(); } };
    n.oninput = () => { const t = n.textContent.replace(/\s+/g, ' ').trim(); if(t){ V()[k0] = t; changer(); envTVoir(); } }; }
  if($('envtTaille')) pas($('envtTaille'), () => +T().taille || 14, v => { T().taille = v; changer(true); envTVoir(); }, {mini: 8, maxi: 60, saut: 1, unite: ''});
  [['envtL', 'l', 5, 100, 30], ['envtH', 'h', 3, 100, 12], ['envtX', 'x', 0, 95], ['envtY', 'y', 0, 95]].forEach(([id, k, mi, ma, d0]) => { const z = $(id); if(!z) return;
    pas(z, () => Number.isFinite(T()[k]) ? T()[k] : (d0 || P0[k]), v => { const t = T(); t[k] = v; if(k === 'x' && !Number.isFinite(t.y)) t.y = P0.y; if(k === 'y' && !Number.isFinite(t.x)) t.x = P0.x; changer(true); envTVoir(); }, {mini: mi, maxi: ma, saut: 1, unite: ' %'}); });
}
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-a^="envt|"]'); if(b) envTAgir(b);
  const f = ev.target.closest && ev.target.closest('[data-a^="fenpe|"]'); if(f) ouvrirFenP('envoi', 0, f.dataset.a.slice(6));   // V97 : la fenêtre de la vidéo reçue
  const s = ev.target.closest && ev.target.closest('[data-a^="fms|"]'); if(s) fenMsgAgir(s); });
/* V97 : dans l'onglet Son d'une fenêtre : le son à son ouverture, la voix qui la lit, le vibreur (ceux de son message) */
const fenMsgCle = f => f.cle === 'indice' ? 'indice' : f.cle === 'pasrep' ? 'attente' : f.cle === 'demande' || f.cle === 'autres' || f.cle === 'refus' ? 'vote' : /^(bon|faux|attente)$/.test(f.cle) ? f.cle : '';
function fenMsgSon(){
  const f = FENW, k = f && fenMsgCle(f), p = k && pageReelle(), X = p && p.enigme, M = X && X.messages && X.messages[k]; if(!M) return '';
  const a = v => 'fms|' + v;
  return `<div class="fen-msgson">${qTitre('Quand elle s’ouvre')}<div class="oui-non"><span>Le son</span><div class="seg">${SONS_MSG.map(([c, t]) => qPuce(a('son|' + c), M.son === c, t)).join('')}</div></div>`
    + (M.son === 'voix' ? ddVoix('m:' + k, {t: M.timbre || '', def: 'femme', sons: false, lib: 'La voix qui la lit', texte: () => { const W = fenWDe(f); return W ? W.elements.filter(e => e.type === 'texte').map(e => e.texte).join('. ') : ''; }, ecrire: t => { M.timbre = t || M.timbre; }}) : '')
    + `<div class="oui-non"><span>Le téléphone vibre</span><div class="seg">${qPuce(a('vibrer|1'), M.vibrer, 'Oui')}${qPuce(a('vibrer|0'), !M.vibrer, 'Non')}</div></div></div>`;
}
function fenMsgAgir(b){
  const f = FENW, k = f && fenMsgCle(f), p = k && pageReelle(), M = p && p.enigme && p.enigme.messages && p.enigme.messages[k]; if(!M) return;
  const [, c, v] = b.dataset.a.split('|');
  if(c === 'son'){ if(window.Enigmes) Enigmes.taire(); M.son = v; } else if(c === 'vibrer') M.vibrer = v === '1'; else return;
  changer(true); rendreCalques();
}
function envoiElUI(e){   // une vidéo de la page (avec le son) : les mêmes mots, la même fenêtre ; ses cases : data-fenv
  const V = QE().normEnvoi(e.envoi), c = (lib, k, long) => `<label class="champ"><span class="lib">${esc(lib)}</span><textarea ${long ? '' : 'rows="1" class="t1" '}data-fenv="${esc(e.id + '|' + k)}" autocomplete="off">${esc(V[k])}</textarea></label>`;
  return `<div class="fen-envel" data-fenel="${esc(e.id)}">` + qTitre('Envoyer vers un autre téléphone') + `<p class="q-aide">${esc(AIDE_ENVOI)}</p>` + envTUI('el~' + e.id, V)   // V97 : ses touches, comme celles de la page
    + c('Devant le numéro du téléphone', 'telephone') + c('Quand elle est partie', 'envoyee')
    + qTitre('La vidéo reçue') + `<p class="q-aide">${esc(AIDE_RECUE)}</p>` + c('À la fin, pour la revoir', 'relire')   // V97 : sa fenêtre, faite comme une page
    + `<div class="onglets-dos q-fenp" role="tablist" aria-label="La vidéo reçue"><button type="button" role="tab" class="dos" data-a="fenpe|${esc(e.id)}">La fenêtre</button></div></div>`;
}
/* V96 (un nouveau titre se posait sur le titre de l'indice) : un nouvel élément se pose sous ce qui est déjà dans la fenêtre, comme un ajout sur une page ; s'il n'y a pas la
   place, la fenêtre grandit (sa hauteur) et ce qui y est déjà posé garde sa place (l'aperçu la mesure : Jeu.fenPlace) */
function placerNeuf(cle, F, n){
  const px = n.type === 'titre' ? Math.round(n.taille*1.5) : n.type === 'texte' ? Math.round(n.taille*1.25*2 + 4) : n.type === 'touche' ? 46 : 0;   // un titre : une ligne ; un texte : deux ; une touche ; une image : sa hauteur d'origine
  const m = M(); let pl = null; try{ pl = m && m.fenPlace ? m.fenPlace(cle, n.h, px) : null; }catch(e){} if(!pl) return;
  const r = v => Math.round(v*10)/10;
  if(pl.Fh && !/^i\d+$/.test(cle)){ F.h = Math.max(F.h || 0, pl.Fh); F.els.forEach(e => { e.y = r(e.y*pl.echelle); e.h = r(e.h*pl.echelle); }); n.y = pl.y; n.h = pl.h; }
  else if(pl.Fh){ n.h = Math.min(n.h, pl.h || n.h); n.y = r(Math.max(0, 98 - n.h)); }   // la fenêtre d'un indice (partagée) ne grandit pas : en bas
  else { n.y = pl.y; n.h = pl.h; }
}
function fenAgir(b, ev){   // une touche « fen|… »
  const [, cle, g, id, v] = b.dataset.a.split('|'), E = QE();
  if(cle === 'i'){ const p = pageCourante(), X = p && p.enigme; if(!X || !X.indicesF) return; const k = +id;
    const c = {p, X, voir: () => voirFenMsg('indice', indOuv >= 0 ? 'k' + indOuv : 0)};
    if(g === 'ouv'){ indOuv = indOuv === k ? -1 : k; fenPh = ''; rendreQ(p); if(indOuv >= 0) c.voir(); return; }
    if(g === 'add'){ X.indices.push(''); X.indicesF.push(E.normIndiceF(null)); indOuv = X.indices.length - 1; fenPh = ''; fenRefaire(c);
      const z = document.querySelector('#pgEnigme [data-k="indices.' + indOuv + '"]'); if(z) z.focus(); return; }
    if(g === 'suppr'){ if(armerQ(b, 'Supprimer')) return; X.indices.splice(k, 1); X.indicesF.splice(k, 1); indOuv = -1; fenPh = ''; fenRefaire(c, true); montrerMsg(null); return; }
    const z = X.indicesF[k]; if(!z) return;
    if(g === 'sorte'){ z.sorte = v; fenPh = v === 'texte' ? '' : 'i' + k + '|med'; }
    else if(g === 'med'){ fenPh = fenPh === 'i' + k + '|med' ? '' : 'i' + k + '|med'; rendreQ(p); return; }
    else if(g === 'medsans'){ if(z.sorte === 'video') z.video = ''; else z.image = ''; }
    else return;
    fenRefaire(c); return; }
  const c = fenCible(cle); if(!c) return; const F = c.F, e = id ? F.els.find(x => x.id === id) : null;
  if(g === 'fam'){ fenFam[cle] = id; fenOuv[cle] = ''; fenPh = ''; fenRefaire(c, false); return; }
  if(g === 'el'){ fenOuv[cle] = fenOuv[cle] === id ? '' : id; fenPh = ''; fenRefaire(c); return; }
  if(g === 'add'){ const n = E.normFenEl(Object.assign({type: id, id: nouvelId('fe')}, id === 'touche' ? {fonction: 'fermer'} : {}), 0);
    placerNeuf(cle, F, n); F.els.push(n); fenOuv[cle] = n.id; fenPh = id === 'image' ? cle + '|' + n.id : '';
    fenRefaire(c); if(id !== 'image'){ const t = document.querySelector('#panneau [data-fk="' + cle + '|' + n.id + '|texte"]'); if(t){ t.focus(); if(t.select) t.select(); else { const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } } } return; }
  if(g === 'suppr'){ if(armerQ(b, 'Supprimer')) return; F.els = F.els.filter(x => x.id !== id); fenOuv[cle] = ''; fenRefaire(c); return; }
  if(g === 'fcoul'){ F.fond.couleur = v || ''; if(v) F.fond.image = ''; }
  else if(g === 'fimg'){ fenPh = fenPh === cle + '|fond' ? '' : cle + '|fond'; fenRefaire(c, true); return; }
  else if(g === 'fimgsans') F.fond.image = '';
  else if(g === 'auto'){ F.l = 0; F.h = 0; }
  else if(g === 'eimg'){ fenPh = fenPh === cle + '|' + id ? '' : cle + '|' + id; fenRefaire(c, true); return; }
  else if(g === 'eimgsans'){ if(e) e.image = ''; }
  else if(g === 'fct'){ if(e) e.fonction = v === 'fermer' ? 'fermer' : 'rien'; }
  else if(g.indexOf('t-') === 0 && e){ const o = g.slice(2);
    if(o === 'gras') e.gras = !(e.gras === null ? e.type === 'titre' : e.gras); else if(o === 'ital') e.italique = !e.italique;
    else if(o === 'police') e.police = v || ''; else if(o === 'encre') e.couleur = v || ''; else if(o === 'fond') e.fond = v || ''; else if(o === 'align') e.align = v || 'center'; else return; }
  else return;
  fenRefaire(c);
}
document.addEventListener('click', ev => {
  const g = ev.target.closest && ev.target.closest('#panneau .fen-galerie [data-fim]');
  if(g){ const [cle, cible] = g.closest('.fen-galerie').dataset.fpour.split('|'), id = g.dataset.fim;
    if(/^i\d+$/.test(cle) && cible === 'med'){ const p = pageCourante(), X = p && p.enigme, z = X && X.indicesF[+cle.slice(1)]; if(!z) return; if(z.sorte === 'video') z.video = id; else z.image = id; fenPh = ''; fenRefaire({p, X, voir: () => voirFenMsg('indice', cle.replace('i', 'k'))}); return; }
    const c = fenCible(cle); if(!c) return;
    if(cible === 'fond'){ c.F.fond.image = id; c.F.fond.couleur = ''; } else { const e = c.F.els.find(x => x.id === cible); if(e) e.image = id; }
    fenPh = ''; fenRefaire(c); return; }
  const b = ev.target.closest && ev.target.closest('#panneau [data-a^="fen|"]'); if(!b || b.disabled) return;
  ev.stopPropagation(); fenAgir(b, ev);
}, true);
let tFenVoir = 0;
document.addEventListener('input', ev => {
  const t = ev.target; if(!t || !t.dataset) return;
  if(t.dataset.fk){ const [cle, id, ch] = t.dataset.fk.split('|'), c = fenCible(cle), e = c && c.F.els.find(x => x.id === id); if(!e) return;
    e[ch] = t.isContentEditable ? t.textContent : t.value; changer(); clearTimeout(tFenVoir); tFenVoir = setTimeout(() => c.voir(), 300); return; }
  if(t.dataset.fenv){ const [id, k] = t.dataset.fenv.split('|'), p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
    e.envoi = QE().normEnvoi(e.envoi); e.envoi[k] = t.value; changer(); clearTimeout(tFenVoir); tFenVoir = setTimeout(() => voirEnvoiEl(id), 300); }
});
document.addEventListener('keydown', ev => { if(ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.fk && ev.target.isContentEditable){ ev.preventDefault(); ev.target.blur(); } });   // le nom d'une touche : Entrée, fini
document.addEventListener('pointerdown', ev => {   // la place d'un élément (ou de l'image du fond) : ◀ ▶ ▲ ▼ ; tenue, elle glisse
  const t = ev.target.closest && ev.target.closest('#panneau [data-fjoy] [data-icad]');
  if(!t){ const w = ev.target.closest && ev.target.closest('#panneau .fen-envel'); if(w) voirEnvoiEl(w.dataset.fenel); else if(document.querySelector('#panneau .fen-envel')){ const m = M(); if(m && m.voirEnvoi) try{ m.voirEnvoi(''); }catch(e){} } return; }
  const [cle, id] = t.closest('[data-fjoy]').dataset.fjoy.split('|'), c = fenCible(cle); if(!c) return;
  const d = t.dataset.icad, e = id ? c.F.els.find(x => x.id === id) : null, fo = c.F.fond, r = v => Math.round(v*10)/10;
  if(d === 'c'){ if(e) e.x = r((100 - e.l)/2); else { fo.cx = 50; fo.cy = 50; } fenRefaire(c); return; }
  const D = {g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1]}[d]; if(!D) return; let tv = 0;
  tenir(ev, t, {pas: 1, vitesse: 10, bouger: n => { if(e){ e.x = r(Math.max(-50, Math.min(150, e.x + D[0]*n))); e.y = r(Math.max(-50, Math.min(150, e.y + D[1]*n))); } else { fo.cx = r(Math.max(0, Math.min(100, fo.cx - D[0]*n))); fo.cy = r(Math.max(0, Math.min(100, fo.cy - D[1]*n))); }
    if(!tv) tv = requestAnimationFrame(() => { tv = 0; c.voir(); }); }, fin: () => fenRefaire(c)});
}, true);
const qCouleurs = (lib, a, v, L, forme) => `<div class="ligne-coul"><span class="lib">${lib}</span>${ddCoul(lib, c => a + c, v, L, forme || 'fond')}</div>`;   // V56 : une couleur : sa liste
const PARTIES = {chiffres: {taille: 34}, touche: {taille: 16}, nom: {taille: 22}};   // V41 : le nom d'un personnage   // V40 : les parties d'un bloc qui ont leur allure à elles (la taille d'origine de leurs lettres)
const TAILLE_TOUCHE = {petite: 13, moyenne: 16, grande: 19};   // V40 : la taille des lettres d'une petite, moyenne, grande touche
const forme0 = eb => eb.bloc === 'joueurs' || eb.bloc === 'ensemble' || /^f-/.test(eb.bloc || '') ? 'petite' : 'moyenne';   // V40 : la taille d'une touche que Luc n'a pas choisie (les téléphones : petites, Luc : « des petites touches plus discrètes »)
const taille0 = (eb, c) => c === 'touche' ? TAILLE_TOUCHE[((eb.parties || {}).touche || {}).forme || forme0(eb)] : c === 'nom' && eb.bloc === 'u-nom' ? 32 : c === 'nom' && eb.bloc === 'cartes' ? 15 : c === 'nom' && eb.bloc === 'ordre' ? 13 : c === 'chiffres' && eb.bloc === 'reponse' ? 22 : c === 'chiffres' && eb.bloc === 'grille' ? 20 : PARTIES[c].taille;   // V47 ; V48 : les nombres des dalles
const AVEC_CADRE = ['nombre', 'ensemble', 'joueurs', 'videos', 'qr', 'regles', 'reponse', 'temoignages', 'u-nom', 'u-resume', 'u-histoire'];
const avecCadre = b => AVEC_CADRE.includes(b) || /^f-/.test(b || '');   // V41 : les cartes des personnages aussi   // V40 : les blocs qui ont un cadre (une carte)
const FONDS_CADRE = [['#0b1513', 'Nuit'], ['#10201c', 'Vert sombre'], ['#16213a', 'Bleu nuit'], ['#2b1d2e', 'Prune'], ['#33261a', 'Brun'], ['#000000', 'Noir'], ['#e9e1d3', 'Ivoire'], ['#ffffff', 'Blanc']];
function qAllure(e, m, pre){   // V40 : l'allure de la partie principale du bloc ; V56 : sur une ligne d'outils (G I S ab, la police, la taille, le surligneur, la couleur, la position)
  const pol = POLICES.some(x => x[0] === e.police) ? e.police : '';
  const A = (k, v) => ({gras: 'forme:gras', ital: 'forme:italique', barre: 'deco:barre|'}[k] || ({soul: 'deco:souligne|', scoul: 'deco:souligneCouleur|', surl: 'deco:surligne|', police: 'pol:', encre: 'encre:', align: 'align:'}[k] + (v || '')));
  return '<div class="q-pres">' + outilsT({A, gras: grasDe(e), ital: !!e.italique, soul: e.souligne || '', scoul: e.souligneCouleur || '', scouls: ENCRES, barre: !!e.barre, police: pol, pol0: 'D’origine',
    tailleId: pre + 'Taille', surl: e.surligne || '', encre: e.couleur || '', encres: ENCRES, align: (m && m.align) || 'left'}) + '</div>';
}
function qPartie(eb, cle, pre, traits){   // V40 (Luc : « la touche valider, et là, de nouveau, je peux avoir sa police, son caractère gras, son italique, et le fond de la couleur de la touche » ;
  // « je veux pouvoir choisir la couleur […] des petites touches ou des grandes touches ») : l'allure d'une partie du bloc (les chiffres, les touches, le nom) ; V56 : sa ligne d'outils
  // traits : sur la carte d'un personnage, la couleur du trait sous son nom (la sienne)
  const o = (eb.parties || {})[cle] || {}, pol = POLICES.some(x => x[0] === o.police) ? o.police : '', a = v => 'part:' + cle + '|' + v, touche = cle === 'touche';
  const f0 = o.forme || forme0(eb), gras = cle === 'chiffres' || cle === 'nom' ? o.gras !== false : o.gras === true;   // les chiffres (V41 : le nom d'un personnage) sont gras d'origine
  const carte = cle === 'nom' && /^f-/.test(eb.bloc || '');   // le nom sur la carte : son trait d'origine (sa forme ; « Sans trait »)
  const A = (k, v) => a({gras: 'gras|', ital: 'italique|', soul: 'souligne|', scoul: 'scoul|', barre: 'barre|', surl: 'surligne|', police: 'pol|', encre: 'couleur|', fond: 'fond|'}[k] + (v || ''));
  return '<div class="q-pres q-partie">' + outilsT({A, gras, ital: !!o.italique, soul: o.souligne || '', sansTrait: carte, traits: carte ? traits : null, scoul: o.souligneCouleur || '', scouls: carte ? null : ENCRES,
    barre: !!o.barre, police: pol, pol0: 'D’origine', tailleId: pre + 'T-' + cle,   // V57 (Luc, 08/12 : « Il me manque pour le nombre, le type d'écriture "D'origine" ») : comme partout
    tailles: touche ? {A: k => a('forme|' + k), v: f0, L: [['petite', 'Petite'], ['moyenne', 'Moyenne'], ['grande', 'Grande']], titre: 'La taille de la touche'} : null,
    surl: touche ? undefined : o.surligne || '', encre: o.couleur || '', encres: ENCRES, fond: touche ? o.fond || '' : undefined, fonds: touche ? COULEURS_TOUCHE : null, fondTitre: 'Le fond de la touche'}) + '</div>';
}
/* V101 : « Le cadre », le même partout (un bloc, une fenêtre, la fenêtre d'attente) : sans, plein ou flou ; son fond, son bord ; ses coins. A(k, v) : l'action ; d : ce qu'il montre sans réglage */
const COINS_T = [['carre', 'Carrés'], ['arrondi', 'Arrondis'], ['rond', 'Très arrondis']];
function cadreLignes(A, C0, d){ const C = C0 || {}, f = ['sans', 'plein', 'flou'].includes(C.forme) ? C.forme : d.forme, co = COINS_T.some(x => x[0] === C.coins) ? C.coins : d.coins;
  let h = `<div class="q-cadre"><div class="oui-non"><span>Le cadre</span><div class="seg">${[['sans', 'Sans'], ['plein', 'Plein'], ['flou', 'Flou']].map(([k, t]) => qPuce(A('forme', k), f === k, t)).join('')}</div></div>`;
  if(f !== 'sans') h += `<div class="ligne-coul">${d.fond ? `<span class="lib">Son fond</span>${ddCoul('Son fond', v => A('fond', v), C.fond || '', FONDS_CADRE, 'fond')}` : ''}<span class="lib">Son bord</span>${ddCoul('Son bord', v => A('bord', v), C.bord || '', ENCRES, 'bord')}</div>`;   // V56
  return h + `<div class="oui-non"><span>Les coins</span><div class="seg">${COINS_T.map(([k, t]) => qPuce(A('coins', k), co === k, t)).join('')}</div></div></div>`; }
function qPlace(eb, pre, b, vu, cache, allure, nom){   // V40 : « Le bloc », à la fin : montré ou caché, son cadre (sans, plein, flou ; son fond, son bord), sa largeur, sa hauteur
  // V62 : allure (l'allure de tout le bloc) : au bout de son titre ; nom : « La carte » (la fiche type)
  const t = nom || 'Le bloc', tp = nom ? 'carte' : '';
  let h = allure && !cache ? ztTitre(t, 'b|' + eb.id, allure(), {oeil: vu, tp, quoi: nom ? 'toute la carte' : 'tout le bloc'}) : vu ? qTitreOeil(t, vu, tp) : tp ? qTitreP(t, tp) : qTitre(t);   // V58 : l'œil juste après « Le bloc »
  if(cache) return h;
  { const ac = avecCadre(b);   // V101 (Luc : « pouvoir manipuler tous les éléments où il y a un cadre ») : tous les blocs ont « Le cadre » (ceux d'avant la V101 : sans) ; et leurs coins
    h += cadreLignes((k, v) => 'carte:' + k + '|' + v, eb.carte, {forme: ac ? (QE().cadre0 ? QE().cadre0(b) : ((QE().CADRE0 || {})[b] || 'plein')) : 'sans', coins: ac ? 'arrondi' : 'carre', fond: true}); }
  return h + `<div class="ligne-pas"><span class="lib-pas">Largeur</span><div id="${pre}L"></div><span class="lib-pas">Hauteur</span><div id="${pre}H"></div></div>` + (nom ? '' : htmlEffet(eb, eb.id));   // V66 : son effet visuel
}
function bacEnColonne(p, eb){ const m = mise(p, format, eb.id), [W, H] = FORMATS[format]; return m.h/100*H > m.l/100*W*1.15; }   // comme le moteur : plus haut que large
function formerBac(p, eb, col){   // V39 : « En ligne » / « En colonne » : le bac change de forme, à la même place ; les pions suivent sa forme
  const m = mise(p, format, eb.id), [W, H] = FORMATS[format], n = Math.max(1, ((p.enigme || {}).personnages || []).length), pc = format === 'pc';
  const w = col ? (pc ? 120 : 96) : Math.min(W*(pc ? .5 : .92), 110 + n*(pc ? 86 : 64)), h = col ? Math.min(H*.9, 60 + n*(pc ? 100 : 78)) : (pc ? 110 : 76);
  m.l = +(w/W*100).toFixed(1); m.h = +(h/H*100).toFixed(1);
  if(m.x + m.l > 100) m.x = +Math.max(0, 100 - m.l).toFixed(1);
}
function presenter(p, eb, act, x){   // V37-V38 : la présentation d'un bloc (énigme ou paramétrage) : rend true si c'en était
  if(act === 'part'){ const [c, k, v] = String(x).split('|'), T = eb.parties = eb.parties || {}, o = T[c] = T[c] || {};   // V40 : une partie du bloc
    if(k === 'pol'){ if(v) o.police = v; else delete o.police; }
    else if(k === 'gras' && (c === 'chiffres' || c === 'nom')){ if(o.gras === false) delete o.gras; else o.gras = false; }   // gras d'origine : la touche les rend fins
    else if(k === 'gras' || k === 'italique'){ if(o[k]) delete o[k]; else o[k] = true; }
    else if(k === 'forme') o.forme = v;
    else if(k === 'barre'){ if(o.barre) delete o.barre; else o.barre = true; }   // V56
    else if(['fond', 'couleur', 'souligne', 'scoul', 'surligne'].includes(k)){ const c2 = k === 'scoul' ? 'souligneCouleur' : k; if(v) o[c2] = v; else delete o[c2]; }
    if(!Object.keys(o).length) delete T[c]; if(!Object.keys(T).length) delete eb.parties;
    changer(true); return true; }
  if(act === 'carte'){ const [k, v] = String(x).split('|'), c = eb.carte = eb.carte || {};   // V40 : le cadre du bloc
    if(k === 'forme') c.forme = v; else if(v) c[k] = v; else delete c[k];
    changer(true); return true; }
  if(act === 'zone'){ const [k, pr, v] = String(x).split('|'), Z = eb.zones = eb.zones || {}, o = Z[k] = Z[k] || {};   // V62 : la mise en page d'une écriture
    if(pr === 'gras' || pr === 'italique'){ const c = zCalc(eb, k) || {}; o[pr] = !(typeof o[pr] === 'boolean' ? o[pr] : !!(pr === 'gras' ? c.gras : c.ital)); }
    else if(pr === 'barre'){ if(o.barre) delete o.barre; else o.barre = true; }
    else if(['souligne', 'souligneCouleur', 'surligne', 'police', 'couleur', 'fond', 'align'].includes(pr)){ if(v) o[pr] = v; else delete o[pr]; }
    if(!Object.keys(o).length) delete Z[k]; if(!Object.keys(Z).length) delete eb.zones;
    changer(true); return true; }
  if(act === 'pol'){ if(x) eb.police = x; else delete eb.police; changer(true); return true; }
  if(act === 'encre'){ if(x) eb.couleur = x; else delete eb.couleur; changer(true); return true; }
  if(act === 'deco'){ const [k, v] = String(x).split('|');   // V56 : souligné (sa forme, la couleur du trait), barré, surligné
    if(k === 'barre'){ if(eb.barre) delete eb.barre; else eb.barre = true; }
    else if(['souligne', 'souligneCouleur', 'surligne'].includes(k)){ if(v) eb[k] = v; else delete eb[k]; }
    changer(true); return true; }
  if(act === 'forme'){ basculer(eb, x); return true; }
  if(act === 'align'){ mise(p, format, eb.id).align = x; changer(true); return true; }
  return false;
}
function brancherPres(p, eb, pre, suite){   // la taille, la largeur, la hauteur du bloc ouvert (son élément, sur ce format) ; V54 : suite (la fiche type : toutes les cartes)
  const m = mise(p, format, eb.id), fin = () => { if(suite) suite(); changer(true); };
  if($(pre + 'Taille')) pas($(pre + 'Taille'), () => +m.taille || 16, v => { m.taille = v; fin(); }, {mini: 6, maxi: 60, saut: 1, unite: '', fleches: true});
  if($(pre + 'L')) pas($(pre + 'L'), () => +m.l, v => { m.l = v; fin(); }, {mini: 5, maxi: 100, saut: 2, unite: ' %', fleches: true});
  if($(pre + 'H')) pas($(pre + 'H'), () => +m.h, v => { m.h = v; fin(); }, {mini: 3, maxi: 400, saut: 1, unite: ' %', fleches: true});
  document.querySelectorAll('#panneau .zt-taille[data-ztk]').forEach(z => { const k = z.dataset.ztk;   // V62 : la taille des lettres d'une écriture
    pas(z, () => +((eb.zones || {})[k] || {}).taille || (zCalc(eb, k) || {}).taille || 16, v => { const Z = eb.zones = eb.zones || {}; (Z[k] = Z[k] || {}).taille = v; fin(); }, {mini: 6, maxi: 120, saut: 1, unite: '', fleches: true}); });
  Object.keys(PARTIES).forEach(c => { const z = $(pre + 'T-' + c); if(z) pas(z, () => +((eb.parties || {})[c] || {}).taille || taille0(eb, c),   // V40 : la taille des lettres d'une partie
    v => { const T = eb.parties = eb.parties || {}; (T[c] = T[c] || {}).taille = v; fin(); }, {mini: 8, maxi: 120, saut: 1, unite: '', fleches: true}); });
}
/* V64 (Luc, 08/12 : « On va enlever les étiquettes où il est marqué facile. Et le chapitre, là où il est marqué à plusieurs, facile, sympathique, ça on va l'enlever ») :
   plus d'étiquette Facile / Réflexion / Sympathique, plus de partie « À plusieurs » (b.pour reste dans les données) */
/* V86 (Luc, 10/12 : « Énigme choisie : <nom> » ; « Rajouter une énigme » ; « Énigme 1 : … », « Énigme 2 : … » ; en bas de La réponse, « Ajouter une réponse »,
   « Réponse 1 », « Réponse 2 », qui commence par « Quel type de réponse désirez-vous ? ») : X.plus.reponses (moteur : Enigmes.normaliser) ; enigme: true = une énigme de plus du tableau */
const TYPES_REP = [['texte', 'Une réponse écrite'], ['chiffres', 'Un code en chiffres']];
const repsPlus = X => (X.plus && X.plus.reponses || []).map((r, i) => ({r, i}));
function qRepUne(r, i, titre){
  if(r.enq) return `<div class="q-rp" data-rpi="${i}">${qTitre(titre)}`   // V98 : une énigme entière : sa sorte, ce qu'on lit au-dessus, puis elle-même
    + `<div class="champ"><span class="lib">Quel type de réponse désirez-vous ?</span><div data-rptype="${i}"></div></div>`
    + qChamp('Ce qui est écrit au-dessus', `plus.reponses.${i}.question`, r.question)
    + `<div class="onglets-dos q-fenp q-sous-o" role="tablist" aria-label="${esc(titre)}"><button type="button" role="tab" class="dos" data-a="fenp:sous:${i}">Ouvrir ${esc(titre.replace(/^É/, 'l’é'))}</button></div>`
    + `<div class="rangee"><button type="button" class="petit" data-a="rpRetire:${i}">Retirer cette énigme</button></div></div>`;
  return `<div class="q-rp" data-rpi="${i}">${qTitre(titre)}`
    + `<div class="champ"><span class="lib">Quel type de réponse désirez-vous ?</span><div data-rptype="${i}"></div></div>`
    + qChamp('La question', `plus.reponses.${i}.question`, r.question)
    + `<div class="champ"><span class="lib">Les bonnes réponses (séparées par une virgule)</span><input type="text" data-rpok="${i}" value="${esc(r.acceptes.join(', '))}" placeholder="${r.type === 'chiffres' ? 'ex. : 1203' : 'ex. : coffre, le coffre'}"></div>`
    + qChamp('La touche', `plus.reponses.${i}.bouton`, r.bouton)
    + `<div class="rangee"><button type="button" class="petit" data-a="rpRetire:${i}">Retirer ${r.enigme ? 'cette énigme' : 'cette réponse'}</button></div></div>`;
}
function qRepPlus(X){
  const L = repsPlus(X).filter(z => !z.r.enigme);
  return (L.length ? qTitre('Réponse 1 : celle du dessus') : '') + L.map((z, k) => qRepUne(z.r, z.i, 'Réponse ' + (k + 2))).join('')
    + (repsPlus(X).length < 3 ? '<div class="rangee"><button type="button" class="petit q-rajout" data-a="rpPlus">＋ Ajouter une réponse</button></div>' : '');
}
function brancherRepPlus(p, box){
  const X = p.enigme;
  box.querySelectorAll('[data-rptype]').forEach(d => { const i = +d.dataset.rptype, r = X.plus.reponses[i]; if(!r) return;
    const E = QE(), T = r.enigme && E && E.TYPES_ENQ ? Object.entries(E.TYPES_ENQ) : TYPES_REP;   // V98 : une énigme rajoutée : toutes les sortes
    liste(d, T, r.type, v => { if(v === r.type) return; r.type = v; if(r.enigme && E.TYPES_SOUS[v]) r.enq = E.sousNeuve(v); else delete r.enq; changer(true); rendreQ(p); }); });
  box.querySelectorAll('[data-rpok]').forEach(c => c.addEventListener('input', () => { const r = X.plus.reponses[+c.dataset.rpok]; if(!r) return;
    r.acceptes = c.value.split(',').map(s => s.trim()).filter(Boolean); changer(); }));
}
function ajouterRep(p, enigme){
  const X = p.enigme; X.plus.reponses = X.plus.reponses || []; if(X.plus.reponses.length >= 3) return;
  const n = X.plus.reponses.filter(r => !!r.enigme === enigme).length;
  if(enigme){ const r = {nom: '', type: 'texte', question: 'Énigme ' + (n + 2), acceptes: [], bouton: 'Valider', enigme: true}; r.enq = QE().sousNeuve('texte', r); X.plus.reponses.push(r);   // V98 : une énigme entière (Énigme 2 : texte, d'abord)
    const rb = X.blocs.find(b => b.id === 'reponse'); if(rb && rb.cache){ rb.cache = false; delete rb.neuf; } changer(true); return; }   // elle se joue dans « La réponse » : visible
  X.plus.reponses.push({nom: '', type: 'texte', question: enigme ? 'Énigme ' + (n + 2) + ' : quelle est la réponse ?' : 'Réponse ' + (n + 2), acceptes: [], bouton: 'Valider', ...(enigme ? {enigme: true} : {})});
  qOuvert = enigme ? 'enq' + (X.plus.reponses.length - 1) : 'reponse';
  changer(true); rendreQ(p);
}
function intHtml(){   // V86 : « Intérieur » et le joystick (la photo d'une énigme ; une image de la page a les siens, à côté de son carré)
  const bj = (d, t, l) => `<button type="button" class="ot-b${d === 'c' ? '' : ' tenir'}" data-icad="${d}" aria-label="${esc(l)}" title="${esc(l)}">${t}</button>`;
  return '<span class="lib-pas">Intérieur</span><div data-int></div>' + `<span class="lib-pas">Dans le cadre</span><span class="joy" data-joy role="group" aria-label="La photo dans son cadre">${bj('h', '▲', 'La photo vers le haut')}${bj('g', '◀', 'La photo vers la gauche')}${bj('c', '⊙', 'La photo au milieu')}${bj('d', '▶', 'La photo vers la droite')}${bj('b', '▼', 'La photo vers le bas')}</span>`;
}
function brancherInt(root, m, id){
  const zi = root.querySelector('[data-int]'), jz = root.querySelector('[data-joy]'); if(!zi || !jz) return;
  const g = () => { if(!(+m.iz > 100)) delete m.iz; if(m.ix === 50 || m.ix == null) delete m.ix; if(m.iy === 50 || m.iy == null) delete m.iy; changer(true); };
  pas(zi, () => +m.iz || 100, v => { m.iz = v; g(); }, {mini: 100, maxi: 400, saut: 5, unite: ' %'});
  const DIR = {g: [1, 0], d: [-1, 0], h: [0, 1], b: [0, -1]}, bord = x => Math.max(0, Math.min(100, Math.round(x*10)/10));
  const lire = () => ({ix: m.ix == null ? 50 : +m.ix, iy: m.iy == null ? 50 : +m.iy, iz: +m.iz || 100});
  jz.addEventListener('pointerdown', ev => { const t = ev.target.closest('[data-icad]'), D = t && DIR[t.dataset.icad]; if(!D) return; const w = lire(), j = M();
    tenir(ev, t, {pas: 1, vitesse: 10, bouger: d => { w.ix = bord(w.ix + D[0]*d); w.iy = bord(w.iy + D[1]*d); if(j && j.cadrerEl) j.cadrerEl(id, w); }, fin: () => { m.ix = w.ix; m.iy = w.iy; g(); }}); });
  jz.onclick = ev => { const t = ev.target.closest('[data-icad]'); if(!t) return; const d = t.dataset.icad; if(d !== 'c' && ev.detail) return;
    if(d === 'c'){ delete m.ix; delete m.iy; } else { const w = lire(); m.ix = bord(w.ix + DIR[d][0]); m.iy = bord(w.iy + DIR[d][1]); } g(); };
}
const Q_TRONC = ['titre', 'photo', 'texte', 'son', 'video'];
/* V98 (Luc : « un chapitre Gestion des réponses multiples : Quand pas la totalité des réponses (pour celui qui a répondu, pour ceux qui n'ont pas répondu) ;
   Quand toutes les réponses (réponse fausse, réponse correcte) ») : chaque onglet ouvre sa fenêtre ; les mêmes que celles de « La réponse » (une seule fenêtre, deux portes) :
   « Pour celui qui a répondu » = « En attente » (attente) ; « Réponse fausse » = « Une mauvaise réponse » (faux) ; « Réponse correcte » = « Quand c'est trouvé » (bon) ;
   « Pour ceux qui n'ont pas répondu » : la nouvelle (pasrep), montrée sur les autres téléphones quand une réponse est trouvée et qu'il en manque */
let gmTab = 'part';
function gestionQ(X, n){
  const o = qOuvert === 'multi', F = X.fenP || {}, T = (k, t) => `<button type="button" role="tab" class="dos" data-gm="${k}"${F[k] ? '' : ' disabled'}>${t}</button>`;
  return `<div class="q-ligne q-gm${o ? ' q-ouv' : ''}" data-b="multi"><button type="button" class="q-btn q-etiq" aria-expanded="${o}"><span class="q-nom">Gestion des réponses multiples</span></button>`
    + `<div class="q-dos q-gm-c" data-qchap="1"${o ? '' : ' hidden'}>`
    + `<div class="onglets-dos ouvert" role="tablist" aria-label="Gestion des réponses multiples">${[['part', 'Quand pas la totalité des réponses'], ['tout', 'Quand toutes les réponses']].map(([v, t]) => `<button type="button" role="tab" class="dos" aria-selected="${gmTab === v}" data-gmt="${v}">${t}</button>`).join('')}</div>`
    + `<div class="dossier"><p class="q-aide">${gmTab === 'part' ? 'Quand plusieurs énigmes ou plusieurs réponses sont à trouver : une réponse trouvée, il en manque encore. Chaque onglet ouvre sa fenêtre.' : 'Quand toutes les réponses sont données : la fenêtre d’une réponse fausse, celle d’une réponse correcte. Ce sont les mêmes que dans « La réponse ».'}</p>`
    + `<div class="onglets-dos q-fenp" role="tablist">${gmTab === 'part' ? T('attente', 'Pour celui qui a répondu') + T('pasrep', 'Pour ceux qui n’ont pas répondu') : T('faux', 'Réponse fausse') + T('bon', 'Réponse correcte')}</div></div></div></div>`;
}   // V98 : le tronc commun de la page énigme
function supprimerEnigme1(p){   // V99 : Énigme 1 supprimée : l'Énigme 2 prend sa place ; sans autre énigme, la page redevient un tableau (ses éléments restent)
  const X = p && p.enigme; if(!X) return; finSolution(); const L = (X.plus && X.plus.reponses) || [], k = L.findIndex(r => r && r.enigme && r.enq);
  if(k >= 0){ const N = L[k].enq; N.plus = N.plus || {}; N.plus.reponses = L.filter((r, i) => i > k && r && r.enigme); N.troncV99 = true; N.tronc = Q_TRONC0.slice();
    N.blocs.forEach(b => { if(Q_TRONC0.includes(b.id)) b.cache = true; }); p.enigme = QE().normaliser(N); assurerBlocs(p); }
  else { const ids = p.elements.filter(e => e.type === 'bloc').map(e => e.id); p.elements = p.elements.filter(e => e.type !== 'bloc'); ['tel', 'pc'].forEach(f => ids.forEach(id => { if(p.mises[f]) delete p.mises[f][id]; }));
    if(p.repart) Object.keys(p.repart).forEach(c => { if(/\.|:/.test(c) || ids.includes(c)) delete p.repart[c]; }); delete p.enigme; delete p.type; }
  sel.el = null; qPage = ''; qOuvert = 'enigmes'; famille = 'enigme'; changer(true); rendreCote(); rendrePanneau(); appliquer();
}
function rendreQVide(p){   // V99 (Luc) : un tableau sans énigme : « Énigme 1 », vide, et la liste des énigmes ; en choisir une fait de la page une énigme (ses éléments restent)
  const box = $('pgEnigme'), E = QE(); if(!box || !E) return;
  box.innerHTML = `<div class="q-blocs"><div class="q-ligne q-enqs q-ouv" data-b="enigmes"><div class="q-dos q-enq-c" data-qchap="1">`
    + `<div class="onglets-dos ouvert q-enq-o" role="tablist" aria-label="Les énigmes"><button type="button" role="tab" class="dos" aria-selected="true" data-qenq="-1">Énigme 1</button></div>`
    + `<div class="dossier q-enq-d"><div class="q-choix"><div id="qChoix" class="q-choix-dd" data-vide="Choisir l’énigme" aria-label="L’énigme"></div></div>`
    + `<p class="q-aide">Choisis une énigme : elle se pose sur cette page, avec ce qui y est déjà.</p></div></div></div></div>`;
  liste($('qChoix'), P.enigmes.map((z, i) => [z.id, (i + 1) + '. ' + (z.nom || 'Sans nom')]), '', v => {
    const z = trouver(P.enigmes, v), j = jeuCourant(); if(!z) return;
    p.type = 'enigme'; p.enigme = modeleQ(z); if(p.enigme.plan && p.enigme.plan.fond !== 'dessin' && !trouver(P.images, p.enigme.plan.fond)) p.enigme.plan.fond = 'dessin';
    assurerBlocs(p); if(j && Array.isArray(j.enigmes) && !j.enigmes.includes(z.id)) j.enigmes.push(z.id);
    famille = 'enigme'; qPage = ''; qOuvert = 'enigmes'; changer(true); rendreCote(); rendrePanneau(); appliquer(); });
}
function rendreQ(p){
  const box = $('pgEnigme'), E = QE(); if(!box || !E) return;
  if(qPage !== p.id){ qPage = p.id; qSol = false; qPhoto = ''; qOutil = ''; msgVu = ''; qVar = {}; indOuv = -1; fenPh = ''; const e0 = elCourant(); qOuvert = e0 && e0.type === 'bloc' ? e0.bloc : ''; }   // V37 : un bloc choisi dans l'aperçu
  p.enigme = E.normaliser(p.enigme); assurerFenP(p, fenCles(p.enigme));   // V97 : ses fenêtres, faites comme des pages
  if(assurerVideoTexte(p)) changer(true);   // V97 : plus de texte attaché à la vidéo : un texte de la page
  const X = p.enigme, q = trouver(P.enigmes, X.source), num = q ? P.enigmes.indexOf(q) + 1 : 0;
  /* V98 (Luc : « dans la case « Les énigmes », les onglets Énigme 1, Énigme 2, puis dans chaque énigme les onglets « Énigme » (la liste des énigmes, dépliée),
     « La réponse », « Les indices » ») : le tronc commun (le titre, la photo, le texte, la bande sonore, la vidéo), puis un seul chapitre « Les énigmes » */
  const SOUS = !!(FENW && FENW.cle === 'sous'), R = SOUS ? pageReelle() : p, XR = R.enigme, ici = SOUS ? FENW.k : -1;
  const enqB = id => !Q_TRONC.includes(id);
  if(qOuvert && qOuvert !== 'enigmes' && !(qOuvert === 'multi' && !SOUS) && !X.blocs.some(b => b.id === qOuvert)) qOuvert = SOUS ? 'enigmes' : '';
  if(Q_TRONC.includes(qOuvert)) qOuvert = 'enigmes';   // V99 : le tronc commun est fait d'éléments de la page
  const ouvE = SOUS || (!!qOuvert && qOuvert !== 'multi' && enqB(qOuvert)), ong = qOuvert === 'reponse' ? 'reponse' : qOuvert === 'indices' ? 'indices' : qOuvert === 'pieges' ? 'pieges' : 'enigme';   // V98 (Luc) : « Les pièges », leur onglet
  const enqs = [{n: 1, i: -1}].concat(repsPlus(XR).filter(z => z.r.enigme).map((z, k) => ({n: k + 2, i: z.i})));
  const haut = $('panneau').scrollTop;
  const nomQ = q ? q.nom || 'Sans nom' : X.source ? (X.titre || '').trim() : '';   // une énigme vierge : « Choisir l’énigme »   // V86 : sans énigme de la galerie, son titre
  const ligneQ = (b, k) => `<div class="q-ligne${b.cache ? ' cache' : ''}${b.id === qOuvert ? ' ouvert' : ''}" data-b="${b.id}">`
      + `<button type="button" class="q-btn" aria-expanded="${b.id === qOuvert}"><span class="q-nom">${esc(E.NOMS[b.id])}</span>${b.cache ? '<small>caché</small>' : ''}</button>`
      + (b.id === qOuvert ? `<div class="dossier q-dos">${dossierQ(p, X, b)}${SOUS || sansBlocQ(p, b.id) ? '' : ligneBloque(p, elBloc(p, b.id))}</div>` : '') + '</div>';   // V100 : « Bloquer à sa place »
  const tronc = XR.blocs.filter(b => Q_TRONC.includes(b.id));
  const eB = X.blocs.filter(b => enqB(b.id) && !['reponse', 'indices', 'pieges'].includes(b.id)), pb = X.blocs.find(b => b.id === 'pieges');
  const rb = X.blocs.find(b => b.id === 'reponse'), ib = X.blocs.find(b => b.id === 'indices'), rS = SOUS ? XR.plus.reponses[ici] : null;
  const gal = `<div class="q-choix q-choisie"><span>Énigme choisie : ${nomQ ? `<b>${esc(nomQ)}</b>` : '<i>aucune</i>'}</span></div>`   // V99 : la même ligne pour chaque énigme (une nouvelle : « aucune »)   // V98 (Luc : « la case qu'on touche, et les choix se déplient ») : une seule case, la liste par-dessus
    + `<div class="q-choix"><div id="qChoix" class="q-choix-dd" data-vide="Choisir l’énigme" aria-label="L’énigme"></div></div>`;
  const pan = (v, h) => `<div class="q-pan" data-qpan="${v}"${ong === v ? '' : ' hidden'}>${h}</div>`;
  const corpsE = `<div class="onglets-dos ouvert q-enq-o" role="tablist" aria-label="Les énigmes">${enqs.map(z => `<button type="button" role="tab" class="dos" aria-selected="${z.i === ici}" data-qenq="${z.i}">Énigme ${z.n}</button>`).join('')}`
      + (repsPlus(XR).length < 3 ? '<button type="button" class="dos ajout" data-qenq="plus" aria-label="Rajouter une énigme" title="Rajouter une énigme">＋</button>' : '') + '</div>'
    + `<div class="dossier q-enq-d"><div class="onglets-dos ouvert q-enq-s" role="tablist" aria-label="Énigme ${(enqs.find(z => z.i === ici) || {n: 1}).n}">${[['enigme', 'Énigme'], ['reponse', 'La réponse'], ['pieges', 'Les pièges'], ['indices', 'Les indices']].map(([v, t]) => `<button type="button" role="tab" class="dos" aria-selected="${ong === v}" data-qong="${v}">${t}</button>`).join('')}</div>`
    + `<div class="dossier q-enq-p">`
    + pan('enigme', `<div class="dos-tete"><span><b class="dos-sorte">Énigme ${(enqs.find(z => z.i === ici) || {n: 1}).n}</b></span><button type="button" class="dos-suppr" data-qsupp="1" title="${SOUS || !enqs[1] ? 'Supprimer cette énigme' : 'Supprimer cette énigme : l’Énigme 2 prend sa place'}">Supprimer</button></div>`   // V99 : « Supprimer » dans l'onglet, comme pour les autres éléments
      + gal + (eB.length ? `<div class="q-blocs">${eB.map(ligneQ).join('')}</div>` : ''))
    + pan('reponse', rb ? `<div class="q-blocs">${ligneQ(rb, 0)}</div>` : '<p class="note">Ce plateau se gagne en le traversant : pas de réponse à écrire.</p>')
    + pan('pieges', pb ? `<div class="q-blocs">${ligneQ(pb, 0)}</div>` : '')
    + pan('indices', ib ? `<div class="q-blocs">${ligneQ(ib, 0)}</div>` : '') + '</div></div>';
  box.innerHTML = (SOUS ? '' : outilsQ(p, X))   // V44 ; V57 : « Construire avec une IA »
    /* V99 (Luc) : la famille « Énigmes » de la page : directement les onglets Énigme 1 | Énigme 2 | ＋ ; le titre, la photo, le texte, le son, la vidéo sont
       des éléments de la page (Titres, Images, Textes, Sons) ; « Gestion des réponses multiples » : une étiquette, seulement à partir de 2 énigmes ou 2 réponses */
    + `<div class="q-blocs"><div class="q-ligne q-enqs q-ouv" data-b="enigmes"><div class="q-dos q-enq-c" data-qchap="1">${corpsE}</div></div>` + (repsPlus(XR).length ? gestionQ(XR) : '') + '</div>'
    + (SOUS ? '' : `<div class="rangee">${blocsLibres(p) ? '<button type="button" class="petit" id="qDispo">⤢ Remettre la disposition proposée</button>' : ''}<button type="button" class="petit" id="qDepart">↩ Repartir de la proposition de départ</button></div>`);
  $('panneau').scrollTop = haut;
  if($('qDepart')) confirmer($('qDepart'), () => { finSolution(); const y = p.enigme; p.enigme = q ? modeleQ(q) : E.modele(y.modele, null); if(!q) p.enigme.source = y.source;   // V47
    if(p.enigme.plan && p.enigme.plan.fond !== 'dessin' && !trouver(P.images, p.enigme.plan.fond)) p.enigme.plan.fond = 'dessin'; assurerBlocs(p); changer(true); rendreQ(p); });
  if($('qDispo')) confirmer($('qDispo'), () => { finSolution(); remettreDisposition(p); changer(true); rendreQ(p); });
  const eb = qOuvert ? elBloc(p, qOuvert) : null;   // V37 : la taille, la largeur, la hauteur du bloc ouvert (son élément, sur ce format)
  if(eb) brancherPres(p, eb, 'q');
  if(eb && qOuvert === 'photo') brancherInt(box, mise(p, format, eb.id), eb.id);   // V86 : l'intérieur de la photo, sur ce format
  const qChoisir = v => {   // V98 : la liste dépliée des énigmes (onglet « Énigme » de chaque énigme : la même pour Énigme 1, 2, 3)
    const z = trouver(P.enigmes, v); if(!z) return;   // V57 : l'énigme choisie ; les blocs dessous s'y adaptent
    if(typeQ(z) !== p.enigme.modele){ finSolution(); const t = p.enigme.titre; p.enigme = modeleQ(z); p.enigme.titre = t;   // une autre sorte : la proposition du stock (le titre reste)
      if(p.enigme.plan && p.enigme.plan.fond !== 'dessin' && !trouver(P.images, p.enigme.plan.fond)) p.enigme.plan.fond = 'dessin'; if(SOUS) sousApres(p, R); else assurerBlocs(p); changer(true); rendreQ(p); return; }
    p.enigme.source = z.id; if(SOUS) sousApres(p, R); changer(); rendreQ(p); };
  if($('qChoix')) liste($('qChoix'), P.enigmes.map((z, i) => [z.id, (i + 1) + '. ' + (z.nom || 'Sans nom')]), q ? q.id : '', qChoisir);
  ZC = null;   // V62
  brancherRepPlus(p, box);   // V86
  box.querySelectorAll('[data-intc]').forEach(g => { const c = [X.cartes].concat(X.plus.cartes || []).flatMap(C => C.liste || []).find(z => z.id === g.dataset.intc); if(c) brancherInt(g, c, null); });   // V86 : les photos des cartes
  box.querySelectorAll('[data-into]').forEach(g => { const R = X.ordre; if(!R) return; const c = g.dataset.into === 'puzzle' ? R : R.liste[+g.dataset.into]; if(c) brancherInt(g, c, null); });   // V89 : les images à ranger, la photo du puzzle
  if(qOutil === 'gpt') brancherGPT(p);   // V44
  const cq = $('qMeneurQR'); if(cq) try{ QR.dessiner(cq, lienMeneur(p), {px: 4}); }catch(e){ cq.hidden = true; }   // V52 : le QR code de l'écran du meneur
  brancherFenPas();   // V95 : les ▲▼ de « La fenêtre »
}
function armerQ(b, t){   // V47 : retirer en deux touches (« Sûr ? Toucher encore ») ; rend true à la première
  if(b.dataset.arme) return false;
  b.dataset.arme = '1'; b.textContent = 'Sûr ? Toucher encore'; setTimeout(() => { if(b.isConnected){ delete b.dataset.arme; b.textContent = t; } }, 4000); return true;
}
function brancherQ(){
  const box = $('pgEnigme');
  box.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.k, p = qPagePlan(); if(!k || !p) return;
    if(k === 'ordre.code'){ codeOrdre(p, e.target.value); return; }   // V69 : chaque case prend son numéro
    qPoser(p.enigme, k, e.target.value); changer();
    if(/^(son|plus\.son\.\d+)\.texte$/.test(k) && e.target.value.trim() && montrerNeuf(p, 'son')){ const c0 = e.target.selectionStart; changer(true); rendreQ(p);   // V67 : la bande sonore écrite : elle se montre (V68 : chacune)
      const z = box.querySelector('[data-k="' + k + '"]'); if(z){ z.focus(); try{ z.setSelectionRange(c0, c0); }catch(_){} } }
    const kn = /^(?:plus\.)?(son|video)(?:\.\d+)?\.texte$/.exec(k);   // V77 : tout effacé : le chapitre se cache de nouveau (barré)
    if(kn && !e.target.value.trim() && cacherNeuf(p, kn[1])){ changer(true); rendreQ(p); const z = box.querySelector('[data-k="' + k + '"]'); if(z) z.focus(); }
    if(k.startsWith('grille.signes.')){ const n = box.querySelector('.q-gr [data-a="gcase:' + k.split('.')[2] + '"]'); if(n) n.textContent = e.target.value; }   // V48
    const sr = $('qSansRep'); if(sr && k.startsWith('reponse.acceptes')) sr.hidden = p.enigme.reponse.acceptes.some(s => s.trim());
  });
  box.addEventListener('click', e => {
    const p = qPagePlan(); if(!p) return;
    const X = p.enigme, E = QE();
    const rpb = e.target.closest('[data-a=rpPlus],[data-a=enqPlus],[data-a^="rpRetire:"]');   // V86 : une réponse, une énigme de plus
    if(rpb){ const a = rpb.dataset.a; if(a === 'rpPlus' || a === 'enqPlus'){ ajouterRep(p, a === 'enqPlus'); return; }
      if(armerQ(rpb, rpb.textContent)) return; X.plus.reponses.splice(+a.split(':')[1], 1); if(qOuvert.indexOf('enq') === 0) qOuvert = ''; changer(true); rendreQ(p); return; }
    const ob = e.target.closest('.q-obtn');   // V44 : « Avec ChatGPT », « Les photos à faire »
    if(ob){ const id = ob.parentNode.dataset.o; qOutil = qOutil === id ? '' : id; rendreQ(p); return; }
    const gt = e.target.closest('[data-gmt]'); if(gt){ gmTab = gt.dataset.gmt; rendreQ(p); return; }   // V98 : « Quand pas la totalité des réponses » | « Quand toutes les réponses »
    const gw = e.target.closest('[data-gm]'); if(gw){ ouvrirFenP(gw.dataset.gm, 0); return; }   // sa fenêtre, faite comme une page
    const qe = e.target.closest('[data-qenq]'); if(qe){ allerEnq(qe.dataset.qenq); return; }   // V98 : Énigme 1, Énigme 2, ＋
    const qo = e.target.closest('[data-qong]'); if(qo){ const v = qo.dataset.qong; if(qOuvert === 'plan') finSolution(); qOuvert = v === 'enigme' ? 'enigmes' : v; qPhoto = ''; rendreQ(p); const m = M(); if(m && m.choisirBloc && !blocsLibres(p)) m.choisirBloc(v === 'enigme' ? '' : v); return; }   // V98 : Énigme | La réponse | Les indices
    const qs = e.target.closest('[data-qstype]'); if(qs && FENW && FENW.cle === 'sous'){ const R = pageReelle(), r = R && R.enigme.plus.reponses[FENW.k], v = qs.dataset.qstype, E = QE();   // V98 : la sorte d'une énigme rajoutée
      if(r && v !== r.type){ r.type = v; r.enq = E.sousNeuve(v, r); changer(true); } rendreQ(pageCourante()); return; }
    const q1 = e.target.closest('[data-qsupp]'); if(q1 && !FENW){ if(armerQ(q1, q1.textContent)) return; supprimerEnigme1(p); return; }   // V99 : Énigme 1 aussi a « Supprimer » dans son onglet
    const qx = e.target.closest('[data-qsupp]'); if(qx && FENW && FENW.cle === 'sous'){ if(armerQ(qx, qx.textContent)) return; const R = pageReelle(), i = FENW.k;   // V98 : supprimer cette énigme
      FENW = null; cleCalques = ''; if(R){ R.enigme.plus.reponses.splice(i, 1); qPage = R.id; } qOuvert = 'enigmes'; changer(true); rendrePanneau(); appliquer(); return; }
    const ligne = e.target.closest('.q-btn');
    if(ligne && FENW && FENW.cle === 'sous' && (Q_TRONC.includes(ligne.parentNode.dataset.b) || ligne.parentNode.dataset.b === 'multi' || (ligne.parentNode.dataset.b === 'enigmes' && ligne.getAttribute('aria-expanded') === 'true'))){   // V98 : le tronc commun : celui de la page
      const id = ligne.parentNode.dataset.b, R = pageReelle(); FENW = null; cleCalques = ''; if(R) qPage = R.id; qOuvert = id === 'enigmes' ? '' : id; rendrePanneau(); appliquer(); return; }
    if(ligne){ const id = ligne.parentNode.dataset.b; if(qOuvert === 'plan' && id !== 'plan') finSolution();
      qOuvert = id === 'enigmes' ? (ligne.getAttribute('aria-expanded') === 'true' ? '' : 'enigmes')   // V98 : le chapitre « Les énigmes »
        : id === 'multi' ? (qOuvert === 'multi' ? '' : 'multi')   // V98 : « Gestion des réponses multiples »
        : qOuvert !== id ? id : id === 'reponse' || id === 'indices' || id === 'pieges' ? id : Q_TRONC.includes(id) ? '' : 'enigmes'; qPhoto = '';
      const libre = blocsLibres(p), eb = libre && qOuvert ? elBloc(p, qOuvert) : null; if(libre) sel.el = eb ? eb.id : null;   // V37 : le bloc ouvert est choisi dans l'aperçu, comme un élément
      rendreQ(p);
      const m = M(); if(libre){ if(m && m.choisir) m.choisir(mode === 'modifier' ? sel.el : null); } else if(m && m.choisirBloc) m.choisirBloc(qOuvert); return; }
    const t = e.target.closest('[data-fim]'), g = t && t.closest('.q-galerie');
    if(g){ const pour = g.dataset.pour, id = t.dataset.fim;
      if(pour === 'photo') qSetV(X, 'photo', 'photo', id); else if(pour === 'plan') X.plan.fond = id;   // V68 : la photo ouverte (Photo 1, Photo 2…)
      else if(pour === 'senreg'){ Enigmes.taire(); qSetV(X, 'son', 'enreg', id); montrerNeuf(p, 'son'); }   // V67 : l'enregistrement de la bande sonore
      else if(pour === 'qvideo'){ qSetV(X, 'video', 'video', id); montrerNeuf(p, 'video'); }   // V67 : la vidéo
      else if(pour.startsWith('pion:')){ const pe = X.personnages.find(x => 'pion:' + x.id === pour); if(pe) pe.pion = id; }   // V36 : sa figurine
      else if(pour.startsWith('msgv:')){ const Mx = (X.messages || {})[pour.slice(5)]; if(Mx){ Mx.video = id; qPhoto = ''; qRefaire(p); voirMsg(pour.slice(5)); } return; }   // V83 : sa vidéo
      else if(pour.startsWith('msg:')){ const Mx = (X.messages || {})[pour.slice(4)]; if(Mx){ Mx.image = id; Mx.fond = ''; qPhoto = ''; qRefaire(p); voirMsg(pour.slice(4)); } return; }   // V42
      else if(pour.startsWith('carte:')){ const c = qVers(X, 'cartes').flatMap(V => V.v.liste).find(z => 'carte:' + z.id === pour); if(c) c.photo = id; }   // V47 ; V70 : toutes les séries
      else if(pour === 'opuzzle'){ if(X.ordre) X.ordre.photo = id; }
      else if(pour.startsWith('gfig:')){ const f = X.grille && X.grille[pour.slice(5)]; if(f) f.photo = id; }   // V48
      else if(pour.startsWith('oel:')){ const z = X.ordre && X.ordre.liste.find(w => 'oel:' + w.id === pour); if(z) z.photo = id; }
      else if(pour.startsWith('oen:')){ const z = X.ordre && X.ordre.liste.find(w => 'oen:' + w.id === pour); if(z){ Enigmes.taire(); z.enreg = id; } }   // V61 : son témoignage enregistré ou filmé
      else if(pour.startsWith('pen:')){ const pe = (X.personnages || []).find(w => 'pen:' + w.id === pour); if(pe){ Enigmes.taire(); pe.enreg = id; } }
      else { const pe = (X.personnages || []).find(x => 'perso:' + x.id === pour); if(pe) pe.photo = id; }
      qPhoto = ''; qRefaire(p); return; }
    const b = e.target.closest('[data-a]'); if(!b || b.disabled) return;
    const a = b.dataset.a, [act, x, y] = a.split(':'), bl = X.blocs.find(z => z.id === qOuvert), k = +x;
    if(act === 'fenp'){ ouvrirFenP(x, x === 'zone' ? y : +y || 0); return; }   // V98 : la zone d'un bloc (y : le bloc)   // V97 : une fenêtre, faite comme une page
    if(act === 'fenp+'){ ajouterIndiceFenP(p); return; }
    if(act === 'tind'){ const R0 = pageReelle(); if(!R0) return; assurerToucheIndice(R0, true); const t = (R0.elements || []).find(e => e.type === 'touche' && e.fonction && e.fonction.type === 'indice'); if(!t) return;   // V101 : sa touche, choisie
      changer(true); sel.el = t.id; ficheOuverte = true; famille = 'touche'; rendreCalques(); rendreFiche(); appliquer(); return; }
    if(act === 'qvar'){ qVar[x] = +y || 0; qPhoto = ''; rendreQ(p); return; }   // V68 : l'onglet d'une version
    if(act === 'qvar+'){ const n = qVers(X, x).length; if(n >= E.MAXI_V || !X.plus[x]) return;   // V68 : une version de plus (vide), ouverte
      X.plus[x].push(x === 'photo' ? {photo: '', idee: ''} : x === 'texte' ? {texte: ''} : x === 'son' ? E.normBS({}) : x === 'cartes'
        ? E.nouvelleSerie(['objets', 'lieux', 'personnes'].find(so => !qVers(X, 'cartes').some(V => V.v.sorte === so)) || 'objets', () => nouvelId('c')) : E.normBV({}));   /* V70 : une série de plus */ qVar[x] = n; qPhoto = ''; changer(true); rendreQ(p);
      if(x === 'texte' || x === 'son'){ const z = box.querySelector('.q-ligne.ouvert [data-k$="' + (x === 'texte' ? 'texte.' + (n - 1) + '.texte' : 'son.' + (n - 1) + '.texte') + '"]'); if(z) z.focus(); }
      return; }
    if(act === 'qvarx'){ if(armerQ(b, '✕')) return; Enigmes.taire(); retirerVersion(p, X, x, +y || 0); qVar[x] = Math.max(0, (+y || 0) - 1); qPhoto = ''; qRefaire(p); return; }   // V68 : en deux touches
    if(act === 'apres+'){ tableauApres(p); return; }   // V74
    if(act === 'apresvoir'){ const j = jeuCourant(), s = j && j.pages[j.pages.indexOf(p) + 1]; if(s){ sel.page = s.id; sel.el = null; if(finA(s)){ famille = 'chrono'; chrOuvert = '#fin'; } else if(famille === 'enigme') famille = s.type === 'enigme' ? 'enigme' : 'fond'; rendreCote(); choisirOnglet('page'); appliquer(); } return; }
    if(act === 'gcopier'){ copier(demandeGPT(p), 'La demande est copiée : colle-la dans ChatGPT'); return; }   // V44
    if(act === 'afjeu'){ choisirOnglet('afaire'); return; }   // V76
    if(act === 'gimg'){ const it = aFaireQ(X)[k]; if(it && it.idee) copier(demandeImage(X, it), 'La demande d’image est copiée : colle-la dans ChatGPT'); return; }
    if(act === 'gbloc'){ qOutil = ''; qOuvert = x; qPhoto = ''; const libre = blocsLibres(p), eb = libre ? elBloc(p, x) : null; if(libre) sel.el = eb ? eb.id : null; rendreQ(p);
      const m = M(); if(libre){ if(m && m.choisir) m.choisir(mode === 'modifier' ? sel.el : null); } else if(m && m.choisirBloc) m.choisirBloc(x); return; }
    if(['pol', 'encre', 'forme', 'align', 'part', 'carte', 'deco', 'zone'].includes(act)){ const eb = elBloc(p, qOuvert); if(eb && presenter(p, eb, act, x)) rendreQ(p); return; }   // V62 : une écriture   // V37-V38 : la présentation du bloc (son élément)
    if(act === 'bac'){ const eb = elBloc(p, qOuvert); if(eb){ formerBac(p, eb, x === 'colonne'); changer(true); rendreQ(p); } return; }   // V39 : le bac des pions en ligne ou en colonne
    if(act === 'msg'){ const [mk, c, v] = String(x).split('|'), Mx = (X.messages || {})[mk]; if(!Mx) return;   // V42 : l'allure d'un message
      if(c === 'fond'){ Mx.fond = v || ''; Mx.image = ''; }   // V56 : choisie dans sa liste
      else if(c === 'pol') Mx.police = v || '';
      else if(c === 'gras') Mx.gras = !(Mx.gras === null ? mk === 'bon' : Mx.gras);
      else if(c === 'italique') Mx.italique = !Mx.italique;
      else if(c === 'taille') Mx.taille = v;
      else if(c === 'couleur') Mx.couleur = v || '';
      else if(c === 'souligne' || c === 'souligneCouleur') Mx[c] = v || '';   // V56
      else if(c === 'barre') Mx.barre = !Mx.barre;
      else if(c === 'place') Mx.place = v;
      else if(c === 'son'){ Enigmes.taire(); Mx.son = v; }
      else if(c === 'timbre'){ Enigmes.taire(); Mx.timbre = v; }
      else if(c === 'vibrer') Mx.vibrer = v === '1';
      qRefaire(p); voirMsg(mk); return; }
    if(act === 'msgvoir'){ voirMsg(x); return; }
    if(act === 'msgcentre'){ const Mx = (X.messages || {})[x]; if(Mx){ delete Mx.pos; delete Mx.parts; qRefaire(p); voirMsg(x); } return; }   // V86
    if(act === 'msgimg'){ const id = 'msg:' + x; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }
    if(act === 'msgvid'){ const id = 'msgv:' + x; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }   // V83
    if(act === 'msgvsans'){ if(X.messages && X.messages[x]) X.messages[x].video = ''; qRefaire(p); voirMsg(x); return; }
    if(act === 'msgsans'){ if(X.messages && X.messages[x]) X.messages[x].image = ''; qRefaire(p); voirMsg(x); return; }
    if(act === 'montre' || act === 'cache'){ if(bl && act === 'montre' && bl.neuf) montrerNeuf(p, bl.id); else if(bl){ bl.cache = act === 'cache'; delete bl.neuf; } if(bl && bl.id === 'reponse' && X.modele === 'ordre') aideOrdre(X); }   // V69 : l'aide de l'ordre suit   // V67 : une bande sonore, une vidéo montrée la 1re fois : sous le texte
    else if(act === 'pc'){ if(bl) bl.pc = x; }
    else if(act === 'pour'){ if(bl && QE().POUR.includes(x)) bl.pour = x; }   // V46
    else if(act === 'haut' || act === 'bas'){ const i = X.blocs.indexOf(bl), j = i + (act === 'haut' ? -1 : 1); if(bl && j >= 0 && j < X.blocs.length){ X.blocs.splice(i, 1); X.blocs.splice(j, 0, bl); } }
    else if(act === 'heure+'){ const d = X.heures[X.heures.length - 1] || '', m = /(\d{1,2})\s*h\s*(\d{2})?/.exec(d); let v = d;
      if(m){ const t0 = (+m[1])*60 + (+m[2] || 0) + 15; v = Math.floor(t0/60) % 24 + ' h ' + String(t0 % 60).padStart(2, '0'); }
      X.heures.push(v); X.solution.push({}); }
    else if(act === 'heure-'){ X.heures.splice(k, 1); X.solution.splice(k, 1); if(X.reponse.quand === k) X.reponse.quand = -1; else if(X.reponse.quand > k) X.reponse.quand--; }
    else if(act === 'fond'){ if(x === 'dessin'){ X.plan.fond = 'dessin'; qPhoto = ''; } else { if(X.plan.fond === 'dessin') X.plan.fond = trouver(P.images, 'i-plan-manoir') ? 'i-plan-manoir' : 'dessin'; qPhoto = 'plan'; if(X.plan.fond === 'dessin'){ rendreQ(p); return; } } }
    else if(act === 'planphoto'){ qPhoto = qPhoto === 'plan' ? '' : 'plan'; rendreQ(p); return; }
    else if(act === 'photo'){ qPhoto = qPhoto === 'photo' ? '' : 'photo'; rendreQ(p); return; }
    else if(act === 'sansphoto') qSetV(X, 'photo', 'photo', '');   // V68 : la photo ouverte
    else if(act === 'intact') X.objet.intact = k;
    else if(act === 'objforme'){ if(E.OBJETS[x]) X.objet.forme = x; }   // V59
    else if(act === 'objfin') X.objet.fin = x === 'disparu' ? 'disparu' : 'casse';
    else if(act === 'sol'){ qSol = !qSol; const m = M(); if(m && m.solution) m.solution(qSol); rendreQ(p); return; }
    else if(act === 'perso+'){ const pris = new Set(X.personnages.map(z => z.couleur)); X.personnages.push({id: nouvelId('pe'), nom: 'Personnage ' + (X.personnages.length + 1), couleur: E.COULEURS.find(c => !pris.has(c)) || E.COULEURS[0], photo: '', dit: ''}); }
    else if(act === 'perso-'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.textContent = 'Sûr ? Toucher encore'; setTimeout(() => { if(b.isConnected){ delete b.dataset.arme; b.textContent = 'Retirer ce personnage'; } }, 4000); return; } X.personnages.splice(k, 1); }
    else if(act === 'perso^' || act === 'persov'){ const j = k + (act === 'perso^' ? -1 : 1); const [z] = X.personnages.splice(k, 1); X.personnages.splice(j, 0, z); }
    else if(act === 'coul'){ X.personnages[k].couleur = y; }
    else if(act === 'pphoto'){ const id = 'perso:' + X.personnages[k].id; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }
    else if(act === 'psans') X.personnages[k].photo = '';
    else if(act === 'ppion'){ const id = 'pion:' + X.personnages[k].id; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }   // V36
    else if(act === 'pnopion') X.personnages[k].pion = '';
    else if(act === 'voix'){ Enigmes.taire(); X.personnages[k].voix = y; }
    else if(act === 'ecoute'){ const pe = X.personnages[k]; if(pe) ecouter(b, pe.dit, pe.voix, pe.enreg); return; }
    else if(act === 'penreg'){ const id = 'pen:' + X.personnages[k].id; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }   // V61
    else if(act === 'pensans'){ Enigmes.taire(); X.personnages[k].enreg = ''; }
    else if(act === 'psansT') X.personnages[k].sansTexte = !X.personnages[k].sansTexte;
    else if(act === 'qui') X.reponse.qui = x;
    else if(act === 'quand') X.reponse.quand = k;
    else if(act === 'acc+') X.reponse.acceptes.push('');
    else if(act === 'acc-') X.reponse.acceptes.splice(k, 1);
    else if(act === 'fv+') X.reponse.fauxAutres.push({texte: '', fond: ''});   // V42 : une autre version d'une mauvaise réponse
    else if(act === 'fv-') X.reponse.fauxAutres.splice(k, 1);
    else if(act === 'fvfond'){ const v = X.reponse.fauxAutres[k]; if(v) v.fond = y || ''; qRefaire(p); voirMsg('faux', k + 1); return; }
    else if(act === 'carte+'){ const L = serieO(X).liste; L.push({id: nouvelId('c'), nom: 'Carte ' + (L.length + 1), texte: '', photo: '', photoIdee: ''}); }   // V47 : les cartes ; V70 : de la série ouverte
    else if(act === 'carte-'){ if(armerQ(b, 'Retirer cette carte')) return; const [z] = serieO(X).liste.splice(k, 1); if(z && bonneO(X) === z.id) poserBonne(X, ''); }
    else if(act === 'carte^' || act === 'cartev'){ const L = serieO(X).liste, j = k + (act === 'carte^' ? -1 : 1), [z] = L.splice(k, 1); L.splice(j, 0, z); }
    else if(act === 'cphoto'){ const id = 'carte:' + serieO(X).liste[k].id; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }
    else if(act === 'csans') serieO(X).liste[k].photo = '';
    else if(act === 'bonne') poserBonne(X, x);
    else if(act === 'csorte'){ const C = serieO(X), S0 = E.SERIE0, av = C.sorte, Q = qVi(X, 'cartes') ? C : X.reponse; if(!E.SORTES_C[x] || av === x) return;   // V70 : des personnes, des objets, des lieux
      C.sorte = x; if(Object.values(S0).some(z => z.titre === C.titre)) C.titre = S0[x].titre; if(Object.values(S0).some(z => z.question === Q.question)) Q.question = S0[x].question; }
    else if(act === 'osorte'){ if(E.SORTES_O[x]) X.ordre.sorte = x; }   // V47 : l'ordre
    else if(act === 'ogrille') X.ordre.grille = k;
    else if(act === 'opuzzle'){ qPhoto = qPhoto === 'opuzzle' ? '' : 'opuzzle'; rendreQ(p); return; }
    else if(act === 'opsans') X.ordre.photo = '';
    else if(act === 'o+') X.ordre.liste.push({id: nouvelId('o'), texte: X.ordre.sorte === 'textes' || X.ordre.sorte === 'videos' ? '' : 'Image ' + (X.ordre.liste.length + 1), qui: '', voix: '', photo: '', photoIdee: '', enreg: '', enregIdee: '', sansTexte: false});
    else if(act === 'o-'){ if(armerQ(b, 'Retirer')) return; X.ordre.liste.splice(k, 1); }
    else if(act === 'o^' || act === 'ov'){ const j = k + (act === 'o^' ? -1 : 1), [z] = X.ordre.liste.splice(k, 1); X.ordre.liste.splice(j, 0, z); }
    else if(act === 'ophoto'){ const id = 'oel:' + X.ordre.liste[k].id; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }
    else if(act === 'osans') X.ordre.liste[k].photo = '';
    else if(act === 'ovoix'){ Enigmes.taire(); X.ordre.liste[k].voix = y; }
    else if(act === 'oecoute'){ const z = X.ordre.liste[k]; if(z) ecouter(b, z.texte, z.voix || 'femme', z.enreg); return; }
    else if(act === 'oenreg'){ const id = 'oen:' + X.ordre.liste[k].id; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }   // V61
    else if(act === 'oensans'){ Enigmes.taire(); X.ordre.liste[k].enreg = ''; }
    else if(act === 'osansT') X.ordre.liste[k].sansTexte = !X.ordre.liste[k].sansTexte;
    else if(act === 'ostory'){ copier(demandeStoryboard(X), 'Le storyboard est copié : colle-le dans ChatGPT'); return; }
    else if(act === 'clavier'){ if(E.CLAVIERS[x]) X.reponse.clavier = x; }
    else if(act === 'omode'){ const Q = X.reponse, av = Q.mode; if(E.MODES_O && E.MODES_O[x] && av !== x){ Q.mode = x; if(Q.question === E.QO[av]) Q.question = E.QO[x]; if(x === 'numeros') X.ordre.numeros = true; aideOrdre(X); } }   // par les numéros : ils se montrent sur les cases   // V69 : les numéros, ou les vignettes
    else if(act === 'onum') X.ordre.numeros = !X.ordre.numeros;   // V69 : les numéros sur les cases   // V47 : le pavé de chiffres, le pendu
    else if(act === 'gsorte'){ const g = X.grille, av = g.sorte;   // V48 : l'autre sorte de plateau : son plateau de départ (qui se gagne)
      if(!E.SORTES_G[x] || av === x) return;
      const aide0 = E.normGrille({sorte: av}).aide; Object.assign(g, {murs: [], chemin: [], sures: [], signes: []}, clone(x === 'dalles' ? E.GRILLE_DALLES : E.GRILLE_RONDE)); g.sorte = x;
      if(g.aide === aide0) g.aide = E.normGrille({sorte: x}).aide;
      if(x === 'dalles' && /vu|pris/i.test(X.reponse.faux)) X.reponse.faux = 'La dalle cède ! Retour au départ.';
      if(x === 'ronde' && /dalle/i.test(X.reponse.faux)) X.reponse.faux = 'Le gardien t’a vu ! Retour au départ.';
      if(X.fenP && X.fenP.faux && /vu|pris|dalle/i.test(X.reponse.faux)) delete X.fenP.faux;   // V97 : sa fenêtre se refait avec le nouveau message
      qOutilG = ''; qCaseG = -1; }
    else if(act === 'gcols' || act === 'grangs'){ const g = X.grille; redimG(g, act === 'gcols' ? k : g.cols, act === 'grangs' ? k : g.rangs); qCaseG = -1; }
    else if(act === 'gvue') X.grille.vue = k;
    else if(act === 'gsol') X.grille.sol = !X.grille.sol;   // V71 : le regard du gardien coloré au sol
    else if(act === 'groles') X.grille.roles = !X.grille.roles;   // V71 : chacun son rôle, à plusieurs téléphones
    else if(act === 'gbut') X.grille.but = x === 'sortie' ? 'sortie' : 'etoile';   // V72 : l'arrivée : une étoile, ou une vraie sortie dessinée
    else if(act === 'gregles') X.grille.regles.on = !X.grille.regles.on;   // V72 : les règles qui changent avec le temps
    else if(act === 'gr+'){ const L = X.grille.regles.liste; if(L.length < 6){ const z = ['pairs', 'impairs', 'table', 'plus', 'moins'].find(o => !L.some(r => r.k === o)) || 'table'; L.push(QE().regle0(z, 3)); } }
    else if(act === 'gr-'){ const L = X.grille.regles.liste; if(L.length > 1 && L[k]) L.splice(k, 1); }
    else if(act === 'grk' || act === 'grn'){ const r = X.grille.regles.liste[k], E = QE(); if(r){ const vieux = E.TEXTE_R[r.k].replace('{n}', r.n);
      if(act === 'grk' && E.REGLES_D[y]){ r.k = y; const N = E.N_R[y]; r.n = N ? (N.includes(r.n) ? r.n : y === 'table' ? 3 : N[0]) : 0; } else if(act === 'grn') r.n = +y;
      if(!r.texte.trim() || r.texte === vieux) r.texte = E.TEXTE_R[r.k].replace('{n}', r.n); } }   // le texte suit, s'il était celui de départ
    else if(act === 'grt'){ const r = X.grille.regles.liste[k]; if(r) r.tel = Math.max(0, Math.min(4, +y || 0)); }
    else if(act === 'grl') X.grille.regles.lire = k; else if(act === 'gre') X.grille.regles.encore = k; else if(act === 'grb') X.grille.regles.trouble = k;
    else if(act === 'grp') X.grille.regles.plan = x === 'un' ? 'un' : 'tourne';
    else if(act === 'grv'){ try{ const m = M(); if(m && m.regle) m.regle(k); }catch(e){} return; }   // la voir dans l'aperçu
    else if(act === 'goutil'){ qOutilG = x; qCaseG = -1; rendreQ(p); return; }
    else if(act === 'gcase'){ const g = X.grille, i = k, o = qOutilG, ote = L => { const j = L.indexOf(i); if(j >= 0) L.splice(j, 1); };
      if(o === 'mur'){ if(i === g.depart || i === g.arrivee) return; if(g.murs.includes(i)) ote(g.murs); else if(g.chemin.includes(i)){ etat('Le gardien passe par cette case : retire-la d’abord de son chemin.', 'err'); return; } else g.murs.push(i); }
      else if(o === 'chemin'){ const L = g.chemin, d = L[L.length - 1];
        if(g.murs.includes(i)){ etat('Le gardien ne marche pas sur une étagère.', 'err'); return; }
        if(d === i) L.pop();   // toucher encore la dernière case : il recule d'un pas
        else if(L.length && Math.abs(Math.floor(d/g.cols) - Math.floor(i/g.cols)) + Math.abs(d % g.cols - i % g.cols) !== 1){ etat('Le gardien avance d’une case à la fois : touche une case à côté de la précédente.', 'err'); return; }
        else L.push(i); }
      else if(o === 'dep'){ if(i === g.arrivee) return; g.depart = i; ote(g.murs); }
      else if(o === 'arr'){ if(i === g.depart) return; g.arrivee = i; ote(g.murs); }
      else if(o === 'sure'){ if(g.sures.includes(i)) ote(g.sures); else g.sures.push(i); }
      else if(o === 'signe'){ qCaseG = i; rendreQ(p); const z = box.querySelector('[data-k="grille.signes.' + i + '"]'); if(z){ z.focus(); z.select(); } return; } }
    else if(act === 'gch-') X.grille.chemin.pop();
    else if(act === 'gch0'){ if(armerQ(b, 'Effacer son chemin')) return; X.grille.chemin = []; }
    else if(act === 'gfig'){ const id = 'gfig:' + x; qPhoto = qPhoto === id ? '' : id; rendreQ(p); return; }
    else if(act === 'gfsans'){ if(X.grille[x]) X.grille[x].photo = ''; }
    else if(act === 'gvrai'){ copier(planGrille(X), 'Le plan est copié : colle-le où tu veux, puis dessine-le par terre'); return; }
    else if(act === 'gmen'){ const l = lienMeneur(p); if(x === 'ouvrir') window.open(l, '_blank', 'noopener'); else copier(l, 'Le lien de l’écran du meneur est copié'); return; }   // V52
    else if(act === 'essais') X.reponse.essais = k;
    else if(act === 'pg'){ const z = X.pieges[x]; if(!z) return; z.on = !z.on; if(z.on) montrerNeuf(p, 'pieges'); else cacherNeuf(p, 'pieges'); }   // V73 : un piège allumé (le 1er : la case se montre, avec son annonce)
    else if(act === 'pgp'){ const [pk, q] = x.split('.'), z = X.pieges[pk]; if(z && q in z) z[q] = +y; }   // V73 : ses réglages
    else if(act === 'senreg' || act === 'qvideo'){ qPhoto = qPhoto === act ? '' : act; rendreQ(p); return; }   // V67
    else if(act === 'sensans'){ Enigmes.taire(); qSetV(X, 'son', 'enreg', ''); cacherNeuf(p, 'son'); }   // V68 : la bande sonore, la vidéo ouvertes
    else if(act === 'vsans'){ qSetV(X, 'video', 'video', ''); cacherNeuf(p, 'video'); }
    else if(act === 'indice+'){ X.indices.push(''); if(X.indicesF) X.indicesF.push(E.normIndiceF(null)); }
    else if(act === 'indice-'){ X.indices.splice(k, 1); if(X.indicesF) X.indicesF.splice(k, 1); }
    else return;
    qRefaire(p);
    if(/\+$/.test(act)){ const f = [...box.querySelectorAll('.q-ligne.ouvert [data-k]')]; const z = ['perso+', 'carte+', 'o+'].includes(act) ? ([...box.querySelectorAll('.q-perso')].pop() || box).querySelector('[data-k]') : f.reverse().find(n => n.closest('.q-item')); if(z){ z.focus(); if(z.select) z.select(); } }
  });
}
/* ---------- V32 : la page de paramétrage (Luc : « on va pouvoir demander le nombre de joueurs, les prénoms des joueurs, s'ils ont un téléphone […]
   2 personnes jouent sur le téléphone 1 ») : les joueurs la remplissent en début de partie. V38 : ses parties sont des blocs libres, rangés comme ceux
   de l'énigme (une ligne par bloc ; son dossier : sa présentation, une petite aide, ce qu'on y écrit). ---------- */
let pOuvert = '', pPage = '';
const AIDE_PARAM = {
  joueurs: '« Joueur 1 : », puis la ligne où il écrit son prénom (en gris tant qu\'il n\'a rien écrit), et son âge. Chacun sur son téléphone : chacun touche le sien, puis un QR code fait venir les autres téléphones.',
  bouton: 'Elle arrive quand tous les prénoms sont écrits et qu\'on sort de la dernière case. Elle mène à la page suivante.'
};
const AIDE_VIDEOS = 'Avec « Oui », un seul téléphone lance tout seul les vidéos avec le son (au départ, celui du joueur 1) : on choisit lequel, par exemple la plus grande tablette. Sur les autres, une touche ▶ permet de la regarder.';   // V58
const AIDE_VID_ENS = ['Avec « Non », chacun la regarde quand il veut, avec la touche ▶.',   // V58 (Luc : « proposer le choix que la vidéo soit ou ne soit pas regardée par tout le monde en même temps »)
  'Pendant qu’elle passe sur ce téléphone, les autres ne la montrent pas : tout le monde la regarde ensemble. Ensuite, une touche ▶ permet de la revoir.'];
const AIDE_AGES = 'Dans les énigmes, chaque partie va à un joueur : la plus facile au plus jeune (moins de 10 ans), celle où il faut réfléchir au plus âgé, la plus amusante aux adolescents.';   // V46
const AIDE_TELS = 'Avec « Oui », chacun dit sur quel téléphone il joue, puis un QR code arrive : les autres le flashent et arrivent dans le même jeu, leurs prénoms déjà écrits. Chaque téléphone ne montre que ses parties de l’énigme.';
function dossierP(p, X, b){   // V40 (Luc, 07/12 : « la question combien de joueurs […] la police tout de suite, puis après au moins 1 au plus 6 […] et ensuite on passe à la touche valider ») : une partie après l'autre
  const eb = elBloc(p, b), m = eb ? mise(p, format, eb.id) : null;
  ZC = eb ? {eb, pre: 'p', seul: {valider: 'touche'}, seuls: new Set()} : null;   // V62 : chaque écriture, son stylo
  const champ = (lib, k, v, long) => { const z = ztCase(k, long ? `<textarea data-pk="${k}">${esc(v)}</textarea>` : `<textarea rows="1" class="t1" data-pk="${k}" autocomplete="off">${esc(v)}</textarea>`, lib.replace(/<[^>]*>/g, ''));
    return `<label class="champ"><span class="lib">${lib}</span>${z.l}</label>` + z.o; };
  const telOui = '<div class="oui-non"><span id="lpTel">Proposer de jouer chacun sur son téléphone</span><div class="seg" id="pTel" role="group" aria-labelledby="lpTel"></div></div>';   // V46 ; V58 : aussi dans la question et le QR code
  let h = AIDE_PARAM[b] ? `<p class="q-aide q-aide-bloc">${esc(AIDE_PARAM[b])}</p>` : '';
  if(b === 'nombre') h += qTitre('La question') + qSeul('data-pk="question"', X.question, 'La question', 'Combien de joueurs ?')
    + ztPart('Le nombre', 'chiffres') + '<div class="oui-non"><span>Au moins</span><div id="pMini"></div></div><div class="oui-non"><span>Au plus</span><div id="pMaxi"></div></div>'
    + qTitre('La touche') + qSeul('data-pk="valider"', X.valider, 'Le texte de la touche', 'Valider');
  else if(b === 'joueurs') h += qTitre('Les prénoms') + champ('Le mot avant le numéro', 'joueur', X.joueur) + champ('En gris, là où il écrit', 'prenom', X.prenom)
    + qTitre('L’âge') + '<div class="oui-non"><span id="lpAge">Demander l’âge de chacun</span><div class="seg" id="pAge" role="group" aria-labelledby="lpAge"></div></div>'   // V46
    + (X.ages ? `<p class="q-aide">${esc(AIDE_AGES)}</p>` + champ('Devant l’âge', 'libAge', X.libAge) + champ('En gris, là où il écrit', 'age', X.age) + champ('Le mot après le nombre', 'ans', X.ans) : '')   // V62 : « Âge : »
    + (X.telephones ? ztPart('Le téléphone', 'touche') : qTitre('Le téléphone')) + telOui
    + (X.telephones ? `<p class="q-aide">${esc(AIDE_TELS)}</p>`
      + champ('Devant les téléphones', 'quelTel', X.quelTel) + champ('Le mot sur les touches', 'telephone', X.telephone)   // V58 : la question et le QR code ont leur bloc ; V62 : sur la même ligne
      + champ('Sur les autres téléphones', 'quiEs', X.quiEs) + champ('Dans l’énigme, une partie qui est sur un autre téléphone', 'autre', X.autre) + champ('Sa touche pour passer à la suite', 'suite', X.suite)
      + qTitre('Les messages des téléphones') + `<p class="q-aide">${esc(AIDE_MSG_TEL)}</p>` + champ('Un joueur arrive ({prenom})', 'rejoint', X.rejoint) + champ('Un joueur est prêt ({prenom}, {touche})', 'pret', X.pret)
      + champ('Le compte, dans la fenêtre d’attente ({n}, {total} ; vide : « 2 téléphones prêts sur 4 »)', 'compte', X.compte)
      + cadreLignes((k, v) => 'pcadre:' + k + '|' + v, X.cadreMsg, {forme: 'plein', coins: 'arrondi', fond: true}) : '')   // V101 : leur cadre   // V101 : les messages des téléphones (avant : écrits dans le moteur)
    + champ('Un prénom manque', 'manque', X.manque);   // V101
  else if(b === 'ensemble') h += telOui   // V58 (Luc : « là où il est marqué « Chacun joue sur son téléphone », j'ai du mal à lire […] mettre un fond uni derrière ») : son bloc, son cadre
    + (X.telephones ? qTitre('La question') + qSeul('data-pk="plusieurs"', X.plusieurs, 'La question', 'Chacun joue sur son téléphone ?')
      + ztPart('Les réponses', 'touche') + champ('« Non »', 'unSeul', X.unSeul) + champ('« Oui »', 'chacun', X.chacun) : '');
  else if(b === 'videos') h += telOui   // V84 (Luc : « 2 chapitres différents, autant visuellement que dans la colonne de droite ») : « Les vidéos », son bloc
    + (X.telephones ? qTitre('Les vidéos') + `<p class="q-aide">${esc(AIDE_VIDEOS)}</p>` + champ('La question', 'videos', X.videos)
      + '<div class="oui-non"><span id="lpVidEns">Tout le monde la regarde en même temps</span><div class="seg" id="pVidEns" role="group" aria-labelledby="lpVidEns"></div></div>'
      + `<p class="q-aide">${esc(AIDE_VID_ENS[X.videosEnsemble ? 1 : 0])}</p>`
      + (X.videosEnsemble ? champ('Sur les autres, pendant qu’elle passe (puis les prénoms)', 'videoAilleurs', X.videoAilleurs) : '') : '');   // V58
  else if(b === 'qr') h += telOui   // V58 (Luc : « le QR code, j'aurais voulu le déplacer un peu par rapport aux autres, aux 6 fiches ») : son bloc
    + (X.telephones ? qTitre('Le texte') + (z => `<div class="champ champ-seul">${z.l}</div>` + z.o)(ztCase('qr', `<textarea data-pk="qr" aria-label="Le texte à côté du QR code" placeholder="Les autres joueurs : flashez ce code…">${esc(X.qr)}</textarea>`, 'Le texte')) : '');
  else h += qTitre('La touche') + qSeul('data-pk="bouton"', X.bouton, 'Le texte de la touche', 'C’est parti');
  return h + (eb ? qPlace(eb, 'p', b, undefined, undefined, () => qAllure(eb, m, 'p')) : '');   // la place du bloc, à la fin ; V62 : l'allure de tout le bloc au bout de « Le bloc »
}
const AIDE_MSG_TEL = 'Ce que les téléphones se disent pendant la partie, en bas de l’écran : {prenom} devient le prénom du joueur.';   // V101
function rendreParam(p){
  const box = $('pgParam'), E = QE(); if(!box || !E) return;
  assurerParam(p);
  const X = p.parametrage = E.normParam(p.parametrage);
  if(pPage !== p.id){ pPage = p.id; const e0 = elCourant(); pOuvert = e0 && e0.type === 'bloc' ? e0.bloc : ''; }
  if(!E.PBLOCS.includes(pOuvert)) pOuvert = '';
  const haut = $('panneau').scrollTop;
  box.innerHTML = `<div class="q-blocs">${E.PBLOCS.map((b, k) => `<div class="q-ligne${b === pOuvert ? ' ouvert' : ''}" data-b="${b}">`
      + `<button type="button" class="q-btn" aria-expanded="${b === pOuvert}"><span class="q-num">${k + 1}</span><span class="q-nom">${esc(E.PNOMS[b])}</span></button>`
      + (b === pOuvert ? `<div class="dossier q-dos">${dossierP(p, X, b)}</div>` : '') + '</div>').join('')}</div>`
    + '<div class="rangee"><button type="button" class="petit" id="pDispo">⤢ Remettre la disposition proposée</button></div>';
  ZC = null;   // V62
  $('panneau').scrollTop = haut;
  confirmer($('pDispo'), () => { remettreDisposition(p); changer(true); rendreParam(p); });
  const eb = pOuvert ? elBloc(p, pOuvert) : null; if(eb) brancherPres(p, eb, 'p');   // (V40 : la taille des chiffres et des touches aussi)
  const unite = v => v > 1 ? ' joueurs' : ' joueur';
  if($('pMini')) pas($('pMini'), () => X.mini, v => { X.mini = v; if(X.maxi < v) X.maxi = v; changer(); rendreParam(p); }, {mini: 1, maxi: 12, saut: 1, unite: unite(X.mini)});
  if($('pMaxi')) pas($('pMaxi'), () => X.maxi, v => { X.maxi = Math.max(v, X.mini); changer(); rendreParam(p); }, {mini: 1, maxi: 12, saut: 1, unite: unite(X.maxi)});
  if($('pTel')) seg($('pTel'), [[true, 'Oui'], [false, 'Non']], () => X.telephones, v => { X.telephones = v; changer(); rendreParam(p); });
  if($('pAge')) seg($('pAge'), [[true, 'Oui'], [false, 'Non']], () => X.ages, v => { X.ages = v; changer(); rendreParam(p); });
  if($('pVidEns')) seg($('pVidEns'), [[true, 'Oui'], [false, 'Non']], () => X.videosEnsemble, v => { X.videosEnsemble = v; changer(); rendreParam(p); });   // V58   // V46   // V40 : ses mots et ses touches suivent
}
function brancherP(){
  const box = $('pgParam'), pg = () => { const p = pageCourante(); return p && p.type === 'parametrage' ? p : null; };
  box.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.pk, p = pg(); if(!k || !p) return; p.parametrage[k] = e.target.value; changer(); });
  box.addEventListener('click', e => {
    const p = pg(); if(!p) return;
    const pc = e.target.closest('[data-a^="pcadre:"]'); if(pc){ const [k, v] = pc.dataset.a.slice(7).split('|'), C = p.parametrage.cadreMsg = Object.assign({}, p.parametrage.cadreMsg || {}); if(v) C[k] = v; else delete C[k]; changer(true); rendreParam(p); return; }   // V101 : le cadre des messages des téléphones
    const ligne = e.target.closest('.q-btn');
    if(ligne){ const id = ligne.parentNode.dataset.b; pOuvert = pOuvert === id ? '' : id;
      const eb = pOuvert ? elBloc(p, pOuvert) : null; sel.el = eb ? eb.id : null;   // le bloc ouvert est choisi dans l'aperçu, comme un élément
      rendreParam(p); const m = M(); if(m && m.choisir) m.choisir(mode === 'modifier' ? sel.el : null); return; }
    const b = e.target.closest('[data-a]'); if(!b || b.disabled) return;
    const [act, x] = b.dataset.a.split(':'), eb = elBloc(p, pOuvert);
    if(eb && presenter(p, eb, act, x)) rendreParam(p);
  });
}
/* ---------- V41 (Luc, 06/12/2026 : « j'aurais voulu qu'on puisse avoir les fiches d'identité personnage 1, personnage 2, personnage 3, personnage 4 et qu'on alimente
   de sa photo de près, de son pion, de son histoire, de son synoptique court, de son audio […] que l'utilisateur puisse être aidé pour savoir ce qu'il doit remplir.
   Comme ça, ça sert de trame de base […] il ne faudra jamais que je sois fermé sur un seul cas ») : la fiche d'un personnage est dans la Galerie des personnages
   (la même dans tous ses jeux : P.personnages) ; le jeu a les siens (j.personnages : leurs ids, dans l'ordre). La page des personnages (p.type 'personnages') :
   « présentation générale » (une carte par personnage, bloc « f-<son id> ») ou « un à un » (un personnage à la fois, une partie de sa fiche par bloc). ---------- */
const AIDE_FICHE = {nom: 'Mettre le nom (ex. : Jeanne Vignal)', role: 'Mettre son âge et son métier (ex. : 76 ans, ancienne propriétaire du manoir)', resume: 'Mettre ce qu\'on retient de lui : son lien avec l\'affaire',
  histoire: 'Mettre son histoire : qui est-il ? Que faisait-il ce soir-là ? Que cache-t-il ? Trois à six phrases : sa voix les lit.',
  videoIdee: 'Mettre ce que doit montrer sa vidéo (ex. : il se tient devant l\'horloge, regarde la caméra et se présente ; 8 secondes, Google Flow)',
  photoIdee: 'Mettre ce que doit montrer sa photo (ex. : une femme de 76 ans, cheveux gris relevés, châle bordeaux, devant une bibliothèque ; lumière de bougie)', pionIdee: 'Mettre ce que doit montrer sa figurine (ex. : la même, en pied, vue d\'un peu au-dessus, sur un socle rond, fond uni)'};   // V43 ; V54 : « Mettre … »
const AIDE_IMG = {photo: 'Un portrait en buste, de face, bien éclairé ; couché (16:9), le visage au milieu.', pion: 'Sa figurine en pied, détourée : elle lui sert de pion sur le plan.',
  video: 'Il se présente lui-même, avec le son. Dans le jeu, toucher sa carte la montre en grand.'};
const AIDE_PARTIE = {'u-photo': 'La photo de près du personnage montré (celle de sa fiche).', 'u-nom': 'Son nom, puis son âge et son métier.', 'u-resume': 'Ce qu\'on retient de lui, en une phrase.',
  'u-histoire': 'Son histoire, et la touche qui la fait lire par sa voix.', 'u-pion': 'Sa figurine.', 'u-video': 'Sa vidéo : le joueur la lance lui-même, avec le son.',
  'u-nav': '« ‹ Précédent » et « Suivant › » passent d\'un personnage à l\'autre ; après le dernier, « Suivant › » mène à la page suivante.'};
const nouvelleFiche = nom => ({id: nouvelId('p'), nom, role: '', resume: '', histoire: '', photo: '', pion: '', video: '', videoIdee: '', timbre: 'femme',
  couleur: (QE() ? QE().COULEURS : COULEURS)[P.personnages.length % (QE() ? QE().COULEURS : COULEURS).length], affiche: '', voix: 'siwis'});
function fichesDuJeu(j){   // les personnages des énigmes du jeu (une fiche de la galerie, s'il y en a une à son nom) ; sinon quatre fiches à remplir
  const vus = new Set(), L = [], E = QE();
  (j.pages || []).forEach(p => { if(p.type !== 'enigme' || !p.enigme) return; (p.enigme.personnages || []).forEach(pe => {
    const m = /^i-(?:p|visage|pion)-(.+)$/.exec(pe.photo || pe.pion || ''), planche = m && trouver(P.images, 'i-p-' + m[1]);   // son nom entier et son métier : ceux de sa planche
    const [n0, ...r] = (planche && planche.nom || '').split(', ');
    const nom = n0 && pe.nom && n0.indexOf(pe.nom) === 0 ? n0 : (pe.nom || '');
    if(!nom.trim() || vus.has(nom)) return; vus.add(nom);
    let f = P.personnages.find(x => x.nom === nom);
    if(!f){ f = Object.assign(nouvelleFiche(nom), {role: r.join(', '), couleur: pe.couleur || COULEURS[0],
      photo: m && trouver(P.images, 'i-visage-' + m[1]) ? 'i-visage-' + m[1] : (pe.photo || ''), pion: pe.pion || (m && trouver(P.images, 'i-pion-' + m[1]) ? 'i-pion-' + m[1] : ''),
      timbre: E && E.VOIX.some(v => v.id === pe.voix) ? pe.voix : 'femme'}); P.personnages.push(f); }
    L.push(f.id);
  }); });
  if(!L.length) for(let i = 1; i <= 4; i++){ const f = nouvelleFiche('Personnage ' + i); P.personnages.push(f); L.push(f.id); }   // Luc : « personnage 1, personnage 2, personnage 3, personnage 4 »
  return L.slice(0, 12);
}
function dispositionPersos(vue, n, f){   // rend {clé : {x, y, l, h, taille, align}} ; clés : titre, intro, video, voici, suite, f:<rang> (une carte), u-… (un à un)
  const pc = f === 'pc', D = {}, r1 = v => +v.toFixed(1);
  if(vue === 'un'){
    if(pc) Object.assign(D, {'u-photo': {x: 5, y: 7, l: 42, h: 38}, 'u-video': {x: 5, y: 48, l: 42, h: 38}, 'u-nom': {x: 52, y: 7, l: 43, h: 10, taille: 18},
      'u-resume': {x: 52, y: 18.5, l: 43, h: 7, taille: 17}, 'u-histoire': {x: 52, y: 27, l: 43, h: 31, taille: 17}, 'u-pion': {x: 52, y: 60, l: 13, h: 26}, 'u-nav': {x: 68, y: 78, l: 27, h: 8, taille: 16}});
    else Object.assign(D, {'u-photo': {x: 4, y: 3, l: 92, h: 24}, 'u-nom': {x: 4, y: 28, l: 92, h: 8, taille: 16, align: 'center'}, 'u-resume': {x: 4, y: 36.5, l: 92, h: 6, taille: 15, align: 'center'},
      'u-histoire': {x: 4, y: 43.5, l: 92, h: 20, taille: 15}, 'u-pion': {x: 4, y: 65, l: 26, h: 19}, 'u-video': {x: 33, y: 65, l: 63, h: 16.5}, 'u-nav': {x: 4, y: 87, l: 92, h: 7, taille: 15}});
    return D;
  }
  n = Math.max(1, n);
  if(pc){
    Object.assign(D, {titre: {x: 10, y: 4, l: 80, h: 9, taille: 52, align: 'center'}, intro: {x: 15, y: 13.5, l: 70, h: 5, taille: 20, align: 'center'},
      video: {x: 40, y: 20, l: 20, h: 6.5, taille: 18}, voici: {x: 15, y: 28, l: 70, h: 5, taille: 30, align: 'center'}});
    const cols = Math.min(n, 4), l = (84 - (cols - 1)*2)/cols, h = 36;
    for(let k = 0; k < n; k++){ const row = Math.floor(k/cols), dans = Math.min(cols, n - row*cols), x0 = 50 - (dans*l + (dans - 1)*2)/2;
      D['f:' + k] = {x: r1(x0 + (k % cols)*(l + 2)), y: r1(35 + row*(h + 2)), l: r1(l), h, taille: 14}; }
    D.suite = {x: 40, y: r1(35 + Math.ceil(n/cols)*(h + 2) + 2), l: 20, h: 8, taille: 20};
    return D;
  }
  Object.assign(D, {titre: {x: 5, y: 2.5, l: 90, h: 6, taille: 32, align: 'center'}, intro: {x: 6, y: 9, l: 88, h: 5, taille: 15, align: 'center'},
    video: {x: 22, y: 15, l: 56, h: 5.5, taille: 16}, voici: {x: 6, y: 22, l: 88, h: 4.5, taille: 22, align: 'center'}});
  const cols = n === 1 ? 1 : 2, l = cols === 1 ? 60 : 44.5, h = 27;
  for(let k = 0; k < n; k++){ const row = Math.floor(k/cols), seul = cols === 2 && k === n - 1 && n % 2 === 1;
    D['f:' + k] = {x: seul ? r1(50 - l/2) : r1(cols === 1 ? 20 : 4 + (k % 2)*(l + 3)), y: r1(28 + row*(h + 2)), l, h, taille: 13}; }
  D.suite = {x: 20, y: r1(28 + Math.ceil(n/cols)*(h + 2) + 1), l: 60, h: 6.5, taille: 18};
  return D;
}
function assurerPersos(p, j){   // la page a un bloc par personnage du jeu (présentation générale) ou par partie de la fiche (un à un) ; sans le jeu (j null) : rien n'est retiré
  const E = window.Enigmes; if(!p || p.type !== 'personnages' || !E || !E.normPersos || !Array.isArray(p.elements)) return p;
  const X = p.personnages = E.normPersos(p.personnages);
  const ids = j ? (j.personnages || []).filter(id => trouver(P.personnages, id)) : p.elements.filter(e => e.type === 'bloc' && /^f-/.test(e.bloc)).map(e => e.bloc.slice(2));
  const voulus = X.vue === 'un' ? E.FBLOCS.slice() : ids.map(id => 'f-' + id), vus = new Set();
  p.elements = p.elements.filter(e => { if(e.type !== 'bloc') return true; if(voulus.includes(e.bloc) && !vus.has(e.bloc)){ vus.add(e.bloc); return true; }
    ['tel', 'pc'].forEach(f => { if(p.mises[f]) delete p.mises[f][e.id]; }); return false; });
  const manque = voulus.filter(b => !vus.has(b)); if(!manque.length) return p;
  const D = {tel: dispositionPersos(X.vue, voulus.length, 'tel'), pc: dispositionPersos(X.vue, voulus.length, 'pc')};
  manque.forEach(b => { const cle = X.vue === 'un' ? b : 'f:' + voulus.indexOf(b); let id = idBloc(b); while(p.elements.some(e => e.id === id)) id += '-';
    p.elements.push({id, type: 'bloc', bloc: b}); ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; p.mises[f][id] = Object.assign({z: 1}, D[f][cle]); }); });
  return p;
}
const persosChanges = j => toutes(j).forEach(p => { if(p.type === 'personnages') assurerPersos(p, j); });   // le jeu a un personnage de plus, de moins : ses pages suivent
let fOuvert = '', fPage = '', fPhoto = '', gOuvert = '', gPhoto = '';   // la ligne ouverte (p:<id> une fiche, b:<bloc> une partie) ; la galerie d'images ouverte ; dans la Galerie des personnages aussi
const cleBloc = b => /^f-/.test(b) ? 'p:' + b.slice(2) : 'b:' + b;
const blocDeCle = (p, k) => !k ? null : k === 'type' ? typeEb(p) : k.indexOf('p:') === 0 ? elBloc(p, 'f-' + k.slice(2)) : elBloc(p, k.slice(2));   // V54 : 'type' : la fiche type
function dossierFiche(f, photo, p, eb, tete){   // V63 : tete : « Son nom » est déjà dans le haut de son dossier (l'onglet du personnage, sur sa page)   // la fiche d'un personnage (photo : la galerie ouverte) ; sur la page générale, sa carte (eb) : l'allure de son nom et de son texte (pour toutes les cartes : V54)
  // V54 (Luc, 07/12 : « son nom, il faut que ça soit un titre. Après […] Oscar le Goff à l'intérieur de l'élément, si c'est vide […] en italique mettre le nom, puis sa police,
  // les lettres, la couleur. Et là, tu mets un trait et tu mets la question qui il est en plus gros […] Ça n'a pas de sens de marquer 2 fois le même mot ») :
  // chaque partie sous son trait : son titre (la question), ce qu'on y met (plus petit), puis son allure ; plus de phrase d'introduction
  const E = QE(), m = eb ? mise(p, format, eb.id) : null;
  const ch = (k, lib, long) => { const z = ztCase(k, long ? `<textarea data-fk="${k}" aria-label="${esc(lib)}" placeholder="${esc(AIDE_FICHE[k] || '')}">${esc(f[k] || '')}</textarea>`
    : `<textarea rows="1" class="t1" data-fk="${k}" aria-label="${esc(lib)}" autocomplete="off" placeholder="${esc(AIDE_FICHE[k] || '')}">${esc(f[k] || '')}</textarea>`, lib); return `<div class="champ">${z.l}</div>` + z.o; };   // V62 : son stylo
  const img = (k, titre, sorte, idee) => (titre ? qTitre(titre) : '') + casePh({act: 'fimg:' + k, im: f[k], sorte, ouvert: photo === k, aide: AIDE_IMG[k], sans: 'fsans:' + k,   // V56 : son carré
    idee: {attr: `data-fk="${idee}"`, v: f[idee], ph: AIDE_FICHE[idee]},
    galerie: photo === k ? `<div class="fonds-galerie q-galerie" data-pour="${k}">${grilleImages(k === 'video' ? 'video' : k === 'enreg' ? 'son' : 'fixe', f[k], false, jeuCourant(), k === 'pion' ? 'ch-figurines' : k === 'photo' ? 'ch-visages' : '')}</div>` : ''});
  const trait = {A: c => 'fcoul:' + c, v: f.couleur, L: E.COULEURS};   // la couleur du trait sous son nom : la sienne (dans S ▾)
  ZC = eb ? {eb, pre: 'g', seul: {nom: 'nom'}, seuls: new Set(), traits: trait} : null;   // V62 : sur une page, chaque écriture de sa carte a son stylo (son nom : celui de tous les noms)
  let h = (tete ? '' : qTitre('Son nom')) + ch('nom', 'Son nom') + (eb ? ''
    : `<div class="ligne-coul"><span class="lib">Le trait sous son nom</span>${ddCoul('La couleur du trait sous son nom', trait.A, f.couleur, E.COULEURS, 'trait', true)}</div>`);
  h += qTitre('Qui il est') + ch('role', 'Qui il est');
  h += qTitre('En une phrase') + ch('resume', 'En une phrase', true);
  // V63 (Luc, 08/12 : « Au lieu du premier titre "son histoire", tu marques "son histoire racontée à voix haute". Et après, on retombe sur la présentation qu'on a évoqué
  // pour les voix […] ne le sépare pas d'un trait entre le texte de l'histoire et le choix de la voix ») : une seule partie, son texte puis « Sa voix » et sa liste, sans trait
  h += qTitre('Son histoire racontée à voix haute') + ch('histoire', 'Son histoire', true);
  h += ddVoix('f:' + f.id, {t: f.timbre || '', s: f.enreg, def: 'femme', lib: 'Sa voix', texte: () => f.histoire || f.resume || f.nom || '', sauf: f,   // V63 : une seule liste : la voix de l'appareil, ou son histoire enregistrée
    ecrire: (t, sn) => { if(t) f.timbre = t; f.enreg = sn || ''; }});
  // V63 (Luc, 08/12 : « Pour le chapitre sa vidéo, je voudrais que tu commences par le texte de sa vidéo, puis ensuite c'est choix de la vidéo ») : le texte, puis le carré
  h += img('photo', 'Sa photo de près', 'photo', 'photoIdee') + img('pion', 'Son pion', 'figurine', 'pionIdee')   // V43 ; V56 : le storyboard, dans le carré
    + qTitre('Sa vidéo') + `<div class="champ"><span class="lib">Le texte de la vidéo</span><textarea data-fk="videoTexte" aria-label="Le texte de la vidéo" placeholder="Ce qu’il dit dans sa vidéo">${esc(f.videoTexte || '')}</textarea></div>`   // V56
    + img('video', '', 'video', 'videoIdee');
  return h;
}
/* V54 : la fiche type (Luc : « créer une fiche type pour qu'elle puisse correspondre à toutes les fiches […] toutes les fiches vont se synchroniser à cette présentation
   pour ce jeu ») : la place de chaque partie dans la carte (moteur : Enigmes.carteDe), le cadrage de la photo, l'allure des cartes ; tout vaut pour toutes les cartes du jeu */
const typeEb = p => { const e = sel.el && trouver(p.elements, sel.el); return e && e.type === 'bloc' && /^f-/.test(e.bloc) ? e : (p.elements || []).find(z => z.type === 'bloc' && /^f-/.test(z.bloc)) || null; };
const qTitreP = (t, k, oeil) => oeil ? qTitreOeil(t, oeil, k) : `<p class="q-partie-t" data-tp="${k}">${esc(t)}</p>`;
function cadrageQ(part, v){   // le visage dans son cadre : ◀ ▶ ▲ ▼, au centre, plus loin, plus près (V56 : de petits logos, sur une ligne)
  const b = (a, t, l) => `<button type="button" class="ot-b${/^t(pan|zoom):/.test(a) ? ' tenir' : ''}" data-a="${a}" aria-label="${esc(l)}" title="${esc(l)}">${t}</button>`, sep = '<i class="ot-sep" aria-hidden="true"></i>';
  return `<div class="ligne-pas q-cadrage"><span class="lib-pas">Le visage</span><span class="joy" role="group" aria-label="Le visage dans son cadre">${b('tpan:' + part + '|h', '▲', 'Le visage vers le haut')}${b('tpan:' + part + '|g', '◀', 'Le visage vers la gauche')}${b('tcentre:' + part, '⊙', 'Le visage au centre')}${b('tpan:' + part + '|d', '▶', 'Le visage vers la droite')}${b('tpan:' + part + '|b', '▼', 'Le visage vers le bas')}</span>`
    + `<span class="outils-t">${b('tzoom:' + part + '|-', '−', 'Plus loin')}<span class="q-val">${Math.round((v.zoom || 1)*100)} %</span>${b('tzoom:' + part + '|+', '＋', 'Plus près')}</span></div>`;   // V58 : la croix ; à côté, plus loin, plus près
}
function dossierType(p, eb){
  const E = QE(), X = p.personnages, L = E.carteDe(X, format), m = mise(p, format, eb.id);
  const vu = k => oeilB(!L[k].cache, 'tvu:' + k + '|' + (L[k].cache ? '1' : '0'), 'sur la carte');   // V57 : l'œil ; V58 : juste après le titre
  ZC = {eb, pre: 't', seul: {}, seuls: new Set()};   // V62
  const chX = (lib, k) => { const z = ztCase(k, `<textarea rows="1" class="t1" data-xk="${k}" autocomplete="off">${esc(X[k])}</textarea>`, lib); return `<div class="champ"><span class="lib">${lib}</span>${z.l}</div>` + z.o; };
  let h = `<p class="q-aide">Dans l’aperçu, touche une carte, puis ce qu’il y a dedans : tu le glisses, son rond blanc l’agrandit. Toutes les cartes suivent.</p>`;
  h += qTitreP('La photo', 'photo', vu('photo')) + (L.photo.cache ? '' : `<div class="ligne-pas"><span class="lib-pas">Largeur</span><div id="tPL"></div><span class="lib-pas">Hauteur</span><div id="tPH"></div>`
    + `<button type="button" class="ot-b" data-a="tpcentre" aria-label="La photo au milieu de la carte" title="La photo au milieu de la carte">⊙</button></div>` + cadrageQ('photo', L.photo));   // V56 : la taille du cadre de la photo, dans la carte
  h += ztPart('Le nom', 'nom', {oeil: vu('nom'), tp: 'nom'});   // V62 : chaque écriture de la carte, son stylo au bout de son titre
  h += ztZone('Qui il est', 'role', {oeil: vu('role'), tp: 'role'});
  h += ztZone('En une phrase', 'resume', {oeil: vu('resume'), tp: 'resume'});
  h += ztPart('Les touches', 'touche', {oeil: vu('touches'), tp: 'touches'}) + chX('Pour écouter son histoire', 'ecouter') + chX('Pour voir sa vidéo', 'voir');
  h += qPlace(eb, 't', eb.bloc, undefined, undefined, () => qAllure(eb, m, 't'), 'La carte');   // V62 : l'allure de toute la carte, au bout de « La carte »
  return h + '<div class="rangee"><button type="button" class="petit" id="tRemet">⤢ Remettre la fiche proposée</button></div>';
}
function synchroType(p){   // la même fiche type sur toutes les pages de personnages du jeu
  const j = jeuCourant(); if(!j || !p.personnages) return;
  toutes(j).forEach(q => { if(q === p || q.type !== 'personnages' || !q.personnages) return; if(p.personnages.carte) q.personnages.carte = clone(p.personnages.carte); else delete q.personnages.carte; });
}
const PAN = {g: {x: 1}, d: {x: -1}, h: {y: 1}, b: {y: -1}};   // le visage vers la gauche : on voit plus de sa droite
function cadrerVisage(p, k, D, n){   // V63 : D {x, y, z} ajouté au cadrage du visage, sur le téléphone et l'ordinateur (comme avant : chacun garde le sien, décalé d'autant)
  typeChange(p, (c, L) => { const v = c[k] = Object.assign({}, L[k], c[k] || {});
    v.cx = Math.max(0, Math.min(100, Math.round((v.cx + (D.x || 0)*n)*10)/10)); v.cy = Math.max(0, Math.min(100, Math.round((v.cy + (D.y || 0)*n)*10)/10));
    v.zoom = Math.max(.5, Math.min(4, Math.round((v.zoom + (D.z || 0)*n)*100)/100)); });
}
function typeChange(p, faire){   // changer la fiche type (faire(c, L, f) sur chaque format), puis la redonner à toutes les pages de personnages du jeu
  const E = QE(), X = p.personnages, C = X.carte = X.carte || {};
  ['tel', 'pc'].forEach(f => { const L = E.carteDe(X, f); C[f] = C[f] || {}; faire(C[f], L, f); });
  const n = E.normCarte(C); if(n) X.carte = n; else delete X.carte;
  synchroType(p);
}
const STYLE_CARTE = ['police', 'couleur', 'gras', 'italique', 'souligne', 'souligneCouleur', 'barre', 'surligne', 'parties', 'carte', 'zones'];   // V62 : chaque écriture   // V56 : souligné, barré, surligné
/* V84 (Luc, 09/12 : « si j'agrandis, la case du dessus vient mordre sur la case du dessous […] Si j'agrandis la hauteur, il faut que ça s'espace entre les photos. Et si j'élargis […]
   il faut que la photo de droite passe en dessous […] si je réduis tellement, il faut que ça soit peut-être les trois sur une seule ligne » ; « si on a 3 […] en automatique […] il faut qu'elle se
   positionne correctement ») : une carte agrandie ou réduite : sur chaque page des personnages, les cartes se rangent en rangées (autant qu'il en tient dans la largeur), dans leur ordre
   de lecture, à partir de la plus haute ; la dernière rangée, si elle est incomplète, au centre ; ce qui était sous les cartes suit. Ensuite, Luc les place où il veut (à la main, rien ne bouge). */
function rangerCartes(p0, eb){
  const j = jeuCourant(); if(!j) return; const f = format, r1 = v => +(+v).toFixed(1), a = mise(p0, f, eb.id), l = +a.l, h = +a.h;
  if(!(l > 0 && h > 0)) return;
  toutes(j).forEach(q => { if(q.type !== 'personnages') return;
    const C = (q.elements || []).filter(z => z.type === 'bloc' && /^f-/.test(z.bloc)).map(z => ({z, m: mise(q, f, z.id)})).filter(c => c.m && !c.m.cache);
    if(!C.length) return;
    C.sort((u, v) => Math.abs(+u.m.y - +v.m.y) > 2 ? +u.m.y - +v.m.y : +u.m.x - +v.m.x);
    const gx = 2, gy = f === 'pc' ? 2.5 : 1.5, larg = 96, cols = Math.max(1, Math.min(C.length, Math.floor((larg + gx) / (l + gx)))),
      y0 = Math.min(...C.map(c => +c.m.y)), basAvant = Math.max(...C.map(c => +c.m.y + +c.m.h));
    C.forEach((c, k) => { const row = Math.floor(k / cols), dans = Math.min(cols, C.length - row * cols), x0 = 50 - (dans * l + (dans - 1) * gx) / 2;
      c.m.x = r1(Math.max(0, x0 + (k % cols) * (l + gx))); c.m.y = r1(y0 + row * (h + gy)); c.m.l = r1(l); c.m.h = r1(h); });
    const basApres = y0 + Math.ceil(C.length / cols) * (h + gy) - gy, ids = new Set(C.map(c => c.z.id));
    const d = r1(basApres - basAvant);
    if(d) (q.elements || []).forEach(x => { if(ids.has(x.id)) return; const m = mise(q, f, x.id); if(!m || (m.plein && x.type === 'image')) return; if(+m.y >= basAvant - .3) m.y = Math.max(0, r1(+m.y + d)); });
  });
}
function synchroFiches(p, eb){   // V54 : toutes les cartes des personnages du jeu prennent l'allure et la taille de celle-ci (la fiche type)
  const j = jeuCourant(); if(!j || !eb || !/^f-/.test(eb.bloc || '')) return;
  toutes(j).forEach(q => { if(q.type !== 'personnages') return; (q.elements || []).forEach(z => { if(z === eb || z.type !== 'bloc' || !/^f-/.test(z.bloc)) return;
    STYLE_CARTE.forEach(k => { if(eb[k] === undefined) delete z[k]; else z[k] = clone(eb[k]); });
    ['tel', 'pc'].forEach(fm => { const a = (p.mises[fm] || {})[eb.id], c = (q.mises[fm] || {})[z.id]; if(a && c) ['taille', 'align', 'l', 'h'].forEach(k => { if(a[k] === undefined) delete c[k]; else c[k] = a[k]; }); }); }); });
}
function dossierPartie(p, X, b){   // un à un : une partie de la fiche (sa place, son allure)
  const eb = elBloc(p, b); if(!eb) return '';
  ZC = {eb, pre: 'g', seul: {ecouter: 'touche'}, seuls: new Set()};   // V62 : chaque écriture, son stylo
  const m = mise(p, format, eb.id), chX = (lib, k) => { const z = ztCase(k, `<textarea rows="1" class="t1" data-xk="${k}" autocomplete="off">${esc(X[k])}</textarea>`, lib); return `<label class="champ"><span class="lib">${lib}</span>${z.l}</label>` + z.o; };
  let h = `<p class="q-aide q-aide-bloc">${esc(AIDE_PARTIE[b] || '')}</p>`;
  if(b === 'u-photo') h += qTitre('Le cadrage') + cadrageQ('uphoto', QE().carteDe(X, format).uphoto);   // V54
  else if(b === 'u-nom') h += ztPart('Son nom', 'nom') + ztZone('Qui il est', 'role');
  else if(b === 'u-resume') h += ztZone('Le texte', 'resume');
  else if(b === 'u-histoire') h += ztZone('Le texte', 'histoire') + qTitre('La touche') + qSeul('data-xk="ecouter"', X.ecouter, 'Le texte de la touche');
  else if(b === 'u-nav') h += ztPart('Les touches', 'touche') + chX('Pour revenir', 'precedent') + chX('Pour avancer', 'suivant') + ztZone('Le numéro (1 / 4)', 'num');
  return h + qPlace(eb, 'g', b, undefined, undefined, ['u-nom', 'u-resume', 'u-histoire', 'u-nav'].includes(b) ? () => qAllure(eb, m, 'g') : null);
}
function rendrePersosPage(p){
  const box = $('pgPersos'), E = QE(), j = jeuCourant(); if(!box || !E || !E.normPersos || !j) return;
  assurerPersos(p, j);
  const X = p.personnages, gens = (j.personnages || []).map(id => trouver(P.personnages, id)).filter(Boolean);
  if(fPage !== p.id){ fPage = p.id; fPhoto = ''; const e0 = elCourant(); fOuvert = e0 && e0.type === 'bloc' ? cleBloc(e0.bloc) : ''; }
  if(fOuvert === 'type' && (X.vue === 'un' || !typeEb(p))) fOuvert = '';
  if(fOuvert.indexOf('p:') === 0 && !gens.some(f => f.id === fOuvert.slice(2))) fOuvert = '';
  if(fOuvert.indexOf('b:') === 0 && !elBloc(p, fOuvert.slice(2))) fOuvert = '';
  const haut = $('panneau').scrollTop, un = X.vue === 'un';
  // V63 (Luc, 08/12 : « on va faire comme les images, comme les textes […] personnage 1, personnage 2, personnage 3 […] Et tu auras dans chacun […] son nom, qui il est,
  // en une phrase, son histoire […] on aura de la même manière la touche supprimer des textes ») : un onglet par personnage du jeu et ＋ ; sa fiche dessous ; « Supprimer » à droite
  const fc = fOuvert.indexOf('p:') === 0 ? gens.find(f => 'p:' + f.id === fOuvert) : null;
  let h = `<div class="onglets-dos${fc ? ' ouvert' : ''}" role="tablist" aria-label="Les personnages du jeu">${gens.map((f, k) =>
      `<button type="button" role="tab" class="dos" data-pf="${esc(f.id)}" aria-selected="${f === fc}" title="${esc(f.nom || 'Sans nom')}">Personnage ${k + 1}</button>`).join('')}`
    + `<button type="button" class="dos ajout" data-a="f+" aria-label="Ajouter un personnage">${gens.length ? '＋' : '＋ Ajouter'}</button></div>`;
  if(fc) h += `<div class="dossier f-dossier" role="tabpanel" data-pf="${esc(fc.id)}"><div class="dos-tete"><span><b class="dos-sorte">Son nom</b></span>`
    + `<button type="button" class="dos-suppr" id="fRetire" title="Le retirer de ce jeu (sa fiche reste dans la Galerie des personnages)">Supprimer</button></div>`
    + dossierFiche(fc, fPhoto, p, un ? null : elBloc(p, 'f-' + fc.id), true)
    + `<div class="rangee f-ordre"><button type="button" class="petit" data-a="f^" aria-label="Plus tôt" title="Plus tôt"${gens.indexOf(fc) ? '' : ' disabled'}>↑</button>`   // V63 (Luc : « tes petites flèches […] tu conserves »)
    + `<button type="button" class="petit" data-a="fv" aria-label="Plus tard" title="Plus tard"${gens.indexOf(fc) < gens.length - 1 ? '' : ' disabled'}>↓</button></div></div>`;
  h += `<div class="oui-non q-vue"><span>La page</span><div class="seg">${qPuce('vue:general', !un, 'Présentation générale')}${qPuce('vue:un', un, 'Un à un')}</div></div>`
    + `<p class="q-aide">${un ? 'Un personnage à la fois : sa photo, son nom, son histoire, son pion, sa vidéo ; « ‹ › » passent de l\'un à l\'autre.'
      : 'Une carte par personnage. Dans le jeu, la toucher montre sa vidéo, juste pour lui (ou sa fiche en grand, s\'il n\'a pas encore de vidéo).'}</p>`;
  const ebT = un ? null : typeEb(p);
  if(ebT){ const o = fOuvert === 'type';   // V54 : la fiche type
    h += qTitre('La fiche type') + `<div class="q-blocs"><div class="q-ligne q-type${o ? ' ouvert' : ''}" data-f="type"><button type="button" class="q-btn" aria-expanded="${o}"><span class="q-nom">La présentation identique pour toutes les cartes</span></button>`
      + (o ? `<div class="dossier q-dos">${dossierType(p, ebT)}</div>` : '') + '</div></div>'; }
  if(un) h += qTitre('Les parties de la page') + `<div class="q-blocs">${E.FBLOCS.map((b, k) => { const cle = 'b:' + b, o = cle === fOuvert;
    return `<div class="q-ligne${o ? ' ouvert' : ''}" data-f="${esc(cle)}"><button type="button" class="q-btn" aria-expanded="${o}"><span class="q-num">${String.fromCharCode(97 + k)}</span><span class="q-nom">${esc(E.FNOMS[b])}</span></button>`
      + (o ? `<div class="dossier q-dos">${dossierPartie(p, X, b)}</div>` : '') + '</div>'; }).join('')}</div>`;
  h += '<div class="rangee"><button type="button" class="petit" id="fDispo">⤢ Remettre la disposition proposée</button></div>';
  ZC = null;   // V62
  box.innerHTML = h;
  $('panneau').scrollTop = haut;
  confirmer($('fDispo'), () => { remettreDisposition(p); changer(true); rendrePersosPage(p); });
  if($('fRetire')) confirmer($('fRetire'), () => { retirerPerso(p, j, fc); });   // V63 : deux touches, comme un texte
  if($('tRemet')) confirmer($('tRemet'), () => { delete p.personnages.carte; synchroType(p); changer(true); rendrePersosPage(p); });   // V54
  if($('tPL')){   // V56 : la taille du cadre de la photo dans la carte (sur cette version : téléphone ou ordinateur, comme son rond blanc dans l'aperçu)
    const ph = () => QE().carteDe(p.personnages, format).photo, poser = (k, v) => { typeChange(p, (c, L, f) => { if(f === format) c.photo = Object.assign({}, L.photo, {[k]: v}); }); changer(true); };
    pas($('tPL'), () => ph().l, v => poser('l', v), {mini: 10, maxi: 100, saut: 2, unite: ' %'});
    pas($('tPH'), () => ph().h, v => poser('h', v), {mini: 8, maxi: 100, saut: 2, unite: ' %'});
  }
  const eb = blocDeCle(p, fOuvert); if(eb) brancherPres(p, eb, fOuvert === 'type' ? 't' : 'g', /^f-/.test(eb.bloc || '') ? () => synchroFiches(p, eb) : null);
}
function montrerPartie(p, part){   // V54 : la partie touchée dans la carte : son dossier à droite (la fiche type ; un à un : la photo)
  if(onglet !== 'page') return;
  if(part === 'uphoto') fOuvert = 'b:u-photo'; else fOuvert = 'type';
  if(famille !== 'persos'){ famille = 'persos'; rendrePanneau(); } else rendrePersosPage(p);
  const t = $('pgPersos') && $('pgPersos').querySelector(part === 'uphoto' ? '.q-ligne.ouvert' : `.q-ligne.ouvert [data-tp="${part}"]`);
  if(t) t.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'});
}
function retirerPerso(p, j, f){   // V63 : retiré du jeu (sa fiche reste dans la Galerie des personnages) ; l'onglet d'avant s'ouvre
  if(!f) return; const k = j.personnages.indexOf(f.id);
  j.personnages = j.personnages.filter(z => z !== f.id); persosChanges(j);
  const g = j.personnages.filter(id => trouver(P.personnages, id)), id = g[Math.max(0, Math.min(k - 1, g.length - 1))];
  fOuvert = id ? 'p:' + id : ''; fPhoto = ''; const eb = blocDeCle(p, fOuvert); sel.el = eb ? eb.id : null;
  changer(true); rendrePersosPage(p); voirPerso();
}
function rangerPersos(p, j, ids){   // V63 : le nouvel ordre des personnages (ids) ; sur chaque page de personnages, chaque carte prend la place de celle qui avait ce rang
  const avant = j.personnages.filter(id => ids.includes(id));
  j.personnages = ids.concat(j.personnages.filter(id => !ids.includes(id)));
  toutes(j).forEach(q => { if(q.type !== 'personnages') return;
    ['tel', 'pc'].forEach(fm => { const M2 = q.mises[fm] || {}, m = id => { const e = elBloc(q, 'f-' + id); return e && M2[e.id]; };
      const places = avant.map(id => { const x = m(id); return x ? {x: x.x, y: x.y} : null; });
      ids.forEach((id, k) => { const x = m(id); if(x && places[k]){ x.x = places[k].x; x.y = places[k].y; } }); }); });
  changer(true); rendrePersosPage(p);
}
function deplacerPerso(p, j, f, d){   // V63 : plus tôt (-1), plus tard (+1) : son onglet et sa carte changent de place
  const L = j.personnages.filter(id => trouver(P.personnages, id)), k = L.indexOf(f.id), k2 = k + d; if(k < 0 || k2 < 0 || k2 >= L.length) return;
  const a = L.slice(); a[k] = L[k2]; a[k2] = f.id; rangerPersos(p, j, a);
}
let sansClicF = 0;
function menuPerso(id, x, y){   // V63 : clic droit (appui long) sur l'onglet d'un personnage : plus tôt, plus tard, supprimer
  const p = pageCourante(), j = jeuCourant(), f = trouver(P.personnages, id); if(!p || !j || !f) return;
  const k = j.personnages.indexOf(id), n = j.personnages.length;
  ouvrirCtx(`<p class="ctx-titre">${esc(f.nom || 'Sans nom')}</p>`
    + `<button type="button" role="menuitem" data-a="tot"${k > 0 ? '' : ' disabled'}><i aria-hidden="true">←</i>Plus tôt</button>`
    + `<button type="button" role="menuitem" data-a="tard"${k < n - 1 ? '' : ' disabled'}><i aria-hidden="true">→</i>Plus tard</button>`
    + '<hr><button type="button" role="menuitem" class="danger" data-a="suppr"><i aria-hidden="true">🗑</i><span>Supprimer de ce jeu</span></button>',
    x, y, a => { fermerCtx(); if(a === 'tot' || a === 'tard') deplacerPerso(p, j, f, a === 'tot' ? -1 : 1); else if(a === 'suppr') retirerPerso(p, j, f); });
}
function voirPerso(){ const m = M(); if(m && m.choisirBloc && fOuvert.indexOf('p:') === 0) m.choisirBloc('perso:' + fOuvert.slice(2)); }   // un à un : l'aperçu montre le personnage ouvert
function agirFiche(f, act, x, b){   // ce qui est commun à la page et à la Galerie des personnages : rend 'photo' (la galerie d'images change), true (fait) ou false
  if(act === 'fimg') return 'photo';
  if(act === 'fsans'){ f[x] = ''; return true; }
  if(act === 'ftimbre'){ Enigmes.taire(); f.timbre = x; return true; }
  if(act === 'fcoul'){ f.couleur = x; return true; }
  if(act === 'fecoute'){ ecouter(b, f.histoire || f.resume || f.nom, f.timbre || 'femme', f.enreg); return 'rien'; }
  return false;
}
function brancherF(){
  const box = $('pgPersos'), pg = () => { const p = pageCourante(); return p && p.type === 'personnages' ? p : null; };
  const fiche = () => fOuvert.indexOf('p:') === 0 ? trouver(P.personnages, fOuvert.slice(2)) : null;
  box.addEventListener('input', e => {
    const p = pg(), d = e.target.dataset || {}; if(!p) return;
    if(d.fk){ const f = fiche(); if(!f) return; f[d.fk] = e.target.value; if(d.fk === 'nom'){ const n = box.querySelector('.dos[aria-selected="true"][data-pf]'); if(n) n.title = e.target.value || 'Sans nom'; } changer(); }
    else if(d.xk){ p.personnages[d.xk] = e.target.value; changer(); }
  });
  box.addEventListener('contextmenu', ev => {   // V63 : clic droit sur l'onglet d'un personnage
    const t = ev.target.closest('.dos[data-pf]'); if(!t) return; ev.preventDefault();
    if(ev.pointerType && ev.pointerType !== 'mouse') return;   // l'appui long s'en occupe
    let x = ev.clientX, y = ev.clientY; if(!x && !y){ const r = t.getBoundingClientRect(); x = r.left + 24; y = r.bottom; }
    menuPerso(t.dataset.pf, x, y);
  });
  /* V63 (Luc, 08/12 : « quand je maintiens appuyé sur l'onglet personnage 1, je peux déplacer par rapport à l'onglet personnage 2, par rapport à l'onglet personnage 3, et que
     les déplacements ne se font pas subitement d'un coup […] à allure raisonnable ») : un onglet tenu (souris : on le tire ; doigt : 0,3 s, le téléphone vibre) se glisse ;
     les autres se poussent en 0,22 s pour lui faire la place ; lâché, il la prend, et sa carte aussi. Au doigt, tenu sans bouger : son menu. Comme les cases à ranger (V57). */
  let rgF = null;
  function fSoulever(){
    const r = rgF, L = [...box.querySelectorAll('.onglets-dos .dos[data-pf]')], de = L.findIndex(n => n.dataset.pf === r.id); if(de < 0){ rgF = null; return; }
    r.tenu = true; try{ if(r.doigt && navigator.vibrate) navigator.vibrate(15); }catch(er){}
    r.g = glisseur(L, de, {x: r.x0, y: r.y0, doigt: r.doigt, fin: a => { const p = pg(), j = jeuCourant(); if(a && p && j) rangerPersos(p, j, a.map(k => L[k].dataset.pf)); }});
  }
  const fBouger = (x, y) => { if(rgF && rgF.g) rgF.g.bouger(x, y); };
  function fPoser(annule){
    const r = rgF; rgF = null; if(!r) return; clearTimeout(r.t);
    if(!r.tenu || !r.g) return;
    const bouge = r.g.poser(annule);
    if(bouge || (r.doigt && !r.bouge)) sansClicF = Date.now();   // pas de clic derrière : ni ouvrir, ni fermer
    if(!bouge && !annule && r.doigt && !r.bouge) setTimeout(() => menuPerso(r.id, r.x0, r.y0 + 8), 180);   // au doigt, tenu sans bouger : son menu
  }
  box.addEventListener('pointerdown', ev => {
    const t = ev.target.closest('.onglets-dos .dos[data-pf]'); if(!t || rgF || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    const doigt = ev.pointerType !== 'mouse';
    rgF = {id: t.dataset.pf, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, doigt, tenu: false};
    rgF.t = setTimeout(() => { if(rgF && !rgF.tenu){ fSoulever(); if(rgF) fBouger(rgF.x, rgF.y); } }, doigt ? 320 : 380);
    try{ t.setPointerCapture(ev.pointerId); }catch(er){}
  });
  box.addEventListener('pointermove', ev => {
    const r = rgF; if(!r || ev.pointerId !== r.pid) return; r.x = ev.clientX; r.y = ev.clientY;
    const d = Math.hypot(ev.clientX - r.x0, ev.clientY - r.y0);
    if(!r.tenu){ if(r.doigt){ if(d > 10){ clearTimeout(r.t); rgF = null; } return; }   // le doigt a bougé avant d'avoir tenu : la colonne défile
      if(d < 5) return; clearTimeout(r.t); fSoulever(); if(!rgF) return; }
    if(d > 8) r.bouge = true;
    ev.preventDefault(); fBouger(ev.clientX, ev.clientY);
  });
  box.addEventListener('pointerup', ev => { if(rgF && ev.pointerId === rgF.pid) fPoser(false); });
  box.addEventListener('pointercancel', ev => { if(rgF && ev.pointerId === rgF.pid) fPoser(true); });
  box.addEventListener('touchmove', ev => { if(rgF && rgF.tenu) ev.preventDefault(); }, {passive: false});   // l'onglet tenu : la colonne ne défile pas sous le doigt
  box.addEventListener('keydown', ev => {   // les flèches passent d'un onglet à l'autre, comme ceux des images
    if((ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') || !ev.target.closest('.onglets-dos')) return;
    const bs = [...box.querySelectorAll('.onglets-dos .dos')], i = bs.indexOf(ev.target); if(i < 0) return;
    ev.preventDefault(); bs[(i + (ev.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length].focus();
  });
  box.addEventListener('pointerdown', e => {   // V63 : le visage d'une carte : 1 % (ou 5 % du zoom) par toucher ; tenue, la flèche le fait glisser, l'aperçu suit en direct
    const b = e.target.closest('[data-a^="tpan:"], [data-a^="tzoom:"]'), p = pg(); if(!b || !p) return;
    const a = b.dataset.a, [k, d] = a.slice(a.indexOf(':') + 1).split('|'), zoom = a.indexOf('tzoom:') === 0, D0 = zoom ? {z: d === '+' ? 1 : -1} : PAN[d]; if(!D0) return;
    const L0 = QE().carteDe(p.personnages, format)[k], D = {x: 0, y: 0, z: 0}, m = M(), val = zoom ? b.parentNode.querySelector('.q-val') : null;
    tenir(e, b, {pas: zoom ? .05 : 1, vitesse: zoom ? .3 : 10,
      bouger: q => { D.x = Math.max(-L0.cx, Math.min(100 - L0.cx, D.x + (D0.x || 0)*q)); D.y = Math.max(-L0.cy, Math.min(100 - L0.cy, D.y + (D0.y || 0)*q)); D.z = Math.max(.5 - L0.zoom, Math.min(4 - L0.zoom, D.z + (D0.z || 0)*q));
        const v = {cx: L0.cx + D.x, cy: L0.cy + D.y, zoom: L0.zoom + D.z}; if(m && m.cadrerPart) m.cadrerPart(k, v); if(val) val.textContent = Math.round(v.zoom*100) + ' %'; },
      fin: () => { cadrerVisage(p, k, D, 1); changer(true); rendrePersosPage(p); }});
  });
  box.addEventListener('click', e => {
    const p = pg(), j = jeuCourant(); if(!p || !j) return;
    const ligne = e.target.closest('.q-btn, .dos[data-pf]');
    if(ligne){ if(ligne.dataset.pf && Date.now() - sansClicF < 600) return;   // V63 : un appui long vient d'ouvrir son menu
      const k = ligne.dataset.pf ? 'p:' + ligne.dataset.pf : ligne.parentNode.dataset.f; fOuvert = fOuvert === k ? '' : k;   // V63 : retoucher l'onglet ouvert le referme fPhoto = ''; if(fOuvert === 'type'){ const m0 = M(); if(m0 && m0.partieCarte) setTimeout(() => m0.partieCarte(''), 0); }
      const eb = blocDeCle(p, fOuvert); sel.el = eb ? eb.id : null;   // la carte, la partie ouverte : choisie dans l'aperçu, comme un élément
      rendrePersosPage(p); const m = M(); if(m && m.choisir) m.choisir(mode === 'modifier' ? sel.el : null); voirPerso(); return; }
    const t = e.target.closest('[data-fim]'), g = t && t.closest('.q-galerie');
    if(g){ const f = fiche(); if(f) f[g.dataset.pour] = t.dataset.fim; fPhoto = ''; changer(true); rendrePersosPage(p); return; }
    const b = e.target.closest('[data-a]'); if(!b || b.disabled) return;
    const i = b.dataset.a.indexOf(':'), act = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i), x = i < 0 ? '' : b.dataset.a.slice(i + 1), f = fiche(), eb = blocDeCle(p, fOuvert);
    if(['pol', 'encre', 'forme', 'align', 'part', 'carte', 'deco', 'zone'].includes(act)){ if(eb && presenter(p, eb, act, x)){ if(/^f-/.test(eb.bloc || '')){ synchroFiches(p, eb); changer(true); } rendrePersosPage(p); } return; }   // V62 : une écriture   // V54 : toutes les cartes
    if(act === 'tpcentre'){ typeChange(p, (c, L, f) => { if(f === format) c.photo = Object.assign({}, L.photo, {x: +((100 - L.photo.l)/2).toFixed(1)}); }); changer(true); rendrePersosPage(p); return; }   // V56
    if(act === 'tvu'){ const [k, v] = x.split('|'); typeChange(p, c => { c[k] = c[k] || {}; if(v === '0') c[k].cache = true; else delete c[k].cache; }); changer(true); rendrePersosPage(p); return; }
    if(act === 'tcentre'){ const k = x; typeChange(p, (c, L) => { c[k] = Object.assign({}, L[k], c[k] || {}, {cx: 50, cy: 50, zoom: 1}); }); changer(true); rendrePersosPage(p); return; }   // V54 : le visage au centre
    if((act === 'tpan' || act === 'tzoom') && !e.detail){ const [k, d] = x.split('|'), D = act === 'tzoom' ? {z: d === '+' ? .05 : -.05} : PAN[d];   // au clavier : un petit pas (V63)
      if(D) cadrerVisage(p, k, D, 1); changer(true); rendrePersosPage(p); return; }
    if(act === 'vue'){ if(p.personnages.vue === x) return; p.personnages.vue = x; fOuvert = ''; fPhoto = ''; sel.el = null; assurerPersos(p, j); changer(true); rendrePersosPage(p); return; }
    if(act === 'f+'){ const r = b.getBoundingClientRect(), dans = new Set(j.personnages), autres = P.personnages.filter(z => !dans.has(z.id));
      ouvrirCtx('<p class="ctx-titre">Ajouter</p><button type="button" role="menuitem" data-a="nouveau"><i aria-hidden="true">＋</i>Un nouveau personnage</button>'
        + (autres.length ? '<hr><p class="ctx-titre">De la galerie</p>' + autres.map(z => `<button type="button" role="menuitem" data-a="g:${esc(z.id)}"><i aria-hidden="true">🎭</i>${esc(z.nom || 'Sans nom')}</button>`).join('') : ''),
        r.left, r.bottom + 4, a => { fermerCtx(); let id = a.indexOf('g:') === 0 ? a.slice(2) : '';
          if(!id){ const z = nouvelleFiche('Personnage ' + (j.personnages.length + 1)); P.personnages.push(z); id = z.id; }
          if(!j.personnages.includes(id)) j.personnages.push(id);
          persosChanges(j); fOuvert = 'p:' + id; fPhoto = ''; const e2 = blocDeCle(p, fOuvert); sel.el = e2 ? e2.id : null; changer(true); rendrePersosPage(p); voirPerso(); });
      return; }
    if(act === 'f^' || act === 'fv'){ if(f) deplacerPerso(p, j, f, act === 'f^' ? -1 : 1); return; }
    if(act === 'pourtous'){ if(!eb) return; toutes(j).forEach(q => { if(q.type !== 'personnages') return; q.elements.forEach(z => { if(z === eb || z.type !== 'bloc' || !/^f-/.test(z.bloc)) return;   // V41 : la même allure pour toutes les cartes
        STYLE_CARTE.forEach(k => { if(eb[k] === undefined) delete z[k]; else z[k] = clone(eb[k]); });
        ['tel', 'pc'].forEach(fm => { const a = (p.mises[fm] || {})[eb.id], c = (q.mises[fm] || {})[z.id]; if(a && c) ['taille', 'align', 'l', 'h'].forEach(k => { if(a[k] === undefined) delete c[k]; else c[k] = a[k]; }); }); }); });
      changer(true); etat('Toutes les cartes ont pris cette allure', 'ok'); rendrePersosPage(p); return; }
    if(!f) return;
    const r = agirFiche(f, act, x, b);
    if(r === 'photo'){ fPhoto = fPhoto === x ? '' : x; rendrePersosPage(p); return; }
    if(r === true){ changer(true); rendrePersosPage(p); }
  });
}
/* ---------- V32 : « ＋ Ajouter » (Luc : « quand on clique ajouter, on aura le choix entre tableau, page de paramétrage, énigme ») ---------- */
function ajouterPageDe(type, q){
  const j = jeuCourant(); if(!j) return;
  let p;
  if(type === 'enigme'){
    const E = QE(); p = pageVide(q && q.nom ? q.nom : 'Énigme'); p.type = 'enigme'; p.enigme = q ? modeleQ(q) : E.modele('simple', null);   // V47 : la proposition du stock
    if(q && STOCK()[q.id] && STOCK()[q.id].enigme) p.nom = p.enigme.titre;
    if(p.enigme.plan && p.enigme.plan.fond !== 'dessin' && !trouver(P.images, p.enigme.plan.fond)) p.enigme.plan.fond = 'dessin';
    assurerBlocs(p);   // V37 : ses blocs, à la place proposée
    if(q && !j.enigmes.includes(q.id)) j.enigmes.push(q.id);
    famille = 'enigme'; qPage = '';
  } else if(type === 'param'){ p = pageVide('Paramétrage'); p.type = 'parametrage'; p.parametrage = QE().normParam({}); assurerParam(p); famille = 'param'; }
  else if(type === 'persos'){   // V41 : la page des personnages : présentation générale ou un à un ; ses personnages : ceux du jeu (sinon ceux de ses énigmes, sinon quatre fiches à remplir)
    const vue = q === 'un' ? 'un' : 'general', CREME = '#f3e6c8';
    if(!j.personnages.some(id => trouver(P.personnages, id))) j.personnages = fichesDuJeu(j);
    p = pageVide(vue === 'un' ? 'Les personnages, un à un' : 'Les personnages'); p.type = 'personnages'; p.personnages = QE().normPersos({vue});
    if(vue === 'general'){ const D = {tel: dispositionPersos('general', j.personnages.length, 'tel'), pc: dispositionPersos('general', j.personnages.length, 'pc')};
      [{pp: 'titre', type: 'texte', style: 'titre', texte: 'Les personnages', police: 'elegante', couleur: CREME},   // Luc : « un petit texte d'intro […] Et voici leur histoire. Et la touche vidéo »
       {pp: 'intro', type: 'texte', style: 'normal', texte: 'Une phrase pour présenter l\'enquête.'},
       {pp: 'video', type: 'touche', texte: '▶ La vidéo', fonction: {type: 'video', video: ''}, style: 'contour', couleur: '#e0b860'},
       {pp: 'voici', type: 'texte', style: 'titre', texte: 'Et voici leur histoire', police: 'elegante', couleur: CREME},
       {pp: 'suite', type: 'touche', texte: 'Continuer', fonction: {type: 'suivant'}, couleur: '#e0b860'}].forEach((e, z) => {
        e.id = nouvelId('e'); p.elements.push(e); ['tel', 'pc'].forEach(f => { p.mises[f][e.id] = Object.assign({z}, D[f][e.pp]); }); }); }
    assurerPersos(p, j); famille = 'persos'; fPage = ''; fOuvert = '';
  }
  else { let n = j.pages.filter(x => !x.type).length; while(j.pages.some(x => x.nom === 'Tableau ' + n)) n++; p = pageVide('Tableau ' + n); if(famille === 'enigme' || famille === 'param' || famille === 'persos') famille = 'fond'; }
  j.pages.push(p); sel.page = p.id; sel.el = null;
  changer(true); rendreCote(); choisirOnglet('page');
  return p;
}
function menuAjouter(x, y){
  const h = `<p class="ctx-titre">Ajouter</p>
    <button type="button" role="menuitem" data-a="tableau"><i aria-hidden="true">▦</i>Un tableau</button>
    <button type="button" role="menuitem" data-a="enigme"><i aria-hidden="true">🗝</i>Une énigme</button>
    <button type="button" role="menuitem" data-a="param"><i aria-hidden="true">⚙</i>Une page de paramétrage</button>
    <button type="button" role="menuitem" data-a="persos:general"><i aria-hidden="true">👥</i>Les personnages : présentation générale</button>
    <button type="button" role="menuitem" data-a="persos:un"><i aria-hidden="true">👤</i>Les personnages : un à un</button>`;
  const act = a => {
    if(a === 'enigme'){   // la liste des énigmes de la galerie (refaite à sa taille)
      ouvrirCtx(`<p class="ctx-titre">Quelle énigme ?</p>` + P.enigmes.map((q, i) => `<button type="button" role="menuitem" data-a="q:${esc(q.id)}"><i aria-hidden="true">${i + 1}</i>${esc(q.nom || 'Sans nom')}${badgeQ(q) ? ` <small class="ctx-plus">· ${esc(badgeQ(q))}</small>` : ''}</button>`).join('')
        + `<hr><button type="button" role="menuitem" data-a="q:"><i aria-hidden="true">＋</i>Une énigme vierge</button>`
        + `<button type="button" role="menuitem" data-a="gpt"><i aria-hidden="true">✨</i>Construire avec une IA, sur un thème</button>`, x, y, act);   // V44
      return;
    }
    fermerCtx();
    if(a.indexOf('q:') === 0) ajouterPageDe('enigme', trouver(P.enigmes, a.slice(2)) || null);
    else if(a === 'gpt'){ const p = ajouterPageDe('enigme', null); if(p){ qOutil = 'gpt'; GPT[p.id] = {theme: '', pour: 'famille', idee: '', colle: '', fait: ''}; rendreQ(p); setTimeout(() => { const t = $('gTheme'); if(t) t.focus(); }, 60); } }   // V44
    else if(a.indexOf('persos:') === 0) ajouterPageDe('persos', a.slice(7));   // V41
    else ajouterPageDe(a);
  };
  ouvrirCtx(h, x, y, act);
}
brancherQ(); brancherP(); brancherF();
$('fenpRetour').onclick = fermerFenP;
document.addEventListener('click', ev => {   // V101 : le cadre de la fenêtre ouverte (sans, plein, flou ; son bord ; ses coins)
  const b = ev.target.closest && ev.target.closest('[data-a^="wcadre:"]'); if(!b || !FENW) return; const W = fenWDe(FENW); if(!W) return;
  const [k, v] = b.dataset.a.slice(7).split('|'), C = W.cadre = Object.assign({}, W.cadre || {}); if(v) C[k] = v; else delete C[k]; if(!Object.keys(C).length) delete W.cadre;
  changer(true); rendrePanneau(); appliquer(); });   // V97 : la barre d'une fenêtre ouverte
confirmer($('fenpSuppr'), supprimerIndiceFenP);
$('familles').onclick = ev => {
  const b = ev.target.closest('[data-fam]'); if(!b || b.dataset.fam === famille) return;
  if(FENW && FENW.cle === 'sous' && b.dataset.fam !== 'enigme'){ FENW = null; sel.el = null; ficheOuverte = false; cleCalques = ''; }   // V99 : depuis l'Énigme 2, une autre famille : celle de la page
  famille = b.dataset.fam;
  const pw = pageCourante(); if(pw && pw.type === 'fenetre' && FAMILLES[famille] && FAMILLES[famille][1]){ const e1 = pw.elements.find(x => genre(x) === famille);   // V97 : dans une fenêtre, la famille s'ouvre sur son premier dossier
    if(e1){ sel.el = e1.id; ficheOuverte = true; rendreCalques(); rendreFiche(); appliquer(); return; } }
  const e = elCourant(); if(e && famille !== 'chrono' && genre(e) !== famille && !(e.type === 'bloc' && (famille === 'enigme' || famille === 'param' || famille === 'persos'))){ sel.el = null; appliquer(); }   // on ne garde pas choisi un élément d'un autre onglet
  if(e && famille === 'chrono') chrOuvert = e.id;
  rendreCalques(); rendreFiche();
};
let famVue = '';
function glisseOnglets(f, G, D){   // V98 : un toucher : 1,5 onglet en douceur (les touchers s'ajoutent) ; un appui maintenu : un défilement doux, qui ralentit au bout
  let but = null, raf = 0, tenu = 0, tTenu = 0, vu = 0;
  const pas = () => { const B = [...f.children].filter(b => b.offsetWidth); const m = B.length ? B.reduce((a, b) => a + b.offsetWidth, 0) / B.length : 110; return Math.round(m * 1.5 + 6); };
  const max = () => f.scrollWidth - f.clientWidth;
  const anime = () => { raf = 0;
    if(tenu){ const t = performance.now(), dt = Math.min(50, t - (vu || t)); vu = t; but = Math.max(0, Math.min(max(), (but ?? f.scrollLeft) + tenu * dt * .45)); }   // 450 px par seconde
    if(but === null) return; const x = f.scrollLeft, r = but - x;
    if(Math.abs(r) < .6 && !tenu){ f.scrollLeft = but; but = null; return; }
    f.scrollLeft = tenu ? x + r * .35 : x + r * .16;   // la fin : elle ralentit, sans à-coup
    raf = requestAnimationFrame(anime); };
  const aller = sens => { if(RM){ f.scrollLeft += sens * pas(); return; } but = Math.max(0, Math.min(max(), (but ?? f.scrollLeft) + sens * pas())); if(!raf) raf = requestAnimationFrame(anime); };
  [[G, -1], [D, 1]].forEach(([b, sens]) => { b.onclick = null; let long = false;
    b.addEventListener('pointerdown', ev => { if(ev.button) return; long = false; clearTimeout(tTenu); tTenu = setTimeout(() => { long = true; tenu = sens; vu = 0; if(!raf) raf = requestAnimationFrame(anime); }, 320); });
    const fin = () => { clearTimeout(tTenu); if(tenu){ tenu = 0; } };
    b.addEventListener('pointerup', fin); b.addEventListener('pointerleave', fin); b.addEventListener('pointercancel', fin);
    b.addEventListener('click', () => { if(long){ long = false; return; } aller(sens); }); });
  f.addEventListener('wheel', () => { but = null; }, {passive: true});   // la molette, le glisser : la main reprend
  f.addEventListener('pointerdown', () => { but = null; tenu = 0; });
}
function majFleches(){   // ‹ › seulement s'il y a des onglets cachés de ce côté
  const f = $('familles'), g = f.scrollLeft > 2, d = f.scrollLeft + f.clientWidth < f.scrollWidth - 2;
  $('famG').hidden = !g; $('famD').hidden = !d; $('famBoite').classList.toggle('a-gauche', g); $('famBoite').classList.toggle('a-droite', d);
}
(function(){
  const f = $('familles'); let gl = null, sansClicFam = 0;
  f.addEventListener('scroll', majFleches, {passive: true}); addEventListener('resize', majFleches);
  glisseOnglets(f, $('famG'), $('famD'));   // V98
  f.addEventListener('wheel', ev => { if(f.scrollWidth > f.clientWidth && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)){ ev.preventDefault(); f.scrollLeft += ev.deltaY; } }, {passive: false});
  f.addEventListener('pointerdown', ev => { if(ev.pointerType === 'mouse' && ev.button === 0 && f.scrollWidth > f.clientWidth) gl = {x: ev.clientX, s: f.scrollLeft, bouge: false}; });
  addEventListener('pointermove', ev => { if(!gl) return; const dx = ev.clientX - gl.x; if(Math.abs(dx) > 5) gl.bouge = true; if(gl.bouge) f.scrollLeft = gl.s - dx; });
  addEventListener('pointerup', () => { if(gl && gl.bouge) sansClicFam = Date.now(); gl = null; });
  f.addEventListener('click', ev => { if(Date.now() - sansClicFam < 300){ ev.stopPropagation(); ev.preventDefault(); } }, true);   // on a fait glisser : pas un clic
})();
$('familles').onkeydown = ev => {
  if(ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
  const fs = Object.keys(FAMILLES), i = (fs.indexOf(famille) + (ev.key === 'ArrowRight' ? 1 : fs.length - 1)) % fs.length;
  ev.preventDefault(); $('familles').querySelector(`[data-fam="${fs[i]}"]`).click(); $('familles').querySelector(`[data-fam="${fs[i]}"]`).focus();
};

/* ---------- clic droit sur un onglet de dossier (appui long sur le téléphone) : renommer, mettre de côté, mettre dans la galerie, supprimer (V13) ---------- */
let appuiCarte = null, sansClicCarte = 0;
function menuCarte(id, x, y){
  const p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
  const g = genre(e), nommer = g === 'image' || g === 'video' || g === 'touche';   // V97 : une vidéo se renomme comme une image
  const h = `<p class="ctx-titre">${esc(nomDe(e))}${e.cote ? ' · mis de côté' : ''}</p>
    ${nommer ? '<button type="button" role="menuitem" data-a="nom"><i aria-hidden="true">✎</i>Renommer</button>'
             : e.cote ? '' : '<button type="button" role="menuitem" data-a="ecrire"><i aria-hidden="true">✎</i>Écrire le texte</button>'}
    ${e.cote ? '<button type="button" role="menuitem" data-a="remettre"><i aria-hidden="true">↩</i>Remettre sur la page</button>'
             : '<button type="button" role="menuitem" data-a="cote"><i aria-hidden="true">⇣</i>Mettre de côté</button>'}
    ${g === 'image' || g === 'video' ? '<button type="button" role="menuitem" data-a="galerie"><i aria-hidden="true">🗂</i>Mettre dans la galerie</button>' : ''}
    <hr><button type="button" role="menuitem" class="danger" data-a="suppr"><i aria-hidden="true">🗑</i><span>Supprimer</span></button>`;
  ouvrirCtx(h, x, y, (a, b) => {
    if(a === 'suppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.querySelector('span').textContent = 'Sûr ? Toucher encore'; return; } fermerCtx(); supprimerEl(p, e); return; }
    fermerCtx();
    if(a === 'nom') renommerEl(id);
    else if(a === 'ecrire'){ sel.el = id; ficheOuverte = true; rendreCalques(); rendreFiche(); ecrireDans(id); }
    else if(a === 'cote' || a === 'remettre') elDeCote(p, e, a === 'cote');
    else if(a === 'galerie') versGalerie(p, e);
  });
}
function elDeCote(p, e, oui){   // mis de côté : gardé sur la page (son onglet en pointillé), mais ni dans l'aperçu ni pour les joueurs
  if(oui) e.cote = true; else delete e.cote;
  sel.el = e.id; ficheOuverte = true; famille = genre(e); changer(true); rendreCalques(); rendreFiche();
}
function versGalerie(p, e){   // l'image quitte la page ; elle reste dans la galerie photos
  const nom = nomDe(e); supprimerEl(p, e);
  etat('« ' + nom + ' » n\'est plus sur la page : elle reste dans la Galerie photos.', 'ok'); setTimeout(montrerEtat, 4000);
}
function renommerEl(id){   // le nom s'écrit en haut de son dossier (une touche : ce qui est écrit dessus)
  const p = pageCourante(), e = p && trouver(p.elements, id); if(!e) return;
  if(sel.el !== id || !ficheOuverte){ sel.el = id; ficheOuverte = true; rendreCalques(); rendreFiche(); appliquer(); }
  const n = (e.type === 'image' && $('imNom')) || (e.type === 'touche' && $('toNom'));
  if(n){ n.focus(); const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return; }   // V25 : une image : son nom s'écrit en haut, sans case
  const c = $('calques').querySelector(`.dossier[data-ligne="${CSS.escape(id)}"]`), b = c && c.querySelector('.dos-tete .nom'); if(!b) return;
  const inp = document.createElement('textarea'); inp.rows = 1; inp.className = 't1 renommer'; inp.autocomplete = 'off'; inp.value = libelle(e);
  inp.setAttribute('aria-label', e.type === 'touche' ? 'Ce qui est écrit sur la touche' : 'Le nom de l\'image');
  b.replaceWith(inp); inp.focus(); inp.select();
  let fini = false;
  const finir = garder => {
    if(fini) return; fini = true;
    const v = inp.value.trim();
    if(garder && v && v !== libelle(e)){
      if(e.type === 'touche') e.texte = v;
      else { const im = trouver(P.images, e.image); if(im && v === im.nom) delete e.nom; else e.nom = v; }   // le nom de cette image sur cette page
      changer(true);
    }
    cleCalques = ''; rendreCalques(); rendreFiche();
  };
  inp.onkeydown = ev => { if(ev.key === 'Enter'){ ev.preventDefault(); finir(true); } else if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); finir(false); } };
  inp.onblur = () => finir(true);
}
const visee = t => {   // l'élément d'un onglet de dossier, ou du haut du dossier ouvert
  if(t.closest('.fiche-el, input, .oeil, .dos-suppr')) return null;
  const b = t.closest('.dos[data-el]'); if(b) return {id: b.dataset.el, n: b};
  const d = t.closest('.dos-tete'); return d ? {id: d.parentNode.dataset.ligne, n: d} : null;
};
$('calques').addEventListener('contextmenu', ev => {
  const c = visee(ev.target); if(!c) return;   // dans ses réglages : le menu habituel (coller…)
  ev.preventDefault();
  if(ev.pointerType && ev.pointerType !== 'mouse') return;   // l'appui long s'en occupe
  let x = ev.clientX, y = ev.clientY; if(!x && !y){ const r = c.n.getBoundingClientRect(); x = r.left + 24; y = r.bottom; }
  menuCarte(c.id, x, y);
});
$('calques').addEventListener('pointerdown', ev => {
  if(ev.pointerType === 'mouse' || ev.button > 0) return;
  const c = visee(ev.target); if(!c) return;
  const a = {id: c.id, x: ev.clientX, y: ev.clientY, pid: ev.pointerId};
  a.t = setTimeout(() => { if(appuiCarte !== a) return; appuiCarte = null; sansClicCarte = Date.now(); try{ if(navigator.vibrate) navigator.vibrate(12); }catch(er){} menuCarte(a.id, a.x, a.y); }, 450);
  appuiCarte = a;
});
$('calques').addEventListener('keydown', ev => {
  if((ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') || !ev.target.closest('.onglets-dos')) return;
  const bs = [...$('calques').querySelectorAll('.onglets-dos .dos')], i = bs.indexOf(ev.target); if(i < 0) return;
  ev.preventDefault(); bs[(i + (ev.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length].focus();
});
$('calques').addEventListener('pointermove', ev => { const a = appuiCarte; if(a && ev.pointerId === a.pid && Math.hypot(ev.clientX - a.x, ev.clientY - a.y) > 8){ clearTimeout(a.t); appuiCarte = null; } });
['pointerup', 'pointercancel'].forEach(t => $('calques').addEventListener(t, ev => { const a = appuiCarte; if(a && ev.pointerId === a.pid){ clearTimeout(a.t); appuiCarte = null; } }));

/* ---------- Le jeu ---------- */
const adresseDe = j => j.adresse ? SITE + 'jeux/' + j.adresse + '/' : '';
// V63 (Luc, 08/12 : « les personnages […] la présentation est désastreuse […] touches très grossières […] c'est redondant ») : plus de touches des personnages ni des énigmes ici ;
// un personnage se choisit sur la page des personnages (ses onglets), une énigme entre dans le jeu avec sa page (« ＋ Ajouter »)
function rendreJeu(){
  const j = jeuCourant(); if(!j) return;
  choisirJOng(jOng); rendreConceptJ(j);   // V86 : ses onglets, comme une page
  if(document.activeElement !== $('jNomTxt')) $('jNomTxt').textContent = j.nom || '';   // le nom s'écrit dans le titre même
  $('jConcept').value = j.concept || '';
  pas($('jJoueurs'), () => j.joueurs || 1, v => { j.joueurs = v; changer(false); }, {mini: 1, maxi: 50, saut: 1, unite: ''});
  seg($('jPrix'), [['gratuit', 'Gratuit'], ['payant', 'Payant']], () => j.prix === 'payant' ? 'payant' : 'gratuit', v => { j.prix = v; changer(false); });
  const ni = (j.images || []).length;   // V31 : la sélection d'images du jeu, dans la Galerie photos
  $('jImages').textContent = ni ? '🖼 ' + ni + ' image' + (ni > 1 ? 's' : '') + ' du jeu, dans la Galerie photos' : '🖼 Choisir ses images dans la Galerie photos';
  $('jImages').onclick = () => { galJeu = j.id; choisirOnglet('images'); };
  const a = adresseDe(j);
  const sujet = 'Un jeu pour toi : ' + j.nom, corps = 'Bonjour,\r\n\r\nJe t\'invite à jouer à « ' + j.nom + ' ».\r\nTouche ce lien pour l\'ouvrir, sur un téléphone ou un ordinateur :\r\n' + a + '\r\n\r\nBon jeu !\r\n';
  const mail = 'mailto:?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps);
  $('jEnLigne').innerHTML = j.enLigne
    ? `<p class="en-ligne-titre">« ${esc(j.nom)} » est en ligne <small>depuis le ${esc(dateCourte(j.enLigne))}</small></p>
       <a class="lien" id="lienJeu" href="${esc(a)}" target="_blank" rel="noopener">${esc(a)}</a>
       <div class="rangee"><button type="button" class="petit" id="copierLien">Copier le lien</button><a class="petit bouton" id="mailJeu" href="${esc(mail)}">Envoyer par mail</a>${navigator.share ? '<button type="button" class="petit" id="partagerJeu">Partager…</button>' : ''}</div>
       <figure class="qr"><canvas id="qrJeu" role="img" aria-label="Le QR code du lien du jeu"></canvas></figure>
       <div class="rangee"><button type="button" class="petit" id="qrImage">Enregistrer l'image du QR code</button></div>`
    : '';
  if(j.enLigne) brancherPartage(j, a);
  $('finaliser').textContent = j.enLigne ? 'Mettre à jour le jeu en ligne' : 'Mettre ce jeu en ligne';
  $('jSuppr').onclick = () => demander('Es-tu sûr de retirer ce jeu de l\'atelier ?',
    '« ' + (j.nom || 'Sans nom') + ' » sera gardé dans « Jeux supprimés », dans le menu ☰ : tu pourras le reprendre.' + (j.enLigne ? ' Sa page en ligne reste.' : ''),
    'Oui, le retirer', () => retirerJeu(j));
}
/* ---------- V86 : le jeu, mis en page comme une page (Luc, 09/12 : « le nom du jeu à la place de « Accueil » […] la ligne d'onglets déroulante comme « Fond, Images,
   Titres, Textes, Touches » : Son concept, Ses images, Les vidéos… et « Mise en ligne » » ; l'ambiance, l'objectif ; « Création de l'histoire » avec une IA, énigme par
   énigme, « Valider » ou « Refaire » ; « Lancer les propositions d'images » ; « Photos à intégrer » ; la clé Anthropic périmée) ---------- */
const AMBIANCES = [['epouvante', 'Épouvante', 'Des ombres longues, une lumière froide et rare, des couleurs éteintes (gris-bleu, vert sombre), du brouillard ; inquiétant, jamais sanglant.'],
  ['nuit', 'La nuit', 'Un ciel nocturne bleu profond, des fenêtres éclairées d’orange, la lune, des lanternes : mystérieux, sans faire peur.'],
  ['enfant', 'Bon enfant', 'Des couleurs vives et chaudes, une douce lumière de jour, des formes rondes : une maison accueillante, pour les enfants.'],
  ['manga', 'Manga', 'Le style des dessins animés japonais : des traits nets, de grands yeux expressifs, des couleurs franches, des décors détaillés.'],
  ['polar', 'Polar rétro', 'Les années 1950 : sépia ou noir et blanc, chapeaux et imperméables, néons, pluie sur les pavés.'],
  ['conte', 'Conte de fées', 'Une forêt enchantée, des lumières dorées, des couleurs pastel : comme une illustration de livre d’enfants.'],
  ['aventure', 'Aventure', 'Des cartes anciennes, des temples, la jungle ou le désert, la lumière chaude de fin de journée.'],
  ['sf', 'Science-fiction', 'Un vaisseau ou une ville du futur, des lumières bleues et violettes, des écrans, du métal brillant.']];
const OBJECTIFS = [['enquete', 'Enquête criminelle', 'Un objet précieux a été volé pendant une soirée : les joueurs interrogent les témoins, recoupent les indices et démasquent le coupable avant la fin de la nuit.'],
  ['objet', 'Retrouver un objet', 'Un objet a disparu de la maison : en résolvant les énigmes, les joueurs suivent sa trace, pièce après pièce, jusqu’à sa cachette.'],
  ['secret', 'Le secret de quelqu’un', 'Un personnage cache un secret de son passé : les joueurs reconstituent son histoire à partir de lettres, de photos et de témoignages.'],
  ['evasion', 'S’échapper', 'Les joueurs sont enfermés : chaque énigme ouvre une porte, jusqu’à la sortie, avant que le temps ne soit écoulé.'],
  ['tresor', 'Chasse au trésor', 'Une vieille carte mène à un trésor caché : chaque énigme donne le chemin vers l’étape suivante.'],
  ['sauver', 'Sauver quelqu’un', 'Quelqu’un a besoin d’aide : les joueurs réunissent des indices pour le retrouver à temps.']];
let jOng = 'concept';
const J_NOMS = {concept: 'Son concept', histoire: 'Création de l’histoire', persosH: 'Les personnages', tableauxH: 'Les tableaux', enigmesH: 'Les énigmes', images: 'Les images', videos: 'Les vidéos', ligne: 'Mise en ligne'};
function choisirJOng(k){ jOng = J_NOMS[k] ? k : 'concept';
  document.querySelectorAll('#jFam [data-jf]').forEach(b => { const o = b.dataset.jf === jOng; b.setAttribute('aria-selected', String(o)); b.tabIndex = o ? 0 : -1; });
  document.querySelectorAll('#p-jeu [data-jo]').forEach(d => { d.hidden = d.dataset.jo !== jOng; });
  $('jTitreFam').textContent = J_NOMS[jOng]; if(window.majFlechesJ) majFlechesJ(); majDiscussion(); if(jOng === 'histoire') rendreHistoireIA(); if(jOng === 'enigmesH'){ rendreEnigmesIA(); const j0 = jeuCourant(), H0 = j0 && histDe(j0), e0 = H0 && enigmeSel(H0); if(e0 && e0.modele && !e0.echange.length) demarrerEnigme(e0, debutEnigme(H0, e0)); } if(jOng === 'persosH'){ rendreListeH('persosH'); rendreGens(); } if(jOng === 'tableauxH') rendreTableauxIA(); if(LST && LST[jOng]) autoListe(jOng); if(jOng === 'images'){ rendreImagesH(); autoImages(); } if(jOng === 'videos'){ rendreVideosJ(); autoVideos(); } }
$('jFam').onclick = ev => { const b = ev.target.closest('[data-jf]'); if(b) choisirJOng(b.dataset.jf); };
/* V90 (Luc, 10/12 : « sur la page première de jeu, on n'a pas la flèche de gauche, on n'a pas la flèche de droite ») : les onglets de « Le jeu » ont leurs ‹ ›, comme ceux d'une page */
(function(){ const f = $('jFam'), bo = $('jFamBoite'), G = $('jFamG'), D = $('jFamD'); let gl = null;
  const maj = () => { const g = f.scrollLeft > 2, d = f.scrollLeft + f.clientWidth < f.scrollWidth - 2; G.hidden = !g; D.hidden = !d; bo.classList.toggle('a-gauche', g); bo.classList.toggle('a-droite', d); };
  f.addEventListener('scroll', maj, {passive: true}); addEventListener('resize', maj); new ResizeObserver(maj).observe(f);
  glisseOnglets(f, G, D);   // V98
  f.addEventListener('wheel', ev => { if(f.scrollWidth > f.clientWidth && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)){ ev.preventDefault(); f.scrollLeft += ev.deltaY; } }, {passive: false});
  f.addEventListener('pointerdown', ev => { if(ev.pointerType === 'mouse' && ev.button === 0 && f.scrollWidth > f.clientWidth) gl = {x: ev.clientX, s: f.scrollLeft, bouge: false}; });
  addEventListener('pointermove', ev => { if(!gl) return; const dx = ev.clientX - gl.x; if(Math.abs(dx) > 5) gl.bouge = true; if(gl.bouge) f.scrollLeft = gl.s - dx; });
  addEventListener('pointerup', () => { if(gl && gl.bouge){ const z = ev2 => { ev2.stopPropagation(); ev2.preventDefault(); }; f.addEventListener('click', z, {capture: true, once: true}); setTimeout(() => f.removeEventListener('click', z, true), 50); } gl = null; });
  window.majFlechesJ = () => { const b = f.querySelector('[aria-selected="true"]'); if(b) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); maj(); };
})();
/* V87 (Luc, 10/12 : « à côté du mot ambiance […] en dessous, je veux le mot type d'ambiance, et là, le carré, et quand je clique, ça développe […] je veux pas toutes ces touches
   qui gênent à la vue […] je ne peux pas modifier le texte […] j'ai besoin de le modifier ») : une liste déroulante (comme Word), puis son texte, qu'on écrit ; pareil pour l'objectif */
const ambTexte = j => { const a = AMBIANCES.find(x => x[0] === j.ambiance); return typeof j.ambianceTexte === 'string' && j.ambianceTexte.trim() ? j.ambianceTexte : a ? a[2] : ''; };
function rendreConceptJ(j){
  const a = AMBIANCES.find(x => x[0] === j.ambiance), o = OBJECTIFS.find(x => x[0] === j.objectif);
  $('jAmbiance').innerHTML = `<span class="lib">Type d’ambiance :</span>` + dd(esc(a ? a[1] : 'À choisir'), `<button type="button" data-amb="" aria-pressed="${!a}">Aucune</button>` + AMBIANCES.map(([k, n]) => `<button type="button" data-amb="${k}" aria-pressed="${j.ambiance === k}">${esc(n)}</button>`).join(''), {titre: 'Type d’ambiance'});
  const t = $('jAmbianceTxt'); if(document.activeElement !== t) t.value = ambTexte(j);
  const c = $('jConcept'); if(document.activeElement !== c) c.value = j.concept || '';   // V95 : l'IA l'écrit aussi
  $('jObjectif').innerHTML = `<span class="lib">Type d’objectif :</span>` + dd(esc(o ? o[1] : 'À choisir'), `<button type="button" data-obj="" aria-pressed="${!o}">Aucun</button>` + OBJECTIFS.map(([k, n]) => `<button type="button" data-obj="${k}" aria-pressed="${j.objectif === k}">${esc(n)}</button>`).join(''), {titre: 'Type d’objectif'});
}
$('jAmbianceTxt').oninput = ev => { const j = jeuCourant(); if(!j) return; const a = AMBIANCES.find(x => x[0] === j.ambiance); j.ambianceTexte = a && ev.target.value === a[2] ? '' : ev.target.value; changer(false); };
$('jAmbiance').onclick = ev => { const b = ev.target.closest('[data-amb]'), j = jeuCourant(); if(!b || !j) return; fermerDD(); j.ambiance = b.dataset.amb; j.ambianceTexte = ''; changer(false); rendreConceptJ(j); };   // une autre ambiance : son texte d'origine (on le réécrit ensuite)
$('jObjectif').onclick = ev => { const b = ev.target.closest('[data-obj]'), j = jeuCourant(); if(!b || !j) return; fermerDD(); if(!b.dataset.obj){ j.objectif = ''; changer(false); rendreConceptJ(j); return; } const o = OBJECTIFS.find(x => x[0] === b.dataset.obj);
  const avant = OBJECTIFS.find(x => x[0] === j.objectif), c = (j.concept || '').trim();
  j.objectif = o[0]; if(!c || (avant && c === avant[2])) { j.concept = o[2]; $('jConcept').value = o[2]; }   // une idée s'écrit dessous ; ce que Luc a écrit reste
  changer(false); rendreConceptJ(j); };
$('jIntegrer').onclick = () => $('afPlusieurs').click();   // V88 : chaque photo (son nom commence par son numéro) va à sa place, sans quitter « Ses images »
var vidSel = {};   // la vidéo ouverte, pour chaque jeu
function videosH(H){ const L = []; H.tableaux.forEach((x, t) => lignesDe(x.videos).forEach((q, i) => L.push({x, t, i, quoi: q, dem: (x.videosD || [])[i] || '', id: x.id + ':' + i}))); return L; }
function ecrireVideo(x, i, quoi){ const V = lignesDe(x.videos); V[i] = quoi.replace(/\n+/g, ' '); x.videos = V.join('\n'); }
function rendreVideosJ(){ const j = jeuCourant(), z = $('jVideos'); if(!j || !z) return; const H = histDe(j), V = videosH(H);
  const v = V.find(y => y.id === vidSel[j.id]) || V[0] || null; vidSel[j.id] = v ? v.id : '';
  let h = H.lance || !H.tableaux.length ? '' : '<div class="rangee img-lancer"><button type="button" class="petit" id="vidLancer">Lancer les propositions de vidéos</button></div>';
  if(!H.tableaux.length) h += '<p class="aide">Les vidéos se mettent dans les tableaux : crée d’abord les tableaux (onglet « Les tableaux »), ou parle à l’IA.</p>';
  else {
    h += '<div class="onglets-dos' + (v ? ' ouvert' : '') + '" role="tablist" aria-label="Les vidéos">' + V.map((y, k) => `<button type="button" role="tab" class="dos" data-vsel="${esc(y.id)}" aria-selected="${y === v}" title="${esc(y.x.titre || '')}">Vidéo ${k + 1}<small>${esc(y.x.titre || 'Tableau ' + (y.t + 1))}</small></button>`).join('')
      + '<button type="button" class="dos ajout" id="vidAjout" aria-label="Ajouter une vidéo">＋</button></div>';
    if(v) h += `<div class="dossier ien-dossier" role="tabpanel"><div class="ien-tete"><b class="ien-num">Vidéo ${V.indexOf(v) + 1} :</b><span class="ien-nom">${esc(v.x.titre || 'Tableau ' + (v.t + 1))}</span><button type="button" class="dos-suppr" id="vidSuppr">Supprimer</button></div>`
      + `<label class="champ"><span class="lib">Ce qu’elle montre</span><textarea rows="2" data-vk="quoi" placeholder="Ex. : la porte du grenier s’ouvre toute seule">${esc(v.quoi)}</textarea></label><hr class="j-trait">`
      + `<label class="champ"><span class="lib">La demande pour Google Flow</span><textarea rows="4" data-vk="dem" placeholder="Ce qui bouge, la caméra, la lumière, 8 secondes">${esc(v.dem)}</textarea></label></div>`;
    else h += '<p class="aide">Pas encore de vidéo : ＋, ou demande à l’IA (au milieu).</p>';
  }
  const P0 = emplacements(j).filter(x => x.sorte === 'video');
  if(P0.length) h += '<h3 class="q-partie-t">Dans les pages</h3>' + P0.map(x => `<div class="j-video"><span class="j-video-etat">${x.im ? '✓' : '○'}</span><span><b>${esc(x.quoi)}</b><small>${esc(x.theme || '')}</small></span></div>`).join('');
  const phrase = 'Fais les vidéos du jeu « ' + (j.nom || 'Sans nom') + ' » avec Google Flow, d’après les demandes de l’atelier.';
  h += `<div class="img-flow"><b>Pour faire les vidéos</b><p>Quand les demandes sont prêtes, sauvegarde l’atelier, puis demande à Claude (Claude Code, sur ton ordinateur) : « ${esc(phrase)} »</p><p>Il les fait une à une avec Google Flow (8 secondes chacune) et te dit avant combien de crédits elles coûtent.</p><button type="button" class="petit" id="vidFlow">Copier la phrase</button></div>`;
  z.innerHTML = h; z.dataset.phrase = phrase;
  z.querySelectorAll('[data-vk]').forEach(t => t.oninput = () => { if(!v) return;
    if(t.dataset.vk === 'quoi') ecrireVideo(v.x, v.i, t.value); else { const D = Array.isArray(v.x.videosD) ? v.x.videosD : (v.x.videosD = []); while(D.length <= v.i) D.push(''); D[v.i] = t.value; }
    changer(false); if(t.dataset.vk === 'quoi'){ const b0 = z.querySelector('[data-vsel="' + CSS.escape(v.id) + '"]'); } });
  rendreDiscussion(); }
$('jVideos').addEventListener('click', ev => { const b = ev.target.closest('button'), j = jeuCourant(); if(!b || !j) return; const H = histDe(j), V = videosH(H), v = V.find(y => y.id === vidSel[j.id]);
  if(b.dataset.vsel){ vidSel[j.id] = b.dataset.vsel; rendreVideosJ(); return; }
  if(b.id === 'vidAjout'){ const x = (v && v.x) || H.tableaux[H.tableaux.length - 1]; if(!x) return; const L0 = lignesDe(x.videos); L0.push('Une vidéo ' + (L0.length + 1)); x.videos = L0.join('\n'); vidSel[j.id] = x.id + ':' + (L0.length - 1); changer(false); rendreVideosJ(); return; }
  if(b.id === 'vidSuppr' && v){ demander('Supprimer cette vidéo ?', '« ' + v.quoi + ' » sort de son tableau.', 'Supprimer', () => { const L0 = lignesDe(v.x.videos); L0.splice(v.i, 1); v.x.videos = L0.join('\n'); if(Array.isArray(v.x.videosD)) v.x.videosD.splice(v.i, 1); vidSel[j.id] = ''; changer(false); rendreVideosJ(); }); return; }
  if(b.id === 'vidLancer'){ lancerImagesHist(j, H, 'videos'); return; }
  if(b.id === 'vidFlow') copier($('jVideos').dataset.phrase, 'La phrase est copiée : colle-la à Claude.'); });
function systemeVideos(j, H){
  const T0 = H.tableaux.map(x => ({titre: x.titre, texte: x.texte, image: x.image, videos: lignesDe(x.videos), demandes: x.videosD || []})), v = videosH(H).find(y => y.id === vidSel[j.id]);
  return 'Tu es le réalisateur des jeux d’énigmes de l’atelier de Luc. Tu parles avec Luc en français : court, chaleureux, tutoiement.\n\n'
    + contexteJeu(j) + (H.histoire.trim() ? '\nL’histoire générale :\n' + H.histoire.trim() + '\n' : '') + persosTexte(H)
    + '\nLes tableaux, avec leurs vidéos (ce qu’elles montrent) et leurs demandes déjà écrites : ' + JSON.stringify(T0) + '\n'
    + (v ? 'Luc regarde « Vidéo ' + (videosH(H).indexOf(v) + 1) + ' » (' + v.quoi + ', dans « ' + (v.x.titre || '') + ' ») : quand il dit « elle », c’est d’elle qu’il parle.\n' : '')
    + '\nTon travail : avec Luc, choisir les vidéos du jeu (quelques-unes, là où une image qui bouge aide l’histoire : une porte qui s’ouvre, un personnage qui parle…) et écrire la demande de chacune pour Google Flow : 8 secondes, ce qui bouge, la caméra, la lumière, le son, dans le style de l’ambiance ; un personnage est décrit comme dans ses images. La 1re fois, fais tout de suite une proposition complète.\n'
    + 'Quand les vidéos changent, mets à la fin de ta réponse la version COMPLÈTE entre <videos> et </videos>, seulement ce JSON, un objet par tableau, dans l’ordre des tableaux : {"tableaux": [{"titre": "…", "videos": ["ce qu’elle montre, une phrase"], "demandes": ["la demande pour Google Flow"]}]} (un tableau sans vidéo : des listes vides). Ne recopie jamais ce JSON ailleurs.\n' + AIGUILLE;
}
function poserVideos(H, o){ let n = 0;
  (Array.isArray(o.tableaux) ? o.tableaux : []).forEach((y, i) => { const x = (y && H.tableaux.find(t => t.titre && t.titre === y.titre)) || H.tableaux[i]; if(!x || !y) return;
    if(Array.isArray(y.videos)){ x.videos = y.videos.map(t => String(t).replace(/\n+/g, ' ')).join('\n'); n++; } if(Array.isArray(y.demandes)){ x.videosD = y.demandes.map(String); n++; } });
  return n > 0; }
const VID_DEM = 'Propose-moi les vidéos du jeu et écris leurs demandes.';
function autoVideos(){ const j = jeuCourant(); if(!j) return; const H = histDe(j); if(H.tableaux.length && !H.vidchange.length && !H.tableaux.some(x => (x.videosD || []).some(Boolean))) demarrerSujet(VID_DEM); }

/* « Création de l'histoire » : une IA (Claude, avec la clé Anthropic de Luc, gardée sur l'appareil) écrit l'histoire générale, puis chaque énigme ;
   « Valider » ou « Refaire », un échange libre avec elle ; sans clé, la même demande se copie pour ChatGPT et sa réponse se colle. */
const K_CLE_IA = 'atelier-cle-ia', PERIMEE = 'Attention, la clé API Anthropic est périmée. Il faut en installer une autre.';
let iaEnCours = false, iaErreur = '';
/* V92 (Luc, 10/12 : « Les tableaux, il y aura l'image de fond, […] storyboard de l'image de fond, puis il y aura les photos, si besoin […] et des vidéos […] Et les touches […]
   les titres, les textes, les touches, les sons » ; « personnage 1, personnage 2, personnage 3 […] le nom, l'âge, le rôle, et une information peut-être personnage principal ou
   personnage secondaire […] ce seront comme des titres. Et en dessous, il y aura la zone de texte […] soit je peux la modifier à la main, soit l'IA ») */
const PERSO_CH = [['nom', 'Son nom', 1, 'Ex. : Grand-mère Rose'], ['age', 'Son âge', 1, 'Ex. : 78 ans'], ['role', 'Son rôle', 3, 'Ce qu’il fait dans l’histoire'],
  ['rang', 'Personnage principal ou secondaire', 1, 'Principal, ou secondaire'], ['allure', 'Son allure (le storyboard de son image)', 2, 'Son visage, ses habits : pour l’IA qui dessine']];
/* V93 (Luc, 10/12 : « une première série d'onglets, ça va être les personnages […] la photo de face, la photo de profil […] les photos de type pion qui se déplacent sur un plan
   […] une photo […] le personnage complet […] Les tableaux, il y aura aussi les explications de chacune des photos […] image de fond, photo 1, photo 2 […] Les vidéos, pareil ») */
const PERSO_IM = [['face', 'De face', 'Son visage de face, les épaules, un fond uni'], ['profil', 'De profil', 'Le même personnage, de profil'],
  ['pion', 'Le pion (vu de dessus : il se déplace sur le plan)', 'Une figurine vue de dessus, comme un pion de jeu de société'], ['pied', 'En pied (le personnage complet)', 'De la tête aux pieds, debout, un fond uni']];
const TABL_CH = [['titre', 'Son titre', 1, ''], ['texte', 'Son texte', 3, 'Ce qui s’y passe, ce que le joueur lit'], ['image', 'L’image de fond (son storyboard)', 2, 'Le lieu, la lumière, l’essentiel au milieu'],
  ['photos', 'Les photos (si besoin)', 2, 'Une par ligne ; vide : aucune'], ['videos', 'Les vidéos (si besoin)', 2, 'Une par ligne ; vide : aucune'],
  ['touches', 'Les touches', 2, 'Une par ligne, ex. : Entrer dans la maison'], ['son', 'Le son', 1, 'Ex. : le vent dans les arbres']];
const normHist = h => { const x = h && typeof h === 'object' ? h : {};
  return {n: Math.max(2, Math.min(10, +x.n || 5)), histoire: typeof x.histoire === 'string' ? x.histoire : '', lance: !!x.lance,
    enigmes: (Array.isArray(x.enigmes) ? x.enigmes : []).filter(e => e && typeof e === 'object').map(e => ({id: e.id || nouvelId('h'), titre: String(e.titre || ''), histoire: String(e.histoire || ''), modele: String(e.modele || ''), decor: String(e.decor || ''), ok: !!e.ok,
      decor2: String(e.decor2 || ''), souhait: String(e.souhait || ''), echange: (Array.isArray(e.echange) ? e.echange : []).filter(m => m && typeof m.texte === 'string').slice(-60)})),   // V88 : ce que Luc veut, et son échange avec l'IA (V91 : 60 messages, la mémoire)
    echange: (Array.isArray(x.echange) ? x.echange : []).filter(m => m && typeof m.texte === 'string').slice(-60), anciennes: (Array.isArray(x.anciennes) ? x.anciennes : []).slice(-10),
    tableaux: (Array.isArray(x.tableaux) ? x.tableaux : []).filter(e => e && typeof e === 'object').map(e => Object.assign({id: e.id || nouvelId('t'), ok: !!e.ok}, ...TABL_CH.map(([c]) => ({[c]: String(e[c] || '')})), {fond: String(e.fond || ''), photosD: (Array.isArray(e.photosD) ? e.photosD : []).map(String), videosD: (Array.isArray(e.videosD) ? e.videosD : []).map(String)})),   // V88 : les tableaux (V93 : les demandes de leurs images) (V92 : photos, vidéos, touches, son)
    personnages: (Array.isArray(x.personnages) ? x.personnages : []).filter(e => e && typeof e === 'object').map(e => Object.assign({id: e.id || nouvelId('pn'), ok: !!e.ok}, ...PERSO_CH.concat(PERSO_IM).map(([c]) => ({[c]: String(e[c] || '')})))),   // V92 : les personnages (V93 : leurs demandes d'images)
    vidchange: (Array.isArray(x.vidchange) ? x.vidchange : []).filter(m => m && typeof m.texte === 'string').slice(-60),   // V94 : la conversation sur les vidéos
    cechange: (Array.isArray(x.cechange) ? x.cechange : []).filter(m => m && typeof m.texte === 'string').slice(-60),   // V95 : la conversation sur le concept
    vechange: (Array.isArray(x.vechange) ? x.vechange : []).filter(m => m && typeof m.texte === 'string').slice(-60),
    pechange: (Array.isArray(x.pechange) ? x.pechange : []).filter(m => m && typeof m.texte === 'string').slice(-60),
    techange: (Array.isArray(x.techange) ? x.techange : []).filter(m => m && typeof m.texte === 'string').slice(-60)}; };
const HNORM = new WeakSet();   // une histoire déjà remise en forme garde le même objet (l'IA écrit dedans pendant qu'on la montre)
function histDe(j){ if(!j.histoireIA || !HNORM.has(j.histoireIA)){ j.histoireIA = normHist(j.histoireIA); HNORM.add(j.histoireIA); } return j.histoireIA; }
/* V88 (Luc, 10/12 : « création de l'histoire, ce ne doit être que la création de l'histoire […] On va créer une autre case qui va être les énigmes. Et c'est là où on va échanger
   […] choisir les énigmes […] sur chacune des énigmes, énigme numéro 1, on va dire ce qu'on veut à l'IA, on va échanger avec elle. Elle va nous faire une proposition par rapport
   à notre histoire ») : la demande pour l'histoire seule ; la demande pour une énigme (son type choisi, ce que Luc veut, l'histoire, les autres énigmes) */
function contexteJeu(j){
  const amb = AMBIANCES.find(x => x[0] === j.ambiance), obj = OBJECTIFS.find(x => x[0] === j.objectif);
  return 'Tu écris pour un jeu d’énigmes en français, joué sur téléphone, seul ou à plusieurs.\n'
    + 'Le jeu : « ' + (j.nom || 'Sans nom') + ' ».\n' + (j.concept ? 'Le principe du jeu : ' + j.concept + '\n' : '') + (amb || ambTexte(j) ? 'L’ambiance : ' + (amb ? amb[1] + ' — ' : '') + ambTexte(j) + '\n' : '') + (obj ? 'L’objectif : ' + obj[1] + '\n' : '')
    + 'Joueurs : ' + (j.joueurs || 1) + '.\n';
}
function demandeHistoire(j, H, msg){
  let t = contexteJeu(j);
  if(H.histoire) t += '\nL’histoire générale déjà écrite :\n' + H.histoire + '\n';
  if(msg) t += '\nLa demande de Luc : ' + msg + '\nRéponds d’abord en une ou deux phrases, puis donne le JSON.';
  return t + '\n' + (H.histoire && !msg ? 'Écris une autre version de l’histoire générale' : 'Écris l’histoire générale') + ' (5 à 8 phrases : les personnages, le lieu, ce qui s’est passé, ce que les joueurs doivent découvrir). Pas encore les énigmes. '
    + 'Réponds par ce JSON : {"histoire": "…"}';
}
function demandeEnigme(j, H, e, msg){
  const i = H.enigmes.indexOf(e), q = e.modele && trouver(P.enigmes, e.modele);
  let t = contexteJeu(j) + (H.histoire ? '\nL’histoire générale :\n' + H.histoire + '\n' : '');
  const autres = H.enigmes.filter(x => x !== e && (x.titre || x.histoire));
  if(autres.length) t += '\nLes autres énigmes :\n' + autres.map(x => (H.enigmes.indexOf(x) + 1) + '. ' + x.titre + ' — ' + x.histoire).join('\n') + '\n';
  t += '\nL’énigme n° ' + (i + 1) + ' sur ' + H.enigmes.length + '.\n';
  t += q ? 'Son type (le modèle de l’atelier) : ' + q.id + ' — ' + (q.nom || '') + (q.principe ? ' (' + q.principe + ')' : '') + '.\n'
    : 'Choisis son type parmi les modèles de l’atelier :\n' + P.enigmes.map(x => '- ' + x.id + ' : ' + (x.nom || '') + (x.principe ? ' (' + x.principe + ')' : '')).join('\n') + '\n';
  if(e.souhait.trim()) t += 'Ce que Luc veut pour cette énigme : ' + e.souhait.trim() + '\n';
  if(e.titre || e.histoire) t += 'Ta proposition d’avant : ' + e.titre + ' — ' + e.histoire + '\n';
  if(msg) t += '\nLa demande de Luc : ' + msg + '\nRéponds d’abord en une ou deux phrases, puis donne le JSON.';
  return t + '\nPropose cette énigme, liée à l’histoire : son titre (court), son histoire (3 à 5 phrases : ce qui se passe et ce que le joueur doit trouver, avec la réponse), son type, et le décor de sa photo (une phrase pour l’IA qui dessine : le lieu, la lumière, l’essentiel au milieu, en paysage) ; si une 2e image aide, sa description (sinon ""). '
    + 'Réponds par ce JSON : {"titre": "…", "histoire": "…", "modele": "q-…", "decor": "…", "decor2": "…"}';
}
const poserEnigme = (e, o) => { if(!o || !o.titre) return false; Object.assign(e, {titre: String(o.titre), histoire: String(o.histoire || ''), modele: trouver(P.enigmes, String(o.modele || '')) ? String(o.modele) : e.modele, decor: String(o.decor || e.decor || ''), decor2: String(o.decor2 || ''), ok: false}); return true; };
const ditAvant = t => String(t || '').slice(0, Math.max(0, String(t || '').indexOf('{'))).trim();
function lireJSON(t){ const a = String(t || '').indexOf('{'), b = String(t || '').lastIndexOf('}'); if(a < 0 || b <= a) return null; try{ return JSON.parse(t.slice(a, b + 1)); }catch(e){ return null; } }
/* V99 (Luc : « que la clé de l'IA suive sur tous les ordinateurs ») : avec la clé GitHub de l'atelier, l'IA passe par le serveur du jeu, qui garde la clé Anthropic
   (jamais sur GitHub : le dépôt est public) ; la clé de cet appareil reste le secours. */
const IA_SRV = (() => { try{ const s = localStorage.getItem('serveur-jeu'); if(s && /^wss?:\/\/\S+$/.test(s)) return s.replace(/\/+$/, '').replace(/^ws/, 'http'); }catch(e){}
  return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '' : 'https://jeu-serveur.serveur-du-jeu.workers.dev'; })();
let iaSrv = {vu: false, gardee: false, fin: '', pour: ''};   // ce que dit le serveur (pour cette clé GitHub)
const iaLocale = () => { try{ return localStorage.getItem(K_CLE_IA) || ''; }catch(e){ return ''; } };
const iaDispo = () => !!iaLocale() || (!!cle && iaSrv.gardee);
async function iaServeur(chemin, o){ if(!IA_SRV || !cle) throw {pasSrv: true};
  let r; try{ r = await fetch(IA_SRV + '/atelier/ia/' + chemin, Object.assign({cache: 'no-store'}, o || {}, {headers: Object.assign({'x-atelier-cle': cle}, (o || {}).headers || {})})); }catch(e){ throw {reseau: true}; }
  return r; }
async function iaEtat(force){   // la clé est-elle gardée sur le serveur ?
  if(!IA_SRV || !cle){ iaSrv = {vu: true, gardee: false, fin: '', pour: cle}; return iaSrv; }
  if(iaSrv.vu && iaSrv.pour === cle && !force) return iaSrv;
  try{ const r = await iaServeur('etat'); const d = r.ok ? await r.json() : {}; iaSrv = {vu: true, gardee: !!d.gardee, fin: String(d.fin || ''), pour: cle, refus: r.status === 401}; }
  catch(e){ iaSrv = {vu: true, gardee: false, fin: '', pour: cle, horsLigne: true}; }
  return iaSrv; }
async function appelIA(corps){   // Claude : par le serveur (la clé gardée pour tous les appareils), sinon avec la clé de cet appareil
  if(cle && IA_SRV){ await iaEtat(); if(iaSrv.gardee){
    let r; try{ r = await iaServeur('messages', {method: 'POST', headers: {'content-type': 'application/json', 'anthropic-version': '2026-10-21'}, body: JSON.stringify(corps)}); }catch(e){ r = null; }
    if(r && r.status !== 404 && r.status !== 401) return lireIA(r);
    if(r && r.status === 404) iaSrv.gardee = false; } }
  const k = iaLocale(); if(!k) throw {pasCle: true};
  let r;
  try{ r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST', headers: {'content-type': 'application/json', 'x-api-key': k, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true'},
    body: JSON.stringify(corps)}); }
  catch(e){ throw {reseau: true}; }
  return lireIA(r);
}
async function lireIA(r){
  if(r.status === 401 || r.status === 403) throw {perimee: true};
  if(!r.ok){ let m = ''; try{ m = ((await r.json()).error || {}).message || ''; }catch(e){} if(/api.key|x-api-key|authentication|expired/i.test(m)) throw {perimee: true}; throw {status: r.status, m}; }
  const d = await r.json(); if(d.stop_reason === 'refusal') throw {refus: true};
  return (d.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
}
async function demanderIA(texte, hist){   // Claude (claude-opus-5-5) : V99 : par le serveur du jeu (la clé gardée pour tous les appareils), sinon la clé de cet appareil
  return appelIA({model: 'claude-opus-5-5', max_tokens: 16000, system: 'Tu es l’auteur des jeux d’énigmes de l’atelier de Luc. Tu écris en français, simplement, pour des familles. Quand on te demande du JSON, tu ne réponds que par le JSON.',
    messages: (hist || []).concat([{role: 'user', content: texte}])});
}
const raisonIA = e => e && e.perimee ? PERIMEE : e && e.pasCle ? 'Il faut d’abord la clé de l’IA (Anthropic) : « ⚙ Paramètres », en bas de la colonne de gauche.' : e && e.reseau ? 'L’IA ne répond pas (pas de réseau ?). Réessaie dans un moment.'
  : e && e.refus ? 'L’IA a refusé cette demande : reformule l’idée.' : 'L’IA a eu un souci' + (e && e.status ? ' (' + e.status + (e.m ? ' : ' + e.m : '') + ')' : '') + '. Réessaie.';
function poserHistoire(H, o){ if(!o) return false;
  if(typeof o.histoire === 'string' && o.histoire.trim()) H.histoire = o.histoire.trim();
  if(Array.isArray(o.enigmes)){ const ok = H.enigmes.filter(e => e.ok);
    const neuves = o.enigmes.filter(e => e && e.titre).map(e => ({id: nouvelId('h'), titre: String(e.titre), histoire: String(e.histoire || ''), modele: String(e.modele || ''), decor: String(e.decor || ''), ok: false}));
    H.enigmes = ok.concat(neuves.filter(n => !ok.some(e => e.titre === n.titre))); }
  return true; }
async function lancerIA(fait){ if(iaEnCours) return; iaEnCours = true; iaErreur = ''; rendreHistoireIA(); rendreEnigmesIA(); rendreTableauxIA();
  try{ await fait(); }catch(e){ iaErreur = raisonIA(e); etat(iaErreur, 'err'); }
  finally{ iaEnCours = false; changer(false); rendreHistoireIA(); rendreEnigmesIA(); rendreTableauxIA(); } }
const iaBoutons = (id, lib) => `<button type="button" class="principal" id="${id}"${iaEnCours ? ' disabled' : ''}>${iaEnCours ? '✨ L’IA écrit…' : lib}</button>`;
const bulles = L => L.length ? `<div class="j-ia-echange">${L.map(m => `<p class="${m.qui === 'ia' ? 'ia' : 'moi'}">${esc(m.texte)}</p>`).join('')}</div>` : '';
function rendreHistoireIA(){   // V88 : l'histoire générale, et l'échange avec l'IA sur elle (la clé : dans « Paramètres »)
  const j = jeuCourant(), z = $('jHistoire'); if(!j || !z) return; const H = histDe(j);
  let h = iaErreur ? `<p class="j-ia-err" role="alert">${esc(iaErreur)}</p>` : '';
  h += `<h3 class="q-partie-t">L’histoire générale</h3><textarea class="j-ia-texte" data-ih="histoire" placeholder="L’histoire s’écrit ici, au fil de l’échange avec l’IA, ou par toi.">${esc(H.histoire)}</textarea>`   // V90 : l'échange est au milieu
    + `<p class="aide">Puis l’onglet « Les énigmes » : tu les choisis une par une, et l’IA te les propose d’après cette histoire.</p>`;
  z.innerHTML = h;
  const th = z.querySelector('[data-ih]'); if(th) th.oninput = () => { H.histoire = th.value; changer(false); };
  rendreDiscussion();
}
/* V90 : l'espace d'échange avec l'IA (au milieu, à la place du téléphone), comme ChatGPT : l'accueil et ses deux propositions, le fil, la case, le micro.
   La mémoire : toute la conversation repart à chaque message, avec le jeu (concept, ambiance, objectif) et l'histoire telle qu'elle est (même retouchée à la main). */
const HIST_DEB = /<histoire>([\s\S]*?)(<\/histoire>|$)/i, ENIG_DEB = /<enigme>([\s\S]*?)(<\/enigme>|$)/i;
const sansHist = t => String(t || '').replace(/<(histoire|enigme|personnages|tableaux|images|videos|concept|aller)>[\s\S]*?(<\/\1>|$)/gi, '').replace(/\n{3,}/g, '\n\n').trim();
var CARTES_DS = [['inventer', '✨ Inventer une histoire', 'L’IA l’invente d’après le concept du jeu ; tu la retouches en lui parlant.', 'Invente l’histoire de ce jeu.'],
  ['questions', '❓ Créer une histoire à partir de questions types', 'L’IA te pose les questions, une à la fois, et l’histoire s’écrit à droite.', 'Aide-moi à créer l’histoire en me posant les questions types, une à la fois.']];
var dsErreur = '', dsDernier = '', dsCartesCour = [], ienSel = '', lstSel = {};
/* V91 (Luc, 10/12 : « la présentation de l'énigme se fasse comme la présentation de photos […] nativement, quand c'est la première fois qu'on choisit l'énigme, il fait une
   proposition nativement, et quand on a déjà échangé, il revient sur l'état de la conversation ») ; V92 (« l'IA au centre ait la main mise sur la colonne de droite et puisse
   faire les modifications au fur et à mesure ») : les personnages et les tableaux, une conversation chacun, l'IA ajoute, change, retire les onglets */
const enigmeSel = H => { const e = trouver(H.enigmes, ienSel) || H.enigmes[0] || null; ienSel = e ? e.id : ''; return e; };
const nomType = q => q ? (q.nom || q.id) : '';
var LST = {
  persosH: {k: 'personnages', fil: 'pechange', tag: 'personnages', un: 'Personnage', z: 'jPersosH', ch: PERSO_CH, titre: 'Les personnages', maj: '↻ Les personnages sont mis à jour.',
    dem: 'Propose les personnages de l’histoire.', carte: ['✨ Que l’IA propose les personnages', 'Elle les invente d’après l’histoire et les énigmes : leur nom, leur âge, leur rôle.'],
    acc: 'L’IA propose les personnages d’après l’histoire ; dis-lui ce que tu veux changer (« son rôle, ce serait plutôt… ») : elle l’écrit à droite.',
    forme: '[{"nom": "…", "age": "…", "role": "2 ou 3 phrases : ce qu’il fait dans l’histoire, ce qu’il sait", "rang": "principal ou secondaire", "allure": "son visage, ses habits, en une phrase pour l’IA qui dessine"}]',
    tache: 'les personnages du jeu (3 à 6 : ceux de l’histoire, ceux que les joueurs rencontrent ; au moins un principal)'},
  tableauxH: {k: 'tableaux', fil: 'techange', tag: 'tableaux', un: 'Tableau', z: 'jTableauxH', ch: TABL_CH, titre: 'Les tableaux', maj: '↻ Les tableaux sont mis à jour.',
    dem: 'Propose les tableaux du jeu.', carte: ['✨ Que l’IA propose les tableaux', 'Elle les propose d’après l’histoire, les énigmes et les personnages : titre, texte, images, touches, son.'],
    acc: 'Les tableaux racontent l’histoire, entre les énigmes. L’IA les propose ; dis-lui ce que tu veux changer : elle l’écrit à droite.',
    forme: '[{"titre": "court", "texte": "ce que le joueur lit, 2 à 4 phrases", "image": "l’image de fond : le lieu, la lumière, l’essentiel au milieu, en paysage", "photos": "une photo par ligne, ou \"\"", "videos": "une vidéo par ligne, ou \"\"", "touches": "une touche par ligne (ce qu’elle dit), au moins une", "son": "le son du tableau, ou \"\""}]',
    tache: 'les tableaux du jeu : les pages qui racontent l’histoire entre les énigmes (le début, des passages entre les énigmes, la fin), chacun avec son image de fond, ses photos et vidéos si besoin, ses touches et son son'}};
function nouvItem(L){ return Object.assign({id: nouvelId(L.k === 'personnages' ? 'pn' : 't'), ok: false}, ...L.ch.map(([c]) => ({[c]: ''})),
  L.k === 'tableaux' ? {fond: '', photosD: [], videosD: []} : Object.fromEntries(PERSO_IM.map(([c]) => [c, '']))); }   // V93 : aussi ses demandes d'images
function itemSel(H, id){ const L = LST[id], A = H[L.k], x = trouver(A, lstSel[id]) || A[0] || null; lstSel[id] = x ? x.id : ''; return x; }
const nomItem = (L, x, i) => L.un + ' ' + (i + 1);
function lireListe(t, L){ const x = String(t || '').trim(); let v = null;
  try{ v = JSON.parse(x); }catch(e){ const a = x.indexOf('['), b = x.lastIndexOf(']'); if(a >= 0 && b > a) try{ v = JSON.parse(x.slice(a, b + 1)); }catch(e2){} if(!v) v = lireJSON(x); }
  if(v && !Array.isArray(v) && Array.isArray(v[L.k])) v = v[L.k];
  return Array.isArray(v) ? v.filter(o => o && typeof o === 'object') : null; }
function poserListe(H, L, arr){ if(!arr) return false; const A = H[L.k];   // la liste complète, dans l'ordre : chaque place garde son onglet (son id)
  H[L.k] = arr.map((o, i) => { const x = A[i] || nouvItem(L); L.ch.forEach(([c]) => { if(o[c] != null) x[c] = Array.isArray(o[c]) ? o[c].join('\n') : String(o[c]); }); return x; }); return true; }
const persosTexte = H => H.personnages.some(x => x.nom.trim()) ? '\nLes personnages :\n' + H.personnages.filter(x => x.nom.trim()).map(x => '- ' + x.nom + (x.age ? ', ' + x.age : '') + (x.rang ? ' (' + x.rang + ')' : '') + ' : ' + x.role).join('\n') + '\n' : '';
function systemeHist(j, H){
  return 'Tu es l’auteur des jeux d’énigmes de l’atelier de Luc. Tu écris en français, simplement, pour des familles. Tu parles avec Luc comme dans une conversation : court, chaleureux, tutoiement.\n\n'
    + contexteJeu(j) + (H.histoire.trim() ? '\nL’histoire générale telle qu’elle est maintenant (Luc a pu la retoucher à la main : pars de cette version) :\n' + H.histoire.trim() + '\n' : '\nL’histoire générale n’est pas encore écrite.\n')
    + persosTexte(H) + (H.enigmes.some(e => e.titre.trim()) ? '\nLes énigmes déjà écrites :\n' + H.enigmes.filter(e => e.titre.trim()).map(e => '- ' + e.titre + ' — ' + e.histoire).join('\n') + '\n' : '')
    + '\nTon travail : construire avec Luc l’histoire générale du jeu (5 à 8 phrases : les personnages, le lieu, ce qui s’est passé, ce que les joueurs doivent découvrir ; pas encore les énigmes). Reste cohérent avec tout ce qui a été dit dans la conversation.\n'
    + 'Si Luc te demande des questions types : pose-les UNE à la fois (le lieu et l’époque ; qui joue et pour qui ; ce qui s’est passé ; les personnages et les suspects ; le ton ; ce que les joueurs doivent découvrir ; la fin), avec 2 ou 3 idées courtes pour l’aider à répondre. Dès que tu en sais assez, écris une première version, puis améliore-la à chaque réponse.\n'
    + 'Chaque fois que l’histoire générale change, mets à la fin de ta réponse sa version complète entre <histoire> et </histoire> (texte seul, sans JSON). Ne redonne pas l’histoire si elle ne change pas. Ne la recopie jamais en dehors de ces balises.\n' + AIGUILLE;
}
function systemeEnig(j, H, e){
  const i = H.enigmes.indexOf(e), q = e.modele && trouver(P.enigmes, e.modele), st = q && STOCK()[q.id], autres = H.enigmes.filter(x => x !== e && (x.titre || x.histoire));
  return 'Tu es l’auteur des jeux d’énigmes de l’atelier de Luc. Tu écris en français, simplement, pour des familles. Tu parles avec Luc comme dans une conversation : court, chaleureux, tutoiement.\n\n'
    + contexteJeu(j) + (H.histoire.trim() ? '\nL’histoire générale du jeu :\n' + H.histoire.trim() + '\n' : '\nL’histoire générale n’est pas encore écrite : invente au plus juste d’après le jeu.\n')
    + persosTexte(H) + (autres.length ? '\nLes autres énigmes du jeu :\n' + autres.map(x => (H.enigmes.indexOf(x) + 1) + '. ' + x.titre + ' — ' + x.histoire).join('\n') + '\n' : '')
    + '\nVous travaillez sur l’énigme n° ' + (i + 1) + ' (sur ' + H.enigmes.length + ').\n'
    + (q ? 'Son type, choisi par Luc (un modèle de l’atelier) : ' + q.id + ' — ' + nomType(q) + (q.principe ? ' (' + q.principe + ')' : '') + (st && st.comment ? '. Comment elle se joue : ' + st.comment : '') + '.\n'
      : 'Son type n’est pas encore choisi : propose-en un parmi les modèles de l’atelier :\n' + P.enigmes.map(x => '- ' + x.id + ' : ' + nomType(x) + (x.principe ? ' (' + x.principe + ')' : '')).join('\n') + '\n')
    + (e.titre || e.histoire ? '\nL’énigme telle qu’elle est maintenant (Luc a pu la retoucher : pars de cette version) : ' + JSON.stringify({titre: e.titre, histoire: e.histoire, modele: e.modele, decor: e.decor, decor2: e.decor2}) + '\n' : '\nL’énigme est encore vide.\n')
    + '\nTon travail : construire cette énigme avec Luc, liée à l’histoire et cohérente avec toute la conversation. Quand vous commencez l’énigme, dis-le (« Nous débutons l’énigme ' + (i + 1) + ' … ») et fais tout de suite une proposition ; ensuite, demande s’il veut ajouter ou changer quelque chose, avec 2 ou 3 idées courtes.\n'
    + 'Chaque fois que l’énigme change, mets à la fin de ta réponse sa version complète entre <enigme> et </enigme>, seulement ce JSON : {"titre": "court", "histoire": "3 à 5 phrases : ce qui se passe, ce que le joueur doit trouver, avec la réponse", "modele": "q-…", "decor": "sa photo, une phrase pour l’IA qui dessine : le lieu, la lumière, l’essentiel au milieu, en paysage", "decor2": "une 2e image si elle aide, sinon \"\""}. Ne recopie jamais ce JSON ailleurs.';
}
function systemeListe(j, H, L, id){
  const A = H[L.k], x = itemSel(H, id), i = A.indexOf(x);
  return 'Tu es l’auteur des jeux d’énigmes de l’atelier de Luc. Tu écris en français, simplement, pour des familles. Tu parles avec Luc comme dans une conversation : court, chaleureux, tutoiement.\n\n'
    + contexteJeu(j) + (H.histoire.trim() ? '\nL’histoire générale du jeu :\n' + H.histoire.trim() + '\n' : '\nL’histoire générale n’est pas encore écrite : invente au plus juste d’après le jeu.\n')
    + (H.enigmes.some(e => e.titre) ? '\nLes énigmes, dans l’ordre :\n' + H.enigmes.filter(e => e.titre).map((e, k) => (k + 1) + '. ' + e.titre + ' — ' + e.histoire).join('\n') + '\n' : '')
    + (L.k === 'tableaux' ? persosTexte(H) : '')
    + '\n' + L.titre + ' tels qu’ils sont maintenant (Luc a pu les retoucher à la main : pars de cette version) : ' + (A.length ? JSON.stringify(A.map(y => Object.fromEntries(L.ch.map(([c]) => [c, y[c]])))) : 'aucun pour l’instant.') + '\n'
    + (x ? 'Luc regarde l’onglet « ' + nomItem(L, x, i) + ' »' + (x[L.ch[0][0]] ? ' (' + x[L.ch[0][0]] + ')' : '') + ' : quand il dit « il », « son », « ce tableau », c’est de lui qu’il parle.\n' : '')
    + '\nTon travail : construire avec Luc ' + L.tache + ', cohérents avec l’histoire, les énigmes et toute la conversation. La 1re fois, fais tout de suite une proposition complète ; ensuite, change ce qu’il demande et propose 2 ou 3 idées courtes.\n'
    + 'Chaque fois que la liste change, mets à la fin de ta réponse la liste COMPLÈTE, dans l’ordre, entre <' + L.tag + '> et </' + L.tag + '>, seulement ce JSON : ' + L.forme + '. Tu peux en ajouter, en retirer, les remettre dans un autre ordre. Ne recopie jamais ce JSON ailleurs.\n' + AIGUILLE;
}
function messagesDS(L0){ const L = [];
  (L0 || []).forEach(m => { const role = m.qui === 'ia' ? 'assistant' : 'user';
    const t = m.qui === 'ia' ? m.texte + (m.histoire ? '\n<histoire>' + m.histoire + '</histoire>' : '') + (m.enigme ? '\n<enigme>' + m.enigme + '</enigme>' : '') + (m.liste && m.tag ? '\n<' + m.tag + '>' + m.liste + '</' + m.tag + '>' : '') : m.texte;
    if(!t.trim()) return; if(L.length && L[L.length - 1].role === role) L[L.length - 1].content += '\n\n' + t; else L.push({role, content: t}); });
  while(L.length && L[0].role !== 'user') L.shift();
  return L; }
async function appelDS(systeme, L0){   // Claude, avec toute la conversation (sa mémoire) et l'état du moment (V99 : par le serveur du jeu, sinon la clé de cet appareil)
  return appelIA({model: 'claude-opus-5-5', max_tokens: 8000, system: systeme, messages: messagesDS(L0)});
}
/* V95 : « Son concept » : l'IA au milieu pose ses questions (pour qui, quel âge, mystérieux, gai, épouvante…), choisit l'ambiance et l'objectif, écrit leurs textes à droite */
function systemeConcept(j, H){
  return 'Tu es l’auteur des jeux d’énigmes de l’atelier de Luc. Tu écris en français, simplement, pour des familles. Tu parles avec Luc comme dans une conversation : court, chaleureux, tutoiement.\n\n'
    + contexteJeu(j) + (H.histoire.trim() ? '\nL’histoire générale (déjà écrite) :\n' + H.histoire.trim() + '\n' : '')
    + '\nLe concept du jeu tel qu’il est maintenant (Luc a pu le retoucher à la main : pars de cette version) : ' + JSON.stringify({joueurs: j.joueurs || 1, prix: j.prix, ambiance: j.ambiance || '', ambianceTexte: ambTexte(j), objectif: j.objectif || '', principe: j.concept || ''}) + '\n'
    + '\nLes types d’ambiance possibles : ' + AMBIANCES.map(a => a[0] + ' (' + a[1] + ')').join(', ') + '.\nLes types d’objectif possibles : ' + OBJECTIFS.map(o => o[0] + ' (' + o[1] + ')').join(', ') + '.\n'
    + '\nTon travail : trouver avec Luc le concept du jeu. Pose tes questions UNE à la fois, chacune avec 2 ou 3 idées courtes : pour qui est le jeu (l’occasion, les personnes), leur âge, combien de joueurs, le ton (mystérieux, gai, qui fait peur…), ce que les joueurs doivent faire. Dès que tu en sais assez, choisis le type d’ambiance et le type d’objectif, et écris les textes ; ensuite, améliore-les à chaque réponse.\n'
    + 'Chaque fois que le concept change, mets à la fin de ta réponse, entre <concept> et </concept>, seulement ce JSON (mets seulement ce qui change) : {"joueurs": 4, "prix": "gratuit|payant", "ambiance": "un des types d’ambiance", "ambianceTexte": "2 ou 3 phrases : l’allure des images (lumière, couleurs, décors), pour l’IA qui dessine", "objectif": "un des types d’objectif", "principe": "3 à 5 phrases : le principe du jeu, ce que les joueurs doivent découvrir"}. Ne recopie jamais ce JSON ailleurs.\n'
    + AIGUILLE;
}
const AIGUILLE = 'Si Luc parle d’autre chose que ce chapitre (l’histoire, les énigmes, les personnages, les tableaux, les images, le concept), dis-le-lui (« Je comprends que tu veux parler de l’histoire : je propose qu’on remplisse ensemble le chapitre « Création de l’histoire ». ») et mets à la toute fin <aller>histoire</aller> (ou concept, persosH, tableauxH, images, videos, enigmesH) : l’atelier y passe tout seul, avec ta phrase.';
function poserConcept(j, o){ let ch = false;
  if(o.joueurs != null && +o.joueurs >= 1){ j.joueurs = Math.max(1, Math.min(20, Math.round(+o.joueurs))); ch = true; }
  if(o.prix === 'gratuit' || o.prix === 'payant'){ j.prix = o.prix; ch = true; }
  const a = AMBIANCES.find(x => x[0] === o.ambiance || x[1].toLowerCase() === String(o.ambiance || '').toLowerCase()); if(a){ j.ambiance = a[0]; j.ambianceTexte = ''; ch = true; }
  if(typeof o.ambianceTexte === 'string' && o.ambianceTexte.trim()){ j.ambianceTexte = o.ambianceTexte.trim(); ch = true; }
  const b = OBJECTIFS.find(x => x[0] === o.objectif || x[1].toLowerCase() === String(o.objectif || '').toLowerCase()); if(b){ j.objectif = b[0]; ch = true; }
  const p = typeof o.principe === 'string' ? o.principe : typeof o.concept === 'string' ? o.concept : ''; if(p.trim()){ j.concept = p.trim(); ch = true; }
  return ch; }
function sujetDS(j, H, id){   // ce dont on parle au milieu : sa conversation, sa consigne, la balise de sa réponse, ce qu'elle remplit à droite
  id = id || jOng;
  if(id === 'concept') return {L: H.cechange, sys: () => systemeConcept(j, H), re: /<concept>([\s\S]*?)(<\/concept>|$)/i,
    poser: x => { const o = lireJSON(x); return o && poserConcept(j, o) ? {liste: JSON.stringify(o), tag: 'concept'} : null; }, ok: () => 'Le concept est à jour ✓'};   // V95
  if(id === 'enigmesH'){ const e = enigmeSel(H); return e && {L: e.echange, sys: () => systemeEnig(j, H, e), re: ENIG_DEB,
    poser: x => { const o = lireJSON(x); return o && poserEnigme(e, o) ? {enigme: JSON.stringify(o)} : null; }, ok: () => 'L’énigme ' + (H.enigmes.indexOf(e) + 1) + ' est à jour ✓'}; }
  if(id === 'videos') return {L: H.vidchange, sys: () => systemeVideos(j, H), re: /<videos>([\s\S]*?)(<\/videos>|$)/i,
    poser: x => { const o = lireJSON(x); return o && poserVideos(H, o) ? {liste: JSON.stringify(o), tag: 'videos'} : null; }, ok: () => 'Les vidéos : à jour ✓'};   // V94
  if(id === 'images') return {L: H.vechange, sys: () => systemeImages(j, H), re: /<images>([\s\S]*?)(<\/images>|$)/i,
    poser: x => { const o = lireJSON(x); return o && poserImages(H, o) ? {liste: JSON.stringify(o), tag: 'images'} : null; }, ok: () => 'Les demandes d’images : à jour ✓'};
  const L = LST[id];
  if(L) return {L: H[L.fil], sys: () => systemeListe(j, H, L, id), re: new RegExp('<' + L.tag + '>([\\s\\S]*?)(</' + L.tag + '>|$)', 'i'),
    poser: x => poserListe(H, L, lireListe(x, L)) ? {liste: x, tag: L.tag} : null, ok: () => L.titre + ' : à jour ✓'};
  return {L: H.echange, sys: () => systemeHist(j, H), re: HIST_DEB, poser: x => { H.histoire = x; return {histoire: x}; }, ok: () => 'L’histoire est à jour ✓'};
}
const MAJ_DS = m => m.histoire ? '↻ L’histoire générale est mise à jour.' : m.enigme ? '↻ L’énigme est mise à jour.' : m.liste ? (m.tag === 'concept' ? '↻ Le concept est mis à jour.' : m.tag === 'videos' ? '↻ Les vidéos sont mises à jour.' : m.tag === 'personnages' ? LST.persosH.maj : m.tag === 'images' ? '↻ Les demandes d’images sont mises à jour.' : LST.tableauxH.maj) : '';
const rendreSujet = () => { if(jOng === 'concept') rendreJeu(); else if(jOng === 'videos') rendreVideosJ(); else if(jOng === 'enigmesH') rendreEnigmesIA(); else if(jOng === 'images') rendreImagesH(); else if(LST[jOng]) rendreListeH(jOng); else rendreHistoireIA(); };
async function envoyerDS(texte, auto){ const j = jeuCourant(); if(!j || iaEnCours) return; const H = histDe(j), t = String(texte || '').trim(); if(!t) return;
  const S = sujetDS(j, H); if(!S) return; const L = S.L;
  if(dictee) arreterDictee(); L.push(Object.assign({qui: 'moi', texte: t}, auto ? {auto: true} : {})); dsErreur = ''; if(!auto) $('dsMsg').value = ''; iaEnCours = true; changer(false); rendreDiscussion();
  let va = '';
  try{ const rep = await appelDS(S.sys(), L), m = rep.match(S.re), x = m && sansEtoiles(m[1].trim()), en = x ? S.poser(x) : null, ag = rep.match(/<aller>\s*([a-zA-Z]+)\s*<\/aller>/);
    L.push(Object.assign({qui: 'ia', texte: sansHist(rep) || (en ? 'Voici ma proposition.' : '…')}, en || {}));
    if(en) etat(S.ok(), 'ok');
    if(ag && J_NOMS[ag[1]] && ag[1] !== jOng){ va = ag[1]; const T = sujetDS(j, H, va); if(T && T.L) T.L.push({qui: 'ia', texte: sansHist(rep)}); } }   // V95 : l'aiguillage : sa phrase suit dans l'autre chapitre
  catch(err){ dsErreur = raisonIA(err); dsDernier = t; if(auto) L.pop(); }
  finally{ iaEnCours = false; changer(false); rendreSujet(); if(va) choisirJOng(va); }
}
function demarrerSujet(msg){   // la 1re fois : l'IA propose d'elle-même
  if(iaEnCours || !iaDispo() || $('discussion').hidden) return; envoyerDS(msg, true); }
const demarrerEnigme = (e, msg) => { if(e) demarrerSujet(msg); };
function autoListe(id){ const j = jeuCourant(), L = LST[id]; if(!j || !L) return; const H = histDe(j); if(!H[L.k].length && !H[L.fil].length && H.histoire.trim()) demarrerSujet(L.dem); }
const sansEtoiles = t => String(t || '').replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?![*\w])/g, '$1$2');   // V100 : les cases de droite n'ont pas de gras : le texte seul
const mdLeger = t => esc(t).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?![*\w])/g, '$1<i>$2</i>').replace(/(^|\n)[-•]\s+([^\n]*)/g, '$1<span class="ds-li">•&nbsp;$2</span>').replace(/(^|\n)#{1,3}\s+([^\n]*)/g, '$1<b>$2</b>');   // V96
function rendreDiscussion(){ const z = $('dsFil'), j = jeuCourant(); if(!z || !j || $('discussion').hidden) return; const H = histDe(j), cleIA = iaDispo();
  const S = sujetDS(j, H), L = S ? S.L : null, enig = jOng === 'enigmesH', LS = LST[jOng], e = enig ? enigmeSel(H) : null, q = e && e.modele && trouver(P.enigmes, e.modele);
  const vus = (L || []).filter(m => !m.auto), vide = !vus.length && !iaEnCours;
  let acc = '';
  if(!L) acc = '<h2>Les énigmes</h2><p>Ajoute ta première énigme : ＋, à droite.</p>';
  else if(enig) acc = `<h2>Énigme ${H.enigmes.indexOf(e) + 1}${e.titre ? ' : ' + esc(e.titre) : ''}</h2><p>${q ? 'Tu as choisi « ' + esc(nomType(q)) + ' ». Dis à l’IA ce que tu veux, ou laisse-la proposer.' : 'Choisis son type à droite (« Choisir une énigme »), ou dis à l’IA ce que tu veux.'}</p>`;
  else if(LS) acc = `<h2>${LS.titre}</h2><p>${LS.acc}</p>`;
  else if(jOng === 'concept') acc = `<h2>Quel jeu veux-tu créer ?</h2><p>${esc(j.nom || 'Le jeu')} : l’IA te pose quelques questions (pour qui, quel âge, quelle ambiance…) et remplit le concept à droite.</p>`;   // V95
  else if(jOng === 'videos') acc = '<h2>Les vidéos</h2><p>L’IA propose les vidéos du jeu (une porte qui s’ouvre, un personnage qui parle…) et écrit la demande de chacune pour Google Flow, à droite.</p>';   // V94
  else if(jOng === 'images') acc = '<h2>Les images</h2><p>L’IA écrit la demande de chaque image pour Google Flow : les personnages (de face, de profil, le pion, en pied), les tableaux (le fond, les photos), les vidéos. Dis-lui ce que tu veux changer : elle l’écrit à droite.</p>';
  else acc = `<h2>Sur quelle histoire veux-tu travailler ?</h2><p>${esc(j.nom || 'Le jeu')} : dis à l’IA ce que tu imagines, ou choisis une façon de commencer.</p>`;
  z.innerHTML = vide ? `<div class="ds-accueil">${acc}</div>`
    : vus.map(m => `<div class="ds-m ${m.qui === 'ia' ? 'ia' : 'moi'}"><div>${m.qui === 'ia' ? mdLeger(m.texte) : esc(m.texte)}${m.qui === 'ia' && MAJ_DS(m) ? '<span class="ds-maj">' + MAJ_DS(m) + '</span>' : ''}</div></div>`).join('')
      + (iaEnCours ? '<div class="ds-m ia"><div class="ds-points" aria-label="L’IA écrit"><span></span><span></span><span></span></div></div>' : '')
      + (dsErreur ? `<div class="ds-m ia err" role="alert"><div>${esc(dsErreur)}${dsDernier ? '<button type="button" class="petit" id="dsReessayer">Réessayer</button>' : ''}</div></div>` : '');
  dsCartesCour = !vide || !L ? [] : enig ? [['propose', '✨ Que l’IA propose', q ? 'Elle propose cette énigme d’après l’histoire.' : 'Elle choisit le type et propose l’énigme d’après l’histoire.', 'Propose-moi cette énigme.']]
    : jOng === 'videos' ? [['propose', '✨ Que l’IA propose les vidéos', 'Elle choisit où une vidéo aide l’histoire, et écrit leurs demandes.', VID_DEM]]
    : jOng === 'concept' ? [['questions', '💬 Que l’IA me pose des questions', 'Une à la fois : pour qui, quel âge, quelle ambiance, quel objectif.', 'Pose-moi tes questions pour trouver le concept du jeu.'],
        ['propose', '✨ Que l’IA propose un concept', 'Elle choisit l’ambiance et l’objectif, et écrit le principe du jeu.', 'Propose-moi un concept pour ce jeu.']]
    : LS ? [['propose', LS.carte[0], LS.carte[1], LS.dem]] : jOng === 'images' ? [['propose', '✨ Que l’IA prépare les demandes', 'Les personnages, les tableaux, les vidéos : tout, d’après l’histoire.', IMG_DEM]] : CARTES_DS;
  $('dsCartes').innerHTML = dsCartesCour.map((c, k) => `<button type="button" class="ds-carte" data-ds="${k}"><b>${c[1]}</b><span>${c[2]}</span></button>`).join('')
    + (vide && L && !cleIA ? '<p class="ds-note" style="grid-column:1/-1">Pour parler avec l’IA ici : sa clé, dans « ⚙ Paramètres » (en bas du menu ☰).</p>' : '');
  $('dsCartes').classList.toggle('une', dsCartesCour.length === 1);
  $('dsBoite').hidden = !L; $('dsNouv').hidden = vide; $('dsEnvoi').disabled = iaEnCours; $('dsMicro').hidden = !(window.SpeechRecognition || window.webkitSpeechRecognition);
  z.scrollTop = z.scrollHeight;
}
$('dsEnvoi').onclick = () => { if(dictee) arreterDictee(); envoyerDS($('dsMsg').value); };
$('dsMsg').addEventListener('keydown', ev => { if(ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing){ ev.preventDefault(); if(dictee) arreterDictee(); envoyerDS($('dsMsg').value); } });
$('dsCartes').onclick = ev => { const b = ev.target.closest('[data-ds]'), c = b && dsCartesCour[+b.dataset.ds]; if(c) envoyerDS(c[3]); };
$('dsFil').onclick = ev => { if(ev.target.id !== 'dsReessayer') return; const j = jeuCourant(), H = j && histDe(j), S = H && sujetDS(j, H); if(!S) return; const t = dsDernier;
  if(S.L.length && S.L[S.L.length - 1].qui === 'moi') S.L.pop(); dsErreur = ''; envoyerDS(t); };
$('dsNouv').onclick = () => { const j = jeuCourant(); if(!j) return; const H = histDe(j), id = jOng, e = id === 'enigmesH' && enigmeSel(H), LS = LST[id], IM = id === 'images';
  demander('Nouvelle conversation', 'La conversation recommence à zéro. ' + (e ? 'L’énigme reste' : LS ? LS.titre + ' restent' : IM ? 'Les demandes d’images restent' : id === 'concept' ? 'Le concept reste' : id === 'videos' ? 'Les vidéos restent' : 'L’histoire générale reste') + ', et l’IA repart de là.', 'Recommencer', () => {
    if(e) e.echange = []; else if(LS) H[LS.fil] = []; else if(IM) H.vechange = []; else if(id === 'concept') H.cechange = []; else if(id === 'videos') H.vidchange = []; else { H.anciennes = (H.anciennes || []).concat([{quand: Date.now(), echange: H.echange}]).slice(-10); H.echange = []; }
    dsErreur = ''; changer(false); rendreDiscussion(); $('dsMsg').focus(); }); };
/* V91 : la dictée (comme le micro du formulaire de Luc, mais avec la reconnaissance du navigateur, en français) : un toucher démarre, un autre arrête ;
   pas d'arrêt sur un silence ; le texte s'écrit en direct, en gris, là où était le curseur (la case est figée) ; à l'arrêt, la ponctuation dite est mise
   (« virgule », « point », « à la ligne »…) et le texte se raccorde à ce qui était écrit */
var RECO = window.SpeechRecognition || window.webkitSpeechRecognition;
var dictee = null;
const DET_P = /\b(un|le|ce|du|au|mon|ton|son|notre|votre|leur|quel|chaque|dernier|premier|seul|bon|petit|même)\s*$/i;
function ponctuer(t){
  let x = ' ' + String(t || '').replace(/\s+/g, ' ') + ' ';
  const R = [[/\s+point d['’]\s?interrogation\b/gi, ' ?'], [/\s+point d['’]\s?exclamation\b/gi, ' !'], [/\s+trois petits points\b/gi, '…'], [/\s+points? de suspension\b/gi, '…'],
    [/\s+point[- ]virgule\b/gi, ' ;'], [/\s+deux[- ]points\b/gi, ' :'], [/\s+virgule\b/gi, ','], [/\s+(sauter|saute|sautez) une ligne\b/gi, '\n\n'], [/\s+(à|a) la ligne\b/gi, '\n'],
    [/\s+petit tiret\b\s*/gi, '\n- ']];
  R.forEach(([re, v]) => { x = x.replace(re, v); });
  x = x.replace(/(\s+)point\b(?!\s*d['’])/gi, (m, sp, i, tout) => DET_P.test(tout.slice(0, i)) ? m : '.');
  x = x.replace(/[ \t]+([,.…])/g, '$1').replace(/([,.;:!?…])(?=[^\s\d.…,])/g, '$1 ').replace(/ *\n */g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
  return x.replace(/(^-\s*|[.!?…]\s+|\n-?\s*)([a-zà-öø-ÿ])/g, (m, a, c) => a + c.toUpperCase());   // la majuscule du début : selon ce qui est avant (joint)
}
function joint(av, t, ap){   // le raccord : une espace s'il en faut, un « - … » sur sa ligne, un « point » dit au début ignoré après un point
  av = String(av || ''); t = String(t || ''); ap = String(ap || '');
  if(/^\.(?!\.)/.test(t) && (!av.trim() || /[.?!…][ \t]*$/.test(av))) t = t.replace(/^\.[ \t]*/, '');
  let s1 = '';
  if(av.trim() && t){
    if(/^\n/.test(t)) av = av.replace(/[ \t]+$/, '');
    else if(/^- /.test(t) && !/\n[ \t]*$/.test(av)){ av = av.replace(/[ \t]+$/, ''); s1 = '\n'; }
    else if(!/\s$/.test(av) && !/^[\s,.;:!?…)\]»]/.test(t)) s1 = ' ';
  } else if(!av.trim()) t = t.replace(/^\n+/, '');
  if(!av.trim() || /([.!?…]|\n-?)\s*$/.test(av)) t = t.replace(/^(-?\s*)([a-zà-öø-ÿ])/, (m, a, c) => a + c.toUpperCase());
  const s2 = ap && t && !/^\s/.test(ap) && !/\s$/.test(t) && !/^[,.;:!?…)\]»]/.test(ap) ? ' ' : '';
  return {v: av + s1 + t + s2 + ap, pos: (av + s1 + t).length};
}
function boutonDictee(etat){ const b = $('dsMicro'); if(!b) return; b.setAttribute('aria-pressed', String(etat === 'rec'));
  b.setAttribute('aria-label', etat === 'rec' ? 'Arrêter la dictée' : 'Dicter le texte'); b.querySelector('span').textContent = etat === 'rec' ? 'Arrêter' : 'Dicter'; }
function placerDicte(d, t){   // une phrase comprise entre dans la case, là où est le curseur (Luc peut corriger pendant qu'il parle)
  const c = $('dsMsg'); t = ponctuer(t); if(!t) return; d.rien = false;
  const p = c.selectionStart ?? c.value.length, q = c.selectionEnd ?? p, j = joint(c.value.slice(0, p), t, c.value.slice(q));
  c.value = j.v; c.setSelectionRange(j.pos, j.pos); c.dispatchEvent(new Event('input')); }
function ondeDictee(d){   // la bande de la voix : des petits traits qui suivent la voix, et défilent
  const cv = $('dsOnde'); if(!cv || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  navigator.mediaDevices.getUserMedia({audio: true}).then(fl => {
    if(dictee !== d){ fl.getTracks().forEach(t => t.stop()); return; }
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(fl).connect(an);
    const buf = new Float32Array(an.fftSize), N = [], k = window.devicePixelRatio || 1; cv.hidden = false;
    const dess = () => { if(dictee !== d) return; an.getFloatTimeDomainData(buf); let r = 0; for(let i = 0; i < buf.length; i++) r += buf[i] * buf[i];
      N.push(Math.min(1, Math.sqrt(r / buf.length) * 6)); const W = cv.clientWidth, H = cv.clientHeight, pas = 5, n = Math.floor(W / pas); while(N.length > n) N.shift();
      cv.width = W * k; cv.height = H * k; const g = cv.getContext('2d'); g.scale(k, k); g.fillStyle = getComputedStyle(cv).color || '#ccc';
      N.forEach((v, i) => { const x = W - (N.length - i) * pas, h = Math.max(2, v * H); g.globalAlpha = v > .06 ? .9 : .45; g.fillRect(x, (H - h) / 2, 2, h); }); };
    d.onde = {fl, ac, t: setInterval(dess, 70)}; }).catch(() => {}); }
function arreterDictee(){ if(!$('dsMicro')) return; const d = dictee; dictee = null; boutonDictee('');
  if(!d) return; try{ d.r.stop(); }catch(e){}
  if(d.onde){ clearInterval(d.onde.t); d.onde.fl.getTracks().forEach(t => t.stop()); try{ d.onde.ac.close(); }catch(e){} }
  $('dsOnde').hidden = true; $('dsVif').hidden = true; $('dsVif').textContent = '';
  if(d.enCours.trim()) placerDicte(d, d.enCours); d.enCours = '';
  if(d.rien && !d.refus) etat('Je n’ai rien compris : réessaie en parlant près du micro.', 'err'); }
$('dsMicro').onclick = () => { if(dictee){ arreterDictee(); return; } if(!RECO) return;
  const r = new RECO(), d = {r, enCours: '', refus: false, rien: true};
  r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true;
  r.onresult = ev => { if(dictee !== d) return; let en = ''; for(let i = ev.resultIndex; i < ev.results.length; i++){ const x = ev.results[i][0].transcript; if(ev.results[i].isFinal) placerDicte(d, x); else en += x; }
    d.enCours = en; $('dsVif').textContent = en.trim(); $('dsVif').hidden = !en.trim(); };
  r.onerror = ev => { if(ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture'){ d.refus = true; etat('Micro refusé ou indisponible.', 'err'); arreterDictee(); } };
  r.onend = () => { if(dictee === d){ try{ r.start(); }catch(e){ arreterDictee(); } } };   // un silence l'arrête : il repart tant qu'on n'a pas appuyé
  dictee = d; try{ r.start(); }catch(e){ dictee = null; return; }
  boutonDictee('rec'); ondeDictee(d); $('dsMsg').focus(); };
function majDiscussion(){ const d = onglet === 'jeu' && (jOng === 'concept' || jOng === 'videos' || jOng === 'histoire' || jOng === 'enigmesH' || !!(LST && LST[jOng]) || jOng === 'images') && !!jeuCourant();   // V91 : aussi les énigmes (V92 : les personnages, les tableaux)   // V90 : sur « Le jeu », pas de téléphone ; l'histoire : l'échange au milieu
  if(d && mode === 'essayer') choisirMode('modifier');
  $('app').classList.toggle('ds-on', d); $('app').classList.toggle('jeu-large', onglet === 'jeu' && !d && !!jeuCourant()); $('discussion').hidden = !d;
  if(!d) arreterDictee(); else rendreDiscussion(); }
$('jHistoire').addEventListener('click', ev => { const b = ev.target.closest('button'), j = jeuCourant(); if(!b || !j) return; const H = histDe(j);
  if(b.id === 'iaCopier'){ copier(demandeHistoire(j, H), 'La demande est copiée : colle-la dans ChatGPT, puis sa réponse ici.'); return; }
  if(b.id === 'iaEcrire' && false){ lancerIA(async () => { const o = lireJSON(await demanderIA(demandeHistoire(j, H))); if(!o || !o.histoire) throw {status: 'réponse illisible'}; H.histoire = String(o.histoire).trim(); etat('L’histoire est écrite ✓', 'ok'); }); return; }
  if(b.id === 'iaEnvoyer'){ const m = ($('iaMsg').value || '').trim(); if(!m) return; H.echange.push({qui: 'moi', texte: m});
    lancerIA(async () => { const t = await demanderIA(demandeHistoire(j, H, m)), o = lireJSON(t); H.echange.push({qui: 'ia', texte: ditAvant(t) || 'C’est fait.'}); if(o && o.histoire) H.histoire = String(o.histoire).trim(); }); return; }
});
$('jHistoire').addEventListener('input', ev => { if(ev.target.id !== 'iaColle') return; const j = jeuCourant(); if(!j) return; const H = histDe(j), o = lireJSON(ev.target.value);
  if(o && o.histoire){ H.histoire = String(o.histoire).trim(); changer(false); rendreHistoireIA(); etat('L’histoire est remplie ✓', 'ok'); } });
function rendreEnigmesIA(){   // V91 : les énigmes en onglets (« Énigme 1, 2… ＋ »), comme les images ; l'échange avec l'IA est au milieu
  const j = jeuCourant(), z = $('jEnigmesH'); if(!j || !z) return; const H = histDe(j), e = enigmeSel(H);
  let h = '';
  if(!H.histoire.trim()) h += '<p class="aide">Écris d’abord l’histoire (onglet « Création de l’histoire ») : l’IA propose chaque énigme d’après elle.</p>';
  h += `<div class="onglets-dos${e ? ' ouvert' : ''}" role="tablist" aria-label="Les énigmes">` + H.enigmes.map((x, k) => `<button type="button" role="tab" class="dos${x.ok ? ' choisi' : ''}" data-ien="${esc(x.id)}" aria-selected="${x === e}"${x.titre ? ` title="${esc(x.titre)}"` : ''}>Énigme ${k + 1}${x.ok ? ' ✓' : ''}${x.titre ? '<small>' + esc(x.titre) + '</small>' : ''}</button>`).join('')
    + '<button type="button" class="dos ajout" id="iaAjout" aria-label="Ajouter une énigme">＋</button></div>';
  if(e){ const i = H.enigmes.indexOf(e), q = e.modele && trouver(P.enigmes, e.modele), bq = q && badgeQ(q);
    const items = P.enigmes.map((x, k) => `<button type="button" data-qtype="${esc(x.id)}" aria-pressed="${x.id === e.modele}">${k + 1}. ${esc(nomType(x))}${badgeQ(x) ? `<small>${esc(badgeQ(x))}</small>` : ''}</button>`).join('');
    h += `<div class="dossier ien-dossier" role="tabpanel" data-iq="${esc(e.id)}"><div class="ien-tete"><b class="ien-num">Énigme ${i + 1} :</b>`
      + dd(q ? `<span class="ien-type">🗝 ${esc(nomType(q))}</span>${bq ? `<small>${esc(bq)}</small>` : ''}` : '<span class="ien-vide">🗝 Choisir une énigme</span>', items, {cls: 'ien-dd' + (q ? ' plein' : ''), titre: q ? 'Changer d’énigme' : 'Choisir une énigme'})
      + `<button type="button" class="dos-suppr" data-ix="${esc(e.id)}">Supprimer</button></div>`
      + (e.titre || e.histoire ? `<label class="champ"><span class="lib">Son titre</span><textarea rows="1" class="t1" data-ie="titre">${esc(e.titre)}</textarea></label>`
        + `<label class="champ"><span class="lib">Son histoire</span><textarea data-ie="histoire">${esc(e.histoire)}</textarea></label><hr class="j-trait">`
        + `<label class="champ"><span class="lib">Proposition d’image n° 1</span><textarea rows="2" data-ie="decor" placeholder="Le lieu, la lumière, l’essentiel au milieu">${esc(e.decor)}</textarea></label>`
        + `<label class="champ"><span class="lib">Proposition d’image n° 2 (si besoin)</span><textarea rows="2" data-ie="decor2" placeholder="Vide : une seule image">${esc(e.decor2)}</textarea></label>`
        : `<p class="aide">${q ? 'L’IA te la propose : échange avec elle.' : 'Choisis son type dans le carré, ou parle à l’IA.'}</p>`)
      + '</div>'; }
  z.innerHTML = h;
  z.querySelectorAll('[data-ie]').forEach(x => x.oninput = () => { const y = trouver(H.enigmes, x.closest('[data-iq]').dataset.iq); if(y){ y[x.dataset.ie] = x.value; changer(false); } });
  z.querySelectorAll('[data-ix]').forEach(b => confirmer(b, () => { H.enigmes = H.enigmes.filter(x => x.id !== b.dataset.ix); ienSel = ''; changer(false); rendreEnigmesIA(); }));
  rendreDiscussion();
}
const debutEnigme = (H, e) => { const q = e.modele && trouver(P.enigmes, e.modele); return 'Nous débutons l’énigme ' + (H.enigmes.indexOf(e) + 1) + (q ? ' : j’ai choisi « ' + nomType(q) + ' ».' : '.') + ' Fais-moi ta proposition.'; };
$('jImgSerie').addEventListener('click', ev => { if(ev.target.closest('#iaLancer')){ const j = jeuCourant(); if(j) lancerImagesHist(j, histDe(j)); } });   // V97
$('jEnigmesH').addEventListener('click', ev => { const b = ev.target.closest('button'), j = jeuCourant(); if(!b || !j) return; const H = histDe(j);
  if(b.id === 'iaAjout'){ const n = {id: nouvelId('h'), titre: '', histoire: '', modele: '', decor: '', decor2: '', ok: false, souhait: '', echange: []}; H.enigmes.push(n); ienSel = n.id; dsErreur = ''; changer(false); rendreEnigmesIA(); return; }
  if(b.id === 'iaLancer'){ lancerImagesHist(j, H); return; }
  if(b.dataset.ien){ ienSel = b.dataset.ien; dsErreur = ''; rendreEnigmesIA(); const e = enigmeSel(H); if(e && e.modele && !e.echange.length) demarrerEnigme(e, debutEnigme(H, e)); return; }
  if(b.dataset.qtype){ const e = enigmeSel(H); if(!e) return; fermerDD(); const neuf = !e.echange.length; e.modele = b.dataset.qtype; changer(false); rendreEnigmesIA();
    demarrerEnigme(e, neuf ? debutEnigme(H, e) : 'J’ai choisi un autre type : « ' + nomType(trouver(P.enigmes, e.modele)) + ' ». Adapte l’énigme.'); return; }
  const id = b.dataset.ic || b.dataset.iv, e = id && trouver(H.enigmes, id); if(!e) return;
  if(b.dataset.ic){ copier(demandeEnigme(j, H, e), 'La demande est copiée : colle-la dans ChatGPT, puis sa réponse dans « Coller la réponse ».'); return; }
  if(b.dataset.iv){ e.ok = !e.ok; changer(false); rendreEnigmesIA(); return; }
});
$('jEnigmesH').addEventListener('input', ev => { const x = ev.target; if(!x.dataset || !x.dataset.ia) return; const j = jeuCourant(); if(!j) return; const H = histDe(j), e = trouver(H.enigmes, x.dataset.ia);
  if(e && poserEnigme(e, lireJSON(x.value))){ changer(false); rendreEnigmesIA(); etat('L’énigme est remplie ✓', 'ok'); } });
/* V88 (Luc, 10/12 : « après création de l'histoire, on aurait les énigmes et on aurait les tableaux, avec les propositions de différents tableaux […] l'IA peut proposer
   l'idée des tableaux […] et il fait tableau 1, 2 points, avec son titre, et il dit, nous pourrions avoir une image, ça. Ça, c'est la storyboard ») */
function demandeTableaux(j, H, msg){
  let t = contexteJeu(j) + (H.histoire ? '\nL’histoire générale :\n' + H.histoire + '\n' : '');
  if(H.enigmes.length) t += '\nLes énigmes :\n' + H.enigmes.map((e, i) => (i + 1) + '. ' + e.titre + ' — ' + e.histoire).join('\n') + '\n';
  if(H.tableaux.length) t += '\nLes tableaux déjà proposés :\n' + H.tableaux.map((x, i) => (i + 1) + '. ' + x.titre + (x.ok ? ' (validé : ne pas le changer)' : '') + ' — ' + x.texte + ' [image : ' + x.image + ']').join('\n') + '\n';
  if(msg) t += '\nLa demande de Luc : ' + msg + '\nRéponds d’abord en une ou deux phrases, puis donne le JSON.';
  return t + '\nPropose les tableaux du jeu, en dehors des énigmes : ceux qui racontent l’histoire (l’accueil, l’arrivée, les moments entre deux énigmes, la fin). '
    + 'Pour chacun : son titre (court), ce qui s’y passe (2 ou 3 phrases, le texte que lisent les joueurs), et l’image qu’il pourrait avoir (une phrase pour l’IA qui dessine : le lieu, la lumière, l’essentiel au milieu, en paysage). '
    + 'Réponds par ce JSON : {"tableaux": [{"titre": "…", "texte": "…", "image": "…"}]}';
}
function poserTableaux(H, o){ if(!o || !Array.isArray(o.tableaux)) return false; const ok = H.tableaux.filter(x => x.ok);
  const neufs = o.tableaux.filter(x => x && x.titre).map(x => ({id: nouvelId('t'), titre: String(x.titre), texte: String(x.texte || ''), image: String(x.image || ''), ok: false}));
  H.tableaux = ok.concat(neufs.filter(n => !ok.some(x => x.titre === n.titre))); return true; }
function rendreListeH(id){   // V92 : « Personnage 1, 2… ＋ » ou « Tableau 1, 2… ＋ » ; dedans, chaque information : son titre, sa case (à la main, ou par l'IA du milieu)
  const j = jeuCourant(), L = LST[id], z = L && $(L.z); if(!j || !z) return; const H = histDe(j), A = H[L.k], x = itemSel(H, id), i = A.indexOf(x);
  let h = '';
  if(!H.histoire.trim()) h += '<p class="aide">Écris d’abord l’histoire (onglet « Création de l’histoire ») : l’IA ' + (L.k === 'personnages' ? 'propose les personnages' : 'propose les tableaux') + ' d’après elle.</p>';
  h += `<div class="onglets-dos${x ? ' ouvert' : ''}" role="tablist" aria-label="${L.titre}">` + A.map((y, k) => `<button type="button" role="tab" class="dos${y.ok ? ' choisi' : ''}" data-lsel="${esc(y.id)}" aria-selected="${y === x}"${y[L.ch[0][0]] ? ` title="${esc(y[L.ch[0][0]])}"` : ''}>${nomItem(L, y, k)}${y.ok ? ' ✓' : ''}${y[L.ch[0][0]] ? '<small>' + esc(y[L.ch[0][0]]) + '</small>' : ''}</button>`).join('')
    + `<button type="button" class="dos ajout" data-lajout="1" aria-label="Ajouter : ${L.un.toLowerCase()}">＋</button></div>`;
  if(x) h += `<div class="dossier ien-dossier" role="tabpanel" data-lit="${esc(x.id)}"><div class="ien-tete"><b class="ien-num">${nomItem(L, x, i)} :</b><span class="ien-nom">${esc(x[L.ch[0][0]] || '')}</span><button type="button" class="dos-suppr" data-lx="${esc(x.id)}">Supprimer</button></div>`
    + L.ch.map(([c, lib, r, ph]) => `<label class="champ"><span class="lib">${lib}</span><textarea rows="${r}"${r === 1 ? ' class="t1"' : ''} data-lch="${c}"${ph ? ` placeholder="${esc(ph)}"` : ''}>${esc(x[c])}</textarea></label>`).join('') + '</div>';
  z.innerHTML = h;
  z.querySelectorAll('[data-lch]').forEach(t => t.oninput = () => { const y = trouver(H[L.k], t.closest('[data-lit]').dataset.lit); if(y){ y[t.dataset.lch] = t.value; changer(false);
    if(t.dataset.lch === L.ch[0][0]){ const n = z.querySelector('.ien-nom'); if(n) n.textContent = t.value; } } });
  z.querySelectorAll('[data-lx]').forEach(bt => confirmer(bt, () => { H[L.k] = H[L.k].filter(y => y.id !== bt.dataset.lx); lstSel[id] = ''; changer(false); rendreListeH(id); }));
  rendreDiscussion();
}
function rendreTableauxIA(){ rendreListeH('tableauxH'); }
['jPersosH', 'jTableauxH'].forEach(zid => {
  const id = zid === 'jPersosH' ? 'persosH' : 'tableauxH', L = LST[id];
  $(zid).addEventListener('click', ev => { const b = ev.target.closest('button'), j = jeuCourant(); if(!b || !j) return; const H = histDe(j);
    if(b.dataset.lajout){ const n = nouvItem(L); H[L.k].push(n); lstSel[id] = n.id; changer(false); rendreListeH(id); return; }
    if(b.dataset.lsel){ lstSel[id] = b.dataset.lsel; rendreListeH(id); return; }
    if(b.dataset.lcop){ copier(systemeListe(j, H, L, id) + '\n\nPropose maintenant la liste complète.', 'La demande est copiée : colle-la dans ChatGPT, puis sa réponse dans « Coller la réponse ».'); return; }
    if(b.dataset.lv){ const y = trouver(H[L.k], b.dataset.lv); if(y){ y.ok = !y.ok; changer(false); rendreListeH(id); } } });
  $(zid).addEventListener('input', ev => { const t = ev.target; if(!t.dataset || !t.dataset.lcol) return; const j = jeuCourant(); if(!j) return; const H = histDe(j), m = t.value.match(new RegExp('<' + L.tag + '>([\\s\\S]*?)(</' + L.tag + '>|$)', 'i'));
    if(poserListe(H, L, lireListe(m ? m[1] : t.value, L))){ changer(false); rendreListeH(id); etat(L.titre + ' : remplis ✓', 'ok'); } });
});
const IMG_DEM = 'Prépare toutes les demandes d’images et de vidéos.';
const IMG_SERIES = [['perso', 'Les personnages'], ['tab', 'Les tableaux'], ['pages', 'Dans les pages']];   // V94 : les vidéos ont leur onglet
var imgSerieJ = {}, imgSel = {};   // la série choisie, pour chaque jeu
const lignesDe = v => String(v || '').split('\n').map(t => t.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
function systemeImages(j, H){
  const P0 = H.personnages.map(x => ({nom: x.nom, age: x.age, role: x.role, rang: x.rang, allure: x.allure, face: x.face, profil: x.profil, pion: x.pion, pied: x.pied}));
  const T0 = H.tableaux.map(x => ({titre: x.titre, texte: x.texte, image: x.image, photos: lignesDe(x.photos), videos: lignesDe(x.videos), fond: x.fond, photosD: x.photosD, videosD: x.videosD}));
  return 'Tu es le directeur artistique des jeux d’énigmes de l’atelier de Luc. Tu parles avec Luc en français : court, chaleureux, tutoiement.\n\n'
    + contexteJeu(j) + (H.histoire.trim() ? '\nL’histoire générale :\n' + H.histoire.trim() + '\n' : '')
    + '\nLes personnages (avec leurs demandes d’images déjà écrites) : ' + JSON.stringify(P0) + '\n'
    + '\nLes tableaux (avec leurs demandes déjà écrites : fond, photosD pour chaque photo, videosD pour chaque vidéo) : ' + JSON.stringify(T0) + '\n'
    + '\nLuc regarde « ' + (IMG_SERIES.find(x => x[0] === serieImg(H)) || IMG_SERIES[0])[1] + ' ».\n'
    + '\nTon travail : écrire avec Luc la demande de chaque image et de chaque vidéo, pour Google Flow (qui dessine et filme d’après un texte). Chaque demande : un paragraphe précis, autonome (le lieu, la lumière, le cadrage, le style), dans le style de l’ambiance du jeu.'
    + ' Un personnage est décrit pareil dans toutes ses images, pour qu’on le reconnaisse. Pour chaque personnage : « face » (le visage de face, les épaules, fond uni), « profil » (le même de profil), « pion » (une figurine vue de dessus, comme un pion de jeu de société, qui se déplace sur un plan), « pied » (le personnage complet, debout, fond uni).'
    + ' Pour chaque tableau : « fond » (l’image de fond, en paysage, sans texte), « photos » (une demande par photo, dans l’ordre de ses photos), « videos » (une demande par vidéo : 8 secondes, ce qui bouge, la caméra). Ne réinvente pas les personnages ni les tableaux : pars de ce qui est écrit.\n'
    + 'Quand des demandes changent, mets à la fin de ta réponse la version COMPLÈTE entre <images> et </images>, seulement ce JSON, dans le même ordre : {"personnages": [{"nom": "…", "face": "…", "profil": "…", "pion": "…", "pied": "…"}], "tableaux": [{"titre": "…", "fond": "…", "photos": ["…"], "videos": ["…"]}]}. Ne recopie jamais ce JSON ailleurs.';
}
function poserImages(H, o){ let n = 0;
  (Array.isArray(o.personnages) ? o.personnages : []).forEach((y, i) => { const x = (y && H.personnages.find(p => p.nom && p.nom === y.nom)) || H.personnages[i]; if(!x || !y) return; PERSO_IM.forEach(([c]) => { if(typeof y[c] === 'string'){ x[c] = y[c]; n++; } }); });
  (Array.isArray(o.tableaux) ? o.tableaux : []).forEach((y, i) => { const x = (y && H.tableaux.find(t => t.titre && t.titre === y.titre)) || H.tableaux[i]; if(!x || !y) return;
    if(typeof y.fond === 'string'){ x.fond = y.fond; n++; } if(Array.isArray(y.photos)){ x.photosD = y.photos.map(String); n++; } if(Array.isArray(y.videos)){ x.videosD = y.videos.map(String); n++; } });
  return n > 0; }
function serieImg(H){ const k = (jeuCourant() || {}).id || ''; if(!imgSerieJ[k]) imgSerieJ[k] = H.lance || (!H.personnages.length && !H.tableaux.length) ? 'pages' : 'perso'; return imgSerieJ[k]; }   // un jeu sans personnages ni tableaux de l'IA : ses pages
function autoImages(){ const j = jeuCourant(); if(!j) return; const H = histDe(j);
  if((H.personnages.length || H.tableaux.length) && !H.vechange.length && !H.personnages.some(x => x.face) && !H.tableaux.some(x => x.fond)) demarrerSujet(IMG_DEM); }
function rendreImagesH(){   // V93 : « Ses images » : une série, ses onglets (comme les images), la demande de chaque image dessous ; à la fin : « demande à Claude… Google Flow »
  const j = jeuCourant(), z = $('jImgSerie'); if(!j || !z) return; const H = histDe(j), se = serieImg(H);
  let h = H.lance ? '' : '<div class="rangee img-lancer"><button type="button" class="petit" id="iaLancer">Lancer les propositions d’images</button></div>';   // V97
  h += '<div class="seg img-seg" role="group" aria-label="Les images">' + IMG_SERIES.map(([k, n]) => `<button type="button" data-iser="${k}" aria-pressed="${k === se}">${n}</button>`).join('') + '</div>';
  const A = se === 'perso' ? H.personnages : se === 'tab' ? H.tableaux : se === 'vid' ? H.tableaux.filter(x => lignesDe(x.videos).length) : [];
  const nom = x => se === 'perso' ? x.nom : x.titre, un = se === 'perso' ? 'Personnage' : 'Tableau';
  if(se !== 'pages'){
    const x = trouver(A, imgSel[se]) || A[0] || null; imgSel[se] = x ? x.id : '';
    if(!A.length) h += `<p class="aide">${se === 'perso' ? 'Pas encore de personnage : ils se créent dans l’onglet « Les personnages ».' : se === 'tab' ? 'Pas encore de tableau : ils se créent dans l’onglet « Les tableaux ».' : 'Aucun tableau n’a de vidéo pour l’instant (« Les vidéos (si besoin) », dans « Les tableaux »).'}</p>`;
    else {
      h += '<div class="onglets-dos ouvert" role="tablist">' + A.map(y => { const k = (se === 'perso' ? H.personnages : H.tableaux).indexOf(y);
        return `<button type="button" role="tab" class="dos" data-isel="${esc(y.id)}" aria-selected="${y === x}">${un} ${k + 1}${nom(y) ? '<small>' + esc(nom(y)) + '</small>' : ''}</button>`; }).join('') + '</div>';
      const C = se === 'perso' ? PERSO_IM.map(([c, lib, ph]) => [c, lib, ph, x[c]])
        : se === 'tab' ? [['fond', 'L’image de fond', x.image || 'Le lieu, la lumière, l’essentiel au milieu', x.fond]].concat(lignesDe(x.photos).map((t, i) => ['photosD.' + i, 'Photo ' + (i + 1) + ' : ' + t, 'Ce que montre la photo, précisément', (x.photosD || [])[i] || '']))
        : lignesDe(x.videos).map((t, i) => ['videosD.' + i, 'Vidéo ' + (i + 1) + ' : ' + t, 'Ce qui bouge, la caméra, 8 secondes', (x.videosD || [])[i] || '']);
      h += `<div class="dossier" role="tabpanel" data-iit="${esc(x.id)}"><div class="ien-tete"><b class="ien-num">${un} ${(se === 'perso' ? H.personnages : H.tableaux).indexOf(x) + 1} :</b><span class="ien-nom">${esc(nom(x) || '')}</span></div>`
        + C.map(([c, lib, ph, v]) => `<label class="champ"><span class="lib">${esc(lib)}</span><textarea rows="3" data-ik="${c}" placeholder="${esc(ph)}">${esc(v || '')}</textarea></label>`).join('') + '</div>';
    }
  }
  z.innerHTML = h;
  const pg = se === 'pages'; $('jStory').hidden = !pg; const sb = document.querySelector('[data-jo="images"] .st-bas'); if(sb) sb.hidden = !pg; if(pg) rendreStory();
  const phrase = 'Fais les images du jeu « ' + (j.nom || 'Sans nom') + ' » avec Google Flow, d’après les demandes de l’atelier.';
  $('jImgFin').innerHTML = `<div class="img-flow"><b>Pour faire les images</b><p>Quand les demandes sont prêtes, sauvegarde l’atelier, puis demande à Claude (Claude Code, sur ton ordinateur) : « ${esc(phrase)} »</p>`
    + '<p>Il prend ces demandes dans l’atelier et les fait avec Google Flow, étape par étape : d’abord les personnages (il te les montre pour que tu les valides), puis les images des tableaux. Les vidéos : dans l’onglet « Les vidéos ». Pour tout faire d’un coup, dis-le-lui.</p>'
    + '<button type="button" class="petit" id="jFlowCopier">Copier la phrase</button></div>';
  $('jFlowCopier').onclick = () => copier(phrase, 'La phrase est copiée : colle-la à Claude.');
  z.querySelectorAll('[data-ik]').forEach(t => t.oninput = () => { const L0 = se === 'perso' ? H.personnages : H.tableaux, y = trouver(L0, t.closest('[data-iit]').dataset.iit); if(!y) return;
    const [c, i] = t.dataset.ik.split('.'); if(i == null) y[c] = t.value; else { const a = Array.isArray(y[c]) ? y[c] : (y[c] = []); while(a.length <= +i) a.push(''); a[+i] = t.value; } changer(false); });
  rendreDiscussion();
}
$('jImgSerie').addEventListener('click', ev => { const b = ev.target.closest('button'); if(!b) return;
  if(b.dataset.iser){ imgSerieJ[(jeuCourant() || {}).id || ''] = b.dataset.iser; rendreImagesH(); return; }
  if(b.dataset.isel){ imgSel[imgSerieJ[(jeuCourant() || {}).id || '']] = b.dataset.isel; rendreImagesH(); } });
/* V88 (Luc : « au regard des énigmes, qu'il y ait une proposition d'image […] tableau 1, 2 points, avec son titre […] Après, on peut marquer « Choisir l'image dans la galerie »
   ou « Intégrer l'image » […] ça n'a pas de sens d'avoir les vidéos dans la case des images […] en bas de tout ça, on pourra marquer copier […] tout copier, ou copier image 1,
   image 2 […] dès qu'on a l'image, la storyboard peut disparaître ») : « Ses images », le storyboard du jeu, tableau par tableau */
function rendreStory(){
  const j = jeuCourant(), z = $('jStory'); if(!j || !z) return;
  const L = emplacements(j).filter(x => x.sorte === 'image'), haut = $('panneau') ? $('panneau').scrollTop : 0;
  const nomTh = x => { const i = x.page ? j.pages.findIndex(p => p.id === x.page) : -1; return i >= 0 ? 'Tableau ' + (i + 1) + ' : ' + x.theme : x.theme; };
  const gal = (P.images || []).filter(m => m.type !== 'video' && m.type !== 'son');
  let th = null, hh = '';
  L.forEach(x => {
    const T = nomTh(x); if(T !== th){ th = T; hh += `<h3 class="st-t">${esc(T)}</h3>`; }
    const im = x.im && trouver(P.images, x.im);
    hh += `<div class="st" data-cle="${esc(x.cle)}"><span class="st-num">${x.n}</span><div class="st-corps"><small>${esc(x.quoi)}</small>`
      + (im ? `<img class="st-im" src="${esc(vign(im))}" alt="${esc(im.nom || '')}">` : `<textarea rows="2" data-sb aria-label="${esc('Nous pourrions avoir une image : ' + x.quoi)}" placeholder="Nous pourrions avoir une image : …">${esc(x.idee || '')}</textarea>`)
      + `</div><div class="st-outils">${dd('🖼', gal.map(m => `<button type="button" data-g="${esc(m.id)}" title="${esc(m.nom || '')}" aria-label="${esc(m.nom || 'Une image')}"><img src="${esc(vign(m))}" alt=""></button>`).join('') || '<p class="aide">La galerie est vide.</p>', {cls: 'st-gal', titre: im ? 'Changer : une image de la galerie' : 'Choisir l’image dans la galerie'})}`
      + `<button type="button" class="petit" data-a="fichier" title="${im ? 'Changer : intégrer une autre image' : 'Intégrer l’image'}" aria-label="${im ? 'Changer : intégrer une autre image' : 'Intégrer l’image'}">📎</button></div></div>`;
  });
  z.innerHTML = hh || '<p class="aide">Pas encore d’image dans ce jeu : écris l’histoire, puis les énigmes et les tableaux (leurs propositions d’images), et « Lancer les propositions d’images ». Le storyboard de chaque tableau vient ici.</p>';
  const A = L.filter(x => !x.im);
  $('jCopier').innerHTML = A.length ? `<span class="lib">Copier :</span>` + dd('À choisir', ddOpt('tout', false, 'Tout copier') + A.map(x => ddOpt('n' + x.n, false, 'Image ' + x.n)).join(''), {titre: 'Copier les demandes d’images'}) : '';
  if($('panneau')) $('panneau').scrollTop = haut;
}
const stDe = el => { const j = jeuCourant(), r = el.closest('.st'); return j && r && emplacements(j).find(x => x.cle === r.dataset.cle); };
$('jStory').addEventListener('click', ev => { const g = ev.target.closest('[data-g]'), f = ev.target.closest('[data-a=fichier]');
  if(g){ const x = stDe(g); fermerDD(); if(!x) return; x.poser(g.dataset.g); changer(true); rendreStory(); etat('L’image est à sa place ✓', 'ok'); return; }
  if(f){ const x = stDe(f); if(x){ afCle = x.cle; $('afUn').click(); } } });
$('jStory').addEventListener('input', ev => { if(!ev.target.matches('[data-sb]')) return; const x = stDe(ev.target); if(x){ x.ecrire(ev.target.value); changer(); } });
$('jCopier').addEventListener('click', ev => { const b = ev.target.closest('[data-a]'), j = jeuCourant(); if(!b || !j) return; fermerDD();
  const A = emplacements(j).filter(x => x.sorte === 'image' && !x.im);
  if(b.dataset.a === 'tout') copier(A.map(x => String(x.n).padStart(2, '0') + ' — ' + x.quoi + '\n' + demandeEmpl(j, x)).join('\n\n'), 'Toutes les demandes d’images sont copiées ✓');
  else { const x = A.find(y => 'n' + y.n === b.dataset.a); if(x) copier(demandeEmpl(j, x), 'La demande de l’image ' + x.n + ' est copiée ✓'); } });
/* V88 (Luc : « Sur la sidebar de l'atelier, tout en bas, on va mettre paramètres […] c'est à l'intérieur […] qu'on va mettre la clé de l'IA anthropique ») */
function rendreParametres(){   // V99 : la clé gardée sur le serveur du jeu, pour tous les appareils de Luc (avec sa clé GitHub)
  const z = $('paramBox'); if(!z) return; const loc = iaLocale(), S = iaSrv, tous = !!(cle && IA_SRV);
  if(tous && (!S.vu || S.pour !== cle)){ z.innerHTML = '<h3 class="q-partie-t">La clé de l’IA (Anthropic)</h3><p class="aide">…</p>'; iaEtat().then(rendreParametres); return; }
  const champ = lib => '<label class="champ"><span class="lib">La clé</span><input type="password" id="iaCle" autocomplete="off" spellcheck="false" placeholder="sk-ant-…"></label>'
    + `<div class="rangee"><button type="button" class="petit" id="iaGarder">${lib}</button></div>`;
  z.innerHTML = '<h3 class="q-partie-t">La clé de l’IA (Anthropic)</h3>'
    + (tous && S.gardee ? `<p class="aide" id="iaEtat">🔑 Gardée pour tous tes appareils (…${esc(S.fin)})</p><div class="rangee"><button type="button" class="petit" id="iaRetirer">Retirer</button></div>`
      : loc ? '<p class="aide" id="iaEtat">🔑 La clé est sur cet appareil.</p><div class="rangee">' + (tous ? '<button type="button" class="petit" id="iaTous">La garder pour tous mes appareils</button>' : '')
          + '<button type="button" class="petit" id="iaOubli">Changer de clé</button></div>'
      : champ(tous ? 'Garder pour tous mes appareils' : 'Garder sur cet appareil'))
    + (tous ? '<p class="aide">Elle est gardée sur le serveur du jeu, jamais sur GitHub. Seul un appareil qui a ta clé GitHub de l’atelier peut s’en servir. Périmée : un message le dit, il faut en mettre une autre.</p>'
      : '<p class="aide">Elle reste sur cet appareil (jamais dans le jeu ni sur GitHub) et ne part que vers Anthropic. ' + (IA_SRV ? 'Avec la clé GitHub de l’atelier, elle peut suivre sur tous tes appareils.' : '') + '</p>')
    + (tous && S.refus ? '<p class="aide err">Le serveur ne reconnaît pas cette clé GitHub.</p>' : '');
}
async function iaGarderTous(v){   // V99 : la clé part vers le serveur du jeu (rien n'est retiré de cet appareil)
  try{ const r = await iaServeur('cle', {method: 'PUT', headers: {'content-type': 'application/json'}, body: JSON.stringify({cle: v})});
    if(!r.ok) throw {status: r.status}; const d = await r.json(); iaSrv = {vu: true, gardee: !!d.gardee, fin: String(d.fin || ''), pour: cle}; iaErreur = '';
    etat('La clé de l’IA est gardée pour tous tes appareils ✓', 'ok'); }
  catch(e){ etat(e && e.status === 401 ? 'Le serveur ne reconnaît pas la clé GitHub : la clé reste sur cet appareil.' : 'Le serveur du jeu ne répond pas : la clé reste sur cet appareil.', 'err'); try{ localStorage.setItem(K_CLE_IA, v); }catch(_){} }
  rendreParametres(); }
$('paramBox').addEventListener('click', async ev => { const b = ev.target.closest('button'); if(!b) return;
  if(b.id === 'iaGarder'){ const v = ($('iaCle').value || '').trim(); if(!v) return;
    if(cle && IA_SRV){ b.disabled = true; await iaGarderTous(v); return; }
    localStorage.setItem(K_CLE_IA, v); iaErreur = ''; rendreParametres(); etat('La clé de l’IA est gardée sur cet appareil ✓', 'ok'); return; }
  if(b.id === 'iaTous'){ const v = iaLocale(); if(v){ b.disabled = true; await iaGarderTous(v); } return; }
  if(b.id === 'iaRetirer'){ b.disabled = true; try{ const r = await iaServeur('cle', {method: 'DELETE'}); if(r.ok){ iaSrv = {vu: true, gardee: false, fin: '', pour: cle}; etat('La clé de l’IA est retirée du serveur.', 'ok'); } }catch(e){ etat('Le serveur du jeu ne répond pas.', 'err'); } rendreParametres(); return; }
  if(b.id === 'iaOubli'){ localStorage.removeItem(K_CLE_IA); rendreParametres(); } });
if(cle && IA_SRV) iaEtat().then(() => { try{ rendreDiscussion(); }catch(e){} });   // V99 : la clé gardée sur le serveur, dès l'ouverture
$('mParam').onclick = () => { choisirOnglet('parametres'); fermerMenu(); };   // V92 : en bas du menu ☰
function lancerImagesHist(j, H, dest){   // chaque énigme validée devient sa page (le modèle du stock), son histoire pour texte, et ce que doit montrer sa photo
  const amb = AMBIANCES.find(x => x[0] === j.ambiance), E = QE(); let n = 0;
  const fin0 = j.pages.length > 1;   // V93 : avant la dernière page (la fin) seulement si le jeu en avait une ; un jeu qui n'a que l'accueil : à la suite   // chacune juste avant la dernière page (la fin), dans l’ordre
  H.enigmes.filter(e => e.titre.trim()).forEach(e => { if(j.pages.some(p => p.ia === e.id)) return;
    const q = trouver(P.enigmes, e.modele) || {id: e.modele || '', nom: e.titre}, p = pageVide(e.titre || 'Énigme'); p.type = 'enigme'; p.ia = e.id;
    p.enigme = q.id ? modeleQ(q) : E.modele('simple', null); p.enigme.titre = e.titre; p.enigme.texte = e.histoire; p.enigme.etiquettes = [];
    p.enigme.photo = ''; p.enigme.photoIdee = [e.decor, ambTexte(j) ? 'Ambiance : ' + ambTexte(j) : ''].filter(Boolean).join(' ');
    p.enigme = E.normaliser(p.enigme); assurerBlocs(p);
    if(e.decor2.trim()){ const id = nouvelId('e'); p.elements.push({id, type: 'image', image: '', montrer: e.decor2}); p.mises.tel[id] = {x: 6, y: 4, l: 88, h: 26, z: p.elements.length}; p.mises.pc[id] = {x: 6, y: 4, l: 88, h: 26, z: p.elements.length}; } /* V88 : sa 2e image */ j.pages.splice(fin0 ? j.pages.length - 1 : j.pages.length, 0, p); if(q.id && !j.enigmes.includes(q.id)) j.enigmes.push(q.id); n++; });
  let m = 0;   // V88 : les tableaux validés : leur page, son texte, son fond à faire (son storyboard)
  H.tableaux.filter(x => x.titre.trim()).forEach(x => { if(j.pages.some(p => p.ia === x.id)) return;
    const p = pageVide(x.titre || 'Tableau'); p.ia = x.id; p.fonds[0].montrer = [x.fond || x.image, ambTexte(j) ? 'Ambiance : ' + ambTexte(j) : ''].filter(Boolean).join(' ');
    const pose = (e, tel) => { p.elements.push(e); p.mises.tel[e.id] = Object.assign({z: p.elements.length}, tel); p.mises.pc[e.id] = Object.assign({z: p.elements.length}, tel); };
    if(x.titre.trim()) pose({id: nouvelId('e'), type: 'texte', style: 'titre', texte: x.titre, police: 'elegante'}, {x: 6, y: 8, l: 88, h: 12});
    const lignes = v => String(v || '').split('\n').map(t => t.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean), T = lignes(x.touches), I = lignes(x.photos).map((v, k) => (x.photosD || [])[k] || v).concat(lignes(x.videos).map((v, k) => { const d = (x.videosD || [])[k] || v; return VID_MOT.test(d) ? d : 'Vidéo : ' + d; }));
    if(x.texte.trim()) pose({id: nouvelId('e'), type: 'texte', style: 'normal', texte: x.texte}, {x: 6, y: 62, l: 88, h: T.length ? 18 : 28});
    I.forEach((v, k) => pose({id: nouvelId('e'), type: 'image', image: '', montrer: v}, {x: 6 + (k % 2) * 46, y: 24 + Math.floor(k / 2) * 18, l: I.length > 1 ? 42 : 88, h: 16}));   // V92 : ses photos et vidéos à faire
    T.forEach((v, k) => pose({id: nouvelId('e'), type: 'touche', texte: v, fonction: {type: 'suivant'}}, {x: 20, y: 90 - (T.length - k) * 9, l: 60, h: 7}));   // V92 : ses touches
    if(x.son.trim()) p.sonIdee = x.son;   // V92 : le son voulu (à choisir dans « Sons »)
    j.pages.splice(fin0 ? j.pages.length - 1 : j.pages.length, 0, p); m++; });
  H.personnages.filter(x => x.nom.trim()).forEach(x => { if(P.personnages.some(f => f.ia === x.id)) return;   // V92 : les personnages validés : leur fiche, dans le jeu
    const f = nouvelleFiche(x.nom); f.ia = x.id; f.role = x.rang; f.resume = [x.age, x.rang].filter(Boolean).join(' · '); f.histoire = x.role; f.photoIdee = x.face || x.allure; if(x.pion) f.pionIdee = x.pion;
    P.personnages.push(f); if(!Array.isArray(j.personnages)) j.personnages = []; if(!j.personnages.includes(f.id)) j.personnages.push(f.id); });
  H.lance = true; imgSerieJ[j.id] = 'pages'; changer(true); rendreCote();   // V97 : lancé depuis « Les images » : on voit les pages faites
  etat(n + m ? (n ? n + ' énigme' + (n > 1 ? 's' : '') : '') + (n && m ? ' et ' : '') + (m ? m + ' tableau' + (m > 1 ? 'x' : '') : '') + ' en page : leurs images sont dans « Les images » ✓' : 'Tout a déjà sa page.', 'ok');
  choisirJOng(dest || 'images');   // V94 : lancé depuis « Les vidéos » : on y reste
}
/* ---------- les jeux supprimés (V13, Luc le 05/12) : « Retirer ce jeu » le range dans « Jeux supprimés » (menu ☰), d'où on peut le remettre ;
   l'effacer de là l'efface pour de bon. Une question avant chacun des deux. ---------- */
function supprimerJeuDemande(j){   // V88 (Luc : « Il y a la proposition renommer, par contre, il n'y a pas la proposition supprimer. Il la faudrait. »)
  demander('Es-tu sûr de supprimer ce jeu ?', '« ' + (j.nom || 'Sans nom') + ' » sera gardé dans « Jeux supprimés », dans le menu ☰ : tu pourras le reprendre.' + (j.enLigne ? ' Sa page en ligne reste.' : ''), 'Oui, le supprimer', () => retirerJeu(j));
}
function retirerJeu(j){
  const i = P.jeux.indexOf(j); if(i < 0) return;
  P.jeux.splice(i, 1); P.corbeille.unshift({quand: new Date().toISOString(), jeu: j});
  sel.jeu = ''; verifierSelection(); changer(true); rendreCote(); rendreMenu(); choisirOnglet('bienvenue');
  etat('« ' + (j.nom || 'Sans nom') + ' » est dans « Jeux supprimés » (menu ☰).' + (j.enLigne ? ' Sa page en ligne reste.' : ''), 'ok'); setTimeout(montrerEtat, 5000);
}
function remettreJeu(x){
  const i = P.corbeille.indexOf(x); if(i < 0) return;
  P.corbeille.splice(i, 1); P.jeux.push(x.jeu); changer(false); fermerMenu(); ouvrirJeu(x.jeu.id); rendreMenu();
}
function effacerJeu(x){ const i = P.corbeille.indexOf(x); if(i < 0) return; P.corbeille.splice(i, 1); changer(false); rendreMenu(); }
$('mCorbeille').onclick = () => { const o = $('mCorbeille').getAttribute('aria-expanded') !== 'true'; $('mCorbeille').setAttribute('aria-expanded', String(o)); $('mCorbeilleListe').hidden = !o; };
function rendreCorbeille(){
  const cb = P.corbeille || [], l = $('mCorbeilleListe');
  $('mCorbeille').hidden = !cb.length; $('mCorbeilleNb').textContent = cb.length ? String(cb.length) : '';
  l.hidden = !cb.length || $('mCorbeille').getAttribute('aria-expanded') !== 'true';
  l.innerHTML = cb.map((x, i) => `<div class="menu-suppr"><span>${esc(x.jeu.nom || 'Sans nom')}<small>${x.quand ? 'retiré le ' + esc(dateCourte(x.quand)) : ''}</small></span><button type="button" class="petit" data-r="${i}">Remettre</button><button type="button" class="petit danger" data-x="${i}">Effacer</button></div>`).join('');
  l.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => remettreJeu(cb[+b.dataset.r]); });
  l.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => { const x = cb[+b.dataset.x];
    demander('Effacer « ' + (x.jeu.nom || 'Sans nom') + ' » pour de bon ?', 'Il ne sera plus dans « Jeux supprimés ».' + (x.jeu.enLigne ? ' Sa page en ligne reste.' : ''), 'Oui, l\'effacer', () => effacerJeu(x)); }; });
}
/* ---------- une question avant de retirer ou d'effacer ---------- */
let confOui = null;
function demander(titre, texte, oui, action){
  $('confTitre').textContent = titre; $('confTexte').textContent = texte; $('confTexte').hidden = !texte;
  $('confOui').textContent = oui; confOui = action; $('confVoile').hidden = false; setTimeout(() => $('confNon').focus(), 30);
}
function fermerConf(){ $('confVoile').hidden = true; confOui = null; }
$('confNon').onclick = fermerConf;
$('confVoile').addEventListener('click', e => { if(e.target === $('confVoile')) fermerConf(); });
$('confOui').onclick = () => { const a = confOui; fermerConf(); if(a) a(); };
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
/* V37 (Luc, 06/12/2026 : « pouvoir écrire sur la zone où il est marqué « Les invités du manoir » au lieu de toujours devoir chercher la zone titre […] remplir dans une case, c'est une perte de temps ») :
   le nom de la page s'écrit dans son grand titre, à droite ; le titre sur la page (un titre, ou celui de l'énigme) qui avait le même texte change avec lui */
let pgAvant = null;
$('pgTitre').onfocus = () => { const p = pageCourante(); pgAvant = p ? p.nom || '' : null; };
$('pgTitre').oninput = () => {
  const p = pageCourante(); if(!p || pgAvant === null) return;
  const v = $('pgTitre').textContent.replace(/\s+/g, ' ').trimStart(), avant = p.nom || '';
  let suit = false;
  if(avant.trim()){
    p.elements.forEach(e => { if(e.type === 'texte' && e.style === 'titre' && (e.texte || '').trim() === avant.trim()){ e.texte = v; suit = true; } });
    if(p.type === 'enigme' && p.enigme && (p.enigme.titre || '').trim() === avant.trim()){ p.enigme.titre = v; suit = true; }
  }
  p.nom = v; changer(false); rendreCote(); if(suit) appliquer();
};
$('pgTitre').onkeydown = e => { if(e.key === 'Enter' || e.key === 'Escape'){ e.preventDefault(); $('pgTitre').blur(); } };   // une seule ligne
$('pgTitre').onblur = () => {
  const p = pageCourante(); if(!p) return;
  const v = (p.nom || '').trim(); if(!v && pgAvant){ p.nom = pgAvant; } else if(v !== p.nom) p.nom = v;
  pgAvant = null; changer(false); $('pgTitre').textContent = p.nom || ''; rendreCote(); rendreCalques(); rendreFiche();
};
$('jNomTxt').oninput = () => { const j = jeuCourant(); if(!j) return; j.nom = $('jNomTxt').textContent.replace(/\s+/g, ' ').trimStart(); changer(false); $('jeuNom').textContent = j.nom || 'Sans nom'; };
$('jNomTxt').onkeydown = e => { if(e.key === 'Enter' || e.key === 'Escape'){ e.preventDefault(); $('jNomTxt').blur(); } };   // une seule ligne
$('jNomTxt').onblur = () => { const j = jeuCourant(); if(!j) return; const v = (j.nom || '').trim(); if(v !== j.nom){ j.nom = v; changer(false); } $('jNomTxt').textContent = j.nom; $('jeuNom').textContent = j.nom || 'Sans nom'; };
$('jConcept').oninput = () => { const j = jeuCourant(); if(!j) return; j.concept = $('jConcept').value; changer(false); };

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
const anime = im => im.type === 'dessin' || im.type === 'video';   // V30 : un dessin, une vidéo : ça bouge (animée) ; une photo : fixe ; V61 : un son, ni l'un ni l'autre
const motSorte = (im, f) => im.type === 'son' ? 'son' : anime(im) ? (f === false ? 'animé' : 'animée') : 'fixe';
let vSon = '';
function vignetteSon(){   // V61 : l'image d'un son (un haut-parleur), faite une fois
  if(vSon) return vSon;
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d');
  const d = g.createLinearGradient(0, 0, 0, 180); d.addColorStop(0, '#20403a'); d.addColorStop(1, '#0b1513'); g.fillStyle = d; g.fillRect(0, 0, 320, 180);
  g.fillStyle = '#f2b766'; g.beginPath(); g.moveTo(104, 74); g.lineTo(124, 74); g.lineTo(150, 50); g.lineTo(150, 130); g.lineTo(124, 106); g.lineTo(104, 106); g.closePath(); g.fill();
  g.strokeStyle = '#f2b766'; g.lineWidth = 8; g.lineCap = 'round';
  [24, 44, 64].forEach((r, i) => { g.globalAlpha = 1 - i*.28; g.beginPath(); g.arc(150, 90, r, -Math.PI/4, Math.PI/4); g.stroke(); });
  try{ vSon = c.toDataURL('image/png'); }catch(e){ vSon = ''; }
  return vSon;
}
const srcSon = id => { const im = id && trouver(P.images, id); return im && im.type === 'son' ? (apercuSrc[im.id] || im.fichier) : ''; };
const srcImage = im => im.type === 'photo' ? (apercuSrc[im.id] || im.fichier) : im.type === 'video' ? (apercuSrc[im.id + '#a'] || im.affiche) : im.type === 'son' ? vignetteSon() : vignetteDessin(im);
const vign = im => im.type === 'dessin' ? vignetteDessin(im) : im.type === 'son' ? (apercuSrc[im.id + '#v'] || im.vignette || vignetteSon()) : (apercuSrc[im.id + '#v'] || im.vignette || srcImage(im));   // V31 : la petite vignette (la liste, « Choisir », le dossier) ; en grand : srcImage
const usages = im => {
  const r = [], a = (p, j) => imagesDuFond(p).concat(p.elements, imagesPage(p, j)).some(e => e.type === 'image' && e.image === im.id);   // V30 : un fond aussi
  P.jeux.forEach(j => toutes(j).forEach(p => { if(a(p, j)) r.push(j.nom + ' › ' + p.nom); }));
  P.tableaux.forEach(t => { if(a(t.page)) r.push('Galerie des tableaux › ' + t.nom); });
  return r;
};
let vue = null;   // l'image choisie dans la Galerie photos, en petit (à droite ; sur le téléphone, sous sa ligne) : {id, cle, manoir}
function vueImage(im){
  const box = $('vueImage');
  const cle = im ? JSON.stringify([im.id, im.type, im.type === 'dessin' ? im.base : srcImage(im)]) : '';
  if(vue && vue.cle === cle){ if(vue.manoir && im) vue.manoir.regler(im.reglages || {}); return; }
  if(vue && vue.manoir) vue.manoir.arreter();
  vue = null; box.innerHTML = '';
  if(!im) return;
  const v = document.createElement('div'); v.className = 'vue'; box.appendChild(v);
  vue = {id: im.id, cle, manoir: null};
  if(im.type === 'photo'){ const i = document.createElement('img'); i.alt = im.nom || ''; i.src = srcImage(im); v.appendChild(i); }
  else if(im.type === 'son'){   // V61 : un son : son image, et de quoi l'écouter
    v.classList.add('vue-son'); const i = document.createElement('img'); i.alt = ''; i.src = vignetteSon(); v.appendChild(i);
    const a = document.createElement('audio'); a.controls = true; a.preload = 'metadata'; a.src = srcSon(im.id); a.setAttribute('aria-label', im.nom || 'Son'); v.appendChild(a);
  }
  else if(im.type === 'video'){   // V30 : elle tourne en boucle, sans le son (arrêtée, son image d'attente, si l'appareil demande moins d'animations)
    const f = document.createElement('video'); f.muted = true; f.loop = true; f.playsInline = true; f.setAttribute('playsinline', ''); f.setAttribute('aria-label', im.nom || 'Vidéo');
    f.controls = true;   // V34 : lecture, pause, le son (Luc : « pour voir si la lecture est bonne »), plein écran
    f.poster = srcImage(im); f.src = apercuSrc[im.id] || im.fichier; v.appendChild(f);
    if(!RM){ f.autoplay = true; const j = f.play(); if(j && j.catch) j.catch(() => {}); }
  }
  else { const c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', im.nom || 'Dessin'); v.appendChild(c); if(window.Manoir) vue.manoir = window.Manoir.creer(c, im.reglages || {}); }
}
/* ---------- les chapitres de la Galerie photos (V30, Luc, 06/12 : « il va falloir faire des chapitres […] chapitre 1, les manoirs, 1.1 manoir enfantin,
   1.2 manoir réaliste, puis après on aura du 1.1.1 […] ces titres, il faut que je puisse les changer […] les classer ensemble et marquer fixe ou animé […]
   la colonne plutôt à gauche et la photo à droite, et la photo devrait prendre moins de place ») ----------
   P.chapitres = [{id, nom, parent}] (l'ordre du tableau : l'ordre des chapitres) ; chaque image : im.chapitre ('' : « À classer », en bas).
   Les numéros se suivent : dans un chapitre, ses sous-chapitres d'abord, puis ses images (1, 1.1, 1.1.1, 1.1.2…). À gauche l'arbre : ▾ plie un chapitre,
   son titre s'écrit en le touchant ; ⋯ (ou clic droit) : sous-chapitre, une photo ici, plus haut, plus bas, le mettre dans…, supprimer (son contenu remonte).
   Une image se glisse vers un autre chapitre (sur le téléphone : appui long, puis glisser ; sans bouger : son menu). À droite, l'image en petit et sa fiche
   (« Rangée dans », ↑ ↓) ; sur le téléphone, sous sa ligne. Toutes / Animées / Fixes. */
let galSorte = 'tous', galOuvert = true, chAjout = null, glisse = null, sansClicGal = 0, galJeu = '', jeuAjout = '';   // galJeu (V31) : '' : toute la galerie ; sinon les images de ce jeu
const K_PLIES = 'atelier-plies', LARGE = matchMedia('(min-width:900px)');
const plies = new Set((() => { try{ const v = JSON.parse(localStorage.getItem(K_PLIES) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } })());
const garderPlies = () => { try{ localStorage.setItem(K_PLIES, JSON.stringify([...plies])); }catch(e){} };
const sousChap = id => P.chapitres.filter(c => (c.parent || '') === id);
const imsDe = id => P.images.filter(im => (im.chapitre || '') === id);
function numeros(){   // id (chapitre ou image) → « 1.2.1 »
  const n = {};
  const visiter = (par, pre) => {
    let k = 0;
    sousChap(par).forEach(c => { n[c.id] = pre + (++k); visiter(c.id, n[c.id] + '.'); });
    if(par) imsDe(par).forEach(im => { n[im.id] = pre + (++k); });
  };
  visiter('', '');
  return n;
}
function chapsOrdre(){ const r = [], v = par => sousChap(par).forEach(c => { r.push(c); v(c.id); }); v(''); return r; }
function ordreImages(){ const r = [], v = c => { sousChap(c.id).forEach(v); r.push(...imsDe(c.id)); }; sousChap('').forEach(v); return r.concat(imsDe('')); }
const nomChap = (n, id) => { const c = trouver(P.chapitres, id); return c ? n[id] + ' ' + (c.nom || 'Sans titre') : 'À classer'; };
const dansSousArbre = (id, racine) => { for(let c = trouver(P.chapitres, id), k = 0; c && k < 99; c = trouver(P.chapitres, c.parent), k++) if(c.id === racine) return true; return false; };
function ouvrirChemin(id){ for(let c = trouver(P.chapitres, id), k = 0; c && k < 99; c = trouver(P.chapitres, c.parent), k++) plies.delete(c.id); garderPlies(); }
function finChapitre(ch){ for(let i = P.images.length - 1; i >= 0; i--) if((P.images[i].chapitre || '') === ch) return i + 1; return P.images.length; }
/* V31 (Luc, 06/12 : « je veux aussi trier par jeu […] quand on va l'utiliser dans le jeu, je peux faire glisser toutes ces photos-là dans le jeu […] Et si je veux,
   je peux alimenter les photos directement dans la galerie du jeu ») : chaque jeu a sa sélection (j.images), prise dans la galerie (qui reste le stock).
   En haut : « Toute la galerie », puis un bouton par jeu (la vue de ce jeu : le même arbre, seulement ses images). ＋ au bout d'une ligne (le jeu regardé,
   sinon le jeu ouvert), glisser l'image sur le nom d'un jeu, son menu, « Dans les jeux » dans sa fiche, ou tout un chapitre (son menu). Une image posée
   sur une page y entre toute seule (lierImages) ; on ne la retire pas tant qu'elle y est posée. Dans la vue d'un jeu, une nouvelle photo va aussi dans le jeu. */
const dansJeu = (j, id) => !!j && Array.isArray(j.images) && j.images.includes(id);
const jeuGal = () => (galJeu && trouver(P.jeux, galJeu)) || jeuCourant();   // le jeu des ＋ au bout des lignes : celui qu'on regarde, sinon le jeu ouvert
const imsSous = id => P.images.filter(im => im.chapitre && dansSousArbre(im.chapitre, id));   // les images d'un chapitre et de ses sous-chapitres
function mettreDansJeu(ims, j, oui){   // retirer d'un jeu ne l'enlève pas de la galerie
  if(!j) return;
  if(!Array.isArray(j.images)) j.images = [];
  ims = [].concat(ims).filter(Boolean); if(!ims.length) return;
  const nom = '« ' + (j.nom || 'Sans nom') + ' »', un = '« ' + (ims[0].nom || 'Sans nom') + ' »';
  if(oui){
    const neuves = ims.filter(im => !j.images.includes(im.id));
    neuves.forEach(im => j.images.push(im.id));
    etat(ims.length === 1 ? un + ' est dans ' + nom + ' ✓' : neuves.length ? neuves.length + ' image' + (neuves.length > 1 ? 's' : '') + ' de plus dans ' + nom + ' ✓' : 'Elles sont déjà toutes dans ' + nom + '.', 'ok');
  } else {
    if(imagesPosees(j).has(ims[0].id)){ etat(un + ' est posée sur une page de ' + nom + ' : retire-la d\'abord de la page.', 'err'); return; }
    j.images = j.images.filter(x => x !== ims[0].id);
    etat(un + ' n\'est plus dans ' + nom + ' : elle reste dans la galerie.', 'ok');
  }
  changer(false); rendreImages();
}
function grilleImages(sorte, choisi, f, j, chap){   // la galerie du dossier d'une image (Choisir) et de l'onglet Fond : rangée par chapitre, son titre au-dessus ;
  const n = numeros(), ok = im => sorte === 'son' ? im.type === 'son' : sorte === 'enreg' ? im.type === 'son' || im.type === 'video'   // V61 : les sons ; un enregistrement (un son ou une vidéo)
    : /^i-/.test(sorte) ? im.type !== 'son' && im.type !== 'video' && (sorte === 'i-tous' || (sorte === 'i-anime') === anime(im))   // V97 : les images, sans les vidéos
    : im.type !== 'son' && (sorte === 'tous' || (sorte === 'video' ? im.type === 'video' : (sorte === 'anime') === anime(im)));   // V41 : « video » : les vidéos seules   // V31 : d'abord les images du jeu (j), puis toute la galerie
  const tit = im => { if(im.type !== 'son') return ''; const D = ditSon(im.id); return ` title="${esc((im.nom || 'Sans nom') + (D.length ? ' — « ' + (D[0].length > 120 ? D[0].slice(0, 118) + '…' : D[0]) + ' »' : ''))}"`; };   // V63 : un son : son nom en entier, ce qu'il dit
  const tuile = im => `<button type="button" data-fim="${esc(im.id)}" aria-pressed="${im.id === choisi}"${tit(im)} style="background-image:url('${esc(vign(im))}')"><span>${esc(im.nom || 'Sans nom')}</span><i>${motSorte(im, f)}</i></button>`;
  let ch = null;
  const h = ordreImages().filter(ok).map(im => {
    const c = im.chapitre || '', t = c !== ch ? `<p class="gal-ch">${esc(nomChap(n, c))}</p>` : ''; ch = c;
    return t + tuile(im);
  }).join('');
  if(!h) return '<span class="aide">Rien dans la galerie.</span>';
  const du = j ? ordreImages().filter(im => ok(im) && dansJeu(j, im.id)) : [];
  const fi = chap ? ordreImages().filter(im => ok(im) && im.chapitre && dansSousArbre(im.chapitre, chap)) : [];   // V36 : les figurines d'abord, pour un pion
  const tete = (fi.length ? `<p class="gal-sec">${esc((trouver(P.chapitres, chap) || {}).nom || '')}</p>` + fi.map(tuile).join('') : '')
             + (du.length ? `<p class="gal-sec">Dans « ${esc(j.nom || 'Sans nom')} »</p>` + du.map(tuile).join('') : '');
  return tete ? tete + '<p class="gal-sec">Toute la galerie</p>' + h : h;
}
function rendreImages(){
  const d = $('imageDetail'); if(d.parentNode !== $('gal')) $('gal').appendChild(d);   // sur le téléphone, la fiche était sous une ligne : on la sort avant de tout refaire
  seg($('galSorte'), [['tous', 'Toutes'], ['anime', 'Animées'], ['fixe', 'Fixes'], ['son', 'Sons']], () => galSorte, v => { galSorte = v; rendreImages(); });   // V61 : les sons
  if(galJeu && !trouver(P.jeux, galJeu)) galJeu = '';   // V31 : « Toute la galerie », ou les images d'un jeu
  const J = galJeu ? trouver(P.jeux, galJeu) : null, cible = jeuGal(), gj = $('galJeux');
  gj.hidden = !P.jeux.length;
  gj.innerHTML = `<button type="button" data-jeu="" aria-pressed="${!J}">Toute la galerie <small>${P.images.length}</small></button>`
    + P.jeux.map(j => `<button type="button" data-jeu="${esc(j.id)}" aria-pressed="${j === J}"><i aria-hidden="true">🎮</i> ${esc(j.nom || 'Sans nom')} <small>${(j.images || []).length}</small></button>`).join('');
  $('galChapitre').hidden = !!J;
  const n = numeros(), passe = im => (galSorte === 'tous' || (galSorte === 'son' ? im.type === 'son' : im.type !== 'son' && (galSorte === 'anime') === anime(im))) && (!J || dansJeu(J, im.id));
  const compte = id => imsDe(id).filter(passe).length + sousChap(id).reduce((s, c) => s + compte(c.id), 0);
  const ligne = im => `<div class="li"><button type="button" class="ligne-image" data-i="${esc(im.id)}" aria-pressed="${im.id === sel.image}"><span class="li-num">${n[im.id] || ''}</span>`
    + `<i class="li-vign" aria-hidden="true" style="background-image:url('${esc(vign(im))}')"></i><span class="li-nom">${esc(im.nom || 'Sans nom')}</span>`
    + `<i class="badge${anime(im) ? ' anime' : im.type === 'son' ? ' son' : ''}">${motSorte(im)}</i></button>`
    + (cible ? `<button type="button" class="li-jeu" data-ajout="${esc(im.id)}" aria-pressed="${dansJeu(cible, im.id)}" aria-label="${dansJeu(cible, im.id) ? 'Retirer de' : 'Mettre dans'} « ${esc(cible.nom || 'Sans nom')} »">${dansJeu(cible, im.id) ? '✓' : '＋'}</button>` : '') + '</div>';   // V31
  const chapitre = c => {
    const k = compte(c.id); if((galSorte !== 'tous' || J) && !k) return '';
    const plie = plies.has(c.id), dedans = sousChap(c.id).map(chapitre).join('') + imsDe(c.id).filter(passe).map(ligne).join('');
    return `<div class="ch${plie ? ' plie' : ''}" data-ch="${esc(c.id)}"><div class="ch-tete" data-cible="${esc(c.id)}">`
      + `<button type="button" class="ch-pli" aria-expanded="${!plie}" aria-label="${plie ? 'Ouvrir' : 'Fermer'} le chapitre ${n[c.id]}"><span class="ch-fl" aria-hidden="true">▾</span><span class="ch-num">${n[c.id]}</span></button>`
      + `<b class="ch-nom" contenteditable="true" spellcheck="false" role="textbox" aria-label="Le titre du chapitre ${n[c.id]}">${esc(c.nom)}</b>`
      + `<small class="ch-compte">${k}</small><button type="button" class="ch-menu" aria-label="Le menu du chapitre ${n[c.id]}">⋯</button></div>`
      + `<div class="ch-corps">${dedans || '<p class="ch-vide">Vide : glisses-y une image, ou range-la ici depuis sa fiche.</p>'}</div></div>`;
  };
  const libres = imsDe('').filter(passe);
  const h = sousChap('').map(chapitre).join('') + (libres.length ? `<div class="ch a-classer" data-ch=""><div class="ch-tete" data-cible=""><span class="ch-num">·</span>`
    + `<b class="ch-nom">À classer</b><small class="ch-compte">${libres.length}</small></div><div class="ch-corps">${libres.map(ligne).join('')}</div></div>` : '');
  $('images').innerHTML = h || `<p class="aide">${J && !(J.images || []).length ? 'Aucune image dans « ' + esc(J.nom || 'Sans nom') + ' » pour l\'instant. Dans « Toute la galerie », touche ＋ au bout d\'une ligne, ou glisse l\'image sur « ' + esc(J.nom || 'Sans nom') + ' », en haut.'
    : galSorte === 'tous' ? (J ? 'Rien ici.' : 'La galerie est vide.') : galSorte === 'son' ? 'Aucun son ici.' : 'Rien ' + (galSorte === 'anime' ? 'd\'animé' : 'de fixe') + ' ici.'}</p>`;
  const im = trouver(P.images, sel.image);
  placerDetail(im);
  const montre = !!im && !d.hidden;
  vueImage(montre ? im : null);
  if(!montre) return;
  $('iNom').value = im.nom || '';
  $('iBase').textContent = im.type === 'photo' ? 'Une photo : fixe.' : im.type === 'son' ? 'Un son : une voix enregistrée (un témoignage, une histoire, un texte lu). Ici, ▶ pour l’écouter ; dans un jeu, il se joue quand le joueur touche 🎙.' : im.type === 'video' ? 'Une vidéo : animée. Ici, le haut-parleur 🔊 met le son ; dans un jeu, elle tourne en boucle sans le son, ou elle se joue une fois avec le son (dans son dossier : « Le son »).' : 'Un dessin animé, fait par Claude.';
  rendreRange(im);
  const fr = imsDe(im.chapitre || ''), i = fr.indexOf(im);
  $('iHaut').disabled = i <= 0; $('iBas').disabled = i < 0 || i >= fr.length - 1;
  $('iHaut').onclick = () => bougerImage(im, -1); $('iBas').onclick = () => bougerImage(im, 1);
  $('iJeuxChamp').hidden = !P.jeux.length;   // V31 : les jeux qui ont cette image dans leur sélection
  $('iJeux').innerHTML = P.jeux.map(j => `<button type="button" data-jeu="${esc(j.id)}" aria-pressed="${dansJeu(j, im.id)}">${esc(j.nom || 'Sans nom')}</button>`).join('');
  $('iJeux').onclick = ev => { const b = ev.target.closest('[data-jeu]'), j = b && trouver(P.jeux, b.dataset.jeu); if(j) mettreDansJeu(im, j, !dansJeu(j, im.id)); };
  const r = $('reglagesImage'); r.innerHTML = '';
  if(im.type === 'dessin') REGLAGES.forEach(([k, lib, opts]) => {
    const bloc = document.createElement('div'); bloc.className = 'champ';
    bloc.innerHTML = `<span class="lib" id="lib-${k}">${esc(lib)}</span><div class="seg" role="group" aria-labelledby="lib-${k}"></div>`;
    r.appendChild(bloc);
    seg(bloc.lastChild, opts, () => im.reglages[k], v => { im.reglages[k] = v; changer(true); vueImage(im); const b = $('images').querySelector(`[data-i="${CSS.escape(im.id)}"] .li-vign`); if(b) b.style.backgroundImage = `url('${vign(im)}')`; });
  });
  const p = pageCourante();
  $('iPoser').hidden = !p;
  if(p){ $('iPoser').textContent = 'Mettre cette image sur « ' + p.nom + ' »'; $('iPoser').onclick = () => { ajouter('image', im.id); choisirOnglet('page'); }; }
  const u = usages(im);
  $('iUtilise').textContent = u.length ? 'Utilisée dans : ' + u.join(' ; ') + '.' : 'Pas encore utilisée.';
  confirmer($('iSuppr'), () => {
    if(u.length){ etat('Cette image sert dans ' + u.join(' ; ') + ' : retire-la d\'abord de ces pages.', 'err'); return; }
    P.images.splice(P.images.indexOf(im), 1); P.jeux.forEach(j => { j.images = (j.images || []).filter(x => x !== im.id); }); sel.image = ''; galOuvert = LARGE.matches; verifierSelection(); changer(false); rendreImages();
  });
}
function placerDetail(im){   // l'ordinateur : à droite ; le téléphone : sous la ligne de l'image (toucher la ligne ouvre et referme)
  const d = $('imageDetail'), large = LARGE.matches, row = im ? $('images').querySelector(`.ligne-image[data-i="${CSS.escape(im.id)}"]`) : null;
  const bloc = row && (row.closest('.li') || row);   // V31 : la ligne et son ＋
  if(!large && bloc){ if(bloc.nextElementSibling !== d) bloc.after(d); }
  else if(d.parentNode !== $('gal')) $('gal').appendChild(d);
  d.classList.toggle('dedans', !large && !!row);
  d.hidden = !im || (!large && (!row || !galOuvert));
}
function rendreRange(im){
  const n = numeros();
  liste($('iRange'), [['', 'À classer']].concat(chapsOrdre().map(c => [c.id, nomChap(n, c.id)])), im.chapitre || '', v => rangerImage(im, v));
}
function rangerImage(im, ch, ref, apres){   // dans le chapitre ch : avant (ou après) l'image ref, sinon à la fin du chapitre
  const i0 = P.images.indexOf(im); if(i0 < 0) return;
  P.images.splice(i0, 1); im.chapitre = ch || '';
  let k = ref && ref !== im.id ? P.images.findIndex(x => x.id === ref) : -1;
  k = k >= 0 ? k + (apres ? 1 : 0) : finChapitre(im.chapitre);
  P.images.splice(k, 0, im);
  sel.image = im.id; galOuvert = true; ouvrirChemin(im.chapitre); changer(false); rendreImages();
  etat('« ' + (im.nom || 'Sans nom') + ' » : ' + (im.chapitre ? 'rangée dans ' + nomChap(numeros(), im.chapitre) : 'à classer') + '.', 'ok'); setTimeout(montrerEtat, 3000);
}
function bougerImage(im, d){   // plus haut, plus bas, dans son chapitre
  const fr = imsDe(im.chapitre || ''), autre = fr[fr.indexOf(im) + d]; if(!autre) return;
  const a = P.images.indexOf(im), b = P.images.indexOf(autre); P.images[a] = autre; P.images[b] = im;
  changer(false); rendreImages();
}
function nouveauChap(parent){
  const c = {id: nouvelId('ch'), nom: 'Nouveau chapitre', parent: parent || ''};
  P.chapitres.push(c); ouvrirChemin(parent); galSorte = 'tous'; galJeu = ''; changer(false); rendreImages();
  const t = $('images').querySelector(`.ch[data-ch="${CSS.escape(c.id)}"] > .ch-tete .ch-nom`); if(!t) return;
  t.scrollIntoView({block: 'nearest'}); t.focus();
  const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r);   // on écrit son titre tout de suite
}
function bougerChap(c, d){
  const fr = sousChap(c.parent || ''), autre = fr[fr.indexOf(c) + d]; if(!autre) return;
  const a = P.chapitres.indexOf(c), b = P.chapitres.indexOf(autre); P.chapitres[a] = autre; P.chapitres[b] = c;
  changer(false); rendreImages();
}
function mettreChapDans(c, parent){
  if(parent && dansSousArbre(parent, c.id)) return;
  P.chapitres.splice(P.chapitres.indexOf(c), 1); c.parent = parent || ''; P.chapitres.push(c);   // le dernier de son nouveau chapitre
  ouvrirChemin(c.id); changer(false); rendreImages();
  etat('« ' + (c.nom || 'Sans titre') + ' » est maintenant le chapitre ' + numeros()[c.id] + '.', 'ok'); setTimeout(montrerEtat, 3000);
}
function supprimerChap(c){   // son contenu (sous-chapitres, images) remonte dans le chapitre au-dessus, à sa place
  const p = c.parent || '', i = P.chapitres.indexOf(c), enfants = P.chapitres.filter(x => x.parent === c.id);
  const k = P.chapitres.slice(0, i).filter(x => x.parent !== c.id).length;
  P.chapitres = P.chapitres.filter(x => x !== c && x.parent !== c.id);
  enfants.forEach(x => { x.parent = p; });
  P.chapitres.splice(k, 0, ...enfants);
  P.images.forEach(im => { if(im.chapitre === c.id) im.chapitre = p; });
  plies.delete(c.id); garderPlies(); changer(false); rendreImages();
  etat('Chapitre « ' + (c.nom || 'Sans titre') + ' » supprimé : son contenu est ' + (p ? 'dans « ' + ((trouver(P.chapitres, p) || {}).nom || '') + ' »' : 'remonté d\'un niveau') + '.', 'ok'); setTimeout(montrerEtat, 3500);
}
function menuChapitre(id, x, y){
  const c = trouver(P.chapitres, id); if(!c) return;
  const n = numeros(), fr = sousChap(c.parent || ''), i = fr.indexOf(c);
  const h = `<p class="ctx-titre">${esc(nomChap(n, c.id))}</p>
    <button type="button" role="menuitem" data-a="nom"><i aria-hidden="true">✎</i>Changer son titre</button>
    <button type="button" role="menuitem" data-a="sous"><i aria-hidden="true">＋</i>Un sous-chapitre</button>
    <button type="button" role="menuitem" data-a="photo"><i aria-hidden="true">＋</i>Une photo, une vidéo ou un son ici</button>
    <hr>
    <button type="button" role="menuitem" data-a="haut"${i <= 0 ? ' disabled' : ''}><i aria-hidden="true">↑</i>Plus haut</button>
    <button type="button" role="menuitem" data-a="bas"${i >= fr.length - 1 ? ' disabled' : ''}><i aria-hidden="true">↓</i>Plus bas</button>
    <button type="button" role="menuitem" data-a="dans"><i aria-hidden="true">↳</i>Le mettre dans…</button>${P.jeux.length ? '<hr>' + P.jeux.map(j => `<button type="button" role="menuitem" data-a="tout:${esc(j.id)}"${imsSous(c.id).length ? '' : ' disabled'}><i aria-hidden="true">🎮</i>Toutes ses images dans « ${esc(j.nom || 'Sans nom')} »</button>`).join('') : ''}
    <hr>
    <button type="button" role="menuitem" class="danger" data-a="suppr"><i aria-hidden="true">🗑</i><span>Supprimer le chapitre</span></button>`;
  ouvrirCtx(h, x, y, (a, b) => {
    if(a === 'suppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.querySelector('span').textContent = 'Sûr ? Toucher encore'; return; } fermerCtx(); supprimerChap(c); return; }
    if(a === 'dans'){
      redessinerCtx(`<p class="ctx-titre">Mettre « ${esc(c.nom || 'Sans titre')} » dans…</p>` + [['', 'Au premier niveau']].concat(chapsOrdre().filter(x => !dansSousArbre(x.id, c.id)).map(x => [x.id, nomChap(n, x.id)]))
        .map(([v, t]) => `<button type="button" role="menuitem" data-a="vers:${esc(v)}"${v === (c.parent || '') ? ' disabled' : ''}><i aria-hidden="true">${v ? '↳' : '⇤'}</i>${esc(t)}</button>`).join(''), '');
      return;
    }
    fermerCtx();
    if(a === 'nom'){ const t = $('images').querySelector(`.ch[data-ch="${CSS.escape(c.id)}"] > .ch-tete .ch-nom`); if(t){ t.focus(); const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
    else if(a === 'sous') nouveauChap(c.id);
    else if(a === 'photo') ajouterFichier(c.id);
    else if(a === 'haut' || a === 'bas') bougerChap(c, a === 'haut' ? -1 : 1);
    else if(a.startsWith('vers:')) mettreChapDans(c, a.slice(5));
    else if(a.startsWith('tout:')) mettreDansJeu(imsSous(c.id), trouver(P.jeux, a.slice(5)), true);   // V31
  });
}
function menuImageGal(id, x, y){
  const im = trouver(P.images, id); if(!im) return;
  const n = numeros(), fr = imsDe(im.chapitre || ''), i = fr.indexOf(im), titre = `<p class="ctx-titre">${n[im.id] ? n[im.id] + ' ' : ''}${esc(im.nom || 'Sans nom')}</p>`;
  const h = titre + `<button type="button" role="menuitem" data-a="haut"${i <= 0 ? ' disabled' : ''}><i aria-hidden="true">↑</i>Plus haut</button>
    <button type="button" role="menuitem" data-a="bas"${i >= fr.length - 1 ? ' disabled' : ''}><i aria-hidden="true">↓</i>Plus bas</button>
    <button type="button" role="menuitem" data-a="ranger"><i aria-hidden="true">↳</i>Ranger dans…</button>`
    + (P.jeux.length ? '<hr>' + P.jeux.map(j => `<button type="button" role="menuitem" data-a="jeu:${esc(j.id)}"><i aria-hidden="true">${dansJeu(j, im.id) ? '−' : '＋'}</i>${dansJeu(j, im.id) ? 'Retirer de' : 'Mettre dans'} « ${esc(j.nom || 'Sans nom')} »</button>`).join('') : '');   // V31
  ouvrirCtx(h, x, y, a => {
    if(a === 'ranger'){
      redessinerCtx(titre + [['', 'À classer']].concat(chapsOrdre().map(c => [c.id, nomChap(n, c.id)]))
        .map(([v, t]) => `<button type="button" role="menuitem" data-a="vers:${esc(v)}"${v === (im.chapitre || '') ? ' disabled' : ''}><i aria-hidden="true">↳</i>${esc(t)}</button>`).join(''), '');
      return;
    }
    fermerCtx();
    if(a === 'haut' || a === 'bas') bougerImage(im, a === 'haut' ? -1 : 1);
    else if(a.startsWith('vers:')) rangerImage(im, a.slice(5));
    else if(a.startsWith('jeu:')){ const j = trouver(P.jeux, a.slice(4)); if(j) mettreDansJeu(im, j, !dansJeu(j, im.id)); }
  });
}
const IM = $('images');
IM.addEventListener('click', ev => {
  if(Date.now() - sansClicGal < 500) return;   // on vient de glisser une image, ou d'ouvrir son menu
  const pli = ev.target.closest('.ch-pli');
  if(pli){ const id = pli.closest('.ch').dataset.ch; if(plies.has(id)) plies.delete(id); else plies.add(id); garderPlies(); rendreImages(); return; }
  const m = ev.target.closest('.ch-menu');
  if(m){ const r = m.getBoundingClientRect(); menuChapitre(m.closest('.ch').dataset.ch, r.left, r.bottom + 4); return; }
  const aj = ev.target.closest('.li-jeu');   // V31 : ＋ / ✓ au bout de la ligne : dans le jeu, ou non
  if(aj){ const im = trouver(P.images, aj.dataset.ajout), j = jeuGal(); if(im && j) mettreDansJeu(im, j, !dansJeu(j, im.id)); return; }
  const b = ev.target.closest('.ligne-image');
  if(b){ if(b.dataset.i === sel.image && !LARGE.matches) galOuvert = !galOuvert; else { sel.image = b.dataset.i; galOuvert = true; } rendreImages(); }
});
IM.addEventListener('input', ev => {   // le titre d'un chapitre, écrit en le touchant
  const t = ev.target.closest('.ch-nom'), ch = t && t.closest('.ch'), c = ch && trouver(P.chapitres, ch.dataset.ch); if(!c) return;
  c.nom = t.textContent.replace(/\s+/g, ' ').trim(); changer(false);
});
IM.addEventListener('keydown', ev => { const t = ev.target.closest('.ch-nom'); if(t && (ev.key === 'Enter' || ev.key === 'Escape')){ ev.preventDefault(); ev.stopPropagation(); t.blur(); } });
IM.addEventListener('focusout', ev => {
  const t = ev.target.closest ? ev.target.closest('.ch-nom') : null, ch = t && t.closest('.ch'), c = ch && trouver(P.chapitres, ch.dataset.ch); if(!c) return;
  if(!c.nom){ c.nom = 'Sans titre'; changer(false); }
  t.textContent = c.nom; t.scrollLeft = 0;
  const im = trouver(P.images, sel.image); if(im && !$('imageDetail').hidden) rendreRange(im);
});
IM.addEventListener('paste', ev => { if(!ev.target.closest('.ch-nom')) return; ev.preventDefault(); document.execCommand('insertText', false, ((ev.clipboardData || window.clipboardData).getData('text') || '').replace(/\s+/g, ' ')); });
IM.addEventListener('contextmenu', ev => {
  if(ev.target.closest('.ch-nom, #imageDetail')) return;   // le titre qu'on écrit, la fiche : leur menu habituel
  const b = ev.target.closest('.ligne-image'), t = ev.target.closest('.ch-tete'); if(!b && !t) return;
  ev.preventDefault();
  if((glisse && glisse.actif) || (ev.pointerType && ev.pointerType !== 'mouse')) return;   // l'appui long s'en occupe
  if(b) menuImageGal(b.dataset.i, ev.clientX, ev.clientY);
  else if(t.dataset.cible) menuChapitre(t.dataset.cible, ev.clientX, ev.clientY);
});
// glisser une image vers un chapitre (la souris : tout de suite ; le doigt : après un appui long, sinon il fait défiler la liste)
function saisir(g){
  const r = g.b.getBoundingClientRect(), f = g.b.cloneNode(true);
  f.classList.add('fantome'); f.removeAttribute('data-i'); f.removeAttribute('aria-pressed'); f.setAttribute('aria-hidden', 'true');
  f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; f.style.width = r.width + 'px';
  document.body.appendChild(f); g.fantome = f;
  g.b.classList.add('saisie'); IM.classList.add('tri');
  try{ g.b.setPointerCapture(g.pid); }catch(er){}
}
function deplacer(g, x, y){
  g.fantome.style.transform = `translate(${x - g.x0}px,${y - g.y0}px)`;
  IM.querySelectorAll('.cible,.cible-avant,.cible-apres').forEach(n => n.classList.remove('cible', 'cible-avant', 'cible-apres'));
  $('galJeux').querySelectorAll('.cible').forEach(n => n.classList.remove('cible'));
  const s = document.elementFromPoint(x, y), r = s && s.closest('#images .ligne-image'), t = s && s.closest('#images .ch-tete'), c = s && s.closest('#images .ch'), jb = s && s.closest('#galJeux [data-jeu]');
  g.cible = null;
  if(jb){ if(jb.dataset.jeu){ g.cible = {jeu: jb.dataset.jeu}; jb.classList.add('cible'); } }   // V31 : sur le nom d'un jeu : dans ce jeu
  else if(r === g.b){ /* sur elle-même : rien */ }
  else if(r){ const q = r.getBoundingClientRect(), apres = y > q.top + q.height/2, im = trouver(P.images, r.dataset.i); g.cible = {ch: im ? im.chapitre || '' : '', ref: r.dataset.i, apres}; r.classList.add(apres ? 'cible-apres' : 'cible-avant'); }
  else if(t){ g.cible = {ch: t.dataset.cible}; t.classList.add('cible'); }
  else if(c){ g.cible = {ch: c.dataset.ch}; c.querySelector('.ch-tete').classList.add('cible'); }
  const pn = $('panneau'), z = pn.getBoundingClientRect();   // près du bord : la liste défile
  if(!jb){ if(y < z.top + 48) pn.scrollTop -= 14; else if(y > z.bottom - 48) pn.scrollTop += 14; }   // sur les jeux, en haut : elle ne défile pas
}
function lacher(g){
  if(g.fantome) g.fantome.remove();
  g.b.classList.remove('saisie'); IM.classList.remove('tri');
  IM.querySelectorAll('.cible,.cible-avant,.cible-apres').forEach(n => n.classList.remove('cible', 'cible-avant', 'cible-apres'));
  $('galJeux').querySelectorAll('.cible').forEach(n => n.classList.remove('cible'));
}
IM.addEventListener('pointerdown', ev => {
  const b = ev.target.closest('.ligne-image'); if(!b || ev.button > 0) return;
  const g = {b, id: b.dataset.i, pid: ev.pointerId, x0: ev.clientX, y0: ev.clientY, actif: false, souris: ev.pointerType === 'mouse'};
  if(!g.souris) g.minuterie = setTimeout(() => {
    if(glisse !== g) return;
    g.actif = g.long = true; saisir(g);
    try{ if(navigator.vibrate) navigator.vibrate(12); }catch(er){}
  }, 420);
  glisse = g;
});
IM.addEventListener('pointermove', ev => {
  const g = glisse; if(!g || ev.pointerId !== g.pid) return;
  if(!g.actif){
    if(Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) < 8) return;
    if(!g.souris){ clearTimeout(g.minuterie); glisse = null; return; }   // le doigt fait défiler la liste
    g.actif = true; saisir(g);
  }
  ev.preventDefault(); g.bouge = true;
  deplacer(g, ev.clientX, ev.clientY);
});
IM.addEventListener('touchmove', ev => { if(glisse && glisse.actif) ev.preventDefault(); }, {passive: false});
const finGlisse = ev => {
  const g = glisse; if(!g || ev.pointerId !== g.pid) return;
  clearTimeout(g.minuterie); glisse = null;
  if(!g.actif) return;
  sansClicGal = Date.now(); lacher(g);
  const im = trouver(P.images, g.id); if(!im || ev.type !== 'pointerup') return;
  if(g.bouge && g.cible && g.cible.jeu) mettreDansJeu(im, trouver(P.jeux, g.cible.jeu), true);   // V31 : lâchée sur le nom d'un jeu
  else if(g.bouge && g.cible) rangerImage(im, g.cible.ch, g.cible.ref, g.cible.apres);
  else if(!g.bouge && g.long) menuImageGal(g.id, ev.clientX, ev.clientY);   // appui long sans bouger : son menu
};
IM.addEventListener('pointerup', finGlisse); IM.addEventListener('pointercancel', finGlisse);
LARGE.addEventListener('change', () => { if(onglet === 'images') rendreImages(); });
function ajouterFichier(ch){   // ch : le chapitre où la ranger (null : celui de l'image choisie)
  if(!cle){ ouvrirCle('Pour ajouter une photo ou une vidéo, il faut d\'abord ta clé GitHub (une fois sur cet appareil) : elle est envoyée sur ton site.'); return; }
  chAjout = ch; jeuAjout = galJeu; $('fichierPhoto').click();
}
$('galChapitre').onclick = () => nouveauChap('');
$('galJeux').onclick = ev => { const b = ev.target.closest('[data-jeu]'); if(!b || Date.now() - sansClicGal < 500) return; galJeu = b.dataset.jeu; rendreImages(); };   // V31
$('nouvellePhoto').onclick = () => ajouterFichier(null);
$('nouveauDessin').onclick = () => {   // une autre version du dessin choisi (ou du premier), rangée avec lui
  const s = trouver(P.images, sel.image), src = s && s.type === 'dessin' ? s : P.images.find(x => x.type === 'dessin');
  const im = {id: nouvelId('i'), nom: 'Le manoir (autre version)', type: 'dessin', base: 'manoir', reglages: clone(src ? src.reglages : REGLAGES_DEPART), chapitre: src ? src.chapitre || '' : ''};
  P.images.splice(finChapitre(im.chapitre), 0, im); sel.image = im.id; galOuvert = true; ouvrirChemin(im.chapitre); galSorte = 'tous';
  const jd = galJeu && trouver(P.jeux, galJeu); if(jd) jd.images.push(im.id);   // V31 : dans la vue d'un jeu : dans ce jeu aussi
  changer(true); rendreImages(); $('iNom').focus(); $('iNom').select();
};
$('iNom').oninput = () => { const im = trouver(P.images, sel.image); if(!im) return; im.nom = $('iNom').value; const c = $('images').querySelector(`[data-i="${CSS.escape(im.id)}"] .li-nom`); if(c) c.textContent = im.nom; changer(); };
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
async function afficheVideo(f){   // V30 : l'image d'attente d'une vidéo (sa première image, en JPEG) : la vignette, et l'image « fixe »
  const url = URL.createObjectURL(f), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  try{
    await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = ko; setTimeout(() => ko(new Error('délai')), 20000); v.src = url; });
    await new Promise(ok => { v.onseeked = ok; setTimeout(ok, 6000); v.currentTime = Math.min(.1, (v.duration || 1)/2); });   // V76 : sans réponse du navigateur, l'image où elle est (jamais d'attente sans fin)
    const k = Math.min(1, 1600/Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(v.videoWidth*k)); c.height = Math.max(1, Math.round(v.videoHeight*k));
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .85);
  } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
}
async function petite(data){   // V31 : la petite vignette (360 px au plus) d'une photo, ou de l'image d'attente d'une vidéo : pour la liste et « Choisir »
  const img = new Image(); await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = data; });
  const k = Math.min(1, 360/Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth*k)); c.height = Math.max(1, Math.round(img.naturalHeight*k));
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .74);
}
function dureeSon(f){   // V61 : la durée d'un son (en secondes ; 0 si l'appareil ne la donne pas)
  return new Promise(ok => { const u = URL.createObjectURL(f), a = document.createElement('audio'), fin = d => { URL.revokeObjectURL(u); ok(d > 0 && isFinite(d) ? Math.round(d*10)/10 : 0); };
    a.preload = 'metadata'; a.onloadedmetadata = () => fin(a.duration); a.onerror = () => fin(0); setTimeout(() => fin(0), 8000); a.src = u; });
}
const enB64 = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = ko; r.readAsDataURL(f); });
const sorteFichier = f => /^audio\//.test(f.type) || (!/^video\//.test(f.type) && /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(f.name || '')) ? 'son'   // V61 : une voix enregistrée
  : /^video\//.test(f.type) || /\.(mp4|webm)$/i.test(f.name || '') ? 'video' : 'photo';
const tropLourd = f => { const s = sorteFichier(f); return s === 'son' && f.size > 10e6 ? 'Ce son est trop lourd (plus de 10 Mo) : prends-en un plus court.'
  : s === 'video' && f.size > 25e6 ? 'Cette vidéo est trop lourde (plus de 25 Mo) : prends-en une plus courte.' : ''; };
const raisonFichier = async (r, f) => { const s = sorteFichier(f); return r && typeof r.status === 'number' ? await raison(r) : s === 'son' ? 'Ce son ne s\'ouvre pas ici (format inconnu ?).'
  : s === 'video' ? 'Cette vidéo ne s\'ouvre pas ici (format inconnu ?).' : 'Cette photo ne s\'ouvre pas ici (format inconnu ?).'; };
async function envoyerFichier(f, ch, nom0){   // V76 : envoie f (une photo, une vidéo, un son) sur le site ; rend sa fiche pour la galerie (à ranger)
  const s = sorteFichier(f), son = s === 'son', video = s === 'video';
  const id = nouvelId('i'), nom = String(nom0 || '').trim().slice(0, 60) || (f.name || '').replace(/\.[^.]+$/, '').slice(0, 40) || (son ? 'Son' : video ? 'Vidéo' : 'Photo');
  let im;
  if(son){
    const ext = (/\.([a-z0-9]{2,4})$/i.exec(f.name || '') || [])[1] || ({'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'm4a', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/webm': 'webm', 'audio/opus': 'opus'})[f.type] || 'm4a';
    const fichier = 'images/' + id + '.' + ext.toLowerCase(), duree = await dureeSon(f);
    const arbre = await envoyer([{chemin: 'atelier/' + fichier, b64: await enB64(f)}], 'Atelier : un son ajouté le ' + quand(new Date()));
    apercuSrc[id] = URL.createObjectURL(f);   // en attendant que le site soit à jour
    im = {id, nom, type: 'son', fichier, sha: arbre[0].sha, duree, chapitre: ch};
  }
  else if(video){
    const affiche = await afficheVideo(f), ext = /webm/i.test(f.type) || /\.webm$/i.test(f.name || '') ? 'webm' : 'mp4';
    const fichier = 'images/' + id + '.' + ext, fa = 'images/' + id + '.jpg';
    const v = await petite(affiche), fv = 'images/' + id + '-v.jpg';   // V31 : et sa petite vignette
    const arbre = await envoyer([{chemin: 'atelier/' + fichier, b64: await enB64(f)}, {chemin: 'atelier/' + fa, b64: affiche.split(',')[1]}, {chemin: 'atelier/' + fv, b64: v.split(',')[1]}], 'Atelier : une vidéo ajoutée le ' + quand(new Date()));
    apercuSrc[id] = URL.createObjectURL(f); apercuSrc[id + '#a'] = affiche; apercuSrc[id + '#v'] = v;   // en attendant que le site soit à jour
    im = {id, nom, type: 'video', fichier, sha: arbre[0].sha, affiche: fa, shaAffiche: arbre[1].sha, vignette: fv, chapitre: ch};
  } else {
    const data = await reduirePhoto(f), fichier = 'images/' + id + '.jpg', v = await petite(data), fv = 'images/' + id + '-v.jpg';
    const arbre = await envoyer([{chemin: 'atelier/' + fichier, b64: data.split(',')[1]}, {chemin: 'atelier/' + fv, b64: v.split(',')[1]}], 'Atelier : une photo ajoutée le ' + quand(new Date()));
    apercuSrc[id] = data; apercuSrc[id + '#v'] = v;
    im = {id, nom, type: 'photo', fichier, sha: arbre[0].sha, vignette: fv, chapitre: ch};
  }
  return im;
}
$('fichierPhoto').onchange = async ev => {
  const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
  const ch = chAjout !== null ? chAjout : ((trouver(P.images, sel.image) || {}).chapitre || ''); chAjout = null;
  const jA = trouver(P.jeux, jeuAjout || galJeu) || null; jeuAjout = '';   // V31 : depuis la vue d'un jeu : dans ce jeu aussi
  if(!f || enCours) return;
  const s = sorteFichier(f), son = s === 'son', video = s === 'video', lourd = tropLourd(f);
  if(lourd){ etat(lourd, 'err'); return; }
  enCours = true; etat(son ? 'Envoi du son sur ton site…' : video ? 'Envoi de la vidéo sur ton site…' : 'Envoi de la photo sur ton site…');
  try{
    const im = await envoyerFichier(f, ch), id = im.id;
    P.images.splice(finChapitre(ch), 0, im); sel.image = id; galOuvert = true; ouvrirChemin(ch); galSorte = 'tous';
    if(jA) jA.images.push(id);
    changer(true); rendreImages(); montrerEtat(); etat((son ? 'Son ajouté ✓' : video ? 'Vidéo ajoutée ✓' : 'Photo ajoutée ✓') + (ch ? ' (dans ' + nomChap(numeros(), ch) + ')' : '') + (jA ? ', et dans « ' + (jA.nom || 'Sans nom') + ' »' : ''), 'ok');
  }catch(r){ etat(await raisonFichier(r, f), 'err'); }
  finally{ enCours = false; }
};

/* ---------- V76 (Luc, 09/12 : « la liste correctement des éléments à demander, des vidéos qu'on pourrait peut-être demander à Google Flow. Mais cette liste doit être
   extractable depuis l'application […] une touche qui permettra de ressortir les demandes, toutes les demandes. Et qu'on sache les remettre rapidement […] Il faudrait une
   page de récap de toutes les images à intégrer avec leur thème sur une seule page, et ça les enregistre directement dans l'application au bon endroit ») :
   « Les images à faire » du jeu. Toute case du jeu qui a ce qu'elle doit montrer (un fond, une image, la vidéo d'une touche, chaque photo, figurine, carte,
   enregistrement d'une énigme, le visage, la figurine, la vidéo d'un personnage), rangée par page (son thème), numérotée ; sa demande toute prête (ChatGPT, ou
   Google Flow pour une vidéo) ; « Copier toutes les demandes » ; 📎 sur une ligne (ou un fichier lâché dessus) : envoyé sur le site et mis à sa place ;
   « Déposer plusieurs fichiers » : chacun à la ligne dont son nom porte le numéro (01, 02…). ---------- */
const VID_MOT = /vid[ée]o/i, MOT_SORTE = {image: 'une image', video: 'une vidéo (Google Flow)', enreg: 'une vidéo ou un enregistrement'};
const deN = n => (/^[aeiouyàâäéèêëîïôöûüh]/i.test(n) ? 'd’' : 'de ') + n;   // « la vidéo d’Inès », « de Paul »
function emplacements(j){   // [{n, cle, theme, page, quoi, sorte, kd, X, ch, idee, im, poser, ecrire}] : dans l'ordre des pages, puis les personnages
  const L = [], ok = v => typeof v === 'string' && !!v.trim();
  const ajout = (theme, page, ch, quoi, o, k, kIdee, sorte, kd, X) => {
    const v = o[k], im = typeof v === 'string' && v ? trouver(P.images, v) : null;
    if(sorte === 'video') quoi = quoi.replace(/^Une (image|photo)/, 'Une vidéo').replace(/^L’image/, 'La vidéo').replace(/^La photo/, 'La vidéo');   // V84 : une vidéo s'appelle une vidéo
    L.push({cle: (page ? page.id : 'jeu') + '|' + ch.join('.'), theme, page: page ? page.id : '', quoi, sorte, kd, X: X || null, ch, idee: o[kIdee], im: im ? im.id : '',
            poser: x => { o[k] = x; }, ecrire: t => { o[kIdee] = t; }});
  };
  toutes(j).forEach(p => {
    const th = p.nom || 'Sans nom';
    (p.fonds || []).forEach((F, i) => { if(ok(F.montrer)) ajout(th, p, ['fonds', i, 'image'], p.fonds.length > 1 ? 'Le fond ' + (i + 1) : 'Le fond', F, 'image', 'montrer', VID_MOT.test(F.montrer) ? 'video' : 'image', 'fond'); });
    (p.elements || []).forEach((e, i) => {
      if(e.type === 'image' && ok(e.montrer)) ajout(th, p, ['elements', i, 'image'], 'Une image de la page', e, 'image', 'montrer', e.son || VID_MOT.test(e.montrer) ? 'video' : 'image', 'photo');
      const fv = e.fonction; if(e.type === 'touche' && fv && fv.type === 'video' && ok(fv.idee)) ajout(th, p, ['elements', i, 'fonction', 'video'], 'La vidéo de la touche « ' + (e.texte || '') + ' »', fv, 'video', 'idee', 'video', 'video');
    });
    if(p.type === 'enigme' && p.enigme && typeof p.enigme === 'object') emplacementsQ(p, ajout);
  });
  (j.personnages || []).map(id => trouver(P.personnages, id)).filter(Boolean).forEach(f => {
    const th = 'Les personnages', n = deN(f.nom || 'ce personnage');
    if(ok(f.photoIdee)) ajout(th, null, ['perso', f.id, 'photo'], 'Le visage ' + n, f, 'photo', 'photoIdee', 'image', 'portrait');
    if(ok(f.pionIdee)) ajout(th, null, ['perso', f.id, 'pion'], 'La figurine ' + n, f, 'pion', 'pionIdee', 'image', 'pion');
    if(ok(f.videoIdee)) ajout(th, null, ['perso', f.id, 'video'], 'La vidéo ' + n, f, 'video', 'videoIdee', 'video', 'video');
  });
  const U = [], vus = new Map();   // V84 : une même demande (même sorte, même description) deux fois dans le jeu : une seule ligne ; la poser la pose partout
  L.forEach(s => { const c = String(s.idee || '').trim() ? s.sorte + '|' + String(s.idee).trim() : ''; const d = c && vus.get(c);
    if(!d){ if(c) vus.set(c, s); U.push(s); return; }
    const p0 = d.poser, e0 = d.ecrire; d.poser = x => { p0(x); s.poser(x); }; d.ecrire = t => { e0(t); s.ecrire(t); }; if(!s.im) d.im = '';   /* faite seulement si elle est faite partout */ (d.aussi = d.aussi || []).push(s.cle); });
  U.forEach((s, i) => { s.n = i + 1; });
  return U;
}
function emplacementsQ(p, ajout){   // dans une énigme, partout : « xIdee » à côté de « x » (photo, pion, enreg…), « idee » à côté d'une photo, d'une vidéo, d'une image ; le plan
  const X = p.enigme, th = p.nom || X.titre || 'Une énigme', R = X.ordre || {}, vu = new Set(), ok = v => typeof v === 'string' && !!v.trim();
  const sorteDe = (k, idee, ch) => k === 'enreg' ? 'enreg' : k === 'video' || (ch[0] === 'ordre' && R.sorte === 'videos') || (k !== 'pion' && VID_MOT.test(idee)) ? 'video' : 'image';
  const kdDe = (ch, k) => k === 'pion' || ch[0] === 'grille' ? 'pion' : ch[0] === 'personnages' ? 'portrait' : ch.includes('cartes') && ch.includes('liste') ? 'carte'
    : ch[0] === 'ordre' && ch[1] === 'liste' ? 'case' : ch[0] === 'ordre' ? 'puzzle' : 'photo';
  const nom = (ch, o, k) => {
    const n = o.nom || '', d = ch[ch.length - 1];
    if(k === 'pion' || (ch[0] === 'grille' && n)) return 'La figurine de ' + (n || 'ce personnage');
    if(k === 'enreg') return 'L’enregistrement de ' + (n || 'ce personnage');
    if(ch[0] === 'personnages') return 'La photo de ' + (n || 'ce personnage');
    if(ch.includes('cartes') && ch.includes('liste')) return 'La carte « ' + n + ' »';
    if(ch[0] === 'ordre' && ch[1] === 'liste') return (R.sorte === 'videos' ? 'La vidéo ' : 'L’image ') + (+ch[2] + 1) + (o.texte ? ' : ' + o.texte : '');
    if(ch[0] === 'ordre') return 'La photo du puzzle';
    if(ch[0] === 'plan') return 'La photo du plan';
    if(ch[0] === 'messages') return 'L’image du message ' + ({bon: '« Bonne réponse »', faux: '« Mauvaise réponse »', attente: '« En attente »'}[d] || '« ' + d + ' »');
    if(ch[0] === 'plus' && ch[1] === 'photo') return 'La photo ' + (+ch[2] + 2) + ' de l’énigme';
    if(ch[0] === 'plus' && ch[1] === 'video') return 'La vidéo ' + (+ch[2] + 2) + ' de l’énigme';
    if(ch[0] === 'video') return 'La vidéo de l’énigme';
    if(!ch.length && k === 'photo') return 'La photo de l’énigme';
    return n ? 'L’image de « ' + n + ' »' : 'Une image de l’énigme';
  };
  const va = (o, ch) => {
    if(!o || typeof o !== 'object' || vu.has(o)) return; vu.add(o);
    if(Array.isArray(o)){ o.forEach((x, i) => va(x, ch.concat(i))); return; }
    Object.keys(o).forEach(c => { const m = /^(.+)Idee$/.exec(c), k = m && m[1];
      if(k && ok(o[c]) && typeof o[k] === 'string'){ const s = sorteDe(k, o[c], ch); ajout(th, p, ['enigme'].concat(ch, k), nom(ch, o, k), o, k, c, s, s === 'image' ? kdDe(ch, k) : 'video', X); } });
    if(ok(o.idee)){ const k = ch.length === 1 && ch[0] === 'plan' ? 'fond' : ['photo', 'video', 'image'].find(x => typeof o[x] === 'string');
      if(k){ const s = sorteDe(k, o.idee, ch); ajout(th, p, ['enigme'].concat(ch, k), nom(ch, o, k), o, k, 'idee', s, s === 'image' ? kdDe(ch, k) : 'video', X); } }
    Object.keys(o).forEach(c => { if(o[c] && typeof o[c] === 'object') va(o[c], ch.concat(c)); });
  };
  va(X, []);
}
function demandeEmpl(j, s){   // la demande à copier : pour ChatGPT (une image) ou Google Flow (une vidéo)
  const idee = String(s.idee || '').trim(), ctx = 'C’est pour « ' + (j.nom || 'un jeu') + ' », un jeu d’enquête (la page « ' + s.theme + ' »). ';
  if(s.sorte !== 'image'){
    const m = /(\d+(?:[.,]\d+)?)\s*(?:s\b|sec|secondes?)/i.exec(idee), d = m ? Math.max(1, Math.round(parseFloat(m[1].replace(',', '.')))) : 8;
    return 'Crée une vidéo réaliste de ' + d + ' secondes (Google Flow), au format paysage 16:9, caméra stable, sans aucun texte écrit ni sous-titre, l’essentiel au milieu de l’image (elle sera recadrée sur un téléphone)'
      + (s.sorte === 'enreg' || /\b(son|parle|dit|voix|crie|sonne|raconte|chante)\b/i.test(idee) ? ', avec le son' : '') + '. ' + ctx + 'Ce qu’elle doit montrer : ' + idee;
  }
  if(s.kd === 'fond') return 'Crée une photo réaliste, au format paysage 16:9, sans aucun texte écrit dans l’image : c’est le fond d’une page (tout l’écran) ; l’essentiel doit être au milieu (l’image sera recadrée en hauteur sur un téléphone). ' + ctx + 'Ce qu’elle doit montrer : ' + idee;
  const X = s.X || {titre: j.nom || 'un jeu', ordre: {liste: []}}, i = s.ch.indexOf('liste');
  return demandeImage(X, {k: s.kd, idee, i: i >= 0 ? +s.ch[i + 1] || 0 : 0});
}
function texteDemandes(j, tout){   // toutes les demandes, à coller d'un coup (dans un mail, une note, ou une à une dans ChatGPT et Google Flow)
  const L = emplacements(j), A = L.filter(s => tout || !s.im), d2 = n => String(n).padStart(2, '0');
  let t = '« ' + (j.nom || 'Sans nom') + ' » : les images et les vidéos à demander (' + L.filter(s => !s.im).length + ' à faire, sur ' + L.length + ')\n'
    + 'Pour les remettre : l’atelier › ce jeu › « Les images à faire » : 📎 sur sa ligne ; ou « Déposer plusieurs fichiers », chaque fichier nommé par son numéro (01, 02…).\n';
  let th = null;
  A.forEach(s => { if(s.theme !== th){ th = s.theme; t += '\n=== ' + th + ' ===\n'; }
    t += '\n' + d2(s.n) + '. ' + s.quoi + ' : ' + MOT_SORTE[s.sorte] + (s.im ? ', faite' : ', à faire') + '\n' + demandeEmpl(j, s) + '\n'; });
  return t;
}
function chapJeu(j){   // le chapitre de la galerie où vont les fichiers du jeu : le sien (à son nom), fait une fois
  let c = j.chapitre && trouver(P.chapitres, j.chapitre);
  if(!c){ const nom = j.nom || 'Sans nom'; c = P.chapitres.find(x => !x.parent && x.nom === nom);
    if(!c){ c = {id: nouvelId('ch'), nom, parent: ''}; P.chapitres.push(c); } j.chapitre = c.id; }
  return c.id;
}
async function poserFichiers(paires){   // [[cle, fichier]] : chacun envoyé sur le site, rangé dans le chapitre du jeu, puis mis à sa place
  const j = jeuCourant(); if(!j || !paires.length) return 0;
  if(enCours){ etat('Une sauvegarde est en cours : tes fichiers partent juste après…');   // (une copie du jour, un envoi) : on l'attend, plutôt que de refuser
    const t0 = Date.now(); while(enCours && Date.now() - t0 < 90000) await new Promise(r => setTimeout(r, 300));
    if(enCours){ etat('Un envoi est encore en cours : réessaie dans un moment.', 'err'); return 0; } }
  if(!cle){ ouvrirCle('Pour mettre une photo ou une vidéo à sa place, il faut d\'abord ta clé GitHub (une fois sur cet appareil) : elle est envoyée sur ton site.'); return 0; }
  let ok = 0, der = ''; const err = [];
  enCours = true;
  try{
    for(const [c, f] of paires){
      const s0 = emplacements(j).find(x => x.cle === c); if(!s0) continue;
      const lourd = tropLourd(f); if(lourd){ err.push(lourd); continue; }
      etat('Envoi de « ' + s0.quoi + ' » sur ton site…' + (paires.length > 1 ? ' (' + (ok + err.length + 1) + ' sur ' + paires.length + ')' : ''));
      try{
        const ch = chapJeu(j), im = await envoyerFichier(f, ch, s0.quoi + ' · ' + s0.theme);
        P.images.splice(finChapitre(ch), 0, im); if(!j.images.includes(im.id)) j.images.push(im.id);
        (emplacements(j).find(x => x.cle === c) || s0).poser(im.id); ok++; der = s0.quoi;
        changer(true); if(onglet === 'afaire') rendreAfaire();
      }catch(r){ err.push(await raisonFichier(r, f)); }
    }
  } finally { enCours = false; }
  if(onglet === 'afaire') rendreAfaire();
  if(onglet === 'jeu' && jOng === 'images') rendreStory();   // V88
  rendreMenu();   // le compteur « à faire / en tout » du menu suit
  if(err.length) etat(err[0] + (ok ? ' (' + ok + ' autre' + (ok > 1 ? 's' : '') + ' mis à leur place)' : ''), 'err');
  else if(ok) etat(ok > 1 ? ok + ' fichiers sont à leur place ✓' : '« ' + der + ' » est à sa place ✓', 'ok');
  return ok;
}
let afTout = false, afCle = '';
function rendreAfaire(){
  const j = jeuCourant(), box = $('afListe'); if(!j || !box) return;
  const L = emplacements(j), n = L.filter(s => !s.im).length, A = L.filter(s => afTout || !s.im), haut = $('panneau').scrollTop;
  $('afAide').textContent = L.length ? 'Chaque image, vidéo ou enregistrement que ce jeu attend, avec ce qu’il doit montrer, rangé par page. « Copier la demande » : colle-la dans ChatGPT (une image) ou Google Flow (une vidéo). 📎 : ton fichier est mis à sa place, tout de suite.'
    : 'Rien à faire pour l’instant : écris ce qu’une image doit montrer (son storyboard) dans une page, une énigme ou la fiche d’un personnage, et elle viendra ici.';
  seg($('afFiltre'), [['afaire', 'À faire (' + n + ')'], ['tout', 'Toutes (' + L.length + ')']], () => afTout ? 'tout' : 'afaire', v => { afTout = v === 'tout'; rendreAfaire(); });
  $('afCopier').disabled = $('afTexte').disabled = !A.length; $('afDeposer').disabled = !L.length;
  let th = null, hh = '';
  A.forEach(s => {
    if(s.theme !== th){ th = s.theme; hh += `<h3 class="af-theme">${esc(th)}</h3>`; }
    const im = s.im && trouver(P.images, s.im), num = String(s.n).padStart(2, '0');
    hh += `<div class="af${im ? ' fait' : ''}" data-cle="${esc(s.cle)}">`
      + `<button type="button" class="af-case" data-a="fichier" aria-label="${esc((im ? 'Changer le fichier : ' : 'Mettre le fichier : ') + s.quoi)}">${im ? `<img src="${esc(vign(im))}" alt="">${im.type === 'video' ? '<span class="cph-play" aria-hidden="true">▶</span>' : ''}`
        : `<span class="af-vide">${s.sorte === 'image' ? IC_PHOTO : IC_VIDEO}</span>`}</button>`
      + `<div class="af-corps"><p class="af-quoi"><span class="af-num">${num}</span> ${esc(s.quoi)} <small>· ${esc(MOT_SORTE[s.sorte])}${im ? ' · faite ✓' : ''}</small></p>`
      + `<textarea rows="2" data-cle="${esc(s.cle)}" aria-label="${esc('Ce que doit montrer : ' + s.quoi)}" placeholder="Ce qu’elle doit montrer">${esc(s.idee || '')}</textarea>`
      + `<div class="rangee"><button type="button" class="petit" data-a="copier">Copier la demande</button><button type="button" class="petit" data-a="fichier">📎 ${im ? 'Changer le fichier' : 'Mettre le fichier'}</button>`
      + `<button type="button" class="petit" data-a="voir">${s.page ? 'Voir la page ›' : 'Voir la fiche ›'}</button></div></div></div>`;
  });
  box.innerHTML = hh || `<p class="aide">${L.length ? 'Toutes les images de ce jeu sont faites ✓ (« Toutes » : les revoir).' : ''}</p>`;
  const deLa = el => { const r = el.closest('.af'); return r && emplacements(j).find(x => x.cle === r.dataset.cle); };
  box.onclick = ev => { const b = ev.target.closest('[data-a]'); if(!b) return; const s = deLa(b); if(!s) return;
    if(b.dataset.a === 'copier') copier(demandeEmpl(j, s), 'La demande n° ' + String(s.n).padStart(2, '0') + ' est copiée : colle-la dans ' + (s.sorte === 'image' ? 'ChatGPT' : 'Google Flow'));
    else if(b.dataset.a === 'fichier'){ afCle = s.cle; $('afUn').click(); }
    else if(b.dataset.a === 'voir'){ if(s.page) ouvrirPage(s.page); else choisirOnglet('persos'); } };
  box.oninput = ev => { const t = ev.target.closest('textarea[data-cle]'); if(!t) return; const s = emplacements(j).find(x => x.cle === t.dataset.cle); if(s){ s.ecrire(t.value); changer(); } };
  box.querySelectorAll('.af').forEach(r => {
    r.ondragover = ev => { if(ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')){ ev.preventDefault(); r.classList.add('survol'); } };
    r.ondragleave = () => r.classList.remove('survol');
    r.ondrop = ev => { ev.preventDefault(); r.classList.remove('survol'); const f = ev.dataTransfer && ev.dataTransfer.files[0]; if(f) poserFichiers([[r.dataset.cle, f]]); };
  });
  $('panneau').scrollTop = haut;
}
$('afCopier').onclick = () => { const j = jeuCourant(); if(j) copier(texteDemandes(j, afTout), (afTout ? 'Toutes les demandes' : 'Les demandes à faire') + ' sont copiées : colle-les où tu veux (un mail, une note…)'); };
$('afTexte').onclick = () => {   // en fichier texte, sur l'appareil
  const j = jeuCourant(); if(!j) return;
  const u = URL.createObjectURL(new Blob(['﻿' + texteDemandes(j, afTout).replace(/\n/g, '\r\n')], {type: 'text/plain;charset=utf-8'})), a = document.createElement('a');
  a.href = u; a.download = 'Images à faire - ' + (j.nom || 'jeu').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() + '.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  etat('Le fichier des demandes est enregistré (dans Téléchargements)', 'ok');
};
$('afDeposer').onclick = () => $('afPlusieurs').click();
$('afUn').onchange = ev => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if(f && afCle) poserFichiers([[afCle, f]]); };
$('afPlusieurs').onchange = async ev => {
  const F = [...(ev.target.files || [])]; ev.target.value = ''; const j = jeuCourant(); if(!j || !F.length) return;
  const L = emplacements(j), paires = [], sans = [];
  F.forEach(f => { const m = /^\s*(\d{1,3})(?!\d)/.exec(f.name || ''), s = m && L.find(x => x.n === +m[1]); if(s) paires.push([s.cle, f]); else sans.push(f.name); });
  if(!paires.length){ etat('Aucun nom de fichier ne commence par le numéro de sa ligne (01, 02…) : renomme-les, ou mets-les un par un avec 📎.', 'err'); return; }
  const ok = await poserFichiers(paires);
  if(sans.length && ok) etat((ok > 1 ? ok + ' fichiers sont à leur place ✓' : '1 fichier est à sa place ✓') + ' ; sans numéro au début du nom, laissé' + (sans.length > 1 ? 's' : '') + ' de côté : ' + sans.join(', '), 'err');
};

/* ---------- Galerie des personnages ---------- */
const initiale = n => (String(n || '?').replace(/^(l'|l’|le |la |les )/i, '').trim().charAt(0) || '?').toUpperCase();
function optionsVoix(){
  const g = {jeu: 'voix de synthèse libre', femme: 'femme, Mistral', homme: 'homme, Mistral (accent)', luc: 'à enregistrer'};
  return VOIX.filter(v => !v.ecoute).map(v => [v.id, v.nom, (g[v.groupe] || '') + (v.fichier || v.groupe === 'luc' ? '' : ' · pas encore d\'échantillon')]);
}
function rendrePersos(){   // V41 : la Galerie des personnages : une ligne par personnage ; sa fiche (la même que sur la page des personnages)
  const box = $('persos'), haut = $('panneau') ? $('panneau').scrollTop : 0;
  if(!P.personnages.length){ box.innerHTML = '<p class="aide">Aucun personnage pour l\'instant.</p>'; return; }
  box.innerHTML = `<div class="q-blocs">${P.personnages.map((f, k) => { const o = f.id === gOuvert, dans = P.jeux.filter(j => j.personnages.includes(f.id)).map(j => j.nom);
    return `<div class="q-ligne${o ? ' ouvert' : ''}" data-g="${esc(f.id)}"><button type="button" class="q-btn" aria-expanded="${o}"><span class="q-num">${k + 1}</span><span class="q-nom">${esc(f.nom || 'Sans nom')}</span>${dans.length ? '' : '<small>dans aucun jeu</small>'}</button>`
      + (o ? `<div class="dossier q-dos">${dossierFiche(f, gPhoto, null, null)}<p class="aide">${dans.length ? 'Dans : ' + esc(dans.join(', ')) : 'Dans aucun jeu pour l\'instant.'}</p>
        <div class="rangee"><button type="button" class="petit danger" data-a="gsuppr">Supprimer ce personnage</button></div></div>` : '') + '</div>'; }).join('')}</div>`;
  if($('panneau')) $('panneau').scrollTop = haut;
}
(function(){
  const box = $('persos'), fiche = () => trouver(P.personnages, gOuvert);
  box.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.fk, f = fiche(); if(!k || !f) return;
    f[k] = e.target.value; if(k === 'nom'){ const n = box.querySelector('.q-ligne.ouvert .q-nom'); if(n) n.textContent = e.target.value || 'Sans nom'; } changer(false); });
  box.addEventListener('click', e => {
    const ligne = e.target.closest('.q-btn');
    if(ligne){ const id = ligne.parentNode.dataset.g; gOuvert = gOuvert === id ? '' : id; gPhoto = ''; Enigmes.taire(); rendrePersos(); return; }
    const f = fiche(); if(!f) return;
    const t = e.target.closest('[data-fim]'), g = t && t.closest('.q-galerie');
    if(g){ f[g.dataset.pour] = t.dataset.fim; gPhoto = ''; changer(false); rendrePersos(); return; }
    const b = e.target.closest('[data-a]'); if(!b || b.disabled) return;
    const i = b.dataset.a.indexOf(':'), act = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i), x = i < 0 ? '' : b.dataset.a.slice(i + 1);
    if(act === 'gsuppr'){ if(!b.dataset.arme){ b.dataset.arme = '1'; b.textContent = 'Sûr ? Toucher encore'; setTimeout(() => { if(b.isConnected){ delete b.dataset.arme; b.textContent = 'Supprimer ce personnage'; } }, 4000); return; }
      P.personnages.splice(P.personnages.indexOf(f), 1); P.jeux.forEach(j => { j.personnages = j.personnages.filter(x => x !== f.id); persosChanges(j); }); gOuvert = ''; rendrePersos(); changer(true); return; }
    const r = agirFiche(f, act, x, b);
    if(r === 'photo'){ gPhoto = gPhoto === x ? '' : x; rendrePersos(); return; }
    if(r === true){ changer(false); rendrePersos(); }
  });
})();
$('ajouterPerso').onclick = () => {
  const f = nouvelleFiche('Personnage ' + (P.personnages.length + 1)); P.personnages.push(f); gOuvert = f.id; gPhoto = ''; rendrePersos(); changer(false);
  const c = $('persos').querySelector('.q-ligne.ouvert [data-fk=nom]'); if(c){ c.focus(); c.select(); c.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); }
};

/* ---------- Galerie des énigmes ---------- */
let qGal = '';   // V32 : l'énigme ouverte dans la liste de la galerie
function rendreEnigmes(){
  const box = $('enigmes'), J = jeuCourant(); box.innerHTML = '';
  P.enigmes.forEach((q, i) => {
    const l = document.createElement('div'); l.className = 'q-gal' + (q.id === qGal ? ' ouvert' : ''); l.dataset.q = q.id;
    l.innerHTML = `<button type="button" class="q-gal-btn" aria-expanded="${q.id === qGal}"><span class="q-num">${i + 1}</span><span class="q-nom">${esc(q.nom || 'Sans nom')}</span>${QE() && badgeQ(q) ? `<i class="badge">${esc(badgeQ(q))}</i>` : ''}</button>`;
    box.appendChild(l);
    l.querySelector('.q-gal-btn').onclick = () => { qGal = qGal === q.id ? '' : q.id; rendreEnigmes(); };
    if(q.id !== qGal) return;
    const c = document.createElement('div'); c.className = 'enigme'; l.appendChild(c);
    const dans = P.jeux.filter(j => j.enigmes.includes(q.id)).map(j => j.nom);
    const s = STOCK()[q.id] || {}, X = QE() ? modeleQ(q) : null, AF = X && s.enigme ? aFaireQ(X) : [], t = X ? X.modele : 'simple';   // V47 : sa fiche
    c.innerHTML = (X ? ficheQ(s, X, AF) : '') + `<p class="q-partie-t">Ce que tu peux changer</p><label class="champ"><span class="lib">Son nom</span><textarea rows="1" class="t1 nom" autocomplete="off"></textarea></label>
      <label class="champ"><span class="lib">Son principe (comment elle se joue)</span><textarea class="principe"></textarea></label>
      <label class="champ"><span class="lib">L'énigme (ce que lit le joueur)</span><textarea class="question"></textarea></label>
      <label class="champ"${t === 'simple' || t === 'cartes' ? '' : ' hidden'}><span class="lib">${t === 'cartes' ? 'La réponse (la désignation de la bonne carte)' : 'La réponse'}</span><textarea rows="1" class="t1 reponse" autocomplete="off"></textarea></label>
      <label class="champ"><span class="lib">Un indice, si le joueur bloque</span><textarea class="indice"></textarea></label>
      <p class="aide">${dans.length ? 'Dans : ' + esc(dans.join(', ')) : 'Dans aucun jeu pour l\'instant.'}</p>
      ${J ? `<button type="button" class="gros faire">＋ En faire une page de « ${esc(J.nom || 'Sans nom')} »</button>` : ''}
      <div class="rangee"><button type="button" class="petit danger suppr">Supprimer cette énigme</button></div>`;
    ['nom', 'principe', 'question', 'reponse', 'indice'].forEach(k => { const x = c.querySelector('.' + k); x.value = q[k] || ''; x.oninput = () => { q[k] = x.value; if(k === 'nom') l.querySelector('.q-nom').textContent = x.value || 'Sans nom'; changer(false); }; });
    if(J) c.querySelector('.faire').onclick = () => ajouterPageDe('enigme', q);   // V32 : elle devient une page du jeu, avec sa structure de départ
    c.querySelectorAll('[data-gi]').forEach(b => { b.onclick = () => { const it = AF[+b.dataset.gi]; if(it) copier(demandeImage(X, it), 'La demande d’image est copiée : colle-la dans ChatGPT'); }; });   // V47
    const gs = c.querySelector('[data-gs]'); if(gs) gs.onclick = () => copier(demandeStoryboard(X), 'Le storyboard est copié : colle-le dans ChatGPT');
    confirmer(c.querySelector('.suppr'), () => { P.enigmes.splice(P.enigmes.indexOf(q), 1); P.jeux.forEach(j => { j.enigmes = j.enigmes.filter(x => x !== q.id); }); qGal = ''; rendreEnigmes(); changer(false); });
  });
  if(!P.enigmes.length) box.innerHTML = '<p class="aide">Aucune énigme pour l\'instant.</p>';
}
/* ---------- Idées de jeux (V22, Luc : « un espace pour les idées de jeu […] j'aurai peut-être d'autres idées ») : à part du jeu, comme une galerie ---------- */
function rendreIdees(){
  const box = $('ideesJeux'); box.innerHTML = P.ideesJeux.length ? '' : '<p class="aide">Aucune idée pour l\'instant.</p>';
  P.ideesJeux.forEach(q => {
    const c = document.createElement('div'); c.className = 'enigme';
    c.innerHTML = `<label class="champ"><span class="lib">Son nom</span><textarea rows="1" class="t1 nom" autocomplete="off"></textarea></label>
      <label class="champ"><span class="lib">L'idée</span><textarea class="texte"></textarea></label>
      <div class="rangee"><button type="button" class="petit faire">＋ En faire un jeu</button><button type="button" class="petit danger suppr">Supprimer cette idée</button></div>`;
    box.appendChild(c);
    ['nom', 'texte'].forEach(k => { const x = c.querySelector('.' + k); x.value = q[k] || ''; x.oninput = () => { q[k] = x.value; changer(false); }; });
    c.querySelector('.faire').onclick = () => nouveauJeu(q);   // l'idée reste ici
    confirmer(c.querySelector('.suppr'), () => { P.ideesJeux.splice(P.ideesJeux.indexOf(q), 1); changer(false); rendreIdees(); rendreMenu(); });
  });
}
$('ajouterIdee').onclick = () => {
  const q = {id: nouvelId('i'), nom: 'Idée ' + (P.ideesJeux.length + 1), texte: ''};
  P.ideesJeux.push(q); rendreIdees(); rendreMenu(); changer(false);
  const champs = $('ideesJeux').querySelectorAll('.nom'), dernier = champs[champs.length - 1];
  if(dernier){ dernier.focus(); dernier.select(); dernier.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); }
};
/* ---------- V86 : Utilisateur, création d'un jeu personnalisé (Luc, 09/12 et 10/12 : « un onglet utilisateur dans la sidebar de gauche. Et quand on clique dessus […]
   utilisateur création d'un jeu personnalisé. Et là, on aura les différentes questions qu'on va lui poser, les noms des personnes, des gens qui vivent avec lui […] leur
   histoire, les photos, et comme ça, ils puissent alimenter les éléments du jeu, et le jeu sera personnalisé » ; « prendre les photos de l'entrée de la maison pour que là,
   on puisse y simuler le digicode, prendre les photos du séjour, prendre les photos du bureau […] on prendra une série d'énigmes déjà préparées et on va utiliser ces photos »).
   P.utilisateurs : un questionnaire par jeu personnalisé ; « Créer le jeu » en fait un jeu de l'atelier (accueil, joueurs, les gens de la maison, ses énigmes, la fin). ---------- */
const PIECES_U = [['entree', 'L’entrée', 'pour le code de la porte'], ['sejour', 'Le séjour', ''], ['cuisine', 'La cuisine', ''], ['bureau', 'Le bureau', ''], ['jardin', 'Le jardin', '']];
const ENIGMES_U = [['code', '🔢', 'Le code de la porte', 'Le joueur compose le code sur un digicode, devant la photo de votre entrée.'],
  ['qui', '🃏', 'Qui a fait le coup ?', 'Les cartes des gens de la maison : le joueur écarte ceux qui ne collent pas aux souvenirs, et démasque le coupable.'],
  ['mot', '🔤', 'Le mot mystère', 'Un mot de la maison à retrouver lettre par lettre (le pendu).'],
  ['puzzle', '🧩', 'La photo déchirée', 'Votre photo de famille découpée en neuf morceaux, à recoller.']];
const t0U = v => typeof v === 'string' ? v : '';
function normUtil(u){
  const o = {id: u.id || nouvelId('u'), nom: t0U(u.nom), occasion: t0U(u.occasion), histoire: t0U(u.histoire), fin: t0U(u.fin), famille: t0U(u.famille), jeu: t0U(u.jeu), chapitre: t0U(u.chapitre)};
  o.gens = (tableau(u.gens) || []).map(g => ({id: g.id, prenom: t0U(g.prenom), qui: t0U(g.qui), histoire: t0U(g.histoire), signe: t0U(g.signe), photo: t0U(g.photo), fiche: t0U(g.fiche)}));
  const P0 = tableau(u.pieces); o.pieces = P0 ? P0.map(x => ({id: x.id, cle: t0U(x.cle), nom: t0U(x.nom), photo: t0U(x.photo)})) : PIECES_U.map(([cle, nom]) => ({id: nouvelId('pc'), cle, nom, photo: ''}));
  const E0 = u.enigmes && typeof u.enigmes === 'object' ? u.enigmes : {}, e = k => E0[k] && typeof E0[k] === 'object' ? E0[k] : {};
  o.enigmes = {code: {on: e('code').on !== false, code: t0U(e('code').code), indice: t0U(e('code').indice)},
    qui: {on: e('qui').on !== false, souvenirs: t0U(e('qui').souvenirs), coupable: t0U(e('qui').coupable), fin: t0U(e('qui').fin)},
    mot: {on: e('mot').on !== false, mot: t0U(e('mot').mot), indice: t0U(e('mot').indice)},
    puzzle: {on: e('puzzle').on !== false}};
  return o;
}
let uSel = '', uCible = '';
const utilCourant = () => trouver(P.utilisateurs, uSel) || P.utilisateurs[0] || null;
function nouvelUtil(){ const u = normUtil({}); P.utilisateurs.push(u); uSel = u.id; changer(false); rendreUtil(); rendreMenu();
  setTimeout(() => { const x = document.querySelector('#utilBox [data-u="nom"]'); if(x){ x.focus(); } }, 60); }
function chapUtil(u){   // ses photos : un chapitre de la galerie à son nom, fait une fois
  let c = u.chapitre && trouver(P.chapitres, u.chapitre);
  if(!c){ c = {id: nouvelId('ch'), nom: 'Jeu personnalisé · ' + (u.nom.trim() || 'sans nom'), parent: ''}; P.chapitres.push(c); u.chapitre = c.id; }
  return c.id;
}
async function photoUtil(f, u, nom){   // la photo prise ou choisie : envoyée sur le site, rangée dans son chapitre ; rend son id
  if(!cle){ ouvrirCle('Pour ajouter une photo, il faut d\'abord ta clé GitHub (une fois sur cet appareil) : elle est envoyée sur ton site.'); return ''; }
  const lourd = tropLourd(f); if(lourd){ etat(lourd, 'err'); return ''; }
  if(enCours){ const t = Date.now(); while(enCours && Date.now() - t < 90000) await new Promise(r => setTimeout(r, 300)); if(enCours){ etat('Un envoi est encore en cours : réessaie dans un moment.', 'err'); return ''; } }
  enCours = true;
  try{ etat('Envoi de la photo sur ton site…'); const ch = chapUtil(u), im = await envoyerFichier(f, ch, nom); P.images.splice(finChapitre(ch), 0, im); return im.id; }
  catch(r){ etat(await raisonFichier(r, f), 'err'); return ''; }
  finally{ enCours = false; }
}
function caseU(cleP, id, lib){ const im = id && trouver(P.images, id);
  return `<button type="button" class="u-ph${im ? ' plein' : ''}" data-ph="${esc(cleP)}" title="${im ? 'Changer la photo' : 'Prendre ou choisir une photo'}">${im ? `<img src="${esc(vign(im))}" alt="">` : `<span aria-hidden="true">📷</span><small>${esc(lib || 'Sa photo')}</small>`}</button>`; }
function champU(cleD, lib, v, ph, long){ return `<label class="champ"><span class="lib">${lib}</span><textarea ${long ? '' : 'rows="1" class="t1" '}data-u="${esc(cleD)}" placeholder="${esc(ph || '')}">${esc(v)}</textarea></label>`; }
function rendreUtil(){
  const box = $('utilBox'); if(!box) return; const u = utilCourant();
  if(!u){ box.innerHTML = '<p class="aide">Ici, la personne qui veut un jeu à elle répond à quelques questions : les gens qui vivent avec elle, leur histoire, leurs photos, les pièces de sa maison. Puis « Créer le jeu » en fait un jeu de l’atelier, avec ses énigmes déjà prêtes, refaites avec ses photos et ses mots.</p>'
      + '<button type="button" class="principal" id="uNouveau">＋ Commencer un jeu personnalisé</button>'; $('uNouveau').onclick = nouvelUtil; return; }
  uSel = u.id; const Q = u.enigmes, gens = u.gens.filter(g => g.prenom.trim()), jeu = u.jeu && trouver(P.jeux, u.jeu);
  let h = '';
  if(P.utilisateurs.length > 1 || u.nom.trim()) h += `<div class="u-liste">${P.utilisateurs.map(x => `<button type="button" class="petit" data-usel="${esc(x.id)}" aria-pressed="${x.id === u.id}">${esc(x.nom.trim() || 'Sans nom')}</button>`).join('')}<button type="button" class="petit" id="uPlus" title="Un autre jeu personnalisé">＋</button></div>`;
  h += '<h3 class="q-partie-t">Le jeu</h3>' + champU('nom', 'Le nom du jeu', u.nom, 'Ex. : Le mystère de la famille Martin')
    + champU('occasion', 'Pour quelle occasion ?', u.occasion, 'Un anniversaire, Noël, une soirée en famille…')
    + champU('histoire', 'Ce qui s’est passé', u.histoire, 'Ex. : Le gâteau d’anniversaire de Léa a disparu de la cuisine. Qui l’a pris ?', true);
  h += '<h3 class="q-partie-t">Les gens de la maison</h3><p class="aide">Ceux qui vivent avec vous, et que vous voulez voir dans le jeu.</p>';
  u.gens.forEach((g, i) => { h += `<div class="u-pers" data-g="${esc(g.id)}">${caseU('g:' + g.id, g.photo, 'Sa photo')}<div class="u-champs">`
    + champU('g:' + g.id + ':prenom', 'Son prénom', g.prenom, 'Personne ' + (i + 1))
    + champU('g:' + g.id + ':qui', 'Qui c’est', g.qui, 'Ex. : ma fille, 9 ans')
    + champU('g:' + g.id + ':histoire', 'Son histoire', g.histoire, 'Ce qu’il aime, une anecdote, ce qui le fait rire…', true)
    + champU('g:' + g.id + ':signe', 'Ce qui le reconnaît', g.signe, 'Ex. : des lunettes · gaucher · toujours en chaussettes')
    + `<button type="button" class="petit danger u-retire" data-retire="${esc(g.id)}">Retirer</button></div></div>`; });
  h += '<button type="button" class="petit" id="uPers">＋ Une personne</button>';
  h += '<h3 class="q-partie-t">Les pièces de la maison</h3><p class="aide">Une photo de chaque pièce : elles deviennent les décors des énigmes.</p><div class="u-pieces">'
    + u.pieces.map(x => `<div class="u-piece">${caseU('pc:' + x.id, x.photo, 'Photo')}<textarea rows="1" class="t1" data-u="pc:${esc(x.id)}:nom" placeholder="Une pièce">${esc(x.nom)}</textarea>${x.cle === 'entree' ? '<small class="aide">pour le code de la porte</small>' : ''}</div>`).join('')
    + '</div><button type="button" class="petit" id="uPiece">＋ Une autre pièce</button>';
  h += '<h3 class="q-partie-t">Une photo de famille</h3><div class="u-piece seule">' + caseU('famille', u.famille, 'La photo') + '<small class="aide">Pour l’accueil et pour le puzzle.</small></div>';
  h += '<h3 class="q-partie-t">Les énigmes de son jeu</h3>';
  ENIGMES_U.forEach(([k, ic, nom, aide]) => { const x = Q[k];
    h += `<div class="u-enigme"><button type="button" class="rep-coche u-on" data-on="${k}" aria-pressed="${x.on}"><span>${ic} ${esc(nom)}</span><i class="rep-case" aria-hidden="true"></i></button><p class="aide">${esc(aide)}</p>`;
    if(x.on){
      if(k === 'code') h += champU('e:code:code', 'Le code (des chiffres)', x.code, 'Ex. : 1203, la date d’anniversaire de Léa') + champU('e:code:indice', 'L’indice pour le trouver', x.indice, 'Ex. : C’est le jour et le mois où Léa est née.', true);
      if(k === 'qui') h += champU('e:qui:souvenirs', 'Ce dont on se souvient', x.souvenirs, 'Ex. : il portait des chaussettes ; il était gaucher…', true)
        + `<div class="champ"><span class="lib">Le coupable</span><div class="u-puces">${gens.length ? gens.map(g => `<button type="button" class="petit" data-coupable="${esc(g.id)}" aria-pressed="${x.coupable === g.id}">${esc(g.prenom.trim())}</button>`).join('') : '<small class="aide">Écris d’abord les prénoms des gens de la maison.</small>'}</div></div>`
        + champU('e:qui:fin', 'Ce qu’on découvre à la fin', x.fin, 'Ex. : C’était Tom ! Il voulait juste goûter le gâteau…', true);
      if(k === 'mot') h += champU('e:mot:mot', 'Le mot à deviner', x.mot, 'Ex. : CANNELLE, le nom du chat') + champU('e:mot:indice', 'L’indice', x.indice, 'Ex. : Il dort toute la journée sur le canapé.', true);
      if(k === 'puzzle' && !u.famille) h += '<p class="aide">Il prendra la photo de famille (ou, sans elle, celle du séjour).</p>';
    }
    h += '</div>'; });
  h += '<h3 class="q-partie-t">Le mot de la fin</h3>' + champU('fin', 'Ce qu’on lit à la fin du jeu', u.fin, 'Ex. : Joyeux anniversaire, Léa !', true);
  h += `<div class="rangee u-fin">${jeu ? `<button type="button" class="principal" id="uOuvrir">Ouvrir « ${esc(jeu.nom)} »</button><button type="button" class="petit" id="uCreer">Refaire le jeu (un nouveau)</button>` : '<button type="button" class="principal" id="uCreer">Créer le jeu</button>'}</div>`
    + `<div class="rangee"><button type="button" class="petit danger" id="uSuppr">Supprimer ce questionnaire</button></div>`;
  box.innerHTML = h;
  box.querySelectorAll('[data-u]').forEach(x => x.oninput = () => { const u = utilCourant(); if(!u) return; const [a, id, c] = x.dataset.u.split(':');   // V86 : le questionnaire courant (changer() peut l'avoir refait)
    if(a === 'g'){ const g = trouver(u.gens, id); if(g) g[c] = x.value; }
    else if(a === 'pc'){ const p = trouver(u.pieces, id); if(p) p.nom = x.value; }
    else if(a === 'e') u.enigmes[id][c] = x.value;
    else u[a] = x.value;
    if(a === 'nom'){ const b = box.querySelector(`[data-usel="${u.id}"]`); if(b) b.textContent = x.value.trim() || 'Sans nom'; }
    changer(false); });
  box.querySelectorAll('[data-retire]').forEach(x => confirmer(x, () => { u.gens = u.gens.filter(g => g.id !== x.dataset.retire); changer(false); rendreUtil(); }));   // deux touches
  confirmer($('uSuppr'), () => { P.utilisateurs.splice(P.utilisateurs.indexOf(u), 1); uSel = ''; changer(false); rendreUtil(); rendreMenu(); });
  box.querySelectorAll('[data-u="g"], [data-u$=":prenom"]').forEach(x => x.addEventListener('change', () => { if(Q.qui.on) setTimeout(() => {   // V86 : après coup, et la case touchée entre-temps garde la main (sinon il fallait la toucher deux fois)
    const a = document.activeElement, k = a && a.dataset && a.dataset.u, s = a && a.selectionStart; rendreUtil();
    const n = k && $('utilBox') && $('utilBox').querySelector(`[data-u="${k}"]`); if(n){ n.focus(); try{ n.setSelectionRange(s, s); }catch(e){} } }, 0); }));   // les puces du coupable suivent les prénoms
}
document.addEventListener('click', ev => { const box = $('utilBox'); if(!box || !box.contains(ev.target)) return; const u = utilCourant(); if(!u) return;
  const b = ev.target.closest('button'); if(!b) return;
  if(b.dataset.usel){ uSel = b.dataset.usel; rendreUtil(); return; }
  if(b.id === 'uPlus'){ nouvelUtil(); return; }
  if(b.id === 'uPers'){ u.gens.push({id: nouvelId('g'), prenom: '', qui: '', histoire: '', signe: '', photo: '', fiche: ''}); changer(false); rendreUtil();
    const L = box.querySelectorAll('[data-u$=":prenom"]'); if(L.length) L[L.length - 1].focus(); return; }
  if(b.id === 'uPiece'){ u.pieces.push({id: nouvelId('pc'), cle: '', nom: '', photo: ''}); changer(false); rendreUtil(); const L = box.querySelectorAll('.u-piece textarea'); if(L.length) L[L.length - 1].focus(); return; }
  if(b.dataset.on){ const x = u.enigmes[b.dataset.on]; x.on = !x.on; changer(false); rendreUtil(); return; }
  if(b.dataset.coupable){ u.enigmes.qui.coupable = b.dataset.coupable; changer(false); rendreUtil(); return; }
  if(b.dataset.ph){ uCible = b.dataset.ph; $('uFichier').value = ''; $('uFichier').click(); return; }
  if(b.id === 'uCreer'){ creerJeuUtil(u); return; }
  if(b.id === 'uOuvrir'){ ouvrirJeu(u.jeu); return; }
});
$('uFichier').onchange = async () => { const f = $('uFichier').files[0], u = utilCourant(); if(!f || !u || !uCible) return; const c = uCible;
  const [a, id] = c.split(':'), g = a === 'g' && trouver(u.gens, id), pc = a === 'pc' && trouver(u.pieces, id);
  const nom = g ? (g.prenom.trim() || 'Une personne') : pc ? (pc.nom.trim() || 'Une pièce') : 'La photo de famille';
  const im = await photoUtil(f, u, nom); if(!im) return;
  if(g) g.photo = im; else if(pc) pc.photo = im; else u.famille = im;
  changer(true); rendreUtil(); etat('« ' + nom + ' » : la photo est ajoutée ✓', 'ok'); };
function creerJeuUtil(u){
  const E = QE(); if(!E) return;
  const ph = k => ((u.pieces.find(x => x.cle === k) || {}).photo) || '', autres = u.pieces.map(x => x.photo).filter(Boolean);
  const nom = u.nom.trim() || 'Notre jeu personnalisé', fondA = u.famille || ph('sejour') || autres[0] || '';
  const gens = u.gens.filter(g => g.prenom.trim()), Q = u.enigmes, OR = '#e0b860', CREME = '#f3e6c8';
  const j = {id: nouvelId('j'), nom, personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages: [], cote: [],
    concept: [u.occasion.trim(), u.histoire.trim()].filter(Boolean).join('. '), joueurs: Math.max(1, gens.length), prix: 'gratuit'};
  const fond = (p, im) => { if(im){ p.fonds[0].image = im; delete p.fonds[0].vide; } };
  const poser = (p, e, tel, pc) => { e.id = nouvelId('e'); p.elements.push(e); const z = p.elements.length - 1; p.mises.tel[e.id] = Object.assign({z}, tel); p.mises.pc[e.id] = Object.assign({z}, pc); };
  // l'accueil
  const acc = pageVide('Accueil'); fond(acc, fondA);
  poser(acc, {type: 'texte', style: 'titre', texte: nom, police: 'elegante', couleur: CREME}, {x: 5, y: 50, l: 90, h: 12, taille: 40, align: 'center'}, {x: 10, y: 52, l: 80, h: 12, taille: 64, align: 'center'});
  const intro = u.histoire.trim() || u.occasion.trim(); if(intro) poser(acc, {type: 'texte', style: 'normal', texte: intro}, {x: 8, y: 63, l: 84, h: 12, taille: 16, align: 'center'}, {x: 20, y: 65, l: 60, h: 10, taille: 21, align: 'center'});
  poser(acc, {type: 'touche', texte: 'Commencer', fonction: {type: 'demarrer'}, couleur: OR}, {x: 20, y: 80, l: 60, h: 7, taille: 20}, {x: 40, y: 81, l: 20, h: 8, taille: 22});
  j.pages.push(acc);
  // les joueurs
  const pa = pageVide('Les joueurs'); pa.type = 'parametrage'; fond(pa, ph('entree') || fondA);
  pa.parametrage = E.normParam({titre: 'Qui joue ?', texte: 'Écrivez vos prénoms.', mini: 1, maxi: Math.max(2, Math.min(8, gens.length || 4)), telephones: true, bouton: 'C’est parti !'}); assurerParam(pa);
  j.pages.push(pa);
  P.jeux.push(j); sel.jeu = j.id; sel.page = '';
  // les gens de la maison : leurs fiches, dans la galerie des personnages
  if(gens.length){ j.personnages = gens.map(g => { let f = g.fiche && trouver(P.personnages, g.fiche); if(!f){ f = nouvelleFiche(g.prenom.trim()); P.personnages.push(f); g.fiche = f.id; }
      Object.assign(f, {nom: g.prenom.trim(), role: g.qui.trim(), resume: g.signe.trim(), histoire: g.histoire.trim(), photo: g.photo || f.photo}); return f.id; });
    const p = ajouterPageDe('persos', 'general'); if(p){ p.nom = 'Les gens de la maison';
      p.elements.forEach(e => { if(e.pp === 'titre') e.texte = 'Les gens de la maison'; if(e.pp === 'intro') e.texte = 'Ils vivent tous ici. L’un d’eux cache peut-être quelque chose…'; });
      const v = p.elements.find(e => e.pp === 'video'); if(v){ p.elements = p.elements.filter(e => e !== v); delete p.mises.tel[v.id]; delete p.mises.pc[v.id]; } } }
  // ses énigmes : celles du stock, refaites avec ses photos et ses mots
  const enigme = (id, titre, faire, decor) => { const p = pageVide(titre); p.type = 'enigme'; p.enigme = modeleQ({id, nom: titre}); faire(p.enigme); p.enigme.titre = titre; p.enigme.etiquettes = [];
    p.enigme = E.normaliser(p.enigme); fond(p, decor); assurerBlocs(p); j.pages.push(p); if(!j.enigmes.includes(id)) j.enigmes.push(id); };
  const chiffres = Q.code.code.replace(/\D/g, '');
  if(Q.code.on && chiffres) enigme('q-alarme', 'Le code de la porte', X => { X.photo = ph('entree'); X.photoIdee = ph('entree') ? '' : 'La porte d’entrée de la maison';
    X.texte = 'Pour entrer, il faut le code de la porte.' + (Q.code.indice.trim() ? '\n' + Q.code.indice.trim() : '');
    Object.assign(X.reponse, {question: 'Le code de la porte', acceptes: [chiffres], clavier: 'chiffres', gagneTitre: 'La porte s’ouvre !', gagneTexte: 'Le code était ' + chiffres + '.', faux: 'Ce n’est pas le bon code.', fauxAutres: []});
    X.indices = Q.code.indice.trim() ? [] : ['Un nombre que toute la maison connaît…']; }, '');
  const coupable = gens.find(g => g.id === Q.qui.coupable);
  if(Q.qui.on && gens.length >= 2 && coupable) enigme('q-intrus', 'Qui a fait le coup ?', X => { X.photo = ''; X.photoIdee = '';
    X.texte = (u.histoire.trim() ? u.histoire.trim() + '\n' : '') + (Q.qui.souvenirs.trim() ? 'On s’en souvient :\n' + Q.qui.souvenirs.trim() + '\n' : '') + 'Écarte un à un ceux qui ne collent pas, jusqu’à ce qu’il n’en reste qu’un.';
    X.cartes.titre = 'Les gens de la maison';
    X.cartes.liste = gens.map(g => ({id: 'c-' + g.id, nom: g.prenom.trim(), texte: [g.qui.trim(), g.signe.trim()].filter(Boolean).join(' · '), photo: g.photo || '', photoIdee: ''}));
    Object.assign(X.reponse, {question: 'Qui a fait le coup ?', bonne: 'c-' + coupable.id, bouton: 'Démasquer', gagneTitre: 'C’était ' + coupable.prenom.trim() + ' !', gagneTexte: Q.qui.fin.trim(), faux: 'Ce n’est pas cette personne. Relis les souvenirs.', fauxAutres: []});
    X.indices = []; }, ph('sejour'));
  const mot = Q.mot.mot.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
  if(Q.mot.on && mot.length >= 2) enigme('q-pendu', 'Le mot mystère', X => { X.photo = ph('cuisine') || ph('bureau') || ''; X.photoIdee = '';
    X.texte = (Q.mot.indice.trim() || 'Un mot que toute la maison connaît.') + '\nRetrouve-le lettre par lettre.';
    Object.assign(X.reponse, {question: 'Le mot mystère', acceptes: [mot], clavier: 'lettres', gagneTitre: mot + ' !', gagneTexte: '', faux: 'Trop d’erreurs… Le mot revient : essaie encore.', fauxAutres: []});
    X.indices = ['Il a ' + mot.length + ' lettres.']; }, '');
  const photoP = u.famille || ph('sejour') || autres[0] || '';
  if(Q.puzzle.on && photoP) enigme('q-puzzle', 'La photo déchirée', X => { X.texte = 'Une photo de la maison a été déchirée en neuf morceaux. Recolle-la !'; X.ordre.photo = photoP; X.ordre.photoIdee = '';
    Object.assign(X.reponse, {gagneTitre: 'La photo est entière !', gagneTexte: '', faux: ''}); }, '');
  // la fin
  const fin = pageVide('La fin'); fond(fin, fondA);
  poser(fin, {type: 'texte', style: 'titre', texte: 'Bravo !', police: 'elegante', couleur: CREME}, {x: 5, y: 45, l: 90, h: 12, taille: 44, align: 'center'}, {x: 10, y: 45, l: 80, h: 12, taille: 70, align: 'center'});
  poser(fin, {type: 'texte', style: 'normal', texte: u.fin.trim() || 'Vous avez résolu toutes les énigmes de « ' + nom + ' ».'}, {x: 8, y: 58, l: 84, h: 12, taille: 17, align: 'center'}, {x: 20, y: 58, l: 60, h: 10, taille: 22, align: 'center'});
  poser(fin, {type: 'touche', texte: 'Rejouer', fonction: {type: 'accueil'}, couleur: OR}, {x: 20, y: 78, l: 60, h: 7, taille: 19}, {x: 40, y: 78, l: 20, h: 8, taille: 20});
  j.pages.push(fin);
  u.jeu = j.id; changer(true); rendreMenu(); ouvrirJeu(j.id);
  const n = j.pages.filter(p => p.type === 'enigme').length;
  etat('« ' + nom + ' » est créé : ' + j.pages.length + ' pages, dont ' + n + ' énigme' + (n > 1 ? 's' : '') + ' ✓', 'ok'); setTimeout(montrerEtat, 4000);
}
/* ---------- V102 : « Le parcours » (Luc : le style de la maquette « Sur la piste », proposé ; tout se change) : le fond, les couleurs, les polices, la photo de l'accueil,
   et tous les mots du parcours (l'en-tête, « Mode d'emploi », « Discuter avec l'IA », « Mon espace », l'envoi, le carnet) ; chaque fenêtre se voit dans l'aperçu ---------- */
const PAR_COUL = {papier: [['#fff7e8', 'Crème'], ['#ffffff', 'Blanc'], ['#f3efe6', 'Lin'], ['#e8f3ef', 'Vert pâle'], ['#14201d', 'Nuit']],
  encre: [['#113e39', 'Vert sombre'], ['#14201d', 'Noir'], ['#3a2a17', 'Brun'], ['#fbf7ef', 'Ivoire']],
  vert: [['#096457', 'Vert de la maquette'], ['#1d4e89', 'Bleu'], ['#8a2d2d', 'Rouge'], ['#5b3f8c', 'Violet'], ['#a0631c', 'Ocre']],
  etiquette: [['#925117', 'Brun orangé'], ['#096457', 'Vert'], ['#8a2d2d', 'Rouge'], ['#6d6d6d', 'Gris']]};
const PAR_POL = () => [['georgia', 'Georgia'], ['arial', 'Arial']].concat(POLICES.filter(x => x[0] !== 'georgia' && x[0] !== 'arial').map(x => [x[0], x[1]]));
/* V103 (Luc) : les touches de l'en-tête sont des touches de chaque page (onglet Touches) ; l'intérieur des fenêtres se fait dans la fenêtre même (« La fenêtre ») ;
   ici : le nom à côté de la boussole, l'étape, les messages du parcours (plus aucun écrit en dur), le carnet */
const PAR_TXT = [['L’en-tête', [['marque', 'Le nom à côté de la boussole'], ['etape', 'L’étape ({n} : la page, {t} : leur nombre)'], ['connecte', 'Le signe à côté de « Mon espace », une fois connecté']]],
  ['Les messages', [['attente', 'Pendant l’attente'], ['envoiEnCours', 'Pendant l’envoi'], ['envoye', 'Une fois envoyé'], ['errConf', 'Deux mots de passe différents'], ['errServeur', 'Le serveur n’est pas joignable'],
    ['errReseau', 'Pas de réseau'], ['errTrop', 'Trop d’essais ({n} : les minutes)'], ['errRefus', 'Refusé par le serveur ({code})']]],
  ['La photo', [['photoCote', '« Changer de côté » (dans l’appareil photo)'], ['errAppareil', 'L’appareil photo ne s’ouvre pas']]],   // V103
  ['Le carnet', [['vide', 'Une réponse vide'], ['modifier', '« Modifier »'], ['synthese', 'Ce que l’IA a retenu'], ['enregistre', 'Une réponse enregistrée']]]];
const PAR_FEN = [['emploi', 'Mode d’emploi'], ['ia', 'Discuter avec l’IA'], ['espace', 'Mon espace'], ['compte', 'Mon espace, une fois connecté'], ['envoi', 'L’envoi des réponses'], ['photo', 'Ajouter une photo']];
function parcoursDe(){ const j = persoJeu(); if(!j.parcours || typeof j.parcours !== 'object') j.parcours = {}; const X = j.parcours; X.style = X.style || {}; X.textes = X.textes || {}; X.lien = X.lien || {adresse: (window.Parcours || {}).ADRESSE0 || 'creation-d-un-jeu-personnalise', anciennes: []}; return X; }
function rendreParcours(){
  const box = $('pgParcours'); if(!box || !window.Parcours) return; const X = parcoursDe(), S0 = Parcours.STYLE0, T0 = Parcours.TEXTES0, st = k => X.style[k] || S0[k];
  const ligne = (lib, k, L) => `<div class="oui-non"><span class="lib">${esc(lib)}</span>${segQ(k, L, st(k))}</div>`;
  const ph = trouver(P.images, X.style.photo);
  let h = qTitre('Le style') + ligne('Le fond', 'fond', [['papier', 'Le papier'], ['uni', 'Une couleur unie']]) + ligne('Sa couleur', 'papier', PAR_COUL.papier) + ligne('Les lettres', 'encre', PAR_COUL.encre)
    + ligne('La touche principale', 'vert', PAR_COUL.vert) + ligne('Les petites étiquettes', 'etiquette', PAR_COUL.etiquette) + ligne('Les titres', 'titres', PAR_POL()) + ligne('Le texte', 'texte', PAR_POL())
    + qTitre('La photo de l’accueil') + `<div class="pc-photos"><button type="button" class="pc-ph${ph ? '' : ' choisi'}" data-pphoto="" title="La photo proposée"><img src="../moteur/parcours/accueil.webp" alt=""></button>`
    + P.images.filter(im => im.type === 'photo').slice(0, 40).map(im => `<button type="button" class="pc-ph${im.id === X.style.photo ? ' choisi' : ''}" data-pphoto="${esc(im.id)}" title="${esc(im.nom || '')}"><img src="${esc(vign(im))}" alt=""></button>`).join('') + '</div>';
  h += qTitre('Les fenêtres') + '<p class="aide">Chacune se fait comme une page : son fond, son cadre, ses titres, textes, images, touches, ses sons. Les touches de l’en-tête (« Mode d’emploi »…) sont dans l’onglet Touches de chaque page.</p>'
    + `<div class="onglets-dos q-fenp pc-fens" role="tablist" aria-label="Les fenêtres du parcours">${PAR_FEN.map(([k, t]) => `<button type="button" role="tab" class="dos" data-pfen="${k}">${esc(t)}</button>`).join('')}</div>`;   // V103
  PAR_TXT.forEach(([t, L]) => { h += `<p class="q-partie-t pc-t">${esc(t)}</p>`
    + L.map(([c, lib]) => `<label class="champ"><span class="lib">${esc(lib)}</span><textarea rows="1" class="t1" data-ptxt="${c}" placeholder="${esc(T0[c])}">${esc(X.textes[c] || '')}</textarea></label>`).join(''); });
  box.innerHTML = h;
  box.onclick = ev => { const b = ev.target.closest('button'); if(!b) return;
    const g = b.closest('[data-qseg]'); if(g && b.dataset.v != null){ X.style[g.dataset.qseg] = b.dataset.v; changer(true); rendreParcours(); return; }
    if(b.dataset.pphoto != null){ if(b.dataset.pphoto) X.style.photo = b.dataset.pphoto; else delete X.style.photo; changer(true); rendreParcours(); return; }
    if(b.dataset.pfen){ ouvrirFenPf(b.dataset.pfen); } };   // V103 : la fenêtre, faite comme une page
  box.querySelectorAll('[data-ptxt]').forEach(t => { t.oninput = () => { if(t.value.trim()) X.textes[t.dataset.ptxt] = t.value; else delete X.textes[t.dataset.ptxt]; changer(true); }; });
  const m = M(); if(m && m.voirParcours) m.voirParcours('');
}
/* ---------- V102 : « Le lien internet » (Luc : le lien public du parcours, Copier, Ouvrir ; son QR code, à télécharger ; le nom de l'adresse se change, l'ancien lien mène au nouveau) ---------- */
const PAGE_PARCOURS = () => '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#fff7e8">\n<title>Création d’un jeu personnalisé</title>\n'
  + '<!-- V102 : le lien public du parcours « Création d’un jeu personnalisé » (le moteur : /moteur/?jouer=j-perso). Pas de manifeste. -->\n<style>html,body{margin:0;height:100%;background:#fff7e8}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style>\n</head>\n<body>\n'
  + '<iframe src="/moteur/?jouer=j-perso" title="Création d’un jeu personnalisé" allow="camera; clipboard-write; fullscreen"></iframe>\n</body>\n</html>\n';
const PAGE_REDIRIGE = a => '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<title>Création d’un jeu personnalisé</title>\n<meta http-equiv="refresh" content="0; url=/' + a + '/">\n<link rel="canonical" href="/' + a + '/">\n'
  + '<script>location.replace("/' + a + '/" + location.search + location.hash)</script>\n</head>\n<body><p><a href="/' + a + '/">Création d’un jeu personnalisé</a></p></body>\n</html>\n';
const lienPublic = a => location.origin + '/' + a + '/';
const slugAdr = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
function rendreLien(){
  const box = $('pgLien'); if(!box) return; const L = parcoursDe().lien, url = lienPublic(L.adresse);
  box.innerHTML = qTitre('Le lien du parcours') + `<p class="pl-url"><a id="plUrl" href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></p>`
    + '<div class="rangee"><button type="button" class="petit" id="plCopier">Copier</button><button type="button" class="petit" id="plOuvrir">Ouvrir ↗</button></div>'
    + qTitre('Son QR code') + '<figure class="pl-qr"><canvas id="plQR"></canvas></figure><div class="rangee"><button type="button" class="petit" id="plQRimg">Télécharger le QR code (image)</button></div>'
    + qTitre('Le nom de l’adresse') + `<label class="champ"><span class="lib">Le nom dans le lien</span><textarea rows="1" class="t1" id="plNom">${esc(L.adresse)}</textarea></label>`
    + '<div class="rangee"><button type="button" class="petit" id="plChanger">Changer l’adresse</button></div><p class="aide">L’ancien lien reste valable : il mène au nouveau.</p>'
    + (L.anciennes.length ? '<p class="aide">Les anciens liens : ' + L.anciennes.map(a => esc(lienPublic(a))).join(', ') + '</p>' : '');
  try{ QR.dessiner($('plQR'), url, {px: 5}); }catch(e){ $('plQR').closest('figure').hidden = true; }
  $('plCopier').onclick = async () => { try{ await navigator.clipboard.writeText(url); etat('Le lien est copié ✓', 'ok'); }catch(e){ etat('Copie refusée par le navigateur : sélectionne le lien.', 'err'); } };
  $('plOuvrir').onclick = () => window.open(url, '_blank', 'noopener');
  $('plQRimg').onclick = () => { const c = document.createElement('canvas'); try{ QR.dessiner(c, url, {px: 16, titre: 'Création d’un jeu personnalisé'}); }catch(e){ return; }
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'QR code - ' + L.adresse + '.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }, 'image/png'); };
  $('plChanger').onclick = async () => { const n = slugAdr($('plNom').value); if(!n){ etat('Écris un nom pour l’adresse.', 'err'); return; } if(n === L.adresse){ etat('C’est déjà cette adresse.', 'ok'); return; }
    if(!cle){ ouvrirCle('Pour changer l’adresse, il faut ta clé GitHub (une fois sur cet appareil).'); return; }
    if(enCours){ etat('Un envoi est en cours : réessaie dans un moment.', 'err'); return; }
    const vieux = [L.adresse].concat(L.anciennes).filter(a => a !== n);
    enCours = true; etat('Changement de l’adresse…');
    try{ await envoyer([{chemin: n + '/index.html', texte: PAGE_PARCOURS()}].concat(vieux.map(a => ({chemin: a + '/index.html', texte: PAGE_REDIRIGE(n)}))), 'Atelier : le lien du parcours devient « ' + n + ' »');
      L.anciennes = vieux; L.adresse = n; changer(true); rendreLien(); etat('La nouvelle adresse est en ligne ✓ (l’ancienne y mène)', 'ok'); }
    catch(r){ etat('L’adresse n’a pas pu changer : réessaie.', 'err'); }
    finally{ enCours = false; } };
}
/* ---------- V102 : le classement des jeux (Luc : « trier par création, modification, nom, occasion ; filtrer par état et par origine ; des dossiers que je crée ; chercher un mot »).
   Trois petites listes discrètes (dd) et une case pour chercher, au-dessus de la liste des jeux ; « Mon ordre » garde l'ordre de Luc (P.jeux).
   Un jeu : clic droit (ou ⋯) : son état, son dossier. Les réglages de la vue restent sur l'appareil (atelier-classement) ; les dossiers et l'état vont avec les jeux. ---------- */
const K_CLASSE = 'atelier-classement';
const ETATS_J = [['brouillon', 'Brouillon'], ['concept', 'Concept reçu'], ['encours', 'En cours'], ['pret', 'Prêt'], ['joue', 'Joué']];
const TRIS_J = [['perso', 'Mon ordre'], ['cree', 'Création'], ['modif', 'Modification'], ['nom', 'Nom'], ['occasion', 'Occasion']];
let classe = {tri: 'perso', etat: '', origine: '', dossier: '', q: ''};
try{ Object.assign(classe, JSON.parse(localStorage.getItem(K_CLASSE) || '{}')); }catch(e){}
const garderClasse = () => { try{ localStorage.setItem(K_CLASSE, JSON.stringify(Object.assign({}, classe, {q: ''}))); }catch(e){} };
const etatJ = j => (j.classe && j.classe.etat) || (j.origine ? 'concept' : j.enLigne ? 'pret' : 'brouillon');
const occasionJ = j => String((j.origine && j.origine.occasion) || j.occasion || '').trim();
const sansAcc = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function jeuxClasses(){
  const q = sansAcc(classe.q).trim();
  let L = P.jeux.filter(j => (!classe.etat || etatJ(j) === classe.etat) && (!classe.origine || (classe.origine === 'atelier' ? !j.origine : j.origine && (classe.origine === 'parcours' || (j.origine.compte || '') === classe.origine)))
    && (!classe.dossier || ((j.classe || {}).dossier || '') === classe.dossier)
    && (!q || sansAcc([j.nom, j.concept, occasionJ(j), (j.origine || {}).compte].join(' ')).includes(q)));
  const t = classe.tri, d = j => t === 'cree' ? (j.cree || '') : (j.maj || j.cree || '');
  if(t === 'cree' || t === 'modif') L = L.slice().sort((a, b) => d(b).localeCompare(d(a)));
  else if(t === 'nom') L = L.slice().sort((a, b) => sansAcc(a.nom).localeCompare(sansAcc(b.nom)));
  else if(t === 'occasion') L = L.slice().sort((a, b) => sansAcc(occasionJ(a) || '~').localeCompare(sansAcc(occasionJ(b) || '~')));
  return L;
}
/* V103 (Luc : « des éléments sont apparus sans aucun usage » : plus de Trier, Voir, Dossier) : un classement fixe, en chapitres :
   « Les jeux créés en local » (En cours de réalisation, Finalisés) et « Les jeux demandés par les utilisateurs » (En cours de création, Finalisés),
   ceux-ci groupés par personne (son prénom, sinon le début de son e-mail ; « Sans compte » pour les orphelines), puis le nom du jeu demandé.
   Au survol : la date de la demande et l'e-mail. Au clic : l'espace du jeu se crée (rempli du concept, personnages et photos) ou s'ouvre.
   Clic droit : Renommer, Dupliquer, Marquer comme finalisé / Remettre en cours ; glisser un jeu d'un chapitre à l'autre. */
const CHAPS = [['Les jeux créés en local', [['local-encours', 'En cours de réalisation'], ['local-fini', 'Finalisés']]],
               ['Les jeux demandés par les utilisateurs', [['dem-encours', 'En cours de création'], ['dem-fini', 'Finalisés']]]];
const SOUS_CH = CHAPS.flatMap(c => c[1]);
const chJ = j => { const c = (j.classe || {}).ch; return SOUS_CH.some(x => x[0] === c) ? c : (j.origine ? 'dem' : 'local') + '-' + (j.enLigne ? 'fini' : 'encours'); };
const finiCh = c => /-fini$/.test(c);
const quiJ = o => { o = o || {}; const e = String(o.compte || o.email || ''); return String(o.prenom || '').trim() || (e ? e.split('@')[0] : '') || 'Sans compte'; };
const dateFr = d => { const t = d ? new Date(d) : null; return t && !isNaN(t) ? t.toLocaleDateString('fr-FR') : ''; };
const bulleJ = j => { const o = j.origine; if(o) return [dateFr(o.date) ? 'Demandé le ' + dateFr(o.date) : '', o.compte || 'Sans compte'].filter(Boolean).join(' · ');
  return j.cree && dateFr(j.cree) ? 'Créé le ' + dateFr(j.cree) : ''; };
let DEMANDES = null, demT = 0;   // les demandes reçues par le serveur du jeu (avec la clé de Luc) ; en mémoire seulement
async function chargerDemandes(){ if(Date.now() - demT < 30000) return; demT = Date.now();
  try{ const d = await srvAtelier('/atelier/comptes'); DEMANDES = (d.comptes || []).filter(c => c.concept).map(c => ({id: c.id, email: c.email || '', prenom: c.prenom || '', date: (c.concept || {}).maj || c.cree, nom: (c.concept || {}).nom || 'Concept sans nom'}))
      .concat((d.orphelins || []).filter(c => c.concept).map(c => ({id: c.id, email: '', prenom: '', date: (c.concept || {}).maj || c.cree, nom: (c.concept || {}).nom || 'Concept sans nom'}))); listeMenuJeux(); }
  catch(e){ DEMANDES = DEMANDES || []; } }
function rendreClasse(){
  const z = $('mClasse'); if(!z) return;
  if(!z.dataset.fait){ z.dataset.fait = '1';
    z.innerHTML = '<input type="search" id="mCherche" class="m-cherche" placeholder="Chercher un jeu…" aria-label="Chercher un jeu" autocomplete="off">';
    $('mCherche').oninput = () => { classe.q = $('mCherche').value; listeMenuJeux(); }; }
  listeMenuJeux(); chargerDemandes();
}
function listeMenuJeux(){   // V102 : la liste du menu ☰ (à ne pas confondre avec listeJeux, le menu sous le titre) ; V103 : en chapitres
  const q = sansAcc(classe.q).trim(), vu = j => !q || sansAcc([j.nom, j.concept, occasionJ(j), (j.origine || {}).compte].join(' ')).includes(q);
  const ligneJ = j => `<button type="button" class="menu-item" draggable="true" data-j="${esc(j.id)}" data-bulle="${esc(bulleJ(j))}" aria-current="${j.id === sel.jeu}"><i aria-hidden="true">•</i><span class="m-nom">${esc(j.nom || 'Sans nom')}</span>${j.enLigne ? '<small class="en-ligne">en ligne</small>' : ''}<span class="m-plus" data-jm="${esc(j.id)}" role="button" aria-label="Son menu" title="Son menu"></span></button>`;
  const ligneD = d => `<button type="button" class="menu-item m-dem" data-dem="${esc(d.id)}" data-bulle="${esc(['Nouvelle demande', dateFr(d.date) ? 'demandé le ' + dateFr(d.date) : '', d.email || 'sans compte'].filter(Boolean).join(' · '))}"><i aria-hidden="true">✦</i><span class="m-nom">${esc(d.nom)}</span></button>`;
  let h = '';
  CHAPS.forEach(([titre, S]) => { h += `<p class="m-ch">${esc(titre)}</p>`;
    S.forEach(([k, t]) => { const J = P.jeux.filter(j => chJ(j) === k && vu(j)); let c = '';
      if(k.indexOf('dem') === 0){ const G = new Map(), mettre = (qui, x) => { if(!G.has(qui)) G.set(qui, []); G.get(qui).push(x); };
        J.forEach(j => mettre(quiJ(j.origine), ligneJ(j)));
        if(k === 'dem-encours') (DEMANDES || []).filter(d => !P.jeux.some(j => j.origine && j.origine.concept === d.id) && (!q || sansAcc(d.nom + ' ' + d.email).includes(q))).forEach(d => mettre(quiJ(d), ligneD(d)));
        [...G.keys()].sort((a, b) => (a === 'Sans compte') - (b === 'Sans compte') || sansAcc(a).localeCompare(sansAcc(b))).forEach(qui => { c += `<p class="m-qui">${esc(qui)}</p>` + G.get(qui).join(''); }); }
      else c = J.map(ligneJ).join('');
      h += `<div class="m-sch" data-ch="${k}"><p class="m-sch-t">${esc(t)}</p>${c || '<p class="m-rien">Aucun jeu ici.</p>'}</div>`; }); });
  const z = $('mListe'); z.innerHTML = h;
  z.querySelectorAll('[data-j]').forEach(b => { b.onclick = ev => { if(b.querySelector('.m-nom[contenteditable=true]')) return; const m = ev.target.closest('[data-jm]'); if(m){ ev.stopPropagation(); menuClasse(m.dataset.jm, ev.clientX, ev.clientY); return; } ouvrirJeu(b.dataset.j); fermerMenu(); };
    b.oncontextmenu = ev => { ev.preventDefault(); menuClasse(b.dataset.j, ev.clientX, ev.clientY); };
    b.ondragstart = ev => { ev.dataTransfer.setData('text/x-jeu', b.dataset.j); ev.dataTransfer.effectAllowed = 'move'; }; });
  z.querySelectorAll('[data-dem]').forEach(b => { b.onclick = () => ouvrirDemande(b.dataset.dem); });
  z.querySelectorAll('[data-ch]').forEach(c => { c.ondragover = ev => { if([...ev.dataTransfer.types].includes('text/x-jeu')){ ev.preventDefault(); c.classList.add('m-sur'); } };
    c.ondragleave = () => c.classList.remove('m-sur');
    c.ondrop = ev => { ev.preventDefault(); c.classList.remove('m-sur'); const j = P.jeux.find(x => x.id === ev.dataTransfer.getData('text/x-jeu')); if(j) mettreCh(j, c.dataset.ch); }; });
  bullesJ(z);
}
function bullesJ(z){   // l’infobulle : au survol seulement
  let b = $('mBulle'); if(!b){ b = document.createElement('div'); b.id = 'mBulle'; b.className = 'm-bulle'; b.setAttribute('role', 'tooltip'); b.hidden = true; document.body.appendChild(b); }
  z.querySelectorAll('[data-bulle]').forEach(x => { if(!x.dataset.bulle) return;
    x.onmouseenter = () => { const r = x.getBoundingClientRect(); b.textContent = x.dataset.bulle; b.hidden = false; b.style.left = Math.round(Math.min(r.left + 34, innerWidth - b.offsetWidth - 8)) + 'px'; b.style.top = Math.round(r.bottom + 4) + 'px'; };
    x.onmouseleave = () => { b.hidden = true; }; });
}
function mettreCh(j, ch){ if(!SOUS_CH.some(x => x[0] === ch)) return; j.classe = Object.assign({}, j.classe, {ch}); changer(true); listeMenuJeux(); etat('« ' + (j.nom || 'Sans nom') + ' » : ' + SOUS_CH.find(x => x[0] === ch)[1].toLowerCase() + ' ✓', 'ok'); }
async function ouvrirDemande(id){   // une demande : son espace se crée (ou s'ouvre s'il existe déjà)
  const j0 = P.jeux.find(j => j.origine && j.origine.concept === id); if(j0){ ouvrirJeu(j0.id); fermerMenu(); return; }
  const d = (DEMANDES || []).find(x => x.id === id); let k; try{ k = await lireConcept(id); }catch(e){ etat(ditErr(e), 'err'); return; }
  creerJeuConcept(id, k, d ? d.email : '', d ? d.date : '', d ? d.prenom : ''); fermerMenu(); }
function menuClasse(id, x, y){ const j = P.jeux.find(z => z.id === id); if(!j) return; const c = chJ(j), fini = finiCh(c);
  ouvrirCtx(`<p class="ctx-titre">${esc(j.nom || 'Sans nom')}</p><button type="button" role="menuitem" data-a="nom"><i aria-hidden="true">✎</i>Renommer</button>`
    + `<button type="button" role="menuitem" data-a="dup"><i aria-hidden="true">⧉</i>Dupliquer…</button>`
    + `<button type="button" role="menuitem" data-a="fini"><i aria-hidden="true">${fini ? '↺' : '✓'}</i>${fini ? 'Remettre en cours' : 'Marquer comme finalisé'}</button>`, x, y,
    a => { fermerCtx(); if(a === 'fini') mettreCh(j, c.replace(/-(fini|encours)$/, fini ? '-encours' : '-fini')); else if(a === 'dup') ouvrirDup(j); else if(a === 'nom') renommerSide(j); }); }
function renommerSide(j){ const b = $('mListe').querySelector(`[data-j="${CSS.escape(j.id)}"] .m-nom`); if(!b) return;
  b.contentEditable = 'true'; b.focus(); const r = document.createRange(); r.selectNodeContents(b); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  const fin = () => { b.contentEditable = 'false'; const t = b.textContent.trim(); if(t && t !== j.nom){ j.nom = t.slice(0, 80); changer(true); rendreCote(); } listeMenuJeux(); };
  b.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === 'Escape'){ ev.preventDefault(); if(ev.key === 'Escape') b.textContent = j.nom || ''; b.blur(); } ev.stopPropagation(); }; b.onblur = fin; b.onclick = ev => ev.stopPropagation(); }
/* Dupliquer : dans quel chapitre, sous quel nom (sans nom : le même suivi de « (1) », « (2) »… le premier numéro libre). La copie est entière (pages, énigmes ;
   les médias par référence), avec un nouvel identifiant ; elle n'est pas en ligne. Le jeu d'origine n'est pas touché */
const nomLibre = n => { const b = String(n || 'Sans nom').trim(); let i = 1; while(P.jeux.some(j => j.nom === b + ' (' + i + ')')) i++; return b + ' (' + i + ')'; };
let DUP = null;
function ouvrirDup(j){ DUP = {j, ch: chJ(j)};
  $('dupTitre').textContent = 'Dupliquer « ' + (j.nom || 'Sans nom') + ' »'; $('dupNom').value = ''; $('dupNom').placeholder = nomLibre(j.nom);
  liste($('dupCh'), SOUS_CH.map(([k, t]) => [k, t, k.indexOf('dem') === 0 ? 'Les jeux demandés par les utilisateurs' : 'Les jeux créés en local']), DUP.ch, v => { DUP.ch = v; });
  $('dupVoile').hidden = false; setTimeout(() => $('dupNom').focus(), 30); }
function dupliquerJeu(j, ch, nom){
  const c = JSON.parse(JSON.stringify(j)); c.id = nouvelId('j'); c.nom = String(nom || '').trim() || nomLibre(j.nom); c.enLigne = null; c.adresse = null;
  c.classe = Object.assign({}, c.classe, {ch}); c.cree = new Date().toISOString(); delete c.maj;
  P.jeux.splice(P.jeux.indexOf(j) + 1, 0, c); changer(true); listeMenuJeux(); etat('« ' + c.nom + ' » : la copie est faite ✓', 'ok'); return c; }
$('dupNon').onclick = () => { $('dupVoile').hidden = true; DUP = null; };
$('dupOui').onclick = () => { if(!DUP) return; const c = dupliquerJeu(DUP.j, DUP.ch, $('dupNom').value); $('dupVoile').hidden = true; DUP = null; return c; };
$('dupNom').onkeydown = ev => { if(ev.key === 'Enter'){ ev.preventDefault(); $('dupOui').click(); } else if(ev.key === 'Escape') $('dupNon').click(); };
$('dupVoile').addEventListener('click', ev => { if(ev.target === $('dupVoile')) $('dupNon').click(); });

/* ---------- V102 : les comptes créateurs, pour Luc (avec sa clé GitHub : /atelier/comptes du serveur du jeu). Il voit chaque compte et son concept, crée un jeu avec,
   donne un nouveau mot de passe (pas encore d'e-mail : la place de « Mot de passe oublié » est gardée). Les photos restent sur le serveur : elles ne vont jamais sur le site public. ---------- */
const CONCEPTS = {};   // id → le concept (en mémoire seulement)
async function srvAtelier(chemin, o){ if(!IA_SRV) throw {pasSrv: true}; if(!cle) throw {pasCle: true};
  let r; try{ r = await fetch(IA_SRV + chemin, Object.assign({cache: 'no-store'}, o || {}, {headers: Object.assign({'x-atelier-cle': cle}, (o || {}).headers || {})})); }catch(e){ throw {reseau: true}; }
  let d = null; try{ d = await r.json(); }catch(e){} if(!r.ok) throw {code: r.status, erreur: d && d.erreur}; return d; }
const ditErr = e => e && e.pasSrv ? 'Le serveur du jeu n’est pas branché sur cet appareil.' : e && e.pasCle ? 'Il faut ta clé GitHub (menu ☰ → Ta clé GitHub).' : e && e.reseau ? 'Le serveur ne répond pas.' : (e && e.erreur) || 'Ça n’a pas marché.';
async function lireConcept(id){ if(CONCEPTS[id]) return CONCEPTS[id]; const d = await srvAtelier('/atelier/concept/' + encodeURIComponent(id)); CONCEPTS[id] = d.concept || {}; return CONCEPTS[id]; }
async function rendreComptes(){
  const z = $('comptesR'); if(!z) return; z.innerHTML = '<b>Les comptes créateurs</b><p>Un instant…</p>'; let d;
  try{ d = await srvAtelier('/atelier/comptes'); }catch(e){ z.innerHTML = '<b>Les comptes créateurs</b><p>' + esc(ditErr(e)) + '</p>'; return; }
  const ligne = (c, orph) => { const k = c.concept; return `<div class="cpt" data-cid="${esc(c.id)}"><p class="cpt-t">${esc(orph ? 'Envoyé sans compte' : c.email)}<small>${c.cree ? ' · ' + esc(dateCourte(new Date(c.cree).toISOString())) : ''}</small></p>`
    + (k ? `<p class="cpt-k">${esc(k.nom || 'Concept sans nom')}${k.occasion ? ' · ' + esc(k.occasion) : ''} · ${+k.photos || 0} photo(s)</p><div class="rangee"><button type="button" class="petit" data-cpa="creer">Créer le jeu avec</button><button type="button" class="petit" data-cpa="voir">Voir le concept</button></div>` : '<p class="cpt-k">Pas encore de concept.</p>')
    + (orph ? '' : `<div class="rangee"><button type="button" class="petit" data-cpa="mdp">Nouveau mot de passe</button></div><div class="cpt-mdp" hidden><textarea rows="1" class="t1" placeholder="Le nouveau mot de passe (8 signes au moins)"></textarea><button type="button" class="petit" data-cpa="mdpOk">Valider</button></div>`)
    + '<div class="cpt-vu" hidden></div></div>'; };
  z.innerHTML = '<b>Les comptes créateurs</b><p>Mot de passe oublié : pas encore d’e-mail. Tu donnes ici un nouveau mot de passe à la personne.</p>'
    + ((d.comptes || []).map(c => ligne(c, false)).join('') || '<p>Aucun compte pour l’instant.</p>') + ((d.orphelins || []).length ? '<h4>Envoyés sans compte</h4>' + d.orphelins.map(c => ligne(c, true)).join('') : '');
  z.onclick = async ev => { const b = ev.target.closest('[data-cpa]'); if(!b) return; const L = b.closest('[data-cid]'), id = L.dataset.cid, a = b.dataset.cpa, c = (d.comptes || []).find(x => x.id === id);
    if(a === 'mdp'){ L.querySelector('.cpt-mdp').hidden = false; L.querySelector('.cpt-mdp textarea').focus(); return; }
    if(a === 'mdpOk'){ const v = L.querySelector('.cpt-mdp textarea').value; try{ await srvAtelier('/atelier/compte/' + id + '/mdp', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({motDePasse: v})}); L.querySelector('.cpt-mdp').hidden = true; etat('Le nouveau mot de passe est enregistré ✓', 'ok'); }catch(e){ etat(ditErr(e), 'err'); } return; }
    let k; try{ k = await lireConcept(id); }catch(e){ etat(ditErr(e), 'err'); return; }
    if(a === 'voir'){ const v = L.querySelector('.cpt-vu'); v.hidden = !v.hidden; v.innerHTML = resumeConcept(k); return; }
    if(a === 'creer') creerJeuConcept(id, k, c ? c.email : '', c ? (c.concept || {}).maj || c.cree : ''); };
}
const premierT = v => Array.isArray(v) ? (v.find(x => typeof x === 'string' && x.trim()) || '') : typeof v === 'string' ? v : '';
function resumeConcept(k){ const R = (k && k.reponses) || {}, Q = window.Parcours ? Parcours.QUESTIONS : [];
  return Q.map(q => { const v = R[q.cle]; const t = Array.isArray(v) ? v.map(x => typeof x === 'string' ? x : x && typeof x === 'object' ? (x.prenom || x.nom || '') + (x.photos ? ' (photos)' : '') : '').filter(Boolean).join(' · ') : premierT(v);
    return `<p><b>${esc(q.lib)}</b> ${esc(t || '—')}</p>`; }).join(''); }
/* un jeu fait d'un concept reçu : son nom, son concept, ses personnages et son animal (photos de base : gardées sur le serveur, montrées ici seulement) */
function creerJeuConcept(id, k, email, date, prenom){
  const R = (k && k.reponses) || {}, n = P.jeux.length + 1, j = nouveauJeu(); if(!j) return;
  j.nom = premierT(R.nom) || premierT(R.nomJeu) || ('Jeu ' + n); j.concept = [premierT(R.theme) && 'Thème : ' + premierT(R.theme), premierT(R.ambiance) && 'Ambiance : ' + premierT(R.ambiance), (R.synthese && R.synthese.concept) || ''].filter(Boolean).join('\n');
  j.origine = {sorte: 'parcours', concept: id, compte: email || '', occasion: premierT(R.occasion), date: (k && k.envoye) || (date ? new Date(date).toISOString() : '')}; if(prenom) j.origine.prenom = prenom; j.classe = {etat: 'concept', ch: 'dem-encours'};   // V103 : sa date, son chapitre
  j.gens = gensDe(id, R); changer(true); rendreClasse(); etat('Le jeu « ' + j.nom + ' » est créé avec le concept ✓', 'ok');
}
function gensDe(id, R){ const L = [];
  (Array.isArray(R.personnages) ? R.personnages : []).forEach((x, i) => { if(!x || typeof x !== 'object') return; const ph = {}; Object.keys(x.photos && !Array.isArray(x.photos) ? x.photos : {}).forEach(a => { ph[a] = 'srv:' + id + ':personnages:' + i + ':' + a; });
    L.push({id: nouvelId('g'), sorte: 'personnage', prenom: String(x.prenom || ''), age: String(x.age || ''), details: String(x.details || ''), photos: ph}); });
  (Array.isArray(R.animal) ? R.animal : []).forEach((x, i) => { if(!x || typeof x !== 'object') return; const ph = {}; Object.keys(x.photos && !Array.isArray(x.photos) ? x.photos : {}).forEach(a => { ph[a] = 'srv:' + id + ':animal:' + i + ':' + a; });
    L.push({id: nouvelId('g'), sorte: 'animal', prenom: String(x.nom || ''), race: String(x.race || ''), details: String(x.drole || ''), photos: ph}); });
  return L; }

/* ---------- V102 : « Les personnages du jeu » (Luc : « les personnages déclarés dans le parcours, avec leurs photos, dans l'atelier ; leurs photos deviennent les photos de base
   (image, vidéos, aquarelle) ; on peut aussi les ajouter à la main ») : dans « Le jeu » → « Les personnages », au-dessus des propositions de l'IA. j.gens. ---------- */
function srcGens(ref){ ref = String(ref || ''); if(ref.indexOf('srv:') === 0){ const [, id, c, i, a] = ref.split(':'), k = CONCEPTS[id]; if(!k){ lireConcept(id).then(() => rendreGens()).catch(() => {}); return ''; }
    const x = (((k.reponses || {})[c] || [])[+i] || {}); return (x.photos || {})[a] || ''; }
  const im = trouver(P.images, ref); return im ? vign(im) : ''; }
function rendreGens(){
  const z = $('jGens'), j = jeuCourant(); if(!z || !j || !window.Parcours) return; const G = Array.isArray(j.gens) ? j.gens : [];
  const fiche = (g, i) => { const A = g.sorte === 'animal' ? Parcours.ANGLES_CHIEN : Parcours.ANGLES;
    return `<div class="gens" data-gi="${i}"><p class="q-partie-t">${esc(g.sorte === 'animal' ? 'L’animal' : 'Personnage ' + (G.filter(x => x.sorte !== 'animal').indexOf(g) + 1))}<button type="button" class="petit" data-ga="suppr">Retirer</button></p>`
      + `<label class="champ"><span class="lib">${g.sorte === 'animal' ? 'Son nom' : 'Prénom'}</span><textarea rows="1" class="t1" data-gc="prenom">${esc(g.prenom || '')}</textarea></label>`
      + (g.sorte === 'animal' ? `<label class="champ"><span class="lib">Sa race</span><textarea rows="1" class="t1" data-gc="race">${esc(g.race || '')}</textarea></label>` : `<label class="champ"><span class="lib">Âge</span><textarea rows="1" class="t1" data-gc="age">${esc(g.age || '')}</textarea></label>`)
      + `<label class="champ"><span class="lib">${g.sorte === 'animal' ? 'Ce qu’il fait de drôle' : 'Détails sur ce personnage'}</span><textarea rows="2" data-gc="details">${esc(g.details || '')}</textarea></label>`
      + `<p class="lib">Ses photos de base (pour les images, les vidéos, l’aquarelle)</p><div class="gens-phs">${A.map(([a, t]) => { const s = srcGens((g.photos || {})[a]);
        return `<button type="button" class="gens-ph" data-gp="${a}" title="${esc(t)}">${s ? `<img alt="" src="${esc(s)}">` : Parcours.mannequin(g.sorte === 'animal' ? 'chien' : 'tete', a)}<small>${esc(t)}</small></button>`; }).join('')}</div></div>`; };
  z.innerHTML = qTitre('Les personnes du jeu') + (j.origine ? `<p class="aide">Venues du parcours${j.origine.compte ? ' (' + esc(j.origine.compte) + ')' : ''} : leurs photos restent sur le serveur du jeu, jamais sur le site public.</p>` : '')
    + G.map(fiche).join('') + '<div class="rangee"><button type="button" class="petit" data-ga="perso">＋ Un personnage</button><button type="button" class="petit" data-ga="animal">＋ Un animal</button></div>';
  z.querySelectorAll('[data-gc]').forEach(t => t.oninput = () => { const g = G[+t.closest('[data-gi]').dataset.gi]; g[t.dataset.gc] = t.value; changer(true); });
  z.onclick = ev => { const b = ev.target.closest('button'); if(!b) return; const L = b.closest('[data-gi]'), g = L ? G[+L.dataset.gi] : null;
    if(b.dataset.ga === 'perso' || b.dataset.ga === 'animal'){ j.gens = G.concat({id: nouvelId('g'), sorte: b.dataset.ga === 'animal' ? 'animal' : 'personnage', prenom: '', photos: {}}); changer(true); rendreGens(); return; }
    if(b.dataset.ga === 'suppr' && g){ j.gens = G.filter(x => x !== g); changer(true); rendreGens(); return; }
    if(b.dataset.gp && g){ const r = b.getBoundingClientRect(), ims = (j.images || []).map(id => trouver(P.images, id)).concat(P.images).filter((im, k, T) => im && im.type === 'photo' && T.indexOf(im) === k).slice(0, 40);
      ouvrirCtx('<p class="ctx-t">Une photo de la galerie</p>' + (ims.map(im => `<button type="button" data-a="${esc(im.id)}">${esc(im.nom || 'Photo')}</button>`).join('') || '<p class="ctx-t">Aucune photo dans la galerie.</p>') + ((g.photos || {})[b.dataset.gp] ? '<button type="button" data-a="-">Retirer la photo</button>' : ''), r.left, r.bottom + 4,
        a => { g.photos = Object.assign({}, g.photos); if(a === '-') delete g.photos[b.dataset.gp]; else g.photos[b.dataset.gp] = a; changer(true); fermerCtx(); rendreGens(); }); } };
}
$('mUtil').onclick = () => ouvrirPerso();   // V94 : construite comme un jeu
$('mComptes').onclick = () => { fermerMenu(); const z = $('comptesR'); z.hidden = false; rendreComptes(); };   // V102
document.addEventListener('pointerdown', ev => { const z = $('comptesR'); if(z && !z.hidden && !z.contains(ev.target) && !ev.target.closest('#menuCtx')) z.hidden = true; }, true);
/* ---------- Galerie des tableaux : les tableaux archivés, des idées pour plus tard ---------- */
function rendreTableaux(){
  const box = $('tableaux'), j = jeuCourant();
  box.innerHTML = P.tableaux.length ? '' : '<p class="aide">Aucun tableau archivé pour l\'instant.</p>';
  P.tableaux.forEach(t => {
    const c = document.createElement('div'); c.className = 'enigme';
    const n = t.page.elements.length;
    c.innerHTML = `<label class="champ"><span class="lib">Son nom</span><textarea rows="1" class="t1 nom" autocomplete="off"></textarea></label>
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
  p.elements.forEach(e => { ids[e.id] = nouvelId('e'); e.id = ids[e.id]; if(e.fonction && (e.fonction.type === 'page' || e.fonction.type === 'voir') && !trouver(toutes(j), e.fonction.cible)) e.fonction = {type: 'rien'}; });
  ['tel', 'pc'].forEach(f => { const m = {}; Object.keys(p.mises[f] || {}).forEach(k => { if(ids[k]) m[ids[k]] = p.mises[f][k]; }); p.mises[f] = m; });
  j.pages.push(p); sel.page = p.id; sel.el = null;
  changer(true); rendreCote(); choisirOnglet('page');
  etat('« ' + (p.nom || 'Sans nom') + ' » est ajouté en dernière page.', 'ok'); setTimeout(montrerEtat, 4000);
}
$('ajouterEnigme').onclick = () => {
  const q = {id: nouvelId('q'), nom: 'Énigme ' + (P.enigmes.length + 1), principe: '', question: '', reponse: '', indice: ''};
  P.enigmes.push(q); qGal = q.id; rendreEnigmes(); changer(false);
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
  const groupe = (g, titre) => { const l = VOIX.filter(v => v.groupe === g); return l.length ? `<h2 data-g="${g}">${titre}</h2>${l.map(ligne).join('')}` : ''; };
  box.innerHTML =
    groupe('jeu', 'Voix libres, et un essai') + groupe('femme', 'Voix de femmes, en français (Mistral)')
    + groupe('homme', 'Voix d\'hommes (Mistral)') + groupe('luc', 'Ta voix');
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
const K_JOUR = 'atelier-copie-jour';
function copieDuJour(){   // V18 (Luc, 06/12 : « je ne vois pas l'intérêt de sauvegarder, c'est sauvegardé au fur et à mesure ») : plus de bouton en haut ;
  const jour = nomDate(new Date()).slice(0, 10);   // une copie datée par jour, toute seule, au 1er changement de la journée
  try{ if(localStorage.getItem(K_JOUR) === jour) return; localStorage.setItem(K_JOUR, jour); }catch(e){ return; }
  setTimeout(() => sauvegarder(true), 1500);
}
async function sauvegarder(auto){
  auto = auto === true;
  if(enCours){ if(auto) setTimeout(() => sauvegarder(true), 5000); return; }
  if(!auto){ const m = M(); if(m && m.ecrit && m.ecrit()) m.finirEcrire(); noter(); }
  if(sansDates(P) === dernierSauve){ if(!auto) etat('Déjà sauvegardé ✓', 'ok'); return; }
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
  $('sOu').textContent = cle ? 'Avec ta clé : sur ton site et sur cet appareil.' : 'Sans clé : seulement sur cet appareil.';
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
  if(!tout.length){ box.innerHTML = '<p class="aide">Pas encore de sauvegarde.</p>'; return; }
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
  if(!(j.nom || '').trim()){ etat('Donne d\'abord un nom au jeu.', 'err'); $('jNomTxt').focus(); return; }
  const photos = [];
  for(const p of j.pages) for(const e of imagesDuFond(p).concat(p.elements, imagesPage(p, j))){ const im = e.type === 'image' && !e.cote && trouver(P.images, e.image); if(im && im.type !== 'dessin' && !photos.includes(im)) photos.push(im); }
  const sansSha = photos.find(im => !im.sha || (im.type === 'video' && !im.shaAffiche));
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
    ].concat(...photos.map(im => im.type === 'video' ? [{chemin: dossier + im.fichier, sha: im.sha}, {chemin: dossier + im.affiche, sha: im.shaAffiche}]   // V30 : la vidéo et son image d'attente
                                                    : im.type === 'son' ? [{chemin: dossier + im.fichier, sha: im.sha}]   // V61 : une voix enregistrée
                                                    : [{chemin: dossier + 'images/' + im.id + extDe(im), sha: im.sha}]));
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
/* V75 (Luc, 09/12 : « quand on clique sur essayer, avoir la possibilité d'essayer sur un téléphone, 2, 3 ou 4 téléphones. C'est-à-dire que les 4 téléphones à l'écran se
   mettent côte à côte et je peux cliquer sur l'un des 4 téléphones pour faire les essais ») : en « Essayer », « Téléphones 1 2 3 4 » : autant de téléphones côte à côte,
   chacun le téléphone d'un joueur (Luc, Emma, Tom, Léa) d'une même partie, « chacun son téléphone » : ils se suivent en direct par le serveur du jeu, comme de vrais
   téléphones (le 1er lance les vidéos ; les autres ont « rejoint » : ils passent la page des joueurs). Chacun se touche et se joue. « ⟲ Depuis le début » : une partie neuve. */
const PRENOMS_ESSAI = ['Luc', 'Emma', 'Tom', 'Léa'];
/* V84 (Luc, 09/12 : « au début, il ne peut y avoir qu'un seul téléphone pour pouvoir enregistrer les noms, informer qu'il y aura 1, 2, 3 ou 4 téléphones, et à partir de là, il y a le QR code
   […] Il ne peut pas y avoir la possibilité de 4 téléphones tant qu'on n'a pas intégré les noms. Et c'est à partir du moment où on intègre les noms et qu'on valide qu'on arrive sur la page
   où tout le monde est ») : « Essayer » : jusqu'à la page des noms (comprise), un seul téléphone ; quand le téléphone 1 valide les noms à plusieurs, les autres arrivent (avec ces prénoms) */
let partieNoms = null;   // la partie que le téléphone 1 vient de valider (ses joueurs, leurs téléphones)
function avantNoms(){ const j = jeuCourant(); if(!j) return false; const L = j.pages || [], k = L.findIndex(p => p.type === 'parametrage'); if(k < 0) return false; const i = L.findIndex(p => p.id === sel.page); return i >= 0 && i <= k; }
const telsVus = () => mode === 'essayer' ? (avantNoms() && !partieNoms ? 1 : nTel) : mode === 'repartir' ? 5 : 1;   // V79 : « Répartir » : le jeu au complet et les téléphones 1 à 4
let telsMulti = false;   // la partie à plusieurs est posée dans l'aperçu (sinon, un seul téléphone : rien à lui dire, la page ne se redessine pas)
function codeEssai(){ const L = 'abcdefghjkmnpqrstuvwxyz23456789', a = new Uint8Array(10); crypto.getRandomValues(a); return [...a].map(v => L[v % L.length]).join(''); }
function partieEssai(k){
  const J = mode !== 'repartir' && partieNoms && (partieNoms.joueurs || []).length ? partieNoms.joueurs.map(z => Object.assign({}, z, {tel: Math.min(nTel, +z.tel || 1)}))   // V84 : les prénoms entrés sur le téléphone 1
    : PRENOMS_ESSAI.slice(0, mode === 'repartir' ? 4 : nTel).map((prenom, i) => ({prenom, age: '', tel: i + 1}));
  return Object.assign({joueurs: J, ensemble: 'chacun', moi: k + 1, code: telsCode, videos: 1, essai: true, quand: Date.now()}, k ? {rejoint: true} : {}, mode === 'repartir' ? {apercuRep: true} : {});   // V80 : « Répartir » : seulement ce qui est placé
}
function telsPoser(){   // les téléphones de l'essai : le 1er est l'aperçu (#jeu), les autres s'ajoutent à côté
  document.querySelectorAll('#boite .cadre.autre, #boite .tel-nom').forEach(x => x.remove());
  $('cadre').style.gridArea = '';   /* V84 (Luc : « il faut mettre le téléphone au centre […] il est décalé […] vers la droite ») : la place « c0 » de « Répartir » ne reste plus quand il n'y a qu'un téléphone */
  const n = telsVus(), m = M(); $('boite').classList.toggle('plusieurs', n > 1);
  telsCode = n > 1 ? codeEssai() : '';
  if(n > 1){
    const rp = mode === 'repartir', nom = (k, t) => { const s = document.createElement('span'); s.className = 'tel-nom'; s.textContent = t || 'Téléphone ' + (k + 1); if(rp) s.style.gridArea = 'n' + (t ? 0 : k + 1); return s; };   // V79 : sans prénom
    $('cadre').before(nom(0, rp ? 'Jeu au complet' : '')); $('cadre').style.gridArea = rp ? 'c0' : ''; jeu.dataset.telR = '0';
    for(let k = rp ? 0 : 1; k < (rp ? 4 : n); k++){
      const c = document.createElement('div'); c.className = 'cadre autre'; c.dataset.tel = k + 1; if(rp) c.style.gridArea = 'c' + (k + 1);
      const f = document.createElement('iframe'); f.title = 'Téléphone ' + (k + 1); f.src = jeu.getAttribute('src'); f.dataset.telR = k + 1; c.appendChild(f);
      $('boite').append(nom(k), c); telBrancher(f, k);
    }
    if(rp) ecranPoser();   // V102 : l'écran commun (non joueur), à côté des téléphones
  }
  $('boite').classList.toggle('repartir', mode === 'repartir'); $('boite').classList.toggle('pc', format === 'pc');
  if(mode === 'repartir'){ repBrancher(jeu, 0); jeu.addEventListener('load', () => repBrancher(jeu, 0)); }
  if(m && m.essaiPartie && (n > 1 || telsMulti)) m.essaiPartie(n > 1 && mode !== 'repartir' ? partieEssai(0) : null);
  telsMulti = n > 1;
  cadrer(); sonsR();
}
/* ---------- V102 : l'écran commun (non joueur) (Luc : « un écran commun, à côté des téléphones, dans la même présentation […] on peut le nommer, lui donner des éléments ;
   il ne compte pas comme un joueur […] une vidéo peut s'y jouer, lancée depuis un téléphone […] il garde toutes les vidéos, la liste de celles déjà débloquées ») :
   dans « Répartir », à droite ; le toucher ouvre sa fenêtre (son nom, ses mots, son allure, ses vidéos, ce que montre l'aperçu, son lien). Données : j.ecran (moteur/ecran.js). ---------- */
let ecranVoir = 'liste';
const EC_TXT = [['attente', 'Sa phrase d’accueil'], ['code', 'Dans la case du code'], ['rejoindre', 'La touche pour rejoindre'], ['relie', 'Une fois relié'], ['liste', 'Le titre de la liste'], ['vide', 'Quand aucune vidéo n’est venue'], ['relancer', 'Devant une vidéo à relancer'], ['fermer', 'Pour fermer une vidéo'], ['lancer', 'Sur les téléphones (dans « Envoyer vers »)']];
const EC_COUL = {fond: [['#0d1715', 'Nuit'], ['#000000', 'Noir'], ['#1d2b45', 'Bleu nuit'], ['#fff7e8', 'Crème']], encre: [['#f3ece0', 'Ivoire'], ['#ffffff', 'Blanc'], ['#14201d', 'Sombre']], accent: [['#e0b860', 'Or'], ['#7fd1b9', 'Vert d’eau'], ['#e8826a', 'Corail']]};
function ecranPoser(){
  const j = jeuCourant(); if(!j) return; const E = window.Ecran ? Ecran.norm(Object.assign({}, j, {ecran: j.ecran || {}})) : {nom: 'Écran commun'};
  const s = document.createElement('span'); s.className = 'tel-nom ec-nom'; s.style.gridArea = 'ne'; s.textContent = E.nom + ' (non joueur)';
  const c = document.createElement('div'); c.className = 'cadre autre ecran-r'; c.dataset.tel = 'ecran'; c.style.gridArea = 'ce';
  const f = document.createElement('iframe'); f.title = 'Écran commun'; f.src = jeu.getAttribute('src'); c.appendChild(f);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ec-clic'; b.setAttribute('aria-label', 'L’écran commun : ses réglages'); b.onclick = () => { const z = $('ecranR'); z.hidden = !z.hidden; if(!z.hidden) rendreEcranR(); }; c.appendChild(b);
  $('boite').append(s, c);
  const code = telsCode, go = () => { if(code !== telsCode || !f.isConnected) return; let w = null; try{ w = f.contentWindow && f.contentWindow.Jeu; }catch(e){}
    if(!w || !w.voirEcran){ setTimeout(go, 80); return; } const jj = jeuCourant(); w.format(format === 'pc' ? 'pc' : 'tel'); w.edition(false); w.appliquer(jj ? Object.assign(resoudre(jj), {id: jj.id}) : {pages: []}); w.voirEcran(ecranVoir); f.dataset.pret = '1'; cadrer(); };
  go();
}
function ecranMaj(){ const f = document.querySelector('#boite .ecran-r iframe'), n = document.querySelector('#boite .ec-nom'), j = jeuCourant(); if(!f || !j) return; let w = null; try{ w = f.contentWindow.Jeu; }catch(e){} if(!w) return;
  w.voirEcran(''); w.appliquer(Object.assign(resoudre(j), {id: j.id})); w.voirEcran(ecranVoir); if(n && window.Ecran) n.textContent = Ecran.norm(Object.assign({}, j, {ecran: j.ecran || {}})).nom + ' (non joueur)'; }
const lienEcran = j => location.origin + '/moteur/?jouer=' + encodeURIComponent(j.id) + '&ecran';
function rendreEcranR(){
  const z = $('ecranR'), j = jeuCourant(); if(!z || !j || !window.Ecran) return; const X = j.ecran || {}, T = X.textes || {}, S = X.style || {}, T0 = Ecran.TEXTES0, S0 = Ecran.STYLE0;
  const vids = (j.images || []).map(id => trouver(P.images, id)).filter(im => im && im.type === 'video'), choisies = Array.isArray(X.videos) ? X.videos : [];
  const seg = (k, L, v) => `<div class="rep-p" data-ecs="${k}">${L.map(([a, t]) => `<button type="button" class="rep-coche" data-v="${esc(a)}" aria-pressed="${v === a}"><span>${esc(t)}</span><i class="rep-case"></i></button>`).join('')}</div>`;
  z.innerHTML = '<b>L’écran commun (non joueur)</b><p>Il ne joue pas : pas d’énigme, pas d’indice. Les joueurs y lancent une vidéo depuis leur téléphone (« Envoyer vers »), il garde la liste des vidéos déjà vues pour les relancer.</p>'
    + '<h4>Dans ce jeu</h4>' + seg('on', [['oui', 'Oui'], ['non', 'Non']], j.ecran && X.on !== false ? 'oui' : 'non')
    + `<h4>Son nom</h4><textarea rows="1" class="t1" data-ect="nom" placeholder="${esc(T0.nom)}">${esc(X.nom || '')}</textarea>`
    + '<h4>Ce que montre l’aperçu</h4>' + seg('voir', [['attente', 'L’attente'], ['liste', 'La liste des vidéos'], ['video', 'Une vidéo']], ecranVoir)
    + '<h4>Ses vidéos</h4>' + seg('tout', [['tout', 'Toutes celles du jeu'], ['choix', 'Celles choisies']], choisies.length ? 'choix' : 'tout')
    + (choisies.length || X.choix ? `<div class="rep-p">${vids.map(im => `<button type="button" class="rep-coche" data-ecv="${esc(im.id)}" aria-pressed="${choisies.includes(im.id)}"><span>${esc(im.nom || 'Vidéo')}</span><i class="rep-case"></i></button>`).join('') || '<p>Ce jeu n’a pas encore de vidéo.</p>'}</div>` : '')
    + '<h4>Ses mots</h4>' + EC_TXT.map(([k, t]) => `<label class="ec-l"><span>${esc(t)}</span><textarea rows="1" class="t1" data-ect="${k}" placeholder="${esc(T0[k])}">${esc(T[k] || '')}</textarea></label>`).join('')
    + '<h4>Son allure</h4>' + ['fond', 'encre', 'accent'].map(k => `<span class="ec-sl">${{fond: 'Le fond', encre: 'Les lettres', accent: 'Les titres et touches'}[k]}</span>` + seg('st-' + k, EC_COUL[k], S[k] || S0[k])).join('')
    + `<h4>Son lien</h4><p class="ec-url">${esc(lienEcran(j))}</p><p>Sur l’écran (télévision, ordinateur), ouvrir ce lien puis taper le code de la partie, écrit sous le QR code de la page des joueurs.</p><button type="button" class="petit" id="ecCopier">Copier le lien</button>`;
  z.querySelectorAll('[data-ect]').forEach(t => t.oninput = () => { const jj = jeuCourant(); jj.ecran = jj.ecran || {on: true}; const k = t.dataset.ect, v = t.value;
    if(k === 'nom'){ if(v.trim()) jj.ecran.nom = v; else delete jj.ecran.nom; } else { jj.ecran.textes = jj.ecran.textes || {}; if(v.trim()) jj.ecran.textes[k] = v; else delete jj.ecran.textes[k]; } changer(true); ecranMaj(); });
  $('ecCopier').onclick = async () => { try{ await navigator.clipboard.writeText(lienEcran(j)); etat('Le lien de l’écran commun est copié ✓', 'ok'); }catch(e){ etat('Copie refusée : sélectionne le lien.', 'err'); } };
}
function telBrancher(f, k){   // un téléphone de plus : le jeu, la page où l'on est, sa partie
  const code = telsCode, go = () => { if(code !== telsCode || !f.isConnected) return;
    let w = null; try{ w = f.contentWindow && f.contentWindow.Jeu; }catch(e){}
    if(!w || !w.edition || !w.essaiPartie){ setTimeout(go, 80); return; }
    const j = jeuCourant(); w.format(mode === 'repartir' ? format : 'tel'); w.edition(false); w.appliquer(j ? Object.assign(resoudre(j), {id: j.id}) : {pages: []});
    if(sel.page) w.montrer(sel.page); w.essaiPartie(partieEssai(k)); f.dataset.pret = '1'; repBrancher(f, k + 1); cadrer();
  };
  go();
}
function choisirNTel(n){
  nTel = Math.max(1, Math.min(4, +n || 1));
  majNTel();
  if(mode === 'essayer' && avantNoms() && !partieNoms && nTel > 1) etat('Les autres téléphones arriveront quand le téléphone 1 aura validé les noms', 'info');   // V84
  if(nTel > 1 && format !== 'tel') choisirFormat('tel');   // plusieurs téléphones : la version téléphone
  telsPoser();
}
function majNTel(){   // V84 : le nombre de téléphones voulu ; avant les noms, un seul se montre (les autres arrivent après)
  seg($('nbTel'), [[1, '1'], [2, '2'], [3, '3'], [4, '4']], () => nTel, choisirNTel);
}
function choisirMode(v){
  finSolution(); if(v !== 'essayer') partieNoms = null;
  if(v === 'essayer' && mode === 'repartir'){ nTel = 4; majNTel(); }
  else if(v === 'essayer' && mode !== 'essayer'){ nTel = 1; }   /* V84 (Luc : « quand je fais juste le essayer et que je suis pas en train de transférer les 4 téléphones, je veux le téléphone principal, celui qui contient tout. Comme s'il y avait qu'un seul joueur ») */   // V79 (Luc : « la touche Essayer va nous mettre de nouveau les 4 téléphones côte à côte »)
  mode = v; if(v !== 'modifier') sel.el = null;
  seg($('mode'), [['modifier', '✥ Modifier'], ['essayer', '▶ Essayer']], () => mode, choisirMode);
  $('app').classList.toggle('essai', mode === 'essayer');   // V19 : le jeu en grand, comme un joueur (ni les pages, ni les réglages)
  $('debut').hidden = mode !== 'essayer'; $('tels').hidden = mode === 'modifier'; majColonne();
  $('app').classList.toggle('repartir', mode === 'repartir'); $('repartBtn').setAttribute('aria-pressed', String(mode === 'repartir'));   // V79
  $('tels').hidden = mode !== 'essayer'; $('reglesBtn').hidden = mode !== 'repartir'; $('reglesR').hidden = true; $('ecranR').hidden = true; $('manqueR').hidden = true; fermerMenuR();
  const m = M(); if(m && m.edition){ m.edition(mode !== 'essayer'); if(m.choisir) m.choisir(null); appliquer(); }   // V79 : « Répartir » : le jeu au complet, tout se voit (rien ne bouge)
  if(mode === 'essayer' && nTel > 1 && format !== 'tel') choisirFormat('tel');
  majNTel(); telsPoser();   // V75 : les autres téléphones (en « Modifier » : plus qu'un)
  if(onglet === 'page'){ rendreCalques(); rendreFiche(); }
}
$('debut').onclick = () => {   // « ⟲ Depuis le début » : le jeu repart de sa 1re page, comme pour un joueur
  const j = jeuCourant(), m = M(); if(!j || !m) return;
  sel.page = j.pages[0].id; sel.el = null;
  m.edition(true); m.edition(false);   // la page se vide, puis tout réapparaît comme à l'ouverture
  appliquer(); rendreCote();
  if(nTel > 1) telsPoser();   // V75 : tous les téléphones repartent, une partie neuve
};
document.addEventListener('keydown', ev => { if(ev.key === 'Escape' && (mode === 'essayer' || mode === 'repartir') && MC.hidden && $('menu').hidden && $('reglesR').hidden && $('manqueR').hidden && !$('repMenu')) choisirMode('modifier'); });   // V79 : Échap ferme d'abord le menu, les règles
function choisirFormat(v){
  if(v !== 'tel' && v !== 'pc') return;
  if(v === 'pc' && nTel > 1 && mode === 'essayer'){ nTel = 1; majNTel(); format = v; telsPoser(); }   // V75 : l'ordinateur : un seul écran
  format = v; cadrer(); const m = M(); if(m && m.format) m.format(format); appliquer(); if(mode === 'repartir') telsPoser();   // V79 : les 4 téléphones aussi
  $('format').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(JSON.stringify(format) === b.dataset.v)));
  if(ONGLETS.includes(onglet)) rendrePanneau();
  majColonne();
}
function majColonne(){ const c = $('colonne'); if(c) c.hidden = !(format === 'pc' && mode === 'modifier'); }   // V43 : « En une colonne », sur l'ordinateur
confirmer($('colonne'), () => { const p = pageCourante(); if(!p || format !== 'pc') return; enColonne(p); changer(true); rendreCalques(); rendreFiche();
  etat('Toute la page en une colonne ✓ (↶ pour revenir)', 'ok'); });
seg($('format'), [['tel', 'Téléphone'], ['pc', 'Ordinateur']], () => format, choisirFormat);
seg($('nbTel'), [[1, '1'], [2, '2'], [3, '3'], [4, '4']], () => nTel, choisirNTel);   // V75
/* V79 (Luc, 09/12 : « une touche dans l'écran central […] en haut à droite […] répartir entre les téléphones […] une touche où il y a 4 téléphones côte à côte » ;
   puis : « je vais avoir 5 téléphones à l'écran qui vont apparaître. Le téléphone principal qui sera central […] un halo périphérique […] 2 téléphones à gauche qui sera
   téléphone 1, téléphone 2, et 2 téléphones à droite qui seront téléphone 3, téléphone 4 […] Sur le téléphone central, en haut, il sera marqué jeu au complet […]
   quand je clique sur un élément, il est proposé sur tous les téléphones, ou […] téléphone 1, téléphone 2, téléphone 3, téléphone 4 […] je peux, si je veux, faire un
   appui long […] et je peux le faire glisser sur le téléphone 1 […] je fais un appui long dessus sur le téléphone 4 et je le fais glisser sur le téléphone 3. Et là,
   ça passera de 4 vers 3 »). Le mode « repartir » : le jeu au complet au centre (comme dans « Modifier », mais rien ne bouge), les téléphones 1 à 4 autour (ils jouent la
   page, chacun ce qu'il a) ; un clic : ses téléphones ; un appui long : on le glisse. « 📐 Les règles de répartition » : avec 3 ou 2 téléphones (pour « Essayer »). */
const REGLES_R0 = {3: [1, 2, 3, 1], 2: [1, 2, 1, 2]};
function normRegl(v){ const x = v && typeof v === 'object' ? v : {}, o = {};
  [3, 2].forEach(N => { const a = Array.isArray(x[N]) ? x[N] : REGLES_R0[N]; o[N] = [0, 1, 2, 3].map(k => { const n = Math.round(+a[k]); return n >= 1 && n <= N ? n : REGLES_R0[N][k]; }); });
  return o; }
const SVG_4T = '<svg class="svg-4t" viewBox="0 0 46 20" aria-hidden="true">' + [0, 1, 2, 3].map(k => `<rect x="${1 + k*11.5}" y="1" width="9" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M${4 + k*11.5} 16h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`).join('') + '</svg>';
$('repartBtn').innerHTML = SVG_4T;   // V80 (Luc, 09/12 : « Je ne veux pas le texte […] je veux que les 4 téléphones ») : le nom au survol seulement
$('repartBtn').onclick = () => choisirMode(mode === 'repartir' ? 'modifier' : 'repartir');
const listeR = (p, cle) => ((p && p.repart) || {})[cle] || [];   // V80 : [1, 2, 3, 4] : sur tous ; [] : pas encore placé
function poserR(p, cle, L, sans){   // la nouvelle liste de téléphones de cet élément ([1, 2, 3, 4] : sur tous ; aucun : pas encore placé)
  L = [...new Set(L)].filter(n => n >= 1 && n <= 4).sort((a, b) => a - b);
  p.repart = p.repart || {}; if(L.length) p.repart[cle] = L; else delete p.repart[cle];
  if(!Object.keys(p.repart).length) delete p.repart;
  if(!sans) changer(true);
}
function nomR(p, cle){   // le nom de ce qu'on répartit
  const E = QE(), X = p.enigme, m = /^(photo|texte|son|video|ordre|temoignages)\.(\d+)$/.exec(cle), mq = /^e(\d+):(.+)$/.exec(cle);
  if(X && mq){ const r = (X.plus.reponses || [])[+mq[1] - 1]; return 'Énigme ' + (r ? sousRang(X, +mq[1] - 1) : 2) + ' · ' + (r && r.enq ? nomR(Object.assign({}, p, {enigme: r.enq}), mq[2]) : mq[2]); }   // V99
  if(X && /^reponse\.\d$/.test(cle)){ const k = +cle.slice(8), r = k ? (X.plus.reponses || [])[k - 1] : null; return 'Réponse ' + (k + 1) + ' · ' + (k ? r && r.question || '' : X.reponse.question || ''); }   // V86
  if(X && cle === 'reponse.qui') return 'Réponse 1 · ' + (X.reponse.libQui || 'Qui ?'); if(X && cle === 'reponse.quand') return 'Réponse 2 · ' + (X.reponse.libQuand || 'À quelle heure ?');   // V83
  if(m && X){ const k = +m[2];
    if(m[1] === 'temoignages'){ const q = X.personnages[k]; return 'Témoignage ' + (k + 1) + (q && q.nom ? ' · ' + q.nom : ''); }
    if(m[1] === 'ordre'){ const e = X.ordre.liste[k]; return ({images: 'Image', textes: 'Témoignage', videos: 'Témoignage filmé'}[X.ordre.sorte] || 'Case') + ' ' + (k + 1) + (e && e.qui.trim() ? ' · ' + e.qui.trim() : ''); }
    return {photo: 'Photo', texte: 'Texte', son: 'Bande sonore', video: 'Vidéo'}[m[1]] + ' ' + (k + 1); }
  const so = (p.sons || []).find(z => z && z.id === cle); if(so) return '🔊 ' + nomSon(so.son);   // V82 : un fond sonore
  const e = (p.elements || []).find(z => z.id === cle); if(!e) return 'Cet élément';
  if(e.type === 'bloc') return (E && E.NOMS && E.NOMS[e.bloc]) || 'Ce bloc';
  if(e.type === 'texte' || e.type === 'touche') return coupeQ(e.texte || (e.type === 'touche' ? 'Une touche' : 'Un texte'), 40);
  if(e.type === 'image') return qNomImage(e.image) || 'Une image';
  return 'Cet élément';
}
const repCle = z => { const s = z.closest('.enq-sous'), h = s && s.closest('.rp-sous[data-rp]'); return h ? 'e' + h.dataset.rp + ':' + z.dataset.rep : z.dataset.rep; };   // V99 : une partie de l'Énigme 2 : sa clé à elle (« e1:ordre.3 »)
const repNoeud = (d, cle) => { const m = /^e(\d+):(.+)$/.exec(cle); return m ? d.querySelector('.rp-sous[data-rp="' + m[1] + '"] .enq-sous [data-rep="' + m[2] + '"]') : d.querySelector('[data-rep="' + cle + '"]'); };
function cleR(t, x, y){   // ce qu'on a touché : une partie d'un bloc (une photo, un texte, un témoignage…), sinon l'élément de la page
  const r = t && t.closest && t.closest('[data-rep]'); if(r) return repCle(r);
  const e = t && t.closest && t.closest('.el[data-id]'); if(!e) return '';
  const d = [...e.querySelectorAll('[data-rep]')].filter(z => { const b = z.getBoundingClientRect(); return b.width && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }).pop();   // dans le jeu au complet, le bloc est par-dessus : la partie sous le doigt (la plus au fond : V99, celle de l'Énigme 2)
  return d ? repCle(d) : e.dataset.id;
}
function cleU(p, cle){   // V80 : la clé d'un élément à placer : une partie d'un bloc qui n'en a qu'une, c'est le bloc entier
  if(!/\./.test(cle)) return cle; const U = unitesR(p); if(U.some(u => u.cle === cle)) return cle;
  const b = elBloc(p, cle.split('.')[0]); return b ? b.id : cle;
}
function sousR(X, bloc){   // les parties d'un bloc qui se placent une à une (s'il y en a plusieurs)
  const E = QE(); if(!E || !X) return [];
  if(['photo', 'texte', 'son', 'video'].includes(bloc)){ const L = E.versions(X, bloc).map((o, k) => [o.v, k]).filter(([v]) => bloc === 'photo' ? v.photo || String(v.idee || '').trim()
      : bloc === 'texte' ? String(v.texte || '').trim() : bloc === 'son' ? String(v.texte || '').trim() || v.enreg : v.video || String(v.texte || '').trim()).map(([v, k]) => bloc + '.' + k);
    return L.length > 1 ? L : []; }
  if(bloc === 'reponse' && X.modele === 'simple' && X.plus && (X.plus.reponses || []).length) return ['reponse.0'].concat(X.plus.reponses.map((r, k) => 'reponse.' + (k + 1)));   // V86 : chaque réponse, sur son téléphone
  if(bloc === 'reponse' && X.modele === 'plan') return ['reponse.qui', 'reponse.quand'];   // V83 : « Qui ? » et « À quelle heure ? », chacune à part
  if(bloc === 'temoignages' && X.modele === 'plan' && X.personnages.length > 1) return X.personnages.map((p, k) => 'temoignages.' + k);   // V81 : chaque témoignage à part
  if(bloc === 'ordre' && X.modele === 'ordre' && X.ordre.sorte !== 'puzzle' && X.blocs.some(b => b.id === 'reponse' && !b.cache)) return X.ordre.liste.map((e, k) => 'ordre.' + k);
  return [];
}
function unitesR(p, f){   // V80 : tout ce qui se place sur les téléphones, sur cette page : chaque élément (ou chaque partie d'un bloc qui en a plusieurs)
  const X = p.type === 'enigme' ? p.enigme : null, M = (p.mises || {})[f || format] || {}, caches = X ? new Set(X.blocs.filter(b => b.cache).map(b => b.id)) : new Set(), U = [];
  (p.elements || []).forEach(e => { if((M[e.id] || {}).cache || e.cote || e.voir) return;   // V81 : « Poursuivre » (seulement quand on revient voir la page) : ne se place pas, il suit tous les téléphones
    if(e.type === 'bloc' && X){ if(caches.has(e.bloc) || sansBlocQ(p, e.bloc)) return; const S = sousR(X, e.bloc);   // V101 : les pièges (une fenêtre), les indices (« Un indice ? », une touche) : rien à placer
      if(e.bloc === 'reponse') (X.plus.reponses || []).forEach((r, i) => { if(r && r.enq) r.enq.blocs.filter(b => !b.cache).forEach(b => sousR(r.enq, b.id).forEach(k => U.push({cle: 'e' + (i + 1) + ':' + k, parent: e.id, sq: 'reponse.' + (i + 1)}))); });   // V99 : les parties de l'Énigme 2 (ses témoignages), chacune à part
      if(S.length){ S.forEach(k => U.push({cle: k, parent: e.id})); return; } }
    U.push({cle: e.id}); });
  (p.sons || []).forEach(s => { if(s && s.son) U.push({cle: s.id, son: true}); });   // V82 : les fonds sonores aussi
  return U;
}
const placeR = (p, u) => !!((p.repart || {})[u.cle] || (u.parent && (p.repart || {})[u.parent]) || (u.sq && (p.repart || {})[u.sq]));
function manquesR(p){ return p ? unitesR(p).filter(u => !placeR(p, u)) : []; }
function majCompteR(){   // V80 (Luc : « le compteur qui dit tous les éléments qui n'ont pas encore été mis en place dans un téléphone […] Quand je commence à déplacer, il y en a 14,
  // puis 13 […] Et si je clique sur ce compteur, je connais les éléments. Enfin, le téléphone central, il fait entourer en rouge les éléments qui manquent »)
  const b = $('compteR'), p = pageCourante(); if(!b) return; b.hidden = mode !== 'repartir'; if(mode !== 'repartir' || !p){ $('manqueR').hidden = true; return; }
  const n = manquesR(p).length; b.textContent = n ? n + ' à placer' : '✓ Tout est placé'; b.classList.toggle('fini', !n);
  if(!$('manqueR').hidden) rendreManques();
  marquerManques(); sonsR();
}
function sonsR(){   // V82 : les fonds sonores de la page, en petites étiquettes au-dessus des téléphones : le jeu au complet les a tous (rouge : pas encore placé) ; chaque téléphone, les siens
  document.querySelectorAll('#boite .rep-sons').forEach(z => z.remove()); const p = pageCourante(); if(mode !== 'repartir' || !p) return;
  const S = (p.sons || []).filter(s => s && s.son); if(!S.length) return;
  document.querySelectorAll('#boite .tel-nom:not(.ec-nom)').forEach(n => { const t = n.style.gridArea === 'n0' ? 0 : +String(n.style.gridArea).slice(1);   // V102 : jamais sur l’écran commun (non joueur)
    const L = S.filter(s => !t || listeR(p, s.id).includes(t)); if(!L.length) return;
    const z = document.createElement('span'); z.className = 'rep-sons';
    z.innerHTML = L.map(s => `<button type="button" class="rep-son${!t && !listeR(p, s.id).length ? ' manque' : ''}" data-cle="${esc(s.id)}" data-tel="${t}">${esc(nomR(p, s.id))}</button>`).join('');
    n.appendChild(z); });
}
document.addEventListener('pointerdown', ev => { const b = ev.target.closest && ev.target.closest('.rep-son'); if(!b || mode !== 'repartir' || ev.button > 0) return; ev.preventDefault(); fermerMenuR(); try{ b.setPointerCapture(ev.pointerId); }catch(e){}   // tout le glisser reste ici, même au-dessus d'un téléphone
  const x = ev.clientX, y = ev.clientY; repG = {f: null, tel: +b.dataset.tel || 0, cle: b.dataset.cle, x0: x, y0: y, long: false, t: setTimeout(() => { if(!repG) return; repG.long = true; fantomeR(repG, x, y); }, 380)}; });
document.addEventListener('pointermove', ev => { if(!repG || repG.f !== null) return; const x = ev.clientX, y = ev.clientY;
  if(!repG.long){ if(Math.hypot(x - repG.x0, y - repG.y0) > 8){ clearTimeout(repG.t); repG.long = true; fantomeR(repG, x, y); } return; } fantomeR(repG, x, y); });
document.addEventListener('pointerup', ev => { if(!repG || repG.f !== null) return; const g = repG, x = ev.clientX, y = ev.clientY; repG = null; clearTimeout(g.t); finFantomeR();
  if(g.long) deposerR(g, telSous(x, y)); else menuR(g.cle, g.tel, x, y); });
function marquerManques(){ const go = () => { let d = null; try{ d = jeu.contentDocument; }catch(e){} if(!d) return; const p = pageCourante();
    d.querySelectorAll('.rep-manque').forEach(z => z.classList.remove('rep-manque')); if(mode !== 'repartir' || !p) return;
    manquesR(p).forEach(u => { const z = /\./.test(u.cle) ? repNoeud(d, u.cle) : d.querySelector('.el[data-id="' + u.cle + '"]'); if(z) z.classList.add('rep-manque'); }); };
  go(); setTimeout(go, 250); setTimeout(go, 900); }
function rendreManques(){ const z = $('manqueR'), p = pageCourante(), L = p ? manquesR(p) : [];
  z.innerHTML = '<b>Pas encore placés</b>' + (L.length ? L.map(u => `<button type="button" class="rep-manque-l" data-cle="${esc(u.cle)}">${esc(nomR(p, u.cle))}</button>`).join('') : '<p>Tout est placé sur les téléphones ✓</p>'); }
$('compteR').onclick = () => { const z = $('manqueR'); z.hidden = !z.hidden; if(!z.hidden) rendreManques(); };
$('manqueR').addEventListener('click', ev => { const b = ev.target.closest('[data-cle]'); if(!b) return; const r = b.getBoundingClientRect(); $('manqueR').hidden = true; menuR(b.dataset.cle, 0, r.left + r.width/2, r.bottom); });
function cadresR(){ return [[$('cadre'), 0]].concat([...document.querySelectorAll('#boite .cadre.autre')].map(c => [c, +c.dataset.tel || 0])); }
function telSous(x, y){ const c = cadresR().find(([c]) => { const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }); return c ? c[1] : -1; }
let repG = null;   // l'appui en cours : {f, tel, cle, x0, y0, t, long}
let repS = null;   // V81 : la sélection groupée en cours (le cadre tiré dans le jeu au complet)
/* V85 (Luc, 10/12 : « je ne peux pas faire le glisser de ces plusieurs éléments sélectionnés ensemble. Et je ne peux pas faire la sélection de plusieurs éléments sur le
   téléphone 1 ») : le cadre se tire dans chaque téléphone ; ce qu'il a pris reste choisi (entouré) : un clic sur l'un d'eux, le menu de tous ; un appui long, on les glisse tous */
let repSel = null;   // {f, tel, cles}
function repBrancher(f, tel){   // dans ce téléphone, en mode « repartir » : toucher (ses téléphones) ou glisser (vers un autre téléphone)
  let w = null; try{ w = f.contentWindow; }catch(e){} if(!w || !w.document || w.__rep) return; w.__rep = true;
  const versAtelier = ev => { const r = f.getBoundingClientRect(), k = r.width/(f.offsetWidth || 1); return [r.left + ev.clientX*k, r.top + ev.clientY*k]; };
  const bloquer = ev => { if(mode !== 'repartir') return false; ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); return true; };
  w.addEventListener('pointerdown', ev => { if(!bloquer(ev) || ev.button > 0) return;
    const c0 = cleR(ev.target, ev.clientX, ev.clientY), [x, y] = versAtelier(ev), c1 = c0 ? cleU(pageCourante(), c0) : '';
    const groupe = repSel && repSel.f === f && repSel.cles.length > 1 && repSel.cles.includes(c1);   // V85 : un élément de la sélection : toute la sélection
    if(groupe){ const z = $('repMenu'); if(z) z.remove(); } else fermerMenuR();
    if(!c0){ lassoR(f, x, y); return; }   // V81, V85 : d'un endroit vide, dans n'importe quel téléphone : la sélection groupée
    const cle = groupe ? repSel.cles.slice() : c1;
    repG = {f, tel: +f.dataset.telR || 0, cle, x0: x, y0: y, long: false, t: setTimeout(() => { if(!repG || repG.def) return; repG.long = true; fantomeR(repG, x, y); }, 380),
      doigt: (ev.pointerType === 'touch' || ev.pointerType === 'pen') && !groupe, yi: ev.clientY}; }, true);   // V100 : au doigt, glissé tout de suite : son téléphone défile
  w.addEventListener('pointermove', ev => { if(mode === 'repartir' && repS && repS.f === f){ ev.preventDefault(); [repS.x, repS.y] = versAtelier(ev); dessinLasso(); return; }
    if(mode !== 'repartir' || !repG || repG.f !== f) return; ev.preventDefault(); const [x, y] = versAtelier(ev);
    if(repG.def){ defilerR(repG, ev.clientY); return; }
    if(!repG.long){ if(Math.hypot(x - repG.x0, y - repG.y0) > 8){ clearTimeout(repG.t);
      if(repG.doigt){ repG.def = {s: defileurDe(f), v: 0, y: repG.yi, t: performance.now()}; defilerR(repG, ev.clientY); return; }   // V100 (Luc, sur sa tablette) : le doigt fait défiler ; un appui long prend l'élément
      repG.long = true; fantomeR(repG, x, y); } return; }   // on glisse tout de suite : c'est aussi un glisser
    fantomeR(repG, x, y); }, true);
  w.addEventListener('pointerup', ev => { if(mode === 'repartir' && repS && repS.f === f){ bloquer(ev); [repS.x, repS.y] = versAtelier(ev); finLassoR(); return; }
    if(!bloquer(ev) || !repG || repG.f !== f) return; const g = repG, [x, y] = versAtelier(ev); repG = null; clearTimeout(g.t); finFantomeR();
    if(g.def){ elanR(g.def); return; }   // V100 : il a défilé : rien d'autre
    if(g.long) deposerR(g, telSous(x, y)); else menuR(g.cle, g.tel, x, y); }, true);
  w.addEventListener('pointercancel', () => { if(repG && repG.f === f){ clearTimeout(repG.t); finFantomeR(); repG = null; } }, true);
  ['click', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'touchstart', 'dragstart', 'keydown'].forEach(t => w.addEventListener(t, bloquer, true));
}
/* V100 : le contenu d'un aperçu (un téléphone de « Répartir ») défile au doigt ; lâché, un élan qui ralentit */
function defileurDe(f){ let doc; try{ doc = f.contentDocument; }catch(e){ return null; } if(!doc || !doc.body) return null;
  let b = null, a = 0; const w = doc.defaultView;
  [doc.scrollingElement].concat([...doc.body.querySelectorAll('*')]).forEach(n => { if(!n || n.scrollHeight <= n.clientHeight + 1) return;
    if(n !== doc.scrollingElement && !/auto|scroll/.test(w.getComputedStyle(n).overflowY)) return; const r = n.getBoundingClientRect(), s = n === doc.scrollingElement ? w.innerWidth*w.innerHeight : r.width*r.height; if(s > a){ a = s; b = n; } });
  return b; }
function defilerR(g, yi){ const d = g.def, t = performance.now(), dy = yi - d.y; if(d.s) d.s.scrollTop -= dy; d.v = 0.8*d.v + 0.2*(-dy/Math.max(1, t - d.t)); d.y = yi; d.t = t; }
function elanR(d){ const s = d.s; let v = d.v*16; if(!s || Math.abs(v) <= 2) return; const pas = () => { s.scrollTop += v; v *= 0.93; if(Math.abs(v) > 0.5) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
function fantomeR(g, x, y){
  let z = $('repFantome'); if(!z){ z = document.createElement('div'); z.id = 'repFantome'; z.className = 'rep-fantome'; document.body.appendChild(z); }
  z.textContent = '✋ ' + (Array.isArray(g.cle) ? g.cle.length + ' éléments' : nomR(pageCourante(), g.cle)); z.style.left = x + 'px'; z.style.top = y + 'px';
  const t = telSous(x, y); cadresR().forEach(([c, n]) => c.classList.toggle('rep-vise', n === t && n !== g.tel));
}
function finFantomeR(){ const z = $('repFantome'); if(z) z.remove(); cadresR().forEach(([c]) => c.classList.remove('rep-vise')); }
function deposerR(g, t){   // lâché sur le téléphone t : du jeu au complet, il s'ajoute à ce téléphone ; d'un téléphone, il passe de l'un à l'autre ; sur le jeu au complet : sur tous
  const p = pageCourante(); if(!p || t < 0 || t === g.tel) return;
  const C = Array.isArray(g.cle) ? g.cle : [g.cle], nom = C.length > 1 ? C.length + ' éléments' : '« ' + nomR(p, C[0]) + ' »';   // V85 : toute une sélection à la fois
  finPrisR();
  if(t === 0){ C.forEach(k => poserR(p, k, [1, 2, 3, 4], true)); changer(true); etat(nom + ' : sur tous les téléphones ✓', 'ok'); return; }
  C.forEach(k => { const L = listeR(p, k); poserR(p, k, g.tel === 0 ? L.concat(t) : L.filter(n => n !== g.tel).concat(t), true); }); changer(true);
  etat(nom + ' : ' + (g.tel ? 'du téléphone ' + g.tel + ' vers le ' + t : 'aussi sur le téléphone ' + t) + ' ✓', 'ok');
}
function menuR(cle, tel, x, y){   // un clic : sur tous, ou sur les téléphones choisis (plusieurs à la fois) ; V81 : cle peut être une liste (une sélection groupée)
  { const z0 = $('repMenu'); if(z0) z0.remove(); } const p = pageCourante(); if(!p) return; const C = Array.isArray(cle) ? cle : [cle];
  const tousOnt = (q, n) => C.every(k => n ? listeR(q, k).includes(n) : listeR(q, k).length === 4);
  const z = document.createElement('div'); z.id = 'repMenu'; z.className = 'rep-menu'; z.dataset.cle = C.join(' ');
  /* V80 (Luc, 09/12 : « texte 1 […] sur tous les téléphones en une seule ligne sans une case, et le petit carré à sa droite avec où on coche […] que les 5 lignes soient
     les unes sur les autres en aligné ») : une ligne chacune, son petit carré à droite */
  const ligne = (n, t, oui) => `<button type="button" class="rep-coche" data-t="${n}" aria-pressed="${oui}"><span>${t}</span><i class="rep-case" aria-hidden="true"></i></button>`;
  z.innerHTML = `<b>${esc(C.length > 1 ? C.length + ' éléments choisis' : nomR(p, C[0]))}</b>` + ligne(0, 'Sur tous les téléphones', tousOnt(p, 0)) + [1, 2, 3, 4].map(n => ligne(n, 'Téléphone ' + n, tousOnt(p, n))).join('');
  document.body.appendChild(z);
  const W = z.offsetWidth, H = z.offsetHeight; z.style.left = Math.max(6, Math.min(innerWidth - W - 6, x - W/2)) + 'px'; z.style.top = Math.max(6, Math.min(innerHeight - H - 6, y + 10)) + 'px';
  z.addEventListener('click', ev => { const b = ev.target.closest('[data-t]'); if(!b) return; const n = +b.dataset.t, q = pageCourante(); if(!q) return;
    const oui = tousOnt(q, n);   // tous l'ont déjà : on l'enlève à tous ; sinon : on le donne à tous
    C.forEach(k => { const M = listeR(q, k); poserR(q, k, n === 0 ? (oui ? [] : [1, 2, 3, 4]) : oui ? M.filter(t => t !== n) : M.concat(n), true); }); changer(true);
    z.querySelectorAll('[data-t]').forEach(c => c.setAttribute('aria-pressed', String(tousOnt(q, +c.dataset.t)))); });
}
function fermerMenuR(){ const z = $('repMenu'); if(z) z.remove(); finPrisR(); }
function finPrisR(){ repSel = null; cadresR().forEach(([c]) => { const f = c.tagName === 'IFRAME' ? c : c.querySelector('iframe'); let d = null; try{ d = f && f.contentDocument; }catch(e){} if(d) d.querySelectorAll('.rep-pris').forEach(n => n.classList.remove('rep-pris')); }); }
/* V81 (Luc, 09/12 : « je veux aussi pouvoir faire une sélection groupée […] cliquer en dehors du carré, étendre le carré de sélection en bas à droite, et comme ça je peux
   en sélectionner plusieurs […] tous ceux qui ont été sélectionnés, soit ils vont sur tous les téléphones, soit ils vont sur le téléphone 1 ») : dans le jeu au complet,
   tirer un cadre depuis un endroit vide : ce qu'il touche est choisi (entouré), puis un seul menu pour tous */
function lassoR(f, x0, y0){ let z = $('repLasso'); if(!z){ z = document.createElement('div'); z.id = 'repLasso'; z.className = 'rep-lasso'; document.body.appendChild(z); }
  repS = {f, x0, y0, x: x0, y: y0}; dessinLasso(); }
function dessinLasso(){ const z = $('repLasso'); if(!z || !repS) return; const r = $('repLasso').style;
  r.left = Math.min(repS.x0, repS.x) + 'px'; r.top = Math.min(repS.y0, repS.y) + 'px'; r.width = Math.abs(repS.x - repS.x0) + 'px'; r.height = Math.abs(repS.y - repS.y0) + 'px'; }
function finLassoR(){ const g = repS; repS = null; const z = $('repLasso'); if(z) z.remove(); if(!g) return;
  const p = pageCourante(); let d = null; try{ d = g.f.contentDocument; }catch(e){} if(!p || !d || Math.hypot(g.x - g.x0, g.y - g.y0) < 6) return;
  const fr = g.f.getBoundingClientRect(), k = fr.width/(g.f.offsetWidth || 1), A = {l: Math.min(g.x0, g.x), r: Math.max(g.x0, g.x), t: Math.min(g.y0, g.y), b: Math.max(g.y0, g.y)};
  const pris = unitesR(p).filter(u => { const n = /\./.test(u.cle) ? repNoeud(d, u.cle) : d.querySelector('.el[data-id="' + u.cle + '"]'); if(!n || !n.getClientRects().length) return false;
    const b = n.getBoundingClientRect(), l = fr.left + b.left*k, r = fr.left + b.right*k, t = fr.top + b.top*k, bo = fr.top + b.bottom*k;
    if(!(r > A.l && l < A.r && bo > A.t && t < A.b)) return false; n.classList.add('rep-pris'); return true; });
  if(!pris.length){ etat('Rien dans ce cadre', 'info'); return; }
  const tel = +g.f.dataset.telR || 0; repSel = {f: g.f, tel, cles: pris.map(u => u.cle)};   // V85 : gardée, pour glisser tout ensemble
  menuR(repSel.cles, tel, A.r, A.b); }
document.addEventListener('pointerdown', ev => { const z = $('repMenu'); if(z && !z.contains(ev.target)) fermerMenuR(); const q = $('manqueR'); if(q && !q.hidden && !q.contains(ev.target) && ev.target !== $('compteR')) q.hidden = true; const r = $('reglesR'); if(r && !r.hidden && !r.contains(ev.target) && ev.target !== $('reglesBtn')) r.hidden = true; }, true);
document.addEventListener('keydown', ev => { if(ev.key === 'Escape'){ fermerMenuR(); $('reglesR').hidden = true; $('ecranR').hidden = true; $('manqueR').hidden = true; } });
function repAutres(){   // les téléphones 1 à 4 : le jeu tel qu'il est maintenant, sur la même page
  const j = jeuCourant();
  document.querySelectorAll('#boite .cadre.autre iframe').forEach(f => { let w = null; try{ w = f.contentWindow && f.contentWindow.Jeu; }catch(e){}
    if(!w || !w.appliquer || !w.essaiPartie || !f.dataset.pret) return;
    w.appliquer(j ? Object.assign(resoudre(j), {id: j.id}) : {pages: []}); if(sel.page && w.page() !== sel.page) w.montrer(sel.page); });
}
function rendreReglesR(){   // « 📐 Les règles de répartition » : pour tout le jeu
  const z = $('reglesR'), j = jeuCourant(), G = normRegl(j && j.repart);
  const l = (N, t) => `<div class="rep-l"><span>Ce qui est sur le téléphone ${t} va sur</span><div class="rep-p">${Array.from({length: N}, (_, i) => `<button type="button" class="rep-coche" data-rg="${N}:${t}:${i + 1}" aria-pressed="${G[N][t - 1] === i + 1}"><span>Tél. ${i + 1}</span><i class="rep-case" aria-hidden="true"></i></button>`).join('')}</div></div>`;   // V80 : le même petit carré
  z.innerHTML = '<b>📐 Les règles de répartition</b><p>Pour tout le jeu. Sur 4 téléphones, chacun a ce que tu lui donnes. Avec moins de téléphones, ce qui était sur un téléphone de trop va sur un autre. Un seul téléphone a tout.</p>'
    + '<h4>Avec 3 téléphones</h4>' + l(3, 4) + '<h4>Avec 2 téléphones</h4>' + l(2, 3) + l(2, 4) + '<p>Pour le voir : ▶ Essayer, puis 3 ou 2 téléphones.</p>';
}
$('ecranR').addEventListener('click', ev => { const b = ev.target.closest('button'); if(!b) return; const j = jeuCourant(); if(!j) return; const g = b.closest('[data-ecs]');
  if(b.dataset.ecv){ j.ecran = j.ecran || {on: true}; const L = new Set(j.ecran.videos || []); if(L.has(b.dataset.ecv)) L.delete(b.dataset.ecv); else L.add(b.dataset.ecv); j.ecran.videos = [...L]; changer(true); rendreEcranR(); ecranMaj(); return; }
  if(!g || b.dataset.v == null) return; const k = g.dataset.ecs, v = b.dataset.v;
  if(k === 'voir'){ ecranVoir = v; rendreEcranR(); ecranMaj(); return; }
  j.ecran = j.ecran || {on: true};
  if(k === 'on') j.ecran.on = v === 'oui';
  else if(k === 'tout'){ if(v === 'tout'){ delete j.ecran.videos; delete j.ecran.choix; } else j.ecran.choix = true; }
  else if(k.indexOf('st-') === 0){ j.ecran.style = j.ecran.style || {}; j.ecran.style[k.slice(3)] = v; }
  changer(true); rendreEcranR(); ecranMaj(); });
$('reglesBtn').onclick = () => { const z = $('reglesR'); z.hidden = !z.hidden; if(!z.hidden) rendreReglesR(); };
$('reglesR').addEventListener('click', ev => { const b = ev.target.closest('[data-rg]'); if(!b) return; const [N, t, n] = b.dataset.rg.split(':').map(Number), j = jeuCourant(); if(!j) return;
  j.repart = normRegl(j.repart); j.repart[N][t - 1] = n; changer(true); rendreReglesR(); });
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
  P = completer(choisi); dernier = sansDates(P); charge = true;
  try{   // une nouvelle version de l'atelier : une copie de sécurité du travail de cet appareil, au cas où
    const V = +($('marqueV') ? $('marqueV').textContent.replace(/\D+/g, '') : 0), v0 = +localStorage.getItem('atelier-version') || 0;
    if(V && v0 !== V){ if(ici && (ici.jeux || []).length) garderSecurite(ici, 'ton travail juste avant la V' + V); localStorage.setItem('atelier-version', String(V)); }
  }catch(e){}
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

/* ---------- le mode d'emploi (V13, Luc le 05/12 : pas de textes d'explication dans l'atelier, « comme un mode d'emploi interactif
   si un jour je ne sais plus comment ça marche ») : menu ☰ → L'atelier → « Mode d'emploi », un interrupteur à glisser.
   Allumé : sous la souris, une bulle explique la chose visée ; au toucher (téléphone), la bulle vient à la place de l'action. ---------- */
const K_AIDE = 'atelier-mode-emploi', BA = $('bulleAide');
const GESTE_M = 'Touche-le pour le choisir, fais-le glisser pour le déplacer, tire le rond blanc pour l\'agrandir. Touche-le une 2e fois pour écrire dedans. Clic droit (appui long sur le téléphone) : ses réglages.';
const GESTE_F = 'Touche-la pour la choisir, fais-la glisser pour la déplacer, tire le rond blanc pour l\'agrandir. Clic droit (appui long sur le téléphone) : ses réglages.';
const GESTE_T = 'Touche-la pour la choisir, fais-la glisser pour la déplacer, tire le rond blanc pour l\'agrandir. Touche-la une 2e fois pour écrire son nom. Clic droit (appui long sur le téléphone) : ses réglages.';
const typeCourant = () => (elCourant() || {}).type;
const AIDES = [   // [ce qu'on vise, le titre de la bulle, l'explication (ou une fonction qui la donne)] ; la chose la plus précise gagne
  // en haut
  ['#menuBtn', 'Le menu ☰', 'Tes jeux et « ＋ Nouveau jeu », les galeries, tes sauvegardes, ta clé GitHub, et ce mode d\'emploi.'],
  ['#etat', 'Un message', 'Il apparaît quand il se passe quelque chose : une copie faite, un souci d\'envoi… Le reste du temps, rien : ton travail s\'enregistre tout seul, à chaque changement.'],
  ['.marque', 'L\'atelier', 'Son numéro de version, et où en est ton travail.'],
  ['#annulerBtn', 'Annuler ↶', 'Défait ce que tu viens de faire, pas à pas. Sur l\'ordinateur : Ctrl+Z.'],
  ['#refaireBtn', 'Refaire ↷', 'Refait ce que tu viens d\'annuler. Sur l\'ordinateur : Ctrl+Y.'],
  ['#pleinBtn', 'Plein écran', 'Met l\'atelier sur tout l\'écran, ou en sort.'],
  ['#sauvegarder', 'Faire une copie maintenant', 'L\'atelier en fait déjà une tout seul, chaque jour. Celle-ci, tout de suite : par exemple avant un gros changement.'],
  ['#installer', 'Installer l\'atelier', 'L\'atelier devient une application, avec son icône et sa propre fenêtre.'],
  // l'aperçu
  ['#format', 'Téléphone ou ordinateur', 'Chaque page a deux mises en page : une pour le téléphone, une pour l\'ordinateur. Tu arranges celle que tu choisis ici, l\'autre ne bouge pas. Chaque joueur voit celle de son écran.'],
  ['#mode', 'Modifier ou essayer', '✥ Modifier : tu arranges la page. ▶ Essayer : tu joues comme un joueur, les touches font ce qu\'elles doivent faire.'],
  ['#agrandir', 'Agrandir', 'Donne plus de place à l\'aperçu (« Réduire » pour revenir).'],
  ['#jeu', 'L\'aperçu', 'La page telle que les joueurs la verront. Touche un élément pour le choisir, fais-le glisser pour le déplacer, tire le rond blanc pour l\'agrandir.'],
  // la liste des pages
  ['#jeuNom', 'Le jeu ouvert', 'Touche-le : à droite, tout le jeu (son nom, son concept, ses personnages, ses énigmes, le mettre en ligne). Clic droit (appui long sur le téléphone) : changer son nom.'],
  ['#pages [data-p]', 'Une page du jeu', 'Touche-la : tu travailles dessus, à droite et dans l\'aperçu. Clic droit (appui long sur le téléphone) : son nom, plus tôt ou plus tard, mettre de côté, archiver, supprimer. Appui long puis glisse : changer l\'ordre. Le jeu s\'ouvre sur la 1re page.'],
  ['#pagesCote [data-p]', 'Une page mise de côté', 'Elle reste dans le jeu, au cas où : tu peux la modifier, mais les joueurs ne la voient pas. Clic droit : « Remettre dans le jeu ».'],
  ['#coteTitre', 'Mis de côté', 'Les pages gardées au cas où : les joueurs ne les voient pas.'],
  ['#ajouterPage', '＋ Ajouter', 'Ajoute une page à la fin du jeu : un tableau, une énigme de la galerie (avec sa structure de départ, à remplir ou modifier), la page de paramétrage des joueurs, ou celle des personnages (présentation générale, ou un à un).'],
  ['#familles [data-fam="enigme"]', 'Énigmes', 'Les énigmes de la page : Énigme 1, Énigme 2… Chacune : l’énigme choisie, la réponse, les pièges, les indices. Son titre, sa photo, son texte sont des éléments de la page.'],   // V99
  ['#familles [data-fam="param"]', 'Paramétrage', 'Ce que les joueurs remplissent au début : combien ils sont, leurs prénoms, et sur quel téléphone joue chacun.'],
  ['#familles [data-fam="persos"]', 'Les personnages', 'Les fiches des personnages du jeu (leur photo de près, leur histoire, leur voix, leur vidéo), puis l’allure et la place de chaque carte.'],
  ['#pgPersos .dos[data-pf]', 'Un personnage', 'Touche son onglet pour ouvrir sa fiche (ce qu’il faut remplir est écrit en gris dans chaque case) ; le retoucher la referme. Dans l’aperçu, toucher sa carte l’ouvre aussi. Tiens-le et glisse-le pour changer l’ordre (les autres se poussent). Clic droit (appui long) : plus tôt, plus tard.'],
  ['#pgPersos [data-a="f^"]', 'Plus tôt', 'Ce personnage passe avant le précédent : son onglet et sa carte. Tu peux aussi tenir son onglet et le glisser.'],
  ['#pgPersos [data-a="fv"]', 'Plus tard', 'Ce personnage passe après le suivant : son onglet et sa carte. Tu peux aussi tenir son onglet et le glisser.'],
  ['#fRetire', 'Supprimer', 'Le retire de ce jeu (deux touches, pour être sûr). Sa fiche reste dans la Galerie des personnages (menu ☰) : ＋ le remet.'],
  ['#pgPersos .q-type .q-btn', 'La fiche type', 'La même disposition pour toutes les cartes : la photo, le nom, ce qui est écrit, les touches.'],
  ['#pgPersos [data-a^="vue:"]', 'La page', 'Présentation générale : une carte par personnage. Un à un : un personnage à la fois, avec « ‹ › » pour passer au suivant.'],
  ['#pgPersos [data-a="f+"]', '＋ Un personnage', 'Un nouveau personnage, ou un de la Galerie des personnages.'],
  ['#pgPersos [data-a="pourtous"]', 'Cette allure pour tous', 'Toutes les cartes prennent la police, les couleurs, le cadre et la taille de celle-ci.'],
  ['#fDispo', 'Remettre la disposition proposée', 'Replace les cartes, le titre et les touches comme l’atelier les proposait, sur le téléphone et sur l’ordinateur (deux touches).'],
  ['#persos .q-btn', 'Un personnage', 'Touche-le pour ouvrir sa fiche : la même dans tous les jeux où il joue.'],
  ['#pgEnigme .q-btn', 'Un bloc de l\'énigme', 'Touche-le pour ouvrir son dossier. Dans l\'aperçu, toucher un bloc l\'ouvre aussi.'],
  ['#pgEnigme [data-a^="objforme:"]', 'Sa forme sur le plan', 'Le dessin de l’objet sur le plan : un vase, un livre, une clé ou un bijou.'],   // V59
  ['#pgEnigme [data-a^="intact:"]', 'Il est là jusqu’à', 'La dernière heure où l’objet est encore là. À l’heure d’après, il est cassé ou il a disparu : celui qui était seul avec lui est le coupable.'],
  ['#pgEnigme [data-a^="objfin:"]', 'Ensuite', 'Cassé : les morceaux restent sur le plan. Disparu : il ne reste que sa place, en pointillés.'],
  ['#pgEnigme .q-pieces', 'Les pièces', 'Le nom de chaque pièce, pour faire de ce plan le lieu de ton jeu (une boulangerie, une école…). Écris-le avec le, la ou l’ (« La réserve ») : le jeu dira « dans la réserve », « du fournil ». Une case vide garde le nom du manoir ; les portes ne changent pas.'],
  ['#qSol', 'La solution', 'Dans l\'aperçu, place chaque personnage où il était vraiment, heure par heure : « Vérifier mes trajets » compare avec elle.'],
  ['.q-msg', 'L’allure du message', 'Son fond (une couleur, ou une image derrière), ses lettres, sa place sur l’écran, le son ou la voix qui le lit, et la vibration du téléphone. Chaque changement se voit dans l’aperçu.'],
  ['[data-a^="msgvoir:"]', 'Voir ce message', 'Le montre dans l’aperçu, avec son son, comme le joueur le verra.'],
  ['[data-a="fv+"]', 'Une autre possibilité de réponse', 'Un autre message pour une mauvaise réponse, avec son fond : à chaque nouvelle erreur, le suivant, dans l’ordre (première, seconde…).'],
  ['#qDepart', 'Repartir de la proposition de départ', 'Remet l\'énigme comme au début (deux touches).'],
  ['#pgEnigme [data-a^="bac:"]', 'Les pions à placer', 'En ligne : un bac en longueur, sous le plan. En colonne : une cartouche en hauteur, à mettre sur le côté. Tu peux aussi le glisser et changer sa taille dans l’aperçu.'],
  ['#qDispo', 'Remettre la disposition proposée', 'Replace les blocs de l’énigme comme l’atelier les proposait, sur le téléphone et sur l’ordinateur (deux touches). Leurs textes ne changent pas.'],
  ['#qTaille', 'La taille', 'La taille de tout le bloc : ses lettres, ses touches, son plan. Sa place : glisse-le dans l’aperçu ; le rond blanc l’agrandit.'],
  ['#pTaille', 'La taille', 'La taille de tout le bloc : ses lettres, ses touches. Sa place : glisse-le dans l’aperçu ; le rond blanc l’agrandit.'],
  ['#pDispo', 'Remettre la disposition proposée', 'Replace les blocs de la page des joueurs comme l’atelier les proposait, sur le téléphone et sur l’ordinateur (deux touches). Le titre et le texte restent où tu les as mis.'],
  ['#enigmes .q-gal-btn', 'Une énigme', 'Touche-la pour ouvrir sa fiche ; « ＋ En faire une page » la met dans le jeu ouvert.'],
  // à droite : La page
  ['#pgTitre', 'Le nom de la page', 'Touche-le et écris : il change aussi à gauche. Le titre sur la page qui avait le même texte change avec lui. En dessous, ce qu’il y a sur la page.'],
  ['#jTitre', 'Le jeu', 'Le jeu entier : son nom (écris-le dans le titre), son concept, le nombre de joueurs, son type, et le mettre en ligne pour les joueurs.'],
  ['#jConcept', 'Le principe du jeu', 'L\'histoire, le but : pour toi et pour l\'IA qui écrit l\'histoire ; les joueurs ne le voient pas.'],
  ['#jJoueurs', 'Nombre de joueurs', 'Combien de joueurs peuvent jouer ensemble. Pour l\'instant, c\'est noté ; les parties à plusieurs viendront avec le serveur.'],
  ['#jPrix', 'Type de jeu', 'Gratuit ou payant. Pour l\'instant, c\'est noté ; le paiement viendra plus tard.'],
  ['#mCorbeille', 'Jeux supprimés', 'Les jeux retirés de l\'atelier : rien n\'est perdu. « Remettre » le fait revenir ; « Effacer » l\'efface pour de bon (avec une question avant).'],
  ['.menu-suppr [data-r]', 'Remettre', 'Le jeu revient dans l\'atelier, tel qu\'il était.'],
  ['.menu-suppr [data-x]', 'Effacer', 'Pour de bon : il ne sera plus nulle part dans l\'atelier (une question avant).'],
  ['#familles [data-fam=fond]', 'Fond', 'La couleur derrière la page, quand aucune image n\'est en fond.'],
  ['#familles [data-fam=image]', 'Images', 'Les images de cette page (des photos, des dessins), chacune dans son dossier : Image 1, Image 2…'],
  ['#familles [data-fam=video]', 'Vidéos', 'Les vidéos de cette page, chacune dans son dossier : Vidéo 1, Vidéo 2… Son carré choisit une vidéo de la galerie ; « Le son » : sans (en boucle) ou avec (une fois) ; avec le son, ses touches « Réécouter » et « Envoyer vers ».'],
  ['.envt-o .dos', 'Les touches sur la vidéo', 'Réécouter, Envoyer vers : touche l’une, son dossier s’ouvre comme celui d’une touche de la page (son nom, ses lettres, son cadre, sa couleur, sa taille, sa place sur la vidéo).'],
  ['#fenpRetour', 'L’énigme', 'Referme la fenêtre : la colonne revient à l’énigme.'],
  ['#fenpSuppr', 'Supprimer cet indice', 'Son texte et sa fenêtre (deux touches, pour être sûr).'],
  ['.q-fenp .dos', 'Une fenêtre', 'Touche-la : elle s’ouvre comme une page (Fond, Titres, Textes, Images, Vidéos, Touches, Son) ; dans l’écran du centre, glisse-la, agrandis-la par son rond blanc, ou ce qu’il y a dedans.'],
  ['#familles [data-fam=titre]', 'Titres', 'Les titres de cette page, chacun dans son dossier.'],
  ['#familles [data-fam=texte]', 'Textes', 'Les textes de cette page, chacun dans son dossier.'],
  ['#familles [data-fam=touche]', 'Touches', 'Les touches de cette page : ce que le joueur touche pour avancer (démarrer, aller à une page…).'],
  ['#familles [data-fam=son]', 'Sons', 'Les fonds sonores de cette page : le vent, la pluie, le feu, une petite musique… ou un son de la galerie ; plusieurs à la fois (Son 1, Son 2…). Quand chacun commence et s’arrête : dans la Chronologie.'],   // V63
  ['#pgSons .dd-son .dd-btn', 'Fond sonore', 'Touche-la : la liste s’ouvre. Touche un son : il est choisi et tu l’entends (une ambiance : 10 s) ; la liste reste ouverte pour en essayer d’autres ; ailleurs, elle se range. Les ambiances sont fabriquées par l’atelier : rien à télécharger, gratuit.'],
  ['#pgTrans .dd-son .dd-btn', 'Fond sonore', 'Le son qu’on entend en quittant cette page, pendant la transition : un souffle, un carillon, un gong… ou un son de la galerie.'],
  ['#snVol', 'Le volume', 'Doux, moyen ou fort : à côté des autres sons et des voix.'],
  ['#snBou', 'Il joue', 'Un son de la galerie : en boucle tant qu’on est sur la page, ou une seule fois.'],
  ['#snChr', 'La Chronologie', 'Quand ce son commence (à 0 s : dès l’ouverture de la page), s’il arrive en fondu, et quand il s’arrête. Un même fond sonore sur la page suivante continue sans repartir.'],
  ['#mIdees', 'Idées de jeux', 'Tes idées pour d\'autres jeux, gardées pour plus tard.'],
  ['#mAfaire', 'Les images à faire', 'Toutes les images et vidéos que ce jeu attend, sur une page : leurs demandes, et chaque fichier mis à sa place.'],   // V76
  ['#jAfaire', 'Les images à faire', 'Toutes les images et vidéos que ce jeu attend, sur une page : leurs demandes, et chaque fichier mis à sa place.'],
  ['#afCopier', 'Copier toutes les demandes', 'Toutes les demandes de la liste (à faire, ou toutes), d’un coup : à coller dans un mail, une note, ou une à une dans ChatGPT et Google Flow.'],
  ['#afTexte', 'En fichier texte', 'Les mêmes demandes, enregistrées dans un fichier .txt (dans Téléchargements).'],
  ['#afDeposer', 'Déposer plusieurs fichiers', 'Choisis-en plusieurs : chacun va à la ligne dont son nom commence par le numéro (01, 02…).'],
  ['.af-case', 'Son fichier', 'Touche-le (ou lâches-y un fichier) : il est envoyé sur ton site et mis à sa place dans le jeu.'],
  ['#ajouterIdee', '＋ Une idée', 'Note une nouvelle idée de jeu.'],
  ['#ideesJeux .faire', 'En faire un jeu', 'Crée un nouveau jeu à ce nom, avec l\'idée pour concept. L\'idée reste ici.'],
  ['#familles [data-fam=transition]', 'Transition entre les pages', 'Comment on quitte cette page pour une autre : d\'un coup, ou en devenant trouble, en fondu, par le noir, en glissant.'],
  ['#tChoix [data-t]', 'Une transition', 'Touche-la : l\'aperçu la montre aussitôt, de cette page vers la suivante.'],
  ['#tEssai', 'Essayer', 'Rejoue la transition dans l\'aperçu.'],
  ['#familles [data-fam=chrono]', 'Chronologie de la page', 'Quand et comment chaque fond, chaque élément arrive sur la page, puis repart : sur une ligne du temps, en secondes.'],
  ['#fondCadre', 'Le cadrage', 'Sur un écran d’une autre forme que l’image, on n’en voit qu’une partie : les flèches la font glisser, pour garder l’essentiel ; ⊙ la remet au milieu. Le téléphone et l’ordinateur ont chacun le leur.'],   // V59
  ['#fondChoisir', 'Le fond', 'Touche la case : une couleur unie, ou une image de la galerie. Une fois choisi, il n’en reste que la case ; la toucher encore pour en changer.'],
  ['#fondsUnis .dd-btn', 'Couleur unie', 'Touche ▾ : les couleurs ; touches-en une, elle remplit tout le fond de la page.'],
  ['#pgFonds [data-fond]', 'Une couleur unie', 'Touche une couleur : elle remplit tout le fond de la page.'],
  ['#fondsGalerie [data-fim]', 'Une image de la galerie', 'Touche-la : elle remplit tout le fond de la page, derrière le reste. « animé » : elle bouge (un dessin, une vidéo) ; « fixe » : une photo. Une couleur unie la remplace.'],
  ['#fondsDos [data-fd]', 'Un fond', 'Fond 1 est tout en dessous ; Fond 2 se met par-dessus, puis Fond 3… Touche-le pour le régler : l\'aperçu le montre, sans ceux qui sont par-dessus.'],
  ['#ajoutFond', 'Ajouter un fond', 'Un fond de plus, par-dessus les autres.'],
  ['#fondSuppr', 'Supprimer ce fond', 'Deux touches, pour être sûr. ↶ le fait revenir.'],
  ['#fondSorte', 'De la galerie : tous, animés ou fixes', 'Tous, seulement ceux qui bougent (les dessins, les vidéos), ou seulement les fixes (les photos).'],
  ['#famG, #famD, #jFamG, #jFamD', 'Les autres onglets', 'Il y en a plus que la largeur : touche la flèche, ou fais glisser la ligne.'],
  ['#ajoutFam', 'Ajouter', 'Pose un nouvel élément sur la page, avec son dossier. Un titre, un texte ou une touche s\'écrit tout de suite, dans l\'aperçu.'],
  ['.dos.de-cote', 'Mis de côté', n => { const p = pageCourante(), e = p && trouver(p.elements, n.dataset.el); return '« ' + (e ? nomDe(e) : '') + ' » : gardé sur la page au cas où, mais ni dans l\'aperçu ni pour les joueurs. Clic droit (appui long sur le téléphone) : remettre, renommer, supprimer.'; }],
  ['.dos[data-el]', 'Un dossier', n => { const p = pageCourante(), e = p && trouver(p.elements, n.dataset.el); return '« ' + (e ? nomDe(e) : '') + ' ». Touche l\'onglet : son dossier s\'ouvre dessous, avec ses réglages ; touche-le encore pour le refermer. Clic droit (appui long sur le téléphone) : renommer, mettre de côté, supprimer…'; }],
  ['.dossier [data-remettre]', 'Remettre', 'Le remet sur la page : il revient dans l\'aperçu.'],
  ['.dossier [data-oeil]', 'Montré ou caché', 'Montre ou cache cet élément sur la version que tu regardes (téléphone ou ordinateur). L\'autre version ne change pas.'],
  ['.zt-b', 'La mise en page', 'Le stylo : il ouvre les outils de ce qui s’écrit là (gras, italique, souligné, la police, la taille, la couleur, la position). Ils restent tant que tu es dans la case.'],
  ['.dos-tete .renommer', 'Renommer', 'Écris le nouveau nom, puis Entrée. Échap : on garde l\'ancien.'],
  ['.dos-tete', 'Le dossier ouvert', 'Son nom. Clic droit (appui long sur le téléphone) : renommer, mettre de côté, supprimer…'],
  ['#imChoisir', 'Choisir l\'image', 'Touche le carré : la galerie s\'ouvre juste dessous (toutes les images, les animées ou les fixes). Touche celle que tu veux : elle prend sa place dans le carré.'],
  ['#imSorte', 'Toutes, animées ou fixes', 'Toutes les images de la galerie, seulement celles qui bougent (les dessins), ou seulement les fixes (les photos).'],
  ['#imGalerie [data-fim]', 'Une image de la galerie', 'Touche-la : elle prend la place de celle-ci, au même endroit.'],
  ['#imNom', 'Son nom', 'Touche-le pour l\'écrire : le nom de cette image sur cette page. Efface-le : elle reprend le nom de la galerie.'],
  ['#fAnime', 'Animée ou fixe', 'Animée : elle bouge (le dessin : les nuages, les fenêtres, les hiboux… ; la vidéo tourne en boucle). Fixe : une image arrêtée.'],
  ['.dd-voix .dd-btn', 'La voix', 'La voix qui lit ce texte : le joueur touche le petit micro à côté. Touche-la : la liste s’ouvre ; touche une voix : elle est choisie et lit le texte, la liste reste ouverte pour en essayer d’autres. À gauche, les voix du téléphone ou de l’ordinateur (elles changent un peu d’un appareil à l’autre) ; à droite, les voix enregistrées (les sons de la galerie).'],   // V36, V63
  ['#fSon', 'Le son', 'Sans : la vidéo tourne en boucle, muette. Avec : quand le joueur arrive sur la page, elle se joue une fois, avec le son (un personnage qui parle) ; à la fin, ↻ pour la réécouter.'],
  ['#fReglages', 'Ses réglages', 'L\'heure, les nuages, la brume… pour cette image, sur cette page. La galerie garde les siens.'],
  ['#fPlein', 'En fond', 'Oui : l\'image couvre tout l\'écran, derrière tout le reste.'],
  ['#toNom', 'Son nom', 'Ce qui est écrit sur la touche : touche-le pour l\'écrire. Tu peux aussi l\'écrire dans l\'aperçu : touche-la une 2e fois.'],
  ['#fEcrit', 'Le texte', 'Ce qui est écrit. Tu peux aussi l\'écrire directement dans l\'aperçu : touche-le une 2e fois.'],
  ['#chrJouer', 'Jouer la page', 'L\'aperçu joue la page depuis son ouverture (0 s) : chaque fond, chaque élément arrive et repart à son heure ; un trait blanc avance sur la ligne du temps.'],
  ['.chr-ligne', 'Sa ligne du temps', 'Touche-la pour régler son apparition et sa disparition. En vert : il arrive ; le trait : il est là ; en orangé : il repart.'],
  ['#cArr', 'Apparition', 'Comment il arrive : d\'un coup, en fondu, depuis l\'arrière, du dessus… En le choisissant, tu le vois faire dans l\'aperçu.'],
  ['#cDebut', 'Commence à', 'La seconde où il commence à arriver, comptée depuis l\'ouverture de la page (0 s).'],
  ['#cDuree', 'En', 'En combien de secondes il arrive. L\'atelier en déduit quand il a fini.'],
  ['#cSuite', 'À la suite', 'Il commence juste quand le précédent a fini d\'arriver.'],
  ['#cDep', 'Disparition', 'S\'il repart, et comment. « Aucune » : il reste.'],
  ['#cSortieA', 'Commence à', 'La seconde où il commence à repartir.'],
  ['#cSortieD', 'En', 'En combien de secondes il repart.'],
  ['.fx-l', 'Effet visuel', 'Ce que fait cet élément pendant le jeu, encore et encore : il tourne, devient flou, disparaît un moment, s’assombrit… pour qu’on ne le voie pas tout le temps. Ses réglages sont dessous ; l’aperçu le montre une fois.'],   // V66
  ['.fx-voir', 'Voir l’effet', 'L’aperçu montre l’effet (en boucle : trois fois).'],
  ['.q-var-x', 'La retirer', 'Retire cette version (deux touches) ; les suivantes prennent sa place.'],
  ['.q-var > button[role=tab]', 'Une version', 'Touche-la pour l’ouvrir ici. Sur un seul téléphone, le joueur les voit toutes.'],
  ['[data-a="gregles"]', 'Des règles qui changent avec le temps', 'Allumé : la règle des dalles change (nette, puis « Vite ! », puis brouillée), et le joueur doit suivre.'],
  ['[data-a^="grv:"]', 'La voir dans l’aperçu', 'L’aperçu montre cette règle, et ses dalles sûres en vert.'],
  ['[data-a="gsol"]', 'Son regard coloré au sol', 'Allumé : en jouant, les cases que voit le gardien se colorent en jaune. Éteint : seule sa tête dit où il regarde.'],
  ['[data-a="groles"]', 'Chacun son rôle', 'À plusieurs téléphones : un voit le plan, un autre la tête du gardien, et les flèches sont partagées.'],
  ['[data-a^="pg:"]', 'Ce piège joue', 'Allume ou éteins ce piège. Allumé, il joue dès que le joueur commence ; ses réglages et son message s’ouvrent dessous.'],
  ['[data-a^="pgp:"]', 'Le réglage du piège', 'Combien de secondes, combien de lettres, combien de fois : le piège s’y tient.'],
  ['[data-a^="csorte:"]', 'Ce que montrent ces cartes', 'Des personnes, des objets ou des lieux. Chaque série a sa réponse : sa question, sa bonne carte, sa touche « Désigner ».'],
  ['[data-a^="omode:"]', 'Comment le joueur répond', 'Par les numéros : il écrit les numéros des cases dans l’ordre, sur un pavé, comme le code de l’alarme. En glissant les vignettes : il range de petites images (un dessin avec un haut-parleur pour un son).'],
  ['[data-a="onum"]', 'Les numéros sur les cases', 'Montrés : chaque case a son numéro (une photo le montre en se retournant quand on la touche ; une vidéo, un son : par-dessus). Cachés : pas de numéro.'],
  ['.q-case-num', 'Son numéro', 'Le numéro de cette case, celui que le joueur lit. Pour les changer : « La bonne réponse », dans « La réponse ».'],
  ['.fen-fams button', 'La fenêtre', 'Ce qui habille la fenêtre qui s’ouvre par-dessus le jeu : son fond, ses images, ses titres, ses textes, ses touches, son son. Chaque petite touche ouvre sa partie.'],   // V95
  ['.fen-onglets .dos.ajout', 'Ajouter dans la fenêtre', 'Pose un nouvel élément dans la fenêtre, avec son dossier ; dans l’écran du centre, on le glisse à sa place.'],
  ['.fen-onglets .dos', 'Un élément de la fenêtre', 'Ouvre son dossier : ce qu’il montre, son allure (le stylo), sa taille et sa place (◀ ▶ ▲ ▼, ou en le glissant dans l’écran du centre).'],
  ['.fen-inds .dos.ajout', 'Un indice de plus', 'Un nouvel indice, en onglet : un texte, une image ou une vidéo, et sa fenêtre à lui.'],
  ['.fen-inds .dos', 'Un indice', 'Ouvre son dossier : ce qu’il montre (un texte, une image, une vidéo), puis sa fenêtre à lui. L’écran du centre le montre.'],
  ['[data-fjoy]', 'Sa place', '◀ ▶ ▲ ▼ : un petit pas ; tenue, la flèche le fait glisser. ⊙ : au milieu.'],
  ['.fen-envel', 'Envoyer vers un autre téléphone', 'À plusieurs téléphones : une fois vue, la vidéo s’envoie à un autre téléphone, qui la regarde dans cette fenêtre, sans la garder.'],
  ['.q-var-plus', 'Une de plus', 'Jusqu’à 4 photos, textes, bandes sonores ou vidéos dans ce bloc, chacune dans son onglet. Sur un seul téléphone, le joueur les voit toutes.'],
  ['.fx-boucle', 'Tourne en boucle', 'Allumée : en jouant, l’effet recommence sans fin, avec son repos entre deux. Éteinte : il se fait une fois.'],
  ['#fBande', 'La bande son', 'Quand le joueur touche la touche, la voix lit ce texte, ou l’enregistrement passe à sa place. Retouchée, elle s’arrête.'],   // V67
  ['#fBlocT', 'Le bloc', 'Le cadre de la touche (plein, contour, flou ou sans), son fond, son bord, sa largeur et sa hauteur. Et une image : la touche devient cette image.'],   // V67
  ['#fSonT', 'Le son', 'Le son qu’on entend quand le joueur touche cette touche : un son court, ou un des tiens (la galerie). Toucher un son le fait entendre.'],
  ['#fFonction', 'Sa fonction', 'Ce qui se passe quand le joueur la touche : démarrer le jeu, la page suivante, la page d\'avant, l\'accueil ; « Reprendre depuis » une page (le jeu continue depuis elle) ; « Voir » une page (on y va une fois : ses touches qui mènent ailleurs se cachent, « Poursuivre » ramène ici).'],
  ['#fVoirPage', 'La page qu’on vient voir', 'Elle, en petit, comme le joueur la voit quand il vient la voir : « Poursuivre » à la place des touches qui mènent ailleurs. La toucher : sa touche « Poursuivre » s\'ouvre, pour changer son texte, sa taille, sa couleur, sa place.'],
  ['.ot-taille', 'La taille des lettres', '▲ : des lettres plus grandes ; ▼ : plus petites.'],
  ['#fL', 'La largeur', 'En % de la largeur de l\'écran. ▲ : plus large ; ▼ : moins large. Dans l\'aperçu, tu peux aussi tirer le rond blanc.'],
  ['#fH', 'La hauteur', 'En % de la hauteur de l\'écran. ▲ : plus haut ; ▼ : moins haut. Dans l\'aperçu, tu peux aussi tirer le rond blanc.'],
  ['#fDevant, #fDerriere', 'Devant, derrière', 'Quand deux éléments se chevauchent : lequel passe devant.'],
  ['#fTel', 'Sur le téléphone', 'Montrer ou cacher cet élément sur la version téléphone.'],
  ['#fPc', 'Sur l\'ordinateur', 'Montrer ou cacher cet élément sur la version ordinateur.'],
  ['.oeil-b', 'Montré ou caché', 'L’œil ouvert : il se voit ; l’œil barré : il est caché. Touche-le pour changer.'],
  ['#fSuppr', 'Supprimer', 'Retire cet élément de la page (deux touches, pour être sûr). Ou : touche-le dans l\'aperçu, puis la touche Suppr du clavier. ↶ le fait revenir.'],
  // V56 : la ligne d'outils, les listes, le carré d'une photo
  ['.ot-g', 'Gras', 'Les lettres en gras (dans l\'aperçu, en écrivant : Ctrl+B).'],
  ['.ot-i', 'Italique', 'Les lettres penchées (dans l\'aperçu, en écrivant : Ctrl+I).'],
  ['.ot-soul', 'Souligné', 'Touche-le : la forme du trait (simple, double, pointillé, tirets, ondulé), puis sa couleur.'],
  ['.ot-barre', 'Barré', 'Un trait au milieu des lettres.'],
  ['.ot-pol', 'La police', 'La forme des lettres : chaque nom est écrit dans sa police.'],
  ['.ot-tailles', 'La taille', 'Petite, moyenne ou grande.'],
  ['.ot-surligne', 'Surligné', 'Une couleur derrière les lettres, comme un surligneur.'],
  ['.ot-c-lettre', 'La couleur des lettres', 'Le A a la couleur des lettres : touche-le pour en choisir une autre.'],
  ['.ot-c-trait', 'La couleur du trait', 'Le trait sous son nom : touche-le pour choisir sa couleur.'],
  ['.ot-c-fond', 'Le fond', 'Touche-le pour choisir la couleur du fond.'],
  ['.ot-c-bord', 'Le bord', 'Touche-le pour choisir la couleur du bord.'],
  ['.ot-c-pt', 'La couleur', 'Touche-la pour en choisir une autre.'],
  ['.ot-style', 'Le style de la touche', 'Pleine : une touche colorée. Contour : seulement son bord.'],
  ['.ot-al-b', 'La position du texte', 'Aligné à gauche, centré, aligné à droite, ou justifié (droit des deux côtés).'],
  ['.dd-btn', 'Une liste', 'Touche-la : ses choix s\'ouvrent dessous ; touche celui que tu veux.'],
  ['.cph-case', 'Le carré de la photo', 'Touche-le : les photos s\'ouvrent dessous ; touches-en une, elle prend sa place dans le carré. Passe dessus : ce qu\'elle doit montrer.'],
  ['.cph-redige', 'Le storyboard', 'Ce que la photo doit montrer, pour la demander à une IA. Il reste rangé ; il revient quand tu rouvres le choix.'],
  ['.cph-cote', 'Sa taille', 'Largeur, hauteur : ▲ plus grand ; ▼ plus petit. Dans l\'aperçu, tu peux aussi tirer le rond blanc.'],
  // V61 : les témoignages enregistrés (un son) ou filmés (une vidéo)
  ['.cph-snom', 'Le son choisi', 'Le nom de l’enregistrement, dans la Galerie photos (« Sons »). Touche le carré pour en choisir un autre.'],
  ['[data-ecson]', '▶ Écouter', 'Fait entendre l’enregistrement ; touche encore pour l’arrêter.'],
  ['.lib-oeil .oeil-b', 'Montré au joueur, ou caché', 'L’œil ouvert : le joueur lit ce qui est écrit. L’œil barré : il ne le lit pas, il l’écoute ou le regarde (seulement s’il y a un enregistrement ; sans enregistrement, le texte reste là).'],
  ['.vue-son', 'Le son', '▶ pour l’écouter. Il sert pour un témoignage, l’histoire d’un personnage ou un texte de la page : l’atelier le fait entendre à la place de la voix de l’appareil.'],
  ['#tPL, #tPH', 'La taille de la photo', 'La place de la photo dans la carte (sur cette version : téléphone ou ordinateur) : plus petite, il reste plus de marge autour. ⊙ : au milieu de la carte.'],
  // à droite : Le jeu
  ['#jNomTxt', 'Le nom du jeu', 'Touche-le et écris : il change aussi à gauche. Les joueurs le voient. La 1re fois que tu le mets en ligne, son lien est fait avec ce nom.'],
  ['.en-ligne-titre', 'En ligne', 'Les joueurs peuvent y jouer, avec son lien.'],
  ['#lienJeu', 'Son lien', 'Le lien à donner aux joueurs : il ouvre le jeu, sur un téléphone ou un ordinateur. Les joueurs n\'ont que ce lien, jamais l\'atelier.'],
  ['#copierLien', 'Copier le lien', 'Pour le coller dans un message.'],
  ['#mailJeu', 'Envoyer par mail', 'Un mail tout prêt, avec le nom du jeu et son lien : tu choisis à qui l\'envoyer.'],
  ['#partagerJeu', 'Partager', 'Envoie le lien avec ce que propose l\'appareil (messages, WhatsApp…).'],
  ['#qrJeu', 'Le QR code', 'On le vise avec l\'appareil photo d\'un téléphone, et le jeu s\'ouvre.'],
  ['#qrImage', 'L\'image du QR code', 'L\'enregistre en image, avec le nom du jeu dessous : pour l\'imprimer ou l\'envoyer.'],
  ['#finaliser', 'Mettre en ligne', () => (jeuCourant() || {}).enLigne ? 'Après un changement, touche-le pour mettre à jour le jeu en ligne. Il garde le même lien.' : 'Crée le jeu fini à son propre lien, fait avec son nom : les joueurs n\'auront que ce lien, jamais l\'atelier. Ensuite : copier le lien, l\'envoyer par mail, son QR code. Il faut ta clé GitHub.'],
  ['#jImages', 'Les images du jeu', 'Ouvre la Galerie photos sur les images de ce jeu : celles que tu as choisies, et celles posées sur ses pages. Là, « ＋ Une photo » l\'ajoute à la galerie et au jeu.'],
  ['#jSuppr', 'Retirer ce jeu', 'Une question avant. Il n\'est pas effacé : il va dans « Jeux supprimés » (menu ☰), d\'où tu peux le remettre. S\'il est en ligne, sa page en ligne reste.'],
  // l'accueil de l'atelier
  ['#bNouveau', 'Nouveau jeu', 'Crée un jeu. Il commence par une page d\'accueil vierge, où tu poses images, titres, textes et touches. Puis ajoute des tableaux.'],
  ['#bGaleries', 'Les galeries', 'Le stock de l\'atelier, pour tous les jeux. Elles sont aussi dans le menu ☰.'],
  ['#bTitre', 'Ton atelier', 'Il prépare tous tes jeux. Crée un jeu, ou ouvre une galerie.'],
  // les galeries
  ['#iTitre', 'Galerie photos', 'Les images pour tous les jeux et toutes les pages. Une même image peut servir partout, en plusieurs tailles. Comme tout ton site, les photos sont visibles par tous.'],
  ['#galJeux [data-jeu=""]', 'Toute la galerie', 'Toutes les images, rangées par chapitres. ＋ au bout d\'une ligne : la mettre dans le jeu ouvert.'],
  ['#galJeux [data-jeu]', 'Les images de ce jeu', 'Seulement les images choisies pour ce jeu, et celles posées sur ses pages. Glisse une image sur ce nom pour la mettre dans ce jeu.'],
  ['#images .li-jeu', 'Dans le jeu, ou non', n => { const j = jeuGal(), nm = '« ' + ((j && j.nom) || 'ce jeu') + ' »'; return n.getAttribute('aria-pressed') === 'true' ? 'Elle est dans ' + nm + ' : touche ✓ pour l\'en retirer (elle reste dans la galerie).' : 'Touche ＋ pour la mettre dans ' + nm + '. Tu peux aussi la glisser sur le nom du jeu, en haut.'; }],
  ['#images .ligne-image', 'Une image', 'Touche-la : elle s\'ouvre, avec sa fiche. Glisse-la vers un autre chapitre, ou sur le nom d\'un jeu en haut (sur le téléphone : appui long, puis glisse). « animée » : elle bouge ; « fixe » : non.'],
  ['#images .ch-pli', 'Le numéro du chapitre', 'Touche-le pour plier ou déplier le chapitre.'],
  ['#images .ch-nom', 'Le titre du chapitre', 'Touche-le pour l\'écrire.'],
  ['#images .ch-menu', 'Le menu du chapitre', 'Un sous-chapitre, une photo ici, plus haut, plus bas, le mettre dans un autre chapitre, toutes ses images dans un jeu, le supprimer (son contenu remonte).'],
  ['#images .a-classer .ch-tete', 'À classer', 'Les images rangées dans aucun chapitre. Glisse-les dans un chapitre.'],
  ['#galSorte', 'Toutes, animées, fixes ou sons', 'Montre toutes les images, seulement celles qui bougent (dessins, vidéos), seulement les fixes (photos), ou seulement les sons (des voix enregistrées).'],
  ['#galChapitre', '＋ Un chapitre', 'Un nouveau chapitre au premier niveau ; écris son titre tout de suite.'],
  ['#nouvellePhoto', '＋ Une photo, une vidéo ou un son', 'Choisis une photo, une courte vidéo ou un son (une voix enregistrée : mp3, m4a, wav…) de ton appareil : il va sur ton site (il faut ta clé GitHub), dans le chapitre de l\'image ouverte. Dans la vue d\'un jeu : dans ce jeu aussi.'],
  ['#nouveauDessin', '＋ Une version du manoir dessiné', 'Un autre dessin du manoir, avec ses propres réglages : l\'heure, les nuages, la brume…'],
  ['#vueImage', 'L\'image choisie', 'L\'image de la galerie que tu travailles ; sa fiche est dessous.'],
  ['#iRange', 'Rangée dans', 'Le chapitre de cette image : choisis-en un autre pour l\'y ranger.'],
  ['#iHaut, #iBas', 'Plus haut, plus bas', 'Change sa place dans son chapitre (et son numéro).'],
  ['#iJeux', 'Dans les jeux', 'Les jeux qui ont choisi cette image : touche un jeu pour l\'y mettre ou l\'en retirer. Une image posée sur une page y entre toute seule.'],
  ['#qChoix', 'L’énigme', 'Choisis l’énigme dans la galerie : les blocs dessous s’y adaptent.'],
  ['.q-outil[data-o=gpt] .q-obtn', 'Construire avec une IA', 'Un thème, l’énigme que tu imagines → la demande à copier pour ChatGPT ; colle sa réponse : l’énigme se remplit toute seule.'],
  ['.q-outil[data-o=afaire] .q-obtn', 'Les photos à faire', 'Ce qui manque à l’énigme, avec, pour chacune, la demande d’image à copier pour ChatGPT.'],
  ['#colonne', 'Tout en une colonne', 'Sur l’ordinateur : range toute la page au centre, l’un au-dessus de l’autre, dans l’ordre (deux touches). ↶ pour revenir.'],
  ['#debut', 'Depuis le début', 'Le jeu repart de sa première page, comme pour un joueur qui l\'ouvre.'],
  ['#iNom', 'Le nom de l\'image', 'C\'est lui qui apparaît en haut de son dossier, sur les pages.'],
  ['#reglagesImage', 'Ses réglages', 'Le dessin change tout de suite, partout où il sert (sauf ce que tu as réglé autrement pour une image d\'un jeu).'],
  ['#iPoser', 'Mettre sur la page', 'Pose cette image sur la page ouverte du jeu.'],
  ['#iUtilise', 'Où elle sert', 'Les pages qui utilisent cette image.'],
  ['#iSuppr', 'Supprimer cette image', 'Seulement si aucune page ne l\'utilise.'],
  ['#idees', 'Un tout nouveau dessin', 'Décris un autre lieu (la forêt sous l\'orage, le salon à la bougie, une gare sous la neige…) : Claude le dessinera et il s\'ajoutera à la galerie.'],
  ['#peTitre', 'Galerie des personnages', 'Ta troupe, pour tous les jeux. Chaque jeu choisit les siens (onglet « Le jeu »). Plus tard, ils pourront se parler dans les tableaux.'],
  ['.perso .affiche', 'Le nom affiché', 'Ce que voit le joueur quand ce personnage l\'appelle (par exemple « Numéro masqué »).'],
  ['.perso .role', 'Son rôle', 'Qui il est, pour t\'en souvenir.'],
  ['.perso .lv', 'Sa voix', 'Une voix de la Galerie des voix. « ▶ Écouter » pour l\'entendre.'],
  ['.perso .couleurs', 'Sa couleur', 'La couleur de sa pastille.'],
  ['#ajouterPerso', '＋ Un personnage', 'Ajoute un personnage à la galerie.'],
  ['#vTitre', 'Galerie des voix', 'Écoute-les (▶), garde celles qui te plaisent (★), puis donne-les à tes personnages.'],
  ['#listeVoix h2[data-g=jeu]', 'Voix libres', 'Siwis, une voix de synthèse libre ; et un appel entier dit par une voix de Mistral.'],
  ['#listeVoix h2[data-g=femme]', 'Voix de femmes', 'En français, par Mistral. Mistral n\'a pas encore de voix d\'homme en français.'],
  ['#listeVoix h2[data-g=homme]', 'Voix d\'hommes', 'Leurs échantillons sont en anglais : en français, elles parleront avec un accent. Ça peut aller à un personnage étranger.'],
  ['#listeVoix h2[data-g=luc]', 'Ta voix', 'Quand tu auras lu le texte (5 humeurs), Claude fabrique ta voix pour tes personnages. Un proche peut aussi prêter la sienne, avec son accord : jamais la voix de quelqu\'un sans son accord.'],
  ['#listeVoix .etoile', 'Garder', '★ : tu la gardes pour tes personnages.'],
  ['#listeVoix .voix', 'Une voix', '▶ pour l\'écouter. « Pas d\'échantillon gratuit » : Claude peut lui faire dire une phrase pour l\'écouter (environ 0,002 $), demande-lui.'],
  ['#eTitre', 'Galerie des énigmes', 'Une énigme peut servir dans un jeu, puis dans un autre. Chaque jeu choisit les siennes (onglet « Le jeu »).'],
  ['#ajouterEnigme', '＋ Une énigme', 'Ajoute une énigme à la galerie.'],
  ['#tbTitre', 'Galerie des tableaux', 'Les tableaux archivés : des idées gardées pour plus tard, pour n\'importe quel jeu. Pour archiver un tableau : clic droit sur son nom, dans la liste des pages.'],
  ['#tableaux .prendre', 'En mettre une copie', 'Ajoute une copie de ce tableau à la fin du jeu ouvert. Il reste aussi dans la galerie.'],
  ['#sTitre', 'Mes sauvegardes', 'Ton travail s\'enregistre tout seul, à chaque changement. En plus, chaque jour, l\'atelier garde une copie datée : tu peux revenir à l\'une d\'elles. ↶ ↷ défont ou refont ce que tu viens de faire.'],
  ['#sOu', 'Où elles sont', 'Avec ta clé GitHub, ton travail et tes sauvegardes sont aussi sur ton site : tu les retrouves sur ton téléphone et sur ton ordinateur. Sans clé, seulement sur cet appareil.'],
  ['#listeSauvegardes .sauv.securite', 'Copie de sécurité', 'Faite toute seule quand un travail plus récent (d\'un autre appareil) a pris la place de celui-ci.'],
  ['#listeSauvegardes .sauv', 'Une sauvegarde', '« Revenir à celle-ci » remet tout l\'atelier dans cet état (deux touches ; ↶ pour annuler).'],
  // le menu ☰
  ['#mJeux', 'Jeux', 'Déplie ou replie la liste de tes jeux.'],
  ['#mNouveau', 'Nouveau jeu', 'Crée un jeu, avec une page d\'accueil vierge.'],
  ['#mListe [data-j]', 'Un jeu', 'Ouvre ce jeu. « en ligne » : les joueurs peuvent y jouer.'],
  ['#mGaleries [data-g]', 'Une galerie', 'Le stock de l\'atelier, pour tous les jeux. Le chiffre : combien il y en a.'],
  ['#mSauvegardes', 'Mes sauvegardes', 'Les copies de ton atelier : tu peux revenir à l\'une d\'elles.'],
  ['#mCle', 'Ta clé GitHub', 'Avec elle, l\'atelier écrit sur ton site : ton travail te suit du téléphone à l\'ordinateur, et tes jeux se mettent en ligne. Une fois par appareil.'],
  ['#mAide', 'Mode d\'emploi', 'Glissé à droite : une bulle explique chaque chose sous ta souris (sur le téléphone : au toucher, à la place de l\'action). Glissé à gauche : plus de bulles.'],
  // les menus du clic droit
  ['#menuCtx [data-a=copier]', 'Reprendre la mise en page', 'Met chaque élément à la place et à la taille qu\'il a sur l\'autre version (téléphone ou ordinateur).'],
  ['#menuCtx [data-a=haut], #menuCtx [data-a=bas]', 'Plus tôt, plus tard', 'Change la place de la page dans le jeu. Tu peux aussi faire un appui long sur la page, dans la liste, puis la glisser.'],
  ['#menuCtx [data-a=cote]', 'Mettre de côté', 'Gardé au cas où : ça reste dans le jeu, mais les joueurs ne le voient pas.'],
  ['#menuCtx [data-a=archiver]', 'Archiver', 'La page quitte le jeu et va dans la Galerie des tableaux : une idée pour plus tard, pour n\'importe quel jeu.'],
  ['#menuCtx [data-a=galerie]', 'Mettre dans la galerie', 'L\'image quitte la page ; elle reste dans la Galerie photos, pour plus tard.'],
  ['#menuCtx [data-a=reglages]', 'Tous ses réglages', 'Ouvre son dossier, à droite, avec tous ses réglages.']
];
let aideOn = false, aideVise = null, tAide = 0, dernierType = 'mouse', clavier = false;
function lireAide(n){   // la 1re explication en remontant depuis la chose visée
  for(; n && n.nodeType === 1 && n !== document.body; n = n.parentElement)
    for(const [s, t, x] of AIDES) if(n.matches(s)) return [n, t, typeof x === 'function' ? x(n) : x];
  return null;
}
function montrerAide(cible, titre, texte, r, px, py){
  if(aideVise && aideVise !== cible) aideVise.classList.remove('aide-vise');
  aideVise = cible; if(cible.ownerDocument === document) cible.classList.add('aide-vise');
  BA.querySelector('b').textContent = titre; BA.querySelector('p').textContent = texte;
  BA.hidden = false;
  const w = BA.offsetWidth, h = BA.offsetHeight, m = 8, grand = r.height > 160 && py != null;   // une grande zone : la bulle près de la souris
  let x = grand ? px + 14 : r.left, y = grand ? py + 20 : r.bottom + m;
  if(y + h > innerHeight - m) y = (grand ? py - 12 : r.top - m) - h;
  BA.style.left = Math.round(Math.max(m, Math.min(x, innerWidth - w - m))) + 'px';
  BA.style.top = Math.round(Math.max(m, Math.min(y, innerHeight - h - m))) + 'px';
}
function cacherAide(){ clearTimeout(tAide); BA.hidden = true; if(aideVise) aideVise.classList.remove('aide-vise'); aideVise = null; }
function viser(ev, toutDeSuite){
  const r = lireAide(ev.target); clearTimeout(tAide);
  if(!r){ tAide = setTimeout(cacherAide, 150); return; }
  if(r[0] === aideVise && !BA.hidden) return;
  const x = ev.clientX, y = ev.clientY, go = () => { if(aideOn && r[0].isConnected) montrerAide(r[0], r[1], r[2], r[0].getBoundingClientRect(), x, y); };
  if(toutDeSuite) go(); else tAide = setTimeout(go, 160);
}
document.addEventListener('pointerover', ev => { if(aideOn && ev.pointerType === 'mouse') viser(ev); });
document.addEventListener('pointerdown', ev => { dernierType = ev.pointerType || 'mouse'; clavier = false; }, true);
document.addEventListener('keydown', ev => {
  if(ev.key === 'Tab' || ev.key.indexOf('Arrow') === 0) clavier = true;
  if(ev.key === 'Escape' && !BA.hidden) cacherAide();
}, true);
document.addEventListener('focusin', ev => { if(aideOn && clavier) viser(ev, true); });
addEventListener('scroll', () => { if(!BA.hidden) cacherAide(); }, true);
addEventListener('resize', () => { if(!BA.hidden) cacherAide(); });
// au toucher, la bulle vient à la place de l'action (sauf pour le menu ☰ et l'interrupteur, pour pouvoir l'éteindre)
const LIBRES = '#menuBtn, #mAide, #menuFermer, #menuFond, #confVoile';
function auDoigt(ev){
  if(!aideOn || dernierType === 'mouse' || !ev.isTrusted) return;
  if(ev.target.closest && ev.target.closest(LIBRES)) return;
  ev.preventDefault(); ev.stopPropagation();
  if(ev.type !== 'click') return;
  const r = lireAide(ev.target);
  if(r) montrerAide(r[0], r[1], r[2], r[0].getBoundingClientRect()); else cacherAide();
}
document.addEventListener('mousedown', auDoigt, true);
document.addEventListener('click', auDoigt, true);
// dans l'aperçu (le moteur, dans son cadre) : ce que la souris vise
function aideApercu(t, d){
  const ed = d.body.classList.contains('edition'), pg = t.closest && t.closest('.poignee'), el = t.closest && t.closest('.el');
  if(pg) return [pg, 'Le rond blanc', 'Tire-le pour agrandir ou rétrécir l\'élément.'];
  if(el && ed){
    if(el.classList.contains('ecrit')) return [el, 'Tu écris dedans', 'Échap, ou touche ailleurs, pour finir ; Entrée finit une touche. Ctrl+B : gras, Ctrl+I : italique.'];
    if(el.classList.contains('touche')) return [el, 'Une touche', GESTE_T];
    if(el.classList.contains('image')) return el.classList.contains('plein')
      ? [el, 'Une image en fond', 'Elle couvre tout l\'écran, derrière tout le reste. Touche-la pour la choisir ; clic droit (appui long sur le téléphone) : ses réglages.']
      : [el, 'Une image', GESTE_F];
    return [el, el.classList.contains('titre') ? 'Un titre' : 'Un texte', GESTE_M];
  }
  if(el && el.classList.contains('touche')) return [el, 'Une touche', 'Touche-la : elle fait ce que dit sa fonction, comme pour un joueur.'];
  return [null, 'L\'aperçu', ed ? 'La page telle que les joueurs la verront. Touche un élément pour le choisir, fais-le glisser pour le déplacer. La page elle-même (son nom, son fond, sa place) : clic droit sur elle, dans la liste des pages.'
                               : 'Tu joues comme un joueur. « ✥ Modifier », sous l\'aperçu, pour revenir arranger la page.'];
}
function brancherAideApercu(w){
  if(!w || w.__aide) return; w.__aide = true;
  const d = w.document;
  const viserDedans = (ev, toutDeSuite) => {
    const [n, t, x] = aideApercu(ev.target, d), f = jeu.getBoundingClientRect(), k = f.width/(jeu.offsetWidth || 1);
    let r = f;
    if(n){ const q = n.getBoundingClientRect(); r = {left: f.left + q.left*k, top: f.top + q.top*k, right: f.left + q.right*k, bottom: f.top + q.bottom*k, width: q.width*k, height: q.height*k}; }
    const cible = n || jeu; clearTimeout(tAide);
    if(cible === aideVise && !BA.hidden) return;
    const go = () => { if(aideOn) montrerAide(cible, t, x, r, f.left + ev.clientX*k, f.top + ev.clientY*k); };
    if(toutDeSuite) go(); else tAide = setTimeout(go, 160);
  };
  let doigt = false;
  w.addEventListener('pointerover', ev => { if(aideOn && ev.pointerType === 'mouse') viserDedans(ev); });
  w.addEventListener('pointerdown', ev => {
    doigt = ev.pointerType !== 'mouse';
    if(!aideOn || !doigt) return;
    ev.preventDefault(); ev.stopPropagation(); viserDedans(ev, true);
  }, true);
  ['mousedown', 'click'].forEach(t => w.addEventListener(t, ev => { if(aideOn && doigt && ev.isTrusted){ ev.preventDefault(); ev.stopPropagation(); } }, true));
}
// l'interrupteur, en bas du menu ☰ : on le glisse (à droite : allumé), ou on le touche
function modeAide(on, garder){
  aideOn = !!on; $('mAide').setAttribute('aria-checked', String(aideOn));
  if(!aideOn) cacherAide();
  if(garder) try{ localStorage.setItem(K_AIDE, aideOn ? '1' : ''); }catch(e){}
}
(function(){
  const b = $('mAide'), rond = b.querySelector('.glissiere span'); let g = null, glisse = 0;
  const choisir = on => { modeAide(on, true); if(aideOn){ const r = lireAide(b); if(r) montrerAide(r[0], r[1], r[2], b.getBoundingClientRect()); } };
  b.addEventListener('pointerdown', e => { if(e.button > 0) return; g = {x0: e.clientX, id: e.pointerId, bouge: false, v: aideOn ? 20 : 0}; });
  b.addEventListener('pointermove', e => {
    if(!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0;
    if(!g.bouge){ if(Math.abs(dx) < 6) return; g.bouge = true; try{ b.setPointerCapture(g.id); }catch(er){} rond.style.transition = 'none'; }
    g.v = Math.max(0, Math.min(20, (aideOn ? 20 : 0) + dx)); rond.style.transform = 'translateX(' + g.v + 'px)';
  });
  const fin = e => {
    if(!g || e.pointerId !== g.id) return;
    const t = g; g = null; rond.style.transition = ''; rond.style.transform = '';
    if(t.bouge){ glisse = Date.now(); if((t.v > 10) !== aideOn) choisir(t.v > 10); }
  };
  b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin);
  b.addEventListener('click', () => { if(Date.now() - glisse < 500) return; choisir(!aideOn); });
})();
try{ modeAide(localStorage.getItem(K_AIDE) === '1', false); }catch(e){}

window.Atelier = Object.freeze({demanderIA: t => demanderIA(t), assurerVideoTexte: p => assurerVideoTexte(p), assurerBlocs: p => assurerBlocs(p), ponctuer: t => ponctuer(t), joint: (a, t, b) => joint(a, t, b), mdLeger: t => mdLeger(t), creerJeuUtil: u => creerJeuUtil(normUtil(u)), sansEtoiles: t => sansEtoiles(t)});   // V91 : la dictée   // V39 : pour les essais (outils/essai_atelier.py) : la conversion d'une page d'avant
/* V98 (Luc, sur sa tablette : « j'ai du mal à faire défiler l'aperçu du téléphone, la plupart du temps je déplace le contenu ; je veux faire défiler le contenu en faisant défiler
   sur la zone vide à droite ou à gauche du téléphone ») : autour du téléphone (ou de l'ordinateur, ou des 4 téléphones de « Répartir », le plus proche), la molette, le doigt
   ou le stylet font défiler son contenu ; rien ne s'y déplace */
(function defilerCote(){
  const bx = $('boite'); if(!bx) return;
  const hors = t => t && bx.contains(t) && !t.closest('.cadre, button, input, textarea, .liste, .manque-r, [role="dialog"]');
  const proche = x => { let b = null, d = Infinity; bx.querySelectorAll('.cadre').forEach(c => { if(!c.querySelector('iframe') || !c.getClientRects().length) return; const r = c.getBoundingClientRect(), dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0; if(dx < d){ d = dx; b = c; } }); return b; };
  const defileur = c => { let doc; try{ doc = c.querySelector('iframe').contentDocument; }catch(e){ return null; } if(!doc || !doc.body) return null;
    let b = null, a = 0; const w = doc.defaultView;
    [doc.scrollingElement].concat([...doc.body.querySelectorAll('*')]).forEach(n => { if(!n || n.scrollHeight <= n.clientHeight + 1) return;
      if(n !== doc.scrollingElement && !/auto|scroll/.test(w.getComputedStyle(n).overflowY)) return; const r = n.getBoundingClientRect(), s = n === doc.scrollingElement ? w.innerWidth*w.innerHeight : r.width*r.height; if(s > a){ a = s; b = n; } });
    return b; };
  bx.addEventListener('wheel', e => { if(!hors(e.target)) return; const c = proche(e.clientX), s = c && defileur(c); if(!s) return;
    e.preventDefault(); s.scrollTop += e.deltaY*(e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? s.clientHeight : 1); }, {passive: false});
  let G = null, elan = 0;
  bx.addEventListener('pointerdown', e => { if(!hors(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return; const c = proche(e.clientX), s = c && defileur(c); if(!s) return;
    cancelAnimationFrame(elan); e.preventDefault(); e.stopPropagation(); try{ bx.setPointerCapture(e.pointerId); }catch(_){}   // jamais un élément déplacé depuis là
    const k = c.getBoundingClientRect().height/Math.max(1, c.querySelector('iframe').clientHeight || 1);   // l'aperçu peut être réduit : le doigt suit le contenu
    G = {id: e.pointerId, s, y: e.clientY, t: performance.now(), v: 0, k: k || 1}; }, true);
  bx.addEventListener('pointermove', e => { if(!G || e.pointerId !== G.id) return; e.preventDefault(); const t = performance.now(), dy = (e.clientY - G.y)/G.k;
    G.s.scrollTop -= dy; G.v = 0.8*G.v + 0.2*(-dy/Math.max(1, t - G.t)); G.y = e.clientY; G.t = t; }, true);
  const fin = e => { if(!G || e.pointerId !== G.id) return; const s = G.s; let v = G.v*16; G = null;   // un élan, puis il ralentit
    if(e.type === 'pointerup' && Math.abs(v) > 2){ const pas = () => { s.scrollTop += v; v *= 0.93; if(Math.abs(v) > 0.5) elan = requestAnimationFrame(pas); }; elan = requestAnimationFrame(pas); } };
  bx.addEventListener('pointerup', fin, true); bx.addEventListener('pointercancel', fin, true);
})();
majCleBtn(); cadrer(); brancher(); charger();
})();
