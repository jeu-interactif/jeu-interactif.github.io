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
.anim-bd{background:#000}.anim-bd .bd-i{position:absolute;inset:0;width:100%;height:100%;will-change:transform,opacity;pointer-events:none}.anim-bd .bd-noir{position:absolute;inset:0;background:#000;z-index:3;pointer-events:none}.anim-bd .anim-st{z-index:4}
.anim-bd .bd-vide{display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;padding:8%;box-sizing:border-box;background:linear-gradient(135deg,#22332d,#12201b);color:#e9e2d0;text-align:center;font:500 clamp(11px,2.2vmin,16px)/1.45 Inter,system-ui,sans-serif}.anim-bd .bd-vide b{color:#f3d27a}
.anim-recue{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;background:rgba(0,0,0,.82);padding:16px}
.anim-recue .anim{width:min(94vw,760px);height:auto;aspect-ratio:16/9;border-radius:10px}
.anim-recue button{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:18px;cursor:pointer}`;
  document.head.appendChild(s); }
/* V124.221 (Luc, 22/12 : « les vidéos en BD ») : LA SÉQUENCE BD : des images successives, la voix posée dessus, un montage doux ; les bouches ne bougent pas (skill sequence-bd).
   A = {bd: true, sous, fondSrc, fondVol, plans: [{src, audio, dv (la durée de la voix), du (choisie), dit, vu, cam: doux | avance | recule | gauche | droite}]}. Rien n'est « rendu » en fichier : elle se joue
   ici, comme une vidéo (mêmes play, pause, ended, currentTime…) : on change un plan, elle a changé partout. Jamais un zoom ET un déplacement ensemble. */
const DUREE_PLAN = p => p.audio && +p.dv > 0 ? +p.dv + .3 : +p.du > 0 ? +p.du : Math.max(2.4, Math.min(9, String(p.dit || '').length / 14 + .9));
const dureeBD = A => ((A && A.plans) || []).reduce((s, p) => s + DUREE_PLAN(p), 0);
let MUET_SRC = ''; function silence(){ if(MUET_SRC) return MUET_SRC; const n = 1600, b = new Uint8Array(44 + n), v = new DataView(b.buffer), t = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); return (MUET_SRC = URL.createObjectURL(new Blob([b], {type: 'audio/wav'}))); }
function lecteurBD(A, o){ style(); o = o || {}; const n = document.createElement('div'); n.className = 'anim anim-bd'; n.setAttribute('role', 'img'); n.setAttribute('aria-label', o.nom || 'La vidéo');
  const P = A.plans.length ? A.plans : [{vu: 'Pas encore de plan'}], D = P.map(DUREE_PLAN), tot = D.reduce((a, b) => a + b, 0), av = k => D.slice(0, k).reduce((a, b) => a + b, 0), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const I = P.map((p, k) => { let i; if(p.src){ i = document.createElement('img'); i.alt = ''; i.draggable = false; i.src = p.src; i.style.objectFit = o.couvrir === false ? 'contain' : 'cover'; } else { i = document.createElement('div'); i.className = 'bd-vide'; const s = document.createElement('span'); s.textContent = p.vu || 'Image à faire'; const b = document.createElement('b'); b.textContent = 'Plan ' + (k + 1); i.append(b, s); } i.classList.add('bd-i'); n.appendChild(i); return i; });
  const noir = document.createElement('i'); noir.className = 'bd-noir'; const st = document.createElement('p'); st.className = 'anim-st'; n.append(noir, st);
  const va = new Audio(), fo = A.fondSrc ? new Audio(A.fondSrc) : null; va.preload = 'auto'; if(fo){ fo.loop = true; fo.preload = 'auto'; }
  let k = 0, t = 0, raf = 0, last = 0; n.muted = o.muted !== false; n.loop = !!o.loop; n.paused = true; n.ended = false; n.duration = tot; n.apercu = true;
  const bouge = (i, p, x, T) => { if(calme || !p.src){ i.style.transform = ''; return; } let z = 1.03, dx = 0, dy = 0; const c = p.cam || 'doux'; if(c === 'avance') z = 1.02 + .1 * x; else if(c === 'recule') z = 1.12 - .1 * x; else if(c === 'gauche' || c === 'droite'){ z = 1.1; dx = (c === 'gauche' ? 1 : -1) * (3.4 - 6.8 * x); } else { z = 1.03 + .006 * Math.sin(T * 2 * Math.PI / 6); dy = .3 * Math.sin(T * 2 * Math.PI / 9); }
    i.style.transform = `translate(${dx.toFixed(3)}%,${dy.toFixed(3)}%) scale(${z.toFixed(4)})`; };
  const montrer = () => { const T = av(k) + t, f = k > 0 ? Math.min(1, t / .25) : 1; I.forEach((i, m) => { const vu = m === k || (m === k - 1 && f < 1); i.style.visibility = vu ? 'visible' : 'hidden'; if(vu){ i.style.opacity = m === k ? f : 1; i.style.zIndex = m === k ? 2 : 1; bouge(i, P[m], m === k ? Math.min(1, t / D[k]) : 1, T); } });
    const fin = tot - T; noir.style.opacity = n.loop || n.fige ? 0 : T < .8 ? 1 - T / .8 : fin < .6 && k === P.length - 1 ? 1 - Math.max(0, fin) / .6 : 0; st.textContent = A.sous && P[k].dit ? P[k].dit : ''; if(fo && !n.muted) try{ fo.volume = Math.max(0, Math.min(1, (+A.fondVol || .35) * Math.min(1, T / 1.2) * Math.min(1, fin / .8))); }catch(e){} n.dataset.plan = k + 1; if(o.quand) o.quand(k, T, tot); };
  const voix = d => { va.pause(); if(n.muted || !P[k].audio) return; va.src = P[k].audio; try{ if(d > .1) va.currentTime = d; }catch(e){} const j = va.play(); if(j && j.catch) j.catch(() => {}); };
  const pas = now => { if(n.paused) return; if(!n.isConnected){ n.pause(); return; } t += Math.min(.25, (now - last) / 1000); last = now;
    if(t >= D[k] && !(!n.muted && P[k].audio && !va.ended && !va.paused && t < D[k] + 5)){ if(k + 1 < P.length && !(n.seul && k >= n.seul - 1)){ k++; t = 0; voix(0); } else if(n.loop){ k = 0; t = 0; voix(0); } else { t = D[k]; montrer(); n.paused = true; n.ended = true; va.pause(); if(fo) fo.pause(); n.dispatchEvent(new Event('ended')); return; } }
    montrer(); raf = requestAnimationFrame(pas); };
  n.play = () => { if(n.ended){ k = n.seul ? n.seul - 1 : 0; t = 0; } n.ended = false; if(!n.paused) return Promise.resolve(); n.paused = false; n.fige = false; const partir = () => { if(n.paused) return; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(pas); n.dispatchEvent(new Event('playing')); }; montrer(); n.dispatchEvent(new Event('play'));
    if(n.muted){ partir(); return Promise.resolve(); } if(fo){ const j = fo.play(); if(j && j.catch) j.catch(() => {}); }
    va.src = P[k].audio || silence(); try{ if(t > .1 && P[k].audio) va.currentTime = t; }catch(e){} const j = va.play(); return (j || Promise.resolve()).then(partir, e => { if(e && e.name === 'NotAllowedError'){ n.paused = true; if(fo) fo.pause(); n.dispatchEvent(new Event('pause')); throw e; } partir(); }); };   // l'appareil refuse le son sans un toucher : le moteur montre ▶
  n.pause = () => { if(n.paused) return; n.paused = true; cancelAnimationFrame(raf); va.pause(); if(fo) fo.pause(); n.dispatchEvent(new Event('pause')); };
  Object.defineProperty(n, 'currentTime', {get: () => av(k) + t, set: v => { v = Math.max(0, +v || 0); k = 0; while(k < P.length - 1 && v >= D[k]){ v -= D[k]; k++; } t = Math.min(v, D[k]); n.ended = false; montrer(); if(!n.paused) voix(t); }});
  n.aller = m => { k = Math.max(0, Math.min(P.length - 1, m)); t = 0; n.ended = false; n.fige = true; montrer(); if(!n.paused) voix(0); };
  n.premier = () => { k = 0; t = 0; n.fige = true; montrer(); }; n.fige = true; montrer(); return n; }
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
window.Animatique = {dureeBD, version: 116, W, H, MAX, norm, ok, dessiner, lecteur, vignette, style};
})();
