const {chromium}=require('playwright');
// Teste do que o motor novo CRIA: personagem, objeto e roteiro por IA (IA simulada), ações novas e objetos nos estilos.
// Uso: (cd motor-react && npm run build) && node testes/novo-criacao.cjs
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const dist = path.join(__dirname, '../motor-react/dist'), tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });

(async()=>{await new Promise((ok)=>srv.listen(0,ok));const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{window.claude={use:async()=>async(pr)=>{ window.__pedidos=(window.__pedidos||[]).concat(pr);
 if(pr.includes('Desenhe com formas'))return{text:'{"nome":"Sorveteria","slot":"chao","formas":[{"t":"ret","c":"#f7d9e3","x":10,"y":40,"w":80,"h":55},{"t":"poli","c":"#e8508a","pts":[[4,42],[96,42],[88,26],[12,26]]},{"t":"ret","c":"#7a4a2a","x":42,"y":62,"w":16,"h":33},{"t":"tri","c":"#f2c27a","pts":[[70,52],[80,52],[75,76]]},{"t":"elipse","c":"#ff9ec0","x":69,"y":44,"w":12,"h":12},{"t":"ret","c":"#9fd3ea","x":16,"y":52,"w":18,"h":16}]}'};
 if(pr.includes('Invente um ESTILO'))return{text:'{"nome":"Cordel","nota":"x","ceu":["#f4e3c2","#f9efd8"],"chao":"#d8c08a","tintas":["#b3261e","#1a1a1a","#e8c070"],"contorno":{"cor":"#1a1a1a","larg":9,"tremor":3},"corpo":"bloco","cabeca":"oval","rosto":true,"preench":"hachura","fundo":"montanhas","grao":0.5,"fps":6}'};
 if(pr.includes('Crie um personagem'))return{text:'{"nome":"Dona Rita","base":"mira","pele":"#8a5a3c","cabelo":"#cfcfd6","roupa":"#e0457a","calca":"#2b3a67","sapato":"#5a3a2a"}'};
 return{text:'{"titulo":"T","cenas":[{"fala":"Rita correu até a sorveteria da esquina","mundo":"cidade","gente":[{"quem":"RITA","acao":"correr","rosto":"riso","lado":-1}],"objetos":[{"ref":"SORV","lado":1},{"ref":"balao","lado":-1}]},{"fala":"Lá ela apontou para o balão no céu","mundo":"cidade","gente":[{"quem":"RITA","acao":"apontar","rosto":"surpresa","lado":0}],"objetos":[{"ref":"SORV","lado":1}]}]}'};}};});
await p.goto('http://127.0.0.1:'+srv.address().port+'/index.html');await p.waitForFunction(()=>window.__MOTOR);
const r=await p.evaluate(async()=>{await __MOTOR.carregaPintor();await __MOTOR.carregaFontes();
const o=await __MOTOR.criaObjetoIA('uma sorveteria');const a=await __MOTOR.criaAtorIA('vovó negra de cabelo grisalho');
const elenco=[{...a,id:'RITA'}],objetos=[{...o,id:'SORV'}];
const rot=await __MOTOR.criaRoteiro('Rita e o sorvete','mao:marker',()=>{},elenco,objetos);
const ped=(window.__pedidos||[]).slice(-1)[0];const est=await __MOTOR.criaEstiloIA('cordel');const h={...rot.h,estilo:'livre:x',estilos:[{...est,id:'x'}]};
const cv=document.createElement('canvas');cv.width=4*270;cv.height=480;const g=cv.getContext('2d');const t=document.createElement('canvas');t.width=1080;t.height=1920;
[5,25,45,100].forEach((f,k)=>{t.getContext('2d').clearRect(0,0,1080,1920);__MOTOR.quadroHistoria(t.getContext('2d'),h,f);g.drawImage(t,k*270,0,270,480);});
return {url:cv.toDataURL('image/jpeg',.88),cenas:h.cenas.map(c=>({o:c.objetos,g:c.gente.map(x=>[x.quem,x.ator,x.acao])})),corpo:est.corpo,pedido:ped.includes('SORV')};});
assert(!er.length, 'erros de script: ' + er); assert.deepStrictEqual(r.cenas[0].o.map((x) => x.ref), ['SORV', 'balao']); assert.strictEqual(r.cenas[0].g[0][1], 'RITA'); assert.strictEqual(r.corpo, 'bloco'); assert(r.pedido, 'o pedido ao roteirista deve listar os objetos criados');
console.log('✓ personagem, objeto e roteiro criados por IA entram na história'); console.log('✓ estilo novo por ficha desenha a história inteira'); console.log('✓ ações novas e objetos desenham sem erro'); await b.close(); srv.close();})().catch((e) => { console.error(e); process.exit(1); });
