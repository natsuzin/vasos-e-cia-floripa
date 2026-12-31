import estilos from './Estrelas.module.css';

const POSICOES = [1, 2, 3, 4, 5];
const DESENHO_DA_ESTRELA =
  'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4L7 14.1 1.8 9.2l7.1-.9z';

export function Estrela({ acesa }: { acesa?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" data-acesa={acesa}>
      <path d={DESENHO_DA_ESTRELA} />
    </svg>
  );
}

/** Nota de 1 a 5, em estrelas acesas e apagadas. */
export function Estrelas({ nota }: { nota: number }) {
  return (
    <span className={estilos.estrelas} role="img" aria-label={`${nota} de 5 estrelas`}>
      {POSICOES.map((posicao) => (
        <Estrela key={posicao} acesa={posicao <= Math.round(nota)} />
      ))}
    </span>
  );
}
