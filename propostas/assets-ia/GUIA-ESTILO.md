# Guia de estilo de prompt — Rasgou

Objetivo: imagens que parecem **feitas por um ilustrador de pixel art / serigrafia**, não "render de IA".

## O que agradou e o que foi rejeitado

| Agradou | Rejeitado ("texturas exageradas com visual de IA") |
|---|---|
| `propostas/pixel/png/*` — cor chapada, rampa curta de cor, dither Bayer, sombra dura sem desfoque, texto nítido aplicado por cima | `propostas/descartadas-ia/*` — brilho em tudo, faíscas/estrelinhas espalhadas, cristais vítreos, veludo, aura neon em volta do pacote, reflexo plástico |
| `propostas/pacotes/01-blue.png` — ondas desenhadas como **ilustração gráfica** (linhas de contorno, formas planas), poucas cores, leitura limpa | O mesmo layout com materiais "fotorrealistas" e efeitos de luz empilhados |

Conclusão: o problema não é o layout, é o **acabamento**. Pedir técnica de impressão/pixel, nunca "material realista".

## Regras

1. **Descreva técnica, não render.** Use: *pixel art, 128×192 grid, nearest-neighbor, ordered Bayer 4×4 dither,
   flat colors, hard offset drop shadow (no blur), 1-px dark outline, screen-print, limited palette*.
   Nunca use: *8k, hyperrealistic, octane, cinematic, ultra detailed, masterpiece, trending*.
2. **Paleta fechada com hex.** Dê a rampa da linha (de `propostas/pixel/kv.js`) e diga "use only these colors".
   Máximo 6–9 cores + branco + contorno escuro.
3. **Sem texto gerado.** A IA erra letras. Peça "no text, no letters, no logos" e deixe a área do título
   vazia; RASGOU, ECO, raridade etc. entram depois em código (Russo One / Inter, sombra dura), como na versão pixel.
4. **Rasguinho entra por cima.** Para KV de pacote, gere só o fundo/cena e reserve um círculo vazio no centro.
   O mascote oficial (`nyzor/mascote/rasguinho.svg`) é aplicado depois, fiel. Só gere o Rasguinho pela IA
   quando o asset for o próprio mascote (poses, ícones), sempre descrevendo a forma exata (abaixo).
5. **Um efeito por imagem, no máximo.** Um raio, OU espuma, OU brilho de moeda. Nada de partículas espalhadas.
6. **Lista de proibidos** (vai em todo prompt, e como `--negative` na Venice):
   `glow, bloom, lens flare, sparkles, glitter, bokeh, light rays, volumetric light, neon aura, gradient mesh,
   airbrush, glossy plastic, chrome reflections, crystals, velvet, depth of field, 3D render, photorealistic,
   text, letters, watermark, logo, characters from existing franchises, people`.
7. **Nada de terceiros.** Nenhum personagem, logo, nome ou objeto de franquia existente (nada de pokébola etc.).
8. **Referência visual quando der.** Codex: `--ref propostas/pixel/png/01-mare.png`. Venice: modelos com
   `style_references` (Krea, Luma) aceitam até 3 imagens de referência.
9. **Pós-processar sempre que for pixel art:** reduzir para a grade (ex.: 128×192) por vizinho mais próximo,
   reduzir para a paleta da linha e ampliar 8× sem suavizar. Isso tira o "borrado de IA" das bordas
   (proposta de script `tools/pixel-snap.mjs`, ainda não feito).

## Forma do Rasguinho (copiar no prompt quando ele aparecer)

> a small white paper snack pouch, upright rectangle slightly wider at the bottom, zigzag crimped edge on top
> and bottom, top-right corner torn off in a small diagonal bite, two tall vertical oval eyes side by side,
> no mouth, no arms, no legs

## Modelo de prompt

```text
[ASSUNTO] for a trading-card booster pack, [cena/objeto em 1 frase].
Style: hand-made pixel art on a [128x192] grid, scaled up with nearest-neighbor, ordered Bayer 4x4 dither
for shading, flat color areas, hard offset drop shadow with no blur, 1-pixel dark outline.
Palette, use only these colors: [#hex, #hex, …] plus #FFFFFF and [#contorno].
Composition: [vista frontal, centralizado; área vazia no topo para o título; círculo vazio no centro].
One effect only: [efeito].
No text, no letters, no logos. No glow, no bloom, no lens flare, no sparkles, no bokeh, no light rays,
no glossy or metallic reflections, no 3D render, no photorealism.
```

## Lista curta de assets para gerar primeiro

Ordem sugerida. Codex primeiro (sem custo por imagem); Venice para comparar modelos ou quando precisar de fundo transparente.

| # | Asset | Qtde | Formato | Para quem | Ferramenta |
|---|---|---|---|---|---|
| 1 | **Calibração**: cena de fundo de pacote (sem texto, sem mascote) para Maré e Tempestade | 2 + 2 | 2:3 | conferir se a IA acerta o estilo antes de gastar | Codex 2 + Venice 2 (recraft-v4 / flux-3-1) |
| 2 | **Rasguinho em poses** (feliz, surpreso, rasgando, piscando, triste, comemorando) — folha de sprites pixel 64×64 | 6 | 1:1 | Front (estados vazios, loading, toasts) e VFX | Codex |
| 3 | **Ícones de interface em pixel** (carteira/moeda, pacote, carta, troca, caixa de envio, troféu, chama, cadeado, presente, estrela) | 10 | 1:1, transparente | Front | Codex ou Venice gpt-image (transparente) |
| 4 | **Selos de raridade** COMUM → MÍTICO (forma/cor, sem texto) | 5 | 1:1, transparente | Front e cartas | Codex |
| 5 | **Partículas da abertura**: tiras de papel rasgado, confete pixel, lascas de foil | 1 folha | 1:1, transparente | VFX | Venice (transparente) |
| 6 | **Cenas de fundo das 10 linhas** (só depois da calibração aprovada) | 10 | 2:3 | camada de fundo dos pacotes | o que vencer na calibração |

Custo estimado: com Codex, R$ 0 por imagem (consome o limite do plano ChatGPT). Com Venice, os itens 1–5 inteiros
(~30 imagens) ficam entre **US$ 1 e US$ 3**; a calibração da Venice sai por ~**US$ 0,20**.
