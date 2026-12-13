/* V102 : l'écran commun (non joueur) (Luc : « un écran commun, à côté des téléphones […] il ne compte pas comme un joueur […] on peut y lancer une vidéo depuis son téléphone […]
   il garde toutes les vidéos, et la liste des vidéos déjà débloquées, pour les relancer »).
   Il rejoint une partie par son code (ou son lien : /moteur/?jouer=<jeu>&ecran=<code>), se branche au serveur du jeu sans prénom (il n'est pas compté parmi les joueurs :
   pas d'énigme, pas d'indice, pas de vote) et reçoit les gestes « envoi » adressés au téléphone 99 (« Lancer sur l'écran commun »). Rien de personnel n'est gardé :
   seulement, sur cet écran, la liste des vidéos déjà lancées (localStorage « ecran-vues:<jeu>:<code> »). Tout ce qu'il montre s'écrit dans l'atelier (JEU.ecran). */
(function(){
'use strict';
const TEL = 99;   // le « téléphone » de l'écran commun, dans les gestes « envoi »
const TEXTES0 = {nom: 'Écran commun', attente: 'Les vidéos du jeu s’afficheront ici.', code: 'Le code de la partie', rejoindre: 'Rejoindre la partie', relie: 'Relié à la partie',
  liste: 'Les vidéos déjà vues', vide: 'Aucune vidéo pour l’instant : elles arrivent depuis les téléphones.', relancer: 'Relancer', fermer: 'Fermer', lancer: 'Lancer sur l’écran commun'};
const STYLE0 = {fond: '#0d1715', encre: '#f3ece0', accent: '#e0b860', police: 'georgia'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
function norm(J){ const E = J && J.ecran && typeof J.ecran === 'object' ? J.ecran : {}; const T = Object.assign({}, TEXTES0); Object.keys(TEXTES0).forEach(k => { if(typeof (E.textes || {})[k] === 'string' && E.textes[k].trim()) T[k] = E.textes[k]; });
  if(typeof E.nom === 'string' && E.nom.trim()) T.nom = E.nom;
  return {on: E.on !== false && !!J && !!J.ecran, nom: T.nom, T, S: Object.assign({}, STYLE0, E.style || {}), videos: Array.isArray(E.videos) ? E.videos : [], depart: E.depart || ''}; }
/* toutes les vidéos du jeu (le stock de l'écran) : celles des pages, des énigmes ; « videos » choisies dans l'atelier : seulement elles */
function stock(J){ const I = (J && J.images) || {}, E = norm(J); const ids = Object.keys(I).filter(k => I[k] && I[k].type === 'video' && !/~/.test(k));
  return (E.videos.length ? E.videos.filter(k => I[k]) : ids).map(k => ({id: k, im: I[k], nom: I[k].nom || 'Vidéo'})); }
let ST = null;   // {scene, J, code, ws, vues, joue, edition, voir}
const cleVues = () => 'ecran-vues:' + ((ST.J || {}).id || '') + ':' + ST.code;
function lireVues(){ try{ return JSON.parse(localStorage.getItem(cleVues()) || '[]').filter(x => typeof x === 'string'); }catch(e){ return []; } }
function garderVues(){ try{ localStorage.setItem(cleVues(), JSON.stringify(ST.vues.slice(-60))); }catch(e){} }
function css(){ if(document.getElementById('ecranCss')) return; const s = document.createElement('style'); s.id = 'ecranCss'; s.textContent = `
.ec{position:absolute;inset:0;overflow:auto;scrollbar-width:none;background:var(--ec-fond);color:var(--ec-encre);font-family:var(--ec-police);display:flex;flex-direction:column;align-items:center;padding:5vh 5vw;box-sizing:border-box;gap:18px}
.ec::-webkit-scrollbar{display:none}
.ec h1{margin:0;font-weight:500;font-size:clamp(26px,5vw,54px);letter-spacing:.5px;text-align:center}
.ec .ec-att{margin:0;font-size:clamp(16px,2.2vw,24px);opacity:.85;text-align:center;max-width:46em}
.ec .ec-code{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center}
.ec .ec-code input{font:inherit;font-size:20px;padding:10px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--ec-encre) 35%,transparent);background:transparent;color:inherit;min-width:12em;text-align:center;letter-spacing:2px}
.ec button{font:inherit;cursor:pointer;border-radius:12px;border:0;padding:10px 18px;background:var(--ec-accent);color:#1b1408;font-weight:600}
.ec .ec-relie{font-size:14px;opacity:.7;margin:0}
.ec h2{margin:10px 0 0;font-weight:500;font-size:clamp(18px,2.6vw,28px);color:var(--ec-accent)}
.ec .ec-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;width:min(1100px,100%)}
.ec .ec-v{display:flex;flex-direction:column;gap:6px;background:color-mix(in srgb,var(--ec-encre) 8%,transparent);border-radius:14px;padding:8px;color:inherit;font-weight:400;text-align:left}
.ec .ec-v img,.ec .ec-v .ec-ph{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:#000;display:block}
.ec .ec-v span{font-size:15px;padding:0 4px}
.ec .ec-vide{opacity:.6;margin:0;text-align:center}
.ec .ec-joue{position:absolute;inset:0;background:#000;display:flex;align-items:center;justify-content:center;z-index:5}
.ec .ec-joue video{width:100%;height:100%;object-fit:contain}
.ec .ec-joue button{position:absolute;top:14px;right:14px;opacity:.85}
.ec.ed .ec-code input{pointer-events:none}`; document.head.appendChild(s); }
function rendre(scene, ctx){
  css(); const J = ctx.jeu, E = norm(J); const neuf = !ST || ST.scene !== scene;
  if(neuf){ ST = {scene, J, code: ctx.code || '', ws: null, vues: [], joue: '', edition: !!ctx.edition, voir: ctx.voir || ''}; if(ST.code) ST.vues = lireVues(); }
  Object.assign(ST, {J, edition: !!ctx.edition, voir: ctx.voir || '', serveur: ctx.serveur || '', trouver: ctx.trouver});
  if(ST.code && !ST.ws && !ST.edition) brancher();
  let n = scene.querySelector('.ec'); if(!n){ n = document.createElement('div'); n.className = 'ec'; scene.appendChild(n); }
  n.classList.toggle('ed', ST.edition);
  n.style.setProperty('--ec-fond', E.S.fond); n.style.setProperty('--ec-encre', E.S.encre); n.style.setProperty('--ec-accent', E.S.accent); n.style.setProperty('--ec-police', ctx.police ? ctx.police(E.S.police) : 'Georgia, serif');
  const S = stock(J), I = (J && J.images) || {}, vues = ST.edition ? S.slice(0, 3).map(x => x.id) : ST.vues.filter(k => I[k]);
  const relie = ST.edition ? ST.voir !== 'attente' : !!ST.code;
  n.innerHTML = `<h1>${esc(E.nom)}</h1><p class="ec-att">${esc(E.T.attente)}</p>`
    + (relie ? `<p class="ec-relie">${esc(E.T.relie)}${ST.code ? ' · ' + esc(ST.code) : ''}</p>` : `<div class="ec-code"><input type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="${esc(E.T.code)}" placeholder="${esc(E.T.code)}"><button type="button" class="ec-rej">${esc(E.T.rejoindre)}</button></div>`)
    + (relie ? `<h2>${esc(E.T.liste)}</h2>` + (vues.length ? `<div class="ec-liste">${vues.map(k => { const im = I[k]; return `<button type="button" class="ec-v" data-v="${esc(k)}">${im.affiche ? `<img alt="" src="${esc(im.affiche)}">` : '<span class="ec-ph"></span>'}<span>${esc(E.T.relancer)} : ${esc(im.nom || 'Vidéo')}</span></button>`; }).join('')}</div>` : `<p class="ec-vide">${esc(E.T.vide)}</p>`) : '');
  const inp = n.querySelector('.ec-code input'), rej = n.querySelector('.ec-rej');
  if(rej) rej.onclick = () => { const v = String(inp.value || '').trim().toLowerCase(), m = v.match(/(?:[?&#]p=|ecran=)([a-z0-9]{6,24})/) || v.match(/^([a-z0-9]{6,24})$/); if(!m){ inp.focus(); return; } ST.code = m[1]; ST.vues = lireVues(); brancher(); rendre(scene, ctx); };
  if(inp) inp.onkeydown = ev => { if(ev.key === 'Enter') rej.click(); };
  n.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if(!ST.edition) jouer(b.dataset.v); });
  if(ST.joue && I[ST.joue] && !n.querySelector('.ec-joue')) montrer(n, I[ST.joue], E);
  if(ST.edition && ST.voir === 'video'){ const v0 = S[0]; if(v0) montrer(n, v0.im, E, true); }
}
function montrer(n, im, E, calme){ const d = document.createElement('div'); d.className = 'ec-joue';
  d.innerHTML = `<video playsinline ${calme ? 'muted loop' : 'controls autoplay'}${im.affiche ? ` poster="${esc(im.affiche)}"` : ''} src="${esc(im.src)}"></video><button type="button">${esc(E.T.fermer)}</button>`;
  d.querySelector('button').onclick = () => { ST.joue = ''; d.remove(); }; n.appendChild(d);
  const v = d.querySelector('video'); if(calme){ v.play && v.play().catch(() => {}); return; } v.onended = () => { ST.joue = ''; d.remove(); }; const p = v.play(); if(p && p.catch) p.catch(() => { v.controls = true; }); }
function jouer(id){ if(!ST) return; const I = (ST.J || {}).images || {}; if(!I[id] || I[id].type !== 'video') return;
  ST.vues = ST.vues.filter(k => k !== id).concat(id); garderVues(); ST.joue = id; const n = ST.scene.querySelector('.ec'); if(n){ const o = n.querySelector('.ec-joue'); if(o) o.remove(); } rendre(ST.scene, {jeu: ST.J, code: ST.code, serveur: ST.serveur, trouver: ST.trouver}); }
/* un geste « envoi » pour l'écran : ou = 'v:<vidéo>' (une vidéo du stock), 'q:<n>' / 'e:<élément>' (comme pour un téléphone : trouver donne la vidéo) */
function recevoir(m){ if(!m || m.t !== 'geste' || !m.g || m.g.k !== 'envoi' || +m.g.vers !== TEL) return; const ou = String(m.g.ou || '');
  if(ou.indexOf('v:') === 0) return jouer(ou.slice(2)); const id = ST.trouver ? ST.trouver(m.page || '', ou) : ''; if(id) jouer(id); }
function brancher(){ if(!ST || !ST.code || !/^wss?:/.test(ST.serveur || '') || !window.WebSocket) return; try{ if(ST.ws) ST.ws.close(); }catch(e){}
  let w; try{ w = new WebSocket(ST.serveur + '/partie/' + ST.code); }catch(e){ return; } ST.ws = w;
  w.onopen = () => { try{ w.send(JSON.stringify({t: 'bonjour', moi: 0, prenom: ''})); }catch(e){} clearInterval(ST.ping); ST.ping = setInterval(() => { if(w.readyState === 1) w.send('{"t":"ping"}'); }, 30000); };   // sans prénom : pas compté parmi les joueurs
  w.onmessage = ev => { let m = null; try{ m = JSON.parse(ev.data); }catch(e){} if(m) recevoir(m); };
  w.onclose = () => { clearInterval(ST.ping); if(ST.ws !== w) return; ST.ws = null; setTimeout(() => { if(ST && !ST.ws && ST.code) brancher(); }, 3000); }; }
window.Ecran = {TEL, TEXTES0, STYLE0, norm, stock, rendre, recevoir, jouer, etat: () => ST ? {code: ST.code, vues: ST.vues.slice(), joue: ST.joue, branche: !!(ST.ws && ST.ws.readyState === 1)} : null};
})();
