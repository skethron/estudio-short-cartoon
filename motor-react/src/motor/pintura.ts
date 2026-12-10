// O PINTOR do huashu-art-motion (reference_films/painted_room, MIT): a cena é descrita em regiões (forma, cor, direção do
// pincel) e cada TÉCNICA a pinta pincelada por pincelada. Aqui a cena é NOSSA: o cenário de cada mundo, em pé (1080x1920),
// e a personagem (sistema de personagem do anidoodle) entra como figura desenhada que a técnica repinta, como no original.
import { Gfx, PENCIL } from '../vendor/anidoodle/core';
import { renderMarker } from '../vendor/anidoodle/character/render/marker';
import { mira } from '../vendor/anidoodle/characters/mira';
import { MIRA_MARKER } from '../vendor/anidoodle/characters/mira/palettes';
import { miraAt } from '../vendor/anidoodle/miraWalk';
import { camera } from '../vendor/anidoodle/character/math3';
import { criaEnv } from './env';

declare global { interface Window { ENG: any; FILM: any; PINTURA_TAM?: [number, number]; PINTURA_EXTRA?: any } }
export const W = 1080, H = 1920;
export const TECNICAS: { id: string; nome: string }[] = [
  ['cave', 'Pintura rupestre'], ['egypt', 'Mural egípcio'], ['greek', 'Vaso grego (figuras negras)'], ['mosaic', 'Mosaico bizantino'], ['ink', 'Tinta chinesa (Song)'], ['glass', 'Vitral gótico'],
  ['ren', 'Óleo renascentista'], ['ukiyo', 'Ukiyo-e'], ['imp', 'Impressionismo'], ['point', 'Pontilhismo'], ['vg', 'Pós-impressionismo (pinceladas grossas)'], ['cub', 'Cubismo'],
  ['mond', 'De Stijl (Mondrian)'], ['cut', 'Recorte de papel (Matisse)'], ['pop', 'Pop art'], ['pixel', 'Pixel 8-bit'],
].map(([id, nome]) => ({ id, nome }));
export const MUNDOS = ['campo', 'cidade', 'praia', 'interior', 'noite'] as const;
export type Mundo = typeof MUNDOS[number];

let pronto: Promise<void> | null = null;
const script = (src: string) => new Promise<void>((ok, erro) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = () => ok(); s.onerror = () => erro(new Error('não carregou ' + src)); document.head.appendChild(s); });
export const carregaPintor = (base = './pintura/') => pronto ??= (async () => { window.PINTURA_TAM = [W, H]; for (const f of ['engine', 'film', 'film2']) await script(base + f + '.js'); })();

// ---- a personagem, desenhada pelo anidoodle num quadro transparente (a técnica repinta por cima) ----
const FIG_W = 900, FIG_H = 1200, envFig = criaEnv(FIG_W, FIG_H, 1);
let figCv: HTMLCanvasElement | null = null, figF = -1;
function figura(f: number) {
  if (!figCv) { figCv = document.createElement('canvas'); figCv.width = FIG_W; figCv.height = FIG_H; }
  if (figF === f) return figCv; figF = f; (figCv as any).__maps = {};   // o pintor guarda o mapa de cor na imagem: redesenhou, limpa
  const ctx = figCv.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, FIG_W, FIG_H);
  const cam = camera([0.55, 0.82, 4.6], [-0.05, 0.63, 0], 3500, FIG_W / 2, FIG_H * 0.5), cena = mira.toScene(miraAt(f), cam);
  renderMarker(new Gfx(ctx, envFig, f, PENCIL), { ...cena, ground: null }, MIRA_MARKER); return figCv;
}

// ---- o cenário de cada mundo, em regiões com as CHAVES de cor das paletas do huashu (cada técnica tem a sua cor para cada chave) ----
export type Figura = { cv: CanvasImageSource & { width: number; height: number }; x: number; h: number; pe?: number; flip?: boolean };
function cena(pal: any, mundo: Mundo, t: number, f: number, figs?: Figura[]) {
  const E = window.ENG, { rect, ell, smooth, ribbon, F, hex, shade, star } = E, S = E.Scene(pal.seed || 11, 'a');
  const c0 = (k: string) => Array.isArray(pal[k]) ? pal[k][0] : pal[k] ?? '#888', c1 = (k: string) => Array.isArray(pal[k]) ? pal[k][1] : pal[k] ?? '#888';
  const lg = (y0: number, y1: number, a: string, b: string) => (g: CanvasRenderingContext2D) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const put = (key: string, pts: number[][], flow: any, x: any = {}) => { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const tone = (pal.tones || {})[key], cor = Array.isArray(pal[key]) ? lg(y0, y1, pal[key][0], pal[key][1]) : (pal[key] ?? '#888');
    return S.add(Object.assign({ key, pts, flow, fill: cor, accents: [shade(hex(c0(key)), .26), shade(hex(c0(key)), -.3)].concat(((pal.acc || {})[key] || []).map(hex)), accentP: pal.accP ?? .3,
      bare: (pal.bare || []).includes(key), tone: tone && tone[0], toneColor: tone && tone[1], w: .6, len: .8 }, x)); };
  const HZ = 1180, sw = (fq: number, ph = 0, a = 1) => Math.sin(t * fq + ph) * a;
  if (mundo === 'interior') {
    put('wall', rect(0, 0, W, 1300), F.dir(55, 2.4, 260), { accentP: .16, len: .55 });
    put('floor', rect(0, 1298, W, H - 1298), F.radial(540, 600, .12), { len: 1.3 });
    put('frame', rect(250, 260, 580, 640), F.ring(540, 580, .1), { outline: true, w: .7 });
    put('sky', rect(290, 300, 500, 560), F.dir(0, .3, 160), { w: .7 });
    put('hill', smooth([[290, 760], [420, 700], [560, 740], [700, 690], [790, 720], [790, 860], [290, 860]], true, 6), F.dir(8, .5, 80), { outline: true, ow: .6 });
    S.add({ key: 'moon', pts: ell(680, 420, 40, 40), fill: c0('moon'), flow: F.ring(680, 420), w: .45, len: .5 });
    put('sill', rect(220, 900, 640, 40), F.dir(0, .1), { outline: true, w: .7 });
    put('tableLeg', rect(760, 1420, 60, 360), F.dir(90, .1), { outline: true });
    put('table', [[600, 1330], [1080, 1330], [1080, 1430], [560, 1430]], F.dir(0, .25, 120), { outline: true });
    put('vase', smooth([[860, 1330], [840, 1270], [860, 1210], [920, 1210], [940, 1270], [920, 1330]]), F.ring(890, 1270, .3), { outline: true });
    [[860, 1130], [910, 1090], [950, 1140]].forEach(([x, y], i) => { put('stem', ribbon([[890, 1210], [x, y]], 10), F.dir(-70, .4), { outline: true, ow: .5 }); put('petal', smooth(star(x, y, 22, 36, 11, i), true, 3), F.radial(x, y, .35), { outline: true, ow: .6 }); });
  } else {
    const noite = mundo === 'noite';
    put('sky', rect(0, 0, W, HZ + 20), noite ? F.swirl([{ x: 300 + sw(.5, 0, 30), y: 500, r: 160, s: 1 }, { x: 760, y: 360 + sw(.4, 1, 20), r: 120, s: -1 }], -.1, .7, 260) : F.dir(0, .3, 200), { w: .8, len: .9, jit: .16, drift: 20 });
    const sx = 800, sy = noite ? 360 : 420, r = 90 * (1 + .04 * Math.sin(t * 1.9));
    S.add({ key: 'halo', pts: ell(sx, sy, r * 1.9, r * 1.9), fill: (g: CanvasRenderingContext2D) => { const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * 1.9); gr.addColorStop(0, c0('moon')); gr.addColorStop(.5, c1('moon')); gr.addColorStop(1, pal.moonEdge || c1('sky')); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, flow: F.ring(sx, sy, .15), w: .6, len: .8 });
    S.add({ key: 'moon', pts: ell(sx, sy, r * .5, r * .5), fill: c0('moon'), flow: F.ring(sx, sy), w: .45, len: .5 });
    if (noite && pal.star) [[160, 300], [420, 180], [300, 620], [980, 640], [560, 520]].forEach(([x, y], i) => S.add({ key: 'star', pts: star(x, y, 9, 22, 5, sw(.5, i, .2)), fill: pal.star[0], flow: F.radial(x, y), w: .4, len: .4 }));
    if (mundo === 'praia') {
      put('sky', rect(0, HZ - 200, W, 230), F.dir(0, .3, 120), { fill: lg(HZ - 200, HZ + 30, c1('sky'), E.css(shade(hex(c0('sky')), -.35))), w: .7, len: 1 });   // o mar: o céu da paleta, mais fundo
      put('floor', smooth([[0, HZ + 10], [300, HZ - 10], [700, HZ + 5], [1080, HZ - 20], [1080, H], [0, H]], true, 6), F.dir(5, .6, 120), { len: 1.2 });
    } else {
      put('hill', smooth([[0, HZ - 120], [220, HZ - 260], [470, HZ - 150], [720, HZ - 300], [1080, HZ - 160], [1080, HZ + 20], [0, HZ + 20]], true, 6), F.dir(8, .5, 80), { outline: true, ow: .6 });
      put('floor', rect(0, HZ, W, H - HZ), F.radial(540, 400, .12), { len: 1.3 });
    }
    if (mundo === 'cidade' || mundo === 'noite') [[30, 640, 220], [270, 520, 200], [500, 700, 180], [700, 460, 210], [930, 600, 170]].forEach(([x, y, w], i) => {
      put('wall', rect(x, y, w, HZ + 10 - y), F.dir(90, .3, 80), { outline: true, w: .6 });
      put('frame', [[x - 10, y], [x + w / 2, y - 70], [x + w + 10, y]], F.dir(0, .2), { outline: true, ow: .7 });
      for (let k = 0; k < Math.floor((HZ - y - 60) / 110); k++) for (const dx of [.22, .62]) put('sky', rect(x + w * dx, y + 50 + k * 110, w * .18, 60), F.dir(0, .2), { outline: true, ow: .5, w: .4, len: .4 }); });
    if (mundo === 'campo' || mundo === 'praia') [[140, HZ + 40, 1], [930, HZ + 60, .8]].forEach(([x, y, s], i) => { const b = sw(.9, i, 7);
      put('tableLeg', rect(x - 18 * s, y - 260 * s, 36 * s, 260 * s), F.dir(90, .2), { outline: true, ow: .6 });
      put('tree', smooth([[x - 150 * s + b, y - 240 * s], [x - 110 * s + b, y - 460 * s], [x + b, y - 560 * s], [x + 120 * s + b, y - 450 * s], [x + 150 * s + b, y - 250 * s], [x, y - 200 * s]], true, 6), F.dir(-90, 1.1, 50), { outline: true, ow: .6, accentP: .35 }); });
    if (mundo === 'campo') for (let i = 0; i < 7; i++) { const x = 90 + i * 150, y = 1500 + (i % 3) * 120; put('stem', ribbon([[x, y], [x + 6, y - 70]], 8), F.dir(-80, .3), { outline: true, ow: .4 }); put('petal', smooth(star(x + 6, y - 80, 14, 26, 9, i), true, 3), F.radial(x + 6, y - 80, .3), { outline: true, ow: .5 }); }
  }
  // a personagem: figura desenhada que entra como região própria e é repintada pela técnica (com o mapa de cor daquela técnica)
  const ex = window.PINTURA_EXTRA || {}, id = pal.__id, lista = figs ?? [{ cv: figura(110 + (f % 130)), x: W / 2, h: 1120, pe: 1860 }];
  const hrs = lista.map((g) => S.sprite(g.cv, { x: g.x, y: g.pe ?? 1860, h: g.h, flip: g.flip, map: ex.HEROMAP?.[id], mapKey: id, region: { w: .6, len: .7, jit: .06 } }));   // pincelada do tamanho da técnica também nos personagens
  return { S, hrs, keep: ex.KEEP?.[id] || 0 };
}

export function pinta(ctx: CanvasRenderingContext2D, tecnica: string, mundo: Mundo, f: number, figs?: Figura[]) {
  const { FILM, ENG } = window, pal = { ...FILM.PAL[tecnica], __id: tecnica }, t = Math.floor(f / 2) / 12;   // a técnica pinta 12 vezes por segundo, como no original
  const { S, hrs, keep } = cena(pal, mundo, t, Math.floor(f / 2) * 2, figs);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  FILM.MEDIA[tecnica](ctx, S, t, ENG.probe(S)); if (keep) { ctx.globalAlpha = keep * .6; hrs.forEach((h: any) => h.put(ctx)); } ctx.restore();
}
