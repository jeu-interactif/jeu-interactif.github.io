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

const lune = (x, r) => { x.beginPath(); x.arc(0, 0, r * .86, .9, 5.38); x.arc(r * .42, 0, r * .62, 4.55, 1.73, true); x.closePath(); x.stroke(); };
/* une vieille clé du tableau de Firmin, pendue par son anneau : quatre anneaux, et trois dents (L longue, S courte) de la tige vers le bout ; e : sa taille */
const ANNEAU = {
  rond: (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.moveTo(-r, 0); x.lineTo(r, 0); x.moveTo(0, -r); x.lineTo(0, r); x.stroke(); },
  trefle: (x, r) => { for (const [a, b] of [[-.66, 0], [0, -.66], [0, .66]]) { x.beginPath(); x.arc(a * r, b * r, r * .56, 0, 7); x.stroke(); } },
  coeur: (x, r) => { x.save(); x.rotate(-M.PI / 2); x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.2832; x.lineTo(r * 1.18 * M.sin(t) ** 3, -r * .072 * (13 * M.cos(t) - 5 * M.cos(2 * t) - 2 * M.cos(3 * t) - M.cos(4 * t))); } x.closePath(); x.stroke(); x.restore(); },
  losange: (x, r) => { x.beginPath(); x.moveTo(-r * 1.15, 0); x.lineTo(0, -r); x.lineTo(r * 1.15, 0); x.lineTo(0, r); x.closePath(); x.stroke(); x.beginPath(); x.arc(0, 0, r * .36, 0, 7); x.stroke(); },
};
const vieilleCle = (x, X, Y, e, anneau, dents, c = '#8a6a34') => { x.save(); x.translate(X, Y); x.scale(e, e); x.strokeStyle = c; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 12; ANNEAU[anneau]?.(x, 62); x.lineWidth = 15; x.beginPath(); x.moveTo(64, 0); x.lineTo(380, 0); x.stroke(); x.lineWidth = 15; [...dents].forEach((d, i) => { x.beginPath(); x.moveTo(372 - (2 - i) * 46, 0); x.lineTo(372 - (2 - i) * 46, d === 'L' ? 92 : 46); x.stroke(); }); x.restore(); };

/* ------------------------------------------------------------ ce qu'on range dans la sacoche */
let N_ = {et: {}}; export const brancher = N => { N_ = N; }; const cleTenue = () => (N_.et?.comete1?.cle || 'k-rond-LSL').split('-');
export const OBJETS = {
  'cle-flocon': {de: 'passage', nom: 'La clé au flocon', texte: 'Une petite clé de laiton, froide comme la pierre. Trop petite pour une porte. Dans son anneau, quelqu’un a limé un flocon.', court: 'Une petite clé de laiton. Dans son anneau, un flocon.', dessin: cleDessin(flocon), hd: 330},
  'billet-1': {de: 'passage', nom: 'Un bout de papier', texte: '« …et depuis, elle ne dit plus rien. Elle s’est arrêtée un jour où personne n’avait besoin de moi pour voir clair… »\n\nL’écriture de Firmin. Le reste est déchiré.', court: '« …elle s’est arrêtée un jour où personne n’avait besoin de moi pour voir clair… » L’écriture de Firmin ; le reste est déchiré.', main: 1, c: 44},
  'cle-tour': {de: 'comete1', nom: 'Une clé du tableau', texte: 'Une vieille clé de Firmin, décrochée du tableau de la tour. Il ne s’y trompe jamais ; nous, c’est moins sûr.', court: 'Une vieille clé de Firmin, décrochée du tableau de la tour.', dessin: (x, l, h) => { const [, a, d] = cleTenue(); vieilleCle(x, l / 2 - 150, h / 2 - 20, 1, a, d); }, hd: 300},
  'cle-lune': {de: 'grenier', nom: 'La clé à la lune', texte: 'La sœur de celle au flocon : le même laiton, la même main. Dans son anneau, un croissant de lune.', court: 'Une petite clé de laiton. Dans son anneau, un croissant de lune.', dessin: cleDessin(lune), hd: 330},
  'billet-2': {de: 'grenier', nom: 'Un autre bout de papier', texte: '« …ce matin-là, les enfants étaient sortis en laissant leurs moufles au clou, et personne n’a songé à les gronder… »\n\nEncore l’écriture de Firmin.', court: '« …ce matin-là, les enfants étaient sortis en laissant leurs moufles au clou, et personne n’a songé à les gronder… » L’écriture de Firmin.', main: 1, c: 42},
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

/* ------------------------------------------------------------ le grenier : LES OMBRES DU GRENIER (et, deux étages plus bas, le tableau aux clés de Firmin) */
const FLAMME = [4.80, 1.075, 2.33], TOILE = {x: 6.207, z0: 1.80, z1: 2.86, y0: .86, y1: 1.585}, TOURS = ['tour-anneau', 'tour-tige', 'tour-dents'], LA_CLE = 'k-trefle-LLS';
const grenier = {
  titre: 'Les ombres du grenier', objets: 1, avec: ['comete1'],
  indices: [
    {t: 'Firmin dit des greniers : « On y monte ce qu’on ne veut ni jeter ni expliquer. Sous les draps, il n’y a pas que des meubles. »'},
    {t: 'Ces bouts de fer ne ressemblent à rien, et ils le savent. Ce n’est pas eux qu’il faut regarder, c’est ce qu’ils laissent derrière eux.'},
    {t: 'Une clé est d’un seul tenant : l’anneau tient à la tige, la tige tient aux dents. Celle-ci, on ne la trouvera pas ici ; il suffit de savoir à quoi elle ressemble.', dessin(x, l, h) { const y = h * .40; x.strokeStyle = '#4a3527'; x.lineCap = 'round'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60; x.lineTo(70 + 190 * t + 26 * M.sin(t * 17), y + 46 * M.sin(t * 9 + 1) * M.cos(t * 23)); } x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(l * .41, y); x.lineTo(l * .50, y); x.moveTo(l * .475, y - 12); x.lineTo(l * .50, y); x.lineTo(l * .475, y + 12); x.stroke(); vieilleCle(x, l * .60, y, .62, 'rond', 'SL', '#4a3527'); ecrire(x, 'de travers', l * .21, h - 10, 27); ecrire(x, 'd’un seul tenant', l * .77, h - 10, 27); }},
  ],
  reponse: 'La clé dont l’anneau est un trèfle et dont les dents sont longue, longue, courte. Elle pend au tableau de Firmin, au palier de la tour.',
  explication: 'Devant la bougie, chaque fil de fer jette sur la toile un morceau d’ombre. Au bon angle, les trois morceaux se touchent et dessinent une clé. L’étiquette du coffret dit qu’elle « est rentrée avec les autres » : deux étages plus bas, le tableau porte vingt-quatre clés, et une seule a ce trèfle et ces trois dents-là.',
  entrer(C) {
    const {P, et, N, M, THREE, A, X} = C, t = this, fini = !!N.faites.grenier; t.C = C; t.vie = {value: et.feu ? 1 : 0}; t.occ = 0; et.ang ||= [7 + M.floor(M.random() * 6), 20 + M.floor(M.random() * 7), 9 + M.floor(M.random() * 8)];
    /* le drap */
    const d = P.drap, g = d.m.geometry, q = g.attributes.position; t.p0 ||= new WeakMap(); const dm = d.m.material; if (!dm.mini9) { dm.mini9 = 1; const f = dm.onBeforeCompile, k = dm.customProgramCacheKey; dm.onBeforeCompile = z => { f(z); z.fragmentShader = z.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=max(diffuseColor.rgb,vec3(.30,.275,.235));'); }; dm.customProgramCacheKey = () => k() + '-mini'; } if (!t.p0.has(g)) t.p0.set(g, q.array.slice()); t.tirerDrap(C, et.drap ? 1 : 0); Object.assign(d, {geste: et.drap ? null : 'presser', si: () => !et.drap && !t.occ, tape: () => t.oterDrap(C)});
    for (const n of ['table-ombres', 'bougie', ...TOURS, 'coffret', 'coffret-couvercle', 'etiquette']) C.montrer(P[n], !!et.drap);
    /* la bougie, sa flamme, sa lueur */
    if (!A.J.feu9) { const f = X.faces([[FLAMME[0], FLAMME[1] - .030, FLAMME[2], .021, .056]], X.M_FLAMME.clone(), 1), l = X.faces([[FLAMME[0], FLAMME[1], FLAMME[2], .6, .6]], X.M_LUEUR.clone()); for (const m of [f, l]) { m.material.uniforms.t = X.temps; A.J.grp.add(m); } A.J.feu9 = [f, l]; }
    Object.assign(P.bougie, {geste: 'presser', zone: new THREE.Box3(new THREE.Vector3(-.045, 0, -.05), new THREE.Vector3(.045, .39, .05)), si: () => et.drap && !t.occ, tape: () => { et.feu = et.feu ? 0 : 1; C.garder(); C.SON[et.feu ? 'allume' : 'souffle'](); if (et.feu && !C.E.enVR) A.regarder = {yaw: -M.PI / 2 + .05, pitch: -.31, t: 0}; const a = t.vie.value, b = et.feu; C.anime(.5, k => { t.vie.value = a + (b - a) * k; }); }});
    /* les trois fils de fer, et leur ombre sur la toile */
    TOURS.forEach((n, i) => { const p = P[n]; Object.assign(p, {geste: 'tourner', axe: new THREE.Vector3(0, 1, 0), plateau: .11, cran: M.PI / 18, pret: 1, val: et.ang[i] * M.PI / 18, zone: new THREE.Box3(new THREE.Vector3(-.06, 0, -.041), new THREE.Vector3(.06, .47, .041)), si: () => et.drap && !t.occ, montre: q => { q.g.rotation.y = q.val; }, lache: q => { et.ang[i] = ((M.round(q.val / q.cran) % 36) + 36) % 36; C.garder(); }}); p.montre(p); });
    if (!A.J.ombres9) { A.J.ombres9 = []; const TREMBLE = [[0, 0, 0], [.0024, .0012, 0], [-.0024, -.0012, 0]]; TOURS.forEach(n => TREMBLE.forEach((k, j) => { const m = new THREE.Mesh(P[n].m.geometry, t.encre(C, k, j)); m.frustumCulled = false; m.renderOrder = 4; P[n].g.add(m); A.J.ombres9.push(m); })); }
    /* le coffret */
    const co = P['coffret-couvercle'], cs = P['cle-serrure']; t.ouvrirA = k => { co.g.rotation.z = -1.95 * k; }; t.ouvrirA(fini || et.ouvert ? 1 : 0); C.montrer(cs, !!(fini || et.ouvert)); cs.geste = null; cs.g.rotation.x = fini || et.ouvert ? M.PI / 2 : 0;
    for (const n of ['coffret', 'coffret-couvercle']) Object.assign(P[n], {geste: 'presser', si: () => et.drap && !et.ouvert && !t.occ, tape: () => t.essayer(C)});
    Object.assign(P.etiquette, {geste: 'presser', large: 1, si: () => et.drap && !t.occ, tape: () => C.lire({titre: 'Une étiquette', main: 1, c: 48, texte: '« La clé est rentrée\navec les autres.\n— F. »'})});
    for (const n of ['cle-lune', 'billet-2']) { const p = P[n]; C.montrer(p, !!et.ouvert && !C.a(n)); Object.assign(p, {appel: !!et.ouvert, geste: 'presser', large: 1, si: () => !!et.ouvert && !t.occ, tape: () => { C.SON[n === 'billet-2' ? 'papier' : 'metal'](); C.versSac(p, () => C.prise(n)); }}); }
  },
  /* l'ombre : chaque point du fil de fer, poussé par la flamme jusque sur la toile ; on n'y garde que le plus sombre */
  encre(C, k, j) { const {THREE} = C; return new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: {L: {value: new THREE.Vector3(...FLAMME)}, D: {value: new THREE.Vector3(0, k[1], k[0])}, c: {value: new THREE.Color(j ? .46 : .17, j ? .35 : .125, j ? .24 : .09)}, vie: this.vie, t: C.X.temps, R: {value: new THREE.Vector4(TOILE.z0, TOILE.z1, TOILE.y0, TOILE.y1)}},
    vertexShader: `uniform vec3 L,D;uniform float t;varying vec2 q;void main(){vec3 P=(modelMatrix*vec4(position,1.)).xyz,l=L+D+vec3(0.,sin(t*9.)*.0006,sin(t*13.+1.)*.0009);vec3 Q=l+(P-l)*((${TOILE.x}-l.x)/max(P.x-l.x,.05));q=Q.zy;gl_Position=projectionMatrix*viewMatrix*vec4(Q,1.);}`,
    fragmentShader: `uniform vec3 c;uniform float vie;uniform vec4 R;varying vec2 q;void main(){if(vie<.03||q.x<R.x||q.x>R.y||q.y<R.z||q.y>R.w)discard;gl_FragColor=vec4(mix(vec3(1.),c,smoothstep(.0,1.,vie)),1.);}`}); },
  lumiere(C) { const v = this.vie?.value || 0; if (v < .02) return null; const T = C.A.T, s = M.sin(T * 9.1) * .5 + M.sin(T * 14.7 + 1) * .3 + M.sin(T * 23 + 2) * .2; (this.lp ||= new C.THREE.Vector3()).set(FLAMME[0], FLAMME[1], FLAMME[2]); return {p: this.lp, i: 3.1 * v * (1 + .035 * s)}; },
  tour(C) { const f = C.A.J?.feu9, v = this.vie.value; if (f) { f[0].visible = f[1].visible = v > .02; f[0].scale.setScalar(1); f[0].material.uniforms.t = f[1].material.uniforms.t = C.X.temps; } for (const m of C.A.J?.ombres9 || []) m.visible = v > .02; },
  /* le drap : il se soulève, glisse de côté, retombe en tas */
  tirerDrap(C, k) { const d = C.P.drap, g = d.m.geometry, q = g.attributes.position, p0 = this.p0.get(g), a = q.array; if (k <= 0) { a.set(p0); } else { let h = 0; for (let i = 1; i < p0.length; i += 3) h = M.max(h, p0[i]); for (let i = 0; i < a.length; i += 3) { const x = p0[i], y = p0[i + 1], z = p0[i + 2], r = M.min(1, M.max(0, k * 1.55 - .55 * (.5 + z / 1.7))), e = r * r * (3 - 2 * r), b = M.sin(e * M.PI), th = M.atan2(z, x), R = M.hypot(x, z) + (h - y) * .9, w = M.min(1, R / 1.3);   /* tombé, il est presque à plat : ce qui pendait s'étale autour, avec de gros plis */
      const fr = .34 * R * (1 + .16 * M.sin(th * 3 + 1.2) + .09 * M.sin(th * 5)), X = fr * M.cos(th + .5 * w) * 1.15, Z = fr * M.sin(th + .5 * w) * .86, pli = M.sin(X * 15 + M.sin(Z * 9) * 1.3) * .5 + M.sin(Z * 13 + M.sin(X * 7 + 2) * 1.5) * .5, Y = .012 + (.055 + .05 * pli) * (1 - w * w * .85) + .012 * M.sin(th * 11 + R * 6) * w + .006 * (h - y);
      a[i] = x + (X - x) * e; a[i + 1] = y + (M.max(.006, Y) - y) * e + b * .34; a[i + 2] = z + (Z + 1.16 - z) * e; } } q.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); d.bo = g.boundingBox; },
  async oterDrap(C) { const {P, et} = C; if (et.drap || this.occ) return; this.occ = 1; C.SON.drap(); for (const n of ['table-ombres', 'bougie', ...TOURS, 'coffret', 'coffret-couvercle', 'etiquette']) C.montrer(P[n], true); await C.anime(1.5, k => this.tirerDrap(C, k)); et.drap = 1; P.drap.geste = null; this.occ = 0; C.garder(); },
  async essayer(C) {
    const {P, et, N} = C, b = N.et.comete1 || {}; if (this.occ || et.ouvert) return; if (!b.cle) { C.SON.bloque(); C.dire('Fermé. La serrure attend une vieille clé.', 2600); return; }
    this.occ = 1; if (b.cle !== LA_CLE) { C.SON.metal(); await C.attendre(.45); C.SON.bloque(); C.dire('La clé entre à moitié, et s’arrête là.', 3000); this.occ = 0; return; }
    b.partie = b.cle; b.cle = null; N.sac = N.sac.filter(n => n !== 'cle-tour'); C.majSac(); await this.ouvrir(C);
  },
  async ouvrir(C) { const {P, et} = C, cs = P['cle-serrure']; this.occ = 1; C.montrer(cs, true); cs.g.rotation.x = 0; C.SON.metal(); await C.anime(.5, k => C.pas(cs, .09 * (1 - k))); C.SON.serrure(); await C.anime(.55, k => { cs.g.rotation.x = M.PI / 2 * k; }); for (const n of ['cle-lune', 'billet-2']) if (!C.a(n)) { C.montrer(P[n], true); P[n].appel = 1; } C.SON.grince(); await C.anime(1.1, k => this.ouvrirA(k)); et.ouvert = 1; this.occ = 0; C.garder(); C.gagner('grenier'); },
  async montrer(C) { const {P, et, N} = C; if (et.ouvert || this.occ) return; C.voir(P['tour-tige']); await C.attendre(1); await this.oterDrap(C); if (!et.feu) { P.bougie.tape(); await C.attendre(.9); } for (const [i, n] of TOURS.entries()) { const p = P[n], a = ((p.val % (2 * M.PI)) + 3 * M.PI) % (2 * M.PI) - M.PI; await C.anime(1.3, k => { p.val = a * (1 - k); p.montre(p); }); et.ang[i] = 0; C.SON.cran(); await C.attendre(.25); } await C.attendre(1.6); const b = N.et.comete1 ||= {}; b.partie = LA_CLE; b.cle = null; N.sac = N.sac.filter(n => n !== 'cle-tour'); C.majSac(); await this.ouvrir(C); },
};
/* le palier de la tour : une clé à la fois ; en prendre une autre remet la première à son clou */
const comete1 = {
  objets: 1,
  lumiere(C) { (this.lp ||= new C.THREE.Vector3()).set(1.95, 1.75, 5.88); return {p: this.lp, i: .62}; },   /* un peu de la lanterne sur le tableau, pour lire les clés */
  entrer(C) { const {P, et} = C, t = this; for (const p of Object.values(P)) { if (p.n === 'tableau-cles') continue; C.montrer(p, et.cle !== p.n && et.partie !== p.n); Object.assign(p, {geste: 'presser', large: 1, si: () => !t.occ && et.cle !== p.n && et.partie !== p.n, tape: () => t.decrocher(C, p)}); } },
  decrocher(C, p) { const {P, et, N} = C; this.occ = 1; C.SON.metal(); const a = P[et.cle]; if (a) { a.g.position.copy(a.pos); C.montrer(a, true); } et.cle = p.n; C.garder(); C.versSac(p, () => { p.g.position.copy(p.pos); this.occ = 0; C.prise('cle-tour', N.vues['cle-tour']); if (N.vues['cle-tour']) C.dire(a ? 'L’autre est retournée à son clou.' : 'Dans la sacoche', 2400); N.vues['cle-tour'] = 1; C.garder(); }); },
};

export const SALLES = {passage, grenier, comete1,
  dehors: {enCours: 1}, moulin: {enCours: 1}, comete2: {enCours: 1}, hall: {enCours: 1}};
