import type { ContaPessoal, CategoriaConta, FormaPagamentoConta, SituacaoConta } from "@/types/financeiro";
import { formatMoney } from "@/lib/money";

export function textoPrazo(conta: ContaPessoal): string {
  if (conta.status === "PAGA") {
    if (conta.dataPagamento?.slice(0, 10) === conta.dataVencimento.slice(0, 10)) return "no dia";
    return conta.dataPagamento
      ? `pago ${conta.dataPagamento.slice(8, 10)}/${conta.dataPagamento.slice(5, 7)}`
      : "pago";
  }
  const dias = conta.diasParaVencer;
  if (dias < -1) return `venceu há ${Math.abs(dias)} dias`;
  if (dias === -1) return "venceu ontem";
  if (dias === 0) return "vence hoje";
  if (dias === 1) return "vence amanhã";
  if (dias <= 3) return `vence em ${dias} dias`;
  return `em ${dias} dias`;
}
export function corPrazo(situacao: SituacaoConta) {
  if (situacao === "VENCIDA") return "#B91C1C";
  if (situacao === "VENCE_LOGO") return "#B45309";
  if (situacao === "PAGA") return "#15803D";
  return "#6B6B6B";
}
const categorias: Record<CategoriaConta, string> = {
  ALUGUEL: "Aluguel",
  CONTAS_DA_LOJA: "Contas da loja",
  IMPOSTOS: "Impostos",
  SERVICOS: "Serviços",
  EQUIPAMENTOS: "Equipamentos",
  OUTROS: "Outros",
};
const categoriaCores: Record<CategoriaConta, string> = {
  ALUGUEL: "#2563EB",
  CONTAS_DA_LOJA: "#CA8A04",
  IMPOSTOS: "#7C3AED",
  SERVICOS: "#7C3AED",
  EQUIPAMENTOS: "#0F766E",
  OUTROS: "#6B6B6B",
};
export const rotuloCategoria = (categoria: CategoriaConta) => categorias[categoria];
export const corCategoria = (categoria: CategoriaConta) => categoriaCores[categoria];
export function textoRepeticao(conta: ContaPessoal) {
  if (!conta.grupoId) return "";
  if (conta.tipoGrupo === "MENSAL") return "todo mês";
  if (conta.tipoGrupo === "PARCELADA" && conta.numeroParcela && conta.totalParcelas)
    return `parcela ${conta.numeroParcela} de ${conta.totalParcelas}`;
  return "";
}
const formas: Record<FormaPagamentoConta, string> = {
  PIX: "PIX",
  BOLETO: "Boleto",
  DEBITO_AUTOMATICO: "Débito automático",
  DINHEIRO: "Dinheiro",
  CARTAO: "Cartão",
  OUTRO: "Outro",
};
export const rotuloForma = (forma: FormaPagamentoConta) => formas[forma];
export function previewParcelas(total: number, n: number, primeiroVencimento: string) {
  if (total <= 0 || n < 2 || n > 48) return null;
  const cents = Math.round(total * 100);
  const base = Math.round(cents / n) / 100;
  const ultima = Math.round((total - (n - 1) * base) * 100) / 100;
  const originalDay = Number(primeiroVencimento.slice(8, 10));
  const datas = Array.from({ length: n }, (_, index) => {
    const date = new Date(`${primeiroVencimento.slice(0, 7)}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + index);
    const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(Math.min(originalDay, last)).padStart(2, "0")}`;
  });
  return { valorParcela: base, ultimaParcela: ultima, datas };
}
export function previewMensal(primeiroVencimento: string, quantidade = 12) {
  return previewParcelas(1, quantidade, primeiroVencimento)?.datas ?? [];
}
export { formatMoney };
