export const emRadianos = (graus: number) => (graus * Math.PI) / 180;

export const emGraus = (radianos: number) => (radianos * 180) / Math.PI;

export const misturar = (a: number, b: number, t: number) => a + (b - a) * t;

/** Mantém o valor entre 0 e 1. */
export const limitar = (valor: number) => Math.min(1, Math.max(0, valor));

/** Vai de 0 a 1 entre `inicio` e `fim`, saindo e chegando sem tranco. */
export function suavizar(valor: number, inicio: number, fim: number) {
  const t = limitar((valor - inicio) / (fim - inicio));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Vai de 0 a 1 entre `inicio` e `fim`: ganha velocidade logo no começo e passa o resto
 * do tempo freando, como algo leve que pousa.
 */
export function pousar(valor: number, inicio: number, fim: number) {
  const t = limitar((valor - inicio) / (fim - inicio));
  return 1 - (1 - t) ** 3 * (1 + 3 * t);
}
