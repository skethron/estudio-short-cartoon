import { useCallback, useEffect, useRef, useState } from 'react';
import { ESTILOS, DURACAO, type Estilo } from '../motor/estilos';
import { criaEnv } from '../motor/env';
import { HUASHU, carregaHuashu, desenhaHuashu } from '../motor/huashu';
import { Guias } from './Guias';
import { Pintura } from './Pintura';
import { Historia, EXEMPLO, type Ctx } from './Historia';
import { Editor } from './Editor';
import { Canais } from './Canais';
import { Biblioteca } from './Biblioteca';
import { Config } from './Config';
import { canais as lerCanais, gravaCanais, type Canal } from '../motor/canais';
import { useTarefas, limpaTarefa } from '../motor/tarefas';
import { quadroHistoria } from '../motor/historia';
import { W as WW, H as HH2 } from '../motor/pintura';
import type { Som } from '../motor/audio';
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
  return <div><canvas ref={ref} width={1920} height={1080} style={{ width: '100%', borderRadius: 10, background: '#222' }} />{erro && <small style={{ color: '#ff8a8a' }}>{erro.slice(0, 120)}</small>}</div>;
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
  const [tela, setTela] = useState<'criar' | 'editor' | 'canais' | 'biblioteca' | 'galeria' | 'config'>('criar'), [aba, setAba] = useState<Aba>('cartelas'), [fa, setFa] = useState(0), [toca, setToca] = useState(true), [hs, setHs] = useState(false), [pag, setPag] = useState(0);
  const [h, setHraw] = useState<H>(inicial), [f, setF] = useState(0), [voz, setVoz] = useState<Som | null>(null), [som, setSom] = useState<Som | null>(null), [titulo, setTitulo] = useState(() => localStorage.getItem('motor_titulo') ?? ''), [projetoId, setProjetoId] = useState(''), [canalId, setCanalId] = useState(() => localStorage.getItem('motor_canal_ativo') ?? '');
  const passado = useRef<H[]>([]), futuro = useRef<H[]>([]), ultimo = useRef(0), [, forca] = useState(0), tarefas = useTarefas();
  const setH = useCallback((n: H) => { const agora = Date.now(); if (agora - ultimo.current > 700) { passado.current.push(h); if (passado.current.length > 100) passado.current.shift(); } ultimo.current = agora; futuro.current = []; setHraw(n); }, [h]);
  const undo = () => { const p = passado.current.pop(); if (!p) return; futuro.current.push(h); ultimo.current = 0; setHraw(p); forca((x) => x + 1); };
  const refaz = () => { const p = futuro.current.pop(); if (!p) return; passado.current.push(h); ultimo.current = 0; setHraw(p); forca((x) => x + 1); };
  useEffect(() => { localStorage.setItem('motor_historia', JSON.stringify(h)); }, [h]);
  useEffect(() => { localStorage.setItem('motor_titulo', titulo); }, [titulo]);
  useEffect(() => { localStorage.setItem('motor_canal_ativo', canalId); }, [canalId]);
  const chaveSom = JSON.stringify(h.cenas.map((c) => [c.dur, c.fala, c.voz, c.mundo])) + JSON.stringify(h.audio ?? null);
  const primeiro = useRef(true); useEffect(() => { if (primeiro.current) { primeiro.current = false; return; } setSom(null); }, [chaveSom]);   // mudou fala, tempo ou voz: a trilha precisa ser refeita
  const canal: Canal | undefined = lerCanais().find((c) => c.id === canalId);
  const aplicaCanal = (c: Canal) => setH({ ...h, estilo: c.padrao.estilo, legenda: c.padrao.legenda, audio: { musica: c.padrao.musica, efeitos: c.padrao.efeitos, voz: c.padrao.voz }, canal: c.id });
  const miniAtual = () => { try { const c = Object.assign(document.createElement('canvas'), { width: WW, height: HH2 }), p = Object.assign(document.createElement('canvas'), { width: 120, height: 213 }); quadroHistoria(c.getContext('2d')!, h, Math.min(20, 30 * 2)); p.getContext('2d')!.drawImage(c, 0, 0, 120, 213); return p.toDataURL('image/jpeg', .7); } catch { return ''; } };
  const abre = (p: { titulo: string; h: H; id?: string }) => { passado.current = []; futuro.current = []; setHraw(p.h); setTitulo(p.titulo); setProjetoId(p.id ?? ''); setVoz(null); setSom(null); setF(0); setTela('editor'); };
  const ctx: Ctx = { f, setF, voz, setVoz, som, setSom, titulo, canal, aprovado: () => { if (!canal) return; const l = lerCanais().map((c) => c.id === canal.id ? { ...c, videos: c.videos + 1 } : c); gravaCanais(l); } };
  useEffect(() => { if (tela !== 'galeria' || aba !== 'huashu' || hs) return; carregaHuashu().then(() => setHs(true)).catch((e) => console.error(e)); }, [tela, aba, hs]);
  useEffect(() => { if (!toca || tela !== 'galeria' || (aba !== 'huashu' && aba !== 'anidoodle')) return; let id = 0; const t0 = performance.now(); const loop = (t: number) => { setFa(Math.floor((t - t0) / (1000 / 12))); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); return () => cancelAnimationFrame(id); }, [toca, tela, aba]);
  const usaEstilo = (id: string) => { setH({ ...h, estilo: id }); setTela('criar'); window.scrollTo(0, 0); };
  const usaCartela = (id: string) => { setH({ ...h, cenas: [{ dur: 3, fala: 'Título da história', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], cartela: id }, ...h.cenas.filter((c) => !c.cartela || c.cartela !== id)] }); setTela('criar'); window.scrollTo(0, 0); };
  const POR = 6, lista = HUASHU.slice(pag * POR, pag * POR + POR), sub = SUBS.find((x) => x.id === aba)!;
  const TELAS: [typeof tela, string][] = [['criar', 'Criar história'], ['editor', 'Editor'], ['canais', 'Canais'], ['biblioteca', 'Meus vídeos'], ['galeria', 'Galeria de estilos'], ['config', 'Configurações']];
  return (
    <main>
      <h1>Estúdio Short Cartoon · Motor novo</h1>
      <p className="sub">Crie um Short em pé (1080×1920): roteiro, estilo, cenas, voz, edição e exportação. Cada estilo desenha a cena inteira do seu jeito.</p>
      {tarefas.length > 0 && <div className="tarefas" aria-label="Tarefas em andamento">{tarefas.slice(0, 4).map((t) => <div key={t.id} className={'tarefa ' + t.estado} role="status"><b>{t.nome}</b>
        {t.estado === 'andando' && <><progress value={t.prog} max={1} /><span className="nota">{t.msg}</span><button onClick={() => t.cancela?.()}>Cancelar</button></>}
        {t.estado === 'pronta' && <>{t.url ? <><span>Vídeo gerado: é um rascunho, confira o roteiro, as imagens e os créditos antes de publicar.</span><a className="pri" href={t.url} download={t.arquivo ?? 'short.mp4'} style={{ padding: '6px 12px', borderRadius: 8, textDecoration: 'none' }}>Baixar o MP4</a></> : <span>Pronto.</span>}<button onClick={() => limpaTarefa(t.id)} aria-label="Fechar aviso">×</button></>}
        {(t.estado === 'erro' || t.estado === 'cancelada') && <><span>{t.msg}</span><button onClick={() => limpaTarefa(t.id)} aria-label="Fechar aviso">×</button></>}</div>)}</div>}
      <nav className="abas" aria-label="Seções">{TELAS.map(([k, n]) => <button key={k} className={tela === k ? 'on' : ''} onClick={() => setTela(k)}>{n}</button>)}<button title="Cenário 3D completo, Aprender estilo e exportação do motor antigo" onClick={() => { if (window.parent !== window) window.parent.postMessage('modo-antigo', '*'); else location.href = '../index.html?modo=antigo'; }}>Estúdio antigo ↗</button></nav>
      {tela === 'criar' && <Historia h={h} setH={setH} ctx={ctx} />}
      {tela === 'editor' && <Editor h={h} setH={setH} ctx={ctx} undo={undo} refaz={refaz} podeDesfazer={passado.current.length > 0} podeRefazer={futuro.current.length > 0} irCriar={() => setTela('criar')} />}
      {tela === 'canais' && <Canais ativo={canalId} setAtivo={setCanalId} aplica={aplicaCanal} />}
      {tela === 'biblioteca' && <Biblioteca h={h} titulo={titulo} setTitulo={setTitulo} miniAtual={miniAtual} abre={abre} projetoId={projetoId} setProjetoId={setProjetoId} />}
      {tela === 'config' && <Config />}
      {tela === 'galeria' && <>
        <div className="chips" role="tablist">{SUBS.map((x) => <button key={x.id} role="tab" aria-selected={aba === x.id} className={aba === x.id ? 'on' : ''} onClick={() => setAba(x.id)}>{x.nome}</button>)}
          {(aba === 'huashu' || aba === 'anidoodle') && <button onClick={() => setToca(!toca)}>{toca ? '⏸ Pausar animação' : '▶ Animar'}</button>}</div>
        <p className="nota">{sub.nota}</p>
        {aba === 'cartelas' && <Cartelas onUsa={usaCartela} />}
        {aba === 'guias' && <Guias />}
        {aba === 'pintura' && <Pintura onUsa={usaEstilo} />}
        {aba === 'anidoodle' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14 }}>
          {ESTILOS.map((e) => <figure key={e.id}><QuadroAnidoodle e={e} f={fa % DURACAO} /><figcaption><b>{e.nome}</b><br /><small>{e.nota}</small></figcaption></figure>)}</div>}
        {aba === 'huashu' && (!hs ? <p>Carregando as cenas do huashu…</p> : <>
          <div className="chips">Página: {Array.from({ length: Math.ceil(HUASHU.length / POR) }, (_, i) => <button key={i} className={pag === i ? 'on' : ''} onClick={() => setPag(i)}>{i + 1}</button>)}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 14 }}>
            {lista.map((e) => <figure key={e.id}><QuadroHuashu id={e.id} t={(fa / 12) % 6} /><figcaption><b>{e.nome}</b> <small>· {e.epoca}</small></figcaption></figure>)}</div></>)}
      </>}
    </main>
  );
}
