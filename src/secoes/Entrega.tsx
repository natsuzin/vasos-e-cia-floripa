import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, useState } from 'react';
import { PASSEIO_DA_ENTREGA } from '@/configuracao/animacoes';
import { SECOES } from '@/configuracao/navegacao';
import { CIDADES_ATENDIDAS } from '@/dados/cidades';
import { useMovimentoReduzido } from '@/ganchos/useMovimentoReduzido';
import { juntarClasses } from '@/utilitarios/classes';
import { caminhoDaImagem } from '@/utilitarios/imagens';
import estilos from './Entrega.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Quantas cidades já foram alcançadas, dado o andamento do passeio (0 a 1). */
const contarCidadesAlcancadas = (andamento: number) =>
  Math.ceil(andamento * CIDADES_ATENDIDAS.length);

export function Entrega() {
  const secao = useRef<HTMLElement>(null);
  const vasos = useRef<HTMLImageElement>(null);
  const [cidadesAlcancadas, setCidadesAlcancadas] = useState(0);
  const movimentoReduzido = useMovimentoReduzido();

  useGSAP(
    () => {
      if (movimentoReduzido) return;

      gsap.fromTo(
        vasos.current,
        { left: '0%', xPercent: 0 },
        {
          left: '100%',
          xPercent: -100,
          ease: 'none',
          scrollTrigger: {
            trigger: secao.current,
            start: PASSEIO_DA_ENTREGA.inicio,
            end: PASSEIO_DA_ENTREGA.fim,
            scrub: PASSEIO_DA_ENTREGA.suavizacao,
            onUpdate: ({ progress }) =>
              setCidadesAlcancadas(contarCidadesAlcancadas(progress)),
          },
        },
      );
    },
    { scope: secao, dependencies: [movimentoReduzido], revertOnUpdate: true },
  );

  return (
    <section className={estilos.secao} id={SECOES.entrega} ref={secao}>
      <div className={estilos.introducao}>
        <h2>Entrega grátis em toda a Grande Florianópolis</h2>
        <p>
          Sem valor de frete. Você recebe suas plantas e vasos em casa, com toda a
          comodidade.
        </p>
      </div>

      <div className={estilos.caminho}>
        <img
          ref={vasos}
          className={estilos.vasos}
          src={caminhoDaImagem('plantas/grupo-frente.webp')}
          alt=""
        />
      </div>

      <ul className={estilos.cidades}>
        {CIDADES_ATENDIDAS.map((cidade, indice) => (
          <li
            key={cidade}
            className={juntarClasses(
              (movimentoReduzido || indice < cidadesAlcancadas) && estilos.alcancada,
            )}
          >
            {cidade}
          </li>
        ))}
      </ul>
    </section>
  );
}
