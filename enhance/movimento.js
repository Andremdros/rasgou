// Rasgou · movimento: transição entre telas e entrada das seções (estilo em enhance/movimento.css).
// - Troca de tela (o site é uma página só: muda o endereço com history.pushState/popstate):
//   cobre a área do conteúdo com o azul do site e desfaz em dither, e o conteúdo novo sobe 12 px.
// - Seções: título e blocos sobem em passos quando aparecem na tela, um depois do outro.
// - Números do painel "O Rasgou agora" contam até o valor.
// Com "reduzir movimento" ligado no aparelho, nada disso roda.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const app = document.querySelector('#app');

if (app && !reduce.matches) {
  document.documentElement.classList.add('rx-mov');

  /* ---------- troca de tela ---------- */
  const cortina = document.createElement('div');
  cortina.className = 'rx-cortina';
  cortina.setAttribute('aria-hidden', 'true');
  document.body.append(cortina);
  cortina.addEventListener('animationend', () => cortina.classList.remove('on'));

  let path = location.pathname;
  const changed = () => {
    if (location.pathname === path) return;
    // de um pacote para outro (fileira da página do pacote): sem cortina e sem a tela "entrar" de novo;
    // a própria página do pacote desliza a fileira e troca o painel (pack-page.js), sem parecer recarga
    const pacote = p => /^\/packs\/[^/]+\/?$/.test(p);
    const entrePacotes = pacote(path) && pacote(location.pathname);
    path = location.pathname;
    if (entrePacotes) { requestAnimationFrame(() => requestAnimationFrame(scan)); return; }
    cortina.classList.remove('on');
    // só a área do conteúdo: abaixo do cabeçalho e acima da barra de baixo (celular)
    const head = app.querySelector('.header')?.getBoundingClientRect();
    const nav = app.querySelector('.mobile-nav');
    const navTop = nav && getComputedStyle(nav).display !== 'none' ? nav.getBoundingClientRect().top : innerHeight;
    cortina.style.top = `${Math.max(0, Math.round(head?.bottom || 0))}px`;
    cortina.style.bottom = `${Math.max(0, Math.round(innerHeight - navTop))}px`;
    void cortina.offsetWidth;                 // reinicia a animação
    cortina.classList.add('on');
    // o build troca a tela logo depois do pushState: espera ele desenhar e anima o que entrou
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const main = app.querySelector('main');
      if (!main) return;
      for (const el of main.children) {
        if (getComputedStyle(el).position === 'fixed') continue;
        el.classList.remove('rx-tela-entra');
        void el.offsetWidth;
        el.classList.add('rx-tela-entra');
        el.addEventListener('animationend', () => el.classList.remove('rx-tela-entra'), { once: true });
      }
      scan();
    }));
  };
  for (const k of ['pushState', 'replaceState']) {
    const orig = history[k];
    history[k] = function (...args) { const r = orig.apply(this, args); queueMicrotask(changed); return r; };
  }
  addEventListener('popstate', () => queueMicrotask(changed));

  /* ---------- toque: o que se aperta afunda (classe rx-aperta) ----------
     Por evento e não só por :active: no iPhone o Safari não liga :active sem ouvinte de toque,
     e assim o afundar fica visível por pelo menos 120 ms mesmo num toque rápido. */
  const APERTAVEL = '.ps-item, .rx-tile, .mobile-nav a';
  let apertado = null, desde = 0;
  const solta = () => {
    const el = apertado; apertado = null;
    if (el) setTimeout(() => el.classList.remove('rx-aperta'), Math.max(0, 120 - (performance.now() - desde)));
  };
  addEventListener('pointerdown', e => {
    const el = e.target.closest?.(APERTAVEL);
    if (!el) return;
    solta();
    apertado = el; desde = performance.now();
    el.classList.add('rx-aperta');
  }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'dragstart']) addEventListener(t, solta, { passive: true });
  addEventListener('scroll', solta, { passive: true, capture: true });

  /* ---------- seções entram ao aparecer ---------- */
  const ALVOS = '.sx-head, .rx-tile, .rx-trust, .tf-lead, .tf-rowi, .cz-in, .hw-step, .fc > *';
  const io = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      io.unobserve(target);
      target.classList.replace('rx-espera', 'rx-visto');
      target.addEventListener('animationend', () => target.classList.remove('rx-visto'), { once: true });
      if (target.matches('.rx-tile')) conta(target.querySelector('b'));
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  const seen = new WeakSet();
  function scan() {
    const novos = [];
    for (const el of app.querySelectorAll(ALVOS)) {
      if (seen.has(el) || el.closest('.hx')) continue;    // o topo já tem a entrada dele
      seen.add(el);
      novos.push(el);
    }
    // ordem dentro do mesmo grupo: um depois do outro
    const grupos = new Map();
    for (const el of novos) {
      const g = el.parentElement;
      const n = grupos.get(g) || 0;
      grupos.set(g, n + 1);
      el.style.setProperty('--rx-n', String(Math.min(n, 6)));
      el.classList.add('rx-espera');
      io.observe(el);
    }
  }
  let frame = 0;
  new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan(); }); })
    .observe(app, { childList: true, subtree: true });
  scan();

  /* ---------- números contam até o valor (só números inteiros: "15", "11") ---------- */
  function conta(b) {
    if (!b || !/^\d+$/.test(b.textContent.trim())) return;
    const alvo = Number(b.textContent.trim());
    if (alvo < 2) return;
    b.classList.add('rx-conta');
    const passos = 6;
    let i = 0;
    const tick = () => {
      i++;
      b.textContent = String(Math.round(alvo * i / passos));
      if (i < passos) setTimeout(tick, 60);
    };
    b.textContent = '0';
    setTimeout(tick, 60);
  }
}

/* ---------- folha de Entrar no celular: arrastar a parte de cima para baixo fecha ----------
   Funciona mesmo com "reduzir movimento" (é um jeito de fechar, não só animação).
   A folha segue o dedo; soltando depois de 110 px (ou num puxão rápido) ela desce e fecha
   pelo próprio botão "Fechar" do site; senão volta para o lugar. Estilo em celular.css. */
{
  const celular = matchMedia('(max-width: 639px)');
  let arr = null;
  addEventListener('pointerdown', e => {
    const box = e.target.closest?.('dialog.modal > .modal-box.am');
    if (!box || !celular.matches || e.button) return;
    if (e.target.closest('button, input, a, label, [role=tab]')) return;
    if (e.clientY - box.getBoundingClientRect().top > 150 || box.scrollTop > 0) return;   // só pela parte de cima
    arr = { box, y: e.clientY, dy: 0, id: e.pointerId, t: performance.now() };
  }, { passive: true });
  addEventListener('pointermove', e => {
    if (!arr || e.pointerId !== arr.id) return;
    arr.dy = Math.max(0, e.clientY - arr.y);
    if (arr.dy > 4) {
      arr.box.classList.remove('rx-folha-volta');
      arr.box.classList.add('rx-folha-arrasta');
      arr.box.style.translate = `0 ${arr.dy}px`;
    }
  }, { passive: true });
  const solta = e => {
    if (!arr || e.pointerId !== arr.id) return;
    const { box, dy, t } = arr; arr = null;
    box.classList.remove('rx-folha-arrasta');
    if (dy <= 4) { box.style.translate = ''; return; }
    box.classList.add('rx-folha-volta');
    const fecha = dy > 110 || (dy > 40 && dy / (performance.now() - t) > 0.6);
    box.style.translate = fecha ? '0 100%' : '';
    setTimeout(() => {
      if (fecha) box.closest('dialog')?.querySelector('.modal-x')?.click();
      box.style.translate = ''; box.classList.remove('rx-folha-volta');
    }, 210);
  };
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);
}
