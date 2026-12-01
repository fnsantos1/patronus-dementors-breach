# Patronus: The Dementor's Breach

Trabalho final da disciplina de **Computação Gráfica** — Instituto de Ciência e
Tecnologia, UNIFESP (Campus São José dos Campos).

Jogo 3D de sobrevivência em primeira pessoa (modo horda): o jogador é um mago
em uma câmara fechada que precisa repelir ondas de Dementadores conjurando o
feitiço do Patrono através de gestos com a varinha.

**Tecnologia:** Three.js r169 sobre WebGL. Sem build step — ES Modules nativos,
com a biblioteca versionada em `vendor/three/`.

## Integrantes

| Nome | RA |
|---|---|
| Andrey Prado de Oliveira | 168491 |
| Diogo José Santos | 168632 |
| Fabricio Nascimento dos Santos | 170552 |
| João Victor Assaoka Ribeiro | 168863 |
| Kauan Domingues de Souza | 170347 |

## Como executar

ES Modules não carregam por `file://`, então é preciso um servidor HTTP local:

```bash
python3 -m http.server 8000
```

Depois abra <http://localhost:8000>.

## Controles do jogo e visualizador

| Tecla / Ação | Descrição |
|---|---|
| `Enter` / botão **Iniciar partida** | começar a partida (na tela inicial) |
| `W` `A` `S` `D` | movimentar o Conjurador |
| `Botão Direito` (arrastar) | desenhar magia (`○` Patrono, `△` Feixe, `□` Escudo, `―` Dash) |
| `Espaço` | carregar aura da varinha |
| `R` | reiniciar partida (na tela de fim de jogo) |
| `1` | câmera em 1ª pessoa (padrão) |
| `2` | câmera em 3ª pessoa, sobre o ombro |
| `3` | câmera zenital |
| `0` | câmera livre |
| `G` | mostrar grade e eixos |
| `L` | alternar wireframe |
| `U` | alternar xadrez de UV (conferir mapeamento) |
| `C` | liga/desliga o candelabro |
| `5` / `6` / `7` / `8` | liga/desliga a tocha norte / sul / oeste / leste |
| mouse (botão esquerdo) | girar visão (1ª/3ª pessoa) ou orbitar (câmera livre) |

## Estrutura

```
.
├── index.html                  # importmap + HUD
├── src/
│   ├── main.js                 # cena, iluminação, câmeras, loop de render
│   ├── scene/room.js           # a câmara: chão, paredes, teto, colunas, tochas
│   ├── core/
│   │   ├── textures.js         # texturas procedurais e carregamento em assets/
│   │   ├── particles.js        # sistema de partículas e névoa etérea
│   │   ├── gestures.js         # reconhecimento de gestos 2D com o mouse
│   │   └── spells.js           # magias (Patrono, Feixe e Escudo)
│   └── characters/
│       ├── conjurer.js         # Conjurador: braço + varinha (6 malhas)
│       ├── dementor.js         # Dementador: manto + capuz + braços (11 malhas)
│       └── patronus.js         # Patrono: cervo espectral (15 malhas)
├── vendor/three/               # Three.js r169 versionado
└── docs/                       # proposta, capturas de tela e vídeo
```

Todos os modelos são **próprios**, construídos por código a partir de
primitivas do Three.js — não há modelos externos nem arquivos de textura no
projeto. O acabamento é de propósito blocado: o corpo dos personagens é feito
de `BoxGeometry`, os cones têm 4 lados (viram pirâmides) e o manto do
Dementador é um prisma de base quadrada. Com `flatShading` as facetas ficam
todas à mostra — a cena inteira tem cerca de 450 triângulos.

## Status das entregas

- [x] **Entrega 1** — Proposta do trabalho final (`docs/Entrega1-Proposta.pdf`)
- [x] **Entrega 2** — Modelagem 3D e construção inicial da cena
  - [x] Personagens do item 3.1 da proposta (Conjurador, Dementador, Patrono)
  - [x] Câmara 14 × 14 × 5 m: chão, paredes, teto, colunas, obstáculos e tochas
  - [x] Iluminação interna: candelabro, tochas e luz da varinha
  - [x] Câmeras em 1ª pessoa, 3ª pessoa, zenital e livre
  - [x] Relatório da entrega: [PDF](docs/Entrega2-Relatorio.pdf) e [RELATORIO.md](RELATORIO.md)
  - [x] Capturas de tela / vídeo em `docs/`
- [x] **Entrega 3** — Câmeras, projeção perspectiva e iluminação
  - [x] Cena integrada com os modelos da Entrega 2
  - [x] Quatro câmeras alternáveis por tecla
  - [x] Projeção perspectiva (`PerspectiveCamera` em `src/main.js`)
  - [x] Liga/desliga individual do candelabro e das tochas
  - [x] Relatório da entrega: [docs/Entrega3-Relatorio.pdf](docs/Entrega3-Relatorio.pdf)
  - [x] Vídeo da demonstração técnica: [docs/Demonstracao_Entrega_3.mp4](docs/Demonstracao_Entrega_3.mp4)
  - [x] Índice completo de documentação em [docs/README.md](docs/README.md)
- [x] **Entrega 4** — Texturas e materiais
  - [x] Múltiplas texturas aplicadas ao cenário (paredes, piso, teto, colunas, móveis) e personagens (varinha, manto dos Dementadores)
  - [x] Mapeamento UV com modo de inspeção (`U` — xadrez de UV)
  - [x] Integração com iluminação (mapas de normais e rugosidade reagindo às luzes)
  - [x] Relatório da entrega: [docs/Entrega4-Relatorio.pdf](docs/Entrega4-Relatorio.pdf)
- [ ] **Entrega 5** — Jogabilidade, interação e pontuação
  - [x] Corpo completo do Conjurador, movimentação `WASD`, Dash (`―`) e rotação de câmera
  - [x] Sistema de magias por gestos com o mouse (`○` Patrono, `△` Feixe, `□` Escudo)
  - [x] Colisões, IA dos Dementadores (3 padrões + ataques melee/mágico com cooldown) e sistema de ondas
  - [x] HUD com Vida, Pontuação e Onda, condições de Vitória (3 ondas) / Derrota e reinício (`R`)
  - [x] Deploy contínuo no GitHub Pages (`.github/workflows/pages.yml`)
  - [ ] Vídeo da demonstração técnica

## Texturas

As texturas em `assets/texturas/` são nossas, geradas por
`tools/gerar-texturas.py`, com duas exceções, ambas em licença CC0 (domínio
público) e reduzidas para 1024 px:

- paredes (`rocha*.jpg`) — **Rock022**, do [ambientCG](https://ambientcg.com)
- chão, teto e colunas (`piso*.jpg`) — **Cobblestone Irregular Floor 001**
- móveis (`tabua*.jpg`) — **Planks024C**, do [ambientCG](https://ambientcg.com)
- manto dos Dementadores (`couro*.jpg`) — **Leather Armor 002**
