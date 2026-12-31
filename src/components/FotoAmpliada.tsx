import { useEffect, useRef } from 'react';
import { Botao } from './Botao';
import estilos from './FotoAmpliada.module.css';

interface Props {
  endereco: string;
  legenda: string;
  aoFechar: () => void;
}

/** Foto em tela cheia. Fecha no botão, no Esc ou com um clique fora dela. */
export function FotoAmpliada({ endereco, legenda, aoFechar }: Props) {
  const janela = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const { current: elemento } = janela;
    elemento?.showModal();
    return () => elemento?.close();
  }, []);

  return (
    <dialog
      ref={janela}
      className={estilos.janela}
      aria-label={legenda}
      onCancel={aoFechar}
      onClick={({ target, currentTarget }) => target === currentTarget && aoFechar()}
    >
      <figure>
        <img src={endereco} alt={legenda} />
        <figcaption>{legenda}</figcaption>
      </figure>
      <div className={estilos.fechar}>
        <Botao variante="solido" aoClicar={aoFechar}>
          Fechar
        </Botao>
      </div>
    </dialog>
  );
}
