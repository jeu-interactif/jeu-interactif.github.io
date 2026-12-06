/* Décor « le manoir » (bibliothèque de l'atelier, decors/). Le manoir à la tombée du jour (vers 18 h), sur l'accueil du jeu — demandé par Luc le 05/12/2026.
   Dessiné en direct dans le <canvas id="manoir"> : ciel de fin de journée, nuages qui dérivent, pénombre qui s'installe puis se lève
   (un cycle de 2 min 30, sans jamais aller jusqu'à la nuit), fenêtres qui s'allument une à une, fumée de cheminée, brume,
   arbres qui bougent au vent, hiboux qui traversent le ciel, et un hibou perché sur la tour qui s'envole de temps en temps.
   Coordonnées : 640 × 440 (le format 16/11 de l'image), mises à l'échelle de l'écran. Rien ne bouge si l'appareil demande moins d'animations.
   Réglable depuis l'atelier (V6) : Manoir.regler({heure, penombre, nuages, brume, hiboux, perche}), voir projet.json.
   Depuis la V9 : plusieurs manoirs à la fois (une image par toile) : const m = Manoir.creer(toile, reglages) ; m.regler(…) ; m.arreter().
   V25 : réglage « fige » (une image fixe, Luc : « je ne la veux pas dynamique, mais statique ») : dessinée une fois, rien ne bouge.
   En « fond » (image plein écran), le cadre suit la forme de l'écran : sur un téléphone en hauteur, le ciel monte au-dessus du manoir. */
(function(){
  'use strict';
  function creer(cv, reglages){
  if(!cv || !cv.getContext) return null;
  const cx = cv.getContext('2d');
  let fini = false;
  const W = 640, H = 440, SOL = 362, CYCLE = 150, TOUR = {x: 470, y: 98};
  const CALME0 = matchMedia('(prefers-reduced-motion: reduce)').matches;   // l'appareil demande moins d'animations
  const TAU = Math.PI*2;
  let S = 1, L = null, ARBRES = [], dernier = 0;
  let VX = 0, VY = 0, VW = W, VH = H;   // la partie visible du décor (tout, sauf en plein écran)
  const R = Object.assign({heure: '18h', penombre: 'va-et-vient', nuages: 'quelques', brume: 'legere', hiboux: 'quelques', perche: true, fige: false}, reglages || {});
  const calme = () => CALME0 || !!R.fige;   // rien ne bouge
  // l'heure : la pénombre va de p0 à p1 (0 = le couchant, 1 = la pénombre), et « nuit » assombrit le ciel en plus
  const HEURES = {'17h': [0, .3, 0], '18h': [0, 1, 0], '19h': [.55, 1, .3], 'nuit': [1, 1, 1]};
  const debut = performance.now();
  let graine = 1;
  const alea = () => (graine = graine*16807 % 2147483647)/2147483647;   // le même tirage à chaque fois (le décor ne change pas)
  const rnd = (a, b) => a + Math.random()*(b - a);                       // le vrai hasard (hiboux, fumée)
  const lisse = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a)/(b - a))); return k*k*(3 - 2*k); };

  function toile(w, h){
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w*S)); c.height = Math.max(1, Math.ceil(h*S));
    const g = c.getContext('2d'); g.scale(S, S);
    return [c, g];
  }

  /* ---------- le décor (dessiné une fois, à chaque changement de taille) ---------- */
  function faireCiel(){
    const [c, g] = toile(W, H);
    const d = g.createLinearGradient(0, 0, 0, SOL);
    d.addColorStop(0, '#1c2748'); d.addColorStop(.3, '#3a3a66'); d.addColorStop(.55, '#7b5778');
    d.addColorStop(.78, '#cf8670'); d.addColorStop(.92, '#efb07a'); d.addColorStop(1, '#f6c98a');
    g.fillStyle = d; g.fillRect(0, 0, W, H);
    const so = g.createRadialGradient(120, 330, 0, 120, 330, 300);   // le soleil vient de se coucher, à gauche
    so.addColorStop(0, 'rgba(255,222,160,.85)'); so.addColorStop(.18, 'rgba(255,180,120,.45)');
    so.addColorStop(.5, 'rgba(240,140,110,.12)'); so.addColorStop(1, 'rgba(240,140,110,0)');
    g.fillStyle = so; g.fillRect(0, 0, W, H);
    return c;
  }
  function faireHaut(){   // le ciel au-dessus de l'image, quand l'écran est plus haut que large
    const h = -VY, [c, g] = toile(W, h), d = g.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, '#0a0f22'); d.addColorStop(1, '#1c2748'); g.fillStyle = d; g.fillRect(0, 0, W, h);
    return c;
  }
  function crete(g, y, amp, f, ph, coul){
    g.beginPath(); g.moveTo(0, H);
    for(let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(x*f + ph)*amp + Math.sin(x*f*2.7 + ph*3)*amp*.35);
    g.lineTo(W, H); g.closePath(); g.fillStyle = coul; g.fill();
  }
  function faireLointain(){
    const [c, g] = toile(W, H);
    crete(g, 304, 12, .011, 1.3, '#7a6185');
    graine = 11; g.fillStyle = '#5a4a6c';
    for(let x = 0; x < W; x += 5 + alea()*9){                         // une rangée d'arbres sur la colline
      const y = 324 + Math.sin(x*.02 + 4.1)*9 + Math.sin(x*.054 + 12.3)*3, r = 3 + alea()*5;
      g.beginPath(); g.ellipse(x, y - r*.6, r*.8, r*1.4, 0, 0, TAU); g.fill();
    }
    crete(g, 326, 9, .02, 4.1, '#5a4a6c');
    crete(g, 346, 7, .03, 2.2, '#3a3249');
    return c;
  }

  // les fenêtres : x, y, largeur, hauteur, arrondie, seuil d'allumage (0 = toujours allumée, 2 = jamais), bougie (vacille davantage)
  const FEN = [
    [462, 262, 16, 24, 0, 0, 1],
    [462, 214, 16, 20, 1, .7, 0], [462, 312, 16, 26, 0, .45, 0],
    [212, 266, 16, 22, 0, .55, 0], [244, 266, 16, 22, 0, .85, 1], [372, 266, 16, 22, 0, .35, 0], [404, 266, 16, 22, 0, 2, 0],
    [212, 312, 16, 26, 0, .25, 0], [244, 312, 16, 26, 0, 2, 0], [372, 312, 16, 26, 0, .65, 0], [404, 312, 16, 26, 0, .5, 1],
    [298, 240, 16, 20, 1, .9, 0], [330, 240, 16, 20, 1, .6, 0], [298, 278, 16, 24, 0, .15, 1], [330, 278, 16, 24, 0, 2, 0],
    [152, 304, 14, 22, 0, .75, 0], [180, 304, 14, 22, 0, .4, 0],
    [230, 222, 12, 14, 1, .95, 1], [398, 222, 12, 14, 1, 2, 0]
  ].map(([x, y, w, h, arc, s, b]) => ({x, y, w, h, arc, s, b}));
  function forme(g, f){
    g.beginPath();
    if(f.arc){ g.moveTo(f.x, f.y + f.h); g.lineTo(f.x, f.y + f.w/2); g.arc(f.x + f.w/2, f.y + f.w/2, f.w/2, Math.PI, 0); g.lineTo(f.x + f.w, f.y + f.h); g.closePath(); }
    else g.rect(f.x, f.y, f.w, f.h);
  }
  function croisillons(g, f, coul){
    g.strokeStyle = coul; g.lineWidth = 1.1; g.beginPath();
    g.moveTo(f.x + f.w/2, f.y + (f.arc ? 1 : 0)); g.lineTo(f.x + f.w/2, f.y + f.h);
    g.moveTo(f.x, f.y + f.h*.45); g.lineTo(f.x + f.w, f.y + f.h*.45); g.stroke();
  }
  function faireManoir(){
    const [c, g] = toile(W, H);
    const mur = g.createLinearGradient(0, 170, 0, SOL); mur.addColorStop(0, '#433a58'); mur.addColorStop(.5, '#2a2539'); mur.addColorStop(1, '#17141f');
    const toit = g.createLinearGradient(0, 110, 0, 256); toit.addColorStop(0, '#3b3352'); toit.addColorStop(1, '#1d1a2b');
    const poly = (p, f) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); };
    const bloc = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    const lisiere = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = 'rgba(255,190,140,.5)'; g.lineWidth = 1.3; g.stroke(); };
    bloc(232, 172, 14, 40, mur); bloc(229, 168, 20, 5, toit); bloc(394, 166, 14, 46, mur); bloc(391, 162, 20, 5, toit);   // cheminées
    bloc(140, 288, 66, SOL - 288, mur); poly([[134, 290], [212, 290], [196, 262], [150, 262]], toit); lisiere([[134, 290], [150, 262], [196, 262]]);   // aile gauche
    bloc(200, 252, 244, SOL - 252, mur); poly([[190, 255], [454, 255], [432, 208], [212, 208]], toit); lisiere([[190, 255], [212, 208], [432, 208]]);   // corps, toit à la Mansart
    for(const x of [236, 404]){ bloc(x - 9, 214, 18, 28, mur); poly([[x - 12, 216], [x + 12, 216], [x, 201]], toit); lisiere([[x - 12, 216], [x, 201]]); }   // lucarnes
    bloc(284, 228, 76, SOL - 228, mur); poly([[278, 231], [366, 231], [322, 190]], toit); lisiere([[278, 231], [322, 190]]);   // pavillon central
    bloc(444, 196, 52, SOL - 196, mur); poly([[438, 199], [502, 199], [470, 116]], toit); lisiere([[438, 199], [470, 116]]);   // tour
    g.strokeStyle = '#1d1a2b'; g.lineWidth = 2; g.beginPath(); g.moveTo(470, 117); g.lineTo(470, 104); g.stroke();   // épi de faîtage
    g.save(); g.globalCompositeOperation = 'source-atop';   // la matière, seulement sur ce qui est déjà dessiné
    graine = 17;
    for(let y = 110; y < SOL; y += 5){ g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(130, y, 380, .7); }   // assises de pierre, ardoises
    for(let i = 0; i < 1400; i++){ const x = 130 + alea()*380, y = 110 + alea()*(SOL - 110); g.fillStyle = alea() < .5 ? 'rgba(255,230,210,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(x, y, 3 + alea()*8, 2.6); }
    const lum = g.createLinearGradient(130, 0, 510, 0);   // la lumière du couchant vient de la gauche
    lum.addColorStop(0, 'rgba(255,170,120,.12)'); lum.addColorStop(.5, 'rgba(255,170,120,0)'); lum.addColorStop(1, 'rgba(0,0,12,.22)');
    g.fillStyle = lum; g.fillRect(120, 100, 400, SOL);
    g.fillStyle = 'rgba(0,0,10,.28)'; g.fillRect(360, 256, 7, SOL - 256); g.fillRect(206, 290, 5, SOL - 290);   // ombres des avancées
    g.fillStyle = 'rgba(255,180,130,.12)'; g.fillRect(444, 199, 3, SOL - 199); g.fillRect(284, 231, 3, SOL - 231); g.fillRect(140, 290, 3, SOL - 290);   // arêtes éclairées
    g.restore();
    g.fillStyle = 'rgba(255,220,200,.07)';
    [[200, 296, 244, 3], [284, 266, 76, 2], [444, 248, 52, 2], [444, 300, 52, 2], [140, 296, 66, 2]].forEach(r => g.fillRect(r[0], r[1], r[2], r[3]));   // corniches
    bloc(300, 352, 44, 4, '#2b2739'); bloc(294, 356, 56, 6, '#24212f');   // perron
    poly([[310, 352], [310, 326], [334, 326], [334, 352]], '#0f0d17'); g.beginPath(); g.arc(322, 326, 12, Math.PI, 0); g.fill();   // porte
    for(const f of FEN){   // vitres éteintes : le ciel s'y reflète un peu
      const v = g.createLinearGradient(0, f.y, 0, f.y + f.h); v.addColorStop(0, '#4a4266'); v.addColorStop(1, '#15141f');
      forme(g, f); g.fillStyle = v; g.fill(); croisillons(g, f, 'rgba(10,8,16,.9)');
    }
    return c;
  }
  function doree(g, w, h, a){   // le côté de l'arbre tourné vers le couchant (à gauche) reçoit un peu de lumière
    g.globalCompositeOperation = 'source-atop';
    const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(255,170,120,' + a + ')'); l.addColorStop(.4, 'rgba(255,170,120,0)');
    g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }
  function faireChene(){
    const w = 170, h = 230, [c, g] = toile(w, h); graine = 5;
    g.fillStyle = '#16131f'; g.beginPath(); g.moveTo(80, h); g.lineTo(85, 130); g.lineTo(93, 130); g.lineTo(99, h); g.fill();
    g.strokeStyle = '#16131f'; g.lineCap = 'round';
    [[88, 160, 36, 112, 5], [88, 150, 142, 104, 4], [88, 140, 66, 70, 4]].forEach(([x1, y1, x2, y2, lw]) => { g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2)/2, y2 + 20, x2, y2); g.stroke(); });
    g.fillStyle = '#141119'; g.beginPath(); g.ellipse(88, 98, 52, 40, 0, 0, TAU); g.fill();   // le cœur du feuillage
    for(let i = 0; i < 12; i++){                                                                  // des touffes de feuilles, aux bords irréguliers
      const a = alea()*TAU, d = Math.sqrt(alea())*.85, ax = 88 + Math.cos(a)*d*64, ay = 94 + Math.sin(a)*d*54, ar = 16 + alea()*14;
      for(let j = 0; j < 60; j++){
        const b = alea()*TAU, e = ar*Math.sqrt(alea()), r = 2 + alea()*4.5, z = alea();
        g.fillStyle = z < .2 ? '#241f33' : z < .55 ? '#1a1725' : '#141119';
        g.beginPath(); g.arc(ax + Math.cos(b)*e, ay + Math.sin(b)*e*.85, r, 0, TAU); g.fill();
      }
    }
    doree(g, w, h, .22);
    return {c, w, h, bx: 89, by: h};
  }
  function faireCypres(h){
    const w = 44, [c, g] = toile(w, h); graine = Math.round(h);
    g.fillStyle = '#15121d'; g.fillRect(20, h - 14, 4, 14);
    for(let i = 0; i < 42; i++){
      const k = alea(), y = h - 10 - k*(h - 16), lw = (1 - k*.85)*18, x = 22 + (alea() - .5)*lw;
      g.beginPath(); g.ellipse(x, y, 4 + lw*.45, 7 + alea()*6, 0, 0, TAU); g.fill();
    }
    doree(g, w, h, .18);
    return {c, w, h, bx: 22, by: h};
  }
  function faireDevant(){
    const [c, g] = toile(W, H); graine = 3;
    const sol = g.createLinearGradient(0, SOL - 4, 0, H); sol.addColorStop(0, '#262234'); sol.addColorStop(1, '#0b0a12');
    g.fillStyle = sol; g.fillRect(0, SOL - 2, W, H);
    g.beginPath(); g.moveTo(312, SOL); g.lineTo(332, SOL); g.lineTo(392, H); g.lineTo(252, H); g.closePath();   // l'allée
    const al = g.createLinearGradient(0, SOL, 0, H); al.addColorStop(0, '#4a3f55'); al.addColorStop(1, '#1e1a28'); g.fillStyle = al; g.fill();
    g.fillStyle = '#17141f';
    for(let x = 132; x < 500; x += 6 + alea()*8){ if(x > 290 && x < 354) continue; const r = 5 + alea()*7; g.beginPath(); g.arc(x, SOL + 2 - r*.3, r, 0, TAU); g.fill(); }   // massifs
    g.strokeStyle = '#0e0c15'; g.lineWidth = 1.4; g.beginPath();   // la grille en fer forgé
    for(let x = 2; x < W; x += 7){ if(x > 242 && x < 402) continue; g.moveTo(x, 410); g.lineTo(x, 380); }
    g.moveTo(0, 384); g.lineTo(244, 384); g.moveTo(400, 384); g.lineTo(W, 384); g.moveTo(0, 404); g.lineTo(244, 404); g.moveTo(400, 404); g.lineTo(W, 404);
    for(let i = 0; i < 6; i++){ g.moveTo(263 + i*3, 406 - i*.6); g.lineTo(263 + i*3, 381 - i*1.2); g.moveTo(381 - i*3, 406 - i*.6); g.lineTo(381 - i*3, 381 - i*1.2); }   // le portail, ouvert
    g.stroke();
    g.fillStyle = '#0e0c15';
    for(let x = 2; x < W; x += 7){ if(x > 242 && x < 402) continue; g.beginPath(); g.moveTo(x - 2, 381); g.lineTo(x, 375); g.lineTo(x + 2, 381); g.fill(); }
    for(const x of [244, 384]){ g.fillStyle = '#2a2537'; g.fillRect(x, 352, 16, 56); g.fillStyle = '#342e44'; g.fillRect(x - 2, 348, 20, 6); g.beginPath(); g.arc(x + 8, 343, 5, 0, TAU); g.fill(); }   // piliers
    return c;
  }
  function faireVoile(){
    const [c, g] = toile(W, H);
    const v = g.createRadialGradient(W/2, H*.45, H*.35, W/2, H*.5, W*.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,4,12,.55)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    return c;
  }
  function faireLune(){
    const [c, g] = toile(40, 40);
    g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(20, 20, 11, 0, TAU); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(26, 16, 10, 0, TAU); g.fill();
    return c;
  }
  function faireNuage(w, h, chaud){
    const P = h*.9, [c, g] = toile(w + 2*P, h + 2*P); g.translate(P, P);
    const n = Math.round(w/10);
    for(const dessus of [0, 1]) for(let i = 0; i < n; i++){   // le dessous éclairé par le couchant, le dessus dans l'ombre
      const x = w*.1 + alea()*w*.8, bord = 1 - Math.abs(x/w - .5)*1.4, y = h*.5 + (alea() - .5)*h*.4 + (dessus ? -h*.12 : h*.1);
      const r = h*(.22 + alea()*.3)*Math.max(.3, bord), col = dessus ? '118,102,148' : chaud;
      const gr = g.createRadialGradient(x, y, 0, x, y, r*1.9); gr.addColorStop(0, 'rgba(' + col + ',' + (dessus ? .45 : .6) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = gr; g.fillRect(x - r*2, y - r*2, r*4, r*4);
    }
    return {c, w, h, P};
  }
  const NUAGES = [];
  function faireNuages(){
    graine = 21; const vieux = NUAGES.splice(0);
    const base = [[210, 46, 62, 4.2], [150, 36, 112, 3], [250, 50, 30, 5.2], [120, 30, 160, 2.3], [320, 24, 228, 1.7], [190, 20, 262, 1.3]];
    const plus = [[180, 40, 88, 3.6], [140, 30, 190, 2], [230, 44, 140, 2.8], [160, 28, 46, 4.8], [260, 34, 210, 1.5], [200, 26, 245, 1.1]];
    const liste = R.nuages === 'aucun' ? [] : R.nuages === 'beaucoup' ? base.concat(plus) : base;
    const k = Math.max(1, (262 - (VY + 30))/(262 - 30));   // le ciel est plus haut : les nuages s'y répartissent
    liste.forEach(([w, h, y0, v], i) => {
      const chaud = y0 > 200 ? '250,192,132' : y0 > 120 ? '240,162,132' : '214,142,146', y = 262 - (262 - y0)*k;
      NUAGES.push(Object.assign(faireNuage(w, h, chaud), {y, v, a: y0 > 200 ? .8 : .9, x: vieux[i] ? vieux[i].x : alea()*(W + w) - w*.4}));
    });
  }
  function faireBrume(w, h, col, n){
    const P = 24, [c, g] = toile(w + 2*P, h + 2*P); g.translate(P, P);
    for(let i = 0; i < n; i++){
      const x = alea()*w, y = h*.5 + (alea() - .5)*h*.5, ry = 6 + alea()*10, rx = 40 + alea()*90;
      g.save(); g.translate(x, y); g.scale(rx/ry, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, ry); gr.addColorStop(0, 'rgba(' + col + ',.35)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = gr; g.fillRect(-ry, -ry, ry*2, ry*2); g.restore();
    }
    return {c, w, h, P};
  }
  let ETOILES = [];
  function faireEtoiles(){
    graine = 9; const haut = Math.min(0, VY), n = Math.min(140, Math.round(34*(170 - haut)/170));
    ETOILES = Array.from({length: n}, () => ({x: VX + alea()*VW, y: haut + alea()*(170 - haut), r: .8 + alea()*1.1, a: .4 + alea()*.6, f: 1 + alea()*2.5, ph: alea()*6}));
  }
  const LUNE = {x: 528, y: 66};

  /* ---------- ce qui bouge ---------- */
  function brume(b, dx, y, a){
    const off = ((dx % b.w) + b.w) % b.w;
    cx.globalAlpha = a;
    for(let k = -1; k <= 1; k++) cx.drawImage(b.c, off + k*b.w - b.P, y - b.h/2 - b.P, b.w + 2*b.P, b.h + 2*b.P);
    cx.globalAlpha = 1;
  }
  const FUMEE = []; let bouffee = 0;
  function fumee(dt){
    if(!calme()){ bouffee -= dt; if(bouffee <= 0){ FUMEE.push({x: 401 + rnd(-2, 2), y: 160, r: 3, age: 0, vie: rnd(5, 7)}); bouffee = .35; } }
    for(let i = FUMEE.length - 1; i >= 0; i--){
      const f = FUMEE[i]; f.age += dt;
      if(f.age > f.vie){ FUMEE.splice(i, 1); continue; }
      f.y -= 9*dt; f.x -= (3 + f.age*1.6)*dt; f.r += 2.2*dt;
      const a = .2*Math.sin(Math.PI*f.age/f.vie), gr = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      gr.addColorStop(0, 'rgba(185,170,195,' + a + ')'); gr.addColorStop(1, 'rgba(185,170,195,0)');
      cx.fillStyle = gr; cx.fillRect(f.x - f.r, f.y - f.r, f.r*2, f.r*2);
    }
  }
  function arbres(t){
    for(const a of ARBRES){
      cx.save(); cx.translate(a.x, a.y); cx.rotate(calme() ? 0 : Math.sin(t*a.f + a.ph)*a.amp);
      cx.drawImage(a.s.c, -a.s.bx, -a.s.by, a.s.w, a.s.h); cx.restore();
    }
  }
  function lumieres(t, niveau){
    FEN.forEach((f, i) => {
      const a = lisse(f.s - .06, f.s + .06, niveau);
      if(a <= 0) return;
      const fl = 1 - (f.b ? .16 : .05)*(.5 + .5*Math.sin(t*(3 + i%4) + i*1.7)*Math.sin(t*1.3 + i));
      const mx = f.x + f.w/2, my = f.y + f.h/2, R = f.w*2.4;
      cx.globalCompositeOperation = 'lighter';
      const halo = cx.createRadialGradient(mx, my, 0, mx, my, R); halo.addColorStop(0, 'rgba(255,165,80,' + .32*a*fl + ')'); halo.addColorStop(1, 'rgba(255,165,80,0)');
      cx.fillStyle = halo; cx.fillRect(mx - R, my - R, R*2, R*2);
      cx.globalCompositeOperation = 'source-over';
      const v = cx.createLinearGradient(0, f.y, 0, f.y + f.h); v.addColorStop(0, 'rgba(255,214,140,' + a*fl + ')'); v.addColorStop(1, 'rgba(240,160,80,' + a*fl + ')');
      forme(cx, f); cx.fillStyle = v; cx.fill(); croisillons(cx, f, 'rgba(60,34,18,' + .85*a + ')');
    });
  }
  const VOLS = []; let prochainVol = 3;
  const perche = {la: true, depart: rnd(12, 22), retour: 0};
  function envol(depuisTour){
    const dir = Math.random() < .5 ? -1 : 1, k = depuisTour ? .9 : rnd(.45, 1);
    VOLS.push({x: depuisTour ? TOUR.x : (dir > 0 ? VX - 25 : VX + VW + 25), y: depuisTour ? TOUR.y - 2 : rnd(VY + 45, 200), dir, k, v: 28 + 30*k,
               ph: rnd(0, 6), monte: depuisTour ? -24 : rnd(-5, 5), age: 0, tour: depuisTour, aile: 0});
  }
  function aile(a, dx, coul){   // vue de côté : a = 1 aile levée, a = -1 aile baissée
    const ty = -15*a, tx = -6 + dx;
    cx.fillStyle = coul; cx.beginPath(); cx.moveTo(4 + dx, -1);
    cx.quadraticCurveTo(2 + dx, ty*.55 - 2, tx + 2, ty);
    cx.quadraticCurveTo(tx - 4, ty*.6, -5 + dx, 0); cx.closePath(); cx.fill();
  }
  function hibouVol(h){
    cx.save(); cx.translate(h.x, h.y); cx.scale(h.dir*h.k, h.k);
    aile(-h.aile*.9, 2.5, '#0d0b12');                                                        // l'aile du fond
    cx.fillStyle = '#120f18';
    cx.beginPath(); cx.ellipse(0, 0, 7, 4, -.08, 0, TAU); cx.fill();                       // le corps
    cx.beginPath(); cx.arc(7, -1.5, 3.6, 0, TAU); cx.fill();                               // la grosse tête ronde
    cx.beginPath(); cx.moveTo(-6, -1.5); cx.lineTo(-12, 0); cx.lineTo(-6, 2.2); cx.fill(); // la queue courte
    aile(h.aile, 0, '#16121d');                                                              // l'aile de devant
    cx.restore();
  }
  function hibouPerche(t){
    cx.save(); cx.translate(TOUR.x, TOUR.y); cx.fillStyle = '#120f18';
    cx.beginPath(); cx.ellipse(0, 0, 4.2, 6.2, 0, 0, TAU); cx.fill();
    cx.beginPath(); cx.arc(0, -7, 3.9, 0, TAU); cx.fill();
    cx.beginPath(); cx.moveTo(-3.6, -8.5); cx.lineTo(-3, -12.5); cx.lineTo(-1.2, -9.8); cx.moveTo(3.6, -8.5); cx.lineTo(3, -12.5); cx.lineTo(1.2, -9.8); cx.fill();
    if(t % 4.3 > .18){ const o = Math.sin(t*.4)*.8; cx.fillStyle = 'rgba(255,200,90,.9)'; cx.fillRect(-2.2 + o, -7.6, 1.3, 1.1); cx.fillRect(1 + o, -7.6, 1.3, 1.1); }   // les yeux, qui clignent
    cx.restore();
  }
  function hiboux(t, dt){
    const volent = !calme() && R.hiboux !== 'aucun';
    if(volent){
      if((prochainVol -= dt) <= 0){ envol(false); prochainVol = R.hiboux === 'beaucoup' ? rnd(2, 6) : rnd(7, 16); }
      if(R.perche && perche.la && t > perche.depart){ perche.la = false; envol(true); perche.retour = t + rnd(18, 30); }
    }
    if(!perche.la && t > perche.retour && !VOLS.some(h => h.tour)){ perche.la = true; perche.depart = t + rnd(20, 40); }
    if(perche.la && R.perche) hibouPerche(t);
    for(let i = VOLS.length - 1; i >= 0; i--){
      const h = VOLS[i]; h.age += dt;
      h.x += h.dir*h.v*dt; h.y += h.monte*dt + Math.sin(h.age*1.4 + h.ph)*5*dt; h.monte *= Math.max(0, 1 - .5*dt);
      if(h.x < VX - 40 || h.x > VX + VW + 40 || h.y < VY - 30){ VOLS.splice(i, 1); continue; }
      h.aile = (h.age + h.ph) % 3.2 > 1.8 ? -.15 + .05*Math.sin(h.age*3) : Math.sin(h.age*8.5 + h.ph);   // quelques battements, puis il plane
      hibouVol(h);
    }
  }

  /* ---------- une image ---------- */
  function dessiner(now){
    const fige = calme(), t = fige ? 20 : (now - debut)/1000, dt = fige ? 0 : Math.max(0, Math.min(.1, (now - (dernier || now))/1000)); if(!fige) dernier = now;
    const [p0, p1, nuit] = HEURES[R.heure] || HEURES['18h'];
    const k = fige || R.penombre === 'fixe' ? .5 : .5 - .5*Math.cos(t/CYCLE*TAU);
    const p = p0 + (p1 - p0)*k;   // 0 : le couchant ; 1 : la pénombre
    cx.setTransform(S, 0, 0, S, -VX*S, -VY*S);
    if(L.haut) cx.drawImage(L.haut, 0, VY, W, -VY);
    cx.drawImage(L.ciel, 0, 0, W, H);
    if(nuit){ cx.fillStyle = 'rgba(6,9,26,' + .72*nuit + ')'; cx.fillRect(VX, VY, VW, VH); }   // la nuit éteint le couchant
    const ae = Math.max(lisse(.3, .9, p), nuit);
    if(ae > 0){ cx.fillStyle = '#fff6e0'; for(const e of ETOILES){ cx.globalAlpha = ae*e.a*(.6 + .4*Math.sin(t*e.f + e.ph)); cx.fillRect(e.x, e.y, e.r, e.r); } }
    const al = Math.min(1, .45 + .45*p + .1*nuit), halo = cx.createRadialGradient(LUNE.x, LUNE.y, 0, LUNE.x, LUNE.y, 40);
    halo.addColorStop(0, 'rgba(250,240,215,' + .22*al + ')'); halo.addColorStop(1, 'rgba(250,240,215,0)');
    cx.globalAlpha = 1; cx.fillStyle = halo; cx.fillRect(LUNE.x - 40, LUNE.y - 40, 80, 80);
    cx.globalAlpha = al; cx.drawImage(L.lune, LUNE.x - 20, LUNE.y - 20, 40, 40);
    for(const n of NUAGES){
      if(!fige){ n.x -= n.v*dt; if(n.x < -n.w - n.P) n.x = W + n.P; }
      cx.globalAlpha = n.a*(1 - .3*p)*(1 - .45*nuit); cx.drawImage(n.c, n.x - n.P, n.y - n.h/2 - n.P, n.w + 2*n.P, n.h + 2*n.P);
    }
    cx.globalAlpha = 1;
    cx.drawImage(L.lointain, 0, 0, W, H);
    const bru = R.brume === 'aucune' ? 0 : R.brume === 'epaisse' ? 1.8 : 1;
    if(bru) brume(L.brumeLoin, t*4, 330, Math.min(1, .55*bru));
    cx.drawImage(L.manoir, 0, 0, W, H);
    fumee(dt);
    arbres(t);
    cx.drawImage(L.devant, 0, 0, W, H);
    cx.fillStyle = 'rgba(16,18,48,' + (.4*p + .2*nuit) + ')'; cx.fillRect(VX, VY, VW, VH);   // la pénombre
    lumieres(t, .12 + .88*p);
    if(bru){ brume(L.brumePres, -t*6, 392, Math.min(1, (.3 + .2*p)*bru)); if(bru > 1) brume(L.brumeLoin, t*7 + 300, 368, .5); }
    hiboux(t, dt);
    cx.drawImage(L.voile, VX, VY, VW, VH);
  }
  function taille(){
    const r = cv.getBoundingClientRect();
    if(!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(r.width*dpr), ph = Math.round(r.height*dpr);
    if(L && pw === cv.width && ph === cv.height) return;
    const f = r.height/r.width;
    if(f > H/W + .02){ VW = f > 1 ? 460 : W; VH = VW*f; VX = (W - VW)/2; VY = H - VH; }   // plus haut : on resserre un peu, le ciel monte
    else if(f < H/W - .02){ VW = W; VH = W*f; VX = 0; VY = Math.min(90, H - VH); }      // plus large : on coupe le haut du ciel, puis le bas
    else { VX = VY = 0; VW = W; VH = H; }
    LUNE.x = VX + VW*.83; LUNE.y = VY < 0 ? VY + VH*.12 : Math.max(66, VY + 42);
    cv.width = pw; cv.height = ph; S = pw/VW;
    L = {haut: VY < 0 ? faireHaut() : null, ciel: faireCiel(), lointain: faireLointain(), manoir: faireManoir(), devant: faireDevant(), voile: faireVoile(), lune: faireLune(),
         brumeLoin: faireBrume(760, 34, '205,180,205', 26), brumePres: faireBrume(760, 46, '200,190,220', 30)};
    ARBRES = [{s: faireChene(), x: 60, y: 378, f: .7, ph: 0, amp: .012}, {s: faireCypres(170), x: 548, y: 368, f: .9, ph: 1, amp: .018},
              {s: faireCypres(205), x: 584, y: 372, f: .8, ph: 2.5, amp: .016}, {s: faireCypres(140), x: 618, y: 370, f: 1, ph: 4, amp: .02}];
    faireEtoiles(); faireNuages();
    dessiner(performance.now());
  }
  function boucle(now){
    if(fini) return;
    requestAnimationFrame(boucle);
    if(!L || document.hidden || !cv.getClientRects().length) return;   // seulement quand l'accueil est à l'écran
    if(R.fige) return;                                      // fixe : dessinée une fois (réglages, taille)
    if(now - dernier < 33) return;                          // environ 30 images par seconde : assez, et ça ménage la batterie
    dessiner(now);
  }
  // les réglages de l'atelier : appliqués tout de suite
  const ro = 'ResizeObserver' in window ? new ResizeObserver(taille) : null;
  if(ro) ro.observe(cv); else addEventListener('resize', taille);
  taille();
  if(!CALME0) requestAnimationFrame(boucle);
  return {
    toile: cv,
    regler(o){
      const avant = R.nuages;
      for(const c in R) if(o && o[c] !== undefined) R[c] = o[c];
      if(R.fige){ VOLS.length = 0; FUMEE.length = 0; perche.la = true; }   // une image arrêtée : ni hibou en vol, ni fumée à moitié
      if(L && R.nuages !== avant) faireNuages();
      if(L) dessiner(performance.now());
    },
    reglages: () => Object.assign({}, R),
    arreter(){ fini = true; if(ro) ro.disconnect(); else removeEventListener('resize', taille); }
  };
  }
  // le jeu de démonstration (racine du site) : une seule toile, id="manoir"
  window.Manoir = {creer};
  const seul = creer(document.getElementById('manoir'), window.MANOIR_REGLAGES);
  if(seul){ window.Manoir.regler = seul.regler; window.Manoir.reglages = seul.reglages; }
})();
