import type { FornecedorResumo, LinhaExtratoFornecedor } from "@/types/financeiro";

function dateLabel(value: string | null) {
  return value ? `${value.slice(8, 10)}/${value.slice(5, 7)}` : "";
}

export function descreverUltimaMovimentacao(fornecedor: FornecedorResumo): string {
  if (!fornecedor.ultimaData || !fornecedor.ultimaCategoria) return "Sem movimentações";
  const data = dateLabel(fornecedor.ultimaData);
  if (fornecedor.ultimaCategoria === "COMPRA") {
    return `Compra · ${data} · ${fornecedor.ultimaQuantidadeItens ?? 0} itens`;
  }
  if (fornecedor.ultimaCategoria === "PAGAMENTO") {
    const forma = fornecedor.ultimaForma ? formatForma(fornecedor.ultimaForma) : "";
    return `Pagamento · ${data}${forma ? ` · ${forma}` : ""}`;
  }
  return `Estorno de ${fornecedor.ultimaCategoriaOriginal === "PAGAMENTO" ? "pagamento" : "compra"} · ${data}`;
}

function formatForma(forma: string) {
  return forma === "CARTAO" ? "Cartão" : forma.charAt(0) + forma.slice(1).toLowerCase();
}

export function rotuloLancamento(linha: LinhaExtratoFornecedor) {
  if (linha.categoria === "COMPRA") return { texto: "Compra", tom: "blue" as const };
  if (linha.categoria === "PAGAMENTO") return { texto: "Pagamento", tom: "green" as const };
  return {
    texto: linha.categoriaOriginal === "PAGAMENTO" ? "Estorno de pagamento" : "Estorno de compra",
    tom: "amber" as const,
  };
}

export function textoSituacao(saldo: string | number) {
  const value = typeof saldo === "number" ? saldo : Number(saldo);
  if (value > 0) return "Você deve";
  if (value < 0) return "Crédito";
  return "Em dia";
}

export function iniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}
