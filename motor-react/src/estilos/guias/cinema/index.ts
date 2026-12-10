// Módulo do estilo "História 2D de cinema" — guia completo em ./guia.md (07-guia-cinema-2d.md, enviado pelo dono do estúdio).
// Desenho: o motor dos 7 guias (motor-legado.html), que aplica os números medidos no guia: plano, câmera, cor, legenda, transição e som.
import type { EstiloGuia } from '../tipos';
export const estilo: EstiloGuia = {
  id: 'cinema', nome: "História 2D de cinema", guia: '07-guia-cinema-2d',
  frase: "Ilustração 2D com traço fino de nanquim e cor chapada, gente caricata, câmera de cinema com viagens rápidas, luz quente contra sombra fria, legenda amarela.",
  nota: "",
  rotulos: ["Cidade", "Porta", "Sentada", "Parque"],
  exemplos: [{"dur": 3, "fala": "Todo mundo da cidade aplaudiu", "mundo": "cidade", "p1": "cidadao", "p2": "", "rosto": "contente", "pose": "aberto", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele abriu a porta de casa", "mundo": "frente_casa", "p1": "cidadao", "p2": "", "rosto": "neutro", "pose": "repouso", "camera": "perto", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ela sentou na cadeira e pensou", "mundo": "interior", "p1": "mulher", "p2": "", "rosto": "pensativo", "pose": "repouso", "camera": "lado", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}, {"dur": 3, "fala": "Ele pulou de alegria no parque", "mundo": "parque", "p1": "cidadao", "p2": "", "rosto": "euforia", "pose": "repouso", "camera": "longe", "placa": "", "parado": false, "mov": "", "obj": "", "vis": {"postura": "em_pe", "itens": []}}],
};
