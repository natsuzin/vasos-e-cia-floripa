/** Evita um salto na animação quando o navegador engasga ou a aba volta. */
const PASSO_MAXIMO = 0.1;

/** Chama `aoAvancar` a cada quadro, com os segundos passados desde o anterior. */
export function criarRepeticao(aoAvancar: (passo: number) => void) {
  let quadro = 0;
  let anterior: number | null = null;

  const repetir = (agora: number) => {
    const passo = Math.min(PASSO_MAXIMO, (agora - (anterior ?? agora)) / 1000);
    anterior = agora;
    aoAvancar(passo);
    quadro = requestAnimationFrame(repetir);
  };

  return {
    iniciar() {
      quadro = requestAnimationFrame(repetir);
    },
    parar() {
      cancelAnimationFrame(quadro);
      anterior = null;
    },
  };
}
