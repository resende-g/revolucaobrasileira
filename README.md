# Revolução Brasileira

Jogo 2D de ação no estilo Metal Slug. Um revolucionário sai da mata que cerca Brasília e luta até a Praça dos Três Poderes para derrubar o Banco Capital. Obra de ficção e sátira.

![Missão 1](docs/missao1.png)
![Missão 3](docs/missao3.png)

## Jogar

Abra `index.html` no navegador (dois cliques bastam). Não há instalação, compilação nem arquivos externos.

| Ação | Teclado | Mouse / controle |
|---|---|---|
| Andar | `A` `D` ou setas | direcional |
| Mirar para cima / agachar | `W` / `S` | a mira segue o mouse |
| Pular (`S` + pulo desce da plataforma) | `Espaço` ou `K` | A |
| Atirar; encostado no inimigo, faca | `J` | clique / X |
| Molotov (no trator, canhão) | `L` | botão direito / B |
| Abrir baú, entrar e sair do trator | `E` | Y |
| Recarregar / trocar de arma | `R` / `Q` ou `1` a `5` | roda do mouse / LB e RB |
| Pausa / som | `P` / `M` | Start |

## O que tem

- **3 missões**: Mata do Planalto, Esplanada dos Ministérios e Praça dos Três Poderes, com ipês, buritis, bananeiras, helicônias e samambaias.
- **5 armas**: Desert Eagle (15 balas no pente e 5 carregadores de 25), Glock 18, AK-47, M4 e G3, que atravessa inimigos e escudos.
- **10 baús** guardados por 2, 3, 4… até 11 policiais. O baú só abre quando a guarda cai.
- **Inimigos do BOPE** de farda preta e colete, com Glock 19 e MP5; alguns trazem escudo ou granada.
- **3 chefes**: Caveirão, helicóptero Águia Negra e o Touro de Ouro.
- Trator blindado, presos para libertar, barris explosivos, combo, vidas, continuações e recorde.
- **3 dificuldades**: normal, arcade (um tiro mata) e fácil.

## Código

Canvas e Web Audio puros. Toda a arte é desenhada por código ao carregar, e a trilha é sintetizada.

| Arquivo | Conteúdo |
|---|---|
| `js/base.js` | matemática e entrada |
| `js/pixel.js` | rasterizador de pixel art e fonte |
| `js/sprites.js` | personagens, armas, veículos, explosões |
| `js/cenario.js` | vegetação, Brasília, paralaxe, terreno |
| `js/fases.js` | dados das armas e das missões |
| `js/entidades.js` | jogador, inimigos, baús, trator |
| `js/chefes.js` | os três chefes |
| `js/jogo.js`, `js/telas.js` | laço principal, colisões, HUD e telas |

Para mudar armas, guardas ou mapas, edite `js/fases.js`.

Teste: `node testes/jogar.mjs` (Node 22+ e Chrome) confere os controles e faz um robô terminar as três missões.
