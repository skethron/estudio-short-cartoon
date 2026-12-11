// OBJETOS E CENÁRIOS NOVOS: um objeto é uma lista de formas simples (retângulo, elipse, triângulo, polígono, linha) numa caixa de
// 100×100. Há uma biblioteca pronta e a IA cria objetos NOVOS a partir de uma descrição ("uma padaria", "um farol"). Cada estilo
// aplica o seu tratamento (pixel, tinta, preto e branco, traço grosso…) ao desenhar o objeto sobre o quadro.
// Limite honesto: o objeto é desenhado por cima do quadro, nas laterais (ou no céu), então fica fora de onde estão as pessoas.
import { ia } from './roteiro';

export type Forma = { t: 'ret' | 'elipse' | 'tri' | 'poli' | 'linha'; c: string; x?: number; y?: number; w?: number; h?: number; pts?: number[][]; sem?: boolean };   // sem: sem contorno
export type Objeto = { id: string; nome: string; slot: 'chao' | 'ceu'; formas: Forma[] };
export type ObjetoNaCena = { ref: string; lado: -1 | 1 };   // ref: id de OBJETOS (biblioteca) ou de Historia.objetos (criados)
const R = (c: string, x: number, y: number, w: number, h: number, sem = false): Forma => ({ t: 'ret', c, x, y, w, h, sem });
const E = (c: string, x: number, y: number, w: number, h: number, sem = false): Forma => ({ t: 'elipse', c, x, y, w, h, sem });
const T = (c: string, p: number[][]): Forma => ({ t: 'tri', c, pts: p });
const P = (c: string, p: number[][]): Forma => ({ t: 'poli', c, pts: p });
const L = (c: string, p: number[][]): Forma => ({ t: 'linha', c, pts: p });
const janela = (x: number, y: number, s = 12) => [R('#9fd3ea', x, y, s, s), L('#ffffff', [[x + s / 2, y], [x + s / 2, y + s]])];

export const OBJETOS: Objeto[] = [
  { id: 'casa', nome: 'Casa', slot: 'chao', formas: [R('#e8c88a', 12, 45, 76, 50), T('#b8473a', [[4, 47], [50, 12], [96, 47]]), R('#8a5a3a', 42, 65, 16, 30), ...janela(18, 56), ...janela(70, 56), R('#c9ae7a', 70, 18, 8, 16)] },
  { id: 'padaria', nome: 'Padaria', slot: 'chao', formas: [R('#f2d8a8', 8, 30, 84, 65), R('#8a4a2a', 4, 22, 92, 12), P('#d94a3a', [[10, 34], [90, 34], [96, 48], [4, 48]]), R('#fff1cf', 14, 54, 30, 26), E('#d8943a', 22, 62, 14, 8), E('#d8943a', 32, 66, 8, 6), R('#8a5a3a', 58, 52, 26, 43), E('#ffffff', 36, 8, 28, 12), L('#8a4a2a', [[40, 14], [60, 14]])] },
  { id: 'farol', nome: 'Farol', slot: 'chao', formas: [P('#f4f0e6', [[34, 95], [66, 95], [58, 30], [42, 30]]), P('#d9453a', [[37, 70], [63, 70], [60, 55], [40, 55]]), P('#d9453a', [[41, 42], [59, 42], [58, 30], [42, 30]]), R('#3a3a44', 38, 20, 24, 10), R('#ffe27a', 41, 22, 18, 7), T('#3a3a44', [[36, 20], [50, 6], [64, 20]]), R('#8a6a4a', 44, 80, 12, 15), P('#7a8a6a', [[10, 95], [30, 84], [70, 84], [90, 95]])] },
  { id: 'arvore', nome: 'Árvore grande', slot: 'chao', formas: [R('#7a5230', 44, 50, 12, 45), E('#3f9a4a', 20, 8, 60, 50), E('#4aab55', 8, 28, 40, 36), E('#4aab55', 52, 28, 40, 36)] },
  { id: 'carro', nome: 'Carro', slot: 'chao', formas: [R('#d83a3a', 6, 52, 88, 26), P('#d83a3a', [[24, 52], [34, 30], [68, 30], [80, 52]]), P('#9fd3ea', [[30, 50], [37, 34], [49, 34], [49, 50]]), P('#9fd3ea', [[53, 50], [53, 34], [66, 34], [74, 50]]), E('#222222', 16, 66, 22, 22), E('#aaaaaa', 22, 72, 10, 10), E('#222222', 62, 66, 22, 22), E('#aaaaaa', 68, 72, 10, 10)] },
  { id: 'banco', nome: 'Banco de praça', slot: 'chao', formas: [R('#8a5a3a', 12, 50, 76, 8), R('#8a5a3a', 12, 36, 76, 8), R('#444444', 18, 58, 6, 30), R('#444444', 76, 58, 6, 30)] },
  { id: 'mesa', nome: 'Mesa com xícara', slot: 'chao', formas: [R('#a8743e', 8, 50, 84, 8), R('#7a5230', 16, 58, 7, 36), R('#7a5230', 77, 58, 7, 36), R('#ffffff', 42, 36, 16, 14), R('#6b4430', 44, 38, 12, 4, true), L('#ffffff', [[60, 40], [66, 44]])] },
  { id: 'poste', nome: 'Poste de luz', slot: 'chao', formas: [R('#3a3a44', 47, 20, 6, 75), R('#3a3a44', 47, 20, 22, 5), E('#ffe27a', 62, 24, 16, 12), R('#3a3a44', 40, 90, 20, 5)] },
  { id: 'barraca', nome: 'Barraca de acampar', slot: 'chao', formas: [T('#e8832a', [[6, 92], [50, 20], [94, 92]]), T('#a85a1a', [[38, 92], [50, 54], [62, 92]]), L('#5a3a1a', [[50, 20], [50, 10]])] },
  { id: 'placa', nome: 'Placa', slot: 'chao', formas: [R('#7a5230', 46, 40, 8, 55), R('#f2e2b8', 14, 12, 72, 34), L('#3a2a1a', [[24, 24], [76, 24]]), L('#3a2a1a', [[24, 34], [62, 34]])] },
  { id: 'foguete', nome: 'Foguete', slot: 'chao', formas: [P('#f4f4f8', [[50, 6], [64, 30], [64, 78], [36, 78], [36, 30]]), E('#4aa8e8', 42, 34, 16, 16), T('#d9453a', [[36, 52], [20, 84], [36, 78]]), T('#d9453a', [[64, 52], [80, 84], [64, 78]]), T('#ffb32a', [[40, 78], [60, 78], [50, 98]])] },
  { id: 'balao', nome: 'Balão de ar quente', slot: 'ceu', formas: [E('#e84a6a', 18, 4, 64, 58), P('#f2c230', [[34, 12], [66, 12], [58, 58], [42, 58]]), L('#5a3a1a', [[34, 60], [42, 78]]), L('#5a3a1a', [[66, 60], [58, 78]]), R('#8a5a3a', 40, 78, 20, 14)] },
  { id: 'nuvem', nome: 'Nuvem', slot: 'ceu', formas: [E('#ffffff', 8, 40, 84, 36, true), E('#ffffff', 20, 22, 36, 40, true), E('#ffffff', 46, 14, 36, 46, true)] },
  { id: 'aviao', nome: 'Avião', slot: 'ceu', formas: [E('#f4f4f8', 6, 38, 88, 22), T('#d9453a', [[14, 40], [8, 18], [26, 40]]), P('#4a6ab0', [[44, 48], [64, 48], [36, 78], [30, 78]]), E('#4aa8e8', 66, 42, 14, 8)] },
  { id: 'lua', nome: 'Lua', slot: 'ceu', formas: [E('#f4f0c8', 14, 14, 72, 72), E('#e2dca8', 34, 30, 14, 14, true), E('#e2dca8', 56, 54, 18, 18, true)] },
  { id: 'sol', nome: 'Sol', slot: 'ceu', formas: [E('#ffd23a', 20, 20, 60, 60), L('#ffb32a', [[50, 2], [50, 14]]), L('#ffb32a', [[50, 86], [50, 98]]), L('#ffb32a', [[2, 50], [14, 50]]), L('#ffb32a', [[86, 50], [98, 50]])] },
];
export const objetoDe = (id: string, criados?: Objeto[]) => criados?.find((o) => o.id === id) ?? OBJETOS.find((o) => o.id === id);

// tratamento por estilo: o objeto é desenhado no mesmo "jeito" do estilo escolhido
type Trat = { larg: number; tinta: string; filtro?: string; pixel?: number; cinza?: boolean };
function tratamento(estilo: string): Trat {
  if (estilo === 'mao:pixel' || estilo === 'mao:brick') return { larg: 1, tinta: '#16103a', pixel: estilo === 'mao:pixel' ? 7 : 9 };
  if (estilo === 'boneco:mangueira') return { larg: 3, tinta: '#1a1a1a', cinza: true, filtro: 'grayscale(1) contrast(1.15)' };
  if (estilo === 'boneco:haring') return { larg: 7, tinta: '#000', filtro: 'saturate(1.6) contrast(1.2)' };
  if (estilo === 'mao:woodcut') return { larg: 6, tinta: '#1f1b18', filtro: 'saturate(.75) contrast(1.15)' };
  if (estilo === 'mao:scratch') return { larg: 4, tinta: '#f2efe6', filtro: 'grayscale(.4) brightness(.85)' };
  if (estilo === 'mao:sumi' || estilo === 'ink' || estilo === 'mao:pencil') return { larg: 4, tinta: '#2a2622', filtro: 'grayscale(.9)' };
  if (estilo === 'mao:marker' || estilo === 'pop') return { larg: 6, tinta: '#140c18', filtro: 'saturate(1.5)' };
  if (['cave', 'egypt', 'greek', 'mosaic', 'glass', 'ren', 'ukiyo', 'cub', 'mond', 'cut', 'pixel', 'imp', 'point', 'vg'].includes(estilo)) return { larg: estilo === 'mond' || estilo === 'cut' ? 5 : 3, tinta: '#241a14', filtro: estilo === 'imp' || estilo === 'point' || estilo === 'vg' ? 'blur(1.2px) saturate(1.2)' : estilo === 'cave' ? 'sepia(.8) contrast(.9)' : 'saturate(.9)' };
  return { larg: 4, tinta: '#2a2420' };
}
function caminho(ctx: CanvasRenderingContext2D, f: Forma, S: number, ox: number, oy: number) {
  const X = (v = 0) => ox + v * S, Y = (v = 0) => oy + v * S; ctx.beginPath();
  if (f.t === 'ret') ctx.rect(X(f.x), Y(f.y), (f.w ?? 0) * S, (f.h ?? 0) * S);
  else if (f.t === 'elipse') ctx.ellipse(X((f.x ?? 0) + (f.w ?? 0) / 2), Y((f.y ?? 0) + (f.h ?? 0) / 2), (f.w ?? 0) * S / 2, (f.h ?? 0) * S / 2, 0, 0, 7);
  else (f.pts ?? []).forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])));
  if (f.t === 'tri' || f.t === 'poli') ctx.closePath();
}
/** desenha o objeto com a base apoiada em (cx, base) e `tam` px de altura/largura */
export function desenhaObjeto(ctx: CanvasRenderingContext2D, o: Objeto, estilo: string, cx: number, base: number, tam: number) {
  const tr = tratamento(estilo), esc = tr.pixel ? 1 / tr.pixel : 1, N = Math.ceil(tam * esc) + 4, cv = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = cv.getContext('2d')!, S = (N - 4) / 100;
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const f of o.formas) { caminho(g, f, S, 2, 2);
    if (f.t === 'linha') { g.strokeStyle = f.c; g.lineWidth = Math.max(1, tr.larg * esc * .8); g.stroke(); continue; }
    g.fillStyle = f.c; g.fill(); if (!f.sem) { g.strokeStyle = tr.tinta; g.lineWidth = Math.max(1, tr.larg * esc); g.stroke(); } }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (tr.filtro) ctx.filter = tr.filtro; if (tr.pixel) ctx.imageSmoothingEnabled = false;
  const k = tam / (100 * S), x = cx - tam / 2 - 2 * k, y = (o.slot === 'chao' ? base - tam : base - tam / 2) - 2 * k;
  if (o.slot === 'chao') { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(cx, base - 4, tam * .36, tam * .04, 0, 0, 7); ctx.fill(); }
  ctx.drawImage(cv, x, y, N * k, N * k); ctx.restore();
}
/** os objetos de uma cena, nas laterais (chão) ou no céu. Com duas pessoas, ou alguém andando/correndo, só cabe objeto no céu. */
export function desenhaObjetosDaCena(ctx: CanvasRenderingContext2D, estilo: string, objs: ObjetoNaCena[] | undefined, criados: Objeto[] | undefined, semChao: boolean) {
  if (!objs?.length) return;
  for (const n of objs.slice(0, 2)) { const o = objetoDe(n.ref, criados); if (!o) continue; const esq = n.lado < 0;
    if (o.slot === 'ceu') desenhaObjeto(ctx, o, estilo, esq ? 250 : 830, 420, 340);
    else if (!semChao) desenhaObjeto(ctx, o, estilo, esq ? 175 : 905, estilo.startsWith('mao:') ? 1650 : estilo === 'boneco:haring' ? 1550 : 1350, 400); }
}

// a IA cria um objeto novo a partir de uma descrição
export async function criaObjetoIA(desc: string): Promise<Omit<Objeto, 'id'>> {
  const s = await ia(); if (!s) throw new Error('Nenhuma IA conectada. Use os objetos prontos.');
  const r = await s(`Desenhe com formas simples, vistas de FRENTE, este objeto ou construção para um desenho animado: "${desc}".
Caixa de 100×100 (x para a direita, y para BAIXO; a base do objeto fica em y=95). Formas possíveis (campos entre chaves):
{"t":"ret","c":"#hex","x":0,"y":0,"w":10,"h":10} retângulo; {"t":"elipse","c":"#hex","x":0,"y":0,"w":10,"h":10} elipse na caixa x,y,w,h; {"t":"tri","c":"#hex","pts":[[x,y],[x,y],[x,y]]} triângulo; {"t":"poli","c":"#hex","pts":[[x,y],...]} polígono; {"t":"linha","c":"#hex","pts":[[x,y],[x,y]]} linha.
As formas são desenhadas na ordem (as de trás primeiro), cada uma com contorno. Use de 6 a 25 formas, cores bonitas e coerentes, detalhes reconhecíveis (portas, janelas, telhado, rodas…).
"slot": "chao" se fica apoiado no chão, "ceu" se voa ou fica no céu. Responda SÓ com JSON: {"nome":"nome curto","slot":"chao","formas":[...]}`, { modelTier: 'default', cache: false, nivel: 'forte', etapa: 'objeto' });
  const t = r.text || '', i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i < 0 || j < i) throw new Error('A IA não devolveu o objeto no formato pedido.');
  const o = JSON.parse(t.slice(i, j + 1)), n = (v: any, d = 0) => Math.max(-10, Math.min(110, Number.isFinite(+v) ? +v : d)), hex = (c: any) => /^#[0-9a-f]{6}$/i.test(c) ? c : '#cccccc';
  const formas: Forma[] = (Array.isArray(o.formas) ? o.formas : []).slice(0, 40).flatMap((f: any): Forma[] => {
    if (f.t === 'ret' || f.t === 'elipse') return [{ t: f.t, c: hex(f.c), x: n(f.x), y: n(f.y), w: n(f.w, 10), h: n(f.h, 10) }];
    if (['tri', 'poli', 'linha'].includes(f.t) && Array.isArray(f.pts) && f.pts.length >= 2) return [{ t: f.t, c: hex(f.c), pts: f.pts.slice(0, 16).map((p: any) => [n(p?.[0]), n(p?.[1])]) }];
    return []; });
  if (formas.length < 2) throw new Error('A IA desenhou muito pouco. Tente descrever de outro jeito.');
  return { nome: String(o.nome || desc).slice(0, 24), slot: o.slot === 'ceu' ? 'ceu' : 'chao', formas };
}
