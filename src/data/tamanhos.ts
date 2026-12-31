import { VASOS, type PinturaDoVaso } from './vasos';

/** Medidas em centímetros, como nas fotos da Tina. */
export interface Tamanho {
  altura: number;
  boca: number;
  /** Só nos vasos compridos, como a jardineira. */
  comprimento?: number;
}

export interface GrupoDeTamanhos {
  id: string;
  nome: string;
  /** Vaso de `vasos.ts` que empresta o formato. */
  modelo: string;
  pintura: PinturaDoVaso;
  tamanhos: Tamanho[];
}

const PRETO: PinturaDoVaso = { cor: '#3b3d42' };
const GRANITO: PinturaDoVaso = {
  cor: '#c3c8cd',
  detalhe: '#5f6973',
  acabamento: 'granito',
};
const MARMORE: PinturaDoVaso = {
  cor: '#a3acb9',
  detalhe: '#3f4857',
  acabamento: 'marmore',
};

/** Exemplos de medidas de cada modelo. */
export const GRUPOS_DE_TAMANHOS: GrupoDeTamanhos[] = [
  {
    id: 'liso',
    nome: 'Liso e marmorizado',
    modelo: 'liso',
    pintura: GRANITO,
    tamanhos: [
      { altura: 86, boca: 43 },
      { altura: 67, boca: 35 },
      { altura: 48, boca: 30 },
    ],
  },
  {
    id: 'conico',
    nome: 'Cônico',
    modelo: 'conico',
    pintura: PRETO,
    tamanhos: [
      { altura: 76, boca: 41 },
      { altura: 60, boca: 37 },
      { altura: 40, boca: 32 },
    ],
  },
  {
    id: 'riscado-largo',
    nome: 'Riscado de boca larga',
    modelo: 'riscado',
    pintura: PRETO,
    tamanhos: [
      { altura: 60, boca: 44 },
      { altura: 50, boca: 44 },
      { altura: 40, boca: 44 },
    ],
  },
  {
    id: 'espiral',
    nome: 'Espiral',
    modelo: 'espiral',
    pintura: { cor: '#cbbfae' },
    tamanhos: [
      { altura: 48, boca: 51 },
      { altura: 39, boca: 41 },
    ],
  },
  {
    id: 'marmorizado-largo',
    nome: 'Marmorizado de boca larga',
    modelo: 'marmorizado',
    pintura: MARMORE,
    tamanhos: [{ altura: 50, boca: 60 }],
  },
  {
    id: 'retro',
    nome: 'Retrô com pés de madeira',
    modelo: 'com-pes',
    pintura: PRETO,
    tamanhos: [
      { altura: 36, boca: 33, comprimento: 80 },
      { altura: 48, boca: 42 },
      { altura: 37, boca: 30 },
      { altura: 29, boca: 25 },
    ],
  },
];

/** Vaso do topo da página, que mostra onde cada medida é tirada. */
export const VASO_DE_EXEMPLO = {
  modelo: 'marmorizado',
  pintura: MARMORE,
  tamanho: { altura: 67, boca: 35 },
};

/** Formato do modelo. Os compridos usam o da jardineira. */
export function formaDoModelo(modelo: string, { comprimento }: Tamanho) {
  const id = comprimento ? 'jardineira' : modelo;
  return (VASOS.find((vaso) => vaso.id === id) ?? VASOS[0]).forma;
}
