# Pele pixel + polimento de layout (itens 1 e 2) — 2026-12-07

Capturas em 1366×860 nesta pasta: `antes-*` (sem a pele) e `depois-*` (com a pele). `depois-10` é o celular (375 px).

## Arquivos
- `enhance/pixel-skin.css` (novo): toda a parte visual.
- `index.html` e `rasgou-home-estatico.html`: uma linha `<link rel="stylesheet" href="…/enhance/pixel-skin.css">`, logo depois do `packs.css`.
- `enhance/packs.js`: uma função no fim (`pixelSkinTweaks`) que só roda se o `<link>` da pele estiver na página. Ela troca o título da aba para o nome do pacote e marca o "—" da faixa "Maior em 24h".

**Para desligar:** remover a linha do `<link>`. O CSS sai e o JS também para de agir, porque confere o link.

## O que muda
- Todas as "pílulas" viram blocos (a variável `--pill` do build passa a 0): menu, botões, abas, quantidade, preços, selos e barras.
- Sombra dura `4px 4px 0 #06205f` em botões, menu e abas, sem desfoque.
- Hover "afunda" o botão 2 px e a sombra diminui. No clique, ele encosta (4 px, sem sombra). A transição é em 2 degraus.
- Sem vidro fosco: o cabeçalho rolado fica azul sólido com uma borda em dither 4×4, e o rótulo e as setas do hero e os botões Pacotes · Cartas · Slab ficam com fundo sólido.
- Botões secundários (Conhecer a Arena, Entrar, Ver todos, Ver todas as cartas) ficam azul sólido com contorno, no lugar do translúcido.
- Foco pelo teclado: contorno branco de 3 px.
- O "Entrar" amarelo de /fairness fica branco, no padrão do site.
- Grade de pacotes: a última linha fica centralizada (5+4 em 1366, 4+4+1 em 1024, 2 por linha no celular). O espaçamento é o mesmo do original.
- Rodapé: as colunas ficam na mesma margem do conteúdo e se alinham com a linha "18+" de baixo.
- Dúvidas do pacote: duas colunas na largura toda.
- "Maior em 24h —" passa a mostrar "Seja o 1º". A API `/v1/top-drop` responde, mas sem valor.
- Título da aba na página do pacote: "Alvoroço | Rasgou".

## Conferido
- Home, /packs, /packs/<id>, /fairness e /evento: uma varredura no navegador (box-shadow, backdrop-filter e border-radius de menu, cabeçalho e botões) não achou nenhuma sombra borrada, vidro ou pílula.
- Console: só aparece `401` de `GET /v1/me`, que é a API pedindo login. Isso já acontecia antes da pele. Todos os arquivos de `enhance/` carregam com 200.
- Sem rolagem lateral em 1024 e 375 px.

## Não mexi
- Pacotes e cartas (brilho, halo, animação de entrada e de abertura) ficam para o item 3, com o VFX.
- `assets/`, `kv.js`, `textures.js`, `carta.js` e `server.mjs`.
