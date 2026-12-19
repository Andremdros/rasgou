// Rasgou · peso da página. Script clássico (não módulo) carregado ANTES do build.
//
// O build desenha ~140 imagens de carta que quase ninguém vê de cara: o leque escondido
// atrás de cada pacote (só abre com dedo ou mouse) e o carrossel antigo da hero, que a
// vitrine 3D substitui. O navegador baixava todas na abertura (~1,5 MB a mais na home),
// mesmo com loading="lazy" e mesmo escondidas.
//
// Aqui, cada <img> de carta do CDN (/cdn/assets/…) que o build cria recebe primeiro um
// pixel vazio, e o endereço real só entra quando a imagem chega perto da tela (300 px).
// Imagem escondida (display:none) não baixa.
// Quem lê img.src ou getAttribute('src') continua recebendo o endereço real (a vitrine 3D
// lê assim as cartas que mostra).
// Só vale para <img> criadas pelo build (Preact: createElementNS com 3 argumentos) ou por
// document.createElement. Não mexe em new Image() nem no three.js, que precisam baixar soltas.
// Para desligar: tire o <script src="/enhance/peso.js"> do index.html.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const VAZIO = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const marked = new WeakSet();
  const real = new WeakMap();                     // img → endereço real ainda não aplicado

  const create = Document.prototype.createElement;
  Document.prototype.createElement = function (tag, opts) {
    const el = create.call(this, tag, opts);
    if (typeof tag === 'string' && tag.toLowerCase() === 'img') marked.add(el);
    return el;
  };
  const createNS = Document.prototype.createElementNS;
  Document.prototype.createElementNS = function (ns, tag) {
    const el = createNS.apply(this, arguments);
    if (arguments.length >= 3 && typeof tag === 'string' && tag.toLowerCase() === 'img') marked.add(el);
    return el;
  };

  const srcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  const setAttr = Element.prototype.setAttribute;
  const getAttr = Element.prototype.getAttribute;
  const isCard = v => typeof v === 'string' && /\/cdn\/assets\//.test(v);

  const io = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      io.unobserve(target);
      const url = real.get(target);
      real.delete(target);
      if (url) srcDesc.set.call(target, url);
    }
  }, { rootMargin: '300px' });

  // true: guardou o endereço e pôs o pixel vazio no lugar
  const defer = (img, url) => {
    if (!marked.has(img) || !isCard(url)) { if (real.has(img)) { real.delete(img); io.unobserve(img); } return false; }
    real.set(img, url);
    srcDesc.set.call(img, VAZIO);
    io.observe(img);
    return true;
  };
  const absolute = url => { try { return new URL(url, document.baseURI).href; } catch { return url; } };

  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: srcDesc.enumerable,
    get() { const u = real.get(this); return u ? absolute(u) : srcDesc.get.call(this); },
    set(v) { if (!defer(this, String(v))) srcDesc.set.call(this, v); },
  });
  Element.prototype.setAttribute = function (name, v) {
    if (this instanceof HTMLImageElement && String(name).toLowerCase() === 'src' && defer(this, String(v))) return;
    return setAttr.call(this, name, v);
  };
  // Consultas repetidas: o build, packs.js, home-info.js e a vitrine pedem as mesmas listas
  // (/v1/offers chegava a 4 vezes na abertura da home). GET igual em até 4 s usa a mesma resposta.
  const COMPARTILHA = /^\/v1\/(offers|breaks\/lobbies|recent-pulls|top-drop)(\?|$)/;
  const recentes = new Map();
  const fetch0 = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url;
    const method = (init?.method || (typeof input === 'object' && input?.method) || 'GET').toUpperCase();
    let path = '';
    try { const u = new URL(url, location.href); if (u.origin === location.origin) path = u.pathname + u.search; } catch {}
    if (method !== 'GET' || !COMPARTILHA.test(path) || init?.signal) return fetch0(input, init);
    const hit = recentes.get(path);
    if (hit && Date.now() - hit.t < 4000) return hit.p.then(r => r.clone());
    const p = fetch0(input, init);
    recentes.set(path, { t: Date.now(), p });
    p.catch(() => recentes.delete(path));
    return p.then(r => r.clone());
  };

  Element.prototype.getAttribute = function (name) {
    if (this instanceof HTMLImageElement && String(name).toLowerCase() === 'src' && real.has(this)) return real.get(this);
    return getAttr.call(this, name);
  };
})();
