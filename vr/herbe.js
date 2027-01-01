/* L'HERBE, BRIN PAR BRIN (01/01/2027, Luc : « la qualité de l'herbe à l'extérieur serait peut-être améliorée »)
   Des touffes posées autour du visiteur, et seulement là : elles le suivent sans qu'on le voie (chaque brin garde sa place au sol, il pousse en approchant et se couche en s'éloignant).
   Chaque brin prend sous lui la couleur du sol déjà éclairé : il est donc à l'ombre où le sol est à l'ombre, et il n'y en a ni sur les chemins ni sur les dalles. Le vent vient du temps qu'il fait. */
export function creerHerbe({THREE, S, tete, temps, CLAIR, G, E}) {
  const M = Math, U = {t: temps, uK: CLAIR, uC: {value: new THREE.Vector2()}, uS: {value: null}, uH: {value: null}, uW: {value: new THREE.Vector2(1, 1)}, uG: {value: new THREE.Vector3(1, 1, 0)}, uV: {value: .5}};
  const SOL = `uniform sampler2D uS,uH;uniform vec2 uC,uW;uniform vec3 uG;uniform float t,uV,uP,uA,uB;
float sol(vec2 p){return texture(uH,(p/uG.x+.5)/vec2(textureSize(uH,0))).r;}
vec3 peint(vec2 p){return textureLod(uS,vec2(p.x/uW.x,1.-p.y/uW.y),2.2).rgb;}
float vague(vec2 p){return .5+.25*sin(p.x*1.1+2.1*sin(p.y*.63))+.25*sin(p.y*1.7-1.3*sin(p.x*.81));}
vec2 vent(vec2 p,float g){float s=sin(t*1.7+p.x*.55+p.y*.35)+.5*sin(t*3.9+p.x*1.9-p.y*1.3+g*6.);return uV*vec2(.75,.35)*(.35+s*.55);}\n`, CACHE = '{gl_Position=vec4(0.,0.,-2.,1.);return;}';
  const BRIN = `attribute vec2 o;attribute vec4 r;attribute vec3 b;varying vec3 vC;${SOL}uniform vec2 uT;
void main(){vec2 p=o+uP*floor((uC-o)/uP+.5);float q=b.x*6.2832+r.x*6.2832;p+=b.y*vec2(cos(q*2.3+r.y*9.),sin(q*2.3+r.y*9.));float d=distance(p,uC),k=1.-smoothstep(uA,uB,d+r.w*.8);if(k<.03)${CACHE}
vec3 c=peint(p);float v=smoothstep(.012,.045,c.g-c.r)*smoothstep(.02,.07,c.g-c.b);if(v<.25)${CACHE}
float h=uT.x*(.55+.9*fract(r.z*7.+b.x*3.))*(.62+.75*vague(p))*k*(.45+.55*v)*(.45+.55*smoothstep(.05,.30,d)),y=position.y;vec2 a=vec2(cos(q),sin(q)),l=normalize(p-uC+1e-4);
vec2 s=normalize(mix(vec2(-a.y,a.x),vec2(-l.y,l.x)*sign(dot(vec2(-a.y,a.x),vec2(-l.y,l.x))+1e-4),.62));float w=uT.y*(1.+d*.16)*(1.-y*.86);
vec2 f=a*(.30+.55*r.y)*y*y*h+vent(p,r.x)*y*y*h;vec3 P=vec3(p.x,sol(p)-.012,p.y)+vec3(s.x*position.x*w+f.x,h*y*(1.-.18*dot(f,f)/(h*h+1e-5)),s.y*position.x*w+f.y);
c=c*mix(.58,1.85,y)*(.80+.42*fract(r.w*5.+b.x*11.));c=mix(c,c*vec3(1.16,1.05,.72),y*.6*fract(r.y*3.+b.x));vC=c;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
  const FLEUR = `attribute vec2 o;attribute vec4 r;attribute vec3 b;varying vec3 vC;${SOL}
void main(){vec2 p=o+uP*floor((uC-o)/uP+.5);float d=distance(p,uC),k=1.-smoothstep(uA,uB,d+r.w);vec3 c=peint(p);float v=smoothstep(.02,.05,c.g-c.r);if(k<.05||v<.6||vague(p*1.7+3.)<.52)${CACHE}
float h=(.05+.05*r.z)*(.5+.5*k)*smoothstep(.05,.35,d),e=dot(c,vec3(.3,.6,.1));vec2 f=vent(p,r.x)*h*.8+vec2(cos(r.y*6.28),sin(r.y*6.28))*h*.2;float z=(.0075+.004*r.z)*k*(1.+d*.10);vec3 P=vec3(p.x,sol(p)-.01,p.y);
if(b.z<.5){P+=vec3(position.x*.0016*(1.+d*.3)+f.x*position.y,h*position.y,f.y*position.y);vC=c*mix(.7,1.2,position.y);}
else{float g=r.y*6.28,i=.5*sin(r.x*20.);vec2 q=mat2(cos(g),-sin(g),sin(g),cos(g))*position.xz*z;P+=vec3(q.x+f.x,h+position.y*z+q.y*i*.5,q.y+f.y);vC=(r.w>.42?mix(vec3(1.02,.74,.12),vec3(1.,.985,.95),b.y):mix(vec3(1.,.72,.05),vec3(1.,.86,.12),b.y))*min(1.,e*2.9+.02)*(b.y>.5?1.:.9);}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`, FRAG = 'varying vec3 vC;uniform float uK;void main(){gl_FragColor=vec4(vC*uK/(1.+vC*(uK-1.)),1.);}';
  let graine = 11; const al = () => (graine = graine * 16807 % 2147483647) / 2147483647;
  function champ(geo, n, P, a, b, vert, plus = {}) {   /* n × n touffes dans un carré de P mètres, qui se répète sous les pas */
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', geo.p); g.setAttribute('b', geo.b); g.setIndex(geo.i); const O = new Float32Array(n * n * 2), A = new Float32Array(n * n * 4), e = P / n; for (let i = 0; i < n * n; i++) { O[2 * i] = (i % n + al()) * e; O[2 * i + 1] = ((i / n | 0) + al()) * e; for (let k = 0; k < 4; k++) A[4 * i + k] = al(); }
    g.setAttribute('o', new THREE.InstancedBufferAttribute(O, 2)); g.setAttribute('r', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n * n; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {...U, uP: {value: P}, uA: {value: a}, uB: {value: b}, ...plus}, vertexShader: vert, fragmentShader: FRAG, side: THREE.DoubleSide, toneMapped: false})); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; return m;
  }
  function touffe(n, etages, rayon) {   /* n brins ; b : (le brin, son écart au centre, rien) */
    const p = [], b = [], i = []; for (let k = 0; k < n; k++) { const s = (k + .5) / n, e = rayon * M.sqrt((k * .618) % 1), v = p.length / 3; for (let j = 0; j < etages; j++) for (const x of [-1, 1]) { p.push(x, j / etages, 0); b.push(s, e, 0); } p.push(0, 1, 0); b.push(s, e, 0); for (let j = 0; j < etages - 1; j++) { const a = v + 2 * j; i.push(a, a + 1, a + 3, a, a + 3, a + 2); } const a = v + 2 * (etages - 1); i.push(a, a + 1, a + 2); }
    return {p: new THREE.Float32BufferAttribute(p, 3), b: new THREE.Float32BufferAttribute(b, 3), i};
  }
  function fleur() {   /* une tige, des pétales en rond, un cœur */
    const p = [-1, 0, 0, 1, 0, 0, 0, 1, 0], b = [0, 0, 0, 0, 0, 0, 0, 0, 0], i = [0, 1, 2], n = 7; for (let k = 0; k < n; k++) { const a = k / n * M.PI * 2, c = .36, v = p.length / 3; for (const [q, r, y] of [[a - .16, .25, .12], [a + .16, .25, .12], [a + c * .8, 1, .25], [a - c * .8, 1, .25]]) { p.push(M.cos(q) * r, y, M.sin(q) * r); b.push(0, 1, 1); } i.push(v, v + 1, v + 2, v, v + 2, v + 3); }
    const v = p.length / 3; for (let k = 0; k < 5; k++) { const a = k / 5 * M.PI * 2; p.push(M.cos(a) * .36, .3, M.sin(a) * .36); b.push(0, 0, 1); } i.push(v, v + 1, v + 2, v, v + 2, v + 3, v, v + 3, v + 4); return {p: new THREE.Float32BufferAttribute(p, 3), b: new THREE.Float32BufferAttribute(b, 3), i};
  }
  const grp = new THREE.Group(); S.add(grp); let fait = '', J0 = null;
  function planter() { for (const m of [...grp.children]) { m.geometry.dispose(); m.material.dispose(); grp.remove(m); } const q = {legere: [46, 9, 44, 10], moyenne: [64, 12, 72, 16], haute: [84, 13, 92, 20]}[G.qualite] || [64, 12, 72, 16]; graine = 11;
    grp.add(champ(touffe(q[1], 1, .075), q[0], 6.4, 2.1, 3.2, BRIN, {uT: {value: new THREE.Vector2(.092, .0040)}}), champ(touffe(6, 1, .14), q[2], 20, 6, 9.9, BRIN, {uT: {value: new THREE.Vector2(.105, .0058)}}), champ(fleur(), q[3], 13, 4.5, 6.4, FLEUR)); }
  const VENT = {orage: 1.5, nuit: .32};
  function tour() {
    const J = E.piece, on = !!(J && J.solT && J.sol && J.temps !== 'neige' && G.herbe !== '0'); grp.visible = on; if (!on) { J0 = null; return; } if (fait !== G.qualite) { fait = G.qualite; planter(); }
    if (J !== J0) { J0 = J; const s = J.sol, H = new Float32Array(s.nx * s.ny), D = new Uint16Array(s.nx * s.ny); for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) D[j * s.nx + i] = THREE.DataUtils.toHalfFloat(H[j * s.nx + i] = J.bas(i * s.r, j * s.r)); U.uH.value?.dispose(); const t = new THREE.DataTexture(D, s.nx, s.ny, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uH.value = t; U.uS.value = J.solT; U.uW.value.set(J.w, J.h); U.uG.value.set(s.r, 1, 0); U.uV.value = VENT[J.temps] ?? .55; for (const m of grp.children) m.visible = true; }
    const h = tete(); U.uC.value.set(h.x, h.z); for (const m of grp.children) m.visible = true;
  }
  return {tour, grp, U};
}
