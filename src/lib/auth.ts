import { goto } from '$app/navigation';
import { api } from './api';
import { reiniciar } from './mesAtual';
import { limparSessao } from './sessao';

/** Encerra a sessão no servidor e no navegador, e volta para a tela de login. */
export async function sair() {
  await api.logout().catch(() => {}); // mesmo se o servidor não responder, sai daqui
  limparSessao();
  reiniciar();
  await goto('/login');
}
