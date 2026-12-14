/* Les énigmes du stock, enrichies (V47, Luc le 07/12/2026 : « fais un usage de toutes les énigmes que l'on a mises en stock. Il faut que tu les fasses évoluer.
   Peut-être qu'elles sont trop de base […] pour que les énigmes soient jolies […] que l'atelier les présente bien »).
   Pour chaque énigme de la galerie : son principe, comment elle se joue, ce que fait chacun à plusieurs, et une énigme toute prête, dans l'univers du manoir
   de Victor Delmas, l'horloger (ses invités ont déjà leur visage dans la galerie). Ce que doit montrer chaque photo qui manque est écrit : l'atelier en fait
   la demande pour ChatGPT. « ＋ En faire une page » met l'énigme dans le jeu ouvert ; ensuite, tout s'y change, comme pour les autres. */
(function(){
'use strict';
const V = n => 'i-visage-' + n;   // les visages des invités (Galerie photos, 2.2)
const carte = (id, nom, texte, photo, photoIdee) => ({id, nom, texte, photo: photo || '', photoIdee: photoIdee || ''});
window.STOCK_ENIGMES = {

  'q-planning': {
    principe: 'Un planning des tâches, et de petits mots qui le changent : en les suivant, on trouve qui devait faire ce qui a été oublié.',
    comment: 'Le joueur lit le planning et les petits mots épinglés dessous, écarte les cartes de ceux qui n’y sont pour rien, puis désigne le responsable.',
    plusieurs: 'Le plus âgé lit le planning et les petits mots (Réflexion) ; le plus jeune écarte les cartes qu’on lui dit (Facile) ; l’adolescent désigne le responsable (Sympathique).',
    enigme: {modele: 'cartes', titre: 'Qui a laissé la véranda ouverte ?', etiquettes: ['Déduction', 'À plusieurs'], photo: 'i-piece-veranda',
      photoIdee: 'La véranda du manoir au petit matin, sa porte vitrée grande ouverte, du givre sur les vitres et des orchidées fanées par le froid.',
      texte: 'Cette nuit, la porte de la véranda est restée ouverte : les orchidées de Victor ont gelé. Inès, la régisseuse, avait pourtant affiché le planning du soir dans la cuisine :\n'
        + '18 h 00 · Fermer les volets du salon : Lise\n19 h 00 · Donner à manger au chat : Oscar\n20 h 00 · Fermer la véranda : Paul\n21 h 00 · Remonter les horloges : Victor\n22 h 00 · Éteindre les lumières : Inès\n'
        + 'Sous le planning, deux petits mots sont épinglés :\n« Ce soir, Claire prend ma tâche de 20 h ; je ferai la sienne demain. — Paul »\n« Je suis appelée chez un patient à 19 h 30. Oscar, tu veux bien faire ma tâche de ce soir ? — Claire »\nEt dessous, au crayon : « D’accord ! — O. »',
      cartes: {titre: 'Les habitants du manoir', aide: 'Touche une carte pour l’écarter ; touche-la encore pour la reprendre.', liste: [
        carte('c-lise', 'Lise', 'L’étudiante en histoire de l’art', V('lise-morel')), carte('c-oscar', 'Oscar', 'L’apprenti cuisinier', V('oscar-le-goff')),
        carte('c-paul', 'Paul', 'Le jardinier', V('paul-kermeur')), carte('c-claire', 'Claire', 'Le médecin', V('claire-sorel')),
        carte('c-victor', 'Victor', 'L’horloger', V('victor-delmas')), carte('c-ines', 'Inès', 'La régisseuse du domaine', V('ines-vidal'))]},
      reponse: {question: 'Qui devait fermer la véranda ?', bonne: 'c-oscar', bouton: 'Désigner', gagneTitre: 'C’était à Oscar !',
        gagneTexte: 'Paul avait passé sa tâche de 20 h à Claire ; Claire, appelée chez un patient, l’a passée à Oscar. Ce soir-là, c’était donc à Oscar de fermer la véranda… Il a bien nourri le chat, mais il a oublié le reste.',
        faux: 'Ce n’est pas ça : suis les petits mots, l’un après l’autre.', fauxAutres: [{texte: 'Toujours pas : qui a dit « D’accord ! » ?', fond: ''}]},
      indices: ['Sur le planning, la véranda, c’est la tâche de 20 h 00.', 'Paul a donné sa tâche à Claire. Mais Claire, ce soir-là, était chez un patient…', 'Claire a passé sa tâche à Oscar, et Oscar a dit oui.']}
  },

  'q-cle': {
    principe: 'La clé d’une porte est en morceaux (sa photo est découpée et mélangée) : on la reconstitue pour ouvrir la porte.',
    comment: 'Le joueur glisse les morceaux un à un à leur place jusqu’à refaire la photo de la clé ; quand elle est entière, la porte s’ouvre.',
    plusieurs: 'Le plus jeune déplace les morceaux (Facile) ; le plus âgé lit l’histoire (Réflexion) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'ordre', titre: 'La clé du cabinet', etiquettes: ['Puzzle', 'Observation'], photo: '',
      texte: 'Le cabinet de Victor est fermé à clé. La vieille clé en laiton s’est brisée dans la serrure, et quelqu’un a ramassé les morceaux… dans le désordre. Remets chaque morceau à sa place : quand la clé sera entière, la porte du cabinet s’ouvrira.',
      ordre: {sorte: 'puzzle', grille: 3, titre: '', aide: 'Tiens un morceau appuyé, puis glisse-le à sa place.', photo: '',
        photoIdee: 'Une grande clé ancienne en laiton, très ouvragée, posée en diagonale au milieu d’un velours bleu nuit, à côté d’une serrure de porte en fer forgé. Lumière chaude et douce, beaucoup de détails partout (pour qu’on reconnaisse chaque morceau du puzzle).'},
      reponse: {gagneTitre: 'La clé est entière !', gagneTexte: 'Un tour de clé, un déclic… La porte du cabinet de Victor s’ouvre en grinçant.', faux: ''},
      indices: ['Commence par un coin, puis complète la rangée du haut.', 'Regarde les bords : une ligne droite qui s’arrête net, c’est le bord de la photo.', 'Quand un morceau est à sa place, laisse-le, et occupe-toi des autres.'],
      blocs: [{id: 'photo', cache: true}]}
  },

  'q-mots': {
    comment: 'Un joueur lit seul la liste et mime les mots, sans parler ; un deuxième dit à voix haute ce qu’il voit ; le troisième devine chaque mot. Les premières lettres des mots, bout à bout, donnent la réponse.',
    plusieurs: 'L’adolescent a la liste et mime (Sympathique) ; le plus âgé dit ce qu’il voit et garde les indices (Réflexion) ; le plus jeune devine et écrit la réponse (Facile).',
    enigme: {modele: 'simple', titre: 'Mimes et devinettes', etiquettes: ['À trois', 'Mime'], photo: 'i-piece-bureau',
      texte: 'Victor a laissé une liste de quatre mots à faire deviner. Leurs premières lettres, mises bout à bout, disent où il a caché sa montre.\n'
        + 'Un seul joueur lit la liste (les autres ne regardent pas !) : CHAPEAU · HIBOU · AVION · TÉLÉPHONE.\n'
        + 'Il mime les mots un par un, sans parler et sans montrer du doigt. Un autre dit à voix haute ce qu’il voit faire ; le dernier devine chaque mot, puis assemble les premières lettres.',
      reponse: {question: 'Où est cachée la montre ?', acceptes: ['chat', 'le chat', 'collier du chat'], gagneTitre: 'Sur le chat !',
        gagneTexte: 'C, H, A, T : la montre de Victor pendait au collier du chat, qui dormait au soleil sur le fauteuil du bureau.', faux: 'Ce n’est pas ça : mets bout à bout la première lettre de chaque mot.'},
      indices: ['Il y a quatre mots : il faut les deviner tous les quatre, dans l’ordre.', 'Garde seulement la première lettre de chaque mot.', 'C… H… A… T…'],
      blocs: [{id: 'texte', pour: 'sympathique'}, {id: 'reponse', pour: 'facile'}, {id: 'indices', pour: 'reflexion'}]}
  },

  'q-intrus': {
    comment: 'Comme au « Qui est-ce ? » : le joueur lit ce dont les témoins se souviennent, écarte une à une les cartes qui ne collent pas, et démasque le dernier.',
    plusieurs: 'Le plus âgé lit les souvenirs des témoins (Réflexion) ; le plus jeune écarte les cartes (Facile) ; l’adolescent démasque l’intrus (Sympathique).',
    enigme: {modele: 'cartes', titre: 'L’invité sans invitation', etiquettes: ['Qui est-ce ?', 'À plusieurs'], photo: 'i-trombinoscope',
      texte: 'Ce soir, au bal costumé de Victor, on a compté les invités : un de trop ! Quelqu’un s’est glissé dans la fête sans invitation. Les témoins se souviennent de quatre choses :\n'
        + '— c’était un homme ;\n— il portait un chapeau ;\n— il n’avait ni barbe ni moustache ;\n— il tenait sa coupe de la main gauche.\nÉcarte les invités un à un, jusqu’à ce qu’il n’en reste qu’un.',
      cartes: {titre: 'Les invités du bal', aide: 'Touche une carte pour l’écarter ; touche-la encore pour la reprendre.', liste: [
        carte('c-jeanne', 'Jeanne', 'Une femme · un chapeau à voilette · gauchère', V('jeanne-vignal')), carte('c-malik', 'Malik', 'Un homme · une casquette · une barbe · gaucher', V('malik-benali')),
        carte('c-nora', 'Nora', 'Une femme · tête nue · droitière', V('nora-diallo')), carte('c-paul', 'Paul', 'Un homme · un chapeau de paille · rasé · droitier', V('paul-kermeur')),
        carte('c-gabriel', 'Gabriel', 'Un homme · tête nue · rasé · gaucher', V('gabriel-roussel')), carte('c-claire', 'Claire', 'Une femme · un chapeau · gauchère', V('claire-sorel')),
        carte('c-oscar', 'Oscar', 'Un homme · un chapeau melon · rasé · gaucher', V('oscar-le-goff')), carte('c-victor', 'Victor', 'Un homme · un haut-de-forme · une moustache · gaucher', V('victor-delmas'))]},
      reponse: {question: 'Qui est l’intrus ?', bonne: 'c-oscar', bouton: 'Démasquer', gagneTitre: 'Démasqué : Oscar !',
        gagneTexte: 'Un homme, un chapeau melon, ni barbe ni moustache, et gaucher : c’est Oscar. L’apprenti cuisinier n’était pas invité… il voulait seulement goûter au bal qu’il avait préparé.',
        faux: 'Ce n’est pas cette personne. Reprends les quatre souvenirs des témoins.'},
      indices: ['Commence par écarter toutes les femmes.', 'Puis ceux qui ont une barbe ou une moustache, et ceux qui ne portent pas de chapeau.', 'Il en reste deux : lequel tient sa coupe de la main gauche ?']}
  },

  'q-pris': {   // V48 : le plateau, la ronde du gardien
    comment: 'Un plateau vu de dessus : la bibliothèque, ses étagères, et Victor qui fait sa ronde, toujours le même tour. À chaque pas du joueur (ou s’il attend), Victor fait un pas ; il voit droit devant lui jusqu’à trois cases, jamais derrière, et les étagères lui cachent la vue. Entrer dans son regard, c’est être pris : retour au départ.',
    plusieurs: 'Le plus jeune avance le pion de Lise (Facile) ; le plus âgé lit l’histoire et suit le tour de Victor (Réflexion) ; l’adolescent garde les indices et dit quand attendre (Sympathique).',
    enVrai: 'Un quadrillage de 7 × 6 par terre (du ruban adhésif, ou des feuilles), des chaises pour les étagères. Un joueur fait Victor et suit sa ronde ; le meneur, sur son téléphone (l’écran du meneur, dans le dossier du plateau), touche chaque pas de Lise : le téléphone dit si elle est vue. Dans le dossier du plateau, « Copier le plan pour jouer en vrai » donne le plan à dessiner.',
    enigme: {modele: 'grille', titre: 'La ronde de Victor', etiquettes: ['Plateau', 'Réflexion'], photo: 'i-piece-bibliotheque',
      texte: 'Minuit passé. Lise veut lire en cachette le vieux registre de l’horloger, rangé tout au fond de la bibliothèque (l’étoile). Mais Victor fait sa ronde, sa lampe à la main : il ne supporte pas qu’on touche à ses livres la nuit.\n'
        + 'Victor regarde droit devant lui, à trois cases au plus, jamais derrière, et les étagères lui cachent la vue. À chaque pas de Lise, il fait un pas, toujours le même tour.\nAmène Lise jusqu’au registre sans croiser son regard.',
      grille: {sorte: 'ronde', cols: 7, rangs: 6, murs: [3, 7, 9, 12, 22, 23, 25, 26, 38], depart: 35, arrivee: 6, chemin: [31, 30, 29, 28, 21, 14, 15, 16, 17, 18, 19, 20, 27, 34, 33, 32], vue: 3,
        gardien: {nom: 'Victor', photo: 'i-pion-victor-delmas'}, joueur: {nom: 'Lise', photo: 'i-pion-lise-morel'}, titre: '',
        aide: 'Touche une case à côté de Lise pour avancer, ou « Attendre ». À chaque fois, Victor fait un pas.'},
      reponse: {gagneTitre: 'Le registre est à toi !', gagneTexte: 'Lise s’est glissée derrière Victor, à l’ombre des étagères, jusqu’au fond de la bibliothèque. Victor n’a rien vu… et le vieux registre est entre ses mains.',
        faux: 'Victor t’a vue ! « Au lit, Lise ! » Retour au départ.', fauxAutres: [{texte: 'Repérée ! Regarde d’abord le tour que fait Victor.', fond: ''}, {texte: 'Encore vue… Et si tu attendais qu’il passe ?', fond: ''}]},
      indices: ['Tu n’es pas obligée de bouger : « Attendre » fait avancer Victor sans toi.', 'Le plus sûr : marcher derrière lui. Il ne regarde jamais en arrière.',
        'Attends quatre fois, puis monte tout à gauche derrière Victor ; au troisième rang, va vers la droite et remonte par le passage du milieu.']}
  },

  'q-puzzle': {
    principe: 'Une photo découpée en morceaux mélangés : on la reconstitue. En 3 × 3 pour les petits, en 4 × 4 pour les grands.',
    comment: 'Le joueur glisse les morceaux un à un à leur place ; quand la photo est entière, elle se recolle et l’énigme est résolue.',
    plusieurs: 'Le plus jeune déplace les morceaux (Facile) ; le plus âgé lit l’histoire (Réflexion) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'ordre', titre: 'La photo déchirée', etiquettes: ['Puzzle'], photo: '',
      texte: 'Dans le salon, la photo de tous les invités a été déchirée en neuf morceaux, puis glissée sous le tapis. Recolle-la pour retrouver qui était là ce soir.',
      ordre: {sorte: 'puzzle', grille: 3, titre: '', aide: 'Tiens un morceau appuyé, puis glisse-le à sa place.', photo: 'i-trombinoscope',
        photoIdee: 'Une photo de groupe des dix invités dans le grand salon du manoir, au coin du feu, chacun bien visible, avec des couleurs variées partout (pour qu’on reconnaisse chaque morceau).'},
      reponse: {gagneTitre: 'La photo est entière !', gagneTexte: 'Les voilà, tous réunis : les dix invités de Victor, le soir de la fête.', faux: ''},
      indices: ['Commence par les visages : chacun est sur un seul morceau, ou sur deux.', 'Le haut de la photo et le bas ne se ressemblent pas : trie-les d’abord.', 'Range la rangée du haut, puis celle du milieu ; la dernière se fait toute seule.'],
      blocs: [{id: 'photo', cache: true}]}
  },

  'q-pendu': {
    principe: 'Un mot à retrouver lettre par lettre ; à chaque lettre qui n’y est pas, le dessin avance. Trop d’erreurs, et le mot repart à zéro.',
    comment: 'Le joueur touche les lettres une à une : les bonnes se placent dans le mot, les mauvaises font avancer le dessin. Le mot entier, et c’est gagné.',
    plusieurs: 'Le plus jeune touche les lettres (Facile) ; le plus âgé lit l’histoire, qui dit de quoi parle le mot (Réflexion) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'simple', titre: 'Le mot effacé', etiquettes: ['Le pendu', 'Vocabulaire'], photo: 'i-piece-bibliotheque',
      texte: 'Dans le grand livre de Victor, une goutte d’eau a effacé un mot. C’est le nom de la petite roue dentée qui en fait tourner une autre, et qui fait avancer les aiguilles. Retrouve-le, lettre par lettre : au bout de sept erreurs, l’encre s’efface pour de bon… et tout recommence.',
      reponse: {question: 'Le mot effacé', acceptes: ['ENGRENAGE'], clavier: 'lettres', essais: 7, gagneTitre: 'ENGRENAGE !',
        gagneTexte: 'Une roue dentée qui en fait tourner une autre : c’est un engrenage. Le livre de Victor est de nouveau complet.', faux: 'L’encre s’est effacée… Le mot revient : essaie encore.'},
      indices: ['C’est un mot de neuf lettres.', 'Il y a trois E et deux N.', 'Il commence par ENG…']}
  },

  'q-coffre': {
    principe: 'Un coffre-fort caché dans un mur, et un code à trouver dans la pièce : ici, quatre horloges arrêtées, à ranger de la plus petite à la plus grande.',
    comment: 'Le joueur lit l’indice de Victor, met les horloges dans l’ordre, puis compose le code sur le pavé, comme sur un vrai coffre.',
    plusieurs: 'Le plus âgé lit l’indice et range les horloges (Réflexion) ; le plus jeune compose le code (Facile) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'simple', titre: 'Le coffre derrière le portrait', etiquettes: ['Code', 'Observation'], photo: '',
      photoIdee: 'Le manteau d’une cheminée en marbre, dans le bureau d’un vieux manoir, le soir : quatre horloges anciennes de tailles très différentes, toutes arrêtées (une grande comtoise debout à côté, une horloge murale au-dessus, un réveil de voyage et une minuscule pendulette posés sur le marbre) ; au mur, un portrait de vieil horloger, un peu de travers.',
      texte: 'Dans le bureau, derrière le portrait de Victor, un petit coffre-fort est caché dans le mur : un code à quatre chiffres. Sur la cheminée, quatre horloges, toutes arrêtées :\n'
        + '· la grande comtoise, haute de 2 mètres, sur 9 heures ;\n· le réveil de voyage (12 cm), sur 1 heure ;\n· l’horloge murale (40 cm), sur 7 heures ;\n· la pendulette de poche (8 cm), sur 3 heures.\n'
        + 'Dans son carnet, Victor a écrit : « Mon code se lit de la plus petite à la plus grande. »',
      reponse: {question: 'Le code du coffre', acceptes: ['3179'], clavier: 'chiffres', gagneTitre: 'Clac ! Le coffre s’ouvre.',
        gagneTexte: '3, 1, 7, 9 : de la plus petite horloge (8 cm) à la plus grande (2 m). Au fond du coffre, une enveloppe cachetée de cire rouge…',
        faux: 'Le coffre reste fermé.', fauxAutres: [{texte: 'Toujours fermé : as-tu bien rangé les horloges par taille ?', fond: ''}]},
      indices: ['Range les horloges de la plus petite à la plus grande.', 'La plus petite, c’est la pendulette (8 cm) : elle donne le premier chiffre, 3.', 'Pendulette, réveil, horloge murale, comtoise.']}
  },

  'q-indice': {
    comment: 'Le maître de cérémonie cache l’indice suivant chez lui, prend la cachette en photo et la met dans l’énigme ; ChatGPT écrit la devinette autour de la photo, sans dire le mot. Les joueurs trouvent l’endroit, puis vont chercher l’indice pour de vrai.',
    plusieurs: 'Le plus âgé lit la devinette (Réflexion) ; le plus jeune écrit la réponse (Facile) ; l’adolescent garde les indices (Sympathique). Puis tout le monde court à la cachette !',
    enigme: {modele: 'simple', titre: 'La cachette', etiquettes: ['Dans la maison', 'Devinette'], photo: '',
      photoIdee: 'La photo de la cachette, prise par le maître de cérémonie, de très près : on devine l’endroit sans le reconnaître tout de suite (ici, le coin de la porte d’un réfrigérateur, avec un aimant en forme de clé).',
      texte: 'Le maître de cérémonie a caché l’indice suivant quelque part dans la maison. Il a laissé cette devinette :\n« Je suis froid sans être l’hiver.\nOn m’ouvre dix fois par jour, et je m’allume quand on me regarde.\nJe garde le beurre, mais jamais les clés. »\nOù est l’indice ? Écris-le, puis va le chercher pour de vrai !',
      reponse: {question: 'Où est l’indice ?', acceptes: ['frigo', 'réfrigérateur', 'frigidaire'], gagneTitre: 'Dans le frigo !', gagneTexte: 'Va ouvrir le réfrigérateur : l’indice suivant t’y attend.', faux: 'Non, pas là… Relis la devinette.'},
      indices: ['On le trouve dans la cuisine.', 'Il ronronne un peu, et il fait de la lumière quand on l’ouvre.', 'Il garde le lait et le beurre au frais.']}
  },

  'q-sol': {   // V48 : les dalles sûres
    comment: 'Le sol est un damier de dalles, chacune avec son nombre : seules celles qui suivent la règle du moment portent le joueur. La règle change avec le temps (V72 : les nombres pairs, puis les impairs…) : nette le temps de la lire, puis « Vite ! », puis brouillée, et le joueur ne bouge plus. Il traverse dalle par dalle jusqu’à la sortie, sans sauter ; une mauvaise dalle cède, et il repart du début.',
    plusieurs: 'Le plus âgé lit la règle et la dit, vite (Réflexion) ; le plus jeune pose le pied d’Oscar (Facile) ; l’adolescent dit « Stop ! » quand elle se brouille (Sympathique). À plusieurs téléphones : un seul a le plan, et il change de main à chaque règle ; les autres lisent la règle.',
    enVrai: '30 feuilles par terre, en 5 × 6, avec le nombre écrit sur chacune (« Copier le plan pour jouer en vrai », dans le dossier du plateau). Le joueur marche de feuille en feuille ; le meneur, sur son téléphone (l’écran du meneur, dans le dossier du plateau : il y voit les dalles sûres), touche la dalle où il pose le pied : le téléphone fait « crac » si elle cède ; il lit aussi la règle du moment, à voix haute. Suivre les pieds avec la caméra n’est pas fiable : c’est le meneur qui touche.',
    enigme: {modele: 'grille', titre: 'Le carrelage de la véranda', etiquettes: ['Plateau', 'Calcul'], photo: 'i-piece-veranda',
      texte: 'Pour protéger sa plus belle orchidée, Victor a fait poser dans la véranda un carrelage piégé : sous certaines dalles, le sol est creux, et la dalle bascule. Et le mécanisme change sans cesse !\n'
        + 'Paul, le jardinier, a trouvé comment le lire : la règle du moment s’affiche, nette, puis elle se brouille, et alors il ne faut plus bouger.\nOscar doit traverser la véranda, de la porte du salon (en bas à gauche) jusqu’à la porte du jardin (la sortie, près de l’orchidée), une dalle à la fois, sans jamais sauter.',
      grille: {sorte: 'dalles', cols: 5, rangs: 6, depart: 25, arrivee: 4, sures: [3, 4, 8, 13, 17, 18, 20, 21, 22, 23, 25],
        signes: ['14', '22', '8', '30', '33', '25', '19', '7', '27', '16', '11', '20', '13', '24', '26', '10', '17', '21', '15', '28', '12', '9', '18', '36', '29', '3', '31', '34', '35', '32'],
        joueur: {nom: 'Oscar', photo: 'i-pion-oscar-le-goff'}, titre: '', aide: 'Lis la règle, puis touche une dalle à côté d’Oscar pour y poser le pied.',
        but: 'sortie', regles: {on: true, liste: [{k: 'pairs', texte: 'Marche sur les nombres pairs.'}, {k: 'impairs', texte: 'Marche sur les nombres impairs.'}], lire: 6, encore: 3, trouble: 3}},   // V72 : les règles qui changent ; la porte du jardin
      reponse: {gagneTitre: 'Oscar est sorti !', gagneTexte: 'Pairs, impairs, puis pairs encore : Oscar a suivi chaque règle à temps. La porte du jardin s’ouvre, l’orchidée est sauvée.',
        faux: 'Crac ! La dalle bascule. Retour à la porte.', fauxAutres: [{texte: 'Encore une dalle creuse… Lis la règle tant qu’elle est nette.', fond: ''}, {texte: 'Raté ! Pairs ou impairs ? Regarde bien la règle du moment.', fond: ''}]},
      indices: ['Quand la règle se brouille, ne bouge plus : attends la suivante, sur ta dalle.', 'Avec les pairs : 12, puis 10. Attends les impairs : 11, 25, 19, 7, 27.', 'Le chemin : (pairs) 12, 10 ; (impairs) 11, 25, 19, 7, 27 ; (pairs) 30, puis la sortie.']}
  },

  'q-ordre': {
    comment: 'Les photos arrivent mélangées, chacune avec son numéro (touchée, elle se retourne et le montre). Le joueur retrouve l’ordre de l’histoire et l’écrit dans « La réponse », comme le code d’une alarme ; le jeu lui dit combien sont à la bonne place.',   // V69
    plusieurs: 'Le plus jeune déplace les images (Facile) ; le plus âgé lit l’histoire et cherche les détails (Réflexion) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'ordre', titre: 'Le chat et le vase bleu', etiquettes: ['Histoire en images', 'Observation'], photo: 'i-piece-bibliotheque',
      texte: 'Malik, le photographe, a pris la bibliothèque en photo toute la soirée. Ses cinq photos sont tombées par terre, mélangées. Remets-les dans l’ordre pour comprendre ce qui est arrivé au vase bleu. Regarde bien la pendule, au mur…',
      ordre: {sorte: 'images', titre: 'Les photos de Malik', aide: 'Touche une photo : elle se retourne et montre son numéro. Puis indique l’ordre des numéros.', verifier: 'Vérifier l’ordre', liste: [
        {id: 'o-dort', photo: 'i-chat-vase-1', texte: 'Le chat dort sur le fauteuil.', photoIdee: 'La bibliothèque d’un vieux manoir, le soir : un chat tigré roux endormi en boule sur un fauteuil de cuir ; sur l’étagère du fond, un grand vase bleu ; au mur, une pendule qui marque 20 h 10.'},
        {id: 'o-souris', photo: 'i-chat-vase-2', texte: 'Une souris file sous l’étagère.', photoIdee: 'La même bibliothèque, le même cadrage : une petite souris grise file sous l’étagère du vase bleu ; le chat ouvre un œil ; la pendule marque 20 h 25.'},
        {id: 'o-bond', photo: 'i-chat-vase-3', texte: 'Le chat bondit sur l’étagère.', photoIdee: 'La même bibliothèque, le même cadrage : le chat roux en plein bond, pattes tendues vers l’étagère du vase bleu ; la pendule marque 20 h 30.'},
        {id: 'o-vacille', photo: 'i-chat-vase-4', texte: 'Le vase bleu vacille…', photoIdee: 'La même bibliothèque, le même cadrage : le chat sur l’étagère, le vase bleu penché, sur le point de tomber ; la pendule marque 20 h 31.'},
        {id: 'o-casse', photo: 'i-chat-vase-5', texte: 'Le vase est en morceaux ; le chat s’enfuit.', photoIdee: 'La même bibliothèque, le même cadrage : le vase bleu en morceaux sur le parquet, le chat qui s’enfuit vers la porte vitrée de la véranda ; la pendule marque 20 h 35.'}]},
      reponse: {gagneTitre: 'Le coupable a quatre pattes !', gagneTexte: 'La souris, le bond, le vase qui vacille… et qui tombe. Ce n’est pas un invité qui a cassé le vase bleu : c’est le chat, parti en courant vers la véranda.',
        faux: 'Ce n’est pas encore ça : suis le chat, d’une photo à l’autre.'},
      indices: ['Au début, tout est calme : le chat dort.', 'Pour que le chat bondisse, il lui faut une bonne raison…', 'Le chat dort, la souris passe, le chat bondit, le vase vacille, le vase tombe.']}
  },

  'q-temoignages': {
    comment: 'Chaque invité a enregistré son témoignage : ils arrivent mélangés ; le joueur les écoute (🎙), puis, dans « La réponse », glisse leurs vignettes (un dessin avec un haut-parleur) dans l’ordre où les choses se sont passées. Bien rangés, ils racontent comment le voleur s’y est pris.',   // V69
    plusieurs: 'Le plus jeune déplace les témoignages (Facile) ; le plus âgé écoute l’histoire et cherche ce qui vient avant ou après (Réflexion) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'ordre', titre: 'Dans le noir', etiquettes: ['Témoignages', 'Chronologie'], photo: 'i-piece-couloir',
      texte: 'Pendant la coupure de courant, la montre en or de Victor a disparu de sa vitrine. Cinq invités racontent ce qu’ils ont vécu, mais leurs souvenirs sont mélangés. Remets les témoignages dans l’ordre où les choses se sont passées : tu comprendras comment le voleur s’y est pris.',
      ordre: {sorte: 'textes', titre: 'Les témoignages', aide: 'Écoute chaque témoin (🎙). Puis glisse les vignettes dans l’ordre.', verifier: 'Vérifier l’ordre', liste: [   // V61 : leurs voix enregistrées
        {id: 'o-oscar', qui: 'Oscar', voix: 'jeune-homme', texte: 'Vers 20 h 50, j’ai vu Inès fermer la vitrine des montres à clé, puis glisser la clé dans la poche de sa veste.', enreg: 'i-voix-oscar', sansTexte: true},
        {id: 'o-ines', qui: 'Inès', voix: 'femme', texte: 'Ensuite, j’ai posé ma veste sur une chaise du couloir, juste le temps d’aller chercher le thé.', enreg: 'i-voix-ines', sansTexte: true},
        {id: 'o-jeanne', qui: 'Jeanne', voix: 'femme-agee', texte: 'La grande pendule a sonné neuf coups… et aussitôt, toutes les lumières se sont éteintes.', enreg: 'i-voix-jeanne', sansTexte: true},
        {id: 'o-paul', qui: 'Paul', voix: 'homme-age', texte: 'Dans le noir, quelqu’un m’a frôlé en courant. Il sentait le cirage à chaussures.', enreg: 'i-voix-paul', sansTexte: true},
        {id: 'o-lise', qui: 'Lise', voix: 'jeune-femme', texte: 'Quand la lumière est revenue, la vitrine était ouverte, et la montre en or avait disparu.', enreg: 'i-voix-lise', sansTexte: true}]},
      reponse: {gagneTitre: 'Tout s’éclaire !', gagneTexte: 'La clé était dans la veste d’Inès, laissée sur une chaise du couloir. Pendant la coupure, le voleur l’a prise et a ouvert la vitrine… et il sentait le cirage. Qui cire ses chaussures, ce soir ?',
        faux: 'Pas encore : cherche ce qui arrive avant, et ce qui arrive après.'},
      indices: ['Le premier témoignage parle de la vitrine encore fermée.', 'Inès pose sa veste après avoir rangé la clé dedans.', 'La pendule sonne, la lumière s’éteint, quelqu’un court dans le noir… puis la lumière revient.']}
  },

  'q-temoignages-video': {   // V61 (Luc, 08/12 : « soit sur la base de audio, soit sur la base de vidéo. Donc j'en veux 4 ») : les témoins filmés
    comment: 'Chaque invité a été filmé pendant qu’il racontait ce qu’il a vu : les vidéos arrivent mélangées ; le joueur les regarde (▶), puis, dans « La réponse », glisse leurs vignettes (l’image de chaque vidéo) dans l’ordre où les choses se sont passées.',   // V69
    plusieurs: 'Le plus jeune lance les vidéos et les déplace (Facile) ; le plus âgé écoute ce qui vient avant ou après (Réflexion) ; l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'ordre', titre: 'La boîte à musique', etiquettes: ['Témoignages filmés', 'Chronologie'], photo: 'i-piece-salon',
      texte: 'Pendant le dessert, la boîte à musique de Victor a disparu du salon. Quatre invités ont accepté d’être filmés : regarde chacun raconter ce qu’il a vu, puis remets les vidéos dans l’ordre où les choses se sont passées.',
      ordre: {sorte: 'videos', titre: 'Les témoins filmés', aide: 'Regarde chaque témoin (▶). Puis glisse les vignettes dans l’ordre.', verifier: 'Vérifier l’ordre', liste: [
        {id: 'o-claire', qui: 'Claire', texte: 'Au début du dessert, la boîte à musique de Victor jouait encore sur la cheminée du salon. Une petite valse, très douce.', enreg: 'i-film-claire', sansTexte: true,
          enregIdee: 'Claire, le médecin, assise au salon, face à la caméra, raconte calmement.'},
        {id: 'o-gabriel', qui: 'Gabriel', texte: 'La valse s’est arrêtée net, au beau milieu d’une note : quelqu’un avait refermé le couvercle, d’un coup sec.', enreg: 'i-film-gabriel', sansTexte: true,
          enregIdee: 'Gabriel, le notaire, en costume, raconte en fronçant les sourcils.'},
        {id: 'o-nora', qui: 'Nora', texte: 'Peu après, j’ai vu une ombre monter l’escalier de service, quelque chose serré contre la poitrine. Et j’ai entendu tinter une note.', enreg: 'i-film-nora', sansTexte: true,
          enregIdee: 'Nora, au pied de l’escalier de service, montre les marches du doigt.'},
        {id: 'o-oscar', qui: 'Oscar', texte: 'Quand j’ai apporté le café, la place sur la cheminée était vide. Dans la poussière, il restait la marque de quatre petits pieds.', enreg: 'i-film-oscar', sansTexte: true,
          enregIdee: 'Oscar, en tablier de cuisine, un plateau de café à la main, montre la cheminée.'}]},
      reponse: {gagneTitre: 'La valse interrompue', gagneTexte: 'La valse jouait ; le couvercle s’est refermé d’un coup sec ; une ombre a filé par l’escalier de service avec la boîte… et au café, il ne restait que la marque de ses pieds. Le voleur connaissait bien l’escalier de service : qui le prend chaque soir ?',
        faux: 'Pas encore : suis la musique. Elle joue, elle s’arrête, puis…'},
      indices: ['Au début, la boîte à musique joue encore.', 'La musique s’arrête avant que la boîte quitte le salon.', 'Le café arrive en dernier.']}
  },

  'q-empreinte': {
    comment: 'Le joueur lit la description de l’empreinte (sa semelle, sa pointure, son usure), écarte les chaussures qui ne collent pas, et désigne la bonne.',
    plusieurs: 'Le plus âgé lit la description de l’empreinte (Réflexion) ; le plus jeune écarte les chaussures (Facile) ; l’adolescent désigne la bonne (Sympathique).',
    enigme: {modele: 'cartes', titre: 'L’empreinte sous la fenêtre', etiquettes: ['Observation', 'Qui est-ce ?'], photo: '',
      photoIdee: 'De très près, dans la terre mouillée d’une plate-bande, sous une fenêtre éclairée d’un vieux manoir, la nuit : l’empreinte nette d’une semelle de chaussure à petits losanges, le talon plus enfoncé à gauche.',
      texte: 'Sous la fenêtre de la bibliothèque, dans la terre mouillée, une empreinte toute fraîche : une semelle à petits losanges, une pointure 38, et un talon usé d’un seul côté, à gauche. Devant la porte, on a aligné les chaussures de tous ceux qui sont sortis ce soir.',
      cartes: {titre: 'Les chaussures', aide: 'Touche une carte pour l’écarter ; touche-la encore pour la reprendre.', liste: [
        carte('c-paul', 'Paul', 'Des bottes de jardin · semelle crantée · 44', V('paul-kermeur')), carte('c-claire', 'Claire', 'Des escarpins · semelle lisse · 38', V('claire-sorel')),
        carte('c-lise', 'Lise', 'Des baskets · semelle à losanges · 38 · usées bien à plat', V('lise-morel')), carte('c-gabriel', 'Gabriel', 'Des mocassins · semelle lisse · 42', V('gabriel-roussel')),
        carte('c-nora', 'Nora', 'Des bottines · semelle à losanges · 38 · talon gauche usé', V('nora-diallo')), carte('c-oscar', 'Oscar', 'Des sabots de cuisine · semelle à losanges · 41 · talon gauche usé', V('oscar-le-goff'))]},
      reponse: {question: 'À qui est l’empreinte ?', bonne: 'c-nora', bouton: 'Désigner', gagneTitre: 'Les bottines de Nora !',
        gagneTexte: 'Des losanges, du 38, et le talon gauche usé : ce sont les bottines de Nora. Elle est passée sous la fenêtre de la bibliothèque… mais qu’y faisait-elle ?', faux: 'Regarde mieux : la semelle, la pointure, et le talon.'},
      indices: ['Écarte d’abord les semelles sans losanges.', 'Puis celles qui ne font pas du 38.', 'Lise et Nora ont toutes les deux des losanges en 38 : qui a le talon gauche usé ?']}
  },

  'q-ment': {
    comment: 'Le joueur lit les trois choses sûres de la soirée, puis le témoignage de chacun (sur sa carte) ; il écarte ceux qui tiennent debout et accuse celui qui ment.',
    plusieurs: 'Le plus âgé lit les choses sûres (Réflexion) ; le plus jeune écarte les témoignages qui tiennent debout (Facile) ; l’adolescent accuse le menteur (Sympathique).',
    enigme: {modele: 'cartes', titre: 'Une voix ne colle pas', etiquettes: ['Témoignages', 'Déduction'], photo: 'i-piece-salon',
      texte: 'Trois choses sont sûres, ce soir-là :\n— il a plu sans s’arrêter de 20 h à 22 h ;\n— le courant a été coupé de 21 h 00 à 21 h 10 ;\n— le portail du jardin est fermé à clé depuis 19 h 30.\nCinq invités disent ce qu’ils faisaient. L’un d’eux ment : son témoignage ne tient pas debout.',
      cartes: {titre: 'Les témoignages', aide: 'Touche une carte pour l’écarter ; touche-la encore pour la reprendre.', liste: [
        carte('c-claire', 'Claire', '« À 20 h 30, je lisais au salon, près du feu. »', V('claire-sorel')),
        carte('c-gabriel', 'Gabriel', '« À 21 h 05, je regardais les informations à la télévision. »', V('gabriel-roussel')),
        carte('c-malik', 'Malik', '« Je suis rentré du jardin à 21 h 30, trempé jusqu’aux os. »', V('malik-benali')),
        carte('c-jeanne', 'Jeanne', '« Vers 21 h 15, j’écoutais la pluie tambouriner sur la véranda. »', V('jeanne-vignal')),
        carte('c-ines', 'Inès', '« À 19 h 30, j’ai fermé le portail à clé, puis je ne suis plus sortie. »', V('ines-vidal'))]},
      reponse: {question: 'Qui ment ?', bonne: 'c-gabriel', bouton: 'Accuser', gagneTitre: 'Gabriel ment !',
        gagneTexte: 'À 21 h 05, le courant était coupé : impossible de regarder la télévision. Gabriel cache quelque chose… et l’enquête se tourne vers lui.', faux: 'Ce témoignage tient debout. Compare chaque heure avec les trois choses sûres.'},
      indices: ['Prends les témoignages un par un, et regarde leur heure.', 'Que se passe-t-il entre 21 h 00 et 21 h 10 ?', 'Sans courant, pas de télévision…']}
  },

  'q-plan': {
    comment: 'Le joueur lit les témoignages, place chaque personnage sur le plan, heure par heure, vérifie ses trajets dans le carnet, puis accuse : qui, et à quelle heure.',
    plusieurs: 'Le plus âgé lit les témoignages (Réflexion) ; l’adolescent place les pions sur le plan (Sympathique) ; le plus jeune accuse (Facile).'
  },

  /* ---- V106 (proposition V106, partie 3) : dix énigmes de plus ; les images qui manquent ont leur « ce qu'elle doit montrer » (📷 À faire), rien n'est fabriqué ---- */
  'q-molettes': {   // 3.7
    comment: 'Un vrai cadenas de valise : le joueur fait tourner chaque molette (▲ ▼) ; il s’ouvre tout seul quand la combinaison est la bonne.',
    plusieurs: 'Une molette par téléphone (Répartir) et un indice pour chacune : le cadenas est commun, il faut se parler.',
    enigme: {modele: 'simple', titre: 'La malle du grenier', etiquettes: ['Seul ou à plusieurs', 'Cadenas'], photo: '', photoIdee: 'Une vieille malle de voyage en cuir, au grenier du manoir, fermée par un cadenas doré à 4 molettes ; une lucarne laisse passer un rayon de lumière.',
      texte: 'La malle de Victor est fermée par un cadenas à quatre molettes. Sur l’étiquette, de sa main : « Rouge comme le vase, bleu comme la porte, vert comme le jardin, jaune comme la pendule. » Mets les couleurs dans cet ordre.',
      reponse: {question: 'Le cadenas de la malle', acceptes: ['RBVJ'], clavier: 'molettes', molettes: 'couleurs', gagneTitre: 'Clac ! Le cadenas s’ouvre.', gagneTexte: 'Dans la malle : le carnet de Victor, et une clé dorée.', faux: 'Le cadenas reste fermé.'},
      indices: ['Il y a quatre molettes : une couleur par objet, dans l’ordre de la phrase.', 'Le vase… rouge. La porte… bleue.', 'Rouge, bleu, vert, jaune.']}
  },
  'q-video-une': {   // 3.1
    comment: 'Une courte vidéo ne passe qu’une fois (la touche ▶ disparaît ensuite) ; puis une question sur un détail. Un indice la rejoue une fois.',
    plusieurs: 'La même vidéo passe chez tous, et chaque téléphone reçoit une question différente (Répartir) : toutes les réponses ensemble ouvrent la suite.',
    enigme: {modele: 'simple', titre: 'Ce qu’a vu la caméra du hall', etiquettes: ['Observation', 'À plusieurs'], photo: '', video: {video: '', fois: 1, idee: 'Le hall du manoir, filmé d’en haut par une caméra de surveillance, 8 secondes : 3 bougies allumées sur la console, une femme en manteau rouge traverse de gauche à droite, la pendule marque 22 h 10.'},
      texte: 'La caméra du hall a tout filmé, mais la vidéo ne se regarde qu’une fois. Regarde bien… puis réponds.',
      reponse: {question: 'Combien de bougies sur la console ?', acceptes: ['3', 'trois'], gagneTitre: 'Bien vu !', gagneTexte: 'Trois bougies, un manteau rouge, 22 h 10 : la caméra n’a rien raté, toi non plus.', faux: 'Ce n’est pas ça.', ensemble: 'toutes'},
      plus: {reponses: [{type: 'texte', question: 'De quelle couleur est le manteau ?', acceptes: ['rouge']}, {type: 'chiffres', question: 'Quelle heure marque la pendule ? (4 chiffres)', acceptes: ['2210']}]},
      indices: ['Compte ce qui brille sur la console.', 'Regarde qui passe, et ce qu’elle porte.']}
  },
  'q-differences': {   // 3.8
    comment: 'La même pièce, retouchée : le joueur touche sur la photo chaque chose qui a changé ; « 3 sur 5 trouvées ».',
    plusieurs: 'L’un a la vraie photo (dans la photo de l’énigme), l’autre la photo truquée (Répartir) : ils se décrivent ce qu’ils voient.',
    enigme: {modele: 'simple', titre: 'Le salon, avant et après', etiquettes: ['Observation', 'À deux'], photo: 'i-piece-salon',
      texte: 'Quelqu’un est passé au salon pendant la coupure de courant. Compare avec la photo d’avant : touche sur la photo d’après tout ce qui a changé.',
      reponse: {question: 'Touche les 5 changements', clavier: 'zones', zones: {photo: '', photoIdee: 'Le même salon, le même cadrage, avec seulement 5 changements : le cadre au-dessus de la cheminée a disparu, une tasse en plus sur la table basse, le rideau de gauche est tiré, la lampe est éteinte, un livre rouge par terre.',
        liste: [{x: 50, y: 18, r: 9, nom: 'Le cadre disparu'}, {x: 46, y: 68, r: 7, nom: 'La tasse en plus'}, {x: 10, y: 40, r: 10, nom: 'Le rideau tiré'}, {x: 82, y: 38, r: 8, nom: 'La lampe éteinte'}, {x: 30, y: 86, r: 8, nom: 'Le livre par terre'}]},
        gagneTitre: 'Les 5 changements !', gagneTexte: 'Le cadre a disparu : c’est lui que le voleur voulait.', faux: 'Pas là.'},
      indices: ['Regarde d’abord les murs.', 'Puis la table basse, et le sol.']}
  },
  'q-quidit': {   // 3.6
    comment: 'Le joueur écoute chaque voix (à gauche), puis touche le visage qui va avec (à droite) ; « Vérifier » dit combien sont bien reliées.',
    plusieurs: 'Les voix sur un téléphone, les portraits sur un autre (Répartir) : il faut se parler.',
    enigme: {modele: 'simple', titre: 'Les voix du répondeur', etiquettes: ['Témoignages', 'Écoute'], photo: '',
      texte: 'Le répondeur de Victor a gardé quatre messages, sans les noms. Chaque voix laisse échapper un détail : son métier, son âge, la pièce où elle est. Relie chaque message à son invité.',
      reponse: {question: 'Qui a laissé quel message ?', clavier: 'paires', bouton: 'Vérifier', paires: [
        {g: '« J’ai fini de développer les photos de la soirée, je te les apporte. »', gVoix: 'homme', d: 'Malik', dPhoto: 'i-visage-malik-benali'},
        {g: '« Le jardin est trempé, j’ai rentré les pots de la véranda. »', gVoix: 'femme', d: 'Jeanne', dPhoto: 'i-visage-jeanne-vignal'},
        {g: '« J’ai fermé le portail à clé, comme tu me l’as demandé. »', gVoix: 'femme', d: 'Inès', dPhoto: 'i-visage-ines-vidal'},
        {g: '« Les informations de ce soir ? Je les ai manquées, figure-toi. »', gVoix: 'homme', d: 'Gabriel', dPhoto: 'i-visage-gabriel-roussel'}],
        gagneTitre: 'Tout est relié !', gagneTexte: 'Et Gabriel avoue qu’il n’a pas vu les informations…', faux: 'Pas encore.'},
      indices: ['Malik est photographe.', 'Inès est celle qui ferme le portail.']}
  },
  'q-bd': {   // 5.2
    comment: 'Une bande dessinée en désordre : chaque case a sa bulle, posée par le jeu (jamais écrite dans l’image). Le joueur remet les cases dans l’ordre.',
    plusieurs: 'Une case par téléphone (Répartir) : chacun lit la sienne à voix haute, puis on décide ensemble.',
    enigme: {modele: 'ordre', titre: 'La nuit où le gâteau a disparu', etiquettes: ['BD', 'Ordre'], photo: '',
      texte: 'Les cases de la BD sont tombées en vrac. Remets-les dans l’ordre pour savoir qui a mangé le gâteau.',
      ordre: {sorte: 'bd', titre: 'La BD en désordre', verifier: 'Vérifier l’ordre', liste: [
        {id: 'bd-1', photo: '', photoIdee: 'Style BD aquarelle : la cuisine du manoir, le soir ; un beau gâteau au chocolat sur la table ; Victor le pose et sourit.', bulle: 'Il refroidit, on le mange demain !', bulleQui: 'Victor', coin: 'hg'},
        {id: 'bd-2', photo: '', photoIdee: 'Même cuisine, même cadrage, la nuit : la lumière est éteinte, un chat tigré roux saute sur la table.', bulle: 'Miaou…', bulleQui: 'Le chat', coin: 'hd'},
        {id: 'bd-3', photo: '', photoIdee: 'Même cuisine, la nuit : le chat lèche le gâteau, une part manque.', bulle: 'Miam !', bulleQui: 'Le chat', coin: 'bg'},
        {id: 'bd-4', photo: '', photoIdee: 'Même cuisine, le matin : Victor découvre le gâteau entamé, le chat dort sur une chaise, du chocolat sur les moustaches.', bulle: 'Qui a fait ça ?!', bulleQui: 'Victor', coin: 'hd'}]},
      reponse: {gagneTitre: 'Le coupable a des moustaches !', gagneTexte: 'Du chocolat sur les moustaches : c’est le chat.', faux: 'Pas encore : suis le gâteau.'},
      indices: ['Le gâteau est entier au début.', 'La nuit vient avant le matin.']}
  },
  'q-manquante': {   // 3.2
    comment: 'Une BD de 4 cases dont la 3e est vide (dans la photo de l’énigme) ; en dessous, des cases possibles : une seule va dans le trou.',
    plusieurs: 'Une case possible par téléphone (Répartir) : chacun décrit la sienne.',
    enigme: {modele: 'cartes', titre: 'Que s’est-il passé entre les deux ?', etiquettes: ['BD', 'Logique'], photo: '', photoIdee: 'Une planche de BD de 4 cases (style aquarelle) : 1. Victor pose une échelle contre la bibliothèque ; 2. il monte, une boîte dans les mains ; 3. (vide, un point d’interrogation) ; 4. l’échelle est par terre, la boîte ouverte, Victor assis par terre, étourdi.',
      texte: 'Il manque la case 3. Laquelle va dans le trou ? Une seule colle avec la case 2 et la case 4.',
      cartes: {titre: 'Les cases possibles', aide: 'Touche une case pour l’écarter.', liste: [
        {id: 'cm-a', nom: 'A', texte: 'Le chat passe entre les pieds de l’échelle, qui glisse.', photo: '', photoIdee: 'Style BD : le chat roux file entre les pieds de l’échelle, qui commence à glisser ; Victor en haut, la boîte dans les mains.'},
        {id: 'cm-b', nom: 'B', texte: 'Victor redescend tranquillement, la boîte fermée.', photo: '', photoIdee: 'Style BD : Victor redescend l’échelle calmement, la boîte bien fermée.'},
        {id: 'cm-c', nom: 'C', texte: 'Victor range la boîte en haut et sourit.', photo: '', photoIdee: 'Style BD : Victor pose la boîte sur l’étagère du haut, content.'}]},
      reponse: {question: 'Quelle case va dans le trou ?', bonne: 'cm-a', bouton: 'Choisir', gagneTitre: 'C’est bien ça !', gagneTexte: 'Le chat a fait glisser l’échelle : voilà pourquoi la boîte est ouverte par terre.', faux: 'Avec cette case, la case 4 ne s’explique pas.'},
      indices: ['Dans la case 4, l’échelle est par terre.', 'Qui se faufile partout dans le manoir ?']}
  },
  'q-etiquettes': {   // 3.4
    comment: 'Le maître du jeu imprime 4 étiquettes (« Imprimer les étiquettes ») et les cache dans la maison ; chaque devinette dit où chercher ; chaque mot trouvé se tape dans sa case.',
    plusieurs: 'Une devinette et une case par téléphone (Répartir) : chacun part chercher de son côté.',
    enigme: {modele: 'simple', titre: 'Les 4 étiquettes du manoir', etiquettes: ['Dans la vraie maison', 'À plusieurs'], photo: '',
      texte: 'Quatre étiquettes sont cachées dans la maison. Trouve-les, et tape le mot de chacune.\n1. Là où dorment les fourchettes.\n2. Sous ce qui sonne le matin.\n3. Derrière ce qui garde le froid.\n4. Là où l’on s’essuie les pieds.',
      reponse: {question: 'Étiquette 1', acceptes: ['BOUGIE'], ensemble: 'toutes', gagneTitre: 'Les 4 étiquettes !', gagneTexte: 'BOUGIE, 7, NORD, CLÉ : la suite de l’enquête peut commencer.', faux: 'Ce n’est pas le mot de cette étiquette.'},
      plus: {reponses: [{type: 'chiffres', question: 'Étiquette 2', acceptes: ['7']}, {type: 'texte', question: 'Étiquette 3', acceptes: ['nord']}, {type: 'texte', question: 'Étiquette 4', acceptes: ['cle', 'clé']}]},
      indices: ['1 : un tiroir de la cuisine.', '2 : le réveil.', '3 : le réfrigérateur. 4 : le paillasson.']}
  },
  'q-appel': {   // 3.3
    comment: 'Au milieu du tableau, un téléphone sonne : « Appel de Victor… » ; celui qui décroche entend le message, puis le raconte aux autres.',
    plusieurs: 'Le message n’est que sur un téléphone (Répartir : « Le coup de téléphone ») ; avec un seul téléphone, il sonne quand même.',
    enigme: {modele: 'simple', titre: 'Victor appelle', etiquettes: ['Dans la vraie maison', 'Surprise'], photo: 'i-piece-bureau',
      texte: 'Le bureau de Victor est fermé. Attends… un téléphone va sonner.',
      appel: {on: true, apres: 20, de: 'Victor', texte: 'C’est moi, Victor ! Je n’ai pas le temps : le code du bureau, c’est le nombre de marches de l’escalier, plus un. Vite !', voix: 'homme'},
      reponse: {question: 'Le code du bureau', acceptes: ['15'], clavier: 'chiffres', gagneTitre: 'La porte du bureau s’ouvre.', gagneTexte: 'Merci Victor !', faux: 'Ce n’est pas le bon code.'},
      indices: ['Écoute bien le message : un nombre de quoi ?', 'Compte les marches, puis ajoute un.']}
  },
  'q-gateau': {   // 3.9
    comment: 'Un code à trouver avant que le gâteau brûle : la série d’images avance avec le temps. S’il brûle, pas de défaite : un gâteau neuf, et un indice offert.',
    plusieurs: 'Les indices du code sont répartis sur les téléphones.',
    enigme: {modele: 'simple', titre: 'Le gâteau va brûler', etiquettes: ['Course contre la montre', 'Code'], photo: '',
      texte: 'Le four est bloqué ! Pour l’ouvrir, il faut le code de Victor : l’année de naissance de sa grand-mère, écrite au dos de la recette… 19, puis le nombre de bougies de son dernier anniversaire.',
      reponse: {question: 'Le code du four', acceptes: ['1987'], clavier: 'chiffres', essais: 4, dessin: 'serie', serie: {avance: 'temps', secondes: 20, fin: 'Le gâteau a brûlé ! Un gâteau neuf… et un indice.', images: [
        {image: '', idee: 'Un four vu de face, porte vitrée : un gâteau cru dans son moule, la lumière du four allumée (style aquarelle).'},
        {image: '', idee: 'Le même four, le même cadrage : le gâteau a levé, il est doré.'},
        {image: '', idee: 'Le même four : le gâteau est bien brun, un petit filet de fumée.'},
        {image: '', idee: 'Le même four : le gâteau noircit, de la fumée grise.'},
        {image: '', idee: 'Le même four : le gâteau est noir, la fumée remplit la vitre (la catastrophe).'}]},
        gagneTitre: 'Sauvé !', gagneTexte: 'Le four s’ouvre juste à temps : le gâteau est parfait.', faux: 'Mauvais code !'},
      indices: ['Le code a 4 chiffres et commence par 19.', 'Le dernier anniversaire : 87 bougies.']}
  },
  'q-gros-plan': {   // 3.5
    comment: 'Une photo prise chez soi de très près (le motif du tapis, la poignée du buffet) : « Qu’est-ce que c’est, et où ? » Chaque indice montre la photo un peu plus large.',
    plusieurs: 'Un gros plan différent par téléphone : les premières lettres des objets donnent le mot final.',
    enigme: {modele: 'simple', titre: 'La photo de très près', etiquettes: ['Dans la vraie maison', 'Observation'], photo: '', photoIdee: 'Une photo prise chez soi, de très très près : un détail d’un objet de la maison (le motif d’un tapis, la poignée d’un buffet…). À demander à quelqu’un de la famille (« de très près »).',
      texte: 'Cette photo a été prise ici, dans la maison, de très près. Qu’est-ce que c’est ?',
      reponse: {question: 'Qu’est-ce que c’est ?', acceptes: ['poignee', 'la poignee', 'poignee du buffet'], gagneTitre: 'Bien vu !', gagneTexte: 'La poignée du buffet de l’entrée.', faux: 'Regarde encore…'},
      indices: ['C’est en métal.', 'On le tire pour ouvrir.', 'Dans l’entrée…']}
  },
  'q-alarme': {
    comment: 'Le joueur lit l’indice du code, puis le compose sur le pavé de chiffres, comme sur un vrai digicode.',
    plusieurs: '« Il y en a un qui a le digicode et l’autre qui a l’énigme » : le plus âgé lit l’indice (Réflexion), le plus jeune compose le code (Facile), l’adolescent garde les indices (Sympathique).',
    enigme: {modele: 'simple', titre: '21 h 45, l’heure des horloges', etiquettes: ['Seul ou à plusieurs', 'Réflexion'], photo: 'i-digicode',
      texte: 'Victor oublie toujours son code. Alors il l’a caché dans un petit mot, glissé sous le paillasson :\n« Mon code, c’est l’heure où je remonte toutes mes horloges, chaque soir. À cette heure-là, la grande aiguille est sur le 9, et la petite entre le 9 et le 10. »\nCompose les quatre chiffres de cette heure (20 h 30 s’écrirait 2030).',
      reponse: {question: 'Le code de l’alarme', acceptes: ['2145'], clavier: 'chiffres', gagneTitre: 'L’alarme se tait.', gagneTexte: '21 h 45 : l’heure où Victor remonte ses horloges. Un déclic… la porte s’ouvre.', faux: 'Un bip sec : ce n’est pas le bon code.'},
      indices: ['Quand la grande aiguille est sur le 9, il est « moins le quart » : 45 minutes.', 'La petite aiguille est entre le 9 et le 10, et c’est le soir : il est 21 heures passées.']}
  }
};
})();
