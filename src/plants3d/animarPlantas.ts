import { DESFILE_DE_PLANTAS } from '@/config/animacoes';
import type { Planta } from '@/data/plantas';
import { lerCor } from '@/pots3d/cores';
import { animarDesfile, type OpcoesDoDesfile } from '@/show3d/animarDesfile';
import { emRadianos, limitar, misturar } from '@/utils/matematica';
import { carregarTexturas } from './carregarTexturas';
import { criarPlantas, type PlantaNaCena } from './criarPlantas';
import { ESPECIES } from './especies';
import type { ModeloPronto, PedidoDeModelo } from './modelarEmSegundoPlano';

/** Quantas plantas de cada lado do centro são montadas antes das outras. */
const VIZINHAS = 2;
const TAMANHO_NO_CENTRO = 0.92;

/** As do centro primeiro, depois as vizinhas e, por fim, as mais distantes. */
function ordenarPelaDistancia(plantas: Planta[]) {
  const lugar = (i: number) => Math.min(i, plantas.length - i);
  return plantas
    .map(({ id }, i) => ({ id, distancia: lugar(i) }))
    .sort((a, b) => a.distancia - b.distancia)
    .map(({ id }) => id);
}

function montarCena(tela: HTMLCanvasElement, plantas: Planta[], avisar: () => void) {
  const cena = criarPlantas(tela);
  const oficina = new Worker(new URL('./modelarEmSegundoPlano.ts', import.meta.url), {
    type: 'module',
  });

  const modelar = () =>
    new Promise<void>((resolver, rejeitar) => {
      const fila = ordenarPelaDistancia(plantas);
      const primeiras = new Set(fila.slice(0, 2 * VIZINHAS + 1));
      oficina.onerror = () => rejeitar(new Error('Falha ao modelar as plantas'));
      const pedir = (id: PedidoDeModelo['id']) => {
        const pedido: PedidoDeModelo = { id, comVaso: true };
        oficina.postMessage(pedido);
      };
      oficina.onmessage = ({ data }: MessageEvent<ModeloPronto>) => {
        cena.receberModelo(ESPECIES[data.id], data.geometria);
        primeiras.delete(data.id);
        if (primeiras.size === 0) resolver();
        avisar();
        // Uma de cada vez, para o aparelho não esquentar à toa.
        const proxima = fila.shift();
        if (proxima) pedir(proxima);
        else oficina.terminate();
      };
      const primeira = fila.shift();
      if (primeira) pedir(primeira);
    });

  return {
    ...cena,
    async ficarPronto() {
      const [entregarTexturas] = await Promise.all([
        carregarTexturas(),
        modelar(),
        cena.ficarPronto(),
      ]);
      entregarTexturas(cena);
    },
    apagar() {
      oficina.terminate();
      cena.apagar();
    },
  };
}

/** Desfile das plantas, montadas em 3D. */
export function animarPlantas(
  tela: HTMLCanvasElement,
  plantas: Planta[],
  opcoes: OpcoesDoDesfile,
) {
  const { giro, duracao, giroNaTroca, rapidez } = DESFILE_DE_PLANTAS;
  const fundos = plantas.map(({ fundo }) => lerCor(fundo));

  return animarDesfile<PlantaNaCena>(tela, {
    ...opcoes,
    total: plantas.length,
    distanciaMinima: 1.35,
    rapidez,
    criarCena: (avisar) => montarCena(tela, plantas, avisar),
    fundoDe: (indice) => fundos[indice],
    colocar(indice, desvio, x, tempo) {
      const modelo = ESPECIES[plantas[indice].id];
      const afastado = limitar(Math.abs(desvio));
      const ritmo = opcoes.movimentoReduzido ? 0 : (tempo * 2 * Math.PI) / duracao;
      return {
        modelo,
        x,
        z: -1.1 * Math.abs(desvio),
        tamanho: modelo.escala * misturar(TAMANHO_NO_CENTRO, 0.58, afastado),
        giro: emRadianos(giro * Math.sin(ritmo + indice) + giroNaTroca * desvio),
        distante: 0.55 * afastado + 0.45 * limitar(Math.abs(desvio) - 1),
      };
    },
  });
}
