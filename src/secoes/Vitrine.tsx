import { useState, type CSSProperties } from 'react';
import { BotaoWhatsApp } from '@/componentes/BotaoWhatsApp';
import { SECOES } from '@/configuracao/navegacao';
import { PLANTAS, type Planta } from '@/dados/plantas';
import { caminhoDaImagem } from '@/utilitarios/imagens';
import estilos from './Vitrine.module.css';

const PLANTA_INICIAL = PLANTAS[0];

export function Vitrine() {
  const [selecionada, setSelecionada] = useState<Planta>(PLANTA_INICIAL);

  return (
    <section className={estilos.secao} id={SECOES.vitrine}>
      <div className={estilos.introducao}>
        <h2>Escolha a planta que combina com o seu espaço</h2>
        <p>
          Temos opções para ambientes internos e externos. Toque em uma planta para
          conhecer.
        </p>
      </div>

      <ul className={estilos.prateleira}>
        {PLANTAS.map((planta) => (
          <li key={planta.id}>
            <button
              className={estilos.planta}
              style={{ '--altura-relativa': planta.alturaRelativa } as CSSProperties}
              type="button"
              aria-pressed={planta.id === selecionada.id}
              onClick={() => setSelecionada(planta)}
            >
              <img
                src={caminhoDaImagem(`plantas/${planta.id}.webp`)}
                alt=""
                loading="lazy"
              />
              <span>{planta.nome}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={estilos.detalhes} aria-live="polite">
        <div>
          <h3>{selecionada.nome}</h3>
          <p>{selecionada.descricao}</p>
        </div>
        <BotaoWhatsApp
          mensagem={`Oi, Tina! Quero saber mais sobre ${selecionada.nomeComArtigo}.`}
        >
          Pedir esta planta
        </BotaoWhatsApp>
      </div>
    </section>
  );
}
