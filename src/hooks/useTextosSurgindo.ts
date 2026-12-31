import { useLayoutEffect } from 'react';
import { ENTRADA_DOS_TEXTOS } from '@/config/animacoes';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';

/**
 * Faz surgir, uma vez só, cada item dos blocos marcados com `data-surgir` quando ele
 * entra na tela. Com `data-surgir="depois"`, o bloco vem logo após o anterior. O efeito
 * está em `global.css`, nos estados de `data-entrada`.
 */
export function useTextosSurgindo() {
  const movimentoReduzido = useMovimentoReduzido();

  useLayoutEffect(() => {
    if (movimentoReduzido) return;
    const { espera, duracao, intervalo, margem } = ENTRADA_DOS_TEXTOS;
    const itens = document.querySelectorAll<HTMLElement>('[data-surgir] > *');

    /** Quando surge o último item de cada bloco, em segundos. */
    const ultimaVez = new Map<Element, number>();

    const observador = new IntersectionObserver(
      (entradas) => {
        const agora = performance.now() / 1000;
        entradas.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          const item = target as HTMLElement;
          const bloco = item.parentElement!;
          const anterior =
            bloco.dataset.surgir === 'depois' ? bloco.previousElementSibling : null;
          // Cada bloco conta a sua vez, para um não esperar pelo outro.
          const ultima = ultimaVez.get(bloco) ?? (anterior && ultimaVez.get(anterior));
          const vez = Math.max(agora + espera, (ultima ?? -Infinity) + intervalo);
          ultimaVez.set(bloco, vez);
          const atraso = vez - agora;
          item.style.setProperty('--atraso', `${atraso}s`);
          item.style.setProperty('--duracao', `${duracao}s`);
          item.dataset.entrada = 'vista';
          observador.unobserve(item);
        });
      },
      { rootMargin: `0px 0px -${margem}px` },
    );

    itens.forEach((item) => {
      item.dataset.entrada = 'espera';
      observador.observe(item);
    });

    return () => {
      observador.disconnect();
      itens.forEach((item) => delete item.dataset.entrada);
    };
  }, [movimentoReduzido]);
}
