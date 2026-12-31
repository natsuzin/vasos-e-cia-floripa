import type { CSSProperties, Ref } from 'react';
import type { Tamanho } from '@/data/tamanhos';
import type { FormaDoVaso } from '@/data/vasos';
import estilos from './VasoEmEscala.module.css';

interface Props {
  tamanho: Tamanho;
  /** Formato já ajustado às medidas. */
  forma: FormaDoVaso;
  cor: string;
  /** Canvas em que o `useRetratosDeVasos` desenha. */
  ref: Ref<HTMLCanvasElement>;
  /** Sem 3D no aparelho, aparece a silhueta do vaso. */
  semSuporte: boolean;
}

/** Contorno do vaso visto de lado, com 100 de altura e 100 de largura. */
function desenharSilhueta({ raios }: FormaDoVaso) {
  const maior = Math.max(...raios);
  const [base, baixo, alto, boca] = raios.map((raio) => (raio / maior) * 50);
  return [
    `M${50 - boca} 0C${50 - alto} 33 ${50 - baixo} 67 ${50 - base} 100`,
    `H${50 + base}C${50 + baixo} 67 ${50 + alto} 33 ${50 + boca} 0Z`,
  ].join('');
}

/**
 * Vaso nas medidas de verdade. Cada centímetro ocupa `--cm` na tela, por isso um vaso
 * pode ser comparado com o outro.
 */
export function VasoEmEscala({ tamanho, forma, cor, ref, semSuporte }: Props) {
  const { altura, boca, comprimento = boca } = tamanho;
  const medidas = { '--altura': altura, '--largura': comprimento } as CSSProperties;

  return (
    <div className={estilos.vaso} style={medidas} aria-hidden="true">
      {semSuporte ? (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={desenharSilhueta(forma)} fill={cor} />
        </svg>
      ) : (
        <canvas ref={ref} />
      )}
    </div>
  );
}
