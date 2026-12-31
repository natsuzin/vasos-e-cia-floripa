import { SECOES } from '@/config/navegacao';
import { ETAPAS } from '@/data/etapas';
import estilos from './ComoFunciona.module.css';

export function ComoFunciona() {
  return (
    <section className={estilos.secao} id={SECOES.comoFunciona}>
      <div className={estilos.introducao} data-surgir>
        <h2>Da conversa até o seu espaço</h2>
        <p>Você escolhe com a nossa ajuda e recebe tudo montado!</p>
      </div>
      <ol className={estilos.etapas} data-surgir="depois">
        {ETAPAS.map(({ titulo, descricao }) => (
          <li key={titulo}>
            <h3>{titulo}</h3>
            <p>{descricao}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
