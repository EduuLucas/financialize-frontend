// Cliente do financialize-backend. Os tipos espelham o backend (src/repositorio.ts e src/domain/calculos.ts).
import { goto } from '$app/navigation';
import { env } from '$env/dynamic/public';
import { lerToken, limparSessao } from './sessao';
import type { UsuarioLogado } from './sessao';

const BASE = env.PUBLIC_API_URL ?? 'http://localhost:3000';

export type TipoLista = 'fixas' | 'cartao';

export interface Lista {
  id: number;
  nome: string;
  tipo: TipoLista;
}

export interface Competencia {
  id: number;
  mes: string;
}

export interface Lancamento {
  id: number;
  faturaId: number;
  descricao: string;
  valorCentavos: number;
  parcelaAtual: number | null;
  totalParcelas: number | null;
  data: string | null;
  pago: boolean;
  categoriaId: number | null;
}

export interface Categoria {
  id: number;
  nome: string;
  /** Posição na paleta dos gráficos (0 a 7); 8 = sem cor própria. */
  cor: number;
}

/** Um mês no relatório dos gráficos. categoriaId null = sem categoria. */
export interface MesNoRelatorio {
  mes: string;
  competenciaId: number;
  gastos: number;
  receitas: number;
  porCategoria: { categoriaId: number | null; total: number }[];
}

export interface Receita {
  id: number;
  competenciaId: number;
  descricao: string;
  valorCentavos: number;
  recorrente: boolean;
  recebido: boolean;
}

export interface Fatura {
  id: number;
  listaId: number;
  paga: boolean;
  lista: Lista;
  lancamentos: Lancamento[];
}

export interface ResumoFatura {
  faturaId: number;
  listaId: number;
  paga: boolean;
  pendente: number;
  saldoParcelado: number;
  diminutivo: number;
}

export interface Resumo {
  faturas: ResumoFatura[];
  gastosTotais: number;
  aReceber: number;
  recebido: number;
  resultanteEsperado: number;
  diminutivos: number;
  gastosFuturos: number;
}

export interface CompetenciaDetalhada {
  competencia: Competencia;
  faturas: Fatura[];
  receitas: Receita[];
  resumo: Resumo;
}

export type DadosLancamento = Omit<Lancamento, 'id' | 'faturaId'>;
export type DadosReceita = Omit<Receita, 'id' | 'competenciaId'>;

export class ErroApi extends Error {}

/** Rotas que respondem 401 por senha errada, e não por sessão vencida. */
const SEM_SESSAO = ['/login', '/cadastro'];

async function chamar<T>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  const token = lerToken();
  const cabecalhos: Record<string, string> = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta: Response;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new ErroApi(`Não foi possível falar com o backend em ${BASE}. Ele está rodando?`);
  }
  if (resposta.status === 401 && !SEM_SESSAO.includes(caminho)) {
    limparSessao();
    await goto('/login');
    throw new ErroApi('Sua sessão terminou. Entre de novo.');
  }
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new ErroApi(erro.erro ?? `Erro ${resposta.status}`);
  }
  return resposta.status === 204 ? (undefined as T) : resposta.json();
}

export interface Sessao {
  token: string;
  usuario: UsuarioLogado;
}

export const api = {
  login: (email: string, senha: string) => chamar<Sessao>('POST', '/login', { email, senha }),
  cadastrar: (nome: string, email: string, senha: string) => chamar<Sessao>('POST', '/cadastro', { nome, email, senha }),
  eu: () => chamar<UsuarioLogado>('GET', '/eu'),
  logout: () => chamar<void>('POST', '/logout'),

  listas: () => chamar<Lista[]>('GET', '/listas'),
  criarLista: (nome: string, tipo: TipoLista) => chamar<Lista>('POST', '/listas', { nome, tipo }),
  renomearLista: (id: number, nome: string) => chamar<void>('PATCH', `/listas/${id}`, { nome }),
  excluirLista: (id: number) => chamar<void>('DELETE', `/listas/${id}`),

  competencias: () => chamar<Competencia[]>('GET', '/competencias'),
  criarCompetencia: (mes: string) => chamar<Competencia>('POST', '/competencias', { mes }),
  competencia: (id: number) => chamar<CompetenciaDetalhada>('GET', `/competencias/${id}`),
  criarProximaCompetencia: (id: number) => chamar<Competencia>('POST', `/competencias/${id}/proxima`),
  excluirCompetencia: (id: number) => chamar<void>('DELETE', `/competencias/${id}`),

  categorias: () => chamar<Categoria[]>('GET', '/categorias'),
  criarCategoria: (nome: string) => chamar<Categoria>('POST', '/categorias', { nome }),
  renomearCategoria: (id: number, nome: string) => chamar<void>('PATCH', `/categorias/${id}`, { nome }),
  excluirCategoria: (id: number) => chamar<void>('DELETE', `/categorias/${id}`),
  relatorio: () => chamar<MesNoRelatorio[]>('GET', '/relatorio'),

  marcarFatura: (id: number, paga: boolean) => chamar<void>('PATCH', `/faturas/${id}`, { paga }),

  criarLancamento: (faturaId: number, dados: DadosLancamento) =>
    chamar<Lancamento>('POST', `/faturas/${faturaId}/lancamentos`, dados),
  atualizarLancamento: (id: number, dados: Partial<DadosLancamento>) =>
    chamar<void>('PATCH', `/lancamentos/${id}`, dados),
  excluirLancamento: (id: number) => chamar<void>('DELETE', `/lancamentos/${id}`),

  criarReceita: (competenciaId: number, dados: DadosReceita) =>
    chamar<Receita>('POST', `/competencias/${competenciaId}/receitas`, dados),
  atualizarReceita: (id: number, dados: Partial<DadosReceita>) => chamar<void>('PATCH', `/receitas/${id}`, dados),
  excluirReceita: (id: number) => chamar<void>('DELETE', `/receitas/${id}`),
};
