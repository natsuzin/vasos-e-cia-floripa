/** Posição da rolagem guardada nesta aba, uma para cada página. */
const chave = () => `rolagem:${window.location.pathname}`;

function voltouParaAPagina() {
  const [navegacao] = performance.getEntriesByType('navigation');
  const tipo = (navegacao as PerformanceNavigationTiming | undefined)?.type;
  return tipo === 'reload' || tipo === 'back_forward';
}

export function guardarPosicao() {
  sessionStorage.setItem(chave(), String(window.scrollY));
}

/**
 * Onde a pessoa estava antes de atualizar ou voltar, ou `null` se ela acabou de chegar. O
 * navegador faria isso sozinho, mas tenta antes de a página estar montada e pode errar.
 */
export function posicaoGuardada() {
  if (!voltouParaAPagina()) return null;
  const posicao = sessionStorage.getItem(chave());
  return posicao === null ? null : Number(posicao);
}
