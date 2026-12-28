import { BotaoWhatsApp } from '@/componentes/BotaoWhatsApp';
import { EMPRESA } from '@/configuracao/empresa';
import { LINKS_DO_MENU } from '@/configuracao/navegacao';
import estilos from './Cabecalho.module.css';

export function Cabecalho() {
  return (
    <header className={estilos.cabecalho}>
      <a className={estilos.marca} href="#">
        {EMPRESA.nome}
      </a>
      <nav className={estilos.menu} aria-label="Principal">
        {LINKS_DO_MENU.map(({ rotulo, destino }) => (
          <a key={destino} href={`#${destino}`}>
            {rotulo}
          </a>
        ))}
      </nav>
      <BotaoWhatsApp className={estilos.botao}>WhatsApp</BotaoWhatsApp>
    </header>
  );
}
