export interface Avaliacao {
  nome: string;
  /** De 1 a 5 estrelas. */
  nota: 1 | 2 | 3 | 4 | 5;
  /** Opcional. "Há 2 semanas" envelhece, então prefira "março de 2026". */
  quando?: string;
  texto: string;
  /** Opcional: arquivos dentro de `public/images/reviews`. */
  fotos?: string[];
}

/**
 * Avaliações reais, copiadas do perfil da loja no Google. Alterne uma com foto e uma
 * sem foto: é o que dá ritmo à fila. As fotos são em pé, na proporção 5:8.
 */
export const AVALIACOES: Avaliacao[] = [
  {
    nome: 'Gaby Dutra',
    nota: 5,
    texto:
      'Excelente atendimento!! Sempre em contato com nós até a entrega do produto!\nJá comprei duas vezes super indico😉',
    fotos: ['gaby-dutra-1.webp', 'gaby-dutra-2.webp'],
  },
  {
    nome: 'Henrique - English Coach',
    nota: 5,
    texto:
      '⭐⭐⭐⭐⭐ Vasos e Cia Floripa Nota10! Atendimento excelente, pontualidade, ótima orientação e muito capricho. Plantas lindas e vasos maravilhosos! Recomendo de olhos fechados!',
  },
  {
    nome: 'Elisangela Machado',
    nota: 5,
    texto: 'As plantas são lindas, e o atendimento é maravilhoso... Super recomendo 😍',
    fotos: ['elisangela-machado-1.webp', 'elisangela-machado-2.webp'],
  },
  {
    nome: 'Larissa Perotto',
    nota: 5,
    texto:
      'Atendimento e plantas incríveis!! Realmente me surpreendi com a eficiência na entrega, rapidez e plantas maravilhosas! Recomendarei pra todos! Me tornei cliente. Em breve comprarei mais.',
  },
  {
    nome: 'Ana paula Cardoso',
    nota: 5,
    texto:
      'Estava namorando vasos a um ano, comprei para loja e amei a qualidade .\nGostei tanto que comprei pra minha casa, muito obrigada',
    fotos: ['ana-paula-cardoso.webp'],
  },
  {
    nome: 'Pamella Rodrigues',
    nota: 5,
    texto:
      'A experiência toda foi incrível. Desde o atendimento, até a entrega. As plantas são lindas, super bem cuidadas e dá para ver o carinho na montagem dos vasos. Voltarei a comprar e recomendarei para todos!',
  },
  {
    nome: 'Rafaela Oneda',
    nota: 5,
    texto:
      'Só tenho elogios! Desde o primeiro contato, a Tina foi muito educada, solícita e atenciosa, tirando todas as minhas dúvidas. A planta chegou impecável, super bem cuidada e linda, mostrando o carinho e o profissionalismo da empresa. Recomendo de olhos fechados!',
    fotos: ['rafaela-oneda.webp'],
  },
];
