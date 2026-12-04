const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 123456 -> "R$ 1.234,56" */
export function formatarCentavos(centavos: number): string {
  return formatador.format(centavos / 100);
}

/** 123456 -> "1234,56" (para preencher um campo de edição) */
export function centavosParaCampo(centavos: number): string {
  return (centavos / 100).toFixed(2).replace('.', ',');
}

/**
 * Lê o que a pessoa digitou e devolve centavos, ou null se não for um valor.
 * Aceita "1.234,56", "1234,56", "1234.56", "1234", "R$ 12,50" e negativos (estornos).
 */
export function lerCentavos(texto: string): number | null {
  let t = texto.replace(/[R$\s]/g, '');
  if (!t) return null;
  const negativo = t.startsWith('-');
  if (negativo) t = t.slice(1);
  if (t.includes(',')) {
    // vírgula é o decimal; pontos são milhar
    t = t.replace(/\./g, '').replace(',', '.');
  } else if ((t.match(/\./g) ?? []).length > 1 || /\.\d{3}$/.test(t)) {
    // "1.234" ou "1.234.567": pontos de milhar
    t = t.replace(/\./g, '');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const centavos = Math.round(Number(t) * 100);
  return negativo ? -centavos : centavos;
}

/** "2026-01" -> "janeiro de 2026" */
export function nomeDoMes(mes: string): string {
  const [ano, m] = mes.split('-').map(Number);
  const nome = new Date(ano, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** "2026-01-15" -> "15/01/2026" */
export function formatarData(data: string | null): string {
  if (!data) return '';
  const [a, m, d] = data.split('-');
  return `${d}/${m}/${a}`;
}
