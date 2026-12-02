import { formatMoney } from "@/lib/money";
import { capitalize } from "@/lib/format";
import type { ResumoMes } from "@/types/financeiro";

const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" });

function monthName(mes: string) {
  return monthFormatter.format(new Date(`${mes}-01T12:00:00Z`));
}

function previousMonthName(mes: string) {
  const [year, month] = mes.split("-").map(Number);
  return monthName(
    `${month === 1 ? year - 1 : year}-${String(month === 1 ? 12 : month - 1).padStart(2, "0")}`,
  );
}

export function montarResumoDoMes(resumo: ResumoMes, ehMesAtual: boolean): string {
  const vendido = Number(resumo.vendido) || 0;
  const recebido = Number(resumo.recebido) || 0;
  const anterior = Number(resumo.vendidoMesAnterior) || 0;
  const mes = monthName(resumo.mes);
  if (vendido === 0 && recebido === 0) return `Nenhuma venda registrada em ${mes} ainda.`;

  let texto = `${capitalize(mes)} ${ehMesAtual ? "tem" : "fechou com"} ${formatMoney(vendido)} em vendas`;
  if (anterior > 0) {
    const variacao = ((vendido - anterior) / anterior) * 100;
    texto += `, ${new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(variacao))}% ${variacao >= 0 ? "acima de" : "abaixo de"} ${previousMonthName(resumo.mes)}`;
  }
  texto += `. Você recebeu ${formatMoney(recebido)}.`;
  if (vendido > recebido)
    texto += ` ${formatMoney(vendido - recebido)} das vendas do mês ainda não entraram.`;
  return texto;
}
