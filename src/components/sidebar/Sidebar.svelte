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

  const linha =
    'flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900';
</script>

<nav
  class="flex shrink-0 items-center gap-0.5 px-4 py-2 md:h-full md:w-60 md:flex-col md:items-stretch md:px-3 md:py-5"
  aria-label="Navegação principal"
>
  <a href="/" class="mr-4 flex h-9 items-center gap-2 px-2.5 md:mr-0 md:mb-6">
    <Icone nome="carteira" tamanho={20} class="text-orange-700" />
    <span class="hidden text-base font-medium tracking-tight sm:inline">Financialize</span>
  </a>

  {#each itens as item (item.href)}
    {@const ativo = atual === item.href}
    <a
      href={item.href}
      class="{linha} {ativo ? 'bg-neutral-100 text-neutral-900 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]' : ''}"
      aria-current={ativo ? 'page' : undefined}
      aria-label={item.rotulo}
      title={item.rotulo}
    >
      <Icone nome={item.icone} />
      <span class="hidden sm:inline">{item.rotulo}</span>
    </a>
  {/each}

  <div class="ml-auto flex items-center gap-2 md:mt-auto md:ml-0 md:flex-col md:items-stretch md:gap-1 md:border-t md:border-neutral-900/10 md:pt-4">
    {#if $usuario}
      <div class="hidden px-2.5 pb-2 md:block">
        <p class="truncate text-sm text-neutral-900">{$usuario.nome}</p>
        <p class="truncate font-mono text-xs text-neutral-500">{$usuario.email}</p>
      </div>
    {/if}
    <button class={linha} on:click={sair} aria-label="Sair">
      <Icone nome="sair" />
      <span class="hidden md:inline">Sair</span>
    </button>
  </div>
</nav>
