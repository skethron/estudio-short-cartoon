// Módulo do estilo "História de blocos" — guia completo em ./guia.md (04-guia-historia-de-blocos.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'blocos', nome: "História de blocos", guia: '04-guia-historia-de-blocos',
  frase: "Um narrador conta, sem rir, a regra absurda de uma cidade, mostrada ao pé da letra por bonecos de bloco; câmera baixa avançando, cortes secos, pílula preta na legenda.",
  nota: "",
  rotulos: ["Cidade", "Porta", "Sentada", "Parque"],
  exemplos: [{"dur": 3, "fala": "Todo mundo da cidade aplaudiu", "mundo": "cidade", "p1": "cidadao", "p2": "", "rosto": "contente", "pose": "aberto", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele abriu a porta de casa", "mundo": "frente_casa", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "perto", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ela sentou na cadeira e pensou", "mundo": "interior", "p1": "mulher", "p2": "", "rosto": "pensativo", "pose": "repouso", "camera": "lado", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele pulou de alegria no parque", "mundo": "parque", "p1": "cidadao", "p2": "", "rosto": "euforia", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}],
};
