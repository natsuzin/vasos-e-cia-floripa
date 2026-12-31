import { caminhoDaImagem } from '@/utils/imagens';

/**
 * Cada arquivo tem a foto da folha à esquerda e o recorte dela, em preto e branco,
 * à direita. O cabo sempre encontra a folha no mesmo ponto das fotos.
 */
const ARQUIVOS = ['growth/folha-1.webp', 'growth/folha-2.webp'];

/**
 * Pedaço da folha que a foto mostra. `x` vai de um lado ao outro e `v` segue a
 * nervura central: 0 é o encontro com o cabo e 1 é a ponta.
 */
export const AREA_DA_FOLHA = { x0: -0.8, x1: 0.8, v0: -0.5, v1: 1.1 } as const;

export interface FotoDaFolha {
  tamanho: number;
  /** Cor da folha em RGB e o recorte no canal alfa. */
  pontos: Uint8Array;
}

/** `qual` é a posição na lista de arquivos. */
export async function carregarFotoDaFolha(qual: number): Promise<FotoDaFolha> {
  const imagem = new Image();
  imagem.src = caminhoDaImagem(ARQUIVOS[qual]);
  await imagem.decode();

  const tamanho = imagem.naturalHeight;
  const tela = document.createElement('canvas');
  tela.width = tamanho * 2;
  tela.height = tamanho;
  const pincel = tela.getContext('2d', { willReadFrequently: true });
  if (!pincel) throw new Error('Canvas 2D indisponível');
  pincel.drawImage(imagem, 0, 0);

  const cor = pincel.getImageData(0, 0, tamanho, tamanho).data;
  const recorte = pincel.getImageData(tamanho, 0, tamanho, tamanho).data;
  const pontos = new Uint8Array(cor);
  for (let i = 3; i < pontos.length; i += 4) pontos[i] = recorte[i - 1];
  return { tamanho, pontos };
}

export const carregarFotosDasFolhas = () =>
  Promise.all(ARQUIVOS.map((_, qual) => carregarFotoDaFolha(qual)));
