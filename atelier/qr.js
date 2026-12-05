/* Le QR code de l'atelier (V11, demandé par Luc le 05/12/2026) : le lien d'un jeu en ligne, à scanner avec un téléphone.
   Fait à la main, sans bibliothèque : mode « octets » (UTF-8), correction de niveau M (15 %), versions 1 à 10 (jusqu'à 213 octets).
   Suit la norme ISO/IEC 18004 et l'algorithme de Project Nayuki (réécrit ici).
   QR.matrice(texte) → {taille, version, masque, m}  (m[y][x] : true = carré noir)
   QR.dessiner(canvas, texte, {px, titre}) : le dessine, avec la marge blanche de 4 carrés (et un titre dessous, s'il y en a un). */
(function(){
'use strict';
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];   // mots de correction par bloc (niveau M), versions 1 à 10
const BLOCS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];           // nombre de blocs (niveau M)
function brutes(v){   // les carrés libres pour les données et la correction
  let r = (16*v + 128)*v + 64;
  if(v >= 2){ const n = Math.floor(v/7) + 2; r -= (25*n - 10)*n - 55; if(v >= 7) r -= 36; }
  return r;
}
const donnees = v => Math.floor(brutes(v)/8) - ECC[v]*BLOCS[v];
function mul(x, y){   // multiplication dans GF(256), polynôme 0x11D
  let z = 0;
  for(let i = 7; i >= 0; i--){ z = (z << 1) ^ ((z >>> 7)*0x11D); z ^= ((y >>> i) & 1)*x; }
  return z;
}
function diviseur(d){
  const r = new Array(d).fill(0); r[d - 1] = 1; let racine = 1;
  for(let i = 0; i < d; i++){
    for(let j = 0; j < d; j++){ r[j] = mul(r[j], racine); if(j + 1 < d) r[j] ^= r[j + 1]; }
    racine = mul(racine, 2);
  }
  return r;
}
function reste(data, div){
  const r = div.map(() => 0);
  for(const b of data){ const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }
  return r;
}
function inverse(k, x, y){
  switch(k){
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x/3) + Math.floor(y/2)) % 2 === 0;
    case 5: return x*y % 2 + x*y % 3 === 0;
    case 6: return (x*y % 2 + x*y % 3) % 2 === 0;
    default: return ((x + y) % 2 + x*y % 3) % 2 === 0;
  }
}
function penalite(m, n){   // les 4 règles de la norme : on garde le masque le plus facile à lire
  let p = 0, noirs = 0;
  const ligne = lire => {
    let suite = 1;
    for(let i = 1; i <= n; i++){
      if(i < n && lire(i) === lire(i - 1)) suite++;
      else { if(suite >= 5) p += suite - 2; suite = 1; }
    }
    for(let i = 0; i + 11 <= n; i++){
      let t = ''; for(let k = 0; k < 11; k++) t += lire(i + k) ? '1' : '0';
      if(t === '10111010000' || t === '00001011101') p += 40;
    }
  };
  for(let y = 0; y < n; y++) ligne(i => m[y][i]);
  for(let x = 0; x < n; x++) ligne(i => m[i][x]);
  for(let y = 0; y < n - 1; y++) for(let x = 0; x < n - 1; x++){ const c = m[y][x]; if(c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
  for(let y = 0; y < n; y++) for(let x = 0; x < n; x++) if(m[y][x]) noirs++;
  const tout = n*n; p += 10*(Math.ceil(Math.abs(noirs*20 - tout*10)/tout) - 1);
  return p;
}

function matrice(texte){
  const octets = Array.from(new TextEncoder().encode(String(texte)));
  let v = 1;
  while(v <= 10 && 4 + (v < 10 ? 8 : 16) + 8*octets.length > donnees(v)*8) v++;
  if(v > 10) throw new Error('Trop long pour le QR code');
  // les bits : le mode (0100 = octets), la longueur, les octets, la fin, puis le remplissage (0xEC, 0x11…)
  const bits = [], ajout = (val, n) => { for(let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  ajout(4, 4); ajout(octets.length, v < 10 ? 8 : 16); octets.forEach(o => ajout(o, 8));
  const cap = donnees(v)*8;
  ajout(0, Math.min(4, cap - bits.length)); ajout(0, (8 - bits.length % 8) % 8);
  for(let o = 0xEC; bits.length < cap; o ^= 0xEC ^ 0x11) ajout(o, 8);
  const mots = [];
  for(let i = 0; i < bits.length; i += 8){ let o = 0; for(let k = 0; k < 8; k++) o = (o << 1) | bits[i + k]; mots.push(o); }
  // les blocs et leur correction (Reed-Solomon), puis on les entrelace
  const nb = BLOCS[v], ec = ECC[v], brut = Math.floor(brutes(v)/8), courts = nb - brut % nb, lc = Math.floor(brut/nb), div = diviseur(ec), blocs = [];
  for(let i = 0, k = 0; i < nb; i++){
    const d = mots.slice(k, k + lc - ec + (i < courts ? 0 : 1)); k += d.length;
    const e = reste(d, div); if(i < courts) d.push(0);
    blocs.push(d.concat(e));
  }
  const tous = [];
  for(let i = 0; i < blocs[0].length; i++) blocs.forEach((b, j) => { if(i !== lc - ec || j >= courts) tous.push(b[i]); });
  // la grille : les repères, le rythme, les alignements, le format, la version
  const n = v*4 + 17, m = [], f = [];
  for(let y = 0; y < n; y++){ m.push(new Array(n).fill(false)); f.push(new Array(n).fill(false)); }
  const poser = (x, y, noir) => { m[y][x] = noir; f[y][x] = true; };
  for(let i = 0; i < n; i++){ poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
  const repere = (x, y) => {
    for(let dy = -4; dy <= 4; dy++) for(let dx = -4; dx <= 4; dx++){
      const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy;
      if(xx >= 0 && xx < n && yy >= 0 && yy < n) poser(xx, yy, d !== 2 && d !== 4);
    }
  };
  repere(3, 3); repere(n - 4, 3); repere(3, n - 4);
  const al = [];
  if(v > 1){
    const na = Math.floor(v/7) + 2, pas = Math.floor((v*8 + na*3 + 5)/(na*4 - 4))*2;
    for(let p = n - 7; al.length < na - 1; p -= pas) al.unshift(p);
    al.unshift(6);
  }
  const der = al.length - 1;
  al.forEach((a, i) => al.forEach((b, j) => {
    if((i === 0 && j === 0) || (i === 0 && j === der) || (i === der && j === 0)) return;
    for(let dy = -2; dy <= 2; dy++) for(let dx = -2; dx <= 2; dx++) poser(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const format = k => {   // niveau M (00) et le masque, avec leur code BCH
    const d = k; let r = d;
    for(let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9)*0x537);
    const b = ((d << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
    for(let i = 0; i <= 5; i++) poser(8, i, bit(i));
    poser(8, 7, bit(6)); poser(8, 8, bit(7)); poser(7, 8, bit(8));
    for(let i = 9; i < 15; i++) poser(14 - i, 8, bit(i));
    for(let i = 0; i < 8; i++) poser(n - 1 - i, 8, bit(i));
    for(let i = 8; i < 15; i++) poser(8, n - 15 + i, bit(i));
    poser(8, n - 8, true);
  };
  format(0);
  if(v >= 7){
    let r = v; for(let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11)*0x1F25);
    const b = (v << 12) | r;
    for(let i = 0; i < 18; i++){ const c = ((b >>> i) & 1) === 1, a = n - 11 + i % 3, bb = Math.floor(i/3); poser(a, bb, c); poser(bb, a, c); }
  }
  // les données, en zigzag de deux colonnes, depuis le coin en bas à droite
  let i = 0;
  for(let dr = n - 1; dr >= 1; dr -= 2){
    if(dr === 6) dr = 5;
    for(let vert = 0; vert < n; vert++) for(let j = 0; j < 2; j++){
      const x = dr - j, monte = ((dr + 1) & 2) === 0, y = monte ? n - 1 - vert : vert;
      if(!f[y][x] && i < tous.length*8){ m[y][x] = ((tous[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  const masquer = k => { for(let y = 0; y < n; y++) for(let x = 0; x < n; x++) if(!f[y][x] && inverse(k, x, y)) m[y][x] = !m[y][x]; };
  let meilleur = 0, mini = Infinity;
  for(let k = 0; k < 8; k++){ masquer(k); format(k); const p = penalite(m, n); if(p < mini){ mini = p; meilleur = k; } masquer(k); }
  masquer(meilleur); format(meilleur);
  return {taille: n, version: v, masque: meilleur, m};
}

function dessiner(canvas, texte, o){
  o = o || {};
  const q = matrice(texte), px = o.px || 8, marge = 4, cote = (q.taille + 2*marge)*px, bas = o.titre ? px*6 : 0;
  canvas.width = cote; canvas.height = cote + bas;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#000';
  for(let y = 0; y < q.taille; y++) for(let x = 0; x < q.taille; x++) if(q.m[y][x]) g.fillRect((x + marge)*px, (y + marge)*px, px, px);
  if(o.titre){
    let t = Math.round(px*2.6);
    do { g.font = '600 ' + t + 'px Inter, system-ui, sans-serif'; t--; } while(t > 8 && g.measureText(o.titre).width > cote - 2*px*marge);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.titre, cote/2, cote + px*1.5);
  }
  return q;
}
window.QR = {matrice, dessiner};
})();
