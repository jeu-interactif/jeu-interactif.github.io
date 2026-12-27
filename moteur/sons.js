/* V63 (Luc, 08/12/2026 : « Juste après touche, il faudra la touche son. Et donc, on pourra avoir un fond sonore sur cette page. Et on pourrait avoir plusieurs
   fonds sonores. Les fonds sonores pourront être aussi avec chronologie. Et il faudra peut-être un autre son pendant la transition entre les pages ») :
   les fonds sonores et les sons de passage, fabriqués par le code (Web Audio) : rien à télécharger, gratuit, les mêmes sur tous les appareils.
   Sons.jouer(source, o) : source : 'a:<ambiance>' (elle dure tant qu'on ne l'arrête pas), 'e:<effet>' (un son court), ou le lien d'un son de la galerie ;
   o : {volume (0 à 1), boucle (un son de la galerie), fondu (s), fin()} ; rend {arreter(fondu), volume(v, fondu), fini}.
   Sons.essai(source, fin) : l'écouter dans l'atelier (une ambiance : 10 s). Chargé par l'atelier et le moteur (jeux finis compris : /moteur/sons.js).
   V111 (Luc, 15-16/12 : « jamais de départ sec ni de fin sèche […] quand une vidéo avec son se lance (ou une voix, un témoignage), la musique de fond baisse petit à petit
   pour lui laisser la place, puis remonte doucement à la fin ») : o.baisse : ce son passe par le bus des musiques (bus), qui baisse de 12 dB tant qu'une vidéo avec le son,
   un son de la page (<audio>) ou une voix (Sons.baisser(cle, oui) : Enigmes.dire, jouerSon) parle, puis remonte en douceur. o.coupe (ou Sons.regler(src, coupe)) :
   {debut, fin, fe, fs} : un son de la galerie joué de debut à fin (s), avec un fondu d'entrée (fe) et de sortie (fs), sans recouper le fichier. */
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
  {id: 'bois', nom: 'Le vieux bois qui craque', g: 'Dedans'},
  {id: 'pages', nom: 'Quelqu’un tourne des pages', g: 'Dedans'},
  {id: 'lointain', nom: 'Des pas, au loin', g: 'Dedans'},
  {id: 'vaisselle', nom: 'La vaisselle qui tinte', g: 'Dedans'},
  {id: 'gouttes', nom: 'Des gouttes d’eau', g: 'Dedans'},
  {id: 'bulles', nom: 'Un chaudron qui bout', g: 'Dedans'},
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
/* ===== V124.335 : CHAQUE SON A SON VOLUME =====
   Luc, 25/12/2026 : « j'ai pu diminuer, mais j'ai été limité dans les portions, les niveaux de son. Je pouvais pas en continuer à descendre. Il y a le son de chacun des éléments […] je pouvais pas baisser le son de la boîte à musique de
   Karine. Car moi, il faudrait que je puisse faire les réglages par défaut. C'est-à-dire que si dans l'atelier je teste le jeu, les volumes que je laisse, ce sont les volumes […] qui seront par défaut ».
   Un réglage va de 0 (le silence) à 1, de 1 % en 1 % ; .8 : le volume prévu. L'oreille n'est pas une règle : le son suit le carré du réglage. Les familles : tout, mus (les fonds et les musiques d'une page), lieu (les bruits d'un lieu),
   voix (les voix, les vidéos), jeu (ce que jouent les objets et les énigmes), bruits (les pas, les portes, les pages) ; et chaque son, par sa clé (VOLS.e). Tous les sons du jeu passent par une « porte », qui obéit tout de suite. */
let VOLS = {f: {}, e: {}}; const PORTES_S = [], MEDIAS_S = new Set(), V0 = .8;
const niveauDe = x => { const v = x == null || !isFinite(+x) ? V0 : Math.max(0, Math.min(1, +x)); return v < .005 ? 0 : (v / V0) * (v / V0); }, volDe = (f, e) => niveauDe(VOLS.f.tout) * niveauDe(VOLS.f[f]) * (e ? niveauDe(VOLS.e[e]) : 1);
function porteSon(ac, f, e, vers){ e = e || ''; let p = PORTES_S.find(x => x.ac === ac && x.f === f && x.e === e && x.vers === vers); if(!p){ const g = ac.createGain(); g.gain.value = volDe(f, e); g.connect(vers); p = {ac, f, e, vers, g}; PORTES_S.push(p); } return p.g; }
const poserMedia = m => { const v = volDe(m.f, m.e); try{ m.a.volume = Math.max(0, Math.min(1, m.base * v)); }catch(z){} };
function suivreVolume(a, f, e, base){ if(!a) return a; for(const m of MEDIAS_S) if(m.a === a) MEDIAS_S.delete(m); const m = {a, f, e: e || '', base: base == null ? 1 : base}; MEDIAS_S.add(m); if(MEDIAS_S.size > 80) MEDIAS_S.delete(MEDIAS_S.values().next().value); poserMedia(m); return a; }
function majVolumes(){ PORTES_S.forEach(p => { try{ const t = p.ac.currentTime, g = p.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(volDe(p.f, p.e), t, .03); }catch(z){} }); MEDIAS_S.forEach(poserMedia); try{ document.dispatchEvent(new Event('volumes')); }catch(z){} }
const volume = (f, e) => { const v = e ? VOLS.e[e] : VOLS.f[f]; return v == null ? V0 : v; };
function volumeRegler(f, e, v){ v = Math.max(0, Math.min(1, Math.round((+v || 0) * 100) / 100)); if(e) VOLS.e[e] = v; else VOLS.f[f] = v; majVolumes(); return v; }
function volumes(x){ if(x === undefined) return JSON.parse(JSON.stringify(VOLS)); const net = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => k && isFinite(+v)).map(([k, v]) => [k, Math.max(0, Math.min(1, +v))])); VOLS = {f: net(x && x.f), e: net(x && x.e)}; majVolumes(); return VOLS; }
/* une vidéo de la page suit « Les voix et les vidéos » */
document.addEventListener('play', ev => { const v = ev.target; if(typeof HTMLVideoElement === 'function' && v instanceof HTMLVideoElement && ![...MEDIAS_S].some(m => m.a === v)) suivreVolume(v, 'voix', '', 1); }, true);

let ctx = null, sortie = null, bruitB = null, ana = null, bus = null;   // V111 : bus : les musiques (elles baissent sous les vidéos et les voix)
const BAISSE = Math.pow(10, -12/20), REG = new Map(), raisons = new Set(), medias = new Set(), ACTIFS = new Set();   // V111 : -12 dB ≈ 0,25 ; REG : src → sa coupe
function C(){
  if(ctx) return ctx;
  const K = window.AudioContext || window.webkitAudioContext; if(!K) return null;
  try{ ctx = new K(); }catch(e){ return null; }
  sortie = ctx.createDynamicsCompressor();   // plusieurs sons à la fois ne saturent pas
  sortie.threshold.value = -14; sortie.ratio.value = 4; sortie.connect(ctx.destination);
  ana = ctx.createAnalyser(); ana.fftSize = 2048; sortie.connect(ana);   // pour l'essai : le niveau de ce qui sort
  bus = ctx.createGain(); bus.gain.value = (raisons.size || medias.size) ? BAISSE : 1; bus.connect(sortie);
  return ctx;
}
/* V111 : la musique baisse (-12 dB en 0,6 s) tant que quelque chose parle, puis remonte en douceur (1,5 s) */
const baisseOn = () => raisons.size > 0 || medias.size > 0;
function majBaisse(){
  if(!ctx || !bus) return;
  const g = bus.gain, t = ctx.currentTime, on = baisseOn();
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? BAISSE : 1, t + (on ? .6 : 1.5));
}
function baisser(cle, on){ cle = String(cle || 'voix'); if(on) raisons.add(cle); else raisons.delete(cle); majBaisse(); }
const parle = m => !m.__sons && !m.muted && !m.paused && !m.ended && m.readyState > 0;   // une vidéo ou un son de la page qui joue AVEC le son
function suivreMedia(e){ const m = e.target; if(!(typeof HTMLMediaElement === 'function' && m instanceof HTMLMediaElement) || m.__sons) return;
  const avant = medias.size; if(parle(m)) medias.add(m); else medias.delete(m); if(medias.size !== avant) majBaisse(); }
['play', 'playing', 'pause', 'ended', 'emptied', 'volumechange', 'abort'].forEach(k => document.addEventListener(k, suivreMedia, true));
function normCoupe(c){ if(!c || typeof c !== 'object') return null; const n = v => Math.max(0, Math.round((+v || 0)*10)/10);
  const r = {debut: n(c.debut), fin: n(c.fin), fe: Math.min(20, n(c.fe)), fs: Math.min(20, n(c.fs))}; if(r.fin && r.fin <= r.debut) r.fin = 0;
  return r.debut || r.fin || r.fe || r.fs ? r : null; }
function regler(src, c){ if(!src) return; const r = normCoupe(c); if(r) REG.set(String(src), r); else REG.delete(String(src)); }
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

let IRE = null; function echo(k, out, w){ const n = ctx.createGain(); n.connect(out); try{ if(!IRE){ const L = Math.floor(ctx.sampleRate*1.5); IRE = ctx.createBuffer(2, L, ctx.sampleRate); for(let c = 0; c < 2; c++){ const d = IRE.getChannelData(c); let y = 0; for(let i = 0; i < L; i++){ y = .55*y + .45*(Math.random()*2 - 1); d[i] = y*Math.pow(1 - i/L, 2.6); } } }
    const v = ctx.createConvolver(), g = ctx.createGain(); v.buffer = IRE; g.gain.value = w == null ? .7 : w; n.connect(v); v.connect(g); g.connect(out); k.fins.push(() => { try{ n.disconnect(); v.disconnect(); g.disconnect(); }catch(e){} }); }catch(e){} return n; }
function petit(n, out, v){ const c = ctx; let p = BUF.get(n); if(p === 0 || !BRUITS[n]) return; if(!p){ p = fetch(BRUITS[n]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => c.decodeAudioData(b)); BUF.set(n, p); p.catch(() => BUF.set(n, 0)); } p.then(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = hasard(.9, 1.08); g.gain.value = v; s.connect(g); g.connect(out); s.start(); }).catch(() => {}); }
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
  /* V124.335 (Luc, 25/12 : « Il faut aussi faire les ambiances audio. Les petits sons ») : les petits sons d'un lieu, rares et discrets, avec un peu d'écho */
  gouttes(out, k){ const e = echo(k, out, .7), goutte = () => { const t = ctx.currentTime + .04, f = hasard(620, 1150); ton(e, t, f, {d: .1, g: hasard(.1, .24), glisse: f*1.9, attaque: .003}); if(Math.random() < .3) ton(e, t + hasard(.1, .18), f*1.25, {d: .07, g: .07, glisse: f*2.1, attaque: .003}); plus_tard(k, hasard(900, 4200), goutte); }; plus_tard(k, 500, goutte); },
  bois(out, k){ const e = echo(k, out, .45), craque = () => { let t = ctx.currentTime + .05, p = hasard(.018, .034); const n = Math.floor(hasard(9, 26)), f = hasard(210, 520), monte = hasard(-.25, .35);   // une vieille poutre qui travaille : de tout petits chocs, de plus en plus serrés
      for(let i = 0; i < n; i++){ const x = i/n; coup(e, t, {type: 'bandpass', f: f*(1 + monte*x), q: 9, g: .55*Math.sin(Math.PI*(x*.9 + .08)), d: .018}); t += p*hasard(.8, 1.25); p *= monte > 0 ? .985 : 1.02; } plus_tard(k, hasard(6000, 17000), craque); }; plus_tard(k, hasard(1500, 5000), craque); },
  pages(out, k){ const tourne = () => { petit(Math.random() < .5 ? 'page' : 'lente', out, hasard(.35, .7)); plus_tard(k, hasard(6500, 16000), tourne); }; plus_tard(k, hasard(1500, 4500), tourne); },
  vaisselle(out, k){ const e = echo(k, out, .6), tinte = () => { let t = ctx.currentTime + .04; for(let i = 0, n = Math.floor(hasard(1, 4)); i < n; i++){ const f = hasard(1500, 2900); [[1, .085, .28], [2.41, .05, .16], [4.1, .02, .09]].forEach(([r, g, d]) => ton(e, t, f*r, {d, g, attaque: .002})); t += hasard(.07, .3); } plus_tard(k, hasard(2200, 8000), tinte); }; plus_tard(k, 900, tinte); },
  lointain(out, k){ const e = echo(k, out, .9), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620; f.connect(e);   // quelqu'un marche, loin ; parfois une porte
    const passe = () => { let t = ctx.currentTime + .05; const n = Math.floor(hasard(5, 10)), arrive = Math.random() < .5; for(let i = 0; i < n; i++){ const g = .34*(arrive ? (i + 1)/n : 1 - i/n) + .04; ton(f, t, hasard(78, 96), {d: .12, g, glisse: 52, attaque: .004}); coup(f, t, {type: 'lowpass', f: 900, q: .7, g: g*.6, d: .05}); t += hasard(.5, .62); }
      if(Math.random() < .5){ ton(f, t + .3, 70, {d: .35, g: .4, glisse: 40, attaque: .004}); coup(f, t + .3, {type: 'lowpass', f: 500, q: .7, g: .35, d: .16}); } plus_tard(k, hasard(14000, 30000), passe); }; plus_tard(k, hasard(2500, 8000), passe); },
  bulles(out, k){ const r = souffleur(k, out, {type: 'lowpass', f: 300, g: .05}); lfo(k, .9, .02, r.gain.gain); rythme(k, () => hasard(.05, .38), t => { const f = hasard(170, 420); ton(out, t, f, {d: hasard(.05, .12), g: hasard(.05, .16), glisse: f*hasard(1.5, 2.3), attaque: .004}); }); },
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
  const k = {fini: false, noeuds: [], timers: new Set(), fins: [], g: null, a: null, cg: null, src, baisse: !!o.baisse};
  const cp = m ? null : normCoupe(o.coupe) || REG.get(src) || null;   // V111 : le début, la fin, les fondus d'un son de la galerie
  const finir = () => {   // tout s'arrête, sans bruit
    k.timers.forEach(clearTimeout); k.timers.clear(); k.fins.forEach(f => f()); k.fins = [];
    k.noeuds.forEach(n => { try{ n.stop(); }catch(e){} try{ n.disconnect(); }catch(e){} }); k.noeuds = [];
    if(k.a){ try{ k.a.pause(); k.a.removeAttribute('src'); k.a.load(); }catch(e){} }
    if(k.g) try{ k.g.disconnect(); }catch(e){}
    if(c && k.attente) c.removeEventListener('statechange', k.attente);
    ACTIFS.delete(ctrl);
  };
  const ctrl = {
    get fini(){ return k.fini; },
    arreter(f){ if(k.fini) return; k.fini = true; const d = Math.max(.03, +f || 0);
      if(k.g && c){ const t = c.currentTime; k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(0, t + d); setTimeout(finir, d*1000 + 60); }
      else if(k.a && !c){ k.a.pause(); finir(); } else finir();
      if(o.fin) o.fin(); },
    pause(oui){ if(k.fini) return; k.pause = !!oui; clearTimeout(k.tp); if(oui){ if(k.g && c){ const t = c.currentTime; k.vp = k.v == null ? vol : k.v; k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(0, t + .25); } k.tp = setTimeout(() => { if(k.pause && k.a) try{ k.a.pause(); }catch(e){} }, 280); } else { if(k.a) try{ const r = k.a.play(); if(r && r.catch) r.catch(() => {}); }catch(e){} ctrl.volume(k.v == null ? vol : k.v, .4); } },   // V124.270
    volume(v, f){ k.v = Math.max(0, Math.min(1, +v)); if(k.pause || k.fini || !k.g || !c) return; const t = c.currentTime; k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, +v)), t + Math.max(.03, +f || 0)); },
    etat(){ return {src: k.src, fini: k.fini, pause: !!k.pause, voulu: k.v == null ? vol : k.v, gain: k.g ? k.g.gain.value : null, coupe: cp, gainCoupe: k.cg ? k.cg.gain.value : null, temps: k.a ? k.a.currentTime : null, baisse: k.baisse, fondu: fo}; }   // V111 : pour l'essai
  };
  ACTIFS.add(ctrl);
  if(!c){   // un appareil sans Web Audio : seulement les sons de la galerie
    if(m || typeof Audio !== 'function') return null;
    const a = new Audio(src); a.__sons = true; a.loop = !!o.boucle; suivreVolume(a, o.f || 'mus', o.e || src, vol); k.a = a; if(cp && cp.debut) a.addEventListener('loadedmetadata', () => { try{ a.currentTime = cp.debut; }catch(e){} }, {once: true}); a.onended = () => { if(!k.fini){ k.fini = true; finir(); if(o.fin) o.fin(); } };
    try{ const r = a.play(); if(r && r.catch) r.catch(() => {}); }catch(e){}
    return ctrl;
  }
  const g = c.createGain(), sp = o.pan !== undefined && c.createStereoPanner ? c.createStereoPanner() : null, vers = porteSon(c, o.f || 'mus', o.e || src, o.baisse && bus ? bus : sortie); g.gain.value = 0; if(sp){ g.connect(sp); sp.connect(vers); } else g.connect(vers); k.g = g; ctrl.pan = x => { if(sp) try{ sp.pan.setTargetAtTime(Math.max(-1, Math.min(1, +x || 0)), c.currentTime, .09); }catch(e){} };   // V111 : une musique de la page passe par le bus (elle baisse sous les voix)
  const lancer = () => {
    if(k.fini) return;
    const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.max(.04, fo));
    if(m && m[1] === 'a') fab(g, k);
    else if(m){ const d = fab(g, k); plus_tard(k, (d + .3)*1000, () => { k.fini = true; finir(); if(o.fin) o.fin(); }); }
    else {
      const a = new Audio(src); a.__sons = true; a.loop = !!o.boucle && !cp; a.preload = 'auto'; k.a = a;
      const cg = c.createGain(); cg.gain.value = cp && cp.fe ? 0 : 1; cg.connect(g); k.cg = cg;   // V111 : les fondus de la coupe
      try{ const s = c.createMediaElementSource(a); s.connect(cg); }catch(e){ a.volume = vol; }
      const finSon = () => { if(!k.fini){ k.fini = true; finir(); if(o.fin) o.fin(); } };
      if(cp){   // V111 : de cp.debut à cp.fin, fondu d'entrée (fe) et de sortie (fs) ; en boucle : il repart de cp.debut, avec son fondu d'entrée
        const entree = () => { const t = c.currentTime; k.sortie = false; cg.gain.cancelScheduledValues(t); cg.gain.setValueAtTime(cp.fe ? 0 : 1, t); if(cp.fe) cg.gain.linearRampToValueAtTime(1, t + cp.fe); };
        const repartir = () => { try{ a.currentTime = cp.debut; }catch(e){} entree(); try{ const r = a.play(); if(r && r.catch) r.catch(() => {}); }catch(e){} };
        if(cp.debut) a.addEventListener('loadedmetadata', () => { try{ a.currentTime = cp.debut; }catch(e){} }, {once: true});
        entree();
        const iv = setInterval(() => { if(k.fini || a.paused) return; const F = cp.fin > cp.debut ? Math.min(cp.fin, a.duration || Infinity) : (a.duration || Infinity), x = a.currentTime;
          if(cp.fs && !k.sortie && isFinite(F) && x >= F - cp.fs){ k.sortie = true; const t = c.currentTime; cg.gain.cancelScheduledValues(t); cg.gain.setValueAtTime(cg.gain.value, t); cg.gain.linearRampToValueAtTime(0, t + Math.max(.03, F - x)); }
          if(isFinite(F) && cp.fin > cp.debut && x >= F - .03){ if(o.boucle) repartir(); else { a.pause(); finSon(); } } }, 40);
        k.fins.push(() => clearInterval(iv));
        a.onended = () => { if(o.boucle && !k.fini) repartir(); else finSon(); };
      } else a.onended = finSon;
      a.onerror = finSon;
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
const etatBaisse = () => ({on: baisseOn(), raisons: [...raisons], medias: medias.size, gain: bus ? Math.round(bus.gain.value*1000)/1000 : 1, cible: BAISSE});   // V111 : pour l'essai
/* V124.270 (Luc, 23/12, sur le journal des grimoires : « c'est pas un vrai son pour tourner les pages, c'est un son désagréable. Il faudrait trouver un autre son plus agréable et le donner à l'atelier pour qu'il l'ait en stock ») :
   de petits bruits enregistrés, les mêmes partout : Sons.bruit('page'), Sons.bruit('papier') ; faux si on ne peut pas (l'appelant garde alors le sien) */
const BRUITS = {page: '/atelier/sons/page-tourne.mp3', lente: '/atelier/sons/page-lente.mp3', papier: '/atelier/sons/papier-pose.mp3', photo: '/atelier/sons/photo-clic.mp3', ferme: '/atelier/sons/livre-ferme.mp3', coffre: '/atelier/sons/coffre-ouvre.mp3', armoire: '/atelier/sons/armoire-ouvre.mp3', tiroir: '/atelier/sons/tiroir-ouvre.mp3', porte: '/atelier/sons/armoire-ouvre.mp3', creux: '/atelier/sons/toc-creux.mp3', plein: '/atelier/sons/toc-plein.mp3', doux: '/atelier/sons/toc-doux.mp3', vitre: '/atelier/sons/toc-vitre.mp3', chien: '/atelier/sons/chien-reve.mp3', ronfle: '/atelier/sons/ronfle.mp3'}, BUF = new Map();
/* V124.335 : deux pas sur la pierre, une serrure qui ne cède pas : fabriqués ici */
const FAITS = {pas(g){ const t = ctx.currentTime + .02; [0, .33].forEach((d, i) => { ton(g, t + d, 92 - i * 7, {d: .11, g: .5, glisse: 58, attaque: .004}); coup(g, t + d, {type: 'lowpass', f: 900 - i * 120, q: .7, g: .30, d: .055}); coup(g, t + d + .05, {type: 'bandpass', f: 2400, q: .9, g: .05, d: .07}); }); }, verrou(g){ const t = ctx.currentTime + .02; [0, .10, .29].forEach((d, i) => { coup(g, t + d, {type: 'bandpass', f: [1500, 950, 620][i], q: 3, g: [.5, .6, .7][i], d: .05}); ton(g, t + d, [420, 260, 150][i], {d: .07, g: .16, glisse: [260, 170, 95][i], attaque: .002}); }); }};
function bruitage(n, v){ const c = C(); if(c && FAITS[n]){ reveiller(); const g = c.createGain(); g.gain.value = v == null ? .5 : v; g.connect(porteSon(c, 'bruits', '', sortie)); FAITS[n](g); setTimeout(() => { try{ g.disconnect(); }catch(e){} }, 1500); return true; } if(!c || !BRUITS[n] || BUF.get(n) === 0) return false; reveiller(); let p = BUF.get(n); if(!p){ p = fetch(BRUITS[n]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => c.decodeAudioData(b)); BUF.set(n, p); p.catch(() => BUF.set(n, 0)); } p.then(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = v == null ? .32 : v; s.connect(g); g.connect(porteSon(c, 'bruits', '', sortie)); s.start(); }).catch(() => {}); return true; }
/* V124.310 : une petite phrase dite dans le jeu (un objet qu'on regarde) : lue par le même chemin que les bruits, donc aussi sur iPhone ; la musique baisse le temps qu'elle parle */
function dire(src, v, fin, debut){ const c = C(), F = () => { baisser('regard', false); if(fin) fin(); }; if(!c || !src) return false; reveiller(); let vif = true, n = null; fetch(src).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => c.decodeAudioData(b)).then(b => { if(!vif) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v == null ? 1 : v; s.connect(g); g.connect(porteSon(c, 'voix', '', sortie)); baisser('regard', true); s.onended = F; n = s; s.start(); if(debut) debut(); }).catch(F); return {arreter(){ vif = false; if(n) try{ n.stop(); }catch(e){} else F(); }}; }
const actifs = () => [...ACTIFS].map(c => c.etat());
/* V124.334 : un petit objet qui joue un air (une boîte à musique, un carillon) : ['do', 'mi', 'sol', 'do aigu'] */
const HAUT9 = {do: 523.25, re: 587.33, mi: 659.25, fa: 698.46, sol: 783.99, la: 880, si: 987.77};
function air(L, v){ const c = C(); if(!c || !Array.isArray(L) || !L.length) return 0; reveiller(); const g = c.createGain(); g.gain.value = v == null ? .7 : v; g.connect(porteSon(c, 'jeu', 'air', sortie)); const t0 = c.currentTime + .06; let t = t0; L.forEach(n => { const k = String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), f = HAUT9[(k.match(/^(do|re|mi|fa|sol|la|si)/) || [])[1]]; if(f) cloche(g, t, f * (/aigu|haut|'|2/.test(k) ? 2 : /grave|bas/.test(k) ? .5 : 1), [[1, 1], [2, .32], [3, .16], [4.2, .07]], 1.7, .26); t += .52; }); setTimeout(() => { try{ g.disconnect(); }catch(e){} }, (t - t0 + 3) * 1000); return t - t0; }
/* V124.390 : ce qu'une image peut répondre quand on la touche (e.sonne) */
const TOUCHES = [{id: 'creux', nom: 'un coup sur du bois creux, une boîte vide'}, {id: 'plein', nom: 'un coup sourd, bref, sur du bois plein'}, {id: 'doux', nom: 'un coup étouffé, comme sur de l’étoffe ou du coton'}, {id: 'vitre', nom: 'trois petits coups sur une vitre, puis un rire étouffé'}, {id: 'chien', nom: 'un gros chien qui rêve en dormant'}, {id: 'ronfle', nom: 'quelqu’un qui ronfle'}, {id: 'verrou', nom: 'un verrou qui tourne'}, {id: 'pas', nom: 'deux pas'}, {id: 'papier', nom: 'un papier'}, {id: 'tiroir', nom: 'un tiroir qu’on ouvre'}, {id: 'coffre', nom: 'un coffre qu’on ouvre'}];
window.Sons = {version: 119, TOUCHES, volume, volumeRegler, volumes, suivreVolume, vol: volDe, sortieDe: (ac, f, e) => porteSon(ac, f, e || '', ac.destination), air, bruit: bruitage, dire, BRUITS, AMB, EFFETS, VOLUMES, nom, jouer, essai, taireEssai, reveiller, niveau, etat, baisser, regler, etatBaisse, actifs, BAISSE, coupeDe: src => REG.get(String(src || '')) || null, normCoupe};
})();
