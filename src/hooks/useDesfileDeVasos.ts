import { useEffect, useState, type RefObject } from 'react';
import { VASOS, type CorDeVaso } from '@/data/vasos';
import { animarVasos } from '@/pots3d/animarVasos';
import type { OpcoesDoDesfile } from '@/show3d/animarDesfile';
import { useDesfile3D } from './useDesfile3D';

const animar = (canvas: HTMLCanvasElement, opcoes: OpcoesDoDesfile) =>
  animarVasos(canvas, VASOS, opcoes);

/** Desfile dos vasos, que também guarda a cor escolhida para cada um. */
export function useDesfileDeVasos(
  painel: RefObject<HTMLElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
) {
  const [cores, setCores] = useState<CorDeVaso[]>(() => VASOS.map((v) => v.cores[0]));
  const { desfile, movimentoReduzido, ...resto } = useDesfile3D({
    painel,
    canvas,
    total: VASOS.length,
    animar,
  });
  const { indice } = resto;

  useEffect(() => {
    cores.forEach((cor, i) => desfile.current?.pintar(i, cor));
  }, [desfile, cores, movimentoReduzido]);

  return {
    ...resto,
    vaso: VASOS[indice],
    cor: cores[indice],
    escolherCor: (cor: CorDeVaso) =>
      setCores((atuais) => atuais.map((atual, i) => (i === indice ? cor : atual))),
  };
}
