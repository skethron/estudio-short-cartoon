// ia.js — conector de IA para rodar o Estúdio FORA do Claude (no seu computador).
// Dentro do Claude este arquivo não faz nada: o Estúdio usa o próprio Claude.
// Fora dele, cria a mesma interface que o resto do Estúdio já usa (claude.use('sample') e claude.use('downloads')),
// mas falando com ChatGPT (OpenAI), Gemini (Google), Llama 3.3 70B (Groq), OpenRouter (login) ou Ollama local (Gemma 3).
// A chave fica guardada só neste aparelho (localStorage). Nunca publique esta pasta com uma chave dentro.
(function () {
  if (window.claude && window.claude.use) return;   // está dentro do Claude: nada a fazer
  window.IA_LOCAL = true;

  const PROV = {
    openai: { nome: 'ChatGPT (OpenAI)', tipo: 'oai', base: 'https://api.openai.com/v1', modelo: 'gpt-4o-mini', visao: true, ondeChave: 'https://platform.openai.com/api-keys' },
    gemini: { nome: 'Gemini (Google)', tipo: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemini-2.5-flash', visao: true, ondeChave: 'https://aistudio.google.com/apikey' },
    gemma: { nome: 'Gemma 3 27B (Google, grátis, roda na nuvem)', tipo: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemma-3-27b-it', visao: true, semJSON: true, ondeChave: 'https://aistudio.google.com/apikey' },
    groq: { nome: 'Llama 3.3 70B (Groq)', tipo: 'oai', base: 'https://api.groq.com/openai/v1', modelo: 'llama-3.3-70b-versatile', visao: false, ondeChave: 'https://console.groq.com/keys' },
    openrouter: { nome: 'OpenRouter (entrar com login: GPT, Gemini, Llama, Gemma...)', tipo: 'oai', base: 'https://openrouter.ai/api/v1', modelo: 'openai/gpt-4o-mini', visao: true, login: true, ondeChave: 'https://openrouter.ai/keys' },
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

  // ---------- a chamada, no formato que o Estúdio já usa ----------
  async function sample(input, op = {}) {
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
    } else if (c.tipo === 'ollama') {
      const messages = M.map((m, i) => ({ role: m.role, content: m.content + (fmt && i === M.length - 1 ? EMBRULHO : ''), ...(i === M.length - 1 && urls.length ? { images: urls.map(u => u.slice(u.indexOf(',') + 1)) } : {}) }));
      const j = await http(`${c.base}/api/chat`, { model: c.modelo, messages, stream: false, ...(fmt ? { format: 'json' } : {}), options: { num_ctx: 16384, num_predict: -1, temperature: .8 } });
      texto = (j && j.message && j.message.content) || '';
    } else {
      const messages = M.map((m, i) => i === M.length - 1 ? { role: m.role, content: urls.length ? [{ type: 'text', text: m.content + (fmt ? EMBRULHO : '') }, ...urls.map(u => ({ type: 'image_url', image_url: { url: u } }))] : m.content + (fmt ? EMBRULHO : '') } : m);
      const cab = { Authorization: 'Bearer ' + cfg.chave }; if (cfg.prov === 'openrouter') { cab['HTTP-Referer'] = location.origin; cab['X-Title'] = 'Estudio Short Cartoon'; }
      const j = await http(`${c.base}/chat/completions`, { model: c.modelo, messages, temperature: .8, ...(fmt ? { response_format: { type: 'json_object' } } : {}) }, cab);
      texto = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    }
    texto = desembrulha(texto, fmt);
    if (!String(texto).trim()) throw erro('empty_completion', 'A IA devolveu uma resposta vazia.');
    if (typeof op.onText === 'function') try { op.onText({ text: texto, delta: texto }); } catch (e) { }
    return { text: texto, truncated: false, modelTierApplied: 'default' };
  }
  sample.json = async (input, op) => { const r = await sample(input, op), s = r.text, i = Math.min(...['[', '{'].map(x => { const k = s.indexOf(x); return k < 0 ? 1e9 : k; })), f = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}'));
    try { return JSON.parse(i < 1e9 && f > i ? s.slice(i, f + 1) : s); } catch (e) { throw Object.assign(erro('invalid_json', 'A resposta não é JSON.'), { text: s }); } };
  sample.limits = async () => ({ maxPromptBytes: 262144, ...(ativo() && conf().visao ? { images: { maxCount: 6, maxInputBytes: 20e6, mediaTypes: ['image/jpeg', 'image/png', 'image/webp'] } } : {}) });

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
      if (!j || !j.key) throw new Error('sem chave'); cfg = { ...cfg, prov: 'openrouter', chave: j.key, base: '', modelo: cfg.prov === 'openrouter' && cfg.modelo ? cfg.modelo : '' }; grava(cfg); aviso('Conectado ao OpenRouter pelo login.', 'ok'); }
    catch (e) { aviso('Não consegui concluir o login do OpenRouter: ' + (e.message || e), 'erro'); }
  }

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
  <label for="iaProv">Qual IA</label><select id="iaProv">${Object.entries(PROV).map(([k, p]) => `<option value="${k}">${p.nome}</option>`).join('')}</select>
  <div id="iaLogin" hidden><div class="ia-linha"><button id="iaEntrar" class="prim" type="button">Entrar com OpenRouter</button></div><p class="peq">Entre com a sua conta (Google, GitHub ou e-mail) e a chave é criada sozinha. Pelo OpenRouter você usa GPT, Gemini, Llama 70B, Gemma e outros com o mesmo login.</p></div>
  <div id="iaChaveBox"><label for="iaChave">Chave da API</label><input id="iaChave" type="password" autocomplete="off" placeholder="cole aqui a chave"><p class="peq" id="iaOnde"></p></div>
  <label for="iaModelo">Modelo</label><input id="iaModelo" autocomplete="off">
  <label for="iaBase">Endereço (só mude se souber)</label><input id="iaBase" autocomplete="off">
  <label class="peq ia-chk"><input type="checkbox" id="iaVisao"> Este modelo vê imagens (necessário para o coordenador revisar o storyboard)</label>
  <div class="ia-linha"><button id="iaTesta" type="button">Testar</button><button id="iaSalva" class="prim" type="button">Salvar e usar</button></div>
  <div class="ia-linha"><button id="iaSai" type="button">Desconectar</button><button id="iaFecha" type="button">Fechar</button></div>
  <p class="ia-msg" id="iaMsg" role="status"></p></div>`;
  const $i = s => fundo.querySelector(s);
  function preenche(k) {
    const p = PROV[k], mesmo = k === cfg.prov;
    $i('#iaProv').value = k; $i('#iaLogin').hidden = !p.login; $i('#iaChaveBox').hidden = !!p.semChave;
    $i('#iaChave').value = mesmo ? (cfg.chave || '') : ''; $i('#iaModelo').value = (mesmo && cfg.modelo) || p.modelo; $i('#iaBase').value = (mesmo && cfg.base) || p.base;
    $i('#iaVisao').checked = mesmo && cfg.visao !== undefined ? !!cfg.visao : p.visao;
    $i('#iaOnde').textContent = p.ondeChave ? 'Onde pegar a chave: ' + p.ondeChave : '';
    if (k === 'ollama') achaOllama($i('#iaBase').value).then(o => { if (!o) msg('Não achei o Ollama aberto neste endereço. Veja o LEIA-ME.', 'erro'); else { msg(`Ollama encontrado: ${o.nomes.join(', ') || 'nenhum modelo baixado'}.${o.gemma ? '' : ' Baixe o Gemma 3 com: ollama pull gemma3'}`, o.gemma ? 'ok' : 'erro'); if (o.gemma && !(mesmo && cfg.modelo)) $i('#iaModelo').value = o.gemma; } });
  }
  const msg = (t, c = '') => { $i('#iaMsg').textContent = t; $i('#iaMsg').className = 'ia-msg ' + c; };
  const doForm = () => ({ prov: $i('#iaProv').value, chave: $i('#iaChave').value.trim(), modelo: $i('#iaModelo').value.trim(), base: $i('#iaBase').value.trim(), visao: $i('#iaVisao').checked });
  function abre() { preenche(cfg.prov || 'openrouter'); msg(ativo() ? 'Conectado: ' + PROV[cfg.prov].nome + ' · ' + conf().modelo : 'Nenhuma IA conectada ainda.', ativo() ? 'ok' : ''); fundo.hidden = false; }
  $i('#iaProv').onchange = () => { preenche($i('#iaProv').value); msg(''); };
  $i('#iaEntrar').onclick = () => entrarOpenRouter();
  $i('#iaFecha').onclick = () => { fundo.hidden = true; };
  fundo.onclick = e => { if (e.target === fundo) fundo.hidden = true; };
  $i('#iaSai').onclick = () => { cfg = {}; grava(cfg); msg('Desconectado.', ''); rotulo(); };
  $i('#iaSalva').onclick = () => { const f = doForm(); if (!PROV[f.prov].semChave && !f.chave) { msg('Cole a chave da API (ou use o login, no OpenRouter).', 'erro'); return; } cfg = f; grava(cfg); rotulo(); msg('Salvo. Conectado: ' + PROV[f.prov].nome + ' · ' + conf().modelo, 'ok'); setTimeout(() => { fundo.hidden = true; }, 700); };
  $i('#iaTesta').onclick = async () => {
    const velho = cfg, f = doForm(); if (!PROV[f.prov].semChave && !f.chave) { msg('Cole a chave primeiro.', 'erro'); return; }
    cfg = f; msg('Testando...');
    try { const r = await sample('Responda SOMENTE com JSON neste formato: {"ok": true, "frase": "uma frase curta em português"}'); const j = JSON.parse(r.text); msg('Funcionou! A IA respondeu: ' + (j.frase || 'ok') + (f.visao ? '' : ' (sem imagens: o coordenador fica desligado)'), 'ok'); }
    catch (e) { msg('Não funcionou: ' + (e.message || e), 'erro'); }
    finally { cfg = velho; }
  };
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
