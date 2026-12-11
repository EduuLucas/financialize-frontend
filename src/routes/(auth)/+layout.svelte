<script>
  import Icone from "../../components/icons/Icone.svelte";
</script>

<div class="grid min-h-screen lg:grid-cols-2">
  <!-- formulário -->
  <section class="flex flex-col justify-center px-6 py-10 sm:px-12">
    <div class="mx-auto w-full max-w-sm">
      <a href="/login" class="mb-10 flex items-center gap-2">
        <Icone nome="carteira" tamanho={24} class="text-orange-700" />
        <span class="text-xl font-medium tracking-tight">Financialize</span>
      </a>
      <slot />
    </div>
  </section>

  <!-- vitrine: um cartão, o objeto que o app controla -->
  <aside class="hidden flex-col items-center justify-center bg-neutral-950 px-12 py-10 text-white lg:flex">
    <div
      class="relative aspect-[1.586] w-full max-w-sm -rotate-3 rounded-2xl bg-gradient-to-br from-orange-600 to-orange-800 p-6 shadow-[0_28px_56px_-16px_rgb(0_0_0/0.7)] ring-1 ring-inset ring-white/20"
      aria-hidden="true"
    >
      <div class="flex items-start justify-between">
        <div class="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-400 ring-1 ring-inset ring-black/10"></div>
        <span class="text-sm font-medium tracking-tight text-white/90">Financialize</span>
      </div>
      <p class="absolute bottom-14 left-6 font-mono text-lg tracking-[0.16em] text-white/90">•••• •••• •••• 4821</p>
      <div class="absolute bottom-6 left-6 right-6 flex items-end justify-between font-mono text-xs text-white/70">
        <span>Fatura em aberto</span>
        <span>07/29</span>
      </div>
    </div>
    <h2 class="mt-14 max-w-md text-balance text-center text-3xl font-medium leading-tight tracking-[-0.02em]">
      Seu dinheiro, mês a mês, sem surpresa
    </h2>
    <p class="mt-3 max-w-md text-center text-base text-neutral-400">
      Veja quanto falta pagar, quanto falta receber e o que vai sobrar no fim do mês.
    </p>
  </aside>
</div>
