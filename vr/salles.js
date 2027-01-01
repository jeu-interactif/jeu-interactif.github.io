/* LES ÉNIGMES, PIÈCE PAR PIÈCE : ce qui bouge, la règle, les coups de pouce (du plus vague au plus clair, un des trois montre quelque chose), la solution et son explication.
   Une énigme jamais devinée en essayant : le même bruit partout, le verdict quand tout est fait. La pièce ne dit jamais quoi faire. */
const M = Math;
/* une petite flamme dessinée sur le papier, penchée de a (radians) vers la droite */
const flamme = (x, X, Y, h, a) => { x.save(); x.translate(X, Y); x.fillStyle = '#e8d8b0'; x.strokeStyle = '#7c5a34'; x.lineWidth = 2; x.fillRect(-9, 4, 18, h * .7); x.strokeRect(-9, 4, 18, h * .7); x.rotate(a); x.beginPath(); x.moveTo(0, 2); x.bezierCurveTo(-h * .30, -h * .25, -h * .10, -h * .60, 0, -h); x.bezierCurveTo(h * .10, -h * .60, h * .30, -h * .25, 0, 2); const g = x.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, '#e9a13a'); g.addColorStop(.6, '#d9661f'); g.addColorStop(1, '#a93a1c'); x.fillStyle = g; x.fill(); x.restore(); };
const souffle = (x, X, Y, l, n) => { x.strokeStyle = '#6d5133'; x.lineWidth = 3; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = Y + (i - (n - 1) / 2) * 15; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + l * .35, y - 7, X + l * .6, y + 7, X + l, y); x.stroke(); x.beginPath(); x.moveTo(X + l - 9, y - 6); x.lineTo(X + l, y); x.lineTo(X + l - 9, y + 6); x.stroke(); } };
const ecrire = (x, t, X, Y, c, al = 'center') => { x.fillStyle = '#3a2415'; x.textAlign = al; x.textBaseline = 'alphabetic'; x.font = `italic 500 ${c}px "Cormorant Garamond", Georgia, serif`; x.fillText(t, X, Y); };
/* une clé de laiton, à plat ; motif : ce qu'il y a dans son anneau */
const cleDessin = motif => (x, l, h) => { x.save(); x.translate(l / 2, h / 2); x.rotate(-.2); x.strokeStyle = '#8a6a34'; x.lineCap = 'round'; x.lineWidth = 13; x.beginPath(); x.arc(-190, 0, 74, 0, 7); x.stroke(); x.lineWidth = 17; x.beginPath(); x.moveTo(-112, 0); x.lineTo(210, 0); x.stroke(); x.lineWidth = 15; for (const [a, b] of [[206, 62], [172, 44], [138, 70]]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, b); x.stroke(); } x.lineWidth = 24; x.beginPath(); x.moveTo(-96, 0); x.lineTo(-84, 0); x.stroke(); x.translate(-190, 0); x.lineWidth = 5; x.strokeStyle = '#6d5133'; motif(x, 54); x.restore(); };
const flocon = (x, r) => { for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * M.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(r, 0); x.moveTo(r * .78, r * .24); x.lineTo(r * .5, 0); x.lineTo(r * .78, -r * .24); x.stroke(); x.restore(); } };

/* ------------------------------------------------------------ ce qu'on range dans la sacoche */
export const OBJETS = {
  'cle-flocon': {de: 'passage', nom: 'La clé au flocon', texte: 'Une petite clé de laiton, froide comme la pierre. Trop petite pour une porte. Dans son anneau, quelqu’un a limé un flocon.', court: 'Une petite clé de laiton. Dans son anneau, un flocon.', dessin: cleDessin(flocon), hd: 330},
  'billet-1': {de: 'passage', nom: 'Un bout de papier', texte: '« …et depuis, elle ne dit plus rien. Elle s’est arrêtée un jour où personne n’avait besoin de moi pour voir clair… »\n\nL’écriture de Firmin. Le reste est déchiré.', court: '« …elle s’est arrêtée un jour où personne n’avait besoin de moi pour voir clair… » L’écriture de Firmin ; le reste est déchiré.', main: 1, c: 44},
};

/* ------------------------------------------------------------ le passage secret : LA FLAMME QUI PENCHE */
const AIR = {feuille: .35, poisson: .62, cloche: 1, couronne: -.7, plume: -.55}, SUITE = ['feuille', 'poisson', 'cloche'], PIERRES = ['cloche', 'lune', 'cle', 'etoile', 'poisson', 'feuille', 'couronne', 'roue', 'plume'];
const passage = {
  titre: 'La flamme qui penche', objets: 1, bougie: 1,
  indices: [
    {t: 'Firmin dit de ce passage : « Il respire. Ma lanterne fermée n’en sait rien. Une bougie nue, elle, a peur de tout. »'},
    {t: 'Derrière certaines pierres, l’air s’en va ; derrière d’autres, il arrive. La flamme le sait avant nous, si on la tient tout près. Près de la porte, le froid se mêle de tout.'},
    {t: 'Trois flammes, trois appétits. L’inscription parle de la moins gourmande et de la plus gourmande.', dessin(x, l, h) { const y = h * .58, H = h * .42; [[.17, .26], [.5, .68], [.83, 1.22]].forEach(([a, p], i) => { flamme(x, l * a - 30, y, H * (1 - i * .08), p); souffle(x, l * a + 12 + i * 6, y - H * .55, 46, i + 1); ecrire(x, ['elle hésite', 'elle se penche', 'elle se couche'][i], l * a, h - 6, 27); }); }},
  ],
  reponse: 'La feuille, puis le poisson, puis la cloche.',
  explication: 'Derrière ces trois pierres, l’air s’engouffre, et la flamme le suit : à peine pour la feuille, franchement pour le poisson, presque couchée pour la cloche. « La moins gourmande se lève d’abord, la plus gourmande ferme la marche » : on les pousse de la plus faible à la plus forte. La couronne et la plume, elles, soufflent : on les laisse dormir.',
  entrer(C) {
    const {P, et, N} = C, t = this; t.mis = []; t.jugee = 0;
    for (const n of PIERRES) { const p = P['pierre-' + n]; if (!p) continue; C.pas(p, 0); Object.assign(p, {signe: n, geste: 'presser', flamme: 1, enfonce: 0, si: () => !N.faites.passage && !t.jugee, tape: () => t.pousser(C, p)}); }
    Object.assign(P.inscription, {geste: 'presser', tape: () => C.lire({titre: 'Gravé dans la pierre', c: 42, texte: '« Trois d’entre nous\nont soif de lumière.\nDeux la repoussent :\nlaisse-les dormir.\nLa moins gourmande se lève d’abord,\nla plus gourmande ferme la marche. »'})});
    t.tirer(C, N.faites.passage ? 0 : -.27); const ouv = !!N.faites.passage;
    for (const [n, o] of [['cle-flocon', 'cle-flocon'], ['billet-1', 'billet-1']]) { const p = P[n]; C.montrer(p, ouv && !C.a(o)); Object.assign(p, {appel: ouv, geste: 'presser', large: 1, si: () => N.faites.passage, tape: () => { C.SON[n === 'billet-1' ? 'papier' : 'metal'](); C.versSac(p, () => C.prise(o)); }}); }
    if (ouv) for (const n of SUITE) C.pas(P['pierre-' + n], -.05);
  },
  tirer(C, k) { const {P} = C, d = P.tiroir.d; for (const n of ['tiroir', 'cle-flocon', 'billet-1']) P[n].g.position.copy(P[n].pos).addScaledVector(d, k); },
  async pousser(C, p, seul) {
    if (p.enfonce || this.jugee && !seul) return; p.enfonce = 1; this.mis.push(p.signe); C.SON.pierre(); await C.anime(.38, k => C.pas(p, -.05 * k)); if (seul || this.mis.length < 3) return;
    this.jugee = 1; await C.attendre(.75); if (this.mis.every((s, i) => s === SUITE[i])) this.ouvrir(C); else await this.lacherTout(C);
  },
  async lacherTout(C) { const L = this.mis.map(s => C.P['pierre-' + s]); C.SON.revient(); await C.anime(.8, k => L.forEach(p => C.pas(p, -.05 * (1 - k)))); L.forEach(p => { p.enfonce = 0; }); this.mis = []; this.jugee = 0; },
  async ouvrir(C) { const {P} = C; for (const n of ['cle-flocon', 'billet-1']) if (!C.a(n)) C.montrer(P[n], true); C.B.vers = P.tiroir; C.SON.tiroir(); C.apres(.5, () => C.voir(P.tiroir)); await C.anime(2.1, k => this.tirer(C, -.27 * (1 - k))); for (const n of ['cle-flocon', 'billet-1']) P[n].appel = 1; C.gagner('passage'); },
  async montrer(C) { const {P, N} = C; if (N.faites.passage) return; if (this.mis.length) await this.lacherTout(C); this.jugee = 1; for (const s of SUITE) { const p = P['pierre-' + s]; C.B.vers = p; C.voir(p); await C.attendre(1.5); await this.pousser(C, p, 1); await C.attendre(.5); } C.voir(P.tiroir); await C.attendre(.6); this.ouvrir(C); },
  air(bo, pen, A) {   /* où l'air s'en va, où il arrive : la flamme suit ; rend la force la plus grande */
    let m = 0; const add = (x, y, z, f) => { const dx = x - bo.x, dy = y - bo.y, dz = z - bo.z, d = M.hypot(dx, dy, dz) || 1, t = M.min(1, M.max(0, (.62 - d) / .44)), k = f * t * t * (3 - 2 * t), g = M.sign(k) * M.pow(M.abs(k), 1.6) * 1.35; pen.x += dx / d * g; pen.y += dy / d * g * .3; pen.z += dz / d * g; if (M.abs(k) > M.abs(m)) m = k; };
    for (const n in AIR) { const p = A.P['pierre-' + n]; if (p && !p.enfonce) add(p.pos.x + p.d.x * .03, p.pos.y, p.pos.z + p.d.z * .03, AIR[n]); } add(1.5, 1.1, 6.05, -.5); return m;
  },
};

export const SALLES = {passage,
  grenier: {enCours: 1}, dehors: {enCours: 1}, moulin: {enCours: 1}, comete2: {enCours: 1}, hall: {enCours: 1}};
