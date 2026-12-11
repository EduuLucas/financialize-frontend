<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { DadosLancamento, Lancamento } from '$lib/api';
  import { centavosParaCampo, lerCentavos } from '$lib/dinheiro';
  import { categorias, criarCategoria } from '$lib/categorias';

  /** Preenche o formulário para edição; sem ele, é um lançamento novo. */
  export let inicial: Lancamento | null = null;
  export let rotuloBotao = 'Adicionar';

  type Tipo = 'recorrente' | 'avista' | 'parcelado';

  const dispatch = createEventDispatcher<{ salvar: Omit<DadosLancamento, 'pago'>; cancelar: void }>();

  let descricao = inicial?.descricao ?? '';
  let valor = inicial ? centavosParaCampo(inicial.valorCentavos) : '';
  let tipo: Tipo =
    inicial === null ? 'avista' : inicial.totalParcelas === null ? 'recorrente' : inicial.totalParcelas === 1 ? 'avista' : 'parcelado';
  let parcelaAtual = inicial?.parcelaAtual ?? 1;
  let totalParcelas = inicial?.totalParcelas && inicial.totalParcelas > 1 ? inicial.totalParcelas : 2;
  let data = inicial?.data ?? '';
  let categoriaId: number | null = inicial?.categoriaId ?? null;
  let erro = '';
  let campoDescricao: HTMLInputElement;

  const tipos: { valor: Tipo; rotulo: string }[] = [
    { valor: 'avista', rotulo: 'À vista' },
    { valor: 'parcelado', rotulo: 'Parcelado' },
    { valor: 'recorrente', rotulo: 'Recorrente' },
  ];

  const NOVA = 'nova';

  /** Troca de categoria; a opção "Nova categoria…" pede o nome, cria e já seleciona. */
  async function escolherCategoria(e: Event) {
    const select = e.target as HTMLSelectElement;
    if (select.value === NOVA) {
      const nome = prompt('Nome da nova categoria:')?.trim();
      try {
        if (nome) categoriaId = (await criarCategoria(nome)).id;
      } catch (falha) {
        erro = (falha as Error).message;
      }
      select.value = categoriaId === null ? '' : String(categoriaId);
    } else {
      categoriaId = select.value ? Number(select.value) : null;
    }
  }

  function enviar() {
    const valorCentavos = lerCentavos(valor);
    if (valorCentavos === null) return (erro = 'Valor inválido. Use, por exemplo, 1.234,56.');
    if (tipo === 'parcelado' && !(parcelaAtual >= 1 && parcelaAtual <= totalParcelas)) {
      return (erro = 'A parcela atual precisa estar entre 1 e o total de parcelas.');
    }
    erro = '';
    const parcelas =
      tipo === 'recorrente'
        ? { parcelaAtual: null, totalParcelas: null }
        : tipo === 'avista'
          ? { parcelaAtual: 1, totalParcelas: 1 }
          : { parcelaAtual, totalParcelas };
    dispatch('salvar', { descricao: descricao.trim(), valorCentavos, ...parcelas, data: data || null, categoriaId });
    if (!inicial) {
      descricao = '';
      valor = '';
      data = '';
      campoDescricao?.focus();
    }
  }
</script>

<form class="flex flex-col gap-4" on:submit|preventDefault={enviar}>
  <div class="flex flex-wrap items-end gap-3">
    <label class="campo min-w-48 flex-[2]">
      Descrição
      <!-- svelte-ignore a11y-autofocus -->
      <input class="entrada" bind:this={campoDescricao} bind:value={descricao} required placeholder="Ex.: mercado" autofocus />
    </label>
    <label class="campo w-36">
      {tipo === 'parcelado' ? 'Valor da parcela' : 'Valor'}
      <input class="entrada text-right" bind:value={valor} required inputmode="decimal" placeholder="0,00" />
    </label>
    <label class="campo w-44">
      Data <span class="text-neutral-400">(opcional)</span>
      <input type="date" class="entrada" bind:value={data} />
    </label>
    <label class="campo w-48">
      Categoria
      <select class="entrada" value={categoriaId === null ? '' : String(categoriaId)} on:change={escolherCategoria}>
        <option value="">Sem categoria</option>
        {#each $categorias as c (c.id)}
          <option value={String(c.id)}>{c.nome}</option>
        {/each}
        <option value={NOVA}>＋ Nova categoria…</option>
      </select>
    </label>
  </div>

  <div class="flex flex-wrap items-end gap-3">
    <fieldset class="campo">
      <legend class="mb-1.5">Tipo</legend>
      <div class="inline-flex rounded-[10px] border border-neutral-900/15 bg-white p-1">
        {#each tipos as t (t.valor)}
          <label
            class="cursor-pointer rounded-md px-3 py-1 text-sm font-medium transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange-700
              {tipo === t.valor ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}"
          >
            <input type="radio" class="sr-only" bind:group={tipo} value={t.valor} />
            {t.rotulo}
          </label>
        {/each}
      </div>
    </fieldset>

    {#if tipo === 'parcelado'}
      <label class="campo w-24">
        Parcela
        <input type="number" min="1" class="entrada" bind:value={parcelaAtual} required />
      </label>
      <label class="campo w-24">
        de
        <input type="number" min="2" class="entrada" bind:value={totalParcelas} required />
      </label>
    {/if}

    <div class="ml-auto flex gap-2">
      <button type="button" class="btn btn-fantasma" on:click={() => dispatch('cancelar')}>
        {inicial ? 'Cancelar' : 'Fechar'}
      </button>
      <button class="btn btn-primario">{rotuloBotao}</button>
    </div>
  </div>

  {#if erro}<p class="text-sm text-red-700" role="alert">{erro}</p>{/if}
</form>
