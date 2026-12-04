<script>
  import Sidebar from "../../components/sidebar/Sidebar.svelte";
</script>

<div class="min-h-full md:flex">
  <!-- O fundo escuro acompanha a página toda; o menu fica fixo ao rolar. -->
  <div class="sticky top-0 z-10 bg-stone-950 md:static md:shrink-0">
    <div class="md:sticky md:top-0 md:h-screen">
      <Sidebar />
    </div>
  </div>
  <main class="min-w-0 flex-1">
    <div class="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <slot></slot>
    </div>
  </main>
</div>
