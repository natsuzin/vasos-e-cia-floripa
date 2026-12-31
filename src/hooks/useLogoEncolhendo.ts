import gsap from 'gsap';
import { useEffect, type RefObject } from 'react';
import { LOGO_NA_ROLAGEM } from '@/config/animacoes';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { limitar } from '@/utils/matematica';
import { avancarMola, type Mola } from '@/utils/mola';

const desacelerar = gsap.parseEase('sine.out');

/** Espaço mínimo, em pixels, entre a logo e o título. */
const FOLGA = 4;
/** Maior intervalo entre quadros, em ms. Evita um salto quando o navegador engasga. */
const INTERVALO_MAXIMO = 50;
/** Mudança pequena demais para valer um novo desenho. */
const MUDANCA_MINIMA = 0.0002;

const INTERACOES = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;

type Medidas = ReturnType<typeof medirLogo>;

function medirLogo(imagem: HTMLElement, destino: HTMLElement) {
  const { top, left } = getComputedStyle(imagem);
  const descida = parseFloat(top);
  return {
    descida,
    recuo: parseFloat(left),
    escala: destino.offsetHeight / imagem.offsetHeight,
    subida: descida + imagem.offsetHeight - destino.offsetHeight,
    fundo: destino.getBoundingClientRect().bottom,
  };
}

function moverLogo(
  imagem: HTMLElement,
  { descida, recuo, escala }: Medidas,
  andamento: number,
) {
  gsap.set(imagem, {
    x: -recuo * andamento,
    y: -descida * andamento,
    scale: 1 + (escala - 1) * andamento,
  });
}

/** Andamento que a rolagem atual pede, de 0 (grande) a 1 (no cabeçalho). */
const andamentoDaRolagem = ({ subida }: Medidas) =>
  desacelerar(limitar(window.scrollY / (subida * LOGO_NA_ROLAGEM.percurso)));

/** Se a página correr mais que a mola, o título empurra a logo. */
function empurrarComTitulo(
  titulo: Element | null,
  { fundo, subida }: Medidas,
  andamento: number,
) {
  if (!titulo || window.scrollY <= 0 || andamento >= 1) return andamento;
  const espaco = titulo.getBoundingClientRect().top - FOLGA - fundo;
  return Math.max(andamento, limitar(1 - espaco / subida));
}

/**
 * A logo começa grande, abaixo do cabeçalho, e encolhe com a rolagem até caber no
 * `lugar` dela. Ela segue a página como se estivesse presa a uma mola: ganha e perde
 * velocidade aos poucos, mesmo quando a roda do mouse anda aos saltos.
 */
export function useLogoEncolhendo(
  lugar: RefObject<HTMLElement | null>,
  logo: RefObject<HTMLElement | null>,
) {
  const movimentoReduzido = useMovimentoReduzido();

  useEffect(() => {
    const imagem = logo.current;
    const destino = lugar.current;
    if (!imagem || !destino) return;

    const titulo = document.querySelector('main h1');
    const ouvintes = new AbortController();
    let medidas = medirLogo(imagem, destino);
    let mola: Mola | null = null;
    let desenhado: number | null = null;
    /**
     * Enquanto a pessoa não mexe na página, a logo vai direto para o lugar certo. Sem
     * isso, ao abrir ou atualizar, ela sairia do cabeçalho e cresceria até o lugar.
     */
    let mexeu = false;

    const avancar = (alvo: number, intervaloMs: number): Mola => {
      if (!mola || !mexeu || movimentoReduzido) return { posicao: alvo, velocidade: 0 };
      const passo = Math.min(intervaloMs, INTERVALO_MAXIMO) / 1000;
      return avancarMola(mola, alvo, passo, LOGO_NA_ROLAGEM.suavizacao);
    };

    const acompanhar = (_tempo: number, intervaloMs: number) => {
      const { posicao, velocidade } = avancar(andamentoDaRolagem(medidas), intervaloMs);
      const andamento = empurrarComTitulo(titulo, medidas, limitar(posicao));
      mola = { posicao: andamento, velocidade };

      if (desenhado !== null && Math.abs(andamento - desenhado) < MUDANCA_MINIMA) return;
      desenhado = andamento;
      moverLogo(imagem, medidas, andamento);
    };

    const aoMexer = () => {
      mexeu = true;
    };
    INTERACOES.forEach((tipo) =>
      window.addEventListener(tipo, aoMexer, {
        once: true,
        passive: true,
        signal: ouvintes.signal,
      }),
    );

    const observador = new ResizeObserver(() => {
      medidas = medirLogo(imagem, destino);
      desenhado = null;
    });
    observador.observe(imagem);
    observador.observe(destino);
    // A largura da página muda o recuo da logo sem mudar o tamanho dela.
    observador.observe(document.documentElement);
    gsap.ticker.add(acompanhar);

    return () => {
      ouvintes.abort();
      observador.disconnect();
      gsap.ticker.remove(acompanhar);
    };
  }, [lugar, logo, movimentoReduzido]);
}
