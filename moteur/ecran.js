/* V102 : l'écran commun (non joueur) (Luc : « un écran commun, à côté des téléphones […] il ne compte pas comme un joueur […] on peut y lancer une vidéo depuis son téléphone […]
   il garde toutes les vidéos, et la liste des vidéos déjà débloquées, pour les relancer »).
   V104 D (Luc, 13/12 : « l'écran commun construit comme une page […] Écran commun en petit logo discret en haut à droite ; plus de « Les vidéos du jeu s'afficheront ici » ni de
   « Relié à la partie » ; « Les vidéos déjà vues » en grille sur ordinateur, en colonne qui défile sur téléphone ») : l'écran commun est une page (J.ecran.page, type 'ecran') :
   son fond, ses titres, textes, images, touches, libres comme ceux d'un tableau (dans l'atelier : Répartir ➜ l'écran commun, ou « L'écran commun » des pages), plus deux éléments à lui :
   « Le texte du tableau en cours » (un texte : {tableau: true}, il montre le texte du tableau où en sont les joueurs) et « Les vidéos déjà vues » (type 'vues' : leurs vignettes,
   en grille de carrés sur l'ordinateur, en colonne qui défile sur le téléphone ; la zone se place et se dimensionne librement). Le petit logo « Écran commun » est un titre de la page.
   Il rejoint une partie par son code (ou son lien : /moteur/?jouer=<jeu>&ecran=<code>), se branche au serveur du jeu sans prénom (il n'est pas compté parmi les joueurs :
   pas d'énigme, pas d'indice, pas de vote) et reçoit les gestes « envoi » adressés au téléphone 99 (« Lire sur l'écran commun »). Dans « Essayer » (l'atelier) : par le relais local
   (moteur/relais.js), jamais par le serveur en ligne. Rien de personnel n'est gardé : seulement, sur cet écran, la liste des vidéos déjà lancées (localStorage « ecran-vues:<jeu>:<code> »). */
(function(){
'use strict';
const TEL = 99;   // le « téléphone » de l'écran commun, dans les gestes « envoi »
const TEXTES0 = {nom: 'Écran commun', code: 'Le code de la partie', rejoindre: 'Rejoindre la partie', liste: 'Les vidéos déjà vues', fermer: 'Fermer', lancer: 'Lire sur l’écran commun'};
const STYLE0 = {fond: '#0d1715', encre: '#f3ece0', accent: '#e0b860', police: 'georgia'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
function norm(J){ const E = J && J.ecran && typeof J.ecran === 'object' ? J.ecran : {}; const T = Object.assign({}, TEXTES0); Object.keys(TEXTES0).forEach(k => { if(typeof (E.textes || {})[k] === 'string' && E.textes[k].trim()) T[k] = E.textes[k]; });
  if(typeof E.nom === 'string' && E.nom.trim()) T.nom = E.nom;
  return {on: E.on !== false && !!J && !!J.ecran, nom: T.nom, T, S: Object.assign({}, STYLE0, E.style || {}), videos: Array.isArray(E.videos) ? E.videos : [], depart: E.depart || ''}; }
/* toutes les vidéos du jeu (le stock de l'écran) : celles des pages, des énigmes ; « videos » choisies dans l'atelier : seulement elles */
function stock(J){ const I = (J && J.images) || {}, E = norm(J); const ids = Object.keys(I).filter(k => I[k] && I[k].type === 'video' && !/~/.test(k));
  return (E.videos.length ? E.videos.filter(k => I[k]) : ids).map(k => ({id: k, im: I[k], nom: I[k].nom || 'Vidéo'})); }
/* la page de départ : le logo (un petit titre en haut à droite), le texte du tableau en cours, « Les vidéos déjà vues » et leur zone ; ce n'est qu'une proposition */
/* V110 (Luc, 15/12 : « l'écran commun fonctionne comme les téléphones 1 à 4 […] la seule chose en plus : Les vidéos déjà vues, en bas ; enlève le texte qui s'est mis tout seul ») :
   plus de « texte du tableau en cours » ; l'écran montre ce que Luc y a placé dans « Répartir » (les éléments du tableau où en sont les joueurs : la case « Écran commun »),
   puis, en dessous, « Les vidéos déjà vues » (le moteur les descend sous ce qui est placé) */
const MISES0 = {
  tel: {'ec-logo': {x: 58, y: 1.2, l: 39, h: 3.6, taille: 12, align: 'right'}, 'ec-titre': {x: 5, y: 6, l: 90, h: 5, taille: 24}, 'ec-vues': {x: 4, y: 13, l: 92, h: 84}},
  pc: {'ec-logo': {x: 76, y: 2, l: 22, h: 4.5, taille: 15, align: 'right'}, 'ec-titre': {x: 10, y: 8, l: 80, h: 7, taille: 34}, 'ec-vues': {x: 5, y: 17, l: 90, h: 80}}};
function pageNeuve(J){ const E = norm(J), S = E.S, M = f => JSON.parse(JSON.stringify(MISES0[f]));
  return {id: 'ecran', type: 'ecran', nom: E.nom, fonds: [{id: 'ec-fond', nom: 'Fond 1', couleur: S.fond, image: ''}],
    elements: [{id: 'ec-logo', type: 'texte', style: 'titre', logo: true, nom: 'Le logo', texte: E.nom, police: 'simple', couleur: /^#[0-9a-f]{6}$/i.test(S.accent) ? S.accent + 'b3' : S.accent},
      {id: 'ec-titre', type: 'texte', style: 'titre', nom: 'Le titre des vidéos', texte: E.T.liste, police: 'elegante', couleur: S.accent},
      {id: 'ec-vues', type: 'vues', nom: E.T.liste}],
    mises: {tel: M('tel'), pc: M('pc')}, sons: []}; }
function page(J){ const P = J && J.ecran && J.ecran.page;
  if(!P || typeof P !== 'object' || !Array.isArray(P.elements)) return pageNeuve(J);
  const o = Object.assign({}, P, {id: 'ecran', type: 'ecran'}); if(!Array.isArray(o.fonds) || !o.fonds.length) o.fonds = pageNeuve(J).fonds;
  o.mises = Object.assign({tel: {}, pc: {}}, P.mises || {}); o.elements = o.elements.filter(e => e && !e.tableau).map(e => e.id === 'ec-logo' && e.logo === undefined ? Object.assign({}, e, {logo: true}) : e); return o; }   // V110 : jamais le texte qui se mettait tout seul
/* le texte du tableau en cours : le premier texte (pas un titre) de la page où en sont les joueurs */
function texteTableau(J, pid){ const L = (J && Array.isArray(J.pages) ? J.pages : []).filter(q => q && q.type !== 'ecran' && q.type !== 'fenetre');
  const q = L.find(x => x.id === pid); if(!q) return '';
  const L2 = (q.elements || []).filter(x => x && x.type === 'texte' && x.style !== 'titre' && !x.tableau && String(x.texte || '').trim() && !(((q.mises || {}).tel || {})[x.id] || {}).cache);
  if(!L2.length) return '';   // une phrase du tableau : la 1re phrase de son plus long texte (le récit, pas « Monte le son »)
  const t = L2.map(x => String(x.texte).replace(/\s+/g, ' ').trim()).sort((a, b) => b.length - a.length)[0];
  const m = t.match(/^.{20,}?[.!?…»](?=\s|$)/); let p = m ? m[0] : t; if(p.length > 200) p = p.slice(0, 199).replace(/\s+\S*$/, '') + '…';
  return p.replace(/^[«“"]\s*/, '').replace(/\s*[»”"]$/, ''); }   // sans guillemet seul
const exemple = J => { const L = (J && Array.isArray(J.pages) ? J.pages : []).filter(q => q && q.type !== 'ecran' && q.type !== 'fenetre'); const q = L.find(x => texteTableau(J, x.id)); return q ? q.id : ''; };
let ST = null;   // {J, code, ws, vues, joue, page, relais, serveur, trouver, maj}
const cleVues = () => 'ecran-vues:' + ((ST.J || {}).id || '') + ':' + ST.code;
function lireVues(){ try{ return JSON.parse(localStorage.getItem(cleVues()) || '[]').filter(x => typeof x === 'string'); }catch(e){ return []; } }
function garderVues(){ try{ localStorage.setItem(cleVues(), JSON.stringify(ST.vues.slice(-60))); }catch(e){} }
function css(){ if(document.getElementById('ecranCss')) return; const s = document.createElement('style'); s.id = 'ecranCss'; s.textContent = `
.el.ec-logo-b .contenu{display:inline-flex;align-items:center;gap:.45em;letter-spacing:.04em}
.el.ec-logo-b .contenu::before{content:'';flex:none;width:1.45em;height:1.45em;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2048%2048%22%20fill%3D%22none%22%20stroke%3D%22%23d8c8a4%22%20stroke-width%3D%222.4%22%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%2219%22%2F%3E%3Cpath%20d%3D%22M24%201v8m0%2030v8M1%2024h8m30%200h8%22%2F%3E%3Cpath%20d%3D%22M12%2036l7-17%2017-7-7%2017z%22%20fill%3D%22%23087365%22%2F%3E%3Cpath%20d%3D%22M19%2019l17-7-7%2017z%22%20fill%3D%22%23efb34d%22%2F%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%222%22%20fill%3D%22white%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat;opacity:.9}
.el.ec-logo-b[style*='text-align: right'] .contenu,.el.ec-logo-b[style*='text-align:right'] .contenu{justify-content:flex-end}
.el.vues{overflow:hidden}
.el.vues>.contenu{display:block;width:100%;height:100%}
.ec-vues{width:100%;height:100%;overflow:auto;scrollbar-width:none;box-sizing:border-box;gap:calc(var(--k,1)*12px)}
.ec-vues::-webkit-scrollbar{display:none}
.ec-vues.grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(var(--k,1)*170px),1fr));align-content:start}
.ec-vues.col{display:flex;flex-direction:column;overflow-x:hidden}
.ec-v{display:block;padding:0;border:0;margin:0;background:#000;border-radius:calc(var(--k,1)*12px);overflow:hidden;cursor:pointer;flex:0 0 auto;width:100%;color:inherit}
.ec-vues.grille .ec-v{aspect-ratio:1}
.ec-vues.col .ec-v{aspect-ratio:16/9}
.ec-v img,.ec-v .ec-ph{display:block;width:100%;height:100%;object-fit:cover}
.ec-v .ec-ph{background:linear-gradient(135deg,rgba(255,255,255,.10),rgba(255,255,255,.03))}
body.edition .el.vues *{pointer-events:none}
.ec-joue{position:absolute;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:90000}
.ec-joue video{width:100%;height:100%;object-fit:contain}
.ec-joue button{position:absolute;top:14px;right:14px;opacity:.85;font:600 15px Inter,system-ui,sans-serif;cursor:pointer;border-radius:12px;border:0;padding:10px 18px;background:#e0b860;color:#1b1408}
.ec-code{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center;z-index:90000;width:min(92%,560px)}
.ec-code input{font:inherit;font-size:20px;padding:10px 14px;border-radius:12px;border:1px solid rgba(243,236,224,.4);background:rgba(0,0,0,.25);color:#f3ece0;min-width:12em;text-align:center;letter-spacing:2px}
.ec-code button{font:600 18px Inter,system-ui,sans-serif;cursor:pointer;border-radius:12px;border:0;padding:10px 18px;background:#e0b860;color:#1b1408}`; document.head.appendChild(s); }
/* la zone « Les vidéos déjà vues » : c = {J, edition, format} ; dans l'atelier, un exemple (les premières vidéos du jeu) */
function vignettes(node, c){ css(); if(!node) return; const J = c.J || {}, I = J.images || {};
  const ids = c.edition ? stock(J).slice(0, 6).map(x => x.id) : ST && ST.J === J ? ST.vues.filter(k => I[k]) : ST ? ST.vues.filter(k => I[k]) : [];
  const L = ids.length || !c.edition ? ids : ['', '', ''];   // un jeu sans vidéo : trois cases vides (on voit la zone)
  const cle = (c.format === 'pc' ? 'g' : 'c') + '|' + L.join(',');
  if(node.dataset.ecCle === cle && node.firstChild) return; node.dataset.ecCle = cle;
  node.innerHTML = `<div class="ec-vues ${c.format === 'pc' ? 'grille' : 'col'}">` + L.map(k => { const im = I[k] || {}; const nom = im.nom || 'Vidéo';
    return `<button type="button" class="ec-v"${k ? ` data-v="${esc(k)}"` : ''} aria-label="${esc(nom)}" title="${esc(nom)}">${im.affiche ? `<img alt="" src="${esc(im.affiche)}">` : '<span class="ec-ph"></span>'}</button>`; }).join('') + '</div>';
  node.onclick = e => { if(c.edition) return; const b = e.target.closest && e.target.closest('[data-v]'); if(b) jouer(b.dataset.v); }; }
/* l'écran qui joue (pas dans l'atelier en « Modifier ») : la partie (son code), la connexion ; maj : le moteur redessine la page */
function lier(ctx){ const neuf = !ST || ST.code !== (ctx.code || '') || ST.J !== ctx.jeu && (!ST.J || !ctx.jeu || ST.J.id !== ctx.jeu.id);
  if(neuf){ if(ST && ST.ws) try{ ST.ws.onclose = null; ST.ws.close(); }catch(e){} clearInterval(ST && ST.ping); ST = {J: ctx.jeu, code: ctx.code || '', ws: null, vues: [], joue: '', page: ''}; if(ST.code) ST.vues = lireVues(); }
  Object.assign(ST, {J: ctx.jeu, serveur: ctx.serveur || '', relais: !!ctx.relais, trouver: ctx.trouver, maj: ctx.maj});
  if(ST.code && !ST.ws) brancher(); }
function couper(){ if(!ST) return; clearInterval(ST.ping); const w = ST.ws; ST.ws = null; if(w) try{ w.onclose = null; w.close(); }catch(e){} ST = null; }
/* après la page : ce qui passe par-dessus (la vidéo lancée ; sans code : la case du code) ; c = {edition, voir, code} */
function apres(scene, c){ css(); const vieux = scene.querySelectorAll(':scope > .ec-code, :scope > .ec-joue');
  if(c.voir){ vieux.forEach(x => { if(!x.classList.contains('ec-calme') || c.voir !== 'video') x.remove(); }); if(c.voir === 'video' && !scene.querySelector(':scope > .ec-joue')){ const v0 = stock(c.jeu)[0]; if(v0) montrer(scene, v0.im, true); } return; }
  if(c.edition){ vieux.forEach(x => x.remove()); return; }
  const I = ((ST || {}).J || {}).images || {};
  scene.querySelectorAll(':scope > .ec-code').forEach(x => { if(ST && ST.code) x.remove(); });
  if(ST && !ST.code && !scene.querySelector(':scope > .ec-code')){ const T = norm(ST.J).T, d = document.createElement('div'); d.className = 'ec-code';
    d.innerHTML = `<input type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="${esc(T.code)}" placeholder="${esc(T.code)}"><button type="button">${esc(T.rejoindre)}</button>`;
    const inp = d.querySelector('input'), b = d.querySelector('button');
    b.onclick = () => { const v = String(inp.value || '').trim().toLowerCase(), m = v.match(/(?:[?&#]p=|ecran=)([a-z0-9]{6,24})/) || v.match(/^([a-z0-9]{6,24})$/); if(!m){ inp.focus(); return; }
      ST.code = m[1]; ST.vues = lireVues(); brancher(); if(ST.maj) ST.maj(); };
    inp.onkeydown = ev => { if(ev.key === 'Enter') b.click(); }; scene.appendChild(d); }
  const j = scene.querySelector(':scope > .ec-joue');
  if(ST && ST.joue && I[ST.joue]){ if(!j || j.dataset.v !== ST.joue){ if(j) j.remove(); montrer(scene, I[ST.joue], false).dataset.v = ST.joue; } }
  else if(j) j.remove(); }
function montrer(scene, im, calme){ const d = document.createElement('div'); d.className = 'ec-joue'; if(calme) d.classList.add('ec-calme'); const T = norm(ST ? ST.J : null).T;
  d.innerHTML = `<video playsinline ${calme ? 'muted loop' : 'controls autoplay'}${im.affiche ? ` poster="${esc(im.affiche)}"` : ''} src="${esc(im.src)}"></video>` + (calme ? '' : `<button type="button">${esc(T.fermer)}</button>`);
  scene.appendChild(d); const v = d.querySelector('video');
  if(calme){ if(v.play) v.play().catch(() => {}); return d; }
  d.querySelector('button').onclick = () => { if(ST) ST.joue = ''; d.remove(); };
  v.onended = () => { if(ST) ST.joue = ''; d.remove(); }; const p = v.play(); if(p && p.catch) p.catch(() => { v.controls = true; }); return d; }
function jouer(id){ if(!ST) return; const I = (ST.J || {}).images || {}; if(!I[id] || I[id].type !== 'video') return;
  ST.vues = ST.vues.filter(k => k !== id).concat(id); garderVues(); ST.joue = id; if(ST.maj) ST.maj(); }
/* un geste « envoi » pour l'écran : ou = 'v:<vidéo>' (une vidéo du stock), 'q:<n>' / 'e:<élément>' (comme pour un téléphone : trouver donne la vidéo) ;
   « etat » et « page » : le tableau où en sont les joueurs (son texte peut se montrer) */
function recevoir(m){ if(!m || !ST) return;
  if((m.t === 'etat' || m.t === 'page') && typeof m.page === 'string'){ const p = m.page.split('<')[0]; if(p !== ST.page){ ST.page = p; if(ST.maj) ST.maj(); } return; }
  if(m.t !== 'geste' || !m.g || m.g.k !== 'envoi' || +m.g.vers !== TEL) return; const ou = String(m.g.ou || '');
  if(ou.indexOf('v:') === 0) return jouer(ou.slice(2)); const id = ST.trouver ? ST.trouver(m.page || '', ou) : ''; if(id) jouer(id); }
function brancher(){ if(!ST || !ST.code || !window.WebSocket && !ST.relais) return; if(!ST.relais && !/^wss?:/.test(ST.serveur || '')) return;
  try{ if(ST.ws){ ST.ws.onclose = null; ST.ws.close(); } }catch(e){}
  let w; try{ w = ST.relais && window.RelaisEssai ? RelaisEssai.ouvrir(ST.code) : new WebSocket(ST.serveur + '/partie/' + ST.code); }catch(e){ return; } ST.ws = w; const S0 = ST;
  w.onopen = () => { try{ w.send(JSON.stringify({t: 'bonjour', moi: 0, prenom: ''})); }catch(e){} clearInterval(S0.ping); S0.ping = setInterval(() => { if(w.readyState === 1) w.send('{"t":"ping"}'); }, 30000); };   // sans prénom : pas compté parmi les joueurs
  w.onmessage = ev => { let m = null; try{ m = JSON.parse(ev.data); }catch(e){} if(m && ST === S0) recevoir(m); };
  w.onclose = () => { clearInterval(S0.ping); if(ST !== S0 || ST.ws !== w) return; ST.ws = null; setTimeout(() => { if(ST === S0 && !ST.ws && ST.code) brancher(); }, 3000); }; }
window.Ecran = {version: 115, TEL, TEXTES0, STYLE0, norm, stock, pageNeuve, page, texteTableau, exemple, vignettes, lier, apres, couper, recevoir, jouer,
  etat: () => ST ? {code: ST.code, vues: ST.vues.slice(), joue: ST.joue, page: ST.page, branche: !!(ST.ws && ST.ws.readyState === 1)} : null};
})();
