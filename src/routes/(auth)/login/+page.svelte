<script lang="ts">
  import { goto } from '$app/navigation';
  import { api } from '$lib/api';
  import { reiniciar } from '$lib/mesAtual';
  import { iniciarSessao } from '$lib/sessao';

  let email = '';
  let senha = '';
  let erro = '';
  let enviando = false;

  async function entrar() {
    erro = '';
    enviando = true;
    try {
      const sessao = await api.login(email.trim(), senha);
      reiniciar();
      iniciarSessao(sessao.token, sessao.usuario);
      await goto('/');
    } catch (e) {
      erro = (e as Error).message;
    } finally {
      enviando = false;
    }
  }
</script>

<svelte:head><title>Entrar · Financialize</title></svelte:head>

<h1 class="text-2xl font-medium tracking-tight">Entrar</h1>
<p class="mt-1 text-sm text-neutral-500">Use o e-mail e a senha da sua conta.</p>

<form class="mt-6 flex flex-col gap-4" on:submit|preventDefault={entrar}>
  <label class="campo">
    E-mail
    <input class="entrada" type="email" bind:value={email} required autocomplete="email" />
  </label>
  <label class="campo">
    Senha
    <input class="entrada" type="password" bind:value={senha} required autocomplete="current-password" />
  </label>

  {#if erro}
    <p class="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">{erro}</p>
  {/if}

  <button class="btn btn-primario mt-2" disabled={enviando}>{enviando ? 'Entrando' : 'Entrar'}</button>
</form>

<p class="mt-6 text-center text-sm text-neutral-600">
  Ainda não tem conta? <a href="/register" class="font-medium text-orange-700 hover:underline">Criar conta</a>
</p>
