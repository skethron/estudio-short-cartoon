import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { carregaPintor, pinta, TECNICAS } from './motor/pintura';
import { quadroHistoria, quadros } from './motor/historia';
import { exporta } from './motor/exporta';
(window as any).__MOTOR = { carregaPintor, pinta, TECNICAS, quadroHistoria, quadros, exporta };   // para os testes
createRoot(document.getElementById('raiz')!).render(<App />);
