import { useRef } from 'react';
import { BotaoWhatsApp } from '@/componentes/BotaoWhatsApp';
import { CRESCIMENTO } from '@/configuracao/animacoes';
import { useCrescimento } from '@/ganchos/useCrescimento';
import { useParalaxe } from '@/ganchos/useParalaxe';
import { juntarClasses } from '@/utilitarios/classes';
import { caminhoDaImagem } from '@/utilitarios/imagens';
import estilos from './Abertura.module.css';

const IMAGEM_DO_VASO = caminhoDaImagem('crescimento/vaso.webp');

const IMAGENS_DAS_FOLHAS = Array.from(
  { length: CRESCIMENTO.totalDeEtapas },
  (_, indice) => caminhoDaImagem(`crescimento/folhas-${indice + 1}.webp`),
);

/**
 * O vaso fica dentro do retângulo e é cortado pela borda de baixo.
 * As folhas ficam fora dele e passam por cima da seção seguinte: é isso
 * que cria a sensação de profundidade.
 */
export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const { etapa, terminou, podeRepetir, recomecar } = useCrescimento(IMAGENS_DAS_FOLHAS);
  useParalaxe(secao);

  return (
    <section className={estilos.abertura} ref={secao}>
      <div className={estilos.retangulo}>
        <img
          className={juntarClasses(estilos.palco, estilos.vaso)}
          src={IMAGEM_DO_VASO}
          alt=""
        />
      </div>

      <div className={juntarClasses(estilos.palco, estilos.folhas)} aria-hidden="true">
        {IMAGENS_DAS_FOLHAS.map((endereco, indice) => (
          <img
            key={endereco}
            className={juntarClasses(
              estilos.folha,
              indice + 1 < etapa && estilos.passada,
              indice + 1 === etapa && estilos.atual,
            )}
            src={endereco}
            alt=""
          />
        ))}
      </div>

      <div className={estilos.chamada}>
        <h1>Dê vida ao seu ambiente!</h1>
        <p>
          Plantas ornamentais montadas no vaso que você escolher, com entrega grátis em
          toda a Grande Florianópolis.
        </p>
        <div className={estilos.acoes}>
          <BotaoWhatsApp>Chamar no WhatsApp</BotaoWhatsApp>
          {podeRepetir && (
            <button
              className={estilos.repetir}
              type="button"
              onClick={recomecar}
              disabled={!terminou}
            >
              Ver crescer de novo
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
