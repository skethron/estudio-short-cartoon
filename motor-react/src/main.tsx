import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { carregaPintor, pinta, TECNICAS } from './motor/pintura';
import { quadroHistoria, quadros } from './motor/historia';
import { exporta } from './motor/exporta';
import { CARTELAS, desenhaCartela, carregaFontes } from './motor/cartelas';
import { narra, trilha } from './motor/audio';
import { criaRoteiro, lerRoteiro } from './motor/roteiro';
(window as any).__MOTOR = { carregaPintor, pinta, TECNICAS, quadroHistoria, quadros, exporta, CARTELAS, desenhaCartela, carregaFontes, narra, trilha, criaRoteiro, lerRoteiro };   // para os testes
createRoot(document.getElementById('raiz')!).render(<App />);
