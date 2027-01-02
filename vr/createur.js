/* LE MODE CRÉATEUR (Luc, 02/01/2027 : « à l'accès, il faut avoir la possibilité d'être en mode joueur ou mode créateur […] les étapes explicatives pas à pas pour que je comprenne le jeu afin de repérer les bugs et difficultés »).
   Tant que le jeu n'est pas public, on choisit en entrant. Le joueur ne voit rien de tout cela. Le créateur a, dans le livre, l'onglet « Créateur » :
   l'énigme d'ici pas à pas (ce qu'on fait, comment le joueur le sait, « me le montrer »), la jouer devant soi, le chemin du jeu entier, et ses remarques, notées sur place.
   PAS9[énigme] = une étape par ligne : q ce qu'on fait ; c comment le joueur le sait ; o les choses à montrer (sans o : ce que conseille le guide) ; l un autre lieu ; e le rang de l'étape du joueur (guides.js) qui la dit faite */
export const PUBLIC = false;   /* true : le jeu est public, plus de choix à l'entrée, plus de mode créateur */
export const CHEMIN9 = [
  ['Les trois petites clés de la grande horloge', ['passage', 'grenier', 'dehors']],
  ['Ce qu’il faut pour la remettre en route', ['serre', 'moulin', 'comete2', 'hall']],
  ['Les bougies à rallumer, dans l’ordre qu’on veut', ['commune', 'refectoire', 'dortoir', 'classe', 'bureau', 'palier', 'premier', 'comete', 'fontaine', 'bibliotheque']],
  ['Trois services en plus', ['galerie', 'escaliers', 'couloir']],
  ['La fin, quand toutes les bougies brûlent', ['derniere']],
];
export const PAS9 = {
  passage: [
    {e: 0, q: 'Lire les mots gravés dans le mur.', c: 'Ils disent l’ordre : la moins gourmande d’abord, la plus gourmande à la fin.', o: ['inscription']},
    {e: 1, q: 'Approcher la bougie de chaque pierre qui porte un dessin.', c: 'La flamme se penche vers trois pierres : à peine pour la feuille, franchement pour le poisson, presque couchée pour la cloche. L’air s’en va derrière elles. Devant la couronne et la plume, elle recule : on les laisse.', o: ['pierre-feuille', 'pierre-poisson', 'pierre-cloche']},
    {e: 2, q: 'Pousser la feuille, puis le poisson, puis la cloche.', c: 'De la flamme la moins penchée à la plus penchée, comme le dit le mur.', o: ['pierre-feuille', 'pierre-poisson', 'pierre-cloche']},
    {q: 'Prendre la clé au flocon dans le tiroir qui s’ouvre.', c: 'Elle sert à l’horloge du hall, avec le morceau de lettre qui est à côté.', o: ['cle-flocon', 'tiroir']},
  ],
  grenier: [
    {e: 0, q: 'Tirer le grand drap, puis allumer la bougie.', c: 'Firmin parle de ce qu’il y a sous les draps. La bougie est sur la table, devant une toile tendue.', o: ['drap', 'bougie']},
    {e: 1, q: 'Tourner les trois fils de fer jusqu’à former une seule ombre.', c: 'Sur la toile, les trois ombres se touchent et dessinent une clé : un anneau en trèfle, et trois dents, longue, longue, courte.', o: ['tour-anneau', 'tour-tige', 'tour-dents']},
    {e: 2, l: 'comete1', q: 'Au palier de la tour, prendre cette clé-là sur le tableau de Firmin.', c: 'L’étiquette du coffret dit qu’elle est rentrée avec les autres. Sur vingt-quatre clés, une seule a ce trèfle et ces dents.', o: ['k-trefle-LLS']},
    {e: 3, q: 'Revenir au grenier, et ouvrir le coffret.', c: 'Il contient la clé à la lune, et un morceau de lettre.', o: ['coffret']},
  ],
  dehors: [
    {e: 0, q: 'Lire l’ardoise posée contre le puits.', c: 'Elle dit que le treuil est réglé sur le chemin du dernier passé.', o: ['ardoise']},
    {e: 1, q: 'Secouer la boule à neige, sur le bord du puits.', c: 'L’été ne garde aucune trace. Dans la boule il neige, et il se met à neiger sur le jardin : les pas apparaissent.', o: ['boule']},
    {e: 1, q: 'Suivre les petits pas depuis la serre : la brouette, l’if, le cadran solaire.', c: 'Deux pistes partent de la serre. Là où elles se croisent, les petits pas sont par-dessus les grands : ce sont eux les derniers. Chaque arrêt est un dessin des anneaux : une roue, un sapin, un soleil.'},
    {e: 2, l: 'serre', q: 'Apprendre le sort de chaleur, auprès de la plante qui fume.', c: 'La neige a pris les anneaux dans la glace. Le livre posé devant la plante explique comment elle se chauffe, puis donne le geste : trois tours de baguette, toujours du même côté.', o: ['arum', 'livre-arum']},
    {e: 2, q: 'Faire fondre la glace des anneaux, avec trois tours de baguette.', c: 'Un seul tour fait à peine une goutte. Le troisième libère tout, et l’on reste sous la neige.', o: ['glace']},
    {e: 3, q: 'Tourner les trois anneaux : la roue, le sapin, le soleil.', c: 'Dans l’ordre des arrêts.', o: ['anneau-1', 'anneau-2', 'anneau-3']},
    {e: 4, q: 'Tourner la manivelle, trois tours.', c: 'Le seau remonte la clé à l’éclair pour l’horloge, le petit volant pour le moulin, et un morceau de lettre.', o: ['manivelle']},
  ],
  serre: [
    {e: 0, q: 'Lire le carnet de botanique.', c: 'Six gorgées en tout. La plume boit autant que les deux autres réunies ; l’étoile, une de plus que la trompette. Donc trois, deux et une.', o: ['carnet']},
    {l: 'dehors', q: 'Au jardin, reconnaître leurs cousines en fleur.', c: 'Endormies, elles se ressemblent ; seules les feuilles changent. Au jardin, hors de la neige : l’étoile au pied du cadran, en plein soleil ; la trompette contre la fontaine ; la plume sous l’if, à l’ombre.', o: ['massif-etoile', 'massif-trompette', 'massif-plume']},
    {e: 1, q: 'Porter chaque pot sur le dessous qui lui va : l’étoile au soleil, la trompette près du tonneau d’eau, la plume dans l’ombre.', c: 'Les mêmes endroits qu’au jardin.', o: ['pot-etoile', 'pot-trompette', 'pot-plume']},
    {e: 2, q: 'Arroser : deux gorgées pour l’étoile, une pour la trompette, trois pour la plume.', c: 'C’est le calcul du carnet.', o: ['arrosoir']},
    {e: 3, q: 'Sonner la clochette.', c: 'Elles fleurissent toutes ensemble. L’une rend une plaque de cuivre, pour le moulin.', o: ['clochette']},
  ],
  moulin: [
    {e: 0, q: 'Mettre le baromètre sur Tempête.', c: 'La rivière ne travaille que par gros temps, et la plaque du baromètre dit : « Ici, le temps obéit ».', o: ['aiguille']},
    {e: 0, q: 'Poser le petit volant sur la vanne.', c: 'Il manque à la vanne ; il était au fond du puits. Sans lui, rien ne commence ici.', o: ['vanne', 'volant']},
    {e: 1, q: 'Ouvrir l’eau jusqu’au héron.', c: 'La lettre dit : « la pierre et l’horloge, du même pas ». Au héron seulement, le petit bras qui secoue le grain tombe avec le balancier.', o: ['volant', 'index']},
    {e: 1, q: 'Accrocher le sac de blé, et le faire glisser au-dessus de la meule.', c: 'La recette veut un grain « sans barbe et sans noir » : ni l’orge, ni le sarrasin.', o: ['sac-ble', 'crochet']},
    {e: 1, q: 'Descendre la pierre jusqu’à la lentille.', c: 'L’ardoise montre où la pierre s’arrête. Plus bas, au grain de poivre, elle fume.', o: ['trempure', 'ardoise']},
    {e: 2, q: 'Verser cette farine sur la plaque de cuivre.', c: 'La farine du pain est trop grosse et ne montre rien. La plus fine reste dans les traits : un morceau de ciel apparaît.', o: ['plaque', 'bol']},
  ],
  comete2: [
    {e: 0, q: 'Lire la lettre, sur la petite table.', c: 'La comète reviendra au même endroit du ciel. Il faut un nombre et une lettre.', o: ['lettre']},
    {e: 1, q: 'Trouver le Héron sur le globe : sa grosse étoile est au 17 et à la lettre E.', c: 'Le morceau de ciel du moulin montre un oiseau. Quatre se ressemblent : le Cygne a une étoile de trop, la Grue a la patte accrochée ailleurs, l’Aigrette porte sa grosse étoile au bout.', o: ['mob-globe']},
    {e: 1, q: 'Compter quatre pas vers le couchant : du 17 au 13.', c: 'Le globe montre minuit. La pendule s’est arrêtée à quatre heures, et le ciel avance d’un pas par heure. La lettre ne change pas.', o: ['mob-cadran']},
    {e: 2, q: 'Mettre le baromètre sur Beau fixe.', c: 'Par temps couvert, on ne voit rien dans la lunette.', o: ['aiguille']},
    {e: 2, q: 'Régler la lunette sur 13 et E, puis attendre.', c: 'Une molette pour le nombre, une pour la lettre. La comète passe, et sa queue sert de modèle pour l’horloge du hall.', o: ['molette-az', 'molette-h']},
  ],
  hall: [
    {e: 0, q: 'Avoir les trois petites clés : le flocon, la lune, l’éclair.', c: 'Elles viennent du passage derrière la tapisserie, du grenier et du puits. Avec elles, les trois morceaux de la lettre de Firmin.', o: ['mob-serrures']},
    {e: 1, q: 'Ouvrir les trois petites serrures de l’horloge.', c: 'Chaque clé porte le dessin de sa serrure.', o: ['mob-serrures']},
    {e: 2, q: 'Tourner le disque du temps : le soleil sous la bougie.', c: 'Les trois morceaux de lettre écartent la nuit, l’orage et la neige. Il reste le soleil.', o: ['mob-temps']},
    {e: 2, q: 'Tourner le disque des heures : le VII devant la queue de la comète.', c: 'Dans la lunette de la tour, la queue de la comète tombait sur le septième trait.', o: ['mob-heures']},
    {e: 3, q: 'Lancer le balancier.', c: 'L’horloge repart, et le temps du dehors change avec elle.', o: ['mob-balancier']},
  ],
  commune: [
    {e: 0, q: 'Lire le mot de Firmin, épinglé sous la carte.', c: 'Trois élèves ont ajouté de faux chemins à sa carte, chacun avec son encre.', o: ['lettre']},
    {e: 1, q: 'Mettre une bûche dans le feu.', c: 'Le feu s’éteint : une poudre jetée trop tôt ne donne qu’une couleur pâle, et un mot le dit.'},
    {e: 2, q: 'Lire la leçon d’alchimie, sur le fauteuil.', c: 'Elle dit quelles poudres colorent une flamme, et pourquoi une encre disparaît dans une lumière de sa couleur.'},
    {e: 3, q: 'Porter trois pots de la bibliothèque à la tablette, près du feu.', c: 'La leçon dit lesquels : le vert-de-gris, la fleur de soufre et le sel d’Écosse. Les cinq autres ne changent rien.', o: ['pot-0', 'pot-1', 'pot-2']},
    {e: 4, q: 'Plonger une cuillère dans un pot, jeter la pincée, et regarder la carte pendant sept secondes.', c: 'Le sel d’Écosse fait une flamme rouge et efface les chemins de Basile ; le vert-de-gris, une verte, ceux de Colette ; le soufre, une bleue, ceux d’Anselme. Le sel de table, le poivre, la cannelle, le sucre et la craie n’effacent rien.', o: ['cuil-0']},
    {e: 5, q: 'Tendre la mèche : salle commune, dortoir, grenier, serre, classe, moulin, tour.', c: 'Il ne reste que les traits de suie. Un seul chemin passe partout une fois.', o: ['pelote']},
    {e: 6, q: 'Allumer la mèche avec la petite lampe.', c: 'La flamme court le long du vrai chemin, et la bougie de la pièce se rallume.', o: ['lampe']},
  ],
  refectoire: [
    {q: 'Lire les deux mots de Suzon : l’un près de sa vaisselle, l’autre près des cruches.', c: 'Ils permettent de passer des bols aux cerises dessinées sur les cruches : huit, cinq et trois.', o: ['mot-assiettes', 'mot-cruche']},
    {e: 0, q: 'Mesurer deux fois quatre bols, en sept versements.', c: 'Grande dans moyenne, moyenne dans petite, petite dans grande, moyenne dans petite, grande dans moyenne, moyenne dans petite, petite dans grande. Il reste quatre dans la grande et quatre dans la moyenne.'},
    {e: 1, q: 'Porter la cruche moyenne à la table des petits, la grande à l’autre.', c: 'La table des petits est celle qui a la tache de soupe par terre, devant elle : la grosse cruche y est tombée la dernière fois.', o: ['dessous-0', 'dessous-1']},
    {e: 2, q: 'Sonner le triangle.', c: 'Les élèves descendent, et la bougie du réfectoire se rallume.', o: ['triangle']},
  ],
  dortoir: [
    {e: 0, q: 'Lire le cahier de Firmin, près de la porte.', c: 'Il décrit trois élèves qui ont besoin de lumière, sans dire leur nom.', o: ['cahier']},
    {e: 1, q: 'Les trouver d’un lit à l’autre : le Héron, la Grenouille, et le médaillon nu.', c: 'Un livre resté ouvert sur un lit ; un coffre sans bottes devant ; un médaillon où rien n’est gravé.', o: ['chaussures', 'bottes-5']},
    {e: 2, q: 'Tirer quatre cordons : le Poisson, le Héron, le médaillon nu, le Cheval.', c: 'Chaque cordon change sa lampe et celles qui la touchent sur le fil du plafond. Il en faut quatre pour n’en laisser que trois allumées.'},
    {e: 3, q: 'Tirer la cloche, près de la porte.', c: 'C’est elle qui dit que c’est fini. Avant, rien ne dit si c’est juste.', o: ['cloche']},
  ],
  classe: [
    {e: 0, q: 'Trouver à qui est chaque ardoise.', c: 'Les mots aux parents, près de la porte, décrivent la façon d’écrire de chacun. Six élèves ont écrit la même phrase, chacun avec son défaut.', o: ['mots', 'ardoise-0']},
    {e: 1, q: 'Trouver où chacun est assis, avec le plan du bureau.', c: 'Le plan est dessiné depuis l’estrade : vu de la salle, tout est tourné d’un demi-tour. Et le tableau noir dit que Barnabé et Zoé ont échangé leurs places.', o: ['plan']},
    {e: 2, q: 'Poser les six ardoises sur les bonnes tables.', c: 'Face au tableau. Devant : Barnabé tout à gauche, Anselme juste à droite de l’allée. Au milieu : Rosalie à gauche de l’allée, Célestine contre les fenêtres. Au fond : Zoé à gauche de l’allée, Hippolyte à droite.', o: ['ardoise-0', 'ardoise-1', 'ardoise-2', 'ardoise-3', 'ardoise-4', 'ardoise-5']},
    {e: 3, q: 'Agiter la clochette du bureau.', c: 'Tout est jugé d’un coup, à ce moment-là seulement.', o: ['clochette']},
  ],
  bureau: [
    {e: 0, q: 'Trouver et lire les cinq lettres.', c: 'Quatre viennent du menuisier qui a fait le coffret. La cinquième est de Cyril : elle porte une couronne, et ne sert à rien.', o: ['mob-lettre-0', 'mob-lettre-1', 'mob-lettre-2', 'mob-lettre-3', 'mob-lettre-4']},
    {q: 'Regarder comment chaque lettre est fermée.', c: 'Le dessin du cachet dit quelle baguette pousser. La coulure de la cire dit le sens. La saison dit l’ordre, à partir de l’automne.', o: ['mob-lettre-0']},
    {e: 1, q: 'Pousser quatre baguettes : au dos la lune vers la gauche, à droite la cloche vers le haut, devant le poisson vers la droite, à gauche la clé vers le bas.', c: 'Dans cet ordre, sans toucher aux autres.'},
    {e: 2, q: 'Appuyer sur la rosace du couvercle.', c: 'Le coffret s’ouvre : il contient les allumettes de la dernière bougie.', o: ['mob-bouton']},
  ],
  palier: [
    {e: 0, q: 'Lire le registre du vieux portier, sur le lutrin.', c: 'Il note comment chacun est arrivé, sans jamais dire le temps qu’il faisait.', o: ['registre']},
    {e: 1, q: 'Trouver à qui est chaque lame du tableau.', c: 'Le petit dessin bleu sous une lame est aussi sur une patère du palier, où quelqu’un a laissé quelque chose.', o: ['plaques', 'pateres']},
    {e: 2, q: 'Tourner les six lames : la nuit, le jour, la neige, le jour, la nuit, la neige.', c: 'De gauche à droite. Les grenouilles disent une nuit d’été, la marche à éponger dit la neige, celui qui cherche l’ombre dit le jour.'},
    {e: 3, q: 'Appuyer sur la sonnette.', c: 'Tout est jugé d’un coup.', o: ['sonnette', 'sonnette-bouton']},
  ],
  premier: [
    {e: 0, q: 'Prendre le grelot, dans le panier à laine.', c: 'Il brille dans la laine, là où le chat aime dormir.', o: ['grelot']},
    {e: 1, q: 'Lire ses traces de pattes, d’une toile à l’autre.', c: 'La couleur des pattes dit d’où il sort : vertes, il venait des choux ; blanches, de la pierre de la tour ; bleues, de la nuit.', o: ['plaque-dispute', 'plaque-potager', 'plaque-hibou', 'plaque-nuit']},
    {e: 2, q: 'Faire tinter le grelot devant le juge, les choux, la tour, le hibou, encore les choux, puis le cadre vide.', c: '« Rentre toujours par où il est parti » : on remonte son chemin depuis sa dernière trace.'},
  ],
  comete: [
    {e: 0, q: 'Lire ce que Firmin a vu.', c: 'Une tête ronde, une longue queue droite, deux plus courtes, et trois petites étoiles devant : ce sont quatre des six miroirs.', o: ['lettre']},
    {e: 1, q: 'Regarder la copie corrigée.', c: 'Le professeur a écrit en rouge que l’anneau est Saturne, et les rayons, le Soleil : ces deux miroirs-là sont faux.', o: ['copie']},
    {e: 2, q: 'Tourner les miroirs : la table, le tonneau près de la porte, le coffre, le tonneau du nord, puis la pierre ronde.', c: 'L’escalier et les bibliothèques arrêtent la lumière : il n’y a qu’un seul ordre possible.'},
  ],
  fontaine: [
    {e: 0, q: 'Lire le cahier de Colette, sur le banc devant la fontaine.', c: 'Il dit d’où l’on part, la tortue, et dans quel sens on tourne.', o: ['cahier']},
    {e: 1, q: 'Trouver les huit enfants gravés sur le bord.', c: 'La tête de chacun touche une des cinq lignes. L’un est caché sous le pot de géraniums ; une autre, très usée, ne se voit que le soir : l’anneau du cadran solaire amène le soir.', o: ['cercle', 'pot']},
    {e: 2, q: 'Toucher les grenouilles : 2, 3, 1, 2, 3, 4, 3, 5.', c: 'De la plus petite (1) à la plus grosse (5) : un grand enfant, une grosse voix. Sous la neige, elle est gelée : le sort de chaleur la réveille.', o: ['grenouille-2']},
  ],
  bibliotheque: [
    {e: 0, q: 'Lire le cahier, sur la table.', c: 'Les huit livres ne connaissent qu’un air, appris par la fenêtre.', o: ['mob-cahier']},
    {e: 1, l: 'dehors', q: 'Avoir rendu son air à la fontaine du jardin.', c: 'C’est la même ronde : 2, 3, 1, 2, 3, 4, 3, 5. Elle reste dans la sacoche.', o: ['cercle']},
    {e: 2, q: 'Ranger les huit livres, en partant de la chouette.', c: 'Un grand livre a une grosse voix. Pour deux livres de même taille, on regarde leurs voisins : le dragon a roussi les siens, la mare a mouillé les siens.', o: ['mob-livre-0']},
    {e: 3, q: 'Toucher la chouette : elle écoute.', c: 'Les livres sifflent dans l’ordre. Tout est jugé d’un coup.', o: ['mob-chouette']},
  ],
  galerie: [
    {e: 0, q: 'Lire le mot laissé au guetteur.', c: 'Il faut dire aux trois élèves qui veille encore, derrière chaque porte.', o: ['mot']},
    {e: 1, q: 'Regarder la feuille de leur code.', c: 'Des ronds noirs et blancs. Quand ils frappent, le lion saute sur le rond noir : le noir, c’est lui ; le blanc, c’est la main.', o: ['code']},
    {e: 2, q: 'Regarder les semelles fondues devant les deux portes.', c: 'Une pointe vers la porte, quelqu’un est entré ; l’inverse, il est ressorti. Jean est chez la directrice, Karine est dans la classe.', o: ['sables']},
    {e: 3, q: 'Frapper : lion, main, main ; puis main, lion, main.', c: 'Jean, c’est noir, blanc, blanc. Karine, c’est blanc, noir, blanc. D’abord la porte à gauche de la bibliothèque, puis celle du fond.', o: ['anneau', 'main']},
    {e: 3, q: 'Ouvrir le judas.', c: 'Les élèves entrent, et donnent ce qu’ils rapportent de la cuisine.', o: ['volet']},
  ],
  couloir: [
    {e: 0, q: 'Retourner les cinq tableaux posés par terre, face au mur.', c: 'Au dos, leur nom, et un mot de celui qui les a décrochés : qui ne supporte pas qui, qui se plaint du courant d’air, qui n’aime pas le balai.', o: ['cadre-0', 'cadre-1', 'cadre-2', 'cadre-3', 'cadre-4']},
    {e: 1, q: 'Prendre chaque portrait, et regarder son petit miroir de près.', c: 'Le miroir montre le mur qu’il avait devant lui. La dame : le juge et un chandelier à trois branches. Le juge : la dame et une seule bougie. L’évêque : la tapisserie et une porte. Aubin : la tapisserie et Gaspard. Le chien : la porte au balai.', o: ['cadre-0', 'cadre-1', 'cadre-2', 'cadre-3', 'cadre-4']},
    {e: 2, q: 'Près du hall : le juge à gauche, la dame à droite. En face de la tapisserie : l’évêque, puis Aubin. Tout au fond à gauche : le chien.', c: 'Le crochet de chacun est juste en face de ce qu’il voit. Et dans un miroir, la gauche et la droite sont échangées.', o: ['crochet-0', 'crochet-1', 'crochet-2', 'crochet-3', 'crochet-4']},
    {q: 'Tirer le cordon de sonnette.', c: 'Tout est jugé d’un coup : ils grognent, ou ils s’endorment.', o: ['cordon']},
    {q: 'Pousser le cerceau d’Aubin.', c: 'C’est ce qu’on y gagne : il roule vers la pièce la plus proche où quelqu’un a encore besoin de l’apprenti.', o: ['cerceau']},
  ],
  escaliers: [
    {e: 0, q: 'Lire la carte, au pied de l’escalier.', c: 'La petite porte de la dixième marche ne s’ouvre qu’au pas de Firmin.', o: ['carte']},
    {e: 1, q: 'Lire le mot de Suzon et le carnet, puis regarder les marches.', c: 'La cire marque le pied gauche, sur la 3, la 6 et la 10. Les marches 1, 5 et 9 crient : Firmin ne les touche jamais. Et ses lacets sont courts.', o: ['mot-suzon', 'carnet']},
    {e: 2, q: 'Poser les souliers : droit sur la 2, gauche sur la 3, droit sur la 4, gauche sur la 6, droit sur la 8, gauche sur la 10.', c: 'C’est le seul chemin possible. Les marches chantent « Au clair de la lune ».', o: ['soulier-g', 'soulier-d']},
    {q: 'Regarder dans la petite porte.', c: 'Elle s’ouvre à la dixième marche.', o: ['petite-porte']},
  ],
  derniere: [
    {e: 0, q: 'Pendre chaque plaque sous sa flamme.', c: 'Chaque flamme a gardé quelque chose de sa pièce : celle du dortoir ronfle, celle de la fontaine éclabousse, celle de la tour est droite comme une comète, celle de la classe fait des boucles de craie.'},
    {e: 1, q: 'Prendre une allumette, au bout de l’auge.', c: 'La boîte vient du coffret de Karine.', o: ['boite']},
    {e: 2, q: 'Allumer la grande bougie, tout en haut.', c: 'C’est la fin du jeu : toutes les fenêtres du château s’éclairent.', o: ['flamme-10', 'grande']},
  ],
};
const VITE9 = ['Je suis bloqué', 'Rien ne bouge', 'Je ne comprends pas', 'Trop difficile', 'Trop facile', 'Ce n’est pas joli'];
/* X : EN, E, G, LIEUX, SALLES, SAISONS, aller(id), menu(o), majMenu(), garder(), dire(), tete(), regard(), version, ouvrir(onglet) */
export function creerCreateur(X) {
  const {EN, E, G, SALLES, LIEUX} = X, $ = q => document.querySelector(q), N = EN.N, CLE = 'chateau-vr.notes'; let NO = [], choix = null, rang = null, dLieu = null, dK = null, dA = 0, va = 0, brouillon = '', t9 = 0, oui = 0, dernier = '';
  try { NO = JSON.parse(localStorage.getItem(CLE) || '[]'); if (!Array.isArray(NO)) NO = []; } catch (e) { NO = []; }
  const ecrire = () => { try { localStorage.setItem(CLE, JSON.stringify(NO)); } catch (e) { /* appareil sans mémoire */ } };
  const on = () => !PUBLIC && G.mode === 'createur', lieuDe = k => SALLES[k]?.lieu || k, nomLieu = k => LIEUX[k]?.nom || k, ids = () => CHEMIN9.flatMap(q => q[1]).filter(k => SALLES[k]?.titre);
  const ici9 = () => { const k = EN.A.id; if (PAS9[k]) return k; const l = E.ici; return ids().find(q => lieuDe(q) === l) || ids().find(q => PAS9[q].some(p => p.l === l)) || null; };
  const enCours = () => choix || ici9();
  const faite = (k, p) => !!N.faites[k] || p.e != null && !!EN.etapes(k)[p.e]?.[1];
  const actuelle = k => { const P = PAS9[k]; if (N.faites[k]) return P.length - 1; let n = 0; P.forEach((p, i) => { if (faite(k, p)) n = i + 1; }); return Math.min(n, P.length - 1); };
  const moment = () => { const k = enCours(); if (!k) return null; const i = rang ?? actuelle(k); return {k, i, P: PAS9[k], p: PAS9[k][i]}; };
  const appareil = () => E.enVR ? 'casque' : matchMedia('(pointer:coarse)').matches ? 'téléphone' : 'ordinateur';
  function noter(mot) {
    mot = (mot || '').trim(); if (!mot) { X.dire('Écrivez d’abord un mot', 3000); return; } const m = moment(), t = X.tete(); NO.push({q: new Date().toISOString(), v: X.version, l: E.ici, k: m?.k || '', i: m ? m.i + 1 : 0, x: +t.x.toFixed(1), z: +t.z.toFixed(1), c: Math.round(X.regard() * 180 / Math.PI), s: G.saison, a: appareil(), m: mot}); ecrire(); brouillon = ''; X.menu(false); X.dire('C’est noté', 3200, NO.length > 1 ? `${NO.length} remarques, gardées sur cet appareil` : 'Votre remarque est gardée sur cet appareil');
  }
  const dateDe = q => new Date(q).toLocaleString('fr-FR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
  const texte = () => `Remarques sur le château au casque (${NO.length})\n` + NO.map((n, i) => `${i + 1}. ${dateDe(n.q)}, version ${n.v}, ${n.a}. ${nomLieu(n.l)}${n.k ? `, « ${SALLES[n.k]?.titre || n.k} », étape ${n.i} sur ${PAS9[n.k]?.length}` : ''}, ${(X.SAISONS.find(s => s[0] === n.s) || [0, n.s])[1]}, place ${n.x} / ${n.z}, regard ${n.c}°\n   ${n.m}`).join('\n');
  async function copier() { const t = texte(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { try { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (e2) { /* rien */ } } X.dire(ok ? 'Vos remarques sont copiées' : 'Cet appareil refuse de copier', 4200, ok ? 'Collez-les dans la conversation avec Claude.' : 'Elles restent à lire dans le livre.'); }
  /* aller dans un autre lieu sans perdre l'étape qu'on lit */
  async function lieu9(l) { const fixe = [choix || enCours(), rang]; va = 1; try { await X.aller(l); for (let i = 0; i < 200 && (E.occupe || EN.A.lieu !== l); i++) await new Promise(f => setTimeout(f, 60)); await new Promise(f => setTimeout(f, 500)); } finally { va = 0; [choix, rang] = fixe; dLieu = E.ici; dK = choix; dA = choix ? actuelle(choix) : 0; } }
  /* me le montrer : on y va, la chose luit, et l'étape se lit en bas */
  async function montrer() {
    const m = moment(); if (!m) return; const l = m.p.l || lieuDe(m.k); X.menu(false); if (l !== E.ici) await lieu9(l);
    if (EN.voirLa(m.p.o || [], m.p.q)) return; X.dire(m.p.q, 6500, m.p.o ? 'Ce n’est pas encore là : une étape d’avant le fait venir.' : '');
  }
  function lignes() {
    const L = [], m = moment();
    if (m) {
      const s = SALLES[m.k], f = faite(m.k, m.p), fin = m.i === m.P.length - 1; L.push({titre: s.titre, dit: `étape ${m.i + 1} sur ${m.P.length}${f ? ', faite' : ''}`, textes: [m.p.q, 'À comprendre : ' + m.p.c.replace(/^(La|Le|Les|L’|Il|Ils|Elle|Un|Une|Dans|De|C’|Sur|Au|Tout|Par|Chaque|Deux|Six|Quatre|Des|Endormies|Ses) ?/, x => x[0].toLowerCase() + x.slice(1))], fort: 1, touches: [...(m.i ? [['cr:avant', '‹ Avant']] : []), ['cr:ou', 'Me le montrer'], ...(fin ? [] : [['cr:apres', 'Après ›']])]});
      L.push({titre: 'À quoi elle sert', serre: 1, textes: [`${nomLieu(lieuDe(m.k))}. Demandé par ${(s.qui || 'Firmin').replace(/^(La|Le|Trois) /, x => x.toLowerCase())}.`, 'On y gagne : ' + s.gain + '.']});
      L.push({touches: [...(lieuDe(m.k) !== E.ici ? [['cr:la', 'Y aller']] : !N.faites[m.k] ? [['cr:jouer', 'La jouer devant moi']] : []), ['cr:refaire', oui ? 'Oui, tout effacer ici' : 'La recommencer']]});
    } else L.push({titre: 'Ici, pas d’énigme', textes: ['Choisissez-en une dans le chemin du jeu, plus bas.']});
    L.push(E.enVR ? {titre: 'Noter un problème, ici', touches: VITE9.map((t, i) => ['cr:vite=' + i, t])} : {titre: 'Noter un problème, ici', note: brouillon, aide: 'Ce qui ne marche pas, ce qui est trop difficile…', touches: [['cr:noter', 'Garder cette remarque'], ...VITE9.slice(0, 4).map((t, i) => ['cr:vite=' + i, t])]});
    if (NO.length && !E.enVR) L.push({titre: 'Mes remarques', dit: String(NO.length), serre: 1, textes: NO.slice(-6).map(n => `${dateDe(n.q)}, ${nomLieu(n.l)} : ${n.m}`), touches: [['cr:copier', 'Les copier pour Claude'], ['cr:vider', oui === 2 ? 'Oui, tout effacer' : 'Les effacer']]});
    const un = k => ['cr:jeu=' + k, (N.faites[k] ? '✓ ' : '') + (ids().indexOf(k) + 1) + '. ' + SALLES[k].titre, m?.k === k];
    if (E.enVR) L.push({titre: 'Le chemin du jeu', grille: ids().map(un)}); else { CHEMIN9.forEach(([t, K], i) => L.push({titre: i ? t : 'Le chemin du jeu : ' + t[0].toLowerCase() + t.slice(1), grille: K.filter(k => SALLES[k]?.titre).map(un)})); L.push({titre: 'Le mode', choix: ['mode', [['joueur', 'Joueur'], ['createur', 'Créateur']]]}); }
    return L;
  }
  function presser(k) {
    const [a, b] = k.split('='), m = moment(), o = oui; oui = 0;
    if (a === 'avant') rang = Math.max(0, m.i - 1); else if (a === 'apres') rang = Math.min(m.P.length - 1, m.i + 1); else if (a === 'ou') { montrer(); return; }
    else if (a === 'la') { X.menu(false); lieu9(lieuDe(m.k)); return; } else if (a === 'jouer') { rang = null; EN.choisir(m.k); EN.presser('montrer'); return; } else if (a === 'refaire') { if (!o) oui = 1; else { rang = null; EN.presser('refaire=' + m.k); return; } }
    else if (a === 'jeu') { choix = b; rang = null; const c = $('#livre .corps'); if (c) c.scrollTop = 0; } else if (a === 'noter') { noter(brouillon); return; } else if (a === 'vite') { noter((brouillon ? brouillon + '. ' : '') + VITE9[+b]); return; } else if (a === 'copier') { copier(); return; } else if (a === 'vider') { if (o !== 2) oui = 2; else { NO = []; ecrire(); } }
    X.majMenu();
  }
  const PIL = $('#crea');
  function tour(dt) {
    if ((t9 -= dt) > 0) return; t9 = .5; const v = on() && !E.enVR && !!E.piece && !E.occupe && !EN.lu && $('#seuil').classList.contains('parti') && !$('#livre').classList.contains('la'); if (PIL.hidden === v) PIL.hidden = !v; if (!on() || va) return;
    if (E.ici !== dLieu) { dLieu = E.ici; choix = null; rang = null; } const k = enCours(), a = k ? actuelle(k) : 0; if (k !== dK || a !== dA) { if (k === dK || !choix) rang = null; dK = k; dA = a; } if (!v) return; const m = moment(), t = m ? N.faites[m.k] ? 'Résolue' : `Étape ${m.i + 1} sur ${m.P.length}` : 'Créateur'; if (t !== dernier) PIL.lastElementChild.textContent = dernier = t;
  }
  PIL.onclick = () => X.ouvrir('createur'); $('#livre').addEventListener('input', e => { if (e.target.id === 'crn') brouillon = e.target.value; });
  return {on, lignes, presser, tour, noter, texte, moment, get notes() { return NO; }, PAS9, CHEMIN9};
}
