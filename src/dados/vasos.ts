export interface CorDeVaso {
  id: string;
  nome: string;
  cor: string;
}

export const CORES_DE_VASO: CorDeVaso[] = [
  { id: 'terracota', nome: 'Terracota', cor: '#cc6a3a' },
  { id: 'vermelho', nome: 'Vermelho', cor: '#c93a48' },
  { id: 'areia', nome: 'Areia', cor: '#f3ece0' },
  { id: 'azul-claro', nome: 'Azul-claro', cor: '#bccdf2' },
  { id: 'preto', nome: 'Preto', cor: '#3a3d4c' },
];
