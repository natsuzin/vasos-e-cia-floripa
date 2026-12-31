import { useRef } from 'react';
import { Desfile } from '@/components/Desfile';
import { SECOES } from '@/config/navegacao';
import { PLANTAS } from '@/data/plantas';
import { useDesfile3D } from '@/hooks/useDesfile3D';
import { animarPlantas } from '@/plants3d/animarPlantas';
import type { OpcoesDoDesfile } from '@/show3d/animarDesfile';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './Vitrine.module.css';

const animar = (canvas: HTMLCanvasElement, opcoes: OpcoesDoDesfile) =>
  animarPlantas(canvas, PLANTAS, opcoes);

export function Vitrine() {
  const painel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { indice, semSuporte, irPara, passar, aoArrastar } = useDesfile3D({
    painel,
    canvas,
    total: PLANTAS.length,
    animar,
  });
  const { id, fundo } = PLANTAS[indice];

  return (
    <Desfile
      id={SECOES.vitrine}
      titulo="As nossas plantas"
      introducao="Temos opções para ambientes internos e externos. Passe para o lado e conheça cada uma."
      itens={PLANTAS}
      indice={indice}
      irPara={irPara}
      passar={passar}
      rotulos={{
        anterior: 'Planta anterior',
        proximo: 'Próxima planta',
        opcoes: 'Plantas',
      }}
      painel={painel}
      fundo={semSuporte ? fundo : undefined}
    >
      {semSuporte ? (
        <img
          className={estilos.foto}
          key={id}
          src={caminhoDaImagem(`bare-plants/${id}.webp`)}
          alt=""
        />
      ) : (
        <canvas
          className={estilos.canvas}
          ref={canvas}
          aria-hidden="true"
          {...aoArrastar}
        />
      )}
    </Desfile>
  );
}
