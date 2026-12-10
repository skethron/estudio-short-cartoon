// Ponte para o motor do huashu-art-motion (MIT, public/huashu/LICENSE): carrega as bibliotecas e os 54 estilos
// originais (scripts clássicos com globais U, PAINT, RIG...) e desenha cada estilo com o código do próprio autor.
declare global { interface Window { SCENES: Record<string, { draw: (c: CanvasRenderingContext2D, lt: number, t: number) => void; init?: () => void }>; U: any; FONT_FACES: { family: string; url: string }[] } }

const LIBS = ['fonts', 'util', 'paint', 'brush', 'render', 'post', 'rig', 'rig_huashu', 'kit', 'medium', 'motion', 'camera', 'diagram', 'typo', 'chart', 'ui', 'collage', 'media', 'toon', 'palettes', 'finish', 'three.min'];
export const HUASHU: { id: string; nome: string; epoca: string }[] = [
  ['01_cave', 'Pintura rupestre', 'Pré-história'], ['02_egypt', 'Pintura egípcia', 'Antigo Egito'], ['03_greek', 'Vaso grego de figuras negras', 'Grécia'], ['04_roman', 'Mosaico romano', 'Roma'],
  ['05_gothic', 'Iluminura gótica', 'Idade Média'], ['06_renaissance', 'Renascimento', '1500'], ['08_impressionism', 'Impressionismo', '1874'], ['09_postimp', 'Pós-impressionismo', '1889'],
  ['10_nouveau', 'Art nouveau (cartaz)', '1896'], ['11_cubism', 'Cubismo', '1912'], ['12_bauhaus', 'Bauhaus', '1923'], ['13_pop', 'Pop art', '1962'], ['14_8bit', '8-bit', '1985'],
  ['15_raytrace', 'CGI anos 90', '1993'], ['16_2026', 'Ilustração vetorial chapada', '2026'], ['17_ink', 'Pintura a tinta chinesa', 'China'], ['18_klimt', 'Mosaico dourado (Klimt)', '1907'],
  ['19_munch', 'Expressionismo (Munch)', '1893'], ['20_dunhuang', 'Mural de Dunhuang', 'China antiga'], ['21_kusama', 'Bolinhas infinitas (Kusama)', 'Contemporâneo'], ['22_constructivism', 'Construtivismo russo', '1920'],
  ['23_dali', 'Surrealismo (Dalí)', '1931'], ['24_hopper', 'Realismo americano (Hopper)', '1942'], ['25_ghibli', 'Anime aquarela de paisagem', 'Anime'], ['26_vaporwave', 'Vaporwave', '2012'],
  ['27_kirby', 'Fofo redondo de jogo', 'Jogo'], ['28_monet', 'Monet', '1873'], ['29_seurat', 'Pontilhismo (Seurat)', '1884'], ['30_matisse', 'Recortes (Matisse)', '1950'], ['31_haring', 'Grafite de traço (Haring)', '1985'],
  ['32_rembrandt', 'Claro-escuro (Rembrandt)', '1642'], ['33_rubberhose', 'Desenho de mangueira anos 1930', '1930'], ['34_shadowpuppet', 'Teatro de sombras', 'Ásia'], ['35_shinkai', 'Anime de céu luminoso', 'Anime'],
  ['36_picasso_blue', 'Fase azul (Picasso)', '1903'], ['38_giotto', 'Afresco (Giotto)', '1305'], ['39_piero', 'Piero della Francesca', '1460'], ['40_raphael', 'Rafael', '1511'], ['41_michelangelo', 'Michelangelo', '1512'],
  ['42_guardi', 'Veneza (Guardi)', '1780'], ['43_lorenzetti', 'Siena (Lorenzetti)', '1338'], ['44_cortona', 'Barroco (Cortona)', '1640'], ['45_renoir', 'Renoir', '1876'], ['46_pissarro', 'Pissarro', '1897'],
  ['47_sisley', 'Sisley', '1874'], ['48_gauguin', 'Gauguin', '1892'], ['49_chagall', 'Chagall', '1913'], ['50_ma_yuan', 'Paisagem Song (Ma Yuan)', '1200'], ['51_persian_miniature', 'Miniatura persa', '1500'],
  ['52_south_park', 'Recorte de papel adulto', 'TV'], ['53_pixar', 'Animação 3D de estúdio', 'Cinema'], ['54_ghibli_lab', 'Anime aquarela (estudo)', 'Anime'], ['55_dunhuang', 'Dunhuang (estudo)', 'China antiga'],
].map(([id, nome, epoca]) => ({ id, nome, epoca }));

let pronto: Promise<void> | null = null;
const script = (src: string) => new Promise<void>((ok, erro) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = () => ok(); s.onerror = () => erro(new Error('não carregou ' + src)); document.head.appendChild(s); });
export const carregaHuashu = (base = './huashu/') => pronto ??= (async () => {
  (window as any).SCENES = window.SCENES || {};
  for (const l of LIBS) await script(`${base}lib/${l}.js`);
  window.U.setStage(1920, 1080);
  await Promise.all(window.FONT_FACES.map(async (f) => { try { const ff = new FontFace(f.family, `url(${base}${f.url})`); await ff.load(); document.fonts.add(ff); } catch { /* fonte opcional */ } }));
  window.FONT_FACES.forEach((f) => { f.url = base + f.url; }); try { await window.U.loadCmaps(); } catch { /* checagem de glifos é opcional */ }
  await Promise.all(HUASHU.map((e) => script(`${base}scenes/${e.id}.js`)));
  for (const e of HUASHU) { const s = window.SCENES[e.id]; try { s?.init?.(); } catch (err) { console.warn(e.id, err); } }
})();
export const desenhaHuashu = (id: string, c: CanvasRenderingContext2D, t: number) => { const s = window.SCENES?.[id]; if (!s) return false; c.save(); s.draw(c, t, t); c.restore(); return true; };
