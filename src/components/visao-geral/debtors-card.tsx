import Link from "next/link";
import { formatMoney, toNumber } from "@/lib/money";
import type { Dashboard } from "@/types/financeiro";

export function DebtorsCard({ dashboard }: { dashboard: Dashboard }) {
  const maior = Math.max(...dashboard.topDevedores.map((item) => toNumber(item.saldo)), 0);
  return (
    <section className="rounded-2xl border border-card-border bg-card p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-[30px] leading-tight font-semibold tracking-tight">
            Quem está devendo
          </h2>
          <p className="mt-1 text-sm text-muted">
            {dashboard.qtdDevedores} {dashboard.qtdDevedores === 1 ? "cliente" : "clientes"} ·{" "}
            {formatMoney(toNumber(dashboard.totalAReceber))} no total
          </p>
        </div>
        <Link href="/clientes" className="shrink-0 text-sm font-semibold text-accent">
          Ver clientes →
        </Link>
      </div>
      {dashboard.topDevedores.length ? (
        <div className="mt-5">
          {dashboard.topDevedores.slice(0, 5).map((item) => {
            const saldo = toNumber(item.saldo);
            return (
              <div
                key={item.clienteId}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-t border-divider py-3.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{item.nome}</div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-track">
                    <div
                      className="h-full rounded-full bg-[#B45309]"
                      style={{ width: `${maior ? (saldo / maior) * 100 : 0}%` }}
                    />
                  </div>
                </div>
                <span className="self-center tabular-nums text-sm font-semibold">{formatMoney(saldo)}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Nenhum cliente devendo no momento.</p>
      )}
    </section>
  );
}
