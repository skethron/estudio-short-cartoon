// A HISTÓRIA no motor novo: cenas com fala, cenário e gente fazendo uma ação. Os personagens vêm do sistema de personagem
// do anidoodle (esqueleto, passos que não escorregam, mãos e expressões); cada estilo desenha/pinta o quadro do seu jeito.
import { Gfx, PENCIL } from '../vendor/anidoodle/core';
import type { Pose, Scene } from '../vendor/anidoodle/character/types';
import { camera, type V3 } from '../vendor/anidoodle/character/math3';
import { renderMarker } from '../vendor/anidoodle/character/render/marker';
import { planWalk, walkAt } from '../vendor/anidoodle/character/human/walk';
import { EXPRESSIONS } from '../vendor/anidoodle/character/human/head';
import { mira } from '../vendor/anidoodle/characters/mira';
import { MIRA_MARKER } from '../vendor/anidoodle/characters/mira/palettes';
import * as MP from '../vendor/anidoodle/characters/mira/poses';
import { theo, THEO_PALETTE } from '../vendor/anidoodle/characters/theo';
import * as TP from '../vendor/anidoodle/characters/theo/poses';
import { criaEnv } from './env';
import { pinta, W, H, type Mundo, type Figura } from './pintura';
import { quadroMao } from './maos';
import { quadroBoneco } from './bonecos';
import { quadroGuia } from './guias';
import { quadroLivre, FICHAS, type Ficha } from './livre';
import { desenhaCartela } from './cartelas';
import { imagemDe } from './imagem';
import { desenhaLegenda, desenhaElementos, poeCamera, aplicaTransicao, FRAMES_TRANS, type LegendaCfg, type Elemento, type Mov, type Trans } from './camadas';
import { desenhaObjetosDaCena, type Objeto, type ObjetoNaCena } from './objetos';
import { OBJETOS } from './objetos';
import { descLook, recolore, lookDe, type Ator, type Look } from './elenco';

export const FPS = 30;
export type Acao = 'parado' | 'andar' | 'correr' | 'acenar' | 'sentar' | 'agachar' | 'alcancar' | 'pular' | 'apontar' | 'dancar';
export const move = (a: Acao) => a === 'andar' || a === 'correr';
export type Rosto = 'neutro' | 'contente' | 'riso' | 'surpresa' | 'triste' | 'bravo' | 'pensativo';
export type Pessoa = { quem: 'mira' | 'theo'; acao: Acao; rosto: Rosto; lado: -1 | 0 | 1; ator?: string; look?: Look };   // ator: id do personagem novo em Historia.elenco
export type Cena = { dur: number; fala: string; mundo: Mundo; gente: Pessoa[]; cartela?: string; sub?: string; objetos?: ObjetoNaCena[]; bloco?: 'gancho' | 'desenvolvimento' | 'fecho'; mov?: Mov; trans?: Trans; elementos?: Elemento[]; voz?: string };   // cartela: id de CARTELAS (a fala vira o título)
export type Historia = { estilo: string; cenas: Cena[]; elenco?: Ator[]; objetos?: Objeto[]; estilos?: Ficha[]; legenda?: LegendaCfg; audio?: { musica: boolean; efeitos: boolean; voz: string }; canal?: string };
export const ACOES: Acao[] = ['parado', 'andar', 'correr', 'acenar', 'sentar', 'agachar', 'alcancar', 'pular', 'apontar', 'dancar'];
export const ROSTOS: Rosto[] = ['neutro', 'contente', 'riso', 'surpresa', 'triste', 'bravo', 'pensativo'];
const EXPR: Record<Rosto, Record<string, number>> = { neutro: {}, contente: EXPRESSIONS.happy, riso: EXPRESSIONS.laughing, surpresa: EXPRESSIONS.surprised, triste: EXPRESSIONS.worried, bravo: EXPRESSIONS.determined, pensativo: EXPRESSIONS.curious };

export const PERS = {
  mira: { ch: mira, pal: MIRA_MARKER, dims: MP.MIRA_DIMS, relaxed: (y: number) => MP.relaxed(y), sentar: (y: number) => ({ p: MP.sitCrate(y), props: MP.crate(y) }), agachar: (y: number) => MP.crouch(y), alcancar: (y: number) => MP.reachUp(y), acenar: (y: number, t: number) => MP.wave(y, t, {}) },
  theo: { ch: theo, pal: THEO_PALETTE, dims: TP.THEO_DIMS, relaxed: (y: number) => TP.relaxed(y), sentar: (y: number) => ({ p: TP.sit(y), props: TP.stool(y) }), agachar: (y: number) => TP.contra(y), alcancar: (y: number) => TP.reachUp(y), acenar: (y: number) => TP.reachUp(y) },
};
const PASSOS = planWalk({ t0: 0, s0: 0, step: 0.4, cycle: 30, n: 40, first: 'L', lateral: 0.065 });

// pose de uma pessoa no quadro local lf da cena (dura n quadros); devolve a pose e quanto ela andou (m) no palco
export function poseDe(p: Pessoa, lf: number, n: number, falando: boolean): { pose: Pose; props: any[]; anda: number } {
  const P = PERS[p.quem], yaw = p.lado < 0 ? 35 : p.lado > 0 ? -35 : -15; let pose: Pose, props: any[] = [], anda = 0;
  if (move(p.acao)) { const dir: V3 = [p.lado > 0 ? -1 : 1, 0, 0], y = p.lado > 0 ? -90 : 90, corre = p.acao === 'correr'; const w = walkAt(P.dims, PASSOS, corre ? lf * 1.8 : lf, P.relaxed(y), { origin: [0, 0, 0], dir }); pose = w.pose; anda = pose.root[0];
    if (corre) pose = { ...pose, joints: { ...pose.joints, spineBend: (pose.joints.spineBend ?? 0) + 14, elbowL: 95, elbowR: 95, headNod: -6 } }; }
  else if (p.acao === 'pular') { const u = Math.max(0, Math.sin(lf / 24 * Math.PI)); pose = P.relaxed(yaw); pose = { ...pose, plant: false, root: [pose.root[0], pose.root[1] + .42 * u, pose.root[2]], joints: { ...pose.joints, shoulderRaiseL: 40 + 85 * u, shoulderRaiseR: 40 + 85 * u, elbowL: 25, elbowR: 25 }, hands: { L: 'open', R: 'open' } }; }
  else if (p.acao === 'apontar') { pose = P.relaxed(yaw); pose = { ...pose, joints: { ...pose.joints, shoulderRaiseR: 88, shoulderSwingR: 12, elbowR: 4, spineBend: (pose.joints.spineBend ?? 0) + 3, headTilt: 4 }, hands: { ...pose.hands, R: 'point' } }; }
  else if (p.acao === 'dancar') { const s = Math.sin(lf / 15 * Math.PI), s2 = Math.sin(lf / 30 * Math.PI); pose = P.relaxed(yaw); pose = { ...pose, root: [pose.root[0] + .03 * s2, pose.root[1] - .02 * Math.abs(s), pose.root[2]], joints: { ...pose.joints, spineSide: 9 * s2, headTilt: 12 * s2, shoulderRaiseL: 70 + 55 * s, shoulderRaiseR: 70 - 55 * s, elbowL: 70 + 30 * s, elbowR: 70 - 30 * s, pelvisTilt: 5 * s2 } }; }
  else if (p.acao === 'sentar') { const s = P.sentar(yaw); pose = s.p; props = s.props; }
  else if (p.acao === 'acenar') pose = P.acenar(yaw, lf / 30 * Math.PI * 4);
  else if (p.acao === 'agachar') pose = P.agachar(yaw);
  else if (p.acao === 'alcancar') pose = P.alcancar(yaw);
  else { pose = P.relaxed(yaw); const b = Math.sin(lf / 45 * Math.PI * 2); pose = { ...pose, joints: { ...pose.joints, spineBend: (pose.joints.spineBend ?? 0) + 1.2 * b, headTilt: 3 * b } }; }
  const pisca = lf % 96 < 4 ? Math.sin((lf % 96) / 4 * Math.PI) : 0, boca = falando ? Math.abs(Math.sin(lf * .9)) * .55 : 0;
  pose = { ...pose, expression: { ...pose.expression, ...EXPR[p.rosto], lidUpper: Math.max(pisca, (EXPR[p.rosto] as any).lidUpper ?? 0), mouthOpen: Math.max(boca, (EXPR[p.rosto] as any).mouthOpen ?? 0) } };
  return { pose, props, anda };
}

// a figura de uma pessoa desenhada num quadro transparente (o estilo repinta por cima)
const FW = 700, FH = 1100, envFig = criaEnv(FW, FH, 1), TELAS: Record<string, HTMLCanvasElement> = {};
function figuraDe(k: string, p: Pessoa, lf: number, n: number, falando: boolean) {
  const cv = TELAS[k] ??= Object.assign(document.createElement('canvas'), { width: FW, height: FH }), ctx = cv.getContext('2d')!;
  const { pose, props, anda } = poseDe(p, lf, n, falando), x0 = move(p.acao) ? anda : 0;
  const cam = camera([x0, 0.95, 5.4], [x0, 0.88, 0], 2850, FW / 2, FH * 0.52), P = PERS[p.quem];
  let sc: Scene = P.ch.toScene(pose, cam); if (props.length) sc = TP.withProps(sc, cam, props);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, FW, FH); renderMarker(new Gfx(ctx, envFig, lf, PENCIL), { ...sc, ground: null }, recolore(P.pal, p.quem, p.look)); (cv as any).__maps = {};
  return { cv, anda };
}

export const AUDIO_PADRAO = { musica: true, efeitos: true, voz: 'antonio' };
export const audioDe = (h: Historia) => ({ ...AUDIO_PADRAO, ...h.audio });
export const quadros = (h: Historia) => h.cenas.reduce((a, c) => a + Math.round(c.dur * FPS), 0);
export function cenaEm(h: Historia, f: number) { let a = 0; for (let i = 0; i < h.cenas.length; i++) { const n = Math.round(h.cenas[i].dur * FPS); if (f < a + n || i === h.cenas.length - 1) return { i, lf: f - a, n }; a += n; } return { i: 0, lf: 0, n: 1 }; }

// elementos na tela e legenda por cima de tudo (a legenda fica abaixo dos rostos)
const acabamento = (ctx: CanvasRenderingContext2D, h: Historia, c: Cena, lf: number, n: number) => { desenhaElementos(ctx, c.elementos, lf, n); desenhaLegenda(ctx, h.legenda, c.fala, lf, n); };

// ZELVA: a cena é uma ilustração gerada por IA de imagem (Gemini/ChatGPT) com a folha de estilo; aqui ela é animada com uma câmera lenta
// (avanço e leve deslocamento, um movimento contínuo só) e uma vinheta quente de contraluz
// a cena no formato do pedido de imagem (o mesmo na hora de gerar e na hora de achar a imagem pronta)
export const paraImg = (h: Historia, c: Cena) => ({ fala: c.fala, mundo: c.mundo, gente: c.gente.map((g) => { const a = h.elenco?.find((x) => x.id === g.ator); return { quem: g.quem, acao: g.acao, rosto: g.rosto, desc: a ? descLook(a) : undefined }; }), cenario: (c.objetos ?? []).map((x) => [...OBJETOS, ...(h.objetos ?? [])].find((o) => o.id === x.ref)?.nome ?? x.ref) });
function quadroZelva(ctx: CanvasRenderingContext2D, h: Historia, c: Cena, lf: number, n: number) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1a1220'; ctx.fillRect(0, 0, W, H); const im = imagemDe(paraImg(h, c));
  if (!im) { ctx.fillStyle = '#e8d8c0'; ctx.font = '700 54px Arial'; ctx.textAlign = 'center'; ctx.fillText('Gere a imagem desta cena', W / 2, H / 2 - 30); ctx.font = '400 40px Arial'; ctx.fillText('(painel do Zelva)', W / 2, H / 2 + 40); ctx.restore(); return; }
  const u = lf / Math.max(1, n), z = 1.06 + .1 * u, sc = Math.max(W / im.width, H / im.height) * z, dw = im.width * sc, dh = im.height * sc, dx = (W - dw) / 2 + (u - .5) * 60, dy = (H - dh) / 2 - (u - .5) * 40; ctx.drawImage(im, dx, dy, dw, dh);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,10,30,.4)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
}
let ultimo = '', ultimoMao = '';
const TELA = (() => { let c: HTMLCanvasElement | null = null; return () => c ??= Object.assign(document.createElement('canvas'), { width: W, height: H }); })();
// desenha o quadro f da história no ctx (1080x1920): o estilo pinta cenário + gente; a câmera empurra devagar; legenda por cima
function quadroCena(ctx: CanvasRenderingContext2D, h: Historia, f: number) {
  const { i, lf, n } = cenaEm(h, f), c0 = h.cenas[i], c: Cena = { ...c0, gente: c0.gente.map((p) => p.ator ? { ...p, look: lookDe(h.elenco, p.ator) } : p) }, passo = Math.floor(lf / 2) * 2, varios = c.gente.length > 1;
  if (h.estilo === 'zelva') { quadroZelva(ctx, h, c, lf, n); acabamento(ctx, h, c, lf, n); return; }
  if (c.cartela && desenhaCartela(ctx, c.cartela, lf / FPS, c.fala, c.sub || '')) return;   // cartela do mg-styles: ela mesma desenha o título
  if (h.estilo.startsWith('guia:')) { quadroGuia(ctx, h.estilo.slice(5), h, f); desenhaElementos(ctx, c.elementos, lf, n); return; }   // o motor antigo já desenha a própria legenda, câmera e transição do guia
  if (h.estilo.startsWith('livre:')) { const f = [...FICHAS, ...(h.estilos ?? [])].find((x) => 'livre:' + x.id === h.estilo) ?? FICHAS[0], t = TELA(), g = t.getContext('2d')!, k = JSON.stringify([h.estilo, f, c, i, passo]); if (k !== ultimoMao) { quadroLivre(g, f, c, c.mundo, passo, n); ultimoMao = k; }
    poeCamera(ctx, t, c.mov, lf, n); desenhaObjetosDaCena(ctx, h.estilo, c.objetos, h.objetos, c.gente.length > 1 || c.gente.some((g) => move(g.acao))); acabamento(ctx, h, c, lf, n); return; }
  if (h.estilo.startsWith('boneco:')) { const t = TELA(), g = t.getContext('2d')!, k = JSON.stringify([h.estilo, c, i, passo]); if (k !== ultimoMao) { quadroBoneco(g, h.estilo.slice(7), c, c.mundo, passo, n); ultimoMao = k; }
    poeCamera(ctx, t, c.mov, lf, n); desenhaObjetosDaCena(ctx, h.estilo, c.objetos, h.objetos, c.gente.length > 1 || c.gente.some((g) => move(g.acao))); acabamento(ctx, h, c, lf, n); return; }
  if (h.estilo.startsWith('mao:')) { const t = TELA(), g = t.getContext('2d')!; const k = JSON.stringify([h.estilo, c, i, passo]); if (k !== ultimoMao) { quadroMao(g, h.estilo.slice(4), c, c.mundo, passo, n, passo); ultimoMao = k; }
    poeCamera(ctx, t, c.mov, lf, n); desenhaObjetosDaCena(ctx, h.estilo, c.objetos, h.objetos, c.gente.length > 1 || c.gente.some((g) => move(g.acao))); acabamento(ctx, h, c, lf, n); return; }
  const chave = JSON.stringify([h.estilo, c, i, passo]), t = TELA();
  if (chave !== ultimo) { ultimo = chave; const figs: Figura[] = c.gente.map((p, k) => { const { cv, anda } = figuraDe(i + ':' + k, p, passo, n, true);
    const x = move(p.acao) ? (p.lado > 0 ? W - 220 : 220) + anda * 210 : W / 2 + p.lado * 270; return { cv, x: Math.max(150, Math.min(W - 150, x)), h: varios ? 1300 : 1450, pe: 1900 }; });   // quem anda atravessa o palco
  pinta(t.getContext('2d')!, h.estilo, c.mundo, f - lf + passo, figs); }   // quadro repetido (passo de 2) não é repintado
  poeCamera(ctx, t, c.mov, lf, n);
  desenhaObjetosDaCena(ctx, h.estilo, c.objetos, h.objetos, c.gente.length > 1 || c.gente.some((g) => move(g.acao)));
  acabamento(ctx, h, c, lf, n);
}

// quadro f da história: a cena e, nos primeiros quadros, a transição vinda da cena anterior
const PREV = (() => { let c: HTMLCanvasElement | null = null; return () => c ??= Object.assign(document.createElement('canvas'), { width: W, height: H }); })();
export function quadroHistoria(ctx: CanvasRenderingContext2D, h: Historia, f: number) {
  const { i, lf } = cenaEm(h, f), c = h.cenas[i], tr = c.trans ?? 'corte';
  if (i > 0 && tr !== 'corte' && lf < FRAMES_TRANS) { const p = PREV(); quadroCena(p.getContext('2d')!, h, f - lf - 1); quadroCena(ctx, h, f); aplicaTransicao(ctx, p, tr, lf / FRAMES_TRANS); }   // o fim da cena anterior vai para outra tela e o quadro atual é redesenhado por cima (o cache do estilo é refeito)
  else quadroCena(ctx, h, f);
}
