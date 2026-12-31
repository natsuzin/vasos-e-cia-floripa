import { useEffect, useState, type RefObject } from 'react';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { animarPlanta } from '@/plant3d/animarPlanta';
import { DURACAO_TOTAL } from '@/plant3d/calcularFolha';
import { criarPedrinhas } from '@/plant3d/criarPedrinhas';

/**
 * Faz a planta nascer no canvas e as pedrinhas caírem no vaso. O andamento, de 0 a 1,
 * também vai para o CSS da cena pela variável `--cena`, que move a câmera e acende a luz.
 */
export function usePlantaCrescendo(
  cena: RefObject<HTMLElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
  canvasDasPedrinhas: RefObject<HTMLCanvasElement | null>,
) {
  const movimentoReduzido = useMovimentoReduzido();
  const [semSuporte, setSemSuporte] = useState(false);

  useEffect(() => {
    const tela = canvas.current;
    const secao = cena.current;
    const telaDasPedrinhas = canvasDasPedrinhas.current;
    if (!tela || !secao || !telaDasPedrinhas) return;

    const pedrinhas = criarPedrinhas(telaDasPedrinhas);
    const encerrarPlanta = animarPlanta(tela, {
      movimentoReduzido,
      aoAvancar: (andamento) => {
        secao.style.setProperty('--cena', String(andamento));
        pedrinhas.desenhar(andamento * DURACAO_TOTAL);
      },
      aoFalhar: () => setSemSuporte(true),
    });

    return () => {
      encerrarPlanta();
      pedrinhas.apagar();
    };
  }, [cena, canvas, canvasDasPedrinhas, movimentoReduzido]);

  return { semSuporte };
}
