export interface Cuidados {
  luz: string;
  rega: string;
  ambiente: string;
  animais: string;
  dica: string;
}

/** Cuidados de cada planta. As chaves são os únicos `id` aceitos em `plantas.ts`. */
export const CUIDADOS = {
  'lirio-da-paz': {
    luz: 'Claridade sem sol direto, que queima as folhas.',
    rega: 'Quando a parte de cima da terra começar a secar.',
    ambiente: 'Interno. Gosta de umidade e não gosta de vento frio.',
    animais: 'Tóxica para cães e gatos se for mastigada.',
    dica: 'Folhas caídas costumam ser sede. Regue e ela se levanta em poucas horas.',
  },
  'espada-de-sao-jorge': {
    luz: 'Aceita de meia-sombra a sol. Cresce melhor com boa claridade.',
    rega: 'Só com a terra bem seca. No inverno, menos ainda.',
    ambiente: 'Interno ou externo.',
    animais: 'Tóxica para cães e gatos se for mastigada.',
    dica: 'O erro mais comum é o excesso de água, que apodrece a raiz.',
  },
  'palmeira-areca': {
    luz: 'Bastante claridade, com pouco sol direto.',
    rega: 'Mantenha a terra levemente úmida, sem água parada no prato.',
    ambiente: 'Interno bem iluminado ou varanda protegida.',
    animais: 'Não é considerada tóxica para cães e gatos.',
    dica: 'Pontas marrons são sinal de ar seco. Deixe longe do ar-condicionado.',
  },
  dracena: {
    luz: 'Claridade sem sol forte. Tolera cantos com menos luz.',
    rega: 'Quando os primeiros centímetros de terra estiverem secos.',
    ambiente: 'Interno ou externo protegido.',
    animais: 'Tóxica para cães e gatos se for mastigada.',
    dica: 'Gire o vaso de tempos em tempos para ela crescer por igual.',
  },
  'palmeira-fenix': {
    luz: 'De meia-sombra a sol direto.',
    rega: 'Quando a parte de cima da terra secar. No calor, com mais frequência.',
    ambiente: 'Externo ou varanda bem iluminada.',
    animais: 'Não é considerada tóxica, mas tem espinhos perto do tronco.',
    dica: 'Corte só as folhas secas e use luvas por causa dos espinhos.',
  },
  'costela-de-adao': {
    luz: 'Bastante claridade, sem sol forte direto.',
    rega: 'Quando os primeiros centímetros de terra estiverem secos.',
    ambiente: 'Interno ou externo protegido.',
    animais: 'Tóxica para cães e gatos se for mastigada.',
    dica: 'Ela é trepadeira. Um apoio no vaso ajuda a crescer para cima.',
  },
  buganvilia: {
    luz: 'Sol direto por várias horas do dia.',
    rega: 'Só com a terra seca. Água demais diminui a floração.',
    ambiente: 'Externo, como sacadas, jardins e entradas.',
    animais: 'Tem espinhos e a seiva pode irritar. Evite que os animais mastiguem.',
    dica: 'Pode depois da floração para ela voltar mais cheia.',
  },
  'hibisco-variegata': {
    luz: 'Bastante sol. Com pouca luz, as folhas perdem o branco.',
    rega: 'Quando a parte de cima da terra começar a secar.',
    ambiente: 'Externo ou varanda ensolarada.',
    animais: 'Evite que os animais mastiguem as folhas.',
    dica: 'Apare as pontas de vez em quando para manter as copas redondas.',
  },
  'palmeira-rafia': {
    luz: 'Claridade sem sol direto. Tolera cantos com menos luz.',
    rega: 'Quando a parte de cima da terra secar, sem encharcar.',
    ambiente: 'Interno ou externo com sombra.',
    animais: 'Não é considerada tóxica para cães e gatos.',
    dica: 'Passe um pano úmido nas folhas para tirar o pó.',
  },
  cheflera: {
    luz: 'Bastante claridade. Aceita sol se for acostumada aos poucos.',
    rega: 'Quando os primeiros centímetros de terra estiverem secos.',
    ambiente: 'Externo ou interno bem iluminado.',
    animais: 'Tóxica para cães e gatos se for mastigada.',
    dica: 'Folhas amarelando e caindo costumam ser excesso de água.',
  },
  'pata-de-elefante': {
    luz: 'Bastante claridade ou sol direto.',
    rega: 'Só com a terra bem seca. A base do tronco guarda água.',
    ambiente: 'Externo ou interno bem iluminado.',
    animais: 'Não é considerada tóxica para cães e gatos.',
    dica: 'Prefere faltar água a sobrar. No inverno, regue bem menos.',
  },
  iuca: {
    luz: 'Sol direto ou muita claridade.',
    rega: 'Só com a terra bem seca.',
    ambiente: 'Interno perto da janela ou externo.',
    animais: 'Tóxica para cães e gatos se for mastigada.',
    dica: 'Gire o vaso de tempos em tempos para ela não inclinar para a luz.',
  },
} satisfies Record<string, Cuidados>;

export type IdDaPlanta = keyof typeof CUIDADOS;
