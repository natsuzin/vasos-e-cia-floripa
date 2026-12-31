import gsap from 'gsap';
import { useEffect, useRef, type CSSProperties } from 'react';
import { INDICE_DE_PLANTAS } from '@/config/animacoes';
import { PLANTAS } from '@/data/plantas';
import { useItemNaTela } from '@/hooks/useItemNaTela';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import estilos from './IndiceDePlantas.module.css';

const IDS = PLANTAS.map(({ id }) => id);

/** Medidas da linha, em rem. A altura conta em itens. */
const LARGURA = 3;
const CURVA = 1.1;
/** Quantos nomes a linha acompanha até voltar para o mesmo lado. */
const ITENS_POR_ONDA = 7.5;
const TRECHOS = 96;

/** Onde a linha passa em cada altura. A segunda onda tira a regularidade da primeira. */
function ladoDaLinha(altura: number) {
  const fase = (altura / ITENS_POR_ONDA) * 2 * Math.PI;
  return LARGURA / 2 + CURVA * (0.8 * Math.sin(fase) + 0.2 * Math.sin(1.7 * fase + 1));
}

const DESENHO = Array.from({ length: TRECHOS + 1 }, (_, i) => {
  const altura = (i / TRECHOS) * PLANTAS.length;
  return `${i ? 'L' : 'M'}${ladoDaLinha(altura).toFixed(3)} ${altura.toFixed(3)}`;
}).join('');

/** Medidas do CSS com o ponto em certa altura. O lado vem da curva: ele nunca sai dela. */
const medir = (altura: number) => ({
  '--andamento': `${altura / PLANTAS.length}`,
  '--lado-do-ponto': `${ladoDaLinha(altura)}rem`,
});

const NO_COMECO = {
  '--largura-da-linha': `${LARGURA}rem`,
  ...medir(0.5),
} as CSSProperties;

function Linha({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${LARGURA} ${PLANTAS.length}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={DESENHO} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Nomes das plantas ao longo de uma linha curva, sempre à vista. Um ponto anda por ela
 * até a planta que está na tela. Em telas estreitas os nomes ficam lado a lado, presos
 * embaixo do cabeçalho.
 */
export function IndiceDePlantas() {
  const atual = useItemNaTela(IDS);
  const movimentoReduzido = useMovimentoReduzido();
  const trilha = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const ponto = useRef({ altura: 0.5 });

  useEffect(() => {
    // Se a planta muda no caminho, o ponto segue de onde está.
    const movimento = gsap.to(ponto.current, {
      altura: atual + 0.5,
      duration: movimentoReduzido ? 0 : INDICE_DE_PLANTAS.duracao,
      ease: INDICE_DE_PLANTAS.ritmo,
      onUpdate: () => {
        Object.entries(medir(ponto.current.altura)).forEach(([nome, valor]) =>
          trilha.current?.style.setProperty(nome, valor),
        );
      },
    });
    return () => {
      movimento.kill();
    };
  }, [atual, movimentoReduzido]);

  // Lado a lado, nem todos os nomes cabem: o atual vai para o meio.
  useEffect(() => {
    const fila = lista.current;
    const item = fila?.children[atual];
    if (!fila || !(item instanceof HTMLElement)) return;
    fila.scrollTo({ left: item.offsetLeft - (fila.clientWidth - item.offsetWidth) / 2 });
  }, [atual]);

  return (
    <nav className={estilos.indice} aria-label="Plantas">
      <div className={estilos.trilha} ref={trilha} style={NO_COMECO}>
        <Linha className={estilos.linha} />
        <Linha className={estilos.percorrida} />
        <span className={estilos.ponto} />
        <ul ref={lista}>
          {PLANTAS.map(({ id, nome }, i) => (
            <li
              key={id}
              style={{ '--lado': `${ladoDaLinha(i + 0.5)}rem` } as CSSProperties}
            >
              <a href={`#${id}`} aria-current={i === atual ? 'true' : undefined}>
                {nome}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
