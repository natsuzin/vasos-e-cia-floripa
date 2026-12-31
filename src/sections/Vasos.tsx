import { useRef } from 'react';
import { Botao } from '@/components/Botao';
import { Desfile } from '@/components/Desfile';
import { PAGINAS, SECOES } from '@/config/navegacao';
import { VASOS } from '@/data/vasos';
import { useDesfileDeVasos } from '@/hooks/useDesfileDeVasos';
import estilos from './Vasos.module.css';

export function Vasos() {
  const painel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { indice, vaso, cor, semSuporte, irPara, passar, escolherCor, aoArrastar } =
    useDesfileDeVasos(painel, canvas);

  return (
    <Desfile
      id={SECOES.vasos}
      titulo="Vasos de polietileno"
      introducao="Leves e resistentes, para dentro e fora de casa. Temos diferentes tamanhos, consulte a disponibilidade pelo WhatsApp."
      acao={<Botao href={PAGINAS.tamanhos}>Ver tamanhos</Botao>}
      itens={VASOS}
      indice={indice}
      irPara={irPara}
      passar={passar}
      rotulos={{
        anterior: 'Vaso anterior',
        proximo: 'Próximo vaso',
        opcoes: 'Modelos de vaso',
      }}
      painel={painel}
      extras={
        <ul className={estilos.cores} aria-label="Cores">
          {vaso.cores.map((opcao) => (
            <li key={opcao.id}>
              <button
                type="button"
                aria-pressed={opcao.id === cor.id}
                onClick={() => escolherCor(opcao)}
              >
                <span className={estilos.amostra} style={{ background: opcao.cor }} />
                {opcao.nome}
              </button>
            </li>
          ))}
        </ul>
      }
    >
      {!semSuporte && (
        <canvas
          className={estilos.canvas}
          ref={canvas}
          aria-hidden="true"
          {...aoArrastar}
        />
      )}
    </Desfile>
  );
}
