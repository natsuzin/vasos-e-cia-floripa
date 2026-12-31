import { EMPRESA } from '@/config/empresa';

const URL_DO_WHATSAPP = 'https://wa.me';

export function criarLinkDoWhatsApp() {
  const { numero, mensagemPadrao } = EMPRESA.whatsapp;
  return `${URL_DO_WHATSAPP}/${numero}?text=${encodeURIComponent(mensagemPadrao)}`;
}
