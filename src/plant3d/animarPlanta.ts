import { DURACAO_TOTAL } from './calcularFolha';
import { criarPlanta, type Planta } from './criarPlanta';
import { criarRepeticao } from './criarRepeticao';
import { carregarFotosDasFolhas } from './fotosDasFolhas';

interface Opcoes {
  /** Mostra a planta já adulta e parada. */
  movimentoReduzido: boolean;
  /** Recebe o andamento da cena, de 0 a 1. */
  aoAvancar: (andamento: number) => void;
  /** Chamada quando o aparelho não consegue desenhar a planta. */
  aoFalhar: () => void;
}

/** Faz a planta crescer no canvas. Devolve a função que encerra tudo. */
export function animarPlanta(
  tela: HTMLCanvasElement,
  { movimentoReduzido, aoAvancar, aoFalhar }: Opcoes,
) {
  const encerramento = new AbortController();
  const { signal } = encerramento;
  let planta: Planta | null = null;
  let visivel = false;
  let tempo = movimentoReduzido ? DURACAO_TOTAL : 0;

  const desenhar = () => {
    planta?.ajustarTamanho();
    planta?.desenhar(tempo);
    aoAvancar(Math.min(1, tempo / DURACAO_TOTAL));
  };

  const repeticao = criarRepeticao((passo) => {
    tempo += passo;
    desenhar();
  });

  /** Só anima enquanto a abertura está na tela. */
  const atualizar = () => {
    repeticao.parar();
    if (!planta || !visivel) return;
    if (movimentoReduzido) desenhar();
    else repeticao.iniciar();
  };

  const preparar = async () => {
    try {
      const fotos = await carregarFotosDasFolhas();
      if (signal.aborted) return;
      planta = criarPlanta(tela, fotos);
    } catch (erro) {
      if (signal.aborted) return;
      console.warn(erro);
      aoAvancar(1);
      aoFalhar();
    }
    atualizar();
  };

  const perderContexto = (evento: Event) => {
    evento.preventDefault();
    planta = null;
    repeticao.parar();
  };

  const observadorDeVisao = new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    atualizar();
  });
  const observadorDeTamanho = new ResizeObserver(() => {
    if (movimentoReduzido) atualizar();
  });

  void preparar();
  observadorDeVisao.observe(tela);
  observadorDeTamanho.observe(tela);
  tela.addEventListener('webglcontextlost', perderContexto, { signal });
  tela.addEventListener('webglcontextrestored', preparar, { signal });

  return () => {
    encerramento.abort();
    repeticao.parar();
    observadorDeVisao.disconnect();
    observadorDeTamanho.disconnect();
    planta?.apagar();
  };
}
