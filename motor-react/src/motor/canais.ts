// CANAIS: um perfil guarda o jeito do vídeo (narrador, tom, regras, voz, estilo, legenda, ritmo, música). Todo vídeo novo sai no padrão do canal.
// Mudar o padrão cria uma nova VERSÃO; as anteriores ficam guardadas e podem ser restauradas.
import type { LegendaCfg } from './camadas';
import { ia } from './roteiro';
export type PadraoCanal = { lingua: string; narrador: string; tom: string; comoAvanca: string; comoTermina: string; regras: string; evita: string; voz: string; estilo: string; legenda: LegendaCfg; ritmo: number; musica: boolean; efeitos: boolean; dur: number };
export type Canal = { id: string; nome: string; nicho: string; versao: number; padrao: PadraoCanal; antigas: { versao: number; em: number; padrao: PadraoCanal }[]; videos: number };
export const PADRAO_NOVO = (): PadraoCanal => ({ lingua: 'Português (Brasil)', narrador: '', tom: '', comoAvanca: '', comoTermina: '', regras: '', evita: '', voz: 'antonio', estilo: 'vg', legenda: { estilo: 'padrao', fonte: '', tam: 58, linhas: 1, y: .84, maiusc: false }, ritmo: 4, musica: true, efeitos: true, dur: 60 });
const CH = 'motor_canais';
export const canais = (): Canal[] => { try { return JSON.parse(localStorage.getItem(CH) || '[]'); } catch { return []; } };
export const gravaCanais = (l: Canal[]) => localStorage.setItem(CH, JSON.stringify(l));
export const novoCanal = (nome: string, nicho: string, lingua?: string): Canal => ({ id: 'c' + Date.now().toString(36), nome, nicho, versao: 1, padrao: { ...PADRAO_NOVO(), ...(lingua ? { lingua } : {}) }, antigas: [], videos: 0 });
/** salva o padrão; se algo mudou, a versão sobe e a anterior fica guardada */
export function salvaPadrao(c: Canal, p: PadraoCanal): Canal { if (JSON.stringify(c.padrao) === JSON.stringify(p)) return c; return { ...c, versao: c.versao + 1, padrao: p, antigas: [{ versao: c.versao, em: Date.now(), padrao: c.padrao }, ...c.antigas].slice(0, 10) }; }
export const regrasDoCanal = (c: Canal) => [c.padrao.narrador && `Narrador: ${c.padrao.narrador}`, c.padrao.tom && `Tom: ${c.padrao.tom}`, c.padrao.comoAvanca && `Como o vídeo avança: ${c.padrao.comoAvanca}`, c.padrao.comoTermina && `Como o vídeo termina: ${c.padrao.comoTermina}`, c.padrao.regras && `Regras do canal:\n${c.padrao.regras}`, c.padrao.evita && `O canal evita:\n${c.padrao.evita}`].filter(Boolean).join('\n');
// "modelar": a IA lê a descrição/transcrição de um vídeo de referência (colada pela pessoa) e propõe o padrão, com o porquê de cada item. Não mede o vídeo em si.
export async function modela(texto: string): Promise<{ campo: keyof PadraoCanal; valor: string; porque: string }[]> {
  const s = await ia(); if (!s) throw new Error('Nenhuma IA conectada.');
  const r = await s(`Leia a descrição ou transcrição de um vídeo de referência e proponha o PADRÃO de um canal parecido, sem copiar o conteúdo. Para cada item dê o "porque" em uma frase curta que cite o que você leu.
Campos: narrador (quem conta e de que jeito), tom, comoAvanca, comoTermina, regras (uma por linha), evita (uma por linha).
Responda SÓ JSON: {"itens":[{"campo":"narrador","valor":"...","porque":"..."}]}
Texto do vídeo de referência:
"""${texto.slice(0, 6000)}"""`, { modelTier: 'default', cache: false, nivel: 'forte', etapa: 'modelar' });
  const t = r.text || '', i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i < 0 || j < i) throw new Error('A IA não devolveu o padrão no formato pedido.');
  const ok = ['narrador', 'tom', 'comoAvanca', 'comoTermina', 'regras', 'evita'];
  return (JSON.parse(t.slice(i, j + 1)).itens ?? []).filter((x: any) => ok.includes(x.campo) && x.valor).map((x: any) => ({ campo: x.campo, valor: String(x.valor), porque: String(x.porque || '') }));
}
