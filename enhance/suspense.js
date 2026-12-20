// Rasgou · suspense na hora de virar a carta (abertura de 1 pacote e de vários)
//
//  aura(host, nv)        aura pixel no verso, pela raridade (0 Comum … 5 Lendário)
//  segurar(alvo, opts)   segure para virar: barrinha enche, carta treme cada vez mais, a tela escurece e a
//                        cor da aura sobe nível por nível até a raridade real (às vezes para e ainda sobe um)
//  contaValor(el, v, nv) o valor sobe rolando de R$ 0,00 até o real, desacelerando no fim
//  festa(host, nv, opts) chuva de pixels na cor da raridade, placa do nível e tremor curto (Mítico e Lendário)
//
// Pixel: degraus, cor chapada, sem desfoque. Sem piscar rápido (no máximo ~3 trocas de cor por segundo)
// e sem giro. Com "reduzir movimento": nada treme e o valor aparece direto; ficam as cores e o texto.

export const NIVEIS = [
  { nome: 'Comum', cor: '#B9C3DE' }, { nome: 'Incomum', cor: '#50C878' }, { nome: 'Raro', cor: '#4D78FF' },
  { nome: 'Épico', cor: '#B78CFF' }, { nome: 'Mítico', cor: '#FFD25A' }, { nome: 'Lendário', cor: '#F060C0' },
];
const FAIXAS = { common: 0, uncommon: 1, rare: 2, epic: 3, mythic: 4, legendary: 5 };
export const nivelDe = faixa => FAIXAS[faixa] ?? 0;
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = v => (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* ---------- som: tique de cada degrau e batida de coração (WebAudio, sem arquivo) */
let actx;
const ac = () => { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; };
function bip(freq, dur, { type = 'square', gain = .05, f2 } = {}) {
  try {
    const a = ac(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
  } catch {}
}
const vibra = ms => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch {} };

/* ---------- aura no verso */
export function aura(host, nv) {
  let el = host.querySelector(':scope > .rx-aura');
  if (!el) { el = document.createElement('i'); el.className = 'rx-aura'; el.setAttribute('aria-hidden', 'true'); host.prepend(el); }
  el.dataset.nv = nv; el.style.setProperty('--rx-cor', NIVEIS[nv].cor);
  return el;
}
export const tiraAura = host => host.querySelector(':scope > .rx-aura')?.remove();

/* ---------- escurecer a tela (uma camada só para a página) */
let veu;
function escurece(v) {
  if (!veu) { veu = document.createElement('div'); veu.className = 'rx-veu'; veu.setAttribute('aria-hidden', 'true'); document.body.append(veu); }
  veu.style.opacity = String(v);
}

/* ---------- segurar para virar
   opts: nv, treme (elemento que treme), auraHost (onde a cor sobe), barraEm (onde fica a barrinha),
         escurecer(v) (troca a camada escura padrão), podeSom(), aoTerminar(), texto */
export function segurar(alvo, opts) {
  const { nv, treme = alvo, auraHost = alvo, barraEm = alvo, podeSom = () => true, aoTerminar } = opts;
  const escuro = opts.escurecer || escurece;
  const dur = parado() ? 450 : 700 + nv * 220;               // Comum ~0,7 s … Lendário ~1,8 s
  // degraus da subida: um por nível até o real; às vezes (Raro+) o penúltimo segura mais, e ainda sobe
  const pesos = Array.from({ length: nv + 1 }, (_, i) => (nv >= 2 && i === nv - 1 && Math.random() < .5 ? 2.2 : 1));
  const soma = pesos.reduce((a, b) => a + b, 0);
  const marcos = pesos.reduce((m, p, i) => (m.push((i ? m[i - 1] : 0) + p / soma), m), []);   // fim de cada degrau (0..1)

  const barra = document.createElement('span');
  barra.className = 'rx-segura'; barra.setAttribute('aria-hidden', 'true');
  barra.innerHTML = `<i></i><b>${opts.texto || 'Segure para virar'}</b>`;
  barraEm.append(barra);
  alvo.classList.add('rx-seguravel');

  let t = 0, raf = 0, ini = 0, base = 0, segurando = false, fim = false, degrau = -1, batida = 0, auto = null;
  const a = auraHost.querySelector(':scope > .rx-aura') || aura(auraHost, nv);

  function pinta() {
    barra.style.setProperty('--t', t);
    treme.style.setProperty('--rx-k', parado() ? 0 : (t * (2 + nv * .9)).toFixed(2));
    escuro(t * (.35 + nv * .06));
    const d = Math.max(0, marcos.findIndex(m => t <= m + 1e-6));
    const k = t > 0 ? (d < 0 ? nv : d) : -1;
    if (k !== degrau) {
      degrau = k;
      if (k >= 0) {
        a.dataset.sobe = k; a.style.setProperty('--rx-cor', NIVEIS[k].cor); a.style.setProperty('--rx-ring', `${3 + k}px`);
        if (podeSom()) bip(330 * 2 ** (k / 3), .07, { gain: .045 });
        vibra(8);
      } else { delete a.dataset.sobe; a.style.setProperty('--rx-cor', NIVEIS[nv].cor); a.style.removeProperty('--rx-ring'); }
    }
  }
  function quadro(agora) {
    raf = 0;
    const alvoT = auto ? Math.min(1, (agora - ini) / auto) : segurando ? Math.min(1, base + (agora - ini) / dur) : Math.max(0, base - (agora - ini) / 180);
    t = alvoT; pinta();
    // batida de coração, cada vez mais rápida
    if ((segurando || auto) && podeSom() && agora - batida > 620 - t * 400) { batida = agora; bip(70, .14, { type: 'sine', gain: .22, f2: 45 }); }
    if (t >= 1 && (segurando || auto)) return termina();
    if (segurando || auto || t > 0) raf = requestAnimationFrame(quadro);
    else limpa();
  }
  function comeca() {
    if (fim || segurando) return;
    segurando = true; base = t; ini = performance.now();
    alvo.classList.add('rx-segurando'); treme.classList.add('rx-treme');
    if (!raf) raf = requestAnimationFrame(quadro);
  }
  function solta() {
    if (fim || !segurando || auto) return;
    segurando = false; base = t; ini = performance.now();
    treme.classList.remove('rx-treme');
    if (t < .15) { barra.classList.remove('cutuca'); void barra.offsetWidth; barra.classList.add('cutuca'); }   // tocou rápido: "segure"
    if (!raf) raf = requestAnimationFrame(quadro);
  }
  function limpa() { alvo.classList.remove('rx-segurando'); treme.classList.remove('rx-treme'); treme.style.removeProperty('--rx-k'); }
  let resolveAuto;
  function termina() {
    fim = true; segurando = false; auto = null; cancelAnimationFrame(raf); raf = 0;
    limpa(); barra.remove(); alvo.classList.remove('rx-seguravel');
    off();
    resolveAuto?.();
    aoTerminar?.();
  }
  // o primeiro som precisa nascer dentro do toque (iPhone): um bip mudo libera o áudio
  const down = e => { if (e.button) return; if (podeSom()) bip(440, .01, { gain: .0001 }); comeca(); };
  const up = () => solta();
  const tecla = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); comeca(); } };
  const teclaUp = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); solta(); } };
  const menu = e => e.preventDefault();
  alvo.addEventListener('pointerdown', down);
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) alvo.addEventListener(ev, up);
  alvo.addEventListener('keydown', tecla); alvo.addEventListener('keyup', teclaUp);
  alvo.addEventListener('contextmenu', menu);
  function off() {
    alvo.removeEventListener('pointerdown', down);
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) alvo.removeEventListener(ev, up);
    alvo.removeEventListener('keydown', tecla); alvo.removeEventListener('keyup', teclaUp); alvo.removeEventListener('contextmenu', menu);
  }
  return {
    // vira sozinha ("Virar todas", "Virar carta"): a mesma subida, um pouco mais rápida
    auto(fator = .65) {
      if (fim) return Promise.resolve();
      return new Promise(r => {
        resolveAuto = r; auto = Math.max(300, dur * fator); ini = performance.now() - t * auto;
        treme.classList.add('rx-treme'); alvo.classList.add('rx-segurando');
        if (!raf) raf = requestAnimationFrame(quadro);
      });
    },
    destroy() { fim = true; cancelAnimationFrame(raf); off(); limpa(); barra.remove(); alvo.classList.remove('rx-seguravel'); escuro(0); },
    get feito() { return fim; },
  };
}
export const clareia = () => escurece(0);

/* ---------- valor rolando, desacelerando no fim */
export function contaValor(el, valor, nv = 0) {
  if (!el) return Promise.resolve();
  if (parado()) { el.textContent = brl(valor); return Promise.resolve(); }
  const dur = 500 + nv * 180, t0 = performance.now();
  return new Promise(r => {
    const passo = agora => {
      const x = Math.min(1, (agora - t0) / dur), e = 1 - (1 - x) ** 4;
      el.textContent = brl(Math.round(valor * e));
      x < 1 ? requestAnimationFrame(passo) : r();
    };
    requestAnimationFrame(passo);
  });
}

/* ---------- festa da revelação */
export function festa(host, nv, { sacode, placa = nv >= 2 } = {}) {
  const r = host.getBoundingClientRect(), cor = NIVEIS[nv].cor;
  const n = [0, 6, 14, 22, 32, 44][nv];
  if (n) {
    const camada = document.createElement('div'); camada.className = 'rx-festa'; camada.setAttribute('aria-hidden', 'true');
    camada.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'), ang = Math.random() * Math.PI * 2, dist = (.55 + Math.random() * .6) * Math.max(r.width, 90);
      p.style.cssText = `--dx:${Math.round(Math.cos(ang) * dist)}px;--dy:${Math.round(Math.sin(ang) * dist * .9 - 20)}px;` +
        `--s:${2 + Math.round(Math.random() * (2 + nv))}px;background:${i % 3 ? cor : '#fff'};animation-delay:${Math.round(Math.random() * 120)}ms`;
      camada.append(p);
    }
    document.body.append(camada); setTimeout(() => camada.remove(), 1400);
  }
  if (placa) {
    const pl = document.createElement('span'); pl.className = 'rx-placa'; pl.dataset.nv = nv; pl.textContent = `${NIVEIS[nv].nome}!`;
    pl.style.setProperty('--rx-cor', cor); host.append(pl); setTimeout(() => pl.remove(), 1800);
  }
  if (sacode && nv >= 4 && !parado()) { sacode.classList.remove('rx-sacode'); void sacode.offsetWidth; sacode.classList.add('rx-sacode'); setTimeout(() => sacode.classList.remove('rx-sacode'), 450); }
}

// pausa de silêncio antes de virar (Mítico e Lendário)
export const silencio = nv => new Promise(r => setTimeout(r, nv >= 4 && !parado() ? 480 : 0));
