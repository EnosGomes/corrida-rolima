/* PISTA: a ladeira é uma linha no espaço. Todo lugar dela tem dois números:
     s = metros andados desde o começo;  d = metros para o lado (positivo é a direita de quem desce).
   Aqui não tem desenho: as regras, os bots e o cenário usam a mesma conta. */

/* trechos: [comprimento, raio da curva (0 reta, + direita, - esquerda), descida] */
function caixas(s, ...ds) { return ds.map(d => ['caixa', s, d]); }
export const LADEIRA = {
  id: 'ladeira', nome: 'Ladeira do bairro', nivel: 'Fácil', frase: '606 metros, curvas largas', vmax: 14.2, fim: 606, linha: 15, rua: 4.5, calcada: 5.95, alto: .15,
  trechos: [[24, 0, .045], [60, 0, .1], [34, 34, .1], [40, 0, .11], [52, -30, .1], [50, 0, .12], [30, 24, .1], [26, -24, .1], [70, 0, .1], [44, 30, .095], [60, 0, .125], [36, -26, .1], [80, 0, .085], [62, 0, .012]],
  /* tipo, s, d, opções. Ver TAM para o tamanho de cada um */
  coisas: [
    ['quadrado', 47, 3.5, { cor: '#c23b2e' }], ['redondo', 62, -3.5, { cor: '#6fb3c9' }], ['cone', 74, .9], ['cone', 76, -1.1],
    ['buraco', 98, 1.9], ['redondo', 108, -3.5, { cor: '#e9dcb8' }], ['poca', 132, -1.4], ['cone', 141, 2.2], ['quadrado', 150, 3.5, { cor: '#e8e3d6' }],
    ['buraco', 176, -1.6], ['cone', 190, 1.4], ['poca', 203, 2],
    ['rampa', 226, 0], ['poca', 231, .2], ['redondo', 243, 3.5, { cor: '#d9a13a' }], ['quadrado', 249, -3.5, { cor: '#3c5f8f' }],
    ['cone', 268, 1.9], ['buraco', 286, -1.5], ['cone', 301, -1.8],
    ['lombada', 330, 0], ['quadrado', 341, 3.5, { cor: '#8a8f6a' }], ['buraco', 352, .4], ['redondo', 366, -3.5, { cor: '#b9473a' }], ['cone', 374, 1.6], ['cone', 375, 2.5],
    ['poca', 398, -1.2], ['buraco', 418, 1.8],
    ['quadrado', 446, -3.5, { cor: '#d8c49a' }], ['cone', 455, .3], ['redondo', 463, 3.5, { cor: '#7d9b5d' }], ['rampa', 474, -1.6], ['buraco', 479, 1.3],
    ['poca', 505, 1.3], ['cone', 520, -1.6],
    ['lombada', 540, 0], ['redondo', 552, 3.5, { cor: '#5b87b5' }], ['cone', 560, -1], ['cone', 561, .8], ['quadrado', 576, -3.5, { cor: '#a33a3a' }],
    ...caixas(86, -2.2, 0, 2.2), ...caixas(214, -2.4, 2.4), ...caixas(312, -2, 0, 2), ...caixas(436, -1.8, 1.8), ...caixas(530, -2, 2)
  ],
  faixa: 'HOJE TEM ROLIMÃ', setas: [[74, 1], [150, -1], [262, 1], [402, 1], [506, -1]], amarelinha: [[122, -6.1], [322, 6.1]], bolas: [[88, 93, -6.5], [402, 407, -6.5]], pipas: [[120, 26], [330, -30], [470, 28], [610, -26]],
  calcadas: [['orelhao', 38, -6.75], ['orelhao', 212, 6.75], ['orelhao', 392, -6.75], ['orelhao', 588, 6.75], ['cadeira0', 56, 6.9], ['cadeira1', 58.2, 6.9], ['cadeira0', 262, -6.9], ['cadeira1', 436, -6.9], ['cadeira0', 438, -6.9], ['cadeira1', 592, 6.9], ['bici', 95, -6.9], ['bici', 300, 6.9], ['bici', 512, -6.9], ['geladinho', 166, -6.65], ['geladinho', 598, -6.6], ['caixotes', 186, 6.9], ['caixotes', 360, 6.9], ['caixotes', 530, 6.9]],
  gente: [[2, 21, -6.4, 'torce'], [6, 88, -6.5, 'bola', 0], [8, 93, -6.5, 'bola', 1], [7, 122, -6.1, 'pula', 0], [9, 204, 6.5, 'torce'], [5, 322, 6.1, 'pula', 0], [10, 173, -6.5, 'torce', null, 1], [6, 296, -6.5, 'torce', null, 1], [9, 402, -6.5, 'bola', 0, 1], [2, 407, -6.5, 'bola', 1, 1], [8, 486, 6.5, 'torce', null, 1], [5, 603, -6.4, 'torce'], [10, 604.5, 6.4, 'torce'], [7, 606.5, -6.4, 'torce'], [8, 608, 6.4, 'torce']]
};
/* PRAÇA GONÇALVES DIAS: inspirada no Largo dos Amores, em São Luís do Maranhão, aumentada para o jogo.
   Começa no alto, ao lado da praça, e desce até a Beira-Mar. vazios: onde não há casa (lado, começo, fim, o que tem) */
export const GONCALVES = {
  id: 'goncalves', nome: 'Praça Gonçalves Dias', nivel: 'Média', frase: '932 metros, até 60 km/h', vmax: 16.72, fim: 932, linha: 15, rua: 4.5, calcada: 5.95, alto: .15, praca: [4, 104], mar: true, sobrados: true,
  trechos: [[30, 0, .045], [80, 0, .055], [54, 34, .075], [60, 0, .105], [40, -32, .11], [90, 0, .16], [44, -30, .12], [50, 0, .145], [40, 28, .11], [30, -26, .11], [120, 0, .175], [50, 36, .125], [110, 0, .16], [44, -34, .1], [90, 0, .105], [76, 0, .006]],
  pedra: [[-60, 172]], vazios: [[1, -40, 128, 'praca'], [1, 128, 196, 'mirante'], [-1, 52, 78, 'igreja'], [-1, 905, 1100, 'mar'], [1, 940, 1100, 'mar']],
  caes: [372, 640],
  coisas: [
    ['cone', 48, 1.6], ['cone', 50, -1.4], ...caixas(64, -2, 0, 2), ['redondo', 84, -3.5, { cor: '#6fb3c9' }], ['poca', 98, .8], ['cone', 122, -1.4], ['cone', 130, -2.2], ['buraco', 146, 1.4],
    ['quadrado', 172, -3.5, { cor: '#e8e3d6' }], ['cone', 180, .9], ['rampa', 196, 1.4], ...caixas(210, -2, 2), ['redondo', 222, 3.5, { cor: '#b9473a' }], ['poca', 240, -1.4], ['buraco', 250, 1.2],
    ...caixas(272, -2.2, 0, 2.2), ['quadrado', 288, 3.5, { cor: '#3c5f8f' }], ['cone', 300, -1.2], ['rampa', 318, 0, { grande: 1 }], ['redondo', 346, -3.5, { cor: '#e9dcb8' }], ['buraco', 352, 1.6],
    ...caixas(364, -2, 2), ['cone', 384, -1.8], ['lombada', 408, 0], ['quadrado', 424, 3.5, { cor: '#c23b2e' }], ['poca', 436, -1.2], ...caixas(446, -1.6, 1.6), ['buraco', 462, -1.4], ['cone', 478, 1.4], ['redondo', 498, -3.5, { cor: '#7d9b5d' }], ['poca', 508, 1.4],
    ...caixas(530, -2.4, 0, 2.4), ['quadrado', 548, 3.5, { cor: '#d8c49a' }], ['buraco', 560, -1.5], ['rampa', 582, -.8, { grande: 1 }], ['cone', 606, 1.6], ['redondo', 622, -3.5, { cor: '#5b87b5' }], ['cone', 636, 1.2],
    ...caixas(652, -2, 2), ['buraco', 668, 1.2], ['poca', 682, -1.4], ['lombada', 704, 0], ['quadrado', 718, -3.5, { cor: '#8a8f6a' }], ['cone', 728, 1.6], ['cone', 730, 2.5], ['rampa', 748, 1.2], ...caixas(766, -2, 0), ['redondo', 778, 3.5, { cor: '#d9a13a' }],
    ['buraco', 794, -1.2], ['cone', 812, 1.6], ['cone', 836, -1.6], ...caixas(846, -1.8, 1.8), ['rampa', 868, 0, { grande: 1 }], ['quadrado', 890, 3.5, { cor: '#a33a3a' }], ['poca', 898, -1.2], ['cone', 912, -.6], ['cone', 913, 1.4]
  ],
  faixa: 'LARGO DOS AMORES', setas: [[96, 1], [212, -1], [344, -1], [438, 1], [480, -1], [632, 1], [800, -1]], amarelinha: [[262, -6.1], [700, 6.1]], bolas: [[402, 407, -6.5], [742, 747, 6.5]], pipas: [[60, 40], [330, 30], [560, -28], [780, 26], [930, -26]],
  calcadas: [['orelhao', 44, -6.75], ['orelhao', 280, 6.75], ['orelhao', 566, -6.75], ['orelhao', 880, 6.75], ['geladinho', 26, 6.7], ['geladinho', 700, -6.65], ['geladinho', 926, 6.6], ['cadeira0', 236, -6.9], ['cadeira1', 238, -6.9], ['cadeira0', 610, 6.9], ['bici', 330, -6.9], ['bici', 850, 6.9], ['caixotes', 470, 6.9], ['caixotes', 790, -6.9]],
  gente: [[2, 22, -6.4, 'torce'], [8, 24, 6.6, 'torce'], [6, 402, -6.5, 'bola', 0], [9, 407, -6.5, 'bola', 1], [7, 262, -6.1, 'pula', 0], [5, 152, -6.5, 'torce'], [10, 320, 6.5, 'torce'], [8, 586, 6.5, 'torce'], [5, 700, 6.1, 'pula', 0, 1], [9, 742, 6.5, 'bola', 0, 1], [2, 747, 6.5, 'bola', 1, 1], [6, 866, -6.5, 'torce'], [7, 929, -6.4, 'torce'], [10, 930.5, 6.4, 'torce'], [5, 932.5, -6.4, 'torce'], [8, 934, 6.4, 'torce']]
};
export const LADEIRAS = [LADEIRA, GONCALVES];
/* meio comprimento, meia largura */
export const TAM = { quadrado: [1.95, .82], redondo: [1.75, .76], cone: [.17, .17], buraco: [.42, .5], poca: [1.3, .95], lombada: [.42, 4.5], rampa: [1.1, .85], poste: [.14, .14], caixa: [.34, .4] };
const DUROS = new Set(['quadrado', 'redondo', 'poste']);

export class Pista {
  constructor(def) {
    Object.assign(this, def); let x = 0, z = 0, y = 0, h = 0; const K = [], I = [];
    for (const [l, r, i] of def.trechos) for (let n = 0; n < l; n++) { K.push(r ? 1 / r : 0); I.push(i); }
    const media = (a, n) => a.map((_, i) => { let t = 0; for (let j = -n; j <= n; j++) t += a[Math.max(0, Math.min(a.length - 1, i + j))]; return t / (2 * n + 1); });
    const k = media(K, 6), inc = media(I, 9); this.p = []; this.total = K.length - 1;
    for (let i = 0; i < K.length; i++) { this.p.push({ x, y, z, h, k: k[i], i: inc[i] }); const m = h - k[i] / 2; x += Math.sin(m); z += Math.cos(m); y -= inc[i]; h -= k[i]; }
    this.obj = def.coisas.map(([tipo, s, d, op], id) => ({ id, tipo, s, d, hs: TAM[tipo][0] * (op?.grande ? 1.35 : 1), hw: TAM[tipo][1] * (op?.grande ? 1.2 : 1), alt: tipo === 'rampa' ? op?.grande ? .62 : .42 : 0, duro: DUROS.has(tipo), ...op }));
    /* postes na calçada: um de cada vez, longe das curvas fechadas */
    for (let s = 30, l = 1; s < def.fim + 30; s += 34, l = 1) this.obj.push({ id: this.obj.length, tipo: 'poste', s, d: l * 5.05, hs: .14, hw: .14, duro: true });
    this.obj.sort((a, b) => a.s - b.s);
  }
  em(s, o = {}) { s = Math.max(0, Math.min(this.total - .001, s)); const i = s | 0, f = s - i, a = this.p[i], b = this.p[i + 1]; for (const n of ['x', 'y', 'z', 'h', 'k', 'i']) o[n] = a[n] + (b[n] - a[n]) * f; return o; }
  /* lugar no mundo. A direita de quem desce é (-cos h, sen h) */
  ponto(s, d, o = {}) { this.em(s, o); o.x -= Math.cos(o.h) * d; o.z += Math.sin(o.h) * d; return o; }
  emPedra(s) { return !!this.pedra?.some(([a, b]) => s >= a && s < b); }
  vazio(l, s) { return this.vazios?.find(v => v[0] === l && s >= v[1] && s < v[2])?.[3]; }
  chao(d) { return Math.abs(d) > this.rua ? this.alto : 0; }
}
