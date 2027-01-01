'use strict';
/* Título, história, HUD e telas de resultado. */
const Telas = {
  _letr: {},
  letr(s, p = 1, c = ['#8a2a08', '#f0701c', '#ffc23a', '#fff6b0']) { const k = s + p + c; return this._letr[k] ||= letreiro(s, p, c); },
  carimbaLetr(g, s, x, y, p, c) { carimbo(g, this.letr(s, p, c), x, y); },
  escurece(g, a) { g.fillStyle = `rgba(12,4,8,${a})`; g.fillRect(0, 0, W, H); },
  chao(g, x) { g.drawImage(Jogo.cen.mundo, x, 0, W, H + 12, 0, 0, W, H + 12); },
  titulo(g) {
    const t = Jogo.t; M.f = FASES[0]; Jogo.fundo(g, 40 + t * .25); this.chao(g, 570); g.fillStyle = 'rgba(20,6,10,.26)'; g.fillRect(0, 0, W, H);
    const q = Math.min(1, t / 26), e = 1 - Math.pow(1 - q, 3); carimbo(g, Jogo.logo[0], lerp(-200, W / 2, e), 22); carimbo(g, Jogo.logo[1], lerp(W + 200, W / 2, e), 68); texto(g, 'OPERAÇÃO PLANALTO', W / 2, 128, '#fff', { al: 'c' });
    carimbo(g, soldado('heroi', 'parado', t >> 4 & 3, { t: 'mira', ang: -.5, arma: 'ak47' }), 76, 203); carimbo(g, soldado('mp5', 'parado', t >> 4 & 3, { t: 'mira', ang: 0, arma: 'mp5' }), 404, 203, true); carimbo(g, soldado('glock', 'parado', (t >> 4) + 1 & 3, { t: 'mira', ang: 0, arma: 'glock19' }), 440, 205, true);
    g.fillStyle = 'rgba(12,4,8,.66)'; g.fillRect(W / 2 - 92, 164, 184, 60); ['REVOLUCIONÁRIO (NORMAL)', 'ARCADE (1 TIRO MATA)', 'COMPANHEIRO (FÁCIL)'].forEach((s, i) => { const on = [0, 1, 2][i] === Jogo.sel; texto(g, s, W / 2, 174 + i * 16, on ? '#ffe27a' : '#b9a7a0', { al: 'c' }); if (on && t % 40 < 30) { texto(g, '>', W / 2 - 86, 174 + i * 16, '#ff5a3a'); texto(g, '<', W / 2 + 80, 174 + i * 16, '#ff5a3a'); } });
    texto(g, 'ENTER OU CLIQUE PARA COMEÇAR', W / 2, 236, '#fff', { al: 'c' }); texto(g, 'RECORDE ' + Jogo.recorde, W / 2, 252, '#ffb04a', { al: 'c' });
  },
  historia(g) {
    const t = Jogo.t; Jogo.fundo(g, t * .2); this.chao(g, 300); this.escurece(g, .78); const l = ['O BANCO CAPITAL COMPROU TUDO: A TERRA, A ÁGUA', 'E A POLÍCIA. QUEM PROTESTA VAI PRESO.', '', 'NA MATA QUE CERCA BRASÍLIA, UM REVOLUCIONÁRIO', 'DESCE COM UMA DESERT EAGLE, 15 BALAS NO PENTE', 'E CINCO CARREGADORES DE 25.']; let n = t * 1.3 | 0; l.forEach((s, i) => { texto(g, s.slice(0, Math.max(0, n)), 48, 22 + i * 14, i < 2 ? '#ffe27a' : '#fff'); n -= s.length; });
    const c = [['A D / SETAS', 'ANDAR'], ['W / S', 'MIRAR PARA CIMA / AGACHAR'], ['ESPAÇO OU K', 'PULAR (S + PULO: DESCER)'], ['J OU CLIQUE', 'ATIRAR; DE PERTO, FACA'], ['L OU BOTÃO DIREITO', 'MOLOTOV'], ['E', 'ABRIR BAÚ / ENTRAR NO TRATOR'], ['R   Q   1 A 5', 'RECARREGAR / TROCAR DE ARMA'], ['P   M', 'PAUSA / SOM']]; c.forEach(([a, b], i) => { texto(g, a, 178, 120 + i * 14, '#ff9a5a', { al: 'd' }); texto(g, b, 192, 120 + i * 14, '#e9dcd0'); }); if (t % 50 < 36) texto(g, 'ENTER: ÀS ARMAS!', W / 2, 246, '#ffe27a', { al: 'c' });
  },
  barra(g, x, y, w, h, v, a, b) { g.fillStyle = '#120a10'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#4a1f22'; g.fillRect(x, y, w, h); const q = Math.round(w * clamp(v, 0, 1)); g.fillStyle = b; g.fillRect(x, y, q, h); g.fillStyle = a; g.fillRect(x, y, q, Math.ceil(h / 2)); },
  hud(g) {
    const t = Jogo.t, v = J.veic; if (!this.rosto) { const p = new Px(20, 20); p.caixa(0, 0, 20, 20, rampa('#120a10', '#5a1014', '#8c1a1c', '#c93a2a')); p.arte(CABECA.heroi, PC, 2, 2); this.rosto = p.sprite(0, 0); }
    carimbo(g, this.rosto, 6, 6); texto(g, 'X' + Math.max(0, J.vidas - 1), 29, 19, '#fff'); this.barra(g, 30, 8, 84, 7, v ? v.hp / 160 : J.hp / 100, v ? '#a9b5c4' : J.hp > 35 ? '#ffd24a' : '#ff8a5a', v ? '#727d8f' : J.hp > 35 ? '#f0881c' : t % 16 < 8 ? '#df2a1e' : '#8c1019'); if (v) texto(g, 'TRATOR', 50, 19, '#a9d6ea');
    texto(g, String(J.pontos).padStart(7, '0'), W / 2, 7, '#fff', { al: 'c' }); if (J.combo > 1) texto(g, 'COMBO X' + Math.min(5, J.combo), W / 2, 20, '#ffb04a', { al: 'c' });
    const m = J.mun[J.arma], A = J.A, ic = ARTE_ARMA[J.arma].icone; if (v) { texto(g, 'METRALHADORA  SEM LIMITE', W - 8, 8, '#ffe27a', { al: 'd' }); texto(g, 'CANHÃO ' + v.bombas, W - 8, 21, '#ff9a5a', { al: 'd' }); }
    else { texto(g, A.nome, W - 8, 7, '#ffe27a', { al: 'd' }); const c = m.p === 0 ? '#ff5a3a' : m.p <= A.pente * .25 && t % 16 < 8 ? '#ff9a5a' : '#fff'; texto(g, J.recarga ? 'RECARREGANDO' : m.p + '/' + m.r, W - 8, 20, c, { al: 'd' }); g.drawImage(ic.c, W - 112, 15); carimbo(g, FX.molotov, W - 30, 40); texto(g, 'X' + J.molotov, W - 22, 36, '#c8ffb8');
      ORDEM.forEach((k, i) => { if (!J.armas.includes(k)) return; const x = W - 122 + i * 17, on = k === J.arma; g.fillStyle = on ? '#b81c20' : 'rgba(18,10,16,.7)'; g.fillRect(x, 35, 13, 13); texto(g, '' + (i + 1), x + 4, 38, on ? '#fff' : J.mun[k].p + J.mun[k].r ? '#c9b7a8' : '#6a5450'); }); }
    const c = M.chefe; if (c && !c.fim) { texto(g, c.nome, W / 2, H - 25, '#ff9a7a', { al: 'c' }); this.barra(g, W / 2 - 120, H - 12, 240, 5, c.hp / c.max, '#ff7a4a', '#c0201c'); }
    if (M.siga > 0 && M.siga % 40 > 14) { this.carimbaLetr(g, 'SIGA >', W - 52, 84, 1); }
    if (Jogo.est === 'fase' && t < 150) { const q = t < 20 ? 1 - Math.pow(1 - t / 20, 3) : t > 128 ? 1 + (t - 128) / 14 : 1, x = W / 2 + (q < 1 ? (q - 1) * 340 : (q - 1) * 340); this.carimbaLetr(g, 'MISSÃO ' + (Jogo.n + 1), x, 74, 2); texto(g, M.f.nome, W - x, 128, '#fff', { al: 'c' }); texto(g, M.f.sub, W - x, 142, '#ffb04a', { al: 'c' }); }
    else if (Jogo.aviso) { const a = Jogo.aviso; if (a.t > 6 || a.t & 1) this.carimbaLetr(g, a.s, W / 2, 84 - (a.t < 6 ? 6 - a.t : 0), 1, a.s === 'ATENÇÃO!' ? ['#5a0508', '#c0161c', '#ff5a3a', '#ffe0b0'] : undefined); }
  },
  resultado(g) { const b = Jogo.bonus, t = Jogo.t, L = [['INIMIGOS DERROTADOS', b.inim], ['PRESOS LIBERTADOS', b.pres], ['VIDA RESTANTE', b.vida]]; this.escurece(g, Math.min(.72, t / 30)); this.carimbaLetr(g, 'MISSÃO ' + (Jogo.n + 1), W / 2, 34, 2); L.forEach(([s, v], i) => { const q = clamp((t - 25 - i * 28) / 24, 0, 1); if (q <= 0) return; texto(g, s, 110, 112 + i * 20, '#fff'); texto(g, '' + Math.round(v * q), 370, 112 + i * 20, '#ffe27a', { al: 'd' }); }); if (t > 120) { texto(g, 'TOTAL', 110, 182, '#ff9a5a'); texto(g, '' + J.pontos, 370, 182, '#ff9a5a', { al: 'd' }); } if (t > 130 && t % 50 < 36) texto(g, 'ENTER PARA CONTINUAR', W / 2, 222, '#fff', { al: 'c' }); },
  continuar(g) { this.escurece(g, .72); this.carimbaLetr(g, 'CONTINUAR?', W / 2, 56, 2); this.carimbaLetr(g, '' + Math.min(9, Math.max(0, Jogo.cont / 60 | 0)), W / 2, 116, 3, ['#5a0508', '#c0161c', '#ff5a3a', '#ffe0b0']); texto(g, 'ENTER: VOLTAR À LUTA (ZERA OS PONTOS)', W / 2, 226, '#fff', { al: 'c' }); },
  fimdejogo(g) { this.escurece(g, .84); this.carimbaLetr(g, 'FIM DE JOGO', W / 2, 70, 2, ['#5a0508', '#c0161c', '#ff5a3a', '#ffe0b0']); texto(g, 'A LUTA CONTINUA.', W / 2, 142, '#fff', { al: 'c' }); texto(g, 'PONTOS ' + J.pontos + '   RECORDE ' + Jogo.recorde, W / 2, 164, '#ffe27a', { al: 'c' }); texto(g, 'ENTER', W / 2, 210, '#b9a7a0', { al: 'c' }); },
  pausa(g) { this.escurece(g, .62); this.carimbaLetr(g, 'PAUSA', W / 2, 74, 2); ['A D ANDAR   W S MIRAR   ESPAÇO PULAR', 'J ATIRAR   L MOLOTOV   E USAR   R RECARREGAR', 'Q TROCAR DE ARMA   M SOM ' + (Som.mudo ? 'DESLIGADO' : 'LIGADO')].forEach((s, i) => texto(g, s, W / 2, 142 + i * 16, '#e9dcd0', { al: 'c' })); texto(g, 'P PARA VOLTAR', W / 2, 206, '#ffe27a', { al: 'c' }); },
  final(g) {
    const t = Jogo.t, c = Jogo.cen; if (!this.aurora) this.aurora = ceu('esplanada'); g.drawImage(this.aurora.base, 0, 0); g.drawImage(this.aurora.nuvens, -(t * .1 % 480) | 0, 0); g.drawImage(c.cam[1].c, -60, 0); this.chao(g, 20);
    // bandeira hasteada no mastro da praça
    const s = Math.max(34, 150 - t * .6), x0 = 73; for (let x = 0; x < 84; x++) { const w = Math.sin(x * .11 - t * .1) * x * .05, l = Math.cos(x * .11 - t * .1); g.fillStyle = l > .3 ? '#ef4436' : l > -.4 ? '#cf2026' : '#9a121a'; g.fillRect(x0 + x, Math.round(72 + s - 34 + w), 1, 50); } if (!this.estr) { const p = new Px(28, 28); estrela(p, 14, 14, 12, cor('#ffd83a')); this.estr = p.sprite(14, 14); } carimbo(g, this.estr, x0 + 28, 72 + s - 12 + Math.sin(28 * .11 - t * .1) * 1.4);
    carimbo(g, soldado('heroi', 'parado', t >> 4 & 3, { t: 'festa', arma: J.arma, k: 0 }), 210, 222); for (let i = 0; i < 6; i++) carimbo(g, soldado('preso', 'parado', (t >> 3) + i & 3, { t: 'festa' }), 262 + i * 30, 222 - (Math.sin(t * .14 + i * 1.7) > .5 ? 4 : 0), true);
    if (t > 60) this.carimbaLetr(g, 'VITÓRIA!', 320, 14, 2, ['#7a0c10', '#d3262a', '#ff6a3a', '#ffd24a', '#fff6b0']); const L = ['O TOURO CAIU. A PRAÇA É DO POVO.', 'ABATES ' + J.abates + '   LIBERTADOS ' + J.resgates + '/9   BAÚS ' + J.baus, 'PONTOS ' + J.pontos]; L.forEach((q, i) => { if (t > 110 + i * 40) texto(g, q, 320, 74 + i * 15, i === 2 ? '#ffe27a' : '#fff', { al: 'c' }); }); if (t > 260 && t % 50 < 36) texto(g, 'ENTER', 320, 128, '#fff', { al: 'c' });
  },
};
