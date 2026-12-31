import type { ReactNode } from 'react';
import { juntarClasses } from '@/utils/classes';
import estilos from './Botao.module.css';
import { PlantaNoCanto } from './PlantaNoCanto';

export type VarianteDoBotao = 'escuro' | 'claro' | 'compacto' | 'solido';

interface Props {
  children: ReactNode;
  /** Desenho dentro do círculo verde. Sem ele, o botão é só texto. */
  icone?: ReactNode;
  variante?: VarianteDoBotao;
  /** Com endereço, o botão é um link. */
  href?: string;
  /** Abre o link em outra aba. */
  externo?: boolean;
  aoClicar?: () => void;
}

/** Botão padrão do site: contorno fino e a planta que sai de trás dele. */
export function Botao({
  children,
  icone,
  variante = 'escuro',
  href,
  externo = false,
  aoClicar,
}: Props) {
  const classe = juntarClasses(
    estilos.botao,
    estilos[variante],
    !icone && estilos.semIcone,
  );
  const conteudo = (
    <>
      {icone && <span className={estilos.icone}>{icone}</span>}
      {children}
      <PlantaNoCanto />
    </>
  );

  if (href === undefined) {
    return (
      <button className={classe} type="button" onClick={aoClicar}>
        {conteudo}
      </button>
    );
  }

  return (
    <a
      className={classe}
      href={href}
      {...(externo && { target: '_blank', rel: 'noreferrer' })}
    >
      {conteudo}
    </a>
  );
}
