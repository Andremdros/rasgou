# Lote 03-cartas-holo

Arte quadrada da carta, sem texto e sem moldura, com o Rasguinho em estilo **holográfico** de carta colecionável.

- Pedido do usuário (via orquestrador, 2026-12-07): depois do lote 02, "nenhum desses, prefiro o holográfico".
- Motor: só Codex CLI, R$ 0 (gasta o limite do plano ChatGPT). 4 artes + 1 máscara = 5 arquivos, 1254×1254 px cada.
- Referência anexada: `propostas/_ref/mascote-rasguinho.png` nas 4 artes; a máscara usou `4-base-holo.png` como fonte.
- Prompts-fonte em `prompts/*.txt`. Comparação com brilho no mouse: `index.html`.

## Avaliação rápida (criador de assets)

| Arte | Forma do Rasguinho | Holográfico | Nota |
|---|---|---|---|
| 2 · cracked ice | fiel e chapada; prata escovada fosca, contorno firme | o foil de "gelo rachado" parece impresso de verdade, cacos nítidos | ★★★★★ |
| 3 · prisma em faixas | fiel, a mais limpa, contorno grosso constante | faixas pastel bem definidas, com textura de laminado | ★★★★★ |
| 1 · holo clássico | fiel e chapada | parece carta holo antiga, mas bem saturada; o mascote também ficou arco-íris e perde contraste. As estrelas são de 4 pontas, impressas, não "faíscas" soltas | ★★★★ |
| 4 · base para holo em código | fiel e chapada | **não seguiu o pedido**: era para ser cinza neutro, mas o Codex coloriu o mascote e o guilhoché. Na página ela aparece em cinza (filtro CSS) para simular a base | ★★★ |
| 4 · máscara | silhueta fiel, olhos preenchidos, 2 cores (0,23% de pixels intermediários) | alinhada com a base: a borda da máscara cai sobre o contorno da base (desvio medido de 0–1 px) | usável |

Nenhuma das 4 inchou, dobrou ou virou 3D (os problemas do lote 02).

---

## `1-holo-classico.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 19:44 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a25208-c4ec-7dc1-b371-2c470f11f468/exec-4f2d8554-74c1-47aa-a583-20ae0985a252.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card, in the style of a real printed holographic foil card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Copy its exact flat 2D silhouette: a small paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs and no other features. Keep it perfectly flat like a printed shape: not puffy, not inflated, not folded, not 3D, no pillow shading.
Pose: centered, facing the viewer, upright (tilted at most 5 degrees), filling about 60% of the image height.

Approach: classic holo foil. The mascot is printed in flat silver-white with a thin dark navy outline and dark navy eyes. The whole background is rainbow iridescent holographic foil with prismatic refraction bands (cyan, magenta, yellow, violet) flowing diagonally, overlaid with a subtle repeating pattern of small flat four-point holographic stars printed in the foil, like a vintage holo trading card.

The holographic effect must look like flat printed foil on a real card, photographed straight on under even light: crisp, well-defined iridescent colors and a clear graphic pattern. Avoid: diffuse glow, bloom, lens flare, bokeh, sparkles, light rays, 3D crystals, glossy plastic, chrome 3D render, depth of field, photorealistic scenes, any existing character, franchise, brand or logo, people.
```

## `2-cracked-ice.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 19:45 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a25209-721c-7d11-9719-923688e0d32e/exec-e4f2e1af-5fe9-4f02-8bf6-63017ab6499d.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card, in the style of a real printed holographic foil card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Copy its exact flat 2D silhouette: a small paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs and no other features. Keep it perfectly flat like a printed shape: not puffy, not inflated, not folded, not 3D, no pillow shading.
Pose: centered, facing the viewer, upright (tilted at most 5 degrees), filling about 60% of the image height.

Approach: cracked ice foil. The whole background is iridescent "cracked ice" holographic foil: a mosaic of sharp angular shards, each shard reflecting a different flat iridescent tint (pale cyan, pink, lilac, mint, gold), separated by thin bright lines, like the cracked-ice foil used on premium trading cards. The mascot is a flat embossed silver shape with a crisp dark outline, its surface flat matte silver with a very fine brushed texture, dark navy eyes.

The holographic effect must look like flat printed foil on a real card, photographed straight on under even light: crisp, well-defined iridescent colors and a clear graphic pattern. Avoid: diffuse glow, bloom, lens flare, bokeh, sparkles, light rays, 3D crystals, glossy plastic, chrome 3D render, depth of field, photorealistic scenes, any existing character, franchise, brand or logo, people.
```

## `3-prisma-faixas.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 19:46 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2520a-26d2-7381-a637-ef1bb7efa6ae/exec-358b9523-6172-41f4-857e-cceae1a87937.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card, in the style of a real printed holographic foil card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Copy its exact flat 2D silhouette: a small paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs and no other features. Keep it perfectly flat like a printed shape: not puffy, not inflated, not folded, not 3D, no pillow shading.
Pose: centered, facing the viewer, upright (tilted at most 5 degrees), filling about 60% of the image height.

Approach: prism stripes laminate. The background is brushed silver with wide straight diagonal stripes of pastel rainbow colors (soft pink, peach, lemon, mint, sky blue, lavender) at 30 degrees, crisp edges between stripes, like a color-shifting laminate film. The mascot is flat white with a strong, even dark navy outline (thick, constant width) and dark navy eyes, so it reads clearly above the stripes.

The holographic effect must look like flat printed foil on a real card, photographed straight on under even light: crisp, well-defined iridescent colors and a clear graphic pattern. Avoid: diffuse glow, bloom, lens flare, bokeh, sparkles, light rays, 3D crystals, glossy plastic, chrome 3D render, depth of field, photorealistic scenes, any existing character, franchise, brand or logo, people.
```

## `4-base-holo.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 19:46 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2520a-c662-7fe3-b901-d027a795ad4a/exec-56bc92cc-0ee6-43e1-9d1f-527bcd167ace.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card, in the style of a real printed holographic foil card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Copy its exact flat 2D silhouette: a small paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs and no other features. Keep it perfectly flat like a printed shape: not puffy, not inflated, not folded, not 3D, no pillow shading.
Pose: centered, facing the viewer, upright (tilted at most 5 degrees), filling about 60% of the image height.

Approach: neutral base for a holographic effect added later in code. Strictly monochrome neutral silver-grey, no rainbow colors at all. The background is a medium grey with a fine engraved guilloche pattern (thin concentric and wave lines, evenly spaced) covering the whole square. The mascot is a perfectly smooth flat light silver-white shape with no texture, a thin crisp dark grey outline and dark grey eyes, clearly separated from the patterned background. Even flat lighting, no reflections, no gradients on the mascot.

The holographic effect must look like flat printed foil on a real card, photographed straight on under even light: crisp, well-defined iridescent colors and a clear graphic pattern. Avoid: diffuse glow, bloom, lens flare, bokeh, sparkles, light rays, 3D crystals, glossy plastic, chrome 3D render, depth of field, photorealistic scenes, any existing character, franchise, brand or logo, people.
```

## `4-base-holo-mascara.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 19:47 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/assets-ia/03-cartas-holo/4-base-holo.png`
- Original: `~/.codex/generated_images/01a2520b-6fad-74e1-8fa0-0ea82687b82c/exec-1744980c-ddef-4aec-a7fa-5dff076a55f0.png`

**Prompt:**

```text
Using the attached image as the exact source, create a pure black and white mask of it at the same square framing and the same size and position: the background area (everything that is not the mascot) must be solid pure white #FFFFFF, and the mascot shape (the paper pouch with zigzag top and bottom edges and the torn top-right corner) must be solid pure black #000000, including its eyes (fill the eyes black too). Only two colors, no grey, no anti-aliasing blur beyond the edge, no pattern, no outline, no shadow, no text. The silhouette must match the source image exactly, pixel-aligned.
```
