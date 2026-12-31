import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './Retrato.module.css';

/** Foto da Tina e do Marcio, com as cabeças passando do topo do painel verde. */
export function Retrato() {
  return (
    <div className={estilos.retrato}>
      <img
        src={caminhoDaImagem('tina-e-marcio.webp')}
        width={1080}
        height={1420}
        alt="Marcio e Tina sorrindo, com a camiseta da Vasos & Cia Floripa"
      />
    </div>
  );
}
