/* V109 (point 23, Luc : « la touche ou le geste « retour » du système ferme parfois l'atelier […] Il ne faut JAMAIS que « retour » ferme l'application ») :
   l'historique garde toujours une entrée à dépiler. Au chargement : la racine (replaceState), puis une entrée de garde (pushState) ; chaque « retour » arrive sur la racine :
   on remet aussitôt la garde, puis on fait ce que « retour » veut dire dans l'application (fn). Les vrais liens (vers un autre site) ne sont pas touchés.
   Servi aux pages qui sont en haut : l'atelier, « Les jeux », le parcours, le moteur ouvert seul. Le moteur dans un cadre reçoit « retour » par un message de la page qui le porte. */
(function(){
'use strict';
let fait = false, fn = null;
function garder(f){ fn = f; if(fait) return; fait = true;
  try{ history.replaceState(Object.assign({}, history.state && typeof history.state === 'object' ? history.state : {}, {racine: 1}), ''); history.pushState({garde: 1}, ''); }catch(e){}
  addEventListener('popstate', ev => { if(ev.state && ev.state.garde) return;   // la garde retrouvée (un « suivant » du navigateur) : rien
    if(ev.state === null) return;   // un lien vers un « #… » de la même page (ex. : jeux/#<jeu>) : ce n'est pas « retour » ; la page le lit (hashchange)
    try{ history.pushState({garde: 1}, ''); }catch(e){}
    try{ if(fn) fn(); }catch(e){} }); }
function avis(t){ let d = document.getElementById('retourAvis'); if(!d){ d = document.createElement('div'); d.id = 'retourAvis'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);max-width:min(92vw,420px);padding:9px 16px;border-radius:999px;background:rgba(20,24,22,.86);color:#f4efe4;font:14px/1.35 Inter,system-ui,sans-serif;text-align:center;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .25s';
    document.body.appendChild(d); }
  d.textContent = t || 'Pour quitter, utilise la touche d’accueil du téléphone.'; d.style.opacity = '1'; clearTimeout(d._t); d._t = setTimeout(() => { d.style.opacity = '0'; }, 2600); }
/* un cadre du même site (le moteur dans « Les jeux », dans le parcours) : « retour » lui est passé ; il répond s'il a fait quelque chose */
function versCadre(cadre, sinon){ const w = cadre && cadre.contentWindow; if(!w){ if(sinon) sinon(); return; }
  const id = Math.random().toString(36).slice(2), fin = setTimeout(() => { removeEventListener('message', rep); if(sinon) sinon(); }, 700);
  function rep(ev){ if(ev.origin !== location.origin || !ev.data || ev.data.t !== 'retourFait' || ev.data.id !== id) return; removeEventListener('message', rep); clearTimeout(fin); if(!ev.data.ok && sinon) sinon(); }
  addEventListener('message', rep); try{ w.postMessage({t: 'retour', id}, location.origin); }catch(e){ clearTimeout(fin); removeEventListener('message', rep); if(sinon) sinon(); } }
window.Retour = {version: 112, garder, avis, versCadre};
})();
