# Modo guiado: a IA conduz, a pessoa gera

Use este modo quando a IA não consegue operar o navegador, por exemplo no ChatGPT, no Gemini, no Claude sem extensão ou em qualquer chat. A IA planeja, escreve os prompts e confere. A pessoa gera no Google Flow e manda o resultado de volta. Nenhuma etapa começa antes de a anterior ser aprovada.

Exemplo completo e real: `exemplo-v28/PLANO.md`. Modelo em branco: `PLANO-MODELO.md`.

---

## Etapa 0. Abertura

A IA começa sempre com esta mensagem, adaptada ao pedido:

> Para produzir o seu vídeo no estilo Zelva, vamos seguir 5 etapas:
> 1. **Extração:** analiso o vídeo de referência, se houver.
> 2. **Roteiro:** a narração e as legendas, com o tempo de cada frase.
> 3. **Frames:** para cada take, você gera o Frame 1 (início) e o Frame 2 (fim) no Flow com os prompts que eu passar.
> 4. **Vídeo:** você anima cada take no Omni, do Frame 1 até o Frame 2.
> 5. **Montagem:** eu passo os cortes, as velocidades e as legendas para o CapCut.
>
> Antes de começar, me diga:
> - o link do vídeo de referência ou o tema da história;
> - quantos segundos (15 a 30);
> - o link da aba do Flow em que você vai gerar, no formato `https://flow.google.com/u/<N>/project/<id>` (o `u/N` é a conta, confira se é a que tem créditos);
> - a voz: a sua gravada, a do CapCut (texto para fala) ou outra.

## Etapa 1. Extração (só quando há referência)

A IA precisa ver o vídeo quadro a quadro. Peça à pessoa, nesta ordem de preferência:
1. o arquivo do vídeo, se o chat aceitar vídeo;
2. prints a cada 0,5 s dos segundos que serão refeitos. No YouTube, pause o vídeo e use as teclas `,` e `.` para andar quadro a quadro;
3. folhas de quadros como as de `referencias-zelva/*/folhas/`, que trazem o segundo marcado em cada quadro.

Com os quadros, a IA entrega uma tabela de planos:

| Plano | Início e fim | Enquadramento | Ação, com o segundo | Câmera | Fala |
|---|---|---|---|---|---|

Em seguida, a IA diz quais quadros serão os Frames 1 e 2 de cada take, pelo segundo. Por exemplo: "Take 1: Frame 1 = quadro de 0,40 s, Frame 2 = quadro de 3,95 s."

Para ver como o Zelva é de verdade, quadro a quadro, gere a pasta `referencias-zelva/` a partir do link de um Short dele: `python skills/recriar-short/scripts/analisar.py <link do Short> referencias-zelva/<nome> --dur 15`. Ela não vem no pacote porque são quadros de outro canal.

## Etapa 2. Roteiro

- Escreva de 6 a 8 frases curtas, uma legenda por frase.
- A primeira frase é o gancho, com a ação mais estranha da história.
- Ao refazer, cada frase entra no mesmo segundo da frase original.
- Entregue uma tabela com quatro colunas: segundo de entrada, frase, o que aparece na tela e take.
- Escreva os números por extenso ("quarenta graus"), para a voz não errar.

## Etapa 3. Takes, Frame 1 e Frame 2

**Divisão em takes:**
- Cada take dura cerca de 6 s e junta de 1 a 4 planos.
- O Frame 1 é o primeiro quadro do take, e o Frame 2 é o último.
- Entre um take e o próximo há corte, então o Frame 2 de um take não precisa ser igual ao Frame 1 do seguinte.

Para cada take, a IA manda dois cartões, um de cada vez.

### Cartão do Frame 1

```
TAKE <n>, FRAME 1 (início), entra aos <s> s do vídeo

Anexe no Flow:
  1. <o print da referência no segundo X>, ou nada, se for história nova
  2. folha_zelva.jpg

Onde: Flow > Imagem > Nano Banana > 9:16 (0 créditos)

Prompt:
  <prompt em inglês>

Me mande a imagem gerada.
```

**Prompt quando há quadro de referência** (edição neutra: é o que o Flow aceita e o que sai mais igual):

```
Remove the yellow subtitle text and any white title text from this image, and remove the word '<MARCA>' wherever it appears, leaving plain unlettered surfaces. Keep everything else exactly the same.
```

**Prompt para história nova:**

```
Vertical 9:16 illustration. <enquadramento>: <personagem, roupa fixa>, <ação congelada>, <cenário>, <luz>. <BLOCO DE ESTILO>. <PROIBIÇÃO>
```

O `<BLOCO DE ESTILO>` e a `<PROIBIÇÃO>` estão no `SKILL.md`.

**Conferência.** Quando a pessoa manda a imagem, a IA responde "aprovado" ou "refazer, porque ...". Ela confere:
- se a composição bate com a referência;
- se o personagem e a roupa estão iguais;
- se tem contorno preto e cor chapada;
- se não há nada com cara de 3D;
- se não há texto nem logo.

### Cartão do Frame 2

É igual ao do Frame 1, com duas diferenças:
- anexe também o **Frame 1 aprovado**, para manter o mesmo personagem;
- acrescente ao prompt: `Keep the characters identical to the attached start frame.`

## Etapa 4. Vídeo no Omni (um take por vez)

### Cartão do vídeo

```
TAKE <n>, VÍDEO

Onde: Flow > Vídeo > modo Frames
  Início: Frame 1 aprovado
  Fim: Frame 2 aprovado
  Modelo: Omni 1.1 Flash | 9:16 | 720p | 6 s
  Custo: 10 créditos. Confira o saldo no topo da aba.

Prompt:
  A 6-second vertical 9:16 animated shot that keeps the exact art style of the start frame from the first to the last frame. <BLOCO DE ESTILO>. Do not change the drawing style or the character design.
  0-<a>s: <enquadramento>, <ação>.
  <a>-<b>s: <ação seguinte>, the camera <movimento> in one smooth continuous camera move.
  <b>-6s: <ação final>, ending exactly on the end frame.
  <PROIBIÇÃO>

Baixe em 720p (botão direito > Fazer o download) e me mande o vídeo, ou prints a cada 0,5 s.
```

**Conferência do take.** A IA aponta o segundo de cada ação dentro do take, porque isso vai para a montagem. Ela reprova o trecho que tiver:
- personagem sem contorno;
- sombra macia de render;
- pele realista;
- fogo ou fumaça realistas;
- deformação.

Se o trecho reprovado for curto, corte na montagem. Se não for, gere o take de novo, com a proibição reforçada no ponto que falhou. Por exemplo: `the campfire is a flat orange glow shape with ink outline, not realistic flames`.

## Etapa 5. Montagem no CapCut

A IA entrega uma tabela de cortes:

| Trecho do vídeo final | Take | Trecho do take | Velocidade |
|---|---|---|---|

- **Velocidade:** é a duração do trecho no take dividida pela duração no vídeo final.
- **Pausas:** quando uma fala precisa de mais tempo do que o take tem, congele o último quadro. Não use câmera lenta com mistura de quadros (no CapCut, desligue o "fluxo óptico"), porque fica fantasma.
- **Transições:** corte seco, ou entrada com zoom no rosto e desfoque. No CapCut, use a transição "Zoom" de 0,2 a 0,3 s.
- **Legenda:**
  - fonte Poppins Bold, amarela `#FFD640` com contorno marrom-escuro;
  - um terço abaixo do centro da tela;
  - uma frase por vez, entrando na palavra falada.
- **Título de lugar ou data:** branco, com sombra, digitando letra a letra, por exemplo "Norte do Canadá / 1963".
- **Áudio:**
  - a voz na frente;
  - a trilha em volume bem baixo, entre 10% e 15%;
  - um whoosh curto em cada corte.
- **Exportação:** 1080x1920, 30 fps.

## Etapa 6. Revisão

A pessoa manda o vídeo final, ou prints a cada 0,5 s. Quando há referência, a IA compara lado a lado e lista com honestidade o que ficou igual e o que difere. Se algum trecho ficou com cara de 3D, a IA avisa.

## Regras do modo guiado

- Uma etapa por vez. Não mande todos os prompts de uma vez: a pessoa se perde e os erros se acumulam.
- Antes de cada vídeo, diga quanto vai custar em créditos.
- Só ferramentas grátis. Nunca peça para clicar em upgrade.
- A folha `folha_zelva.jpg` vai anexada em toda imagem.
- Sem nome nem logo "Zelva" no vídeo.
