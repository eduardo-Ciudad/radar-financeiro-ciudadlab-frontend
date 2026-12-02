export type FormaPagamento = "DINHEIRO" | "PIX" | "CARTAO" | "BOLETO" | "OUTRO" | "FIADO";
export type Natureza = "DEBITO" | "CREDITO";
export type CategoriaLancamento = "COMPRA" | "PAGAMENTO" | "ESTORNO" | "AJUSTE";

export type ResumoMes = {
  mes: string;
  vendido: string;
  recebido: string;
  vendidoMesAnterior: string;
  recebidoMesAnterior: string;
  totalAReceber: string;
  clientesDevendo: number;
  totalAPagarFornecedores: string;
  fornecedoresAPagar: number;
};

export type Devedor = { clienteId: number; nome: string; saldo: string };

export type Dashboard = {
  totalAReceber: string;
  qtdDevedores: number;
  topDevedores: Devedor[];
};

export type Lancamento = {
  id: number;
  nome: string;
  natureza: Natureza;
  categoria: CategoriaLancamento;
  valor: string;
  descricao: string | null;
  formaPagamento: FormaPagamento | null;
};

export type ResumoDiario = {
  data: string;
  totalVendido: string;
  totalRecebido: string;
  quantidadeVendas: number;
  quantidadePagamentos: number;
  lancamentosClientes: Lancamento[];
  lancamentosFornecedores: Lancamento[];
};

export type ResumoMensal = { mes: string; entradas: string; saidas: string };

export type SituacaoFiltro = "TODOS" | "DEVENDO" | "CREDITO" | "INATIVOS";
export type SituacaoCliente = "DEVEDOR" | "CREDOR" | "QUITADO";

export type PageResponse<T> = {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
};

export type ClienteResumo = {
  id: number;
  nome: string;
  telefone: string | null;
  ativo: boolean;
  saldo: string;
  situacao: SituacaoCliente;
  ultimaData: string | null;
  ultimaCategoria: CategoriaLancamento | null;
  ultimaForma: FormaPagamento | null;
};

export type ContagemClientes = { todos: number; devendo: number; credito: number; inativos: number };

export type Cliente = {
  id: number;
  nome: string;
  documento: string | null;
  telefone: string | null;
  email: string | null;
  observacao: string | null;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
};

export type ResumoCliente = {
  saldo: string;
  situacao: SituacaoCliente;
  comprouTotal: string;
  pagouTotal: string;
  estornadoTotal: string;
  ultimoPagamentoData: string | null;
  ultimoPagamentoValor: string | null;
  compradoDesdeUltimoPagamento: string;
};

export type ExtratoLancamento = {
  id: number;
  natureza: Natureza;
  categoria: CategoriaLancamento;
  valor: string;
  saldoAcumulado: string;
  dataCompetencia: string;
  descricao: string | null;
  formaPagamento: FormaPagamento | null;
  criadoEm: string;
  estornado: boolean;
};

export type Produto = {
  id: number;
  nome: string;
  precoVenda: string;
  quantidadeAtual: string;
  ativo: boolean;
};

export type ClienteInput = {
  nome: string;
  documento?: string;
  telefone?: string;
  email?: string;
  observacao?: string;
};

export type FormaPagamentoEntrada = Exclude<FormaPagamento, "FIADO">;
