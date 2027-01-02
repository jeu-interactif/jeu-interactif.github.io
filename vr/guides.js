/* LE BUT, ET LA LUMIÈRE QUI AIDE (Luc, 01/01/2027, 18 h 10, au casque : « Il faudrait que ça soit plus compréhensible pour qu'on sache ce qu'on doit faire. Donc parfois, quand il est marqué une énigme, il faudrait peut-être donner le concept de l'énigme » ; « au bout d'un certain temps, illuminer en jaune là où doit se diriger ou ce que doit toucher le joueur »).
   but : ce qu'il faut obtenir et ce qui se manie, en deux phrases simples (jamais la réponse). dessinBut(x, l, h) : la même chose en image. cles(P) : les choses à prendre, éclairées en entrant.
   guide(C, lu) : le prochain geste, d'après l'état de l'énigme : {p: [noms des choses], ou: [[x, hauteur, z]…], va: un autre lieu, t: la phrase, r: combien de gestes il reste}. Sans guide : les papiers pas encore lus, puis ce qui se manie. */
const E9 = '#3a2415', PROFIL = [[0, .60], [.025, .665], [.08, .78], [.18, .935], [.32, 1], [.46, .955], [.58, .84], [.70, .69], [.79, .595], [.86, .565], [.93, .59], [1, .655]], CR = [8, 5, 3];
const cruche = (x, X, Y, k, v, mot) => { const R = [44, 36, 30][k], T = [118, 106, 92][k], c = new Path2D(); PROFIL.forEach(([a, r], i) => c[i ? 'lineTo' : 'moveTo'](X + r * R, Y - a * T)); [...PROFIL].reverse().forEach(([a, r]) => c.lineTo(X - r * R, Y - a * T)); c.closePath(); x.save(); x.clip(c); x.fillStyle = '#d98a3c'; x.fillRect(X - R, Y - T * .74 * (v / CR[k]) ** .92, 2 * R, T); x.restore(); x.strokeStyle = E9; x.lineWidth = 4; x.stroke(c); x.beginPath(); x.moveTo(X - .6 * R, Y - .88 * T); x.quadraticCurveTo(X - 1.75 * R, Y - .8 * T, X - .98 * R, Y - .28 * T); x.stroke(); if (mot) { x.fillStyle = E9; x.textAlign = 'center'; x.font = '600 30px "Cormorant Garamond", Georgia, serif'; x.fillText(mot, X, Y + 36); } };
const fleche = (x, xa, xb, y, h) => { const s = Math.sign(xb - xa); x.strokeStyle = '#2c4166'; x.lineWidth = 6; x.beginPath(); x.moveTo(xa, y); x.quadraticCurveTo((xa + xb) / 2, y - h, xb, y); x.stroke(); x.beginPath(); x.moveTo(xb - s * 20, y - 8); x.lineTo(xb, y + 2); x.lineTo(xb - s * 3, y - 22); x.stroke(); };

const A_ = C => C.A.salle, main = C => C.A.tenu?.p.geste === 'porter' ? C.A.tenu.p : C.A.porte;   /* la salle ; ce qu'on tient */

export const AIDES = {
  refectoire: {
    qui: 'Suzon', merci: 'Et pas une goutte à côté !',
    but: '« C’est toi, l’apprenti de Firmin ? Tu tombes bien. Je file au moulin, il n’y a plus de pain. Les élèves descendent dans un instant, et la soupe n’est pas servie. Fais-le pour moi : quatre bols à la table des petits, quatre à celle des grands. Tout est dans la grosse cruche, sur le buffet. »\nSuzon',
    etapes: C => { const {v, ou} = C.et, q = v?.[0] === 4 && v[1] === 4; return [['Mesurer quatre bols dans une cruche, et quatre dans une autre', q], ['Porter une cruche à chaque table', q && ou[0] > 2 && ou[1] > 2], ['Sonner le triangle : ils descendront']]; },
    gain: 'la bougie du réfectoire',
    cles: () => ['cruche-0', 'cruche-1', 'cruche-2'],
    indices: [
      {t: 'La grosse cruche tient huit bols, la moyenne cinq, la petite trois. Quand on verse, cela s’arrête tout seul : la cruche est vide, ou l’autre est pleine.', hd: 260, dh: 210, dessin(x, l, h) { const k = Math.min(l / 780, h / 260); x.save(); x.translate((l - 780 * k) / 2, (h - 260 * k) / 2); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; [[92, 8, '8 bols'], [212, 0, 'vide'], [318, 0, 'vide']].forEach(([X, v, m], i) => cruche(x, X, 196, i, v, m)); fleche(x, 100, 206, 66, 44); x.fillStyle = '#7a2320'; x.beginPath(); x.moveTo(394, 126); x.lineTo(436, 126); x.lineTo(436, 108); x.lineTo(470, 140); x.lineTo(436, 172); x.lineTo(436, 154); x.lineTo(394, 154); x.closePath(); x.fill(); cruche(x, 548, 196, 0, 4, '4 bols'); cruche(x, 690, 196, 1, 4, '4 bols'); x.restore(); }},
      {t: 'Une fois les quatre bols prêts, il reste à savoir quelle cruche va où. Près du passe-plat, un mot de Suzon parle de la grosse cruche, et de ce qu’elle a laissé par terre.'},
    ],
    guide(C, lu) {
      const {et, A} = C, V = CR, v = et.v, o = et.ou, h = A.tenu?.p.geste === 'porter' ? A.tenu.p : A.porte, n = i => 'cruche-' + i, cl = a => a.join();
      if (A.salle.occ || A.salle.verse || C.N.faites.refectoire) return null;
      if (!h && !lu('ardoise') && cl(v) === '8,0,0' && o.every((q, i) => q === i)) return {p: ['ardoise'], t: 'Commencez par lire l’ardoise', r: 60};
      const vu = {[cl(v)]: []}, F = [v]; let P = null; while (F.length) { const s = F.shift(), c = vu[cl(s)]; if (s[0] === 4 && s[1] === 4) { P = c; break; } for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = i === j ? 0 : Math.min(s[i], V[j] - s[j]); if (!q) continue; const w = [...s]; w[i] -= q; w[j] += q; if (!vu[cl(w)]) { vu[cl(w)] = [...c, [i, j]]; F.push(w); } } }
      if (P?.length) { const [a, b] = P[0], r = 12 + P.length * 3; return !h ? {p: [n(a)], t: 'Prenez cette cruche', r} : h.i === a ? {p: [n(b)], t: 'Versez-la dans celle-ci', r: r - 1} : {p: ['buffet'], t: 'Reposez-la sur le linge', r: r + 1}; }
      if (!h && !lu('mot-cruche')) return {p: ['mot-cruche'], t: 'Un mot parle de la grosse cruche', r: 11};
      for (const [i, k, t, r] of [[1, 3, 'La table des petits : devant la tache', 8], [0, 4, 'Et l’autre, celle des grands', 4]]) if (o[i] !== k) return !h ? {p: [n(i)], t: 'Quatre bols : portez cette cruche à table', r: r + 1} : h.i === i ? {p: ['place-' + k], t, r} : {p: ['buffet'], t: 'Reposez-la sur le linge', r: r + 2};
      return h ? {p: ['buffet'], t: 'Reposez-la sur le linge', r: 2} : {p: ['triangle'], t: 'C’est servi : sonnez', r: 1};
    },
  },

  /* ------------------------------------------------------------ toutes les autres (le tronc commun : chaque énigme dit son but en entrant, et la lumière sait toujours montrer la suite) */
  passage: {
    qui: 'Firmin',
    but: '« Une leçon du métier, apprenti : une bougie sent ce que nous ne sentons pas. J’ai caché ici, derrière les pierres, une des trois petites clés de ma grande horloge. Je ne te dirai pas lesquelles pousser. Mais ce passage respire, et ta bougie le sait. »\nFirmin',
    etapes: (C, lu) => [['Lire les mots gravés dans le mur', lu('inscription')], ['Approcher la bougie des pierres qui portent un dessin', A_(C).mis?.length > 0], ['Pousser les trois bonnes, dans l’ordre']],
    gain: 'la clé au flocon, pour l’horloge du hall',
    cles: P => ['inscription', ...Object.keys(P).filter(n => n.startsWith('pierre-'))],
    indices: [{t: 'Tenez la bougie tout près d’une pierre, et regardez la flamme. Derrière certaines pierres, l’air l’attire ; derrière d’autres, il la repousse.'}, {t: 'Trois pierres attirent la flamme, chacune plus ou moins fort. L’inscription dit dans quel ordre les pousser : la plus faible d’abord, la plus forte à la fin.'}],
    guide(C, lu, D) { if (!lu('inscription')) return {p: ['inscription'], t: 'Il y a des mots gravés dans ce mur', r: 9}; const m = A_(C).mis || []; if (m.some((s, i) => s !== D.SUITE[i])) return null; const n = D.SUITE[m.length]; return n ? {p: ['pierre-' + n], t: 'La flamme est attirée par celle-ci : poussez-la', r: 6 - m.length} : null; },
  },
  grenier: {
    qui: 'Firmin',
    but: '« Une des trois petites clés de ma grande horloge est ici, sous les toits, dans un coffret fermé. La clé du coffret pend ailleurs, au milieu de beaucoup d’autres, et je ne sais plus laquelle c’est. Toi, tu as de bons yeux. »\nFirmin',
    etapes: C => { const {et} = C, k = C.a('cle-tour'); return [['Tirer le grand drap et allumer la bougie', et.drap && et.feu], ['Former l’ombre d’une clé, avec les trois fils de fer', k], ['Retrouver cette clé au tableau de Firmin, dans la tour', k], ['Ouvrir le coffret']]; },
    gain: 'la clé à la lune, pour l’horloge du hall',
    cles: P => ['drap', 'bougie', 'tour-anneau', 'tour-tige', 'tour-dents', 'coffret'].filter(n => P[n]?.vu),
    indices: [{t: 'Tournez un fil de fer, et regardez son ombre sur la toile. Chacun fait un morceau de clé : l’anneau, la tige, les dents.'}, {t: 'Quand les trois ombres se touchent, on voit une clé entière. C’est elle qu’il faut aller chercher au tableau des clés, dans la tour.'}],
    guide(C, lu, D) { const {et, N} = C; if (!et.drap) return {p: ['drap'], t: 'Tirez ce drap', r: 20}; if (!et.feu) return {p: ['bougie'], t: 'Allumez la bougie', r: 18}; const k = D.TOURS.findIndex((_, i) => et.ang[i] !== 0); if (k >= 0) return {p: [D.TOURS[k]], t: 'Tournez-le, et regardez son ombre sur la toile', r: 10 + et.ang.filter(a => a).length}; return N.et.comete1?.cle === D.LA_CLE ? {p: ['coffret'], t: 'Essayez la clé dans ce coffret', r: 1} : {va: 'comete1', t: 'Cette clé pend au tableau de Firmin, dans la tour', r: 4}; },
  },
  comete1: {guide(C, lu, D) { const {N, et} = C, g = N.et.grenier; if (N.faites.grenier || !g?.ang || g.ang.some(a => a) || !g.feu) return null; return et.cle === D.LA_CLE ? {va: 'comete2', t: 'Et maintenant, au grenier', r: 2} : {p: [D.LA_CLE], t: 'Celle-ci ressemble à l’ombre', r: 3}; }},
  dehors: {
    court9: 'le puits', nom: 'le puits du jardin', pres9: [43.4, 11.6, 3],
    qui: 'Cyril',
    but: '« L’apprenti ! Par ici. Quelqu’un a bloqué le treuil du puits avec trois anneaux gravés, et il est reparti sans rien dire. Je n’ai plus une goutte d’eau au moulin. Débloque-le-moi. Et regarde bien ce qui remonte : on dit qu’une petite clé de l’horloge dort au fond. »\nCyril',
    etapes: (C, lu) => [['Lire l’ardoise du puits', lu('ardoise')], ['Découvrir qui est passé ici le dernier, et par où', lu('pas0') && lu('pas1') && lu('pas2')], ['Libérer les anneaux de la glace', C.et.fondu || lu('neige') && C.G.saison !== 'neige'], ['Mettre les trois anneaux sur les bons dessins'], ['Tourner la manivelle']],
    gain: 'la clé à l’éclair, pour l’horloge du hall',
    cles: () => ['anneau-1', 'anneau-2', 'anneau-3', 'manivelle', 'ardoise'],
    indices: [{t: 'La neige garde les traces de pas. Sur le bord du puits, il y a une boule de verre où il neige dès qu’on la secoue.'}, {t: 'Deux personnes sont venues au puits. La dernière s’est arrêtée trois fois en chemin : ces trois arrêts sont les trois dessins à mettre sur les anneaux, dans l’ordre. Et pour la glace, à la serre, une plante n’a jamais froid.'}],
    guide(C, lu, D) {
      const {et, G, N, A} = C, J = A.J; if (et.haut) return null; if (!lu('ardoise')) return {p: ['ardoise'], t: 'Il y a un mot sur cette ardoise', r: 20};
      if (G.saison === 'neige') {   /* les trois arrêts, l'un après l'autre ; on les a vus quand on est passé devant */
        const L = N.lus.dehors ||= {}, h = C.X.tete(), R = [[33.3, .55, 18.2], [32.6, 1.1, 13], [43.3, .95, 18]]; L.neige = 1; R.forEach(([x, , z], i) => { if (Math.hypot(h.x - x, h.z - z) < 2.8) L['pas' + i] = 1; }); const i = R.findIndex((_, i) => !L['pas' + i]);
        if (i < 0 && !et.fondu) return C.a('chaleur') ? {p: ['glace'], t: 'Trois tours de baguette, autour de la glace', r: 9} : {va: 'serre', t: 'À la serre, une plante n’a jamais froid', r: 11}; if (i >= 0) return {ou: [[R[i][0], J.bas(R[i][0], R[i][2]) + R[i][1], R[i][2]]], t: ['Les derniers pas se sont arrêtés ici', 'Puis ils sont allés jusque-là', 'Et pour finir, ici'][i], r: 15 - i};
      }
      if (!lu('neige')) return {p: ['boule'], t: 'La neige dirait qui est passé. Secouez cette boule', r: 16}; const f = D.faceDe(), k = et.ang.findIndex((a, i) => a !== f[i]); return k >= 0 ? {p: ['anneau-' + (k + 1)], t: ['Le premier arrêt : la roue', 'Le deuxième arrêt : le sapin', 'Le dernier arrêt : le soleil'][k], r: 6 - k} : {p: ['manivelle'], t: 'Tournez la manivelle, trois tours', r: 1};
    },
  },
  serre: {
    qui: 'La professeure de botanique',
    but: '« Trois de mes plantes se sont endormies, et je m’inquiète. L’une d’elles garde quelque chose dans sa terre. Elle ne le rendra que si elles se réveillent toutes ensemble. Je te les confie, apprenti. »\nLa professeure de botanique',
    etapes: (C, lu) => [['Lire le carnet de botanique', lu('carnet')], ['Porter chaque plante au coin qu’elle préfère'], ['Donner à boire à chacune, ni trop ni trop peu'], ['Sonner la clochette']],
    gain: 'une plaque de cuivre, qui servira au moulin',
    cles: () => ['pot-etoile', 'pot-trompette', 'pot-plume', 'arrosoir', 'carnet', 'clochette'],
    indices: [{t: 'Les mêmes plantes fleurissent au jardin, dès qu’il n’y a plus de neige. Reconnaissez-les à leurs feuilles, et regardez où chacune s’est installée.'}, {t: 'L’une aime le soleil, l’une aime l’eau (ici, le tonneau), l’une aime l’ombre. Pour les gorgées, le carnet fait le compte : six en tout.'}],
    guide(C, lu, D) {
      const {et} = C, h = main(C), t = A_(C); if (et.fait || t.va) return null; if (!h && !lu('carnet')) return {p: ['carnet'], t: 'Lisez le carnet de botanique', r: 30}; const DIT = {etoile: 'Feuilles rondes : elle aime le soleil', trompette: 'Feuilles en cœur : elle aime l’eau', plume: 'La fougère : elle aime l’ombre'}, L = Object.keys(D.FLEURI);
      for (const [i, k] of L.entries()) { const [n] = D.FLEURI[k], r = 24 - 3 * i; if (et.lieu[k] === n) continue; const q = L.find(x => et.lieu[x] === n); if (h?.k === k) return q ? {p: ['caisse'], t: 'Sa place est prise : reposez-la d’abord', r} : {p: ['dessous-' + n], t: 'Posez-la ici', r: r - 1}; if (h) return {p: ['caisse'], t: 'Reposez d’abord ce que vous tenez', r}; return {p: ['pot-' + (q || k)], t: q ? 'Celle-ci a pris la place d’une autre' : DIT[k], r}; }
      const s = L.find(k => et.eau[k] !== D.FLEURI[k][1]); if (s) { const m = D.FLEURI[s][1] - et.eau[s], r = 3 + L.reduce((a, k) => a + Math.abs(D.FLEURI[k][1] - et.eau[k]), 0); if (h?.k) return {p: ['caisse'], t: 'Reposez la plante', r}; return !h ? {p: ['arrosoir'], t: 'Prenez l’arrosoir', r} : {p: ['pot-' + s], t: m > 0 ? 'Encore ' + ['', 'une gorgée', 'deux gorgées', 'trois gorgées'][m] : 'Elle a trop bu : versez encore, la terre se videra', r}; } return {p: ['clochette'], t: 'Sonnez la clochette', r: 1};
    },
  },
  moulin: {
    qui: 'Cyril',
    but: '« Montre-moi cette plaque de cuivre… Il y a un dessin dedans, mais ses traits sont trop fins pour l’œil. Il faudrait les remplir d’une farine très, très fine. Je n’en ai plus. La meule est là : à toi de la moudre. »\nCyril',
    etapes: C => { const {et} = C; return [['Réparer la vanne et ouvrir l’eau', et.volant && et.eau > 0], ['Moudre la farine la plus fine'], ['La verser sur la plaque de cuivre']]; },
    gain: 'un morceau de ciel, qui servira en haut de la tour',
    cles: P => ['vanne', 'volant', 'manette', 'sac-orge', 'sac-sarrasin', 'sac-ble', 'crochet', 'bol'].filter(n => P[n]?.vu),
    indices: [{t: 'Il manque un petit volant à la vanne : il est au fond du puits. Et la rivière n’est assez forte que les jours d’orage : ici, c’est le baromètre qui décide du temps.'}, {t: 'La lettre dit quel grain prendre, et qu’il faut serrer la pierre le plus possible. L’ardoise dit où il faut s’arrêter : au poivre, ça fume.'}],
    guide(C, lu) {
      const {et, G} = C, t = A_(C), h = main(C); if (et.fait || t.va || t.suite) return null; if (!h && !lu('lettre')) return {p: ['lettre'], t: 'Lisez la lettre de Karine', r: 40}; if (!h && !lu('ardoise')) return {p: ['ardoise'], t: 'Lisez l’ardoise de Cyril', r: 38};
      if (!et.volant) return C.a('poignee-vanne') ? {p: ['vanne'], t: 'Le petit volant du puits va ici', r: 30} : {va: 'dehors', t: 'Il manque le volant : cherchez au fond du puits', r: 36};
      if (!et.farine && !et.grain) { if (G.saison !== 'orage') return {p: ['aiguille'], t: 'La rivière est trop faible. Tournez l’aiguille sur Tempête', r: 28}; if (et.eau !== 3) return {p: ['volant'], t: 'Ouvrez l’eau, jusqu’au héron', r: 26}; if (et.ecart !== 1) return {p: ['manette'], t: 'Serrez la pierre, jusqu’à la lentille', r: 24}; if (h) return {p: ['crochet'], t: h.k === 'ble' ? 'Accrochez-le ici' : 'Accrochez-le ici, ou reposez-le', r: 20}; return {p: ['sac-ble'], t: 'Sans barbe, sans noir : le blé', r: 22}; }
      if (et.grain) return et.grain === 'ble' ? {p: ['bol'], t: 'La pierre travaille : attendez la farine', r: 18} : null; const ok = t.juste(et.farine); if (!et.plaque) return C.a('plaque') ? {p: ['place'], t: 'Posez ici la plaque de cuivre', r: 12} : {va: 'dehors', t: 'Il manque une plaque de cuivre : elle dort dans la serre', r: 16};
      return h ? {p: ['plaque'], t: ok ? 'Versez la farine sur la plaque' : 'Versez : on verra bien', r: ok ? 2 : 29} : {p: ['bol'], t: ok ? 'Prenez le bol de farine' : 'Pas la bonne farine : videz le bol sur la plaque', r: ok ? 4 : 30};
    },
  },
  comete2: {
    qui: 'Firmin',
    but: '« Une nuit, il y a très longtemps, une comète est passée au-dessus de cette tour. Celui qui l’a vue m’a laissé une lettre : elle reviendra au même endroit du ciel. Mes yeux sont fatigués, apprenti. Trouve où il faut regarder. »\nFirmin',
    etapes: (C, lu) => [['Lire la lettre, sur la petite table', lu('lettre')], ['Trouver l’endroit du ciel : un nombre et une lettre'], ['Y pointer la lunette, et regarder dans le verre']],
    gain: 'la comète, qui dira comment régler l’horloge du hall',
    cles: () => ['molette-az', 'molette-h', 'mob-globe', 'pendule', 'lettre'],
    indices: [{t: 'La plaque trouvée au moulin montre un morceau de ciel. Cherchez-le sur le globe : sa grosse étoile est à la croisée d’un nombre et d’une lettre.'}, {t: 'Le globe montre le ciel de minuit. La pendule s’est arrêtée plus tard : à chaque heure qui passe, le ciel fait un pas vers le couchant.'}],
    guide(C, lu) {
      const {et, G, N} = C, t = A_(C); if (t.suite || N.faites.comete2) return null; if (!lu('lettre')) return {p: ['lettre'], t: 'Lisez la lettre, sur la petite table', r: 20}; if (!C.a('plaque-ciel')) return {va: 'comete1', t: 'Il manque un morceau de ciel : il est au moulin', r: 18}; if (!lu('mob-globe!')) return {p: ['mob-globe'], t: 'Cherchez le Héron de la plaque sur ce globe : 17, E', r: 14}; if (!lu('pendule!')) return {p: ['pendule'], t: 'À quelle heure s’est-elle arrêtée ?', r: 12};
      if (et.k !== 12) return {p: ['molette-az'], t: 'Quatre heures, quatre pas vers le couchant : 13', r: 8}; if (et.j !== 4) return {p: ['molette-h'], t: 'La lettre du Héron : E', r: 6}; if (G.saison === 'orage' || G.saison === 'neige') return {p: ['aiguille'], t: 'Trop de nuages. Tournez l’aiguille sur Beau fixe', r: 3}; return {p: ['verre'], t: 'Et maintenant, regardez le verre', r: 2};
    },
  },
  hall: {
    pres9: [5, 2.2, 14], court9: 'la grande horloge',
    qui: 'Firmin',
    but: '« Ma grande horloge est muette depuis des années. Je l’ai fermée moi-même, avec trois petites clés, et je les ai cachées dans le château. J’attendais un apprenti assez curieux pour la remettre en route. »\nFirmin',
    etapes: C => { const K = ['flocon', 'eclair', 'lune'], o = C.et.ouv || {}; return [['Trouver les trois petites clés', K.every(k => C.a('cle-' + k))], ['Ouvrir les trois serrures', K.every(k => o[k])], ['Tourner les deux disques au bon endroit'], ['Lancer le balancier']]; },
    gain: 'l’horloge repart, et dehors le temps change avec elle',
    cles: () => ['serrure-flocon', 'serrure-eclair', 'serrure-lune', 'mob-balancier'],
    indices: [{t: 'Les trois petites clés sont dans le passage secret (derrière la tapisserie du couloir), au grenier, et au fond du puits.'}, {t: 'Firmin a perdu sa lettre en trois morceaux : ils sont avec les clés. Ensemble, ils disent le temps qu’il faisait le jour où l’horloge s’est tue.'}],
    guide(C, lu, D) {
      const {et} = C, t = A_(C); if (et.fait || t.suite || t.fetant || t.bat) return null; const S = D.COINS.map(q => q[0]).filter(s => !et.ouv[s]); if (S.length) { const s = S.find(s => C.a('cle-' + s)); if (s) return {p: ['serrure-' + s], t: 'Une clé de la sacoche va ici', r: 20 + S.length}; const [v, d] = {flocon: ['couloir', 'La première clé : derrière la tapisserie du couloir'], lune: ['premier', 'Une petite clé attend au grenier'], eclair: ['dehors', 'Une petite clé dort au fond du puits']}[S.includes('flocon') ? 'flocon' : S[0]]; return {va: v, t: d, r: 30 + S.length}; }
      if (et.t !== 0) return {p: ['mob-temps'], t: 'Ce jour-là, il faisait soleil : le soleil sous la bougie', r: 8}; if (et.h !== 5) return {p: ['mob-heures'], t: 'Le VII devant la queue de la comète', r: 6}; return {p: ['mob-balancier'], t: 'Lancez le balancier', r: 1};
    },
  },
  derniere: {
    qui: 'Firmin',
    but: '« Tu les as toutes rallumées. Mais quand le vent a tout soufflé, les plaques de mon porte-bougies sont tombées, et je ne sais plus quelle flamme vient de quelle pièce. Rends à chacune la sienne. Ensuite nous allumerons la dernière, et tu ne seras plus mon apprenti. »\nFirmin',
    etapes: C => [['Pendre les huit plaques, chacune sous sa flamme', !!C.et.o && C.et.o.every(v => v < 10)], ['Prendre une allumette, au bout de l’auge', C.et.all], ['Allumer la grande bougie, tout en haut']],
    gain: 'la nuit, le château, et toutes ses fenêtres allumées',
    pres9: [6.9, 12.2, 2.2], court9: 'le porte-bougies',
    cles: P => Object.keys(P).filter(n => /^plaque-\d$/.test(n) && P[n].geste === 'porter').concat('boite'),
    indices: [{t: 'Deux plaques sont restées pendues. Regardez leurs flammes, et rappelez-vous ce qui s’est passé dans ces deux pièces.'}, {t: 'Une flamme prend les manières de sa pièce. Approchez la main de chacune : elle réagit. Laquelle dort ? Laquelle a un secret ? Laquelle a trois visages ?'}],
    guide(C, lu) { const t = A_(C), {et, A, P} = C; if (t.occ || C.N.faites.derniere || t.attend(C.N)) return null; const h = main(C); if (h === P.allumette) return {p: ['flamme-10'], t: 'La grande, tout en haut', r: 1}; const F = k => et.o[k] !== k, L = [...Array(10).keys()].filter(F); if (h && h.k != null) return F(h.k) ? {p: ['flamme-' + h.k], t: 'Sa flamme est celle-ci', r: 2 * L.length} : {p: ['auge'], t: 'Reposez-la', r: 2 * L.length + 1}; if (!L.length) return {p: ['boite'], t: 'Prenez une allumette', r: 2}; const k = L.find(q => et.o[q] >= 10) ?? L[0]; void lu; void A; return {p: ['plaque-' + k], t: et.o[k] < 10 ? 'Celle-ci n’est pas chez elle' : 'Prenez cette plaque', r: 2 * L.length + 1}; },
  },
  escaliers: {
    qui: 'Firmin',
    but: '« Je ne monte plus par là : mes genoux. Mais quelque chose m’attend dans la dixième marche, derrière une petite porte qui ne s’ouvre qu’à mon pas. Fais monter mes vieux souliers à ma place, un pied après l’autre, comme moi. »\nFirmin',
    etapes: (C, lu) => [['Lire la carte, au pied de l’escalier', lu('carte')], ['Savoir où Firmin pose les pieds, et où il ne les pose jamais', lu('mot-suzon') && lu('carnet')], ['Mener les deux souliers jusqu’à la dixième marche']],
    gain: 'ce que cache la petite porte',
    cles: () => ['soulier-g', 'soulier-d', 'carte'],
    indices: [{t: 'Deux papiers parlent de l’escalier, la nuit. L’un est sur la console, l’autre sur le banc. Le premier parle d’un pied. Le second parle de trois cris.'}, {t: 'Touchez une marche : elle chante, ou bien elle crie. Et regardez ce qui est tombé dessus. La cire, c’est Firmin. La farine, c’est Cyril. Lequel des deux souliers de Firmin est plein de cire ?'}],
    guide(C, lu) { const t = A_(C), {et} = C; if (t.occ || C.N.faites.escaliers || !et.ch) return null; const h = main(C), B = t.BON; if (!h) for (const [n, m, r] of [['carte', 'Lisez la carte, au pied de l’escalier', 20], ['mot-suzon', 'Un mot de Suzon parle de ces souliers', 18], ['carnet', 'Quelqu’un écoute l’escalier, la nuit', 16]]) if (!lu(n)) return {p: [n], t: m, r}; const i = et.ch.findIndex((q, k) => q[0] !== B[k][0] || q[1] !== B[k][1]), n = et.ch.length, r = 2 * (B.length - n); if (i >= 0 && (i < n - 1 || et.ch[i][0] !== B[i][0])) return {p: ['paillasson'], t: 'Ce n’est pas son chemin : reposez-les en bas', r: 13}; const [f, k] = B[i >= 0 ? i : n]; if (h && h.f === f) return {p: ['marche-' + k], t: 'Posez-le ici', r: r - 1}; if (h) return {p: ['paillasson'], t: 'C’est à l’autre pied', r: r + 1}; return {p: ['soulier-' + f], t: f === 'g' ? 'Le soulier gauche, celui de la cire' : 'Le soulier droit, celui qui est propre', r}; },
  },
  galerie: {
    qui: 'Trois élèves, derrière la double porte',
    but: '« Psst ! C’est nous. On remonte de la cuisine. On n’ose pas entrer : quelqu’un veille encore, par ici, et notre guetteur s’est endormi. Toi, l’apprenti, prends sa place. Regarde, et réponds-nous dans notre code. »\nTrois élèves, derrière la double porte',
    etapes: (C, lu) => [['Lire le mot laissé au guetteur', lu('mot')], ['Trouver leur code', C.a('code-toc')], ['Savoir qui veille encore, derrière chaque porte', lu('pas-bureau') && lu('pas-classe')], ['Le leur dire avec les deux heurtoirs, puis ouvrir le judas']],
    gain: 'ce qu’ils rapportent de la cuisine',
    cles: () => ['anneau', 'main', 'mot'],
    indices: [{t: 'Qui veille ? Cherchez par terre : dehors, il neige. Comment le dire ? C’est sur la feuille du troisième rang. Avec quoi ? Écoutez-les frapper, et regardez lequel des deux heurtoirs saute.'}, {t: 'Devant chaque porte, des semelles mouillées. Une pointe tournée vers la porte, c’est quelqu’un qui entre. Tournée vers vous, quelqu’un qui sort. Derrière chaque porte, il ne reste qu’une personne.'}],
    guide(C, lu) { const t = A_(C), co = C.et.co || '', B = t.BON; if (t.occ || C.N.faites.galerie) return null; if (!co) for (const [n, m, r, ok] of [['mot', 'Un mot attend le guetteur', 20], ['code', 'Leur code est ici, au troisième rang', 18, C.a('code-toc')], ['pas-bureau', 'Regardez par terre, devant cette porte', 16], ['pas-classe', 'Et devant celle-ci', 14]]) if (!(ok || lu(n))) return {p: [n], t: m, r}; if (!co && !lu('ecoute9')) return {p: ['anneau', 'main'], t: 'Ils vont frapper : regardez lequel saute', r: 12}; if (co === B) return {p: ['volet'], t: 'Tout est dit : ouvrez le judas', r: 2}; if (!B.startsWith(co)) return {p: ['volet'], t: 'Ce n’est pas ça : ouvrez le judas pour recommencer', r: 11}; return {p: [B[co.length] === 'n' ? 'anneau' : 'main'], t: co.length < 3 ? 'D’abord, qui veille derrière la porte la plus proche' : 'Ensuite, qui veille derrière celle du fond', r: 10 - co.length}; },
  },
  couloir: {
    qui: 'Sire Gaspard, le seul qui soit resté au mur',
    but: '« Il y a cent ans, on a décroché mes cousins pour un grand lavage. On les a laissés par terre, face au mur, et personne n’a noté qui allait où. Depuis, ils boudent. Apprenti, rends chacun à son crochet, puis tire le cordon. S’ils se rendorment, c’est gagné. »\nSire Gaspard, le seul qui soit resté au mur',
    etapes: C => [['Retourner les cinq tableaux', !!C.et.t && C.et.t.every(v => v)], ['Trouver ce que chacun avait devant lui', !!C.et.v && C.et.v.every(v => v > 1)], ['Les raccrocher tous les cinq', !!C.et.o && C.et.o.every(k => k >= 0)], ['Tirer le cordon']],
    gain: 'un coup de main pour la suite',
    cles: () => ['cadre-0', 'cadre-1', 'cadre-2', 'cadre-3', 'cadre-4', 'cordon'],
    indices: [{t: 'Un portrait passe sa vie à regarder ce qu’il a en face de lui. Même les yeux fermés, il en garde quelque chose sur lui.'}, {t: 'Chacun porte un petit miroir d’argent, peint avec lui. On y voit le mur qu’il avait devant lui. Cherchez ce mur dans le couloir : son crochet est juste de l’autre côté.'}],
    guide(C) { const t = A_(C), {et} = C, h = main(C); if (!et.o || t.occ || C.N.faites.couloir) return null; const D = [1, 0, 4, 2, 3], k = D.find(i => !et.t[i]); if (!h && k !== undefined) return {p: ['cadre-' + k], t: 'Retournez ce tableau', r: 30 - et.t.filter(v => v).length}; if (h) { const i = h.i; return et.v[i] < 2 ? {p: [h.n], t: C.E.enVR ? 'Approchez-le de vos yeux : il tient un petit miroir' : 'Touchez-le encore : il tient un petit miroir', r: 20} : {p: ['crochet-' + i], t: 'C’est en face de ce qu’il voit', r: 19}; } const q = D.find(i => et.o[i] !== i), n = et.o.filter((o, i) => o !== i).length; return q === undefined ? {p: ['cordon'], t: 'Ils sont tous là : tirez le cordon', r: 1} : {p: ['cadre-' + q], t: 'Prenez ce tableau', r: 2 + 2 * n}; },
  },
  premier: {
    qui: 'Gaspard, le peintre', merci: 'Il a encore de la peinture sur les moustaches.',
    but: '« Moustache, le chat de mon tableau, est sorti de son cadre. Depuis, il se promène de toile en toile et met des pattes partout. Moi, je suis peint : je ne peux pas lui courir après. Ramène-le chez lui, apprenti. »\nGaspard, le peintre',
    etapes: C => [['Retrouver son grelot', C.a('grelot')], ['Suivre ses traces, de toile en toile'], ['Le faire rentrer dans son cadre']],
    gain: 'la bougie du couloir',
    cles: P => ['grelot', 't-chat'].filter(n => P[n]?.vu && P[n].geste),
    indices: [{t: 'Le chat a perdu son grelot là où il aime dormir : dans la laine. Il y a un panier au milieu du couloir.'}, {t: 'Il a laissé des traces de pattes sur les toiles. Leur couleur dit de quelle toile il sortait. Pour le ramener, on refait son chemin à l’envers, jusqu’au cadre vide.'}],
    guide(C, lu, D) { const t = A_(C), S = C.et.suite || [], R = D.RETOUR; if (t.occ) return null; if (!C.a('grelot')) return {p: ['grelot'], t: 'Quelque chose brille dans la laine', r: 20}; let m = 0; for (let k = Math.min(S.length, R.length - 1); k > 0; k--) if (S.slice(-k).join() === R.slice(0, k).join()) { m = k; break; } return {p: ['t-' + R[m]], t: m ? 'Il est passé par là, juste avant' : 'Ses dernières traces sont ici : faites tinter le grelot', r: 12 - m}; },
  },
  dortoir: {
    qui: 'Firmin', merci: 'Bonne nuit à tous.',
    but: '« C’est l’heure de dormir. Trois élèves ont besoin d’une veilleuse ce soir ; les trois autres dorment mieux dans le noir. Un bon allumeur sait toujours lesquels. Montre-moi que tu le seras. »\nFirmin',
    etapes: (C, lu) => [['Lire le cahier de Firmin', lu('cahier')], ['Trouver les trois élèves qui ont besoin de lumière'], ['Allumer leurs veilleuses, et elles seules'], ['Tirer la cloche, près de la porte']],
    gain: 'la bougie du dortoir',
    cles: P => [...Object.keys(P).filter(n => n.startsWith('cordon-')), 'cahier', 'cloche'],
    indices: [{t: 'Le cahier ne donne pas de noms. Mais chaque enfant a laissé quelque chose près de son lit : un livre, des chaussures, un médaillon. Comparez.'}, {t: 'Un cordon change sa veilleuse, et aussi celles d’à côté : les allumées s’éteignent, les éteintes s’allument.'}],
    guide(C, lu, D) { const {et} = C, t = A_(C); if (t.occ || C.N.faites.dortoir) return null; if (!lu('cahier')) return {p: ['cahier'], t: 'Lisez le cahier de Firmin', r: 20}; let m = null; for (let s = 0; s < 64; s++) { const l = [...et.l].map(Number), L = []; for (let i = 0; i < 6; i++) if (s >> i & 1) { L.push(i); for (const k of D.voisines(i)) l[k] = 1 - l[k]; } if (l.join() === D.VEILLE.join() && (!m || L.length < m.length)) m = L; } if (!m) return null; return m.length ? {p: ['cordon-' + D.FIL[m[0]][0]], t: 'Tirez ce cordon', r: 2 + m.length} : {p: ['cloche'], t: 'Trois lumières, les bonnes : sonnez', r: 1}; },
  },
  comete: {
    qui: 'Firmin', merci: 'Elle est aussi belle que cette nuit-là.',
    but: '« Une nuit, j’ai vu passer une comète, tout seul. La pierre ronde de cette tour peut la montrer encore, si la lune vient l’éclairer. Il y a des miroirs pour ça, mais ils sont tous de travers. J’aimerais bien la revoir. »\nFirmin',
    etapes: (C, lu) => [['Lire ce que Firmin a vu', lu('lettre')], ['Regarder la copie corrigée', lu('copie')], ['Tourner les miroirs, pour mener la lune jusqu’à la pierre ronde']],
    gain: 'la bougie de la tour',
    cles: P => [...Object.keys(P).filter(n => n.startsWith('miroir-')), 'lettre'],
    indices: [{t: 'La lune tombe toujours sur le même miroir. Tournez-le : le rayon repart vers un autre miroir, et ainsi de suite jusqu’à la pierre.'}, {t: 'Chaque miroir porte un morceau du dessin. Le rayon les ramasse en passant. Il faut exactement ceux du dessin de Firmin. Le professeur, lui, a barré un mauvais mélange.'}],
    guide(C, lu) { const t = A_(C), {P} = C; if (t.occ || C.N.faites.comete || !t.vers) return null; if (!lu('lettre')) return {p: ['lettre'], t: 'Lisez le mot de Firmin', r: 20}; if (!lu('copie')) return {p: ['copie'], t: 'Regardez la copie corrigée', r: 18}; const O = [0, 4, 3, 5]; for (let k = 0; k < 4; k++) { const v = k < 3 ? t.L[O[k + 1]] : P.pierre; if (t.vers[O[k]] !== v) return {p: [t.L[O[k]].n], ou: [[v.pos.x, v.pos.y, v.pos.z]], t: k < 3 ? 'Tournez ce miroir : la lumière doit aller à l’autre' : 'Et de là, sur la pierre ronde', r: 8 - k}; } return null; },
  },
  palier: {
    qui: 'Karine', merci: 'C’est bien ainsi que je l’ai vu, moi aussi.',
    but: '« Ce tableau s’appelle « Le premier regard » : il montre le château comme chacun l’a vu en arrivant. Un élève a joué avec ses six lames, et tout est mélangé. Peux-tu le remettre comme il était ? »\nKarine',
    etapes: (C, lu) => [['Lire le registre du vieux portier', lu('page-g') && lu('page-d')], ['Trouver à qui est chaque lame'], ['Tourner chacune : le jour, la nuit ou la neige'], ['Sonner']],
    gain: 'la bougie du palier',
    cles: () => ['lame-0', 'lame-1', 'lame-2', 'lame-3', 'lame-4', 'lame-5', 'sonnette'],
    indices: [{t: 'Sous chaque lame, il y a un petit dessin bleu. Le même dessin est sur un crochet, plus loin : ce qui y pend dit à qui est cette lame.'}, {t: 'Le registre ne dit pas le temps qu’il faisait, mais on le devine : on éponge une marche quand il a neigé, on cherche l’ombre en plein jour, on lève sa lanterne la nuit.'}],
    guide(C, lu, D) { const t = A_(C), {et} = C; if (t.occ || C.N.faites.palier) return null; if (!lu('page-g')) return {p: ['page-g'], t: 'Lisez le registre du portier', r: 20}; if (!lu('page-d')) return {p: ['page-d'], t: 'Il y a une autre page, à droite', r: 18}; const J = D.LAM9.juste, i = J.findIndex((v, k) => et.v[k] !== v); return i >= 0 ? {p: ['lame-' + i], t: ['Ici, il faut le jour', 'Ici, il faut la neige', 'Ici, il faut la nuit'][J[i]], r: 2 + J.filter((v, k) => et.v[k] !== v).length} : {p: ['sonnette'], t: 'Le tableau est juste : sonnez', r: 1}; },
  },
  commune: {
    qui: 'Firmin', merci: 'Voilà mon chemin.',
    but: '« Chaque soir, je suis ma carte pour allumer mes bougies. Trois élèves y ont ajouté de faux chemins, pour rire. Depuis, je ne retrouve plus le mien. Et le feu s’est endormi. À toi, apprenti. »\nFirmin',
    etapes: (C, lu) => [['Lire le mot de Firmin, sous la carte', lu('lettre')], ['Ranimer le feu', C.et.b > 0], ['Lire la leçon d’alchimie, sur le fauteuil', lu('livre')], ['Porter des poudres de la bibliothèque à la tablette, près du feu', !!C.et.p || !!C.et.t?.some(k => k >= 0)], ['Repérer les faux chemins, à la lumière du feu'], ['Tendre la mèche sur le vrai, de lieu en lieu'], ['Allumer la mèche']],
    gain: 'la bougie de la salle commune',
    cles: C => C?.et?.b ? ['toile', 'pot-2', 'cuil-0', 'lampe', 'lettre', 'livre'] : ['buche-0', 'lettre', 'livre', 'toile'],
    indices: [{t: 'D’abord, une bûche dans le feu. Puis portez un pot de la bibliothèque sur la tablette, à gauche du feu. Une cuillère, une pincée, et on la jette dans la flamme. Regardez alors la carte : dans une lumière rouge, les traits rouges disparaissent ; sept secondes plus tard, ils reviennent.'}, {t: 'Un trait qui disparaît est un faux. Plantez-y une épingle pour ne plus l’oublier. À la fin, il reste un seul chemin : celui de Firmin, à la suie.'}],
    guide(C, lu, D) {
      const t = A_(C), {et, A} = C, F = A.J.carte9, h = main(C); if (!F || t.occ || t.court || C.N.faites.commune) return null; if (!h && !lu('lettre')) return {p: ['lettre'], t: 'Lisez le mot épinglé sous la carte', r: 90}; if (!et.b && C.P['buche-0']?.geste) return h ? {p: ['atre'], t: 'Posez-la dans le feu', r: 80} : {p: ['buche-0'], t: 'Le feu s’endort : prenez une bûche', r: 81}; if (!h && !lu('livre') && !et.p && C.P.livre) return {p: ['livre'], t: 'Un livre est resté ouvert sur le fauteuil', r: 79}; const reste = F.K.traits.map((q, i) => [q.c, i]).filter(([c, i]) => c > 0 && !(et.e >> i & 1)), Q = D.FEU9.poudres;
      if (reste.length) {
        const r = 20 + reste.length * 5; if (h?.buche) return {p: ['atre'], t: 'Posez-la dans le feu', r}; if (h?.cuil && h.plein >= 0) return {p: ['atre'], t: 'Jetez la pincée dans le feu', r}; if (h?.pot) return {p: ['mob-tablette'], t: 'Posez ce pot sur la tablette, près du feu', r: r + 3}; const s = t.feu && reste.find(([c]) => c === t.feu.k);
        if (s) { const e = F.pique[s[1]], v = F.P.toile.g.localToWorld(new C.THREE.Vector3(e[0], e[1], 0)); return {ou: [[v.x, v.y, v.z]], t: 'Ce chemin s’efface : plantez une épingle ici', r}; } const k = [2, 0, 1].find(i => reste.some(([c]) => c === Q[i].k)); if (k == null) return null; if (!et.t.includes(k)) return {p: ['pot-' + k], t: 'Prenez ce pot, sur la bibliothèque', r: r + 4}; return h?.cuil ? {p: ['pot-' + k], t: 'Plongez la cuillère dans ce pot', r: r + 1} : {p: ['cuil-0'], t: 'Prenez une cuillère', r: r + 2};
      }
      const J = D.FEU9.juste, m = et.m.findIndex((n, i) => n !== J[i]); if (m > 0) return {p: ['clou-' + et.m.at(-1)], t: 'La mèche s’est trompée : défaites ce clou', r: 12 + et.m.length}; const n = J[et.m.length]; return n ? {p: ['clou-' + n], t: 'Firmin va ensuite ici : ' + D.FEU9.lieux[n].replace(/\.$/, '').replace(/^L/, 'l'), r: 2 + J.length - et.m.length} : {p: ['lampe'], t: 'Allumez la mèche', r: 1};
    },
  },
  fontaine: {
    court9: 'la fontaine',
    qui: 'Colette', merci: 'Elle chante !',
    but: '« Autrefois, la fontaine chantait une ronde, et les enfants dansaient autour. Elle en a perdu l’air. Il est resté gravé dans la pierre, tout autour de l’eau. Tu veux bien le lui rendre ? »\nColette',
    etapes: (C, lu) => [['Lire le cahier de Colette, sur le banc devant la fontaine', lu('cahier')], ['Trouver les huit notes, sur le bord de la fontaine'], ['Les jouer sur les grenouilles de bronze, dans l’ordre']],
    gain: 'la bougie du jardin, et un air qui servira à la bibliothèque',
    cles: () => ['cahier', 'grenouille-1', 'grenouille-2', 'grenouille-3', 'grenouille-4', 'grenouille-5'],
    indices: [{t: 'La tête de chaque enfant touche une ligne. Il y a cinq lignes, et cinq grenouilles. Les plus grands font la plus grosse voix.'}, {t: 'Un enfant est caché derrière le pot de fleurs : poussez-le. Un autre ne se montre que la nuit : au cadran solaire, un anneau fait tourner le soleil et la lune. On commence à la tortue, et on tourne comme le soleil.'}],
    guide(C, lu, D) { const t = A_(C), {et, G} = C; if (t.occ || C.N.faites.fontaine) return null; if (G.saison === 'neige') return C.a('chaleur') ? {p: ['gelee'], t: 'Trois tours de baguette, autour de la fontaine', r: 40} : {va: 'serre', t: 'Elle est gelée. À la serre, une plante n’a jamais froid', r: 42}; if (!lu('cahier')) return {p: ['cahier'], t: 'Le cahier de la ronde est sur ce banc', r: 30}; if (!et.pot) return {p: ['pot'], t: 'Poussez ce pot : il cache un enfant', r: 28}; const n = t.mode === 'souffle' ? t.n || [] : [], a = D.FON.air; if (n.some((k, i) => k !== a[i])) return {p: ['tortue'], t: 'La tortue efface tout : recommencez', r: 20}; return {p: ['grenouille-' + a[n.length]], t: n.length ? 'Puis celle-ci' : 'La chanson commence par celle-ci', r: 12 - n.length}; },
  },
  bibliotheque: {
    qui: 'Rosalie', merci: 'Enfin du calme !',
    but: '« J’ai rangé les huit livres siffleurs par taille. C’était très joli, mais ils ont boudé toute la nuit. Ils ne se calmeront que lorsqu’ils pourront siffler leur air. Aide-moi, s’il te plaît, apprenti. »\nRosalie',
    etapes: (C, lu) => [['Lire le cahier, sur la table', lu('mob-cahier')], ['Apprendre leur air, dans le jardin', C.a('ronde')], ['Ranger les huit livres dans le bon ordre'], ['Toucher la chouette : elle écoute']],
    gain: 'la bougie de la bibliothèque',
    cles: P => Object.keys(P).filter(n => /^mob-livre-\d$/.test(n)).slice(0, 6).concat('mob-chouette'),
    indices: [{t: 'Leur air est celui de la fontaine du jardin. Si vous l’avez déjà joué, il est dans votre sacoche.'}, {t: 'Un grand livre siffle grave, un petit siffle aigu. Deux livres de la même taille sifflent pareil : les taches sur leurs côtés disent qui vivait à côté de qui.'}],
    guide(C, lu) { const t = A_(C), {et} = C, h = main(C); if (t.occ || C.N.faites.bibliotheque) return null; if (!h && !lu('mob-cahier')) return {p: ['mob-cahier'], t: 'Lisez le cahier de garde', r: 30}; if (!h && !C.a('ronde')) return {va: 'premier', t: 'Leur air s’apprend au jardin, à la fontaine', r: 28}; const i = et.o.findIndex((b, k) => b !== k); if (i < 0) return h ? {p: ['mob-porte-livres'], t: 'Reposez-le', r: 2} : {p: ['mob-chouette'], t: 'L’air est juste : touchez la chouette', r: 1}; const r = 2 + 2 * et.o.filter((b, k) => b !== k).length; return !h ? {p: [t.L[i].n], t: 'Prenez ce livre', r} : h.i === i ? {p: [t.L[et.o[i]].n], t: 'Sa place est ici', r: r - 1} : {p: ['mob-porte-livres'], t: 'Reposez-le', r: r + 1}; },
  },
  classe: {
    qui: 'Jean', merci: 'Personne n’a rien vu. Merci.',
    but: '« J’ai ramassé les ardoises de la dictée, et je les ai reposées n’importe où. Mes élèves vont revenir : chacun doit retrouver la sienne, à sa place. Je compte sur toi, apprenti. Et sur ta discrétion. »\nJean',
    etapes: (C, lu) => [['Trouver à qui est chaque ardoise'], ['Trouver où chacun est assis'], ['Poser les six ardoises sur les bonnes tables'], ['Agiter la clochette du bureau']],
    gain: 'la bougie de la salle de classe',
    cles: () => ['ardoise-0', 'ardoise-1', 'ardoise-2', 'ardoise-3', 'ardoise-4', 'ardoise-5', 'clochette'],
    indices: [{t: 'Chaque mot aux parents, près de la porte, décrit une façon d’écrire. Comparez avec les six ardoises : vous saurez à qui est chacune.'}, {t: 'Le plan, sur le bureau, dit où chacun est assis. Mais il est dessiné depuis l’estrade : pour vous, la gauche et la droite sont échangées.'}],
    guide(C, lu, D) { const t = A_(C), {et} = C, h = main(C); if (t.occ || C.N.faites.classe) return null; if (!h) for (const [i, [n, d]] of [['mots', 'Lisez les mots aux parents'], ['plan', 'Regardez la feuille du bureau'], ['tableau', 'Lisez le tableau noir']].entries()) if (!lu(n)) return {p: [n], t: d, r: 30 - i}; const J = D.CLA9.juste, L = [0, 1, 2, 3, 4, 5].filter(i => et.o[i] !== J[i]), i = h && L.includes(h.i) ? h.i : L[0]; if (i == null) return h ? {p: ['table-' + et.o[h.i]], t: 'Reposez-la à sa place', r: 2} : {p: ['clochette'], t: 'Chacun a la sienne : agitez la clochette', r: 1}; const r = 3 + 2 * L.length; return !h ? {p: ['ardoise-' + i], t: 'Prenez cette ardoise', r} : h.i === i ? {p: ['table-' + J[i]], t: 'Sa place est ici', r: r - 1} : {p: ['table-' + et.o[h.i]], t: 'Celle-ci est déjà bien : reposez-la', r: r + 1}; },
  },
  bureau: {
    qui: 'Karine', merci: 'Des mains patientes, en effet.',
    but: '« Il y a un coffret à secrets sur mon bureau. Il n’a pas de serrure : il s’ouvre par des gestes, faits dans le bon ordre. Firmin dit que tu as des mains patientes. Voyons cela. »\nKarine',
    etapes: (C, lu) => [['Trouver et lire les cinq lettres', [0, 1, 2, 3, 4].every(i => lu('mob-lettre-' + i))], ['Pousser les bonnes baguettes, dans le bon ordre'], ['Appuyer sur la rosace']],
    gain: 'la bougie du bureau, et ce que cache le coffret',
    cles: () => ['mob-coffret', 'mob-lettre-0', 'mob-lettre-1', 'mob-lettre-2', 'mob-lettre-3', 'mob-lettre-4'],
    indices: [{t: 'Quatre lettres viennent du menuisier, une par saison. La première parle de l’automne. Leur ordre est celui des gestes.'}, {t: 'Chaque lettre a un cachet de cire. Son signe dit quelle baguette ; la cire a coulé du côté où il faut la pousser.'}],
    guide(C, lu, D) { const t = A_(C), {et} = C, B = D.BUR9; if (t.occ || C.N.faites.bureau) return null; for (let i = 0; i < 5; i++) if (!lu('mob-lettre-' + i)) return {p: ['mob-lettre-' + i], t: i ? 'Une autre lettre, ici' : 'Lisez cette lettre', r: 30 - i}; if (et.o.some((q, i) => q.join() !== (B.juste[i] || []).join())) return {p: ['mob-bouton'], t: 'La rosace remet tout en place', r: 16}; const q = B.juste[et.o.length]; if (!q) return {p: ['mob-bouton'], t: 'Et maintenant, la rosace', r: 1}; const p = t.L[q[0]], v = t.versMoi(C, Math.atan2(p.nl.x, p.nl.z)), e = Math.abs(Math.round((v - t.th) / (Math.PI / 2)) % 4), r = 10 - 2 * et.o.length; return e ? {p: ['mob-coffret'], t: 'Tournez le coffret : on cherche ' + ['la lune', 'la cloche', 'le poisson', 'la clé'][q[0]], r: r + 1} : {p: [p.n], t: ['La lune, vers la gauche', 'La cloche, vers le haut', 'Le poisson, vers la droite', 'La clé, vers le bas'][q[0]], r}; },
  },
};

/* la lettre de Firmin : elle dit, une fois pour toutes, ce qui s'est passé et jusqu'où l'on va */
export const LETTRE9 = {titre: 'Un mot de Firmin', texte: 'Te voilà donc, toi qu’on m’envoie comme apprenti. Je m’appelle Firmin, et j’allume les bougies du château. À partir de ce soir, je te prends sous mon aile.\n\nUn courant d’air a soufflé toutes mes flammes, et la grande horloge ne sonne plus. Dans chaque pièce, quelqu’un t’appellera. Le métier, c’est cela : quand on t’appelle, tu y vas.\n\nRends service à chacun, et les bougies se rallumeront. Ensuite, viens me retrouver dans le hall. Il restera la dernière.\n\nFirmin'};
