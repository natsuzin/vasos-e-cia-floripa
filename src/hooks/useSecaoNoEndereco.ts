import { useEffect } from 'react';

/** Só conta a seção que passa pela linha do meio da tela. */
const MEIO_DA_TELA = '-50% 0px';

/**
 * Mantém no endereço a seção que está na tela, como `#entrega`. Na abertura, que não tem
 * `id`, o endereço fica limpo. Não cria passos novos no botão de voltar.
 */
export function useSecaoNoEndereco() {
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        const atual = entradas.find(({ isIntersecting }) => isIntersecting);
        if (!atual) return;
        const { pathname, search, hash } = window.location;
        const { id } = atual.target;
        const novoHash = id ? `#${id}` : '';
        if (novoHash === hash) return;
        window.history.replaceState(
          window.history.state,
          '',
          `${pathname}${search}${novoHash}`,
        );
      },
      { rootMargin: MEIO_DA_TELA },
    );

    document
      .querySelectorAll('main > section, footer')
      .forEach((secao) => observador.observe(secao));

    return () => observador.disconnect();
  }, []);
}
