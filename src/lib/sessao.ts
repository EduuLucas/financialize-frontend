// Quem está logado. O token fica no navegador (localStorage) e vai em cada chamada à API.
import { browser } from '$app/environment';
import { writable } from 'svelte/store';

const CHAVE_TOKEN = 'financialize:token';
const CHAVE_MES = 'financialize:competencia';

export interface UsuarioLogado {
  id: number;
  nome: string;
  email: string;
}

export const usuario = writable<UsuarioLogado | null>(null);

export const lerToken = () => (browser ? localStorage.getItem(CHAVE_TOKEN) : null);

export function iniciarSessao(token: string, quem: UsuarioLogado) {
  localStorage.removeItem(CHAVE_MES); // o mês lembrado era de outro usuário
  localStorage.setItem(CHAVE_TOKEN, token);
  usuario.set(quem);
}

export function limparSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_MES);
  usuario.set(null);
}
