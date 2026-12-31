import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type RefObject } from 'react';
import { FILA_DE_AVALIACOES } from '@/config/animacoes';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** No toque, em telas baixas ou com menos movimento, a fila corre com o dedo. */
const TELAS_COM_FILA_PRESA =
  '(min-width: 761px) and (min-height: 600px) and (hover: hover) and (prefers-reduced-motion: no-preference)';

/**
 * Transforma a rolagem da página em movimento lateral da `fila`. A `secao` fica mais alta,
 * e o `palco` para na tela enquanto ela passa. Quem o segura é o CSS (`sticky`), porque
 * prender e soltar por código dá um tranco. Devolve `mostrar`, que leva a página até um
 * item da fila.
 */
export function useFilaNaRolagem(
  secao: RefObject<HTMLElement | null>,
  palco: RefObject<HTMLElement | null>,
  fila: RefObject<HTMLElement | null>,
) {
  const gatilho = useRef<ScrollTrigger | null>(null);

  useGSAP(() => {
    const telas = gsap.matchMedia();

    telas.add(TELAS_COM_FILA_PRESA, () => {
      const elemento = fila.current;
      const moldura = palco.current;
      const trilho = secao.current;
      if (!elemento || !moldura || !trilho) return;

      moldura.dataset.preso = '';
      elemento.scrollLeft = 0;
      const distancia = () => elemento.scrollWidth - moldura.clientWidth;
      const percurso = () => distancia() * FILA_DE_AVALIACOES.percurso;

      const esticarTrilho = () => {
        trilho.style.height = `${moldura.offsetHeight + percurso()}px`;
      };
      esticarTrilho();
      // Antes de cada medição, porque a altura da seção empurra o que vem abaixo.
      ScrollTrigger.addEventListener('refreshInit', esticarTrilho);

      const movimento = gsap.to(elemento, {
        x: () => -distancia(),
        ease: 'none',
        scrollTrigger: {
          trigger: trilho,
          start: () => `top bottom-=${moldura.offsetHeight}`,
          end: () => `+=${percurso()}`,
          scrub: FILA_DE_AVALIACOES.suavizacao,
          invalidateOnRefresh: true,
        },
      });
      gatilho.current = movimento.scrollTrigger ?? null;

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', esticarTrilho);
        trilho.style.removeProperty('height');
        delete moldura.dataset.preso;
        gatilho.current = null;
      };
    });
  });

  const mostrar = (item: HTMLElement) => {
    const { current: preso } = gatilho;
    const { current: elemento } = fila;
    if (!preso || !elemento) return;
    const sobra = elemento.scrollWidth - window.innerWidth;
    const centro = item.offsetLeft - (window.innerWidth - item.offsetWidth) / 2;
    const andamento = gsap.utils.clamp(0, 1, centro / sobra);
    window.scrollTo({ top: preso.start + (preso.end - preso.start) * andamento });
  };

  return { mostrar };
}
