import { misturar } from '@/utils/matematica';

/** Vermelho, verde e azul, de 0 a 1. */
export type Cor = [number, number, number];

/** Lê uma cor escrita como `#rrggbb`. */
export function lerCor(texto: string): Cor {
  const numero = parseInt(texto.slice(1), 16);
  return [(numero >> 16) / 255, ((numero >> 8) & 255) / 255, (numero & 255) / 255];
}

export const misturarCores = (a: Cor, b: Cor, t: number): Cor => [
  misturar(a[0], b[0], t),
  misturar(a[1], b[1], t),
  misturar(a[2], b[2], t),
];

/** Converte para a escala em que a conta da luz é feita. */
export const emLinear = ([r, g, b]: Cor): Cor => [r ** 2.2, g ** 2.2, b ** 2.2];

export const emCss = (cor: Cor) =>
  `rgb(${cor.map((canal) => (canal * 255).toFixed(1)).join(' ')})`;
