import { useEffect, useRef, useState, type RefObject } from 'react';
import type { DesfileEm3D, OpcoesDoDesfile } from '@/show3d/animarDesfile';
import { useArrasto } from './useArrasto';
import { useMovimentoReduzido } from './useMovimentoReduzido';

/** Quanto um arrasto rápido empurra o desfile além do ponto em que foi solto. */
const FORCA_DO_IMPULSO = 0.012;
const IMPULSO_MAXIMO = 0.6;

interface Opcoes<Desfile> {
  painel: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  total: number;
  /** Precisa ser sempre a mesma função, senão o desfile é montado de novo. */
  animar: (canvas: HTMLCanvasElement, opcoes: OpcoesDoDesfile) => Desfile;
}

/**
 * Liga um desfile em 3D ao canvas e guarda qual item está no centro. A cor do fundo vai
 * para o CSS do painel pela variável `--fundo`.
 */
export function useDesfile3D<Desfile extends DesfileEm3D>({
  painel,
  canvas,
  total,
  animar,
}: Opcoes<Desfile>) {
  const movimentoReduzido = useMovimentoReduzido();
  const [indice, setIndice] = useState(0);
  const [semSuporte, setSemSuporte] = useState(false);
  const desfile = useRef<Desfile | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const novo = animar(canvas.current, {
      movimentoReduzido,
      aoMudarFundo: (cor) => painel.current?.style.setProperty('--fundo', cor),
      aoFalhar: () => setSemSuporte(true),
    });
    desfile.current = novo;
    return () => novo.encerrar();
  }, [painel, canvas, animar, movimentoReduzido]);

  // Também devolve o item ao lugar se o desfile for montado de novo.
  useEffect(() => desfile.current?.irPara(indice), [indice, movimentoReduzido]);

  const aoArrastar = useArrasto({
    aoArrastar: (pixels) => desfile.current?.arrastar(pixels),
    aoSoltar: (velocidade) => {
      const impulso = -velocidade * FORCA_DO_IMPULSO;
      const limitado = Math.max(-IMPULSO_MAXIMO, Math.min(IMPULSO_MAXIMO, impulso));
      setIndice(desfile.current?.soltar(limitado) ?? indice);
    },
  });

  return {
    desfile,
    indice,
    semSuporte,
    movimentoReduzido,
    irPara: setIndice,
    passar: (direcao: 1 | -1) => setIndice((atual) => (atual + direcao + total) % total),
    aoArrastar,
  };
}
