import { Cabecalho } from '@/components/Cabecalho';
import { IndiceDePlantas } from '@/components/IndiceDePlantas';
import { PlantaNoVaso } from '@/components/PlantaNoVaso';
import { CUIDADOS, type Cuidados as CuidadosDaPlanta } from '@/data/cuidados';
import { PLANTAS } from '@/data/plantas';
import { useAcertarChegada } from '@/hooks/useAcertarChegada';
import { usePassagemDeSecao } from '@/hooks/usePassagemDeSecao';
import { usePlantasNosVasos } from '@/hooks/usePlantasNosVasos';
import { useTextosSurgindo } from '@/hooks/useTextosSurgindo';
import { Contato } from '@/sections/Contato';
import estilos from './Cuidados.module.css';

const ASSUNTOS: { campo: keyof CuidadosDaPlanta; rotulo: string }[] = [
  { campo: 'luz', rotulo: 'Luz' },
  { campo: 'rega', rotulo: 'Rega' },
  { campo: 'ambiente', rotulo: 'Ambiente' },
  { campo: 'animais', rotulo: 'Cães e gatos' },
];

/** A página para no título, em cada planta e no contato. */
const PARADAS = '[data-parada], footer';

export function Cuidados() {
  useTextosSurgindo();
  useAcertarChegada();
  usePassagemDeSecao(PARADAS);
  const { guardar, semSuporte } = usePlantasNosVasos();

  return (
    <>
      <Cabecalho />
      <main>
        <div className={estilos.conteudo}>
          <IndiceDePlantas />
          <div className={estilos.plantas}>
            <div className={estilos.topo} data-surgir data-parada>
              <h1>Como cuidar da sua planta</h1>
              <p>
                O básico para ela ficar bonita por muito tempo. Escolha a sua e veja do
                que ela gosta.
              </p>
            </div>
            {PLANTAS.map(({ id, nome }) => (
              <article key={id} id={id} className={estilos.planta} data-parada>
                <div className={estilos.nome} data-surgir>
                  <h2>{nome}</h2>
                </div>
                <PlantaNoVaso
                  id={id}
                  ref={guardar(id)}
                  semSuporte={semSuporte}
                  className={estilos.foto}
                />
                <div className={estilos.texto} data-surgir>
                  <dl>
                    {ASSUNTOS.map(({ campo, rotulo }) => (
                      <div key={campo}>
                        <dt>{rotulo}</dt>
                        <dd>{CUIDADOS[id][campo]}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={estilos.dica}>{CUIDADOS[id].dica}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Contato />
    </>
  );
}
