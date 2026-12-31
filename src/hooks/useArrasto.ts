import { useRef, type PointerEvent } from 'react';

interface Opcoes {
  /** Recebe quantos pixels o dedo ou o mouse andou desde a última vez. */
  aoArrastar: (pixels: number) => void;
  /** Recebe a velocidade no momento em que foi solto, em pixels por movimento. */
  aoSoltar: (velocidade: number) => void;
}

/** Eventos para passar algo para o lado com o dedo ou o mouse. */
export function useArrasto({ aoArrastar, aoSoltar }: Opcoes) {
  const arrasto = useRef<{ x: number; velocidade: number } | null>(null);

  const soltar = () => {
    if (!arrasto.current) return;
    const { velocidade } = arrasto.current;
    arrasto.current = null;
    aoSoltar(velocidade);
  };

  return {
    onPointerDown: (evento: PointerEvent) => {
      evento.currentTarget.setPointerCapture(evento.pointerId);
      arrasto.current = { x: evento.clientX, velocidade: 0 };
    },
    onPointerMove: (evento: PointerEvent) => {
      if (!arrasto.current) return;
      const andou = evento.clientX - arrasto.current.x;
      const velocidade = 0.6 * arrasto.current.velocidade + 0.4 * andou;
      arrasto.current = { x: evento.clientX, velocidade };
      aoArrastar(andou);
    },
    onPointerUp: soltar,
    onPointerCancel: soltar,
  };
}
