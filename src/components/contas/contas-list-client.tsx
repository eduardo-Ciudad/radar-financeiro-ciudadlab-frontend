"use client";
import { Search } from "lucide-react";
import { useState } from "react";
import { useNavegacao } from "@/lib/use-navegacao";
import { formatMoney, toNumber } from "@/lib/money";
import { capitalize } from "@/lib/format";
import type { ContaPessoal, FiltroContas, PainelContas } from "@/types/financeiro";
import { SkeletonRows } from "@/components/skeleton";
import { ContaRow } from "@/components/contas/conta-row";
import { PagarContaModal } from "@/components/contas/pagar-conta-modal";
import { ContaFormModal } from "@/components/contas/conta-form-modal";
import { ExcluirContaModal } from "@/components/contas/excluir-conta-modal";
const monthLabel = (mes: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(
    new Date(`${mes}-01T12:00:00Z`),
  );
const shift = (mes: string, amount: number) => {
  const [y, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + amount, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};
export function ContasListClient({
  painel,
  mes,
  filtro,
  busca,
  abrirModal,
}: {
  painel: PainelContas;
  mes: string;
  filtro: FiltroContas;
  busca: string;
  abrirModal: boolean;
}) {
  const { navegar, pendente } = useNavegacao();
  const [filtroOtimista, setFiltroOtimista] = useState(filtro);
  const filtroAtivo = pendente ? filtroOtimista : filtro;
  const [modal, setModal] = useState<
    { type: "pagar" | "editar" | "excluir" | "desfazer"; conta: ContaPessoal } | { type: "nova" } | null
  >(abrirModal ? { type: "nova" } : null);
  const month = monthLabel(mes);
  const q = (next: Record<string, string>) => {
    const p = new URLSearchParams({
      mes,
      ...(filtro !== "TODAS" ? { filtro } : {}),
      ...(busca ? { busca } : {}),
      ...next,
    });
    if (p.get("filtro") === "TODAS") p.delete("filtro");
    navegar(`/contas?${p}`, { replace: true });
  };
  const currentUrl = () => {
    const params = new URLSearchParams({
      mes,
      ...(filtro !== "TODAS" ? { filtro } : {}),
      ...(busca ? { busca } : {}),
    });
    return `/contas?${params}`;
  };
  const groups = [
    ["Vencidas", painel.vencidas, "#B91C1C"],
    [`A pagar em ${month}`, painel.aPagar, "#6B6B6B"],
    [`Pagas em ${month}`, painel.pagas, "#15803D"],
  ] as const;
  const open = (type: "pagar" | "editar" | "excluir" | "desfazer", conta: ContaPessoal) =>
    setModal({ type, conta });
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">Financeiro / Contas a pagar</p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            Contas a pagar
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            Aluguel, impostos, contas e parcelas da loja
            {painel.indicadores.vencidasQuantidade > 0 && (
              <span className="text-[#B91C1C]"> · {painel.indicadores.vencidasQuantidade} vencidas</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-11 items-center rounded-full border border-card-border bg-card p-1">
            <button
              className="focus-ring flex size-9 items-center justify-center rounded-full text-xl text-muted"
              onClick={() => q({ mes: shift(mes, -1) })}
              aria-label="Mês anterior"
            >
              ‹
            </button>
            <span className="min-w-[132px] text-center text-sm font-semibold">
              {capitalize(month)} {mes.slice(0, 4)}
            </span>
            <button
              className="focus-ring flex size-9 items-center justify-center rounded-full text-xl text-muted"
              onClick={() => q({ mes: shift(mes, 1) })}
              aria-label="Próximo mês"
            >
              ›
            </button>
          </div>
          <button
            onClick={() => setModal({ type: "nova" })}
            className="focus-ring flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white"
          >
            Nova conta
          </button>
        </div>
      </header>
      <section
        className={`grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 transition-opacity ${pendente ? "opacity-50" : ""}`}
      >
        {[
          [
            "Vencidas",
            painel.indicadores.vencidasTotal,
            painel.indicadores.vencidasQuantidade
              ? `${painel.indicadores.vencidasQuantidade} contas · pague primeiro`
              : "Nada vencido",
            painel.indicadores.vencidasQuantidade > 0 ? "text-[#B91C1C]" : "text-muted",
          ],
          [
            `A pagar em ${month}`,
            painel.indicadores.aPagarTotal,
            `${painel.indicadores.aPagarQuantidade} contas até o fim do mês`,
            "",
          ],
          [
            "Próximos 7 dias",
            painel.indicadores.proximos7DiasTotal,
            painel.indicadores.proximos7DiasResumo || "Nada nos próximos 7 dias",
            "text-[#B45309]",
          ],
          [
            `Pago em ${month}`,
            painel.indicadores.pagoTotal,
            `${painel.indicadores.pagoQuantidade} contas`,
            "text-[#15803D]",
          ],
        ].map(([title, value, note, tone]) => (
          <div key={title} className="rounded-2xl border border-card-border bg-card p-5">
            <p className="label">{title}</p>
            <p className={`mt-3 text-[30px] font-semibold tabular-nums ${tone || "text-primary"}`}>
              {formatMoney(toNumber(value))}
            </p>
            <p className={`mt-1 text-[13px] ${tone || "text-muted"}`}>{note}</p>
          </div>
        ))}
      </section>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7" aria-busy={pendente}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filtrar contas"
            className="flex flex-wrap gap-1 rounded-full bg-surface p-1"
          >
            {(
              [
                ["TODAS", "Todas", painel.contagem.todas],
                ["A_PAGAR", "A pagar", painel.contagem.aPagar],
                ["VENCIDAS", "Vencidas", painel.contagem.vencidas],
                ["PAGAS", "Pagas", painel.contagem.pagas],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filtroAtivo === key}
                onClick={() => {
                  setFiltroOtimista(key);
                  q({ filtro: key });
                }}
                className={`focus-ring flex h-9 items-center gap-2 rounded-full border px-4 text-sm ${filtroAtivo === key ? "border-card-border bg-card font-semibold" : "border-transparent text-[#5A5A5A]"}`}
              >
                {label}
                <span className={key === "VENCIDAS" ? "text-[#B91C1C]" : "text-muted"}>{count}</span>
              </button>
            ))}
          </div>
          <label className="relative block w-full md:w-[280px]">
            <span className="sr-only">Buscar conta</span>
            <Search
              size={17}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
              defaultValue={busca}
              placeholder="Buscar conta"
              onChange={(e) => {
                const input = e.currentTarget;
                const old = Number(input.dataset.timer);
                if (old) clearTimeout(old);
                input.dataset.timer = String(setTimeout(() => q({ busca: input.value }), 350));
              }}
              className="focus-ring h-11 w-full rounded-full border border-black/14 bg-white pl-[42px] pr-4 text-sm outline-none"
            />
          </label>
        </div>
        {pendente ? (
          <div className="mt-5">
            <SkeletonRows delayed rows={8} columns="92px minmax(0,1fr) 150px 130px 170px" />
          </div>
        ) : (
          groups.map(
            ([title, items, color]) =>
              items.length > 0 && (
                <div key={title} className="mt-5">
                  <div
                    className="flex items-center justify-between bg-[#FAF8F4] px-4 py-3 text-sm font-semibold"
                    style={{ color }}
                  >
                    {title}
                    <span>
                      {formatMoney(
                        items.reduce((sum, item) => sum + toNumber(item.valorPago ?? item.valor), 0),
                      )}
                    </span>
                  </div>
                  <div>
                    {items.map((conta) => (
                      <ContaRow
                        key={conta.id}
                        conta={conta}
                        onPagar={() => open("pagar", conta)}
                        onEditar={() => open("editar", conta)}
                        onExcluir={() => open("excluir", conta)}
                        onDesfazer={() => open("desfazer", conta)}
                      />
                    ))}
                  </div>
                </div>
              ),
          )
        )}
        {!pendente && groups.every(([, items]) => items.length === 0) && (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <p className="text-sm text-muted">
              {filtro === "TODAS" && !busca ? `Nenhuma conta em ${month}` : "Nenhuma conta encontrada"}
            </p>
            {filtro === "TODAS" && !busca && (
              <button
                onClick={() => setModal({ type: "nova" })}
                className="focus-ring mt-4 h-11 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                Cadastrar conta
              </button>
            )}
          </div>
        )}
        <p className="mt-5 border-t border-divider pt-4 text-xs text-muted">
          Vencidas de qualquer mês aparecem sempre no topo, até serem pagas.
        </p>
      </section>
      {modal?.type === "nova" && (
        <ContaFormModal
          onClose={() => setModal(null)}
          onSuccess={() => navegar(currentUrl(), { replace: true })}
        />
      )}
      {modal && modal.type !== "nova" && modal.type === "pagar" && (
        <PagarContaModal
          conta={modal.conta}
          onClose={() => setModal(null)}
          onSuccess={() => navegar(currentUrl(), { replace: true })}
        />
      )}
      {modal && modal.type !== "nova" && modal.type === "editar" && (
        <ContaFormModal
          conta={modal.conta}
          onClose={() => setModal(null)}
          onSuccess={() => navegar(currentUrl(), { replace: true })}
        />
      )}
      {modal && modal.type !== "nova" && (modal.type === "excluir" || modal.type === "desfazer") && (
        <ExcluirContaModal
          conta={modal.conta}
          desfazer={modal.type === "desfazer"}
          onClose={() => setModal(null)}
          onSuccess={() => navegar(currentUrl(), { replace: true })}
        />
      )}
    </>
  );
}
