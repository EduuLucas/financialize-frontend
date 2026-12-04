<!-- Ilustração decorativa da tela de entrada: painel com gráfico, anel de meta, cartão e moedas. -->
<svg viewBox="0 0 520 420" xmlns="http://www.w3.org/2000/svg" class="h-auto w-full" aria-hidden="true">
  <defs>
    <linearGradient id="laranja" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fb923c" />
      <stop offset="1" stop-color="#ea580c" />
    </linearGradient>
    <linearGradient id="vidro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.14" />
      <stop offset="1" stop-color="#fff" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="cartao" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fb923c" />
      <stop offset="1" stop-color="#c2410c" />
    </linearGradient>
    <filter id="sombra" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity="0.45" />
    </filter>
  </defs>

  <!-- painel -->
  <rect x="40" y="60" width="440" height="290" rx="28" fill="url(#vidro)" stroke="#fff" stroke-opacity="0.14" />
  <rect x="72" y="92" width="120" height="10" rx="5" fill="#fff" fill-opacity="0.38" />
  <rect x="72" y="112" width="72" height="8" rx="4" fill="#fff" fill-opacity="0.18" />

  <!-- anel de meta -->
  <circle cx="424" cy="108" r="26" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="10" />
  <circle cx="424" cy="108" r="26" fill="none" stroke="#fdba74" stroke-width="10" stroke-linecap="round"
    stroke-dasharray="112 164" transform="rotate(-90 424 108)" />

  <!-- linhas de grade -->
  {#each [180, 230, 280] as y}
    <line x1="72" y1={y} x2="448" y2={y} stroke="#fff" stroke-opacity="0.08" />
  {/each}

  <!-- barras -->
  {#each [70, 100, 85, 130, 115, 170] as altura, i}
    <rect x={80 + i * 56} y={320 - altura} width="36" height={altura} rx="9"
      fill="url(#laranja)" fill-opacity={i === 5 ? 1 : 0.5} />
  {/each}

  <!-- tendência -->
  <polyline points="98,220 154,190 210,205 266,160 322,175 378,120" fill="none" stroke="#fed7aa"
    stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
  {#each [[98, 220], [154, 190], [210, 205], [266, 160], [322, 175]] as [x, y]}
    <circle cx={x} cy={y} r="5" fill="#fed7aa" />
  {/each}
  <circle cx="378" cy="120" r="8" fill="#fff" stroke="#ea580c" stroke-width="4" />

  <!-- cartão -->
  <g transform="translate(296 262) rotate(-7)" filter="url(#sombra)">
    <rect width="190" height="118" rx="18" fill="url(#cartao)" />
    <rect x="1" y="1" width="188" height="116" rx="17" fill="none" stroke="#fff" stroke-opacity="0.3" />
    <rect x="20" y="26" width="32" height="24" rx="6" fill="#fde68a" />
    <line x1="20" y1="38" x2="52" y2="38" stroke="#b45309" stroke-opacity="0.45" />
    <rect x="20" y="82" width="96" height="9" rx="4.5" fill="#fff" fill-opacity="0.85" />
    <rect x="20" y="98" width="54" height="7" rx="3.5" fill="#fff" fill-opacity="0.5" />
    <circle cx="146" cy="90" r="15" fill="#fff" fill-opacity="0.4" />
    <circle cx="162" cy="90" r="15" fill="#fff" fill-opacity="0.28" />
  </g>

  <!-- moedas -->
  <g filter="url(#sombra)">
    <circle cx="66" cy="62" r="32" fill="#fbbf24" />
    <circle cx="66" cy="62" r="24" fill="none" stroke="#b45309" stroke-opacity="0.35" stroke-width="2" />
    <text x="66" y="70" text-anchor="middle" font-size="22" font-weight="700" fill="#92400e" font-family="Inter, sans-serif">R$</text>
  </g>
  <g filter="url(#sombra)">
    <circle cx="122" cy="30" r="17" fill="#fcd34d" />
    <circle cx="122" cy="30" r="12" fill="none" stroke="#b45309" stroke-opacity="0.35" stroke-width="2" />
  </g>
</svg>
