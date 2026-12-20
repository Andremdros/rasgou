// Rasgou VFX — controlador da página de abertura (carta/abertura.html).
// Abre qualquer pacote do catálogo: abertura.html?pack=<id> (sem ?pack abre o prata).

import { getPack, paletteOf, DEFAULT_PACK, RARITY } from './packs.js';
import { createParticles } from './particles.js';
import { createSound, audioCtx } from './sound.js';
import { createTear, bindTearGesture } from './tear.js';
import { createLight } from './light.js';
import { mountBanner } from './banner.js';
import { pickPokemon, loadPokemon, renderPokemon } from './cards.js';
import { loadKvFont, fitKv } from './fit.js';
import { pref, savePref } from './prefs.js';
import { CARD, renderFront, renderBack, loadImage, loadCardArt } from '../carta/carta.js';
import { aura, tiraAura, segurar, nivelDe, contaValor, festa, silencio } from '../../enhance/suspense.js';

const $ = id => document.getElementById(id);
const asked = new URLSearchParams(location.search).get('pack');
const PACK = getPack(asked || DEFAULT_PACK) || getPack(DEFAULT_PACK);
if (asked && PACK.id !== asked && PACK.id !== `3d-${asked}`) console.warn(`[abertura] pacote "${asked}" não existe; abrindo o prata.`);
const PAL = paletteOf(PACK);
// ?nome=<pacote do site>: o KV é um dos desenhos, mas o título mostra o nome do pacote que abriu o "Testar grátis".
const nomeSite = new URLSearchParams(location.search).get('nome');
if (nomeSite && nomeSite.length < 40) Object.assign(PACK, { name: nomeSite, title: `Pacote ${nomeSite}`, ...(PACK.kind === 'pixel' ? { line: nomeSite.toUpperCase() } : {}) });

// Sem ?pack o fluxo continua o do prata (voltar para pacote.html); com ?pack volta para a lista do VFX.
if (asked) for (const a of [$('back'), $('back2')]) a.href = '../vfx/index.html';
// ?volta=/packs/<id>: veio do "Testar grátis" do site; os botões de voltar levam de volta ao pacote.
const volta = new URLSearchParams(location.search).get('volta');
if (volta && /^\/[^/]/.test(volta)) for (const a of [$('back'), $('back2')]) a.href = volta;
// ?compra=1: veio do "Abrir por" da prévia (enhance/estatico.js). As cartas já sorteadas estão em
// sessionStorage 'rx-abrindo' e já estão na Pasta da conta de teste; a abertura mostra cada uma e,
// no fim, oferece vender ou guardar.
const COMPRA = (() => {
  if (!new URLSearchParams(location.search).has('compra')) return null;
  try { const j = JSON.parse(sessionStorage.getItem('rx-abrindo') || 'null'); return Array.isArray(j) && j.length ? j : null; } catch { return null; }
})();
let compraIdx = -1;
// ?guia=1: primeira abertura (presente de boas-vindas), com os passos na tela
const GUIA = !!COMPRA && new URLSearchParams(location.search).has('guia');

// Carta revelada: por padrão, uma carta Pokémon real do site sorteada na raridade do pacote (muda a cada abertura).
// ?carta=rasguinho (ou falha ao baixar a imagem) volta para a carta Rasguinho com a raridade do pacote.
const BASE = PACK.id === 'prata' ? CARD : { ...CARD, rarity: PACK.rarity, line: `LINHA ${PACK.line}` };
const USE_POKEMON = new URLSearchParams(location.search).get('carta') !== 'rasguinho';
let C = BASE, pokemon = null, nextPokemon = null;
let rarityLabel = PAL.label;

document.documentElement.style.setProperty('--glow', PACK.glow);
document.documentElement.style.setProperty('--rar', PAL.glow);
document.title = `Abrir ${PACK.title} | Rasgou`;
$('title').textContent = PACK.title;
$('pack').setAttribute('aria-label', `${PACK.title}. Enter para rasgar.`);

/* ---------- carregamento */
const ASSET = p => new URL(p, import.meta.url).href;
let art, icon, mascot;
try {
  await Promise.all([loadKvFont(), document.fonts.load('400 40px "Russo One"'), document.fonts.load('700 20px Inter'),
    document.fonts.load('800 20px Inter'), document.fonts.load('500 20px Inter'), document.fonts.load('italic 600 20px Inter')]);
  [art, icon, mascot, pokemon] = await Promise.all([PACK.build(), loadCardArt(BASE),
    loadImage(ASSET('../../nyzor/mascote/rasguinho.svg')).catch(() => null), USE_POKEMON ? preparePokemon() : null]);
} catch (err) {
  console.error('[abertura] falha ao montar o pacote', err);
  const p = document.createElement('p'); p.className = 'err'; p.textContent = 'Não foi possível carregar este pacote. Recarregue a página.';
  document.querySelector('main').prepend(p); throw err;
}
const cFront = $('cFront');
renderBack($('cBack'), mascot);
// Verso oficial (assets/card-back.jpg, só na cópia local, fora do repositório público). Sem ele, fica o verso Rasgou.
loadImage(ASSET('../../assets/card-back.jpg')).then(img => {
  const cv = $('cBack'), ctx = cv.getContext('2d'), w = cv.width, h = cv.height, r = w * .045;
  ctx.clearRect(0, 0, w, h);
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, w, h, r); ctx.clip();
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, w, h); ctx.restore();
}).catch(() => {});
$('rar').textContent = rarityLabel;

const stage = $('stage');
const tear = createTear($('body'), $('strip'), art, { shadow: PACK.shadow || '#05071A' });
const TEAR_PY = tear.lineY;
const banner = mountBanner();
// escurece a tela antes da revelação nas raridades altas (fica atrás do palco)
const dim = document.createElement('div'); dim.setAttribute('aria-hidden', 'true');
Object.assign(dim.style, { position: 'fixed', inset: '0', background: '#02030c', opacity: '0', pointerEvents: 'none', zIndex: '0' });
document.body.prepend(dim);
// Título na fonte do KV: nomes longos ("Pacote Cromado + ouro") encolhem, sem quebrar linha.
const fitTitle = () => fitKv($('title'), () => $('title').parentElement.clientWidth, { min: 16 });
// Título do pacote: "Pacote Cromado + ouro" vira só "Cromado + ouro" se precisar encolher demais.
// O nome completo continua no <title> da aba e no aria-label do pacote.
let showingPack = true;
function packTitle() {
  const h = $('title'); showingPack = true;
  h.removeAttribute('aria-label'); h.textContent = PACK.title; h.style.fontSize = '';
  const cssPx = parseFloat(getComputedStyle(h).fontSize);
  fitTitle();
  if (parseFloat(getComputedStyle(h).fontSize) < cssPx * .85 && PACK.name !== PACK.title) { h.textContent = PACK.name; h.setAttribute('aria-label', PACK.title); fitTitle(); }
}
packTitle();
addEventListener('resize', () => { showingPack ? packTitle() : fitTitle(); banner.fit(); });
document.body.classList.remove('loading');

/* ---------- preferências (Som / Turbo) */
let soundOn = pref('som', true), turbo = pref('turbo', false);
const sfx = createSound(() => soundOn);
const sndBtn = $('snd'), turboBtn = $('turbo');
const syncTools = () => { sndBtn.setAttribute('aria-pressed', soundOn); $('sndWave').style.display = soundOn ? '' : 'none';
  turboBtn.setAttribute('aria-pressed', turbo); };
syncTools();
sndBtn.onclick = () => { soundOn = !soundOn; savePref('som', soundOn); syncTools(); if (soundOn) sfx.blip(); };
turboBtn.onclick = () => { turbo = !turbo; savePref('turbo', turbo); syncTools(); };

/* ---------- partículas */
function sat(hex) { const n = parseInt(hex.slice(1, 7), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; }
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// O canvas dos brilhinhos cobre a tela toda (fica no <body>, fora do palco): as partículas
// voam para longe da carta sem serem cortadas na borda de uma área em volta dela.
document.body.append($('fx')); $('fx').classList.add('fx-full');
const fx = createParticles($('fx'), stage, { colors: PACK.sparks, shape: PACK.shape, reduced });
// Luz de dentro do pacote: nasce no trecho rasgado e se projeta para cima, na cor do pacote.
// Força do VFX por raridade (0 Comum … 4 Mítico). Comum é discreto; Mítico vira um evento.
const FXR = [
  //  luz   estouro rastro anéis tremor paira carga escurece flash raios  partíc. aura  brilhos chuva
  { light: .8,  burst: 1.2, trail: 1, rings: 1, shake: 0,  hang: 160, charge: 0,   dim: 0,   flash: .5,  ray: 20, parts: 30,  rim: 2, auraPx: 14, halo: .35, spark: 420, rain: 0 },
  { light: 1.1, burst: 1.5, trail: 2, rings: 1, shake: 3,  hang: 200, charge: 0,   dim: 0,   flash: .6,  ray: 26, parts: 55,  rim: 3, auraPx: 22, halo: .5,  spark: 300, rain: 0 },
  { light: 1.4, burst: 1.7, trail: 3, rings: 2, shake: 5, hang: 260, charge: 350, dim: .25, flash: .65, ray: 32, parts: 90,  rim: 4, auraPx: 34, halo: .7,  spark: 190, rain: 0 },
  { light: 1.65, burst: 1.9, trail: 4, rings: 3, shake: 7, hang: 380, charge: 700, dim: .45, flash: .7,  ray: 38, parts: 135, rim: 5, auraPx: 48, halo: .85, spark: 150, rain: 26 },
  { light: 1.85, burst: 2.1, trail: 5, rings: 4, shake: 9, hang: 560, charge: 1050, dim: .55, flash: .75, ray: 44, parts: 190, rim: 6, auraPx: 66, halo: 1,   spark: 120, rain: 40 },
][PAL.tier];
const RAINBOW = ['#FF6BD6', '#6BE3FF', '#FFE66B', '#9B7BFF', '#7BFFB0'];
const lightEdge = [...PACK.sparks].sort((x, y) => sat(y) - sat(x))[0];      // a cor mais viva do pacote
const light = createLight($('pack'), stage, { color: PACK.glow, edge: lightEdge, reduced, gain: FXR.light });
const emit = fx.emit;
// Na revelação as faíscas misturam as cores do pacote com a da raridade.
const revealColors = [...PACK.sparks, PAL.glow, PAL.band[0], PAL.glow, ...(PAL.tier === 3 ? RAINBOW : [])];
const TIER = PAL.tier;

/* ---------- animação */
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const T = () => reduced ? .35 : turbo ? .45 : 1;
const pack = $('pack'), strip = $('strip'), cw = $('cw'), card = $('card'), rays = $('rays'), flash = $('flash'), shadow = $('shadow'),
  openBtn = $('open'), flipBtn = $('flipBtn'), done = $('done'), title = $('title'), meta = $('meta'),
  hint = $('hint'), hintText = $('hintText');
let anims = [], state = 'idle', p = 0, lastGrain = 0, run = 0;
const play = (el, kf, d, o = {}) => {
  const a = el.animate(kf, { duration: d * T(), easing: EASE, fill: 'forwards', ...o, delay: (o.delay || 0) * T() });
  anims.push(a); a.finished.catch(() => {});  // cancelar (reset) não vira erro no console
  return a.finished;
};
const wait = ms => new Promise(r => setTimeout(r, ms * T()));
const say = t => { hint.hidden = !t; hintText.textContent = t || ''; };
const HINT = 'Arraste para o lado para rasgar.';

// Lascas do rasgo: papel branco, papel sombreado e o foil/arte nas cores do pacote.
const CHIPS = ['#FFFFFF', '#FFFFFF', '#C9CFDF', ...PACK.sparks.slice(1)];
let side = 1;                                // 1 = rasga da esquerda para a direita; -1 = ao contrário
function setP(v) {
  const prev = p; p = Math.max(0, Math.min(1, v)); pack.style.setProperty('--p', p);
  tear.set(p, side); light.update(p, tear.span, tear.lineY);
  if (p > prev + .004) {
    const [tx, ty] = tear.tip;
    emit(tx, ty, Math.round(2 + FXR.trail * .6), { shape: 'chip', colors: CHIPS, speed: 2.6, dir: side > 0 ? -Math.PI / 3 : -Math.PI * 2 / 3, spread: 1.6, up: 1.2, size: [3, 7], life: [30, 60], grav: .22 });
    if (Math.random() < .35) emit(tx, ty, 1, { speed: 2, up: 1, size: [1.5, 3.5], life: [20, 40] });
    const now = performance.now(); if (now - lastGrain > 45) { lastGrain = now; sfx.grain(p); }
  }
}
function tween(to, d) { return new Promise(res => { const from = p, t0 = performance.now(), dur = d * T(), id = run;
  const step = now => { if (id !== run) return res(); const k = Math.min(1, (now - t0) / dur); setP(from + (to - from) * (1 - (1 - k) ** 3));
    k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); }); }

// Cada abertura tem um número; se "Abrir novamente" interromper, a anterior para sem mexer na nova.
const alive = id => id === run;

async function autoTear() {
  if (state !== 'idle') return;
  sfx.unlock(); if (pegar) { pegar = false; pack.classList.remove('pegar'); }
  const id = run; state = 'tearing'; side = 1; pack.classList.remove('idle'); pack.style.transform = ''; openBtn.hidden = true; say('');
  await play(pack, [{ rotate: '0deg' }, { rotate: '-2.5deg' }, { rotate: '2.5deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], 380, { easing: 'ease-in-out', fill: 'none' }).catch(() => {});
  if (!alive(id)) return;
  await tween(1, 650);
  if (alive(id)) open();
}

/* ---------- saída da carta: espia, dispara com rastro de luz, paira, pousa com onda de choque */
const scene = document.querySelector('.scene');
// ponto da carta (fx, fy em 0..1 da carta) em frações do palco, para as partículas
function onCard(fx, fy) {
  const s = stage.getBoundingClientRect(), c = cw.getBoundingClientRect();
  return [(c.left - s.left + fx * c.width) / s.width, (c.top - s.top + fy * c.height) / s.height];
}
// Cor do brilho da carta virada = cor do pacote aberto. Se o "glow" do pacote for escuro (Eclipse), usa a cor mais viva dele.
const lum = hex => { const n = parseInt(hex.slice(1, 7), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
const PACK_GLOW = lum(PACK.glow) > .45 ? PACK.glow : lightEdge;
const TRAIL = [PACK_GLOW, '#FFFFFF', ...PACK.sparks.slice(1, 3)];
// Carta virada esperando o toque: flutua e brilha na cor do pacote, com força pela raridade da carta (escala do TCG).
//   0 = Comum, Incomum                                           → sem brilho
//   1 = Rara, Rara Dupla                                         → pouco brilho
//   2 = Ultra Rara, Ilustração Rara, Ilustração Especial Rara    → bastante brilho, com brilhinhos
//   3 = Hiper Rara, Secreta Rara                                 → muito brilho: luz pulsando e feixes passando em volta
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-_]+/g, ' ').trim();
const TCG_GLOW = { 'comum': 0, 'incomum': 0, 'rara': 1, 'rara dupla': 1, 'ultra rara': 2, 'ilustracao rara': 2,
  'ilustracao especial rara': 2, 'hiper rara': 3, 'secreta rara': 3 };
// A carta pode trazer a raridade do TCG (campo `tcg`); ?raridade=hiper-rara força uma para testar.
// Sem isso, usa a raridade do pacote: Comum/Incomum → 0, Raro → 1, Épico → 2, Mítico → 3.
const forcedTcg = new URLSearchParams(location.search).get('raridade');
if (forcedTcg && !(norm(forcedTcg) in TCG_GLOW)) console.warn(`[abertura] raridade "${forcedTcg}" desconhecida; usando a do pacote.`);
function glowLevel() {
  for (const t of [forcedTcg, pokemon?.c?.tcg]) if (t && norm(t) in TCG_GLOW) return TCG_GLOW[norm(t)];
  return [0, 0, 1, 2, 3][TIER];
}
const GLOW = [
  null,
  { rim: 3, aura: 20, halo: .45, breathe: 3.4, twinkle: 0 },
  { rim: 5, aura: 42, halo: 1,   breathe: 2.1, twinkle: 95 },
  { rim: 6, aura: 52, halo: 1,   breathe: 1.5, twinkle: 65 },
];
let LV = 0, IDLE = GLOW[0];
async function emerge(id) {
  const lean = side * 2;
  LV = glowLevel(); IDLE = null;   // o brilho da carta de costas agora é a aura pixel por raridade (enhance/suspense.js)
  cw.style.setProperty('--cglow', PACK_GLOW);
  if (IDLE) { cw.classList.add('glow');
    cw.style.setProperty('--rim', `${IDLE.rim}px`); cw.style.setProperty('--aura', `${IDLE.aura}px`); cw.style.setProperty('--halo', IDLE.halo); }
  // 1) a luz cresce e a carta sobe de dentro do pacote, num movimento só, sem tranco
  light.burst(1100 * T(), FXR.burst);
  sfx.rise();
  const trail = setInterval(() => {                    // poeira de luz saindo da boca do pacote
    if (!alive(id)) return clearInterval(trail);
    const [x, y] = onCard(.5, .98);
    emit(x + (Math.random() - .5) * .35, y, 1 + (LV >= 2 ? 1 : 0), { colors: TRAIL, dir: -Math.PI / 2, spread: .5, speed: 1.4, size: [2, 4], life: [24, 44], grav: -.02 });
  }, 55);
  await play(cw, [
    { transform: 'translateY(0) rotateZ(0deg) scale(.97)' },
    { transform: `translateY(-44%) rotateZ(${-lean}deg) scale(1)` },
  ], 900, { delay: 60, easing: 'cubic-bezier(.35,0,.15,1)' }).finally(() => clearInterval(trail));
  if (!alive(id)) return;
  // 2) a carta passa para a frente; o pacote recua para baixo e some, e a luz apaga junto
  cw.style.zIndex = 5;
  sfx.whoosh();
  light.fade(800 * T());
  play(pack, [{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: 'translateY(16%) scale(.9)', opacity: 0 }], 750, { easing: 'cubic-bezier(.4,0,.7,1)' });
  play(shadow, [{ opacity: 1 }, { opacity: .55 }], 750);
  { const [x, y] = onCard(.5, .5); emit(x, y, 6 + LV * 6, { colors: TRAIL, speed: 1.6, size: [2, 5], life: [30, 60], grav: -.01 }); }
  // 3) desce suave até o centro, chegando um pouco maior, e assenta sem baque
  await play(cw, [
    { transform: `translateY(-44%) rotateZ(${-lean}deg) scale(1)` },
    { transform: `translateY(-3%) rotateZ(${lean * .25}deg) scale(1.1)`, offset: .78 },
    { transform: 'translateY(0) rotateZ(0deg) scale(1.1)' },
  ], 950, { easing: 'cubic-bezier(.45,0,.2,1)' });
  if (!alive(id)) return;
  if (LV >= 2) {                                        // um anel discreto ao assentar (Ultra Rara para cima)
    const [x, y] = onCard(.5, .5);
    fx.ring(x, y, { color: PACK_GLOW, r0: 20, r1: stage.getBoundingClientRect().width * .55, life: 34, flat: .9, block: 2 });
  }
}

// brilho da carta virada: classes de CSS por nível + brilhinhos (nível 2+) + feixes girando em volta (nível 3)
let twinkleTimer = 0;
const sweep = document.createElement('div'); sweep.className = 'sweep'; sweep.setAttribute('aria-hidden', 'true');
cw.prepend(sweep);
function idleGlow(on) {
  clearInterval(twinkleTimer);
  cw.classList.remove('idle', 'lv1', 'lv2', 'lv3');
  if (!on) { if (state !== 'revealed' && state !== 'revealing') rays.classList.remove('on', 'double'); return; }
  if (!IDLE) return;
  cw.classList.add('idle', `lv${LV}`);
  cw.style.setProperty('--aura-t', `${IDLE.breathe}s`);
  if (LV >= 3) {                                        // leque de raios lento atrás da carta
    rays.style.setProperty('--ray', PACK_GLOW); rays.style.setProperty('--ray-a', '26%'); rays.style.setProperty('--ray-spin', '60s');
    rays.classList.add('on', 'double');
    play(rays, [{ opacity: 0, scale: .4 }, { opacity: 1, scale: .85 }], 900);
  }
  if (!IDLE.twinkle) return;
  const every = reduced ? IDLE.twinkle * 3 : IDLE.twinkle;
  twinkleTimer = setInterval(() => {
    if (state !== 'ready') return;
    // um ponto na moldura, um pouco para fora da carta
    const a = Math.random() * Math.PI * 2, fx_ = .5 + Math.cos(a) * (.55 + Math.random() * .12), fy_ = .5 + Math.sin(a) * (.56 + Math.random() * .1);
    const [x, y] = onCard(Math.min(1.12, Math.max(-.12, fx_)), Math.min(1.1, Math.max(-.1, fy_)));
    emit(x, y, 1, { shape: 'stars', colors: [PACK_GLOW, '#FFFFFF', '#FFFFFF', PACK_GLOW], speed: .25, size: [4, 6 + LV * 2], life: [40, 70], grav: -.008 });
  }, every);
}

async function open() {
  const id = run; state = 'opening'; openBtn.hidden = true; say('');
  sfx.tear();
  tear.detach(); light.burst(260 * T());
  // lascas na ponta final + faíscas do pacote ao longo da linha
  const [tx, ty] = tear.tip;
  emit(tx, ty, 26, { shape: 'chip', colors: CHIPS, speed: 4.5, dir: side > 0 ? -Math.PI / 4 : -Math.PI * 3 / 4, spread: 2.2, up: 2, size: [3, 8], life: [40, 80], grav: .24 });
  emit(.5, TEAR_PY, 30, { speed: 5, up: 2, size: [2, 6] });
  // a tira sobe com o puxão, gira e cai com peso para o lado do arraste
  strip.style.transformOrigin = `${side > 0 ? 60 : 40}% 24%`;
  play(strip, [
    { transform: 'translate(0, 0) rotate(0deg)', easing: 'cubic-bezier(.15,.7,.35,1)' },
    { transform: `translate(${side * 9}%, -9%) rotate(${side * 11}deg)`, offset: .3, easing: 'cubic-bezier(.55,0,.9,.55)' },
    { transform: `translate(${side * 30}%, 58%) rotate(${side * 52}deg)`, opacity: 1, offset: .85 },
    { transform: `translate(${side * 34}%, 70%) rotate(${side * 58}deg)`, opacity: 0 },
  ], 980, { easing: 'linear' });
  play(pack, [{ transform: 'translateY(0)' }, { transform: 'translateY(2.5%)' }, { transform: 'translateY(0)' }], 360, { fill: 'none' });
  try {
    await emerge(id);
  } catch { return; }                       // animação cancelada por "Abrir novamente"
  if (!alive(id)) return;
  // carta virada, esperando o toque
  state = 'ready'; card.classList.add('ready'); idleGlow(true); guia(2);
  card.setAttribute('tabindex', '0'); card.setAttribute('role', 'button'); card.setAttribute('aria-label', 'Carta virada para baixo. Toque para revelar.');
  if (turbo) return reveal();
  // segure para virar: a barrinha enche, a carta treme, a tela escurece e a aura sobe nível por nível
  NV = nivelCarta();
  aura(cw, NV);
  if (!barHost) { barHost = document.createElement('div'); barHost.className = 'rx-barra-host'; flipBtn.before(barHost); }
  segura = segurar(card, { nv: NV, treme: cw, auraHost: cw, barraEm: barHost, podeSom: () => soundOn,
    escurecer: v => { dim.style.opacity = String(v); }, aoTerminar: () => reveal(true) });
  say('Segure a carta para virar.'); flipBtn.hidden = false;
}
// raridade da carta (0 Comum … 5 Lendário): a faixa em que a carta comprada caiu; sem compra, a do pacote
let NV = 0, segura = null, barHost = null;
const nivelCarta = () => (pokemon?.c?.compra ? nivelDe(pokemon.c.compra.faixa) : Math.min(5, TIER));

async function reveal(segurou) {
  if (state !== 'ready') return;
  const id = run; state = 'revealing'; flipBtn.hidden = true; say(''); card.classList.remove('ready'); hoverOff(); idleGlow(false);
  if (segura && !segura.feito) segura.destroy();
  segura = null;
  card.removeAttribute('tabindex'); card.setAttribute('role', 'img'); card.setAttribute('aria-label', `${C.title}, raridade ${rarityLabel}`);
  try {
    // carga antes de virar (Raro para cima): a carta treme, a aura cresce, a luz é sugada para ela e a tela escurece
    if (segurou) await silencio(NV);                  // Mítico e Lendário: um instante de silêncio antes de virar
    if (FXR.charge && !turbo && !segurou) {
      sfx.charge(FXR.charge / 1000 * T(), PAL.tier);
      if (FXR.dim) play(dim, [{ opacity: 0 }, { opacity: FXR.dim }], FXR.charge, { easing: 'ease-in' });
      cw.style.setProperty('--cglow', PAL.glow); cw.classList.add('aura');
      const pull = setInterval(() => {
        if (!alive(id)) return clearInterval(pull);
        const [cx, cy] = onCard(.5, .5);
        for (let i = 0; i < PAL.tier; i++) {
          const a = Math.random() * Math.PI * 2, r = .35 + Math.random() * .25;
          emit(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 1, { colors: revealColors, dir: a + Math.PI, spread: .15, speed: 3.2, size: [2, 5], life: [16, 26], grav: 0 });
        }
      }, 40);
      const k = 1 + PAL.tier * .5;
      await play(card, [{ translate: '0 0' }, { translate: `${-k}px ${k * .5}px` }, { translate: `${k}px ${-k * .5}px` }, { translate: `${-k * .5}px ${-k}px` }, { translate: '0 0' }],
        FXR.charge, { fill: 'none', iterations: 1, easing: 'linear' }).finally(() => clearInterval(pull));
      if (!alive(id)) return;
    }
    sfx.flip();
    const flip = play(card, [{ transform: 'rotateY(180deg) scale(1)' }, { transform: 'rotateY(90deg) scale(1.12)', offset: .5 },
      { transform: 'rotateY(0deg) scale(1)' }], 900, { easing: 'cubic-bezier(.45,0,.2,1)' });
    await wait(430); if (!alive(id)) return;
    tiraAura(cw);
    if (segurou) { play(dim, [{ opacity: dim.style.opacity || 0 }, { opacity: 0 }], 600); dim.style.opacity = '0'; }
    festa(cw, NV, { placa: false, sacode: stage.closest('.scene') });
    sfx.reveal(TIER);
    flash.style.setProperty('--glow', PAL.glow);
    // um único flash suave (sem piscar), mais longo nas raridades altas — seguro para quem é sensível a luz
    play(flash, [{ opacity: 0 }, { opacity: reduced ? FXR.flash * .5 : FXR.flash, offset: .3 }, { opacity: 0 }], 1000 + PAL.tier * 150, { easing: 'ease-out' });
    emit(.5, .5, FXR.parts, { speed: 6 + TIER * 1.2, size: [2, 7 + TIER], life: [50, 100 + TIER * 15], grav: .05, colors: revealColors });
    if (PAL.tier >= 3) emit(.5, .5, FXR.parts / 3, { shape: 'chip', speed: 8 + TIER, size: [3, 8], life: [60, 110], grav: .12, colors: revealColors });
    if (PAL.tier >= 2) for (let i = 0; i < FXR.rings; i++) fx.ring(.5, .5, { color: i % 2 ? '#FFFFFF' : PAL.glow, r0: 10, r1: stage.getBoundingClientRect().width * (.6 + i * .35), life: 30 + i * 8, flat: .9, block: 3 });
    rays.style.setProperty('--ray', PAL.glow); rays.style.setProperty('--ray-a', `${FXR.ray}%`);
    rays.style.setProperty('--ray-spin', '48s'); rays.classList.toggle('double', PAL.tier >= 3);   // giro lento e igual para todos
    rays.classList.add('on');
    play(rays, [{ opacity: 0, scale: .3 }, { opacity: 1, scale: .75 + TIER * .08 }], 1100);
    cw.style.setProperty('--cglow', PAL.glow); if (PAL.tier >= 2) cw.classList.add('aura');
    cw.style.setProperty('--aura-t', '2.8s');                 // pulso lento
    await flip;
    anims.find(a => a.effect.target === card)?.cancel();
    card.classList.add('revealed');
    // faixa da raridade atravessa a tela; no celular fica logo abaixo da carta, sem tapar o texto dela
    if (innerWidth < 640) {
      const r = cw.getBoundingClientRect(), h = banner.el.offsetHeight;
      document.documentElement.style.setProperty('--vfx-fita-top', `${Math.round(Math.max(0, Math.min(r.bottom + 12, innerHeight - h - 8)))}px`);
    }
    sfx.banner();
    if (FXR.rain) rain(id, FXR.rain);
    await banner.run({ play, wait, hold: turbo ? 900 : 1200 + TIER * 150,
      onIn: () => emit(.5, .95, 22 + TIER * 2, { speed: 6, up: 2, size: [2, 6], colors: revealColors }) });
  } catch { return; }
  if (!alive(id)) return;
  if (FXR.dim) play(dim, [{ opacity: FXR.dim }, { opacity: 0 }], 600);
  // resultado
  showingPack = false; title.removeAttribute('aria-label'); title.textContent = C.title; fitTitle(); meta.hidden = false;
  play(meta, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], 400);
  if (pokemon?.c?.compra) contaValor($('price'), pokemon.c.compra.valor, NV);   // valor sobe rolando
  done.hidden = false; state = 'revealed'; sparkle();
  $('again').focus({ preventScroll: true });
  if (COMPRA) mostraDecisao();
}
let sparkTimer, rainTimer;
function sparkle() { clearInterval(sparkTimer); if (reduced) return;
  sparkTimer = setInterval(() => state === 'revealed' && emit(.15 + Math.random() * .7, .15 + Math.random() * .7, 1 + (TIER >= 3),
    { speed: .6 + TIER * .1, grav: -.01, size: [3, 7 + TIER], life: [40, 70], colors: revealColors }), FXR.spark); }
// chuva de brilhos (Épico: arco-íris; Mítico: ouro + estrelas e lascas), caindo de cima por ~1,5 s
function rain(id, n) {
  clearInterval(rainTimer); if (reduced) n = Math.ceil(n / 3);
  let left = n;
  rainTimer = setInterval(() => {
    if (!alive(id) || left-- <= 0) return clearInterval(rainTimer);
    const x = .05 + Math.random() * .9;
    emit(x, -.15, 1, { colors: revealColors, dir: Math.PI / 2, spread: .3, speed: 2 + Math.random() * 2, size: [3, 7], life: [70, 110], grav: .06 });
    if (TIER >= 4) emit(x, -.15, 1, { shape: 'chip', colors: [PAL.glow, PAL.band[0], '#FFFFFF'], dir: Math.PI / 2, spread: .4, speed: 2.5, size: [4, 8], life: [70, 110], grav: .1 });
  }, 1500 / n);
}

function reset() {
  run++; segura?.destroy(); segura = null; tiraAura(cw); dim.style.opacity = '0'; hoverOff(); idleGlow(false); cw.classList.remove('glow', 'aura'); clearInterval(rainTimer);
  cw.style.removeProperty('--cglow'); rays.classList.remove('double');
  anims.forEach(a => a.cancel()); anims = []; clearInterval(sparkTimer); fx.clear();
  card.classList.remove('revealed', 'live', 'ready'); card.removeAttribute('tabindex'); card.setAttribute('role', 'img');
  card.setAttribute('aria-label', 'Carta virada para baixo'); rays.classList.remove('on');
  banner.hide();
  cw.style.zIndex = ''; pack.style.transform = ''; p = 0; side = 1; pack.style.setProperty('--p', 0); tear.reset(); light.reset();
  pack.classList.add('idle'); state = 'idle';
  packTitle(); meta.hidden = true; done.hidden = true; flipBtn.hidden = true; openBtn.hidden = false;
  say(HINT); armaPegar(); pack.focus({ preventScroll: true });
  if (nextPokemon) { pokemon = nextPokemon; nextPokemon = null; applyCard(pokemon); queueNext(); }
}

/* ---------- entrada */
// iPhone/Android: arrastar não libera o som da página, só um toque. Com o som ligado e o áudio ainda
// travado, o primeiro gesto é tocar no pacote para "pegar" (ele dá um pulinho com som); aí arrasta para rasgar.
const PEGAR = 'Toque no pacote para pegar.';
let pegar = false;
const travado = () => { try { return soundOn && audioCtx().state !== 'running'; } catch { return false; } };
function armaPegar() { pegar = travado(); pack.classList.toggle('pegar', pegar); if (pegar) say(PEGAR); }
function pega() {
  pegar = false; pack.classList.remove('pegar'); sfx.unlock(); sfx.whoosh(); say(HINT);
  if (!reduced) play(pack, [{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }], 360, { easing: 'steps(6, end)', fill: 'none' }).catch(() => {});
}
function cutuca() {
  say(PEGAR);
  if (!reduced) play(pack, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], 240, { easing: 'steps(4, end)', fill: 'none' }).catch(() => {});
}
const backToIdle = () => { pack.classList.add('idle'); state = 'idle'; openBtn.hidden = false; say(HINT); };
bindTearGesture(pack, stage, {
  canStart: () => state === 'idle',
  onDown: () => sfx.unlock(),
  onBegin: ({ x, dir }) => { if (pegar) return; side = x < .4 ? 1 : x > .6 ? -1 : dir; state = 'tearing'; pack.classList.remove('idle'); pack.classList.add('dragging'); pack.style.transform = ''; say(''); openBtn.hidden = true; },
  onProgress: v => { if (!pegar) setP(v); },
  onRelease: async () => { if (pegar) return cutuca(); pack.classList.remove('dragging'); const id = run;
    if (p > .5) { await tween(1, 250); if (alive(id)) open(); } else { await tween(0, 300); if (alive(id)) backToIdle(); } },
  onCancel: () => { if (pegar) return; pack.classList.remove('dragging'); const id = run; tween(0, 200).then(() => alive(id) && backToIdle()); },
  onTap: () => (pegar ? pega() : autoTear()),
  onHover: (x, y) => { pack.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`; },
  onLeave: () => { if (state === 'idle') pack.style.transform = ''; },
});
openBtn.onclick = autoTear;
armaPegar();
flipBtn.onclick = () => (segura ? segura.auto() : reveal());
$('again').onclick = reset;
card.addEventListener('click', () => state === 'ready' ? (segura ? null : reveal()) : state === 'revealed' && openZoom());
card.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && state === 'ready' && !segura) { e.preventDefault(); reveal(); } });

function tilt(el, e, box) {
  const r = box.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  el.classList.add('live');
  el.style.setProperty('--ry', `${(x - .5) * 26}deg`); el.style.setProperty('--rx', `${(.5 - y) * 22}deg`);
  el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
}
const untilt = el => { el.classList.remove('live'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };

/* ---------- hover na carta (virada ou revelada): inclina, levanta, brilha e solta brilhinhos */
let hovering = false, glintTimer = 0;
function overCard(e) {                       // área da carta com uma folga de 6%
  const r = cw.getBoundingClientRect(), m = r.width * .06;
  return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m;
}
function hoverOn() {
  if (hovering) return; hovering = true; cw.classList.add('hover');
  if (reduced) return;
  const [x, y] = onCard(.5, .5);
  emit(x, y, 8, { colors: TRAIL, speed: 1.6, size: [2, 5], life: [24, 44], grav: -.02 });
  clearInterval(glintTimer);
  glintTimer = setInterval(() => {            // brilhinhos nas bordas enquanto o mouse está em cima
    const edge = Math.random() < .5, fx = edge ? Math.round(Math.random()) : Math.random(), fy = edge ? Math.random() : Math.round(Math.random());
    const [gx, gy] = onCard(fx, fy);
    emit(gx, gy, 1, { colors: TRAIL, speed: .5, size: [3, 6], life: [26, 44], grav: -.015 });
  }, Math.max(60, 190 - TIER * 30));
}
function hoverOff() {
  if (!hovering) return; hovering = false; cw.classList.remove('hover'); clearInterval(glintTimer);
  untilt(card); card.style.removeProperty('--hx'); card.style.removeProperty('--hy');
}
stage.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || (state !== 'revealed' && state !== 'ready') || !overCard(e)) return hoverOff();
  hoverOn();
  if (state === 'revealed') tilt(card, e, cw);
  else {                                      // carta virada: inclina pelo verso
    const r = cw.getBoundingClientRect();
    card.style.setProperty('--hx', `${((e.clientX - r.left) / r.width - .5) * 22}deg`);
    card.style.setProperty('--hy', `${(.5 - (e.clientY - r.top) / r.height) * 18}deg`);
  }
});
stage.addEventListener('pointerleave', hoverOff);

/* ---------- zoom */
const zoom = $('zoom'), zcard = $('zcard'), zc = $('zCanvas');

/* ---------- carta da vez (Pokémon do site ou Rasguinho) */
async function preparePokemon(avoid) {
  if (COMPRA) {
    const it = COMPRA[++compraIdx]; if (!it) return null;
    const c = { name: it.nome, price: brlC(it.valor), compra: { ...it, i: compraIdx } };
    const src = it.imagem ? `${it.imagem}${it.imagem.includes('?') ? '&' : '?'}w=640` : '';
    return { c, img: src ? await loadImage(src).catch(() => null) : null };
  }
  const c = pickPokemon(PACK.rarity, avoid);
  try { return { c, img: await loadPokemon(c) }; }
  catch (e) { console.warn('[abertura]', e.message, '— usando a carta Rasguinho.'); return null; }
}
function applyCard(pk) {
  if (pk) { C = { ...BASE, name: pk.c.name.toUpperCase(), title: pk.c.name, price: pk.c.price }; pk.img ? renderPokemon(cFront, pk.img) : renderFront(cFront, icon, C); }
  else { C = BASE; renderFront(cFront, icon, C); }
  $('price').textContent = C.price; $('zcap').textContent = C.title;
  // carta comprada: a raridade é a da faixa em que ela caiu (a da fita e a da plaquinha)
  const r = pk?.c.compra && FAIXA[pk.c.compra.faixa];
  if (r) { rarityLabel = r.label; $('rar').textContent = r.label; banner.set(r.label, C.title, paletteOf({ rarity: r.key })); return copyZoom(); }
  banner.set(C.rarity, C.title, PAL);
  copyZoom();
}
function copyZoom() { zc.width = cFront.width; zc.height = cFront.height; zc.getContext('2d').drawImage(cFront, 0, 0); }
// faixas de valor do site → raridade da abertura (cor da fita e nome)
const FAIXA = { common: { key: 'COMUM' }, uncommon: { key: 'INCOMUM' }, rare: { key: 'RARO' }, epic: { key: 'ÉPICO' },
  mythic: { key: 'MÍTICO' }, legendary: { key: 'MÍTICO', label: 'Lendário' } };
for (const f of Object.values(FAIXA)) f.label ||= RARITY[f.key]?.label || f.key;
applyCard(pokemon);
// já deixa a próxima carta baixada para o "Abrir novamente" trocar na hora
const queueNext = () => { if (USE_POKEMON) preparePokemon(pokemon?.c).then(n => { nextPokemon = n; }); };
queueNext();
function openZoom() { zoom.showModal(); sfx.blip(); }
zoom.addEventListener('click', () => zoom.close());
zoom.addEventListener('pointermove', e => tilt(zcard, e, zcard));
zoom.addEventListener('close', () => untilt(zcard));

// Ganchos para teste e para outras páginas.
window.__open = { autoTear, reveal, reset, openZoom, open, setTear(v, s = 1) { side = s; setP(v); }, get side() { return side; }, pack: PACK, palette: PAL, get state() { return state; },
  get turbo() { return turbo; }, get sound() { return soundOn; }, get card() { return C.title; } };

/* ---------- compra: vender ou guardar a carta que saiu (conta de teste da prévia, localStorage) */
function brlC(v) { return (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
const vendidas = new Set();
let decide, rowNav, vender, guardar, casa, verPasta, guiaEl;
// passos da abertura guiada, numa plaquinha acima da dica
const PASSOS = [null, ['Passo 1 de 3', 'Rasgue o pacote'], ['Passo 2 de 3', 'Vire a carta'], ['Passo 3 de 3', 'Escolha o que fazer'], ['Pronto!', 'Agora você já sabe abrir um pacote']];
function guia(n) {
  if (!GUIA) return;
  if (!guiaEl) { guiaEl = document.createElement('p'); guiaEl.className = 'rx-guia'; guiaEl.setAttribute('aria-live', 'polite'); $('hint').before(guiaEl); }
  const [a, b] = PASSOS[n]; guiaEl.innerHTML = `<b>${a}</b><span>${b}</span>`; guiaEl.dataset.n = n;
  guiaEl.style.animation = 'none'; void guiaEl.offsetWidth; guiaEl.style.animation = '';
}
if (COMPRA) {
  document.querySelector('.ttl .demo').textContent = 'SUA ABERTURA';
  const row = rowNav = done.querySelector('.row');
  decide = row.cloneNode(false);
  vender = Object.assign(document.createElement('button'), { className: 'torn wide', type: 'button' });
  guardar = Object.assign(document.createElement('button'), { className: 'torn alt wide', type: 'button', textContent: 'Guardar' });
  casa = Object.assign(document.createElement('button'), { className: 'torn alt wide', type: 'button', textContent: 'Pedir envio' });
  decide.classList.add('rx-dec'); decide.append(vender, guardar, casa); row.before(decide);
  casa.onclick = () => decideCarta('shipping');
  guia(1);
  verPasta = Object.assign($('back2').cloneNode(), { textContent: 'Ver meu Inventário' });
  verPasta.removeAttribute('id'); verPasta.href = $('back2').getAttribute('href').replace(/[^/?]*(\?.*)?$/, 'pasta.html');
  $('back2').before(verPasta);
  $('back2').textContent = 'Voltar ao pacote';
  vender.onclick = () => decideCarta('sold');
  guardar.onclick = () => decideCarta('kept');
}
function mostraDecisao() {
  const it = pokemon?.c?.compra; if (!it) return;
  // XP da compra (enhance/estatico.js guarda quanto foi pago): sobe um "+N XP" na primeira carta
  try {
    const xp = Number(sessionStorage.getItem('rx-xp')) || 0;
    if (xp > 0) {
      sessionStorage.removeItem('rx-xp');
      const t = document.createElement('span'); t.className = 'rx-xpup'; t.setAttribute('aria-hidden', 'true');
      t.textContent = `+${xp.toLocaleString('pt-BR')} XP`; meta.append(t); setTimeout(() => t.remove(), 2200);
    }
  } catch {}
  guia(3);
  done.querySelector('.note').textContent = GUIA ? 'Vender põe o valor no seu saldo. Guardar deixa no Inventário. Pedir envio manda a carta física para sua casa.'
    : COMPRA.length > 1 ? `Carta ${it.i + 1} de ${COMPRA.length}. Venda agora, guarde no seu Inventário ou receba em casa.` : 'Venda agora, guarde no seu Inventário ou receba em casa.';
  vender.textContent = `Vender por ${brlC(it.valor)}`;
  decide.hidden = false; rowNav.hidden = true;
  vender.focus({ preventScroll: true });
}
function decideCarta(decisao) {
  const it = pokemon?.c?.compra; if (!it) return;
  try {
    const conta = JSON.parse(localStorage.getItem('rx-conta-teste') || 'null');
    const x = conta?.pasta?.find(c => c.id === it.id);
    if (x && (x.decision === 'pending' || x.decision === 'kept')) {
      x.decision = decisao;
      if (decisao === 'sold') { x.soldAmountMinor = x.quote?.amountMinor ?? it.valor; conta.saldo = (conta.saldo || 0) + x.soldAmountMinor; }
      localStorage.setItem('rx-conta-teste', JSON.stringify(conta));
    }
  } catch {}
  if (decisao === 'sold') vendidas.add(it.id);
  // aviso ao voltar para o pacote: só as cartas que ficaram na Pasta
  try {
    const ficou = COMPRA.filter(c => !vendidas.has(c.id)).map(c => c.nome);
    ficou.length ? sessionStorage.setItem('rx-tirou', JSON.stringify(ficou)) : sessionStorage.removeItem('rx-tirou');
  } catch {}
  const resta = COMPRA.length - it.i - 1;
  done.querySelector('.note').textContent = decisao === 'sold' ? `Vendida por ${brlC(it.valor)}. O valor entrou no seu saldo.`
    : decisao === 'shipping' ? 'Pedido de envio feito. Acompanhe no seu Inventário.' : 'Guardada no seu Inventário.';
  guia(4);
  decide.hidden = true;
  rowNav.hidden = false;
  $('again').hidden = !resta; verPasta.hidden = !!resta;
  if (resta) { $('again').textContent = `Abrir a próxima (${it.i + 2} de ${COMPRA.length})`; $('again').focus({ preventScroll: true }); }
  else { sessionStorage.removeItem('rx-abrindo'); verPasta.focus({ preventScroll: true }); }
}
