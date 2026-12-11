// AS "MÃOS" DO ANIDOODLE na história: cada mão desenha o quadro inteiro com as próprias marcas (linha entalhada, hachura, pincel
// de sumi, marcador, retícula da risografia, aquarela, raspadinha, pixels e peças de brinquedo). A Mira e o Theo são o mesmo
// personagem em todas; muda a mão. Cada cenário (campo, cidade, praia, interior, noite) muda as cores do céu e do chão da mão.
import { Gfx, PENCIL, halftone, type Ctx } from '../vendor/anidoodle/core';
import type { Scene, Part } from '../vendor/anidoodle/character/types';
import { camera, project } from '../vendor/anidoodle/character/math3';
import { order } from '../vendor/anidoodle/character/build';
import { renderWoodcut } from '../vendor/anidoodle/character/render/woodcut';
import { renderBrick } from '../vendor/anidoodle/character/render/brick';
import { renderPixel } from '../vendor/anidoodle/character/render/pixel';
import { renderScratch } from '../vendor/anidoodle/character/render/scratch';
import { renderPencil } from '../vendor/anidoodle/character/render/pencil';
import { renderSumi } from '../vendor/anidoodle/character/render/sumi';
import { renderMarker } from '../vendor/anidoodle/character/render/marker';
import { renderRiso } from '../vendor/anidoodle/character/render/riso';
import { renderStorybook } from '../vendor/anidoodle/character/render/storybook';
import { mira } from '../vendor/anidoodle/characters/mira';
import { theo } from '../vendor/anidoodle/characters/theo';
import { recolore } from './elenco';
import { MIRA_BRICK, MIRA_MARKER, MIRA_PENCIL, MIRA_PIXEL, MIRA_RISO, MIRA_SCRATCH, MIRA_STORYBOOK, MIRA_SUMI, MIRA_WOODCUT } from '../vendor/anidoodle/characters/mira/palettes';
import { criaEnv } from './env';
import { W, H, type Mundo } from './pintura';
import { poseDe, type Cena } from './historia';

export const MAOS: { id: string; nome: string; nota: string }[] = [
  { id: 'woodcut', nome: 'Xilogravura ukiyo-e', nota: 'linha-chave entalhada, blocos de cor chapada, bokashi no céu' },
  { id: 'brick', nome: 'Blocos de brinquedo', nota: 'tudo montado com peças, pinos e peças redondas' },
  { id: 'pixel', nome: 'Pixel art', nota: 'sprite com rampas de cor e contorno, sem suavização' },
  { id: 'scratch', nome: 'Raspadinha (scratchboard)', nota: 'tudo raspado da tinta preta com a ponta' },
  { id: 'pencil', nome: 'Lápis de cor', nota: 'hachura diagonal, sombra em hachura cruzada' },
  { id: 'sumi', nome: 'Sumi-e (tinta japonesa)', nota: 'pincel de tinta em cinco diluições, selo vermelho' },
  { id: 'marker', nome: 'Gibi a marcador', nota: 'cor chapada, sombra dura, contorno que engrossa' },
  { id: 'riso', nome: 'Risografia', nota: 'tambores de tinta sobrepostos, retícula, papel' },
  { id: 'storybook', nome: 'Livro de histórias', nota: 'grafite e aquarela, papel prensado a frio' },
];
// cores do céu e do chão de cada cenário, por mão
const CEU: Record<Mundo, string> = { campo: '#8fc3e0', cidade: '#9fb7cf', praia: '#7fc4de', interior: '#d9c9a8', noite: '#1f2a52' };
const CHAO: Record<Mundo, string> = { campo: '#8fb36a', cidade: '#b8b2a2', praia: '#ecd9a2', interior: '#a9794a', noite: '#34405c' };

// um personagem vira peças com nomes próprios (para dois personagens na mesma cena); o Theo ganha papéis "t:" no palete
const pref = (k: string, p: Part): Part => ({ ...p, id: k + p.id, role: p.role === 'line' ? p.role : k + p.role, seams: p.seams?.map((s) => ({ ...s, with: k + s.with })), over: p.over?.map((o) => k + o), clipTo: p.clipTo ? k + p.clipTo : undefined,
  marks: p.marks.map((m: any) => m.role && m.role !== 'line' ? { ...m, role: k + m.role } : m) });
const T_DE_M: Record<string, string> = { skin: 'skin', shirt: 'metal', shorts: 'tights', shoe: 'white', hair: 'hair', hairLine: 'hair', pupil: 'pupil', white: 'white', blush: 'blush', mouth: 'mouth', lip: 'lip', nail: 'nail', cup: 'metal', coffee: 'satchelDark', stool: 'satchel' };
const comTheo = (rec: Record<string, any>) => ({ ...rec, ...Object.fromEntries(Object.entries(T_DE_M).filter(([, m]) => rec[m] !== undefined).map(([t, m]) => ['t:' + t, rec[m]])) });
const paleta = (pal: any) => pal?.roles ? { ...pal, roles: comTheo(pal.roles) } : comTheo(pal);

type Quem = { quem: 'mira' | 'theo'; cena: Scene };
const junta = (l: Quem[]): Scene => { const base = l[0].cena;   // a Mira fica com os nomes originais; o Theo sempre com "t:" (assim a Mira e o Theo têm cores próprias em qualquer mão)
  return { ...base, parts: order(l.flatMap((q) => q.quem === 'theo' ? q.cena.parts.map((p) => pref('t:', p)) : q.cena.parts)) }; };

function cenas(c: Cena, lf: number, n: number): { sc: Scene; horizonte: number } {
  const lens = 4130, cy = 1207, lista: Quem[] = c.gente.map((p, k) => {
    const { pose, props, anda } = poseDe(p, lf, n, true), x0 = p.acao === 'andar' ? anda : 0, cx = p.acao === 'andar' ? (p.lado > 0 ? W - 220 : 220) + anda * 210 : W / 2 + p.lado * (c.gente.length > 1 ? 250 : 0);
    const cam = camera([x0, 0.95, 5.4], [x0, 0.88, 0], lens, Math.max(160, Math.min(W - 160, cx)), cy), ch = p.quem === 'mira' ? mira : theo;
    return { quem: p.quem, cena: ch.toScene(pose, cam) };   // (os adereços do banquinho/caixote entram pelo próprio personagem na pose)
  });
  const cam0 = camera([0, 0.95, 5.4], [0, 0.88, 0], lens, W / 2, cy);
  return { sc: junta(lista.map((q, i) => i === 0 ? q : { ...q })), horizonte: project(cam0, [0, 0, -6]).y };
}

// elementos de cenário nas bordas e no céu (ficam fora de onde estão os personagens)
function cenario(ctx: Ctx, mao: string, mundo: Mundo, hz: number, tinta: string, folha: string) {
  const px = mao === 'pixel' || mao === 'brick' ? 12 : 1; ctx.save();
  const blob = (x: number, y: number, r: number, col: string) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = px > 1 ? px : 5; ctx.strokeStyle = tinta; ctx.stroke(); };
  const arvore = (x: number, base: number, s: number) => { ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x - 14 * s, base - 260 * s, 28 * s, 260 * s); ctx.strokeStyle = tinta; ctx.lineWidth = px > 1 ? px : 5; ctx.strokeRect(x - 14 * s, base - 260 * s, 28 * s, 260 * s); blob(x, base - 330 * s, 120 * s, folha); blob(x - 70 * s, base - 270 * s, 70 * s, folha); blob(x + 70 * s, base - 270 * s, 70 * s, folha); };
  const predio = (x: number, w: number, h: number, cor: string) => { ctx.fillStyle = cor; ctx.fillRect(x, hz - h, w, h); ctx.strokeStyle = tinta; ctx.lineWidth = px > 1 ? px : 5; ctx.strokeRect(x, hz - h, w, h); ctx.fillStyle = '#f4e6a0'; for (let y = hz - h + 50; y < hz - 70; y += 100) for (let xx = x + 24; xx < x + w - 40; xx += 60) ctx.fillRect(xx, y, 30, 46); };
  if (mundo === 'campo') { arvore(70, hz + 90, 1.1); arvore(W - 80, hz + 60, .9); }
  else if (mundo === 'praia') { blob(W - 130, 360, 70, '#ffe27a'); arvore(60, hz + 80, 1); }
  else if (mundo === 'cidade' || mundo === 'noite') { predio(0, 190, 560, mundo === 'noite' ? '#3a3f6a' : '#c98a6a'); predio(W - 200, 200, 700, mundo === 'noite' ? '#2d3157' : '#9db0c4'); if (mundo === 'noite') blob(W / 2 + 260, 300, 60, '#f2efd2'); else blob(W - 120, 280, 60, '#ffe27a'); }
  else { ctx.fillStyle = '#e9d9b5'; ctx.fillRect(W - 270, 300, 220, 300); ctx.strokeStyle = tinta; ctx.lineWidth = px > 1 ? px : 5; ctx.strokeRect(W - 270, 300, 220, 300); ctx.fillStyle = CEU.campo; ctx.fillRect(W - 250, 320, 180, 260); }   // interior: uma janela na parede
  ctx.restore();
}
const TINTA: Record<string, [string, string]> = { woodcut: ['#1f1b18', '#7d8a73'], brick: ['#2a2a2a', '#3f9a4a'], pixel: ['#16103a', '#3f9a4a'], scratch: ['#f2efe6', '#d9d9d0'], pencil: ['#4a4440', '#7fae6a'], sumi: ['#2a2622', '#8a9a8a'], marker: ['#140c18', '#2faa5a'], riso: ['#26308a', '#2fae9a'], storybook: ['#5a4a40', '#7fae6a'] };

export function quadroMao(ctx: Ctx, mao: string, c: Cena, mundo: Mundo, lf: number, n: number, f: number) {
  const env = criaEnv(W, H, 1), { sc, horizonte: hz } = cenas(c, lf, n), g = new Gfx(ctx, env, f, PENCIL), lm = c.gente.find((p) => p.quem === 'mira' && p.look)?.look, lt = c.gente.find((p) => p.quem === 'theo' && p.look)?.look, P = (p: any) => recolore(recolore(paleta(p), 'mira', lm), 'theo', lt, 't:');
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  const [tinta, folha] = TINTA[mao] ?? ['#222', '#7a9'];
  const fundo = (cor: string) => { ctx.fillStyle = cor; ctx.fillRect(0, 0, W, H); };
  switch (mao) {
    case 'woodcut': renderWoodcut(g, env, sc, P(MIRA_WOODCUT), { horizon: hz, sky: CEU[mundo] === '#1f2a52' ? '#1f2a52' : '#3b5f8f', ground: CHAO[mundo] }); break;
    case 'brick': { const pal: any = { ...MIRA_BRICK, ground: CHAO[mundo], base: mundo === 'noite' ? '#1f2a52' : CEU[mundo] }; renderBrick(g, env, sc, P(pal), { cell: 24, horizon: hz }); break; }
    case 'pixel': { const pal: any = { ...MIRA_PIXEL, bg: CEU[mundo], ground: CHAO[mundo] }; renderPixel(g, env, sc, P(pal), { cell: 12, horizon: hz }); break; }
    case 'scratch': renderScratch(g, env, sc, P(MIRA_SCRATCH), { horizon: hz }); break;
    case 'pencil': renderPencil(g, env, sc, P(MIRA_PENCIL), { horizon: hz, ground: CHAO[mundo] }); break;
    case 'sumi': renderSumi(g, env, sc, P(MIRA_SUMI), { horizon: hz }); break;
    case 'marker': fundo(CEU[mundo]); g.group('plain', () => { const cc = g.cur; g.touch(0, 0, W, H); cc.fillStyle = 'rgba(0,0,0,.12)'; cc.beginPath(); halftone({ x0: 0, y0: 0, x1: W, y1: H }, 16, 45, (_x: number, y: number) => .15 + .35 * (y / H)).forEach(([x, y, r]: number[]) => { cc.moveTo(x + r, y); cc.arc(x, y, r, 0, 7); }); cc.fill(); cc.fillStyle = CHAO[mundo]; cc.fillRect(0, hz, W, H); }); cenario(ctx, mao, mundo, hz, tinta, folha); renderMarker(g, sc, P(MIRA_MARKER), { weight: 1.1 }); break;
    case 'riso': fundo('#f5efe2'); renderRiso(g, env, sc, P(MIRA_RISO), { before: (d: any) => { const b = d.blue; b.fillStyle = '#000'; b.beginPath(); halftone({ x0: 0, y0: hz, x1: W, y1: H }, 8, 12, (_x: number, y: number) => .12 + .4 * Math.min(1, (y - hz) / 300)).forEach(([x, y, r]: number[]) => { b.moveTo(x + r, y); b.arc(x, y, r, 0, 7); }); b.fill(); } }); g.paper('paper', .24); g.paper('coldpress', .1); break;
    default: fundo('#fbf6ea'); g.group('paint', () => { g.wash([[0, 0], [W, 0], [W, hz], [0, hz]], CEU[mundo], { alpha: .35, seed: 3 }); g.wash([[30, hz], [W - 30, hz - 10], [W - 20, H - 40], [40, H - 30]], CHAO[mundo], { alpha: .5, seed: 4 }); }); cenario(ctx, mao, mundo, hz, tinta, folha); renderStorybook(g, sc, P(MIRA_STORYBOOK)); g.paper('paper', .12);
  }
  if (!['marker', 'storybook'].includes(mao)) cenario(ctx, mao, mundo, hz, tinta, folha);   // nas bordas e no céu, fora de onde estão os personagens
  ctx.restore();
}
