# Exemplo real: V28, a menina do avião caído (15 s, 3 takes no Omni)

Este é um vídeo refeito e aprovado. Os 15 primeiros segundos de um Short do Zelva foram refeitos com Google Flow e Omni 1.1 Flash, usando 3 takes de 6 s (30 créditos) e montagem com voz e legenda.

| Arquivo | O que é |
|---|---|
| `resumo_frames.jpg` | Os 6 frames, numa imagem só. |
| `take<n>_frame<1 ou 2>.jpg` | Os frames aprovados. |
| `resultado_v28.mp4` | O vídeo final, em versão leve. |
| `../referencias-zelva/aviao-v28/` | O original, quadro a quadro (não vem no pacote; gere com `analisar.py`). |

**Atenção:** os prompts abaixo já estão corrigidos. Os originais tinham "3D-lit" e "3D-rendered", e por isso a fogueira e os pés do take 3 saíram com cara de 3D. Não use a palavra "3D".

## Roteiro (voz em português, cada frase no segundo da original)

| Entra aos | Frase (legenda) | Take |
|---|---|---|
| 0,0 s | Ela espreme um tiquinho de pasta de dente na língua. | 1 |
| 3,3 s | Esse é o jantar. | 1 |
| 4,7 s | O avião dela caiu numa montanha congelada. | 1 e 2 |
| 7,8 s | Agora ela e o piloto estão presos no meio do nada. | 2 |
| 10,6 s | O braço dela está quebrado. | 3 |
| 12,1 s | O pé está ficando preto. | 3 |
| 13,7 s | Faz quarenta graus negativos. | 3 |

Título digitado sobre o plano aéreo: "Norte do Canadá / 1963", de 8,45 s a 10,5 s.

---

## TAKE 1: a pasta de dente (vídeo final de 0,0 a 5,42 s)

### Frame 1
![](take1_frame1.jpg)

- **Referência:** quadro do original aos 0,40 s, que corresponde a `referencias-zelva/aviao-v28/quadros/t_00.50s.jpg`.
- **Anexar:** o quadro da referência e `folha_zelva.jpg`. Gerar no Flow, em Imagem > Nano Banana, formato 9:16.
- **Prompt:**
```
Remove the yellow subtitle text and any white title text from this image, and remove the word 'Zelva' wherever it appears, leaving plain unlettered surfaces. Keep everything else exactly the same.
```

### Frame 2
![](take1_frame2.jpg)

- **Referência:** quadro aos 3,95 s, que corresponde a `t_04.00s.jpg`. Usar o mesmo prompt e anexar também o Frame 1.

### Vídeo
- **Onde:** Flow > Vídeo > Frames, com o Frame 1 no Início e o Frame 2 no Fim.
- **Configuração:** Omni 1.1 Flash, 9:16, 720p, 6 s, 10 créditos.
- **Prompt:**
```
A 6-second vertical 9:16 animated shot that keeps the exact art style of the start frame from the first to the last frame: flat 2D hand-drawn illustration, thick continuous black ink outlines, completely flat colors, dusty pink skin with flat round blush, crimson-red oversized coat, red knitted scarf, pale yellow sweater drawn with short ink strokes, painted snowy sunset background with soft depth of field. Do not change the drawing style or the character design. 0-2s: tight close-up, worried, she squeezes a tiny bit of toothpaste from a plain silver tube onto her tongue. 2-3.5s: closer on her face, she closes her eyes and swallows, the tube moves out of frame to the left. 3.5-6s: the camera pulls back smoothly as she sits on a salvaged airplane seat and raises the tube toward the camera, the tube passing very close to the lens, ending exactly on the end frame. Not a 3D render, no CGI, no clay or plastic look, no realistic skin texture. No text, no subtitles, no logos.
```

### Montagem do take 1

| Vídeo final | Trecho do take | Velocidade | O que acontece |
|---|---|---|---|
| 0,00 a 2,80 s | 0,00 a 2,15 s | 0,77x | Espreme a pasta na língua. |
| 2,80 a 3,35 s | 2,15 a 3,55 s | 2,5x | Fecha os olhos e engole. |
| 3,35 a 5,42 s | 3,55 a 5,95 s | 1,16x | Mostra o tubo para a câmera ("Esse é o jantar"). |

---

## TAKE 2: o acampamento e a subida aérea (vídeo final de 5,42 a 10,0 s)

### Frame 1
![](take2_frame1.jpg)

- **Referência:** quadro aos 6,30 s, que corresponde a `t_06.50s.jpg`. Mesmo prompt de edição neutra.

### Frame 2
![](take2_frame2.jpg)

- **Referência:** quadro aos 9,50 s, que corresponde a `t_09.50s.jpg`. Esse quadro tem o título "Northern Canada 1963", que o prompt neutro remove. Na montagem, o título volta digitado, em português.

### Vídeo
- **Configuração:** Omni 1.1 Flash, 9:16, 720p, 6 s, 10 créditos.
- **Prompt:**
```
A 6-second vertical 9:16 animated shot that keeps the exact art style of the start frame from first to last frame: flat 2D characters with thick black ink outlines and flat colors over a painted snowy forest at sunset with real depth, warm orange light and long lavender-blue shadows. Do not change the style. 0-2.5s: wide shot, nearly static: a young woman in a red coat and a large mustached pilot in a yellow coat sit on salvaged airplane seats under the broken wing of a crashed white plane, a small campfire drawn as a flat orange glow shape flickers in front. 2.5-6s: the camera rises and pulls back smoothly up through the tall snow-covered pine trees in one smooth continuous camera move, the crash site getting smaller, into a high aerial view of the dense forest with golden sun rays through the mist, ending exactly on the end frame. Not a 3D render, no CGI, no realistic fire or smoke simulation. No text, no subtitles, no logos.
```

### Montagem do take 2
- **Entrada:** zoom no centro, com desfoque rápido.
- **Whoosh:** aos 5,34 s.

| Vídeo final | Trecho do take | Velocidade |
|---|---|---|
| 5,42 a 8,00 s | 0,00 a 2,60 s | 1,0x |
| 8,00 a 10,00 s | 2,60 a 5,95 s | 1,68x |

---

## TAKE 3: o braço, o pé e o frio (vídeo final de 10,0 a 15,3 s)

### Frame 1
![](take3_frame1.jpg)

- **Referência:** quadro aos 10,62 s, que corresponde a `t_10.50s.jpg`.

### Frame 2
![](take3_frame2.jpg)

- **Referência:** quadro aos 14,95 s, que corresponde a `t_15.00s.jpg`.

### Vídeo
- **Configuração:** Omni 1.1 Flash, 9:16, 720p, 6 s, 10 créditos. É um take com 4 planos.
- **Prompt corrigido** (a fogueira e os pés agora pedidos em 2D):
```
A 6-second vertical 9:16 animated short that keeps the exact art style of the start frame: flat 2D hand-drawn illustration, thick continuous black ink outlines, flat colors, dusty pink skin, painted backgrounds with warm sunset light and soft depth of field. Same young woman (black bob, crimson-red coat, red knitted scarf, pale yellow sweater, arm in a white bandage cast drawn with ink lines) and same large mustached pilot in a mustard-yellow sheepskin coat. Shot 1 (0-1.5s): the camera pushes in fast from the wide shot under the crashed plane wing toward the young woman; the campfire is a flat orange glow shape with ink outline. Shot 2 (1.5-3s): close-up, she cries, looks at her bandaged broken arm, then her eyes widen in shock with drawn tears. Shot 3 (3-4.7s): very low angle at snow level, her bare toes sticking out of a torn boot sole fill the foreground, drawn with ink outlines and flat dark frostbite patches; she and the pilot blurred behind. Shot 4 (4.7-6s): she sits hunched hugging her knees, crying, white frosty breath drawn as flat puffs; the camera pans left to reveal the pilot beside her. Not a 3D render, no CGI, no clay or plastic look, no realistic skin texture, no realistic fire or smoke simulation. No text, no subtitles, no logos.
```

### Montagem do take 3
- **Cortes secos e whooshes:** 12,05 s e 13,76 s.

| Vídeo final | Trecho do take | Velocidade | O que acontece |
|---|---|---|---|
| 10,00 a 11,45 s | 0,00 a 1,95 s | 1,34x | Avanço até ela. |
| 11,45 a 12,10 s | 1,95 a 2,96 s | 1,55x | Close: chora e olha o braço. |
| 12,14 a 13,81 s | 3,02 a 4,92 s | 1,14x | O pé. |
| 13,85 a 15,30 s | 5,02 a 5,98 s | 0,66x | O hálito de frio. Vale congelar o último quadro. |

---

## Áudio e legenda do V28
- **Voz:** narração gerada, um pouco acelerada (cerca de +20%).
- **Trilha:** a 10%. **Whoosh:** em 5,34, 9,95, 12,05 e 13,76 s.
- **Legenda:**
  - Poppins Bold, amarela `#FFD640`, contorno marrom-escuro, um terço abaixo do centro da tela;
  - pedaços curtos, como "Ela espreme", "um tiquinho", "de pasta de", "dente na língua".
