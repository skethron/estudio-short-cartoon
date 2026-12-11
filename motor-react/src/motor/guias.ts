// OS 7 ESTILOS ANTIGOS (guias: palito, cinema, blocos, pixel, doc3d, realista, mapa) USÁVEIS na história do Motor novo.
// O desenho vem do motor dos guias (motor-legado.html, o mesmo do estúdio principal, em 1080×1920): cenário 3D e personagem 2D.
// As cenas da história viram cenas do motor antigo; ele aplica a própria câmera, legenda e transição do guia.
import { abreLegado } from './legado';
import { W, H } from './pintura';
import type { Historia } from './historia';
import { GUIAS } from '../estilos/guias';

let pronto: { motor: any; tela: HTMLCanvasElement } | null = null, carregando: Promise<void> | null = null;
export const carregaGuias = () => carregando ??= abreLegado().then((x) => { pronto = x as any; });
export const guiasProntos = () => !!pronto;
const ROSTO: Record<string, string> = { neutro: 'neutro', contente: 'contente', riso: 'euforia', surpresa: 'susto', triste: 'triste', bravo: 'bravo', pensativo: 'pensativo' };
const POSE: Record<string, string> = { parado: 'repouso', andar: 'repouso', correr: 'repouso', acenar: 'acena', sentar: 'repouso', agachar: 'repouso', alcancar: 'maos_alto', pular: 'maos_alto', apontar: 'apontaE', dancar: 'aberto' };
const CAMERAS = ['longe', 'perto', 'lado'];
export const paraGuia = (h: Historia) => h.cenas.map((c, i) => { const g = c.gente[0], g2 = c.gente[1], pessoa = (p?: typeof g) => p ? (p.quem === 'theo' ? 'cidadao' : 'mulher') : '';
  return { dur: c.dur, fala: c.fala, mundo: c.mundo, p1: pessoa(g) || 'cidadao', p2: pessoa(g2), rosto: ROSTO[g?.rosto ?? 'neutro'] ?? 'neutro', pose: POSE[g?.acao ?? 'parado'] ?? 'repouso', camera: i === 0 ? 'longe' : CAMERAS[i % 3], placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } }; });
/** desenha o quadro f no ctx; devolve false se o motor antigo ainda está carregando */
export function quadroGuia(ctx: CanvasRenderingContext2D, id: string, h: Historia, f: number): boolean {
  if (!pronto) { void carregaGuias(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10161f'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#9fb0c3'; ctx.font = '700 54px Arial'; ctx.textAlign = 'center'; ctx.fillText('Carregando o motor dos 7 guias…', W / 2, H / 2); ctx.restore(); return false; }
  pronto.motor.quadro(id, paraGuia(h), f); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(pronto.tela, 0, 0, W, H); ctx.restore(); return true;
}
export const ITENS_GUIAS = GUIAS.map((g) => ({ id: 'guia:' + g.id, nome: g.nome, nota: g.frase, capa: `../exemplos/${g.id}-1.jpg` }));
