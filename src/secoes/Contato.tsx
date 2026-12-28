import { BotaoWhatsApp } from '@/componentes/BotaoWhatsApp';
import { EMPRESA } from '@/configuracao/empresa';
import { SECOES } from '@/configuracao/navegacao';
import { caminhoDaImagem } from '@/utilitarios/imagens';
import { criarLinkDoWhatsApp } from '@/utilitarios/whatsapp';
import estilos from './Contato.module.css';

export function Contato() {
  const { whatsapp, instagram, cidade } = EMPRESA;

  return (
    <footer className={estilos.secao} id={SECOES.contato}>
      <div className={estilos.conteudo}>
        <div className={estilos.texto}>
          <h2>Fale com a gente no WhatsApp</h2>
          <a
            className={estilos.telefone}
            href={criarLinkDoWhatsApp()}
            target="_blank"
            rel="noreferrer"
          >
            {whatsapp.exibicao}
          </a>
          <BotaoWhatsApp variante="claro">Chamar no WhatsApp</BotaoWhatsApp>
          <p>
            Confira as novidades no Instagram:{' '}
            <a href={instagram.url} target="_blank" rel="noreferrer">
              {instagram.usuario}
            </a>
          </p>
          <p className={estilos.assinatura}>
            Com gratidão, Tina e Márcio
            <br />
            {cidade}
          </p>
        </div>
        <img
          className={estilos.plantas}
          src={caminhoDaImagem('plantas/grupo-floresta.webp')}
          alt="Seis plantas ornamentais em vasos de cores diferentes"
          loading="lazy"
        />
      </div>
    </footer>
  );
}
