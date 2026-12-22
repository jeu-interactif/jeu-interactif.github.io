/* LA BOÎTE À SOLUTIONS (V124.212 ; Luc, 22/12/2026 : « c'est tout ce qui est dans la page qui va constituer les éléments de l'énigme […] c'est plutôt la boîte à solutions […] une palette de
   boîtes à solutions […] on va les décorer en fonction du jeu […] on ne voit pas le fond, on ne voit que l'objet […] comme une photo […] la solution qui est dedans, mais aussi quels sont les
   éléments : des couleurs, des lettres, des hiéroglyphes […] 3 réponses, 4, 5, jusqu'à 6 […] presque 30 »).
   Un seul fichier pour l'atelier (la palette, les vignettes) et le moteur (la boîte qui se joue). Tout est dessiné ici (SVG) : rien à télécharger.
   Une boîte : b = {forme, jeu, n, teinte, sol: [signes], signes?: [signes proposés], fond?: {sorte: 'plein'|'flou', couleur}, fini?: 'suivant'|'rien'|'p:<page>', peinte?: true}
   (sur la page, c'est une image : e.boite = b ; e.image = sa peinture par ChatGPT, s'il y en a une). */
(function(){
'use strict';
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- les signes ---------- */
const COUL = {rouge: '#d8322f', bleu: '#2c63d6', vert: '#2f9e4f', jaune: '#f2c230', violet: '#8a3fc4', orange: '#ee7a21', blanc: '#f3f1ea', noir: '#2b2b33', rose: '#ec6fa6', turquoise: '#25b5b0'};
// chaque dessin tient dans 48 × 48 : [chemins au trait, chemins pleins]
const HIERO = {
  oeil: ['M4 20Q24 3 44 20Q24 33 4 20ZM7 10Q24 -1 43 10M20 29L18 45M29 28Q34 41 42 38Q46 35 42 32', 'M24 13a6.5 6.5 0 1 1-.01 0Z'],
  ankh: ['M24 24C12 20 13 3 24 3S36 20 24 24ZM24 24V46M9 28H39', ''],
  serpent: ['M4 36Q10 25 16 33Q22 41 28 33Q34 25 39 22L43 19M41 19L39 12M44 17L46 10', 'M37 17a4.5 4.5 0 1 1 8 4a4.5 4.5 0 0 1-8-4Z'],
  ibis: ['M14 25Q7 17 13 9M11 8L2 15M24 36V46M30 35V46M20 46H27M27 46H34', 'M11 29Q17 18 30 21L43 33Q26 41 11 29ZM15 4.500a4 4 0 1 1-.01 0Z'],
  scarabee: ['M13 21Q24 26 35 21M24 23V43M13 24L4 17M12 31L3 33M14 38L7 46M35 24L44 17M36 31L45 33M34 38L41 46', 'M24 6a6 6 0 0 1 6 7H18a6 6 0 0 1 6-7Z', 'M24 15C36 15 37 43 24 44C11 43 12 15 24 15Z'],
  soleil: ['M24 7a17 17 0 1 1-.01 0Z', 'M24 19a5 5 0 1 1-.01 0Z'],
  eau: ['M3 14L10 7L17 14L24 7L31 14L38 7L45 14M3 27L10 20L17 27L24 20L31 27L38 20L45 27M3 40L10 33L17 40L24 33L31 40L38 33L45 40', ''],
  plume: ['M20 46V16Q20 3 32 3Q39 17 26 34L20 39M20 18L30 12M20 25L31 19M20 32L28 27', ''],
  main: ['M3 17H26Q35 17 38 9M26 17H43Q46 20 43 22H31M43 22Q46 26 41 27H31M41 27Q43 31 38 32H3', ''],
  pyramide: ['M3 41L24 7L45 41ZM24 7L31 41M13 25L27 23M8 33L29 32', ''],
  lotus: ['M24 46V29M24 30Q7 27 5 11Q18 14 24 30Q30 14 43 11Q41 27 24 30M24 30Q14 15 24 4Q34 15 24 30', ''],
  jarre: ['M17 5H31L29 12Q41 20 37 34Q33 45 24 45Q15 45 11 34Q7 20 19 12ZM10 25H38M12 34H36', '']
};
const RUNES = {fehu: 'M15 45V4M15 24L35 10M15 36L35 22', uruz: 'M12 45V5L36 17V45', thurs: 'M14 4V45M14 13L34 25L14 36', ansuz: 'M15 4V45M15 4L34 16M15 17L34 29', raido: 'M13 45V4L34 15L13 26L36 45', kenaz: 'M35 6L13 25L35 44',
  gebo: 'M9 6L39 43M39 6L9 43', wunjo: 'M15 45V4L35 15L15 26', hagal: 'M11 4V45M37 4V45M11 18L37 31', algiz: 'M24 45V4M24 25L8 7M24 25L40 7', tiwaz: 'M24 45V4M24 4L8 20M24 4L40 20', dagaz: 'M9 7V42L39 7V42Z'};
const MAGIE = {
  lune: ['', 'M31 4A21 21 0 1 0 44 35A17 17 0 0 1 31 4Z'], etoile: ['', 'M24 3L30 18L46 19L34 29L38 45L24 36L10 45L14 29L2 19L18 18Z'],
  soleil: ['M24 2V9M24 39V46M2 24H9M39 24H46M8 8L13 13M35 35L40 40M40 8L35 13M13 35L8 40', 'M24 13a11 11 0 1 1-.01 0Z'],
  plume: ['M6 45L20 27', 'M17 31C13 17 25 4 44 3C44 19 33 32 17 31Z'], cle: ['M24 24V45M24 37H33M24 44H31', 'M24 3a11 11 0 1 1-.01 0ZM24 9a5 5 0 1 0 .01 0Z'],
  hibou: ['M19 46L17 41M29 46L31 41', 'M9 5L18 10H30L39 5C41 20 42 41 24 42C6 41 7 20 9 5ZM17 15a5 5 0 1 0 .01 0ZM31 15a5 5 0 1 0 .01 0ZM24 25L21 30H27Z'],
  chaudron: ['M12 40L9 46M36 40L39 46M17 10Q14 6 18 3M27 10Q24 6 28 2', 'M4 15H44V20H41C42 34 36 41 24 41S6 34 7 20H4Z'],
  baguette: ['M6 44L28 20', 'M34 2L37 11L46 14L37 17L34 26L31 17L22 14L31 11Z'], fiole: ['M18 4H30', 'M20 6H28V18L39 38Q41 45 34 45H14Q7 45 9 38L20 18Z'],
  champignon: ['', 'M3 25C3 10 13 4 24 4S45 10 45 25C38 28 10 28 3 25ZM18 28H30L32 43Q24 47 16 43Z'], feuille: ['M8 45L20 32', 'M13 38C3 20 20 4 44 4C45 28 30 46 13 38Z'],
  flamme: ['', 'M25 2C28 13 41 18 38 33C36 42 30 46 24 46S10 42 10 31C10 24 15 21 16 14C20 17 21 20 21 23C25 18 26 10 25 2Z']
};
const JEUX = {
  chiffres: {nom: 'Chiffres', un: 'chiffre', signes: '0123456789'.split('')},
  lettres: {nom: 'Lettres', un: 'lettre', signes: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')},
  couleurs: {nom: 'Couleurs', un: 'couleur', signes: Object.keys(COUL)},
  hiero: {nom: 'Hiéroglyphes', un: 'hiéroglyphe', signes: Object.keys(HIERO)},
  magie: {nom: 'Symboles magiques', un: 'symbole', signes: Object.keys(MAGIE)},
  runes: {nom: 'Runes', un: 'rune', signes: Object.keys(RUNES)},
  romains: {nom: 'Chiffres romains', un: 'chiffre romain', signes: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']}
};
const MOTS = {oeil: 'l’œil', ankh: 'la croix de vie', serpent: 'le serpent', ibis: 'l’ibis', scarabee: 'le scarabée', soleil: 'le soleil', eau: 'l’eau', plume: 'la plume', main: 'la main', pyramide: 'la pyramide', lotus: 'le lotus', jarre: 'la jarre',
  lune: 'la lune', etoile: 'l’étoile', cle: 'la clé', hibou: 'le hibou', chaudron: 'le chaudron', baguette: 'la baguette', fiole: 'la fiole', champignon: 'le champignon', feuille: 'la feuille', flamme: 'la flamme'};
const mot = (jeu, k) => MOTS[k] || (jeu === 'runes' ? 'la rune ' + k : k);

/* ---------- les matières ---------- */
const T = {
  laiton: {nom: 'Laiton', h: '#f8e2a0', m: '#cf9f45', b: '#855a1c', t: '#4a300c', f: ['#6b4d1b', '#fdf3d6'], e: '#3a260a'},
  or: {nom: 'Or', h: '#fff1b0', m: '#e9b83a', b: '#a06a12', t: '#5a3a06', f: ['#7c5712', '#fffbe6'], e: '#4a2f06'},
  argent: {nom: 'Argent', h: '#ffffff', m: '#bcc6cf', b: '#717c87', t: '#3a434b', f: ['#5d6872', '#ffffff'], e: '#26303a'},
  fer: {nom: 'Fer noir', h: '#b4bdc4', m: '#646f77', b: '#30383e', t: '#171c20', f: ['#262d32', '#eceff1'], e: '#1b2226'},
  bois: {nom: 'Bois', h: '#cf9862', m: '#915b2c', b: '#543013', t: '#2b1606', f: ['#472a12', '#f6e4c4'], e: '#3a1f0a'},
  pierre: {nom: 'Pierre', h: '#e2dccd', m: '#b0a894', b: '#776f5b', t: '#454032', f: ['#7b735f', '#eae4d5'], e: '#4a4231'},
  nuit: {nom: 'Bleu nuit', h: '#8ea6e6', m: '#3b4d8c', b: '#1a2450', t: '#0a1028', f: ['#141c42', '#eef1ff'], e: '#1a2250'},
  emeraude: {nom: 'Émeraude', h: '#a6e3c4', m: '#36845f', b: '#154532', t: '#08241a', f: ['#123a29', '#edfbf3'], e: '#0d3a27'},
  rubis: {nom: 'Cuir rouge', h: '#dd8e80', m: '#97352f', b: '#521617', t: '#2a0808', f: ['#4a1414', '#fdeee6'], e: '#4a1212'}
};

/* ---------- les outils de dessin ---------- */
let NU = 0;
const rr = (x, y, w, h, r, plus) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${plus || ''}/>`;
const rond = (x, y, r, plus) => `<circle cx="${x}" cy="${y}" r="${r}" ${plus || ''}/>`;
const lg = (id, L, v) => `<linearGradient id="${id}" ${v ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="1"'}>${L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
const rg = (id, L, cx, cy) => `<radialGradient id="${id}" cx="${cx || .5}" cy="${cy || .5}" r=".65">${L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</radialGradient>`;
function eclat(c, k){ const n = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + n.map(v => f(v).toString(16).padStart(2, '0')).join(''); }
// un signe, au centre (x, y), dans un carré de côté s
function signe(jeu, k, x, y, s, encre, u){
  if(jeu === 'couleurs') return gemme(COUL[k] || '#888888', x, y, s * .46, u + k);
  const D = jeu === 'hiero' ? HIERO[k] : jeu === 'magie' ? MAGIE[k] : jeu === 'runes' ? [RUNES[k], ''] : null;
  if(D){ const z = s / 48 * .82, L = D.slice(1).filter(Boolean); return `<g transform="translate(${x - 24 * z} ${y - 24.5 * z}) scale(${z})"><g fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.200 1.400)">${D[0] ? `<path d="${D[0]}"/>` : ''}</g>`
      + (D[0] ? `<path d="${D[0]}" fill="none" stroke="${encre}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>` : '') + L.map(d => `<path d="${d}" fill="${encre}" fill-rule="evenodd" stroke="${encre}" stroke-width="1.200" stroke-linejoin="round"/>`).join('') + '</g>'; }
  const t = String(k), f = jeu === 'romains' ? s * (t.length > 3 ? .36 : t.length > 2 ? .44 : .56) : s * .78;
  return ['rgba(255,255,255,.55)', encre].map((c, i) => `<text x="${x + (i ? 0 : 1.1)}" y="${y + (i ? 0 : 1.300)}" dy=".355em" text-anchor="middle" font-family="Cinzel,'Cormorant Garamond',Georgia,serif" font-weight="700" font-size="${f}" fill="${c}">${t}</text>`).join('');
}
function gemme(c, x, y, r, id){   // une pierre taillée : la couleur se lit de loin, elle brille
  const P = (q, a0) => [...Array(8)].map((_, i) => { const a = (a0 + i * 45) * Math.PI / 180; return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; }), A = P(.96, 22.5), B = P(.56, 22.5), pt = L => L.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
  return `<g><defs>${rg('g' + id, [[0, eclat(c, .45)], [.55, c], [1, eclat(c, -.45)]], .36, .3)}</defs><polygon points="${pt(A)}" fill="url(#g${id})" stroke="${eclat(c, -.6)}" stroke-width="${r * .07}" stroke-linejoin="round"/>`
    + A.map((p, i) => { const q = A[(i + 1) % 8], m = B[(i + 1) % 8], n = B[i], h = [.34, .1, -.12, -.3, -.34, -.14, .16, .42][(i + 5) % 8]; return `<polygon points="${pt([p, q, m, n])}" fill="${h > 0 ? '#ffffff' : '#000000'}" opacity="${Math.abs(h) * .75}"/>`; }).join('')
    + `<polygon points="${pt(B)}" fill="#ffffff" opacity=".1"/><path d="M${x - r * .42} ${y - r * .2}Q${x - r * .3} ${y - r * .52} ${x + r * .06} ${y - r * .5}" fill="none" stroke="#fff" stroke-width="${r * .11}" stroke-linecap="round" opacity=".85"/></g>`;
}
const vis = (x, y, r, c) => rond(x, y, r, `fill="${c.m}" stroke="${c.t}" stroke-width="1.200"`) + rond(x - r * .25, y - r * .3, r * .45, `fill="${c.h}" opacity=".8"`) + `<path d="M${x - r * .6} ${y + r * .5}L${x + r * .6} ${y - r * .5}" stroke="${c.t}" stroke-width="1.300"/>`;
const coin = (x, y, sx, sy, c, s) => `<g transform="translate(${x} ${y}) scale(${sx * s} ${sy * s})"><path d="M0 0H40Q38 12 26 13Q15 15 13 26Q12 38 0 40Z" fill="${c.m}" stroke="${c.t}" stroke-width="1.600" stroke-linejoin="round"/><path d="M4 4H31Q22 9 16 14Q9 20 4 31Z" fill="${c.h}" opacity=".55"/><circle cx="10" cy="10" r="3" fill="${c.t}"/></g>`;
const volute = (x, y, s, c, inv) => `<path transform="translate(${x} ${y}) scale(${inv ? -s : s} ${s})" d="M0 0C10 -12 24 -8 22 2C21 9 11 8 13 2M0 0C10 12 24 8 34 0C42 -6 52 -4 50 3C49 8 42 7 43 3" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round"/>`;

/* ---------- les objets : chacun rend sa taille, ses cases, son dessin (dessous), ce qui bouge quand il s'ouvre ---------- */
const rangee = (n, w, g, W) => { const l = n * w + (n - 1) * g, x0 = (W - l) / 2; return [...Array(n)].map((_, i) => x0 + i * (w + g)); };
const F = {
  cadenas: {nom: 'Cadenas', f(n, c, u){ const w = 60, g = 9, l = n * w + (n - 1) * g, W = l + 66, H = 280, y0 = 106, R = Math.min(l / 2 - 6, 74), cx = W / 2, S = T.argent;
    return {W, H, s: rangee(n, w, g, W).map(x => ({x, y: y0 + 34, w, h: 104, t: 'roue'})),
      mobile: `<path d="M${cx - R} ${y0 + 20}V${20 + R * .9}A${R} ${R * .88} 0 0 1 ${cx + R} ${20 + R * .9}V${y0 + 20}" fill="none" stroke="${S.t}" stroke-width="24" stroke-linecap="round"/><path d="M${cx - R} ${y0 + 20}V${20 + R * .9}A${R} ${R * .88} 0 0 1 ${cx + R} ${20 + R * .9}V${y0 + 20}" fill="none" stroke="url(#${u}s)" stroke-width="19" stroke-linecap="round"/><path d="M${cx - R - 4} ${y0 + 10}V${22 + R * .9}A${R + 3} ${R * .9} 0 0 1 ${cx} ${20}" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".75"/>`, ouvre: 'translate(0px,-26px)', avant: true,
      dessin: rr(5, y0, W - 10, H - y0 - 6, 26, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="3"`) + rr(12, y0 + 7, W - 24, H - y0 - 20, 20, `fill="none" stroke="${c.h}" stroke-width="2.200" opacity=".75"`) + rr(24, y0 + 25, W - 48, 122, 13, `fill="${c.t}" opacity=".9"`) + rr(24, y0 + 25, W - 48, 122, 13, `fill="none" stroke="${c.h}" stroke-width="1.600" opacity=".7"`)
        + volute(cx + 5, H - 19, .62, c.t) + volute(cx - 5, H - 19, .62, c.t, true) + rond(cx, H - 19, 3.4, `fill="${c.t}"`) + [[21, y0 + 15], [W - 21, y0 + 15], [21, H - 19], [W - 21, H - 19]].map(p => vis(p[0], p[1], 5, c)).join('')}; }},
  cryptex: {nom: 'Cryptex', f(n, c, u){ const w = 62, l = n * w, W = l + 172, H = 190, y = 26, h = 138, x0 = 86;
    const bout = d => { const X = d < 0 ? x0 - 4 : x0 + l + 4, q = v => X + d * v; const r = (a, b, y1, h1, rx, f) => rr(Math.min(q(a), q(b)), y1, Math.abs(b - a), h1, rx, f);
      return r(0, 18, y - 14, h + 28, 7, `fill="url(#${u}v)" stroke="${c.t}" stroke-width="2.500"`) + r(18, 34, y + 4, h - 8, 5, `fill="url(#${u}v)" stroke="${c.t}" stroke-width="2.500"`) + r(34, 58, y - 8, h + 16, 10, `fill="url(#${u}v)" stroke="${c.t}" stroke-width="2.500"`) + r(58, 72, y + 26, h - 52, 8, `fill="url(#${u}v)" stroke="${c.t}" stroke-width="2.500"`)
        + [30, 69, 108].map(v => rond(q(46), y + v, 6.500, `fill="${c.t}"`) + rond(q(46) - 1, y + v - 1.200, 4.500, 'fill="#9c2f2b"') + rond(q(46) - 2, y + v - 2.600, 1.500, 'fill="#fff" opacity=".8"')).join('') + rond(q(76), y + h / 2, 7, `fill="${c.m}" stroke="${c.t}" stroke-width="2"`); };
    return {W, H, s: [...Array(n)].map((_, i) => ({x: x0 + i * w + 2, y, w: w - 4, h, t: 'roue'})), mobile: bout(1), ouvre: 'translate(20px,0px)',
      dessin: rr(x0 - 6, y + 12, l + 12, h - 24, 4, `fill="${c.t}"`) + bout(-1) + [...Array(n + 1)].map((_, i) => rr(x0 + i * w - 3.500, y - 6, 7, h + 12, 3, `fill="url(#${u}v)" stroke="${c.t}" stroke-width="1.300"`)).join('')}; }},
  coffre: {nom: 'Coffre-fort', f(n, c, u){ const w = 74, g = 12, W = Math.max(n * w + (n - 1) * g + 96, 320), H = 300, cx = W / 2, A = T.laiton, my = 214;
    return {W, H, s: rangee(n, w, g, W).map(x => ({x, y: 52, w, h: w, t: 'cadran'})), ouvre: 'rotate(150deg)', centre: [cx, my],
      mobile: [0, 60, 120].map(a => `<g transform="rotate(${a} ${cx} ${my})">` + rr(cx - 56, my - 6, 112, 12, 6, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"`) + rond(cx - 55, my, 9, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"`) + rond(cx + 55, my, 9, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"`) + '</g>').join('') + rond(cx, my, 21, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2.500"`) + rond(cx, my, 10, `fill="${A.b}" stroke="${A.t}" stroke-width="1.500"`) + rond(cx - 3, my - 4, 4, 'fill="#fff" opacity=".6"'),
      dessin: rr(4, 4, W - 8, H - 8, 18, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="4"`) + rr(18, 18, W - 36, H - 36, 11, `fill="url(#${u}m2)" stroke="${c.t}" stroke-width="3"`) + rr(23, 23, W - 46, H - 46, 8, `fill="none" stroke="${c.h}" stroke-width="1.500" opacity=".55"`)
        + rond(cx, my, 40, `fill="${c.b}" stroke="${c.t}" stroke-width="2.500"`) + rond(cx, my, 33, `fill="none" stroke="${c.h}" stroke-width="1.400" opacity=".5"`) + [84, H - 84].map(y => rr(-1, y - 20, 17, 40, 4, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"`)).join('')
        + [...Array(5)].map((_, i) => 11 + i * (W - 22) / 4).flatMap(x => [vis(x, 11.500, 4.600, c), vis(x, H - 11.500, 4.600, c)]).join('') + [44, my, W].slice(0, 0).join('') + [0, 1].map(i => volute(i ? W - 60 : 60, my, .8, c.h, !i)).join('')}; }},
  digicode: {nom: 'Digicode', clavier: true, f(n, c, u){ const W = 262, H = 392, L = 206, g = 7, w = (L - (n - 1) * g) / n, kx = 60, ky = 56;
    return {W, H, s: rangee(n, w, g, W).map(x => ({x, y: 36, w, h: 58, t: 'ecran'})), voyant: [W / 2, 17],
      touches: [...Array(12)].map((_, i) => ({x: 28 + (i % 3) * (kx + 13), y: 118 + Math.floor(i / 3) * (ky + 9), w: kx, h: ky})),
      dessin: rr(4, 4, W - 8, H - 8, 22, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="3.500"`) + rr(11, 11, W - 22, H - 22, 16, `fill="none" stroke="${c.h}" stroke-width="1.800" opacity=".6"`) + rr(21, 28, W - 42, 74, 11, `fill="${c.t}"`) + rr(21, 28, W - 42, 74, 11, `fill="none" stroke="${c.h}" stroke-width="1.300" opacity=".6"`) + [[18, 18], [W - 18, 18], [18, H - 18], [W - 18, H - 18]].map(p => vis(p[0], p[1], 5, c)).join('')}; }},
  fioles: {nom: 'Fioles', f(n, c, u){ const w = 82, g = 6, W = n * w + (n - 1) * g + 64, H = 236;
    return {W, H, s: rangee(n, w, g, W).map(x => ({x, y: 18, w, h: 172, t: 'fiole'})), mobile: '', ouvre: '',
      dessin: [10, W - 28].map(x => rr(x, 20, 18, 202, 5, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="2.500"`)).join('') + rr(4, 48, W - 8, 14, 6, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="2.500"`),
      devant: rr(2, 184, W - 4, 40, 8, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="3"`) + rr(8, 189, W - 16, 30, 5, `fill="none" stroke="${c.h}" stroke-width="1.500" opacity=".6"`) + [-1, 1].map(d => volute(W / 2 + d * 8, 204, .75, c.t, d < 0)).join('') + rond(W / 2, 204, 4, `fill="${c.t}"`) + [16, W - 16].map(x => vis(x, 204, 5, T.laiton)).join('')}; }},
  coffret: {nom: 'Coffret', f(n, c, u){ const w = 64, g = 10, W = Math.max(n * w + (n - 1) * g + 84, 292), H = 268, A = T.laiton, y = 108;
    return {W, H, s: rangee(n, w, g, W).map(x => ({x, y: y + 50, w, h: w, t: 'chaton'})), ouvre: 'translate(0px,-20px) rotate(-3deg)', centre: [16, y], avant: true,
      lumiere: rr(20, y - 22, W - 40, 34, 8, 'fill="#ffe9a0"'),
      mobile: `<path d="M10 ${y}V62Q10 8 62 8H${W - 62}Q${W - 10} 8 ${W - 10} 62V${y}Z" fill="url(#${u}m)" stroke="${c.t}" stroke-width="3"/>` + [28, 50, 74].map(q => `<path d="M${12 + (q < 40 ? 8 : 0)} ${q}H${W - 12 - (q < 40 ? 8 : 0)}" stroke="${c.t}" stroke-width="1.600" opacity=".55"/>`).join('')
        + [40, W - 62].map(x => `<path d="M${x} ${y}V44Q${x} 9 ${x + 11} 9T${x + 22} 44V${y}Z" fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"/>` + [36, 66, 94].map(q => rond(x + 11, q, 3.400, `fill="${A.t}"`)).join('')).join(''),
      dessin: rr(8, y, W - 16, H - y - 6, 9, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="3"`) + [y + 38, y + 122].map(q => `<path d="M12 ${q}H${W - 12}" stroke="${c.t}" stroke-width="1.600" opacity=".55"/>`).join('') + rr(8, y, W - 16, 13, 4, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"`) + coin(9, H - 7, 1, -1, A, .95) + coin(W - 9, H - 7, -1, -1, A, .95),
      devant: rr(W / 2 - 17, y - 12, 34, 44, 7, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2.300"`) + rond(W / 2, y + 6, 5, `fill="${A.t}"`) + `<path d="M${W / 2 - 3} ${y + 8}H${W / 2 + 3}L${W / 2 + 5} ${y + 21}H${W / 2 - 5}Z" fill="${A.t}"/>`}; }},
  grimoire: {nom: 'Grimoire', f(n, c, u){ const W = 300, H = 372, cx = 162, cy = 186, A = T.or, r = n > 5 ? 27 : 30, R = n > 4 ? 78 : 72;
    return {W, H, s: [...Array(n)].map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return {x: cx + Math.cos(a) * R - r, y: cy + Math.sin(a) * R - r, w: r * 2, h: r * 2, t: 'chaton'}; }), ouvre: 'translate(16px,0px)',
      mobile: rr(W - 40, cy - 21, 36, 42, 7, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2.300"`) + rond(W - 22, cy, 9, `fill="#9c2f2b" stroke="${A.t}" stroke-width="2"`) + rond(W - 25, cy - 3, 2.600, 'fill="#fff" opacity=".8"'),
      dessin: rr(16, 14, W - 26, H - 20, 8, `fill="#e8d8b0" stroke="${c.t}" stroke-width="2.500"`) + [0, 1, 2, 3].map(i => `<path d="M30 ${H - 10 - i * 2.200}H${W - 12}" stroke="#b59d68" stroke-width=".9"/>`).join('') + rr(6, 5, W - 26, H - 20, 12, `fill="url(#${u}m)" stroke="${c.t}" stroke-width="3"`) + rr(6, 5, 38, H - 20, 10, `fill="${c.b}" stroke="${c.t}" stroke-width="2.500"`)
        + [44, 118, 238, 312].map(y => rr(4, y, 43, 13, 4, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="1.600"`)).join('') + rr(56, 18, W - 90, H - 46, 8, `fill="none" stroke="${A.m}" stroke-width="2.800"`) + rr(62, 24, W - 102, H - 58, 5, `fill="none" stroke="${A.m}" stroke-width="1.100" opacity=".9"`)
        + [[48, 7, 1, 1], [W - 22, 7, -1, 1], [48, H - 17, 1, -1], [W - 22, H - 17, -1, -1]].map(q => coin(q[0], q[1], q[2], q[3], A, .92)).join('') + rond(cx, cy, R + r + 5, `fill="${c.b}" stroke="${A.m}" stroke-width="3"`) + rond(cx, cy, R + r, `fill="none" stroke="${A.m}" stroke-width="1" opacity=".8"`)
        + [...Array(n)].map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, b = a + 2 * Math.PI / n; return `<path d="M${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R}L${cx + Math.cos(b) * R} ${cy + Math.sin(b) * R}M${cx} ${cy}L${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R}" stroke="${A.m}" stroke-width="1.500" opacity=".75"/>`; }).join('')
        + rond(cx, cy, 25, `fill="${c.t}" stroke="${A.m}" stroke-width="2.500"`) + signe('magie', 'lune', cx, cy, 34, A.m, u + 'l')}; }},
  tablette: {nom: 'Tablette de pierre', f(n, c, u){ const w = 78, g = 14, cols = n <= 4 ? n : 3, rgs = Math.ceil(n / cols), W = cols * w + (cols - 1) * g + 84, H = rgs * w + (rgs - 1) * g + 104, s = [];
    for(let i = 0; i < n; i++){ const r = Math.floor(i / cols), k = r === rgs - 1 ? n - r * cols : cols, X = rangee(k, w, g, W); s.push({x: X[i - r * cols], y: 52 + r * (w + g), w, h: w, t: 'pierre'}); }
    const e = (x, y) => `${x} ${y}`, Q = ['M' + e(12, 20), 'L' + e(44, 7), e(W * .34, 11), e(W * .52, 5), e(W * .74, 12), e(W - 26, 6), e(W - 7, 26), e(W - 12, H * .36), e(W - 5, H * .55), e(W - 13, H * .8), e(W - 20, H - 12), e(W * .7, H - 6), e(W * .48, H - 13), e(W * .24, H - 5), e(22, H - 14), e(6, H - 34), e(13, H * .58), e(5, H * .34), 'Z'].join(' ');
    return {W, H, s, mobile: '', ouvre: '', dessin: `<path d="${Q}" fill="url(#${u}m)" stroke="${c.t}" stroke-width="3.500" stroke-linejoin="round"/><path d="${Q}" transform="translate(${W * .02} ${H * .02}) scale(.96)" fill="none" stroke="${c.h}" stroke-width="2" opacity=".6"/>`
        + [29, H - 29].map(y => `<path d="M34 ${y - 6}H${W - 34}M34 ${y + 6}H${W - 34}" stroke="${c.t}" stroke-width="1.500" opacity=".6"/>` + [...Array(Math.floor((W - 76) / 17))].map((_, i) => `<path d="M${40 + i * 17} ${y + 4}l5 -8l5 8" fill="none" stroke="${c.t}" stroke-width="1.500" opacity=".6"/>`).join('')).join('')
        + `<path d="M${W - 12} ${H * .36}l-15 10l4 14l-12 9M${W * .24} ${H - 6}l7 -14l-5 -9M44 8l3 12l-8 9" fill="none" stroke="${c.t}" stroke-width="1.800" opacity=".7"/>` + [[14, H - 26, 15], [30, H - 13, 11], [W - 21, 18, 12]].map(q => rond(q[0], q[1], q[2], 'fill="#6f8b4a" opacity=".45"')).join('')}; }},
  astres: {nom: 'Cadran des astres', f(n, c, u){ const W = 340, H = 340, o = 170, R = 100, r = n > 5 ? 32 : 35, A = T.laiton;
    return {W, H, s: [...Array(n)].map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return {x: o + Math.cos(a) * R - r, y: o + Math.sin(a) * R - r, w: r * 2, h: r * 2, t: 'chaton'}; }), ouvre: 'rotate(180deg)', centre: [o, o],
      mobile: [0, 45].map(a => `<path transform="rotate(${a} ${o} ${o})" d="M${o} ${o - (a ? 34 : 50)}L${o + 8} ${o - 8}L${o + (a ? 34 : 50)} ${o}L${o + 8} ${o + 8}L${o} ${o + (a ? 34 : 50)}L${o - 8} ${o + 8}L${o - (a ? 34 : 50)} ${o}L${o - 8} ${o - 8}Z" fill="url(#${u}a)" stroke="${A.t}" stroke-width="2" stroke-linejoin="round"/>`).reverse().join('') + rond(o, o, 14, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="2"`) + rond(o - 3, o - 4, 4, 'fill="#fff" opacity=".7"'),
      dessin: rond(o, o, 165, `fill="url(#${u}a)" stroke="${A.t}" stroke-width="3.500"`) + [...Array(72)].map((_, i) => { const a = i * 5 * Math.PI / 180, q = i % 6 ? 152 : 146; return `<path d="M${o + Math.cos(a) * 160} ${o + Math.sin(a) * 160}L${o + Math.cos(a) * q} ${o + Math.sin(a) * q}" stroke="${A.t}" stroke-width="${i % 6 ? 1.2 : 2.6}"/>`; }).join('') + rond(o, o, 142, `fill="url(#${u}m)" stroke="${A.t}" stroke-width="3"`)
        + [[92, 92, 2], [250, 80, 1.600], [262, 244, 2.200], [84, 236, 1.700], [170, 52, 1.200], [120, 60, 1.200], [226, 120, 1.300], [112, 210, 1.400], [230, 280, 1.200], [170, 262, 1.500], [60, 150, 1.300], [284, 170, 1.500]].map(q => rond(q[0], q[1], q[2], `fill="${c.h}"`)).join('') + rond(o, o, R, `fill="none" stroke="${A.m}" stroke-width="1.800" stroke-dasharray="3 6"`) + rond(o, o, 58, `fill="none" stroke="${A.m}" stroke-width="1.600"`)}; }},
  nu: {nom: 'Juste les molettes', f(n){ const w = 62, g = 8, W = n * w + (n - 1) * g + 8, H = 112; return {W, H, s: rangee(n, w, g, W).map(x => ({x, y: 4, w, h: 104, t: 'roue'})), mobile: '', ouvre: '', dessin: ''}; }}
};

/* ---------- la palette (rangée par signes) ---------- */
// V124.215 (Luc : « la planche de proposition […] ne sera pas surchargée de choses équivalentes ») : chaque objet UNE fois par sorte de signes ; le nombre de réponses se demande après l'avoir touché
const CATALOGUE = [
  ['chiffres', 'cadenas', 'laiton'], ['chiffres', 'coffre', 'fer'], ['chiffres', 'digicode', 'fer'], ['chiffres', 'cryptex', 'laiton'], ['chiffres', 'nu', 'laiton'],
  ['lettres', 'cadenas', 'argent'], ['lettres', 'cryptex', 'or'], ['lettres', 'coffret', 'bois'], ['lettres', 'digicode', 'laiton'], ['lettres', 'nu', 'laiton'],
  ['couleurs', 'fioles', 'bois'], ['couleurs', 'coffret', 'rubis'], ['couleurs', 'astres', 'nuit'], ['couleurs', 'grimoire', 'emeraude'], ['couleurs', 'cadenas', 'nuit'], ['couleurs', 'nu', 'fer'],
  ['hiero', 'tablette', 'pierre'], ['hiero', 'cryptex', 'or'], ['hiero', 'coffret', 'nuit'], ['hiero', 'grimoire', 'rubis'], ['hiero', 'cadenas', 'laiton'],
  ['magie', 'grimoire', 'nuit'], ['magie', 'astres', 'emeraude'], ['magie', 'fioles', 'bois'], ['magie', 'cadenas', 'or'], ['magie', 'coffret', 'bois'],
  ['runes', 'tablette', 'pierre'], ['runes', 'grimoire', 'fer'], ['runes', 'digicode', 'pierre'], ['runes', 'cryptex', 'argent'],
  ['romains', 'coffre', 'nuit'], ['romains', 'astres', 'laiton'], ['romains', 'tablette', 'pierre'], ['romains', 'cadenas', 'fer']
].map(([jeu, forme, teinte]) => ({id: forme + '-' + jeu, nom: F[forme].nom, jeu, forme, n: forme === 'coffre' ? 3 : forme === 'astres' ? 5 : 4, teinte}));
const PAS = {chiffres: [2, 7, 4, 1, 8, 5], lettres: [11, 20, 13, 4, 18, 0], couleurs: [1, 3, 0, 2, 4, 5], hiero: [0, 4, 7, 1, 10, 5], magie: [0, 5, 1, 3, 11, 4], runes: [9, 0, 3, 6, 10, 1], romains: [2, 6, 9, 0, 4, 11]};   // une solution de départ, variée (Luc la change)

function norm(x){ const b = x && typeof x === 'object' ? clone(x) : {}; if(!F[b.forme]) b.forme = 'cadenas'; if(!JEUX[b.jeu]) b.jeu = 'chiffres'; b.n = Math.max(2, Math.min(6, Math.round(+b.n) || 4)); if(!T[b.teinte]) b.teinte = 'laiton';
  const S = JEUX[b.jeu].signes; if(Array.isArray(b.signes)){ b.signes = b.signes.filter(k => S.includes(k)); if(b.signes.length < 3) delete b.signes; }
  const dispo = b.signes || S, sol = Array.isArray(b.sol) ? b.sol : []; b.sol = [...Array(b.n)].map((_, i) => dispo.includes(sol[i]) ? sol[i] : dispo[PAS[b.jeu][i] % dispo.length]);
  if(!(b.fond && ['plein', 'flou'].includes(b.fond.sorte))) delete b.fond; if(b.fini && !/^(suivant|rien|p:.+)$/.test(b.fini)) delete b.fini; return b; }
function signesDe(b){ const S = JEUX[b.jeu].signes, L = b.signes || S; if(!F[b.forme].clavier || L.length <= 11) return L;   // un clavier : 11 touches au plus, avec celles de la solution
  const G = new Set(b.sol); for(let i = 0; G.size < 11 && i < L.length * 3; i++) G.add(L[(i * 7 + 2) % L.length]); return S.filter(k => G.has(k)); }
function depart(b){ const L = signesDe(b); if(F[b.forme].clavier) return []; const p = L.length % 3 ? 3 : 5, e = [...Array(b.n)].map((_, i) => (2 + i * p) % L.length); if(e.every((k, i) => L[k] === b.sol[i])) e[0] = (e[0] + 1) % L.length; return e; }
const geo = b => F[b.forme].f(b.n, T[b.teinte], 'x');
const ratio = b => { const g = geo(norm(b)); return g.W / g.H; };

/* ---------- le dessin entier ---------- */
function caseSVG(b, c0, q, k, u, i, vide, peint){   // peint (V124.216) : ChatGPT a déjà peint la case : on n'y pose que le signe, et l'ombre de la molette ; encre claire si ses cases sont sombres
  const c = b.encre === 'claire' && peint ? Object.assign({}, c0, {e: '#fff3d2'}) : c0;   // une case et son signe ; k : le rang du signe (undefined : vide)
  const L = signesDe(b), N = L.length, col = b.jeu === 'couleurs', cx = q.x + q.w / 2, cy = q.y + q.h / 2, id = u + 'c' + i, S = (j, y, s, op) => { const z = L[((j % N) + N) % N]; return `<g opacity="${op}">${signe(b.jeu, z, cx, y, s, c.e, id + '_' + (j - k))}</g>`; };
  if(q.t === 'roue'){ const s = Math.min(q.w * .98, q.h * .52), p = q.h * .47, f = col ? ['#0b0908', '#4a3f36'] : c.f;
    return `<defs>${lg(id + 'f', [[0, f[0]], [.24, eclat(f[1], -.28)], [.5, f[1]], [.76, eclat(f[1], -.28)], [1, f[0]]], true)}<clipPath id="${id}k">${rr(q.x, q.y, q.w, q.h, 8)}</clipPath></defs>` + (peint ? '' : rr(q.x, q.y, q.w, q.h, 8, `fill="url(#${id}f)" stroke="${c.t}" stroke-width="2"`))
      + `<g clip-path="url(#${id}k)"><g class="bs-r">${vide ? '' : S(k - 1, cy - p, s * .72, .42) + S(k, cy, s, 1) + S(k + 1, cy + p, s * .72, .42)}</g>${rr(q.x, q.y, q.w, q.h, 8, `fill="url(#${u}o)"`)}</g>`
      + (vide ? '' : `<path d="M${q.x + 3} ${cy - s * .53}H${q.x + q.w - 3}M${q.x + 3} ${cy + s * .53}H${q.x + q.w - 3}" stroke="${col ? '#cdb98f' : c.t}" stroke-width="1.200" opacity=".5"/>` + [-1, 1].map(d => `<path class="bs-fl" d="M${cx - 6} ${cy + d * (q.h / 2 - 7)}L${cx} ${cy + d * (q.h / 2 - 2.500)}L${cx + 6} ${cy + d * (q.h / 2 - 7)}" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`).join('')); }
  const R = q.w / 2, A = b.forme === 'grimoire' ? T.or : b.forme === 'coffre' ? T.argent : T.laiton;
  if(q.t === 'chaton' || q.t === 'cadran'){ const cad = q.t === 'cadran', r = R * (cad ? .74 : .8);
    if(peint && !vide) return `<g class="bs-r">${S(k, cy, r * (col ? 1.98 : 1.6), 1)}</g>`;
    return `<defs>${rg(id + 'f', col ? [[0, '#4b4038'], [1, '#0d0a08']] : [[0, c.f[1]], [.7, eclat(c.f[1], -.1)], [1, eclat(c.f[1], -.45)]], .42, .36)}</defs>` + rond(cx, cy, R - 1, `fill="url(#${u}${cad ? 's' : 'a'})" stroke="${A.t}" stroke-width="2"`)
      + (cad ? [...Array(24)].map((_, z) => { const a = z * 15 * Math.PI / 180; return `<path d="M${cx + Math.cos(a) * (R - 2.500)} ${cy + Math.sin(a) * (R - 2.500)}L${cx + Math.cos(a) * (R - (z % 6 ? 6 : 8.500))} ${cy + Math.sin(a) * (R - (z % 6 ? 6 : 8.500))}" stroke="${A.t}" stroke-width="1.300"/>`; }).join('') : [...Array(4)].map((_, z) => { const a = (45 + z * 90) * Math.PI / 180; return rond(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3), 3.200, `fill="${A.h}" stroke="${A.t}" stroke-width="1.100"`); }).join(''))
      + rond(cx, cy, r, `fill="url(#${id}f)" stroke="${A.t}" stroke-width="1.800"`) + `<g class="bs-r">${vide ? '' : S(k, cy, r * (col ? 1.98 : 1.6), 1)}</g>`; }
  if(q.t === 'pierre' && peint && !vide) return `<g class="bs-r">${S(k, cy, q.w * .8, 1)}</g>`;
  if(q.t === 'pierre') return `<defs>${lg(id + 'f', [[0, eclat(c.m, -.22)], [1, eclat(c.h, -.02)]])}</defs>` + rr(q.x - 3, q.y - 3, q.w + 6, q.h + 6, 9, `fill="${c.t}" opacity=".75"`) + rr(q.x, q.y, q.w, q.h, 7, `fill="url(#${id}f)" stroke="${c.t}" stroke-width="2"`) + `<path d="M${q.x + 5} ${q.y + q.h - 6}V${q.y + 5}H${q.x + q.w - 6}" fill="none" stroke="#fff" stroke-width="2" opacity=".45"/><path d="M${q.x + 6} ${q.y + q.h - 4}H${q.x + q.w - 4}V${q.y + 6}" fill="none" stroke="${c.t}" stroke-width="2" opacity=".4"/><g class="bs-r">${vide ? '' : S(k, cy, q.w * .8, 1)}</g>`;
  if(q.t === 'ecran'){ const v = k !== undefined && !vide; return rr(q.x, q.y, q.w, q.h, 6, `fill="${v ? (col ? '#1b1713' : c.f[1]) : '#1a2024'}" stroke="#000" stroke-width="1.600"`) + (v ? `<g class="bs-r">${S(k, cy, Math.min(q.w * .95, q.h * .8), 1)}</g>` : vide ? '' : `<path d="M${q.x + q.w * .28} ${q.y + q.h - 13}H${q.x + q.w * .72}" stroke="#7f8b90" stroke-width="3" stroke-linecap="round"/>`) + `<path d="M${q.x + 3} ${q.y + 4}H${q.x + q.w - 3}" stroke="#fff" stroke-width="1.600" opacity=".35"/>`; }
  if(q.t === 'fiole'){ const z = L[((k || 0) % N + N) % N], C = col ? COUL[z] : '#d7a64a', by = q.y + 122, r = 38;   // la couleur est dans le verre ; un autre signe, sur l'étiquette
    const V = `M${cx - 11} ${q.y + 22}V${by - r * .92}A${r} ${r} 0 1 0 ${cx + 11} ${by - r * .92}V${q.y + 22}Z`;
    return `<defs><clipPath id="${id}k"><path d="${V}"/></clipPath>${vide ? '' : rg(id + 'l', [[0, eclat(C, .5)], [.5, C], [1, eclat(C, -.42)]], .36, .38)}</defs><path d="${V}" fill="#dcebf0" opacity=".34"/>`
      + (vide ? '' : `<g class="bs-r" clip-path="url(#${id}k)"><path d="M${q.x} ${by - 22}q10 -6 20.500 0t20.500 0t20.500 0t20.500 0V${q.y + q.h}H${q.x}Z" fill="url(#${id}l)"/>${[[-14, 6, 4], [10, 14, 3], [4, -6, 2.400], [-4, 20, 2.600], [17, -2, 2]].map(o => rond(cx + o[0], by + o[1], o[2], 'fill="#fff" opacity=".45"')).join('')}</g>`)
      + `<path d="${V}" fill="none" stroke="#e9f6fa" stroke-width="4.500" opacity=".85"/><path d="${V}" fill="none" stroke="#33505a" stroke-width="1.600" opacity=".8"/><path d="M${cx - 27} ${by + 6}Q${cx - 30} ${by - 16} ${cx - 12} ${by - 27}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`
      + rr(cx - 15, q.y + 17, 30, 8, 3.500, 'fill="#dbe9ee" stroke="#33505a" stroke-width="1.500"') + rr(cx - 10, q.y + 1, 20, 18, 4, 'fill="#b98246" stroke="#4d2b10" stroke-width="1.800"') + (col || vide ? '' : rr(cx - 23, by - 15, 46, 40, 4, 'fill="#f8ecce" stroke="#8b6a35" stroke-width="1.600"') + `<g>${signe(b.jeu, z, cx, by + 5, 38, '#3a260a', id)}</g>`); }
  return ''; }
function defs(u, c){ const A = T.laiton, S = T.argent;
  return lg(u + 'm', [[0, c.h], [.28, c.m], [.62, eclat(c.m, .12)], [1, c.b]]) + lg(u + 'm2', [[0, c.m], [.5, eclat(c.m, .16)], [1, eclat(c.b, .08)]]) + lg(u + 'v', [[0, c.b], [.22, c.m], [.4, c.h], [.6, c.m], [1, c.b]], true) + lg(u + 'a', [[0, A.h], [.45, A.m], [1, A.b]]) + lg(u + 's', [[0, S.h], [.45, S.m], [1, S.b]])
    + lg(u + 'o', [[0, '#000', .5], [.2, '#000', .08], [.42, '#fff', .14], [.55, '#fff', 0], [.8, '#000', .08], [1, '#000', .5]], true)
    + `<filter id="${u}aq" x="-18%" y="-18%" width="136%" height="136%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.500" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".011 .019" numOctaves="4" seed="3" result="p"/><feColorMatrix in="p" type="matrix" values="0 0 0 0 .16  0 0 0 0 .1  0 0 0 0 .05  1.150 0 0 0 -.5" result="q"/><feComposite in="q" in2="d" operator="in" result="g"/><feMerge><feMergeNode in="d"/><feMergeNode in="g"/></feMerge></filter>`; }
// o : {etat, src (sa peinture), vide (la maquette pour ChatGPT : les cases vides), titre}
function svg(b0, o){ const b = norm(b0), c = T[b.teinte], u = 'bs' + (++NU), g = F[b.forme].f(b.n, c, u), O = o || {}, e = O.etat || depart(b), L = signesDe(b), clav = F[b.forme].clavier, aq = ` filter="url(#${u}aq)"`, px = v => Math.round(v * 10) / 10;
  const mob = g.mobile ? `<g class="bs-mob"${g.centre ? ` style="transform-origin:${px(g.centre[0])}px ${px(g.centre[1])}px"` : ''} data-ouvre="${g.ouvre || ''}"${aq}>${g.mobile}</g>` : '', peint = !!O.src;
  const pad = clav && !peint ? g.touches.map((q, i) => { const j = i < 9 ? i : i === 9 ? -1 : i - 1, k = b.jeu === 'chiffres' ? (i < 9 ? L.indexOf(String(i + 1)) : i === 10 ? L.indexOf('0') : -2) : j < 0 ? -1 : j < L.length ? j : -2, eff = i === 9; if(k === -2 && !eff) return '';
      return `<g class="bs-t" data-k="${eff ? 'x' : k}" role="button" tabindex="0" aria-label="${eff ? 'Effacer' : mot(b.jeu, L[k])}">${rr(q.x, q.y + 3, q.w, q.h, 11, `fill="${c.t}"`)}<g class="bs-tc">${rr(q.x, q.y, q.w, q.h, 11, `fill="${b.jeu === 'couleurs' && !eff ? '#2a231d' : `url(#${u}k)`}" stroke="${c.t}" stroke-width="1.800"`)}${O.vide ? '' : eff ? `<path d="M${q.x + 17} ${q.y + q.h / 2}l10 -11h17v22h-17zM${q.x + 31} ${q.y + q.h / 2 - 5}l9 10m0 -10l-9 10" fill="none" stroke="${c.e}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>` : signe(b.jeu, L[k], q.x + q.w / 2, q.y + q.h / 2, 44, c.e, u + 't' + i)}</g></g>`; }).join('') : '';
  const cases = g.s.map((q, i) => `<g class="bs-c" data-i="${i}"${clav ? '' : ' role="slider" tabindex="0"'}>${caseSVG(b, c, q, e[i], u, i, O.vide, peint)}<rect class="bs-z" x="${q.x - 3}" y="${q.y - 3}" width="${q.w + 6}" height="${q.h + 6}" fill="transparent"/></g>`).join('');
  return `<svg class="bs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px(g.W)} ${px(g.H)}" preserveAspectRatio="xMidYMid meet" data-u="${u}"${O.titre ? ` aria-label="${O.titre}"` : ''}><defs>${defs(u, c)}${clav ? lg(u + 'k', [[0, c.f[1]], [1, eclat(c.f[1], -.24)]], true) : ''}</defs>`
    + (peint ? `<image class="bs-corps" href="${O.src}" x="0" y="0" width="${px(g.W)}" height="${px(g.H)}" preserveAspectRatio="none"/>` : (g.lumiere ? `<g class="bs-lum">${g.lumiere}</g>` : '') + (g.avant ? mob : '') + `<g class="bs-corps"${aq}>${g.dessin}</g>` + (g.avant ? '' : mob)) + (g.voyant && !peint ? rond(g.voyant[0], g.voyant[1], 5, `class="bs-voy" fill="#8a2f26" stroke="${c.t}" stroke-width="1.500"`) : '')
    + cases + (peint ? '' : g.devant ? `<g class="bs-dev"${aq}>${g.devant}</g>` : '') + pad + '</svg>'; }

/* ---------- la boîte qui se joue ---------- */
let AC = null;
function clic(f, d, v){ try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(60, f * .6), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); }catch(e){} }
const vibrer = m => { try{ if(navigator.vibrate) navigator.vibrate(m); }catch(e){} };
// n : où la poser ; o : {src, edition, etat, ouverte, quandEtat(etat), quandOuverte()}
function monter(n, b0, o){ const b = norm(b0), L = signesDe(b), N = L.length, clav = F[b.forme].clavier, c = T[b.teinte]; let e = Array.isArray(o.etat) && o.etat.length === b.n && !clav ? o.etat.map(k => ((k % N) + N) % N) : depart(b), fini = false, tv = 0, bouge = null;
  let h = n.querySelector(':scope > .bs-h'); if(!h){ h = document.createElement('div'); h.className = 'bs-h'; n.appendChild(h); } h.className = 'bs-h' + (b.fond ? ' bs-' + b.fond.sorte : ''); h.style.setProperty('--bs-f', b.fond && /^#[0-9a-f]{6}$/i.test(b.fond.couleur || '') ? b.fond.couleur : '#14231f');
  h.innerHTML = svg(b, {etat: e, src: o.src}); const S = h.firstElementChild, u = S.dataset.u, g = F[b.forme].f(b.n, c, u);
  const dire = i => { const q = S.querySelector('.bs-c[data-i="' + i + '"]'); if(q && !clav){ q.setAttribute('aria-label', 'Molette ' + (i + 1) + ' : ' + mot(b.jeu, L[e[i]])); q.setAttribute('aria-valuetext', mot(b.jeu, L[e[i]])); } };
  const refaire = (i, d) => { const q = S.querySelector('.bs-c[data-i="' + i + '"]'); if(!q) return; const z = q.querySelector('.bs-z'); q.innerHTML = caseSVG(b, c, g.s[i], e[i], u, i, false, !!o.src); q.appendChild(z); dire(i);
    const r = q.querySelector('.bs-r'); if(r && d && r.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) r.animate(g.s[i].t === 'roue' ? [{transform: 'translateY(' + d * g.s[i].h * .47 + 'px)'}, {transform: 'none'}] : [{opacity: .15}, {opacity: 1}], {duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)'}); };
  const juste = () => e.length === b.n && e.every((k, i) => L[k] === b.sol[i]);
  const ouvrir = vite => { if(fini) return; fini = true; h.classList.add('bs-ouverte'); const m = S.querySelector('.bs-mob'); if(m && m.dataset.ouvre) m.style.transform = m.dataset.ouvre; const v = S.querySelector('.bs-voy'); if(v) v.setAttribute('fill', '#3ec46d');
    if(!vite){ [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => clic(f, .35, .12), 120 + i * 95)); vibrer([30, 40, 60]); if(o.quandOuverte) setTimeout(o.quandOuverte, 1500); } };
  const rate = () => { h.classList.remove('bs-non'); void h.offsetWidth; h.classList.add('bs-non'); clic(150, .22, .16); vibrer([40, 40, 40]); };
  const verifier = () => { clearTimeout(tv); if(juste()) tv = setTimeout(() => { if(juste()) ouvrir(); }, clav ? 260 : 520); else if(clav && e.length === b.n) tv = setTimeout(() => { rate(); e = []; g.s.forEach((_, i) => refaire(i, 0)); }, 420); };
  const tourner = (i, d) => { if(fini) return; e[i] = (e[i] + d + N) % N; refaire(i, d); clic(900, .035, .05); vibrer(8); if(o.quandEtat) o.quandEtat(e.slice()); verifier(); };
  const taper = k => { if(fini || (e.length >= b.n && k !== 'x')) return; if(k === 'x'){ if(!e.length) return; e.pop(); refaire(e.length, 0); clic(420, .05, .06); return; } e.push(+k); refaire(e.length - 1, 1); clic(760 + (+k) * 22, .06, .07); vibrer(10); verifier(); };
  g.s.forEach((_, i) => dire(i)); if(o.ouverte) ouvrir(true); if(o.edition) return {ouvrir: () => {}};
  h.classList.add('bs-joue'); S.addEventListener('pointerdown', ev => { if(fini) return; const t = ev.target.closest('.bs-t'), q = ev.target.closest('.bs-c'); if(t){ ev.preventDefault(); t.classList.add('bas'); setTimeout(() => t.classList.remove('bas'), 130); taper(t.dataset.k); return; }
    if(!q || clav){ if(!clav && ev.target.closest('.bs-mob,.bs-corps,.bs-dev')) { if(!juste()) rate(); } return; } ev.preventDefault(); try{ S.setPointerCapture(ev.pointerId); }catch(x){} const r = q.querySelector('.bs-z').getBoundingClientRect(); bouge = {i: +q.dataset.i, y: ev.clientY, y0: ev.clientY, pas: r.height * (g.s[+q.dataset.i].t === 'roue' ? .4 : .5), haut: ev.clientY < r.top + r.height / 2, n: 0}; });
  S.addEventListener('pointermove', ev => { if(!bouge) return; const d = ev.clientY - bouge.y; if(Math.abs(d) >= bouge.pas){ const k = Math.trunc(d / bouge.pas); bouge.y += k * bouge.pas; bouge.n++; for(let z = 0; z < Math.abs(k); z++) tourner(bouge.i, k > 0 ? -1 : 1); } });
  const lacher = ev => { if(!bouge) return; const q = bouge; bouge = null; if(ev.type === 'pointerup' && !q.n && Math.abs(ev.clientY - q.y0) < 9) tourner(q.i, g.s[q.i].t === 'roue' && q.haut ? -1 : 1); }; S.addEventListener('pointerup', lacher); S.addEventListener('pointercancel', lacher);
  S.addEventListener('wheel', ev => { const q = ev.target.closest('.bs-c'); if(!q || clav || fini) return; ev.preventDefault(); tourner(+q.dataset.i, (ev.deltaY || ev.deltaX) > 0 ? 1 : -1); }, {passive: false});
  S.addEventListener('keydown', ev => { const q = ev.target.closest('.bs-c'), t = ev.target.closest('.bs-t'); if(q && !clav && /^Arrow(Up|Down)$/.test(ev.key)){ ev.preventDefault(); tourner(+q.dataset.i, ev.key === 'ArrowUp' ? -1 : 1); } else if(t && /^( |Enter)$/.test(ev.key)){ ev.preventDefault(); taper(t.dataset.k); } });
  S.addEventListener('click', ev => ev.stopPropagation());
  return {ouvrir}; }

const CSS = `.bs-h{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;border-radius:inherit}.bs{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 6px 9px rgba(0,0,0,.45))}
.bs-h.bs-plein,.bs-h.bs-flou{border-radius:18px;padding:5%;box-sizing:border-box}.bs-h.bs-plein{background:var(--bs-f)}.bs-h.bs-flou{background:color-mix(in srgb,var(--bs-f) 42%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.bs-joue .bs{pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}.bs-joue .bs-c,.bs-joue .bs-t{cursor:pointer;outline:none}.bs-joue .bs-c:focus-visible .bs-z{stroke:#fff;stroke-width:3}.bs-t:focus-visible .bs-tc{filter:brightness(1.15)}.bs-t .bs-tc{transition:transform .08s}.bs-t.bas .bs-tc{transform:translateY(3px)}
.bs-mob{transition:transform .8s cubic-bezier(.3,1.4,.5,1)}.bs-lum{opacity:0;transition:opacity .6s}.bs-ouverte .bs-lum{opacity:1}.bs-ouverte .bs{animation:bsOui 1.1s ease-out both}.bs-non{animation:bsNon .42s}
@keyframes bsOui{0%{filter:drop-shadow(0 6px 9px rgba(0,0,0,.45))}40%{filter:drop-shadow(0 0 20px #ffe08a) brightness(1.16)}100%{filter:drop-shadow(0 0 9px rgba(255,224,138,.85))}}@keyframes bsNon{20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){.bs-mob{transition:none}.bs-non,.bs-ouverte .bs{animation:none}}`;
{ const s = document.createElement('style'); s.id = 'boitesCSS'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }

window.Boites = {JEUX, TEINTES: T, FORMES: F, CATALOGUE, COUL, norm, signesDe, depart, geo, ratio, svg, monter, mot,
  signeSVG: (jeu, k, s) => `<svg viewBox="0 0 48 48" width="${s || 30}" height="${s || 30}" aria-hidden="true">${signe(jeu, k, 24, 24, 46, 'currentColor', 'sg' + (++NU))}</svg>`,
  deCatalogue: (id, n) => { const x = CATALOGUE.find(y => y.id === id) || CATALOGUE[0]; return norm({forme: x.forme, jeu: x.jeu, n: n || x.n, teinte: x.teinte}); }};
})();
