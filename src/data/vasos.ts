/** O que muda na aparência do vaso, sem contar o formato. */
export interface PinturaDoVaso {
  cor: string;
  /** Tom dos pontinhos do granito ou dos veios do marmorizado. */
  detalhe?: string;
  /** Desenho da superfície. Sem ele, a cor é uma só. */
  acabamento?: 'granito' | 'marmore';
}

export interface CorDeVaso extends PinturaDoVaso {
  id: string;
  nome: string;
  /** Fundo da seção: um tom da cor do vaso, que contraste com ele e com o texto escuro. */
  fundo: string;
}

/** Medidas em relação à altura da cena. Os raios vão da base até a boca. */
export interface FormaDoVaso {
  altura: number;
  raios: [number, number, number, number];
  contorno?: 'redondo' | 'jardineira';
  relevo?: 'liso' | 'riscado' | 'espiral';
  /** Quanto a quina de baixo é arredondada. */
  quina?: number;
  /** Quanto o vaso brilha, de 0 a 1. */
  brilho?: number;
  comPes?: boolean;
  /** Grossura dos pés. 1 é a normal. */
  grossuraDosPes?: number;
  /** Posição de descanso, em graus. */
  giro?: number;
}

export interface Vaso {
  id: string;
  nome: string;
  descricao: string;
  forma: FormaDoVaso;
  cores: [CorDeVaso, ...CorDeVaso[]];
}

const GRANITO_CLARO: CorDeVaso = {
  id: 'granito-claro',
  nome: 'Granito claro',
  cor: '#bccacb',
  detalhe: '#5d6e74',
  acabamento: 'granito',
  fundo: '#90b1b0',
};

/** Modelos vendidos na loja, com as cores que aparecem nas fotos da Tina. */
export const VASOS: [Vaso, ...Vaso[]] = [
  {
    id: 'marmorizado',
    nome: 'Marmorizado',
    descricao: 'Veios que lembram o mármore. Cada peça sai com um desenho próprio.',
    forma: { altura: 1.62, raios: [0.3, 0.47, 0.5, 0.47], brilho: 0.7, quina: 0.05 },
    cores: [
      {
        id: 'cinza',
        nome: 'Cinza',
        cor: '#b3bcc6',
        detalhe: '#4a5566',
        acabamento: 'marmore',
        fundo: '#93a4ba',
      },
      {
        id: 'cobre',
        nome: 'Cobre',
        cor: '#7c4430',
        detalhe: '#20141a',
        acabamento: 'marmore',
        fundo: '#dba98f',
      },
      {
        id: 'grafite',
        nome: 'Grafite',
        cor: '#565a61',
        detalhe: '#1b1d22',
        acabamento: 'marmore',
        fundo: '#b4b9c2',
      },
    ],
  },
  {
    id: 'riscado',
    nome: 'Riscado',
    descricao: 'Linhas finas em toda a volta, com toque fosco e aparência artesanal.',
    forma: {
      altura: 1.3,
      raios: [0.4, 0.62, 0.65, 0.6],
      relevo: 'riscado',
      brilho: 0.12,
      quina: 0.05,
    },
    cores: [
      { id: 'grafite', nome: 'Grafite', cor: '#565a60', fundo: '#b5bbc3' },
      { id: 'areia', nome: 'Areia', cor: '#cfbfae', fundo: '#c4a87e' },
      { id: 'marrom', nome: 'Marrom', cor: '#6f3e30', fundo: '#d6a591' },
      { id: 'preto', nome: 'Preto', cor: '#2a2b2d', fundo: '#b6b9bd' },
    ],
  },
  {
    id: 'espiral',
    nome: 'Espiral',
    descricao: 'Baixo e largo, com frisos inclinados e uma faixa lisa perto da boca.',
    forma: {
      altura: 1.16,
      raios: [0.48, 0.62, 0.76, 0.66],
      relevo: 'espiral',
      brilho: 0.45,
    },
    cores: [{ id: 'terracota', nome: 'Terracota', cor: '#7d4b40', fundo: '#dcaa95' }],
  },
  {
    id: 'com-pes',
    nome: 'Com pés de madeira',
    descricao: 'Redondo e levantado do chão, combina com salas e varandas.',
    forma: { altura: 1.02, raios: [0.56, 0.6, 0.6, 0.6], quina: 0.17, comPes: true },
    cores: [
      {
        id: 'azul',
        nome: 'Azul-claro',
        cor: '#b0c3d8',
        detalhe: '#55708f',
        acabamento: 'granito',
        fundo: '#89abd1',
      },
      { id: 'areia', nome: 'Areia', cor: '#e2dacb', fundo: '#c6ad82' },
      { id: 'marrom', nome: 'Marrom', cor: '#74493f', fundo: '#d5a899' },
    ],
  },
  {
    id: 'conico',
    nome: 'Cônico',
    descricao: 'Linhas retas e base mais estreita. Discreto em qualquer canto.',
    forma: { altura: 1.52, raios: [0.35, 0.42, 0.48, 0.55], brilho: 0.4 },
    cores: [
      GRANITO_CLARO,
      {
        id: 'grafite',
        nome: 'Grafite marmorizado',
        cor: '#595d65',
        detalhe: '#1d1f25',
        acabamento: 'marmore',
        fundo: '#b5b9c3',
      },
    ],
  },
  {
    id: 'jardineira',
    nome: 'Jardineira com pés',
    descricao: 'Comprida, para juntar várias plantas ou dividir ambientes.',
    forma: {
      altura: 0.72,
      raios: [0.33, 0.36, 0.36, 0.36],
      contorno: 'jardineira',
      quina: 0.15,
      comPes: true,
      giro: 14,
    },
    cores: [GRANITO_CLARO],
  },
  {
    id: 'liso',
    nome: 'Liso polido',
    descricao: 'Alto e brilhante, sem relevo. A planta fica com todo o destaque.',
    forma: { altura: 1.62, raios: [0.3, 0.47, 0.5, 0.47], brilho: 0.9, quina: 0.05 },
    cores: [{ id: 'preto', nome: 'Preto', cor: '#1f2124', fundo: '#b7babf' }],
  },
];
