/** Partes comuns: projeção, sombra e a curva usada por cabos e nervuras. */
const COMUM = /* glsl */ `
uniform vec3 uBase;       // onde a peça começa
uniform float uAzimute;   // direção vista de cima
uniform vec2 uElevacao;   // inclinação no começo e no fim (0 = deitada)
uniform float uTamanho;
uniform float uSombra;    // 1 desenha só a sombra
uniform vec3 uLuz;
uniform float uAlcance;

const float DISTANCIA = 4.2;

vec2 arco(float t, vec2 elevacao) {
  float c = elevacao.y - elevacao.x;
  if (abs(c) < 0.001) c = 0.001;
  float e = elevacao.x + c * t;
  return vec2(sin(e) - sin(elevacao.x), cos(elevacao.x) - cos(e)) / c;
}

vec4 projetar(vec3 p) {
  float profundidade = p.z;
  if (uSombra > 0.5) {
    // Rente ao chão, a sombra encosta na peça.
    p.xy -= uLuz.xy / uLuz.z * (min(0.05, p.z * 0.5) + p.z * 0.42);
    p.z *= 0.35;
    profundidade = 0.0;
  }
  float w = (DISTANCIA - p.z) / DISTANCIA;
  return vec4(p.xy / uAlcance, -profundidade * 0.3 * w, w);
}
`;

const LUZ = /* glsl */ `
vec3 paraTela(vec3 cor) {
  cor = cor / (1.0 + cor * 0.28);
  return pow(cor, vec3(1.0 / 2.2));
}
`;

const COR_DA_SOMBRA = 'vec3(0.008, 0.06, 0.028)';

export const VERTICE_DA_FOLHA = /* glsl */ `#version 300 es
precision highp float;
in vec2 aPosicao;         // x de lado a lado, y ao longo da nervura
uniform vec4 uArea;       // x0, x1, v0, v1
uniform float uAbertura;  // 0 enrolada, 1 aberta
uniform float uGiro;      // inclinação lateral
uniform float uEspelho;
uniform float uFase;
uniform float uOndulacao;
out vec2 vUv;
out vec2 vFolha;
out vec3 vNormal;
out vec3 vLado;
out vec3 vEixo;
out vec3 vPonto;
out float vFechada;
${COMUM}

float suave(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

vec3 pontoDaFolha(float s, float v) {
  float azimute = uAzimute;
  vec3 radial = vec3(cos(azimute), sin(azimute), 0.0);
  vec3 lado = vec3(sin(azimute), -cos(azimute), 0.0);
  float e = mix(uElevacao.x, uElevacao.y, v);
  vec3 cima = -sin(e) * radial + cos(e) * vec3(0.0, 0.0, 1.0);
  vec3 ladoGirado = lado * cos(uGiro) + cima * sin(uGiro);
  cima = cima * cos(uGiro) - lado * sin(uGiro);

  vec2 m = arco(v, uElevacao);
  vec3 centro = radial * m.x + vec3(0.0, 0.0, m.y);

  // A ponta abre primeiro, e um lado se solta um pouco antes do outro.
  float atraso = 0.55 * (1.0 - clamp(v, 0.0, 1.0)) + (s < 0.0 ? 0.22 : 0.0);
  float abertura = suave(uAbertura * 1.77 - atraso);
  float k = mix(17.0, 0.55, abertura);
  float a = abs(s) * k;
  float raio = (1.0 + (s < 0.0 ? 0.055 : 0.02) * a) / k;
  float x = sign(s) * raio * sin(a);
  float h = 1.0 / k - raio * cos(a);

  // Folha aberta: borda ondulada e pontas dos gomos caindo de leve.
  float borda = s * s * 2.8;
  h += abertura * uOndulacao * borda * sin(v * 7.0 + uFase + sign(s) * 1.3);
  h -= abertura * 0.16 * borda * abs(s);

  return uBase + uTamanho * (centro + ladoGirado * x + cima * h);
}

void main() {
  float s = aPosicao.x;
  float v = aPosicao.y;
  float d = 0.004;
  vec3 p = pontoDaFolha(s, v);
  // Derivada sempre para fora da nervura central, onde os dois lados se encontram.
  float dentro = s < 0.0 ? -d : d;
  vec3 ds = (pontoDaFolha(s + dentro, v) - p) / dentro;
  vec3 dv = (pontoDaFolha(s, v + d) - p) / d;
  vLado = normalize(ds);
  vEixo = normalize(dv);
  vNormal = normalize(cross(vLado, vEixo));
  vPonto = p;
  vFolha = aPosicao;
  vFechada = 1.0 - uAbertura;
  vUv = vec2((s * uEspelho - uArea.x) / (uArea.y - uArea.x),
             (v - uArea.z) / (uArea.w - uArea.z));
  gl_Position = projetar(p);
}
`;

export const FRAGMENTO_DA_FOLHA = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vFolha;
in vec3 vNormal;
in vec3 vLado;
in vec3 vEixo;
in vec3 vPonto;
in float vFechada;
uniform sampler2D uTextura;
uniform float uSombra;
uniform float uForcaDaSombra;
uniform float uMaturidade; // 0 folha nova, 1 folha adulta
uniform float uClaridade;  // folhas de baixo recebem menos luz
uniform float uEspelho;
uniform vec3 uTom;         // cada folha tem um verde um pouco diferente
uniform vec3 uLuz;
out vec4 cor;
${LUZ}

float sombraSuave() {
  float soma = 0.0;
  for (int i = 0; i < 12; i++) {
    float angulo = float(i) * 2.399963;
    float raio = sqrt((float(i) + 0.5) / 12.0) * 0.04;
    soma += textureLod(uTextura, vUv + raio * vec2(cos(angulo), sin(angulo)), 4.0).a;
  }
  return soma / 12.0;
}

float claridade(vec2 uv) {
  return dot(textureLod(uTextura, uv, 0.7).rgb, vec3(0.3, 0.6, 0.1));
}

void main() {
  gl_FragDepth = gl_FragCoord.z;
  if (uSombra > 0.5) {
    float a = sombraSuave() * uForcaDaSombra;
    if (a < 0.004) discard;
    // Na folha enrolada, só vale a camada mais escura de cada ponto.
    gl_FragDepth = 1.0 - a;
    cor = vec4(${COR_DA_SOMBRA} * a, a);
    return;
  }

  vec4 t = texture(uTextura, vUv);
  float largura = max(fwidth(t.a) * 0.75, 0.02);
  float a = smoothstep(0.5 - largura, 0.5 + largura, t.a);
  if (a < 0.03) discard;

  // O claro e escuro da foto vira relevo: nervuras e dobras reagem à luz.
  vec2 passo = vec2(1.5 / 1024.0, 0.0);
  float dx = claridade(vUv + passo.xy) - claridade(vUv - passo.xy);
  float dy = claridade(vUv + passo.yx) - claridade(vUv - passo.yx);

  vec3 n = normalize(vNormal);
  bool verso = n.z < 0.0;
  float relevo = verso ? 1.0 : -1.3;
  n = normalize(n - relevo * (dx * uEspelho * vLado + dy * vEixo));
  if (verso) n = -n;

  vec3 foto = pow(t.rgb, vec3(2.2));
  // Esconde o corte do cabo que aparece na foto, na base da nervura.
  float corte = (1.0 - smoothstep(0.03, 0.10, vFolha.y)) * (1.0 - smoothstep(0.018, 0.034, abs(vFolha.x)));
  foto = mix(foto, vec3(0.045, 0.165, 0.040), corte * 0.9);
  float tom = dot(foto, vec3(0.25, 0.65, 0.10));
  vec3 adulta = mix(foto, tom * vec3(0.42, 1.36, 0.30), 0.35) * uTom;
  // Folha nova: verde-limão, com os mesmos detalhes da foto.
  vec3 nova = vec3(0.20, 0.38, 0.045) * pow(tom / 0.09, 0.45);
  vec3 base = mix(nova, adulta, uMaturidade);
  if (verso) base = mix(base, vec3(0.15, 0.27, 0.09) * pow(tom / 0.09, 0.3), 0.6);

  vec3 olho = vec3(0.0, 0.0, 1.0);
  float direta = dot(n, uLuz);
  float difusa = clamp((direta + 0.18) / 1.18, 0.0, 1.0);
  vec3 ceu = mix(vec3(0.16, 0.24, 0.17), vec3(0.50, 0.62, 0.66), n.z * 0.5 + 0.5);
  vec3 luz = vec3(2.6, 2.32, 1.8) * difusa + ceu * 0.85;

  // Luz que atravessa a folha: mais forte nas novas.
  float atravessa = clamp(0.5 - direta * 0.6, 0.0, 1.0) * mix(0.75, 0.3, uMaturidade);
  vec3 resultado = base * luz + base * vec3(1.5, 1.7, 0.4) * atravessa;

  vec3 meio = normalize(uLuz + olho);
  float brilho = clamp(dot(n, meio), 0.0, 1.0);
  float cera = verso ? 0.25 : 1.0;
  resultado += cera * vec3(1.0, 0.97, 0.86) * (pow(brilho, 90.0) * 0.16 + pow(brilho, 18.0) * 0.022);
  float razante = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  resultado += cera * vec3(0.40, 0.55, 0.52) * razante * 0.12;

  // O miolo da planta e o interior do rolinho ficam mais escuros.
  float centro = smoothstep(0.02, 0.5, length(vPonto.xy));
  resultado *= mix(mix(0.5, 1.0, centro), 1.0, vFechada * 0.8);
  resultado *= uClaridade;

  cor = vec4(paraTela(resultado) * a, a);
}
`;

export const VERTICE_DO_CABO = /* glsl */ `#version 300 es
precision highp float;
in vec2 aPosicao;         // x de lado a lado (-1 a 1), y ao longo do cabo
uniform float uGrossura;
uniform float uCurva;     // quanto o cabo arqueia para o lado
out float vLado;
out float vAltura;
out vec3 vDirecaoDoLado;
${COMUM}

vec3 pontoDoCabo(float t) {
  vec3 radial = vec3(cos(uAzimute), sin(uAzimute), 0.0);
  vec3 lado = vec3(sin(uAzimute), -cos(uAzimute), 0.0);
  vec2 m = arco(t, uElevacao);
  // Arqueia mais perto da base e chega à folha no lugar certo.
  float desvio = uCurva * sin(3.14159 * pow(clamp(t, 0.0, 1.0), 0.8));
  return uBase + uTamanho * (radial * m.x + vec3(0.0, 0.0, m.y) + lado * desvio);
}

void main() {
  float t = aPosicao.y;
  vec3 p = pontoDoCabo(t);
  vec3 direcao = pontoDoCabo(t + 0.01) - pontoDoCabo(t - 0.01);
  vec3 lado = normalize(vec3(direcao.y, -direcao.x, 0.0)
    + 0.0005 * vec3(sin(uAzimute), -cos(uAzimute), 0.0));

  // Bainha larga na base, cabo fino no meio e a junta inchada antes da folha.
  float perfil = 0.78 + 1.05 * pow(1.0 - t, 3.5)
    + 0.26 * exp(-pow((t - 0.92) / 0.055, 2.0));
  float grossura = uGrossura * perfil * (uSombra > 0.5 ? 1.9 : 1.0);
  p += lado * aPosicao.x * grossura;

  vLado = aPosicao.x;
  vAltura = t;
  vDirecaoDoLado = lado;
  gl_Position = projetar(p);
}
`;

export const FRAGMENTO_DO_CABO = /* glsl */ `#version 300 es
precision highp float;
in float vLado;
in float vAltura;
in vec3 vDirecaoDoLado;
uniform float uSombra;
uniform float uForcaDaSombra;
uniform float uMaturidade;
uniform float uClaridade;
uniform float uSemente;
uniform vec3 uLuz;
out vec4 cor;
${LUZ}

float sorteio(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float ruido(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sorteio(i), sorteio(i + vec2(1.0, 0.0)), f.x),
             mix(sorteio(i + vec2(0.0, 1.0)), sorteio(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  float lado = abs(vLado);
  if (uSombra > 0.5) {
    // Mais escura no pé, onde a peça encosta na terra.
    float contato = 1.0 + 0.8 * (1.0 - smoothstep(0.04, 0.25, vAltura));
    float a = pow(1.0 - lado, 1.5) * uForcaDaSombra * contato * smoothstep(0.0, 0.04, vAltura);
    cor = vec4(${COR_DA_SOMBRA} * a, a);
    return;
  }
  float largura = fwidth(vLado);
  float a = 1.0 - smoothstep(1.0 - largura * 1.5, 1.0, lado);

  vec2 lugar = vec2(vLado, vAltura) + uSemente;
  float fibras = ruido(lugar * vec2(7.0, 5.0)) * 0.6 + ruido(lugar * vec2(15.0, 9.0)) * 0.4;
  float manchas = ruido(lugar * vec2(1.6, 9.0));
  float pintas = smoothstep(0.80, 0.92, ruido(lugar * vec2(5.0, 60.0)));
  float bainha = 1.0 - smoothstep(0.12, 0.42, vAltura);

  // A base some na terra com uma borda irregular, como se os grãos a cobrissem.
  float graos = ruido(lugar * vec2(3.5, 45.0)) * 0.6 + ruido(lugar * vec2(9.0, 110.0)) * 0.4;
  float acimaDaTerra = vAltura + (graos - 0.5) * 0.09 - lado * lado * 0.03;
  a *= smoothstep(0.035, 0.046, acimaDaTerra);
  float suja = 1.0 - smoothstep(0.05, 0.17, acimaDaTerra);

  // Seção em canal: arredondada por fora, com um sulco raso em cima.
  float sulco = mix(0.32, 0.75, bainha) * vLado * exp(-vLado * vLado * 7.0) * 2.6;
  float inclinacao = clamp(vLado * 0.95 - sulco + (fibras - 0.5) * 0.35, -0.98, 0.98);
  vec3 n = vec3(0.0, 0.0, sqrt(1.0 - inclinacao * inclinacao)) + vDirecaoDoLado * inclinacao;

  vec3 novo = vec3(0.20, 0.36, 0.06);
  vec3 adulto = mix(vec3(0.028, 0.105, 0.022), vec3(0.062, 0.180, 0.036), manchas);
  vec3 base = mix(novo, adulto, uMaturidade) * (0.72 + 0.56 * fibras);
  base = mix(base, base * vec3(1.5, 1.35, 1.2), pintas * 0.6);
  // Bainha mais pálida, com a borda seca e amarronzada.
  base = mix(base, vec3(0.13, 0.20, 0.055) * (0.65 + 0.7 * fibras), bainha * 0.55);
  float seca = bainha * smoothstep(0.66, 0.95, lado + (manchas - 0.5) * 0.3);
  base = mix(base, vec3(0.105, 0.062, 0.026), seca * 0.75);

  base = mix(base, vec3(0.040, 0.024, 0.014), suja * 0.8);

  float difusa = clamp((dot(n, uLuz) + 0.1) / 1.1, 0.0, 1.0);
  vec3 resultado = base * (vec3(2.4, 2.15, 1.7) * difusa + vec3(0.24, 0.30, 0.28));
  float brilho = clamp(dot(n, normalize(uLuz + vec3(0.0, 0.0, 1.0))), 0.0, 1.0);
  resultado += pow(brilho, 30.0) * 0.035 * (0.4 + fibras) * (1.0 - bainha * 0.7);

  // As bordas e o miolo recebem menos luz.
  resultado *= 1.0 - 0.45 * pow(lado, 4.0);
  resultado *= mix(0.30, 1.0, smoothstep(0.0, 0.6, vAltura)) * mix(uClaridade, 1.0, 0.2);
  // Clareia até o tom da nervura central, onde os dois se juntam.
  resultado *= mix(1.0, 1.18, smoothstep(0.6, 1.0, vAltura) * uMaturidade);
  cor = vec4(paraTela(resultado) * a, a);
}
`;
