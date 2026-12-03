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
  precoCusto: string | null;
  precoVenda: string;
  quantidadeAtual: string;
  ativo: boolean;
};

export type SituacaoEstoque = "SEM_ESTOQUE" | "BAIXO" | "OK";
export type FiltroProdutos = "TODOS" | "REPOR" | "SEM_CUSTO" | "INATIVOS";
export type ProdutoResumo = {
  id: number;
  nome: string;
  descricao: string | null;
  precoCusto: string | null;
  precoVenda: string;
  margemLucro: string | null;
  quantidade: string;
  estoqueMinimo: string | null;
  situacao: SituacaoEstoque;
  valorCusto: string | null;
  ativo: boolean;
};
export type IndicadoresEstoque = {
  valorCusto: string;
  valorVenda: string;
  lucroPotencial: string;
  produtosSemCusto: number;
  semEstoque: number;
  estoqueBaixo: number;
};
export type ContagemProdutos = { todos: number; repor: number; semCusto: number; inativos: number };
export type ProdutosResumo = {
  indicadores: IndicadoresEstoque;
  contagem: ContagemProdutos;
  produtos: PageResponse<ProdutoResumo>;
};
export type ProdutoDetalhe = {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  precoCusto: string | null;
  precoVenda: string;
  lucroPorUnidade: string | null;
  margemLucro: string | null;
  quantidade: string;
  estoqueMinimo: string | null;
  situacao: SituacaoEstoque;
  valorCusto: string | null;
  valorVenda: string;
  lucroPotencial: string | null;
  vendidosUltimos30Dias: string;
  diasDeEstoque: number | null;
};
export type MovimentacaoEstoque = {
  id: number;
  data: string;
  tipo: "ENTRADA" | "SAIDA";
  origem: "VENDA" | "COMPRA" | "AJUSTE" | "ESTORNO";
  quantidade: string;
  descricaoOrigem: string | null;
  saldoDepois: string;
};
export type MotivoAjuste = "CONTAGEM" | "AVARIA" | "BRINDE" | "USO_INTERNO" | "OUTRO";
export type ProdutoInput = {
  nome: string;
  descricao?: string;
  precoVenda?: number;
  precoCusto?: number;
  estoqueMinimo?: number;
  estoqueInicial?: number;
};
export type AjusteEstoqueInput = {
  tipo: "ENTRADA" | "SAIDA";
  quantidade: number;
  categoria: MotivoAjuste;
  motivo?: string;
};

export type TipoVendaFiltro = "TODAS" | "PAGAS" | "FIADO";
export type FormaPagamentoVenda = "PIX" | "DINHEIRO" | "CARTAO" | "BOLETO" | "OUTRO" | "FIADO";
export type VendaItem = {
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: string;
  precoCusto: string;
  subtotal: string;
};
export type VendaResumoItem = {
  id: number;
  data: string;
  clienteId: number | null;
  clienteNome: string | null;
  balcao: boolean;
  formaPagamento: FormaPagamentoVenda | null;
  valor: string;
  estornada: boolean;
  itens: VendaItem[];
};
export type VendasResumo = {
  mes: string;
  totais: {
    vendido: string;
    pagoNaHora: string;
    fiado: string;
    quantidade: number;
    ticketMedio: string;
    estornadas: number;
  };
  vendas: VendaResumoItem[];
};
export type RegistrarVendaInput = {
  clienteId?: number;
  itens: { produtoId: number; quantidade: number; precoUnitario: number }[];
  formaPagamento: "PIX" | "DINHEIRO" | "CARTAO" | "FIADO";
  dataCompetencia: string;
  descricao?: string;
};

export type ClienteInput = {
  nome: string;
  documento?: string;
  telefone?: string;
  email?: string;
  observacao?: string;
};

export type FormaPagamentoEntrada = Exclude<FormaPagamento, "FIADO">;

export type FiltroFornecedores = "TODOS" | "DEVENDO" | "EM_DIA" | "INATIVOS";
export type SituacaoFornecedor = "DEVEDOR" | "CREDOR" | "QUITADO";
export type FornecedorResumo = {
  id: number;
  nome: string;
  documento: string | null;
  telefone: string | null;
  email: string | null;
  ativo: boolean;
  saldo: string;
  situacao: SituacaoFornecedor;
  ultimaData: string | null;
  ultimaCategoria: "COMPRA" | "PAGAMENTO" | "ESTORNO" | null;
  ultimaCategoriaOriginal: "COMPRA" | "PAGAMENTO" | null;
  ultimaForma: FormaPagamento | null;
  ultimaQuantidadeItens: number | null;
};
export type IndicadoresFornecedores = {
  voceDeve: string;
  fornecedoresDevendo: number;
  maiorDividaNome: string | null;
  maiorDividaValor: string | null;
  mes: string;
  compradoNoMes: string;
  comprasNoMes: number;
  itensCompradosNoMes: number;
  pagoNoMes: string;
  pagamentosNoMes: number;
};
export type ContagemFornecedores = { todos: number; devendo: number; emDia: number; inativos: number };
export type FornecedoresResumo = {
  indicadores: IndicadoresFornecedores;
  contagem: ContagemFornecedores;
  fornecedores: PageResponse<FornecedorResumo>;
};
export type FornecedorDetalhe = {
  id: number;
  nome: string;
  documento: string | null;
  telefone: string | null;
  email: string | null;
  observacao: string | null;
  ativo: boolean;
  saldo: string;
  situacao: SituacaoFornecedor;
  compradoTotal: string;
  pagoTotal: string;
  quantidadeCompras: number;
  ultimaCompraData: string | null;
  ultimoPagamentoData: string | null;
  ultimoPagamentoValor: string | null;
};
export type TipoExtratoFornecedor = "TODOS" | "COMPRAS" | "PAGAMENTOS";
export type LinhaExtratoFornecedor = {
  id: number;
  natureza: Natureza;
  categoria: "COMPRA" | "PAGAMENTO" | "ESTORNO";
  valor: string;
  saldoAcumulado: string;
  dataCompetencia: string;
  descricao: string | null;
  formaPagamento: FormaPagamento | null;
  criadoEm: string;
  estornado: boolean;
  categoriaOriginal: "COMPRA" | "PAGAMENTO" | null;
  observacao: string | null;
};
export type FornecedorInput = {
  nome: string;
  documento?: string;
  telefone?: string;
  email?: string;
  observacao?: string;
};
export type CompraFornecedorInput = {
  itens: { produtoId: number; quantidade: number; custoUnitario: number }[];
  dataCompetencia: string;
  descricao?: string;
  formaPagamento?: "PIX" | "DINHEIRO" | "BOLETO" | "CARTAO" | "OUTRO" | "FIADO";
  atualizarCusto?: boolean;
};
export type PagamentoFornecedorInput = {
  valor: number;
  dataCompetencia: string;
  formaPagamento: FormaPagamentoEntrada;
  descricao?: string;
};

export type CategoriaConta =
  | "ALUGUEL"
  | "CONTAS_DA_LOJA"
  | "IMPOSTOS"
  | "SERVICOS"
  | "EQUIPAMENTOS"
  | "OUTROS";
export type FormaPagamentoConta = "PIX" | "BOLETO" | "DEBITO_AUTOMATICO" | "DINHEIRO" | "CARTAO" | "OUTRO";
export type SituacaoConta = "PAGA" | "VENCIDA" | "VENCE_LOGO" | "A_PAGAR";
export type FiltroContas = "TODAS" | "A_PAGAR" | "VENCIDAS" | "PAGAS";
export type ContaPessoal = {
  id: number;
  descricao: string;
  valor: string;
  status: "PENDENTE" | "PAGA";
  dataVencimento: string;
  dataPagamento: string | null;
  categoria: CategoriaConta;
  valorPago: string | null;
  formaPagamento: FormaPagamentoConta | null;
  observacao: string | null;
  situacao: SituacaoConta;
  diasParaVencer: number;
  grupoId: number | null;
  tipoGrupo: "PARCELADA" | "MENSAL" | null;
  numeroParcela: number | null;
  totalParcelas: number | null;
};
export type PainelContas = {
  mes: string;
  indicadores: {
    vencidasTotal: string;
    vencidasQuantidade: number;
    aPagarTotal: string;
    aPagarQuantidade: number;
    proximos7DiasTotal: string;
    proximos7DiasQuantidade: number;
    proximos7DiasResumo: string;
    pagoTotal: string;
    pagoQuantidade: number;
  };
  contagem: { todas: number; aPagar: number; vencidas: number; pagas: number };
  vencidas: ContaPessoal[];
  aPagar: ContaPessoal[];
  pagas: ContaPessoal[];
};
export type NovaContaInput = {
  descricao: string;
  valor: number;
  dataVencimento: string;
  categoria: CategoriaConta;
  repeticao: "UNICA" | "PARCELADA" | "MENSAL";
  parcelas?: number;
};
export type PagarContaInput = {
  valorPago?: number;
  dataPagamento?: string;
  formaPagamento?: FormaPagamentoConta;
  observacao?: string;
};
export type AtualizarContaInput = {
  descricao: string;
  categoria: CategoriaConta;
  valor: number;
  dataVencimento: string;
  aplicarNasProximas: boolean;
};
