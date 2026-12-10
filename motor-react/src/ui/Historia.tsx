import { useEffect, useRef, useState } from 'react';
import { ACOES, ROSTOS, quadroHistoria, quadros, FPS, type Historia as H, type Cena } from '../motor/historia';
import { TECNICAS, MUNDOS, carregaPintor, W, H as HH } from '../motor/pintura';
import { exporta } from '../motor/exporta';

const EXEMPLO: H = { estilo: 'vg', cenas: [
  { dur: 3, fala: 'Mira saiu cedo para o campo', mundo: 'campo', gente: [{ quem: 'mira', acao: 'andar', rosto: 'contente', lado: -1 }] },
  { dur: 3, fala: 'Lá encontrou o Theo sentado', mundo: 'campo', gente: [{ quem: 'mira', acao: 'acenar', rosto: 'riso', lado: -1 }, { quem: 'theo', acao: 'sentar', rosto: 'surpresa', lado: 1 }] },
  { dur: 3, fala: 'Na cidade, a noite caiu', mundo: 'noite', gente: [{ quem: 'theo', acao: 'parado', rosto: 'pensativo', lado: 0 }] },
  { dur: 3, fala: 'E os dois voltaram juntos', mundo: 'cidade', gente: [{ quem: 'mira', acao: 'parado', rosto: 'contente', lado: -1 }, { quem: 'theo', acao: 'acenar', rosto: 'contente', lado: 1 }] },
] };
const sel = (v: string, ops: readonly string[], on: (v: string) => void) => <select value={v} onChange={(e) => on(e.target.value)}>{ops.map((o) => <option key={o}>{o}</option>)}</select>;

export function Historia() {
  const [ok, setOk] = useState(false), [h, setH] = useState<H>(() => { try { return JSON.parse(localStorage.getItem('motor_historia') || '') as H; } catch { return EXEMPLO; } });
  const [f, setF] = useState(0), [toca, setToca] = useState(false), [msg, setMsg] = useState(''), [video, setVideo] = useState(''), ref = useRef<HTMLCanvasElement>(null), cancela = useRef(false);
  useEffect(() => { carregaPintor().then(() => setOk(true)); }, []);
  useEffect(() => { localStorage.setItem('motor_historia', JSON.stringify(h)); }, [h]);
  const total = quadros(h);
  useEffect(() => { if (!ok) return; const c = Object.assign(document.createElement('canvas'), { width: W, height: HH }); quadroHistoria(c.getContext('2d')!, h, Math.min(f, total - 1)); ref.current!.getContext('2d')!.drawImage(c, 0, 0, 360, 640); }, [ok, h, f, total]);
  useEffect(() => { if (!toca) return; let vivo = true; const passo = () => { if (!vivo) return; setF((x) => (x + 2) % total); setTimeout(passo, 60); }; passo(); return () => { vivo = false; }; }, [toca, total]);
  const muda = (i: number, c: Partial<Cena>) => setH({ ...h, cenas: h.cenas.map((x, k) => k === i ? { ...x, ...c } : x) });
  const baixa = async () => { cancela.current = false; setVideo(''); try { const b = await exporta(h, (k, m) => setMsg(`${Math.round(k * 100)}% · ${m}`), () => cancela.current); setVideo(URL.createObjectURL(b)); setMsg('Pronto.'); } catch (e) { setMsg(String(e)); } };
  if (!ok) return <p>Carregando o pintor…</p>;
  return <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 16, alignItems: 'start' }}>
    <section>
      <label>Estilo: {sel(h.estilo, TECNICAS.map((t) => t.id), (v) => setH({ ...h, estilo: v }))} <small>{TECNICAS.find((t) => t.id === h.estilo)?.nome}</small></label>
      {h.cenas.map((c, i) => <fieldset key={i} style={{ margin: '10px 0', borderRadius: 8 }}>
        <legend>Cena {i + 1} · {c.dur}s</legend>
        <input value={c.fala} onChange={(e) => muda(i, { fala: e.target.value })} style={{ width: '100%' }} aria-label="Fala" />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          Cenário {sel(c.mundo, MUNDOS, (v) => muda(i, { mundo: v as Cena['mundo'] }))} Duração <input type="number" min={1} max={8} step={.5} value={c.dur} onChange={(e) => muda(i, { dur: +e.target.value || 2 })} style={{ width: 54 }} />
          <button onClick={() => setF(h.cenas.slice(0, i).reduce((a, x) => a + Math.round(x.dur * FPS), 0) + 20)}>Ver</button>
          <button onClick={() => setH({ ...h, cenas: h.cenas.filter((_, k) => k !== i) })} disabled={h.cenas.length < 2}>Tirar</button></div>
        {c.gente.map((p, k) => <div key={k} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          {sel(p.quem, ['mira', 'theo'], (v) => muda(i, { gente: c.gente.map((x, j) => j === k ? { ...x, quem: v as 'mira' } : x) }))}
          {sel(p.acao, ACOES, (v) => muda(i, { gente: c.gente.map((x, j) => j === k ? { ...x, acao: v as any } : x) }))}
          {sel(p.rosto, ROSTOS, (v) => muda(i, { gente: c.gente.map((x, j) => j === k ? { ...x, rosto: v as any } : x) }))}
          {sel(String(p.lado), ['-1', '0', '1'], (v) => muda(i, { gente: c.gente.map((x, j) => j === k ? { ...x, lado: +v as -1 } : x) }))}
          <button onClick={() => muda(i, { gente: c.gente.filter((_, j) => j !== k) })} disabled={c.gente.length < 2}>×</button></div>)}
        {c.gente.length < 2 && <button onClick={() => muda(i, { gente: [...c.gente, { quem: 'theo', acao: 'parado', rosto: 'neutro', lado: 1 }] })}>+ pessoa</button>}
      </fieldset>)}
      <button onClick={() => setH({ ...h, cenas: [...h.cenas, { dur: 3, fala: 'Nova cena', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }] }] })}>+ Cena</button>
      <button onClick={() => setH(EXEMPLO)}>Voltar ao exemplo</button>
    </section>
    <aside style={{ position: 'sticky', top: 8 }}>
      <canvas ref={ref} width={360} height={640} style={{ width: 360, borderRadius: 10, background: '#111' }} />
      <input type="range" min={0} max={total - 1} value={f} onChange={(e) => setF(+e.target.value)} style={{ width: '100%' }} aria-label="Quadro" />
      <button onClick={() => setToca(!toca)}>{toca ? 'Pausar' : 'Tocar'}</button> <small>{(f / FPS).toFixed(1)}s de {(total / FPS).toFixed(1)}s</small>
      <div style={{ marginTop: 8 }}><button onClick={baixa}>Exportar MP4</button> <button onClick={() => { cancela.current = true; }}>Cancelar</button><br /><small>{msg}</small></div>
      {video && <p><video src={video} controls style={{ width: 360 }} /><br /><a href={video} download="short.mp4">Baixar o MP4</a></p>}
    </aside>
  </div>;
}
