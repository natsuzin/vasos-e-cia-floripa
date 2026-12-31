import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';

/**
 * As fontes chegam depois da página e mudam a altura dos textos. Sem medir de novo, as
 * animações de rolagem começariam no lugar errado.
 */
export function useMedirComAsFontes() {
  useEffect(() => {
    let montado = true;
    document.fonts.ready.then(() => montado && ScrollTrigger.refresh());
    return () => {
      montado = false;
    };
  }, []);
}
