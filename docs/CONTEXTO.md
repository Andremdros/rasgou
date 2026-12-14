# Contexto do projeto Rasgou (para quem continua)

Atualizado em 2026-12-14. Este documento resume tudo o que foi feito e decidido até aqui, para outra pessoa ou outro Claude continuar sem perder contexto.

## 1. O que é o Rasgou

Rasgou (rasgou.com) é uma plataforma de **pacotes de cartas físicas colecionáveis**, hoje de Pokémon. A pessoa:
1. escolhe um pacote: Picote, Faísca, Estalo, Rasante, Rebote, Reviravolta, Alvoroço, Estouro e Último Lacre, do mais barato ao mais caro;
2. vê as chances antes de abrir e abre online, com **sorteio verificável** (página /fairness);
3. fica com a carta física: guarda no **Acervo** (/pasta), aceita a **Oferta** de volta em saldo ou pede o **envio** (/shipping).

Também há a **Arena** (/arena), com mesas de abertura em grupo, o **Evento** (/evento) com check-in e recompensas, a **Carteira** (/saldo) e o **Perfil**. O público é 18+. O mascote é o **Rasguinho**.

## 2. O que existe neste repositório

| Camada | Onde | Estado |
|---|---|---|
| Site publicado (build Vite) | `index.html`, `assets/` | Cópia do build de produção. Não há código-fonte aqui, então **não edite `assets/`**. |
| Melhorias visuais por cima do build | `enhance/` | Feito e conferido (detalhes na seção 4). |
| Home estática | `rasgou-home-estatico.html` | Abre sem servidor. Recebe a mesma camada `enhance/`. |
| Galerias de propostas | `propostas/` | 12 páginas. Veja `docs/INTERFACES.md`. |
| Abertura de pacotes (VFX) | `propostas/vfx/` + `propostas/carta/abertura.html` | Feito: abre os 16 pacotes do catálogo. |
| Assets por IA | `propostas/assets-ia/` + `tools/` | Lotes 00, 02, 03 e 05 gerados pelo Codex CLI. |
| Histórico das sessões | `docs/historico/` | Relatórios de cada etapa. As capturas ficam só na cópia local, veja a seção 10. |

## 3. Direção visual (decidida pelo dono do projeto)

- **Visual humano, não "cara de IA".** Use pixel art com dither de Bayer, cor chapada, rampa curta de cor e **sombra dura sem desfoque**. Proibido: vidro fosco, brilho borrado, "pílulas", bloom, faíscas espalhadas, cristais, veludo e reflexo plástico.
- **KV dos pacotes:** 10 embalagens pixel geradas em código (`propostas/pixel/kv.js`, PNGs em `propostas/pixel/png/`): Maré, Musgo, Terracota, Abissal, Tempestade, Rubi, Tesouro, Prisma, Eclipse e Solar, com frente e verso. Linhas e raridades: ECO (Comum), FLUXO (Incomum), VETOR (Raro), NOVA (Épico) e NEXO (Mítico).
- **Os pacotes do site usam essas embalagens**, cada uma com o nome do pacote (`enhance/packs-kv/`, mapeamento `RX_KV` no topo de `enhance/packs.js`). Eclipse fica de fora, porque são 9 pacotes para 10 KVs.
- **Fonte oficial do KV: Bungee** (SIL OFL 1.1). Use só em títulos grandes, pelo token `var(--font-kv)` (`nyzor/fonts/kv.css`, `nyzor/fonts/kv-font.js` com `loadKvFont` e `fitKvSize`). Texto miúdo vai em **Inter**. Russo One era a fonte anterior e ficou como legado. A comparação de fontes está em `propostas/fonte-kv.html`.
- **Arte das cartas: exceção à regra do pixel.** A carta pode ser holográfica. A arte padrão é o Rasguinho em **holo "gelo rachado"** (`propostas/assets-ia/03-cartas-holo/2-cracked-ice.png`).
- **Mascote Rasguinho** (`nyzor/mascote/rasguinho.svg`): pacotinho branco, um pouco mais largo embaixo, com borda serrilhada em cima, canto superior direito rasgado e dois olhos ovais verticais. Sempre fiel a essa forma.
- **Acessibilidade e sensibilidade à luz:** nada de flash piscando nem giro rápido. Com `prefers-reduced-motion`, os efeitos ficam parados ou mais leves.

## 4. O que foi feito no site (`enhance/`)

Tudo entra por CSS e JS carregados pelo `index.html` (e pelo `rasgou-home-estatico.html`), sem tocar no build:

- **`pixel-skin.css`** (pele pixel global):
  - botões e menu em bloco, sombra dura e sem vidro;
  - grade de pacotes 5+4 centralizada, rodapé alinhado e "Dúvidas" em 2 colunas;
  - botão de /fairness no padrão;
  - divisórias em dither entre as seções;
  - raios da Arena em dither, parados.
- **`packs.js` / `packs.css`:**
  - inclinação 3D, brilho holográfico e flutuação nos pacotes;
  - holo nas cartas;
  - embalagens KV com o nome de cada pacote (`RX_KV_ON = false` desliga e volta ao pacote do build);
  - título da aba com o nome do pacote;
  - base em degraus com dither e contorno na cor da raridade.
- **`hero3d.js`** (hero 3D da home, three.js r180 em `vendor/three/`):
  - etapas Pacotes → Cartas → Slab, com botões, troca automática, clique ou arraste para girar e Espaço para pausar;
  - a etapa Pacotes mostra só embalagens Rasgou: ESTOURO no centro e REVIRAVOLTA, PICOTE, REBOTE e ALVOROÇO em leque.
  - Os sprites antigos da concorrente (pasta `assets/rips-pack/`) **não são mais usados**.

## 5. Abertura de pacotes (VFX)

A página é `propostas/carta/abertura.html?pack=<id>`. Os ids são `prata`, `01-mare` … `10-solar`, `3d-pixel`, `3d-holo`, `3d-neon`, `3d-kraft` e `3d-chrome`. A lista de todos fica em `propostas/vfx/index.html`.

O fluxo segue o padrão do mercado (pacote → rasgar → carta virada → virar → revelar com faixa de raridade → zoom):
1. **Rasgar:** arraste no topo do pacote ou use o botão. O rasgo é em pixel, com degraus de 8 px, papel aparente, fibras e lascas. Ele abre pelo lado onde o dedo começou, e a tira dobra e cai com peso (`vfx/tear.js`).
2. **Luz:** um leque de feixes em pixel sai do trecho rasgado e estoura quando a tira solta (`vfx/light.js`).
3. **Saída da carta:** a carta espia tremendo, dispara com rastro de luz e pousa com um baque, ondas de choque e tremor. Ao passar o mouse, ela inclina e brilha.
4. **Revelar:** toque na carta virada. O efeito cresce com a raridade (tabela `FXR` em `opening.js`): Raro ou acima tem "carga" antes de virar, Épico tem chuva arco-íris e Mítico tem chuva de ouro. Depois aparece a faixa diagonal com a raridade e o nome (`vfx/banner.js`).
5. **Zoom** da carta, com holo que acompanha o mouse.
6. **Opções:**
   - Som sintetizado com WebAudio (`vfx/sound.js`), sem arquivos de áudio.
   - Modo Turbo (×0,45). Som e Turbo ficam salvos em `localStorage` (`rasgou-som`, `rasgou-turbo`).

A **carta revelada** é, por padrão, uma carta Pokémon real do site, sorteada pela raridade do pacote (`vfx/cards.js`, imagens via `/cdn`). Isso é **só mockup interno**, porque são cartas licenciadas. Com `?carta=rasguinho` aparece a carta Rasguinho holo, que também é a reserva se a imagem não baixar.

Para testes, o console expõe `window.__open`, com `autoTear`, `reveal`, `reset`, `openZoom`, `setTear` e `state`.

## 6. Cartas e pacotes 3D

- `propostas/carta/carta.js` desenha a carta em canvas 1000×1400: frente e verso, moldura cromada, objeto `CARD` com nome, raridade, número e recorte da arte, e as funções `loadCardArt` e `renderHoloMask`.
- `propostas/3d/textures.js` + `packs3d.js` fazem o pacote 3D em three.js, com relevo por mapa de altura e verso com volume para fora. Há 5 estilos (Pixel, Holográfico, Neon, Kraft colagem, Cromado + ouro), mais `ICON_STYLE` (pacote prata).
- A arte original da carta prata (`propostas/carta/icone.webp`) é um ícone de franquia licenciada. Ela vale **só como mockup interno**, não é mais a arte padrão e não está no repositório público. Sem ela, o pacote prata usa o Rasguinho holo.

## 7. Assets por IA

- **Ferramenta principal: Codex CLI** (`tools/codex-image.mjs`). Usa o login do ChatGPT e não cobra por imagem, só gasta o limite do plano. Cada lote fica em `propostas/assets-ia/<lote>/`, com `PROMPTS.md` e uma página de comparação.
- **Venice** (`tools/venice-image.mjs`): está pausada. Precisa de `VENICE_API_KEY` no ambiente; o passo a passo está em `propostas/assets-ia/LEIA-ME.md`.
- **Guia de prompt:** `propostas/assets-ia/GUIA-ESTILO.md`. Descreva a técnica (pixel, serigrafia), use paleta fechada em hex, não peça texto gerado, coloque o Rasguinho por cima depois, aplique no máximo um efeito por imagem e passe a lista de proibidos.
- **`tools/pixel-snap.mjs`:** limpa pixel art gerada por IA (grade, paleta do KV, fundo transparente).

Os lotes:

| Lote | Resultado |
|---|---|
| 00 · teste | Rasguinho pixel de amostra, aprovado. |
| 02 · cartas | 6 estilos, nenhum aprovado. O dono preferiu a carta holográfica. |
| 03 · cartas holo | 4 versões. **"Gelo rachado" escolhida** e "faixas de prisma" ficou em segundo. |
| 04 · vozes (TTS) | Só o plano (`PLANO.md`): Qwen3-TTS local, cerca de 4 GB, Apache-2.0, 20 falas. **O download nunca foi aprovado.** |
| 05 · storyboard | 6 quadros verticais para vídeo. O Codex recusou um personagem licenciado, então foi trocado pelo **"Dobra"**, um personagem original de origami violeta com máscara branca (nome provisório). A pasta ainda se chama `05-mockup-mewtwo`. |

Imagens de IA descartadas pelo visual exagerado ficam em `propostas/descartadas-ia/`, como exemplo do que não fazer. A única aprovada dessa leva foi `propostas/pacotes/01-blue.png`.

## 8. Como o trabalho foi organizado

O trabalho foi feito no Claude Code com 4 sessões paralelas:
1. **Orquestrador:** distribui tarefas, confere os resultados e mantém `propostas/ORQUESTRACAO.md`.
2. **Assets:** gera imagens com o Codex.
3. **Front desktop:** cuida de `enhance/`, das galerias e da tipografia.
4. **VFX:** cuida de `propostas/vfx/` e da abertura.

`ORQUESTRACAO.md` tem o quadro de tarefas, **quem é dono de cada arquivo** e o registro de decisões. Quando a pasta ainda não era git, cada sessão copiava o arquivo antes de editar. Agora que é repositório, use commits.

## 9. Pendências e decisões em aberto

- **Página da carta** (`propostas/carta/index.html`): falta confirmar qual carta é o padrão. Hoje é uma carta Pokémon real sorteada, e `?carta=rasguinho` mostra o Rasguinho holo. A alternativa é inverter: Rasguinho primeiro e Pokémon num link à parte.
- **Front, itens 7 e 8:** faltam os estados vazios temáticos (/evento, /pasta, login) e os ícones pixel 16×16. Os dois dependem do Assets gerar as poses do Rasguinho e os ícones.
- **Assets, backlog:**
  - Rasguinho em 6 poses;
  - 10 ícones de interface;
  - 5 selos de raridade;
  - folha de partículas da abertura;
  - fundos das 10 linhas;
  - lote 01 de calibração, em espera.
- **VFX, backlog:**
  - abertura em lote (5 ou 10 pacotes);
  - Turbo em lote com resumo;
  - prévia de raridade (o verso brilha);
  - rasgar o pacote 3D de verdade;
  - microanimações de interface.
- **Vozes (Qwen3-TTS):** falta aprovar o download de ~4 GB.
- **Storyboard "Dobra":** nos quadros 5 e 6 a aura ficou brilhante demais, e o texto miúdo do pacote borra quando o pacote aparece pequeno.
- **Não testado:** o modo de movimento reduzido na abertura nunca foi simulado no navegador, e os sons nunca foram ouvidos por uma pessoa.

## 10. Cuidados e o que NÃO está no repositório público

O repositório é **público**. Material de terceiros fica só na cópia local do dono, listado no `.gitignore`:

| Fora do público | Por quê | Efeito num clone |
|---|---|---|
| `propostas/carta/icone.webp`, `propostas/carta/png/pacote-prata.png` | Ícone de personagem licenciado (Pokémon) | O pacote prata e a abertura usam automaticamente o **Rasguinho holo** no medalhão (fallback em `3d/textures.js`) |
| `assets/rips-pack/`, `propostas/_ref/referencia-rips-*.png` | Marca e sprites da concorrente RIPS, usados só como referência | Nada quebra: o site já não usa esses arquivos |
| `avatar/` | Avatares do build com personagens Pokémon | No site, os avatares aparecem vazios |
| `assets/card-back.jpg` | Verso oficial de carta Pokémon | No site, o verso da carta aparece vazio |
| `livedrops/fonts/` (Rouben) | Licença de redistribuição não confirmada | A faixa de drops usa uma fonte reserva |
| `bulbasaur.jpeg` | Arte licenciada | Nenhum |
| Imagens de `docs/historico/` e capturas de telas com cartas Pokémon | Mostram cartas, o ícone licenciado ou a RIPS | As anotações em texto continuam no repositório |

As cartas Pokémon que aparecem no site e na abertura vêm da API/CDN do rasgou.com (`/cdn/…`) quando o servidor roda. Elas não estão no repositório. Use-as só como mockup interno.

Outras regras:
- **Nada novo de terceiros no repositório:** não adicione personagens, logos nem cartas de franquias. Se precisar de material assim localmente, ponha o caminho no `.gitignore` antes de criar o arquivo.
- **Segredos:** nunca coloque chave de API em arquivo ou commit. Os scripts leem as chaves só de variável de ambiente.
- **Build:** `assets/` muda quando o site em produção é atualizado. Se trocarem os hashes dos arquivos, ajuste as linhas do `index.html` que carregam o build.
