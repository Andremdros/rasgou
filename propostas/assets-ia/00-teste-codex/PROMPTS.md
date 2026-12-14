# Lote 00-teste-codex

Teste de reconhecimento: o Codex CLI gera imagem? Sim.

## `teste-icone.png`

- Ferramenta: Codex CLI 0.171.0, `codex exec` + ferramenta `image_generation` (feature estável, ligada por padrão)
- Modelo: gerador de imagens do ChatGPT (login ChatGPT do Codex; sem cobrança por imagem, conta no limite do plano)
- Data: 2026-12-07 16:01 UTC
- Resultado: 1254 × 1254 px, RGB, ~56 s
- Comando:

```bash
codex exec --skip-git-repo-check --sandbox workspace-write -C propostas/assets-ia/00-teste-codex \
  "Use your image generation tool to create exactly ONE square image ... copy the resulting PNG into the current directory as teste-icone.png"
```

(Hoje o mesmo fluxo está em `tools/codex-image.mjs`.)

**Prompt:**

```text
Flat pixel art icon of a small white paper snack pouch with a zigzag crimped top and bottom edge, top-right corner torn off, two tall vertical oval black eyes. Hard 1-pixel dark navy outline, solid hard drop shadow offset down-right, no gradients, no glow, no lens flare, no bloom, limited palette of 4 colors, ordered Bayer dither shading, centered on a flat solid #1A1F5C background, crisp nearest-neighbor pixels, 32x32 grid scaled up.
```

**Avaliação:** bom. Forma do Rasguinho fiel, dither de verdade, sombra dura, sem brilho de IA.
Defeitos: os "pixels" não caem numa grade exata (1254 não é múltiplo de 32) e as bordas têm leve
serrilhado de compressão. Precisa de pós-processamento (encaixar na grade + reduzir à paleta).

## Pós-processamento (sem gerar imagem nova)

- `teste-icone-snap.png` / `-1x.png`: `node tools/pixel-snap.mjs propostas/assets-ia/00-teste-codex/teste-icone.png`
  → célula detectada 15,79 px, grade 79×79, paleta automática `08-prisma`, fundo chapado virou transparente, ampliado ×8.
- `teste-icone-snap-tempestade.png` / `-1x.png`: mesmo, com `--paleta 05-tempestade --fundo manter`.
- Conferido: 0 blocos 8×8 com mais de uma cor; 0 cores fora da paleta do `kv.js`.
