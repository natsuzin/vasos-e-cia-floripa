import { EMPRESA } from '@/configuracao/empresa';

const URL_DO_WHATSAPP = 'https://wa.me';

export function criarLinkDoWhatsApp(mensagem: string = EMPRESA.whatsapp.mensagemPadrao) {
  return `${URL_DO_WHATSAPP}/${EMPRESA.whatsapp.numero}?text=${encodeURIComponent(mensagem)}`;
}
