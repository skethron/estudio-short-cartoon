// Exporta a história em MP4 (H.264, 30 q/s) no próprio navegador (WebCodecs + mp4-muxer). Se as ferramentas do computador
// estiverem abertas (ferramentas-locais, 127.0.0.1:8790), o ffmpeg refaz o arquivo final (volume -14 LUFS, faststart).
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { quadroHistoria, quadros, FPS, type Historia } from './historia';
import { W, H } from './pintura';
import type { Som } from './audio';

export async function exporta(h: Historia, prog: (k: number, msg: string) => void, cancela: () => boolean = () => false, som: Som | null = null): Promise<Blob> {
  if (typeof VideoEncoder === 'undefined') throw new Error('Este navegador não grava vídeo (WebCodecs). Use o Chrome ou o Edge atualizados.');
  // H.264 quando o navegador tem (Chrome, Edge); senão VP9 dentro do MP4 (o ffmpeg do computador converte para H.264 no fim)
  let falha: unknown = null;
  const avc = (await VideoEncoder.isConfigSupported({ codec: 'avc1.640034', width: W, height: H, bitrate: 8e6, framerate: FPS })).supported;
  // áudio: AAC quando dá, senão Opus (o ffmpeg do computador converte para AAC no fim)
  const aac = som ? (await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: som.sr, numberOfChannels: 1, bitrate: 192000 })).supported : false;
  const total = quadros(h), muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: avc ? 'avc' : 'vp9', width: W, height: H }, ...(som ? { audio: { codec: aac ? 'aac' : 'opus', sampleRate: som.sr, numberOfChannels: 1 } } : {}), fastStart: 'in-memory' });
  if (som) { const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => { falha = e; } }); ae.configure({ codec: aac ? 'mp4a.40.2' : 'opus', sampleRate: som.sr, numberOfChannels: 1, bitrate: 192000 });
    const n = Math.min(som.samples.length, Math.round(total / FPS * som.sr)), bloco = som.sr; for (let i = 0; i < n; i += bloco) { const d = som.samples.slice(i, Math.min(n, i + bloco)) as Float32Array<ArrayBuffer>; const ad = new AudioData({ format: 'f32', sampleRate: som.sr, numberOfFrames: d.length, numberOfChannels: 1, timestamp: Math.round(i / som.sr * 1e6), data: d }); ae.encode(ad); ad.close(); }
    await ae.flush(); ae.close(); }
  const enc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { falha = e; } });
  enc.configure({ codec: avc ? 'avc1.640034' : 'vp09.00.40.08', width: W, height: H, bitrate: 8e6, framerate: FPS });
  const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), ctx = cv.getContext('2d')!;
  for (let f = 0; f < total; f++) {
    if (cancela()) { enc.close(); throw new Error('cancelado'); } if (falha) throw falha;
    quadroHistoria(ctx, h, f); const vf = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    enc.encode(vf, { keyFrame: f % 60 === 0 }); vf.close(); if (enc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 5));
    if (f % 3 === 0) { prog(f / total, `Quadro ${f + 1} de ${total}`); await new Promise((r) => setTimeout(r, 0)); }
  }
  await enc.flush(); muxer.finalize(); let mp4 = new Blob([muxer.target.buffer], { type: 'video/mp4' });
  try { const r = await fetch('http://127.0.0.1:8790/finaliza?ext=.mp4', { method: 'POST', body: mp4, signal: AbortSignal.timeout(120000) }); if (r.ok && r.headers.get('Content-Type') === 'video/mp4') { prog(1, 'Arquivo final refeito pelo ffmpeg do computador'); mp4 = await r.blob(); } } catch { /* sem as ferramentas do computador: fica o MP4 do navegador */ }
  return mp4;
}
