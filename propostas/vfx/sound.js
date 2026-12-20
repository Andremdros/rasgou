// Rasgou VFX — sons sintetizados com WebAudio (sem arquivos de áudio).
// `isOn` é uma função para o botão Som valer na hora, sem recriar nada.

// Um só AudioContext para a página toda (o iPhone limita quantos podem existir).
let compartilhado;
const ligados = new Set();          // o "isOn" de cada createSound: só destrava se o som estiver ligado
export function audioCtx() {
  compartilhado ||= new (window.AudioContext || window.webkitAudioContext)();
  if (compartilhado.state !== 'running') compartilhado.resume?.().catch?.(() => {});
  return compartilhado;
}
// iPhone: o áudio só é liberado num gesto que solta a tela (touchend, pointerup, click, tecla),
// não no toque que encosta. E som de página segue a chave de silencioso, a não ser que a sessão
// de áudio seja de "reprodução" (Safari 16.4+).
const GESTOS = ['touchend', 'pointerup', 'click', 'keydown'];
function destrava() {
  if (![...ligados].some(f => { try { return f(); } catch { return false; } })) return;
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {}
  const a = audioCtx();
  try { const src = a.createBufferSource(); src.buffer = a.createBuffer(1, 1, 22050); src.connect(a.destination); src.start(0); } catch {}
}
if (typeof document !== 'undefined') GESTOS.forEach(t => document.addEventListener(t, destrava, { capture: true, passive: true }));

// ?diag=1 (ou rx-diag na sessão): mostra na tela o estado do áudio e os gestos, para testar no iPhone
(() => {
  if (typeof document === 'undefined') return;
  let on = false;
  try { const q = new URLSearchParams(location.search).get('diag'); if (q) sessionStorage.setItem('rx-diag', q); on = sessionStorage.getItem('rx-diag') === '1'; } catch {}
  if (!on) return;
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99999;margin:0;padding:6px 8px;max-width:70vw;background:#000c;color:#3BF0A0;font:11px/1.35 ui-monospace,monospace;pointer-events:none;white-space:pre-wrap';
  const log = [];
  const add = t => { log.unshift(`${(performance.now() / 1000).toFixed(1)} ${t}`); log.length = Math.min(log.length, 8); };
  GESTOS.concat('touchstart', 'pointerdown').forEach(t => document.addEventListener(t, e => add(`${t}${e.pointerType ? ':' + e.pointerType : ''} ativo=${navigator.userActivation?.isActive}`), { capture: true, passive: true }));
  const tick = () => {
    box.textContent = `audio=${compartilhado?.state || 'nenhum'} sessao=${navigator.audioSession?.type ?? '-'} t=${compartilhado?.currentTime?.toFixed(1) ?? '-'}\n` + log.join('\n');
    requestAnimationFrame(tick);
  };
  const poe = () => { if (!box.isConnected && document.body) { document.body.append(box); tick(); } };
  poe(); addEventListener('DOMContentLoaded', poe);
})();

export function createSound(isOn = () => true) {
  ligados.add(isOn);
  const ac = audioCtx;

  function noise(dur, { f0 = 800, f1 = 3000, q = 1, type = 'bandpass', gain = .4, delay = 0 } = {}) {
    if (!isOn()) return;
    const a = ac(), t = a.currentTime + delay, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sqrt(1 - i / n) * (Math.random() < .3 ? 1 : .45);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = a.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    src.connect(f).connect(g).connect(a.destination); src.start(t);
  }

  // Tom que escorrega de uma nota para outra (o "fwip" / "power-up" dos jogos 8-bit).
  function sweep(fA, fB, dur, { type = 'square', gain = .05, delay = 0 } = {}) {
    if (!isOn()) return;
    const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(fA, t); o.frequency.exponentialRampToValueAtTime(fB, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }

  // Estalos de fibra: ruído em rajadas curtas (o "rrrip" do papel), passando por um filtro que sobe.
  function crackle(dur, { f0 = 1500, f1 = 4500, gain = .4, rate = 300 } = {}) {
    if (!isOn()) return;
    const a = ac(), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    let amp = 0; const decay = Math.exp(-1 / (a.sampleRate * .004)), chance = rate / a.sampleRate;
    for (let i = 0; i < n; i++) {
      if (Math.random() < chance) amp = .45 + Math.random() * .55;
      amp *= decay; d[i] = (Math.random() * 2 - 1) * (amp + .06) * Math.min(1, (n - i) / (n * .25));
    }
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8;
    f.frequency.setValueAtTime(f0, a.currentTime); f.frequency.exponentialRampToValueAtTime(f1, a.currentTime + dur);
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination); src.start();
  }

  function tones(freqs, { step = .07, len = 1.1, type = 'triangle', gain = .16, delay = 0 } = {}) {
    if (!isOn()) return;
    const a = ac(), t = a.currentTime + delay;
    freqs.forEach((fr, i) => {
      const o = a.createOscillator(), g = a.createGain(), t0 = t + i * step;
      o.type = type; o.frequency.value = fr; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + .012);
      g.gain.exponentialRampToValueAtTime(.001, t0 + len); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + len + .05);
    });
  }

  // Acorde da revelação cresce com a raridade (tier 0–4). Tier 4 = o som original do prata.
  const CHORD = [1046.5, 1318.5, 1568, 2093];
  return {
    /** Destrava o áudio dentro de um gesto do usuário. */
    // No iPhone o áudio só fica liberado se algo tocar dentro do próprio toque: um som mudo de 1 amostra resolve.
    unlock() { if (isOn()) destrava(); },
    blip: () => tones([880], { len: .15, gain: .1 }),
    /** Pedacinho do rasgo durante o arraste; fica mais agudo conforme avança (p 0..1). */
    grain(p = 0) {
      crackle(.08, { f0: 1600 + p * 1800, f1: 2600 + p * 2600, gain: .3, rate: 380 });
      tones([520 + p * 900], { len: .045, gain: .03, type: 'square' });       // tique 8-bit que sobe com o rasgo
    },
    /** O "rrrip" final quando a tira solta. */
    tear() {
      crackle(.42, { f0: 1100, f1: 5200, gain: .6, rate: 520 }); noise(.35, { f0: 1400, f1: 5200, q: .7, gain: .22 });
      tones([523.25, 783.99, 1046.5], { step: .045, len: .14, type: 'square', gain: .04, delay: .06 });   // "pop" da tira soltando
    },
    whoosh: () => noise(.55, { f0: 260, f1: 1600, type: 'lowpass', gain: .32 }),
    /** Carta virando: duas batidas de ar ("fwip-fwip") e um tom que escorrega. */
    flip() {
      noise(.1, { f0: 3200, f1: 900, gain: .34 });
      noise(.1, { f0: 2600, f1: 800, gain: .28, delay: .13 });
      sweep(1100, 330, .13, { type: 'triangle', gain: .07 });
      sweep(330, 1300, .14, { type: 'triangle', gain: .06, delay: .13 });
    },
    reveal(tier = 4) {
      tones(CHORD.slice(0, 2 + Math.ceil(tier / 2)), { step: tier >= 3 ? .07 : .09 });
      noise(.5 + tier * .075, { f0: 300, f1: 3000, type: 'lowpass', gain: .1 + tier * .02 });
    },
    /** Brilho curto subindo enquanto a carta sai do pacote. */
    rise() {
      sweep(196, 784, .7, { type: 'square', gain: .035 });                                            // "power-up" subindo com a carta
      tones([523.25, 659.25, 783.99, 1046.5, 1318.5], { step: .085, len: .22, gain: .045, type: 'square', delay: .08 });
      tones([1046.5, 1567.98, 2093], { step: .06, len: .5, gain: .04, type: 'sine', delay: .55 });    // brilho no alto
      noise(.8, { f0: 500, f1: 4200, type: 'bandpass', q: .6, gain: .14 });
    },
    /** Carga antes de revelar (raridades altas): tom que sobe e ruído crescendo. */
    charge(dur = .8, tier = 3) {
      if (!isOn()) return; const a = ac(), t = a.currentTime;
      const o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(110 * (3 + tier), t + dur);
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3200, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05 + tier * .012, t + dur * .9); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .05);
      o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .1);
      noise(dur, { f0: 300, f1: 4000, type: 'bandpass', q: .5, gain: .08 + tier * .02 });
    },
    /** Baque surdo quando a carta pousa. */
    land: () => { noise(.28, { f0: 240, f1: 55, type: 'lowpass', gain: .6 }); tones([196, 130.8], { step: .02, len: .25, gain: .09, type: 'sine' }); },
    banner: () => noise(.45, { f0: 400, f1: 2400, type: 'bandpass', q: .5, gain: .3 }),
  };
}
