export interface Folha {
  /** Para onde a folha aponta, em graus. 0 é a direita e 90 é o alto da tela. */
  direcao: number;
  /** Comprimento da folha. 1 é metade da largura da foto do vaso. */
  tamanho: number;
  /** Comprimento do cabo. */
  cabo: number;
  /** Inclinação da folha adulta, em graus: na base e na ponta. */
  inclinacao: [base: number, ponta: number];
  /** Quanto pende para o lado, em graus. */
  giro: number;
  /** Qual das fotos de `fotosDasFolhas.ts` usar. */
  foto: 0 | 1;
  espelhada?: boolean;
  /** Até onde o crescimento vai. Menor que 1 deixa a folha ainda se abrindo. */
  crescimento?: number;
}

/**
 * Na ordem em que nascem. As primeiras ficam embaixo e mais abertas; as últimas
 * saem do miolo, por cima, como na planta de verdade.
 */
export const FOLHAS: Folha[] = [
  {
    direcao: 148,
    tamanho: 0.56,
    cabo: 0.6,
    inclinacao: [16, -24],
    giro: 10,
    foto: 0,
  },
  {
    direcao: 8,
    tamanho: 0.62,
    cabo: 0.6,
    inclinacao: [14, -26],
    giro: -12,
    foto: 1,
  },
  {
    direcao: 258,
    tamanho: 0.64,
    cabo: 0.56,
    inclinacao: [16, -26],
    giro: 8,
    foto: 0,
    espelhada: true,
  },
  {
    direcao: 104,
    tamanho: 0.7,
    cabo: 0.6,
    inclinacao: [20, -24],
    giro: -8,
    foto: 1,
    espelhada: true,
  },
  {
    direcao: 202,
    tamanho: 0.68,
    cabo: 0.6,
    inclinacao: [22, -26],
    giro: 14,
    foto: 1,
  },
  {
    direcao: 318,
    tamanho: 0.7,
    cabo: 0.56,
    inclinacao: [24, -24],
    giro: -12,
    foto: 0,
  },
  {
    direcao: 52,
    tamanho: 0.68,
    cabo: 0.54,
    inclinacao: [30, -20],
    giro: 14,
    foto: 0,
    espelhada: true,
  },
  {
    direcao: 170,
    tamanho: 0.56,
    cabo: 0.42,
    inclinacao: [36, -14],
    giro: -14,
    foto: 0,
  },
  {
    direcao: 280,
    tamanho: 0.52,
    cabo: 0.36,
    inclinacao: [40, -8],
    giro: 12,
    foto: 1,
    espelhada: true,
  },
  {
    direcao: 24,
    tamanho: 0.42,
    cabo: 0.41,
    inclinacao: [46, 10],
    giro: 0,
    foto: 0,
    crescimento: 0.5,
  },
];
