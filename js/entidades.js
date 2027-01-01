'use strict';
/* Física, jogador, inimigos, projéteis, baús, presos e trator. Posição (x, y) é sempre a dos pés. */
const G = .27;
const M = { // mundo da missão em curso
  limpar(f) { Object.assign(this, { f, inim: [], balas: [], bombas: [], fx: [], textos: [], objs: [], baus: [], presos: [], itens: [], fogo: [], mortos: [], veic: null, chefe: null, cam: 0, camMax: f.largura - W, trava: null, treme: 0, clarao: 0, t: 0, parado: 0, siga: 0, suprimento: 0, moveis: [] }); },
  gy(x) { return alturaChao(this.f.chao, x); },
  plats() { return this.f.plats; },
  naTela(x, m = 20) { return x > this.cam - m && x < this.cam + W + m; },
};
function naAgua(e) { return M.f.agua.find(a => e.x > a[0] && e.x < a[1] && e.y > a[2] + 3); }
function fisica(e, g = G) {
  e.x += e.vx;
  if (e.ignora > 0) e.ignora--;
  if (e.chao && e.vy >= 0) {
    if (e.movel) { const m = e.movel; if (M.moveis.includes(m) && e.x > m.x && e.x < m.x + m.w) { e.y = m.y; return; } e.movel = null; e.chao = false; }
    else if (e.plat) { const p = e.plat; if (e.x > p[0] - 3 && e.x < p[0] + p[2] + 3) { e.y = p[1]; e.vy = 0; return; } e.plat = null; const c = M.gy(e.x); if (c - e.y < 9) { e.y = c; return; } e.chao = false; }
    else { const p = !e.ignora && M.plats().find(p => e.x > p[0] && e.x < p[0] + p[2] && Math.abs(p[1] - e.y) < 6); if (p) { e.plat = p; e.y = p[1]; return; } e.y = M.gy(e.x); e.vy = 0; return; }
  }
  const y0 = e.y; e.vy = Math.min(e.vy + g, 7); e.y += e.vy; e.chao = false;
  if (e.vy > 0) {
    if (!e.ignora) { for (const p of M.plats()) if (e.x > p[0] - 2 && e.x < p[0] + p[2] + 2 && y0 <= p[1] + 1 && e.y >= p[1]) { e.y = p[1]; e.vy = 0; e.chao = true; e.plat = p; return; }
      if (e === J) for (const m of M.moveis) if (e.x > m.x && e.x < m.x + m.w && y0 <= m.y + 3 && e.y >= m.y) { e.y = m.y; e.vy = 0; e.chao = true; e.movel = m; return; } }
    const c = M.gy(e.x); if (e.y >= c) { e.y = c; e.vy = 0; e.chao = true; e.plat = null; }
  }
}
/* ---------- efeitos ---------- */
function fxAnim(q, x, y, v = 2, o = {}) { M.fx.push({ q, x, y, v, t: 0, vx: 0, vy: 0, ...o }); }
function particulas(x, y, n, cs, f = 2, g = .15, v = 40) { for (let i = 0; i < n && M.fx.length < 260; i++) M.fx.push({ p: cs[Math.random() * cs.length | 0], x, y, vx: rnd(-f, f), vy: rnd(-f, f * .5) - f * .3, g, t: 0, vida: v * rnd(.5, 1), s: Math.random() < .3 ? 2 : 1 }); }
function flutua(s, x, y, c = '#ffe27a', v = 60) { M.textos.push({ s, x, y, c, v, t: 0 }); }
function explodir(x, y, raio, dano, dono, gr = 1) {
  fxAnim(gr > 1 ? FX.boomG : gr < 1 ? FX.boomP : FX.boom, x, y, 2); M.treme = Math.max(M.treme, 4 + gr * 4); if (gr > 1) M.clarao = 5; Som.explode(gr);
  particulas(x, y - 6, 14 * gr, ['#ffd24a', '#f98b1c', '#443c39', '#8b807a'], 3.4);
  if (!dano) return;
  const perto = (a, b, m = 0) => Math.hypot(a - x, b - y) < raio + m;
  if (dono !== 'e') { for (const i of M.inim) if (perto(i.x, i.y - 20, 8)) ferirInim(i, dano, 'boom', Math.sign(i.x - x) || 1); if (M.chefe) M.chefe.area(x, y, raio, dano); for (const p of M.presos) if (!p.solto && perto(p.x, p.y - 10)) soltarPreso(p); }
  for (const o of M.objs) if (o.hp > 0 && perto(o.x, o.y - 12, 8)) ferirObj(o, dano);
  if (dono !== 'p' && perto(J.x, J.y - 18, 4)) J.ferir(dono === 'n' ? 18 : 26, Math.sign(J.x - x) || 1);
}
/* ---------- jogador ---------- */
const J = {
  novoJogo() { Object.assign(this, { armas: ['deagle'], arma: 'deagle', mun: { deagle: { p: 15, r: 125 } }, molotov: 10, vidas: 3, pontos: 0, abates: 0, resgates: 0, baus: 0, usouCont: 0 }); },
  nascer(x, y, queda) { Object.assign(this, { x, y, vx: 0, vy: 0, chao: false, plat: null, movel: null, ignora: 0, lado: 1, ang: 0, hp: 100, inv: 130, morto: 0, cad: 0, rec: 0, recarga: 0, faca: 0, joga: 0, anim: 0, baixo: false, veic: null, combo: 0, comboT: 0, festa: 0, avisoT: 0 }); if (queda) this.y = -10; },
  get A() { return ARMAS[this.arma]; },
  caixa() { const h = this.baixo ? 24 : 38; return { x: this.x - 7, y: this.y - h, w: 14, h: h - 1 }; },
  trocar(k) { if (!this.armas.includes(k) || k === this.arma || this.faca) return; this.arma = k; this.recarga = 0; this.cad = 8; Som.ef('vazio'); flutua(ARMAS[k].nome, this.x, this.y - 52, '#fff', 40); },
  ganhar(pts, x, y) { this.pontos += pts; if (x !== undefined) flutua('' + pts, x, y, '#fff', 45); },
  passo() {
    const E = Entrada; M.t++;
    if (this.inv > 0) this.inv--; if (this.cad > 0) this.cad--; if (this.rec > 0) this.rec--; if (this.comboT > 0 && !--this.comboT) this.combo = 0;
    if (this.morto) { this.morto++; fisica(this); this.vx *= .95; if (this.morto > 110) Jogo.aposMorte(); return; }
    if (this.festa) { this.festa++; this.vx = 0; fisica(this); return; }
    if (this.veic) return this.veic.passo();
    const mm = E.mouse.modo, mx = E.mouse.x + M.cam, h = (E.tem('dir') ? 1 : 0) - (E.tem('esq') ? 1 : 0);
    this.baixo = E.tem('baixo') && this.chao;
    const ag = naAgua(this), v = (this.baixo ? .85 : 2.05) * (ag ? .72 : 1); this.vx = this.faca > 6 && this.chao ? 0 : lerp(this.vx, h * v, this.chao ? .5 : .22);
    if (mm) this.lado = mx >= this.x ? 1 : -1; else if (h) this.lado = h;
    let alvo; if (mm) { alvo = Math.atan2(E.mouse.y - (this.y - (this.baixo ? 18 : 27)), Math.abs(mx - this.x)); alvo = clamp(alvo, -Math.PI / 2, this.chao ? (this.plat ? .9 : .45) : Math.PI / 2); if (this.baixo) alvo = clamp(alvo, -.8, .3); }
    else alvo = E.tem('cima') ? (h ? -Math.PI / 4 : -Math.PI / 2) : E.tem('baixo') && !this.chao ? Math.PI / 2 : 0;
    this.ang += clamp(alvo - this.ang, -.42, .42);
    if (E.bateu('pulo') && this.chao) { if (E.tem('baixo') && (this.plat || this.movel)) { this.ignora = 12; this.plat = this.movel = null; this.chao = false; this.y += 2; } else { this.vy = -5.75; this.chao = false; this.plat = this.movel = null; Som.ef('pulo'); fxAnim(FX.poeira, this.x, this.y, 4); } }
    if (!this.chao && this.vy < -2 && !E.tem('pulo')) this.vy += .3; // pulo curto
    const ar = !this.chao; fisica(this); if (ar && this.chao) { Som.ef('chao'); fxAnim(FX.poeira, this.x, this.y, 4); }
    this.x = clamp(this.x, M.cam + 10, Math.min(M.cam + W - 10, M.f.largura - 10));
    this.anim += Math.abs(this.vx) > .3 && this.chao ? Math.abs(this.vx) * .135 : 0;
    if (ag && this.chao && Math.abs(this.vx) > .5 && M.t % 7 === 0) particulas(this.x, ag[2], 4, ['#dff6ff', '#8fd0e0'], 1.3);
    ORDEM.forEach((k, i) => { if (E.bateu('a' + (i + 1))) this.trocar(k); }); if (E.bateu('troca')) { const i = this.armas.indexOf(this.arma); this.trocar(this.armas[(i + 1) % this.armas.length]); }
    const m = this.mun[this.arma];
    if (this.recarga) { if (!--this.recarga) { const n = Math.min(this.A.pente - m.p, m.r); m.p += n; m.r -= n; } } else if ((E.bateu('recarga') && m.p < this.A.pente && m.r > 0) || (!m.p && m.r > 0)) { this.recarga = this.A.rec; Som.ef('recarga'); }
    if (this.faca && ++this.faca > 16) this.faca = 0; if (this.joga && ++this.joga > 16) this.joga = 0;
    if (E.tem('tiro') && !this.faca && !this.joga) this.atirar(m);
    if (this.faca === 4) { Som.ef('faca'); const c = { x: this.x + (this.lado > 0 ? 0 : -32), y: this.y - 42, w: 32, h: 42 }; for (const i of M.inim) if (sobrepoe(c, i.caixa())) { ferirInim(i, 12, 'faca', this.lado); this.ganhar(100, i.x, i.y - 46); } for (const o of M.objs) if (o.hp > 0 && o.tipo !== 'barril' && sobrepoe(c, { x: o.x - 12, y: o.y - 24, w: 24, h: 24 })) ferirObj(o, 5); if (M.chefe) M.chefe.area(this.x + this.lado * 18, this.y - 20, 14, 4); }
    if (E.bateu('bomba') && !this.joga && !this.faca) { if (this.molotov > 0) { this.joga = 1; this.molotov--; Som.ef('joga'); } else this.aviso('SEM MOLOTOV'); }
    if (this.joga === 6) { const a = this.ang; M.bombas.push({ x: this.x + this.lado * 8, y: this.y - 34, vx: this.lado * (2.9 + Math.cos(a) * .7) + this.vx * .35, vy: -3.4 + Math.sin(a) * 2, t: 0, dono: 'p', s: FX.molotov }); }
    for (const p of M.presos) if (!p.solto && Math.abs(p.x - this.x) < 16 && Math.abs(p.y - this.y) < 22) soltarPreso(p);
    if (E.bateu('usar')) { const b = M.baus.find(b => !b.aberto && Math.abs(b.x - this.x) < 30 && Math.abs(b.y - this.y) < 60); const v = M.veic; if (b) { if (b.faltam() === 0 && b.pousou) abrirBau(b); else { Som.ef('vazio'); this.aviso('ELIMINE OS GUARDAS: ' + b.faltam()); } } else if (v && v.hp > 0 && Math.abs(v.x - this.x) < 44) v.entrar(); }
    if (this.avisoT > 0) this.avisoT--;
  },
  aviso(s) { if (this.avisoT > 0) return; this.avisoT = 50; flutua(s, this.x, this.y - 54, '#ff9a7a', 50); },
  atirar(m) {
    const perto = Entrada.bateu('tiro') || this.cad === 0 ? M.inim.find(i => !i.desce && Math.abs(i.x - this.x - this.lado * 13) < 15 && Math.abs(i.y - this.y) < 26) : null;
    const total = this.armas.reduce((s, k) => s + this.mun[k].p + this.mun[k].r, 0);
    if (perto && this.cad === 0) { this.faca = 1; this.cad = 16; return; }
    if (!total) { if (Entrada.bateu('tiro')) { this.faca = 1; this.aviso('SEM MUNIÇÃO: FACA!'); } return; }
    if (!m.p && !m.r) { this.trocar(this.armas.slice().reverse().find(k => this.mun[k].p + this.mun[k].r > 0)); return; }
    if (this.recarga || this.cad || !m.p) return;
    const A = this.A, a = Math.round(this.ang / PASSOS_ANG) * PASSOS_ANG, [nome, f] = this.pose(), b = bocaCano(nome, f, this.arma, a, this.lado), e = this.ang + rnd(-A.esp, A.esp);
    m.p--; this.cad = A.cad; this.rec = 3; M.treme = Math.max(M.treme, A.treme); Som.tiro(this.arma);
    const x = this.x + b[0], y = this.y + b[1]; M.balas.push({ x, y, vx: Math.cos(e) * A.vel * this.lado, vy: Math.sin(e) * A.vel, dano: A.dano, dono: 'p', vida: 62, fura: A.fura ? [] : null, arma: this.arma });
    fxAnim(FX.clarao, x, y, 1, { rot: this.lado > 0 ? this.ang : Math.PI - this.ang, pre: 1 });
    M.fx.push({ p: '#e0b040', x: this.x + this.lado * 6, y: this.y - 28, vx: -this.lado * rnd(.6, 1.6), vy: rnd(-2.6, -1.6), g: .2, t: 0, vida: 34, s: 2, quica: 1 });
  },
  pose() { const f = Math.floor(this.anim * 1.0) & 7; if (this.baixo) return Math.abs(this.vx) > .25 ? ['engatinha', f] : ['agacha', M.t >> 4 & 3]; if (!this.chao) return [this.vy < .5 ? 'sobe' : 'desce', M.t >> 2 & 3]; return Math.abs(this.vx) > .4 ? ['corre', f] : ['parado', M.t >> 4 & 3]; },
  ferir(d, dir) {
    if (this.inv > 0 || this.morto || this.festa || Jogo.semDano) return; if (this.veic) return this.veic.ferir(d);
    this.hp -= Jogo.dif === 1 ? 999 : Jogo.dif === 2 ? d * .55 : d; this.inv = 55; M.treme = 6; particulas(this.x, this.y - 24, 7, ['#c0161c', '#7d0f16'], 2);
    if (this.hp <= 0) { this.hp = 0; this.morto = 1; this.vx = dir * 2; this.vy = -3.6; this.chao = false; this.plat = this.movel = null; this.recarga = 0; Som.ef('morre'); } else { Som.ef('dor'); this.vx = dir * 2.5; }
  },
  desenhar(g) {
    if (this.veic) return; if (this.inv > 0 && !this.morto && M.t % 6 < 2) return;
    if (this.morto) { if (this.morto > 70 && M.t % 6 < 3) return; return carimbo(g, soldadoMorto('heroi', clamp(this.morto / 7 | 0, 0, 4)), this.x, this.y, this.lado < 0); }
    if (this.festa) return carimbo(g, soldado('heroi', 'parado', this.festa >> 3 & 3, { t: 'festa', arma: this.arma, k: 0 }), this.x, this.y, this.lado < 0);
    const [n, f] = this.pose(), b = this.faca ? { t: 'faca', k: this.faca < 4 ? 0 : this.faca < 11 ? 1 : 2 } : this.joga ? { t: 'joga', k: this.joga < 5 ? 0 : this.joga < 10 ? 1 : 2 } : { t: 'mira', ang: this.recarga ? .45 : this.ang, arma: this.arma, rec: this.rec > 1 ? 1 : 0 };
    carimbo(g, soldado('heroi', n, f, b), this.x, this.y, this.lado < 0);
    if (this.recarga) { g.fillStyle = '#120a10'; g.fillRect(this.x - 13 | 0, this.y - 53 | 0, 26, 4); g.fillStyle = '#ffd24a'; g.fillRect((this.x | 0) - 12, (this.y | 0) - 52, 24 * (1 - this.recarga / this.A.rec), 2); }
  },
};
/* ---------- inimigos ---------- */
const TIPOS = { glock: { v: 'glock', arma: 'glock19', hp: 3, dist: 125, pts: 100 }, mp5: { v: 'mp5', arma: 'mp5', hp: 4.5, dist: 165, pts: 200 }, escudo: { v: 'mp5', arma: 'glock19', hp: 5, dist: 62, pts: 300 }, granada: { v: 'glock', arma: 'glock19', hp: 3.5, dist: 180, pts: 200 } };
class Inimigo {
  constructor(tipo, x, y, o = {}) { const T = TIPOS[tipo]; Object.assign(this, { tipo, T, x, y, vx: 0, vy: 0, chao: false, hp: T.hp, lado: -1, est: 'guarda', t: rnd(60) | 0, ang: 0, anim: rnd(8), alerta: 0, dist: T.dist + rnd(-35, 35), tiros: 0, baixo: false, flash: 0, rec: 0, desce: false, ...o }); }
  caixa() { const h = this.baixo ? 25 : 38; return { x: this.x - 8, y: this.y - h, w: 16, h }; }
  acordar(d = 0) { if (this.est === 'guarda') { this.est = 'susto'; this.t = -d; } }
  passo() {
    this.t++; if (this.flash) this.flash--; if (this.rec) this.rec--;
    if (this.desce) { this.y += 1.7; const c = M.gy(this.x); if (this.y >= c) { this.y = c; this.desce = false; this.chao = true; } return; }
    const dx = J.x - this.x, ad = Math.abs(dx), dy = J.y - this.y; this.vx = 0;
    switch (this.est) {
      case 'guarda': if (M.naTela(this.x, -14) && ad < 225) { M.inim.forEach((i, k) => { if (Math.abs(i.x - this.x) < 190) i.acordar(k % 5 * 7); }); } if (this.ronda && this.t % 200 < 90) { this.lado = this.t % 400 < 200 ? 1 : -1; this.vx = this.lado * .5; } break;
      case 'susto': if (this.t === 1) { this.alerta = 34; if (Math.random() < .4) Som.ef('alerta'); } if (this.t > 26) this.muda('anda'); this.lado = Math.sign(dx) || 1; break;
      case 'anda': {
        this.lado = Math.sign(dx) || 1; const fora = !M.naTela(this.x, -16); this.ang *= .8;
        if (fora || ad > this.dist + 14) this.vx = this.lado * (this.tipo === 'escudo' ? 1 : 1.35); else if (ad < this.dist - 50 && this.tipo !== 'escudo' && M.naTela(this.x - this.lado * 30, -20)) this.vx = -this.lado * 1.05;
        for (const o of M.inim) if (o !== this && Math.abs(o.x - this.x) < 13 && Math.abs(o.y - this.y) < 10) this.vx += (this.x >= o.x ? .35 : -.35);
        if (this.chao && Math.abs(dy) > 30 && dy < 0 && Math.random() < .008 && M.plats().some(p => p[0] < this.x && p[0] + p[2] > this.x && this.y - p[1] < 55 && this.y - p[1] > 10)) { this.vy = -5.6; this.chao = false; this.plat = null; }
        if (this.chao && this.plat && dy > 30 && Math.random() < .02) { this.ignora = 14; this.plat = null; this.chao = false; this.y += 2; }
        if (!fora && this.t > this.esp && !J.morto) { if (ad < 24 && Math.abs(dy) < 24) this.muda('golpe'); else if (Jogo.fichas() > 0) { this.baixo = this.tipo === 'mp5' && Math.random() < .35; this.muda(this.tipo === 'granada' && Math.random() < .65 ? 'joga' : 'mira'); } } break; }
      case 'mira': { this.lado = Math.sign(dx) || 1; const a = clamp(Math.atan2(J.y - 20 - (this.y - (this.baixo ? 18 : 27)), ad), -1.4, .8); this.ang += clamp(a - this.ang, -.07, .07); const n = this.tipo === 'mp5' ? 4 : this.tipo === 'escudo' ? 1 : 2, ini = this.tipo === 'mp5' ? 34 : 30, pas = this.tipo === 'mp5' ? 7 : 20;
        if (this.t === 8) this.brilho = 14; if (this.t >= ini && (this.t - ini) % pas === 0 && this.tiros < n) { this.tiros++; this.atirar(); } if (this.tiros >= n && this.t > ini + n * pas + 12) this.muda('anda'); break; }
      case 'joga': if (this.t === 20) { const t = 52; Som.ef('joga'); M.bombas.push({ x: this.x + this.lado * 6, y: this.y - 32, vx: clamp(dx / t, -3.6, 3.6), vy: -G * t / 2 * .82, t: 0, dono: 'e', s: FX.granada }); } if (this.t > 40) this.muda('anda'); break;
      case 'golpe': if (this.t === 16 && ad < 30 && Math.abs(dy) < 26) { Som.ef('faca'); J.ferir(16, this.lado); } if (this.t > 36) this.muda('anda'); break;
    }
    if (J.morto && this.chao && this.est !== 'guarda') { this.vx = 0; this.ri = true; } else this.ri = false;
    this.anim += Math.abs(this.vx) * .13; fisica(this);
  }
  muda(e) { this.est = e; this.t = 0; this.tiros = 0; if (e === 'anda') { this.baixo = false; this.esp = rnd(30, 95) - Jogo.n * 9; } }
  atirar() { const a = this.ang, nome = this.pose()[0], b = bocaCano(nome, 0, this.T.arma, a, this.lado), v = this.tipo === 'mp5' ? 3.5 : 3.1, e = a + rnd(-.06, .06); const x = this.x + b[0], y = this.y + b[1]; this.rec = 4; Som.tiro(this.T.arma); fxAnim(FX.clarao, x, y, 1, { rot: this.lado > 0 ? a : Math.PI - a }); M.balas.push({ x, y, vx: Math.cos(e) * v * this.lado, vy: Math.sin(e) * v, dano: this.tipo === 'mp5' ? 11 : 16, dono: 'e', vida: 190 }); }
  pose() { if (!this.chao) return ['desce', 0]; if (this.baixo) return ['agacha', 0]; return Math.abs(this.vx) > .2 ? ['corre', Math.floor(this.anim) & 7] : ['parado', (this.t >> 4) & 3]; }
  desenhar(g) {
    const [n, f] = this.desce ? ['desce', 0] : this.pose(); let b = { t: 'mira', ang: this.ri ? .9 : this.est === 'guarda' ? .75 : this.ang, arma: this.T.arma, rec: this.rec > 1 ? 1 : 0 };
    if (this.est === 'joga') b = { t: 'joga', k: this.t < 18 ? 0 : this.t < 26 ? 1 : 2 }; if (this.est === 'golpe') b = { t: 'faca', k: this.t < 14 ? 0 : this.t < 26 ? 1 : 2 }; if (this.ri) b.olha = 0;
    if (this.desce) { g.fillStyle = '#1b1410'; g.fillRect(this.x | 0, 0, 1, this.y - 30); }
    const ry = this.ri ? (M.t >> 3 & 1) : 0; carimbo(g, soldado(this.T.v, n, f, b), this.x, this.y - ry, this.lado < 0, this.flash > 0);
    if (this.tipo === 'escudo') carimbo(g, OBJ.escudo, this.x + this.lado * (this.est === 'golpe' ? 4 : 11), this.y - 20, this.lado < 0, this.flash > 0);
    if (this.alerta > 0) { this.alerta--; texto(g, '!', this.x, this.y - 58 - Math.min(5, 34 - this.alerta), '#ffdf3a', { al: 'c', esc: 2, borda: '#7d0f16' }); }
    if (this.brilho > 0) { this.brilho--; const c = bocaCano(n, f, this.T.arma, this.ang, this.lado), x = this.x + c[0] | 0, y = this.y + c[1] | 0, r = this.brilho > 7 ? 14 - this.brilho : this.brilho; g.fillStyle = '#fff'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); }
  }
}
function ferirInim(i, d, modo, dir) {
  if (i.fora) return; i.acordar(); i.hp -= d; i.flash = 4; i.vx = 0; particulas(i.x, i.y - 24, 4, ['#b01820', '#7d0f16', '#39435a'], 1.8); if (i.hp > 0) { Som.ef('acerto'); return; }
  i.fora = true; J.abates++; J.combo++; J.comboT = 120; J.ganhar(i.T.pts * Math.min(5, J.combo), i.x, i.y - 46); if (Math.random() < .6) Som.ef('grito'); Jogo.parada = Math.max(Jogo.parada, modo === 'faca' ? 4 : 2);
  const b = modo === 'boom'; M.mortos.push({ v: i.T.v, x: i.x, y: i.y, vx: dir * (b ? rnd(1.6, 3.2) : rnd(.9, 1.8)), vy: b ? rnd(-6, -4.2) : -2.4, lado: -dir, t: 0, chao: false, gira: b });
  if (i.tipo === 'escudo') M.fx.push({ sp: OBJ.escudo, x: i.x + dir * 8, y: i.y - 20, vx: dir * 2, vy: -4, g: .24, t: 0, vida: 60, giro: .2 });
}
/* ---------- objetos, baús, presos, itens ---------- */
function ferirObj(o, d) {
  if (o.tipo === 'lenha') return; o.hp -= d; o.flash = 3; Som.ef(o.tipo === 'barril' ? 'metal' : 'acerto'); if (o.hp > 0) return; o.fora = true;
  if (o.tipo === 'barril') { M.atrasos.push({ t: 5, f: () => { explodir(o.x, o.y - 14, 52, 9, 'n', 1.3); M.fogo.push({ x: o.x, y: o.y, t: 130, dono: 'n' }); } }); J.ganhar(50); }
  else { particulas(o.x, o.y - 14, 16, o.tipo === 'caixote' ? ['#9b6434', '#734421', '#c48b52'] : ['#baa675', '#958053', '#262932'], 2.8); Som.explode(.3); if (o.tipo === 'caixote') M.itens.push({ x: o.x, y: o.y - 10, vx: 0, vy: -3, tipo: J.hp < 60 ? 'med' : Math.random() < .5 ? 'molotovs' : 'municao', t: 0, chao: false }); }
}
function criaBau(x, y, arma, n) { return { x, y, arma, n, guardas: [], reforco: 0, ativo: false, aberto: false, pousou: true, t: 0, faltam() { return this.ativo ? this.guardas.filter(g => !g.fora).length + this.reforco : this.n; } }; }
function passoBau(b) {
  b.t++; if (b.aberto) return;
  if (!b.pousou) { b.y += .9; const c = M.gy(b.x); if (b.y >= c) { b.y = c; b.pousou = true; Som.ef('chao'); } return; }
  if (!b.n) return;
  if (!b.ativo && M.cam + W + 150 > b.x) { b.ativo = true; const k = Math.min(b.n, 5); b.reforco = b.n - k; const tp = ['glock', 'mp5', 'glock', Jogo.n ? 'escudo' : 'glock', 'granada']; for (let i = 0; i < k; i++) { const s = i % 2 ? 1 : -1, x = b.x + s * (26 + (i >> 1) * 30) + 6; const e = new Inimigo(tp[i], x, M.gy(x), { lado: i % 3 ? -1 : 1, chao: true, ronda: i === k - 1 && k > 2 }); b.guardas.push(e); M.inim.push(e); } }
  if (b.ativo && b.faltam() && J.x > b.x - 190) { M.trava = { x: b.x - W / 2, bau: b }; }
  if (b.reforco && b.guardas.filter(g => !g.fora).length <= 2) { const q = Math.min(3, b.reforco); b.reforco -= q; for (let i = 0; i < q; i++) { const e = entrar(['mp5', 'glock', 'escudo'][(b.reforco + i) % 3], ['R', 'L', 'C'][i % 3]); b.guardas.push(e); } }
  if (b.ativo && !b.faltam() && !b.livre) { b.livre = true; Som.ef('sino'); flutua('BAÚ LIBERADO!', b.x, b.y - 50, '#ffe27a', 90); }
}
function abrirBau(b) {
  b.aberto = true; J.baus++; Som.ef('bau'); J.ganhar(500, b.x, b.y - 30); particulas(b.x, b.y - 18, 26, ['#ffe27a', '#f0b32a', '#fffbd0'], 3); const l = [];
  if (b.arma && !J.armas.includes(b.arma)) { J.armas.push(b.arma); J.armas.sort((a, c) => ORDEM.indexOf(a) - ORDEM.indexOf(c)); J.mun[b.arma] = { p: ARMAS[b.arma].pente, r: ARMAS[b.arma].res }; J.arma = b.arma; J.recarga = 0; l.push(ARMAS[b.arma].nome + '!'); Som.falar(ARMAS[b.arma].fala); M.fx.push({ sp: ARTE_ARMA[b.arma].icone, x: b.x - 12, y: b.y - 34, vx: 0, vy: -.5, g: 0, t: 0, vida: 90, esc: 2 }); Jogo.faixa(ARMAS[b.arma].nome + '!'); }
  else { for (const k of J.armas) { const a = ARMAS[k]; J.mun[k].r = Math.min(a.res * 2, J.mun[k].r + Math.round(a.res * .6)); } l.push('MUNIÇÃO'); Som.falar('Munição!'); }
  J.molotov = Math.min(20, J.molotov + 5); l.push('+5 MOLOTOV'); if (J.hp < 100) { J.hp = Math.min(100, J.hp + 50); l.push('+50 VIDA'); } l.forEach((s, i) => flutua(s, b.x, b.y - 44 - i * 12, i ? '#c8ffb8' : '#ffe27a', 110 + i * 14));
}
function soltarPreso(p) { p.solto = true; p.t = 0; J.resgates++; J.ganhar(1000, p.x, p.y - 44); Som.ef('salvo'); flutua('LIVRE!', p.x, p.y - 56, '#c8ffb8', 60); }
function passoPreso(p) { p.t++; if (!p.solto || p.fora) return; if (p.t === 50) M.itens.push({ x: p.x, y: p.y - 20, vx: 1, vy: -3, tipo: J.hp < 70 ? 'med' : 'molotovs', t: 0, chao: false }); if (p.t > 95) { p.vx = -1.9; p.vy ||= 0; fisica(p); if (p.x < M.cam - 40) p.fora = true; } }
function desenhaPreso(g, p) { const s = !p.solto ? soldado('preso', 'atado', 0, { t: 'atado' }) : p.t < 50 ? soldado('preso', 'parado', p.t >> 3 & 3, { t: 'festa' }) : p.t <= 95 ? soldado('preso', 'parado', 0, { t: 'joga', k: 2 }) : soldado('preso', 'corre', p.t >> 2 & 7, { t: 'festa' }); carimbo(g, s, p.x, p.y, p.t > 95 && p.solto); if (!p.solto && p.t % 120 < 70) texto(g, 'SOCORRO!', p.x, p.y - 42, '#fff', { al: 'c' }); }
function pegarItem(i) { i.fora = true; Som.ef('sino'); J.ganhar(200); if (i.tipo === 'med') { J.hp = Math.min(100, J.hp + 40); flutua('+40 VIDA', J.x, J.y - 54, '#c8ffb8'); } else if (i.tipo === 'molotovs') { J.molotov = Math.min(20, J.molotov + 3); flutua('+3 MOLOTOV', J.x, J.y - 54, '#c8ffb8'); } else { const A = J.A; J.mun[J.arma].r += A.pente; flutua('+' + A.pente + ' ' + A.nome, J.x, J.y - 54, '#c8ffb8'); } }
/* ---------- trator blindado ---------- */
class Trator {
  constructor(x) { Object.assign(this, { x, y: M.gy(x), vx: 0, vy: 0, chao: true, hp: 160, lado: 1, ang: 0, cad: 0, can: 0, bombas: 15, giro: 0, flash: 0, ignora: 0 }); }
  entrar() { J.veic = this; J.inv = 0; J.baixo = false; Som.ef('bau'); Jogo.faixa('TRATOR BLINDADO!'); Som.falar('Trator blindado!'); }
  sair() { J.veic = null; J.x = this.x; J.y = this.y - 44; J.vy = -4; J.chao = false; J.plat = J.movel = null; J.inv = 50; }
  ferir(d) { this.hp -= d * .6; this.flash = 4; Som.ef('metal'); if (this.hp <= 0) { this.sair(); J.inv = 110; explodir(this.x, this.y - 24, 60, 10, 'p', 1.7); this.hp = 0; } }
  passo() {
    const E = Entrada, mm = E.mouse.modo, h = (E.tem('dir') ? 1 : 0) - (E.tem('esq') ? 1 : 0); this.vx = lerp(this.vx, h * 1.75, .12); if (this.cad) this.cad--; if (this.can) this.can--; if (this.flash) this.flash--; if (h && !mm) this.lado = h;
    const alvo = mm ? Math.atan2(E.mouse.y - (this.y - 44), E.mouse.x + M.cam - this.x + 14) : E.tem('cima') ? (h ? (this.lado > 0 ? -Math.PI / 4 : -Math.PI * .75) : -Math.PI / 2) : this.lado > 0 ? 0 : Math.PI; let dif = alvo - this.ang; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); this.ang += clamp(dif, -.2, .2);
    if (E.bateu('pulo') && this.chao) { this.vy = -5.2; this.chao = false; this.plat = null; } fisica(this); this.x = clamp(this.x, M.cam + 44, Math.min(M.cam + W - 46, M.f.largura - 46)); this.giro += this.vx * .09;
    if (Math.abs(this.vx) > .5 && M.t % 9 === 0) fxAnim(FX.poeira, this.x - Math.sign(this.vx) * 30, this.y, 4); if (M.t % 16 === 0) fxAnim(FX.poeira, this.x + 20, this.y - 54, 5);
    const c = Math.cos(this.ang), s = Math.sin(this.ang), bx = this.x - 14 + c * 27, by = this.y - 44 + s * 27;
    if (E.tem('tiro') && !this.cad) { this.cad = 5; Som.tiro('m4'); const e = this.ang + rnd(-.04, .04); M.balas.push({ x: bx, y: by, vx: Math.cos(e) * 9.5, vy: Math.sin(e) * 9.5, dano: 2.3, dono: 'p', vida: 60 }); fxAnim(FX.clarao, bx, by, 1, { rot: this.ang }); M.treme = Math.max(M.treme, 1.3); }
    if (E.bateu('bomba') && !this.can) { if (this.bombas > 0) { this.can = 42; this.bombas--; Som.tiro('canhao'); M.treme = 7; M.bombas.push({ x: this.x + 46, y: this.y - 24, vx: 6, vy: -1.5, t: 0, dono: 'p', s: FX.foguete, tiro: 1, gr: 1.5, d: 16 }); fxAnim(FX.boomP, this.x + 50, this.y - 24, 1); } }
    for (const i of M.inim) if (!i.desce && Math.abs(i.x - this.x) < 44 && Math.abs(i.y - this.y) < 30 && Math.abs(this.vx) > .6) ferirInim(i, 20, 'boom', Math.sign(i.x - this.x) || 1);
    for (const o of M.objs) if (o.hp > 0 && Math.abs(o.x - this.x) < 46 && Math.abs(o.y - this.y) < 30) ferirObj(o, 20);
    for (const p of M.presos) if (!p.solto && Math.abs(p.x - this.x) < 30 && Math.abs(p.y - this.y) < 40) soltarPreso(p);
    J.x = this.x; J.y = this.y; if (E.bateu('usar')) { const b = M.baus.find(b => !b.aberto && Math.abs(b.x - this.x) < 50); if (b && !b.faltam() && b.pousou) abrirBau(b); else this.sair(); }
  }
  desenhar(g) {
    if (this.hp <= 0) return; const den = J.veic === this, y = this.y + (den ? (M.t >> 2 & 1) : 0), f = ((Math.floor(this.giro * 4) % 4) + 4) % 4; if (den) carimbo(g, soldado('heroi', 'parado', 0, { t: 'solto' }), this.x - 16, y - 20, Math.cos(this.ang) < 0);
    carimbo(g, VEIC.canhao[((Math.round(this.ang / TAU * 24) % 24) + 24) % 24], this.x - 14, y - 44, false, this.flash > 0); carimbo(g, VEIC.trator, this.x, y, false, this.flash > 0); carimbo(g, VEIC.rodaT[f], this.x - 20, this.y - 14); carimbo(g, VEIC.rodaP[f], this.x + 27, this.y - 8);
    if (!den && M.t % 60 < 40) texto(g, 'E: ENTRAR', this.x, this.y - 74, '#ffe27a', { al: 'c' });
  }
}
