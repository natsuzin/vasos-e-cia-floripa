import { useEffect, useState } from 'react';

/** Só conta o item que passa pela linha do meio da tela. */
const MEIO_DA_TELA = '-50% 0px';

/** Posição, na lista de `ids`, do elemento que está no meio da tela. */
export function useItemNaTela(ids: readonly string[]) {
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        // Rolando rápido, chegam vários avisos juntos. Vale o mais novo.
        const visivel = entradas.filter(({ isIntersecting }) => isIntersecting).at(-1);
        if (visivel) setAtual(ids.indexOf(visivel.target.id));
      },
      { rootMargin: MEIO_DA_TELA },
    );
    ids.forEach((id) => {
      const elemento = document.getElementById(id);
      if (elemento) observador.observe(elemento);
    });
    return () => observador.disconnect();
  }, [ids]);

  return atual;
}
