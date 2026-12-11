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

// catálogo de vozes do Motor novo. Só há vozes masculinas do Kokoro no aparelho; as femininas vêm da Microsoft pelas ferramentas do computador.
export type VozInfo = { id: string; nome: string; genero: 'homem' | 'mulher'; tom: 'grave' | 'média' | 'aguda'; onde: 'aparelho' | 'computador'; nota: string };
export const VOZES: VozInfo[] = [
  { id: 'antonio', nome: 'Antônio', genero: 'homem', tom: 'média', onde: 'computador', nota: 'Microsoft, a mais natural. Precisa das ferramentas do computador abertas e internet; sem elas entra a Nicola.' },
  { id: 'edge-francisca', nome: 'Francisca', genero: 'mulher', tom: 'média', onde: 'computador', nota: 'Microsoft, feminina. Precisa das ferramentas do computador abertas e internet.' },
  { id: 'edge-thalita', nome: 'Thalita', genero: 'mulher', tom: 'média', onde: 'computador', nota: 'Microsoft, feminina e multilíngue. Precisa das ferramentas do computador abertas e internet.' },
  { id: 'kokoro-nicola', nome: 'Nicola', genero: 'homem', tom: 'média', onde: 'aparelho', nota: 'Kokoro: fica no aparelho, sem internet.' },
  { id: 'kokoro-alex-grave', nome: 'Alex grave', genero: 'homem', tom: 'grave', onde: 'aparelho', nota: 'Kokoro: voz grave, fica no aparelho.' },
  { id: 'kokoro-alex-santa', nome: 'Alex e Santa', genero: 'homem', tom: 'média', onde: 'aparelho', nota: 'Kokoro: mistura de duas vozes, fica no aparelho.' },
];
const juntaSom = (l: Float32Array[]) => { const t = l.reduce((a, x) => a + x.length, 0), o = new Float32Array(t); let p = 0; for (const x of l) { o.set(x, p); p += x.length; } return o; };
// narra cada cena com a voz dela (cena.voz) ou a voz padrão; cenas vizinhas com a mesma voz são narradas juntas
export async function narraPorBloco(h: Historia, padrao: string, prog: (m: string) => void): Promise<{ h: Historia; voz: Som }> {
  const w = await iframeWin(), grupos: { voz: string; ini: number; fim: number }[] = [];
  h.cenas.forEach((c, i) => { const v = c.voz || padrao, g = grupos[grupos.length - 1]; if (g && g.voz === v) g.fim = i + 1; else grupos.push({ voz: v, ini: i, fim: i + 1 }); });
  const partes: Float32Array[] = [], durs: number[] = []; let sr = 24000;
  for (const g of grupos) { prog(`Narrando com ${VOZES.find((x) => x.id === g.voz)?.nome ?? g.voz}…`);
    const r = await w.MOTOR.narra(h.cenas.slice(g.ini, g.fim).map((c) => ({ fala: c.fala, dur: Math.max(1, Math.min(1.5, c.dur)), rosto: ROSTO_LEGADO[c.gente[0]?.rosto ?? 'neutro'] })), g.voz, prog); partes.push(new Float32Array(r.samples)); sr = r.sampleRate; durs.push(...r.durs); }
  const cenas = h.cenas.map((c, i) => ({ ...c, dur: Math.max(1.2, Math.round((durs[i] ?? c.dur) * 30) / 30) }));
  return { h: { ...h, cenas }, voz: { samples: juntaSom(partes), sr } };
}
// amostra curta de uma voz para ouvir antes de escolher
export async function amostra(voz: string, prog: (m: string) => void): Promise<Som> {
  const w = await iframeWin(), r = await w.MOTOR.narra([{ fala: 'Esta é a minha voz. Posso contar a sua história.', dur: 1.2, rosto: 'neutro' }], voz, prog); return { samples: new Float32Array(r.samples), sr: r.sampleRate };
}
// decodifica um arquivo de áudio (mp3, wav, m4a) para mono
export async function leAudio(f: Blob): Promise<Som> { const ac = new AudioContext(), b = await ac.decodeAudioData(await f.arrayBuffer()), m = new Float32Array(b.length);
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < b.length; i++) m[i] += d[i] / b.numberOfChannels; } ac.close(); return { samples: m, sr: b.sampleRate }; }
export const tocaSom = (s: Som) => { const ac = new AudioContext(), b = ac.createBuffer(1, s.samples.length, s.sr); b.copyToChannel(s.samples as Float32Array<ArrayBuffer>, 0); const src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.start(); src.onended = () => ac.close(); };
// grava a voz do microfone (para o modo "já tenho a narração")
export async function gravaMicrofone(): Promise<{ para: () => Promise<Som> }> {
  const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } }), rec = new MediaRecorder(fluxo), partes: Blob[] = []; rec.ondataavailable = (e) => partes.push(e.data); rec.start();
  return { para: () => new Promise<Som>((ok, no) => { rec.onstop = async () => { fluxo.getTracks().forEach((t) => t.stop()); try { ok(await leAudio(new Blob(partes, { type: rec.mimeType }))); } catch (e) { no(e); } }; rec.stop(); }) };
}
