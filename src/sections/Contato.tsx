import { Botao } from '@/components/Botao';
import { BotaoWhatsApp } from '@/components/BotaoWhatsApp';
import { IconeDoFacebook, IconeDoInstagram } from '@/components/IconesDasRedes';
import { Logo } from '@/components/Logo';
import { EMPRESA } from '@/config/empresa';
import { PAGINAS, SECOES } from '@/config/navegacao';
import traco from '@/styles/traco.module.css';
import estilos from './Contato.module.css';

const PAGINAS_DA_LOJA = [
  { rotulo: 'Quem somos', endereco: PAGINAS.quemSomos },
  { rotulo: 'Como cuidar', endereco: PAGINAS.cuidados },
  { rotulo: 'Tamanhos dos vasos', endereco: PAGINAS.tamanhos },
];

/** Rodapé de todas as páginas, com os contatos e os dados da loja. */
export function Contato() {
  const { nome, whatsapp, instagram, facebook, google, cidade } = EMPRESA;

  return (
    <footer className={estilos.secao} id={SECOES.contato}>
      <div className={estilos.convite} data-surgir>
        <Logo versao="placa" className={estilos.logo} />
        <h2>Fale com a gente e confira as novidades</h2>
        <div className={estilos.contatos}>
          <BotaoWhatsApp variante="claro">{whatsapp.exibicao}</BotaoWhatsApp>
          <Botao
            href={instagram.url}
            externo
            variante="claro"
            icone={<IconeDoInstagram />}
          >
            {instagram.usuario}
          </Botao>
          <Botao href={facebook.url} externo variante="claro" icone={<IconeDoFacebook />}>
            {facebook.usuario}
          </Botao>
        </div>
        <p>
          Estamos em <strong>{cidade}</strong>, com entrega grátis em toda a Grande
          Floripa.
        </p>
        <nav className={estilos.paginas} aria-label="Páginas da loja">
          {PAGINAS_DA_LOJA.map(({ rotulo, endereco }) => (
            <a key={endereco} className={traco.traco} href={endereco}>
              {rotulo}
            </a>
          ))}
          <a className={traco.traco} href={google.url} target="_blank" rel="noreferrer">
            Avaliações no Google
          </a>
        </nav>
      </div>

      <div className={estilos.creditos}>
        <div>
          <p>
            © {new Date().getFullYear()} {nome}
          </p>
          <p className={estilos.assinatura}>Com gratidão, Tina e Marcio</p>
        </div>
        <p className={estilos.aviso}>As imagens deste site são ilustrativas</p>
        <div className={estilos.autoria}>
          <p>
            Site feito por <strong>Nathalia Suzin</strong>
          </p>
          <a href="#">Voltar ao topo ↑</a>
        </div>
      </div>
    </footer>
  );
}
