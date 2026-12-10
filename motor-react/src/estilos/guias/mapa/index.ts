// Módulo do estilo "Documentário de mapa" — guia completo em ./guia.md (02-guia-documentario.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'mapa', nome: "Documentário de mapa", guia: '02-guia-documentario',
  frase: "Mapa de papel antigo visto de cima, sem personagens e sem corte: a câmera chega no país, a linha vermelha liga dois lugares, a data no canto e o número numa tarja amarela.",
  nota: "",
  rotulos: ["País", "Rota", "Data", "Distância"],
  exemplos: [{"dur": 3, "fala": "Em 1500 Portugal olha o mar", "mundo": "dia", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "Portugal · 1500", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "São 7 mil quilômetros até o Brasil", "mundo": "dia", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "Portugal > Brasil", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Roma domina a Itália", "mundo": "dia", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "Itália · 27 a.C.", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "O Japão fica a 18 mil km", "mundo": "dia", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "longe", "placa": "Brasil > Japão", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}],
};
