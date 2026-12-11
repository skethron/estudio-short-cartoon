// ROTEIRO POR IA no formato do motor novo: a IA devolve as cenas em JSON (fala, cenário, gente com ação e rosto), o motor
// confere tudo contra o que sabe fazer (nada fora da lista entra) e ajusta durações.
import { ACOES, ROSTOS, type Historia, type Cena } from './historia';
import { MUNDOS } from './pintura';
import type { Ator } from './elenco';
import { OBJETOS, type Objeto } from './objetos';

declare global { interface Window { claude?: { use: (n: string) => Promise<any> } } }
const script = (src: string) => new Promise<void>((ok) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(); s.onerror = () => ok(); document.head.appendChild(s); });
// a IA: dentro do Claude, o próprio Claude; no computador, o conector do estúdio (ia.js: ChatGPT, Gemini, Llama, OpenRouter, Ollama)
export async function ia(): Promise<((p: string, o?: any) => Promise<{ text: string }>) | null> {
  if (!window.claude) await script('../ia.js');
  try { return window.claude ? await window.claude.use('sample') : null; } catch { return null; }
}
export const pedido = (tema: string, n = 8, elenco: Ator[] = [], objetos: Objeto[] = []) => `Você é roteirista de Shorts de desenho animado em português do Brasil. Escreva um Short sobre: "${tema}".
Regras: ${n} cenas; cada cena tem UMA fala curta do narrador (5 a 12 palavras, frase completa); gancho forte na primeira fala; final com uma frase que fica na cabeça.
Personagens disponíveis (só estes): "mira" (moça de capa amarela) e "theo" (homem adulto)${elenco.map((a) => ` e "${a.id}" (${a.nome})`).join('')}. Em "quem" use um desses nomes. No máximo 2 por cena.
Ações possíveis: ${ACOES.join(', ')}. Rostos: ${ROSTOS.join(', ')}. Cenários: ${MUNDOS.join(', ')}. lado: -1 esquerda, 0 meio, 1 direita (dois personagens: -1 e 1).
Objetos de cenário disponíveis (opcional, no máximo 2 por cena, com "lado" -1 ou 1): ${[...OBJETOS, ...objetos].map((o) => `"${o.id}" (${o.nome}${o.slot === 'ceu' ? ', no céu' : ''})`).join(', ')}. Só coloque o objeto se a fala falar dele. Com 2 personagens na cena só cabem objetos do céu.
Responda SÓ com JSON, sem texto antes ou depois, neste formato:
{"titulo":"...","cenas":[{"fala":"...","mundo":"campo","gente":[{"quem":"mira","acao":"andar","rosto":"contente","lado":-1}],"objetos":[{"ref":"casa","lado":1}]}]}`;

const um = <T extends string>(v: any, lista: readonly T[], padrao: T): T => (lista as readonly string[]).includes(v) ? v : padrao;
export function lerRoteiro(txt: string, estilo: string, elenco: Ator[] = [], objetos: Objeto[] = []): { h: Historia; titulo: string; avisos: string[] } {
  const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error('A IA não devolveu o roteiro no formato pedido.');
  const o = JSON.parse(txt.slice(i, j + 1)), avisos: string[] = [];
  const cenas: Cena[] = (Array.isArray(o.cenas) ? o.cenas : []).slice(0, 14).map((c: any, k: number) => {
    let gente = (Array.isArray(c.gente) ? c.gente : []).slice(0, 2).map((p: any) => ({ quem: (elenco.find((a) => a.id === p.quem)?.base ?? um(p.quem, ['mira', 'theo'] as const, 'mira')), ...(elenco.some((a) => a.id === p.quem) ? { ator: p.quem } : {}), acao: um(p.acao, ACOES, 'parado'), rosto: um(p.rosto, ROSTOS, 'neutro'), lado: [-1, 0, 1].includes(+p.lado) ? +p.lado as -1 : 0 }));
    if (!gente.length) { gente = [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }]; avisos.push(`cena ${k + 1}: sem personagem, pus a Mira`); }
    if (gente.length === 2 && gente[0].lado === gente[1].lado) { gente[0].lado = -1; gente[1].lado = 1; }
    if (!MUNDOS.includes(c.mundo)) avisos.push(`cena ${k + 1}: cenário "${c.mundo}" não existe, usei campo`);
    const fala = String(c.fala || '').trim().slice(0, 140), palavras = fala.split(/\s+/).filter(Boolean).length;
    const objs = (Array.isArray(c.objetos) ? c.objetos : []).filter((x: any) => [...OBJETOS, ...objetos].some((o) => o.id === x?.ref)).slice(0, 2).map((x: any) => ({ ref: x.ref, lado: +x.lado > 0 ? 1 : -1 }));
    return { dur: Math.max(2, Math.min(6, palavras * .42 + .8)), fala, mundo: um(c.mundo, MUNDOS, 'campo'), gente, ...(objs.length ? { objetos: objs } : {}) };
  }).filter((c: Cena) => c.fala);
  if (!cenas.length) throw new Error('O roteiro veio sem cenas.');
  return { h: { estilo, cenas, elenco, objetos }, titulo: String(o.titulo || ''), avisos };
}
export async function criaRoteiro(tema: string, estilo: string, prog: (m: string) => void, elenco: Ator[] = [], objetos: Objeto[] = []) {
  const s = await ia(); if (!s) throw new Error('Nenhuma IA conectada. Abra o estúdio no Claude, ou no computador com uma IA ligada no conector.');
  let erro: unknown = null;
  for (let t = 1; t <= 2; t++) { prog(t === 1 ? 'A IA está escrevendo o roteiro…' : 'Pedindo de novo no formato certo…');
    try { const r = await s(pedido(tema, 8, elenco, objetos), { modelTier: 'default', cache: false, nivel: 'forte', etapa: 'cenas' }); return lerRoteiro(r.text || '', estilo, elenco, objetos); } catch (e) { erro = e; } }
  throw erro;
}
