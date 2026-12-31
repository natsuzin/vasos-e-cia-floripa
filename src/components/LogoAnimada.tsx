import { useState, type Ref } from 'react';
import { EMPRESA } from '@/config/empresa';
import { juntarClasses } from '@/utils/classes';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './LogoAnimada.module.css';

/** Partes da logo sem círculo. As três imagens têm o mesmo tamanho e se encaixam. */
const CAMADAS = [
  { arquivo: 'logo/vasos-e-cia-base.webp', classe: estilos.base, texto: EMPRESA.nome },
  { arquivo: 'logo/vasos-e-cia-arco.webp', classe: estilos.arco, texto: '' },
  { arquivo: 'logo/vasos-e-cia-tracos.webp', classe: estilos.tracos, texto: '' },
];

interface Props {
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}

/** Logo que surge aos poucos: o desenho, depois o arco dourado e os traços. */
export function LogoAnimada({ className, ref }: Props) {
  const [carregadas, setCarregadas] = useState(0);
  const contar = () => setCarregadas((total) => total + 1);
  const pronta = carregadas >= CAMADAS.length;

  return (
    <span
      ref={ref}
      className={juntarClasses(estilos.logo, pronta && estilos.pronta, className)}
    >
      {CAMADAS.map(({ arquivo, classe, texto }) => (
        <img
          key={arquivo}
          className={classe}
          src={caminhoDaImagem(arquivo)}
          width={640}
          height={478}
          alt={texto}
          onLoad={contar}
          onError={contar}
        />
      ))}
    </span>
  );
}
