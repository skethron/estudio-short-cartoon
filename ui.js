"use strict";
// ===== uso de IA: medição, níveis (forte/leve) e execução em paralelo =====
window.IAUSO = { n: 0, env: 0, rec: 0, ms: 0, erros: 0, etapas: {}, ias: {} };
window.zeraIAUSO = () => { window.IAUSO = { n: 0, env: 0, rec: 0, ms: 0, erros: 0, etapas: {}, ias: {} }; };
// embrulha a função de IA: mede cada chamada (etapa, caracteres, tempo, qual IA) e traduz "nivel" para a IA que existe (IA: rápido/padrão)
window.instrumenta = (sample) => {
    if (!sample || sample.__i)
        return sample;
    const f = async (input, op = {}) => {
        const o = { ...op }, t0 = Date.now(), env = (typeof input === 'string' ? input : (input || []).map((m) => m.content).join('')).length, et = o.etapa || 'outros';
        if (!window.IA_LOCAL) {
            delete o.etapa;
            delete o.revisaDe;
            delete o.dificil;
        }
        if (o.nivel) {
            o.modelTier = o.nivel === 'leve' ? 'quick' : (o.modelTier || 'default');
            if (!window.IA_LOCAL) {
                delete o.nivel;
                delete o.espalha;
            }
        }
        const U = window.IAUSO, E = U.etapas[et] || (U.etapas[et] = { n: 0, env: 0, rec: 0, ms: 0 });
        try {
            const r = await sample(input, o), ms = Date.now() - t0, rec = String((r && r.text) || '').length;
            for (const x of [U, E]) {
                x.n++;
                x.env += env;
                x.rec += rec;
                x.ms += ms;
            }
            const ia = (r && r.ia) || 'IA';
            U.ias[ia] = (U.ias[ia] || 0) + 1;
            (E.quem || (E.quem = {}))[ia] = ((E.quem || {})[ia] || 0) + 1;
            return r;
        }
        catch (e) {
            U.erros++;
            E.n++;
            E.env += env;
            E.ms += Date.now() - t0;
            throw e;
        }
    };
    f.json = sample.json && sample.json.bind(sample);
    f.limits = sample.limits && sample.limits.bind(sample);
    f.__i = true;
    return f;
};
window.usaSample = async () => { try {
    const s = window.claude && window.claude.use ? await claude.use('sample') : null;
    return s ? window.instrumenta(s) : null;
}
catch (e) {
    return null;
} };
// roda várias tarefas ao mesmo tempo, no máximo n por vez (as que são independentes entre si)
window.emParalelo = async (tarefas, n) => { const r = []; let i = 0; const w = async () => { while (i < tarefas.length) {
    const k = i++;
    r[k] = await tarefas[k]();
} }; await Promise.all([...Array(Math.max(1, Math.min(n, tarefas.length)))].map(w)); return r; };
window.relatorioIA = () => {
    const U = window.IAUSO;
    if (!U.n && !U.erros)
        return '';
    const tk = (c) => Math.round(c / 3.6 / 100) / 10, NOMES = { historia: 'história', cenas: 'cenas', arte: 'direção de arte', objetos: 'objetos novos', coordenador: 'coordenador', cerebro: 'cérebro', titulo: 'título', ideias: 'ideias', pergunta: 'pergunta final', ajuste: 'ajustes', outros: 'outros' };
    const et = Object.entries(U.etapas).filter(([, v]) => v.n).sort((a, b) => b[1].env - a[1].env).map(([k, v]) => `${NOMES[k] || k}: ${v.n}× (~${tk(v.env)} mil tokens) por ${Object.entries(v.quem || {}).map(([q, n]) => q.split(' · ')[0] + (n > 1 ? ' ' + n + '×' : '')).join(' e ') || '?'}`).join(' · ');
    const ia = Object.entries(U.ias).map(([k, v]) => `${k} ${v}×`).join(' · ');
    return `Uso de IA (estimativa): ${U.n} chamadas${U.erros ? ` + ${U.erros} com erro` : ''}, ~${tk(U.env)} mil tokens enviados e ~${tk(U.rec)} mil recebidos, ${Math.round(U.ms / 1000)} s de IA somados. Por etapa: ${et}. Quem respondeu: ${ia}.`;
};
// ===== Interface =====
const $ = (s) => document.querySelector(s);
const EX = [
    ['1.5', 'E se você fosse um legionário?', 'dia', 'legionario', '', 'convencido', 'cintura', 'perto', 'LEGIONÁRIO ROMANO'],
    ['1.2', 'Você cerca um exército...', 'dia', 'legionario', '', 'convencido', 'apontaE', 'longe', ''],
    ['1.2', 'e acaba cercado!', 'dia', 'legionario', '', 'susto', 'maos_alto', 'perto', ''],
    ['1.3', 'Ano 52 antes de Cristo.', 'tarde', 'legionario', '', 'neutro', 'repouso', 'fixo', '52 a.C.'],
    ['1.3', 'Seu general: Júlio César.', 'dia', 'general', 'legionario', 'contente', 'apontaE', 'lado', 'JÚLIO CÉSAR'],
    ['1.0', 'Cave.', 'dia', 'legionario', '', 'bravo', 'cintura', 'perto', ''],
    ['1.4', 'Aí, a notícia:', 'noite', 'legionario', '', 'desconfiado', 'queixo', 'longe', ''],
    ['1.4', 'outro exército! Atrás!', 'noite', 'legionario', '', 'susto', 'maos_alto', 'perto', ''],
    ['1.3', 'Sua reação?', 'noite', 'legionario', '', 'sono', 'repouso', 'perto', ''],
    ['1.5', 'Vercingetórix se rende.', 'dia', 'guerreiro', 'general', 'triste', 'repouso', 'lado', ''],
    ['1.3', 'Não foi a espada que venceu.', 'dia', 'legionario', '', 'pensativo', 'queixo', 'fixo', ''],
    ['1.5', 'Foi a pá!', 'dia', 'general', 'legionario', 'euforia', 'maos_alto', 'perto', 'REVIRAVOLTA']
];
const campos = ['dur', 'fala', 'mundo', 'p1', 'p2', 'rosto', 'pose', 'camera', 'placa'];
const doObj = (a) => Object.fromEntries(campos.map((k, i) => [k, k === 'dur' ? +a[i] : a[i]]));
let trilhaMono = null, trilhaSeq = 0, trilhaT = null, audio = null, audBuf = null, pausas = [], falaIni = 0, falaFim = 0;
let lista = EX.map(doObj), atual = 0, tocando = false, t0 = 0, exportando = false;
try {
    const s = localStorage.getItem('estudio-v1');
    if (s) {
        const j = JSON.parse(s);
        if (Array.isArray(j) && j.length)
            lista = j;
    }
}
catch (e) { }
const salva = () => { try {
    localStorage.setItem('estudio-v1', JSON.stringify(lista));
}
catch (e) { } };
const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
const chars = Object.fromEntries(Object.entries(CHARS).map(([k, v]) => [k, v.nome]));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function atualiza(redesenha = true) {
    window.__mp4Ok = false;
    lista.forEach(c => { if (!c.livre)
        c.dur = Math.min(1.5, Math.max(1, +c.dur || 1.2)); });
    monta(lista);
    const tot = QUADROS / 30, ok = tot >= 58 && tot <= 62;
    $('#tot').textContent = tot.toFixed(1).replace('.', ',') + ' s';
    $('#tot').className = ok ? 'ok' : 'aviso';
    $('#ncenas').textContent = lista.length + ' cenas';
    $('#meta').textContent = ok ? 'Dentro da meta de 58 a 62 s.' : (tot < 58 ? `Faltam ${(58 - tot).toFixed(1).replace('.', ',')} s para a meta de 58 s.` : `Passa ${(tot - 62).toFixed(1).replace('.', ',')} s da meta de 62 s.`);
    agendaTrilha();
    $('#seek').max = QUADROS - 1;
    const tx = lista.map(c => c.fala.trim()).filter(Boolean).join(' ');
    $('#roteiro').textContent = tx || '(sem falas)';
    const np = tx ? tx.split(/\s+/).length : 0;
    $('#palavras').textContent = np + ' palavras, ' + (np ? (np / (QUADROS / 30)).toFixed(1).replace('.', ',') : '0') + ' por segundo.';
    salva();
    if (redesenha)
        mostra(Math.min(atualQ, QUADROS - 1));
    agendaPrevia();
    agendaPiperAuto();
}
let atualQ = 0;
function mostra(f) { atualQ = f; try {
    desenha(f);
}
catch (e) {
    console.error(e);
} $('#seek').value = f; $('#tempo').textContent = (f / 30).toFixed(1).replace('.', ',') + ' / ' + (QUADROS / 30).toFixed(1).replace('.', ',') + ' s'; }
// O editor de cada cena (8 seletores com 130+ opções) só é montado quando a cena é aberta: antes eram 25 cenas × ~180 elementos refeitos a cada mudança.
function corpoCena(c) {
    return `<div class="g">
 <label class="w2">Fala (legenda)<input data-k="fala" value="${esc(c.fala)}"></label>
 <label>Duração (s)<input data-k="dur" type="number" min="1" max="1.5" step="0.1" value="${c.dur}"></label>
 <label>Cenário<select data-k="mundo">${opt(MUNDOS, c.mundo)}</select></label>
 <label>Personagem<select data-k="p1">${opt(chars, c.p1)}</select></label>
 <label>Segundo personagem<select data-k="p2"><option value="">Nenhum</option>${opt(chars, c.p2)}</select></label>
 <label>Expressão<select data-k="rosto">${opt(ROSTOS, c.rosto)}</select></label>
 <label>Gesto<select data-k="pose">${opt(POSES, c.pose)}</select></label>
 <label>Câmera<select data-k="camera">${opt(CAMS, c.camera)}</select></label>
 <label>Movimento<select data-k="mov">${opt(MOVS, c.mov || '')}</select></label>
 <label class="w2">Objeto na cena<input data-k="obj" value="${esc(c.obj || '')}" placeholder="ex.: bola, bolo, mochila (se não existir, o estúdio cria)"></label>
 <label class="w2">Placa no cenário<input data-k="placa" value="${esc(c.placa)}" placeholder="ex.: ROMA, 52 a.C."></label>
 </div><div class="acoes"><button data-a="ver">Ver esta cena</button><button data-a="dup">Duplicar</button><button data-a="sobe">Subir</button><button data-a="desce">Descer</button><button data-a="del" class="perigo">Apagar</button></div>`;
}
function lista_html() {
    $('#cenas').innerHTML = lista.map((c, i) => `<details class="cena" data-i="${i}"${i === atual ? ' open data-pronto="1"' : ''}><summary><b>${i + 1}</b><span class="fala">${esc(c.fala) || '(sem fala)'}</span><span class="d">${(+c.dur).toFixed(1).replace('.', ',')} s</span></summary>${i === atual ? corpoCena(c) : ''}</details>`).join('');
}
$('#cenas').addEventListener('toggle', (e) => { const d = e.target; if (!d || !d.classList || !d.classList.contains('cena') || !d.open || d.dataset.pronto)
    return; d.dataset.pronto = '1'; d.insertAdjacentHTML('beforeend', corpoCena(lista[+d.dataset.i])); }, true);
$('#cenas').addEventListener('input', (e) => {
    const d = e.target.closest('.cena');
    if (!d || !e.target.dataset.k)
        return;
    const c = lista[+d.dataset.i];
    c[e.target.dataset.k] = e.target.value;
    if (e.target.dataset.k === 'fala')
        d.querySelector('.fala').textContent = c.fala || '(sem fala)';
    if (e.target.dataset.k === 'dur')
        d.querySelector('.d').textContent = (+c.dur).toFixed(1).replace('.', ',') + ' s';
    atualiza(false);
    const iC = +d.dataset.i;
    clearTimeout(window.__mostraT);
    window.__mostraT = setTimeout(() => mostra(N[iC] + Math.round((N[iC + 1] - N[iC]) / 2)), 160);
}); // um quadro só quando para de digitar (antes: um quadro inteiro por tecla)
$('#cenas').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b)
        return;
    const d = b.closest('.cena'), i = +d.dataset.i, a = b.dataset.a;
    if (a === 'ver') {
        mostra(N[i] + Math.round((N[i + 1] - N[i]) / 2));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
    if (a === 'dup')
        lista.splice(i + 1, 0, { ...lista[i] });
    if (a === 'del' && lista.length > 1)
        lista.splice(i, 1);
    if (a === 'sobe' && i > 0)
        [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]];
    if (a === 'desce' && i < lista.length - 1)
        [lista[i + 1], lista[i]] = [lista[i], lista[i + 1]];
    atual = Math.min(i + (a === 'desce' ? 1 : a === 'dup' ? 1 : 0), lista.length - 1);
    if (a === 'sobe')
        atual = Math.max(0, i - 1);
    lista_html();
    atualiza();
});
$('#nova').onclick = () => { lista.push({ ...lista[lista.length - 1], fala: '', placa: '', dur: 1.2 }); atual = lista.length - 1; lista_html(); atualiza(); };
$('#restaura').onclick = () => { lista = EX.map(doObj); atual = 0; lista_html(); atualiza(); };
// GUIA DE CÂMERA (skill shot-director, traduzida para as câmeras do motor): a câmera é escolhida pelo que a cena precisa fazer
// ou pelo que o público deve sentir, nunca porque "fica bonito"; e o vídeo vertical tem regras próprias.
function camCtx() {
    return `${Object.keys(CAMS).join(', ')}
Escolha a câmera pelo que a cena precisa fazer ou sentir (não por enfeite):
- situar o lugar (cena que abre um lugar novo, antes da ação): longe, panorama ou alta
- emoção, pensamento, descoberta por dentro, fala importante: perto
- poder, herói, ameaça, alguém grande: baixa · pequenez, solidão, derrota, visão do todo: alta
- revelação ou surpresa: a cena ANTES fica em fixo (segura o suspense) e a da revelação usa zoom_rapido
- impacto (batida, queda, explosão, susto): tremor, só nessa cena
- conversa entre dois: tras (por cima do ombro), alternando com perto
- alguém andando, correndo ou viajando: acompanha ou lado
- algo grandioso, conquista, clímax: giro (no máximo 2 no vídeo)
- fato marcante, pausa, tempo parado: fixo
Regras do vídeo vertical: a PRIMEIRA cena é a capa do vídeo, bem composta (nunca tremor nem zoom_rapido); não repita a mesma câmera mais de 2 cenas seguidas; alterne plano aberto e fechado; perto do clímax as câmeras ficam mais fechadas.`;
}
window.camCtx = camCtx;
// fiscal de câmera: aplica as regras que dá para conferir sem olhar a imagem
function fiscalCamera(L) {
    const prob = [];
    if (!L.length)
        return prob;
    if (/^(tremor|zoom_rapido)$/.test(L[0].camera)) {
        prob.push(`câmera, cena 1: "${L[0].camera}" na capa do vídeo virou "perto"`);
        L[0].camera = 'perto';
    }
    let giros = 0;
    L.forEach((c, i) => {
        if (c.camera === 'giro' && ++giros > 2) {
            c.camera = 'perto';
            prob.push(`câmera, cena ${i + 1}: giro demais no vídeo (máximo 2), virou "perto"`);
        }
        if (i >= 2 && c.camera === L[i - 1].camera && c.camera === L[i - 2].camera) {
            const alt = /^(perto|zoom_rapido|tremor|baixa)$/.test(c.camera) ? 'longe' : 'perto';
            prob.push(`câmera, cena ${i + 1}: "${c.camera}" pela 3ª vez seguida, virou "${alt}"`);
            c.camera = alt;
        }
    });
    return prob;
}
function parseLinhas(txt, tolerante) {
    const L = txt.split('\n').map((l) => l.trim()).filter((l) => l && l.includes('|')).map((l) => l.replace(/^\s*[-*]?\s*\d+[.)]\s+(?=\d)/, '').split('|').map((x) => x.trim()));
    const novas = [];
    let erro = '';
    for (const [i, p] of L.entries()) {
        let d = +String(p[0]).replace(',', '.');
        if (!(d >= 1 && d <= 1.5)) {
            if (tolerante && d > 0)
                d = Math.min(1.5, Math.max(1, d));
            else {
                erro = `Linha ${i + 1}: a duração precisa estar entre 1 e 1,5.`;
                break;
            }
        }
        novas.push({ dur: d, fala: p[1] || '', mundo: MUNDOS[p[2]] ? p[2] : 'dia', p1: CHARS[p[3]] ? p[3] : 'cidadao', p2: CHARS[p[4]] ? p[4] : '', rosto: ROSTOS[p[5]] ? p[5] : 'neutro', pose: POSES[p[6]] ? p[6] : 'repouso', camera: CAMS[p[7]] ? p[7] : 'perto', placa: p[8] || '', parado: /^(sim|s|parado)$/i.test(p[9] || ''), mov: MOVS[p[10] || ''] !== undefined && p[10] ? p[10] : (MOVS[p[9] || ''] && p[9] ? p[9] : ''), obj: (p[11] || '').slice(0, 40) });
    }
    if (!erro) {
        const pc = fiscalCamera(novas);
        if (pc.length)
            window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(pc);
    }
    return { novas, erro };
}
function ajustaTempo(a) {
    let t = a.reduce((s, c) => s + c.dur, 0), g = 0;
    while (t < 58.5 && g++ < 400) {
        const c = a[g % a.length];
        if (c.dur < 1.5) {
            c.dur = +(c.dur + .1).toFixed(1);
            t += .1;
        }
    }
    g = 0;
    while (t > 61.5 && g++ < 400) {
        const c = a[g % a.length];
        if (c.dur > 1) {
            c.dur = +(c.dur - .1).toFixed(1);
            t -= .1;
        }
    }
}
$('#aplica').onclick = () => {
    const { novas, erro } = parseLinhas($('#cola').value, false);
    if (erro) {
        $('#erroc').textContent = erro;
        return;
    }
    if (!novas.length) {
        $('#erroc').textContent = 'Cole pelo menos uma linha.';
        return;
    }
    $('#erroc').textContent = '';
    novaLista(novas);
};
const PEDIDO_EXT = (tema) => PROMPT(tema) + '\n\nResponda em texto simples: sem markdown, sem tabela, sem blocos de código e sem comentários. Primeiro a linha SINOPSE:, depois uma linha por cena, com os campos separados por barra vertical.';
window.PEDIDO_EXT = PEDIDO_EXT;
$('#copiaPedido').onclick = async () => {
    const tema = $('#tema').value.trim(), m = $('#msggpt');
    if (tema.length < 3) {
        m.textContent = 'Escreva o tema do vídeo no campo lá em cima.';
        m.className = 'peq erro';
        return;
    }
    const txt = PEDIDO_EXT(tema);
    try {
        await navigator.clipboard.writeText(txt);
        m.textContent = 'Pedido copiado. Cole no ChatGPT, espere a resposta e cole aqui embaixo.';
        m.className = 'peq ok';
    }
    catch (e) {
        $('#respostaGpt').value = txt;
        m.textContent = 'Não consegui copiar sozinho: o pedido foi colocado na caixa abaixo. Selecione tudo, copie, cole no ChatGPT e depois troque o conteúdo da caixa pela resposta.';
        m.className = 'peq erro';
    }
};
$('#aplicaGpt').onclick = () => {
    const m = $('#msggpt'), bruto = $('#respostaGpt').value, sm = bruto.match(/SINOPSE:\s*(.+)/i);
    const lin = bruto.replace(/[ \t]+(\d{1,2}[.,]\d)[ \t]*\|/g, '\n$1 |').split('\n').map((l) => l.replace(/[*`]/g, '').trim().replace(/^(\d+),(\d)/, '$1.$2')).filter((l) => l.includes('|') && !/^[\s|:-]+$/.test(l)).map((l) => l.replace(/^\|/, '').replace(/\|$/, '').trim());
    const { novas } = parseLinhas(lin.join('\n'), true);
    if (novas.length < 10) {
        m.textContent = 'Não encontrei as cenas na resposta. Confira se o ChatGPT respondeu uma linha por cena, com barras verticais.';
        m.className = 'peq erro';
        return;
    }
    ajustaTempo(novas);
    if ($('#narrAuto').checked && !window.ESTILOS?.semVoz()) {
        piperAtivo = true;
        piperSig = '';
    }
    novaLista(novas);
    if (sm)
        $('#sinopse').textContent = sm[1].trim();
    agendaPiperAuto();
    serieRegistra(novas);
    m.textContent = `${novas.length} cenas criadas a partir da resposta. Veja a prévia.`;
    m.className = 'peq ok';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};
// relatório de problemas do último vídeo, para colar numa conversa e pedir correção: o que o estúdio não soube mostrar, o que o coordenador apontou e o uso das IAs
function montaRelProblemas() {
    const L = [];
    L.push('RELATÓRIO DO ESTÚDIO SHORT CARTOON');
    L.push('Tema: ' + (($('#tema') || {}).value || '(sem tema)'));
    const itens = [];
    (lista || []).forEach((c, i) => ((c.vis && c.vis.itens) || []).forEach((it) => { if (it && it.nome && !(window.DIRECAO && DIRECAO.existe(it.nome)))
        itens.push(`cena ${i + 1}: "${it.nome}" não existe na biblioteca`); }));
    L.push('');
    L.push('Itens que o estúdio não conhece (' + itens.length + '):');
    itens.forEach(x => L.push('- ' + x));
    const co = window.COORDENADOR;
    if (co) {
        L.push('');
        L.push(`Coordenador: ${co.corrigidas} cena(s) corrigida(s); ${co.fiel === false ? 'a história NÃO ficou fiel ao tema' : 'história fiel ao tema'}.`);
        (co.notas || []).forEach((n) => L.push('- ' + n));
        if ((co.sem || []).length) {
            L.push('Falas sem solução no estúdio:');
            co.sem.forEach((x) => L.push('- ' + x));
        }
        if (co.pulado)
            L.push('Revisão pulada: ' + co.pulado);
    }
    L.push('');
    L.push('Cenas:');
    (lista || []).forEach((c, i) => L.push(`${i + 1}. [${c.mundo}] ${c.p1}${c.p2 ? ' + ' + c.p2 : ''}: ${c.fala}`));
    if ((window.PROBLEMAS_IA || []).length) {
        L.push('');
        L.push('Respostas de IA descartadas ou corrigidas (' + window.PROBLEMAS_IA.length + '):');
        window.PROBLEMAS_IA.forEach((x) => L.push('- ' + x));
    }
    L.push('');
    L.push(window.relatorioIA ? window.relatorioIA() : '');
    return L.join('\n');
}
$('#copiaRel').onclick = async () => { const t = window.__relProblemas || montaRelProblemas(); try {
    await navigator.clipboard.writeText(t);
    $('#copiaRel').textContent = 'Copiado! Cole na conversa para pedir a correção';
}
catch (e) {
    $('#relIA').textContent = t;
    $('#copiaRel').textContent = 'Selecione o texto acima e copie';
} setTimeout(() => { $('#copiaRel').textContent = 'Copiar relatório de problemas'; }, 4000); };
// geração automática pela IA
const PROMPT_BASE = (tema) => `Você é roteirista de Shorts em desenho animado vertical, em português do Brasil. Crie o roteiro de um vídeo de 60 segundos sobre o tema: "${tema}".

NEXO (a regra mais importante, vale mais que qualquer outra): a história tem de fazer sentido do começo ao fim, como uma conversa que uma pessoa conta para outra. Escolha UMA situação ligada diretamente ao tema, com UM personagem principal que quer uma coisa concreta. Cada frase tem de acontecer POR CAUSA da anterior (porque, então, mas, aí). Nunca solte um fato, uma curiosidade ou um personagem que não tenha ligação com a frase anterior. Não troque de assunto, de lugar nem de personagem sem a história explicar. Teste final: leia só a fala de cada cena em ordem; se alguma não responde a pergunta "por que isso acontece agora?" com a cena anterior, reescreva. É melhor uma história simples e clara do que uma cheia de ideias soltas.

ESTRUTURA DO ROTEIRO (siga nesta ordem):
1. Gancho (0 a 3 s): afirmação absurda ou fala em segunda pessoa ("você..."), com uma imagem forte já no primeiro quadro. Nunca comece com "neste vídeo".
2. Contexto: ano, lugar, hora, quem, e um detalhe concreto.
3. Escalada: 2 a 4 degraus, cada um maior que o anterior, ligados por uma ponte curta e com uma piada visual.
4. Mudança de rumo: uma cena que começa com "Só que..." e revela o mecanismo, com uma comparação do dia a dia.
5. Reviravolta ou dilema, curta, no terço final.
6. Fecho (as 3 ou 4 últimas cenas): fecha a história retomando o gancho e termina com UMA ÚNICA pergunta para os comentários, na última cena. A pergunta tem de nascer da própria história e do dilema central dela, falar de uma coisa só e ser fácil de responder em uma frase: uma escolha entre duas opções ("você escolheria A ou B?"), "o que você faria no lugar dele?" ou "já passou por isso?". Nada de perguntar três coisas, de perguntar sobre um detalhe solto (como o personagem ser um pombo) nem de repetir uma pergunta feita antes. Nas últimas 4 cenas só pode existir um ponto de interrogação: o da pergunta final.
REGRAS: faça perguntas só quando forem essenciais (no máximo uma no começo e a pergunta final); o resto do roteiro afirma, conta e mostra. Cada frase vira uma imagem que se entende em 1 s sem som (senão, corte). Linguagem de conversa, frases curtas, sem apenas descrever a imagem. No máximo um número por frase, de preferência com uma comparação visual. Fato real só se você tiver certeza; o que é imaginado deve ser tratado como hipótese e a lenda dita como lenda. Sem violência explícita.

TRANSFORMAÇÕES: quando alguém vira outra coisa (humano vira pombo, cachorro etc.), troque o personagem 1 na cena em que a transformação acontece, e diga na fala (ex.: "virou um pombo"). Quando voltar a ser humano, troque de novo o personagem 1 para o humano na cena em que ele volta. O estúdio cobre a troca com uma fumaça sozinho; não escreva a fumaça no roteiro.

TAMANHO: se o personagem encolhe ou cresce, diga isso na fala com estas palavras: "ficou do tamanho de uma formiga" (ou "encolheu"), "virou gigante" (ou "cresceu") e "voltou ao tamanho normal". O estúdio muda o tamanho e a câmera sozinho e mantém o tamanho nas cenas seguintes até a fala dizer que voltou ao normal.

CONTINUIDADE (muito importante): o vídeo é UMA história contada em ordem, não uma lista de curiosidades. Antes das cenas, escreva uma linha começando por "SINOPSE:" com a história inteira em até 3 frases (quem é o personagem, onde está, o que ele quer, o que dá errado, como termina). Depois siga a sinopse. Cada cena deve continuar a anterior: a fala começa onde a anterior terminou (use "então", "mas", "aí", "por isso") e nunca introduz algo sem ligação. Frases longas podem ser partidas em várias cenas seguidas. O personagem principal é o mesmo do começo ao fim, a não ser que a história o transforme em outro (por exemplo, em um pombo: nesse caso troque o personagem a partir da cena da transformação); o pombo é um personagem animal e não faz gestos, mas pode voar (movimento "voa", bate as asas) e os bichos andam e correm de verdade com o movimento "andar" ou "correr"; só troque o cenário quando o lugar mudar na história; use o segundo personagem somente quando ele fala ou age naquela cena.

ELENCO (CICLISTA: se a história tem ciclista ou bicicleta, use o personagem "bicicleta", que já mostra a pessoa pedalando com a bicicleta). escolha os personagens que combinam com o tema e o lugar da história, do cotidiano ou da fantasia: pessoas de várias profissões, idades e jeitos (bebê, criança, mulher, idoso, caixa de mercado, policial, açougueiro, cabeleireiro, médico, professor...) e bichos (cachorro, gato, vaca, boi, cavalo, porco), além de barcos e navios com tripulação (barco de pesca, veleiro, lancha, navio cargueiro, navio de cruzeiro, galeão pirata; use o cenário mar, praia ou porto), marinheiro, capitão, pescador, salva-vidas, e de veículos (motos, carros, ambulância, viatura, táxi, aviões, helicópteros, bicicleta) e personagens com objetos (motoqueiro, ciclista, soldado, cavaleiro, pirata, espadachim, policial, detetive, xerife, pistoleiro, banqueiro, tesoureiro, armeiro). Veículos passam pela tela sozinhos; use o campo movimento (andando, correndo, chegando...) para gente. Use os personagens de Roma (legionário, general, sábio, imperador, guerreiro, rei) só se o tema for Roma ou a Antiguidade. Escolha também o cenário que combina (rua, mercado, fazenda, casa, campo...). Varie bastante as expressões faciais: use a que combina com cada momento (apaixonado, nervoso, chocado, gargalhando, chorando, furioso, curioso, envergonhado, entediado...) e evite repetir a mesma expressão em cenas seguidas.

Divida em 42 a 48 cenas. Cada cena dura de 1,0 a 1,5 s e a soma deve ficar entre 58 e 62 s. Cada fala tem no máximo 5 palavras, e o roteiro inteiro tem de 170 a 185 palavras (60 s, de 58 a 62 s), porque a narração será em ritmo natural (cerca de 3 palavras por segundo, contando as pausas). Escreva frases completas que podem se estender por 2 ou 3 cenas seguidas, com vírgula, ponto ou interrogação onde a voz deve fazer pausa. Alterne cenas de ação com cenas de respiro (rosto, reação) para o ritmo não ficar atropelado, mas sempre com cada cena avançando a história.

Se a história tiver um momento em que o tempo para ou congela, marque as cenas desse momento com "sim" no campo "tempo parado": nelas tudo fica imóvel e o mundo e os outros personagens ficam em tons de cinza, e só o personagem principal mantém a cor. Quando o tempo volta, a cor volta. Em cenas com tempo parado, o personagem principal é o primeiro personagem e é ele quem age.

Depois da sinopse, responda SOMENTE com uma linha por cena, sem título e sem comentários, neste formato exato (campos separados por barra vertical; o segundo personagem, a placa, o tempo parado e o movimento podem ficar vazios):
duração | fala | cenário | personagem | segundo personagem | expressão | gesto | câmera | placa | tempo parado (sim ou vazio) | movimento | objeto

Valores permitidos:
cenário: ${Object.keys(MUNDOS).join(', ')}
personagem e segundo personagem (use a chave, que vem antes do parêntese): ${lstChars()}
expressão: ${Object.keys(ROSTOS).join(', ')}
gesto: ${Object.keys(POSES).join(', ')}
câmera: ${camCtx()}
movimento (opcional; vazio = sem movimento; veículos já passam pela tela sozinhos): ${Object.keys(MOVS).filter(Boolean).join(', ')}
objeto (opcional, último campo): UM objeto importante que aparece no chão da cena, em uma palavra (bola, bolo, mochila, livro, chave, presente, cadeira...). Sempre preencha quando a fala citar um objeto concreto (bola, celular, bolo...). Se o objeto não estiver na lista, escreva mesmo assim: o estúdio desenha. Objetos prontos: bola, basquete, balão, presente e mais de 100 em desenho (comida, ferramentas, móveis, bichos extras como macaco, leão, tubarão, dragão). Bola com fala de chute ou gol é chutada pela tela.
placa: texto curto em maiúsculas que aparece no cenário (ex.: "ROMA, 52 a.C."; nunca comece por "ANO" se não houver um ano depois), usado em poucas cenas.`;
// ===== Modo série =====
const serieLS = { g(k) { try {
        return localStorage.getItem(k);
    }
    catch (e) {
        return null;
    } }, s(k, v) { try {
        localStorage.setItem(k, v);
    }
    catch (e) { } } };
let SERIE = { on: false, nome: '', tema: '', eps: [], ep: 0, chars: '', cenario: '', resumos: [] };
try {
    const j = JSON.parse(serieLS.g('serie_v1') || 'null');
    if (j)
        SERIE = { ...SERIE, ...j };
}
catch (e) { }
const serieSalva = () => serieLS.s('serie_v1', JSON.stringify(SERIE));
const SERIE_FORMA = 'FORMATO DO EPISÓDIO (obrigatório): não é aventura. Cada episódio gira em torno de UMA situação do dia a dia que qualquer pessoa vive (trânsito, mensagem sem resposta, fila, crítica no trabalho, plano que deu errado). Ordem: 1) mostre a situação e o personagem principal em uma frase; 2) ele reage do jeito errado (irritado, ansioso, culpando alguém); 3) aparece a ideia do assunto, dita em uma frase simples, de preferência como pensamento do próprio personagem; 4) ele tenta de novo do jeito certo e a cena muda; 5) feche com UMA pergunta curta para os comentários, como "o que você faria?". Sem fuga, perseguição nem monstros. ';
const serieCtx = () => !SERIE.on ? '' : `\n\nMODO SÉRIE: esta é a série "${SERIE.nome || 'sem nome'}", episódio ${SERIE.ep + 1}. ` + (SERIE.tema ? `O assunto da série é: ${SERIE.tema}. Este episódio trata de UMA única ideia desse assunto${SERIE.eps && SERIE.eps[SERIE.ep] ? `: "${SERIE.eps[SERIE.ep]}"` : ''}. ${SERIE_FORMA} ` : '') + (SERIE.ep ? `Resumo do que já aconteceu: ${SERIE.resumos.slice(-4).join(' | ')}. Continue exatamente de onde a história parou, com os mesmos personagens principais (${SERIE.chars}) e o mesmo cenário (${SERIE.cenario}), e abra retomando o gancho do episódio anterior. ` : 'Este é o primeiro episódio: apresente os personagens principais e o cenário que vão se repetir nos próximos. ') + '' + (SERIE.tema ? 'Mostre de relance, na última cena, o personagem pronto para a próxima situação, mas sem pergunta extra além da final.' : 'Termine com um gancho de suspense para o próximo episódio, em vez de fechar a história de vez.');
const CAPACIDADES = () => `O QUE O ESTÚDIO SABE MOSTRAR (a história só pode depender de coisas assim; se precisar de outra coisa, conte com uma imagem simples desta lista):
- Lugares: ${Object.keys(MUNDOS).join(', ')} (frente_casa tem porta que abre).
- Gente e bichos são desenho 2D; objetos e cenário são 3D (carro, ônibus, moto, casa, árvore, banco, mesa, cama, caderno, cadeira...).
- Ações com objeto: tocar piano, usar computador, cozinhar, dormir, regar plantas, pintar, malhar, falar ao microfone.
- Tamanho: encolher até o tamanho de uma formiga, crescer até ficar gigante, voltar ao normal.
- VERSÕES DERIVADAS de qualquer personagem ou bicho, sempre como o PRÓPRIO desenho dele transformado: reflexo no ESPELHO (ele espelhado), SOMBRA (ele em silhueta escura, que se levanta do chão), CLONE ou gêmeo (cópia igual), ESTÁTUA (ele em cinza de pedra) e FANTASMA (ele esbranquiçado e flutuando).
- ÂNGULOS DOS VEÍCULOS: todo veículo (carro, ônibus, moto, bicicleta, avião, helicóptero, barco) aparece de lado, de frente ou de costas (vindo na direção da câmera ou indo embora); aviões e helicópteros podem cruzar o céu de lado ou vir/ir em direção à câmera.
- ANIMAÇÕES COM CENÁRIO: subir e descer ESCADA (degrau por degrau), ENTRAR e SAIR DO ELEVADOR (a porta abre e fecha), FOGUETE decolando, NAVE ESPACIAL e DISCO VOADOR; cenários no espaço: lua (gravidade baixa: o pulo vai muito alto), marte, espaco (sem gravidade: o personagem flutua) e sistema_solar (Sol e os oito planetas na ordem certa).
- FÍSICA REAL (gravidade, inércia, voo): objetos pequenos que "caem", "são derrubados" ou "despencam" caem com a gravidade e quicam; objetos grandes "desabam" tombando de verdade; o personagem pode "pular" (salto com gravidade); veículos de rua chegam frenando e arrancam acelerando; AVIÃO cruza o céu, decola e pousa; HELICÓPTERO paira e voa; AVES (pássaro, pombo) voam batendo as asas e planando, ou ficam paradas se a fala disser que "pousou", "cantou no galho", "dormia".
- MOVIMENTOS DO CORPO do personagem principal: sentar na CADEIRA e levantar dela, deitar no chão ou na CAMA, levantar da cama, VOAR (de lado pelo céu; com capa se a fala falar de super-herói) e NADAR (mar, praia, piscina). O ASTRONAUTA é um personagem pronto (traje, capacete e mochila) que flutua no espaço e pula na lua. Escreva o verbo na fala ("ele sentou na cadeira", "deitou na cama", "voou sobre a cidade", "nadou até a boia").
- Clima e efeitos: chuva, neve, vento, folhas, brasas, estrelas, vagalumes, poeira. Postura: em pé, sentado, deitado, dormindo.
EVITE o que o estúdio não sabe mostrar: reflexo na água, mudança de roupa, fogo ou explosão realista, multidões grandes, texto escrito dentro da cena, transformações complicadas.`;
const capCtx = () => '\n\n' + CAPACIDADES();
const notaCtx = () => window.NOTA_ROTEIRO ? `

ATENÇÃO: uma versão anterior deste roteiro foi recusada pelo coordenador de qualidade porque: ${window.NOTA_ROTEIRO}. Corrija isso e siga exatamente o que o usuário pediu no tema.` : '';
const PROMPT = (tema) => PROMPT_BASE(tema) + (SERIE.on && SERIE.tema ? '' : formatoCtx()) + serieCtx() + notaCtx() + capCtx() + (window.ESTILOS ? window.ESTILOS.roteiroCtx() : '');
const HISTORIA_SERIE = (tema) => `Você escreve episódios curtos de série em desenho animado vertical, em português do Brasil, que ensinam uma ideia do dia a dia. Escreva SÓ a narração de 60 segundos do episódio: "${tema}". Ainda não divida em cenas.

ESTRUTURA (obrigatória, nesta ordem):
1. Situação comum em uma ou duas frases: quem é o personagem, onde está, o que acontece com ele agora.
2. Reação errada: ele faz o que quase todo mundo faz (se irrita, se desespera, culpa alguém) e a coisa piora.
3. A ideia: em uma frase simples, como pensamento do personagem, sem citar autor nem usar palavra difícil.
4. Nova tentativa: ele aplica a ideia e o resultado muda de forma visível.
5. Fecho com UMA única pergunta para os comentários, curta, como "o que você faria?". Nenhuma outra pergunta.

Cada frase acontece por causa da anterior. Linguagem de conversa, frases curtas, imagens que se entendem sem som, sem violência, sem fuga nem perseguição. De 165 a 180 palavras.

Responda exatamente assim, sem mais nada:
SINOPSE: (3 frases)
NARRAÇÃO:
(o texto corrido)` + serieCtx();
const HISTORIA = (tema) => SERIE.on && SERIE.tema ? HISTORIA_SERIE(tema) : `Você é um contador de histórias de Shorts em desenho animado vertical, em português do Brasil. Escreva SÓ a história de 60 segundos sobre o tema: "${tema}". Ainda não divida em cenas.

REGRAS DE NEXO (todas obrigatórias):
1. Uma única situação, ligada diretamente ao tema, com um personagem principal que quer uma coisa concreta. Diga logo quem é, onde está e o que quer.
2. Cada frase acontece POR CAUSA da anterior (porque, então, mas, aí, por isso). Nada de fato solto, curiosidade ou personagem que apareça do nada.
3. Três degraus de problema, cada um maior que o anterior, depois uma virada clara e um fecho que retoma o começo.
4. O mesmo lugar e o mesmo personagem até a história explicar a mudança (se alguém virar outra coisa, a própria narração diz isso).
5. Linguagem de conversa, frases curtas, imagens que se entendem sem som, sem violência explícita, sem inventar fato real.
6. Termine com UMA única pergunta para os comentários, ligada ao dilema da própria história, fácil de responder em uma frase (escolher entre A e B, ou "o que você faria?"). Nenhuma outra pergunta no final.
7. De 170 a 185 palavras no total.

Teste antes de responder: releia frase por frase e pergunte "por que isso acontece agora?". Se a resposta não está na frase anterior, reescreva.

Responda exatamente assim, sem mais nada:
SINOPSE: (3 frases com a história inteira)
NARRAÇÃO:
(o texto corrido da história)` + formatoCtx() + serieCtx() + notaCtx() + capCtx() + (window.ESTILOS ? window.ESTILOS.roteiroCtx() : '');
function serieRegistra(novas) {
    if (!SERIE.on)
        return;
    const cont = (k) => { const c = {}; novas.forEach((x) => { if (x[k])
        c[x[k]] = (c[x[k]] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(e => e[0]); };
    const ps = [...new Set([...cont('p1').slice(0, 2), ...cont('p2').slice(0, 1)])];
    if (ps.length)
        SERIE.chars = ps.join(', ');
    const mu = cont('mundo');
    if (mu.length)
        SERIE.cenario = mu[0];
    SERIE.ep++;
    SERIE.resumos.push((($('#sinopse').textContent || '').trim() || ('episódio ' + SERIE.ep)).slice(0, 300));
    serieSalva();
    serieMostra();
    try {
        if (SERIE.eps && SERIE.eps[SERIE.ep])
            $('#tema').value = SERIE.eps[SERIE.ep];
    }
    catch (_) { }
}
function serieMostra() {
    const i = $('#serieInfo');
    if (!i)
        return;
    $('#serieOn').checked = SERIE.on;
    $('#serieNome').value = SERIE.nome;
    if ($('#serieTema'))
        $('#serieTema').value = SERIE.tema || '';
    i.textContent = SERIE.on ? (SERIE.ep ? `Série "${SERIE.nome || 'sem nome'}": ${SERIE.ep} episódio${SERIE.ep > 1 ? 's' : ''} feito${SERIE.ep > 1 ? 's' : ''}. Personagens: ${SERIE.chars}. Cenário: ${SERIE.cenario}. O próximo vídeo continua a história.` : 'Série ligada. O próximo vídeo será o episódio 1.') : 'Modo série desligado: cada vídeo é uma história nova.';
}
let gerando = false;
$('#gera').onclick = async () => {
    cancelaAuto();
    if (gerando || ocupado())
        return;
    const tema = $('#tema').value.trim();
    const m = $('#msgia');
    if (tema.length < 3) {
        m.textContent = 'Escreva o tema do vídeo.';
        m.className = 'erro';
        return;
    }
    let sample = await window.usaSample();
    if (!sample) {
        m.textContent = 'A criação automática só funciona com uma IA conectada (botão Conectar IA, no topo). Em outro aparelho, use a seção Usar o ChatGPT mais abaixo: copie o pedido, cole no ChatGPT e traga a resposta.';
        m.className = 'erro';
        return;
    }
    gerando = true;
    $('#gera').disabled = true;
    m.className = '';
    m.textContent = 'A IA está escrevendo as cenas...';
    try {
        let r, novas = [], narr = '', sinop = '';
        m.textContent = 'Etapa 1 de 2: IA está criando a história...';
        for (let t = 1; t <= 2; t++) {
            try {
                const h = await sample(HISTORIA(tema), { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'historia' });
                const tx = String(h.text || '');
                const ms = tx.match(/SINOPSE:\s*([\s\S]*?)(?=\n\s*NARRA)/i), mn = tx.match(/NARRA[ÇC][ÃA]O:\s*([\s\S]+)/i);
                if (mn) {
                    const nn = mn[1].replace(/[*_#>`]/g, '').trim();
                    if (nn.split(/\s+/).length >= 110) {
                        narr = nn;
                        sinop = ms ? ms[1].replace(/\s+/g, ' ').trim() : '';
                        break;
                    }
                }
            }
            catch (e) {
                if (e && (e.code === 'not_granted' || e.code === 'rate_limited'))
                    throw e;
            }
        }
        const extra = narr ? `\n\nNARRAÇÃO JÁ ESCRITA (obrigatória). A história já foi criada e revisada. Use EXATAMENTE este texto, na mesma ordem, sem acrescentar, trocar nem tirar palavras: divida-o em cenas seguidas (42 a 48, no máximo 5 palavras cada) e escolha, para cada cena, o cenário, o personagem, a expressão, o gesto, a câmera, o movimento e o objeto que combinam com o que a frase diz. Não invente falas novas.\nSINOPSE: ${sinop}\nNARRAÇÃO:\n${narr}` : '';
        m.textContent = narr ? 'Etapa 2 de 2: dividindo a história em cenas...' : 'A IA está escrevendo as cenas...';
        for (let t = 1; t <= 3; t++) {
            r = await sample(PROMPT(tema) + extra, { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'cenas', onText: ({ text }) => { const n = text.split('\n').filter((l) => l.includes('|')).length; m.textContent = `${narr ? 'Etapa 2 de 2: dividindo em cenas' : 'A IA está escrevendo as cenas'}${t > 1 ? ' (tentativa ' + t + ')' : ''}... ${n} até agora.`; } });
            novas = parseLinhas(r.text || '', true).novas;
            if (novas.length >= 20)
                break;
            console.warn('resposta curta', novas.length, (r.text || '').slice(0, 300));
        }
        const sm = (r.text || '').match(/SINOPSE:\s*(.+)/i);
        $('#sinopse').textContent = sinop || (sm ? sm[1].trim() : '');
        if (novas.length < 20) {
            m.textContent = `A resposta veio incompleta (${novas.length} cenas lidas, mesmo depois de 3 tentativas). Toque em Criar de novo.`;
            m.className = 'erro';
        }
        else {
            ajustaTempo(novas);
            if ($('#narrAuto').checked && !window.ESTILOS?.semVoz()) {
                piperAtivo = true;
                piperSig = '';
            }
            novaLista(novas);
            agendaPiperAuto();
            serieRegistra(novas);
            m.textContent = `${novas.length} cenas criadas. Veja a prévia, ajuste o que quiser e exporte. Confira os fatos antes de publicar.`;
            m.className = 'ok';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    catch (e) {
        const c = e && e.code;
        m.textContent = c === 'not_granted' ? 'Você não permitiu que a página use a IA.' : c === 'rate_limited' ? 'Muitos pedidos seguidos. Espere um pouco e tente de novo.' : 'Não foi possível gerar agora (' + (c || e.message || 'erro') + ').';
        m.className = 'erro';
    }
    gerando = false;
    $('#gera').disabled = false;
};
// pedir mudança em linguagem natural
const linhasAtuais = () => lista.map(c => [(+c.dur).toFixed(1), c.fala, c.mundo, c.p1, c.p2, c.rosto, c.pose, c.camera, c.placa, c.parado ? 'sim' : '', c.mov || '', c.obj || ''].join(' | ')).join('\n');
let anterior = null;
$('#muda').onclick = async () => {
    cancelaAuto();
    if (gerando || ocupado())
        return;
    const ins = $('#pedido').value.trim(), m = $('#msgmuda');
    if (ins.length < 3) {
        m.textContent = 'Escreva o que quer mudar.';
        m.className = 'peq erro';
        return;
    }
    let sample = await window.usaSample();
    if (!sample) {
        m.textContent = 'Isso só funciona com uma IA conectada (botão Conectar IA, no topo).';
        m.className = 'peq erro';
        return;
    }
    gerando = true;
    $('#muda').disabled = true;
    m.className = 'peq';
    m.textContent = 'A IA está aplicando a mudança...';
    const P = `Você edita o roteiro de um Short em desenho animado vertical de 60 segundos, em português do Brasil. Abaixo está o roteiro atual, uma cena por linha, no formato:
duração | fala | cenário | personagem | segundo personagem | expressão | gesto | câmera | placa | tempo parado (sim ou vazio) | movimento | objeto

Valores permitidos:
cenário: ${Object.keys(MUNDOS).join(', ')}
personagem e segundo personagem (use a chave, que vem antes do parêntese): ${lstChars()}
expressão: ${Object.keys(ROSTOS).join(', ')}
gesto: ${Object.keys(POSES).join(', ')}
câmera: ${camCtx()}
movimento (opcional; vazio = sem movimento; veículos já passam pela tela sozinhos): ${Object.keys(MOVS).filter(Boolean).join(', ')}
objeto (opcional, último campo): UM objeto importante que aparece no chão da cena, em uma palavra (bola, bolo, mochila, livro, chave, presente, cadeira...). Sempre preencha quando a fala citar um objeto concreto (bola, celular, bolo...). Se o objeto não estiver na lista, escreva mesmo assim: o estúdio desenha. Objetos prontos: bola, basquete, balão, presente e mais de 100 em desenho (comida, ferramentas, móveis, bichos extras como macaco, leão, tubarão, dragão). Bola com fala de chute ou gol é chutada pela tela.
Cenas com "sim" no campo "tempo parado" mostram o tempo parado: tudo imóvel e o mundo em cinza, só o primeiro personagem colorido.

ROTEIRO ATUAL:
${linhasAtuais()}

MUDANÇA PEDIDA PELO USUÁRIO: "${ins}"

Aplique a mudança e mantenha todo o resto como está. Continue sendo uma história contínua e coerente. Cada cena dura de 1,0 a 1,5 s e a soma deve ficar entre 58 e 62 s. Fala com no máximo 5 palavras por cena e narração total de 170 a 185 palavras, com pontuação onde a voz deve pausar. Responda SOMENTE com as linhas de TODAS as cenas no mesmo formato, sem comentários.`;
    try {
        const r = await sample(P, { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'ajuste' });
        const { novas } = parseLinhas(r.text || '', true);
        if (novas.length < 20) {
            m.textContent = 'A resposta veio incompleta. Tente de novo, com o pedido mais claro.';
            m.className = 'peq erro';
        }
        else {
            anterior = lista;
            ajustaTempo(novas);
            if ($('#narrAuto').checked && !window.ESTILOS?.semVoz()) {
                piperAtivo = true;
                piperSig = '';
            }
            novaLista(novas);
            agendaPiperAuto();
            $('#desfaz').hidden = false;
            m.textContent = 'Mudança aplicada. Veja a prévia. Se não gostou, toque em Desfazer.';
            m.className = 'peq ok';
        }
    }
    catch (e) {
        const c = e && e.code;
        m.textContent = c === 'not_granted' ? 'Você não permitiu que a página use a IA.' : c === 'rate_limited' ? 'Muitos pedidos seguidos. Espere um pouco.' : 'Não foi possível agora (' + (c || e.message || 'erro') + ').';
        m.className = 'peq erro';
    }
    gerando = false;
    $('#muda').disabled = false;
};
$('#desfaz').onclick = () => { if (!anterior)
    return; anterior = anterior; novaLista(anterior); anterior = null; $('#desfaz').hidden = true; $('#msgmuda').textContent = 'Mudança desfeita.'; $('#msgmuda').className = 'peq'; };
$('#ajuda').textContent = 'duração | fala | cenário | personagem | segundo personagem | expressão | gesto | câmera | placa\n1.3 | Você é legionário. | dia | legionario | | surpresa | repouso | perto |';
$('#chaves').textContent = `Cenários: ${Object.keys(MUNDOS).join(', ')}. Personagens: ${Object.keys(CHARS).join(', ')}. Expressões: ${Object.keys(ROSTOS).join(', ')}. Gestos: ${Object.keys(POSES).join(', ')}. Câmeras: ${Object.keys(CAMS).join(', ')}.`;
$('#copia').onclick = async () => { const t = lista.map(c => [(+c.dur).toFixed(1), c.fala, c.mundo, c.p1, c.p2, c.rosto, c.pose, c.camera, c.placa, c.parado ? 'sim' : '', c.mov || '', c.obj || ''].join(' | ')).join('\n'); $('#cola').value = t; try {
    await navigator.clipboard.writeText(t);
    $('#erroc').textContent = 'Roteiro copiado e colocado na caixa.';
}
catch (e) {
    $('#erroc').textContent = 'Roteiro colocado na caixa; copie de lá.';
} };
// reprodução em tempo real
function loop(ts) { if (!tocando)
    return; const f = Math.floor((audio ? audio.currentTime * 1000 : ts - t0) / 1000 * 30); if (f >= QUADROS || (audio && audio.ended)) {
    tocando = false;
    if (audio)
        audio.pause();
    $('#play').textContent = 'Reproduzir';
    mostra(QUADROS - 1);
    return;
} mostra(f); requestAnimationFrame(loop); }
const para = () => { tocando = false; if (audio)
    audio.pause(); $('#play').textContent = 'Reproduzir'; };
$('#play').onclick = () => {
    if (narrPend()) {
        $('#msgprev').textContent = 'A narração é gerada primeiro. O vídeo vem depois, quando ela ficar pronta.';
        return;
    }
    if (ocupado() || sujo)
        return;
    cancelaAuto();
    if (tocando) {
        para();
        return;
    }
    const ini = atualQ >= QUADROS - 2 ? 0 : atualQ;
    t0 = performance.now() - ini / 30 * 1000;
    tocando = true;
    $('#play').textContent = 'Pausar';
    if (audio) {
        audio.currentTime = ini / 30;
        audio.play().catch(() => { });
    }
    requestAnimationFrame(loop);
};
$('#seek').oninput = (e) => { para(); mostra(+e.target.value); };
// narração: anexar áudio e sincronizar cenas
const dorme = (ms) => new Promise(r => setTimeout(r, ms));
function analisa(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, h = Math.round(sr * .02), n = Math.floor(d.length / h), r = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        let s = 0;
        for (let k = 0; k < h; k++) {
            const v = d[i * h + k];
            s += v * v;
        }
        r[i] = Math.sqrt(s / h);
    }
    const ord = [...r].sort((a, b) => a - b), p95 = ord[Math.floor(n * .95)] || .1, lim = Math.max(.004, p95 * .08);
    let a = 0;
    while (a < n && r[a] < lim)
        a++;
    let z = n - 1;
    while (z > a && r[z] < lim)
        z--;
    const ps = [];
    let ini = -1;
    for (let i = a; i <= z; i++) {
        if (r[i] < lim) {
            if (ini < 0)
                ini = i;
        }
        else if (ini >= 0) {
            if ((i - ini) * .02 >= .2)
                ps.push((ini + i) / 2 * .02);
            ini = -1;
        }
    }
    falaIni = a * .02;
    falaFim = (z + 1) * .02;
    pausas = ps;
}
function sinc() {
    if (!audBuf || !lista.length)
        return;
    const D = audBuf.duration, w = lista.map(c => Math.max(1, (c.fala.trim() ? c.fala.trim().split(/\s+/).length : 0) + .6)), T = w.reduce((s, x) => s + x, 0), a = falaIni, L = Math.max(1, falaFim - falaIni);
    const b = [0];
    let cum = 0;
    for (let i = 0; i < lista.length - 1; i++) {
        cum += w[i];
        let t = a + L * cum / T;
        let melhor = null, dm = .45;
        for (const p of pausas) {
            const dd = Math.abs(p - t);
            if (dd < dm) {
                dm = dd;
                melhor = p;
            }
        }
        if (melhor !== null && melhor - b[b.length - 1] >= .5)
            t = melhor;
        b.push(t);
    }
    b.push(D);
    for (let i = 1; i < b.length; i++) {
        if (b[i] - b[i - 1] < .5)
            b[i] = b[i - 1] + .5;
    }
    const fim = b[b.length - 1];
    if (fim > D + .01) {
        const k = D / fim;
        for (let i = 0; i < b.length; i++)
            b[i] *= k;
    }
    const fr = b.map(t => Math.round(t * 30));
    lista.forEach((c, i) => { if (c.durRot == null)
        c.durRot = c.dur; c.dur = Math.max(.4, (fr[i + 1] - fr[i]) / 30); c.livre = true; });
}
function novaLista(l) { espelhoT = Date.now(); lista = l; atual = 0; if (audBuf && !piperAtivo)
    sinc(); lista_html(); atualiza(); }
$('#arqaudio').onchange = async (e) => {
    const f = e.target.files && e.target.files[0], m = $('#msgaud');
    if (!f)
        return;
    m.className = 'peq';
    m.textContent = 'Lendo o áudio...';
    try {
        const ab = await f.arrayBuffer();
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const buf = await ctx.decodeAudioData(ab);
        try {
            ctx.close();
        }
        catch (_) { }
        audBuf = buf;
        piperAtivo = false;
        analisa(buf);
        sinc();
        lista_html();
        atualiza();
        $('#semaud').hidden = false;
        const D = buf.duration;
        m.textContent = `Áudio de ${D.toFixed(1).replace('.', ',')} s anexado. As cenas e as legendas foram ajustadas à fala (${pausas.length} pausas encontradas).` + (D < 55 || D > 65 ? ' Atenção: a meta é 58 a 62 s.' : '');
        m.className = 'peq ok';
    }
    catch (err) {
        audBuf = null;
        audio = null;
        m.textContent = 'Não consegui ler este áudio. Use MP3, M4A ou WAV.';
        m.className = 'peq erro';
    }
};
let piperMod = null, kokoroMod = null, piperOcupado = false, piperAtivo = false, piperSig = '', piperT = null;
const sigFalas = () => lista.map(c => c.fala.trim() + '|' + c.rosto).join('¶');
function agendaPiperAuto() { if (!piperAtivo || sigFalas() === piperSig)
    return; clearTimeout(piperT); piperT = setTimeout(() => { if (piperOcupado || (exportando && !autoExp) || gerando) {
    agendaPiperAuto();
    return;
} geraPiper(true); }, 300); }
async function geraPiper(auto) {
    cancelaAuto();
    if (piperOcupado || ocupado() || gerando)
        return;
    const m = $('#msgaud'), b = $('#piper');
    const falas = lista.map(c => c.fala.trim()).filter(Boolean);
    if (!falas.length) {
        m.textContent = 'Não há falas para narrar. Crie as cenas primeiro.';
        m.className = 'peq erro';
        return;
    }
    piperOcupado = true;
    b.disabled = true;
    para();
    m.className = 'peq';
    $('#msgprev').textContent = 'Etapa 1: gerando a narração. O vídeo e a prévia vêm depois, em cima dela.';
    try {
        const vozSel = $('#vozModelo').value, ehKokoro = vozSel.startsWith('kokoro') || vozSel === 'antonio';
        const motor = ehKokoro ? (kokoroMod || (kokoroMod = await import('./voz/kokoro.js'))) : (piperMod || (piperMod = await import('./piper/piper-tts.js')));
        await motor.carrega((t) => { m.textContent = t; }, vozSel);
        lista.forEach(c => { if (c.durRot == null)
            c.durRot = Math.min(1.5, Math.max(1, +c.dur || 1.2)); });
        const sig0 = sigFalas();
        const roda = (rt, vel) => motor.narraRoteiro(lista.map(c => ({ fala: c.fala, dur: c.durRot, rosto: c.rosto })), { voz: vozSel, grave: +$('#vozTom').value, ritmo: rt, vel, expressiva: $('#vozEmo').checked }, (t) => { m.textContent = t; });
        const rt0 = +$('#vozRitmo').value;
        let r = await roda(rt0), ajuste = '';
        if (ehKokoro && r.total > 62.2) {
            const v = Math.min(1.06, r.total / 61.5);
            m.textContent = 'A narração passou de 62 s: refazendo só um pouco mais rápida para caber...';
            const r2 = await roda(rt0, v);
            if (r2.total < r.total) {
                r = r2;
                ajuste = ` A voz foi acelerada ${Math.round((v - 1) * 100)}% para o vídeo caber em 60 s.`;
            }
        }
        if (!ehKokoro && r.total > 62.2) {
            const rt1 = Math.max(rt0 * .85, rt0 * 61.5 / r.total);
            if (rt1 < rt0 - .02) {
                m.textContent = 'A narração passou de 62 s: refazendo um pouco mais rápida para caber...';
                const r2 = await roda(rt1);
                if (r2.total < r.total) {
                    r = r2;
                    ajuste = ` Ritmo ajustado sozinho de ${rt0.toFixed(2)} para ${rt1.toFixed(2)} para caber em 60 s.`;
                }
            }
        }
        else if (false) {
            const rt1 = Math.min(rt0 * 1.25, rt0 * 59.5 / r.total);
            if (rt1 > rt0 + .02) {
                m.textContent = 'A narração ficou curta: refazendo um pouco mais devagar para chegar a 60 s...';
                const r2 = await roda(rt1);
                if (r2.total > r.total && r2.total < 63) {
                    r = r2;
                    ajuste = ' A voz foi refeita um pouco mais devagar para o vídeo chegar perto de 60 s.';
                }
            }
        }
        if (sigFalas() !== sig0 || r.durs.length !== lista.length) {
            piperAtivo = true;
            piperSig = sig0;
            piperOcupado = false;
            b.disabled = false;
            agendaPiperAuto();
            return;
        }
        lista.forEach((c, i) => { c.dur = r.durs[i]; c.livre = true; });
        piperAtivo = true;
        piperSig = sig0;
        const ab = new OfflineAudioContext(1, 1, r.sampleRate).createBuffer(1, r.samples.length, r.sampleRate);
        ab.copyToChannel(r.samples, 0);
        audBuf = ab;
        lista_html();
        atualiza();
        $('#semaud').hidden = false;
        m.textContent = `Narração Piper criada sobre o roteiro: ${falas.length} falas, cada uma na sua cena, com o vídeo mantido em ${(QUADROS / 30).toFixed(1).replace('.', ',')} s.` + (r.rapidas ? ` ${r.rapidas} fala${r.rapidas > 1 ? 's' : ''} em ritmo mais rápido para caber.` : '') + (r.cortadas ? ` ${r.cortadas} fala${r.cortadas > 1 ? 's' : ''} longa${r.cortadas > 1 ? 's' : ''} demais para a cena: encurte o texto.` : '');
        m.textContent = `Narração pronta (${ehKokoro ? 'Kokoro' : 'Piper'}): ${r.palavras} palavras, vídeo com ${r.total.toFixed(1).replace('.', ',')} s. A fala segue o ritmo natural e as pausas da pontuação do roteiro.` + (r.total > 62 ? ' Passou de 62 s: toque em Aplicar mudança para a IA encurtar o roteiro para caber em 60 s.' : r.total < 56 ? ' Ficou abaixo de 58 s.' : '');
        if (r.total > 62)
            $('#pedido').value = `Encurte as falas para a narração caber em 60 s em ritmo natural, com no máximo ${Math.round(r.palavras * 60 / r.total)} palavras no total, mantendo a história e frases completas com pontuação.`;
        if (ajuste)
            m.textContent += ajuste;
        m.className = 'peq ok';
    }
    catch (err) {
        console.error(err);
        piperAtivo = false;
        m.textContent = 'Não consegui gerar a narração: ' + (err && err.message || err);
        m.className = 'peq erro';
    }
    piperOcupado = false;
    b.disabled = false;
}
$('#piper').onclick = () => geraPiper(false);
$('#vozModelo').onchange = $('#vozTom').onchange = $('#vozRitmo').onchange = $('#vozEmo').onchange = () => { if (piperAtivo) {
    piperSig = '';
    agendaPiperAuto();
} };
$('#semaud').onclick = () => { para(); audBuf = null; piperAtivo = false; lista.forEach(c => { if (c.durRot != null) {
    c.dur = c.durRot;
    c.durRot = null;
} c.livre = false; }); $('#arqaudio').value = ''; $('#semaud').hidden = true; $('#msgaud').textContent = 'Áudio removido. As cenas voltaram a durar de 1 a 1,5 s.'; $('#msgaud').className = 'peq'; atualiza(); };
async function codificaAudio(mux, onErr) {
    const sr = SR, total = trilhaMono.length, ch = [trilhaMono, trilhaMono], ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: onErr });
    ae.configure({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 });
    for (let i = 0; i < total; i += 4096) {
        const n = Math.min(4096, total - i), d = new Float32Array(n * 2);
        d.set(ch[0].subarray(i, i + n), 0);
        d.set(ch[1].subarray(i, i + n), n);
        ae.encode(new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / sr * 1e6), data: d }));
        if (ae.encodeQueueSize > 30)
            await dorme(10);
    }
    await ae.flush();
    ae.close();
}
let sujo = true;
async function refazTrilha() {
    if (narrPend())
        return;
    const seq = ++trilhaSeq, usa = audBuf || $('#chkmus').checked || $('#chkefx').checked, mp = $('#msgprev');
    if (!usa) {
        trilhaMono = null;
        if (audio) {
            audio.pause();
            URL.revokeObjectURL(audio.src);
            audio = null;
        }
        sujo = false;
        $('#play').disabled = false;
        mp.textContent = '';
        return;
    }
    let m = null;
    try {
        m = await montaTrilha({ dur: QUADROS / 30, cenas: CENAS, N, voz: audBuf, musica: $('#chkmus').checked, efeitos: $('#chkefx').checked });
    }
    catch (e) {
        console.error(e);
    }
    if (seq !== trilhaSeq)
        return;
    trilhaMono = m;
    if (audio) {
        audio.pause();
        URL.revokeObjectURL(audio.src);
        audio = null;
    }
    if (m) {
        const a = new Audio(URL.createObjectURL(paraWav(m)));
        a.preload = 'auto';
        await new Promise(r => { a.oncanplaythrough = r; a.onerror = r; setTimeout(r, 4000); });
        if (seq !== trilhaSeq)
            return;
        audio = a;
    }
    sujo = false;
    $('#play').disabled = false;
    mp.textContent = m ? ('Prévia pronta, com ' + [audBuf ? 'narração' : '', $('#chkmus').checked ? 'música' : '', $('#chkefx').checked ? 'efeitos sonoros' : ''].filter(Boolean).join(', ') + '. Toque em Reproduzir para ouvir e ver o vídeo como vai ficar; só falta exportar.') : 'Não foi possível preparar o áudio da prévia.';
}
function agendaTrilha() {
    sujo = true;
    clearTimeout(trilhaT);
    para();
    if (audio) {
        audio.pause();
        try {
            URL.revokeObjectURL(audio.src);
        }
        catch (e) { }
        audio = null;
    }
    const mp = $('#msgprev');
    if (mp)
        mp.textContent = narrPend() ? 'Etapa 1: gerando a narração. O vídeo e a prévia vêm depois, em cima dela.' : 'Preparando o áudio da prévia (narração, música e efeitos)...';
    $('#play').disabled = true;
    if (exportando)
        return;
    trilhaT = setTimeout(refazTrilha, 300);
}
const TEMAS = { "Dia a dia": ["Um dia na vida de uma caixa de mercado", "O cabeleireiro que errou o corte do cliente famoso", "O segurança do shopping que nunca dorme", "Você descobre que o seu vizinho é o pior ladrão do bairro", "A fila do banco que durou um ano inteiro", "O açougueiro e o cliente que nunca se decide"], "Animais": ["O cachorro que fingiu ser policial", "O gato que decidiu administrar a casa", "A vaca que fugiu da fazenda para ver a cidade", "O boi que queria ser campeão de corrida", "O cavalo que virou entregador de pizza", "O porco que descobriu o segredo da fazenda"], "Humor e absurdo": ["E se você acordasse do tamanho de uma formiga?", "E se o seu celular tivesse vida própria?", "E se todo mundo falasse a verdade por um dia?", "Você só pode falar uma palavra por dia", "E se o dinheiro crescesse em árvore?", "O dia em que o tempo parou no supermercado"], "História": ["E se você fosse um legionário romano?", "O dia em que um general romano ficou sem pão", "O imperador que tinha medo de galinha", "Como o povo antigo contava o tempo sem relógio", "O guerreiro que nunca perdeu uma luta... até hoje", "O dia em que o rei perdeu a coroa"], "Ação e velocidade": ["A perseguição de moto pela cidade inteira", "O piloto de helicóptero que perdeu o mapa", "O carro que não parava de acelerar", "O avião que pousou no lugar errado", "A corrida entre um ciclista e um carro", "O motoqueiro que entregou a encomenda mais rápida do mundo"], "Mistério e curiosidade": ["Quem deixou a luz acesa na casa abandonada?", "O mistério do baú que apareceu na praça", "Por que o poste da esquina pisca toda noite?", "O que o cachorro viu na floresta?", "A carta que chegou 50 anos atrasada", "O segredo da casa número treze"], "Dinheiro e trabalho": ["Você achou uma mala cheia de dinheiro", "O primeiro dia do policial novo", "A ambulância que chegou antes da chamada", "O banco que pagou em moedas de ouro", "O guarda de trânsito e o cone sumido", "Como ganhar uma moeda e perder a conta"] };
// nomes limpos: sem "Cartoon 2D:", "Animação 4D ...:", "Minissérie ...:" na frente
const limpaTema = (t) => String(t).replace(/^(anima[cç][aã]o|cartoon|miniss[eé]rie|desenho)[^:]{0,50}:\s*/i, '').replace(/\s*\((2d|3d|4d)\)/ig, '').replace(/\b(2d|3d|4d)\b\s*/ig, '').trim().replace(/^./, ch => ch.toUpperCase());
function mostraTemas(cat) {
    $('#listaTemas').innerHTML = '';
    (TEMAS[cat] || []).forEach((t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = limpaTema(t); b.onclick = () => { $('#tema').value = limpaTema(t); $('#msgia').textContent = 'Tema escolhido. Toque em Criar vídeo.'; $('#msgia').className = 'peq ok'; window.scrollTo({ top: 0, behavior: 'smooth' }); }; $('#listaTemas').appendChild(b); });
    [...$('#catTemas').children].forEach(x => x.classList.toggle('on', x.dataset.c === cat));
}
// formatos de vídeo prontos: mudam a estrutura que a IA segue ao escrever a história e as cenas
const FORMATOS = {
    virada: ['História com virada', 'Gancho forte, contexto rápido, a situação piora em degraus e, perto do fim, uma virada que surpreende e muda o sentido da história.'],
    paradoxo: ['Você dentro da situação (paradoxo)', 'Narrado em segunda pessoa ("você"). O espectador vive um dilema sem saída boa: cada escolha leva a um problema novo, até o paradoxo ficar claro no fim.'],
    curiosidade: ['Curiosidade curta', 'Um fato curioso e verdadeiro contado como história de um personagem: gancho em forma de pergunta, três passos de explicação com imagens do dia a dia e a revelação no fim.'],
    desafio: ['Desafio com o público', 'Começa desafiando o espectador ("você consegue descobrir...?"), mostra a situação com pistas, dá alguns segundos para pensar e só revela a resposta no fim, pedindo o palpite nos comentários.'],
    ese: ['E se...?', 'Uma hipótese absurda ("e se...?") levada a sério: as consequências crescem em escalada lógica até um desfecho inesperado.'],
    diax: ['Transformação em dias (DIA X)', 'A evolução de um personagem em marcos de tempo: DIA 1, DIA 7, DIA 30... Use o campo placa com "DIA 1", "DIA 7" etc. nas cenas em que o tempo pula, e mostre a mudança de forma bem visível.'],
    subestimado: ['Subestimado que humilha (estilo PowerFit / Mestre)', 'Um personagem é subestimado e zombado por todos; na hora H ele mostra uma habilidade surpreendente e deixa quem riu de queixo caído, sem violência.'],
    truque: ['Truque genial vs método óbvio (estilo Especialista)', 'Primeiro alguém faz do jeito óbvio e sofre; depois um especialista mostra um truque genial e simples; as duas formas lado a lado e o resultado no fim.']
};
let formatoAtual = (() => { try {
    return localStorage.getItem('ssc_formato') || 'virada';
}
catch (e) {
    return 'virada';
} })();
if (!FORMATOS[formatoAtual])
    formatoAtual = 'virada';
const formatoCtx = () => `\n\nFORMATO DO VÍDEO (obrigatório): "${FORMATOS[formatoAtual][0].replace(/\s*\(estilo[^)]*\)/, '')}". ${FORMATOS[formatoAtual][1]}`;
function mostraFormatos() {
    const D = $('#formatos');
    D.innerHTML = '';
    Object.entries(FORMATOS).forEach(([k, [n]]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = n;
        b.className = k === formatoAtual ? 'on' : '';
        b.onclick = () => { formatoAtual = k; try {
            localStorage.setItem('ssc_formato', k);
        }
        catch (e) { } mostraFormatos(); };
        D.appendChild(b);
    });
    $('#formatoDesc').textContent = FORMATOS[formatoAtual][1];
}
mostraFormatos();
// estilo visual do vídeo: escolhido antes de gerar; muda roteiro, legenda, câmera, transição, luz, personagens, acabamento e música
// ===== ESTILO DO VÍDEO: cartões com 4 exemplos animados por estilo (abas: todos, histórias, explicativos, meus estilos) =====
// Exemplos dos estilos do estúdio: vídeos curtos prontos em exemplos/ (gerados pelo próprio motor: testes/gera-exemplos.cjs).
// Estilos aprendidos: 4 capas guardadas na ficha; ao tocar, a animação é desenhada na hora pelo motor.
const EX_CENA = (fala, mundo, extra = {}) => ({ dur: 3, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'longe', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] }, ...extra });
const EX_IT = (...n) => ({ postura: 'em_pe', itens: n.map(nome => ({ nome, tamanho: 0, onde: 'lado', qtd: 1 })) });
const EXEMPLOS_CENAS = {
    historias: [EX_CENA('Todo mundo da cidade aplaudiu', 'cidade', { rosto: 'contente', pose: 'aberto' }), EX_CENA('Ele abriu a porta de casa', 'frente_casa', { camera: 'perto' }), EX_CENA('Ela sentou na cadeira e pensou', 'interior', { p1: 'mulher', rosto: 'pensativo', camera: 'lado' }), EX_CENA('Ele pulou de alegria no parque', 'parque', { rosto: 'euforia', camera: 'longe' })],
    pixel: [EX_CENA('COMO FUNCIONA UM TRATOR?', 'campo', { vis: EX_IT('trator') }), EX_CENA('O COFRE TEM 3 TRAVAS', 'banco', { vis: EX_IT('cofre') }), EX_CENA('A CADEIRA AGUENTA 100 KG', 'interior', { vis: EX_IT('cadeira') }), EX_CENA('O POSTE ACENDE SOZINHO', 'rua', { vis: EX_IT('poste') })],
    mapa: [EX_CENA('Em 1500 Portugal olha o mar', 'dia', { placa: 'Portugal · 1500' }), EX_CENA('São 7 mil quilômetros até o Brasil', 'dia', { placa: 'Portugal > Brasil' }), EX_CENA('Roma domina a Itália', 'dia', { placa: 'Itália · 27 a.C.' }), EX_CENA('O Japão fica a 18 mil km', 'dia', { placa: 'Brasil > Japão' })]
};
const exCenas = (base) => EXEMPLOS_CENAS[base] || EXEMPLOS_CENAS.historias;
let abaEstilo = 'todos', EX_ROT = {}, vivoTok = 0;
fetch('exemplos/exemplos.json').then(r => r.ok ? r.json() : {}).then(j => { EX_ROT = j || {}; mostraEstilos(); }).catch(() => { });
// desenha cenas de exemplo com um estilo sem estragar o projeto aberto: troca o estilo e as cenas só durante o desenho e devolve tudo no fim
function comEstiloTemporario(id, fn) { const salvoE = window.ESTILO_ID; try {
    if (typeof para === 'function')
        para();
}
catch (e) { } window.ESTILO_ID = id; try {
    fn();
}
finally {
    window.ESTILO_ID = salvoE;
    monta(lista);
    try {
        mostra(Math.min(QUADROS - 1, +$('#seek').value || 0));
    }
    catch (e) { }
} }
async function capasDoEstilo(id) {
    const E = window.ESTILOS, f = E.ficha(id), cenas = exCenas(f ? f.base : 'historias'), c = document.createElement('canvas');
    c.width = 135;
    c.height = 240;
    const x = c.getContext('2d'), r = [];
    for (const cena of cenas) {
        comEstiloTemporario(id, () => { monta([JSON.parse(JSON.stringify(cena))]); desenha(45); x.drawImage(out, 0, 0, 135, 240); });
        r.push(c.toDataURL('image/jpeg', .72));
        await dorme(0);
    }
    return r;
}
function tocaVivo(id, k, cv, bt) {
    const tok = ++vivoTok, f0 = window.ESTILOS.ficha(id), cena = exCenas(f0 ? f0.base : 'historias')[k], x = cv.getContext('2d');
    let f = 0;
    bt.classList.add('tocando');
    const passo = () => { if (tok !== vivoTok || f >= 90) {
        bt.classList.remove('tocando');
        return;
    } comEstiloTemporario(id, () => { monta([JSON.parse(JSON.stringify(cena))]); desenha(f); x.drawImage(out, 0, 0, cv.width, cv.height); }); f += 2; requestAnimationFrame(passo); };
    passo();
}
function cartaoEstilo(e, at) {
    const E = window.ESTILOS, ficha = E.ficha(e.id), d = document.createElement('div');
    d.className = 'estcard' + (e.id === at ? ' on' : '');
    d.dataset.id = e.id;
    d.setAttribute('role', 'button');
    d.tabIndex = 0;
    const rot = (EX_ROT[e.id] || ['Exemplo 1', 'Exemplo 2', 'Exemplo 3', 'Exemplo 4']);
    const ex = ficha ? (ficha.capas || []).map((_, k) => `<button type="button" class="exb" data-viv="${k}" aria-label="Ver exemplo ${k + 1}"><canvas width="135" height="240"></canvas><b>▶</b><i>${esc(['Cena 1', 'Cena 2', 'Cena 3', 'Cena 4'][k])}</i></button>`).join('')
        : [1, 2, 3, 4].map(k => `<button type="button" class="exb" aria-label="Ver exemplo: ${esc(rot[k - 1] || '')}"><video muted loop playsinline preload="none" poster="exemplos/${e.id}-${k}.jpg" src="exemplos/${e.id}-${k}.mp4"></video><b>▶</b><i>${esc(rot[k - 1] || '')}</i></button>`).join('');
    d.innerHTML = `<h4>${esc(e.nome)}${e.id === at ? '<span>ESCOLHIDO</span>' : ''}</h4><p class="peq">${esc(e.desc || '')}</p><div class="exgrid">${ex}</div>` + (ficha ? `<div class="linha2"><button type="button" data-guia>Ver o guia</button><button type="button" data-apaga class="perigo">Apagar</button></div><details hidden><summary>Guia do estilo</summary><pre>${esc(ficha.guia || '(sem guia)')}</pre></details>` : '');
    if (ficha)
        d.querySelectorAll('canvas').forEach((cv, k) => { const im = new Image(); im.onload = () => cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); im.src = ficha.capas[k]; });
    return d;
}
// estilos do motor novo (React, pasta novo/): cada um tem 4 miniaturas e um botão que abre o motor novo já com o estilo escolhido
let NOVOS = null;
function mostraNovos(D, anexa = false) {
    if (!anexa)
        D.innerHTML = '<p class="peq">Carregando os estilos do motor novo…</p>';
    const pinta = (j) => {
        const html = j.grupos.map((g) => `<div class="nvgrp">${esc(g.grupo)}</div>` + g.itens.map((it) => `<div class="nvcard"><h4>${esc(it.nome)}</h4><p class="peq">${esc(it.nota || '')}</p><div class="nvgrid">${(it.imgs || []).map((u) => `<img src="${esc(u)}" loading="lazy" alt="4 exemplos de ${esc(it.nome)}">`).join('')}</div><a class="nvuse" href="novo/index.html?${it.estilo.startsWith('cartela:') ? 'cartela=' + encodeURIComponent(it.estilo.slice(8)) : 'estilo=' + encodeURIComponent(it.estilo)}" target="_blank" rel="noopener">${it.estilo.startsWith('cartela:') ? 'Usar como cartela' : 'Usar este estilo'} no motor novo</a></div>`).join('')).join('')
            + `<div class="nvgrp">Ilustração por IA de imagem</div><div class="nvcard"><h4>Zelva</h4><p class="peq">Cada cena vira uma ilustração a traço de nanquim, cor chapada e luz dourada, gerada por Gemini ou ChatGPT com a folha de estilo do Zelva como referência, e depois animada. Precisa de chave com geração de imagem.</p><div class="nvgrid"><img src="novo/zelva/folha.jpg" alt="Folha de estilo do Zelva" style="grid-column:span 4"></div><a class="nvuse" href="novo/index.html?estilo=zelva" target="_blank" rel="noopener">Usar este estilo no motor novo</a></div>`;
        if (anexa) {
            if (abaEstilo !== 'todos')
                return;
            D.querySelectorAll('.nvcard,.nvgrp').forEach((x) => x.remove());
        }
        if (anexa)
            D.insertAdjacentHTML('beforeend', '<div class="nvgrp" style="font-size:16px">Estilos do Motor novo (abrem o editor novo)</div>' + html);
        else
            D.innerHTML = html;
    };
    if (NOVOS)
        return pinta(NOVOS);
    fetch('exemplos/novos.json').then(r => r.json()).then(j => { NOVOS = j; pinta(j); }).catch(() => { D.innerHTML = '<p class="peq">Não consegui carregar os estilos do motor novo.</p>'; });
}
function mostraEstilos() {
    const D = $('#estilos');
    if (!D || !window.ESTILOS)
        return;
    const E = window.ESTILOS, at = E.atual().id;
    D.innerHTML = '';
    document.querySelectorAll('#estAbas button').forEach((b) => b.classList.toggle('on', b.dataset.aba === abaEstilo));
    if (abaEstilo === 'novo') {
        mostraNovos(D);
        return;
    }
    const L = Object.values(E.lista).filter((e) => abaEstilo === 'todos' || E.categoria(e.id) === abaEstilo);
    if (!L.length)
        D.innerHTML = '<p class="peq">Nenhum estilo aqui ainda. Toque em "Aprender um estilo novo".</p>';
    L.forEach((e) => D.appendChild(cartaoEstilo(e, at)));
    if (abaEstilo === 'todos')
        mostraNovos(D, true);
} // "Todos" mostra os antigos e os novos na mesma lista
$('#estAbas').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-aba]'); if (!b)
    return; abaEstilo = b.dataset.aba; mostraEstilos(); });
$('#estilos').addEventListener('click', (ev) => {
    const E = window.ESTILOS, card = ev.target.closest('.estcard');
    if (!card)
        return;
    const id = card.dataset.id;
    const exb = ev.target.closest('.exb');
    if (exb) {
        const v = exb.querySelector('video');
        if (v) {
            document.querySelectorAll('#estilos video').forEach((o) => { if (o !== v) {
                o.pause();
                o.closest('.exb').classList.remove('tocando');
            } });
            if (v.paused) {
                v.play().catch(() => { });
                exb.classList.add('tocando');
            }
            else {
                v.pause();
                exb.classList.remove('tocando');
            }
        }
        else
            tocaVivo(id, +exb.dataset.viv, exb.querySelector('canvas'), exb);
        return;
    }
    if (ev.target.closest('[data-guia]')) {
        const dt = card.querySelector('details');
        dt.hidden = !dt.hidden;
        dt.open = !dt.hidden;
        return;
    }
    if (ev.target.closest('[data-apaga]')) {
        if (confirm('Apagar o estilo "' + (E.lista[id] || {}).nome + '"?')) {
            E.apagaAprendido(id);
            mostraEstilos();
        }
        return;
    }
    if (ev.target.closest('details'))
        return;
    E.escolhe(id);
    mostraEstilos();
    if (lista && lista.length)
        atualiza();
});
$('#estilos').addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('estcard')) {
    ev.preventDefault();
    ev.target.click();
} });
mostraEstilos();
// ===== APRENDER ESTILO =====
const apRefs = [];
// ferramentas do computador (librosa, whisperx, ffmpeg, yt-dlp): com elas abertas, os links são baixados e a fala é escrita sozinha
setTimeout(() => { const f = window.APRENDER?.ferramentas; if (f)
    f().then((v) => { if (v && v.ok) {
        const e = $('#apLocal');
        if (e) {
            e.textContent = 'Ferramentas do computador: ligadas. Os links são baixados e a fala do vídeo é escrita sozinha (whisperx).';
            e.style.color = '#2e7d4f';
        }
    } }); }, 1500);
function mostraRefs() { $('#apRefs').innerHTML = apRefs.map((r, i) => `<button type="button" class="refchip" data-i="${i}" aria-label="Tirar ${esc(r.nome)}">${r.tipo === 'link' ? '🔗' : /^image/.test(r.arq?.type || '') ? '🖼' : '🎞'} ${esc(r.nome.length > 34 ? r.nome.slice(0, 32) + '…' : r.nome)}${r.arq ? ' · ' + ((r.arq.size / 1048576).toFixed(1).replace('.', ',')) + ' MB' : ''} ✕</button>`).join(''); }
$('#abreAprender').onclick = () => { const s = $('#aprender'); s.hidden = false; s.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
$('#apAddLink').onclick = () => { const v = $('#apLink').value.trim(); if (!/^https?:\/\//i.test(v)) {
    $('#apMsg').textContent = 'Cole um link que comece com http.';
    return;
} apRefs.push({ tipo: 'link', nome: v.replace(/^https?:\/\/(www\.)?/i, '') }); $('#apLink').value = ''; $('#apMsg').textContent = ''; mostraRefs(); };
$('#apAddArq').onclick = () => $('#apArq').click();
$('#apArq').onchange = (ev) => { for (const f of Array.from(ev.target.files))
    if (apRefs.length < 8)
        apRefs.push({ tipo: 'arq', nome: f.name, arq: f }); ev.target.value = ''; mostraRefs(); };
$('#apRefs').onclick = (ev) => { const b = ev.target.closest('.refchip'); if (!b)
    return; apRefs.splice(+b.dataset.i, 1); mostraRefs(); };
const AP_PASSOS = ['Estudar as referências', 'Medir quadros, cortes e cores', 'Ouvir o som', 'Escrever o guia do estilo', 'Criar o estilo e 4 exemplos', 'Comparar com as referências e corrigir'];
function apPasso(i) { $('#apPassos').hidden = false; $('#apPassos').innerHTML = AP_PASSOS.map((p, k) => `<div class="${k < i ? 'ok' : k === i ? 'vez' : 'nao'}">${k < i ? '✓' : k === i ? '…' : '○'} ${p}</div>`).join(''); }
$('#apGo').onclick = async () => {
    const b = $('#apGo'), m = $('#apMsg');
    m.className = 'peq';
    $('#apRes').innerHTML = '';
    const arquivos = apRefs.filter(r => r.arq).map(r => r.arq), links = apRefs.filter(r => r.tipo === 'link').map(r => r.nome);
    b.disabled = true;
    apPasso(0);
    try {
        const sample = await window.usaSample(), lerJSONap = (t) => { const x = String(t || ''), i = Math.min(...['[', '{'].map(c => { const k = x.indexOf(c); return k < 0 ? 1e9 : k; })), j = Math.max(x.lastIndexOf(']'), x.lastIndexOf('}')); if (i >= 1e9 || j < i)
            return null; try {
            return JSON.parse(x.slice(i, j + 1));
        }
        catch (e) {
            return null;
        } };
        const r = await window.APRENDER.aprende({ arquivos, links, nome: $('#apNome').value.trim(), visual: $('#apVisual').checked, animacao: $('#apAnim').checked, roteiro: $('#apRot').checked, texto: $('#apTexto').value, sample, lerJSON: lerJSONap, capas: capasDoEstilo }, (t) => { apPasso(/Medindo/.test(t) ? 1 : /som/i.test(t) ? 2 : /guia/.test(t) ? 3 : /Criando/.test(t) ? 4 : /Comparando/.test(t) ? 5 : /Pronto/.test(t) ? 6 : 0); m.textContent = t + '...'; });
        apPasso(6);
        m.textContent = r.problemas.length ? 'Pronto, com avisos: ' + r.problemas.join('; ') : 'Pronto. O estilo novo está em "Meus estilos".';
        m.className = 'peq ok';
        abaEstilo = 'meus';
        mostraEstilos();
        const card = cartaoEstilo(window.ESTILOS.lista[r.id], window.ESTILOS.atual().id);
        card.insertAdjacentHTML('beforeend', '<div class="linha2"><button type="button" class="prim" data-usar>Usar este estilo</button></div>');
        card.querySelector('[data-usar]').addEventListener('click', (ev) => { ev.stopPropagation(); window.ESTILOS.escolhe(r.id); mostraEstilos(); if (lista && lista.length)
            atualiza(); $('#estilos').scrollIntoView({ behavior: 'smooth' }); });
        $('#apRes').appendChild(card);
    }
    catch (e) {
        m.textContent = String(e && e.message || e);
        m.className = 'peq erro';
    }
    b.disabled = false;
};
// MODO RÁPIDO: guardado no aparelho; desliga brilho e desfoque de fundo (os efeitos de tela mais pesados)
{
    const mr = $('#modoRapido');
    if (mr) {
        try {
            mr.checked = localStorage.getItem('ssc_rapido') === '1';
        }
        catch (e) { }
        window.MODO_RAPIDO = mr.checked;
        mr.onchange = () => { window.MODO_RAPIDO = mr.checked; try {
            localStorage.setItem('ssc_rapido', mr.checked ? '1' : '0');
        }
        catch (e) { } window.__mp4Ok = false; if (typeof atualiza === 'function' && lista && lista.length)
            atualiza(); };
    }
}
Object.keys(TEMAS).forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.dataset.c = c; b.onclick = () => mostraTemas(c); $('#catTemas').appendChild(b); });
mostraTemas(Object.keys(TEMAS)[0]);
$('#sorteiaTema').onclick = () => { const todos = Object.values(TEMAS).flat(); $('#tema').value = limpaTema(todos[Math.floor(Math.random() * todos.length)]); $('#msgia').textContent = 'Tema sorteado. Toque em Criar vídeo.'; $('#msgia').className = 'peq ok'; window.scrollTo({ top: 0, behavior: 'smooth' }); };
$('#serieOn').onchange = () => { SERIE.on = $('#serieOn').checked; serieSalva(); serieMostra(); };
$('#serieNome').onchange = () => { SERIE.nome = $('#serieNome').value.trim(); serieSalva(); serieMostra(); };
$('#serieTema').onchange = () => { SERIE.tema = $('#serieTema').value.trim(); serieSalva(); };
$('#serieNovo').onclick = async () => {
    const nome = $('#serieNome').value.trim(), tema = $('#serieTema').value.trim(), i = $('#serieInfo');
    if (!nome && !tema) {
        i.textContent = 'Escreva o assunto da série (ex.: filosofia estoica) e, se quiser, um nome.';
        i.className = 'peq erro';
        $('#serieTema').focus();
        return;
    }
    SERIE = { on: true, nome: nome || tema, tema: tema || nome, eps: [], ep: 0, chars: '', cenario: '', resumos: [] };
    serieSalva();
    serieMostra();
    i.className = 'peq ok';
    i.textContent = 'Série "' + SERIE.nome + '" criada e ligada. Pensando nos episódios...';
    let sample = await window.usaSample();
    if (sample) {
        try {
            const r = await sample(`Crie a lista de 10 episódios de uma série de Shorts em desenho animado sobre: "${SERIE.tema}". Cada episódio ensina UMA ideia, em ordem, do básico ao mais profundo, com um título curto e atraente em português do Brasil (até 8 palavras), que sirva de tema de um vídeo de 60 segundos com história. Responda só com 10 linhas, uma por episódio, sem numeração e sem comentários.`, { modelTier: 'default', cache: false });
            SERIE.eps = String(r.text || '').split('\n').map(x => x.replace(/^[\s\-*\d.)]+/, '').trim()).filter(x => x.length > 3).slice(0, 12);
            serieSalva();
        }
        catch (e) { }
    }
    serieMostra();
    if (SERIE.eps.length) {
        $('#tema').value = SERIE.eps[0];
        i.className = 'peq ok';
        i.textContent = 'Série "' + SERIE.nome + '" criada com ' + SERIE.eps.length + ' episódios. O tema do episódio 1 já está no campo de tema: "' + SERIE.eps[0] + '". Toque em Criar cenas.';
    }
    else {
        if (!$('#tema').value.trim())
            $('#tema').value = SERIE.tema + ': episódio 1';
        i.className = 'peq ok';
        i.textContent = 'Série "' + SERIE.nome + '" criada e ligada. O tema do episódio 1 está no campo de tema. Toque em Criar cenas.';
    }
    try {
        $('#tema').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    catch (e) { }
};
serieMostra();
$('#chkmus').onchange = $('#chkefx').onchange = () => { para(); agendaTrilha(); agendaPrevia(); };
// exportação
let cancela = false, autoExp = false, previaT = null, previaPend = false, iniciou = false;
const ocupado = () => exportando && !autoExp;
const cancelaAuto = () => { if (exportando && autoExp) {
    cancela = true;
    previaPend = true;
} };
function agendaPrevia() {
    if (!iniciou || window.PIPE)
        return;
    const av = $('#avancado');
    if (av && !av.open)
        return;
    clearTimeout(previaT);
    const v = $('#previa');
    if (!v.hidden)
        v.hidden = true;
    if (exportando && autoExp) {
        cancela = true;
        previaPend = true;
        return;
    }
    if (exportando)
        return;
    msg(narrPend() ? 'Primeiro a narração; depois o vídeo é montado em cima dela.' : 'Mudança detectada. O vídeo será atualizado em instantes...');
    previaT = setTimeout(rodaPrevia, 2000);
}
const narrPend = () => piperAtivo && (piperOcupado || sigFalas() !== piperSig);
function rodaPrevia() { if (exportando)
    return; if (tocando || gerando || narrPend()) {
    previaT = setTimeout(rodaPrevia, 2000);
    return;
} exportar(true); }
const msg = (t, tipo) => { const m = $('#msgexp'); m.textContent = t; m.className = tipo || ''; };
async function exportar(auto = false) {
    if (narrPend()) {
        msg('A narração é gerada primeiro. Espere ela ficar pronta para gravar o vídeo.', 'erro');
        return;
    }
    if (exportando)
        return;
    const temFalas = !(window.ESTILOS && window.ESTILOS.semVoz()) && lista.some(c => (c.fala || '').trim()), velha = !!(audBuf && piperSig && sigFalas() !== piperSig);
    if (temFalas && (!audBuf || velha)) {
        if (piperOcupado) {
            msg('A narração está sendo gerada. O vídeo sai em cima dela.', 'erro');
            return;
        }
        msg('Ainda não há narração para este texto. Gerando a narração primeiro; o vídeo sai em cima dela.');
        piperAtivo = true;
        piperSig = '';
        await geraPiper(false);
        if (!audBuf || sigFalas() !== piperSig) {
            msg('A narração não ficou pronta, então o vídeo não foi gravado. Veja a mensagem em "Áudio do vídeo" e tente de novo.', 'erro');
            return;
        }
    }
    tocando = false;
    $('#play').textContent = 'Reproduzir';
    const dl = !auto && window.claude?.use ? await claude.use('downloads').catch(() => null) : null;
    if (!window.VideoEncoder || !window.Mp4Muxer) {
        msg('Este navegador não tem o gravador de vídeo (WebCodecs). Abra a página no Chrome, Edge ou Safari atualizado.', 'erro');
        return;
    }
    let cfg = null;
    for (const codec of ['avc1.640033', 'avc1.4d0033', 'avc1.42003e']) {
        try {
            const r = await VideoEncoder.isConfigSupported({ codec, width: 1080, height: 1920, bitrate: 7e6, framerate: 30, avc: { format: 'avc' } });
            if (r.supported) {
                cfg = r.config;
                break;
            }
        }
        catch (e) { }
    }
    if (!cfg) {
        msg('Este aparelho não consegue gravar vídeo vertical 1080x1920 em MP4.', 'erro');
        return;
    }
    let temAud = false;
    clearTimeout(trilhaT);
    if (sujo || !trilhaMono) {
        msg('Preparando o áudio...');
        await refazTrilha();
    }
    if (trilhaMono) {
        try {
            const r = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 });
            temAud = !!r.supported;
        }
        catch (e) { }
        if (!temAud)
            msg('Este aparelho não grava áudio AAC. O vídeo sairá sem som.', 'erro');
    }
    exportando = true;
    autoExp = auto;
    cancela = false;
    $('#exp').hidden = true;
    $('#canc').hidden = false;
    $('#prog').hidden = false;
    const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: 1080, height: 1920 }, ...(temAud ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 } } : {}), fastStart: 'in-memory' });
    let falhou = null;
    const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { falhou = e; } });
    enc.configure(cfg);
    const t1 = performance.now(), cv = out;
    let wl = null;
    try {
        wl = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null;
    }
    catch (e) { } // tela acesa: o celular não suspende a gravação
    try {
        for (let f = 0; f < QUADROS; f++) {
            if (cancela || falhou)
                break;
            if (document.hidden || window.__glPerdido) {
                const ate = performance.now() + 30000;
                msg(window.__glPerdido ? 'O aparelho tirou a GPU do app; esperando ela voltar...' : 'Gravação em pausa: volte para esta tela para continuar.');
                while ((document.hidden || window.__glPerdido) && !cancela && performance.now() < ate)
                    await new Promise(r => setTimeout(r, 400));
                if (window.__glPerdido)
                    throw new Error('A GPU do aparelho não voltou. Feche outros apps e tente de novo.');
            }
            desenha(f);
            const vf = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / 30), duration: 33333 });
            enc.encode(vf, { keyFrame: f % 60 === 0 });
            vf.close();
            while (enc.encodeQueueSize > 6)
                await new Promise(r => setTimeout(r, 8));
            if (f % 2 === 0) {
                const p = (f + 1) / QUADROS, gasto = (performance.now() - t1) / 1000, resta = gasto / p - gasto;
                $('#prog').value = p;
                if (f % 8 === 0)
                    msg(`Gravando ${Math.round(p * 100)}%. Faltam cerca de ${resta > 90 ? Math.ceil(resta / 60) + ' min' : Math.ceil(resta) + ' s'}. Mantenha esta tela aberta.`);
                await new Promise(r => setTimeout(r));
            } // cede o processador a cada 2 quadros: a página responde (e não parece travada)
        }
        if (cancela) {
            msg('Exportação cancelada.');
        }
        else if (falhou) {
            msg('O aparelho recusou a gravação: ' + (falhou.message || falhou), 'erro');
        }
        else {
            await enc.flush();
            if (temAud) {
                msg('Gravando o áudio...');
                await codificaAudio(mux, (e) => { falhou = e; });
            }
            if (falhou) {
                throw falhou;
            }
            mux.finalize();
            const buf = mux.target.buffer;
            const arq = new Blob([buf], { type: 'video/mp4' });
            try {
                window.__ultimoMP4 = arq;
                window.__mp4Ok = true;
                if (window.guardaUltimoMP4)
                    guardaUltimoMP4(arq);
            }
            catch (_) { }
            $('#prog').value = 1;
            if (dl) {
                try {
                    await dl.save({ filename: 'short-cartoon.mp4', data: arq });
                    msg('Vídeo pronto: ' + (buf.byteLength / 1048576).toFixed(1).replace('.', ',') + ' MB. Confirme o salvamento.', 'ok');
                }
                catch (e) {
                    if (e && e.code === 'declined')
                        msg('Você não confirmou o salvamento. Toque em Baixar MP4 para tentar de novo.', 'erro');
                    else {
                        const v = $('#previa');
                        if (v.src && v.src.startsWith('blob:'))
                            URL.revokeObjectURL(v.src);
                        v.src = URL.createObjectURL(arq);
                        v.hidden = false;
                        msg('O vídeo está pronto, mas o salvamento falhou (' + (e && (e.code || e.message) || 'erro') + '). Toque em Baixar MP4 ou segure o vídeo abaixo para baixar.', 'erro');
                    }
                }
            }
            else {
                const v = $('#previa');
                if (v.src && v.src.startsWith('blob:'))
                    URL.revokeObjectURL(v.src);
                v.src = URL.createObjectURL(arq);
                v.hidden = false;
                msg(auto ? 'Vídeo atualizado com as últimas mudanças' + (temAud ? ' e com o áudio' : ' (sem áudio)') + '. Para salvar o arquivo, toque em Baixar MP4.' : 'Vídeo pronto, mas esta janela não permite salvar. Segure o vídeo abaixo para baixar, ou abra a página no navegador.', 'ok');
            }
        }
    }
    catch (e) {
        msg('Erro ao gravar: ' + (e.message || e), 'erro');
    }
    try {
        enc.close();
    }
    catch (e) { }
    try {
        if (wl)
            wl.release();
    }
    catch (e) { }
    exportando = false;
    autoExp = false;
    $('#exp').hidden = false;
    $('#canc').hidden = true;
    $('#prog').hidden = true;
    mostra(Math.min(atualQ, QUADROS - 1));
    if (sujo)
        agendaTrilha();
    if (previaPend) {
        previaPend = false;
        agendaPrevia();
    }
    if (salvarAoFim) {
        salvarAoFim = false;
        setTimeout(baixarMP4, 60);
    }
}
// um botão só: se o vídeo gravado está em dia com as cenas, baixa na hora; senão grava de novo e baixa
let salvarAoFim = false;
async function baixarMP4() {
    if (exportando && !autoExp)
        return;
    if (exportando && autoExp) {
        salvarAoFim = true;
        msg('Já estou gravando o vídeo. Assim que terminar, eu salvo o arquivo (não precisa tocar de novo).');
        return;
    }
    if (window.__ultimoMP4 && window.__mp4Ok && !exportando) {
        let dl = null;
        try {
            dl = window.claude?.use ? await claude.use('downloads') : null;
        }
        catch (e) { }
        if (dl) {
            try {
                await dl.save({ filename: 'short-cartoon.mp4', data: window.__ultimoMP4 });
                msg('Vídeo pronto: ' + (window.__ultimoMP4.size / 1048576).toFixed(1).replace('.', ',') + ' MB. Confirme o salvamento.', 'ok');
                return;
            }
            catch (e) {
                if (e && e.code === 'declined') {
                    msg('Você não confirmou o salvamento. Toque em Baixar MP4 de novo.', 'erro');
                    return;
                }
            }
        }
    }
    cancelaAuto();
    await dorme(50);
    await exportar(false);
    if (window.__ultimoMP4 && window.__mp4Ok && window.guardaMeuVideo)
        window.guardaMeuVideo(window.__ultimoMP4);
}
$('#exp').onclick = baixarMP4;
$('#canc').onclick = () => { cancela = true; };
let espelhoT = 0;
new MutationObserver(() => { if (Date.now() - espelhoT < 600000) {
    const t = $('#msgaud').textContent;
    if (t) {
        $('#msggpt').textContent = 'Narração: ' + t;
        $('#msgia').textContent = 'Narração: ' + t;
    }
} }).observe($('#msgaud'), { childList: true, characterData: true, subtree: true });
document.fonts.load('800 80px Montserrat').finally(() => { lista_html(); atualiza(); iniciou = true; });
// ===== Criar vídeo: tudo em sequência, com uma barra só (e o storyboard para aprovar no meio) =====
{
    const E = ['historia', 'cenas', 'arte', 'coord', 'story', 'voz', 'video'], R = { historia: [0, 10], cenas: [10, 22], arte: [22, 27], coord: [27, 35], story: [35, 37], voz: [37, 58], video: [58, 100] };
    let etapa = '', alvo = 0, mostrado = 0, giro = null, obs = null, sug = null;
    const pinta = () => { $('#pipeBar').style.width = mostrado.toFixed(1) + '%'; $('#pipePct').textContent = Math.floor(mostrado) + '%'; $('.trilho').setAttribute('aria-valuenow', Math.floor(mostrado)); };
    // a barra nunca volta e anda devagar sozinha dentro da etapa, para não parecer travada
    const tique = () => { const [a, b] = R[etapa] || [0, 100], teto = Math.max(alvo, Math.min(b - 1, mostrado + .08)); mostrado = Math.min(100, Math.max(mostrado, Math.min(teto, mostrado + (teto - mostrado) * .12 + .02))); if (alvo >= 100)
        mostrado = 100; pinta(); };
    const vai = (e, frac, txt) => {
        if (e !== etapa) {
            etapa = e;
            const i = E.indexOf(e);
            document.querySelectorAll('#etapas li').forEach((li, k) => { li.className = k < i ? 'feito' : k === i ? 'agora' : ''; });
        }
        const [a, b] = R[e];
        alvo = Math.max(alvo, a + (b - a) * Math.max(0, Math.min(1, frac || 0)));
        if (txt)
            $('#pipeEtapa').textContent = txt;
    };
    const n = (t, re) => { const m = String(t).match(re); return m ? +m[1] : null; };
    // lê as mensagens que as etapas já escrevem e transforma em progresso
    const ouve = () => {
        obs = new MutationObserver(() => {
            const ia = $('#msgia').textContent, au = $('#msgaud').textContent;
            if (etapa === 'historia' || etapa === 'cenas') {
                if (/Etapa 2|dividindo|cenas\.\.\./.test(ia)) {
                    const k = n(ia, /(\d+) até agora/);
                    vai('cenas', k ? k / 46 : .05, 'Criando as cenas' + (k ? ` (${k})` : '') + '...');
                }
                else if (/Etapa 1|história/.test(ia))
                    vai('historia', .3, 'Escrevendo a história...');
            }
            if (etapa === 'voz') {
                const v = n(au, /\((\d)\/\d\)/), f = n(au, /frase (\d+)/), tot = lista.filter(c => (c.fala || '').trim()).length || 45;
                if (f)
                    vai('voz', .35 + .65 * Math.min(1, f / tot), 'Gravando a voz...');
                else if (v)
                    vai('voz', v / (n(au, /\(\d\/(\d)\)/) || 3) * .3, 'Baixando a voz (só na primeira vez)...');
                else if (/Carregando|Iniciando/.test(au))
                    vai('voz', .05, 'Preparando a voz...');
            }
        });
        for (const id of ['#msgia', '#msgaud'])
            obs.observe($(id), { childList: true, characterData: true, subtree: true });
    };
    const espera = async (ok, ms, cada) => { const t0 = Date.now(); while (!ok()) {
        if (Date.now() - t0 > ms)
            return false;
        if (cada)
            cada();
        await dorme(400);
    } return true; };
    const erro = (t) => { $('#pipeErro').textContent = t; $('#pipeErro').hidden = false; };
    const pedeClaude = window.usaSample;
    // ---------- storyboard: um quadro de cada cena, editável, antes de gravar ----------
    let sbSel = -1, sbResolve = null;
    const quadroDe = (i) => N[i] + Math.floor((N[i + 1] - N[i]) * .6);
    function pintaQuadro(i, cv) {
        const sem = window.SEM_LEGENDA;
        window.SEM_LEGENDA = true;
        try {
            renderFrame(quadroDe(i));
        }
        catch (e) {
            console.error(e);
        }
        window.SEM_LEGENDA = sem;
        const g = cv.getContext('2d');
        g.drawImage(out, 0, 0, cv.width, cv.height);
    }
    function cartao(i) {
        const c = lista[i], b = document.createElement('button');
        b.type = 'button';
        b.className = 'sb-card' + (i === sbSel ? ' sel' : '');
        b.dataset.i = i;
        const cv = document.createElement('canvas');
        cv.width = 162;
        cv.height = 288;
        const t = document.createElement('span');
        t.innerHTML = `<b class="n">${i + 1}</b> `;
        t.append(document.createTextNode(c.fala || '(sem fala)'));
        if (c._alerta) {
            b.classList.add('alerta');
            b.title = 'Coordenador: ' + c._alerta;
            t.prepend(document.createTextNode('⚠ '));
        }
        b.append(cv, t);
        b.onclick = () => abreCena(i);
        return b;
    }
    async function desenhaSB() {
        const G = $('#sbGrade');
        G.innerHTML = '';
        const cards = lista.map((_, i) => cartao(i));
        cards.forEach(c => G.appendChild(c));
        $('#sbInfo').textContent = `${lista.length} cenas · ${(QUADROS / 30).toFixed(0)} s · 9:16`;
        for (let i = 0; i < cards.length; i++) {
            if (!document.body.contains(cards[i]))
                return;
            pintaQuadro(i, cards[i].querySelector('canvas'));
            if (i % 3 === 2)
                await dorme(0);
        }
    }
    function refazCartao(i) { const velho = $('#sbGrade').children[i]; if (!velho)
        return; const novo = cartao(i); velho.replaceWith(novo); pintaQuadro(i, novo.querySelector('canvas')); }
    function abreCena(i) {
        sbSel = i;
        [...$('#sbGrade').children].forEach((b, k) => b.classList.toggle('sel', k === i));
        const c = lista[i], ed = $('#sbEd');
        const sel = (k, rot, o, vazio) => `<label>${rot}<select data-k="${k}">${vazio ? '<option value="">Nenhum</option>' : ''}${opt(o, c[k])}</select></label>`;
        ed.innerHTML = `<b>Cena ${i + 1}</b><label class="w2">Fala<input data-k="fala" value="${esc(c.fala)}"></label>${sel('camera', 'Plano', CAMS)}${sel('rosto', 'Expressão', ROSTOS)}${sel('pose', 'Gesto', POSES)}${sel('mundo', 'Cenário e luz', MUNDOS)}${sel('p1', 'Quem aparece', chars)}${sel('p2', 'Segundo personagem', chars, 1)}${sel('mov', 'Movimento', MOVS)}<label>Ação ou objeto<input data-k="obj" value="${esc(c.obj || '')}" placeholder="piano, computador, bola..."></label><label class="w2">O que mais aparece (separe por vírgula)<input data-k="_itens" value="${esc(((c.vis && c.vis.itens) || []).map((x) => x.nome).join(', '))}" placeholder="grama, poça, formigas..."></label><button type="button" class="w2" id="sbFecha">Fechar</button>`;
        ed.hidden = false;
        ed.onchange = async (e) => {
            const k = e.target.dataset.k;
            if (!k)
                return;
            if (k === '_itens') {
                const velhos = ((lista[i].vis && lista[i].vis.itens) || []), nomes = e.target.value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 6);
                lista[i].vis = { ...(lista[i].vis || {}), itens: nomes.map((n) => velhos.find((v) => v.nome === n) || { nome: n, tamanho: 0, onde: 'perto', qtd: 1, arranjo: '' }) };
                const sm = await pedeClaude();
                if (sm && nomes.some((n) => !DIRECAO.existe(n))) {
                    $('#sbInfo').textContent = 'Criando objeto novo...';
                    await criaReceitas(sm, nomes);
                    $('#sbInfo').textContent = '';
                }
            }
            else
                lista[i][k] = e.target.value;
            lista_html();
            atualiza(false);
            refazCartao(i);
        };
        ed.querySelector('#sbFecha').onclick = () => { ed.hidden = true; sbSel = -1; [...$('#sbGrade').children].forEach(b => b.classList.remove('sel')); };
        ed.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    const aprovacao = () => new Promise(r => { sbResolve = r; });
    $('#sbAprova').onclick = () => { if (sbResolve) {
        const r = sbResolve;
        sbResolve = null;
        r('ok');
    } };
    $('#sbRefaz').onclick = () => { if (sbResolve) {
        const r = sbResolve;
        sbResolve = null;
        r('refaz');
    } };
    // ---------- título e hashtags ----------
    async function geraSugestao() {
        sug = null;
        const sample = await pedeClaude();
        if (!sample)
            return null;
        const txt = lista.map(c => c.fala).filter(Boolean).join(' ');
        try {
            const r = await sample(`Crie um título curto e chamativo (até 60 caracteres, sem aspas) e 5 hashtags em português do Brasil para este Short de desenho animado. Roteiro: "${txt}". Responda só com JSON neste formato: {"titulo":"...","hashtags":["#...","#..."]}`, { modelTier: 'default', cache: false, nivel: 'leve', etapa: 'titulo', espalha: true });
            const m = String(r.text || '').match(/\{[\s\S]*\}/);
            const j = m ? JSON.parse(m[0]) : null;
            if (j && j.titulo) {
                sug = { titulo: String(j.titulo).slice(0, 90), hashtags: (j.hashtags || []).map(String).filter((h) => /^#\S+$/.test(h)).slice(0, 6) };
            }
        }
        catch (e) { }
        return sug;
    }
    function mostraSugestao() { const b = $('#sugestao'); if (!sug) {
        b.hidden = true;
        return;
    } $('#sugTitulo').textContent = sug.titulo; $('#sugTags').textContent = sug.hashtags.join(' '); b.hidden = false; }
    $('#copiaSug').onclick = async () => { if (!sug)
        return; const t = sug.titulo + '\n' + sug.hashtags.join(' '); try {
        await navigator.clipboard.writeText(t);
        $('#msgFinal').textContent = 'Título e hashtags copiados.';
    }
    catch (e) {
        $('#msgFinal').textContent = 'Não consegui copiar sozinho: segure o título para copiar.';
    } };
    // ---------- meus vídeos (guardados no aparelho, os últimos 8) ----------
    const DBM = 'ssc_meus', STM = 'v';
    const abreM = () => new Promise((ok, no) => { try {
        const r = indexedDB.open(DBM, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(STM, { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
    }
    catch (e) {
        no(e);
    } });
    const todosM = async () => { try {
        const d = await abreM();
        return await new Promise(ok => { const q = d.transaction(STM).objectStore(STM).getAll(); q.onsuccess = () => ok((q.result || []).sort((a, b) => b.quando - a.quando)); q.onerror = () => ok([]); });
    }
    catch (e) {
        return [];
    } };
    const apagaM = async (id) => { try {
        const d = await abreM();
        await new Promise(ok => { const t = d.transaction(STM, 'readwrite'); t.objectStore(STM).delete(id); t.oncomplete = ok; t.onerror = ok; });
    }
    catch (e) { } };
    async function guardaM(v) {
        try {
            const d = await abreM();
            await new Promise(ok => { const t = d.transaction(STM, 'readwrite'); t.objectStore(STM).put(v); t.oncomplete = ok; t.onerror = ok; });
            const L = await todosM();
            for (const x of L.slice(8))
                await apagaM(x.id);
        }
        catch (e) {
            $('#msgMeus').textContent = 'Não consegui guardar o vídeo neste aparelho (sem espaço?).';
        }
        listaM();
    }
    async function listaM() {
        const L = await todosM(), U = $('#meusLista');
        $('#meus').hidden = !L.length;
        U.innerHTML = '';
        for (const v of L) {
            const d = document.createElement('div');
            d.className = 'meu';
            const img = document.createElement('img');
            img.alt = '';
            if (v.capa && v.capa.startsWith('data:image/'))
                img.src = v.capa;
            const info = document.createElement('div'), t = document.createElement('b'), p = document.createElement('span');
            t.textContent = v.titulo || v.tema || 'Vídeo';
            p.className = 'peq';
            p.style.display = 'block';
            p.textContent = `${new Date(v.quando).toLocaleDateString('pt-BR')} · ${Math.round(v.dur)} s · ${(v.blob.size / 1048576).toFixed(1).replace('.', ',')} MB`;
            const bts = document.createElement('div');
            bts.className = 'bts';
            const B = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.onclick = fn; bts.appendChild(b); };
            B('Assistir', () => { let vv = d.querySelector('video'); if (vv) {
                vv.remove();
                return;
            } vv = document.createElement('video'); vv.controls = true; vv.playsInline = true; vv.src = URL.createObjectURL(v.blob); d.appendChild(vv); vv.play().catch(() => { }); });
            B('Baixar', async () => {
                let dl = null;
                try {
                    dl = window.claude?.use ? await claude.use('downloads') : null;
                }
                catch (e) { }
                if (!dl) {
                    $('#msgMeus').textContent = 'Não consegui baixar.';
                    return;
                }
                try {
                    await dl.save({ filename: (v.titulo || 'short-cartoon').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 60) + '.mp4', data: v.blob });
                    $('#msgMeus').textContent = 'Confirme o salvamento.';
                }
                catch (e) {
                    $('#msgMeus').textContent = e && e.code === 'declined' ? 'Salvamento não confirmado.' : 'Não consegui salvar.';
                }
            });
            B('Copiar título', async () => { try {
                await navigator.clipboard.writeText((v.titulo || '') + '\n' + (v.hashtags || []).join(' '));
                $('#msgMeus').textContent = 'Título e hashtags copiados.';
            }
            catch (e) { } });
            B('Apagar', async () => { await apagaM(v.id); listaM(); });
            info.append(t, p, bts);
            d.append(img, info);
            U.appendChild(d);
        }
    }
    listaM();
    const capa = () => {
        const c = document.createElement('canvas');
        c.width = 144;
        c.height = 256;
        const sem = window.SEM_LEGENDA;
        window.SEM_LEGENDA = true;
        try {
            renderFrame(Math.min(QUADROS - 1, 45));
        }
        catch (e) { }
        window.SEM_LEGENDA = sem;
        c.getContext('2d').drawImage(out, 0, 0, 144, 256);
        return c.toDataURL('image/jpeg', .7);
    };
    window.guardaMeuVideo = async (blob) => { if (!blob)
        return; await guardaM({ id: 'v' + Date.now(), quando: Date.now(), titulo: sug?.titulo || $('#tema').value.trim(), hashtags: sug?.hashtags || [], tema: $('#tema').value.trim(), dur: QUADROS / 30, capa: capa(), blob }); };
    // ---------- 10 ideias ----------
    const PEDIDO_IDEIAS = (base) => `Me dê 10 ideias de temas para Shorts de desenho animado narrado de 60 segundos, em português do Brasil, com potencial de viralizar: situações absurdas do dia a dia, "e se...?", curiosidades históricas com virada, bichos e profissões. ${base ? `Use como inspiração: "${base}". ` : ''}Cada ideia em uma linha, com até 12 palavras, sem numeração, sem aspas e sem comentários.`;
    const mostraIdeias = (txt) => {
        const m = $('#msgIdeias'), L = String(txt || '').split('\n').map(x => x.replace(/^[\s\-*•\d.)]+/, '').replace(/\*\*/g, '').replace(/^["“]|["”]$/g, '').trim()).filter(x => x.length > 6 && !/^(claro|aqui est|seguem|espero)/i.test(x)).slice(0, 10);
        const D = $('#ideias');
        D.innerHTML = '';
        L.forEach(t => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = () => { $('#tema').value = t; D.hidden = true; m.textContent = 'Ideia escolhida. Toque em Criar vídeo.'; $('#tema').scrollIntoView({ block: 'center', behavior: 'smooth' }); }; D.appendChild(x); });
        D.hidden = !L.length;
        m.textContent = L.length ? 'Toque numa ideia para usar.' : 'Não encontrei ideias nesse texto. Cole a resposta inteira.';
        return L.length;
    };
    $('#ideias10').onclick = async () => {
        const b = $('#ideias10'), m = $('#msgIdeias'), base = $('#tema').value.trim();
        if (assist !== 'claude') {
            const E = $('#extIdeias');
            E.hidden = !E.hidden;
            $('#extIdResp').value = '';
            $('#extIdMsg').textContent = '';
            return;
        }
        const sample = await pedeClaude();
        if (!sample) {
            m.textContent = 'Sem a IA aqui: troque o assistente no canto de cima para ChatGPT.';
            return;
        }
        b.disabled = true;
        m.textContent = 'Pensando em 10 ideias...';
        try {
            const r = await sample(PEDIDO_IDEIAS(base), { modelTier: 'default', cache: false, nivel: 'leve', etapa: 'ideias' });
            mostraIdeias(r.text);
        }
        catch (e) {
            m.textContent = e && e.code === 'rate_limited' ? 'Muitos pedidos seguidos. Espere um pouco.' : 'Não consegui agora. Tente de novo.';
        }
        b.disabled = false;
    };
    $('#extIdCopia').onclick = async () => {
        const txt = PEDIDO_IDEIAS($('#tema').value.trim()), m = $('#extIdMsg');
        try {
            await navigator.clipboard.writeText(txt);
            m.textContent = 'Pedido copiado. Cole no ' + NOMES[assist] + '.';
            m.className = 'peq ok';
        }
        catch (e) {
            $('#extIdResp').value = txt;
            m.textContent = 'Não consegui copiar sozinho: o pedido está na caixa. Copie, e depois troque pela resposta.';
            m.className = 'peq erro';
        }
    };
    $('#extIdOk').onclick = () => { if (mostraIdeias($('#extIdResp').value))
        $('#extIdeias').hidden = true;
    else {
        $('#extIdMsg').textContent = 'Não encontrei ideias nesse texto. Cole a resposta inteira.';
        $('#extIdMsg').className = 'peq erro';
    } };
    // ---------- assistente: IA (automático) ou ChatGPT / outro (copiar e colar) ----------
    const NOMES = { claude: 'IA', gpt: 'ChatGPT', outro: 'seu assistente' };
    let assist = (() => { try {
        return localStorage.getItem('ssc_assist') || 'claude';
    }
    catch (e) {
        return 'claude';
    } })();
    if (!NOMES[assist])
        assist = 'claude';
    const ajustaAssist = () => {
        $('#assist').value = assist;
        document.querySelectorAll('.extNome').forEach(x => x.textContent = NOMES[assist]);
        $('#extTit').textContent = 'Roteiro pelo ' + (assist === 'gpt' ? 'ChatGPT' : 'seu assistente');
        document.querySelectorAll('.extNome').forEach(x => x.textContent = NOMES[assist]);
        $('#extIdeias').hidden = true;
    };
    $('#assist').onchange = () => { assist = $('#assist').value; try {
        localStorage.setItem('ssc_assist', assist);
    }
    catch (e) { } ajustaAssist(); };
    ajustaAssist();
    let extResolve = null;
    $('#extCopia').onclick = async () => {
        const txt = PEDIDO_EXT($('#tema').value.trim()), m = $('#extMsg');
        try {
            await navigator.clipboard.writeText(txt);
            m.textContent = 'Pedido copiado. Cole no ' + NOMES[assist] + '.';
            m.className = 'peq ok';
        }
        catch (e) {
            $('#extResp').value = txt;
            m.textContent = 'Não consegui copiar sozinho: o pedido está na caixa. Selecione tudo, copie, e depois troque pelo texto da resposta.';
            m.className = 'peq erro';
        }
    };
    $('#extOk').onclick = () => {
        const m = $('#extMsg');
        $('#respostaGpt').value = $('#extResp').value;
        $('#aplicaGpt').onclick();
        if (/ok/.test($('#msggpt').className)) {
            m.textContent = '';
            $('#externo').hidden = true;
            if (extResolve) {
                const r = extResolve;
                extResolve = null;
                r('ok');
            }
        }
        else {
            m.textContent = $('#msggpt').textContent || 'Não encontrei as cenas na resposta.';
            m.className = 'peq erro';
        }
    };
    $('#extCancela').onclick = () => { $('#externo').hidden = true; if (extResolve) {
        const r = extResolve;
        extResolve = null;
        r('cancela');
    } };
    const externo = () => { $('#extResp').value = ''; $('#extMsg').textContent = ''; $('#externo').hidden = false; $('#externo').scrollIntoView({ block: 'start', behavior: 'smooth' }); return new Promise(r => { extResolve = r; }); };
    // ---------- direção de arte: o que cada fala diz vira coisa na tela ----------
    const lerJSON = (t) => { const s = String(t || ''), i = Math.min(...['[', '{'].map(c => { const k = s.indexOf(c); return k < 0 ? 1e9 : k; })), j = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}')); if (i >= 1e9 || j < i)
        return null; try {
        return JSON.parse(s.slice(i, j + 1));
    }
    catch (e) {
        return null;
    } };
    async function criaReceitas(sample, nomes, aviso = () => { }) {
        const falta = [...new Set(nomes.map((n) => String(n).trim()).filter((n) => n && !DIRECAO.existe(n)))].slice(0, 10);
        if (!falta.length)
            return 0;
        aviso(`Criando ${falta.length} objeto${falta.length > 1 ? 's' : ''} novo${falta.length > 1 ? 's' : ''}: ${falta.join(', ')}...`);
        let feitos = 0;
        const grupos = [];
        for (let k = 0; k < falta.length; k += 5)
            grupos.push(falta.slice(k, k + 5));
        let parar = false;
        await window.emParalelo(grupos.map(grupo => async () => {
            if (parar)
                return;
            try {
                const r = await sample(`Crie, no estilo desenho animado (formas simples, cores chapadas e alegres), estes itens: ${grupo.map(n => `"${n}"`).join(', ')}.
Objeto (modelo 3D): cabe numa caixa de 1 x 1 x 1: base no chão (y de 0 a 1), centro em x = 0 e z = 0, frente virada para +z. Use de 4 a 30 peças que se tocam e formam um objeto fácil de reconhecer, com os detalhes que o identificam (alças, folhas, botões...). Objeto NÃO tem olhos nem rosto nem pernas que andam.
Cada peça: {"m":"box"|"sph"|"cyl"|"cone"|"roof","p":[x,y,z] (centro),"s":[largura,altura,profundidade],"c":"#rrggbb"} e, se precisar, "ry" e "rz" (giro em radianos). "altura": tamanho real típico do objeto em metros. "chata": true se o objeto é baixo e largo (tapete, poça, mancha).
REGRA DO ESTÚDIO: cenário e objetos são 3D, mas SERES VIVOS (bicho, inseto, peixe, ave, monstro, alien, fantasma) NUNCA são 3D: para eles faça um DESENHO 2D no mesmo traço dos personagens (desenho animado, cores chapadas e alegres, contorno preto grosso que o estúdio põe sozinho em cada forma).
Desenho 2D: área de 600 de largura por 1000 de altura, chão em y = 975, visto de LADO e virado para a DIREITA (cabeça à direita), ocupando x de 40 a 560 e com os pés/base encostando em y = 975 (se voa, pode ficar no alto). Formas, da mais de trás para a mais da frente: {"t":"elipse","x","y","rx","ry","rot","cor"}, {"t":"circulo","x","y","r","cor"}, {"t":"poli","p":[[x,y],...],"cor"} (polígono fechado) ou {"t":"linha","p":[[x,y],...],"w":10,"cor"} (pernas, antenas, bigodes). Não desenhe os olhos: diga onde ficam em "olhos": [[x,y,raio]] (raio 14 a 30). De 8 a 40 formas, com os detalhes que identificam o bicho.
REFERÊNCIA NA REALIDADE (obrigatório): antes de desenhar, lembre como a coisa é de verdade: proporções (comprimento x altura), partes que a identificam, cores naturais, tamanho real e como se move (anda, nada, voa, rola). Desenhe fiel a essa referência, mas NO TRAÇO DO ESTÚDIO: formas simples, cores chapadas, contorno preto grosso, sem degradê, sem textura e sem sombra desenhada, com o mesmo nível de detalhe dos bichos e veículos que já existem (poucas formas, silhueta fácil de reconhecer). Se vive ou anda no ar (ave, inseto, avião, helicóptero, drone), use "voa": true: o estúdio faz voar com a física certa. Em "referencia" escreva uma frase curta com a referência real usada (ex.: "polvo: cabeça em cúpula, 8 tentáculos curtos e olhos grandes").
Responda SOMENTE com JSON neste formato: {"nome do objeto":{"nome":"...","vivo":false,"altura":0.3,"chata":false,"pecas":[...]}, "nome do ser vivo":{"nome":"...","vivo":true,"altura":0.5,"voa":false,"referencia":"...","formas":[...],"olhos":[[420,800,22]]}} ("vivo": true para QUALQUER ser vivo — gente, profissão, bicho, criatura, monstro, personagem de fantasia, espírito, robô com rosto — e então use SÓ "formas" 2D, nunca "pecas"; "altura" = altura real em metros)`, { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'objetos' });
                const j = lerJSON(r.text);
                if (j && typeof j === 'object')
                    for (const n of grupo) {
                        const chave = Object.keys(j).find(x => DIRECAO.chaveDe(x) === DIRECAO.chaveDe(n)) || Object.keys(j).find(x => DIRECAO.chaveDe(x).includes(DIRECAO.chaveDe(n)) || DIRECAO.chaveDe(n).includes(DIRECAO.chaveDe(x)));
                        const rec = chave && DIRECAO.validaReceita(n, j[chave]);
                        if (rec) {
                            await DIRECAO.guarda(rec);
                            feitos++;
                        }
                    }
            }
            catch (e) {
                if (e && (e.code === 'not_granted' || e.code === 'rate_limited'))
                    parar = true;
            }
        }), window.IA_LOCAL ? 3 : 2);
        return feitos;
    }
    // ---------- CENÓGRAFO: planeja os LUGARES da história (e cria cenários novos com as peças que o motor já tem) antes da direção de arte ----------
    async function cenografar(sample, aviso = () => { }) {
        await window.CENOGRAFO.carregou;
        const L = lista;
        if (!L.length)
            return;
        const linhas = L.map((c, i) => `${i + 1} | ${c.fala} | ${c.mundo}`).join('\n'), existentes = Object.entries(MUNDOS).map(([k, v]) => `${k} = ${v}`).join('; ');
        aviso('Cenógrafo: planejando os lugares da história...');
        let j = null;
        for (let t = 0; t < 2 && !j; t++) {
            try {
                const r = await sample(`Você é o CENÓGRAFO de um Short em desenho animado: cuida SÓ do lugar onde o personagem está (o ambiente 3D), nunca do roteiro nem do que o personagem faz.

CENAS (número | fala | cenário atual):
${linhas}

TAREFA
1. Agrupe as cenas SEGUIDAS que acontecem no mesmo lugar físico em LOCAIS. Dentro e fora de uma casa são locais diferentes. O lugar só muda quando a história muda de lugar.
2. Para cada local, escolha um cenário que JÁ EXISTE se ele servir de verdade: ${existentes}.
3. Só se NENHUM existente servir (ex.: feira de rua, biblioteca, estação de trem, oficina, circo), crie uma RECEITA de cenário nova para esse local.

COMO É UMA RECEITA (o motor desenha; você só escolhe e posiciona peças):
{"nome":"Feira de rua","base":"dia","chao":{"cor":"#b8b0a0","tex":"cobble"},"morros":"#7a9a58","nuvens":true,"elementos":[{"nome":"barracas","usa":"barraca","x":-4,"z":-5,"qtd":3,"passo":3.2,"escala":1.1},{"nome":"postes","usa":"poste","x":-6,"z":-4,"qtd":4,"passo":4,"eixo":"x"},{"nome":"prédios ao fundo","usa":"predio","args":[2],"x":-8,"z":-16,"qtd":4,"passo":5.5},{"nome":"fonte","pecas":[{"m":"cyl","p":[0,.25,0],"s":[1.6,.5,1.6],"c":"#c9c3b8","tex":"stone"},{"m":"cyl","p":[0,.5,0],"s":[1.2,.1,1.2],"c":"#4aa8e0","tex":"water"}],"x":5,"z":-6}]}
- "base" (céu e luz): dia, tarde, noite, interior, campo... (um cenário existente da lista). "chao": cor em #rrggbb e tex entre ${window.CENOGRAFO.CHAOS.join(', ')}.
- "usa": SÓ um destes nomes do catálogo (não invente nome): ${window.CENOGRAFO.lista().join(' | ')}.
- "pecas" (para algo que o catálogo não tem): até ${window.CENOGRAFO.LIM.perEl} peças {"m":"box|cyl|sph|cone|roof","p":[x,y,z],"s":[largura,altura,profundidade],"c":"#rrggbb","tex":opcional entre ${window.CENOGRAFO.TEXS.join(', ')}} em metros, com a base do objeto em y=0 e o centro em x=0,z=0. Use cores de desenho (tons chapados, sem neon).
- Posição: x vai de -14 (esquerda) a 14 (direita); z=0 é a linha do personagem, negativo é o fundo (até -34), positivo vem para a câmera (até 4). O personagem tem 1,65 m. Objetos perto dele: z de -1,5 a -7. Prédios e morros ao fundo: z de -10 a -25. Repetição: "qtd" e "passo" (distância entre as cópias, no eixo "x" ou "z").
- AMBIENTE FECHADO (base "interior", com "fundoBase":true): é uma sala com a parede do fundo em z=-2,6 (nada atrás dela); móveis ficam junto às paredes, entre z=-2,3 e z=-0,8, com x de -2,6 a 2,6, e o corredor do personagem é só x de -0,9 a 0,9 e z de -1 a 2,2.
- DEIXE LIVRE o corredor do personagem: x de -1,9 a 1,9 e z de -1,9 a 2,7. Nada fica em cima de outra coisa. Poucos elementos bem escolhidos (de 6 a 14): o cenário tem de fazer sentido para o lugar, sem enfeite sem motivo.

Responda SOMENTE com JSON, todas as ${L.length} cenas em algum local: {"locais":[{"nome":"...","cenas":[1,2,3],"usar":"id de cenário existente ou null","receita":{...só se usar for null}}]}`, { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'cenario' });
                const x = lerJSON(r.text);
                if (x)
                    j = x;
            }
            catch (e) {
                if (e && (e.code === 'not_granted' || e.code === 'rate_limited'))
                    break;
            }
        }
        const V = window.VALIDA.locais(j, L.length, MUNDOS);
        window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(V.problemas);
        if (!V.dados.length) {
            aviso('O cenógrafo não respondeu; seguindo com os cenários que já estavam nas cenas.');
            return;
        }
        let novos = 0;
        for (const loc of V.dados) {
            let id = null, custom = false;
            if (loc.usar)
                id = loc.usar;
            else if (loc.receita) {
                const r = await window.CENOGRAFO.registra(loc.receita);
                window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(r.problemas.map((p) => `cenógrafo, "${loc.nome}": ${p}`));
                id = r.id;
                custom = !!r.id;
                if (r.id)
                    novos++;
            }
            if (id)
                for (const n of loc.cenas) {
                    const c = L[n - 1];
                    if (!c)
                        continue;
                    c.mundo = id;
                    c._local = loc.nome;
                    if (custom)
                        c._custom = true;
                    else
                        delete c._custom;
                }
        }
        if (novos)
            aviso(`Cenógrafo: ${novos} lugar${novos > 1 ? 'es' : ''} novo${novos > 1 ? 's' : ''} montado${novos > 1 ? 's' : ''} com as peças do estúdio.`);
        lista_html();
        atualiza(false);
    }
    window.cenografar = cenografar;
    async function dirigir(sample, aviso = () => { }) {
        await DIRECAO.carregou;
        const L = lista;
        if (!L.length)
            return;
        const linhas = L.map((c, i) => `${i + 1} | ${c.fala} | ${c.mundo} | ${c.p1}${c.p2 ? ' + ' + c.p2 : ''}`).join('\n');
        aviso('Direção de arte: lendo o roteiro cena por cena...');
        let j = null;
        for (let t = 0; t < 2 && !Array.isArray(j); t++) {
            try {
                const r = await sample(`Você é o diretor de arte de um Short em desenho animado: cenários 3D e personagens 2D. Para CADA cena abaixo, diga o que precisa aparecer na imagem para mostrar exatamente o que a fala diz e o que a história implica naquele momento. Quem assiste tem de VER o que está sendo dito.

CENAS (número | fala | cenário atual | personagem):
${linhas}

ANTES de responder, acompanhe a história como um filme contínuo e anote, cena a cena, o ESTADO do personagem principal: onde ele está (fora ou dentro de cada lugar), a postura (em pé, sentado, deitado, dormindo) e o tamanho. Cada estado continua igual na cena seguinte até a fala dizer que mudou. Exemplos: "chegou em casa", "chegou na porta de casa" ou "abriu a porta" (vindo de fora) = cenário "frente_casa" (fachada da casa com a porta, que abre sozinha na cena); só depois de "entrou" o cenário vira "casa". Nunca coloque porta ou casa como item no meio da rua. "Estava dormindo" = deitado; ele só fica em pé quando a fala disser que levantou. "Sentou no banco" = sentado em cima do banco, até levantar. "Pegou o ônibus" = o ônibus aparece grande, do tamanho real.

Regras:
- "mundo": o cenário da cena, coerente com o estado acima. Use só: ${Object.keys(MUNDOS).join(', ')}.
- "postura": em_pe, sentado, deitado ou dormindo, sempre preenchida e coerente com o estado.
- "escala": tamanho do personagem principal (1 = normal, 0.12 = do tamanho de uma formiga, 2.6 = gigante). Mude só quando a história mudar e mantenha nas cenas seguintes até mudar de novo.
- "trecho" (OBRIGATÓRIO em cada item): copie as palavras EXATAS da fala (desta cena ou de uma das 3 anteriores) que pedem aquele item. Se não houver palavras na fala que peçam o item, NÃO peça o item. O estúdio confere isso: item sem apoio na fala é retirado.
- Cenários dramáticos (lua, marte, espaco, sistema_solar, neve, deserto, tempestade, chuva, ventania) e "efeito" (chuva, neve, vento, estrelas...) só com motivo claro na fala; sem motivo, não use.
- "itens": só coisas CONCRETAS e VISÍVEIS que a fala cita ou que precisam estar na cena para ela fazer sentido (no máximo 3 por cena; menos é mais: o cenário já mostra o lugar, não repita o que o cenário já tem e não invente enfeites). Na dúvida, deixe a lista vazia. Nunca coisas abstratas: "trabalho da escola" vira "caderno" ou "livro"; "ideia" não vira item; "tênis" (calçado) só se for para aparecer de verdade. Onde ele senta ou deita (banco, cadeira, sofá, cama) entra com "onde":"embaixo". Veículos de rua (ônibus, carro, moto, bicicleta) aparecem sempre andando NA RUA, vindo na direção da câmera ou indo embora (nunca atravessando a tela de lado); o cenário tem de ter rua (cidade, bairro, centro, transito, estrada). Veículos e prédios têm tamanho real grande em relação ao personagem (um ônibus tem cerca de 2 vezes a altura de uma pessoa). Cada item: "nome" curto em português, um substantivo (ex.: "grama", "poça", "formiga", "gota de chuva", "porta"); "tamanho" em múltiplos da altura do personagem principal NAQUELA cena (1 = da altura dele; se ele está do tamanho de uma formiga, a grama pode ter tamanho 3 e uma formiga de verdade tamanho 0.5); "onde": perto, esquerda, direita, atrás, em volta, céu ou frente; "qtd" (1 a 12) e "arranjo": "fila" ou "espalhado" quando houver vários.
- VERSÃO DERIVADA de alguém (reflexo no espelho, sombra, clone/gêmeo, estátua, fantasma) é o PRÓPRIO desenho dele transformado: peça os itens "espelho", "sombra do personagem", "clone do personagem", "estátua do personagem" ou "fantasma do personagem" (para um bicho ou o segundo personagem, diga o nome: "sombra do gato"). Nunca invente esses itens como objeto 3D, poça ou mancha.
- REGRA DO ESTÚDIO: o cenário e os objetos são 3D; todo SER VIVO (gente, bicho, inseto, peixe, ave) é desenho 2D no traço dos personagens. Pode pedir bichos como itens (formiga, joaninha, peixe, passarinho, abelha...): eles aparecem em 2D.
- "onde" também aceita "embaixo" (debaixo do personagem: onde ele está sentado ou deitado).
- VEÍCULOS (avião, helicóptero, barco, carro, moto...) existem em 4 ângulos: de lado (direita e esquerda), de frente e de costas. Opcional no item: "vista":"frente" (vindo na direção da câmera), "tras" (indo embora, de costas) ou "lado". Sem "vista", o estúdio escolhe pela fala ("se aproximando", "foi embora", "cruzou o céu"). Carros e motos de rua sempre sobem ou descem a rua (frente ou costas).
- "efeito" (opcional): chuva, gotas_gigantes, neve, vento, folhas, brasas, estrelas, vagalumes ou poeira.
- Cenas sem nada novo para mostrar podem repetir os itens da cena anterior, para manter a continuidade.
Itens que o estúdio já tem prontos (prefira estes nomes): ${DIRECAO.catalogo().join(', ')}. Pode pedir qualquer outro objeto: ele será criado.

Responda SOMENTE com JSON, uma entrada por cena, todas as ${L.length} cenas: [{"cena":1,"mundo":"...","escala":1,"postura":"em_pe","itens":[{"nome":"...","trecho":"palavras exatas da fala","tamanho":1,"onde":"perto","qtd":1,"arranjo":""}],"efeito":""}]`, { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'arte' });
                j = lerJSON(r.text);
            }
            catch (e) {
                if (e && (e.code === 'not_granted' || e.code === 'rate_limited'))
                    break;
            }
        }
        const V = window.VALIDA.direcao(j, L.length, MUNDOS);
        window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(V.problemas);
        if (!V.dados.length) {
            aviso('A direção de arte não respondeu; seguindo com as cenas como estão.');
            return;
        }
        const nomes = [];
        for (const d of V.dados) {
            const c = L[d.cena - 1];
            if (!c)
                continue;
            if (d.mundo && !c._custom) {
                if (window.CONFORME.mundoOk(d.mundo, c.mundo, L, d.cena - 1))
                    c.mundo = d.mundo;
                else
                    window.PROBLEMAS_IA.push(`conformidade, cena ${d.cena}: não troquei o cenário para "${d.mundo}" (a fala não fala disso)`);
            }
            if (d.escala)
                c.escala = d.escala;
            c.vis = { itens: d.itens, efeito: d.efeito, postura: d.postura };
        }
        {
            const R = window.CONFORME.todas(L);
            window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(R.problemas);
            if (R.removidos.length)
                aviso(`Conferi o roteiro técnico: tirei ${R.removidos.length} item(ns) que a fala não pede.`);
        }
        L.forEach((c) => ((c.vis && c.vis.itens) || []).forEach((x) => nomes.push(x.nome)));
        await criaReceitas(sample, nomes, aviso);
        lista_html();
        atualiza(false);
    }
    window.criaReceitas = criaReceitas;
    window.dirigir = dirigir;
    // ---------- COORDENADOR: olha os quadros de todas as cenas e confere se fazem sentido, se é o que foi pedido e se não há excesso ----------
    const POR_FOLHA = 8;
    async function folhas(idx) {
        const sem = window.SEM_LEGENDA;
        window.SEM_LEGENDA = true;
        const F = [];
        try {
            for (let k = 0; k < idx.length; k += POR_FOLHA) {
                const g = document.createElement('canvas');
                g.width = 1080;
                g.height = 960;
                const c = g.getContext('2d');
                c.fillStyle = '#fff';
                c.fillRect(0, 0, 1080, 960);
                idx.slice(k, k + POR_FOLHA).forEach((i, j) => {
                    try {
                        renderFrame(quadroDe(i));
                    }
                    catch (e) {
                        console.error(e);
                    }
                    const x = (j % 4) * 270, y = (j >> 2) * 480;
                    c.drawImage(out, x, y, 270, 480);
                    c.fillStyle = 'rgba(0,0,0,.78)';
                    c.fillRect(x, y, 70, 42);
                    c.fillStyle = '#fff';
                    c.font = 'bold 30px sans-serif';
                    c.fillText(String(i + 1), x + 9, y + 32);
                    c.strokeStyle = '#fff';
                    c.lineWidth = 4;
                    c.strokeRect(x, y, 270, 480);
                });
                F.push(await new Promise(r => g.toBlob(r, 'image/jpeg', .84)));
                await dorme(0);
            }
        }
        finally {
            window.SEM_LEGENDA = sem;
        }
        return F;
    }
    const descreve = (i) => {
        const c = lista[i], v = c.vis || {}, nm = (k) => k ? ((CHARS[k] && CHARS[k].nome) || k) : '';
        return `${i + 1} | fala: "${c.fala || ''}" | cenário: ${c.mundo}${(window.CENOGRAFO.CENARIOS[c.mundo] || { elementos: null }).elementos ? ' (cenário criado com: ' + window.CENOGRAFO.CENARIOS[c.mundo].elementos.map((e) => e.nome).join(', ') + ')' : ''} | personagens: ${[nm(c.p1), nm(c.p2)].filter(Boolean).join(' + ') || '-'} | postura: ${v.postura || '-'} | tamanho: ${c.escala || 1} | itens: ${(v.itens || []).map((x) => x.nome).join(', ') || '-'}${v.efeito ? ' | efeito: ' + v.efeito : ''}`;
    };
    function aplicaCoord(d) {
        const c = lista[(+d.cena || 0) - 1];
        if (!c)
            return null;
        const v = c.vis || (c.vis = { itens: [], efeito: '', postura: '' });
        v.itens = v.itens || [];
        const nk = (x) => DIRECAO.chaveDe(String(x || '')), arr = (x) => Array.isArray(x) ? x : [];
        let mudou = false;
        const refazer = [];
        // deformado: se foi criado pela IA, apaga a receita e cria de novo; se é peça pronta, tira da cena
        for (const n of arr(d.deformado)) {
            const k = nk(n);
            if (DIRECAO.RECEITAS[k]) {
                DIRECAO.apaga(k);
                refazer.push(String(n));
                mudou = true;
            }
            else
                d.remover = [...arr(d.remover), n];
        }
        const tira = new Set(arr(d.remover).map(nk));
        if (tira.size) {
            const antes = v.itens.length;
            v.itens = v.itens.filter((x) => !tira.has(nk(x.nome)));
            if (v.itens.length !== antes)
                mudou = true;
        }
        for (const x of arr(d.adicionar).slice(0, 2)) {
            if (!x || !x.nome || v.itens.length >= 3 || v.itens.some((y) => nk(y.nome) === nk(x.nome)))
                continue;
            v.itens.push({ nome: String(x.nome).slice(0, 40), tamanho: +x.tamanho > 0 ? +x.tamanho : 0, onde: String(x.onde || 'perto').slice(0, 20), qtd: Math.max(1, Math.min(12, +x.qtd || 1)), arranjo: '' });
            refazer.push(String(x.nome));
            mudou = true;
        }
        if (d.mundo && !c._custom && MUNDOS[d.mundo] && d.mundo !== c.mundo && window.CONFORME.mundoOk(d.mundo, c.mundo, lista, (+d.cena || 0) - 1)) {
            c.mundo = d.mundo;
            mudou = true;
        }
        if (/^(em_pe|sentado|deitado|dormindo)$/.test(d.postura || '') && d.postura !== v.postura) {
            v.postura = d.postura;
            mudou = true;
        }
        const e = +d.escala;
        if (e > 0 && e < 20 && Math.abs(e - (+c.escala || 1)) > .01) {
            c.escala = Math.round(e * 100) / 100;
            mudou = true;
        }
        if (d.tirar_p2 === true && c.p2) {
            c.p2 = '';
            mudou = true;
        }
        {
            const rc = window.CENOGRAFO.CENARIOS[c.mundo];
            const fora = arr(d.remover_cenario).map((x) => String(x || '').trim().toLowerCase());
            if (rc && fora.length) {
                const antes = rc.elementos.length;
                rc.elementos = rc.elementos.filter((e) => !fora.includes(String(e.nome).toLowerCase()));
                if (rc.elementos.length !== antes) {
                    window.CENOGRAFO.instala(rc);
                    window.CENOGRAFO.registra(rc);
                    window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(`coordenador: tirei do cenário "${rc.nome}": ${fora.join(', ')}`);
                    mudou = true;
                }
            }
        }
        if (typeof d.efeito === 'string' && d.efeito !== (v.efeito || '') && /^(|chuva|gotas_gigantes|neve|vento|folhas|brasas|estrelas|vagalumes|poeira)$/.test(d.efeito)) {
            v.efeito = d.efeito;
            mudou = true;
        }
        {
            const R = window.CONFORME.cena(lista, (+d.cena || 0) - 1);
            if (R.removidos.length) {
                window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(R.problemas);
                const rm = new Set(R.removidos.map(String));
                for (let k = refazer.length - 1; k >= 0; k--)
                    if (rm.has(refazer[k]))
                        refazer.splice(k, 1);
                mudou = true;
            }
        }
        return mudou ? { refazer } : null;
    }
    async function coordenar(sample, tema, aviso = () => { }, progresso = () => { }) {
        await DIRECAO.carregou;
        if (!lista.length)
            return null;
        lista.forEach(c => { delete c._alerta; });
        const semSolucao = [];
        const L0 = await sample.limits().catch(() => null), maxImg = L0 && L0.images ? Math.max(1, Math.min(L0.images.maxCount || 1, 6)) : 0;
        if (!maxImg) {
            aviso('Coordenador indisponível: nenhuma IA conectada vê imagens; seguindo sem a revisão.');
            window.COORDENADOR = { corrigidas: 0, notas: [], fiel: true, motivo: '', sem: [], pulado: 'nenhuma IA conectada vê imagens' };
            return window.COORDENADOR;
        }
        const historia = lista.map(c => c.fala || '').join(' ').replace(/\s+/g, ' ').slice(0, 6000), histCurta = historia.slice(0, 450) + '...'; // a história inteira só vai na 1ª chamada; as outras recebem o começo (o contexto de cada cena já vem na lista)
        let alvo = lista.map((_, i) => i);
        const corrigidas = new Set(), notas = [];
        let fiel = true, motivo = '', feitas = 0, total = 0;
        for (let rodada = 0; rodada < 2 && alvo.length; rodada++) {
            aviso(rodada ? `Coordenador: conferindo de novo ${alvo.length} cena${alvo.length > 1 ? 's' : ''} corrigida${alvo.length > 1 ? 's' : ''}...` : 'Coordenador: olhando cada cena...');
            const F = await folhas(alvo), proximas = new Set(), refazer = [];
            total += Math.ceil(F.length / maxImg);
            let fatal = false;
            const tarefas = [];
            for (let k = 0; k < F.length; k += maxImg) {
                const aqui = alvo.slice(k * POR_FOLHA, (k + maxImg) * POR_FOLHA);
                const pedido = `Você é o COORDENADOR de qualidade de um Short em desenho animado (personagens 2D com contorno preto sobre cenários 3D). Seu trabalho é garantir que o vídeo faça sentido e seja exatamente o que o usuário pediu.

PEDIDO DO USUÁRIO (tema): "${tema || '(sem tema)'}"
${k === 0 && rodada === 0 ? 'HISTÓRIA NARRADA INTEIRA' : 'COMEÇO DA HISTÓRIA (só para contexto)'}: ${k === 0 && rodada === 0 ? historia : histCurta}${window.CEREBRO_REL && window.CEREBRO_REL.pendentes && window.CEREBRO_REL.pendentes.length ? `
O cérebro do estúdio (que revisa o roteiro por regras) ainda vê: ${window.CEREBRO_REL.pendentes.slice(0, 6).join('; ')}.` : ''}

As imagens são folhas com um quadro de cada cena; o número da cena está no canto de cima de cada quadro. Para cada cena, o que deveria aparecer:
${aqui.map(descreve).join('\n')}

Confira cada quadro com rigor, comparando a imagem com a fala daquela cena e com as cenas anteriores. Aponte só problemas REAIS e visíveis:
1. desconexo: a imagem contradiz a fala ou a continuidade (diz que dorme e está em pé; diz que está dentro de casa e o cenário é a rua; diz que sentou e não há onde sentar);
2. excesso: objeto que a fala não pede e que polui ou confunde a cena;
3. sem sentido: coisa que não existe naquele lugar, flutuando, fora de escala, no lugar errado (porta no meio da rua, veículo em cima da calçada, objeto atravessando outro), mão que não encosta no que segura, placa, etiqueta ou texto em cima de um rosto;
4. deformado: objeto malfeito, irreconhecível ou distorcido;
5. faltando: algo essencial que a fala diz e não aparece.
REGRAS DO DONO DO ESTÚDIO (cobre todas, em toda cena, com a mesma exigência):
- Cada cena tem de ter NEXO com a fala e com a cena anterior: lugar, postura, tamanho e quem está presente seguem a história, sem pular.
- Nada de alucinação: não pode aparecer coisa que não existe, que ninguém citou, sem sentido ou fora de lugar. Na dúvida, remova.
- Tudo o que o pedido do usuário e as falas citam como coisa concreta TEM de aparecer, reconhecível e no tamanho certo (adicione se faltar).
- Veículos (carro, ônibus, moto, bicicleta) só andam NA RUA, no centro da pista, subindo ou descendo (de frente ou de costas para a câmera); nunca na calçada, nunca atravessando de lado, nunca em cenário sem rua.
- Quem senta precisa de onde sentar (banco, cadeira, sofá) e o banco de praça fica na grama, nunca no caminho de pedestres. Quem dorme está deitado.
- Porta de casa vista de fora é o cenário frente_casa; nunca porta ou casa solta no meio da rua. Dentro de casa não aparece porta da rua.
- Nada de palavras ou rótulos escritos soltos na cena, nem objeto deformado, cortado ou flutuando.
- Cenário e objetos são 3D; todo ser vivo (gente, bicho, inseto, peixe, ave) é desenho 2D com contorno preto, no mesmo traço dos personagens. Ser vivo em 3D, em emoji ou num estilo diferente está errado: marque em "deformado".${window.ESTILOS ? window.ESTILOS.coordCtx() : ''}
Cenários disponíveis: ${Object.keys(MUNDOS).join(', ')}.
Para uma fala que cita reflexo no espelho, sombra, clone, estátua ou fantasma de alguém, a correção é adicionar o item "espelho", "sombra do personagem", "clone do personagem", "estátua do personagem" ou "fantasma do personagem" (o estúdio desenha o próprio personagem transformado). Uma sombra que aparece como poça ou mancha, ou um espelho vazio, está ERRADO: marque em "deformado" e adicione o item certo. Se o problema NÃO tem correção com os campos abaixo (a fala pede algo que o estúdio não sabe mostrar), NÃO invente: coloque a cena em "sem_solucao".
Corrija usando SÓ estes campos: "remover" (nomes exatos de itens da lista da cena), "deformado" (nomes exatos de itens malfeitos), "adicionar" ([{"nome","onde","tamanho"}], no máximo 2, só o essencial; tamanho em múltiplos da altura do personagem, 0 = natural), "mundo", "postura" (em_pe, sentado, deitado, dormindo), "escala" (tamanho do personagem: 1 normal), "tirar_p2" (true se o segundo personagem não deveria estar ali), "efeito", "remover_cenario" (nomes exatos dos elementos de um cenário CRIADO que ficaram estranhos, sobrepostos ou sem sentido para o lugar).
${rodada === 0 && k === 0 ? 'Diga também se a história como um todo atende ao pedido do usuário ("fiel": true ou false) e, se não, o motivo em uma frase.' : ''}
Responda SOMENTE com JSON: {"fiel":true,"motivo":"","sem_solucao":[{"cena":5,"problema":"o que a fala pede e o estúdio não mostra"}],"cenas":[{"cena":3,"problema":"frase curta","remover":[],"deformado":[],"adicionar":[],"mundo":"","postura":"","escala":0,"tirar_p2":false}]}. Inclua só as cenas com problema. Se está tudo certo, "cenas": [].`;
                tarefas.push(async () => {
                    let j = null;
                    if (fatal)
                        return { aqui, j };
                    try {
                        const r = await sample(pedido, { images: F.slice(k, k + maxImg), modelTier: 'default', cache: false, nivel: 'forte', etapa: 'coordenador', revisaDe: 'arte', espalha: true });
                        j = lerJSON(r.text);
                    }
                    catch (e) {
                        if (e && ['not_granted', 'rate_limited', 'images_unavailable', 'sampling_disabled', 'not_declared', 'capability_disabled'].includes(e.code)) {
                            if (!fatal)
                                aviso('O coordenador parou: ' + (e.code === 'rate_limited' ? 'muitos pedidos seguidos.' : 'sem permissão para ver imagens.'));
                            fatal = true;
                        }
                    }
                    feitas++;
                    progresso(feitas / Math.max(total, 1));
                    return { aqui, j };
                });
            }
            const resultados = await window.emParalelo(tarefas, window.IA_LOCAL ? 3 : 2);
            if (fatal)
                alvo = [];
            for (const { aqui, j: jBruto } of resultados) {
                if (!jBruto || typeof jBruto !== 'object')
                    continue;
                const Vc = window.VALIDA.coordenador(jBruto, lista.length, MUNDOS), j = Vc.dados;
                window.PROBLEMAS_IA = (window.PROBLEMAS_IA || []).concat(Vc.problemas);
                if (rodada === 0 && j.fiel === false) {
                    fiel = false;
                    motivo = String(j.motivo || '').slice(0, 300);
                }
                for (const x of (Array.isArray(j.sem_solucao) ? j.sem_solucao : [])) {
                    const i = (+x.cena || 0) - 1, c = lista[i];
                    if (c && x.problema && !semSolucao.some(y => y.i === i)) {
                        c._alerta = String(x.problema).slice(0, 160);
                        semSolucao.push({ i, t: `Cena ${i + 1}: ${c._alerta}` });
                    }
                }
                for (const d of (Array.isArray(j.cenas) ? j.cenas : [])) {
                    const i = (+d.cena || 0) - 1;
                    if (!aqui.includes(i))
                        continue;
                    const m = aplicaCoord(d);
                    if (m) {
                        corrigidas.add(i);
                        proximas.add(i);
                        refazer.push(...m.refazer);
                        if (d.problema)
                            notas.push(`Cena ${i + 1}: ${String(d.problema).slice(0, 140)}`);
                    }
                }
            }
            if (refazer.length)
                await criaReceitas(sample, refazer, aviso);
            if (proximas.size) {
                lista_html();
                atualiza(false);
            }
            alvo = [...proximas].sort((a, b) => a - b);
        }
        window.COORDENADOR = { corrigidas: corrigidas.size, notas, fiel, motivo, sem: semSolucao.map(x => x.t) };
        return window.COORDENADOR;
    }
    window.coordenar = coordenar;
    // ---------- o fluxo ----------
    async function criarVideo(desdeSB) {
        if (window.PIPE)
            return;
        const tema = $('#tema').value.trim();
        $('#pipeErro').hidden = true;
        if (!desdeSB && tema.length < 3) {
            erro('Escreva o tema do vídeo.');
            $('#tema').focus();
            return;
        }
        const sample = desdeSB || assist !== 'claude' ? true : await pedeClaude();
        if (!sample) {
            erro('A criação automática só funciona com uma IA conectada (botão Conectar IA, no topo). Neste aparelho, troque o assistente para ChatGPT no canto de cima.');
            return;
        }
        window.PIPE = true;
        cancelaAuto();
        para();
        clearTimeout(previaT);
        etapa = '';
        alvo = 0;
        mostrado = 0;
        pinta();
        $('#ideias').hidden = true;
        $('#msgIdeias').textContent = '';
        $('#pronto').hidden = true;
        $('#pipe').hidden = false;
        $('#criarVideo').disabled = true;
        $('#criarVideo').textContent = 'Criando o vídeo...';
        giro = setInterval(tique, 200);
        ouve();
        let pSug = null, refeito = false;
        window.zeraIAUSO();
        window.PROBLEMAS_IA = [];
        $('#relIA').textContent = '';
        window.NOTA_ROTEIRO = '';
        window.COORDENADOR = null;
        window.CEREBRO_REL = null;
        if (window.CEREBRO && CEREBRO.relatorio)
            CEREBRO.relatorio(null);
        try {
            for (;;) {
                if (!desdeSB) {
                    // 1 e 2: história e cenas
                    if (assist !== 'claude') {
                        vai('historia', .05, 'Esperando a resposta do ' + NOMES[assist] + '...');
                        const r = await externo();
                        if (r !== 'ok')
                            throw new Error('Criação cancelada.');
                        vai('cenas', 1, 'Cenas criadas.');
                    }
                    else {
                        vai('historia', .02, 'Escrevendo a história...');
                        $('#msgia').className = '';
                        $('#msgia').textContent = '';
                        await $('#gera').onclick();
                        if ($('#msgia').className !== 'ok' || CENAS.length < 20)
                            throw new Error($('#msgia').textContent || 'Não consegui criar as cenas.');
                    }
                    pSug = geraSugestao();
                    const sampleArte = await pedeClaude();
                    // cérebro: revisa o roteiro (tempos, cenários e expressões pelo texto, gancho, pergunta final) antes da arte
                    if (window.CEREBRO && CEREBRO.revisaRoteiro) {
                        vai('arte', .01, 'Cérebro: revisando o roteiro...');
                        window.CEREBRO_REL = await CEREBRO.revisaRoteiro(!!sampleArte && assist === 'claude', (t) => { $('#pipeEtapa').textContent = t; });
                    }
                    // direção de arte: precisa da IA; sem ele, as cenas seguem como estão
                    if (sampleArte) {
                        vai('arte', .02, 'Cenógrafo: planejando os lugares...');
                        try {
                            await cenografar(sampleArte, (t) => { $('#pipeEtapa').textContent = t; });
                        }
                        catch (e) {
                            console.error(e);
                        }
                        vai('arte', .05, 'Direção de arte: lendo o roteiro...');
                        let na = 0;
                        await dirigir(sampleArte, (t) => { $('#pipeEtapa').textContent = t; vai('arte', Math.min(.9, (na += .2)), null); });
                        // coordenador: revisa as imagens; se a história não atende ao pedido, refaz o roteiro uma vez
                        vai('coord', .02, 'Coordenador: olhando cada cena...');
                        const rel = await coordenar(sampleArte, tema, (t) => { $('#pipeEtapa').textContent = t; }, (p) => vai('coord', .05 + .9 * p, null));
                        if (rel && !rel.fiel && !refeito && assist === 'claude') {
                            refeito = true;
                            window.NOTA_ROTEIRO = rel.motivo || 'a história não atende ao pedido';
                            vai('coord', .1, 'Coordenador: a história não ficou como você pediu. Refazendo o roteiro...');
                            alvo = 0;
                            mostrado = 0;
                            etapa = '';
                            pinta();
                            continue;
                        }
                        window.NOTA_ROTEIRO = '';
                        if (window.CEREBRO && CEREBRO.relatorio)
                            CEREBRO.relatorio(rel);
                        if (rel)
                            vai('coord', 1, rel.corrigidas ? `Coordenador: ${rel.corrigidas} cena${rel.corrigidas > 1 ? 's' : ''} corrigida${rel.corrigidas > 1 ? 's' : ''}.` : 'Coordenador: tudo certo.');
                    }
                }
                desdeSB = false;
                // storyboard: a voz já vai sendo gravada enquanto você revisa
                if (!window.ESTILOS?.semVoz()) {
                    piperAtivo = true;
                    if (!$('#narrAuto').checked)
                        piperSig = '';
                    agendaPiperAuto();
                }
                if (!$('#revisarSB').checked)
                    break;
                vai('story', .1, 'Desenhando o storyboard...');
                $('#sb').hidden = false;
                $('#sbEd').hidden = true;
                sbSel = -1;
                await desenhaSB();
                vai('story', .5, 'Revise o storyboard e toque em Aprovar');
                $('#sb').scrollIntoView({ block: 'start', behavior: 'smooth' });
                const r = await aprovacao();
                $('#sb').hidden = true;
                if (r === 'ok')
                    break;
                alvo = 0;
                mostrado = 0;
                etapa = '';
                pinta(); // refazer o roteiro: volta ao começo
            }
            // 3: voz (no aparelho); a pergunta final pode ser trocada pela IA, e aí a voz é refeita
            const semVoz = !!window.ESTILOS?.semVoz();
            vai('voz', semVoz ? 1 : 0, semVoz ? 'Este estilo não tem narração: só música e texto na tela.' : 'Preparando a voz...');
            if (!semVoz)
                piperAtivo = true;
            const vozPronta = () => !window.__pergPend && !piperOcupado && !gerando && audBuf && sigFalas() === piperSig;
            const ok = semVoz || await espera(vozPronta, 8 * 60e3, () => { if (!piperOcupado && !window.__pergPend && sigFalas() !== piperSig)
                agendaPiperAuto(); });
            if (!ok)
                throw new Error('A voz não ficou pronta: ' + ($('#msgaud').textContent || 'tempo esgotado') + '.');
            // 4: vídeo, quadro a quadro, com música e efeitos
            vai('video', 0, 'Montando o vídeo...');
            const pr = setInterval(() => { if (exportando) {
                const p = +$('#prog').value || 0;
                vai('video', .04 + .94 * p, 'Montando o vídeo...');
            } }, 300);
            window.__ultimoMP4 = null;
            cancela = false;
            try {
                await exportar(true);
            }
            finally {
                clearInterval(pr);
            }
            if (!window.__ultimoMP4)
                throw new Error($('#msgexp').textContent || 'A gravação do vídeo não terminou.');
            vai('video', 1, 'Pronto!');
            alvo = 100;
            tique();
            if (pSug)
                await Promise.race([pSug, dorme(8000)]);
            mostraSugestao();
            const v = $('#videoFinal');
            if (v.src && v.src.startsWith('blob:'))
                URL.revokeObjectURL(v.src);
            v.src = URL.createObjectURL(window.__ultimoMP4);
            $('#msgFinal').textContent = `${(QUADROS / 30).toFixed(1).replace('.', ',')} s, ${(window.__ultimoMP4.size / 1048576).toFixed(1).replace('.', ',')} MB. Ficou guardado em Meus vídeos.` + (window.COORDENADOR && window.COORDENADOR.pulado ? ` ATENÇÃO: o coordenador NÃO rodou (${window.COORDENADOR.pulado}).` : window.COORDENADOR ? (window.COORDENADOR.corrigidas ? ` O coordenador corrigiu ${window.COORDENADOR.corrigidas} cena${window.COORDENADOR.corrigidas > 1 ? 's' : ''}.` : ' O coordenador revisou todas as cenas.') : '');
            $('#relIA').textContent = window.relatorioIA();
            window.__relProblemas = montaRelProblemas();
            await window.guardaMeuVideo(window.__ultimoMP4);
            await dorme(500);
            $('#pipe').hidden = true;
            $('#pronto').hidden = false;
            $('#pronto').scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
        catch (e) {
            console.error(e);
            $('#pipe').hidden = true;
            $('#sb').hidden = true;
            erro('Não deu certo: ' + ((e && e.message) || String(e)) + ' Toque em Criar vídeo para tentar de novo.');
        }
        finally {
            clearInterval(giro);
            if (obs)
                obs.disconnect();
            window.PIPE = false;
            sbResolve = null;
            extResolve = null;
            $('#externo').hidden = true;
            $('#criarVideo').disabled = false;
            $('#criarVideo').textContent = 'Criar vídeo';
        }
    }
    $('#criarVideo').onclick = () => criarVideo(false);
    $('#ajustaSB').onclick = () => { if (!lista.some(c => c.fala))
        return; $('#revisarSB').checked = true; criarVideo(true); };
    $('#tema').addEventListener('keydown', (e) => { if (e.key === 'Enter') {
        e.preventDefault();
        criarVideo(false);
    } });
    $('#outroVideo').onclick = () => { $('#pronto').hidden = true; $('#tema').value = ''; $('#tema').focus(); };
    $('#sorteiaTema2').onclick = () => { const todos = Object.values(TEMAS).flat(); $('#tema').value = limpaTema(todos[Math.floor(Math.random() * todos.length)]); };
    $('#baixarFinal').onclick = async () => {
        const b = window.__ultimoMP4, m = $('#msgFinal');
        if (!b)
            return;
        let dl = null;
        try {
            dl = window.claude?.use ? await claude.use('downloads') : null;
        }
        catch (e) { }
        if (dl) {
            try {
                await dl.save({ filename: 'short-cartoon.mp4', data: b });
                m.textContent = 'Confirme o salvamento do vídeo.';
                return;
            }
            catch (e) {
                if (e && e.code === 'declined') {
                    m.textContent = 'Você não confirmou o salvamento. Toque de novo para tentar.';
                    return;
                }
            }
        }
        const bu = $('#baixaUltimo');
        if (bu)
            bu.click();
        else
            m.textContent = 'Segure o vídeo acima e escolha baixar.';
    };
    $('#avancado').addEventListener('toggle', () => { if ($('#avancado').open)
        agendaPrevia(); });
}
// timbre (mudança de tom) só existe nas vozes Piper; nas Kokoro ele piora a voz
{
    const ajusta = () => { const k = $('#vozModelo').value.startsWith('kokoro') || $('#vozModelo').value === 'antonio'; $('#rotTom').hidden = k; $('#rotEmo').hidden = k; };
    $('#vozModelo').addEventListener('change', ajusta);
    ajusta();
}
// ===== UM SÓ LUGAR: o Estúdio completo (motor antigo) e o Motor novo na mesma página =====
{
    const main = document.querySelector('main'), quadro = document.getElementById('novoInline'), fr = document.getElementById('novoFrame'), ba = document.getElementById('modoAntigo'), bn = document.getElementById('modoNovo');
    const modo = (n) => { if (!main || !quadro)
        return; main.hidden = n; quadro.hidden = !n; ba.classList.toggle('on', !n); bn.classList.toggle('on', n); ba.setAttribute('aria-current', n ? 'false' : 'page'); bn.setAttribute('aria-current', n ? 'page' : 'false'); if (n && !fr.getAttribute('src'))
        fr.setAttribute('src', 'novo/index.html' + (location.search.includes('modo=novo') ? location.search.replace('modo=novo', '').replace(/^\?&?/, '?').replace(/\?$/, '') : '')); window.scrollTo(0, 0); };
    if (ba && bn) {
        ba.addEventListener('click', (e) => { e.preventDefault(); modo(false); });
        bn.addEventListener('click', (e) => { e.preventDefault(); modo(true); });
        window.addEventListener('message', (e) => { if (e.data === 'modo-antigo')
            modo(false); });
        if (/[?&]modo=novo/.test(location.search))
            modo(true);
    }
}
