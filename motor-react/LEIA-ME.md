# Motor novo (React + TypeScript)

Um módulo por estilo: cada estilo desenha o quadro inteiro do seu jeito (personagem, cenário, acabamento e movimento).

- `src/vendor/anidoodle/`: núcleo de arte e sistema de personagem do anidoodle (Apache-2.0, ver LICENSE e NOTICE na pasta). Personagem com esqueleto, mãos, expressões e passos; cada "mão" (marcador, lápis, xilogravura, risografia...) desenha a mesma personagem com as próprias marcas.
- `src/motor/`: o motor do estúdio (env, estilos, depois cenas, falas, câmera, exportação).
- `src/ui/`: telas em React.

Comandos: `npm install`, `npm run dev` (prévia), `npm run build` (gera `dist/`, publicado em `/novo/`).
Próximas fases: estilos do huashu-art-motion (MIT) e do mg-styles-15 (MIT), Zelva por IA de imagem, roteiro/vozes/exportação.
