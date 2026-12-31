export interface Mola {
  posicao: number;
  velocidade: number;
}

/**
 * Avança uma mola com amortecimento crítico: ela chega ao alvo sem passar dele.
 * `suavizacao` é o tempo aproximado, em segundos, que ela leva para chegar.
 */
export function avancarMola(
  { posicao, velocidade }: Mola,
  alvo: number,
  passo: number,
  suavizacao: number,
): Mola {
  const rigidez = 2 / suavizacao;
  const x = rigidez * passo;
  // Aproximação de exp(-x), estável mesmo com passos grandes.
  const queda = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const distancia = posicao - alvo;
  const impulso = (velocidade + rigidez * distancia) * passo;

  return {
    posicao: alvo + (distancia + impulso) * queda,
    velocidade: (velocidade - rigidez * impulso) * queda,
  };
}
