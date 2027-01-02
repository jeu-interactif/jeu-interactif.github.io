/* LA CHALEUR, ET LE TEMPS QU'IL FAIT (02/01/2027, Luc : « Pour le puits, on voit les traces en hiver et on peut bouger les anneaux en été. Il faudrait un coup de baguette magique avec la leçon quelque part pour faire du feu ou de la chaleur, par exemple dans la serre, une plante qui produit beaucoup de chaleur »).
   Une énigme n'envoie plus jamais changer la saison dans le livre : chaque temps vient d'une CHOSE du monde. La boule à neige du puits fait neiger ; l'anneau du cadran solaire fait la nuit et le jour ; les baromètres du moulin et de la tour font l'orage et le ciel clair ; et le sort de chaleur, appris dans la serre, fond la glace.
   ANNEXES : des choses posées dans un lieu sans y être une énigme (annexe : le lieu où elles sont). Elles ne changent ni le titre, ni le compte, ni l'énigme en cours. */
import { SALLES, OBJETS, OUTILS9, PUITS } from './salles.js?v=40';
const M = Math, {ligne9, ENCRE9, BRUN9} = OUTILS9, RAD = M.PI / 180, TOUT = 6 * M.PI;
const dors = ms => new Promise(f => setTimeout(f, ms));

/* ------------------------------------------------------------ la leçon, deux pages : des faits vrais (gouet tacheté, chou puant d'Amérique), une coupe légendée ; puis le sort, sa figure et son tableau */
const spirale = (x, r0, r1, n, f) => { const N = n * 40; for (let i = 0; i <= N; i++) { const a = -M.PI / 2 + i / 40 * 2 * M.PI, r = r0 + (r1 - r0) * i / N; f(r * M.cos(a), r * M.sin(a), i, N, a); } };
const PLANTE9 = (x, l, h, X) => {
  x.lineCap = x.lineJoin = 'round'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; let y = 30;
  for (const [t, d] of [['1. Le fait', 'Presque toutes les plantes ont la température de l’air. Quelques-unes se chauffent. L’une d’elles pousse sous la neige, et la fait fondre autour d’elle.'], ['2. Comment', 'Le cœur de la fleur brûle l’amidon de la racine avec l’oxygène de l’air. Il en sort de la chaleur, sans flamme.']]) { x.fillStyle = X.ROUGE; x.font = `600 31px ${X.TITRE}`; x.fillText(t, 4, y); x.fillStyle = ENCRE9; x.font = `600 39px ${X.POL}`; y = ligne9(x, d, 4, y + 42, l - 8, 41) + 14; }
  /* la coupe de la fleur : le cornet ouvert, la massue, la chambre et ses petites fleurs */
  const H = h - y - 4, k = H / 330, cx = 168; x.save(); x.translate(cx, h - 4); x.scale(k, k); x.strokeStyle = BRUN9; x.lineWidth = 3.4;
  x.beginPath(); x.moveTo(-13, 0); x.bezierCurveTo(-60, -22, -62, -84, -24, -112); x.bezierCurveTo(-44, -170, -96, -222, -30, -322); x.bezierCurveTo(18, -286, 52, -236, 46, -184); x.bezierCurveTo(44, -150, 32, -128, 24, -112); x.bezierCurveTo(62, -84, 60, -22, 13, 0); x.closePath(); x.fillStyle = 'rgba(150,170,112,.42)'; x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-5, -4); x.lineTo(-5, -112); x.bezierCurveTo(-17, -140, -15, -214, 0, -226); x.bezierCurveTo(15, -214, 17, -140, 5, -112); x.lineTo(5, -4); x.closePath(); x.fillStyle = '#8a4a4e'; x.fill(); x.stroke();
  x.fillStyle = '#d8c48a'; x.lineWidth = 1.6; for (const [r, n, c] of [[-26, 5, '#d8c48a'], [-42, 5, '#d8c48a'], [-70, 4, '#b9744e'], [-84, 4, '#b9744e']]) for (let i = 0; i < n; i++) { x.fillStyle = c; x.beginPath(); x.arc((i - (n - 1) / 2) * 8.4, r, 5, 0, 7); x.fill(); x.stroke(); }
  x.strokeStyle = '#a8431f'; x.lineWidth = 4; for (const [a, b] of [[-30, -240], [0, -250], [28, -240]]) { x.beginPath(); for (let i = 0; i <= 12; i++) x[i ? 'lineTo' : 'moveTo'](a + 6 * M.sin(i * .9), b - i * 4.6); x.stroke(); } x.restore();
  x.fillStyle = ENCRE9; x.lineWidth = 2.4; const P = (a, b) => [cx + a * k, h - 4 + b * k]; for (const [[a, b], t, s] of [[P(26, -262), 'le cornet', 'il s’ouvre, l’odeur sort'], [P(8, -176), 'la massue', 'elle chauffe : 15 degrés de plus que l’air'], [P(44, -56), 'la chambre', 'les fleurs, et les mouches au chaud']]) { x.strokeStyle = BRUN9; x.beginPath(); x.arc(a, b, 4.5, 0, 7); x.moveTo(a + 5, b); x.lineTo(286, b); x.stroke(); x.font = `600 36px ${X.POL}`; x.fillText(t, 298, b + 2); x.font = `500 31px ${X.POL}`; x.fillText(s, 298, b + 33); }
};
const SORT9 = (x, l, h, X) => {
  x.lineCap = x.lineJoin = 'round'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; let y = 30;
  for (const [t, d] of [['1. Le principe', 'La baguette ne fait pas de feu. Elle réveille la chaleur d’une chose, comme la plante réveille la sienne.'], ['2. Le geste', 'Trois tours autour de la chose, toujours du même côté. Un tour dans l’autre sens défait le tour d’avant.']]) { x.fillStyle = X.ROUGE; x.font = `600 31px ${X.TITRE}`; x.fillText(t, 4, y); x.fillStyle = ENCRE9; x.font = `600 39px ${X.POL}`; y = ligne9(x, d, 4, y + 42, l - 8, 41) + 14; }
  const H = h - y; GESTE9(x, 176, y + H / 2, M.min(150, H / 2 - 8));
  const x0 = 380, L = l - x0, e = M.min(74, (H - 46) / 3), y0 = y + (H - 46 - 3 * e) / 2 + 34; x.fillStyle = X.ROUGE; x.font = `600 27px ${X.TITRE}`; x.textAlign = 'left'; x.fillText('Ce que fait la chaleur', x0 + 6, y0 - 12); x.strokeStyle = BRUN9;
  [['La glace', 'fond à 0 degré'], ['La cire', 'coule vers 60'], ['L’eau', 'bout à 100']].forEach(([a, b], i) => { const v = y0 + i * e; x.lineWidth = i ? 1.6 : 3.4; x.beginPath(); x.moveTo(x0, v); x.lineTo(l, v); x.stroke(); x.fillStyle = ENCRE9; x.font = `600 36px ${X.POL}`; x.fillText(a, x0 + 8, v + e / 2 + 12); x.font = `500 33px ${X.POL}`; x.fillText(b, x0 + 158, v + e / 2 + 12); }); x.lineWidth = 3.4; x.beginPath(); x.moveTo(x0, y0 + 3 * e); x.lineTo(l, y0 + 3 * e); x.stroke(); x.lineWidth = 1.6; x.beginPath(); x.moveTo(x0 + 146, y0); x.lineTo(x0 + 146, y0 + 3 * e); x.stroke();
};
/* la figure du geste : une chose prise dans la glace, la baguette, et les trois tours qui se resserrent */
const GESTE9 = (x, X0, Y0, R) => {
  x.save(); x.translate(X0, Y0); const s = R / 150; x.scale(s, s); x.lineJoin = x.lineCap = 'round';
  x.fillStyle = 'rgba(150,180,200,.55)'; x.strokeStyle = BRUN9; x.lineWidth = 3; x.beginPath(); [[-26, 14], [-20, -20], [4, -30], [27, -14], [25, 16], [2, 29]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill(); x.stroke(); x.lineWidth = 1.8; x.beginPath(); x.moveTo(-20, -20); x.lineTo(-2, -4); x.lineTo(4, -30); x.moveTo(-2, -4); x.lineTo(2, 29); x.moveTo(-2, -4); x.lineTo(27, -14); x.stroke();
  x.strokeStyle = '#a8431f'; x.lineWidth = 6; x.beginPath(); spirale(x, 138, 50, 3, (a, b, i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke();
  const fl = (r, a) => { const p = [r * M.cos(a), r * M.sin(a)]; x.save(); x.translate(...p); x.rotate(a + M.PI / 2); x.fillStyle = '#a8431f'; x.beginPath(); x.moveTo(17, 0); x.lineTo(-8, -12); x.lineTo(-8, 12); x.closePath(); x.fill(); x.restore(); }; fl(138 - 88 / 3 * .24, -.1); fl(138 - 88 / 3 * 1.24, -.1); fl(50, -M.PI / 2 - .12);
  x.fillStyle = '#5b3a22'; x.save(); x.translate(0, -138); x.rotate(-.62); x.beginPath(); x.moveTo(-3, 0); x.lineTo(3, 0); x.lineTo(6, -78); x.lineTo(-6, -78); x.closePath(); x.fill(); x.restore(); x.fillStyle = '#e0902c'; x.beginPath(); x.arc(0, -138, 8, 0, 7); x.fill();
  x.restore();
};
const lireLecon = C => new Promise(f => C.lire({libre: 1, titre: 'Les plantes qui se chauffent', hd: 750, dessin: PLANTE9, texte: '', pied: 'tourner la page'}, () => setTimeout(() => C.lire({libre: 1, titre: 'Le sort de chaleur', hd: 750, dessin: SORT9, texte: ''}, f), 50)));
OBJETS.chaleur = {photo: 'papier-4', de: 'chaleur', nom: 'Le sort de chaleur', dessous: 'Trois tours de baguette autour de la chose, toujours du même côté.', texte: 'Trois tours de baguette autour de la chose, toujours du même côté.\nLa glace fond, la chaleur se réveille.', court: 'Trois tours de baguette autour de la chose, toujours du même côté.', mot: 'Vous savez faire de la chaleur', main: 1, hd: 400, dessin: (x, l, h) => GESTE9(x, l / 2, h / 2, M.min(l, h) * .46), sur: (x, l, h) => GESTE9(x, 0, 0, M.min(l, h) * .40)};

/* ------------------------------------------------------------ le sort : trois tours autour d'une chose ; des braises suivent la baguette, et la spirale s'allume à mesure ; puis la vapeur */
export function creerChaleur(C, S) {
  const {THREE, X, A, E, G, SON} = C, V = (...a) => new THREE.Vector3(...a), borne = C.borne, NS = 60, NT = 46, NV = 56;
  const nuage = (n, frag, o) => { const g = new THREE.InstancedBufferGeometry(), ou = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3), t2 = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); ou.setUsage(THREE.DynamicDrawUsage); t2.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('ou', ou); g.setAttribute('t2', t2); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {c: {value: V(1, 1, 1)}}, transparent: true, depthWrite: false, ...o, vertexShader: 'attribute vec3 ou,t2;varying vec2 u;varying vec2 k;void main(){u=uv*2.-1.;k=t2.yz;vec4 v=modelViewMatrix*vec4(ou,1.);v.xy+=position.xy*t2.x;gl_Position=projectionMatrix*v;}', fragmentShader: frag})); m.frustumCulled = false; m.visible = false;
    return {m, n: 0, zero() { this.n = 0; }, met(x, y, z, t, a, b = 0) { if (this.n >= n) return; const i = this.n++; ou.setXYZ(i, x, y, z); t2.setXYZ(i, t, a, b); }, fin() { g.instanceCount = this.n; m.visible = this.n > 0; if (this.n) ou.needsUpdate = t2.needsUpdate = true; }}; };
  const BR = nuage(NS + NT, 'varying vec2 u,k;void main(){float r=length(u),f=pow(max(0.,1.-r),1.5);gl_FragColor=vec4(mix(vec3(.90,.24,.03),vec3(1.,.90,.56),smoothstep(.22,.72,f)),min(1.,f*2.6)*k.x);}', {depthTest: false}), VA = nuage(NV, 'uniform vec3 c;varying vec2 u,k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float r=length(u),f=smoothstep(1.,.1,r)*(.45+.75*b(u*2.1+k.y));gl_FragColor=vec4(c*(.86+.14*b(u*3.+k.y+9.)),f*k.x);}', {});
  BR.m.renderOrder = 66; VA.m.renderOrder = 7; S.add(BR.m, VA.m);
  let T = null, T_R = .17, elan = 0, TR = [], PU = [], ser = 1; const CL = {ete: .97, neige: 1, orage: .72, nuit: .46};
  /* des bouffées de vapeur : d'où elles partent, combien, jusqu'où elles montent */
  const vapeur = (q, n = 6, o = {}) => { for (let i = 0; i < n; i++) PU.push({x: q.x + (M.random() - .5) * (o.l ?? .06), y: q.y + (M.random() - .5) * (o.e ?? .03), z: q.z + (M.random() - .5) * (o.l ?? .06), t: -i * (o.pas ?? .09), d: (o.d ?? 2) * (.8 + .5 * M.random()), h: (o.h ?? .34) * (.7 + .6 * M.random()), r: (o.r ?? .05), a: o.a ?? .5, s: ser++ * 3.7, v: (M.random() - .5) * .08}); if (PU.length > NV) PU.splice(0, PU.length - NV); };
  /* p.sort9 : {ou : le milieu de la figure, r : son rayon, av : de combien elle vient vers nous, si : on peut la chauffer, su : on sait le faire, froid : ce qui arrive quand on la touche sans savoir, fin : ce que fait la chaleur} */
  const chaud = (p, o) => { p.sort9 = o; p.val = 0; p.s9 = 0; p.tard = 0; p.va = 0; p.fini = 0; Object.assign(p, {montre: null, pendant: null, lache: null, quand: null, si: () => o.si() && !p.fini, tape: () => o.su() ? unTour(p) : o.froid()}); regle(p); };
  const regle = p => { const s = p.sort9, a = s.su(); p.geste = a ? 'tourner' : 'presser'; p.mot9 = a ? 'Réchauffer' : undefined; p.axe ||= V(0, 1, 0); };
  const plan = p => { const o = p.sort9, c = (o.ou ? o.ou() : p.pos).clone(), a = X.tete().clone().sub(c).normalize(), u = V(0, 1, 0).cross(a).normalize(), v = a.clone().cross(u); return {p, c: c.addScaledVector(a, o.av ?? .16), a, u, v, r: o.r || .17, a0: null, k: 1}; };
  const point = (x, y) => T.c.clone().addScaledVector(T.u, x).addScaledVector(T.v, y), rayon = k => T.r * (1.12 - .62 * k);
  function avancer(p, d, c) { const o = p.val; p.val = borne(o + d, -TOUT, TOUT); const s = M.floor(M.abs(p.val) / TOUT * NS); if (s !== p.s9) { if (s > p.s9) { c?.vib?.(.14 + .30 * s / NS, 12); if (s && s % 20 === 0) C.cloche([392, 523.3, 659.3][s / 20 - 1], 1.1, .09); } p.s9 = s; } elan = M.min(1, elan + M.abs(d) * .30); if (M.abs(p.val) > TOUT - .05 && !p.fini) finir(p); }
  function tenir(c, t) {   /* la baguette (ou le doigt) tourne autour de la chose */
    const p = t.p; if (p.fini) return; if (T?.p !== p) T = plan(p); T_R = T.r; let q; if (t.pres) q = c.main.clone().addScaledVector(c.d, .25); else { const k = c.d.dot(T.a); if (k > -.1) return; q = c.o.clone().addScaledVector(c.d, T.c.clone().sub(c.o).dot(T.a) / k); }
    q.sub(T.c); let x = q.dot(T.u), y = q.dot(T.v), l = M.hypot(x, y); const lm = T.r * 2.6; if (l > lm) { x *= lm / l; y *= lm / l; l = lm; } p.tard = A.T + 2.2; const g = point(x, y); if (!TR.length || g.distanceTo(TR.at(-1).q) > .010) TR.push({q: g, t: 0, s: .8 + .5 * M.random()});
    if (l < T.r * .18) { t.a9 = null; return; } const a = M.atan2(y, x); T.a0 ??= a; if (t.a9 != null) { let d = a - t.a9; d -= M.round(d / (2 * M.PI)) * 2 * M.PI; if (M.abs(d) < 1.7) { t.bouge += M.abs(d); avancer(p, d, c); } } t.a9 = a;
  }
  async function unTour(p, duree = .85) { if (p.va || p.fini) return; p.va = 1; if (T?.p !== p) T = plan(p); T.a0 ??= M.PI / 2; const s = M.sign(p.val) || -1; let k0 = 0; p.tard = A.T + 9; await C.anime(duree, k => { if (p.fini || T?.p !== p) return; avancer(p, s * 2 * M.PI * (k - k0) * 1.002); k0 = k; if (!T) return; const r = rayon(M.abs(p.val) / TOUT), a = T.a0 + p.val; TR.push({q: point(r * M.cos(a), r * M.sin(a)), t: 0, s: 1}); }); p.va = 0; p.tard = A.T + 3.2; }
  async function finir(p) { p.fini = 1; if (A.tenu?.p === p) A.tenu = null; const Z = T, P = A.P; SON.allume(); C.son(1.1, (t, b) => (M.sin(t * (150 + 190 * t) * 6.28) * .35 + b * .22) * M.sin(M.min(1, t / 1.1) * M.PI), {f: 900, v: .6}); await C.anime(.55, k => { if (Z) Z.k = 1 - k; }); if (T === Z) T = null; TR = []; p.val = 0; p.s9 = 0; if (A.P !== P) return; p.sort9.fin(); p.fini = 0; }
  const auto = async p => { for (let i = 0; i < 3 && !p.fini; i++) await unTour(p, .8); await dors(900); };   /* pour « Montrer la réponse » */
  function tour(dt) {
    let t9 = null; for (const n in A.P) { const p = A.P[n]; if (!p.sort9) continue; if (A.tenu?.p !== p) regle(p); else t9 = p; if (p.val && A.tenu?.p !== p && !p.va && !p.fini && A.T > p.tard) { if (!p.perd && M.abs(p.val) > 2) { p.perd = 1; C.dire('La chaleur retombe', 3200, 'Trois tours de suite, du même côté.'); } p.val *= M.exp(-dt * 3.2); if (M.abs(p.val) < .05) { p.val = 0; p.perd = 0; if (T?.p === p) T = null; } p.s9 = M.floor(M.abs(p.val) / TOUT * NS); } }
    elan = M.max(0, elan - dt * 1.6); if (elan > 0 || tour.b) { C.coule('sort', elan * .22, 380 + 1000 * elan); tour.b = elan > 0; }
    BR.zero(); if (T && T.a0 != null) { const k = M.abs(T.p.fini ? TOUT : T.p.val) / TOUT, s = M.sign(T.p.val) || 1, n = T.p.fini ? NS : k * NS; T.s = T.p.fini ? T.s || s : s; for (let i = 0; i < n; i++) { const a = T.a0 + T.s * i / (NS / 3) * 2 * M.PI, r = rayon(i / NS) * T.k, q = point(r * M.cos(a), r * M.sin(a)), f = .75 + .25 * M.sin(A.T * 9 + i * 1.7); BR.met(q.x, q.y, q.z, (T.r * .27 + .008) * f * (.5 + .5 * T.k), M.min(1, n - i)); } }
    for (const b of TR) { b.t += dt; const k = b.t / .7; if (k < 1) BR.met(b.q.x, b.q.y + .03 * k, b.q.z, (T_R * .30 + .012) * b.s * (1 - .6 * k), 1 - k); } TR = TR.filter(b => b.t < .7); if (TR.length > NT) TR.splice(0, TR.length - NT); BR.fin();
    VA.zero(); const cl = A.lieu === 'dehors' ? CL[G.saison] ?? .9 : .84; VA.m.material.uniforms.c.value.set(cl, cl * 1.005, cl * 1.02); for (const q of PU) { q.t += dt; const k = q.t / q.d; if (k <= 0 || k >= 1) continue; VA.met(q.x + q.v * k + .012 * M.sin(q.t * 2.3 + q.s), q.y + q.h * k ** .8, q.z + .012 * M.cos(q.t * 1.9 + q.s), q.r * (1 + 2.6 * k), q.a * M.sin(M.PI * k ** .6) * (1 - .3 * k), q.s); } PU = PU.filter(q => q.t < q.d); VA.fin();
  }
  /* changer le temps par la chose d'ici (pour « Montrer la réponse ») */
  const temps = async s => { const k = Object.keys(ANNEXES).find(k => ANNEXES[k].annexe === A.lieu && ANNEXES[k].faire9); if (k) await ANNEXES[k].faire9(C, s); };
  /* le jardin a changé de temps : on attend qu'il soit là (P : ses objets d'avant) */
  const attend = async (s, P) => { for (let i = 0; i < 150; i++) { if (G.saison === s && A.P !== P && A.lieu === 'dehors' && !E.occupe && Object.keys(A.P).length) { await dors(900); return true; } await dors(100); } return false; };
  return {chaud, tenir, tour, vapeur, auto, temps, attend, dehors: (s, a, b) => tempsDehors(C, s, a, b), zero: () => { T = null; TR = []; PU = []; elan = 0; }};
}

/* ------------------------------------------------------------ la serre : la fleur qui se chauffe (le cornet roulé, fermé ; ouvert, il fume), et le livre */
/* x = l'est, y = la hauteur, z = le sud */
const lerp = (v, a, b) => { if (v <= a[0]) return b[0]; for (let i = 1; i < a.length; i++) if (v <= a[i]) return b[i - 1] + (b[i] - b[i - 1]) * (v - a[i - 1]) / (a[i] - a[i - 1]); return b.at(-1); };
const fleur = {
  annexe: 'serre', partage: 'arum', objets: 1,
  vif(p, X) { const T = X.THREE; return {ciel: new T.Color(.44, .44, .41), sol: new T.Color(.19, .17, .13), feu: new T.Color(.42, .35, .24), vers: new T.Vector3(.8, .55, -.25).normalize(), fond: new T.Vector4(1e4, 0, 1e4, 0), eau: new T.Vector2(-99, 0), lisse: 1}; },
  entrer(C) {
    const {P, N, THREE, A} = C, t = this, e = N.et.chaleur ||= {}, V = (...a) => new THREE.Vector3(...a), B3 = (a, b, c, d, f, g) => new THREE.Box3(V(a, b, c), V(d, f, g)); if (!P.cornet) return; t.va = 0; t.k = -1; t.fume = 0; t.q = 0;
    if (!A.J.cornet9) { const g = P.cornet.m.geometry, a = g.attributes.position, n = a.count, o = A.J.cornet9 = {g, n, v: new Float32Array(n), a: new Float32Array(n), e: new Float32Array(n), z: new Float32Array(n), b: Float32Array.from(a.array)};
      for (let i = 0; i < n; i++) { const x = o.b[i * 3], h = o.b[i * 3 + 1], z = o.b[i * 3 + 2]; let v = M.max(0, M.min(1, h / .3)); for (let k = 0; k < 6; k++) v = M.max(0, M.min(1, v - (.300 * v + .010 * M.sin(v * 3.1) - h) / (.300 + .031 * M.cos(v * 3.1)))); const c = t.axe(v); o.v[i] = v; o.a[i] = M.atan2(z, c - x); o.e[i] = M.hypot(z, c - x) - t.ray(v); } }   /* chaque point : sa hauteur, son angle autour de la massue, son écart à la lame */
    t.forme(C, 0);
    const p = P.arum; C.CHA.chaud(p, {ou: () => V(1.05, 1.06, 1.55), r: .17, av: .15, si: () => !t.va, su: () => !!e.lu || C.a('chaleur'), froid: () => t.respirer(C), fin: () => t.ouvrir(C)}); Object.assign(p, {zone: B3(-.16, -.13, -.17, .17, .32, .17), ecart: .80, recul: 1.0, mire: V(1.05, 1.0, 1.55)});
    for (const n of ['sellette', 'massue', 'cornet']) P[n].geste = null;
    Object.assign(P['livre-arum'], {geste: 'presser', mot9: 'Lire', ecart: .62, recul: .78, penche: .10, zone: B3(-.09, -.05, -.16, .10, .07, .16), si: () => !t.va, tape: async () => { const Q = A.P; await lireLecon(C); if (!e.lu) { e.lu = 1; C.garder(); } if (A.P === Q && !C.a('chaleur')) { C.dire('À vous d’essayer, sur elle', 5200, E9(C) ? 'Serrez la gâchette, et tracez trois tours autour de la fleur.' : 'Tenez le doigt appuyé, et tracez trois tours autour de la fleur.'); C.voir(P.arum); } }});
  },
  ray: v => lerp(v, [0, .05, .13, .21, .28, .36, .50, .66, .80, .92, 1], [.011, .024, .030, .027, .0195, .0215, .038, .050, .046, .026, .0015]), tour9: v => lerp(v, [0, .26, .34, .46, .62, .80, .92, 1], [1.10, 1.06, .96, .74, .60, .50, .42, .25]) * M.PI, axe: v => { const s = M.max(0, M.min(1, (v - .30) / .7)); return .026 * s ** 2.2 - .012 * s; },
  forme(C, k) {   /* k : 0 roulé serré, 1 grand ouvert ; la lame se déroule en tournant */
    const o = C.A.J.cornet9; if (!o || M.abs(k - this.k) < 1e-4) return; this.k = k; const a = o.g.attributes.position, q = a.array;
    for (let i = 0; i < o.n; i++) { const v = o.v[i], w = M.max(0, M.min(1, (v - .30) / .12)) * (1 - k); if (w <= 0) { q[i * 3] = o.b[i * 3]; q[i * 3 + 1] = o.b[i * 3 + 1]; q[i * 3 + 2] = o.b[i * 3 + 2]; continue; } const T = this.tour9(v), s = o.a[i] / T, T1 = lerp(v, [.28, .5, .8, 1], [1.02, 1.55, 1.9, 2]) * M.PI, r1 = lerp(v, [.28, .36, .5, .66, .8, .92, 1], [.0195, .0205, .0235, .0215, .0165, .0095, .0015]) * (1 + .16 * s), an = s * (T + (T1 - T) * w), r = this.ray(v) + o.e[i], rr = r + (r1 + M.max(-.0012, M.min(.0012, o.e[i])) - r) * w, c = this.axe(v) * (1 - .75 * w); q[i * 3] = c - rr * M.cos(an); q[i * 3 + 1] = o.b[i * 3 + 1] + .010 * w * v; q[i * 3 + 2] = rr * M.sin(an); }
    a.needsUpdate = true; o.g.computeVertexNormals();
  },
  bouge9(C, b, d) { const a = this.k; return C.anime(d, k => this.forme(C, a + (b - a) * k)); },
  async respirer(C) { const t = this, P = C.P; if (t.va) return; t.va = 1; C.SON.drap(); await t.bouge9(C, .72, 1.5); if (C.P !== P) return; t.fume = 1; C.dire('Elle s’ouvre, et elle fume', 4200, 'Autour d’elle, l’air est tiède. Son livre en dit plus.'); await C.attendre(3.6); if (C.P !== P) return; t.fume = 0; await t.bouge9(C, 0, 1.9); t.va = 0; },
  async ouvrir(C) { const t = this, P = C.P, neuf = !C.a('chaleur'); t.va = 1; C.SON.drap(); C.CHA.vapeur(C.V3(1.06, 1.05, 1.55), 9, {h: .42, l: .08}); t.fume = 2; await t.bouge9(C, 1, 1.5); if (C.P !== P) return; if (neuf) { C.SON.gagne(); await C.attendre(.9); if (C.P !== P) return; C.prise('chaleur'); } else C.dire('Elle fume de plus belle', 2800); await C.attendre(4.5); if (C.P !== P) return; t.fume = 0; await t.bouge9(C, 0, 2.2); t.va = 0; },
  tour(C, dt) { const {P, N, A} = C, e = N.et.chaleur || {}; if (!P.arum) return; P.arum.appel = !!e.lu && !C.a('chaleur'); P['livre-arum'].appel = !e.lu && !!N.lus.dehors?.['glace!']; if (this.fume && (this.q -= dt) < 0) { this.q = this.fume > 1 ? .22 : .42; C.CHA.vapeur({x: 1.062, y: 1.07 + .03 * this.k, z: 1.55}, 1, {h: .30, l: .03, r: .038, a: .42}); } },
  guide9(C, lu) {   /* celui que la glace a arrêté, et qui vient chercher la chaleur */
    const {N} = C, l = N.lus.dehors || {}, f = N.lus.fontaine || {}; if (C.a('chaleur')) return null; if (!l['glace!'] && !f['gelee!']) return null; return N.et.chaleur?.lu ? {p: ['arum'], t: 'Trois tours de baguette, autour d’elle', r: 50} : {p: ['livre-arum'], t: 'Cette plante n’a jamais froid : lisez son livre', r: 52};
  },
};
const E9 = C => C.E.enVR;

/* ------------------------------------------------------------ le jardin : la boule à neige du puits, l'anneau du cadran solaire */
const CADRAN9 = [43.2, 17.9];
const tempsDehors = async (C, s, t1, t2) => { await C.X.temps_(s); setTimeout(() => { if (C.A.lieu === 'dehors' && C.G.saison === s) C.X.dire(t1, 4200, t2); }, 700); };
const verre9 = THREE => new THREE.ShaderMaterial({uniforms: {c: {value: new THREE.Vector3(1, 1, 1)}}, transparent: true, depthWrite: false, vertexShader: 'varying vec3 N,P;void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'uniform vec3 c;varying vec3 N,P;void main(){vec3 V=normalize(cameraPosition-P);float d=max(0.,dot(N,V)),f=pow(1.-d,3.2),s=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.5,.75,.4)))),46.),w=pow(max(0.,dot(reflect(-V,N),normalize(vec3(.6,.35,.7)))),18.)*.35;gl_FragColor=vec4(c*(vec3(.80,.88,.95)+.4*s),.07+.55*f+.85*s+w);}'});
const jardin = {
  annexe: 'dehors', partage: 'hiver', objets: 1, base: [PUITS.x, PUITS.z], jour(X) { const j = SALLES.dehors.jour(X); j.fond = new X.THREE.Vector4(1e4, 0, 1e4, 0); return j; },
  entrer(C) {
    const {P, THREE, A, G} = C, t = this, V = (...a) => new THREE.Vector3(...a), gel = G.saison === 'neige', nuit = G.saison === 'nuit'; t.va = 0; t.ag = 0; t.sec = 0;
    /* la boule : elle ne sait faire que la neige */
    const b = P.boule; if (b) { b.base9 ||= b.pos.clone(); b.pos.copy(b.base9); if (gel) b.pos.y += .105; b.g.position.copy(b.pos); b.g.quaternion.identity(); const L = {ete: 1, orage: .74, neige: .92, nuit: .40}[G.saison];
      if (!A.J.boule9) { const g = new THREE.Mesh(new THREE.SphereGeometry(.0702, 36, 24), verre9(THREE)); g.renderOrder = 5; b.g.add(g); const n = 70, f = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.0013, 0), new THREE.MeshBasicMaterial({color: 0xffffff, toneMapped: false}), n); f.frustumCulled = false; b.g.add(f); A.J.boule9 = {g, f, Q: Array.from({length: n}, () => { const a = M.random() * 7, r = .046 * M.sqrt(M.random()); return {p: V(r * M.cos(a), -.022 - .012 * M.random(), r * M.sin(a)), v: V(), pose: 1}; }), m: new THREE.Matrix4()}; t.flocons(C, 0, 1); }
      A.J.boule9.g.material.uniforms.c.value.setScalar(L); A.J.boule9.f.material.color.setScalar(.25 + .75 * L);
      Object.assign(b, {geste: 'porter', mot9: 'Secouer', large: 1, ecart: .70, recul: .85, zone: new THREE.Box3(V(-.075, -.065, -.075), V(.075, .075, .075)), si: () => !t.va, tape: () => t.secouer(C), enMain: (p, dt, h) => t.enMain(C, p, dt, h), depose: p => t.reposer(C, p)}); }
    /* l'anneau : un demi-tour, et la lune prend la place du soleil */
    const r = P['anneau-jour']; if (r) { const y = A.J.bas(...CADRAN9); r.pos.set(CADRAN9[0], y + 1.06 + (gel ? .02 : 0), CADRAN9[1]); r.g.position.copy(r.pos); r.sort9 = null; Object.assign(r, {geste: 'tourner', mot9: 'Tourner', axe: V(0, 1, 0), centre: r.pos.clone(), rayon: .27, cran: M.PI / 12, pret: 1, min: -Infinity, max: Infinity, val: nuit ? M.PI : 0, d: V(0, 0, 1), ecart: .62, recul: .80, penche: .12, zone: new THREE.Box3(V(-.31, -.02, -.31), V(.31, .05, .31)), si: () => !t.va, montre: q => q.g.quaternion.setFromAxisAngle(V(0, 1, 0), q.val), tape: () => t.demiTour(C, r), lache: q => t.cale(C, q)}); r.montre(r); r.kc = null;
      if (gel) C.CHA.chaud(r, {ou: () => r.pos.clone(), r: .24, av: .30, si: () => !t.va, su: () => C.a('chaleur'), froid: () => { C.SON.bloque(); C.dire('Pris dans la neige', 4200, 'L’hiver, le cadran ne compte plus les heures. Il faudrait de la chaleur.'); }, fin: async () => { const P9 = C.P; t.va = 1; C.CHA.vapeur(r.pos, 12, {h: .6, l: .5, r: .08}); C.dire('Sous la neige, le cadran se réveille…', 2600); await dors(1500); if (C.P === P9) await tempsDehors(C, 'ete', 'Le soleil est revenu', 'L’anneau tourne de nouveau.'); }}); }
  },
  flocons(C, dt, tout) {   /* chaque flocon tourbillonne, retombe et se pose, dans sa bulle de verre */
    const o = C.A.J.boule9, b = C.P.boule; if (!o) return; const ag = this.ag; if (!tout && ag < .002 && o.calme) return; const bas = new C.THREE.Vector3(0, -1, 0).applyQuaternion(b.g.quaternion.clone().invert()), R = .0655; let bouge = 0;
    for (const f of o.Q) { if (dt) { const d = M.min(dt, .04); f.v.multiplyScalar(M.exp(-d * 2.6)); f.v.addScaledVector(bas, .16 * d); if (ag > .01) { f.v.x += (M.random() - .5) * 2.6 * ag * d + (-f.p.z) * 7 * ag * d; f.v.y += (M.random() - .5) * 2.6 * ag * d + (bas.y < 0 ? .10 : 0) * ag * d; f.v.z += (M.random() - .5) * 2.6 * ag * d + f.p.x * 7 * ag * d; } f.p.addScaledVector(f.v, d); const l = f.p.length(); if (l > R) { f.p.multiplyScalar(R / l); const n = f.p.clone().normalize(), k = f.v.dot(n); if (k > 0) f.v.addScaledVector(n, -k * 1.1); } const sol = -.020 - .25 * (f.p.x ** 2 + f.p.z ** 2) / .07; if (f.p.y < sol) { f.p.y = sol; if (ag < .05) f.v.set(0, 0, 0); } if (f.v.lengthSq() > 1e-7) bouge = 1; } o.f.setMatrixAt(o.Q.indexOf(f), o.m.makeTranslation(f.p.x, f.p.y, f.p.z)); }
    o.f.instanceMatrix.needsUpdate = true; o.calme = !bouge;
  },
  enMain(C, p, dt, h) { const q = p.g.position, v = this.av ? q.distanceTo(this.av) / M.max(dt, .004) : 0; (this.av ||= q.clone()).copy(q); this.ag = M.max(this.ag, M.min(1, v * .9)); if (v > .55) { this.sec += dt; if (h?.c.vib && M.random() < .2) h.c.vib(.15, 10); } if (this.sec > .55 && !this.fait) { this.fait = 1; C.SON.grelot(); } },
  async reposer(C, p) { const t = this, a = p.g.position.clone(), q = p.g.quaternion.clone(), z = new C.THREE.Quaternion(); t.va = 1; t.av = null; await C.anime(.5, k => { p.g.position.lerpVectors(a, p.pos, k); p.g.quaternion.slerpQuaternions(q, z, k); }); C.SON.bloque(); const f = t.fait; t.fait = 0; t.sec = 0; if (f) await t.neiger(C); else C.dire('Quelques flocons retombent', 3200, 'Secouez-la plus fort.'); t.va = 0; },
  async secouer(C) {   /* un toucher : elle se renverse, elle se secoue, elle revient */
    const t = this, p = C.P.boule, P = C.P, {THREE} = C; if (t.va) return; t.va = 1; const a = p.pos.clone(), h = a.clone(); h.y += .17; const T = C.X.tete(), c = V3_(THREE, T.x - a.x, 0, T.z - a.z).normalize(), x = new THREE.Vector3(0, 1, 0).cross(c), q = new THREE.Quaternion(); C.SON.papier();
    await C.anime(.45, k => { p.g.position.lerpVectors(a, h, k); p.g.quaternion.setFromAxisAngle(x, M.PI * k); }); t.ag = 1; C.SON.grelot(); await C.anime(1.0, k => { t.ag = 1; p.g.position.copy(h).addScaledVector(x, .035 * M.sin(k * 31) * M.sin(k * M.PI)); p.g.position.y += .02 * M.sin(k * 23) * M.sin(k * M.PI); p.g.quaternion.setFromAxisAngle(x, M.PI + .25 * M.sin(k * 27) * M.sin(k * M.PI)); }); await C.anime(.55, k => { p.g.quaternion.setFromAxisAngle(x, M.PI * (1 - k)); p.g.position.lerpVectors(h, a, k); }); C.SON.bloque(); if (C.P !== P) return; await t.neiger(C); t.va = 0;
  },
  async neiger(C) { const P = C.P; if (C.G.saison === 'neige') { C.dire('Dans la boule, il neige', 3400, 'Dehors, il neige déjà.'); return; } C.dire('Dans la boule, il neige…', 2600); await C.attendre(1.5); if (C.P !== P) return; await tempsDehors(C, 'neige', 'Et sur tout le jardin aussi', 'Chaque pas s’y voit encore.'); },
  demiTour(C, q) { if (this.va) return; this.va = 1; const a = q.val; return C.anime(1.3, k => { q.val = a + M.PI * k; q.montre(q); const c = M.round(q.val / q.cran); if (c !== q.kc) { q.kc = c; C.SON.cran(); } }).then(() => { this.va = 0; return this.cale(C, q); }); },
  async cale(C, q) {   /* il s'arrête sur le soleil, ou sur la lune */
    const t = this, P = C.P, a = q.val, b = M.round(a / M.PI) * M.PI; t.va = 1; if (M.abs(b - a) > .01) await C.anime(.15 + .25 * M.abs(b - a), k => { q.val = a + (b - a) * k; q.montre(q); }); C.SON.serrure(); const lune = M.abs(M.round(b / M.PI)) % 2 === 1, nuit = C.G.saison === 'nuit'; if (lune === nuit) { C.dire(lune ? 'La lune, face au cadran' : 'Le soleil, face au cadran', 2600); t.va = 0; return; } await C.attendre(.5); if (C.P !== P) return; C.cloche(lune ? 220 : 440, 2.6, .12); await tempsDehors(C, lune ? 'nuit' : 'ete', lune ? 'La nuit tombe sur le jardin' : 'Le jour se lève', lune ? 'On allume les lanternes.' : ''); t.va = 0;
  },
  tour(C, dt) {
    const {P, A} = C, b = P.boule, r = P['anneau-jour'], h = C.X.tete(); if (b) { const d = M.hypot(h.x - b.pos.x, h.z - b.pos.z); b.g.visible = d < 15; if (d < 4) { this.ag *= M.exp(-dt * .9); this.flocons(C, dt); } } if (r) r.g.visible = M.hypot(h.x - r.pos.x, h.z - r.pos.z) < 22;
  },
  async faire9(C, s) { const P = C.P; if (s === 'neige' && P.boule) { C.voir(P.boule); await C.attendre(1.1); await this.secouer(C); } else if (P['anneau-jour']) { C.voir(P['anneau-jour']); await C.attendre(1.1); await this.demiTour(C, P['anneau-jour']); } },
};
const V3_ = (THREE, a, b, c) => new THREE.Vector3(a, b, c);

/* ------------------------------------------------------------ les deux baromètres : ici, le temps obéit (au bout de l'aiguille seulement) */
const MARQ = [-118, -62, 0, 62, 118].map(a => a * RAD);
const barometre = (annexe, partage, beau, repos, dits) => ({
  annexe, partage, objets: 1, beau,
  entrer(C) {
    const {P, THREE, G, A} = C, t = this, p = P.aiguille; if (!p) return; t.va = 0; t.tard = 0; P.barometre.geste = null; p.d.setY(0).normalize(); Object.assign(p, {geste: 'tourner', mot9: 'Tourner', axe: p.d.clone(), centre: p.pos.clone(), sens: -1, min: MARQ[0], max: MARQ[4], val: repos[G.saison] * RAD, rayon: .09, ecart: .72, recul: .90, zone: new THREE.Box3(new THREE.Vector3(-.15, -.16, -.15), new THREE.Vector3(.15, .16, .15)), si: () => !t.va, montre: q => { q.g.quaternion.setFromAxisAngle(q.d, -q.val); const k = t.pres9(q.val); if (k !== t.k && t.k != null) C.SON.cran(); t.k = k; }, pendant: () => { t.tard = A.T + 1.6; }, lache: q => t.caler(C, q), tape: q => { const i = t.pres9(q.val); t.aller9(C, q, MARQ[i ? 0 : 4]); }}); t.k = null; p.montre(p); t.saison = G.saison; p.g.traverse(o => { if (o.isMesh) { o.material.dispose?.(); o.material = new THREE.MeshBasicMaterial({color: 0x1b130d, toneMapped: false}); } });   /* l'aiguille est noire : polie, elle prenait la couleur du cadran */
  },
  pres9: v => MARQ.reduce((b, m, i) => M.abs(m - v) < M.abs(MARQ[b] - v) ? i : b, 0),
  aller9(C, q, b, d) { const a = q.val; this.tard = C.A.T + 2.2; return C.anime(d || .12 + .28 * M.abs(b - a), k => { q.val = a + (b - a) * k; q.montre(q); }); },
  async caler(C, q) { await this.aller9(C, q, MARQ[this.pres9(q.val)]); this.tard = C.A.T + 1.1; },
  async obeir(C, i) {
    const t = this, P = C.P, {G} = C, s = i ? beau : 'orage'; if (G.saison === s) return; t.va = 1; C.SON.serrure(); await C.attendre(.5); if (C.P !== P) { return; } if (s === 'orage') C.son(2.6, (q, b, m) => m * .93 + b * .07 * M.exp(-q * 1.2) * (1 + .6 * M.sin(q * 17)), {f: 260, v: 2.2}); await C.X.temps_(s); t.saison = G.saison; C.dire(...dits[s]); t.va = 0;
  },
  tour(C) {
    const {P, A, G} = C, p = P.aiguille, t = this; if (!p || t.va) return; if (G.saison !== t.saison) { t.saison = G.saison; if (A.tenu?.p !== p) t.aller9(C, p, repos[G.saison] * RAD, .8).then(() => { t.tard = 0; }); return; }
    if (t.tard && A.tenu?.p !== p && A.T > t.tard) { t.tard = 0; const i = t.pres9(p.val); if (i === 0 || i === 4) { t.obeir(C, i); return; } const b = repos[G.saison] * RAD; if (M.abs(b - p.val) > .1) { t.aller9(C, p, b, .9).then(() => { t.tard = 0; }); C.dire('L’aiguille tremble, et revient', 3600, 'Le temps n’obéit qu’au bout du cadran.'); } }
  },
  async faire9(C, s) { const p = C.P.aiguille; if (!p || C.G.saison === s) return; C.voir(p); await C.attendre(1.2); await this.aller9(C, p, MARQ[s === 'orage' ? 0 : 4], 1.5); this.tard = 0; await this.obeir(C, s === 'orage' ? 0 : 4); await C.attendre(1.2); },
});
export const ANNEXES = {
  chaleur: fleur, hiver: jardin,
  baroMoulin: barometre('moulin', 'baromoulin', 'ete', {orage: -118, neige: -62, ete: 118, nuit: 62}, {orage: ['L’orage éclate', 4200, 'Sous le moulin, la rivière gronde.'], ete: ['Le ciel se dégage', 3600, 'La rivière redevient sage.']}),
  baroTour: barometre('comete2', 'barotour', 'nuit', {orage: -118, neige: -62, ete: 62, nuit: 118}, {orage: ['L’orage éclate', 4200, 'On ne voit plus une étoile.'], nuit: ['Les nuages s’en vont', 4200, 'Une nuit claire, pleine d’étoiles.']}),
};
for (const k in ANNEXES) SALLES[k] = ANNEXES[k];
