import { useEffect, useRef, useState } from 'react';
import { retratarVasos, type Retrato } from '@/pots3d/retratarVasos';

/**
 * Desenha vasos em 3D, parados, nos canvas da página. Use `retratar(vaso)` como `ref` de
 * cada um. Se o aparelho não conseguir, `semSuporte` vira `true`.
 */
export function useRetratosDeVasos() {
  const retratos = useRef(new Map<HTMLCanvasElement, Retrato>());
  const [semSuporte, setSemSuporte] = useState(false);

  useEffect(() => {
    if (semSuporte) return;
    return retratarVasos(new Map(retratos.current), () => setSemSuporte(true));
  }, [semSuporte]);

  const retratar = (retrato: Retrato) => (tela: HTMLCanvasElement) => {
    const guardados = retratos.current;
    guardados.set(tela, retrato);
    return () => {
      guardados.delete(tela);
    };
  };

  return { retratar, semSuporte };
}
