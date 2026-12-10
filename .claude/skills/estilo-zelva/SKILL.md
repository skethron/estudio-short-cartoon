---
name: estilo-zelva
description: Faz Shorts no estilo Zelva (história ilustrada em 2D com contorno de nanquim, cor chapada e cenário pintado, nunca 3D), usando a folha de estilo com quadros reais aprovados (V27 e V28) como imagem de referência em toda geração. Use quando o usuário disser "estilo zelva", "/estilo-zelva", "no estilo do Zelva" ou pedir um Short de história nesse visual, com ou sem link de referência.
---

# Estilo Zelva

Responda em português do Brasil, sem emojis. Antes de começar, mostre a lista do que vai fazer e informe o andamento a cada etapa.

## O que é o estilo (está na folha, não em palpite)

O estilo é o de `folha_zelva.jpg`, nesta pasta. São 9 quadros reais de vídeos aprovados, e os mesmos quadros estão soltos em `quadros/`:
- **V28:** close, objeto, cenário aberto, braço, dupla e aéreo;
- **V27:** rosto, salão em perspectiva e personagem.

**Anexe a folha em toda geração de imagem e de vídeo.** Ela é como a IA vê o estilo de fato. Se a ferramenta aceitar só uma imagem extra, anexe o quadro de `quadros/` mais parecido com o plano: close com close, aberto com aberto.

Bloco de estilo, em inglês, escrito a partir da folha:

`Flat 2D hand-drawn illustration: thick continuous black ink outlines on every character, hand and object; flat color fills with one hard-edged shadow tone; pink or peach skin with flat round rosy cheeks; large outlined eyes; hair as solid flat masses with a few ink strands; clothing texture drawn as short ink strokes and hatching; painted background with real depth, soft depth of field and warm golden backlight; fire, smoke, breath, snow and tears drawn as simple flat graphic shapes. Match the attached style sheet exactly.`

Proibição, no fim de todo prompt:

`Not a 3D render, no CGI, no clay or plastic look, no realistic skin texture, no realistic fire or smoke simulation. No text, no subtitles, no logo.`

Não escreva "3D" em nenhum outro lugar do prompt. Para a câmera, escreva "one smooth continuous camera move".

## Materiais desta pasta

| Arquivo | Para que serve |
|---|---|
| `folha_zelva.jpg` e `quadros/` | O estilo: anexar em toda geração. |
| `referencias-zelva/` (você gera) | Não vem no pacote: são quadros de vídeos de outro canal. Gere com `python skills/recriar-short/scripts/analisar.py <link do Short> referencias-zelva/<nome> --dur 15`. Ficam quadros e folhas numeradas, um a cada 0,5 s em `quadros/` e folhas numeradas a cada 0,25 s em `folhas/`. Use para ver como o Zelva corta, enquadra e move a câmera de verdade, sem supor. |
| `exemplo-v28/PLANO.md` | Um vídeo real e aprovado, take a take: Frame 1, Frame 2, o prompt do Omni, as configurações, os cortes e as velocidades da montagem. |
| `PLANO-MODELO.md` | O mesmo formato em branco, para preencher. |
| `MODO-GUIADO.md` | O roteiro de conversa para quando a IA não opera o navegador. |

## Qual modo usar

- **A IA opera o navegador** (Claude com Chrome, Antigravity): siga as seções abaixo e gere tudo sozinha.
- **A IA não opera o navegador** (ChatGPT, Gemini, Claude sem extensão, qualquer chat): siga `MODO-GUIADO.md`. A IA conduz por etapas:
  1. extração;
  2. roteiro;
  3. Frame 1 e Frame 2 de cada take;
  4. vídeo no Omni;
  5. montagem no CapCut.

  A pessoa gera no Flow e devolve cada resultado para a IA conferir. Uma etapa por vez, no formato de `exemplo-v28/PLANO.md`.

## Com link de referência (recriar)

Siga a skill `recriar-short` inteira, com duas diferenças:
1. Anexe nas gerações as duas folhas: a do vídeo de referência (`estilo/folha_estilo.jpg`) e `folha_zelva.jpg`. Se as duas divergirem, vale a do vídeo de referência, porque o objetivo é ficar igual a ele.
2. Nunca coloque o nome ou o logo "Zelva" no vídeo. "Zelva" é o nome do estilo, não a nossa marca.

## Sem link (história nova nesse estilo)

1. **Roteiro:**
   - pergunte o tema, ou proponha 3 histórias curtas com gancho;
   - escreva entre 6 e 8 frases de narração para 15 a 30 s;
   - na primeira frase, ponha a ação mais estranha da história. Exemplo do V28: "Ela espreme um tiquinho de pasta de dente na língua. Esse é o jantar."
2. **Planos:** cada plano dura entre 1,5 e 3 s. Alterne close, médio, aberto e aéreo, como na folha. Um personagem principal com roupa fixa, descrita igual em todos os prompts.
3. **Imagens:** gere o quadro inicial e o final de cada plano anexando `folha_zelva.jpg`. Depois da primeira imagem aprovada do personagem, anexe ela também, para manter o personagem igual. Confira cada imagem contra a folha.
4. **Aba do Flow:** antes de gerar, peça o link da aba que a pessoa quer usar (`https://flow.google.com/u/<N>/project/<id>`). O `u/N` diz a conta, e os créditos são dessa conta. Trabalhe só nessa aba.
5. **Vídeos:**
   - use o modo quadro inicial + final, em 9:16, com takes de cerca de 6 s;
   - informe o custo e peça autorização antes de gastar créditos;
   - use só o que é grátis (Google Flow), nunca ferramenta paga.
6. **Prova anti-3D:** monte a prova de cada take com `python <recriar-short>/scripts/estilo.py prova takes/P1.mp4 check/prova_P1.jpg quadros/<quadro parecido>.jpg`. Reprove o trecho que tiver personagem sem contorno, sombra macia de render, pele realista ou fogo e fumaça realistas.
7. **Voz, legenda e montagem:** use os scripts da `recriar-short` (`voz.py` e `montar.py`). A legenda é amarela com contorno escuro, uma frase por vez, entrando na palavra falada.

## Regras

- O estilo é sempre o da folha, e nunca 3D.
- Folha anexada em toda geração.
- Sem logo nem nome "Zelva" no vídeo.
- Créditos só com autorização. Nunca digite senha e nunca clique em upgrade.
