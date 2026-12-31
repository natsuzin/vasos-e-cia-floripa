import { calcularFolha, type FormaDaFolha } from './calcularFolha';
import { FOLHAS, type Folha } from './folhas';
import { AREA_DA_FOLHA, type FotoDaFolha } from './fotosDasFolhas';
import {
  FRAGMENTO_DA_FOLHA,
  FRAGMENTO_DO_CABO,
  VERTICE_DA_FOLHA,
  VERTICE_DO_CABO,
} from './sombreadores';
import {
  criarMalha,
  criarPrograma,
  enviarTextura,
  type Malha,
  type Programa,
} from './webgl';

/** O canvas é maior que a foto do vaso, para as folhas poderem passar da borda. */
export const ALCANCE = 1.45;

const MALHA_DA_FOLHA = { colunas: 64, linhas: 48 };
const MALHA_DO_CABO = { colunas: 2, linhas: 48 };
const AREA_DO_CABO = { x0: -1, x1: 1, v0: 0, v1: 1 };

/** Limites do canvas, para não pesar em telas muito densas. */
const DENSIDADE_MAXIMA = 2;
const LADO_MAXIMO = 1600;

function normalizar([x, y, z]: [number, number, number]) {
  const tamanho = Math.hypot(x, y, z);
  return [x / tamanho, y / tamanho, z / tamanho] as const;
}

const LUZ = normalizar([-0.55, 0.62, 0.95]);

function abrirContexto(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) throw new Error('WebGL 2 indisponível');

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LESS);
  gl.clearColor(0, 0, 0, 0);
  return gl;
}

/** Liga o programa e envia o que o cabo e a folha têm em comum. */
function usarPrograma(
  gl: WebGL2RenderingContext,
  { programa, local }: Programa,
  { maturidade, claridade, sombra }: FormaDaFolha['aparencia'],
) {
  gl.useProgram(programa);
  gl.uniform3f(local('uLuz'), ...LUZ);
  gl.uniform1f(local('uAlcance'), ALCANCE);
  gl.uniform1f(local('uMaturidade'), maturidade);
  gl.uniform1f(local('uClaridade'), claridade);
  gl.uniform1f(local('uForcaDaSombra'), sombra);
}

function enviarCabo(
  gl: WebGL2RenderingContext,
  { local }: Programa,
  { cabo }: FormaDaFolha,
  indice: number,
) {
  gl.uniform3f(local('uBase'), cabo.origem.x, cabo.origem.y, cabo.origem.z);
  gl.uniform1f(local('uAzimute'), cabo.azimute);
  gl.uniform2f(local('uElevacao'), ...cabo.elevacao);
  gl.uniform1f(local('uTamanho'), cabo.tamanho);
  gl.uniform1f(local('uGrossura'), cabo.grossura);
  gl.uniform1f(local('uCurva'), cabo.curva);
  gl.uniform1f(local('uSemente'), indice * 3.7);
}

function enviarLamina(
  gl: WebGL2RenderingContext,
  { local }: Programa,
  { cabo: { encontro }, lamina, aparencia }: FormaDaFolha,
  folha: Folha,
  indice: number,
) {
  const { x0, x1, v0, v1 } = AREA_DA_FOLHA;
  gl.uniform4f(local('uArea'), x0, x1, v0, v1);
  gl.uniform3f(local('uBase'), encontro.x, encontro.y, encontro.z);
  gl.uniform1f(local('uAzimute'), lamina.azimute);
  gl.uniform2f(local('uElevacao'), ...lamina.elevacao);
  gl.uniform1f(local('uTamanho'), lamina.tamanho);
  gl.uniform1f(local('uAbertura'), lamina.abertura);
  gl.uniform1f(local('uGiro'), lamina.giro);
  gl.uniform1f(local('uEspelho'), folha.espelhada ? -1 : 1);
  gl.uniform1f(local('uFase'), indice * 1.9);
  gl.uniform1f(local('uOndulacao'), 0.05);
  gl.uniform3f(local('uTom'), ...aparencia.tom);
}

/** A sombra vem antes da peça e cai sobre tudo o que já foi desenhado. */
function desenharComSombra(
  gl: WebGL2RenderingContext,
  { local }: Programa,
  malha: Malha,
) {
  gl.uniform1f(local('uSombra'), 1);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  // Primeiro acha o ponto mais escuro, depois pinta só ele.
  gl.colorMask(false, false, false, false);
  malha.desenhar();
  gl.colorMask(true, true, true, true);
  gl.depthFunc(gl.EQUAL);
  malha.desenhar();
  gl.depthFunc(gl.LESS);

  gl.uniform1f(local('uSombra'), 0);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  malha.desenhar();
}

export type Planta = ReturnType<typeof criarPlanta>;

/** Prepara a planta no canvas. Lança erro quando o aparelho não tem WebGL 2. */
export function criarPlanta(canvas: HTMLCanvasElement, fotos: FotoDaFolha[]) {
  const gl = abrirContexto(canvas);
  const programaDaFolha = criarPrograma(gl, VERTICE_DA_FOLHA, FRAGMENTO_DA_FOLHA);
  const programaDoCabo = criarPrograma(gl, VERTICE_DO_CABO, FRAGMENTO_DO_CABO);
  const malhaDaFolha = criarMalha(gl, MALHA_DA_FOLHA, AREA_DA_FOLHA);
  const malhaDoCabo = criarMalha(gl, MALHA_DO_CABO, AREA_DO_CABO);
  const texturas = fotos.map((foto) => enviarTextura(gl, foto));

  function ajustarTamanho() {
    const densidade = Math.min(window.devicePixelRatio || 1, DENSIDADE_MAXIMA);
    const lado = Math.min(LADO_MAXIMO, Math.round(canvas.clientWidth * densidade));
    if (lado === 0 || canvas.width === lado) return;
    canvas.width = lado;
    canvas.height = lado;
  }

  function desenhar(tempo: number) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    FOLHAS.forEach((folha, indice) => {
      const forma = calcularFolha(folha, indice, tempo);
      if (!forma) return;

      usarPrograma(gl, programaDoCabo, forma.aparencia);
      enviarCabo(gl, programaDoCabo, forma, indice);
      desenharComSombra(gl, programaDoCabo, malhaDoCabo);

      usarPrograma(gl, programaDaFolha, forma.aparencia);
      gl.bindTexture(gl.TEXTURE_2D, texturas[folha.foto]);
      enviarLamina(gl, programaDaFolha, forma, folha, indice);
      desenharComSombra(gl, programaDaFolha, malhaDaFolha);
    });
  }

  function apagar() {
    texturas.forEach((textura) => gl.deleteTexture(textura));
    malhaDaFolha.apagar();
    malhaDoCabo.apagar();
    gl.deleteProgram(programaDaFolha.programa);
    gl.deleteProgram(programaDoCabo.programa);
  }

  return { ajustarTamanho, desenhar, apagar };
}
