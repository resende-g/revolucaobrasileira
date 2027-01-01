'use strict';
/* Personagens articulados, armas, veículos e efeitos. */
const R = {
  pele: rampa('#4a2414', '#8f5030', '#bd7645', '#dc9a63', '#f5c690'),
  oliva: rampa('#17190c', '#3d4520', '#5d692e', '#82923f', '#aebd63'),
  caqui: rampa('#1c130b', '#4e3a21', '#725732', '#977948', '#bea069'),
  bota: rampa('#0e0907', '#2e1e14', '#503525', '#755037'),
  preto: rampa('#030406', '#111318', '#1c1f26', '#2f333d', '#59606f'),
  colete: rampa('#030406', '#191b20', '#292c33', '#40444e', '#6e7582'),
  coturno: rampa('#040506', '#15161b', '#262932', '#444957'),
  verm: rampa('#2b0508', '#7d0f16', '#b81c20', '#df3a2e', '#ff7a55'),
  ferro: rampa('#0b0d12', '#2b303a', '#4a5261', '#727d8f', '#a9b5c4'),
  ouro: rampa('#3a1a04', '#8a4a08', '#c97d12', '#f0b32a', '#ffe27a', '#fffbd0'),
  madeira: rampa('#1f0f07', '#4b2a14', '#734421', '#9b6434', '#c48b52'),
  trapo: rampa('#2a221c', '#7c6c5c', '#a89880', '#d2c6ab', '#f2ead2'),
  azul: rampa('#0a1226', '#1d3566', '#2f5597', '#5286c8', '#8fc0ee'),
  fogo: rampa('#3a0f0a', '#8f1d0c', '#d8430f', '#f98b1c', '#ffd24a', '#fff8c8'),
  fumaca: rampa('#15110f', '#2a2422', '#443c39', '#655b56', '#8b807a'),
  saco: rampa('#2a1f10', '#6d5a36', '#958053', '#baa675', '#dccb9c'),
};
const PAL = { k: cor('#07080b'), g: cor('#2d323c'), G: cor('#5b6575'), l: cor('#9aa7b8'), L: cor('#dfe7ee'), w: cor('#7a4019'), W: cor('#b76d31'), v: cor('#36452a'), V: cor('#5c7345') };
const ARTE_ARMA = {
  deagle: { a: ['kkkkkkkkkkkk', 'kLLLLLLLLllk', 'klllllllGGGk', 'kkkGGkkkkkkk', '.kggkk......', '.kggk.......', '.kkkk.......'], p: [2, 4], m: [12, 1], curta: 1 },
  glock18: { a: ['kkkkkkkkk', 'kGGGGGGgk', 'kggggggkk', 'kkkgkkk..', '.kgk.....', '.kgk.....', '.kGk.....', '.kkk.....'], p: [2, 4], m: [9, 1], curta: 1 },
  glock19: { a: ['kkkkkkkk', 'kGGGGGgk', 'kkkgkkkk', '.kgk....', '.kgk....', '.kkk....'], p: [2, 3], m: [8, 1], curta: 1 },
  ak47: { a: ['....................k.....', '......kkkkkkkk.....kk.....', 'kkk..kGGGGGGGkkkkkkGk.....', 'kWWkkkgggggggWWWWWkGGGGGGk', 'kwWWWwgggggggwwwwwkkkkkkkk', 'kwwwwkkgkkgGgkkkkk........', 'kwwkk.kwk.kGgk............', 'kkk...kwk..kGgk...........', '......kkk...kGgk..........', '.............kkk..........'], p: [7, 6], f: [15, 5], m: [26, 3] },
  m4: { a: ['.........kkkkk......k....', '.........k...k.....kk....', 'kkk...kkkkkkkkkkkkkkk....', 'kGgkkkGGGGGGGgGgGgGkGGGGk', 'kGgGGggggggggggggggkkkkkk', 'kgkkkkkggkkggkkkkkk......', 'kkk...kgk.kGgk...........', '......kgk.kGgk...........', '......kkk..kkk...........'], p: [7, 6], f: [15, 5], m: [25, 3] },
  g3: { a: ['..................k........', 'kkk...kkkkkkkkkkkkkkkk.....', 'kVVkkkGGGGGGGVVVVVVkGGGGGGk', 'kvVVVVgggggggvvvvvvkkkkkkkk', 'kvvvvkggkkgGgkkkkkk........', 'kvvkk.kvk.kGgk.............', 'kkk...kvk.kGgk.............', '......kkk..kkk.............'], p: [7, 5], f: [15, 4], m: [27, 2] },
  mp5: { a: ['......kkkkkkkk..k..', 'kkk..kGGGGGGGkkkkk.', 'kGkkkGgggggggGGGkGk', 'kgggggggggggkggkkkk', 'kkkkkkgkkGgkkkk....', '.....kgk.kGgk......', '.....kkk..kGgk.....', '...........kkk.....'], p: [6, 5], f: [13, 4], m: [19, 2] },
};
for (const k in ARTE_ARMA) { const A = ARTE_ARMA[k]; A.px = new Px(Math.max(...A.a.map(l => l.length)), A.a.length).arte(A.a, PAL, 0, 0); A.icone = A.px.sprite(0, 0); }

const PC = { O: cor('#1a0c0a'), P: cor('#ff6a4a'), R: cor('#d3262a'), r: cor('#8c1019'), Y: cor('#ffd83a'), H: cor('#2b170f'), h: cor('#4d2c1b'), S: cor('#dc9a63'), s: cor('#ab673b'), L: cor('#f8cd98'),
  E: cor('#170a08'), W: cor('#ffffff'), B: cor('#351d13'), b: cor('#5a3423'), K: cor('#0b0d14'), N: cor('#15171d'), M: cor('#2b2f39'), m: cor('#5b6270'), V: cor('#ffb52e'), v: cor('#fff0a0'), C: cor('#8c8f96'), c: cor('#c9ccd2'), T: cor('#5f6268'), A: cor('#8fd0f0') };
const CABECA = {
  heroi: ['....OOOOOO.....', '..OOPPPRRROOO..', '.OPPPRRRRRRRRO.', 'OPPRRRRRRYRRRRO', 'ORRRRRRRYYYRRRO', 'ORRRRRRRRYRRrrO', '.OrrrrrrrrrrrO.', '..OHHHhSSSSLO..', '..OHHhSSOOSOO..', '..OHsSSSWESWE..', '..OHssSSSSSLLO.', '..OBBsSSSSSLLO.', '...OBBBbBBBSO..', '...OBBBSOOOBO..', '....OBBBBBBO...', '.....OOOOOO....'],
  boina: ['.....OOOOOO....', '..OOOmMMMNNO...', '.OmMMMMMMMMNO..', 'OMMMMNNNNcNNO..', 'ONNNNNNNNNNNO..', '.OOKKKKKKKKKO..', '..OMMNNNNNNNO..', '..OMNNSSSSSSO..', '..ONNSLWEsWEO..', '..ONNsSSSSSSO..', '..ONNNNNNNNNO..', '..ONNNNNMMNNO..', '...ONNNNNNNO...', '....ONNNNNO....', '.....OOOOO.....'],
  capacete: ['....OOOOOOO....', '..OOmmMMMMNOO..', '.OmmMMMMMMMNNO.', '.OmMMMMMMMMNNO.', 'OMMMMNNOOOOOOO.', 'OMMMNOVvVVVVVO.', 'ONNNNOVVVVvVVO.', 'ONNNNNOOOOOOO..', '.OKKNNNNNNNNO..', '..OKNSSSSSSSO..', '..ONNNMMMNNNO..', '..ONNNMNNMNNO..', '...ONNNNNNNO...', '....OOOOOOO....'],
  preso: ['....OOOOOO.....', '..OOccccCCOO...', '.OcccCCCCCCTO..', '.OcCCCCCCCCTO..', '.OCCTSSSSSSTO..', '.OCTSSSSOOSOO..', '.OCsSSOAAOAAO..', '.OTsSSSOOSOOO..', '.OCCsSSSSSLLO..', '.OCCCCcCCSSLO..', '..OCCCcOOOCO...', '..OTCCCCCCCO...', '...OTCCCCCO....', '....OTCCCO.....', '.....OOOO......'],
};
const JUNTA = (a, b, l1, l2, s) => { // cinemática inversa de dois ossos
  const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), .01, l1 + l2 - .01);
  const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), t = Math.atan2(dy, dx) + s * al;
  return [a[0] + Math.cos(t) * l1, a[1] + Math.sin(t) * l1];
};
const VISUAL = {
  heroi: { cab: 'heroi', tronco: R.oliva, braco: R.oliva, calca: R.caqui, bota: R.bota, mao: R.pele, heroi: 1 },
  glock: { cab: 'boina', tronco: R.preto, braco: R.preto, calca: R.preto, bota: R.coturno, mao: R.coturno, colete: 1 },
  mp5: { cab: 'capacete', tronco: R.preto, braco: R.preto, calca: R.preto, bota: R.coturno, mao: R.coturno, colete: 1 },
  preso: { cab: 'preso', tronco: R.trapo, braco: R.pele, calca: R.azul, bota: R.pele, mao: R.pele },
};
const PASSOS_ANG = Math.PI / 12;
function pose(nome, f) {
  const P = { q: [0, -15], ombro: [0, -27], pf: [4, 0], pt: [-4, 0], cab: [1, 0] };
  switch (nome) {
    case 'parado': { const b = [0, 0, 1, 1][f & 3]; P.ombro[1] += b; P.pf = [5, 0]; P.pt = [-5, 0]; P.q[1] = -14.5; break; }
    case 'corre': { const a = f / 8 * TAU; P.pf = [Math.cos(a) * 10 + 1, -Math.max(0, -Math.sin(a)) * 7]; P.pt = [Math.cos(a + Math.PI) * 10 + 1, -Math.max(0, -Math.sin(a + Math.PI)) * 7];
      const b = Math.abs(Math.sin(a)) * 2; P.q[1] = -14 - b; P.ombro = [3, -26 - b]; P.cab = [2, 0]; break; }
    case 'sobe': P.pf = [6, -5]; P.pt = [-5, 0]; P.q[1] = -15; P.ombro = [1, -28]; break;
    case 'desce': P.pf = [6, -1]; P.pt = [-6, -5]; P.q[1] = -16; P.ombro = [1, -28]; break;
    case 'agacha': P.q = [-2, -7.5]; P.ombro = [1, -18]; P.pf = [7, 0]; P.pt = [-6, 0]; break;
    case 'engatinha': { const a = f / 8 * TAU; P.q = [-2, -8]; P.ombro = [3, -18]; P.pf = [5 + Math.cos(a) * 4, -Math.max(0, -Math.sin(a)) * 3]; P.pt = [-4 - Math.cos(a) * 4, -Math.max(0, Math.sin(a)) * 3]; break; }
    case 'atado': P.q = [-3, -4]; P.ombro = [-2, -16]; P.pf = [11, 0]; P.pt = [9, 0]; break;
    case 'cai': P.pf = [6, -2]; P.pt = [-3, 0]; P.ombro = [-3, -26]; P.cab = [-1, 1]; break;
  }
  return P;
}
/* braços: {t:'mira',ang,arma,rec} | 'faca' | 'joga' | 'solto' | 'atado' | 'festa' */
function desenhaSoldado(v, nome, f, b) {
  const p = new Px(92, 84), ox = 44, oy = 76, V = VISUAL[v], P = pose(nome, f), A = (q) => [q[0] + ox, q[1] + oy];
  const q = A(P.q), o = A(P.ombro), L = 6.9, dir = [Math.cos(b.ang || 0), Math.sin(b.ang || 0)];
  const perna = (pe, dx) => { const an = [pe[0] + ox - 1, pe[1] + oy - 3], h = [q[0] + dx, q[1]], j = JUNTA(h, an, L, L, -1);
    p.membro([[an[0] - .5, an[1] + .6, 2.5, an[0] + 4, an[1] + 1.4, 1.7], [an[0], an[1] - 3.5, 2.5, an[0], an[1], 2.5]], V.bota);
    p.membro([[h[0], h[1], 4, j[0], j[1], 3.3], [j[0], j[1], 3.3, lerp(j[0], an[0], .62), lerp(j[1], an[1], .62), 2.9]], V.calca);
    if (V.colete) p.ret(j[0], j[1] - 1, 3, 3, V.calca[3]); };
  const braco = (om, mao, s = 1, ramp = V.braco) => { const j = JUNTA(om, mao, 6.6, 6.6, s);
    p.membro([[om[0], om[1], 3.1, j[0], j[1], 2.6], [j[0], j[1], 2.6, lerp(j[0], mao[0], .8), lerp(j[1], mao[1], .8), 2.2]], ramp);
    p.membro([[mao[0], mao[1], 2, mao[0], mao[1], 2]], V.mao); };
  const arma = b.arma && ARTE_ARMA[b.arma]; let punho, frente;
  if (b.t === 'mira' && arma) {
    const d = (arma.curta ? 11.5 : 5) - (b.rec || 0) * 2, ab = arma.curta ? 0 : 2.5;
    punho = [o[0] + dir[0] * d - dir[1] * ab, o[1] + 1 + dir[1] * d + dir[0] * ab];
    if (arma.f) { const u = arma.f[0] - arma.p[0], w = arma.f[1] - arma.p[1]; frente = [punho[0] + dir[0] * u - dir[1] * w, punho[1] + dir[1] * u + dir[0] * w]; }
    else frente = [punho[0] - dir[0] * 1.5 + 1, punho[1] + 1.5];
  }
  const oT = [o[0] - 3, o[1] + 1], oF = [o[0] + 1, o[1] + 1.5];
  if (b.t === 'mira') braco([o[0] + 3, o[1] + 1], frente, 1);
  else if (b.t === 'faca') braco([o[0] + 2, o[1] + 1], [o[0] + 7, o[1] + 8]);
  else if (b.t === 'joga') braco([o[0] + 2, o[1] + 1], [o[0] + 10, o[1] + 3]);
  else if (b.t === 'festa') braco([o[0] + 2, o[1]], [o[0] + 5, o[1] - 12 + (f & 1)]);
  else if (b.t === 'solto') braco([o[0] + 3, o[1]], [o[0] + 10, o[1] - 6], -1);
  perna(P.pt, -1.5);
  if (V.heroi) { p.membro([[o[0] - 6, o[1] + 3, 3.6, q[0] - 6, q[1] - 2, 3.4]], R.madeira); p.linha(o[0] - 8, o[1] + 5, q[0] - 7, q[1] - 4, R.madeira[4]); }
  perna(P.pf, 1.5);
  // tronco
  p.membro([[q[0], q[1] - 1, 4.9, o[0], o[1] + 3.5, 6.1]], V.tronco);
  const T = (u, w) => [lerp(q[0], o[0], u) + w, lerp(q[1], o[1] + 1, u)];
  if (V.colete) {
    p.membro([[...T(.3, .4), 5.2, ...T(.8, .5), 6]], R.colete);
    for (const u of [.22, .52]) { const t = T(u, 0); p.ret(t[0] - 3, t[1] - 1, 3, 4, R.colete[3]).ret(t[0] + 1, t[1] - 1, 3, 4, R.colete[3]).ret(t[0] - 3, t[1] - 2, 3, 1, R.colete[4]).ret(t[0] + 1, t[1] - 2, 3, 1, R.colete[4]).ret(t[0], t[1] - 1, 1, 4, R.colete[0]); }
    const t = T(.92, 0); p.ret(t[0] - 1, t[1], 6, 2, cor('#c9ced8')); p.set(t[0], t[1], R.colete[0]); p.set(t[0] + 2, t[1], R.colete[0]);
  } else if (V.heroi) {
    const a = T(1, 4), c = T(.08, -4); for (let i = 0; i <= 12; i++) { const x = lerp(a[0], c[0], i / 12), y = lerp(a[1], c[1], i / 12); p.ret(x, y, 2, 2, i % 2 ? R.ouro[2] : R.ouro[4]); }
    p.ret(q[0] - 5, q[1] - 3, 10, 2, R.madeira[1]); p.ret(q[0] + 2, q[1] - 3, 2, 2, R.ouro[4]);
  } else { p.linha(o[0] - 2, o[1] + 6, o[0] + 2, o[1] + 9, V.tronco[1]); }
  // cachecol e cabeça
  const cab = CABECA[V.cab], cx = o[0] + P.cab[0] - 7 + (b.olha || 0), cy = o[1] + P.cab[1] - cab.length + 1;
  if (V.heroi) { const w = [[-9, 1], [-10, -1], [-9, -2], [-10, 0]][f & 3]; p.membro([[o[0] - 1, o[1] - 1, 2.3, o[0] + w[0], o[1] + w[1], 1.3]], R.verm); }
  p.arte(cab, PC, cx, cy);
  if (V.heroi) p.membro([[o[0] - 2, o[1] - .5, 2, o[0] + 4, o[1], 2]], R.verm);
  // arma e braço da frente
  if (b.t === 'mira' && arma) {
    p.girado(arma.px, punho[0], punho[1], arma.p[0], arma.p[1], b.ang); braco(oF, punho, 1);
  } else if (b.t === 'faca') {
    const k = [[-3, -9], [12, -1], [11, 5]][b.k], m = [o[0] + k[0], o[1] + k[1]], a = [-2, .05, .5][b.k];
    p.linha(m[0], m[1], m[0] + Math.cos(a) * 10, m[1] + Math.sin(a) * 10, PAL.L, 2); p.linha(m[0], m[1] + 1, m[0] + Math.cos(a) * 10, m[1] + 1 + Math.sin(a) * 10, PAL.G); braco(oF, m);
    if (b.k === 1) for (let i = 0; i < 12; i++) { const t = -1.3 + i * .16; p.set(o[0] + Math.cos(t) * 23, o[1] + 2 + Math.sin(t) * 16, PAL.L); p.set(o[0] + Math.cos(t) * 22, o[1] + 2 + Math.sin(t) * 16, cor('#bfe4ff')); }
  } else if (b.t === 'joga') { const k = [[-9, -5], [3, -12], [12, 1]][b.k]; braco(oF, [o[0] + k[0], o[1] + k[1]], b.k ? 1 : -1);
  } else if (b.t === 'festa') { const m = [o[0] - 2, o[1] - 13 - (f & 1)]; braco(oF, m, -1); if (b.arma) p.girado(arma.px, m[0], m[1], arma.p[0], arma.p[1], -Math.PI / 2 + .2);
  } else if (b.t === 'solto') braco(oT, [o[0] - 11, o[1] - 3], 1);
  else if (b.t === 'atado') { braco(oT, [q[0] - 4, q[1] - 2], 1); for (const u of [.35, .6, .85]) { const t = T(u, 0); p.linha(t[0] - 6, t[1], t[0] + 6, t[1] + 1, R.saco[3]); p.linha(t[0] - 6, t[1] + 1, t[0] + 6, t[1] + 2, R.saco[1]); } }
  const s = p.sprite(ox, oy); return s;
}
const cacheSold = new Map();
function soldado(v, nome, f, b) {
  const a = b.ang === undefined ? 0 : Math.round(b.ang / PASSOS_ANG), k = [v, nome, f, b.t, a, b.arma, b.rec | 0, b.k].join();
  let s = cacheSold.get(k); if (!s) cacheSold.set(k, s = desenhaSoldado(v, nome, f, { ...b, ang: a * PASSOS_ANG })); return s;
}
/* boca do cano no mundo, para a bala nascer no lugar certo */
function bocaCano(nome, f, arma, ang, lado) {
  const P = pose(nome, f), A = ARTE_ARMA[arma], d = (A.curta ? 11.5 : 5) + A.m[0] - A.p[0], ab = (A.curta ? 0 : 2.5) + A.m[1] - A.p[1];
  return [(P.ombro[0] + Math.cos(ang) * d - Math.sin(ang) * ab) * lado, P.ombro[1] + 1 + Math.sin(ang) * d + Math.cos(ang) * ab];
}
function giraSprite(s, ang) { const p = new Px(s.w, s.h); p.girado(s.px, s.ox, s.oy - 14, s.ox, s.oy - 14, ang); return p.sprite(s.ox, s.oy); }
const cacheMorte = new Map();
function soldadoMorto(v, q) { // q 0..4: do golpe ao chão
  const k = v + q; let s = cacheMorte.get(k);
  if (!s) { s = desenhaSoldado(v, 'cai', 0, { t: 'solto' }); if (q) { s = giraSprite(s, -q * Math.PI / 8); s.oy -= [0, 1, 4, 8, 10][q]; } cacheMorte.set(k, s); } return s;
}

/* ---------- explosões e fogo ---------- */
function geraExplosao(tam, n, sem) {
  const r = semente(sem), q = []; const N = Math.round(16 + tam / 4);
  for (let i = 0; i < N; i++) { const a = r() * TAU, d = Math.sqrt(r()) * tam * .36; q.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * .8, s: tam * (.085 + r() * .1), v: .7 + r() * .6, t0: r() * .22, sobe: r() * tam * .3 }); }
  const out = [];
  for (let f = 0; f < n; f++) {
    const p = new Px(Math.ceil(tam * 1.5), Math.ceil(tam * 1.7)), cx = p.w / 2, cy = p.h * .62, T = f / (n - 1);
    if (f < 2) { p.elipse(cx, cy, tam * (.24 + f * .14), tam * (.22 + f * .12), rampa('#ffd24a', '#ffe98a', '#fff8c8', '#ffffff', '#ffffff')); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, L = tam * (.45 + r() * .25); p.linha(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L, cor('#fff3a8'), 2); } }
    for (const b of q) {
      const t = clamp((T - b.t0) / (1 - b.t0), 0, 1); if (T < b.t0 || t >= .98) continue;
      const e = 1 - Math.pow(1 - t, 3), s = b.s * (.5 + e * .9) * (t > .6 ? 1 - (t - .6) * 1.9 : 1); if (s < 1) continue;
      const ca = t < .18 ? rampa('#f98b1c', '#ffd24a', '#ffe98a', '#fff8c8', '#ffffff') : t < .48 ? R.fogo : t < .66 ? rampa('#1d0a08', '#4b1710', '#8f2a10', '#d8530f', '#f9a33c') : R.fumaca;
      p.elipse(cx + b.x * (.6 + e * b.v), cy + b.y * (.6 + e * b.v) - b.sobe * t, s, s * .92, ca, false);
    }
    out.push(p.sprite(Math.round(cx), Math.round(cy)));
  }
  return out;
}
function geraChama(f) { const p = new Px(20, 26), r = semente(40 + f); for (let i = 0; i < 9; i++) { const t = i / 9, x = 10 + Math.sin(f * 1.05 + i * 1.3) * (1 + t * 3), s = (1 - t) * 6 + 1; p.elipse(x, 22 - t * 18 - r() * 2, s * .8, s, [R.fogo, rampa('#d8430f', '#f98b1c', '#f98b1c', '#ffd24a', '#fff8c8')][i % 2], false); } return p.sprite(10, 25); }
const FX = {};
function geraFX() {
  FX.boomP = geraExplosao(34, 13, 3); FX.boom = geraExplosao(62, 17, 7); FX.boomG = geraExplosao(112, 22, 11);
  FX.chama = [0, 1, 2, 3, 4, 5].map(geraChama);
  FX.clarao = [0, 1, 2].map(k => { const p = new Px(26, 20), c = [cor('#ff9a1f'), cor('#ffd84a'), cor('#ffffff')]; const L = [18, 22, 13][k];
    for (let j = 0; j < 3; j++) { const e = (3 - j) / 3; p.poli([[0, 10], [5, 10 - 6 * e], [6, 10 - 2 * e], [L * e, 10], [6, 10 + 2 * e], [5, 10 + 6 * e]], c[j]); } return p.sprite(0, 10); });
  FX.poeira = [0, 1, 2, 3, 4].map(k => { const p = new Px(16, 12); p.elipse(8 - k, 8 - k, 3.5 - k * .5, 3 - k * .4, R.saco, false); p.elipse(9 + k, 9 - k * .6, 2.8 - k * .4, 2.5 - k * .4, R.saco, false); return p.sprite(8, 11); });
  const g = new Px(10, 14); g.membro([[5, 8, 2.8, 5, 10, 2.8]], rampa('#0d2110', '#2b6a32', '#3f9648', '#6fce72', '#c8ffb8')); g.ret(4, 2, 2, 4, cor('#3f9648')); g.ret(3, 0, 4, 3, cor('#ffb52e')); g.set(4, 0, cor('#fff8c8')); FX.molotov = g.sprite(5, 7);
  const h = new Px(9, 11); h.membro([[4.5, 6.5, 2.7, 4.5, 6.5, 2.7]], R.oliva); h.ret(3, 1, 3, 2, PAL.G); h.linha(6, 1, 7, 4, PAL.l); FX.granada = h.sprite(4, 6);
  const m = new Px(11, 11); m.elipse(5.5, 5.5, 4, 4, R.ouro); m.ret(5, 3, 1, 6, R.ouro[1]); m.ret(4, 4, 3, 1, R.ouro[1]); FX.moeda = [m.sprite(5, 5), new Px(11, 11).elipse(5.5, 5.5, 2, 4, R.ouro).sprite(5, 5)];
  const ro = new Px(20, 9); ro.membro([[4, 4.5, 2.2, 14, 4.5, 2.2]], R.ferro); ro.ret(14, 3, 3, 3, R.verm[3]); ro.ret(2, 1, 3, 7, R.verm[1]); FX.foguete = ro.sprite(10, 4);
}

/* ---------- objetos do cenário ---------- */
const OBJ = {};
function geraObjetos() {
  const bau = ab => { const p = new Px(40, 40), y = 20;
    if (ab) { p.poli([[5, 12], [34, 12], [32, 21], [7, 21]], rampa('#1f0f07', '#2c170c', '#4b2a14')); p.caixa(4, 6, 32, 8, R.madeira); p.ret(8, 7, 3, 6, R.ferro[3]).ret(29, 7, 3, 6, R.ferro[3]); p.ret(8, 17, 24, 4, R.ouro[3]); for (let i = 0; i < 9; i++) p.ret(8 + i * 3, 15 + i % 2, 2, 4, R.ouro[i % 3 + 3]); }
    p.caixa(4, y + (ab ? 0 : 0), 32, 18, R.madeira); for (const yy of [26, 31]) p.linha(5, yy, 34, yy, R.madeira[1]);
    if (!ab) { p.caixa(3, 12, 34, 9, R.madeira); p.ret(4, 13, 32, 2, R.madeira[4]); }
    for (const x of [8, 29]) { p.ret(x, ab ? 20 : 13, 3, ab ? 17 : 24, R.ferro[3]); p.ret(x + 2, ab ? 20 : 13, 1, ab ? 17 : 24, R.ferro[1]); }
    if (!ab) { p.ret(17, 18, 6, 7, R.ouro[0]).ret(18, 19, 4, 5, R.ouro[3]).ret(19, 20, 2, 1, R.ouro[5]).ret(19, 22, 1, 2, R.ouro[0]); }
    estrela(p, 20, 31, 3.4, R.verm[3]); return p.sprite(20, 38); };
  OBJ.bau = bau(false); OBJ.bauAberto = bau(true);
  const b = new Px(24, 34); b.ret(3, 3, 18, 29, R.verm[0]); for (let x = 4; x < 20; x++) { const v = Math.cos((x - 9) / 9 * 1.4); b.ret(x, 4, 1, 27, R.verm[clamp(Math.round(v * 3.4 + .6), 1, 4)]); } for (const y of [4, 12, 22, 30]) b.ret(3, y, 18, 1, R.verm[0]); b.ret(4, 5, 16, 1, R.verm[4]); b.poli([[12, 13], [17, 21], [7, 21]], R.ouro[4]); b.ret(11, 16, 2, 3, R.ouro[0]); b.set(11, 20, R.ouro[0]); OBJ.barril = b.sprite(12, 32);
  const c = new Px(32, 32); c.caixa(1, 1, 30, 30, R.madeira); c.linha(4, 4, 27, 27, R.madeira[1], 4); c.linha(4, 3, 27, 26, R.madeira[3], 2); c.ret(1, 1, 30, 4, R.madeira[3]).ret(1, 27, 30, 4, R.madeira[2]).ret(1, 1, 4, 30, R.madeira[3]).ret(27, 1, 4, 30, R.madeira[2]); for (const [x, y] of [[2, 2], [28, 2], [2, 28], [28, 28]]) c.ret(x, y, 2, 2, R.ferro[1]); c.contorno(R.madeira[0]); OBJ.caixote = c.sprite(16, 31);
  const s = new Px(56, 34); const sc = (x, y) => s.elipse(x, y, 9, 5, R.saco); for (const x of [10, 27, 45]) sc(x, 28); for (const x of [18, 36]) sc(x, 20); sc(27, 12); OBJ.sacos = s.sprite(28, 33);
  const f = new Px(30, 14); f.membro([[4, 10, 2.2, 26, 7, 2.2]], R.madeira); f.membro([[4, 7, 2.2, 26, 10, 2.2]], R.madeira); OBJ.lenha = f.sprite(15, 12);
  const t = new Px(44, 34); for (const [x, y] of [[12, 26], [31, 26], [21, 13]]) { t.elipse(x, y, 9.5, 7, R.coturno); t.elipse(x, y - 1, 4, 2.5, rampa('#040506', '#08090b', '#0c0d10')); } OBJ.pneus = t.sprite(22, 33);
  // carro queimado
  const k = new Px(96, 44); const cr = rampa('#120d0c', '#3a2a24', '#5e4436', '#84624b', '#a98567'); k.poli([[6, 20], [24, 17], [34, 5], [64, 5], [76, 18], [91, 22], [91, 34], [5, 34]], cr, cr[0]); k.poli([[30, 17], [37, 8], [48, 8], [48, 17]], cor('#120d0c')); k.poli([[52, 17], [52, 8], [62, 8], [71, 17]], cor('#120d0c')); k.linha(50, 18, 50, 33, cr[0]); k.ret(6, 22, 5, 4, cr[4]); for (const x of [22, 74]) { k.elipse(x, 35, 7.5, 7.5, R.coturno); k.elipse(x, 35, 3, 3, R.ferro); } OBJ.carro = k.sprite(48, 43);
  const pq = new Px(50, 40); pq.elipse(25, 22, 23, 19, rampa('#3a0508', '#a31420', '#cf262c', '#ef5a45', '#ffb08a')); pq.ret(0, 23, 50, 17, 0); for (let i = 0; i < 4; i++) pq.elipse(7 + i * 12, 24, 5, 3, rampa('#3a0508', '#7d0f16', '#7d0f16'), false); for (const x of [3, 14, 36, 47]) pq.linha(x, 23, 25, 39, cor('#e8dcc0')); OBJ.paraquedas = pq.sprite(25, 39);
  const med = new Px(16, 14); med.caixa(0, 2, 16, 12, rampa('#3b3b3b', '#a8b0b0', '#dfe6e6', '#ffffff')); med.ret(7, 4, 2, 8, R.verm[3]).ret(4, 7, 8, 2, R.verm[3]); med.ret(5, 0, 6, 2, PAL.g); OBJ.med = med.sprite(8, 13);
  const mu = new Px(18, 13); mu.caixa(0, 1, 18, 12, R.oliva); for (let i = 0; i < 4; i++) mu.ret(3 + i * 3, 4, 2, 6, R.ouro[4]).ret(3 + i * 3, 4, 2, 2, R.ouro[2]); OBJ.municao = mu.sprite(9, 12);
  const mo = new Px(22, 16); for (let i = 0; i < 3; i++) mo.cola(FX.molotov.px, 1 + i * 6, 1); OBJ.molotovs = mo.sprite(11, 14);
  const es = new Px(16, 40); es.membro([[6, 4, 2, 6, 35, 2]], R.preto); es.poli([[3, 1], [11, 1], [13, 4], [13, 34], [11, 38], [3, 38], [2, 34], [2, 4]], rampa('#232838', '#384059', '#5d6886'), R.preto[0]); es.ret(4, 7, 7, 5, cor('#8fd0f0')); es.linha(5, 11, 9, 7, cor('#ffffff')); es.linha(11, 4, 11, 34, R.preto[4]); OBJ.escudo = es.sprite(7, 20);
}
function estrela(p, x, y, r, c) { const q = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, s = i % 2 ? r * .42 : r; q.push([x + Math.cos(a) * s + .01, y + Math.sin(a) * s]); } p.poli(q, c); return p; }

/* ---------- veículos ---------- */
const VEIC = {};
function roda(r, n = 6, borr = R.coturno) { return Array.from({ length: 4 }, (_, f) => { const p = new Px(r * 2 + 6, r * 2 + 6), c = r + 3; p.elipse(c, c, r, r, borr); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + f * .11; p.set(c + Math.cos(a) * (r - .5), c + Math.sin(a) * (r - .5), borr[0]); }
  p.elipse(c, c, r * .55, r * .55, R.ferro); for (let i = 0; i < n; i++) { const a = i / n * TAU + f * TAU / n / 4; p.set(c + Math.cos(a) * r * .36, c + Math.sin(a) * r * .36, R.ferro[0]); } p.ret(c - 1, c - 1, 2, 2, R.ferro[1]); return p.sprite(c, c); }); }
function geraVeiculos() {
  const AZ = rampa('#05060a', '#151923', '#242b3b', '#39435a', '#566482', '#8391b0');
  // Caveirão
  let p = new Px(168, 84);
  p.poli([[8, 16], [108, 16], [124, 38], [150, 44], [156, 52], [156, 68], [6, 68]], AZ, AZ[0]);
  p.ret(8, 16, 100, 2, AZ[5]); p.linha(109, 18, 124, 38, AZ[5]); p.linha(125, 39, 150, 45, AZ[5]);
  p.poli([[98, 21], [107, 21], [118, 37], [98, 37]], rampa('#0d2230', '#234a5e', '#5ba0b8')); for (let x = 99; x < 117; x += 4) p.linha(x, 21, x, 37, AZ[0]); p.linha(98, 29, 113, 29, AZ[0]);
  for (const x of [20, 44, 68]) { p.caixa(x, 24, 15, 8, AZ); p.ret(x + 2, 26, 11, 4, cor('#0a0d12')); p.ret(x + 3, 26, 4, 1, cor('#5ba0b8')); }
  p.linha(92, 18, 92, 66, AZ[0]); p.linha(36, 36, 36, 66, AZ[0]); for (let x = 12; x < 150; x += 9) { p.set(x, 41, AZ[5]); p.set(x, 64, AZ[4]); } p.linha(8, 39, 124, 39, AZ[1]);
  const esc = (s, x, y, c, inv) => { const { pts, w } = pontosTexto(s); for (const [i, j] of pts) p.set(x + (inv ? w - 1 - i : i), y + j, c); }; p.ret(42, 45, 29, 13, AZ[1]); esc('BOPE', 45, 48, cor('#e6ebf5'), true);
  p.elipse(81, 49, 5, 4.5, R.trapo); p.ret(79, 52, 5, 4, R.trapo[3]); p.ret(78, 48, 2, 3, AZ[0]).ret(82, 48, 2, 3, AZ[0]).ret(80, 53, 1, 3, AZ[0]).ret(82, 53, 1, 3, AZ[0]);
  p.caixa(146, 54, 18, 14, R.ferro); for (let y = 56; y < 67; y += 3) p.ret(148, y, 14, 1, R.ferro[0]); p.ret(144, 47, 6, 5, cor('#fff3a8')); p.ret(145, 48, 4, 2, cor('#ffffff'));
  p.caixa(50, 9, 30, 8, AZ); p.ret(88, 11, 7, 5, cor('#e12a2a')).ret(95, 11, 7, 5, cor('#2f6be0')).ret(89, 11, 3, 2, cor('#ffb0a0')).ret(96, 11, 3, 2, cor('#b0d0ff'));
  for (const x of [28, 62, 124]) { p.elipse(x, 68, 14, 13, rampa('#040506', '#040506', '#080a0e'), false); } p.ret(0, 70, 168, 14, 0);
  VEIC.caveirao = p.sprite(84, 80); VEIC.rodaG = roda(12);
  p = new Px(60, 60); p.membro([[30, 30, 7, 30, 30, 7]], AZ); p.caixa(34, 26, 16, 4, R.ferro); p.caixa(34, 31, 20, 4, R.ferro); VEIC.torre = Array.from({ length: 24 }, (_, i) => giraPx(p, i * TAU / 24).sprite(30, 30));
  // Helicóptero
  p = new Px(184, 76);
  p.membro([[92, 30, 9, 24, 22, 3.2]], AZ); p.poli([[14, 4], [24, 4], [32, 24], [20, 26]], AZ, AZ[0]); p.ret(12, 24, 20, 4, AZ[3]);
  p.membro([[92, 36, 18, 136, 38, 16]], AZ); p.poli([[126, 24], [140, 24], [154, 38], [150, 44], [126, 42]], rampa('#0d2230', '#2b6078', '#6cb8cf', '#c8f2ff'), AZ[0]); p.linha(138, 24, 138, 43, AZ[0]); p.linha(130, 27, 127, 36, cor('#ffffff'));
  p.ret(98, 26, 20, 24, AZ[0]).ret(99, 27, 18, 22, cor('#0a0d14')); p.ret(99, 27, 18, 1, AZ[4]); p.ret(70, 40, 24, 2, cor('#d8a020'));
  p.caixa(92, 12, 26, 8, AZ); p.ret(103, 6, 4, 7, R.ferro[2]); for (const x of [92, 132]) p.linha(x, 52, x - 3, 62, R.ferro[3], 2); p.membro([[78, 63, 1.4, 148, 63, 1.4]], R.ferro); p.linha(148, 62, 153, 58, R.ferro[3], 2);
  p.caixa(108, 50, 22, 7, R.ferro); p.ret(128, 52, 7, 3, PAL.k); VEIC.heli = [false, true].map(inv => { const a = p; p = new Px(184, 76).cola(a, 0, 0); esc('ÁGUIA', 66, 30, cor('#e6ebf5'), inv); const s = p.sprite(104, 38); p = a; return s; });
  // Trator blindado
  const tr = new Px(92, 62);
  tr.ret(62, 6, 4, 18, R.ferro[1]).ret(63, 6, 1, 18, R.ferro[4]).ret(61, 4, 6, 3, R.ferro[2]);
  tr.poli([[40, 22], [78, 24], [84, 30], [84, 42], [40, 44]], R.verm, R.verm[0]); tr.linha(41, 23, 78, 25, R.verm[4]); for (let x = 66; x < 82; x += 3) tr.linha(x, 29, x, 39, R.verm[0]); tr.ret(80, 30, 5, 5, cor('#fff3a8'));
  tr.poli([[6, 20], [40, 16], [44, 44], [10, 46]], R.ferro, R.ferro[0]); for (const [x, y] of [[10, 23], [36, 19], [39, 40], [14, 42], [24, 21]]) tr.ret(x, y, 2, 2, R.ferro[4]); estrela(tr, 53, 33, 6, R.ouro[4]); tr.linha(12, 30, 40, 27, R.ferro[1]);
  tr.caixa(80, 38, 11, 10, R.ferro); VEIC.trator = tr.sprite(44, 58); VEIC.rodaT = roda(14, 8); VEIC.rodaP = roda(8, 5);
  p = new Px(60, 60); p.membro([[30, 30, 6, 30, 30, 6]], R.ferro); p.caixa(33, 27, 22, 3, R.ferro); p.caixa(33, 31, 22, 3, R.ferro); p.caixa(50, 26, 4, 9, R.ferro); VEIC.canhao = Array.from({ length: 24 }, (_, i) => giraPx(p, i * TAU / 24).sprite(30, 30));
  // Touro de Ouro
  VEIC.touro = [0, 1, 2, 3, 4, 5].map(f => touro(f / 6 * TAU, false)); VEIC.touroP = touro(null, false); VEIC.touroAbaixa = touro(null, true);
}
function giraPx(p, a) { const q = new Px(p.w, p.h); q.girado(p, p.w / 2, p.h / 2, p.w / 2, p.h / 2, a); return q; }
function touro(fase, baixo) {
  const p = new Px(210, 150), O = rampa('#2e1403', '#6f3805', '#9c5a08', '#c98112', '#e9aa2a', '#ffd968'), base = 142, by = baixo ? 4 : fase === null ? 0 : Math.abs(Math.sin(fase)) * 3;
  const esc = rampa('#1f0e02', '#5a2d05', '#8a4a08', '#b06d10', '#d8972a');
  const perna = (x, y, k, r, s = 1) => { let fx = 0, fy = 0; if (fase !== null) { fx = Math.cos(fase + k) * 15; fy = -Math.max(0, -Math.sin(fase + k)) * 12; }
    const pe = [x + fx, base - 6 + fy], j = JUNTA([x, y], pe, 25, 24, s); p.membro([[x, y, 13, j[0], j[1], 8], [j[0], j[1], 8, pe[0], pe[1] - 4, 6]], r); p.elipse(j[0], j[1], 4, 4, R.ferro); p.caixa(pe[0] - 8, pe[1] - 4, 18, 10, R.ferro); };
  perna(66, 90 + by, Math.PI, esc, 1); perna(140, 90 + by, 0, esc, -1);
  p.membro([[34, 66 + by, 5, 18, 84 + by, 3], [18, 84 + by, 3, 14, 104 + by, 4]], O);
  p.membro([[56, 72 + by, 29, 108, 70 + by, 28], [108, 70 + by, 30, 142, 62 + by, 33]], O);
  for (const x of [72, 98, 122]) { for (let a = -1.25; a < 1.25; a += .035) p.set(x + Math.cos(a) * 7, 70 + by + Math.sin(a) * 28, O[1]); } for (let i = 0; i < 12; i++) p.ret(40 + i * 9, 84 + by + (i % 2), 2, 2, O[5]);
  // cifrão no flanco
  p.elipse(92, 72 + by, 13, 13, O); for (const [i, j] of pontosTexto('$').pts) p.ret(87 + i * 2, 65 + by + j * 2, 2, 2, O[0]);
  perna(54, 86 + by, 0, O, 1); perna(128, 88 + by, Math.PI, O, -1);
  // cabeça
  const hx = 172, hy = (baixo ? 86 : 62) + by;
  p.membro([[148, 56 + by, 24, hx - 6, hy, 17]], O);
  p.membro([[hx - 4, hy - 14, 5, hx + 8, hy - 26, 4], [hx + 8, hy - 26, 4, hx + 26, hy - 32, 1.4]], R.trapo);
  p.membro([[hx, hy, 16, hx + 16, hy + 14, 10]], O); p.membro([[hx - 14, hy - 12, 4, hx - 26, hy - 14, 3]], O);
  p.membro([[hx - 8, hy - 15, 5.5, hx - 2, hy - 30, 4.5], [hx - 2, hy - 30, 4.5, hx + 16, hy - 40, 1.5]], R.trapo);
  p.ret(hx + 2, hy - 5, 9, 5, O[0]).ret(hx + 3, hy - 4, 7, 3, cor('#ff2a1a')).ret(hx + 6, hy - 4, 2, 1, cor('#ffe0a0')); p.linha(hx, hy - 9, hx + 12, hy - 5, O[0], 2);
  p.ret(hx + 20, hy + 12, 3, 3, O[0]); for (let a = 0; a < TAU; a += .2) p.ret(hx + 21 + Math.cos(a) * 5, hy + 22 + Math.sin(a) * 5, 2, 2, R.ferro[3]); p.linha(hx + 12, hy + 21, hx + 24, hy + 19, O[0]);
  // cabine: o Magnata
  const cx = 104, cy = 38 + by; p.caixa(cx - 22, cy, 44, 10, R.ferro); p.elipse(cx, cy, 20, 24, rampa('#123040', '#1c4a5e', '#2a6a80', '#3d8ba0', '#63b4c6')); p.ret(cx - 24, cy + 1, 48, 8, R.ferro[2]); p.ret(cx - 24, cy + 1, 48, 1, R.ferro[4]); p.ret(cx - 24, cy + 8, 48, 1, R.ferro[0]);
  p.membro([[cx, cy - 2, 9, cx, cy - 2, 9]], R.coturno); p.ret(cx - 10, cy + 1, 20, 7, R.ferro[2]); p.elipse(cx + 1, cy - 11, 6, 6, R.pele); p.ret(cx - 8, cy - 17, 18, 2, PAL.k); p.ret(cx - 5, cy - 26, 12, 9, PAL.g); p.ret(cx - 5, cy - 19, 12, 2, R.verm[2]); p.ret(cx + 3, cy - 13, 2, 2, PAL.k); p.ret(cx + 1, cy - 8, 7, 1, PAL.k); p.ret(cx + 7, cy - 8, 5, 2, R.trapo[3]); p.set(cx + 12, cy - 8, R.fogo[3]); p.ret(cx + 1, cy - 3, 2, 3, R.verm[3]);
  p.linha(cx - 14, cy - 12, cx - 9, cy - 18, cor('#e8fbff'), 2); return p.sprite(105, base);
}
