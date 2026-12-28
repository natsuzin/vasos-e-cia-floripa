import { useEffect, type RefObject } from 'react';
import { PARALAXE } from '@/configuracao/animacoes';
import { useMovimentoReduzido } from '@/ganchos/useMovimentoReduzido';

/** Vai de -1 (início da tela) a 1 (fim da tela). */
const posicaoNaTela = (coordenada: number, tamanho: number) =>
  (coordenada / tamanho) * 2 - 1;

/** Informa a posição do mouse ao CSS pelas variáveis `--paralaxe-x` e `--paralaxe-y`. */
export function useParalaxe(referencia: RefObject<HTMLElement | null>) {
  const movimentoReduzido = useMovimentoReduzido();

  useEffect(() => {
    const elemento = referencia.current;
    if (!elemento || movimentoReduzido) return;

    const mover = ({ clientX, clientY, pointerType }: PointerEvent) => {
      if (pointerType !== 'mouse') return;
      const x = posicaoNaTela(clientX, window.innerWidth) * PARALAXE.deslocamentoMaximoPx;
      const y =
        posicaoNaTela(clientY, window.innerHeight) * PARALAXE.deslocamentoMaximoPx;
      elemento.style.setProperty('--paralaxe-x', `${x}px`);
      elemento.style.setProperty('--paralaxe-y', `${y}px`);
    };

    window.addEventListener('pointermove', mover);
    return () => window.removeEventListener('pointermove', mover);
  }, [referencia, movimentoReduzido]);
}
