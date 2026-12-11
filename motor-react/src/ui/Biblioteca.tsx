import { useRef, useState } from 'react';
import { lista, apaga, salva, usoBytes, projetoParaArquivo, lerArquivo, type Projeto } from '../motor/projetos';
import type { Historia } from '../motor/historia';

export function Biblioteca({ h, titulo, setTitulo, miniAtual, abre, projetoId, setProjetoId }: { h: Historia; titulo: string; setTitulo: (t: string) => void; miniAtual: () => string; abre: (p: { titulo: string; h: Historia; id?: string }) => void; projetoId: string; setProjetoId: (id: string) => void }) {
  const [itens, setItens] = useState<Projeto[]>(lista), [msg, setMsg] = useState(''), arq = useRef<HTMLInputElement>(null), recarrega = () => setItens(lista());
  const guarda = (novo = false) => { const r = salva(h, titulo, miniAtual(), novo ? undefined : projetoId || undefined); if (r.ok) { setProjetoId(r.id); setMsg(novo ? 'Cópia salva.' : 'Projeto salvo.'); } else setMsg('Não coube no aparelho. Apague projetos antigos ou baixe uma cópia em arquivo.'); recarrega(); };
  const baixa = (p: Projeto) => { const a = document.createElement('a'); a.href = URL.createObjectURL(projetoParaArquivo(p)); a.download = (p.titulo.replace(/[^\p{L}\p{N}]+/gu, '-') || 'projeto') + '.json'; a.click(); };
  const importa = async (f: File | undefined) => { if (!f) return; try { const x = await lerArquivo(f), r = salva(x.h, x.titulo, ''); setMsg(r.ok ? 'Projeto importado.' : 'Não coube no aparelho.'); recarrega(); } catch (e) { setMsg(String(e instanceof Error ? e.message : e)); } };
  const mb = (usoBytes() / 1e6).toFixed(2);
  return <div>
    <p className="dica">Os projetos ficam neste aparelho (no navegador), com a miniatura da capa. O vídeo exportado não é guardado: baixe o MP4 quando ele ficar pronto. Faça uma cópia em arquivo dos projetos importantes.</p>
    {msg && <p className="status" role="status">{msg}</p>}
    <div className="passo"><h2>Projeto atual</h2><div className="linha"><input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título do projeto" aria-label="Título do projeto" style={{ flex: 1, minWidth: 200 }} /><button className="pri" onClick={() => guarda(false)}>{projetoId ? 'Salvar' : 'Salvar projeto'}</button>{projetoId && <button onClick={() => guarda(true)}>Salvar uma cópia</button>}
      <button onClick={() => arq.current?.click()}>Importar arquivo…</button><input ref={arq} type="file" accept="application/json,.json" hidden onChange={(e) => importa(e.target.files?.[0])} aria-label="Importar projeto" /></div></div>
    <div className="passo"><h2>Meus vídeos <small className="nota">{itens.length} projeto(s) · {mb} MB usados (limite do navegador: ~5 MB)</small></h2>
      {!itens.length && <p className="nota">Nenhum projeto salvo ainda.</p>}
      <div className="bib">{itens.map((p) => <div className="cartao" key={p.id}>{p.mini ? <img src={p.mini} alt="" /> : <div className="semmini">sem capa</div>}<b>{p.titulo}</b><small className="nota">{p.cenas} cenas · {p.seg}s · editado {new Date(p.editado).toLocaleDateString('pt-BR')}{p.id === projetoId ? ' · aberto' : ''}</small>
        <div className="linha"><button className="pri" onClick={() => { abre({ titulo: p.titulo, h: p.h, id: p.id }); setMsg('Projeto aberto: continue no Editor ou em “Criar história”.'); }}>Abrir</button><button onClick={() => baixa(p)}>Arquivo</button><button onClick={() => { if (confirm('Apagar “' + p.titulo + '”?')) { apaga(p.id); recarrega(); } }}>Apagar</button></div></div>)}</div></div>
  </div>;
}
