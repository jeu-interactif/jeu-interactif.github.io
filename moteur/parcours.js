/* V102 : le parcours « Création d'un jeu personnalisé », dans le style de la maquette « Sur la piste » (papier, Georgia pour les titres, Arial pour le texte,
   la touche verte et son ombre basse, les petites étiquettes « ÉTAPE 1 SUR 5 », la barre d'avancée, les cadres photo en pointillés).
   Une seule liste de questions (QUESTIONS) : le parcours, l'IA du parcours (« Discuter avec l'IA ») et l'atelier (« Jeu 1 avec l'IA ») s'en servent.
   Le moteur (moteur/index.html) fait les pages du jeu personnalisé « en colonne » (les éléments les uns sous les autres, dans l'ordre de la page) ;
   ce fichier fait ce qui leur est propre : les questions avec leur « + », les demandes photo (et leurs mannequins), les fiches dépliables (personnages,
   animal, pièces, cachettes), le carnet d'enquête (le récapitulatif), la fenêtre « Discuter avec l'IA » et « Mon espace ». Tout se règle dans l'atelier. */
(function(){
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const S = v => typeof v === 'string' ? v : '';

/* ---------- la liste unique des questions (Luc : « une seule liste de questions ») ---------- */
const QUESTIONS = [
  {cle: 'nom', lib: 'Le nom du jeu', ph: 'Ex. : Le mystère de la famille Martin', page: 'jeu'},
  {cle: 'ambiance', lib: 'L’ambiance du jeu', ph: 'Mystérieux, gai, qui fait un peu peur…', page: 'jeu'},
  {cle: 'personnages', lib: 'Les personnages', fiche: 'personnage', page: 'personnages'},
  {cle: 'animal', lib: 'L’animal', fiche: 'animal', page: 'personnages'},
  {cle: 'date', lib: 'Une date importante (pour un code)', ph: 'Ex. : le 12 mars, l’anniversaire de mariage', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'surnom', lib: 'Un mot ou un surnom de la famille', ph: 'Ex. : Cannelle, le nom du chat', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'souvenir', lib: 'Un souvenir ou une blague de famille', ph: 'Ex. : les vacances où la tente s’est envolée', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'objet', lib: 'Un objet précieux de la maison', ph: 'Ex. : la boîte à musique de grand-mère', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'pieces', lib: 'Les pièces de la maison', fiche: 'piece', page: 'pieces'},
  {cle: 'cachettes', lib: 'Les cachettes', fiche: 'cachette', page: 'cachettes'}];
/* V107 (Luc, 14/12 : « le style des images », à la fin du parcours, juste avant le carnet) : cinq styles, chacun sa carte (son nom, sa vignette) et son panneau
   de 5 images d'exemple (atelier/styles/<id>/1.jpg à 5.jpg, 16:9 ; la vignette : v.jpg ; faites par Luc dans Google Flow : tant qu'une image manque, « 📷 À faire »).
   Un seul style à la fois (l'aquarelle au départ). Ce que reçoit chaque demande d'image (flow) vient d'ici : l'atelier s'en sert aussi (j.style). Tout se change dans l'atelier */
const STYLES_IM = [
  {id: 'aquarelle', nom: 'Aquarelle', flow: 'style aquarelle : illustration peinte à l’aquarelle, couleurs douces et transparentes, papier texturé, contours légers', note: ''},
  {id: 'reel', nom: 'Photo réelle', flow: 'photographie réaliste : vraie lumière, vrais visages, vrais lieux', note: 'Avec des vidéos réelles, il peut y avoir de petites différences entre la personne et la vidéo (un trait du visage, la voix).'},
  {id: 'bd', nom: 'Bande dessinée', flow: 'style bande dessinée : traits d’encre nets, aplats de couleurs, ombres franches, comme une case de BD', note: ''},
  {id: 'anime', nom: 'Dessin animé 3D', flow: 'style dessin animé 3D : personnages et décors en images de synthèse, formes arrondies, couleurs vives, lumière douce', note: ''},
  {id: 'livre', nom: 'Livre pour enfants (crayons de couleur)', flow: 'style livre pour enfants dessiné aux crayons de couleur : traits de crayon visibles, couleurs tendres, papier à grain', note: ''}];
const STYLE_IM0 = 'aquarelle', N_EX = 5;
const FEN_STY0 = {titre: 'Le style des images', agrandir: 'Coche le style qui te plaît le plus. Touche une image pour l’agrandir.', fermer: 'Fermer', afaire: '📷 À faire', legendes: 'Le portrait | En famille | L’enquête | Le décor | L’animal'};   // V107 : les mots de la planche (légendes : les 5 scènes, séparées par « | », lues à l’agrandissement)
const imStyle = (id, k) => '/atelier/styles/' + encodeURIComponent(id) + '/' + k + '.jpg';
const stylesDe = el => { const L = (Array.isArray(el && el.styles) ? el.styles : []).filter(x => x && typeof x === 'object' && /^[a-z0-9-]{1,24}$/.test(x.id || '') && S(x.nom).trim()); return L.length ? L : STYLES_IM; };
const fenSty = el => Object.assign({}, FEN_STY0, el && el.fen && typeof el.fen === 'object' ? Object.fromEntries(Object.entries(el.fen).filter(([k, v]) => typeof v === 'string' && v.trim())) : {});
function styleChoisi(el, R){ const L = stylesDe(el), v = S(liste((R || {})[el.id])[0]); if(L.some(x => x.id === v)) return v; const d = S(el.defaut) || STYLE_IM0; return L.some(x => x.id === d) ? d : (L[0] || {}).id || ''; }
const elStyles = () => ({type: 'styles', cle: 'style', texte: '',   /* pas de titre en plus : celui de la page le dit déjà */ police: 'arial', styles: STYLES_IM.map(x => Object.assign({}, x)), defaut: STYLE_IM0});
/* V107 (Luc, 14/12 : « tous les styles en même temps, comme la planche ») : la planche des styles, la même dans le parcours et dans l'atelier :
   une ligne par style (à gauche son nom et sa case, son petit mot), puis ses 5 images côte à côte ; sur un écran étroit, chaque ligne défile au doigt
   sur le côté (sans ascenseur visible). Une seule case cochée à la fois ; une image touchée s'agrandit (légende), retouchée ou Échap : elle se referme */
function htmlPlanche(L, T, choisi, lecture){
  const lg = String(T.legendes || '').split('|').map(x => S(x).trim());
  return `<div class="pst-planche" role="radiogroup" aria-label="${esc(T.titre)}">` + L.map(x => `<div class="pst-l${x.id === choisi ? ' on' : ''}" data-pst-l="${esc(x.id)}">`
    + `<div class="pst-g"><label class="pst-nom"><input type="checkbox" data-pst-c="${esc(x.id)}"${x.id === choisi ? ' checked' : ''}${lecture ? ' disabled' : ''}> <span>${esc(x.nom)}</span></label>`
    + (S(x.note).trim() ? `<small class="pst-note">${esc(x.note)}</small>` : '') + '</div>'
    + `<div class="pst-ims">${Array.from({length: N_EX}, (_, k) => `<button type="button" class="pst-im" data-pst-im="${k + 1}" data-lg="${esc(lg[k] || '')}" aria-label="${esc(x.nom + (lg[k] ? ' : ' + lg[k] : ' ' + (k + 1)))}"><img alt="" loading="lazy" src="${esc(imStyle(x.id, k + 1))}"><span class="pst-af">${esc(T.afaire)}</span></button>`).join('')}</div></div>`).join('') + '</div>';
}
function zoomStyle(im){ styleCSS(); const g = document.createElement('div'); g.className = 'pst-zoom'; g.setAttribute('role', 'dialog');
  g.innerHTML = `<img alt="" src="${esc(im.querySelector('img').src)}">` + (im.dataset.lg ? `<p>${esc(im.dataset.lg)}</p>` : ''); document.body.appendChild(g);
  const fin = () => { g.remove(); removeEventListener('keydown', cle, true); }, cle = ev => { if(ev.key === 'Escape'){ ev.stopPropagation(); fin(); } };
  g.onclick = fin; addEventListener('keydown', cle, true); return g; }
function brancherPlanche(box, quand){
  box.querySelectorAll('.pst-im img').forEach(im => { im.onerror = () => im.parentNode.classList.add('vide'); if(im.complete && !im.naturalWidth && im.src) im.parentNode.classList.add('vide'); });
  box.onclick = ev => { const im = ev.target.closest('.pst-im'); if(im){ ev.stopPropagation(); if(!im.classList.contains('vide')) zoomStyle(im); return; }
    const l = ev.target.closest('.pst-l'); if(l && !ev.target.closest('input, label') && quand && !box.querySelector('input[disabled]')){ const c = l.querySelector('[data-pst-c]'); if(c && !c.checked){ c.checked = true; c.dispatchEvent(new Event('change', {bubbles: true})); } } };
  box.onchange = ev => { const c = ev.target.closest('[data-pst-c]'); if(!c) return; if(!c.checked){ c.checked = true; return; }   // un style reste toujours choisi (un seul à la fois)
    box.querySelectorAll('[data-pst-c]').forEach(x => { if(x !== c) x.checked = false; x.closest('.pst-l').classList.toggle('on', x === c); }); if(quand) quand(c.dataset.pstC); };
}
/* la fenêtre (l'atelier : « 🎨 ») : le titre, la planche, l'aide, × */
function panneauStyles(o){ o = o || {}; const L = o.styles || STYLES_IM, T = Object.assign({}, FEN_STY0, o.textes || {});
  document.querySelectorAll('.pst-voile').forEach(x => x.remove()); styleCSS();
  const v = document.createElement('div'); v.className = 'pst-voile'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); (o.hote || document.body).appendChild(v);
  v.innerHTML = `<div class="pst-boite"><button type="button" class="pst-x" data-pst="fermer" aria-label="${esc(T.fermer)}">×</button><h2 class="pst-t">${esc(T.titre)}</h2>`
    + `<p class="pst-aide">${esc(T.agrandir)}</p>${htmlPlanche(L, T, o.choisi || '', o.lecture)}</div>`;
  const fermer = () => { v.remove(); removeEventListener('keydown', cle); if(o.quandFerme) o.quandFerme(); };
  const cle = ev => { if(ev.key === 'Escape' && !document.querySelector('.pst-zoom')) fermer(); }; addEventListener('keydown', cle);
  v.addEventListener('click', ev => { if(ev.target === v || ev.target.closest('[data-pst="fermer"]')) fermer(); });
  brancherPlanche(v.querySelector('.pst-planche'), id => { if(o.quand) o.quand(id); });
  return {fermer, voile: v}; }
const CSS_PST = `.pst-voile{position:fixed;inset:0;z-index:2147483000;background:rgba(12,22,20,.6);display:grid;place-items:center;padding:12px;box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}
.pst-boite{position:relative;width:min(1180px,100%);max-height:100%;overflow:auto;scrollbar-width:none;background:#fff9ed;color:#113e39;border-radius:18px;padding:16px 18px 18px;box-sizing:border-box;box-shadow:0 18px 50px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.35)}
.pst-boite::-webkit-scrollbar,.pst-ims::-webkit-scrollbar{display:none}
.pst-x{position:absolute;top:6px;right:8px;width:38px;height:38px;border:0;background:none;color:#113e39;font:28px/1 Arial,sans-serif;cursor:pointer}
.pst-t{margin:0 40px 2px 0;font:600 24px/1.2 Georgia,serif}.pst-aide{margin:0 0 10px;font:14px/1.35 Arial,sans-serif;color:#5c736e}
.pst-planche{container-type:inline-size;display:flex;flex-direction:column;gap:8px;color:#113e39;font-family:Arial,Helvetica,sans-serif}
.pst-l{display:grid;grid-template-columns:minmax(120px,16%) 1fr;gap:8px;align-items:center;padding:6px;border-radius:12px;border:1px solid transparent;cursor:pointer}
.pst-l.on{border-color:#096457;background:rgba(9,100,87,.07)}
.pst-g{display:flex;flex-direction:column;gap:4px;min-width:0}
.pst-nom{display:flex;align-items:center;gap:8px;font:600 15px/1.25 Arial,sans-serif;cursor:pointer}
.pst-note{font:12px/1.35 Arial,sans-serif;color:#41605a}
.pst-ims{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;min-width:0}
.pst-im{position:relative;aspect-ratio:16/9;padding:0;border:0;border-radius:8px;overflow:hidden;background:#efe6d2;cursor:zoom-in;width:100%}
.pst-im img{display:block;width:100%;height:100%;object-fit:cover}
.pst-af{display:none;position:absolute;inset:0;place-items:center;border:2px dashed #c9a25b;border-radius:inherit;color:#8a6a2c;font:12px/1.2 Arial,sans-serif;text-align:center;padding:4px;box-sizing:border-box}
.pst-im.vide{cursor:default}.pst-im.vide img{visibility:hidden}.pst-im.vide .pst-af{display:grid}
.pst-nom input{appearance:none;-webkit-appearance:none;width:20px;height:20px;margin:0;flex:none;border:2px solid #096457;border-radius:5px;background:#fff;display:inline-grid;place-items:center;cursor:pointer}
.pst-nom input:checked{background:#096457}.pst-nom input:checked::after{content:'';width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}
@container (max-width:460px){.pst-l{grid-template-columns:1fr;gap:6px}.pst-ims{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;padding-bottom:2px}.pst-im{flex:0 0 44%;scroll-snap-align:start}}
.pst-zoom{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;background:rgba(0,0,0,.88);cursor:zoom-out}.pst-zoom img{max-width:96%;max-height:86%;border-radius:8px}.pst-zoom p{margin:0;color:#fff;font:15px/1.3 Arial,sans-serif}`;
function styleCSS(){ if(document.getElementById('pst-css')) return; const s = document.createElement('style'); s.id = 'pst-css'; s.textContent = CSS_PST; document.head.appendChild(s); }
/* dans le parcours : l'étape montre la planche elle-même */
function rendreStyles(n, el, ctx){ styleCSS();
  const box = n.querySelector(':scope > .pf-sty') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-sty'}));
  const L = stylesDe(el), T = fenSty(el), ch = styleChoisi(el, ctx.edition ? {} : lire());
  box.innerHTML = htmlPlanche(L, T, ch, !!ctx.edition);
  brancherPlanche(box.querySelector('.pst-planche'), ctx.edition ? null : id => poser(el.id, id));
}
const ORDRE_IA = ['nom', 'ambiance', 'personnages', 'animal', 'souvenirs', 'pieces', 'cachettes'];   // l'ordre des questions de l'IA (le même)
// les 8 angles d'une tête, tous les 45° (Luc : « de face, trois quarts droit, profil droit… ») ; un animal : 3 photos
const ANGLES = [['face', 'De face', 0], ['tqd', 'Trois quarts droit', 45], ['prd', 'Profil droit', 90], ['tqdd', 'Trois quarts dos droit', 135], ['dos', 'De dos', 180],
  ['tqdg', 'Trois quarts dos gauche', 225], ['prg', 'Profil gauche', 270], ['tqg', 'Trois quarts gauche', 315]];
const ANGLES_CHIEN = [['face', 'De face'], ['prg', 'Profil gauche'], ['prd', 'Profil droit']];
const FICHES = {
  personnage: {nom: 'Personnage', maxi: 8, ajout: 'Personnage', champs: [['prenom', 'Prénom', '', 1], ['age', 'Âge', '', 1], ['details', 'Détails sur ce personnage', 'Son caractère, ce qu’il aime, ses manies…', 0]],
    angles: ANGLES, libPhotos: 'Ses photos'},
  animal: {nom: 'Animal', maxi: 0, ajout: 'Animal', champs: [['nom', 'Son nom', '', 1], ['race', 'Sa race', '', 1], ['drole', 'Ce qu’il fait de drôle', 'Si vous avez un animal, vous pouvez l’intégrer dans l’histoire.', 0]],
    angles: ANGLES_CHIEN, chien: true, plie: true, libPhotos: 'Ses photos', note: 'Pas d’inquiétude : si vous n’avez pas de photo, nous ferons avec la race.'},
  piece: {nom: 'Pièce', maxi: 0, ajout: 'Une autre pièce', nomme: true, depart: ['L’entrée', 'Le séjour', 'La cuisine'], phNom: 'Nommez la pièce', liste: true},
  cachette: {nom: 'Cachette', maxi: 0, ajout: 'Une autre cachette', champs: [['nom', 'Son nom, une précision', 'Le tiroir de ma fille…', 1]], liste: true}};

/* ---------- les mannequins : une tête lisse, un nez qui montre la direction ; un chien générique ---------- */
function tete(deg){   /* V103 (Luc : « la tête est trop ovale et les épaules trop étroites et tombantes […] on doit sentir un vrai personnage ») : une tête ronde,
   deux yeux, le trait du nez, la bouche, un cou, de larges épaules presque horizontales ; de profil, un œil, le nez qui dépasse, la bouche de côté ; de dos, la nuque et les cheveux */
  const a = deg*Math.PI/180, cx = 50, cy = 36, r = 17, s = Math.sin(a), co = Math.cos(a), X = phi => cx + r*Math.sin(phi), f = v => v.toFixed(1);
  const w = 37*(.82 + .18*Math.abs(co)), dos = co < -.15;
  let h = `<path d="M${f(cx - w)} 97V84Q${f(cx - w)} 70 ${f(cx - w + 13)} 68.5L${f(cx - 6)} 66.5H${f(cx + 6)}L${f(cx + w - 13)} 68.5Q${f(cx + w)} 70 ${f(cx + w)} 84V97Z" class="mq-corps"/>`
    + `<path d="M43.5 49v16q6.5 3.5 13 0V49" class="mq-cou"/>`;
  const oreille = phi => `<ellipse cx="${f(cx + (r - .5)*Math.sin(phi)*(Math.cos(phi) > .5 ? .55 : 1))}" cy="${cy + 2}" rx="${f(1.6 + 2.4*Math.min(1, Math.max(0, Math.cos(phi))) + 1.2*(1 - Math.abs(Math.cos(phi))))}" ry="4.8" class="mq-oreille"/>`;
  const O = [a + Math.PI/2, a - Math.PI/2].filter(phi => Math.cos(phi) > -0.2);
  O.filter(phi => Math.cos(phi) <= .5).forEach(phi => { h += oreille(phi); });   // derrière la tête, ou sur son bord
  h += `<circle cx="${cx}" cy="${cy}" r="${r}" class="mq-tete"/>`;
  const P = t => [cx + r*Math.cos(t), cy - r*Math.sin(t)];   // un point du cercle (t : l'angle à l'écran, 0 à droite, vers le haut)
  let t1, t2;
  if(dos){ t1 = -.55; t2 = Math.PI + .55; }
  else { const k = Math.abs(s); t1 = .2 + .55*k; t2 = Math.PI - .2 + .9*k; if(s < 0){ const x = t1; t1 = Math.PI - t2; t2 = Math.PI - x; } }   // les cheveux : le haut de la tête, plus bas derrière
  const [x1, y1] = P(t1), [x2, y2] = P(t2), qy = dos ? cy + r*.95 : cy - r*.25 - 4*Math.abs(s);
  h += `<path d="M${f(x1)} ${f(y1)}A${r} ${r} 0 ${t2 - t1 > Math.PI ? 1 : 0} 0 ${f(x2)} ${f(y2)}Q${f(cx + (dos ? 0 : -s*5))} ${f(qy)} ${f(x1)} ${f(y1)}Z" class="mq-cheveux"/>`;
  O.filter(phi => Math.cos(phi) > .5).forEach(phi => { h += oreille(phi); });   // de profil : l'oreille, sur la tête
  if(dos) h += `<path d="M45 52.5v4M55 52.5v4" class="mq-nez"/>`;   // la nuque
  else {
    [a + .45, a - .45].forEach(phi => { const c2 = Math.cos(phi); if(c2 > .15) h += `<ellipse cx="${f(X(phi))}" cy="${cy - 1}" rx="${f(1.9*Math.max(.45, c2))}" ry="2" class="mq-oeil"/>`; });
    const xn = X(a);
    h += Math.abs(s) < .2 ? `<path d="M${f(xn)} ${cy}v5.5h2.2" class="mq-nez"/>` : `<path d="M${f(xn - s*1.2)} ${cy - 1}l${f(s*4.5)} 6.5l${f(-s*4)} 1" class="mq-nez"/>`;
    const lb = 6.5*Math.max(.55, co), xb = cx + r*.92*Math.sin(a) - s*1.5;
    h += `<path d="M${f(xb - lb/2)} ${cy + 9.5}q${f(lb/2)} 1.6 ${f(lb)} 0" class="mq-nez"/>`;
  }
  return `<svg class="mq" viewBox="0 0 100 100" aria-hidden="true">${h}</svg>`;
}
function chien(k){   // V103 : même soin pour le chien : la tête ronde, les oreilles tombantes, la truffe, la gueule, le collier ; de profil, le museau, la queue, les pattes
  if(k === 'face') return '<svg class="mq" viewBox="0 0 100 100" aria-hidden="true"><path d="M28 84c2-12 10-18 22-18s20 6 22 18" class="mq-corps"/><path d="M38 68q12 6 24 0" class="mq-collier"/>'
    + '<path d="M31 24c-11 1-16 20-10 32 5-3 8-10 9-17z" class="mq-oreille"/><path d="M69 24c11 1 16 20 10 32-5-3-8-10-9-17z" class="mq-oreille"/>'
    + '<circle cx="50" cy="40" r="20" class="mq-tete"/><ellipse cx="50" cy="53" rx="11" ry="8.5" class="mq-tete"/><ellipse cx="50" cy="48.5" rx="4.2" ry="3" class="mq-nez-p"/>'
    + '<path d="M50 51.5v3.5M44.5 56q5.5 3.5 11 0" class="mq-nez"/><circle cx="42" cy="37" r="2.1" class="mq-oeil"/><circle cx="58" cy="37" r="2.1" class="mq-oeil"/></svg>';
  const g = '<path d="M19 50q-8-5-5-15" class="mq-patte"/><path d="M20 58c0-9 8-14 22-14h24c8 0 12 5 12 12v5H22z" class="mq-corps"/><path d="M27 60v21M37 60v21M63 60v21M72 60v21" class="mq-patte"/>'
    + '<path d="M66 44q6 6 12 3" class="mq-collier"/><circle cx="76" cy="36" r="12" class="mq-tete"/><path d="M84 33c7 0 11 4 11 8s-4 6-11 6z" class="mq-tete"/><circle cx="94.5" cy="40" r="2.2" class="mq-nez-p"/>'
    + '<path d="M86 46q4 1 7-1" class="mq-nez"/><path d="M70 26c-7 2-8 13-3 17 2-4 3-10 3-17z" class="mq-oreille"/><circle cx="80" cy="33" r="1.7" class="mq-oeil"/>';
  return `<svg class="mq" viewBox="0 0 100 100" aria-hidden="true"${k === 'prg' ? ' style="transform:scaleX(-1)"' : ''}>${g}</svg>`;
}
const MQ = (sorte, k) => sorte === 'chien' ? chien(k) : tete((ANGLES.find(x => x[0] === k) || [0, 0, 0])[2]);
const IC_APP = '<svg class="pf-app" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="13.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
/* V104 F (Luc : l'idée de ChatGPT, des cartes illustrées, des pictogrammes) : trois pictogrammes redessinés en SVG (rien de repris) : un livre et sa loupe, une maison et son crayon, une boutique */
const PICTOS = {
  livre: '<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="52" r="38" fill="#dcebe4"/><path d="M14 18v8M10 22h8M100 14v10M95 19h10M18 74v7M14.5 77.5h7" stroke="#c99a3c" stroke-width="2.4" stroke-linecap="round"/><rect x="34" y="20" width="42" height="56" rx="4" fill="#f4efe2" stroke="#113e39" stroke-width="3"/><path d="M40 20v56" stroke="#113e39" stroke-width="3"/><path d="M48 32h20M48 40h20M48 48h12" stroke="#113e39" stroke-width="2.4" stroke-linecap="round"/><path d="M58 20v16l5-4 5 4V20" fill="#d9a441" stroke="#113e39" stroke-width="2.2" stroke-linejoin="round"/><circle cx="72" cy="58" r="13" fill="#eef6f2" stroke="#113e39" stroke-width="3.2"/><path d="M81.5 67.5l13 13" stroke="#113e39" stroke-width="5" stroke-linecap="round"/><path d="M82 68l12 12" stroke="#d9a441" stroke-width="2" stroke-linecap="round"/></svg>',
  maison: '<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="54" r="38" fill="#dcebe4"/><path d="M16 20v8M12 24h8M98 14v10M93 19h10M18 74v7M14.5 77.5h7" stroke="#c99a3c" stroke-width="2.4" stroke-linecap="round"/><path d="M26 50L58 24l32 26" fill="none" stroke="#113e39" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 52L58 23l34 29" fill="none" stroke="#096457" stroke-width="7" stroke-linejoin="round" opacity=".85"/><rect x="36" y="27" width="7" height="12" fill="#113e39"/><path d="M33 48v32h50V48" fill="#f4efe2" stroke="#113e39" stroke-width="3"/><path d="M52 80V64a6 6 0 0 1 12 0v16" fill="#fff" stroke="#113e39" stroke-width="2.6"/><rect x="38" y="56" width="9" height="9" fill="#fff" stroke="#113e39" stroke-width="2.4"/><circle cx="58" cy="44" r="3.6" fill="#d9a441" stroke="#113e39" stroke-width="2"/><path d="M96 34L74 74l-3 9 8-5 22-40z" fill="#d9a441" stroke="#113e39" stroke-width="2.6" stroke-linejoin="round"/><path d="M93 39l5 3" stroke="#113e39" stroke-width="2.4"/></svg>',
  boutique: '<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="56" r="38" fill="#dcebe4"/><path d="M14 22v8M10 26h8M104 14v10M99 19h10M16 74v7M12.5 77.5h7" stroke="#c99a3c" stroke-width="2.4" stroke-linecap="round"/><path d="M28 20h64" stroke="#113e39" stroke-width="3" stroke-linecap="round"/><path d="M26 22h68l4 14H22z" fill="#096457" stroke="#113e39" stroke-width="2.6" stroke-linejoin="round"/><path d="M39 22l-3 14M52 22l-1 14M65 22l1 14M78 22l3 14" stroke="#fff" stroke-width="5"/><path d="M22 36q5.5 7 11 0 5.5 7 11 0 5.5 7 11 0 5.5 7 11 0 5.5 7 11 0 5.5 7 11 0 5.5 7 11 0 5.5 7 11 0" fill="#d9a441" stroke="#113e39" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 42v40h64V42" fill="#f4efe2" stroke="#113e39" stroke-width="3"/><rect x="36" y="52" width="16" height="30" fill="#fff" stroke="#113e39" stroke-width="2.6"/><circle cx="48" cy="68" r="1.6" fill="#113e39"/><rect x="58" y="52" width="26" height="18" fill="#fff" stroke="#113e39" stroke-width="2.6"/><path d="M64 64l6-7M70 66l7-8" stroke="#113e39" stroke-width="2.2" stroke-linecap="round"/><path d="M24 82h72" stroke="#113e39" stroke-width="3" stroke-linecap="round"/></svg>'};
const BOUSSOLE = '<svg class="pf-logo" width="42" height="42" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 1v8m0 30v8M1 24h8m30 0h8"/><path d="M12 36l7-17 17-7-7 17z" fill="#087365"/><path d="M19 19l17-7-7 17z" fill="#efb34d"/><circle cx="24" cy="24" r="2" fill="white"/></svg>';

/* ---------- les réponses : sur ce téléphone (localStorage), les photos à part (IndexedDB) ; jamais envoyées sans qu'on le demande ---------- */
const K_REP = 'jeu-perso-reponses';
const lire = () => { try{ return JSON.parse(localStorage.getItem(K_REP) || '{}') || {}; }catch(e){ return {}; } };
const ecrireTout = R => { try{ localStorage.setItem(K_REP, JSON.stringify(R)); }catch(e){} };
const poser = (id, v) => { const R = lire(); R[id] = v; ecrireTout(R); if(id !== '_srv' && id !== '_envoye') planifierSauve(); };   // V109 : connecté, chaque réponse part aussi dans le compte (un brouillon, quelques secondes après)
/* V109 (Luc, 15/12, capture de sa tablette : connecté, « Mes jeux » disait « Aucun jeu actuellement » alors que son jeu en cours avait ses réponses, Jean, 46 ans).
   La cause : les réponses ne restaient que sur l'appareil où on les tapait ; le compte, sur le serveur, ne recevait rien avant « Envoyer mes réponses » (et, à la connexion,
   seulement si le compte venait d'être créé). Sur un autre appareil (ou reconnecté), « Mes jeux » ne trouvait donc rien. Maintenant, connecté, les réponses partent dans le compte
   (PUT /compte/concept, un brouillon sans date d'envoi, 2,5 s après la dernière) ; se connecter avec des réponses sur l'appareil et un compte vide les y met aussi */
let tSauve = 0;
function planifierSauve(){ if(!compte() || !CTX || CTX.edition) return; clearTimeout(tSauve); tSauve = setTimeout(() => { sauverBrouillon(); }, 2500); }
async function sauverBrouillon(){ clearTimeout(tSauve); const ctx = CTX; if(!ctx || ctx.edition || !compte() || !mesJeux(ctx.jeu).length) return false;
  await chargerPhotos(); const c = await concept(ctx.jeu), R = lire(); if(R._envoye) c.envoye = new Date(+R._envoye).toISOString(); else { delete c.envoye; c.brouillon = true; }
  const r = await api(ctx, '/compte/concept', 'PUT', c); if(r.ok && r.d && r.d.maj){ const R2 = lire(); R2._srv = r.d.maj; ecrireTout(R2); } return r.ok; }
// une réponse d'avant (une seule valeur) devient une liste, sans rien perdre (Luc : « les touches + »)
const liste = v => Array.isArray(v) ? v.map(x => typeof x === 'string' ? x : '').slice() : typeof v === 'string' && v ? [v] : [];
const fiches = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object').map(x => ({id: S(x.id) || nid(), nom: S(x.nom), ch: x.ch && typeof x.ch === 'object' ? x.ch : {}, ph: x.ph && typeof x.ph === 'object' ? x.ph : {}, phs: liste(x.phs), recu: x.recu ? 1 : undefined})) : [];
let nidN = 0; const nid = () => 'f' + Date.now().toString(36) + (nidN++).toString(36);
const PH = new Map();   // les photos chargées : clé → data URL
let base = null;
function idb(){ if(base) return base; base = new Promise(ok => { try{ const r = indexedDB.open('jeu-perso', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }catch(e){ ok(null); } }); return base; }
async function garderPhoto(v){ const k = 'idb:' + nid(); PH.set(k, v); const d = await idb(); if(d) try{ d.transaction('photos', 'readwrite').objectStore('photos').put(v, k); }catch(e){} return d ? k : v; }
async function chargerPhotos(){ const d = await idb(); if(!d) return; const R = lire(), cles = []; const voir = x => { if(typeof x === 'string' && x.startsWith('idb:') && !PH.has(x)) cles.push(x); else if(x && typeof x === 'object') Object.values(x).forEach(voir); };
  voir(R); if(!cles.length) return false;
  await Promise.all(cles.map(k => new Promise(ok => { try{ const q = d.transaction('photos').objectStore('photos').get(k); q.onsuccess = () => { if(q.result) PH.set(k, q.result); ok(); }; q.onerror = ok; }catch(e){ ok(); } })));
  return true; }
const srcPh = k => !k ? '' : k.startsWith('idb:') ? (PH.get(k) || '') : k;

/* ---------- le style proposé (celui de la maquette) : tout se change dans l'atelier ---------- */
const STYLE0 = {fond: 'papier', papier: '#fff7e8', encre: '#113e39', vert: '#096457', ombre: '#043e36', etiquette: '#925117', titres: 'georgia', texte: 'arial', photo: ''};
const TEXTES0 = {marque: 'Énigmaison',   // V104 F (Luc) : le nom de l'application, partout où le joueur le voit (un seul réglage : Le parcours ➜ L'en-tête)
  mjSansNom: 'Mon jeu en cours', mjEnCours: 'En cours de création', mjEnvoye: 'Envoyé : nous préparons votre jeu', mjReprendre: 'Reprendre', mjExemple: 'Les mystères de Mamie', mjAvance: '{n} étapes sur {t} remplies', mjPersos: 'Les personnages : {noms}', mjVoir: 'Mes réponses', mjEnvoyeLe: 'Envoyé le {date} : nous préparons votre jeu',
  mjFini: 'Prêt à jouer', mjJouer: 'Jouer', mjCreation: 'Création de jeu', mjNouveau: 'Commencer un nouveau jeu', mjAucunEnCours: 'Aucun jeu en cours de création.',   // V110 : « Mes jeux » (les jeux finalisés), « Création de jeu » (les jeux en cours)   // V108 : où en est le jeu, ses personnages, ses réponses
  emploi: 'Mode d’emploi', ia: 'Discuter avec l’IA', espace: 'Mon espace', etape: 'Étape {n} sur {t}', retour: '← Retour',
  emploiTitre: 'Mode d’emploi', emploiTexte: 'Réponds aux questions, page après page, et ajoute tes photos si tu en as. « + » ajoute une case. Rien ne part tant que tu n’envoies pas tes réponses.',
  iaTitre: 'Discuter avec l’IA', iaIntro: 'Je t’aide à imaginer ton jeu. Dis-moi pour qui tu le prépares, et à quelle occasion.', iaPh: 'Ta réponse…', iaEnvoyer: 'Envoyer', iaRemplir: 'Remplir les cases avec ces réponses ?', iaOui: 'Oui, remplir', iaNon: 'Non merci',
  iaAccueil: 'Pour qui et à quelle occasion prépares-tu ce jeu ?', iaCartes: 'Un anniversaire surprise pour ma fille\nUne enquête en famille à la maison\nUne chasse au trésor pour Noël', iaDicter: 'Dicter',   // V104 : la présentation façon ChatGPT
  espaceTitre: 'Mon espace', espaceTexte: 'Crée ton compte pour retrouver tes réponses, tes photos et ton carnet, et reprendre plus tard.', espaceCreer: 'Créer mon compte', espaceConnexion: 'Me reconnecter',
  email: 'Adresse e-mail', mdp: 'Mot de passe', confirmation: 'Confirmation du mot de passe', oubli: 'Mot de passe oublié ? (bientôt)', deconnexion: 'Me déconnecter',
  envoiTitre: 'Envoyer tes réponses', envoiTexte: 'Pour les retrouver plus tard, crée ton compte. Tu peux aussi les envoyer sans compte.', envoiSans: 'Envoyer sans compte', envoye: 'C’est envoyé ✓ Merci !',
  vide: '—', modifier: 'Modifier', synthese: 'Ce que l’IA a retenu', enregistre: '✓ Réponse enregistrée',
  connecte: ' ✓', moi: 'Connecté : {email}', attente: 'Un instant…', envoiEnCours: 'Envoi…', errConf: 'Les deux mots de passe ne sont pas les mêmes.', errServeur: 'Le serveur n’est pas joignable pour l’instant.',
  errReseau: 'Le réseau ne répond pas.', errTrop: 'Trop d’essais : réessaie dans {n} min.', errRefus: 'Le serveur a refusé ({code}).',
  demTouche: 'Demander les photos à quelqu’un', demTitre: 'Demander les photos à quelqu’un', demQuoi: 'Ce que vous demandez', demPerso: 'Personnage {n} : {nom}', demAnimal: 'L’animal : {nom}', demPiece: 'Pièce : {nom}', demCachette: 'Cachette : {nom}',
  demAutre: 'Autre', demAutrePh: 'Précisez ce que vous voulez…', demMsgLib: 'Merci de rédiger un texte qui sera adressé à votre ami', demMsgPh: 'Bonjour ! Peux-tu prendre ces photos pour le jeu que je prépare ? Merci !',
  demSms: 'Par texto', demMail: 'Par e-mail', demPartager: 'Partager', demCopier: 'Copier le lien', demSujet: 'Des photos pour mon jeu', demRien: 'Cochez au moins une chose à demander.', demPret: 'Le message est prêt ✓ Il ne reste qu’à l’envoyer.', demCopie: 'Le lien est copié ✓', demSmsTel: 'Ta messagerie s’ouvre avec le message : choisis à qui l’envoyer.', demSmsPc: 'Sur l’ordinateur, les textos ne partent pas : le lien est copié ✓ Colle-le dans un message, ou envoie-le par e-mail.', demMailOk: 'Ta messagerie devrait s’ouvrir avec le message. Si rien ne s’ouvre, le lien est copié ✓ : colle-le dans un e-mail.', demPartageOk: 'C’est envoyé ✓',
  demPerso0: 'Personnage {n}', demAnimal0: 'L’animal', demPiece0: 'Une pièce', demCachette0: 'Une cachette', amiEnvoyer: 'Envoyer les photos', amiValTitre: 'Validez-vous que vous retournez l’ensemble des informations au demandeur ?', amiOui: 'Oui', amiNon: 'Non', amiEnvoi: 'Envoi des photos… {n} sur {t}', amiFini: 'Ce lien n’est plus valable.',
  amiDeja: 'Les photos sont déjà envoyées. Merci !', amiCharge: 'Un instant…', amiAucune: 'Ajoutez au moins une photo.',
  recuTout: 'Toutes les photos que vous avez demandées ont été reçues.', recuPartie: 'Une partie des photos a été reçue', recuManque: 'Il manque encore :', recuRelancer: 'Redemander ce qui manque', recuFermer: 'Fermer', recuFiche: '✓ Photos de {nom} reçues', recuAutres: 'Les autres photos reçues',
  photoTitre: 'Ajouter une photo', photoPrendre: 'Prendre une photo', photoFichier: 'Choisir un fichier', photoCote: 'Changer de côté', photoAnnuler: 'Annuler', errAppareil: 'L’appareil photo ne s’ouvre pas ici. Tu peux choisir un fichier.',
  photoOk: 'OK', photoReprendre: 'Reprendre', photoTermine: 'Terminé', photoSupprimer: 'Supprimer', photoFermer: 'Fermer', photosTrop: '{n} photo(s) sans place : il n’y a plus de case vide ici.',   // V109 : plusieurs prises ; la photo en grand
  choixPhotos: 'Tes photos', choixVideos: 'Tes vidéos', choixValider: 'Valider', choixGarder: 'Garder', choixAnnuler: 'Annuler',   // V109 : notre fenêtre de choix (après celle du téléphone)   // V109 (Luc) : après chaque photo prise, « OK » (on la garde) ou « Reprendre » (on en refait une)
  iaHistoire: 'Échanger avec l’IA pour imaginer l’histoire', histoireIA: 'L’histoire imaginée avec l’IA', iaTaire: 'Couper la voix', iaEcoute: 'Je t’écoute…',   // V109 : la touche du carnet ; l'histoire gardée ; la conversation à la voix
  iaOuverture: 'J’ouvre la conversation. Voici ce que j’ai déjà rempli dans mon dossier : {reponses}\nNe me repose aucune question sur ce qui est déjà rempli. Commence par résumer en 2 ou 3 phrases ce que j’ai choisi, propose-moi une courte idée d’histoire tirée de ces réponses, puis demande-moi ce que je préfère : la rédiger moi-même, avoir d’autres idées d’histoire, ou intervenir sur celle-ci (changer un personnage, le ton, la fin…). Ensuite, ne pose des questions que sur ce qui manque, une à la fois.'};   // V103 (Luc) : la photo : l'appareil (avant ou arrière) ou un fichier   // V103 : plus aucun message écrit en dur
const norm = J => { const X = J && J.parcours && typeof J.parcours === 'object' ? J.parcours : {}; return {style: Object.assign({}, STYLE0, X.style || {}), textes: Object.assign({}, TEXTES0, X.textes || {})}; };
const FONTES = {georgia: 'Georgia,"Times New Roman",serif', arial: 'Arial,Helvetica,sans-serif', elegante: '"Cormorant Garamond",Georgia,serif', simple: 'Inter,system-ui,sans-serif', gravee: 'Cinzel,Georgia,serif',
  manuscrite: '"Dancing Script",cursive', machine: '"Special Elite","Courier New",monospace', gothique: 'UnifrakturMaguntia,Georgia,serif'};
const HEX = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '';

const CSS = `
.pmc-voile{position:fixed;inset:0;z-index:100000;background:rgba(10,14,12,.72);display:flex;align-items:center;justify-content:center;font:15px Arial,Helvetica,sans-serif}
.pmc-boite{background:#fff7e8;color:#113e39;border-radius:16px;width:min(94vw,760px);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.4)}
.pmc-t{margin:0;padding:14px 18px 6px;font:bold 20px Georgia,serif}
.pmc-grille{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:8px 14px}.pmc-grille::-webkit-scrollbar{display:none}
.pmc-c{position:relative;border-radius:12px;overflow:hidden;background:#1d2421;aspect-ratio:4/3;outline:2px solid transparent;outline-offset:-2px}
.pmc-c.pris{outline:3px solid #096457}
.pmc-c img,.pmc-c video{width:100%;height:100%;object-fit:cover;display:block}
.pmc-ok{position:absolute;top:6px;right:6px;width:28px;height:28px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.28);color:#fff;font:bold 15px/1 Arial,sans-serif;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pmc-ok::after{content:"✓";opacity:.55}.pmc-ok[aria-pressed="true"]{background:#096457;border-color:#096457}.pmc-ok[aria-pressed="true"]::after{opacity:1}
.pmc-lire{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font:18px/1 Arial,sans-serif;padding:0;cursor:pointer}
.pmc-c.lit .pmc-lire{opacity:.6}
.pmc-zoom{position:absolute;inset:22% 22%;border:0;background:transparent;cursor:zoom-in;padding:0}
.pmc-info{position:absolute;left:0;right:0;bottom:0;padding:3px 7px;background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff;font:11.5px Arial,sans-serif;white-space:normal;overflow-wrap:anywhere;pointer-events:none}
.pmc-bas{display:flex;justify-content:flex-end;gap:10px;padding:10px 14px 14px}
.pmc-bas button{padding:11px 20px;border-radius:12px;border:1.5px solid #096457;background:#fff7e8;color:#096457;font:600 15px Arial,sans-serif;cursor:pointer}.pmc-bas button:disabled{opacity:.45}
.pmc-grand{position:fixed;inset:0;z-index:2;background:rgba(0,0,0,.9);display:flex;align-items:center;justify-content:center;cursor:zoom-out}.pmc-grand img{max-width:96%;max-height:92%;object-fit:contain}
.pf-grand{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;box-sizing:border-box}
.pf-grand img{max-width:100%;min-height:0;flex:1;object-fit:contain}
.pf-grand-bas{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.pf-grand-bas button{padding:11px 18px;border-radius:12px;border:1.5px solid #096457;background:#fff7e8;color:#096457;font:600 15px Arial,sans-serif;cursor:pointer}
.pf-avis{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100001;margin:0;max-width:86vw;background:#113e39;color:#fff;border-radius:12px;padding:10px 16px;font:600 14.5px Arial,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3)}
.pf{--k:1;container-type:inline-size;position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;color:var(--pf-encre);font:17px/1.5 var(--pf-texte);background:var(--pf-papier) var(--pf-fond) center/100% 100%;text-shadow:none;z-index:5}
.pf::-webkit-scrollbar{display:none}
.pf.fond-page{background:transparent}
.pf-tete{display:flex;align-items:flex-start;justify-content:space-between;width:min(86%,1350px);margin:auto;padding:5vh 0 2vh}
.pf-marque{display:flex;align-items:center;gap:10px;font:bold 26px var(--pf-titres);letter-spacing:-1px}
.pf-tete{gap:14px}.pf-marque{flex:none}
.pf-liens{display:flex;gap:18px;align-items:flex-start;margin-right:7%;flex-wrap:wrap;justify-content:flex-end;min-width:0}
.pf-liens .pf-pile{display:flex;flex-direction:column;align-items:flex-start;gap:6px}   /* V103 (Luc) : l'une sous l'autre, le M aligné sur le D, sans se toucher */
.pf-tete .el.touche{line-height:1.25;min-height:0;align-items:center}.pf-tete .el.choisi,.pf-etz .el.choisi{outline-offset:1px}   /* V102 (Luc) : « Mode d'emploi » et « Discuter avec l'IA » alignés à gauche */
.pf .el.touche.pf-lien{background:none;border:0;box-shadow:none;padding:2px 0;color:var(--pf-encre);font:600 15px var(--pf-texte);cursor:pointer;min-height:0;text-decoration:none;border-radius:0;white-space:nowrap}   /* V103 : les touches de l'en-tête (Mode d'emploi…), de vraies touches de la page */
.pf .el.touche.pf-lien:hover{color:var(--pf-etiquette)}
.pf .el.touche.connecte::after{content:attr(data-coche)}
.pf [hidden]{display:none!important}
.pf-etape .pf-etz{display:flex;gap:14px;align-items:center;margin-left:auto}
.pf-col{max-width:620px;margin:0 auto 100px;padding:0 4%}
.pf.accueil .pf-col{max-width:min(86%,1350px);display:grid;grid-template-columns:42% 55%;gap:3%;align-items:center;min-height:62vh}
.pf-etape{display:flex;align-items:center;justify-content:space-between;margin-top:2vh}
.pf-etiq,.pf .el.texte.petit{font:bold 12px var(--pf-texte);letter-spacing:2px;text-transform:uppercase;color:var(--pf-etiquette)}
.pf-barre{height:5px;background:rgba(17,62,57,.16);border-radius:3px;margin:10px 0 0;overflow:hidden}.pf-barre i{display:block;height:100%;background:var(--pf-vert);border-radius:3px}
.pf .el{position:relative!important;left:auto!important;top:auto!important;width:auto!important;height:auto!important;min-height:0!important;transform:none;text-shadow:none!important;display:block;margin:18px 0 6px;z-index:auto!important}
.pf .el.choisi{outline:2px dashed #b87e32;outline-offset:4px}
.pf .el{translate:calc(var(--pfdx,0)*1cqw) calc(var(--pfdy,0)*1cqw)}   /* V103 (Luc : « tout doit se déplacer au pixel près ») : sa place libre (en % de la largeur), à partir de sa place proposée */
.pf .el.pf-l{width:calc(var(--pfl)*1cqw)!important;max-width:none;box-sizing:border-box;flex:0 0 auto!important}.pf .el.pf-h{height:calc(var(--pfh)*1cqw)!important;box-sizing:border-box}
.pf .el.texte.pf-h{height:auto!important;min-height:calc(var(--pfh)*1cqw)!important}.pf .el.touche.pf-l,.pf .el.touche.pf-h{justify-content:center;white-space:normal;text-align:center}   /* V105 : sa taille, réglée dans l'aperçu (le rond blanc) ou dans son dossier */
.pf .el.carte.pf-h>.pf-ec,.pf .el.mesjeux.pf-h>.pf-mj{height:100%;box-sizing:border-box}
.pf .el>.poignee,.pf .el>.cadenas{position:absolute}
.pf .el.pf-si-non{outline:1px dashed color-mix(in srgb,currentColor 55%,transparent);outline-offset:3px}   /* V105 (Luc : « délavé ») : dans l’atelier, une touche qui ne se voit qu’avec (ou sans) compte : seulement un pointillé, à sa vraie couleur */
.pf.accueil .pf-els .el.touche{margin:14px 14px 0 0}.pf.accueil .pf-els .el.touche.pf-lien-t{display:flex;width:max-content;margin-top:8px}   /* V103 : les touches de l'accueil, un peu d'air entre elles */   /* V103 : dans l'atelier, une touche qui ne se voit qu'avec (ou sans) compte */
.pf .el.texte.titre{font-family:var(--pf-titres);letter-spacing:-.04em;line-height:1.02;margin:22px 0}
.pf .el.texte.normal{color:var(--pf-doux)}
.pf .el.texte.normal.petit{font:bold 12px var(--pf-texte)!important;letter-spacing:2px;text-transform:uppercase;color:var(--pf-etiquette)}
.pf .el.texte.petit .contenu::before{content:"✦  "}
.pf .el.fiche>.contenu,.pf .el.recap>.contenu{display:none}
.pf.accueil .pf-els{grid-column:1;grid-row:1}.pf.accueil .pf-accueil-ph{grid-column:2;grid-row:1}
.pf .el.question,.pf .el.photo,.pf .el.fiche,.pf .el.recap{display:block;color:inherit}
.pf .el .contenu{display:block}
.pf .el.question>.contenu,.pf .el.photo>.contenu,.pf-dep b,.pf-lib{font-weight:600;display:block;margin:0 0 6px}
.pf textarea,.pf input.pf-court{display:block;width:100%;box-sizing:border-box;border:1px solid #aebfb4;background:rgba(255,254,249,.92);border-radius:12px;padding:14px;color:#163e38;font:16px/1.4 var(--pf-texte);resize:vertical;min-height:78px}
.pf input.pf-court{min-height:0;padding:11px 14px}
.pf textarea::placeholder,.pf input::placeholder{color:#667671}
.pf textarea:focus,.pf input:focus,.pf button:focus-visible{outline:3px solid #b87e32;outline-offset:3px}
.pf-rep{position:relative;margin:0 0 8px}
.pf-moins{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;border:0;background:transparent;color:#667671;font:16px/1 var(--pf-texte);cursor:pointer}
.pf-moins:hover{color:var(--pf-etiquette)}
.pf-dlg .fenp-boite.pf-defile{overflow-y:auto;overscroll-behavior:contain}   /* V107 : une fenêtre dont tout ne tient plus : elle défile */
.pf-sty{margin:6px 0 4px}   /* V107 : la planche des styles (CSS_PST) */
.pf-plus{display:inline-flex;align-items:center;gap:6px;margin:6px 0 2px;background:#ecebe7;border:1px solid #b9b6af;border-radius:10px;color:#46443f;font:600 17px/1 var(--pf-texte);cursor:pointer;padding:8px 14px;min-height:38px;box-shadow:none}
.pf-plus small{font:600 14.5px var(--pf-texte);margin-left:0}
.pf-plus:hover{background:#e3e1dc;color:#2f2e2b}   /* V109 (Luc : « une vraie touche […] GRISE ») : chaque « ＋ … » du parcours (personnage, animal, pièce, cachette, une case de plus) : une touche discrète, grise, coins arrondis */
.pf-phs{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
.pf-ph{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:118px;border:1px dashed #287265;border-radius:12px;background:rgba(255,254,249,.92);cursor:pointer;font:bold 14px var(--pf-texte);color:inherit;padding:10px 6px;text-align:center}
.pf-ph .mq{width:74px;height:74px}.pf-ph .pf-app{width:30px;height:30px}
.pf-ph span{font-weight:400;font-size:13px}
.pf-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:11px}
.pf-ph.pris .mq,.pf-ph.pris span,.pf-ph.pris .pf-app{visibility:hidden}
.pf-ph.plus-ph{border-style:dotted;opacity:.8;font-size:22px}
.pf-phw{position:relative;display:grid}.pf-phw:not(.a)>.pf-ph{min-height:118px}
.pf-phx{position:absolute;top:6px;right:6px;z-index:2;width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,254,249,.92);color:var(--pf-encre);font:600 17px/1 var(--pf-texte);cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)}
.pf-phx:hover{color:var(--pf-etiquette)}
.mq-tete,.mq-corps{fill:#f4eee0;stroke:#287265;stroke-width:1.6}.mq-oreille{fill:#efe6d2;stroke:#287265;stroke-width:1.4}.mq-oeil,.mq-nez-p{fill:#287265}
.mq-cheveux{fill:#d9cdb3;stroke:#287265;stroke-width:1.4}.mq-cou{fill:#f4eee0;stroke:#287265;stroke-width:1.5}.mq-collier{fill:none;stroke:#925117;stroke-width:2.4;stroke-linecap:round}
.mq-nez,.mq-dos,.mq-patte{fill:none;stroke:#287265;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pf-dep{border:1px solid #c9d3c7;border-radius:14px;background:rgba(255,254,249,.55);margin:0 0 12px;padding:0 14px}
.pf-dep>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:13px 0;font:bold 20px var(--pf-titres)}
.pf-dep>summary::-webkit-details-marker{display:none}
.pf-dep>summary::before{content:"›";display:inline-block;transition:transform .2s;color:var(--pf-vert)}
.pf-dep[open]>summary::before{transform:rotate(90deg)}
.pf-dep>summary .pf-moins{position:static;margin-left:auto}
.pf-dep .pf-corps{padding:0 0 14px}
.pf-duo{display:grid;grid-template-columns:1fr 110px;gap:12px}.pf-duo.egal{grid-template-columns:1fr 1fr}
.pf-champ{margin:0 0 12px}
.pf-note{font-size:14px;color:var(--pf-doux);margin:8px 0 0}
.pf-nomp{font:bold 20px var(--pf-titres);outline:none;border-bottom:1px dashed transparent;min-width:4ch}
.pf-nomp:empty::before{content:attr(data-ph);color:#8a9792}
.pf-nomp:focus{border-bottom-color:#b87e32}
.pf-nav{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:28px}
.pf-nav .pf-droite{display:flex;gap:12px;align-items:center;margin-left:auto}
.pf .el.touche{margin:0;display:inline-flex}
.pf .el.touche.pf-cta{background:var(--pf-vert);color:#fff;border-radius:14px;padding:17px 26px;align-items:center;justify-content:center;gap:24px;box-shadow:var(--pf-ombre) 0 4px 0;font:600 17px var(--pf-texte);border:0}
.pf .el.touche.pf-cta:hover{filter:brightness(.88)}
.pf .el.touche.pf-cta.fleche::after{content:"→";font:24px/1 var(--pf-texte)}
.pf .el.touche.pf-ret{background:var(--pf-papier,#fff7e8);color:var(--pf-vert);border:1.5px solid var(--pf-vert);border-radius:14px;padding:15px 22px;font:600 16px var(--pf-texte);box-shadow:none;align-items:center;justify-content:center;gap:18px}
.pf .el.touche.pf-ret:hover{background:color-mix(in srgb,var(--pf-vert) 7%,var(--pf-papier,#fff7e8))}
.pf .el.touche.pf-ret.fleche::after{content:"→";font:22px/1 var(--pf-texte)}   /* V109 (Luc : « toutes les touches devraient être sur le fond beige ») : le style de « Acheter un nouveau jeu » pour toutes (fond beige, bord et lettres verts) */
.pf .el.touche.pf-lien-t{background:none;border:0;box-shadow:none;padding:8px 0;font:600 16px var(--pf-texte);color:var(--pf-encre)}
.pf .el.touche.pf-lien-t:hover{color:var(--pf-etiquette)}
.pf .el.touche.pf-lien-t,.pf .el.touche.pf-lien{color:var(--pf-vert-t,var(--pf-encre))}.pf .el.touche.pf-flou{background:color-mix(in srgb,var(--pf-vert) 55%,transparent);backdrop-filter:blur(6px);box-shadow:none}
.pf-accueil-ph{margin:0;transform:rotate(2deg);padding:10px;background:#fffcf4;box-shadow:rgba(73,49,13,.19) 0 12px 32px,rgba(68,51,37,.125) 0 1px 5px;border-radius:6px;position:relative}
.pf-accueil-ph::before{content:"";position:absolute;top:-12px;left:36%;width:28%;height:34px;background:rgba(232,199,138,.8);transform:rotate(-7deg);clip-path:polygon(0 0,100% 0,98% 22%,100% 50%,98% 73%,100% 100%,0 100%,2% 74%,0 50%,2% 23%)}
.pf-accueil-ph img{display:block;width:100%;aspect-ratio:1.22/1;object-fit:cover;border-radius:3px}
.pf-rc h3{font:bold 26px var(--pf-titres);border-bottom:1px solid #bda87d;padding-bottom:8px;margin:34px 0 10px;display:flex;align-items:baseline;justify-content:space-between}
.pf-rc h3 span{flex:1;min-width:0}.pf-rc h3 button{flex:none;margin-left:12px;font:600 14px var(--pf-texte);background:none;border:0;color:inherit;cursor:pointer}
.pf-rc h3 button:hover{color:var(--pf-etiquette)}
.pf-rc b{display:block;font-weight:600;margin:18px 0 6px}
.pf-rc .pf-rep-t{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--pf-doux)}
.pf-vigs{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}
.pf-vigs figure{margin:0;width:74px;text-align:center;font-size:11px;color:var(--pf-doux)}
.pf-vigs img{width:74px;height:74px;object-fit:cover;border-radius:8px;display:block;border:1px solid #c9d3c7}
.pf-dlgs{position:fixed;inset:0;z-index:30;pointer-events:none}.pf-dlgs:empty{display:none}
.pf-dlg{position:absolute;inset:0;background:rgba(9,43,41,.667);pointer-events:auto}   /* V103 : une fenêtre du parcours : une petite page (moteur : dessinerFen), réglée dans l'atelier */
.pf-dlg .fenp-boite{box-shadow:0 18px 50px rgba(0,0,0,.35)}
@media (max-width:600px){.pf-dlg[data-pf="demande"]{background:transparent}.pf-dlg[data-pf="demande"] .fenp-boite{position:fixed!important;left:0!important;top:0!important;width:100%!important;height:100%!important;max-height:none!important;border-radius:0!important;overflow-y:auto!important;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch}}   /* V118.2 (Luc : « la fenêtre ne prend pas tout l'écran du téléphone alors qu'il devrait ») */
.el.pf-zf{overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:8px}.el.pf-zf::-webkit-scrollbar{display:none}
.el.pf-zf>.contenu,.pf-msgs p{margin:0;padding:10px 13px;border-radius:14px;max-width:88%;white-space:pre-wrap;background:rgba(9,100,87,.09);align-self:flex-start;box-sizing:border-box}
.pf-taire{display:none;position:absolute;right:6px;top:6px;width:30px;height:30px;border-radius:50%;border:1px solid #b9b6af;background:#ecebe7;color:#46443f;align-items:center;justify-content:center;padding:0;cursor:pointer;z-index:3}.pf-parle .pf-taire{display:inline-flex}   /* V109 : couper la voix de l'IA */
.pf-msgs{display:flex;flex-direction:column;gap:8px}.pf-msgs .moi{background:#f2e3c6;align-self:flex-end}
.el.pf-zs{border:1px solid #aebfb4;background:rgba(255,254,249,.92);border-radius:12px;box-sizing:border-box;padding:10px 12px;color:#667671}
.el.pf-zk>.contenu{display:none}.el.pf-zk .pf-cartes{display:grid;gap:8px;height:100%;align-content:start}.pf-carte{display:block;width:100%;text-align:left;padding:10px 14px;border:1px solid #aebfb4;border-radius:12px;background:rgba(255,254,249,.92);color:inherit;font:inherit;cursor:pointer}.pf-carte:hover{border-color:currentColor}   /* V104 : les cartes de suggestions */
.el.pf-zs.vif{padding:0}.el.pf-zs.vif>.contenu{display:none}
.el.pf-zs textarea{display:block;width:100%;height:100%;box-sizing:border-box;border:0;background:transparent;resize:none;font:inherit;color:#163e38;padding:10px 12px;min-height:0;outline:none}
.el.pf-zc{font-weight:600}
/* V104 (Luc : « Dicter et la flèche dans la case, comme ChatGPT ou Claude ») : une grande case aux coins arrondis ; « 🎙 Dicter » en pilule et la flèche ronde, dedans en bas à droite ;
   pendant la dictée : ✕ (annuler), la bande de la voix, ■ (arrêter), et le texte compris qui entre dans la case (en gris italique, ce qui est en cours) */
.el.pf-zs{border-radius:22px}.el.pf-zs textarea{padding:12px 16px calc(var(--k,1)*50px)}
.pf-dlg .el.r-dicter{border-radius:999px!important;white-space:nowrap}.pf-dlg .el.r-dicter>.contenu::before{content:"🎙 ";font-size:.95em}
.pf-dlg .el.r-envoyer{border-radius:50%!important;padding:0!important;width:auto!important;aspect-ratio:1/1}
.el.pf-zs.vif textarea:focus{outline:0}.el.pf-zs.vif:focus-within{border-color:#b87e32;box-shadow:0 0 0 2px rgba(184,126,50,.35)}
.pf-dlg.pf-dicte .el.r-dicter{visibility:hidden}
.pf-vif{position:absolute;left:16px;right:16px;bottom:calc(var(--k,1)*50px);margin:0;color:#7d8b86;font-style:italic;white-space:pre-wrap;pointer-events:none}.pf-vif:empty{display:none}
.pf-bande{position:absolute;left:8px;right:calc(14% + 8px);bottom:calc(var(--k,1)*7px);height:calc(var(--k,1)*36px);display:none;align-items:center;gap:8px}
.pf-dlg.pf-dicte .pf-bande{display:flex}
.pf-bande button{flex:none;width:calc(var(--k,1)*34px);height:calc(var(--k,1)*34px);border-radius:50%;border:1px solid #aebfb4;background:#fffef9;color:#163e38;font:600 15px Arial,sans-serif;cursor:pointer;display:grid;place-items:center;padding:0}
.pf-bande .pf-stop{background:#096457;color:#fff;border-color:#096457}
.pf-bande canvas{flex:1;min-width:0;height:calc(var(--k,1)*26px);color:#096457}
.pf-case-v,.el.pf-zc input{display:block;margin-top:4px;width:100%;box-sizing:border-box;height:calc(var(--k,1)*40px);border:1px solid #aebfb4;background:rgba(255,254,249,.92);border-radius:12px;padding:0 12px;font:400 15px Arial,Helvetica,sans-serif;color:#163e38}
.el.pf-zc input:focus,.el.pf-zs textarea:focus{outline:3px solid #b87e32;outline-offset:2px}
.el.pf-ze .pf-ex{opacity:.6;font-style:italic}
.el.touche[aria-pressed="false"]{opacity:.55}
/* V104 F : l'entrée (Bienvenue, ses cartes, Mes jeux) */
.pf.espace .pf-els>.el.touche{display:flex;width:max-content;max-width:100%;margin:14px auto 0}.pf.espace .pf-els>.el.texte:not(.titre){text-align:center}
.pf.large .pf-col{max-width:min(90%,1180px)}.pf.large .pf-els{display:flex;flex-wrap:wrap;justify-content:center;column-gap:24px}.pf.large .pf-els>.el{flex:1 1 100%}
.pf .el.carte{flex:1 1 0!important;min-width:240px;margin:18px 0 6px;cursor:pointer;outline:0}.pf .el.carte>.contenu{display:none}
.pf-ec{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;background:#fffdf7;border:1px solid #d9d3c3;border-radius:16px;padding:30px 24px 32px;box-shadow:0 10px 26px rgba(17,62,57,.10);transition:transform .18s,box-shadow .18s;height:100%;box-sizing:border-box}
.pf .el.carte:hover .pf-ec,.pf .el.carte:focus-visible .pf-ec{transform:translateY(-3px);box-shadow:0 16px 30px rgba(17,62,57,.16)}.pf .el.carte:focus-visible .pf-ec{outline:3px solid #b87e32;outline-offset:3px}
.pf .el.carte.plate{cursor:default}.pf .el.carte.plate .pf-ec{background:transparent;border:0;box-shadow:none;transform:none}
.pf-picto{display:block;width:120px;height:100px}.pf-picto svg{width:100%;height:100%}
.pf-ec-t{font:400 1.25em var(--pf-titres,Georgia,serif);color:var(--pf-encre,#113e39);letter-spacing:-.4px;line-height:1.15}.pf-ec-s{font:400 .68em/1.5 var(--pf-texte,Arial,sans-serif);color:var(--pf-doux,#4d6b66)}
.pf .el.texte.pf-regle{display:flex;align-items:center;justify-content:center;gap:12px;color:#c99a3c}.pf .el.texte.pf-regle::before,.pf .el.texte.pf-regle::after{content:'';width:64px;height:1.5px;background:#c99a3c}
.pf-mj{display:flex;flex-direction:column;gap:14px;margin:6px 0 14px}.pf-mj-c{display:flex;align-items:center;gap:16px;background:#fffdf7;border:1px solid #d9d3c3;border-radius:16px;padding:14px 18px;box-shadow:0 8px 20px rgba(17,62,57,.08)}
.pf-mj-c .pf-picto{width:64px;height:54px;flex:none}.pf-mj-x{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}.pf-mj-x b{font:400 1.2em var(--pf-titres,Georgia,serif);color:var(--pf-encre,#113e39)}.pf-mj-x small{font:400 .85em var(--pf-texte,Arial,sans-serif);color:var(--pf-etiquette,#925117)}
.pf-mj-ts .pf-mj-go{border:0;background:var(--pf-vert,#096457);color:#fff;border-radius:12px;padding:11px 16px;font:600 15px var(--pf-texte,Arial,sans-serif);cursor:pointer;flex:none}
.pf-mj-ts{display:flex;flex-direction:column;align-items:stretch;gap:6px;flex:none}.pf-mj-ts .pf-mj-voir{border:0;background:none;color:var(--pf-vert,#096457);font:600 13px var(--pf-texte,Arial,sans-serif);text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:2px 4px}   /* V108 : « Mes réponses », discret */
.pf-mj-x small.pf-mj-av,.pf-mj-x small.pf-mj-ps{opacity:.85}
.pf-mj-c.fenc{display:block;position:relative;padding:0;border:0;background:none;box-shadow:none;flex:none}.pf .pf-mj-c.fenc .el{position:absolute!important;margin:0!important;translate:none;box-sizing:border-box}.pf .pf-mj-c.fenc .el.touche{display:flex}body:not(.edition) .pf-mj-c .el.image.pf-mj-pic{visibility:visible;background:none}.pf .pf-mj-c.fenc .el.texte.titre{margin:0!important}.pf-mj-pic{position:absolute;inset:0;display:grid;place-items:center}.pf-mj-pic svg{width:100%;height:100%}   /* V110 : la carte d'un jeu, faite comme une fenêtre */
.pf-mj-rien{margin:4px 0;text-align:center;font:italic 15px var(--pf-texte,Arial,sans-serif);color:var(--pf-etiquette,#925117)}
.pf-mj-ts .pf-mj-go.contour{background:var(--pf-papier,#fff7e8);color:var(--pf-vert,#096457);box-shadow:inset 0 0 0 1.5px var(--pf-vert,#096457)}
.pf-c-sans{border-color:transparent!important;box-shadow:none!important}.pf-c-flou{backdrop-filter:blur(6px)}
@media (max-width:850px){.pf .el.carte{flex:1 1 100%!important;min-width:0;margin:10px 0 2px}.pf-ec{flex-direction:row;text-align:left;gap:14px;padding:14px 16px;display:grid;grid-template-columns:76px 1fr;grid-template-rows:auto auto;column-gap:14px;row-gap:4px}
  .pf-ec .pf-picto{width:76px;height:64px;grid-row:1/3}.pf-ec-t{align-self:end}.pf-ec-s{align-self:start}.pf .el.carte.plate .pf-ec{display:flex;flex-direction:column;text-align:center}.pf .el.carte.plate .pf-picto{width:110px;height:92px}.pf .el.carte.plate .pf-ec-t,.pf .el.carte.plate .pf-ec-s{align-self:center}
  .pf-mj-c:not(.fenc){flex-wrap:wrap}.pf-mj-ts .pf-mj-go{width:100%}.pf-mj-ts{width:100%}}
.pf-recu{margin:2px 0 10px;color:var(--pf-vert,#096457);font-weight:600;font-size:15px}   /* V104 E : demander les photos à quelqu'un */
.pf .el.touche.pf-dem-t{margin-top:4px}
.el.pf-zl{overflow-y:auto;scrollbar-width:none;padding:0}.el.pf-zl>.contenu{display:none}.pf-zl::-webkit-scrollbar{display:none}
.pf-dem{display:flex;flex-direction:column;gap:2px;font:15px/1.35 var(--pf-texte,Arial,sans-serif);color:var(--pf-encre,#113e39)}
.pf-coche{display:flex;align-items:center;gap:10px;padding:5px 2px;cursor:pointer;border-bottom:1px solid color-mix(in srgb,var(--pf-encre,#113e39) 12%,transparent)}
.pf-coche input{appearance:none;-webkit-appearance:none;width:20px;height:20px;flex:none;margin:0;border:1.5px solid var(--pf-encre,#113e39);border-radius:5px;background:#fffdf7;display:grid;place-items:center;cursor:pointer}
.pf-coche input:checked{background:var(--pf-vert,#096457);border-color:var(--pf-vert,#096457)}.pf-coche input:checked::after{content:'';width:5px;height:10px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}.pf-coche small{color:var(--pf-doux,#4d6b66)}
.pf-autre-t{font:15px var(--pf-texte,Arial,sans-serif);border:0;border-bottom:1.5px solid color-mix(in srgb,var(--pf-encre,#113e39) 30%,transparent);background:transparent;padding:6px 2px;margin:2px 0 0 29px;color:var(--pf-encre,#113e39);outline:none}
.el.pf-zs.pf-zm textarea{resize:none;padding:10px 14px}
.pf-manques{font:15px/1.4 var(--pf-texte,Arial,sans-serif)}.pf-manques p{margin:0 0 4px;padding-left:14px;position:relative}.pf-manques p::before{content:'•';position:absolute;left:0;color:var(--pf-etiquette,#925117)}
.pf-ami{display:flex;flex-direction:column;gap:12px}
.pf-ami-intro{font:20px/1.4 var(--pf-titres);margin:0}
.pf-ami-msg{margin:0;padding:12px 16px;border-left:3px solid var(--pf-vert,#096457);background:color-mix(in srgb,var(--pf-papier,#fff7e8) 70%,#fff);border-radius:0 10px 10px 0;font-style:italic;white-space:pre-wrap}
.pf-ami-it h3{font:bold 19px var(--pf-titres);margin:10px 0 8px}
.pf-ami-etat{font:18px var(--pf-titres);margin:20px 0}
@media (max-width:850px){
  .pf.accueil .pf-els .el.touche{margin-left:7px;margin-right:7px}.pf.accueil .pf-els .el.touche.pf-lien-t{margin-left:auto;margin-right:auto}
  /* V105 : au téléphone, les touches de l'accueil (sauf un lien, et sauf celles que Luc a lui-même élargies ou réduites) : toutes de la même largeur, centrées, l'une sous l'autre */
  .pf.accueil .pf-els .el.touche:not(.pf-lien-t):not(.pf-lien):not(.pf-l){display:flex!important;width:min(100%,320px)!important;box-sizing:border-box;margin-left:auto;margin-right:auto;justify-content:center;text-align:center}
  .pf{background-size:175% 100%}
  .pf-tete{padding:18px 0;width:89%}.pf-marque{font-size:22px;gap:6px}.pf-marque svg{width:33px}.pf-liens{margin:0;gap:12px}
  .pf.accueil .pf-col{display:flex;flex-direction:column-reverse;gap:30px;text-align:center;min-height:0;max-width:530px}
  .pf-accueil-ph{padding:6px;transform:rotate(1.6deg)}.pf-accueil-ph img{aspect-ratio:1.5/1}
  .pf-duo{grid-template-columns:1fr 90px}
}
@media (max-width:480px){
  .pf-marque{font-size:19px;letter-spacing:-.5px}.pf-marque svg{width:28px;height:28px}.pf-liens{gap:8px}
  .pf-phs{grid-template-columns:repeat(2,1fr)}
}`;
function style(){ if(document.getElementById('pf-css')) return; const s = document.createElement('style'); s.id = 'pf-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ---------- une question (son « + ») ---------- */
function rendreQuestion(n, el, ctx){
  const box = n.querySelector(':scope > .pf-reps') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-reps'}));
  const r = el.rep || {}, L = liste(lire()[el.id]), vals = ctx.edition ? [''] : (L.length ? L : ['']);
  box.innerHTML = vals.map((v, i) => `<div class="pf-rep"><textarea class="q-champ" rows="${r.lignes === 1 ? 1 : 3}" data-i="${i}" placeholder="${esc(r.ph || '')}" aria-label="${esc(el.texte || 'Ta réponse')}"${ctx.edition ? ' readonly tabindex="-1"' : ''}>${esc(v)}</textarea>`
    + (el.plus !== false && (i > 0 || vals.length > 1 || S(v).trim()) ? `<button type="button" class="pf-moins" data-moins="${i}" aria-label="${vals.length > 1 ? 'Retirer cette case' : 'Vider cette case'}" title="${vals.length > 1 ? 'Retirer cette case' : 'Vider cette case'}">×</button>` : '') + '</div>').join('')   // V102 (Luc) : la 1re case a aussi sa croix (seule, elle la vide)
    + (el.plus !== false ? `<button type="button" class="pf-plus" data-plus aria-label="Ajouter une case" title="Ajouter une case">＋</button>` : '');
  const fond = r.fond === 'transparent' ? 'transparent' : HEX(r.fond), bord = r.contour === '' ? '0' : HEX(r.contour) ? '1px solid ' + r.contour : '';
  box.querySelectorAll('textarea').forEach(t => { if(fond) t.style.background = fond; if(bord) t.style.border = bord; if(r.forme) t.style.borderRadius = r.forme === 'carre' ? '0' : r.forme === 'pilule' ? '40px' : '12px'; });
  if(ctx.edition) return;
  const garder = () => { const v = [...box.querySelectorAll('textarea')].map(t => t.value); poser(el.id, el.plus === false ? v[0] : v); };
  box.oninput = ev => { if(!ev.target.matches('textarea')) return; garder(); const der = box.querySelector('.pf-rep:last-of-type textarea'), p = box.querySelector('.pf-plus');
    if(el.plus !== false && der && der.value.trim() && !box.querySelector('.pf-rep:last-of-type .pf-moins')){ const k = box.querySelectorAll('.pf-rep').length;   /* V103 (Luc : « la page clignote et saute plus haut ») : la croix s'ajoute, rien ne se redessine */
      der.parentNode.insertAdjacentHTML('beforeend', `<button type="button" class="pf-moins" data-moins="${k - 1}" aria-label="${k > 1 ? 'Retirer cette case' : 'Vider cette case'}" title="${k > 1 ? 'Retirer cette case' : 'Vider cette case'}">×</button>`); } };
  box.onclick = ev => { const b = ev.target.closest('button'); if(!b) return; ev.stopPropagation();
    const v = [...box.querySelectorAll('textarea')].map(t => t.value);
    if(b.hasAttribute('data-plus')) v.push(''); else if(b.dataset.moins){ v.splice(+b.dataset.moins, 1); if(!v.length) v.push(''); }
    poser(el.id, v); rendreQuestion(n, el, ctx); if(b.hasAttribute('data-plus')){ const t = [...box.querySelectorAll('textarea')].pop(); if(t) t.focus(); } };
}
/* ---------- une demande photo (son mannequin, son « + ») ---------- */
const phX = (k, pris) => pris ? `<button type="button" class="pf-phx" data-phx="${esc(k)}" aria-label="Supprimer cette photo" title="Supprimer">×</button>` : '';   // V103 : « Supprimer », toujours visible (aussi sur téléphone)
const caseL = (k, lib, sorte, mq, pris) => `<span class="pf-phw">${casePh(k, lib, sorte, mq, pris)}${phX(k, pris)}</span>`;   // V102 (Luc) : chaque photo d'une liste a sa croix
function casePh(k, lib, sorte, mq, pris){ return `<button type="button" class="pf-ph${pris ? ' pris' : ''}" data-ph="${esc(k)}" title="${esc(pris ? 'Changer la photo' : 'Ajouter une photo')}">`
  + (mq ? MQ(sorte, mq) : IC_APP) + (lib ? `<b>${esc(lib)}</b>` : '') + `<span>${pris ? '' : 'Ajouter une photo'}</span>${pris ? `<img src="${esc(srcPh(pris))}" alt="">` : ''}</button>`; }
function rendrePhoto(n, el, ctx){
  const box = n.querySelector(':scope > .pf-phs') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-phs'}));
  const L = ctx.edition ? [] : liste(lire()[el.id]), mq = /^mq-/.test(el.guide || '') ? el.guide.slice(3) : '';
  const sorte = mq.startsWith('chien') ? 'chien' : 'tete', mq2 = mq.replace(/^chien-/, ''), Lp = L.filter(Boolean);
  box.innerHTML = el.plus === false ? casePh('0', el.theme || '', sorte, mq2, L[0])   // une seule photo : une case
    : Lp.map((v, i) => caseL(String(i), i ? '' : (el.theme || ''), sorte, mq2, v)).join('') + casePh('+', Lp.length ? '' : (el.theme || ''), sorte, mq2, '');   // V102 (Luc : « dès qu'une photo est mise, une nouvelle case Ajouter une photo apparaît toujours à côté »)
  if(ctx.edition) return;
  box.onclick = async ev => { const x = ev.target.closest('[data-phx]'); if(x){ ev.stopPropagation(); const cur = liste(lire()[el.id]).filter(Boolean); cur.splice(+x.dataset.phx, 1); poser(el.id, cur); rendrePhoto(n, el, ctx); return; }
    const b = ev.target.closest('[data-ph]'); if(!b) return; ev.stopPropagation();
    const prise = async seule => { const V = listePh(await prendre({guide: el.guide, aide: el.aide || el.theme || '', plusieurs: !seule && el.plus !== false}, ctx)); if(!V.length) return;   // V109 : plusieurs photos d'un coup
      const cur = liste(lire()[el.id]).filter(Boolean), i0 = b.dataset.ph === '+' ? cur.length : +b.dataset.ph; let trop = 0;
      for(let q = 0; q < V.length; q++){ if(el.plus === false && q > 0){ trop++; continue; } cur[q ? cur.length : i0] = await garderPhoto(V[q]); }
      poser(el.id, cur.filter(Boolean)); rendrePhoto(n, el, ctx); if(trop) avisPf(norm(ctx.jeu).textes.photosTrop.replace('{n}', trop)); };
    if(b.classList.contains('pris')){ const im = b.querySelector('img'), x = b.parentNode.querySelector('[data-phx]'); voirPh(im ? im.src : '', {de: b, T: norm(ctx.jeu).textes, reprendre: () => prise(true), supprimer: () => { if(x) x.click(); else { poser(el.id, []); rendrePhoto(n, el, ctx); } }}); return; }   // V109 : en grand, Reprendre, Supprimer
    prise(false); };
}
/* ---------- une fiche dépliable : les personnages, l'animal, les pièces, les cachettes ---------- */
const libChamp = (el, c) => { const o = (el.champs || {})[c[0]] || {}; return [S(o.lib) || c[1], o.ph == null ? c[2] : S(o.ph)]; };
function rendreFiche(n, el, ctx){
  const F = FICHES[el.sorte] || FICHES.personnage, box = n.querySelector(':scope > .pf-fiche') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-fiche'}));
  let L = ctx.edition ? [] : fiches(lire()[el.id]);
  if(F.depart && !L.length && !lire()['_dep_' + el.id]) L = F.depart.map(nom => ({id: nid(), nom, ch: {}, ph: {}, phs: []}));
  if(!L.length) L = [{id: 'f0', nom: '', ch: {}, ph: {}, phs: []}];
  const nomF = S(el.texte) || F.nom, plein = f => !!(S(f.nom).trim() && !F.depart) || Object.values(f.ch).some(v => S(v).trim()) || Object.values(f.ph).some(Boolean) || f.phs.some(Boolean);
  const ouvert = n._ouvert || (n._ouvert = new Set(F.plie && !L.some(plein) ? [] : [L[0] && L[0].id]));   // V109 (Luc) : « Votre animal » plié au départ (tant qu'il n'est pas rempli)
  const plusF = () => `<button type="button" class="pf-plus" data-plusf>＋<small>${esc(S(el.ajout) || (F.nomme || F.liste ? F.ajout : F.ajout + ' ' + (L.length + 1)))}</small></button>`;
  box.innerHTML = L.map((f, i) => {
    const titre = F.nomme ? `<span class="pf-nomp" contenteditable="${ctx.edition ? 'false' : 'plaintext-only'}" data-nom="${i}" data-ph="${esc(F.phNom)}" spellcheck="true">${esc(f.nom)}</span>`
      : `<span>${esc(nomF + ' ' + (i + 1))}${f.ch.prenom || f.ch.nom ? ' · ' + esc(f.ch.prenom || f.ch.nom) : ''}</span>`;
    let h = `<details class="pf-dep" data-i="${i}"${ctx.edition || ouvert.has(f.id) || F.nomme ? ' open' : ''}><summary>${titre}${i > 0 || L.length > 1 ? `<button type="button" class="pf-moins" data-moins="${i}" aria-label="Retirer" title="Retirer">×</button>` : ''}</summary><div class="pf-corps">`;
    if(f.recu) h += `<p class="pf-recu">${esc(norm(ctx.jeu).textes.recuFiche.replace('{nom}', S(f.ch.prenom) || S(f.nom) || S(f.ch.nom) || nomF + ' ' + (i + 1)))}</p>`;   // V104 E : les photos venues d'un ami
    const C = F.champs || [], courts = C.filter(c => c[3]), longs = C.filter(c => !c[3]);
    const champ = c => { const [lib, ph] = libChamp(el, c); return `<div class="pf-champ"><span class="pf-lib">${esc(lib)}</span>` + (c[3] ? `<input class="pf-court" data-ch="${c[0]}" data-i="${i}" value="${esc(f.ch[c[0]] || '')}" placeholder="${esc(ph)}"${ctx.edition ? ' readonly tabindex="-1"' : ''}>`
      : `<textarea data-ch="${c[0]}" data-i="${i}" rows="3" placeholder="${esc(ph)}"${ctx.edition ? ' readonly tabindex="-1"' : ''}>${esc(f.ch[c[0]] || '')}</textarea>`) + '</div>'; };
    if(courts.length === 2) h += `<div class="pf-duo${F.chien ? ' egal' : ''}">${courts.map(champ).join('')}</div>`; else h += courts.map(champ).join('');
    h += longs.map(champ).join('');
    if(F.angles){ h += `<span class="pf-lib">${esc(S((el.champs || {}).photos && el.champs.photos.lib) || F.libPhotos)}</span><div class="pf-phs">` + F.angles.map(a => f.ph[a[0]] ? `<span class="pf-phw a">${casePh(i + ':' + a[0], a[1], F.chien ? 'chien' : 'tete', a[0], f.ph[a[0]])}${phX(i + ':' + a[0], f.ph[a[0]])}</span>` : casePh(i + ':' + a[0], a[1], F.chien ? 'chien' : 'tete', a[0], '')).join('') + '</div>';
      if(F.note) h += `<p class="pf-note">${esc(S(el.note) || F.note)}</p>`; }
    if(F.liste){ const P = f.phs.filter(Boolean); h += '<div class="pf-phs">' + P.map((v, k) => caseL(i + ':#' + k, '', 'tete', '', v)).join('') + casePh(i + ':#+', '', 'tete', '', '') + '</div>'; }   // V102 (Luc) : toujours une case de plus, chaque photo a sa croix
    return h + '</div></details>'; }).join('')
    + ((F.maxi && L.length >= F.maxi) || (!F.nomme && !ctx.edition && !plein(L[L.length - 1])) ? '' : plusF());
  if(ctx.edition) return;
  const garder = () => { poser(el.id, L); if(F.depart) poser('_dep_' + el.id, 1); };
  box.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { const f = L[+d.dataset.i]; if(f){ if(d.open) ouvert.add(f.id); else ouvert.delete(f.id); } }));
  box.oninput = ev => { const t = ev.target, f = L[+t.dataset.i]; if(!f) return;
    if(t.dataset.ch){ f.ch[t.dataset.ch] = t.value; garder(); if(!box.querySelector('[data-plusf]') && plein(L[L.length - 1]) && !(F.maxi && L.length >= F.maxi)) box.insertAdjacentHTML('beforeend', plusF()); } };   // V103 : sans redessiner (ni clignoter, ni sauter)
  box.addEventListener('focusout', ev => { const t = ev.target; if(t.dataset && t.dataset.nom != null){ const f = L[+t.dataset.nom]; if(f){ f.nom = t.textContent.trim(); garder(); } } });
  box.onclick = async ev => { const b = ev.target.closest('button'); if(!b) return;
    if(b.closest('summary')) ev.preventDefault(); ev.stopPropagation();
    if(b.hasAttribute('data-plusf')){ const f = {id: nid(), nom: '', ch: {}, ph: {}, phs: []}; L.push(f); ouvert.add(f.id); garder(); rendreFiche(n, el, ctx);
      const x = box.querySelector(`details[data-i="${L.length - 1}"] input, details[data-i="${L.length - 1}"] [contenteditable="plaintext-only"], details[data-i="${L.length - 1}"] textarea`); if(x) x.focus(); return; }
    if(b.dataset.moins){ L.splice(+b.dataset.moins, 1); garder(); rendreFiche(n, el, ctx); return; }
    if(b.dataset.phx){ const [i, k] = b.dataset.phx.split(':'), f = L[+i]; if(f && k[0] === '#'){ f.phs = f.phs.filter(Boolean); f.phs.splice(+k.slice(1), 1); garder(); rendreFiche(n, el, ctx); }
      else if(f && f.ph[k]){ delete f.ph[k]; garder(); rendreFiche(n, el, ctx); } return; }   // V103 (Luc) : un angle (les 8 d'un personnage, les 3 de l'animal) s'enlève aussi
    if(b.dataset.ph){ const [i, k] = b.dataset.ph.split(':'), f = L[+i]; if(!f) return;
      const prise = async seule => { const a = (F.angles || []).find(x => x[0] === k), V = listePh(await prendre({guide: F.angles && !F.chien ? 'visage' : '', aide: a ? a[1] : (f.nom || f.ch.nom || ''), plusieurs: !seule}, ctx)); if(!V.length) return;   // V103 (Luc) : le mannequin pour les personnages seulement (rien pour les pièces, les cachettes)
        /* V109 (Luc) : plusieurs photos : la 1re dans la case touchée, les suivantes dans les angles vides, dans l'ordre (un personnage, l'animal) ou à la suite (une pièce, une cachette) */
        let trop = 0; const vides = F.angles ? F.angles.map(x => x[0]).filter(x => x !== k && !f.ph[x]) : [];
        for(let q = 0; q < V.length; q++){ const cle = await garderPhoto(V[q]);
          if(k[0] === '#'){ f.phs = f.phs.filter(Boolean); const j = q === 0 && k !== '#+' ? +k.slice(1) : f.phs.length; f.phs[j] = cle; }
          else if(q === 0) f.ph[k] = cle; else if(vides.length) f.ph[vides.shift()] = cle; else trop++; }
        garder(); rendreFiche(n, el, ctx); if(trop) avisPf(norm(ctx.jeu).textes.photosTrop.replace('{n}', trop)); };
      if(b.classList.contains('pris')){ const im = b.querySelector('img'), x = b.parentNode.querySelector('[data-phx]'); voirPh(im ? im.src : '', {de: b, T: norm(ctx.jeu).textes, reprendre: () => prise(true), supprimer: () => { if(x) x.click(); }}); return; }   // V109 : en grand, Reprendre, Supprimer
      prise(false); } };
}
/* ---------- les réponses, rangées par la liste unique (pour le carnet, l'IA, l'envoi, l'atelier) ---------- */
function reponses(J, avecPhotos){
  const R = lire(), o = {}, ph = avecPhotos ? srcPh : k => k ? '[photo]' : '';
  (J && J.pages || []).forEach(p => (p.elements || []).forEach(e => {
    const cle = e.cle || ''; if(!cle) return;
    if(e.type === 'styles'){ const id = styleChoisi(e, R), x = stylesDe(e).find(y => y.id === id); if(x){ o[cle] = [x.nom]; o.styleId = x.id; o.styleImages = S(x.flow); } }   // V107 : le style des images
    else if(e.type === 'question') o[cle] = liste(R[e.id]).filter(v => v.trim());
    else if(e.type === 'photo') o[cle] = liste(R[e.id]).filter(Boolean).map(ph);
    else if(e.type === 'fiche'){ const F = FICHES[e.sorte] || {}; let L = fiches(R[e.id]); if(F.depart && !L.length && !R['_dep_' + e.id]) L = F.depart.map(nom => ({nom, ch: {}, ph: {}, phs: []}));
      o[cle] = L.map(f => { const x = Object.assign({}, f.ch); if(F.nomme || f.nom) x.nom = x.nom || f.nom; const P = {}; Object.keys(f.ph).forEach(k => { if(f.ph[k]) P[k] = ph(f.ph[k]); });
        if(Object.keys(P).length) x.photos = P; const Ls = f.phs.filter(Boolean).map(ph); if(Ls.length) x.photos = Ls; return x; })
        .filter(x => Object.keys(x).some(k => k === 'photos' || S(x[k]).trim()) && !(F.depart && Object.keys(x).length === 1 && x.nom && F.depart.includes(x.nom) && !x.photos)); }
  }));
  if(R._synthese && typeof R._synthese === 'object') o.synthese = R._synthese;
  { const oc = liste(R._occasion).filter(x => S(x).trim()); if(oc.length && !(o.occasion || []).length) o.occasion = oc; }   // V117
  if(S(R._histoire).trim()) o.histoire = R._histoire.trim();   // V109 : l'histoire imaginée avec l'IA
  return o;
}
/* ---------- le carnet d'enquête (le récapitulatif) ---------- */
function rendreRecap(n, el, ctx){
  const T = norm(ctx.jeu).textes, R = ctx.edition ? {} : lire(), box = n.querySelector(':scope > .pf-rc') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-rc'}));
  const vide = `<div class="pf-rep-t">${esc(T.vide)}</div>`, vigs = L => L.length ? '<div class="pf-vigs">' + L.map(([src, lib]) => `<figure><img src="${esc(src)}" alt="">${lib ? esc(lib) : ''}</figure>`).join('') + '</div>' : '';
  let h = '';
  (ctx.pages || []).filter(etapeDe).forEach(p => {
    const t = (p.elements || []).find(e => e.type === 'texte' && e.style === 'titre');
    let b = `<h3><span>${esc(t ? t.texte : p.nom)}</span><button type="button" data-modif="${esc(p.id)}">${esc(T.modifier)}</button></h3>`;
    (p.elements || []).forEach(e => {
      if(e.type === 'styles'){ const x = stylesDe(e).find(y => y.id === styleChoisi(e, R)); b += `<b>${esc(e.texte || 'Le style des images')}</b>` + (x ? `<div class="pf-rep-t">${esc(x.nom)}</div>` : vide); }   // V107
      if(e.type === 'question'){ const L = liste(R[e.id]).filter(v => v.trim()); b += `<b>${esc(e.texte)}</b>` + (L.length ? L.map(v => `<div class="pf-rep-t">${esc(v)}</div>`).join('') : vide); }
      else if(e.type === 'photo'){ const L = liste(R[e.id]).filter(Boolean); b += `<b>${esc(e.theme || e.texte)}</b>` + (L.length ? vigs(L.map(k => [srcPh(k), ''])) : vide); }
      else if(e.type === 'fiche'){ const F = FICHES[e.sorte] || FICHES.personnage; let L = fiches(R[e.id]); if(F.depart && !L.length) L = F.depart.map(nom => ({nom, ch: {}, ph: {}, phs: []}));
        if(!L.length) b += `<b>${esc(S(e.texte) || F.nom)}</b>` + vide;
        L.forEach((f, i) => { b += `<b>${esc(F.nomme ? (f.nom || F.nom) : (S(e.texte) || F.nom) + ' ' + (i + 1))}</b>`;
          const C = (F.champs || []).filter(c => S(f.ch[c[0]]).trim()); b += C.length ? C.map(c => `<div class="pf-rep-t">${esc(libChamp(e, c)[0])} : ${esc(f.ch[c[0]])}</div>`).join('') : (F.liste && f.phs.some(Boolean) ? '' : vide);
          if(F.angles) b += vigs(F.angles.filter(a => f.ph[a[0]]).map(a => [srcPh(f.ph[a[0]]), a[1]]));
          if(F.liste) b += vigs(f.phs.filter(Boolean).map(k => [srcPh(k), ''])); }); }
    });
    h += b; });
  const sy = R._synthese;
  if(sy && typeof sy === 'object'){ h += `<h3><span>${esc(T.synthese)}</span></h3>`;
    [['concept', 'Le concept'], ['histoire', 'L’histoire']].forEach(([k, l]) => { if(S(sy[k]).trim()) h += `<b>${l}</b><div class="pf-rep-t">${esc(sy[k])}</div>`; });
    if(Array.isArray(sy.personnages) && sy.personnages.length) h += '<b>Les personnages</b>' + sy.personnages.map(x => `<div class="pf-rep-t">${esc(typeof x === 'string' ? x : [x.nom, x.role || x.description].filter(Boolean).join(' : '))}</div>`).join('');
    if(Array.isArray(sy.enigmes) && sy.enigmes.length) h += '<b>Les énigmes proposées</b>' + sy.enigmes.map(x => `<div class="pf-rep-t">${esc(typeof x === 'string' ? x : [x.titre || x.nom, x.principe || x.description].filter(Boolean).join(' : '))}</div>`).join(''); }
  if(S(R._histoire).trim()) h += `<h3><span>${esc(T.histoireIA)}</span></h3><div class="pf-rep-t pf-histoire">${esc(R._histoire)}</div>`;   // V109 : reprise dans le carnet
  const PA = liste(R._photosAmi).filter(Boolean); if(PA.length) h += `<h3><span>${esc(T.recuAutres || 'Les autres photos reçues')}</span></h3>` + vigs(PA.map(k => [srcPh(k), '']));   // V104 E : « Autre »
  box.innerHTML = h;
  box.onclick = ev => { const b = ev.target.closest('[data-modif]'); if(!b || ctx.edition) return; ev.stopPropagation(); ctx.aller(b.dataset.modif); };
}
const etapeDe = p => !p.cote && !p.hors && (p.elements || []).some(e => e.type === 'question' || e.type === 'photo' || e.type === 'fiche' || e.type === 'styles');   // V107 : « Le style des images »

/* ---------- la page : l'en-tête (la boussole et son nom, puis ses touches : « Mode d'emploi », « Discuter avec l'IA », « Mon espace »), l'étape (et sa touche « ← Retour »),
   les éléments en colonne, les touches en bas. V103 (Luc, 13/12 : « Encore une fois ») : plus aucune touche écrite par le moteur : ce sont toutes des touches de la page
   (l'onglet Touches de l'atelier), chacune à sa place (el.zone : tete, etape, page, bas), qui se déplacent, changent de police, de cadre, d'image ---------- */
const NAV = {precedente: 'pf-lien-t', mesjeux: 'pf-ret fleche', creerJeu: 'pf-ret fleche', acheter: 'pf-ret', suivant: 'pf-ret fleche', demarrer: 'pf-ret fleche', retour: 'pf-ret', passer: 'pf-lien-t', telecharger: 'pf-ret', envoyer: 'pf-ret fleche', accueil: 'pf-ret', emploi: 'pf-lien-t', ia: 'pf-lien-t', espace: 'pf-lien-t', identifier: 'pf-ret', inscrire: 'pf-ret fleche', reprendre: 'pf-ret fleche', sanscompte: 'pf-lien-t', photosAmi: 'pf-ret pf-dem-t', amiEnvoyer: 'pf-ret fleche', iaHistoire: 'pf-ret'};
/* V109 (Luc, 15/12 : « toutes les touches devraient être sur le fond beige ») : le style proposé de chaque touche du parcours (Continuer, Retour, Créer un nouveau jeu, Reprendre…) est celui de
   « Acheter un nouveau jeu » : Contour, fond beige, bord et lettres verts. Luc le change toujours sur chaque touche (Son allure : Pleine, Contour, Sans cadre ; sa couleur) */
/* V105 (Luc : « des touches vertes et des touches beige : où se choisit la couleur ? ») : une touche du parcours a un style proposé d'après ce qu'elle fait (la touche principale :
   Pleine, verte ; une touche secondaire (Retour, S'identifier) : Contour ; un lien (en-tête, Passer) : Sans cadre). Luc le change sur chaque touche (el.style, el.couleur) */
const STYLES_PF = {plein: 'pf-cta', contour: 'pf-ret', sans: 'pf-lien-t', flou: 'pf-cta pf-flou'};
const clsDefaut = (el, z) => z === 'tete' || z === 'etape' ? 'pf-lien' : NAV[el.fonction && el.fonction.type] || 'pf-cta';
function clsTouche(el, z){ const d = clsDefaut(el, z), st = STYLES_PF[el.style]; if(!st) return d; return st + ((el.style === 'plein' || el.style === 'contour') && / fleche/.test(d) ? ' fleche' : ''); }
function styleTouche(el, acc){ if(STYLES_PF[el.style]) return el.style; const d = clsDefaut(el, zoneDe(el, acc)); return /pf-ret/.test(d) ? 'contour' : /pf-lien/.test(d) ? 'sans' : 'plein'; }
const ZONES = [['tete', 'En haut (l’en-tête)'], ['etape', 'À côté de l’étape'], ['page', 'Dans la page'], ['bas', 'En bas (avec « Suivant »)']];   // V103 : une place proposée ; de là, elle se glisse où l’on veut
const SI = [['', 'Toujours'], ['sans', 'Sans compte'], ['connecte', 'Une fois connecté']];   // V103 : l'accueil : « S'identifier » sans compte, « Reprendre mon jeu » une fois connecté
const siVu = el => !el.si || (el.si === 'connecte') === !!compte();
const FDLG = ['emploi', 'ia', 'espace'];   // les fonctions qui ouvrent une fenêtre
const zoneDe = (el, acc) => ZONES.some(z => z[0] === el.zone) ? el.zone : el.type === 'touche' && el.fonction && NAV[el.fonction.type] && !FDLG.includes(el.fonction.type) && !acc && !el.dansPage ? 'bas' : 'page';
let PHOTO = null, dlg = '', MODE = 'creer', APRES = '', DIA = {fil: [], attente: false, propose: null};   // V103 : l'onglet de Mon espace ; APRES : d'où l'on vient (l'accueil : à l'étape 1 une fois connecté)
function rendre(scene, ctx){
  style(); const J = ctx.jeu, {style: ST, textes: T} = norm(J), p = ctx.p;
  let pf = scene.querySelector(':scope > .pf');
  if(!pf){ pf = document.createElement('div'); pf.className = 'pf'; scene.appendChild(pf);
    pf.innerHTML = '<header class="pf-tete"></header><main class="pf-col"><div class="pf-haut"></div><div class="pf-els"></div><div class="pf-nav"><span class="pf-gauche"></span><span class="pf-droite"></span></div></main>'; }
  const garde = pf.scrollTop;   // V103 (Luc : « la page saute plus haut ») : redessinée (une fenêtre qui s'ouvre, une case qui change), elle reste où elle était
  const s = pf.style, fondP = ST.fond === 'papier' ? 'url("/moteur/parcours/papier.webp")' : 'none', pageFond = (p.fonds || []).some(f => f && f.image);
  s.setProperty('--pf-fond', fondP); s.setProperty('--pf-papier', HEX(ST.papier) || '#fff7e8'); s.setProperty('--pf-encre', HEX(ST.encre) || '#113e39'); s.setProperty('--pf-vert', HEX(ST.vert) || '#096457');
  s.setProperty('--pf-ombre', HEX(ST.ombre) || '#043e36'); s.setProperty('--pf-etiquette', HEX(ST.etiquette) || '#925117'); s.setProperty('--pf-doux', 'color-mix(in srgb, var(--pf-encre) 82%, #fff)');
  s.setProperty('--pf-titres', FONTES[ST.titres] || FONTES.georgia); s.setProperty('--pf-texte', FONTES[ST.texte] || FONTES.arial);
  pf.classList.toggle('fond-page', pageFond);
  const ps = ctx.pages, etapes = ps.filter(etapeDe), ie = etapes.indexOf(p), acc = ps.indexOf(p) === 0;
  pf.classList.toggle('accueil', acc); pf.classList.toggle('large', (p.elements || []).some(e => e.type === 'carte')); pf.classList.toggle('espace', !!p.espace && !acc);   // V104 F : les cartes côte à côte (ordinateur)
  const tete = pf.querySelector('.pf-tete');
  if(!tete.querySelector('.pf-marque')) tete.innerHTML = `<span class="pf-marque" data-pf="marque">${BOUSSOLE}<span></span></span><nav class="pf-liens"></nav>`;
  tete.querySelector('.pf-marque > span').textContent = T.marque;
  const liens = tete.querySelector('.pf-liens'); liens.replaceChildren();
  const haut = pf.querySelector('.pf-haut');
  haut.innerHTML = `<div class="pf-etape">${ie >= 0 ? `<small class="pf-etiq">${esc(T.etape.replace('{n}', ie + 1).replace('{t}', etapes.length))}</small>` : '<span></span>'}<span class="pf-etz"></span></div>`
    + (ie >= 0 ? `<div class="pf-barre"><i style="width:${Math.round((ie + 1)/etapes.length*100)}%"></i></div>` : '');
  const etz = haut.querySelector('.pf-etz'); let pile = null;
  const els = pf.querySelector('.pf-els'), G = pf.querySelector('.pf-gauche'), Dr = pf.querySelector('.pf-droite');
  const vus = ctx.vus;
  const L = (p.elements || []).filter(e => !ctx.mise(p, e.id).cache && e.type !== 'son' && (ctx.edition || siVu(e))).sort((a, b) => (+ctx.mise(p, a.id).y || 0) - (+ctx.mise(p, b.id).y || 0));
  let photoAcc = null;
  if(acc){ photoAcc = els.querySelector(':scope > .pf-accueil-ph') ? null : null; }
  L.forEach(el => {
    vus.add(el.id);
    let o = ctx.noeuds.get(el.id);
    if(o && o.type !== el.type){ o.n.remove(); o = null; }
    if(!o){ o = ['question', 'photo', 'fiche', 'recap', 'ami', 'carte', 'mesjeux', 'styles'].includes(el.type) ? {n: noeudPropre(el), type: el.type, flux: true} : ctx.noeud(el); ctx.noeuds.set(el.id, o); }
    const n = o.n, m = ctx.mise(p, el.id);
    if(o.flux){ const c = n.querySelector(':scope > .contenu'); if(c) c.textContent = el.texte || ''; police(n, el, m); }
    else ctx.styler(p, el, m, o);
    if(el.marque){ const c = n.querySelector(':scope > .contenu'); if(c && !c.isContentEditable && c.textContent !== T.marque) c.textContent = T.marque; }   // V104 F : le nom de l'application (un seul réglage)
    if(el.type === 'texte') n.classList.toggle('pf-regle', el.regle === true);   // V104 F : la règle dorée (✦ entre deux traits)
    if(el.type === 'carte') rendreCarte(n, el, ctx); else if(el.type === 'mesjeux') rendreMesJeux(n, el, ctx);
    if(el.type === 'styles') rendreStyles(n, el, ctx);   // V107
    if(el.type === 'question') rendreQuestion(n, el, ctx); else if(el.type === 'photo') rendrePhoto(n, el, ctx); else if(el.type === 'fiche') rendreFiche(n, el, ctx); else if(el.type === 'recap') rendreRecap(n, el, ctx); else if(el.type === 'ami') rendreAmi(n, el, ctx);
    const f = el.type === 'touche' && el.fonction ? el.fonction.type : '', z = zoneDe(el, acc);
    if(el.type === 'touche'){ ['pf-cta', 'pf-ret', 'pf-lien-t', 'fleche', 'pf-lien', 'pf-flou'].forEach(k => n.classList.remove(k)); clsTouche(el, z).split(' ').forEach(k => n.classList.add(k));
      if(/^#[0-9a-f]{6}$/i.test(el.couleur || '')){ n.style.setProperty('--pf-vert', el.couleur); n.style.setProperty('--pf-ombre', 'color-mix(in srgb, ' + el.couleur + ' 62%, #000)'); n.style.setProperty('--pf-vert-t', el.couleur); } else ['--pf-vert', '--pf-ombre', '--pf-vert-t'].forEach(k => n.style.removeProperty(k));   // V105 : sa couleur à elle
      n.classList.toggle('connecte', f === 'espace' && !!compte()); if(f === 'espace') n.dataset.coche = T.connecte; }   // V103 : « Mon espace ✓ » (le signe se règle dans « Le parcours »)
    if(el.type === 'texte' && el.style !== 'titre') n.classList.toggle('petit', el.petit === true);
    n.classList.toggle('choisi', ctx.edition && ctx.choisi === el.id);
    n.classList.toggle('pf-si-non', !!ctx.edition && !!el.si); if(ctx.edition && el.si) n.title = (SI.find(x => x[0] === el.si) || ['', ''])[1]; else n.removeAttribute('title');
    n.style.setProperty('--pfdx', +m.dx || 0); n.style.setProperty('--pfdy', +m.dy || 0);   // V103 : sa place libre
    { const pl = +m.pl || 0, ph = +m.ph || 0; n.classList.toggle('pf-l', pl > 0); n.classList.toggle('pf-h', ph > 0);   // V105 (Luc : « une touche s'agrandit et se réduit dans l'aperçu ») : sa largeur, sa hauteur (en % de la largeur de la page)
      if(pl) n.style.setProperty('--pfl', pl); else n.style.removeProperty('--pfl'); if(ph) n.style.setProperty('--pfh', ph); else n.style.removeProperty('--pfh'); }
    if(ctx.edition && ctx.marques) ctx.marques(n, el.id, m);   // V105 : choisi : son rond blanc ; bloqué : le cadenas
    if(z === 'tete'){ if(el.pile){ if(!pile){ pile = document.createElement('span'); pile.className = 'pf-pile'; liens.appendChild(pile); } pile.appendChild(n); } else { pile = null; liens.appendChild(n); } }   // V102 : les touches « en colonne » l'une sous l'autre
    else if(z === 'etape') etz.appendChild(n);
    else if(z === 'bas'){ (f === 'passer' ? G : Dr).appendChild(n); if(f === 'retour') Dr.insertBefore(n, Dr.firstChild); }
    else els.appendChild(n);
  });
  haut.hidden = ie < 0 && !etz.children.length;
  if(acc){ let fig = pf.querySelector('.pf-accueil-ph'); const src = ctx.imageSrc(ST.photo) || '/moteur/parcours/accueil.webp';
    if(!fig){ fig = document.createElement('figure'); fig.className = 'pf-accueil-ph'; fig.innerHTML = '<img alt="">'; }
    fig.dataset.pf = 'photo'; const im = fig.querySelector('img'); if(im.getAttribute('src') !== src) im.src = src;
    const col = pf.querySelector('.pf-col'); if(fig.parentNode !== col) col.appendChild(fig); }
  else { const fig = pf.querySelector('.pf-accueil-ph'); if(fig) fig.remove(); }
  pf.querySelector('.pf-nav').hidden = !G.children.length && !Dr.children.length;
  // les fenêtres : celle qu'on a ouverte (ou, dans l'atelier, celle qu'on regarde)
  if(pf.scrollTop !== garde) pf.scrollTop = garde;
  const voir = ctx.edition ? ctx.voir || '' : dlg;
  rendreDlg(scene, voir, ctx, T);
  if(!ctx.edition && (p.id === 'pp-aucun' || p.id === 'pp-mesjeux')){ const a = listeJeux(J, 'fini').length ? 'pp-mesjeux' : 'pp-aucun'; /* V110 : « Mes jeux » : les jeux finalisés */ if(a !== p.id && pageDe(ctx, a)) setTimeout(() => { if(CTX && CTX.p && CTX.p.id === p.id) CTX.aller(a); }, 0); }   // V109 : « Aucun jeu actuellement » ne reste jamais affiché quand un jeu est en cours (une page revenue par la touche retour)
  if(!ctx.edition && !rendre._photos){ rendre._photos = true; chargerPhotos().then(a => { if(a) ctx0().rendre(); }); }
  if(!ctx.edition && !AMI.jeton && !rendre._suivi){ rendre._suivi = true; setTimeout(() => suivreDemandes(ctx0()), 400); addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && CTX) suivreDemandes(CTX); }); }   // V104 E : les photos demandées à quelqu'un sont-elles arrivées ?
}
let CTX = null; const ctx0 = () => CTX;
function noeudPropre(el){ const n = document.createElement('div'); n.className = 'el ' + el.type; n.dataset.id = el.id; const c = document.createElement('span'); c.className = 'contenu'; n.appendChild(c); return n; }
function police(n, el, m){ const s = n.style; s.fontFamily = FONTES[el.police] || ''; s.color = /^#[0-9a-f]{3,8}$/i.test(el.couleur || '') ? el.couleur : ''; s.fontWeight = el.gras === false ? '400' : '';
  s.fontStyle = el.italique ? 'italic' : ''; s.fontSize = m && +m.taille ? Math.max(12, Math.min(40, +m.taille)) + 'px' : ''; }

/* ---------- les fenêtres : « Mode d'emploi », « Discuter avec l'IA », « Mon espace » (pas connecté, connecté), l'envoi des réponses.
   V103 (Luc : « l'intérieur de ces fenêtres doit être visible et modifiable dans l'atelier, comme les fenêtres d'indice ») : chacune est une petite page (J.parcours.fenetres[k],
   faite une fois d'après les mots d'avant) : son fond, son cadre, ses titres, textes, images, touches, ses sons ; le moteur la dessine (dessinerFen) comme les fenêtres des énigmes.
   Ce que le joueur y fait vient de leur rôle : la zone des messages (fil), la case où l'on écrit (saisie), les cases e-mail et mot de passe, les messages (etat) ---------- */
const FENS = ['emploi', 'ia', 'espace', 'compte', 'envoi', 'photo', 'demande', 'amiValider', 'recu', 'carteEnCours', 'carteFini'];   // V110 : la carte d'un jeu (Création de jeu, Mes jeux), faite comme une fenêtre   // V104 E : demander les photos à quelqu'un, la validation de l'ami, le message « reçues »
const NOMS_FEN = {emploi: 'Mode d’emploi', ia: 'Discuter avec l’IA', espace: 'Mon espace (se connecter, créer un compte)', compte: 'Mon espace (une fois connecté)', envoi: 'L’envoi des réponses', photo: 'Ajouter une photo', demande: 'Demander les photos à quelqu’un', amiValider: 'L’ami valide l’envoi des photos', recu: 'Les photos demandées sont arrivées', carteEnCours: 'La carte d’un jeu en cours de création', carteFini: 'La carte d’un jeu finalisé (Mes jeux)'};
const ROLES_PF = {aide: 'Ce qu’on photographie', camera: 'Prendre une photo', fichier: 'Choisir un fichier', annuler: 'Annuler (sortir sans photo)', fil: 'Les messages', saisie: 'La case où l’on écrit', email: 'La case e-mail', mdp: 'La case mot de passe', conf: 'La confirmation', oubli: 'Mot de passe oublié', etat: 'Les messages d’erreur',
  liste: 'Ce qui est demandé (les cases à cocher)', message: 'La case du message à l’ami', manques: 'Ce qui manque encore', recuTitre: 'Le message (tout reçu, ou une partie)',
  moi: 'L’adresse du compte', ok: 'Quand c’est enregistré', propose: 'La proposition de l’IA', texte: 'Le texte', titre: 'Le titre',
  nom: 'Le nom du jeu ({nom})', etatJ: 'Où il en est ({etat})', avance: 'Les étapes remplies ({n}, {t})', persos: 'Les personnages ({noms})', picto: 'L’image', reprendre: 'La touche « Reprendre »', voir: 'La touche « Mes réponses »', jouer: 'La touche « Jouer »'};   // V110 : les parties de la carte d'un jeu
function fenNeuve(k, T0, mj){
  const T = Object.assign({}, TEXTES0, T0 || {}), id = 'fw-pf-' + k, petite = k === 'emploi' || k === 'compte' || k === 'photo' || k === 'amiValider' || k === 'recu';
  const W = {id, type: 'fenetre', nom: '', cle: 'pf:' + k, fonds: [{id: id + '-f', nom: '', couleur: '#fff9ed', image: ''}], elements: [], mises: {tel: {}, pc: {}},
    boite: petite ? {tel: {x: 4, y: 20, l: 92, h: 56}, pc: {x: 32, y: 20, l: 36, h: 56}} : {tel: {x: 4, y: 6, l: 92, h: 88}, pc: {x: 31, y: 6, l: 38, h: 88}}, cadre: {forme: 'plein', coins: 'arrondi'}, sons: []};
  let n = 0;
  const ENC = '#113e39', VERT = '#096457';
  const poser = (e, w, ta) => { e.id = id + '-e' + (++n); W.elements.push(e); ['tel', 'pc'].forEach(f => { W.mises[f][e.id] = Object.assign({z: n}, w, {taille: ta}); }); return e; };
  const titre = t => poser({type: 'texte', style: 'titre', texte: t, role: 'titre', police: 'georgia', couleur: ENC}, {x: 8, y: petite ? 7 : 4, l: 74, h: 9}, 30);
  const texte = (t, r, w, ta) => poser({type: 'texte', style: 'normal', texte: t, role: r, police: 'arial', couleur: ENC}, w, ta || 15);
  const touche = (t, r, a, w, doux) => poser(Object.assign({type: 'touche', texte: t, role: r, police: 'arial', fonction: {type: 'fenetre', action: a}},
    {style: 'contour', couleur: VERT, encre: VERT}), w, 15);   // V109 (Luc : « toutes les touches […] sur le fond beige ») : les touches des fenêtres aussi
  const croix = () => poser({type: 'touche', texte: '×', role: 'fermer', police: 'arial', style: 'sans', encre: ENC, fonction: {type: 'fenetre', action: 'fermer'}}, {x: 84, y: 1, l: 14, h: petite ? 10 : 7}, 24);
  /* V110 (Luc, 15/12 : « la carte d'un jeu est automatique, on ne peut pas toucher la taille de Reprendre, ni ses textes, ni ses touches comme dans une fenêtre ») : la carte d'un jeu
     est une petite page (comme une fenêtre) : son fond, son cadre, chaque partie (l'image, le nom, où il en est, les étapes, les personnages, les touches) se déplace, s'agrandit,
     a son texte et son allure. {nom}, {etat}, {n}, {t}, {noms} : remplacés pour chaque jeu. Les mots d'avant (Mes jeux) sont repris */
  if(k === 'carteEnCours' || k === 'carteFini'){ const fini = k === 'carteFini', mot = (c, d) => S((mj || {})[c]).trim() || d;
    W.boite = {tel: {x: 5, y: 30, l: 90, h: 27}, pc: {x: 20, y: 30, l: 60, h: 24}}; W.fonds[0].couleur = '#fffdf7'; W.cadre = Object.assign({forme: 'plein', coins: 'arrondi'}, mj && mj.cadre && typeof mj.cadre === 'object' ? mj.cadre : {});
    poser({type: 'image', image: '', role: 'picto', nom: 'L’image'}, {x: 3, y: 14, l: 19, h: 56}, 16);
    poser({type: 'texte', style: 'titre', texte: '{nom}', role: 'nom', police: (mj && mj.police) || 'georgia', couleur: ENC}, {x: 25, y: 5, l: 46, h: 20}, 22);   /* chaque texte a la place de deux lignes (un téléphone étroit) */
    texte(fini ? mot('fini', T.mjFini) : '{etat}', 'etatJ', {x: 25, y: 27, l: 46, h: 24}, 13);
    if(!fini) texte(mot('avance', T.mjAvance), 'avance', {x: 25, y: 52, l: 46, h: 15}, 13);
    texte(mot('persos', T.mjPersos), 'persos', {x: 25, y: fini ? 52 : 68, l: 46, h: 28}, 13);
    const tc = mj && /^#[0-9a-f]{6}$/i.test(mj.toucheCouleur || '') ? mj.toucheCouleur : '', plein = mj && mj.toucheStyle === 'plein';
    const tou = (t, r, w) => { const e = touche(t, r, r, w); if(tc){ e.couleur = tc; e.encre = plein ? '#ffffff' : tc; } if(plein){ e.style = 'plein'; if(!tc){ e.encre = '#ffffff'; } } return e; };
    if(fini) tou(mot('jouer', T.mjJouer) + ' →', 'jouer', {x: 73, y: 30, l: 24, h: 34});
    else { tou(mot('reprendre', T.mjReprendre) + ' →', 'reprendre', {x: 73, y: 14, l: 24, h: 32}); const v = touche(mot('voir', T.mjVoir), 'voir', 'voir', {x: 73, y: 54, l: 24, h: 26}); v.style = 'sans'; }
    return W; }
  if(k === 'emploi'){ titre(T.emploiTitre); texte(T.emploiTexte, 'texte', {x: 8, y: 26, l: 84, h: 60}, 16); }
  if(k === 'ia'){ titre(T.iaTitre); texte(T.iaIntro, 'fil', {x: 6, y: 14, l: 88, h: 46}); texte(T.iaRemplir, 'propose', {x: 6, y: 61, l: 88, h: 5}, 14);
    touche(T.iaOui, 'oui', 'oui', {x: 6, y: 67, l: 42, h: 7}); touche(T.iaNon, 'non', 'non', {x: 52, y: 67, l: 42, h: 7}, true);
    iaChatGPT(W, poser, T);   // V104 : « Quel jeu veux-tu créer ? », la grande case, Dicter, la flèche, les cartes
    texte('', 'etat', {x: 6, y: 95, l: 88, h: 4}, 13); }
  if(k === 'espace' || k === 'envoi'){ const ev = k === 'envoi';
    titre(ev ? T.envoiTitre : T.espaceTitre); texte(ev ? T.envoiTexte : T.espaceTexte, 'texte', {x: 8, y: 13, l: 84, h: 12}, 14);
    touche(T.espaceCreer, 'ongletCreer', 'creer', {x: 8, y: 27, l: 41, h: 6}, true); touche(T.espaceConnexion, 'ongletConnexion', 'connexion', {x: 51, y: 27, l: 41, h: 6}, true);
    texte(T.email, 'email', {x: 8, y: 35, l: 84, h: 10}, 14); texte(T.mdp, 'mdp', {x: 8, y: 46, l: 84, h: 10}, 14); texte(T.confirmation, 'conf', {x: 8, y: 57, l: 84, h: 10}, 14);
    texte(T.oubli, 'oubli', {x: 8, y: 68, l: 84, h: 4}, 13);
    touche(T.espaceCreer, 'validerCreer', 'valider', {x: 8, y: 74, l: 42, h: 8}); touche(T.espaceConnexion, 'validerConnexion', 'valider', {x: 52, y: 74, l: 40, h: 8});
    if(ev) touche(T.envoiSans, 'sans', 'sans', {x: 8, y: 84, l: 84, h: 6}, true);
    texte('', 'etat', {x: 8, y: ev ? 92 : 85, l: 84, h: 5}, 13); }
  if(k === 'compte'){ titre(T.espaceTitre); texte(T.moi, 'moi', {x: 8, y: 26, l: 84, h: 8}); texte(T.enregistre, 'ok', {x: 8, y: 36, l: 84, h: 8}, 14);
    touche(T.envoiTitre, 'sauver', 'sauver', {x: 8, y: 48, l: 84, h: 13}); touche(T.deconnexion, 'deco', 'deco', {x: 8, y: 65, l: 84, h: 13}, true); texte('', 'etat', {x: 8, y: 83, l: 84, h: 8}, 13); }
  if(k === 'photo'){ titre(T.photoTitre); texte('', 'aide', {x: 8, y: 22, l: 84, h: 8}, 15);   // V103 (Luc : « Prendre une photo » ou « Choisir un fichier », au toucher de la case)
    touche(T.photoPrendre, 'camera', 'camera', {x: 8, y: 34, l: 84, h: 13}); touche(T.photoFichier, 'fichier', 'fichier', {x: 8, y: 50, l: 84, h: 13}, true);
    annulerPh(W, poser, T); texte('', 'etat', {x: 8, y: 80, l: 84, h: 14}, 14); }   // V104 (Luc) : « Annuler », pour sortir sans prendre de photo
  if(k === 'demande'){ poser({type: 'texte', style: 'titre', texte: T.demTitre, role: 'titre', police: 'georgia', couleur: ENC}, {x: 8, y: 3, l: 76, h: 8}, 23);   // V104 E (Luc, points 24-25) : les cases à cocher, le message, les quatre façons d'envoyer (l'une sous l'autre)
    texte(T.demQuoi, 'texte', {x: 8, y: 12, l: 84, h: 4}, 15); texte('', 'liste', {x: 8, y: 16.5, l: 84, h: 30}, 15);
    texte(T.demMsgLib, 'texte', {x: 8, y: 48, l: 84, h: 6}, 15); texte(T.demMsgPh, 'message', {x: 8, y: 55, l: 84, h: 13}, 15);
    touche(T.demSms, 'sms', 'sms', {x: 8, y: 69.5, l: 84, h: 5}); touche(T.demMail, 'mail', 'mail', {x: 8, y: 75.5, l: 84, h: 5});
    touche(T.demPartager, 'partager', 'partager', {x: 8, y: 81.5, l: 84, h: 5}, true); touche(T.demCopier, 'copier', 'copier', {x: 8, y: 87.5, l: 84, h: 5}, true);
    texte('', 'etat', {x: 8, y: 93.5, l: 84, h: 4}, 13); }
  if(k === 'amiValider'){ texte(T.amiValTitre, 'titre', {x: 8, y: 12, l: 84, h: 30}, 21); touche(T.amiOui, 'amiOui', 'amiOui', {x: 8, y: 50, l: 84, h: 14}); touche(T.amiNon, 'non', 'fermer', {x: 8, y: 68, l: 84, h: 14}, true);
    texte('', 'etat', {x: 8, y: 86, l: 84, h: 10}, 13); }   // V104 E (point 26) : « Oui » envoie tout, « Non » ferme
  if(k === 'recu'){ texte(T.recuTout, 'recuTitre', {x: 8, y: 9, l: 76, h: 18}, 20); texte(T.recuManque, 'manques', {x: 8, y: 30, l: 84, h: 34}, 15);   // V104 E (point 27) : le message au demandeur, jusqu'à ce qu'il le ferme
    touche(T.recuRelancer, 'relancer', 'relancer', {x: 8, y: 66, l: 84, h: 12}); touche(T.recuFermer, 'vuRecu', 'vuRecu', {x: 8, y: 81, l: 84, h: 12}, true); }
  croix();
  return W;
}
/* V104 (Luc : « la présentation façon ChatGPT […] pour « Discuter avec l'IA » du parcours, dans le style du parcours, entièrement réglable dans l'atelier ») :
   le titre centré, la grande case, Dicter, la flèche, les cartes de suggestions ; ce sont des éléments de la fenêtre (textes et touches) : tout se règle dans l'atelier */
function iaChatGPT(W, poser, T){ const ENC = '#113e39', VERT = '#096457', id = W.id;
  const ici = (e, w, ta) => poser ? poser(e, w, ta) : (e.id = id + '-v104-' + e.role, W.elements.push(e), ['tel', 'pc'].forEach(f => { W.mises[f][e.id] = Object.assign({z: W.elements.length}, w, {taille: ta}); }), e);
  ici({type: 'texte', style: 'titre', texte: T.iaAccueil, role: 'accueil', police: 'georgia', couleur: ENC, align: 'center'}, {x: 6, y: 22, l: 88, h: 12, align: 'center'}, 30);
  if(!W.elements.some(e => e.role === 'saisie')) ici({type: 'texte', style: 'normal', texte: T.iaPh, role: 'saisie', police: 'arial', couleur: ENC}, PLACES_IA.saisie, 16);
  ici({type: 'touche', texte: T.iaDicter, role: 'dicter', police: 'arial', style: 'contour', couleur: VERT, encre: VERT, fonction: {type: 'fenetre', action: 'dicter'}}, PLACES_IA.dicter, 13);
  if(!W.elements.some(e => e.role === 'envoyer')) ici({type: 'touche', texte: '↑', role: 'envoyer', police: 'arial', couleur: VERT, encre: '#ffffff', fonction: {type: 'fenetre', action: 'dire'}}, PLACES_IA.envoyer, 20);
  W.caseIA = 104;
  ici({type: 'texte', style: 'normal', texte: T.iaCartes, role: 'cartes', police: 'arial', couleur: ENC}, {x: 6, y: 38, l: 88, h: 32}, 14);
}
/* V104 (Luc : « une touche Annuler ou ← Retour dans l'appareil photo et dans la fenêtre Ajouter une photo, pour sortir sans prendre de photo ») : une vraie touche de la fenêtre
   (fonction « Fermer la fenêtre ») ; une fenêtre faite avant la reçoit une fois, en bas (ses autres éléments restent à leur place) */
function annulerPh(W, poser, T){ const VERT = '#096457', e = {type: 'touche', texte: T.photoAnnuler || 'Annuler', role: 'annuler', police: 'arial', style: 'contour', couleur: VERT, encre: VERT, fonction: {type: 'fenetre', action: 'fermer'}};
  if(poser) return poser(e, {x: 8, y: 66, l: 84, h: 11}, 15);
  e.id = W.id + '-v104-annuler'; W.elements.push(e); ['tel', 'pc'].forEach(f => { W.mises[f] = W.mises[f] || {}; W.mises[f][e.id] = {z: W.elements.length, x: 8, y: 89, l: 84, h: 9, taille: 15}; }); return e; }
/* V104 (Luc : « Dicter et la flèche DANS la case de saisie, en bas à droite ») : leurs places par défaut ; une fenêtre d'avant les reçoit une fois (W.caseIA),
   seulement si la case, Dicter et la flèche sont encore à leur place de départ (V103 ou V104 A) : ce que Luc a déplacé ne bouge pas */
const PLACES_IA = {saisie: {x: 6, y: 72, l: 88, h: 18}, dicter: {x: 54, y: 83.5, l: 26, h: 5}, envoyer: {x: 81.5, y: 83.5, l: 10.5, h: 5}};
const PLACES_IA0 = {saisie: [[6, 77, 62, 12], [6, 75, 88, 13]], dicter: [[6, 89, 30, 6]], envoyer: [[71, 78, 23, 9], [80, 89, 14, 6]]};
function caseIA(W){ if(W.caseIA) return; W.caseIA = 104;
  const E = r => W.elements.find(e => e.role === r), auDepart = (r, e) => e && ['tel', 'pc'].every(f => { const m = (W.mises[f] || {})[e.id]; return !m || PLACES_IA0[r].some(a => +m.x === a[0] && +m.y === a[1] && +m.l === a[2] && +m.h === a[3]); });
  const L = ['saisie', 'dicter', 'envoyer'].map(r => [r, E(r)]); if(!L.every(([r, e]) => auDepart(r, e))) return;
  L.forEach(([r, e]) => ['tel', 'pc'].forEach(f => { W.mises[f] = W.mises[f] || {}; W.mises[f][e.id] = Object.assign({}, W.mises[f][e.id] || {z: W.elements.length}, PLACES_IA[r]); })); }
const fenDe = (J, k) => { const F = J && J.parcours && J.parcours.fenetres; const W = (F && F[k] && typeof F[k] === 'object' && Array.isArray(F[k].elements) ? F[k] : null) || fenNeuve(k, norm(J).textes);
  if(k === 'ia' && !W.elements.some(e => e.role === 'accueil')) iaChatGPT(W, null, norm(J).textes);   // V104 : une fenêtre faite avant : elle reçoit la présentation (une fois, ses autres éléments restent à leur place)
  if(k === 'photo' && !W.elements.some(e => e.role === 'annuler')) annulerPh(W, null, norm(J).textes);   // V104 : « Annuler »
  if(k === 'ia') caseIA(W);   // V104 : Dicter et la flèche dans la case (une fois)
  return W; };
// ce que le joueur y fait, d'après le rôle de chaque élément (dans l'atelier : à quoi cela ressemble)
function decorer(n, el, o){
  style(); o = o || {}; const r = el.role || '', T = o.T || TEXTES0;
  n.querySelectorAll(':scope > .pf-deco').forEach(x => x.remove());
  const add = (tag, cls) => { const x = document.createElement(tag); x.className = 'pf-deco ' + cls; n.appendChild(x); return x; };
  if(r === 'fil'){ n.classList.add('pf-zf'); n.style.height = n.style.minHeight;
    const L = o.edition ? [{role: 'user', vu: '…'}] : (o.dia ? o.dia.fil : []), m = add('div', 'pf-msgs');
    m.innerHTML = L.filter(x => !x.cache).map(x => `<p class="${x.role === 'user' ? 'moi' : 'ia'}">${esc(x.vu || x.content)}</p>`).join('') + (o.dia && o.dia.attente ? '<p class="ia">…</p>' : '');   // V109 : le message d'ouverture (les réponses déjà données) ne se montre pas
    if(!o.edition){ const b = add('button', 'pf-taire'); b.type = 'button'; b.dataset.taire = '1'; b.setAttribute('aria-label', T.iaTaire); b.title = T.iaTaire; b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'; } }   // V109 : couper la voix de l'IA
  if(r === 'picto' && !el.image){ const x = add('span', 'pf-mj-pic'); x.innerHTML = PICTOS[el.picto] || PICTOS.livre; }   // V110 : l'image de la carte d'un jeu (sans photo choisie : le livre)
  if(r === 'cartes'){ n.classList.add('pf-zk'); const c = add('div', 'pf-cartes'); c.innerHTML = String(el.texte || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => `<button type="button" class="pf-carte" data-carte="${esc(x)}">${esc(x)}</button>`).join(''); }   // V104 : les cartes de suggestions
  if(r === 'saisie'){ n.classList.add('pf-zs'); n.style.height = n.style.minHeight;
    if(!o.edition){ n.classList.add('vif'); const t = add('textarea', 'pf-dit'); t.rows = 2; t.placeholder = el.texte || ''; t.setAttribute('aria-label', el.texte || T.iaPh);
      add('p', 'pf-vif').setAttribute('aria-live', 'polite');   // V104 : ce qui est en train d'être compris
      const b = add('div', 'pf-bande'); b.innerHTML = '<button type="button" class="pf-annul" data-dic="annuler" aria-label="Annuler la dictée" title="Annuler la dictée">✕</button><canvas aria-hidden="true"></canvas><button type="button" class="pf-stop" data-dic="stop" aria-label="Arrêter la dictée" title="Arrêter">■</button>';
      t.addEventListener('input', () => grandirPf(n, t)); } }
  if(r === 'email' || r === 'mdp' || r === 'conf'){ n.classList.add('pf-zc');
    if(o.edition) add('span', 'pf-case-v'); else { const i = add('input', 'pf-champ-i'); i.type = r === 'email' ? 'email' : 'password'; i.name = r;
      i.autocomplete = r === 'email' ? 'email' : r === 'conf' || o.mode !== 'connexion' ? 'new-password' : 'current-password'; i.setAttribute('aria-label', el.texte || ''); } }
  if(r === 'liste'){ n.classList.add('pf-zl'); n.style.height = n.style.minHeight; const c = add('div', 'pf-dem'); c.innerHTML = listeDemHtml(o); }   // V104 E : ce qui est demandé (cases à cocher)
  if(r === 'message'){ n.classList.add('pf-zs', 'pf-zm'); n.style.height = n.style.minHeight; if(!o.edition){ n.classList.add('vif'); const t = add('textarea', 'pf-dit'); t.rows = 3; t.placeholder = ''; if(!DEM.msg) DEM.msg = el.texte || T.demMsgPh || ''; t.value = DEM.msg; t.setAttribute('aria-label', T.demMsgLib);
    /* V118.2 (Luc, 17/12 : « je ne peux pas changer le texte qui est dans la zone de texte et je ne peux pas aller à la ligne ») : le texte proposé est un vrai texte, qu'on change ; la case grandit avec ses lignes */
    const h0 = parseFloat(n.style.minHeight) || 0, grandir = () => { t.style.height = 'auto'; const hh = Math.max(h0, t.scrollHeight + 4); t.style.height = ''; if(Math.abs((parseFloat(n.style.height) || 0) - hh) > 2){ n.style.height = hh + 'px'; n.style.minHeight = hh + 'px'; const bx = n.closest('.fenp-boite'); if(bx) try{ rangerFen(bx); }catch(e){} } };
    t.oninput = () => { DEM.msg = t.value; grandir(); }; t.addEventListener('keydown', ev => ev.stopPropagation()); setTimeout(grandir, 60); } }
  if(r === 'manques'){ n.classList.add('pf-zmq'); const c = add('div', 'pf-manques'); const M = o.edition ? [{lib: 'Léa', angles: ['dos', 'prg']}, {lib: 'Cuisine', angles: []}] : (RECU ? RECU.manques : []);
    c.innerHTML = M.map(x => `<p>${esc(x.lib)}${x.angles && x.angles.length ? ' : ' + esc(x.angles.map(a => angleLib(a).toLowerCase()).join(', ')) : ''}</p>`).join(''); }
  if(r === 'etat'){ n.classList.add('pf-ze'); n.setAttribute('role', 'status'); if(o.edition && !(el.texte || '').trim()) add('span', 'pf-ex').textContent = T.errConf; }
  if(r === 'ongletCreer' || r === 'ongletConnexion') n.setAttribute('aria-pressed', String((r === 'ongletCreer') === ((o.mode || 'creer') === 'creer')));
}
function grandirPf(n, t){   // V104 : la case grandit avec le texte (jusqu'à 2,5 fois sa hauteur), vers le haut
  if(!n._h0){ n._h0 = n.offsetHeight; n._t0 = n.offsetTop; } if(!n._h0) return;
  const pad = n._h0 - t.clientHeight; t.style.height = 'auto'; const voulu = Math.min(n._h0*2.5, Math.max(n._h0, t.scrollHeight + Math.max(0, pad))); t.style.height = '';
  n.style.height = voulu + 'px'; n.style.minHeight = voulu + 'px'; n.style.top = (n._t0 - (voulu - n._h0)) + 'px'; }
// V103 : toucher une case photo : la fenêtre « Ajouter une photo » (Prendre une photo, Choisir un fichier), en superposition, centrée ; elle rend la photo (ou rien)
function prendre(o, ctx){ return new Promise(ok => { if(PHOTO) PHOTO.ok(''); PHOTO = {o, ok, err: false}; dlg = 'photo'; ctx.rendre(); }); }   // V109 : o.plusieurs : elle rend une liste (plusieurs prises, plusieurs fichiers)
const listePh = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x);
/* V109 (Luc, 15/12) : une photo placée se voit en grand ; « Reprendre » rouvre l'appareil ou le choix pour cette case ; « Supprimer » ; ce qui n'a pas trouvé de place est dit */
function voirPh(src, o){ style(); const T = o.T || TEXTES0, v = document.createElement('div'); v.className = 'pf-grand'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
  v.innerHTML = `<img alt=""><div class="pf-grand-bas"><button type="button" data-g="sup">${esc(T.photoSupprimer)}</button><button type="button" data-g="rep">${esc(T.photoReprendre)}</button><button type="button" data-g="fer">${esc(T.photoFermer)}</button></div>`;
  v.querySelector('img').src = src; document.body.appendChild(v);
  /* V117 (Luc, 17/12 : « quand on clique une photo, si on circule de droite à gauche, on pourrait passer sur la photo d'avant, d'après ») : les autres photos de la même fiche */
  const W = o.de ? [...(o.de.closest('.pf-fi, .pf-phs, .pf-phw') || o.de.parentNode.parentNode || document).querySelectorAll('.pris')].filter(x => x.querySelector('img')) : [], ici = W.indexOf(o.de);
  const aller = d => { const k = ici + d; if(ici < 0 || k < 0 || k >= W.length) return false; v.remove(); W[k].click(); return true; };
  if(W.length > 1 && ici >= 0){ const fl = (d, t) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pf-grand-fl'; b.textContent = t; b.setAttribute('aria-label', d < 0 ? 'Photo d’avant' : 'Photo d’après'); b.style.cssText = 'position:fixed;top:45%;' + (d < 0 ? 'left' : 'right') + ':6px;z-index:100001;width:44px;height:64px;border:0;border-radius:12px;background:rgba(255,255,255,.18);color:#fff;font-size:30px;cursor:pointer' + (ici + d < 0 || ici + d >= W.length ? ';opacity:.25' : ''); b.onclick = ev => { ev.stopPropagation(); aller(d); }; v.appendChild(b); };
    fl(-1, '‹'); fl(1, '›'); const n0 = document.createElement('small'); n0.textContent = (ici + 1) + ' / ' + W.length; n0.style.cssText = 'color:#fff;opacity:.8;font:14px system-ui'; v.querySelector('.pf-grand-bas').before(n0);
    let x0 = null, y0 = 0; v.addEventListener('pointerdown', ev => { x0 = ev.clientX; y0 = ev.clientY; });
    v.addEventListener('pointerup', ev => { if(x0 == null) return; const dx = ev.clientX - x0, dy = ev.clientY - y0; x0 = null; if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3){ v.dataset.glisse = '1'; aller(dx < 0 ? 1 : -1); } });
    const kb = ev => { if(!v.isConnected){ document.removeEventListener('keydown', kb); return; } if(ev.key === 'ArrowLeft' || ev.key === 'ArrowRight'){ ev.preventDefault(); document.removeEventListener('keydown', kb); if(!aller(ev.key === 'ArrowLeft' ? -1 : 1)) document.addEventListener('keydown', kb); } };
    document.addEventListener('keydown', kb); }
  v.onclick = ev => { if(v.dataset.glisse){ delete v.dataset.glisse; return; } const b = ev.target.closest('[data-g]'); if(!b && ev.target !== v) return; v.remove(); if(!b) return; if(b.dataset.g === 'rep' && o.reprendre) o.reprendre(); if(b.dataset.g === 'sup' && o.supprimer) o.supprimer(); }; }
function avisPf(texte){ if(!texte) return; style(); const a = document.createElement('p'); a.className = 'pf-avis'; a.setAttribute('role', 'status'); a.textContent = texte; document.body.appendChild(a); setTimeout(() => a.remove(), 4200); }
/* V109 (Luc : « la fenêtre d'Android ne peut pas recevoir nos touches ») : après le choix du téléphone (plusieurs fichiers d'un coup), notre fenêtre : une grille ; chaque case : ✓ en haut à droite
   (les photos cochées au départ, les vidéos à valider), au milieu ▶ (une vidéo se lit dans sa case, avec le son ; un 2e toucher l'arrête) ou l'agrandir (une photo) ;
   en bas « Valider (n) » (ou « Garder (n) » pour des vidéos) et « Annuler ». Rien n'est gardé avant. Elle sert au parcours et à l'atelier (Parcours.choixMedias) */
function choixMedias(files, o){ o = o || {}; style(); const T = Object.assign({}, TEXTES0, o.textes || {});
  const L = [...(files || [])].filter(f => f && /^(image|video)\//.test(f.type || '')); if(!L.length) return Promise.resolve([]); if(L.length === 1 && !/^video/.test(L[0].type) && !o.toujours) return Promise.resolve(L);   // une seule photo : rien à choisir
  return new Promise(ok => { const vid = L.some(f => /^video/.test(f.type)), U = L.map(f => URL.createObjectURL(f)), pris = L.map(f => !/^video/.test(f.type));
    const v = document.createElement('div'); v.className = 'pmc-voile'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
    const duree = s => !isFinite(s) ? '' : Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
    v.innerHTML = `<div class="pmc-boite"><p class="pmc-t">${esc(vid ? T.choixVideos : T.choixPhotos)}</p><div class="pmc-grille">` + L.map((f, i) => `<div class="pmc-c" data-i="${i}">`
      + (/^video/.test(f.type) ? `<video src="${U[i]}#t=0.1" preload="metadata" playsinline></video><button type="button" class="pmc-lire" data-lire="${i}" aria-label="Lire la vidéo">▶</button>` : `<img src="${U[i]}" alt=""><button type="button" class="pmc-zoom" data-zoom="${i}" aria-label="Agrandir la photo"></button>`)
      + `<button type="button" class="pmc-ok" data-ok="${i}" aria-label="Valider"></button><small class="pmc-info"><span class="pmc-d"></span>${esc(f.name || '')}</small></div>`).join('')
      + `</div><div class="pmc-bas"><button type="button" class="pmc-non">${esc(T.choixAnnuler)}</button><button type="button" class="pmc-oui"></button></div></div>`;
    document.body.appendChild(v);
    const maj = () => { v.querySelectorAll('.pmc-c').forEach(c => { const i = +c.dataset.i; c.classList.toggle('pris', pris[i]); c.querySelector('.pmc-ok').setAttribute('aria-pressed', String(pris[i])); });
      const n = pris.filter(Boolean).length, b = v.querySelector('.pmc-oui'); b.textContent = (vid ? T.choixGarder : T.choixValider) + ' (' + n + ')'; b.disabled = !n; };
    v.querySelectorAll('video').forEach(x => x.addEventListener('loadedmetadata', () => { const d = x.closest('.pmc-c').querySelector('.pmc-d'); if(d) d.textContent = duree(x.duration) + ' · '; }));
    const finir = r => { v.querySelectorAll('video').forEach(x => { try{ x.pause(); }catch(e){} }); v.remove(); setTimeout(() => U.forEach(u => URL.revokeObjectURL(u)), 30000); ok(r); };
    v.onclick = ev => { const b = ev.target.closest('button'); if(!b) return;
      if(b.dataset.ok != null){ const i = +b.dataset.ok; pris[i] = !pris[i]; maj(); return; }
      if(b.dataset.lire != null){ const c = b.closest('.pmc-c'), x = c.querySelector('video'); v.querySelectorAll('video').forEach(y => { if(y !== x && !y.paused){ y.pause(); y.closest('.pmc-c').classList.remove('lit'); } });
        if(x.paused){ x.muted = false; x.play().catch(() => {}); c.classList.add('lit'); b.textContent = '■'; } else { x.pause(); c.classList.remove('lit'); b.textContent = '▶'; } return; }
      if(b.dataset.zoom != null){ const g = document.createElement('div'); g.className = 'pmc-grand'; g.innerHTML = `<img src="${U[+b.dataset.zoom]}" alt="">`; g.onclick = () => g.remove(); v.appendChild(g); return; }
      if(b.classList.contains('pmc-non')){ finir(null); return; }
      if(b.classList.contains('pmc-oui')) finir(L.filter((f, i) => pris[i])); };
    maj(); }); }
function rendreDlg(scene, k, ctx, T){
  let box = scene.querySelector(':scope > .pf-dlgs'); if(!box){ box = document.createElement('div'); box.className = 'pf-dlgs'; scene.appendChild(box); }
  if(!k){ VX.actif = false; taireIA(); if(dicPf) finDictee(false); if(box.firstChild && !ctx.edition && ctx.sons) ctx.sons(ctx.p); box.replaceChildren(); box.dataset.k = ''; return; }
  const W = fenDe(ctx.jeu, k), c = compte(), mode = MODE;
  const sig = [k, innerWidth <= LARGE ? 't' : 'p', mode, c ? c.email : '', DEM.n, RECU ? RECU.suivi + RECU.manques.length : '', DIA.fil.length, DIA.attente, !!DIA.propose, PHOTO ? PHOTO.err + PHOTO.o.aide : '', ctx.edition ? JSON.stringify(W) : ''].join('|');
  if(box.dataset.k === sig && box.firstChild){ if(!ctx.edition) rangerFen(box.querySelector('.fenp-boite')); return; }
  const neuve = !box.firstChild || String(box.dataset.k || '').split('|')[0] !== k; box.dataset.k = sig;
  const voile = document.createElement('div'); voile.className = 'pf-dlg'; voile.dataset.pf = k; if(ctx.k) voile.style.setProperty('--k', ctx.k());
  const b = document.createElement('div'); voile.appendChild(b); box.replaceChildren(voile);
  const cacher = [];
  if(k === 'ia' && !DIA.propose && !ctx.edition) cacher.push('propose', 'oui', 'non');
  if(k === 'ia' && !ctx.edition) cacher.push(...(DIA.fil.length ? ['accueil', 'cartes'] : ['fil']));   // V104 : l'accueil façon ChatGPT, puis la conversation
  if(k === 'espace' || k === 'envoi') cacher.push(...(mode === 'creer' ? ['validerConnexion', 'oubli'] : ['validerCreer', 'conf']));
  if(k === 'recu' && !ctx.edition && RECU && !RECU.manques.length) cacher.push('manques', 'relancer');   // V104 E : tout est arrivé
  if(k === 'demande' && !ctx.edition && !navigator.share) cacher.push('partager');
  const textes = {etat: k === 'photo' && PHOTO && PHOTO.err ? T.errAppareil : '', aide: k === 'photo' && PHOTO ? PHOTO.o.aide || '' : ''}, moi = W.elements.find(e => e.role === 'moi');
  if(k === 'recu' && RECU && !ctx.edition){ const rt = W.elements.find(e => e.role === 'recuTitre'); if(rt) textes.recuTitre = RECU.manques.length ? T.recuPartie : (rt.texte || T.recuTout); }   // V104 E : le titre écrit dans l'atelier est celui de « tout reçu »
  if(moi) textes.moi = String(moi.texte || '').replace(/\{email\}/g, c ? c.email || '' : '');
  const etat = t => { const e = voile.querySelector('.r-etat > .contenu'); if(e) e.textContent = t || ''; };
  const val = r => { const i = voile.querySelector('.r-' + r + ' input'); return i ? i.value : ''; };
  const fermer = () => { if(k === 'recu' && RECU && !ctx.edition){ vuRecu(ctx); return; } dlg = ''; APRES = ''; if(PHOTO){ const P = PHOTO; PHOTO = null; P.ok(''); } ctx.rendre(); };
  const finPh = v => { const P = PHOTO; PHOTO = null; if(P) P.ok(v || ''); };
  const actions = {fermer, continuer: fermer, rien: () => {},
    camera: () => { const P = PHOTO; if(!P) return; dlg = ''; P.err = false; ctx.rendre();   // l'appareil (« Changer de côté » : avant, arrière) ; s'il ne s'ouvre pas : la fenêtre revient, avec son message
      ctx.photo(Object.assign({}, P.o, {cote: T.photoCote, annuler: T.photoAnnuler, ok: T.photoOk, reprendre: T.photoReprendre, termine: T.photoTermine, erreur: () => { P.err = true; dlg = 'photo'; ctx.rendre(); }})).then(finPh); },
    fichier: () => { const P = PHOTO; if(!P) return; dlg = ''; ctx.rendre(); ctx.fichier(!!P.o.plusieurs).then(v => { if(PHOTO === P) finPh(v); }); },   // V109 : plusieurs fichiers d'un coup, puis notre grille
    dire: async () => { const t = voile.querySelector('.r-saisie textarea'), v = t ? t.value.trim() : ''; if(!v) return; t.value = ''; await direIA(v, ctx, etat); },   // V104 : même pendant qu'elle réfléchit (le complément part avec la demande)
    dicter: () => dicterPf(voile),
    oui: () => { remplir(DIA.propose, ctx.jeu); DIA.propose = null; ctx.rendre(); }, non: () => { DIA.propose = null; ctx.rendre(); },
    creer: () => { MODE = 'creer'; box.dataset.k = ''; ctx.rendre(); }, connexion: () => { MODE = 'connexion'; box.dataset.k = ''; ctx.rendre(); },
    valider: async () => { const em = val('email').trim(), md = val('mdp'), cf = val('conf'), cr = mode === 'creer', APRES0 = APRES;
      if(cr && md !== cf){ etat(T.errConf); return; }
      etat(T.attente); const r = await api(ctx, '/compte/' + (cr ? 'creer' : 'connexion'), 'POST', cr ? {email: em, motDePasse: md, confirmation: cf} : {email: em, motDePasse: md});
      if(!r.ok){ etat(r.erreur); return; }
      garderCompte({jeton: r.d.jeton, fin: r.d.fin, email: (r.d.compte || {}).email || em});
      if(k === 'envoi'){ await envoyer(ctx, etat, T); return; }
      if(!cr){ if(await depuisServeur(ctx, true) === 'vide' && mesJeux(ctx.jeu).length) await sauverBrouillon(); }   // V109 : un compte vide reçoit les réponses déjà sur l'appareil   // V108 : les réponses gardées par le serveur reviennent dans toutes les cases (photos comprises)
      else if(mesJeux(ctx.jeu).length) await envoyer(ctx, () => {}, T);   // V108 : un compte créé alors que des réponses sont déjà là : elles y sont gardées tout de suite
      /* V108 (Luc, 15/12 : « je ne vois pas la zone Bienvenue ») : d'où qu'on vienne (l'accueil, « Mon espace », « Reprendre mon jeu »), une fois connecté : « Bienvenue » */
      const bv = pageDe(ctx, 'pp-choix'); APRES = ''; if(bv){ dlg = ''; ctx.aller(bv.id); return; }
      const e1 = (ctx.pages || []).filter(etapeDe)[0]; if(APRES0 && e1){ dlg = ''; ctx.aller(e1.id); return; }
      dlg = 'compte'; box.dataset.k = ''; ctx.rendre(); },
    sans: async () => { etat(T.attente); const r = await api(ctx, '/public/parcours', 'POST', await concept(ctx.jeu)); etat(r.ok ? T.envoye : r.erreur); },
    sauver: async () => { await envoyer(ctx, etat, T); },
    deco: async () => { await api(ctx, '/compte/deconnexion', 'POST', {}); garderCompte(null); dlg = 'espace'; box.dataset.k = ''; ctx.rendre(); },
    sms: () => partirDem(ctx, 'sms', etat, T), mail: () => partirDem(ctx, 'mail', etat, T), partager: () => partirDem(ctx, 'partager', etat, T), copier: () => partirDem(ctx, 'copier', etat, T),   // V104 E
    amiOui: () => envoyerAmi(ctx, etat, T), relancer: () => relancer(ctx), vuRecu: () => vuRecu(ctx)};
  ctx.dessinerFen(b, W, {textes, actions, cacher});
  b.setAttribute('aria-modal', 'true');
  W.elements.forEach(el => { const n = b.querySelector(`:scope > [data-id="${el.id}"]`); if(n) decorer(n, el, {edition: !!ctx.edition, T, dia: DIA, mode, jeu: ctx.jeu}); });
  if(ctx.edition) return;
  { const w = voile.clientWidth || innerWidth; if(innerWidth <= LARGE && w > ETROIT && ctx.k){   // V107 : entre téléphone et ordinateur (dessin du téléphone), la fenêtre reste à la taille d'un grand téléphone : sa mise (en %) ne change pas, ses lettres ne doublent pas
      const B = b.style, l = parseFloat(B.width), x = parseFloat(B.left); if(B.width.endsWith('%') && B.left.endsWith('%')){ const wl = l/100*ETROIT, cx = (x + l/2 - 50)/100*ETROIT; B.width = wl + 'px'; B.left = (w/2 + cx - wl/2) + 'px'; voile.style.setProperty('--k', ETROIT/REF_TEL); } } }
  rangerFen(b); requestAnimationFrame(() => rangerFen(b)); if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => rangerFen(b));   // V107
  if(window.ResizeObserver){ let t = 0; const ro = new ResizeObserver(() => { if(!b.isConnected){ ro.disconnect(); return; } cancelAnimationFrame(t); t = requestAnimationFrame(() => rangerFen(b)); }); [...b.children].forEach(n => ro.observe(n)); }   // une image, une police, un texte qui arrive : tout se range de nouveau
  if(k === 'demande') brancherDem(voile, T);   // V104 E : les cases à cocher, « Autre »
  voile.onclick = ev => { if(ev.target === voile) fermer(); const c = ev.target.closest && ev.target.closest('[data-carte]'); if(c) direIA(c.dataset.carte, ctx, etat);
    const dc = ev.target.closest && ev.target.closest('[data-dic]'); if(dc){ VX.actif = false; finDictee(dc.dataset.dic === 'annuler'); }
    if(ev.target.closest && ev.target.closest('[data-taire]')){ taireIA(); ecouterIA(); } };   // V109 : ■ (ou ✕) arrête aussi le mode voix ; « couper la voix » : l'IA se tait, l'écoute reprend   // V104 : ✕ annule la dictée, ■ l'arrête
  const t = voile.querySelector('.r-saisie textarea');
  if(t){ t.onkeydown = ev => { if(ev.key === 'Enter' && !ev.shiftKey){ ev.preventDefault(); actions.dire(); } }; if(!tactile() && !VX.actif) setTimeout(() => t.focus(), 30); const fil = voile.querySelector('.r-fil'); if(fil) fil.scrollTop = fil.scrollHeight;
    t.addEventListener('pointerdown', () => quitterVoix()); }   // V109 (Luc : « sans clavier au départ ») : le clavier ne vient que si l'on touche la case ; la toucher arrête le mode voix
  if(k === 'ia'){ VX.dire = actions.dire; if(neuve) ouvrirIA(ctx, W, etat); else if(VX.parle) voile.classList.add('pf-parle'); }   // V109 : la conversation à la voix ; le premier message de l'IA quand le dossier a déjà des réponses
  if(neuve && ctx.sons && (W.sons || []).length) ctx.sons(W);   // V103 : ses sons (onglet Son de la fenêtre)
}
/* V107 (vu en ligne vers 800 px : le titre sur 2 lignes recouvrait « Ce que vous demandez », le texte passait sous la case du message, les touches d'envoi écrasées) :
   dans une fenêtre du parcours, chaque élément se range selon sa vraie hauteur. Un élément dont le texte dépasse sa case grandit ; ceux qui étaient dessous (et ne le touchaient
   pas) descendent d'autant ; la fenêtre défile si tout ne tient plus. Rien n'est changé dans ce que Luc a placé : à la largeur où tout tient, rien ne bouge */
const LARGE = 850, ETROIT = 520, REF_TEL = 390;
/* V108 (vu à 800 px : « Créer mon compte », l'onglet du haut de « Mon espace », passait sur 2 lignes et sortait de sa touche) : dans une fenêtre du parcours,
   le texte d'une touche qui ne tient pas sur sa ligne rapetisse juste assez (jusqu'aux 7/10 de sa taille) ; plus long encore, il passe à la ligne et la touche grandit (rangerFen) */
function tenirTouches(b){ [...b.children].forEach(n => { if(!n.classList || !n.classList.contains('touche') || n.classList.contains('r-fermer') || n.classList.contains('r-envoyer') || n.classList.contains('r-dicter')) return;
  const c = n.querySelector(':scope > .contenu'); if(!c || !n.clientWidth) return; c.style.fontSize = '';
  const cs = getComputedStyle(n), dispo = n.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0), ws = c.style.whiteSpace;
  c.style.whiteSpace = 'nowrap'; const w = Math.max(c.scrollWidth, c.getBoundingClientRect().width); c.style.whiteSpace = ws;
  if(dispo > 0 && w > dispo + 1) c.style.fontSize = Math.max(70, Math.floor(dispo/w*100)) + '%'; }); }
function rangerFen(b){ if(!b || !b.isConnected) return; tenirTouches(b);
  const E = [...b.children].filter(n => n.classList && n.classList.contains('el'));
  E.forEach(n => { if(n.dataset.t0 == null){ n.dataset.t0 = n.style.top; n.dataset.h0 = n.style.height; } else { n.style.top = n.dataset.t0; n.style.height = n.dataset.h0; } });
  const V = E.filter(n => n.offsetParent && getComputedStyle(n).display !== 'none' && n.offsetHeight > 0).map(n => {
    const c = n.querySelector(':scope > .contenu') || n, plein = Math.max(n.scrollHeight, c.scrollHeight + (n.offsetHeight - n.clientHeight) + (c === n ? 0 : c.offsetTop));
    const h0 = String(n.dataset.h0 || ''), hp = h0.endsWith('%') ? parseFloat(h0)/100*b.clientHeight : h0.endsWith('px') ? parseFloat(h0) : 0;   // la hauteur que Luc a donnée (pas celle que prend le texte)
    return {n, hp, t: n.offsetTop, h: hp || Math.min(n.offsetHeight, 1), x: n.offsetLeft, w: n.offsetWidth, vrai: Math.max(n.offsetHeight, Math.ceil(plein)), texte: n.classList.contains('texte') || n.classList.contains('touche')}; })
    .sort((a, c) => a.t - c.t);
  let bas = 0;
  V.forEach((e, i) => { e.nt = e.t;
    for(let j = 0; j < i; j++){ const d = V[j]; if(d.x >= e.x + e.w || e.x >= d.x + d.w) continue; if(d.t + d.h > e.t + 2) continue;   // côte à côte, ou posés l'un sur l'autre par Luc : rien
      e.nt = Math.max(e.nt, d.nt + d.vh + (d.hp ? Math.min(24, Math.max(4, e.t - (d.t + d.h))) : 6)); }   // l'écart d'origine (entre 4 et 24 px) ; sans hauteur donnée : 6 px, seulement s'il le faut
    e.vh = e.texte ? e.vrai : Math.max(e.h, e.n.offsetHeight);
    if(e.nt !== e.t) e.n.style.top = e.nt + 'px'; if(e.texte && e.vh > e.n.offsetHeight) e.n.style.height = e.vh + 'px';
    if(!e.n.classList.contains('r-fermer')) bas = Math.max(bas, e.nt + e.vh); });
  b.classList.toggle('pf-defile', bas > b.clientHeight + 1);
}
let dicPf = null;   // V104 : « Dicter » dans « Discuter avec l'IA » (la reconnaissance du navigateur, en français), avec le bandeau de la voix (comme l'application Claude)
function dicterPf(voile, voix){ const R = window.SpeechRecognition || window.webkitSpeechRecognition, t = voile && voile.querySelector('.r-saisie textarea');
  if(dicPf){ finDictee(false); return; } if(!R || !t){ VX.actif = false; return; }
  const r = new R(), d = {r, voile, t, avant: t.value, vif: ''}; r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true;
  const vif = () => { const p = voile.querySelector('.r-saisie .pf-vif'); if(p) p.textContent = d.vif.trim(); };
  r.onresult = ev => { if(dicPf !== d) return; let en = ''; for(let i = ev.resultIndex; i < ev.results.length; i++){ const x = ev.results[i][0].transcript.trim(); if(ev.results[i].isFinal){ if(x) t.value = (t.value.trim() ? t.value.trim() + ' ' : '') + x; } else en += ' ' + x; }
    d.vif = en; vif(); t.dispatchEvent(new Event('input'));
    if(voix){ clearTimeout(d.sil); d.sil = setTimeout(() => { if(dicPf !== d || !(t.value + ' ' + d.vif).trim()) return; finDictee(false); if(VX.actif && VX.dire) VX.dire(); }, 1500); } };   // V109 : un silence d'environ 1,5 s : le message part
  r.onerror = ev => { if(/not-allowed|audio-capture|service-not-allowed/.test(ev.error || '')){ VX.actif = false; finDictee(false); } };   // V109 : micro refusé ou absent : on reste en mode écrit
  r.onend = () => { if(dicPf === d){ try{ r.start(); }catch(e){ finDictee(false); } } };   // un silence l'arrête : il repart tant qu'on n'a pas appuyé sur ■
  dicPf = d; try{ r.start(); }catch(e){ dicPf = null; return; }
  voile.classList.add('pf-dicte'); alignerBande(voile); ondePf(d); if(!voix && !tactile()) t.focus(); }
/* V104 (Luc : « la touche stop et envoyer [doivent être] alignées correctement ») : la bande de la dictée prend la hauteur et le centre de la flèche ↑, et ■ et ✕ ont sa taille */
function alignerBande(voile){ const b = voile.querySelector('.r-saisie .pf-bande'), f = voile.querySelector('.el.r-envoyer'); if(!b || !f || !b.offsetParent) return;
  const z = b.offsetParent.getBoundingClientRect(), r = f.getBoundingClientRect(); if(!r.height) return; const tl = Math.round(r.height), g = Math.max(6, Math.round(r.width * .25));
  b.style.bottom = Math.round(z.bottom - r.bottom) + 'px'; b.style.height = tl + 'px'; b.style.right = Math.round(z.right - r.left + g) + 'px';
  b.querySelectorAll('button').forEach(x => { x.style.width = x.style.height = tl + 'px'; }); }
/* V104 (Luc : « comme l'application Claude ») : la bande de la voix sur toute la largeur : une ligne de points, et des barres qui montent avec la voix (elles défilent vers la gauche) */
function dessinerOnde(cv, N, k){ const W = cv.clientWidth, H = cv.clientHeight, pas = 5, n = Math.max(1, Math.floor(W/pas)); while(N.length < n) N.unshift(0); while(N.length > n) N.shift();
  cv.width = W*k; cv.height = H*k; const g = cv.getContext('2d'); g.scale(k, k); g.fillStyle = getComputedStyle(cv).color || '#096457';
  N.forEach((v, i) => { const x = i*pas + 1; if(v < .04){ g.globalAlpha = .5; g.fillRect(x, H/2 - 1, 2, 2); } else { const h = Math.max(4, v*H); g.globalAlpha = .95; g.fillRect(x, (H - h)/2, 2, h); } }); }
function ondePf(d){ const cv = d.voile.querySelector('.r-saisie .pf-bande canvas'); if(!cv || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  navigator.mediaDevices.getUserMedia({audio: true}).then(fl => { if(dicPf !== d){ fl.getTracks().forEach(x => x.stop()); return; }
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(fl).connect(an);
    const buf = new Float32Array(an.fftSize), N = [], k = window.devicePixelRatio || 1;
    const dess = () => { if(dicPf !== d) return; an.getFloatTimeDomainData(buf); let q = 0; for(let i = 0; i < buf.length; i++) q += buf[i]*buf[i];
      N.push(Math.min(1, Math.sqrt(q/buf.length)*6)); dessinerOnde(cv, N, k); };
    d.onde = {fl, ac, t: setInterval(dess, 70)}; d.onde.dessiner = dess; }).catch(() => {}); }
function finDictee(annuler){ const d = dicPf; dicPf = null; if(!d) return; clearTimeout(d.sil); try{ d.r.stop(); }catch(e){}
  if(d.onde){ clearInterval(d.onde.t); d.onde.fl.getTracks().forEach(x => x.stop()); try{ d.onde.ac.close(); }catch(e){} }
  if(annuler) d.t.value = d.avant; else if(d.vif.trim()) d.t.value = (d.t.value.trim() ? d.t.value.trim() + ' ' : '') + d.vif.trim();
  d.vif = ''; const p = d.voile.querySelector('.r-saisie .pf-vif'); if(p) p.textContent = ''; d.voile.classList.remove('pf-dicte'); d.t.dispatchEvent(new Event('input')); if(!tactile() && !VX.actif) d.t.focus(); }
/* V109 (Luc, 15/12 : « sans clavier au départ, pour dicter et converser avec l'IA à la voix ») : à l'ouverture de « Discuter avec l'IA » (un toucher : le micro peut s'ouvrir),
   la dictée démarre ; un silence d'environ 1,5 s (ou ↑) envoie ; la réponse de l'IA est lue à voix haute (une voix française), puis l'écoute reprend. Toucher la case ou ■ arrête
   le mode voix ; sans micro (refusé, absent) : le mode écrit, sans clavier forcé. Réglage de la fenêtre dans l'atelier : « À l'ouverture : la voix / le clavier » (W.ouverture) */
const VX = {actif: false, parle: false, dire: null, n: 0};
const tactile = () => { try{ return matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints || 0) > 0; }catch(e){ return false; } };
const voileIA = () => document.querySelector('.pf-dlgs .pf-dlg[data-pf="ia"]');
function quitterVoix(){ if(!VX.actif && !VX.parle) return; VX.actif = false; taireIA(); if(dicPf) finDictee(false); }
function ecouterIA(){ if(!VX.actif || dlg !== 'ia' || dicPf || VX.parle || DIA.attente) return; const v = voileIA(); if(v) dicterPf(v, true); }
function taireIA(){ VX.n++; VX.parle = false; try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} const v = voileIA(); if(v) v.classList.remove('pf-parle'); }
function lireIA(texte){ const sy = window.speechSynthesis, U = window.SpeechSynthesisUtterance; texte = String(texte || '').replace(/[*_#>`]/g, '').trim();
  if(!sy || !U || !texte){ ecouterIA(); return; }
  const n = ++VX.n, ph = texte.match(/[^.!?…]+[.!?…]*\s*/g) || [texte], vs = (sy.getVoices && sy.getVoices()) || [], vf = vs.find(x => /^fr(-|_|$)/i.test(x.lang || '')) || null;
  VX.parle = true; const v0 = voileIA(); if(v0) v0.classList.add('pf-parle');
  const fin = () => { if(n !== VX.n) return; VX.parle = false; const v = voileIA(); if(v) v.classList.remove('pf-parle'); ecouterIA(); };
  let i = 0; const suite = () => { if(n !== VX.n) return; if(i >= ph.length){ fin(); return; } const u = new U(ph[i++].trim()); u.lang = 'fr-FR'; if(vf) u.voice = vf; u.onend = suite; u.onerror = suite; try{ sy.speak(u); }catch(e){ fin(); } };
  try{ sy.cancel(); }catch(e){} suite(); }
function ouvrirIA(ctx, W, etat){ if(ctx.edition) return; const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  VX.actif = W.ouverture !== 'clavier' && !!SR;
  if(!DIA.fil.length && mesJeux(ctx.jeu).length){ const T = norm(ctx.jeu).textes; const m = S(T.iaOuverture || TEXTES0.iaOuverture).replace('{reponses}', resumeReponses(ctx.jeu)) + '\n' + HISTOIRE_JSON; setTimeout(() => direIA(m, ctx, etat, true), 0); return; }   // V109 : l'IA parle la première (résumé, idée d'histoire, puis les trois choix)
  setTimeout(ecouterIA, 60); }
/* V109 (Luc : « l'IA ne doit PAS reposer ces questions ») : ce que la personne a déjà rempli, en clair, pour l'IA : les cases remplies (le nombre de photos, jamais les photos) */
const HISTOIRE_JSON = 'Quand tu proposes une histoire ou que tu la changes, ajoute à la fin de ta réponse un bloc JSON seul sur ses lignes : {"histoire":"le texte complet de l’histoire"}.';
function resumeReponses(J){ const o = conceptIA(J), L = [];
  const nb = n => n ? ' (' + n + ' photo' + (n > 1 ? 's' : '') + ')' : '';
  QUESTIONS.forEach(q => { const v = o[q.cle]; if(v == null) return;
    if(q.fiche){ const A = (Array.isArray(v) ? v : []).map(x => { if(!x || typeof x !== 'object') return ''; const ch = Object.keys(x).filter(k => k !== 'photos' && S(x[k]).trim()).map(k => (k === 'age' ? S(x[k]) + ' ans' : S(x[k])));
        return (ch.join(', ') + nb(+x.photos || 0)).trim(); }).filter(Boolean); if(A.length) L.push(q.lib + ' : ' + A.join(' ; ')); }
    else { const A = (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x.trim()); if(A.length) L.push(q.lib + ' : ' + A.join(' ; ')); } });
  if(Array.isArray(o.style) && o.style.length) L.push('Le style des images : ' + o.style.join(', '));
  if(S(o.histoire).trim()) L.push('L’histoire déjà imaginée : ' + o.histoire.trim());
  return L.length ? '\n- ' + L.join('\n- ') : ' (rien)'; }
function conceptIA(J){ const o = reponses(J, false), n = v => Array.isArray(v) ? v.filter(Boolean).length : v && typeof v === 'object' ? Object.values(v).filter(Boolean).length : 0;
  Object.keys(o).forEach(k => { const v = o[k]; if(!Array.isArray(v)) return;
    if(v.length && v.every(x => x === '[photo]')) o[k] = v.length + ' photo' + (v.length > 1 ? 's' : '');
    else o[k] = v.map(x => x && typeof x === 'object' && x.photos ? Object.assign({}, x, {photos: n(x.photos)}) : x); });
  delete o.styleImages; return Object.assign(o, cadreIA(J)); }
/* ---------- le serveur : l'IA du parcours, les comptes (Serveur Cloudflare/src/index.js) ---------- */
const K_CPT = 'jeu-perso-compte';
const compte = () => { try{ const c = JSON.parse(localStorage.getItem(K_CPT) || 'null'); return c && c.jeton && (!c.fin || c.fin > Date.now()) ? c : null; }catch(e){ return null; } };
const garderCompte = c => { try{ if(c) localStorage.setItem(K_CPT, JSON.stringify(c)); else localStorage.removeItem(K_CPT); }catch(e){} };
async function api(ctx, chemin, methode, corps, signal){
  const T = norm(ctx.jeu).textes, base = ctx.serveur; if(!base) return {ok: false, erreur: T.errServeur};   // V103 : les messages se règlent dans « Le parcours »
  const c = compte(), h = {'content-type': 'application/json'}; if(c) h.authorization = 'Bearer ' + c.jeton;
  try{ const r = await fetch(base + chemin, {method: methode, headers: h, body: methode === 'GET' ? undefined : JSON.stringify(corps || {}), signal}); let d = {}; try{ d = await r.json(); }catch(e){}
    if(r.status === 429) return {ok: false, erreur: T.errTrop.replace('{n}', Math.ceil((+d.apres || 60)/60))};
    return r.ok ? {ok: true, d} : {ok: false, erreur: S(d.erreur) || T.errRefus.replace('{code}', r.status)}; }
  catch(e){ return signal && signal.aborted ? {ok: false, arrete: true} : {ok: false, erreur: T.errReseau}; }
}
async function concept(J){ const R = lire(); return Object.assign({version: 116, reponses: reponses(J, true), envoye: new Date().toISOString()}, R._jeu && typeof R._jeu === 'object' ? {jeu: R._jeu} : {}); }   // V110 : ce que l'atelier en a dit reste
async function envoyer(ctx, etat, T){ etat(T.envoiEnCours); await chargerPhotos(); const r = await api(ctx, '/compte/concept', 'PUT', await concept(ctx.jeu)); if(r.ok){ const R = lire(); R._envoye = Date.now(); if(r.d && r.d.maj) R._srv = r.d.maj; ecrireTout(R); } etat(r.ok ? T.envoye : r.erreur); return r.ok; }   // V104 F : « Mes jeux » le dira   // V108 : _srv, la date de ce que garde le serveur
/* V108 (Luc, 15/12 : « je ne vois pas mes réponses […] le nom du jeu, les noms des personnages ») : avant, rien ne revenait (le serveur garde les réponses rangées par la liste
   unique, « reponses », pas les cases de ce téléphone). Maintenant chaque réponse revient dans sa case, par sa clé : l'occasion, le nom, l'ambiance, le thème, les souvenirs,
   les personnages (prénom, âge, détails, photos par angle), l'animal, les pièces, les cachettes (leurs photos), le style, la synthèse de l'IA. Une réponse du serveur prend
   la place de celle du téléphone ; ce que le serveur n'a pas reste. Les photos (data URL) vont dans la base du téléphone (IndexedDB), comme celles prises ici */
const estPh = x => typeof x === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(x);
async function reprendre(c, J){
  if(!c || typeof c !== 'object') return false;
  const R = lire(), O = c.reponses && typeof c.reponses === 'object' && !Array.isArray(c.reponses) ? c.reponses : null;
  if(c.local && typeof c.local === 'object') Object.assign(R, c.local);
  if(O) for(const p of (J && J.pages) || []) for(const e of p.elements || []){ const cle = e.cle; if(!cle) continue; const v = O[cle];
    if(e.type === 'styles'){ if(typeof O.styleId === 'string' && stylesDe(e).some(x => x.id === O.styleId)) R[e.id] = [O.styleId]; continue; }
    if(v == null) continue;
    if(e.type === 'question'){ const L = liste(Array.isArray(v) ? v : [v]).filter(x => x.trim()); if(L.length) R[e.id] = L; }
    else if(e.type === 'photo'){ const L = []; for(const x of Array.isArray(v) ? v : []) if(estPh(x)) L.push(await garderPhoto(x)); if(L.length) R[e.id] = L; }
    else if(e.type === 'fiche' && Array.isArray(v)){ const F = FICHES[e.sorte] || {}, L = [];
      for(const x of v){ if(!x || typeof x !== 'object') continue; const f = {id: nid(), nom: '', ch: {}, ph: {}, phs: []};
        (F.champs || []).forEach(cc => { if(x[cc[0]] != null && typeof x[cc[0]] !== 'object') f.ch[cc[0]] = String(x[cc[0]]); });
        if(x.nom != null && !(F.champs || []).some(cc => cc[0] === 'nom')) f.nom = S(x.nom);
        const P = x.photos; if(Array.isArray(P)){ for(const y of P) if(estPh(y)) f.phs.push(await garderPhoto(y)); }
        else if(P && typeof P === 'object') for(const k of Object.keys(P)) if(estPh(P[k])) f.ph[k] = await garderPhoto(P[k]);
        L.push(f); }
      if(L.length){ R[e.id] = L; if(F.depart) R['_dep_' + e.id] = 1; } }
  }
  if(O && O.synthese && typeof O.synthese === 'object') R._synthese = O.synthese;
  if(O && typeof O.histoire === 'string' && O.histoire.trim()) R._histoire = O.histoire;   // V109
  const t = Date.parse(c.envoye || ''); if(t) R._envoye = t;
  if(c.jeu && typeof c.jeu === 'object') R._jeu = {fini: !!c.jeu.fini, adresse: /^https?:\/\//.test(S(c.jeu.adresse)) ? S(c.jeu.adresse) : '', nom: S(c.jeu.nom).slice(0, 80), id: S(c.jeu.id).slice(0, 40)};   // V110 : finalisé par l'atelier (« Mes jeux »), ou en cours (« Création de jeu »)
  ecrireTout(R); return true; }
/* V108 : demander au serveur les réponses du compte ; toujours (force : à la connexion) ou seulement si le serveur a plus récent que ce téléphone (un autre appareil, ou Luc depuis l'atelier) */
async function depuisServeur(ctx, force){ if(!compte()) return false;
  await jeuxDuCompte(ctx);   // V116 : tous les jeux de l'atelier rattachés à ce compte
  const g = await api(ctx, '/compte/concept', 'GET'); if(!g.ok || !g.d) return false; if(!g.d.concept) return 'vide';   // V109 : le compte n'a encore rien
  const R = lire(), maj = +g.d.maj || 0, ici = mesJeux(ctx.jeu).length;
  if(!force && ici && maj <= (+R._srv || 0)) return false;   // ce téléphone a son jeu, et le serveur n'a rien de plus récent
  /* V113.1 (Luc, 16/12 : « j'ai beau connecter le jeu au compte […] il n'y a pas le jeu ») : après « Commencer un nouveau jeu » (_neuf), le téléphone ne reprenait plus JAMAIS
     le jeu du compte, même mis là par l'atelier. Maintenant : un jeu tout neuf (encore vide) n'est pas remplacé, mais le jeu du compte est rangé à côté, dans « Création de jeu »
     (ou « Mes jeux » s'il est finalisé), avec « Reprendre » ; un téléphone sans jeu le reprend toujours */
  if(!force && !ici && R._neuf){ const R0 = lire(); ecrireTout({}); await reprendre(g.d.concept, ctx.jeu); const R1 = lire(); ecrireTout(R0); poser('_srv', maj);
    const x = infoJeu(ctx.jeu, R1); if(!x) return false; const cle = v => S(v).trim().toLowerCase();
    if(x.fini){ const F = lireL(K_FINIS).filter(f => cle(f.nom) !== cle(x.nom)); F.push({nom: x.nom, adresse: x.adresse, envoye: x.envoye, noms: x.noms}); ecrireL(K_FINIS, F); }
    else { const A = lireL(K_AUTRES).filter(y => { const z = y && y.R && infoJeu(ctx.jeu, y.R); return !z || cle(z.nom) !== cle(x.nom); }); A.push({R: R1}); ecrireL(K_AUTRES, A); }
    return true; }
  await reprendre(g.d.concept, ctx.jeu); poser('_srv', maj); return true; }
// l'IA : la conversation, puis (avec l'accord de la personne) les cases remplies ; la synthèse va dans le carnet
const joindreMsg = L => L.reduce((a, m) => { const x = a[a.length - 1]; if(x && x.role === m.role) x.content += '\n\n' + m.content; else a.push({role: m.role, content: m.content}); return a; }, []);   // V104 : deux messages de suite de la personne n'en font qu'un
/* V104 (Luc : « toutes les IA, atelier et parcours, en tiennent compte ») : le niveau de difficulté et les genres de réflexion choisis dans l'atelier (Son concept) partent avec le concept */
const NIV_PF = {tresfacile: 'Très facile', facile: 'Facile', difficile: 'Difficile', expert: 'Expert'};
function cadreIA(J){ const o = {}; if(J && NIV_PF[J.difficulte]) o.difficulte = NIV_PF[J.difficulte]; if(J && Array.isArray(J.genres) && J.genres.length) o.genresDeReflexion = J.genres.map(String).slice(0, 7); return o; }
async function direIA(v, ctx, etat, cache){
  if(DIA.ctrl) DIA.ctrl.abort();   // V104 (point 2) : compléter pendant que l'IA réfléchit : la réponse en cours s'arrête, la demande repart avec le complément
  const ctrl = DIA.ctrl = new AbortController();
  DIA.fil.push(Object.assign({role: 'user', content: v}, cache ? {cache: true} : {})); DIA.attente = true; ctx.rendre();
  const r = await api(ctx, '/public/ia/messages', 'POST', {messages: joindreMsg(DIA.fil.slice(-20)), concept: conceptIA(ctx.jeu)}, ctrl.signal);   // V109 : le nombre de photos, jamais les photos
  if(DIA.ctrl !== ctrl) return; DIA.ctrl = null;
  DIA.attente = false;
  if(!r.ok){ DIA.fil.pop(); ctx.rendre(); setTimeout(() => { const e = document.querySelector('.pf-dlgs .r-etat > .contenu'); if(e) e.textContent = r.erreur; ecouterIA(); }, 20); return; }
  const t = S(r.d.texte), blocs = jsons(t), vu = t.replace(/```(?:json)?[\s\S]*?```/g, '').replace(/\{[\s\S]*\}/g, m => blocs.length ? '' : m).trim();
  DIA.fil.push({role: 'assistant', content: t, vu: vu || '✓'});
  blocs.forEach(o => { if(o.remplir && typeof o.remplir === 'object') DIA.propose = o.remplir; if(o.synthese && typeof o.synthese === 'object') poser('_synthese', o.synthese);
    if(typeof o.histoire === 'string' && o.histoire.trim()) poser('_histoire', o.histoire.trim().slice(0, 6000)); });   // V109 : « L'histoire imaginée avec l'IA » (le carnet, le jeu de l'atelier)
  ctx.rendre();
  if(VX.actif) setTimeout(() => lireIA(vu), 40);   // V109 : la réponse lue à voix haute, puis l'écoute reprend
}
function jsons(t){ const L = []; const tente = s => { try{ const o = JSON.parse(s); if(o && typeof o === 'object') L.push(o); }catch(e){} };
  (t.match(/```(?:json)?\s*([\s\S]*?)```/g) || []).forEach(b => tente(b.replace(/```(?:json)?/g, '').trim()));
  if(!L.length){ const i = t.indexOf('{'), j = t.lastIndexOf('}'); if(i >= 0 && j > i) tente(t.slice(i, j + 1)); }
  return L; }
function remplir(o, J){   // les cases du parcours, par la liste unique ; une case déjà écrite reçoit une case de plus (rien n'est effacé)
  const R = lire();
  (J && J.pages || []).forEach(p => (p.elements || []).forEach(e => {
    const v = o[e.cle] != null ? o[e.cle] : e.cle === 'nom' ? o.nomJeu : undefined; if(v == null) return;
    if(e.type === 'question'){ const L = liste(R[e.id]).filter(x => x.trim()); (Array.isArray(v) ? v : [v]).map(x => typeof x === 'string' ? x : JSON.stringify(x)).forEach(x => { if(x.trim() && !L.includes(x)) L.push(x); }); R[e.id] = L; }
    else if(e.type === 'fiche' && Array.isArray(v)){ const L = fiches(R[e.id]), F = FICHES[e.sorte] || {};
      v.forEach(x => { if(!x || typeof x !== 'object') return; const f = {id: nid(), nom: S(x.nom), ch: {}, ph: {}, phs: []}; (F.champs || []).forEach(c => { if(x[c[0]] != null) f.ch[c[0]] = String(x[c[0]]); }); L.push(f); });
      R[e.id] = L; if(F.depart) R['_dep_' + e.id] = 1; }
  }));
  if(o.occasion != null){ const L = liste(R._occasion).filter(x => S(x).trim()); (Array.isArray(o.occasion) ? o.occasion : [o.occasion]).filter(x => typeof x === 'string' && x.trim()).forEach(x => { if(!L.includes(x)) L.push(x); }); R._occasion = L.slice(-4); }   // V117 : pour qui, quelle occasion (dit à l'IA) : va dans « Son concept » de l'atelier
  ecrireTout(R); planifierSauve();   // V109
}
/* ---------- télécharger les réponses (sans serveur : un fichier, photos comprises) ---------- */
async function telecharger(J){
  await chargerPhotos(); const o = await concept(J), b = new Blob([JSON.stringify(o, null, 1)], {type: 'application/json'}), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'mes-reponses.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
// la touche « Envoyer » : avec un compte, tout part ; sinon, on propose d'en créer un (pas imposé)
function envoi(ctx){ if(compte()){ const T = norm(ctx.jeu).textes; dlg = 'compte'; ctx.rendre(); setTimeout(() => envoyer(ctx, t => { const e = document.querySelector('.pf-dlgs .r-etat > .contenu'); if(e) e.textContent = t; }, T), 30); } else { dlg = 'envoi'; ctx.rendre(); } }

/* ---------- le parcours proposé (Luc : page 1 « Pour quelle occasion ? », « Le nom du jeu », « L'ambiance du jeu », « Le thème désiré » ; puis les personnages,
   l'animal ; « Vos souvenirs » ; « Les pièces de la maison » ; « Les cachettes » ; le carnet d'enquête) : des ids fixes (les réponses gardées sur un téléphone restent à leur place) ---------- */
const ADRESSE0 = 'creation-d-un-jeu-personnalise';
function jeuDefaut(){
  const Q = k => QUESTIONS.find(q => q.cle === k);
  const pg = pagePf;
  const T = (t, taille) => ({type: 'texte', style: 'titre', texte: t, police: 'georgia', taille}), X = t => ({type: 'texte', style: 'normal', texte: t, police: 'arial'});
  const K = t => ({type: 'texte', style: 'normal', texte: t, petit: true});
  const Qe = k => { const q = Q(k); return Object.assign({type: 'question', texte: q.lib, cle: k, police: 'arial', rep: {ph: q.ph}}, q.plus ? {} : {plus: false}); };   // V102 (Luc : « pas de + pour les réponses uniques ») : l'occasion, le nom, l'ambiance
  const Fi = (sorte, cle) => ({type: 'fiche', sorte, cle, texte: FICHES[sorte].nom, police: 'arial'});
  const To = (t, f, plus) => Object.assign({type: 'touche', texte: t, fonction: {type: f}, police: 'arial'}, plus || {});
  const nav = (dernier) => [To('Passer', 'passer'), To('Retour', 'retour'), To(dernier || 'Suivant', 'suivant')];
  const pages = [
    pg('pp-accueil', 'Accueil', [K('Un jeu d’énigmes rien que pour vous'), T('Créons ton jeu', {tel: 44, pc: 84}), X('Réponds à quelques questions et prends quelques photos de ta maison : nous fabriquons ton jeu d’énigmes, rien que pour vous.'), To('Commencer', 'demarrer')]),
    pg('pp-jeu', 'Le jeu', [T('Le jeu'), Qe('nom'), Qe('ambiance'), To('Passer', 'passer'), To('Suivant', 'suivant')]),
    pg('pp-persos', 'Les personnages', [T('Les membres de la famille', {tel: 30, pc: 44}), X('Leur prénom, leur âge et leurs photos : l’histoire, ses autres personnages et ses énigmes, c’est nous qui les inventons.'), Fi('personnage', 'personnages'),
      Object.assign(T('Votre animal', {tel: 26, pc: 32}), {}), Fi('animal', 'animal')].concat(nav())),
    pg('pp-souvenirs', 'Vos souvenirs', [T('Vos souvenirs'), Qe('date'), Qe('surnom'), Qe('souvenir'), Qe('objet')].concat(nav())),
    pg('pp-pieces', 'Les pièces de la maison', [T('Les pièces de la maison'), X('Plusieurs photos par pièce : elles deviennent les décors des énigmes.'), Fi('piece', 'pieces')].concat(nav())),
    pg('pp-cachettes', 'Les cachettes', [T('Les cachettes'), X('Là où l’on pourra cacher des indices.'), Fi('cachette', 'cachettes')].concat(nav())),   // V109 : « Suivant » (le style vient après)
    pageStyle(),   // V107
    pg('pp-carnet', 'Ton carnet d’enquête', [K('Récapitulatif'), T('Ton carnet d’enquête'), X('Relis tes réponses, télécharge-les ou envoie-les : nous préparons ton jeu avec elles.'), To('Télécharger les réponses', 'telecharger', {dansPage: true}),
      {type: 'recap', texte: ''}, To('Retour', 'retour'), To('Envoyer mes réponses', 'envoyer')]),
    pg('pp-merci', 'Merci', [T('Merci !'), X('Nous préparons ton jeu. Tu le recevras bientôt.')])];
  const J = {id: 'j-perso', nom: 'Création d’un jeu personnalisé', personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages, cote: [], concept: '', joueurs: 1, prix: 'gratuit',
    parcours: {style: {}, textes: {}, lien: {adresse: ADRESSE0, anciennes: []}}};
  J.parcours.styleV107 = true; ajouterTete(J); ajouterAccueil(J); ajouterAmi(J); ajouterEspace(J); assurerFens(J); ajouterV109(J); ajouterV110(J); J.parcours.v116 = J.parcours.v117 = true; J.parcours.version = V_PF; return J;
}
/* V103 (Luc : « Mode d'emploi, Discuter avec l'IA, Mon espace et ← Retour deviennent de vraies touches de la page ») : une fois, sur chaque page du parcours,
   elles deviennent des touches (à la place et avec l'allure qu'elles avaient) ; « ← Retour » : à côté de l'étape, dès la 2e étape (comme avant). Puis plus rien ne bouge tout seul */
const V_PF = 104;
function ajouterTete(J, seule){ const T = norm(J).textes, ps = J.pages || [], etapes = ps.filter(etapeDe);
  ps.forEach(p => { if(p.hors || (seule && p !== seule)) return; p.elements = Array.isArray(p.elements) ? p.elements : []; p.mises = p.mises || {}; ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; });
    const pose = (k, texte, f, extra, y) => { const id = p.id + '-t-' + k; if(p.elements.some(e => e.id === id)) return;
      p.elements.push(Object.assign({id, type: 'touche', texte, fonction: {type: f}, police: 'arial'}, extra));
      p.mises.tel[id] = {x: 0, y, l: 30, h: 5, z: 0, taille: 13}; p.mises.pc[id] = {x: 0, y, l: 20, h: 5, z: 0, taille: 15}; };
    pose('emploi', T.emploi, 'emploi', {zone: 'tete', pile: true}, -40); pose('ia', T.ia, 'ia', {zone: 'tete', pile: true}, -38); pose('espace', T.espace, 'espace', {zone: 'tete'}, -36);
    if(etapes.indexOf(p) > 0) pose('retour', T.retour, 'retour', {zone: 'etape'}, -30); });
}
/* V103 (Luc : « au lieu de Commencer seul, deux touches : S'identifier et Créer un nouveau compte » ; « si la personne est déjà connectée, l'accueil le montre ») :
   une fois, « Commencer » devient « Créer un nouveau compte » (sa place, son allure) ; « S'identifier », « Continuer sans compte » (sans compte) et « Reprendre mon jeu »
   (une fois connecté) s'ajoutent. Ce sont des touches de la page (onglet Touches), chacune avec sa fonction et « Quand la voir ». */
function ajouterV117(J){ const X = J.parcours || (J.parcours = {}); if(X.v117) return; X.v117 = true;   /* V117 (Luc, 17/12 : « on peut enlever les questions pour quelle occasion […] Pareil, le thème désiré […] L'utilisateur met simplement les prénoms des membres de sa famille, et les photos et l'âge ») : une fois */
  (J.pages || []).forEach(p => { p.elements = (p.elements || []).filter(e => !(e.type === 'question' && (e.cle === 'occasion' || e.cle === 'theme')));
    (p.elements || []).forEach(e => { if(e.type === 'texte' && /^\s*Les personnages qui font partie intégrante de l.histoire du jeu\s*$/i.test(S(e.texte))) e.texte = 'Les membres de la famille';
      if(e.type === 'texte' && /^\s*Nous pouvons intégrer les personnes que vous désirez dans l.histoire\.?\s*$/i.test(S(e.texte))) e.texte = 'Leur prénom, leur âge et leurs photos : l’histoire, ses autres personnages et ses énigmes, c’est nous qui les inventons.'; }); });
  const T = (J.parcours.textes || {}); if(/^\s*Quel jeu veux-tu créer\s*\?\s*$/i.test(S(T.iaAccueil))) T.iaAccueil = 'Pour qui et à quelle occasion prépares-tu ce jeu ?'; if(/pour quelle occasion/i.test(S(T.iaIntro))) T.iaIntro = 'Je t’aide à imaginer ton jeu. Dis-moi pour qui tu le prépares, et à quelle occasion.'; }
function ajouterV116(J){ const X = J.parcours || (J.parcours = {}); if(X.v116) return; X.v116 = true;   // V116 (Luc : « J'ai toujours reprendre mon jeu alors que j'ai remplacé par accéder à mon espace ») : une fois
  (J.pages || []).forEach(p => (p.elements || []).forEach(e => { if(e.type === 'touche' && e.fonction && e.fonction.type === 'reprendre' && /^\s*Reprendre mon jeu\s*$/i.test(S(e.texte))) e.texte = 'Accéder à mon espace'; })); }
function ajouterAccueil(J){ const p = (J.pages || [])[0]; if(!p) return; p.elements = Array.isArray(p.elements) ? p.elements : []; p.mises = p.mises || {}; ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; });
  const c0 = p.elements.find(e => e.type === 'touche' && e.fonction && e.fonction.type === 'demarrer');
  const m0 = f => Object.assign({x: 5, y: 30, l: 90, h: 6, z: 3, taille: 17}, (c0 && p.mises[f][c0.id]) || {});
  const pose = (k, texte, f, si, dy, extra) => { const id = p.id + '-t-' + k; if(p.elements.some(e => e.id === id)) return;
    p.elements.push(Object.assign({id, type: 'touche', texte, fonction: {type: f}, police: 'arial', si}, extra || {}));
    ['tel', 'pc'].forEach(fm => { p.mises[fm][id] = Object.assign({}, m0(fm), {y: +m0(fm).y + dy}); }); };
  pose('identifier', 'S’identifier', 'identifier', 'sans', -.2);
  if(c0){ c0.texte = 'Créer un nouveau compte'; c0.fonction = {type: 'inscrire'}; c0.si = 'sans'; } else pose('inscrire', 'Créer un nouveau compte', 'inscrire', 'sans', 0);
  pose('sanscompte', 'Continuer sans compte', 'sanscompte', 'sans', .2);
  pose('reprendre', 'Accéder à mon espace', 'reprendre', 'connecte', .1); }
/* V107 : la page « Le style des images » (les mêmes ids partout : les réponses gardées restent à leur place) ; pagePf : une page du parcours en colonne */
function pagePf(id, nom, L){ const p = {id, nom, fonds: [{id: 'fd-' + id, nom: '', couleur: '#fff7e8', image: '', vide: true}], elements: [], mises: {tel: {}, pc: {}}};
  L.forEach((e, i) => { e.id = id.replace(/^pp-/, 'pe-') + '-' + i; p.elements.push(e);
    const t = e.taille || {}; delete e.taille;
    p.mises.tel[e.id] = {x: 5, y: i*6, l: 90, h: 6, z: i, taille: t.tel || (e.type === 'texte' && e.style === 'titre' ? 40 : e.type === 'touche' ? 17 : 16)};
    p.mises.pc[e.id] = {x: 20, y: i*6, l: 60, h: 6, z: i, taille: t.pc || (e.type === 'texte' && e.style === 'titre' ? 56 : e.type === 'touche' ? 17 : 17)}; });
  return p; }
const pageStyle = () => pagePf('pp-style', 'Le style des images', [{type: 'texte', style: 'titre', texte: 'Le style des images', police: 'georgia'},
  {type: 'texte', style: 'normal', texte: 'Comment veux-tu que soient faites les images et les vidéos de ton jeu ? Voici les styles, avec des exemples : coche celui qui te plaît le plus. Touche une image pour l’agrandir.', police: 'arial'}, elStyles(),
  {type: 'touche', texte: 'Passer', fonction: {type: 'passer'}, police: 'arial'}, {type: 'touche', texte: 'Retour', fonction: {type: 'retour'}, police: 'arial'}, {type: 'touche', texte: 'Voir le récapitulatif', fonction: {type: 'suivant'}, police: 'arial'}]);
/* V107 : une fois (J.parcours.styleV107), un parcours déjà fait reçoit l'étape, juste avant le carnet (rien d'autre ne bouge). La touche « Voir le récapitulatif »
   de l'étape d'avant reste telle que Luc l'a écrite (elle mène maintenant au style). Retirée ensuite par Luc, l'étape ne revient pas */
function ajouterStyle(J){ if(!J || !J.parcours || typeof J.parcours !== 'object' || J.parcours.styleV107) return false; J.parcours.styleV107 = true;
  const ps = J.pages = Array.isArray(J.pages) ? J.pages : []; if(ps.concat(J.cote || []).some(p => p.id === 'pp-style' || (p.elements || []).some(e => e.type === 'styles'))) return false;
  const c = ps.findIndex(p => !p.cote && (p.elements || []).some(e => e.type === 'recap')); const p = pageStyle();
  ps.splice(c >= 0 ? c : ps.length, 0, p); ajouterTete(J, p); libellesSuivant(J); return true; }   // V109 : l'étape d'avant dit « Suivant »
function assurerFens(J){ const X = J.parcours, T = norm(J).textes; if(!X.fenetres || typeof X.fenetres !== 'object') X.fenetres = {};
  const mj = (J.pages || []).concat(J.cote || []).flatMap(p => p.elements || []).find(e => e.type === 'mesjeux');   // V110 : les mots de « Mes jeux » d'avant, pour la carte
  FENS.forEach(k => { const W = X.fenetres[k]; if(!W || typeof W !== 'object' || !Array.isArray(W.elements)) X.fenetres[k] = fenNeuve(k, T, mj); }); }
/* V109 (Luc, 15/12 : « dans Les cachettes, la touche dit Voir le récapitulatif alors qu'elle doit dire Suivant ») : la cause : en V107, l'étape du style s'est glissée après les cachettes
   sans changer leur touche. Chaque étape dit « Suivant », sauf la vraie dernière avant le carnet (« Voir le récapitulatif ») ; seulement les mots proposés : un texte écrit par Luc reste */
function libellesSuivant(J){ const E = (J.pages || []).filter(etapeDe); let n = 0;
  E.forEach((p, i) => (p.elements || []).forEach(e => { if(e.type !== 'touche' || !e.fonction || e.fonction.type !== 'suivant') return; const der = i === E.length - 1;
    if(!der && e.texte === 'Voir le récapitulatif'){ e.texte = 'Suivant'; n++; } else if(der && e.texte === 'Suivant'){ e.texte = 'Voir le récapitulatif'; n++; } })); return n; }
/* V109 : une fois (J.parcours.v109) : les mots des touches « Suivant » ; les touches des fenêtres en beige (seulement celles restées comme proposées : vertes, lettres blanches) ;
   au carnet, après le récapitulatif, « Échanger avec l'IA pour imaginer l'histoire ». Ce que Luc change ensuite reste à lui */
function ajouterV109(J){ const X = J && J.parcours; if(!X || typeof X !== 'object' || X.v109) return false; X.v109 = true; const T = norm(J).textes;
  libellesSuivant(J);
  Object.values(X.fenetres || {}).forEach(W => (W && Array.isArray(W.elements) ? W.elements : []).forEach(e => { if(e.type === 'touche' && e.role !== 'envoyer' && !e.style && /^#096457$/i.test(e.couleur || '') && /^#fff(fff)?$/i.test(e.encre || '')){ e.style = 'contour'; e.encre = e.couleur; } }));
  const c = (J.pages || []).find(p => !p.cote && (p.elements || []).some(e => e.type === 'recap'));
  if(c && !c.elements.some(e => e.type === 'touche' && e.fonction && e.fonction.type === 'iaHistoire')){ const r = c.elements.find(e => e.type === 'recap'), id = c.id + '-t-iahistoire';
    c.elements.push({id, type: 'touche', texte: T.iaHistoire, fonction: {type: 'iaHistoire'}, police: 'arial', dansPage: true}); c.mises = c.mises || {};
    ['tel', 'pc'].forEach(f => { const M = c.mises[f] = c.mises[f] || {}, m = M[r.id] || {}; M[id] = {x: f === 'tel' ? 5 : 20, y: (+m.y || 0) + .5, l: f === 'tel' ? 90 : 60, h: 6, z: c.elements.length, taille: 16}; }); }
  return true; }
/* V110 (Luc, 15/12 : « tu n'as pas la logique pour présenter l'application de l'utilisateur ») : une fois (J.parcours.v110) : « Créer un nouveau jeu » devient « Création de jeu »
   (la carte de Bienvenue, les touches de Mes jeux) ; la page « Création de jeu » (pp-creation) : son titre, les jeux en cours de création (Reprendre), « Commencer un nouveau jeu ».
   « Mes jeux » ne montre plus que les jeux finalisés. Seuls les mots restés comme proposés changent : ce que Luc a écrit reste à lui */
function ajouterV110(J){ const X = J && J.parcours; if(!X || typeof X !== 'object' || X.v110 || !X.espace) return false; X.v110 = true; const T = norm(J).textes, ps = J.pages || (J.pages = []);
  ps.concat(J.cote || []).forEach(p => (p.elements || []).forEach(e => { const f = e.fonction || {};
    if((e.type === 'carte' || e.type === 'touche') && f.type === 'creerJeu' && ['pp-choix', 'pp-mesjeux', 'pp-aucun'].includes(p.id)){ e.fonction = {type: 'creation'}; if(e.texte === 'Créer un nouveau jeu') e.texte = T.mjCreation;
      if(e.type === 'carte' && e.sous === 'Transforme tes photos et tes souvenirs en énigmes.') e.sous = 'Reprends un jeu en cours, ou commence-en un nouveau.'; }
    if(e.type === 'carte' && f.type === 'mesjeux' && e.sous === 'Retrouve tes enquêtes et reprends une partie.') e.sous = 'Tes jeux prêts à jouer.';
    if(e.type === 'mesjeux' && !e.quoi) e.quoi = 'fini'; }));
  if(!ps.concat(J.cote || []).some(p => p.id === 'pp-creation')){ const id = 'pp-creation', p = {id, nom: T.mjCreation, hors: true, espace: true, fonds: [{id: 'fd-' + id, nom: '', couleur: '#fff7e8', image: '', vide: true}], elements: [], mises: {tel: {}, pc: {}}};
    const pose = (e, k, y, tel, pc) => { e.id = id + '-' + k; p.elements.push(e); p.mises.tel[e.id] = Object.assign({x: 5, y, l: 90, h: 6, z: p.elements.length}, tel); p.mises.pc[e.id] = Object.assign({x: 20, y, l: 60, h: 6, z: p.elements.length}, pc); };
    pose({type: 'touche', texte: T.emploi, fonction: {type: 'emploi'}, police: 'arial', zone: 'tete', pile: true}, 't-emploi', -40, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'touche', texte: T.ia, fonction: {type: 'ia'}, police: 'arial', zone: 'tete', pile: true}, 't-ia', -38, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'touche', texte: T.espace, fonction: {type: 'espace'}, police: 'arial', zone: 'tete'}, 't-espace', -36, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'touche', texte: T.retour, fonction: {type: 'precedente'}, police: 'arial', zone: 'etape'}, 't-retour', -30, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'texte', style: 'titre', texte: T.mjCreation, police: 'georgia', align: 'center'}, '0', 0, {taille: 34, align: 'center'}, {taille: 52, align: 'center'});
    pose({type: 'mesjeux', texte: '', police: 'arial', quoi: 'encours'}, '1', 6, {h: 14, taille: 16}, {h: 14, taille: 17});
    pose({type: 'touche', texte: T.mjNouveau, fonction: {type: 'nouveauJeu'}, police: 'arial', dansPage: true}, '2', 12, {taille: 17}, {taille: 17});
    const i = ps.findIndex(q => q.id === 'pp-aucun' || q.id === 'pp-mesjeux'); let k = -1; ps.forEach((q, n) => { if(q.id === 'pp-aucun' || q.id === 'pp-mesjeux') k = n; }); ps.splice(i >= 0 ? k + 1 : ps.length, 0, p); }
  return true; }
// un jeu personnalisé d'avant (la V94, sans « parcours ») : ses pages sont mises de côté, le parcours proposé prend leur place (rien n'est perdu)
function migrer(j){ if(!j || typeof j !== 'object') return jeuDefaut();
  if(j.parcours && typeof j.parcours === 'object'){ (j.pages || []).forEach(p => (p.elements || []).forEach(e => { if(e.type === 'question' && e.plus === undefined && ['occasion', 'nom', 'ambiance'].includes(e.cle)) e.plus = false; }));   // V102 (Luc) : les réponses uniques n'ont pas de +
    const v0 = +j.parcours.version || 0; if(v0 < 103){ ajouterTete(j); ajouterAccueil(j); } if(v0 < 104){ ajouterAmi(j); const tx = j.parcours.textes; if(tx && tx.marque === 'Sur la piste') delete tx.marque; } if(v0 < V_PF) j.parcours.version = V_PF; ajouterStyle(j); ajouterEspace(j); reparerEspace(j); assurerFens(j); ajouterV109(j); ajouterV110(j); ajouterV116(j); ajouterV117(j); return j; }   // V104 F : une fois (j.parcours.espace)   // V103, V104 E : une fois
  const d = jeuDefaut(); d.cote = (Array.isArray(j.cote) ? j.cote : []).concat(Array.isArray(j.pages) ? j.pages : []); return d; }
/* ---------- V104 F (Luc, cahier points 29-33) : l'accès à l'application « Énigmaison » : l'accueil (S'identifier, Créer un compte, Continuer sans compte), puis « Bienvenue »
   et ses trois cartes : « Accéder à mes jeux » (Mes jeux, ou « Aucun jeu actuellement. »), « Créer un nouveau jeu » (le parcours, tel qu'il est), « Acheter un nouveau jeu »
   (« Cette page est en cours de création. »). Des pages à part (hors des étapes : p.hors, p.espace), chacune avec « ← Retour » ; tout y est libre (onglets de la page). ---------- */
/* V105 (Luc, 14/12 : « la 1re page doit avoir la zone d'identification ») : l'atelier perdait les marques p.hors et p.espace au rechargement ; Bienvenue passait alors devant
   l'Accueil (et l'Accueil, plus en tête, n'était plus dessiné comme un accueil : ses touches écrasées). Chaque fois : les pages de l'entrée retrouvent leurs marques, l'Accueil repasse en tête */
const ESPACE_IDS = ['pp-choix', 'pp-mesjeux', 'pp-aucun', 'pp-creation', 'pp-acheter'], HORS_IDS = ['pp-ami', 'pp-ami-fin'];
function reparerEspace(J){ const ps = J.pages || []; if(!J.parcours || !J.parcours.espace) return;
  ps.forEach(p => { if(ESPACE_IDS.includes(p.id)){ p.hors = true; p.espace = true; } else if(HORS_IDS.includes(p.id)) p.hors = true; });
  const acc = ps.find(p => p.id === 'pp-accueil' && !p.cote) || ps.find(p => !p.cote && !p.hors); if(!acc) return; acc.espace = true;
  if(ps.filter(p => !p.cote)[0] !== acc){ ps.splice(ps.indexOf(acc), 1); ps.unshift(acc); replacerAccueil(acc); } }   // l'Accueil : la 1re page, toujours (avant Bienvenue et avant le parcours)
function replacerAccueil(p){   // V105 : pendant que l'Accueil n'était plus en tête, ses touches (S'identifier, Créer un compte…) étaient dessinées en bas, à part ; les décalages faits là n'ont plus de sens :
  const E = p.elements || [], M = p.mises || (p.mises = {}), bas = E.filter(e => e.type === 'touche' && zoneDe(e, false) === 'bas'); if(!bas.length) return;   // elles reviennent sous les textes, dans leur ordre
  ['tel', 'pc'].forEach(f => { const m = M[f] || (M[f] = {}), y = e => +(m[e.id] || {}).y || 0;
    const y0 = Math.max(0, ...E.filter(e => !bas.includes(e) && e.zone !== 'tete' && e.zone !== 'etape').map(y)) + 1;
    bas.slice().sort((a, b) => y(a) - y(b)).forEach((e, k) => { const w = m[e.id] || (m[e.id] = {x: 5, y: 0, l: 90, h: 6, z: 3}); delete w.dx; delete w.dy; w.y = Math.round((y0 + k/10)*100)/100; }); }); }
const pageDe = (ctx, id) => (ctx.jeu && ctx.jeu.pages || []).find(p => p.id === id && !p.cote) || null;
function infoJeu(J, R){   // un jeu (ses réponses R) : son nom, où il en est, ses personnages ; null s'il n'a pas commencé
  const rien = v => v == null || v === '' || (Array.isArray(v) && !v.some(x => typeof x === 'string' ? x.trim() : x && (Object.values(x.ch || {}).some(y => String(y).trim()) || S(x.nom).trim())));
  if(!Object.keys(R).some(k => k[0] !== '_' && !rien(R[k]))) return null;
  const els = (J.pages || []).flatMap(p => p.elements || []), qn = els.find(e => e.type === 'question' && e.cle === 'nom'), nom = qn ? liste(R[qn.id]).filter(x => x.trim())[0] || '' : '';
  const E = (J.pages || []).filter(etapeDe), n = E.filter(p => (p.elements || []).some(e => e.id && (e.type === 'question' || e.type === 'photo' || e.type === 'fiche') && !rien(R[e.id]))).length;   // V108 : où il en est
  const fp = els.find(e => e.type === 'fiche' && e.sorte === 'personnage'), noms = fp ? fiches(R[fp.id]).map(f => S(f.ch.prenom || f.nom).trim()).filter(Boolean) : [];   // V108 : ses personnages
  const jx = R._jeu && typeof R._jeu === 'object' ? R._jeu : {};   // V110 : ce que l'atelier en dit (finalisé, son adresse)
  return {nom: nom || S(jx.nom), envoye: +R._envoye || 0, n, t: E.length, noms, fini: !!jx.fini, adresse: /^https?:\/\//.test(S(jx.adresse)) ? jx.adresse : ''}; }
function mesJeux(J){ const x = infoJeu(J, lire()); return x ? [x] : []; }   // le jeu de ce téléphone (avec un compte : ses réponses sont revenues ici), s'il a commencé
/* V110 (Luc, 15/12 : « Mes jeux = les jeux FINALISÉS seulement […] Création de jeu : en haut les jeux en cours de création, puis de quoi en commencer un nouveau ») :
   le jeu de ce téléphone (lire()), les autres jeux commencés ici et mis de côté par « Commencer un nouveau jeu » (K_AUTRES : leurs réponses), les jeux finis gardés (K_FINIS) */
const K_AUTRES = 'jeu-perso-autres', K_FINIS = 'jeu-perso-finis', K_SRV = 'jeu-perso-srv';
/* V116 (Luc, 17/12 : « quand je vais sur l'espace utilisateur, et que je suis dans l'espace de Luc Mareel, je puisse avoir tous les jeux qui sont dans l'atelier,
   qui sont connectés à mon adresse mail ») : la liste des jeux du compte (GET /compte/jeux : nom, finalisé, adresse), gardée sur le téléphone (K_SRV) ; chacun a sa carte,
   dans « Création de jeu » ou « Mes jeux » ; « Reprendre » le fait venir (GET /compte/jeux?jeu=<id>) et range celui d'avant à côté */
async function jeuxDuCompte(ctx){ if(!compte() || ctx.edition) return; const g = await api(ctx, '/compte/jeux', 'GET'); if(!g.ok || !g.d || !Array.isArray(g.d.jeux)) return;
  const t = JSON.stringify(g.d.jeux.slice(0, 40).map(x => ({jeu: S(x.jeu).slice(0, 40), nom: S(x.nom).slice(0, 80), fini: !!x.fini, adresse: /^https:\/\//.test(S(x.adresse)) ? S(x.adresse) : '', maj: +x.maj || 0})));
  let avant = ''; try{ avant = localStorage.getItem(K_SRV) || ''; localStorage.setItem(K_SRV, t); }catch(e){} return avant !== t; }
/* V116.1 (Luc, 17/12 : « Il a fallu que je me déconnecte et reconnecte pour voir les jeux. une simple actualisation n'a pas marché ») : « Création de jeu » et « Mes jeux »
   redemandent la liste du compte chaque fois qu'ils s'affichent (au plus toutes les 10 s), même rouverts directement après un rechargement ; la page se redessine si elle a changé */
let T_SRV = 0;
try{ document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && CTX && !CTX.edition && compte()){ T_SRV = 0; CTX.rendre(); } }); }catch(e){}   // le téléphone revient sur la page : la liste se remet à jour
function rafraichirJeux(ctx){ if(ctx.edition || !compte() || Date.now() - T_SRV < 10000) return; T_SRV = Date.now(); jeuxDuCompte(ctx).then(ch => { if(ch && CTX) CTX.rendre(); }).catch(() => {}); }
async function reprendreSrv(ctx, jid){ const g = await api(ctx, '/compte/jeux?jeu=' + encodeURIComponent(jid), 'GET'); if(!g.ok || !g.d || !g.d.concept) return false;
  const R = lire(), x = infoJeu(ctx.jeu, R);
  if(x && !x.fini){ const A = lireL(K_AUTRES).filter(y => { const z = y && y.R && infoJeu(ctx.jeu, y.R); return !z || S((y.R._jeu || {}).id) !== S((R._jeu || {}).id) || !S((R._jeu || {}).id); }); A.push({R}); ecrireL(K_AUTRES, A); }
  ecrireTout(R._srv ? {_srv: R._srv} : {}); await reprendre(g.d.concept, ctx.jeu);
  const R1 = lire(); if(!R1._jeu || typeof R1._jeu !== 'object') R1._jeu = {}; R1._jeu.id = jid; ecrireTout(R1); DIA.fil = []; return true; }
const lireL = k => { try{ const L = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(L) ? L.filter(x => x && typeof x === 'object') : []; }catch(e){ return []; } };
const ecrireL = (k, L) => { try{ localStorage.setItem(k, JSON.stringify(L.slice(-12))); }catch(e){} };
function listeJeux(J, quoi){ const L = [], x = infoJeu(J, lire()); if(x) L.push(Object.assign(x, {ou: 'ici'}));
  lireL(K_AUTRES).forEach((R, i) => { const y = R && R.R && infoJeu(J, R.R); if(y) L.push(Object.assign(y, {ou: 'autre', i})); });
  lireL(K_FINIS).forEach((f, i) => { if(f && f.nom) L.push({nom: S(f.nom), envoye: +f.envoye || 0, n: 0, t: 0, noms: Array.isArray(f.noms) ? f.noms.map(S) : [], fini: true, adresse: /^https?:\/\//.test(S(f.adresse)) ? f.adresse : '', ou: 'fini', i}); });
  if(compte()){ const ids = new Set(), noms = new Set(); const R0 = lire(); if(R0._jeu && R0._jeu.id && x) ids.add(S(R0._jeu.id));
    lireL(K_AUTRES).forEach(y => { if(y && y.R && y.R._jeu && y.R._jeu.id) ids.add(S(y.R._jeu.id)); });
    L.forEach(y => noms.add(S(y.nom).trim().toLowerCase()));
    lireL(K_SRV).forEach(s => { if(!s.jeu || ids.has(s.jeu)) return; const nm = S(s.nom).trim(); if(nm && noms.has(nm.toLowerCase()) && !L.some(y => y.ou === 'ici' && !S((R0._jeu || {}).id))) return;
      L.push({nom: nm, envoye: 0, n: 0, t: 0, noms: [], fini: !!s.fini, adresse: s.adresse || '', ou: 'srv', jeu: s.jeu}); }); }
  return quoi === 'fini' ? L.filter(y => y.fini) : quoi === 'encours' ? L.filter(y => !y.fini) : L; }
function nouveauJeuPf(ctx){   // « Commencer un nouveau jeu » : celui en cours est gardé (sur ce téléphone), on repart de l'étape 1, les cases vides
  const R = lire(), x = infoJeu(ctx.jeu, R);
  if(x && x.fini){ const F = lireL(K_FINIS); F.push({nom: x.nom, adresse: x.adresse, envoye: x.envoye, noms: x.noms}); ecrireL(K_FINIS, F); }
  else if(x){ const A = lireL(K_AUTRES); A.push({R}); ecrireL(K_AUTRES, A); }
  ecrireTout(R._srv ? {_srv: R._srv, _neuf: 1} : {_neuf: 1}); DIA.fil = []; const e1 = (ctx.pages || []).filter(etapeDe)[0]; if(e1) ctx.aller(e1.id); else ctx.rendre(); }
function reprendreAutre(ctx, i){   // un jeu mis de côté sur ce téléphone redevient le jeu en cours (celui d'avant est mis de côté à sa place)
  const A = lireL(K_AUTRES), y = A[i]; if(!y || !y.R) return; const R = lire(); A.splice(i, 1); if(infoJeu(ctx.jeu, R)) A.push({R}); ecrireL(K_AUTRES, A); ecrireTout(y.R); DIA.fil = []; }
function rendreCarte(n, el, ctx){
  let b = n.querySelector(':scope > .pf-ec');
  if(!b){ b = document.createElement('div'); b.className = 'pf-ec'; b.innerHTML = '<span class="pf-picto"></span><b class="pf-ec-t"></b><span class="pf-ec-s"></span>'; n.appendChild(b);
    n.setAttribute('role', 'button'); n.tabIndex = 0;
    const va = ev => { const c = CTX; if(!c || c.edition || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); const e = (c.p.elements || []).find(x => x.id === n.dataset.id); if(e && e.fonction) c.agir(e.fonction); };
    n.addEventListener('click', va); n.addEventListener('keydown', va); }
  const pi = b.querySelector('.pf-picto'), k = PICTOS[el.picto] ? el.picto : ''; if(pi.dataset.k !== k){ pi.dataset.k = k; pi.innerHTML = k ? PICTOS[k] : ''; } pi.hidden = !k;
  n.classList.toggle('plate', !el.fonction || el.fonction.type === 'rien');
  b.querySelector('.pf-ec-t').textContent = el.texte || ''; b.querySelector('.pf-ec-s').textContent = el.sous || ''; n.setAttribute('aria-label', el.texte || '');
  lettresPf(b.querySelector('.pf-ec-t'), el); cadrePf(b, el.cadre); }
/* V105 (Luc : « la carte n'est pas accessible […] tout doit être modifiable ») : une carte (Bienvenue) et les cartes de « Mes jeux » : la police, la couleur, le gras, l'italique
   de leur titre ; leur cadre (Plein, Flou, Sans ; son fond, son bord, ses coins) ; « Mes jeux » : l'allure de sa touche « Reprendre » (Pleine, Contour ; sa couleur) */
const COINS_PF = {carre: 0, arrondi: 16, rond: 30};
function lettresPf(t, el, pol0){ if(!t) return; const s = t.style; s.fontFamily = el.police && el.police !== pol0 ? FONTES[el.police] || '' : '';   // pol0 : la police d'origine de l'élément (le titre garde la sienne) s.color = /^#[0-9a-f]{3,8}$/i.test(el.couleur || '') ? el.couleur : '';
  s.fontWeight = el.gras === true ? '700' : el.gras === false ? '400' : ''; s.fontStyle = el.italique ? 'italic' : ''; }
function cadrePf(b, C){ const s = b.style; C = C && typeof C === 'object' ? C : {}; const hex = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '';
  b.classList.toggle('pf-c-sans', C.forme === 'sans'); b.classList.toggle('pf-c-flou', C.forme === 'flou');
  s.background = C.forme === 'sans' ? 'transparent' : hex(C.fond) ? (C.forme === 'flou' ? 'color-mix(in srgb, ' + C.fond + ' 55%, transparent)' : C.fond) : '';
  s.borderColor = C.forme !== 'sans' && hex(C.bord) ? C.bord : ''; s.borderRadius = COINS_PF[C.coins] != null ? COINS_PF[C.coins] + 'px' : ''; }
function toucheMj(bt, el){ const st = el.toucheStyle === 'plein' ? 'plein' : 'contour',   /* V109 : beige au départ, comme toutes les touches du parcours */ c = /^#[0-9a-f]{6}$/i.test(el.toucheCouleur || '') ? el.toucheCouleur : '';
  bt.classList.toggle('contour', st === 'contour'); if(c) bt.style.setProperty('--pf-vert', c); else bt.style.removeProperty('--pf-vert'); }
function rendreMesJeux(n, el, ctx){ const T = norm(ctx.jeu).textes, quoi = el.quoi === 'encours' ? 'encours' : 'fini'; rafraichirJeux(ctx);
  let box = n.querySelector(':scope > .pf-mj'); if(!box){ box = document.createElement('div'); box.className = 'pf-mj'; n.appendChild(box); }
  const L = ctx.edition ? [quoi === 'fini' ? {nom: S(el.exempleFini) || 'La nuit au manoir', envoye: 0, n: 0, t: 0, noms: ['Jean', 'Lise'], fini: true} : {nom: S(el.exemple) || T.mjExemple, envoye: 0, n: 3, t: 7, noms: ['Jean', 'Lise']}] : listeJeux(ctx.jeu, quoi);
  const mot = (k, k0) => S(el[k]) || T[k0], dateC = t => new Date(t).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'});
  /* V110 : chaque carte est dessinée d'après sa petite page (carteEnCours, carteFini : J.parcours.fenetres), chaque partie à sa place ; {nom}, {etat}, {n}, {t}, {noms} remplacés */
  const W = fenDe(ctx.jeu, quoi === 'fini' ? 'carteFini' : 'carteEnCours'), sc = n.closest('#scene') || document.documentElement, f = innerWidth <= LARGE ? 'tel' : 'pc';
  const B = (W && W.boite && W.boite[f]) || {l: 90, h: 22}, larg = n.clientWidth || box.clientWidth || 300, haut = Math.max(90, Math.round((f === 'pc' ? 160/24 : 210/27)*(+B.h || (f === 'pc' ? 24 : 27))));   /* sa hauteur suit celle réglée dans sa petite page (la place de ses lignes, quelle que soit la largeur) */
  const sig = JSON.stringify([L, W, larg, haut, el.envoyeLe, el.envoye, el.enCours, el.sansNom, el.vide]); if(box.dataset.sig === sig && box.firstChild) return; box.dataset.sig = sig;
  box.replaceChildren();
  if(!L.length && quoi === 'encours'){ const p = document.createElement('p'); p.className = 'pf-mj-rien'; p.textContent = mot('vide', 'mjAucunEnCours'); box.appendChild(p); return; }
  L.forEach((x, i) => { const etat = x.fini ? '' : x.envoye ? (S(el.envoyeLe) || (S(el.envoye) ? S(el.envoye) : T.mjEnvoyeLe)).replace('{date}', dateC(x.envoye)) : mot('enCours', 'mjEnCours');
    const sub = t => String(t || '').replace(/\{nom\}/g, x.nom || mot('sansNom', 'mjSansNom')).replace(/\{etat\}/g, etat).replace(/\{n\}/g, x.n).replace(/\{t\}/g, x.t).replace(/\{noms\}/g, (x.noms || []).join(', '));
    const c = document.createElement('div'); c.className = 'pf-mj-c fenc'; c.style.height = haut + 'px'; box.appendChild(c);
    if(!W || !ctx.dessinerFen) return;
    const cacher = []; if(!(x.noms || []).length) cacher.push('persos'); if(!x.t) cacher.push('avance'); if(x.fini && !x.adresse && !ctx.edition) cacher.push('jouer');
    const Wv = Object.assign({}, W, {elements: W.elements.map(e => e.type === 'texte' || e.type === 'touche' ? Object.assign({}, e, {texte: sub(e.texte)}) : e)});
    const go = async () => { if(ctx.edition) return; if(x.ou === 'srv' && !(await reprendreSrv(ctx, x.jeu))) return; if(x.ou === 'autre') reprendreAutre(ctx, x.i); ctx.agir({type: 'creerJeu'}); };
    const voir = async () => { if(ctx.edition) return; if(x.ou === 'srv' && !(await reprendreSrv(ctx, x.jeu))) return; if(x.ou === 'autre'){ reprendreAutre(ctx, x.i); } const p = (ctx.pages || []).find(q => (q.elements || []).some(e => e.type === 'recap')); if(p) ctx.aller(p.id); };
    const jouer = () => { if(ctx.edition || !x.adresse) return; try{ (window.top || window).location.href = x.adresse; }catch(e){ location.href = x.adresse; } };
    const inner = document.createElement('div'); c.appendChild(inner);
    ctx.dessinerFen(inner, Wv, {cacher, actions: {reprendre: go, voir, jouer, fermer: () => {}, rien: () => {}}});
    const s = inner.style; s.left = '0'; s.top = '0'; s.width = '100%'; s.height = '100%';
    /* la page du parcours range ses éléments en colonne (.pf .el … !important) : dans la carte, chaque partie garde la place réglée dans sa petite page */
    inner.querySelectorAll(':scope > .el').forEach(e => { const t = e.style; ['left', 'top', 'width', 'height', 'min-height', 'z-index'].forEach(k => { const v = t.getPropertyValue(k); if(v) t.setProperty(k, v, 'important'); }); });
    inner.querySelectorAll('[data-action="reprendre"]').forEach(b => { b.dataset.mj = i; b.classList.add('pf-mj-go'); }); inner.querySelectorAll('[data-action="voir"]').forEach(b => { b.dataset.mjv = i; b.classList.add('pf-mj-voir'); }); inner.querySelectorAll('[data-action="jouer"]').forEach(b => { b.dataset.mjj = i; });   // (les essais les trouvent ainsi)
    inner.querySelectorAll('.r-picto').forEach(p => { const e0 = W.elements.find(e => e.role === 'picto'); if(e0 && !e0.image){ p.classList.add('pf-mj-pic'); p.innerHTML = PICTOS[e0.picto] || PICTOS.livre; } });
  }); }
function ajouterEspace(J){   // une fois : les pages de l'entrée (ce que Luc retire ensuite ne revient pas : J.parcours.espace)
  const X = J.parcours || (J.parcours = {}); if(X.espace) return; X.espace = 104; const ps = J.pages || (J.pages = []), acc = ps.find(p => !p.cote && !p.hors);
  if(acc){ acc.espace = true; const t = (acc.elements || []).find(e => e.type === 'texte' && e.style === 'titre' && (e.texte || '').trim() === 'Créons ton jeu'); if(t){ t.texte = norm(J).textes.marque; t.marque = true; const m = (acc.mises || {}).pc || {}; if(m[t.id] && +m[t.id].taille > 66) m[t.id].taille = 66; } }   // un mot plus long que « Créons ton jeu » : il tient sur une ligne   // l'accueil : le nom de l'application
  const T = norm(J).textes, e1 = ps.filter(etapeDe)[0];
  if(e1 && !(e1.elements || []).some(e => e.type === 'touche' && e.fonction && e.fonction.type === 'retour')){ const id = e1.id + '-t-retour'; e1.elements = e1.elements || []; e1.mises = e1.mises || {tel: {}, pc: {}};   // l'étape 1 a maintenant d'où venir : « ← Retour » (vers « Bienvenue »)
    e1.elements.push({id, type: 'touche', texte: T.retour, fonction: {type: 'retour'}, police: 'arial', zone: 'etape'}); ['tel', 'pc'].forEach(f => { e1.mises[f] = e1.mises[f] || {}; e1.mises[f][id] = {x: 0, y: -30, l: f === 'tel' ? 30 : 20, h: 5, z: 0, taille: f === 'tel' ? 13 : 15}; }); }
  const pg = (id, nom, L, larg) => { if(ps.some(p => p.id === id)) return; const p = {id, nom, hors: true, espace: true, fonds: [{id: 'fd-' + id, nom: '', couleur: '#fff7e8', image: '', vide: true}], elements: [], mises: {tel: {}, pc: {}}};
    const pose = (e, k, y, tel, pc) => { e.id = id + '-' + k; p.elements.push(e); p.mises.tel[e.id] = Object.assign({x: 5, y, l: 90, h: 6, z: 0}, tel); p.mises.pc[e.id] = Object.assign({x: 20, y, l: 60, h: 6, z: 0}, pc); };
    pose({type: 'touche', texte: T.emploi, fonction: {type: 'emploi'}, police: 'arial', zone: 'tete', pile: true}, 't-emploi', -40, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'touche', texte: T.ia, fonction: {type: 'ia'}, police: 'arial', zone: 'tete', pile: true}, 't-ia', -38, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'touche', texte: T.espace, fonction: {type: 'espace'}, police: 'arial', zone: 'tete'}, 't-espace', -36, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    pose({type: 'touche', texte: T.retour, fonction: {type: 'precedente'}, police: 'arial', zone: 'etape'}, 't-retour', -30, {l: 30, h: 5, taille: 13}, {l: 20, h: 5, taille: 15});
    L.forEach((e, i) => { const t = e.taille || {}, al = e.align ? {align: e.align} : {}; delete e.taille; delete e.align; pose(e, String(i), i*6, Object.assign({z: i, taille: t.tel || 16}, al), Object.assign({z: i, taille: t.pc || 17}, al)); });
    ps.push(p); };
  const Ti = (t, tel, pc, plus) => Object.assign({type: 'texte', style: 'titre', texte: t, police: 'georgia', taille: {tel, pc}, align: 'center'}, plus || {}), Tx = (t, plus) => Object.assign({type: 'texte', style: 'normal', texte: t, police: 'arial'}, plus || {});
  const Ca = (t, s, picto, f) => ({type: 'carte', texte: t, sous: s, picto, fonction: {type: f}, police: 'georgia', taille: {tel: 20, pc: 24}});
  const To = (t, f) => ({type: 'touche', texte: t, fonction: {type: f}, police: 'arial', dansPage: true, taille: {tel: 17, pc: 17}});
  pg('pp-choix', 'Bienvenue', [Ti('Bienvenue', 38, 64), Tx('✦', {regle: true}), Ca('Accéder à mes jeux', 'Retrouve tes enquêtes et reprends une partie.', 'livre', 'mesjeux'),
    Ca('Créer un nouveau jeu', 'Transforme tes photos et tes souvenirs en énigmes.', 'maison', 'creerJeu'), Ca('Acheter un nouveau jeu', 'Choisis une aventure à thème prête à jouer.', 'boutique', 'acheter')]);
  pg('pp-mesjeux', 'Mes jeux', [Ti('Mes jeux', 34, 52), {type: 'mesjeux', texte: '', police: 'arial'}, To('Créer un nouveau jeu', 'creerJeu'), Object.assign(To('Acheter un nouveau jeu', 'acheter'), {})]);
  pg('pp-aucun', 'Mes jeux : aucun jeu', [Ti('Mes jeux', 34, 52), Tx('Aucun jeu actuellement.', {align: 'center'}), To('Créer un nouveau jeu', 'creerJeu'), To('Acheter un nouveau jeu', 'acheter')]);
  pg('pp-acheter', 'Acheter un nouveau jeu', [Ca('Acheter un nouveau jeu', 'Cette page est en cours de création.', 'boutique', 'rien')]); }
/* ---------- V104 E (Luc, 13/12 : « Le créateur du jeu n'est pas toujours avec la personne à photographier ») : demander les photos à quelqu'un d'autre.
   Le créateur coche ce qu'il demande (les personnages, l'animal, les pièces, les cachettes, « Autre »), écrit son message, l'envoie par texto, e-mail, « Partager »
   ou « Copier le lien » : SA messagerie s'ouvre ; le serveur ne voit jamais le numéro ni l'adresse. L'ami ouvre le lien (#photos=<jeton>) : la page de l'ami
   (pp-ami, une page du parcours « hors parcours », modifiable dans l'atelier), les photos demandées, « Envoyer les photos », « Validez-vous… ? » Oui / Non.
   Le créateur, à sa prochaine visite (ou tout de suite), reçoit les photos à leur place et le message « reçues » (tout, ou ce qui manque), jusqu'à ce qu'il le ferme.
   Serveur : /demande/* (Serveur Cloudflare/src/index.js, Durable Object DemandePhotos, effacé à 30 jours). ---------- */
const K_DEM = 'jeu-perso-demandes', K_AMI = 'jeu-perso-ami';
const lireDem = () => { try{ const L = JSON.parse(localStorage.getItem(K_DEM) || '[]'); return Array.isArray(L) ? L.filter(x => x && typeof x.suivi === 'string') : []; }catch(e){ return []; } };
const ecrireDem = L => { try{ localStorage.setItem(K_DEM, JSON.stringify(L.slice(-40))); }catch(e){} };
let DEM = {items: [], coches: new Set(), autre: false, autreTxt: '', msg: '', n: 0, cache: {}}, RECU = null, DERNIER_LIEN = '';
const AMI = {jeton: (() => { try{ const m = /(?:^#|&)photos=([0-9a-f]{64})(?=&|$)/.exec(location.hash); return m ? m[1] : ''; }catch(e){ return ''; } })(), etat: 'charge', d: null, ph: {}};
const angleLib = a => { const x = ANGLES.concat(ANGLES_CHIEN).find(y => y[0] === a); return x ? x[1] : a; };
const groupe = sorte => sorte === 'personnage' || sorte === 'animal' ? 'persos' : sorte === 'piece' ? 'pieces' : sorte === 'cachette' ? 'cachettes' : '';
function itemsDem(J){   // ce qu'on peut demander : chaque personnage, l'animal, chaque pièce, chaque cachette saisis dans le parcours ; sans nom : « L'animal », « Une cachette »…
  const T = norm(J).textes, R = lire(), L = [];   // (retouche du 14/12) une pièce ou une cachette pas du tout saisie n'apparaît pas ; l'animal et les personnages (leurs cases photo) restent
  (J.pages || []).filter(p => !p.cote && !p.hors).forEach(p => (p.elements || []).forEach(e => { if(e.type !== 'fiche') return; const F = FICHES[e.sorte] || FICHES.personnage;
    let fl = fiches(R[e.id]);
    if(!fl.length && F.depart && !R['_dep_' + e.id]){ fl = F.depart.map(nom => ({id: nid(), nom, ch: {}, ph: {}, phs: []})); poser(e.id, fl); poser('_dep_' + e.id, 1); }   // les pièces proposées (L'entrée, Le séjour…)
    if(!fl.length && F.angles){ fl = [{id: nid(), nom: '', ch: {}, ph: {}, phs: []}]; poser(e.id, fl); }   // un personnage, l'animal : leurs cases photo sont là
    fl.forEach((f, i) => { const nom = (S(f.ch.prenom) || S(f.nom) || S(f.ch.nom)).trim(), rien = !nom && !Object.values(f.ch).some(v => S(v).trim()) && !Object.values(f.ph).some(Boolean) && !f.phs.some(Boolean);
      if(rien && !F.angles) return;
      const avec = {personnage: T.demPerso, animal: T.demAnimal, piece: T.demPiece, cachette: T.demCachette}[e.sorte] || T.demPerso, sans = {personnage: T.demPerso0, animal: T.demAnimal0, piece: T.demPiece0, cachette: T.demCachette0}[e.sorte] || T.demPerso0;
      const lib = (nom ? avec.replace('{nom}', nom) : sans).replace('{n}', i + 1);
      L.push({id: e.id + '_' + f.id, lib, court: nom || lib, sorte: e.sorte, angles: F.angles ? F.angles.map(a => a[0]) : [], g: groupe(e.sorte), anon: !nom}); }); }));
  /* V117 (Luc, 17/12 : « quand on demande les photos, on peut peut-être aussi demander les souvenirs. Ça peut faire aussi partie des éléments à cocher ») : chaque question des souvenirs */
  (J.pages || []).filter(p => !p.cote && !p.hors).forEach(p => (p.elements || []).forEach(e => { if(e.type !== 'question' || !['date', 'surnom', 'souvenir', 'objet'].includes(e.cle)) return; const lib = S(e.texte).trim() || e.cle;
    L.push({id: e.id, lib, court: lib, sorte: 'souvenir', angles: [], g: 'souvenirs', anon: false}); }));
  return L; }
function ouvrirDem(ctx, pour, manques){
  const J = ctx.jeu; let items = itemsDem(J), autre = false;
  if(manques){ const M = new Map(manques.map(m => [m.element, m])); autre = M.has('autre'); items = items.filter(x => M.has(x.id)).map(x => { const m = M.get(x.id); return Object.assign({}, x, {angles: x.angles.length ? x.angles.filter(a => (m.angles || []).includes(a)) : []}); }); }
  DEM = {items, coches: new Set(items.filter(x => manques || (x.g === pour && !x.anon)).map(x => x.id)), autre, autreTxt: '', msg: '', n: DEM.n + 1, cache: {}};
  dlg = 'demande'; ctx.rendre(); }
function listeDemHtml(o){ const T = o.T || TEXTES0;
  const L = o.edition ? [{id: 'a', lib: T.demPerso.replace('{n}', 1).replace('{nom}', 'Léa'), g: 'persos'}, {id: 'b', lib: T.demAnimal0, g: 'persos'}, {id: 'c', lib: T.demPiece.replace('{nom}', 'Cuisine'), g: 'pieces'}, {id: 'd', lib: T.demCachette.replace('{nom}', 'Sous l’escalier'), g: 'cachettes'}] : DEM.items;
  const coche = x => o.edition ? x.g === 'persos' : DEM.coches.has(x.id);
  return L.map((x, i) => `<label class="pf-coche"><input type="checkbox" data-dc="${esc(x.id)}"${coche(x) ? ' checked' : ''}${o.edition ? ' tabindex="-1"' : ''}><span>${esc(x.lib)}${x.angles && x.angles.length && x.angles.length < (x.sorte === 'animal' ? 3 : 8) ? ' <small>(' + esc(x.angles.map(a => angleLib(a).toLowerCase()).join(', ')) + ')</small>' : ''}</span></label>`).join('')
    + `<label class="pf-coche pf-autre"><input type="checkbox" data-dc="autre"${!o.edition && DEM.autre ? ' checked' : ''}${o.edition ? ' tabindex="-1"' : ''}><span>${esc(T.demAutre)}</span></label>`
    + `<input class="pf-autre-t" data-dautre type="text" placeholder="${esc(T.demAutrePh)}" value="${esc(o.edition ? '' : DEM.autreTxt)}"${o.edition ? ' readonly tabindex="-1"' : ''}>`; }
function brancherDem(voile){ const z = voile.querySelector('.pf-dem'); if(!z) return;
  z.addEventListener('change', ev => { const c = ev.target.closest('[data-dc]'); if(!c) return; const id = c.dataset.dc; if(id === 'autre') DEM.autre = c.checked; else if(c.checked) DEM.coches.add(id); else DEM.coches.delete(id); });
  z.addEventListener('input', ev => { if(ev.target.hasAttribute('data-dautre')){ DEM.autreTxt = ev.target.value; if(ev.target.value.trim() && !DEM.autre){ DEM.autre = true; const c = z.querySelector('[data-dc="autre"]'); if(c) c.checked = true; } } }); }
const lienAmi = (J, jeton) => location.origin + '/' + (((J.parcours || {}).lien || {}).adresse || ADRESSE0) + '/#photos=' + jeton;
function ouvrirLien(u){ DERNIER_LIEN = u; const a = document.createElement('a'); a.href = u; a.target = '_top'; a.rel = 'noopener'; document.body.appendChild(a); try{ a.click(); }catch(e){} a.remove(); }
async function partirDem(ctx, comment, etat, T){
  const liste = DEM.items.filter(x => DEM.coches.has(x.id)).map(x => ({id: x.id, lib: x.court, sorte: x.sorte, angles: x.angles}));
  if(DEM.autre) liste.push({id: 'autre', lib: T.demAutre, sorte: 'autre', texte: DEM.autreTxt.trim()});
  if(!liste.length){ etat(T.demRien); return; }
  const em = fenDe(ctx.jeu, 'demande').elements.find(e => e.role === 'message'), msg = (DEM.msg || '').trim() || S(em && em.texte).trim() || T.demMsgPh;   // vide : le texte proposé (écrit dans l'atelier)
  const sig = JSON.stringify([liste, msg]);
  if(DEM.cache.sig !== sig){ etat(T.attente); const r = await api(ctx, '/demande/creer', 'POST', {liste, message: msg}); if(!r.ok){ etat(r.erreur); return; }
    DEM.cache = {sig, lien: lienAmi(ctx.jeu, r.d.jeton)}; const L = lireDem(); L.push({suivi: r.d.suivi, cree: Date.now(), expire: +r.d.expire || 0, liste, recu: 0, vu: 0}); ecrireDem(L); }
  const lien = DEM.cache.lien, texte = msg + '\n' + lien; etat('');
  /* V105 (Luc : « le message est prêt s'affiche alors que, sur un ordinateur, rien ne s'ouvre ») : ne dire que ce qui est vrai. Un texto sur un téléphone : sa messagerie s'ouvre ;
     sur un ordinateur, les textos ne partent pas : le lien est copié tout de suite. Un e-mail : la messagerie devrait s'ouvrir, et le lien est copié au cas où. Mots réglables dans l'atelier */
  if(comment === 'sms'){ if(estTelephone()){ ouvrirLien('sms:?&body=' + encodeURIComponent(texte)); etat(T.demSmsTel); } else { DERNIER_LIEN = lien; const ok = await copierTexte(texte); etat(ok ? T.demSmsPc : lien); } return; }   // le numéro : la personne le choisit dans SA messagerie (le serveur ne le voit jamais)
  if(comment === 'mail'){ ouvrirLien('mailto:?subject=' + encodeURIComponent(T.demSujet) + '&body=' + encodeURIComponent(texte)); DERNIER_LIEN = lien; const ok = await copierTexte(texte); etat(ok ? T.demMailOk : T.demMailOk.replace(/ Si rien[\s\S]*$/, '') + ' ' + lien); return; }
  if(comment === 'partager'){ DERNIER_LIEN = lien; let ok = false; try{ await navigator.share({title: T.demSujet, text: msg, url: lien}); ok = true; }catch(e){} etat(ok ? T.demPartageOk : ''); return; }
  DERNIER_LIEN = lien; const ok = await copierTexte(texte); etat(ok ? T.demCopie : lien); }
const estTelephone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1 && !!window.matchMedia && matchMedia('(pointer: coarse)').matches);
async function copierTexte(texte){ try{ await navigator.clipboard.writeText(texte); return true; }catch(e){ const t = document.createElement('textarea'); t.value = texte; document.body.appendChild(t); t.select(); let ok = false; try{ ok = document.execCommand('copy'); }catch(e2){} t.remove(); return ok; } }
/* la page de l'ami : ce qui est demandé, les mêmes cases photo (un personnage : ses 8 angles et les mannequins ; une pièce : plusieurs photos, sans mannequin) */
const lireAmi = () => { try{ const o = JSON.parse(localStorage.getItem(K_AMI) || 'null'); return o && o.jeton === AMI.jeton && o.ph && typeof o.ph === 'object' ? o.ph : {}; }catch(e){ return {}; } };
const ecrireAmi = () => { try{ localStorage.setItem(K_AMI, JSON.stringify({jeton: AMI.jeton, ph: AMI.ph})); }catch(e){} };
async function chargerAmi(ctx){ if(chargerAmi.en) return; chargerAmi.en = true;
  const r = await api(ctx, '/demande/' + AMI.jeton, 'GET');
  if(!r.ok){ AMI.etat = 'perdu'; ctx.rendre(); return; }
  AMI.d = r.d; AMI.etat = r.d.envoye ? 'envoye' : 'ok'; AMI.ph = lireAmi();
  const cles = []; Object.values(AMI.ph).forEach(v => (Array.isArray(v) ? v : [v]).forEach(k => { if(typeof k === 'string' && k.startsWith('idb:') && !PH.has(k)) cles.push(k); }));
  const d = cles.length ? await idb() : null; if(d) await Promise.all(cles.map(k => new Promise(ok => { try{ const q = d.transaction('photos').objectStore('photos').get(k); q.onsuccess = () => { if(q.result) PH.set(k, q.result); ok(); }; q.onerror = ok; }catch(e){ ok(); } })));
  ctx.rendre(); }
const AMI_EX = {message: 'Bonjour ! Peux-tu prendre ces photos pour le jeu que je prépare ? Merci !', liste: [{id: 'x1', lib: 'Léa', sorte: 'personnage', angles: ANGLES.map(a => a[0])}, {id: 'x2', lib: 'La cuisine', sorte: 'piece', angles: []}]};
function rendreAmi(n, el, ctx){
  const T = norm(ctx.jeu).textes, box = n.querySelector(':scope > .pf-ami') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-ami'}));
  const net = t => `<p class="pf-ami-etat">${esc(t)}</p>`;
  if(!ctx.edition && !AMI.jeton){ box.innerHTML = net(S(el.fini) || T.amiFini); return; }
  if(!ctx.edition && AMI.etat === 'charge'){ box.innerHTML = net(T.amiCharge); chargerAmi(ctx); return; }
  if(!ctx.edition && AMI.etat === 'perdu'){ box.innerHTML = net(S(el.fini) || T.amiFini); return; }
  if(!ctx.edition && AMI.etat === 'envoye'){ box.innerHTML = net(S(el.deja) || T.amiDeja); return; }
  const D = ctx.edition ? AMI_EX : AMI.d, P = ctx.edition ? {} : AMI.ph, gens = D.liste.some(x => x.sorte === 'personnage' || x.sorte === 'animal'), maison = D.liste.some(x => x.sorte === 'piece' || x.sorte === 'cachette');
  const souv = D.liste.some(x => x.sorte === 'souvenir'), intro = !gens && !maison && souv ? S(el.texteSouv) || 'Nous aimerions connaître quelques souvenirs de votre famille.' : gens && maison ? S(el.texteTous) || 'Nous désirons prendre des photos de vous et de votre maison.' : maison ? S(el.texteMaison) || 'Nous désirons prendre des photos de votre maison.' : S(el.texteGens) || 'Nous désirons prendre des photos de vous.';
  let h = `<p class="pf-ami-intro">${esc(intro)}</p>` + (S(D.message).trim() ? `<span class="pf-lib">${esc(S(el.libMessage) || 'Son message :')}</span><blockquote class="pf-ami-msg">${esc(D.message)}</blockquote>` : '');
  D.liste.forEach((x, i) => { const sorte = x.sorte === 'animal' ? 'chien' : 'tete';
    if(x.sorte === 'souvenir'){ h += `<div class="pf-ami-it"><h3>${esc(x.lib)}</h3><textarea class="pf-ami-tx" rows="3" data-amitx="${i}" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:8px;border-radius:10px;border:1.5px solid #9bb">${esc(S(P['tx|' + x.id]))}</textarea></div>`; return; }   // V117 : un souvenir s'écrit
    h += `<div class="pf-ami-it"><h3>${esc(x.lib)}${x.sorte === 'autre' && S(x.texte) ? ' : ' + esc(x.texte) : ''}</h3><div class="pf-phs">`;
    if(x.angles && x.angles.length) h += x.angles.map(a => { const k = P[x.id + '|' + a]; return k ? `<span class="pf-phw a">${casePh(i + ':' + a, angleLib(a), sorte, a, k)}${phX(i + ':' + a, k)}</span>` : casePh(i + ':' + a, angleLib(a), sorte, a, ''); }).join('');
    else { const L = (P[x.id] || []).filter(Boolean); h += L.map((k, j) => caseL(i + ':#' + j, '', 'tete', '', k)).join('') + casePh(i + ':#+', L.length ? '' : '', 'tete', '', ''); }
    h += '</div></div>'; });
  box.innerHTML = h;
  if(ctx.edition) return;
  box.oninput = ev => { const t = ev.target.closest('[data-amitx]'); if(!t) return; const x = D.liste[+t.dataset.amitx]; if(!x) return; AMI.ph['tx|' + x.id] = t.value.slice(0, 1000); ecrireAmi(); };
  box.onclick = async ev => { const b = ev.target.closest('button'); if(!b) return; ev.stopPropagation();
    if(b.dataset.phx){ const [i, a] = b.dataset.phx.split(':'), x = D.liste[+i]; if(!x) return; if(a[0] === '#'){ const L = (AMI.ph[x.id] || []).filter(Boolean); L.splice(+a.slice(1), 1); AMI.ph[x.id] = L; } else delete AMI.ph[x.id + '|' + a]; ecrireAmi(); rendreAmi(n, el, ctx); return; }
    if(b.dataset.ph){ const [i, a] = b.dataset.ph.split(':'), x = D.liste[+i]; if(!x) return;
      const prise = async seule => { const V = listePh(await prendre({guide: x.sorte === 'personnage' ? 'visage' : '', aide: x.lib + (a[0] === '#' ? '' : ' — ' + angleLib(a)), plusieurs: !seule}, ctx)); if(!V.length) return;
        let trop = 0; const vides = x.angles && x.angles.length ? x.angles.filter(y => y !== a && !AMI.ph[x.id + '|' + y]) : [];   // V109 : plusieurs photos, dans les cases vides, dans l'ordre
        for(let q = 0; q < V.length; q++){ const k = await garderPhoto(V[q]);
          if(a[0] === '#'){ const L = (AMI.ph[x.id] || []).filter(Boolean); L[q === 0 && a !== '#+' ? +a.slice(1) : L.length] = k; AMI.ph[x.id] = L; }
          else if(q === 0) AMI.ph[x.id + '|' + a] = k; else if(vides.length) AMI.ph[x.id + '|' + vides.shift()] = k; else trop++; }
        ecrireAmi(); rendreAmi(n, el, ctx); if(trop) avisPf(norm(ctx.jeu).textes.photosTrop.replace('{n}', trop)); };
      if(b.classList.contains('pris')){ const im = b.querySelector('img'), y = b.parentNode.querySelector('[data-phx]'); voirPh(im ? im.src : '', {de: b, T: norm(ctx.jeu).textes, reprendre: () => prise(true), supprimer: () => { if(y) y.click(); }}); return; }
      prise(false); } };
}
async function envoyerAmi(ctx, etat, T){   // « Oui » : chaque photo part (une à une), puis la demande est close ; la page « Merci »
  if(envoyerAmi.en || !AMI.d) return; const L = [];
  AMI.d.liste.forEach(x => { if(x.angles && x.angles.length) x.angles.forEach(a => { const k = AMI.ph[x.id + '|' + a]; if(k) L.push({element: x.id, angle: a, k}); }); else (AMI.ph[x.id] || []).filter(Boolean).forEach(k => L.push({element: x.id, angle: '', k})); });
  const TX = AMI.d.liste.filter(x => x.sorte === 'souvenir' && S(AMI.ph['tx|' + x.id]).trim());
  if(!L.length && !TX.length){ etat(T.amiAucune); return; }
  envoyerAmi.en = true;
  try{ for(const x of TX){ const r = await api(ctx, '/demande/' + AMI.jeton + '/texte', 'POST', {element: x.id, texte: S(AMI.ph['tx|' + x.id]).trim()}); if(!r.ok){ etat(r.erreur); return; } }   // V117 : les souvenirs écrits
    for(let i = 0; i < L.length; i++){ etat(T.amiEnvoi.replace('{n}', i + 1).replace('{t}', L.length)); const image = srcPh(L[i].k); if(!image) continue;
      const r = await api(ctx, '/demande/' + AMI.jeton + '/photo', 'POST', {element: L[i].element, angle: L[i].angle, image}); if(!r.ok){ etat(r.erreur); return; } }
    const v = await api(ctx, '/demande/' + AMI.jeton + '/valider', 'POST', {}); if(!v.ok){ etat(v.erreur); return; }
    AMI.etat = 'envoye'; try{ localStorage.removeItem(K_AMI); }catch(e){} dlg = '';
    if((ctx.pages0 || []).some(p => p.id === 'pp-ami-fin') || (ctx.jeu.pages || []).some(p => p.id === 'pp-ami-fin')) ctx.aller('pp-ami-fin'); else ctx.rendre(); }
  finally { envoyerAmi.en = false; } }
/* le créateur : les demandes qu'il a faites (sur ce téléphone, et celles de son compte) ; ce qui est arrivé va à sa place, puis le message */
function placerPhoto(J, R, element, angle, k){
  if(element !== 'autre'){ const u = element.indexOf('_'), eid = element.slice(0, u), fid = element.slice(u + 1), e = (J.pages || []).flatMap(p => p.elements || []).find(x => x.id === eid);
    if(e && e.type === 'fiche'){ const fl = fiches(R[eid]), f = fl.find(x => x.id === fid); if(f){ if(angle) f.ph[angle] = k; else f.phs = f.phs.filter(Boolean).concat(k); f.recu = 1; R[eid] = fl; return; } } }
  R._photosAmi = liste(R._photosAmi).filter(Boolean).concat(k); }   // « Autre » (ou une fiche retirée depuis) : dans le carnet, « Les autres photos reçues »
async function importer(ctx, x){ let de = 0;
  for(let tour = 0; tour < 30; tour++){ const r = await api(ctx, '/demande/photos', 'POST', {suivi: x.suivi, de}); if(!r.ok) return false;
    const R = lire(); Object.entries(r.d.textes || {}).forEach(([eid, t]) => { if(typeof t !== 'string' || !t.trim()) return; const Lq = liste(R[eid]).filter(v => S(v).trim()); if(!Lq.includes(t.trim())) Lq.push(t.trim()); R[eid] = Lq; });   // V117 : un souvenir reçu va dans sa question
    for(const ph of r.d.photos || []){ const k = await garderPhoto(ph.image); placerPhoto(ctx.jeu, R, S(ph.element), S(ph.angle), k); } ecrireTout(R);
    if(!r.d.suite) break; de = r.d.suite; }
  if(compte()) api(ctx, '/compte/concept', 'PUT', await concept(ctx.jeu));   // avec un compte : son concept a aussi les photos reçues
  return true; }
async function suivreDemandes(ctx){
  if(!ctx || ctx.edition || AMI.jeton || suivreDemandes.en) return; suivreDemandes.en = true;
  try{ let L = lireDem();
    if(compte()){ const r = await api(ctx, '/compte/demandes', 'GET'); if(r.ok) (r.d.demandes || []).forEach(d => { if(!L.some(x => x.suivi === d.suivi)) L.push({suivi: d.suivi, cree: d.cree, expire: d.expire, liste: d.liste, recu: 0, vu: d.vu ? 1 : 0}); }); }
    L = L.filter(x => !x.expire || x.expire > Date.now()); ecrireDem(L);
    const att = L.filter(x => !x.vu); if(!att.length || !ctx.serveur) return;
    const r = await api(ctx, '/demande/suivi', 'POST', {suivis: att.map(x => x.suivi).slice(0, 20)}); if(!r.ok) return;
    let change = false;
    for(const d of r.d.demandes || []){ const x = L.find(y => y.suivi === d.suivi); if(!x) continue;
      if(d.perdu){ L = L.filter(y => y !== x); continue; }
      if(!d.envoye) continue;
      if(!x.recu && await importer(ctx, x)){ x.recu = 1; change = true; }
      x.manques = d.manques || []; }
    ecrireDem(L); if(change) ctx.rendre();
    const a = L.find(x => x.recu && !x.vu);
    if(a && !RECU && !dlg){ RECU = {suivi: a.suivi, manques: (a.manques || []).map(m => ({element: m.element, lib: m.lib, angles: m.angles || []}))}; dlg = 'recu'; ctx.rendre(); }
  } finally { suivreDemandes.en = false; } }
function vuRecu(ctx, garder){ const R0 = RECU; if(!R0) return; RECU = null; const L = lireDem(), x = L.find(y => y.suivi === R0.suivi); if(x) x.vu = 1; ecrireDem(L);
  api(ctx, '/demande/vu', 'POST', {suivi: R0.suivi}); if(garder) return R0; dlg = ''; ctx.rendre(); setTimeout(() => suivreDemandes(ctx), 300); return R0; }
function relancer(ctx){ const R0 = vuRecu(ctx, true); if(!R0) return; ouvrirDem(ctx, '', R0.manques); }   // « Redemander ce qui manque » : un nouveau lien, la même fenêtre, cochée de ce qui manque
/* une fois (V_PF 104) : « Demander les photos à quelqu'un » au bout des personnages, des pièces, des cachettes ; la page de l'ami et sa page « Merci » (hors parcours) */
function ajouterAmi(J){ const T = norm(J).textes, ps = J.pages || [];
  ps.filter(p => !p.hors && (p.elements || []).some(e => e.type === 'fiche')).forEach(p => { const id = p.id + '-t-photosami'; if(p.elements.some(e => e.id === id)) return;
    const fs = p.elements.filter(e => e.type === 'fiche'); p.elements.push({id, type: 'touche', texte: T.demTouche, fonction: {type: 'photosAmi'}, police: 'arial', dansPage: true});
    ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; const y = Math.max(...fs.map(e => +((p.mises[f][e.id] || {}).y) || 0)); p.mises[f][id] = {x: f === 'tel' ? 5 : 20, y: y + .5, l: f === 'tel' ? 90 : 60, h: 6, z: p.elements.length, taille: 16}; }); });
  const pg = (id, nom, L) => { if(ps.some(p => p.id === id)) return; const p = {id, nom, hors: true, fonds: [{id: 'fd-' + id, nom: '', couleur: '#fff7e8', image: '', vide: true}], elements: [], mises: {tel: {}, pc: {}}};
    L.forEach((e, i) => { e.id = id.replace(/^pp-/, 'pe-') + '-' + i; p.elements.push(e); const t = e.taille || {}; delete e.taille;
      p.mises.tel[e.id] = {x: 5, y: i*6, l: 90, h: 6, z: i, taille: t.tel || (e.style === 'titre' ? 30 : 17)}; p.mises.pc[e.id] = {x: 20, y: i*6, l: 60, h: 6, z: i, taille: t.pc || (e.style === 'titre' ? 44 : 17)}; });
    ps.push(p); };
  pg('pp-ami', 'La page de l’ami (photos demandées)', [{type: 'texte', style: 'titre', texte: 'Quelqu’un désire créer un jeu qui nécessite votre intervention.', police: 'georgia', taille: {tel: 23, pc: 36}},   // (retouche du 14/12) le message se voit sans défiler
    {type: 'ami', texte: '', police: 'arial', texteGens: 'Nous désirons prendre des photos de vous.', texteMaison: 'Nous désirons prendre des photos de votre maison.', texteTous: 'Nous désirons prendre des photos de vous et de votre maison.', libMessage: 'Son message :', fini: T.amiFini, deja: T.amiDeja},
    {type: 'touche', texte: T.amiEnvoyer, fonction: {type: 'amiEnvoyer'}, police: 'arial'}]);
  pg('pp-ami-fin', 'La page de l’ami : merci', [{type: 'texte', style: 'titre', texte: 'Merci !', police: 'georgia'}, {type: 'texte', style: 'normal', texte: 'Vos photos sont envoyées. Elles arrivent dans le jeu de la personne qui vous les a demandées.', police: 'arial'}]);
  J.pages = ps; }
window.Parcours = Object.freeze({LARGE, rangerFen, choixMedias, voirPh, ajouterV109, ajouterV110, listeJeux, infoJeu, libellesSuivant, jeuDefaut, migrer, ajouterStyle, STYLES_IM, STYLE_IM0, N_EX, FEN_STY0, imStyle, stylesDe, fenSty, styleChoisi, panneauStyles, htmlPlanche, brancherPlanche, styleCSS, styleTouche, reparerEspace, estTelephone, copierTexte, ADRESSE0, ZONES, SI, zoneDe, FENS, NOMS_FEN, ROLES_PF, fenNeuve, decorer, QUESTIONS, ORDRE_IA, ANGLES, ANGLES_CHIEN, FICHES, STYLE0, TEXTES0, FONTES, tete, chien, mannequin: MQ, norm, reponses, liste, fiches, lire,
  rendre(scene, ctx){ CTX = ctx; rendre(scene, ctx); }, quitter(scene){ const pf = scene.querySelector(':scope > .pf'); if(pf) pf.remove(); const d = scene.querySelector(':scope > .pf-dlgs'); if(d) d.remove(); dlg = ''; },
  agir(f, ctx){ CTX = ctx; if(f.type === 'telecharger'){ telecharger(ctx.jeu); return true; } if(f.type === 'envoyer'){ envoi(ctx); return true; } if(f.type === 'passer'){ ctx.agir({type: 'suivant'}); return true; }
    if(f.type === 'iaHistoire'){ dlg = 'ia'; ctx.rendre(); return true; }   // V109 (Luc) : « Échanger avec l'IA pour imaginer l'histoire » (le carnet) : la conversation qui part des réponses déjà données
    if(FDLG.includes(f.type)){ dlg = f.type === 'espace' && compte() ? 'compte' : f.type; ctx.rendre(); return true; }
    if(f.type === 'precedente'){ if(!ctx.edition && window.Jeu && Jeu.retour && Jeu.retour()) return true; const a = (ctx.pages || [])[0]; if(a && (!ctx.page || ctx.page.id !== a.id)) ctx.aller(a.id); return true; }   // V104 F : « ← Retour » ; V109 (point 23) : comme la touche retour d'Android, sans jamais quitter (la pile des pages visitées)
    if(f.type === 'mesjeux'){ (async () => { if(!ctx.edition && await depuisServeur(ctx, false) === 'vide' && mesJeux(ctx.jeu).length) sauverBrouillon(); const v = listeJeux(ctx.jeu, 'fini').length ? 'pp-mesjeux' : 'pp-aucun'; if(pageDe(ctx, v)) ctx.aller(v); })(); return true; }   // V110 : les jeux finalisés
    if(f.type === 'creation'){ (async () => { if(!ctx.edition && await depuisServeur(ctx, false) === 'vide' && mesJeux(ctx.jeu).length) sauverBrouillon(); const c = pageDe(ctx, 'pp-creation'); if(c) ctx.aller(c.id); else { const e1 = (ctx.pages || []).filter(etapeDe)[0]; if(e1) ctx.aller(e1.id); } })(); return true; }   // V110 : « Création de jeu »
    if(f.type === 'nouveauJeu'){ if(!ctx.edition) nouveauJeuPf(ctx); return true; }   // V110 : « Commencer un nouveau jeu »   // V104 F : « Accéder à mes jeux »   // V108 : avec un compte, ce que garde le serveur s'il est plus récent
    if(f.type === 'creerJeu'){ const e1 = (ctx.pages || []).filter(etapeDe)[0]; if(e1) ctx.aller(e1.id); return true; }   // « Créer un nouveau jeu » : le parcours, tel qu'il est
    if(f.type === 'acheter'){ if(pageDe(ctx, 'pp-acheter')) ctx.aller('pp-acheter'); return true; }
    if(f.type === 'retour' && pageDe(ctx, 'pp-choix') && (ctx.pages || []).filter(etapeDe)[0] === ctx.p){ ctx.aller('pp-choix'); return true; }   // l'étape 1 revient au choix (« Bienvenue »)
    if(f.type === 'identifier' || f.type === 'inscrire'){ MODE = f.type === 'identifier' ? 'connexion' : 'creer'; APRES = 'etape'; dlg = compte() ? 'compte' : 'espace'; ctx.rendre(); return true; }   // V103 : Mon espace, sur son onglet
    if(f.type === 'reprendre'){ (async () => { if(!ctx.edition && await depuisServeur(ctx, false) === 'vide' && mesJeux(ctx.jeu).length) sauverBrouillon(); const e1 = pageDe(ctx, 'pp-choix') || (ctx.pages || []).filter(etapeDe)[0]; if(e1) ctx.aller(e1.id); })(); return true; }   // V108 : « Reprendre mon jeu » : « Bienvenue », puis « Mes jeux »
    if(f.type === 'photosAmi'){ const e = (ctx.p.elements || []).find(x => x.type === 'fiche'); ouvrirDem(ctx, e ? groupe(e.sorte) : 'persos'); return true; }   // V104 E : « Demander des photos »
    if(f.type === 'amiEnvoyer'){ dlg = 'amiValider'; ctx.rendre(); return true; }   // V104 E : l'ami envoie ses photos (après « Validez-vous… ? »)
    if(f.type === 'sanscompte'){ if(pageDe(ctx, 'pp-choix')) ctx.aller('pp-choix'); else ctx.agir({type: 'suivant'}); return true; } return false; },   // V104 F : puis « Bienvenue »   // V103 : « Ouvrir le mode d'emploi », « Discuter avec l'IA », « Ouvrir Mon espace »
  ouvrir(k){ dlg = k || ''; if(CTX) CTX.rendre(); }, dlg: () => dlg,
  fermer(){ dlg = ''; APRES = ''; if(PHOTO){ const P = PHOTO; PHOTO = null; P.ok(''); } if(CTX) CTX.rendre(); },   // V104 : la touche retour du téléphone ferme la fenêtre (comme sa ×)
  dia: () => DIA, cadreIA, compte, remplir, jsons, concept, ami: () => AMI.jeton, PICTOS, mesJeux, dernierLien: () => DERNIER_LIEN, recu: () => RECU, suivre: () => CTX && suivreDemandes(CTX)});
})();
