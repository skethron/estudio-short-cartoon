// FILA DE TAREFAS: roteiro, trilha e exportação rodam em segundo plano; a pessoa continua editando e é avisada no fim.
import { useSyncExternalStore } from 'react';
export type Tarefa = { id: number; nome: string; prog: number; msg: string; estado: 'andando' | 'pronta' | 'erro' | 'cancelada'; url?: string; arquivo?: string; fim?: number; cancela?: () => void };
let lista: Tarefa[] = [], seq = 0; const ouvintes = new Set<() => void>(); const avisa = () => { lista = [...lista]; ouvintes.forEach((f) => f()); };
export const useTarefas = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; }, () => lista);
export function tarefa(nome: string, corpo: (t: { prog: (k: number, msg?: string) => void; cancelado: () => boolean }) => Promise<{ url?: string; arquivo?: string } | void>): Promise<void> {
  const t: Tarefa = { id: ++seq, nome, prog: 0, msg: 'Começando…', estado: 'andando' }; let cancelado = false; t.cancela = () => { cancelado = true; t.msg = 'Cancelando…'; avisa(); }; lista = [t, ...lista]; avisa();
  return corpo({ prog: (k, msg) => { t.prog = k; if (msg) t.msg = msg; avisa(); }, cancelado: () => cancelado }).then((r) => { t.estado = 'pronta'; t.prog = 1; t.msg = 'Pronto.'; if (r) { t.url = r.url; t.arquivo = r.arquivo; } t.fim = Date.now(); avisa(); },
    (e) => { t.estado = cancelado ? 'cancelada' : 'erro'; t.msg = cancelado ? 'Cancelada.' : String(e instanceof Error ? e.message : e); t.fim = Date.now(); avisa(); });
}
export const limpaTarefa = (id: number) => { lista = lista.filter((t) => t.id !== id); avisa(); };
