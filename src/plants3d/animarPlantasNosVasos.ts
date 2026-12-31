import { PLANTAS_NOS_VASOS } from '@/config/animacoes';
import type { IdDaPlanta } from '@/data/cuidados';
import { vasoDaPlanta } from '@/data/vasosDasPlantas';
import { criarRepeticao } from '@/plant3d/criarRepeticao';
import type { Cor } from '@/pots3d/cores';
import { criarTinta, criarVasos, medirBoca } from '@/pots3d/criarVasos';
import { emRadianos } from '@/utils/matematica';
import { carregarTexturas } from './carregarTexturas';
import { criarPlantas } from './criarPlantas';
import { ESPECIES, RAIO_DA_TERRA } from './especies';
import { NUMEROS_POR_VERTICE, type Geometria } from './geometria';
import type { ModeloPronto, PedidoDeModelo } from './modelarEmSegundoPlano';

/** Espaço do quadro que a planta com o vaso pode ocupar, nas medidas da cena. */
const ALTURA_LIVRE = 1.7;
const MEIA_LARGURA_LIVRE = 0.95;
const TAMANHO_MAXIMO = 1.15;
/** Quanto a terra fica abaixo da boca do vaso. */
const RECUO_DA_TERRA = 0.025;
/** Só é usado em itens distantes, que aqui não existem. */
const SEM_FUNDO: Cor = [0, 0, 0];
/** Distância da tela, em relação à altura dela, em que a planta começa a ser montada. */
const ANTECEDENCIA = '120%';
/** Limite, em milissegundos, para começar o 3D se a página não ficar parada. */
const ESPERA_MAXIMA = 1000;

export interface Quadro {
  id: IdDaPlanta;
  tela: HTMLCanvasElement;
}

interface Opcoes {
  movimentoReduzido: boolean;
  /** Chamada quando o aparelho não consegue desenhar em 3D. */
  aoFalhar: () => void;
}

/** Altura e metade da largura da planta, sem contar o vaso. */
function medirPlanta({ vertices }: Geometria) {
  let altura = 0;
  let raio = 0;
  for (let i = 0; i < vertices.length; i += NUMEROS_POR_VERTICE) {
    altura = Math.max(altura, vertices[i + 1]);
    raio = Math.max(raio, Math.hypot(vertices[i], vertices[i + 2]));
  }
  return { altura, raio };
}

/**
 * Desenha cada planta, em 3D, dentro de um vaso inteiro da loja. Um canvas escondido
 * atende todos os quadros, porque os navegadores limitam quantos podem ter WebGL.
 */
export function animarPlantasNosVasos(
  quadros: Quadro[],
  { movimentoReduzido, aoFalhar }: Opcoes,
) {
  const encerramento = new AbortController();
  const { signal } = encerramento;
  const oficina = document.createElement('canvas');
  const medidas = new Map<IdDaPlanta, ReturnType<typeof medirPlanta>>();
  const visiveis = new Set<Quadro>();
  const pedidas = new Set<IdDaPlanta>();
  let cenas: { vasos: ReturnType<typeof criarVasos>; plantas: PlantasEm3D } | null = null;
  let preparando = false;
  let tempo = 0;

  const desenhar = (quadro: Quadro) => {
    const { id, tela } = quadro;
    const medida = medidas.get(id);
    const pincel = tela.getContext('2d');
    if (!cenas || !medida || !pincel || !tela.clientWidth) return;
    const { vasos, plantas } = cenas;
    plantas.ajustarTamanho(tela);

    const modelo = ESPECIES[id];
    const { forma, cor, tamanho: tamanhoDoVaso } = vasoDaPlanta(id);
    const boca = medirBoca(forma);
    // O vaso é ampliado até a boca dele caber a terra da planta.
    const doVaso = (RAIO_DA_TERRA * tamanhoDoVaso) / boca.raio;
    const alturaTotal = boca.altura * doVaso + medida.altura * modelo.escala;
    const tamanho = Math.min(
      TAMANHO_MAXIMO,
      ALTURA_LIVRE / alturaTotal,
      (MEIA_LARGURA_LIVRE * plantas.proporcao()) / (medida.raio * modelo.escala),
    );
    const { brisa, pose } = PLANTAS_NOS_VASOS;
    const giro = emRadianos(pose * Math.sin(quadros.indexOf(quadro)));
    const lugar = { x: 0, z: 0, giro, distante: 0 };

    vasos.desenhar(
      [
        {
          ...lugar,
          forma,
          tinta: criarTinta(cor),
          tamanho: tamanho * doVaso,
          balanco: 0,
        },
      ],
      SEM_FUNDO,
    );
    const y = tamanho * (boca.altura * doVaso - RECUO_DA_TERRA);
    plantas.desenharPorCima(
      { ...lugar, modelo, y, brisa, tamanho: tamanho * modelo.escala },
      SEM_FUNDO,
      tempo,
    );

    if (tela.width !== oficina.width || tela.height !== oficina.height) {
      tela.width = oficina.width;
      tela.height = oficina.height;
    }
    pincel.clearRect(0, 0, tela.width, tela.height);
    pincel.drawImage(oficina, 0, 0);
    tela.dataset.pronta = '';
  };

  const repeticao = criarRepeticao((passo) => {
    tempo += passo;
    visiveis.forEach(desenhar);
  });

  /** Só anima enquanto há alguma planta na tela. */
  const atualizar = () => {
    repeticao.parar();
    if (!cenas || visiveis.size === 0) return;
    if (movimentoReduzido) visiveis.forEach(desenhar);
    else repeticao.iniciar();
  };

  const falhar = (erro: unknown) => {
    if (signal.aborted) return;
    console.warn(erro);
    encerrar();
    aoFalhar();
  };

  const modelista = new Worker(new URL('./modelarEmSegundoPlano.ts', import.meta.url), {
    type: 'module',
  });
  modelista.onerror = () => falhar(new Error('Falha ao modelar as plantas'));

  const preparar = async () => {
    const plantas = criarPlantas(oficina);
    signal.addEventListener('abort', plantas.apagar);
    const vasos = criarVasos(oficina, () => {
      if (movimentoReduzido) atualizar();
    });
    signal.addEventListener('abort', vasos.apagar);
    const [entregarTexturas] = await Promise.all([
      carregarTexturas(),
      plantas.ficarPronto(),
      vasos.ficarPronto(),
    ]);
    if (signal.aborted) return;
    entregarTexturas(plantas);
    cenas = { vasos, plantas };
    modelista.onmessage = ({ data: { id, geometria } }: MessageEvent<ModeloPronto>) => {
      plantas.receberModelo(ESPECIES[id], geometria);
      medidas.set(id, medirPlanta(geometria));
      quadros.filter((quadro) => quadro.id === id).forEach(desenhar);
    };
    // Só agora as que se aproximaram da tela são pedidas.
    pedidas.forEach(pedir);
    atualizar();
  };

  /** Monta o 3D quando a primeira planta se aproxima e a página fica parada. */
  const comecar = () => {
    if (preparando) return;
    preparando = true;
    const agendar = window.requestIdleCallback ?? ((tarefa) => setTimeout(tarefa, 200));
    agendar(
      () => {
        if (!signal.aborted) preparar().catch(falhar);
      },
      { timeout: ESPERA_MAXIMA },
    );
  };

  const pedir = (id: IdDaPlanta) => {
    const raioDaTerra = RAIO_DA_TERRA * vasoDaPlanta(id).tamanho;
    const pedido: PedidoDeModelo = { id, comVaso: false, raioDaTerra };
    modelista.postMessage(pedido);
  };

  const quadroDe = (alvo: Element) => quadros.find(({ tela }) => tela === alvo);

  const observadorDeAproximacao = new IntersectionObserver(
    (entradas) => {
      entradas.forEach(({ target, isIntersecting }) => {
        const quadro = quadroDe(target);
        if (!quadro || !isIntersecting || pedidas.has(quadro.id)) return;
        pedidas.add(quadro.id);
        comecar();
        if (cenas) pedir(quadro.id);
      });
    },
    { rootMargin: `${ANTECEDENCIA} 0px` },
  );
  const observadorDeVisao = new IntersectionObserver((entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      const quadro = quadroDe(target);
      if (!quadro) return;
      if (isIntersecting) visiveis.add(quadro);
      else visiveis.delete(quadro);
    });
    atualizar();
  });
  const observadorDeTamanho = new ResizeObserver(() => {
    if (movimentoReduzido) atualizar();
  });

  const encerrar = () => {
    encerramento.abort();
    repeticao.parar();
    modelista.terminate();
    observadorDeAproximacao.disconnect();
    observadorDeVisao.disconnect();
    observadorDeTamanho.disconnect();
  };

  quadros.forEach(({ tela }) => {
    observadorDeAproximacao.observe(tela);
    observadorDeVisao.observe(tela);
    observadorDeTamanho.observe(tela);
  });
  oficina.addEventListener(
    'webglcontextlost',
    () => falhar(new Error('O aparelho interrompeu o desenho em 3D')),
    { signal },
  );

  return { encerrar };
}

type PlantasEm3D = ReturnType<typeof criarPlantas>;
