/** Metade do trecho reto da jardineira. Também define onde ficam os pés e a sombra. */
export const METADE_DA_JARDINEIRA = 0.5;

/** Espessura da parede na boca do vaso. */
export const ESPESSURA_DA_BORDA = 0.07;

/** Posição na cena e câmera, iguais para o vaso, os pés e a sombra. */
export const CAMERA = `
uniform vec3 uLugar;
uniform float uGiro;
uniform float uBalanco;
uniform float uTamanho;
uniform float uProporcao;

const float INCLINACAO = 0.2;
const float DISTANCIA = 9.0;
const float FOCO = 8.6;
const float ALTURA_DO_OLHAR = 0.77;

vec3 girar(vec3 p) {
  float c = cos(uGiro), s = sin(uGiro);
  p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  float cb = cos(uBalanco), sb = sin(uBalanco);
  return vec3(cb * p.x - sb * p.y, sb * p.x + cb * p.y, p.z);
}

vec4 projetar(vec3 mundo) {
  vec3 p = mundo - vec3(0.0, ALTURA_DO_OLHAR, 0.0);
  float c = cos(INCLINACAO), s = sin(INCLINACAO);
  p = vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  float longe = DISTANCIA - p.z;
  return vec4(p.x * FOCO / uProporcao, p.y * FOCO, (longe - DISTANCIA) * 1.5, longe);
}
`;

export const RUIDO = `
float sortear(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float ruido(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(sortear(i), sortear(i + vec3(1, 0, 0)), f.x),
        mix(sortear(i + vec3(0, 1, 0)), sortear(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(sortear(i + vec3(0, 0, 1)), sortear(i + vec3(1, 0, 1)), f.x),
        mix(sortear(i + vec3(0, 1, 1)), sortear(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float nuvem(vec3 p) {
  return 0.53 * ruido(p) + 0.27 * ruido(p * 2.1 + 7.0) + 0.14 * ruido(p * 4.3 + 3.0)
    + 0.06 * ruido(p * 8.7);
}
`;

/**
 * A forma do vaso. `p.x` dá a volta nele, de 0 a 1. `p.y` sobe por fora (0 a 1), passa
 * pela borda (até 1.1), desce por dentro (até 1.4) e fecha o fundo (até 1.5).
 */
const FORMA = `
uniform float uAltura;
uniform vec4 uRaios;
uniform float uQuina;
uniform int uContorno;
uniform int uRelevo;
uniform bool uPe;
/** Grossura dos pés. 1 é a normal. */
uniform float uGrossura;

const float PI = 3.14159265;
const float BORDA = ${ESPESSURA_DA_BORDA.toFixed(2)};
const float FUNDURA = 0.8;
const float RETA = ${METADE_DA_JARDINEIRA.toFixed(2)};

float raioEm(float s) {
  float n = 1.0 - s;
  float raio = n * n * n * uRaios.x + 3.0 * n * n * s * uRaios.y
    + 3.0 * n * s * s * uRaios.z + s * s * s * uRaios.w;
  float falta = clamp(1.0 - s * uAltura / uQuina, 0.0, 1.0);
  return raio - uQuina * (1.0 - sqrt(1.0 - falta * falta));
}

vec2 contornar(float volta, float raio) {
  if (uContorno == 1) {
    float arco = PI * raio;
    float passo = fract(volta) * (2.0 * arco + 4.0 * RETA);
    if (passo < 2.0 * RETA) return vec2(RETA - passo, raio);
    passo -= 2.0 * RETA;
    if (passo < arco) {
      float a = 0.5 * PI + passo / raio;
      return vec2(-RETA, 0.0) + raio * vec2(cos(a), sin(a));
    }
    passo -= arco;
    if (passo < 2.0 * RETA) return vec2(passo - RETA, -raio);
    float a = 1.5 * PI + (passo - 2.0 * RETA) / raio;
    return vec2(RETA, 0.0) + raio * vec2(cos(a), sin(a));
  }
  float a = 2.0 * PI * volta;
  return raio * vec2(cos(a), sin(a));
}

float relevo(float volta, float s, vec2 parede) {
  float faixa = smoothstep(0.0, 0.015, s) * smoothstep(0.985, 0.965, s);
  if (uRelevo == 1) {
    vec3 p = vec3(parede.x * 5.0, s * uAltura * 120.0, parede.y * 5.0);
    return 0.0046 * faixa * (0.7 * ruido(p) + 0.3 * ruido(p * vec3(3.0, 2.1, 3.0)));
  }
  if (uRelevo == 2) {
    float friso = abs(sin(PI * (volta * 62.0 + s * 12.0)));
    float lisa = smoothstep(0.66, 0.69, s);
    return mix(0.024 * friso * smoothstep(0.0, 0.05, s), 0.03, lisa) * smoothstep(1.0, 0.72, s);
  }
  return 0.0;
}

vec3 superficie(vec2 p) {
  if (uPe) {
    float a = 2.0 * PI * p.x;
    float s = min(p.y, 1.0);
    float raio = uGrossura * mix(0.042, 0.047, s) * (p.y > 1.0 ? max(0.0, 1.0 - (p.y - 1.0) * 3.0) : 1.0);
    return vec3(raio * cos(a), s * uAltura, raio * sin(a));
  }
  float boca = uRaios.w;
  if (p.y <= 1.0) {
    float raio = raioEm(p.y);
    vec2 parede = contornar(p.x, raio);
    vec2 fora = contornar(p.x, raio + relevo(p.x, p.y, parede));
    return vec3(fora.x, p.y * uAltura, fora.y);
  }
  if (p.y <= 1.1) {
    float a = (p.y - 1.0) * 10.0 * PI;
    vec2 borda = contornar(p.x, boca - 0.5 * BORDA * (1.0 - cos(a)));
    return vec3(borda.x, uAltura + 0.3 * BORDA * sin(a), borda.y);
  }
  float descida = min((p.y - 1.1) / 0.3, 1.0) * FUNDURA;
  float fecho = clamp((p.y - 1.4) / 0.1, 0.0, 1.0);
  vec2 dentro = contornar(p.x, (raioEm(1.0 - descida) - BORDA) * (1.0 - 0.98 * fecho));
  return vec3(dentro.x, (1.0 - descida) * uAltura, dentro.y);
}
`;

export const VERTICE_DO_VASO = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec2 aPosicao;
out vec2 vMalha;
${CAMERA}
${RUIDO}
${FORMA}
uniform vec3 uEncaixe;

void main() {
  vMalha = aPosicao;
  vec3 mundo = girar(superficie(aPosicao) + uEncaixe) * uTamanho + uLugar;
  gl_Position = projetar(mundo);
  if (!uPe) return;
  // O pé fica dentro da parede. Só a profundidade avança, para ele aparecer no rebaixo.
  // Os de trás não avançam, senão apareceriam no lado de dentro do vaso.
  float naFrente = smoothstep(-0.25, 0.0, girar(uEncaixe).z);
  vec4 adiante = projetar(mundo + vec3(0.0, 0.0, 0.055 * uTamanho * naFrente));
  gl_Position.z = adiante.z / adiante.w * gl_Position.w;
}
`;

export const FRAGMENTO_DO_VASO = `#version 300 es
precision highp float;
precision highp int;
in vec2 vMalha;
out vec4 cor;
${CAMERA}
${RUIDO}
${FORMA}
uniform vec3 uCor;
uniform vec3 uDetalhe;
uniform float uGranito;
uniform float uMarmore;
uniform sampler2D uMancha;
uniform float uBrilho;
uniform vec3 uFundo;
uniform float uDistante;
/** Até onde sobe o rasgo em que cada pé se encaixa. 0 é sem pés. */
uniform float uRasgo;
/** Distância do centro até a face de fora da parede. */
uniform float uParede;
uniform vec3 uEncaixe;

const vec3 LUZ = normalize(vec3(-0.5, 0.8, 0.6));
const vec3 OLHO = normalize(vec3(0.0, 0.2, 1.0));

/** Quanto de tinta escura há em cada ponto, segundo a foto de um vaso real. */
float tintaDoMarmore(vec2 malha) {
  float s = clamp(malha.y, 0.0, 1.0);
  return 1.0 - texture(uMancha, vec2(malha.x * 2.0, 1.0 - s)).r;
}

/** Parte da parede rebaixada para o pé entrar. */
bool noRasgo(vec3 p) {
  if (uRasgo == 0.0 || uPe || vMalha.y > 1.0 || p.y > uRasgo) return false;
  vec2 q = abs(p.xz);
  float lado = uContorno == 1 ? abs(q.x - RETA) : abs(q.x - q.y) * 0.7071;
  return lado < 0.05 * uGrossura;
}

/** Fundo do pé, que atravessaria a parede e apareceria dentro do vaso. */
bool dentroDoVaso(vec3 p) {
  vec3 q = p + uEncaixe;
  float distancia = uContorno == 1 ? abs(q.z) : length(q.xz);
  return uPe && p.y > uAltura * 0.5 && distancia < uParede - 0.064;
}

vec3 pintar(vec3 p) {
  if (uPe) {
    float fibra = ruido(vec3(p.x * 40.0, p.y * 3.0, p.z * 40.0));
    return vec3(0.42, 0.15, 0.06) * mix(0.8, 1.2, fibra);
  }
  vec3 tom = uCor * mix(0.88, 1.12, nuvem(p * 2.2)) * mix(0.97, 1.03, ruido(p * 130.0));

  if (uGranito > 0.0) {
    float grao = smoothstep(0.7, 0.8, ruido(p * 190.0));
    float graoMiudo = smoothstep(0.74, 0.84, ruido(p * 310.0 + 9.0));
    tom = mix(tom, uDetalhe, 0.62 * max(grao, 0.8 * graoMiudo) * uGranito);
  }
  if (uMarmore > 0.0) tom = mix(tom, uDetalhe, tintaDoMarmore(vMalha) * uMarmore);
  return tom;
}

void main() {
  vec2 passo = vec2(0.0006, 0.0008);
  vec3 p = superficie(vMalha);
  if (dentroDoVaso(p)) discard;
  bool rebaixo = noRasgo(p);
  vec3 normal = cross(
    superficie(vMalha + vec2(0.0, passo.y)) - p,
    superficie(vMalha + vec2(passo.x, 0.0)) - p
  );
  normal = girar(normalize(normal + vec3(0.0, 1e-9, 0.0)));

  // A superfície do polietileno é levemente irregular, nunca lisa como vidro.
  vec3 q = p * 46.0;
  float centro = ruido(q);
  normal = normalize(normal - 0.02 * (1.0 - uBrilho) * vec3(
    ruido(q + vec3(0.4, 0, 0)) - centro, ruido(q + vec3(0, 0.4, 0)) - centro,
    ruido(q + vec3(0, 0, 0.4)) - centro) * 4.0);

  float dentro = uPe ? 0.0 : smoothstep(1.08, 1.4, vMalha.y);
  float sombra = mix(1.0, 0.16, sqrt(dentro));
  float altura = p.y / uAltura;
  if (!uPe) sombra *= mix(0.55, 1.0, smoothstep(-0.03, 0.3, altura));
  // Sombra fina da aba sobre a parede.
  if (!uPe && vMalha.y < 1.0) sombra *= 1.0 - 0.3 * smoothstep(0.93, 0.985, vMalha.y) * float(uRelevo != 0);

  if (rebaixo) sombra *= 0.34;

  vec3 base = pintar(p);
  float direta = smoothstep(-0.12, 1.0, dot(normal, LUZ));
  float contraluz = max(dot(normal, normalize(vec3(0.9, 0.2, 0.3))), 0.0);
  float ceu = normal.y * 0.5 + 0.5;
  vec3 luz = vec3(1.0, 0.96, 0.89) * direta * 0.92
    + mix(vec3(0.2, 0.18, 0.155), vec3(0.42, 0.45, 0.49), ceu)
    + vec3(0.14, 0.15, 0.16) * contraluz;
  // A luz que bate de uma face na outra volta com a cor do próprio vaso.
  luz += base * 0.32 * (1.0 - direta);
  vec3 tom = base * luz * sombra;

  vec3 reflexo = reflect(-OLHO, normal);
  float janela = smoothstep(0.15, 0.85, dot(reflexo, normalize(vec3(-0.75, 0.3, 0.6))));
  float outraJanela = smoothstep(0.5, 0.95, dot(reflexo, normalize(vec3(0.95, 0.15, 0.1))));
  float foco = pow(max(dot(reflexo, LUZ), 0.0), mix(6.0, 30.0, uBrilho));
  float rasante = pow(1.0 - max(dot(normal, OLHO), 0.0), 4.0);
  tom += uBrilho * sombra * vec3(1.0, 0.98, 0.95)
    * (0.075 * janela + 0.05 * outraJanela + 0.1 * foco + 0.12 * rasante);

  tom = pow(clamp(tom, 0.0, 1.0), vec3(1.0 / 2.2));
  cor = vec4(mix(tom, uFundo, uDistante), 1.0);
}
`;

export const VERTICE_DA_SOMBRA = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec2 aPosicao;
out vec2 vChao;
${CAMERA}
void main() {
  vChao = (aPosicao - vec2(0.5, 0.75)) * vec2(5.0, 3.4);
  gl_Position = projetar(vec3(vChao.x, 0.0, vChao.y) * uTamanho + uLugar);
}
`;

export const FRAGMENTO_DA_SOMBRA = `#version 300 es
precision highp float;
precision highp int;
in vec2 vChao;
out vec4 cor;
uniform float uGiro;
uniform float uRaio;
uniform float uReta;
uniform float uForca;

/** Distância até a base do vaso, com a sombra caindo para a direita. */
float distancia(vec2 desvio) {
  vec2 p = vChao - desvio;
  float c = cos(uGiro), s = sin(uGiro);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  return length(vec2(max(abs(p.x) - uReta, 0.0), p.y)) - uRaio;
}

void main() {
  float contato = 1.0 - smoothstep(-0.12, 0.09, distancia(vec2(0.02, -0.01)));
  float caida = 1.0 - smoothstep(-0.45, 0.6, distancia(vec2(0.32, -0.14)));
  float alfa = uForca * (0.42 * contato + 0.26 * caida * caida);
  cor = vec4(vec3(0.07, 0.1, 0.08) * alfa, alfa);
}
`;
