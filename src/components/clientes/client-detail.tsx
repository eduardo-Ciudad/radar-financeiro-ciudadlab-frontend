"use client";

import Link from "next/link";
import { Mail, Phone, Undo2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { estornarLancamento, inativarCliente } from "@/app/(app)/clientes/actions";
import { frasePagamento, rotuloLancamento } from "@/lib/clientes";
import { formatFullDate } from "@/lib/format";
import { formatMoney, toNumber } from "@/lib/money";
import type {
  Cliente,
  ClienteResumo,
  ExtratoLancamento,
  PageResponse,
  ResumoCliente,
} from "@/types/financeiro";
import { ClientFormModal } from "@/components/clientes/client-form-modal";
import { ModalShell, buttonPrimary } from "@/components/clientes/modal-shell";
import { PaymentModal } from "@/components/clientes/payment-modal";
import { PurchaseModal } from "@/components/clientes/purchase-modal";
import { SkeletonRows } from "@/components/skeleton";
import { useNavegacao } from "@/lib/use-navegacao";

type Props = {
  cliente: Cliente;
  resumo: ResumoCliente;
  extrato: PageResponse<ExtratoLancamento>;
  hoje: string;
  pagina: number;
};
function chip(item: ExtratoLancamento) {
  const color =
    item.categoria === "COMPRA"
      ? "bg-accent-light text-[#1D4ED8]"
      : item.categoria === "PAGAMENTO"
        ? "bg-[#15803D]/[0.09] text-[#15803D]"
        : item.categoria === "ESTORNO"
          ? "bg-[#B45309]/[0.1] text-[#B45309]"
          : "bg-black/[0.06] text-[#4A4A4A]";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>
      {rotuloLancamento(item.categoria, item.formaPagamento)}
    </span>
  );
}
function monthKey(date: string) {
  return date.slice(0, 7);
}
function monthLabel(key: string) {
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${key}-01T12:00:00Z`),
  );
}
export function ClientDetail({ cliente, resumo, extrato, hoje, pagina }: Props) {
  const router = useRouter();
  const { navegar, pendente: carregandoExtrato } = useNavegacao();
  const [modal, setModal] = useState<"edit" | "payment" | "purchase" | "deactivate" | null>(null);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();
  const [deactivating, startDeactivating] = useTransition();
  const clienteResumo: ClienteResumo = {
    id: cliente.id,
    nome: cliente.nome,
    telefone: cliente.telefone,
    ativo: cliente.ativo,
    saldo: resumo.saldo,
    situacao: resumo.situacao,
    ultimaData: null,
    ultimaCategoria: null,
    ultimaForma: null,
  };
  const showToast = (message: string) => {
    setModal(null);
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };
  function openDeactivate() {
    setMenu(false);
    setModal("deactivate");
  }
  function deactivate() {
    setError("");
    startDeactivating(async () => {
      const result = await inativarCliente(cliente.id);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      showToast("Cliente inativado");
      router.refresh();
    });
  }
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">
            <Link href="/clientes" className="hover:text-primary">
              Financeiro / Clientes
            </Link>{" "}
            / {cliente.nome}
          </p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            {cliente.nome}
          </h1>
          <div className="mt-2 flex flex-wrap gap-4 text-[13px] text-muted">
            {cliente.telefone && (
              <span className="flex items-center gap-1.5">
                <Phone size={14} />
                {cliente.telefone}
              </span>
            )}
            {cliente.email && (
              <span className="flex items-center gap-1.5">
                <Mail size={14} />
                {cliente.email}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <button
              type="button"
              aria-label="Mais ações"
              onClick={() => setMenu((value) => !value)}
              className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14 bg-white text-xl"
            >
              ⋯
            </button>
            {menu && (
              <div className="absolute right-0 z-10 mt-2 w-44 rounded-xl border border-card-border bg-white p-1">
                <button
                  type="button"
                  onClick={openDeactivate}
                  className="focus-ring flex min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-[#92400E] hover:bg-[#B45309]/[0.06]"
                >
                  Inativar cliente
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setModal("purchase")}
            className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold"
          >
            Nova compra
          </button>
          <button type="button" onClick={() => setModal("payment")} className={buttonPrimary}>
            Registrar pagamento
          </button>
        </div>
      </header>
      {error && modal !== "deactivate" && (
        <p role="alert" className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
          {error}
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="label">
                {resumo.situacao === "DEVEDOR"
                  ? "Saldo devedor"
                  : resumo.situacao === "CREDOR"
                    ? "Crédito do cliente"
                    : "Saldo"}
              </span>
              <div className="mt-3 flex items-center gap-3">
                <strong className="tabular-nums text-[52px] leading-none font-semibold tracking-tight">
                  {formatMoney(Math.abs(toNumber(resumo.saldo)))}
                </strong>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${resumo.situacao === "DEVEDOR" ? "bg-[#B45309]/[0.1] text-[#92400E]" : resumo.situacao === "CREDOR" ? "bg-accent-light text-accent" : "bg-[#15803D]/[0.09] text-[#15803D]"}`}
                >
                  {resumo.situacao === "DEVEDOR"
                    ? "Devendo"
                    : resumo.situacao === "CREDOR"
                      ? "Crédito"
                      : "Em dia"}
                </span>
              </div>
              <p className="mt-3 text-sm text-muted">{frasePagamento(resumo, hoje)}</p>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-divider pt-5">
            <Metric label="Comprou no total" value={resumo.comprouTotal} />
            <Metric label="Pagou no total" value={resumo.pagouTotal} />
            <Metric label="Estornado" value={resumo.estornadoTotal} />
          </div>
        </section>
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[30px] leading-tight font-semibold">Dados</h2>
            <button
              type="button"
              onClick={() => setModal("edit")}
              className="focus-ring min-h-11 rounded-full border border-black/14 px-4 text-sm font-semibold"
            >
              Editar
            </button>
          </div>
          <div className="mt-5 space-y-4 text-sm">
            <Data label="Telefone" value={cliente.telefone} />
            <Data label="E-mail" value={cliente.email} />
            <Data label="CPF/CNPJ" value={cliente.documento} />
            <Data label="Cliente desde" value={cliente.criadoEm ? formatFullDate(cliente.criadoEm) : null} />
            <Data label="Observação" value={cliente.observacao} />
          </div>
        </section>
      </div>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <h2 className="font-heading text-[30px] leading-tight font-semibold">Extrato</h2>
        <p className="mt-1 text-sm text-muted">
          Do mais recente para o mais antigo · o saldo mostra quanto devia depois de cada lançamento
        </p>
        <div className="mt-5 hidden md:block">
          <div className="grid grid-cols-[72px_150px_minmax(0,1fr)_120px_120px_52px] gap-4 border-b border-divider pb-3 label">
            <span>Data</span>
            <span>Tipo</span>
            <span>Descrição</span>
            <span className="text-right">Valor</span>
            <span className="text-right">Saldo</span>
            <span />
          </div>
          <div>
            {carregandoExtrato ? (
              <SkeletonRows delayed rows={6} columns="72px 150px minmax(0,1fr) 120px 120px 52px" />
            ) : (
              renderRows(extrato.content, (item) => (
                <button
                  type="button"
                  aria-label={`Estornar lançamento de ${item.dataCompetencia.slice(8, 10)}/${item.dataCompetencia.slice(5, 7)}`}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Estornar este lançamento? O valor sai do saldo e a ação não pode ser desfeita.",
                      )
                    )
                      startTransition(async () => {
                        const result = await estornarLancamento(item.id, cliente.id);
                        if (!result.ok) setError(result.message);
                        else router.refresh();
                      });
                  }}
                  className="focus-ring flex size-11 items-center justify-center rounded-full text-muted hover:bg-black/[0.04]"
                >
                  <Undo2 size={17} />
                </button>
              ))
            )}
          </div>
        </div>
        <div className="mt-5 divide-y divide-divider md:hidden">
          {carregandoExtrato ? (
            <div className="space-y-4 py-4">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="space-y-2 border-b border-divider pb-4">
                  <SkeletonRows delayed rows={1} columns="72px 150px minmax(0,1fr) 120px 120px 52px" />
                </div>
              ))}
            </div>
          ) : (
            renderMobileRows(extrato.content, (item) => (
              <MobileEntry
                item={item}
                onUndo={() => {
                  if (
                    window.confirm(
                      "Estornar este lançamento? O valor sai do saldo e a ação não pode ser desfeita.",
                    )
                  )
                    startTransition(async () => {
                      const result = await estornarLancamento(item.id, cliente.id);
                      if (!result.ok) setError(result.message);
                      else router.refresh();
                    });
                }}
              />
            ))
          )}
        </div>
        <div className="mt-5 flex justify-between gap-3 border-t border-divider pt-4 text-sm font-semibold">
          {pagina > 1 && (
            <Link
              href={`/clientes/${cliente.id}?pagina=${pagina - 1}`}
              onClick={(event) => {
                event.preventDefault();
                navegar(`/clientes/${cliente.id}?pagina=${pagina - 1}`);
              }}
              className="focus-ring min-h-11 rounded-full border border-black/14 px-4 py-3"
            >
              Mais recentes
            </Link>
          )}
          {pagina < extrato.totalPages && (
            <Link
              href={`/clientes/${cliente.id}?pagina=${pagina + 1}`}
              onClick={(event) => {
                event.preventDefault();
                navegar(`/clientes/${cliente.id}?pagina=${pagina + 1}`);
              }}
              className="focus-ring ml-auto min-h-11 rounded-full border border-black/14 px-4 py-3"
            >
              Ver lançamentos anteriores
            </Link>
          )}
        </div>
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
      {modal === "edit" && (
        <ClientFormModal cliente={cliente} onClose={() => setModal(null)} onSuccess={showToast} />
      )}
      {modal === "payment" && (
        <PaymentModal
          cliente={clienteResumo}
          devedores={[clienteResumo]}
          hoje={hoje}
          onClose={() => setModal(null)}
          onSuccess={showToast}
        />
      )}
      {modal === "purchase" && (
        <PurchaseModal
          cliente={clienteResumo}
          hoje={hoje}
          onClose={() => setModal(null)}
          onSuccess={showToast}
        />
      )}
      {modal === "deactivate" && (
        <ModalShell title="Inativar cliente" onClose={() => setModal(null)}>
          <p className="text-sm leading-6 text-muted">
            Inativar este cliente? Ele deixará de aparecer entre os clientes ativos.
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={deactivating}
              onClick={deactivate}
              className="focus-ring h-11 rounded-full bg-[#B45309] px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {deactivating ? "Inativando…" : "Inativar cliente"}
            </button>
          </div>
        </ModalShell>
      )}
    </>
  );
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="block text-xs text-muted">{label}</span>
      <strong className="mt-1 block tabular-nums text-sm">{formatMoney(toNumber(value))}</strong>
    </div>
  );
}
function Data({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <span className="block text-xs text-muted">{label}</span>
      <span className="mt-1 block break-words font-medium">{value || "—"}</span>
    </div>
  );
}
function renderRows(items: ExtratoLancamento[], action: (item: ExtratoLancamento) => React.ReactNode) {
  let current = "";
  return items.map((item) => {
    const month = monthKey(item.dataCompetencia);
    const separator = month !== current;
    current = month;
    return (
      <div key={item.id}>
        {separator && (
          <div className="border-b border-divider bg-surface px-2 py-3 label">{monthLabel(month)}</div>
        )}
        <div
          className={`grid min-h-[68px] grid-cols-[72px_150px_minmax(0,1fr)_120px_120px_52px] items-center gap-4 border-b border-divider text-sm ${item.estornado ? "opacity-55" : ""}`}
        >
          <span>
            {item.dataCompetencia.slice(8, 10)}/{item.dataCompetencia.slice(5, 7)}
          </span>
          <span>{chip(item)}</span>
          <span className="truncate">
            {item.descricao || "—"}
            {item.estornado && <span className="text-muted"> · estornada</span>}
          </span>
          <span className="text-right tabular-nums font-semibold">
            {item.natureza === "DEBITO" ? "+" : "−"} {formatMoney(toNumber(item.valor))}
          </span>
          <span className="text-right tabular-nums text-[#5A5A5A]">
            {formatMoney(toNumber(item.saldoAcumulado))}
          </span>
          <span className="flex justify-end">
            {!item.estornado && item.categoria !== "ESTORNO" && action(item)}
          </span>
        </div>
      </div>
    );
  });
}
function renderMobileRows(items: ExtratoLancamento[], render: (item: ExtratoLancamento) => React.ReactNode) {
  let current = "";
  return items.map((item) => {
    const month = monthKey(item.dataCompetencia);
    const separator = month !== current;
    current = month;
    return (
      <div key={item.id}>
        {separator && (
          <div className="border-b border-divider bg-surface px-2 py-3 label">{monthLabel(month)}</div>
        )}
        {render(item)}
      </div>
    );
  });
}
function MobileEntry({ item, onUndo }: { item: ExtratoLancamento; onUndo: () => void }) {
  return (
    <div className={`py-4 ${item.estornado ? "opacity-55" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="block text-xs text-muted">
            {item.dataCompetencia.slice(8, 10)}/{item.dataCompetencia.slice(5, 7)}
          </span>
          <span className="mt-1 block">{chip(item)}</span>
        </div>
        {!item.estornado && item.categoria !== "ESTORNO" && (
          <button
            type="button"
            aria-label="Estornar lançamento"
            onClick={onUndo}
            className="focus-ring flex size-11 items-center justify-center rounded-full text-muted"
          >
            <Undo2 size={17} />
          </button>
        )}
      </div>
      <p className="mt-3 text-sm">
        {item.descricao || "—"}
        {item.estornado && <span className="text-muted"> · estornada</span>}
      </p>
      <div className="mt-2 flex justify-between text-sm">
        <span className="tabular-nums font-semibold">
          {item.natureza === "DEBITO" ? "+" : "−"} {formatMoney(toNumber(item.valor))}
        </span>
        <span className="tabular-nums text-[#5A5A5A]">
          Saldo {formatMoney(toNumber(item.saldoAcumulado))}
        </span>
      </div>
    </div>
  );
}
