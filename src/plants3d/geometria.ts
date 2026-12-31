import { emRadianos, limitar, misturar } from '@/utils/matematica';

export type Ponto = [number, number, number];

/** Números por vértice: posição, normal, malha (2), material, tom, claridade e balanço. */
export const NUMEROS_POR_VERTICE = 12;

export interface Geometria {
  vertices: Float32Array;
  indices: Uint32Array;
}

/** O que muda na aparência de cada peça. */
interface Aparencia {
  /** Posição na lista de materiais da planta. */
  material: number;
  /** Diferença de cor entre peças iguais, de -1 a 1. */
  tom?: number;
  /** Quanta luz do ambiente chega nela. 1 é bem aberta, 0 é escondida. */
  claridade?: number;
}

export interface Folha extends Aparencia {
  origem: Ponto;
  /** Para onde ela aponta, em graus, em volta da planta. */
  azimute: number;
  /** Em graus: 90 aponta para cima, 0 para o lado e -90 para baixo. */
  elevacao: number;
  /** Quantos graus ela cai da base até a ponta. */
  queda?: number;
  /** Trecho em que ela dobra, de 0 a 1. Sem ele, a queda vai da base até a ponta. */
  curva?: [number, number];
  /** Em graus, em torno do próprio comprimento. */
  giro?: number;
  /** Giro que ela ganha até a ponta. */
  torcao?: number;
  comprimento: number;
  largura: number;
  /** Largura em cada altura da folha, de 0 a 1. */
  perfil: (v: number) => number;
  /** Quanto as metades sobem a partir da nervura, em graus. */
  dobra?: number;
  /** Ondas na borda, em relação à largura. */
  onda?: number;
  linhas?: number;
  colunas?: number;
}

/** Peça redonda, como as feitas no torno. */
export interface Torneado extends Aparencia {
  centro?: Ponto;
  /** Contorno de baixo para cima: raio e altura de cada ponto. */
  contorno: [number, number][];
  lados: number;
}

export interface Tubo extends Aparencia {
  pontos: Ponto[];
  raio: (v: number) => number;
  lados?: number;
}

export const somar = (a: Ponto, b: Ponto, escala = 1): Ponto => [
  a[0] + b[0] * escala,
  a[1] + b[1] * escala,
  a[2] + b[2] * escala,
];

const cruzar = (a: Ponto, b: Ponto): Ponto => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** Quanto de `a` aponta na direção de `b`. */
export const projetar = (a: Ponto, b: Ponto) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const normalizar = (a: Ponto): Ponto => {
  const tamanho = Math.hypot(...a) || 1;
  return [a[0] / tamanho, a[1] / tamanho, a[2] / tamanho];
};

export function apontar(azimute: number, elevacao: number): Ponto {
  const a = emRadianos(azimute);
  const e = emRadianos(elevacao);
  return [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)];
}

/** Quanto da queda já aconteceu na altura `v` da folha. */
function parteDaQueda(v: number, curva?: [number, number]) {
  if (!curva) return v ** 1.4;
  const t = limitar((v - curva[0]) / (curva[1] - curva[0]));
  return t * t * (3 - 2 * t);
}

/** Linha que sai de `origem` e vai caindo. Serve para caules, cabos e palmas. */
export function arquear(
  origem: Ponto,
  azimute: number,
  elevacao: number,
  comprimento: number,
  queda: number,
  trechos = 10,
) {
  const pontos: Ponto[] = [origem];
  for (let i = 0; i < trechos; i++) {
    const v = (i + 0.5) / trechos;
    const direcao = apontar(azimute, elevacao - queda * v ** 1.4);
    pontos.push(somar(pontos[i], direcao, comprimento / trechos));
  }
  return pontos;
}

/** Os pontos da folha, em linhas da base até a ponta, e o lugar de cada um na malha. */
export function calcularFolha({
  origem,
  azimute,
  elevacao,
  queda = 0,
  curva,
  giro = 0,
  torcao = 0,
  comprimento,
  largura,
  perfil,
  dobra = 0,
  onda = 0,
  linhas = 8,
  colunas = 3,
}: Folha) {
  const pontos: Ponto[] = [];
  const malha: [number, number][] = [];
  let centro = origem;
  const dobraEmRadianos = emRadianos(dobra);
  for (let l = 0; l <= linhas; l++) {
    const v = l / linhas;
    const frente = apontar(azimute, elevacao - queda * parteDaQueda(v, curva));
    if (l > 0) centro = somar(centro, frente, comprimento / linhas);
    const lado = apontar(azimute + 90, 0);
    const cima = cruzar(lado, frente);
    const rolagem = emRadianos(giro + torcao * v);
    const meia = 0.5 * largura * Math.max(perfil(v), 0.004);
    for (let c = 0; c < colunas; c++) {
      const u = misturar(-1, 1, c / (colunas - 1));
      const paraOLado = u * meia * Math.cos(dobraEmRadianos);
      const paraCima =
        (0.4 * Math.abs(u) + 0.6 * u * u) * meia * Math.sin(dobraEmRadianos) +
        2 * onda * meia * u * u * Math.sin(v * 17 + azimute + u * 2);
      const x = paraOLado * Math.cos(rolagem) - paraCima * Math.sin(rolagem);
      const y = paraOLado * Math.sin(rolagem) + paraCima * Math.cos(rolagem);
      pontos.push(somar(somar(centro, lado, x), cima, y));
      malha.push([u, v]);
    }
  }
  return { pontos, malha, colunas };
}

/** Junta folhas e caules em uma malha só, para a placa de vídeo desenhar de uma vez. */
export function criarModelagem() {
  const vertices: number[] = [];
  const indices: number[] = [];

  /** Liga os pontos em uma grade e calcula para onde cada um está virado. */
  const costurar = (
    pontos: Ponto[],
    malha: [number, number][],
    colunas: number,
    { material, tom = 0, claridade = 1 }: Aparencia,
    balanco: (v: number) => number,
  ) => {
    const inicio = vertices.length / NUMEROS_POR_VERTICE;
    const linhas = pontos.length / colunas;
    const em = (linha: number, coluna: number) => pontos[linha * colunas + coluna];
    for (let l = 0; l < linhas; l++) {
      for (let c = 0; c < colunas; c++) {
        const acima = em(Math.min(l + 1, linhas - 1), c);
        const abaixo = em(Math.max(l - 1, 0), c);
        const direita = em(l, Math.min(c + 1, colunas - 1));
        const esquerda = em(l, Math.max(c - 1, 0));
        const normal = normalizar(
          cruzar(somar(direita, esquerda, -1), somar(acima, abaixo, -1)),
        );
        const [u, v] = malha[l * colunas + c];
        vertices.push(...em(l, c), ...normal, u, v, material, tom, claridade, balanco(v));
        if (l === linhas - 1 || c === colunas - 1) continue;
        const a = inicio + l * colunas + c;
        const b = a + colunas;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  };

  const folha = (medidas: Folha) => {
    const { pontos, malha, colunas } = calcularFolha(medidas);
    costurar(pontos, malha, colunas, medidas, (v) => 0.3 + 0.7 * v);
  };

  const tubo = ({ pontos, raio, lados = 7, ...aparencia }: Tubo) => {
    const aneis: Ponto[] = [];
    const malha: [number, number][] = [];
    let apoio: Ponto = [1, 0, 0.01];
    let percorrido = 0;
    pontos.forEach((ponto, i) => {
      const antes = pontos[Math.max(i - 1, 0)];
      const depois = pontos[Math.min(i + 1, pontos.length - 1)];
      const eixo = normalizar(somar(depois, antes, -1));
      const lado = normalizar(cruzar(eixo, apoio));
      apoio = cruzar(lado, eixo);
      percorrido += i ? Math.hypot(...somar(ponto, antes, -1)) : 0;
      const largura = raio(i / (pontos.length - 1));
      for (let c = 0; c <= lados; c++) {
        const a = (c / lados) * 2 * Math.PI;
        const borda = somar(ponto, lado, largura * Math.cos(a));
        aneis.push(somar(borda, apoio, largura * Math.sin(a)));
        malha.push([c / lados, percorrido]);
      }
    });
    costurar(aneis, malha, lados + 1, aparencia, () => 0);
  };

  const tornear = ({ centro = [0, 0, 0], contorno, lados, ...aparencia }: Torneado) => {
    const pontos: Ponto[] = [];
    const malha: [number, number][] = [];
    contorno.forEach(([raio, altura], linha) => {
      for (let c = 0; c <= lados; c++) {
        const lugar = c / lados;
        pontos.push(somar(somar(centro, apontar(-360 * lugar, 0), raio), [0, altura, 0]));
        malha.push([lugar, linha / (contorno.length - 1)]);
      }
    });
    costurar(pontos, malha, lados + 1, aparencia, () => 0);
  };

  return {
    folha,
    tubo,
    tornear,
    terminar: (): Geometria => ({
      vertices: new Float32Array(vertices),
      indices: new Uint32Array(indices),
    }),
  };
}

export type Modelagem = ReturnType<typeof criarModelagem>;
