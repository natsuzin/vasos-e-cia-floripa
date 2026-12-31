import { Cabecalho } from '@/components/Cabecalho';
import { VasoEmEscala } from '@/components/VasoEmEscala';
import {
  GRUPOS_DE_TAMANHOS,
  formaDoModelo,
  VASO_DE_EXEMPLO,
  type Tamanho,
} from '@/data/tamanhos';
import type { PinturaDoVaso } from '@/data/vasos';
import { useRetratosDeVasos } from '@/hooks/useRetratosDeVasos';
import { useTextosSurgindo } from '@/hooks/useTextosSurgindo';
import { ajustarAsMedidas } from '@/pots3d/retratarVasos';
import { Contato } from '@/sections/Contato';
import estilos from './Tamanhos.module.css';

export function Tamanhos() {
  useTextosSurgindo();
  const { retratar, semSuporte } = useRetratosDeVasos();

  const mostrarVaso = (modelo: string, pintura: PinturaDoVaso, tamanho: Tamanho) => {
    const forma = ajustarAsMedidas(formaDoModelo(modelo, tamanho), tamanho);
    return (
      <VasoEmEscala
        tamanho={tamanho}
        forma={forma}
        cor={pintura.cor}
        ref={retratar({ forma, pintura })}
        semSuporte={semSuporte}
      />
    );
  };

  return (
    <>
      <Cabecalho />
      <main>
        <section className={estilos.abertura}>
          <div className={estilos.introducao} data-surgir>
            <h1>Tamanhos dos vasos</h1>
            <p>
              Exemplos de medidas em centímetros, primeiro a altura e depois a boca do
              vaso.
            </p>
            <p className={estilos.aviso}>Consulte a disponibilidade pelo WhatsApp.</p>
          </div>
          <div className={estilos.exemplo} aria-hidden="true">
            <span className={estilos.boca}>Boca</span>
            <span className={estilos.altura}>Altura</span>
            {mostrarVaso(
              VASO_DE_EXEMPLO.modelo,
              VASO_DE_EXEMPLO.pintura,
              VASO_DE_EXEMPLO.tamanho,
            )}
          </div>
        </section>

        <section className={estilos.grupos} data-surgir>
          {GRUPOS_DE_TAMANHOS.map(({ id, nome, modelo, pintura, tamanhos }) => (
            <article key={id} className={estilos.grupo}>
              <h2>{nome}</h2>
              <ul>
                {tamanhos.map((tamanho) => (
                  <li key={tamanho.altura}>
                    {mostrarVaso(modelo, pintura, tamanho)}
                    <strong>
                      {tamanho.altura} × {tamanho.boca}
                    </strong>
                    {tamanho.comprimento && (
                      <span>{tamanho.comprimento} de comprimento</span>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      </main>
      <Contato />
    </>
  );
}
