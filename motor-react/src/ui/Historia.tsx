import { useEffect, useRef, useState } from 'react';
import { ACOES, ROSTOS, paraImg, quadroHistoria, audioDe, FPS, type Historia as H, type Cena } from '../motor/historia';
import { MUNDOS, carregaPintor, W, H as HH } from '../motor/pintura';
import { GRUPOS, TODOS, ITENS_GUIAS, posMini, COLS } from './miniaturas';
import { carregaGuias } from '../motor/guias';
import { exportaEmSegundoPlano } from '../motor/exportaTarefa';
import { tarefa } from '../motor/tarefas';
import { Previa } from './Previa';
import { CARTELAS, carregaFontes } from '../motor/cartelas';
import { narraPorBloco, trilha, VOZES, type Som } from '../motor/audio';
import { Roteiro } from './Roteiro';
import { OBJETOS, criaObjetoIA, type Objeto } from '../motor/objetos';
import { FICHAS, criaEstiloIA, type Ficha } from '../motor/livre';
import { MODELOS, PADRAO, criaAtorIA, descLook, type Ator, type Look } from '../motor/elenco';
import { PROVS, chaves, guardaChave, folhaZelva, geraCena, temImagem, type Prov } from '../motor/imagem';

export const EXEMPLO: H = { estilo: 'vg', cenas: [
  { dur: 3, fala: 'Mira saiu cedo para o campo', mundo: 'campo', gente: [{ quem: 'mira', acao: 'andar', rosto: 'contente', lado: -1 }] },
  { dur: 3, fala: 'Lá encontrou o Theo sentado', mundo: 'campo', gente: [{ quem: 'mira', acao: 'acenar', rosto: 'riso', lado: -1 }, { quem: 'theo', acao: 'sentar', rosto: 'surpresa', lado: 1 }] },
  { dur: 3, fala: 'Na cidade, a noite caiu', mundo: 'noite', gente: [{ quem: 'theo', acao: 'parado', rosto: 'pensativo', lado: 0 }] },
  { dur: 3, fala: 'E os dois voltaram juntos', mundo: 'cidade', gente: [{ quem: 'mira', acao: 'parado', rosto: 'contente', lado: -1 }, { quem: 'theo', acao: 'acenar', rosto: 'contente', lado: 1 }] },
] };
const NOMES_ACAO: Record<string, string> = { parado: 'parado', andar: 'andando', correr: 'correndo', pular: 'pulando', apontar: 'apontando', dancar: 'dançando', acenar: 'acenando', sentar: 'sentado', agachar: 'agachado', alcancar: 'alcançando' };
const NOMES_ROSTO: Record<string, string> = { neutro: 'neutro', contente: 'contente', riso: 'rindo', surpresa: 'surpreso', triste: 'triste', bravo: 'bravo', pensativo: 'pensativo' };
const NOMES_MUNDO: Record<string, string> = { campo: 'Campo', cidade: 'Cidade', praia: 'Praia', interior: 'Dentro de casa', noite: 'Noite' };
const NOMES_QUEM: Record<string, string> = { mira: 'Mira (menina)', theo: 'Theo (menino)' };
const NOMES_LADO: Record<string, string> = { '-1': 'esquerda', '0': 'centro', '1': 'direita' };
const ROWS = Math.ceil(TODOS.length / COLS);
const campo = (rot: string, ops: readonly string[], nomes: Record<string, string>, v: string, on: (v: string) => void) => <label>{rot}<select value={v} onChange={(e) => on(e.target.value)}>{ops.map((o) => <option key={o} value={o}>{nomes[o] ?? o}</option>)}</select></label>;
const Mini = ({ id, capa }: { id: string; capa?: string }) => { if (capa) return <span className="mini" style={{ backgroundImage: `url(${capa})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />; const p = posMini(id); const k = TODOS.findIndex((x) => x.id === id), col = k % COLS, lin = Math.floor(k / COLS);
  return <span className="mini" style={p ? { backgroundImage: 'url(miniaturas.jpg)', backgroundSize: `${COLS * 100}% ${ROWS * 100}%`, backgroundPosition: `${col / (COLS - 1) * 100}% ${lin / (ROWS - 1) * 100}%` } : undefined} />; };

function MiniLivre({ h, f }: { h: H; f: Ficha }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = Object.assign(document.createElement('canvas'), { width: W, height: HH }), cena = { dur: 3, fala: '', mundo: 'campo' as const, gente: [{ quem: 'mira' as const, acao: 'acenar' as const, rosto: 'riso' as const, lado: -1 as const }, { quem: 'theo' as const, acao: 'sentar' as const, rosto: 'contente' as const, lado: 1 as const }] };
    quadroHistoria(c.getContext('2d')!, { estilo: 'livre:' + f.id, estilos: [f], cenas: [cena] }, 24); ref.current?.getContext('2d')!.drawImage(c, 0, 0, 90, 160); }, [f]);
  return <canvas ref={ref} width={90} height={160} className="mini" style={{ width: '100%', height: 'auto' }} />;
}
export type Ctx = { canal?: import("../motor/canais").Canal; aprovado?: () => void; f: number; setF: (f: number | ((x: number) => number)) => void; voz: Som | null; setVoz: (v: Som | null) => void; som: Som | null; setSom: (s: Som | null) => void; titulo: string };
export function Historia({ h, setH, ctx }: { h: H; setH: (h: H) => void; ctx: Ctx }) {
  const { f, setF, voz, setVoz, som, setSom } = ctx, au = audioDe(h);
  const [ok, setOk] = useState(false), [descAtor, setDescAtor] = useState(''), [descObj, setDescObj] = useState(''), [descEst, setDescEst] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [provImg, setProvImg] = useState<Prov>('gemini'), [chaveImg, setChaveImg] = useState(''), [, forca] = useState(0);
  useEffect(() => { Promise.all([carregaPintor(), carregaFontes()]).then(() => setOk(true)); }, []);
  const setAu = (c: Partial<typeof au>) => setH({ ...h, audio: { ...au, ...c } });
  const fazTrilha = (hh: H, v: Som | null) => tarefa('Montar a trilha (música e efeitos, −14 LUFS)', async (t) => { t.prog(.1, 'Montando…'); setSom(await trilha(hh, v, au.musica, au.efeitos)); }).then(() => setOcupado('Trilha pronta.'));
  const geraImagens = async (soFaltam: boolean) => { const ch = chaveImg.trim() || chaves()[provImg] || ''; if (!ch) { setOcupado('Cole a chave de ' + PROVS.find((x) => x.id === provImg)!.nome + ' (ou conecte a IA no estúdio).'); return; } if (chaveImg.trim()) guardaChave(provImg, chaveImg);
    try { const folha = await folhaZelva().catch(() => null); let k = 0; for (const c of h.cenas) { k++; if (c.cartela) continue; const ci = paraImg(h, c); if (soFaltam && temImagem(ci)) continue; setOcupado(`Gerando a imagem da cena ${k} de ${h.cenas.length}…`); await geraCena(provImg, ch, ci, folha); forca((x) => x + 1); }
      setOcupado('Imagens prontas. Toque em Tocar ou Baixar o vídeo.'); setF((x) => x + 1); } catch (e) { setOcupado(String(e)); } };
  const narrar = () => tarefa('Narrar a história', async (t) => { const r = await narraPorBloco(h, au.voz, (m) => t.prog(.3, m)); setH(r.h); setVoz(r.voz); t.prog(.8, 'Montando a trilha…'); setSom(await trilha(r.h, r.voz, au.musica, au.efeitos)); }).then(() => setOcupado('Narração pronta: cada cena dura o tempo da sua fala.'));
  const muda = (i: number, c: Partial<Cena>) => setH({ ...h, cenas: h.cenas.map((x, k) => k === i ? { ...x, ...c } : x) });
  const mudaP = (i: number, k: number, c: Record<string, unknown>) => muda(i, { gente: h.cenas[i].gente.map((x, j) => j === k ? { ...x, ...c } as any : x) });
  const baixa = () => { exportaEmSegundoPlano(h, voz, som, setSom, ctx.titulo); setOcupado('Exportando em segundo plano: você pode continuar editando. O aviso aparece no topo.'); };
  if (!ok) return <p>Carregando o pintor e as fontes…</p>;
  const atual = TODOS.find((x) => x.id === h.estilo) ?? ITENS_GUIAS.find((x) => x.id === h.estilo) ?? (h.estilo.startsWith('livre:') ? (() => { const f = [...FICHAS, ...(h.estilos ?? [])].find((x) => 'livre:' + x.id === h.estilo); return f ? { id: h.estilo, nome: f.nome, nota: f.nota } : undefined; })() : undefined), elenco = h.elenco ?? [];
  const setElenco = (l: Ator[]) => setH({ ...h, elenco: l });
  const novoAtor = (a: Omit<Ator, 'id'>) => setElenco([...elenco, { ...a, id: 'p' + Date.now().toString(36) }]);
  const criados = h.objetos ?? [], todosObj = [...OBJETOS, ...criados];
  const criaObj = async () => { if (!descObj.trim()) { setOcupado('Descreva o objeto (ex.: uma padaria de esquina, um farol).'); return; } try { setOcupado('A IA está desenhando o objeto…'); const o = await criaObjetoIA(descObj); setH({ ...h, objetos: [...criados, { ...o, id: 'o' + Date.now().toString(36) }] }); setDescObj(''); setOcupado('Objeto criado. Escolha-o em “Objetos” nas cenas.'); } catch (e) { setOcupado(String(e)); } };
  const meusEstilos = h.estilos ?? [], livres = [...FICHAS, ...meusEstilos];
  const criaEst = async () => { if (!descEst.trim()) { setOcupado('Descreva o estilo (ex.: gravura de cordel em xilo vermelha, stop-motion de massinha).'); return; } try { setOcupado('A IA está inventando o estilo…'); const f = await criaEstiloIA(descEst), id = 'e' + Date.now().toString(36); setH({ ...h, estilos: [...meusEstilos, { ...f, id }], estilo: 'livre:' + id }); setDescEst(''); setOcupado('Estilo criado e escolhido: veja o resultado ao lado.'); } catch (e) { setOcupado(String(e)); } };
  const mudaObjs = (i: number, l: { ref: string; lado: -1 | 1 }[]) => muda(i, { objetos: l.length ? l : undefined });
  const mudaAtor = (id: string, c: Partial<Ator>) => setElenco(elenco.map((a) => a.id === id ? { ...a, ...c } : a));
  const criaIA = async () => { if (!descAtor.trim()) { setOcupado('Descreva o personagem (ex.: vovó de cabelo branco e vestido roxo).'); return; } try { setOcupado('A IA está criando o personagem…'); novoAtor(await criaAtorIA(descAtor)); setOcupado('Personagem criado. Escolha-o em “Quem” nas cenas.'); } catch (e) { setOcupado(String(e)); } };
  const nova = (extra: Partial<Cena> = {}): Cena => ({ dur: 3, fala: 'Nova cena', mundo: 'campo', gente: [{ quem: 'mira', acao: 'parado', rosto: 'neutro', lado: 0 }], ...extra });
  return <div className="grade">
    <section>
      <div className="passo"><h2><i>1</i> Roteiro: sobre o que é o Short?</h2>
        <Roteiro h={h} setH={setH} status={setOcupado} setVoz={setVoz} canal={ctx.canal} aprovado={ctx.aprovado} /></div>

      <div className="passo"><h2><i>2</i> Escolha o estilo do desenho</h2>
        <p className="dica">Cada estilo desenha a cena inteira do seu jeito: traço, forma, cor e movimento. Clique para trocar; o vídeo ao lado muda na hora.</p>
        {GRUPOS.map((g) => <div key={g.titulo}><div className="estgrp">{g.titulo}</div><div className="estgrade">{g.itens.map((x) => <button key={x.id} className={'est' + (h.estilo === x.id ? ' on' : '')} onClick={() => setH({ ...h, estilo: x.id })} aria-pressed={h.estilo === x.id} title={x.nota}><Mini id={x.id} /><small>{x.nome}</small></button>)}</div></div>)}
        <div className="estgrp">Estilos do estúdio principal (os 7 guias: cenário 3D, personagem 2D, câmera e legenda próprias)</div>
        <div className="estgrade">{ITENS_GUIAS.map((x) => <button key={x.id} className={'est' + (h.estilo === x.id ? ' on' : '')} onClick={() => { void carregaGuias(); setH({ ...h, estilo: x.id }); }} aria-pressed={h.estilo === x.id} title={x.nota}><Mini id={x.id} capa={x.capa} /><small>{x.nome.replace(/ em cenário 3D| 2D/g, '')}</small></button>)}</div>
        <div className="estgrp">Estilos livres (descritos por ficha; a IA cria novos)</div>
        <div className="estgrade">{livres.map((f) => <button key={f.id} className={'est' + (h.estilo === 'livre:' + f.id ? ' on' : '')} onClick={() => setH({ ...h, estilo: 'livre:' + f.id })} aria-pressed={h.estilo === 'livre:' + f.id} title={f.nota}><MiniLivre h={h} f={f} /><small>{f.nome}</small></button>)}</div>
        <div className="linha" style={{ marginTop: 10 }}><input value={descEst} onChange={(e) => setDescEst(e.target.value)} placeholder="Descreva um estilo novo: ex. gravura de cordel vermelha" style={{ flex: 1, minWidth: 200 }} aria-label="Descrição do estilo" /><button className="pri" onClick={criaEst}>Criar estilo com IA</button>
          {meusEstilos.length > 0 && <button onClick={() => setH({ ...h, estilos: [], estilo: h.estilo.startsWith('livre:') && meusEstilos.some((x) => 'livre:' + x.id === h.estilo) ? 'livre:giz' : h.estilo })}>Apagar meus estilos</button>}</div>
        {atual && <p className="estinfo"><b>{atual.nome}.</b> {atual.nota}</p>}
        {h.estilo === 'zelva' && <fieldset style={{ margin: '10px 0 0', borderRadius: 8 }}><legend>Zelva: gerar as ilustrações</legend>
          <p className="dica">Cada cena vira uma ilustração gerada com a folha de estilo do Zelva como referência e depois é animada. Precisa de uma chave de Gemini ou ChatGPT com geração de imagem (cobra por imagem). Google Flow: use o Claude no PC com o MCP do Flow.</p>
          <div className="linha"><select value={provImg} onChange={(e) => setProvImg(e.target.value as Prov)}>{PROVS.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select> <input type="password" value={chaveImg} onChange={(e) => setChaveImg(e.target.value)} placeholder={chaves()[provImg] ? 'chave já guardada neste aparelho' : 'cole a chave'} aria-label="Chave" /> <a href={PROVS.find((x) => x.id === provImg)!.onde} target="_blank" rel="noreferrer">onde pegar a chave</a></div>
          <div className="linha" style={{ marginTop: 8 }}><button className="pri" onClick={() => geraImagens(true)}>Gerar as imagens que faltam</button> <button onClick={() => geraImagens(false)}>Gerar todas de novo</button></div></fieldset>}
      </div>

      <div className="passo"><h2><i>3</i> Seus personagens e objetos</h2>
        <p className="dica">Além da Mira e do Theo, crie personagens novos: descreva para a IA, escolha um modelo pronto ou ajuste as cores. As cores valem em quase todos os estilos (nos de tinta preta e branca só mudam os tons).</p>
        <div className="linha"><input value={descAtor} onChange={(e) => setDescAtor(e.target.value)} placeholder="Ex.: vovó de cabelo branco e vestido roxo" style={{ flex: 1, minWidth: 200 }} aria-label="Descrição do personagem" /><button className="pri" onClick={criaIA}>Criar com IA</button>
          <select value="" onChange={(e) => { const m = MODELOS[+e.target.value]; if (m) novoAtor({ nome: m.nome, base: m.base, look: m.look }); }} aria-label="Modelo pronto"><option value="">Modelo pronto…</option>{MODELOS.map((m, k) => <option key={m.nome} value={k}>{m.nome}</option>)}</select>
          <button onClick={() => novoAtor({ nome: 'Novo personagem', base: 'mira', look: PADRAO.mira })}>+ Em branco</button></div>
        {elenco.map((a) => <div className="cena" key={a.id}><header><span>{a.nome}</span><button onClick={() => { setElenco(elenco.filter((x) => x.id !== a.id)); setH({ ...h, elenco: elenco.filter((x) => x.id !== a.id), cenas: h.cenas.map((c) => ({ ...c, gente: c.gente.map((p) => p.ator === a.id ? { ...p, ator: undefined, look: undefined } : p) })) }); }}>Excluir</button></header>
          <div className="linha"><label>Nome<input value={a.nome} onChange={(e) => mudaAtor(a.id, { nome: e.target.value })} style={{ width: 150 }} /></label>
            <label>Corpo<select value={a.base} onChange={(e) => mudaAtor(a.id, { base: e.target.value as 'mira' | 'theo' })}><option value="mira">Mira (menina/moça)</option><option value="theo">Theo (adulto)</option></select></label>
            {(['pele', 'cabelo', 'roupa', 'calca', 'sapato'] as (keyof Look)[]).map((k) => <label key={k}>{k === 'calca' ? 'calça' : k}<input type="color" value={a.look[k]} onChange={(e) => mudaAtor(a.id, { look: { ...a.look, [k]: e.target.value } })} style={{ width: 46, height: 32, padding: 0 }} /></label>)}</div></div>)}
        {!elenco.length && <p className="nota">Nenhum personagem novo ainda.</p>}
        <p className="dica" style={{ marginTop: 12 }}>Objetos e construções: há {OBJETOS.length} prontos (casa, padaria, farol, carro, balão, lua…). A IA desenha outros a partir da sua descrição. Eles aparecem nas laterais ou no céu da cena; com duas pessoas ou alguém andando/correndo, só objetos do céu.</p>
        <div className="linha"><input value={descObj} onChange={(e) => setDescObj(e.target.value)} placeholder="Ex.: uma sorveteria com toldo listrado" style={{ flex: 1, minWidth: 200 }} aria-label="Descrição do objeto" /><button className="pri" onClick={criaObj}>Criar objeto com IA</button></div>
        {criados.map((o) => <span key={o.id} className="nota" style={{ marginRight: 10 }}>● {o.nome} <button onClick={() => setH({ ...h, objetos: criados.filter((x) => x.id !== o.id), cenas: h.cenas.map((c) => ({ ...c, objetos: c.objetos?.filter((x) => x.ref !== o.id) })) })} title="Excluir objeto">×</button></span>)}
      </div>

      <div className="passo"><h2><i>4</i> Monte as cenas</h2>
        <p className="dica">Cada cena tem uma fala (vira a legenda e a narração), um cenário e até duas pessoas. “Ver” leva o vídeo ao começo da cena.</p>
        {h.cenas.map((c, i) => <div className="cena" key={i}>
          <header><span>{c.cartela ? 'Cartela' : 'Cena'} {i + 1} · {c.dur}s</span><span className="linha"><button onClick={() => setF(h.cenas.slice(0, i).reduce((a, x) => a + Math.round(x.dur * FPS), 0) + 20)}>▶ Ver</button><button onClick={() => setH({ ...h, cenas: h.cenas.filter((_, k) => k !== i) })} disabled={h.cenas.length < 2}>Excluir</button></span></header>
          <input className="fala" value={c.fala} onChange={(e) => muda(i, { fala: e.target.value })} aria-label="Fala" placeholder={c.cartela ? 'Título da cartela' : 'O que é dito nesta cena'} />
          <div className="linha" style={{ marginTop: 6 }}>
            <label>Tipo<select value={c.cartela || ''} onChange={(e) => muda(i, { cartela: e.target.value || undefined })}><option value="">Cena com personagens</option>{CARTELAS.map((k) => <option key={k.id} value={k.id}>Cartela de título: {k.nome}</option>)}</select></label>
            {!c.cartela && campo('Cenário', MUNDOS, NOMES_MUNDO, c.mundo, (v) => muda(i, { mundo: v as Cena['mundo'] }))}
            <label>Duração (s)<input type="number" min={1} max={8} step={.5} value={c.dur} onChange={(e) => muda(i, { dur: +e.target.value || 2 })} style={{ width: 70 }} /></label></div>
          {!c.cartela && c.gente.map((p, k) => <div key={k} className="pess">
            <label>Quem<select value={p.ator ?? p.quem} onChange={(e) => { const v = e.target.value, a = elenco.find((x) => x.id === v); mudaP(i, k, a ? { quem: a.base, ator: a.id } : { quem: v, ator: undefined, look: undefined }); }}>
              <option value="mira">Mira (menina)</option><option value="theo">Theo (menino)</option>{elenco.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></label>
            {campo('Faz', ACOES, NOMES_ACAO, p.acao, (v) => mudaP(i, k, { acao: v }))}
            {campo('Expressão', ROSTOS, NOMES_ROSTO, p.rosto, (v) => mudaP(i, k, { rosto: v }))}
            {campo('Posição', ['-1', '0', '1'], NOMES_LADO, String(p.lado), (v) => mudaP(i, k, { lado: +v }))}
            <button onClick={() => muda(i, { gente: c.gente.filter((_, j) => j !== k) })} disabled={c.gente.length < 2} title="Tirar esta pessoa">Tirar</button></div>)}
          {!c.cartela && <div className="pess">{(c.objetos ?? []).some((x) => todosObj.find((o) => o.id === x.ref)?.slot === 'chao') && (c.gente.length > 1 || c.gente.some((g) => ['andar', 'correr'].includes(g.acao))) && <small className="nota" style={{ width: '100%' }}>Com duas pessoas ou alguém andando, os objetos de chão não aparecem (só os do céu).</small>}{(c.objetos ?? []).map((x, k) => <span key={k} className="linha"><label>Objeto<select value={x.ref} onChange={(e) => mudaObjs(i, (c.objetos ?? []).map((y, j) => j === k ? { ...y, ref: e.target.value } : y))}>{todosObj.map((o) => <option key={o.id} value={o.id}>{o.nome}{o.slot === 'ceu' ? ' (céu)' : ''}</option>)}</select></label>
            <label>Lado<select value={x.lado} onChange={(e) => mudaObjs(i, (c.objetos ?? []).map((y, j) => j === k ? { ...y, lado: +e.target.value as -1 } : y))}><option value={-1}>esquerda</option><option value={1}>direita</option></select></label><button onClick={() => mudaObjs(i, (c.objetos ?? []).filter((_, j) => j !== k))}>Tirar</button></span>)}
            {(c.objetos ?? []).length < 2 && <button onClick={() => mudaObjs(i, [...(c.objetos ?? []), { ref: 'casa', lado: (c.objetos ?? []).some((y) => y.lado === -1) ? 1 : -1 }])}>+ Objeto</button>}</div>}
          {!c.cartela && c.gente.length < 2 && <button style={{ marginTop: 8 }} onClick={() => muda(i, { gente: [...c.gente, { quem: c.gente[0]?.quem === 'mira' ? 'theo' : 'mira', acao: 'parado', rosto: 'neutro', lado: c.gente[0]?.lado === 1 ? -1 : 1 }] })}>+ Adicionar pessoa</button>}
        </div>)}
        <div className="linha"><button className="pri" onClick={() => setH({ ...h, cenas: [...h.cenas, nova()] })}>+ Nova cena</button>
          <button onClick={() => setH({ ...h, cenas: [nova({ fala: 'Título da história', cartela: 'synthwave' }), ...h.cenas] })}>+ Cartela de abertura</button>
          <button onClick={() => { if (confirm('Voltar ao exemplo? Suas cenas atuais serão perdidas.')) setH(EXEMPLO); }}>Recomeçar do exemplo</button></div>
      </div>

      <div className="passo"><h2><i>5</i> Voz e música</h2>
        <p className="dica">“Narrar” gera a voz de cada cena e ajusta a duração ao tempo da fala; a trilha (música e efeitos) é montada junto. Para ouvir as vozes, trocar a voz de uma cena só e gravar a sua, abra a aba <b>Editor</b>. A voz Antônio usa as ferramentas do computador; sem elas, entra a voz Nicola.</p>
        <div className="linha"><label>Voz <select value={au.voz} onChange={(e) => { setAu({ voz: e.target.value }); setVoz(null); setSom(null); }}>{VOZES.map((v) => <option key={v.id} value={v.id}>{v.nome} ({v.genero === 'mulher' ? 'feminina' : 'masculina'}, {v.tom})</option>)}</select></label>
          <button className="pri" onClick={narrar}>Narrar a história</button>
          <label><input type="checkbox" checked={au.musica} onChange={(e) => setAu({ musica: e.target.checked })} /> música</label> <label><input type="checkbox" checked={au.efeitos} onChange={(e) => setAu({ efeitos: e.target.checked })} /> efeitos</label>
          <button onClick={() => fazTrilha(h, voz)}>Só montar a trilha</button></div>
        <p className="nota">{voz ? 'Com narração' : 'Sem narração'}{som ? ' · trilha pronta' : ' · trilha ainda não montada'}</p></div>
    </section>

    <aside className="lado">
      <h2 style={{ fontSize: 18, margin: '0 0 6px' }}><i style={{ fontStyle: 'normal', color: 'var(--cor)' }}>6</i> Veja e baixe</h2>
      {ocupado && <p role="status" className="status">{ocupado}</p>}
      <Previa h={h} som={som} f={f} setF={setF} />
      <div className="linha" style={{ marginTop: 10 }}><button className="pri" onClick={baixa}>Gerar vídeo (MP4)</button></div>
      <p className="nota">O vídeo é feito em segundo plano. Quando terminar, o aviso com o botão de baixar aparece no topo da página.</p>
    </aside>
  </div>;
}
