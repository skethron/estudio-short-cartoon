# Estúdio Short Cartoon

Crie Shorts de desenho animado narrados de 60 segundos direto no celular (Android): história, cenas em 3D com personagens 2D, voz, música e MP4 vertical.

**Abrir o app:** https://skethron.github.io/estudio-short-cartoon/ → no Chrome do Android, menu ⋮ → *Instalar app*.

Na primeira vez, toque em **Conectar IA** e escolha: OpenRouter (login), Gemma 3 ou Gemini (chave grátis do Google AI Studio), ChatGPT ou Llama 3.3 70B (Groq). A chave fica só no seu aparelho. Detalhes no [LEIA-ME](LEIA-ME.txt).

- `fonte-claude/`: a mesma versão que roda como artefato dentro do Claude.
- `ferramentas/gerar-app.py`: gera a versão app (raiz) a partir da versão do Claude.

## Testes visuais
`NODE_PATH=$(npm root -g) NM=/caminho/node_modules node testes/visual.cjs [filtro]` desenha cenas reais no motor e confere regras de sentido nos pixels
(sombra com o formato do personagem e escura, clone com as mesmas cores, estátua cinza, fantasma claro e translúcido, espelho com reflexo, sem formas derivadas sem pedido).
Sai com código 1 se alguma regra falhar. As imagens ficam em `testes/saida/`.
Depois de clonar: `git config core.hooksPath .githooks` liga a checagem automática antes de cada `git push` (falhou = não envia).
