export const SECOES = {
  vendedores: 'quem-somos',
  vitrine: 'plantas',
  monteSeuVaso: 'monte-seu-vaso',
  entrega: 'entrega',
  contato: 'contato',
} as const;

export const LINKS_DO_MENU = [
  { rotulo: 'Quem somos', destino: SECOES.vendedores },
  { rotulo: 'Plantas', destino: SECOES.vitrine },
  { rotulo: 'Monte seu vaso', destino: SECOES.monteSeuVaso },
  { rotulo: 'Entrega', destino: SECOES.entrega },
  { rotulo: 'Contato', destino: SECOES.contato },
] as const;
