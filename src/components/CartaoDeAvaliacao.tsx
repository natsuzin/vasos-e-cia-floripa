import type { Avaliacao } from '@/data/avaliacoes';
import { juntarClasses } from '@/utils/classes';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './CartaoDeAvaliacao.module.css';
import { Estrelas } from './Estrelas';
import { MarcaDoGoogle } from './MarcaDoGoogle';

interface Props {
  avaliacao: Avaliacao;
  aoAmpliar: (foto: string) => void;
}

/** Item da fila de avaliações. Sem foto, o cartão fica mais estreito e colorido. */
export function CartaoDeAvaliacao({ avaliacao, aoAmpliar }: Props) {
  const { nome, nota, quando, texto, fotos = [] } = avaliacao;
  const temFotos = fotos.length > 0;

  return (
    <li className={juntarClasses(estilos.cartao, !temFotos && estilos.soTexto)}>
      {temFotos && (
        <div className={estilos.fotos}>
          {fotos.map((foto) => (
            <button
              key={foto}
              type="button"
              aria-label={`Ampliar foto de ${nome}`}
              onClick={() => aoAmpliar(foto)}
            >
              <img src={caminhoDaImagem(`reviews/${foto}`)} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className={estilos.conteudo}>
        <Estrelas nota={nota} />
        <p className={estilos.texto}>{texto}</p>
        <p className={estilos.autor}>
          <MarcaDoGoogle className={estilos.google} />
          <span>
            <strong>{nome}</strong>
            {quando ?? 'Avaliação no Google'}
          </span>
        </p>
      </div>
    </li>
  );
}
