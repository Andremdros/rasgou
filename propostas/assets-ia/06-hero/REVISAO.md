# Lote 06-hero · revisão das 15 artes

Revisão feita em 2026-12-19. As 15 imagens foram geradas pelo Codex CLI (1024 × 1536, retrato 2:3) e nenhuma falhou (log da geração: as 15 com ✔).

Critérios de cada imagem:
- **Rasguinho fiel:** pacotinho branco, borda serrilhada em cima e embaixo, canto superior direito rasgado, dois olhos ovais verticais e nenhum braço.
- **Sem texto** na arte.
- **Sem franquia:** nenhum personagem, logo ou emblema, nem bola de captura. Os pacotes têm só o círculo vazio e as cartas aparecem de costas.
- **Estilo:** pixel com dither, cor chapada e sombra dura, sem vidro fosco nem brilho borrado.
- **Áreas calmas:** topo (cerca de 22 %) e base (cerca de 28 %) livres para o título e o botão.

Resultado geral: **nenhuma imagem tem texto, e nenhuma tem personagem, logo ou bola de captura.** Os Rasguinhos não têm braços. Todas seguem a paleta azul e amarela.

Conferido na página de comparação (`index.html`), em 375 px e em 1440 px. Três pontos valem para o lote todo:
1. **O título ocupa mais que 22 %.** Com "ABRA SEU / PACOTE / AGORA" em três linhas, o título desce até cerca de 28 % da altura. O que fica logo abaixo de 22 % encosta nele (ex.: o Rasguinho da 01, o raio da 09).
2. **A moldura de 390 × 844 corta as laterais.** A imagem é 2:3 e a tela é mais estreita, então `object-fit: cover` esconde cerca de 15 % de cada lado. Sofrem com isso a 04 (cartas das pontas), a 08 (pacote pequeno da esquerda) e a 13 (Rasguinhos das pontas).
3. **Uma base clara atrapalha o subtítulo.** Onde a arte termina em azul-claro chapado (#9FC3FF: ondas, nuvens ou chão), o texto branco do subtítulo perde contraste. Isso fica bem visível na 03 e na 04, e também afeta a 11, a 12, a 13 e a 14. As artes de base escura (02, 05, 08, 09, 10, 15) leem bem.

## Tabela

| id | nota | o que funciona | problemas | decisão |
|---|---|---|---|---|
| 01-pacote-gigante-rasgando | 3 | A tira dourada curvando dá ação. O topo é calmo. | O canto rasgado do Rasguinho quase não aparece, e ele só flutua ao lado em vez de puxar a tira. O pacote invade a base, e as ondas claras atrás do subtítulo atrapalham a leitura. | refaz |
| 02-rasguinho-rasga-tela | 5 | É a leitura mais rápida do lote: o mascote grande espia pelo rasgo amarelo, que é a própria ideia de "rasgou". O Rasguinho está fiel (serrilha, canto rasgado, olhos ovais). Topo e base são escuros e calmos. | Tem pouco dither e é quase tudo chapado; pode parecer simples demais perto das outras. | aprova |
| 03-chuva-de-pacotes | 4 | O dither é bom, e as três profundidades dão movimento. Os pacotes são fiéis à regra (círculo vazio). | A base azul-clara deixa o subtítulo ilegível. Os pacotes do topo encostam no título. | aprova com ajuste (escurecer a base) |
| 04-leque-de-cartas | 4 | O leque de 7 cartas de costas é claro e tem simetria forte. O picote amarelo chama o olho. | A moldura corta as cartas das pontas. O pacote invade a base, e as ondas claras atrapalham o subtítulo. | aprova com ajuste |
| 05-maquina-de-pacotes | 3 | A ideia de máquina de venda é simpática, e a base é escura. | O Rasguinho é pequeno e fica de canto. A grade de 9 pacotes com espirais vira ruído em tamanho de celular, e a máquina ocupa de 25 % a 83 % da altura. A leitura em 1 segundo é fraca. | refaz |
| 06-arcade | 4 | É charmoso: o pacote abre na tela do fliperama, que tem moldura serrilhada, e o Rasguinho está fiel no painel. As moedas amarelas dão ponto de cor. | O gabinete ocupa a base inteira, e as ondas claras ficam no rodapé. A cena é mais "cenário" que "impacto". | aprova |
| 07-bau-do-tesouro | 4 | O interior amarelo do baú dá foco forte, com pacotes e cartas bem desenhados e dither no céu. | O pacote e a carta soltos entram na base, e as ondas claras ficam atrás do subtítulo. | aprova |
| 08-onda-de-pacotes | 5 | Tem movimento forte, e os três pacotes ficam em escala. A base é azul escura chapada, perfeita para o texto, e o topo é calmo. Segue a linha do `01-blue.png` aprovado. | A onda lembra muito a gravura clássica japonesa da grande onda (domínio público, sem risco de licença, mas é uma referência conhecida). Não tem Rasguinho. A moldura corta o pacote pequeno da esquerda. | aprova |
| 09-raio-parte-o-pacote | 4 | O raio amarelo partindo o pacote é a ação de "rasgou" em uma imagem. O contraste é forte, e a base é escura e calma. | A ponta do raio chega à zona do título. Não tem Rasguinho. O raio pode lembrar o tema "elétrico" de franquias, mas é genérico e sem personagem. | aprova |
| 10-pedestal | 4 | O cone de dither é bonito, o Rasguinho está fiel (canto rasgado, serrilha embaixo), e topo e base são calmos. | É estático e tem menos impacto no primeiro contato. | aprova |
| 11-cidade-a-noite | 3 | As janelas amarelas ficam bonitas, e o Rasguinho no telhado está fiel. | A base inteira é azul-claro chapado, ruim para o subtítulo. O outdoor de pacote não se destaca da cidade, e a cena fica dividida. | refaz |
| 12-surfando-na-carta | 4 | O Rasguinho surfando é carismático e fiel, e o rastro de água dá movimento. | A base azul-clara atrapalha o subtítulo. O pacote flutuando à direita fica solto. | aprova com ajuste (escurecer a base) |
| 13-festa-de-rasguinhos | 4 | Os 5 Rasguinhos estão fiéis (serrilha, canto rasgado, olhos), com sombra dura embaixo de cada um. Passa alegria e fortalece o mascote. | A moldura corta os Rasguinhos das pontas, e a base azul-clara atrapalha o subtítulo. | aprova com ajuste |
| 14-pacote-foguete | 4 | É simples e lê na hora: o pacote com aletas, a chama amarela chapada e nuvens pixel. | As nuvens claras ocupam a base, ruim para o subtítulo. Não tem Rasguinho. | aprova com ajuste |
| 15-picote-gigante | 3 | O close no picote é uma ideia diferente, com as cartas aparecendo pelo rasgo. | É a mais confusa do lote. O círculo tem um brilho que puxa para "vidro". A serrilha invade a zona do título, e a leitura em 1 segundo é fraca. | refaz |

Resumo: 6 aprovadas direto (02, 06, 07, 08, 09, 10), 5 aprovadas com ajuste de base (03, 04, 12, 13, 14) e 4 para refazer (01, 05, 11, 15). Nenhuma foi refeita: novas gerações só com prompt e quantidade aprovados pelo usuário.

## As 3 melhores

1. **02 · Rasguinho rasga a tela.** O mascote e o nome da marca viram uma imagem só. Lê em 1 segundo, o Rasguinho está fiel e topo e base são escuros, então o título e o botão encaixam sem disputa.
2. **08 · Onda de pacotes.** É a de maior movimento e a mais "primeiro contato". A base escura chapada é a melhor do lote para o subtítulo e o botão amarelo.
3. **09 · Raio parte o pacote.** Mostra o "rasgou" com um único efeito e tem contraste alto entre o amarelo e o azul. A base é calma. O único cuidado é afastar a ponta do raio do título.

Reserva: **13 · Festa de Rasguinhos**, se a ideia for apostar no mascote. Antes de usar, ela precisa de uma base mais escura e dos Rasguinhos mais para o centro.
