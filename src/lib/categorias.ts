// Categorias de gasto: lista compartilhada pelas telas e as cores dos gráficos.
import { writable } from 'svelte/store';
import { api } from './api';
import type { Categoria } from './api';

export const categorias = writable<Categoria[]>([]);

export async function carregarCategorias() {
  categorias.set(await api.categorias());
}

/** Cria a categoria e já a coloca na lista. */
export async function criarCategoria(nome: string): Promise<Categoria> {
  const nova = await api.criarCategoria(nome);
  categorias.update((l) => [...l, nova]);
  return nova;
}

// Paleta categórica dos gráficos (8 tons validados, na ordem fixa: cada categoria guarda o número do seu tom).
const PALETA = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const SEM_COR_PROPRIA = '#a8a29e';
export const COR_SEM_CATEGORIA = '#d6d3d1';

/** Cor de uma categoria nos gráficos. */
export function corDaCategoria(cor: number | undefined): string {
  return cor === undefined ? COR_SEM_CATEGORIA : (PALETA[cor] ?? SEM_COR_PROPRIA);
}
