// ia.js — conector de IA para rodar o Estúdio FORA do Claude (no seu computador).
// Dentro do Claude este arquivo não faz nada: o Estúdio usa o próprio Claude.
// Fora dele, cria a mesma interface que o resto do Estúdio já usa (claude.use('sample') e claude.use('downloads')),
// mas falando com ChatGPT (OpenAI), Gemini (Google), Llama 3.3 70B (Groq), OpenRouter (login) ou Ollama local (Gemma 3).
// A chave fica guardada só neste aparelho (localStorage). Nunca publique esta pasta com uma chave dentro.
(function () {
  if (window.claude && window.claude.use) return;   // está dentro do Claude: nada a fazer
  window.IA_LOCAL = true;

  const PROV = {
    openai: { nome: 'ChatGPT (OpenAI)', tipo: 'oai', base: 'https://api.openai.com/v1', modelo: 'gpt-4o-mini', visao: true, ondeChave: 'https://platform.openai.com/api-keys', pref: [/^gpt-4o-mini$/, /^gpt-4\.1-mini$/, /^gpt-5-mini$/, /^gpt-4o$/, /^gpt-/] },
    gemini: { nome: 'Gemini (Google)', tipo: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemini-2.5-flash', visao: true, ondeChave: 'https://aistudio.google.com/apikey', pref: [/^gemini-2\.5-flash$/, /^gemini-flash-latest$/, /^gemini-2\.0-flash$/, /^gemini-.*flash/, /^gemini-/] },
    gemma: { nome: 'Gemma 3 27B (Google, grátis, roda na nuvem)', tipo: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemma-3-27b-it', visao: true, semJSON: true, ondeChave: 'https://aistudio.google.com/apikey', pref: [/^gemma-3-27b/, /^gemma-3n/, /^gemma-3/, /gemma/], aviso: 'O Gemma não está liberado para essa chave; usei o Gemini Flash, que também é grátis.', alt: [/^gemini-2\.5-flash$/, /^gemini-flash-latest$/, /^gemini-.*flash/] },
    groq: { nome: 'Llama 3.3 70B (Groq)', tipo: 'oai', base: 'https://api.groq.com/openai/v1', modelo: 'llama-3.3-70b-versatile', visao: false, ondeChave: 'https://console.groq.com/keys', pref: [/llama-3\.3-70b/, /llama.*70b/, /llama-3\.1-8b/, /llama/] },
    openrouter: { nome: 'OpenRouter (entrar com login: GPT, Gemini, Llama, Gemma...)', tipo: 'oai', base: 'https://openrouter.ai/api/v1', modelo: 'openai/gpt-4o-mini', visao: true, login: true, ondeChave: 'https://openrouter.ai/keys' },
    puter: { nome: 'Puter (login, sem chave)', tipo: 'puter', semChave: true, modelo: '', visao: true },
    ollama: { nome: 'Ollama no computador (Gemma 3; só no PC ou pelo Termux)', tipo: 'ollama', base: 'http://localhost:11434', modelo: 'gemma3', visao: true, semChave: true },
    outro: { nome: 'Outro compatível com a API da OpenAI', tipo: 'oai', base: '', modelo: '', visao: false }
  };
  const K = 'ssc_ia';
  const ler = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
  const grava = c => { try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) { } };
  let cfg = ler();
  const ativo = () => cfg.prov && PROV[cfg.prov] && (PROV[cfg.prov].semChave || cfg.chave);
  const conf = () => ({ ...PROV[cfg.prov], base: (cfg.base || PROV[cfg.prov].base || '').replace(/\/+$/, ''), modelo: cfg.modelo || PROV[cfg.prov].modelo, visao: cfg.visao !== undefined ? !!cfg.visao : PROV[cfg.prov].visao });

  // ---------- utilidades ----------
  const erro = (code, message) => Object.assign(new Error(message), { code, message });
  const b64 = blob => new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = falha; r.readAsDataURL(blob); });
  const msgs = input => typeof input === 'string' ? [{ role: 'user', content: input }] : (input || []).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content) }));
  // JSON estruturado: descobre se o pedido termina pedindo JSON e se o formato é uma lista [ ... ] ou um objeto { ... }
  function formato(texto) {
    const t = String(texto), i = t.lastIndexOf('JSON'); if (i < 0 || i < t.length - 1600) return null;
    const resto = t.slice(i), a = resto.indexOf('['), o = resto.indexOf('{');
    return { lista: a >= 0 && (o < 0 || a < o) };
  }
  const EMBRULHO = '\n\nResponda com um objeto JSON válido. Se o formato pedido for uma lista, devolva {"lista": [ ...a lista pedida... ]}.';
  function desembrulha(texto, fmt) {
    if (!fmt) return texto;
    let s = String(texto || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
    try { const j = JSON.parse(s); if (fmt.lista && j && !Array.isArray(j)) { const arr = Object.values(j).find(Array.isArray); if (arr) return JSON.stringify(arr); } return JSON.stringify(j); } catch (e) { return texto; }
  }
  async function http(url, corpo, cab = {}) {
    let r; try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...cab }, body: JSON.stringify(corpo) }); }
    catch (e) { throw erro('upstream_error', 'Sem conexão com ' + new URL(url).host + (/localhost|127\.0\.0\.1|:11434/.test(url) ? ' (o Ollama está aberto? veja LEIA-ME)' : '')); }
    const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch (e) { }
    if (!r.ok) { const m = (j && (j.error && (j.error.message || j.error) || j.message)) || txt.slice(0, 200);
      throw erro(r.status === 401 || r.status === 403 ? 'not_granted' : r.status === 429 ? 'rate_limited' : r.status === 413 ? 'prompt_too_large' : 'upstream_error', `${r.status}: ${typeof m === 'string' ? m : JSON.stringify(m)}`); }
    return j;
  }

  // ---------- Puter: login do próprio usuário, sem chave (o uso conta na conta dele) ----------
  // O código do Puter é de terceiros: só é carregado quando o usuário toca em "Entrar com Puter" (ou já usa o Puter).
  let puterP = null;
  function carregaPuter() {
    if (window.puter) return Promise.resolve(window.puter);
    return puterP || (puterP = new Promise((ok, falha) => { const e = document.createElement('script'); e.src = 'https://js.puter.com/v2/'; e.async = true;
      e.onload = () => window.puter ? ok(window.puter) : falha(erro('upstream_error', 'O Puter carregou, mas não iniciou.')); e.onerror = () => { puterP = null; falha(erro('upstream_error', 'Não consegui carregar o Puter (js.puter.com). Verifique a conexão.')); };
      document.head.appendChild(e); }));
  }
  const erroPuter = e => { const m = (e && (e.message || (e.error && (e.error.message || e.error)) || e.msg)) || String(e), c = String((e && (e.code || (e.error && e.error.code))) || '');
    return erro(/limit|quota|credit|insufficient|usage/i.test(c + m) ? 'rate_limited' : /auth|unauthor|sign/i.test(c + m) ? 'not_granted' : 'upstream_error', 'Puter: ' + (typeof m === 'string' ? m : JSON.stringify(m)).slice(0, 220)); };
  const textoPuter = r => { if (typeof r === 'string') return r; const m = r && r.message; if (m) { if (typeof m.content === 'string') return m.content; if (Array.isArray(m.content)) return m.content.map(x => (x && x.text) || '').join(''); }
    if (r && typeof r.text === 'string') return r.text; try { return String(r); } catch (e) { return ''; } };
  // escolhe um modelo barato e bom na lista que o Puter expõe (os nomes mudam: nada é fixo)
  async function escolhePuter() {
    const P = await carregaPuter(); let L = []; try { L = await P.ai.listModels(); } catch (e) { }
    const ids = (L || []).map(m => typeof m === 'string' ? m : (m && (m.id || m.name))).filter(Boolean).filter(id => !RUIM.test(id));
    const prefs = [/gemini.*flash(?!.*lite)/, /gpt-.*mini/, /claude.*haiku/, /gemma-3/, /llama.*(70|90)b/, /flash/, /mini/];
    const modelo = escolhe(ids, prefs) || '';
    return { modelo, visao: !modelo || /gemini|gpt-4o|gpt-4\.1|gpt-5|claude|vision|pixtral|llama-4|gemma-3/.test(modelo), ids };
  }
  async function chamaPuter(c, M, fmt, urls) {
    const P = await carregaPuter(); try { if (!P.auth.isSignedIn()) throw erro('not_granted', 'Entre no Puter: toque em "Conectar IA" e depois em "Entrar com Puter".'); } catch (e) { if (e && e.code) throw e; }
    const ms = M.map((m, i) => ({ role: m.role, content: m.content + (fmt && i === M.length - 1 ? EMBRULHO : '') })), opts = { temperature: .8 }; if (c.modelo) opts.model = c.modelo;
    try {
      if (!urls.length) return textoPuter(await P.ai.chat(ms, opts));
      const txt = ms[ms.length - 1].content;
      try { return textoPuter(await P.ai.chat(txt, urls.length === 1 ? urls[0] : urls, opts)); }   // forma documentada: texto + imagem
      catch (e1) { ms[ms.length - 1].content = [{ type: 'text', text: txt }, ...urls.map(u => ({ type: 'image_url', image_url: { url: u } }))]; return textoPuter(await P.ai.chat(ms, opts)); }
    } catch (e) { throw e && e.code && /^(not_granted|rate_limited|upstream_error)$/.test(e.code) ? e : erroPuter(e); }
  }

  // ---------- descobrir quais modelos a chave realmente pode usar ----------
  const RUIM = /embed|whisper|tts|guard|moderation|dall|audio|realtime|transcribe|image|imagen|veo|aqa|learnlm|robotics|computer-use|-live|preview-\d|-exp|vision-preview/i;
  async function getJ(url, cab = {}) {
    let r; try { r = await fetch(url, { headers: cab }); } catch (e) { throw erro('upstream_error', 'Sem conexão com ' + new URL(url).host); }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw erro(r.status === 401 || r.status === 403 ? 'not_granted' : 'upstream_error', `${r.status}: ${(j && j.error && (j.error.message || j.error)) || 'erro'}`);
    return j;
  }
  async function listaModelos(f) {
    const p = PROV[f.prov], base = (f.base || p.base || '').replace(/\/+$/, '');
    if (p.tipo === 'gemini') { const j = await getJ(`${base}/models?pageSize=300`, { 'x-goog-api-key': f.chave });
      return (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => String(m.name).replace(/^models\//, '')).filter(id => !RUIM.test(id)); }
    if (p.tipo === 'ollama') { const j = await getJ(`${base}/api/tags`); return (j.models || []).map(m => m.name); }
    const j = await getJ(`${base}/models`, { Authorization: 'Bearer ' + f.chave });
    return (j.data || j.models || []).map(m => m.id || m.name).filter(id => id && !RUIM.test(id));
  }
  function escolhe(ids, prefs) { for (const re of prefs || []) { const m = ids.filter(x => re.test(x)).sort((a, b) => a.length - b.length || (a < b ? 1 : -1)); if (m.length) return m[0]; } return null; }
  // se o modelo escolhido não existe mais, acha outro que existe e já guarda
  async function conserta(f) {
    if (f.prov === 'puter') { const m = await escolhePuter(); if (!m.ids.length) return null; return { modelo: m.ids.includes(f.modelo) ? f.modelo : m.modelo, ids: m.ids, igual: m.ids.includes(f.modelo), visao: m.visao }; }
    if (f.prov === 'openrouter') { const g = await gratisOR(); if (!g.modelo && !g.ids.length) return null;
      const todos = g.todosIds || g.ids; if (f.modelo && todos.includes(f.modelo)) return { modelo: f.modelo, ids: g.ids, igual: true };
      return { modelo: g.modelo, ids: g.ids, visao: g.visao, aviso: g.modelo ? 'Escolhi um modelo GRÁTIS' + (g.visao ? ' que vê imagens.' : ' (sem imagens: o coordenador fica desligado).') : '' }; }
    const p = PROV[f.prov]; if (!p.pref) return null;
    const ids = await listaModelos(f); if (!ids.length) return null;
    if (ids.includes(f.modelo)) return { modelo: f.modelo, ids, igual: true };
    let novo = escolhe(ids, p.pref), aviso = '';
    if (!novo && p.alt) { novo = escolhe(ids, p.alt); aviso = p.aviso || ''; }
    return novo ? { modelo: novo, ids, aviso } : { modelo: null, ids };
  }
  // OpenRouter: a lista de modelos é pública (sem chave). Acha os grátis e escolhe o melhor, de preferência um que veja imagens.
  async function gratisOR() {
    const j = await getJ('https://openrouter.ai/api/v1/models'), todos = (j.data || []).map(m => ({ id: m.id, ctx: m.context_length || 0,
      grat: (m.pricing && String(m.pricing.prompt) === '0' && String(m.pricing.completion) === '0') || /:free$/.test(m.id || ''),
      img: ((m.architecture && m.architecture.input_modalities) || []).includes('image'), txt: ((m.architecture && m.architecture.output_modalities) || ['text']).includes('text') }))
      .filter(m => m.id && m.txt && !RUIM.test(m.id) && !/\bbeta\b/.test(m.id));
    const g = todos.filter(m => m.grat && m.ctx >= 16000); if (!g.length) return { ids: todos.map(m => m.id), modelo: null };
    const prefImg = [/gemini.*flash/, /gemma-3-27b/, /llama-4/, /mistral-small/, /qwen.*vl/, /gemma-3/, /./], prefTxt = [/llama-3\.3-70b/, /deepseek.*(v3|chat)/, /qwen.*(72|32)b/, /gpt-oss/, /mistral/, /gemma-3/, /llama/, /./];
    const pick = (L, prefs) => { for (const re of prefs) { const m = L.filter(x => re.test(x.id)).sort((a, b) => b.ctx - a.ctx); if (m.length) return m[0]; } return null; };
    const comImg = g.filter(m => m.img), esc = pick(comImg, prefImg) || pick(g, prefTxt);
    return { ids: g.map(m => m.id), todosIds: todos.map(m => m.id), modelo: esc.id, visao: !!esc.img };
  }
  const SEM_MODELO = /^404|not found|not supported|decommission|does not exist|model_not_found|invalid model|no longer|deprecat/i;

  // ---------- a chamada, no formato que o Estúdio já usa ----------
  async function chama(input, op = {}) {
    if (!ativo()) { abre(); throw erro('not_granted', 'Nenhuma IA conectada. Toque em "IA" no topo e conecte uma.'); }
    const c = conf(), M = msgs(input), ultimo = M[M.length - 1].content, fmt = formato(ultimo);
    const imgs = op.images ? Array.from(op.images.length !== undefined ? op.images : [op.images]) : [];
    if (imgs.length && !c.visao) throw erro('images_unavailable', 'O modelo escolhido não vê imagens.');
    const urls = await Promise.all(imgs.map(b64));
    let texto = '';
    if (c.tipo === 'gemini') {
      const semJ = c.semJSON || /gemma/i.test(c.modelo);
      const contents = M.map((m, i) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content + (semJ && fmt && i === M.length - 1 ? EMBRULHO : '') }, ...(i === M.length - 1 ? urls.map(u => ({ inline_data: { mime_type: u.slice(5, u.indexOf(';')), data: u.slice(u.indexOf(',') + 1) } })) : [])] }));
      const j = await http(`${c.base}/models/${encodeURIComponent(c.modelo)}:generateContent`, { contents, generationConfig: { temperature: .8, maxOutputTokens: 16384, ...(fmt && !semJ ? { responseMimeType: 'application/json' } : {}) } }, { 'x-goog-api-key': cfg.chave });
      const cand = j && j.candidates && j.candidates[0];
      if (!cand) throw erro(j && j.promptFeedback ? 'refused' : 'empty_completion', 'O Gemini não respondeu.');
      texto = ((cand.content && cand.content.parts) || []).map(p => p.text || '').join('');
    } else if (c.tipo === 'puter') {
      texto = await chamaPuter(c, M, fmt, urls);
    } else if (c.tipo === 'ollama') {
      const messages = M.map((m, i) => ({ role: m.role, content: m.content + (fmt && i === M.length - 1 ? EMBRULHO : ''), ...(i === M.length - 1 && urls.length ? { images: urls.map(u => u.slice(u.indexOf(',') + 1)) } : {}) }));
      const j = await http(`${c.base}/api/chat`, { model: c.modelo, messages, stream: false, ...(fmt ? { format: 'json' } : {}), options: { num_ctx: 16384, num_predict: -1, temperature: .8 } });
      texto = (j && j.message && j.message.content) || '';
    } else {
      const messages = M.map((m, i) => i === M.length - 1 ? { role: m.role, content: urls.length ? [{ type: 'text', text: m.content + (fmt ? EMBRULHO : '') }, ...urls.map(u => ({ type: 'image_url', image_url: { url: u } }))] : m.content + (fmt ? EMBRULHO : '') } : m);
      const cab = { Authorization: 'Bearer ' + cfg.chave }; if (cfg.prov === 'openrouter') { cab['HTTP-Referer'] = location.origin; cab['X-Title'] = 'Estudio Short Cartoon'; }
      const corpo = { model: c.modelo, messages, temperature: .8, ...(fmt ? { response_format: { type: 'json_object' } } : {}) }; let j;
      try { j = await http(`${c.base}/chat/completions`, corpo, cab); }
      catch (e) { if (fmt && /^(400|422)/.test(String(e.message))) { delete corpo.response_format; j = await http(`${c.base}/chat/completions`, corpo, cab); } else throw e; }   // alguns modelos grátis não têm modo JSON: o pedido já manda o JSON no texto
      texto = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    }
    texto = desembrulha(texto, fmt);
    if (!String(texto).trim()) throw erro('empty_completion', 'A IA devolveu uma resposta vazia.');
    if (typeof op.onText === 'function') try { op.onText({ text: texto, delta: texto }); } catch (e) { }
    return { text: texto, truncated: false, modelTierApplied: 'default' };
  }
  async function sample(input, op = {}) {
    try { return await chama(input, op); }
    catch (e) {
      if (!ativo() || !SEM_MODELO.test(String(e && e.message)) || PROV[cfg.prov].semChave && cfg.prov !== 'ollama' || (cfg.prov === 'openrouter' && !cfg.auto)) throw e;
      let c; try { c = await conserta({ ...cfg, base: cfg.base || PROV[cfg.prov].base, modelo: conf().modelo }); } catch (x) { throw e; }
      if (!c || !c.modelo || c.modelo === conf().modelo) throw e;
      cfg = { ...cfg, modelo: c.modelo, ...(c.visao !== undefined ? { visao: c.visao } : {}) }; grava(cfg); rotulo(); aviso('Troquei o modelo para ' + c.modelo + '.', 'ok');
      return await chama(input, op);
    }
  }
  sample.json = async (input, op) => { const r = await sample(input, op), s = r.text, i = Math.min(...['[', '{'].map(x => { const k = s.indexOf(x); return k < 0 ? 1e9 : k; })), f = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}'));
    try { return JSON.parse(i < 1e9 && f > i ? s.slice(i, f + 1) : s); } catch (e) { throw Object.assign(erro('invalid_json', 'A resposta não é JSON.'), { text: s }); } };
  sample.limits = async () => ({ maxPromptBytes: 262144, ...(ativo() && conf().visao ? { images: { maxCount: cfg.prov === 'puter' ? 1 : 6, maxInputBytes: 20e6, mediaTypes: ['image/jpeg', 'image/png', 'image/webp'] } } : {}) });

  // baixar: download comum do navegador
  const downloads = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); const a = document.createElement('a'); a.href = u; a.download = filename || 'arquivo'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } };
  window.claude = { use: async n => n === 'sample' ? sample : n === 'downloads' ? downloads : null };

  // ---------- login do OpenRouter (OAuth PKCE): entra com a conta e a chave vem sozinha ----------
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  async function entrarOpenRouter() {
    const v = b64url(crypto.getRandomValues(new Uint8Array(48)));
    let ch = v, met = 'plain';
    if (crypto.subtle) { ch = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); met = 'S256'; }
    sessionStorage.setItem('ssc_or', JSON.stringify({ v, met }));
    location.href = `https://openrouter.ai/auth?callback_url=${encodeURIComponent(location.origin + location.pathname)}&code_challenge=${encodeURIComponent(ch)}&code_challenge_method=${met}`;
  }
  async function voltaOpenRouter() {
    const q = new URLSearchParams(location.search), code = q.get('code'), s = sessionStorage.getItem('ssc_or'); if (!code || !s) return;
    history.replaceState(null, '', location.pathname); sessionStorage.removeItem('ssc_or');
    try { const { v, met } = JSON.parse(s), j = await http('https://openrouter.ai/api/v1/auth/keys', { code, code_verifier: v, code_challenge_method: met });
      if (!j || !j.key) throw new Error('sem chave'); cfg = { ...cfg, prov: 'openrouter', chave: j.key, base: '', modelo: cfg.prov === 'openrouter' && cfg.modelo && !cfg.auto ? cfg.modelo : '', auto: !(cfg.prov === 'openrouter' && cfg.modelo && !cfg.auto) }; grava(cfg); aviso('Conectado ao OpenRouter pelo login.', 'ok');
      try { const g = await gratisOR(); if (g && g.modelo && !(cfg.modelo)) { cfg = { ...cfg, modelo: g.modelo, visao: g.visao, auto: true }; grava(cfg); aviso('Usando o modelo grátis ' + g.modelo + (g.visao ? '' : ' (sem imagens: o coordenador fica desligado)') + '.', 'ok'); } } catch (e) { } }
    catch (e) { aviso('Não consegui concluir o login do OpenRouter: ' + (e.message || e), 'erro'); }
  }

  // reconhece o serviço pela chave: sk-or- OpenRouter · AIza Google · gsk_ Groq · sk- OpenAI
  const detecta = k => { k = String(k || '').trim(); return /^sk-or-/.test(k) ? 'openrouter' : /^AIza[\w-]{20,}/.test(k) ? 'gemini' : /^gsk_/.test(k) ? 'groq' : /^sk-/.test(k) ? 'openai' : null; };
  // ---------- Ollama: acha sozinho se estiver aberto ----------
  async function achaOllama(base = 'http://localhost:11434') {
    try { const ctl = new AbortController(); setTimeout(() => ctl.abort(), 1500); const r = await fetch(base.replace(/\/+$/, '') + '/api/tags', { signal: ctl.signal }); if (!r.ok) return null;
      const j = await r.json(), nomes = (j.models || []).map(m => m.name); return { nomes, gemma: nomes.find(n => /^gemma3/.test(n)) || null }; } catch (e) { return null; }
  }

  // ---------- painel "IA" ----------
  const st = document.createElement('style');
  st.textContent = `.ia-bt{float:right;margin:0 0 6px 8px;min-height:36px;padding:4px 10px;font-weight:700;font-size:13px}.ia-bt.ok{border-color:#3a9a5a}
  .ia-fundo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:flex;align-items:flex-end;justify-content:center}.ia-fundo[hidden]{display:none}
  .ia-caixa{background:var(--card,#fff);color:inherit;width:min(560px,100%);max-height:92vh;overflow:auto;border-radius:16px 16px 0 0;padding:16px 16px 22px;box-shadow:0 -6px 30px rgba(0,0,0,.25)}
  .ia-caixa h2{margin:0 0 6px;font-size:18px}.ia-caixa label{display:block;font-size:13px;font-weight:700;margin:12px 0 4px}.ia-caixa input,.ia-caixa select{width:100%;box-sizing:border-box}.ia-caixa label.ia-chk{display:flex;gap:10px;align-items:flex-start;font-weight:400}.ia-caixa label.ia-chk input{width:auto;min-height:0;margin-top:3px}
  .ia-linha{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.ia-linha button{flex:1 1 140px}.ia-msg{font-size:13px;margin:10px 0 0;min-height:1.2em}.ia-msg.ok{color:#2e8a4e}.ia-msg.erro{color:#c0392b}
  .ia-aviso{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#222;color:#fff;padding:10px 14px;border-radius:10px;font-size:14px;z-index:60;max-width:92vw}`;
  document.head.appendChild(st);
  function aviso(t, tipo) { const d = document.createElement('div'); d.className = 'ia-aviso'; d.textContent = t; if (tipo === 'erro') d.style.background = '#a93226'; document.body.appendChild(d); setTimeout(() => d.remove(), 5000); }
  const fundo = document.createElement('div'); fundo.className = 'ia-fundo'; fundo.hidden = true;
  fundo.innerHTML = `<div class="ia-caixa" role="dialog" aria-label="Conectar uma IA"><h2>Conectar uma IA</h2>
  <p class="peq">O Estúdio usa esta IA para escrever a história, criar as cenas, a direção de arte, o cérebro e o coordenador. A chave fica só neste aparelho.</p>
  <div id="iaLogin"><div class="ia-linha"><button id="iaEntrar" class="prim" type="button">Entrar e usar IA grátis (OpenRouter)</button></div><p class="peq">Entre com Google, GitHub ou e-mail. A chave é criada sozinha e o Estúdio escolhe um modelo grátis (que veja imagens, se houver). O plano grátis tem limite de pedidos por dia.</p></div>
  <div class="ia-linha"><button id="iaPuter" class="prim" type="button">Entrar com Puter (sem chave)</button></div><p class="peq">Outro jeito sem chave: o Puter é um serviço de terceiros. Os seus pedidos passam por ele e o uso conta na sua conta do Puter, com uma cota grátis por mês (depois pode ser cobrado). O código dele só carrega quando você toca aqui.</p>
  <div class="ia-linha"><button id="iaCola" type="button">Colar minha chave (reconhece sozinho)</button></div><p class="peq">Já tem uma chave do Google (Gemini/Gemma), Groq, OpenAI ou OpenRouter? Copie e toque aqui: o Estúdio acha o serviço e o modelo, testa e conecta.</p>
  <label for="iaProv">Qual IA</label><select id="iaProv">${Object.entries(PROV).map(([k, p]) => `<option value="${k}">${p.nome}</option>`).join('')}</select>

  <div id="iaChaveBox"><label for="iaChave">Chave da API</label><input id="iaChave" type="password" autocomplete="off" placeholder="cole aqui a chave"><p class="peq" id="iaOnde"></p></div>
  <label for="iaModelo">Modelo</label><input id="iaModelo" list="iaLista" autocomplete="off"><datalist id="iaLista"></datalist><div class="ia-linha"><button id="iaBusca" type="button">Buscar os modelos da minha chave</button></div>
  <label for="iaBase">Endereço (só mude se souber)</label><input id="iaBase" autocomplete="off">
  <label class="peq ia-chk"><input type="checkbox" id="iaVisao"> Este modelo vê imagens (necessário para o coordenador revisar o storyboard)</label>
  <div class="ia-linha"><button id="iaTesta" type="button">Testar</button><button id="iaSalva" class="prim" type="button">Salvar e usar</button></div>
  <div class="ia-linha"><button id="iaSai" type="button">Desconectar</button><button id="iaFecha" type="button">Fechar</button></div>
  <p class="ia-msg" id="iaMsg" role="status"></p></div>`;
  const $i = s => fundo.querySelector(s);
  function preenche(k) {
    const p = PROV[k], mesmo = k === cfg.prov;
    $i('#iaProv').value = k; $i('#iaChaveBox').hidden = !!p.semChave;
    $i('#iaChave').value = mesmo ? (cfg.chave || '') : ''; $i('#iaModelo').value = (mesmo && cfg.modelo) || p.modelo; $i('#iaBase').value = (mesmo && cfg.base) || p.base;
    $i('#iaVisao').checked = mesmo && cfg.visao !== undefined ? !!cfg.visao : p.visao;
    $i('#iaOnde').innerHTML = p.ondeChave ? `Sem chave? <a href="${p.ondeChave}" target="_blank" rel="noopener">Criar a chave aqui</a> (abre outra aba), copie e volte para tocar em <b>Colar minha chave</b>.` : '';
    if (k === 'ollama') achaOllama($i('#iaBase').value).then(o => { if (!o) msg('Não achei o Ollama aberto neste endereço. Veja o LEIA-ME.', 'erro'); else { msg(`Ollama encontrado: ${o.nomes.join(', ') || 'nenhum modelo baixado'}.${o.gemma ? '' : ' Baixe o Gemma 3 com: ollama pull gemma3'}`, o.gemma ? 'ok' : 'erro'); if (o.gemma && !(mesmo && cfg.modelo)) $i('#iaModelo').value = o.gemma; } });
  }
  const msg = (t, c = '') => { $i('#iaMsg').textContent = t; $i('#iaMsg').className = 'ia-msg ' + c; };
  const doForm = () => ({ prov: $i('#iaProv').value, chave: $i('#iaChave').value.trim(), modelo: $i('#iaModelo').value.trim(), base: $i('#iaBase').value.trim(), visao: $i('#iaVisao').checked });
  function abre() { preenche(cfg.prov || 'openrouter'); msg(ativo() ? 'Conectado: ' + PROV[cfg.prov].nome + ' · ' + conf().modelo : 'Nenhuma IA conectada ainda.', ativo() ? 'ok' : ''); fundo.hidden = false; }
  $i('#iaProv').onchange = () => { preenche($i('#iaProv').value); msg(''); };
  $i('#iaEntrar').onclick = () => entrarOpenRouter();
  $i('#iaPuter').onclick = async () => {
    const bt = $i('#iaPuter'); bt.disabled = true; msg('Abrindo o login do Puter...');
    try { const P = await carregaPuter(); let ja = false; try { ja = P.auth.isSignedIn(); } catch (e) { }
      if (!ja) await P.auth.signIn();
      msg('Entrou. Escolhendo um modelo...'); const m = await escolhePuter();
      cfg = { prov: 'puter', modelo: m.modelo, visao: m.visao, auto: true }; grava(cfg); rotulo();
      msg('Conectado ao Puter' + (m.modelo ? ' · ' + m.modelo : '') + (m.visao ? '' : ' (sem imagens: o coordenador fica desligado)') + '.', 'ok'); setTimeout(() => { fundo.hidden = true; }, 900); }
    catch (e) { msg(/popup|block/i.test(String(e && e.message)) ? 'O navegador bloqueou a janela do Puter. Toque de novo no botão.' : 'Não consegui entrar no Puter: ' + ((e && (e.message || (e.error && e.error.message))) || e), 'erro'); }
    finally { bt.disabled = false; }
  };
  async function busca(automatico) {
    const f = doForm(); if (!PROV[f.prov].semChave && !f.chave) { msg('Cole a chave primeiro.', 'erro'); return null; }
    msg('Buscando os modelos que a sua chave pode usar...');
    try { const c = await conserta({ ...f, base: f.base || PROV[f.prov].base });
      if (!c) { msg('Esse provedor não lista modelos. Digite o nome do modelo.', 'erro'); return null; }
      $i('#iaLista').innerHTML = c.ids.map(x => `<option value="${x.replace(/"/g, '')}">`).join('');
      if (!c.modelo) { msg(`A chave funciona, mas não achei um modelo de texto nela. Modelos: ${c.ids.slice(0, 8).join(', ') || 'nenhum'}.`, 'erro'); return null; }
      if (!c.igual) $i('#iaModelo').value = c.modelo;
      if (c.visao !== undefined) $i('#iaVisao').checked = !!c.visao;
      msg(c.igual ? `Modelo ok: ${c.modelo}. (${c.ids.length} disponíveis; toque no campo para ver a lista.)` : `Usei ${c.modelo}. ${c.aviso || ''}`.trim(), 'ok'); return c; }
    catch (e) { msg('Não consegui listar os modelos: ' + (e.message || e), 'erro'); return null; }
  }
  $i('#iaBusca').onclick = () => busca(false);
  // detecta o serviço enquanto você cola a chave no campo
  $i('#iaChave').addEventListener('input', () => { const k = detecta($i('#iaChave').value); if (k && k !== $i('#iaProv').value && !($i('#iaProv').value === 'gemma' && k === 'gemini')) { const v = $i('#iaChave').value; preenche(k); $i('#iaChave').value = v; msg('Reconheci a chave: ' + PROV[k].nome.split(' (')[0] + '. Toque em Testar.', 'ok'); } });
  // um toque: lê a área de transferência, reconhece o serviço, acha o modelo, testa e salva
  $i('#iaCola').onclick = async () => {
    let txt = ''; try { txt = (await navigator.clipboard.readText()) || ''; } catch (e) { msg('O navegador não deixou ler a área de transferência. Cole a chave no campo "Chave da API" que eu reconheço sozinho.', 'erro'); return; }
    const k = txt.trim().split(/\s+/)[0], prov = detecta(k);
    if (!prov) { msg('Não encontrei uma chave copiada. Copie a chave (ela começa com AIza, gsk_, sk- ou sk-or-) e toque de novo.', 'erro'); return; }
    preenche(prov); $i('#iaChave').value = k; msg('Reconheci: ' + PROV[prov].nome.split(' (')[0] + '. Buscando o modelo...');
    const c = prov === 'ollama' ? null : await busca(true); if (c === null && prov !== 'ollama') return;
    if (await testa()) { $i('#iaSalva').click(); }
  };
  $i('#iaFecha').onclick = () => { fundo.hidden = true; };
  fundo.onclick = e => { if (e.target === fundo) fundo.hidden = true; };
  $i('#iaSai').onclick = () => { cfg = {}; grava(cfg); msg('Desconectado.', ''); rotulo(); };
  $i('#iaSalva').onclick = () => { const f = doForm(); if (!PROV[f.prov].semChave && !f.chave) { msg('Cole a chave da API (ou use o login, no OpenRouter).', 'erro'); return; } cfg = { ...f, ...(cfg.auto && f.prov === 'openrouter' && f.modelo === cfg.modelo ? { auto: true } : {}) }; grava(cfg); rotulo(); msg('Salvo. Conectado: ' + PROV[f.prov].nome + ' · ' + conf().modelo, 'ok'); setTimeout(() => { fundo.hidden = true; }, 700); };
  async function testa() {
    let ok = false; const velho = cfg, f = doForm(); if (!PROV[f.prov].semChave && !f.chave) { msg('Cole a chave primeiro.', 'erro'); return false; }
    cfg = f; msg('Testando...');
    try { const r = await sample('Responda SOMENTE com JSON neste formato: {"ok": true, "frase": "uma frase curta em português"}'); const j = JSON.parse(r.text); const usado = cfg.modelo;
      if (usado && usado !== f.modelo) $i('#iaModelo').value = usado;   // o modelo antigo não existia: o campo já mostra o que funcionou
      msg('Funcionou! A IA respondeu: ' + (j.frase || 'ok') + (usado && usado !== f.modelo ? ` (usei o modelo ${usado}: o ${f.modelo || 'anterior'} não existe para essa chave)` : '') + (f.visao ? '' : ' (sem imagens: o coordenador fica desligado)'), 'ok'); ok = true; }
    catch (e) { msg('Não funcionou: ' + (e.message || e), 'erro'); }
    finally { cfg = velho; }
    // "Testar" já corrige sozinho um modelo que não existe: o campo Modelo é atualizado
    if (/^404|not found|not supported|decommission|does not exist/i.test($i('#iaMsg').textContent.replace('Não funcionou: ', ''))) { const c = await busca(true); if (c && c.modelo && !c.igual) msg(`O modelo antigo não existia. Troquei para ${c.modelo}: toque em Testar de novo.`, 'ok'); }
    return ok;
  }
  $i('#iaTesta').onclick = () => testa();
  const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'ia-bt'; bt.onclick = abre;
  function rotulo() {
    bt.textContent = ativo() ? 'IA: ' + PROV[cfg.prov].nome.split(' (')[0] : 'Conectar IA'; bt.classList.toggle('ok', !!ativo());
    const op = document.querySelector('#assist option[value=claude]'); if (op) op.textContent = ativo() ? PROV[cfg.prov].nome.split(' (')[0] + ' (automático)' : 'IA automática';
  }
  function monta() {
    document.body.appendChild(fundo);
    const h = document.querySelector('header'); if (h) h.insertBefore(bt, h.firstChild); rotulo();
    // textos que falavam do Claude
    const p = h && h.querySelector('p'); if (p) p.textContent = 'Escreva o tema e toque em Criar vídeo. A IA conectada escreve a história e cria as cenas; a voz e o vídeo vertical de 60 s são feitos neste aparelho.';
    const fb = document.querySelector('option[value=faber]'); if (fb) fb.remove();   // a voz Piper Faber não vem no pacote local
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', monta); else monta();

  // ---------- conectar sozinho ----------
  (async () => {
    await voltaOpenRouter();
    if (!ativo()) { const o = await achaOllama(); if (o && o.gemma) { cfg = { prov: 'ollama', modelo: o.gemma, base: '', visao: true }; grava(cfg); aviso('Ollama encontrado no computador: usando ' + o.gemma + '.', 'ok'); } }
    rotulo(); if (!ativo()) setTimeout(() => { if (!ativo()) abre(); }, 1200);
  })();
  // app instalável (PWA): funciona em https ou localhost
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  window.IA = { sample, abre, PROV, config: () => ({ ...cfg, chave: cfg.chave ? '••••' : '' }) };
})();
