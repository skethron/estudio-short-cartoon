// Ponte ChatGPT <-> Estúdio Short Cartoon. Sem dependências: só Node.js 18+.
// Serve o estúdio em http://localhost:8787, expõe um servidor MCP em /mcp/<senha> e,
// se houver cloudflared, abre um endereço https público (necessário para o ChatGPT enxergar o seu computador).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..');
const PORTA = Number(process.env.PORTA || 8787);
const ARQ_SENHA = path.join(AQUI, '.senha');
let SENHA = process.env.SENHA || (fs.existsSync(ARQ_SENHA) ? fs.readFileSync(ARQ_SENHA, 'utf8').trim() : '');
if (!SENHA) { SENHA = crypto.randomBytes(16).toString('hex'); try { fs.writeFileSync(ARQ_SENHA, SENHA); } catch {} }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

// ---------- ligação com a página do estúdio (SSE + respostas) ----------
const paginas = new Set();
const espera = new Map();
let seq = 0;
function pede(tipo, dados, ms = 60000) {
  if (!paginas.size) return Promise.reject(new Error('O estúdio não está aberto no navegador do computador. Abra http://localhost:' + PORTA + ' e tente de novo.'));
  const id = ++seq;
  return new Promise((ok, falha) => {
    const t = setTimeout(() => { espera.delete(id); falha(new Error('O estúdio não respondeu a tempo.')); }, ms);
    espera.set(id, { ok: v => { clearTimeout(t); ok(v); }, falha });
    const msg = `data: ${JSON.stringify({ id, tipo, dados })}\n\n`;
    for (const r of paginas) r.write(msg);
  });
}

// ---------- MCP ----------
const FERRAMENTAS = [
  { name: 'estudio_instrucoes', description: 'COMECE POR AQUI. Devolve as instruções completas e o formato exato para escrever o roteiro de um vídeo curto no Estúdio Short Cartoon (inclui o que o estúdio sabe desenhar). Depois de receber, escreva o roteiro seguindo o formato à risca e chame estudio_enviar_roteiro.',
    inputSchema: { type: 'object', properties: { tema: { type: 'string', description: 'Tema ou ideia do vídeo, em português.' } }, required: ['tema'] } },
  { name: 'estudio_enviar_roteiro', description: 'Envia ao estúdio o roteiro escrito (linha SINOPSE: e uma linha por cena, campos separados por barra vertical, exatamente como pedido em estudio_instrucoes). O estúdio monta as cenas e devolve se deu certo.',
    inputSchema: { type: 'object', properties: { roteiro: { type: 'string', description: 'Texto completo, sem markdown.' } }, required: ['roteiro'] } },
  { name: 'estudio_estado', description: 'Mostra o estado atual do estúdio: tema, sinopse, quantidade de cenas e a última mensagem.', inputSchema: { type: 'object', properties: {} } },
  { name: 'estudio_ping', description: 'Testa a ligação com o estúdio aberto no computador.', inputSchema: { type: 'object', properties: {} } },
];
const texto = (t, erro) => ({ content: [{ type: 'text', text: t }], ...(erro ? { isError: true } : {}) });

async function chamaFerramenta(nome, a = {}) {
  try {
    if (nome === 'estudio_ping') return texto(paginas.size ? 'Ligado: o estúdio está aberto no computador.' : 'O servidor responde, mas o estúdio NÃO está aberto no navegador (abra http://localhost:' + PORTA + ').', !paginas.size);
    if (nome === 'estudio_instrucoes') { const r = await pede('pedido', { tema: String(a.tema || '') }); return texto(r); }
    if (nome === 'estudio_enviar_roteiro') { const r = await pede('roteiro', { texto: String(a.roteiro || '') }); return texto(r.msg, !r.ok); }
    if (nome === 'estudio_estado') { const r = await pede('estado', {}); return texto(JSON.stringify(r, null, 1)); }
    return texto('Ferramenta desconhecida: ' + nome, true);
  } catch (e) { return texto(String(e.message || e), true); }
}

async function rpc(m) {
  const { id, method, params } = m;
  const res = r => ({ jsonrpc: '2.0', id, result: r });
  if (method === 'initialize') return res({ protocolVersion: params?.protocolVersion || '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'estudio-short-cartoon', version: '1.0.0' }, instructions: 'Ponte para o Estúdio Short Cartoon aberto no computador do usuário. Para criar um vídeo: chame estudio_instrucoes com o tema, escreva o roteiro no formato pedido e envie com estudio_enviar_roteiro.' });
  if (method === 'ping') return res({});
  if (method === 'tools/list') return res({ tools: FERRAMENTAS });
  if (method === 'tools/call') return res(await chamaFerramenta(params?.name, params?.arguments));
  if (method === 'resources/list') return res({ resources: [] });
  if (method === 'prompts/list') return res({ prompts: [] });
  if (id === undefined) return null; // notificação
  return { jsonrpc: '2.0', id, error: { code: -32601, message: 'método não suportado: ' + method } };
}

const lerCorpo = req => new Promise(ok => { const b = []; req.on('data', c => b.push(c)); req.on('end', () => ok(Buffer.concat(b).toString('utf8'))); });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS', 'Access-Control-Expose-Headers': 'Mcp-Session-Id' };

const srv = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = decodeURIComponent(url.pathname);
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  // --- MCP ---
  if (p === '/mcp/' + SENHA || p === '/mcp/' + SENHA + '/') {
    if (req.method === 'POST') {
      let corpo; try { corpo = JSON.parse(await lerCorpo(req)); } catch { res.writeHead(400, CORS); return res.end('json inválido'); }
      const lote = Array.isArray(corpo);
      const outs = (await Promise.all((lote ? corpo : [corpo]).map(rpc))).filter(Boolean);
      if (!outs.length) { res.writeHead(202, CORS); return res.end(); }
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json', 'Mcp-Session-Id': 'estudio' });
      return res.end(JSON.stringify(lote ? outs : outs[0]));
    }
    if (req.method === 'DELETE') { res.writeHead(200, CORS); return res.end(); }
    res.writeHead(405, { ...CORS, Allow: 'POST' }); return res.end();
  }
  if (p.startsWith('/mcp/')) { res.writeHead(404, CORS); return res.end('senha incorreta'); }
  // --- página do estúdio ---
  if (p === '/ponte/ping') { res.writeHead(200, { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end('{"ponte":true}'); }
  if (p === '/ponte/eventos') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 2000\n\n'); paginas.add(res);
    const bat = setInterval(() => res.write(': ok\n\n'), 20000);
    req.on('close', () => { clearInterval(bat); paginas.delete(res); });
    return;
  }
  if (p === '/ponte/resp' && req.method === 'POST') {
    try { const { id, valor, erro } = JSON.parse(await lerCorpo(req)); const e = espera.get(id); if (e) { espera.delete(id); erro ? e.falha(new Error(erro)) : e.ok(valor); } } catch {}
    res.writeHead(204); return res.end();
  }
  // --- arquivos estáticos ---
  let f = path.normalize(path.join(RAIZ, p === '/' ? 'index.html' : p));
  if (!f.startsWith(RAIZ + path.sep) || f.startsWith(AQUI + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('não encontrado'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
});

// ---------- endereço público (cloudflared) ----------
function tunel() {
  const exe = [path.join(AQUI, 'cloudflared.exe'), path.join(AQUI, 'cloudflared'), 'cloudflared'].find(c => c === 'cloudflared' || fs.existsSync(c));
  let p; try { p = spawn(exe, ['tunnel', '--no-autoupdate', '--url', 'http://localhost:' + PORTA], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch { return semTunel(); }
  let achou = false;
  const ler = d => { const m = String(d).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/); if (m && !achou) { achou = true; mostra(m[0]); } };
  p.stdout.on('data', ler); p.stderr.on('data', ler);
  p.on('error', semTunel);
  p.on('exit', () => { if (!achou) semTunel(); else console.log('\n[!] O túnel caiu. Feche e abra INICIAR-PONTE de novo (o endereço muda).'); });
  process.on('exit', () => { try { p.kill(); } catch {} });
}
let avisouSem = false;
function semTunel() { if (avisouSem) return; avisouSem = true; console.log('\n[!] Não consegui abrir o endereço público (cloudflared ausente). O ChatGPT não consegue enxergar o computador sem ele. Veja o LEIA-ME-PONTE.txt.'); }
function mostra(base) {
  console.log('\n==================================================================');
  console.log(' ENDEREÇO PARA COLAR NO CHATGPT (Configurações > Conectores > Criar):\n');
  console.log('   ' + base + '/mcp/' + SENHA);
  console.log('\n Autenticação: nenhuma. Não compartilhe este endereço com ninguém.');
  console.log('==================================================================\n');
}

srv.listen(PORTA, '127.0.0.1', () => {
  console.log('Estúdio rodando em http://localhost:' + PORTA);
  console.log('Endereço local do MCP: http://localhost:' + PORTA + '/mcp/' + SENHA);
  if (!process.env.SEM_TUNEL) tunel();
  if (!process.env.SEM_NAVEGADOR && process.platform === 'win32') spawn('cmd', ['/c', 'start', '', 'http://localhost:' + PORTA], { stdio: 'ignore' });
});
srv.on('error', e => { console.log('Erro: ' + e.message + (e.code === 'EADDRINUSE' ? ' (a ponte já está aberta em outra janela?)' : '')); process.exit(1); });
