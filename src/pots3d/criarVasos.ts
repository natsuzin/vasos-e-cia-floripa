import type { FormaDoVaso, PinturaDoVaso } from '@/data/vasos';
import {
  criarMalha,
  esperarProgramas,
  montarPrograma,
  type Programa,
} from '@/plant3d/webgl';
import { caminhoDaImagem } from '@/utils/imagens';
import { emRadianos } from '@/utils/matematica';
import { emLinear, lerCor, type Cor } from './cores';
import {
  ESPESSURA_DA_BORDA,
  FRAGMENTO_DA_SOMBRA,
  FRAGMENTO_DO_VASO,
  METADE_DA_JARDINEIRA,
  VERTICE_DA_SOMBRA,
  VERTICE_DO_VASO,
} from './sombreadores';

/** Manchas tiradas da foto de um vaso marmorizado da loja. */
const FOTO_DO_MARMORE = caminhoDaImagem('textures/marmore.webp');
const NITIDEZ_MAXIMA = 1.5;
const CONTORNOS = { redondo: 0, jardineira: 1 };
const RELEVOS = { liso: 0, riscado: 1, espiral: 2 };
const QUINA_PADRAO = 0.025;
const BRILHO_PADRAO = 0.3;
/** Quanto os pés levantam o vaso, até que parte da altura sobem e quanto entram nele. */
const PES = { vao: 0.26, subida: 0.62, encaixe: 0.037 };

/** Tinta de um vaso, pronta para misturar com outra na troca de cor. */
export interface Tinta {
  cor: Cor;
  detalhe: Cor;
  granito: number;
  marmore: number;
}

export function criarTinta({ cor, detalhe, acabamento }: PinturaDoVaso): Tinta {
  return {
    cor: emLinear(lerCor(cor)),
    detalhe: emLinear(lerCor(detalhe ?? cor)),
    granito: Number(acabamento === 'granito'),
    marmore: Number(acabamento === 'marmore'),
  };
}

export interface VasoNaCena {
  forma: FormaDoVaso;
  tinta: Tinta;
  /** Posição na cena: lado e profundidade. */
  x: number;
  z: number;
  tamanho: number;
  /** Giro e balanço, em radianos. */
  giro: number;
  balanco: number;
  /** Quanto ele se mistura ao fundo, de 0 a 1. */
  distante: number;
}

/** Raio de dentro da boca e a altura dela, contando os pés. */
export const medirBoca = ({ raios, altura, comPes }: FormaDoVaso) => ({
  raio: raios[3] - ESPESSURA_DA_BORDA,
  altura: altura + (comPes ? PES.vao : 0),
});

/** Onde ficam os pés, encaixados na parede em volta do vaso. */
function posicoesDosPes({ raios, contorno, grossuraDosPes = 1 }: FormaDoVaso) {
  const raio = Math.max(...raios) - PES.encaixe * grossuraDosPes;
  if (contorno === 'jardineira') {
    return [-1, 1].flatMap((lado) =>
      [-1, 1].map((frente) => [lado * METADE_DA_JARDINEIRA, frente * raio]),
    );
  }
  return [45, 135, 225, 315].map((graus) => [
    raio * Math.cos(emRadianos(graus)),
    raio * Math.sin(emRadianos(graus)),
  ]);
}

/** Textura que começa clara e recebe a foto quando ela termina de carregar. */
function criarTexturaDaFoto(
  gl: WebGL2RenderingContext,
  endereco: string,
  aoCarregar: () => void,
) {
  const textura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  const claro = new Uint8Array([255, 255, 255, 255]);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, claro);
  // Espelhada, a foto dá a volta no vaso sem emenda.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const foto = new Image();
  const enviar = () => {
    if (gl.isContextLost() || !gl.isTexture(textura)) return;
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    aoCarregar();
  };
  foto.src = endereco;
  // Decodificar antes de enviar evita parar a página. Sem a foto, o vaso fica claro.
  foto.decode().then(enviar, console.warn);
  return textura;
}

/** Desenha os vasos no canvas. `aoCarregar` avisa quando a textura fica pronta. */
export function criarVasos(tela: HTMLCanvasElement, aoCarregar: () => void) {
  const contexto = tela.getContext('webgl2', { antialias: true });
  if (!contexto) throw new Error('WebGL 2 indisponível');
  const gl = contexto;

  const limites = { x0: 0, x1: 1, v0: 0, v1: 1.5 };
  const malha = criarMalha(gl, { colunas: 200, linhas: 200 }, limites);
  const malhaSimples = criarMalha(gl, { colunas: 14, linhas: 6 }, limites);
  const vaso = montarPrograma(gl, VERTICE_DO_VASO, FRAGMENTO_DO_VASO);
  const sombra = montarPrograma(gl, VERTICE_DA_SOMBRA, FRAGMENTO_DA_SOMBRA);
  const marmore = criarTexturaDaFoto(gl, FOTO_DO_MARMORE, aoCarregar);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const proporcao = () => tela.width / tela.height;

  const posicionar = ({ local }: Programa, item: VasoNaCena) => {
    gl.uniform3f(local('uLugar'), item.x, 0, item.z);
    gl.uniform1f(local('uGiro'), item.giro + emRadianos(item.forma.giro ?? 0));
    gl.uniform1f(local('uBalanco'), item.balanco);
    gl.uniform1f(local('uTamanho'), item.tamanho);
    gl.uniform1f(local('uProporcao'), proporcao());
  };

  const desenharSombra = (item: VasoNaCena) => {
    const { raios, contorno, comPes } = item.forma;
    const { local } = sombra;
    posicionar(sombra, item);
    gl.uniform1f(local('uRaio'), raios[0]);
    gl.uniform1f(local('uReta'), contorno === 'jardineira' ? METADE_DA_JARDINEIRA : 0);
    gl.uniform1f(local('uForca'), (1 - item.distante) * (comPes ? 0.65 : 1));
    malhaSimples.desenhar();
  };

  const desenharVaso = (item: VasoNaCena, fundo: Cor) => {
    const { forma, tinta } = item;
    const { local } = vaso;
    posicionar(vaso, item);
    gl.uniform3fv(local('uFundo'), fundo);
    gl.uniform1f(local('uDistante'), item.distante);
    gl.uniform3fv(local('uCor'), tinta.cor);
    gl.uniform3fv(local('uDetalhe'), tinta.detalhe);
    gl.uniform1f(local('uGranito'), tinta.granito);
    gl.uniform1f(local('uMarmore'), tinta.marmore);
    gl.uniform1f(local('uBrilho'), forma.brilho ?? BRILHO_PADRAO);
    gl.uniform4fv(local('uRaios'), forma.raios);
    gl.uniform1f(local('uQuina'), forma.quina ?? QUINA_PADRAO);
    gl.uniform1i(local('uContorno'), CONTORNOS[forma.contorno ?? 'redondo']);
    gl.uniform1i(local('uRelevo'), RELEVOS[forma.relevo ?? 'liso']);
    gl.uniform1f(local('uAltura'), forma.altura);
    gl.uniform3f(local('uEncaixe'), 0, forma.comPes ? PES.vao : 0, 0);
    gl.uniform1i(local('uPe'), 0);
    gl.uniform1f(local('uGrossura'), forma.grossuraDosPes ?? 1);
    gl.uniform1f(local('uParede'), Math.max(...forma.raios));
    gl.uniform1f(local('uRasgo'), forma.comPes ? forma.altura * PES.subida : 0);
    malha.desenhar();

    if (!forma.comPes) return;
    gl.uniform1i(local('uPe'), 1);
    gl.uniform1i(local('uRelevo'), RELEVOS.liso);
    gl.uniform1f(local('uAltura'), PES.vao + forma.altura * PES.subida);
    posicoesDosPes(forma).forEach(([x, z]) => {
      gl.uniform3f(local('uEncaixe'), x, 0, z);
      malhaSimples.desenhar();
    });
  };

  return {
    proporcao,
    /** Os sombreadores são montados em segundo plano. Só desenhe depois disto. */
    ficarPronto: () => esperarProgramas(gl, [vaso, sombra]),
    /** Fica com a resolução do quadro em que o desenho vai aparecer. */
    ajustarTamanho(quadro = tela) {
      const nitidez = Math.min(window.devicePixelRatio, NITIDEZ_MAXIMA);
      const largura = Math.max(1, Math.round(quadro.clientWidth * nitidez));
      const altura = Math.max(1, Math.round(quadro.clientHeight * nitidez));
      if (tela.width === largura && tela.height === altura) return;
      tela.width = largura;
      tela.height = altura;
    },
    desenhar(itens: VasoNaCena[], fundo: Cor) {
      gl.viewport(0, 0, tela.width, tela.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.useProgram(sombra.programa);
      itens.forEach(desenharSombra);

      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(vaso.programa);
      // As plantas usam o mesmo canvas na página de cuidados e trocam a textura.
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, marmore);
      itens.forEach((item) => desenharVaso(item, fundo));
    },
    apagar() {
      malha.apagar();
      malhaSimples.apagar();
      gl.deleteTexture(marmore);
      gl.deleteProgram(vaso.programa);
      gl.deleteProgram(sombra.programa);
    },
  };
}
