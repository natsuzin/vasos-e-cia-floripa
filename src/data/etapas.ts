export interface Etapa {
  titulo: string;
  descricao: string;
}

/** Como funciona o serviço, na ordem em que acontece. */
export const ETAPAS: Etapa[] = [
  {
    titulo: 'Você chama no WhatsApp',
    descricao:
      'A Tina conversa com você para entender o espaço, a luz do ambiente e o que você gosta.',
  },
  {
    titulo: 'Escolhe a planta e o vaso',
    descricao:
      'Ela apresenta as melhores opções para a sua casa, loja ou empresa e ajuda a combinar planta, vaso e cor.',
  },
  {
    titulo: 'A gente monta',
    descricao:
      'O Marcio seleciona as plantas e monta cada vaso, cuidando de todos os detalhes.',
  },
  {
    titulo: 'Recebe tudo pronto',
    descricao:
      'O vaso chega montado para o seu cantinho, com orientação sobre como cuidar da planta.',
  },
];
