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
  {cle: 'occasion', lib: 'Pour quelle occasion ?', ph: 'Un anniversaire, Noël, une soirée en famille, un week-end…', page: 'jeu'},
  {cle: 'nom', lib: 'Le nom du jeu', ph: 'Ex. : Le mystère de la famille Martin', page: 'jeu'},
  {cle: 'ambiance', lib: 'L’ambiance du jeu', ph: 'Mystérieux, gai, qui fait un peu peur…', page: 'jeu'},
  {cle: 'theme', lib: 'Le thème désiré', ph: 'Les pirates, les détectives, la magie, l’espace…', page: 'jeu', plus: true},
  {cle: 'personnages', lib: 'Les personnages', fiche: 'personnage', page: 'personnages'},
  {cle: 'animal', lib: 'L’animal', fiche: 'animal', page: 'personnages'},
  {cle: 'date', lib: 'Une date importante (pour un code)', ph: 'Ex. : le 12 mars, l’anniversaire de mariage', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'surnom', lib: 'Un mot ou un surnom de la famille', ph: 'Ex. : Cannelle, le nom du chat', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'souvenir', lib: 'Un souvenir ou une blague de famille', ph: 'Ex. : les vacances où la tente s’est envolée', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'objet', lib: 'Un objet précieux de la maison', ph: 'Ex. : la boîte à musique de grand-mère', page: 'souvenirs', plus: true, groupe: 'souvenirs'},
  {cle: 'pieces', lib: 'Les pièces de la maison', fiche: 'piece', page: 'pieces'},
  {cle: 'cachettes', lib: 'Les cachettes', fiche: 'cachette', page: 'cachettes'}];
const ORDRE_IA = ['occasion', 'nom', 'ambiance', 'theme', 'personnages', 'animal', 'souvenirs', 'pieces', 'cachettes'];   // l'ordre des questions de l'IA (le même)
// les 8 angles d'une tête, tous les 45° (Luc : « de face, trois quarts droit, profil droit… ») ; un animal : 3 photos
const ANGLES = [['face', 'De face', 0], ['tqd', 'Trois quarts droit', 45], ['prd', 'Profil droit', 90], ['tqdd', 'Trois quarts dos droit', 135], ['dos', 'De dos', 180],
  ['tqdg', 'Trois quarts dos gauche', 225], ['prg', 'Profil gauche', 270], ['tqg', 'Trois quarts gauche', 315]];
const ANGLES_CHIEN = [['face', 'De face'], ['prg', 'Profil gauche'], ['prd', 'Profil droit']];
const FICHES = {
  personnage: {nom: 'Personnage', maxi: 8, ajout: 'Personnage', champs: [['prenom', 'Prénom', '', 1], ['age', 'Âge', '', 1], ['details', 'Détails sur ce personnage', 'Son caractère, ce qu’il aime, ses manies…', 0]],
    angles: ANGLES, libPhotos: 'Ses photos'},
  animal: {nom: 'Animal', maxi: 0, ajout: 'Animal', champs: [['nom', 'Son nom', '', 1], ['race', 'Sa race', '', 1], ['drole', 'Ce qu’il fait de drôle', 'Si vous avez un animal, vous pouvez l’intégrer dans l’histoire.', 0]],
    angles: ANGLES_CHIEN, chien: true, libPhotos: 'Ses photos', note: 'Pas d’inquiétude : si vous n’avez pas de photo, nous ferons avec la race.'},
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
const BOUSSOLE = '<svg class="pf-logo" width="42" height="42" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 1v8m0 30v8M1 24h8m30 0h8"/><path d="M12 36l7-17 17-7-7 17z" fill="#087365"/><path d="M19 19l17-7-7 17z" fill="#efb34d"/><circle cx="24" cy="24" r="2" fill="white"/></svg>';

/* ---------- les réponses : sur ce téléphone (localStorage), les photos à part (IndexedDB) ; jamais envoyées sans qu'on le demande ---------- */
const K_REP = 'jeu-perso-reponses';
const lire = () => { try{ return JSON.parse(localStorage.getItem(K_REP) || '{}') || {}; }catch(e){ return {}; } };
const ecrireTout = R => { try{ localStorage.setItem(K_REP, JSON.stringify(R)); }catch(e){} };
const poser = (id, v) => { const R = lire(); R[id] = v; ecrireTout(R); };
// une réponse d'avant (une seule valeur) devient une liste, sans rien perdre (Luc : « les touches + »)
const liste = v => Array.isArray(v) ? v.map(x => typeof x === 'string' ? x : '').slice() : typeof v === 'string' && v ? [v] : [];
const fiches = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object').map(x => ({id: S(x.id) || nid(), nom: S(x.nom), ch: x.ch && typeof x.ch === 'object' ? x.ch : {}, ph: x.ph && typeof x.ph === 'object' ? x.ph : {}, phs: liste(x.phs)})) : [];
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
const TEXTES0 = {marque: 'Sur la piste', emploi: 'Mode d’emploi', ia: 'Discuter avec l’IA', espace: 'Mon espace', etape: 'Étape {n} sur {t}', retour: '← Retour',
  emploiTitre: 'Mode d’emploi', emploiTexte: 'Réponds aux questions, page après page, et ajoute tes photos si tu en as. « + » ajoute une case. Rien ne part tant que tu n’envoies pas tes réponses.',
  iaTitre: 'Discuter avec l’IA', iaIntro: 'Je t’aide à imaginer ton jeu. Dis-moi pour quelle occasion tu le prépares.', iaPh: 'Ta réponse…', iaEnvoyer: 'Envoyer', iaRemplir: 'Remplir les cases avec ces réponses ?', iaOui: 'Oui, remplir', iaNon: 'Non merci',
  espaceTitre: 'Mon espace', espaceTexte: 'Crée ton compte pour retrouver tes réponses, tes photos et ton carnet, et reprendre plus tard.', espaceCreer: 'Créer mon compte', espaceConnexion: 'Me reconnecter',
  email: 'Adresse e-mail', mdp: 'Mot de passe', confirmation: 'Confirmation du mot de passe', oubli: 'Mot de passe oublié ? (bientôt)', deconnexion: 'Me déconnecter',
  envoiTitre: 'Envoyer tes réponses', envoiTexte: 'Pour les retrouver plus tard, crée ton compte. Tu peux aussi les envoyer sans compte.', envoiSans: 'Envoyer sans compte', envoye: 'C’est envoyé ✓ Merci !',
  vide: '—', modifier: 'Modifier', synthese: 'Ce que l’IA a retenu', enregistre: '✓ Réponse enregistrée',
  connecte: ' ✓', moi: 'Connecté : {email}', attente: 'Un instant…', envoiEnCours: 'Envoi…', errConf: 'Les deux mots de passe ne sont pas les mêmes.', errServeur: 'Le serveur n’est pas joignable pour l’instant.',
  errReseau: 'Le réseau ne répond pas.', errTrop: 'Trop d’essais : réessaie dans {n} min.', errRefus: 'Le serveur a refusé ({code}).',
  photoTitre: 'Ajouter une photo', photoPrendre: 'Prendre une photo', photoFichier: 'Choisir un fichier', photoCote: 'Changer de côté', errAppareil: 'L’appareil photo ne s’ouvre pas ici. Tu peux choisir un fichier.'};   // V103 (Luc) : la photo : l'appareil (avant ou arrière) ou un fichier   // V103 : plus aucun message écrit en dur
const norm = J => { const X = J && J.parcours && typeof J.parcours === 'object' ? J.parcours : {}; return {style: Object.assign({}, STYLE0, X.style || {}), textes: Object.assign({}, TEXTES0, X.textes || {})}; };
const FONTES = {georgia: 'Georgia,"Times New Roman",serif', arial: 'Arial,Helvetica,sans-serif', elegante: '"Cormorant Garamond",Georgia,serif', simple: 'Inter,system-ui,sans-serif', gravee: 'Cinzel,Georgia,serif',
  manuscrite: '"Dancing Script",cursive', machine: '"Special Elite","Courier New",monospace', gothique: 'UnifrakturMaguntia,Georgia,serif'};
const HEX = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '';

const CSS = `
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
.pf .el.pf-si-non{opacity:.45;outline:1px dashed currentColor}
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
.pf-plus{display:block;margin:2px 0 0;background:none;border:0;color:var(--pf-vert);font:600 20px/1 var(--pf-texte);cursor:pointer;padding:4px 8px;min-height:32px}
.pf-plus small{font:600 14px var(--pf-texte);margin-left:6px}
.pf-plus:hover{color:var(--pf-etiquette)}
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
.pf .el.touche.pf-ret{background:transparent;color:var(--pf-vert);border:1.5px solid var(--pf-vert);border-radius:14px;padding:15px 22px;font:600 16px var(--pf-texte);box-shadow:none;opacity:.9}
.pf .el.touche.pf-lien-t{background:none;border:0;box-shadow:none;padding:8px 0;font:600 16px var(--pf-texte);color:var(--pf-encre)}
.pf .el.touche.pf-lien-t:hover{color:var(--pf-etiquette)}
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
.el.pf-zf{overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:8px}.el.pf-zf::-webkit-scrollbar{display:none}
.el.pf-zf>.contenu,.pf-msgs p{margin:0;padding:10px 13px;border-radius:14px;max-width:88%;white-space:pre-wrap;background:rgba(9,100,87,.09);align-self:flex-start;box-sizing:border-box}
.pf-msgs{display:flex;flex-direction:column;gap:8px}.pf-msgs .moi{background:#f2e3c6;align-self:flex-end}
.el.pf-zs{border:1px solid #aebfb4;background:rgba(255,254,249,.92);border-radius:12px;box-sizing:border-box;padding:10px 12px;color:#667671}
.el.pf-zs.vif{padding:0}.el.pf-zs.vif>.contenu{display:none}
.el.pf-zs textarea{display:block;width:100%;height:100%;box-sizing:border-box;border:0;background:transparent;resize:none;font:inherit;color:#163e38;padding:10px 12px;min-height:0;outline:none}
.el.pf-zc{font-weight:600}
.pf-case-v,.el.pf-zc input{display:block;margin-top:4px;width:100%;box-sizing:border-box;height:calc(var(--k,1)*40px);border:1px solid #aebfb4;background:rgba(255,254,249,.92);border-radius:12px;padding:0 12px;font:400 15px Arial,Helvetica,sans-serif;color:#163e38}
.el.pf-zc input:focus,.el.pf-zs textarea:focus{outline:3px solid #b87e32;outline-offset:2px}
.el.pf-ze .pf-ex{opacity:.6;font-style:italic}
.el.touche[aria-pressed="false"]{opacity:.55}
@media (max-width:850px){
  .pf.accueil .pf-els .el.touche{margin-left:7px;margin-right:7px}.pf.accueil .pf-els .el.touche.pf-lien-t{margin-left:auto;margin-right:auto}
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
    const v = await prendre({guide: el.guide, aide: el.aide || el.theme || ''}, ctx); if(!v) return;
    const k = await garderPhoto(v), cur = liste(lire()[el.id]).filter(Boolean), i = b.dataset.ph === '+' ? cur.length : +b.dataset.ph; cur[i] = k; poser(el.id, cur); rendrePhoto(n, el, ctx); };
}
/* ---------- une fiche dépliable : les personnages, l'animal, les pièces, les cachettes ---------- */
const libChamp = (el, c) => { const o = (el.champs || {})[c[0]] || {}; return [S(o.lib) || c[1], o.ph == null ? c[2] : S(o.ph)]; };
function rendreFiche(n, el, ctx){
  const F = FICHES[el.sorte] || FICHES.personnage, box = n.querySelector(':scope > .pf-fiche') || n.appendChild(Object.assign(document.createElement('div'), {className: 'pf-fiche'}));
  let L = ctx.edition ? [] : fiches(lire()[el.id]);
  if(F.depart && !L.length && !lire()['_dep_' + el.id]) L = F.depart.map(nom => ({id: nid(), nom, ch: {}, ph: {}, phs: []}));
  if(!L.length) L = [{id: 'f0', nom: '', ch: {}, ph: {}, phs: []}];
  const nomF = S(el.texte) || F.nom, plein = f => !!(S(f.nom).trim() && !F.depart) || Object.values(f.ch).some(v => S(v).trim()) || Object.values(f.ph).some(Boolean) || f.phs.some(Boolean);
  const ouvert = n._ouvert || (n._ouvert = new Set([L[0] && L[0].id]));
  const plusF = () => `<button type="button" class="pf-plus" data-plusf>＋<small>${esc(S(el.ajout) || (F.nomme || F.liste ? F.ajout : F.ajout + ' ' + (L.length + 1)))}</small></button>`;
  box.innerHTML = L.map((f, i) => {
    const titre = F.nomme ? `<span class="pf-nomp" contenteditable="${ctx.edition ? 'false' : 'plaintext-only'}" data-nom="${i}" data-ph="${esc(F.phNom)}" spellcheck="true">${esc(f.nom)}</span>`
      : `<span>${esc(nomF + ' ' + (i + 1))}${f.ch.prenom || f.ch.nom ? ' · ' + esc(f.ch.prenom || f.ch.nom) : ''}</span>`;
    let h = `<details class="pf-dep" data-i="${i}"${ctx.edition || ouvert.has(f.id) || F.nomme ? ' open' : ''}><summary>${titre}${i > 0 || L.length > 1 ? `<button type="button" class="pf-moins" data-moins="${i}" aria-label="Retirer" title="Retirer">×</button>` : ''}</summary><div class="pf-corps">`;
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
      const a = (F.angles || []).find(x => x[0] === k), v = await prendre({guide: F.angles && !F.chien ? 'visage' : '', aide: a ? a[1] : (f.nom || f.ch.nom || '')}, ctx); if(!v) return;   // V103 (Luc) : le mannequin pour les personnages seulement (rien pour les pièces, les cachettes)
      const cle = await garderPhoto(v);
      if(k[0] === '#'){ f.phs = f.phs.filter(Boolean); const j = k === '#+' ? f.phs.length : +k.slice(1); f.phs[j] = cle; } else f.ph[k] = cle;
      garder(); rendreFiche(n, el, ctx); } };
}
/* ---------- les réponses, rangées par la liste unique (pour le carnet, l'IA, l'envoi, l'atelier) ---------- */
function reponses(J, avecPhotos){
  const R = lire(), o = {}, ph = avecPhotos ? srcPh : k => k ? '[photo]' : '';
  (J && J.pages || []).forEach(p => (p.elements || []).forEach(e => {
    const cle = e.cle || ''; if(!cle) return;
    if(e.type === 'question') o[cle] = liste(R[e.id]).filter(v => v.trim());
    else if(e.type === 'photo') o[cle] = liste(R[e.id]).filter(Boolean).map(ph);
    else if(e.type === 'fiche'){ const F = FICHES[e.sorte] || {}; let L = fiches(R[e.id]); if(F.depart && !L.length && !R['_dep_' + e.id]) L = F.depart.map(nom => ({nom, ch: {}, ph: {}, phs: []}));
      o[cle] = L.map(f => { const x = Object.assign({}, f.ch); if(F.nomme || f.nom) x.nom = x.nom || f.nom; const P = {}; Object.keys(f.ph).forEach(k => { if(f.ph[k]) P[k] = ph(f.ph[k]); });
        if(Object.keys(P).length) x.photos = P; const Ls = f.phs.filter(Boolean).map(ph); if(Ls.length) x.photos = Ls; return x; })
        .filter(x => Object.keys(x).some(k => k === 'photos' || S(x[k]).trim()) && !(F.depart && Object.keys(x).length === 1 && x.nom && F.depart.includes(x.nom) && !x.photos)); }
  }));
  if(R._synthese && typeof R._synthese === 'object') o.synthese = R._synthese;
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
  box.innerHTML = h;
  box.onclick = ev => { const b = ev.target.closest('[data-modif]'); if(!b || ctx.edition) return; ev.stopPropagation(); ctx.aller(b.dataset.modif); };
}
const etapeDe = p => !p.cote && (p.elements || []).some(e => e.type === 'question' || e.type === 'photo' || e.type === 'fiche');

/* ---------- la page : l'en-tête (la boussole et son nom, puis ses touches : « Mode d'emploi », « Discuter avec l'IA », « Mon espace »), l'étape (et sa touche « ← Retour »),
   les éléments en colonne, les touches en bas. V103 (Luc, 13/12 : « Encore une fois ») : plus aucune touche écrite par le moteur : ce sont toutes des touches de la page
   (l'onglet Touches de l'atelier), chacune à sa place (el.zone : tete, etape, page, bas), qui se déplacent, changent de police, de cadre, d'image ---------- */
const NAV = {suivant: 'pf-cta fleche', demarrer: 'pf-cta fleche', retour: 'pf-ret', passer: 'pf-lien-t', telecharger: 'pf-cta', envoyer: 'pf-cta fleche', accueil: 'pf-ret', emploi: 'pf-lien-t', ia: 'pf-lien-t', espace: 'pf-lien-t', identifier: 'pf-ret', inscrire: 'pf-cta fleche', reprendre: 'pf-cta fleche', sanscompte: 'pf-lien-t'};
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
  pf.classList.toggle('accueil', acc);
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
    if(!o){ o = ['question', 'photo', 'fiche', 'recap'].includes(el.type) ? {n: noeudPropre(el), type: el.type, flux: true} : ctx.noeud(el); ctx.noeuds.set(el.id, o); }
    const n = o.n, m = ctx.mise(p, el.id);
    if(o.flux){ const c = n.querySelector(':scope > .contenu'); if(c) c.textContent = el.texte || ''; police(n, el, m); }
    else ctx.styler(p, el, m, o);
    if(el.type === 'question') rendreQuestion(n, el, ctx); else if(el.type === 'photo') rendrePhoto(n, el, ctx); else if(el.type === 'fiche') rendreFiche(n, el, ctx); else if(el.type === 'recap') rendreRecap(n, el, ctx);
    const f = el.type === 'touche' && el.fonction ? el.fonction.type : '', z = zoneDe(el, acc);
    if(el.type === 'touche'){ ['pf-cta', 'pf-ret', 'pf-lien-t', 'fleche', 'pf-lien'].forEach(k => n.classList.remove(k)); (z === 'tete' || z === 'etape' ? 'pf-lien' : NAV[f] || 'pf-cta').split(' ').forEach(k => n.classList.add(k));
      n.classList.toggle('connecte', f === 'espace' && !!compte()); if(f === 'espace') n.dataset.coche = T.connecte; }   // V103 : « Mon espace ✓ » (le signe se règle dans « Le parcours »)
    if(el.type === 'texte' && el.style !== 'titre') n.classList.toggle('petit', el.petit === true);
    n.classList.toggle('choisi', ctx.edition && ctx.choisi === el.id);
    n.classList.toggle('pf-si-non', !!ctx.edition && !!el.si); if(ctx.edition && el.si) n.title = (SI.find(x => x[0] === el.si) || ['', ''])[1]; else n.removeAttribute('title');
    n.style.setProperty('--pfdx', +m.dx || 0); n.style.setProperty('--pfdy', +m.dy || 0);   // V103 : sa place libre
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
  if(!ctx.edition && !rendre._photos){ rendre._photos = true; chargerPhotos().then(a => { if(a) ctx0().rendre(); }); }
}
let CTX = null; const ctx0 = () => CTX;
function noeudPropre(el){ const n = document.createElement('div'); n.className = 'el ' + el.type; n.dataset.id = el.id; const c = document.createElement('span'); c.className = 'contenu'; n.appendChild(c); return n; }
function police(n, el, m){ const s = n.style; s.fontFamily = FONTES[el.police] || ''; s.color = /^#[0-9a-f]{3,8}$/i.test(el.couleur || '') ? el.couleur : ''; s.fontWeight = el.gras === false ? '400' : '';
  s.fontStyle = el.italique ? 'italic' : ''; s.fontSize = m && +m.taille ? Math.max(12, Math.min(40, +m.taille)) + 'px' : ''; }

/* ---------- les fenêtres : « Mode d'emploi », « Discuter avec l'IA », « Mon espace » (pas connecté, connecté), l'envoi des réponses.
   V103 (Luc : « l'intérieur de ces fenêtres doit être visible et modifiable dans l'atelier, comme les fenêtres d'indice ») : chacune est une petite page (J.parcours.fenetres[k],
   faite une fois d'après les mots d'avant) : son fond, son cadre, ses titres, textes, images, touches, ses sons ; le moteur la dessine (dessinerFen) comme les fenêtres des énigmes.
   Ce que le joueur y fait vient de leur rôle : la zone des messages (fil), la case où l'on écrit (saisie), les cases e-mail et mot de passe, les messages (etat) ---------- */
const FENS = ['emploi', 'ia', 'espace', 'compte', 'envoi', 'photo'];
const NOMS_FEN = {emploi: 'Mode d’emploi', ia: 'Discuter avec l’IA', espace: 'Mon espace (se connecter, créer un compte)', compte: 'Mon espace (une fois connecté)', envoi: 'L’envoi des réponses', photo: 'Ajouter une photo'};
const ROLES_PF = {aide: 'Ce qu’on photographie', camera: 'Prendre une photo', fichier: 'Choisir un fichier', fil: 'Les messages', saisie: 'La case où l’on écrit', email: 'La case e-mail', mdp: 'La case mot de passe', conf: 'La confirmation', oubli: 'Mot de passe oublié', etat: 'Les messages d’erreur',
  moi: 'L’adresse du compte', ok: 'Quand c’est enregistré', propose: 'La proposition de l’IA', texte: 'Le texte', titre: 'Le titre'};
function fenNeuve(k, T0){
  const T = Object.assign({}, TEXTES0, T0 || {}), id = 'fw-pf-' + k, petite = k === 'emploi' || k === 'compte' || k === 'photo';
  const W = {id, type: 'fenetre', nom: '', cle: 'pf:' + k, fonds: [{id: id + '-f', nom: '', couleur: '#fff9ed', image: ''}], elements: [], mises: {tel: {}, pc: {}},
    boite: petite ? {tel: {x: 4, y: 20, l: 92, h: 56}, pc: {x: 32, y: 20, l: 36, h: 56}} : {tel: {x: 4, y: 6, l: 92, h: 88}, pc: {x: 31, y: 6, l: 38, h: 88}}, cadre: {forme: 'plein', coins: 'arrondi'}, sons: []};
  let n = 0;
  const ENC = '#113e39', VERT = '#096457';
  const poser = (e, w, ta) => { e.id = id + '-e' + (++n); W.elements.push(e); ['tel', 'pc'].forEach(f => { W.mises[f][e.id] = Object.assign({z: n}, w, {taille: ta}); }); return e; };
  const titre = t => poser({type: 'texte', style: 'titre', texte: t, role: 'titre', police: 'georgia', couleur: ENC}, {x: 8, y: petite ? 7 : 4, l: 74, h: 9}, 30);
  const texte = (t, r, w, ta) => poser({type: 'texte', style: 'normal', texte: t, role: r, police: 'arial', couleur: ENC}, w, ta || 15);
  const touche = (t, r, a, w, doux) => poser(Object.assign({type: 'touche', texte: t, role: r, police: 'arial', fonction: {type: 'fenetre', action: a}},
    doux ? {style: 'contour', couleur: VERT, encre: VERT} : {couleur: VERT, encre: '#ffffff'}), w, 15);
  const croix = () => poser({type: 'touche', texte: '×', role: 'fermer', police: 'arial', style: 'sans', encre: ENC, fonction: {type: 'fenetre', action: 'fermer'}}, {x: 84, y: 1, l: 14, h: petite ? 10 : 7}, 24);
  if(k === 'emploi'){ titre(T.emploiTitre); texte(T.emploiTexte, 'texte', {x: 8, y: 26, l: 84, h: 60}, 16); }
  if(k === 'ia'){ titre(T.iaTitre); texte(T.iaIntro, 'fil', {x: 6, y: 14, l: 88, h: 46}); texte(T.iaRemplir, 'propose', {x: 6, y: 61, l: 88, h: 5}, 14);
    touche(T.iaOui, 'oui', 'oui', {x: 6, y: 67, l: 42, h: 7}); touche(T.iaNon, 'non', 'non', {x: 52, y: 67, l: 42, h: 7}, true);
    texte(T.iaPh, 'saisie', {x: 6, y: 77, l: 62, h: 12}); touche(T.iaEnvoyer, 'envoyer', 'dire', {x: 71, y: 78, l: 23, h: 9}); texte('', 'etat', {x: 6, y: 91, l: 88, h: 5}, 13); }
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
    touche(T.photoPrendre, 'camera', 'camera', {x: 8, y: 36, l: 84, h: 14}); touche(T.photoFichier, 'fichier', 'fichier', {x: 8, y: 55, l: 84, h: 14}, true); texte('', 'etat', {x: 8, y: 74, l: 84, h: 16}, 14); }
  croix();
  return W;
}
const fenDe = (J, k) => { const F = J && J.parcours && J.parcours.fenetres; return (F && F[k] && typeof F[k] === 'object' && Array.isArray(F[k].elements) ? F[k] : null) || fenNeuve(k, norm(J).textes); };
// ce que le joueur y fait, d'après le rôle de chaque élément (dans l'atelier : à quoi cela ressemble)
function decorer(n, el, o){
  style(); o = o || {}; const r = el.role || '', T = o.T || TEXTES0;
  n.querySelectorAll(':scope > .pf-deco').forEach(x => x.remove());
  const add = (tag, cls) => { const x = document.createElement(tag); x.className = 'pf-deco ' + cls; n.appendChild(x); return x; };
  if(r === 'fil'){ n.classList.add('pf-zf'); n.style.height = n.style.minHeight;
    const L = o.edition ? [{role: 'user', vu: '…'}] : (o.dia ? o.dia.fil : []), m = add('div', 'pf-msgs');
    m.innerHTML = L.map(x => `<p class="${x.role === 'user' ? 'moi' : 'ia'}">${esc(x.vu || x.content)}</p>`).join('') + (o.dia && o.dia.attente ? '<p class="ia">…</p>' : ''); }
  if(r === 'saisie'){ n.classList.add('pf-zs'); n.style.height = n.style.minHeight;
    if(!o.edition){ n.classList.add('vif'); const t = add('textarea', 'pf-dit'); t.rows = 2; t.placeholder = el.texte || ''; t.setAttribute('aria-label', el.texte || T.iaPh); } }
  if(r === 'email' || r === 'mdp' || r === 'conf'){ n.classList.add('pf-zc');
    if(o.edition) add('span', 'pf-case-v'); else { const i = add('input', 'pf-champ-i'); i.type = r === 'email' ? 'email' : 'password'; i.name = r;
      i.autocomplete = r === 'email' ? 'email' : r === 'conf' || o.mode !== 'connexion' ? 'new-password' : 'current-password'; i.setAttribute('aria-label', el.texte || ''); } }
  if(r === 'etat'){ n.classList.add('pf-ze'); n.setAttribute('role', 'status'); if(o.edition && !(el.texte || '').trim()) add('span', 'pf-ex').textContent = T.errConf; }
  if(r === 'ongletCreer' || r === 'ongletConnexion') n.setAttribute('aria-pressed', String((r === 'ongletCreer') === ((o.mode || 'creer') === 'creer')));
}
// V103 : toucher une case photo : la fenêtre « Ajouter une photo » (Prendre une photo, Choisir un fichier), en superposition, centrée ; elle rend la photo (ou rien)
function prendre(o, ctx){ return new Promise(ok => { if(PHOTO) PHOTO.ok(''); PHOTO = {o, ok, err: false}; dlg = 'photo'; ctx.rendre(); }); }
function rendreDlg(scene, k, ctx, T){
  let box = scene.querySelector(':scope > .pf-dlgs'); if(!box){ box = document.createElement('div'); box.className = 'pf-dlgs'; scene.appendChild(box); }
  if(!k){ if(box.firstChild && !ctx.edition && ctx.sons) ctx.sons(ctx.p); box.replaceChildren(); box.dataset.k = ''; return; }
  const W = fenDe(ctx.jeu, k), c = compte(), mode = MODE;
  const sig = [k, mode, c ? c.email : '', DIA.fil.length, DIA.attente, !!DIA.propose, PHOTO ? PHOTO.err + PHOTO.o.aide : '', ctx.edition ? JSON.stringify(W) : ''].join('|');
  if(box.dataset.k === sig && box.firstChild) return;
  const neuve = !box.firstChild || String(box.dataset.k || '').split('|')[0] !== k; box.dataset.k = sig;
  const voile = document.createElement('div'); voile.className = 'pf-dlg'; voile.dataset.pf = k; if(ctx.k) voile.style.setProperty('--k', ctx.k());
  const b = document.createElement('div'); voile.appendChild(b); box.replaceChildren(voile);
  const cacher = [];
  if(k === 'ia' && !DIA.propose && !ctx.edition) cacher.push('propose', 'oui', 'non');
  if(k === 'espace' || k === 'envoi') cacher.push(...(mode === 'creer' ? ['validerConnexion', 'oubli'] : ['validerCreer', 'conf']));
  const textes = {etat: k === 'photo' && PHOTO && PHOTO.err ? T.errAppareil : '', aide: k === 'photo' && PHOTO ? PHOTO.o.aide || '' : ''}, moi = W.elements.find(e => e.role === 'moi'); if(moi) textes.moi = String(moi.texte || '').replace(/\{email\}/g, c ? c.email || '' : '');
  const etat = t => { const e = voile.querySelector('.r-etat > .contenu'); if(e) e.textContent = t || ''; };
  const val = r => { const i = voile.querySelector('.r-' + r + ' input'); return i ? i.value : ''; };
  const fermer = () => { dlg = ''; APRES = ''; if(PHOTO){ const P = PHOTO; PHOTO = null; P.ok(''); } ctx.rendre(); };
  const finPh = v => { const P = PHOTO; PHOTO = null; if(P) P.ok(v || ''); };
  const actions = {fermer, continuer: fermer, rien: () => {},
    camera: () => { const P = PHOTO; if(!P) return; dlg = ''; P.err = false; ctx.rendre();   // l'appareil (« Changer de côté » : avant, arrière) ; s'il ne s'ouvre pas : la fenêtre revient, avec son message
      ctx.photo(Object.assign({}, P.o, {cote: T.photoCote, erreur: () => { P.err = true; dlg = 'photo'; ctx.rendre(); }})).then(finPh); },
    fichier: () => { const P = PHOTO; if(!P) return; dlg = ''; ctx.rendre(); ctx.fichier().then(v => { if(PHOTO === P) finPh(v); }); },
    dire: async () => { const t = voile.querySelector('.r-saisie textarea'), v = t ? t.value.trim() : ''; if(!v || DIA.attente) return; t.value = ''; await direIA(v, ctx, etat); },
    oui: () => { remplir(DIA.propose, ctx.jeu); DIA.propose = null; ctx.rendre(); }, non: () => { DIA.propose = null; ctx.rendre(); },
    creer: () => { MODE = 'creer'; box.dataset.k = ''; ctx.rendre(); }, connexion: () => { MODE = 'connexion'; box.dataset.k = ''; ctx.rendre(); },
    valider: async () => { const em = val('email').trim(), md = val('mdp'), cf = val('conf'), cr = mode === 'creer';
      if(cr && md !== cf){ etat(T.errConf); return; }
      etat(T.attente); const r = await api(ctx, '/compte/' + (cr ? 'creer' : 'connexion'), 'POST', cr ? {email: em, motDePasse: md, confirmation: cf} : {email: em, motDePasse: md});
      if(!r.ok){ etat(r.erreur); return; }
      garderCompte({jeton: r.d.jeton, fin: r.d.fin, email: (r.d.compte || {}).email || em});
      if(k === 'envoi'){ await envoyer(ctx, etat, T); return; }
      if(!cr){ const g = await api(ctx, '/compte/concept', 'GET'); if(g.ok && g.d.concept) reprendre(g.d.concept); }
      if(APRES){ APRES = ''; dlg = ''; const e1 = (ctx.pages || []).filter(etapeDe)[0]; if(e1) ctx.aller(e1.id); else ctx.rendre(); return; }   // V103 : de l'accueil : à l'étape 1
      dlg = 'compte'; box.dataset.k = ''; ctx.rendre(); },
    sans: async () => { etat(T.attente); const r = await api(ctx, '/public/parcours', 'POST', await concept(ctx.jeu)); etat(r.ok ? T.envoye : r.erreur); },
    sauver: async () => { await envoyer(ctx, etat, T); },
    deco: async () => { await api(ctx, '/compte/deconnexion', 'POST', {}); garderCompte(null); dlg = 'espace'; box.dataset.k = ''; ctx.rendre(); }};
  ctx.dessinerFen(b, W, {textes, actions, cacher});
  b.setAttribute('aria-modal', 'true');
  W.elements.forEach(el => { const n = b.querySelector(`:scope > [data-id="${el.id}"]`); if(n) decorer(n, el, {edition: !!ctx.edition, T, dia: DIA, mode}); });
  if(ctx.edition) return;
  voile.onclick = ev => { if(ev.target === voile) fermer(); };
  const t = voile.querySelector('.r-saisie textarea');
  if(t){ t.onkeydown = ev => { if(ev.key === 'Enter' && !ev.shiftKey){ ev.preventDefault(); actions.dire(); } }; setTimeout(() => t.focus(), 30); const fil = voile.querySelector('.r-fil'); if(fil) fil.scrollTop = fil.scrollHeight; }
  if(neuve && ctx.sons && (W.sons || []).length) ctx.sons(W);   // V103 : ses sons (onglet Son de la fenêtre)
}
/* ---------- le serveur : l'IA du parcours, les comptes (Serveur Cloudflare/src/index.js) ---------- */
const K_CPT = 'jeu-perso-compte';
const compte = () => { try{ const c = JSON.parse(localStorage.getItem(K_CPT) || 'null'); return c && c.jeton && (!c.fin || c.fin > Date.now()) ? c : null; }catch(e){ return null; } };
const garderCompte = c => { try{ if(c) localStorage.setItem(K_CPT, JSON.stringify(c)); else localStorage.removeItem(K_CPT); }catch(e){} };
async function api(ctx, chemin, methode, corps){
  const T = norm(ctx.jeu).textes, base = ctx.serveur; if(!base) return {ok: false, erreur: T.errServeur};   // V103 : les messages se règlent dans « Le parcours »
  const c = compte(), h = {'content-type': 'application/json'}; if(c) h.authorization = 'Bearer ' + c.jeton;
  try{ const r = await fetch(base + chemin, {method: methode, headers: h, body: methode === 'GET' ? undefined : JSON.stringify(corps || {})}); let d = {}; try{ d = await r.json(); }catch(e){}
    if(r.status === 429) return {ok: false, erreur: T.errTrop.replace('{n}', Math.ceil((+d.apres || 60)/60))};
    return r.ok ? {ok: true, d} : {ok: false, erreur: S(d.erreur) || T.errRefus.replace('{code}', r.status)}; }
  catch(e){ return {ok: false, erreur: T.errReseau}; }
}
async function concept(J){ return {version: 102, reponses: reponses(J, true), envoye: new Date().toISOString()}; }
async function envoyer(ctx, etat, T){ etat(T.envoiEnCours); await chargerPhotos(); const r = await api(ctx, '/compte/concept', 'PUT', await concept(ctx.jeu)); etat(r.ok ? T.envoye : r.erreur); return r.ok; }
function reprendre(c){ /* les réponses gardées sur le serveur reviennent sur ce téléphone (les textes ; les photos restent sur le serveur) */
  if(c && c.local && typeof c.local === 'object') ecrireTout(Object.assign(lire(), c.local)); }
// l'IA : la conversation, puis (avec l'accord de la personne) les cases remplies ; la synthèse va dans le carnet
async function direIA(v, ctx, etat){
  DIA.fil.push({role: 'user', content: v}); DIA.attente = true; ctx.rendre();
  const r = await api(ctx, '/public/ia/messages', 'POST', {messages: DIA.fil.slice(-20).map(m => ({role: m.role, content: m.content})), concept: reponses(ctx.jeu, false)});
  DIA.attente = false;
  if(!r.ok){ DIA.fil.pop(); ctx.rendre(); setTimeout(() => { const e = document.querySelector('.pf-dlgs .r-etat > .contenu'); if(e) e.textContent = r.erreur; }, 20); return; }
  const t = S(r.d.texte), blocs = jsons(t), vu = t.replace(/```(?:json)?[\s\S]*?```/g, '').replace(/\{[\s\S]*\}/g, m => blocs.length ? '' : m).trim();
  DIA.fil.push({role: 'assistant', content: t, vu: vu || '✓'});
  blocs.forEach(o => { if(o.remplir && typeof o.remplir === 'object') DIA.propose = o.remplir; if(o.synthese && typeof o.synthese === 'object') poser('_synthese', o.synthese); });
  ctx.rendre();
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
  ecrireTout(R);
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
  const pg = (id, nom, L) => { const p = {id, nom, fonds: [{id: 'fd-' + id, nom: '', couleur: '#fff7e8', image: '', vide: true}], elements: [], mises: {tel: {}, pc: {}}};
    L.forEach((e, i) => { e.id = id.replace(/^pp-/, 'pe-') + '-' + i; p.elements.push(e);
      const t = e.taille || {}; delete e.taille;
      p.mises.tel[e.id] = {x: 5, y: i*6, l: 90, h: 6, z: i, taille: t.tel || (e.type === 'texte' && e.style === 'titre' ? 40 : e.type === 'touche' ? 17 : 16)};
      p.mises.pc[e.id] = {x: 20, y: i*6, l: 60, h: 6, z: i, taille: t.pc || (e.type === 'texte' && e.style === 'titre' ? 56 : e.type === 'touche' ? 17 : 17)}; });
    return p; };
  const T = (t, taille) => ({type: 'texte', style: 'titre', texte: t, police: 'georgia', taille}), X = t => ({type: 'texte', style: 'normal', texte: t, police: 'arial'});
  const K = t => ({type: 'texte', style: 'normal', texte: t, petit: true});
  const Qe = k => { const q = Q(k); return Object.assign({type: 'question', texte: q.lib, cle: k, police: 'arial', rep: {ph: q.ph}}, q.plus ? {} : {plus: false}); };   // V102 (Luc : « pas de + pour les réponses uniques ») : l'occasion, le nom, l'ambiance
  const Fi = (sorte, cle) => ({type: 'fiche', sorte, cle, texte: FICHES[sorte].nom, police: 'arial'});
  const To = (t, f, plus) => Object.assign({type: 'touche', texte: t, fonction: {type: f}, police: 'arial'}, plus || {});
  const nav = (dernier) => [To('Passer', 'passer'), To('Retour', 'retour'), To(dernier || 'Suivant', 'suivant')];
  const pages = [
    pg('pp-accueil', 'Accueil', [K('Un jeu d’énigmes rien que pour vous'), T('Créons ton jeu', {tel: 44, pc: 84}), X('Réponds à quelques questions et prends quelques photos de ta maison : nous fabriquons ton jeu d’énigmes, rien que pour vous.'), To('Commencer', 'demarrer')]),
    pg('pp-jeu', 'Le jeu', [T('Le jeu'), Qe('occasion'), Qe('nom'), Qe('ambiance'), Qe('theme'), To('Passer', 'passer'), To('Suivant', 'suivant')]),
    pg('pp-persos', 'Les personnages', [T('Les personnages qui font partie intégrante de l’histoire du jeu', {tel: 30, pc: 44}), X('Nous pouvons intégrer les personnes que vous désirez dans l’histoire.'), Fi('personnage', 'personnages'),
      Object.assign(T('Votre animal', {tel: 26, pc: 32}), {}), Fi('animal', 'animal')].concat(nav())),
    pg('pp-souvenirs', 'Vos souvenirs', [T('Vos souvenirs'), Qe('date'), Qe('surnom'), Qe('souvenir'), Qe('objet')].concat(nav())),
    pg('pp-pieces', 'Les pièces de la maison', [T('Les pièces de la maison'), X('Plusieurs photos par pièce : elles deviennent les décors des énigmes.'), Fi('piece', 'pieces')].concat(nav())),
    pg('pp-cachettes', 'Les cachettes', [T('Les cachettes'), X('Là où l’on pourra cacher des indices.'), Fi('cachette', 'cachettes')].concat(nav('Voir le récapitulatif'))),
    pg('pp-carnet', 'Ton carnet d’enquête', [K('Récapitulatif'), T('Ton carnet d’enquête'), X('Relis tes réponses, télécharge-les ou envoie-les : nous préparons ton jeu avec elles.'), To('Télécharger les réponses', 'telecharger', {dansPage: true}),
      {type: 'recap', texte: ''}, To('Retour', 'retour'), To('Envoyer mes réponses', 'envoyer')]),
    pg('pp-merci', 'Merci', [T('Merci !'), X('Nous préparons ton jeu. Tu le recevras bientôt.')])];
  const J = {id: 'j-perso', nom: 'Création d’un jeu personnalisé', personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages, cote: [], concept: '', joueurs: 1, prix: 'gratuit',
    parcours: {style: {}, textes: {}, lien: {adresse: ADRESSE0, anciennes: []}}};
  ajouterTete(J); ajouterAccueil(J); assurerFens(J); J.parcours.version = V_PF; return J;
}
/* V103 (Luc : « Mode d'emploi, Discuter avec l'IA, Mon espace et ← Retour deviennent de vraies touches de la page ») : une fois, sur chaque page du parcours,
   elles deviennent des touches (à la place et avec l'allure qu'elles avaient) ; « ← Retour » : à côté de l'étape, dès la 2e étape (comme avant). Puis plus rien ne bouge tout seul */
const V_PF = 103;
function ajouterTete(J){ const T = norm(J).textes, ps = J.pages || [], etapes = ps.filter(etapeDe);
  ps.forEach(p => { p.elements = Array.isArray(p.elements) ? p.elements : []; p.mises = p.mises || {}; ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; });
    const pose = (k, texte, f, extra, y) => { const id = p.id + '-t-' + k; if(p.elements.some(e => e.id === id)) return;
      p.elements.push(Object.assign({id, type: 'touche', texte, fonction: {type: f}, police: 'arial'}, extra));
      p.mises.tel[id] = {x: 0, y, l: 30, h: 5, z: 0, taille: 13}; p.mises.pc[id] = {x: 0, y, l: 20, h: 5, z: 0, taille: 15}; };
    pose('emploi', T.emploi, 'emploi', {zone: 'tete', pile: true}, -40); pose('ia', T.ia, 'ia', {zone: 'tete', pile: true}, -38); pose('espace', T.espace, 'espace', {zone: 'tete'}, -36);
    if(etapes.indexOf(p) > 0) pose('retour', T.retour, 'retour', {zone: 'etape'}, -30); });
}
/* V103 (Luc : « au lieu de Commencer seul, deux touches : S'identifier et Créer un nouveau compte » ; « si la personne est déjà connectée, l'accueil le montre ») :
   une fois, « Commencer » devient « Créer un nouveau compte » (sa place, son allure) ; « S'identifier », « Continuer sans compte » (sans compte) et « Reprendre mon jeu »
   (une fois connecté) s'ajoutent. Ce sont des touches de la page (onglet Touches), chacune avec sa fonction et « Quand la voir ». */
function ajouterAccueil(J){ const p = (J.pages || [])[0]; if(!p) return; p.elements = Array.isArray(p.elements) ? p.elements : []; p.mises = p.mises || {}; ['tel', 'pc'].forEach(f => { p.mises[f] = p.mises[f] || {}; });
  const c0 = p.elements.find(e => e.type === 'touche' && e.fonction && e.fonction.type === 'demarrer');
  const m0 = f => Object.assign({x: 5, y: 30, l: 90, h: 6, z: 3, taille: 17}, (c0 && p.mises[f][c0.id]) || {});
  const pose = (k, texte, f, si, dy, extra) => { const id = p.id + '-t-' + k; if(p.elements.some(e => e.id === id)) return;
    p.elements.push(Object.assign({id, type: 'touche', texte, fonction: {type: f}, police: 'arial', si}, extra || {}));
    ['tel', 'pc'].forEach(fm => { p.mises[fm][id] = Object.assign({}, m0(fm), {y: +m0(fm).y + dy}); }); };
  pose('identifier', 'S’identifier', 'identifier', 'sans', -.2);
  if(c0){ c0.texte = 'Créer un nouveau compte'; c0.fonction = {type: 'inscrire'}; c0.si = 'sans'; } else pose('inscrire', 'Créer un nouveau compte', 'inscrire', 'sans', 0);
  pose('sanscompte', 'Continuer sans compte', 'sanscompte', 'sans', .2);
  pose('reprendre', 'Reprendre mon jeu', 'reprendre', 'connecte', .1); }
function assurerFens(J){ const X = J.parcours, T = norm(J).textes; if(!X.fenetres || typeof X.fenetres !== 'object') X.fenetres = {};
  FENS.forEach(k => { const W = X.fenetres[k]; if(!W || typeof W !== 'object' || !Array.isArray(W.elements)) X.fenetres[k] = fenNeuve(k, T); }); }
// un jeu personnalisé d'avant (la V94, sans « parcours ») : ses pages sont mises de côté, le parcours proposé prend leur place (rien n'est perdu)
function migrer(j){ if(!j || typeof j !== 'object') return jeuDefaut();
  if(j.parcours && typeof j.parcours === 'object'){ (j.pages || []).forEach(p => (p.elements || []).forEach(e => { if(e.type === 'question' && e.plus === undefined && ['occasion', 'nom', 'ambiance'].includes(e.cle)) e.plus = false; }));   // V102 (Luc) : les réponses uniques n'ont pas de +
    if((+j.parcours.version || 0) < V_PF){ ajouterTete(j); ajouterAccueil(j); j.parcours.version = V_PF; } assurerFens(j); return j; }   // V103 : une fois
  const d = jeuDefaut(); d.cote = (Array.isArray(j.cote) ? j.cote : []).concat(Array.isArray(j.pages) ? j.pages : []); return d; }
window.Parcours = Object.freeze({jeuDefaut, migrer, ADRESSE0, ZONES, SI, zoneDe, FENS, NOMS_FEN, ROLES_PF, fenNeuve, decorer, QUESTIONS, ORDRE_IA, ANGLES, ANGLES_CHIEN, FICHES, STYLE0, TEXTES0, FONTES, tete, chien, mannequin: MQ, norm, reponses, liste, fiches, lire,
  rendre(scene, ctx){ CTX = ctx; rendre(scene, ctx); }, quitter(scene){ const pf = scene.querySelector(':scope > .pf'); if(pf) pf.remove(); const d = scene.querySelector(':scope > .pf-dlgs'); if(d) d.remove(); dlg = ''; },
  agir(f, ctx){ CTX = ctx; if(f.type === 'telecharger'){ telecharger(ctx.jeu); return true; } if(f.type === 'envoyer'){ envoi(ctx); return true; } if(f.type === 'passer'){ ctx.agir({type: 'suivant'}); return true; }
    if(FDLG.includes(f.type)){ dlg = f.type === 'espace' && compte() ? 'compte' : f.type; ctx.rendre(); return true; }
    if(f.type === 'identifier' || f.type === 'inscrire'){ MODE = f.type === 'identifier' ? 'connexion' : 'creer'; APRES = 'etape'; dlg = compte() ? 'compte' : 'espace'; ctx.rendre(); return true; }   // V103 : Mon espace, sur son onglet
    if(f.type === 'reprendre'){ const e1 = (ctx.pages || []).filter(etapeDe)[0]; if(e1) ctx.aller(e1.id); return true; }
    if(f.type === 'sanscompte'){ ctx.agir({type: 'suivant'}); return true; } return false; },   // V103 : « Ouvrir le mode d'emploi », « Discuter avec l'IA », « Ouvrir Mon espace »
  ouvrir(k){ dlg = k || ''; if(CTX) CTX.rendre(); }, dlg: () => dlg, dia: () => DIA, compte, remplir, jsons, concept});
})();
