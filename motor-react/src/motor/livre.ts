// ESTILOS LIVRES: um estilo descrito por uma FICHA (paleta, contorno, formato do corpo, preenchimento, fundo, grão, ritmo).
// O motor desenha o quadro inteiro com essa ficha: o corpo é montado das articulações (cápsula, bloco, gota ou palito),
// preenchido por hachura, pontos, pincelada ou cor chapada, com contorno que treme no ritmo do estilo. A IA escreve fichas novas.
import type { Ctx } from '../vendor/anidoodle/core';
import { figuras, limb, ell, circ } from './bonecos';
import { W, H, type Mundo } from './pintura';
import type { Cena } from './historia';
import { ia } from './roteiro';

export type Ficha = {
  id: string; nome: string; nota: string; ceu: [string, string]; chao: string; tintas: string[];
  contorno: { cor: string; larg: number; tremor: number }; corpo: 'capsula' | 'bloco' | 'gota' | 'palito'; cabeca: 'redonda' | 'quadrada' | 'triangulo' | 'oval'; rosto: boolean;
  preench: 'chapado' | 'hachura' | 'pontos' | 'pincelada'; fundo: 'montanhas' | 'predios' | 'ondas' | 'geometrico' | 'nenhum'; grao: number; fps: number;
};
export const FICHAS: Ficha[] = [
  { id: 'giz', nome: 'Giz no quadro negro', nota: 'palitos de giz branco, hachura, grão de pó, 8 quadros por segundo', ceu: ['#1d2b25', '#22332c'], chao: '#2b3d34', tintas: ['#f2f2e8', '#f6e7a0', '#a8d8f0'], contorno: { cor: '#f2f2e8', larg: 7, tremor: 3 }, corpo: 'palito', cabeca: 'redonda', rosto: true, preench: 'hachura', fundo: 'montanhas', grao: .7, fps: 8 },
  { id: 'neon', nome: 'Recorte neon', nota: 'blocos geométricos de cor neon com contorno preto, ritmo duro de 6 quadros', ceu: ['#2a0a4a', '#4a0a6a'], chao: '#10102a', tintas: ['#ff2fa0', '#2ff0e0', '#f6ff2f'], contorno: { cor: '#000000', larg: 10, tremor: 1 }, corpo: 'bloco', cabeca: 'quadrada', rosto: false, preench: 'chapado', fundo: 'geometrico', grao: .1, fps: 6 },
  { id: 'aquarela', nome: 'Aquarela de gotas', nota: 'corpos de gota, pincelada macia, contorno fino e roxo, grão de papel', ceu: ['#cfe6f2', '#f6eee0'], chao: '#bcd6a8', tintas: ['#e88a8a', '#7aa8d8', '#e8c870'], contorno: { cor: '#5a4a60', larg: 3, tremor: 2 }, corpo: 'gota', cabeca: 'oval', rosto: true, preench: 'pincelada', fundo: 'montanhas', grao: .35, fps: 12 },
  { id: 'cianotipia', nome: 'Cianotipia azul', nota: 'tudo em azul-da-prússia sobre branco, hachura cruzada, prédios de planta', ceu: ['#e8f0fa', '#ffffff'], chao: '#d4e2f4', tintas: ['#3a78d0', '#9cc0f0', '#12408a'], contorno: { cor: '#0a2a5a', larg: 5, tremor: 1 }, corpo: 'capsula', cabeca: 'redonda', rosto: false, preench: 'hachura', fundo: 'predios', grao: .25, fps: 10 },
  { id: 'pontos', nome: 'Pontilhado pop', nota: 'retícula de pontos, cores de gibi, contorno tremido, 6 quadros', ceu: ['#ffe14a', '#ffd21f'], chao: '#ff5a8a', tintas: ['#2f6fe0', '#ff3a3a', '#19b36a'], contorno: { cor: '#1a1020', larg: 8, tremor: 4 }, corpo: 'capsula', cabeca: 'redonda', rosto: true, preench: 'pontos', fundo: 'geometrico', grao: .15, fps: 6 },
];
const TAU = Math.PI * 2, R = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
type P2 = [number, number];
const escuro = (c: string, k: number) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const bloco = (A: P2, B: P2, w: number) => { const p = new Path2D(), a = Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2; p.moveTo(A[0] + dx, A[1] + dy); p.lineTo(B[0] + dx, B[1] + dy); p.lineTo(B[0] - dx, B[1] - dy); p.lineTo(A[0] - dx, A[1] - dy); p.closePath(); return p; };
const gota = (A: P2, B: P2, w: number) => { const m: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2 + w * .35; return ell(m[0], m[1], L, w * .5, Math.atan2(B[1] - A[1], B[0] - A[0])); };

function fundo(c: Ctx, f: Ficha, mundo: Mundo, q: number) {
  const hz = 1250, g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, f.ceu[0]); g.addColorStop(1, f.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, hz); c.fillStyle = f.chao; c.fillRect(0, hz, W, H - hz);
  const tipo = f.fundo === 'geometrico' || f.fundo === 'nenhum' ? f.fundo : mundo === 'cidade' ? 'predios' : mundo === 'praia' ? 'ondas' : f.fundo, T = f.tintas, ink = f.contorno.cor;
  c.lineJoin = 'round'; c.lineWidth = Math.max(2, f.contorno.larg * .6); c.strokeStyle = ink;
  if (tipo === 'montanhas') [[0, 520, .9], [380, 640, 1.1], [760, 460, .8]].forEach(([x, h, s], i) => { c.fillStyle = T[i % T.length] + 'aa'; c.beginPath(); c.moveTo(x - 360 * s, hz); c.lineTo(x, hz - h); c.lineTo(x + 380 * s, hz); c.closePath(); c.fill(); c.stroke(); });
  else if (tipo === 'predios') [[20, 560], [250, 760], [520, 480], [760, 680]].forEach(([x, h], i) => { c.fillStyle = T[i % T.length]; c.globalAlpha = .55; c.fillRect(x, hz - h, 230, h); c.globalAlpha = 1; c.strokeRect(x, hz - h, 230, h); for (let y = hz - h + 50; y < hz - 60; y += 90) for (let xx = x + 26; xx < x + 190; xx += 60) c.strokeRect(xx, y, 26, 40); });
  else if (tipo === 'ondas') { for (let k = 0; k < 6; k++) { c.beginPath(); for (let x = 0; x <= W; x += 20) { const y = hz - 160 + k * 38 + Math.sin(x / 90 + q * .8 + k) * 14; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
  else if (tipo === 'geometrico') { for (let k = 0; k < 9; k++) { c.fillStyle = T[k % T.length]; c.globalAlpha = .45; const x = R(k, 3) * W, y = 150 + R(k, 5) * 900, s = 120 + R(k, 7) * 220; if (k % 3 === 0) c.fillRect(x - s / 2, y - s / 2, s, s); else if (k % 3 === 1) { c.beginPath(); c.arc(x, y, s / 2, 0, TAU); c.fill(); } else { c.beginPath(); c.moveTo(x, y - s / 2); c.lineTo(x + s / 2, y + s / 2); c.lineTo(x - s / 2, y + s / 2); c.closePath(); c.fill(); } c.globalAlpha = 1; } }
  if (mundo === 'interior') { c.strokeStyle = ink; c.globalAlpha = .4; for (let x = 60; x < W; x += 150) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hz); c.stroke(); } c.globalAlpha = 1; }
}
function preenche(c: Ctx, path: Path2D, cor: string, f: Ficha, q: number, k: number, bb: [number, number, number, number]) {
  c.fillStyle = cor; c.fill(path); if (f.preench === 'chapado') return;
  c.save(); c.clip(path); const [x0, y0, x1, y1] = bb, esc = escuro(cor, .62);
  if (f.preench === 'hachura') { c.strokeStyle = esc; c.lineWidth = 3; c.beginPath(); for (let d = x0 - (y1 - y0); d < x1; d += 14) { c.moveTo(d, y1); c.lineTo(d + (y1 - y0), y0); } c.stroke(); }
  else if (f.preench === 'pontos') { c.fillStyle = esc; for (let y = y0; y < y1; y += 16) for (let x = x0 + ((y / 16) % 2) * 8; x < x1; x += 16) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } }
  else { c.globalAlpha = .35; for (let i = 0; i < 40; i++) { const x = x0 + R(k * 40 + i, 1) * (x1 - x0), y = y0 + R(k * 40 + i, 2) * (y1 - y0); c.strokeStyle = i % 2 ? esc : escuro(cor, 1.18); c.lineWidth = 8 + R(i, k) * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + R(i, 4) * 40, y + 10 - R(i, 5) * 20); c.stroke(); } c.globalAlpha = 1; }
  c.restore(); }
function figura(c: Ctx, f: Ficha, fg: ReturnType<typeof figuras>[number], i: number, q: number) {
  const j = fg.j, s = fg.head / 76, nk = j.neck, pe = j.pelvis, hc: P2 = [(j.head[0] + j.crown[0]) / 2, (j.head[1] + j.crown[1]) / 2], cor = fg.look?.roupa ?? f.tintas[(i + (fg.quem === 'theo' ? 1 : 0)) % f.tintas.length], pele = fg.look?.pele ?? f.tintas[(i + 1) % f.tintas.length];
  const seg = (a: P2, b: P2, wa: number, wb: number) => f.corpo === 'bloco' ? bloco(a, b, (wa + wb) / 2) : f.corpo === 'gota' ? gota(a, b, (wa + wb) / 2) : limb(a, b, wa, wb);
  const partes: [Path2D, string][] = [];
  if (f.corpo === 'palito') { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cor; c.lineWidth = f.contorno.larg * 1.5 * Math.max(.7, s); c.beginPath(); c.moveTo(...nk); c.lineTo(...pe);
    for (const sd of ['L', 'R']) { c.moveTo(...nk); c.lineTo(...j['shoulder' + sd]); c.lineTo(...j['elbow' + sd]); c.lineTo(...j['wrist' + sd]); c.moveTo(...pe); c.lineTo(...j['knee' + sd]); c.lineTo(...j['ankle' + sd]); c.lineTo(j['ankle' + sd][0] + 28 * s, j['ankle' + sd][1]); } c.stroke(); }
  else { partes.push([seg(nk, pe, 70 * s, 60 * s), cor]);
    for (const sd of ['L', 'R']) { partes.push([seg(nk, j['shoulder' + sd], 34 * s, 34 * s), cor], [seg(j['shoulder' + sd], j['elbow' + sd], 34 * s, 32 * s), cor], [seg(j['elbow' + sd], j['wrist' + sd], 32 * s, 30 * s), pele], [seg(j['hip' + sd], j['knee' + sd], 40 * s, 36 * s), f.tintas[(i + 2) % f.tintas.length]], [seg(j['knee' + sd], j['ankle' + sd], 34 * s, 30 * s), f.tintas[(i + 2) % f.tintas.length]]); } }
  const r = 40 * s; if (f.cabeca === 'quadrada' || f.cabeca === 'triangulo') hc[1] += r * .3; const cabeca = f.cabeca === 'quadrada' ? (() => { const p = new Path2D(); p.rect(hc[0] - r, hc[1] - r, r * 2, r * 2); return p; })() : f.cabeca === 'triangulo' ? (() => { const p = new Path2D(); p.moveTo(hc[0], hc[1] - r * 1.15); p.lineTo(hc[0] + r * 1.1, hc[1] + r * .8); p.lineTo(hc[0] - r * 1.1, hc[1] + r * .8); p.closePath(); return p; })() : f.cabeca === 'oval' ? ell(hc[0], hc[1], r * .8, r * 1.1) : circ(hc[0], hc[1], r);
  partes.push([cabeca, pele]);
  const tr = f.contorno.tremor, ox = (R(q, i + 1) - .5) * tr * 2, oy = (R(q, i + 7) - .5) * tr * 2;   // o contorno "ferve" a cada quadro do estilo
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = f.contorno.cor; c.lineWidth = f.contorno.larg * Math.max(.7, s);
  partes.forEach(([p], k) => { c.save(); c.translate(ox, oy); c.stroke(p); c.restore(); });
  const bb: [number, number, number, number] = [Math.min(j.ankleL[0], j.ankleR[0], hc[0]) - 200, hc[1] - r * 1.3, Math.max(j.ankleL[0], j.ankleR[0], hc[0]) + 200, Math.max(j.ankleL[1], j.ankleR[1]) + 40];
  partes.forEach(([p, k], n) => preenche(c, p, k, f, q, n + i * 20, bb));
  c.save(); c.translate(ox, oy); partes.forEach(([p]) => c.stroke(p)); c.restore();
  if (f.rosto) { c.fillStyle = f.contorno.cor; c.beginPath(); c.arc(hc[0] - r * .35, hc[1] - r * .1, 5 * s + 2, 0, TAU); c.arc(hc[0] + r * .35, hc[1] - r * .1, 5 * s + 2, 0, TAU); c.fill(); c.lineWidth = 4 * s + 1; c.beginPath(); c.arc(hc[0], hc[1] + r * .2, r * .3, .2, Math.PI - .2); c.stroke(); }
}
export function quadroLivre(c: Ctx, f: Ficha, cena: Cena, mundo: Mundo, lf: number, n: number) {
  const q = Math.floor(lf / (30 / f.fps)); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
  fundo(c, f, mundo, q); figuras(cena, q * (30 / f.fps), n).forEach((fg, i) => figura(c, f, fg, i, q));
  if (mundo === 'noite') { c.fillStyle = 'rgba(10,10,60,.42)'; c.fillRect(0, 0, W, H); }
  if (f.grao > 0) { const N = Math.round(f.grao * 5000); for (let i = 0; i < N; i++) { c.fillStyle = R(i, q) > .5 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.22)'; const s = 1 + R(i, 9) * 3; c.fillRect(R(i, q + 1) * W, R(i, q + 2) * H, s, s); } }
  c.restore(); }

// a IA escreve uma ficha de estilo nova a partir de uma descrição
export async function criaEstiloIA(desc: string): Promise<Omit<Ficha, 'id'>> {
  const s = await ia(); if (!s) throw new Error('Nenhuma IA conectada. Use os estilos prontos.');
  const r = await s(`Invente um ESTILO DE DESENHO ANIMADO a partir desta descrição: "${desc}".
Responda SÓ com JSON (cores #rrggbb), escolhendo bem cada campo para o estilo ficar reconhecível e diferente dos outros:
{"nome":"nome curto","nota":"uma frase sobre o traço","ceu":["#topo","#horizonte"],"chao":"#...","tintas":["#...","#...","#..."],
"contorno":{"cor":"#...","larg":8,"tremor":2},"corpo":"capsula|bloco|gota|palito","cabeca":"redonda|quadrada|triangulo|oval","rosto":true,
"preench":"chapado|hachura|pontos|pincelada","fundo":"montanhas|predios|ondas|geometrico|nenhum","grao":0.3,"fps":8}
larg do contorno de 2 a 18; tremor de 0 a 6 (traço que ferve); grao de 0 a 1 (textura de papel/filme); fps de 4 a 24 (ritmo do desenho: baixo = stop-motion).`, { modelTier: 'default', cache: false, nivel: 'forte', etapa: 'estilo' });
  const t = r.text || '', i = t.indexOf('{'), k = t.lastIndexOf('}'); if (i < 0 || k < i) throw new Error('A IA não devolveu o estilo no formato pedido.');
  const o = JSON.parse(t.slice(i, k + 1)), hex = (v: any, d: string) => /^#[0-9a-f]{6}$/i.test(v) ? v : d, num = (v: any, a: number, b: number, d: number) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d, um = <T extends string>(v: any, l: readonly T[], d: T): T => (l as readonly string[]).includes(v) ? v : d;
  return { nome: String(o.nome || desc).slice(0, 28), nota: String(o.nota || '').slice(0, 140), ceu: [hex(o.ceu?.[0], '#cfe6f2'), hex(o.ceu?.[1], '#f6eee0')], chao: hex(o.chao, '#bcd6a8'),
    tintas: (Array.isArray(o.tintas) ? o.tintas : []).slice(0, 5).map((x: any) => hex(x, '#cc5544')).concat(['#cc5544', '#4488cc', '#e8c040']).slice(0, Math.max(3, Math.min(5, (o.tintas || []).length))),
    contorno: { cor: hex(o.contorno?.cor, '#222222'), larg: num(o.contorno?.larg, 2, 18, 6), tremor: num(o.contorno?.tremor, 0, 6, 2) }, corpo: um(o.corpo, ['capsula', 'bloco', 'gota', 'palito'] as const, 'capsula'), cabeca: um(o.cabeca, ['redonda', 'quadrada', 'triangulo', 'oval'] as const, 'redonda'), rosto: o.rosto !== false,
    preench: um(o.preench, ['chapado', 'hachura', 'pontos', 'pincelada'] as const, 'chapado'), fundo: um(o.fundo, ['montanhas', 'predios', 'ondas', 'geometrico', 'nenhum'] as const, 'montanhas'), grao: num(o.grao, 0, 1, .3), fps: Math.round(num(o.fps, 4, 24, 12)) };
}
