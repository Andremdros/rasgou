# Front desktop — reconhecimento (2026-12-07)

Navegado em 1366×860 no navegador do app. Capturas em `front-desktop-capturas/` (mesma pasta desta nota).
Nenhum arquivo do projeto foi alterado.

## Telas vistas
- Site: `/` (home), `/packs`, `/packs/<id>` (Alvoroço), `/arena`, `/arena/<mesa>`, `/fairness`, `/evento` e `/pasta` (pedem login).
- Galerias: `propostas/index.html`, `propostas/pixel/index.html`, `propostas/3d/index.html`, `propostas/carta/index.html`, `propostas/carta/pacote.html`.

## O que está menos temático / menos polido

### Choque com o KV em pixel (o principal)
1. **Sombras com desfoque por todo lado.** Na home, 92 elementos usam sombra borrada (ex.: botões `0 14px 30px -14px`), 3 usam vidro fosco (`backdrop-filter: blur(14px)` no rótulo do hero) e o brilho embaixo dos pacotes e cartas é um halo borrado (caps 02, 04, 06). O KV pede sombra dura, sem desfoque.
2. **Tudo em pílula.** 36 elementos com `border-radius: 999px` (menu, botões, filtros, preços, 1x/2x/5x). Nada lembra os blocos do pixel. Botões são brancos lisos ou "vidro" translúcido (cap 01).
3. **O dither só aparece no topo de algumas páginas e no rodapé.** Na home ele só surge no fim (cap 03). As seções do meio (Escolha seu pacote, Maiores achados, Arena, Como funciona) são um azul chapado com degradê suave, sem textura nem divisórias pixeladas.
4. **Raios de luz suaves** atrás da carta da Arena e da mesa (`/arena`, `/arena/<mesa>`): degradê radial com cara de "brilho genérico".

### Layout e acabamento
5. **Grade de pacotes 5 + 4** em `/packs` e na home: a última linha fica com um buraco à direita (cap 04).
6. **Rodapé desalinhado:** as colunas começam deslocadas e não seguem a margem do conteúdo (cap 03).
7. **"Dúvidas" na página do pacote** ocupa só metade da largura e deixa a outra metade vazia.
8. **Cores de botão inconsistentes:** em `/fairness` o "Entrar" é amarelo (cap 08); no resto é branco.
9. **Faixa "Maior em 24h"** mostra só "—" quando não há dado.
10. **Telas com login** (`/evento`, `/pasta`): o mesmo aviso genérico "Seu espaço está aqui." aparece até no Evento (cap 07). Falta um estado vazio temático (Rasguinho + frase de cada tela).
11. **Título da aba** da página do pacote é "Pacotes | Rasgou", não o nome do pacote (vem do build; só dá para corrigir via `enhance/`).
12. Foco pelo teclado existe (contorno branco 2 px), mas é igual ao padrão do navegador e não combina com o estilo; o hover dos botões só muda a sombra borrada.

### Galerias de `propostas/`
13. **A moldura das galerias não segue o pixel.** Os pacotes são pixel, mas os cartões em volta são vidro arredondado (`border-radius: 22px`), os filtros são pílulas e o modal usa `backdrop-filter: blur(6px)` e sombra `0 30px 80px` (`propostas/index.html` linhas 28–95) (cap 09).
14. **Títulos quebram feio:** "10 PROPOSTAS DE KV · FRENTE E / VERSO" (index e pixel) e "02 · HOLO/GRÁFICO" e "04 · KRAFT / COLAGEM" nos cards estreitos do 3D (cap 10).
15. **Fundos diferentes:** o 3D, a carta e o pacote prata usam azul-marinho quase preto, e o site usa azul-cobalto. As galerias não parecem do mesmo site.
16. **Grade com sobra:** 10 KVs em 4 colunas deixam 2 sozinhos na última linha.
17. **`carta/pacote.html` demora uns 3 s sem nada na tela** e mostra o texto alternativo quebrado ("Arte plana da frente do pacote") até carregar (cap 11). Falta um estado de carregamento.
18. Não há navegação comum entre as 5 galerias. Cada uma tem links soltos no parágrafo.

## Plano priorizado (aguardando liberação)

| # | Melhoria | Esforço | Arquivos | Depende de |
|---|---|---|---|---|
| 1 | **Pele "pixel" global no site:** botões e menu com cantos de bloco (raio 0–4 px, cantos "mordidos" de 2 px), sombra dura `4px 4px 0` no azul escuro, hover que "afunda" o botão 2 px, foco com contorno pixelado. Remove o vidro fosco e as sombras borradas. Tudo por CSS que sobrescreve o build. | M | `enhance/pixel-skin.css` (novo), `index.html`, `rasgou-home-estatico.html` | — |
| 2 | **Divisórias e fundos em dither entre seções** da home e das páginas internas (faixas 4×4 que sobem, como no rodapé), no lugar do azul chapado. Desenhadas em CSS/SVG leve, sem imagem nova. | M | `enhance/pixel-skin.css`, `enhance/sections.js` (novo, só se precisar marcar seções) | — |
| 3 | **Pacotes e cartas com sombra dura** em vez do halo borrado: base em degraus pixelados embaixo do pacote e moldura de bloco nas cartas; troca dos raios suaves da Arena por raios em dither. | P–M | `enhance/packs.css` | Coordenar com VFX se mexer no brilho holográfico ou na animação de entrada |
| 4 | **Polimento de layout:** grade de pacotes sem buraco (centralizar a última linha ou 3×3), rodapé alinhado à margem, "Dúvidas" em duas colunas, botão de `/fairness` no padrão, faixa "Maior em 24h" com texto em vez de "—", título da aba com o nome do pacote. | P | `enhance/pixel-skin.css`, `enhance/packs.js` | — |
| 5 | **Moldura pixel nas 5 galerias de propostas:** mesmo fundo cobalto com dither do site, cartões de bloco com sombra dura, filtros e botões no novo padrão, títulos sem quebra feia, barra de navegação comum entre as galerias. | M | `propostas/index.html`, `propostas/pixel/index.html`, `propostas/3d/index.html`, `propostas/carta/index.html`, `propostas/carta/pacote.html` (só CSS e HTML de cada página; não mexo em `kv.js`, `textures.js`, `carta.js`) | — |
| 6 | **Estado de carregamento** no `pacote.html` e no 3D (Rasguinho em pixel piscando no lugar da arte) e esconder o texto alternativo quebrado. | P | `propostas/carta/pacote.html`, `propostas/3d/index.html` | VFX, se quiserem que a animação de espera seja deles |
| 7 | **Estados vazios temáticos** para `/evento`, `/pasta` e telas que pedem login: Rasguinho com fala própria por tela e botão no novo padrão. | M | `enhance/empty-states.js` (novo), `enhance/pixel-skin.css` | Assets, se quiserem poses novas do Rasguinho (dá para começar com o SVG atual) |
| 8 | **Ícones e marcadores pixel** (setas, check, cadeado do sorteio verificável, passos do "Como funciona") no lugar dos ícones de linha fina. | M–G | `enhance/pixel-skin.css`, `enhance/icons.js` (novo) | Assets (sprites de ícone 16×16) |

Ordem sugerida: 1 → 4 → 3 → 2 → 5 → 6 → 7 → 8. Os itens 1 e 4 já mudam bastante a "cara" com pouco risco, porque é só CSS por cima do build.

Observações:
- Nada disso exige mexer em `assets/` (build). Tudo entra por `enhance/` e pelos HTMLs da minha área.
- `index.html` hoje só carrega `enhance/packs.css` e `enhance/packs.js`. O `hero3d.js` é carregado sob demanda pelo `packs.js`. Para novos arquivos eu acrescentaria 1 linha de `<link>`/`<script>` no `index.html` e no `rasgou-home-estatico.html`.
- Erros 401 no console vêm da API (`/v1/*`) sem login. É esperado, não é bug do front.
