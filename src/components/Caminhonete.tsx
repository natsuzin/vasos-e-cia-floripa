import type { Ref } from 'react';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './Caminhonete.module.css';

/**
 * Plantas na caçamba, de trás para a frente, abertas em leque como um buquê. `centro` e
 * `base` são o pé do vaso, em % do desenho, e `giro` é em graus.
 */
const CARGA = [
  { planta: 'cheflera', centro: 15, base: 44, altura: 54, giro: -9 },
  { planta: 'dracena', centro: 23, base: 44, altura: 54, giro: 3 },
  { planta: 'iuca', centro: 32.5, base: 43, altura: 45, giro: 15 },
  { planta: 'lirio-da-paz', centro: 11.5, base: 38, altura: 42, giro: -14 },
  { planta: 'espada-de-sao-jorge', centro: 19.5, base: 39, altura: 44, giro: -5 },
  { planta: 'lirio-da-paz', centro: 28.5, base: 38, altura: 40, giro: 9 },
];

/** Centro de cada roda, em % da largura. */
const RODAS = [19.95, 83.21];

interface Props {
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * Caminhonete de entrega, com as fotos das plantas na caçamba. As rodas têm o
 * atributo `data-roda`, para quem a usa poder girá-las.
 */
export function Caminhonete({ ref, className }: Props) {
  return (
    <div className={className} ref={ref} aria-hidden="true">
      <div className={estilos.desenho}>
        {CARGA.map(({ planta, centro, base, altura, giro }) => (
          <img
            key={centro}
            className={estilos.planta}
            src={caminhoDaImagem(`truck/${planta}.webp`)}
            alt=""
            style={{
              left: `${centro}%`,
              bottom: `${base}%`,
              height: `${altura}%`,
              rotate: `${giro}deg`,
            }}
          />
        ))}
        <img
          className={estilos.carroceria}
          src={caminhoDaImagem('truck/carroceria.webp')}
          alt=""
        />
        {RODAS.map((centro) => (
          <img
            key={centro}
            className={estilos.roda}
            src={caminhoDaImagem('truck/roda.webp')}
            alt=""
            style={{ left: `${centro}%` }}
            data-roda
          />
        ))}
      </div>
    </div>
  );
}
