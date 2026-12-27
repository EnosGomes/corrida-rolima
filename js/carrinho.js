/* CARRINHO de rolimã e o PILOTO em cima dele. Frente para +z, chão em y = 0. */
import * as THREE from 'three';
import { Molde } from './base/pecas.js';
import { Boneco } from './base/boneco.js';
import { agarra } from './base/maos.js';
const { PI, sin, cos, min, max, abs, sign } = Math, V = THREE.Vector3, RODA = .062, EIXO = .4;
const suave = (o, k, v, f) => { o[k] += (v - o[k]) * f; };

export class Carrinho {
  constructor(mat, cor = '#d8352a') {
    const g = this.g = new THREE.Group(); this.corpo = new THREE.Group(); g.add(this.corpo); const por = (pai, f) => { const m = new Molde(); f(m); const o = m.malha(mat); pai.add(o); return o; };
    por(this.corpo, m => {
      m.tp('madeira'); for (let i = 0; i < 3; i++) m.caixa(['#c08a4e', '#a9743b', '#b98249'][i], -.142 + i * .142, .178, -.08 + (i % 2) * .012, .138, .034, 1.08 + (i === 1 ? .06 : 0)); for (const z of [-.42, .22]) m.caixa('#8a5a30', 0, .152, z, .43, .03, .08);
      m.caixa('#8a5a30', 0, .125, -.46, .74, .05, .075); m.caixa(cor, 0, .197, -.6, .4, .012, .05); m.caixa('#9b6533', 0, .255, -.585, .4, .13, .026, 0, .16); m.tp('liso').caixa(cor, 0, .262, -.602, .34, .075, .012, 0, .16);
      m.tp('cromo'); for (const x of [-.17, 0, .17]) for (const z of [-.46, -.42, .22]) m.cil('#8f8a86', x, .197, z, .008, .006); m.cil('#a9a49c', 0, .2, EIXO, .022, .02);
      m.tp('pano').caixa('#3f6f9e', 0, .203, -.32, .34, .022, .3); for (let i = 0; i < 5; i++) m.caixa('#f1e2b8', -.13 + i * .065, .2145, -.32, .02, .002, .3);
    });
    this.eixo = new THREE.Group(); this.eixo.position.set(0, 0, EIXO); this.corpo.add(this.eixo); por(this.eixo, m => { m.tp('madeira').caixa('#8a5a30', 0, .125, 0, .78, .055, .085); m.tp('liso').caixa(cor, 0, .154, 0, .5, .006, .05); });
    this.rodas = []; for (const [pai, z] of [[this.eixo, 0], [this.corpo, -.46]]) for (const s of [-1, 1]) { const r = new THREE.Group(); r.position.set(s * (z ? .4 : .42), RODA, z); por(r, m => { m.tp('cromo'); m.add(new THREE.CylinderGeometry(RODA, RODA, .034, 26, 1, true).rotateZ(PI / 2), '#dfe3e6', 0, 0, 0, 0, 0, 0, 1, 1, 1, 0); for (const q of [-1, 1]) { m.add(new THREE.RingGeometry(.044, RODA, 26).rotateY(q * PI / 2), '#cfd4d8', q * .017, 0, 0, 0, 0, 0, 1, 1, 1, 0); m.add(new THREE.RingGeometry(.012, .03, 20).rotateY(q * PI / 2), '#b4babf', q * .017, 0, 0, 0, 0, 0, 1, 1, 1, 0); } for (let i = 0; i < 8; i++) m.bola('#f4f6f8', 0, sin(i * .785) * .037, cos(i * .785) * .037, .0085, .0085, .0085, 2); m.tp('liso').cil('#3a332f', 0, 0, 0, .013, .06, .013, 0, PI / 2); }); pai.add(r); this.rodas.push(r); }
    this.corda = [-1, 1].map(() => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.0085, .0085, 1, 6), new THREE.MeshStandardMaterial({ color: '#e2cf9c', roughness: 1 })); o.castShadow = true; this.corpo.add(o); return o; }); this.gira = 0;
  }
  anda(dt, v, st) { this.gira += v * dt / RODA; for (const r of this.rodas) r.rotation.x = this.gira; suave(this.eixo.rotation, 'y', -st * .42, min(1, dt * 14)); }
  /* corda do eixo até cada mão; pontos no espaço do corpo do carrinho */
  puxa(maos) { this.corda.forEach((o, i) => { o.visible = !!maos; if (!maos) return; const s = i ? 1 : -1, a = this.eixo.rotation.y; A.set(cos(a) * s * .33, .16, EIXO - sin(a) * s * .33); B.copy(maos[i]); o.position.addVectors(A, B).multiplyScalar(.5); C.subVectors(B, A); o.scale.y = C.length(); o.quaternion.setFromUnitVectors(CIMA, C.normalize()); }); }
}
const A = new V(), B = new V(), C = new V(), CIMA = new V(0, 1, 0), M = new V(), E = new V();

/* ---- capacetes de brincadeira ---- */
const CAPACETE = {
  panela(m) { m.tp('cromo'); m.add(new THREE.SphereGeometry(.292, 30, 14, 0, PI * 2, 0, PI / 2), '#c9ced3', 0, .3, -.03, 0, 0, 0, 1, .92, .98); m.add(new THREE.TorusGeometry(.292, .012, 8, 34), '#e4e8ea', 0, .3, -.03, PI / 2, 0, 0, 1, .98, 1); m.tp('liso'); m.caixa('#2a2430', 0, .33, -.47, .05, .035, .3); m.tp('cromo').cil('#c9ced3', 0, .33, -.33, .012, .06, .012, PI / 2); },
  bacia(m, c) { m.tp('liso'); m.add(new THREE.SphereGeometry(.3, 30, 14, 0, PI * 2, 0, PI / 2), c, 0, .3, -.03, 0, 0, 0, 1, .8, 1); m.add(new THREE.TorusGeometry(.31, .022, 8, 34), c, 0, .3, -.03, PI / 2); m.add(new THREE.TorusGeometry(.2, .012, 6, 30), '#fff6e3', 0, .478, -.03, PI / 2); },
  bike(m, c) { m.tp('liso'); m.add(new THREE.SphereGeometry(1, 34, 18, 0, PI * 2, 0, PI * .53), c, 0, .318, -.04, 0, 0, 0, .305, .262, .315); m.tp('pano'); for (let i = -2; i <= 2; i++) m.add(new THREE.TorusGeometry(.268 - abs(i) * .022, .02, 6, 24, PI), i % 2 ? '#fff6e3' : '#2a2430', i * .088, .33, -.04, 0, PI / 2, 0, 1.1, .92, 1); }
};
const correia = m => { m.tp('pano'); for (const s of [-1, 1]) m.tubo('#2a2430', [[s * .262, .3, .02], [s * .235, .12, .07], [s * .1, -.022, .1], [0, -.03, .105]], .008); };

export const PILOTOS = [['Caju', 'panela', '#d8352a'], ['Bia', 'bike', '#f2b21c'], ['Tonho', 'bike', '#2f8f5b'], ['Nina', 'bacia', '#e0578f'], ['Dudu', 'bacia', '#2f7fc4']];
const CORES = [{ cor: '#e8b62a', escura: '#7a4a12', clara: '#fff3d2', short: '#2f5f9e', chinelo: '#2f7fc4' }, { cor: '#e4572e', escura: '#6f1f14', clara: '#ffe9c9', short: '#3b3a52', chinelo: '#f2b21c' }, { cor: '#f4ead2', escura: '#1f5b45', clara: '#2f8f5b', short: '#8a3b2a', chinelo: '#d8352a' }, { cor: '#5bb3c9', escura: '#1d4a63', clara: '#fff3d2', short: '#d8557f', chinelo: '#fff3d2' }, { cor: '#7fae4a', escura: '#33521c', clara: '#fff3d2', short: '#c9702e', chinelo: '#2a2430' }];

export class Piloto {
  constructor(i, turma, criaMat, matLimpo) {
    const [nome, cap, corCap] = PILOTOS[i], d = turma.flat().find(q => q.nome === nome); this.sujeira = { value: 0 }; const mat = this.mat = criaMat(this.sujeira); this.nome = nome; const b = this.b = new Boneco({ ...d }, CORES[i], mat);
    this.g = b.g; sujaPano(b.q.children[0].material, this.sujeira); const m = new Molde(); CAPACETE[cap](m, corCap); if (d.estilo === 'black') m.p = m.p.map((v, k) => k % 3 === 1 ? (v - .318) * 1.16 + .335 : v * 1.19); correia(m); b.cab.add(m.malha(mat));
    /* machucados: ralado e curativo por cima. Aparecem um a um */
    this.dodoi = [[b.pe[0].j, 0, .018, .063, 0, 1.35], [b.br[1].j, .05, -.035, 0, PI / 2, 1.15], [b.cab, 0, .19, .278, 0, 1], [b.pe[1].j, 0, .018, .063, 0, 1.35], [b.br[0].j, -.05, -.035, 0, -PI / 2, 1.15], [b.cab, .165, .135, .178, .72, 1.1]].map(([pai, x, y, z, ry, k], n) => { const g = new THREE.Group(), q = new Molde(), t = n % 2 ? .5 : n === 2 ? 0 : -.35; q.tp('pano'); if (n !== 2) q.bola('#b8503f', .006, .004, -.004, .042, .032, .007, 2); q.add(new THREE.CapsuleGeometry(.0175, .066, 4, 10), '#f2cd9f', 0, 0, .005, 0, 0, PI / 2 + t, 1, 1, .5); q.caixa('#fffaf0', 0, 0, .0115, .028, .026, .005, 0, 0, t); g.add(q.malha(matLimpo)); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); g.visible = false; pai.add(g); return g; });
    /* no terceiro tombo, joelho e braço vão enfaixados */
    this.faixa = [[b.pe[0].j, .05], [b.br[1].j, .047]].map(([pai, r]) => { const q = new Molde(); q.tp('pano'); for (let i = 0; i < 4; i++) q.add(new THREE.CylinderGeometry(r + .004, r + .004, .026, 18, 1, true), i % 2 ? '#fffaf0' : '#efe3cb', 0, -.05 - i * .021, 0, (i % 2 ? 1 : -1) * .14, 0, .1, 1, 1, 1, 0); q.caixa('#fffaf0', r + .012, -.1, .01, .012, .02, .05, 0, 0, .5); const o = q.malha(matLimpo); o.visible = false; pai.add(o); return o; });
    this.t = Math.random() * 9; this.sent = 0;
  }
  marcas(tombos, sujo) { this.dodoi.forEach((g, i) => { g.visible = tombos > i; }); for (const f of this.faixa) f.visible = tombos >= 3; suave(this.sujeira, 'value', sujo, .08); }
  /* sentado ou deitado no carrinho. p traz st, deita, freio, der, bal, turbo */
  senta(dt, p, k = min(1, dt * 14)) {
    const b = this.b, q = b.q; this.t += dt * (3 + p.v * .6); const L = p.deita, treme = sin(this.t * 7) * .006 * min(1, p.v / 9), cai = p.bal * sin(this.t * 2.3) * .22, lean = p.der ? -p.st * .3 - p.der * .3 : -p.st * .27;
    suave(q.position, 'y', .325 - L * .045 + treme, k); suave(q.position, 'z', -.27 + L * .04, k); suave(q.position, 'x', p.st * .05, k); const inc = .16 - L * 1.24 + p.freio * -.16 + (p.turbo > 0 ? .12 : 0); suave(q.rotation, 'x', inc, k); suave(q.rotation, 'z', lean * -1 * (1 - L * .55) + cai, k); suave(q.rotation, 'y', -p.st * .18, k);
    suave(b.cab.rotation, 'x', L * .86 - .06 + p.freio * .1, k); suave(b.cab.rotation, 'y', -p.st * .42, k); suave(b.cab.rotation, 'z', -lean * -.5, k);
    /* pernas: ângulos no mundo, menos o do tronco */
    b.pe.forEach((r, i) => { const s = i ? 1 : -1, pisa = p.freio * (p.der ? 0 : 1), fora = p.der && s === p.der * -1 ? 1 : 0, coxa = -1.86 + L * .3 + pisa * .5 + fora * .5, canela = -1.12 - L * .28 + pisa * .28 + fora * .45; suave(r.rotation, 'x', coxa - q.rotation.x, k); suave(r.j.rotation, 'x', canela - coxa, k); suave(r.rotation, 'z', s * (.1 + pisa * .52 + fora * .8), k); r.rotation.y = 0; });
  }
  /* as duas mãos na corda. Devolve onde ficaram, no espaço do carrinho */
  corda(p) { const b = this.b, r = []; for (const [i, s] of [[0, -1], [1, 1]]) { M.set(s * .13 + p.st * .02, .16 - p.deita * .02 + p.st * s * .05, .3 - p.deita * .06 - p.st * s * .05); E.set(s * .1, -.35, 1).normalize(); agarra(b.br[i], s, M, E); b.q.updateMatrix(); r.push(M.clone().applyMatrix4(b.q.matrix)); } return r; }
  /* correndo atrás, com as mãos na traseira */
  corre(dt, v) { const b = this.b; b.v = max(1.5, v); b.pose = 'rodo'; b.q.position.x = 0; b.q.position.z = 0; b.q.rotation.z = 0; b.cab.rotation.z = 0; for (const p of b.pe) p.rotation.z = 0; b.anda(dt); b.q.rotation.x = .62; b.cab.rotation.x = -.42; }
  solto(dt, pose, v = 0) { const b = this.b; b.v = v; b.pose = pose; b.q.position.x = b.q.position.z = 0; suave(b.q.rotation, 'z', 0, .2); b.cab.rotation.z = 0; for (const p of b.pe) p.rotation.z = 0; b.anda(dt); }
}
/* sujeira: manchas de terra que crescem de 0 a 1 */
export const RUIDO = `float suH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float suN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(suH(i),suH(i+vec3(1,0,0)),f.x),mix(suH(i+vec3(0,1,0)),suH(i+vec3(1,1,0)),f.x),f.y),mix(mix(suH(i+vec3(0,0,1)),suH(i+vec3(1,0,1)),f.x),mix(suH(i+vec3(0,1,1)),suH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const mancha = p => `{float n=suN(${p}*9.)*.65+suN(${p}*27.)*.35;float q=smoothstep(.56-sujo*.11,.6-sujo*.11,n)*step(.01,sujo);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.115,.045),q*.72);}`;
function sujaPano(m, sujo) { m.onBeforeCompile = s => { s.uniforms.sujo = sujo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSu=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sujo;varying vec3 vSu;' + RUIDO).replace('#include <map_fragment>', '#include <map_fragment>\n' + mancha('vSu')); }; }
export { sign };
