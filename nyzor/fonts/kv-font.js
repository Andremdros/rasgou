// Rasgou · fonte oficial do KV (Bungee) para desenhar em canvas.
// Mesma pilha do token CSS --font-kv (nyzor/fonts/kv.css).
//
// Uso:
//   import { FONT_KV, loadKvFont, kvFont, fitKvSize } from '/nyzor/fonts/kv-font.js';
//   await loadKvFont();                         // antes de desenhar
//   const px = fitKvSize(ctx, 'TEMPESTADE', larguraMax, 112, 4);
//   ctx.font = kvFont(px);
//
// Regra: Bungee só em títulos e chamadas grandes. Nomes longos encolhem para caber
// (fitKvSize), nunca quebram linha nem são espremidos.

export const FONT_KV = '"Bungee", "Russo One", system-ui, sans-serif';

const FILES = [
  [new URL('./bungee-regular.woff2', import.meta.url).href, 'woff2'],
  [new URL('./bungee-regular.ttf', import.meta.url).href, 'truetype'],
];

let pending = null;

/** Garante a Bungee carregada (com ou sem kv.css na página). Resolve com FONT_KV. */
export function loadKvFont() {
  if (!pending) {
    const hasFace = [...document.fonts].some(face => face.family.replace(/["']/g, '') === 'Bungee');
    if (!hasFace) {
      const src = FILES.map(([url, format]) => `url("${url}") format("${format}")`).join(', ');
      document.fonts.add(new FontFace('Bungee', src, { weight: '400', style: 'normal', display: 'swap' }));
    }
    pending = document.fonts.load('400 64px "Bungee"', 'RASGOU ÉÃÇ R$ 0123456789')
      .then(() => FONT_KV)
      .catch(error => {
        console.warn('[kv-font] Bungee não carregou; usando Russo One.', error);
        return FONT_KV;
      });
  }
  return pending;
}

/** String de fonte de canvas na pilha do KV, ex.: kvFont(112) → '400 112px "Bungee", …'. */
export function kvFont(px, weight = 400) {
  return `${weight} ${px}px ${FONT_KV}`;
}

/**
 * Maior tamanho (até `px`) em que `text` cabe em `maxWidth`, contando o
 * espaçamento extra entre letras (`spacing`, em px do canvas). Não muda ctx.font.
 */
export function fitKvSize(ctx, text, maxWidth, px, spacing = 0, minPx = 8) {
  const saved = ctx.font;
  ctx.font = kvFont(px);
  const width = ctx.measureText(text).width + spacing * Math.max(0, [...text].length - 1);
  ctx.font = saved;
  if (width <= maxWidth) return px;
  // O espaçamento é fixo; só a parte do desenho das letras escala com o tamanho.
  const letters = width - spacing * Math.max(0, [...text].length - 1);
  const room = maxWidth - spacing * Math.max(0, [...text].length - 1);
  return Math.max(minPx, Math.floor(px * (room / letters)));
}
