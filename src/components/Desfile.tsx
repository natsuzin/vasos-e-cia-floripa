import type { CSSProperties, ReactNode, Ref } from 'react';
import { juntarClasses } from '@/utils/classes';
import estilos from './Desfile.module.css';
import { Seta } from './Seta';

interface Item {
  id: string;
  nome: string;
  descricao: string;
}

interface Props {
  id: string;
  titulo: string;
  introducao: string;
  /** Botão ao lado do título. No celular, fica embaixo da introdução. */
  acao?: ReactNode;
  itens: Item[];
  /** Posição, em `itens`, do que está no centro. */
  indice: number;
  irPara: (indice: number) => void;
  passar: (direcao: -1 | 1) => void;
  rotulos: { anterior: string; proximo: string; opcoes: string };
  /** Cor do painel. Sem ela, quem muda a variável `--fundo` é a animação. */
  fundo?: string;
  painel?: Ref<HTMLDivElement>;
  /** O que passa para o lado. */
  children: ReactNode;
  /** Opções do item do centro, embaixo da descrição. */
  extras?: ReactNode;
}

/** Seção que ocupa a tela e mostra um item por vez, com os vizinhos dos lados. */
export function Desfile({
  id,
  titulo,
  introducao,
  acao,
  itens,
  indice,
  irPara,
  passar,
  rotulos,
  fundo,
  painel,
  children,
  extras,
}: Props) {
  const { id: idDoItem, nome, descricao } = itens[indice];

  return (
    <section id={id}>
      <div
        className={juntarClasses(
          estilos.painel,
          fundo && estilos.trocaDeFundo,
          Boolean(acao) && estilos.comAcao,
        )}
        ref={painel}
        style={fundo ? ({ '--fundo': fundo } as CSSProperties) : undefined}
      >
        <div className={estilos.introducao} data-surgir>
          <h2>{titulo}</h2>
          <p>{introducao}</p>
          {acao && <div className={estilos.acao}>{acao}</div>}
        </div>

        <div className={estilos.palco}>
          {children}
          <Seta direcao={-1} rotulo={rotulos.anterior} aoClicar={() => passar(-1)} />
          <Seta direcao={1} rotulo={rotulos.proximo} aoClicar={() => passar(1)} />
        </div>

        <div className={estilos.detalhes}>
          <div aria-live="polite">
            <div className={estilos.texto} key={idDoItem}>
              <h3>{nome}</h3>
              <p>{descricao}</p>
            </div>
          </div>
          {extras}
        </div>

        <ul className={estilos.opcoes} aria-label={rotulos.opcoes}>
          {itens.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={item.nome}
                aria-current={i === indice}
                onClick={() => irPara(i)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
