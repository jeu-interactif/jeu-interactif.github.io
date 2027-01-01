/* LE CHÂTEAU DES SORCIERS, EN VRAI RELIEF (31/12/2026)
   Une page ordinaire : elle s'ouvre dans le navigateur du casque (Meta Quest), sur un ordinateur ou un téléphone. Aucun compte, rien à installer.
   Les pièces viennent de la fabrique de décors (Blender), allégées et « cuites » par outils/blender/vr/vr.py : p/<lieu>/piece.json, forme.bin.gz, images.
   Confort (les règles déjà éprouvées au casque) : on se téléporte, on tourne par crans, jamais de mouvement imposé, un court noir entre deux pièces. */
import * as THREE from 'https://esm.sh/three@0.170.0';
import {LIEUX, NIVEAUX} from './lieux.js?v=4';
const V = 4, $ = q => document.querySelector(q), M = Math, borne = (v, a, b) => M.min(b, M.max(a, v)), Q = new URLSearchParams(location.search);
THREE.ColorManagement.enabled = false;

/* ============================================================ les réglages du joueur, gardés sur l'appareil */
const PETIT = /OculusBrowser|Quest|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent), DEPART = {volume: .8, lieu: .8, bruits: .8, vibrations: .8, cran: 45, taille: 'vrai', pousse: 0, qualite: /iPhone|iPad|Mobile/i.test(navigator.userAgent) && !/OculusBrowser|Quest/i.test(navigator.userAgent) ? 'legere' : 'moyenne', textes: 1, compteur: false, clarte: '1.35', saison: 'ete'};
const CLE = 'chateau-vr.reglages', G = {...DEPART};
try { const lu = JSON.parse(localStorage.getItem(CLE) || '{}'); for (const k in DEPART) if (typeof lu[k] === typeof DEPART[k]) G[k] = lu[k]; } catch (e) { /* pas de mémoire : on garde le départ */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(G)); } catch (e) { /* rien */ } };
const TAILLES = [['vrai', 'La mienne'], ['120', 'Enfant · 1,20 m'], ['150', 'Élève · 1,50 m'], ['175', 'Adulte · 1,75 m'], ['195', 'Géant · 1,95 m']];

/* ============================================================ la scène */
const R = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance', canvas: $('#toile')});
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.xr.enabled = true; R.xr.setReferenceSpaceType('local-floor'); R.setClearColor(0x000000, 1); R.info.autoReset = false;
const S = new THREE.Scene(), joueur = new THREE.Group(), cam = new THREE.PerspectiveCamera(70, 1, .04, 700); S.add(joueur); joueur.add(cam); cam.position.y = 1.6;
const E = {ici: null, piece: null, yaw: 0, pitch: 0, oeil: 1.6, deca: 0, sol: 0, occupe: false, enVR: false, assis: false, temps: 0};
const finesse = () => ({legere: .8, moyenne: 1, haute: 1.25})[G.qualite] || 1;
function taille() { const l = innerWidth, h = innerHeight; if (E.enVR) return; R.setPixelRatio(M.min(devicePixelRatio || 1, 2) * M.min(1, finesse())); R.setSize(l, h, false); cam.aspect = l / h; cam.fov = l < h ? 88 : 68; cam.updateProjectionMatrix(); }
addEventListener('resize', taille);

/* ============================================================ une pièce : la charger, la montrer, l'oublier */
const cache = new Map(), CLAIR = {value: 1.35}, CLAIR_GL = 'gl_FragColor.rgb*=uK/(1.+gl_FragColor.rgb*(uK-1.));';
/* les feuilles sont découpées dans leur image : vues de loin, on les garde pleines (sinon un arbre s'éclaircit en s'éloignant) */
const LOIN_GL = 'vec2 tq=vMapUv*vec2(textureSize(map,0));float nv=max(0.,.5*log2(max(dot(dFdx(tq),dFdx(tq)),dot(dFdy(tq),dFdy(tq)))));diffuseColor.a*=1.+nv*.28;\n';
/* de tout près, le sol peint serait flou : on y ajoute les brins d'herbe et les cailloux, photographiés d'en haut (rouge : l'herbe, vert : la terre) */
const GRAIN_GL = '{vec2 g=vMapUv*uGn;vec3 a=texture2D(uGr,g).rgb,b=texture2D(uGr,mat2(.79,-.61,.61,.79)*g*.47).rgb;vec3 k=mix(a,b,.38);float v=smoothstep(.0,.05,diffuseColor.g-diffuseColor.r);diffuseColor.rgb*=1.+(mix(k.g,k.r,v)*2.-1.)*1.25;}\n';
const eclaircir = (m, troue, grain) => { m.onBeforeCompile = s => { s.uniforms.uK = CLAIR; if (grain) { s.uniforms.uGr = {value: grain[0]}; s.uniforms.uGn = {value: new THREE.Vector2(grain[1], grain[2])}; s.fragmentShader = 'uniform sampler2D uGr;uniform vec2 uGn;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + GRAIN_GL); } s.fragmentShader = 'uniform float uK;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + CLAIR_GL).replace('#include <alphatest_fragment>', (troue ? LOIN_GL : '') + '#include <alphatest_fragment>'); }; m.customProgramCacheKey = () => grain ? 'clair-grain' : troue ? 'clair-troue' : 'clair'; return m; };
const reglerClarte = () => { const l = E.piece?.lum || 40; CLAIR.value = M.max(1, +G.clarte * borne(38 / l, .8, 1.5) * (l < 15 ? 1.6 : 1)); };
const lireBin = async url => { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
/* un casque, un téléphone : peu de mémoire. On n'y garde que le lieu où l'on est ; celui d'à côté est seulement rapporté du site, prêt à être ouvert */
const ANIS = M.min(8, R.capabilities.getMaxAnisotropy());
async function image(url, o = {}) {
  const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
  let b = await createImageBitmap(await r.blob(), {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'}); if (G.qualite === 'legere' && b.width > 1500) { const g = b; b = await createImageBitmap(g, {resizeWidth: g.width >> 1, resizeHeight: g.height >> 1, resizeQuality: 'medium', premultiplyAlpha: 'none', colorSpaceConversion: 'none'}); g.close?.(); } const t = new THREE.Texture(b);
  t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = o.simple ? 1 : ANIS; t.generateMipmaps = !o.simple; t.minFilter = o.simple ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.needsUpdate = true; t.onUpdate = () => { b.close?.(); t.onUpdate = null; }; return t;
}
const EMP = Q.get('p') || './p/';
/* LE DEHORS A PLUSIEURS TEMPS (31/12/2026, Luc : « J'avais pourtant vu l'extérieur sous la neige ») : chacun a son dossier, dehors-neige, dehors-nuit… ; on choisit dans le livre */
const SAISONS = [['ete', 'L’été'], ['neige', 'La neige'], ['nuit', 'La nuit']], cle = id => id === 'dehors' && G.saison !== 'ete' && SAISONS.some(q => q[0] === G.saison) ? 'dehors-' + G.saison : id;
function charger(id) {
  const ou_ = cle(id); if (cache.has(ou_)) return cache.get(ou_).p;
  const c = {id: ou_, t: 0, vu: performance.now()}; cache.set(ou_, c);
  c.p = (async () => {
    const d = EMP + ou_ + '/', J = await (await fetch(d + 'piece.json?v=' + V)).json(), B = await lireBin(d + 'forme.bin.gz?v=' + (J.v || V)), grp = new THREE.Group(), ext = J.ext || 'webp';
    const vue = (T, [o, n]) => new T(B, o, n), forme = (l, avecUV) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(vue(Uint16Array, l.p), 3, true)); if (avecUV) g.setAttribute('uv', new THREE.BufferAttribute(vue(Uint16Array, l.uv), 2, true)); if (l.c) g.setAttribute('color', new THREE.BufferAttribute(vue(Uint8Array, l.c), 3, true)); g.setIndex(new THREE.BufferAttribute(vue(Uint32Array, l.i), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(.5, .5, .5), 1); return g; };
    const poser = (m, l) => { m.scale.setScalar(l.ech ?? J.ech); m.position.setScalar(-(l.marge ?? J.marge ?? 1)); m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); return m; };
    const im_ = {}, une = (n, o) => im_[n] ??= image(d + n + '.' + ext + '?v=' + (J.v || V), o), T = await Promise.all(J.lots.map(l => une(l.im))), GR = J.grain ? await une('grain', {simple: 1}) : null; if (GR) { GR.wrapS = GR.wrapT = THREE.RepeatWrapping; GR.generateMipmaps = true; GR.minFilter = THREE.LinearMipmapLinearFilter; GR.anisotropy = ANIS; GR.needsUpdate = true; }
    J.lots.forEach((l, i) => poser(new THREE.Mesh(forme(l, true), eclaircir(new THREE.MeshBasicMaterial({map: T[i], toneMapped: false, vertexColors: !!l.c, side: J.double || l.troue ? THREE.DoubleSide : THREE.FrontSide, alphaTest: l.troue ? .5 : 0, alphaToCoverage: !!l.troue}), l.troue, l.im === 'sol' && GR ? [GR, J.w / J.grain, J.h / J.grain] : null)), l));
    if (J.verre && J.verre.p) { const m = poser(new THREE.Mesh(forme(J.verre), new THREE.ShaderMaterial({transparent: true, depthWrite: false, vertexColors: true, vertexShader: 'varying vec3 c;varying vec3 p;void main(){c=color;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 c;varying vec3 p;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p)));float f=1.-abs(dot(n,normalize(p)));float t=.86-min(c.r,min(c.g,c.b));vec4 v=vec4(mix(c*.55,vec3(.75,.82,.9),f*f*.6),clamp(.05+f*f*.30+max(t,0.)*.9,0.,.8));float a=step(.985,c.r)*step(c.b,.62);float b=step(.9,c.g)*step(c.r,.1);v=mix(v,vec4(mix(vec3(.80,.86,.82),vec3(1.,.70,.34)*.62,c.b)*(.86+.14*f),mix(.34,.42,c.b)+.3*f*f),b);gl_FragColor=mix(v,vec4(vec3(1.,.74,.36)*(.92+.08*(1.-f)),.78),a);}'})), J.verre); m.renderOrder = 4; }
    for (const h of J.dehors || []) { const g = new THREE.BufferGeometry(); const K = 2.2, mi = [0, 1, 2].map(k => h.pts.reduce((s, p) => s + p[k], 0) / h.pts.length); g.setAttribute('position', new THREE.Float32BufferAttribute(h.pts.map(p => [0, 1, 2].map(k => mi[k] + (p[k] - mi[k]) * K)).flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(h.uv.map(u => u.map(v => .5 + (v - .5) * K)).flat(), 2)); g.setIndex([h.f[0], h.f[1], h.f[2], h.f[0], h.f[2], h.f[3]]); const t = await image(d + h.im + '.' + ext + '?v=' + (J.v || V)); t.wrapS = THREE.MirroredRepeatWrapping; const m = new THREE.Mesh(g, eclaircir(new THREE.MeshBasicMaterial({map: t, side: THREE.DoubleSide, toneMapped: false}))); m.renderOrder = -1; grp.add(m); }
    if (!J.jour) grp.add(coffre(J));
    J.couches = (J.pas?.c || []).map(c => vue(Uint16Array, c)); for (const [o, k] of J.tete || []) J.couches[o][k] = 0;   /* là, on se cognerait la tête */
    if (J.sol) { const s = J.sol, H = vue(Uint16Array, s.c); J.bas = (x, z) => { const i = borne(M.round(x / s.r), 0, s.nx - 1), j = borne(M.round(z / s.r), 0, s.ny - 1); return H[j * s.nx + i] / 100 - s.bas; }; } J.grp = grp; J.id = id; if (J.ciel) await ciel(J, d); feux(J); passages(J); c.J = J; c.octets = B.byteLength; return J;
  })().catch(e => { cache.delete(ou_); throw e; });
  return c.p;
}
/* un coffre noir tout contre les murs, percé seulement aux fenêtres : sans lui le paysage brillait entre deux planches */
function coffre(J) {
  const e = .36, G4 = [], T4 = [], toit = (J.fenetres || []).filter(f => !f.mur).map(f => f.centre[2] - (f.h || 1.2) / 2 - .35), H = toit.length ? M.max(.6, M.min(...toit)) : J.z + .3, trous = [...(J.fenetres || []).filter(f => !f.porte), ...[...(J.fenetres || []), ...(J.portes || [])].filter(p => p.dehors || p.porte)];
  for (const mur of [1, 2, 3, 4]) { const px = mur % 2, l = px ? J.w : J.h, k = mur === 1 || mur === 4 ? -e : (px ? J.h : J.w) + e, V = trous.filter(f => f.mur === mur).map(f => { const c = px ? f.centre[0] : f.centre[1], a = f.L / 2 + .08; return [c - a, c + a, (f.b || 0) - .06, (f.b || 0) + f.h + (f.fl || 0) + .1]; });
    const X = [...new Set([-.5, l + .5, ...V.flatMap(v => [v[0], v[1]])])].filter(x => x >= -.5 && x <= l + .5).sort((a, b) => a - b), pan = (a, b, y0, y1) => { if (y1 - y0 < .01) return; const n = G4.length / 3; for (const [x, y] of [[a, y0], [b, y0], [b, y1], [a, y1]]) G4.push(...(px ? [x, y, k] : [k, y, x])); T4.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    for (let i = 1; i < X.length; i++) { const a = X[i - 1], b = X[i], m = (a + b) / 2; let y = -.4; for (const v of V.filter(v => v[0] < m && v[1] > m).sort((p, q) => p[2] - q[2])) { pan(a, b, y, M.min(H, v[2])); y = M.max(y, v[3]); } pan(a, b, y, H); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G4, 3)); g.setIndex(T4); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: 0x050302, side: THREE.DoubleSide, toneMapped: false}));
}
async function ciel(J, d) { const t = await image(d + 'ciel.' + (J.ext || 'webp') + '?v=' + (J.v || V), {simple: 1}), m = new THREE.Mesh(new THREE.SphereGeometry(J.ciel.r || 300, 64, 40, 0, M.PI * 2, 0, (90 + (J.ciel.bas ?? 90)) * M.PI / 180), eclaircir(new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, toneMapped: false, depthWrite: false}))); m.scale.x = -1; m.rotation.y = -M.PI / 2; m.position.set(J.ciel.x || 0, J.ciel.y || 1.6, J.ciel.z || 0); m.renderOrder = -2; J.grp.add(m); }
function oublier() { const L = [...cache.values()].filter(c => c.J && c.J !== E.piece).sort((a, b) => a.vu - b.vu), max = G.qualite === 'haute' ? 2 : PETIT || G.qualite === 'legere' ? 0 : 2; while (L.length > max) { const c = L.shift(); cache.delete(c.id); c.J.grp.traverse(m => { m.geometry?.dispose(); const t = m.material?.map; t && t.dispose(); m.material?.dispose?.(); }); } }

/* ============================================================ ce qui vit : les flammes et leur lueur */
const temps = {value: 0}, BRUIT = 'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const FACE = 'attribute vec4 ou;attribute vec2 t2;varying vec2 u;varying float g;uniform float t;void main(){u=uv;g=fract(ou.x*7.3+ou.z*3.1)*20.;vec3 c=(modelMatrix*vec4(ou.xyz,1.)).xyz;vec3 d=cameraPosition-c;d.y=0.;d=normalize(d);vec3 r=vec3(d.z,0.,-d.x);vec3 p=c+r*position.x*t2.x+vec3(0.,1.,0.)*position.y*t2.y+d*ou.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const M_FLAMME = new THREE.ShaderMaterial({uniforms: {t: temps}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: FACE, fragmentShader: BRUIT + 'varying vec2 u;varying float g;uniform float t;void main(){float y=u.y,x=(u.x-.5)*2.;x+=(b(vec2(g+t*1.7,y*1.4))-.5)*.55*y*y;float l=.62*pow(max(0.,1.-y),.75)*smoothstep(-.02,.22,y)*1.35;float f=smoothstep(l,l*.35,abs(x));float o=smoothstep(.0,.25,y);vec3 c=mix(vec3(.25,.35,.9)*.5,mix(vec3(1.,.93,.66),vec3(1.,.55,.12),smoothstep(.35,1.,y+abs(x)*.5)),o);gl_FragColor=vec4(c*f*(.86+.14*b(vec2(t*6.+g,g))),1.);}'});
const M_LUEUR = new THREE.ShaderMaterial({uniforms: {t: temps}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: FACE, fragmentShader: BRUIT + 'varying vec2 u;varying float g;uniform float t;void main(){float r=length(u-.5)*2.;float f=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(vec3(1.,.62,.26)*f*(.30+.10*b(vec2(t*3.+g,g*2.))),1.);}'});
const M_FEU = new THREE.ShaderMaterial({uniforms: {t: temps}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: FACE, fragmentShader: BRUIT + 'varying vec2 u;varying float g;uniform float t;void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float n=b(vec2(p.x*2.6+g,p.y*2.4-t*1.9))*.6+b(vec2(p.x*5.5-g,p.y*5.-t*3.1))*.4;float l=(1.-p.x*p.x)*(1.05-p.y*(1.15+.55*sin(g+p.x*3.)));float f=smoothstep(.32,.95,n*.85+l*.72-.28*p.y);f*=smoothstep(0.,.08,p.y)*smoothstep(1.,.72,abs(p.x));vec3 c=mix(vec3(.85,.20,.03),vec3(1.,.78,.34),smoothstep(.25,.95,f));gl_FragColor=vec4(c*f*1.05,1.);}'});
function faces(L, mat, haut) { const g = new THREE.InstancedBufferGeometry(), y = haut ? 0 : -.5; g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, y, 0, .5, y, 0, .5, y + 1, 0, -.5, y + 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('ou', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => [l[0], l[1], l[2], l[5] || 0])), 4)); g.setAttribute('t2', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => [l[3], l[4]])), 2)); g.instanceCount = L.length; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 6; return m; }
const M_FLOCON = new THREE.ShaderMaterial({uniforms: {t: temps}, transparent: true, depthWrite: false, vertexShader: 'uniform float t;varying float a;void main(){vec3 B=vec3(18.,11.,18.);float s=position.x*7.13+position.z*3.7;vec3 p=position*B;p.y-=t*(.55+.35*fract(s));p.x+=t*.22+sin(t*.7+s*6.)*.22;p.z+=t*.10+cos(t*.55+s*5.)*.22;vec3 c=cameraPosition;p=mod(p-c,B)-B*.5+c;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float d=-q.z;a=smoothstep(.35,1.2,d)*smoothstep(9.,6.,d);gl_PointSize=clamp(projectionMatrix[1][1]*(.006+.007*fract(s*3.1))*uH/max(d,.3),1.,14.);}'.replace('uniform float t;', 'uniform float t;uniform float uH;'), fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.86,.91,1.,a*.85*smoothstep(1.,.35,r));}'}); M_FLOCON.uniforms.uH = {value: 900};
function neiger(J) { const n = PETIT ? 1300 : 2200, P = new Float32Array(n * 3); let k = 7; for (let i = 0; i < n * 3; i++) { k = (k * 16807) % 2147483647; P[i] = k / 2147483647; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = new THREE.Points(g, M_FLOCON); m.frustumCulled = false; m.renderOrder = 7; m.onBeforeRender = (r, s, c) => { const h = c.viewport?.w || r.domElement.height; M_FLOCON.uniforms.uH.value = h; }; J.grp.add(m); }
function feux(J) {
  if (J.temps === 'neige') neiger(J);
  const F = J.flammes || [], A = J.feux || [];
  if (F.length) J.grp.add(faces(F.map(f => [f[0], f[1] - .002, f[2], M.max(.016, f[3] * .62), M.max(.03, f[3] * 1.35)]), M_FLAMME, 1), faces(F.map(f => [f[0], f[1] + f[3] * .5, f[2], .5, .5]), M_LUEUR));
  if (A.length) { const l = []; for (const a of A) { const p = a.flamme?.pied, s = (a.s || M.min(1, (a.l || .9) * .8)) * (a.etat === 'vif' ? 1 : .78), x = p ? p[0] : a.x, y = p ? p[2] : a.z, z = p ? -p[1] : a.y; if (a.etat === 'eteint' || a.etat === 'braises') continue; l.push([x, y, z, .95 * s, 1.05 * s, -.10 * s], [x + .06, y, z, .75 * s, .78 * s, .10 * s]); } if (l.length) J.grp.add(faces(l, M_FEU, 1), faces(l.filter((q, i) => i % 2 === 0).map(q => [q[0], q[1] + .35, q[2], 2.4, 2.1, .3]), M_LUEUR)); }
}

/* ============================================================ où l'on pose les pieds */
const caseDe = (J, x, z) => { const P = J.pas, i = M.floor(x / P.r), j = M.floor(z / P.r); return i < 0 || j < 0 || i >= P.nx || j >= P.ny ? -1 : j * P.nx + i; };
function solEn(J, x, z, y, tol = .3) { const k = caseDe(J, x - (J.pas.x0 || 0), z - (J.pas.z0 || 0)); let b = null; if (k >= 0) for (const c of J.couches) if (c[k]) { const h = c[k] / 100 - (J.pas.bas ?? 1); if (M.abs(h - y) <= tol && (b == null || M.abs(h - y) < M.abs(b - y))) b = h; } return b; }
/* en arrivant, un pilier ou un meuble juste devant les yeux : on regarde du côté le plus dégagé, sans trop tourner (50° au plus) */
function degage(J, p, cap) { if (J.jour) return cap; const loin = c => { let l = 0; for (let d = .3; d < 5; d += .1) if (solEn(J, p[0] - M.sin(c) * d, p[2] - M.cos(c) * d, p[1], 1.2) != null) l = d; else if (d - l > .3) break; return l; }; if (loin(cap) > 1.25) return cap; let m = [loin(cap), cap]; for (const a of [15, 25, 35, 50]) for (const s of [1, -1]) { const c = cap + s * a * M.PI / 180, l = loin(c); if (l > m[0] + .6) m = [l, c]; } return m[1]; }
function pres(J, x, z, y, max = .7, tol = .5) { let m = null, dm = max; const r = J.pas.r; for (let a = -max; a <= max; a += r) for (let b = -max; b <= max; b += r) { const d = M.hypot(a, b); if (d >= dm) continue; const h = solEn(J, x + a, z + b, y, tol); if (h != null) { dm = d; m = [x + a, h, z + b]; } } return m; }

/* ============================================================ les passages d'une pièce à l'autre */
const NORM = {1: [0, 1], 2: [-1, 0], 3: [0, -1], 4: [1, 0]};
const autour = (J, x, z, y, ray, o) => { for (const e of [.45, .65, .9, 1.3]) { const L = []; for (let k = 0; k < 24; k++) { const a = k * M.PI / 12, X = x + M.cos(a) * (ray + e), Z = z + M.sin(a) * (ray + e), h = solEn(J, X, Z, y, .3); if (h != null) L.push([M.hypot(X - o[0], Z - o[1]), [X, h, Z]]); } if (L.length) return L.sort((a, b) => a[0] - b[0])[0][1]; } return null; };
function passages(J) {
  const L = LIEUX[J.id]; J.pass = [];
  for (const [mur, c, seuil, vers, sens] of L?.liens || []) {
    if (mur === 5) { const [x, z, ray, y0, y1] = c, o = J.pano || [J.w / 2, J.h / 2], s = autour(J, x, z, seuil, ray, o) || [x + ray + .5, seuil, z], d = M.hypot(s[0] - x, s[2] - z) || 1; J.pass.push({vers, mur, sens, n: [(s[0] - x) / d, (s[2] - z) / d], l: ray * 2, r: ray, x, z, b: y0, h: y1 - y0, la: s}); continue; }   /* un escalier en colimaçon : le toucher en haut fait monter, en bas descendre */
    const n = NORM[mur], P = (J.portes || []).filter(p => p.mur === mur && !p.pris && M.abs((p.b || 0) - seuil) < 1.2).map(p => [M.abs((mur % 2 ? p.centre[0] : p.centre[1]) - c), p]).sort((a, b) => a[0] - b[0])[0], p = P && P[0] < 1.8 ? P[1] : null; if (p) p.pris = 1;
    const q = {vers, mur, n, l: p?.L || 1.1, h: p?.h || 2.1, b: p?.b ?? seuil, x: p ? p.centre[0] : mur === 2 ? J.w : mur === 4 ? 0 : c, z: p ? p.centre[1] : mur === 3 ? J.h : mur === 1 ? 0 : c, ouverte: p?.ouverte}; J.pass.push(q);
  }
  for (const q of J.pass) { if (q.la) continue; const s = pres(J, q.x + q.n[0] * .95, q.z + q.n[1] * .95, q.b, 1.3, 1.2); q.la = s || [q.x + q.n[0], q.b, q.z + q.n[1]]; }
}

/* ============================================================ passer, se poser, tourner */
const noir = $('#noir'), voile = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), new THREE.ShaderMaterial({uniforms: {o: {value: 0}}, transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o;void main(){gl_FragColor=vec4(0.,0.,0.,o);}'})); voile.renderOrder = 99; voile.visible = false; cam.add(voile);
const N = {o: 1, but: 1, v: 6, fin: null};
const fondre = (but, v = 6) => N.o === but ? Promise.resolve() : new Promise(f => { N.fin?.(); N.but = but; N.v = v; N.fin = f; });
const tete = () => { const p = new THREE.Vector3(); cam.getWorldPosition(p); return p; }, regard = () => { const d = new THREE.Vector3(); cam.getWorldDirection(d); return M.atan2(-d.x, -d.z); };
function placer(x, y, z, cap) {   /* la tête au-dessus de ce point ; cap : vers où l'on regarde (0 = nord) */
  if (cap != null) { if (E.enVR) tourner(cap - regard()); else { E.yaw = cap; E.pitch = 0; } }
  if (E.enVR) { joueur.updateMatrixWorld(true); const t = tete(); joueur.position.x += x - t.x; joueur.position.z += z - t.z; } else { joueur.position.x = x; joueur.position.z = z; }
  E.sol = y; hauteur();
}
function tourner(a) { const t = tete(), dx = joueur.position.x - t.x, dz = joueur.position.z - t.z, c = M.cos(a), s = M.sin(a); joueur.rotation.y += a; joueur.position.x = t.x + dx * c + dz * s; joueur.position.z = t.z - dx * s + dz * c; joueur.updateMatrixWorld(true); }
/* MA HAUTEUR : « la mienne » = celle du casque (au-dessus du vrai sol) ; sinon les yeux sont mis à la hauteur demandée, assis comme debout ; « plus bas / plus haut » la corrige de 5 cm */
function hauteur() { joueur.position.y = E.sol + (E.enVR ? E.deca + G.pousse : 0); if (!E.enVR) E.oeil = (G.taille === 'vrai' ? 1.62 : +G.taille / 100 - .11) + G.pousse; }
function mesurer() { if (!E.enVR) { hauteur(); return; } E.yeux = tete().y - joueur.position.y; const v = E.yeux > .2 && E.yeux < 2.4 ? E.yeux : 0; E.deca = G.taille !== 'vrai' ? +G.taille / 100 - .11 - v : v < .6 ? 1.62 - v : 0; hauteur(); }
async function aller(id, depuis, ou) {
  if (E.occupe || !LIEUX[id]) return; E.occupe = true; const premier = !E.piece; if (!premier) { bruit('porte'); await fondre(1, 7); }
  dire(premier ? '' : LIEUX[id].nom, 0); let J; try { J = await charger(id); } catch (e) { console.warn(e); dire('Cette pièce n’est pas encore prête.', 2600); await fondre(0); E.occupe = false; return; }
  if (E.piece) S.remove(E.piece.grp); S.add(J.grp); E.piece = J; E.ici = id; const c_ = cache.get(cle(id)); if (c_) c_.vu = performance.now(); R.compile(S, cam);
  let p = ou, cap = ou?.[3]; if (!p) { const q = J.pass.find(q => q.vers === depuis) || (depuis || J.jour ? null : J.pass[0]); if (q) { p = q.la; cap = degage(J, p, M.atan2(-q.n[0], -q.n[1])); } else { const o = J.pano || [J.w / 2, J.h / 2, 1.6]; p = pres(J, o[0], o[1], J.jour ? o[2] - 1.6 : 0, 4, 1) || [o[0], 0, o[1]]; cap = J.cap ?? 0; } }
  reglerClarte(); placer(p[0], p[1], p[2], cap); ambiance(id); dire(LIEUX[id].nom, 2600); history.replaceState(null, '', '#' + id); await new Promise(f => setTimeout(f, 60)); await fondre(0, 4); E.occupe = false; oublier(); majMenu();
  if (PETIT && G.qualite !== 'haute') { setTimeout(() => { if (E.ici === id) for (const q of J.pass) rapporter(q.vers); }, 1500); return; }
  const voisin = J.pass.map(q => q.vers).filter(v => !cache.has(cle(v)))[0]; if (voisin && G.qualite !== 'legere') setTimeout(() => E.ici === id && !E.occupe && charger(voisin).then(() => { const v = cache.get(cle(voisin)); if (v) v.vu = 0; oublier(); }).catch(() => {}), 2500);
}
const RAP = new Set(); async function rapporter(id) { id = cle(id); if (RAP.has(id)) return; RAP.add(id); try { const d = EMP + id + '/', J = await (await fetch(d + 'piece.json?v=' + V)).json(), v = '?v=' + (J.v || V); for (const f of ['forme.bin.gz', ...[...J.lots, ...(J.dehors || [])].map(l => l.im + '.' + (J.ext || 'webp'))]) await (await fetch(d + f + v)).arrayBuffer(); } catch (e) { RAP.delete(id); } }
async function sauter(p, cap) { if (E.occupe) return; E.occupe = true; await fondre(1, 14); placer(p[0], p[1], p[2], cap); bruit('pas'); await fondre(0, 10); E.occupe = false; }

/* ============================================================ les sons (moteur/sons.js : fabriqués par le code) */
const SONS_DEHORS = {neige: ['a:vent:.55'], nuit: ['a:grillons:.55', 'a:chouettes:.4'], orage: ['a:vent:.6', 'a:gouttes:.35', 'a:oiseaux:.2']}, SON = {en: []}; const sons = () => window.Sons;
function ambiance(id) { for (const s of SON.en) { try { s.o.arreter(1.2); } catch (e) { /* déjà fini */ } } SON.en = []; if (!E.touche || !sons()) return; const L = [...(id === 'dehors' && SONS_DEHORS[G.saison] || LIEUX[id].sons || [])]; if (E.piece.feux?.some(f => f.etat !== 'eteint')) L.push('a:feu:.9'); for (const q of L) { const [a, b, v] = q.split(':'), base = +v; try { SON.en.push({base, feu: b === 'feu', o: sons().jouer(a + ':' + b, {volume: 0, fondu: .1})}); } catch (e) { console.warn(e); } } volumes(); }
function volumes() { for (const s of SON.en) { let d = 1; if (s.feu && E.piece?.feux?.length) { const t = tete(); d = M.max(...E.piece.feux.map(f => 1 / (1 + ((t.x - f.x) ** 2 + (t.z - f.y) ** 2) * .22))); } try { s.o.volume(s.base * d * G.volume * G.lieu, .4); } catch (e) { /* rien */ } } }
let AC; function bruit(n) { if (!E.touche || !(G.volume * G.bruits)) return; AC ||= new (window.AudioContext || window.webkitAudioContext)(); const v = G.volume * G.bruits, t = AC.currentTime, s = AC.createBufferSource(), l = {porte: 1.1, pas: .5, clic: .05, tour: .09}[n] || .1, b = AC.createBuffer(1, AC.sampleRate * l, AC.sampleRate), D = b.getChannelData(0), sr = AC.sampleRate;
  for (let i = 0; i < D.length; i++) { const x = i / sr; if (n === 'pas') { for (const d of [0, .22]) if (x > d) D[i] += (M.random() * 2 - 1) * M.exp(-(x - d) * 38) * .5 + M.sin((x - d) * 520) * M.exp(-(x - d) * 45) * .6; } else if (n === 'porte') D[i] = (M.random() * 2 - 1) * .05 * M.exp(-x * 3) + (M.sin(x * (820 + 260 * M.sin(x * 7)) * 1.4) > .93 ? .16 : 0) * M.exp(-x * 2.4) + (x > .72 ? M.sin(x * 420) * M.exp(-(x - .72) * 26) * .7 : 0); else D[i] = M.sin(x * 5200) * M.exp(-x * 120) * .3; }
  s.buffer = b; const f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = n === 'pas' ? 900 : 2400; g.gain.value = v * .7; s.connect(f).connect(g).connect(AC.destination); s.start(t); }

/* ============================================================ les écrits : un ruban sous les yeux, une fiche au-dessus d'un passage */
function ecriteau(l, h) { const c = document.createElement('canvas'); c.width = l; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(l / 1000, h / 1000), new THREE.MeshBasicMaterial({map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false})); m.renderOrder = 50; return {c, x: c.getContext('2d'), t, m}; }
const ENCRE = '#3a2415', PARCH = '#e9d9b4', BORD = '#7c5a34', ROUGE = '#7a2320', BLEU = '#2c4166', POL = '"Cormorant Garamond", Georgia, serif', TITRE = 'Cinzel, Georgia, serif';
function rouleau(x, l, h, r = 18) { x.clearRect(0, 0, l, h); x.beginPath(); x.roundRect(4, 4, l - 8, h - 8, r); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0e2c0'); g.addColorStop(.5, PARCH); g.addColorStop(1, '#d9c493'); x.fillStyle = g; x.fill(); x.lineWidth = 3; x.strokeStyle = BORD; x.stroke(); }
const RUB = ecriteau(760, 110); RUB.m.visible = false; cam.add(RUB.m); let finRub = 0;
function dire(t, ms = 2600) { const o = $('#dit'); o.textContent = t; o.classList.toggle('la', !!t && !E.enVR); clearTimeout(dire.h); if (ms && t) dire.h = setTimeout(() => o.classList.remove('la'), ms); if (!t) { RUB.m.visible = false; return; } const x = RUB.x; rouleau(x, 760, 110, 26); x.fillStyle = ENCRE; x.textAlign = 'center'; x.textBaseline = 'middle'; let c = 46; do x.font = `600 ${c}px ${TITRE}`; while (x.measureText(t).width > 690 && --c > 20); x.fillText(t, 380, 58); RUB.t.needsUpdate = true; RUB.m.position.set(0, -.34, -1.5); RUB.m.scale.setScalar(G.textes); finRub = ms ? performance.now() + ms : Infinity; RUB.m.visible = E.enVR; }
const FICHE = ecriteau(620, 96); FICHE.m.visible = false; S.add(FICHE.m); FICHE.m.material.depthTest = false; let ficheDit = '';
function fiche(q) { if (!q) { FICHE.m.visible = false; return; } const t = (q.sens ? q.sens + ' ' : '') + LIEUX[q.vers].nom; if (t !== ficheDit) { ficheDit = t; const x = FICHE.x; rouleau(x, 620, 96, 22); x.fillStyle = ENCRE; x.textAlign = 'center'; x.textBaseline = 'middle'; let c = 40; do x.font = `600 ${c}px ${TITRE}`; while (x.measureText(t).width > 560 && --c > 18); x.fillText(t, 310, 51); FICHE.t.needsUpdate = true; } const p = tete(); { const e = q.r ? q.r + .15 : .22; FICHE.m.position.set(q.x + q.n[0] * e, q.r ? (q.sens === '↓' ? .95 : 1.75) : q.b + M.min(q.h * .8, 1.75), q.z + q.n[1] * e); } FICHE.m.lookAt(p.x, FICHE.m.position.y, p.z); FICHE.m.scale.setScalar(borne(p.distanceTo(FICHE.m.position) * (E.enVR ? .32 : .55), .75, 5) * G.textes); FICHE.m.visible = true; }

/* ============================================================ viser le sol : l'arc, le rond et ses deux semelles */
const NARC = 40, gArc = new THREE.BufferGeometry(), pArc = new Float32Array(NARC * 6), aArc = new Float32Array(NARC * 2); { const i = []; for (let k = 0; k < NARC - 1; k++) i.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); gArc.setIndex(i); gArc.setAttribute('position', new THREE.BufferAttribute(pArc, 3)); for (let k = 0; k < NARC; k++) aArc[k * 2] = aArc[k * 2 + 1] = k / (NARC - 1); gArc.setAttribute('a', new THREE.BufferAttribute(aArc, 1)); }
const cArc = {value: new THREE.Color(.95, .8, .45)}, mArc = new THREE.Mesh(gArc, new THREE.ShaderMaterial({uniforms: {c: cArc, t: temps}, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float a;varying float k;void main(){k=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float t;varying float k;void main(){float d=.55+.45*step(.5,fract(k*16.-t*1.6));gl_FragColor=vec4(c,d*smoothstep(0.,.12,k)*.9);}'})); mArc.frustumCulled = false; mArc.visible = false; mArc.renderOrder = 20; S.add(mArc);
const ROND = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 98, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * M.PI / 6); x.beginPath(); x.moveTo(0, -98); x.lineTo(0, i % 3 ? -90 : -80); x.stroke(); x.restore(); } for (const s of [-1, 1]) { x.save(); x.translate(s * 25, 2); x.rotate(s * .1); x.beginPath(); x.ellipse(0, -14, 17, 27, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(-s * 1, 32, 13, 15, 0, 0, 7); x.fill(); x.restore(); } x.beginPath(); x.moveTo(0, -78); x.lineTo(12, -56); x.lineTo(-12, -56); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62).rotateX(-M.PI / 2), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4})); m.renderOrder = 19; m.visible = false; S.add(m); return m; })();
const bute = (J, x, y, z) => (J.durs || []).some(d => x > d[0] && x < d[2] && z > d[1] && z < d[3] && y > d[4] && y < d[5]);
const perce = (J, a, b, l = .3) => J.pass.find(q => { if (q.r) return M.hypot(b.x - q.x, b.z - q.z) < q.r && b.y > q.b && b.y < q.b + q.h; const s = (a.x - q.x) * q.n[0] + (a.z - q.z) * q.n[1], t = (b.x - q.x) * q.n[0] + (b.z - q.z) * q.n[1]; return s > .06 && t <= .06 && M.abs((b.x - q.x) * q.n[1] + (b.z - q.z) * q.n[0]) < q.l / 2 + l && b.y > q.b - .3 && b.y < q.b + q.h + .4; });
const sousSol = (J, P) => P.y < (J.bas ? J.bas(P.x, P.z) - .12 : -.05);
/* l'arc part de la main ; il s'arrête au premier sol, meuble ou mur ; rend {p, cap} ou {porte} ou null */
function viser(o, d, tour) {
  const J = E.piece, P = o.clone(), v = d.clone().multiplyScalar(J.jour ? 11 : 8), pts = [o.clone()]; let r = null; const x0 = J.pas.x0 || 0, z0 = J.pas.z0 || 0, X1 = x0 + J.pas.nx * J.pas.r, Z1 = z0 + J.pas.ny * J.pas.r;
  for (let k = 0; k < 420; k++) {
    const dt = .035 / M.max(2, v.length()), a = P.clone(); P.addScaledVector(v, dt); v.y -= 9.8 * dt; if (k % 6 === 0) pts.push(P.clone());
    const pq = perce(J, a, P); if (pq) { r = {porte: pq}; break; } const dehors = P.x < x0 || P.z < z0 || P.x > X1 || P.z > Z1;
    if (dehors || k > 6 && bute(J, P.x, P.y, P.z)) { const q = J.pass.map(q => [M.hypot(P.x - q.x, P.z - q.z), q]).filter(([l, q]) => l < q.l / 2 + .55 && P.y > q.b - .3 && P.y < q.b + q.h + .5).sort((a, b) => a[0] - b[0])[0]; if (q) r = {porte: q[1]}; else { const s = pres(J, borne(P.x, x0, X1), borne(P.z, z0, Z1), P.y, .55, 1.2); if (s && P.y - s[1] < 1.1) r = {p: s}; } break; }
    if (v.y < 0) { let fini = false; for (const c of [solEn(J, P.x, P.z, P.y, .2)]) if (c != null && a.y >= c - .001 && P.y <= c + .02) { r = {p: [P.x, c, P.z]}; fini = true; } if (fini) break; }
    if (sousSol(J, P)) { const s = pres(J, P.x, P.z, P.y, .6, .6); if (s) r = {p: s}; break; }
    if (P.y > (J.z || 30) + .3) break;
  }
  pts.push(P.clone()); if (r?.p) { const q = J.pass.find(q => !q.r && M.hypot(r.p[0] - q.x, r.p[2] - q.z) < .42 && M.abs(r.p[1] - q.b) < .6); if (q) r = {porte: q}; }
  if (r?.p) r.cap = tour; return {r, pts};
}
function montrerArc({r, pts}, trait) {
  const c = r ? r.porte ? [.55, .78, 1] : [1, .82, .46] : [.86, .22, .12]; cArc.value.setRGB(...c); const t = tete(), n = pts.length - 1, u = new THREE.Vector3(), w = new THREE.Vector3(), b = new THREE.Vector3();
  if (trait) for (let k = 0; k < NARC; k++) { const f = k / (NARC - 1) * n, i = M.min(n - 1, f | 0); u.copy(pts[i]).lerp(pts[i + 1], f - i); w.copy(pts[i + 1]).sub(pts[i]); b.copy(t).sub(u); const l = .006 + .0022 * b.length(); w.cross(b).normalize().multiplyScalar(l); pArc.set([u.x - w.x, u.y - w.y, u.z - w.z, u.x + w.x, u.y + w.y, u.z + w.z], k * 6); } gArc.attributes.position.needsUpdate = true; mArc.visible = !!trait;
  ROND.visible = !!r?.p; if (r?.p) { ROND.position.set(r.p[0], r.p[1] + .012, r.p[2]); ROND.rotation.y = r.cap ?? regard(); ROND.material.color.setRGB(...c); } fiche(r?.porte);
}
const finArc = () => { mArc.visible = ROND.visible = false; fiche(null); };
const partir = r => { if (!r) return; if (r.porte) aller(r.porte.vers, E.ici); else sauter(r.p, r.cap); };

/* ============================================================ le menu : le plan du château, les réglages, comment faire (le même dans le casque et à l'écran) */
const MENU = {ouvert: false, onglet: 'plan'};
const JAUGES = [['volume', 'Tous les sons'], ['lieu', 'Le bruit des lieux'], ['bruits', 'Les pas, les portes']];
const cm = v => v.toFixed(2).replace('.', ',') + ' m';
function lignes() {   /* ce qu'il y a dans l'onglet ouvert, sans dire comment ça se dessine */
  if (MENU.onglet === 'plan') { const l = NIVEAUX.map((n, i) => ({titre: n, lieux: Object.entries(LIEUX).filter(([k, l]) => l.niv === i && !l.cache)})).filter(n => n.lieux.length); l.splice(1, 0, {titre: 'Le temps, dehors', choix: ['saison', SAISONS]}); return l; }
  if (MENU.onglet === 'aide') return [{titre: 'Avec le casque', textes: ['Poussez le petit manche vers l’avant : un arc de lumière part de la baguette. Visez le sol, lâchez : vous y êtes.', 'Le petit manche à gauche, à droite : tourner. La gâchette (l’index) fait aussi partir l’arc.', 'Visez une porte : son nom s’affiche, lâchez, vous passez de l’autre côté.', 'Bouton X ou Y (main gauche) : ouvrir et fermer ce livre.', 'Vous pouvez aussi marcher pour de vrai, et vous pencher.']}, {titre: 'Sur un ordinateur, un téléphone', textes: ['Glisser pour regarder autour de soi. Toucher le sol pour y aller, une porte pour la passer.', 'Au clavier : les flèches (ou Z Q S D) pour marcher, Échap pour ce livre.']}];
  return [{titre: 'Ma hauteur', dit: E.enVR && E.yeux ? 'mes yeux à ' + cm(E.yeux + E.deca + G.pousse) : '', choix: ['taille', TAILLES]}, {touches: [['bas', 'Plus bas'], ['recaler', 'Mesurer à nouveau'], ['haut', 'Plus haut']]}, {titre: 'La lumière', choix: ['clarte', [['1', 'Comme en vrai'], ['1.35', 'Plus claire'], ['1.9', 'Très claire']]]}, {titre: 'Tourner', choix: ['cran', [['30', '30°'], ['45', '45°'], ['90', '90°']]]}, {titre: 'L’image', dit: 'si elle saccade : légère', choix: ['qualite', [['legere', 'Légère'], ['moyenne', 'Moyenne'], ['haute', 'Haute']]]}, {titre: 'Les sons', jauges: JAUGES}, {titre: 'La manette', jauges: [['vibrations', 'Elle vibre']]}, {titre: 'Les écrits', choix: ['textes', [['0.8', 'Petits'], ['1', 'Moyens'], ['1.35', 'Grands']]]}, {titre: 'La fluidité', choix: ['compteur', [['true', 'Affichée'], ['false', 'Cachée']]]}];
}
function presser(k) {
  const [a, b] = k.split(':'); bruit('clic');
  if (a === 'onglet') MENU.onglet = b; else if (a === 'fermer') return menu(false); else if (a === 'aller') { menu(false); if (b !== E.ici) aller(b, null); return; } else if (a === 'sortir') { R.xr.getSession()?.end(); return; }
  else if (a === 'bas' || a === 'haut') { G.pousse = borne(+(G.pousse + (a === 'haut' ? .05 : -.05)).toFixed(2), -.8, .8); hauteur(); } else if (a === 'recaler') { G.pousse = 0; mesurer(); }
  else if (a === 'plus' || a === 'moins') { G[b] = borne(+(G[b] + (a === 'plus' ? .1 : -.1)).toFixed(1), 0, 1); volumes(); } else if (a === 'jauge') { const [n, v] = b.split('='); G[n] = +v; volumes(); }
  else if (a in G) { G[a] = typeof DEPART[a] === 'number' ? +b : typeof DEPART[a] === 'boolean' ? b === 'true' : b; if (a === 'taille') { G.pousse = 0; mesurer(); } if (a === 'qualite') { taille(); qualiteVR(); } if (a === 'clarte') reglerClarte(); if (a === 'saison' && E.ici === 'dehors' && E.piece?.id === 'dehors') { garder(); const t = tete(), k = pres(E.piece, t.x, t.z, E.sol, 2, 3); menu(false); aller('dehors', null, k ? [...k, regard()] : null); return; } }
  garder(); majMenu();
}
/* — à l'écran : une page de livre — */
function menuEcran() {
  const o = $('#livre'), e = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), T = (k, t, on, c = '') => `<button data-k="${e(k)}" class="${on ? 'on ' : ''}${c}">${e(t)}</button>`; o.classList.toggle('la', MENU.ouvert && !E.enVR); if (!MENU.ouvert) return;
  const corps = lignes().map(l => `<section>${l.titre ? `<h3>${e(l.titre)}${l.dit ? `<i>${e(l.dit)}</i>` : ''}</h3>` : ''}` + (l.lieux ? `<div class="lx">${l.lieux.map(([k, q]) => T('aller:' + k, q.nom, k === E.ici)).join('')}</div>` : l.textes ? l.textes.map(t => `<p>${e(t)}</p>`).join('') : l.choix ? `<div class="ch">${l.choix[1].map(([v, t]) => T(l.choix[0] + ':' + v, t, String(G[l.choix[0]]) === v)).join('')}</div>` : l.touches ? `<div class="ch">${l.touches.map(([v, t]) => T(v, t)).join('')}</div>` : l.jauges.map(([k, t]) => `<div class="jg"><span>${e(t)}</span>${T('moins:' + k, '−')}<b data-j="${k}">${Array.from({length: 10}, (_, i) => `<i class="${i < M.round(G[k] * 10) ? 'on' : ''}" data-k="jauge:${k}=${(i + 1) / 10}"></i>`).join('')}</b>${T('plus:' + k, '+')}</div>`).join('')) + '</section>').join('');
  const y = o.querySelector('.corps')?.scrollTop || 0; o.innerHTML = `<div class="page"><header>${[['plan', 'Le château'], ['reglages', 'Réglages'], ['aide', 'Comment faire']].map(([k, t]) => T('onglet:' + k, t, MENU.onglet === k)).join('')}<button data-k="fermer" class="x" aria-label="Fermer">✕</button></header><div class="corps">${corps}</div></div>`; o.querySelector('.corps').scrollTop = y;
}
$('#livre').addEventListener('click', ev => { const b = ev.target.closest('[data-k]'); if (b) presser(b.dataset.k); else if (ev.target.id === 'livre') menu(false); });
/* — dans le casque : le même livre, ouvert devant soi — */
const LV = {l: 1200, h: 820}, livre = ecriteau(LV.l, LV.h); livre.m.scale.setScalar(.9); livre.m.visible = false; livre.m.renderOrder = 60; S.add(livre.m); livre.z = [];
function menuCasque() {
  livre.m.visible = MENU.ouvert && E.enVR; if (!livre.m.visible) return; const x = livre.x, {l, h} = LV; livre.z = []; x.clearRect(0, 0, l, h); x.fillStyle = '#4a2b1c'; x.beginPath(); x.roundRect(0, 0, l, h, 26); x.fill(); x.strokeStyle = '#8d6a3c'; x.lineWidth = 4; x.beginPath(); x.roundRect(10, 10, l - 20, h - 20, 20); x.stroke();
  for (const s of [0, 1]) { const a = 24 + s * (l / 2 - 24), g = x.createLinearGradient(a, 0, a + l / 2 - 24, 0); g.addColorStop(s ? 0 : 1, '#b59a68'); g.addColorStop(s ? .1 : .9, '#e6d5ae'); g.addColorStop(s ? 1 : 0, '#f1e5c6'); x.fillStyle = g; x.fillRect(a, 24, l / 2 - 24, h - 48); }
  const T = (k, t, X, Y, L, H, on, c = 25) => { livre.z.push([k, X, Y, L, H]); const s = livre.sous === k; x.beginPath(); x.roundRect(X, Y, L, H, 10); x.fillStyle = on ? ROUGE : s ? 'rgba(122,35,32,.22)' : 'rgba(90,58,28,.10)'; x.fill(); x.lineWidth = s ? 3 : 1.5; x.strokeStyle = on ? ROUGE : BORD; x.stroke(); x.fillStyle = on ? '#f6ead0' : ENCRE; x.textAlign = 'center'; x.textBaseline = 'middle'; let q = c; do x.font = `600 ${q}px ${POL}`; while (x.measureText(t).width > L - 14 && --q > 13); x.fillText(t, X + L / 2, Y + H / 2 + 1); };
  [['plan', 'Le château'], ['reglages', 'Réglages'], ['aide', 'Comment faire']].forEach(([k, t], i) => T('onglet:' + k, t, 50 + i * 178, 44, 168, 48, MENU.onglet === k, 26)); T('sortir', 'Quitter le casque', l - 400, 44, 200, 48, 0, 23); T('fermer', 'Fermer', l - 188, 44, 138, 48, 0, 25);
  const Tt = (t, X, Y, L, d) => { x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = ROUGE; x.font = `600 27px ${TITRE}`; x.fillText(t, X, Y); if (d) { x.textAlign = 'right'; x.fillStyle = '#6d5133'; x.font = `italic 500 26px ${POL}`; x.fillText(d, X + L, Y); } x.strokeStyle = 'rgba(122,35,32,.4)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, Y + 9); x.lineTo(X + L, Y + 9); x.stroke(); };
  const C = [[54, 510], [l / 2 + 32, 510]], bas = h - 46; let co = 0, y = 140;
  for (const q of lignes()) {
    const n = q.lieux ? M.ceil(q.lieux.length / 2) * 52 : q.textes ? q.textes.length * 80 : q.jauges ? q.jauges.length * 50 : 4 + 52 * M.ceil((q.choix ? q.choix[1] : q.touches).length / ((q.choix ? q.choix[1] : q.touches).length > 4 ? 3 : 9)), ht = n + (q.titre ? 46 : 0) + 14; if (y + ht > bas && !co) { co = 1; y = 140; } const [X, L] = C[co]; if (q.titre) { Tt(q.titre, X, y, L, q.dit); y += 26; } else y -= 16;
    if (q.lieux) { q.lieux.forEach(([k, z], i) => T('aller:' + k, z.nom, X + (i % 2) * (L / 2 + 4), y + (i / 2 | 0) * 52, L / 2 - 4, 44, k === E.ici, 29)); y += n; }
    else if (q.textes) { x.fillStyle = ENCRE; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.font = `500 28px ${POL}`; for (const t of q.textes) { let li = ''; y += 8; for (const m of t.split(' ')) { if (x.measureText(li + m).width > L) { x.fillText(li, X, y + 16); y += 31; li = ''; } li += m + ' '; } x.fillText(li, X, y + 16); y += 39; } }
    else if (q.choix || q.touches) { const V_ = q.choix ? q.choix[1] : q.touches, N_ = V_.length > 4 ? 3 : V_.length, w = (L - (N_ - 1) * 8) / N_; V_.forEach(([v, t], i) => T(q.choix ? q.choix[0] + ':' + v : v, t, X + i % N_ * (w + 8), y + (i / N_ | 0) * 52, w, 46, q.choix && String(G[q.choix[0]]) === v, 28)); y += 4 + 52 * M.ceil(V_.length / N_); }
    else for (const [k, t] of q.jauges) { x.fillStyle = ENCRE; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = `500 28px ${POL}`; x.fillText(t, X, y + 21); T('moins:' + k, '−', X + 218, y, 44, 40, 0, 30); for (let i = 0; i < 10; i++) { livre.z.push([`jauge:${k}=${(i + 1) / 10}`, X + 270 + i * 18.6, y, 18.6, 40]); x.fillStyle = i < M.round(G[k] * 10) ? ROUGE : 'rgba(90,58,28,.18)'; x.fillRect(X + 271 + i * 18.6, y + 8, 15, 24); } T('plus:' + k, '+', X + 464, y, 44, 40, 0, 30); y += 50; }
    y += 34;
  }
  livre.t.needsUpdate = true;
}
function majMenu() { menuEcran(); menuCasque(); }
function menu(o) { MENU.ouvert = o; if (o && E.enVR) { const t = tete(), a = regard(); livre.m.position.set(t.x - M.sin(a) * .95, t.y - .12, t.z - M.cos(a) * .95); livre.m.rotation.set(-.12, a, 0, 'YXZ'); E.yeux = t.y - joueur.position.y; } majMenu(); }
const rc = new THREE.Raycaster();
function surLivre(o, d) { if (!livre.m.visible) return null; rc.set(o, d); const h = rc.intersectObject(livre.m)[0]; if (!h) return null; const X = h.uv.x * LV.l, Y = (1 - h.uv.y) * LV.h, z = livre.z.filter(q => X >= q[1] && X <= q[1] + q[3] && Y >= q[2] && Y <= q[2] + q[4]).pop(); return {h, k: z?.[0] || null}; }

/* ============================================================ dans le casque : la baguette et le bougeoir */
const MAINS = [0, 1].map(i => { const c = R.xr.getController(i), m = {c, i, pris: false, manche: 0, tourne: false, objet: new THREE.Group()}; joueur.add(c); c.add(m.objet); c.addEventListener('connected', e => { m.src = e.data; habiller(m); }); c.addEventListener('disconnected', () => { m.src = null; m.objet.clear(); m.pris = false; finArc(); }); c.addEventListener('selectstart', () => { if (m.sur) { presser(m.sur); vibrer(m, .4, 20); return; } if (!livre.m.visible) { m.pris = true; } }); c.addEventListener('selectend', () => { if (m.pris) { m.pris = false; const r = m.vise?.r; finArc(); partir(r); } }); return m; });
const vibrer = (m, f, ms) => { try { G.vibrations && m.src?.gamepad?.hapticActuators?.[0]?.pulse(f * G.vibrations, ms); } catch (e) { /* pas de moteur */ } };
function tourneur(pts, coul, n = 14) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n), P = g.attributes.position, C = new Float32Array(P.count * 3), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { const o = .62 + .38 * M.max(0, M.sin(M.atan2(P.getZ(i), P.getX(i)) + .8)); c.set(coul(P.getY(i))).multiplyScalar(o); C.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false})); }
function habiller(m) {
  m.objet.clear(); if (m.src?.hand) return; const g = m.objet;
  if (m.src?.handedness === 'left') { const b = tourneur([[0, -.012], [.042, -.012], [.05, 0], [.046, .004], [.016, .006], [.013, .02], [.017, .028], [.012, .034]], () => '#8a6a34', 20), c = tourneur([[.0095, .03], [.0095, .115], [.006, .118], [0, .117]], y => y > .11 ? '#fff0c8' : '#e8d8b0'); g.add(b, c); const f = faces([[0, .118, 0, .02, .05]], M_FLAMME.clone(), 1), l = faces([[0, .14, 0, .5, .5]], M_LUEUR.clone()); for (const q of [f, l]) { q.material.uniforms.t = temps; g.add(q); } g.position.set(0, -.03, .03); g.rotation.x = .2; m.droit = g; }
  else { const w = tourneur([[0, -.1], [.0085, -.098], [.0105, -.07], [.008, -.05], [.0098, -.03], [.0075, -.012], [.0066, .02], [.0045, .16], [.0028, .25], [0, .254]], y => y > .245 ? '#fff2cf' : y < -.012 && y > -.05 ? '#a37b46' : '#5b3a22'); w.rotation.x = -M.PI / 2; g.add(w); const e = faces([[0, 0, -.256, .11, .11]], M_LUEUR.clone()); e.material.uniforms.t = temps; g.add(e); }
}
const nivVR = () => ({legere: [.8, 1], moyenne: [1, .7], haute: [1.2, .3]})[G.qualite] || [1, .7];
function qualiteVR() { try { R.xr.setFoveation(nivVR()[1]); } catch (e) { /* rien */ } }
const o_ = new THREE.Vector3(), d_ = new THREE.Vector3(), q_ = new THREE.Quaternion();
function mainsVR() {
  let visee = null; for (const m of MAINS) {
    if (!m.src) continue; m.c.getWorldPosition(o_); m.c.getWorldQuaternion(q_); d_.set(0, 0, -1).applyQuaternion(q_); const l = surLivre(o_, d_); const k = l?.k || null; if (k !== m.sur) { m.sur = k; if (k) vibrer(m, .15, 8); if (l || livre.sous) { livre.sous = k; menuCasque(); } } if (l) { POINT.visible = true; POINT.position.copy(l.h.point); m.point = 1; } else m.point = 0;
    const g = m.src.gamepad; if (g) { const x = g.axes[2] ?? g.axes[0] ?? 0, y = g.axes[3] ?? g.axes[1] ?? 0; if (m.src.handedness === 'left') { const b = !!(g.buttons[4]?.pressed || g.buttons[5]?.pressed); if (b && !m.bx) menu(!MENU.ouvert); m.bx = b; }
      if (M.abs(x) > .7 && M.abs(y) < .6 && !m.arc) { if (!m.tourne) { m.tourne = true; tourner(-M.sign(x) * G.cran * M.PI / 180); bruit('tour'); vibrer(m, .2, 12); } } else if (M.abs(x) < .35) m.tourne = false;
      if (y < -.6 && !livre.m.visible) m.arc = true; else if (m.arc && M.hypot(x, y) < .3) { m.arc = false; const r = m.vise?.r; finArc(); partir(r); } if (m.arc && M.hypot(x, y) > .4) m.tour = M.atan2(-x, -y); }
    if ((m.arc || m.pris) && !E.occupe) { const cap = m.arc && m.tour != null && M.abs(m.tour) > .45 ? M.atan2(-d_.x, -d_.z) + m.tour : null; const v = viser(o_.clone(), d_.clone(), cap); m.vise = v; const s = v.r?.porte?.vers || !!v.r; if (s !== m.avant) { m.avant = s; vibrer(m, .18, 10); } visee = v; }
  }
  if (!MAINS.some(m => m.point)) POINT.visible = false; if (visee) montrerArc(visee, true); else if (mArc.visible) finArc();
}
const POINT = new THREE.Mesh(new THREE.SphereGeometry(.007, 10, 8), new THREE.MeshBasicMaterial({color: 0x7a2320, depthTest: false, toneMapped: false})); POINT.renderOrder = 70; POINT.visible = false; S.add(POINT);
async function entrer() {
  reveil(); try { const s = await navigator.xr.requestSession('immersive-vr', {optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'layers']}); R.xr.setFramebufferScaleFactor(nivVR()[0]); qualiteVR(); E.enVR = true; await R.xr.setSession(s); document.body.classList.add('casque'); s.addEventListener('end', () => { E.enVR = false; document.body.classList.remove('casque'); MENU.ouvert = false; joueur.rotation.y = 0; E.yaw = regard(); taille(); hauteur(); majMenu(); });
    const y = E.yaw, p = [joueur.position.x, E.sol, joueur.position.z]; joueur.rotation.y = 0; let n = 0; const attendre = () => { if (++n < 12 || tete().y - joueur.position.y === 0 && n < 90) return void (E.apres = attendre); E.apres = null; mesurer(); placer(...p, y); dire('Le petit manche en avant, visez, lâchez', 6000); }; E.apres = attendre; }
  catch (e) { E.enVR = false; console.warn(e); dire('Le casque n’a pas voulu : ' + (e.message || e), 5000); }
}

/* ============================================================ à l'écran : la souris, le doigt, le clavier */
const T = R.domElement, D = {}; const versSol = ev => { const n = new THREE.Vector2(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2); rc.setFromCamera(n, cam); const o = rc.ray.origin, d = rc.ray.direction, J = E.piece, P = o.clone(); let r = null; const O = new THREE.Vector3(); for (let k = 0; k < (J.jour ? 1800 : 900); k++) { const a = P.y; O.copy(P); P.addScaledVector(d, .03); const pq = perce(J, O, P, .15); if (pq) { r = {porte: pq}; break; } const x0 = J.pas.x0 || 0, z0 = J.pas.z0 || 0, hors = P.x < x0 || P.z < z0 || P.x > x0 + J.pas.nx * J.pas.r || P.z > z0 + J.pas.ny * J.pas.r; if (hors || bute(J, P.x, P.y, P.z)) { const q = J.pass.map(q => [M.hypot(P.x - q.x, P.z - q.z), q]).filter(([l, q]) => l < q.l / 2 + .4 && P.y > q.b - .3 && P.y < q.b + q.h + .4).sort((a, b) => a[0] - b[0])[0]; if (q) r = {porte: q[1]}; else if (!hors) { const s = pres(J, P.x, P.z, E.sol, .9, 1); if (s) r = {p: s}; } break; } if (d.y < 0) { const s = solEn(J, P.x, P.z, P.y, .06); if (s != null && a >= s - .001 && P.y <= s + .03) { r = {p: [P.x, s, P.z]}; break; } if (sousSol(J, P)) { const s2 = pres(J, P.x, P.z, P.y, .8, .8); if (s2) r = {p: s2}; break; } } } return r; };
T.addEventListener('pointerdown', ev => { reveil(); D.x = ev.clientX; D.y = ev.clientY; D.t = performance.now(); D.b = 0; D.on = 1; T.setPointerCapture(ev.pointerId); });
T.addEventListener('pointermove', ev => { if (!E.piece || E.enVR) return; if (D.on) { const dx = ev.clientX - D.x, dy = ev.clientY - D.y; D.b += M.abs(dx) + M.abs(dy); D.x = ev.clientX; D.y = ev.clientY; if (D.b > 6) { const s = cam.fov * M.PI / 180 / innerHeight; E.yaw += dx * s; E.pitch = borne(E.pitch + dy * s, -1.45, 1.45); finArc(); } } else if (ev.pointerType === 'mouse' && !MENU.ouvert) { D.v = versSol(ev); montrerArc({r: D.v, pts: []}, false); T.style.cursor = D.v ? 'pointer' : 'grab'; } });
T.addEventListener('pointerup', ev => { if (D.on && D.b < 7 && E.piece && !E.enVR && performance.now() - D.t < 700) { const r = versSol(ev); if (r) { if (r.porte) aller(r.porte.vers, E.ici); else glisserVers(r.p); } } D.on = 0; });
T.addEventListener('wheel', ev => { ev.preventDefault(); cam.fov = borne(cam.fov + ev.deltaY * .03, 30, 95); cam.updateProjectionMatrix(); }, {passive: false});
let GL = null; const glisserVers = p => { GL = {a: joueur.position.clone(), b: p, y: E.sol, t: 0, d: M.max(.25, M.hypot(p[0] - joueur.position.x, p[2] - joueur.position.z) / 5)}; bruit('pas'); };
const TC = new Set(), CL = {ArrowUp: 'z', ArrowDown: 's', ArrowLeft: 'g', ArrowRight: 'd', KeyW: 'z', KeyS: 's', KeyA: 'q', KeyD: 'f'};
addEventListener('keydown', ev => { if (ev.code === 'Escape' || ev.code === 'KeyM') { menu(!MENU.ouvert); return; } if (CL[ev.code]) { TC.add(CL[ev.code]); GL = null; reveil(); } }); addEventListener('keyup', ev => TC.delete(CL[ev.code])); addEventListener('blur', () => TC.clear());
function marcher(dt) {
  if (GL) { GL.t += dt / GL.d; const k = M.min(1, GL.t), e = k * k * (3 - 2 * k); joueur.position.x = GL.a.x + (GL.b[0] - GL.a.x) * e; joueur.position.z = GL.a.z + (GL.b[2] - GL.a.z) * e; E.sol = GL.y + (GL.b[1] - GL.y) * e; if (k === 1) GL = null; }
  if (TC.size && !E.occupe && !MENU.ouvert) { if (TC.has('g')) E.yaw += dt * 1.9; if (TC.has('d')) E.yaw -= dt * 1.9; const av = (TC.has('z') ? 1 : 0) - (TC.has('s') ? 1 : 0), co = (TC.has('f') ? 1 : 0) - (TC.has('q') ? 1 : 0); if (av || co) { const v = dt * 2.4, dx = (-M.sin(E.yaw) * av + M.cos(E.yaw) * co) * v, dz = (-M.cos(E.yaw) * av - M.sin(E.yaw) * co) * v, J = E.piece, essai = (x, z) => { const h = solEn(J, joueur.position.x + x, joueur.position.z + z, E.sol, .32); if (h == null) return false; joueur.position.x += x; joueur.position.z += z; E.sol += (h - E.sol) * M.min(1, dt * 12); return true; }; if (!essai(dx, dz) && !essai(dx, 0) && !essai(0, dz)) { const q = J.pass.find(q => M.hypot(q.x - joueur.position.x, q.z - joueur.position.z) < q.l / 2 + .5 && M.abs(q.b - E.sol) < .8 && dx * q.n[0] + dz * q.n[1] < -v * .5); if (q) aller(q.vers, E.ici); } } }
}
function reveil() { if (E.touche) return; E.touche = true; try { sons()?.reveiller?.(); } catch (e) { /* rien */ } if (E.ici) ambiance(E.ici); }

/* ============================================================ la boucle */
let avant = performance.now(), im = 0, tIm = avant, tV = 0; const CPT = ecriteau(300, 60); CPT.m.visible = false; cam.add(CPT.m); CPT.m.position.set(-.35, -.42, -1.4);
function tour(now) {
  const dt = M.min(.1, (now - avant) / 1000); avant = now; temps.value = now / 1000 % 1000; E.temps += dt; im++;
  if (N.o !== N.but) { const s = M.sign(N.but - N.o); N.o = borne(N.o + s * dt * N.v, 0, 1); if (s > 0 ? N.o >= N.but : N.o <= N.but) { N.o = N.but; const f = N.fin; N.fin = null; f?.(); } }
  let o = N.o; if (E.enVR && E.piece && !E.occupe) { const t = tete(), J = E.piece, x0 = J.pas.x0 || 0, z0 = J.pas.z0 || 0, d = M.max(x0 - t.x, z0 - t.z, t.x - x0 - J.pas.nx * J.pas.r, t.z - z0 - J.pas.ny * J.pas.r); o = M.max(o, borne(d * 6 + .3, 0, 1)); }
  voile.visible = E.enVR && o > .001; voile.material.uniforms.o.value = o; noir.style.opacity = E.enVR ? 0 : N.o; if (RUB.m.visible && now > finRub) RUB.m.visible = false;
  if (E.enVR) { E.apres?.(); if (E.piece) mainsVR(); } else if (E.piece) { marcher(dt); joueur.rotation.y = 0; hauteur(); cam.position.set(0, E.oeil, 0); cam.rotation.set(E.pitch, E.yaw, 0, 'YXZ'); }
  if (now - tV > 400) { tV = now; if (SON.en.some(s => s.feu)) volumes(); }
  R.info.reset(); R.render(S, cam);
  if (now - tIm > 1000) { E.ips = M.round(im * 1000 / (now - tIm)); im = 0; tIm = now; if (G.compteur) { const t = `${E.ips} images/s · ${M.round(R.info.render.triangles / 1000)} k`; $('#cpt').textContent = E.enVR ? '' : t; const x = CPT.x; x.clearRect(0, 0, 300, 60); x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, 300, 60); x.fillStyle = '#fff'; x.font = '26px sans-serif'; x.fillText(t, 12, 38); CPT.t.needsUpdate = true; } else $('#cpt').textContent = ''; CPT.m.visible = E.enVR && G.compteur; }
}

/* ============================================================ l'arrivée */
const debut = (location.hash.slice(1) in LIEUX) ? location.hash.slice(1) : 'dehors';
$('#entrer').onclick = entrer; $('#ici').onclick = () => { reveil(); $('#seuil').classList.add('parti'); }; $('#menu').onclick = () => { reveil(); menu(!MENU.ouvert); };
(async () => {
  const vr = !!navigator.xr && await navigator.xr.isSessionSupported('immersive-vr').catch(() => false); document.body.classList.toggle('peut', vr); $('#entrer').hidden = !vr; $('#entrer2').hidden = !vr; $('#entrer2').onclick = entrer; $('#ici').textContent = vr ? 'Le visiter à l’écran' : 'Entrer';
  taille(); R.setAnimationLoop(tour); await document.fonts?.load?.('600 30px Cinzel').catch(() => {}); await aller(debut, null); $('#seuil').classList.add('pret');
})();
window.__vr = {E, G, S, R, cam, joueur, aller, placer, menu, presser, viser, montrerArc, charger, cache, livre, menuCasque, LIEUX, THREE, solEn, pres};
