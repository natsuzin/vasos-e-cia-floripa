import { useEffect, useRef, useState } from 'react';
import type { IdDaPlanta } from '@/data/cuidados';
import { animarPlantasNosVasos } from '@/plants3d/animarPlantasNosVasos';
import { useMovimentoReduzido } from './useMovimentoReduzido';

/**
 * Desenha plantas em 3D nos canvas da página. Use `guardar(id)` como `ref` de cada um.
 * Se o aparelho não conseguir, `semSuporte` vira `true`.
 */
export function usePlantasNosVasos() {
  const movimentoReduzido = useMovimentoReduzido();
  const telas = useRef(new Map<IdDaPlanta, HTMLCanvasElement>());
  const [semSuporte, setSemSuporte] = useState(false);

  useEffect(() => {
    if (semSuporte) return;
    const quadros = [...telas.current].map(([id, tela]) => ({ id, tela }));
    const { encerrar } = animarPlantasNosVasos(quadros, {
      movimentoReduzido,
      aoFalhar: () => setSemSuporte(true),
    });
    return encerrar;
  }, [movimentoReduzido, semSuporte]);

  const guardar = (id: IdDaPlanta) => (tela: HTMLCanvasElement | null) => {
    if (tela) telas.current.set(id, tela);
    else telas.current.delete(id);
  };

  return { guardar, semSuporte };
}
