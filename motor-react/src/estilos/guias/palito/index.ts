// Módulo do estilo "Palito 2D em cenário 3D" — guia completo em ./guia.md (01-guia-palito-3d.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'palito', nome: "Palito 2D em cenário 3D", guia: '01-guia-palito-3d',
  frase: "Bonecos 2D de cabeça branca grande e contorno preto num cenário 3D, câmera de cinema que troca de plano a cada 0,7 a 1,7 s, legenda branca de 1 a 3 palavras.",
  nota: "Igual ao motor atual: nada muda neste estilo.",
  rotulos: ["Cidade", "Porta", "Sentada", "Parque"],
  exemplos: [{"dur": 3, "fala": "Todo mundo da cidade aplaudiu", "mundo": "cidade", "p1": "cidadao", "p2": "", "rosto": "contente", "pose": "aberto", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele abriu a porta de casa", "mundo": "frente_casa", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "perto", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ela sentou na cadeira e pensou", "mundo": "interior", "p1": "mulher", "p2": "", "rosto": "pensativo", "pose": "repouso", "camera": "lado", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele pulou de alegria no parque", "mundo": "parque", "p1": "cidadao", "p2": "", "rosto": "euforia", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}],
};
