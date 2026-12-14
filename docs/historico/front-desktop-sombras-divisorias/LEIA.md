# Itens 3 e 4: sombras duras + divisórias em dither (2026-12-07)

## Item 3: `enhance/packs.css`
- **Pacotes:** o halo borrado na cor do pacote (`drop-shadow 0 0 16–26px`) e a sombra de 22–28 px viraram uma sombra em bloco, sem desfoque (`5px 6px 0 #06205f`). Ao "levantar" no hover, ela se afasta em degrau (`7px 10px`). Vale também para os pacotes pequenos da Arena, da faixa de drops, da mesa e do "Como funciona".
- **Chão dos pacotes** (`.ps-pack::after`, `.cz-floor`, `.ar-floor`, chão do hero): o borrão oval virou uma base de três degraus em dither.
- **Cartas:** `.rx-card` mantém a sombra que acompanha a inclinação, mas sem desfoque, deslocada em bloco. `.tf-card`, `.cz-card`, `.hw-card`, `.ps-c` (leque no hover) e `.ar-card` ganharam sombra dura. As cartas de destaque da página do pacote ganharam um contorno duro na cor da raridade, e o brilho atrás delas virou um disco em dither.
- **Hero:** o brilho borrado atrás das cartas (`.rp-pack-family::before`, em packs.css) virou um disco em dither. O `hero3d.js` não foi tocado.
- **Arena:** o halo amarelo da carta virou um anel duro com sombra em bloco. Preço e faíscas ficaram em bloco. Os raios (`.ar-rays` na /arena, `.at-rays` na mesa) agora são um miolo cheio com anel pontilhado e corte seco. **Eles ficaram parados**: girar um padrão de pixel embaralha o dither. Para voltar a girar, basta tirar o `animation: none` desse bloco.
- **Mantidos:** a inclinação 3D, o brilho holográfico, a varredura de luz e as animações de entrada e de abertura. O que ainda aparece com degradê radial na varredura é relevo dentro da arte do pacote (`.pouch-orb::before`, `.pouch::before`), não halo.
- O arquivo original ficou salvo no scratchpad da sessão do front (`packs.css.bak`).

## Item 4: `enhance/pixel-skin.css`
- **Divisórias:** faixa de blocos "descendo" (máscara SVG de 8×5 px ampliada para 40×25), ocupando a largura toda, no meio do respiro entre as seções:
  - home: Escolha seu pacote → Maiores achados → Arena → Como funciona → CTA;
  - página do pacote: antes de "O que pode vir" e de "Dúvidas";
  - /arena: antes de "Mesas" e da seção final.
- **Faixa escura da Arena na home:** o azul da página "pinga" dentro dela, e ela "pinga" na seção seguinte.
- **Rolagem:** `.rp { overflow-x: clip }`, para a faixa de 100vw não criar rolagem lateral.
- Aproveitei para trocar por blocos as pílulas "Guardar/Revender/Enviar" e "No pacote Último Lacre".

## Conferido
- **Varredura** (box-shadow, drop-shadow, `blur()` e pseudo com radial) em `/`, `/packs`, `/packs/<id>` e `/arena`: nenhum halo ou sombra borrada em pacotes e cartas.
- **Console:** nada novo (sem `Uncaught`, 404 ou erro dos arquivos de `enhance/`).
- **Larguras:** 1366 e 375 px, sem rolagem lateral nas 4 telas.

## Capturas
`antes-N-*` × `depois-N-*`: 1 home pacotes, 2 achados, 3 Arena da home, 4 como funciona, 5 cartas do pacote, 6 /arena, 7 mesa. `depois-8..11` = celular.
