import { criarLinkDoWhatsApp } from '@/utilitarios/whatsapp';
import { juntarClasses } from '@/utilitarios/classes';
import estilos from './BotaoWhatsApp.module.css';

interface Props {
  children: string;
  mensagem?: string;
  variante?: 'escuro' | 'claro';
  className?: string;
}

export function BotaoWhatsApp({
  children,
  mensagem,
  variante = 'escuro',
  className,
}: Props) {
  return (
    <a
      className={juntarClasses(estilos.botao, estilos[variante], className)}
      href={criarLinkDoWhatsApp(mensagem)}
      target="_blank"
      rel="noreferrer"
    >
      <svg className={estilos.icone} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20 5.3 15.9A8.5 8.5 0 1 1 8.4 18.8Z" />
        <path d="M8.5 12h.1M12 12h.1M15.5 12h.1" strokeWidth="2.6" />
      </svg>
      {children}
    </a>
  );
}
