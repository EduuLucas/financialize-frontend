// Estado compartilhado pelas telas: qual mês está aberto e os dados dele.
import { get, writable } from 'svelte/store';
import { api } from './api';
import type { Competencia, CompetenciaDetalhada } from './api';

const CHAVE = 'financialize:competencia';

export const competencias = writable<Competencia[]>([]);
export const detalhe = writable<CompetenciaDetalhada | null>(null);
export const carregando = writable(true);
export const erro = writable<string | null>(null);

/** Esvazia o que estava na tela (ao trocar de usuário). */
export function reiniciar() {
  competencias.set([]);
  detalhe.set(null);
  carregando.set(true);
  erro.set(null);
}

function lembrar(id: number | null) {
  if (id === null) localStorage.removeItem(CHAVE);
  else localStorage.setItem(CHAVE, String(id));
}

/** Busca a lista de meses e abre o mês indicado, o último aberto ou o mais recente. */
export async function carregar(abrirId?: number) {
  carregando.set(true);
  erro.set(null);
  try {
    const lista = await api.competencias();
    competencias.set(lista);
    const desejado = abrirId ?? Number(localStorage.getItem(CHAVE));
    const alvo = lista.find((c) => c.id === desejado) ?? lista.at(-1);
    lembrar(alvo?.id ?? null);
    detalhe.set(alvo ? await api.competencia(alvo.id) : null);
  } catch (e) {
    erro.set((e as Error).message);
  } finally {
    carregando.set(false);
  }
}

/** Busca de novo os dados do mês aberto (depois de qualquer alteração). */
export async function recarregar() {
  const atual = get(detalhe);
  if (!atual) return carregar();
  try {
    detalhe.set(await api.competencia(atual.competencia.id));
  } catch (e) {
    erro.set((e as Error).message);
  }
}

/** Roda uma alteração no backend, mostra o erro se houver e atualiza a tela. */
export async function executar(acao: () => Promise<unknown>): Promise<boolean> {
  erro.set(null);
  try {
    await acao();
    await recarregar();
    return true;
  } catch (e) {
    erro.set((e as Error).message);
    return false;
  }
}
