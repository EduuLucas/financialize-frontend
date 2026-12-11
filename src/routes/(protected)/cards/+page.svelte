<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api';
  import type { Fatura, Lancamento, TipoLista } from '$lib/api';
  import { formatarCentavos, formatarData } from '$lib/dinheiro';
  import { carregando, carregar, detalhe, executar } from '$lib/mesAtual';
  import { carregarCategorias, categorias, corDaCategoria } from '$lib/categorias';
  import SeletorMes from '../../../components/finance/SeletorMes.svelte';
  import FormLancamento from '../../../components/finance/FormLancamento.svelte';
  import Status from '../../../components/finance/Status.svelte';
  import Icone from '../../../components/icons/Icone.svelte';

  onMount(() => {
    carregar();
    carregarCategorias().catch(() => {});
  });

  $: corPorId = new Map($categorias.map((c) => [c.id, corDaCategoria(c.cor)]));

  $: resumoPorFatura = new Map(($detalhe?.resumo.faturas ?? []).map((r) => [r.faturaId, r]));

  let editandoId: number | null = null;
  let adicionandoEm: number | null = null;
  let novaLista = '';
  let novoTipo: TipoLista = 'cartao';

  function restantes(l: Lancamento): number {
    return l.totalParcelas === null || l.parcelaAtual === null ? 0 : l.totalParcelas - l.parcelaAtual + 1;
  }

  async function criarLista() {
    if (await executar(() => api.criarLista(novaLista.trim(), novoTipo))) novaLista = '';
  }

  function renomear(f: Fatura) {
    const nome = prompt('Novo nome da lista:', f.lista.nome)?.trim();
    if (nome && nome !== f.lista.nome) executar(() => api.renomearLista(f.listaId, nome));
  }

  function excluirLista(f: Fatura) {
    const aviso = `Excluir a lista "${f.lista.nome}"? Os lançamentos dela em TODOS os meses serão apagados.`;
    if (confirm(aviso)) executar(() => api.excluirLista(f.listaId));
  }

  function excluirLancamento(l: Lancamento) {
    if (confirm(`Excluir "${l.descricao}"?`)) executar(() => api.excluirLancamento(l.id));
  }
</script>

<svelte:head><title>Cartões e contas · Financialize</title></svelte:head>

<SeletorMes titulo="Cartões e contas" subtitulo="Os lançamentos de cada cartão e das contas fixas neste mês." />

{#if $carregando && !$detalhe}
  <p class="text-neutral-500">Carregando</p>
{:else if $detalhe}
  <div class="flex flex-col gap-8">
    {#each $detalhe.faturas as f (f.id)}
      {@const r = resumoPorFatura.get(f.id)}
      <section id="lista-{f.listaId}" class="card scroll-mt-6 overflow-hidden">
        <header class="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 sm:px-6">
          <div class="flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
              <Icone nome={f.lista.tipo === 'fixas' ? 'repetir' : 'cartao'} />
            </span>
            <div>
              <h2 class="text-lg font-medium leading-tight tracking-tight">{f.lista.nome}</h2>
              <p class="text-sm text-neutral-500">{f.lista.tipo === 'fixas' ? 'Contas fixas' : 'Cartão de crédito'}</p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <Status
              ativo={f.paga}
              rotuloAtivo="Fatura paga"
              rotuloInativo="Fatura em aberto"
              item={f.lista.nome}
              on:alternar={(e) => executar(() => api.marcarFatura(f.id, e.detail))}
            />
            <button class="btn-icone ml-2" on:click={() => renomear(f)} aria-label="Renomear {f.lista.nome}" title="Renomear"><Icone nome="lapis" tamanho={18} /></button>
            <button class="btn-icone hover:bg-red-50! hover:text-red-700!" on:click={() => excluirLista(f)} aria-label="Excluir {f.lista.nome}" title="Excluir lista"><Icone nome="lixo" tamanho={18} /></button>
          </div>
        </header>

        {#if r}
          <dl class="mx-5 mt-4 grid grid-cols-3 divide-x divide-neutral-900/10 rounded-[10px] border border-neutral-900/10 bg-neutral-50 sm:mx-6">
            <div class="px-4 py-3">
              <dt class="text-sm text-neutral-500">Pendente</dt>
              <dd class="text-xl font-medium tabular-nums">{formatarCentavos(r.pendente)}</dd>
            </div>
            <div class="px-4 py-3">
              <dt class="text-sm text-neutral-500">Saldo parcelado</dt>
              <dd class="text-xl font-medium tabular-nums text-neutral-700">{formatarCentavos(r.saldoParcelado)}</dd>
            </div>
            <div class="px-4 py-3">
              <dt class="text-sm text-neutral-500">Termina este mês</dt>
              <dd class="text-xl font-medium tabular-nums text-neutral-700">{formatarCentavos(r.diminutivo)}</dd>
            </div>
          </dl>
        {/if}

        <div class="relative mt-4 overflow-x-auto">
          <table class="tabela">
            <thead class="border-y border-neutral-100 bg-neutral-50">
              <tr>
                <th>Descrição</th>
                <th class="num">Valor</th>
                <th>Categoria</th>
                <th>Parcela</th>
                <th class="num">Saldo</th>
                <th>Data</th>
                <th>Situação</th>
                <th><span class="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {#each f.lancamentos as l (l.id)}
                {#if editandoId === l.id}
                  <tr class="bg-neutral-50 hover:bg-neutral-50!">
                    <td colspan="8" class="py-5!">
                      <FormLancamento
                        inicial={l}
                        rotuloBotao="Salvar"
                        on:salvar={async (e) => {
                          if (await executar(() => api.atualizarLancamento(l.id, e.detail))) editandoId = null;
                        }}
                        on:cancelar={() => (editandoId = null)}
                      />
                    </td>
                  </tr>
                {:else}
                  <tr class:opacity-60={l.pago}>
                    <td class="min-w-44 font-medium">
                      {l.descricao}
                      {#if restantes(l) === 1}
                        <span class="ml-2 font-mono text-xs font-normal text-amber-700" title="Termina este mês: não volta no próximo">termina</span>
                      {/if}
                    </td>
                    <td class="num font-medium">{formatarCentavos(l.valorCentavos)}</td>
                    <td>
                      <span class="inline-flex items-center gap-2">
                        <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background:{l.categoriaId === null ? '#d6d3d1' : (corPorId.get(l.categoriaId) ?? '#d6d3d1')}" aria-hidden="true"></span>
                        <select
                          class="max-w-36 cursor-pointer rounded-md bg-transparent py-1 pr-1 text-sm text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-orange-700"
                          value={l.categoriaId === null ? '' : String(l.categoriaId)}
                          aria-label="Categoria de {l.descricao}"
                          on:change={(e) => {
                            const v = e.currentTarget.value;
                            executar(() => api.atualizarLancamento(l.id, { categoriaId: v ? Number(v) : null }));
                          }}
                        >
                          <option value="">Sem categoria</option>
                          {#each $categorias as c (c.id)}
                            <option value={String(c.id)}>{c.nome}</option>
                          {/each}
                        </select>
                      </span>
                    </td>
                    <td class="whitespace-nowrap">
                      {#if l.totalParcelas === null}
                        <span class="inline-flex items-center gap-1.5 text-neutral-600"><Icone nome="repetir" tamanho={16} /> Recorrente</span>
                      {:else if l.totalParcelas === 1}
                        <span class="text-neutral-600">À vista</span>
                      {:else}
                        <span class="font-mono text-[13px] tabular-nums">{l.parcelaAtual}/{l.totalParcelas}</span>
                      {/if}
                    </td>
                    <td class="num text-neutral-600">{restantes(l) > 0 ? formatarCentavos(l.valorCentavos * restantes(l)) : '—'}</td>
                    <td class="whitespace-nowrap text-neutral-600">{formatarData(l.data) || '—'}</td>
                    <td>
                      <Status
                        ativo={l.pago}
                        item={l.descricao}
                        on:alternar={(e) => executar(() => api.atualizarLancamento(l.id, { pago: e.detail }))}
                      />
                    </td>
                    <td class="whitespace-nowrap text-right">
                      <button class="btn-icone" on:click={() => (editandoId = l.id)} aria-label="Editar {l.descricao}" title="Editar"><Icone nome="lapis" tamanho={18} /></button>
                      <button class="btn-icone hover:bg-red-50! hover:text-red-700!" on:click={() => excluirLancamento(l)} aria-label="Excluir {l.descricao}" title="Excluir"><Icone nome="lixo" tamanho={18} /></button>
                    </td>
                  </tr>
                {/if}
              {:else}
                <tr class="hover:bg-transparent!">
                  <td colspan="8" class="py-8! text-center text-sm text-neutral-500">Nenhum lançamento neste mês.</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <div class="border-t border-neutral-100 px-5 py-4 sm:px-6">
          {#if adicionandoEm === f.id}
            <FormLancamento
              on:salvar={(e) => executar(() => api.criarLancamento(f.id, { ...e.detail, pago: false }))}
              on:cancelar={() => (adicionandoEm = null)}
            />
          {:else}
            <button class="btn btn-fantasma -ml-3 text-orange-700! hover:bg-neutral-100!" on:click={() => (adicionandoEm = f.id)}>
              <Icone nome="mais" tamanho={18} /> Adicionar lançamento
            </button>
          {/if}
        </div>
      </section>
    {/each}

    <form class="rounded-xl border border-dashed border-neutral-900/20 p-5 sm:p-6" on:submit|preventDefault={criarLista}>
      <h2 class="mb-3 text-lg font-medium tracking-tight">Nova lista</h2>
      <div class="flex flex-wrap items-end gap-3">
        <label class="campo min-w-48 flex-1">
          Nome
          <input class="entrada" bind:value={novaLista} required placeholder="Ex.: Cartão Nubank" />
        </label>
        <label class="campo">
          Tipo
          <select class="entrada" bind:value={novoTipo}>
            <option value="cartao">Cartão de crédito</option>
            <option value="fixas">Contas fixas</option>
          </select>
        </label>
        <button class="btn btn-primario"><Icone nome="mais" tamanho={18} /> Criar lista</button>
      </div>
    </form>
  </div>
{/if}
