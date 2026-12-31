import { useRef, useState } from 'react';
import { BotaoWhatsApp } from '@/components/BotaoWhatsApp';
import { Logo } from '@/components/Logo';
import { LogoAnimada } from '@/components/LogoAnimada';
import { LINKS_DO_MENU, PAGINAS } from '@/config/navegacao';
import { useLogoEncolhendo } from '@/hooks/useLogoEncolhendo';
import traco from '@/styles/traco.module.css';
import { juntarClasses } from '@/utils/classes';
import estilos from './Cabecalho.module.css';

/** Logo da página inicial: começa grande e encolhe com a rolagem. */
function MarcaQueEncolhe() {
  const marca = useRef<HTMLAnchorElement>(null);
  const logo = useRef<HTMLSpanElement>(null);
  useLogoEncolhendo(marca, logo);

  return (
    <a className={estilos.marca} href="#" ref={marca}>
      <LogoAnimada ref={logo} className={estilos.logo} />
    </a>
  );
}

/** Algumas hospedagens, como a Cloudflare, tiram o `.html` do endereço. */
const semExtensao = (endereco: string) => endereco.replace(/\.html$/, '');

interface Props {
  /** Nela, a logo começa grande e os links do menu só rolam a página. */
  naPaginaInicial?: boolean;
}

export function Cabecalho({ naPaginaInicial = false }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const fecharMenu = () => setMenuAberto(false);

  const enderecoDe = (destino: string) =>
    naPaginaInicial ? destino : `${PAGINAS.inicio}${destino}`;
  const ehPaginaAtual = (pagina?: string) =>
    pagina !== undefined &&
    semExtensao(window.location.pathname).endsWith(semExtensao(pagina.slice(1)));

  return (
    <header
      className={estilos.cabecalho}
      onKeyDown={({ key }) => key === 'Escape' && fecharMenu()}
    >
      {naPaginaInicial ? (
        <MarcaQueEncolhe />
      ) : (
        <a className={estilos.marca} href={PAGINAS.inicio}>
          <Logo className={estilos.logoPequena} />
        </a>
      )}
      <nav
        id="menu"
        className={juntarClasses(estilos.menu, menuAberto && estilos.aberto)}
        aria-label="Principal"
      >
        {LINKS_DO_MENU.map(({ rotulo, destino, pagina }) => (
          <a
            key={destino}
            className={traco.traco}
            href={enderecoDe(destino)}
            aria-current={ehPaginaAtual(pagina) ? 'page' : undefined}
            onClick={fecharMenu}
          >
            {rotulo}
          </a>
        ))}
      </nav>
      <div className={estilos.acoes}>
        <BotaoWhatsApp variante="compacto">WhatsApp</BotaoWhatsApp>
        <button
          className={estilos.botaoDoMenu}
          type="button"
          aria-expanded={menuAberto}
          aria-controls="menu"
          onClick={() => setMenuAberto(!menuAberto)}
        >
          {menuAberto ? 'Fechar' : 'Menu'}
        </button>
      </div>
    </header>
  );
}
