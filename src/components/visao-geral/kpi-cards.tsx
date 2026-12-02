import { changePercent, formatChange } from "@/lib/format";
import { formatMoney, toNumber } from "@/lib/money";
import type { ResumoMes } from "@/types/financeiro";

function Kpi({
  label,
  value,
  note,
  previous,
  change,
}: {
  label: string;
  value: string;
  note?: string;
  previous?: string;
  change?: ReturnType<typeof formatChange>;
}) {
  const color =
    change?.direction === "up" ? "text-up" : change?.direction === "down" ? "text-down" : "text-muted";
  return (
    <article className="rounded-2xl border border-card-border bg-card px-[22px] py-5">
      <span className="label">{label}</span>
      <strong className="mt-3 block tabular-nums text-[30px] leading-[1.1] font-semibold tracking-tight">
        {value}
      </strong>
      {change ? (
        <div className="mt-2 flex flex-wrap gap-x-2 text-[13px]">
          <span className={`font-semibold ${color}`}>{change.text}</span>
          {change.text !== "sem base de comparação" && <span className="text-muted">antes {previous}</span>}
        </div>
      ) : (
        <p className="mt-2 text-[13px] text-muted">{note}</p>
      )}
    </article>
  );
}

export function KpiCards({ resumo }: { resumo: ResumoMes }) {
  const vendido = toNumber(resumo.vendido),
    recebido = toNumber(resumo.recebido);
  return (
    <section aria-label="Indicadores" className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
      <Kpi
        label="Vendido no mês"
        value={formatMoney(vendido)}
        previous={formatMoney(toNumber(resumo.vendidoMesAnterior))}
        change={formatChange(changePercent(vendido, toNumber(resumo.vendidoMesAnterior)))}
      />
      <Kpi
        label="Recebido no mês"
        value={formatMoney(recebido)}
        previous={formatMoney(toNumber(resumo.recebidoMesAnterior))}
        change={formatChange(changePercent(recebido, toNumber(resumo.recebidoMesAnterior)))}
      />
      <Kpi
        label="A receber de clientes"
        value={formatMoney(toNumber(resumo.totalAReceber))}
        note={
          resumo.clientesDevendo === 0
            ? "Nenhum cliente devendo"
            : `${resumo.clientesDevendo} ${resumo.clientesDevendo === 1 ? "cliente" : "clientes"} com saldo em aberto`
        }
      />
      <Kpi
        label="A pagar a fornecedores"
        value={formatMoney(toNumber(resumo.totalAPagarFornecedores))}
        note={
          resumo.fornecedoresAPagar === 0
            ? "Nada a pagar"
            : `${resumo.fornecedoresAPagar} ${resumo.fornecedoresAPagar === 1 ? "fornecedor" : "fornecedores"}`
        }
      />
    </section>
  );
}
