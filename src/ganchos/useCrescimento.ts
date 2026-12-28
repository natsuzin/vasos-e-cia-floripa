import { useCallback, useEffect, useState } from 'react';
import { CRESCIMENTO } from '@/configuracao/animacoes';
import { useMovimentoReduzido } from '@/ganchos/useMovimentoReduzido';
import { precarregarImagem } from '@/utilitarios/imagens';

const VASO_VAZIO = 0;

/** Controla qual etapa da planta aparece, do vaso vazio até a planta adulta. */
export function useCrescimento(enderecosDasEtapas: string[]) {
  const [etapa, setEtapa] = useState(VASO_VAZIO);
  const [imagensProntas, setImagensProntas] = useState(false);
  const movimentoReduzido = useMovimentoReduzido();

  const ultimaEtapa = enderecosDasEtapas.length;
  const etapaVisivel = movimentoReduzido ? ultimaEtapa : etapa;
  const terminou = etapaVisivel === ultimaEtapa;

  useEffect(() => {
    let ativo = true;
    Promise.all(enderecosDasEtapas.map(precarregarImagem)).then(() => {
      if (ativo) setImagensProntas(true);
    });
    return () => {
      ativo = false;
    };
  }, [enderecosDasEtapas]);

  useEffect(() => {
    if (!imagensProntas || terminou) return;
    const espera =
      etapa === VASO_VAZIO ? CRESCIMENTO.esperaInicialMs : CRESCIMENTO.intervaloMs;
    const temporizador = setTimeout(() => setEtapa(etapa + 1), espera);
    return () => clearTimeout(temporizador);
  }, [etapa, imagensProntas, terminou]);

  const recomecar = useCallback(() => setEtapa(VASO_VAZIO), []);

  return { etapa: etapaVisivel, terminou, podeRepetir: !movimentoReduzido, recomecar };
}
