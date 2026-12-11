import { useEffect, useRef, useState } from 'react';
import { TECNICAS, MUNDOS, carregaPintor, pinta, W, H, type Mundo } from '../motor/pintura';

// fila única: cada técnica pinta pincelada por pincelada (algumas levam 1 a 3 s por quadro)
let fila: Promise<unknown> = Promise.resolve();
const naFila = <T,>(fn: () => T | Promise<T>) => (fila = fila.then(fn, fn)) as Promise<T>;
const tela = (() => { let c: HTMLCanvasElement | null = null; return () => { if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; } return c; }; })();

function Cartao({ id, nome, mundo, onUsa }: { onUsa: (id: string) => void; id: string; nome: string; mundo: Mundo }) {
  const ref = useRef<HTMLCanvasElement>(null), [quadros, setQuadros] = useState<ImageBitmap[] | null>(null), [gerando, setGerando] = useState(false), [msg, setMsg] = useState('');
  useEffect(() => { setQuadros(null); naFila(() => { const c = tela(); pinta(c.getContext('2d')!, id, mundo, 30); ref.current?.getContext('2d')!.drawImage(c, 0, 0, 270, 480); }); }, [id, mundo]);
  useEffect(() => { if (!quadros) return; let i = 0; const t = setInterval(() => { ref.current?.getContext('2d')!.drawImage(quadros[i++ % quadros.length], 0, 0); }, 1000 / 12); return () => clearInterval(t); }, [quadros]);
  const anima = async () => { setGerando(true); const lista: ImageBitmap[] = [];
    for (let k = 0; k < 24; k++) { setMsg(`pintando ${k + 1}/24`); lista.push(await naFila(async () => { const c = tela(); pinta(c.getContext('2d')!, id, mundo, k * 2); const p = document.createElement('canvas'); p.width = 270; p.height = 480; p.getContext('2d')!.drawImage(c, 0, 0, 270, 480); return createImageBitmap(p); })); }
    setMsg(''); setGerando(false); setQuadros(lista); };
  return <figure style={{ margin: 0 }}><canvas ref={ref} width={270} height={480} style={{ width: '100%', borderRadius: 10, background: '#222' }} />
    <figcaption><b>{nome}</b><br /><button disabled={gerando} onClick={anima}>{gerando ? msg : quadros ? 'Animando' : 'Animar 2 s'}</button> <button className="pri" onClick={() => onUsa(id)}>Usar</button></figcaption></figure>;
}
export function Pintura({ onUsa }: { onUsa: (id: string) => void }) {
  const [ok, setOk] = useState(false), [mundo, setMundo] = useState<Mundo>('campo');
  useEffect(() => { carregaPintor().then(() => setOk(true)); }, []);
  if (!ok) return <p>Carregando o pintor do huashu…</p>;
  return <>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>Cenário: {MUNDOS.map((m) => <button key={m} className={mundo === m ? 'on' : ''} onClick={() => setMundo(m)} style={{ fontWeight: mundo === m ? 700 : 400 }}>{m}</button>)}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 12 }}>{TECNICAS.map((t) => <Cartao key={t.id + mundo} id={t.id} nome={t.nome} mundo={mundo} onUsa={onUsa} />)}</div>
  </>;
}
