import { carregarFotoDaFolha } from '@/plant3d/fotosDasFolhas';
import { caminhoDaImagem } from '@/utils/imagens';
import type { criarPlantas } from './criarPlantas';

const FOTOS = [
  'textures/cascas.webp',
  'textures/peles.webp',
  'textures/marmore.webp',
] as const;

async function carregarImagem(arquivo: string) {
  const imagem = new Image();
  imagem.src = caminhoDaImagem(arquivo);
  await imagem.decode();
  return imagem;
}

/** Baixa as fotos que pintam as plantas. Devolve a função que as entrega à cena. */
export async function carregarTexturas() {
  const [foto, [cascas, peles, mancha]] = await Promise.all([
    carregarFotoDaFolha(0),
    Promise.all(FOTOS.map(carregarImagem)),
  ]);
  return (cena: ReturnType<typeof criarPlantas>) => {
    cena.receberFoto(foto);
    cena.receberCascas(cascas);
    cena.receberPeles(peles);
    cena.receberMancha(mancha);
  };
}
