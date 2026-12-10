// ESTILOS do motor novo: cada estilo desenha o QUADRO INTEIRO do seu jeito (personagem, cenário, acabamento).
// Piloto: as 9 "mãos" do anidoodle (Apache-2.0) — a mesma personagem, cada mão com o próprio traço e forma.
import type { Ctx, Env } from '../vendor/anidoodle/core';
import { HANDS } from '../vendor/anidoodle/miraTile';
import { mira } from '../vendor/anidoodle/characters/mira';
import { miraAt } from '../vendor/anidoodle/miraWalk';
import { camera } from '../vendor/anidoodle/character/math3';

export type Estilo = { id: string; nome: string; origem: string; nota: string; quadro: (ctx: Ctx, env: Env, f: number) => void; passo?: number };
export const DURACAO = 240;   // quadros (8 s a 30 q/s)

const NOMES: Record<string, string> = { woodcut: 'Xilogravura ukiyo-e', brick: 'Blocos de brinquedo', pixel: 'Pixel art', scratch: 'Raspadinha (scratchboard)', pencil: 'Lápis de cor', sumi: 'Sumi-e (tinta japonesa)', marker: 'Gibi a marcador', riso: 'Risografia', storybook: 'Livro de histórias' };

export const ESTILOS: Estilo[] = HANDS.map((h) => ({
  id: h.id, nome: NOMES[h.id] ?? h.name, origem: 'anidoodle', nota: h.note,
  passo: h.id === 'pixel' || h.id === 'brick' ? 2 : 1,
  quadro: (ctx, env, f) => {
    // câmera: a mesma do quadro da mão, ela entra andando e acena (miraAt: passos no chão, sem pé escorregar)
    const cam = camera([0.55, 0.82, 4.6], [-0.05, 0.63, 0], 3500 * (env.W / 900), env.W / 2, env.H * 0.5);
    h.draw(ctx, env, mira.toScene(miraAt(f), cam));
  },
}));
