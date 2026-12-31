import { Botao } from '@/components/Botao';
import { PlantaNoVaso } from '@/components/PlantaNoVaso';
import { PAGINAS, SECOES } from '@/config/navegacao';
import { CUIDADOS, type IdDaPlanta } from '@/data/cuidados';
import { PLANTAS } from '@/data/plantas';
import { usePlantasNosVasos } from '@/hooks/usePlantasNosVasos';
import estilos from './PreviaDeCuidados.module.css';

/** Plantas que aparecem aqui. Todas estão na página `Cuidados`. */
const ESCOLHIDAS: IdDaPlanta[] = ['costela-de-adao', 'lirio-da-paz', 'palmeira-areca'];
/** A folhagem da areca é fina e, no mesmo tamanho das outras, parece menor. */
const AMPLIACOES: Partial<Record<IdDaPlanta, number>> = { 'palmeira-areca': 1.07 };
const PLANTAS_DA_PREVIA = PLANTAS.filter(({ id }) => ESCOLHIDAS.includes(id));

/** Uma dica de algumas plantas. Os cuidados completos ficam na página `Cuidados`. */
export function PreviaDeCuidados() {
  const { guardar, semSuporte } = usePlantasNosVasos();

  return (
    <section className={estilos.secao} id={SECOES.cuidados}>
      <div className={estilos.introducao} data-surgir>
        <h2>Como cuidar da sua planta</h2>
        <p>Veja a luz, a rega e o ambiente que cada uma prefere.</p>
        <Botao href={PAGINAS.cuidados}>Ver todos os cuidados</Botao>
      </div>
      <ul className={estilos.plantas}>
        {PLANTAS_DA_PREVIA.map(({ id, nome }) => (
          <li key={id}>
            <a href={`${PAGINAS.cuidados}#${id}`}>
              <PlantaNoVaso
                id={id}
                ref={guardar(id)}
                semSuporte={semSuporte}
                ampliacao={AMPLIACOES[id]}
                className={estilos.foto}
              />
              <h3>{nome}</h3>
              <p>{CUIDADOS[id].dica}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
