// Proxy para a API da NVIDIA (Cloudflare Worker, plano grátis).
// A NVIDIA não deixa o navegador chamá-la direto (CORS). Este Worker recebe o pedido do app, repassa para a NVIDIA
// com a SUA chave (que vem no cabeçalho Authorization) e devolve a resposta com a permissão que o navegador exige.
// Só atende o site do app (PERMITIDOS) e só os caminhos /v1/models e /v1/chat/completions.
const ALVO = 'https://integrate.api.nvidia.com';
const PERMITIDOS = ['https://skethron.github.io'];   // troque se o seu app estiver em outro endereço

export default {
  async fetch(req) {
    const origem = req.headers.get('Origin') || '', ok = PERMITIDOS.includes(origem);
    const cors = { 'Access-Control-Allow-Origin': ok ? origem : PERMITIDOS[0], 'Access-Control-Allow-Headers': 'authorization, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!ok) return new Response('origem não autorizada', { status: 403, headers: cors });
    const url = new URL(req.url);
    if (!/^\/v1\/(models|chat\/completions)$/.test(url.pathname)) return new Response('caminho não permitido', { status: 404, headers: cors });
    const r = await fetch(ALVO + url.pathname + url.search, { method: req.method, headers: { 'content-type': 'application/json', 'authorization': req.headers.get('authorization') || '' }, body: req.method === 'POST' ? req.body : undefined });
    const h = new Headers(r.headers); for (const [k, v] of Object.entries(cors)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  }
};
