import { CAMERA, RUIDO } from '@/pots3d/sombreadores';

/** Quantos materiais uma planta pode ter. */
export const LIMITE_DE_MATERIAIS = 8;

/** O jeito de pintar cada peça. O número é o que o sombreador recebe. */
export const PADROES = {
  /** Nervura no meio e outras saindo dela para os lados. */
  nervurada: 0,
  /** Riscos finos ao longo da folha, como nas palmeiras. */
  fita: 1,
  /** Faixas claras e escuras, com a borda amarela. */
  espada: 2,
  /** Manchas claras irregulares a partir da borda. */
  manchada: 3,
  casca: 4,
  petala: 5,
  /** Cor e recorte tirados da foto de uma folha real. */
  foto: 6,
  caule: 7,
  terra: 8,
  /** Casca tirada da foto de um tronco. `desenho` escolhe qual: 0 ou 1. */
  cascaReal: 9,
  /** Pedrinhas de argila, porosas. */
  argila: 10,
  /** Vasos da loja, que somem em degradê para baixo. */
  granito: 11,
  marmore: 12,
  /** Pele tirada da foto de uma folha real. Veja `peles.ts`. */
  pele: 13,
  /** Caule fino e lenhoso, com marcas das folhas que caíram. */
  tronquinho: 14,
  /** Resto de folha cortada, no tronco das palmeiras. `desenho` é o comprimento dele. */
  toco: 15,
  /** Casca em anéis lascados, um sobre o outro. `desenho` é quantos cabem em uma unidade. */
  escamada: 16,
  /** Folha rija e lisa, com veios finos ao comprido e a beirada clara. */
  lamina: 17,
  /** Folha mole, com uma faixa clara no meio e riscos ao comprido, como a da dracena. */
  listrada: 18,
  /** Cana de palmeira: castanha na terra, dourada no meio e verde em cima, com anéis. */
  cana: 19,
  /** Caule embrulhado em fibra peluda, como o da ráfia. `desenho` é quantas bainhas. */
  fibrosa: 20,
  /** Folha brilhante, com nervuras fundas que saem do meio e se curvam para a ponta. */
  plissada: 21,
  /** Espiga do meio da flor, coberta de grãozinhos. */
  espiga: 22,
  /** Tira de folha em leque, com pregas ao comprido. `desenho` é quantas de cada lado. */
  pregueada: 23,
} as const;

const VER_DA_LUZ = `
uniform mat3 uParaALuz;

/** Posição no desenho que a luz enxerga, de 0 a 1. */
vec3 verDaLuz(vec3 p) {
  vec3 q = uParaALuz * (p - vec3(0.0, 0.8, 0.0));
  return vec3(q.xy / 1.35, -q.z / 3.0) * 0.5 + 0.5;
}
`;

/** Folhas mexendo de leve, como se houvesse uma brisa. */
const PLANTA = `
uniform float uTempo;
uniform float uBrisa;

vec3 balancar(vec3 p, float solta) {
  float alto = max(p.y, 0.0);
  float fase = uTempo * 1.1 + p.x * 2.3 + p.z * 1.7;
  vec3 parada = p;
  p.x += (0.006 * alto * alto + 0.007 * solta) * sin(fase);
  p.z += (0.004 * alto * alto + 0.006 * solta) * sin(fase * 1.23 + 1.0);
  p.y += 0.004 * solta * sin(fase * 1.7 + p.x * 9.0);
  return mix(parada, p, uBrisa);
}

`;

const CABECALHO = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
precision highp sampler2DArray;
`;

const ENTRADAS = `
layout(location = 0) in vec3 aPosicao;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aMalha;
layout(location = 3) in vec4 aAparencia;
`;

export const VERTICE_DA_PLANTA = `${CABECALHO}
${ENTRADAS}
out vec3 vPosicao;
out vec3 vSolida;
out vec3 vNormal;
out vec2 vMalha;
flat out float vTom;
out float vClaridade;
flat out int vMaterial;
${CAMERA}
${PLANTA}
void main() {
  vSolida = aPosicao;
  vPosicao = girar(balancar(aPosicao, aAparencia.w));
  vNormal = girar(aNormal);
  vMalha = aMalha;
  vMaterial = int(aAparencia.x + 0.5);
  vTom = aAparencia.y;
  vClaridade = aAparencia.z;
  gl_Position = projetar(vPosicao * uTamanho + uLugar);
}
`;

/** Recorte da folha tirado da foto. A nervura fica no meio e o cabo em cima. */
const RECORTE = `
uniform sampler2D uFoto;
uniform vec4 uDados[${LIMITE_DE_MATERIAIS}];

vec4 lerFoto(vec2 malha) {
  return texture(uFoto, vec2(0.5 + malha.x * 0.36, 0.13 + malha.y * 0.82));
}

uniform sampler2DArray uPeles;
/** Primeira pele de cada material e quantas ele tem. */
uniform vec2 uQuais[${LIMITE_DE_MATERIAIS}];

/** Cada folha usa uma das peles do material, às vezes espelhada. */
vec4 lerPele(vec2 malha, float tom, int material) {
  float sorte = fract(tom * 57.31 + 0.137);
  float qual = uQuais[material].x + floor(sorte * uQuais[material].y);
  float lado = fract(tom * 131.7) < 0.5 ? -1.0 : 1.0;
  vec4 pele = texture(uPeles, vec3(0.5 + 0.48 * lado * malha.x, malha.y, qual));
  return vec4(pele.rgb / max(pele.a, 0.01), pele.a);
}
`;

export const VERTICE_DA_LUZ = `${CABECALHO}
${ENTRADAS}
out vec2 vMalha;
flat out float vTom;
flat out int vMaterial;
${CAMERA}
${VER_DA_LUZ}
${PLANTA}
void main() {
  vMalha = aMalha;
  vMaterial = int(aAparencia.x + 0.5);
  vTom = aAparencia.y;
  gl_Position = vec4(verDaLuz(girar(balancar(aPosicao, aAparencia.w))) * 2.0 - 1.0, 1.0);
}
`;

export const FRAGMENTO_DA_LUZ = `${CABECALHO}
in vec2 vMalha;
flat in float vTom;
flat in int vMaterial;
${RECORTE}
void main() {
  int padrao = int(uDados[vMaterial].x);
  if (padrao == ${PADROES.foto} && lerFoto(vMalha).a < 0.5) discard;
  if (padrao == ${PADROES.pele} && lerPele(vMalha, vTom, vMaterial).a < 0.4) discard;
}
`;

/** Quanto da luz chega ao ponto, com a borda da sombra mais macia quanto maior o raio. */
const SOMBRA = `
${VER_DA_LUZ}
uniform sampler2DShadow uSombra;

float luzEm(vec3 p, float raio, float folga, int amostras) {
  vec3 q = verDaLuz(p);
  float giro = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) * 6.283;
  float soma = 0.0;
  for (int i = 0; i < amostras; i++) {
    float a = giro + float(i) * 2.4;
    vec2 desvio = vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / float(amostras)) * raio;
    soma += texture(uSombra, vec3(q.xy + desvio, q.z - folga));
  }
  return soma / float(amostras);
}
`;

export const FRAGMENTO_DA_PLANTA = `${CABECALHO}
in vec3 vPosicao;
in vec3 vSolida;
in vec3 vNormal;
in vec2 vMalha;
flat in float vTom;
in float vClaridade;
flat in int vMaterial;
out vec4 cor;
${RUIDO}
${RECORTE}
${SOMBRA}
uniform sampler2D uCasca;
uniform sampler2D uMancha;
uniform vec3 uCor[${LIMITE_DE_MATERIAIS}];
uniform vec3 uDetalhe[${LIMITE_DE_MATERIAIS}];
uniform vec3 uFundo;
uniform float uDistante;
uniform vec3 uLuz;

/** O vaso do desfile é maior que este. Assim os grãos ficam na mesma proporção. */
const float ESCALA_DO_VASO = 1.6;
const vec3 OLHO = normalize(vec3(0.0, 0.2, 1.0));

/** Inclina a normal conforme a altura do relevo muda na tela. */
vec3 marcar(vec3 normal, float altura) {
  vec3 dx = dFdx(vPosicao), dy = dFdy(vPosicao);
  vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
  float det = dot(dx, r1);
  vec3 desvio = sign(det) * (dFdx(altura) * r1 + dFdy(altura) * r2);
  return normalize(abs(det) * normal - clamp(desvio, -abs(det), abs(det)));
}

/** Foto da casca dando a volta no tronco. Espelhada, não mostra emenda. */
vec3 lerCasca(vec2 malha, float qual) {
  vec2 q = vec2(malha.x * 4.0, malha.y * 2.6);
  vec2 dentro = abs(fract(q * 0.5) * 2.0 - 1.0) * 0.94 + 0.03;
  vec2 escala = vec2(2.0, 1.3);
  return textureGrad(uCasca, vec2((dentro.x + qual) * 0.5, dentro.y),
    dFdx(malha) * escala, dFdy(malha) * escala).rgb;
}

float risco(float distancia, float largura) {
  float borda = fwidth(distancia) + 1e-4;
  return 1.0 - smoothstep(largura - borda, largura + borda, distancia);
}

/** A mesma luz do desfile de vasos, mais a sombra das folhas. */
vec3 iluminarVaso(vec3 tom, vec3 normal, float brilho, float luz, float ceuAberto) {
  float direta = smoothstep(-0.12, 1.0, dot(normal, uLuz)) * mix(0.4, 1.0, luz);
  float contraluz = max(dot(normal, normalize(vec3(0.9, 0.2, 0.3))), 0.0);
  vec3 total = vec3(1.0, 0.96, 0.89) * direta * 0.92
    + mix(vec3(0.2, 0.18, 0.155), vec3(0.42, 0.45, 0.49), normal.y * 0.5 + 0.5) * mix(0.55, 1.0, ceuAberto)
    + vec3(0.14, 0.15, 0.16) * contraluz + tom * 0.32 * (1.0 - direta);
  vec3 reflexo = reflect(-OLHO, normal);
  float janela = smoothstep(0.15, 0.85, dot(reflexo, normalize(vec3(-0.75, 0.3, 0.6))));
  float outraJanela = smoothstep(0.5, 0.95, dot(reflexo, normalize(vec3(0.95, 0.15, 0.1))));
  float foco = pow(max(dot(reflexo, uLuz), 0.0), mix(6.0, 30.0, brilho));
  float rasante = pow(1.0 - max(dot(normal, OLHO), 0.0), 4.0);
  return tom * total + brilho * mix(0.4, 1.0, luz)
    * (0.075 * janela + 0.05 * outraJanela + 0.1 * foco + 0.12 * rasante);
}

/** Como uma câmera: segura os claros e tira um pouco da cor. */
vec3 revelar(vec3 total) {
  total = total * (1.0 + total * 0.1) / (1.0 + total * 0.62);
  // Verde de planta tem mais amarelo e menos saturação que o da tela.
  total = mix(vec3(dot(total, vec3(0.3, 0.6, 0.1))), total, 0.86) * vec3(1.05, 1.0, 0.92);
  return total * 1.12;
}

void main() {
  vec4 dados = uDados[vMaterial];
  int padrao = int(dados.x);
  float brilho = dados.y, translucida = dados.w;
  float u = vMalha.x, v = vMalha.y, lado = abs(u);
  vec3 tom = uCor[vMaterial], detalhe = uDetalhe[vMaterial];
  vec3 normal = normalize(vNormal);
  if (!gl_FrontFacing) normal = -normal;
  float relevo = 0.0, alfa = 1.0;
  bool vaso = false;

  if (padrao == ${PADROES.nervurada}) {
    float passo = v * dados.z - lado * 1.6;
    float lateral = abs(fract(passo) - 0.5) * 2.0;
    float nitida = 1.0 - smoothstep(0.1, 0.35, fwidth(passo));
    tom *= mix(1.0, 0.9 + 0.13 * lateral, nitida);
    tom = mix(tom, detalhe, 0.2 * nitida * smoothstep(0.8, 1.0, 1.0 - lateral));
    tom = mix(tom, detalhe, 0.85 * risco(lado, 0.05 * (1.0 - 0.6 * v)));
    relevo = 0.0021 * nitida * sqrt(lateral) + 0.01 * ruido(vSolida * 16.0);
    tom *= 0.9 + 0.2 * nuvem(vSolida * 14.0);
  } else if (padrao == ${PADROES.fita}) {
    float fios = ruido(vec3(u * dados.z, v * 2.0, vTom * 40.0));
    float nitida = 1.0 - smoothstep(0.4, 1.2, fwidth(u * dados.z));
    tom *= mix(1.0, 0.82 + 0.36 * fios, nitida);
    tom = mix(tom, detalhe, 0.35 * risco(lado, 0.08) + 0.5 * smoothstep(0.18, 0.0, v));
    relevo = 0.008 * ruido(vec3(vSolida * 15.0));
    // Ponta um pouco queimada, como em toda planta de verdade.
    tom = mix(tom, vec3(0.2, 0.12, 0.04), 0.6 * smoothstep(0.965, 1.0, v + 0.02 * vTom));
  } else if (padrao == ${PADROES.espada}) {
    float folha = vTom * 37.0;
    // As fibras correm ao comprido e desencontram as faixas, que ficam serrilhadas.
    float fibra = ruido(vec3(u * 17.0, v * 5.0, folha));
    float fibraFina = ruido(vec3(u * 48.0, v * 9.0, folha + 5.0));
    float altura = v * dados.z + 2.6 * ruido(vec3(u * 2.2, v * 6.0, folha + 2.0))
      + 1.5 * fibra + 0.6 * fibraFina;
    float faixa = ruido(vec3(u * 0.7, altura, folha + 9.0));
    float larga = ruido(vec3(u * 0.5, altura * 0.17, folha + 14.0));
    float clara = smoothstep(0.38, 0.66, 0.74 * faixa + 0.26 * larga);
    vec3 escura = tom * vec3(0.07, 0.13, 0.1);
    tom = mix(escura, tom * mix(0.35, 1.15, larga), clara * (0.78 + 0.22 * fibraFina));
    // A borda amarela muda de largura e invade o verde em riscos finos.
    float limite = 0.77 + 0.17 * (ruido(vec3(v * 7.0, u, folha + 20.0)) - 0.5)
      + 0.05 * (ruido(vec3(v * 45.0, u, folha)) - 0.5) - 0.2 * smoothstep(0.75, 1.0, v);
    float borda = smoothstep(limite - 0.015, limite + 0.025, lado);
    float risca = risco(abs(lado - limite + 0.09), 0.014) * smoothstep(0.5, 0.7, ruido(vec3(v * 5.0, u, folha + 30.0)));
    vec3 amarelo = detalhe * (0.7 + 0.45 * ruido(vec3(u * 40.0, v * 6.0, folha)))
      * mix(vec3(0.8, 0.95, 0.7), vec3(1.0), smoothstep(0.0, 0.1, lado - limite));
    tom = mix(tom, amarelo, max(borda, 0.6 * risca));
    tom = mix(tom, vec3(0.16, 0.09, 0.03), smoothstep(0.982, 0.995, v));
    relevo = 0.0012 * fibraFina + 0.004 * ruido(vSolida * 13.0);
    brilho *= 0.7 + 0.5 * nuvem(vSolida * 9.0 + vTom);
  } else if (padrao == ${PADROES.manchada}) {
    float n = nuvem(vec3(u * 1.6 + vTom * 9.0, v * 2.6, vTom * 31.0));
    // Cada folha tem mais ou menos mancha que a vizinha.
    float mancha = smoothstep(0.5, 0.56, lado * 0.42 + n * dados.z + 0.16 * sin(vTom * 47.0) - 0.06);
    tom = mix(tom, detalhe, mancha);
    tom *= mix(1.0, 0.75, risco(lado, 0.06));
  } else if (padrao == ${PADROES.casca}) {
    vec3 q = vec3(vSolida.x * 60.0, vSolida.y * 11.0, vSolida.z * 60.0);
    float n = nuvem(q);
    float anel = dados.z > 0.0
      ? smoothstep(0.75, 1.0, abs(fract(v * dados.z + 0.3 * n) - 0.5) * 2.0) : 0.0;
    tom = mix(detalhe, tom, smoothstep(0.3, 0.62, n)) * (1.0 - 0.45 * anel);
    tom *= 0.8 + 0.4 * ruido(vSolida * 150.0);
    relevo = 0.007 * n - 0.003 * anel;
  } else if (padrao == ${PADROES.petala}) {
    float veia = ruido(vec3(u * 9.0, v * 5.0 - lado * 3.0, vTom * 20.0));
    tom *= 0.86 + 0.28 * veia;
    // Entre flores vizinhas, a cor vai de uma ponta à outra.
    tom = mix(tom, detalhe, 0.4 * risco(lado, 0.05) + 0.35 * smoothstep(0.3, 0.0, v) + 0.4 * max(vTom, 0.0));
  } else if (padrao == ${PADROES.foto}) {
    vec4 foto = lerFoto(vMalha);
    if (foto.a < 0.5) discard;
    // A luz da foto sai, senão ela brigaria com a da cena.
    tom = pow(foto.rgb, vec3(2.0)) * uCor[vMaterial];
    relevo = 0.004 * foto.g + 0.006 * ruido(vSolida * 13.0);
  } else if (padrao == ${PADROES.caule}) {
    tom = mix(tom, detalhe, smoothstep(0.35, 0.7, nuvem(vSolida * vec3(30.0, 7.0, 30.0))));
    float no = dados.z > 0.0 ? smoothstep(0.9, 1.0, abs(fract(v * dados.z) - 0.5) * 2.0) : 0.0;
    tom = mix(tom, detalhe * 0.7, no);
  } else if (padrao == ${PADROES.tronquinho}) {
    float caule = vTom * 37.0;
    // O lugar em volta do caule, sem emenda onde a volta se fecha.
    vec2 roda = vec2(cos(u * 6.2832), sin(u * 6.2832));
    // Marcas de folhas que caíram: tortas, cada uma de um jeito e algumas quase apagadas.
    float passo = v * dados.z + caule + 0.22 * ruido(vec3(roda * 1.3, v * 9.0 + caule));
    float distancia = fract(passo) - 0.5;
    float forca = mix(0.25, 1.0, ruido(vec3(floor(passo) * 3.7, caule, 1.0)));
    float marca = risco(abs(distancia), 0.045) * forca;
    float labio = smoothstep(0.17, 0.05, distancia) * step(0.0, distancia) * forca;
    // Rachaduras finas ao comprido e pontinhos claros por onde a casca respira.
    float racha = smoothstep(0.6, 0.78, ruido(vec3(roda * 6.5, v * 13.0 + caule)));
    float ponto = smoothstep(0.76, 0.86, ruido(vec3(roda * 9.0, v * 85.0 + caule)));
    tom = mix(tom, detalhe, 0.75 * smoothstep(0.35, 0.7, nuvem(vSolida * vec3(30.0, 7.0, 30.0))));
    // Um pouco de verde nos trechos mais novos, perto da copa.
    tom = mix(tom, vec3(0.2, 0.22, 0.09), 0.35 * smoothstep(0.45, 1.0, v + 0.3 * ruido(vSolida * 14.0) - 0.15));
    tom *= 0.86 + 0.28 * ruido(vSolida * 190.0);
    tom *= 1.0 - 0.26 * racha;
    tom = mix(tom, tom * 1.7 + 0.02, 0.3 * ponto);
    tom = mix(tom, detalhe * 0.5, 0.8 * marca) * (1.0 + 0.3 * labio);
    relevo = 0.0016 * labio - 0.0022 * marca - 0.0007 * racha;
  } else if (padrao == ${PADROES.toco}) {
    vec2 roda = vec2(cos(u * 6.2832), sin(u * 6.2832));
    float toco = vTom * 37.0;
    float parte = v / dados.z;
    float fibra = ruido(vec3(roda * 7.0, parte * 1.6 + toco));
    float mancha = nuvem(vSolida * 34.0);
    // A face do corte é clara, com o miolo poroso e a beirada escura.
    float corte = smoothstep(0.84, 0.97, parte + 0.34 * (ruido(vSolida * 75.0) - 0.5));
    float gasto = smoothstep(0.35, 0.85, ruido(vec3(toco * 3.1, 2.0, 5.0)));
    vec3 lateral = tom * (0.4 + 0.9 * fibra) * mix(0.7, 1.25, mancha);
    vec3 face = mix(tom, detalhe, 0.12 + 0.7 * gasto) * (0.5 + 0.55 * ruido(vSolida * 160.0) + 0.35 * mancha);
    tom = mix(lateral, face, corte) * mix(0.16, 1.0, smoothstep(0.15, 0.75, parte));
    relevo = 0.005 * fibra * (1.0 - corte) + 0.006 * nuvem(vSolida * 70.0);
  } else if (padrao == ${PADROES.escamada}) {
    vec2 roda = vec2(cos(u * 6.2832), sin(u * 6.2832));
    float caule = vTom * 37.0;
    float passo = v * dados.z + 1.5 * ruido(vec3(roda * 1.6, v * 7.0 + caule))
      + 0.8 * ruido(vec3(roda * 4.0, v * 40.0 + caule))
      + 0.45 * ruido(vec3(roda * 19.0, v * 60.0 + caule));
    float anel = floor(passo), parte = fract(passo);
    // Cada anel é feito de lascas de tons diferentes, com a sombra da de cima.
    float lasca = ruido(vec3(roda * 5.0, anel * 3.7 + caule));
    float sombra = smoothstep(0.0, 0.3, parte) * (1.0 - 0.6 * smoothstep(0.82, 1.0, parte));
    float fibra = ruido(vec3(roda * 16.0, v * 34.0 + caule));
    float mancha = nuvem(vSolida * 13.0 + caule);
    tom = mix(detalhe, tom, smoothstep(0.2, 0.75, 0.6 * lasca + 0.4 * mancha));
    tom *= mix(mix(0.9, 0.36, ruido(vec3(roda * 2.6, anel * 1.9 + caule))), 1.0, sombra) * (0.7 + 0.35 * fibra + 0.25 * ruido(vSolida * 170.0));
    relevo = 0.005 * parte * lasca + 0.002 * fibra;
  } else if (padrao == ${PADROES.lamina}) {
    float folha = vTom * 37.0;
    float largo = ruido(vec3(u * 4.0, v * 1.5, folha));
    float veios = ruido(vec3(u * 22.0, v * 2.0, folha + 4.0));
    float nitida = 1.0 - smoothstep(0.4, 1.2, fwidth(u * 22.0));
    tom *= (0.84 + 0.3 * largo) * mix(1.0, 0.86 + 0.28 * veios, nitida);
    tom *= 0.93 + 0.14 * nuvem(vSolida * 12.0);
    tom = mix(tom, detalhe, 0.55 * smoothstep(0.2, 0.0, v) + 0.45 * smoothstep(0.9, 0.98, lado));
    tom = mix(tom, vec3(0.2, 0.12, 0.04), 0.7 * smoothstep(0.985, 1.0, v));
    relevo = 0.0008 * veios * nitida + 0.004 * ruido(vSolida * 9.0);
  } else if (padrao == ${PADROES.listrada}) {
    float folha = vTom * 37.0;
    float nitida = 1.0 - smoothstep(0.4, 1.2, fwidth(u * 30.0));
    float veios = mix(0.5, ruido(vec3(u * 30.0, v * 2.2, folha)), nitida);
    float largos = ruido(vec3(u * 7.0, v * 1.3, folha + 7.0));
    float manchas = nuvem(vec3(u * 1.4, v * 3.5, folha + 11.0));
    // Umas folhas têm a faixa larga, e outras, quase nada. Ela nunca é uma tira de borda reta:
    // desmancha em riscos, muda de lado e some perto da ponta.
    float forca = smoothstep(0.08, 0.6, ruido(vec3(folha * 1.7, 3.0, 1.0)));
    float meia = mix(0.12, 0.4, forca) * (0.75 + 0.5 * ruido(vec3(v * 3.0, folha, 2.0)));
    float desvio = 0.16 * (ruido(vec3(v * 2.0, folha, 8.0)) - 0.5);
    float torta = abs(u - desvio) + 0.34 * (largos - 0.5) + 0.26 * (veios - 0.5);
    float faixa = 1.0 - smoothstep(meia - 0.12, meia + 0.2, torta);
    faixa *= smoothstep(0.0, 0.22, v) * (1.0 - 0.75 * smoothstep(0.6, 0.97, v)) * mix(0.45, 0.88, forca);
    vec3 verde = tom * (0.72 + 0.3 * largos + 0.3 * manchas) * (0.88 + 0.24 * veios);
    vec3 clara = mix(tom * 2.0, detalhe, 0.55 + 0.45 * largos) * (0.86 + 0.24 * veios);
    tom = mix(verde, clara, faixa);
    // A nervura afunda um pouco, e a base é mais pálida.
    tom *= 1.0 - 0.16 * risco(abs(u), 0.03);
    tom = mix(tom, detalhe * 0.8, 0.3 * smoothstep(0.16, 0.0, v));
    // Miudezas: veios atravessados quase invisíveis, beirada clara e pintinhas do tempo.
    float travessa = ruido(vec3(u * 5.0, v * 95.0, folha));
    tom *= mix(1.0, 0.94 + 0.12 * travessa, 1.0 - smoothstep(0.4, 1.2, fwidth(v * 95.0)));
    tom = mix(tom, detalhe * 0.9, 0.5 * smoothstep(0.93, 0.98, lado));
    float pinta = smoothstep(0.83, 0.9, ruido(vec3(u * 9.0, v * 48.0, folha + 21.0)))
      * smoothstep(0.45, 0.7, ruido(vec3(u * 1.5, v * 4.0, folha + 25.0)));
    tom = mix(tom, vec3(0.2, 0.13, 0.04), 0.6 * pinta);
    // Pontas e beiradas levemente secas em algumas folhas.
    float seca = smoothstep(0.93, 1.0, v + 0.05 * lado + 0.05 * (largos - 0.5)) * ruido(vec3(folha, 9.0, 4.0));
    tom = mix(tom, vec3(0.3, 0.2, 0.07), 0.8 * seca);
    relevo = 0.0007 * veios + 0.009 * ruido(vec3(u * 2.0, v * 9.0, folha)) + 0.003 * ruido(vSolida * 11.0);
    brilho *= 0.6 + 0.7 * manchas;
  } else if (padrao == ${PADROES.cana}) {
    vec2 roda = vec2(cos(u * 6.2832), sin(u * 6.2832));
    float cana = vTom * 37.0;
    float fibra = ruido(vec3(roda * 9.0, v * 5.0 + cana));
    float mancha = nuvem(vec3(roda * 1.2, v * 7.0 + cana));
    // O dourado passa a verde conforme sobe, em altura diferente em cada cana.
    float verde = smoothstep(0.3, 0.75, vSolida.y + 0.35 * (mancha - 0.5) + 0.25 * vTom);
    tom = mix(tom, detalhe, verde) * (0.78 + 0.26 * fibra + 0.2 * mancha);
    // Anéis das folhas que caíram: mais juntos embaixo, com um fio claro sob o escuro.
    float passo = dados.z * (v + 0.35 * (1.0 - exp(-v * 5.0))) + cana + 0.1 * ruido(vec3(roda * 1.5, v * 6.0));
    float distancia = fract(passo) - 0.5;
    float anel = dados.z > 0.0 ? risco(abs(distancia), 0.035) : 0.0;
    float fio = dados.z > 0.0 ? smoothstep(0.14, 0.05, abs(distancia + 0.09)) : 0.0;
    tom = mix(tom, tom * 1.35 + 0.03, 0.55 * fio);
    tom = mix(tom, vec3(0.2, 0.13, 0.05), 0.62 * anel);
    // Pintinhas escuras e a parte seca, castanha, junto da terra.
    float pinta = smoothstep(0.76, 0.86, ruido(vec3(roda * 6.0, v * 70.0 + cana)));
    tom = mix(tom, vec3(0.17, 0.1, 0.04), 0.5 * pinta);
    float seca = smoothstep(0.2, 0.02, vSolida.y + 0.12 * (fibra - 0.5) + 0.1 * (mancha - 0.5));
    tom = mix(tom, vec3(0.27, 0.15, 0.06) * (0.6 + 0.8 * fibra), 0.8 * seca);
    relevo = 0.0012 * fio - 0.0016 * anel + 0.001 * fibra;
    brilho *= 1.0 - 0.7 * seca;
  } else if (padrao == ${PADROES.fibrosa}) {
    vec2 roda = vec2(cos(u * 6.2832), sin(u * 6.2832));
    float caule = vTom * 37.0;
    float parte = fract(v * dados.z);
    // Fios quase em pé, tortos e desencontrados, com uns poucos atravessados.
    float torto = 1.6 * ruido(vec3(roda * 2.6, v * 22.0 + caule));
    float fios = ruido(vec3(roda * 15.0 + torto, v * 24.0 + caule));
    float finos = ruido(vec3(roda * 34.0 + torto * 2.0, v * 40.0 + caule));
    float cruzados = abs(fract(u * 7.0 - v * 34.0 + torto) - 0.5) * 2.0;
    float nitida = 1.0 - smoothstep(0.35, 0.9, fwidth(v * 34.0));
    float trama = smoothstep(0.3, 0.75, 0.6 * fios + 0.4 * finos);
    trama = mix(trama, 1.0, 0.4 * nitida * smoothstep(0.8, 1.0, cruzados));
    float mancha = nuvem(vec3(roda * 1.3, v * 9.0 + caule));
    tom = mix(detalhe, tom, trama) * (0.5 + 0.85 * mancha);
    // Cada bainha é mais clara na boca e escura onde entra na de baixo.
    tom *= mix(0.42, 1.2, smoothstep(0.0, 0.55, parte));
    relevo = 0.0035 * trama;
  } else if (padrao == ${PADROES.plissada}) {
    float folha = vTom * 37.0;
    // As nervuras deitam para a ponta e ficam quase paralelas à borda.
    float passo = (v - 0.3 * pow(lado, 1.5)) * dados.z + 0.5 * ruido(vec3(u * 2.0, v * 5.0, folha));
    float nitida = 1.0 - smoothstep(0.12, 0.4, fwidth(passo));
    float prega = abs(fract(passo) - 0.5) * 2.0;
    float fina = abs(fract(passo * 3.0) - 0.5) * 2.0;
    tom *= mix(1.0, 0.88 + 0.17 * smoothstep(0.0, 0.8, prega), nitida);
    tom *= mix(1.0, 0.95 + 0.08 * fina, nitida);
    // Manchas largas, uma trama miúda e um lado mais amarelado que o outro.
    float larga = nuvem(vec3(u * 1.5, v * 4.0, folha + 6.0));
    float miuda = ruido(vec3(u * 26.0, v * 70.0, folha));
    tom *= (0.66 + 0.6 * larga) * (0.88 + 0.24 * miuda) * (0.92 + 0.16 * ruido(vSolida * 190.0));
    tom = mix(tom, tom * vec3(1.45, 1.12, 0.7), smoothstep(0.4, 0.75, ruido(vec3(u * 1.2, v * 2.5, folha + 11.0))));
    // Beirada gasta e uma ou outra pinta seca.
    float gasto = ruido(vec3(v * 16.0, u * 2.0, folha + 3.0));
    tom = mix(tom, vec3(0.24, 0.2, 0.06), 0.45 * smoothstep(0.93, 1.0, lado) * smoothstep(0.5, 0.8, gasto));
    float meio = risco(lado, 0.045 * (1.0 - 0.7 * v));
    tom = mix(tom, detalhe, 0.6 * meio + 0.35 * smoothstep(0.14, 0.0, v));
    // O avesso é mais claro e fosco.
    if (!gl_FrontFacing) {
      tom = mix(tom, detalhe, 0.22);
      brilho *= 0.5;
    }
    tom = mix(tom, vec3(0.2, 0.12, 0.04), 0.75 * smoothstep(0.96, 1.0, v + 0.025 * vTom));
    relevo = 0.0011 * nitida * smoothstep(0.0, 0.7, prega) - 0.001 * meio + 0.011 * ruido(vSolida * 13.0)
      + 0.0012 * ruido(vSolida * 75.0);
    brilho *= 0.35 + 1.1 * larga * miuda;
  } else if (padrao == ${PADROES.espiga}) {
    float fileira = v * 130.0;
    vec2 grao = vec2(fract(u * 9.0 + 0.5 * floor(fileira)), fract(fileira)) - 0.5;
    float cheio = 1.0 - smoothstep(0.1, 0.5, length(grao));
    tom = mix(detalhe, tom, cheio);
    relevo = 0.0016 * cheio;
  } else if (padrao == ${PADROES.pregueada}) {
    float folha = vTom * 37.0;
    float passo = u * dados.z + 0.35 * ruido(vec3(v * 4.0, u, folha));
    float nitida = 1.0 - smoothstep(0.15, 0.5, fwidth(passo));
    float prega = abs(fract(passo) - 0.5) * 2.0;
    float veios = ruido(vec3(u * 24.0, v * 3.0, folha + 4.0));
    float larga = nuvem(vec3(u * 1.3, v * 5.0, folha + 6.0));
    float miuda = ruido(vec3(u * 16.0, v * 60.0, folha + 2.0));
    tom *= mix(1.0, 0.76 + 0.32 * smoothstep(0.0, 0.7, prega), nitida);
    tom *= (0.62 + 0.7 * larga) * (0.86 + 0.28 * miuda) * (0.86 + 0.28 * veios);
    // Trechos amarelados, que correm ao comprido e mudam de uma tira para a outra.
    float amarela = smoothstep(0.48, 0.8, ruido(vec3(u * 2.4, v * 3.0, folha + 11.0)));
    tom = mix(tom, detalhe * (0.7 + 0.4 * veios), 0.38 * amarela);
    tom = mix(tom, detalhe, 0.5 * smoothstep(0.16, 0.0, v) + 0.3 * risco(lado, 0.05));
    // Pintas, beirada gasta e ponta seca, cada uma de um tamanho.
    vec3 seca = vec3(0.27, 0.17, 0.06) * (0.7 + 0.6 * miuda);
    float gasto = ruido(vec3(v * 18.0, u * 2.0, folha + 3.0));
    float pinta = smoothstep(0.8, 0.88, ruido(vec3(u * 5.0, v * 26.0, folha + 17.0)));
    float ponta = smoothstep(0.93, 0.985, v + 0.05 * vTom + 0.05 * (gasto - 0.5));
    tom = mix(tom, seca, max(0.8 * ponta, max(0.4 * pinta, 0.6 * smoothstep(0.9, 1.0, lado) * smoothstep(0.55, 0.8, gasto))));
    if (!gl_FrontFacing) tom = mix(tom, detalhe, 0.15);
    relevo = 0.0011 * nitida * smoothstep(0.0, 0.7, prega) + 0.009 * ruido(vSolida * 14.0)
      + 0.001 * ruido(vSolida * 80.0);
    brilho *= 0.3 + 1.1 * larga * miuda;
  } else if (padrao == ${PADROES.cascaReal}) {
    vec3 foto = pow(lerCasca(vMalha, dados.z), vec3(2.2));
    float claro = dot(foto, vec3(0.3, 0.6, 0.1));
    // A foto dá o desenho, e o material, a cor. O ruído completa o que ela não alcança.
    tom = mix(vec3(0.05 + 0.8 * claro) * tom * 4.2, foto, 0.35) * (0.72 + 0.56 * ruido(vSolida * 170.0));
    relevo = 0.005 * claro + 0.002 * nuvem(vSolida * 70.0);
  } else if (padrao == ${PADROES.argila}) {
    tom = mix(tom, detalhe, smoothstep(0.1, 1.0, vTom)) * (0.72 + 0.5 * ruido(vSolida * 210.0));
    relevo = 0.004 * ruido(vSolida * 130.0);
  } else if (padrao == ${PADROES.pele}) {
    vec4 pele = lerPele(vMalha, vTom, vMaterial);
    if (pele.a < 0.4) discard;
    vec3 foto = pow(pele.rgb, vec3(2.2));
    float claro = dot(foto, vec3(0.3, 0.6, 0.1));
    tom = foto * uCor[vMaterial];
    // Em algumas fotos, o céu refletido deixou o verde azulado.
    if (tom.g > tom.r) tom.b = min(tom.b, 0.42 * tom.g);
    // A foto não alcança o miúdo: poros, poeira e pequenas diferenças de cor.
    tom *= 0.84 + 0.2 * nuvem(vSolida * 22.0) + 0.12 * ruido(vSolida * 230.0);
    relevo = 0.006 * sqrt(claro) + 0.006 * ruido(vSolida * 13.0);
    brilho *= 0.65 + 0.6 * nuvem(vSolida * 9.0 + vTom);
  } else if (padrao == ${PADROES.granito} || padrao == ${PADROES.marmore}) {
    // A parede de trás não pode aparecer através da que está sumindo.
    if (!gl_FrontFacing && v < 0.3) discard;
    vaso = true;
    // As mesmas contas dos vasos do desfile, em pots3d/sombreadores.ts.
    vec3 p = vSolida * ESCALA_DO_VASO;
    tom *= mix(0.88, 1.12, nuvem(p * 2.2)) * mix(0.96, 1.04, ruido(p * 130.0));
    if (padrao == ${PADROES.granito}) {
      float grao = smoothstep(0.7, 0.8, ruido(p * 190.0));
      float graoMiudo = smoothstep(0.74, 0.84, ruido(p * 310.0 + 9.0));
      tom = mix(tom, detalhe, 0.62 * max(grao, 0.8 * graoMiudo));
    } else {
      float altura = clamp(0.93 + vSolida.y * 0.9, 0.0, 1.0);
      tom = mix(tom, detalhe, 1.0 - texture(uMancha, vec2(u * 2.0, 1.0 - altura)).r);
    }
    relevo = 0.00012 * ruido(p * 46.0);
    alfa = smoothstep(0.01, 0.24, v);
  } else {
    float n = nuvem(vSolida * 40.0);
    tom = mix(tom, detalhe, smoothstep(0.35, 0.65, n)) * (0.6 + 0.7 * ruido(vSolida * 130.0));
    relevo = 0.02 * n;
  }

  // Umas poucas folhas mais velhas, amareladas para a ponta.
  bool ehFolha = padrao == ${PADROES.nervurada} || padrao == ${PADROES.fita} || padrao == ${PADROES.manchada};
  if (ehFolha) {
    float velha = smoothstep(0.9, 1.0, fract(vTom * 91.7));
    float parte = smoothstep(0.35, 1.0, v + 0.5 * ruido(vSolida * 30.0) - 0.25);
    tom = mix(tom, vec3(0.42, 0.33, 0.05), 0.55 * velha * parte);
  }
  tom *= 1.0 + 0.3 * vTom;
  tom.r *= 1.0 + 0.22 * max(vTom, 0.0);
  if (relevo != 0.0) normal = marcar(normal, relevo);

  vec3 solto = vPosicao + normal * 0.006;
  float luz = luzEm(solto, 0.0055, 0.003, 12);
  // Um borrão bem largo da mesma sombra mostra quanto do céu a folha enxerga.
  float ceuAberto = luzEm(solto, 0.075, 0.004, 10);
  float frente = dot(normal, uLuz);
  float direta = max(frente, 0.0) * luz;
  // Luz que entra por trás e atravessa a folha.
  float atras = max(-frente, 0.0) * luz * translucida;
  float aberta = vClaridade * mix(0.5, 1.0, smoothstep(0.0, 0.5, vPosicao.y)) * mix(0.34, 1.15, ceuAberto);
  vec3 ceu = mix(vec3(0.24, 0.24, 0.19), vec3(0.66, 0.7, 0.72), normal.y * 0.5 + 0.5);
  vec3 total = tom * (vec3(2.35, 2.2, 1.95) * direta + 1.45 * ceu * aberta);
  total += tom * vec3(1.7, 1.6, 0.55) * (atras * 1.15 + 0.1 * translucida * aberta);

  // Reflexos: o sol, uma janela grande e a claridade em volta.
  vec3 meio = normalize(uLuz + OLHO);
  float aspera = mix(0.6, 0.27, brilho);
  float a2 = pow(aspera, 4.0);
  float nh = max(dot(normal, meio), 0.0);
  float foco = a2 / (3.1416 * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0));
  float rasante = 0.045 + 0.95 * pow(1.0 - max(dot(normal, OLHO), 0.0), 5.0);
  vec3 reflexo = reflect(-OLHO, normal);
  float janela = smoothstep(0.62, 0.97, dot(reflexo, normalize(vec3(-0.35, 0.72, 0.6))));
  float claridade = smoothstep(-0.2, 0.9, reflexo.y);
  total += brilho * vec3(0.93, 1.0, 1.04)
    * (min(foco, 9.0) * 0.045 * direta * 2.4 + aberta * (0.13 * janela + rasante * claridade * 0.6));

  if (vaso) total = iluminarVaso(tom, normal, brilho, luz, ceuAberto);
  else total = revelar(total);
  total = pow(clamp(total, 0.0, 1.0), vec3(1.0 / 2.2));
  cor = vec4(mix(total, uFundo, uDistante) * alfa, alfa);
}
`;
