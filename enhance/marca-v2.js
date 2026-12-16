// Rasgou · marca v2: título da página inicial em duas linhas, "ABRA SEU" / "PACOTE AGORA".
// O build escreve "Abra seu pacote<br><span>agora</span>"; aqui a quebra muda de lugar.
// O estilo (fonte Totem Pixel) fica em enhance/marca-v2.css.
const ajusta = () => {
  for (const h of document.querySelectorAll('.hx-title:not([data-mv2])')) {
    const span = h.querySelector('span');
    if (!span || !/abra seu pacote/i.test(h.textContent)) continue;
    h.dataset.mv2 = '1';
    h.replaceChildren('Abra seu', document.createElement('br'), 'pacote ', span);
  }
};
ajusta();
new MutationObserver(ajusta).observe(document.documentElement, { childList: true, subtree: true });
