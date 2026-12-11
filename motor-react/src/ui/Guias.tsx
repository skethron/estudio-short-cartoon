import { useEffect, useRef, useState } from 'react';
import { GUIAS } from '../estilos/guias';
import type { EstiloGuia } from '../estilos/guias/tipos';
import { abreLegado, quadroLegado } from '../motor/legado';

// fila única: o motor dos guias desenha um quadro por vez
let fila: Promise<unknown> = Promise.resolve();
const naFila = <T,>(fn: () => Promise<T>) => (fila = fila.then(fn, fn)) as Promise<T>;

function Capa({ e, k, ativo, onClick }: { e: EstiloGuia; k: number; ativo: boolean; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { naFila(() => quadroLegado(e.id, [e.exemplos[k]], 30, ref.current!.getContext('2d')!)); }, [e, k]);
  return <button onClick={onClick} style={{ padding: 0, border: ativo ? '3px solid var(--cor)' : '1px solid var(--borda)', borderRadius: 8, overflow: 'hidden', background: '#000' }} aria-label={'Exemplo ' + e.rotulos[k]}>
    <canvas ref={ref} width={135} height={240} style={{ width: '100%', display: 'block' }} /><small style={{ display: 'block', background: 'var(--card)', color: 'var(--tx)', padding: 2 }}>{e.rotulos[k]}</small></button>;
}
function Cartao({ e }: { e: EstiloGuia }) {
  const [k, setK] = useState(0), [toca, setToca] = useState(false), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (!toca) return; let vivo = true, f = 0;
    const passo = async () => { if (!vivo) return; const total = await naFila(() => quadroLegado(e.id, [e.exemplos[k]], f, ref.current!.getContext('2d')!)); f = (f + 2) % Math.max(2, total); setTimeout(passo, 40); };
    passo(); return () => { vivo = false; }; }, [toca, k, e]);
  return <article style={{ border: '1px solid var(--borda)', borderRadius: 12, padding: 12, background: 'var(--card)' }}>
    <h3 style={{ margin: '0 0 4px' }}>{e.nome}</h3>
    <p style={{ margin: '0 0 6px', color: 'var(--tx)', fontSize: 14 }}>{e.frase}</p>
    {e.nota && <p style={{ margin: '0 0 6px', color: 'var(--cor)', fontSize: 13 }}>{e.nota}</p>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6 }}>{e.exemplos.map((_, i) => <Capa key={i} e={e} k={i} ativo={i === k} onClick={() => { setK(i); setToca(true); }} />)}</div>
    <div style={{ marginTop: 8, display: toca ? 'block' : 'none' }}><canvas ref={ref} width={360} height={640} style={{ width: '100%', maxWidth: 360, borderRadius: 8, background: '#000' }} />
      <button onClick={() => setToca(false)}>Parar</button></div>
    <small style={{ color: 'var(--mudo)' }}>Guia: {e.guia}.md</small>
  </article>;
}
export function Guias() {
  const [ok, setOk] = useState<'carregando' | 'pronto' | string>('carregando');
  useEffect(() => { abreLegado().then(() => setOk('pronto')).catch((err) => setOk(String(err))); }, []);
  if (ok !== 'pronto') return <p>{ok === 'carregando' ? 'Carregando o motor dos 7 guias…' : ok}</p>;
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>{GUIAS.map((e) => <Cartao key={e.id} e={e} />)}</div>;
}
