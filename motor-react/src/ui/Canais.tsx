import { useState } from 'react';
import { canais, gravaCanais, novoCanal, salvaPadrao, modela, type Canal, type PadraoCanal } from '../motor/canais';
import { LINGUAS } from '../motor/roteiro';
import { VOZES } from '../motor/audio';
import { ESTILOS_LEGENDA } from '../motor/camadas';
import { TODOS, ITENS_GUIAS } from './miniaturas';
import { FICHAS } from '../motor/livre';

const CAMPOS: [keyof PadraoCanal, string, string][] = [['narrador', 'Narrador', 'quem conta e de que jeito (ex.: narrador calmo em terceira pessoa)'], ['tom', 'Tom', 'ex.: investigativo, sem sensacionalismo'], ['comoAvanca', 'Como o vídeo avança', 'ex.: cada cena fecha com uma pergunta'], ['comoTermina', 'Como o vídeo termina', 'ex.: responde a pergunta e deixa uma frase curta']];
export function Canais({ ativo, setAtivo, aplica }: { ativo: string; setAtivo: (id: string) => void; aplica: (c: Canal) => void }) {
  const [lista, setLista] = useState<Canal[]>(canais), [nome, setNome] = useState(''), [nicho, setNicho] = useState(''), [sel, setSel] = useState(ativo || lista[0]?.id || ''), [ref, setRef] = useState(''), [prop, setProp] = useState<{ campo: keyof PadraoCanal; valor: string; porque: string; usa: boolean }[]>([]), [msg, setMsg] = useState(''), [ocupado, setOcupado] = useState(false);
  const c = lista.find((x) => x.id === sel), grava = (l: Canal[]) => { setLista(l); gravaCanais(l); };
  const [rasc, setRasc] = useState<PadraoCanal | null>(null), p = rasc ?? c?.padrao;
  const cria = () => { if (!nome.trim()) { setMsg('Dê um nome ao canal.'); return; } const n = novoCanal(nome.trim(), nicho.trim()); grava([n, ...lista]); setSel(n.id); setNome(''); setNicho(''); setRasc(null); setMsg('Canal criado. Ajuste o padrão e salve.'); };
  const salva = () => { if (!c || !rasc) return; const n = salvaPadrao(c, rasc); grava(lista.map((x) => x.id === c.id ? n : x)); setRasc(null); setMsg(n.versao > c.versao ? `Padrão salvo: versão ${n.versao}. A versão ${c.versao} ficou guardada.` : 'Nada mudou.'); };
  const set = (k: keyof PadraoCanal, v: unknown) => p && setRasc({ ...p, [k]: v } as PadraoCanal);
  const aprende = async () => { setOcupado(true); try { setProp((await modela(ref)).map((x) => ({ ...x, usa: true }))); setMsg('Proposta pronta: marque o que quer usar.'); } catch (e) { setMsg(String(e instanceof Error ? e.message : e)); } setOcupado(false); };
  const usaProp = () => { if (!p) return; const n = { ...p }; for (const x of prop) if (x.usa) (n as any)[x.campo] = x.valor; setRasc(n); setProp([]); setMsg('Itens aplicados no rascunho. Clique em “Salvar o padrão”.'); };
  return <div>
    <p className="dica">Um canal guarda o jeito do vídeo: narrador, tom, regras, voz, estilo, legenda e ritmo. Todo vídeo novo do canal sai nesse padrão. Quando você muda o padrão, nasce uma nova versão e a anterior fica guardada.</p>
    {msg && <p className="status" role="status">{msg}</p>}
    <div className="passo"><h2>Seus canais</h2>
      <div className="chips">{lista.map((x) => <button key={x.id} className={sel === x.id ? 'on' : ''} onClick={() => { setSel(x.id); setRasc(null); }}>{x.nome} <small>v{x.versao}{ativo === x.id ? ' · em uso' : ''}</small></button>)}{!lista.length && <span className="nota">Nenhum canal ainda.</span>}</div>
      <div className="linha"><input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do canal" aria-label="Nome do canal" /><input value={nicho} onChange={(e) => setNicho(e.target.value)} placeholder="Assunto ou nicho (opcional)" aria-label="Nicho do canal" style={{ flex: 1, minWidth: 160 }} /><button className="pri" onClick={cria}>+ Novo canal</button></div></div>
    {c && p && <div className="passo"><h2>{c.nome} <small className="nota">versão {c.versao} · {c.videos} vídeo(s)</small></h2>
      <div className="linha" style={{ marginBottom: 8 }}><button className="pri" onClick={() => { aplica(c); setAtivo(c.id); setMsg(`“${c.nome}” escolhido: o estilo, a legenda e a voz da história aberta foram trocados pelos do canal, e o próximo roteiro segue o padrão dele. Desfazer: Ctrl+Z no Editor.`); }} title="Troca o estilo, a legenda, a voz e o ritmo da história aberta pelos do canal">Usar este canal nos próximos vídeos</button>{ativo === c.id && <button onClick={() => setAtivo('')}>Deixar de usar</button>}
        <button onClick={() => { if (confirm('Apagar o canal “' + c.nome + '”?')) { grava(lista.filter((x) => x.id !== c.id)); setSel(''); } }}>Apagar canal</button></div>
      <div className="grade2">{CAMPOS.map(([k, n, ph]) => <label key={k} className="rot" style={{ flexDirection: 'column', alignItems: 'stretch' }}>{n}<textarea rows={2} value={String(p[k])} placeholder={ph} onChange={(e) => set(k, e.target.value)} style={{ font: 'inherit', padding: 6, border: '1px solid var(--borda)', borderRadius: 8 }} /></label>)}
        <label className="rot" style={{ flexDirection: 'column', alignItems: 'stretch' }}>Regras do canal (uma por linha)<textarea rows={3} value={p.regras} placeholder="ex.: toda informação com data e lugar" onChange={(e) => set('regras', e.target.value)} style={{ font: 'inherit', padding: 6, border: '1px solid var(--borda)', borderRadius: 8 }} /></label>
        <label className="rot" style={{ flexDirection: 'column', alignItems: 'stretch' }}>O canal evita (uma por linha)<textarea rows={3} value={p.evita} placeholder="ex.: humor, palavrões" onChange={(e) => set('evita', e.target.value)} style={{ font: 'inherit', padding: 6, border: '1px solid var(--borda)', borderRadius: 8 }} /></label></div>
      <div className="linha" style={{ marginTop: 8 }}>
        <label className="rot">Idioma <select value={p.lingua} onChange={(e) => set('lingua', e.target.value)}>{LINGUAS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <label className="rot">Voz <select value={p.voz} onChange={(e) => set('voz', e.target.value)}>{VOZES.map((v) => <option key={v.id} value={v.id}>{v.nome}</option>)}</select></label>
        <label className="rot">Estilo do desenho <select value={p.estilo} onChange={(e) => set('estilo', e.target.value)}>{[...TODOS.map((t) => [t.id, t.nome]), ...ITENS_GUIAS.map((t) => [t.id, t.nome]), ...FICHAS.map((f) => ['livre:' + f.id, f.nome])].map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></label>
        <label className="rot">Legenda <select value={p.legenda.estilo} onChange={(e) => set('legenda', { ...p.legenda, estilo: e.target.value })}>{ESTILOS_LEGENDA.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}</select></label>
        <label className="rot">Duração <select value={p.dur} onChange={(e) => set('dur', +e.target.value)}>{[30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d} s</option>)}</select></label>
        <label className="rot"><input type="checkbox" checked={p.musica} onChange={(e) => set('musica', e.target.checked)} /> música</label><label className="rot"><input type="checkbox" checked={p.efeitos} onChange={(e) => set('efeitos', e.target.checked)} /> efeitos</label></div>
      <div className="linha" style={{ marginTop: 10 }}><button className="pri" disabled={!rasc} onClick={salva}>Salvar o padrão</button>{rasc && <button onClick={() => setRasc(null)}>Descartar mudanças</button>}</div>
      {c.antigas.length > 0 && <details style={{ marginTop: 8 }}><summary>Versões anteriores ({c.antigas.length})</summary>{c.antigas.map((a) => <div key={a.versao} className="linha" style={{ margin: '4px 0' }}>Versão {a.versao} · {new Date(a.em).toLocaleDateString('pt-BR')}<button onClick={() => { setRasc(a.padrao); setMsg(`Versão ${a.versao} carregada no rascunho: salve para torná-la a atual.`); }}>Restaurar</button></div>)}</details>}
      <div className="estgrp" style={{ marginTop: 12 }}>Modelar a partir de um vídeo de referência</div>
      <p className="dica">Cole a descrição ou a transcrição de um vídeo que você gosta (até 6000 letras). A IA propõe o padrão e diz o porquê de cada item, sem copiar o conteúdo. Ela lê o texto: não mede cortes, cores nem música do vídeo (para medir o vídeo, use “Aprender estilo” no estúdio principal).</p>
      <textarea value={ref} onChange={(e) => setRef(e.target.value)} rows={4} placeholder="Cole aqui a transcrição ou a descrição do vídeo de referência" aria-label="Texto do vídeo de referência" style={{ width: '100%', font: 'inherit', padding: 6, border: '1px solid var(--borda)', borderRadius: 8 }} />
      <button disabled={ocupado || ref.trim().length < 40} onClick={aprende}>Propor o padrão</button>
      {prop.length > 0 && <div style={{ marginTop: 8 }}>{prop.map((x, k) => <label key={x.campo} className="opc"><input type="checkbox" checked={x.usa} onChange={(e) => setProp(prop.map((y, j) => j === k ? { ...y, usa: e.target.checked } : y))} /> <b>{CAMPOS.find((cc) => cc[0] === x.campo)?.[1] ?? x.campo}:</b> {x.valor}<br /><small className="nota">Por quê: {x.porque}</small></label>)}<button className="pri" onClick={usaProp}>Usar os itens marcados</button></div>}
    </div>}
  </div>;
}
