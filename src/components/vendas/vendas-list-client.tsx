"use client";

import Link from "next/link";
import { Search, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { estornarLancamento } from "@/app/(app)/clientes/actions";
import { ModalShell } from "@/components/clientes/modal-shell";
import { NovaVendaModal } from "@/components/vendas/nova-venda-modal";
import { capitalize } from "@/lib/format";
import { formatMoney, toNumber } from "@/lib/money";
import type { TipoVendaFiltro, VendasResumo } from "@/types/financeiro";
import { SkeletonRows } from "@/components/skeleton";
import { useNavegacao } from "@/lib/use-navegacao";

const labels: Record<string, string> = {
  PIX: "PIX",
  DINHEIRO: "Dinheiro",
  CARTAO: "Cartão",
  BOLETO: "Boleto",
  OUTRO: "Outro",
};

export function VendasListClient({
  resumo,
  mes,
  tipo,
  busca,
  hoje,
  abrirModal,
}: {
  resumo: VendasResumo;
  mes: string;
  tipo: TipoVendaFiltro;
  busca: string;
  hoje: string;
  abrirModal: boolean;
}) {
  const router = useRouter();
  const { navegar, pendente } = useNavegacao();
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState(abrirModal);
  const [tipoOtimista, setTipoOtimista] = useState(tipo);
  const tipoAtivo = pendente ? tipoOtimista : tipo;
  const query = (next: Record<string, string>) => {
    const params = new URLSearchParams({
      mes,
      ...(tipo !== "TODAS" ? { tipo } : {}),
      ...(busca ? { busca } : {}),
      ...next,
    });
    if (params.get("tipo") === "TODAS") params.delete("tipo");
    navegar(`/vendas?${params}`, { replace: true });
  };
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };
  const totalFiado = resumo.vendas.filter(
    (item) => !item.estornada && (!item.formaPagamento || item.formaPagamento === "FIADO"),
  ).length;
  const cards = [
    [
      "Vendido no mês",
      resumo.totais.vendido,
      `${resumo.totais.quantidade} vendas${resumo.totais.estornadas > 0 ? ` · ${resumo.totais.estornadas} estornadas fora da conta` : ""}`,
    ],
    ["Pago na hora", resumo.totais.pagoNaHora, "PIX, dinheiro e cartão"],
    [
      "No fiado",
      resumo.totais.fiado,
      `${tipo === "TODAS" ? `${totalFiado} vendas · ` : ""}entram em A receber`,
    ],
    ["Ticket médio", resumo.totais.ticketMedio, "por venda"],
  ];
  const month = monthLabel(mes, true);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">Financeiro / Vendas</p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            Vendas
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            Vendas de {month}
            {mes === hoje.slice(0, 7) ? " até hoje" : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-11 items-center rounded-full border border-card-border bg-card p-1">
            <button
              type="button"
              onClick={() =>
                navegar(
                  `/vendas?${new URLSearchParams({ mes: shift(mes, -1), ...(tipo !== "TODAS" ? { tipo } : {}), ...(busca ? { busca } : {}) })}`,
                )
              }
              aria-label="Mês anterior"
              className="focus-ring flex size-9 items-center justify-center rounded-full text-xl text-muted"
            >
              ‹
            </button>
            <span className="min-w-[132px] text-center text-sm font-semibold">{capitalize(month)}</span>
            {mes < hoje.slice(0, 7) ? (
              <button
                type="button"
                onClick={() =>
                  navegar(
                    `/vendas?${new URLSearchParams({ mes: shift(mes, 1), ...(tipo !== "TODAS" ? { tipo } : {}), ...(busca ? { busca } : {}) })}`,
                  )
                }
                aria-label="Próximo mês"
                className="focus-ring flex size-9 items-center justify-center rounded-full text-xl text-muted"
              >
                ›
              </button>
            ) : (
              <span
                aria-disabled="true"
                className="flex size-9 items-center justify-center rounded-full text-xl text-muted opacity-40"
              >
                ›
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setModal(true)}
            className="focus-ring flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white"
          >
            Nova venda
          </button>
        </div>
      </header>
      <section
        className={`grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 transition-opacity ${pendente ? "opacity-50" : ""}`}
      >
        {cards.map(([title, value, note]) => (
          <div key={title} className="rounded-2xl border border-card-border bg-card p-5">
            <p className="label">{title}</p>
            <p className="mt-3 text-[30px] font-semibold tabular-nums">{formatMoney(toNumber(value))}</p>
            <p className={`mt-1 text-[13px] ${title === "No fiado" ? "text-[#B45309]" : "text-muted"}`}>
              {note}
            </p>
          </div>
        ))}
      </section>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7" aria-busy={pendente}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filtrar vendas"
            className="flex flex-wrap gap-1 rounded-full bg-surface p-1"
          >
            {(
              [
                ["TODAS", "Todas"],
                ["PAGAS", "Pagas na hora"],
                ["FIADO", "No fiado"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={tipoAtivo === key}
                onClick={() => {
                  setTipoOtimista(key);
                  query({ tipo: key });
                }}
                className={`focus-ring flex h-9 items-center rounded-full border px-4 text-sm ${tipoAtivo === key ? "border-card-border bg-card font-semibold" : "border-transparent bg-transparent text-[#5A5A5A]"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="relative block w-full md:w-[280px]">
            <span className="sr-only">Buscar por cliente ou produto</span>
            <Search
              size={17}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
              defaultValue={busca}
              placeholder="Buscar por cliente ou produto"
              onChange={(event) => {
                const input = event.currentTarget;
                const old = Number(input.dataset.timer);
                if (old) window.clearTimeout(old);
                input.dataset.timer = String(window.setTimeout(() => query({ busca: input.value }), 350));
              }}
              className="focus-ring h-11 w-full rounded-full border border-black/14 bg-white pl-[42px] pr-4 text-sm outline-none"
            />
          </label>
        </div>
        {pendente ? (
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[760px]">
              <SkeletonRows
                delayed
                rows={Math.min(Math.max(resumo.vendas.length, 6), 8)}
                columns="72px 180px minmax(0,1fr) 120px 120px 44px"
              />
            </div>
          </div>
        ) : resumo.vendas.length ? (
          <>
            <div className="mt-5 hidden overflow-hidden md:block">
              <table className="w-full text-left">
                <thead className="border-b border-divider">
                  <tr className="label">
                    <th className="pb-3">Data</th>
                    <th className="pb-3">Cliente</th>
                    <th className="pb-3">Itens</th>
                    <th className="pb-3">Pagamento</th>
                    <th className="pb-3 text-right">Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {resumo.vendas.map((item) => (
                    <VendaRow key={item.id} item={item} notify={notify} />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-col divide-y divide-divider md:hidden">
              {resumo.vendas.map((item) => (
                <VendaCard key={item.id} item={item} notify={notify} />
              ))}
            </div>
            <p className="mt-5 border-t border-divider pt-4 text-xs text-muted">
              Vendas estornadas aparecem apagadas e não entram nos totais.
            </p>
          </>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <p className="text-sm text-muted">
              {tipo === "TODAS" && !busca
                ? `Nenhuma venda em ${monthLabel(mes)}.`
                : "Nenhuma venda encontrada."}
            </p>
            {tipo === "TODAS" && !busca && (
              <button
                type="button"
                onClick={() => setModal(true)}
                className="focus-ring mt-4 h-11 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                Registrar a primeira venda
              </button>
            )}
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
      {modal && (
        <NovaVendaModal
          hoje={hoje}
          onClose={() => {
            setModal(false);
            query({});
          }}
          onSuccess={(message) => {
            setModal(false);
            notify(message);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
function shift(mes: string, amount: number) {
  const [year, month] = mes.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + amount, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
function monthLabel(mes: string, withYear = false) {
  const month = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(
    new Date(`${mes}-01T12:00:00Z`),
  );
  return withYear ? `${month} ${mes.slice(0, 4)}` : month;
}
function itemText(item: VendasResumo["vendas"][number]) {
  return item.itens.map((value) => `${value.quantidade}x ${value.nomeProduto}`).join(", ");
}
function VendaRow({
  item,
  notify,
}: {
  item: VendasResumo["vendas"][number];
  notify: (message: string) => void;
}) {
  const text = itemText(item);
  return (
    <tr className={`border-b border-divider last:border-0 text-sm ${item.estornada ? "opacity-[.55]" : ""}`}>
      <td className="py-4">
        {item.data.slice(8, 10)}/{item.data.slice(5, 7)}
      </td>
      <td>
        {item.balcao || !item.clienteId ? (
          <span className="text-muted">Balcão</span>
        ) : (
          <Link href={`/clientes/${item.clienteId}`} className="focus-ring font-semibold">
            {item.clienteNome}
          </Link>
        )}
      </td>
      <td className="max-w-[270px] truncate" title={text}>
        {text}
        {item.estornada && " · estornada"}
      </td>
      <td>
        <Pagamento forma={item.formaPagamento} />
      </td>
      <td className="text-right font-semibold tabular-nums">{formatMoney(toNumber(item.valor))}</td>
      <td>
        <Acao item={item} notify={notify} />
      </td>
    </tr>
  );
}
function VendaCard({
  item,
  notify,
}: {
  item: VendasResumo["vendas"][number];
  notify: (message: string) => void;
}) {
  const text = itemText(item);
  return (
    <div className={`py-4 ${item.estornada ? "opacity-[.55]" : ""}`}>
      <div className="flex justify-between gap-3">
        <span className="text-xs text-muted">
          {item.data.slice(8, 10)}/{item.data.slice(5, 7)} · {item.balcao ? "Balcão" : item.clienteNome}
        </span>
        <strong className="tabular-nums">{formatMoney(toNumber(item.valor))}</strong>
      </div>
      <p className="mt-2 truncate text-sm" title={text}>
        {text}
        {item.estornada && " · estornada"}
      </p>
      <div className="mt-2 flex items-center justify-between">
        <Pagamento forma={item.formaPagamento} />
        <Acao item={item} notify={notify} />
      </div>
    </div>
  );
}
function Pagamento({ forma }: { forma: string | null }) {
  const fiado = !forma || forma === "FIADO";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${fiado ? "bg-accent-light text-accent" : "bg-[#15803D]/[.09] text-[#15803D]"}`}
    >
      {fiado ? "Fiado" : labels[forma] || forma}
    </span>
  );
}
function Acao({ item, notify }: { item: VendasResumo["vendas"][number]; notify: (message: string) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  if (item.estornada) return null;
  const paga = item.formaPagamento && item.formaPagamento !== "FIADO";
  const confirmar = () => {
    setError("");
    setPending(true);
    estornarLancamento(item.id, item.clienteId ?? undefined).then((result) => {
      setPending(false);
      if (!result.ok) return setError(result.message);
      setOpen(false);
      notify("Venda estornada");
      router.refresh();
    });
  };
  return (
    <>
      <button
        type="button"
        aria-label={`Estornar venda de ${item.data.slice(8, 10)}/${item.data.slice(5, 7)}`}
        onClick={() => setOpen(true)}
        className="focus-ring flex size-11 items-center justify-center rounded-full text-muted hover:bg-black/[.04]"
      >
        <Undo2 size={17} />
      </button>
      {open && (
        <ModalShell title="Estornar venda" onClose={() => !pending && setOpen(false)}>
          <p className="text-sm leading-6 text-muted">
            Estornar esta venda? Os produtos voltam para o estoque
            {paga ? " e o pagamento também é estornado." : " e o valor sai do saldo do cliente."}
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={pending}
              onClick={() => setOpen(false)}
              className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={confirmar}
              className="focus-ring h-11 rounded-full bg-[#B45309] px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {pending ? "Estornando…" : "Estornar venda"}
            </button>
          </div>
        </ModalShell>
      )}
    </>
  );
}
