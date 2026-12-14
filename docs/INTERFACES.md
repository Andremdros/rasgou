# Todas as interfaces

Rode `node server.mjs` e abra os endereços abaixo em `http://localhost:5173`.

As capturas foram tiradas em 2026-12-14 com o Chrome sem janela:
- **computador** em 1440×900, depois de ~7 s de carregamento: `docs/interfaces/desktop/`
- **celular** em 390×844, com emulação de celular de verdade via DevTools (toque, user agent de iPhone), depois de 8–14 s: `docs/interfaces/celular/`

> Para refazer as fotos de celular, use emulação (DevTools ou `Emulation.setDeviceMetricsOverride`). Só passar `--window-size=390,…` não funciona: no Mac, o Chrome sem janela não desce abaixo de 500 px de largura e corta a página.

Sem login, as telas que pedem conta mostram o aviso de entrar. Isso é esperado.

**Repositório público:**
- As telas do site que mostram cartas Pokémon (home, página do pacote, Arena e mesa) **não têm captura publicada**. Rode `node server.mjs` para vê-las.
- Nas capturas publicadas do site, a faixa "Maior em 24h" do topo, com miniaturas de cartas, está borrada.
- A carta foi fotografada com `?carta=rasguinho`.
- O pacote prata e a abertura aparecem com o Rasguinho holo no medalhão, que é o que um clone do repositório mostra.

## A. Site (build de produção + camada `enhance/`)

| # | Tela | Endereço | O que é | Captura |
|---|---|---|---|---|
| 1 | Home | `/` | Hero 3D (Pacotes → Cartas → Slab), "Escolha seu pacote", maiores achados, Arena, Como funciona, Dúvidas | *não publicada: mostra cartas Pokémon (rode o servidor para ver)* |
| 2 | Pacotes | `/packs` | Grade com os 9 pacotes, cada um com sua embalagem KV pixel | [computador](interfaces/desktop/site-02-packs.png) · [celular](interfaces/celular/site-02-packs.png) |
| 3 | Página do pacote | `/packs/<id>` | Chances, cartas em destaque, botão de abrir, Dúvidas. Exemplo: Picote | *não publicada: mostra cartas Pokémon (rode o servidor para ver)* |
| 4 | Arena | `/arena` | Lista de mesas de abertura em grupo | *não publicada: mostra cartas Pokémon (rode o servidor para ver)* |
| 5 | Mesa da Arena | `/arena/<id>` | Mesa ao vivo (EventSource). Exemplo: Mesa Alvoroço | *não publicada: mostra cartas Pokémon (rode o servidor para ver)* |
| 6 | Rasgar | `/rasgar` | Fluxo de abertura do build | [computador](interfaces/desktop/site-06-rasgar.png) · [celular](interfaces/celular/site-06-rasgar.png) |
| 7 | Evento | `/evento` | Check-in e recompensas (pede login) | [computador](interfaces/desktop/site-07-evento.png) · [celular](interfaces/celular/site-07-evento.png) |
| 8 | Acervo | `/pasta` | Coleção do usuário (pede login) | [computador](interfaces/desktop/site-08-pasta.png) · [celular](interfaces/celular/site-08-pasta.png) |
| 9 | Carteira | `/saldo` | Saldo, depósito e saque (pede login) | [computador](interfaces/desktop/site-09-saldo.png) · [celular](interfaces/celular/site-09-saldo.png) |
| 10 | Envio | `/shipping` | Pedidos de envio das cartas físicas (pede login) | [computador](interfaces/desktop/site-10-shipping.png) · [celular](interfaces/celular/site-10-shipping.png) |
| 11 | Perfil | `/profile` | Perfil e níveis (pede login) | [computador](interfaces/desktop/site-11-profile.png) · [celular](interfaces/celular/site-11-profile.png) |
| 12 | Sorteio verificável | `/fairness` | Como verificar o sorteio | [computador](interfaces/desktop/site-12-fairness.png) · [celular](interfaces/celular/site-12-fairness.png) |
| 13 | Termos | `/terms` | Texto legal | [computador](interfaces/desktop/site-13-terms.png) · [celular](interfaces/celular/site-13-terms.png) |
| 14 | Privacidade | `/privacy` | Texto legal | [computador](interfaces/desktop/site-14-privacy.png) · [celular](interfaces/celular/site-14-privacy.png) |
| 15 | Home estática | `/rasgou-home-estatico.html` | Foto da home sem JS do build; abre até sem servidor | *não publicada: mostra cartas Pokémon (rode o servidor para ver)* |

Também existem as rotas `/fairness/<id>` (verificação de uma abertura) e `/u/<apelido>` (perfil público de outra pessoa). Elas não foram capturadas: uma precisa do id de uma abertura real e a outra mostraria dados de um usuário de verdade.

Os arquivos do build ficam em `assets/`, com um chunk JS/CSS por tela: `packs`, `pack`, `tapa` (Arena), `rewards` (Evento), `wallet`, `shipping`, `profile`, `collection`, `fairness` e `legal`.

## B. Galerias de propostas (`propostas/`)

Todas compartilham a barra de navegação e o estilo de `propostas/galerias.css`.

| # | Página | Endereço | O que é | Captura |
|---|---|---|---|---|
| 1 | Embalagens | `/propostas/index.html` | Ponto de partida: as embalagens propostas (pixel, IA aprovada e referências) | [computador](interfaces/desktop/prop-01-embalagens.png) · [celular](interfaces/celular/prop-01-embalagens.png) |
| 2 | Pixel | `/propostas/pixel/index.html` | 10 KVs pixel com frente e verso, gerados em `pixel/kv.js` e exportados em `pixel/png/` | [computador](interfaces/desktop/prop-02-pixel.png) · [celular](interfaces/celular/prop-02-pixel.png) |
| 3 | 3D | `/propostas/3d/index.html` | 5 estilos de pacote 3D em three.js com virada (`3d/textures.js`, `3d/packs3d.js`) | [computador](interfaces/desktop/prop-03-3d.png) · [celular](interfaces/celular/prop-03-3d.png) |
| 4 | Carta | `/propostas/carta/index.html` (captura com `?carta=rasguinho`) | Carta em canvas com holo e reflexo que seguem o mouse, virada e download. `?carta=rasguinho` mostra o Rasguinho holo | [computador](interfaces/desktop/prop-04-carta.png) · [celular](interfaces/celular/prop-04-carta.png) |
| 5 | Pacote prata | `/propostas/carta/pacote.html` | Pacote 3D prata com medalhão em relevo, mais a arte plana da frente e do verso | [computador](interfaces/desktop/prop-05-pacote-prata.png) · [celular](interfaces/celular/prop-05-pacote-prata.png) |
| 6 | Abertura | `/propostas/carta/abertura.html` | Abertura completa: rasgar, luz, saída da carta, revelar, faixa de raridade e zoom | [computador](interfaces/desktop/prop-06-abertura.png) · [celular](interfaces/celular/prop-06-abertura.png) |
| 7 | Abertura (Solar) | `/propostas/carta/abertura.html?pack=10-solar` | A mesma abertura com o pacote Mítico Solar | [computador](interfaces/desktop/prop-07-abertura-solar.png) · [celular](interfaces/celular/prop-07-abertura-solar.png) |
| 8 | Fonte do KV | `/propostas/fonte-kv.html` | Comparação das fontes candidatas; Bungee foi a escolhida | [computador](interfaces/desktop/prop-08-fonte-kv.png) · [celular](interfaces/celular/prop-08-fonte-kv.png) |
| 9 | Aberturas (VFX) | `/propostas/vfx/index.html` | Lista dos 16 pacotes, cada um com link para a sua abertura | [computador](interfaces/desktop/prop-09-vfx.png) · [celular](interfaces/celular/prop-09-vfx.png) |
| 10 | Cartas (assets lote 02) | `/propostas/assets-ia/02-cartas/index.html` | 6 estilos de arte de carta gerados pelo Codex (nenhum aprovado) | [computador](interfaces/desktop/prop-10-assets-cartas.png) · [celular](interfaces/celular/prop-10-assets-cartas.png) |
| 11 | Cartas holo (lote 03) | `/propostas/assets-ia/03-cartas-holo/index.html` | 4 artes holográficas com brilho no mouse; "gelo rachado" foi escolhida | [computador](interfaces/desktop/prop-11-assets-holo.png) · [celular](interfaces/celular/prop-11-assets-holo.png) |
| 12 | Storyboard "Dobra" | `/propostas/assets-ia/05-mockup-mewtwo/index.html` | 6 quadros verticais para vídeo, com personagem original | [computador](interfaces/desktop/prop-12-storyboard-dobra.png) · [celular](interfaces/celular/prop-12-storyboard-dobra.png) |

## C. Histórico visual

`docs/historico/` tem as anotações (`LEIA.md`) de cada etapa. **As imagens do histórico não estão no repositório público**, porque muitas mostram cartas Pokémon, o ícone licenciado ou a concorrente; elas ficam só na cópia local do dono. As pastas são:
- `front-desktop-*`: pele pixel, sombras e divisórias, galerias, Bungee, pacotes KV, carta gelo rachado, cartas do site;
- `capturas-*`: rasgo, luz, fonte, saída e raridade, carta Rasguinho.

Os relatórios iniciais de cada frente também estão lá: `front-desktop-reconhecimento.md`, `assets-reconhecimento.md` e `vfx-abertura.md`.
