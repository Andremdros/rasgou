// Rasgou VFX — sons sintetizados com WebAudio (sem arquivos de áudio).
// `isOn` é uma função para o botão Som valer na hora, sem recriar nada.

export function createSound(isOn = () => true) {
  let actx;
  function ac() {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running') actx.resume?.();     // 'suspended' e também o 'interrupted' do Safari
    return actx;
  }

  // Safari só libera o áudio em alguns gestos (soltar o clique, tocar, tecla) — apertar o botão do mouse não conta.
  // Então, no primeiro gesto desses, o áudio é criado/retomado e toca um "silêncio" de 1 amostra para destravar.
  // touchstart/pointerdown entram porque no celular o primeiro toque costuma ser já o arraste do rasgo
  // (e o touchend de um arraste nem sempre conta como gesto no iPhone).
  const GESTURES = ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mouseup', 'click', 'keydown'];
  // iPhone/iPad: com a chave lateral no silencioso, o iOS cala o WebAudio (trata como "som de toque").
  // Dizer que a página toca mídia ('playback') resolve no iOS 17+; nos mais antigos, um <audio> mudo
  // em loop tocando faz o mesmo papel. Só começa num gesto e pausa quando a aba sai de vista.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  let keepAlive;
  function silentTrack() {
    if (keepAlive) return keepAlive;
    const rate = 8000, n = rate / 2, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true);
    v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);                  // 8 bits: 128 = silêncio
    keepAlive = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
    keepAlive.loop = true; keepAlive.preload = 'auto'; keepAlive.setAttribute('playsinline', '');
    keepAlive.setAttribute('x-webkit-airplay', 'deny');
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) keepAlive.pause(); else if (isOn() && actx?.state === 'running') keepAlive.play().catch(() => {});
    });
    return keepAlive;
  }
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function prime() {
    if (!isOn()) return;
    if (iOS && !navigator.audioSession) silentTrack().play().catch(() => {});
    const a = ac();
    try { const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0); } catch {}
  }
  // Os ouvintes ficam ligados de vez: o iPhone volta a travar o áudio ("interrupted"/"suspended") quando a tela
  // apaga, outro app toca som ou a aba fica em segundo plano — aí o próximo toque destrava de novo.
  // (Antes eles saíam no primeiro destrave, e o som sumia "às vezes" depois disso.)
  GESTURES.forEach(ev => document.addEventListener(ev, () => { if (!actx || actx.state !== 'running') prime(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && actx && actx.state !== 'running') actx.resume?.().catch?.(() => {}); });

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
    unlock() { if (isOn()) prime(); },
    blip: () => tones([880], { len: .15, gain: .1 }),
    /** Pedacinho do rasgo durante o arraste; fica mais agudo conforme avança (p 0..1). */
    grain(p = 0) {
      // com o áudio ainda travado, os pedacinhos ficariam na fila e sairiam todos juntos no destrave
      if (!actx || actx.state !== 'running') { if (isOn()) ac(); return; }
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
