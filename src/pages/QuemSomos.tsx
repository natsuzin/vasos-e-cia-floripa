import { Cabecalho } from '@/components/Cabecalho';
import { Retrato } from '@/components/Retrato';
import { VENDEDORES } from '@/data/vendedores';
import { usePassagemDeSecao } from '@/hooks/usePassagemDeSecao';
import { useTextosSurgindo } from '@/hooks/useTextosSurgindo';
import { Contato } from '@/sections/Contato';
import estilos from './QuemSomos.module.css';

export function QuemSomos() {
  useTextosSurgindo();
  usePassagemDeSecao();

  return (
    <>
      <Cabecalho />
      <main className={estilos.pagina}>
        <section className={estilos.apresentacao}>
          <Retrato />
          <div className={estilos.texto} data-surgir>
            <h1>Quem está por trás da Vasos & Cia Floripa?</h1>
            <p className={estilos.destaque}>
              Há mais de 10 anos trazendo a natureza para dentro do seu lar.
            </p>
            <p>
              Os dois sempre trabalharam como vendedores e trouxeram para a loja a
              experiência de atender bem e ajudar cada pessoa a fazer a escolha certa.
              Apaixonados por plantas, decidiram trabalhar com o que gostam.
            </p>
            <p>
              Na Vasos & Cia Floripa, acreditamos que ambientes com plantas são mais
              vivos, leves e inspiradores, e é isso que buscamos oferecer a cada cliente.
            </p>
          </div>
        </section>

        <section className={estilos.faixa}>
          <ul className={estilos.vendedores}>
            {VENDEDORES.map(({ nome, apresentacao }) => (
              <li key={nome} data-surgir>
                <h2>{nome}</h2>
                <p>{apresentacao}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Contato />
    </>
  );
}
