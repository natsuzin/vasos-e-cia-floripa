export interface Planta {
  id: string;
  nome: string;
  /** Nome com artigo, usado nas mensagens: "Quero uma dracena". */
  nomeComArtigo: string;
  descricao: string;
  /** Altura na prateleira em relação à maior planta (0 a 1). */
  alturaRelativa: number;
  /** Só `true` se os arquivos do montador existirem (veja o README). */
  disponivelNoMontador: boolean;
}

export const PLANTAS: Planta[] = [
  {
    id: 'lirio-da-paz',
    nome: 'Lírio-da-paz',
    nomeComArtigo: 'um lírio-da-paz',
    descricao:
      'Folhas verdes e brilhantes, com flores brancas que se destacam no ambiente.',
    alturaRelativa: 0.86,
    disponivelNoMontador: true,
  },
  {
    id: 'espada-de-sao-jorge',
    nome: 'Espada-de-são-jorge',
    nomeComArtigo: 'uma espada-de-são-jorge',
    descricao: 'Folhas altas e firmes, com bordas amarelas. Ocupa pouco espaço.',
    alturaRelativa: 0.88,
    disponivelNoMontador: true,
  },
  {
    id: 'palmeira-areca',
    nome: 'Palmeira-areca',
    nomeComArtigo: 'uma palmeira-areca',
    descricao:
      'Folhagem leve e cheia, bonita sozinha ou em grupo com vasos de cores diferentes.',
    alturaRelativa: 0.8,
    disponivelNoMontador: false,
  },
  {
    id: 'dracena',
    nome: 'Dracena',
    nomeComArtigo: 'uma dracena',
    descricao:
      'Troncos aparentes e folhas longas e arqueadas, para dar volume ao canto da sala.',
    alturaRelativa: 0.96,
    disponivelNoMontador: true,
  },
  {
    id: 'ficus-trancado',
    nome: 'Ficus trançado',
    nomeComArtigo: 'um ficus trançado',
    descricao: 'Tronco trançado e copa redonda. Uma opção elegante para entradas.',
    alturaRelativa: 1,
    disponivelNoMontador: true,
  },
  {
    id: 'tuia',
    nome: 'Tuia',
    nomeComArtigo: 'uma tuia',
    descricao:
      'Formato de cone e verde intenso, ótima para fazer par dos dois lados da porta.',
    alturaRelativa: 0.76,
    disponivelNoMontador: true,
  },
];

export const PLANTAS_DO_MONTADOR = PLANTAS.filter(
  (planta) => planta.disponivelNoMontador,
);
