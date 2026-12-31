import { criarRepeticao } from '@/plant3d/criarRepeticao';
import { emCss, misturarCores, type Cor } from '@/pots3d/cores';

/** Itens desenhados de cada lado do principal. */
const VIZINHOS = 2;
/** Metade da largura da cena quando ela é quadrada. */
const MEIA_LARGURA = 1.05;

/** O canvas pronto para desenhar os itens do desfile. */
export interface Cena<Item> {
  /** Largura dividida pela altura. */
  proporcao: () => number;
  ajustarTamanho: () => void;
  desenhar: (itens: Item[], fundo: Cor, tempo: number) => void;
  /** Termina quando já dá para desenhar sem travar a página. */
  ficarPronto: () => Promise<unknown>;
  apagar: () => void;
}

export interface OpcoesDoDesfile {
  /** Os itens trocam de lugar na hora e não balançam. */
  movimentoReduzido: boolean;
  /** Recebe a cor do fundo sempre que ela muda. */
  aoMudarFundo: (cor: string) => void;
  /** Chamada quando o aparelho não consegue desenhar em 3D. */
  aoFalhar: () => void;
}

interface Desfile<Item> extends OpcoesDoDesfile {
  total: number;
  distanciaMinima: number;
  /** Rapidez com que o próximo chega ao centro. */
  rapidez: number;
  /** `avisar` pede um desenho novo, para quando algo termina de carregar. */
  criarCena: (avisar: () => void) => Cena<Item>;
  fundoDe: (indice: number) => Cor;
  /** `desvio` é a distância até o centro, contada em itens, e `x` é o lado, na cena. */
  colocar: (indice: number, desvio: number, x: number, tempo: number) => Item;
  /** Chamada a cada quadro com a parte do caminho feita em `passo` segundos. */
  aoAvancar?: (passo: number) => void;
}

/** Parte do caminho percorrida em `passo` segundos, freando perto do destino. */
export const aproximar = (rapidez: number, passo: number) =>
  1 - Math.exp(-rapidez * passo);

/** Faz os itens desfilarem no canvas, em roda: depois do último vem o primeiro. */
export function animarDesfile<Item>(tela: HTMLCanvasElement, desfile: Desfile<Item>) {
  const { total, distanciaMinima, rapidez, movimentoReduzido } = desfile;
  const encerramento = new AbortController();
  const { signal } = encerramento;
  let cena: Cena<Item> | null = null;
  let visivel = false;
  let preparando = false;
  let fundoAtual = '';
  let tempo = 0;
  /** Item que está no centro. Entre dois itens, o número é quebrado. */
  let posicao = 0;
  let destino = 0;

  const emVolta = (indice: number) => ((indice % total) + total) % total;

  const distanciaEntreItens = () =>
    Math.max(distanciaMinima, MEIA_LARGURA * (cena?.proporcao() ?? 1) * 0.5);

  const desenhar = () => {
    if (!cena) return;
    const antes = Math.floor(posicao);
    const fundo = misturarCores(
      desfile.fundoDe(emVolta(antes)),
      desfile.fundoDe(emVolta(antes + 1)),
      posicao - antes,
    );
    const centro = Math.round(posicao);
    // Os de trás primeiro e o do centro por último.
    const itens = Array.from(
      { length: 2 * VIZINHOS + 1 },
      (_, i) => centro + i - VIZINHOS,
    )
      .map((lugar) => ({ lugar, desvio: lugar - posicao }))
      .sort((a, b) => Math.abs(b.desvio) - Math.abs(a.desvio))
      .map(({ lugar, desvio }) =>
        desfile.colocar(emVolta(lugar), desvio, desvio * distanciaEntreItens(), tempo),
      );
    cena.ajustarTamanho();
    cena.desenhar(itens, fundo, tempo);
    const cor = emCss(fundo);
    if (cor !== fundoAtual) desfile.aoMudarFundo(cor);
    fundoAtual = cor;
  };

  const avancar = (passo: number) => {
    tempo += passo;
    posicao += (destino - posicao) * (movimentoReduzido ? 1 : aproximar(rapidez, passo));
    desfile.aoAvancar?.(passo);
    desenhar();
  };

  const repeticao = criarRepeticao(avancar);
  let quadroUnico = 0;

  /** Só anima enquanto o desfile está na tela. */
  const atualizar = () => {
    repeticao.parar();
    cancelAnimationFrame(quadroUnico);
    if (!cena || !visivel) return;
    if (movimentoReduzido) quadroUnico = requestAnimationFrame(() => avancar(0));
    else repeticao.iniciar();
  };

  const atualizarSeParado = () => {
    if (movimentoReduzido) atualizar();
  };

  const preparar = async () => {
    if (preparando || signal.aborted) return;
    preparando = true;
    try {
      const nova = desfile.criarCena(atualizarSeParado);
      signal.addEventListener('abort', nova.apagar);
      await nova.ficarPronto();
      if (signal.aborted) return;
      cena = nova;
      // O primeiro desenho é o mais demorado: fica feito antes de a pessoa chegar.
      desenhar();
    } catch (erro) {
      if (signal.aborted) return;
      console.warn(erro);
      desfile.aoFalhar();
    }
    atualizar();
  };

  /** Adianta a montagem assim que a página termina de abrir e fica parada. */
  const adiantar = () => {
    const agendar = window.requestIdleCallback ?? ((tarefa) => setTimeout(tarefa, 1000));
    agendar(() => void preparar(), { timeout: 3000 });
  };

  const observadorDeVisao = new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel && !cena) void preparar();
    else atualizar();
  });
  const observadorDeTamanho = new ResizeObserver(atualizarSeParado);
  observadorDeVisao.observe(tela);
  if (document.readyState === 'complete') adiantar();
  else window.addEventListener('load', adiantar, { once: true, signal });
  observadorDeTamanho.observe(tela);
  tela.addEventListener(
    'webglcontextlost',
    (evento) => {
      evento.preventDefault();
      cena = null;
      preparando = false;
      repeticao.parar();
    },
    { signal },
  );
  tela.addEventListener('webglcontextrestored', () => void preparar(), { signal });

  return {
    atualizarSeParado,
    /** Leva o item ao centro pelo caminho mais curto. */
    irPara(indice: number) {
      const falta = emVolta(indice - Math.round(destino));
      destino = Math.round(destino) + (falta > total / 2 ? falta - total : falta);
      atualizarSeParado();
    },
    /** Acompanha o dedo ou o mouse. `pixels` é quanto ele andou desde a última vez. */
    arrastar(pixels: number) {
      const larguraDaCena = 2 * MEIA_LARGURA * (cena?.proporcao() ?? 1);
      destino -= (pixels / tela.clientWidth) * (larguraDaCena / distanciaEntreItens());
      atualizarSeParado();
    },
    /** Encaixa no item mais próximo e devolve qual é. `impulso` conta em itens. */
    soltar(impulso: number) {
      destino = Math.round(destino + impulso);
      atualizarSeParado();
      return emVolta(destino);
    },
    encerrar() {
      encerramento.abort();
      repeticao.parar();
      cancelAnimationFrame(quadroUnico);
      observadorDeVisao.disconnect();
      observadorDeTamanho.disconnect();
    },
  };
}

export type DesfileEm3D = ReturnType<typeof animarDesfile>;
