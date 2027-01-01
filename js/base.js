'use strict';
/* Constantes, matemática e entrada (teclado, mouse, controle). */
const W = 480, H = 270;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
function semente(s) { // mulberry32: cenário sempre igual para a mesma semente
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const sobrepoe = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const Entrada = {
  teclas: {}, antes: {}, agora: {}, mouse: { x: 240, y: 130, b: 0, modo: false }, roda: 0, toque: {},
  mapa: {
    esq: ['KeyA', 'ArrowLeft'], dir: ['KeyD', 'ArrowRight'], cima: ['KeyW', 'ArrowUp'], baixo: ['KeyS', 'ArrowDown'],
    pulo: ['Space', 'KeyK'], tiro: ['KeyJ'], bomba: ['KeyL', 'KeyG'], usar: ['KeyE'], recarga: ['KeyR'], troca: ['KeyQ'],
    pausa: ['Escape', 'KeyP'], ok: ['Enter', 'NumpadEnter', 'Space', 'KeyJ'], mudo: ['KeyM'],
    a1: ['Digit1'], a2: ['Digit2'], a3: ['Digit3'], a4: ['Digit4'], a5: ['Digit5'],
  },
  iniciar(tela) {
    const usadas = new Set(Object.values(this.mapa).flat());
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (usadas.has(e.code)) e.preventDefault();
      if (!e.repeat) this.toque[e.code] = true; // um toque rápido entre dois quadros também conta
      this.teclas[e.code] = true;
      if (e.code === 'KeyJ') this.mouse.modo = false;
      Som.acordar();
    });
    addEventListener('keyup', e => { this.teclas[e.code] = false; });
    addEventListener('blur', () => { this.teclas = {}; this.mouse.b = 0; if (typeof Jogo !== 'undefined') Jogo.perdeuFoco(); });
    const pos = e => { const r = tela.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) / r.width * W; this.mouse.y = (e.clientY - r.top) / r.height * H; };
    addEventListener('mousemove', e => { pos(e); if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.mouse.modo = true; });
    addEventListener('mousedown', e => { pos(e); this.mouse.b |= 1 << e.button; this.toque['M' + e.button] = true; this.mouse.modo = true; Som.acordar(); });
    addEventListener('mouseup', e => { this.mouse.b &= ~(1 << e.button); });
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('wheel', e => { this.roda = Math.sign(e.deltaY); }, { passive: true });
  },
  ler() {
    this.antes = this.agora; const n = {};
    for (const k in this.mapa) n[k] = this.mapa[k].some(c => this.teclas[c] || this.toque[c]);
    if (this.mouse.b & 1 || this.toque.M0) { n.tiro = true; n.ok = true; }
    if (this.mouse.b & 4 || this.toque.M2) n.bomba = true;
    this.toque = {};
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if (gp) {
      const b = i => gp.buttons[i] && gp.buttons[i].pressed, ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const l = ax < -.4 || b(14), r = ax > .4 || b(15), u = ay < -.5 || b(12), d = ay > .5 || b(13);
      if (l || r || u || d || b(0) || b(2)) this.mouse.modo = false;
      n.esq ||= l; n.dir ||= r; n.cima ||= u; n.baixo ||= d; n.pulo ||= b(0); n.tiro ||= b(2) || b(7); n.bomba ||= b(1);
      n.usar ||= b(3); n.recarga ||= b(4); n.troca ||= b(5); n.pausa ||= b(9); n.ok ||= b(0) || b(9);
    }
    if (this.roda) { n.troca = true; this.roda = 0; }
    if (this.robo) Object.assign(n, this.robo);
    this.agora = n;
  },
  tem(k) { return !!this.agora[k]; },
  bateu(k) { return !!this.agora[k] && !this.antes[k]; },
};
