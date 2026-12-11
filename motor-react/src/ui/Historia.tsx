import { useEffect, useRef, useState } from 'react';
import { ACOES, ROSTOS, quadroHistoria, quadros, FPS, type Historia as H, type Cena } from '../motor/historia';
import { MAOS } from '../motor/maos';
import { BONECOS } from '../motor/bonecos';
import { TECNICAS, MUNDOS, carregaPintor, W, H as HH } from '../motor/pintura';
import { exporta } from '../motor/exporta';
import { CARTELAS, carregaFontes } from '../motor/cartelas';
import { narra, trilha, wav, type Som } from '../motor/audio';
import { criaRoteiro } from '../motor/roteiro';
import { PROVS, chaves, guardaChave, folhaZelva, geraCena, temImagem, type Prov } from '../motor/imagem';

const EXEMPLO: H = { estilo: 'vg', cenas: [
  { dur: 3, fala: 'Mira saiu cedo para o campo', mundo: 'campo', gente: [{ quem: 'mira', acao: 'andar', rosto: 'contente', lado: -1 }] },
  { dur: 3, fala: 'Lá encontrou o Theo sentado', mundo: 'campo', gente: [{ quem: 'mira', acao: 'acenar', rosto: 'riso', lado: -1 }, { quem: 'theo', acao: 'sentar', rosto: 'surpresa', lado: 1 }] },
  { dur: 3, fala: 'Na cidade, a noite caiu', mundo: 'noite', gente: [{ quem: 'theo', acao: 'parado', rosto: 'pensativo', lado: 0 }] },
  { dur: 3, fala: 'E os dois voltaram juntos', mundo: 'cidade', gente: [{ quem: 'mira', acao: 'parado', rosto: 'contente', lado: -1 }, { quem: 'theo', acao: 'acenar', rosto: 'contente', lado: 1 }] },
] };
const sel = (v: string, ops: readonly string[], on: (v: string) => void) => <select value={v} onChange={(e) => on(e.target.value)}>{ops.map((o) => <option key={o}>{o}</option>)}</select>;

export function Historia() {
  const [ok, setOk] = useState(false), [h, setH] = useState<H>(() => { let base: H; try { base = JSON.parse(localStorage.getItem('motor_historia') || '') as H; } catch { base = EXEMPLO; }
    const q = new URLSearchParams(location.search), est = q.get('estilo'), car = q.get('cartela');   // vindo do cartão "Estilo do vídeo" do estúdio
    if (est) base = { ...base, estilo: est }; if (car && !base.cenas.some((c) => c.cartela === car)) base = { ...base, cenas: [{ dur: 3, fala: 'Título da história', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], cartela: car }, ...base.cenas] }; return base; });
  const [tema, setTema] = useState(''), [voz, setVoz] = useState<Som | null>(null), [quemFala, setQuemFala] = useState('antonio'), [som, setSom] = useState<Som | null>(null), [musica, setMusica] = useState(true), [efeitos, setEfeitos] = useState(true), [ocupado, setOcupado] = useState(''), audio = useRef<HTMLAudioElement | null>(null);
  const [provImg, setProvImg] = useState<Prov>('gemini'), [chaveImg, setChaveImg] = useState(''), [, forca] = useState(0);
  const [f, setF] = useState(0), [toca, setToca] = useState(false), [msg, setMsg] = useState(''), [video, setVideo] = useState(''), ref = useRef<HTMLCanvasElement>(null), cancela = useRef(false);
  useEffect(() => { Promise.all([carregaPintor(), carregaFontes()]).then(() => setOk(true)); }, []);
  useEffect(() => { localStorage.setItem('motor_historia', JSON.stringify(h)); }, [h]);
  const total = quadros(h);
  useEffect(() => { if (!ok) return; const c = Object.assign(document.createElement('canvas'), { width: W, height: HH }); quadroHistoria(c.getContext('2d')!, h, Math.min(f, total - 1)); ref.current!.getContext('2d')!.drawImage(c, 0, 0, 360, 640); }, [ok, h, f, total]);
  useEffect(() => { if (!toca) { audio.current?.pause(); return; } let vivo = true; const a = audio.current; if (a) { a.currentTime = f / FPS; a.play().catch(() => {}); }
    const passo = () => { if (!vivo) return; setF((x) => a && !a.paused ? Math.min(total - 1, Math.round(a.currentTime * FPS)) : (x + 2) % total); setTimeout(passo, 60); }; passo(); return () => { vivo = false; a?.pause(); }; }, [toca, total]);
  useEffect(() => { if (!som) { audio.current = null; return; } const a = new Audio(URL.createObjectURL(wav(som))); audio.current = a; return () => { a.pause(); URL.revokeObjectURL(a.src); }; }, [som]);
  useEffect(() => { setSom(null); }, [h]);   // mudou a história: a trilha precisa ser refeita
  const fazTrilha = async (hh: H, v: Som | null) => { setOcupado('Montando a trilha (música e efeitos, -14 LUFS)…'); try { setSom(await trilha(hh, v, musica, efeitos)); setOcupado(''); } catch (e) { setOcupado('Não consegui montar a trilha: ' + e); } };
  const geraImagens = async (soFaltam: boolean) => { const ch = chaveImg.trim() || chaves()[provImg] || ''; if (!ch) { setOcupado('Cole a chave de ' + PROVS.find((x) => x.id === provImg)!.nome + ' (ou conecte a IA no estúdio).'); return; } if (chaveImg.trim()) guardaChave(provImg, chaveImg);
    try { const folha = await folhaZelva().catch(() => null); let k = 0; for (const c of h.cenas) { k++; if (c.cartela) continue; const ci = { fala: c.fala, mundo: c.mundo, gente: c.gente.map((g) => ({ quem: g.quem, acao: g.acao, rosto: g.rosto })) }; if (soFaltam && temImagem(ci)) continue; setOcupado(`Gerando a imagem da cena ${k} de ${h.cenas.length}…`); await geraCena(provImg, ch, ci, folha); forca((x) => x + 1); }
      setOcupado('Imagens prontas. Toque em Tocar ou Exportar.'); setF((x) => x + 1); } catch (e) { setOcupado(String(e)); } };
  const roteiro = async () => { if (!tema.trim()) { setMsg('Escreva o tema.'); return; } try { const r = await criaRoteiro(tema, h.estilo, setOcupado); setH(r.h); setVoz(null); setF(0); setOcupado(r.avisos.length ? 'Ajustes: ' + r.avisos.join('; ') : 'Roteiro pronto' + (r.titulo ? ': ' + r.titulo : '.')); } catch (e) { setOcupado(String(e)); } };
  const narrar = async () => { try { const r = await narra(h, quemFala, setOcupado); setH(r.h); setVoz(r.voz); await fazTrilha(r.h, r.voz); setOcupado('Narração pronta: cada cena dura o tempo da sua fala.'); } catch (e) { setOcupado('Não consegui narrar: ' + e); } };
  const muda = (i: number, c: Partial<Cena>) => setH({ ...h, cenas: h.cenas.map((x, k) => k === i ? { ...x, ...c } : x) });
  const baixa = async () => { cancela.current = false; setVideo(''); try { let s2 = som; if (!s2 && (voz || musica || efeitos)) { setMsg('Montando a trilha…'); s2 = await trilha(h, voz, musica, efeitos); setSom(s2); } const b = await exporta(h, (k, m) => setMsg(`${Math.round(k * 100)}% · ${m}`), () => cancela.current, s2); setVideo(URL.createObjectURL(b)); setMsg('Pronto.'); } catch (e) { setMsg(String(e)); } };
  if (!ok) return <p>Carregando o pintor…</p>;
  return <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 16, alignItems: 'start' }}>
    <section>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}><input value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Tema do Short (ex.: a menina que perdeu o guarda-chuva)" style={{ flex: 1 }} aria-label="Tema" /><button onClick={roteiro}>Criar roteiro com IA</button></div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 8, alignItems: 'center' }}><label>Voz <select value={quemFala} onChange={(e) => { setQuemFala(e.target.value); setVoz(null); setSom(null); }}><option value="antonio">Antônio (padrão; ferramentas do computador abertas)</option><option value="kokoro-nicola">Nicola</option><option value="kokoro-alex-grave">Alex grave</option><option value="kokoro-alex-santa">Alex e Santa</option></select></label> <button onClick={narrar}>Narrar</button>
        <label><input type="checkbox" checked={musica} onChange={(e) => setMusica(e.target.checked)} /> música</label> <label><input type="checkbox" checked={efeitos} onChange={(e) => setEfeitos(e.target.checked)} /> efeitos</label>
        <button onClick={() => fazTrilha(h, voz)}>Montar trilha</button> <small>{voz ? 'com narração' : 'sem narração'}{som ? ' · trilha pronta' : ''}</small></div>
      {h.estilo === 'zelva' && <fieldset style={{ margin: '8px 0', borderRadius: 8 }}><legend>Zelva: ilustração por IA de imagem</legend>
        <p style={{ margin: '0 0 6px', fontSize: 14, color: '#555' }}>Cada cena vira uma ilustração gerada com a folha de estilo do Zelva como referência e depois é animada. Precisa de uma chave de Gemini ou ChatGPT com geração de imagem (cobra por imagem). Google Flow: use o Claude com o MCP do Flow.</p>
        <select value={provImg} onChange={(e) => setProvImg(e.target.value as Prov)}>{PROVS.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select> <input type="password" value={chaveImg} onChange={(e) => setChaveImg(e.target.value)} placeholder={chaves()[provImg] ? 'chave já guardada neste aparelho' : 'cole a chave'} aria-label="Chave" /> <a href={PROVS.find((x) => x.id === provImg)!.onde} target="_blank" rel="noreferrer">onde pegar a chave</a><br />
        <button onClick={() => geraImagens(true)}>Gerar as imagens que faltam</button> <button onClick={() => geraImagens(false)}>Gerar todas de novo</button></fieldset>}
      {ocupado && <p role="status" style={{ color: '#555' }}>{ocupado}</p>}
      <label>Estilo: <select value={h.estilo} onChange={(e) => setH({ ...h, estilo: e.target.value })}>
        <optgroup label="Ilustração por IA de imagem"><option value="zelva">Zelva (Gemini ou ChatGPT)</option></optgroup>
        <optgroup label="Personagem desenhado do zero">{BONECOS.map((m) => <option key={m.id} value={'boneco:' + m.id}>{m.nome}</option>)}</optgroup>
        <optgroup label="Mãos do anidoodle (traço e forma próprios)">{MAOS.map((m) => <option key={m.id} value={'mao:' + m.id}>{m.nome}</option>)}</optgroup>
        <optgroup label="Pintura do huashu (16 técnicas)">{TECNICAS.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</optgroup></select> <small>{h.estilo === 'zelva' ? 'ilustração a traço de nanquim, cor chapada e luz dourada, gerada por IA com a folha do Zelva' : MAOS.find((m) => 'mao:' + m.id === h.estilo)?.nota ?? BONECOS.find((m) => 'boneco:' + m.id === h.estilo)?.nota ?? TECNICAS.find((t) => t.id === h.estilo)?.nome}</small></label>
      {h.cenas.map((c, i) => <fieldset key={i} style={{ margin: '10px 0', borderRadius: 8 }}>
        <legend>{c.cartela ? 'Cartela' : 'Cena'} {i + 1} · {c.dur}s</legend>
        <label>Tipo <select value={c.cartela || ''} onChange={(e) => muda(i, { cartela: e.target.value || undefined })}><option value="">Cena com personagens</option>{CARTELAS.map((k) => <option key={k.id} value={k.id}>Cartela: {k.nome}</option>)}</select></label>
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
      <button onClick={() => setH({ ...h, cenas: [{ dur: 3, fala: tema || 'Título da história', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], cartela: 'synthwave' }, ...h.cenas] })}>+ Cartela de abertura</button>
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
