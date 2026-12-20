// Rasgou · novos nomes dos pacotes (pedido do usuário em 2026-12-19).
// A API do site ainda manda os nomes antigos; aqui eles são trocados nas respostas
// de /v1/… (fetch e EventSource da Arena) ANTES de o site ler, então o nome novo
// aparece em todo lugar: home, /packs, página do pacote, mesas da Arena, drops.
// Só troca o valor que é exatamente o nome do pacote ("Picote") ou da mesa
// ("Mesa Picote"): nome de carta como "Mega Excadrill ex" não é tocado.
// Embalagens com o nome novo: enhance/packs-kv/<arquivo>.png (mapa RX_KV em packs.js).
// Quando a API passar a mandar os nomes novos, este arquivo pode sair do index.html.
// Script clássico (não módulo) carregado antes do build, para o fetch já estar trocado.
(() => {
  const NOMES = {
    'Faísca': 'Selvagem',
    'Picote': 'Treino',
    'Estouro': 'Mega',
    'Atalho': 'Shiny',
    'Tranco': 'Elite',
    'Rasante': 'Lendário',
    'Rebote': 'Mítico',
    'Racha': 'Ultra',
    'Estalo': 'Fóssil',
    'Último Lacre': 'Mestre',
  };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp(`"(Mesa |Pacote )?(${Object.keys(NOMES).map(esc).join('|')})"`, 'g');
  const trocar = text => text.replace(RE, (_, pre = '', nome) => `"${pre}${NOMES[nome]}"`);
  window.RX_NOMES = NOMES;

  const isApi = url => { try { return new URL(url, location.href).pathname.startsWith('/v1/'); } catch { return false; } };

  const fetch0 = window.fetch.bind(window);
  // Sem API (GitHub Pages): a lista de pacotes vem da cópia em enhance/dados/offers.json,
  // salva do rasgou.com em 2026-12-20. Só entra quando /v1/offers falha; no localhost a API manda.
  const COPIA = new URL('dados/offers.json', document.currentScript?.src || location.href).href;
  // a página de cada pacote (/v1/offers/<id>) vem de enhance/dados/offers/<id>.json, salva no mesmo dia
  const copiaDe = (url, init) => {
    try {
      if (/post|put|patch|delete/i.test(init?.method || 'GET')) return null;
      const p = new URL(url, location.href).pathname;
      if (p === '/v1/offers') return COPIA;
      if (p === '/v1/breaks/lobbies') return new URL('lobbies.json', COPIA).href;
      if (p === '/v1/loyalty/levels') return new URL('loyalty-levels.json', COPIA).href;
      const m = p.match(/^\/v1\/offers\/([\w-]+)\/?$/);
      return m ? new URL(`offers/${m[1]}.json`, COPIA).href : null;
    } catch { return null; }
  };
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input?.url;
    const copia = copiaDe(url, init);
    let res;
    try { res = await fetch0(input, init); } catch (err) { if (!copia) throw err; }
    if (copia && !res?.ok) res = await fetch0(copia);
    if (!isApi(url) || !/json/i.test(res.headers.get('content-type') || '')) return res;
    const text = await res.clone().text();
    const novo = trocar(text);
    if (novo === text) return res;
    const out = new Response(novo, { status: res.status, statusText: res.statusText, headers: res.headers });
    Object.defineProperty(out, 'url', { value: res.url });
    return out;
  };

  // Arena ao vivo (EventSource): troca o texto de cada mensagem antes do ouvinte do site
  const ES = window.EventSource;
  if (ES) {
    const wrap = fn => fn && function (ev) {
      if (typeof ev?.data !== 'string' || !RE.test(ev.data)) { RE.lastIndex = 0; return fn.call(this, ev); }
      RE.lastIndex = 0;
      const ev2 = new MessageEvent(ev.type, { data: trocar(ev.data), origin: ev.origin, lastEventId: ev.lastEventId });
      return fn.call(this, ev2);
    };
    const add = ES.prototype.addEventListener;
    const map = new WeakMap();
    ES.prototype.addEventListener = function (type, fn, opts) {
      if (typeof fn !== 'function') return add.call(this, type, fn, opts);
      if (!map.has(fn)) map.set(fn, wrap(fn));
      return add.call(this, type, map.get(fn), opts);
    };
    const remove = ES.prototype.removeEventListener;
    ES.prototype.removeEventListener = function (type, fn, opts) { return remove.call(this, type, map.get(fn) || fn, opts); };
    const desc = Object.getOwnPropertyDescriptor(ES.prototype, 'onmessage');
    if (desc?.set) Object.defineProperty(ES.prototype, 'onmessage', {
      configurable: true, get: desc.get, set(fn) { desc.set.call(this, wrap(fn)); },
    });
  }
})();
