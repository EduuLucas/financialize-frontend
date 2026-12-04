import { redirect } from '@sveltejs/kit';
import { lerToken } from '$lib/sessao';

// Telas de entrada rodam só no navegador, como o resto do app.
export const ssr = false;

export const load = () => {
  if (lerToken()) redirect(307, '/');
};
