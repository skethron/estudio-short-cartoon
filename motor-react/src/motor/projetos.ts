// BIBLIOTECA "Meus vídeos": projetos guardados no aparelho (localStorage) com miniatura, e cópia de segurança em arquivo.
import type { Historia } from './historia';
import { quadros, FPS } from './historia';
export type Projeto = { id: string; titulo: string; criado: number; editado: number; seg: number; cenas: number; mini: string; h: Historia };
const CH = 'motor_projetos';
export const lista = (): Projeto[] => { try { return JSON.parse(localStorage.getItem(CH) || '[]'); } catch { return []; } };
const grava = (l: Projeto[]) => { try { localStorage.setItem(CH, JSON.stringify(l)); return true; } catch { return false; } };
export function salva(h: Historia, titulo: string, mini: string, id?: string): { ok: boolean; id: string } {
  const l = lista(), antigo = l.find((p) => p.id === id), novo: Projeto = { id: id ?? 'p' + Date.now().toString(36), titulo: titulo || h.cenas[0]?.fala.slice(0, 50) || 'Sem título', criado: antigo?.criado ?? Date.now(), editado: Date.now(), seg: Math.round(quadros(h) / FPS), cenas: h.cenas.length, mini, h };
  return { ok: grava([novo, ...l.filter((p) => p.id !== novo.id)]), id: novo.id };
}
export const apaga = (id: string) => grava(lista().filter((p) => p.id !== id));
export const usoBytes = () => (localStorage.getItem(CH) ?? '').length * 2;
export const projetoParaArquivo = (p: Projeto) => new Blob([JSON.stringify({ tipo: 'motor-novo-projeto', versao: 1, titulo: p.titulo, h: p.h })], { type: 'application/json' });
export const lerArquivo = async (f: File): Promise<{ titulo: string; h: Historia }> => { const o = JSON.parse(await f.text()); if (o?.tipo !== 'motor-novo-projeto' || !o.h?.cenas) throw new Error('Este arquivo não é um projeto do Motor novo.'); return { titulo: o.titulo || 'Importado', h: o.h }; };
