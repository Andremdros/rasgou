# Lote 06-hero · proposta (aguarda aprovação)

Pedido do usuário (2026-12-19): 15 sugestões de hero section pelo Codex CLI, com um visual que chame atenção logo no primeiro contato.

- **Motor:** só o Codex CLI (`tools/codex-image.mjs`). Custa R$ 0 por imagem, mas gasta o limite do plano ChatGPT. São 15 execuções, uma por vez.
- **Formato:** retrato 2:3, pensado no celular primeiro. O topo (22 %) fica livre para o título "ABRA SEU PACOTE AGORA", que já foi aprovado acima do pacote. A base (28 %) fica livre para o texto e o botão amarelo. O título e os botões entram depois, em código.
- **Referências anexadas:** `propostas/pixel/png/01-mare.png` (estilo e paleta) e, nos que têm mascote, `propostas/_ref/mascote-rasguinho.png`.
- **Regras do `GUIA-ESTILO.md`:** pixel com dither Bayer, paleta fechada em hex, sombra dura, um efeito por imagem, nenhum texto gerado e a lista de proibidos. Nada de franquia: o pacote leva um círculo vazio, sem emblema em forma de bola. As cartas aparecem só de costas.
- O texto completo de cada prompt está em `prompts/<nome>.txt`. O bloco comum é igual em todos, e só mudam o assunto e o efeito.

| # | Nome | Ideia | Rasguinho | Efeito único |
|---|---|---|---|---|
| 1 | pacote-gigante-rasgando | Pacote gigante com a tira do topo sendo arrancada | sim, puxando a tira | tira de papel curvando |
| 2 | rasguinho-rasga-tela | O mascote rasga a própria imagem e espia pelo rasgo | sim, grande | rasgo na imagem |
| 3 | chuva-de-pacotes | Chuva de pacotes em 3 profundidades | não | linhas de velocidade |
| 4 | leque-de-cartas | Pacote abrindo com 7 cartas em leque | não | o leque |
| 5 | maquina-de-pacotes | Máquina de venda soltando um pacote | sim | pacote caindo |
| 6 | arcade | Fliperama com um pacote abrindo na tela | sim | linhas da tela |
| 7 | bau-do-tesouro | Baú cheio de pacotes e cartas | não | luz amarela chapada |
| 8 | onda-de-pacotes | Onda gráfica levando pacotes (na linha do `01-blue.png` aprovado) | não | espuma chapada |
| 9 | raio-parte-o-pacote | Um raio parte o pacote ao meio | não | o raio |
| 10 | pedestal | Pacote num pedestal, como prêmio | sim, olhando para cima | cone de dither |
| 11 | cidade-a-noite | Cidade pixel com outdoor de pacote | sim, no telhado | janelas acesas |
| 12 | surfando-na-carta | Rasguinho surfando numa carta | sim | rastro de água |
| 13 | festa-de-rasguinhos | 5 Rasguinhos comemorando em volta de um pacote aberto | sim, 5 | pulos com sombra |
| 14 | pacote-foguete | Pacote vira foguete e decola | não | chama chapada |
| 15 | picote-gigante | Close no picote: o pacote rasgado mostra cartas dentro | não | borda rasgada |

## Como rodar (só depois do "pode gerar")

```bash
for f in propostas/assets-ia/06-hero/prompts/*.txt; do
  n=$(basename "$f" .txt)
  refs=(--ref propostas/pixel/png/01-mare.png)
  grep -q "Mascot Rasguinho" "$f" && refs+=(--ref propostas/_ref/mascote-rasguinho.png)
  node tools/codex-image.mjs --lote 06-hero --nome "$n" --formato retrato --prompt-file "$f" "${refs[@]}"
done
```

Depois de gerar: monto uma página de comparação (`index.html`) com cada arte numa moldura de celular de 390 px, já com o título, o texto e o botão por cima, para você escolher.
