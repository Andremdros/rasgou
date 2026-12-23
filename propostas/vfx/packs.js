// Rasgou VFX — catálogo único de pacotes para a abertura.
// Junta os 10 pacotes em pixel (pixel/kv.js), os 5 estilos 3D (3d/textures.js)
// e o pacote prata (ICON_STYLE), cada um com raridade, cores de faísca e brilho.
// Só importa dos arquivos compartilhados; não altera nenhum deles.

import { PACKS as PIXEL_PACKS, renderPack, pokeballMask } from '../pixel/kv.js';
import { STYLES, ICON_STYLE } from '../3d/textures.js';

const MASCOT_URL = new URL('../../nyzor/mascote/rasguinho.svg', import.meta.url).href;

// Paleta de cada raridade: faixa diagonal (band), texto da faixa, brilho e "força" do efeito (tier 0–4).
export const RARITY = {
  COMUM:   { tier: 0, label: 'Comum',   band: ['#9AA6C2', '#FFFFFF', '#E3E8F3', '#8E99B6'], ink: '#0A0D24', inkShadow: '#7C86A6', glow: '#D6E2FF' },
  INCOMUM: { tier: 1, label: 'Incomum', band: ['#2FB872', '#C6FFDD', '#7BE6A6', '#1F8E54'], ink: '#05261A', inkShadow: '#1B6E40', glow: '#7CF0B0' },
  RARO:    { tier: 2, label: 'Raro',    band: ['#2E6BFF', '#C9DBFF', '#79A5FF', '#2149B8'], ink: '#06123F', inkShadow: '#1F43A0', glow: '#86B3FF' },
  'ÉPICO': { tier: 3, label: 'Épico',   band: ['#8C3DF5', '#EED9FF', '#BE88FF', '#5E24B0'], ink: '#1E0742', inkShadow: '#5320A0', glow: '#C995FF' },
  'MÍTICO':{ tier: 4, label: 'Lendário',  band: ['#F59E0B', '#FFF5CC', '#FFD35C', '#C9700A'], ink: '#3A1A00', inkShadow: '#A85E00', glow: '#FFD36B' },
};
// O prata mantém a faixa prateada de sempre, mesmo sendo Mítico.
const SILVER_BAND = { band: ['#C9D1EA', '#FFFFFF', '#EEF1F8', '#AAB3CF'], ink: '#0A0D24', inkShadow: '#8C96B8' };

const lum = hex => {
  const n = parseInt(hex.slice(1, 7), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => v / 255);
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
};
const blank = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1536; return c; };

function fromPixel(p) {
  const byLight = [...p.ramp].sort((a, b) => lum(b) - lum(a));
  const glow = lum(byLight[0]) > .3 ? byLight[0] : p.accent;
  return {
    id: p.id, kind: 'pixel', group: 'Pixel', name: p.kv, title: `Pacote ${p.kv}`, line: p.line, rarity: p.rarity, desc: p.desc,
    sparks: ['#FFFFFF', p.accent, byLight[0], byLight[1]], glow, shape: 'pixel', edge: p.accent, shadow: p.shadow,
    // pokébola no medalhão (igual aos KVs do site); a linha pode vir trocada pelo nome do pacote (?nome=)
    async build() { const c = blank(); renderPack(c, { ...p, line: this.line || p.line }, pokeballMask()); return c; },
  };
}

// Cada estilo 3D já tem um efeito de hover (vfx); a abertura reaproveita a ideia.
const STYLE_FX = {
  pixel:  { shape: 'pixel',    sparks: ['#FFFFFF', '#B9E2FF', '#5AA6FF', '#1E7BFF'], shadow: '#061456' },
  holo:   { shape: 'stars',    sparks: ['#FFFFFF', '#FF9EE8', '#9EF0FF', '#FFE59E'], shadow: '#2B2E57' },
  neon:   { shape: 'stars',    sparks: ['#FFFFFF', '#FF38A4', '#38E8FF', '#FFB0E0'], shadow: '#14002A' },
  kraft:  { shape: 'confetti', sparks: ['#FFF3DC', '#FFD9A0', '#1E3FD8', '#E8432E'], shadow: '#3A2414' },
  chrome: { shape: 'embers',   sparks: ['#FFF4CF', '#FFD36B', '#D9B45A', '#FF9A3C'], shadow: '#0B0B10' },
  icon:   { shape: 'stars',    sparks: ['#FFFFFF', '#DDE3F5', '#AFC2FF', '#FFF4C8'], shadow: '#05071A' },
};

function fromStyle(s, id, group) {
  const [line, rar] = s.line.split('·').map(t => t.trim());
  const fx = STYLE_FX[s.id] || STYLE_FX.icon;
  return {
    id, kind: group === 'Prata' ? 'prata' : '3d', group, name: s.name, title: id === 'prata' ? 'Pacote Prata' : `Pacote ${s.name}`,
    line, rarity: rar.toUpperCase(), desc: s.desc, sparks: s.colors || fx.sparks, glow: s.glow, shape: fx.shape, edge: '#FFFFFF', shadow: fx.shadow,
    async build() { return (await s.build()).front; },
  };
}

export const ALL_PACKS = [
  { ...fromStyle(ICON_STYLE, 'prata', 'Prata'), ...SILVER_BAND, glow: '#DFE6FF' },
  ...PIXEL_PACKS.map(fromPixel),
  ...STYLES.map(s => fromStyle(s, `3d-${s.id}`, '3D')),
];

export const DEFAULT_PACK = 'prata';

/** Pacote pelo id (aceita também o id do estilo 3D sem prefixo, ex.: "holo"). */
export function getPack(id) {
  return ALL_PACKS.find(p => p.id === id) || ALL_PACKS.find(p => p.id === `3d-${id}`) || null;
}

/** Paleta final da revelação: a do pacote (se tiver) por cima da paleta da raridade. */
export function paletteOf(pack) {
  const r = RARITY[pack.rarity] || RARITY.COMUM;
  return { ...r, band: pack.band || r.band, ink: pack.ink || r.ink, inkShadow: pack.inkShadow || r.inkShadow };
}
