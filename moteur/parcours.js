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
  animal: {nom: 'Animal', maxi: 0, ajout: 'Animal', champs: [['nom', 'Son nom', '', 1], ['race', 'Sa race', '', 1], ['drole', 'Ce qu’il fait de drôle', 'Il vole les chaussettes, il ronfle…', 0]],
    angles: ANGLES_CHIEN, chien: true, libPhotos: 'Ses photos', note: 'Pas d’inquiétude : si vous n’avez pas de photo, nous ferons avec la race.'},
  piece: {nom: 'Pièce', maxi: 0, ajout: 'Une autre pièce', nomme: true, depart: ['L’entrée', 'Le séjour', 'La cuisine'], phNom: 'Nommez la pièce', liste: true},
  cachette: {nom: 'Cachette', maxi: 0, ajout: 'Une autre cachette', champs: [['nom', 'Son nom, une précision', 'Le tiroir de ma fille…', 1]], liste: true}};

/* ---------- les mannequins : une tête lisse, un nez qui montre la direction ; un chien générique ---------- */
function tete(deg){
  const a = deg*Math.PI/180, cx = 50, cy = 44, rx = 21, ry = 26, vu = phi => Math.cos(phi) > -0.12, X = phi => cx + rx*Math.sin(phi);
  let h = `<path d="M33 92c2-12 9-17 17-17s15 5 17 17" class="mq-corps"/><rect x="44" y="66" width="12" height="11" rx="4" class="mq-corps"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="mq-tete"/>`;
  [a + Math.PI/2, a - Math.PI/2].forEach(phi => { if(vu(phi)) h += `<ellipse cx="${X(phi).toFixed(1)}" cy="${cy + 2}" rx="${(2.2 + 2.2*Math.abs(Math.sin(phi))*0 + 1.6*(1 - Math.abs(Math.cos(phi)))).toFixed(1)}" ry="5" class="mq-oreille"/>`; });
  [a + .42, a - .42].forEach(phi => { if(Math.cos(phi) > .1) h += `<ellipse cx="${X(phi).toFixed(1)}" cy="${cy - 4}" rx="${(1.8*Math.max(.35, Math.cos(phi))).toFixed(1)}" ry="1.6" class="mq-oeil"/>`; });
  if(Math.cos(a) > -0.12){ const x = X(a), s = Math.sin(a), sail = 7*s;   // le nez : de face, un petit trait ; de côté, il dépasse du profil
    h += Math.abs(s) < .25 ? `<path d="M${x.toFixed(1)} ${cy - 1}l-2 7h4" class="mq-nez"/>` : `<path d="M${(x - s*1.5).toFixed(1)} ${cy - 3}l${sail.toFixed(1)} 7l${(-sail*.75).toFixed(1)} 1.5" class="mq-nez"/>`; }
  else h += `<path d="M${cx - 9} ${cy - 18}q9 -6 18 0" class="mq-dos"/>`;   // de dos : rien que l'arrière de la tête
  return `<svg class="mq" viewBox="0 0 100 100" aria-hidden="true">${h}</svg>`;
}
function chien(k){
  if(k === 'face') return '<svg class="mq" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 30c-10 2-14 20-8 30 4-4 6-10 8-14z" class="mq-oreille"/><path d="M70 30c10 2 14 20 8 30-4-4-6-10-8-14z" class="mq-oreille"/>'
    + '<ellipse cx="50" cy="45" rx="21" ry="20" class="mq-tete"/><ellipse cx="50" cy="60" rx="12" ry="9" class="mq-tete"/><ellipse cx="50" cy="56" rx="4" ry="3" class="mq-nez-p"/><circle cx="42" cy="42" r="2" class="mq-oeil"/><circle cx="58" cy="42" r="2" class="mq-oeil"/>'
    + '<path d="M36 80c3-8 8-12 14-12s11 4 14 12" class="mq-corps"/></svg>';
  const g = '<path d="M22 58c0-9 8-14 22-14h22c8 0 12 5 12 12v4H24z" class="mq-corps"/><path d="M28 60v20M38 60v20M64 60v20M72 60v20" class="mq-patte"/><path d="M22 52c-6-4-8-10-6-16" class="mq-patte"/>'
    + '<ellipse cx="78" cy="38" rx="12" ry="11" class="mq-tete"/><path d="M86 38c6 0 9 3 9 6s-3 5-9 5z" class="mq-tete"/><circle cx="94" cy="43" r="2" class="mq-nez-p"/><path d="M72 30c-6 2-7 12-3 16 2-4 3-9 3-16z" class="mq-oreille"/><circle cx="81" cy="35" r="1.6" class="mq-oeil"/>';
  return `<svg class="mq" viewBox="0 0 100 100" aria-hidden="true"${k === 'prg' ? '' : ' style="transform:scaleX(-1)"'}>${g}</svg>`;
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
  vide: '—', modifier: 'Modifier', synthese: 'Ce que l’IA a retenu', enregistre: '✓ Réponse enregistrée'};
const norm = J => { const X = J && J.parcours && typeof J.parcours === 'object' ? J.parcours : {}; return {style: Object.assign({}, STYLE0, X.style || {}), textes: Object.assign({}, TEXTES0, X.textes || {})}; };
const FONTES = {georgia: 'Georgia,"Times New Roman",serif', arial: 'Arial,Helvetica,sans-serif', elegante: '"Cormorant Garamond",Georgia,serif', simple: 'Inter,system-ui,sans-serif', gravee: 'Cinzel,Georgia,serif',
  manuscrite: '"Dancing Script",cursive', machine: '"Special Elite","Courier New",monospace', gothique: 'UnifrakturMaguntia,Georgia,serif'};
const HEX = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '';

const CSS = `
.pf{--k:1;position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;color:var(--pf-encre);font:17px/1.5 var(--pf-texte);background:var(--pf-papier) var(--pf-fond) center/100% 100%;text-shadow:none;z-index:5}
.pf::-webkit-scrollbar{display:none}
.pf.fond-page{background:transparent}
.pf-tete{display:flex;align-items:flex-start;justify-content:space-between;width:min(86%,1350px);margin:auto;padding:5vh 0 2vh}
.pf-marque{display:flex;align-items:center;gap:10px;font:bold 26px var(--pf-titres);letter-spacing:-1px}
.pf-liens{display:flex;gap:18px;align-items:flex-start;margin-right:7%}
.pf-liens .pf-pile{display:flex;flex-direction:column;align-items:flex-start;gap:2px}   /* V102 (Luc) : « Mode d'emploi » et « Discuter avec l'IA » alignés à gauche */
.pf-lien{background:none;border:0;padding:0;color:var(--pf-encre);font:600 15px var(--pf-texte);cursor:pointer;min-height:24px;text-decoration:none}
.pf-lien:hover{color:var(--pf-etiquette)}
.pf-col{max-width:620px;margin:0 auto 100px;padding:0 4%}
.pf.accueil .pf-col{max-width:min(86%,1350px);display:grid;grid-template-columns:42% 55%;gap:3%;align-items:center;min-height:62vh}
.pf-etape{display:flex;align-items:center;justify-content:space-between;margin-top:2vh}
.pf-etiq,.pf .el.texte.petit{font:bold 12px var(--pf-texte);letter-spacing:2px;text-transform:uppercase;color:var(--pf-etiquette)}
.pf-barre{height:5px;background:rgba(17,62,57,.16);border-radius:3px;margin:10px 0 0;overflow:hidden}.pf-barre i{display:block;height:100%;background:var(--pf-vert);border-radius:3px}
.pf .el{position:relative!important;left:auto!important;top:auto!important;width:auto!important;height:auto!important;min-height:0!important;transform:none;text-shadow:none!important;display:block;margin:18px 0 6px;z-index:auto!important}
.pf .el.choisi{outline:2px dashed #b87e32;outline-offset:4px}
.pf .el.texte.titre{font-family:var(--pf-titres);letter-spacing:-.04em;line-height:1.02;margin:22px 0}
.pf .el.texte.normal{color:var(--pf-doux)}
.pf .el.texte.normal.petit{font:bold 12px var(--pf-texte)!important;letter-spacing:2px;text-transform:uppercase;color:var(--pf-etiquette)}
.pf .el.texte.petit .contenu::before{content:"✦  "}
.pf .el.fiche>.contenu,.pf .el.recap>.contenu{display:none}
.pf.accueil .pf-haut,.pf.accueil .pf-nav{display:none}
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
.pf-phw{position:relative;display:grid}.pf-phw>.pf-ph{min-height:118px}
.pf-phx{position:absolute;top:6px;right:6px;z-index:2;width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,254,249,.92);color:var(--pf-encre);font:600 17px/1 var(--pf-texte);cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)}
.pf-phx:hover{color:var(--pf-etiquette)}
.mq-tete,.mq-corps{fill:#f4eee0;stroke:#287265;stroke-width:1.6}.mq-oreille{fill:#efe6d2;stroke:#287265;stroke-width:1.4}.mq-oeil,.mq-nez-p{fill:#287265}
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
.pf-dlg{position:absolute;inset:0;background:rgba(9,43,41,.667);display:flex;align-items:center;justify-content:center;z-index:30}
.pf-dlg-b{background:#fff9ed;color:var(--pf-encre);border-radius:18px;width:min(90%,490px);max-height:86%;overflow:auto;scrollbar-width:none;padding:30px;box-sizing:border-box;position:relative}
.pf-dlg-b h2{font:36px/1.05 var(--pf-titres);letter-spacing:-.04em;margin:0 0 14px}
.pf-dlg-b .pf-x{position:absolute;top:14px;right:16px;background:none;border:0;font:22px/1 var(--pf-texte);color:inherit;cursor:pointer}
.pf-fil{display:flex;flex-direction:column;gap:8px;margin:0 0 12px;max-height:280px;overflow:auto;scrollbar-width:none}
.pf-fil p{margin:0;padding:10px 13px;border-radius:14px;max-width:88%;white-space:pre-wrap}
.pf-fil .ia{background:rgba(9,100,87,.09);align-self:flex-start}.pf-fil .moi{background:#f2e3c6;align-self:flex-end}
.pf-ligne{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}.pf-ligne textarea{min-height:48px;flex:1;min-width:0;width:auto}.pf-ligne .pf-btn{flex:none}
.pf-btn{background:var(--pf-vert);color:#fff;border:0;border-radius:14px;padding:13px 20px;font:600 16px var(--pf-texte);box-shadow:var(--pf-ombre) 0 4px 0;cursor:pointer}
.pf-btn.doux{background:transparent;color:var(--pf-vert);border:1.5px solid var(--pf-vert);box-shadow:none}
.pf-etat{font-size:14px;color:var(--pf-etiquette);min-height:20px;margin:8px 0 0}
.pf-form label{display:block;font-weight:600;margin:12px 0 4px}
.pf-onglets{display:flex;gap:16px;margin:0 0 6px}
.pf-onglets button{background:none;border:0;border-bottom:2px solid transparent;padding:4px 0;font:600 15px var(--pf-texte);color:inherit;cursor:pointer}
.pf-onglets button[aria-pressed="true"]{border-color:var(--pf-vert)}
.pf-ok{color:var(--pf-vert);font-weight:600;font-size:14px;margin:6px 0 0}
@media (max-width:850px){
  .pf{background-size:175% 100%}
  .pf-tete{padding:18px 0;width:89%}.pf-marque{font-size:22px;gap:6px}.pf-marque svg{width:33px}.pf-liens{margin:0;gap:12px}.pf-lien{font-size:14px}
  .pf.accueil .pf-col{display:flex;flex-direction:column-reverse;gap:30px;text-align:center;min-height:0;max-width:530px}
  .pf-accueil-ph{padding:6px;transform:rotate(1.6deg)}.pf-accueil-ph img{aspect-ratio:1.5/1}
  .pf-duo{grid-template-columns:1fr 90px}
}
@media (max-width:480px){
  .pf-marque{font-size:19px;letter-spacing:-.5px}.pf-marque svg{width:28px;height:28px}.pf-liens{gap:8px}.pf-lien{font-size:13px}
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
    if(el.plus !== false && der && der.value.trim() && !box.querySelector('.pf-rep:last-of-type .pf-moins')) rendreQuestion(n, el, ctx), (box.querySelector('.pf-rep:last-of-type textarea') || {focus(){}}).focus(); };
  box.onclick = ev => { const b = ev.target.closest('button'); if(!b) return; ev.stopPropagation();
    const v = [...box.querySelectorAll('textarea')].map(t => t.value);
    if(b.hasAttribute('data-plus')) v.push(''); else if(b.dataset.moins){ v.splice(+b.dataset.moins, 1); if(!v.length) v.push(''); }
    poser(el.id, v); rendreQuestion(n, el, ctx); if(b.hasAttribute('data-plus')){ const t = [...box.querySelectorAll('textarea')].pop(); if(t) t.focus(); } };
}
/* ---------- une demande photo (son mannequin, son « + ») ---------- */
const phX = (k, pris) => pris ? `<button type="button" class="pf-phx" data-phx="${esc(k)}" aria-label="Retirer cette photo" title="Retirer cette photo">×</button>` : '';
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
    const v = await ctx.photo({guide: el.guide, aide: el.aide || el.theme || ''}); if(!v) return;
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
  box.innerHTML = L.map((f, i) => {
    const titre = F.nomme ? `<span class="pf-nomp" contenteditable="${ctx.edition ? 'false' : 'plaintext-only'}" data-nom="${i}" data-ph="${esc(F.phNom)}" spellcheck="true">${esc(f.nom)}</span>`
      : `<span>${esc(nomF + ' ' + (i + 1))}${f.ch.prenom || f.ch.nom ? ' · ' + esc(f.ch.prenom || f.ch.nom) : ''}</span>`;
    let h = `<details class="pf-dep" data-i="${i}"${ctx.edition || ouvert.has(f.id) || F.nomme ? ' open' : ''}><summary>${titre}${i > 0 || L.length > 1 ? `<button type="button" class="pf-moins" data-moins="${i}" aria-label="Retirer" title="Retirer">×</button>` : ''}</summary><div class="pf-corps">`;
    const C = F.champs || [], courts = C.filter(c => c[3]), longs = C.filter(c => !c[3]);
    const champ = c => { const [lib, ph] = libChamp(el, c); return `<div class="pf-champ"><span class="pf-lib">${esc(lib)}</span>` + (c[3] ? `<input class="pf-court" data-ch="${c[0]}" data-i="${i}" value="${esc(f.ch[c[0]] || '')}" placeholder="${esc(ph)}"${ctx.edition ? ' readonly tabindex="-1"' : ''}>`
      : `<textarea data-ch="${c[0]}" data-i="${i}" rows="3" placeholder="${esc(ph)}"${ctx.edition ? ' readonly tabindex="-1"' : ''}>${esc(f.ch[c[0]] || '')}</textarea>`) + '</div>'; };
    if(courts.length === 2) h += `<div class="pf-duo${F.chien ? ' egal' : ''}">${courts.map(champ).join('')}</div>`; else h += courts.map(champ).join('');
    h += longs.map(champ).join('');
    if(F.angles){ h += `<span class="pf-lib">${esc(S((el.champs || {}).photos && el.champs.photos.lib) || F.libPhotos)}</span><div class="pf-phs">` + F.angles.map(a => casePh(i + ':' + a[0], a[1], F.chien ? 'chien' : 'tete', a[0], f.ph[a[0]])).join('') + '</div>';
      if(F.note) h += `<p class="pf-note">${esc(S(el.note) || F.note)}</p>`; }
    if(F.liste){ const P = f.phs.filter(Boolean); h += '<div class="pf-phs">' + P.map((v, k) => caseL(i + ':#' + k, '', 'tete', '', v)).join('') + casePh(i + ':#+', '', 'tete', '', '') + '</div>'; }   // V102 (Luc) : toujours une case de plus, chaque photo a sa croix
    return h + '</div></details>'; }).join('')
    + ((F.maxi && L.length >= F.maxi) || (!F.nomme && !ctx.edition && !plein(L[L.length - 1])) ? '' : `<button type="button" class="pf-plus" data-plusf>＋<small>${esc(S(el.ajout) || (F.nomme || F.liste ? F.ajout : F.ajout + ' ' + (L.length + 1)))}</small></button>`);
  if(ctx.edition) return;
  const garder = () => { poser(el.id, L); if(F.depart) poser('_dep_' + el.id, 1); };
  box.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { const f = L[+d.dataset.i]; if(f){ if(d.open) ouvert.add(f.id); else ouvert.delete(f.id); } }));
  box.oninput = ev => { const t = ev.target, f = L[+t.dataset.i]; if(!f) return;
    if(t.dataset.ch){ f.ch[t.dataset.ch] = t.value; garder(); if(!box.querySelector('[data-plusf]') && plein(L[L.length - 1]) && !(F.maxi && L.length >= F.maxi)) rendreFiche(n, el, ctx); } };
  box.addEventListener('focusout', ev => { const t = ev.target; if(t.dataset && t.dataset.nom != null){ const f = L[+t.dataset.nom]; if(f){ f.nom = t.textContent.trim(); garder(); } } });
  box.onclick = async ev => { const b = ev.target.closest('button'); if(!b) return;
    if(b.closest('summary')) ev.preventDefault(); ev.stopPropagation();
    if(b.hasAttribute('data-plusf')){ const f = {id: nid(), nom: '', ch: {}, ph: {}, phs: []}; L.push(f); ouvert.add(f.id); garder(); rendreFiche(n, el, ctx);
      const x = box.querySelector(`details[data-i="${L.length - 1}"] input, details[data-i="${L.length - 1}"] [contenteditable="plaintext-only"], details[data-i="${L.length - 1}"] textarea`); if(x) x.focus(); return; }
    if(b.dataset.moins){ L.splice(+b.dataset.moins, 1); garder(); rendreFiche(n, el, ctx); return; }
    if(b.dataset.phx){ const [i, k] = b.dataset.phx.split(':'), f = L[+i]; if(f && k[0] === '#'){ f.phs = f.phs.filter(Boolean); f.phs.splice(+k.slice(1), 1); garder(); rendreFiche(n, el, ctx); } return; }
    if(b.dataset.ph){ const [i, k] = b.dataset.ph.split(':'), f = L[+i]; if(!f) return;
      const a = (F.angles || []).find(x => x[0] === k), v = await ctx.photo({guide: F.chien ? '' : 'visage', aide: a ? a[1] : (f.nom || f.ch.nom || '')}); if(!v) return;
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

/* ---------- la page : l'en-tête (la boussole, « Mode d'emploi », « Discuter avec l'IA », « Mon espace »), l'étape, les éléments en colonne, les touches en bas ---------- */
const NAV = {suivant: 'pf-cta fleche', demarrer: 'pf-cta fleche', retour: 'pf-ret', passer: 'pf-lien-t', telecharger: 'pf-cta', envoyer: 'pf-cta fleche', accueil: 'pf-ret'};
let dlg = '', DIA = {fil: [], attente: false, propose: null};
function rendre(scene, ctx){
  style(); const J = ctx.jeu, {style: ST, textes: T} = norm(J), p = ctx.p;
  let pf = scene.querySelector(':scope > .pf');
  if(!pf){ pf = document.createElement('div'); pf.className = 'pf'; scene.appendChild(pf);
    pf.innerHTML = '<header class="pf-tete"></header><main class="pf-col"><div class="pf-haut"></div><div class="pf-els"></div><div class="pf-nav"><span class="pf-gauche"></span><span class="pf-droite"></span></div></main><div class="pf-dlgs"></div>'; }
  const s = pf.style, fondP = ST.fond === 'papier' ? 'url("/moteur/parcours/papier.webp")' : 'none', pageFond = (p.fonds || []).some(f => f && f.image);
  s.setProperty('--pf-fond', fondP); s.setProperty('--pf-papier', HEX(ST.papier) || '#fff7e8'); s.setProperty('--pf-encre', HEX(ST.encre) || '#113e39'); s.setProperty('--pf-vert', HEX(ST.vert) || '#096457');
  s.setProperty('--pf-ombre', HEX(ST.ombre) || '#043e36'); s.setProperty('--pf-etiquette', HEX(ST.etiquette) || '#925117'); s.setProperty('--pf-doux', 'color-mix(in srgb, var(--pf-encre) 82%, #fff)');
  s.setProperty('--pf-titres', FONTES[ST.titres] || FONTES.georgia); s.setProperty('--pf-texte', FONTES[ST.texte] || FONTES.arial);
  pf.classList.toggle('fond-page', pageFond);
  const ps = ctx.pages, etapes = ps.filter(etapeDe), ie = etapes.indexOf(p), acc = ps.indexOf(p) === 0;
  pf.classList.toggle('accueil', acc);
  pf.querySelector('.pf-tete').innerHTML = `<span class="pf-marque" data-pf="marque">${BOUSSOLE}<span>${esc(T.marque)}</span></span><nav class="pf-liens"><span class="pf-pile"><button type="button" class="pf-lien" data-dlg="emploi">${esc(T.emploi)}</button>`
    + `<button type="button" class="pf-lien" data-dlg="ia">${esc(T.ia)}</button></span><button type="button" class="pf-lien" data-dlg="espace">${esc(T.espace)}${compte() ? ' ✓' : ''}</button></nav>`;
  pf.querySelector('.pf-haut').innerHTML = ie >= 0 ? `<div class="pf-etape"><small class="pf-etiq">${esc(T.etape.replace('{n}', ie + 1).replace('{t}', etapes.length))}</small>${ie > 0 ? `<button type="button" class="pf-lien" data-retour>${esc(T.retour)}</button>` : ''}</div><div class="pf-barre"><i style="width:${Math.round((ie + 1)/etapes.length*100)}%"></i></div>` : '';
  const els = pf.querySelector('.pf-els'), G = pf.querySelector('.pf-gauche'), Dr = pf.querySelector('.pf-droite');
  const vus = ctx.vus;
  const L = (p.elements || []).filter(e => !ctx.mise(p, e.id).cache && e.type !== 'son').sort((a, b) => (+ctx.mise(p, a.id).y || 0) - (+ctx.mise(p, b.id).y || 0));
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
    const f = el.type === 'touche' && el.fonction ? el.fonction.type : '';
    if(el.type === 'touche'){ ['pf-cta', 'pf-ret', 'pf-lien-t', 'fleche'].forEach(k => n.classList.remove(k)); (NAV[f] || 'pf-cta').split(' ').forEach(k => n.classList.add(k)); }
    if(el.type === 'texte' && el.style !== 'titre') n.classList.toggle('petit', el.petit === true);
    n.classList.toggle('choisi', ctx.edition && ctx.choisi === el.id);
    const nav = el.type === 'touche' && NAV[f] && !acc && !el.dansPage;
    (nav ? (f === 'passer' ? G : Dr) : els).appendChild(n);
    if(nav && f === 'retour') Dr.insertBefore(n, Dr.firstChild);
  });
  if(acc){ let fig = pf.querySelector('.pf-accueil-ph'); const src = ctx.imageSrc(ST.photo) || '/moteur/parcours/accueil.webp';
    if(!fig){ fig = document.createElement('figure'); fig.className = 'pf-accueil-ph'; fig.innerHTML = '<img alt="">'; }
    fig.dataset.pf = 'photo'; const im = fig.querySelector('img'); if(im.getAttribute('src') !== src) im.src = src;
    const col = pf.querySelector('.pf-col'); if(fig.parentNode !== col) col.appendChild(fig); }
  else { const fig = pf.querySelector('.pf-accueil-ph'); if(fig) fig.remove(); }
  pf.querySelector('.pf-nav').hidden = !G.children.length && !Dr.children.length;
  // les fenêtres : celle qu'on a ouverte (ou, dans l'atelier, celle qu'on règle)
  const voir = ctx.edition ? ctx.voir || '' : dlg;
  rendreDlg(pf, voir, ctx, T);
  if(!pf._branche){ pf._branche = true; pf.addEventListener('click', ev => {
    const b = ev.target.closest('[data-dlg], [data-retour], .pf-x, [data-fermer]'); if(!b || ctx0().edition) return;
    if(b.dataset.dlg){ dlg = b.dataset.dlg; ctx0().rendre(); return; }
    if(b.hasAttribute('data-retour')){ ctx0().agir({type: 'retour'}); return; }
    dlg = ''; ctx0().rendre(); }); }
  if(!ctx.edition && !rendre._photos){ rendre._photos = true; chargerPhotos().then(a => { if(a) ctx0().rendre(); }); }
}
let CTX = null; const ctx0 = () => CTX;
function noeudPropre(el){ const n = document.createElement('div'); n.className = 'el ' + el.type; n.dataset.id = el.id; const c = document.createElement('span'); c.className = 'contenu'; n.appendChild(c); return n; }
function police(n, el, m){ const s = n.style; s.fontFamily = FONTES[el.police] || ''; s.color = /^#[0-9a-f]{3,8}$/i.test(el.couleur || '') ? el.couleur : ''; s.fontWeight = el.gras === false ? '400' : '';
  s.fontStyle = el.italique ? 'italic' : ''; s.fontSize = m && +m.taille ? Math.max(12, Math.min(40, +m.taille)) + 'px' : ''; }

/* ---------- les fenêtres : « Mode d'emploi », « Discuter avec l'IA », « Mon espace », l'envoi ---------- */
function rendreDlg(pf, k, ctx, T){
  const box = pf.querySelector('.pf-dlgs');
  if(!k){ box.innerHTML = ''; return; }
  if(box.dataset.k === k && box.firstChild && !ctx.edition && k === 'ia' && DIA.vu === DIA.fil.length + ':' + DIA.attente + ':' + !!DIA.propose) return;
  box.dataset.k = k;
  let h = `<div class="pf-dlg" data-pf="${k}"><div class="pf-dlg-b" role="dialog" aria-modal="true"><button type="button" class="pf-x" aria-label="Fermer">×</button>`;
  if(k === 'emploi') h += `<h2>${esc(T.emploiTitre)}</h2><p>${esc(T.emploiTexte)}</p>`;
  if(k === 'ia'){ DIA.vu = DIA.fil.length + ':' + DIA.attente + ':' + !!DIA.propose;
    h += `<h2>${esc(T.iaTitre)}</h2><div class="pf-fil"><p class="ia">${esc(T.iaIntro)}</p>` + DIA.fil.map(m => `<p class="${m.role === 'user' ? 'moi' : 'ia'}">${esc(m.vu || m.content)}</p>`).join('') + (DIA.attente ? '<p class="ia">…</p>' : '') + '</div>'
      + (DIA.propose ? `<div class="pf-propose"><p>${esc(T.iaRemplir)}</p><div class="pf-ligne"><button type="button" class="pf-btn" data-remplir="1">${esc(T.iaOui)}</button><button type="button" class="pf-btn doux" data-remplir="0">${esc(T.iaNon)}</button></div></div>` : '')
      + `<div class="pf-ligne"><textarea class="pf-dit" rows="2" placeholder="${esc(T.iaPh)}"${ctx.edition ? ' readonly' : ''}></textarea><button type="button" class="pf-btn" data-dire>${esc(T.iaEnvoyer)}</button></div><p class="pf-etat"></p>`; }
  if(k === 'espace' || k === 'envoi'){ const c = compte();
    if(c && k === 'espace') h += `<h2>${esc(T.espaceTitre)}</h2><p>${esc(c.email || '')}</p><p class="pf-ok">${esc(T.enregistre)}</p><div class="pf-ligne"><button type="button" class="pf-btn" data-sauver>${esc(T.envoiTitre)}</button><button type="button" class="pf-btn doux" data-deco>${esc(T.deconnexion)}</button></div><p class="pf-etat"></p>`;
    else { const cr = (pf._mode || 'creer') === 'creer';
      h += `<h2>${esc(k === 'envoi' ? T.envoiTitre : T.espaceTitre)}</h2><p>${esc(k === 'envoi' ? T.envoiTexte : T.espaceTexte)}</p>`
        + `<div class="pf-onglets"><button type="button" data-mode="creer" aria-pressed="${cr}">${esc(T.espaceCreer)}</button><button type="button" data-mode="connexion" aria-pressed="${!cr}">${esc(T.espaceConnexion)}</button></div>`
        + `<form class="pf-form" autocomplete="on" onsubmit="return false"><label>${esc(T.email)}<input class="pf-court" type="email" name="email" autocomplete="email"${ctx.edition ? ' readonly' : ''}></label>`
        + `<label>${esc(T.mdp)}<input class="pf-court" type="password" name="mdp" autocomplete="${cr ? 'new-password' : 'current-password'}"${ctx.edition ? ' readonly' : ''}></label>`
        + (cr ? `<label>${esc(T.confirmation)}<input class="pf-court" type="password" name="conf" autocomplete="new-password"${ctx.edition ? ' readonly' : ''}></label>` : `<p class="pf-note">${esc(T.oubli)}</p>`)
        + `<div class="pf-ligne" style="margin-top:14px"><button type="button" class="pf-btn" data-compte>${esc(cr ? T.espaceCreer : T.espaceConnexion)}</button>${k === 'envoi' ? `<button type="button" class="pf-btn doux" data-sans>${esc(T.envoiSans)}</button>` : ''}</div></form><p class="pf-etat"></p>`; } }
  box.innerHTML = h + '</div></div>';
  if(ctx.edition) return;
  const etat = t => { const e = box.querySelector('.pf-etat'); if(e) e.textContent = t || ''; };
  box.onclick = async ev => { const b = ev.target.closest('button'); if(!b) return; ev.stopPropagation();
    if(b.classList.contains('pf-x')){ dlg = ''; ctx.rendre(); return; }
    if(b.dataset.mode){ pf._mode = b.dataset.mode; box.dataset.k = ''; rendreDlg(pf, k, ctx, T); return; }
    if(b.hasAttribute('data-dire')){ const t = box.querySelector('.pf-dit'), v = t.value.trim(); if(!v || DIA.attente) return; t.value = ''; await direIA(v, ctx, etat); return; }
    if(b.dataset.remplir){ if(b.dataset.remplir === '1') remplir(DIA.propose, ctx.jeu); DIA.propose = null; ctx.rendre(); return; }
    if(b.hasAttribute('data-compte')){ const f = box.querySelector('form'), em = f.email.value.trim(), md = f.mdp.value, cr = (pf._mode || 'creer') === 'creer';
      if(cr && md !== f.conf.value){ etat('Les deux mots de passe ne sont pas les mêmes.'); return; }
      etat('Un instant…'); const r = await api(ctx, '/compte/' + (cr ? 'creer' : 'connexion'), 'POST', cr ? {email: em, motDePasse: md, confirmation: f.conf.value} : {email: em, motDePasse: md});
      if(!r.ok){ etat(r.erreur); return; }
      garderCompte({jeton: r.d.jeton, fin: r.d.fin, email: (r.d.compte || {}).email || em});
      if(k === 'envoi'){ await envoyer(ctx, etat, T); return; }
      if(!cr){ const g = await api(ctx, '/compte/concept', 'GET'); if(g.ok && g.d.concept) reprendre(g.d.concept); }
      box.dataset.k = ''; ctx.rendre(); return; }
    if(b.hasAttribute('data-sans')){ etat('Un instant…'); const r = await api(ctx, '/public/parcours', 'POST', await concept(ctx.jeu)); etat(r.ok ? T.envoye : r.erreur); return; }
    if(b.hasAttribute('data-sauver')){ await envoyer(ctx, etat, T); return; }
    if(b.hasAttribute('data-deco')){ await api(ctx, '/compte/deconnexion', 'POST', {}); garderCompte(null); box.dataset.k = ''; ctx.rendre(); return; } };
  const t = box.querySelector('.pf-dit'); if(t){ t.onkeydown = ev => { if(ev.key === 'Enter' && !ev.shiftKey){ ev.preventDefault(); box.querySelector('[data-dire]').click(); } }; setTimeout(() => t.focus(), 30); const fil = box.querySelector('.pf-fil'); fil.scrollTop = fil.scrollHeight; }
}
/* ---------- le serveur : l'IA du parcours, les comptes (Serveur Cloudflare/src/index.js) ---------- */
const K_CPT = 'jeu-perso-compte';
const compte = () => { try{ const c = JSON.parse(localStorage.getItem(K_CPT) || 'null'); return c && c.jeton && (!c.fin || c.fin > Date.now()) ? c : null; }catch(e){ return null; } };
const garderCompte = c => { try{ if(c) localStorage.setItem(K_CPT, JSON.stringify(c)); else localStorage.removeItem(K_CPT); }catch(e){} };
async function api(ctx, chemin, methode, corps){
  const base = ctx.serveur; if(!base) return {ok: false, erreur: 'Le serveur n’est pas joignable pour l’instant.'};
  const c = compte(), h = {'content-type': 'application/json'}; if(c) h.authorization = 'Bearer ' + c.jeton;
  try{ const r = await fetch(base + chemin, {method: methode, headers: h, body: methode === 'GET' ? undefined : JSON.stringify(corps || {})}); let d = {}; try{ d = await r.json(); }catch(e){}
    if(r.status === 429) return {ok: false, erreur: 'Trop d’essais : réessaie dans ' + Math.ceil((+d.apres || 60)/60) + ' min.'};
    return r.ok ? {ok: true, d} : {ok: false, erreur: S(d.erreur) || 'Le serveur a refusé (' + r.status + ').'}; }
  catch(e){ return {ok: false, erreur: 'Le réseau ne répond pas.'}; }
}
async function concept(J){ return {version: 102, reponses: reponses(J, true), envoye: new Date().toISOString()}; }
async function envoyer(ctx, etat, T){ etat('Envoi…'); await chargerPhotos(); const r = await api(ctx, '/compte/concept', 'PUT', await concept(ctx.jeu)); etat(r.ok ? T.envoye : r.erreur); return r.ok; }
function reprendre(c){ /* les réponses gardées sur le serveur reviennent sur ce téléphone (les textes ; les photos restent sur le serveur) */
  if(c && c.local && typeof c.local === 'object') ecrireTout(Object.assign(lire(), c.local)); }
// l'IA : la conversation, puis (avec l'accord de la personne) les cases remplies ; la synthèse va dans le carnet
async function direIA(v, ctx, etat){
  DIA.fil.push({role: 'user', content: v}); DIA.attente = true; ctx.rendre();
  const r = await api(ctx, '/public/ia/messages', 'POST', {messages: DIA.fil.slice(-20).map(m => ({role: m.role, content: m.content})), concept: reponses(ctx.jeu, false)});
  DIA.attente = false;
  if(!r.ok){ DIA.fil.pop(); ctx.rendre(); setTimeout(() => { const e = document.querySelector('.pf-dlgs .pf-etat'); if(e) e.textContent = r.erreur; }, 20); return; }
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
function envoi(ctx){ if(compte()){ const T = norm(ctx.jeu).textes; dlg = 'espace'; ctx.rendre(); setTimeout(() => envoyer(ctx, t => { const e = document.querySelector('.pf-dlgs .pf-etat'); if(e) e.textContent = t; }, T), 30); } else { dlg = 'envoi'; ctx.rendre(); } }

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
  return {id: 'j-perso', nom: 'Création d’un jeu personnalisé', personnages: [], enigmes: [], images: [], adresse: null, enLigne: null, pages, cote: [], concept: '', joueurs: 1, prix: 'gratuit',
    parcours: {style: {}, textes: {}, lien: {adresse: ADRESSE0, anciennes: []}}};
}
// un jeu personnalisé d'avant (la V94, sans « parcours ») : ses pages sont mises de côté, le parcours proposé prend leur place (rien n'est perdu)
function migrer(j){ if(!j || typeof j !== 'object') return jeuDefaut();
  if(j.parcours && typeof j.parcours === 'object'){ (j.pages || []).forEach(p => (p.elements || []).forEach(e => { if(e.type === 'question' && e.plus === undefined && ['occasion', 'nom', 'ambiance'].includes(e.cle)) e.plus = false; })); return j; }   // V102 (Luc) : les réponses uniques n'ont pas de +
  const d = jeuDefaut(); d.cote = (Array.isArray(j.cote) ? j.cote : []).concat(Array.isArray(j.pages) ? j.pages : []); return d; }
window.Parcours = Object.freeze({jeuDefaut, migrer, ADRESSE0, QUESTIONS, ORDRE_IA, ANGLES, ANGLES_CHIEN, FICHES, STYLE0, TEXTES0, FONTES, tete, chien, mannequin: MQ, norm, reponses, liste, fiches, lire,
  rendre(scene, ctx){ CTX = ctx; rendre(scene, ctx); }, quitter(scene){ const pf = scene.querySelector(':scope > .pf'); if(pf) pf.remove(); dlg = ''; },
  agir(f, ctx){ CTX = ctx; if(f.type === 'telecharger'){ telecharger(ctx.jeu); return true; } if(f.type === 'envoyer'){ envoi(ctx); return true; } if(f.type === 'passer'){ ctx.agir({type: 'suivant'}); return true; } return false; },
  ouvrir(k){ dlg = k || ''; if(CTX) CTX.rendre(); }, dlg: () => dlg, dia: () => DIA, compte, remplir, jsons, concept});
})();
