'use strict';
/* Dados das missões. Coordenadas em pixels do mundo; chão é uma linha de pontos.
   plats: [x, y, largura, tipo] · baus: guardas crescem a cada baú do jogo (2, 3, 4 … 11)
   eventos: emboscadas [tipo, entrada, atraso]; entrada R direita, L esquerda, C corda */
const ARMAS = {
  deagle:  { nome: 'DESERT EAGLE', fala: 'Desert Eagle!', dano: 3.2, cad: 17, pente: 25, res: 125, vel: 9, esp: .015, treme: 2.4, rec: 42 },
  glock18: { nome: 'GLOCK 18', fala: 'Glock dezoito!', dano: 1.15, cad: 4, pente: 33, res: 165, vel: 8.5, esp: .09, treme: .8, rec: 34 },
  ak47:    { nome: 'AK-47', fala: 'A cá quarenta e sete!', dano: 2.7, cad: 7, pente: 30, res: 150, vel: 9.5, esp: .055, treme: 1.8, rec: 44 },
  m4:      { nome: 'M4', fala: 'Eme quatro!', dano: 2.1, cad: 5, pente: 30, res: 180, vel: 10, esp: .035, treme: 1.2, rec: 38 },
  g3:      { nome: 'G3', fala: 'Gê três!', dano: 5.2, cad: 11, pente: 20, res: 100, vel: 11, esp: .012, treme: 2.8, rec: 48, fura: true },
};
const ORDEM = ['deagle', 'glock18', 'ak47', 'm4', 'g3'];
const FASES = [
  { nome: 'MATA DO PLANALTO', sub: 'ARREDORES DE BRASÍLIA, 05H40', tema: 'mata', semente: 11, largura: 3640, musica: 'f1',
    chao: [[0, 222], [300, 222], [420, 208], [600, 208], [700, 222], [900, 222], [965, 242], [1115, 242], [1180, 222], [1480, 222], [1600, 202], [1850, 202], [1960, 222], [2250, 222], [2310, 243], [2470, 243], [2530, 222], [3640, 222]],
    agua: [[925, 1158, 231], [2270, 2510, 231]], piso: [],
    plats: [[478, 158, 92, 'deck'], [790, 172, 98, 'deck'], [893, 219, 292, 'ponte'], [1230, 172, 84, 'deck'], [1360, 126, 110, 'galho'], [1660, 152, 110, 'deck'], [2070, 172, 92, 'deck'], [2180, 126, 90, 'deck'], [2244, 219, 292, 'ponte'], [2620, 172, 84, 'deck'], [2850, 128, 104, 'galho'], [2960, 174, 80, 'deck'], [3196, 172, 84, 'deck'], [3300, 128, 84, 'deck']],
    decor: [['barraca', 560], ['placa', 1490, 'BRASÍLIA 20'], ['barraca', 2700], ['placa', 3080, 'PARE']],
    objetos: [['barril', 410], ['sacos', 660], ['caixote', 850], ['barril', 1225], ['caixote', 1290], ['sacos', 1550], ['barril', 2010], ['barril', 2040], ['sacos', 2200], ['caixote', 2600], ['barril', 2830], ['lenha', 1800], ['sacos', 2900]],
    baus: [[640, 'glock18'], [1340, null], [2050, 'ak47'], [2780, null]], presos: [[520, 158], [1430, 126], [2220, 126]],
    eventos: [{ x: 210, ondas: [[['glock', 'R'], ['glock', 'R', 50]]] }, { x: 800, ondas: [[['glock', 'R'], ['glock', 'L', 60], ['mp5', 'R', 90]]] }, { x: 1560, trava: true, ondas: [[['mp5', 'R'], ['glock', 'R', 30]], [['granada', 'R'], ['glock', 'L', 30], ['glock', 'C', 50]]] }, { x: 2330, ondas: [[['mp5', 'R'], ['granada', 'R', 50], ['glock', 'L', 90]]] }],
    chefe: 'caveirao' },
  { nome: 'ESPLANADA DOS MINISTÉRIOS', sub: 'EIXO MONUMENTAL, 12H15', tema: 'esplanada', semente: 23, largura: 3900, musica: 'f2',
    chao: [[0, 222], [520, 222], [620, 210], [840, 210], [920, 222], [1500, 222], [1600, 204], [1860, 204], [1960, 222], [3900, 222]], agua: [],
    piso: [[0, 520], [940, 1500], [1980, 2700], [3100, 3900]],
    plats: [[330, 176, 122, 'onibus'], [690, 160, 90, 'andaime'], [1060, 182, 90, 'conteiner'], [1150, 142, 90, 'conteiner'], [1660, 154, 120, 'andaime'], [2120, 176, 122, 'onibus'], [2330, 172, 80, 'andaime'], [2410, 126, 100, 'andaime'], [2820, 182, 96, 'conteiner'], [3520, 172, 72, 'andaime'], [3740, 172, 72, 'andaime']],
    decor: [['placa', 130, 'ESPLANADA'], ['muro', 560, 'TERRA E PÃO'], ['carro', 1330], ['placa', 1900, 'CONGRESSO 2'], ['muro', 2560, 'LIBERDADE'], ['carro', 3200]],
    objetos: [['pneus', 250], ['barril', 480], ['sacos', 800], ['barril', 1030], ['barril', 1290], ['pneus', 1400], ['sacos', 1560], ['caixote', 1620], ['barril', 2090], ['caixote', 2270], ['sacos', 2480], ['barril', 2700], ['barril', 2730], ['pneus', 3120], ['caixote', 3180]],
    baus: [[750, 'm4'], [1780, null], [2960, null]], presos: [[390, 176], [1190, 142], [2460, 126]], trator: 2030,
    eventos: [{ x: 150, ondas: [[['mp5', 'R'], ['glock', 'R', 40], ['glock', 'L', 90]]] }, { x: 1020, trava: true, ondas: [[['escudo', 'R'], ['mp5', 'R', 30]], [['granada', 'C'], ['glock', 'C', 30], ['mp5', 'L', 60]]] }, { x: 2140, trava: true, ondas: [[['escudo', 'R'], ['escudo', 'R', 40], ['glock', 'L', 60]], [['mp5', 'C'], ['mp5', 'C', 40], ['granada', 'R', 50]], [['glock', 'L'], ['glock', 'R'], ['escudo', 'R', 40]]] }, { x: 3160, ondas: [[['mp5', 'R'], ['mp5', 'C', 40], ['granada', 'R', 60]]] }],
    chefe: 'heli' },
  { nome: 'PRAÇA DOS TRÊS PODERES', sub: 'TORRE DO BANCO CAPITAL, 18H30', tema: 'poderes', semente: 37, largura: 3400, musica: 'f3',
    chao: [[0, 222], [700, 222], [800, 206], [1040, 206], [1140, 222], [1700, 222], [1780, 208], [2040, 208], [2120, 222], [3400, 222]], agua: [], piso: [[0, 700], [1140, 1700], [2120, 3400]],
    plats: [[360, 172, 110, 'marmore'], [500, 126, 90, 'marmore'], [860, 158, 110, 'marmore'], [1240, 182, 96, 'conteiner'], [1480, 172, 110, 'marmore'], [1600, 126, 90, 'marmore'], [1850, 158, 120, 'marmore'], [2260, 172, 110, 'marmore'], [3000, 172, 54, 'marmore'], [3070, 120, 190, 'marmore'], [3276, 172, 54, 'marmore']],
    decor: [['mastro', 90], ['carro', 250], ['mastro', 1180], ['muro', 1380, 'TODO PODER'], ['carro', 2180], ['mastro', 2500]],
    objetos: [['sacos', 320], ['barril', 620], ['sacos', 790], ['barril', 1210], ['pneus', 1420], ['barril', 1700], ['caixote', 1750], ['sacos', 2120], ['barril', 2400], ['barril', 2430], ['caixote', 2500]],
    baus: [[950, 'g3'], [1940, null], [2640, null]], presos: [[550, 126], [1640, 126], [2310, 172]], trator: 1330,
    eventos: [{ x: 160, ondas: [[['escudo', 'R'], ['mp5', 'R', 30], ['mp5', 'L', 60]]] }, { x: 430, trava: true, ondas: [[['mp5', 'C'], ['mp5', 'C', 30], ['granada', 'R', 30]], [['escudo', 'R'], ['escudo', 'L'], ['granada', 'C', 60]]] }, { x: 1420, trava: true, ondas: [[['mp5', 'R'], ['escudo', 'R', 20], ['glock', 'L', 30], ['glock', 'C', 60]], [['granada', 'R'], ['granada', 'L', 30], ['mp5', 'C', 50], ['mp5', 'C', 80]]] }, { x: 2300, ondas: [[['escudo', 'R'], ['mp5', 'C', 40], ['mp5', 'R', 70]]] }],
    chefe: 'touro' },
];
