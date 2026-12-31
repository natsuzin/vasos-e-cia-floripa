const PASTA_DE_IMAGENS = `${import.meta.env.BASE_URL}images`;

export const caminhoDaImagem = (arquivo: string) => `${PASTA_DE_IMAGENS}/${arquivo}`;
