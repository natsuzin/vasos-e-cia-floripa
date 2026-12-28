import { useSyncExternalStore } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

function observar(aoMudar: () => void) {
  const consulta = window.matchMedia(CONSULTA);
  consulta.addEventListener('change', aoMudar);
  return () => consulta.removeEventListener('change', aoMudar);
}

/** `true` quando a pessoa pediu menos animações no sistema dela. */
export function useMovimentoReduzido() {
  return useSyncExternalStore(observar, () => window.matchMedia(CONSULTA).matches);
}
