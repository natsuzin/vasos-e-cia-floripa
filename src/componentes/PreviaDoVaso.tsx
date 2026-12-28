import type { Planta } from '@/dados/plantas';
import type { CorDeVaso } from '@/dados/vasos';
import { caminhoDaImagem } from '@/utilitarios/imagens';
import estilos from './PreviaDoVaso.module.css';

interface Props {
  planta: Planta;
  vaso: CorDeVaso;
}

/** Foto da planta com o vaso neutro, pintado com a cor escolhida. */
export function PreviaDoVaso({ planta, vaso }: Props) {
  const mascara = caminhoDaImagem(`montador/${planta.id}-mascara.webp`);

  return (
    <div className={estilos.previa}>
      {/* A `key` recria o elemento e repete a animação ao trocar de planta. */}
      <div className={estilos.planta} key={planta.id}>
        <img
          src={caminhoDaImagem(`montador/${planta.id}.webp`)}
          alt={`${planta.nome} em vaso ${vaso.nome.toLowerCase()}`}
        />
        <div
          className={estilos.tinta}
          style={{ maskImage: `url("${mascara}")`, backgroundColor: vaso.cor }}
        />
      </div>
    </div>
  );
}
