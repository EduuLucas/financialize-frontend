<script lang="ts">
  import type { MesNoRelatorio } from '$lib/api';
  import { formatarCentavos, nomeDoMes } from '$lib/dinheiro';
  import { barraArredondada, compacto, escala, mesCurto, rolarAoFim } from '$lib/graficos';

  export let meses: MesNoRelatorio[];
  /** Mês em destaque (o que está aberto no app). */
  export let destaque: string;

  const COR_RECEITAS = '#257de0';
  const COR_GASTOS = '#f47230';
  const L = 760, A = 280, E = 64, D = 8, T = 12, B = 30;

  let sobre: number | null = null;

  $: escalaY = escala(Math.max(...meses.flatMap((m) => [m.receitas, m.gastos]), 0));
  $: faixa = (L - E - D) / meses.length;
  $: largura = Math.min(30, faixa * 0.3);
  $: y = (v: number) => T + (A - T - B) * (1 - Math.max(v, 0) / escalaY.topo);
  $: base = A - B;
  $: ativo = sobre !== null ? meses[sobre] : null;
</script>

<div class="relative">
  <div class="overflow-x-auto" use:rolarAoFim>
    <svg viewBox="0 0 {L} {A}" class="min-w-[560px] w-full" role="img" aria-label="Receitas e gastos por mês">
      {#each escalaY.marcas as marca}
        <line x1={E} x2={L - D} y1={y(marca)} y2={y(marca)} stroke={marca === 0 ? '#a8a29e' : '#e7e5e4'} stroke-width="1" />
        <text x={E - 8} y={y(marca) + 4} text-anchor="end" font-size="12" fill="#78716c">{compacto(marca)}</text>
      {/each}

      {#each meses as m, i (m.mes)}
        {@const x0 = E + faixa * i + faixa / 2}
        {#if m.mes === destaque}
          <rect x={E + faixa * i + 2} y={T} width={faixa - 4} height={base - T} rx="6" fill="#f5f5f4" />
        {/if}
        <path d={barraArredondada(x0 - largura - 1, y(m.receitas), largura, base - y(m.receitas))} fill={COR_RECEITAS} />
        <path d={barraArredondada(x0 + 1, y(m.gastos), largura, base - y(m.gastos))} fill={COR_GASTOS} />
        <text x={x0} y={A - 9} text-anchor="middle" font-size="12" fill={m.mes === destaque ? '#1c1917' : '#78716c'} font-weight={m.mes === destaque ? 600 : 400}>
          {mesCurto(m.mes)}
        </text>
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <rect
          x={E + faixa * i}
          y={T}
          width={faixa}
          height={A - T}
          fill="transparent"
          role="img"
          aria-label="{nomeDoMes(m.mes)}: receitas {formatarCentavos(m.receitas)}, gastos {formatarCentavos(m.gastos)}"
          on:mouseenter={() => (sobre = i)}
          on:mouseleave={() => (sobre = null)}
        />
      {/each}
    </svg>
  </div>

  {#if ativo && sobre !== null}
    <div
      class="pointer-events-none absolute top-2 z-10 w-52 -translate-x-1/2 rounded-xl border border-stone-200 bg-white p-3 text-sm shadow-lg"
      style="left:clamp(6.5rem, {((E + faixa * (sobre + 0.5)) / L) * 100}%, calc(100% - 6.5rem))"
    >
      <p class="mb-1.5 font-semibold text-stone-900">{nomeDoMes(ativo.mes)}</p>
      <p class="flex items-center justify-between gap-3"><span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm" style="background:{COR_RECEITAS}"></span>Receitas</span><span class="tabular-nums">{formatarCentavos(ativo.receitas)}</span></p>
      <p class="flex items-center justify-between gap-3"><span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm" style="background:{COR_GASTOS}"></span>Gastos</span><span class="tabular-nums">{formatarCentavos(ativo.gastos)}</span></p>
      <p class="mt-1.5 flex justify-between gap-3 border-t border-stone-100 pt-1.5 font-medium"><span>Saldo</span><span class="tabular-nums">{formatarCentavos(ativo.receitas - ativo.gastos)}</span></p>
    </div>
  {/if}
</div>

<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-600" aria-label="Legenda">
  <li class="flex items-center gap-2"><span class="h-3 w-3 rounded-sm" style="background:{COR_RECEITAS}"></span>Receitas</li>
  <li class="flex items-center gap-2"><span class="h-3 w-3 rounded-sm" style="background:{COR_GASTOS}"></span>Gastos</li>
</ul>

<details class="mt-3 text-sm text-stone-600">
  <summary class="cursor-pointer font-medium hover:text-stone-900">Ver como tabela</summary>
  <table class="tabela mt-2">
    <thead><tr><th>Mês</th><th class="num">Receitas</th><th class="num">Gastos</th><th class="num">Saldo</th></tr></thead>
    <tbody>
      {#each meses as m (m.mes)}
        <tr><td>{nomeDoMes(m.mes)}</td><td class="num">{formatarCentavos(m.receitas)}</td><td class="num">{formatarCentavos(m.gastos)}</td><td class="num">{formatarCentavos(m.receitas - m.gastos)}</td></tr>
      {/each}
    </tbody>
  </table>
</details>
