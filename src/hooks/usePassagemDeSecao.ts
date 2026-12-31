import gsap from 'gsap';
import { useEffect } from 'react';
import { PASSAGEM_DE_SECAO } from '@/config/animacoes';
import { useMovimentoReduzido } from './useMovimentoReduzido';

const TECLAS_DE_ROLAGEM = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '];
/** Cada parte em que a página para. */
const SECOES_DA_PAGINA = 'main > section, footer';
/** Em telas mais baixas que isso, quase nenhuma seção cabe inteira. */
const ALTURA_MINIMA = 480;
/** Diferença, em pixels, em que a seção já conta como encaixada. */
const FOLGA = 4;
/** Menos que isso é o embalo final do touchpad. */
const FORCA_DE_UM_GIRO = 40;

type Sentido = 1 | -1;

interface Medida {
  topo: number;
  base: number;
  /** Se o conteúdo, sem o respiro de baixo, aparece inteiro de uma vez. */
  cabe: boolean;
}

function medir(secao: HTMLElement, espacoVisivel: number): Medida {
  const { top, bottom } = secao.getBoundingClientRect();
  const respiro = parseFloat(getComputedStyle(secao).paddingBottom);
  const cabe = bottom - top - respiro <= espacoVisivel + FOLGA;
  return { topo: top, base: bottom, cabe };
}

/**
 * Quanto falta para chegar à próxima seção, ou 0 se ainda há o que ler nesta. `avanco` é
 * o quanto o giro atual ainda vai rolar.
 */
function descer(medidas: Medida[], cabecalho: number, tela: number, avanco = 0) {
  const indice = medidas.findIndex(({ topo }) => topo > cabecalho + FOLGA);
  if (indice < 0) return 0;
  const { topo } = medidas[indice];
  const apareceu = tela - topo + avanco >= tela * PASSAGEM_DE_SECAO.aparecer;
  return apareceu || medidas[indice - 1]?.cabe ? topo - cabecalho : 0;
}

/** Quanto falta para voltar à seção anterior, ou 0 se ainda há o que ler nesta. */
function subir(medidas: Medida[], cabecalho: number, tela: number) {
  // A que está saindo por baixo. A anterior a ela é a que está voltando.
  const indice = medidas.findIndex(({ topo }) => topo >= cabecalho - FOLGA);
  if (indice < 1 || medidas[indice].topo > tela) return 0;
  const { topo, base, cabe } = medidas[indice - 1];
  // Uma seção maior que a tela volta pelo fim, para ser lida de baixo para cima.
  return Math.min(0, cabe ? topo - cabecalho : base - tela);
}

/** Quanto falta para encaixar na tela a seção que mais aparece nela. */
function encaixar(medidas: Medida[], cabecalho: number, tela: number) {
  const visivel = ({ topo, base }: Medida) =>
    Math.min(base, tela) - Math.max(topo, cabecalho);
  const { topo, base, cabe } = medidas.reduce((maior, medida) =>
    visivel(medida) > visivel(maior) ? medida : maior,
  );
  if (cabe || topo > cabecalho) return topo - cabecalho;
  return Math.min(0, base - tela);
}

/** Onde a página deve parar, saindo de `origem`. Perto o bastante, é a própria origem. */
function calcularDestino(
  secoes: HTMLElement[],
  calcular: typeof descer,
  origem: number,
  avanco: number,
) {
  const raiz = document.documentElement;
  const cabecalho = parseFloat(getComputedStyle(raiz).scrollPaddingTop);
  const tela = window.innerHeight;
  const adiantado = origem - window.scrollY;
  const medidas = secoes
    .map((secao) => medir(secao, tela - cabecalho))
    .map(({ topo, base, cabe }) => ({
      topo: topo - adiantado,
      base: base - adiantado,
      cabe,
    }));
  const falta = calcular(medidas, cabecalho, tela, avanco);
  const destino = gsap.utils.clamp(0, raiz.scrollHeight - tela, origem + falta);
  return Math.abs(destino - origem) > FOLGA ? destino : origem;
}

/**
 * Passa a página sozinha para a seção vizinha: na hora, se a atual cabe na tela, ou quando
 * a vizinha começa a aparecer, se for maior. Se a pessoa rolar durante a passagem, navega
 * livre, e a seção se encaixa na tela quando ela parar. Cliques no menu não são afetados.
 * Só vale para o mouse, o touchpad e o teclado: com o dedo, a página rola livre.
 * `seletor` diz o que conta como seção, na ordem da página.
 */
export function usePassagemDeSecao(seletor = SECOES_DA_PAGINA) {
  const movimentoReduzido = useMovimentoReduzido();

  useEffect(() => {
    if (movimentoReduzido) return;
    const { duracao, ritmo, pausaDaRoda, limiteDaRoda, insistencia } = PASSAGEM_DE_SECAO;
    const { quaseChegando, esperaDoTeclado, esperaParaEncaixar } = PASSAGEM_DE_SECAO;
    const { ritmoEmbalado, pausaDoEmbalo } = PASSAGEM_DE_SECAO;
    const secoes = [...document.querySelectorAll<HTMLElement>(seletor)];
    const encerramento = new AbortController();
    const { signal } = encerramento;
    let movimento: gsap.core.Tween | null = null;
    let relogio = 0;
    let origem: 'roda' | 'teclado' | null = null;
    let posicaoAnterior = window.scrollY;
    let sentido: Sentido = 1;
    /** O resto do giro que causou a passagem é ignorado, para não pular duas seções. */
    let ignorandoRoda = false;
    let ultimaRoda = 0;
    /** Último giro que rolou a página, sem causar uma passagem. */
    let ultimoGiroSolto = -Infinity;
    /** A passagem começou com a página já rolando: seguir girando não a interrompe. */
    let embalada = false;
    let forcaAnterior = 0;
    let inicioDaPassagem = 0;
    let destino = window.scrollY;
    let fimDaPassagem = 0;
    /** A pessoa interrompeu a passagem: a página só volta a agir quando ela parar. */
    let livre = false;
    let inicioDoGesto = window.scrollY;

    const interromper = () => {
      movimento?.kill();
      movimento = null;
    };

    const deslizar = (ate: number) => {
      const posicao = { y: window.scrollY };
      destino = ate;
      ignorandoRoda = origem === 'roda' && !livre;
      inicioDaPassagem = performance.now();
      embalada =
        ignorandoRoda && inicioDaPassagem - ultimoGiroSolto < pausaDoEmbalo * 1000;
      livre = false;
      movimento = gsap.to(posicao, {
        y: ate,
        duration: duracao,
        ease: embalada ? ritmoEmbalado : ritmo,
        onUpdate: () => window.scrollTo({ top: posicao.y, behavior: 'instant' }),
        onComplete: () => {
          interromper();
          // O aviso deste último passo chega depois e não pode parecer uma nova rolagem.
          posicaoAnterior = window.scrollY;
          fimDaPassagem = performance.now();
        },
      });
    };

    /** Devolve se a página começou a passar. `desde` é de onde a conta parte. */
    const passar = (
      calcular = sentido === 1 ? descer : subir,
      desde = window.scrollY,
      avanco = 0,
    ) => {
      if (movimento || window.innerHeight < ALTURA_MINIMA) return false;
      const ate = calcularDestino(secoes, calcular, desde, avanco);
      if (ate === desde) return false;
      deslizar(ate);
      return true;
    };

    const aoGirarARoda = (evento: WheelEvent) => {
      const { deltaX, deltaY, ctrlKey, timeStamp } = evento;
      // Com Ctrl é zoom. De lado, é a fila de fotos ou o gesto de voltar.
      if (ctrlKey || !deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return;
      const pausa = embalada ? pausaDoEmbalo : pausaDaRoda;
      const pausou = timeStamp - ultimaRoda > pausa * 1000;
      const novoSentido: Sentido = deltaY > 0 ? 1 : -1;
      const forca = Math.abs(deltaY);
      // O embalo que sobra do giro só enfraquece. Força mantida é a pessoa girando.
      const insistiu =
        !embalada &&
        forca >= FORCA_DE_UM_GIRO &&
        forca >= forcaAnterior &&
        timeStamp - inicioDaPassagem > insistencia * 1000;
      const quisNavegar = pausou || novoSentido !== sentido || insistiu;
      ultimaRoda = timeStamp;
      forcaAnterior = forca;
      if (movimento && quisNavegar) {
        interromper();
        const falta = Math.abs(destino - window.scrollY);
        const quaseLa = falta < window.innerHeight * quaseChegando;
        const desistiu = novoSentido !== sentido;
        if (quaseLa || desistiu) {
          origem = 'roda';
          sentido = novoSentido;
          if (passar(undefined, quaseLa ? destino : undefined)) {
            evento.preventDefault();
            return;
          }
        }
        livre = true;
      }
      const esperouDemais = timeStamp - fimDaPassagem > limiteDaRoda * 1000;
      if (quisNavegar || (!movimento && esperouDemais)) ignorandoRoda = false;
      if (!movimento && !ignorandoRoda) embalada = false;
      if (movimento || ignorandoRoda) {
        evento.preventDefault();
        return;
      }
      origem = 'roda';
      sentido = novoSentido;
      if (livre) esperarParar();
      else if (passar(undefined, undefined, deltaY)) evento.preventDefault();
      else ultimoGiroSolto = timeStamp;
    };

    const esperarParar = () => {
      window.clearTimeout(relogio);
      const espera = livre ? esperaParaEncaixar : esperaDoTeclado;
      relogio = window.setTimeout(() => {
        if (!origem) return;
        const foiLonge =
          Math.abs(window.scrollY - inicioDoGesto) > window.innerHeight / 2;
        // Girou de novo no mesmo sentido, mas parou antes do destino: segue até ele.
        const faltouChegar = livre && (destino - window.scrollY) * sentido > FOLGA;
        if (faltouChegar) deslizar(destino);
        else passar(livre || foiLonge ? encaixar : undefined);
        livre = false;
        origem = null;
      }, espera * 1000);
    };

    const aoRolar = () => {
      const posicao = window.scrollY;
      if (movimento || posicao === posicaoAnterior) {
        posicaoAnterior = posicao;
        return;
      }
      if (origem !== 'roda') sentido = posicao > posicaoAnterior ? 1 : -1;
      posicaoAnterior = posicao;
      if (origem === 'roda' && !livre) passar();
      else if (origem) esperarParar();
    };

    const aoClicar = () => {
      interromper();
      livre = false;
      origem = null;
    };
    const aoTeclar = ({ key }: KeyboardEvent) => {
      interromper();
      livre = false;
      if (origem !== 'teclado') inicioDoGesto = window.scrollY;
      origem = TECLAS_DE_ROLAGEM.includes(key) ? 'teclado' : null;
    };

    window.addEventListener('wheel', aoGirarARoda, { signal, passive: false });
    window.addEventListener('scroll', aoRolar, { signal, passive: true });
    window.addEventListener('pointerdown', aoClicar, { signal });
    window.addEventListener('keydown', aoTeclar, { signal });

    return () => {
      encerramento.abort();
      window.clearTimeout(relogio);
      interromper();
    };
  }, [movimentoReduzido, seletor]);
}
