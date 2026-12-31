/** Crescimento da costela-de-adão na abertura. Tempos em segundos. */
export const CRESCIMENTO = {
  /** Tempo com o vaso vazio antes do primeiro broto. */
  esperaInicial: 0.2,
  /** Quanto cada folha leva para brotar, desenrolar e pousar. */
  duracaoDaFolha: 2.6,
  /** Tempo a mais para a última folha. As outras ganham uma parte disso. */
  calmaNoFinal: 2.6,
  /** Tempo entre o nascimento de uma folha e o da próxima. */
  intervaloEntreFolhas: 0.19,
  /** Balanço das folhas depois de abertas, em graus. 0 desliga. */
  brisa: 1.1,
} as const;

/** Pedrinhas que cobrem a terra enquanto a planta cresce. Tempos em segundos. */
export const PEDRINHAS = {
  /** Quando cai a primeira, contando do começo da cena. */
  inicio: 0.35,
  /** Tempo entre a primeira e a última começarem a cair. */
  duracao: 2.8,
  /** Quanto cada uma leva para chegar ao vaso. */
  queda: 0.65,
  /** Troca suave das pedrinhas soltas pela foto pronta. */
  acabamento: 0.6,
} as const;

/** Logo que encolhe até o cabeçalho quando a página rola. */
export const LOGO_NA_ROLAGEM = {
  /** Tempo, em segundos, que a logo leva para alcançar a rolagem. */
  suavizacao: 0.22,
  /** Quanto rolar até ela ficar pequena. 1 é a distância que ela sobe. */
  percurso: 1.3,
} as const;

/** Títulos e descrições, que surgem na primeira vez em que entram na tela. */
export const ENTRADA_DOS_TEXTOS = {
  /** Tempo, em segundos, entre o item entrar na tela e começar a surgir. */
  espera: 0.12,
  /** Quanto cada item leva para surgir, em segundos. */
  duracao: 1.3,
  /** Tempo, em segundos, entre um item e o seguinte quando entram juntos. */
  intervalo: 0.18,
  /** Quanto o item precisa subir além da borda de baixo da tela, em pixels. */
  margem: 64,
} as const;

/** Sai devagar por um instante, acelera e vai freando até parar. */
const sairEFrear = (andamento: number) => 1 - (1 - andamento ** 1.6) ** 3;

/**
 * Caminhonete que passa pelas cidades quando a seção da entrega chega à tela, e volta
 * quando ela sai por baixo. O tempo é próprio: presa à rolagem, ela andaria aos pulinhos
 * no fim, quando a página avança de um em um pixel.
 */
export const PASSEIO_DA_ENTREGA = {
  /** Posição do topo da seção na tela em que ela sai. */
  inicio: 'top 68%',
  /** Quantos pixels a seção desce, a partir do encaixe, até ela começar a voltar. */
  folgaDaVolta: 8,
  /** Em segundos. Ela para um pouco depois da página, para a freada aparecer. */
  duracao: 1.17,
  ritmo: sairEFrear,
} as const;

/** Fila de avaliações, que anda para o lado enquanto a página rola. */
export const FILA_DE_AVALIACOES = {
  /** Quanto rolar para cada pixel que a fila anda. Menor é mais rápido. */
  percurso: 0.8,
  /** Tempo, em segundos, que a fila leva para alcançar a rolagem. */
  suavizacao: 0.8,
} as const;

/** Planta que sai de trás do botão do WhatsApp com o mouse em cima. */
export const PLANTA_DO_BOTAO: 'costela' | 'buganvilia' = 'buganvilia';

/** Vasos em 3D que passam para o lado. Ângulos em graus e tempos em segundos. */
export const DESFILE_DE_VASOS = {
  /** Quanto o vaso inclina e gira enquanto espera. 0 desliga. */
  balanco: 1.1,
  giro: 16,
  /** Tempo de uma ida e volta desse movimento. */
  duracao: 8,
  /** Quanto ele gira ao sair do centro. */
  giroNaTroca: 130,
  /** Quanto maior, mais rápido o próximo chega ao centro. */
  rapidez: 4.5,
  rapidezDaCor: 5,
} as const;

/** Plantas que passam para o lado. Os nomes são os mesmos dos vasos. */
export const DESFILE_DE_PLANTAS = {
  giro: 24,
  duracao: 14,
  giroNaTroca: 80,
  rapidez: 4.2,
} as const;

/** Plantas nos vasos da página de cuidados. O vaso fica parado e só as folhas se mexem. */
export const PLANTAS_NOS_VASOS = {
  /** Força da brisa nas folhas. 1 é a mesma do desfile e 0 desliga. */
  brisa: 0.8,
  /** Até quantos graus cada planta fica virada, para não olharem todas para o mesmo lado. */
  pose: 28,
} as const;

/** Ponto que anda pela linha do índice, na página de cuidados. */
export const INDICE_DE_PLANTAS = {
  duracao: 0.7,
  ritmo: 'power2.out',
} as const;

/** Página que passa sozinha para a próxima seção, no computador. Tempos em segundos. */
export const PASSAGEM_DE_SECAO = {
  /** Quanto da próxima seção precisa aparecer. 1 é a tela inteira. */
  aparecer: 0.05,
  duracao: 1.2,
  ritmo: sairEFrear,
  /** Quando a página já vinha rolando: sai na velocidade em que está e só freia. */
  ritmoEmbalado: 'power2.out',
  /** Tempo sem girar a roda até a página deixar de estar embalada. */
  pausaDoEmbalo: 0.35,
  /** Pausa na roda do mouse que separa um giro do próximo. */
  pausaDaRoda: 0.12,
  /** Depois disso, girar sem parar volta a rolar. */
  limiteDaRoda: 1,
  /** Girar por mais que isso, sem perder força, interrompe a passagem. */
  insistencia: 0.3,
  /** Faltando menos que isso da tela, um novo giro já leva à seção seguinte. */
  quaseChegando: 0.2,
  /** Depois de rolar livre, tempo parada antes de encaixar a seção na tela. */
  esperaParaEncaixar: 0.18,
  /** Tempo sem rolar, no teclado, antes de a página passar. */
  esperaDoTeclado: 0.1,
} as const;
