import { useState } from 'react';
import type { Canal } from '../motor/canais';
import { regrasDoCanal } from '../motor/canais';
import { useEffect, useRef } from 'react';
import { criaRascunho, sugereTitulos, sugereAssuntos, reescreveTrecho, dividirRoteiro, conferencia, durDe, LINGUAS, type Pedido, type Rascunho } from '../motor/roteiro';
import type { Historia as H, Cena } from '../motor/historia';
import { leAudio, gravaMicrofone, type Som } from '../motor/audio';

const MODOS: { id: Pedido['modo']; nome: string; dica: string }[] = [
  { id: 'tema', nome: 'Tenho um tema', dica: 'A IA escreve o roteiro a partir do tema.' },
  { id: 'assuntos', nome: 'Descobrir assuntos', dica: 'A IA sugere ideias para o seu nicho (ideias, não dados de audiência).' },
  { id: 'roteiro', nome: 'Já tenho o roteiro', dica: 'Cole o texto: ele vira cenas sem mudar uma palavra. Funciona sem IA.' },
  { id: 'narracao', nome: 'Já tenho a narração', dica: 'Envie o áudio e o texto: as cenas seguem o tempo da sua fala. Funciona sem IA.' },
];
const DURS = [30, 45, 60, 90, 120];
const NOME_BLOCO = { gancho: 'GANCHO', desenvolvimento: 'DESENVOLVIMENTO', fecho: 'FECHO' } as const;

export function Roteiro({ h, setH, status, setVoz, canal, aprovado }: { h: H; setH: (h: H) => void; status: (m: string) => void; setVoz: (v: Som | null) => void; canal?: Canal; aprovado?: () => void }) {
  const [modo, setModo] = useState<Pedido['modo']>('tema'), [tema, setTema] = useState(''), [dur, setDur] = useState(60), [lingua, setLingua] = useState(LINGUAS[0]), [nicho, setNicho] = useState('');
  const [tituloAntes, setTituloAntes] = useState(false), [titulos, setTitulos] = useState<{ titulo: string; capa: string }[]>([]), [escolhido, setEscolhido] = useState('');
  const [tese, setTese] = useState(''), [publico, setPublico] = useState(''), [tom, setTom] = useState(''), [texto, setTexto] = useState(''), [audio, setAudio] = useState<File | null>(null);
  const [assuntos, setAssuntos] = useState<{ titulo: string; porque: string; abordagem: string }[]>([]), [r, setR] = useState<Rascunho | null>(null), [ocupado, setOcupado] = useState(false), [vozLida, setVozLida] = useState<Som | null>(null);
  const [mudando, setMudando] = useState<number | null>(null), [pedidoTrecho, setPedidoTrecho] = useState(''), [abertura, setAbertura] = useState(true);
  const [gravando, setGravando] = useState(false), [gravado, setGravado] = useState<Som | null>(null), rec = useRef<{ para: () => Promise<Som> } | null>(null);
  useEffect(() => { if (canal) { setDur(canal.padrao.dur); setLingua(canal.padrao.lingua); } }, [canal?.id, canal?.versao]);   // eslint-disable-line
  const pedido = (): Pedido => ({ canal: canal ? regrasDoCanal(canal) : undefined, modo, tema: tema.trim(), dur, lingua, titulo: escolhido || undefined, tese: tese || undefined, publico: publico || undefined, tom: tom || undefined });
  const roda = async (fn: () => Promise<void>) => { setOcupado(true); try { await fn(); } catch (e) { status(String(e instanceof Error ? e.message : e)); } setOcupado(false); };

  const escreve = () => roda(async () => { if (!tema.trim()) throw new Error('Escreva o tema primeiro.');
    if (tituloAntes && !escolhido) { status('A IA está pensando nos títulos…'); const t = await sugereTitulos(pedido()); if (!t.length) throw new Error('A IA não sugeriu títulos. Tente de novo.'); setTitulos(t); status('Escolha um título abaixo e clique em “Escrever o roteiro”.'); return; }
    setR(await criaRascunho(pedido(), h.estilo, status, h.elenco, h.objetos)); status('Roteiro pronto: confira abaixo e aprove.'); });
  const descobre = () => roda(async () => { if (!nicho.trim()) throw new Error('Escreva o nicho (ex.: curiosidades de ciência).'); status('A IA está pensando em assuntos…'); setAssuntos(await sugereAssuntos(nicho, lingua)); status('Escolha uma direção.'); });
  const dividir = () => roda(async () => { const x = dividirRoteiro(texto, h.estilo, tema.trim()); setVozLida(null); setVoz(null); setR(x); status(`Roteiro dividido em ${x.h.cenas.length} cenas, sem mudar nenhuma palavra.`); });
  const comNarracao = () => roda(async () => { if (!audio && !gravado) throw new Error('Escolha o arquivo de áudio ou grave a sua voz.'); status('Lendo o áudio…'); const x = dividirRoteiro(texto, h.estilo, tema.trim()), som = gravado ?? await leAudio(audio!), total = som.samples.length / som.sr, pal = x.h.cenas.map((c) => c.fala.split(/\s+/).length), soma = pal.reduce((a, b) => a + b, 0);
    x.h.cenas = x.h.cenas.map((c, i) => ({ ...c, dur: Math.max(1.2, Math.round(total * pal[i] / soma * 30) / 30) })); x.dur = Math.round(total); setVozLida(som); setR(x); status(`Áudio de ${total.toFixed(1)} s dividido em ${x.h.cenas.length} cenas pelo número de palavras (aproximado: ajuste a duração de cada cena depois).`); });

  const troca = (i: number, c: Partial<Cena>) => r && setR({ ...r, h: { ...r.h, cenas: r.h.cenas.map((x, k) => k === i ? { ...x, ...c } : x) } });
  const muda = (i: number) => roda(async () => { if (!r || !pedidoTrecho.trim()) throw new Error('Diga o que mudar neste trecho.'); const cs = r.h.cenas, nova = await reescreveTrecho(cs[i].fala, pedidoTrecho, [cs[i - 1]?.fala, cs[i + 1]?.fala].filter(Boolean).join(' | ')); troca(i, { fala: nova, dur: durDe(nova) }); setMudando(null); setPedidoTrecho(''); status('Trecho reescrito.'); });
  const aprova = () => { if (!r) return; const cenas = [...r.h.cenas]; if (abertura) cenas.unshift({ dur: 3, fala: r.capa.texto || r.titulo, mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], cartela: 'cel', sub: r.titulo === r.capa.texto ? '' : r.titulo.slice(0, 60) });
    setH({ ...h, cenas, ...(canal ? { canal: canal.id } : {}) }); setVoz(vozLida); setR(null); aprovado?.(); status('Roteiro aprovado: as cenas estão no passo 4. Ajuste o que quiser e depois narre.'); };

  const conf = r ? conferencia(r) : [], ok = conf.filter((c) => c.ok).length;
  return <div>
    <div className="chips" role="tablist" aria-label="Como começar">{MODOS.map((m) => <button key={m.id} role="tab" aria-selected={modo === m.id} className={modo === m.id ? 'on' : ''} onClick={() => { setModo(m.id); setR(null); }}>{m.nome}</button>)}</div>
    <p className="dica">{MODOS.find((m) => m.id === modo)!.dica}</p>
    <div className="linha" style={{ marginBottom: 8 }}>
      <label className="rot">Duração <select value={dur} onChange={(e) => setDur(+e.target.value)}>{DURS.map((d) => <option key={d} value={d}>{d < 60 ? d + ' s' : d / 60 + ' min'}</option>)}</select></label>
      <label className="rot">Idioma das falas <select value={lingua} onChange={(e) => setLingua(e.target.value)}>{LINGUAS.map((l) => <option key={l}>{l}</option>)}</select></label>
      {lingua !== LINGUAS[0] && <small className="nota">As vozes padrão do estúdio são em português; em outro idioma use a voz Kokoro ou grave a sua.</small>}</div>

    {modo === 'tema' && <>
      <div className="linha"><input value={tema} onChange={(e) => { setTema(e.target.value); setEscolhido(''); setTitulos([]); }} placeholder="Ex.: a menina que perdeu o guarda-chuva" style={{ flex: 1, minWidth: 200 }} aria-label="Tema" /><button className="pri" disabled={ocupado} onClick={escreve}>{tituloAntes && !escolhido ? 'Sugerir títulos' : 'Escrever o roteiro'}</button></div>
      <label className="rot" style={{ marginTop: 6, display: 'block' }}><input type="checkbox" checked={tituloAntes} onChange={(e) => { setTituloAntes(e.target.checked); setEscolhido(''); setTitulos([]); }} /> Escolher o título e a capa antes do roteiro</label>
      {titulos.length > 0 && <div style={{ margin: '8px 0' }}>{titulos.map((t) => <label key={t.titulo} className="opc"><input type="radio" name="tit" checked={escolhido === t.titulo} onChange={() => setEscolhido(t.titulo)} /> <b>{t.titulo}</b> <small className="nota">capa: “{t.capa}”</small></label>)}</div>}
      <details style={{ marginTop: 6 }}><summary>Personalizar tese, público e tom</summary><div className="linha" style={{ marginTop: 6 }}>
        <input value={tese} onChange={(e) => setTese(e.target.value)} placeholder="Tese (a ideia central)" aria-label="Tese" style={{ flex: 1, minWidth: 160 }} />
        <input value={publico} onChange={(e) => setPublico(e.target.value)} placeholder="Público (ex.: jovens curiosos)" aria-label="Público" style={{ flex: 1, minWidth: 160 }} />
        <input value={tom} onChange={(e) => setTom(e.target.value)} placeholder="Tom (ex.: sóbrio, bem-humorado)" aria-label="Tom" style={{ flex: 1, minWidth: 160 }} /></div></details></>}

    {modo === 'assuntos' && <>
      <div className="linha"><input value={nicho} onChange={(e) => setNicho(e.target.value)} placeholder="Nicho ou assunto (ex.: histórias de terror reais)" style={{ flex: 1, minWidth: 200 }} aria-label="Nicho" /><button className="pri" disabled={ocupado} onClick={descobre}>Descobrir assuntos</button></div>
      <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>{assuntos.map((a) => <div className="cena" key={a.titulo}><b>{a.titulo}</b><p className="dica" style={{ margin: '4px 0' }}>{a.porque}</p><p className="dica" style={{ margin: '0 0 6px' }}><i>Como contar:</i> {a.abordagem}</p><button className="pri" onClick={() => { setTema(a.titulo + '. ' + a.abordagem); setEscolhido(a.titulo); setModo('tema'); status('Direção escolhida. Clique em “Escrever o roteiro”.'); }}>Usar esta direção</button></div>)}</div></>}

    {(modo === 'roteiro' || modo === 'narracao') && <>
      <input value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Título (opcional)" aria-label="Título" style={{ width: '100%', marginBottom: 6 }} />
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} placeholder="Cole aqui o texto da narração. Cada frase vira parte de uma cena." aria-label="Texto do roteiro" style={{ width: '100%', padding: 8, border: '1px solid var(--borda)', borderRadius: 8, font: 'inherit' }} />
      {modo === 'narracao' && <div className="linha" style={{ margin: '6px 0' }}><label className="rot">Arquivo de áudio (mp3, wav, m4a) <input type="file" accept="audio/*" onChange={(e) => { setAudio(e.target.files?.[0] ?? null); setGravado(null); }} aria-label="Arquivo de áudio" /></label>
        <span className="nota">ou</span>{!gravando ? <button onClick={async () => { try { rec.current = await gravaMicrofone(); setGravando(true); status('Gravando… leia o texto acima em voz alta e clique em “Parar”.'); } catch (e) { status('Não consegui usar o microfone: ' + (e instanceof Error ? e.message : e)); } }}>● Gravar minha voz agora</button> : <button className="pri" onClick={async () => { setGravando(false); try { const s = await rec.current!.para(); setGravado(s); setAudio(null); status(`Gravação pronta: ${(s.samples.length / s.sr).toFixed(1)} s. Clique em “Montar as cenas com esta narração”.`); } catch (e) { status(String(e)); } }}>■ Parar</button>}
        {gravado && <span className="nota">gravação de {(gravado.samples.length / gravado.sr).toFixed(1)} s</span>}</div>}
      <button className="pri" disabled={ocupado || !texto.trim() || (modo === 'narracao' && !audio && !gravado)} onClick={modo === 'roteiro' ? dividir : comNarracao}>{modo === 'roteiro' ? 'Dividir em cenas' : 'Montar as cenas com esta narração'}</button></>}

    {r && <div className="aprov" aria-label="Aprovação do roteiro">
      <h3>Confira o roteiro antes de montar as cenas</h3>
      <p><b>Título:</b> <input value={r.titulo} onChange={(e) => setR({ ...r, titulo: e.target.value })} style={{ width: '70%' }} aria-label="Título do vídeo" /></p>
      {r.tese && <p><b>Tese:</b> {r.tese}</p>}{r.pergunta && <p><b>Pergunta que prende até o fim:</b> {r.pergunta}</p>}
      <p><b>Capa:</b> <input value={r.capa.texto} onChange={(e) => setR({ ...r, capa: { ...r.capa, texto: e.target.value } })} style={{ width: '40%' }} aria-label="Texto da capa" />{r.capa.ideia && <small className="nota"> imagem: {r.capa.ideia}</small>}</p>
      {r.titulos.length > 0 && <details><summary>Outros títulos possíveis</summary>{r.titulos.map((t) => <div key={t}><button onClick={() => setR({ ...r, titulo: t })}>Usar</button> {t}</div>)}</details>}
      <div className="conf"><b>Conferência de retenção: {ok} de {conf.length}</b>{conf.map((c) => <div key={c.texto} className={c.ok ? 'ok' : 'falha'}>{c.ok ? '✓' : '✗'} {c.texto} <small className="nota">({c.nota})</small></div>)}</div>
      <div>{r.h.cenas.map((c, i) => <div className="trecho" key={i}>
        {c.bloco && (i === 0 || r.h.cenas[i - 1].bloco !== c.bloco) && <div className="bloco">{NOME_BLOCO[c.bloco]}</div>}
        <textarea value={c.fala} rows={2} onChange={(e) => troca(i, { fala: e.target.value, dur: durDe(e.target.value) })} aria-label={`Fala ${i + 1}`} style={{ width: '100%', font: 'inherit', padding: 6, border: '1px solid var(--borda)', borderRadius: 8 }} />
        {mudando === i ? <div className="linha"><input value={pedidoTrecho} onChange={(e) => setPedidoTrecho(e.target.value)} placeholder="O que mudar? ex.: mais curto e com um número" style={{ flex: 1 }} aria-label="Pedido de mudança" /><button className="pri" disabled={ocupado} onClick={() => muda(i)}>Reescrever</button><button onClick={() => setMudando(null)}>Cancelar</button></div> : <button onClick={() => { setMudando(i); setPedidoTrecho(''); }}>Mudar só este trecho</button>}
      </div>)}</div>
      <label className="rot" style={{ display: 'block', margin: '8px 0' }}><input type="checkbox" checked={abertura} onChange={(e) => setAbertura(e.target.checked)} /> Incluir uma cartela de abertura com o texto da capa</label>
      <div className="linha"><button className="pri" onClick={aprova}>Aprovar e montar as cenas</button><button onClick={() => setR(null)}>Escrever outro / mudar o pedido</button></div></div>}
    {ocupado && <p className="nota">Trabalhando…</p>}
  </div>;
}
