'use strict';
/* Chefes: cada um tem entrada, ciclo de ataques anunciados e fase furiosa abaixo de 45% de vida. */
class Chefe {
  constructor(nome, hp) { Object.assign(this, { nome, hp, max: hp, t: 0, est: 'entra', flash: 0, fim: 0, n: 0, lado: -1 }); this.ax = M.f.largura - W; Som.ef('sirene'); }
  get furia() { return this.hp < this.max * .45; }
  get pisca() { return this.flash > 0 && M.t % 8 < 2; }
  muda(e) { this.est = e; this.t = 0; this.n = 0; }
  ferir(d, x, y) { if (this.est === 'entra' || this.fim) return; this.hp -= d; this.flash = 3; if (Math.random() < .5) Som.ef('metal'); particulas(x, y, 3, ['#ffe27a', '#fff', '#f98b1c'], 2); if (this.hp <= 0) { this.hp = 0; this.fim = 1; M.balas = M.balas.filter(b => b.dono === 'p'); for (const i of [...M.inim]) ferirInim(i, 99, 'boom', 1); Som.musica(null); } }
  area(x, y, r, d) { for (const c of this.caixas()) if (x + r > c.x && x - r < c.x + c.w && y + r > c.y && y - r < c.y + c.h) { this.ferir(d, x, y); return; } }
  acerta(b) { return this.caixas().some(c => b.x > c.x && b.x < c.x + c.w && b.y > c.y && b.y < c.y + c.h); }
  passo() {
    this.t++; if (this.flash) this.flash--;
    if (this.fim) { this.fim++; if (this.fim % 7 === 0 && this.fim < 150) { const c = this.caixas()[0]; explodir(rnd(c.x, c.x + c.w), rnd(c.y, c.y + c.h), 0, 0, 'p', rnd(.7, 1.3)); } this.caindo(); if (this.fim === 160) { const c = this.caixas()[0]; for (let i = 0; i < 4; i++) explodir(c.x + c.w * (i + .5) / 4, c.y + c.h * .6, 0, 0, 'p', 2); M.clarao = 16; M.treme = 22; J.ganhar(10000, this.x, this.y - 60); } if (this.fim > 162) { M.chefe = null; M.moveis = []; Jogo.vencerFase(); } return; }
    this.agir(); if (this.furia && M.t % 9 === 0) { const c = this.caixas()[0]; fxAnim(FX.poeira, rnd(c.x, c.x + c.w), c.y + 8, 5, { vy: -.8 }); }
  }
  caindo() { }
  mira(x, y) { return Math.atan2(J.y - 20 - y, J.x - x); }
  tiro(x, y, a, v = 3.2, d = 11, o = {}) { M.balas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dano: d, dono: 'e', vida: 220, ...o }); }
}
class Caveirao extends Chefe {
  constructor() { super('CAVEIRÃO', 260); this.x = this.ax + W + 110; this.y = M.gy(this.x); this.ang = Math.PI; this.giro = 0; }
  caixas() { return [{ x: this.x - 72, y: this.y - 64, w: 150, h: 58 }]; }
  agir() {
    const casa = this.ax + W - 92; let v = 0; const tx = this.x + 20, ty = this.y - 74; let d = this.mira(tx, ty) - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); this.ang += clamp(d, -.045, .045);
    M.moveis = [this.roof ||= { x: 0, y: 0, w: 96 }]; this.roof.x = this.x - 26; this.roof.y = this.y - 66;
    switch (this.est) {
      case 'entra': v = -1.4; if (this.x <= casa) this.muda('torre'); break;
      case 'torre': if (this.t > 40 && this.t < 150 && this.t % (this.furia ? 9 : 13) === 0) { Som.tiro('ak47'); const a = this.ang + rnd(-.1, .1), x = tx + Math.cos(a) * 24, y = ty + Math.sin(a) * 24; this.tiro(x, y, a, 3.4, 10); fxAnim(FX.clarao, x, y, 1, { rot: a }); } if (this.t > 180) this.muda(['morteiro', 'tropa', 'ram'][this.ciclo = ((this.ciclo ?? -1) + 1) % 3]); break;
      case 'morteiro': if (this.t > 20 && this.t % 24 === 0 && this.n < (this.furia ? 6 : 4)) { this.n++; Som.tiro('canhao'); const q = 74, alvo = J.x + rnd(-50, 50); M.bombas.push({ x: this.x, y: this.y - 70, vx: (alvo - this.x) / q, vy: -G * q / 2 * .86, t: 0, dono: 'e', s: FX.foguete, toca: 1 }); fxAnim(FX.boomP, this.x, this.y - 72, 1); } if (this.t > 190) this.muda('torre'); break;
      case 'tropa': if (this.t === 30) { entrar('glock', 'R'); entrar('mp5', 'R'); if (this.furia) entrar('glock', 'L'); } if (this.t > 110) this.muda('torre'); break;
      case 'ram': if (this.t < 55) { this.farol = this.t % 10 < 5; v = Math.sin(this.t) * .6; if (this.t === 5) Som.ef('sirene'); } else if (!this.volta) { this.farol = true; v = -4.6; if (M.t % 4 === 0) fxAnim(FX.poeira, this.x + 60, this.y, 4); if (Math.abs(J.x - this.x) < 84 && J.y > this.y - 52) J.ferir(28, -1); if (this.x < this.ax + 190) { this.volta = true; M.treme = 8; } } else { v = 1.5; this.farol = false; if (this.x >= casa) { this.volta = false; this.muda('torre'); } } break;
    }
    this.x += v; this.giro += v * .09; if (!J.veic && !J.movel && Math.abs(J.x - this.x) < 80 && J.y > this.y - 54) J.x = this.x - 82;
  }
  desenhar(g) { const y = this.y + (M.t >> 2 & 1), f = ((Math.floor(-this.giro * 4) % 4) + 4) % 4; carimbo(g, VEIC.torre[((Math.round(this.ang / TAU * 24) % 24) + 24) % 24], this.x + 20, y - 74, false, this.pisca); carimbo(g, VEIC.caveirao, this.x, y, true, this.pisca); for (const q of [56, 22, -40]) carimbo(g, VEIC.rodaG[f], this.x + q, this.y - 12); if (this.farol) { g.fillStyle = 'rgba(255,240,150,.35)'; g.beginPath(); g.moveTo(this.x - 64, this.y - 30); g.lineTo(this.x - 210, this.y - 62); g.lineTo(this.x - 210, this.y); g.fill(); } }
}
class Heli extends Chefe {
  constructor() { super('ÁGUIA NEGRA', 300); this.x = this.ax + W + 120; this.y = 66; this.alvo = this.ax + 340; }
  caixas() { return [{ x: this.x - 46, y: this.y - 22, w: 92, h: 44 }, { x: this.x - 90 * this.lado - (this.lado > 0 ? 0 : 50), y: this.y - 20, w: 50, h: 18 }]; }
  agir() {
    const bal = Math.sin(M.t * .05) * 7; let ty = 68; const nx = this.x + this.lado * 30, ny = this.y + 18;
    switch (this.est) {
      case 'entra': this.x -= 1.9; if (this.x < this.alvo) this.muda('metralha'); break;
      case 'metralha': this.x += clamp(this.ax + (J.x - this.ax < W / 2 ? 350 : 130) - this.x, -1.5, 1.5); this.lado = J.x > this.x ? 1 : -1; if (this.t > 50 && this.t % 46 < 20 && this.t % 5 === 0) { Som.tiro('ak47'); const a = this.mira(nx, ny) + rnd(-.05, .05); this.tiro(nx, ny, a, 3.5, 10); fxAnim(FX.clarao, nx, ny, 1, { rot: a }); } if (this.t > 240) this.muda(['bombas', 'foguetes', 'tropa'][this.ciclo = ((this.ciclo ?? -1) + 1) % 3]); break;
      case 'bombas': { ty = 50; if (this.t === 1) this.dir = this.x > this.ax + W / 2 ? -1 : 1; this.lado = this.dir; this.x += this.dir * (this.furia ? 3.3 : 2.6); if (this.t % (this.furia ? 15 : 20) === 0 && M.naTela(this.x)) { Som.ef('joga'); M.bombas.push({ x: this.x, y: this.y + 24, vx: this.dir * .6, vy: 1, t: 0, dono: 'e', s: FX.granada, toca: 1, gr: 1.2 }); } if ((this.dir < 0 && this.x < this.ax + 60) || (this.dir > 0 && this.x > this.ax + W - 60)) { if (++this.n >= (this.furia ? 3 : 2)) this.muda('metralha'); else this.dir *= -1; } break; }
      case 'foguetes': { const c = this.ax + (J.x > this.ax + W / 2 ? 90 : W - 90); this.x += clamp(c - this.x, -2.2, 2.2); this.lado = J.x > this.x ? 1 : -1; ty = clamp(J.y - 56, 60, 130); if (this.t > 60 && this.t % 38 === 0 && this.n < (this.furia ? 5 : 3)) { this.n++; Som.tiro('canhao'); const a = this.mira(this.x, this.y + 20); M.bombas.push({ x: this.x + this.lado * 34, y: this.y + 20, vx: Math.cos(a) * 3.3, vy: Math.sin(a) * 3.3, t: 0, dono: 'e', s: FX.foguete, tiro: 2, hp: 1 }); fxAnim(FX.boomP, this.x + this.lado * 30, this.y + 20, 1); } if (this.t > 280) this.muda('metralha'); break; }
      case 'tropa': this.x += clamp(this.ax + 240 - this.x, -1.6, 1.6); if (this.t === 70 || this.t === 100 || (this.furia && this.t === 130)) { const i = new Inimigo(['mp5', 'glock', 'escudo'][this.n++ % 3], this.x + rnd(-24, 24), this.y + 30, { desce: true, est: 'anda', esp: 60 }); M.inim.push(i); } if (this.t > 170) this.muda('metralha'); break;
    }
    this.y += clamp(ty + bal - this.y, -1.4, 1.4); if (M.t % 11 === 0) Som.ruido(.05, .13, 300, 120);
  }
  caindo() { this.y = Math.min(this.y + .45, M.gy(this.x) - 26); this.x += this.lado * .3; }
  desenhar(g) { carimbo(g, VEIC.heli[this.lado < 0 ? 1 : 0], this.x, this.y, this.lado < 0, this.pisca); const r = [84, 60, 26, 60][M.t >> 1 & 3], x = this.x | 0, y = this.y - 33 | 0; g.fillStyle = '#10131a'; g.fillRect(x - r, y, r * 2, 2); g.fillStyle = 'rgba(190,210,230,.3)'; g.fillRect(x - 84, y - 1, 168, 3); const tx = x - this.lado * 86, a = M.t * .9; g.strokeStyle = '#10131a'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - Math.cos(a) * 11, y + 15 - Math.sin(a) * 11); g.lineTo(tx + Math.cos(a) * 11, y + 15 + Math.sin(a) * 11); g.stroke(); }
}
class Touro extends Chefe {
  constructor() { super('TOURO DE OURO', 480); this.x = this.ax + W + 130; this.y = M.gy(this.x); this.pulo = 0; this.fase = 0; this.ondas = []; this.feixe = null; }
  caixas() { const s = this.lado, b = this.est === 'investe' ? 14 : 0; return [{ x: this.x - 74, y: this.y - 106 - this.pulo, w: 134, h: 92 }, { x: s > 0 ? this.x + 44 : this.x - 100, y: this.y - 102 + b - this.pulo, w: 56, h: 52 }, { x: this.x - 24, y: this.y - 138 - this.pulo, w: 48, h: 40 }]; }
  olho() { return [this.x + this.lado * 75, this.y - 82 - this.pulo]; }
  agir() {
    const E = this.ax + 112, D = this.ax + W - 112; let anda = 0;
    switch (this.est) {
      case 'entra': anda = -1.5; if (this.t === 30) { Som.ef('mugido'); M.treme = 10; } if (this.x <= D) { this.muda('pausa'); Jogo.faixa('TEMPO É DINHEIRO!'); } break;
      case 'pausa': if (this.t > (this.furia ? 34 : 62)) this.muda(['moedas', 'investe', 'laser', 'pisao', 'tropa', 'investe'][this.ciclo = ((this.ciclo ?? -1) + 1) % 6]); break;
      case 'moedas': if (this.t > 24 && this.t % (this.furia ? 7 : 10) === 0 && this.n < 14) { this.n++; Som.ef('sino'); M.bombas.push({ x: this.x, y: this.y - 128, vx: this.lado * rnd(.9, 4.4), vy: rnd(-6, -3.6), t: 0, dono: 'e', moeda: 1, hp: 1 }); } if (this.t > 185) this.muda('pausa'); break;
      case 'investe': if (this.t < 58) { if (this.t === 4) Som.ef('mugido'); if (this.t % 12 === 0) fxAnim(FX.poeira, this.x - this.lado * 50, this.y, 4); } else { const v = this.furia ? 5.6 : 4.6; anda = this.lado * v; if (M.t % 5 === 0) { fxAnim(FX.poeira, this.x - this.lado * 60, this.y, 4); M.treme = Math.max(M.treme, 3); } if (Math.abs(J.x - this.x) < 92 && J.y > this.y - 76) J.ferir(30, this.lado); if ((this.lado < 0 && this.x <= E) || (this.lado > 0 && this.x >= D)) { M.treme = 12; Som.explode(.8); this.lado *= -1; this.muda('pausa'); } } break;
      case 'laser': { if (this.t === 10) Som.ef('carga'); const [ox, oy] = this.olho(), k = clamp((this.t - 60) / 74, 0, 1), alvo = ox + this.lado * lerp(16, 300, k), cy = M.gy(alvo); this.feixe = this.t > 14 && this.t < 140 ? { ox, oy, tx: alvo, ty: cy, on: this.t > 60 } : null; if (this.feixe && this.feixe.on) { if (this.t % 6 === 0) { Som.ef('laser'); fxAnim(FX.boomP, alvo, cy - 4, 2); M.treme = Math.max(M.treme, 3); } const dx = alvo - ox, dy = cy - oy, q = clamp(((J.x - ox) * dx + (J.y - 18 - oy) * dy) / (dx * dx + dy * dy), 0, 1); if (Math.hypot(J.x - ox - dx * q, J.y - 18 - oy - dy * q) < 13) J.ferir(22, this.lado); } if (this.t > 160) this.muda('pausa'); break; }
      case 'pisao': { const q = this.t % 62; if (q < 34) this.pulo = Math.sin(q / 34 * Math.PI) * 46; else { if (this.pulo) { this.pulo = 0; M.treme = 14; Som.explode(1); for (const s of [-1, 1]) this.ondas.push({ x: this.x + s * 50, s, t: 0 }); } } if (this.t > (this.furia ? 185 : 123)) { this.pulo = 0; this.muda('pausa'); } break; }
      case 'tropa': if (this.t === 20) { entrar('mp5', 'C'); entrar('glock', this.lado < 0 ? 'L' : 'R'); if (this.furia) entrar('escudo', 'L'); } if (this.t > 90) this.muda('pausa'); break;
    }
    if (this.est !== 'laser') this.feixe = null; this.x += anda; this.anda = anda; this.fase += Math.abs(anda) * .055;
    for (const o of this.ondas) { o.t++; o.x += o.s * 2.9; if (o.t % 5 === 0) fxAnim(FX.boomP, o.x, M.gy(o.x) - 4, 1); if (Math.abs(o.x - J.x) < 11 && J.y > M.gy(o.x) - 20) J.ferir(20, o.s); } this.ondas = this.ondas.filter(o => o.t < 110 && M.naTela(o.x));
    if (!J.veic && this.est !== 'investe' && Math.abs(J.x - this.x) < 74 && J.y > this.y - 40 && this.pulo > 6) J.ferir(20, Math.sign(J.x - this.x) || 1);
  }
  desenhar(g) {
    const s = this.est === 'investe' && this.t < 58 ? VEIC.touroAbaixa : this.anda ? VEIC.touro[Math.floor(this.fase) % 6] : VEIC.touroP, tr = this.est === 'investe' && this.t < 58 ? (M.t & 1) : 0; carimbo(g, s, this.x + tr, this.y - this.pulo, this.lado < 0, this.pisca);
    if (this.furia && M.t % 8 < 4) { const [x, y] = this.olho(); g.fillStyle = 'rgba(255,40,20,.6)'; g.fillRect(x - 6, y - 2, 12, 5); }
    if (this.feixe) { const f = this.feixe; for (const [w, c] of f.on ? [[9, 'rgba(255,50,20,.45)'], [5, '#ff5a2a'], [2, '#fff3c8']] : [[1, M.t % 6 < 3 ? '#ff5a3a' : '#ffd0a0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(f.ox, f.oy); g.lineTo(f.tx, f.ty); g.stroke(); } }
  }
}
const CHEFES = { caveirao: Caveirao, heli: Heli, touro: Touro };
