import { useState } from 'react';
import { BotaoWhatsApp } from '@/componentes/BotaoWhatsApp';
import { PreviaDoVaso } from '@/componentes/PreviaDoVaso';
import { SECOES } from '@/configuracao/navegacao';
import { PLANTAS_DO_MONTADOR } from '@/dados/plantas';
import { CORES_DE_VASO } from '@/dados/vasos';
import { juntarClasses } from '@/utilitarios/classes';
import estilos from './MonteSeuVaso.module.css';

export function MonteSeuVaso() {
  const [planta, setPlanta] = useState(PLANTAS_DO_MONTADOR[0]);
  const [vaso, setVaso] = useState(CORES_DE_VASO[0]);

  const pedido = `Quero ${planta.nomeComArtigo} em vaso ${vaso.nome.toLowerCase()}.`;

  return (
    <section className={estilos.secao} id={SECOES.monteSeuVaso}>
      <div className={estilos.conteudo}>
        <div className={estilos.controles}>
          <h2>Monte seu vaso</h2>
          <p>Cada vaso é montado de acordo com o seu gosto. Escolha e veja como fica.</p>

          <fieldset>
            <legend>1. Escolha a planta</legend>
            <div className={estilos.opcoes}>
              {PLANTAS_DO_MONTADOR.map((opcao) => (
                <label key={opcao.id} className={estilos.opcaoDePlanta}>
                  <input
                    type="radio"
                    name="planta"
                    checked={opcao.id === planta.id}
                    onChange={() => setPlanta(opcao)}
                  />
                  {opcao.nome}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>2. Escolha a cor do vaso</legend>
            <div className={juntarClasses(estilos.opcoes, estilos.cores)}>
              {CORES_DE_VASO.map((opcao) => (
                <label key={opcao.id} className={estilos.opcaoDeCor}>
                  <input
                    type="radio"
                    name="vaso"
                    checked={opcao.id === vaso.id}
                    onChange={() => setVaso(opcao)}
                  />
                  <span className={estilos.amostra} style={{ background: opcao.cor }} />
                  {opcao.nome}
                </label>
              ))}
            </div>
          </fieldset>

          <p className={estilos.pedido} aria-live="polite">
            {pedido}
          </p>
          <BotaoWhatsApp variante="claro" mensagem={`Oi, Tina! ${pedido}`}>
            Enviar pedido no WhatsApp
          </BotaoWhatsApp>
        </div>

        <PreviaDoVaso planta={planta} vaso={vaso} />
      </div>
    </section>
  );
}
