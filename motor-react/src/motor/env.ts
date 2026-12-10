// Env do núcleo de arte (anidoodle core.ts): superfícies fora da tela e cache. O núcleo nunca cria canvas sozinho.
import type { Env, Layer } from '../vendor/anidoodle/core';
export const superficie = (w: number, h: number): Layer => {
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  return { canvas: c as Layer['canvas'], ctx: (c as HTMLCanvasElement).getContext('2d') as CanvasRenderingContext2D };
};
export const criaEnv = (W: number, H: number, scale = 1): Env => ({ W, H, scale, canvas: superficie, cache: new Map() });
