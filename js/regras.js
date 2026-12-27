/* REGRAS: como o carrinho anda, vira, derrapa, pula e cai. Sem desenho e sem som.
   Roda sempre em passos de 1/60 de segundo, igual para pessoa e para bot.
   entrada: { x: -1 a 1 (direita é positivo), deita, freia, empurra } */
export const PASSO = 1 / 60;
/* o que a pessoa pode regular na etapa de teste. 1 = padrão */
export const AJUSTE = { vel: 1, curva: 1, solta: 1, ajuda: 1 };
const { abs, min, max, sin, cos, hypot, sign, PI, exp } = Math, lim = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
/* resistência do vento: sentado o corpo segura o carrinho, deitado o vento passa por cima */
const ARSENTADO = .024, ARDEITADO = .0082;
const LARGO = .3, COMPRIDO = .55, G = 17;

export function novoCarrinho(pista, d = 0) {
  return { pista, s: 3.2, d, y: 0, vy: 0, v: 0, ang: 0, rumo: 0, st: 0, deita: 0, freio: 0, bal: 0, fase: 'espera', t: 0, tempo: 0, der: 0, tDer: 0, turbo: 0, molha: 0, prot: 0,
    sujo: 0, tombos: 0, triz: 0, vmax: 0, melhorDer: 0, ultimo: -1, ritmo: 0, empurroes: 0, passou: new Set(), bateu: new Set(), derrubou: new Set(), rol: 0, vrol: 0, voo: null, salto: 0, ar: 0, saltos: 0, item: null, escudo: 0, caes: null, susto: 0, ev: [], ant: { s: 3.2, d, y: 0, ang: 0 }, lado: 0 };
}
const avisa = (p, t, x = {}) => p.ev.push({ t, s: p.s, d: p.d, v: p.v, ...x });

/* ritmo dos passos na largada: 0 = pé no chão, hora certa de empurrar */
export const PASSADA = .42;
export const errou = p => { const f = (p.ritmo / PASSADA) % 1; return min(f, 1 - f) * 2; };

export function tomba(p, porque) {
  if (p.fase !== 'corre' || p.prot > 0) return false;
  if (p.escudo > 0) { p.escudo = 0; p.prot = 1; p.v *= .8; p.bal = 0; p.rol = p.vrol = 0; avisa(p, 'defendeu'); return false; }
  p.fase = 'caido'; p.t = 0; p.volta = porque === 'batida' ? -.45 : 1; p.tombos++; p.sujo = min(1, p.sujo + .28); p.bal = 0; p.der = 0; p.tDer = 0; p.turbo = 0; p.voo = null; p.rol = p.vrol = 0; p.vy = 2.4 + p.v * .12; p.giro = sign(p.rumo || p.st || 1); avisa(p, 'tombo', { porque }); return true;
}

export function passo(p, e, dt = PASSO) {
  const P = p.pista, a = p.ant; a.s = p.s; a.d = p.d; a.y = p.y; a.ang = p.ang; p.t += dt; const x = lim(+e.x || 0, -1, 1);
  if (p.fase === 'espera') return;
  if (p.fase === 'empurra') { p.tempo += dt; return empurra(p, e, x, dt); }
  if (p.fase === 'caido') { p.tempo += dt; cachorros(p, dt); return caido(p, dt); }
  if (p.fase === 'corre') p.tempo += dt;
  const fim = p.fase === 'chegou', q = P.em(p.s), A = AJUSTE, ar = p.y > .03 && !p.sobe, deita = !fim && e.deita && !e.freia, freia = fim ? p.t > .5 : !!e.freia;
  p.sobe = 0; p.prot = max(0, p.prot - dt); p.molha = max(0, p.molha - dt); p.deita += ((deita ? 1 : 0) - p.deita) * min(1, dt * 7); p.freio += ((freia && !p.der ? 1 : 0) - p.freio) * min(1, dt * 12);
  const quer = fim ? lim((-p.d * .12 - p.ang) * 2, -1, 1) : x, vai = dt * (quer * p.st < 0 || !quer ? 10 : 6.5); p.st += lim(quer - p.st, -vai, vai);
  /* ---- velocidade ---- */
  const naCalcada = abs(p.d) > P.rua, vk = A.vel; let ac = 0;
  if (!ar) {
    ac = G * q.i * vk - .32 - mix(ARSENTADO, ARDEITADO, p.deita) / (vk * vk) * p.v * p.v; if (P.emPedra(p.s)) ac -= .25;
    if (naCalcada) ac -= .9 + p.v * .16; if (p.molha > 0) ac -= .5;
    if (p.der) ac -= .5 + 2.2 * (p.ang - p.rumo) ** 2; else if (freia) ac -= 7.2; else ac -= abs(p.st) * p.v * .035;
    if (p.turbo > 0) { p.turbo -= dt; ac += 4.2 * vk; }
  }
  p.v = min(P.vmax * vk, max(freia || fim ? 0 : 2.2, p.v + ac * dt)); p.vmax = max(p.vmax, p.v);
  /* ---- derrapagem: frear virando ---- */
  if (!p.der && freia && !fim && !ar && abs(p.st) > .35 && p.v > 6.2) { p.der = sign(p.st); p.tDer = 0; avisa(p, 'derrapa'); }
  if (p.der && (!freia || p.v < 4.6 || ar)) { if (!ar && p.tDer > .45) { p.turbo = min(1.35, p.tDer * .75); avisa(p, 'turbo', { forca: p.turbo / 1.35 }); } p.melhorDer = max(p.melhorDer, p.tDer); p.der = 0; p.tDer = 0; }
  /* ---- para onde aponta e para onde anda ---- */
  const larg = 1 - p.d * q.k, ds = p.v * cos(p.rumo) / max(.25, larg), roda = q.k * ds * (1 - .5 * min(1.6, A.ajuda)); let w = 0;
  if (ar) w = p.st * .35;
  else if (p.der) { p.tDer += dt; w = lim(p.der * .5 + p.st * .62, -1.15, 1.15) * min(1.3, 12.5 / p.v) * A.curva; }
  else w = p.st * min(mix(1.05, .64, p.deita), mix(10.8, 7.2, p.deita) / max(1, p.v)) * min(1, p.v / 3.5) * A.curva;
  p.ang += (w - roda) * dt; p.rumo -= roda * dt; if (!p.der && !ar) p.ang -= p.ang * min(1, dt * 1.5 * A.ajuda * (1 - abs(p.st)));
  p.ang = lim(p.ang, -1.15, 1.15); const pega = ar ? .2 : p.der ? 1.9 / A.solta : p.molha > 0 ? 2.2 : 8; p.rumo += (p.ang - p.rumo) * min(1, dt * pega);
  const antesD = p.d, antesS = p.s; p.s += ds * dt; p.d += p.v * sin(p.rumo) * dt;
  /* ---- equilíbrio: chegou em 1, caiu ---- */
  const solto = abs(p.ang - p.rumo); let b = -.5; if (!ar && !fim) { if (p.deita > .6 && abs(p.st) > .75 && p.v > 10.5) b = .7; if (p.der) b = p.tDer > 1.9 ? .55 : solto > .74 ? .8 : -.15; } p.bal = max(0, p.bal + b * dt);
  /* ---- altura: lombada, rampa e buraco fazem pular ---- */
  const chao = P.chao(p.d) - P.chao(antesD); if (chao > 0 && !ar) { const f = abs(p.v * sin(p.rumo)); p.vy = .9; p.bal += .1 + f * .07; p.v *= .95; avisa(p, 'guia'); } else if (chao < 0) p.y = max(p.y, .12);
  if (p.y > 0 || p.vy > 0) { p.vy -= 12.5 * dt; p.y += p.vy * dt;
    if (ar) { p.vrol += p.st * 6.5 * dt; p.rol += p.vrol * dt; if (p.voo) { p.voo.t += dt; p.voo.m += p.v * dt; } }
    if (p.y <= 0) { const f = -p.vy, torto = abs(p.rol); p.y = 0; p.vy = 0; const w = p.voo; p.voo = null; if (torto > .72 && !fim && tomba(p, 'torto')) return; if (torto > .14) p.bal += (torto - .1) * .9; p.vrol = 0;
      if (w && w.t > .33) { p.saltos++; p.salto = max(p.salto, w.m); p.ar = max(p.ar, w.t); avisa(p, 'salto', { m: w.m, seg: w.t }); }
      if (f > 1.6) { p.bal += f * .05 + (solto > .3 ? .25 : 0) + (p.deita > .6 ? .1 : 0); avisa(p, 'caiu', { f }); } } }
  if (!ar && !p.sobe) p.rol -= p.rol * min(1, dt * 11);
  /* ---- muro ---- */
  if (abs(p.d) > P.calcada) { const f = abs(p.v * sin(p.rumo)); p.d = sign(p.d) * P.calcada; if (f > 3.6 && !fim && tomba(p, 'muro')) return; p.rumo *= -.35; p.ang = p.rumo; if (f > .5) { p.v *= .9; p.bal += .08 + f * .08; avisa(p, 'raspa', { f }); } p.der = 0; p.tDer = 0; }
  p.susto = max(0, p.susto - dt); p.escudo = max(0, p.escudo - dt); cachorros(p, dt); if (!fim) { vaiBater(p); if (e.empurra && !p.seguraE && p.t > .25) usa(p); p.seguraE = !!e.empurra; coisas(p, antesS, antesD); } if (p.fase !== 'corre' && !fim) return;
  if (p.bal >= 1) { if (!tomba(p, 'balanco')) p.bal = .6; }
  if (p.fase === 'corre' && p.s >= P.fim) { p.fase = 'chegou'; p.t = 0; p.der = 0; avisa(p, 'chegou', { tempo: p.tempo }); }
}

function coisas(p, as, ad) {
  for (const o of p.pista.obj) {
    if (o.s > p.s + 4) break; if (o.s < p.s - 4) continue; const ds = p.s - o.s, dd = p.d - o.d, dentro = abs(ds) < o.hs + COMPRIDO && abs(dd) < o.hw + LARGO, baixo = p.y < .12;
    /* por um triz: passou raspando e não encostou */
    if (as < o.s && p.s >= o.s && (o.duro || o.tipo === 'cone' || o.tipo === 'buraco') && !p.bateu.has(o.id) && !p.passou.has(o.id)) { p.passou.add(o.id); const folga = abs(dd) - o.hw - LARGO; if (folga > 0 && folga < .5 && p.v > 7.5 && p.prot <= 0 && o.tipo !== 'poste') { p.v += 1.1; p.triz++; avisa(p, 'triz', { lado: sign(o.d - p.d) }); } }
    if (o.tipo === 'rampa') { rampa(p, o, ds, dd); continue; }
    if (o.tipo === 'caixa') { if (!p.bateu.has(o.id) && baixo && dentro) { p.bateu.add(o.id); p.item = sorteia(p, o); avisa(p, 'pegou', { id: o.id, item: p.item }); } continue; }
    if (!dentro) continue;
    if (o.duro) { if (p.y > 1.2) continue; const frente = abs(as - o.s) >= o.hs + COMPRIDO - .02; p.bateu.add(o.id);
      if (frente) { if (p.v > 4.5 && p.prot <= 0) { if (tomba(p, 'batida')) { p.s = as; return; } p.d = o.d + sign(dd || 1) * (o.hw + LARGO + .04); p.rumo = p.ang = 0; continue; } p.s = min(p.s, o.s - o.hs - COMPRIDO); p.v = min(p.v, 1); p.d += sign(dd || 1) * .06; avisa(p, 'raspa', { f: 1 }); }
      else { const f = abs(p.v * sin(p.rumo)); p.d = o.d + sign(dd) * (o.hw + LARGO); if (sign(p.rumo) !== sign(dd)) { p.rumo *= -.3; p.ang = p.rumo; } p.v *= .96; p.bal += .06 + f * .06; p.der = 0; avisa(p, 'raspa', { f }); } continue; }
    if (o.tipo === 'lombada') { if (p.bateu.has(o.id) || p.y > .1) continue; p.bateu.add(o.id); p.vy = min(2.3, p.v * .19); if (p.deita > .6 && p.v > 10) p.bal += .3; avisa(p, 'lombada'); continue; }
    if (p.bateu.has(o.id) || !baixo) continue; p.bateu.add(o.id);
    if (o.tipo === 'cone') { p.derrubou.add(o.id); p.v *= .9; p.bal += .2; avisa(p, 'cone', { id: o.id }); }
    else if (o.tipo === 'buraco') { p.v *= .88; p.vy = 1.3; p.bal += p.deita > .6 ? .6 : .42; avisa(p, 'buraco'); }
    else if (o.tipo === 'poca') { p.molha = .9; p.sujo = min(1, p.sujo + .3); p.v *= .95; avisa(p, 'poca'); }
  }
}
/* Rampa: conta quanto do carrinho está em cima. Inteiro, voa reto. Com uma roda para fora, sobe torto e gira no ar:
   dá para salvar virando para o lado contrário. Só com uma beirada, escorrega da tábua. rol positivo = tomba para a direita */
const MEIO = .4;
function rampa(p, o, ds, dd) {
  if (abs(ds) >= o.hs + .05 || abs(dd) > o.hw + MEIO - .04 || p.bateu.has(o.id) || p.y > o.alt + .15) return; const t = (ds + o.hs) / (o.hs * 2), fora = lim((abs(dd) + MEIO - o.hw) / (MEIO * 2), 0, 1), lado = sign(dd) || 1;
  if (fora > .72 && t > .35) { p.bateu.add(o.id); p.bal += .25 + p.v * .022; p.vy = 1.2; p.vrol = lado * 1.4; p.rumo += lado * .12; avisa(p, 'beirada'); return; }
  p.rol = lado * fora * .62 * max(0, t); p.vy = 0; p.sobe = 1; p.y = max(.031, o.alt * max(0, t) * (1 - fora * .5));
  if (t >= .94) { p.bateu.add(o.id); p.sobe = 0; p.vy = min(o.grande ? 5.4 : 4.4, 1 + p.v * (o.grande ? .3 : .27)) * (1 - fora * .3); p.vrol = lado * fora * 2.5; p.voo = { t: 0, m: 0 }; avisa(p, 'rampa', { fora, lado, grande: !!o.grande }); }
}
/* itens: um por vez. O mesmo caixote dá sempre o mesmo item naquela corrida */
export const ITENS = { refri: 'Refri chacoalhado', panela: 'Tampa de panela', mola: 'Mola de colchão', osso: 'Osso' };
function sorteia(p, o) { const c = p.pista.caes, l = c && o.s > c[0] - 30 && o.s < c[1] - 60 ? ['osso', 'panela', 'osso', 'mola'] : ['refri', 'mola', 'panela', 'refri']; return l[(o.id * 7 + (p.sorte ||= 1 + Math.floor(Math.random() * 97))) % l.length]; }
function usa(p) {
  const i = p.item; if (!i) return; if (i === 'mola' && (p.y > .05 || p.sobe)) return; if (i === 'osso' && p.caes?.fase !== 'corre') { avisa(p, 'guardou'); return; } p.item = null;
  if (i === 'refri') p.turbo = 1.7; else if (i === 'panela') p.escudo = 9; else if (i === 'mola') { p.vy = 5; p.y = .05; p.vrol = 0; p.voo = { t: 0, m: 0 }; } else p.caes.fase = 'vai'; avisa(p, 'usou', { item: i });
}
/* três cachorros correm atrás, cruzam na frente e depois desistem. Ninguém se machuca: o cachorro sempre pula para o lado */
function cachorros(p, dt) {
  const c = p.pista.caes; if (!c) return; if (!p.caes) { if (p.fase !== 'corre' || p.s < c[0] || p.s > c[1]) return; p.caes = { fase: 'corre', t: 0, l: [0, 1, 2].map(i => ({ i, s: p.s - 5 - i * 2.2, d: [-4, 3.8, 0][i], v: p.v, toque: 0, pulo: 0 })) }; avisa(p, 'caes'); }
  const m = p.caes; m.t += dt; if (m.fase === 'corre' && (m.t > 12 || p.s > c[1])) { m.fase = 'vai'; avisa(p, 'desistiram'); } if (m.fase === 'vai') { m.fim = (m.fim || 0) + dt; if (m.fim > 6) m.fase = 'foi'; } if (m.fase === 'foi') return;
  for (const k of m.l) { k.toque = max(0, k.toque - dt); k.pulo = max(0, k.pulo - dt); const f = m.t * (.75 + k.i * .17) + k.i * 2.1; let qs, qd;
    if (m.fase === 'corre') { qs = p.s + [1.7, .9, 2.6][k.i] + sin(f) * 2.2; qd = lim(p.d + sin(f * 1.35 + k.i) * 1.75 + (k.toque > 0 ? sign(k.d - p.d) * 1.6 : 0), -5.4, 5.4); } else { qs = k.s + 1; qd = [-5.3, 5.3, -5.2][k.i]; }
    const vq = m.fase === 'corre' ? lim(p.v * 1 + (qs - k.s) * 1.8, 3, p.v + 3.6) : max(0, k.v - 5 * dt); k.v += (vq - k.v) * min(1, dt * 7); k.s += k.v * dt; const vd = lim((qd - k.d) * 2.6, -4.2, 4.2); k.vd = vd; k.d += vd * dt;
    if (m.fase === 'corre' && p.fase === 'corre' && p.y < .35 && !k.toque && abs(k.s - p.s) < .95 && abs(k.d - p.d) < .55) { k.toque = 1.5; k.pulo = .45; const l = sign(k.d - p.d) || 1; k.d += l * .25; if (p.escudo > 0) { avisa(p, 'cao', { i: k.i, leve: 1 }); continue; } p.v *= .9; p.bal += .2; p.ang -= l * .1; avisa(p, 'cao', { i: k.i }); } }
}
/* vai bater daqui a pouco? serve para o grito */
function vaiBater(p) {
  if (p.susto > 0 || p.v < 5.5 || p.y > .3) return; const T = .62, s1 = p.s + p.v * T;
  for (const o of p.pista.obj) { if (o.s > s1 + 2) break; if (o.s < p.s || !(o.duro || o.tipo === 'buraco' || o.tipo === 'cone') || p.bateu.has(o.id) || o.s - o.hs - COMPRIDO > s1) continue; const d = p.d + sin(p.rumo) * (o.s - p.s); if (abs(d - o.d) < o.hw + LARGO + .06) { p.susto = 1.6; avisa(p, 'susto', { que: o.tipo }); return; } }
  const f = p.v * sin(p.rumo); if (abs(f) > 2.8 && abs(p.d + f * .4) > p.pista.calcada) { p.susto = 1.6; avisa(p, 'susto', { que: 'muro' }); }
}
/* correndo atrás do carrinho: apertar quando o pé bate no chão */
function empurra(p, e, x, dt) {
  p.ritmo += dt; const novo = e.empurra && !p.seguraE; p.seguraE = !!e.empurra; const meta = 2.6 + p.empurroes * 1; p.v += (min(meta, 8.2) - p.v) * min(1, dt * 5);
  if (novo) { const er = errou(p); if (p.ritmo - p.ultimo < .2) avisa(p, 'tropeca'); else if (er < .34) { p.empurroes += 1; avisa(p, 'empurrou', { bom: 1 }); } else { p.empurroes += .35; avisa(p, 'empurrou', { bom: 0 }); } p.ultimo = p.ritmo; }
  p.d = lim(p.d + x * dt * 1.2, -3, 3); p.s += p.v * dt; if (p.s >= p.pista.linha) { p.fase = 'corre'; p.t = 0; avisa(p, 'subiu'); }
}
/* rolou, sentou no chão, voltou para a pista */
function caido(p, dt) {
  const P = p.pista; if (p.t < 1.15) { p.v *= exp(-2.1 * dt); const antes = p.s; p.s += p.v * dt * .8 * p.volta; p.d = lim(p.d + p.v * sin(p.rumo) * dt * .6 * p.volta, -P.calcada, P.calcada); for (const o of P.obj) if (o.duro && abs(p.s - o.s) < o.hs + .6 && abs(p.d - o.d) < o.hw + .5) p.s = antes; }
  p.vy -= 12.5 * dt; p.y = max(0, p.y + p.vy * dt); if (!p.y && p.vy < -1.5) { p.vy *= -.35; avisa(p, 'quica'); } else if (!p.y) p.vy = 0;
  if (p.t >= 2) { p.d = lim(p.d, -1.4, 1.4); for (const o of P.obj) if (o.s > p.s - 1 && o.s < p.s + 7 && o.tipo !== 'lombada' && o.tipo !== 'caixa' && abs(o.d - p.d) < o.hw + .7) p.d = o.d > 0 ? max(-2.2, o.d - o.hw - .9) : min(2.2, o.d + o.hw + .9);
    Object.assign(p, { fase: 'corre', t: 0, v: 5, ang: 0, rumo: 0, st: 0, y: 0, vy: 0, bal: 0, prot: 1.8, turbo: 0, deita: 0 }); avisa(p, 'voltou'); }
}

/* ---- bot: só devolve a entrada, como se fosse uma pessoa ---- */
export const NIVEIS = { facil: { erro: .9, deita: .35, folga: .55 }, medio: { erro: .5, deita: .75, folga: .4 }, dificil: { erro: .22, deita: 1, folga: .3 } };
export function cerebro(p, nivel = 'medio', rnd = Math.random) {
  const n = NIVEIS[nivel], P = p.pista, b = p.ia ||= { t: 0, alvo: 0, er: 0, en: 0, e: { x: 0 } }; if (p.fase === 'empurra') { b.sorte ??= rnd(); const er = errou(p); if (er > .5) b.sorte = rnd(); return { x: 0, empurra: er < .3 && p.ritmo - p.ultimo > .25 && b.sorte > n.erro * .5 }; }
  if (p.fase !== 'corre') return { x: 0 };
  b.er += (b.en - b.er) * .03; if ((b.t -= PASSO) <= 0) {
    b.t = .12 + rnd() * .1; if (rnd() < .12) b.en = (rnd() - .5) * 2 * n.erro; const longe = 7 + p.v * 1.25; let m = 0, mn = 1e9; const kk = P.em(p.s + 9).k;
    for (let d = -3.7; d <= 3.71; d += .37) { let c = abs(d - p.d) * .55 + abs(d) * .12 - d * sign(kk) * min(1, abs(kk) * 30) * .5; for (const o of P.obj) { if (o.s < p.s - 1 || o.s > p.s + longe || o.tipo === 'lombada') continue; if (o.tipo === 'caixa') { if (!p.bateu.has(o.id) && abs(d - o.d) < .5) c -= 1; continue; } if (o.tipo === 'rampa') { const f = abs(d - o.d); if (f < .4) c -= .8; else if (f < o.hw + .5) c += 9; continue; } const f = abs(d - o.d) - o.hw - LARGO; if (f < n.folga) c += (o.duro ? 30 : o.tipo === 'buraco' ? 14 : 7) * (1 - f / n.folga * .5) * (1.4 - (o.s - p.s) / longe); } if (c < mn) { mn = c; m = d; } } b.alvo = m; }
  const k0 = P.em(p.s).k, k1 = P.em(p.s + 5 + p.v * .7).k, kf = abs(k1) > abs(k0) ? k1 : k0, quer = lim((b.alvo + b.er * .5 - p.d) / (3.5 + p.v * .42), -.5, .5), w = mix(1.05, .64, p.deita); let x = lim((quer - p.ang) * 3.2 + k0 * p.v * .5 / w, -1, 1);
  const rapido = p.v * p.v * abs(kf) > 7.4 + (1 - n.erro), aperto = abs(x) > .55 || abs(k1) > .021 || p.bal > .4;
  const dirige = p.y > .05 && !p.sobe && abs(p.rol + p.vrol * .3) > .12 ? -sign(p.rol + p.vrol * .3) : null; if (dirige) x = dirige;
  return { x, empurra: !!p.item && (p.t * 2 | 0) % 2 === 0 && !aperto, deita: !aperto && !rapido && n.deita > .5 || (n.deita < .5 && abs(k1) < .004 && abs(x) < .2 && (p.s % 90) < 40), freia: rapido && p.v > 9.2 && !p.der && abs(x) < .34 };
}
