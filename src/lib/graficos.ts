// Pequenas contas dos gráficos: escala do eixo e rótulos curtos.

export interface ItemBarra {
  nome: string;
  valor: number;
  cor: string;
}

/** Uma categoria na pilha de barras (da base para o topo). */
export interface Camada {
  categoriaId: number | null;
  nome: string;
  cor: string;
}

/** Maior valor "redondo" (1, 2, 2.5, 5 × 10ⁿ) em volta do máximo, dividido em passos iguais. */
export function escala(maximo: number, passos = 4): { topo: number; marcas: number[] } {
  if (maximo <= 0) return { topo: 1, marcas: [0, 1] };
  const bruto = maximo / passos;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((f) => f * potencia).find((p) => p >= bruto)!;
  const marcas = Array.from({ length: Math.ceil(maximo / passo) + 1 }, (_, i) => i * passo);
  return { topo: marcas.at(-1)!, marcas };
}

/** 123456 (centavos) -> "R$ 1,2 mil"; para o eixo, onde não cabe o valor inteiro. */
export function compacto(centavos: number): string {
  const reais = centavos / 100;
  const abs = Math.abs(reais);
  if (abs >= 1e6) return `R$ ${(reais / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  if (abs >= 1e3) return `R$ ${(reais / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  return `R$ ${reais.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "2026-03" -> "mar/26" */
export function mesCurto(mes: string): string {
  const [ano, m] = mes.split('-').map(Number);
  return `${MESES[m - 1]}/${String(ano).slice(2)}`;
}

/** Svelte action: em tela estreita o gráfico rola; começa mostrando os meses mais recentes. */
export function rolarAoFim(el: HTMLElement) {
  el.scrollLeft = el.scrollWidth;
}

/** Barra com as pontas de cima arredondadas e a base reta, ancorada na linha de base. */
export function barraArredondada(x: number, y: number, largura: number, altura: number, raio = 4): string {
  const r = Math.min(raio, largura / 2, altura);
  if (altura <= 0) return '';
  return `M${x},${y + altura}V${y + r}Q${x},${y} ${x + r},${y}H${x + largura - r}Q${x + largura},${y} ${x + largura},${y + r}V${y + altura}Z`;
}
