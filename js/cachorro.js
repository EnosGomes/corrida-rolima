/* CACHORRO de rua: corre atrás do carrinho, late e cruza na frente. Frente para +z. */
import * as THREE from 'three';
import { Molde } from './base/pecas.js';
const { PI, sin, cos, min } = Math;
/* caramelo, preto de peito branco e branco malhado */
export const PELOS = [{ c: '#c98a42', b: '#edd2a4', o: '#9a6328', caida: 0 }, { c: '#2b272b', b: '#f3ece0', o: '#1a171a', caida: 1 }, { c: '#f3ece0', b: '#fffaf0', o: '#8a5230', caida: 1, m: '#8a5230' }];
export class Cachorro {
  constructor(mat, n) {
    const P = PELOS[n], g = this.g = new THREE.Group(), por = (pai, f) => { const m = new Molde(); f(m); pai.add(m.malha(mat)); }, pivo = (pai, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); pai.add(o); return o; };
    const c = this.c = pivo(g, 0, .42, 0); por(c, m => { m.tp('pele'); m.bola(P.c, 0, .02, .16, .135, .16, .2, 3); m.bola(P.c, 0, .03, -.12, .115, .125, .22, 3); m.bola(P.b, 0, -.05, .2, .1, .11, .15, 2); if (P.m) { m.bola(P.m, .07, .09, -.08, .07, .07, .12, 2); m.bola(P.m, -.06, .08, .17, .08, .08, .1, 2); } });
    const k = this.k = pivo(c, 0, .12, .29); por(k, m => { m.tp('pele'); m.cil(P.c, 0, .02, 0, .075, .2, .07, .7); m.bola(P.c, 0, .12, .09, .105, .1, .11, 3); m.bola(P.b, 0, .085, .2, .055, .05, .09, 2); if (P.m) m.bola(P.m, .05, .15, .09, .07, .075, .08, 2); m.tp('liso'); m.bola('#17120f', 0, .105, .285, .024, .02, .02, 2); m.bola('#d8606a', .012, .035, .24, .022, .01, .06, 2); for (const s of [-1, 1]) { m.bola('#fff', s * .052, .152, .165, .021, .024, .015, 2); m.bola('#1a110c', s * .052, .152, .177, .013, .016, .009, 2); } m.tp('pele'); for (const s of [-1, 1]) if (P.caida) m.bola(P.o, s * .105, .12, .06, .024, .085, .055, 2); else m.add(new THREE.ConeGeometry(.045, .12, 10), P.o, s * .07, .235, .06, -.15, 0, -s * .25); });
    this.r = pivo(c, 0, .09, -.31); por(this.r, m => { m.tp('pele').tubo(P.c, [[0, 0, 0], [0, .1, -.08], [0, .22, -.09], [0, .3, -.03]], .026, 7); m.bola(P.b, 0, .3, -.03, .03, .035, .03, 2); });
    this.p = [[-1, .2], [1, .2], [-1, -.22], [1, -.22]].map(([s, z]) => { const a = pivo(c, s * .075, -.04, z); por(a, m => { m.tp('pele'); m.cil(P.c, 0, -.1, 0, .034, .2, .046); }); const j = pivo(a, 0, -.2, 0); por(j, m => { m.tp('pele'); m.cil(P.c, 0, -.075, 0, .027, .15, .033); m.bola(P.b, 0, -.155, .02, .035, .024, .05, 2); }); return { a, j }; }); this.t = n * 2;
  }
  corre(dt, v, late) { this.t += dt * (3 + v * 1.55); const t = this.t, f = min(1, v / 6), [a, b, c, d] = this.p; [[a, 0, 1], [b, .5, 1], [c, PI, -1], [d, PI + .5, -1]].forEach(([p, q, s]) => { const w = sin(t + q); p.a.rotation.x = w * (.25 + f * .75); p.j.rotation.x = Math.max(0, cos(t + q)) * f * 1.1; }); this.c.position.y = .42 + Math.abs(sin(t)) * .07 * f; this.c.rotation.x = sin(t + .6) * .13 * f; this.k.rotation.x = -.12 - sin(t + .6) * .1 * f + (late ? -.3 : 0); this.r.rotation.z = sin(t * 1.7) * .5; }
}
