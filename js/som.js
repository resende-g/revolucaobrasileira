'use strict';
/* Efeitos e trilha sintetizados com Web Audio. Composição original. */
const Som = {
  ctx: null, mudo: false, faixa: null, passo: 0, prox: 0,
  acordar() { try { if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; this.ctx = new C(); const c = this.ctx;
      this.saida = c.createDynamicsCompressor(); this.geral = c.createGain(); this.geral.gain.value = this.mudo ? 0 : .8; this.saida.connect(this.geral).connect(c.destination);
      this.fx = c.createGain(); this.fx.gain.value = .55; this.fx.connect(this.saida); this.mus = c.createGain(); this.mus.gain.value = .2; this.mus.connect(this.saida);
      const b = this.ruidoB = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(() => this.tocar(), 50); }
    if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) { this.ctx = null; } },
  alternar() { this.mudo = !this.mudo; if (this.ctx) this.geral.gain.value = this.mudo ? 0 : .8; if (this.mudo && window.speechSynthesis) speechSynthesis.cancel(); },
  tom(f0, f1, d, v, tipo = 'square', q = 0, dest) { const c = this.ctx; if (!c || this.mudo) return; const t = Math.max(c.currentTime, q || c.currentTime), o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(dest || this.fx); o.start(t); o.stop(t + d + .02); },
  ruido(d, v, f0, f1, tipo = 'lowpass', q = 0, dest) { const c = this.ctx; if (!c || this.mudo) return; const t = Math.max(c.currentTime, q || c.currentTime), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruidoB; f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(dest || this.fx); s.start(t, Math.random() * .5); s.stop(t + d); },
  tiro(a) { const k = { deagle: [.24, 1, 2600, 190], glock18: [.09, .5, 5200, 320], ak47: [.14, .75, 3000, 170], m4: [.11, .6, 4200, 240], g3: [.2, .9, 2400, 130], glock19: [.1, .3, 4200, 300], mp5: [.08, .28, 5200, 360], canhao: [.4, 1, 1400, 70] }[a] || [.1, .4, 4000, 200]; this.ruido(k[0], k[1], k[2], 200); this.tom(k[3], 40, k[0] * .8, k[1] * .6, 'square'); },
  explode(g = 1) { this.ruido(.5 * g + .2, 1, 1600, 50); this.tom(130, 28, .45 * g, .9, 'sine'); this.ruido(.1, .6, 6000, 900, 'highpass'); },
  ef(n) { const t = this.ctx ? this.ctx.currentTime : 0; switch (n) {
    case 'pulo': this.tom(190, 380, .1, .16, 'triangle'); break; case 'chao': this.ruido(.06, .2, 700, 200); break;
    case 'faca': this.ruido(.1, .45, 3000, 8000, 'bandpass'); break; case 'acerto': this.ruido(.06, .35, 1800, 500, 'bandpass'); break; case 'metal': this.tom(1500, 800, .05, .13); this.ruido(.04, .2, 6000, 3000, 'highpass'); break;
    case 'dor': this.tom(330, 110, .2, .35, 'sawtooth'); break; case 'grito': this.tom(rnd(420, 560), 130, .3, .22, 'sawtooth'); break; case 'morre': this.tom(520, 70, .8, .4, 'sawtooth'); break;
    case 'recarga': this.ruido(.04, .5, 3000, 1500, 'bandpass'); this.ruido(.05, .6, 2000, 900, 'bandpass', t + .16); this.ruido(.05, .7, 3600, 1800, 'bandpass', t + .32); break; case 'vazio': this.ruido(.03, .4, 4000, 3000, 'bandpass'); break;
    case 'joga': this.ruido(.14, .25, 600, 2400, 'bandpass'); break; case 'alerta': this.tom(760, 1150, .1, .2); break; case 'sino': this.tom(1568, 1568, .1, .2, 'square'); this.tom(2093, 2093, .2, .2, 'square', t + .08); break;
    case 'bau': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tom(f, f, .16, .22, 'square', t + i * .07)); break; case 'salvo': [784, 988, 1175].forEach((f, i) => this.tom(f, f, .14, .2, 'triangle', t + i * .08)); break;
    case 'menu': this.tom(880, 1320, .07, .2); break; case 'sirene': this.tom(500, 900, .5, .22, 'sawtooth'); this.tom(900, 500, .5, .22, 'sawtooth', t + .5); break; case 'mugido': this.tom(150, 62, 1.1, .8, 'sawtooth'); this.ruido(1, .4, 500, 120); break; case 'carga': this.tom(90, 900, .7, .3, 'sawtooth'); break; case 'laser': this.tom(1300, 260, .3, .3, 'sawtooth'); break; } },
  falar(s) { try { const v = window.speechSynthesis; if (!v || this.mudo || Entrada.robo) return; v.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'pt-BR'; u.pitch = .3; u.rate = 1.05; u.volume = .9; v.speak(u); } catch (e) { } },
  /* Trilha: 32 passos por seção; notas em semitons sobre a tônica, '.' é pausa. Baixo e percussão em levada de baião. */
  FAIXAS: {
    titulo: { bpm: 96, t: 50, a: ['0..3..7...5.3...', '0..3..7...a.7...', '8..7..5...3.5...', '7.......b.......'], b: ['0..0..0.', '0..0..0.', '8..8..5.', '7..7..7.'], k: 'x..x..x.', s: '....x...' },
    f1: { bpm: 138, t: 50, a: ['7.7.9.a.c.a.9.7.', '5.5.7.9.7...4...', '7.7.9.a.c.e.c.a.', '9.7.5.4.2.......', 'c.c.a.9.a.9.7.5.', '7...4...7.......', 'a.a.9.7.9.7.5.4.', '5.4.2.1.0.......'], b: ['0..0..7.', '5..5..0.', '0..0..7.', '7..7..2.', '5..5..c.', '0..0..7.', 'a..a..5.', '7..7..0.'], k: 'x..x..x.', s: '....x..x' },
    f2: { bpm: 148, t: 52, a: ['0.3.5.7.5.3.5...', '7.a.c.a.7.5.3...', '0.3.5.7.a.7.5.3.', '5...7...........', 'c.c.f.c.a.7.a...', '7.7.a.7.5.3.5...', '8.8.7.8.a.8.7.5.', '7.......b.......'], b: ['0..0..0.', '0..0..a.', '8..8..8.', '7..7..7.', '5..5..5.', '3..3..3.', '8..8..8.', '7..7..b.'], k: 'x..x..x.', s: '..x.x..x' },
    f3: { bpm: 132, t: 48, a: ['0...0.3.7...5.3.', '8...7.5.7.......', '0...0.3.7...a.c.', 'e...c.a.b.......', 'f...e.c.e...c.7.', '8...7.5.7...3...', '5...5.7.8...7.5.', '7...............'], b: ['0.0.0.0.', '8.8.8.7.', '0.0.0.0.', '7.7.7.7.', '5.5.5.5.', '3.3.3.3.', '8.8.8.5.', '7.7.b.b.'], k: 'x.xx..x.', s: '....x..x' },
    chefe: { bpm: 164, t: 45, a: ['0.1.0.6.5.1.0...', '0.1.0.6.7.6.5.1.', '3.4.3.9.8.4.3...', 'b.a.8.7.6.5.4.1.'], b: ['0.00.0.1', '0.00.0.6', '3.33.3.4', '7.77.6.1'], k: 'x.x.x.x.', s: '..x...xx' },
    fim: { bpm: 112, t: 53, a: ['0...4...7...c...', 'b...9...7.......', '9...c...b...9...', '7...............', '5...9...c...e...', 'c...b...9...7...', '5...4...2...7...', '0...............'], b: ['0..0..7.', '7..7..2.', '5..5..0.', '0..0..7.', '5..5..0.', '9..9..4.', '2..2..7.', '0..0..0.'], k: 'x..x..x.', s: '....x...' },
  },
  musica(n) { if (this.faixa === n) return; this.faixa = n; this.passo = 0; this.prox = 0; },
  tocar() { const f = this.FAIXAS[this.faixa], c = this.ctx; if (!f || !c || c.state !== 'running') return; const d = 60 / f.bpm / 4; if (this.prox < c.currentTime) this.prox = c.currentTime + .05;
    while (this.prox < c.currentTime + .16) { const s = this.passo++, t = this.prox, n = x => 440 * Math.pow(2, (x - 69) / 12), cp = Math.floor(s / 16), i = s % 16, hz = (q) => parseInt(q, 36);
      const a = f.a[cp % f.a.length][i], b = f.b[cp % f.b.length][i >> 1]; if (a !== '.') { const h = n(f.t + 24 + hz(a)); this.tom(h, h, d * 2.4, .3, 'square', t, this.mus); this.tom(h * 1.5, h * 1.5, d * 1.3, .07, 'sawtooth', t, this.mus); if (cp % 16 > 7) this.tom(h * 2, h * 2, d * 1.5, .1, 'triangle', t, this.mus); }
      if (i % 2 === 0) { if (b !== '.') { const h = n(f.t - 12 + hz(b)); this.tom(h, h, d * 2.2, .6, 'triangle', t, this.mus); this.tom(h, h, d * 1.3, .17, 'sawtooth', t, this.mus); } if (f.k[i >> 1] === 'x') this.tom(140, 38, .14, 1, 'sine', t, this.mus); if (f.s[i >> 1] === 'x') this.ruido(.1, .55, 3800, 1200, 'bandpass', t, this.mus); }
      this.ruido(.03, i % 4 === 2 ? .3 : .12, 9000, 7000, 'highpass', t, this.mus); this.prox += d; } },
};
