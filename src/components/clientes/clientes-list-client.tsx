"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import { descreverUltimaMovimentacao } from "@/lib/clientes";
import { useNavegacao } from "@/lib/use-navegacao";
import { formatMoney, toNumber } from "@/lib/money";
import type { ClienteResumo, ContagemClientes, PageResponse } from "@/types/financeiro";
import { ClientFormModal } from "@/components/clientes/client-form-modal";
import { PaymentModal } from "@/components/clientes/payment-modal";
import { buttonPrimary } from "@/components/clientes/modal-shell";
import { SkeletonRows } from "@/components/skeleton";

type Props = {
  page: PageResponse<ClienteResumo>;
  counts: ContagemClientes;
  debtors: ClienteResumo[];
  situacao: string;
  busca: string;
  pagina: number;
  hoje: string;
  totalDevedores: number;
  totalAReceber: string;
};
const filters = [
  { key: "TODOS", label: "Todos", count: "todos" },
  { key: "DEVENDO", label: "Devendo", count: "devendo" },
  { key: "CREDITO", label: "Com crédito", count: "credito" },
  { key: "INATIVOS", label: "Inativos", count: "inativos" },
] as const;
function situation(item: ClienteResumo) {
  if (!item.ativo) return ["Inativo", "bg-black/[0.06] text-muted"];
  if (item.situacao === "DEVEDOR") return ["Devendo", "bg-[#B45309]/[0.1] text-[#92400E]"];
  if (item.situacao === "CREDOR") return ["Crédito", "bg-accent-light text-accent"];
  return ["Em dia", "bg-[#15803D]/[0.09] text-[#15803D]"];
}
export function ClientesListClient({
  page,
  counts,
  debtors,
  situacao,
  busca,
  pagina,
  hoje,
  totalDevedores,
  totalAReceber,
}: Props) {
  const { navegar, pendente } = useNavegacao();
  const [situacaoOtimista, setSituacaoOtimista] = useState(situacao);
  const situacaoAtivo = pendente ? situacaoOtimista : situacao;
  const [modal, setModal] = useState<"payment" | "new" | null>(null);
  const [toast, setToast] = useState("");
  const query = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    const current = { situacao, busca, pagina: String(pagina), ...next };
    if (current.situacao !== "TODOS") params.set("situacao", current.situacao);
    if (current.busca) params.set("busca", current.busca);
    if (current.pagina !== "1") params.set("pagina", current.pagina);
    navegar(`/clientes${params.toString() ? `?${params}` : ""}`, { replace: true });
  };
  const showToast = (message: string) => {
    setModal(null);
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };
  const rows = page.content.map((item) => ({ item, situacao: situation(item) }));
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">Financeiro / Clientes</p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            Clientes
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {totalDevedores} {totalDevedores === 1 ? "cliente devendo" : "clientes devendo"} ·{" "}
            {formatMoney(toNumber(totalAReceber))} a receber
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setModal("payment")}
            className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold"
          >
            Registrar pagamento
          </button>
          <button type="button" onClick={() => setModal("new")} className={buttonPrimary}>
            Novo cliente
          </button>
        </div>
      </header>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filtrar clientes"
            className="flex flex-wrap gap-1 rounded-full bg-surface p-1"
          >
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                aria-pressed={situacaoAtivo === filter.key}
                onClick={() => {
                  setSituacaoOtimista(filter.key);
                  query({ situacao: filter.key, pagina: "1" });
                }}
                className={`focus-ring flex h-9 items-center gap-2 rounded-full border px-4 text-sm ${situacaoAtivo === filter.key ? "border-card-border bg-card font-semibold text-primary" : "border-transparent bg-transparent font-medium text-[#5A5A5A] hover:bg-black/[0.03]"}`}
              >
                <span>{filter.label}</span>
                <span
                  className={
                    filter.key === "DEVENDO" ? "font-semibold text-[#B45309]" : "font-medium text-muted"
                  }
                >
                  {counts[filter.count]}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block w-full md:w-[280px]">
            <span className="sr-only">Buscar cliente</span>
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
              defaultValue={busca}
              onChange={(event) => {
                const value = event.target.value;
                window.clearTimeout(
                  (event.currentTarget as HTMLInputElement).dataset.timer
                    ? Number((event.currentTarget as HTMLInputElement).dataset.timer)
                    : undefined,
                );
                const timer = window.setTimeout(() => query({ busca: value, pagina: "1" }), 350);
                (event.currentTarget as HTMLInputElement).dataset.timer = String(timer);
              }}
              placeholder="Buscar por nome ou telefone"
              className="focus-ring h-11 w-full rounded-full border border-black/14 bg-white pl-[42px] pr-4 text-sm outline-none"
            />
          </label>
        </div>
        {pendente ? (
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[760px]">
              <SkeletonRows
                delayed
                rows={Math.min(Math.max(page.content.length, 6), 8)}
                columns="minmax(180px,1.2fr) minmax(180px,1fr) 120px 120px 24px"
              />
            </div>
          </div>
        ) : page.content.length ? (
          <>
            <div className="mt-5 hidden overflow-hidden md:block">
              <table className="w-full text-left">
                <thead className="border-b border-divider">
                  <tr className="label">
                    <th className="pb-3">Cliente</th>
                    <th className="pb-3">Última movimentação</th>
                    <th className="pb-3">Situação</th>
                    <th className="pb-3 text-right">Saldo</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ item, situacao: state }) => (
                    <tr
                      key={item.id}
                      className={`border-b border-divider last:border-0 ${!item.ativo ? "text-muted" : ""}`}
                    >
                      {item.ativo ? (
                        <td colSpan={5} className="p-0">
                          <Link
                            href={`/clientes/${item.id}`}
                            className="focus-ring grid min-h-[76px] grid-cols-[minmax(180px,1.2fr)_minmax(180px,1fr)_120px_120px_24px] items-center gap-4 text-sm"
                          >
                            <span>
                              <strong className="block text-primary">{item.nome}</strong>
                              <span className="text-xs text-muted">{item.telefone || "—"}</span>
                            </span>
                            <span className="text-muted">
                              {descreverUltimaMovimentacao(
                                item.ultimaData,
                                item.ultimaCategoria,
                                item.ultimaForma,
                                hoje,
                              )}
                            </span>
                            <span>
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${state[1]}`}
                              >
                                {state[0]}
                              </span>
                            </span>
                            <span className="text-right tabular-nums font-semibold">
                              {toNumber(item.saldo) ? formatMoney(Math.abs(toNumber(item.saldo))) : "—"}
                            </span>
                            <span className="text-xl text-muted">→</span>
                          </Link>
                        </td>
                      ) : (
                        <td
                          colSpan={5}
                          className="grid min-h-[76px] grid-cols-[minmax(180px,1.2fr)_minmax(180px,1fr)_120px_120px_24px] items-center gap-4 text-sm"
                        >
                          <span>
                            <strong className="block">{item.nome}</strong>
                            <span className="text-xs text-muted">{item.telefone || "—"}</span>
                          </span>
                          <span>
                            {descreverUltimaMovimentacao(
                              item.ultimaData,
                              item.ultimaCategoria,
                              item.ultimaForma,
                              hoje,
                            )}
                          </span>
                          <span>
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${state[1]}`}
                            >
                              {state[0]}
                            </span>
                          </span>
                          <span className="text-right tabular-nums font-semibold">
                            {toNumber(item.saldo) ? formatMoney(Math.abs(toNumber(item.saldo))) : "—"}
                          </span>
                          <span />
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-col divide-y divide-divider md:hidden">
              {rows.map(({ item, situacao: state }) => {
                const content = (
                  <div className={`py-4 ${!item.ativo ? "text-muted" : ""}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <strong className="block text-sm text-primary">{item.nome}</strong>
                        <span className="text-xs text-muted">{item.telefone || "—"}</span>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${state[1]}`}>
                        {state[0]}
                      </span>
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <span className="text-xs text-muted">
                        {descreverUltimaMovimentacao(
                          item.ultimaData,
                          item.ultimaCategoria,
                          item.ultimaForma,
                          hoje,
                        )}
                      </span>
                      <strong className="tabular-nums text-sm">
                        {toNumber(item.saldo) ? formatMoney(Math.abs(toNumber(item.saldo))) : "—"}
                      </strong>
                    </div>
                  </div>
                );
                return item.ativo ? (
                  <Link key={item.id} href={`/clientes/${item.id}`} className="focus-ring">
                    {content}
                  </Link>
                ) : (
                  <div key={item.id}>{content}</div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <p className="text-sm text-muted">
              {busca
                ? `Nenhum cliente encontrado para "${busca}".`
                : situacao !== "TODOS"
                  ? "Nenhum cliente nesta lista."
                  : "Nenhum cliente encontrado."}
            </p>
            {situacao === "TODOS" && !busca && counts.todos === 0 && (
              <button
                type="button"
                onClick={() => setModal("new")}
                className="focus-ring mt-4 h-11 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                Cadastrar o primeiro cliente
              </button>
            )}
          </div>
        )}
        {page.content.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4 text-sm text-muted">
            <span>
              Mostrando{" "}
              {page.totalElements
                ? `${page.number * page.size + 1}–${Math.min((page.number + 1) * page.size, page.totalElements)} de ${page.totalElements}`
                : "0 de 0"}
            </span>
            <span className="flex gap-2">
              {pagina > 1 && (
                <button
                  type="button"
                  onClick={() => query({ pagina: String(pagina - 1) })}
                  className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
                >
                  ‹
                </button>
              )}
              {pagina < page.totalPages && (
                <button
                  type="button"
                  onClick={() => query({ pagina: String(pagina + 1) })}
                  className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
                >
                  ›
                </button>
              )}
            </span>
          </div>
        )}
      </section>
      <div className="fixed right-5 bottom-5 z-40" aria-live="polite">
        {toast && (
          <div
            role="status"
            className="rounded-xl border border-card-border bg-white px-4 py-3 text-sm font-semibold"
          >
            {toast}
          </div>
        )}
      </div>
      {modal === "new" && <ClientFormModal onClose={() => setModal(null)} onSuccess={showToast} />}
      {modal === "payment" && (
        <PaymentModal devedores={debtors} hoje={hoje} onClose={() => setModal(null)} onSuccess={showToast} />
      )}
    </>
  );
}
