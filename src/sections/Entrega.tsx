import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, useState } from 'react';
import { Caminhonete } from '@/components/Caminhonete';
import { PASSEIO_DA_ENTREGA } from '@/config/animacoes';
import { SECOES } from '@/config/navegacao';
import { CIDADES_ATENDIDAS } from '@/data/cidades';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { juntarClasses } from '@/utils/classes';
import estilos from './Entrega.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Raio do pneu em relação à altura do desenho da caminhonete. */
const RAIO_DO_PNEU = 91 / 760;

/** Paradas por onde ela já passou, dado o andamento (0 a 1). Ficam no meio das cidades. */
const contarCidadesAlcancadas = (andamento: number) =>
  Math.round(andamento * CIDADES_ATENDIDAS.length);

export function Entrega() {
  const secao = useRef<HTMLElement>(null);
  const estrada = useRef<HTMLDivElement>(null);
  const caminhonete = useRef<HTMLDivElement>(null);
  const percorrida = useRef<HTMLDivElement>(null);
  const [cidadesAlcancadas, setCidadesAlcancadas] = useState(0);
  const movimentoReduzido = useMovimentoReduzido();

  useGSAP(
    () => {
      const veiculo = caminhonete.current;
      const pista = estrada.current;
      if (movimentoReduzido || !veiculo || !pista) return;

      const percurso = () => pista.clientWidth - veiculo.offsetWidth;
      const giroDasRodas = () => {
        const raio = veiculo.offsetHeight * RAIO_DO_PNEU;
        return (percurso() / raio) * (180 / Math.PI);
      };

      const acenderCidades = () => {
        const andamento = Number(gsap.getProperty(veiculo, 'x')) / percurso();
        setCidadesAlcancadas(contarCidadesAlcancadas(andamento));
      };
      const { inicio, folgaDaVolta, duracao, ritmo } = PASSEIO_DA_ENTREGA;
      const alturaDoCabecalho = () =>
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);

      const passeio = gsap
        .timeline({
          paused: true,
          defaults: { ease: 'none', duration: 1 },
          onUpdate: acenderCidades,
        })
        .fromTo(veiculo, { x: 0 }, { x: percurso }, 0)
        // A ponta da linha fica sempre embaixo da caminhonete: sai da traseira e chega à frente.
        .fromTo(percorrida.current, { scaleX: 0 }, { scaleX: 1 }, 0)
        .fromTo(
          '[data-roda]',
          { rotation: 0, transformOrigin: '50% 50%' },
          { rotation: giroDasRodas },
          0,
        );

      // Um movimento novo a cada sentido: tocar ao contrário inverteria também a freada.
      let destino = 0;
      const levarAte = (andamento: 0 | 1) => {
        if (andamento === destino) return;
        destino = andamento;
        gsap.to(passeio, {
          progress: andamento,
          duration: duracao,
          ease: ritmo,
          overwrite: true,
        });
      };

      ScrollTrigger.create({
        trigger: secao.current,
        start: inicio,
        onEnter: () => levarAte(1),
        onLeaveBack: () => levarAte(0),
        // Com outra largura de tela, o percurso é outro.
        onRefresh: () => {
          const andamento = passeio.progress();
          passeio.progress(0).invalidate().progress(andamento);
          acenderCidades();
        },
      });
      ScrollTrigger.create({
        trigger: secao.current,
        start: () => `top ${alturaDoCabecalho() + folgaDaVolta}px`,
        onLeaveBack: () => levarAte(0),
      });
    },
    { scope: secao, dependencies: [movimentoReduzido], revertOnUpdate: true },
  );

  return (
    <section className={estilos.secao} id={SECOES.entrega} ref={secao}>
      <div className={estilos.introducao} data-surgir>
        <h2>Entrega grátis em toda a Grande Floripa</h2>
        <p>
          Sem valor de frete. Você recebe suas plantas e vasos no seu endereço, com toda a
          comodidade.
        </p>
      </div>

      <div className={estilos.estrada} ref={estrada}>
        <Caminhonete ref={caminhonete} className={estilos.caminhonete} />
      </div>
      <div className={estilos.linha}>
        <div className={estilos.percorrida} ref={percorrida} />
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

      <p className={estilos.outrasCidades}>
        <strong>Mora em outra cidade?</strong> Consulte a disponibilidade e negocie a
        entrega com a gente.
      </p>
    </section>
  );
}
