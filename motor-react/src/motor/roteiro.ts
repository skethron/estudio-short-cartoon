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
    return { dur: Math.max(2, Math.min(6, palavras * .42 + .8)), fala, mundo: um(c.mundo, MUNDOS, 'campo'), gente, ...(objs.length ? { objetos: objs } : {}), ...(['gancho', 'desenvolvimento', 'fecho'].includes(c.bloco) ? { bloco: c.bloco } : {}) };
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

// ================= ROTEIRO COM APROVAÇÃO (estudo da Fábrica de Canais) =================
export type Pedido = { canal?: string; modo: 'tema' | 'assuntos' | 'roteiro' | 'narracao'; tema: string; dur: number; lingua: string; titulo?: string; tese?: string; publico?: string; tom?: string };
export type Rascunho = { titulo: string; tese: string; pergunta: string; capa: { texto: string; ideia: string }; titulos: string[]; h: Historia; dur: number };
export const LINGUAS = ['Português (Brasil)', 'English', 'Español', 'Français', 'Deutsch', 'Italiano'];
const json = (t: string) => { const i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i < 0 || j < i) throw new Error('A IA não devolveu o formato pedido.'); return JSON.parse(t.slice(i, j + 1)); };
const chama = async (p: string, etapa: string, nivel = 'forte') => { const s = await ia(); if (!s) throw new Error('Nenhuma IA conectada. Abra o estúdio no Claude, ou ligue uma IA no conector. Os modos "Já tenho o roteiro" e "Já tenho a narração" funcionam sem IA.'); return (await s(p, { modelTier: 'default', cache: false, nivel, etapa })).text || ''; };
const palavras = (t: string) => t.split(/\s+/).filter(Boolean).length;
export const durDe = (fala: string) => Math.max(2, Math.min(6, palavras(fala) * .42 + .8));

export async function criaRascunho(p: Pedido, estilo: string, prog: (m: string) => void, elenco: Ator[] = [], objetos: Objeto[] = []): Promise<Rascunho> {
  const n = Math.max(4, Math.min(24, Math.round(p.dur / 4.2)));
  prog('A IA está escrevendo o roteiro…');
  const base = pedido(p.tema, n, elenco, objetos).replace(/Escreva um Short sobre: "[^"]*"\./, `Escreva um Short de cerca de ${p.dur} segundos sobre: "${p.tema}".`);
  const pedidoFinal = base + `\nIdioma das falas: ${p.lingua}.${p.titulo ? `\nTítulo já escolhido (use-o como promessa): "${p.titulo}".` : ''}${p.tese ? `\nTese: ${p.tese}.` : ''}${p.publico ? `\nPúblico: ${p.publico}.` : ''}${p.tom ? `\nTom: ${p.tom}.` : ''}${p.canal ? `\nPadrão do canal (siga):\n${p.canal}` : ''}
Além das cenas, devolva: "tese" (a ideia central em uma frase), "pergunta" (a pergunta que prende o espectador até o fim), "capa" {"texto":"palavras curtas para a capa","ideia":"o que aparece na imagem da capa"}, "titulos" (4 títulos alternativos) e, em cada cena, "bloco": "gancho" (primeira cena), "desenvolvimento" ou "fecho" (última cena). A primeira fala é o gancho: curta e com tensão. Nada de saudação nem pedido de inscrição. A última fala fecha a ideia e deixa uma frase que fica na cabeça.
Formato extra: {"titulo":"...","tese":"...","pergunta":"...","capa":{"texto":"...","ideia":"..."},"titulos":["..."],"cenas":[...]}`;
  let erro: unknown = null;
  for (let t = 1; t <= 2; t++) { try { const txt = await chama(pedidoFinal, 'rascunho'), o = json(txt), r = lerRoteiro(txt, estilo, elenco, objetos);
      return { titulo: String(o.titulo || p.titulo || p.tema).slice(0, 120), tese: String(o.tese || ''), pergunta: String(o.pergunta || ''), capa: { texto: String(o.capa?.texto || o.titulo || '').slice(0, 60), ideia: String(o.capa?.ideia || '') }, titulos: (Array.isArray(o.titulos) ? o.titulos : []).map(String).slice(0, 5), h: r.h, dur: p.dur }; }
    catch (e) { erro = e; prog('Pedindo de novo no formato certo…'); } }
  throw erro;
}
export async function sugereTitulos(p: Pedido): Promise<{ titulo: string; capa: string }[]> {
  const o = json(await chama(`Dê 5 títulos fortes para um Short de ${p.dur} s sobre "${p.tema}", em ${p.lingua}. Cada título promete algo concreto, sem exagero falso. Para cada um, uma frase curta de capa (até 5 palavras). Responda SÓ JSON: {"itens":[{"titulo":"...","capa":"..."}]}`, 'titulos', 'leve'));
  return (Array.isArray(o.itens) ? o.itens : []).slice(0, 5).map((x: any) => ({ titulo: String(x.titulo || ''), capa: String(x.capa || '') })).filter((x: any) => x.titulo);
}
// ideias de assunto da IA. NÃO há dados de audiência aqui: são ideias, não medições.
export async function sugereAssuntos(nicho: string, lingua: string): Promise<{ titulo: string; porque: string; abordagem: string }[]> {
  const o = json(await chama(`Sugira 6 assuntos para Shorts no nicho "${nicho}", em ${lingua}. Para cada um: "titulo", "porque" (por que costuma prender o público, sem inventar números) e "abordagem" (como contar em 60 s). Responda SÓ JSON: {"itens":[{"titulo":"...","porque":"...","abordagem":"..."}]}`, 'assuntos', 'leve'));
  return (Array.isArray(o.itens) ? o.itens : []).slice(0, 6).map((x: any) => ({ titulo: String(x.titulo || ''), porque: String(x.porque || ''), abordagem: String(x.abordagem || '') })).filter((x: any) => x.titulo);
}
export async function reescreveTrecho(fala: string, pedidoDoUsuario: string, contexto: string): Promise<string> {
  const o = json(await chama(`Reescreva SÓ esta fala de narração conforme o pedido, mantendo o idioma e de 5 a 14 palavras.\nFala atual: "${fala}"\nPedido: ${pedidoDoUsuario}\nContexto (falas vizinhas): ${contexto}\nResponda SÓ JSON: {"fala":"..."}`, 'trecho', 'leve'));
  const f = String(o.fala || '').trim(); if (!f) throw new Error('A IA não devolveu a nova fala.'); return f.slice(0, 160);
}
// "já tenho o roteiro": divide o texto em frases e junta em cenas de ~4 s. Sem IA.
export function dividirRoteiro(texto: string, estilo: string, titulo = ''): Rascunho {
  const frases = texto.replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
  if (!frases.length) throw new Error('Cole o texto do roteiro.');
  const falas: string[] = []; let acc = '';
  for (const f of frases) { if (acc && palavras(acc + ' ' + f) > 14) { falas.push(acc); acc = f; } else acc = acc ? acc + ' ' + f : f; } if (acc) falas.push(acc);
  const mundos = MUNDOS, cenas: Cena[] = falas.map((fala, i) => ({ dur: durDe(fala), fala, mundo: mundos[(i >> 1) % 4], gente: [{ quem: i % 2 ? 'theo' : 'mira', acao: i % 3 === 0 ? 'andar' : 'parado', rosto: 'neutro', lado: 0 }], bloco: i === 0 ? 'gancho' : i === falas.length - 1 ? 'fecho' : 'desenvolvimento' } as Cena));
  const dur = cenas.reduce((a, c) => a + c.dur, 0);
  return { titulo: titulo || falas[0].slice(0, 70), tese: '', pergunta: '', capa: { texto: (titulo || falas[0]).slice(0, 40), ideia: '' }, titulos: [], h: { estilo, cenas }, dur };
}
// as conferências de retenção (locais, sem IA): o que a Fábrica de Canais confere, ajustado para um Short
const pal = (alts: string) => new RegExp('(?<![\\p{L}])(?:' + alts + ')(?![\\p{L}])', 'iu');   // \\b não funciona com acento
export type Conf = { ok: boolean; texto: string; nota: string };
const PARADAS = new Set(['para', 'como', 'mais', 'sobre', 'esse', 'essa', 'este', 'esta', 'uma', 'que', 'com', 'dos', 'das', 'por', 'the', 'and']);
export function conferencia(r: Rascunho): Conf[] {
  const cs = r.h.cenas; if (!cs.length) return []; let t = 0; const ate = (s: number) => { t = 0; return cs.filter((c) => { const ok = t < s; t += c.dur; return ok; }); };
  const chave = (r.titulo.toLowerCase().match(/\p{L}{4,}/gu) ?? []).filter((x) => !PARADAS.has(x)), primeiras = ate(15).map((c) => c.fala.toLowerCase()).join(' ');
  const saud = pal('ol[áa]|oi,? pessoal|bem[- ]vind[oa]s?|inscreva|se inscreva|deixe seu like|curta o v[ií]deo|ativ[ea] o sino|hello everyone|subscribe'), tmp = ate(Math.max(30, r.dur / 2)).map((c) => c.fala).join(' ');
  const meio = cs.slice(Math.floor(cs.length * .35), Math.ceil(cs.length * .8)).map((c) => c.fala).join(' '), ult = cs[cs.length - 1].fala, primeira = cs[0].fala;
  const total = cs.reduce((a, c) => a + c.dur, 0), longas = cs.filter((c) => palavras(c.fala) < 4 || palavras(c.fala) > 16).length;
  return [
    { ok: !chave.length || chave.some((k) => primeiras.includes(k)), texto: 'A promessa do título aparece nos primeiros 15 s', nota: chave.length ? `palavras do título: ${chave.slice(0, 4).join(', ')}` : 'sem título para conferir' },
    { ok: !saud.test(tmp), texto: 'Sem saudação nem pedido de inscrição no começo', nota: 'comece pelo assunto, não por “olá”' },
    { ok: palavras(primeira) <= 14 && (/[?!]|\d/.test(primeira) || pal('mas|até|ninguém|nunca|segredo|erro|sem|só|ainda|sumiu|perdeu|desapareceu|descobriu|mentira|verdade|medo|impossível|proibido|morreu').test(primeira)), texto: 'O gancho é curto e cria tensão', nota: `primeira fala: ${palavras(primeira)} palavras` },
    { ok: pal('mas|por[ée]m|até que|de repente|s[óo] que|foi aí|então|but|until|suddenly').test(meio), texto: 'Há uma virada no meio da história', nota: 'um “mas”, “até que”, “de repente”' },
    { ok: !pal('obrigad[oa]|até a próxima|tchau|thanks for watching').test(ult) && palavras(ult) >= 4, texto: 'O final fecha a ideia, sem despedida vazia', nota: 'termine numa frase que fica na cabeça' },
    { ok: longas === 0, texto: 'Todas as falas têm de 4 a 16 palavras', nota: longas ? `${longas} fala(s) fora da faixa` : 'ok' },
    { ok: Math.abs(total - r.dur) <= r.dur * .3, texto: 'A duração fica perto do pedido (±30%)', nota: `${Math.round(total)} s de ${r.dur} s` },
  ];
}
