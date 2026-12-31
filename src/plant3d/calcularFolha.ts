import { CRESCIMENTO } from '@/config/animacoes';
import { emRadianos, limitar, misturar, pousar, suavizar } from '@/utils/matematica';
import { FOLHAS, type Folha } from './folhas';

/** Centro da terra na foto do vaso, em relação ao centro da imagem. */
const CENTRO = { x: 0, y: 0.02 };

export const DURACAO_TOTAL =
  CRESCIMENTO.esperaInicial +
  (FOLHAS.length - 1) * CRESCIMENTO.intervaloEntreFolhas +
  CRESCIMENTO.duracaoDaFolha +
  CRESCIMENTO.calmaNoFinal;

/**
 * Quanto a folha desacelera antes de parar. A que para no meio da abertura não chega ao
 * pouso suave das etapas, então precisa frear mais.
 */
const FREIO = { folhaInteira: 1.5, folhaAbrindo: 3 };

/** As folhas se alternam: uma para cada lado do caule. */
const ladoDoCaule = (indice: number) => (indice % 2 ? 1 : -1);

/** Quanto a folha já cresceu, de 0 (ainda não nasceu) até o limite dela. */
function calcularCrescimento(folha: Folha, indice: number, tempo: number) {
  const nascimento =
    CRESCIMENTO.esperaInicial + indice * CRESCIMENTO.intervaloEntreFolhas;
  // As últimas folhas são as mais calmas.
  const calma = (indice / (FOLHAS.length - 1)) ** 2;
  const duracao = CRESCIMENTO.duracaoDaFolha + CRESCIMENTO.calmaNoFinal * calma;
  const limite = folha.crescimento ?? 1;
  const freio = limite < 1 ? FREIO.folhaAbrindo : FREIO.folhaInteira;
  const andamento = limitar((tempo - nascimento) / duracao);
  // Perde velocidade aos poucos, para a folha pousar em vez de parar.
  return (1 - (1 - andamento) ** freio) * limite;
}

/** Etapas do crescimento, cada uma de 0 a 1. Elas se sobrepõem. */
const calcularEtapas = (crescimento: number) => ({
  alongar: pousar(crescimento, -0.12, 0.96),
  deitar: pousar(crescimento, 0.1, 1),
  abrir: pousar(crescimento, 0.17, 1),
  surgir: suavizar(crescimento, -0.02, 0.14),
  amadurecer: suavizar(crescimento, 0.3, 1.02),
  sombrear: suavizar(crescimento, 0.55, 1),
});

type Etapas = ReturnType<typeof calcularEtapas>;

/** Balanço em graus. Cada folha tem o próprio ritmo e só se mexe depois de abrir. */
function calcularBrisa(indice: number, tempo: number, abertura: number) {
  const forca = CRESCIMENTO.brisa * abertura;
  const fase = indice * 2.1;
  return {
    vertical:
      forca * (Math.sin(tempo * 0.8 + fase) + 0.5 * Math.sin(tempo * 1.43 + fase * 1.7)),
    lateral: forca * Math.sin(tempo * 0.62 + fase * 1.3),
  };
}

type Brisa = ReturnType<typeof calcularBrisa>;

/**
 * Cada cabo sai da terra no seu próprio ponto, virado para onde a folha vai, sem cruzar
 * os outros. Os novos ficam no meio.
 */
function calcularOrigem(indice: number, azimute: number) {
  const saida = azimute + ladoDoCaule(indice) * 0.25;
  const distancia = misturar(0.031, 0.002, indice / (FOLHAS.length - 1));
  return {
    x: CENTRO.x + Math.cos(saida) * distancia,
    y: CENTRO.y + Math.sin(saida) * distancia,
    z: indice * 0.012,
  };
}

/** Cabo em arco, da `origem` no caule até o `encontro` com a folha. */
function calcularCabo(
  folha: Folha,
  indice: number,
  azimute: number,
  { alongar, deitar, surgir }: Etapas,
  brisa: Brisa,
) {
  const inicio = emRadianos(misturar(88, 72, deitar));
  const fim = emRadianos(
    misturar(84, folha.inclinacao[0] * 0.5, deitar) + brisa.vertical,
  );
  const tamanho = folha.cabo * misturar(0.02, 1, alongar);

  const abertura = fim - inicio;
  const alcance = (tamanho * (Math.sin(fim) - Math.sin(inicio))) / abertura;
  const altura = (tamanho * (Math.cos(inicio) - Math.cos(fim))) / abertura;
  const origem = calcularOrigem(indice, azimute);

  return {
    azimute,
    origem,
    encontro: {
      x: origem.x + Math.cos(azimute) * alcance,
      y: origem.y + Math.sin(azimute) * alcance,
      z: origem.z + altura,
    },
    elevacao: [inicio, fim] as const,
    tamanho,
    curva: 0.085 * Math.sin(indice * 2.7 + 0.8) * alongar,
    grossura: 0.018 * misturar(0.5, 1, alongar) * surgir * (0.6 + folha.tamanho * 0.55),
  };
}

/** A parte larga da folha, sem o cabo. */
function calcularLamina(
  folha: Folha,
  indice: number,
  azimute: number,
  { alongar, deitar, abrir, surgir }: Etapas,
  brisa: Brisa,
) {
  const [base, ponta] = folha.inclinacao;
  return {
    azimute: azimute + (1 - deitar) * 0.5 * ladoDoCaule(indice),
    elevacao: [
      emRadianos(misturar(80, base, deitar) + brisa.vertical * 1.4),
      emRadianos(misturar(66, ponta, deitar) + brisa.vertical * 2.4),
    ] as const,
    tamanho: folha.tamanho * misturar(0.16, 1, alongar) * surgir,
    abertura: abrir,
    giro: emRadianos(folha.giro * deitar + brisa.lateral * 1.8),
  };
}

/** Cor e luz. As folhas de baixo recebem menos luz, e cada uma tem um tom próprio. */
const calcularAparencia = (indice: number, { amadurecer, sombrear }: Etapas) => ({
  maturidade: amadurecer * misturar(1, 0.82, indice / FOLHAS.length),
  tom: [
    1 + 0.16 * Math.sin(indice * 2.3),
    1 + 0.07 * Math.sin(indice * 1.7),
    0.9,
  ] as const,
  claridade: misturar(0.55, 1.05, indice / (FOLHAS.length - 1)),
  sombra: 0.48 * sombrear,
});

export type FormaDaFolha = NonNullable<ReturnType<typeof calcularFolha>>;

/** Forma de uma folha em um instante. É `null` enquanto ela não nasceu. */
export function calcularFolha(folha: Folha, indice: number, tempo: number) {
  const crescimento = calcularCrescimento(folha, indice, tempo);
  if (crescimento <= 0) return null;

  const etapas = calcularEtapas(crescimento);
  const brisa = calcularBrisa(indice, tempo, etapas.abrir);
  const azimute = emRadianos(folha.direcao + brisa.lateral * 0.9);

  return {
    cabo: calcularCabo(folha, indice, azimute, etapas, brisa),
    lamina: calcularLamina(folha, indice, azimute, etapas, brisa),
    aparencia: calcularAparencia(indice, etapas),
  };
}
