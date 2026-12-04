<script lang="ts">
  import { api } from '$lib/api';
  import { nomeDoMes } from '$lib/dinheiro';
  import { carregar, competencias, detalhe, erro } from '$lib/mesAtual';
  import Icone from '../icons/Icone.svelte';

  export let titulo: string;
  export let subtitulo = '';

  const hoje = new Date();
  let novoMes = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;
  let ocupado = false;

  $: atual = $detalhe?.competencia;
  $: indice = atual ? $competencias.findIndex((c) => c.id === atual!.id) : -1;
  $: anterior = indice > 0 ? $competencias[indice - 1] : undefined;
  $: seguinte = indice >= 0 ? $competencias[indice + 1] : undefined;
  $: ehUltimo = !!atual && !seguinte;

  async function agir(acao: () => Promise<number | undefined>) {
    ocupado = true;
    erro.set(null);
    try {
      await carregar(await acao());
    } catch (e) {
      erro.set((e as Error).message);
    } finally {
      ocupado = false;
    }
  }

  const trocar = (e: Event) => carregar(Number((e.target as HTMLSelectElement).value));
  const criarPrimeiro = () => agir(async () => (await api.criarCompetencia(novoMes)).id);
  const criarProximo = () => agir(async () => (await api.criarProximaCompetencia(atual!.id)).id);
  function excluir() {
    if (!atual) return;
    if (!confirm(`Excluir ${nomeDoMes(atual.mes)} e todos os lançamentos e receitas dele?`)) return;
    agir(async () => {
      await api.excluirCompetencia(atual!.id);
      return undefined;
    });
  }
</script>

<header class="mb-8 flex flex-wrap items-end justify-between gap-4">
  <div>
    <h1 class="text-3xl font-semibold tracking-tight text-stone-900">{titulo}</h1>
    {#if subtitulo}<p class="mt-1 text-[15px] text-stone-500">{subtitulo}</p>{/if}
  </div>

  {#if atual}
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex items-center rounded-xl border border-stone-300 bg-white shadow-sm">
        <button
          class="btn-icone rounded-r-none"
          disabled={!anterior}
          class:opacity-30={!anterior}
          on:click={() => anterior && carregar(anterior.id)}
          aria-label="Mês anterior"
        >
          <Icone nome="esquerda" />
        </button>
        <select
          class="cursor-pointer appearance-none border-x border-stone-200 bg-transparent px-4 py-2 text-center text-[15px] font-semibold text-stone-900 focus:outline-none"
          value={atual.id}
          on:change={trocar}
          aria-label="Mês"
        >
          {#each $competencias as c (c.id)}
            <option value={c.id}>{nomeDoMes(c.mes)}</option>
          {/each}
        </select>
        <button
          class="btn-icone rounded-l-none"
          disabled={!seguinte}
          class:opacity-30={!seguinte}
          on:click={() => seguinte && carregar(seguinte.id)}
          aria-label="Próximo mês"
        >
          <Icone nome="direita" />
        </button>
      </div>
      {#if ehUltimo}
        <button
          class="btn btn-primario"
          disabled={ocupado}
          on:click={criarProximo}
          title="Copia gastos recorrentes, avança as parcelas, remove o que terminou e copia receitas recorrentes"
        >
          Virar para o próximo mês
          <Icone nome="seta" tamanho={18} />
        </button>
      {/if}
      <button class="btn-icone hover:bg-red-50! hover:text-red-700!" disabled={ocupado} on:click={excluir} aria-label="Excluir mês" title="Excluir mês">
        <Icone nome="lixo" />
      </button>
    </div>
  {/if}
</header>

{#if $erro}
  <div class="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800" role="alert">
    <Icone nome="alerta" class="mt-0.5" />
    <p class="flex-1">{$erro}</p>
    <button class="text-red-700 hover:text-red-900" on:click={() => erro.set(null)} aria-label="Fechar aviso">
      <Icone nome="x" tamanho={18} />
    </button>
  </div>
{/if}

{#if !atual && $competencias.length === 0}
  <div class="card mx-auto max-w-lg p-8 text-center">
    <span class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
      <Icone nome="carteira" tamanho={24} />
    </span>
    <h2 class="text-xl font-semibold">Comece pelo primeiro mês</h2>
    <p class="mt-2 text-[15px] text-stone-500">
      Escolha o mês que você quer controlar. Depois, cada novo mês é criado a partir do anterior.
    </p>
    <form class="mt-6 flex flex-wrap items-end justify-center gap-3" on:submit|preventDefault={criarPrimeiro}>
      <label class="campo text-left">
        Mês
        <input type="month" class="entrada" bind:value={novoMes} required />
      </label>
      <button class="btn btn-primario" disabled={ocupado}>Criar mês</button>
    </form>
  </div>
{/if}
