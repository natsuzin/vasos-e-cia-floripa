import { SECOES } from '@/configuracao/navegacao';
import { VENDEDORES } from '@/dados/vendedores';
import { caminhoDaImagem } from '@/utilitarios/imagens';
import estilos from './Vendedores.module.css';

export function Vendedores() {
  return (
    <section className={estilos.secao} id={SECOES.vendedores}>
      <div className={estilos.retrato}>
        <img
          src={caminhoDaImagem('tina-e-marcio.webp')}
          width={1080}
          height={1420}
          alt="Márcio e Tina sorrindo, com a camiseta da Vasos & Cia Floripa"
        />
      </div>

      <div className={estilos.texto}>
        <h2>Quem está por trás da Vasos & Cia Floripa?</h2>
        <p className={estilos.destaque}>
          Há mais de 8 anos trazendo a natureza para dentro do seu lar.
        </p>
        <ul className={estilos.lista}>
          {VENDEDORES.map(({ nome, apresentacao }) => (
            <li key={nome}>
              <h3>{nome}</h3>
              <p>{apresentacao}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
