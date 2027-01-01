'use strict';
/* Flora nativa, arquitetura de Brasília, camadas de paralaxe e terreno. */
const F = {
  mata: rampa('#0c2014', '#15381d', '#1f5428', '#317435', '#4f9a42', '#85c455'),
  escura: rampa('#081a14', '#0e2c1e', '#164229', '#215b34', '#347a40', '#579b4b'),
  clara: rampa('#1b3510', '#33591a', '#527f24', '#78a530', '#a5c945', '#d8e878'),
  amarelo: rampa('#9a5c08', '#cf860c', '#f2ae18', '#ffcf2e', '#ffe75e', '#fff9bc'),
  roxo: rampa('#3c1238', '#6d2361', '#a33a8b', '#cf5dae', '#ee90cc', '#ffcbe8'),
  tronco: rampa('#170d08', '#33201a', '#523628', '#75503a', '#9a7150', '#bd966c'),
  palma: rampa('#0d2712', '#1a471c', '#2f6b27', '#4f9133', '#7fb545', '#b9da6a'),
  banana: rampa('#123012', '#22561c', '#3b8227', '#62a935', '#96cb4c', '#cdeb80'),
};
function folhagem(p, cx, cy, rx, ry, r, rg, dens = 1, tam = 2) {
  const n = Math.round(rx * ry * .55 * dens), l = [];
  for (let i = 0; i < n; i++) { const a = rg() * TAU, d = Math.sqrt(rg()), x = Math.cos(a) * d, y = Math.sin(a) * d; l.push([cx + x * rx, cy + y * ry, clamp(.5 - y * .42 - x * .2 + (rg() - .5) * .42 - d * .08, 0, .999)]); }
  l.sort((a, b) => a[2] - b[2]);
  for (const [x, y, v] of l) { const c = r[Math.floor(v * r.length)], k = rg(); if (k < .45) { p.ret(x, y, tam + 1, tam, c); p.set(x + 1, y + tam, c); } else if (k < .8) { p.ret(x, y, tam, tam, c); p.set(x - 1, y + 1, c); } else p.ret(x, y, 1, tam + 1, c); }
}
function copa(p, cx, cy, rx, ry, r, rg, tam = 2) {
  const n = 7 + Math.round(rx / 7), b = []; for (let i = 0; i < n; i++) { const a = rg() * TAU, d = .35 + rg() * .55; b.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rx * (.3 + rg() * .2), ry * (.34 + rg() * .2)]); }
  folhagem(p, cx, cy + ry * .1, rx * .9, ry * .85, r.slice(0, 3), rg, 1.2, tam); b.sort((a, c) => c[1] - a[1]); for (const q of b) folhagem(p, q[0], q[1], q[2], q[3], r, rg, 1.5, tam);
}
function tronco(p, pts, r0, r1, rg, rp = F.tronco) {
  const s = []; for (let i = 0; i + 1 < pts.length; i++) s.push([...pts[i], lerp(r0, r1, i / (pts.length - 1)), ...pts[i + 1], lerp(r0, r1, (i + 1) / (pts.length - 1))]); p.membro(s, rp);
  for (const q of s) for (let i = 0; i < Math.abs(q[4] - q[1]) * r0 * .12; i++) { const t = rg(), x = lerp(q[0], q[3], t) + (rg() - .5) * q[2] * 1.5, y = lerp(q[1], q[4], t); p.ret(x, y, 1, 2 + rg() * 4, rp[1 + (rg() * 2 | 0)]); }
}
function arvore(p, x, y, h, tipo, rg) {
  if (tipo === 'buriti') {
    tronco(p, [[x, y], [x + (rg() - .5) * 6, y - h * .5], [x + (rg() - .5) * 10, y - h * .8]], h * .035 + 1, h * .028 + 1, rg, rampa('#231a14', '#4d3c2e', '#75604a', '#a08868', '#c4ad88'));
    const cx = x, cy = y - h * .8; for (let i = 0; i < 17; i++) { const a = -Math.PI / 2 + (i - 8) / 8 * 2.5 + (rg() - .5) * .2; leque(p, cx, cy, a, h * .2 + rg() * h * .05, i % 3 ? F.palma : F.escura, rg); } for (let i = 0; i < 5; i++) p.elipse(cx + (rg() - .5) * 9, cy + 5 + rg() * 5, 2, 2, F.amarelo, false); return;
  }
  const incl = (rg() - .5) * h * .16, g = h * (tipo === 'gigante' ? .075 : .045) + 1, topo = [x + incl, y - h * .58];
  const r = { ipe: F.amarelo, roxo: F.roxo, mata: F.mata, gigante: F.escura, clara: F.clara }[tipo];
  if (tipo === 'gigante') for (const s of [-1, 1, .4]) p.membro([[x + s * g * .5, y - g * 4, g * .6, x + s * g * 2.1, y + 2, g * .4]], F.tronco);
  tronco(p, [[x, y], [x + incl * .3, y - h * .3], topo], g, g * .6, rg);
  for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, yy = y - h * (.42 + i * .06); p.membro([[x + incl * .7, yy, g * .45, x + s * h * (.15 + rg() * .09), yy - h * .17, g * .2]], F.tronco); }
  const rx = h * (tipo === 'gigante' ? .4 : .32), ry = h * .25; copa(p, x + incl, y - h * .74, rx, ry, r, rg, h > 110 ? 3 : 2);
  if (tipo === 'ipe' || tipo === 'roxo') for (let i = 0; i < 16; i++) p.ret(x + (rg() - .5) * h * .6, y - 1 - rg() * 2, 2, 1, r[3 + (rg() * 2 | 0)]);
  if (tipo === 'gigante') for (let i = 0; i < 6; i++) cipo(p, x + incl + (rg() - .5) * rx * 1.6, y - h * .68, 24 + rg() * h * .28, rg);
}
function leque(p, x, y, a, L, r, rg) {
  let px = x, py = y, n = Math.ceil(L), an = a; for (let i = 0; i < n * .26; i++) { px += Math.cos(an); py += Math.sin(an); an += Math.cos(a) >= 0 ? .012 : -.012; p.set(px, py, r[2]); }
  for (let k = -5; k <= 5; k++) { const b = an + k * .15, l = L * .85 * (1 - Math.abs(k) * .05); let qx = px, qy = py, c = r[clamp(3 - Math.round(Math.sin(b) * 2), 1, 5)]; for (let i = 0; i < l; i++) { qx += Math.cos(b); qy += Math.sin(b) + i / l * .7; p.set(qx, qy, c); if (i < l * .5) p.set(qx, qy + 1, r[1]); } }
}
function fronde(p, x, y, a, L, r, rg, aba = .3, peso = .025) {
  let px = x, py = y, an = a; const s = Math.cos(a) >= 0 ? 1 : -1; for (let i = 0; i < L; i++) { px += Math.cos(an); py += Math.sin(an); an += peso * s; const t = i / L, l = L * aba * Math.sin(Math.PI * Math.min(1, t * .85 + .15));
    if (i % 2 === 0 && i > 2) for (const q of [-1, 1]) { const b = an + q * 1.05; for (let j = 0; j < l; j++) p.set(px + Math.cos(b) * j, py + Math.sin(b) * j + j * .18, r[clamp((q < 0 ? 4 : 2) - (j < 2 ? 1 : 0) + (t > .6 ? 1 : 0), 1, 5)]); } p.set(px, py, r[1]); }
}
function folhaLarga(p, x, y, a, L, lg, r, peso = .022) {
  let px = x, py = y, an = a; const s = Math.cos(a) >= 0 ? 1 : -1, m = []; for (let i = 0; i < L; i++) { px += Math.cos(an); py += Math.sin(an); an += peso * s; const t = i / L, w = lg * Math.sin(Math.PI * Math.pow(t, .7)) * (i % 7 === 5 ? .6 : 1);
    for (let j = -w; j <= w; j += .6) { const k = j < 0 ? 4 : 2; p.set(px - Math.sin(an) * j, py + Math.cos(an) * j, r[clamp(k - (Math.abs(j) > w - 1.2 ? 1 : 0) + (i % 5 === 0 ? -1 : 0), 0, 5)]); } m.push([px, py]); } for (const q of m) p.set(q[0], q[1], r[5]);
}
function bananeira(p, x, y, h, rg) { p.membro([[x, y, 3.4, x + 2, y - h * .55, 2.6]], F.banana); for (let i = 0; i < 7; i++) folhaLarga(p, x + 2, y - h * .55, -Math.PI / 2 + (i - 3) * .42 + (rg() - .5) * .2, h * (.5 + rg() * .16), h * .065 + 1.5, i % 2 ? F.banana : F.palma, .03); }
function samambaia(p, x, y, L, rg, r = F.palma) { for (let i = 0; i < 9; i++) fronde(p, x + (i - 4) * .6, y, -Math.PI / 2 + (i - 4) * .33 + (rg() - .5) * .15, L * (.75 + rg() * .35), r, rg, .26, .045); }
function arbusto(p, x, y, l, rg, r = F.mata) { copa(p, x, y - l * .34, l * .6, l * .42, r, rg); }
function heliconia(p, x, y, h, rg) { for (let i = 0; i < 5; i++) folhaLarga(p, x, y, -Math.PI / 2 + (i - 2) * .32, h * (.7 + rg() * .2), 3, F.banana, .02); const c = R.verm; for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; p.poli([[x, y - h * .5 - i * 4], [x + s * 8, y - h * .5 - i * 4 - 4], [x, y - h * .5 - i * 4 - 4]], c[3]); p.set(x + s * 7, y - h * .5 - i * 4 - 4, R.ouro[4]); } p.linha(x, y, x, y - h * .5 - 20, F.palma[2]); }
function cipo(p, x, y, L, rg) { const am = 1 + rg() * 3; for (let i = 0; i < L; i++) { const q = x + Math.sin(i * .07 + x) * am; p.set(q, y + i, F.mata[1]); p.set(q + 1, y + i, F.mata[2]); if (i % 7 === 0) { const s = rg() < .5 ? -1 : 1; p.ret(q + s * 2, y + i, 2, 2, F.mata[3 + (rg() * 2 | 0)]); } } }
function bromelia(p, x, y, rg) { for (let i = 0; i < 9; i++) folhaLarga(p, x, y, -Math.PI / 2 + (i - 4) * .36, 10 + rg() * 4, 1.4, F.palma, .05); p.ret(x - 1, y - 12, 3, 6, R.verm[3]).ret(x, y - 15, 1, 4, R.ouro[4]); }
function capim(p, x, y, h, rg, r = F.clara) { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (rg() - .5) * 1.3, L = h * (.5 + rg() * .6); p.linha(x + i - 3, y, x + i - 3 + Math.cos(a) * L, y + Math.sin(a) * L, r[1 + (rg() * 4 | 0)]); } }

/* ---------- Brasília ---------- */
const MARM = rampa('#5c6678', '#8b97a8', '#b4bfcc', '#d8e0e8', '#f6f9fb');
function congresso(p, x, y, s, m = MARM) { // y = chão
  p.ret(x - 90 * s, y - 14 * s, 180 * s, 5 * s, m[4]).ret(x - 90 * s, y - 9 * s, 180 * s, 9 * s, m[1]); for (let i = -88; i < 90; i += 6) p.ret(x + i * s, y - 9 * s, Math.max(1, s), 9 * s, m[3]);
  const torre = tx => { p.ret(tx, y - 96 * s, 12 * s, 84 * s, m[3]).ret(tx + 9 * s, y - 96 * s, 3 * s, 84 * s, m[1]); for (let j = y - 92 * s; j < y - 16 * s; j += 3) p.ret(tx + 2 * s, j, 6 * s, 1, m[1]); }; torre(x - 15 * s); torre(x + 5 * s); p.ret(x - 3 * s, y - 62 * s, 8 * s, 6 * s, m[2]);
  for (let j = 0; j < 17 * s; j++) { const w = 26 * s * Math.sqrt(1 - Math.pow(1 - j / (17 * s), 2)); for (let i = -w; i < w; i++) p.set(x - 52 * s + i, y - 31 * s + j, m[clamp(3 - Math.floor((i / w + .2) * 2), 1, 4)]); }
  for (let j = 0; j < 17 * s; j++) { const t = 1 - j / (17 * s), w = (13 + 19 * Math.sqrt(t)) * s; for (let i = -w; i < w; i++) p.set(x + 52 * s + i, y - 31 * s + j, m[clamp(3 - Math.floor((i / w + .5) * 2), 1, 4)]); }
}
function catedral(p, x, y, h, m = MARM) {
  const rr = t => h * (.17 + .44 * Math.pow(Math.abs(t - .74), 1.6)); for (let j = 0; j < h; j++) { const t = j / h, w = rr(t) * .93; if (t < .86) for (let i = -w; i < w; i++) { const k = (i / w + 1) * 4 + t * 2; p.set(x + i, y - j, (Math.floor(k * 1.5) & 1 ? cor('#2c7f96') : cor('#46a8b2'))); } }
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; for (let j = 0; j < h; j++) { const t = j / h, c = x + Math.cos(a) * rr(t), w = (t > .9 ? 1 : 2 + h / 60); p.ret(c - w / 2, y - j, w, 1, i < 3 ? m[2] : m[4]); } } p.ret(x, y - h * 1.18, 1, h * .22, m[4]).ret(x - 3, y - h * 1.12, 7, 1, m[4]);
}
function ministerio(p, x, y, w, h, rg, m = MARM) { p.ret(x, y - h, w, h, m[2]); p.ret(x + w - 7, y - h, 7, h, m[1]); p.ret(x, y - h, w, 3, m[4]); for (let j = y - h + 7; j < y - 9; j += 8) for (let i = x + 4; i < x + w - 9; i += 4) { const k = rg(); p.ret(i, j, 3, 5, k < .5 ? cor('#4c7c78') : k < .85 ? cor('#3c6468') : cor('#8fc0b0')); } p.ret(x + 4, y - 9, w - 11, 9, cor('#3b4a55')); for (let i = x + 4; i < x + w - 8; i += 9) p.ret(i, y - 9, 3, 9, m[3]); }
function torreTV(p, x, y, h) { const c = cor('#8a94a4'); p.poli([[x - 8, y], [x - 3, y - h * .4], [x + 3, y - h * .4], [x + 8, y]], MARM[2]); p.poli([[x - 4, y], [x, y - h * .36], [x + 4, y]], 0); p.ret(x - 9, y - h * .44, 18, 5, MARM[3]); for (let j = h * .44; j < h; j++) { const w = lerp(4, 0, (j / h - .44) / .56); p.set(x - w, y - j, c); p.set(x + w, y - j, c); if (j % 4 < 1) p.ret(x - w, y - j, w * 2, 1, c); } }
function alvorada(p, x, y, w, m = MARM) { p.ret(x, y - 34, w, 4, m[4]).ret(x, y - 30, w, 24, cor('#4b7f92')).ret(x - 4, y - 6, w + 8, 6, m[3]); for (let i = 0; i <= w; i += 18) for (let j = 0; j < 27; j++) { const t = Math.abs(j / 27 - .45) * 2, q = 1 + Math.pow(1 - Math.min(1, t), 2) * 7; p.ret(x + i - q / 2, y - 32 + j, q, 1, j < 12 ? m[4] : m[3]); } }
function bancoCapital(p, x, y, w, h) { const o = R.ouro; p.poli([[x, y], [x, y - h], [x + w / 2, y - h - 26], [x + w, y - h], [x + w, y]], rampa('#2a1206', '#4a2208', '#7a420c', '#a5650f', '#c98a1c')); for (let j = y - h + 6; j < y; j += 7) for (let i = x + 5; i < x + w - 5; i += 7) p.ret(i, j, 4, 4, ((i * 7 + j * 13) % 5 | 0) < 3 ? cor('#ffd763') : cor('#5b3010')); p.ret(x, y - h, 2, h, o[3]).ret(x + w - 3, y - h, 3, h, o[1]); for (const [i, j] of pontosTexto('$').pts) p.ret(x + w / 2 - 10 + i * 4, y - h - 14 + j * 4, 4, 4, j < 3 ? o[5] : o[4]); }
function predios(p, y, rg, c, luz) { for (let x = 0; x < p.w; x += 14 + rg() * 26) { const h = 16 + rg() * 46, w = 14 + rg() * 20; p.ret(x, y - h, w, h, c[1]).ret(x + w - 4, y - h, 4, h, c[0]); for (let j = y - h + 4; j < y - 2; j += 4) for (let i = x + 2; i < x + w - 5; i += 3) if (rg() < .5) p.set(i, j, luz); } }

/* ---------- céu ---------- */
function ceu(tema) {
  const p = new Px(W, H), rg = semente(99), g = { mata: rampa('#e9f3c4', '#bfe6d2', '#8fd2e0', '#5fb3dc', '#3b8ccb'), esplanada: rampa('#ffe9b8', '#f9d79a', '#a9d8dc', '#62b2dd', '#2f7fc4'), poderes: rampa('#ffb04a', '#f4722f', '#c33c3c', '#7c2450', '#3b1846', '#1a1034') }[tema];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p.d[y * W + x] = p.dither(g, 1 - y / 205, x, y);
  const nc = tema === 'poderes' ? rampa('#4a1a44', '#7c2a4c', '#b8433f', '#e8703a', '#ffb060') : rampa('#9cc4d8', '#c2dde6', '#dfeff0', '#f6fbf6', '#ffffff');
  if (tema === 'poderes') { for (let i = 0; i < 60; i++) p.set(rg() * W, rg() * 90, cor('#ffe0c0')); p.elipse(330, 150, 34, 34, rampa('#ff9a3a', '#ffb850', '#ffd873', '#fff0b0'), false); } else { p.elipse(92, 44, 15, 15, rampa('#fff3b0', '#fff8cc', '#ffffff'), false); }
  return { base: p.canvas(), nuvens: (() => { const q = new Px(960, 140, true); for (let i = 0; i < 12; i++) { const x = rg() * 960, y = 24 + rg() * 86, s = 9 + rg() * 15, n = new Px(960, 140, true); for (let k = 0; k < 9; k++) { const t = (k - 4) / 4; n.elipse(x + t * s * 2.8, y - (1 - t * t) * s * .55 + rg() * 3, s * (.9 - Math.abs(t) * .45), s * (.62 - Math.abs(t) * .3), nc, false); } n.ret(x - s * 2.9, y + s * .24, s * 5.8, s, 0); q.cola(n, 0, 0); } return q.canvas(); })() };
}
/* ---------- camadas de paralaxe: {c, f, y} ---------- */
function camadas(tema) {
  const out = [], rg = semente(tema.length * 77), L = 960;
  const serra = (c, y, a, s) => { const p = new Px(L, H, true); for (let x = 0; x < L; x++) { const k = x / L * TAU, h = y - Math.max(0, (Math.sin(k * 2 + s) * .5 + Math.sin(k * 5 + s * 2) * .25 + .35)) * a - Math.sin(k * 23 + s) * 1.5; for (let j = Math.floor(h); j < H; j++) p.set(x, j, j - h < 3 ? c[2] : p.dither(c.slice(0, 2), 1 - (j - h) / 70, x, j)); } return p; };
  if (tema === 'mata') {
    const a = serra(rampa('#8dbfc4', '#7fb0c2', '#a5d0d2'), 168, 50, 1); congressoDistante(a, 640, 176, .55); torreTV(a, 800, 176, 60); catedral(a, 515, 177, 26); predios(a, 180, rg, rampa('#8fb9c4', '#a9ced2'), cor('#d6ecec')); a.neblina(cor('#a9d6da'), .42); out.push({ c: a.canvas(), f: .07 });
    const b = new Px(L, H, true); for (let x = 0; x < L; x += 26) arvore(b, x + rg() * 14, 214 + rg() * 8, 56 + rg() * 44, ['mata', 'clara', 'mata', 'buriti', 'ipe', 'mata', 'roxo'][rg() * 7 | 0], rg); for (let x = 0; x < L; x += 16) arbusto(b, x, 222, 28 + rg() * 14, rg, F.mata); b.ret(0, 218, L, 60, F.mata[2]); b.neblina(cor('#9fd3cf'), .5); out.push({ c: b.canvas(), f: .22 });
    const d = new Px(L, H, true); for (let x = 20; x < L; x += 62) arvore(d, x + rg() * 26, 226, 118 + rg() * 62, ['gigante', 'mata', 'ipe', 'gigante', 'buriti', 'clara'][rg() * 6 | 0], rg); for (let x = 0; x < L; x += 24) { const k = rg(); if (k < .35) bananeira(d, x, 228, 40 + rg() * 16, rg); else if (k < .6) samambaia(d, x, 228, 24, rg); else arbusto(d, x, 230, 34 + rg() * 16, rg, F.escura); } d.ret(0, 226, L, 50, F.escura[2]); d.neblina(cor('#6fb5a8'), .27); out.push({ c: d.canvas(), f: .48 });
  } else if (tema === 'esplanada') {
    const a = serra(rampa('#9cb9bc', '#8aa9b6', '#b6cfca'), 176, 24, 2); predios(a, 184, rg, rampa('#9db4bc', '#bccdcf'), cor('#eef4ee')); torreTV(a, 180, 184, 104); congressoDistante(a, 660, 186, 1); a.neblina(cor('#c8dfd8'), .34); out.push({ c: a.canvas(), f: .07 });
    const b = new Px(L, H, true); for (let i = 0; i < 6; i++) ministerio(b, 10 + i * 118, 212, 96, 88, rg); catedral(b, 812, 212, 92); b.neblina(cor('#cfe3da'), .22); for (let x = 0; x < L; x += 38) arvore(b, x + rg() * 20, 216, 34 + rg() * 26, ['mata', 'clara', 'ipe', 'mata', 'roxo'][rg() * 5 | 0], rg); for (let x = 0; x < L; x += 14) arbusto(b, x, 220, 18 + rg() * 10, rg, F.clara); b.ret(0, 216, L, 60, F.clara[2]); b.neblina(cor('#cfe3da'), .16); out.push({ c: b.canvas(), f: .24 });
    const d = new Px(L, H, true); for (let x = 30; x < L; x += 96) arvore(d, x + rg() * 40, 226, 96 + rg() * 50, ['ipe', 'buriti', 'mata', 'roxo', 'buriti'][rg() * 5 | 0], rg); for (let x = 0; x < L; x += 22) { const k = rg(); if (k < .25) heliconia(d, x, 230, 26, rg); else arbusto(d, x, 230, 24 + rg() * 14, rg, k < .6 ? F.mata : F.clara); } d.ret(0, 226, L, 50, F.mata[2]); d.neblina(cor('#a8cdb8'), .14); out.push({ c: d.canvas(), f: .5 });
  } else {
    const a = new Px(L, H, true); predios(a, 190, rg, rampa('#4a1f42', '#5f2a4a'), cor('#ffb45a')); a.neblina(cor('#a53a45'), .3); out.push({ c: a.canvas(), f: .06 });
    const q = rampa('#3b2346', '#5d3558', '#8a4c62', '#c47a6a', '#f2b886'), b = new Px(L, H, true); congresso(b, 250, 210, 1.35, q); bancoCapital(b, 560, 212, 76, 138); alvorada(b, 730, 212, 160, q); b.ret(0, 209, L, 70, cor('#3a2342')); for (let x = 0; x < L; x += 30) arbusto(b, x, 214, 20 + rg() * 12, rg, F.escura); b.neblina(cor('#8a3048'), .24); out.push({ c: b.canvas(), f: .16 });
    const d = new Px(L, H, true); for (let x = 20; x < L; x += 84) arvore(d, x + rg() * 36, 226, 84 + rg() * 60, ['gigante', 'buriti', 'ipe', 'buriti', 'roxo'][rg() * 5 | 0], rg); for (let x = 0; x < L; x += 20) arbusto(d, x, 231, 24 + rg() * 16, rg, F.escura); d.ret(0, 226, L, 50, F.escura[1]); d.neblina(cor('#4a1c40'), .36); out.push({ c: d.canvas(), f: .48 });
  }
  return out;
}
const congressoDistante = (p, x, y, s) => congresso(p, x, y, s);
function primeiroPlano(tema) { // folhas escuras que passam na frente da câmera
  const p = new Px(960, H, true), rg = semente(5 + tema.length), e = rampa('#040d09', '#07150e', '#0b2014', '#102c1a', '#173b22', '#1f4c2a');
  for (let x = 10; x < 960; x += 120) { const q = x + rg() * 50, k = rg(); if (k < .4) for (let i = 0; i < 6; i++) fronde(p, q, 276, -Math.PI / 2 + (i - 2.5) * .42, 30 + rg() * 8, e, rg, .3, .03); else if (k < .75) for (let i = 0; i < 5; i++) folhaLarga(p, q, 276, -Math.PI / 2 + (i - 2) * .45, 30, 5, e, .03); else arbusto(p, q, 274, 34, rg, e); }
  if (tema !== 'esplanada') for (let x = 30; x < 960; x += 170) { const q = x + rg() * 80; for (let i = 0; i < 4; i++) folhaLarga(p, q + i * 8, -8, Math.PI / 2 + (i - 1.5) * .5, 26 + rg() * 12, 4, e, .01); cipo(p, q + 14, 0, 26 + rg() * 20, rg); }
  return p.canvas();
}

/* ---------- terreno e estruturas pisáveis ---------- */
function alturaChao(ch, x) { if (x <= ch[0][0]) return ch[0][1]; for (let i = 1; i < ch.length; i++) if (x <= ch[i][0]) { const a = ch[i - 1], b = ch[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return ch[ch.length - 1][1]; }
function desenhaMundo(fase) {
  const L = fase.largura, p = new Px(L, H + 12), rg = semente(fase.semente), gy = x => alturaChao(fase.chao, x), noAr = x => fase.agua.some(a => x > a[0] - 8 && x < a[1] + 8);
  // vegetação atrás dos personagens
  for (let x = 20; x < L; x += 30 + rg() * 52) { if (noAr(x)) continue; const k = rg(), y = gy(x) + 3, m = fase.tema === 'mata';
    if (k < (m ? .3 : .16)) arvore(p, x, y, 96 + rg() * 66, (m ? ['mata', 'ipe', 'gigante', 'buriti', 'roxo', 'clara'] : ['ipe', 'buriti', 'roxo', 'ipe'])[rg() * (m ? 6 : 4) | 0], rg);
    else if (k < .42) bananeira(p, x, y, 42 + rg() * 20, rg); else if (k < .58) samambaia(p, x, y, 20 + rg() * 8, rg); else if (k < .7) heliconia(p, x, y, 30 + rg() * 8, rg); else if (k < .9) arbusto(p, x, y, 24 + rg() * 20, rg, rg() < .5 ? F.mata : F.clara); else bromelia(p, x, y, rg); }
  if (fase.tema === 'poderes') p.neblina(cor('#5a1c3c'), .25);
  if (fase.tema === 'mata') p.neblina(cor('#1c4a3a'), .12);
  for (const d of fase.decor) { const y = gy(d[1]) + 2; if (d[0] === 'placa') { p.ret(d[1], y - 40, 3, 40, R.ferro[2]).ret(d[1] + 30, y - 40, 3, 40, R.ferro[2]); const w = pontosTexto(d[2]).w + 10; p.ret(d[1] + 16 - w / 2, y - 62, w, 24, MARM[4]).ret(d[1] + 17 - w / 2, y - 61, w - 2, 22, cor('#1c6b3c')); for (const [i, j] of pontosTexto(d[2]).pts) p.set(d[1] + 21 - w / 2 + i, y - 53 + j, cor('#ffffff')); }
    if (d[0] === 'carro') p.cola(OBJ.carro.px, d[1] - 48, y - 42); if (d[0] === 'mastro') { p.ret(d[1], y - 150, 3, 150, MARM[3]).ret(d[1] + 2, y - 150, 1, 150, MARM[1]); }
    if (d[0] === 'barraca') { p.poli([[d[1] - 36, y], [d[1] - 4, y - 36], [d[1] + 34, y]], R.oliva, R.oliva[0]); p.poli([[d[1] - 12, y], [d[1] - 4, y - 32], [d[1] + 6, y]], cor('#12140a')); }
    if (d[0] === 'muro') { p.caixa(d[1], y - 30, 70, 32, MARM); for (const [i, j] of pontosTexto(d[2]).pts) p.set(d[1] + 6 + i, y - 20 + j, R.verm[2]); } }
  // solo
  const S = { mata: [rampa('#1c0f0a', '#35201a', '#543222', '#7a4a2c', '#a06a3c'), F.clara], esplanada: [rampa('#1f140e', '#45291c', '#6e3f24', '#96582e', '#b87840'), F.clara], poderes: [rampa('#1c1426', '#332540', '#4c3954', '#6b526a', '#92748a'), F.mata] }[fase.tema];
  const seixo = Array.from({ length: L / 9 | 0 }, () => [rg() * L, 12 + rg() * 60, 1.5 + rg() * 4, rg()]);
  for (let x = 0; x < L; x++) { const g = Math.round(gy(x)); for (let y = g; y < p.h; y++) { const d = y - g, n = Math.sin(x * .05 + d * .22) * .5 + Math.sin(x * .13 - d * .11) * .3; p.d[y * L + x] = p.dither(S[0].slice(0, 4), clamp(.86 - d / 74 + n * .16, 0, .99), x, y); } }
  for (const [x, d, r, k] of seixo) { const y = gy(x) + d; p.elipse(x, y, r * 1.5, r, k < .6 ? S[0] : rampa('#1b1618', '#4b4344', '#6e6462', '#948a84'), true); }
  const piso = fase.piso || [];
  for (let x = 0; x < L; x++) { const g = Math.round(gy(x)), pv = piso.some(q => x >= q[0] && x < q[1]);
    if (pv) { const as = fase.tema === 'esplanada', c = as ? rampa('#1d2026', '#33373f', '#474c55', '#5d636d') : rampa('#4a3a50', '#7c6672', '#a88c8c', '#d6b8a6'); for (let d = 0; d < (as ? 13 : 11); d++) p.set(x, g + d, d === 0 ? c[3] : d < 3 ? c[2] : p.dither(c, .6 - d * .05, x, g + d)); if (as && x % 46 < 22) p.ret(x, g + 5, 1, 2, cor('#e6c14a')); if (!as && x % 32 === 0) p.ret(x, g + 1, 1, 10, c[0]); }
    else { const h = 4 + Math.round(Math.sin(x * .37) * 1.5 + Math.sin(x * .11) * 1.5 + rg() * 2); for (let d = -1; d < h; d++) p.set(x, g + d, S[1][clamp(4 - Math.floor((d + 1) / h * 4) + (rg() < .25 ? 1 : 0), 1, 5)]); p.set(x, g + h, S[0][0]); if (rg() < .3) { const k = 2 + rg() * 5; p.linha(x, g, x + (rg() - .5) * 3, g - k, S[1][2 + (rg() * 3 | 0)]); } if (rg() < .012) { const c = [F.amarelo, F.roxo, R.verm][rg() * 3 | 0]; p.linha(x, g, x, g - 5, S[1][1]); p.ret(x - 1, g - 7, 3, 2, c[3]); } } }
  // plataformas
  for (const q of fase.plats) estrutura(p, q, gy, rg);
  return p.canvas();
}
function estrutura(p, [x, y, w, t], gy, rg) {
  const M = R.madeira;
  if (t === 'deck') { for (const q of [x + 6, x + w - 10]) { p.ret(q, y + 4, 5, gy(q) - y, M[1]).ret(q + 1, y + 4, 2, gy(q) - y, M[3]); } p.linha(x + 8, y + 8, x + w - 10, Math.min(gy(x), y + 42), M[1], 2); for (let i = 0; i < w; i += 12) p.caixa(x + i, y, Math.min(12, w - i), 7, M); p.ret(x, y, w, 1, M[4]); for (let i = 4; i < w; i += 9) if (rg() < .6) cipo(p, x + i, y + 6, 5 + rg() * 15, rg); for (let i = 0; i < w; i += 5) if (rg() < .4) p.ret(x + i, y - 1, 4, 2, F.clara[3]); }
  if (t === 'galho') { p.membro([[x - 4, y + 7, 6, x + w * .5, y + 5, 5], [x + w * .5, y + 5, 5, x + w + 4, y + 7, 3]], F.tronco); p.ret(x, y, w, 2, F.clara[3]); for (let i = 0; i < w; i += 3) p.ret(x + i, y - (rg() * 2 | 0), 3, 3, F.mata[2 + (rg() * 4 | 0)]); tronco(p, [[x + 8, gy(x + 8) + 4], [x + 2, y + 30], [x + 4, y - 60], [x + 10, -12]], 9, 7, rg); copa(p, x + w * .3, y - 76, 60, 26, F.mata, rg); for (let i = 0; i < 4; i++) cipo(p, x + 20 + rg() * (w - 24), y + 8, 10 + rg() * 24, rg); bromelia(p, x + w * .75, y + 1, rg); }
  if (t === 'ponte') { for (const q of [x - 4, x + w]) { p.ret(q, y - 20, 5, 54, M[1]).ret(q + 1, y - 20, 2, 54, M[3]); } for (let i = 0; i < w; i++) { const s = Math.sin(i / w * Math.PI) * 9; p.set(x + i, y - 18 + s, R.saco[3]); p.set(x + i, y - 17 + s, R.saco[1]); if (i % 14 === 0) p.linha(x + i, y - 17 + s, x + i, y, R.saco[2]); } for (let i = 0; i < w; i += 8) p.caixa(x + i, y, 7, 6, M); }
  if (t === 'onibus') { const g = gy(x + w / 2), h = g - y, c = rampa('#3a1a04', '#a8600c', '#d98c18', '#f4b52c', '#ffdf7a'); p.poli([[x, y + 4], [x + 5, y], [x + w - 5, y], [x + w, y + 6], [x + w, g - 6], [x, g - 6]], c, c[0]); p.ret(x + 3, y + 1, w - 7, 2, c[4]); for (let i = x + 8; i < x + w - 20; i += 19) { p.ret(i, y + 10, 15, 13, c[0]).ret(i + 1, y + 11, 13, 11, cor('#274a5a')); p.linha(i + 3, y + 20, i + 9, y + 12, cor('#8cc8d8')); } p.ret(x + 2, y + 28, w - 4, 3, R.verm[2]); for (const q of [x + 22, x + w - 26]) { p.elipse(q, g - 7, 9, 9, R.coturno); p.elipse(q, g - 7, 4, 4, R.ferro); } p.ret(x + w - 6, y + 32, 5, 4, cor('#fff3a8')); for (const [i, j] of pontosTexto('PODER POPULAR').pts) p.set(x + 22 + i, y + 33 + j, R.verm[1]); }
  if (t === 'conteiner') { const g = gy(x + w / 2), c = [rampa('#0a1226', '#1d3566', '#2f5597', '#5286c8'), rampa('#2b0508', '#701018', '#a02023', '#cf4034'), rampa('#0d2418', '#1c4a30', '#2f7048', '#54a06c')][(x / 7 | 0) % 3]; let yy = y; while (yy < g - 4) { const h = Math.min(40, g - yy); p.ret(x, yy, w, h, c[0]); for (let i = 1; i < w - 1; i++) p.ret(x + i, yy + 2, 1, h - 3, c[1 + ((i >> 1) % 3 === 0 ? 0 : (i >> 1) % 3 === 1 ? 1 : 2)]); p.ret(x, yy, w, 3, c[3]).ret(x, yy + h - 3, w, 2, c[1]); yy += h; } }
  if (t === 'andaime') { const g = gy(x), f = R.ferro; for (const q of [x + 2, x + w - 5]) p.ret(q, y, 3, g - y + 2, f[3]).ret(q + 2, y, 1, g - y + 2, f[1]); for (let yy = y + 6; yy < g - 20; yy += 36) { p.linha(x + 3, yy, x + w - 4, yy + 32, f[2]); p.linha(x + w - 4, yy, x + 3, yy + 32, f[2]); p.ret(x + 2, yy + 34, w - 4, 2, f[3]); } for (let i = 0; i < w; i += 16) p.caixa(x + i, y, Math.min(16, w - i), 6, M); }
  if (t === 'marmore') { const g = gy(x + w / 2), m = rampa('#4a3450', '#7d5d72', '#ab8588', '#dab5a2', '#fbe3c4'); for (let i = 10; i < w - 6; i += 34) for (let j = 0; j < g - y - 5; j++) { const k = Math.abs(j / (g - y) - .5) * 2, q = 5 + Math.pow(k, 2) * 9; p.ret(x + i - q / 2 + 4, y + 6 + j, q, 1, m[3]).ret(x + i + q / 2 + 1, y + 6 + j, 2, 1, m[1]); } p.caixa(x, y, w, 8, m); for (let i = 6; i < w; i += 20) if (rg() < .5) cipo(p, x + i, y + 7, 8 + rg() * 16, rg); }
}
