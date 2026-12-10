import { useEffect, useRef, useState } from 'react';
import { ESTILOS, DURACAO, type Estilo } from '../motor/estilos';
import { criaEnv } from '../motor/env';

const TW = 900, TH = 1200;   // tamanho em que as mãos do anidoodle foram desenhadas

function Quadro({ e, f }: { e: Estilo; f: number }) {
  const ref = useRef<HTMLCanvasElement>(null), env = useRef(criaEnv(TW, TH, 0.5));
  useEffect(() => { const c = ref.current!; const ctx = c.getContext('2d')!; const p = e.passo ?? 1; const ff = Math.floor(f / p) * p;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); try { e.quadro(ctx, env.current, ff); } catch (err) { ctx.fillStyle = '#b00'; ctx.fillText(String(err), 10, 20); console.error(e.id, err); } }, [e, f]);
  return <canvas ref={ref} width={TW * 0.5} height={TH * 0.5} style={{ width: '100%', borderRadius: 10, background: '#eee' }} />;
}

export function App() {
  const [f, setF] = useState(0), [toca, setToca] = useState(true);
  useEffect(() => { if (!toca) return; let id = 0, t0 = performance.now(); const loop = (t: number) => { setF(Math.floor((t - t0) / (1000 / 12)) % DURACAO); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); return () => cancelAnimationFrame(id); }, [toca]);
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22 }}>Motor novo — piloto</h1>
      <p style={{ color: '#555' }}>A mesma personagem e o mesmo movimento (entra andando e acena); cada estilo desenha com o próprio traço, forma e cenário.</p>
      <button onClick={() => setToca(!toca)}>{toca ? 'Pausar' : 'Tocar'}</button> <span>quadro {f}</span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14, marginTop: 12 }}>
        {ESTILOS.map((e) => <figure key={e.id} style={{ margin: 0 }}><Quadro e={e} f={f} /><figcaption><b>{e.nome}</b><br /><small>{e.origem} · {e.nota}</small></figcaption></figure>)}
      </div>
    </main>
  );
}
