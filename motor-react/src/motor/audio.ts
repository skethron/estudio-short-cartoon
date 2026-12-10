// SOM da história: narração Kokoro (voz neural no aparelho) e trilha (música por clima + efeitos, -14 LUFS) do motor do
// estúdio, chamados pela página do motor dos guias (motor-legado.html). A duração de cada cena passa a seguir a fala.
import { abreLegado } from './legado';
import type { Historia, Cena } from './historia';

export type Som = { samples: Float32Array; sr: number };
const ROSTO_LEGADO: Record<string, string> = { contente: 'contente', riso: 'euforia', surpresa: 'susto', triste: 'triste', bravo: 'bravo', pensativo: 'pensativo', neutro: 'neutro' };
const paraLegado = (c: Cena) => ({ dur: c.dur, fala: c.fala, mundo: c.mundo === 'interior' ? 'interior' : c.mundo === 'noite' ? 'noite' : 'dia', rosto: ROSTO_LEGADO[c.gente[0]?.rosto ?? 'neutro'], parado: false, camera: 'media' });
const iframeWin = async () => { await abreLegado(); return (document.querySelector('iframe[title="motor dos 7 guias"]') as HTMLIFrameElement).contentWindow as any; };

// narra as falas; devolve a história com a duração de cada cena ajustada à fala (mínimo 1,2 s) e a voz
export async function narra(h: Historia, voz: string, prog: (m: string) => void): Promise<{ h: Historia; voz: Som }> {
  const w = await iframeWin(), r = await w.MOTOR.narra(h.cenas.map((c) => ({ fala: c.fala, dur: Math.max(1, Math.min(1.5, c.dur)), rosto: ROSTO_LEGADO[c.gente[0]?.rosto ?? 'neutro'] })), voz, prog);
  const cenas = h.cenas.map((c, i) => ({ ...c, dur: Math.max(1.2, Math.round((r.durs[i] ?? c.dur) * 30) / 30) }));
  return { h: { ...h, cenas }, voz: { samples: new Float32Array(r.samples), sr: r.sampleRate } };
}
export async function trilha(h: Historia, voz: Som | null, musica = true, efeitos = true): Promise<Som | null> {
  const w = await iframeWin(), dur = h.cenas.reduce((a, c) => a + Math.round(c.dur * 30), 0) / 30;
  const m = await w.MOTOR.trilha({ dur, cenas: h.cenas.map(paraLegado), voz: voz ? { samples: voz.samples, sampleRate: voz.sr } : null, musica, efeitos });
  return m ? { samples: new Float32Array(m), sr: 48000 } : null;
}
export const wav = (s: Som) => { const n = s.samples.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), t = (o: number, x: string) => [...x].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  t(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, s.sr, true); v.setUint32(28, s.sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s.samples[i])) * 32767, true); return new Blob([b], { type: 'audio/wav' }); };
