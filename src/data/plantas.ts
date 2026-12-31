import type { IdDaPlanta } from './cuidados';

export interface Planta {
  /** Também é o nome da foto em `public/images/bare-plants` e em `plants`. */
  id: IdDaPlanta;
  nome: string;
  descricao: string;
  /** Fundo da seção quando ela está no centro. */
  fundo: string;
}

/** As plantas da loja, em ordem alfabética. */
export const PLANTAS: Planta[] = [
  {
    id: 'buganvilia',
    nome: 'Buganvília',
    descricao: 'Muitas flores coloridas para sacadas, jardins e entradas com sol.',
    fundo: '#fbe3e6',
  },
  {
    id: 'cheflera',
    nome: 'Cheflera',
    descricao: 'Copa cheia em verde e amarelo, sobre troncos trançados.',
    fundo: '#f1f4d6',
  },
  {
    id: 'costela-de-adao',
    nome: 'Costela-de-adão',
    descricao: 'Folhas grandes e recortadas, que enchem o ambiente de verde.',
    fundo: '#dff0e2',
  },
  {
    id: 'dracena',
    nome: 'Dracena',
    descricao:
      'Troncos aparentes e folhas longas e arqueadas, para dar volume ao canto da sala.',
    fundo: '#e5eddc',
  },
  {
    id: 'espada-de-sao-jorge',
    nome: 'Espada',
    descricao: 'Folhas altas e firmes, com bordas amarelas. Ocupa pouco espaço.',
    fundo: '#f3f2da',
  },
  {
    id: 'hibisco-variegata',
    nome: 'Hibisco variegata',
    descricao: 'Tronco trançado, duas copas redondas e folhas em verde e branco.',
    fundo: '#eef1e6',
  },
  {
    id: 'iuca',
    nome: 'Iuca',
    descricao: 'Folhas firmes e pontudas em troncos retos, com jeito escultural.',
    fundo: '#dfeee4',
  },
  {
    id: 'lirio-da-paz',
    nome: 'Lírio-da-paz',
    descricao:
      'Folhas verdes e brilhantes, com flores brancas que se destacam no ambiente.',
    fundo: '#e6f1e4',
  },
  {
    id: 'palmeira-areca',
    nome: 'Palmeira-areca',
    descricao:
      'Folhagem leve e cheia, bonita sozinha ou em grupo com vasos de cores diferentes.',
    fundo: '#f5f5d3',
  },
  {
    id: 'palmeira-fenix',
    nome: 'Palmeira-fênix',
    descricao:
      'Folhas finas e arqueadas em um tronco curto. Ótima para piscinas e entradas.',
    fundo: '#e9f0dc',
  },
  {
    id: 'palmeira-rafia',
    nome: 'Palmeira-ráfia',
    descricao:
      'Hastes finas e folhas abertas em leque. Cresce para cima e ocupa pouco espaço.',
    fundo: '#e0eee8',
  },
  {
    id: 'pata-de-elefante',
    nome: 'Pata-de-elefante',
    descricao: 'Base larga e folhas longas que caem como uma cabeleira.',
    fundo: '#e8efe2',
  },
];
