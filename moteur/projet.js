/* Le projet d'un jeu (V45) : d'un jeu de l'atelier au projet que joue le moteur. Un seul calcul, pour l'atelier (son aperçu, le jeu mis en ligne)
   et pour la page « Les jeux » (jeux/ : jouer à un jeu de l'atelier comme un joueur, même s'il n'est pas encore en ligne).
   Projet.charger() lit le travail le plus récent, sans jamais rien écrire : sur cet appareil (le brouillon de l'atelier), la branche atelier-travail, le site. */
(function(){
'use strict';
const trouver = (L, id) => (L || []).find(x => x && x.id === id);
const clone = o => JSON.parse(JSON.stringify(o));
const extDe = im => (/\.png$/i.test(im.fichier || '') ? '.png' : '.jpg');   // V36 : les figurines gardent leur fond transparent
const toutes = j => (j.pages || []).concat(j.cote || []);   // les pages du jeu, puis celles mises de côté
const imagesDuFond = p => (Array.isArray(p.fonds) ? p.fonds : []).filter(x => x && x.image).map(x => ({type: 'image', image: x.image}));
const imagesEnigme = p => p.type === 'enigme' && window.Enigmes ? Enigmes.images(p.enigme).map(id => ({type: 'image', image: id})) : [];   // V32 : la photo, le plan, les personnages
const imagesPersos = (P, p, j) => p.type === 'personnages' && j ? (j.personnages || []).map(id => trouver(P.personnages, id)).filter(Boolean)   // V41 : la photo de près, le pion, la vidéo de chacun
  .flatMap(f => ['photo', 'pion', 'video'].map(k => f[k])).filter(Boolean).map(id => ({type: 'image', image: id})) : [];
const imagesTouches = p => (p.elements || []).filter(e => e.type === 'touche' && !e.cote && e.fonction && e.fonction.type === 'video' && e.fonction.video).map(e => ({type: 'image', image: e.fonction.video}));   // V41 : « Montrer une vidéo »
const imagesPage = (P, p, j) => imagesEnigme(p).concat(imagesPersos(P, p, j), imagesTouches(p));
// enLigne : le jeu fini (ses photos dans son dossier, sans les pages mises de côté) ; sinon : le moteur est dans moteur/, les photos de l'atelier dans ../atelier/images/
function resoudre(P, j, enLigne, apercuSrc){
  const imgs = {}, AP = apercuSrc || {};
  (enLigne ? j.pages : toutes(j)).forEach(p => imagesDuFond(p).concat(p.elements || [], imagesPage(P, p, j)).forEach(e => {
    if(e.type !== 'image' || e.cote) return;
    const im = trouver(P.images, e.image); if(!im) return;
    imgs[im.id] = im.type === 'photo' ? {type: 'photo', nom: im.nom, src: enLigne ? 'images/' + im.id + extDe(im) : (AP[im.id] || im.fichier)}
                : im.type === 'video' ? {type: 'video', nom: im.nom, src: enLigne ? im.fichier : (AP[im.id] || im.fichier), affiche: enLigne ? im.affiche : (AP[im.id + '#a'] || im.affiche)}
                                      : {type: 'dessin', nom: im.nom, base: im.base, reglages: Object.assign(clone(im.reglages || {}), {fige: false})};
  }));
  const ici = s => s && !/^(data|blob):/.test(s) ? '../atelier/' + s : s;
  if(!enLigne) Object.values(imgs).forEach(im => { if(im.type === 'photo' || im.type === 'video'){ im.src = ici(im.src); if(im.affiche) im.affiche = ici(im.affiche); } });
  // dans l'aperçu, les pages mises de côté sont là aussi (pour les modifier), mais le jeu ne passe pas par elles ; le jeu fini ne les a pas
  const pages = (enLigne ? clone(j.pages) : clone(j.pages).concat(clone(j.cote || []).map(p => Object.assign(p, {cote: true}))))
    .map(p => Object.assign(p, {elements: (p.elements || []).filter(e => !e.cote)}));   // les éléments mis de côté restent dans l'atelier seulement
  pages.forEach(p => p.elements.forEach(e => {   // V25 : une image avec ses propres réglages (l'heure…), ou fixe : sa propre entrée pour le moteur
    const im = e.type === 'image' && imgs[e.image];
    if(im && im.type === 'video' && e.fixe){ const id = e.image + '~fixe'; imgs[id] = {type: 'photo', nom: im.nom, src: im.affiche}; e.image = id; return; }   // V30 : une vidéo « fixe » : son image d'attente
    if(!im || im.type !== 'dessin' || (!e.reglages && !e.fixe)) return;
    const id = e.image + '~' + e.id;
    imgs[id] = Object.assign({}, im, {reglages: Object.assign({}, im.reglages, e.reglages || {}, {fige: !!e.fixe})});
    e.image = id;
  }));
  return {nom: j.nom, pages, images: imgs,
          personnages: (j.personnages || []).map(id => trouver(P.personnages, id)).filter(Boolean).map(p => ({id: p.id, nom: p.nom, affiche: p.affiche || '', role: p.role || '', couleur: p.couleur, voix: p.voix,
            resume: p.resume || '', histoire: p.histoire || '', photo: p.photo || '', pion: p.pion || '', video: p.video || '', timbre: p.timbre || 'femme'})),   // V41 : sa fiche
          enigmes: (j.enigmes || []).map(id => trouver(P.enigmes, id)).filter(Boolean).map(e => ({id: e.id, nom: e.nom, question: e.question || '', reponse: e.reponse || '', indice: e.indice || ''}))};
}
/* V51 : les retouches acceptées par Luc dans SON travail : l'atelier les fait une fois (P.graines, au chargement, en mémoire : elles entrent dans atelier.json à son
   prochain changement) ; la page « Les jeux » les fait aussi, en mémoire, sinon un joueur ne les voyait qu'après ce changement (la V50 : vue dans l'atelier, pas dans « Les jeux »). */
function retoucher(o){
  if(!o || typeof o !== 'object' || !Array.isArray(o.jeux)) return o;
  if(!Array.isArray(o.graines)) o.graines = [];
  if(!o.graines.includes('g-jeu2-v50')){   // V50 (Luc, 07/12 : « oui ») : dans le Jeu 2 déjà semé, l'alarme se compose sur le pavé de chiffres, et le paramétrage propose « chacun sur son téléphone »
    o.graines.push('g-jeu2-v50');
    const j = o.jeux.find(x => x && x.id === 'j-nuit-horloger');
    if(j && Array.isArray(j.pages)){
      const al = j.pages.find(p => p.id === 'pg-h-alarme' && p.type === 'enigme' && p.enigme && (p.enigme.modele || 'simple') === 'simple'), r = al && al.enigme.reponse;
      if(r && (!r.clavier || r.clavier === 'texte')){ const L = Array.isArray(r.acceptes) ? r.acceptes : [], ch = L.filter(a => /^\d{2,8}$/.test(String(a).trim()));
        if(ch.length){ r.clavier = 'chiffres'; r.acceptes = ch.concat(L.filter(a => !ch.includes(a))); } }   // le code en chiffres d'abord : il donne le nombre de cases
      const pa = j.pages.find(p => p.id === 'pg-h-joueurs' && p.type === 'parametrage' && p.parametrage);
      if(pa) pa.parametrage.telephones = true;
    }
  }
  return o;
}
const BRANCHE = 'https://raw.githubusercontent.com/jeu-interactif/jeu-interactif.github.io/atelier-travail/atelier/atelier.json';
const lire = u => fetch(u, {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null);
async function charger(){   // le travail le plus récent (jamais rien d'écrit)
  let ici = null; try{ ici = JSON.parse(localStorage.getItem('atelier-brouillon') || 'null'); }catch(e){}
  const L = [ici].concat(await Promise.all([lire(BRANCHE + '?t=' + Date.now()), lire('/atelier/atelier.json')])).filter(o => o && typeof o === 'object' && Array.isArray(o.jeux));
  L.sort((a, b) => String(b.modifie || '').localeCompare(String(a.modifie || '')));
  return retoucher(L[0] || null);   // V51 : avec les retouches acceptées par Luc
}
window.Projet = {resoudre, charger, retoucher, extDe, toutes, imagesDuFond, imagesPage, trouver};
})();
