// Ponte para o motor dos 7 guias (motor-legado.html, na raiz do app): uma página escondida que só desenha.
// O motor novo escolhe o estilo, manda as cenas e copia o quadro pronto para o próprio canvas.
import type { Cena } from '../estilos/guias/tipos';
type Motor = { quadro: (estilo: string, cenas: Cena[], f: number) => number };
let pronto: Promise<{ motor: Motor; tela: HTMLCanvasElement }> | null = null;
export const abreLegado = (url = '../motor-legado.html') => pronto ??= new Promise((ok, erro) => {
  const f = document.createElement('iframe'); f.src = url; f.title = 'motor dos 7 guias'; f.setAttribute('aria-hidden', 'true');
  Object.assign(f.style, { position: 'fixed', width: '108px', height: '192px', left: '-9999px', top: '0', border: '0' });
  const t = setTimeout(() => erro(new Error('o motor dos 7 guias não respondeu')), 120000);
  f.onload = () => { const w = f.contentWindow as any; const fim = () => { clearTimeout(t); ok({ motor: w.MOTOR, tela: f.contentDocument!.querySelector('canvas')! }); };
    if (w.MOTOR_PRONTO) fim(); else w.addEventListener('motor-pronto', fim, { once: true }); };
  document.body.appendChild(f);
});
export const quadroLegado = async (estilo: string, cenas: Cena[], f: number, destino: CanvasRenderingContext2D) => {
  const { motor, tela } = await abreLegado(); const total = motor.quadro(estilo, cenas, f);
  destino.drawImage(tela, 0, 0, destino.canvas.width, destino.canvas.height); return total;
};
