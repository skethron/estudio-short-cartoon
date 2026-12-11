import { useEffect, useRef, useState } from 'react';
import { ESTILOS, DURACAO, type Estilo } from '../motor/estilos';
import { criaEnv } from '../motor/env';
import { HUASHU, carregaHuashu, desenhaHuashu } from '../motor/huashu';
import { Guias } from './Guias';
import { Pintura } from './Pintura';
import { Historia, EXEMPLO } from './Historia';
import type { Historia as H } from '../motor/historia';
import './estilo.css';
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

type Aba = 'cartelas' | 'guias' | 'pintura' | 'huashu' | 'anidoodle';
const SUBS: { id: Aba; nome: string; nota: string }[] = [
  { id: 'cartelas', nome: 'Cartelas de título (15)', nota: 'Telas de abertura/capítulo. Clique em “Usar” para colocar uma no começo da sua história.' },
  { id: 'pintura', nome: 'Pintura animada (16)', nota: 'A mesma cena pintada em 16 técnicas. “Usar” escolhe a técnica para a sua história.' },
  { id: 'guias', nome: '7 guias de vídeo', nota: 'Os 7 estilos dos guias (palito, mapa, pixel, blocos, realista, 3D escuro, cinema). Só para ver aqui; para usar na história, vá no estúdio principal, em “Estilo do vídeo”.' },
  { id: 'huashu', nome: `Cenas do huashu (${HUASHU.length})`, nota: 'Cenas prontas do repositório huashu-art-motion. Só para ver; não entram na sua história.' },
  { id: 'anidoodle', nome: `Mãos do anidoodle (${ESTILOS.length})`, nota: 'Os estilos de desenho do anidoodle. Só para ver; 9 deles já aparecem como “Mãos” no passo 2 da história.' },
];
const inicial = (): H => { let base: H; try { base = JSON.parse(localStorage.getItem('motor_historia') || '') as H; } catch { base = EXEMPLO; }
  const q = new URLSearchParams(location.search), est = q.get('estilo'), car = q.get('cartela');   // vindo do cartão "Estilo do vídeo" do estúdio
  if (est) base = { ...base, estilo: est }; if (car && !base.cenas.some((c) => c.cartela === car)) base = { ...base, cenas: [{ dur: 3, fala: 'Título da história', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], cartela: car }, ...base.cenas] }; return base; };

export function App() {
  const [tela, setTela] = useState<'criar' | 'galeria'>('criar'), [aba, setAba] = useState<Aba>('cartelas'), [f, setF] = useState(0), [toca, setToca] = useState(true), [hs, setHs] = useState(false), [pag, setPag] = useState(0), [h, setH] = useState<H>(inicial), [aviso, setAviso] = useState('');
  useEffect(() => { if (tela !== 'galeria' || aba !== 'huashu' || hs) return; carregaHuashu().then(() => setHs(true)).catch((e) => console.error(e)); }, [tela, aba, hs]);
  useEffect(() => { if (!toca || tela !== 'galeria' || (aba !== 'huashu' && aba !== 'anidoodle')) return; let id = 0; const t0 = performance.now(); const loop = (t: number) => { setF(Math.floor((t - t0) / (1000 / 12))); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); return () => cancelAnimationFrame(id); }, [toca, tela, aba]);
  const usaEstilo = (id: string) => { setH({ ...h, estilo: id }); setTela('criar'); setAviso(''); window.scrollTo(0, 0); };
  const usaCartela = (id: string) => { setH({ ...h, cenas: [{ dur: 3, fala: 'Título da história', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], cartela: id }, ...h.cenas.filter((c) => !c.cartela || c.cartela !== id)] }); setTela('criar'); window.scrollTo(0, 0); };
  const POR = 6, lista = HUASHU.slice(pag * POR, pag * POR + POR), sub = SUBS.find((x) => x.id === aba)!;
  return (
    <main>
      <h1>Estúdio Short Cartoon · Motor novo</h1>
      <p className="sub">Crie um Short em pé (1080×1920) em 6 passos. Cada estilo desenha a cena inteira do seu jeito.</p>
      <nav className="abas" aria-label="Seções">
        <button className={tela === 'criar' ? 'on' : ''} onClick={() => setTela('criar')}>Criar história</button>
        <button className={tela === 'galeria' ? 'on' : ''} onClick={() => setTela('galeria')}>Galeria de estilos</button>
      </nav>
      {tela === 'criar' && <Historia h={h} setH={setH} />}
      {tela === 'galeria' && <>
        <div className="chips" role="tablist">{SUBS.map((x) => <button key={x.id} role="tab" aria-selected={aba === x.id} className={aba === x.id ? 'on' : ''} onClick={() => setAba(x.id)}>{x.nome}</button>)}
          {(aba === 'huashu' || aba === 'anidoodle') && <button onClick={() => setToca(!toca)}>{toca ? '⏸ Pausar animação' : '▶ Animar'}</button>}</div>
        <p className="nota">{sub.nota}</p>
        {aba === 'cartelas' && <Cartelas onUsa={usaCartela} />}
        {aba === 'guias' && <Guias />}
        {aba === 'pintura' && <Pintura onUsa={usaEstilo} />}
        {aba === 'anidoodle' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14 }}>
          {ESTILOS.map((e) => <figure key={e.id}><QuadroAnidoodle e={e} f={f % DURACAO} /><figcaption><b>{e.nome}</b><br /><small>{e.nota}</small></figcaption></figure>)}</div>}
        {aba === 'huashu' && (!hs ? <p>Carregando as cenas do huashu…</p> : <>
          <div className="chips">Página: {Array.from({ length: Math.ceil(HUASHU.length / POR) }, (_, i) => <button key={i} className={pag === i ? 'on' : ''} onClick={() => setPag(i)}>{i + 1}</button>)}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 14 }}>
            {lista.map((e) => <figure key={e.id}><QuadroHuashu id={e.id} t={(f / 12) % 6} /><figcaption><b>{e.nome}</b> <small>· {e.epoca}</small></figcaption></figure>)}</div></>)}
      </>}
      {aviso && <p role="status">{aviso}</p>}
    </main>
  );
}
