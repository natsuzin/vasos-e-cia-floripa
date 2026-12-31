import { useEffect } from 'react';

/** Mais longe que isso, em pixels, a pessoa já rolou a página por conta própria. */
const DISTANCIA_MAXIMA = 120;

/**
 * Para quem chega por um link como `cuidados.html#iuca`. As fontes chegam depois da página
 * e mudam a altura dos textos, o que tira a planta do lugar. Aqui ela volta para ele.
 */
export function useAcertarChegada() {
  useEffect(() => {
    let montado = true;
    const alvo = document.getElementById(window.location.hash.slice(1));
    document.fonts.ready.then(() => {
      if (!montado || !alvo) return;
      const { scrollPaddingTop } = getComputedStyle(document.documentElement);
      const desvio = alvo.getBoundingClientRect().top - parseFloat(scrollPaddingTop);
      if (Math.abs(desvio) > DISTANCIA_MAXIMA) return;
      alvo.scrollIntoView({ behavior: 'instant' });
    });
    return () => {
      montado = false;
    };
  }, []);
}
