# Itens 5 e 6: moldura pixel nas galerias + tela de carregamento (2026-12-07)

## Arquivos
- `propostas/galerias.css` (novo): fundo cobalto do site, faixa em dither no fim da página, barra de navegação comum (`.gnav`), cartões em bloco com sombra dura, botões em bloco com hover que "afunda", diálogo sem vidro, sombra do pacote/carta em dither no lugar do borrão, `text-wrap: balance` nos títulos e a tela de carregamento `.gal-loader` (Rasguinho em pixel feito com box-shadow, pulando em 2 degraus, com 3 pontinhos). Também esconde `img` sem `src`, então não aparece mais o ícone de imagem quebrada.
- As 6 páginas (`propostas/index.html`, `pixel/`, `3d/`, `carta/index.html`, `carta/pacote.html`, `fonte-kv.html`) ganharam a barra (`<nav class="gnav">`) logo após o `<body>` e o `<link>` do `galerias.css` no fim do `<head>`.
- A barra também tem links para `vfx/index.html` e `assets-ia/02-cartas/index.html` (marcados com ↗). Essas duas páginas não foram editadas.
- `fonte-kv.html`: tirei as faixas de dither próprias, porque agora vêm do CSS comum.
- Carregamento: `carta/pacote.html` mostra o Rasguinho por cima do 3D até a arte ficar pronta. `3d/index.html` tem um carregador da página inteira e outro em cada cartão até o pacote montar.

## Conferido (1366×860)
- Varredura nas 6 páginas: fundo `rgb(10,63,208)`, barra presente, e nenhuma sombra borrada, vidro (`backdrop-filter`), `filter: blur` ou raio ≥16 px. Ficaram de fora o 3D desenhado no canvas e o brilho holográfico da carta, que são do produto/VFX.
- Rede: todas as páginas e arquivos com 200. Console sem `Uncaught` nem 404. Os erros CORS antigos no console são do meu receptor temporário de PNG, já encerrado.
- `pacote.html`: aos 1 s mostra o Rasguinho ("Montando o pacote"); quando a arte fica pronta, o carregador sai e as imagens aparecem, sem texto de imagem quebrada.
- Celular (375 px): sem rolagem lateral; a barra rola na horizontal.

## Capturas
`antes-*` × `depois-*` (1 propostas, 2 pixel, 3 3d, 4 carta, 5 pacote, 5b pacote carregando, 6 fonte-kv, 7 celular).
