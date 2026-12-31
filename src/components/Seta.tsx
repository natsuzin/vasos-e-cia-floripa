import { juntarClasses } from '@/utils/classes';
import estilos from './Seta.module.css';

interface Props {
  /** -1 volta e 1 avança. */
  direcao: -1 | 1;
  rotulo: string;
  aoClicar: () => void;
}

/** Botão redondo nas laterais de algo que passa para o lado. */
export function Seta({ direcao, rotulo, aoClicar }: Props) {
  return (
    <button
      className={juntarClasses(
        estilos.seta,
        direcao === 1 ? estilos.proximo : estilos.anterior,
      )}
      type="button"
      aria-label={rotulo}
      onClick={aoClicar}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={direcao === 1 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
      </svg>
    </button>
  );
}
