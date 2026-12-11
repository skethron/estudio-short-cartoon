import { useEffect, useRef, useState } from 'react';
import { ESTILOS, DURACAO, type Estilo } from '../motor/estilos';
import { criaEnv } from '../motor/env';
import { HUASHU, carregaHuashu, desenhaHuashu } from '../motor/huashu';
import { Guias } from './Guias';
import { Pintura } from './Pintura';
import { Historia } from './Historia';
import { Cartelas } from './Cartelas';

const TW = 900, TH = 1200;
function QuadroAnidoodle({ e, f }: { e: Estilo; f: number }) {
  const ref = useRef<HTMLCanvasElement>(null), env = useRef(criaEnv(TW, TH, 0.5));
  useEffect(() => { const c = ref.current!; const ctx = c.getContext('2d')!; const p = e.passo ?? 1; const ff = Math.floor(f / p) * p;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); try { e.quadro(ctx, env.current, ff); } catch (err) { console.error(e.id, err); } }, [e, f]);
  return <canvas ref={ref} width={TW * 0.5} height={TH * 0.5} style={{ width: '100%', borderRadius: 10, background: '#eee' }} />;
}
function QuadroHuashu({ id, t }: { id: string; t: number }) {
  const ref = useRef<HTMLCanvasElement>(null), [erro, setErro] = useState('');
  useEffect(() => { const c = ref.current!, ctx = c.getContext('2d')!; try { ctx.setTransform(1, 0, 0, 1, 0, 0); desenhaHuashu(id, ctx, t); } catch (err) { setErro(String(err)); } }, [id, t]);
  return <div><canvas ref={ref} width={1920} height={1080} style={{ width: '100%', borderRadius: 10, background: '#222' }} />{erro && <small style={{ color: '#b00' }}>{erro.slice(0, 120)}</small>}</div>;
}

export function App() {
  const [aba, setAba] = useState<'historia' | 'cartelas' | 'guias' | 'pintura' | 'huashu' | 'anidoodle'>('historia'), [f, setF] = useState(0), [toca, setToca] = useState(true), [hs, setHs] = useState(false), [pag, setPag] = useState(0);
  useEffect(() => { if (aba !== 'huashu' || hs) return; carregaHuashu().then(() => setHs(true)).catch((e) => console.error(e)); }, [aba, hs]);
  useEffect(() => { if (!toca) return; let id = 0; const t0 = performance.now(); const loop = (t: number) => { setF(Math.floor((t - t0) / (1000 / 12))); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); return () => cancelAnimationFrame(id); }, [toca]);
  const POR = 6, lista = HUASHU.slice(pag * POR, pag * POR + POR);
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ fontSize: 22 }}>Motor novo — estilos com o desenho original de cada repositório</h1>
      <nav style={{ display: 'flex', gap: 8, margin: '8px 0' }}>
        <button onClick={() => setAba('historia')} style={{ fontWeight: aba === 'historia' ? 700 : 400 }}>História</button>
        <button onClick={() => setAba('cartelas')} style={{ fontWeight: aba === 'cartelas' ? 700 : 400 }}>Cartelas (15)</button>
        <button onClick={() => setAba('guias')} style={{ fontWeight: aba === 'guias' ? 700 : 400 }}>7 guias</button>
        <button onClick={() => setAba('pintura')} style={{ fontWeight: aba === 'pintura' ? 700 : 400 }}>Nossa cena pintada (16)</button>
        <button onClick={() => setAba('huashu')} style={{ fontWeight: aba === 'huashu' ? 700 : 400 }}>huashu ({HUASHU.length})</button>
        <button onClick={() => setAba('anidoodle')} style={{ fontWeight: aba === 'anidoodle' ? 700 : 400 }}>anidoodle ({ESTILOS.length})</button>
        <button onClick={() => setToca(!toca)}>{toca ? 'Pausar' : 'Tocar'}</button>
      </nav>
      {aba === 'historia' && <Historia />}
      {aba === 'cartelas' && <Cartelas />}
      {aba === 'guias' && <Guias />}
      {aba === 'pintura' && <Pintura />}
      {aba === 'anidoodle' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14 }}>
        {ESTILOS.map((e) => <figure key={e.id} style={{ margin: 0 }}><QuadroAnidoodle e={e} f={f % DURACAO} /><figcaption><b>{e.nome}</b><br /><small>{e.nota}</small></figcaption></figure>)}</div>}
      {aba === 'huashu' && (!hs ? <p>Carregando o motor do huashu…</p> : <>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>{Array.from({ length: Math.ceil(HUASHU.length / POR) }, (_, i) => <button key={i} onClick={() => setPag(i)} style={{ fontWeight: pag === i ? 700 : 400 }}>{i + 1}</button>)}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 14 }}>
          {lista.map((e) => <figure key={e.id} style={{ margin: 0 }}><QuadroHuashu id={e.id} t={(f / 12) % 6} /><figcaption><b>{e.nome}</b> <small>· {e.epoca}</small></figcaption></figure>)}</div></>)}
    </main>
  );
}
