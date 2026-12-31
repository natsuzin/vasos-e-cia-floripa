import { useRef, type CSSProperties } from 'react';
import { BotaoWhatsApp } from '@/components/BotaoWhatsApp';
import { usePlantaCrescendo } from '@/hooks/usePlantaCrescendo';
import { ALCANCE } from '@/plant3d/criarPlanta';
import { juntarClasses } from '@/utils/classes';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './Abertura.module.css';

const IMAGEM_DO_VASO = caminhoDaImagem('growth/vaso.webp');
/** Foto da planta adulta, para aparelhos sem WebGL. */
const IMAGEM_DA_PLANTA = caminhoDaImagem('growth/costela-de-adao.webp');

/**
 * O vaso fica dentro do retângulo e é cortado pela borda de baixo.
 * As folhas ficam fora dele e passam por cima da seção seguinte: é isso
 * que cria a sensação de profundidade.
 */
export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const canvasDasPedrinhas = useRef<HTMLCanvasElement>(null);
  const { semSuporte } = usePlantaCrescendo(secao, canvas, canvasDasPedrinhas);

  return (
    <section className={estilos.abertura} ref={secao}>
      <div className={estilos.retangulo}>
        <img
          className={juntarClasses(estilos.palco, estilos.vaso)}
          src={IMAGEM_DO_VASO}
          alt=""
        />
        <canvas className={estilos.palco} ref={canvasDasPedrinhas} aria-hidden="true" />
        <div className={estilos.penumbra} />
      </div>

      <div
        className={juntarClasses(estilos.palco, estilos.folhas)}
        style={{ '--alcance': ALCANCE } as CSSProperties}
        aria-hidden="true"
      >
        {semSuporte ? (
          <img className={estilos.planta} src={IMAGEM_DA_PLANTA} alt="" />
        ) : (
          <canvas className={estilos.planta} ref={canvas} />
        )}
      </div>

      <div className={estilos.chamada} data-surgir>
        <h1>Dê vida ao seu ambiente!</h1>
        <p>
          Plantas ornamentais montadas no vaso que você escolher, com entrega grátis em
          toda a Grande Florianópolis.
        </p>
        <BotaoWhatsApp>Chamar no WhatsApp</BotaoWhatsApp>
      </div>
    </section>
  );
}
