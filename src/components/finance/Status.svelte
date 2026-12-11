<script lang="ts">
  import { createEventDispatcher } from 'svelte';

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
  class="-mx-2 inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-1 text-sm transition-colors duration-150 hover:bg-neutral-100
    {ativo ? 'text-neutral-600' : 'text-neutral-900'}"
  on:click={() => dispatch('alternar', !ativo)}
>
  <span class="h-2 w-2 shrink-0 rounded-full {ativo ? 'bg-emerald-600' : 'bg-amber-500'}" aria-hidden="true"></span>
  {ativo ? rotuloAtivo : rotuloInativo}
</button>
