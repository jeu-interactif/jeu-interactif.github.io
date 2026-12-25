/* CE QU'ON TOUCHE DANS UN 360° (V124.335)
   Luc, 25/12/2026 : « Les éléments n'étaient pas gravés sur la porte. Elle flottait sur le couloir des portraits. […] les traces de pas, quand ils sont dans une pièce, c'est pour regarder la pièce elle-même. C'est pas pour aller vers
   une autre pièce. C'est la porte. Quand je clique sur une porte que je peux aller sur une autre pièce » ; « il faut que le contrôleur vérifie à chaque fois que quand on clique sur une zone, on reste bien à l'endroit voulu, ou on va
   bien à l'endroit voulu ».
   UNE seule façon de décider, la même pour le jeu, pour l'atelier et pour le contrôleur :
   - des traces de pas : on reste dans la pièce, on la regarde d'un autre endroit ;
   - une porte, son nom gravé dessus : on passe dans la pièce d'à côté ;
   - un objet : l'objet.
   Une vue V = {yaw, pitch (degrés), zoom (1 à 3), w, h (px)} ; un 360° D = {indices: [{u, v, r}], sauts: [{u, v, vers}], portes: [{a, b, h, vs, vers, piece, nom}]}.
   Une porte : a et b, ses deux coins du bas (gauche, droit), en mètres autour de l'œil (x à droite, y en haut, -z devant) ; h, sa hauteur ; vs = [de, à], la part qu'on en voit (en mètres depuis a). */
(function(){
'use strict';
const OEIL = 1.6, R = Math.PI / 180, FOV = 75, MAXI = 6;
const cam = V => { const pt = -V.pitch * R, yw = V.yaw * R; return {cp: Math.cos(pt), sp: Math.sin(pt), cy: Math.cos(yw), sy: Math.sin(yw), K: Math.tan(FOV / V.zoom * Math.PI / 360)}; };
/* le rayon qui part de l'œil et passe par ce point de l'écran ; et l'inverse */
function rayon(V, px, py){ const c = cam(V), ux = px / V.w * 2 - 1, uy = 1 - py / V.h * 2; let x = ux * c.K * V.w / V.h, y = uy * c.K, z = -1; const n = Math.hypot(x, y, z); x /= n; y /= n; z /= n; [y, z] = [y * c.cp + z * c.sp, -y * c.sp + z * c.cp]; [x, z] = [x * c.cy - z * c.sy, x * c.sy + z * c.cy]; return [x, y, z]; }
function projeter(V, P){ const c = cam(V), x = P[0] * c.cy + P[2] * c.sy, z2 = -P[0] * c.sy + P[2] * c.cy, y = P[1] * c.cp - z2 * c.sp, z = P[1] * c.sp + z2 * c.cp; return z > -.05 ? null : [(x / -z / (c.K * V.w / V.h) + 1) / 2 * V.w, (1 - y / -z / c.K) / 2 * V.h]; }
const dir = (u, v) => { const lo = (u - .5) * 2 * Math.PI, la = (.5 - v) * Math.PI; return [Math.cos(la) * Math.sin(lo), Math.sin(la), -Math.cos(la) * Math.cos(lo)]; };
const uvDe = d => { const n = Math.hypot(...d) || 1; return [Math.atan2(d[0], -d[2]) / (2 * Math.PI) + .5, .5 - Math.asin(Math.max(-1, Math.min(1, d[1] / n))) / Math.PI]; };
const capDe = d => { const n = Math.hypot(...d) || 1; return {yaw: Math.atan2(d[0], -d[2]) / R, pitch: Math.asin(Math.max(-1, Math.min(1, d[1] / n))) / R}; };
const sol = (u, v) => { const d = dir(u, v); if(d[1] > -.03) return null; const t = -OEIL / d[1]; return [d[0] * t, d[2] * t]; };
const taillePas = L => Math.max(1, Math.min(2.2, L / 2.3));   // les traces de pas grandissent avec la distance (comme dans le dessin)
const pasVus = D => (D.sauts || []).filter(s => s && !s.piece && !s.cache && (q => q && Math.hypot(q[0], q[1]) < 14)(sol(+s.u, +s.v)));
const portesVues = D => (D.portes || []).filter(p => p && Array.isArray(p.a) && Array.isArray(p.b) && +p.h > .5 && (!Array.isArray(p.vs) || p.vs[1] - p.vs[0] > .12)).slice(0, MAXI);
/* le plan d'une porte : son axe (de gauche à droite), sa largeur, la part visible */
function plan(p){ const U = [p.b[0] - p.a[0], 0, p.b[2] - p.a[2]], W = Math.hypot(U[0], U[2]) || 1; U[0] /= W; U[2] /= W; const v = Array.isArray(p.vs) ? p.vs : [0, W]; return {U, W, N: [U[2], 0, -U[0]], g: Math.max(0, v[0]), d: Math.min(W, v[1])}; }
const pointPorte = (p, s, y) => { const q = plan(p); return [p.a[0] + q.U[0] * s, p.a[1] + y, p.a[2] + q.U[2] * s]; };
/* où, sur la porte, tombe ce rayon : {s (m depuis la gauche), y (m depuis le bas), t} */
function surPorte(p, d){ const q = plan(p), dn = d[0] * q.N[0] + d[2] * q.N[2]; if(Math.abs(dn) < 1e-4) return null; const t = (p.a[0] * q.N[0] + p.a[2] * q.N[2]) / dn; if(t <= 0) return null; const P = [d[0] * t - p.a[0], d[1] * t - p.a[1], d[2] * t - p.a[2]]; return {s: P[0] * q.U[0] + P[2] * q.U[2], y: P[1], t, q}; }

/* ce qu'on touche ici : {k: 'pas' | 'porte' | 'indice', x} ou rien. D'abord ce qui est exactement sous le doigt ; ensuite ce qui en est tout près (un doigt est large). */
function toucher(V, D, px, py){ const d = rayon(V, px, py), S = [];
  pasVus(D).forEach(x => { const q = sol(+x.u, +x.v), L = Math.hypot(q[0], q[1]) || .01, g = taillePas(L), av = [q[0] / L, q[1] / L], c = projeter(V, [q[0], -OEIL, q[1]]); if(!c) return; let n = 9;
    if(d[1] < -.02){ const t = -OEIL / d[1], w = [d[0] * t - q[0], d[2] * t - q[1]]; n = Math.hypot((w[0] * av[1] - w[1] * av[0]) / (.155 * g), (w[0] * av[0] + w[1] * av[1]) / (.24 * g)); }
    if(n <= 1.12){ S.push({k: 'pas', x, n: 0, e: n}); return; }
    const a = projeter(V, [q[0] + av[1] * .155 * g, -OEIL, q[1] - av[0] * .155 * g]), b = projeter(V, [q[0] + av[0] * .24 * g, -OEIL, q[1] + av[1] * .24 * g]), rx = a ? Math.hypot(a[0] - c[0], a[1] - c[1]) : 0, ry = b ? Math.hypot(b[0] - c[0], b[1] - c[1]) : 0, m = Math.hypot((px - c[0]) / Math.max(rx * 1.5 + 8, 28), (py - c[1]) / Math.max(ry * 1.6 + 8, 26)); if(m <= 1) S.push({k: 'pas', x, n: 4, e: m}); });
  portesVues(D).forEach(x => { const o = surPorte(x, d), q = plan(x); if(o && o.s > q.g - .02 && o.s < q.d + .02 && o.y > -.04 && o.y < +x.h + .1){ S.push({k: 'porte', x, n: 2, e: Math.abs(o.s - (q.g + q.d) / 2) / q.W}); return; }
    const c = projeter(V, pointPorte(x, (q.g + q.d) / 2, x.h / 2)), h = projeter(V, pointPorte(x, (q.g + q.d) / 2, +x.h)), g = projeter(V, pointPorte(x, q.g, x.h / 2)), r = projeter(V, pointPorte(x, q.d, x.h / 2)); if(!c || !h || !g || !r) return; const m = Math.max(Math.abs(px - c[0]) / Math.max(Math.abs(r[0] - g[0]) / 2 + 6, 24), Math.abs(py - c[1]) / (Math.abs(h[1] - c[1]) + 4)); if(m <= 1) S.push({k: 'porte', x, n: 5, e: m}); });
  (D.indices || []).forEach(x => { const b = dir(+x.u, +x.v), a = Math.acos(Math.max(-1, Math.min(1, d[0] * b[0] + d[1] * b[1] + d[2] * b[2]))) / R / ((+x.r || 7) / Math.sqrt(V.zoom)); if(a < 1) S.push({k: 'indice', x, n: a < .7 ? 1 : 3, e: a}); });
  S.sort((a, b) => a.n - b.n || a.e - b.e); return S[0] || null; }

/* pour le contrôleur : toutes les zones d'un 360°, où regarder pour les voir, où un joueur poserait le doigt, leur taille à l'écran */
const zones = D => pasVus(D).map(x => ({k: 'pas', x})).concat(portesVues(D).map(x => ({k: 'porte', x})), (D.indices || []).map(x => ({k: 'indice', x})));
function centre(z){ if(z.k === 'pas'){ const q = sol(+z.x.u, +z.x.v); return [q[0], -OEIL, q[1]]; } if(z.k === 'porte'){ const q = plan(z.x); return pointPorte(z.x, (q.g + q.d) / 2, z.x.h * .55); } return dir(+z.x.u, +z.x.v).map(a => a * 3); }
const viser = z => { const c = capDe(centre(z)); return {yaw: c.yaw, pitch: Math.max(-60, Math.min(60, c.pitch))}; };
function points(z){ if(z.k === 'pas'){ const q = sol(+z.x.u, +z.x.v), L = Math.hypot(q[0], q[1]) || .01, g = taillePas(L), a = [q[0] / L, q[1] / L], P = (l, b) => [q[0] + a[1] * l * g + a[0] * b * g, -OEIL, q[1] - a[0] * l * g + a[1] * b * g]; return [P(0, 0), P(-.095, -.085), P(.095, .085)]; }
  if(z.k === 'porte'){ const q = plan(z.x), h = +z.x.h, l = q.d - q.g, P = (k, y) => pointPorte(z.x, q.g + l * k, y); return [P(.5, h * .5), P(.5, h * .72), P(.86, Math.min(1.05, h * .5)), P(.2, h * .25), P(.8, h * .8)]; }
  const c = dir(+z.x.u, +z.x.v), r = Math.tan((+z.x.r || 7) * .3 * R), o = [-c[2], 0, c[0]], n = Math.hypot(o[0], o[2]) || 1; o[0] /= n; o[2] /= n; const up = [o[1] * c[2] - o[2] * c[1], o[2] * c[0] - o[0] * c[2], o[0] * c[1] - o[1] * c[0]]; return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => c.map((v, i) => (v + (o[i] * a + up[i] * b) * r) * 3)); }
function taille(V, z){ if(z.k === 'porte'){ const q = plan(z.x), a = projeter(V, pointPorte(z.x, q.g, z.x.h / 2)), b = projeter(V, pointPorte(z.x, q.d, z.x.h / 2)); return a && b ? Math.abs(a[0] - b[0]) : 0; } if(z.k === 'pas'){ const P = points(z).slice(1).map(p => projeter(V, p)); return P[0] && P[1] ? Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) : 0; } return 2 * Math.tan((+z.x.r || 7) * R) / Math.tan(FOV / V.zoom * R / 2) * V.h / 2; }

/* ---------- le nom, gravé dans le bois ----------
   Une planche de noms (2 colonnes, 4 rangées) que la carte graphique creuse dans chaque porte, entre ses ferrures, à hauteur des yeux : net de près comme de loin, jamais posé par-dessus. */
const zoneNom = p => { const q = plan(p), h = +p.h; return {l: Math.max(.05, q.d - q.g - .12), h: Math.max(.1, h * .45 - .5)}; };
function couper(g, nom, l, h, maxi){ const M = String(nom || '').trim().split(/\s+/), L = []; let best = null; const essai = (i, T) => { if(i === M.length){ const n = T.length, w = Math.max(...T.map(t => g.measureText(t).width)) / 100, t = Math.min(l / w, h / (n * 1.04), maxi); if(!best || t > best.t * 1.02) best = {t, T: T.slice()}; return; } for(let k = i + 1; k <= M.length; k++){ if(T.length === 2 && k < M.length) continue; T.push(M.slice(i, k).join(' ')); essai(k, T); T.pop(); } }; essai(0, []); return best; }
function planche(L){ const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  L.slice(0, MAXI).forEach((p, i) => { const z = zoneNom(p); if(z.l < .34 || p.lisse) return; g.setTransform(1, 0, 0, 1, 0, 0); g.font = '700 100px Cinzel,Georgia,serif'; const B = couper(g, p.nom, z.l * .9, z.h * .9, z.l > 1.7 ? .34 : .25); if(!B) return; const X = i % 2 * 1024, Y = Math.floor(i / 2) * 512, n = B.T.length, li = B.t * 1.04, y0 = (z.h - n * li) / 2 + li * .5 + B.t * .35;
    g.save(); g.beginPath(); g.rect(X + 6, Y + 6, 1012, 500); g.clip(); g.setTransform(1024 / z.l * B.t / 100, 0, 0, 512 / z.h * B.t / 100, X, Y); B.T.forEach((t, k) => g.fillText(t, z.l / 2 / (B.t / 100), (y0 + k * li) / (B.t / 100))); g.restore(); }); return c; }
/* pour la carte graphique : grave(couleur, rayon) creuse les noms ; ouvre(couleur, rayon) fait tourner une porte sur ses gonds et montre la pièce d'à côté (t : cette pièce ; nx : l'autre ; pa, pb : la porte ; ny : de combien l'autre pièce est
   tournée, en tours ; fo : le fondu) */
const GLSL = 'uniform sampler2D gv,nx;uniform vec4 da[6];uniform vec4 db[6];uniform vec4 pa,pb;uniform float ny,fo;vec2 uvd(vec3 d){return vec2(atan(d.x,-d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.1415927);}'
  + 'vec3 grave(vec3 c,vec3 v){for(int k=0;k<6;k++){if(da[k].w>.01){vec3 U=db[k].xyz-da[k].xyz;float W=length(U);U/=W;vec3 N=vec3(U.z,0.,-U.x);float dn=dot(v,N);if(abs(dn)>.004){float T=dot(da[k].xyz,N)/dn;if(T>0.){vec3 p=v*T-da[k].xyz;float H=da[k].w,y0=H*.55+.10,hh=H*.45-.5;vec2 f=vec2((dot(p,U)-.06)/(W-.12),(p.y-y0)/hh);'
  + 'if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){float i=float(k),co=mod(i,2.),ra=floor(i/2.);vec2 q=vec2((co+f.x)*.5,(ra+1.-f.y)*.25),s=vec2(.5/(W-.12),.25/hh)*.0065;float b=step(.012,f.x)*step(f.x,.988)*step(.02,f.y)*step(f.y,.98),m=texture2D(gv,q).r*b,h=texture2D(gv,q-s).r,l=texture2D(gv,q+s).r;'
  + 'c=mix(c,c*(.30-.18*(1.-h)+.62*(1.-l)),m);c+=c*(1.-m)*h*b*.35;c=mix(c,vec3(1.,.86,.60)*(.44+.50*h+.10*l),m*db[k].w);}}}}}return c;}'
  + 'vec3 ouvre(vec3 c,vec3 v){vec2 w=uvd(v);w.x=fract(w.x+ny);vec3 n=texture2D(nx,w).rgb;if(pa.w>.01&&pb.w>.0005){vec3 U=pb.xyz-pa.xyz;float W=length(U);U/=W;vec3 N=vec3(U.z,0.,-U.x);if(dot(pa.xyz,N)<0.)N=-N;float dn=dot(v,N);if(dn>.002){float T=dot(pa.xyz,N)/dn;vec3 p=v*T-pa.xyz;float s=dot(p,U);if(s>0.&&s<W&&p.y>0.&&p.y<pa.w){vec3 b=n*mix(.22,1.,smoothstep(0.,.75,pb.w));'
  + 'float th=pb.w*1.72;vec3 L=U*cos(th)+N*sin(th),M=vec3(L.z,0.,-L.x);float dm=dot(v,M);if(abs(dm)>.0005){float q=dot(pa.xyz,M)/dm;if(q>0.){vec3 z=v*q-pa.xyz;float e=dot(z,L);if(e>0.&&e<W&&z.y>0.&&z.y<pa.w){vec3 o=normalize(pa.xyz+U*e+vec3(0.,z.y,0.));b=grave(texture2D(t,uvd(o)).rgb,o)*(1.-.5*sin(min(th,1.57)));}}}c=b;}}}return mix(c,n,fo);}';
/* les textures des noms et de la pièce d'à côté, sur les places 1 et 2 de la carte graphique ; la place 0 reste celle de la pièce */
function atelier(gl, P){ const U = {}, u = n => U[n] || (U[n] = gl.getUniformLocation(P, n)), TX = [1, 2].map(k => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0])); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return x; }); gl.activeTexture(gl.TEXTURE0); let s = null, police = false;
  if(document.fonts && document.fonts.load) document.fonts.load('700 100px Cinzel').then(() => { police = true; s = null; }).catch(() => {});
  return {graver(L){ const k = (police ? 1 : 0) + L.map(p => p.nom + '|' + p.h + '|' + (p.vs || []).join()).join('/'); if(k !== s){ s = k; if(L.length){ gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TX[0]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, planche(L)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if(x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1)); gl.activeTexture(gl.TEXTURE0); } }
      const A = new Float32Array(24), B = new Float32Array(24); L.slice(0, MAXI).forEach((p, i) => { if(p.lisse) return; const q = plan(p), a = pointPorte(p, q.g, 0), b = pointPorte(p, q.d, 0); if(q.d - q.g < .46) return; A.set([...a, +p.h], i * 4); B.set([...b, +p.lum || 0], i * 4); }); gl.uniform1i(u('gv'), 1); gl.uniform1i(u('nx'), 2); gl.uniform4fv(u('da'), A); gl.uniform4fv(u('db'), B); },
    voisine(i){ gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TX[1]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.activeTexture(gl.TEXTURE0); },
    ouvrir(p, o, tourne, fondu){ gl.uniform4fv(u('pa'), p ? [...p.a, +p.h] : [0, 0, 0, 0]); gl.uniform4fv(u('pb'), p ? [...p.b, o] : [0, 0, 0, 0]); gl.uniform1f(u('ny'), tourne || 0); gl.uniform1f(u('fo'), fondu || 0); }}; }

window.Zones = {version: 335, OEIL, FOV, MAXI, rayon, projeter, dir, uvDe, capDe, sol, taillePas, pasVus, portesVues, plan, pointPorte, surPorte, toucher, zones, centre, viser, points, taille, zoneNom, couper, planche, GLSL, atelier};
})();
