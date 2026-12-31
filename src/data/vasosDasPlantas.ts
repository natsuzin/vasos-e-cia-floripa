import type { IdDaPlanta } from './cuidados';
import { VASOS, type CorDeVaso, type FormaDoVaso } from './vasos';

/**
 * Vaso de cada planta nos cuidados: os `id` do modelo e da cor em `vasos.ts`. O tamanho é
 * em relação à planta, e 1 é o normal.
 */
const ESCOLHAS: Record<IdDaPlanta, [vaso: string, cor: string, tamanho?: number]> = {
  buganvilia: ['espiral', 'terracota'],
  cheflera: ['marmorizado', 'grafite'],
  'costela-de-adao': ['liso', 'preto'],
  dracena: ['conico', 'granito-claro'],
  'espada-de-sao-jorge': ['riscado', 'areia'],
  'hibisco-variegata': ['com-pes', 'marrom'],
  iuca: ['riscado', 'grafite'],
  'lirio-da-paz': ['com-pes', 'azul', 0.86],
  'palmeira-areca': ['marmorizado', 'cinza'],
  'palmeira-fenix': ['conico', 'grafite'],
  'palmeira-rafia': ['marmorizado', 'cobre'],
  'pata-de-elefante': ['riscado', 'marrom'],
};

interface VasoEscolhido {
  forma: FormaDoVaso;
  cor: CorDeVaso;
  tamanho: number;
}

export function vasoDaPlanta(id: IdDaPlanta): VasoEscolhido {
  const [idDoVaso, idDaCor, tamanho = 1] = ESCOLHAS[id];
  const { forma, cores } = VASOS.find((vaso) => vaso.id === idDoVaso) ?? VASOS[0];
  return { forma, cor: cores.find((cor) => cor.id === idDaCor) ?? cores[0], tamanho };
}
