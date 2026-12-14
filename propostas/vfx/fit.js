// Rasgou VFX — títulos na fonte do KV (token --font-kv) que encolhem para caber numa linha.
// Usa o fitKvSize de nyzor/fonts/kv-font.js; nunca quebra linha nem espreme letras.

import { loadKvFont, fitKvSize } from '../../nyzor/fonts/kv-font.js';

export { loadKvFont };
const ctx = document.createElement('canvas').getContext('2d');

/**
 * Ajusta o tamanho da fonte de `el` para o texto caber em `width` (px).
 * O tamanho máximo é o do CSS; `min` evita ficar ilegível.
 */
export function fitKv(el, width, { min = 12 } = {}) {
  if (!el) return;
  el.style.fontSize = '';
  const cs = getComputedStyle(el), base = parseFloat(cs.fontSize);
  const spacing = parseFloat(cs.letterSpacing) || 0;
  const text = cs.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
  const room = (typeof width === 'function' ? width() : width) - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  const px = fitKvSize(ctx, text.trim(), room, base, spacing, min);
  if (px < base) el.style.fontSize = `${px}px`;
}
