# Fonte do KV: Bungee — 2026-12-07

## Etapa A (instalação e token)
- `nyzor/fonts/bungee-regular.ttf` (original do google/fonts), `bungee-regular.woff2` (gerado a partir do ttf com fontTools, com todos os glifos) e `Bungee-OFL.txt` (licença original).
- `nyzor/fonts/kv.css`: `@font-face` da Bungee + `--font-kv: "Bungee", "Russo One", system-ui, sans-serif;`
- `nyzor/fonts/kv-font.js`: `FONT_KV`, `loadKvFont()` (adiciona a fonte mesmo sem o kv.css e espera `document.fonts.load`), `kvFont(px)` e `fitKvSize(ctx, texto, larguraMax, px, espaçamento)`, que devolve o maior tamanho que cabe sem quebrar.

## Etapa B (aplicação)
1. `propostas/pixel/kv.js`: RASGOU, nome da linha, títulos dos passos, números e "BOA SORTE" em Bungee, com encolhimento. Raridade, "ABRA. COLECIONE. TROQUE." e o texto miúdo continuam em Inter. Reexporta `loadKvFont`/`FONT_KV`. **Os 20 PNGs de `propostas/pixel/png/` foram exportados de novo.** O backup dos antigos está no scratchpad da sessão do front.
2. `propostas/3d/textures.js`: toda fonte de título usa Bungee e o `text()` encolhe para caber (padrão: largura útil do corpo; `opts.maxW` para casos especiais: carimbo do kraft 600, fita FLUXO 420, balão BOA SORTE 330). Cada `build` espera `loadKvFont()`. No pacote prata, "CAPTURE. COLECIONE. TROQUE." virou "ABRA. COLECIONE. TROQUE.".
3. `propostas/carta/carta.js`: nome da carta (encolhe antes do selo) e logo em Bungee. A frase virou "ABRA. COLECIONE. TROQUE." em Inter 800. Exporta `loadKvFont`.
4. Galerias (`propostas/index.html`, `pixel/`, `3d/`, `carta/index.html`, `carta/pacote.html`) carregam `kv.css`/`loadKvFont` e usam `var(--font-kv)` nos títulos. A `fonte-kv.html` marca a Bungee como escolhida, com as regras de uso.

## Capturas (nesta pasta)
- Pixel: `antes-pixel-05-tempestade*.png` × `depois-pixel-05-tempestade*.png`; `antes-pixel-01-mare.png` × `depois-pixel-01-mare.png`.
- 3D: `antes-3d-galeria.jpg` × `depois-3d-galeria.jpg`; artes planas em `depois-3d-artes-planas.png` (Neon/VETOR, Kraft/FLUXO, Ícone prata, Holo/NOVA, Cromado/NEXO, verso Holo).
- Prata: `antes-pacote-prata.jpg` × `depois-pacote-prata.jpg`; `antes-carta-prata.jpg` × `depois-carta-prata.jpg`.

## Observações
- O rabisco em espiral do kraft ainda encosta na ponta do "U" do carimbo. Já era assim com a Russo One; é um rabisco solto de propósito.
- O `pacote.html` continua demorando alguns segundos para montar o 3D (já era assim; é o item 6 do plano).
- No VFX (`abertura.html`) não mexi. Como os builds do `textures.js` esperam a Bungee, a abertura já recebe a fonte nova.
