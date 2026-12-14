# Lote 05 — Storyboard "Dobra" e o pacote ESTOURO

> O pacote ESTOURO, a marca RASGOU e o Rasguinho são da marca Rasgou. O personagem **Dobra** é original,
> criado para este storyboard. (A pasta mantém o nome `05-mockup-mewtwo` para não quebrar links.)

Pedido do usuário (via orquestrador, 2026-12-07): mockups de movimento para um vídeo no Muse. Eram com o Mewtwo;
o Codex recusou (ver abaixo) e o usuário aprovou trocar por um personagem original. Motor: só Codex CLI (R$ 0).
Formato: retrato 2:3 (1024×1536); o recorte 9:16 é mostrado na `index.html`.

## Como foi gerado

1. Quadro 1 gerado só com `enhance/packs-kv/estouro.png` de referência e conferido: personagem como descrito, pacote fiel.
2. Quadros 2 a 6 com `--ref 1-plano-geral.png --ref enhance/packs-kv/estouro.png`, para manter o mesmo personagem.
3. Quadro 6 refeito uma vez (2ª tomada também com `5-carta-sobe.png` de referência): na 1ª, a carta flutuante
   saiu com a frente estampada igual ao pacote, em vez de virada para baixo como no quadro 5.

## Avaliação (criador de assets)

- **Personagem consistente nos 6 quadros:** capuz de origami violeta, máscara branca facetada com fenda lilás,
  fitas de papel no lugar da cauda, mãos longas de papel.
- **Personagem original:** lembra um "espectro encapuzado de origami". Não tem corpo felino, cauda grossa,
  orelhas ou chifres, e nada da silhueta do Mewtwo.
- **Pacote consistente:** RASGOU, medalhão com o Rasguinho, ESTOURO, ÉPICO e serrilhado aparecem em todos.
  O texto miúdo ("RASGUE AQUI", "ABRA. COLECIONE. TROQUE.") fica borrado nos quadros em que o pacote é pequeno (5 e 6).
- **Roteiro:** 4 abre sozinho (a tira de cima sai voando, cone arco-íris, nada toca o pacote); 5 tem a carta
  virada para baixo; 6 fecha com pacote aberto, carta e esfera de energia.
- **Ressalva:** nos quadros 5 e 6, os raios e a aura estão um pouco brilhantes demais, puxando para o "visual de IA".

## Histórico: tentativa com Mewtwo — RECUSADO pelo Codex

- 2026-12-07 18:46 (horário local), quadro `1-plano-geral`: o Codex tentou usar a ferramenta de imagem, mas
  ela **bloqueou a saída**. Mensagem do Codex: "The image generation tool blocked the output. No image was
  delivered." (Request ID `de41c490-70db-4f26-8dd9-dbf1598c4216`.)
- Seguindo a instrução do orquestrador, **não houve nova tentativa nem contorno**. Os quadros 2 a 6 não foram pedidos.
- Comando: `node tools/codex-image.mjs --lote 05-mockup-mewtwo --nome 1-plano-geral --formato retrato --ref enhance/packs-kv/estouro.png --prompt-file propostas/assets-ia/05-mockup-mewtwo/prompts/1-plano-geral.txt`
- Depois disso, os prompts foram reescritos com o personagem original (backup dos antigos na pasta de notas, `assets-backups/`).

## Prompt enviado na tentativa recusada (quadro 1, Mewtwo)

```text
Cinematic storyboard keyframe for a short vertical video, internal mockup. One frame of a 6-frame sequence; every frame must keep the same character design, the same lighting and the same booster pack.
Character: Mewtwo, the psychic Pokemon: tall light-grey humanoid body, purple belly and long thick purple tail, intense purple eyes, a soft purple psychic aura around it. Same proportions and colors in every frame.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, purple psychic light from the character, high contrast, crisp detail, filmic look.

This frame: wide establishing shot. Mewtwo floats silently in the middle distance of the cosmic void, calm, arms relaxed. In front of it, at chest height, the pack levitates upright by telekinesis, outlined by a thin purple aura. Lots of empty space, rocks drifting slowly.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `1-plano-geral.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 21:52 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a2527d-d2ba-7a41-b9f7-dbb7e610e9b8/exec-0b7c12ff-64b2-4c06-955a-26839c44c399.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video. Frame 1 of a 6-frame sequence; this frame defines the character design, lighting and pack for all following frames.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: wide establishing shot. The guardian floats silently in the middle distance of the cosmic void, calm, paper hands relaxed. In front of it, at chest height, the pack levitates upright by telekinesis, outlined by a thin violet aura. Lots of empty space, rocks drifting slowly.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `2-aproximacao.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 21:54 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `propostas/assets-ia/05-mockup-mewtwo/1-plano-geral.png`, `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a2527f-07b6-7181-9160-127f85f0998d/exec-2afe9364-d3c8-409f-9934-4b2f8ff4908c.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video, part of a 6-frame sequence. Attached images: (1) the first frame of the sequence, which defines the exact guardian design, colors, lighting and setting: keep the guardian identical to it; (2) the booster pack reference.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: medium shot, dynamic push-in. The guardian moves closer to the camera and the pack advances toward the lens, slightly tilted, ahead of it. Violet aura and visible ripples of psychic distortion bending the space around the pack.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `3-primeiro-plano.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 21:55 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `propostas/assets-ia/05-mockup-mewtwo/1-plano-geral.png`, `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a25280-4de8-7062-9fc5-9a577285d9ca/exec-52ec2828-2167-43ea-a99f-eb4b65fc3eb2.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video, part of a 6-frame sequence. Attached images: (1) the first frame of the sequence, which defines the exact guardian design, colors, lighting and setting: keep the guardian identical to it; (2) the booster pack reference.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: close-up. The pack fills the center of the frame, very close to the camera, perfectly readable, a sharp diagonal specular reflection sliding across its holographic foil. The guardian stands behind it, out of focus (shallow depth of field), its lilac eye slit still visible.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `4-abertura.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 21:56 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `propostas/assets-ia/05-mockup-mewtwo/1-plano-geral.png`, `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a25281-3aab-7293-bf2e-ba4687be9dd0/exec-0b7b53ac-e193-44af-96ca-077ba0ae4521.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video, part of a 6-frame sequence. Attached images: (1) the first frame of the sequence, which defines the exact guardian design, colors, lighting and setting: keep the guardian identical to it; (2) the booster pack reference.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: the pack opens by itself in mid-air, close-up. The top crimped seal tears from left to right: a ragged irregular torn edge with tiny white paper fibers. A cone of crisp holographic rainbow light pours out of the opening, with small flakes of foil flying away. Nothing touches the pack: only telekinesis. The guardian dimly visible behind.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `5-carta-sobe.png`

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 21:57 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `propostas/assets-ia/05-mockup-mewtwo/1-plano-geral.png`, `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a25282-32a4-7341-9574-82ebd2e7dc0a/exec-417dfca9-6acd-47d2-ae62-9f4cc8802e99.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video, part of a 6-frame sequence. Attached images: (1) the first frame of the sequence, which defines the exact guardian design, colors, lighting and setting: keep the guardian identical to it; (2) the booster pack reference.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: a single trading card, face down (only its plain dark back visible), rises out of the opened pack leaving a thin trail of light. Behind, the guardian raises one long paper hand and the floating rocks and paper scraps swirl around it in a psychic storm, violet energy arcs between rocks.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `6-final-descartado.png` (1ª tomada, descartada: a carta saiu com a frente estampada)

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 21:59 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `propostas/assets-ia/05-mockup-mewtwo/1-plano-geral.png`, `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a25283-4d70-7c70-8c19-afc58373d56d/exec-991418a2-f2b5-4870-809e-60bd9cb8b4ba.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video, part of a 6-frame sequence. Attached images: (1) the first frame of the sequence, which defines the exact guardian design, colors, lighting and setting: keep the guardian identical to it; (2) the booster pack reference.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: final hero frame. At the bottom, the opened pack glows softly with rainbow light; in the middle, the face-down card floats upright; behind and above, the guardian charges a sphere of violet psychic energy between its paper hands, rocks and paper scraps orbiting. Balanced, poster-like composition with clear empty space at the top.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```

## `6-final.png` (2ª tomada, a que vale)

- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)
- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)
- Data: 2026-12-07 22:00 UTC
- Formato pedido: portrait 2:3 (1024x1536)
- Referências: `propostas/assets-ia/05-mockup-mewtwo/1-plano-geral.png`, `propostas/assets-ia/05-mockup-mewtwo/5-carta-sobe.png`, `enhance/packs-kv/estouro.png`
- Original: `~/.codex/generated_images/01a25284-ef12-7243-9b92-c69fe0907d95/exec-7d3aec88-6145-4de2-9a01-a92055c2385c.png`

**Prompt:**

```text
Cinematic storyboard keyframe for a short vertical video, part of a 6-frame sequence. Attached images: (1) the first frame of the sequence, which defines the exact guardian design, colors, lighting and setting: keep the guardian identical to it; (2) frame 5 of the sequence, which shows the face-down card with its plain dark back: the floating card must look exactly like that card back; (3) the booster pack reference.
Character: "Dobra", an ORIGINAL psychic guardian made of folded paper (not based on any existing character). A slender, levitating figure whose body is built from faceted origami planes of dark violet and purple paper, with visible crisp fold creases and slightly torn paper edges. Its face is a smooth white paper mask with a single horizontal eye slit glowing lilac. Instead of a tail, several long paper ribbons ripple below it; instead of arms, long thin paper hands with narrow pointed fingers. A violet psychic aura surrounds it and small pieces of torn paper orbit its body. It must not resemble any existing character: no cat or feline body, no thick tail, no horns, no ears, no animal features.
The pack: the trading-card booster pack shown in the attached reference image, reproduced faithfully: holographic pastel rainbow pixel-dither foil, serrated crimped seal at the top and bottom, the big white word "RASGOU" at the top with the small line "ABRA. COLECIONE. TROQUE.", a round medallion in the center with the white mascot (a small paper pouch with two vertical oval eyes), the word "ESTOURO" below it and a small "ÉPICO" badge. Keep its flat pixel-art print look and its proportions (portrait rectangle).
Setting: a dark cosmic void with floating fragments of rock and a deep violet and teal nebula in the far background. Lighting: cool rim light from the upper left, violet psychic light from the guardian, high contrast, crisp detail, filmic look.

This frame: final hero frame. At the bottom, the opened pack glows softly with rainbow light; in the middle, the same face-down card floats upright, showing only its plain dark back with no artwork, no medallion and no logo on it (it must NOT look like the pack); behind and above, the guardian charges a sphere of violet psychic energy between its paper hands, rocks and paper scraps orbiting. Balanced, poster-like composition with clear empty space at the top.

No people, no human hands, no other characters, no text anywhere except the words printed on the pack. Keep light effects crisp and controlled: no heavy blurry bloom, no smeared glow, no lens-flare spam.
```
