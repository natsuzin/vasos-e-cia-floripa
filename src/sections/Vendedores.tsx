import { Botao } from '@/components/Botao';
import { Retrato } from '@/components/Retrato';
import { PAGINAS, SECOES } from '@/config/navegacao';
import { caminhoDaImagem } from '@/utils/imagens';
import estilos from './Vendedores.module.css';

const PAPEIS = [
  'A Tina conversa com você e ajuda na escolha',
  'O Marcio seleciona as plantas e monta cada vaso',
];

/** Resumo de quem somos. O texto completo fica na página `QuemSomos`. */
export function Vendedores() {
  return (
    <section className={estilos.secao} id={SECOES.vendedores}>
      <Retrato />
      <div className={estilos.texto} data-surgir>
        <h2>Quem está por trás da Vasos & Cia Floripa?</h2>
        <p className={estilos.destaque}>
          Há mais de 10 anos trazendo a natureza para dentro do seu lar.
        </p>
        <ul className={estilos.papeis}>
          {PAPEIS.map((papel) => (
            <li key={papel}>
              <img
                src={caminhoDaImagem('monstera/folha-1.webp')}
                width={240}
                height={249}
                alt=""
              />
              {papel}
            </li>
          ))}
        </ul>
        <Botao href={PAGINAS.quemSomos}>Conheça a Tina e o Marcio</Botao>
      </div>
    </section>
  );
}
