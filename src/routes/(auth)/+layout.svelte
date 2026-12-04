<script>
  import Icone from "../../components/icons/Icone.svelte";
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-stone-950 px-4 py-10">
  <a href="/login" class="mb-8 flex items-center gap-3 text-white">
    <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600">
      <Icone nome="carteira" tamanho={26} />
    </span>
    <span class="text-2xl font-semibold tracking-tight">Financialize</span>
  </a>
  <div class="card w-full max-w-md p-6 sm:p-8">
    <slot />
  </div>
</div>
