import { get } from 'svelte/store';
import { redirect } from '@sveltejs/kit';
import { api } from '$lib/api';
import { lerToken, usuario } from '$lib/sessao';

// As telas do app falam direto com o backend pelo navegador.
export const ssr = false;

export const load = async () => {
  if (!lerToken()) redirect(307, '/login');
  // Confirma que a sessão ainda vale (se não, a chamada leva ao login) e carrega o nome para o menu.
  if (get(usuario)) return;
  try {
    usuario.set(await api.eu());
  } catch (erro) {
    if (!lerToken()) redirect(307, '/login'); // a sessão venceu e a api já limpou o token
    throw erro;
  }
};
