<script>
  import Icone from "../../components/icons/Icone.svelte";
  import Ilustracao from "../../components/auth/Ilustracao.svelte";
</script>

<div class="grid min-h-screen lg:grid-cols-2">
  <!-- formulário -->
  <section class="flex flex-col justify-center px-6 py-10 sm:px-12">
    <div class="mx-auto w-full max-w-sm">
      <a href="/login" class="mb-10 flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-600 text-white shadow-sm">
          <Icone nome="carteira" tamanho={24} />
        </span>
        <span class="text-xl font-semibold tracking-tight">Financialize</span>
      </a>
      <slot />
    </div>
  </section>

  <!-- vitrine -->
  <aside
    class="relative hidden flex-col items-center justify-center overflow-hidden bg-stone-950 px-12 py-10 text-white lg:flex"
    style="background-image: radial-gradient(circle at 15% 10%, rgb(234 88 12 / 0.45), transparent 45%), radial-gradient(circle at 90% 95%, rgb(251 146 60 / 0.25), transparent 50%);"
  >
    <div class="w-full max-w-lg">
      <Ilustracao />
    </div>
    <h2 class="mt-8 max-w-md text-balance text-center text-3xl font-semibold leading-tight tracking-tight">
      Seu dinheiro, mês a mês, sem surpresa.
    </h2>
    <p class="mt-3 max-w-md text-center text-lg text-stone-300">
      Veja quanto falta pagar, quanto falta receber e o que vai sobrar no fim do mês.
    </p>
  </aside>
</div>
