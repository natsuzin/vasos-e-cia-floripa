import { EMPRESA } from '@/config/empresa';
import { caminhoDaImagem } from '@/utils/imagens';

const VERSOES = {
  /** Só o desenho e o nome. Para fundos claros. */
  simples: { arquivo: 'logo/vasos-e-cia.webp', largura: 640, altura: 478 },
  /** Dentro de uma placa clara com moldura dourada. Para fundos escuros. */
  placa: { arquivo: 'logo/vasos-e-cia-placa.webp', largura: 1000, altura: 849 },
} as const;

interface Props {
  versao?: keyof typeof VERSOES;
  className?: string;
}

export function Logo({ versao = 'simples', className }: Props) {
  const { arquivo, largura, altura } = VERSOES[versao];
  return (
    <img
      className={className}
      src={caminhoDaImagem(arquivo)}
      width={largura}
      height={altura}
      alt={EMPRESA.nome}
    />
  );
}
