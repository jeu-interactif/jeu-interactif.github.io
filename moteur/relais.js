/* V104 D (Luc, 13/12 : « depuis la zone Essayer, ça fonctionne en réel » ; le cahier : « un relais local dans Essayer qui imite le Worker ») : dans l'atelier, « Essayer »
   à plusieurs téléphones (et l'écran commun) ne passe JAMAIS par le serveur du jeu en ligne : les téléphones de l'essai sont des cadres de la même page, ils se parlent par ce relais,
   qui fait exactement ce que fait la partie du serveur (Serveur Cloudflare/src/index.js, classe Partie) : « etat » à l'arrivée (la page, les énigmes trouvées, qui est là),
   « bonjour » → « arrive », « page » (gardée), « trouve » (gardée), « video », « indice » et « geste » (V107 : « st », l'état partagé d'une énigme, gardé) (à tous, celui qui l'envoie aussi, avec son numéro et son prénom),
   « part » quand un téléphone s'en va, ping → pong, 16 téléphones au plus. Une « prise » a la forme d'un WebSocket (readyState, send, close, onopen, onmessage, onclose) :
   le moteur et l'écran commun s'en servent comme d'un vrai. Rien ne sort de l'ordinateur ; tout s'oublie avec la page de l'atelier. */
(function(){
'use strict';
const PLUS = 16, court = (s, n) => String(s == null ? '' : s).slice(0, n);
function hub(){ let t = window; try{ if(window.top && window.top.document) t = window.top; }catch(e){ t = window; }   // le relais vit dans la page de l'atelier (tous ses cadres le partagent)
  if(!t.__relaisEssai) t.__relaisEssai = {parties: Object.create(null), journal: []}; return t.__relaisEssai; }
const vivante = p => { try{ return p.readyState < 2 && !p.w.closed && !!p.w.document; }catch(e){ return false; } };
function partie(code){ const H = hub(), P = H.parties[code] || (H.parties[code] = {page: '', trouves: [], reps: {}, sts: {}, prises: []});
  P.prises.filter(p => !vivante(p)).forEach(p => fermer(P, p, true)); return P; }
const presents = P => P.prises.filter(vivante).filter(p => p.a.prenom).map(p => ({moi: p.a.moi, prenom: p.a.prenom}));
function livrer(p, s){ try{ if(!vivante(p)) return; p.w.setTimeout(() => { if(p.readyState === 1 && typeof p.onmessage === 'function') try{ p.onmessage({data: s}); }catch(e){ console.error(e); } }, 0); }catch(e){} }
function diffuser(P, de, m){ const s = JSON.stringify(m); P.prises.forEach(p => { if(p !== de) livrer(p, s); }); }
function tous(P, m){ const s = JSON.stringify(m); P.prises.forEach(p => livrer(p, s)); }
function noter(m, de){ const J = hub().journal; J.push(Object.assign({quand: Date.now(), moi: de ? de.a.moi : 0}, m)); if(J.length > 400) J.splice(0, J.length - 400); }
function fermer(P, p, mort){
  const i = P.prises.indexOf(p); if(i < 0) return; P.prises.splice(i, 1); const etait = p.readyState; p.readyState = 3;
  if(p.a.prenom) diffuser(P, p, {t: 'part', moi: p.a.moi, prenom: p.a.prenom});
  if(!mort && etait < 3) try{ p.w.setTimeout(() => { if(typeof p.onclose === 'function') try{ p.onclose({code: 1000, reason: 'au revoir'}); }catch(e){} }, 0); }catch(e){}
}
function recu(P, p, msg){
  if(typeof msg !== 'string' || msg.length > 2000) return;
  if(msg === '{"t":"ping"}'){ livrer(p, '{"t":"pong"}'); return; }
  let m; try{ m = JSON.parse(msg); }catch(e){ return; } if(!m || typeof m !== 'object') return;
  const a = p.a;
  if(m.t === 'bonjour'){ const b = {moi: Math.max(0, Math.min(PLUS, Math.round(+m.moi) || 0)), prenom: court(m.prenom, 40).trim()}; p.a = b;
    if(b.prenom && b.prenom !== a.prenom) diffuser(P, p, {t: 'arrive', moi: b.moi, prenom: b.prenom}); }
  else if(m.t === 'page'){ const page = court(m.page, 80); if(!page) return; P.page = page; diffuser(P, p, {t: 'page', page, de: a.prenom || ''}); }
  else if(m.t === 'trouve'){ const page = court(m.page, 80); if(!page) return; if(!P.trouves.includes(page)){ P.trouves.push(page); P.trouves = P.trouves.slice(-100); }
    diffuser(P, p, {t: 'trouve', page, prenom: court(m.prenom || a.prenom, 40), titre: court(m.titre, 160), texte: court(m.texte, 700)}); }
  else if(m.t === 'video'){ const page = court(m.page, 80), el = court(m.el, 80); if(!page || !el) return; diffuser(P, p, {t: 'video', page, el, etat: m.etat === 'joue' ? 'joue' : 'fin', de: a.prenom || ''}); }
  else if(m.t === 'indice'){ const page = court(m.page, 80), id = court(m.id, 24), etat = ['demande', 'oui', 'non'].includes(m.etat) ? m.etat : ''; if(!page || !id || !etat) return;
    tous(P, {t: 'indice', page, id, etat, n: Math.max(0, Math.min(50, Math.round(+m.n) || 0)), moi: a.moi || 0, de: a.prenom || '', tous: presents(P)}); }
  else if(m.t === 'geste'){ const page = court(m.page, 80), g = m.g && typeof m.g === 'object' && !Array.isArray(m.g) ? JSON.stringify(m.g) : ''; if(!page || !g || g.length > 1200) return;
    const gg = JSON.parse(g); if(gg.k === 'trouve' || gg.k === 'dit'){ const L = P.reps[page] || (P.reps[page] = []); L.push(Object.assign({}, gg, {moi: a.moi || 0})); P.reps[page] = L.slice(-40); }   // V106 : comme le serveur : les réponses trouvées sont gardées
    if(gg.k === 'st'){ const E = P.sts[page] || (P.sts[page] = {}); E[String(Math.max(0, Math.min(8, Math.round(+gg.sous) || 0)))] = Object.assign({}, gg, {moi: a.moi || 0});   // V107 : comme le serveur : le dernier état partagé de chaque énigme de la page
      const ks = Object.keys(P.sts); if(ks.length > 40) delete P.sts[ks[0]]; }
    tous(P, {t: 'geste', page, g: gg, moi: a.moi || 0, de: a.prenom || ''}); }
  else return;
  noter(m, p);
}
function Prise(code){   // comme « new WebSocket(serveur + '/partie/' + code) »
  this.readyState = 0; this.code = String(code || ''); this.w = window; this.a = {moi: 0, prenom: ''}; this.onopen = this.onmessage = this.onclose = this.onerror = null;
  const P = partie(this.code), moi = this;
  if(!/^[a-z0-9]{6,24}$/.test(this.code) || P.prises.length >= PLUS){ setTimeout(() => { moi.readyState = 3; if(typeof moi.onclose === 'function') moi.onclose({code: 1008, reason: 'La partie est pleine.'}); }, 0); return; }
  P.prises.push(this);
  setTimeout(() => { if(moi.readyState !== 0) return; moi.readyState = 1; if(typeof moi.onopen === 'function') try{ moi.onopen({}); }catch(e){ console.error(e); }
    livrer(moi, JSON.stringify({t: 'etat', page: P.page || '', trouves: P.trouves.slice(), reps: JSON.parse(JSON.stringify(P.reps || {})), sts: JSON.parse(JSON.stringify(P.sts || {})), presents: presents(P)})); }, 0);
}
Prise.prototype.send = function(s){ if(this.readyState !== 1) return; recu(partie(this.code), this, s); };
Prise.prototype.close = function(){ if(this.readyState >= 2) return; this.readyState = 2; fermer(partie(this.code), this, false); };
const MIENNES = [];   // les prises de ce cadre : fermées quand il s'en va (comme une connexion coupée)
const ouvrir = code => { const p = new Prise(code); MIENNES.push(p); return p; };
addEventListener('pagehide', () => MIENNES.forEach(p => { try{ p.onclose = null; p.close(); }catch(e){} }));
window.RelaisEssai = {ouvrir, Prise,
  journal: () => hub().journal.slice(),
  partie: code => { const P = hub().parties[code]; return P ? {page: P.page, trouves: P.trouves.slice(), prises: P.prises.filter(vivante).map(p => Object.assign({}, p.a))} : null; },
  oublier: () => { const H = hub(); H.journal.length = 0; }};
})();
