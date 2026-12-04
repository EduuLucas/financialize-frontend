<script lang="ts">
  import { formatarCentavos } from '$lib/dinheiro';
  import type { ItemBarra } from '$lib/graficos';

  /** Já em ordem: o maior primeiro. */
  export let itens: ItemBarra[];
  export let total: number;

  $: maximo = Math.max(...itens.map((i) => i.valor), 1);
  const porcento = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);
</script>

<ul class="flex flex-col gap-4 sm:gap-3.5">
  {#each itens as item (item.nome)}
    <li class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[11rem_minmax(0,1fr)_10.5rem]">
      <span class="truncate text-[15px] font-medium text-stone-800" title={item.nome}>{item.nome}</span>
      <span class="text-right text-[15px] tabular-nums sm:order-3">
        <span class="font-semibold text-stone-900">{formatarCentavos(item.valor)}</span>
        <span class="ml-1.5 inline-block w-9 text-sm text-stone-500">{porcento(item.valor)}%</span>
      </span>
      <span class="col-span-2 h-3.5 rounded-r-md bg-stone-100 sm:order-2 sm:col-span-1" aria-hidden="true">
        <span
          class="block h-full rounded-r-md transition-[width] duration-300"
          style="width:{Math.max((item.valor / maximo) * 100, 1.5)}%; background:{item.cor}"
        ></span>
      </span>
    </li>
  {/each}
</ul>
