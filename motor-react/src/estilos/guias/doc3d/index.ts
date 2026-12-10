// Módulo do estilo "Documentário escuro (jogo PS2)" — guia completo em ./guia.md (06-guia-documentario-3d.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'doc3d', nome: "Documentário escuro (jogo PS2)", guia: '06-guia-documentario-3d',
  frase: "Reconstituição séria com cara de cena de jogo de PlayStation 2: baixa resolução, neblina, cor com pontilhado, faixas pretas, local e data à máquina, legenda na faixa de baixo.",
  nota: "Segue o guia na estrutura de documentário; o visual é o de jogo de PlayStation 2, como você pediu.",
  rotulos: ["Insônia", "Porta", "Espera", "Rua"],
  exemplos: [{"dur": 3, "fala": "Ele não consegue dormir", "mundo": "noite", "p1": "cidadao", "p2": "", "rosto": "pensativo", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele abre a porta devagar", "mundo": "frente_casa", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "perto", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ela espera sentada", "mundo": "interior", "p1": "mulher", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "lado", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "O grupo atravessa a rua", "mundo": "cidade", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}],
};
