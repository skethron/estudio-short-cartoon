# Estúdio Short Cartoon — regras de trabalho (valem para qualquer criação ou animação nova)

## Entrega
- Toda mudança vai para o **artefato** (claude.ai) E para o **GitHub** (pasta `/home/user/estudio` → `sh ferramentas/sincronizar.sh /home/user/estudio`; o hook `pre-push` roda os testes).
- O usuário fala português e usa Android. Respostas curtas, em português, dizendo o que foi feito e o que NÃO foi testado.

## Senso crítico: ANTES de mostrar qualquer imagem ou animação, responder por escrito (para mim mesmo) a estas perguntas
1. **Referência na realidade.** Que coisa real é esta? Quais são as peças dela e onde ficam (de frente, de lado, de costas)? Desenhar a partir das peças reais, não de memória vaga.
2. **Lógica física e anatômica.** Cada peça se liga a outra? Alturas fazem sentido (guidão abaixo dos ombros, assento na altura do quadril, pés no apoio)? Nada flutua nem atravessa outra coisa?
3. **Camadas (quem está na frente de quem).** Fazer a lista de trás para a frente e conferir se o corpo do objeto tapa o que deve tapar (tanque tapa a cintura, escudo tapa as pernas).
4. **Proporção.** Comparar com os tamanhos reais (personagem 1,65 m; moto ~2,1 m; carro ~4,2 m) e com o resto da cena. O personagem tem cabeça enorme: o objeto precisa continuar legível ao lado dela.
5. **Cena de verdade, não só a folha isolada.** Ver o objeto DENTRO de uma cena (com o personagem, a câmera e o cenário) e em vários momentos (começo, meio, fim). O desenho certo pode estar escondido por outro, cortado pelo quadro ou minúsculo.
6. **O que o usuário vai ver primeiro.** Se a imagem não deixa claro o que é, está errada. "Dá para distinguir?" tem de ser sim.
7. **Dizer o que está feio.** Ao mostrar, apontar os defeitos que eu mesmo vejo e o que ainda é limite do motor, antes de o usuário apontar.

## Como verificar (sempre rodar, não só "compilou")
- `node testes/critico.cjs` mede, em cenas reais, se o que a fala pede fica à vista (não escondido atrás do personagem, não minúsculo).
- `testes/corpo.cjs`, `motos.cjs`, `vistas.cjs`, `cenografo.cjs`, `espaco.cjs`, `visual.cjs` geram tiras/folhas de imagens: **abrir as imagens e olhar**, quadro a quadro.
- Se um defeito aparecer, achar a CAUSA (composição, camada, proporção) e criar uma checagem automática para ele não voltar.

## Convenções do motor
- Personagens e seres vivos: 2D no traço do "jovem" (contorno preto grosso, cores chapadas, pernas de graveto preto com sapato oval). Cenário e objetos: 3D (three.js, tons chapados).
- Tudo é função do quadro `f` (sem estado). Roteiro técnico: o fiscal `conformidade` tira o que a fala não pede; `espaco` impede dois objetos no mesmo lugar; `cenografo` monta cenários novos por receita.
- TypeScript em `src/`; os `.js` são gerados (`tsc -p tsconfig.json`); nunca editar o `.js` de arquivo convertido.
- Voar (estilo Superman, reto, com controle) é diferente de flutuar (sem controle, como no espaço).

## Estilos de vídeo (src/motor/estilos.ts)
- 7 estilos dos guias (palito, cinema, blocos, pixel, doc3d, realista, mapa). A pessoa escolhe em "Estilo do vídeo" antes de gerar; fica em localStorage `ssc_estilo` e vai junto no projeto HyperFrames.
- Cada estilo muda: pedido de roteiro (roteiroCtx), palavras por legenda, legenda própria, transição padrão, luz/cor/câmera (cena), personagem (drawChar), acabamento (pos1/pos2) e humor da trilha.
- Ser vivo continua 2D em todos (bloco e manequim são desenhos 2D). O mapa não tem personagem; contornos em motor/mapa-dados.js (gerado do world-atlas, Natural Earth).
- Teste: testes/estilos.cjs (folhas em testes/estilos-saida/). Olhar as folhas antes de mostrar.

## Skills instaladas (.claude/skills)
- shot-director (AustinZ21/cinematic-skills, MIT): planejar e revisar planos como diretor (6 camadas por plano, um movimento principal, início/fim/limites, escolher movimento pelo sentimento). Usar ao montar câmera dos estilos e ao revisar storyboard.
- still-to-film (mesmo repositório): imagem parada vira plano com profundidade e paralaxe (HyperFrames). Usar só se um estilo precisar animar ilustrações/fotos; precisa de torch para a profundidade.
- webapp-testing (anthropics/skills, Apache 2.0): testar a página do Estúdio com Playwright (scripts/with_server.py sobe o servidor).
- threejs-* (CloudAI-X/threejs-skills, MIT, 13 skills): referência de three.js (materiais, luz, sombras, texturas, geometria, pós-processamento, shaders, desempenho, animação, câmera e interação). Usar ao mexer em motor/motor3d.ts, materiais dos estilos (toon/PBR), bloom/DOF e desempenho da exportação. A de React Three Fiber não se aplica (o motor não usa React).
- reanimate (niazmorshed2007/reanimate, MIT): copia uma animação de site, gravação de tela, mp4, gif ou Lottie para código, medindo quadro a quadro e comparando a cópia com o original até bater. Serve para animações de interface e canvas/WebGL/three.js (não faz desenho de personagem). Precisa de Bun; a 1ª execução baixa ~250 MB (Chromium e ffmpeg).
- Pacote do pedido de 10/12 (instalado em .claude/skills): motion-design (LottieFiles: tempo, easing, coreografia), cinetic (método de diretor: história, batidas a cada 0,8-2,2 s, um mundo por filme), motionmaxxing (crítica honesta com números: slop/mid/maxxed), huashu-art-motion (36 estilos de arte animados, 9 gramáticas de explicativo; em chinês), anidoodle (32 estilos desenhados em código), estilo-zelva + recriar-short (Cinema 2D: folha de estilo com 9 quadros reais, regra anti-3D; recriar Short plano a plano). Referência de estilos: .claude/skills/estilos-de-video/referencias/mg-styles-15 (15 prompts de estilo com "Signature features" + rubric.md para revisar). Pacotes que o estúdio não usa ficam fora do carregamento automático, em ferramentas/skills-extra (blender-skills: 96; remotion-skills: 14).
- Bibliotecas do pedido: three.quarks 0.18 (partículas para three.js >=0.182: fumaça, fogo, chuva, faíscas) e postprocessing 6.39 (efeitos de tela sem React; three <0.188) são compatíveis com o motor e ainda não foram ligadas. librosa (BPM/batidas) e whisperx (transcrição com tempo de cada palavra) instalados no ambiente de análise (venv da sessão, ~7,6 GB com torch), para o "aprender estilo". manim (Python, LaTeX/Cairo) e openverse (API de mídia livre, precisa liberar o site) não instalados. ffmpeg já existe.
- Análise de vídeos de referência (não instalados no repo; clonar quando precisar): JuneYaooo/rea-video (mede planos, cortes, cores, legendas, BPM) e bradautomates/claude-video (Watch: quadros + transcrição, aceita link se a rede permitir).

## Câmera, realismo e clarões
- A IA escolhe a câmera pelo guia camCtx() (src/ui.ts, da skill shot-director): pelo sentimento/função da cena; 1ª cena é a capa (sem tremor/zoom rápido); no máximo 2 giros; nada 3 vezes seguidas. fiscalCamera() corrige o que der.
- Estilo 3D realista: ambiente de estúdio (PMREM) para reflexos, materiais por textura (fosco/acetinado/polido) e curva ACES no pós-processamento. Os outros estilos não usam.
- Guarda de clarão (src/motor/estudio.ts): quadro claro não sobe mais de 46 de brilho de uma vez. Teste: testes/clarao.cjs.

## Revisor independente
- Antes de entregar qualquer imagem/animação nova, chamar o subagente **critico-visual** (`.claude/agents/critico-visual.md`) passando os caminhos das imagens geradas pelos testes e o que a fala pedia. Quem criou tende a achar o próprio trabalho bom; o revisor vê com olhos novos. Corrigir tudo o que ele apontar de grave e só então mostrar ao usuário.

## Erros que já aconteceram (não repetir)
- Vídeo "Lia e o piano" (análise do usuário): (1) objeto que só se ouve ("Lia ouviu piano") foi desenhado ao lado dela; (2) o piano apareceu duas vezes (atividade + item da lista); (3) "a sombra era maior que ela" e a sombra saiu do mesmo tamanho; (4) a placa saiu "ANO CASA 13" (o exemplo "ANO 52 a.C." do pedido vazou) e cortada na borda; (5) voz Kokoro deixou o vídeo em 62,4 s. Corrigidos com testes em testes/estilos.cjs e testes/audio.cjs. Regra: toda palavra de exemplo no pedido para a IA pode vazar para o resultado; usar exemplos que não sirvam de texto pronto.
- Ainda não resolvido (objetos criados pela IA no navegador do usuário, sem os dados não dá para reproduzir): janela e armário "em pé" no meio da sala sem parede; no vídeo o volume saiu -11,2 LUFS (o mixer atual dá -14,3).
- Teste manual do HyperFrames com os estilos: testes/hf-estilos.cjs (demora ~10 min; grava vídeo de verdade pelo hyperframes em 5 estilos e compara com o Estúdio).
- **Moto de frente com o guidão na altura do queixo, farol colado no tronco e joelhos soltos**: eu só olhei a folha isolada. Causa: alturas fora da proporção real e corpo da moto desenhado ATRÁS do piloto.
- **Moto vindo pelo meio da rua, escondida atrás do personagem** (só o capacete aparecia): o desenho estava certo, a composição não. Causa: veículo na mesma linha do personagem. Solução: faixa ao lado + teste `critico.cjs` mede o quanto fica à vista.
- **Porta como adesivo/emoji 🚪** em vez de uma porta de verdade que o personagem atravessa: o "tudo que a fala diz aparece" criava um objeto solto. Solução: a animação troca o adesivo pelo objeto animado.
- **Animais "horríveis"**, pescoço de girafa pontudo, proporções erradas: usar a altura real de cada bicho (`mede()`) e folha de proporções.
- **Voar × flutuar**: voar é reto e com controle (Superman); flutuar é sem controle (espaço). Não misturar.
- **Cenário de biblioteca vazio**: as estantes estavam atrás da parede do fundo (z menor que -2,6). Conferir limites do cenário-base.

## Cartões de estilo e "Aprender estilo"
- Cada estilo tem 4 exemplos em vídeo em `exemplos/<estilo>-<n>.mp4` (+ capa `.jpg`, nomes em `exemplos/exemplos.json`), feitos pelo próprio motor com `testes/gera-exemplos.cjs` (`SO=estilo` e `KS=números` filtram). Mudou o visual de um estilo: gere de novo os exemplos dele e olhe os quadros antes de enviar. Câmera 'baixa' em exemplo curto mostra só a cabeça: use 'longe'.
- "Aprender estilo" (`src/aprender.ts`): mede o vídeo de referência no navegador (cortes, paleta, batida, volume), pede à IA uma ficha JSON que só ajusta um estilo base (`ESTILOS.validaAprendido` limita tudo), guarda em localStorage `ssc_estilos_aprendidos` (ids `eu_`) e leva a ficha no projeto HyperFrames. Links não são baixados pelo app: pedem o arquivo. Teste: `testes/aprender.cjs` (no pre-push).

## Ferramentas do computador (ferramentas-locais/)
- `servidor_midia.py` (127.0.0.1:8790): librosa (/batida), whisperx (/transcreve), ffmpeg (/cortes, /finaliza a -14 LUFS), yt-dlp (/baixa link), /analisa (tudo junto). Windows: INSTALAR-FERRAMENTAS.bat (uma vez) e INICIAR-FERRAMENTAS.bat.
- O "Aprender estilo" usa quando estão abertas (`APRENDER.ferramentas()`): links viram arquivos, a fala é escrita sozinha. Testes bloqueiam a porta 8790 (aparelho sem ferramentas).
- Motor novo em React: `motor-react/` (publicado em `novo/`); 7 guias como módulos em `motor-react/src/estilos/guias/`, desenhados por `motor-legado.html`.

## Motor novo (React) e "Estilo do vídeo"
- `motor-react/` (Vite + React + TS) é publicado em `novo/`. Estilos: 7 guias (via `motor-legado.html`), 16 técnicas de pintura do huashu (`pintura.ts`), 9 mãos do anidoodle (`maos.ts`), mangueira e Haring (`bonecos.ts`, portados de huashu 33 e 31), 15 cartelas do mg-styles (`cartelas.ts`), Zelva por IA de imagem (`imagem.ts`: Gemini gemini-2.5-flash-image e ChatGPT gpt-image-1 com a folha de `novo/zelva/folha.jpg`; Flow só pelo MCP no Claude).
- O cartão "Estilo do vídeo" do estúdio atual tem a aba "Motor novo", alimentada por `exemplos/novos.json` + `exemplos/novos/*.jpg` (gerados por `testes/gera-novos.cjs`; rode de novo ao mexer num estilo). Os botões abrem `novo/index.html?estilo=<id>` ou `?cartela=<id>`.
- Mangueira e Haring devem seguir o código original do huashu (cápsulas + contorno de união no Haring; pescoço, olho de torta e luvas na mangueira). Conferir com os quadros antes de publicar.

## Google Flow (flow-mcp)
O MCP GTAI-1/flow-mcp roda só no PC (controla um Chrome local; não funciona na nuvem).
Conectar: `ferramentas-locais/CONECTAR-FLOW.bat` (compila, `claude mcp add --scope user flow`, login Google).
Depois, em sessão nova no PC, usar o prompt de cada cena (`promptZelva`) + `novo/zelva/folha.jpg` como referência.

## O que o motor novo CRIA (não só usa o que existe)
- Personagens novos (`motor/elenco.ts`): corpo-base Mira ou Theo + cores (pele, cabelo, roupa, calça, sapato); a IA cria a partir de descrição; as cores entram na paleta de cada estilo (`recolore`). Dois corpos iguais na mesma cena usam o visual do primeiro.
- Objetos (`motor/objetos.ts`): 16 prontos + a IA desenha outros (lista de formas em caixa 100×100). São desenhados por cima do quadro, nas laterais ou no céu, com o tratamento do estilo; com 2 pessoas ou alguém andando/correndo só aparecem os do céu (o objeto de chão taparia a pessoa).
- Ações novas (`historia.ts` poseDe): correr, pular, apontar, dançar. Pular não dobra os joelhos no ar (limite do esqueleto usado).
- Miniaturas do passo 2: `node testes/gera-miniaturas.cjs` (mudou um estilo → gere de novo). Teste do que a IA cria: `node testes/novo-criacao.cjs`.
- Estilos livres (`motor/livre.ts`): um estilo é uma ficha (paleta, contorno que treme, corpo cápsula/bloco/gota/palito, cabeça, preenchimento hachura/pontos/pincelada, fundo, grão, fps). 5 prontos + a IA escreve fichas novas (`livre:<id>`, guardadas em `Historia.estilos`). Não é troca de cor do estilo antigo: o quadro inteiro é desenhado pela ficha.
- Roteiro com aprovação (`motor/roteiro.ts` + `ui/Roteiro.tsx`, do estudo em `docs/estudo-fabrica-de-canais.md`): 4 jeitos de começar (tema, descobrir assuntos, já tenho o roteiro, já tenho a narração), título e capa antes, duração e idioma, página de aprovação com blocos GANCHO/DESENVOLVIMENTO/FECHO, conferência de retenção local (7 itens, `conferencia`) e "mudar só este trecho". "Descobrir assuntos" são ideias da IA, sem dados de audiência (não inventar números). Teste: `node testes/novo-roteiro.cjs`.
- Editor e acabamento (estudo da Fábrica de Canais, `docs/estudo-fabrica-de-canais.md`): `motor/camadas.ts` (16 estilos de legenda, elementos na tela, movimento de câmera e transições por cena), `ui/Editor.tsx` (linha do tempo com partes, cenas, elementos, legenda, narração e trilha em onda; dividir com S, apagar com Delete, Ctrl+Z; voz por cena e galeria de vozes), `ui/Canais.tsx` + `motor/canais.ts` (padrão do canal com VERSÕES; "modelar" lê o texto de um vídeo de referência, não mede o vídeo), `ui/Biblioteca.tsx` + `motor/projetos.ts` (Meus vídeos no navegador, limite ~5 MB; backup em arquivo), `ui/Config.tsx`, `motor/tarefas.ts` (fila: exportação e narração em segundo plano com aviso). Vozes femininas Francisca e Thalita vêm da Microsoft pelas ferramentas do computador (`voz/kokoro.js`, `EDGE`). Testes: `node testes/novo-editor.cjs`, `novo-roteiro.cjs`, `novo-criacao.cjs`.
- Legenda de clique na linha do tempo: o tempo é medido a partir do começo das trilhas (ref `raiz`), não do bloco clicado (erro que já aconteceu).
- Os 7 estilos antigos (guias) são usáveis na história do Motor novo como `guia:<id>` (`motor/guias.ts`): o desenho vem do motor dos guias (`motor-legado.html`, 1080×1920) com a câmera, a legenda e a transição do próprio guia; só os elementos na tela do Motor novo valem por cima. As cenas viram cenas antigas por mapeamento (Mira→"mulher", Theo→"cidadao"; ações→poses do guia). O estilo "mapa" não tem personagem (é do guia). Estilos aprendidos (`eu_`) ficam só no estúdio principal. Teste: `node testes/novo-guias.cjs`.
- Tema do Motor novo: escuro, botões azul neon `#00b8ff` com brilho (`--cor` em `ui/estilo.css`); o banner da página principal usa o mesmo azul.
- Página única: o `index.html` do artefato abre direto no Motor novo (iframe de `novo/index.html`, tela cheia). O estúdio antigo é a aba "Estúdio antigo ↗" do Motor novo (`postMessage('modo-antigo')`; barra "← Voltar ao Motor novo" no alto do antigo). Navegador controlado por teste (`navigator.webdriver`) e `?modo=antigo` abrem o estúdio antigo, para os testes continuarem iguais. Em "Estilo do vídeo", a aba "Todos" lista os estilos antigos e, na mesma lista, os 43 do Motor novo (classe `nvcard`, de propósito diferente de `estcard` para os testes). O tema é escuro com azul neon (`--acc:#00b8ff`, com brilho).
