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

`testes/fisica.cjs` confere a física (gravidade, quique, tombo, salto, inércia dos veículos) e o voo (avião cruza/decola/pousa, helicóptero, aves) e gera tiras de quadros em `testes/fisica-saida/`.
`testes/fumaca-ui.cjs` abre a página e aperta todos os botões que não gastam IA, anotando qualquer erro de script (com `ANTES=pasta` compara com a versão antiga).
`testes/exporta.cjs` grava um vídeo de verdade (WebCodecs + MP4) e confere o arquivo; é lento (~1 min), por isso fica fora do hook de envio.
`testes/corpo.cjs` (sentar, deitar, voar, nadar, astronauta, moto, carro, porta, agachar, pular), `testes/espaco.cjs` (dois objetos nunca no mesmo lugar) e `testes/cenografo.cjs` (cenários novos montados por receita com as peças do motor) geram tiras e folhas de imagens para olhar.
`testes/critico.cjs` (crítico de composição: em cenas de verdade mede se o veículo/bicho do pedido fica à vista e não escondido atrás do personagem) e `testes/vivos2d.cjs` (todo ser vivo é 2D; nenhum vira 3D) completam o hook. As regras de revisão e os erros já cometidos estão em `CLAUDE.md`; o revisor independente é o subagente `.claude/agents/critico-visual.md`.
`testes/conformidade.cjs` e `testes/direcao-conforme.cjs` testam o fiscal do roteiro técnico (`src/conformidade.ts`): item, cenário dramático, efeito de clima ou sombra que a fala não pede são retirados, e cada retirada aparece no relatório de problemas.
`testes/varredura.cjs` imagina o que os 16 temas do banco pedem (itens, personagens, cenários, cenas por tema), monta tudo no motor e gera folhas de contato e `relatorio.md` com o que não existe, vira emoji ou aparece cortado.

## TypeScript
O motor novo está em TypeScript: as fontes ficam em `src/` (e os tipos compartilhados em `tipos/globais.d.ts`) e o `tsc -p tsconfig.json` gera os `.js` que o app carrega (`motor/direcao.js`, `motor/fisica.js`, `motor/cenas-extra.js`, `motor/pecas-extra.js`, `motor/criaturas.js`, `mundo-espaco.js`). **Edite o `.ts`, não o `.js` gerado.**
`tsc -p tsconfig.json --noEmit` confere os tipos (o gancho de push faz isso). `testes/equivalencia.cjs` prova que uma conversão não mudou nenhum quadro.

`testes/validacao.cjs` confere a validação do JSON que as IAs devolvem (`src/validacao.ts`); `testes/ia.cjs` confere o roteador de IAs (quem atende cada tarefa e a troca quando uma bate no limite); `testes/proporcao.cjs` desenha todos os bichos em tamanho real lado a lado.
Agora também em TypeScript: `acoes`, `veiculos`, `ia` e `validacao`, com `noImplicitAny` ligado. Ainda em JavaScript: `ui.js`, `biblioteca.js`, `estudio.js`, `motor3d.js`, `objetos.js`, `elenco.js`, `bichos.js`, `mar.js`, `mundo3d.js`, `vistas.js`.
