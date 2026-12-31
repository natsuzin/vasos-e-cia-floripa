import type { Ref } from 'react';
import type { IdDaPlanta } from '@/data/cuidados';
import { juntarClasses } from '@/utils/classes';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './PlantaNoVaso.module.css';

interface Props {
  id: IdDaPlanta;
  /** Canvas em que o `usePlantasNosVasos` desenha. */
  ref: Ref<HTMLCanvasElement>;
  /** Sem 3D no aparelho, aparece a foto da planta. */
  semSuporte: boolean;
  /** Aumenta a planta e o vaso dentro do quadro. 1 é o tamanho normal. */
  ampliacao?: number;
  /** Define a altura do quadro. */
  className?: string;
}

/** Planta em 3D, dentro de um vaso da loja, sobre a aquarela. */
export function PlantaNoVaso({ id, ref, semSuporte, ampliacao, className }: Props) {
  return (
    <div className={juntarClasses(estilos.quadro, className)}>
      {semSuporte ? (
        <img src={caminhoDaImagem(`plants/${id}.webp`)} alt="" loading="lazy" />
      ) : (
        <canvas ref={ref} style={{ scale: ampliacao }} aria-hidden="true" />
      )}
    </div>
  );
}
