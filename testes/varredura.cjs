// Varredura de erros ANTES do vídeo de verdade: imagina o que um roteirista (IA) pode pedir, monta cada coisa no motor,
// confere (some? cortado? gigante? não existe?) e gera folhas de contato para olhar.
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/varredura.cjs [itens|personagens|mundos|temas]
// Saída: testes/varredura/folha-*.jpg, relatorio.json, relatorio.md
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'varredura'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const SO = process.argv[2] || '';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo, itens = [], extra = {}) => ({ dur: 2.2, fala, mundo, p1: 'cidadao', p2: '', rosto: 'surpresa', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens }, ...extra });

// ---- o que um roteirista pode pedir, imaginado a partir dos 16 temas do banco (e do dia a dia) ----
const ITENS = {
  'tema: dragão / música / sono': ['dragão', 'dragãozinho', 'violão', 'microfone', 'nota musical', 'cama', 'travesseiro', 'lua', 'estrela', 'fogo', 'caverna', 'ovo'],
  'tema: escola / apresentação': ['mochila', 'lousa', 'quadro negro', 'carteira escolar', 'giz', 'projetor', 'computador', 'notebook', 'caderno', 'lápis', 'relógio', 'sino', 'folha de papel', 'cadeira'],
  'tema: prédio / terror leve': ['porta', 'elevador', 'escada', 'corredor', 'janela', 'maçaneta', 'chave', 'lanterna', 'vela', 'sombra na parede', 'vulto', 'fantasma', 'monstro', 'teia de aranha', 'gato preto', 'relógio de parede'],
  'tema: fundo do mar': ['peixe', 'peixe esquisito', 'polvo', 'água-viva', 'tubarão', 'baleia', 'caranguejo', 'estrela-do-mar', 'alga', 'coral', 'bolhas', 'tesouro', 'âncora', 'submarino'],
  'tema: vovó / horta': ['horta', 'cenoura', 'tomate', 'regador', 'enxada', 'pá', 'cerca', 'espantalho', 'minhoca', 'coelho', 'capa de herói', 'abóbora', 'flores', 'árvore', 'balde'],
  'tema: pelúcia / loja': ['urso de pelúcia', 'pelúcia', 'prateleira', 'caixa de brinquedo', 'bola', 'boneca', 'carrinho de brinquedo', 'balão', 'robô de brinquedo', 'placa de promoção', 'caixa registradora', 'vitrine'],
  'tema: futebol de rua / bichos': ['bola de futebol', 'trave', 'gol', 'apito', 'cachorro', 'gato', 'galinha', 'pato', 'porco', 'rato', 'pombo', 'torcida', 'chuteira', 'camisa de time', 'troféu'],
  'tema: sobrevivência / prova': ['fogueira', 'barraca', 'corda', 'ponte de corda', 'montanha', 'rio', 'tronco', 'machado', 'mapa', 'bússola', 'cobra', 'jacaré', 'penhasco', 'comida', 'cronômetro'],
  'tema: bastão / computador': ['espada', 'escudo', 'arco e flecha', 'tela de computador', 'mouse', 'teclado', 'portal', 'raio', 'explosão', 'cubo'],
  'tema: vila quadrada / monstro': ['casa de bloco', 'bloco', 'monstro', 'calendário', 'despertador', 'café', 'xícara', 'cama', 'nuvem de tempestade'],
  'tema: gata mãe / filhote': ['gata', 'filhote de gato', 'gatinho', 'cesta', 'caixa de papelão', 'leite', 'novelo de lã', 'rato', 'pássaro', 'cerca', 'telhado', 'chuva', 'poça'],
  'tema: robô pintor / cidade': ['robô', 'pincel', 'balde de tinta', 'tinta', 'escada de pintor', 'prédio', 'prédio cinza', 'arco-íris', 'mural', 'graffiti', 'cavalete', 'paleta'],
  'tema: lua / dormir': ['lua', 'estrela', 'nuvem', 'telhado', 'chaminé', 'cama de criança', 'cobertor', 'ursinho', 'coruja', 'vaga-lume', 'luz de poste', 'sono', 'zzz', 'lençol'],
  'dia a dia': ['ônibus', 'carro', 'moto', 'bicicleta', 'táxi', 'ambulância', 'avião', 'helicóptero', 'navio', 'barco', 'trem', 'caminhão', 'banco', 'poste', 'semáforo', 'placa', 'lixeira', 'hidrante', 'cone', 'barreira', 'celular', 'mala', 'guarda-chuva', 'chapéu', 'óculos', 'bolo', 'pizza', 'presente', 'dinheiro', 'carta', 'telefone', 'televisão', 'sofá', 'mesa', 'geladeira', 'fogão', 'pia', 'espelho', 'sombra do personagem', 'clone', 'estátua', 'fantasma do personagem'],
};
// cenas imaginadas por tema (fala + itens), como a IA tende a escrever
const TEMAS = [
  ['Dragãozinho canta para dormir', [C('O dragãozinho abriu a boca e cantou uma música bem baixinho.', 'interior', [{ nome: 'dragãozinho', tamanho: 0, onde: 'perto' }]), C('Ele soltou uma chama pequena e as estrelas piscaram no céu.', 'noite', [{ nome: 'estrela', tamanho: 0, onde: 'alto' }]), C('A caverna ficou quentinha enquanto ele cantava.', 'interior', [{ nome: 'caverna', tamanho: 0, onde: 'fundo' }])]],
  ['Primeiro dia na escola', [C('A sala de aula estava cheia e ninguém sabia o nome dele.', 'interior', [{ nome: 'carteira escolar', tamanho: 4, onde: 'fundo' }]), C('Ele abriu a mochila e o caderno caiu no chão.', 'interior', [{ nome: 'mochila', tamanho: 0, onde: 'perto' }, { nome: 'caderno', tamanho: 0, onde: 'chao' }]), C('A professora escreveu o nome dele errado na lousa.', 'interior', [{ nome: 'lousa', tamanho: 0, onde: 'fundo' }], { p2: 'professor' })]],
  ['Prédio onde ninguém se fala', [C('No elevador, todos olhavam para o chão.', 'interior', [{ nome: 'elevador', tamanho: 0, onde: 'fundo' }]), C('Uma porta bateu três vezes no corredor escuro.', 'noite', [{ nome: 'porta', tamanho: 0, onde: 'fundo' }]), C('Ele viu uma sombra se mexer na parede.', 'interior', [{ nome: 'sombra do personagem', tamanho: 0, onde: 'perto' }])]],
  ['Reunião dos peixes esquisitos', [C('Os peixes se juntaram em volta da mesa de coral.', 'mar', [{ nome: 'peixe', tamanho: 5, onde: 'volta' }]), C('Um polvo de óculos pediu silêncio.', 'mar', [{ nome: 'polvo', tamanho: 0, onde: 'perto' }]), C('Uma baleia entrou atrasada na reunião.', 'mar', [{ nome: 'baleia', tamanho: 0, onde: 'fundo' }])]],
  ['Vovó heroína da horta', [C('Alguém pisou na horta da vovó.', 'campo', [{ nome: 'horta', tamanho: 0, onde: 'fundo' }, { nome: 'cenoura', tamanho: 3, onde: 'chao' }], { p1: 'idosa' }), C('A vovó vestiu a capa e pegou o regador.', 'campo', [{ nome: 'regador', tamanho: 0, onde: 'perto' }], { p1: 'idosa' }), C('Um coelho fugiu com uma cenoura.', 'campo', [{ nome: 'coelho', tamanho: 0, onde: 'direita' }, { nome: 'cenoura', tamanho: 0, onde: 'perto' }], { p1: 'idosa' })]],
  ['Pelúcia ganha vida', [C('Na prateleira, o ursinho de pelúcia abriu os olhos.', 'interior', [{ nome: 'prateleira', tamanho: 0, onde: 'fundo' }, { nome: 'urso de pelúcia', tamanho: 0, onde: 'perto' }]), C('Ele pulou da prateleira e caiu em cima de uma bola.', 'interior', [{ nome: 'bola', tamanho: 0, onde: 'chao' }]), C('O dono da loja não percebeu nada.', 'interior', [{ nome: 'caixa registradora', tamanho: 0, onde: 'fundo' }], { p1: 'padeiro' })]],
  ['Bate na porta às 3 da manhã', [C('O relógio marcava três da manhã.', 'noite', [{ nome: 'relógio de parede', tamanho: 0, onde: 'fundo' }]), C('Alguém bateu na porta devagar.', 'noite', [{ nome: 'porta', tamanho: 0, onde: 'frente' }]), C('Ele olhou pelo olho mágico e não viu ninguém.', 'noite', [{ nome: 'porta', tamanho: 0, onde: 'frente' }], { camera: 'perto' })]],
  ['Futebol de rua dos bichos', [C('O cachorro chutou a bola para o gato.', 'rua', [{ nome: 'cachorro', tamanho: 0, onde: 'esquerda' }, { nome: 'gato', tamanho: 0, onde: 'direita' }, { nome: 'bola de futebol', tamanho: 0, onde: 'chao' }]), C('A galinha defendeu o gol com as asas.', 'rua', [{ nome: 'galinha', tamanho: 0, onde: 'perto' }, { nome: 'trave', tamanho: 0, onde: 'fundo' }]), C('Os patos gritaram na torcida.', 'rua', [{ nome: 'pato', tamanho: 4, onde: 'volta' }])]],
  ['Pior apresentação do trabalho', [C('Ele abriu o notebook e a tela ficou azul.', 'interior', [{ nome: 'notebook', tamanho: 0, onde: 'perto' }]), C('O projetor mostrou o slide errado.', 'interior', [{ nome: 'projetor', tamanho: 0, onde: 'fundo' }]), C('O chefe olhou o relógio.', 'interior', [{ nome: 'relógio', tamanho: 0, onde: 'fundo' }], { p2: 'chefe' })]],
  ['Sobrevivência: prova impossível', [C('Cinco candidatos chegaram à beira do penhasco.', 'campo', [{ nome: 'penhasco', tamanho: 0, onde: 'fundo' }], { p2: 'guerreiro' }), C('A ponte de corda balançou com o vento.', 'campo', [{ nome: 'ponte de corda', tamanho: 0, onde: 'fundo' }]), C('Ele acendeu a fogueira com muito esforço.', 'noite', [{ nome: 'fogueira', tamanho: 0, onde: 'perto' }])]],
  ['Duelo de bonecos de bastão', [C('Os dois lutadores pegaram suas espadas.', 'campo', [{ nome: 'espada', tamanho: 0, onde: 'perto' }], { p2: 'espadachim' }), C('Um raio caiu entre eles.', 'tempestade', [{ nome: 'raio', tamanho: 0, onde: 'fundo' }]), C('A tela do computador piscou e o jogo acabou.', 'interior', [{ nome: 'tela de computador', tamanho: 0, onde: 'perto' }])]],
  ['Vila quadrada e o monstro', [C('O monstro acordou com o despertador de segunda-feira.', 'interior', [{ nome: 'monstro', tamanho: 0, onde: 'perto' }, { nome: 'despertador', tamanho: 0, onde: 'chao' }]), C('Ele derrubou uma casa de bloco sem querer.', 'campo', [{ nome: 'casa de bloco', tamanho: 0, onde: 'fundo' }]), C('Um café quente consertou o humor dele.', 'interior', [{ nome: 'xícara', tamanho: 0, onde: 'perto' }])]],
  ['Gata mãe procura o filhote', [C('A gata mãe contou os filhotes e faltava um.', 'campo', [{ nome: 'gata', tamanho: 0, onde: 'perto' }, { nome: 'filhote de gato', tamanho: 3, onde: 'volta' }]), C('Ela subiu no telhado procurando o gatinho.', 'tarde', [{ nome: 'gato', tamanho: 0, onde: 'alto' }]), C('O filhote estava dormindo dentro de uma caixa de papelão.', 'interior', [{ nome: 'caixa de papelão', tamanho: 0, onde: 'perto' }, { nome: 'gato', tamanho: 0, onde: 'perto' }])]],
  ['Mesma música, personagens diferentes', [C('O cantor entrou no palco com o microfone.', 'noite', [{ nome: 'microfone', tamanho: 0, onde: 'perto' }], { p1: 'rei' }), C('A vovó cantou a mesma música.', 'interior', [], { p1: 'idosa' }), C('O pirata cantou ainda mais alto.', 'mar', [], { p1: 'pirata' })]],
  ['Robô pintor da cidade cinza', [C('O robô levantou o pincel e pintou o prédio de amarelo.', 'cidade', [{ nome: 'robô', tamanho: 0, onde: 'perto' }, { nome: 'prédio', tamanho: 0, onde: 'fundo' }]), C('A cidade ganhou um arco-íris gigante.', 'cidade', [{ nome: 'arco-íris', tamanho: 0, onde: 'alto' }]), C('As pessoas saíram de casa para ver as cores.', 'rua', [{ nome: 'pessoas', tamanho: 5, onde: 'volta' }])]],
  ['A lua visita cada casa', [C('A lua desceu devagar sobre o telhado.', 'noite', [{ nome: 'lua', tamanho: 0, onde: 'alto' }, { nome: 'telhado', tamanho: 0, onde: 'fundo' }]), C('Ela espiou pela janela e a criança já dormia.', 'noite', [{ nome: 'cama de criança', tamanho: 0, onde: 'perto' }], { p1: 'crianca' }), C('Uma coruja piscou para a lua.', 'noite', [{ nome: 'coruja', tamanho: 0, onde: 'alto' }])]],
];

const SUJEITO = nome => { const n = nome.toLowerCase(); return /^(a|e|i|o|u)/.test(n) ? 'um ' + nome : 'um ' + nome; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 900, height: 1200 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const abre = async lista => { const pg = await ctx.newPage(); pg.on('pageerror', e => (pg._erros = pg._erros || []).push(e.message)); await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), lista); await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 180000 }); await pg.waitForTimeout(500); await pg.evaluate(FERR); return pg; };
  // ferramentas dentro da página: renderiza o quadro i, devolve miniatura + medidas (vs controle)
  const FERR = `(() => {
    const A = document.createElement('canvas'); A.width = 108; A.height = 192; const ax = A.getContext('2d', { willReadFrequently: true });
    window.__pix = () => { ax.drawImage(out, 0, 0, 108, 192); return ax.getImageData(0, 0, 108, 192).data; };
    window.__miniatura = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(out, 0, 0, w, h); return c.toDataURL('image/jpeg', .8); };
    window.__quadro = (i, df) => { try { renderFrame(N[i] + df); return null; } catch (e) { return String(e && e.message || e); } };
  })()`;
  const mede = (a, c) => { // diferença entre cena com o item (a) e sem o item (c), em 108x192
    let n = 0, x0 = 108, x1 = -1, y0 = 192, y1 = -1; for (let p = 0; p < a.length; p += 4) { const d = Math.abs(a[p] - c[p]) + Math.abs(a[p + 1] - c[p + 1]) + Math.abs(a[p + 2] - c[p + 2]); if (d > 60) { n++; const q = p / 4, x = q % 108, y = (q / 108) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    return { frac: n / (108 * 192), caixa: n ? [x0, y0, x1, y1] : null };
  };
  const rel = { itens: [], personagens: [], mundos: [], temas: [], erros: [] }, folhas = [];
  const folha = async (pg, nome, cels) => { // monta uma folha de contato com legenda
    for (let k = 0; k < cels.length; k += 30) { const parte = cels.slice(k, k + 30); const url = await pg.evaluate(async ([parte]) => { const W = 180, H = 320, L = 44, cols = 6, lin = Math.ceil(parte.length / cols), c = document.createElement('canvas'); c.width = W * cols; c.height = (H + L) * lin; const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
      await Promise.all(parte.map((p, i) => new Promise(ok => { const im = new Image(); im.onload = () => { const cx = (i % cols) * W, cy = Math.floor(i / cols) * (H + L); x.drawImage(im, cx, cy + L, W, H); x.fillStyle = p.ruim ? '#ff5a4d' : '#fff'; x.font = 'bold 13px sans-serif'; const t = p.legenda; x.fillText(t.slice(0, 26), cx + 4, cy + 16); x.font = '11px sans-serif'; x.fillStyle = p.ruim ? '#ffb4ab' : '#9fd'; x.fillText((p.nota || '').slice(0, 30), cx + 4, cy + 32); ok(); }; im.src = p.img; }))); return c.toDataURL('image/jpeg', .72); }, [parte]);
      const f = `folha-${nome}-${String(k / 30 + 1).padStart(2, '0')}.jpg`; fs.writeFileSync(path.join(SAIDA, f), Buffer.from(url.split(',')[1], 'base64')); folhas.push(f); }
  };
  const nomes = n => n.toLowerCase();
  // ============ 1) ITENS: cada coisa que a IA pode pedir ============
  if (!SO || SO === 'itens') {
    const todos = []; for (const [tema, l] of Object.entries(ITENS)) for (const it of l) todos.push({ tema, it });
    if (process.env.ITENS) { const so = process.env.ITENS.split(','); for (const n of so) if (!todos.some(x => x.it === n)) todos.push({ tema: 'extra', it: n }); for (let k = todos.length - 1; k >= 0; k--) if (!so.includes(todos[k].it)) todos.splice(k, 1); }
    const mundoPor = it => /peixe|polvo|agua-viva|água-viva|tubar|baleia|caranguejo|estrela-do-mar|alga|coral|bolha|submarino|âncora|navio|barco/i.test(it) ? 'mar' : /elevador|cama|travesseiro|lousa|quadro|carteira|giz|projetor|computador|notebook|caderno|lápis|relógio|prateleira|geladeira|fogão|pia|sofá|mesa|televisão|telefone|espelho|corredor|escada|janela|maçaneta|chave/i.test(it) ? 'interior' : /lua|estrela|coruja|vaga-lume|vela|lanterna|vulto|fantasma|sombra/i.test(it) ? 'noite' : /horta|cenoura|tomate|regador|enxada|espantalho|cerca|trator|montanha|rio|fogueira|barraca|corda|penhasco/i.test(it) ? 'campo' : 'rua';
    for (let ini = 0; ini < todos.length; ini += 50) {
      const lote = todos.slice(ini, ini + 50), lista = []; for (const { it } of lote) { lista.push(C(`Ele viu ${SUJEITO(it)} ali.`, mundoPor(it), [{ nome: it, tamanho: 0, onde: 'perto' }])); lista.push(C('Ele ficou ali parado.', mundoPor(it), [])); }
      const pg = await abre(lista); const cels = [];
      for (let j = 0; j < lote.length; j++) {
        const { tema, it } = lote[j], e1 = await pg.evaluate(([i]) => window.__quadro(i, 28), [2 * j]), a = await pg.evaluate(() => Array.from(window.__pix())), img = await pg.evaluate(() => window.__miniatura(180, 320));
        const e2 = await pg.evaluate(([i]) => window.__quadro(i, 28), [2 * j + 1]), c = await pg.evaluate(() => Array.from(window.__pix()));
        const info = await pg.evaluate(([n]) => { const r = window.DIRECAO.resolve(n); return r ? { tipo: r.tipo, modo: r.modo } : null; }, [it]);
        const m = mede(a, c), problemas = [];
        if (e1 || e2) problemas.push('erro no motor: ' + (e1 || e2));
        if (!info) problemas.push('NÃO EXISTE no estúdio (a IA teria de criar)');
        else if (info.tipo === 'emoji') problemas.push('vira emoji (feio)');
        if (info && m.frac < .004) problemas.push('não aparece na cena');
        if (info && m.caixa && (m.caixa[0] <= 1 || m.caixa[2] >= 106 || m.caixa[1] <= 1)) problemas.push('cortado pela borda do quadro');
        if (info && m.frac > .5) problemas.push('enorme (cobre ' + Math.round(m.frac * 100) + '%)');
        rel.itens.push({ tema, item: it, mundo: mundoPor(it), tipo: info ? info.tipo : null, cobre: +m.frac.toFixed(3), problemas });
        cels.push({ img, legenda: it, nota: info ? info.tipo + (problemas.length ? ' · ' + problemas[0].slice(0, 18) : '') : 'NÃO EXISTE', ruim: !!problemas.length });
      }
      await folha(pg, 'itens' + (ini ? '-' + ini : ''), cels); await pg.close(); console.log('itens', ini + lote.length, '/', todos.length);
    }
  }
  // ============ 2) PERSONAGENS: todo o elenco ============
  if (!SO || SO === 'personagens') {
    const pg0 = await abre([C('x', 'rua')]); const ids = await pg0.evaluate(() => Object.keys(CHARS)); await pg0.close();
    for (let ini = 0; ini < ids.length; ini += 60) {
      const lote = ids.slice(ini, ini + 60), lista = lote.map(id => C(`${id} está na rua.`, 'rua', [], { p1: id })), pg = await abre(lista), cels = [];
      for (let j = 0; j < lote.length; j++) { const e = await pg.evaluate(([i]) => window.__quadro(i, 28), [j]), img = await pg.evaluate(() => window.__miniatura(180, 320)), px = await pg.evaluate(() => Array.from(window.__pix()));
        // o quadro está "vazio" se quase igual ao fundo puro? medimos variância de cor
        let s = 0, s2 = 0, n = px.length / 4; for (let p = 0; p < px.length; p += 4) { const l = .3 * px[p] + .59 * px[p + 1] + .11 * px[p + 2]; s += l; s2 += l * l; } const sd = Math.sqrt(s2 / n - (s / n) ** 2), prob = []; if (e) prob.push('erro: ' + e); if (sd < 18) prob.push('quadro quase uniforme');
        rel.personagens.push({ id: lote[j], problemas: prob, sd: +sd.toFixed(1) }); cels.push({ img, legenda: lote[j], nota: prob[0] || '', ruim: !!prob.length }); }
      await folha(pg, 'personagens' + (ini ? '-' + ini : ''), cels); await pg.close(); console.log('personagens', ini + lote.length, '/', ids.length);
    }
  }
  // ============ 3) MUNDOS: cada cenário com câmera aberta e perto ============
  if (!SO || SO === 'mundos') {
    const pg0 = await abre([C('x', 'rua')]); const mundos = await pg0.evaluate(() => Object.keys(window.MUNDOS3D || MUNDOS)); await pg0.close();
    const lista = []; for (const m of mundos) for (const cam of ['aberta', 'media', 'perto']) lista.push(C('Ele estava ali.', m, [], { camera: cam }));
    for (let ini = 0; ini < lista.length; ini += 60) { const lote = lista.slice(ini, ini + 60), pg = await abre(lote), cels = [];
      for (let j = 0; j < lote.length; j++) { const e = await pg.evaluate(([i]) => window.__quadro(i, 28), [j]), img = await pg.evaluate(() => window.__miniatura(180, 320)); rel.mundos.push({ mundo: lote[j].mundo, camera: lote[j].camera, erro: e }); cels.push({ img, legenda: lote[j].mundo, nota: lote[j].camera + (e ? ' · ERRO' : ''), ruim: !!e }); }
      await folha(pg, 'mundos' + (ini ? '-' + ini : ''), cels); await pg.close(); }
    console.log('mundos', mundos.length);
  }
  // ============ 4) TEMAS: cenas imaginadas por tema ============
  if (!SO || SO === 'temas') {
    const planas = []; for (const [t, cs] of TEMAS) for (const c of cs) planas.push({ t, c });
    for (let ini = 0; ini < planas.length; ini += 30) { const lote = planas.slice(ini, ini + 30), pg = await abre(lote.map(x => x.c)), cels = [];
      for (let j = 0; j < lote.length; j++) { const e = await pg.evaluate(([i]) => window.__quadro(i, 28), [j]), img = await pg.evaluate(() => window.__miniatura(180, 320));
        const falt = await pg.evaluate(([its]) => its.filter(n => !window.DIRECAO.resolve(n)), [lote[j].c.vis.itens.map(i => i.nome)]);
        const prob = []; if (e) prob.push('erro: ' + e); if (falt.length) prob.push('não existe: ' + falt.join(', '));
        rel.temas.push({ tema: lote[j].t, fala: lote[j].c.fala, problemas: prob }); cels.push({ img, legenda: lote[j].t, nota: prob[0] || 'ok', ruim: !!prob.length }); }
      await folha(pg, 'temas' + (ini ? '-' + ini : ''), cels); await pg.close(); }
  }
  // ---- relatório ----
  const ruins = rel.itens.filter(x => x.problemas.length), faltam = ruins.filter(x => x.problemas.some(p => /NÃO EXISTE/.test(p))), outros = ruins.filter(x => !faltam.includes(x));
  const md = ['# Varredura de erros', '', `Itens testados: ${rel.itens.length} · com problema: ${ruins.length} (não existem: ${faltam.length})`, '', '## Itens que NÃO existem no estúdio', ...faltam.map(x => `- ${x.item} (${x.tema})`), '', '## Itens com outro problema', ...outros.map(x => `- ${x.item}: ${x.problemas.join('; ')}`), '', '## Personagens com problema', ...rel.personagens.filter(x => x.problemas.length).map(x => `- ${x.id}: ${x.problemas.join('; ')}`), '', '## Mundos com erro', ...rel.mundos.filter(x => x.erro).map(x => `- ${x.mundo}/${x.camera}: ${x.erro}`), '', '## Cenas dos temas com problema', ...rel.temas.filter(x => x.problemas.length).map(x => `- ${x.tema}: "${x.fala}" → ${x.problemas.join('; ')}`)].join('\n');
  fs.writeFileSync(path.join(SAIDA, 'relatorio.md'), md); fs.writeFileSync(path.join(SAIDA, 'relatorio.json'), JSON.stringify(rel, null, 1)); console.log('\n' + md.slice(0, 6000)); console.log('\nfolhas:', folhas.join(' '));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(2); });
