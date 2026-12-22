// Prévia rasgou-3d · roda antes de tudo.
// 1. A rota do site vem de ?p= (ex.: ?p=/packs/<id>). Os scripts da Marina leem rxLoc.pathname.
// 2. fetch('/v1/...') responde com a cópia em dados/v1/ (no Pages não há API).
// 3. Link interno do site (/packs, /arena…) abre a tela correspondente desta prévia.
(function () {
  var p = new URLSearchParams(location.search).get('p') || '/';
  if (p.charAt(0) !== '/' || p.charAt(1) === '/') p = '/';
  var BASE = new URL('.', location.href).href;
  window.rxPath = p;
  window.rxBase = BASE;
  window.rxLoc = { get pathname() { return window.rxPath; } };

  var fix = function (t) {
    return t.replace(/"\/cdn\//g, '"https://rasgou.com/cdn/').replace(/"\/nyzor\//g, '"' + BASE + 'nyzor/');
  };
  var nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : (input && input.url) || String(input);
    var abs = new URL(u, location.href);
    if (abs.origin === location.origin && abs.pathname.indexOf('/v1/') === 0) {
      var arq = BASE + 'dados' + abs.pathname.replace(/\/$/, '') + '.json';
      return nativeFetch(arq).then(function (r) {
        if (!r.ok) return new Response('{"error":"fora da prévia"}', { status: 404, headers: { 'Content-Type': 'application/json' } });
        return r.text().then(function (t) { return new Response(fix(t), { status: 200, headers: { 'Content-Type': 'application/json' } }); });
      });
    }
    return nativeFetch(input, init);
  };

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) !== '/' || h.charAt(1) === '/') return;
    e.preventDefault();
    location.href = BASE + 'index.html?p=' + encodeURIComponent(h);
  });
})();
