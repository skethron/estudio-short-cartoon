// Módulo do estilo "3D realista (pergunta)" — guia completo em ./guia.md (05-guia-3d-realista.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'realista', nome: "3D realista (pergunta)", guia: '05-guia-3d-realista',
  frase: "Uma pergunta só, respondida com imagem: personagem pintado com volume, materiais com brilho, fundo desfocado, câmera que nunca para e troca de assunto num chicote.",
  nota: "",
  rotulos: ["Cidade", "Praia", "Objeto", "Parque"],
  exemplos: [{"dur": 3, "fala": "E se a cidade parasse?", "mundo": "cidade", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Quanto pesa uma onda?", "mundo": "praia", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "lado", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Quanto tempo dura uma cadeira?", "mundo": "interior", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "perto", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": [{"nome": "cadeira", "tamanho": 0, "onde": "lado", "qtd": 1}]}}, {"dur": 3, "fala": "E se o parque fosse infinito?", "mundo": "parque", "p1": "cidadao", "p2": "", "rosto": "chocado", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}],
};
