# Lote 02-cartas

Arte da carta (a área quadrada que hoje usa `propostas/carta/icone.webp`), sem texto e sem moldura.
Mesmo assunto em todas, o Rasguinho em pose de destaque, em 6 estilos sem pixel.

- Aprovado pelo usuário (via orquestrador, 2026-12-07): "Siga utilizando o codex CLI, mas gere variações de cartas sem visual de pixel."
- Motor: só Codex CLI (a Venice está parada). 6 imagens, 1 por estilo, 1254×1254 px cada. Custo: R$ 0, só o limite do plano ChatGPT.
- Referência anexada em todas: `propostas/_ref/mascote-rasguinho.png`. Prompts-fonte em `prompts/*.txt`.
- Sem pixel-snap neste lote. Comparação: `index.html`.
- Uma 1ª tentativa falhou sem gerar nada: o `-i` do Codex engolia o prompt. Corrigido em `tools/codex-image.mjs` com `--`.

## Avaliação rápida (criador de assets)

| Estilo | Forma do Rasguinho | Aparência | Nota |
|---|---|---|---|
| 6 · colagem de papel rasgado | fiel; o canto rasgado tem fibra de papel de verdade | a mais "Rasgou", parece feita à mão | ★★★★★ |
| 3 · risografia | fiel; o canto rasgado aparece | impressão convincente: registro deslocado, retícula | ★★★★★ |
| 1 · vetorial chapado | fiel, a mais próxima do SVG oficial | limpa, cara de adesivo | ★★★★ |
| 4 · nanquim + aquarela | fiel; o canto rasgado sai em degrau | aguadas e papel convincentes | ★★★★ |
| 2 · cel-shading | **deformado**: o canto virou uma aba dobrada e há uma sombra lateral estranha | ok como animação | ★★★ |
| 5 · gravura prata | **inchado**: parece travesseiro; o canto rasgado quase some | o guilhoché é bonito, mas o globo puxa para "3D" | ★★★ |

Observação: na colagem, a sombra oval sob o mascote pode ser lida como uma "boca" no círculo laranja.
Se for adiante, peça a sombra mais clara ou deslocada.

---

## `1-vetor.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 16:18 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2514b-95a4-72c2-be7d-eb979e419b7e/exec-0c38b184-6434-4ccc-8c0b-6dcaf9c4e680.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Keep its exact silhouette: a small white paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs, no hands and no other features.
Pose: hero shot, centered, facing the viewer, tilted about 8 degrees, floating slightly above the ground with a small shadow below, filling about 60% of the image height.
Background: a simple scene, one large circle behind the mascot and five or six small torn paper scraps drifting around it. Nothing else.

Style: flat vector illustration. Solid flat colors only, no gradients; a firm, even dark outline of constant width around every shape; clean geometric curves like a printed sticker. Palette: cobalt blue background circle on a light cream background, white mascot, deep navy outline and eyes, one warm orange accent on the paper scraps.

It must look made by a human illustrator, not by AI. Avoid: glow, bloom, lens flare, sparkles, glitter, stars, bokeh, light rays, crystals, neon, glossy plastic, chrome or 3D render look, photorealism, airbrushed gradients, extra limbs, faces with mouths, any existing cartoon character, franchise, brand or logo, people.
```

## `2-cel.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 16:19 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2514c-772f-7b62-b26a-3ae0193892d9/exec-f571ecf3-8e5b-474f-a36c-3a9355388f5d.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Keep its exact silhouette: a small white paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs, no hands and no other features.
Pose: hero shot, centered, facing the viewer, tilted about 8 degrees, floating slightly above the ground with a small shadow below, filling about 60% of the image height.
Background: a simple scene, one large circle behind the mascot and five or six small torn paper scraps drifting around it. Nothing else.

Style: cel-shaded animation still, like a hand-inked frame of a 2D animated TV series. Ink outline with slight line-weight variation; exactly two flat shadow tones on the mascot (white and a cool light blue-grey), hard-edged shadow shapes, no soft shading. Background painted flat in two tones: violet circle on a pale lilac sky, a simple ground line.

It must look made by a human illustrator, not by AI. Avoid: glow, bloom, lens flare, sparkles, glitter, stars, bokeh, light rays, crystals, neon, glossy plastic, chrome or 3D render look, photorealism, airbrushed gradients, extra limbs, faces with mouths, any existing cartoon character, franchise, brand or logo, people.
```

## `3-riso.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 16:20 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2514d-751f-7c90-8be4-d89643c4634e/exec-08ee123f-094a-4d1b-a72c-a7348d6c74d9.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Keep its exact silhouette: a small white paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs, no hands and no other features.
Pose: hero shot, centered, facing the viewer, tilted about 8 degrees, floating slightly above the ground with a small shadow below, filling about 60% of the image height.
Background: a simple scene, one large circle behind the mascot and five or six small torn paper scraps drifting around it. Nothing else.

Style: risograph / screen print. Only three ink colors: fluorescent pink, teal blue and black, on off-white paper. Visible print grain and halftone dots, the color layers slightly out of register (shifted 2-3 mm), overprint where inks overlap creates darker mixed tones, flat shapes, no outlines except the black ink layer. The mascot is the unprinted paper white.

It must look made by a human illustrator, not by AI. Avoid: glow, bloom, lens flare, sparkles, glitter, stars, bokeh, light rays, crystals, neon, glossy plastic, chrome or 3D render look, photorealism, airbrushed gradients, extra limbs, faces with mouths, any existing cartoon character, franchise, brand or logo, people.
```

## `4-aquarela.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 16:21 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2514e-3af1-79b1-b7a5-07a9466b4895/exec-02832d8b-20c1-4f63-befd-b04abaddba2e.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Keep its exact silhouette: a small white paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs, no hands and no other features.
Pose: hero shot, centered, facing the viewer, tilted about 8 degrees, floating slightly above the ground with a small shadow below, filling about 60% of the image height.
Background: a simple scene, one large circle behind the mascot and five or six small torn paper scraps drifting around it. Nothing else.

Style: ink and watercolor illustration on cold-press watercolor paper. Loose confident brush-pen ink outline with natural line variation; transparent watercolor washes with soft blooms, pigment granulation and a few paint drips, white of the paper left for the mascot body; visible paper texture. Colors: ultramarine and cerulean washes for the circle, a touch of warm ochre on the scraps.

It must look made by a human illustrator, not by AI. Avoid: glow, bloom, lens flare, sparkles, glitter, stars, bokeh, light rays, crystals, neon, glossy plastic, chrome or 3D render look, photorealism, airbrushed gradients, extra limbs, faces with mouths, any existing cartoon character, franchise, brand or logo, people.
```

## `5-prata.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 16:22 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2514f-09cf-7182-b5cf-ce18772e96f6/exec-606881b8-be5f-4592-8312-29c95bb61a2a.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Keep its exact silhouette: a small white paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs, no hands and no other features.
Pose: hero shot, centered, facing the viewer, tilted about 8 degrees, floating slightly above the ground with a small shadow below, filling about 60% of the image height.
Background: a simple scene, one large circle behind the mascot and five or six small torn paper scraps drifting around it. Nothing else.

Style: engraved silver relief, like a finely engraved coin or a banknote engraving struck on a silver card. Monochrome silver-grey on a dark navy background. The mascot is raised in low relief, shaded only with fine parallel engraving lines and cross-hatching (guilloche lines in the background circle); matte brushed metal, flat lighting from the top left. No shiny reflections, no specular highlights, no 3D render look.

It must look made by a human illustrator, not by AI. Avoid: glow, bloom, lens flare, sparkles, glitter, stars, bokeh, light rays, crystals, neon, glossy plastic, chrome or 3D render look, photorealism, airbrushed gradients, extra limbs, faces with mouths, any existing cartoon character, franchise, brand or logo, people.
```

## `6-colagem.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 16:22 UTC
- Formato pedido: square 1:1 (1024x1024)
- Referências: `propostas/_ref/mascote-rasguinho.png`
- Original: `~/.codex/generated_images/01a2514f-fe8e-7c50-aff4-7c6b95d87b30/exec-d54b81df-002a-4a92-9822-48b68af41df7.png`

**Prompt:**

```text
Square artwork for the picture window of a collectible trading card. Artwork only: no card frame, no border, no text, no letters, no numbers, no logo, no signature.
Subject: Rasguinho, the brand mascot shown in the attached reference image. Keep its exact silhouette: a small white paper snack pouch, an upright rectangle slightly wider at the bottom with gently bulging sides; a zigzag crimped edge along the whole top and the whole bottom; the top-right corner torn off in one diagonal bite; two tall vertical rounded oval eyes side by side in the upper middle of the body. It has no mouth, no nose, no eyebrows, no arms, no legs, no hands and no other features.
Pose: hero shot, centered, facing the viewer, tilted about 8 degrees, floating slightly above the ground with a small shadow below, filling about 60% of the image height.
Background: a simple scene, one large circle behind the mascot and five or six small torn paper scraps drifting around it. Nothing else.

Style: torn paper collage, handmade. Every shape is cut or torn from real colored paper: visible white fibrous torn edges, paper grain, slight overlaps of layers, each layer casting a short hard dark drop shadow (no blur) like paper glued slightly above the next. Mascot made of white textured paper with the torn corner showing real paper fibers; eyes cut from dark blue paper. Background circle torn from orange paper on a deep blue construction paper background; the scraps are torn bits of yellow and pink paper.

It must look made by a human illustrator, not by AI. Avoid: glow, bloom, lens flare, sparkles, glitter, stars, bokeh, light rays, crystals, neon, glossy plastic, chrome or 3D render look, photorealism, airbrushed gradients, extra limbs, faces with mouths, any existing cartoon character, franchise, brand or logo, people.
```
