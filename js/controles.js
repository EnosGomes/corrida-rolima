/* CONTROLES: teclado, controle e toque viram a mesma entrada { x, deita, freia, empurra }.
   Os nomes da ajuda na tela saem daqui, para nunca ficarem diferentes do botão de verdade. */
const teclas = new Set(), { abs, max, min } = Math; export const toque = { x: 0, deita: false, freia: false, empurra: false };
const TEC = { esq: ['KeyA', 'ArrowLeft'], dir: ['KeyD', 'ArrowRight'], deita: ['KeyW', 'ArrowUp'], freia: ['KeyS', 'ArrowDown'], empurra: ['Space', 'Enter'], camera: ['KeyV'], pausa: ['Escape', 'KeyP'] };
const USA = new Set(Object.values(TEC).flat().filter(k => k !== 'Escape')); let ultimo = 'teclado'; const bordas = {};
export function liga(jogando, acao) {
  addEventListener('keydown', e => { if (!jogando()) { return; } if (USA.has(e.code)) e.preventDefault(); if (!e.repeat) { ultimo = 'teclado'; if (TEC.camera.includes(e.code)) acao('camera'); if (TEC.pausa.includes(e.code)) { e.preventDefault(); acao('pausa'); } } teclas.add(e.code); });
  addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => solta());
  addEventListener('gamepaddisconnected', () => { if (ultimo === 'controle') acao('caiu'); });
}
export function solta() { teclas.clear(); Object.assign(toque, { x: 0, deita: false, freia: false, empurra: false }); }
export const pads = () => { try { return [...(navigator.getGamepads?.() || [])].filter(g => g?.connected); } catch { return []; } };
const v = (g, i) => { const b = g.buttons[i]; return b ? max(b.value || 0, b.pressed ? 1 : 0) : 0; }, tem = l => l.some(k => teclas.has(k));
const marca = g => /045e|xbox|xinput/i.test(g.id) ? 'xbox' : /054c|playstation|dualshock|dualsense|wireless controller/i.test(g.id) ? 'ps' : /057e|nintendo|switch|joy-?con|pro controller/i.test(g.id) ? 'nin' : 'gen';
const NOME = { xbox: ['A', 'RT', 'LT', 'RB', 'Menu'], ps: ['✕', 'R2', 'L2', 'R1', 'Options'], nin: ['B', 'ZR', 'ZL', 'R', '+'], gen: ['1', 'R2', 'L2', 'R1', 'Start'] };
export function le(acao) {
  let x = (tem(TEC.dir) ? 1 : 0) - (tem(TEC.esq) ? 1 : 0) + toque.x, deita = tem(TEC.deita) || toque.deita, freia = tem(TEC.freia) || toque.freia, empurra = tem(TEC.empurra) || toque.empurra;
  for (const g of pads()) { let a = g.axes[0] || 0; a = abs(a) < .16 ? 0 : (a - Math.sign(a) * .16) / .84; a += v(g, 15) - v(g, 14); const d = v(g, 7) > .3, f = v(g, 6) > .3, e = v(g, 0) > .5; if (a || d || f || e) ultimo = 'controle'; x += Math.sign(a) * Math.pow(min(1, abs(a)), 1.25); deita ||= d; freia ||= f; empurra ||= e;
    for (const [i, n] of [[5, 'camera'], [9, 'pausa'], [0, 'ok'], [1, 'volta'], [12, 'cima'], [13, 'baixo'], [14, 'esq'], [15, 'dir']]) { const k = g.index + n, on = v(g, i) > .5 || n === 'cima' && g.axes[1] < -.6 || n === 'baixo' && g.axes[1] > .6; if (on && !bordas[k]) acao(n); bordas[k] = on; } }
  if (toque.x || toque.deita || toque.freia || toque.empurra) ultimo = 'toque'; return { x: max(-1, min(1, x)), deita, freia, empurra };
}
export function legenda() { if (ultimo === 'controle') { const g = pads()[0]; if (g) { const n = NOME[marca(g)]; return { vira: 'Alavanca', deita: n[1], freia: n[2], empurra: n[0], camera: n[3], pausa: n[4] }; } } return { vira: 'A D', deita: 'W', freia: 'S', empurra: 'Espaço', camera: 'V', pausa: 'Esc' }; }
export function treme(ms, f = .6) { if (ultimo === 'controle') for (const g of pads()) try { g.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f })?.catch?.(() => {}); } catch {} else if (ultimo === 'toque') try { navigator.vibrate?.(ms * f); } catch {} }
export function ehMovel(ua = navigator.userAgent, n = navigator.maxTouchPoints, grosso = matchMedia('(pointer: coarse)').matches) { if (/TV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|Xbox|PlayStation/i.test(ua)) return false; if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true; if (/Macintosh/.test(ua) && n > 1) return true; return grosso && n > 0; }
