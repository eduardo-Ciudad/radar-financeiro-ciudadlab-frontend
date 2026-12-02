import Link from "next/link";
import { capitalize } from "@/lib/format";
import { formatMoney, toNumber } from "@/lib/money";
import type { ResumoMensal } from "@/types/financeiro";

type Props = { items: ResumoMensal[]; selected: string };
const monthShort = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" });
const monthLong = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
function label(mes: string, long = false) {
  return capitalize((long ? monthLong : monthShort).format(new Date(`${mes}-01T12:00:00Z`)).replace(".", ""));
}
function lastMonths(end: string) {
  const [year, month] = end.split("-").map(Number);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (6 - index), 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

export function MonthlyBarsChart({ items, selected }: Props) {
  const map = new Map(items.map((item) => [item.mes, item]));
  const data = lastMonths(selected).map((mes) => ({
    mes,
    vendido: toNumber(map.get(mes)?.saidas),
    recebido: toNumber(map.get(mes)?.entradas),
  }));
  const max = Math.max(...data.flatMap((item) => [item.vendido, item.recebido]), 1);
  const chartHeight = 190;
  return (
    <section className="rounded-2xl border border-card-border bg-card p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-[30px] leading-tight font-semibold tracking-tight">
            Vendido e recebido por mês
          </h2>
          <div className="mt-3 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-2">
              <i className="size-3 rounded-[3px] bg-accent" />
              Vendido
            </span>
            <span className="flex items-center gap-2">
              <i className="size-3 rounded-[3px] bg-[#A9C3F5]" />
              Recebido
            </span>
          </div>
        </div>
        <span className="text-xs text-muted">Clique num mês para ver os números</span>
      </div>
      <div className="mt-6 overflow-x-auto">
        <svg
          role="img"
          aria-label="Gráfico de barras de vendas e recebimentos dos últimos sete meses"
          viewBox="0 0 760 248"
          className="h-auto min-w-[640px] w-full"
        >
          <g transform="translate(44 10)">
            {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
              <g key={fraction}>
                <line
                  x1="0"
                  x2="700"
                  y1={chartHeight * (1 - fraction)}
                  y2={chartHeight * (1 - fraction)}
                  stroke="rgba(0,0,0,0.06)"
                />
                <text
                  x="-12"
                  y={chartHeight * (1 - fraction) + 4}
                  textAnchor="end"
                  fill="#6b6b6b"
                  fontSize="10"
                >
                  {formatCompact(max * fraction)}
                </text>
              </g>
            ))}
            {data.map((item, index) => {
              const x = index * 100 + 10,
                selectedMonth = item.mes === selected;
              const vendidoHeight = (item.vendido / max) * chartHeight,
                recebidoHeight = (item.recebido / max) * chartHeight;
              return (
                <Link
                  key={item.mes}
                  href={`?mes=${item.mes}`}
                  aria-label={`${label(item.mes, true)}: vendido ${formatMoney(item.vendido)}, recebido ${formatMoney(item.recebido)}`}
                >
                  <g>
                    {selectedMonth && (
                      <rect x={x - 8} y="0" width="84" height="230" rx="8" fill="rgba(0,0,0,0.035)" />
                    )}
                    <rect
                      x={x + 10}
                      y={chartHeight - vendidoHeight}
                      width="25"
                      height={vendidoHeight}
                      rx="4"
                      fill="#2563eb"
                    />
                    <rect
                      x={x + 40}
                      y={chartHeight - recebidoHeight}
                      width="25"
                      height={recebidoHeight}
                      rx="4"
                      fill="#A9C3F5"
                    />
                    <text
                      x={x + 37}
                      y="222"
                      textAnchor="middle"
                      fill="#1a1a1a"
                      fontSize="11"
                      fontWeight={selectedMonth ? 700 : 500}
                    >
                      {label(item.mes)}
                    </text>
                  </g>
                </Link>
              );
            })}
          </g>
        </svg>
      </div>
    </section>
  );
}

function formatCompact(value: number) {
  if (value >= 1000)
    return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value / 1000)} mil`;
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(value);
}
