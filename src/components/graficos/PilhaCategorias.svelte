<script lang="ts">
  import type { MesNoRelatorio } from '$lib/api';
  import { COR_SEM_CATEGORIA } from '$lib/categorias';
  import { formatarCentavos, nomeDoMes } from '$lib/dinheiro';
  import { compacto, escala, mesCurto, rolarAoFim } from '$lib/graficos';
  import type { Camada } from '$lib/graficos';

  export let meses: MesNoRelatorio[];
  /** Da base para o topo. */
  export let camadas: Camada[];
  export let destaque: string;

  const L = 760, A = 280, E = 64, D = 8, T = 12, B = 30;

  let sobre: number | null = null;

  $: escalaY = escala(Math.max(...meses.map((m) => m.gastos), 0));
  $: faixa = (L - E - D) / meses.length;
  $: largura = Math.min(44, faixa * 0.55);
  $: y = (v: number) => T + (A - T - B) * (1 - Math.max(v, 0) / escalaY.topo);
  $: base = A - B;

  /** Segmentos de um mês, empilhados na ordem das camadas (só gastos positivos). */
  function segmentos(m: MesNoRelatorio) {
    let acumulado = 0;
    const saida: { y: number; h: number; camada: Camada }[] = [];
    for (const camada of camadas) {
      const total = m.porCategoria.find((p) => p.categoriaId === camada.categoriaId)?.total ?? 0;
      if (total <= 0) continue;
      const topo = y(acumulado + total);
      saida.push({ y: topo, h: y(acumulado) - topo, camada });
      acumulado += total;
    }
    return saida;
  }

  $: ativo = sobre !== null ? meses[sobre] : null;
  $: nomePorId = new Map(camadas.map((c) => [c.categoriaId, c]));
</script>

<div class="relative">
  <div class="overflow-x-auto" use:rolarAoFim>
    <svg viewBox="0 0 {L} {A}" class="min-w-[560px] w-full" role="img" aria-label="Gastos por categoria em cada mês">
      {#each escalaY.marcas as marca}
        <line x1={E} x2={L - D} y1={y(marca)} y2={y(marca)} stroke={marca === 0 ? '#a3a3a3' : '#e5e5e5'} stroke-width="1" />
        <text x={E - 8} y={y(marca) + 4} text-anchor="end" font-size="11" class="font-mono" fill="#737373">{compacto(marca)}</text>
      {/each}

      {#each meses as m, i (m.mes)}
        {@const x0 = E + faixa * i + (faixa - largura) / 2}
        {#if m.mes === destaque}
          <rect x={E + faixa * i + 2} y={T} width={faixa - 4} height={base - T} rx="6" fill="#f5f5f5" />
        {/if}
        {#each segmentos(m) as s (s.camada.categoriaId)}
          <rect x={x0} y={s.y} width={largura} height={Math.max(s.h, 0)} fill={s.camada.cor} stroke="#ffffff" stroke-width="2" />
        {/each}
        <text x={E + faixa * (i + 0.5)} y={A - 9} text-anchor="middle" font-size="11" class="font-mono" fill={m.mes === destaque ? '#171717' : '#737373'} font-weight={m.mes === destaque ? 500 : 400}>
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
          aria-label="{nomeDoMes(m.mes)}: gastos {formatarCentavos(m.gastos)}"
          on:mouseenter={() => (sobre = i)}
          on:mouseleave={() => (sobre = null)}
        />
      {/each}
    </svg>
  </div>

  {#if ativo && sobre !== null}
    <div
      class="pointer-events-none absolute top-2 z-10 w-56 -translate-x-1/2 rounded-[10px] border border-neutral-900/10 bg-white p-3 text-sm shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
      style="left:clamp(7rem, {((E + faixa * (sobre + 0.5)) / L) * 100}%, calc(100% - 7rem))"
    >
      <p class="mb-1.5 flex justify-between gap-3 font-medium text-neutral-900"><span>{nomeDoMes(ativo.mes)}</span><span class="tabular-nums">{formatarCentavos(ativo.gastos)}</span></p>
      {#each ativo.porCategoria.filter((p) => p.total > 0) as p (p.categoriaId)}
        {@const c = nomePorId.get(p.categoriaId)}
        <p class="flex items-center justify-between gap-3">
          <span class="flex min-w-0 items-center gap-1.5"><span class="h-2.5 w-2.5 shrink-0 rounded-sm" style="background:{c?.cor ?? COR_SEM_CATEGORIA}"></span><span class="truncate">{c?.nome ?? 'Sem categoria'}</span></span>
          <span class="tabular-nums">{formatarCentavos(p.total)}</span>
        </p>
      {/each}
    </div>
  {/if}
</div>

<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600" aria-label="Legenda">
  {#each [...camadas].reverse() as c (c.categoriaId)}
    <li class="flex items-center gap-2"><span class="h-3 w-3 rounded-sm" style="background:{c.cor}"></span>{c.nome}</li>
  {/each}
</ul>
