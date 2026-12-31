import type { FotoDaFolha } from '@/plant3d/fotosDasFolhas';
import {
  enviarTextura,
  esperarProgramas,
  montarPrograma,
  type Programa,
} from '@/plant3d/webgl';
import { emLinear, lerCor, type Cor } from '@/pots3d/cores';
import type { Modelo } from './especies';
import { NUMEROS_POR_VERTICE, type Geometria } from './geometria';
import { MEDIDAS_DAS_PELES, PELES } from './peles';
import {
  FRAGMENTO_DA_LUZ,
  FRAGMENTO_DA_PLANTA,
  LIMITE_DE_MATERIAIS,
  PADROES,
  VERTICE_DA_LUZ,
  VERTICE_DA_PLANTA,
} from './sombreadores';

/** Folhas finas precisam de um pouco mais de pontos que a tela tem, para não serrilhar. */
const limitarNitidez = (daTela: number) => Math.min(1.5, Math.max(1.25, daTela));
const LADO_DA_SOMBRA = 1536;
/** Misturada ao fundo a partir daqui, a planta nem é desenhada. */
const QUASE_INVISIVEL = 0.97;
/** Onde fica a boca do vaso na cena. Embaixo dela, a parede vai sumindo. */
const ALTURA_DA_BOCA = 0.17;
const LUZ = [-0.46, 0.72, 0.52];

export interface PlantaNaCena {
  modelo: Modelo;
  /** Posição na cena: lado e profundidade. */
  x: number;
  z: number;
  /** Altura da terra. Sem ela, fica na altura do desfile. */
  y?: number;
  tamanho: number;
  /** Em radianos. */
  giro: number;
  /** Força com que as folhas se mexem. Sem ela, vale 1. */
  brisa?: number;
  /** Quanto ela se mistura ao fundo, de 0 a 1. */
  distante: number;
}

type Vetor = [number, number, number];

const unitario = ([x, y, z]: number[]): Vetor => {
  const tamanho = Math.hypot(x, y, z);
  return [x / tamanho, y / tamanho, z / tamanho];
};

/** Vira a cena para o lado de onde vem a luz. Escrita por colunas, como o WebGL pede. */
function virarParaALuz(luz: Vetor) {
  const lado = unitario([luz[2], 0, -luz[0]]);
  const cima = [
    luz[1] * lado[2] - luz[2] * lado[1],
    luz[2] * lado[0] - luz[0] * lado[2],
    luz[0] * lado[1] - luz[1] * lado[0],
  ];
  return [0, 1, 2].flatMap((eixo) => [lado[eixo], cima[eixo], luz[eixo]]);
}

function enviarGeometria(gl: WebGL2RenderingContext, geometria: Geometria) {
  const { vertices, indices } = geometria;
  const objeto = gl.createVertexArray();
  gl.bindVertexArray(objeto);
  const memorias = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, memorias[0]);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, memorias[1]);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  // Posição, normal, malha e aparência, na ordem de `geometria.ts`.
  let inicio = 0;
  [3, 3, 2, 4].forEach((quantos, local) => {
    gl.enableVertexAttribArray(local);
    gl.vertexAttribPointer(
      local,
      quantos,
      gl.FLOAT,
      false,
      NUMEROS_POR_VERTICE * 4,
      inicio * 4,
    );
    inicio += quantos;
  });
  gl.bindVertexArray(null);
  return {
    desenhar() {
      gl.bindVertexArray(objeto);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_INT, 0);
    },
    apagar() {
      gl.deleteVertexArray(objeto);
      memorias.forEach((memoria) => gl.deleteBuffer(memoria));
    },
  };
}

/** Desenho visto da luz: guarda o que ela enxerga primeiro. O resto fica na sombra. */
function criarMapaDaSombra(gl: WebGL2RenderingContext) {
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, LADO_DA_SOMBRA, LADO_DA_SOMBRA);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const quadro = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, quadro);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, textura, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { textura, quadro };
}

interface FotoParaEnviar {
  textura: WebGLTexture;
  unidade: number;
  imagem: HTMLImageElement;
}

/** Espelhada para os lados, a foto dá a volta na peça sem emenda. */
function enviarFoto(gl: WebGL2RenderingContext, foto: FotoParaEnviar) {
  gl.activeTexture(foto.unidade);
  gl.bindTexture(gl.TEXTURE_2D, foto.textura);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto.imagem);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
}

/** Uma camada por pele, para a cor de uma não vazar para a vizinha. */
function enviarPeles(
  gl: WebGL2RenderingContext,
  textura: WebGLTexture,
  imagem: HTMLImageElement,
) {
  const { largura, altura, total } = MEDIDAS_DAS_PELES;
  const tela = document.createElement('canvas');
  tela.width = largura;
  tela.height = altura;
  const pincel = tela.getContext('2d', { willReadFrequently: true });
  if (!pincel) throw new Error('Canvas 2D indisponível');

  const alvo = gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(alvo, textura);
  const niveis = Math.floor(Math.log2(altura)) + 1;
  gl.texStorage3D(alvo, niveis, gl.RGBA8, largura, altura, total);
  // A ponta da folha fica em cima na imagem e em v = 1 na malha.
  pincel.setTransform(1, 0, 0, -1, 0, altura);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (let i = 0; i < total; i++) {
    pincel.clearRect(0, 0, largura, altura);
    pincel.drawImage(imagem, i * largura, 0, largura, altura, 0, 0, largura, altura);
    gl.texSubImage3D(
      alvo,
      0,
      0,
      0,
      i,
      largura,
      altura,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      tela,
    );
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(alvo);
  gl.texParameteri(alvo, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(alvo, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
}

/** Prepara o canvas para desenhar as plantas. Lança erro sem WebGL 2. */
export function criarPlantas(tela: HTMLCanvasElement) {
  const contexto = tela.getContext('webgl2', { antialias: true });
  if (!contexto) throw new Error('WebGL 2 indisponível');
  const gl = contexto;

  const programas = {
    planta: montarPrograma(gl, VERTICE_DA_PLANTA, FRAGMENTO_DA_PLANTA),
    luz: montarPrograma(gl, VERTICE_DA_LUZ, FRAGMENTO_DA_LUZ),
  };
  const sombra = criarMapaDaSombra(gl);
  let foto: WebGLTexture | null = null;
  const casca = gl.createTexture();
  const mancha = gl.createTexture();
  const peles = gl.createTexture();
  const malhas = new Map<Modelo, ReturnType<typeof enviarGeometria>>();
  const luz = unitario(LUZ);
  const paraALuz = virarParaALuz(luz);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const proporcao = () => tela.width / tela.height;

  const usar = ({ programa, local }: Programa, item: PlantaNaCena, tempo: number) => {
    gl.useProgram(programa);
    gl.uniform3f(local('uLugar'), item.x, item.y ?? ALTURA_DA_BOCA, item.z);
    gl.uniform1f(local('uGiro'), item.giro);
    gl.uniform1f(local('uBalanco'), 0);
    gl.uniform1f(local('uTamanho'), item.tamanho);
    gl.uniform1f(local('uProporcao'), proporcao());
    gl.uniform1f(local('uTempo'), tempo);
    gl.uniform1f(local('uBrisa'), item.brisa ?? 1);
    gl.uniformMatrix3fv(local('uParaALuz'), false, paraALuz);
    gl.uniform1i(local('uFoto'), 0);
    gl.uniform1i(local('uSombra'), 1);
    gl.uniform1i(local('uCasca'), 2);
    gl.uniform1i(local('uPeles'), 3);
    gl.uniform1i(local('uMancha'), 4);
  };

  const enviarMateriais = ({ local }: Programa, { materiais }: Modelo) => {
    const dados = new Float32Array(LIMITE_DE_MATERIAIS * 4);
    const cores = new Float32Array(LIMITE_DE_MATERIAIS * 3);
    const detalhes = new Float32Array(LIMITE_DE_MATERIAIS * 3);
    const quais = new Float32Array(LIMITE_DE_MATERIAIS * 2);
    materiais.forEach((material, i) => {
      const { padrao, cor, detalhe = cor, brilho = 0.2, desenho = 0 } = material;
      dados.set([PADROES[padrao], brilho, desenho, material.translucida ?? 0], i * 4);
      if (material.pele) quais.set(PELES[material.pele], i * 2);
      cores.set(emLinear(lerCor(cor)), i * 3);
      detalhes.set(emLinear(lerCor(detalhe)), i * 3);
    });
    gl.uniform4fv(local('uDados'), dados);
    gl.uniform2fv(local('uQuais'), quais);
    gl.uniform3fv(local('uCor'), cores);
    gl.uniform3fv(local('uDetalhe'), detalhes);
  };

  const desenharPlanta = (item: PlantaNaCena, fundo: Cor, tempo: number) => {
    const malha = malhas.get(item.modelo);
    if (!malha || item.distante > QUASE_INVISIVEL) return;

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sombra.quadro);
    gl.viewport(0, 0, LADO_DA_SOMBRA, LADO_DA_SOMBRA);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, foto);
    usar(programas.luz, item, tempo);
    enviarMateriais(programas.luz, item.modelo);
    malha.desenhar();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, sombra.textura);

    // A parede do vaso é a última peça da malha e se mistura ao que já está atrás.
    gl.enable(gl.BLEND);
    const { local } = programas.planta;
    usar(programas.planta, item, tempo);
    enviarMateriais(programas.planta, item.modelo);
    gl.uniform3fv(local('uLuz'), luz);
    gl.uniform3fv(local('uFundo'), fundo);
    gl.uniform1f(local('uDistante'), item.distante);
    malha.desenhar();
  };

  return {
    proporcao,
    /** Os sombreadores são montados em segundo plano. Só desenhe depois disto. */
    ficarPronto: () => esperarProgramas(gl, Object.values(programas)),
    receberModelo(modelo: Modelo, geometria: Geometria) {
      if (!gl.isContextLost()) malhas.set(modelo, enviarGeometria(gl, geometria));
    },
    /** Folha de verdade, usada na costela-de-adão. */
    receberFoto(fotoDaFolha: FotoDaFolha) {
      gl.activeTexture(gl.TEXTURE0);
      foto = enviarTextura(gl, fotoDaFolha);
    },
    /** Cascas tiradas das fotos dos troncos. */
    receberCascas(imagem: HTMLImageElement) {
      enviarFoto(gl, { textura: casca, unidade: gl.TEXTURE2, imagem });
    },
    /** Manchas do vaso marmorizado. */
    receberMancha(imagem: HTMLImageElement) {
      enviarFoto(gl, { textura: mancha, unidade: gl.TEXTURE4, imagem });
    },
    receberPeles(imagem: HTMLImageElement) {
      enviarPeles(gl, peles, imagem);
    },
    /** `moldura` é o elemento em que o desenho vai aparecer. */
    ajustarTamanho(moldura: HTMLElement = tela) {
      const nitidez = limitarNitidez(window.devicePixelRatio);
      const largura = Math.max(1, Math.round(moldura.clientWidth * nitidez));
      const altura = Math.max(1, Math.round(moldura.clientHeight * nitidez));
      if (tela.width === largura && tela.height === altura) return;
      tela.width = largura;
      tela.height = altura;
    },
    /** As de trás vêm primeiro na lista. As que ainda não têm modelo ficam de fora. */
    desenhar(itens: PlantaNaCena[], fundo: Cor, tempo: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      itens.forEach((item) => desenharPlanta(item, fundo, tempo));
    },
    /** Mantém o que já está no canvas, como o vaso em que a planta fica. */
    desenharPorCima: desenharPlanta,
    apagar() {
      malhas.forEach((malha) => malha.apagar());
      gl.deleteTexture(foto);
      [casca, mancha, peles].forEach((textura) => gl.deleteTexture(textura));
      gl.deleteTexture(sombra.textura);
      gl.deleteFramebuffer(sombra.quadro);
      Object.values(programas).forEach(({ programa }) => gl.deleteProgram(programa));
    },
  };
}
