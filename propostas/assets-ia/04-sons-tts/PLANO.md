# Lote 04 — Sons com Qwen3-TTS (PLANO, nada baixado)

**Status:** só pesquisa. Nada foi baixado nem instalado. O download precisa da aprovação do usuário
(nome, fonte e tamanho estão no item 5).

Pedido do usuário: "baixe no meu PC e faça os sound effects do jogo serem em Qwen3 TTS".
Pesquisa feita em 2026-12-07 nas fontes oficiais: Hugging Face `Qwen/*` (API de modelos + README),
GitHub `QwenLM/Qwen3-TTS`, PyPI `qwen-tts`, e para Mac o projeto `Blaizzy/mlx-audio` + `mlx-community/*`.

---

## 1. Qual modelo

Família lançada pela Qwen em 2026-01-21. Todas com **licença Apache-2.0**, que **permite uso comercial**
(é preciso manter o aviso de licença; não há royalties). Todas falam **10 idiomas, incluindo português**.

| Modelo oficial (`Qwen/…`) | Para que serve | Download |
|---|---|---|
| `Qwen3-TTS-12Hz-1.7B-VoiceDesign` | **cria uma voz a partir de uma descrição em texto** ("locutor brasileiro animado…") | 4,52 GB |
| `Qwen3-TTS-12Hz-1.7B-CustomVoice` | 9 vozes prontas + instrução de emoção | 4,52 GB |
| `Qwen3-TTS-12Hz-1.7B-Base` | clona uma voz a partir de 3 s de áudio | 4,54 GB |
| `Qwen3-TTS-12Hz-0.6B-CustomVoice` | igual à CustomVoice, menor | 2,50 GB |
| `Qwen3-TTS-12Hz-0.6B-Base` | igual à Base, menor | 2,52 GB |

(Cada pacote já inclui o `speech_tokenizer` de 0,68 GB.)

**Escolha: `1.7B-VoiceDesign`.** As 9 vozes prontas da CustomVoice são nativas de chinês, inglês, japonês e coreano;
**nenhuma é brasileira**. Elas falam português, mas com sotaque de fora. Com a VoiceDesign dá para pedir
"homem brasileiro, locutor de game show, empolgado, sotaque de São Paulo" e ter uma voz própria do Rasgou.

Risco a testar: o português pode sair com cara de **português de Portugal**. A instrução vai pedir
"Brazilian Portuguese" explicitamente. Se mesmo assim não ficar bom, a saída é a **Base** (clonagem):
o usuário grava 5–10 s da voz desejada, ou usamos um trecho bom gerado pela própria VoiceDesign.

## 2. Como rodar no Mac (Apple Silicon, 24 GB)

| Caminho | Como | Prós | Contras |
|---|---|---|---|
| **A · MLX (recomendado)** | pacote `mlx-audio` 0.6.10 (PyPI, licença MIT, repositório `Blaizzy/mlx-audio`) + pesos convertidos `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit` | feito para o chip da Apple (GPU + memória unificada); menor (3,08 GB); salva WAV sem ffmpeg; exemplos de VoiceDesign no README | a conversão é da comunidade `mlx-community` (os mesmos pesos oficiais quantizados em 8 bits, licença Apache-2.0), não da Qwen |
| B · PyTorch oficial | pacote `qwen-tts` 0.1.1 (Qwen) + pesos `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` | 100% oficial | o README só documenta CUDA (placa NVIDIA) e FlashAttention, que não existe no Mac. Teria que rodar em `mps` com `sdpa`, **sem suporte documentado**. Exige `transformers==4.57.3`, `torchaudio` e `sox`. Download maior (4,52 GB + PyTorch) |
| C · só CPU | qualquer um dos dois em CPU | funciona sempre | lento |

**Recomendação: caminho A (MLX, 8 bits).** Se a qualidade em 8 bits decepcionar, troca-se pela versão `bf16`
(4,52 GB) sem mudar o código.

- **Python:** 3.12 em ambiente isolado com `uv` (o `mlx-audio` exige ≥ 3.11; o Python 3.9 do sistema não serve).
  O `uv` baixa sozinho um Python 3.12 só para essa pasta, sem mexer no sistema.
- **Dependências** (o `uv` resolve): `mlx`, `mlx-audio`, `transformers`, `huggingface_hub`, `numpy`, `scipy`,
  `soundfile`. Sem brew e sem ffmpeg.
- **Tempo por frase curta (estimativa, a medir no 1º teste):** carregar o modelo leva cerca de 10–30 s, uma vez só.
  Depois, uma fala de 1–2 s ("Mítico!") deve levar algo como **2–10 s** num chip M com 24 GB.
  O modelo gera 12,5 "quadros" por segundo de áudio, então frases curtas são baratas.
  Não achei número oficial para Mac.
- **Memória:** 8 bits ocupa uns 3–4 GB de RAM em uso. Folga grande nos 24 GB.

## 3. Limite: TTS gera VOZ, não ruído

O Qwen3-TTS foi treinado para fala. Ele não faz estalo de papel, faísca ou baque de forma confiável.
Mapa dos sons atuais de `propostas/vfx/sound.js` (só lido; o arquivo é do VFX) e onde são usados em `opening.js`:

| Som atual | O que é hoje | Quando toca | Vira voz? |
|---|---|---|---|
| `blip` | bipe de 880 Hz | ligar o som, abrir o zoom | **não**, continua sintetizado |
| `grain(p)` | estalinhos de fibra, mais agudos conforme avança | durante o arraste do rasgo | **não** |
| `tear` | o "rrrip" final (estalos + chiado) | quando a tira solta | **não substitui**; ganha uma **camada opcional de voz** "Rrrasgou!" por cima (b) |
| `whoosh` | sopro grave | carta saindo do pacote | **não** |
| `rise` | arpejo curto + chiado | carta subindo | **não** |
| `charge(dur, tier)` | tom que sobe (raridade alta) | antes de revelar | **não** substitui; opcional: voz "Prepara…" ou contagem "três, dois, um" nas raridades altas (a) |
| `flip` | chiado curto | carta virando | **não** |
| `reveal(tier)` | acorde + chiado | revelação | **mantém** o acorde e **soma a voz** com a raridade: "Comum", "Raro!", "Épico!", "Mítico!" (a) |
| `land` | baque grave | carta pousando | **não** |
| `banner` | chiado médio | faixa de resultado | **mantém** e soma uma fala curta ("Carta nova!", "Que sorte!") (a) |

Resumo: os **10 efeitos continuam sintetizados** (fibra, faísca, sopro, baque). O TTS **acrescenta uma camada
de locutor** em 4 momentos: rasgo, carga, revelação e faixa. A troca é feita pelo VFX em `sound.js`, quando
o usuário aprovar os áudios.

### (a) Falas de locutor — vão bem com TTS

| id | Texto | Quando |
|---|---|---|
| `rasgou` | Rasgou! | tira solta (`tear`) |
| `rar-comum` | Comum. | `reveal` tier 1 |
| `rar-incomum` | Incomum! | tier 2 |
| `rar-raro` | Raro! | tier 3 |
| `rar-epico` | Épico! | tier 4 |
| `rar-mitico` | Míííitico! | tier 5 |
| `conta-3` / `conta-2` / `conta-1` | Três… / Dois… / Um… | `charge` nas raridades altas |
| `prepara` | Prepara… | `charge` (alternativa à contagem) |
| `carta-nova` | Carta nova! | `banner` |
| `que-sorte` | Que sorte! | `banner` (épico/mítico) |
| `abrir-de-novo` | Abrir novamente? | botão de repetir |
| `mais-um` | Bora abrir mais um! | botão de repetir (alternativa) |

### (b) Onomatopeias faladas — dá, mas é aposta

TTS lê onomatopeia como palavra: "rrrip" pode sair "érre-ípe". Vale testar 3 tomadas de cada e ficar só com o que soar natural.

| id | Texto |
|---|---|
| `ono-rrrip` | Rrrrip! |
| `ono-tcha` | Tchá! |
| `ono-uau` | Uaaau! |
| `ono-uhul` | Uhuul! |
| `ono-oh` | Óóóh… |

### (c) O que NÃO dá — fica no `sound.js`

Estalos de fibra (`grain`), chiado do rasgo (`tear`), sopro (`whoosh`), arpejo (`rise`), tom de carga (`charge`),
virada (`flip`), acorde (`reveal`), baque (`land`) e bipe (`blip`). São ruído e tom, não fala.

**Total proposto:** 15 falas + 5 onomatopeias = **20 textos × 3 tomadas = 60 arquivos curtos**. O usuário escolhe 1 por texto.

## 4. Proposta de execução (não rodada)

### Pastas

- `tools/tts/`: ambiente `uv` isolado (`pyproject.toml`, `.venv/`), `gerar.py` e `falas.json`. Fica na área de assets.
- Modelo no cache padrão do Hugging Face (`~/.cache/huggingface/hub`), fora do projeto.
- Saída: `propostas/assets-ia/04-sons-tts/` com `wav/` (original), `web/` (para o navegador) e `PROMPTS.md`.

### Passos (depois da aprovação)

```bash
cd ~/Desktop/rasgou/tools/tts
uv init --bare --python 3.12
uv add mlx-audio soundfile
uv run hf download mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit
uv run python gerar.py falas.json --tomadas 3
```

### O que o `gerar.py` fará

1. Carrega o modelo uma vez (`mlx_audio.tts.utils.load_model`).
2. Para cada item de `falas.json` (`id`, `texto`, `instrucao`, `tomadas`), chama
   `model.generate_voice_design(text=…, language="Portuguese", instruct=…)` com semente fixa por tomada.
   Assim dá para repetir uma tomada boa.
3. Pós-processa com numpy: corta silêncio no começo e no fim, normaliza o pico em −1 dBFS, aplica fade de 5 ms.
4. Grava `wav/<id>-t<n>.wav` (24 kHz, mono, 16 bits) com `soundfile`.
5. Grava a versão web `web/<id>-t<n>.mp3` pelo `soundfile`, cujo `libsndfile` já traz MP3/OGG, **sem ffmpeg**.
   Se o MP3 não estiver disponível nessa versão, fica só o WAV.
6. Anota no `PROMPTS.md`: texto, instrução, semente, modelo, data e duração.
7. Gera uma `index.html` simples com botões ▶ para o usuário ouvir e escolher as tomadas.

Instrução de voz base (a mesma em todas as falas, para manter o personagem):

```text
Brazilian Portuguese speaker from São Paulo, adult male, energetic game-show announcer, warm and playful,
clear diction, close microphone, no background noise, no music, no reverb.
```

Variação por fala: as raridades altas ganham "more excited, rising intonation"; a "Comum." ganha "calm, slightly playful".

### Formato para o navegador (sem ffmpeg)

| Formato | Tamanho de 1 s | Funciona em | Uso |
|---|---|---|---|
| **MP3** (via `soundfile`) | ~16 KB | todos os navegadores | **recomendado** para o site |
| WAV 16 bits | ~48 KB | todos | mestre/arquivo; também serve no site (as falas têm menos de 2 s) |
| OGG Vorbis | ~12 KB | Chrome/Firefox; Safari só nas versões recentes | não recomendado sozinho |

As 20 falas escolhidas somam menos de 0,5 MB em MP3.

## 5. O que pedir ao usuário (aprovação de download)

| Item | Fonte | Tamanho |
|---|---|---|
| Modelo `Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit` (pesos oficiais da Qwen convertidos para Mac, Apache-2.0) | Hugging Face `mlx-community` | **3,08 GB** |
| Python 3.12 isolado (só para `tools/tts/`) | `uv` (python-build-standalone) | ~0,04 GB |
| Pacotes `mlx-audio`, `mlx`, `transformers`, `soundfile` e dependências | PyPI | ~0,5–1 GB instalados |
| **Total aproximado** | | **~4 GB** em disco (há ~325 GB livres) |

Opcional mais tarde, só se a voz brasileira não convencer: `Qwen3-TTS-12Hz-1.7B-Base-8bit` (3,10 GB) para clonagem.

Custo: R$ 0. Roda tudo no Mac, sem internet depois do download.
