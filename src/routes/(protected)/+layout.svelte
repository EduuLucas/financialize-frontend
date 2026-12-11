<script>
  import Sidebar from "../../components/sidebar/Sidebar.svelte";
</script>

<div class="min-h-full md:flex">
  <!-- O menu fica fixo ao rolar; a divisória acompanha a página toda. -->
  <div class="sticky top-0 z-10 border-b border-neutral-900/10 bg-white md:static md:shrink-0 md:border-b-0 md:border-r">
    <div class="md:sticky md:top-0 md:h-screen">
      <Sidebar />
    </div>
  </div>
  <main class="min-w-0 flex-1">
    <div class="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
      <slot></slot>
    </div>
  </main>
</div>
