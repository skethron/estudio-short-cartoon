import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { carregaPintor, pinta, TECNICAS } from './motor/pintura';
(window as any).__MOTOR = { carregaPintor, pinta, TECNICAS };   // para os testes
createRoot(document.getElementById('raiz')!).render(<App />);
