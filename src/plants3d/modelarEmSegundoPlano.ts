import type { IdDaPlanta } from '@/data/cuidados';
import { ESPECIES, type OpcoesDeModelagem } from './especies';
import type { Geometria } from './geometria';

export interface PedidoDeModelo extends OpcoesDeModelagem {
  id: IdDaPlanta;
}

export interface ModeloPronto {
  id: IdDaPlanta;
  geometria: Geometria;
}

/** Monta a planta pedida fora da página principal, para a animação não engasgar. */
self.onmessage = ({ data: { id, ...opcoes } }: MessageEvent<PedidoDeModelo>) => {
  const geometria = ESPECIES[id].modelar(opcoes);
  const pronto: ModeloPronto = { id, geometria };
  self.postMessage(pronto, {
    transfer: [geometria.vertices.buffer, geometria.indices.buffer],
  });
};
