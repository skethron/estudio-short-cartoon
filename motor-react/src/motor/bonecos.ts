// DOIS ESTILOS COM PERSONAGEM DESENHADO DO ZERO (sem o esqueleto de traço do anidoodle): a pose vem do mesmo esqueleto
// (articulações projetadas), mas a figura é feita de formas próprias de cada estilo.
//  - MANGUEIRA (anos 1930, huashu 33_rubberhose): cabeça enorme, olhos de torta, nariz-bolinha, braços e pernas de mangueira
//    sem cotovelo, luvas brancas de 4 dedos, sapatos ovais; traço de uma pressão só que ferve a cada 2 quadros; tudo em cinzas, filme riscado.
//  - HARING (anos 1980): figura sem rosto, traço grosso preto, cor chapada única, membros de tubo, linhas de movimento radiais, fundo vibrante.
import type { Ctx } from '../vendor/anidoodle/core';
import { camera, project, type V3 } from '../vendor/anidoodle/character/math3';
import { rigFor } from '../vendor/anidoodle/character/human/figure';
import { MIRA_SPEC } from '../vendor/anidoodle/characters/mira';
import { THEO_SPEC } from '../vendor/anidoodle/characters/theo';
import { poseDe, move, type Cena } from './historia';
import { W, H, type Mundo } from './pintura';

export const BONECOS = [
  { id: 'mangueira', nome: 'Desenho de mangueira (anos 1930)', nota: 'cabeça enorme, olhos de torta, braços de mangueira, luvas brancas, filme riscado em cinza' },
  { id: 'haring', nome: 'Haring (anos 1980)', nota: 'figura sem rosto, traço grosso preto, cor chapada, linhas de movimento, fundo vibrante' },
];
const R = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
type P2 = [number, number];
type Fig = { look?: import('./elenco').Look; j: Record<string, P2>; head: number; quem: 'mira' | 'theo'; falando: boolean; acao: string; sentado: boolean };

export function figuras(c: Cena, lf: number, n: number): Fig[] {
  const lens = 4130, cy = 1207;
  return c.gente.map((p) => { const { pose, anda } = poseDe(p, lf, n, true), x0 = move(p.acao) ? anda : 0, cx = move(p.acao) ? (p.lado > 0 ? W - 220 : 220) + anda * 210 : W / 2 + p.lado * (c.gente.length > 1 ? 250 : 0);
    const cam = camera([x0, 0.95, 5.4], [x0, 0.88, 0], lens, Math.max(170, Math.min(W - 170, cx)), cy), rig = rigFor(p.quem === 'mira' ? MIRA_SPEC : THEO_SPEC, pose), j: Record<string, P2> = {};
    for (const [k, v] of Object.entries(rig.joints)) { const q = project(cam, v as V3); j[k] = [q.x, q.y]; }
    const hd = Math.hypot(j.crown[0] - j.head[0], j.crown[1] - j.head[1]);
    return { look: p.look, j, head: hd, quem: p.quem, falando: true, acao: p.acao, sentado: p.acao === 'sentar' };
  });
}
const arco = (a: P2, b: P2, dobra: number): P2 => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [(a[0] + b[0]) / 2 - dy / l * dobra, (a[1] + b[1]) / 2 + dx / l * dobra]; };

// peças copiadas do huashu (MIT): cápsula de membro, elipse/círculo como Path2D, olho de torta, mangueira (contorno + miolo), luva de 4 dedos
const TAU = Math.PI * 2;
export const limb = (A: P2, B: P2, wA: number, wB: number) => { const p = new Path2D(), a = Math.atan2(B[1] - A[1], B[0] - A[0]), n = a + Math.PI / 2;
  p.moveTo(A[0] + Math.cos(n) * wA / 2, A[1] + Math.sin(n) * wA / 2); p.lineTo(B[0] + Math.cos(n) * wB / 2, B[1] + Math.sin(n) * wB / 2); p.arc(B[0], B[1], wB / 2, n, n - Math.PI, true);
  p.lineTo(A[0] - Math.cos(n) * wA / 2, A[1] - Math.sin(n) * wA / 2); p.arc(A[0], A[1], wA / 2, n - Math.PI, n - TAU, true); p.closePath(); return p; };
export const ell = (x: number, y: number, rx: number, ry: number, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; };
export const circ = (x: number, y: number, r: number) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
const suave = (pts: P2[], fechado = true, k = .5) => { const n = pts.length, p = new Path2D(), g = (i: number) => fechado ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (fechado ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 3 * 2 * .5 * 1, p1[1] + (p2[1] - p0[1]) * k / 3 * 2 * .5, p2[0] - (p3[0] - p1[0]) * k / 3 * 2 * .5, p2[1] - (p3[1] - p1[1]) * k / 3 * 2 * .5, p2[0], p2[1]); } if (fechado) p.closePath(); return p; };

// ================= MANGUEIRA (portado de huashu 33_rubberhose.js) =================
const INK = '#16130f', PAPEL = '#efe7d2', LT = '#d9d0b8', MID = '#a39a84', DK = '#5e574b', BEAT = 60 / 128;
const bnc = (tq: number, ph = 0) => Math.abs(Math.sin(Math.PI * (tq / BEAT + ph)));   // 0 = no chão, 1 = no ponto mais alto
function boing(c: Ctx, ax: number, ay: number, b: number, amp: number, fn: () => void, k = 1) { c.save(); c.translate(ax, ay - b * amp); const sq = (1 - b) * .09 * k, st = b * .05 * k; c.scale(1 + sq - st * .6, 1 - sq + st); c.translate(-ax, -ay); fn(); c.restore(); }
const tinta = (c: Ctx, w = 6) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; };
const F = (c: Ctx, p: Path2D, cor: string, w = 6) => { c.fillStyle = cor; c.fill(p); tinta(c, w); c.stroke(p); };
function olhoTorta(c: Ctx, x: number, y: number, rx: number, ry: number, olha: number, pisca: boolean, cilios: boolean) {   // olho: órbita branca + pupila preta com uma cunha cortada
  if (pisca) { tinta(c, 5); c.beginPath(); c.ellipse(x, y + ry * .2, rx, ry * .5, 0, .15, Math.PI - .15); c.stroke(); return; }
  F(c, ell(x, y, rx, ry), '#fbf7ec', 4.5); const px = x + olha * rx * .35, py = y + ry * .25;
  c.save(); c.clip(ell(x, y, rx, ry)); c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, rx * .62, ry * .7, 0, 0, TAU); c.fill(); c.fillStyle = '#fbf7ec'; c.beginPath(); c.moveTo(px + rx * .05, py - ry * .05); c.arc(px, py, ry, -1.45, -.85); c.closePath(); c.fill(); c.restore();
  if (cilios) { tinta(c, 4); for (let k = 0; k < 3; k++) { const a = -2.5 + k * .45; c.beginPath(); c.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); c.lineTo(x + Math.cos(a) * (rx + 14), y + Math.sin(a) * (ry + 14) - 4); c.stroke(); } }
}
function mangueira_(c: Ctx, A: P2, B: P2, dobra: number, w: number, cor: string) {   // mangueira: um arco do ombro ao pulso, sem cotovelo; contorno de tinta + miolo claro
  const m = arco(A, B, dobra); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 10; c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(m[0], m[1], B[0], B[1]); c.stroke(); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); }
function luva(c: Ctx, x: number, y: number, ang: number, s = 1) {   // luva branca: palma, 4 dedos, punho aberto e 3 costuras
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  F(c, suave([[-30, -14], [-8, -24], [16, -22], [30, -12], [34, 4], [24, 20], [4, 24], [-20, 18], [-32, 4]]), '#fbf7ec', 5); [[22, -18], [30, -6], [30, 8]].forEach(([fx, fy]) => F(c, ell(fx + 6, fy, 11, 8, .2), '#fbf7ec', 5));
  F(c, suave([[-30, -20], [-46, -26], [-50, 0], [-46, 26], [-30, 20], [-26, 0]]), '#fbf7ec', 5); tinta(c, 3); [-6, 2, 10].forEach((xx) => { c.beginPath(); c.moveTo(xx - 10, xx * .2 - 2); c.lineTo(xx + 2, xx * .2 - 4); c.stroke(); }); c.restore(); }

function mangueira(c: Ctx, cena: Cena, mundo: Mundo, lf: number, n: number) {
  const f2 = Math.floor(lf / 2), tq = f2 * 2 / 30, noite = mundo === 'noite';   // um desenho a cada 2 quadros (12 por segundo): é o "tranco" do celuloide
  c.fillStyle = noite ? '#bdb5a0' : PAPEL; c.fillRect(0, 0, W, H); c.fillStyle = noite ? '#a79f89' : '#e5dcc5'; for (let x = 0; x < W; x += 90) c.fillRect(x, 0, 42, 1180);
  c.fillStyle = '#cfc5ab'; for (let y = 40; y < 1170; y += 100) for (let x = 64; x < W; x += 90) { c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 7, y); c.lineTo(x, y + 9); c.lineTo(x - 7, y); c.fill(); }   // losangos do papel de parede
  const hz = 1180; c.fillStyle = '#cdc3a8'; c.fillRect(0, hz, W, H - hz); tinta(c, 4); c.strokeStyle = '#8a816c'; for (let y = hz + 90; y < H; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.fillStyle = DK; c.fillRect(0, hz - 24, W, 24); tinta(c, 6); c.beginPath(); c.moveTo(0, hz - 24); c.lineTo(W, hz - 24); c.moveTo(0, hz); c.lineTo(W, hz); c.stroke();
  const sol = (x: number, y: number) => { for (let k = 0; k < 8; k++) { c.save(); c.translate(x, y); c.rotate(k / 8 * TAU + tq * 2); F(c, ell(0, -64, 15, 24), '#fbf7ec', 4.5); c.restore(); } F(c, circ(x, y, 42), LT, 5); olhoTorta(c, x - 13, y - 7, 8, 12, .3, false, false); olhoTorta(c, x + 13, y - 7, 8, 12, .3, false, false); tinta(c, 4); c.beginPath(); c.arc(x, y + 8, 15, .3, Math.PI - .3); c.stroke(); };
  if (mundo === 'campo' || mundo === 'praia') { sol(W - 190, 300); F(c, suave([[0, hz - 24], [200, hz - 240], [430, hz - 230], [620, hz - 90], [800, hz - 210], [W, hz - 80], [W, hz - 24]], true), LT, 6); }
  else if (mundo === 'cidade' || noite) { [[40, 480], [300, 360], [560, 520], [800, 400]].forEach(([x, h], i) => { c.fillStyle = i % 2 ? LT : '#cfc6ac'; c.fillRect(x, hz - 24 - h, 210, h); tinta(c, 6); c.strokeRect(x, hz - 24 - h, 210, h); c.fillStyle = '#fbf7ec'; for (let y = hz - h + 30; y < hz - 90; y += 90) for (const dx of [36, 120]) { c.fillRect(x + dx, y, 54, 56); tinta(c, 4); c.strokeRect(x + dx, y, 54, 56); } }); if (noite) sol(190, 260); }
  else { F(c, suave([[W - 380, 250], [W - 60, 250], [W - 60, 650], [W - 380, 650]], true, .01), '#fbf7ec', 7); tinta(c, 6); c.beginPath(); c.moveTo(W - 220, 250); c.lineTo(W - 220, 650); c.moveTo(W - 380, 450); c.lineTo(W - 60, 450); c.stroke(); }
  cena.gente.forEach((p, i) => { const fg = figuras(cena, f2 * 2, n)[i], mira = fg.quem === 'mira', j = fg.j, tqF = tq, b = bnc(tqF, .25 + i * .25);
    const base = Math.max(j.ankleL[1], j.ankleR[1]) + 40, cx0 = j.pelvis[0], R0 = fg.head * .92, nk = j.neck, pe = j.pelvis, ch = j.chest;
    boing(c, cx0, base, b, 18, () => {
      // pernas: mangueiras (contorno + miolo) e sapatos ovais pretos com um brilho
      for (const s of ['L', 'R']) { const hp = j['hip' + s], an = j['ankle' + s]; mangueira_(c, hp, an, s === 'L' ? 18 : -18, 34, mira ? '#f4eedc' : MID); F(c, ell(an[0] + 24, an[1] + 14, 58, 28), INK, 4); c.fillStyle = '#fbf7ec'; c.beginPath(); c.ellipse(an[0] + 40, an[1] + 3, 14, 6, -.3, 0, TAU); c.fill(); }
      // corpo: vestido ou camisa escura com bolinhas de papel; o braço de trás já fica por baixo
      const farS = j.shoulderL, farW = j.wristL; mangueira_(c, farS, farW, -30, 30, '#f4eedc'); luva(c, farW[0], farW[1] + 14, Math.atan2(farW[1] - farS[1], farW[0] - farS[0]) + 1.57, .9);
      const cor = mira ? DK : '#7a7260', cxT = (pe[0] + ch[0]) / 2, cyT = (pe[1] + ch[1]) / 2 - 6, ryT = Math.abs(pe[1] - ch[1]) / 2 + 100; const corpo = ell(cxT, cyT, 124, ryT);
      F(c, corpo, cor, 6); c.save(); c.clip(corpo); c.fillStyle = PAPEL; for (let y = cyT - ryT; y < cyT + ryT; y += 40) for (let x = cxT - 130; x < cxT + 130; x += 40) { c.beginPath(); c.arc(x + ((y / 40 | 0) % 2) * 20, y, 7, 0, TAU); c.fill(); } c.restore(); tinta(c, 6); c.stroke(corpo);
      // PESCOÇO: pescoço claro entre o corpo e a cabeça, com gola redonda (como no original)
      F(c, ell(nk[0], nk[1] - 26, 20, 34), '#f4eedc', 5); F(c, suave([[nk[0] - 50, nk[1] + 4], [nk[0] - 18, nk[1] + 32], [nk[0] + 8, nk[1] + 12], [nk[0] + 34, nk[1] + 32], [nk[0] + 60, nk[1] + 2], [nk[0], nk[1] - 8]]), '#fbf7ec', 5);
      // braço da frente: manga bufante, mangueira e luva
      const S = [j.shoulderR[0], j.shoulderR[1] + 4] as P2, Hd = j.wristR; F(c, ell(S[0], S[1], 34, 28), '#fbf7ec', 5); mangueira_(c, S, Hd, 30, 30, '#f4eedc'); luva(c, Hd[0], Hd[1] + 14, Math.atan2(Hd[1] - S[1], Hd[0] - S[0]) + 1.57, 1);
      // cabeça grande e redonda, mais alta que o pescoço
      const hc: P2 = [nk[0] + 6, nk[1] - 46 - R0 * .9];
      if (mira) F(c, suave([[hc[0] + 10, hc[1] - R0 * .95], [hc[0] + R0 * .85, hc[1] - R0 * .75], [hc[0] + R0 * 1.2, hc[1] - 10], [hc[0] + R0 * 1.15, hc[1] + R0 * .6], [hc[0] + R0 * .8, hc[1] + R0 * 1.0], [hc[0] + R0 * .4, hc[1] + R0 * .75], [hc[0] + 10, hc[1]]]), '#ddd2ae', 6);   // cabelo de trás
      F(c, ell(hc[0], hc[1] + 4, R0 * .9, R0 * .95), '#f8f3e6', 6);
      if (mira) { F(c, suave([[hc[0] - R0 * .85, hc[1] - R0 * .35], [hc[0] - R0 * .6, hc[1] - R0 * .9], [hc[0] + 10, hc[1] - R0 * 1.07], [hc[0] + R0 * .85, hc[1] - R0 * .8], [hc[0] + R0 * 1.0, hc[1] - 6], [hc[0] + R0 * .5, hc[1] - R0 * .35], [hc[0] + 6, hc[1] - R0 * .55], [hc[0] - R0 * .45, hc[1] - R0 * .46]]), '#ddd2ae', 6);
        const bb = bnc(tqF, .05 + i * .25) * 10; c.save(); c.translate(hc[0] + R0 * .5, hc[1] - R0 * 1.02 - bb); c.rotate(.3); F(c, suave([[0, 0], [-46, -30], [-52, 18]]), INK, 4); F(c, suave([[0, 0], [46, -30], [52, 18]]), INK, 4); F(c, circ(0, 0, 12), INK, 4); c.restore(); }   // laço no topo, um pouco atrasado (segue o corpo)
      else F(c, suave([[hc[0] - R0 * .95, hc[1] - R0 * .25], [hc[0] - R0 * .6, hc[1] - R0 * .95], [hc[0] + R0 * .1, hc[1] - R0 * 1.15], [hc[0] + R0 * .8, hc[1] - R0 * .85], [hc[0] + R0 * .95, hc[1] - R0 * .2], [hc[0] + R0 * .4, hc[1] - R0 * .5], [hc[0] - R0 * .3, hc[1] - R0 * .5]]), DK, 6);
      const pisca = (lf % 90) < 4, ox = R0 * .33, oy = R0 * .02, ry = R0 * .3 * (mira ? 1 : .85);
      olhoTorta(c, hc[0] - ox, hc[1] + oy, R0 * .2, ry, -.3, pisca, mira); olhoTorta(c, hc[0] + ox, hc[1] + oy - 2, R0 * .22, ry * 1.05, -.3, pisca, mira);
      c.fillStyle = INK; c.beginPath(); c.arc(hc[0], hc[1] + R0 * .34, 8, 0, TAU); c.fill();   // nariz-bolinha
      c.fillStyle = MID; for (const d of [-1, 1]) { c.beginPath(); c.arc(hc[0] + d * R0 * .6, hc[1] + R0 * .42, 12, 0, TAU); c.fill(); }   // bochechas
      const aberta = Math.abs(Math.sin(lf * .8)) * .8; tinta(c, 5); c.fillStyle = INK; c.beginPath(); c.moveTo(hc[0] - R0 * .38, hc[1] + R0 * .58); c.quadraticCurveTo(hc[0], hc[1] + R0 * (.66 + aberta * .55), hc[0] + R0 * .38, hc[1] + R0 * .58); c.quadraticCurveTo(hc[0], hc[1] + R0 * .54, hc[0] - R0 * .38, hc[1] + R0 * .58); c.fill(); c.stroke();
      if (fg.sentado) { c.fillStyle = MID; c.fillRect(pe[0] - 120, pe[1] + 70, 240, 26); tinta(c, 5); c.strokeRect(pe[0] - 120, pe[1] + 70, 240, 26); }
    }, 1.2); });
  // filme: cinza quente, grão, poeira, riscos, piscar, janela arredondada do projetor
  const im = c.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const g = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = g * .96; d[i + 1] = g * .9; d[i + 2] = g * .78; } c.putImageData(im, 0, 0);
  c.fillStyle = `rgba(255,250,235,${.04 + R(f2, 3) * .05})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = R(f2 * 5 + i, 8) < .6 ? 'rgba(20,16,12,.55)' : 'rgba(255,250,235,.6)'; c.fillRect(R(f2 * 5 + i, 1) * W, R(f2 * 5 + i, 2) * H, 2 + R(i, 4) * 5, 2 + R(i, 5) * 5); }
  if (R(Math.floor(f2 / 6), 6) < .5) { c.fillStyle = 'rgba(255,250,235,.3)'; c.fillRect(R(Math.floor(f2 / 6), 7) * W, 0, 3, H); }
  const v = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0d0b09'; c.beginPath(); c.rect(0, 0, W, H); c.roundRect(34, 50, W - 68, H - 100, 90); c.fill('evenodd');
}

// ================= HARING (portado de huashu 31_haring.js) =================
// uma figura = cápsulas de membro; TODAS são riscadas grossas em preto primeiro e só depois preenchidas, o que dá um contorno único (a união);
// sem rosto; marcador de ponta redonda de 13 px; poses duras a 8 quadros por segundo; tudo pula a 128 BPM; linhas de ação em pares; arcos junto às mãos.
const HC = { yel: '#ffd51c', green: '#16a54a', red: '#e8262b', blue: '#1f62d6', pink: '#ff6fb0', org: '#ff8a1c', white: '#ffffff', ink: '#111111' };
const FUNDO: Record<Mundo, [string, string]> = { campo: [HC.yel, HC.green], cidade: [HC.blue, HC.yel], praia: [HC.pink, HC.blue], interior: [HC.org, HC.green], noite: ['#4a1fc9', '#111111'] };
const LW = 13, hbounce = (t: number, ph = 0) => Math.pow(Math.abs(Math.sin((t * (128 / 60) + ph) * Math.PI)), .6);
function acao(c: Ctx, cx: number, cy: number, rx: number, ry: number, n: number, t: number, seed: number, len = 34, lw = 9) {   // pares de riscos radiais, trocam de ângulo a 8 por segundo
  const st = Math.floor(t * 8); c.save(); c.strokeStyle = HC.ink; c.lineWidth = lw; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = i / n * TAU + R(seed * 97 + st * 13 + i, 1) * .5, x0 = cx + Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry, L = len * (.7 + R(st + i, seed) * .6); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); c.stroke(); } c.restore(); }
const POSES_H = [{ head: [0, -210], neck: [0, -168], hip: [0, -86], hl: [-74, -150], hr: [70, -250], kl: [-30, -42], kr: [34, -42], fl: [-46, 0], fr: [44, 0] }, { head: [10, -200], neck: [6, -160], hip: [0, -84], hl: [-90, -220], hr: [86, -200], kl: [-40, -50], kr: [58, -64], fl: [-36, 0], fr: [96, -40] },
  { head: [-12, -206], neck: [-6, -166], hip: [0, -86], hl: [-70, -250], hr: [80, -150], kl: [-50, -60], kr: [26, -40], fl: [-100, -36], fr: [40, 0] }, { head: [0, -224], neck: [0, -182], hip: [0, -100], hl: [-84, -256], hr: [84, -256], kl: [-40, -54], kr: [40, -54], fl: [-60, -14], fr: [60, -14] }];
function dancarino(c: Ctx, x: number, y: number, s: number, cor: string, t: number, ph: number) {   // os mini-bonecos dançando na parede (original)
  const k = (Math.floor(t * 8) + ph) % 4, p = POSES_H[k], T = (q: number[]): P2 => [x + q[0] * s, y + q[1] * s];
  const partes = [limb(T(p.neck), T(p.hip), 64 * s, 54 * s), limb(T(p.neck), T(p.hl), 34 * s, 30 * s), limb(T(p.neck), T(p.hr), 34 * s, 30 * s), limb(T(p.hip), T(p.kl), 36 * s, 32 * s), limb(T(p.kl), T(p.fl), 32 * s, 30 * s), limb(T(p.hip), T(p.kr), 36 * s, 32 * s), limb(T(p.kr), T(p.fr), 32 * s, 30 * s), circ(T(p.head)[0], T(p.head)[1], 38 * s)];
  c.save(); c.lineJoin = 'round'; c.strokeStyle = HC.ink; c.lineWidth = LW * 2 * Math.max(.7, s); partes.forEach((q) => c.stroke(q)); c.fillStyle = cor; partes.forEach((q) => c.fill(q)); c.restore(); }
function haring(c: Ctx, cena: Cena, mundo: Mundo, lf: number, n: number) {
  const q8 = Math.floor(lf / (30 / 8)) * (30 / 8), t = q8 / 30, [parede, chao] = FUNDO[mundo], hz = 1380;   // poses sem interpolar: corte duro a 8/s
  c.fillStyle = parede; c.fillRect(0, 0, W, H); c.fillStyle = chao; c.fillRect(0, hz, W, H - hz); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = HC.ink; c.lineWidth = LW; c.beginPath(); c.moveTo(0, hz); c.lineTo(W, hz); c.stroke();
  [[150, 470, .9, HC.red], [W - 150, 560, .8, HC.white], [W - 330, 330, .6, HC.pink]].forEach(([x, y, s, k], i) => dancarino(c, x as number, (y as number), s as number, k as string, t, i));   // três bonequinhos na parede
  // bebê radiante (o motivo mais conhecido): luz em volta e um bebê engatinhando
  { const st = Math.floor(t * 8), x = W / 2 + 40, y = 330, s = 1; c.save(); c.strokeStyle = HC.ink; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 13 * Math.PI, L = (i + st) % 2 ? 40 : 66; c.beginPath(); c.moveTo(x + Math.cos(a) * 120 * s, y + Math.sin(a) * 96 * s); c.lineTo(x + Math.cos(a) * (120 * s + L), y + Math.sin(a) * (96 * s + L)); c.stroke(); } c.restore();
    const cr = st % 2, B = (q: number[]): P2 => [x + q[0] * s, y + q[1] * s], ps = [limb(B([-40, -10]), B([40, -20]), 70, 60), limb(B([-34, 0]), B([-60 + cr * 14, 50]), 26, 24), limb(B([30, -8]), B([60 - cr * 14, 50]), 26, 24), circ(B([-82, -40])[0], B([-82, -40])[1], 40)]; c.save(); c.strokeStyle = HC.ink; c.lineWidth = 22; ps.forEach((q) => c.stroke(q)); c.fillStyle = HC.white; ps.forEach((q) => c.fill(q)); c.restore(); }
  const coracao = (x: number, y: number, s: number) => { const b = 1 + .15 * hbounce(t, .5), p = new Path2D(); p.moveTo(x, y + 40 * s * b); p.bezierCurveTo(x - 70 * s * b, y - 10 * s * b, x - 40 * s * b, y - 60 * s * b, x, y - 28 * s * b); p.bezierCurveTo(x + 40 * s * b, y - 60 * s * b, x + 70 * s * b, y - 10 * s * b, x, y + 40 * s * b); p.closePath(); c.fillStyle = HC.red; c.fill(p); c.strokeStyle = HC.ink; c.lineWidth = 11; c.stroke(p); acao(c, x, y - 6, 78 * s, 70 * s, 10, t, 5, 30, 8); };
  coracao(W - 170, 860, 1.5);
  const cores = [HC.red, HC.blue, HC.green, HC.pink];
  figuras(cena, q8, n).forEach((fg, i) => {
    const cor = fg.look?.roupa ?? cores[(i + (fg.quem === 'theo' ? 1 : 0)) % 4], j = fg.j, s = fg.head / 76, quica = hbounce(t, i * .25) * 22, base = Math.max(j.ankleL[1], j.ankleR[1]), cx0 = j.pelvis[0];
    c.save(); c.translate(0, -quica); const sq = 1 + .05 * hbounce(t, i * .25 + .5); c.translate(cx0, base); c.scale(1 / sq, sq); c.translate(-cx0, -base);
    const nk = j.neck, pe = j.pelvis, hc: P2 = [(j.head[0] + j.crown[0]) / 2, (j.head[1] + j.crown[1]) / 2];
    const partes: Path2D[] = [limb(nk, pe, 64 * s, 54 * s), circ(hc[0], hc[1], 38 * s)];
    for (const sd of ['L', 'R']) { partes.push(limb(nk, j['shoulder' + sd], 34 * s, 34 * s), limb(j['shoulder' + sd], j['elbow' + sd], 34 * s, 32 * s), limb(j['elbow' + sd], j['wrist' + sd], 32 * s, 30 * s), limb(j['hip' + sd], j['knee' + sd], 36 * s, 32 * s), limb(j['knee' + sd], j['ankle' + sd], 32 * s, 30 * s), limb(j['ankle' + sd], [j['ball' + sd][0] + 10, j['ball' + sd][1]], 28 * s, 24 * s)); }
    c.lineJoin = 'round'; c.strokeStyle = HC.ink; c.lineWidth = LW * 2 * Math.max(.7, s); partes.forEach((q) => c.stroke(q)); c.fillStyle = cor; partes.forEach((q) => c.fill(q));   // primeiro o contorno de todas, depois a cor de todas
    c.strokeStyle = HC.ink; c.lineWidth = 8 * s; c.lineCap = 'round'; ['L', 'R'].forEach((sd, k) => { const w = j['wrist' + sd]; c.beginPath(); c.arc(w[0], w[1], 40 * s, k ? -.6 : 2.4, k ? .4 : 3.4); c.stroke(); });
    acao(c, hc[0], hc[1], 62 * s, 66 * s, 9, t, 11 + i, 34 * s, 9);
    if (fg.sentado) { c.fillStyle = HC.ink; c.fillRect(pe[0] - 120, pe[1] + 70, 240, 24); }
    c.restore();
  });
}
export function quadroBoneco(c: Ctx, estilo: string, cena: Cena, mundo: Mundo, lf: number, n: number) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); if (estilo === 'haring') haring(c, cena, mundo, lf, n); else mangueira(c, cena, mundo, lf, n); c.restore(); }
