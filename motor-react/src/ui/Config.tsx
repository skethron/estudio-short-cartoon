import { useEffect, useState } from 'react';
import { PROVS, chaves, guardaChave, type Prov } from '../motor/imagem';
import { ia } from '../motor/roteiro';
import { usoBytes } from '../motor/projetos';

export function Config() {
  const [iaOk, setIaOk] = useState<boolean | null>(null), [local, setLocal] = useState<{ ok: boolean; v: string } | null>(null), [novas, setNovas] = useState<Record<string, string>>({}), [msg, setMsg] = useState(''), [, forca] = useState(0);
  useEffect(() => { ia().then((s) => setIaOk(!!s), () => setIaOk(false));
    fetch('http://127.0.0.1:8790/saude', { signal: AbortSignal.timeout(1500) }).then((r) => r.json()).then((j) => setLocal({ ok: !!j.ok, v: Object.entries(j.versoes ?? {}).filter(([, v]) => v).map(([k]) => k).join(', ') })).catch(() => setLocal({ ok: false, v: '' })); }, []);
  const ch = chaves();
  return <div>
    <p className="dica">Aqui ficam as ligações do Motor novo. As chaves ficam só neste aparelho (no navegador) e só vão ao serviço dono da chave.</p>
    {msg && <p className="status" role="status">{msg}</p>}
    <div className="passo"><h2>IA de texto (roteiro, personagens, objetos, estilos)</h2>
      <p>{iaOk === null ? 'Verificando…' : iaOk ? <>✓ <b>Conectada.</b> Os botões “Criar com IA” funcionam.</> : <>✗ <b>Nenhuma IA conectada.</b> Abra o estúdio dentro do Claude, ou ligue uma IA no conector do estúdio principal. Os modos “Já tenho o roteiro” e “Já tenho a narração” funcionam sem IA.</>}</p></div>
    <div className="passo"><h2>Ferramentas do computador</h2>
      <p>{local === null ? 'Verificando…' : local.ok ? <>✓ <b>Abertas</b> ({local.v || 'sem módulos'}). A voz do Antônio, as femininas da Microsoft e o acabamento do MP4 (−14 LUFS) funcionam.</> : <>✗ <b>Fechadas.</b> Abra o <code>INICIAR-FERRAMENTAS.bat</code> no PC. Sem elas, a voz do Antônio é trocada pela Nicola e o MP4 sai sem o acabamento do ffmpeg.</>}</p></div>
    <div className="passo"><h2>Ilustração por IA de imagem (estilo Zelva)</h2>
      <p className="dica">O Zelva gera uma imagem por cena. Cada serviço cobra por imagem. Para o Google Flow use o Claude no PC com o MCP do Flow (<code>CONECTAR-FLOW.bat</code>).</p>
      {PROVS.map((p) => <div key={p.id} className="linha" style={{ marginBottom: 6 }}><b style={{ width: 130 }}>{p.nome}</b><span className="nota" style={{ width: 130 }}>{ch[p.id as Prov] ? '✓ chave guardada' : 'sem chave'}</span>
        <input type="password" value={novas[p.id] ?? ''} onChange={(e) => setNovas({ ...novas, [p.id]: e.target.value })} placeholder="cole a chave para trocar" aria-label={'Chave ' + p.nome} style={{ flex: 1, minWidth: 160 }} />
        <button onClick={() => { if (!(novas[p.id] ?? '').trim()) return; guardaChave(p.id as Prov, novas[p.id]); setNovas({ ...novas, [p.id]: '' }); setMsg(p.nome + ': chave guardada neste aparelho. O custo aparece na conta do serviço, não aqui.'); forca((x) => x + 1); }}>Guardar</button><a href={p.onde} target="_blank" rel="noreferrer">como pegar</a></div>)}</div>
    <div className="passo"><h2>Dados neste aparelho</h2><p>Projetos salvos: {(usoBytes() / 1e6).toFixed(2)} MB (limite do navegador: cerca de 5 MB). Canais, estilos criados e a história atual também ficam aqui.</p>
      <button onClick={() => { if (confirm('Apagar a história atual (não apaga os projetos salvos)?')) { localStorage.removeItem('motor_historia'); location.reload(); } }}>Apagar a história atual</button></div>
  </div>;
}
