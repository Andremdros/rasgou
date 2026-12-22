// Rasgou VFX — cartas Pokémon reais do site (rasgou.com) para os mockups da abertura.
// As imagens vêm de /cdn/*, que o server.mjs repassa para rasgou.com (mesma origem: o canvas não fica "sujo").
// Uso interno de demonstração: são cartas licenciadas, não vão para material público.
//
// Raridade: o site usa common / uncommon / epic / legendary; aqui o encaixe nas 5 raridades
// do Rasgou é aproximado, pelo preço da carta.

const CDN = '/cdn/assets/';
export const POKEMON = {
  COMUM: [
    { name: "Iono's Tadbulb", price: 'R$ 1,99', img: 'cartas/2026/10/high-rrrau4.png' },
    { name: 'Cobalion ex', price: 'R$ 2,88', img: 'cartas/2026/10/cri-064-086-cobalion-ex-forfi2.jpg' },
    { name: 'Mega Pyroar ex', price: 'R$ 3,00', img: 'cards/2026/10/cri-015-086-mega-pyroar-ex-jdt24p.png' },
    { name: 'Sliggoo', price: 'R$ 9,60', img: 'cards/2026/10/cri-095-086-sliggoo-c54tj5.png' },
  ],
  INCOMUM: [
    { name: 'Magnezone ex', price: 'R$ 16,17', img: 'cartas/2026/10/high-igr52c.png' },
    { name: 'Flygon', price: 'R$ 28,00', img: 'cartas/2026/10/85526-in-1000x1000-ekhzmt.jpg' },
    { name: 'Altaria', price: 'R$ 34,90', img: 'cartas/2026/10/m6-87-r-jp-lg-bsjkax.png' },
    { name: 'Mega Charizard Y ex', price: 'R$ 36,80', img: 'cartas/2026/10/asc-022-217-mega-charizard-y-ex-cet4fk.jpg' },
  ],
  RARO: [
    { name: 'Sliggoo', price: 'R$ 34,38', img: 'cartas/2026/11/tcgdex-pt-me04-095-cflg4h.jpg' },
    { name: 'Genesect ex', price: 'R$ 40,00', img: 'cartas/2026/10/sv11b-69-r-jp-lg-syrz3s.png' },
    { name: 'Lucario VSTAR', price: 'R$ 45,00', img: 'cartas/2026/10/high-hjmyfb.png' },
  ],
  'ÉPICO': [
    { name: 'Meowscarada ex', price: 'R$ 1.680', img: 'cartas/2026/10/high-5pa5wi.png' },
    { name: 'Tropical Beach', price: 'R$ 3.000', img: 'cartas/2026/10/high-w5caj2.png' },
    { name: 'Charmander', price: 'R$ 7.340', img: 'cartas/2026/10/high-w62ak6.png' },
  ],
  'MÍTICO': [
    { name: 'Pikachu ex', price: 'R$ 8.400', img: 'cards/2026/10/590027-in-1000x1000-hnbex6.jpg' },
    { name: 'Charizard ex', price: 'R$ 15.640', img: 'cartas/2026/10/high-eq4jvc.png' },
    { name: 'Shining Gyarados', price: 'R$ 28.000', img: 'cartas/2026/10/high-lxagrk.png' },
  ],
};

const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
export const cardUrl = (c, w = 640) => LOCAL ? `${CDN}${c.img}?w=${w}`
  : 'https://wsrv.nl/?url=' + encodeURIComponent(`https://rasgou.com${CDN}${c.img}?w=${w}`);

/** Sorteia uma carta da raridade, evitando repetir a anterior. */
export function pickPokemon(rarity, avoid) {
  const pool = POKEMON[rarity] || POKEMON.COMUM;
  const options = pool.length > 1 ? pool.filter(c => c !== avoid) : pool;
  return options[Math.floor(Math.random() * options.length)];
}

/** Carrega a imagem (rejeita se o /cdn não responder, para a página cair no Rasguinho). */
export function loadPokemon(c) {
  return new Promise((res, rej) => {
    const i = new Image(); i.decoding = 'async';
    i.onload = () => res(i); i.onerror = () => rej(new Error(`carta não carregou: ${c.name}`));
    i.src = cardUrl(c);
  });
}

/**
 * Desenha a carta (foto da carta inteira) no canvas da frente, 1000×1400 como a carta Rasgou,
 * com cantos arredondados e a imagem cobrindo a área toda.
 */
export function renderPokemon(canvas, img) {
  const W = 1000, H = 1400; canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d'); g.clearRect(0, 0, W, H);
  g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 46); g.clip();
  g.fillStyle = '#0B0F2A'; g.fillRect(0, 0, W, H);
  const k = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
  g.imageSmoothingQuality = 'high'; g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  g.restore();
  return canvas;
}
