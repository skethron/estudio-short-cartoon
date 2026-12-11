import { useEffect, useRef, useState } from 'react';
import { quadroHistoria, quadros, FPS, type Historia as H } from '../motor/historia';
import { W, H as HH } from '../motor/pintura';
import { wav, type Som } from '../motor/audio';
import { carregaGuias } from '../motor/guias';

/** a prévia do vídeo: quadro, controle de tempo e som (a posição f é compartilhada entre as telas) */
export function Previa({ h, som, f, setF, largura = 360 }: { h: H; som: Som | null; f: number; setF: (f: number | ((x: number) => number)) => void; largura?: number }) {
  const [pronto, setPronto] = useState(0), ref = useRef<HTMLCanvasElement>(null), audio = useRef<HTMLAudioElement | null>(null), [toca, setToca] = useState(false), total = quadros(h), alt = Math.round(largura * 16 / 9);
  useEffect(() => { if (h.estilo.startsWith('guia:')) carregaGuias().then(() => setPronto((x) => x + 1), () => {}); }, [h.estilo]);   // o motor antigo carrega em segundo plano; quando fica pronto, redesenha
  useEffect(() => { const c = Object.assign(document.createElement('canvas'), { width: W, height: HH }); quadroHistoria(c.getContext('2d')!, h, Math.max(0, Math.min(f, total - 1))); ref.current?.getContext('2d')!.drawImage(c, 0, 0, largura, alt); }, [h, f, total, largura, alt, pronto]);
  useEffect(() => { if (!som) { audio.current = null; return; } const a = new Audio(URL.createObjectURL(wav(som))); audio.current = a; return () => { a.pause(); URL.revokeObjectURL(a.src); }; }, [som]);
  useEffect(() => { if (!toca) { audio.current?.pause(); return; } let vivo = true; const a = audio.current; if (a) { a.currentTime = f / FPS; a.play().catch(() => {}); }
    const passo = () => { if (!vivo) return; setF((x) => a && !a.paused ? Math.min(total - 1, Math.round(a.currentTime * FPS)) : (x + 2) % total); setTimeout(passo, 60); }; passo(); return () => { vivo = false; a?.pause(); }; }, [toca, total]);   // eslint-disable-line
  return <div>
    <canvas ref={ref} width={largura} height={alt} style={{ width: largura, maxWidth: '100%', borderRadius: 12, background: '#111', display: 'block' }} />
    <input type="range" min={0} max={Math.max(0, total - 1)} value={Math.min(f, total - 1)} onChange={(e) => setF(+e.target.value)} style={{ width: '100%', maxWidth: largura }} aria-label="Quadro" />
    <div className="linha"><button onClick={() => setToca(!toca)}>{toca ? '⏸ Pausar' : '▶ Tocar'}</button> <span className="nota">{(f / FPS).toFixed(1)}s de {(total / FPS).toFixed(1)}s{som ? ' · com trilha' : ''}</span></div>
  </div>;
}
