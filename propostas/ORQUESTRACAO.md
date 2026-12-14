# Orquestração — Projeto Rasgou

Arquivo mantido **só pelo orquestrador**. As sessões especialistas leem, não editam.
Última atualização: 2026-12-07

## Contexto rápido

- Cópia local do front compilado de rasgou.com, servida por `node server.mjs` em http://localhost:5173 (já rodando; ninguém sobe outro servidor na 5173).
- A pasta **não é git**: todas as sessões editam os mesmos arquivos. Cada uma mexe só na sua área.
- Gosto do usuário: visual humano, seguindo o KV em pixel do site (dither, sombras duras); fontes Russo One + Inter (`nyzor/fonts`); mascote Rasguinho (`nyzor/mascote/rasguinho.svg`).
- Imagens de IA: só `propostas/pacotes/01-blue.png` foi aprovada. As de `propostas/descartadas-ia/` foram rejeitadas ("texturas exageradas com visual de IA").
- Ícone de Pikachu da carta prata (`propostas/carta/icone.webp`): marca licenciada, **só mockup interno**, nunca em material público.
- Briefing das 10 embalagens: `propostas/briefing-kv.md` (ECO/FLUXO/VETOR/NOVA/NEXO × 2 KVs cada).

## Equipe

| # | Sessão | Id | Papel |
|---|--------|----|-------|
| — | Sessão-mãe "Rasgou UI migration" | `local_18006956-72fb-4df6-a677-5a8a554ee3f8` | Abriu a equipe; repassa pedidos do usuário |
| 0 | Orquestrador | esta sessão | Distribui tarefas, confere resultados, fala com o usuário |
| 1 | Criador de assets | `local_68e57b7b-2e77-496e-b8e0-75a5fa7b4fa8` | Imagens via prompts (Codex CLI / API Venice) |
| 2 | Front desktop | `local_13e6264f-1472-44b6-b9aa-8481bc9cd400` | Polimento da interface desktop, mais temática Rasgou; dono de tipografia/estilos |
| 3 | VFX e animações | `local_15f3ca67-45d3-4f66-b251-38a134a08158` | Animações de interface e de abertura de pacotes |

## Donos de arquivos

| Área / arquivo | Dono |
|---|---|
| `propostas/assets-ia/` (nova), `tools/` (nova, incl. `tools/tts/`) | 1 · Assets |
| `index.html`, `rasgou-home-estatico.html` | 2 · Front |
| `enhance/` (exceto animações de abertura), incl. `enhance/pixel-skin.css` e `enhance/packs-kv/` (novos) | 2 · Front |
| `propostas/index.html`, `propostas/pixel/index.html`, `propostas/3d/index.html`, `propostas/carta/index.html`, `propostas/carta/pacote.html` | 2 · Front |
| `propostas/fonte-kv.html` (nova, comparação de fontes) | 2 · Front |
| `nyzor/fonts/` — adicionar Bungee + OFL.txt; novos `nyzor/fonts/kv.css` e `nyzor/fonts/kv-font.js` (token) | 2 · Front (autorizado) |
| `propostas/carta/abertura.html`, `propostas/3d/packs3d.js`, `propostas/vfx/` (nova, incl. `cards.js` — outros só importam) | 3 · VFX |
| `propostas/ORQUESTRACAO.md` | 0 · Orquestrador |

**Arquivos compartilhados — travados.** Só uma sessão por vez, e só com autorização do orquestrador:

| Arquivo | Com quem está agora |
|---|---|
| `propostas/pixel/kv.js` | livre — Bungee aplicada pelo Front, 20 PNGs reexportados (conferido `05-tempestade.png`) |
| `propostas/3d/textures.js` | livre — Bungee aplicada pelo Front (5 estilos 3D + ícone prata; "ABRA." corrigido no pacote prata) |
| `propostas/carta/carta.js` | livre — arte padrão gelo rachado; exporta `loadCardArt()`, `renderHoloMask()`, `ART_ICONE` (só teste interno) |
| `server.mjs` | livre (ninguém autorizado) |

Fora de qualquer área (não mexer sem pedir): `assets/` (build compilado), `nyzor/`, `livedrops/`, `evento/`, `avatar/`, `vendor/`, `propostas/_ref/`, `propostas/pacotes/`, `propostas/descartadas-ia/`, PNGs exportados em `propostas/*/png/` e `propostas/3d/verso/`.

## Regra de backup

- A pasta não tem git. **Antes de editar qualquer arquivo existente**, copie o original para `side-session-notes/…/<sessao>-backups/` (estrutura de pastas igual à do projeto) e anote no LEIA.md da pasta.

## Regras de gasto

- Geração de imagem custa dinheiro. **Nenhum lote sai sem o usuário aprovar prompts e quantidade.**
- Nunca colar chave de API no chat nem em arquivo versionável; ler de variável de ambiente.

## Quadro de tarefas

### A fazer

- 2 · Front — backlog do reconhecimento (aguardando consolidação com o usuário):
  - 7. Estados vazios temáticos para /evento, /pasta e telas de login (`enhance/empty-states.js`). Depende do Assets, se houver poses novas.
  - 8. Ícones pixel 16×16. **Depende de sprites do Assets.**

- 1 · Assets — backlog (só depois da calibração aprovada):
  - 2. Rasguinho em 6 poses, sprites pixel (para Front/VFX)
  - 3. 10 ícones de interface pixel, fundo transparente (Front, item 8)
  - 4. 5 selos de raridade COMUM→MÍTICO (Front)
  - 5. Folha de partículas da abertura: papel rasgado, confete, lascas de foil (VFX)
  - 6. Fundos das 10 linhas

- 3 · VFX — ideias de backlog (aguardando prioridade do usuário):
  1. Efeito próprio por raridade (Raro onda de choque; Épico tremor + arco-íris; Mítico câmera lenta, moedas, fundo escurecendo)
  2. Abertura em lote (5/10 pacotes, leque, maior raridade por último)
  3. Turbo em lote com resumo
  4. Prévia de raridade (verso brilha na cor antes de girar)
  5. Rasgar o pacote 3D de verdade (three.js)
  6. Microanimações de interface (botão amassa, hover, contador de preço)

### Em andamento
- 3 · VFX — **ocioso**, aguardando o usuário escolher o próximo efeito do backlog.
- 2 · Front — depois: (próximos: hero RIPS — decisão do usuário; itens 7/8 — dependem do Assets).

### Feito
- 1 · Assets — **lote 05 · storyboard "Dobra"** (Codex, R$0): 6 quadros 2:3 em `propostas/assets-ia/05-mockup-mewtwo/` + página com recorte 9:16. Personagem e pacote ESTOURO consistentes; quadro 6 refeito 1×; quadros 5–6 com aura um pouco brilhante demais. Conferido pelo orquestrador (quadros 1, 4, 6).
- 2 · Front — **hero 3D sem RIPS**: `enhance/hero3d.js` (só `sprite()`) usa as KVs de `enhance/packs-kv/` (centro Estouro/Prisma, Reviravolta, Picote, Rebote, Alvoroço). Sprites RIPS ficam no disco sem uso. Backup `hero3d.js.antes-kv`. Conferido pelo orquestrador (etapa Pacotes, 1366 px).
- 2 · Front — **pacotes do site com KV pixel + nome do pacote**: Picote→Maré, Faísca→Musgo, Estalo→Terracota, Rasante→Abissal, Rebote→Tempestade, Reviravolta→Rubi, Alvoroço→Tesouro, Estouro→Prisma, Último Lacre→Solar (Eclipse fora). PNGs em `enhance/packs-kv/`; `RX_KV` / `RX_KV_ON` no topo de `enhance/packs.js`. Vale em todo o site (home, /packs, pacote, Arena, drops). Backups `.antes-kv`. Conferido pelo orquestrador em /packs.
- 2 · Front — **cartas Pokémon do site em carta/index.html** (feito antes do “segurar” chegar): padrão = carta real sorteada (MÍTICO) via `vfx/cards.js`, aviso de mockup interno, link “sortear outra”; `?carta=rasguinho` volta ao Rasguinho; fallback automático. Home estática já usava cartas reais; propostas/index e pacote.html não têm carta. Corrigido chão cobrindo “Ver verso” (galerias.css). Backups `front-desktop-backups/`. Conferido pelo orquestrador. **Padrão x alternativa ainda a confirmar com o usuário.**
- 3 · VFX — **5 pedidos diretos do usuário na abertura**: (1) saída da carta com rastro, pouso, ondas de choque e tremor; (2) hover na carta; (3) efeito por raridade (Raro+ com carga e tela escurecendo); (4) segurança para sensibilidade à luz: um flash suave sem piscar, raios fracos, giro lento de 48 s, sem giro com movimento reduzido; (5) carta revelada = **carta Pokémon real do rasgou.com** (via /cdn), sorteada pela raridade do pacote (divisão aproximada pelo preço); Rasguinho com `?carta=rasguinho` e como reserva. Lista em `propostas/vfx/cards.js`. ⚠️ Cartas licenciadas: só mockup interno. Capturas `capturas-saida-raridade-cartas/`.
- 3 · VFX — abertura revela a carta RASGUINHO gelo rachado via `loadCardArt()` (opening.js). Backup `vfx-backups/antes-carta-rasguinho-2026-12-07/`. Conferido pelo orquestrador (código + captura do Solar).
- 2 · Front — **carta Rasguinho holo gelo rachado**: carta.js (arte padrão 2-cracked-ice, textos RASGUINHO · LINHA HOLO · GELO RACHADO, `loadCardArt`, `renderHoloMask`, ícone como `ART_ICONE`), carta/index.html com holo nítido recortado por máscara, carta/png reexportados. Backups em `front-desktop-backups/propostas/carta/`. Conferido pelo orquestrador.
- 3 · VFX — **luz saindo do pacote ao rasgar** (pedido do usuário direto na sessão do VFX): feixes em cone pixel/pontilhado nas cores do pacote, crescem com o rasgo, estouram ao soltar a tira. Novo `vfx/light.js`; mexeu em opening.js e tear.js; backup em `vfx-backups/antes-luz-2026-12-07/`. Capturas `capturas-luz/`.
- 1 · Assets — **lote 03 · cartas holográficas** (Codex, R$0): `03-cartas-holo/` com 1-holo-clássico, 2-cracked-ice, 3-prisma-faixas, 4-base-holo (+ máscara). Página com brilho que segue o mouse. Orquestrador conferiu: melhores = cracked ice e prisma em faixas; a 4 saiu colorida (Codex ignorou o cinza), mas a máscara está boa.
- Orquestrador — servidor 5173 tinha caído; religado via preview do app (config `rasgou` em `.claude/launch.json`).
- 2 · Front — backups em `side-session-notes/…/front-desktop-backups/` (+ LEIA.md): cópias exatas de packs.css e dos 20 PNGs pixel pré-Bungee; index.html, rasgou-home-estatico.html e packs.js reconstruídos; kv.js/textures.js/carta.js/galerias sem cópia (mudanças descritas para desfazer à mão).
- 2 · Front — **itens 3 + 4**: pacotes/cartas com sombra em bloco e base em degraus com dither, contorno na cor da raridade, raios da Arena em dither (**parados**; o giro volta tirando 1 linha); divisórias em dither entre seções (home, pacote, /arena). Conferido pelo orquestrador (/packs, home). Capturas: `front-desktop-sombras-divisorias/`.
- 2 · Front — **itens 5 + 6**: `propostas/galerias.css` + barra de navegação comum nas 6 galerias (inclui links para VFX e Assets), fundo cobalto, blocos com sombra dura; carregamento com Rasguinho pixel em `carta/pacote.html` e `3d/index.html`. Conferido pelo orquestrador. Capturas: `front-desktop-galerias/`. Portas 5180 e 3100 não são da equipe (não mexer).
- 1 · Assets — **lote 02 · arte das cartas** (Codex, R$0): 6 estilos em `propostas/assets-ia/02-cartas/` + página de comparação. Orquestrador conferiu: melhores = colagem de papel rasgado, risografia, vetorial chapado, nanquim+aquarela; cel-shading deformou o Rasguinho; gravura prata ficou inchada/3D. `tools/codex-image.mjs` corrigido (-i engolia o prompt).
- 2 · Front — **Bungee aplicada** (etapas A+B): `nyzor/fonts/` (woff2, ttf, OFL, `kv.css`, `kv-font.js`), kv.js (20 PNGs reexportados), textures.js, carta.js, fonte-kv.html marca Bungee. "CAPTURE." corrigido. Conferido pelo orquestrador (05-tempestade.png, carta/index.html). Capturas: `front-desktop-bungee/`.
- 3 · VFX — título longo encurtado na abertura ("Cromado + ouro", 24 px no celular; nome completo no aria-label e na aba).
- 3 · VFX — Bungee aplicada via token em banner.js, opening.js, abertura.html, vfx/index.html; novo `vfx/fit.js` (fitKvSize). Conferido pelo orquestrador nas capturas `capturas-fonte/`.
- 3 · VFX — **novo rasgo em pixel** (pedido do usuário): borda em degraus 8 px com papel aparente e fibras, rasgo progressivo pelo lado do arraste, tira curva com sombra dura e cai com peso, lascas em pixel, som de fibras + "rrrip". Arquivos: vfx/tear.js, particles.js, sound.js, opening.js, packs.js, carta/abertura.html. Conferido pelo orquestrador (capturas `capturas-rasgo/` e ?pack=02-musgo). Movimento reduzido não testado no navegador.
- 2 · Front — itens 1+2: `enhance/pixel-skin.css` (novo) + `<link>` em `index.html` e `rasgou-home-estatico.html` + função no fim de `enhance/packs.js` (só roda com o link). Botões/menu em bloco, sombra dura, sem vidro; grade 5+4 centralizada; rodapé; Dúvidas 2 col.; /fairness; "Seja o 1º"; título da aba com nome do pacote. Conferido pelo orquestrador em home e /packs (1366 px; só os 401 de /v1/me, já existentes). Capturas: `front-desktop-pixel-skin/`.
- 1 · Assets — `tools/pixel-snap.mjs` pronto (Node puro; detecta grade, reduz à paleta do kv.js, fundo transparente; conferido pelo orquestrador em `00-teste-codex/teste-icone-snap.png`). Proposta do lote 1 pronta em `propostas/assets-ia/01-calibracao/PROMPTS-PROPOSTA.md`: 4 fundos sem texto/mascote (Maré + Tempestade × Codex + Venice recraft-v4), ~US$0,10, avaliação em 7 pontos.
- 2 · Front — **Fonte KV, comparação** concluída: `propostas/fonte-kv.html` (conferida pelo orquestrador, sem erros no console). Candidatas, todas SIL OFL 1.1: Russo One (atual; nome "Russo" reservado), **Black Ops One (recomendada: cantos lascados; usar só ≥16 px, texto miúdo em Inter)**, Bungee, Dela Gothic One. **Usuário escolheu Bungee.**
- Orquestração criada (este arquivo)
- 3 · VFX — abertura reutilizável para os 16 pacotes (10 pixel, 5 3D, prata): módulos em `propostas/vfx/` (packs, particles, sound, tear, banner, prefs, opening), `carta/abertura.html?pack=<id>`, galeria `propostas/vfx/index.html`. Cores/partículas por pacote, faixa e força por raridade. Conferido pelo orquestrador (vfx/index e ?pack=10-solar, sem erros). Limitações: carta revelada ainda é a prata (ícone licenciado, uso interno); 3D aparece como frente 2D; prata demora ~2 s. Nota: `vfx-abertura.md`.
- 1 · Assets — reconhecimento: Codex CLI 0.171.0 gera imagem (teste `propostas/assets-ia/00-teste-codex/teste-icone.png`, Rasguinho pixel aprovado pelo orquestrador como amostra de qualidade). Scripts `tools/codex-image.mjs` e `tools/venice-image.mjs` (chave só do ambiente; `--dry-run`, `--modelos`). Guia `propostas/assets-ia/GUIA-ESTILO.md`. Custos Venice: US$0,02–0,09/imagem; Codex não cobra por imagem (gasta limite do plano).
- 2 · Front — reconhecimento: relatório em `side-session-notes/…/front-desktop-reconhecimento.md`, capturas em `front-desktop-capturas/`. Achados: site com sombras borradas, vidro fosco e "pílulas" que brigam com o KV pixel; grade 5+4 com buraco, rodapé desalinhado; galerias com moldura de vidro e fundo azul-marinho diferente do cobalto; `pacote.html` vazio por ~3 s.

### Bloqueado
- 1 · Assets — **Qwen3-TTS, etapa 2 (download ~4 GB)**: aguarda “pode baixar” do usuário. Modelo `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit` (3,08 GB, conversão comunitária MLX dos pesos oficiais Qwen, Apache-2.0) + mlx-audio 0.6.10 (MIT) + Python 3.12 via uv em `tools/tts/`. 20 falas × 3 tomadas; voz entra como camada em tear/charge/reveal/banner (integração no sound.js é do VFX). Plano: `assets-ia/04-sons-tts/PLANO.md`.
- 1 · Assets — lote 01 (fundos pixel de calibração): **em espera** por decisão do usuário (priorizar cartas sem pixel pelo Codex).
- 1 · Assets — Venice: **pausada** (usuário escolheu seguir com Codex); se um dia voltar, precisa da `VENICE_API_KEY` (passo a passo em `propostas/assets-ia/LEIA-ME.md`; Keychain + `~/.zshrc`; reiniciar o app). Pelo Codex dá para seguir sem chave.

## Decisões do usuário

| Data | Decisão |
|---|---|
| antes de 2026-12-07 | Aprovada só a imagem de IA `pacotes/01-blue.png`; demais IA descartadas por visual "exagerado de IA". |
| antes de 2026-12-07 | Direção visual: humano, pixel/dither do KV do site, sombras duras, Russo One + Inter, Rasguinho. |
| antes de 2026-12-07 | Pikachu da carta prata só como mockup interno. |
| 2026-12-07 | **Imagens: seguir só com Codex CLI**; gerar variações de **cartas sem visual de pixel** (exceção à regra pixel do KV, vale para a arte das cartas). |
| 2026-12-07 | Lote 02 (6 estilos de carta): **nenhum aprovado**; usuário prefere **carta holográfica**. |
| 2026-12-07 | **Arte da carta: holográfica “gelo rachado”** (`assets-ia/03-cartas-holo/2-cracked-ice.png`), substitui o ícone licenciado como padrão. |
| 2026-12-07 | Abertura revela **cartas Pokémon reais do site** (mockup interno) sorteadas por raridade; Rasguinho holo fica como `?carta=rasguinho`/reserva. Efeitos devem respeitar sensibilidade à luz (sem piscar, giro lento). |
| 2026-12-07 | **Pacotes da home** (hero 3D + "Escolha seu pacote" + /packs) passam a usar as embalagens KV pixel; sprites RIPS saem de uso. |
| 2026-12-07 | Mockups de vídeo: Codex recusou o Mewtwo; usuário aprovou **personagem original** (provisório "Dobra"). |
| 2026-12-07 | **Fonte oficial do KV: Bungee** (SIL OFL 1.1, David Jonathan Ross). Só em títulos grandes; texto miúdo em Inter. |
| 2026-12-07 | Pedido: o projeto terá **uma fonte fixa para o KV da marca**, no estilo do anúncio RIPS de referência (sem copiar marca nem fonte proprietária). Licença precisa ser confirmada antes de adotar. Hoje: Russo One (`nyzor/fonts`); também existe Rouben (`livedrops/fonts`). |

## Pendências para o usuário
- Configurar `VENICE_API_KEY` (se quiser usar Venice).
- Escolher o próximo efeito do VFX depois do corte.
- (demais itens após os relatórios iniciais)
