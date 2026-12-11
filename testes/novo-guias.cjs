// Teste: os 7 estilos antigos (guias) desenham a história do Motor novo (motor-legado.html em 1080x1920).
// Uso: (cd motor-react && npm run build) && node testes/novo-guias.cjs   (precisa de three/gsap/mp4-muxer em NM)
const assert = require('assert');
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const dist=path.join(__dirname,'../motor-react/dist'),root=path.join(__dirname,'..'),NM=process.env.NM||'/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const tipos={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.woff':'font/woff','.jpg':'image/jpeg','.mp4':'video/mp4'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';for(const base of [dist,root]){const f=path.join(base,u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});return r.end(fs.readFileSync(f));}}r.writeHead(404);r.end();});
(async()=>{await new Promise(o=>srv.listen(0,o));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),ctx=await b.newContext({viewport:{width:1280,height:900}});
await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**',r=>r.fulfill({body:fs.readFileSync(NM+'/three/'+r.request().url().split('three@0.187.0/')[1]),contentType:'text/javascript'}));
await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**',r=>r.fulfill({body:fs.readFileSync(NM+'/gsap/dist/gsap.min.js'),contentType:'text/javascript'}));
await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**',r=>r.fulfill({body:fs.readFileSync(NM+'/mp4-muxer/build/mp4-muxer.js'),contentType:'text/javascript'}));
await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({body:'',contentType:'text/css'}));
const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('http://127.0.0.1:'+srv.address().port+'/index.html');await p.waitForFunction(()=>window.__MOTOR);
const r=await p.evaluate(async()=>{await __MOTOR.carregaPintor();await __MOTOR.carregaFontes();await __MOTOR.carregaGuias();
const ids=['palito','cinema','blocos','pixel','doc3d','realista','mapa'],t=document.createElement('canvas');t.width=1080;t.height=1920;const out={};
const cenas=[{dur:3,fala:'O guarda-chuva sumiu em três segundos',mundo:'cidade',gente:[{quem:'mira',acao:'parado',rosto:'surpresa',lado:0}]},{dur:3,fala:'Ele apontou para a rua',mundo:'campo',gente:[{quem:'theo',acao:'apontar',rosto:'contente',lado:0}]}];
for(const id of ids){const g=t.getContext('2d');g.clearRect(0,0,1080,1920);__MOTOR.quadroHistoria(g,{estilo:'guia:'+id,cenas},30);const d=g.getImageData(0,0,1080,1920).data;let s=0,s2=0,n=0;for(let i=0;i<d.length;i+=4*997){const v=d[i]+d[i+1]+d[i+2];s+=v;s2+=v*v;n++;}out[id]=Math.round(Math.sqrt(s2/n-(s/n)**2));}
return out;});
for(const [id,v] of Object.entries(r)) assert(v>15,'o estilo '+id+' saiu em branco ou liso (desvio '+v+')'); console.log('✓ os 7 guias desenham a história do Motor novo',JSON.stringify(r)); assert(!er.length,'erros: '+er);await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1);});
