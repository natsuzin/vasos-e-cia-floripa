import { calcularFolha, type Folha, type Ponto } from './geometria';

/** Caule em pé, visto como um cilindro. */
export interface Obstaculo {
  pe: Ponto;
  topo: Ponto;
  raio: number;
}

type Triangulo = [Ponto, Ponto, Ponto];

interface Caixa {
  minimo: Ponto;
  maximo: Ponto;
}

interface Pedaco extends Caixa {
  triangulo: Triangulo;
}

interface Ocupada extends Caixa {
  pedacos: Pedaco[];
}

const LINHAS = 9;
const COLUNAS = 3;
/** As folhas do mesmo pé se encostam na base. Só conta dali para cima. */
const PRIMEIRA_LINHA = 2;

const menos = (a: Ponto, b: Ponto): Ponto => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruzar = (a: Ponto, b: Ponto): Ponto => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vezes = (a: Ponto, b: Ponto) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Se o trecho de `a` até `b` fura o triângulo. */
function fura(a: Ponto, b: Ponto, [p, q, r]: Triangulo) {
  const direcao = menos(b, a);
  const lado1 = menos(q, p);
  const lado2 = menos(r, p);
  const normal = cruzar(direcao, lado2);
  const escala = vezes(lado1, normal);
  if (Math.abs(escala) < 1e-12) return false;
  const ate = menos(a, p);
  const u = vezes(ate, normal) / escala;
  if (u < 0 || u > 1) return false;
  const volta = cruzar(ate, lado1);
  const v = vezes(direcao, volta) / escala;
  if (v < 0 || u + v > 1) return false;
  const t = vezes(lado2, volta) / escala;
  return t >= 0 && t <= 1;
}

function encaixotar(pontos: Ponto[]): Caixa {
  const minimo: Ponto = [...pontos[0]];
  const maximo: Ponto = [...pontos[0]];
  for (const ponto of pontos) {
    for (let eixo = 0; eixo < 3; eixo++) {
      minimo[eixo] = Math.min(minimo[eixo], ponto[eixo]);
      maximo[eixo] = Math.max(maximo[eixo], ponto[eixo]);
    }
  }
  return { minimo, maximo };
}

const longe = (a: Caixa, b: Caixa) =>
  a.minimo[0] > b.maximo[0] ||
  b.minimo[0] > a.maximo[0] ||
  a.minimo[1] > b.maximo[1] ||
  b.minimo[1] > a.maximo[1] ||
  a.minimo[2] > b.maximo[2] ||
  b.minimo[2] > a.maximo[2];

function medir(folha: Folha): Ocupada {
  const { pontos } = calcularFolha({ ...folha, linhas: LINHAS, colunas: COLUNAS });
  const em = (linha: number, coluna: number) => pontos[linha * COLUNAS + coluna];
  const pedacos: Pedaco[] = [];
  const guardar = (...triangulo: Triangulo) =>
    pedacos.push({ triangulo, ...encaixotar(triangulo) });
  for (let l = PRIMEIRA_LINHA; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS - 1; c++) {
      guardar(em(l, c), em(l, c + 1), em(l + 1, c));
      guardar(em(l, c + 1), em(l + 1, c + 1), em(l + 1, c));
    }
  }
  return { pedacos, ...encaixotar(pontos.slice(PRIMEIRA_LINHA * COLUNAS)) };
}

const furaAlgumLado = ([a, b, c]: Triangulo, outro: Triangulo) =>
  fura(a, b, outro) || fura(b, c, outro) || fura(c, a, outro);

/** As caixas em volta dispensam quase todas as contas. */
const atravessa = (a: Ocupada, b: Ocupada) =>
  !longe(a, b) &&
  a.pedacos.some(
    (um) =>
      !longe(um, b) &&
      b.pedacos.some(
        (outro) =>
          !longe(um, outro) &&
          (furaAlgumLado(um.triangulo, outro.triangulo) ||
            furaAlgumLado(outro.triangulo, um.triangulo)),
      ),
  );

function entraNo({ pe, topo, raio }: Obstaculo, { pedacos }: Ocupada) {
  return pedacos.some(({ triangulo }) =>
    triangulo.some((ponto) => {
      if (ponto[1] > topo[1]) return false;
      const t = (ponto[1] - pe[1]) / (topo[1] - pe[1]);
      const x = ponto[0] - pe[0] - (topo[0] - pe[0]) * t;
      const z = ponto[2] - pe[2] - (topo[2] - pe[2]) * t;
      return Math.hypot(x, z) < raio;
    }),
  );
}

/**
 * Encontra lugar para cada folha sem que ela atravesse as outras nem os caules. A folha que
 * já cabe fica como veio. A que não cabe experimenta posições cada vez mais distantes.
 */
export function criarAcomodacao(
  obstaculos: Obstaculo[],
  sortear: (minimo: number, maximo: number) => number,
) {
  const ocupadas: Ocupada[] = [];
  const TENTATIVAS = 160;
  return (folha: Folha): Folha | null => {
    for (let i = 0; i < TENTATIVAS; i++) {
      const folga = i / TENTATIVAS;
      const nova: Folha = {
        ...folha,
        azimute: folha.azimute + sortear(-55, 55) * folga,
        elevacao: folha.elevacao + sortear(-14, 30) * folga,
        queda: (folha.queda ?? 0) * (1 + sortear(-0.45, 0.2) * folga),
        giro: (folha.giro ?? 0) * (1 - folga),
        torcao: (folha.torcao ?? 0) * (1 - folga),
        comprimento: folha.comprimento * (1 - sortear(0, 0.32) * folga),
      };
      const medida = medir(nova);
      if (obstaculos.some((obstaculo) => entraNo(obstaculo, medida))) continue;
      if (ocupadas.some((outra) => atravessa(medida, outra))) continue;
      ocupadas.push(medida);
      return nova;
    }
    return null;
  };
}
