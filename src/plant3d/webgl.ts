import { misturar } from '@/utils/matematica';
import type { FotoDaFolha } from './fotosDasFolhas';

/** Em milissegundos. */
const INTERVALO_DE_ESPERA = 40;

/** Começa a montar o programa, sem esperar terminar. */
export function montarPrograma(
  gl: WebGL2RenderingContext,
  vertice: string,
  fragmento: string,
) {
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, vertice],
    [gl.FRAGMENT_SHADER, fragmento],
  ] as const) {
    const sombreador = gl.createShader(tipo);
    if (!sombreador) throw new Error('WebGL indisponível');
    gl.shaderSource(sombreador, codigo);
    gl.compileShader(sombreador);
    gl.attachShader(programa, sombreador);
    gl.deleteShader(sombreador);
  }
  gl.bindAttribLocation(programa, 0, 'aPosicao');
  gl.linkProgram(programa);

  const posicoes = new Map<string, WebGLUniformLocation | null>();
  const local = (nome: string) => {
    if (!posicoes.has(nome)) posicoes.set(nome, gl.getUniformLocation(programa, nome));
    return posicoes.get(nome) ?? null;
  };
  return { programa, local };
}

export type Programa = ReturnType<typeof montarPrograma>;

function conferirPrograma(gl: WebGL2RenderingContext, { programa }: Programa) {
  if (gl.getProgramParameter(programa, gl.LINK_STATUS)) return;
  const erros = gl
    .getAttachedShaders(programa)
    ?.map((sombreador) => gl.getShaderInfoLog(sombreador));
  throw new Error(`Falha ao montar a cena 3D: ${erros?.join('\n')}`);
}

/** Monta o programa e espera terminar. */
export function criarPrograma(
  gl: WebGL2RenderingContext,
  vertice: string,
  fragmento: string,
) {
  const programa = montarPrograma(gl, vertice, fragmento);
  conferirPrograma(gl, programa);
  return programa;
}

/** Espera os programas sem travar a página, nos navegadores que sabem avisar. */
export async function esperarProgramas(
  gl: WebGL2RenderingContext,
  programas: Programa[],
) {
  const aviso = gl.getExtension('KHR_parallel_shader_compile');
  const montando = ({ programa }: Programa) =>
    aviso && gl.getProgramParameter(programa, aviso.COMPLETION_STATUS_KHR) === false;
  while (programas.some(montando)) {
    await new Promise((continuar) => setTimeout(continuar, INTERVALO_DE_ESPERA));
  }
  programas.forEach((programa) => conferirPrograma(gl, programa));
}
export type Malha = ReturnType<typeof criarMalha>;

interface Limites {
  x0: number;
  x1: number;
  v0: number;
  v1: number;
}

/** Grade de triângulos que cobre os `limites`, com `colunas` por `linhas`. */
export function criarMalha(
  gl: WebGL2RenderingContext,
  { colunas, linhas }: { colunas: number; linhas: number },
  { x0, x1, v0, v1 }: Limites,
) {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let linha = 0; linha <= linhas; linha++) {
    for (let coluna = 0; coluna <= colunas; coluna++) {
      vertices.push(misturar(x0, x1, coluna / colunas), misturar(v0, v1, linha / linhas));
      if (linha < linhas && coluna < colunas) {
        const a = linha * (colunas + 1) + coluna;
        const b = a + colunas + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const objeto = gl.createVertexArray();
  gl.bindVertexArray(objeto);
  const memoriaDosVertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, memoriaDosVertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const memoriaDosIndices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, memoriaDosIndices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  return {
    desenhar() {
      gl.bindVertexArray(objeto);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    apagar() {
      gl.deleteVertexArray(objeto);
      gl.deleteBuffer(memoriaDosVertices);
      gl.deleteBuffer(memoriaDosIndices);
    },
  };
}

export function enviarTextura(
  gl: WebGL2RenderingContext,
  { tamanho, pontos }: FotoDaFolha,
) {
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    tamanho,
    tamanho,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    pontos,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return textura;
}
