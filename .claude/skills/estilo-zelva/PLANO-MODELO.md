# Plano do vídeo: <título>

Modelo para a IA preencher, um take por vez. O exemplo preenchido é `exemplo-v28/PLANO.md`.

| Campo | Valor |
|---|---|
| Duração | <15 a 30> s |
| Referência | <link> ou "história nova" |
| Aba do Flow | `https://flow.google.com/u/<N>/project/<id>` |
| Créditos | <takes> x 10 = <total> |

## Roteiro

| Entra aos | Frase (legenda) | Take |
|---|---|---|
| 0,0 s | <gancho: a ação mais estranha> | 1 |
| ... | ... | ... |

---

## TAKE 1: <resumo> (vídeo final de <a> a <b> s)

### Frame 1 (início)
- **Referência:** <quadro aos X s> ou "nenhuma, história nova".
- **Anexar:** <quadro da referência> e `folha_zelva.jpg`.
- **Onde:** Flow > Imagem > Nano Banana > 9:16.
- **Prompt:**
```
<edição neutra ou prompt de história nova + BLOCO DE ESTILO + PROIBIÇÃO>
```
- **Conferência:** composição, personagem, contorno preto e cor chapada, nada de 3D, nada de texto. [ ] aprovado

### Frame 2 (fim)
- **Referência:** <quadro aos Y s>.
- **Anexar:** <quadro>, `folha_zelva.jpg` e o Frame 1 aprovado.
- **Prompt:**
```
<prompt> Keep the characters identical to the attached start frame.
```
- [ ] aprovado

### Vídeo
- **Onde:** Flow > Vídeo > Frames, com o Frame 1 no Início e o Frame 2 no Fim.
- **Configuração:** Omni 1.1 Flash, 9:16, 720p, 6 s, 10 créditos.
- **Prompt:**
```
A 6-second vertical 9:16 animated shot that keeps the exact art style of the start frame from the first to the last frame. <BLOCO DE ESTILO>. Do not change the drawing style or the character design.
0-<a>s: <ação>.
<a>-<b>s: <ação>, the camera <movimento> in one smooth continuous camera move.
<b>-6s: <ação final>, ending exactly on the end frame.
<PROIBIÇÃO>
```
- **Conferência:** o segundo de cada ação no take e os trechos com cara de 3D. [ ] aprovado

### Montagem do take 1

| Vídeo final | Trecho do take | Velocidade (take ÷ final) | O que acontece |
|---|---|---|---|
| | | | |

---

## TAKE 2: ...

(repita o bloco do take 1)

---

## Montagem final (CapCut)
- **Ordem dos takes e transições:** <corte seco ou zoom>.
- **Legenda:** Poppins Bold, amarela `#FFD640`, contorno escuro, uma frase por vez.
- **Áudio:** voz, trilha entre 10% e 15%, whoosh nos cortes.
- **Exportação:** 1080x1920, 30 fps.
