/* LES ÉNIGMES DU CHÂTEAU (01/01/2027, Luc : « que tu prépares les énigmes que tu as évoquées. Puis quand on rentre dans une pièce qui a une énigme, ça nous prévient qu'il y a une énigme »).
   Les objets (pierres, clés, anneaux…) sont fabriqués par outils/blender/vr/objets_vr.py : p/<lieu>/objets.json + objets.bin.gz + objets.webp.
   On les vise (à la main : 2 m ; à l'écran : le doigt ou la souris), on les prend, on les tourne, on les tire, on les pousse. Se promener reste libre, toujours. */
import { SALLES, OBJETS, brancher } from './salles.js?v=20';

export function creerEnigmes(X) {
  const {THREE, S, cam, joueur, E, G, MAINS} = X, M = Math, borne = (v, a, b) => M.min(b, M.max(a, v)), liss = (a, b, v) => { const t = borne((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const CLE = 'chateau-vr.enigmes', N = (() => { try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch (e) { return {}; } })(); N.sac ||= []; N.faites ||= {}; N.ind ||= {}; N.vues ||= {}; N.et ||= {}; N.mis ||= {}; brancher(N);
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(N)); } catch (e) { /* tant pis */ } };
  const A = {salle: null, P: {}, J: null, id: null, tenu: null, sur: null, T: 0, suite: [], regarder: null};   /* la pièce où l'on est : sa règle du jeu, ses objets, ce qu'on tient */
  const prete = id => SALLES[id] && !SALLES[id].enCours;

  /* ------------------------------------------------------------ les sons, fabriqués ici */
  const son = (d, f, o = {}) => { const ac = X.son(); if (!ac) return; const sr = ac.sampleRate, b = ac.createBuffer(1, M.max(1, sr * d | 0), sr), D = b.getChannelData(0); let m = 0; for (let i = 0; i < D.length; i++) { const t = i / sr; D[i] = f(t, M.random() * 2 - 1, m); m = D[i]; } const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = b; q.type = o.type || 'lowpass'; q.frequency.value = o.f || 6000; q.Q.value = o.q || .7; g.gain.value = (o.v ?? .5) * G.volume * G.bruits; s.connect(q).connect(g).connect(ac.destination); s.start(ac.currentTime + (o.dans || 0)); };
  const cloche = (f, d, v, dans = 0) => son(d, t => (M.sin(t * f * 6.283) + .45 * M.sin(t * f * 2.76 * 6.283) * M.exp(-t * 5) + .2 * M.sin(t * f * 5.4 * 6.283) * M.exp(-t * 11)) * M.exp(-t * 3.2 / d) * M.min(1, t * 400), {v, dans, f: 9000});
  const SON = {
    annonce: () => [[523.3, 0], [659.3, .16], [784, .34]].forEach(([f, d]) => cloche(f, 1.5, .11, d)),
    pierre: () => son(.42, (t, b) => b * .55 * M.exp(-t * 7) * (.6 + .4 * M.sin(t * 190)) + M.sin(t * 92 * 6.28) * M.exp(-(t) * 20) * .7 + (t > .3 ? M.sin((t - .3) * 130 * 6.28) * M.exp(-(t - .3) * 40) * .9 : 0), {f: 850, v: .8}),
    revient: () => son(.9, (t, b) => b * .5 * M.sin(M.min(1, t * 6) * 1.57) * M.exp(-t * 4) * (.5 + .5 * M.sin(t * 120)) + (t > .5 ? M.sin((t - .5) * 70 * 6.28) * M.exp(-(t - .5) * 18) : 0), {f: 620, v: .8}),
    tiroir: () => { son(2.1, (t, b) => b * .6 * M.sin(M.min(1, t / 2.1) * 3.1416) * (.55 + .45 * M.sin(t * 84 + M.sin(t * 9) * 3)), {f: 520, v: .9}); son(.5, t => M.sin(t * 64 * 6.28) * M.exp(-t * 12), {f: 400, v: .9, dans: 2.0}); },
    gagne: () => [[392, 0], [523.3, .2], [659.3, .4], [784, .62], [1046.5, .9]].forEach(([f, d]) => cloche(f, 2.2, .12, d)),
    papier: () => son(.45, (t, b) => b * (.5 + .5 * M.sin(t * 60 + M.sin(t * 37) * 4)) * M.sin(M.min(1, t / .45) * 3.14) * .6, {type: 'bandpass', f: 3600, q: .8, v: .5}),
    metal: () => { cloche(2100, .5, .07); cloche(3170, .35, .05, .05); },
    cran: () => son(.07, t => (M.sin(t * 2300 * 6.28) * .4 + M.sin(t * 760 * 6.28) * .6) * M.exp(-t * 95), {v: .5}),
    bloque: () => son(.16, (t, b) => M.sin(t * 240 * 6.28) * M.exp(-t * 42) * .7 + b * .2 * M.exp(-t * 70), {f: 1400, v: .6}),
    allume: () => { son(.5, (t, b) => b * (M.exp(-t * 26) * .9 + .35 * M.exp(-t * 5) * (.6 + .4 * M.sin(t * 70))), {type: 'bandpass', f: 3400, q: .6, v: .6}); son(.5, (t, b) => b * M.sin(M.min(1, t / .5) * 3.14) * .5, {f: 700, v: .5, dans: .14}); },
    drap: () => son(1.3, (t, b) => b * M.sin(M.min(1, t / 1.3) * 3.14) * (.55 + .45 * M.sin(t * 21 + M.sin(t * 13) * 2)) * .8, {type: 'bandpass', f: 1500, q: .5, v: .7}),
    grince: () => son(.8, (t, b) => (M.sin(t * (210 + 90 * M.sin(t * 7)) * 6.28) * .3 + b * .12) * M.sin(M.min(1, t / .8) * 3.14), {type: 'bandpass', f: 900, q: 1.4, v: .5}),
    serrure: () => { son(.09, t => M.sin(t * 900 * 6.28) * M.exp(-t * 60), {v: .5}); son(.16, t => (M.sin(t * 420 * 6.28) + .5 * M.sin(t * 1330 * 6.28)) * M.exp(-t * 34), {v: .6, dans: .22}); },
    grelot: () => { for (let i = 0; i < 9; i++) { const d = .02 + i * .10 + M.random() * .03, f = 3350 + M.random() * 260; cloche(f, .42, .055, d); cloche(f * 1.52, .25, .030, d + .004); } },
    miaou: (v = .5) => son(.78, t => { const D = .78, f = 455 * t - 250 * D / 3.1416 * (M.cos(3.1416 * t / D) - 1), o = M.sin(3.1416 * M.min(1, t / D)), w = f * 6.28318; return (M.sin(w) * .5 + M.sin(2 * w) * (.25 + .5 * o) + M.sin(3 * w) * .42 * o + M.sin(4 * w) * .22 * o * o + M.sin(5 * w) * .10 * o) * M.min(1, t * 16) * M.pow(M.max(0, 1 - t / D), .7) * .5; }, {type: 'bandpass', f: 1350, q: .55, v}),
    ronron: () => son(3.4, (t, b) => (b * .6 + M.sin(t * 52 * 6.28) * .35) * (.30 + .70 * M.max(0, M.sin(t * 24.5 * 6.28))) * M.sin(3.1416 * M.min(1, t / 3.4)) * (.75 + .25 * M.sin(t * 4.4)), {f: 330, v: .85}),
    souffle: () => son(.9, (t, b) => b * M.sin(M.min(1, t / .9) * 3.14) * .8, {type: 'bandpass', f: 700, q: .9, v: .6}),
  };
  let air = null; const courant = f => { const ac = X.son(); if (!ac) return; if (!air) { if (f < .02) return; const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), D = b.getChannelData(0); let l = 0; for (let i = 0; i < D.length; i++) { l = l * .92 + (M.random() * 2 - 1) * .08; D[i] = l * 3.5; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; q.type = 'bandpass'; q.Q.value = 2.2; g.gain.value = 0; s.connect(q).connect(g).connect(ac.destination); s.start(); air = {q, g, ac}; } air.g.gain.setTargetAtTime(f * .55 * G.volume * G.bruits, air.ac.currentTime, .12); air.q.frequency.setTargetAtTime(380 + 900 * f, air.ac.currentTime, .15); };

  /* un bruit qui dure (l'eau sur la roue) : on en règle la force à chaque image ; il se tait quand on sort */
  const flux = {}; const coule = (n, f, fr = 600) => { const ac = X.son(); if (!ac) return; let o = flux[n]; if (!o) { if (f < .02) return; const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), D = b.getChannelData(0); let l = 0; for (let i = 0; i < D.length; i++) { l = l * .8 + (M.random() * 2 - 1) * .2; D[i] = l * 2.4; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; q.type = 'lowpass'; q.Q.value = .6; g.gain.value = 0; s.connect(q).connect(g).connect(ac.destination); s.start(); o = flux[n] = {q, g, ac}; } o.g.gain.setTargetAtTime(f * G.volume * G.bruits, o.ac.currentTime, .25); o.q.frequency.setTargetAtTime(fr, o.ac.currentTime, .3); };
  /* ce qu'on voit par les fenêtres, quand le temps a changé dehors : d'autres images, ou celles de la pièce */
  const vitres = async (L, teinte) => { const J = A.J; for (const [i, m] of (J?.vitres9 || []).entries()) { m.userData.im ||= m.material.map; const u = L?.[i % L.length]; if (m.userData.u === (u || '')) continue; m.userData.u = u || ''; const t = u ? await X.image(X.EMP + u + '?v=' + X.V) : m.userData.im; if (u) { t.wrapS = THREE.MirroredRepeatWrapping; (J.jeter ||= []).push(t); } if (m.userData.u === (u || '')) { m.material.map = t; m.material.color.set(u && teinte || 0xffffff); m.material.needsUpdate = true; } } };

  /* ------------------------------------------------------------ les objets d'une pièce : fabriqués, rapportés, posés à leur place */
  /* un objet du dehors n'a pas de lumière peinte : la page l'éclaire d'après le temps qu'il fait (ciel, sol, soleil ou lune) ; f : au fond d'un puits, il fait noir */
  const auJour = (m, j) => { if (!j) return m; j.fond ||= new THREE.Vector4(1e4, 0, 1e4, 0); j.eau ||= new THREE.Vector2(-99, 0); const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { f(s); for (const n of ['ciel', 'sol', 'feu', 'vers', 'fond', 'eau']) s.uniforms['uJ' + n] = {value: j[n]}; s.vertexShader = 'varying vec3 vJo,vJn;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvJo=(modelMatrix*vec4(transformed,1.)).xyz;' + (j.lisse ? 'vJn=mat3(modelMatrix)*normal;' : '')); s.fragmentShader = 'uniform vec3 uJciel,uJsol,uJfeu,uJvers;uniform vec4 uJfond;uniform vec2 uJeau;varying vec3 vJo,vJn;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec3 N=normalize(' + (j.lisse ? 'vJn' : 'cross(dFdx(vJo),dFdy(vJo))') + ');if(dot(N,cameraPosition-vJo)<0.)N=-N;vec3 l=mix(uJsol,uJciel,N.y*.5+.5)+uJfeu*max(0.,dot(N,uJvers));float w=step(length(vJo.xz-uJfond.xz),.66);l*=mix(1.,.05+.95*smoothstep(uJfond.y+.28,uJfond.w,vJo.y),w);l*=mix(1.,.30,uJeau.y*smoothstep(.005,-.005,vJo.y-uJeau.x));diffuseColor.rgb=sqrt(diffuseColor.rgb*diffuseColor.rgb*l);}'); }; m.customProgramCacheKey = () => k() + '-jour' + (j.lisse ? 'L' : ''); return m; };
  /* ce que l'énigme remplace (une manivelle, un seau) est retiré du lieu : les triangles tout entiers dans une de ces boîtes, mesurées dans le repère de l'objet */
  function retirer(J, o, y0) { const c = M.cos(o.a * M.PI / 180), s = M.sin(o.a * M.PI / 180); let n = 0; for (const m of J.grp.children) { const g = m.geometry, q = g?.attributes.position, I = g?.index; if (!q?.normalized || !I) continue; const e = m.scale.x / 65535, x0 = m.position.x, a = q.array, i = I.array, d = k => { const x = a[k * 3] * e + x0 - o.x, z = a[k * 3 + 2] * e + x0 - o.z, u = x * c + z * s, v = z * c - x * s, y = a[k * 3 + 1] * e + x0 - y0; let b = 0; o.boites.forEach((B, j) => { if (u > B[0] && u < B[1] && v > B[2] && v < B[3] && y > B[4] && y < B[5]) b |= 1 << j; }); return b; }; for (let t = 0; t < i.length; t += 3) { const b = d(i[t]); if (b && b & d(i[t + 1]) & d(i[t + 2])) { i[t + 1] = i[t + 2] = i[t]; n++; } } } J.retires = n; }
  /* des lampes qu'on allume et qu'on éteint (SALLES[id].lampes : {p: [[x, hauteur, z]…], c}) : leur force est réglée par l'énigme, à chaque image */
  const LAM = {}, lampes = id => { const l = SALLES[id]?.lampes; return !l ? null : LAM[id] ||= {p: {value: l.p.map(q => V3(...q))}, i: {value: l.p.map(() => 0)}, c: {value: V3(...l.c)}}; };
  async function preparer(id, J, d) {
    const Z_ = SALLES[id]; if (!Z_?.objets) return; if (Z_.partage) d = d.replace(/[^/]+\/$/, Z_.partage + '/'); const q = '?v=' + X.V, O = await (await fetch(d + 'objets.json' + q)).json(), v = '?v=' + O.v, [B, map, ne] = await Promise.all([X.lireBin(d + 'objets.bin.gz' + v), X.image(d + 'objets.webp' + v), O.ne ? X.image(d + 'objets-n.webp' + v) : null]), P = {}, im9 = Z_.images ? await Promise.all(Z_.images.map(n => X.image(d + n + '.webp' + q))) : [], y0 = Z_.base && J.bas ? J.bas(...Z_.base) : 0, jr = O.jour ? Z_.jour(X) : null; if (Z_.retire) retirer(J, Z_.retire, y0);
    for (const p of O.parts) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B, p.p[0], p.p[1]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(B, p.uv[0], p.uv[1]), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(B, p.i[0], p.i[1]), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      const su = {value: 0}, vf = p.vif && ne && Z_.vif ? Z_.vif(p, X) : null, j = vf || Z_.lumiereDe?.(p, jr) || jr; if (j?.lisse) g.computeVertexNormals(); const m = new THREE.Mesh(g, auJour(X.eclaircir(new THREE.MeshBasicMaterial({map: vf ? ne : map, toneMapped: false}), 0, null, vf ? null : ne, su, lampes(id)), j)), G_ = new THREE.Group(); p.pivot[1] += y0; G_.position.set(...p.pivot); G_.add(m); J.grp.add(G_); P[p.n] = {n: p.n, g: G_, m, su, pos: V3(...p.pivot), d: p.d ? V3(...p.d) : P[p.de]?.d || null, bo: g.boundingBox, q: p, vu: true, j}; }
    const ds = Object.values(P).filter(p => p.d); for (const p of Object.values(P)) if (!p.d) p.d = (ds.sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0]?.d || V3(0, 1, 0)).clone();   /* une petite chose posée sur une autre regarde du même côté qu'elle */
    (J.jeter ||= []).push(map, ne, ...im9); J.objets = P; J.im9 = Object.fromEntries((Z_.images || []).map((n, i) => [n, im9[i]])); if (O.durs?.length) { J.durs = (J.durs || []).concat(O.durs); const g = J.pas, r = g.r, m = .24; for (const q of O.durs) for (let y = 0; y < g.ny; y++) for (let x = 0; x < g.nx; x++) { const X0 = (g.x0 || 0) + (x + .5) * r, Z0 = (g.z0 || 0) + (y + .5) * r; if (X0 > q[0] - m && X0 < q[2] + m && Z0 > q[1] - m && Z0 < q[3] + m) for (const c of J.couches) { const k = y * g.nx + x, h = c[k] / 100 - (g.bas ?? 1); if (c[k] && h > q[4] - .3 && h < q[5]) c[k] = 0; } } }   /* une table neuve : on ne marche plus à sa place */
  }
  const montrer = (p, oui) => { p.vu = oui; p.g.visible = oui; };
  const pas = (p, k) => p.g.position.copy(p.pos).addScaledVector(p.d, k);   /* le long de sa direction : 0 = comme fabriqué */

  /* ------------------------------------------------------------ le temps : ce qui bouge doucement, ce qui attend */
  const glisse = (d, f, fin) => A.suite.push({t: 0, d, f, fin, J: A.J}), apres = (d, f) => glisse(d, null, f), attendre = d => new Promise(f => apres(d, f));
  const anime = (d, f) => new Promise(r => glisse(d, k => f(k * k * (3 - 2 * k)), r));

  /* ------------------------------------------------------------ viser, prendre, lâcher */
  const ray = new THREE.Raycaster(), tmp = V3(), tmp2 = V3(), boite = new THREE.Box3();
  const actif = p => p.vu && p.geste && (!p.si || p.si());
  function viser(o, d, loin, main) {
    if (!A.salle) return null; const L = Object.values(A.P).filter(actif), h = A.porte; if (!h || main) return viserDans(L, o, d, loin, main);
    const v = viserDans(L.filter(p => p !== h), o, d, loin); return v && v.dist < PORTEE + .3 ? v : viserDans(L.filter(p => p === h), o, d, loin, null, 1) || v;   /* ce qu'on tient ne cache pas ce qui est derrière, à portée */
  }
  function viserDans(L, o, d, loin, main, net) {
    let m = null, dm = loin; if (!L.length) return null;
    if (main) for (const p of L) { if (p.creux && tmp.copy(main).sub(p.g.position).projectOnPlane(p.axe).length() < p.creux) continue; if (p.zone) boite.copy(p.zone).translate(p.g.position); else { p.m.updateWorldMatrix(true, false); boite.copy(p.bo).applyMatrix4(p.m.matrixWorld); } const k = M.min(boite.distanceToPoint(main), boite.distanceToPoint(tmp.copy(main).addScaledVector(d, .22))); const e = k - 1 + main.distanceTo(p.g.position) * .02; if (k < .07 && e < dm) { dm = e; m = p; } } if (m) return {p: m, pres: true, pt: main.clone()};
    ray.set(o, d); ray.far = loin; for (const p of L) { const h = ray.intersectObject(p.m, false)[0]; if (h && h.distance < dm) { dm = h.distance; m = {p, pt: h.point, dist: h.distance}; } }
    if (!m && !net) for (const p of L) { if (!p.zone) continue; boite.copy(p.zone).translate(p.g.position); if (!ray.ray.intersectBox(boite, tmp)) continue; const h = tmp.distanceTo(o); if (h < dm) { dm = h; m = {p, pt: tmp.clone(), dist: h}; } }   /* une chose fine (un fil de fer) : on la prend dans la place qu'elle occupe */
    if (!m && !net) { let c = .045; for (const p of L) { if (!p.large) continue; p.m.getWorldPosition(tmp); const t = tmp2.copy(tmp).sub(o).dot(d); if (t < .1 || t > loin) continue; const e = tmp2.copy(o).addScaledVector(d, t).distanceTo(tmp); if (e / t < c) { c = e / t; m = {p, pt: tmp.clone(), dist: t}; } } }   /* une petite chose : on la vise à peu près */
    return m;
  }
  /* l'angle autour d'un axe, l'avancée le long d'un axe : d'après la main (tout près) ou d'après ce qu'elle vise */
  const rep = p => { const a = p.axe.clone().normalize(), u = M.abs(a.y) < .9 ? V3(0, 1, 0).cross(a).normalize() : V3(1, 0, 0), v = a.clone().cross(u); return {a, u, v, c: p.centre ? p.centre.clone() : p.pos.clone()}; };
  const ou = (c, t) => { const {a, u, v, c: o} = t.r; let q; if (t.cote) { const w = t.cote, l = tmp2.copy(o).sub(t.pres ? X.tete() : c.o).length(); q = t.pres ? c.main.clone() : c.o.clone().addScaledVector(c.d, l); return q.sub(o).dot(w) / ((t.p.plateau || t.p.rayon || .15) * (t.pres && t.p.plateau ? .6 : 1)); }   /* un plateau : de gauche à droite, comme un tour de potier ; un rouleau vu de face : de haut en bas */
    if (t.pres) q = c.main.clone(); else { const k = c.d.dot(a); if (M.abs(k) > .12) { const l = o.clone().sub(c.o).dot(a) / k; q = l > 0 ? c.o.clone().addScaledVector(c.d, M.min(l, 6)) : null; } if (!q) q = c.o.clone().addScaledVector(c.d, o.distanceTo(c.o)); } q.sub(o); return M.atan2(q.dot(v), q.dot(u)); };
  const loin_ = (c, t) => { const {a, c: o} = t.r; if (t.pres) return c.main.clone().sub(o).dot(a); const w = o.clone().sub(c.o), b = a.dot(c.d), e = 1 - b * b; return e < .02 ? c.d.y * 2 : (b * w.dot(c.d) - w.dot(a)) / e; };
  /* PORTER : dans le casque, on tient la chose tant qu'on serre, et on la pose où on lâche ; à l'écran, on la glisse du doigt, ou un toucher la prend en main (elle suit) et un autre dit où la poser. p.depose(p, t) : où elle tombe ; p.enMain(p, dt, t) : à chaque instant */
  const suivre = (p, v, dt, k = 16) => p.g.position.lerp(v, 1 - M.exp(-dt * k)), qM = new THREE.Quaternion(), eM = new THREE.Euler();
  function porter(dt) {
    const t = A.tenu?.p.geste === 'porter' ? A.tenu : null, p = t?.p || A.porte; if (!p) return;
    if (t) { if (!t.pres && !t.libre && t.bouge < .03) return; const c = t.c; if (c.main) { suivre(p, tmp.copy(c.main).addScaledVector(c.d, t.pres ? .05 : .22), dt, 22); if (p.incline) { eM.set(borne(M.asin(c.d.y), -1.4, .9), M.atan2(-c.d.x, -c.d.z), 0, 'YXZ'); p.g.quaternion.slerp(qM.setFromEuler(eM), 1 - M.exp(-dt * 18)); } } else suivre(p, tmp.copy(c.o).addScaledVector(c.d, t.loin), dt, 20); }
    else if (!p.occ) { cam.getWorldPosition(tmp); tmp.addScaledVector(cam.getWorldDirection(tmp2), .66); eM.set(0, X.regard(), 0); suivre(p, tmp.add(tmp2.set(innerWidth < innerHeight ? .09 : .20, innerWidth < innerHeight ? -.32 : -.27, 0).applyEuler(eM)), dt, 12); if (p.incline) { eM.y += p.profil || 0; p.g.quaternion.slerp(qM.setFromEuler(eM), 1 - M.exp(-dt * 10)); } }
    p.enMain?.(p, dt, t);
  }
  function prendre(c, v) {   /* c : {o, d, main (ou null), vib} ; v : ce qu'on vise */
    const p = v.p, t = {p, pres: v.pres, c, bouge: 0, t: performance.now()}; c.vib?.(.35, 18);
    if (p.geste === 'tourner') { t.r = rep(p); if (p.plateau || !t.pres && M.abs(c.d.dot(t.r.a)) < .35) t.cote = t.r.a.clone().cross((t.pres ? X.tete().clone() : c.o.clone()).sub(t.r.c)).normalize(); t.a = ou(c, t); } else if (p.geste === 'tirer') { t.r = rep(p); t.a = loin_(c, t); t.v0 = p.val || 0; } else if (p.geste === 'porter') { t.loin = borne(p.g.position.distanceTo(c.o) - .12, .55, 1.3); t.d0 = c.d.clone(); } else if (p.geste === 'presser') p.quand?.(p, c);
    A.tenu = t; return t;
  }
  function bouger(c) {
    const t = A.tenu; if (!t) return; const p = t.p; t.c = c;
    if (p.geste === 'tourner') { const a = ou(c, t); let d = a - t.a; d -= M.round(d / (2 * M.PI)) * 2 * M.PI; t.a = a; if (M.abs(d) > 1.2) return; t.bouge += M.abs(d); regler(p, (p.val || 0) + d * (p.sens || 1), c); }
    else if (p.geste === 'tirer') { const a = loin_(c, t) - t.a; t.bouge += M.abs(a) * .1; regler(p, t.v0 + a, c); }
    else if (p.geste === 'porter' && !t.pres) t.bouge = M.max(t.bouge, c.d.distanceTo(t.d0));
  }
  function regler(p, v, c) { v = borne(v, p.min ?? -Infinity, p.max ?? Infinity); const k = p.cran ? M.round(v / p.cran) : 0; if (p.cran && k !== p.kc) { p.kc = k; if (p.pret) { SON.cran(); c?.vib?.(.3, 12); } } p.val = v; p.montre?.(p); p.pendant?.(p); }
  function lacher() {
    const t = A.tenu; if (!t) return; A.tenu = null; const p = t.p, bref = t.bouge < .05 && performance.now() - t.t < 450;
    if (p.geste === 'porter') { if (E.enVR || t.bouge > .03) p.depose?.(p, t); else p.tape?.(p); return; } if (bref && p.tape) { p.tape(p); return; }
    if (p.cran && (p.geste === 'tourner' || p.geste === 'tirer')) { const a = p.val, b = M.round(a / p.cran) * p.cran; anime(.16, k => { p.val = a + (b - a) * k; p.montre?.(p); }).then(() => p.lache?.(p)); } else p.lache?.(p);
  }
  const crante = (p, n) => { if (p.va) return; p.va = 1; const a = p.val || 0, b = M.round(a / p.cran + n) * p.cran; anime(.28, k => { p.val = a + (b - a) * k; p.montre?.(p); }).then(() => { p.va = 0; p.kc = M.round(p.val / p.cran); SON.cran(); p.lache?.(p); }); };
  const eclaire = p => { if (A.sur === p) return false; A.sur = p; return !!p; };

  /* ------------------------------------------------------------ le papier qu'on lit, l'objet qu'on regarde de près : la même feuille, à l'écran et dans le casque */
  const PAP = X.ecriteau(900, 1040); PAP.m.visible = false; PAP.m.renderOrder = 62; S.add(PAP.m); let papFin = null; const voileP = document.querySelector('#papier'); voileP?.appendChild(PAP.c);
  const phrase = (x, t, X0, Y, L, h, al = 'center', sec) => { const fillText = (...q) => { if (!sec) x.fillText(...q); }; x.textAlign = al; x.textBaseline = 'alphabetic'; for (const para of String(t).replace(/ (?=[»?!:;])/g, '\u00a0').replace(/« /g, '«\u00a0').split('\n')) { let li = ''; for (const m of para.split(' ')) { if (li && x.measureText(li + m).width > L) { fillText(li.trim(), al === 'center' ? X0 + L / 2 : X0, Y); Y += h; li = ''; } li += m + ' '; } fillText(li.trim(), al === 'center' ? X0 + L / 2 : X0, Y); Y += h; } return Y; };
  function lire(o, fin) { X.dire(''); const x = PAP.x; x.clearRect(0, 0, 900, 1040); X.rouleau(x, 900, 1040, 30); let c = o.c || 40; const pol = () => { x.font = `${o.main ? 'italic ' : ''}500 ${c}px ${X.POL}`; }, hd = o.dessin ? (o.hd || 420) + 34 : 0; x.font = `600 40px ${X.TITRE}`; const ht = phrase(x, o.titre, 60, 0, 780, 48, 'center', 1) + 6; let hx, n0 = 0; for (;; c += 2) { pol(); hx = phrase(x, o.texte, 70, 0, 760, c * 1.24, 'center', 1); const n = M.round(hx / (c * 1.24)); n0 ||= n; if (n > n0 && o.texte.includes('\n')) { c -= 2; pol(); hx = phrase(x, o.texte, 70, 0, 760, c * 1.24, 'center', 1); break; } if (c >= 58 || ht + hd + hx > 700) break; }   /* le texte prend la place qu'il y a, et se pose au milieu de la feuille */
    x.fillStyle = X.ROUGE; x.font = `600 40px ${X.TITRE}`; let y = phrase(x, o.titre, 60, M.max(92, (960 - ht - hd - hx) / 2 + 40), 780, 48) + 6; if (o.dessin) { x.save(); x.translate(60, y); o.dessin(x, 780, o.hd || 420, X); x.restore(); y += (o.hd || 420) + 34; } x.fillStyle = X.ENCRE; pol(); phrase(x, o.texte, 70, y + 34, 760, c * 1.24); x.fillStyle = '#8a6a42'; x.font = `italic 500 28px ${X.POL}`; x.textAlign = 'center'; x.fillText(E.enVR ? 'La gâchette pour refermer' : 'Toucher pour refermer', 450, 1000); PAP.t.needsUpdate = true; papFin = fin || null; PAP.ouvert = true; PAP.quand = performance.now(); SON.papier();
    if (E.enVR) { const t = X.tete(), a = X.regard(); PAP.m.position.set(t.x - M.sin(a) * .8, t.y - .06 + borne(cam.getWorldDirection(tmp).y, -.5, .1) * .6, t.z - M.cos(a) * .8); PAP.m.rotation.set(-.06 + borne(tmp.y, -.5, .1) * .7, a, 0, 'YXZ'); PAP.m.scale.setScalar(.66 * G.textes); PAP.m.visible = true; } else voileP?.classList.add('la'); }
  function fermer() { if (!PAP.ouvert) return false; PAP.ouvert = false; PAP.m.visible = false; voileP?.classList.remove('la'); const f = papFin; papFin = null; f?.(); return true; }
  voileP?.addEventListener('click', () => { if (performance.now() - PAP.quand > 400) fermer(); });   /* le toucher qui vient d'ouvrir la feuille ne la referme pas */

  /* ------------------------------------------------------------ la sacoche : ce qu'on a trouvé, gardé pour plus tard */
  const sac_ = () => N.sac.filter(n => OBJETS[n] && !N.mis[n]), employer = n => { N.mis[n] = A.id; garder(); majSac(); }, a_ = n => N.sac.includes(n), prise = (n, sans) => { if (!a_(n)) N.sac.push(n); garder(); majSac(); const o = OBJETS[n]; if (o && !sans) lire({titre: o.nom, texte: o.texte, dessin: o.dessin, hd: o.hd, main: o.main, c: o.c}, () => X.dire(o.mot || 'Dans la sacoche', 2600)); };
  function versSac(p, fin) { const a = p.g.position.clone(); p.geste = null; p.su.value = 0; anime(.55, k => { const t = X.tete(), r = X.regard(), b = tmp.set(t.x - M.sin(r) * .35, t.y - .35, t.z - M.cos(r) * .35); p.g.position.lerpVectors(a, b, k); p.g.scale.setScalar(1 - .5 * k); }).then(() => { montrer(p, false); p.g.scale.setScalar(1); fin?.(); }); }
  const bSac = document.querySelector('#sac'); function majSac() { if (bSac) { const k = sac_().length; bSac.hidden = !k || E.enVR; bSac.textContent = 'La sacoche · ' + k; } } bSac?.addEventListener('click', () => { X.ouvrir('sac'); });

  /* ------------------------------------------------------------ la bougie qu'on porte : elle éclaire les murs, elle penche au moindre souffle */
  const ecran = X.bougeoir(); ecran.g.visible = false; cam.add(ecran.g); const repos = V3(-.20, -.27, -.52), vise = V3(), bo = V3(), pen = V3();
  const B = {vers: null, f: 0, mort: 0}; function bougie(dt) {
    const s = A.salle, vr = E.enVR && MAINS.find(m => m.src && m.bougeoir), b = vr ? vr.bougeoir : ecran; ecran.g.visible = !E.enVR && !!s?.bougie && !!E.piece; if (ecran.g.visible) { const p = B.vers; vise.copy(repos); if (innerWidth < innerHeight) vise.set(-.11, -.30, -.52); if (p && p.pos.distanceTo(X.tete()) < 2.1) { cam.worldToLocal(vise.copy(p.pos).addScaledVector(p.d, .15).add(tmp.set(-M.cos(E.yaw) * .17, -.15, M.sin(E.yaw) * .17))); } ecran.g.position.lerp(vise, 1 - M.exp(-dt * 5)); ecran.g.quaternion.setFromEuler(new THREE.Euler(-E.pitch, 0, 0)); }
    const q = s?.lumiere?.(C_, dt); if (q) { X.BO.p.value.copy(q.p); X.BO.i.value = q.i; } if (!vr && !ecran.g.visible) { if (!q) X.BO.i.value = 0; if (air) courant(0); return; }   /* une bougie posée dans la pièce (lumiere) passe avant celle qu'on porte */ b.g.localToWorld(bo.set(0, .135, 0)); if (!q) X.BO.p.value.copy(bo); pen.set(0, 0, 0); let f = 0; if (s?.air) f = s.air(bo, pen, A) || 0;
    const t = A.T, v = M.sin(t * 9.1) * .5 + M.sin(t * 14.7 + 1) * .3 + M.sin(t * 23 + 2) * .2, h = .05 + .5 * M.min(1, M.abs(f)); pen.x += v * h * .10; pen.z += M.cos(t * 11.3) * h * .08; B.mort = M.max(0, B.mort - dt); const vie = B.mort > 0 ? liss(.5, 0, B.mort) * .9 + .1 * (B.mort < .5) : 1; b.pen.value.lerp(pen, 1 - M.exp(-dt * 9)); b.vie.value = vie * (1 - .22 * M.min(1, M.abs(f))); if (!q) X.BO.i.value = (s?.bougie ? 1 : 0) * vie * (1 + v * (.05 + .10 * M.abs(f)) - .22 * M.min(1, M.abs(f))); courant(M.min(1, M.abs(f)) * (vie > .5 ? 1 : 0));
  }

  /* ------------------------------------------------------------ entrer, sortir, le temps qui passe */
  function arriver(id, J) { for (const n in flux) coule(n, 0); A.tenu = null; A.porte = null; A.suite = A.suite.filter(s => s.J === J); A.salle = prete(id) ? SALLES[id] : null; A.J = J; A.id = id; A.P = J.objets || {}; A.sur = null; B.vers = null; A.regarder = null; if (A.salle) { N.et[id] ||= {}; A.et = N.et[id]; A.salle.entrer?.(C_); N.vues[id] = 1; garder(); } majSac(); }
  const annonce = id => !prete(id) || !SALLES[id].titre ? '' : N.faites[id] ? '✓ Énigme résolue : ' + SALLES[id].titre : '✦ Une énigme vous attend ici';
  function gagner(id, sans) { if (N.faites[id]) return; N.faites[id] = 1; garder(); if (!sans) SON.gagne(); X.majMenu(); }
  function tour(dt) {
    A.T += dt; for (const s of [...A.suite]) { s.t += dt; const k = s.d ? M.min(1, s.t / s.d) : 1; s.f?.(k); if (k >= 1) { A.suite.splice(A.suite.indexOf(s), 1); s.fin?.(); } }
    bougie(dt); porter(dt); A.salle?.tour?.(C_, dt); for (const p of Object.values(A.P)) { const b = p === A.sur || p === A.tenu?.p ? .75 + .25 * M.sin(A.T * 5) : p.appel ? .25 + .2 * M.sin(A.T * 2.4) : 0; p.su.value += (b - p.su.value) * M.min(1, dt * 10); }
    if (A.regarder && !E.enVR) { const r = A.regarder; r.t += dt; const k = 1 - M.exp(-dt * 6); let d = r.yaw - E.yaw; d -= M.round(d / (2 * M.PI)) * 2 * M.PI; E.yaw += d * k; E.pitch += (r.pitch - E.pitch) * k; if (r.t > 1.1) A.regarder = null; }
  }
  const C_ = {THREE, A, N, B, E, G, V3, M, borne, liss, S, SON, X, get P() { return A.P; }, get et() { return A.et; }, garder, montrer, pas, glisse, apres, anime, attendre, gagner, prise, versSac, lire, voir: p => { if (!E.enVR) approcher(p); }, a: a_, en: n => a_(n) && !N.mis[n], employer, crante, regler, dire: X.dire, son, cloche, coule, vitres, majSac, veilleuse, rallumer, lampes: () => lampes(A.id)};

  /* LA BOUGIE DE FIRMIN : une par pièce (communs.py, veilleuse) ; elle se rallume quand l'énigme de la pièce est trouvée, et elle éclaire son mur */
  const MUR = () => new THREE.ShaderMaterial({uniforms: {t: X.temps, k: {value: 0}}, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,k;void main(){float r=length(u),f=smoothstep(1.,.25,r)/(1.+7.*r*r);gl_FragColor=vec4(vec3(.98,.70,.40)*f*k*(.94+.03*sin(t*9.1)+.03*sin(t*14.7+1.)),1.);}'});
  function veilleuse() {
    const J = A.J, p = A.P['veilleuse-cire']; if (!p) return null; if (!J.veille9) { const f = p.q.feu, a = X.faces([[f[0], f[1], f[2], .021, .056]], X.M_FLAMME.clone(), 1), b = X.faces([[f[0], f[1] + .022, f[2], .62, .62]], X.M_LUEUR.clone()), m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), MUR()); for (const q of [a, b]) { q.material.uniforms.t = X.temps; J.grp.add(q); } const w = A.P.veilleuse; m.position.copy(w.pos).addScaledVector(w.d, .072); m.position.y = f[1]; m.rotation.y = M.atan2(w.d.x, w.d.z); m.renderOrder = 3; J.grp.add(m); J.veille9 = {a, b, m, regler(k) { a.visible = b.visible = m.visible = k > .01; a.scale.setScalar(1); m.material.uniforms.k.value = k; }}; }
    J.veille9.regler(N.faites[A.id] ? 1 : 0); return J.veille9;
  }
  async function rallumer(id) { const P = A.P, v = veilleuse(), w = P.veilleuse; if (v && w) { w.ecart = 1.15; w.recul = 1.35; C_.voir(w); await attendre(1.15); if (A.P !== P) return; SON.allume(); await anime(.9, k => v.regler(k)); if (A.P !== P) return; } gagner(id); X.dire('La bougie de Firmin s’est rallumée.', 4200); await attendre(1.2); }

  /* ------------------------------------------------------------ dans le casque */
  const ctx = (m, o, d) => ({o: o.clone(), d: d.clone(), main: o.clone(), vib: (f, ms) => X.vibrer(m, f, ms)});
  function mainVR(m, o, d) {   /* à chaque image, pour chaque main ; vrai si la main s'occupe d'un objet (alors pas d'arc) */
    if (PAP.ouvert) { m.obj = null; return true; } if (A.tenu && A.tenu.m === m) { bouger(ctx(m, o, d)); return true; } if (m.pris || m.arc) { m.obj = null; return false; } const v = viser(o, d, 2.2, o); if (v?.p !== m.obj?.p && v) X.vibrer(m, .15, 8); m.obj = v; return !!v;
  }
  function gachette(m, o, d) { if (fermer()) return true; if (!m.obj) return false; if (A.tenu && A.tenu.m !== m) return true; const t = prendre(ctx(m, o, d), m.obj); t.m = m; return true; }
  function gachetteFin(m) { if (A.tenu && A.tenu.m === m) { lacher(); return true; } return false; }
  function surVR() { const l = MAINS.map(m => m.obj?.p).filter(Boolean); A.sur = l[1] || l[0] || null; }

  /* ------------------------------------------------------------ à l'écran : la souris, le doigt */
  const PORTEE = 1.9; let dernier = null;
  const cE = r => ({o: r.origin.clone(), d: r.direction.clone(), main: null});
  function approcher(p) { const n = p.d || tmp2.copy(X.tete()).sub(p.pos).setY(0).normalize(), k = p.recul && innerWidth < innerHeight ? p.recul : p.ecart || .85, o = p.mire || p.pos, q = X.pres(A.J, p.pos.x + n.x * k, p.pos.z + n.z * k, E.sol, 1.2, .8); if (!q) return; X.glisserVers(q); const dx = o.x - q[0], dz = o.z - q[2]; A.regarder = {yaw: M.atan2(-dx, -dz), pitch: M.atan2(o.y - q[1] - E.oeil, M.hypot(dx, dz)), t: 0}; }
  const mal = p => { if (!p.face) return false; const t = X.tete(), x = t.x - p.pos.x, z = t.z - p.pos.z; return (x * p.d.x + z * p.d.z) / (M.hypot(x, z) || 1) < p.face; }, loinDe = v => v.dist > (v.p.portee || PORTEE) || mal(v.p);   /* p.face : cette chose se prend d'un certain côté ; d'ailleurs, on va d'abord s'y mettre */
  function bas(r) { const v = viser(r.origin, r.direction, 7); if (!v || loinDe(v) || !['tourner', 'tirer', 'porter'].includes(v.p.geste) || A.porte && v.p.geste === 'porter') return false; dernier = v.p; A.sur = v.p; prendre(cE(r), v); return true; }   /* ce qui se tourne, ce qui se tire : on le tient tout de suite */
  function toucher(r, souris) {   /* un toucher bref : on s'approche ; la bougie y va ; puis on presse, on prend */
    const v = viser(r.origin, r.direction, 7); if (!v) { B.vers = null; return false; } const p = v.p; A.sur = p; if (!souris) apres(1.6, () => { if (A.sur === p) A.sur = null; }); if (loinDe(v)) { B.vers = dernier = p; approcher(p); return true; } if (A.salle.bougie && p.flamme && !souris && dernier !== p) { B.vers = dernier = p; return true; } B.vers = dernier = p; prendre(cE(r), v); lacher(); return true;
  }
  function survol(r) { if (A.tenu) return true; const v = viser(r.origin, r.direction, 7); A.sur = v?.p || null; if (v && v.dist < PORTEE + .3) { B.vers = v.p; dernier = v.p; } else if (!v) { B.vers = null; } return !!v; }
  const tire = r => { if (A.tenu) bouger(cE(r)); };

  /* ------------------------------------------------------------ dans le livre : où l'on en est, un coup de pouce, la solution */
  const nomSalle = id => X.LIEUX[id]?.nom || id;
  function lignes(onglet) {
    if (onglet === 'sac') return sac_().length ? sac_().map(n => ({titre: OBJETS[n].nom, textes: [OBJETS[n].court || OBJETS[n].texte], touches: [['en:revoir=' + n, 'La regarder']]})) : [{titre: 'La sacoche', textes: ['Elle est vide. Ce que vous trouverez s’y rangera tout seul.']}];
    const L = [], ids = Object.keys(SALLES).filter(k => prete(k) && SALLES[k].titre), id = prete(A.id) && SALLES[A.id].titre ? A.id : null;
    if (id) { const s = SALLES[id], n = N.ind[id] || 0, f = N.faites[id]; const T = []; for (let i = 0; i < M.min(n, s.indices.length); i++) T.push((i + 1) + '. ' + s.indices[i].t); const im = n && s.indices[M.min(n, s.indices.length) - 1].dessin;
      if (n > s.indices.length || f) L.push({titre: s.titre, dit: f ? 'résolue' : 'la solution', textes: [s.reponse, s.explication], touches: f ? [['en:refaire=' + id, 'La refaire']] : [['en:compris', 'J’ai compris'], ['en:montrer', 'Montrer la réponse']]});
      else L.push({titre: s.titre, dit: 'ici même', textes: T.length ? T : ['Elle se joue dans cette pièce. Un coup de pouce, si vous en voulez un :'], dessin: im ? {f: im, h: 210} : null, touches: n < s.indices.length ? [['en:indice', n ? 'Un autre coup de pouce' : 'Un coup de pouce']] : [['en:solution', 'Voir la solution']]}); }
    L.push({titre: 'Les énigmes du château', textes: ids.filter(k => N.faites[k] || N.vues[k]).map(k => `${N.faites[k] ? '✓' : '✦'} ${SALLES[k].titre} (${nomSalle(k)})`).concat((n => n ? [n > 1 ? `✦ ${n} énigmes que vous n’avez pas encore trouvées` : '✦ Une énigme que vous n’avez pas encore trouvée'] : [])(ids.filter(k => !N.faites[k] && !N.vues[k]).length), (v => v.length ? [`Bougies de Firmin rallumées : ${v.length} sur ${ids.filter(k => SALLES[k].veille).length}`] : [])(ids.filter(k => SALLES[k].veille && N.faites[k])), Object.values(SALLES).some(s => s.enCours) ? ['D’autres se préparent.'] : []), serre: 1}); if (!id) L.unshift({titre: 'Ici, pas d’énigme', textes: ['Quand une pièce en cache une, le ruban vous le dit en entrant.']});
    return L;
  }
  function presser(k) { const [a, b] = k.split('='); if (a === 'indice') { N.ind[A.id] = (N.ind[A.id] || 0) + 1; SON.papier(); } else if (a === 'solution') N.ind[A.id] = SALLES[A.id].indices.length + 1; else if (a === 'compris') { X.menu(false); return; } else if (a === 'montrer') { X.menu(false); A.salle?.montrer?.(C_); return; } else if (a === 'revoir') { X.menu(false); const o = OBJETS[b]; lire({titre: o.nom, texte: o.texte, dessin: o.dessin, hd: o.hd, main: o.main, c: o.c}); return; } else if (a === 'refaire') { delete N.faites[b]; N.ind[b] = 0; for (const q of [b, ...(SALLES[b].avec || [])]) { N.et[q] = {}; N.sac = N.sac.filter(n => OBJETS[n].de !== q); for (const n in N.mis) if (N.mis[n] === q || OBJETS[n]?.de === q) delete N.mis[n]; } garder(); X.menu(false); if (A.id === b) arriver(b, A.J); return; } garder(); X.majMenu(); }
  return {sac: sac_, lampes, preparer, arriver, annonce, sonner: id => { if (prete(id) && SALLES[id].titre && !N.faites[id]) SON.annonce(); }, tour, mainVR, gachette, gachetteFin, surVR, bas, toucher, survol, tire, haut: lacher, fermer, lignes, presser, majSac, SON, A, N, C: C_, get lu() { return PAP.ouvert; }, marque: id => !prete(id) || !SALLES[id].titre ? '' : N.faites[id] ? ' ✓' : N.vues[id] ? ' ✦' : ''};
}
