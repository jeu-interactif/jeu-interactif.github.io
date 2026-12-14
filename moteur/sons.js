/* V63 (Luc, 08/12/2026 : « Juste après touche, il faudra la touche son. Et donc, on pourra avoir un fond sonore sur cette page. Et on pourrait avoir plusieurs
   fonds sonores. Les fonds sonores pourront être aussi avec chronologie. Et il faudra peut-être un autre son pendant la transition entre les pages ») :
   les fonds sonores et les sons de passage, fabriqués par le code (Web Audio) : rien à télécharger, gratuit, les mêmes sur tous les appareils.
   Sons.jouer(source, o) : source : 'a:<ambiance>' (elle dure tant qu'on ne l'arrête pas), 'e:<effet>' (un son court), ou le lien d'un son de la galerie ;
   o : {volume (0 à 1), boucle (un son de la galerie), fondu (s), fin()} ; rend {arreter(fondu), volume(v, fondu), fini}.
   Sons.essai(source, fin) : l'écouter dans l'atelier (une ambiance : 10 s). Chargé par l'atelier et le moteur (jeux finis compris : /moteur/sons.js). */
(function(){
'use strict';
const AMB = [
  {id: 'vent', nom: 'Le vent', g: 'Dehors'},
  {id: 'chouettes', nom: 'Le vent et les chouettes', g: 'Dehors'},
  {id: 'pluie', nom: 'La pluie', g: 'Dehors'},
  {id: 'orage', nom: 'L’orage', g: 'Dehors'},
  {id: 'mer', nom: 'Les vagues', g: 'Dehors'},
  {id: 'oiseaux', nom: 'Les oiseaux du matin', g: 'Dehors'},
  {id: 'grillons', nom: 'Les grillons, la nuit', g: 'Dehors'},
  {id: 'feu', nom: 'Le feu qui crépite', g: 'Dedans'},
  {id: 'horloge', nom: 'L’horloge (tic-tac)', g: 'Dedans'},
  {id: 'coeur', nom: 'Le cœur qui bat', g: 'Le suspense'},
  {id: 'mystere', nom: 'Une nappe de mystère', g: 'Le suspense'},
  {id: 'boite', nom: 'La boîte à musique', g: 'La musique'}
];
const EFFETS = [
  {id: 'souffle', nom: 'Un souffle'}, {id: 'carillon', nom: 'Un carillon'}, {id: 'cloche', nom: 'Une cloche'}, {id: 'gong', nom: 'Un gong'},
  {id: 'harpe', nom: 'Une harpe'}, {id: 'magie', nom: 'Une étincelle magique'}, {id: 'tonnerre', nom: 'Un coup de tonnerre'},
  {id: 'battements', nom: 'Deux battements de cœur'}, {id: 'tictac', nom: 'Un tic-tac'}
];
const VOLUMES = {doux: .35, moyen: .6, fort: .9};
const NOMS = {}; AMB.forEach(a => { NOMS['a:' + a.id] = a.nom; }); EFFETS.forEach(a => { NOMS['e:' + a.id] = a.nom; });
const nom = s => NOMS[s] || '';

let ctx = null, sortie = null, bruitB = null, ana = null;
function C(){
  if(ctx) return ctx;
  const K = window.AudioContext || window.webkitAudioContext; if(!K) return null;
  try{ ctx = new K(); }catch(e){ return null; }
  sortie = ctx.createDynamicsCompressor();   // plusieurs sons à la fois ne saturent pas
  sortie.threshold.value = -14; sortie.ratio.value = 4; sortie.connect(ctx.destination);
  ana = ctx.createAnalyser(); ana.fftSize = 2048; sortie.connect(ana);   // pour l'essai : le niveau de ce qui sort
  return ctx;
}
function reveiller(){ if(ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); }   // le navigateur attend que le joueur touche l'écran
['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, reveiller, {capture: true, passive: true}));
document.addEventListener('visibilitychange', () => { if(!ctx) return; if(document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });   // l'appli rangée : silence

function bruit(){   // 3 s de bruit blanc, en boucle (la base du vent, de la pluie, du feu…)
  if(!bruitB){ const n = Math.floor(ctx.sampleRate*3), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for(let i = 0; i < n; i++) d[i] = Math.random()*2 - 1; bruitB = b; }
  return bruitB;
}
const hasard = (a, b) => a + Math.random()*(b - a);
function souffleur(k, out, o){   // du bruit, filtré : {type, f, q, g} ; rend {src, filtre, gain}
  const s = ctx.createBufferSource(); s.buffer = bruit(); s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.value = o.f || 800; f.Q.value = o.q || .7;
  const g = ctx.createGain(); g.gain.value = o.g == null ? .3 : o.g;
  s.connect(f); f.connect(g); g.connect(out); s.start(ctx.currentTime, Math.random()*2.5);
  k.noeuds.push(s); return {src: s, filtre: f, gain: g};
}
function lfo(k, freq, profondeur, cible, type){   // une lente vague qui fait bouger un réglage
  const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = profondeur; o.connect(g); g.connect(cible); o.start(); k.noeuds.push(o); return o;
}
function plus_tard(k, ms, fn){ if(k.fini) return; const t = setTimeout(() => { k.timers.delete(t); if(!k.fini) fn(); }, ms); k.timers.add(t); }
function rythme(k, periode, fn){   // des sons réguliers, calés sur l'horloge du son (pas de à-coups)
  let t = ctx.currentTime + .08;
  const tic = () => { if(k.fini) return; while(t < ctx.currentTime + .35){ fn(t); t += periode(); } };
  tic(); const i = setInterval(tic, 90); k.fins.push(() => clearInterval(i));
}
function coup(out, t, o){   // un petit bruit très court (une goutte, un crépitement, le tic d'une horloge)
  const s = ctx.createBufferSource(); s.buffer = bruit();
  const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.value = o.f; f.Q.value = o.q || 2;
  const g = ctx.createGain(); g.gain.setValueAtTime(o.g, t); g.gain.exponentialRampToValueAtTime(.0004, t + o.d);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()*2.5); s.stop(t + o.d + .02);
}
function ton(out, t, f, o){   // une note : {d (sa durée), g, type, glisse (vers quelle fréquence), attaque}
  const s = ctx.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t);
  if(o.glisse) s.frequency.exponentialRampToValueAtTime(o.glisse, t + o.d);
  const g = ctx.createGain(), a = o.attaque || .005;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g, t + a);
  if(o.tenue) g.gain.setValueAtTime(o.g, t + o.tenue);
  g.gain.exponentialRampToValueAtTime(.0004, t + o.d);
  s.connect(g); g.connect(out); s.start(t); s.stop(t + o.d + .05);
}
function cloche(out, t, f, partiels, d, g){ partiels.forEach(([r, v], i) => ton(out, t, f*r, {d: d*(1 - i*.08), g: g*v, attaque: .003})); }
function tonnerre(out, t, fort){
  const s = ctx.createBufferSource(); s.buffer = bruit();
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(140, t + 1.2);
  const g = ctx.createGain(), n = 64, cour = new Float32Array(n), d = hasard(2.6, 4.2);
  for(let i = 0; i < n; i++) cour[i] = fort*Math.exp(-i/(n*.32))*(.45 + .55*Math.random())*(i < 2 ? i/2 : 1);
  g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(cour, t + .01, d);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()*2); s.stop(t + d + .1);
  coup(out, t, {type: 'highpass', f: 1800, q: .5, g: fort*.35, d: .25});   // le claquement du début
}
function battement(out, t, g){ const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; f.connect(out);
  ton(f, t, 62, {d: .22, g, glisse: 38, attaque: .012}); ton(f, t + .27, 72, {d: .18, g: g*.7, glisse: 44, attaque: .01}); }
function tictac(out, t, i){ coup(out, t, {f: i % 2 ? 2300 : 3300, q: 6, g: .9, d: .045}); ton(out, t, i % 2 ? 1500 : 2100, {d: .03, g: .12}); }

const AMBF = {
  vent(out, k, doux){
    const v = souffleur(k, out, {type: 'bandpass', f: 420, q: .9, g: doux ? .3 : .55});
    lfo(k, .07, 260, v.filtre.frequency); lfo(k, .045, .22*(doux ? .5 : 1), v.gain.gain);
    const h = souffleur(k, out, {type: 'bandpass', f: 1300, q: 3, g: .05}); lfo(k, .11, 500, h.filtre.frequency); lfo(k, .09, .04, h.gain.gain);   // le sifflement
  },
  chouettes(out, k){
    AMBF.vent(out, k, true);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; f.connect(out);
    const hulule = () => { const t = ctx.currentTime + .05, b = hasard(350, 420), g = hasard(.25, .4);   // « hou… hou-houuu »
      ton(f, t, b*1.03, {d: .5, g, glisse: b*.95, attaque: .07, tenue: .3});
      ton(f, t + 1.05, b, {d: .22, g: g*.8, glisse: b*.97, attaque: .04});
      ton(f, t + 1.35, b*1.02, {d: 1, g, glisse: b*.9, attaque: .08, tenue: .55});
      plus_tard(k, hasard(6500, 13000), hulule); };
    plus_tard(k, hasard(1200, 3000), hulule);
  },
  pluie(out, k){
    const p = souffleur(k, out, {type: 'highpass', f: 900, q: .5, g: .2});
    const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 7000; p.gain.disconnect(); p.gain.connect(l); l.connect(out);
    souffleur(k, out, {type: 'lowpass', f: 350, g: .12});   // le fond, sur les toits
    rythme(k, () => hasard(.02, .09), t => coup(out, t, {f: hasard(1800, 5200), q: 3, g: hasard(.05, .22), d: hasard(.008, .02)}));
  },
  orage(out, k){
    AMBF.pluie(out, k);
    const gronde = () => { tonnerre(out, ctx.currentTime + .05, hasard(.55, 1)); plus_tard(k, hasard(9000, 20000), gronde); };
    plus_tard(k, hasard(1500, 4000), gronde);
  },
  mer(out, k){
    const v = souffleur(k, out, {type: 'lowpass', f: 700, g: .25});
    lfo(k, .11, 480, v.filtre.frequency); lfo(k, .11, .2, v.gain.gain);
    const w = souffleur(k, out, {type: 'bandpass', f: 1800, q: .6, g: .05}); lfo(k, .07, .05, w.gain.gain);   // l'écume
  },
  oiseaux(out, k){
    souffleur(k, out, {type: 'lowpass', f: 500, g: .06});
    const chante = () => { let t = ctx.currentTime + .05; const n = Math.floor(hasard(2, 6)), b = hasard(2400, 4300), monte = Math.random() < .5;
      for(let i = 0; i < n; i++){ const f = b*hasard(.9, 1.12), d = hasard(.05, .12); ton(out, t, monte ? f*.75 : f, {d, g: hasard(.09, .18), glisse: monte ? f : f*.7, attaque: .01}); t += d + hasard(.02, .08); }
      plus_tard(k, hasard(400, 2600), chante); };
    plus_tard(k, 300, chante); plus_tard(k, 1100, chante);
  },
  grillons(out, k){
    souffleur(k, out, {type: 'lowpass', f: 400, g: .05});
    [[4400, .78], [4750, .93]].forEach(([f, per], j) => rythme(k, () => per*hasard(.95, 1.05), t => { for(let i = 0; i < 3; i++) ton(out, t + i*.045 + j*.21, f, {d: .032, g: .15, attaque: .004}); }));
  },
  feu(out, k){
    const r = souffleur(k, out, {type: 'lowpass', f: 380, g: .2}); lfo(k, .3, .06, r.gain.gain);
    const s = souffleur(k, out, {type: 'bandpass', f: 1100, q: .6, g: .035}); lfo(k, 1.7, .02, s.gain.gain);
    rythme(k, () => hasard(.03, .22), t => { coup(out, t, {type: 'highpass', f: hasard(1500, 4000), q: .8, g: hasard(.08, .45), d: hasard(.003, .009)});
      if(Math.random() < .06) coup(out, t + .01, {f: hasard(500, 900), q: 1.5, g: .5, d: .03}); });   // de temps en temps, une bûche qui claque
  },
  horloge(out, k){ let i = 0; rythme(k, () => 1, t => tictac(out, t, i++)); },
  coeur(out, k){ rythme(k, () => .95, t => battement(out, t, .9)); },
  mystere(out, k){
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 330; f.Q.value = 3; f.connect(out); lfo(k, .05, 140, f.frequency);
    [[55, 'sawtooth', .12], [55.5, 'sawtooth', .12], [82.4, 'sine', .14], [110.3, 'triangle', .05]].forEach(([fr, ty, g]) => {
      const o = ctx.createOscillator(); o.type = ty; o.frequency.value = fr; const v = ctx.createGain(); v.gain.value = g; o.connect(v); v.connect(f); o.start(); k.noeuds.push(o); });
    const a = souffleur(k, out, {type: 'bandpass', f: 900, q: 8, g: .03}); lfo(k, .03, 300, a.filtre.frequency);   // un souffle qui tourne
  },
  boite(out, k){   // une petite mélodie de boîte à musique, en boucle (gamme de cinq notes : elle ne sonne jamais faux)
    const do6 = 1046.5, M = [[0, .4], [4, .4], [7, .4], [12, .8], [9, .4], [7, .4], [4, .8], [2, .4], [4, .4], [7, .4], [9, .4], [7, .8], [4, .4], [2, .4], [0, 1.2],
                             [7, .4], [9, .4], [12, .4], [14, .8], [12, .4], [9, .4], [7, .8], [4, .4], [2, .4], [4, .4], [-5, .4], [0, 1.6]];
    let i = 0;
    rythme(k, () => { const j = (i - 1) % M.length; return M[j][1] + (j === M.length - 1 ? 1.2 : 0); }, t => {   // la durée de la note jouée ; un petit silence à la fin de l'air
      const [n] = M[i++ % M.length], f = do6*Math.pow(2, n/12);
      cloche(out, t, f, [[1, 1], [3, .22], [5.1, .06]], 1.6, .16); });
  }
};
const EFFF = {   // rend sa durée (s)
  souffle(out){ const t = ctx.currentTime + .03, s = ctx.createBufferSource(); s.buffer = bruit();
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.3; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(2600, t + .7); f.frequency.exponentialRampToValueAtTime(420, t + 1.5);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .6); g.gain.linearRampToValueAtTime(0, t + 1.5);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 1.6); return 1.6; },
  carillon(out){ const t = ctx.currentTime + .03; [1568, 1318.5, 1046.5, 784].forEach((f, i) => cloche(out, t + i*.24, f, [[1, 1], [2, .45], [2.76, .3], [5.4, .12]], 2.2, .22)); return 3.1; },
  cloche(out){ cloche(out, ctx.currentTime + .03, 523.25, [[.5, .5], [1, 1], [1.19, .45], [1.5, .3], [2, .35], [2.5, .15], [3, .1]], 3.6, .3); return 3.7; },
  gong(out){ const t = ctx.currentTime + .03; cloche(out, t, 98, [[1, 1], [1.52, .6], [2.07, .45], [2.73, .3], [3.4, .18]], 4.2, .45);
    coup(out, t, {type: 'lowpass', f: 2200, q: .5, g: .3, d: .35}); return 4.3; },
  harpe(out){ const t = ctx.currentTime + .03; [261.6, 329.6, 392, 523.3, 659.3, 784, 1046.5].forEach((f, i) => { ton(out, t + i*.075, f, {d: 1.3, g: .2, type: 'triangle', attaque: .004}); ton(out, t + i*.075, f*2, {d: .6, g: .05, attaque: .004}); }); return 1.9; },
  magie(out){ const t = ctx.currentTime + .03, P = [0, 2, 4, 7, 9]; for(let i = 0; i < 14; i++){ const n = P[Math.floor(Math.random()*5)] + 12*Math.floor(hasard(0, 2)), f = 1568*Math.pow(2, n/12);
      ton(out, t + i*.055, f, {d: .5, g: .09, attaque: .004}); } return 1.4; },
  tonnerre(out){ tonnerre(out, ctx.currentTime + .03, 1); return 4.4; },
  battements(out){ const t = ctx.currentTime + .03; battement(out, t, 1); battement(out, t + .9, 1); return 1.6; },
  tictac(out){ const t = ctx.currentTime + .03; for(let i = 0; i < 4; i++) tictac(out, t + i*.5, i); return 2.1; }
};

function jouer(src, o){
  o = o || {}; src = String(src || '');
  const m = /^([ae]):(.+)$/.exec(src), fab = m ? (m[1] === 'a' ? AMBF : EFFF)[m[2]] : null;
  if(m && !fab) return null;
  const c = C(), vol = Math.max(0, Math.min(1, o.volume == null ? .6 : +o.volume)), fo = Math.max(0, +o.fondu || 0);
  const k = {fini: false, noeuds: [], timers: new Set(), fins: [], g: null, a: null};
  const finir = () => {   // tout s'arrête, sans bruit
    k.timers.forEach(clearTimeout); k.timers.clear(); k.fins.forEach(f => f()); k.fins = [];
    k.noeuds.forEach(n => { try{ n.stop(); }catch(e){} try{ n.disconnect(); }catch(e){} }); k.noeuds = [];
    if(k.a){ try{ k.a.pause(); k.a.removeAttribute('src'); k.a.load(); }catch(e){} }
    if(k.g) try{ k.g.disconnect(); }catch(e){}
    if(c && k.attente) c.removeEventListener('statechange', k.attente);
  };
  const ctrl = {
    get fini(){ return k.fini; },
    arreter(f){ if(k.fini) return; k.fini = true; const d = Math.max(.03, +f || 0);
      if(k.g && c){ const t = c.currentTime; k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(0, t + d); setTimeout(finir, d*1000 + 60); }
      else if(k.a && !c){ k.a.pause(); finir(); } else finir();
      if(o.fin) o.fin(); },
    volume(v, f){ if(k.fini || !k.g || !c) return; const t = c.currentTime; k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, +v)), t + Math.max(.03, +f || 0)); }
  };
  if(!c){   // un appareil sans Web Audio : seulement les sons de la galerie
    if(m || typeof Audio !== 'function') return null;
    const a = new Audio(src); a.loop = !!o.boucle; a.volume = vol; k.a = a; a.onended = () => { if(!k.fini){ k.fini = true; finir(); if(o.fin) o.fin(); } };
    try{ const r = a.play(); if(r && r.catch) r.catch(() => {}); }catch(e){}
    return ctrl;
  }
  const g = c.createGain(); g.gain.value = 0; g.connect(sortie); k.g = g;
  const lancer = () => {
    if(k.fini) return;
    const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.max(.04, fo));
    if(m && m[1] === 'a') fab(g, k);
    else if(m){ const d = fab(g, k); plus_tard(k, (d + .3)*1000, () => { k.fini = true; finir(); if(o.fin) o.fin(); }); }
    else {
      const a = new Audio(src); a.loop = !!o.boucle; a.preload = 'auto'; k.a = a;
      try{ const s = c.createMediaElementSource(a); s.connect(g); }catch(e){ a.volume = vol; }
      a.onended = () => { if(!k.fini){ k.fini = true; finir(); if(o.fin) o.fin(); } };
      a.onerror = a.onended;
      try{ const r = a.play(); if(r && r.catch) r.catch(() => {}); }catch(e){}
    }
  };
  if(c.state === 'running') lancer();
  else { k.attente = () => { if(c.state === 'running'){ c.removeEventListener('statechange', k.attente); k.attente = null; lancer(); } }; c.addEventListener('statechange', k.attente); reveiller(); }
  return ctrl;
}
let essaiEnCours = null;
function taireEssai(){ const e = essaiEnCours; essaiEnCours = null; if(e) e.arreter(.25); }
function essai(src, fin){   // l'atelier : écouter un son de la liste (une ambiance : 10 s, puis elle s'éteint doucement)
  taireEssai(); reveiller();
  const e = jouer(src, {volume: .75, boucle: false, fondu: .15, fin: () => { if(essaiEnCours === e) essaiEnCours = null; if(fin) fin(); }});
  if(!e) return false;
  essaiEnCours = e;
  if(/^a:/.test(src)) setTimeout(() => { if(essaiEnCours === e) e.arreter(1.2); }, 10000);
  return true;
}
function niveau(){ if(!ana) return 0; const d = new Float32Array(ana.fftSize); ana.getFloatTimeDomainData(d); let x = 0; for(const v of d) x += v*v; return Math.sqrt(x/d.length); }   // l'essai : on entend quelque chose ?
const etat = () => ctx ? ctx.state : 'aucun';
window.Sons = {version: 106, AMB, EFFETS, VOLUMES, nom, jouer, essai, taireEssai, reveiller, niveau, etat};
})();
