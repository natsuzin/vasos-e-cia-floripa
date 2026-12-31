import { DESFILE_DE_VASOS } from '@/config/animacoes';
import type { CorDeVaso, Vaso } from '@/data/vasos';
import { animarDesfile, aproximar, type OpcoesDoDesfile } from '@/show3d/animarDesfile';
import { emRadianos, limitar, misturar } from '@/utils/matematica';
import { lerCor, misturarCores, type Cor } from './cores';
import { criarTinta, criarVasos, type Tinta, type VasoNaCena } from './criarVasos';

interface Pintura {
  tinta: Tinta;
  fundo: Cor;
}

const criarPintura = (cor: CorDeVaso): Pintura => ({
  tinta: criarTinta(cor),
  fundo: lerCor(cor.fundo),
});

const misturarPinturas = (a: Pintura, b: Pintura, t: number): Pintura => ({
  tinta: {
    cor: misturarCores(a.tinta.cor, b.tinta.cor, t),
    detalhe: misturarCores(a.tinta.detalhe, b.tinta.detalhe, t),
    granito: misturar(a.tinta.granito, b.tinta.granito, t),
    marmore: misturar(a.tinta.marmore, b.tinta.marmore, t),
  },
  fundo: misturarCores(a.fundo, b.fundo, t),
});

/** Desfile dos vasos. A cor de cada um pode mudar com `pintar`. */
export function animarVasos(
  tela: HTMLCanvasElement,
  vasos: Vaso[],
  opcoes: OpcoesDoDesfile,
) {
  const { movimentoReduzido } = opcoes;
  const { balanco, giro, duracao, giroNaTroca, rapidez, rapidezDaCor } = DESFILE_DE_VASOS;
  const pinturas = vasos.map(({ cores }) => criarPintura(cores[0]));
  const pinturasDesejadas = [...pinturas];

  const desfile = animarDesfile<VasoNaCena>(tela, {
    ...opcoes,
    total: vasos.length,
    distanciaMinima: 1.3,
    rapidez,
    criarCena: (avisar) => criarVasos(tela, avisar),
    fundoDe: (indice) => pinturas[indice].fundo,
    colocar(indice, desvio, x, tempo) {
      const afastado = limitar(Math.abs(desvio));
      const ritmo = movimentoReduzido ? 0 : (tempo * 2 * Math.PI) / duracao + indice;
      return {
        forma: vasos[indice].forma,
        tinta: pinturas[indice].tinta,
        x,
        z: -0.9 * Math.abs(desvio),
        tamanho: misturar(1, 0.64, afastado),
        giro: emRadianos(giro * Math.sin(ritmo) + giroNaTroca * desvio),
        balanco: emRadianos(balanco * Math.sin(ritmo * 0.7)),
        distante: 0.5 * afastado + 0.5 * limitar(Math.abs(desvio) - 1),
      };
    },
    aoAvancar(passo) {
      const parte = movimentoReduzido ? 1 : aproximar(rapidezDaCor, passo);
      pinturas.forEach((pintura, i) => {
        pinturas[i] = misturarPinturas(pintura, pinturasDesejadas[i], parte);
      });
    },
  });

  return {
    ...desfile,
    pintar(indice: number, cor: CorDeVaso) {
      pinturasDesejadas[indice] = criarPintura(cor);
      desfile.atualizarSeParado();
    },
  };
}
