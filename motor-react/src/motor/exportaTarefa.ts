// Exporta o vídeo em segundo plano (a pessoa pode continuar editando) e avisa quando termina.
import { exporta } from './exporta';
import { trilha, type Som } from './audio';
import { audioDe, type Historia } from './historia';
import { tarefa } from './tarefas';

export function exportaEmSegundoPlano(h0: Historia, voz: Som | null, som0: Som | null, aoMontarTrilha?: (s: Som | null) => void, titulo = 'vídeo') {
  const h: Historia = JSON.parse(JSON.stringify(h0));   // cópia: editar enquanto exporta não muda o que está sendo gravado
  return tarefa('Exportar vídeo (MP4)', async (t) => {
    const a = audioDe(h); let som = som0;
    if (!som && (voz || a.musica || a.efeitos)) { t.prog(0, 'Montando a trilha…'); som = await trilha(h, voz, a.musica, a.efeitos); aoMontarTrilha?.(som); }
    const b = await exporta(h, (k, m) => t.prog(k, m), t.cancelado, som);
    return { url: URL.createObjectURL(b), arquivo: (titulo.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40) || 'short') + '.mp4' };
  });
}
