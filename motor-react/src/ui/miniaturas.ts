import { MAOS } from '../motor/maos';
import { BONECOS } from '../motor/bonecos';
import { TECNICAS } from '../motor/pintura';

export type ItemEstilo = { id: string; nome: string; nota: string };
export const GRUPOS: { titulo: string; itens: ItemEstilo[] }[] = [
  { titulo: 'Ilustração por IA de imagem', itens: [{ id: 'zelva', nome: 'Zelva', nota: 'Ilustração a traço de nanquim, cor chapada e luz dourada. Gerada por IA de imagem (Gemini ou ChatGPT) a partir da folha de estilo do Zelva.' }] },
  { titulo: 'Personagem desenhado do zero', itens: BONECOS.map((b) => ({ id: 'boneco:' + b.id, nome: b.nome.replace(/ \(.*/, ''), nota: b.nome + ': ' + b.nota })) },
  { titulo: 'Mãos do anidoodle (traço e forma próprios)', itens: MAOS.map((m) => ({ id: 'mao:' + m.id, nome: m.nome, nota: m.nome + ': ' + m.nota })) },
  { titulo: 'Pintura do huashu (16 técnicas)', itens: TECNICAS.map((t) => ({ id: t.id, nome: t.nome.replace(/ \(.*/, ''), nota: t.nome + ': a cena inteira pintada pincelada por pincelada nessa técnica.' })) },
];
export { ITENS_GUIAS } from '../motor/guias';
export const TODOS: ItemEstilo[] = GRUPOS.flatMap((g) => g.itens);
export const COLS = 7, CW = 180, CH = 320;
/** posição da miniatura na folha `miniaturas.jpg` (7 colunas de 180×320) */
export const posMini = (id: string) => { const k = TODOS.findIndex((x) => x.id === id); return k < 0 ? null : { x: (k % COLS) * CW, y: Math.floor(k / COLS) * CH }; };
