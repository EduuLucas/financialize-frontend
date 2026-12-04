<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import Icone from '../icons/Icone.svelte';

  /** Estado atual: true = concluído (pago/recebido). */
  export let ativo: boolean;
  export let rotuloAtivo = 'Pago';
  export let rotuloInativo = 'Pendente';
  /** Nome do item, para leitores de tela. */
  export let item = '';

  const dispatch = createEventDispatcher<{ alternar: boolean }>();
</script>

<button
  type="button"
  role="switch"
  aria-checked={ativo}
  aria-label="{item}: {ativo ? rotuloAtivo : rotuloInativo}. Clique para alterar."
  title="Clique para marcar como {ativo ? rotuloInativo.toLowerCase() : rotuloAtivo.toLowerCase()}"
  class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-sm font-medium transition-colors
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500
    {ativo
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
    : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'}"
  on:click={() => dispatch('alternar', !ativo)}
>
  <Icone nome={ativo ? 'check' : 'relogio'} tamanho={15} />
  {ativo ? rotuloAtivo : rotuloInativo}
</button>
