<script lang="ts">
  import { goto } from '$app/navigation';
  import { api } from '$lib/api';
  import { reiniciar } from '$lib/mesAtual';
  import { iniciarSessao } from '$lib/sessao';

  let nome = '';
  let email = '';
  let senha = '';
  let repetir = '';
  let erro = '';
  let enviando = false;

  async function criar() {
    erro = '';
    if (senha !== repetir) {
      erro = 'As senhas não são iguais.';
      return;
    }
    enviando = true;
    try {
      const sessao = await api.cadastrar(nome.trim(), email.trim(), senha);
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

<svelte:head><title>Criar conta · Financialize</title></svelte:head>

<h1 class="text-2xl font-medium tracking-tight">Criar conta</h1>
<p class="mt-1 text-sm text-neutral-500">Seus dados financeiros ficam separados dos de outras contas.</p>

<form class="mt-6 flex flex-col gap-4" on:submit|preventDefault={criar}>
  <label class="campo">
    Nome
    <input class="entrada" bind:value={nome} required maxlength="200" autocomplete="name" />
  </label>
  <label class="campo">
    E-mail
    <input class="entrada" type="email" bind:value={email} required autocomplete="email" />
  </label>
  <label class="campo">
    Senha <span class="font-normal text-neutral-500">(mínimo 8 caracteres)</span>
    <input class="entrada" type="password" bind:value={senha} required minlength="8" autocomplete="new-password" />
  </label>
  <label class="campo">
    Repita a senha
    <input class="entrada" type="password" bind:value={repetir} required minlength="8" autocomplete="new-password" />
  </label>

  {#if erro}
    <p class="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">{erro}</p>
  {/if}

  <button class="btn btn-primario mt-2" disabled={enviando}>{enviando ? 'Criando' : 'Criar conta'}</button>
</form>

<p class="mt-6 text-center text-sm text-neutral-600">
  Já tem conta? <a href="/login" class="font-medium text-orange-700 hover:underline">Entrar</a>
</p>
