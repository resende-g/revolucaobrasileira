'use strict';
/* Rasterizador de pixel art: desenha volumes sombreados em poucos tons, com
   contorno escuro, e guarda o resultado em canvas. Nada aqui usa imagem externa. */
const cor = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const rampa = (...h) => h.map(cor); // do contorno/escuro para o claro
const mistura = (a, b, t) => {
  const r = lerp(a & 255, b & 255, t), g = lerp(a >> 8 & 255, b >> 8 & 255, t), z = lerp(a >> 16 & 255, b >> 16 & 255, t);
  return (255 << 24 | z << 16 | g << 8 | r) >>> 0;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const LX = -.38, LY = -.74, LZ = .55;

class Px {
  constructor(w, h, volta = false) { this.w = w; this.h = h; this.volta = volta; this.d = new Uint32Array(w * h); }
  set(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (this.volta) x = ((x % this.w) + this.w) % this.w;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[(y | 0) * this.w + (x | 0)] : 0; }
  ret(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  linha(x1, y1, x2, y2, c, e = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) { const x = lerp(x1, x2, i / n), y = lerp(y1, y2, i / n);
      if (e === 1) this.set(Math.round(x), Math.round(y), c); else this.ret(Math.round(x - e / 2), Math.round(y - e / 2), e, e, c); }
    return this;
  }
  tom(r, v) { return r[clamp(1 + Math.floor((v * .62 + .42) * (r.length - 1)), 1, r.length - 1)]; }
  /* união de cápsulas: [[x1,y1,r1,x2,y2,r2],...] vira um membro só, sem costura */
  membro(segs, r, contorno = true) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of segs) { const m = Math.max(s[2], s[5]) + 2;
      x0 = Math.min(x0, s[0] - m, s[3] - m); x1 = Math.max(x1, s[0] + m, s[3] + m);
      y0 = Math.min(y0, s[1] - m, s[4] - m); y1 = Math.max(y1, s[1] + m, s[4] + m); }
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      let best = 1e9, nx = 0, ny = 0, rr = 1; const px = x + .5, py = y + .5;
      for (const s of segs) {
        const dx = s[3] - s[0], dy = s[4] - s[1], l2 = dx * dx + dy * dy;
        const t = l2 ? clamp(((px - s[0]) * dx + (py - s[1]) * dy) / l2, 0, 1) : 0;
        const ex = px - s[0] - dx * t, ey = py - s[1] - dy * t, ra = lerp(s[2], s[5], t), d = Math.hypot(ex, ey) - ra;
        if (d < best) { best = d; nx = ex; ny = ey; rr = ra; }
      }
      if (best <= 0) { nx /= rr; ny /= rr; const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        this.set(x, y, this.tom(r, nx * LX + ny * LY + nz * LZ));
      } else if (contorno && best <= 1) this.set(x, y, r[0]);
    }
    return this;
  }
  elipse(cx, cy, rx, ry, r, contorno = true, rot = 0) {
    const m = Math.max(rx, ry) + 2, co = Math.cos(rot), si = Math.sin(rot);
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const ux = x + .5 - cx, uy = y + .5 - cy, a = (ux * co + uy * si), b = (-ux * si + uy * co);
      const d = Math.hypot(a / rx, b / ry);
      if (d <= 1) { const nx = ux / Math.max(rx, ry) * 1, ny = uy / Math.min(ry, m) * 1, nz = Math.sqrt(Math.max(0, 1 - d * d));
        this.set(x, y, this.tom(r, nx * LX + ny * LY + nz * LZ));
      } else if (contorno && Math.hypot(a / (rx + 1), b / (ry + 1)) <= 1) this.set(x, y, r[0]);
    }
    return this;
  }
  /* polígono: c é uma cor, ou uma rampa com degradê vertical pontilhado */
  poli(pts, c, contorno) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= y1; y++) {
      const xs = [], yy = y + .5;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < xs[i + 1]; x++)
        this.set(x, y, typeof c === 'number' ? c : this.dither(c, 1 - (y - y0) / (y1 - y0 || 1), x, y));
    }
    if (contorno !== undefined) for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
      this.linha(a[0], a[1], b[0], b[1], contorno); }
    return this;
  }
  dither(r, t, x, y) { const v = clamp(t, 0, .999) * (r.length - 1), i = Math.floor(v);
    return r[Math.min(r.length - 1, i + (v - i > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))]; }
  /* caixa metálica: brilho em cima, sombra embaixo */
  caixa(x, y, w, h, r) {
    const n = r.length;
    this.ret(x, y, w, h, r[0]).ret(x + 1, y + 1, w - 2, h - 2, r[Math.ceil((n - 1) / 2)]);
    if (h > 4) { this.ret(x + 1, y + 1, w - 2, Math.max(1, Math.round(h * .16)), r[n - 1]); const s = Math.max(1, Math.round(h * .25)); this.ret(x + 1, y + h - 1 - s, w - 2, s, r[1]); }
    return this;
  }
  arte(linhas, pal, x, y) {
    linhas.forEach((l, j) => { for (let i = 0; i < l.length; i++) { const c = pal[l[i]]; if (c) this.set(x + i, y + j, c); } }); return this;
  }
  /* carimba outro Px girado em torno de (px,py) */
  girado(o, x, y, px, py, ang, esp = false) {
    const co = Math.cos(ang), si = Math.sin(ang), m = Math.ceil(Math.hypot(o.w, o.h));
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
      let u = Math.floor(i * co + j * si + px + .5); const v = Math.floor(-i * si + j * co + py + .5);
      if (esp) u = o.w - 1 - u; const c = o.get(u, v); if (c) this.set(Math.round(x) + i, Math.round(y) + j, c);
    }
    return this;
  }
  cola(o, x, y, f) { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = o.d[j * o.w + i]; if (c) this.set(x + i, y + j, f ? f(c) : c); } return this; }
  contorno(c) {
    const s = this.d.slice(), w = this.w, h = this.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!s[y * w + x] &&
      ((x && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x]))) this.d[y * w + x] = c;
    return this;
  }
  neblina(c, t) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = mistura(this.d[i], c, typeof t === 'number' ? t : t(Math.floor(i / this.w))); return this; }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0); return c;
  }
  sprite(ox, oy) { const c = this.canvas(); return { c, w: this.w, h: this.h, ox, oy, px: this }; }
}

/* desenha sprite com espelho e clarão de dano opcionais */
function carimbo(g, s, x, y, esq = false, clarao = false) {
  let c = s.c;
  if (clarao) c = s.branco ||= (() => { const k = document.createElement('canvas'); k.width = s.w; k.height = s.h; const q = k.getContext('2d');
    q.drawImage(s.c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,240,200,.8)'; q.fillRect(0, 0, s.w, s.h); return k; })();
  x = Math.round(x); y = Math.round(y);
  if (esq) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -s.ox, -s.oy); g.restore(); }
  else g.drawImage(c, x - s.ox, y - s.oy);
}

/* ---------- fonte 5x7 com acentos ---------- */
const GLIFOS = { A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e', J: '72222ic',
  K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hppljjh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe',
  V: 'hhhhha4', W: 'hhhllrh', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv', 0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he',
  6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c', '.': '00000cc', ',': '0000448', ';': '0cc0448', '!': '4444404', '?': 'eh12404', '-': '000e000', ':': '0cc0cc0',
  '/': '01248g0', '%': 'op248j3', '+': '044v440', '(': '2488842', ')': '8422248', "'": '4480000', '"': 'aa00000', '>': '8421248', '<': '248g842', '*': '04lel40',
  '=': '00v0v00', '$': '4fke5u4', '|': '4444444', '^': '4el4444', '_': '000000v' };
const ACENTOS = { '\u0301': [[3, -3], [2, -2]], '\u0300': [[1, -3], [2, -2]], '\u0302': [[2, -3], [1, -2], [3, -2]], '\u0303': [[1, -3], [3, -2], [0, -2], [2, -2], [4, -3]], '\u0327': [[2, 7], [3, 8], [2, 8]] };
function pontosTexto(s) {
  const pts = []; let x = -6;
  for (const ch of s.toUpperCase().normalize('NFD')) {
    if (ACENTOS[ch]) { for (const [a, b] of ACENTOS[ch]) pts.push([x + a, b]); continue; }
    x += 6; const g = GLIFOS[ch]; if (!g) continue;
    for (let j = 0; j < 7; j++) { const v = parseInt(g[j], 32); for (let i = 0; i < 5; i++) if (v >> (4 - i) & 1) pts.push([x + i, j, ch === 'D' && !i && j % 6 === 0]); }
  }
  return { pts, w: Math.max(0, x + 5) };
}
const cacheTexto = new Map();
function texto(g, s, x, y, c = '#fff', o = {}) {
  const esc = o.esc || 1, ch = s + '|' + c + '|' + esc + '|' + (o.borda || '');
  let t = cacheTexto.get(ch);
  if (!t) {
    if (cacheTexto.size > 500) cacheTexto.clear();
    const { pts, w } = pontosTexto(String(s)); t = document.createElement('canvas'); t.width = (w + 4) * esc; t.height = 15 * esc; t.tw = w * esc;
    const q = t.getContext('2d'); const p = (a, b, k) => { q.fillStyle = k; for (const [i, j] of pts) q.fillRect((i + 1 + a) * esc, (j + 4 + b) * esc, esc, esc); };
    const bd = o.borda || '#120a10'; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 2; b++) p(a, b, bd);
    p(0, 0, c); cacheTexto.set(ch, t);
  }
  const al = o.al || 'e'; if (al === 'c') x -= t.tw / 2; else if (al === 'd') x -= t.tw;
  g.drawImage(t, Math.round(x - esc), Math.round(y - 4 * esc));
}
/* letreiro: amplia a fonte suavizando as diagonais e aplica metal, borda e volume */
function letreiro(s, passos, cores, borda = '#1a0508', fundo = '#5a0a10') {
  const { pts, w } = pontosTexto(s); let gw = w + 2, gh = 13, m = new Uint8Array(gw * gh); for (const [x, y] of pts) m[(y + 3) * gw + x + 1] = 1;
  for (let k = 0; k < passos; k++) {
    const n = new Uint8Array(gw * gh * 4), q = (x, y) => x < 0 || y < 0 || x >= gw || y >= gh ? 0 : m[y * gw + x];
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const p = q(x, y), a = q(x, y - 1), b = q(x + 1, y), c = q(x - 1, y), d = q(x, y + 1), W2 = gw * 2;
      n[y * 2 * W2 + x * 2] = c === a && c !== d && a !== b ? a : p; n[y * 2 * W2 + x * 2 + 1] = a === b && a !== c && b !== d ? b : p;
      n[(y * 2 + 1) * W2 + x * 2] = d === c && d !== b && c !== a ? c : p; n[(y * 2 + 1) * W2 + x * 2 + 1] = b === d && b !== a && d !== c ? d : p; }
    m = n; gw *= 2; gh *= 2;
  }
  const e = 1 << passos; for (const [x, y, reto] of pts) if (reto) for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) m[((y + 3) * e + j) * gw + (x + 1) * e + i] = 1; // canto vivo do D
  const p = new Px(gw + 8, gh + 10), q = (x, y) => x >= 0 && y >= 0 && x < gw && y < gh && m[y * gw + x], r = cores.map(cor), bo = cor(borda), fu = cor(fundo);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (q(x, y)) for (let j = -1; j <= 5; j++) for (let i = -2; i <= 2; i++) p.set(x + 3 + i, y + 3 + j, bo);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (q(x, y)) for (let j = 1; j <= 3; j++) p.set(x + 3, y + 3 + j, fu);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (q(x, y)) {
    const t = clamp(1 - (y - 3 * e) / (7 * e), 0, 1); let c = p.dither(r, t, x, y);
    if (!q(x, y - 1)) c = cor('#fffbe0'); p.set(x + 3, y + 3, c);
  }
  return p.sprite(p.w >> 1, 0);
}
