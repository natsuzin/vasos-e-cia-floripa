const PASTA_DE_IMAGENS = `${import.meta.env.BASE_URL}imagens`;

export const caminhoDaImagem = (arquivo: string) => `${PASTA_DE_IMAGENS}/${arquivo}`;

/** Só termina quando a imagem baixou, para a animação não piscar. */
export function precarregarImagem(endereco: string): Promise<void> {
  return new Promise((resolver) => {
    const imagem = new Image();
    imagem.onload = () => resolver();
    imagem.onerror = () => resolver();
    imagem.src = endereco;
  });
}
