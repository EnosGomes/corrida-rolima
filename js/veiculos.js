/* VEÍCULOS de rua dos anos 90, inventados para o jogo: sem marca, sem logotipo.
   Frente para +z, base em y = 0. m é um Molde. */
import * as THREE from 'three';
const PI = Math.PI, VIDRO = '#2c4351', CROMO = '#d9d5cc', BORRACHA = '#26211f';
/* corta um perfil visto de lado (z, y) e dá largura a ele, com quina arredondada */
function perfil(pts, larg, quina = .07, curva = 5) {
  const s = new THREE.Shape(); pts.forEach((p, i) => { if (!i) s.moveTo(p[0], p[1]); else if (p.length === 4) s.quadraticCurveTo(p[0], p[1], p[2], p[3]); else s.lineTo(p[0], p[1]); }); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: larg - quina * 2, bevelEnabled: true, bevelThickness: quina, bevelSize: quina * .7, bevelSegments: 3, curveSegments: curva }); g.translate(0, 0, -(larg - quina * 2) / 2); g.rotateY(-PI / 2); return g;
}
function rodas(m, eixos, x, r, calota = CROMO) {
  for (const z of eixos) for (const s of [-1, 1]) { m.tp('liso'); m.cil(BORRACHA, s * x, r, z, r, .19, r, 0, PI / 2, 22); m.add(new THREE.TorusGeometry(r * .82, r * .2, 8, 22), '#1b1716', s * x, r, z, 0, PI / 2); m.tp('cromo'); m.cil(calota, s * (x + .09), r, z, r * .58, .04, r * .5, 0, PI / 2, 18); m.bola(calota, s * (x + .11), r, z, .03, r * .2, r * .2, 2); }
}
const placa = (m, y, z, s) => { m.tp('lata').caixa('#ffd447', 0, y, z, .42, .14, .02); m.tp('liso'); for (let i = 0; i < 6; i++) m.caixa('#2a2430', -.15 + i * .06, y, z + s * .012, .035, .075, .01); };

/* carro quadrado: duas portas, tudo em linha reta, para-choque preto */
export function quadrado(m, { cor }) {
  m.tp('lata').add(perfil([[-1.9, .34], [1.86, .34], [1.9, .6], [1.86, .78], [.95, .88], [-1.86, .9], [-1.92, .62]], 1.56), cor, 0, 0, 0);
  m.add(perfil([[-1.74, .88], [.92, .86], [.34, 1.34], [-1.3, 1.36]], 1.36, .08), cor, 0, 0, 0);
  m.tp('vidro'); for (const s of [-1, 1]) { m.add(perfil([[-.42, .93], [.68, .92], [.28, 1.27], [-.42, 1.28]], .05, .01), VIDRO, s * .69, 0, 0); m.add(perfil([[-1.36, .94], [-.52, .93], [-.52, 1.28], [-1.12, 1.28]], .05, .01), VIDRO, s * .69, 0, 0); }
  m.caixa(VIDRO, 0, 1.1, .67, 1.2, .5, .03, 0, -.88); m.caixa(VIDRO, 0, 1.12, -1.55, 1.16, .4, .03, 0, .74);
  m.tp('liso'); m.caixa('#2b2a2e', 0, .46, 1.95, 1.62, .17, .14); m.caixa('#2b2a2e', 0, .46, -1.96, 1.62, .17, .14); m.caixa('#1d1c20', 0, .68, 1.9, 1.34, .2, .06); for (let i = 0; i < 4; i++) m.caixa('#4a4a50', 0, .61 + i * .045, 1.935, .74, .014, .02);
  for (const s of [-1, 1]) { m.caixa('#fff3d2', s * .54, .68, 1.935, .3, .17, .03); m.caixa('#f0932b', s * .745, .68, 1.915, .09, .17, .05); m.caixa('#c8322b', s * .58, .7, -1.955, .3, .16, .04); m.caixa('#f0932b', s * .78, .7, -1.94, .08, .16, .05); m.caixa('#2b2a2e', s * .82, .98, .62, .1, .12, .06); m.caixa('#2b2a2e', s * .79, .6, 0, .02, .05, 3.3); m.caixa('#1d1c20', s * .795, .8, -.3, .02, .03, .15); }
  m.tp('cromo').cil('#b9bcc0', .5, 1.6, .5, .006, .7, .004, -.5, 0, 5); placa(m, .46, 2.03, 1); placa(m, .5, -2.04, -1); rodas(m, [1.2, -1.2], .7, .29);
}
/* carro redondinho: dois tons, três volumes arredondados e muito cromado */
export function redondo(m, { cor }) {
  const creme = '#f6ecd6'; m.tp('lata').add(perfil([[-1.7, .36], [1.62, .36], [1.78, .52], [1.72, .8, 1.3, .84], [.72, .88], [-.98, .9], [-1.66, .88, -1.76, .56]], 1.4, .16, 8), cor, 0, 0, 0);
  m.add(perfil([[-1.12, .86], [.8, .86], [.62, 1.42, -.1, 1.47], [-.92, 1.45, -1.12, .86]], 1.2, .17, 9), creme, 0, 0, 0);
  m.tp('vidro'); for (const s of [-1, 1]) { m.add(perfil([[-.1, .95], [.58, .95], [.4, 1.28, -.1, 1.32]], .05, .02, 7), VIDRO, s * .605, 0, 0); m.add(perfil([[-.84, .95], [-.2, .95], [-.2, 1.32], [-.72, 1.3, -.84, .95]], .05, .02, 7), VIDRO, s * .605, 0, 0); }
  m.add(new THREE.SphereGeometry(1, 20, 12), VIDRO, 0, 1.12, .5, 0, 0, 0, .52, .24, .2); m.add(new THREE.SphereGeometry(1, 20, 12), VIDRO, 0, 1.14, -.83, 0, 0, 0, .46, .2, .2);
  m.tp('cromo'); for (const z of [1.83, -1.82]) { m.add(new THREE.CapsuleGeometry(.055, 1.25, 5, 10), CROMO, 0, .44, z, 0, 0, PI / 2); for (const s of [-1, 1]) m.bola(CROMO, s * .38, .5, z, .05, .1, .05, 2); }
  for (const s of [-1, 1]) { m.add(new THREE.TorusGeometry(.125, .022, 8, 22), CROMO, s * .5, .7, 1.67); m.tp('liso').bola('#fff3d2', s * .5, .7, 1.65, .12, .12, .06, 2); m.cil('#c8322b', s * .52, .68, -1.68, .065, .06, .05, -PI / 2, 0, 14); m.tp('cromo'); m.caixa(CROMO, s * .705, .74, -.1, .015, .025, 2.7); m.bola(CROMO, s * .76, 1, .52, .05, .055, .035, 2); }
  for (let i = 0; i < 5; i++) m.caixa(CROMO, 0, .54 + i * .045, 1.765 - i * .008, .5 - i * .05, .016, .03); placa(m, .36, 1.88, 1); placa(m, .36, -1.88, -1); rodas(m, [1.06, -1.06], .62, .28, '#f1ede4');
}
/* ônibus velho de bairro, de motor na frente e faixa pintada */
export function onibus(m, { cor = '#d8352a' } = {}) {
  const creme = '#f4e6c4'; m.tp('lata').add(perfil([[-4.5, .5], [4.35, .5], [4.52, .9], [4.4, 2.5, 4, 2.86], [-4.1, 2.88], [-4.56, 2.7, -4.55, 2.2]], 2.4, .2, 7), creme, 0, 0, 0);
  m.tp('liso'); for (const s of [-1, 1]) { m.caixa(cor, s * 1.205, 1.05, 0, .02, .42, 8.7); m.caixa('#1f5f8f', s * 1.206, .74, 0, .02, .1, 8.7); } m.caixa(cor, 0, 1.05, 4.5, 2.1, .42, .05, 0, -.03);
  m.tp('vidro'); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { if (s < 0 && (i === 0 || i === 7)) continue; m.caixa(VIDRO, s * 1.2, 1.93, -3.7 + i * 1.02, .05, .74, .84); }
  for (const s of [-1, 1]) m.caixa(VIDRO, s * .56, 1.9, 4.42, 1.02, .86, .05, 0, -.12); m.caixa(VIDRO, 0, 2, -4.56, 1.7, .6, .04); for (const z of [-3.7, 3.44]) m.caixa('#33505e', -1.21, 1.5, z, .04, 1.75, .8);
  m.tp('cromo'); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) m.caixa(CROMO, s * 1.215, 1.93, -3.19 + i * 1.02, .04, .78, .05); m.caixa(CROMO, 0, .48, 4.6, 2.36, .2, .12); m.caixa(CROMO, 0, .48, -4.62, 2.36, .2, .12);
  for (const s of [-1, 1]) { m.add(new THREE.TorusGeometry(.15, .025, 8, 20), CROMO, s * .88, .98, 4.56); m.tp('liso').bola('#fff3d2', s * .88, .98, 4.54, .14, .14, .06, 2); m.cil('#c8322b', s * .96, .95, -4.58, .1, .06, .08, -PI / 2, 0, 16); m.tp('cromo').tubo('#b9bcc0', [[s * 1.1, 2.3, 4.3], [s * 1.45, 2.35, 4.6], [s * 1.45, 1.95, 4.62]], .018); m.tp('liso').caixa('#2b2a2e', s * 1.45, 1.8, 4.62, .16, .34, .05); m.tp('cromo'); }
  m.tp('liso'); m.caixa('#1c1a20', 0, 2.55, 4.33, 1.7, .32, .1, 0, -.2); for (let i = 0; i < 6; i++) m.caixa('#2b2a2e', 0, .68 + i * .05, 4.585, 1, .022, .03); placa(m, .3, 4.62, 1); placa(m, .72, -4.6, -1);
  m.tp('lata'); m.caixa('#e6d8b4', 0, 2.93, 0, 1.9, .08, 7.6); for (const z of [-2, 1.4]) m.caixa('#d9cba6', 0, 3, z, .9, .12, .9); rodas(m, [2.95, -2.6], 1.06, .47, '#e8e2d4');
}
