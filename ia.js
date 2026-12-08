"use strict";
// ia.js — conector de IA para rodar o Estúdio FORA do Claude (no seu computador).
// Dentro do Claude este arquivo não faz nada: o Estúdio usa o próprio Claude.
// Fora dele, cria a mesma interface que o resto do Estúdio já usa (claude.use('sample') e claude.use('downloads')),
// mas falando com ChatGPT (OpenAI), Gemini (Google), Llama 3.3 70B (Groq), OpenRouter (login) ou Ollama local (Gemma 3).
// A chave fica guardada só neste aparelho (localStorage). Nunca publique esta pasta com uma chave dentro.
(function () {
    if (window.claude && window.claude.use)
        return; // está dentro do Claude: nada a fazer
    window.IA_LOCAL = true;
    const PROV = {
        openai: { nome: 'ChatGPT (OpenAI)', tipo: 'oai', base: 'https://api.openai.com/v1', modelo: 'gpt-4o-mini', visao: true, ondeChave: 'https://platform.openai.com/api-keys', pref: [/^gpt-4o-mini$/, /^gpt-4\.1-mini$/, /^gpt-5-mini$/, /^gpt-4o$/, /^gpt-/] },
        gemini: { nome: 'Gemini (Google)', tipo: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemini-2.5-flash', visao: true, ondeChave: 'https://aistudio.google.com/apikey', pref: [/^gemini-2\.5-flash$/, /^gemini-flash-latest$/, /^gemini-2\.0-flash$/, /^gemini-.*flash/, /^gemini-/] },
        gemma: { nome: 'Gemma 3 27B (Google, grátis, roda na nuvem)', tipo: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemma-3-27b-it', visao: true, semJSON: true, ondeChave: 'https://aistudio.google.com/apikey', pref: [/^gemma-3-27b/, /^gemma-3n/, /^gemma-3/, /gemma/], aviso: 'O Gemma não está liberado para essa chave; usei o Gemini Flash, que também é grátis.', alt: [/^gemini-2\.5-flash$/, /^gemini-flash-latest$/, /^gemini-.*flash/] },
        groq: { nome: 'Llama 3.3 70B (Groq)', tipo: 'oai', base: 'https://api.groq.com/openai/v1', modelo: 'llama-3.3-70b-versatile', visao: false, ondeChave: 'https://console.groq.com/keys', pref: [/llama-3\.3-70b/, /llama.*70b/, /llama-3\.1-8b/, /llama/] },
        openrouter: { nome: 'OpenRouter (entrar com login: GPT, Gemini, Llama, Gemma...)', tipo: 'oai', base: 'https://openrouter.ai/api/v1', modelo: 'openai/gpt-4o-mini', visao: true, login: true, ondeChave: 'https://openrouter.ai/keys' },
        ollama: { nome: 'Ollama no computador (Gemma 3; só no PC ou pelo Termux)', tipo: 'ollama', base: 'http://localhost:11434', modelo: 'gemma3', visao: true, semChave: true },
        outro: { nome: 'Outro compatível com a API da OpenAI', tipo: 'oai', base: '', modelo: '', visao: false }
    };
    const K = 'ssc_ia';
    const ler = () => { try {
        return JSON.parse(localStorage.getItem(K) || '{}') || {};
    }
    catch (e) {
        return {};
    } };
    const grava = (c) => { try {
        localStorage.setItem(K, JSON.stringify(c));
    }
    catch (e) { } if (ativoCx(c))
        guardaConexao(c); };
    let cfg = ler();
    // várias IAs conectadas ao mesmo tempo, em fila: quando uma chega no limite, o Estúdio passa para a próxima
    const LK = 'ssc_ia_lista', PK = 'ssc_ia_pausa', CK = 'ssc_ia_cont';
    const lerJ = (k, d) => { try {
        return JSON.parse(localStorage.getItem(k) || 'null') || d;
    }
    catch (e) {
        return d;
    } };
    const gravaJ = (k, v) => { try {
        localStorage.setItem(k, JSON.stringify(v));
    }
    catch (e) { } };
    const ativoCx = (c) => !!(c && c.prov && PROV[c.prov] && (PROV[c.prov].semChave || c.chave));
    const conf = (c = cfg) => ({ ...PROV[c.prov], base: (c.base || PROV[c.prov].base || '').replace(/\/+$/, ''), modelo: c.modelo || PROV[c.prov].modelo, visao: c.visao !== undefined ? !!c.visao : PROV[c.prov].visao });
    let LISTA = lerJ(LK, []).filter(ativoCx);
    if (!LISTA.length && ativoCx(cfg))
        LISTA = [{ ...cfg }];
    const guardaLista = () => gravaJ(LK, LISTA);
    // nível da IA: "leve" (rápida e barata: título, ideias, pergunta final) ou "forte" (história, cenas, direção de arte, revisão). Automático pelo nome do modelo; dá para mudar na fila.
    const LEVE = /(^|[-/_.])(lite|nano|mini|haiku|small|scout|instant)($|[-/_.:])|\b[1-9]b\b|gemma-3n/i;
    const nivelDe = (c) => c.nivel === 'topo' ? 'forte' : c.nivel && c.nivel !== 'auto' ? c.nivel : (LEVE.test(conf(c).modelo || '') ? 'leve' : 'forte');
    // força estimada da IA (0-100) pelo nome do modelo: tamanho em bilhões de parâmetros e família. É uma estimativa; "Mais forte" na fila força o topo.
    function forcaDe(c) {
        if (c.nivel === 'topo')
            return 100;
        const m = String(conf(c).modelo || '').toLowerCase();
        let f = 50;
        const b = m.match(/(\d{1,3})b\b/);
        if (b)
            f = Math.min(90, +b[1]);
        if (/(^|[-/_.])pro($|[-/_.:])|opus|sonnet|gpt-5(?!.*(mini|nano))|gpt-4o$|gpt-4\.1$|large|maverick|405b|ultra/.test(m))
            f = Math.max(f, 95);
        else if (/qwen3\.[5-9]|qwen[4-9]/.test(m))
            f = Math.max(f, 85); // famílias novas do Qwen (ex.: 3.8 27B) valem mais que um Qwen3 antigo maior
        else if (/flash(?!.*lite)|gpt-4o|gpt-4\.1|medium|llama-4|gpt-oss/.test(m))
            f = Math.max(f, 75);
        if (LEVE.test(m))
            f = Math.min(f, 30);
        return f;
    }
    const atual = (k) => LISTA.find((x) => x.prov === k);
    const ativo = () => LISTA.some(ativoCx);
    function guardaConexao(c) { const velho = atual(c.prov), novo = { ...c }; if (velho && velho.alts && velho.modelo === novo.modelo)
        novo.alts = velho.alts; if (velho && velho.nivel)
        novo.nivel = velho.nivel; LISTA = [novo, ...LISTA.filter((x) => x.prov !== c.prov)]; guardaLista(); }
    // ---------- utilidades ----------
    const erro = (code, message) => Object.assign(new Error(message), { code, message });
    const b64 = (blob) => new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = falha; r.readAsDataURL(blob); });
    const msgs = (input) => typeof input === 'string' ? [{ role: 'user', content: input }] : (input || []).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content) }));
    // JSON estruturado: descobre se o pedido termina pedindo JSON e se o formato é uma lista [ ... ] ou um objeto { ... }
    function formato(texto) {
        const t = String(texto), i = t.lastIndexOf('JSON');
        if (i < 0 || i < t.length - 1600)
            return null;
        const resto = t.slice(i), a = resto.indexOf('['), o = resto.indexOf('{');
        return { lista: a >= 0 && (o < 0 || a < o) };
    }
    const EMBRULHO = '\n\nResponda com um objeto JSON válido. Se o formato pedido for uma lista, devolva {"lista": [ ...a lista pedida... ]}.';
    function desembrulha(texto, fmt) {
        if (!fmt)
            return texto;
        let s = String(texto || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
        try {
            const j = JSON.parse(s);
            if (fmt.lista && j && !Array.isArray(j)) {
                const arr = Object.values(j).find(Array.isArray);
                if (arr)
                    return JSON.stringify(arr);
            }
            return JSON.stringify(j);
        }
        catch (e) {
            return texto;
        }
    }
    async function http(url, corpo, cab = {}) {
        let r;
        try {
            r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...cab }, body: JSON.stringify(corpo) });
        }
        catch (e) {
            throw erro('upstream_error', 'Sem conexão com ' + new URL(url).host + (/localhost|127\.0\.0\.1|:11434/.test(url) ? ' (o Ollama está aberto? veja LEIA-ME)' : ''));
        }
        const txt = await r.text();
        let j = null;
        try {
            j = JSON.parse(txt);
        }
        catch (e) { }
        if (!r.ok) {
            const m = (j && (j.error && (j.error.message || j.error) || j.message)) || txt.slice(0, 200);
            throw erro(r.status === 401 || r.status === 403 ? 'not_granted' : r.status === 429 ? 'rate_limited' : r.status === 413 ? 'prompt_too_large' : 'upstream_error', `${r.status}: ${typeof m === 'string' ? m : JSON.stringify(m)}`);
        }
        return j;
    }
    // ---------- descobrir quais modelos a chave realmente pode usar ----------
    const RUIM = /embed|whisper|tts|guard|moderation|dall|audio|realtime|transcribe|image|imagen|veo|aqa|learnlm|robotics|computer-use|-live|preview-\d|-exp|vision-preview/i;
    async function getJ(url, cab = {}) {
        let r;
        try {
            r = await fetch(url, { headers: cab });
        }
        catch (e) {
            throw erro('upstream_error', 'Sem conexão com ' + new URL(url).host);
        }
        const j = await r.json().catch(() => null);
        if (!r.ok)
            throw erro(r.status === 401 || r.status === 403 ? 'not_granted' : 'upstream_error', `${r.status}: ${(j && j.error && (j.error.message || j.error)) || 'erro'}`);
        return j;
    }
    async function listaModelos(f) {
        const p = PROV[f.prov], base = (f.base || p.base || '').replace(/\/+$/, '');
        if (p.tipo === 'gemini') {
            const j = await getJ(`${base}/models?pageSize=300`, { 'x-goog-api-key': f.chave });
            return (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => String(m.name).replace(/^models\//, '')).filter((id) => !RUIM.test(id));
        }
        if (p.tipo === 'ollama') {
            const j = await getJ(`${base}/api/tags`);
            return (j.models || []).map((m) => m.name);
        }
        const j = await getJ(`${base}/models`, { Authorization: 'Bearer ' + f.chave });
        return (j.data || j.models || []).map((m) => m.id || m.name).filter((id) => id && !RUIM.test(id));
    }
    function escolhe(ids, prefs) { for (const re of prefs || []) {
        const m = ids.filter((x) => re.test(x)).sort((a, b) => a.length - b.length || (a < b ? 1 : -1));
        if (m.length)
            return m[0];
    } return null; }
    // se o modelo escolhido não existe mais, acha outro que existe e já guarda
    async function conserta(f) {
        if (f.prov === 'openrouter') {
            const g = await gratisOR();
            if (!g.modelo && !g.ids.length)
                return null;
            const todos = g.todosIds || g.ids;
            if (f.modelo && todos.includes(f.modelo))
                return { modelo: f.modelo, ids: g.ids, igual: true };
            return { modelo: g.modelo, ids: g.ids, visao: g.visao, aviso: g.modelo ? 'Escolhi um modelo GRÁTIS' + (g.visao ? ' que vê imagens.' : ' (sem imagens: o coordenador fica desligado).') : '' };
        }
        const p = PROV[f.prov];
        if (!p.pref)
            return null;
        const ids = await listaModelos(f);
        if (!ids.length)
            return null;
        if (ids.includes(f.modelo))
            return { modelo: f.modelo, ids, igual: true };
        let novo = escolhe(ids, p.pref), aviso = '';
        if (!novo && p.alt) {
            novo = escolhe(ids, p.alt);
            aviso = p.aviso || '';
        }
        return novo ? { modelo: novo, ids, aviso } : { modelo: null, ids };
    }
    // OpenRouter: a lista de modelos é pública (sem chave). Acha os grátis e escolhe o melhor, de preferência um que veja imagens.
    async function gratisOR() {
        const j = await getJ('https://openrouter.ai/api/v1/models'), todos = (j.data || []).map((m) => ({ id: m.id, ctx: m.context_length || 0,
            grat: (m.pricing && String(m.pricing.prompt) === '0' && String(m.pricing.completion) === '0') || /:free$/.test(m.id || ''),
            img: ((m.architecture && m.architecture.input_modalities) || []).includes('image'), txt: ((m.architecture && m.architecture.output_modalities) || ['text']).includes('text') }))
            .filter((m) => m.id && m.txt && !RUIM.test(m.id) && !/\bbeta\b/.test(m.id));
        const g = todos.filter((m) => m.grat && m.ctx >= 16000);
        if (!g.length)
            return { ids: todos.map((m) => m.id), modelo: null };
        const prefImg = [/qwen3\.[5-9]/, /gemini.*flash/, /gemma-3-27b/, /llama-4/, /mistral-small/, /qwen.*vl/, /gemma-3/, /./], prefTxt = [/qwen3\.[5-9]/, /llama-3\.3-70b/, /deepseek.*(v3|chat)/, /qwen.*(72|32)b/, /gpt-oss/, /mistral/, /gemma-3/, /llama/, /./];
        const pick = (L, prefs) => { for (const re of prefs) {
            const m = L.filter((x) => re.test(x.id)).sort((a, b) => b.ctx - a.ctx);
            if (m.length)
                return m[0];
        } return null; };
        const comImg = g.filter((m) => m.img), esc = pick(comImg, prefImg) || pick(g, prefTxt);
        const ord = [], add = (L, prefs) => { for (const re of prefs)
            for (const m of L.filter((x) => re.test(x.id)).sort((a, b) => b.ctx - a.ctx))
                if (!ord.includes(m))
                    ord.push(m); };
        add(comImg, prefImg);
        add(g.filter((m) => !m.img), prefTxt);
        return { ids: g.map((m) => m.id), todosIds: todos.map((m) => m.id), modelo: esc.id, visao: !!esc.img, lista: ord };
    }
    const SEM_MODELO = /^404|not found|not supported|decommission|does not exist|model_not_found|invalid model|no longer|deprecat/i;
    // ---------- a chamada, no formato que o Estúdio já usa ----------
    // criatividade por etapa: história e ideias soltas; direção de arte, objetos e revisão precisam de precisão (menos "invenção")
    const TEMP = { historia: .8, ideias: .9, titulo: .7, pergunta: .6, cenas: .3, ajuste: .3, cerebro: .3, objetos: .4, arte: .2, coordenador: .1 };
    async function chama(cx, input, op = {}) {
        const temp = op.etapa && TEMP[op.etapa] !== undefined ? TEMP[op.etapa] : .7;
        if (!ativoCx(cx))
            throw erro('not_granted', 'Essa IA não está conectada.');
        const c = conf(cx), M = msgs(input), ultimo = M[M.length - 1].content, fmt = formato(ultimo);
        const imgs = op.images ? Array.from(op.images.length !== undefined ? op.images : [op.images]) : [];
        if (imgs.length && !c.visao)
            throw erro('images_unavailable', 'O modelo escolhido não vê imagens.');
        const urls = (await Promise.all(imgs.map(b64)));
        let texto = '';
        if (c.tipo === 'gemini') {
            const semJ = c.semJSON || /gemma/i.test(c.modelo);
            const contents = M.map((m, i) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content + (semJ && fmt && i === M.length - 1 ? EMBRULHO : '') }, ...(i === M.length - 1 ? urls.map(u => ({ inline_data: { mime_type: u.slice(5, u.indexOf(';')), data: u.slice(u.indexOf(',') + 1) } })) : [])] }));
            const j = await http(`${c.base}/models/${encodeURIComponent(c.modelo)}:generateContent`, { contents, generationConfig: { temperature: temp, maxOutputTokens: 16384, ...(fmt && !semJ ? { responseMimeType: 'application/json' } : {}) } }, { 'x-goog-api-key': cx.chave });
            const cand = j && j.candidates && j.candidates[0];
            if (!cand)
                throw erro(j && j.promptFeedback ? 'refused' : 'empty_completion', 'O Gemini não respondeu.');
            texto = ((cand.content && cand.content.parts) || []).map((p) => p.text || '').join('');
        }
        else if (c.tipo === 'ollama') {
            const messages = M.map((m, i) => ({ role: m.role, content: m.content + (fmt && i === M.length - 1 ? EMBRULHO : ''), ...(i === M.length - 1 && urls.length ? { images: urls.map(u => u.slice(u.indexOf(',') + 1)) } : {}) }));
            const j = await http(`${c.base}/api/chat`, { model: c.modelo, messages, stream: false, ...(fmt ? { format: 'json' } : {}), options: { num_ctx: 16384, num_predict: -1, temperature: temp } });
            texto = (j && j.message && j.message.content) || '';
        }
        else {
            const messages = M.map((m, i) => i === M.length - 1 ? { role: m.role, content: urls.length ? [{ type: 'text', text: m.content + (fmt ? EMBRULHO : '') }, ...urls.map(u => ({ type: 'image_url', image_url: { url: u } }))] : m.content + (fmt ? EMBRULHO : '') } : m);
            const cab = { Authorization: 'Bearer ' + cx.chave };
            if (cx.prov === 'openrouter') {
                cab['HTTP-Referer'] = location.origin;
                cab['X-Title'] = 'Estudio Short Cartoon';
            }
            const corpo = { model: c.modelo, messages, temperature: temp, ...(fmt ? { response_format: { type: 'json_object' } } : {}) };
            let j;
            try {
                j = await http(`${c.base}/chat/completions`, corpo, cab);
            }
            catch (e) {
                if (fmt && /^(400|422)/.test(String(e.message))) {
                    delete corpo.response_format;
                    j = await http(`${c.base}/chat/completions`, corpo, cab);
                }
                else
                    throw e;
            } // alguns modelos grátis não têm modo JSON: o pedido já manda o JSON no texto
            texto = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
        }
        texto = desembrulha(texto, fmt);
        if (!String(texto).trim())
            throw erro('empty_completion', 'A IA devolveu uma resposta vazia.');
        if (typeof op.onText === 'function')
            try {
                op.onText({ text: texto, delta: texto });
            }
            catch (e) { }
        return { text: texto, truncated: false, modelTierApplied: 'default' };
    }
    // ----- uma IA só, com conserto de modelo que não existe -----
    async function sampleCom(u, input, op = {}) {
        try {
            return await chama(u, input, op);
        }
        catch (e) {
            if (!ativoCx(u) || !SEM_MODELO.test(String(e && e.message)) || (PROV[u.prov].semChave && u.prov !== 'ollama') || (u.prov === 'openrouter' && !u.auto))
                throw e;
            let c;
            try {
                c = await conserta({ ...u, base: u.base || PROV[u.prov].base, modelo: conf(u).modelo });
            }
            catch (x) {
                throw e;
            }
            if (!c || !c.modelo || c.modelo === conf(u).modelo)
                throw e;
            u.modelo = c.modelo;
            if (c.visao !== undefined)
                u.visao = c.visao;
            aviso('Troquei o modelo para ' + c.modelo + '.', 'ok');
            return await chama(u, input, op);
        }
    }
    // ----- pausas: quanto tempo cada IA/modelo fica de castigo depois de chegar no limite -----
    const pausas = lerJ(PK, {});
    const pausaDe = (cx, m) => Math.max(pausas[cx.prov + '|*'] || 0, pausas[cx.prov + '|' + (m || '')] || 0);
    const emPausa = (cx, m) => pausaDe(cx, m) > Date.now();
    const pausar = (cx, m, ms) => { pausas[cx.prov + '|' + (m === '*' ? '*' : (m || ''))] = Date.now() + ms; gravaJ(PK, pausas); };
    const segAteMeiaNoiteUTC = () => { const d = new Date(); return Math.ceil((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - d.getTime()) / 1000); };
    function duracao(m, cx) {
        const t = String(m), x = t.match(/(?:retry|try again|wait|aguarde|reset(?:s)?)[^\d]{0,30}(\d+(?:\.\d+)?)\s*(ms|s|sec\w*|m|min\w*|h|hours?)?/i);
        let s = 0;
        if (x) {
            const n = +x[1], u = (x[2] || 's').toLowerCase();
            s = u === 'ms' ? n / 1000 : /^m(in\w*)?$/.test(u) ? n * 60 : /^h/.test(u) ? n * 3600 : n;
        }
        if (!s)
            s = /per day|daily|\bRPD\b|por dia|di[aá]ri|requests per day|per.?day/i.test(t) ? segAteMeiaNoiteUTC() : 90;
        return Math.round(Math.min(Math.max(s, 20), 12 * 3600) * 1000);
    }
    function classifica(e, cx) {
        const m = String((e && e.message) || ''), c = e && e.code;
        if (c === 'cancelled')
            return { t: 'cancelado', ms: 0 };
        if (c === 'rate_limited' || /\b429\b|quota|rate.?limit|too many requests|resource.?exhausted|usage.?limit|insufficient|out of credits|low balance|not have enough fund|upgrade to continue/i.test(m))
            return { t: 'limite', ms: duracao(m, cx) };
        if (c === 'not_granted')
            return { t: 'chave', ms: 3600e3 };
        if (c === 'images_unavailable')
            return { t: 'semvisao', ms: 0 };
        if (c === 'prompt_too_large' || /^413|context.?length|maximum context|too many tokens|reduce the length/i.test(m))
            return { t: 'grande', ms: 0 };
        if (c === 'upstream_error' || /^5\d\d\b|Sem conexão|Failed to fetch|NetworkError|timeout|overloaded|unavailable/i.test(m))
            return { t: 'fora', ms: 60e3 };
        return { t: 'outro', ms: 0 };
    }
    const MOTIVO = { limite: 'chegou no limite', fora: 'saiu do ar', chave: 'recusou a chave', grande: 'não aceitou o tamanho do pedido', semvisao: 'não vê imagens', outro: 'não respondeu direito' };
    const topo = (ids, prefs, n, fora) => { const r = []; for (const re of prefs) {
        const m = ids.filter((x) => re.test(x) && x !== fora && !r.includes(x)).sort((a, b) => a.length - b.length || (a < b ? 1 : -1));
        if (m.length)
            r.push(m[0]);
        if (r.length >= n)
            break;
    } return r; };
    // outros modelos da MESMA plataforma (o limite costuma ser por modelo), buscados só quando o primeiro cai
    async function buscaAlts(cx) {
        const p = PROV[cx.prov], atual0 = conf(cx).modelo;
        if (cx.prov === 'openrouter') {
            if (!cx.auto)
                return [];
            const g = await gratisOR();
            return (g.lista || []).filter(m => (cx.visao === false || m.img) && m.id !== atual0).slice(0, 3).map(m => m.id);
        }
        if (!p.pref)
            return [];
        return topo(await listaModelos({ ...cx, base: cx.base || p.base }), [...p.pref, /flash-lite/], 3, atual0);
    }
    let ultimaOk = '', ultimoToast = 0, rodizio = 0;
    const ultimaPorEtapa = {}; // qual IA fez cada etapa: o revisor tenta ser outra
    const NOME_CURTO = { gemini: 'Gemini', gemma: 'Gemma 3', openrouter: 'OpenRouter', groq: 'Groq', openai: 'ChatGPT', ollama: 'Ollama', outro: 'Outro' };
    const nomeCx = (cx) => NOME_CURTO[cx.prov] || PROV[cx.prov].nome.split(' (')[0];
    function sucesso(cx, m, r, falhas, op) {
        if (op && op.etapa)
            ultimaPorEtapa[op.etapa] = cx.prov;
        const d = new Date().toISOString().slice(0, 10), c = lerJ(CK, {});
        if (c.d !== d) {
            c.d = d;
            c.n = {};
        }
        c.n[cx.prov] = (c.n[cx.prov] || 0) + 1;
        gravaJ(CK, c);
        ultimaOk = cx.prov + '|' + m;
        if (r && typeof r === 'object')
            r.ia = nomeCx(cx) + (m ? ' · ' + String(m).split('/').pop() : '');
        if (falhas.length && Date.now() - ultimoToast > 20e3) {
            ultimoToast = Date.now();
            const f = falhas[0];
            aviso(`${f.nome} ${MOTIVO[f.t] || 'não respondeu'}: usando ${nomeCx(cx)}${m ? ' (' + m + ')' : ''}.`, 'ok');
        }
        try {
            rotulo();
            desenhaFila();
        }
        catch (e) { }
        return r;
    }
    // ----- a chamada pública: tenta a fila inteira, na ordem, trocando de IA ou de modelo quando uma chega no limite -----
    async function sample(input, op = {}) {
        if (!LISTA.some(ativoCx)) {
            abre();
            throw erro('not_granted', 'Nenhuma IA conectada. Toque em "Conectar IA" no topo e conecte uma.');
        }
        const nImg = op.images ? (op.images.length !== undefined ? op.images.length : 1) : 0, falhas = [];
        let tentou = 0, ultimo = null, algum = false;
        let ordem = [...LISTA];
        const autor = op.revisaDe && ultimaPorEtapa[op.revisaDe]; // revisão: quem escreveu não revisa o próprio trabalho (se houver outra IA do mesmo nível)
        const nv = op.nivel, dificil = !!op.dificil;
        // ORDEM PADRÃO por tipo de trabalho (o que combinamos): texto difícil → Qwen (OpenRouter) e Groq; revisão com imagens → Gemini; trabalho leve → Groq.
        // Modelo fraco (força < 50) é rebaixado no trabalho difícil. "Mais forte" na fila passa na frente no trabalho difícil.
        const classe = dificil ? 'dificil' : (op.revisaDe || op.etapa === 'coordenador') ? 'revisao' : nv === 'leve' ? 'leve' : null;
        const AFIN = { dificil: ['openrouter', 'groq', 'gemini', 'openai', 'gemma', 'ollama', 'outro'], revisao: ['gemini', 'openrouter', 'openai', 'gemma', 'groq', 'ollama', 'outro'], leve: ['groq', 'gemini', 'openrouter', 'openai', 'gemma', 'ollama', 'outro'] };
        const afin = (cx) => { if (!classe)
            return 0; let r = AFIN[classe].indexOf(cx.prov); if (r < 0)
            r = 20; if (classe === 'dificil' && forcaDe(cx) < 50)
            r += 50; return r; };
        if (nv || classe || autor)
            ordem = ordem.map((cx, i) => [cx, i]).sort((a, b) => {
                const chave = ([cx, i]) => [nv ? (nivelDe(cx) === nv ? 0 : 1) : 0, classe === 'dificil' ? (cx.nivel === 'topo' ? 0 : 1) : 0, autor && cx.prov === autor ? 1 : 0, afin(cx), classe === 'dificil' ? -forcaDe(cx) : classe === 'leve' ? forcaDe(cx) : 0, i], ka = chave(a), kb = chave(b);
                for (let i = 0; i < ka.length; i++)
                    if (ka[i] !== kb[i])
                        return ka[i] - kb[i];
                return 0;
            }).map(x => x[0]);
        // revezamento só entre IAs empatadas na ordem padrão (trabalho difícil nunca reveza)
        if (!dificil && (op.espalha || nv === 'leve')) {
            const livres = ordem.filter(cx => ativoCx(cx) && !emPausa(cx, cx.modelo || '') && (!nImg || conf(cx).visao !== false));
            let grupo = nv ? livres.filter(cx => nivelDe(cx) === nv) : livres;
            if (!grupo.length) {
                const topo = Math.max(...livres.map(forcaDe));
                grupo = livres.filter(cx => forcaDe(cx) < topo);
                if (!grupo.length)
                    grupo = livres;
            }
            if (autor && grupo.some(x => x.prov !== autor))
                grupo = grupo.filter(x => x.prov !== autor);
            if (grupo.length) {
                const r0 = Math.min(...grupo.map(afin));
                grupo = grupo.filter(x => afin(x) === r0);
            }
            if (grupo.length > 1) {
                const k = (rodizio++) % grupo.length, alvo = [...grupo.slice(k), ...grupo.slice(0, k)];
                ordem = [...alvo, ...ordem.filter(x => !alvo.includes(x))];
            }
        }
        for (const cx of ordem) {
            if (!ativoCx(cx))
                continue;
            if (nImg && (conf(cx).visao === false || false))
                continue; // quem não vê imagens fica de fora
            algum = true;
            const fila = [cx.modelo || '', ...(cx.alts || [])];
            let buscou = cx.alts !== undefined;
            for (let i = 0; i < fila.length; i++) {
                const m = fila[i];
                if (!emPausa(cx, m) && tentou < 8) {
                    tentou++;
                    const u = { ...cx, modelo: m };
                    try {
                        const r = await sampleCom(u, input, op);
                        if (u.modelo !== m) {
                            if (m === (cx.modelo || ''))
                                cx.modelo = u.modelo;
                            else
                                cx.alts[cx.alts.indexOf(m)] = u.modelo;
                            if (u.visao !== undefined)
                                cx.visao = u.visao;
                            guardaLista();
                        }
                        return sucesso(cx, u.modelo, r, falhas, op);
                    }
                    catch (e) {
                        const k = classifica(e, cx);
                        if (k.t === 'cancelado')
                            throw e;
                        ultimo = { e, k };
                        falhas.push({ nome: nomeCx(cx) + (m ? ' ' + m : ''), t: k.t });
                        if (k.ms)
                            pausar(cx, k.t === 'chave' ? '*' : m, k.ms);
                        if (k.t === 'chave')
                            break;
                    }
                }
                if (i === fila.length - 1 && !buscou) {
                    buscou = true;
                    try {
                        cx.alts = (await buscaAlts(cx)).filter(a => a && !fila.includes(a));
                    }
                    catch (x) {
                        cx.alts = [];
                    }
                    guardaLista();
                    fila.push(...cx.alts);
                }
            }
        }
        if (!algum)
            throw erro('images_unavailable', 'Nenhuma IA conectada vê imagens (ou aceita várias de uma vez).');
        const volta = Math.min(...LISTA.filter(ativoCx).flatMap((cx) => [cx.modelo || '', ...(cx.alts || [])].map(m => pausaDe(cx, m)).filter(t => t > Date.now())), Infinity), min = isFinite(volta) ? Math.max(1, Math.round((volta - Date.now()) / 60000)) : 0;
        if (ultimo && ultimo.k.t === 'chave' && falhas.every(f => f.t === 'chave'))
            throw erro('not_granted', 'A chave foi recusada: ' + (ultimo.e.message || ''));
        if (ultimo && falhas.length && falhas.every(f => f.t === 'fora'))
            throw ultimo.e; // só falha de conexão: mostra o erro de verdade, com a dica
        if (ultimo && !/limite|fora/.test(ultimo.k.t) && !tentou)
            throw ultimo.e;
        throw erro('rate_limited', `Todas as IAs conectadas estão no limite ou fora do ar agora.${min ? ` A primeira volta em cerca de ${min} min.` : ''} Conecte mais uma IA (botão Conectar IA) para continuar já.${ultimo ? ' Último erro: ' + String(ultimo.e.message).slice(0, 140) : ''}`);
    }
    sample.json = async (input, op) => {
        const r = await sample(input, op), s = r.text, i = Math.min(...['[', '{'].map(x => { const k = s.indexOf(x); return k < 0 ? 1e9 : k; })), f = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}'));
        try {
            return JSON.parse(i < 1e9 && f > i ? s.slice(i, f + 1) : s);
        }
        catch (e) {
            throw Object.assign(erro('invalid_json', 'A resposta não é JSON.'), { text: s });
        }
    };
    sample.limits = async () => { const vis = LISTA.filter((x) => ativoCx(x) && conf(x).visao !== false); return { maxPromptBytes: 262144, ...(vis.length ? { images: { maxCount: 6, maxInputBytes: 20e6, mediaTypes: ['image/jpeg', 'image/png', 'image/webp'] } } : {}) }; };
    // baixar: download comum do navegador
    const downloads = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); const a = document.createElement('a'); a.href = u; a.download = filename || 'arquivo'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } };
    window.claude = { use: async (n) => n === 'sample' ? sample : n === 'downloads' ? downloads : null };
    // ---------- login do OpenRouter (OAuth PKCE): entra com a conta e a chave vem sozinha ----------
    const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    async function entrarOpenRouter() {
        const v = b64url(crypto.getRandomValues(new Uint8Array(48)));
        let ch = v, met = 'plain';
        if (crypto.subtle) {
            ch = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
            met = 'S256';
        }
        sessionStorage.setItem('ssc_or', JSON.stringify({ v, met }));
        location.href = `https://openrouter.ai/auth?callback_url=${encodeURIComponent(location.origin + location.pathname)}&code_challenge=${encodeURIComponent(ch)}&code_challenge_method=${met}`;
    }
    async function voltaOpenRouter() {
        const q = new URLSearchParams(location.search), code = q.get('code'), s = sessionStorage.getItem('ssc_or');
        if (!code || !s)
            return;
        history.replaceState(null, '', location.pathname);
        sessionStorage.removeItem('ssc_or');
        try {
            const { v, met } = JSON.parse(s), j = await http('https://openrouter.ai/api/v1/auth/keys', { code, code_verifier: v, code_challenge_method: met });
            if (!j || !j.key)
                throw new Error('sem chave');
            const ex = atual('openrouter') || {};
            cfg = { prov: 'openrouter', chave: j.key, base: '', modelo: ex.modelo && !ex.auto ? ex.modelo : '', auto: !(ex.modelo && !ex.auto) };
            grava(cfg);
            aviso('Conectado ao OpenRouter pelo login.', 'ok');
            try {
                const g = await gratisOR();
                if (g && g.modelo && !(cfg.modelo)) {
                    cfg = { ...cfg, modelo: g.modelo, visao: g.visao, auto: true };
                    grava(cfg);
                    aviso('Usando o modelo grátis ' + g.modelo + (g.visao ? '' : ' (sem imagens: o coordenador fica desligado)') + '.', 'ok');
                }
            }
            catch (e) { }
        }
        catch (e) {
            aviso('Não consegui concluir o login do OpenRouter: ' + (e.message || e), 'erro');
        }
    }
    // reconhece o serviço pela chave: sk-or- OpenRouter · AIza Google · gsk_ Groq · sk- OpenAI
    const detecta = (k) => { k = String(k || '').trim(); return /^sk-or-/.test(k) ? 'openrouter' : /^AIza[\w-]{20,}/.test(k) ? 'gemini' : /^gsk_/.test(k) ? 'groq' : /^sk-/.test(k) ? 'openai' : null; };
    // ---------- Ollama: acha sozinho se estiver aberto ----------
    async function achaOllama(base = 'http://localhost:11434') {
        try {
            const ctl = new AbortController();
            setTimeout(() => ctl.abort(), 1500);
            const r = await fetch(base.replace(/\/+$/, '') + '/api/tags', { signal: ctl.signal });
            if (!r.ok)
                return null;
            const j = await r.json(), nomes = (j.models || []).map((m) => m.name);
            return { nomes, gemma: nomes.find((n) => /^gemma3/.test(n)) || null };
        }
        catch (e) {
            return null;
        }
    }
    // ---------- painel "IA" ----------
    const st = document.createElement('style');
    st.textContent = `.ia-bt{float:right;margin:0 0 6px 8px;min-height:36px;padding:4px 10px;font-weight:700;font-size:13px}.ia-bt.ok{border-color:#3a9a5a}
  .ia-fundo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:flex;align-items:flex-end;justify-content:center}.ia-fundo[hidden]{display:none}
  .ia-caixa{background:var(--card,#fff);color:inherit;width:min(560px,100%);max-height:92vh;overflow:auto;border-radius:16px 16px 0 0;padding:16px 16px 22px;box-shadow:0 -6px 30px rgba(0,0,0,.25)}
  .ia-caixa h2{margin:0 0 6px;font-size:18px}.ia-caixa label{display:block;font-size:13px;font-weight:700;margin:12px 0 4px}.ia-caixa input,.ia-caixa select{width:100%;box-sizing:border-box}.ia-caixa label.ia-chk{display:flex;gap:10px;align-items:flex-start;font-weight:400}.ia-caixa label.ia-chk input{width:auto;min-height:0;margin-top:3px}
  .ia-linha{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.ia-linha button{flex:1 1 140px}.ia-msg{font-size:13px;margin:10px 0 0;min-height:1.2em}.ia-msg.ok{color:#2e8a4e}.ia-msg.erro{color:#c0392b}
  .ia-fila{margin:8px 0}.ia-fila .lin{display:flex;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(128,128,128,.25);font-size:13px}.ia-fila .lin span{flex:1}.ia-fila .lin button{min-height:32px;padding:2px 10px;flex:0 0 auto}.ia-fila .ia-nv{width:auto;min-height:32px;padding:2px 4px;font-size:12px;flex:0 0 auto}.ia-fila .est-ok{color:#2e8a4e}.ia-fila .est-pz{color:#c0392b}
  .ia-aviso{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#222;color:#fff;padding:10px 14px;border-radius:10px;font-size:14px;z-index:60;max-width:92vw}`;
    document.head.appendChild(st);
    function aviso(t, tipo) { const d = document.createElement('div'); d.className = 'ia-aviso'; d.textContent = t; if (tipo === 'erro')
        d.style.background = '#a93226'; document.body.appendChild(d); setTimeout(() => d.remove(), 5000); }
    const fundo = document.createElement('div');
    fundo.className = 'ia-fundo';
    fundo.hidden = true;
    fundo.innerHTML = `<div class="ia-caixa" role="dialog" aria-label="Conectar uma IA"><h2>Conectar uma IA</h2>
  <p class="peq">O Estúdio usa esta IA para escrever a história, criar as cenas, a direção de arte, o cérebro e o coordenador. A chave fica só neste aparelho.</p>
  <div id="iaLogin"><div class="ia-linha"><button id="iaEntrar" class="prim" type="button">Entrar e usar IA grátis (OpenRouter)</button></div><p class="peq">Entre com Google, GitHub ou e-mail. A chave é criada sozinha e o Estúdio escolhe um modelo grátis (que veja imagens, se houver). O plano grátis tem limite de pedidos por dia.</p></div>
  <div class="ia-linha"><button id="iaCola" type="button">Colar minha chave (reconhece sozinho)</button></div><p class="peq">Já tem uma chave do Google (Gemini/Gemma), Groq, OpenAI ou OpenRouter? Copie e toque aqui: o Estúdio acha o serviço e o modelo, testa e conecta.</p>
  <div id="iaFila" class="ia-fila"></div>
  <label for="iaProv">Qual IA</label><select id="iaProv">${Object.entries(PROV).map(([k, p]) => `<option value="${k}">${p.nome}</option>`).join('')}</select>

  <div id="iaChaveBox"><label for="iaChave">Chave da API</label><input id="iaChave" type="password" autocomplete="off" placeholder="cole aqui a chave"><p class="peq" id="iaOnde"></p></div>
  <label for="iaModelo">Modelo</label><input id="iaModelo" list="iaLista" autocomplete="off"><datalist id="iaLista"></datalist><div class="ia-linha"><button id="iaBusca" type="button">Buscar os modelos da minha chave</button></div>
  <label for="iaBase">Endereço (só mude se souber)</label><input id="iaBase" autocomplete="off">
  <label class="peq ia-chk"><input type="checkbox" id="iaVisao"> Este modelo vê imagens (necessário para o coordenador revisar o storyboard)</label>
  <div class="ia-linha"><button id="iaTesta" type="button">Testar</button><button id="iaSalva" class="prim" type="button">Salvar e usar</button></div>
  <div class="ia-linha"><button id="iaSai" type="button">Remover esta IA</button><button id="iaFecha" type="button">Fechar</button></div>
  <p class="ia-msg" id="iaMsg" role="status"></p></div>`;
    const $i = (s) => fundo.querySelector(s);
    function preenche(k) {
        const p = PROV[k], ex = atual(k) || {}, mesmo = !!atual(k);
        $i('#iaProv').value = k;
        $i('#iaChaveBox').hidden = !!p.semChave;
        $i('#iaChave').value = mesmo ? (ex.chave || '') : '';
        $i('#iaModelo').value = (mesmo && ex.modelo) || p.modelo;
        $i('#iaBase').value = (mesmo && ex.base) || p.base;
        $i('#iaVisao').checked = mesmo && ex.visao !== undefined ? !!ex.visao : p.visao;
        $i('#iaOnde').innerHTML = p.ondeChave ? `Sem chave? <a href="${p.ondeChave}" target="_blank" rel="noopener">Criar a chave aqui</a> (abre outra aba), copie e volte para tocar em <b>Colar minha chave</b>.` : '';
        if (k === 'ollama')
            achaOllama($i('#iaBase').value).then(o => { if (!o)
                msg('Não achei o Ollama aberto neste endereço. Veja o LEIA-ME.', 'erro');
            else {
                msg(`Ollama encontrado: ${o.nomes.join(', ') || 'nenhum modelo baixado'}.${o.gemma ? '' : ' Baixe o Gemma 3 com: ollama pull gemma3'}`, o.gemma ? 'ok' : 'erro');
                if (o.gemma && !(mesmo && ex.modelo))
                    $i('#iaModelo').value = o.gemma;
            } });
    }
    const msg = (t, c = '') => { $i('#iaMsg').textContent = t; $i('#iaMsg').className = 'ia-msg ' + c; };
    const doForm = () => ({ prov: $i('#iaProv').value, chave: $i('#iaChave').value.trim(), modelo: $i('#iaModelo').value.trim(), base: $i('#iaBase').value.trim(), visao: $i('#iaVisao').checked });
    function desenhaFila() {
        const U = $i('#iaFila');
        if (!U)
            return;
        U.textContent = '';
        if (!LISTA.length)
            return;
        const c = lerJ(CK, {}), hoje = c.d === new Date().toISOString().slice(0, 10) ? (c.n || {}) : {};
        const t = document.createElement('div');
        t.innerHTML = '<b>IAs na fila</b> <span class="peq">Quando uma chega no limite, o Estúdio passa para a próxima sozinho. Ordem padrão: texto difícil (história, cenas, arte) → Qwen (OpenRouter) e Groq; revisão com imagens → Gemini; título e ideias → Groq. Se uma chega no limite, a próxima assume. "Mais forte" passa uma IA na frente no trabalho difícil.</span>';
        U.appendChild(t);
        const hh = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        LISTA.forEach((x, i) => {
            const l = document.createElement('div');
            l.className = 'lin';
            const sp = document.createElement('span');
            const pz = pausaDe(x, x.modelo || ''), cv = pausas[x.prov + '|*'] > Date.now(), est = cv ? ['recusou a chave até ' + hh(pausas[x.prov + '|*']), 'est-pz'] : pz > Date.now() ? ['no limite até ' + hh(pz) + (x.alts && x.alts.length ? ' (usa outro modelo)' : ''), 'est-pz'] : ['pronta', 'est-ok'];
            sp.append(document.createTextNode(`${i + 1}. ${nomeCx(x)}${x.modelo ? ' · ' + x.modelo : ''} · `));
            const e = document.createElement('b');
            e.className = est[1];
            e.textContent = est[0];
            sp.append(e, document.createTextNode(` · ${hoje[x.prov] || 0} hoje`));
            l.appendChild(sp);
            const nv = document.createElement('select');
            nv.title = `Força estimada: ${forcaDe(x)}/100. Trabalho difícil (história, cenas, arte) vai para a mais forte; título, ideias e pergunta final se alternam entre as leves. "Mais forte" prioriza esta IA nos trabalhos difíceis.`;
            nv.className = 'ia-nv';
            [['auto', `Auto (${nivelDe({ ...x, nivel: 'auto' })})`], ['topo', 'Mais forte'], ['forte', 'Forte'], ['leve', 'Leve']].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; nv.appendChild(o); });
            nv.value = x.nivel || 'auto';
            nv.onchange = () => { x.nivel = nv.value; guardaLista(); desenhaFila(); };
            l.appendChild(nv);
            if (i > 0) {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = '↑';
                b.title = 'Usar antes';
                b.onclick = () => { [LISTA[i - 1], LISTA[i]] = [LISTA[i], LISTA[i - 1]]; guardaLista(); rotulo(); desenhaFila(); };
                l.appendChild(b);
            }
            const r = document.createElement('button');
            r.type = 'button';
            r.textContent = '×';
            r.title = 'Remover';
            r.onclick = () => { LISTA = LISTA.filter((y) => y.prov !== x.prov); guardaLista(); rotulo(); desenhaFila(); };
            l.appendChild(r);
            U.appendChild(l);
        });
    }
    function abre() { preenche((LISTA[0] && LISTA[0].prov) || 'openrouter'); desenhaFila(); msg(ativo() ? `${LISTA.length} IA${LISTA.length > 1 ? 's' : ''} na fila: ${LISTA.map(nomeCx).join(' → ')}.` : 'Nenhuma IA conectada ainda.', ativo() ? 'ok' : ''); fundo.hidden = false; }
    $i('#iaProv').onchange = () => { preenche($i('#iaProv').value); msg(''); };
    $i('#iaEntrar').onclick = () => entrarOpenRouter();
    async function busca(automatico) {
        const f = doForm();
        if (!PROV[f.prov].semChave && !f.chave) {
            msg('Cole a chave primeiro.', 'erro');
            return null;
        }
        msg('Buscando os modelos que a sua chave pode usar...');
        try {
            const c = await conserta({ ...f, base: f.base || PROV[f.prov].base });
            if (!c) {
                msg('Esse provedor não lista modelos. Digite o nome do modelo.', 'erro');
                return null;
            }
            $i('#iaLista').innerHTML = c.ids.map((x) => `<option value="${x.replace(/"/g, '')}">`).join('');
            if (!c.modelo) {
                msg(`A chave funciona, mas não achei um modelo de texto nela. Modelos: ${c.ids.slice(0, 8).join(', ') || 'nenhum'}.`, 'erro');
                return null;
            }
            if (!c.igual)
                $i('#iaModelo').value = c.modelo;
            if (c.visao !== undefined)
                $i('#iaVisao').checked = !!c.visao;
            msg(c.igual ? `Modelo ok: ${c.modelo}. (${c.ids.length} disponíveis; toque no campo para ver a lista.)` : `Usei ${c.modelo}. ${c.aviso || ''}`.trim(), 'ok');
            return c;
        }
        catch (e) {
            msg('Não consegui listar os modelos: ' + (e.message || e), 'erro');
            return null;
        }
    }
    $i('#iaBusca').onclick = () => busca(false);
    // detecta o serviço enquanto você cola a chave no campo
    $i('#iaChave').addEventListener('input', () => { const k = detecta($i('#iaChave').value); if (k && k !== $i('#iaProv').value && !($i('#iaProv').value === 'gemma' && k === 'gemini')) {
        const v = $i('#iaChave').value;
        preenche(k);
        $i('#iaChave').value = v;
        msg('Reconheci a chave: ' + PROV[k].nome.split(' (')[0] + '. Toque em Testar.', 'ok');
    } });
    // um toque: lê a área de transferência, reconhece o serviço, acha o modelo, testa e salva
    $i('#iaCola').onclick = async () => {
        let txt = '';
        try {
            txt = (await navigator.clipboard.readText()) || '';
        }
        catch (e) {
            msg('O navegador não deixou ler a área de transferência. Cole a chave no campo "Chave da API" que eu reconheço sozinho.', 'erro');
            return;
        }
        const k = txt.trim().split(/\s+/)[0], prov = detecta(k);
        if (!prov) {
            msg('Não encontrei uma chave copiada. Copie a chave (ela começa com AIza, gsk_, sk- ou sk-or-) e toque de novo.', 'erro');
            return;
        }
        preenche(prov);
        $i('#iaChave').value = k;
        msg('Reconheci: ' + PROV[prov].nome.split(' (')[0] + '. Buscando o modelo...');
        const c = prov === 'ollama' ? null : await busca(true);
        if (c === null && prov !== 'ollama')
            return;
        if (await testa()) {
            $i('#iaSalva').click();
        }
    };
    $i('#iaFecha').onclick = () => { fundo.hidden = true; };
    fundo.onclick = e => { if (e.target === fundo)
        fundo.hidden = true; };
    $i('#iaSai').onclick = () => { const k = $i('#iaProv').value; LISTA = LISTA.filter((x) => x.prov !== k); guardaLista(); if (cfg.prov === k) {
        cfg = {};
        gravaJ(K, cfg);
    } msg('Removi ' + PROV[k].nome.split(' (')[0] + ' da fila.', ''); rotulo(); desenhaFila(); };
    $i('#iaSalva').onclick = () => { const f = doForm(); if (!PROV[f.prov].semChave && !f.chave) {
        msg('Cole a chave da API (ou use o login, no OpenRouter).', 'erro');
        return;
    } const ex = atual(f.prov); cfg = { ...f, ...(ex && ex.auto && f.prov === 'openrouter' && f.modelo === ex.modelo ? { auto: true } : {}) }; grava(cfg); rotulo(); desenhaFila(); msg('Salvo. Conectado: ' + PROV[f.prov].nome + ' · ' + conf().modelo, 'ok'); setTimeout(() => { fundo.hidden = true; }, 700); };
    async function testa() {
        let ok = false;
        const f = doForm();
        if (!PROV[f.prov].semChave && !f.chave) {
            msg('Cole a chave primeiro.', 'erro');
            return false;
        }
        msg('Testando...');
        try {
            const antes = f.modelo, r = await sampleCom(f, 'Responda SOMENTE com JSON neste formato: {"ok": true, "frase": "uma frase curta em português"}');
            const j = JSON.parse(r.text);
            const usado = f.modelo;
            f._antes = antes;
            if (usado && usado !== f._antes)
                $i('#iaModelo').value = usado; // o modelo antigo não existia: o campo já mostra o que funcionou
            msg('Funcionou! A IA respondeu: ' + (j.frase || 'ok') + (usado && usado !== f._antes ? ` (usei o modelo ${usado}: o ${f._antes || 'anterior'} não existe para essa chave)` : '') + (f.visao ? '' : ' (sem imagens: o coordenador fica desligado)'), 'ok');
            ok = true;
        }
        catch (e) {
            msg('Não funcionou: ' + (e.message || e), 'erro');
        }
        // "Testar" já corrige sozinho um modelo que não existe: o campo Modelo é atualizado
        if (/^404|not found|not supported|decommission|does not exist/i.test($i('#iaMsg').textContent.replace('Não funcionou: ', ''))) {
            const c = await busca(true);
            if (c && c.modelo && !c.igual)
                msg(`O modelo antigo não existia. Troquei para ${c.modelo}: toque em Testar de novo.`, 'ok');
        }
        return ok;
    }
    $i('#iaTesta').onclick = () => testa();
    const bt = document.createElement('button');
    bt.type = 'button';
    bt.className = 'ia-bt';
    bt.onclick = abre;
    function rotulo() {
        const n = LISTA.filter(ativoCx).length, cx = atual((ultimaOk || '').split('|')[0]) || LISTA[0], nome = n ? nomeCx(cx) + (n > 1 ? ' +' + (n - 1) : '') : '';
        bt.textContent = n ? 'IA: ' + nome : 'Conectar IA';
        bt.classList.toggle('ok', n > 0);
        const op = document.querySelector('#assist option[value=claude]');
        if (op)
            op.textContent = n ? nome + ' (automático)' : 'IA automática';
    }
    function monta() {
        document.body.appendChild(fundo);
        const h = document.querySelector('header');
        if (h)
            h.insertBefore(bt, h.firstChild);
        rotulo();
        // textos que falavam do Claude
        const p = h && h.querySelector('p');
        if (p)
            p.textContent = 'Escreva o tema e toque em Criar vídeo. A IA conectada escreve a história e cria as cenas; a voz e o vídeo vertical de 60 s são feitos neste aparelho.';
        const fb = document.querySelector('option[value=faber]');
        if (fb)
            fb.remove(); // a voz Piper Faber não vem no pacote local
    }
    if (document.readyState === 'loading')
        addEventListener('DOMContentLoaded', monta);
    else
        monta();
    // ---------- conectar sozinho ----------
    (async () => {
        await voltaOpenRouter();
        if (!ativo()) {
            const o = await achaOllama();
            if (o && o.gemma) {
                cfg = { prov: 'ollama', modelo: o.gemma, base: '', visao: true };
                grava(cfg);
                aviso('Ollama encontrado no computador: usando ' + o.gemma + '.', 'ok');
            }
        }
        rotulo();
        if (!ativo())
            setTimeout(() => { if (!ativo())
                abre(); }, 1200);
    })();
    // app instalável (PWA): funciona em https ou localhost
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)))
        addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
    window.IA = { sample, abre, PROV, config: () => ({ ...cfg, chave: cfg.chave ? '••••' : '', lista: LISTA.map((x) => ({ prov: x.prov, modelo: x.modelo, alts: x.alts, auto: x.auto, nivel: nivelDe(x), forca: forcaDe(x) })), pausas: { ...pausas } }) };
})();
