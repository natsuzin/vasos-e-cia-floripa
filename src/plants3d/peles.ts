/**
 * Folhas de verdade, tiradas das fotos das plantas da loja. Cada par diz em que coluna de
 * `textures/peles.webp` elas começam e quantas são. A ordem vem de `tools/skins`.
 */
export const PELES = {
  lirio: [0, 4],
  dracena: [4, 3],
  chefleraVerde: [7, 2],
  chefleraAmarela: [9, 2],
  rafia: [11, 2],
  florDaBuganvilia: [13, 1],
  folhaDaBuganvilia: [14, 1],
} as const satisfies Record<string, readonly [number, number]>;

export const MEDIDAS_DAS_PELES = { largura: 128, altura: 512, total: 15 } as const;
