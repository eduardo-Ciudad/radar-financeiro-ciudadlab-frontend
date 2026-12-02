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
