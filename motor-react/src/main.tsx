import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { carregaPintor, pinta, TECNICAS } from './motor/pintura';
import { quadroHistoria, quadros } from './motor/historia';
import { exporta } from './motor/exporta';
import { geraCena } from './motor/imagem';
import { MAOS } from './motor/maos';
import { BONECOS } from './motor/bonecos';
import { CARTELAS, desenhaCartela, carregaFontes } from './motor/cartelas';
import { narra, trilha } from './motor/audio';
import { criaRoteiro, lerRoteiro } from './motor/roteiro';
import { OBJETOS, criaObjetoIA } from './motor/objetos';
import { criaAtorIA } from './motor/elenco';
import { criaEstiloIA, FICHAS } from './motor/livre';
import { ESTILOS_LEGENDA } from './motor/camadas';
import { carregaGuias } from './motor/guias';
(window as any).__MOTOR = { carregaGuias, ESTILOS_LEGENDA, criaEstiloIA, FICHAS, OBJETOS, criaObjetoIA, criaAtorIA, carregaPintor, pinta, TECNICAS, quadroHistoria, quadros, exporta, geraCena, MAOS, BONECOS, CARTELAS, desenhaCartela, carregaFontes, narra, trilha, criaRoteiro, lerRoteiro };   // para os testes
createRoot(document.getElementById('raiz')!).render(<App />);
