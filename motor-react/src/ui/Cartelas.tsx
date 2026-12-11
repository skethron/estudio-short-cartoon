import { useEffect, useRef, useState } from 'react';
import { CARTELAS, desenhaCartela, carregaFontes, W, H } from '../motor/cartelas';

const tela = (() => { let c: HTMLCanvasElement | null = null; return () => c ??= Object.assign(document.createElement('canvas'), { width: W, height: H }); })();
function Cartao({ id, nome, nota, dur, titulo, sub }: { id: string; nome: string; nota: string; dur: number; titulo: string; sub: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [toca, setToca] = useState(false);
  const pinta = (t: number) => { const c = tela(); desenhaCartela(c.getContext('2d')!, id, t, titulo, sub); ref.current?.getContext('2d')!.drawImage(c, 0, 0, 270, 480); };
  useEffect(() => { if (!toca) { pinta(Math.min(2.4, dur)); return; } let vivo = true; const t0 = performance.now(); const passo = () => { if (!vivo) return; const t = (performance.now() - t0) / 1000; pinta(t % (dur + .6)); requestAnimationFrame(passo); }; passo(); return () => { vivo = false; }; }, [toca, titulo, sub]);
  return <figure style={{ margin: 0 }}><canvas ref={ref} width={270} height={480} style={{ width: '100%', borderRadius: 10, background: '#111' }} /><figcaption><b>{nome}</b> <small>{dur}s</small><br /><small>{nota}</small><br /><button onClick={() => setToca(!toca)}>{toca ? 'Parar' : 'Animar'}</button></figcaption></figure>;
}
export function Cartelas() {
  const [ok, setOk] = useState(false), [titulo, setTitulo] = useState('A menina que perdeu o guarda-chuva'), [sub, setSub] = useState('Uma história curta');
  useEffect(() => { carregaFontes().then(() => setOk(true)); }, []);
  if (!ok) return <p>Carregando as fontes das cartelas…</p>;
  return <>
    <p style={{ color: '#555' }}>As 15 cartelas do mg-styles-15 (abertura, título, capítulo). Na aba História, escolha “Cartela” no tipo de uma cena ou use “+ Cartela de abertura”.</p>
    <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}><input value={titulo} onChange={(e) => setTitulo(e.target.value)} style={{ flex: 2 }} aria-label="Título" /><input value={sub} onChange={(e) => setSub(e.target.value)} style={{ flex: 1 }} aria-label="Subtítulo" /></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12 }}>{CARTELAS.map((k) => <Cartao key={k.id} {...k} titulo={titulo} sub={sub} />)}</div></>;
}
