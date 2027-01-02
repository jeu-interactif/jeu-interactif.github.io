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
    revenir(() => !!(history.state && history.state.garde), () => history.pushState({garde: 1}, ''));
    try{ if(fn) fn(); }catch(e){} }); }
/* 02/01/2027 (Luc : « Sur téléphone, quand je vais en arriere Depuis le livre, il ne faut pas sortir du jeu. Il faut juste revenir dans la pièce ») : Chrome saute, au « retour », une entrée remise sans qu'on ait touché l'écran ; on RETROUVE donc celle qu'on vient de quitter (go(1)), on n'en remet une que si elle n'est plus là */
function revenir(bon, remettre){ try{ history.go(1); }catch(e){} setTimeout(() => { if(bon()) return; try{ remettre(); }catch(e){} }, 450); }
/* ce qui est ouvert par-dessus (un livre, une feuille, une question) : « retour » le ferme, l'historique n'en sait rien. Rend de quoi l'oublier quand on le ferme autrement ; rien sur un navigateur qui ne connaît pas : la garde fait le travail */
function veiller(f){ if(!('CloseWatcher' in window)) return null; try{ const w = new window.CloseWatcher(); w.onclose = () => { try{ f(); }catch(e){} }; return {finir(){ w.onclose = null; try{ w.destroy(); }catch(e){} }}; }catch(e){ return null; } }
function avis(t){ let d = document.getElementById('retourAvis'); if(!d){ d = document.createElement('div'); d.id = 'retourAvis'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);max-width:min(92vw,420px);padding:9px 16px;border-radius:999px;background:rgba(20,24,22,.86);color:#f4efe4;font:14px/1.35 Inter,system-ui,sans-serif;text-align:center;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .25s';
    document.body.appendChild(d); }
  d.textContent = t || 'Pour quitter, utilise la touche d’accueil du téléphone.'; d.style.opacity = '1'; clearTimeout(d._t); d._t = setTimeout(() => { d.style.opacity = '0'; }, 2600); }
/* un cadre du même site (le moteur dans « Les jeux », dans le parcours) : « retour » lui est passé ; il répond s'il a fait quelque chose */
function versCadre(cadre, sinon, oui){ const w = cadre && cadre.contentWindow; if(!w){ if(sinon) sinon(); return; }
  const id = Math.random().toString(36).slice(2), fin = setTimeout(() => { removeEventListener('message', rep); if(sinon) sinon(); }, 700);
  function rep(ev){ if(ev.origin !== location.origin || !ev.data || ev.data.t !== 'retourFait' || ev.data.id !== id) return; removeEventListener('message', rep); clearTimeout(fin); if(ev.data.ok){ if(oui) oui(); } else if(sinon) sinon(); }
  addEventListener('message', rep); try{ w.postMessage({t: 'retour', id}, location.origin); }catch(e){ clearTimeout(fin); removeEventListener('message', rep); if(sinon) sinon(); } }
/* Luc, 02/01/2027 : « D'aller sur la touche en arrière du téléphone, il ne faut pas sortir du jeu brutalement, il faut demander confirmation » : une seule fenêtre pour tous les jeux. Un second « retour » la referme : on reste. */
let dem = null;
function demander(o){ if(dem){ dem(false); return; } o = o || {}; let vq = null; const d = document.createElement('div'), avant = document.activeElement; d.id = 'retourVoile'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'retourTitre');
  d.innerHTML = '<style>#retourVoile{position:fixed;inset:0;z-index:2147483100;display:grid;place-items:center;padding:22px;background:rgba(12,6,4,.72);font:400 18px/1.4 var(--rv-police,Barlow,Inter,system-ui,sans-serif)}#retourVoile .b{width:min(410px,100%);padding:26px 24px 22px;border-radius:14px;background:var(--rv-fond,#271a16);color:var(--rv-encre,#f8efe2);box-shadow:0 30px 90px rgba(0,0,0,.6);text-align:left}#retourVoile h2{margin:0 0 8px;font-weight:600;font-size:28px;line-height:1.12;font-family:var(--rv-titre,inherit);color:inherit}#retourVoile p{margin:0;opacity:.86;color:inherit;font:inherit;text-shadow:none}#retourVoile .t{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}#retourVoile button{flex:1 1 130px;min-height:50px;padding:0 16px;border:0;border-radius:10px;font-weight:600;font-size:18px;line-height:1.1;font-family:inherit;cursor:pointer;color:var(--rv-encre,#f8efe2);background:var(--rv-creux,#3e2b22);opacity:1;pointer-events:auto}#retourVoile .r{background:var(--rv-oui,#e0924c);color:var(--rv-surOui,#1a1110)}#retourVoile button:focus-visible{outline:3px solid var(--rv-oui,#e0924c);outline-offset:3px}</style><div class="b"><h2 id="retourTitre"></h2><p></p><div class="t"><button type="button" class="q"></button><button type="button" class="r"></button></div></div>';
  d.querySelector('h2').textContent = o.titre || 'Quitter le jeu ?'; d.querySelector('p').textContent = o.texte || 'Votre partie est gardée : vous la reprendrez là où vous êtes.'; d.querySelector('.q').textContent = o.oui || 'Quitter'; d.querySelector('.r').textContent = o.non || 'Rester';
  const clav = ev => { if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); fin(false); } }, fin = ok => { if(!dem) return; dem = null; if(vq) vq.finir(); removeEventListener('keydown', clav, true); d.remove(); try{ if(avant && avant.focus) avant.focus({preventScroll: true}); }catch(e){} if(o.quand) o.quand(ok); };
  dem = fin; d.querySelector('.q').onclick = () => fin(true); d.querySelector('.r').onclick = () => fin(false); d.onclick = ev => { if(ev.target === d) fin(false); }; addEventListener('keydown', clav, true); document.body.appendChild(d); d.querySelector('.r').focus({preventScroll: true}); vq = veiller(() => { vq = null; fin(false); }); }
/* quitter pour de bon une page ouverte seule : la page d'où l'on venait, sinon la page des jeux */
function partir(){ let parti = false; addEventListener('pagehide', () => { parti = true; }, {once: true}); try{ history.go(-2); }catch(e){} setTimeout(() => { if(!parti) location.replace('/egh/'); }, 500); }
window.Retour = {version: 118, garder, revenir, veiller, avis, versCadre, demander, partir, ouvert: () => !!dem};
})();
