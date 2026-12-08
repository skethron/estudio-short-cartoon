// Tipos do que o motor compartilha entre os arquivos (scripts soltos, sem módulos). Quem muda um destes formatos vê o erro na hora.
type Vec3 = [number, number, number];
type Ctx = CanvasRenderingContext2D;

// opções que cada desenho 2D recebe: tempo (quadro), vista/ângulo, expressão, caminhada e marcas de voo
interface OpcoesDesenho { t?: number; vista?: 'dir' | 'esq' | 'frente' | 'tras' | 'cima' | 'baixo' | string; dirz?: number; cor?: string; face?: string; lid?: number; walk?: number; walkAmp?: number; back?: boolean; capX?: string; bici?: boolean; voo?: boolean; fly?: boolean; [k: string]: any }
interface Peca { m?: 'box' | 'sph' | 'cyl' | 'cone' | 'roof'; p: Vec3; s: Vec3; c: string; tex?: string; glow?: boolean; ink?: number; rx?: number; ry?: number; rz?: number }
interface Camera { pos: Vec3; at: Vec3; fov?: number; near?: number }
interface Ator { o: any; p: Vec3; h: number; draw?: (c: Ctx) => void; gray?: number; shadow?: boolean; blur?: number; _transito?: boolean; _tingido?: number; [k: string]: any }
interface ItemCena { nome: string; tamanho: number; onde: string; qtd?: number; arranjo?: string; vista?: 'frente' | 'tras' | 'lado'; _mesa?: number }
interface VisCena { postura?: string; itens?: ItemCena[]; efeito?: string; face?: string; escala?: number }
interface Cena { dur: number; fala: string; mundo: string; p1: string; p2: string; rosto?: string; pose?: string; camera?: string; placa?: string; parado?: boolean; mov?: string; obj?: string; vis?: VisCena; escala?: number; transicao?: string; _ini?: boolean; _fim?: boolean }
interface ResultadoCena { actors: Ator[]; near?: Peca[]; back?: Peca[]; cam: Camera; gray?: number; particles?: any[]; _cama?: number[]; _quedas?: { t: number; y: number; parado: boolean }[]; _salto?: number; _camEsp?: number; _escada?: number; _elev?: number; _mesaP?: number[]; [k: string]: any }
interface Personagem { nome: string; escala?: number; draw?: boolean | ((c: Ctx, o: OpcoesDesenho) => void); o?: any; move?: boolean; voa?: boolean; navega?: boolean; nada?: boolean; vivo?: boolean; bicho2d?: boolean }
interface Receita2D { chave: string; nome: string; doisD?: boolean; altura: number; topo?: number; formas?: any[]; olhos?: number[][]; voa?: boolean; pecas?: Peca[]; chata?: boolean; base?: boolean; quando?: number }
type Resolvido = { tipo: 'espelho'; tam: number } | { tipo: 'derivado'; modo: string; rest: string; tam: number } | { tipo: 'char'; id: string; tam: number; vivo?: boolean } | { tipo: 'vivo2d'; rec: Receita2D; tam: number } | { tipo: '3d'; fn: (f: number) => Peca[]; tam: number; chata?: boolean; ceu?: boolean; voa3d?: boolean } | { tipo: 'emoji'; emoji: string; tam: number };

declare const CHARS: Record<string, Personagem>;
declare const MUNDOS: Record<string, string>;
declare let CENAS: Cena[];
declare let N: number[];
declare let QUADROS: number;
declare let cenaDe: (s: Cena, f: number, n: number) => ResultadoCena;
declare const ator: (o: any, p: Vec3, h: number, more?: object) => Ator;
declare const at: (L: Peca[], x: number, z: number, ry?: number, y?: number) => Peca[];
declare const lim: (t: number, a?: number, b?: number) => number;
declare const mola: (s: number, freq?: number, amort?: number) => number;
declare const CURVA: Record<string, (t: number) => number>;
declare const POSE: Record<string, [number[], number[]]>;
declare const INK: string;
declare let drawChar: (c: Ctx, o: any) => void;
declare const desenhaPombo: (c: Ctx, o: any) => void;
declare const olhoBicho: (c: Ctx, x: number, y: number, face: string, lid: number, r: number) => void;
declare const blob: (c: Ctx, cor: string, path: () => void, lw?: number) => void;
declare const dot: (c: Ctx, x: number, y: number, r: number, cor?: string) => void;
declare const poly: (c: Ctx, cor: string, pts: number[][], lw?: number) => void;
declare const curva: (c: Ctx, a: number[], q: number[], b: number[], w: number, cor?: string) => void;
declare const line: (c: Ctx, pts: number[][], w?: number, cor?: string) => void;
declare let particles: (kind: string, f: number, n?: number, cor?: string) => void;
declare const x2: Ctx;
declare const W: number;
declare const H: number;
declare const out: HTMLCanvasElement;
declare const renderFrame: (f: number) => void;
declare const ACOES: any;
declare const mist: <T>(a: T, b: T, k: number) => T;
declare const abalo: (c: Camera, f: number, ini: number, forca: number) => Camera;
declare const DIRECAO: any;
declare const OBJETOS: any;
declare const PLACAS: any;
// construtores 3D do cenário e das peças (mundo3d.js, motor/pecas.js)
declare const trator: any, casaTipo: any, celeiro: any, arvPinheiro: any, arvPalmeira: any, arvArbusto: any, arvCarvalho: any, flowers: any, cacto: any, predio: any, posteLuz: any, semaforo: any, cone3: any, bancoPraca: any, lixeira: any, hidrante: any, crate: any, bau: any, cofre: any, fence: any, cloud: any;

interface FisicaAPI {
  G: number; FPS: number;
  queda(y0: number, t: number, o?: { g?: number; e?: number; vy0?: number }): { y: number; vy: number; quiques: number; parado: boolean; tPrimeiro?: number };
  tempoDeQueda(h: number, g?: number): number;
  giro(y0: number, t: number, w0?: number, e?: number, g?: number): number;
  giraZ(L: Peca[], a: number, cx: number, cy: number): Peca[];
  tombo(L: number, t: number, th0?: number, g?: number): number;
  gDe(mundo?: string): number;
  salto: ((t: number, h?: number, g?: number) => number) & { duracao(h?: number, g?: number): number };
  chega(k: number): number; arranca(k: number): number;
  angulo(fl: string, vista?: string): 'frente' | 'tras' | 'lado';
  voo(info: { id: string | null; inseto?: boolean }, fl: string, f: number, n: number, p0: Vec3, hc: number, i?: number, bz?: number, vista?: string): ResultadoVoo;
  pousado(fl: string): boolean;
  PARADO: RegExp; DECOLA: RegExp; POUSA: RegExp; FALL: RegExp; PESADO: RegExp; PULO: RegExp; DECOLA3D: RegExp; POUSA3D: RegExp;
  suave(x: number): number; lim(t: number, a?: number, b?: number): number;
}
interface ResultadoVoo { x: number; y: number; z: number; dir: number; pitch: number; voo: boolean; gear?: boolean; esc?: number; bate?: boolean; vista?: 'frente' | 'tras' }
interface Window {
  FIS: FisicaAPI; DIRECAO: any; ACOES: any; OBJETOS: any; PRONTOS_EXTRA: any[]; PRONTOS_NOMES: string[]; CRIATURAS_NOMES: string[]; BICHOS2D: any; VISTAS: string[];
  _PORTA: number; __VOO: boolean; IA_LOCAL?: boolean; PONTE_ATIVA?: boolean; PEDIDO_EXT?: (tema: string) => string;
}
declare const FIS: FisicaAPI;

declare const ENVS: Record<string, (f: number) => any>;
declare const ball: any, box: any, cyl: any, cone: any, ground: any, hills: any, textCard: any;
interface Window { VALIDA: { item(v: unknown): ItemCena | null; itens(v: unknown, max?: number): ItemCena[]; direcao(j: unknown, n: number, mundos: Record<string, string>): { dados: any[]; problemas: string[] }; coordenador(j: unknown, n: number, mundos: Record<string, string>): { dados: any; problemas: string[] }; num(v: unknown): number; txt(v: unknown, max: number, vazio?: string): string }; ANIMAIS_OUTROS: string[]; ANIMAIS_UTIL: { olhoBoneco: (c: Ctx, x: number, y: number, R: number, fa: string, lid: number) => void; shade: (hex: string, k: number) => string; mede: (draw: (c: Ctx, o: any) => void, tipo: string, metros: number) => number }; ANIMAIS_QUAD: string[]; CHAMAS: Record<string, (k: number, fl: number, f: number) => Peca[]>; PLANETAS_NOMES: string[]; CENAS_EXTRA: { elevador(fl: string): boolean; escada(fl: string): boolean } }

// (temporário: definidos em mundo3d.js, ainda não convertido)
declare const nuvemGorda: any, nuvemLonga: any, nuvemChuva: any, rocks: any, R_: any;
declare const VISTAS: string[];
interface Window { VISTAS_BASE: any; VISTAS_ESPEC: any }
