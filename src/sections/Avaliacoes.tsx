import { useRef, useState, type FocusEvent } from 'react';
import { Botao } from '@/components/Botao';
import { CartaoDeAvaliacao } from '@/components/CartaoDeAvaliacao';
import { Estrela, Estrelas } from '@/components/Estrelas';
import { FotoAmpliada } from '@/components/FotoAmpliada';
import { MarcaDoGoogle } from '@/components/MarcaDoGoogle';
import { EMPRESA } from '@/config/empresa';
import { SECOES } from '@/config/navegacao';
import { AVALIACOES } from '@/data/avaliacoes';
import { useFilaNaRolagem } from '@/hooks/useFilaNaRolagem';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './Avaliacoes.module.css';

export function Avaliacoes() {
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const fila = useRef<HTMLUListElement>(null);
  const { mostrar } = useFilaNaRolagem(secao, palco, fila);
  const [ampliada, setAmpliada] = useState<{ foto: string; nome: string } | null>(null);

  const { url, nota, totalDeAvaliacoes } = EMPRESA.google;

  /** Pelo teclado, a fila anda até o item que recebeu o foco. */
  const acompanharFoco = ({ target }: FocusEvent<HTMLElement>) => {
    const item = target.closest('li');
    if (item && target.matches(':focus-visible')) mostrar(item);
  };

  return (
    <section className={estilos.secao} id={SECOES.avaliacoes} ref={secao}>
      <div className={estilos.palco} ref={palco}>
        <div className={estilos.introducao} data-surgir>
          <h2>O que dizem os nossos clientes</h2>
          <div className={estilos.resumo}>
            <MarcaDoGoogle className={estilos.google} />
            <strong>{nota.toFixed(1).replace('.', ',')}</strong>
            <div>
              <Estrelas nota={nota} />
              {totalDeAvaliacoes} avaliações no Google
            </div>
          </div>
        </div>

        <ul
          className={estilos.fila}
          ref={fila}
          aria-label="Avaliações do Google"
          onFocus={acompanharFoco}
        >
          {AVALIACOES.map((avaliacao) => (
            <CartaoDeAvaliacao
              key={avaliacao.nome}
              avaliacao={avaliacao}
              aoAmpliar={(foto) => setAmpliada({ foto, nome: avaliacao.nome })}
            />
          ))}
          <li className={estilos.fim}>
            <Botao href={url} externo icone={<Estrela />}>
              Ver todas no Google
            </Botao>
          </li>
        </ul>
      </div>

      {ampliada && (
        <FotoAmpliada
          endereco={caminhoDaImagem(`reviews/${ampliada.foto}`)}
          legenda={`Foto enviada por ${ampliada.nome} no Google`}
          aoFechar={() => setAmpliada(null)}
        />
      )}
    </section>
  );
}
