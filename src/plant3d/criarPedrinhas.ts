import { PEDRINHAS } from '@/config/animacoes';
import { caminhoDaImagem } from '@/utils/imagens';
import { limitar, misturar, pousar } from '@/utils/matematica';
import DISTRIBUICAO from './posicoesDasPedrinhas.json';

const { celula, colunas, posicoes } = DISTRIBUICAO;

/** Lado do canvas, igual ao da foto do vaso. */
const LADO = 1400;
/** Raio da parte de dentro do vaso, em relação ao lado. */
const RAIO_DO_VASO = 0.314;

const RAIO_DA_SOMBRA = 0.022;
/** Para onde a sombra vai quando a pedrinha está no alto. A luz vem da esquerda. */
const DESVIO_DA_SOMBRA = { x: 0.045, y: 0.05 };
/** Tamanho no começo da queda: mais perto da câmera, ela parece maior. */
const TAMANHO_NO_ALTO = 1.9;

/** Quanto o ritmo diminui até a última pedrinha. 1 é um ritmo constante. */
const CALMA = 2.2;

/** Quando cada uma começa a cair: muitas no começo e as últimas aos poucos. */
const PARTIDAS = posicoes.map(
  (_, indice) =>
    PEDRINHAS.inicio +
    PEDRINHAS.duracao * (1 - (1 - indice / posicoes.length) ** (1 / CALMA)),
);
const FIM_DA_QUEDA = PEDRINHAS.inicio + PEDRINHAS.duracao + PEDRINHAS.queda;

async function carregarImagem(arquivo: string) {
  const imagem = new Image();
  imagem.src = caminhoDaImagem(arquivo);
  await imagem.decode();
  return imagem;
}

function criarPincel(tela: HTMLCanvasElement) {
  tela.width = LADO;
  tela.height = LADO;
  const pincel = tela.getContext('2d');
  if (!pincel) throw new Error('Canvas 2D indisponível');
  return pincel;
}

/** Mancha macia, que vira a sombra de cada pedrinha. */
function criarSombra() {
  const raio = Math.round(RAIO_DA_SOMBRA * LADO);
  const tela = document.createElement('canvas');
  tela.width = tela.height = raio * 2;
  const pincel = tela.getContext('2d');
  if (!pincel) throw new Error('Canvas 2D indisponível');
  const degrade = pincel.createRadialGradient(raio, raio, raio * 0.45, raio, raio, raio);
  degrade.addColorStop(0, 'rgb(18 8 4 / 0.75)');
  degrade.addColorStop(1, 'rgb(18 8 4 / 0)');
  pincel.fillStyle = degrade;
  pincel.fillRect(0, 0, raio * 2, raio * 2);
  return tela;
}

/** A pedrinha surge no começo da queda, em vez de aparecer de repente. */
const surgir = (altura: number) => limitar((1 - altura) * 3);

/** Executa `desenhar` sem deixar nada passar para a aba do vaso. */
function dentroDoVaso(pincel: CanvasRenderingContext2D, desenhar: () => void) {
  pincel.save();
  pincel.beginPath();
  pincel.arc(LADO / 2, LADO / 2, RAIO_DO_VASO * LADO, 0, Math.PI * 2);
  pincel.clip();
  desenhar();
  pincel.restore();
}

/**
 * Pedrinhas de argila que caem no vaso enquanto a planta cresce, das de baixo para as
 * de cima. No fim, elas dão lugar à foto pronta, que tem luz e sombras mais ricas.
 */
export function criarPedrinhas(tela: HTMLCanvasElement) {
  const pincel = criarPincel(tela);
  const pousadas = criarPincel(document.createElement('canvas'));
  const sombra = criarSombra();
  let imagens: { soltas: HTMLImageElement; prontas: HTMLImageElement } | null = null;
  let totalPousado = 0;
  let tempoAtual = 0;
  let terminou = false;
  let ativo = true;

  /** `altura` vai de 1, no alto, a 0, no lugar. */
  const desenharSombra = (
    destino: CanvasRenderingContext2D,
    indice: number,
    altura: number,
  ) => {
    const [x, y] = posicoes[indice];
    const lado = sombra.width * misturar(1, 1.5, altura);
    destino.globalAlpha = surgir(altura) * misturar(1, 0.3, altura);
    destino.drawImage(
      sombra,
      (x + 0.005 + DESVIO_DA_SOMBRA.x * altura) * LADO - lado / 2,
      (y + 0.006 + DESVIO_DA_SOMBRA.y * altura) * LADO - lado / 2,
      lado,
      lado,
    );
    destino.globalAlpha = 1;
  };

  const desenharPedrinha = (
    destino: CanvasRenderingContext2D,
    soltas: HTMLImageElement,
    indice: number,
    altura: number,
  ) => {
    const [x, y] = posicoes[indice];
    const recorte = soltas.naturalWidth / colunas;
    const lado = celula * LADO * misturar(1, TAMANHO_NO_ALTO, altura);
    destino.globalAlpha = surgir(altura);
    destino.drawImage(
      soltas,
      (indice % colunas) * recorte,
      Math.floor(indice / colunas) * recorte,
      recorte,
      recorte,
      x * LADO - lado / 2,
      y * LADO - lado / 2,
      lado,
      lado,
    );
    destino.globalAlpha = 1;
  };

  /** Quanto da queda já passou. Menos que 0 ainda não caiu; mais que 1 já pousou. */
  const quedaDe = (indice: number) => (tempoAtual - PARTIDAS[indice]) / PEDRINHAS.queda;

  const desenharPousadas = (soltas: HTMLImageElement) => {
    while (totalPousado < posicoes.length && quedaDe(totalPousado) >= 1) {
      dentroDoVaso(pousadas, () => desenharSombra(pousadas, totalPousado, 0));
      desenharPedrinha(pousadas, soltas, totalPousado, 0);
      totalPousado += 1;
    }
    pincel.drawImage(pousadas.canvas, 0, 0);
  };

  const desenharCaindo = (soltas: HTMLImageElement) => {
    const caindo: { indice: number; altura: number }[] = [];
    for (let i = totalPousado; i < posicoes.length && quedaDe(i) > 0; i++) {
      caindo.push({ indice: i, altura: 1 - pousar(quedaDe(i), 0, 1) });
    }
    dentroDoVaso(pincel, () =>
      caindo.forEach(({ indice, altura }) => desenharSombra(pincel, indice, altura)),
    );
    caindo.forEach(({ indice, altura }) =>
      desenharPedrinha(pincel, soltas, indice, altura),
    );
  };

  const pintar = () => {
    if (!imagens || terminou) return;
    const { soltas, prontas } = imagens;
    const troca = limitar((tempoAtual - FIM_DA_QUEDA) / PEDRINHAS.acabamento);

    pincel.clearRect(0, 0, LADO, LADO);
    if (troca < 1) {
      desenharPousadas(soltas);
      desenharCaindo(soltas);
    }
    pincel.globalAlpha = troca;
    pincel.drawImage(prontas, 0, 0, LADO, LADO);
    pincel.globalAlpha = 1;
    terminou = troca === 1;
  };

  const carregar = async () => {
    try {
      const [soltas, prontas] = await Promise.all([
        carregarImagem('growth/pedrinhas-soltas.webp'),
        carregarImagem('growth/pedrinhas.webp'),
      ]);
      if (!ativo) return;
      imagens = { soltas, prontas };
      pintar();
    } catch (erro) {
      // Sem as pedrinhas, o vaso continua bonito só com a terra.
      if (ativo) console.warn(erro);
    }
  };
  void carregar();

  return {
    /** Mostra as pedrinhas como elas estão em `tempo`, em segundos. */
    desenhar(tempo: number) {
      tempoAtual = tempo;
      pintar();
    },
    apagar() {
      ativo = false;
      imagens = null;
    },
  };
}
