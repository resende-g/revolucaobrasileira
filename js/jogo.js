'use strict';
/* Estados, câmera, emboscadas, colisões, HUD e laço principal. */
const Jogo = {
  est: 'carrega', n: 0, dif: 0, sel: 0, t: 0, parada: 0, cont: 0, aviso: null, recorde: 0,
  fichas() { return 3 + this.n - M.inim.filter(i => i.est === 'mira' || i.est === 'joga').length; },
  faixa(s) { this.aviso = { s, t: 0 }; },
  perdeuFoco() { if (this.est === 'fase' && !Entrada.robo) this.pausado = true; },
  async iniciar() {
    this.tela = document.getElementById('jogo'); this.g = this.tela.getContext('2d'); this.g.imageSmoothingEnabled = false; Entrada.iniciar(this.tela); this.ajustar(); addEventListener('resize', () => this.ajustar());
    try { this.recorde = +localStorage.getItem('rb_recorde') || 0; } catch (e) { }
    await this.carregando('PREPARANDO A REVOLUÇÃO'); geraFX(); geraObjetos(); geraVeiculos(); await this.montar(0);
    this.logo = [letreiro('REVOLUÇÃO', 2, ['#7a0c10', '#d3262a', '#ff6a3a', '#ffd24a', '#fff6b0']), letreiro('BRASILEIRA', 2, ['#0c5a2a', '#1f9a3e', '#8fd040', '#ffe04a', '#fffbd0'], '#06180c', '#063a1a')];
    this.est = 'titulo'; this.t = 0; Som.musica('titulo'); let ant = performance.now(), ac = 0;
    const laco = a => { requestAnimationFrame(laco); if (this.manual) return; ac = Math.min(ac + a - ant, 90); ant = a; let k = 0; while (ac >= 1000 / 60 - .5 && k++ < 5) { this.passo(); ac = Math.max(0, ac - 1000 / 60); } if (k) this.desenhar(); }; requestAnimationFrame(laco);
  },
  ajustar() { const e = Math.min(innerWidth / W, innerHeight / H), d = devicePixelRatio || 1, k = Math.floor(e * d) / d, f = e - k < .34 && k > 0 ? k : e; this.tela.style.width = W * f + 'px'; this.tela.style.height = H * f + 'px'; },
  carregando(s) { const g = this.g; g.fillStyle = '#0b0507'; g.fillRect(0, 0, W, H); texto(g, s + '...', W / 2, H / 2 - 4, '#ffe27a', { al: 'c' }); return new Promise(r => setTimeout(r, 30)); },
  async montar(i) { this.n = i; const f = FASES[i]; if (this.cen && this.cen.i === i) return; this.cen = { i, ceu: ceu(f.tema) }; await this.carregando(f.nome); this.cen.cam = camadas(f.tema); await this.carregando(f.nome); this.cen.mundo = desenhaMundo(f); this.cen.frente = primeiroPlano(f.tema); this.cen.folhas = Array.from({ length: 22 }, () => ({ x: rnd(W), y: rnd(H), v: rnd(.3, .8), p: rnd(6) })); },
  async comecarFase(i) {
    this.est = 'carrega'; await this.montar(i); const f = FASES[i]; M.limpar(f); M.atrasos = []; this.feitos = new Set(); this.ini = { a: J.abates, r: J.resgates }; J.nascer(70, 0, true); let base = 2; for (let k = 0; k < i; k++) base += FASES[k].baus.length;
    M.baus = f.baus.map(([x, a], k) => criaBau(x, M.gy(x), a, base + k)); M.objs = f.objetos.map(([tipo, x]) => ({ tipo, x, y: M.gy(x) + 1, hp: { barril: 3, caixote: 6, sacos: 22, pneus: 16, lenha: 1 }[tipo], flash: 0 })); M.presos = f.presos.map(([x, y]) => ({ x, y, vx: 0, vy: 0, chao: true, plat: f.plats.find(p => p[1] === y && x > p[0] && x < p[0] + p[2]), t: rnd(120) | 0, solto: false })); if (f.trator) M.veic = new Trator(f.trator);
    this.est = 'fase'; this.t = 0; this.pausado = false; Som.musica(f.musica); Som.falar('Missão ' + ['um', 'dois', 'três'][i] + '. Começar!');
  },
  aposMorte() { if (J.vidas > 1) { J.vidas--; this.renascer(); } else { J.vidas = 0; this.est = 'continuar'; this.cont = 600; Som.musica(null); } },
  renascer() { const tot = J.armas.reduce((s, k) => s + J.mun[k].p + J.mun[k].r, 0); if (tot < 40) J.mun.deagle.r += 75; J.molotov = Math.max(J.molotov, 10); J.nascer(clamp(J.x, M.cam + 40, M.cam + W - 40), -10, true); M.balas = M.balas.filter(b => b.dono === 'p'); },
  vencerFase() { if (J.morto) { J.morto = 0; J.hp = 1; } J.festa = 1; J.inv = 0; if (J.veic) J.veic.sair(); this.vit = 1; Som.musica('fim'); this.faixa('MISSÃO CUMPRIDA!'); Som.falar('Missão cumprida!'); },
  passo() {
    Entrada.ler(); this.t++; if (Entrada.bateu('mudo')) Som.alternar(); if (this.aviso && ++this.aviso.t > 110) this.aviso = null; const ok = Entrada.bateu('ok');
    if (this.est === 'titulo') { const d = (Entrada.bateu('baixo') ? 1 : 0) - (Entrada.bateu('cima') ? 1 : 0); if (d) { this.sel = (this.sel + d + 3) % 3; Som.ef('menu'); } const m = Entrada.mouse; for (let i = 0; i < 3; i++) if (m.modo && m.y > 172 + i * 16 && m.y < 188 + i * 16 && Math.abs(m.x - W / 2) < 90) this.sel = i; if (ok && this.t > 20) { this.dif = [0, 1, 2][this.sel]; Som.ef('bau'); J.novoJogo(); this.est = 'historia'; this.t = 0; } return; }
    if (this.est === 'historia') { if (ok && this.t > 20) this.comecarFase(0); return; }
    if (this.est === 'continuar') { this.cont--; if (ok && this.cont < 570) { J.vidas = 3; J.pontos = 0; J.usouCont++; this.est = 'fase'; this.renascer(); Som.musica(M.chefe ? 'chefe' : M.f.musica); } else if (this.cont <= 0) { this.salvar(); this.est = 'fimdejogo'; this.t = 0; } return; }
    if (this.est === 'fimdejogo') { if (ok && this.t > 60) this.irTitulo(); return; }
    if (this.est === 'resultado') { if (ok && this.t > 130) { if (this.n + 1 < FASES.length) { J.hp = 100; this.comecarFase(this.n + 1); } else { this.salvar(); this.est = 'final'; this.t = 0; } } return; }
    if (this.est === 'final') { if (ok && this.t > 240) this.irTitulo(); return; }
    if (this.est !== 'fase') return;
    if (Entrada.bateu('pausa')) { this.pausado = !this.pausado; Som.ef('menu'); } if (this.pausado) { if (Entrada.bateu('ok')) this.pausado = false; return; }
    if (this.parada > 0) { this.parada--; return; } this.mundo();
    if (this.vit && ++this.vit > 200) { this.vit = 0; this.bonus = { inim: (J.abates - this.ini.a) * 50, pres: (J.resgates - this.ini.r) * 2000, vida: Math.round(J.hp) * 30 }; J.pontos += this.bonus.inim + this.bonus.pres + this.bonus.vida; this.est = 'resultado'; this.t = 0; }
  },
  salvar() { if (J.pontos > this.recorde) { this.recorde = J.pontos; try { localStorage.setItem('rb_recorde', J.pontos); } catch (e) { } } },
  async irTitulo() { this.est = 'carrega'; await this.montar(0); this.est = 'titulo'; this.t = 0; Som.musica('titulo'); },
  mundo() {
    J.passo(); if (this.est !== 'fase') return; for (const a of M.atrasos) if (--a.t <= 0) a.f(); M.atrasos = M.atrasos.filter(a => a.t > 0);
    // emboscadas
    M.trava = null; for (const ev of M.f.eventos) { const s = ev.s ||= {}; if (!this.feitos.has(ev)) { if (J.x > ev.x) { this.feitos.add(ev); ev.s = { i: -1, v: [], x: M.cam, fim: false }; } continue; } if (s.fim) continue; if (s.v.filter(i => !i.fora).length <= (s.i + 1 < ev.ondas.length ? 1 : 0) && !s.pend) { s.i++; if (s.i >= ev.ondas.length) { s.fim = true; continue; } s.pend = ev.ondas[s.i].length; for (const [tipo, de, at = 0] of ev.ondas[s.i]) M.atrasos.push({ t: at + 1, f: () => { s.v.push(entrar(tipo, de)); s.pend--; } }); } if (ev.trava) M.trava = { x: s.x }; }
    for (const b of M.baus) passoBau(b);
    // chefe
    const fimX = M.f.largura - W; if (!M.chefe && !this.vit && !J.festa && M.cam >= fimX - 1 && !M.trava) { M.chefe = new CHEFES[M.f.chefe](); this.faixa('ATENÇÃO!'); Som.musica('chefe'); Som.falar('Atenção! ' + M.chefe.nome); M.suprimento = 900; }
    if (M.chefe) { M.chefe.passo(); if (M.chefe && !M.chefe.fim && --M.suprimento <= 0) { M.suprimento = 1500; M.baus = M.baus.filter(b => !b.queda || M.naTela(b.x)); if (!M.baus.some(b => b.queda && !b.aberto)) { const b = criaBau(fimX + rnd(70, W - 70), -20, null, 0); b.pousou = false; b.queda = true; M.baus.push(b); } } }
    for (const i of M.inim) { i.passo(); if (i.x < M.cam - 170 && !M.baus.some(b => b.guardas.includes(i))) i.fora = true; } M.inim = M.inim.filter(i => !i.fora);
    for (const m of M.mortos) { m.t++; fisica(m); if (m.chao) m.vx *= .86; } M.mortos = M.mortos.filter(m => m.t < 95);
    M.presos.forEach(passoPreso); M.presos = M.presos.filter(p => !p.fora); for (const o of M.objs) if (o.flash) o.flash--; M.objs = M.objs.filter(o => !o.fora);
    for (const i of M.itens) { i.t++; fisica(i, .18); if (i.chao) i.vx = 0; if (i.t > 20 && Math.abs(i.x - J.x) < (J.veic ? 40 : 16) && Math.abs(i.y - J.y) < 34) pegarItem(i); } M.itens = M.itens.filter(i => !i.fora && i.t < 900);
    this.balas(); this.bombas();
    for (const f of M.fogo) { f.t--; if (f.t % 12 === 0) { if (f.dono !== 'e') for (const i of M.inim) if (Math.abs(i.x - f.x) < 20 && Math.abs(i.y - f.y) < 26) ferirInim(i, 1.6, 'tiro', 1); if (f.dono !== 'p' && Math.abs(J.x - f.x) < 14 && Math.abs(J.y - f.y) < 16) J.ferir(8, 1); } } M.fogo = M.fogo.filter(f => f.t > 0);
    for (const p of M.fx) { p.t++; p.x += p.vx; p.y += p.vy; if (p.g) p.vy += p.g; if (p.quica && p.vy > 0 && p.y > M.gy(p.x)) { p.y = M.gy(p.x); p.vy *= -.45; p.vx *= .6; } } M.fx = M.fx.filter(p => p.q ? p.t < p.q.length * p.v : p.t < p.vida); for (const q of M.textos) { q.t++; q.y -= q.t < 20 ? .6 : .12; } M.textos = M.textos.filter(q => q.t < q.v);
    // câmera: só avança, como no fliperama
    const max = Math.max(M.cam, Math.min(fimX, M.trava ? M.trava.x : 1e9)); const alvo = clamp(J.x - W * .42 + J.lado * 18, M.cam, max); if (M.chefe) M.cam = fimX; else M.cam += clamp(alvo - M.cam, 0, 3.2);
    const preso = M.trava || M.chefe || this.vit; if (preso) { this.travado = true; M.siga = 0; } else { if (this.travado) { this.travado = false; M.siga = 200; } if (M.siga > 0) { M.siga--; if (M.siga % 40 === 30) Som.ef('menu'); } }
    M.treme *= .86; if (M.treme < .4) M.treme = 0; if (M.clarao > 0) M.clarao--;
  },
  balas() {
    for (const b of M.balas) {
      b.vida--; const passos = Math.ceil(Math.hypot(b.vx, b.vy) / 5); for (let k = 0; k < passos && b.vida > 0; k++) {
        b.x += b.vx / passos; b.y += b.vy / passos;
        if (b.y > M.gy(b.x)) { b.vida = 0; particulas(b.x, b.y, 3, ['#a06a3c', '#7a4a2c'], 1.3, .15, 16); break; }
        const o = M.objs.find(o => !o.fora && o.tipo !== 'lenha' && !(b.dono === 'e' && o.tipo === 'barril') && Math.abs(b.x - o.x) < { barril: 9, caixote: 14, sacos: 22, pneus: 19 }[o.tipo] && b.y > o.y - { barril: 28, caixote: 29, sacos: 22, pneus: 24 }[o.tipo]); if (o && !(b.dono === 'p' && (o.tipo === 'sacos' || o.tipo === 'pneus') && Math.abs(J.x - o.x) < 46)) { b.vida = 0; ferirObj(o, b.dono === 'p' ? b.dano : 1); break; }
        if (b.dono === 'p') {
          for (const i of M.inim) { if (i.fora || (b.fura && b.fura.includes(i))) continue; const c = i.caixa(); if (b.x < c.x - 2 || b.x > c.x + c.w + 2 || b.y < c.y || b.y > c.y + c.h) continue;
            if (i.tipo === 'escudo' && !b.fura && i.est !== 'guarda' && Math.sign(b.vx) === -i.lado && Math.abs(b.vy) < Math.abs(b.vx) * 1.3 && i.est !== 'golpe') { b.vida = 0; i.flash = 2; Som.ef('metal'); i.guardaEsc = (i.guardaEsc || 0) + b.dano; particulas(b.x, b.y, 4, ['#fff', '#ffe27a'], 2, .1, 14); if (i.guardaEsc > 15) { i.tipo = 'glock'; M.fx.push({ sp: OBJ.escudo, x: i.x, y: i.y - 20, vx: -i.lado * 1.5, vy: -4, g: .24, t: 0, vida: 60, giro: .2 }); } break; }
            ferirInim(i, b.dano, 'tiro', Math.sign(b.vx) || 1); if (b.fura) b.fura.push(i); else b.vida = 0; break; }
          if (b.vida > 0 && M.chefe && M.chefe.acerta(b)) { b.vida = 0; M.chefe.ferir(b.dano, b.x, b.y); }
          for (const q of M.bombas) if (q.hp && b.vida > 0 && Math.hypot(q.x - b.x, q.y - b.y) < 9) { q.hp = 0; q.fim = true; b.vida = 0; fxAnim(FX.boomP, q.x, q.y, 1); J.ganhar(50, q.x, q.y); }
        } else { const c = J.veic ? { x: J.x - 38, y: J.y - 46, w: 78, h: 44 } : J.caixa(); if (b.x > c.x && b.x < c.x + c.w && b.y > c.y && b.y < c.y + c.h && !J.morto && !(J.inv > 0)) { b.vida = 0; J.ferir(b.dano, Math.sign(b.vx) || 1); } }
      } if (!M.naTela(b.x, 24) || b.y < -20) b.vida = 0;
    } M.balas = M.balas.filter(b => b.vida > 0);
  },
  bombas() {
    for (const b of M.bombas) {
      b.t++; if (!b.tiro) b.vy += b.moeda ? .17 : G * .86; b.x += b.vx; b.y += b.vy; const c = M.gy(b.x); let boom = false; const pl = b.vy > 0 && !b.toca && M.plats().find(p => b.x > p[0] && b.x < p[0] + p[2] && b.y >= p[1] && b.y - b.vy <= p[1] + 1);
      if (b.dono === 'p') { boom = b.y >= c || pl || b.t > 110 || M.inim.some(i => Math.abs(i.x - b.x) < 12 && b.y > i.y - 42 && b.y < i.y + 2) || (M.chefe && M.chefe.acerta(b)) || M.objs.some(o => o.hp > 0 && o.tipo !== 'lenha' && Math.abs(o.x - b.x) < 12 && b.y > o.y - 28 && Math.abs(o.x - J.x) > 30); }
      else if (b.moeda) { const q = J.veic ? 36 : 11; if (Math.abs(J.x - b.x) < q && b.y > J.y - 42 && b.y < J.y) { J.ferir(12, Math.sign(b.vx)); b.fim = true; } if (b.y >= c) { if (b.qk) b.fim = true; else { b.qk = 1; b.y = c; b.vy *= -.55; } } }
      else if (b.toca || b.tiro) { const q = J.veic ? 40 : 11; boom = b.y >= c || (Math.abs(J.x - b.x) < q && b.y > J.y - 42 && b.y < J.y && !J.inv) || b.t > 260; }
      else { if (b.y >= c || pl) { b.y = pl ? pl[1] : c; b.vy *= -.42; b.vx *= .6; } boom = b.t > 84; }
      if (b.tiro && b.t % 3 === 0) fxAnim(FX.poeira, b.x, b.y + 4, 3);
      if (boom) { b.fim = true; const y = Math.min(b.y, c); explodir(b.x, y - 8, 34 * (b.gr || 1), b.d || 8, b.dono, b.gr || 1); if (b.s === FX.molotov) { for (const d of [-16, 0, 16]) M.fogo.push({ x: b.x + d, y: pl ? pl[1] : M.gy(b.x + d), t: 95 + rnd(30) | 0, dono: 'p' }); } }
    } M.bombas = M.bombas.filter(b => !b.fim && M.naTela(b.x, 80));
  },
  /* ---------- desenho ---------- */
  fundo(g, cam) { const c = this.cen; g.drawImage(c.ceu.base, 0, 0); const rep = (im, d, y = 0) => { let x = -((d % im.width + im.width) % im.width); for (; x < W; x += im.width) g.drawImage(im, Math.round(x), y); }; rep(c.ceu.nuvens, cam * .03 + this.t * .05); for (const k of c.cam) rep(k.c, cam * k.f); return rep; },
  desenhar() {
    const g = this.g; if (this.est === 'carrega') return; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    if (this.est === 'titulo' || this.est === 'historia') return Telas[this.est](g); if (this.est === 'final') return Telas.final(g);
    const cam = Math.round(M.cam), rep = this.fundo(g, cam); g.save(); g.translate(Math.round(rnd(-M.treme, M.treme) * .5), Math.round(rnd(-M.treme, M.treme) * .5)); g.drawImage(this.cen.mundo, cam, 0, W, H + 12, 0, 0, W, H + 12);
    g.save(); g.translate(-cam, 0); for (const o of M.objs) { carimbo(g, OBJ[o.tipo], o.x, o.y, false, o.flash > 0); if (o.tipo === 'lenha') carimbo(g, FX.chama[this.t / 5 % 6 | 0], o.x, o.y - 6); }
    for (const b of M.baus) { if (!b.pousou) carimbo(g, OBJ.paraquedas, b.x, b.y - 24); carimbo(g, b.aberto ? OBJ.bauAberto : OBJ.bau, b.x, b.y + 1); if (!b.aberto && b.pousou) { const n = b.faltam(); if (n) { if (Math.abs(b.x - J.x) < 260) { carimbo(g, soldadoIcone(), b.x - 10, b.y - 36); texto(g, 'X' + n, b.x + 1, b.y - 44, '#ff8a6a'); } } else if (this.t % 50 < 36) texto(g, 'E: ABRIR', b.x, b.y - 42, '#ffe27a', { al: 'c' }); } }
    for (const m of M.mortos) if (m.t < 62 || m.t % 6 < 3) carimbo(g, soldadoMorto(m.v, m.gira && !m.chao ? Math.min(4, m.t / 5 | 0) : Math.min(4, m.t / 4 | 0)), m.x, m.y, m.lado < 0);
    for (const p of M.presos) desenhaPreso(g, p); if (M.chefe) M.chefe.desenhar(g); if (M.veic) M.veic.desenhar(g); for (const i of M.inim) i.desenhar(g); J.desenhar(g); for (const i of M.itens) if (i.t < 760 || i.t % 8 < 4) carimbo(g, OBJ[i.tipo], i.x, i.y + 1);
    for (const f of M.fogo) carimbo(g, FX.chama[(this.t / 4 + f.x | 0) % 6], f.x, f.y + 2);
    for (const b of M.bombas) { if (b.moeda) carimbo(g, FX.moeda[b.t >> 2 & 1], b.x, b.y); else { g.save(); g.translate(Math.round(b.x), Math.round(b.y)); g.rotate(b.tiro || b.toca ? Math.atan2(b.vy, b.vx) : b.t * .25 * Math.sign(b.vx || 1)); g.drawImage(b.s.c, -b.s.ox, -b.s.oy); g.restore(); } }
    for (const b of M.balas) { const h = Math.hypot(b.vx, b.vy), ux = b.vx / h, uy = b.vy / h; if (b.dono === 'p') { const L = b.arma === 'g3' ? 15 : b.arma === 'glock18' ? 6 : 10; for (let i = 0; i < L; i++) { g.fillStyle = i < 3 ? '#fffbe0' : i < L * .6 ? '#ffd24a' : '#f98b1c'; const s = b.arma === 'glock18' || i > L * .7 ? 1 : 2; g.fillRect(Math.round(b.x - ux * i), Math.round(b.y - uy * i - s / 2), s, s); } } else { const x = Math.round(b.x), y = Math.round(b.y); g.fillStyle = '#7d0f16'; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x - 2, y - 3, 4, 6); g.fillStyle = '#ff7a2a'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#fff6c0'; g.fillRect(x - 1, y - 1, 2, 2); } }
    for (const p of M.fx) { if (p.q) { const s = p.q[p.t / p.v | 0]; if (!s) continue; if (p.rot !== undefined) { g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.rotate(p.rot); g.drawImage(s.c, -s.ox, -s.oy); g.restore(); } else carimbo(g, s, p.x, p.y); } else if (p.sp) { g.save(); g.translate(Math.round(p.x), Math.round(p.y)); if (p.giro) g.rotate(p.t * p.giro); const e = p.esc || 1; g.drawImage(p.sp.c, -p.sp.ox, -p.sp.oy, p.sp.w * e, p.sp.h * e); g.restore(); } else { g.fillStyle = p.p; g.fillRect(p.x | 0, p.y | 0, p.s, p.s); } }
    for (const a of M.f.agua) { for (let x = Math.max(a[0], cam - 2); x < Math.min(a[1], cam + W + 2); x++) { const gy = M.gy(x), y = a[2] + Math.round(Math.sin(x * .12 + this.t * .07)); if (gy > y) { g.fillStyle = 'rgba(38,128,146,.52)'; g.fillRect(x, y, 1, gy - y + 1); g.fillStyle = (x * 7 + (this.t >> 3) * 5) % 23 < 7 ? '#e6fbff' : '#8fd6de'; g.fillRect(x, y, 1, 1); } } }
    for (const q of M.textos) texto(g, q.s, q.x, q.y, q.c, { al: 'c' }); g.restore();
    rep(this.cen.frente, cam * 1.35); for (const f of this.cen.folhas) { f.x -= f.v * .6; f.y += f.v * (M.f.tema === 'poderes' ? -.5 : .5); f.p += .05; if (f.x < -5) f.x = W + 4; if (f.y > H) f.y = -4; if (f.y < -5) f.y = H; const x = (((f.x - cam * .8) % W) + W) % W + Math.sin(f.p) * 6; g.fillStyle = M.f.tema === 'poderes' ? (f.v > .55 ? '#ffb04a' : '#e8603a') : f.v > .55 ? '#f8bf22' : '#8fc04a'; g.fillRect(x | 0, f.y | 0, 2, f.p % 2 < 1 ? 1 : 2); } g.restore();
    if (M.clarao > 0) { g.fillStyle = `rgba(255,250,225,${Math.min(.9, M.clarao / 12)})`; g.fillRect(0, 0, W, H); } Telas.hud(g);
    if (this.est === 'resultado') Telas.resultado(g); if (this.est === 'continuar') Telas.continuar(g); if (this.est === 'fimdejogo') Telas.fimdejogo(g); if (this.pausado) Telas.pausa(g);
  },
};
let _ic; function soldadoIcone() { if (_ic) return _ic; const p = new Px(16, 16); p.arte(CABECA.boina, PC, 0, 0); return _ic = p.sprite(8, 12); }
function entrar(tipo, de) { const o = { est: 'anda', esp: rnd(20, 70), chao: true }; let i; if (de === 'C') { const x = clamp(J.x + (Math.random() < .5 ? -1 : 1) * rnd(70, 150), M.cam + 30, M.cam + W - 30); i = new Inimigo(tipo, x, -10, { ...o, desce: true, chao: false }); } else { const x = de === 'L' ? Math.max(2, M.cam - rnd(18, 40)) : M.cam + W + rnd(18, 46); i = new Inimigo(tipo, x, M.gy(x), o); } M.inim.push(i); return i; }
