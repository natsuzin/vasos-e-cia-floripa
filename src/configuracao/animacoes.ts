export const CRESCIMENTO = {
  /** Quantidade de arquivos `folhas-N.webp` em `public/imagens/crescimento`. */
  totalDeEtapas: 6,
  /** Tempo com o vaso vazio antes do broto aparecer. */
  esperaInicialMs: 500,
  /** Tempo entre uma etapa e a próxima. */
  intervaloMs: 750,
} as const;

export const PARALAXE = {
  /** Quantos pixels as folhas andam, no máximo, ao mover o mouse. */
  deslocamentoMaximoPx: 16,
} as const;

export const PASSEIO_DA_ENTREGA = {
  inicio: 'top 75%',
  fim: 'bottom 85%',
  /** Atraso, em segundos, entre a rolagem e o movimento dos vasos. */
  suavizacao: 0.6,
} as const;
