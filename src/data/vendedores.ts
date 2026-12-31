export interface Vendedor {
  nome: string;
  apresentacao: string;
}

/** Os `\u00a0` são espaços que não quebram, para "seu dia a dia" ficar na mesma linha. */
export const VENDEDORES: Vendedor[] = [
  {
    nome: 'Tina',
    apresentacao:
      'É quem conversa com você, entende suas preferências, apresenta as melhores opções e orienta sobre os cuidados com cada planta e vaso. Ela gosta de garantir que cada escolha seja certeira e que você leve com confiança um pedacinho de verde para o seu\u00a0dia\u00a0a\u00a0dia.',
  },
  {
    nome: 'Marcio',
    apresentacao:
      'É quem cuida da montagem dos vasos, da seleção das plantas e de todos os detalhes para que cada produto chegue até você com beleza e qualidade. Ele prepara tudo com carinho, atenção e um olhar apurado para escolher o que há de melhor para o seu espaço.',
  },
];
