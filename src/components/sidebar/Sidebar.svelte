<script lang="ts">
  import { page } from '$app/stores';
  import { sair } from '$lib/auth';
  import { usuario } from '$lib/sessao';
  import Icone from '../icons/Icone.svelte';
  import type { NomeIcone } from '../icons/Icone.svelte';

  const itens: { href: string; rotulo: string; icone: NomeIcone }[] = [
    { href: '/', rotulo: 'Geral', icone: 'painel' },
    { href: '/cards', rotulo: 'Cartões e contas', icone: 'cartao' },
    { href: '/analise', rotulo: 'Análise', icone: 'grafico' },
  ];

  $: atual = $page.url.pathname;
</script>

<nav
  class="flex shrink-0 items-center gap-1 bg-stone-950 px-4 py-3 text-stone-300 md:h-full md:w-60 md:flex-col md:items-stretch md:gap-1 md:px-3 md:py-6"
  aria-label="Navegação principal"
>
  <a href="/" class="mr-4 flex items-center gap-2.5 px-2 md:mr-0 md:mb-8">
    <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
      <Icone nome="carteira" />
    </span>
    <span class="hidden text-lg font-semibold tracking-tight text-white sm:inline">Financialize</span>
  </a>

  {#each itens as item (item.href)}
    {@const ativo = atual === item.href}
    <a
      href={item.href}
      class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors
        {ativo ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'}"
      aria-current={ativo ? 'page' : undefined}
      aria-label={item.rotulo}
      title={item.rotulo}
    >
      <Icone nome={item.icone} class={ativo ? 'text-orange-400' : ''} />
      <span class="hidden sm:inline">{item.rotulo}</span>
    </a>
  {/each}

  <div class="ml-auto flex items-center gap-3 md:mt-auto md:ml-0 md:flex-col md:items-stretch md:gap-2 md:border-t md:border-white/10 md:pt-4">
    {#if $usuario}
      <div class="hidden px-3 md:block">
        <p class="truncate text-[15px] font-medium text-white">{$usuario.nome}</p>
        <p class="truncate text-sm text-stone-400">{$usuario.email}</p>
      </div>
    {/if}
    <button
      class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors hover:bg-white/5 hover:text-white"
      on:click={sair}
      aria-label="Sair"
    >
      <Icone nome="sair" />
      <span class="hidden md:inline">Sair</span>
    </button>
  </div>
</nav>
