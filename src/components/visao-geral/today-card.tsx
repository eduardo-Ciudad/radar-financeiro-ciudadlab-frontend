import { formatMoney, toNumber } from "@/lib/money";
import type { Lancamento, ResumoDiario } from "@/types/financeiro";

const forma: Record<string, string> = {
  DINHEIRO: "dinheiro",
  PIX: "PIX",
  CARTAO: "cartão",
  BOLETO: "boleto",
  OUTRO: "outro",
  FIADO: "fiado",
};
function chip(item: Lancamento, fornecedor: boolean) {
  const label =
    item.categoria === "ESTORNO"
      ? "Estorno"
      : item.categoria === "AJUSTE"
        ? "Ajuste"
        : `${fornecedor ? (item.categoria === "COMPRA" ? "Compra" : "Pagamento") : item.categoria === "COMPRA" ? "Venda" : "Recebimento"}${item.formaPagamento ? ` · ${forma[item.formaPagamento]}` : ""}`;
  const style =
    item.categoria === "COMPRA" && !fornecedor
      ? "bg-accent-light text-[#1D4ED8]"
      : item.categoria === "PAGAMENTO" && !fornecedor
        ? "bg-[#15803D]/[0.09] text-[#15803D]"
        : item.categoria === "ESTORNO"
          ? "bg-[#B45309]/[0.1] text-[#B45309]"
          : "bg-black/[0.06] text-[#4A4A4A]";
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>{label}</span>
  );
}

export function TodayCard({ resumo }: { resumo: ResumoDiario }) {
  const items = [
    ...resumo.lancamentosClientes.map((item) => ({ item, fornecedor: false })),
    ...resumo.lancamentosFornecedores.map((item) => ({ item, fornecedor: true })),
  ];
  const date = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(
    new Date(`${resumo.data}T12:00:00Z`),
  );
  return (
    <section className="rounded-2xl border border-card-border bg-card p-7">
      <h2 className="font-heading text-[30px] leading-tight font-semibold tracking-tight">Hoje, {date}</h2>
      <p className="mt-1 text-sm text-muted">
        {formatMoney(toNumber(resumo.totalVendido))} vendidos em {resumo.quantidadeVendas}{" "}
        {resumo.quantidadeVendas === 1 ? "venda" : "vendas"} · {formatMoney(toNumber(resumo.totalRecebido))}{" "}
        recebidos
      </p>
      {items.length ? (
        <div className="mt-5">
          {items.map(({ item, fornecedor }) => (
            <div
              key={`${fornecedor ? "f" : "c"}-${item.id}`}
              className="flex min-h-[62px] items-center gap-3 border-t border-divider py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{item.nome}</div>
                <div className="truncate text-xs text-muted">{item.descricao || "—"}</div>
              </div>
              {chip(item, fornecedor)}
              <span className="shrink-0 tabular-nums text-sm font-semibold">
                {formatMoney(toNumber(item.valor))}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Nenhum lançamento hoje.</p>
      )}
    </section>
  );
}
