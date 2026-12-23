/* V109 (point 24, Luc : Google Flow coûte des crédits : « un aperçu de chaque vidéo fait par l'IA de l'application […] une animatique très courte et très simple ») :
   le lecteur d'animatique, partagé par l'atelier et le moteur (window.Animatique).
   L'aperçu est une DESCRIPTION de formes rendue par Claude (jamais du SVG ni du code) : {plans: [{du, fond, sol, formes, persos, objets, zoom, dit, passe}], indices, src, quand}.
   norm() la nettoie (nombres bornés, couleurs #rrggbb, chemins M/L/Q/C/Z seulement, textes sans < >) ; dessiner() la dessine (createElementNS, textContent : rien n'est lu comme du code) ;
   lecteur() rend un élément qui se joue comme une vidéo (play, pause, muted, loop, paused, ended, currentTime, duration, événements « play », « ended ») : le moteur le traite
   comme ses vraies vidéos (le son « une fois », la boucle, ↻ Réécouter). Les répliques passent en sous-titres ; lues par une voix de l'appareil quand le son est prévu (muted faux). */
(function(){
'use strict';
const W = 160, H = 90, NS = 'http://www.w3.org/2000/svg', MAX = 30000;
const num = (v, a, b, d) => { const n = +v; return isFinite(n) && v !== '' && v !== null ? Math.max(a, Math.min(b, n)) : d; };
const coul = (c, d) => /^#[0-9a-f]{6}$|^#[0-9a-f]{3}$/i.test(String(c || '')) ? c : d;
const txt = (s, n) => String(s == null ? '' : s).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 120);
const chemin = s => { s = String(s || '').trim(); return /^[MLQCZmlqcz0-9.,\s-]{1,400}$/.test(s) && /^[Mm]/.test(s) ? s : ''; };
/* D : la durée de chaque plan (secondes d'aperçu) ; T : le texte de la vidéo, plan par plan ({passe, dit}) */
function norm(o, D, T){ o = o && typeof o === 'object' ? o : {}; const L0 = Array.isArray(o.plans) ? o.plans : []; D = Array.isArray(D) && D.length ? D : L0.map(p => num(p && p.du, .5, 12, 2)); T = Array.isArray(T) ? T : [];
  const plans = D.map((du, k) => { const x = L0[k] && typeof L0[k] === 'object' ? L0[k] : {}, tx = T[k] || {};
    const formes = (Array.isArray(x.formes) ? x.formes : []).filter(f => f && typeof f === 'object').slice(0, 16).map(f => { const t = ['rect', 'cercle', 'chemin', 'texte'].includes(f.f) ? f.f : 'rect';
      return {f: t, x: num(f.x, -20, 180, 0), y: num(f.y, -20, 110, 0), l: num(f.l, 0, 180, 20), h: num(f.h, 0, 110, 10), r: num(f.r, 0, 90, 6), d: t === 'chemin' ? chemin(f.d) : '', c: coul(f.c, '#5b6b66'), t: t === 'texte' ? txt(f.t, 40) : ''}; })
      .filter(f => f.f !== 'chemin' || f.d);
    const persos = (Array.isArray(x.persos) ? x.persos : []).filter(p => p && typeof p === 'object').slice(0, 6).map(p => ({nom: txt(p.nom, 24), c: coul(p.c, '#e9d8b4'),
      x: num(p.x, 0, 160, 80), y: num(p.y, 20, 90, 72), vers: Array.isArray(p.vers) ? [num(p.vers[0], 0, 160, 80), num(p.vers[1], 20, 90, 72)] : null,
      entre: ['gauche', 'droite'].includes(p.entre) ? p.entre : '', sort: ['gauche', 'droite'].includes(p.sort) ? p.sort : ''}));
    const objets = (Array.isArray(x.objets) ? x.objets : []).filter(b => b && typeof b === 'object').slice(0, 6).map(b => ({nom: txt(b.nom, 30), c: coul(b.c, '#f3c34a'),
      x: num(b.x, 0, 160, 80), y: num(b.y, 0, 90, 60), forme: ['cercle', 'rect', 'etoile'].includes(b.forme) ? b.forme : 'cercle', apparait: num(b.apparait, 0, 1, 0)}));
    return {du: num(du, .5, 12, 2), fond: coul(x.fond, '#1f2d2a'), sol: coul(x.sol, '#33443f'), formes, persos, objets, zoom: num(x.zoom, 1, 2, 1), dit: txt(x.dit || tx.dit, 220), passe: txt(x.passe || tx.passe, 220)}; });
  const r = {plans, indices: txt(o.indices, 200), src: txt(o.src, 20), quand: txt(o.quand, 20)};
  if(o.ou && typeof o.ou === 'object') r.ou = {page: txt(o.ou.page, 60), element: txt(o.ou.element, 60)};
  while(JSON.stringify(r).length > MAX && r.plans.some(p => p.formes.length)) r.plans.forEach(p => { p.formes = p.formes.slice(0, Math.max(0, p.formes.length - 4)); });   // trop lourd : on simplifie
  while(JSON.stringify(r).length > MAX && r.plans.length > 1) r.plans.pop();
  return r; }
const ok = A => !!(A && Array.isArray(A.plans) && A.plans.length);
function el(tag, at, t){ const n = document.createElementNS(NS, tag); Object.keys(at).forEach(k => n.setAttribute(k, at[k])); if(t) n.textContent = t; return n; }
const ff = 'Inter, system-ui, sans-serif';
function dessiner(svg, pl, t){ while(svg.firstChild) svg.removeChild(svg.firstChild); if(!pl) return; t = Math.max(0, Math.min(1, t || 0));
  svg.appendChild(el('rect', {x: 0, y: 0, width: W, height: H, fill: pl.fond}));
  const z = 1 + (pl.zoom - 1) * t, g = el('g', {transform: `translate(${W / 2} ${H / 2}) scale(${z.toFixed(3)}) translate(${-W / 2} ${-H / 2})`}); svg.appendChild(g);
  g.appendChild(el('rect', {x: -40, y: 70, width: W + 80, height: 40, fill: pl.sol}));
  pl.formes.forEach(f => { if(f.f === 'rect') g.appendChild(el('rect', {x: f.x, y: f.y, width: f.l, height: f.h, rx: 1.5, fill: f.c, opacity: .9}));
    else if(f.f === 'cercle') g.appendChild(el('circle', {cx: f.x, cy: f.y, r: f.r, fill: f.c, opacity: .9}));
    else if(f.f === 'chemin') g.appendChild(el('path', {d: f.d, fill: 'none', stroke: f.c, 'stroke-width': 1.4, 'stroke-linecap': 'round'}));
    else g.appendChild(el('text', {x: f.x, y: f.y, fill: f.c, 'font-size': 6, 'font-family': ff}, f.t)); });
  pl.objets.forEach(b => { if(t < b.apparait) return; const a = Math.min(1, (t - b.apparait) * 5), o = el('g', {opacity: a.toFixed(2)});
    if(b.forme === 'rect') o.appendChild(el('rect', {x: b.x - 4, y: b.y - 3, width: 8, height: 6, rx: 1, fill: b.c, stroke: '#fff', 'stroke-width': .6}));
    else if(b.forme === 'etoile') o.appendChild(el('path', {d: `M${b.x} ${b.y - 5} L${b.x + 1.6} ${b.y - 1.5} L${b.x + 5} ${b.y - 1.2} L${b.x + 2.4} ${b.y + 1.2} L${b.x + 3.2} ${b.y + 5} L${b.x} ${b.y + 3} L${b.x - 3.2} ${b.y + 5} L${b.x - 2.4} ${b.y + 1.2} L${b.x - 5} ${b.y - 1.2} L${b.x - 1.6} ${b.y - 1.5} Z`, fill: b.c, stroke: '#fff', 'stroke-width': .5}));
    else o.appendChild(el('circle', {cx: b.x, cy: b.y, r: 3.6, fill: b.c, stroke: '#fff', 'stroke-width': .6}));
    o.appendChild(el('text', {x: b.x, y: b.y - 6.5, fill: '#fff', 'font-size': 4.6, 'text-anchor': 'middle', 'font-family': ff, 'paint-order': 'stroke', stroke: '#0008', 'stroke-width': 1}, b.nom)); g.appendChild(o); });
  pl.persos.forEach(p => { const x0 = p.entre === 'gauche' ? -12 : p.entre === 'droite' ? 172 : p.x, y0 = p.y; let x1 = p.vers ? p.vers[0] : p.x; const y1 = p.vers ? p.vers[1] : p.y;
    if(p.sort) x1 = p.sort === 'gauche' ? -12 : 172; const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e;
    const o = el('g', {transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})`});
    o.appendChild(el('circle', {cx: 0, cy: -19, r: 4.2, fill: p.c})); o.appendChild(el('path', {d: 'M-6 0 Q-6 -14 0 -14 Q6 -14 6 0 Z', fill: p.c}));
    o.appendChild(el('text', {x: 0, y: -25.5, fill: '#fff', 'font-size': 5, 'text-anchor': 'middle', 'font-family': ff, 'paint-order': 'stroke', stroke: '#0009', 'stroke-width': 1.2}, p.nom)); g.appendChild(o); }); }
let css = false;
function style(){ if(css) return; css = true; const s = document.createElement('style'); s.textContent = `
.anim{position:relative;width:100%;height:100%;overflow:hidden;background:#111}
.anim>svg{display:block;width:100%;height:100%}
.anim .anim-st{position:absolute;left:5%;right:5%;bottom:5%;margin:0;padding:3px 8px;border-radius:6px;background:rgba(0,0,0,.62);color:#fff;font:600 clamp(11px,2.6vmin,17px)/1.35 Inter,system-ui,sans-serif;text-align:center;pointer-events:none}
.anim .anim-st:empty{display:none}
.anim .anim-n{position:absolute;top:6px;left:8px;padding:1px 8px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;font:12px/1.5 Inter,system-ui,sans-serif;pointer-events:none}
.anim .anim-marque{position:absolute;top:5px;right:6px;padding:0 6px;border-radius:999px;background:rgba(122,74,20,.85);color:#ffe9c7;font:600 10px/1.6 Inter,system-ui,sans-serif;letter-spacing:.04em;pointer-events:none}
.anim-bd{background:#000}.anim-bd .bd-i{position:absolute;inset:0;width:100%;height:100%;will-change:transform,opacity;pointer-events:none}.anim-bd .bd-noir{position:absolute;inset:0;background:#000;z-index:3;pointer-events:none}.anim-bd .anim-st{z-index:4}.anim-bd .bd-pli{position:absolute;top:0;bottom:0;width:18%;z-index:3;display:none;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(0,0,0,.42) 46%,rgba(255,250,235,.75) 54%,transparent)}
.anim-bd .bd-vide{display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;padding:8%;box-sizing:border-box;background:linear-gradient(135deg,#22332d,#12201b);color:#e9e2d0;text-align:center;font:500 clamp(11px,2.2vmin,16px)/1.45 Inter,system-ui,sans-serif}.anim-bd .bd-vide b{color:#f3d27a}
.anim-recue{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;background:rgba(0,0,0,.82);padding:16px}
.anim-recue .anim{width:min(94vw,760px);height:auto;aspect-ratio:16/9;border-radius:10px}
.anim-recue button{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:18px;cursor:pointer}`;
  document.head.appendChild(s); }
/* V124.228 (Luc, 22/12 : « on n'est pas dans du Flow […] il faut absolument que tu te raccroches à ta méthode ») : LA SÉQUENCE BD, SELON LA MÉTHODE (skills sequence-bd et son-des-videos) : des images qui se suivent ;
   UNE piste de dialogue pour la scène (plan.audio + de, a : ses secondes dans la piste), dite 10 % plus vite ; 1,6 s avant la 1re phrase, 2,6 s à la fin ; un plan long a sa 2e image (src2), fondue au milieu ; un insert
   (ins : la clé dont on parle) se montre PENDANT la voix, au moment du mot ; un seul mouvement à la fois ; les bouches ne bougent pas. La voix est l'horloge : l'image change sur le mot.
   A = {bd: true, sous, fondSrc, fondVol, entree, sortie, vitesse, plans: [{src, src2, audio, dv, de, a, du, dit, vu, cam, ins, mot}]}. */
const sansJeu = t => String(t || '').replace(/\s*\[[^\]]*\]\s*/g, ' ').replace(/\s+/g, ' ').trim();
const VIT = A => +(A && A.vitesse) > 0 ? +A.vitesse : 1.1, parleBD = (p, v) => p.audio && +p.dv > 0 ? Math.max(.3, ((+p.a > 0 ? +p.a : +p.dv) - (+p.de || 0)) / v / (+p.vit || 1)) : 0;
function monterBD(A){ const v = VIT(A), G = []; (A.plans || []).forEach((q, i) => { const p = Object.assign({}, q, {_i: i}), h = G[G.length - 1]; if(p.ins && h && sansJeu(h.dit)) h.inserts.push(p); else G.push(Object.assign(p, {inserts: []})); });
  let T = 0; const S = [], POS = []; G.forEach((p, k) => { const d = parleBD(p, v), len = d || (p.ins ? +p.du || 2 : +p.du > 0 ? +p.du : Math.max(2.4, Math.min(9, sansJeu(p.dit).length / 14 + .9))); p.av = k === 0 ? (A.entree == null ? 1.6 : +A.entree) : 0; /* V124.237 (Luc, 23/12 : « il y a des passages de plan très courts […] rajouter juste un peu de temps ») : un plan dure au moins 2,5 s ; avec un insert, assez pour voir le visage (1 s) puis la chose (1,8 s au moins) ; plus : ce que Luc a ajouté ou retiré */ { const iN = p.inserts.length, mini = p.ins ? 1.8 : Math.max(2.5, iN ? 1 + iN * 1.8 : 0), pl = +p.plus || 0; p.res = Math.max(0, mini - len) + (d ? .15 : 0); p.res = Math.max(-Math.max(0, len + p.res - (d || .8)), p.res + pl); } p.D = p.av + len + p.res + (k === G.length - 1 ? (A.sortie == null ? 2.6 : +A.sortie) : 0); p.S = T; p.parle = d; p.ecrit = d || (sansJeu(p.dit) ? len : 0); T += p.D; POS[p._i] = p.S;
    const pg0 = G[k - 1], der0 = pg0 && (pg0.inserts[pg0.inserts.length - 1] || pg0), trn = !!(p.livre && der0 && der0.livre === p.livre); let base = [{p, src: p.src, t0: p.S, f: trn ? .55 : k ? .2 : 0, tourne: trn, m: p}]; if(p.src2 && len >= 3) base.push({p, src: p.src2, t0: p.S + p.av + len / 2, f: .5, m: p}); p.inserts.forEach((q, n) => { const t = sansJeu(p.dit).toLowerCase(), w = String(q.mot || '').toLowerCase().trim(), at = w ? t.indexOf(w) : -1, tot2 = len + p.res, du0 = Math.max(1.2, (+q.du || 2) + (+q.plus || 0)); let x = p.S + p.av + (at >= 0 ? at / Math.max(1, t.length) * len : len * (n + 1) / (p.inserts.length + 1.6)); const pl0 = p.S + p.av + tot2, reste = p.inserts.length - n - 1, bout = pl0 - reste * 1.8; x = Math.max(p.S + p.av + Math.min(1, tot2 * .3) + n * 1.8, Math.min(x, bout - Math.min(1.8, tot2 * .6))); let du = Math.min(du0, bout - x); if(bout - x - du < 1.2) du = bout - x; /* pas de retour d'une fraction de seconde sur le visage */ q._d = du; POS[q._i] = x; base.push({p: q, src: q.src, t0: x, t1: x + du, f: q.livre && (p.inserts[n - 1] || p).livre === q.livre ? .55 : .2, tourne: !!(q.livre && (p.inserts[n - 1] || p).livre === q.livre), m: q, sur: p}); });
    base.sort((a, b) => a.t0 - b.t0); base.forEach((s, n) => { S.push(s); if(s.t1){ const nx = base[n + 1], b0 = base.filter(y => !y.t1 && y.t0 <= s.t1).pop(); if(!nx || nx.t0 > s.t1 + .05) S.push({p, src: b0.src, t0: s.t1, f: .2, m: p}); } }); });
  return {G, S, POS, tot: T}; }
/* la durée de chaque plan, telle qu'on la voit (l'atelier l'écrit sous chaque image) */
const dureesBD = A => { const {G, POS} = monterBD(A), R = []; G.forEach(p => { R[p._i] = {t: p.S, d: p.D}; p.inserts.forEach(q => { R[q._i] = {t: POS[q._i], d: q._d || 0}; }); }); return R; };
const dureeBD = A => A && A.plans && A.plans.length ? monterBD(A).tot : 0;
let MUET_SRC = ''; function silence(){ if(MUET_SRC) return MUET_SRC; const n = 1600, b = new Uint8Array(44 + n), v = new DataView(b.buffer), t = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); return (MUET_SRC = URL.createObjectURL(new Blob([b], {type: 'audio/wav'}))); }
function lecteurBD(A, o){ style(); o = o || {}; const n = document.createElement('div'); n.className = 'anim anim-bd'; n.setAttribute('role', 'img'); n.setAttribute('aria-label', o.nom || 'La vidéo');
  const V = VIT(A), {G, S, POS, tot} = monterBD({plans: A.plans.length ? A.plans : [{vu: 'Pas encore de plan'}], entree: A.entree, sortie: A.sortie, vitesse: A.vitesse}), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, IM = new Map();
  S.forEach(s => { const cle = s.src || 'vide' + s.p._i; if(!IM.has(cle)){ let i; if(s.src){ i = document.createElement('img'); i.alt = ''; i.draggable = false; i.src = s.src; i.style.objectFit = o.couvrir === false ? 'contain' : 'cover'; } else { i = document.createElement('div'); i.className = 'bd-vide'; const b = document.createElement('b'), z = document.createElement('span'); b.textContent = 'Plan ' + (s.p._i + 1); z.textContent = s.p.vu || 'Image à faire'; i.append(b, z); } i.classList.add('bd-i'); n.appendChild(i); IM.set(cle, i); } s.n = IM.get(cle); });
  const pli = document.createElement('i'); pli.className = 'bd-pli'; n.append(pli); const noir = document.createElement('i'); noir.className = 'bd-noir'; const st = document.createElement('p'); st.className = 'anim-st'; n.append(noir, st);
  const va = new Audio(), fo = A.fondSrc ? new Audio(A.fondSrc) : null; va.preload = 'auto'; if(fo){ fo.loop = true; fo.preload = 'auto'; }
  let T = 0, raf = 0, last = 0, enV = null, ct0 = -1, fige = 0; n.muted = o.muted !== false; n.loop = !!o.loop; n.paused = true; n.ended = false; n.duration = tot; n.apercu = true;
  const planA = t => { let k = 0; while(k < G.length - 1 && t >= G[k + 1].S - 1e-4) k++; return k; };
  const bouge = (i, p, x) => { if(calme || i.tagName !== 'IMG'){ i.style.transform = ''; return; } let z = 1.03, dx = 0, dy = 0; const c = p.cam || 'doux'; x = Math.max(0, Math.min(1, x)); if(c === 'avance') z = 1.02 + .08 * x; else if(c === 'recule') z = 1.1 - .08 * x; else if(c === 'gauche' || c === 'droite'){ z = 1.08; dx = (c === 'gauche' ? 1 : -1) * (2.6 - 5.2 * x); } else { z = 1.03 + .006 * Math.sin(T * 2 * Math.PI / 6); dy = .3 * Math.sin(T * 2 * Math.PI / 9); }
    i.style.transform = `translate(${dx.toFixed(3)}%,${dy.toFixed(3)}%) scale(${z.toFixed(4)})`; };
  const montrer = () => { let s = 0; while(s < S.length - 1 && T >= S[s + 1].t0) s++; const a = S[s], b = S[s - 1], f = a.f && b && b.n !== a.n ? Math.min(1, (T - a.t0) / a.f) : 1; IM.forEach(i => { const vu = i === a.n || (f < 1 && b && i === b.n); i.style.visibility = vu ? 'visible' : 'hidden'; if(vu){ const T0 = a.tourne && f < 1 && i === a.n; i.style.opacity = i === a.n && !T0 ? f : 1; i.style.zIndex = i === a.n ? 2 : 1; i.style.clipPath = T0 ? `inset(0 0 0 ${((1 - f) * 100).toFixed(2)}%)` : ''; } }); /* V124.238 (Luc : « il les tournera une à une ») : la page suivante se découvre de droite à gauche, avec l'ombre du pli */ { const P0 = a.tourne && f < 1; pli.style.display = P0 ? 'block' : 'none'; if(P0) pli.style.left = ((1 - f) * 100 - 9).toFixed(2) + '%'; }
    const av = m => m.S !== undefined ? (T - m.S) / m.D : (T - a.t0) / Math.max(.5, (a.t1 || a.t0 + 2) - a.t0); if(f < 1 && b) bouge(b.n, b.m, av(b.m)); bouge(a.n, a.m, av(a.m));
    const k = planA(T), p = G[k], fin = tot - T; noir.style.opacity = n.loop || n.fige ? 0 : T < .8 ? 1 - T / .8 : fin < .8 ? 1 - Math.max(0, fin) / .8 : 0; st.textContent = A.sous && p.ecrit && T >= p.S + p.av - .05 && T < p.S + p.av + p.ecrit + .4 ? (A.noms && p.qui ? p.qui + ' : ' : '') + sansJeu(p.dit) : '';   /* V124.237 : écrites aussi quand la voix n'est pas encore faite */ if(fo && !n.muted) try{ fo.volume = Math.max(0, Math.min(1, (+A.fondVol || .35) * Math.min(1, T / 1.2) * Math.min(1, fin / .8))); }catch(e){} n.dataset.plan = a.p._i + 1; if(o.quand) o.quand(a.p._i, T, tot); };
  const son = force => { if(n.muted) return; const p = G[planA(T)], veut = p.parle && T >= p.S + p.av - .01 && T < p.S + p.av + p.parle + .02; if(!veut){ if(enV && !enV.suite){ va.pause(); } enV = null; return; } const Vp = V * (+p.vit || 1), cible = (+p.de || 0) + (T - p.S - p.av) * Vp; if(!force && enV && enV.p === p) return;   // V124.234 : la vitesse de la voix de chacun
     if(!force && enV && enV.p.audio === p.audio && !va.paused && Math.abs(va.currentTime - cible) < .4){ enV = {p}; va.playbackRate = Vp; return; }
    enV = {p}; ct0 = -1; fige = 0; if(va.dataset.src !== p.audio){ va.src = p.audio; va.dataset.src = p.audio; } va.playbackRate = Vp; try{ va.currentTime = cible; }catch(e){} const j = va.play(); if(j && j.catch) j.catch(() => {}); };
  const pas = now => { if(n.paused) return; if(!n.isConnected){ n.pause(); return; } const dt = Math.min(.25, (now - last) / 1000); last = now; const p = enV && enV.p; if(p && !va.paused && !va.ended && va.dataset.src === p.audio){ const ct = va.currentTime; if(ct === ct0) fige += dt; else fige = 0; ct0 = ct; const x = p.S + p.av + (ct - (+p.de || 0)) / V / (+p.vit || 1); T = fige > .8 || x < T - .6 || x > T + 1.2 ? T + dt : Math.max(T, x); } else T += dt;
    const fin = n.seul != null ? n.seul : tot; if(T >= fin){ T = fin - 1e-3; montrer(); if(n.loop && n.seul == null){ T = 0; enV = null; son(true); raf = requestAnimationFrame(pas); return; } n.paused = true; n.ended = true; va.pause(); if(fo) fo.pause(); n.dispatchEvent(new Event('ended')); return; }
    son(); montrer(); raf = requestAnimationFrame(pas); };
  n.play = () => { if(n.ended || T >= tot - .01){ T = n.debut || 0; } n.ended = false; if(!n.paused) return Promise.resolve(); n.paused = false; n.fige = false; const partir = () => { if(n.paused) return; last = performance.now(); cancelAnimationFrame(raf); enV = null; son(true); raf = requestAnimationFrame(pas); n.dispatchEvent(new Event('playing')); }; montrer(); n.dispatchEvent(new Event('play'));
    if(n.muted){ partir(); return Promise.resolve(); } if(fo){ const j = fo.play(); if(j && j.catch) j.catch(() => {}); }
    va.src = va.dataset.src = silence(); const j = va.play(); return (j || Promise.resolve()).then(partir, e => { if(e && e.name === 'NotAllowedError'){ n.paused = true; if(fo) fo.pause(); n.dispatchEvent(new Event('pause')); throw e; } partir(); }); };   // l'appareil refuse le son sans un toucher : le moteur montre ▶
  n.pause = () => { if(n.paused) return; n.paused = true; cancelAnimationFrame(raf); va.pause(); enV = null; if(fo) fo.pause(); n.dispatchEvent(new Event('pause')); };
  Object.defineProperty(n, 'currentTime', {get: () => T, set: v => { T = Math.max(0, Math.min(tot - .01, +v || 0)); n.ended = false; montrer(); if(!n.paused){ enV = null; son(true); } }});
  n.aller = i => { T = POS[i] || 0; if(T) T += .25; n.ended = false; n.fige = true; montrer(); }; n.seulement = i => { const p = G.find(q => q._i === i || q.inserts.some(z => z._i === i)); if(!p) return; T = n.debut = p.S; n.seul = p.S + p.D; n.ended = false; };
  n.premier = () => { T = 0; n.fige = true; montrer(); }; n.fige = true; montrer(); return n; }
/* o : {couvrir (remplir son cadre), numero (« Plan 1 / 2 »), marque (« aperçu », dans l'atelier seulement), loop, muted} */
function lecteur(A, o){ if(A && A.bd) return lecteurBD(A, o); style(); o = o || {}; const n = document.createElement('div'); n.className = 'anim'; n.setAttribute('role', 'img'); n.setAttribute('aria-label', 'Aperçu de la vidéo');
  const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: o.couvrir ? 'xMidYMid slice' : 'xMidYMid meet', 'aria-hidden': 'true'}); n.appendChild(svg);
  const st = document.createElement('p'); st.className = 'anim-st'; n.appendChild(st);
  const nb = o.numero ? Object.assign(document.createElement('span'), {className: 'anim-n'}) : null; if(nb) n.appendChild(nb);
  if(o.marque){ const m = document.createElement('span'); m.className = 'anim-marque'; m.textContent = 'aperçu'; n.appendChild(m); }
  const P = ok(A) ? A.plans : [{du: 1, fond: '#1f2d2a', sol: '#33443f', formes: [], persos: [], objets: [], zoom: 1, dit: '', passe: ''}], tot = P.reduce((s, p) => s + p.du, 0);
  let k = 0, t = 0, raf = 0, last = 0;
  n.muted = o.muted !== false; n.loop = !!o.loop; n.paused = true; n.ended = false; n.duration = tot; n.apercu = true;
  const montrer = () => { const pl = P[k]; st.textContent = pl.dit || ''; if(nb) nb.textContent = 'Plan ' + (k + 1) + ' / ' + P.length; n.dataset.plan = k + 1; dessiner(svg, pl, t / pl.du); };
  const voix = () => { const d = P[k].dit; if(n.muted || !d || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(d.replace(/^[^:«]{1,30}:\s*/, '').replace(/[«»]/g, '')); u.lang = 'fr-FR'; speechSynthesis.speak(u); }catch(e){} };
  const pas = now => { if(n.paused) return; if(!n.isConnected){ n.pause(); return; } t += Math.min(.25, (now - last) / 1000); last = now;
    if(t >= P[k].du){ if(k + 1 < P.length){ k++; t = 0; montrer(); voix(); }
      else if(n.loop){ k = 0; t = 0; montrer(); voix(); }
      else { t = P[k].du; montrer(); n.paused = true; n.ended = true; n.dispatchEvent(new Event('ended')); return; } }
    montrer(); raf = requestAnimationFrame(pas); };
  n.play = () => { if(n.ended){ k = 0; t = 0; } n.ended = false; if(!n.paused) return Promise.resolve(); n.paused = false; last = performance.now(); montrer(); voix(); cancelAnimationFrame(raf); raf = requestAnimationFrame(pas); n.dispatchEvent(new Event('play')); return Promise.resolve(); };
  n.pause = () => { if(n.paused) return; n.paused = true; cancelAnimationFrame(raf); try{ if(!n.muted) speechSynthesis.cancel(); }catch(e){} n.dispatchEvent(new Event('pause')); };
  Object.defineProperty(n, 'currentTime', {get: () => P.slice(0, k).reduce((s, p) => s + p.du, 0) + t, set: v => { v = Math.max(0, +v || 0); k = 0; t = 0; while(k < P.length - 1 && v >= P[k].du){ v -= P[k].du; k++; } t = Math.min(v, P[k].du); n.ended = false; montrer(); }});
  n.premier = t0 => { k = 0; t = (t0 || 0) * P[0].du; montrer(); };
  montrer(); return n; }
/* une vignette (le 1er plan, un peu avancé) */
function vignette(A){ const s = el('svg', {viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true'}); if(ok(A)) dessiner(s, A.plans[0], .6); return s; }
window.Animatique = {dureesBD, dureeBD, monterBD, version: 116, W, H, MAX, norm, ok, dessiner, lecteur, vignette, style};
})();
