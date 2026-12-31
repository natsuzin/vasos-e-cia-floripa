export const SECOES = {
  comoFunciona: 'como-funciona',
  vitrine: 'plantas',
  vasos: 'vasos',
  entrega: 'entrega',
  cuidados: 'cuidados',
  avaliacoes: 'avaliacoes',
  vendedores: 'quem-somos',
  contato: 'contato',
} as const;

export const PAGINAS = {
  inicio: './',
  quemSomos: './quem-somos.html',
  cuidados: './cuidados.html',
  tamanhos: './tamanhos.html',
} as const;

interface LinkDoMenu {
  rotulo: string;
  /** Seção da página inicial, como `#entrega`. */
  destino: string;
  /** Página com o assunto completo. Nela, o link aparece marcado. */
  pagina?: string;
}

export const LINKS_DO_MENU: LinkDoMenu[] = [
  { rotulo: 'Como funciona', destino: `#${SECOES.comoFunciona}` },
  { rotulo: 'Plantas', destino: `#${SECOES.vitrine}` },
  { rotulo: 'Vasos', destino: `#${SECOES.vasos}`, pagina: PAGINAS.tamanhos },
  { rotulo: 'Entrega', destino: `#${SECOES.entrega}` },
  { rotulo: 'Cuidados', destino: `#${SECOES.cuidados}`, pagina: PAGINAS.cuidados },
  { rotulo: 'Avaliações', destino: `#${SECOES.avaliacoes}` },
  { rotulo: 'Quem somos', destino: `#${SECOES.vendedores}` },
  { rotulo: 'Contato', destino: `#${SECOES.contato}` },
];
