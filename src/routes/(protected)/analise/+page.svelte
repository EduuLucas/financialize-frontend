<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api';
  import type { MesNoRelatorio } from '$lib/api';
  import { carregarCategorias, categorias, COR_SEM_CATEGORIA, corDaCategoria, criarCategoria } from '$lib/categorias';
  import { formatarCentavos, nomeDoMes } from '$lib/dinheiro';
  import { mesCurto } from '$lib/graficos';
  import { carregando, carregar, detalhe, erro } from '$lib/mesAtual';
  import SeletorMes from '../../../components/finance/SeletorMes.svelte';
  import Icone from '../../../components/icons/Icone.svelte';
  import BarrasCategorias from '../../../components/graficos/BarrasCategorias.svelte';
  import EvolucaoMensal from '../../../components/graficos/EvolucaoMensal.svelte';
  import PilhaCategorias from '../../../components/graficos/PilhaCategorias.svelte';

  /** Quantos meses os gráficos de evolução mostram (os mais recentes até o mês aberto). */
  const JANELA = 12;

  let relatorio: MesNoRelatorio[] = [];
  let novaCategoria = '';

  async function carregarRelatorio() {
    try {
      relatorio = await api.relatorio();
    } catch (e) {
      erro.set((e as Error).message);
    }
  }

  onMount(() => {
    carregar();
    carregarCategorias().catch((e) => erro.set((e as Error).message));
  });

  // O relatório acompanha o mês aberto (trocar de mês, virar o mês, criar ou excluir um).
  $: if ($detalhe) carregarRelatorio();

  $: mes = $detalhe?.competencia.mes ?? '';
  $: indice = relatorio.findIndex((m) => m.mes === mes);
  $: atual = indice >= 0 ? relatorio[indice] : undefined;
  $: anterior = indice > 0 ? relatorio[indice - 1] : undefined;
  $: janela = indice >= 0 ? relatorio.slice(Math.max(0, indice - JANELA + 1), indice + 1) : [];

  $: porId = new Map($categorias.map((c) => [c.id, c]));
  const nomeDe = (id: number | null) => (id === null ? 'Sem categoria' : (porId.get(id)?.nome ?? 'Categoria apagada'));
  const corDe = (id: number | null) => (id === null ? COR_SEM_CATEGORIA : corDaCategoria(porId.get(id)?.cor));

  $: barras = (atual?.porCategoria ?? [])
    .filter((p) => p.total > 0)
    .map((p) => ({ nome: nomeDe(p.categoriaId), valor: p.total, cor: corDe(p.categoriaId) }));

  // Camadas da pilha: só categorias que aparecem na janela, na ordem de criação; "sem categoria" no topo.
  $: camadas = [
    ...$categorias.filter((c) => janela.some((m) => m.porCategoria.some((p) => p.categoriaId === c.id && p.total > 0))),
    ...(janela.some((m) => m.porCategoria.some((p) => p.categoriaId === null && p.total > 0)) ? [null] : []),
  ].map((c) => ({ categoriaId: c?.id ?? null, nome: c?.nome ?? 'Sem categoria', cor: corDe(c?.id ?? null) }));

  // ---------- números grandes ----------
  $: maior = atual?.porCategoria.find((p) => p.categoriaId !== null && p.total > 0);
  $: semCategoria = atual?.porCategoria.find((p) => p.categoriaId === null)?.total ?? 0;
  $: variacao = atual && anterior && anterior.gastos > 0 ? (atual.gastos - anterior.gastos) / anterior.gastos : null;
  $: parteDaRenda = atual && atual.receitas > 0 ? atual.gastos / atual.receitas : null;
  const pct = (v: number) => `${Math.round(Math.abs(v) * 100)}%`;

  // ---------- categorias ----------
  async function adicionar() {
    const nome = novaCategoria.trim();
    if (!nome) return;
    erro.set(null);
    try {
      await criarCategoria(nome);
      novaCategoria = '';
    } catch (e) {
      erro.set((e as Error).message);
    }
  }

  async function renomear(id: number, nomeAtual: string) {
    const nome = prompt('Novo nome da categoria:', nomeAtual)?.trim();
    if (!nome || nome === nomeAtual) return;
    erro.set(null);
    try {
      await api.renomearCategoria(id, nome);
      await carregarCategorias();
    } catch (e) {
      erro.set((e as Error).message);
    }
  }

  async function excluir(id: number, nome: string) {
    if (!confirm(`Excluir a categoria "${nome}"? Os lançamentos dela ficam sem categoria.`)) return;
    erro.set(null);
    try {
      await api.excluirCategoria(id);
      await carregarCategorias();
      await carregarRelatorio();
    } catch (e) {
      erro.set((e as Error).message);
    }
  }
</script>

<svelte:head><title>Análise · Financialize</title></svelte:head>

<SeletorMes titulo="Análise" subtitulo="Para onde o dinheiro vai e como os meses se comparam." />

{#if $carregando && !$detalhe}
  <p class="text-neutral-500">Carregando</p>
{:else if $detalhe && atual}
  <!-- Números grandes -->
  <section class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores do mês">
    <div class="card p-6" data-indicador="Gasto no mês">
      <p class="text-sm text-neutral-500">Gasto no mês</p>
      <p class="mt-2 text-3xl font-medium tracking-[-0.02em] tabular-nums" data-valor>{formatarCentavos(atual.gastos)}</p>
      <p class="mt-2 text-sm text-neutral-500" data-variacao>
        {#if variacao === null}
          Sem mês anterior para comparar
        {:else if Math.abs(variacao) < 0.005}
          Igual a {mesCurto(anterior?.mes ?? '')}
        {:else}
          <span class="inline-flex items-center gap-1 font-medium text-neutral-700">
            <span aria-hidden="true">{variacao > 0 ? '▲' : '▼'}</span>
            {pct(variacao)} {variacao > 0 ? 'acima' : 'abaixo'}
          </span>
          de {mesCurto(anterior?.mes ?? '')}
        {/if}
      </p>
    </div>

    <div class="card p-6" data-indicador="Maior categoria">
      <p class="text-sm text-neutral-500">Maior categoria</p>
      {#if maior}
        <p class="mt-2 flex items-center gap-2.5 text-3xl font-medium tracking-[-0.02em]">
          <span class="h-3.5 w-3.5 shrink-0 rounded-full" style="background:{corDe(maior.categoriaId)}" aria-hidden="true"></span>
          <span class="truncate" data-valor>{nomeDe(maior.categoriaId)}</span>
        </p>
        <p class="mt-2 text-sm text-neutral-500">
          <span class="font-medium tabular-nums text-neutral-700">{formatarCentavos(maior.total)}</span>
          · {atual.gastos > 0 ? pct(maior.total / atual.gastos) : '0%'} dos gastos
        </p>
      {:else}
        <p class="mt-2 text-3xl font-medium tracking-[-0.02em] text-neutral-400" data-valor>—</p>
        <p class="mt-2 text-sm text-neutral-500">Nenhum gasto categorizado</p>
      {/if}
    </div>

    <div class="card p-6" data-indicador="Parte da renda">
      <p class="text-sm text-neutral-500">Parte da renda gasta</p>
      <p class="mt-2 text-3xl font-medium tracking-[-0.02em] tabular-nums" data-valor>
        {parteDaRenda === null ? '—' : pct(parteDaRenda)}
      </p>
      <p class="mt-2 text-sm text-neutral-500">
        {parteDaRenda === null ? 'Sem receitas neste mês' : `de ${formatarCentavos(atual.receitas)} em receitas`}
      </p>
    </div>

    <div class="card p-6" data-indicador="Sem categoria">
      <p class="text-sm text-neutral-500">Sem categoria</p>
      <p class="mt-2 text-3xl font-medium tracking-[-0.02em] tabular-nums" data-valor>{formatarCentavos(semCategoria)}</p>
      <p class="mt-2 text-sm text-neutral-500">
        {#if semCategoria > 0}
          <a href="/cards" class="text-orange-700 hover:underline">Categorizar em Cartões e contas</a>
        {:else}
          Tudo categorizado
        {/if}
      </p>
    </div>
  </section>

  <!-- Gastos por categoria -->
  <section class="card mb-6 p-5 sm:p-6">
    <h2 class="text-lg font-medium tracking-tight">Gastos por categoria</h2>
    <p class="mb-5 text-sm text-neutral-500">Tudo que foi lançado em {nomeDoMes(atual.mes)}, pago ou não.</p>
    {#if barras.length > 0}
      <BarrasCategorias itens={barras} total={atual.gastos} />
    {:else}
      <p class="py-6 text-center text-sm text-neutral-500">Nenhum gasto neste mês.</p>
    {/if}
  </section>

  <!-- Evolução -->
  <div class="mb-8 grid grid-cols-1 gap-6 2xl:grid-cols-[3fr_2fr]">
    <section class="card p-5 sm:p-6">
      <h2 class="text-lg font-medium tracking-tight">Receitas e gastos por mês</h2>
      <p class="mb-5 text-sm text-neutral-500">Até {JANELA} meses, terminando em {nomeDoMes(atual.mes)}.</p>
      <EvolucaoMensal meses={janela} destaque={atual.mes} />
    </section>

    <section class="card p-5 sm:p-6">
      <h2 class="text-lg font-medium tracking-tight">Categorias ao longo dos meses</h2>
      <p class="mb-5 text-sm text-neutral-500">Como o gasto de cada mês se divide.</p>
      <PilhaCategorias meses={janela} {camadas} destaque={atual.mes} />
    </section>
  </div>

  <!-- Gerenciar categorias -->
  <section class="card p-5 sm:p-6">
    <h2 class="text-lg font-medium tracking-tight">Categorias</h2>
    <p class="mb-4 text-sm text-neutral-500">Defina a categoria de cada gasto em Cartões e contas.</p>
    <ul class="mb-5 flex flex-wrap gap-2">
      {#each $categorias as c (c.id)}
        <li class="flex items-center gap-1 rounded-lg border border-neutral-900/10 bg-white py-0.5 pl-3 pr-0.5 text-sm">
          <span class="h-2.5 w-2.5 rounded-full" style="background:{corDaCategoria(c.cor)}" aria-hidden="true"></span>
          <span class="ml-1.5">{c.nome}</span>
          <button class="btn-icone p-1.5!" on:click={() => renomear(c.id, c.nome)} aria-label="Renomear {c.nome}" title="Renomear"><Icone nome="lapis" tamanho={16} /></button>
          <button class="btn-icone p-1.5! hover:bg-red-50! hover:text-red-700!" on:click={() => excluir(c.id, c.nome)} aria-label="Excluir {c.nome}" title="Excluir"><Icone nome="lixo" tamanho={16} /></button>
        </li>
      {/each}
    </ul>
    <form class="flex flex-wrap items-end gap-3" on:submit|preventDefault={adicionar}>
      <label class="campo min-w-48 flex-1 sm:max-w-xs">
        Nova categoria
        <input class="entrada" bind:value={novaCategoria} placeholder="Ex.: Pets" maxlength="200" />
      </label>
      <button class="btn btn-primario"><Icone nome="mais" tamanho={18} /> Adicionar</button>
    </form>
  </section>
{/if}
