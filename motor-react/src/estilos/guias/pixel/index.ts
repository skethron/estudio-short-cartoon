// Módulo do estilo "Explicativo 3D em pixel" — guia completo em ./guia.md (03-guia-explicativo-pixel.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'pixel', nome: "Explicativo 3D em pixel", guia: '03-guia-explicativo-pixel',
  frase: "Um objeto do dia a dia em 3D pixelado, com paleta fixa e pontilhado; câmera que gira de parada em parada, faixas e etiquetas em maiúsculas na batida. Ninguém fala.",
  nota: "",
  rotulos: ["Trator", "Cofre", "Cadeira", "Poste"],
  exemplos: [{"dur": 3, "fala": "COMO FUNCIONA UM TRATOR?", "mundo": "campo", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "8 TONELADAS", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": [{"nome": "trator", "tamanho": 0, "onde": "lado", "qtd": 1}]}}, {"dur": 3, "fala": "O COFRE TEM 3 TRAVAS", "mundo": "banco", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": [{"nome": "cofre", "tamanho": 0, "onde": "lado", "qtd": 1}]}}, {"dur": 3, "fala": "A CADEIRA AGUENTA 100 KG", "mundo": "interior", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": [{"nome": "cadeira", "tamanho": 0, "onde": "lado", "qtd": 1}]}}, {"dur": 3, "fala": "O POSTE ACENDE SOZINHO", "mundo": "rua", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": [{"nome": "poste", "tamanho": 0, "onde": "lado", "qtd": 1}]}}],
};
