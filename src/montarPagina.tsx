import { StrictMode, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/gabarito';
import '@fontsource-variable/lora';
import '@fontsource/marcellus';
import '@/styles/variaveis.css';
import '@/styles/global.css';
import { guardarPosicao, posicaoGuardada } from '@/utils/posicaoDaPagina';

/**
 * Quem atualiza a página continua onde estava. Quem chega de outra página por um link
 * como `./#entrega` já cai na seção.
 */
function PosicaoInicial() {
  useLayoutEffect(() => {
    const posicao = posicaoGuardada();
    if (posicao !== null) {
      const voltar = () => window.scrollTo({ top: posicao, behavior: 'instant' });
      voltar();
      // As fontes chegam logo depois e mudam a altura dos textos.
      document.fonts.ready.then(voltar);
      return;
    }
    const secao = document.getElementById(window.location.hash.slice(1));
    secao?.scrollIntoView({ behavior: 'instant' });
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide', guardarPosicao);
    return () => window.removeEventListener('pagehide', guardarPosicao);
  }, []);

  return null;
}

export function montarPagina(pagina: ReactNode) {
  const elementoRaiz = document.getElementById('root');

  if (!elementoRaiz) {
    throw new Error('Elemento #root não encontrado no HTML');
  }

  createRoot(elementoRaiz).render(
    <StrictMode>
      {pagina}
      <PosicaoInicial />
    </StrictMode>,
  );
}
