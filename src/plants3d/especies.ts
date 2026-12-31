import type { IdDaPlanta } from '@/data/cuidados';
import { VASOS } from '@/data/vasos';
import { emGraus, emRadianos, limitar, misturar } from '@/utils/matematica';
import {
  apontar,
  arquear,
  criarModelagem,
  projetar,
  somar,
  type Folha,
  type Geometria,
  type Modelagem,
  type Ponto,
} from './geometria';
import { criarAcomodacao, type Obstaculo } from './acomodar';
import type { PELES } from './peles';
import type { PADROES } from './sombreadores';

export interface Material {
  padrao: keyof typeof PADROES;
  cor: string;
  /** Nervura, borda ou mancha, conforme o padrão. */
  detalhe?: string;
  /** Folhas reais usadas no padrão `pele`. Nele, `cor` só ajusta o tom da foto. */
  pele?: keyof typeof PELES;
  brilho?: number;
  /** Quantidade de nervuras, riscos ou anéis, conforme o padrão. */
  desenho?: number;
  /** Quanta luz atravessa a folha, de 0 a 1. */
  translucida?: number;
}

export interface OpcoesDeModelagem {
  /** Sem o vaso, a planta vem só com a terra e as pedrinhas. */
  comVaso?: boolean;
  /** Para um vaso menor ou maior que o de sempre, sem mudar a planta. */
  raioDaTerra?: number;
}

export interface Modelo {
  /** Ajuste para plantas de alturas diferentes ocuparem bem o palco. */
  escala: number;
  materiais: Material[];
  modelar: (opcoes?: OpcoesDeModelagem) => Geometria;
}

type Sorteio = (minimo: number, maximo: number) => number;

/** Sorteio que sai sempre igual, para a planta não mudar a cada visita. */
function criarSorteio(semente: number): Sorteio {
  let estado = semente;
  return (minimo, maximo) => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return misturar(minimo, maximo, ((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}

/** Ângulo entre folhas seguidas na maioria das plantas. Espalha sem repetir. */
const ANGULO_AUREO = 137.508;

/** Contornos das folhas: largura em cada altura, de 0 a 1. */
const PERFIS = {
  oval: (v: number) => Math.sin(Math.PI * v ** 0.75) ** 0.8,
  lanca: (v: number) => Math.sin(Math.PI * v ** 0.62) ** 0.9 * (1 - 0.25 * v),
  fita: (v: number) => Math.min(1, 0.45 + v * 4) * (1 - v ** 3) ** 0.8,
  espada: (v: number) => (0.5 + 0.5 * Math.sin(Math.PI * v ** 0.9)) * (1 - v ** 6) ** 0.9,
  dedo: (v: number) => Math.min(1, 0.25 + v * 1.4) * (1 - v ** 9) ** 0.5,
  /** Larga embaixo, com a ponta comprida e fina. */
  gota: (v: number) => Math.sin(Math.PI * v ** 0.66) ** 0.85 * (1 - 0.3 * v ** 3),
  /** Fina no cabo, larga perto da ponta e com o fim arredondado. */
  colher: (v: number) =>
    v < 0.6
      ? 0.06 + 0.94 * Math.sin((Math.PI / 2) * (v / 0.6)) ** 1.15
      : Math.sqrt(1 - ((v - 0.6) / 0.4) ** 2),
  /** Abraça o caule com a base larga e afina reta até a ponta. */
  baioneta: (v: number) =>
    v < 0.4
      ? 0.62 + 0.38 * Math.sin((Math.PI / 2) * (v / 0.4))
      : 1 - ((v - 0.4) / 0.6) ** 1.7,
  /** Afina para os dois lados e termina em um bico comprido. */
  amendoa: (v: number) =>
    Math.max(0.045 * (1 - v), Math.sin(Math.PI * v ** 0.78) ** 1.08 * (1 - 0.3 * v ** 3)),
  /** Lados quase paralelos e a ponta curta, meio cortada. */
  tira: (v: number) =>
    Math.min(1, 0.34 + v * 1.9) * (1 - 0.18 * v) * (1 - v ** 14) ** 0.6,
  inteira: () => 1,
};

interface Especie {
  semente: number;
  escala?: number;
  vaso: ModeloDeVaso;
  materiais: Material[];
  montar: (m: Modelagem, sortear: Sorteio) => void;
}

/** Terra, pedrinhas de argila e, por último, o vaso. */
const TERRA: Material = {
  padrao: 'terra',
  cor: '#3d2b1e',
  detalhe: '#21160f',
  brilho: 0.02,
};
const ARGILA: Material = {
  padrao: 'argila',
  cor: '#6a4434',
  detalhe: '#a3836f',
  brilho: 0.04,
};
export const RAIO_DA_TERRA = 0.27;
const PEDRINHAS = 330;

interface VasoDaPlanta {
  acabamento: 'granito' | 'marmore';
  /** Raio e altura da parede, de baixo até perto da boca. */
  parede: [number, number][];
  brilho: number;
}

/** Os dois modelos da loja que se revezam embaixo das plantas. */
const VASOS_DAS_PLANTAS = {
  marmorizado: {
    acabamento: 'marmore',
    parede: [
      [0.318, -0.46],
      [0.336, -0.3],
      [0.342, -0.15],
      [0.335, -0.05],
    ],
    brilho: 0.6,
  },
  conico: {
    acabamento: 'granito',
    parede: [
      [0.272, -0.46],
      [0.292, -0.3],
      [0.31, -0.15],
      [0.321, -0.05],
    ],
    brilho: 0.4,
  },
} satisfies Record<string, VasoDaPlanta>;

type ModeloDeVaso = keyof typeof VASOS_DAS_PLANTAS;

/** As mesmas cores do desfile de vasos: a primeira de cada modelo. */
function pintarVaso(modelo: ModeloDeVaso): Material {
  const { acabamento, brilho } = VASOS_DAS_PLANTAS[modelo];
  const [tinta] = (VASOS.find(({ id }) => id === modelo) ?? VASOS[0]).cores;
  return { padrao: acabamento, cor: tinta.cor, detalhe: tinta.detalhe, brilho };
}

/** Boca do vaso em volta da base. A parede some em degradê, no sombreador. */
function plantarNoVaso(
  m: Modelagem,
  sortear: Sorteio,
  {
    escala,
    material,
    vaso,
    raioDaTerra: r,
  }: { escala: number; material: number; vaso?: ModeloDeVaso; raioDaTerra: number },
) {
  // O modelo inteiro é ampliado depois. O vaso fica do mesmo tamanho em todas.
  const medir = (contorno: [number, number][]) =>
    contorno.map(([raio, altura]): [number, number] => [raio / escala, altura / escala]);

  m.tornear({
    contorno: medir([
      [r, -0.012],
      [r * 0.5, -0.006],
      [0.001, 0],
    ]),
    lados: 32,
    material,
  });

  for (let i = 0; i < PEDRINHAS; i++) {
    const longe = Math.sqrt((i + 0.5) / PEDRINHAS);
    const tamanho = sortear(0.008, 0.023);
    const lugar = apontar(i * ANGULO_AUREO + sortear(-9, 9), 0);
    const centro = somar(
      [0, sortear(0, 0.014) / escala, 0],
      lugar,
      (longe * (r - 0.014)) / escala,
    );
    const achatada = sortear(0.66, 1);
    m.tornear({
      centro,
      contorno: medir(
        [0, 1, 2, 3, 4, 5, 6].map((passo) => {
          const angulo = (Math.PI * passo) / 6;
          return [
            tamanho * Math.max(Math.sin(angulo), 0.02) * sortear(0.86, 1.08),
            -tamanho * achatada * Math.cos(angulo),
          ];
        }),
      ),
      lados: 9,
      material: material + 1,
      tom: sortear(-1, 1),
    });
  }

  if (!vaso) return;
  m.tornear({
    contorno: medir([
      ...VASOS_DAS_PLANTAS[vaso].parede,
      [r + 0.056, 0],
      [r + 0.054, 0.022],
      [r + 0.046, 0.037],
      [r + 0.032, 0.044],
      [r + 0.018, 0.042],
      [r + 0.007, 0.034],
      [r + 0.001, 0.02],
      [r, 0],
      [r, -0.02],
    ]),
    lados: 72,
    material: material + 2,
  });
}

function criarEspecie({ semente, escala = 1, vaso, materiais, montar }: Especie): Modelo {
  return {
    escala,
    materiais: [...materiais, TERRA, ARGILA, pintarVaso(vaso)],
    modelar({ comVaso = true, raioDaTerra = RAIO_DA_TERRA } = {}) {
      const modelagem = criarModelagem();
      const sortear = criarSorteio(semente);
      montar(modelagem, sortear);
      plantarNoVaso(modelagem, sortear, {
        escala,
        material: materiais.length,
        vaso: comVaso ? vaso : undefined,
        raioDaTerra,
      });
      return modelagem.terminar();
    },
  };
}

const ultimo = (pontos: Ponto[]) => pontos[pontos.length - 1];

/** Ponto em qualquer altura da linha, de 0 a 1, e para onde ela aponta ali. */
function pontoDaLinha(linha: Ponto[], v: number) {
  const lugar = limitar(v) * (linha.length - 1);
  const i = Math.min(Math.floor(lugar), linha.length - 2);
  const trecho = somar(linha[i + 1], linha[i], -1);
  return {
    ponto: somar(linha[i], trecho, lugar - i),
    elevacao: emGraus(Math.atan2(trecho[1], Math.hypot(trecho[0], trecho[2]))),
  };
}

interface Trancado {
  material: number;
  de: number;
  ate: number;
  /** Altura em que cada mecha volta ao mesmo lado. */
  passo: number;
  /** Metade da largura do tronco. */
  largura: number;
  /** Caules lado a lado em cada uma das três mechas. */
  caules: number;
  grossura: number;
}

/** Tronco trançado como cabelo: três mechas que passam uma por cima da outra. */
function trancar(m: Modelagem, tranca: Trancado) {
  const { material, de, ate, passo, largura, caules, grossura } = tranca;
  const trechos = Math.round(((ate - de) / passo) * 26);
  for (let mecha = 0; mecha < 3; mecha++) {
    for (let caule = 0; caule < caules; caule++) {
      const lado = (caule - (caules - 1) / 2) * grossura * 1.75;
      const pontos = Array.from({ length: trechos + 1 }, (_, i): Ponto => {
        const y = misturar(de, ate, i / trechos);
        const fase = 2 * Math.PI * (y / passo + mecha / 3);
        // Os caules da mecha ficam lado a lado, atravessados em relação à subida dela.
        const tombo = Math.atan((2 * Math.PI * largura * Math.cos(fase)) / passo);
        return [
          largura * Math.sin(fase) + lado * Math.cos(tombo),
          y - lado * Math.sin(tombo),
          largura * 0.62 * Math.sin(2 * fase) + 0.004 * Math.sin(y * 40 + caule),
        ];
      });
      m.tubo({
        pontos,
        raio: () => grossura,
        lados: 7,
        material,
        tom: 0.35 * Math.sin(caule * 2.4 + mecha),
      });
    }
  }
}

/**
 * Tronco trançado em roda, como um cesto: metade dos caules sobe girando para um lado e
 * metade para o outro. A cada encontro, quem passou por fora passa por dentro.
 */
function trancarEmRoda(
  m: Modelagem,
  sortear: Sorteio,
  { material, altura }: { material: number; altura: number },
) {
  const porLado = 4;
  // Sorteio à parte: mexer nos toquinhos não muda a copa.
  const sortearToquinho = criarSorteio(17);
  const encontros = 6;
  const trechos = 72;
  for (let caule = 0; caule < porLado * 2; caule++) {
    const sentido = caule % 2 ? 1 : -1;
    const inicio = (caule * 180) / porLado;
    const grossura = sortear(0.0135, 0.0175);
    const desvio = sortear(0, 360);
    const pontos = Array.from({ length: trechos + 1 }, (_, i): Ponto => {
      const v = i / trechos;
      const giro = (v * encontros * 180) / porLado;
      const porFora = sentido * Math.cos(Math.PI * (v * encontros - 0.5));
      // Mais aberto na terra, como raízes, e mais fechado perto da copa.
      const roda = misturar(0.062, 0.044, v) + 0.03 * Math.exp(-v * 16);
      const torto = 5 * Math.sin(v * 11 + desvio);
      return somar(
        [0, misturar(-0.02, altura, v), 0],
        apontar(inicio + sentido * giro + torto, 0),
        roda + 0.0125 * porFora,
      );
    });
    m.tubo({
      pontos,
      raio: (v) => grossura * misturar(1.1, 0.85, v),
      lados: 9,
      material,
      tom: sortear(-0.5, 0.5),
    });
    if (caule % 2) continue;
    // Toquinho de um galho podado, em metade dos caules.
    const nascimento = pontos[Math.round(trechos * sortearToquinho(0.15, 0.6))];
    const paraFora = emGraus(Math.atan2(nascimento[2], nascimento[0]));
    m.tubo({
      pontos: arquear(nascimento, paraFora + sortearToquinho(-25, 25), 42, 0.034, -10, 4),
      raio: (v) => grossura * misturar(0.62, 0.4, v) * (v < 1 ? 1 : 0.05),
      lados: 8,
      material,
      tom: sortearToquinho(-0.5, 0.2),
    });
  }
}

interface Copa {
  centro: Ponto;
  /** Raio para os lados e para cima. */
  raio: [number, number];
  folhas: number;
  sortear: Sorteio;
  /** Desenha uma folha ou um ramo no ponto. `fora` vai de 0, no miolo, a 1, na borda. */
  colocar: (origem: Ponto, azimute: number, elevacao: number, fora: number) => void;
}

/** Enche uma copa arredondada, mais densa perto da borda. */
function encherCopa({ centro, raio, folhas, sortear, colocar }: Copa) {
  for (let i = 0; i < folhas; i++) {
    const altura = misturar(1, -1, (i + 0.5) / folhas);
    const elevacao = emGraus(Math.asin(altura));
    const azimute = i * ANGULO_AUREO + sortear(-14, 14);
    const fora = sortear(0.2, 1) ** 0.5;
    // Gomos na copa, para a borda não ficar redonda demais.
    const gomo =
      1 +
      0.13 * Math.sin(azimute * 0.052 + altura * 5) +
      0.09 * Math.sin(azimute * 0.105 - altura * 9) +
      sortear(-0.04, 0.1);
    const direcao = apontar(azimute, elevacao);
    const origem: Ponto = [
      centro[0] + direcao[0] * raio[0] * fora * gomo,
      centro[1] + direcao[1] * raio[1] * fora * gomo,
      centro[2] + direcao[2] * raio[0] * fora * gomo,
    ];
    colocar(origem, azimute, elevacao, fora);
  }
}

/** No miolo da copa chega pouca luz. */
const claridadeNaCopa = (fora: number, elevacao: number) =>
  misturar(0.12, 1, limitar((fora - 0.45) / 0.55) ** 1.5) *
  misturar(0.6, 1, limitar(elevacao / 90 + 0.6));

const lirioDaPaz = criarEspecie({
  semente: 11,
  escala: 1.16,
  vaso: 'conico',
  materiais: [
    {
      padrao: 'plissada',
      cor: '#2c6427',
      detalhe: '#86ae5e',
      brilho: 0.34,
      translucida: 0.4,
      desenho: 13,
    },
    {
      padrao: 'caule',
      cor: '#5b9440',
      detalhe: '#8fb866',
      brilho: 0.3,
      translucida: 0.2,
    },
    {
      padrao: 'petala',
      cor: '#f0efe6',
      detalhe: '#c3d3a2',
      brilho: 0.2,
      translucida: 0.35,
    },
    { padrao: 'espiga', cor: '#f1ebc6', detalhe: '#b9b878', brilho: 0.1 },
  ],
  montar: (m, sortear) => {
    const acomodar = criarAcomodacao([], criarSorteio(5));
    const total = 34;
    // De dentro para fora: as folhas do meio escolhem o lugar primeiro.
    for (let i = total - 1; i >= 0; i--) {
      const dentro = i / (total - 1);
      const azimute = i * ANGULO_AUREO;
      const elevacao = misturar(58, 87, dentro) + sortear(-7, 7);
      const cabo = misturar(0.16, 0.66, dentro) * sortear(0.8, 1.15);
      const origem = somar(
        [0, -0.01, 0],
        apontar(azimute, 0),
        0.08 * (1 - dentro) + 0.012,
      );
      const linha = arquear(origem, azimute, elevacao, cabo, sortear(6, 18), 8);
      const claridade = misturar(0.5, 1, dentro);
      const comprimento = misturar(0.3, 0.5, dentro ** 0.6) * sortear(0.85, 1.15);
      const folha = acomodar({
        origem: pontoDaLinha(linha, 0.97).ponto,
        azimute: azimute + sortear(-10, 10),
        elevacao: pontoDaLinha(linha, 1).elevacao - sortear(2, 16),
        queda: sortear(28, 100),
        giro: sortear(-30, 30),
        torcao: sortear(-40, 40),
        comprimento,
        largura: comprimento * sortear(0.3, 0.37),
        perfil: PERFIS.amendoa,
        dobra: 30,
        onda: sortear(0.03, 0.085),
        linhas: 22,
        colunas: 9,
        material: 0,
        tom: sortear(-0.6, 0.55),
        claridade,
      });
      if (!folha) continue;
      m.folha(folha);
      m.tubo({
        pontos: linha,
        // Na terra, o cabo se abre em uma bainha que abraça os vizinhos.
        raio: (v) => misturar(0.0072, 0.0026, v) + 0.005 * (1 - v) ** 4,
        lados: 6,
        material: 1,
        tom: sortear(-0.2, 0.3),
        claridade: claridade * 0.75,
      });
    }

    [
      { azimute: 215, altura: 0.93, vira: 250, abre: 80, tamanho: 0.3, largo: 0.4 },
      { azimute: 345, altura: 0.84, vira: 325, abre: 60, tamanho: 0.27, largo: 0.42 },
      { azimute: 10, altura: 0.72, vira: 350, abre: 42, tamanho: 0.23, largo: 0.36 },
      { azimute: 178, altura: 0.76, vira: 196, abre: 66, tamanho: 0.2, largo: 0.34 },
      // Botão ainda enrolado.
      { azimute: 60, altura: 0.78, vira: 35, abre: 74, tamanho: 0.17, largo: 0.18 },
    ].forEach(({ azimute, altura, vira, abre, tamanho, largo }) => {
      const haste = arquear([0, 0, 0], azimute, 85, altura, 14, 14);
      m.tubo({
        pontos: haste,
        raio: (v) => misturar(0.0075, 0.0045, v),
        lados: 7,
        material: 1,
        tom: 0.2,
      });
      const topo = ultimo(haste);
      m.folha({
        origem: topo,
        azimute: vira,
        elevacao: abre,
        queda: -20,
        comprimento: tamanho,
        largura: tamanho * largo,
        perfil: PERFIS.gota,
        torcao: 20,
        onda: 0.03,
        dobra: largo < 0.2 ? 78 : 50,
        linhas: 22,
        colunas: 11,
        material: 2,
      });
      if (largo < 0.2) return;
      const espiga = somar(topo, apontar(vira, abre + 90), 0.004);
      m.tubo({
        pontos: arquear(espiga, vira, abre + 7, tamanho * 0.42, -6, 12),
        raio: (v) => 0.0105 * Math.min(1, 0.45 + v * 5) * (1 - v ** 8) ** 0.5,
        lados: 12,
        material: 3,
      });
    });
  },
});

const espadaDeSaoJorge = criarEspecie({
  semente: 5,
  escala: 1.06,
  vaso: 'marmorizado',
  materiais: [
    {
      padrao: 'espada',
      cor: '#86ab58',
      detalhe: '#efd948',
      brilho: 0.4,
      translucida: 0.2,
      desenho: 52,
    },
  ],
  montar: (m, sortear) => {
    const alturas = [
      1.46, 1.3, 1.16, 1.36, 1.04, 0.86, 1.22, 0.68, 0.94, 0.54, 0.78, 1.08, 0.62, 0.9,
      1.26, 0.72, 1.0,
    ];
    alturas.forEach((comprimento, i) => {
      const azimute = i * ANGULO_AUREO + 40;
      m.folha({
        origem: somar([0, -0.01, 0], apontar(azimute, 0), 0.03 + 0.0095 * i),
        azimute,
        elevacao: 89 - i * 0.75 - sortear(0, 5),
        queda: sortear(-9, 12),
        // A maioria mostra a face da folha, e não a quina.
        giro: ((90 - azimute) % 180) + sortear(-38, 38),
        torcao: sortear(-60, 60),
        comprimento,
        largura: sortear(0.145, 0.19) * misturar(0.8, 1, comprimento / 1.46),
        perfil: PERFIS.espada,
        dobra: 34,
        onda: 0.07,
        linhas: 48,
        colunas: 11,
        material: 0,
        tom: sortear(-0.45, 0.45),
        claridade: misturar(1, 0.85, i / alturas.length),
      });
    });
  },
});

const costelaDeAdao = criarEspecie({
  semente: 23,
  escala: 1.22,
  vaso: 'marmorizado',
  materiais: [
    { padrao: 'foto', cor: '#b4bf8c', brilho: 0.5, translucida: 0.45 },
    { padrao: 'caule', cor: '#4c7a34', detalhe: '#6f9a4c', brilho: 0.35 },
    { padrao: 'casca', cor: '#6b5a3a', detalhe: '#3c3a22', desenho: 22 },
  ],
  montar: (m, sortear) => {
    const tronco = arquear([0, 0, 0], 60, 84, 0.42, 14, 8);
    m.tubo({ pontos: tronco, raio: () => 0.026, lados: 9, material: 2 });
    const total = 23;
    for (let i = 0; i < total; i++) {
      const v = i / (total - 1);
      const { ponto } = pontoDaLinha(tronco, 0.15 + 0.85 * v);
      const azimute = i * ANGULO_AUREO + 15;
      const elevacao = misturar(24, 80, v ** 1.2);
      const cabo = arquear(
        ponto,
        azimute,
        elevacao,
        misturar(0.42, 0.82, v) * sortear(0.88, 1.1),
        30,
        12,
      );
      m.tubo({
        pontos: cabo,
        raio: (t) => misturar(0.013, 0.0065, t),
        lados: 7,
        material: 1,
        claridade: 0.8,
      });
      const comprimento = sortear(0.44, 0.56) * misturar(0.95, 1, v);
      // O cabo encontra a folha um pouco para dentro da borda.
      const inclinacao = misturar(-48, 2, v ** 1.5) + sortear(-9, 9);
      const origem = somar(
        ultimo(cabo),
        apontar(azimute, inclinacao),
        -0.2 * comprimento,
      );
      m.folha({
        origem,
        azimute: azimute + sortear(-12, 12),
        elevacao: inclinacao,
        queda: sortear(30, 58),
        giro: sortear(-30, 30),
        comprimento,
        largura: comprimento * 0.9,
        perfil: PERFIS.inteira,
        dobra: 9,
        onda: 0.026,
        linhas: 18,
        colunas: 11,
        material: 0,
        tom: sortear(-0.5, 0.5),
        claridade: misturar(0.55, 1, v),
      });
    }
  },
});

interface Topiaria {
  sortear: Sorteio;
  copas: { centro: Ponto; raio: [number, number]; folhas: number }[];
  comprimento: [number, number];
  /** Largura em relação ao comprimento. */
  largura: number;
  queda: [number, number];
}

/** Copas redondas de folhas miúdas, como as do hibisco. */
function podarEmBola(
  m: Modelagem,
  { sortear, copas, comprimento, largura, queda }: Topiaria,
) {
  copas.forEach((copa) =>
    encherCopa({
      ...copa,
      sortear,
      colocar: (origem, azimute, elevacao, fora) => {
        const tamanho = sortear(...comprimento);
        m.folha({
          origem,
          azimute: azimute + sortear(-75, 75),
          elevacao: elevacao * 0.5 + sortear(-42, 48),
          queda: sortear(...queda),
          giro: sortear(-60, 60),
          comprimento: tamanho,
          largura: tamanho * largura,
          perfil: PERFIS.oval,
          dobra: 22,
          linhas: 4,
          colunas: 3,
          material: 0,
          // As folhas novas, na ponta dos ramos, são mais claras.
          tom: sortear(-0.6, 0.35) + (fora > 0.94 ? 0.55 : 0),
          claridade: claridadeNaCopa(fora, elevacao),
        });
      },
    }),
  );
}

interface Palma {
  sortear: Sorteio;
  origem: Ponto;
  azimute: number;
  elevacao: number;
  comprimento: number;
  queda: number;
  /** Folhinhas de cada lado. */
  pares: number;
  foliolo: {
    comprimento: number;
    largura: number;
    queda: number;
    abertura: number;
    subida: number;
    /** Quantos trechos ela tem. Com mais, a curva fica mais macia. */
    linhas?: number;
  };
  /** Parte do cabo sem folhinhas, de 0 a 1. */
  nua: number;
  /** Raio do cabo na base. */
  cabo?: number;
  materiais: { folha: number; cabo: number };
  claridade: number;
}

/** Folha de palmeira: um cabo arqueado com folhinhas dos dois lados. */
function abrirPalma(m: Modelagem, palma: Palma) {
  const { sortear, azimute, comprimento, pares, foliolo, nua, materiais, claridade } =
    palma;
  const { cabo = 0.0085 } = palma;
  const linha = arquear(
    palma.origem,
    azimute,
    palma.elevacao,
    comprimento,
    palma.queda,
    14,
  );
  m.tubo({
    pontos: linha,
    raio: (v) => misturar(cabo, 0.0018, v),
    lados: 5,
    material: materiais.cabo,
    claridade,
  });
  const tom = sortear(-0.5, 0.5);
  for (let i = 0; i < pares; i++) {
    const v = misturar(nua, 0.995, i / (pares - 1));
    const { ponto, elevacao } = pontoDaLinha(linha, v);
    const meio = (v - nua) / (1 - nua);
    const tamanho =
      foliolo.comprimento *
      (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, 0.22 + meio * 0.78)) ** 0.8);
    const abertura = misturar(foliolo.abertura, 16, meio ** 1.6);
    [-1, 1].forEach((lado) => {
      m.folha({
        origem: ponto,
        azimute: azimute + lado * (abertura + sortear(-5, 5)),
        elevacao:
          elevacao * Math.cos((abertura * Math.PI) / 180) +
          foliolo.subida +
          sortear(-7, 7),
        queda: foliolo.queda * sortear(0.6, 1.4),
        giro: lado * -28,
        comprimento: tamanho * sortear(0.9, 1.08),
        largura: foliolo.largura,
        perfil: PERFIS.fita,
        dobra: 24,
        linhas: foliolo.linhas ?? 5,
        colunas: 3,
        material: materiais.folha,
        tom: tom + sortear(-0.25, 0.25),
        claridade,
      });
    });
  }
}

const COMPRIMENTO_DO_TOCO = 0.055;

const palmeiraFenix = criarEspecie({
  semente: 41,
  escala: 1.06,
  vaso: 'conico',
  materiais: [
    {
      padrao: 'fita',
      cor: '#50792a',
      detalhe: '#8f9c3c',
      brilho: 0.42,
      translucida: 0.36,
      desenho: 5,
    },
    { padrao: 'caule', cor: '#8c9c45', detalhe: '#a5a653', brilho: 0.25 },
    {
      padrao: 'toco',
      cor: '#824728',
      detalhe: '#d09a5e',
      brilho: 0.06,
      desenho: COMPRIMENTO_DO_TOCO,
    },
    { padrao: 'casca', cor: '#6b4329', detalhe: '#2f1c12', brilho: 0.04 },
  ],
  montar: (m, sortear) => {
    const altura = 0.42;
    m.tubo({
      pontos: Array.from({ length: 9 }, (_, i): Ponto => [
        0,
        misturar(-0.02, altura, i / 8),
        0,
      ]),
      raio: () => 0.066,
      lados: 14,
      material: 3,
      tom: -0.6,
      claridade: 0.4,
    });
    // Tocos das folhas cortadas, encaixados em espiral como escamas de pinha.
    const tocos = 96;
    // Sorteio à parte: mexer nas lascas não muda a copa.
    const sortearLasca = criarSorteio(23);
    for (let i = 0; i < tocos; i++) {
      const v = i / (tocos - 1);
      const azimute = i * ANGULO_AUREO + sortear(-6, 6);
      const origem = somar(
        [0, misturar(-0.02, altura - 0.02, v), 0],
        apontar(azimute, 0),
        misturar(0.06, 0.052, v) - sortear(0, 0.006),
      );
      const elevacao = misturar(20, 46, v) + sortear(-8, 8);
      const grossura = sortear(0.022, 0.029);
      const tom = sortear(-0.6, 0.6) - 0.25 * v;
      const claridade = misturar(0.95, 0.5, v);
      // Afina e vira para cima, como a base de uma folha quebrada.
      const linha = arquear(origem, azimute, elevacao, COMPRIMENTO_DO_TOCO, -42, 6);
      m.tubo({
        pontos: linha,
        raio: (t) => grossura * [1, 1.1, 0.98, 0.8, 0.6, 0.42, 0.02][Math.round(t * 6)],
        lados: 6,
        material: 2,
        tom,
        claridade,
      });
      // Lascas duras que sobram na ponta.
      for (let lasca = 0; lasca < 2; lasca++) {
        m.tubo({
          pontos: arquear(
            linha[3],
            azimute + sortearLasca(-32, 32),
            elevacao + sortearLasca(5, 45),
            sortearLasca(0.03, 0.05),
            -20,
            3,
          ),
          raio: (t) => misturar(0.0056, 0.0004, t),
          lados: 4,
          material: 3,
          tom: sortearLasca(-0.1, 0.9),
          claridade,
        });
      }
    }
    // Fiapos secos entre os tocos de cima, onde as folhas caíram há pouco.
    for (let i = 0; i < 46; i++) {
      const azimute = sortear(0, 360);
      m.folha({
        origem: somar(
          [0, altura * sortear(0.45, 1), 0],
          apontar(azimute, 0),
          sortear(0.07, 0.085),
        ),
        azimute: azimute + sortear(-50, 50),
        elevacao: sortear(20, 80),
        queda: sortear(20, 110),
        comprimento: sortear(0.04, 0.09),
        largura: 0.006,
        perfil: PERFIS.fita,
        linhas: 4,
        material: 3,
        tom: sortear(-0.2, 0.8),
        claridade: 0.6,
      });
    }
    const total = 42;
    for (let i = 0; i < total; i++) {
      const dentro = i / (total - 1);
      abrirPalma(m, {
        sortear,
        origem: [0, altura - 0.02 + 0.05 * dentro, 0],
        azimute: i * ANGULO_AUREO,
        elevacao: misturar(14, 85, dentro ** 0.85) + sortear(-5, 5),
        comprimento: misturar(0.84, 0.96, dentro) * sortear(0.9, 1.06),
        queda: misturar(76, 62, dentro) + sortear(-10, 14),
        pares: 46,
        nua: 0.1,
        foliolo: {
          comprimento: 0.25,
          largura: 0.0098,
          queda: 48,
          abertura: 54,
          subida: 8,
        },
        materiais: { folha: 0, cabo: 1 },
        claridade: misturar(0.55, 1, dentro ** 0.6),
      });
    }
  },
});

const palmeiraAreca = criarEspecie({
  semente: 43,
  vaso: 'marmorizado',
  materiais: [
    {
      padrao: 'lamina',
      cor: '#55852c',
      detalhe: '#a9b548',
      brilho: 0.42,
      translucida: 0.5,
    },
    // Folhas mais novas ou com mais sol, puxando para o amarelo.
    {
      padrao: 'lamina',
      cor: '#83a033',
      detalhe: '#c9c556',
      brilho: 0.42,
      translucida: 0.55,
    },
    {
      padrao: 'cana',
      cor: '#c39a34',
      detalhe: '#8f9f3c',
      brilho: 0.32,
      desenho: 13,
    },
    // Cabos e bainhas: lisos, sem anéis.
    { padrao: 'caule', cor: '#b9ab45', detalhe: '#86993a', brilho: 0.34 },
    { padrao: 'casca', cor: '#a07a4a', detalhe: '#5a3d22', brilho: 0.04 },
  ],
  montar: (m, sortear) => {
    const foliolo = {
      comprimento: 0.27,
      largura: 0.02,
      queda: 58,
      abertura: 54,
      subida: 16,
      linhas: 8,
    };
    const canas = 11;
    for (let c = 0; c < canas; c++) {
      const azimute = c * ANGULO_AUREO;
      const origem = somar([0, -0.01, 0], apontar(azimute, 0), 0.022 + 0.0105 * c);
      const altura = sortear(0.36, 0.74) * (1 - c * 0.025);
      const grossura = sortear(0.0105, 0.0145);
      const tom = sortear(-0.45, 0.45);
      const cana = arquear(origem, azimute, sortear(80, 88), altura, sortear(2, 9), 16);
      m.tubo({
        pontos: cana,
        // Mais grossa na terra, onde a touceira se junta.
        raio: (v) =>
          grossura * (misturar(1.05, 0.82, v) + 0.45 * Math.exp((-v * altura) / 0.03)),
        lados: 10,
        material: 2,
        tom,
      });
      // Bainha: o trecho verde e mais cheio que embrulha as folhas novas.
      const bainha = arquear(ultimo(cana), azimute, 85, 0.17, 5, 14);
      m.tubo({
        pontos: bainha,
        raio: (v) =>
          grossura *
          misturar(0.84, 1, limitar(v / 0.3) ** 0.7) *
          misturar(1.3, 0.55, v ** 1.3),
        lados: 10,
        material: 3,
        tom: tom - 0.2,
      });
      // Casca seca da folha velha, meio solta embaixo da bainha.
      m.folha({
        origem: somar(
          somar(ultimo(cana), [0, -0.03, 0]),
          apontar(azimute + 70, 0),
          grossura * 0.95,
        ),
        azimute: azimute + 70,
        elevacao: 76,
        queda: sortear(-10, 30),
        comprimento: sortear(0.07, 0.12),
        largura: grossura * 2.6,
        perfil: PERFIS.lanca,
        dobra: 24,
        linhas: 5,
        colunas: 5,
        material: 4,
        tom: sortear(-0.2, 0.5),
      });
      // Poucas por cana, para cada uma aparecer inteira.
      const folhas = c % 4 ? 2 : 3;
      for (let f = 0; f < folhas; f++) {
        const dentro = f / (folhas - 1);
        abrirPalma(m, {
          sortear,
          // Cada folha sai da bainha um pouco acima da outra.
          origem: pontoDaLinha(bainha, misturar(0.3, 0.98, dentro)).ponto,
          azimute: azimute + f * ANGULO_AUREO + sortear(-20, 20),
          elevacao: misturar(54, 84, dentro) + sortear(-5, 5),
          // A do meio é a mais nova: comprida e quase em pé.
          comprimento: sortear(0.7, 0.92) + 0.16 * dentro,
          queda: sortear(52, 90) - 16 * dentro,
          pares: 21,
          nua: sortear(0.2, 0.28),
          cabo: grossura * 0.62,
          foliolo,
          materiais: { folha: sortear(0, 1) < 0.28 ? 1 : 0, cabo: 3 },
          claridade: misturar(0.65, 1, dentro),
        });
      }
    }

    // Poucos brotos na touceira: folhas curtas e desencontradas, que saem de baixo.
    const brotos = 5;
    for (let b = 0; b < brotos; b++) {
      const azimute = (b * 360) / brotos + sortear(-30, 30);
      const origem = somar([0, -0.01, 0], apontar(azimute, 0), sortear(0.09, 0.15));
      const haste = arquear(origem, azimute, sortear(70, 86), sortear(0.05, 0.26), 8, 5);
      m.tubo({
        pontos: haste,
        raio: (v) => misturar(0.0075, 0.0055, v),
        lados: 7,
        material: 2,
        tom: sortear(0, 0.5),
      });
      // Só um deles tem duas folhas.
      for (let f = 0; f < (b ? 1 : 2); f++) {
        abrirPalma(m, {
          sortear,
          origem: ultimo(haste),
          azimute: azimute + (f ? 1 : -1) * sortear(12, 42),
          elevacao: sortear(48, 76),
          comprimento: sortear(0.26, 0.44),
          queda: sortear(50, 95),
          pares: 11,
          nua: 0.26,
          cabo: 0.0048,
          foliolo: { ...foliolo, comprimento: 0.17, largura: 0.0165 },
          materiais: { folha: sortear(0, 1) < 0.35 ? 1 : 0, cabo: 3 },
          claridade: 0.85,
        });
      }
    }
  },
});

const palmeiraRafia = criarEspecie({
  semente: 47,
  escala: 1.14,
  vaso: 'marmorizado',
  materiais: [
    {
      padrao: 'pregueada',
      cor: '#336a2d',
      detalhe: '#8aa858',
      brilho: 0.36,
      translucida: 0.38,
      desenho: 3,
    },
    { padrao: 'caule', cor: '#6d8f45', detalhe: '#8b9c55', brilho: 0.3 },
    {
      padrao: 'fibrosa',
      cor: '#8a6543',
      detalhe: '#2e1d13',
      brilho: 0.04,
      desenho: 14,
    },
    { padrao: 'casca', cor: '#8a6440', detalhe: '#3a2618', brilho: 0.03 },
  ],
  montar: (m, sortear) => {
    const abrirLeque = (
      saida: Ponto,
      azimute: number,
      elevacao: number,
      { cabo, tira, tiras }: { cabo: number; tira: number; tiras: number },
      claridade: number,
    ) => {
      const haste = arquear(saida, azimute, elevacao, cabo, sortear(4, 26), 8);
      m.tubo({
        pontos: haste,
        raio: (v) => misturar(0.0058, 0.0034, v),
        lados: 6,
        material: 1,
        claridade,
      });
      const { elevacao: noFim } = pontoDaLinha(haste, 1);
      const inclinacao = noFim + sortear(-14, 10);
      const tom = sortear(-0.35, 0.35);
      const abertura = sortear(84, 112);
      for (let t = 0; t < tiras; t++) {
        const leque = tiras > 1 ? misturar(-1, 1, t / (tiras - 1)) : 0;
        m.folha({
          ...abrirTira(azimute, inclinacao, leque * abertura + sortear(-4, 4)),
          origem: ultimo(haste),
          queda: sortear(32, 68),
          comprimento: tira * (1 - 0.26 * leque * leque) * sortear(0.92, 1.06),
          largura: tira * sortear(0.098, 0.118),
          perfil: PERFIS.tira,
          dobra: 24,
          onda: 0.06,
          linhas: 14,
          colunas: 5,
          material: 0,
          tom: tom + sortear(-0.28, 0.28),
          claridade,
        });
      }
    };

    const caules: [Ponto, number, number][] = [
      [[0.012, -0.02, -0.03], 300, 0.98],
      [[-0.055, -0.02, 0.012], 175, 0.84],
      [[0.062, -0.02, 0.026], 20, 0.76],
      [[-0.004, -0.02, 0.066], 95, 0.6],
    ];
    caules.forEach(([pe, azimute, altura]) => {
      const caule = arquear(pe, azimute, sortear(84, 88), altura, sortear(-3, 4), 84);
      const voltas = 14 * altura;
      m.tubo({
        pontos: caule,
        // Bainhas encaixadas: cada uma abre um pouco antes de a próxima começar.
        raio: (v) =>
          misturar(0.0185, 0.0135, v) *
          (0.88 + 0.3 * ((v * voltas) % 1) ** 1.6 + 0.03 * Math.sin(v * 53 + azimute)),
        lados: 12,
        material: 2,
        tom: sortear(-0.35, 0.35),
      });
      // Fiapos soltos na boca das bainhas.
      for (let i = 0; i < 90; i++) {
        const v = Math.min(0.97, (Math.floor(sortear(0, voltas)) + 0.93) / voltas);
        const volta = sortear(0, 360);
        m.folha({
          origem: somar(pontoDaLinha(caule, v).ponto, apontar(volta, 0), 0.016),
          azimute: volta + sortear(-50, 50),
          elevacao: sortear(20, 82),
          queda: sortear(-20, 90),
          comprimento: sortear(0.018, 0.052),
          largura: 0.0026,
          perfil: PERFIS.fita,
          linhas: 4,
          material: 3,
          tom: sortear(-0.3, 0.9),
          claridade: 0.8,
        });
      }
      // Pontas secas das bainhas velhas, encostadas no caule.
      for (let b = 1; b < voltas - 1; b++) {
        const volta = b * 160 + sortear(-30, 30);
        const { ponto } = pontoDaLinha(caule, (b + 0.7) / voltas);
        m.folha({
          origem: somar(ponto, apontar(volta, 0), 0.013),
          azimute: volta,
          elevacao: sortear(66, 80),
          queda: sortear(-6, 14),
          comprimento: sortear(0.05, 0.085),
          largura: 0.017,
          perfil: PERFIS.lanca,
          dobra: 40,
          linhas: 5,
          colunas: 3,
          material: 3,
          tom: sortear(-0.4, 0.5),
          claridade: 0.85,
        });
      }
      const leques = 5;
      for (let f = 0; f < leques; f++) {
        const dentro = f / (leques - 1);
        const { ponto } = pontoDaLinha(caule, misturar(0.5, 1, dentro));
        abrirLeque(
          ponto,
          azimute + f * ANGULO_AUREO + sortear(-14, 14),
          misturar(50, 84, dentro) + sortear(-7, 7),
          {
            cabo: sortear(0.18, 0.32),
            tira: sortear(0.34, 0.43),
            tiras: Math.round(sortear(5.5, 8.4)),
          },
          misturar(0.65, 1, dentro),
        );
      }
      // Um leque pequeno e novo mais embaixo, só em dois caules.
      if (altura > 0.9 || altura < 0.7) {
        abrirLeque(
          pontoDaLinha(caule, sortear(0.3, 0.46)).ponto,
          azimute + sortear(-30, 30),
          sortear(42, 58),
          { cabo: sortear(0.1, 0.16), tira: 0.22, tiras: Math.round(sortear(3, 5)) },
          0.85,
        );
      }
    });
  },
});

/**
 * Direção de uma das folhas que saem do mesmo ponto, como as varetas de um guarda-chuva. O
 * giro deixa a face da folha virada para fora, junto com o ramo.
 */
function abrirEstrela(
  azimute: number,
  elevacao: number,
  volta: number,
  abertura: number,
) {
  const eixo = apontar(azimute, elevacao);
  const paraOLado = somar(
    [0, 0, 0],
    apontar(azimute + 90, 0),
    Math.cos(emRadianos(volta)),
  );
  const emVolta = somar(
    paraOLado,
    apontar(azimute, elevacao + 90),
    Math.sin(emRadianos(volta)),
  );
  const frente = somar(
    somar([0, 0, 0], eixo, Math.cos(emRadianos(abertura))),
    emVolta,
    Math.sin(emRadianos(abertura)),
  );
  return virarFolha(frente, eixo);
}

/** Ângulos da folha que aponta para `frente` com a face virada para `face`. */
function virarFolha(frente: Ponto, face: Ponto) {
  const daFolha = {
    azimute: emGraus(Math.atan2(frente[2], frente[0])),
    elevacao: emGraus(Math.atan2(frente[1], Math.hypot(frente[0], frente[2]))),
  };
  const lado = apontar(daFolha.azimute + 90, 0);
  const cima = apontar(daFolha.azimute, daFolha.elevacao + 90);
  return {
    ...daFolha,
    giro: emGraus(Math.atan2(-projetar(face, lado), projetar(face, cima))),
  };
}

/** Uma das tiras de uma folha em leque. `volta` é o ângulo dela a partir do meio. */
function abrirTira(azimute: number, elevacao: number, volta: number) {
  const face = apontar(azimute, elevacao + 90);
  const noMeio = somar(
    [0, 0, 0],
    apontar(azimute, elevacao),
    Math.cos(emRadianos(volta)),
  );
  const noLeque = somar(noMeio, apontar(azimute + 90, 0), Math.sin(emRadianos(volta)));
  // Levemente em concha, e não chapado.
  return virarFolha(somar(noLeque, face, 0.16), face);
}

const cheflera = criarEspecie({
  semente: 53,
  vaso: 'conico',
  materiais: [
    {
      padrao: 'pele',
      pele: 'chefleraVerde',
      cor: '#d3e892',
      brilho: 0.6,
      translucida: 0.45,
    },
    { padrao: 'caule', cor: '#7f9a4a', detalhe: '#a3ab62', brilho: 0.2 },
    {
      padrao: 'tronquinho',
      cor: '#a68460',
      detalhe: '#6f5438',
      brilho: 0.08,
      desenho: 11,
    },
    {
      padrao: 'pele',
      pele: 'chefleraAmarela',
      cor: '#dfe39a',
      brilho: 0.5,
      translucida: 0.45,
    },
  ],
  montar: (m, sortear) => {
    trancarEmRoda(m, sortear, { material: 2, altura: 1.02 });
    encherCopa({
      centro: [0, 1.17, 0],
      raio: [0.33, 0.37],
      folhas: 165,
      sortear,
      colocar: (origem, azimute, elevacao, fora) => {
        const inclinacao = elevacao * 0.5 + sortear(5, 32);
        const cabo = arquear(origem, azimute, inclinacao, sortear(0.06, 0.1), 20, 4);
        m.tubo({
          pontos: cabo,
          raio: () => 0.0028,
          lados: 4,
          material: 1,
          claridade: 0.4,
        });
        const claridade = claridadeNaCopa(fora, elevacao);
        const tamanho = sortear(0.14, 0.19);
        const tom = sortear(-0.5, 0.4) + (elevacao > 20 ? 0.2 : 0);
        const dedos = 8;
        for (let d = 0; d < dedos; d++) {
          const dedo = abrirEstrela(
            azimute,
            inclinacao,
            (d * 360) / dedos + sortear(-7, 7),
            sortear(58, 80),
          );
          m.folha({
            ...dedo,
            origem: ultimo(cabo),
            queda: sortear(8, 40),
            comprimento: tamanho * sortear(0.85, 1.1),
            largura: tamanho * 0.38,
            perfil: PERFIS.colher,
            dobra: 15,
            linhas: 11,
            colunas: 3,
            // Uma ou outra folha é amarelada, como nas variegadas.
            material: sortear(0, 1) < 0.2 ? 3 : 0,
            tom: tom + sortear(-0.2, 0.2),
            claridade,
          });
        }
      },
    });
  },
});

const dracena = criarEspecie({
  semente: 59,
  escala: 1.2,
  vaso: 'conico',
  materiais: [
    {
      padrao: 'listrada',
      cor: '#3a732a',
      detalhe: '#9dba48',
      brilho: 0.55,
      translucida: 0.45,
    },
    { padrao: 'casca', cor: '#b98f60', detalhe: '#573a24', brilho: 0.05 },
  ],
  montar: (m, sortear) => {
    const folhas: Folha[] = [];
    const abrirFolha = (origem: Ponto, azimute: number, dentro: number, porte: number) =>
      folhas.push({
        origem,
        azimute,
        elevacao: misturar(30, 88, dentro ** 0.85) + sortear(-10, 10),
        // As do meio ficam em pé; as de fora arqueiam e caem.
        queda: misturar(118, 56, dentro) * sortear(0.6, 1.3),
        // Cada uma verga em um ponto diferente.
        curva: [sortear(0, 0.25), sortear(0.7, 1.15)],
        giro: sortear(-24, 24),
        torcao: sortear(-38, 38),
        comprimento: porte * sortear(0.82, 1.28),
        largura: porte * sortear(0.19, 0.235),
        perfil: PERFIS.baioneta,
        dobra: sortear(8, 24),
        onda: sortear(0.04, 0.13),
        linhas: 22,
        colunas: 7,
        material: 0,
        tom: sortear(-0.5, 0.35) + 0.25 * dentro,
        claridade: misturar(0.65, 1, dentro),
      });

    const canas: [Ponto, number, number, number][] = [
      [[-0.052, -0.02, 0.012], 180, 0.74, 0.043],
      [[0.03, -0.02, 0.048], 50, 0.42, 0.04],
      [[0.034, -0.02, -0.044], 320, 0.82, 0.041],
    ];
    const troncos: Obstaculo[] = [];
    canas.forEach(([origem, azimute, altura, raio]) => {
      const cana = arquear(origem, azimute, 89, altura, 1, 44);
      troncos.push({ pe: origem, topo: ultimo(cana), raio });
      m.tubo({
        pontos: [...cana, somar(ultimo(cana), [0, 0.002, 0])],
        // Leves saliências onde já houve folhas.
        raio: (v) =>
          v === 1
            ? 0.002
            : raio * (1 + 0.035 * Math.sin(v * 71 + azimute) * Math.sin(v * 23)),
        lados: 18,
        material: 1,
        tom: sortear(-0.2, 0.2),
      });
      const total = 22;
      for (let i = 0; i < total; i++) {
        const dentro = i / (total - 1);
        const paraOnde = azimute + i * ANGULO_AUREO;
        const origemDaFolha = somar(
          somar(ultimo(cana), [0, Math.max(-0.015, misturar(-0.07, 0.1, dentro)), 0]),
          apontar(paraOnde, 0),
          0.022 * (1 - dentro),
        );
        abrirFolha(origemDaFolha, paraOnde, dentro, 0.5);
      }
    });

    // Broto que nasce mais embaixo, de um caule só.
    const broto = arquear([-0.09, 0.2, 0.02], 165, 50, 0.07, -25, 5);
    m.tubo({ pontos: broto, raio: () => 0.013, lados: 8, material: 1 });
    for (let i = 0; i < 8; i++)
      abrirFolha(ultimo(broto), 165 + i * ANGULO_AUREO, i / 9, 0.27);

    // Folhas novas no miolo de cada copa, ainda enroladas.
    const sortearNova = criarSorteio(29);
    troncos.forEach(({ topo }) => {
      for (let i = 0; i < 2; i++) {
        folhas.push({
          origem: somar(topo, [0, 0.09, 0]),
          azimute: sortearNova(0, 360),
          elevacao: sortearNova(74, 88),
          queda: sortearNova(4, 26),
          torcao: sortearNova(-60, 60),
          comprimento: sortearNova(0.24, 0.36),
          largura: 0.05,
          perfil: PERFIS.baioneta,
          dobra: 72,
          linhas: 14,
          colunas: 7,
          material: 0,
          tom: sortearNova(0.4, 0.6),
        });
      }
    });

    const acomodar = criarAcomodacao(troncos, criarSorteio(3));
    folhas.forEach((folha) => {
      const acomodada = acomodar(folha);
      if (acomodada) m.folha(acomodada);
    });
  },
});

/** Afasta um rumo, em graus, de um obstáculo que ocupa `folga` para cada lado. */
function desviar(rumo: number, obstaculo: number, folga: number) {
  const diferenca = ((((rumo - obstaculo + 180) % 360) + 360) % 360) - 180;
  if (Math.abs(diferenca) >= folga) return rumo;
  const lado = diferenca < 0 ? -1 : 1;
  return obstaculo + lado * (folga + 0.6 * Math.abs(diferenca));
}

const iuca = criarEspecie({
  semente: 61,
  escala: 1.04,
  vaso: 'marmorizado',
  materiais: [
    {
      padrao: 'lamina',
      cor: '#4a7d33',
      detalhe: '#86a955',
      brilho: 0.42,
      translucida: 0.3,
    },
    // As folhas novas do miolo.
    {
      padrao: 'lamina',
      cor: '#79a93f',
      detalhe: '#a9c463',
      brilho: 0.5,
      translucida: 0.45,
    },
    {
      padrao: 'escamada',
      cor: '#b08058',
      detalhe: '#6a432c',
      brilho: 0.04,
      desenho: 62,
    },
  ],
  montar: (m, sortear) => {
    const troncos = [
      { pe: [0.06, -0.02, -0.03], altura: 0.8, raio: 0.056, folhas: 74, porte: 0.66 },
      { pe: [-0.125, -0.02, 0.06], altura: 0.32, raio: 0.045, folhas: 52, porte: 0.5 },
    ] satisfies { pe: Ponto; [medida: string]: number | Ponto }[];
    const [alto, baixo] = troncos;
    // Para que lado, a partir da planta baixa, fica o tronco alto.
    const vizinho = emGraus(
      Math.atan2(alto.pe[2] - baixo.pe[2], alto.pe[0] - baixo.pe[0]),
    );
    troncos.forEach((planta) => {
      const { pe, altura, raio, folhas, porte } = planta;
      // Onde a casca termina e começam as folhas, em volta de um miolo fino.
      const copa = 0.17 * porte;
      const ombro = 1 - copa / altura;
      const tronco = arquear(pe, sortear(0, 360), 88, altura, sortear(-2, 2), 40);
      m.tubo({
        pontos: tronco,
        raio: (v) =>
          raio *
          (1.06 - 0.12 * v + 0.035 * Math.sin(v * 31) + 0.025 * Math.sin(v * 73)) *
          misturar(1, 0.4, limitar((v - ombro) / (1 - ombro)) ** 0.6),
        lados: 18,
        material: 2,
        tom: sortear(-0.2, 0.2),
      });
      const topo = ultimo(tronco);
      for (let i = 0; i < folhas; i++) {
        const dentro = i / (folhas - 1);
        const livre = i * ANGULO_AUREO + sortear(-8, 8);
        const elevacao = misturar(11, 86, dentro ** 0.86) + sortear(-9, 9);
        // As da planta baixa contornam o tronco alto e, desse lado, são mais curtas. As
        // quase em pé não chegam nele.
        const azimute =
          planta === baixo && elevacao < 81 ? desviar(livre, vizinho, 58) : livre;
        const espaco = azimute === livre ? 1 : 0.74;
        m.folha({
          // Todas saem do miolo, acima da casca, uma abraçando a outra.
          origem: somar(topo, [0, misturar(-copa * 0.92, 0.05 * porte, dentro), 0]),
          azimute,
          elevacao,
          queda: sortear(-4, 9) + 6 * (1 - dentro) ** 2,
          giro: sortear(-22, 22),
          comprimento:
            espaco * porte * sortear(0.82, 1.2) * misturar(0.76, 1, dentro ** 0.6),
          largura: porte * sortear(0.1, 0.126),
          perfil: PERFIS.baioneta,
          dobra: 20,
          linhas: 12,
          colunas: 5,
          material: dentro > 0.9 ? 1 : 0,
          tom: sortear(-0.35, 0.35),
          claridade: misturar(0.6, 1, dentro ** 0.7),
        });
      }
    });
  },
});

const pataDeElefante = criarEspecie({
  semente: 67,
  vaso: 'conico',
  materiais: [
    {
      padrao: 'pele',
      pele: 'rafia',
      cor: '#e6efc6',
      brilho: 0.4,
      translucida: 0.4,
    },
    { padrao: 'casca', cor: '#a39c8e', detalhe: '#6b6459', brilho: 0.05 },
  ],
  montar: (m, sortear) => {
    const tronco = arquear([0, -0.03, 0], 40, 89, 1.08, 3, 40);
    // Base gorda e arredondada, que afina depressa até virar um tronco fino.
    const grossura = (v: number) =>
      0.03 + 0.024 * Math.exp(-v * 5) + 0.115 * Math.exp(-((v / 0.15) ** 2.8));
    m.tubo({ pontos: tronco, raio: grossura, lados: 26, material: 1 });
    const total = 190;
    for (let i = 0; i < total; i++) {
      const dentro = i / (total - 1);
      const elevacao = misturar(38, 84, dentro ** 0.7) + sortear(-9, 9);
      m.folha({
        origem: somar(ultimo(tronco), [0, misturar(-0.06, 0.09, dentro), 0]),
        azimute: i * ANGULO_AUREO + sortear(-10, 10),
        elevacao,
        // Sobem um pouco, dobram e caem quase retas, como uma cabeleira.
        queda: elevacao + sortear(68, 90),
        curva: [
          misturar(-0.12, 0.2, dentro) + sortear(-0.05, 0.05),
          misturar(0.46, 0.74, dentro) + sortear(-0.1, 0.16),
        ],
        giro: sortear(-15, 15),
        torcao: sortear(-50, 50),
        comprimento: sortear(0.72, 1.12) * misturar(0.92, 1.12, dentro),
        largura: sortear(0.017, 0.025),
        perfil: PERFIS.fita,
        dobra: 24,
        linhas: 26,
        colunas: 3,
        material: 0,
        tom: sortear(-0.5, 0.35) + 0.2 * dentro,
        claridade: misturar(0.6, 1, dentro),
      });
    }
  },
});

const hibiscoVariegata = criarEspecie({
  semente: 71,
  vaso: 'conico',
  materiais: [
    {
      padrao: 'manchada',
      cor: '#56783a',
      detalhe: '#d9dcb4',
      brilho: 0.45,
      desenho: 0.78,
      translucida: 0.5,
    },
    { padrao: 'casca', cor: '#8d7a62', detalhe: '#4b3d2e', brilho: 0.05 },
  ],
  montar: (m, sortear) => {
    trancar(m, {
      material: 1,
      de: -0.02,
      ate: 1.2,
      passo: 0.44,
      largura: 0.036,
      caules: 3,
      grossura: 0.0135,
    });
    podarEmBola(m, {
      sortear,
      comprimento: [0.07, 0.105],
      largura: 0.6,
      queda: [10, 80],
      copas: [
        { centro: [0, 1.34, 0], raio: [0.32, 0.33], folhas: 1050 },
        { centro: [0, 0.3, 0], raio: [0.27, 0.22], folhas: 620 },
      ],
    });
  },
});

const buganvilia = criarEspecie({
  semente: 73,
  escala: 1.5,
  vaso: 'marmorizado',
  materiais: [
    {
      padrao: 'pele',
      pele: 'florDaBuganvilia',
      cor: '#d07a78',
      brilho: 0.12,
      translucida: 0.6,
    },
    {
      padrao: 'pele',
      pele: 'folhaDaBuganvilia',
      cor: '#c3cba2',
      brilho: 0.3,
      translucida: 0.45,
    },
    { padrao: 'cascaReal', cor: '#5b4636', brilho: 0.04, desenho: 1 },
    {
      padrao: 'petala',
      cor: '#fbf6dc',
      detalhe: '#f3e7a4',
      brilho: 0.1,
      translucida: 0.4,
    },
  ],
  montar: (m, sortear) => {
    const enfeitar = (origem: Ponto, claridade: number) => {
      const flores = Math.round(sortear(1, 4.4));
      for (let f = 0; f < flores; f++) {
        const centro = somar(
          origem,
          apontar(sortear(0, 360), sortear(-30, 80)),
          sortear(0.015, 0.05),
        );
        const paraOnde = sortear(0, 360);
        const tom = sortear(-0.5, 0.5);
        // Cada flor são três folhas coloridas em volta de um miolo claro.
        [0, 120, 240].forEach((a) =>
          m.folha({
            origem: centro,
            azimute: paraOnde + a,
            elevacao: sortear(30, 62),
            queda: sortear(-20, 25),
            comprimento: sortear(0.042, 0.06),
            largura: 0.044,
            perfil: PERFIS.gota,
            dobra: 12,
            onda: 0.02,
            linhas: 6,
            colunas: 5,
            material: 0,
            tom,
            claridade,
          }),
        );
        m.folha({
          origem: centro,
          azimute: paraOnde,
          elevacao: 85,
          comprimento: 0.028,
          largura: 0.009,
          perfil: PERFIS.dedo,
          linhas: 2,
          material: 3,
        });
      }
      for (let i = 0; i < 6; i++) {
        const comprimento = sortear(0.045, 0.07);
        m.folha({
          origem: somar(origem, apontar(sortear(0, 360), sortear(-60, 60)), 0.03),
          azimute: sortear(0, 360),
          elevacao: sortear(-20, 50),
          queda: sortear(20, 60),
          comprimento,
          largura: comprimento * 0.6,
          perfil: PERFIS.oval,
          dobra: 18,
          linhas: 4,
          material: 1,
          tom: sortear(-0.5, 0.5),
          claridade: claridade * 0.8,
        });
      }
    };
    const ramificar = (
      origem: Ponto,
      azimute: number,
      elevacao: number,
      comprimento: number,
      grossura: number,
      nivel: number,
    ) => {
      const ramo = arquear(
        origem,
        azimute,
        elevacao,
        comprimento,
        nivel ? sortear(8, 44) : 6,
        7,
      );
      m.tubo({
        pontos: ramo,
        raio: (v) => grossura * misturar(1, 0.62, v),
        lados: 7,
        material: 2,
        claridade: 0.75,
      });
      if (nivel >= 1)
        [0.35, 0.65, 0.97].forEach((v) =>
          enfeitar(pontoDaLinha(ramo, v).ponto, misturar(0.55, 1, v)),
        );
      if (nivel === 3) return;
      const filhos = [7, 4, 3][nivel];
      for (let i = 0; i < filhos; i++) {
        const { ponto } = pontoDaLinha(ramo, misturar(0.4, 1, i / (filhos - 1)));
        const giro = nivel
          ? azimute + sortear(-65, 65)
          : i * (360 / filhos) + sortear(-18, 18);
        ramificar(
          ponto,
          giro,
          nivel ? sortear(24, 86) : i ? sortear(40, 72) : 86,
          (nivel ? comprimento : i ? 0.42 : 0.5) * sortear(0.6, 0.92),
          grossura * 0.6,
          nivel + 1,
        );
      }
    };
    ramificar([0, -0.02, 0], 30, 87, 0.16, 0.036, 0);
  },
});

/** O modelo de cada planta da loja. */
export const ESPECIES: Record<IdDaPlanta, Modelo> = {
  'lirio-da-paz': lirioDaPaz,
  'palmeira-fenix': palmeiraFenix,
  'espada-de-sao-jorge': espadaDeSaoJorge,
  'costela-de-adao': costelaDeAdao,
  buganvilia,
  'palmeira-rafia': palmeiraRafia,
  cheflera,
  dracena,
  'hibisco-variegata': hibiscoVariegata,
  'palmeira-areca': palmeiraAreca,
  'pata-de-elefante': pataDeElefante,
  iuca,
};
