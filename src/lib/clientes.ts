import { formatFullDate } from "@/lib/format";
import { formatMoney, toNumber } from "@/lib/money";
import type { CategoriaLancamento, FormaPagamento, ResumoCliente } from "@/types/financeiro";

const formas: Record<string, string> = {
  DINHEIRO: "dinheiro",
  PIX: "PIX",
  CARTAO: "cartão",
  BOLETO: "boleto",
  OUTRO: "outro",
  FIADO: "fiado",
};

function dateKey(value: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(value);
}

export function descreverUltimaMovimentacao(
  data: string | null,
  categoria: CategoriaLancamento | null,
  forma: FormaPagamento | null,
  hoje: string,
): string {
  if (!data || !categoria) return "Sem movimentação";
  const hojeDate = new Date(`${hoje}T12:00:00Z`);
  const ontem = new Date(hojeDate);
  ontem.setUTCDate(ontem.getUTCDate() - 1);
  const quando =
    data === hoje
      ? "hoje"
      : data === dateKey(ontem)
        ? "ontem"
        : data.slice(0, 4) === hoje.slice(0, 4)
          ? `em ${data.slice(8, 10)}/${data.slice(5, 7)}`
          : `em ${formatFullDate(data)}`;
  if (categoria === "COMPRA")
    return `Comprou no ${!forma || forma === "FIADO" ? "fiado" : formas[forma]} ${quando}`;
  if (categoria === "PAGAMENTO") return `Pagou ${quando}`;
  if (categoria === "ESTORNO") return `Estorno ${quando}`;
  return `Ajuste ${quando}`;
}

export function montarDescricaoCompra(
  itens: { nome: string; quantidade: number }[],
  observacao?: string,
): string {
  const base = itens.map((item) => `${item.quantidade}x ${item.nome}`).join(", ");
  return `${base}${observacao ? ` · ${observacao}` : ""}`.slice(0, 255);
}

export function rotuloLancamento(categoria: CategoriaLancamento, forma: FormaPagamento | null): string {
  if (categoria === "COMPRA") return `Venda · ${!forma || forma === "FIADO" ? "fiado" : formas[forma]}`;
  if (categoria === "PAGAMENTO") return forma ? `Pagamento · ${formas[forma]}` : "Pagamento";
  return categoria === "ESTORNO" ? "Estorno" : "Ajuste";
}

export function frasePagamento(resumo: ResumoCliente, hoje: string): string {
  if (!resumo.ultimoPagamentoData || !resumo.ultimoPagamentoValor) return "Ainda não registrou pagamentos.";
  const inicio = new Date(`${resumo.ultimoPagamentoData}T12:00:00Z`);
  const fim = new Date(`${hoje}T12:00:00Z`);
  const dias = Math.max(0, Math.round((fim.getTime() - inicio.getTime()) / 86400000));
  const desde = toNumber(resumo.compradoDesdeUltimoPagamento);
  return `Último pagamento de ${formatMoney(toNumber(resumo.ultimoPagamentoValor))} em ${resumo.ultimoPagamentoData.slice(8, 10)}/${resumo.ultimoPagamentoData.slice(5, 7)}, há ${dias} ${dias === 1 ? "dia" : "dias"}.${desde > 0 ? ` Desde então comprou ${formatMoney(desde)}.` : ""}`;
}

export const formaPagamentoLabels: Record<string, string> = formas;
