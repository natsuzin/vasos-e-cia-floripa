import type { Tamanho } from '@/data/tamanhos';
import type { FormaDoVaso, PinturaDoVaso } from '@/data/vasos';
import { emRadianos } from '@/utils/matematica';
import type { Cor } from './cores';
import { criarTinta, criarVasos, medirBoca } from './criarVasos';

/** Altura do vaso na cena. O resto do quadro é a folga para a boca e a sombra. */
const ALTURA_NO_QUADRO = 1.58;
/** Quanto cada vaso vira em relação ao anterior, para as manchas não se repetirem. */
const VOLTA_ENTRE_VASOS = 75;
/** Os pés da jardineira são finos perto do comprimento dela. */
const GROSSURA_DOS_PES_DA_JARDINEIRA = 0.65;
/** Só é usado em itens distantes, que aqui não existem. */
const SEM_FUNDO: Cor = [0, 0, 0];

export interface Retrato {
  forma: FormaDoVaso;
  pintura: PinturaDoVaso;
}

/** O formato do modelo, esticado até ficar com a altura e a boca pedidas. */
export function ajustarAsMedidas(
  forma: FormaDoVaso,
  { altura, boca, comprimento }: Tamanho,
): FormaDoVaso {
  const centimetro = (2 * forma.raios[3]) / boca;
  const vaoDosPes = medirBoca(forma).altura - forma.altura;
  return {
    ...forma,
    altura: altura * centimetro - vaoDosPes,
    grossuraDosPes: comprimento ? GROSSURA_DOS_PES_DA_JARDINEIRA : 1,
  };
}

/**
 * Desenha cada vaso uma vez, parado, e de novo só se o quadro mudar de tamanho. Um canvas
 * escondido atende todos, porque os navegadores limitam quantos podem ter WebGL.
 */
export function retratarVasos(
  retratos: Map<HTMLCanvasElement, Retrato>,
  aoFalhar: () => void,
) {
  const encerramento = new AbortController();
  const { signal } = encerramento;
  const oficina = document.createElement('canvas');
  const telas = [...retratos.keys()];
  const fila = new Set<HTMLCanvasElement>();
  let vasos: ReturnType<typeof criarVasos> | null = null;
  let quadro = 0;

  const desenhar = (tela: HTMLCanvasElement) => {
    const retrato = retratos.get(tela);
    const pincel = tela.getContext('2d');
    if (!vasos || !retrato || !pincel || !tela.clientWidth) return;
    const { forma, pintura } = retrato;
    const volta = forma.comPes ? 0 : VOLTA_ENTRE_VASOS * telas.indexOf(tela);
    vasos.ajustarTamanho(tela);
    vasos.desenhar(
      [
        {
          forma,
          tinta: criarTinta(pintura),
          x: 0,
          z: 0,
          tamanho: ALTURA_NO_QUADRO / medirBoca(forma).altura,
          giro: emRadianos(volta),
          balanco: 0,
          distante: 0,
        },
      ],
      SEM_FUNDO,
    );
    tela.width = oficina.width;
    tela.height = oficina.height;
    pincel.drawImage(oficina, 0, 0);
    tela.dataset.pronta = '';
  };

  /** Um vaso por quadro de animação, para não travar a página. */
  const desenharOProximo = () => {
    const [tela] = fila;
    quadro = 0;
    if (!tela) return;
    fila.delete(tela);
    desenhar(tela);
    quadro = requestAnimationFrame(desenharOProximo);
  };
  const pedir = (pedidas: HTMLCanvasElement[]) => {
    if (!vasos) return;
    pedidas.forEach((tela) => fila.add(tela));
    if (!quadro) quadro = requestAnimationFrame(desenharOProximo);
  };

  const observador = new ResizeObserver((entradas) =>
    pedir(entradas.map(({ target }) => target as HTMLCanvasElement)),
  );

  const preparar = async () => {
    const cena = criarVasos(oficina, () => pedir(telas));
    signal.addEventListener('abort', cena.apagar);
    await cena.ficarPronto();
    if (signal.aborted) return;
    vasos = cena;
    telas.forEach((tela) => observador.observe(tela));
  };

  const encerrar = () => {
    encerramento.abort();
    observador.disconnect();
    cancelAnimationFrame(quadro);
  };

  preparar().catch((erro: unknown) => {
    if (signal.aborted) return;
    console.warn(erro);
    encerrar();
    aoFalhar();
  });

  return encerrar;
}
