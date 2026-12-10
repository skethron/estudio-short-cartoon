---
name: estilos-de-video
description: Os 7 estilos de vídeo do Estúdio Short Cartoon (palito 2D em cenário 3D, documentário de mapa, explicativo 3D em pixel, história de blocos, 3D realista, documentário 3D escuro, história 2D de cinema). Use ao mexer em qualquer estilo (src/motor/estilos.ts), ao criar um estilo novo a partir de vídeos de referência, ao revisar se um vídeo segue o estilo escolhido ou ao comparar o resultado com os números medidos nos guias.
---

# Estilos de vídeo do Estúdio

Os guias em `guias/` são a fonte dos números de cada estilo (duração dos planos, câmera, cores, legenda, ritmo, som e lista de conferência).
Vieram do material "Vídeos 3D em 7 estilos" (alisonbuilds.com) e foram medidos quadro a quadro nas referências. Releia o guia do estilo ANTES de mudar o código dele.

| Estilo (id) | Guia | Onde está no código |
|---|---|---|
| palito | guias/01-guia-palito-3d.md | `ESTILOS.palito` em src/motor/estilos.ts; o personagem é o de sempre (src/motor/personagem.ts) |
| mapa | guias/02-guia-documentario.md | `desenhaMapa`, `leCena`, `camMapa` em estilos.ts; contornos em motor/mapa-dados.js |
| pixel | guias/03-guia-explicativo-pixel.md | `ESTILOS.pixel` (painelTopo, faixa, pixeliza) |
| blocos | guias/04-guia-historia-de-blocos.md | `desenhaBloco` + `ESTILOS.blocos` |
| realista | guias/05-guia-3d-realista.md | `desenhaRender` (pessoa 2D pintada com volume, nunca o palito) + `ESTILOS.realista` + ambiente/ACES em src/motor/motor3d.ts (`ambiente()`, `window.__PBR`) |
| doc3d | guias/06-guia-documentario-3d.md (+ seção "Linha PS2") | `desenhaPS2` + `ps2()` + `etiquetaPS2`/`legPS2` + `ESTILOS.doc3d` |
| cinema | guias/07-guia-cinema-2d.md | `desenhaCinema` + `ESTILOS.cinema` |

## Regras do estúdio que valem acima dos guias
- Todo ser vivo é 2D (boneco de bloco, manequim, polígonos do PS2, pessoa pintada do realista e o personagem do cinema são desenhos 2D). Cenário e objetos são 3D. Se um guia pedir pessoa 3D, não faça.
- NÃO mexa nas características do boneco palito (desenho, proporção, cabeça, enquadramento) sem o usuário pedir.
- O coordenador recebe o que é normal em cada estilo (`COORD` em estilos.ts); estilo novo precisa de uma linha lá.
- Teste: testes/estilos.cjs (folhas em testes/estilos-saida/). Olhe as folhas e passe pelo crítico antes de mostrar.

## Correções já conhecidas (do material original)
- Pixel: câmera colada demais; afastar para mostrar a peça inteira e mudar bem o enquadramento de uma parada para outra.
- Blocos: os personagens precisam se mexer mais.
- Mapa: levantar os cartões do papel (sombra) e pôr uma coisa nova na tela a cada ~2 s; não começar parado.
- 3D realista: luz igual à da referência; céu e texturas de verdade (HDRI/fotos) se a rede permitir. Pessoa continua 2D.
- Documentário 3D: cenas sem sentido se resolvem com o crítico olhando só os quadros.
- Cinema 2D: cada pessoa, inclusive do fundo, igual à ficha do primeiro ao último quadro. O acabamento de "desenho de cinema" do material usa um gerador de vídeo pago (Seedance); aqui é só código.

## Estilo novo a partir de vídeos de referência
1. 2 a 5 vídeos que já viralizaram do canal do estilo (reproduzir o estilo, nunca o vídeo: história e personagens são novos).
2. Medir: rea-video (planos, cortes, cores, legenda, BPM) e Watch (quadros e fala). Olhar os quadros.
3. Escrever o guia no mesmo formato destes (números medidos + lista de conferência) em `guias/`.
4. Implementar em estilos.ts (roteiro, legenda, transição, cena, pos1/pos2, corpo, música, COORD), demonstração curta de 10 a 20 s, folha comparada com a referência, crítico, corrigir.
