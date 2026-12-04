<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api';
  import type { Receita } from '$lib/api';
  import { centavosParaCampo, formatarCentavos, lerCentavos } from '$lib/dinheiro';
  import { carregando, carregar, detalhe, erro, executar } from '$lib/mesAtual';
  import SeletorMes from '../../components/finance/SeletorMes.svelte';
  import Status from '../../components/finance/Status.svelte';
  import Icone from '../../components/icons/Icone.svelte';

  onMount(() => carregar());

  $: resumo = $detalhe?.resumo;
  $: faturaPorId = new Map(($detalhe?.faturas ?? []).map((f) => [f.id, f]));

  // ---------- nova receita ----------
  let mostrarForm = false;
  let descricao = '';
  let valor = '';
  let recorrente = false;
  let campoDescricao: HTMLInputElement;

  async function adicionarReceita() {
    const valorCentavos = lerCentavos(valor);
    if (valorCentavos === null) return erro.set('Valor inválido. Use, por exemplo, 1.234,56.');
    const ok = await executar(() =>
      api.criarReceita($detalhe!.competencia.id, { descricao, valorCentavos, recorrente, recebido: false }),
    );
    if (ok) {
      descricao = '';
      valor = '';
      recorrente = false;
      campoDescricao?.focus();
    }
  }

  // ---------- edição de receita ----------
  let editando: { id: number; descricao: string; valor: string } | null = null;

  function editar(r: Receita) {
    editando = { id: r.id, descricao: r.descricao, valor: centavosParaCampo(r.valorCentavos) };
  }

  async function salvarEdicao() {
    if (!editando) return;
    const valorCentavos = lerCentavos(editando.valor);
    if (valorCentavos === null) return erro.set('Valor inválido. Use, por exemplo, 1.234,56.');
    const { id, descricao } = editando;
    if (await executar(() => api.atualizarReceita(id, { descricao, valorCentavos }))) editando = null;
  }

  function excluirReceita(r: Receita) {
    if (confirm(`Excluir a receita "${r.descricao}"?`)) executar(() => api.excluirReceita(r.id));
  }
</script>

<svelte:head><title>Geral · Financialize</title></svelte:head>

<SeletorMes titulo="Geral" subtitulo="Quanto falta pagar, quanto falta receber e o que sobra no mês." />

{#if $carregando && !$detalhe}
  <p class="text-stone-500">Carregando…</p>
{:else if $detalhe && resumo}
  <!-- Indicadores -->
  <section class="mb-10 grid grid-cols-1 gap-4 lg:grid-cols-3" aria-label="Indicadores">
    <div
      class="card flex flex-col justify-between p-6 lg:row-span-2"
      data-indicador="Resultante esperado"
    >
      <div>
        <p class="text-[15px] font-medium text-stone-600">Resultante esperado</p>
        <p
          class="mt-3 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl"
          class:text-emerald-700={resumo.resultanteEsperado > 0}
          class:text-red-700={resumo.resultanteEsperado < 0}
          data-valor
        >
          {formatarCentavos(resumo.resultanteEsperado)}
        </p>
        <p class="mt-3 text-[15px] leading-relaxed text-stone-500">
          O que sobra se tudo o que está pendente for recebido e pago.
        </p>
      </div>
      <dl class="mt-6 space-y-2 border-t border-stone-100 pt-4 text-[15px]">
        <div class="flex justify-between gap-4">
          <dt class="text-stone-500">A receber</dt>
          <dd class="font-medium tabular-nums">{formatarCentavos(resumo.aReceber)}</dd>
        </div>
        <div class="flex justify-between gap-4">
          <dt class="text-stone-500">− Gastos do mês</dt>
          <dd class="font-medium tabular-nums">{formatarCentavos(resumo.gastosTotais)}</dd>
        </div>
      </dl>
    </div>

    <div class="card p-6" data-indicador="Gastos do mês">
      <p class="text-[15px] font-medium text-stone-600">Gastos do mês</p>
      <p class="mt-2 text-3xl font-semibold tracking-tight tabular-nums" data-valor>{formatarCentavos(resumo.gastosTotais)}</p>
      <p class="mt-2 text-sm text-stone-500">Falta pagar nas listas com fatura em aberto</p>
    </div>

    <div class="card p-6" data-indicador="A receber">
      <p class="text-[15px] font-medium text-stone-600">A receber</p>
      <p class="mt-2 text-3xl font-semibold tracking-tight tabular-nums" data-valor>{formatarCentavos(resumo.aReceber)}</p>
      <p class="mt-2 text-sm text-stone-500">
        Já recebido: <span class="font-medium text-stone-700 tabular-nums" data-indicador="Já recebido"><span data-valor>{formatarCentavos(resumo.recebido)}</span></span>
      </p>
    </div>

    <div class="card p-6 lg:col-span-2" data-indicador="Gastos futuros esperados">
      <div class="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p class="text-[15px] font-medium text-stone-600">Previsão de gastos do próximo mês</p>
          <p class="mt-2 text-3xl font-semibold tracking-tight tabular-nums" data-valor>{formatarCentavos(resumo.gastosFuturos)}</p>
          <p class="mt-2 text-sm text-stone-500">Gastos do mês menos o que termina agora</p>
        </div>
        <div class="rounded-xl bg-orange-50 px-4 py-3 text-right" data-indicador="Diminutivos">
          <p class="text-sm font-medium text-orange-900">Terminam este mês</p>
          <p class="mt-1 text-xl font-semibold text-orange-950 tabular-nums" data-valor>{formatarCentavos(resumo.diminutivos)}</p>
          <p class="mt-0.5 text-xs text-orange-900/70">à vista e últimas parcelas</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Listas -->
  <section class="card mb-8 overflow-hidden">
    <header class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
      <div>
        <h2 class="text-lg font-semibold">Listas do mês</h2>
        <p class="text-sm text-stone-500">Fatura paga sai dos gastos do mês e da previsão.</p>
      </div>
      <a href="/cards" class="btn btn-secundario">
        Ver lançamentos <Icone nome="seta" tamanho={18} />
      </a>
    </header>
    <div class="relative overflow-x-auto">
      <table class="tabela">
        <thead class="bg-stone-50">
          <tr>
            <th>Lista</th>
            <th class="num">Pendente</th>
            <th class="num">Saldo parcelado</th>
            <th class="num">Termina este mês</th>
            <th class="text-right!">Fatura</th>
          </tr>
        </thead>
        <tbody>
          {#each resumo.faturas as f (f.faturaId)}
            {@const fatura = faturaPorId.get(f.faturaId)}
            <tr class:opacity-60={f.paga}>
              <td class="whitespace-nowrap">
                <a class="font-medium hover:text-orange-700 hover:underline" href="/cards#lista-{f.listaId}">{fatura?.lista.nome}</a>
                <span class="ml-1 text-sm text-stone-400">{fatura?.lista.tipo === 'fixas' ? 'contas fixas' : 'cartão'}</span>
              </td>
              <td class="num font-medium">{formatarCentavos(f.pendente)}</td>
              <td class="num text-stone-600">{formatarCentavos(f.saldoParcelado)}</td>
              <td class="num text-stone-600">{formatarCentavos(f.diminutivo)}</td>
              <td class="text-right">
                <Status
                  ativo={f.paga}
                  rotuloAtivo="Paga"
                  rotuloInativo="Em aberto"
                  item="Fatura de {fatura?.lista.nome}"
                  on:alternar={(e) => executar(() => api.marcarFatura(f.faturaId, e.detail))}
                />
              </td>
            </tr>
          {/each}
        </tbody>
        <tfoot class="border-t border-stone-200 bg-stone-50 font-semibold">
          <tr>
            <td class="whitespace-nowrap px-5 py-3.5">Total em aberto</td>
            <td class="num px-5 py-3.5">{formatarCentavos(resumo.gastosTotais)}</td>
            <td></td>
            <td class="num px-5 py-3.5">{formatarCentavos(resumo.diminutivos)}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  </section>

  <!-- Receitas -->
  <section class="card overflow-hidden">
    <header class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
      <div>
        <h2 class="text-lg font-semibold">Receitas</h2>
        <p class="text-sm text-stone-500">As recorrentes são copiadas para o próximo mês na virada.</p>
      </div>
      {#if !mostrarForm}
        <button class="btn btn-primario" on:click={() => (mostrarForm = true)}>
          <Icone nome="mais" tamanho={18} /> Nova receita
        </button>
      {/if}
    </header>

    {#if mostrarForm}
      <form
        class="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-stone-50 px-5 py-4 sm:px-6"
        on:submit|preventDefault={adicionarReceita}
      >
        <label class="campo min-w-48 flex-1">
          Descrição
          <!-- svelte-ignore a11y-autofocus -->
          <input class="entrada" bind:this={campoDescricao} bind:value={descricao} required placeholder="Ex.: salário" autofocus />
        </label>
        <label class="campo w-40">
          Valor
          <input class="entrada text-right" bind:value={valor} required inputmode="decimal" placeholder="0,00" />
        </label>
        <label class="flex items-center gap-2 py-3 text-[15px] text-stone-700">
          <input type="checkbox" class="h-5 w-5 accent-orange-600" bind:checked={recorrente} />
          Recorrente
        </label>
        <div class="flex gap-2">
          <button class="btn btn-primario">Adicionar</button>
          <button type="button" class="btn btn-fantasma" on:click={() => (mostrarForm = false)}>Fechar</button>
        </div>
      </form>
    {/if}

    <div class="relative overflow-x-auto">
      <table class="tabela">
        <thead class="bg-stone-50">
          <tr>
            <th>Descrição</th>
            <th class="num">Valor</th>
            <th>Repete</th>
            <th>Situação</th>
            <th><span class="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {#each $detalhe.receitas as r (r.id)}
            <tr>
              {#if editando?.id === r.id}
                <td colspan="2" class="py-2!">
                  <form class="flex gap-2" id="editar-receita" on:submit|preventDefault={salvarEdicao}>
                    <input class="entrada" bind:value={editando.descricao} required aria-label="Descrição" />
                    <input class="entrada w-36 text-right" bind:value={editando.valor} required inputmode="decimal" aria-label="Valor" />
                  </form>
                </td>
              {:else}
                <td class="min-w-40 font-medium">{r.descricao}</td>
                <td class="num font-medium">{formatarCentavos(r.valorCentavos)}</td>
              {/if}
              <td>
                <button
                  type="button"
                  role="switch"
                  aria-checked={r.recorrente}
                  aria-label="{r.descricao} recorrente"
                  title="Clique para alterar"
                  class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors
                    {r.recorrente ? 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100' : 'border-stone-200 bg-white text-stone-500 hover:bg-stone-50'}"
                  on:click={() => executar(() => api.atualizarReceita(r.id, { recorrente: !r.recorrente }))}
                >
                  {#if r.recorrente}<Icone nome="repetir" tamanho={15} /> Todo mês{:else}Só este mês{/if}
                </button>
              </td>
              <td>
                <Status
                  ativo={r.recebido}
                  rotuloAtivo="Recebido"
                  rotuloInativo="A receber"
                  item={r.descricao}
                  on:alternar={(e) => executar(() => api.atualizarReceita(r.id, { recebido: e.detail }))}
                />
              </td>
              <td class="whitespace-nowrap text-right">
                {#if editando?.id === r.id}
                  <button class="btn btn-primario py-1.5!" form="editar-receita">Salvar</button>
                  <button class="btn btn-fantasma py-1.5!" on:click={() => (editando = null)}>Cancelar</button>
                {:else}
                  <button class="btn-icone" on:click={() => editar(r)} aria-label="Editar {r.descricao}" title="Editar"><Icone nome="lapis" tamanho={18} /></button>
                  <button class="btn-icone hover:bg-red-50! hover:text-red-700!" on:click={() => excluirReceita(r)} aria-label="Excluir {r.descricao}" title="Excluir"><Icone nome="lixo" tamanho={18} /></button>
                {/if}
              </td>
            </tr>
          {:else}
            <tr>
              <td colspan="5" class="py-10! text-center text-[15px] text-stone-500">
                Nenhuma receita neste mês.
                {#if !mostrarForm}
                  <button class="ml-1 font-medium text-orange-700 hover:underline" on:click={() => (mostrarForm = true)}>Adicionar a primeira</button>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
{/if}
