/* reponse.js, V124.439 (Luc, 28/12/2026 : « à la fin de l'explication on peut avoir la touche visualiser la réponse, et donc ça clique les réponses, et après ensuite on peut faire continuer ») :
   le jeu pose lui-même la réponse d'une boîte, avec les mêmes gestes qu'un joueur (un doigt qu'on voit toucher, glisser, écrire). Boites.repondre(n, boite, {stop}) :
   n, l'élément de la page ; rend vrai si la boîte est gagnée. Une sorte de jeu nouvelle n'a rien à écrire ici : ses coups gagnants viennent de sa fonction « gagner ».
   Celui qui appelle (moteur/index.html : revBoite) ouvre la boîte de toute façon, si un geste n'a pas pris : personne ne reste bloqué. */
(function(){
'use strict';
const B = window.Boites; if(!B || B.repondre) return;
const att = ms => new Promise(f => setTimeout(f, ms)), DOIGT = 977;
const css = document.createElement('style'); css.textContent = '.rv-d{position:fixed;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,#fff8dccc 0,#ffd98a88 45%,#ffd98a00 72%);border:2px solid #fff3d0cc;box-sizing:border-box;box-shadow:0 0 16px #ffd98a99;z-index:880;pointer-events:none;opacity:0;transition:opacity .2s}.rv-d.la{opacity:1}.rv-d i{position:absolute;inset:7px;border-radius:50%;background:#fff6d8;opacity:0}.rv-d.bas i{opacity:.85}.rv-ok{outline:3px solid #ffd98a;outline-offset:2px}'; (document.head || document.documentElement).appendChild(css);
B.repondre = async (n, b0, o) => {
  o = o || {}; const b = B.norm(b0), G = (B.GRANDES || {})[b.forme], d = b.d || {}, fin = Date.now() + (o.max || 60000), q = s => n.querySelector(s), tous = s => [...n.querySelectorAll(s)];
  const gagne = () => { const h = q('.bs-h'); return !!h && (h.classList.contains('bs-ouverte') || h.classList.contains('bs-rep')); }, stop = () => !!(o.stop && o.stop()) || !n.isConnected || Date.now() > fin, assez = () => gagne() || stop();
  const D = document.createElement('div'); D.className = 'rv-d'; D.setAttribute('aria-hidden', 'true'); D.innerHTML = '<i></i>'; document.body.appendChild(D); let P = null;
  const met = (x, y) => { P = [x, y]; D.style.transform = `translate(${x}px,${y}px)`; };
  const va = async (x, y, ms) => { if(!P){ met(x, y); D.classList.add('la'); await att(160); return; } const [x0, y0] = P, N = Math.max(1, Math.round(ms / 16)); for(let i = 1; i <= N; i++){ const t = i / N, u = t * t * (3 - 2 * t); met(x0 + (x - x0) * u, y0 + (y - y0) * u); await att(16); } };
  const lance = (t, c, x, y, bas) => c.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, composed: true, pointerId: DOIGT, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: t === 'pointermove' ? -1 : 0, buttons: bas ? 1 : 0}));
  const sous = (x, y) => (document.elementsFromPoint ? document.elementsFromPoint(x, y) : []).find(m => m !== n && n.contains(m)) || q('.gj-s') || q('.gd-i') || n;
  const point = (c, fx, fy) => { const r = c && c.getBoundingClientRect(); return r && (r.width || r.height) ? [r.left + r.width * (fx == null ? .5 : fx), r.top + r.height * (fy == null ? .5 : fy)] : null; };
  const toucheA = async (c, p, ms) => { await va(p[0], p[1], ms || 200); D.classList.add('bas'); lance('pointerdown', c, p[0], p[1], 1); await att(60); let c2 = c.isConnected ? c : sous(p[0], p[1]); lance('pointerup', c2, p[0], p[1], 0); c2 = c2.isConnected ? c2 : sous(p[0], p[1]); c2.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, composed: true, detail: 1, clientX: p[0], clientY: p[1], view: window})); D.classList.remove('bas'); await att(90); return true; };
  const touche = async (c, fx, fy, ms) => { const p = point(c, fx, fy); return p ? toucheA(c, p, ms) : false; };
  const tire = async (c, p, L, ms) => { await va(p[0], p[1], 180); D.classList.add('bas'); const ou = () => c.isConnected ? c : sous(P[0], P[1]); lance('pointerdown', c, p[0], p[1], 1); await att(50);
    for(const f of L){ if(stop()) break; const [x0, y0] = P, N = Math.max(4, Math.round(ms / 16)); for(let i = 1; i <= N; i++){ met(x0 + (f[0] - x0) * i / N, y0 + (f[1] - y0) * i / N); lance('pointermove', ou(), P[0], P[1], 1); await att(16); } }
    for(let i = 0; i < 3; i++) lance('pointermove', ou(), P[0], P[1], 1); await att(50); lance('pointerup', ou(), P[0], P[1], 0); D.classList.remove('bas'); await att(150); return true; };
  const glisse = async (c, v, fy) => { const p = point(c), z = point(v, .5, fy); return p && z ? tire(c, p, [z], 330) : false; };
  const ecris = async (i, t) => { const p = point(i); if(p) await va(p[0], p[1], 200); for(let k = 1; k <= t.length && !stop(); k++){ i.value = t.slice(0, k); i.dispatchEvent(new Event('input', {bubbles: true})); await att(Math.max(28, Math.min(70, 900 / t.length))); } await att(160); };
  const premier = r => String(r).split('|')[0].trim();
  try{
    if(!G){   // une serrure à signes : on tourne chaque molette, on tape chaque touche
      const S = B.signesDe(b), clav = !!(B.FORMES[b.forme] || {}).clavier, L = b.sol || [];
      for(let i = 0; i < L.length && !assez(); i++){ const k = S.indexOf(L[i]);
        if(clav){ await touche(q(`.bs-t[data-k="${k}"]`)); continue; }
        const c = () => q(`.bs-c[data-i="${i}"]`), la = () => S.findIndex(s => B.mot(b.jeu, s) === (c() ? c().getAttribute('aria-valuetext') : '')); let x = la(); const bas = x < 0 ? 1 : ((k - x) % S.length + S.length) % S.length, sens = bas <= S.length / 2 ? 1 : -1, z = point(c()); if(z) await va(z[0], z[1], 200);
        for(let g = 0; g <= S.length && !stop() && c() && la() !== k; g++){ c().dispatchEvent(new KeyboardEvent('keydown', {key: sens > 0 ? 'ArrowDown' : 'ArrowUp', bubbles: true, cancelable: true})); await att(S.length > 12 ? 70 : 130); } await att(120); }
      if(b.forme === 'telephone'){ await touche(q('.bs-t[data-k="a"]')); for(let i = 0; i < 40 && !stop() && !gagne(); i++){ await att(250); if(i === 24){ await touche(q('.bs-rac[data-k="r"]') || q('.bs-t[data-k="r"]')); } } } }
    else if(G.fam === 'qr'){
      if(d.sorte === 'choix'){ for(const i of d.bons){ if(assez()) break; await touche(q(`[data-ch="${i}"]`)); await att(120); } if(d.bons.length > 1) await touche(q('[data-ok]')); }
      else if(d.sorte === 'vraifaux'){ const t = q(`[data-vf="${d.vrai ? 1 : 0}"]`); if(t) t.classList.add('rv-ok'); await touche(t); }
      else for(const r of d.sorte === 'liste' ? d.reponses : d.reponses.slice(0, 1)){ const i = q('input'); if(assez() || !i) break; await ecris(i, premier(r)); await touche(q('[data-ok]')); await att(120); } }
    else if(b.forme === 'ordre' || b.forme === 'audios'){ const L = () => tous('.gd-l');
      for(let i = 0; i < d.items.length && !assez(); i++) for(let g = 0; g < 4 && !assez(); g++){ const A = L(), k = A.findIndex(m => +m.dataset.v === i); if(k === i || k < 0) break; const c = A[k].querySelector('span') || A[k]; await glisse(c, A[i], .2); }
      await touche(q('[data-ok]')); }
    else if(b.forme === 'paniers'){ for(let i = 0; i < d.items.length && !assez(); i++) for(let g = 0; g < 2; g++){ const c = q(`.gd-j[data-v="${i}"]`), v = q(`.gd-pn[data-p="${d.items[i].p}"]`); if(!c || !v || v.contains(c)) break; await glisse(c, v, .7); } await touche(q('[data-ok]')); }
    else if(b.forme === 'puzzle'){ for(let i = 0; i < d.cols * d.rows && !assez(); i++) for(let g = 0; g < 2 && !assez(); g++){ const A = tous('.gd-p'); if(!A[i] || +A[i].dataset.v === i) break; await glisse(A.find(m => +m.dataset.v === i), A[i]); } }
    else if(G._t && q('.gd-me')){ const [W, H] = G.taille(d), T = G._t(d), L = b.forme === 'cles' ? [d.pieces[d.bonne]] : d.pieces.filter(p => !p.leurre);
      for(let i = 0; i < L.length && i < T.length && !assez(); i++){ const c = q(`.gd-m[data-i="${d.pieces.indexOf(L[i])}"]`), p = point(c), r = q('.gd-me').getBoundingClientRect(); if(p) await tire(c, p, [[r.left + T[i].x / W * r.width, r.top + T[i].y / H * r.height]], 380); } }
    else if(typeof G.gagner === 'function'){
      const vers = (c, u) => { const s = q('.gj-s'), r = s.getBoundingClientRect(), v = s.viewBox.baseVal; return [r.left + u[0] / v.width * r.width, r.top + u[1] / v.height * r.height]; }, k = () => { const s = q('.gj-s'); return s ? s.getBoundingClientRect().width / 420 : 1; }, porte = c => [n, ...tous('*')].find(m => m[c]);
      const C = G.gagner(q('.gd-i'), b) || [];
      for(let i = 0; i < C.length && !assez(); i++){ const c = C[i], t = c[0];
        if(t === 'glisse') await glisse(q(c[1]), q(c[2]));
        else if(t === 'clic' || t === 'tape'){ await touche(q(c[1]), .5, .5, C.length > 14 ? 110 : 200); if(b.forme === 'paires') await att(i % 2 ? 620 : 160); }
        else if(t === 'point'){ const p = vers(0, c[1]); await toucheA(sous(p[0], p[1]), p, C.length > 14 ? 90 : 200); }
        else if(t === 'balaye'){ const p = vers(0, [210, 270]); await tire(sous(p[0], p[1]), p, [[p[0] + c[1][0] * 60, p[1] + c[1][1] * 60]], 90); }
        else if(t === 'pousse'){ const m = q(c[1]), p = point(m); if(p) await tire(m, p, [[p[0] + c[2] * k(), p[1] + c[3] * k()]], 260); }
        else if(t === 'tire'){ const p = vers(0, c[1]); await tire(sous(p[0], p[1]), p, [vers(0, c[2])], 420); }
        else if(t === 'trace'){ const L = c[1].map(u => vers(0, u)); await tire(sous(L[0][0], L[0][1]), L[0], L.slice(1), Math.max(64, Math.min(320, 4200 / L.length))); }
        else if(t === 'attend') await att(c[1]);
        else if(t === 'regarde'){ const m = porte('_r3'); if(m) m._r3.va(c[1], c[2]); await att(700); }
        else if(t === 'tourne'){ const m = (c[2] ? tous(c[2] + ' *').concat(tous(c[2])) : []).concat(tous('*')).find(x => x._f3); if(m) m._f3.tourne(c[1]); await att(700); }
        else if(t === 'fouille'){ const m = porte('_f3'), p = m && m._f3.montre(c[1]); await att(500); if(p) await toucheA(sous(p[0], p[1]), p); }
        else if(t === 'patrouille'){ const m = porte('_pat'), z = m && m._pat; if(!z) break; D.classList.remove('la'); let r = 0, E = z.E; E.parti = false; E.t = 0;   // la ronde entière, en accéléré
          for(const p of z.X.sol.R){ if(assez() || E.fige > 0) break; E.c = [p]; let l = z.X.sol.dt; while(l > 1e-4){ const u = Math.min(.03, l); z.avance(u); l -= u; r += u; if(r > .05){ r = 0; await att(16); } } }
          for(let u = 0; !E.fin && u < 6 && !E.fige && !stop(); u += .03){ E.c = [d.sortie]; z.avance(.03); if(Math.round(u / .03) % 3 === 0) await att(16); } if(!E.fin && !gagne() && !stop()) z.auto(); await att(300); }
        else if(t === 'bataille'){ const m = porte('_bat'), z = m && m._bat; if(!z) break; D.classList.remove('la'); if(z.pas) for(let i2 = 0; !z.E.fin && i2 < 4000 && !stop(); i2++){ z.pas(); if(i2 % 4 === 3) await att(16); } if(!z.E.fin) z.auto(); for(let i2 = 0; i2 < 24 && !assez(); i2++) await att(250); }
        await att(40); }
      if(b.forme === 'paires') for(let g = 0; g < 3 && !assez(); g++){ await att(900); for(const c of C){ if(assez()) break; const m = q(c[1]), s = m && getComputedStyle(m); if(m && s.visibility !== 'hidden' && +s.opacity > .5){ await touche(m); await att(620); } } } }
    D.classList.remove('la'); for(let i = 0; i < 16 && !assez(); i++) await att(250);
  } finally { D.remove(); }
  return gagne(); };
})();
