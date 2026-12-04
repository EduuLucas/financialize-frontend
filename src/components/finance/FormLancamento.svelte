<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { DadosLancamento, Lancamento } from '$lib/api';
  import { centavosParaCampo, lerCentavos } from '$lib/dinheiro';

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
  let erro = '';
  let campoDescricao: HTMLInputElement;

  const tipos: { valor: Tipo; rotulo: string }[] = [
    { valor: 'avista', rotulo: 'À vista' },
    { valor: 'parcelado', rotulo: 'Parcelado' },
    { valor: 'recorrente', rotulo: 'Recorrente' },
  ];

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
    dispatch('salvar', { descricao: descricao.trim(), valorCentavos, ...parcelas, data: data || null });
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
      Data <span class="font-normal text-stone-400">(opcional)</span>
      <input type="date" class="entrada" bind:value={data} />
    </label>
  </div>

  <div class="flex flex-wrap items-end gap-3">
    <fieldset class="campo">
      <legend class="mb-1.5">Tipo</legend>
      <div class="inline-flex rounded-xl border border-stone-300 bg-white p-1">
        {#each tipos as t (t.valor)}
          <label
            class="cursor-pointer rounded-lg px-3.5 py-1.5 text-[15px] font-medium transition-colors
              {tipo === t.valor ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}"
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

  {#if erro}<p class="text-[15px] text-red-700" role="alert">{erro}</p>{/if}
</form>
