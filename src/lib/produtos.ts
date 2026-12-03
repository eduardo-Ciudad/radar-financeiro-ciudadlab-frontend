import { toNumber } from "@/lib/money";

export function formatQuantidade(value: string | number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(toNumber(String(value)));
}
export function formatMargem(value: string | null) {
  return value == null
    ? "—"
    : `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(toNumber(value))}%`;
}
export function formatCobertura(dias: number | null) {
  if (dias == null) return null;
  return dias < 60 ? `cerca de ${Math.floor(dias)} dias` : `cerca de ${Math.floor(dias / 30)} meses`;
}
export function rotuloMovimentacao(
  tipo: "ENTRADA" | "SAIDA",
  origem: "VENDA" | "COMPRA" | "AJUSTE" | "ESTORNO",
) {
  if (origem === "VENDA") return { texto: "Venda", tom: "blue" };
  if (origem === "COMPRA") return { texto: "Compra", tom: "green" };
  if (origem === "AJUSTE")
    return {
      texto: `Ajuste · ${tipo === "ENTRADA" ? "entrada" : "saída"}`,
      tom: tipo === "ENTRADA" ? "green" : "amber",
    };
  return { texto: tipo === "ENTRADA" ? "Estorno de venda" : "Estorno de compra", tom: "neutral" };
}
