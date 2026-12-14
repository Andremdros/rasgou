# Lote 01 — Calibração (PROPOSTA, nada gerado)

**Status:** aguardando aprovação do usuário. Nenhuma imagem deste lote foi gerada.

## Objetivo

Descobrir se a IA consegue fazer o **fundo de um pacote** no estilo da versão pixel (dither, cor chapada,
sombra dura) sem o "visual de IA" rejeitado. E comparar dois motores com o mesmo pedido.

Cada imagem é só a **cena de fundo**: sem texto e sem mascote. O título RASGOU, o nome da linha, a raridade e o
Rasguinho oficial entram depois por cima, em código, como em `propostas/pixel/`.

## Quantidade, motores e custo

| # | Arquivo | KV | Motor | Formato | Custo |
|---|---|---|---|---|---|
| 1 | `mare-codex.png` | Maré (ECO) | Codex CLI (gerador do ChatGPT) | retrato 1024×1536 | R$ 0 (gasta limite do plano) |
| 2 | `tempestade-codex.png` | Tempestade (VETOR) | Codex CLI | retrato 1024×1536 | R$ 0 (gasta limite do plano) |
| 3 | `mare-venice.png` | Maré (ECO) | Venice · `recraft-v4` | 2:3 | ~US$ 0,05 |
| 4 | `tempestade-venice.png` | Tempestade (VETOR) | Venice · `recraft-v4` | 2:3 | ~US$ 0,05 |

**Total: 4 imagens, ~US$ 0,10** (só as 2 da Venice custam). Cerca de 1 min por imagem.
As imagens 3 e 4 só saem depois que a chave da Venice estiver configurada no Mac do usuário.
Sem a chave, dá para fazer só as 1 e 2 agora.

Depois de gerar, todas passam por `tools/pixel-snap.mjs` (grade 128×192, paleta da linha, ×8), sem custo.
Vão para avaliação as duas versões: a original e a limpa (`-snap`).

Por que `recraft-v4`: é o modelo da Venice voltado a ilustração e design gráfico (traço plano, pouca
"textura de render"), por US$ 0,05. Alternativa mais barata: `flux-3-1-image` (US$ 0,04).

## Prompt 1 e 3 — Maré

Paleta (rampa + destaque + contorno do `kv.js`, `01-mare`): `#0A1F7A #0B2A9A #0A36B8 #0843D2 #0752E6 #0869F5 #1E7BFF #3A8EFF #5AA6FF #B9E2FF #061456 #FFFFFF`

```text
Background artwork for the front of a trading-card booster pack, portrait 2:3, front view, flat, no packaging edges.
Scene: a calm blue sky at the top fading down into a stylized sea; three layers of rounded stepped waves across the bottom third, each wave crest drawn as a single row of white pixels with a few loose white foam pixels above it; a few small bubbles drawn as 1-pixel rings rising between the waves.
Style: hand-made pixel art on a 128x192 grid, scaled up with nearest-neighbor so every pixel is a crisp square; shading only with an ordered Bayer 4x4 dither pattern; large flat color areas; hard edges; no anti-aliasing.
Palette, use only these colors: #0A1F7A #0B2A9A #0A36B8 #0843D2 #0752E6 #0869F5 #1E7BFF #3A8EFF #5AA6FF #B9E2FF #061456 #FFFFFF.
Composition: keep the top quarter calm and almost empty (a title will be placed there later); keep a large empty circle in the exact center, about half the image width, filled with plain flat sky color (an emblem will be placed there later); all the wave detail goes in the bottom third.
One effect only: the white foam on the wave crests.
No text, no letters, no numbers, no logos, no characters, no mascots, no people, no animals.
No glow, no bloom, no lens flare, no sparkles, no glitter, no bokeh, no light rays, no gradients, no glossy, metallic or holographic reflections, no 3D render, no photorealism.
```

Negativo (só na Venice, campo `negative_prompt`):

```text
text, letters, logo, watermark, character, mascot, face, glow, bloom, lens flare, sparkles, glitter, bokeh, light rays, volumetric light, smooth gradient, airbrush, glossy, metallic, holographic, crystals, 3d render, photorealistic, blurry, anti-aliased edges
```

## Prompt 2 e 4 — Tempestade

Paleta (`05-tempestade`): `#0B0920 #110C2E #181140 #221656 #2E1C72 #3E2596 #5233C4 #6847EC #7B5BFF #E0D6FF #07051A #FFFFFF`

```text
Background artwork for the front of a trading-card booster pack, portrait 2:3, front view, flat, no packaging edges.
Scene: a dark violet night sky with two horizontal bands of storm clouds, one near the top and a bigger one in the lower third, the clouds built from dithered blocky pixel noise; one single zig-zag lightning bolt on the right side, 1 pixel white core with 1 pixel light-violet edges; thin diagonal rain streaks of 2 pixels each, sparse.
Style: hand-made pixel art on a 128x192 grid, scaled up with nearest-neighbor so every pixel is a crisp square; shading only with an ordered Bayer 4x4 dither pattern; large flat color areas; hard edges; no anti-aliasing.
Palette, use only these colors: #0B0920 #110C2E #181140 #221656 #2E1C72 #3E2596 #5233C4 #6847EC #7B5BFF #E0D6FF #07051A #FFFFFF.
Composition: keep the top quarter calm and darker (a title will be placed there later); keep a large empty circle in the exact center, about half the image width, filled with plain flat dark violet (an emblem will be placed there later); the lightning bolt stays to the right of that circle and never crosses it.
One effect only: the single lightning bolt.
No text, no letters, no numbers, no logos, no characters, no mascots, no people, no animals.
No glow, no bloom, no lens flare, no sparkles, no glitter, no bokeh, no light rays, no gradients, no glossy, metallic or holographic reflections, no 3D render, no photorealism.
```

Negativo (Venice): o mesmo da Maré.

## Comandos (rodar só após aprovação)

```bash
node tools/codex-image.mjs --lote 01-calibracao --nome mare-codex --formato retrato --prompt-file propostas/assets-ia/01-calibracao/prompt-mare.txt
node tools/codex-image.mjs --lote 01-calibracao --nome tempestade-codex --formato retrato --prompt-file propostas/assets-ia/01-calibracao/prompt-tempestade.txt
node tools/venice-image.mjs --lote 01-calibracao --nome mare-venice --model recraft-v4 --aspect 2:3 --prompt-file propostas/assets-ia/01-calibracao/prompt-mare.txt --negative "…"
node tools/venice-image.mjs --lote 01-calibracao --nome tempestade-venice --model recraft-v4 --aspect 2:3 --prompt-file propostas/assets-ia/01-calibracao/prompt-tempestade.txt --negative "…"
node tools/pixel-snap.mjs propostas/assets-ia/01-calibracao/<arquivo>.png --grade 128 --paleta 01-mare   # ou 05-tempestade
# (--grade 128 = 128 pixels de largura; se a IA não respeitar a grade, roda sem --grade para detectar sozinho)
```

(Os `prompt-*.txt` serão os blocos acima, copiados exatamente.)

## O que o usuário deve avaliar em cada imagem

Nota de 1 a 5 em cada item, mais um "sim/não" final:

1. **Parece feito à mão?** Pixel art de verdade, sem aquele brilho e textura de IA das `descartadas-ia/`.
2. **Combina com a versão pixel?** Lado a lado com `propostas/pixel/png/01-mare.png` e `05-tempestade.png`, parece da mesma família?
3. **Cores:** ficou dentro da paleta (azul da Maré / roxo da Tempestade), sem cores estranhas?
4. **Espaço livre:** o topo e o círculo central ficaram limpos para o título e o Rasguinho?
5. **Detalhe na medida:** um efeito só (espuma / raio), sem poluição de partículas?
6. **Original x limpa:** a versão `-snap` (encaixada na grade) ficou melhor ou pior que a original?
7. **Motor:** Codex ou Venice ficou melhor? (Isso decide o motor dos próximos lotes.)

Resultado esperado: escolher o motor e ajustar o prompt antes de fazer as outras 8 linhas.
