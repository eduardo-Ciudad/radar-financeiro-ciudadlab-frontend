"use client";

import { Undo2 } from "lucide-react";
import { useState } from "react";
import { estornarLancamentoFornecedor } from "@/app/(app)/fornecedores/actions";
import { ModalShell } from "@/components/clientes/modal-shell";
import { SkeletonRows } from "@/components/skeleton";
import { rotuloLancamento } from "@/lib/fornecedores";
import { formatMoney, toNumber } from "@/lib/money";
import { useNavegacao } from "@/lib/use-navegacao";
import type { LinhaExtratoFornecedor, PageResponse, TipoExtratoFornecedor } from "@/types/financeiro";

export function ExtratoFornecedor({
  fornecedorId,
  initial,
  tipo,
  pagina,
}: {
  fornecedorId: number;
  initial: PageResponse<LinhaExtratoFornecedor>;
  tipo: TipoExtratoFornecedor;
  pagina: number;
}) {
  const { navegar, pendente } = useNavegacao();
  const [tipoOtimista, setTipoOtimista] = useState(tipo);
  const [confirmation, setConfirmation] = useState<LinhaExtratoFornecedor | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const tipoAtivo = pendente ? tipoOtimista : tipo;
  const query = (next: Record<string, string>) => {
    const params = new URLSearchParams({
      ...(tipo !== "TODOS" ? { tipo } : {}),
      pagina: String(pagina),
      ...next,
    });
    if (params.get("tipo") === "TODOS") params.delete("tipo");
    if (params.get("pagina") === "0") params.delete("pagina");
    navegar(`/fornecedores/${fornecedorId}${params.toString() ? `?${params}` : ""}`);
  };
  function confirm() {
    if (!confirmation) return;
    setError("");
    setSaving(true);
    estornarLancamentoFornecedor(confirmation.id, fornecedorId)
      .then((result) => {
        if (!result.ok) return setError(result.message);
        setConfirmation(null);
        navegar(`/fornecedores/${fornecedorId}${tipo !== "TODOS" ? `?tipo=${tipo}` : ""}`, { replace: true });
      })
      .finally(() => setSaving(false));
  }
  return (
    <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7" aria-busy={pendente}>
      <h2 className="font-heading text-3xl font-semibold">Extrato</h2>
      <p className="mt-1 text-sm text-muted">
        Compras aumentam o que você deve, pagamentos diminuem · o saldo mostra quanto ficou depois de cada um
      </p>
      <div
        className="mt-5 flex flex-wrap gap-1 rounded-full bg-surface p-1 w-fit"
        role="group"
        aria-label="Filtrar extrato"
      >
        {(
          [
            ["TODOS", "Tudo"],
            ["COMPRAS", "Compras"],
            ["PAGAMENTOS", "Pagamentos"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={tipoAtivo === key}
            onClick={() => {
              setTipoOtimista(key);
              query({ tipo: key, pagina: "0" });
            }}
            className={`focus-ring flex h-9 items-center rounded-full border px-4 text-sm ${tipoAtivo === key ? "border-card-border bg-card font-semibold" : "border-transparent text-[#5A5A5A]"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[64px_150px_minmax(0,1fr)_120px_120px_44px] gap-4 border-b border-divider bg-[#FAF8F4] px-4 py-3 label">
            <span>Data</span>
            <span>Tipo</span>
            <span>Descrição</span>
            <span className="text-right">Valor</span>
            <span className="text-right">Você devia</span>
            <span />
          </div>
          {pendente ? (
            <SkeletonRows delayed rows={6} columns="64px 150px minmax(0,1fr) 120px 120px 44px" />
          ) : (
            initial.content.map((item) => (
              <ExtratoRow key={item.id} item={item} onUndo={() => setConfirmation(item)} />
            ))
          )}
        </div>
      </div>
      {error && !confirmation && (
        <p role="alert" className="mt-4 text-sm text-[#92400E]">
          {error}
        </p>
      )}
      <div className="mt-5 flex items-center justify-between border-t border-divider pt-4 text-sm text-muted">
        <span>
          Página {pagina + 1} de {Math.max(initial.totalPages, 1)}
        </span>
        <span className="flex gap-2">
          {pagina > 0 && (
            <button
              type="button"
              aria-label="Página anterior"
              onClick={() => query({ pagina: String(pagina - 1) })}
              className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
            >
              ‹
            </button>
          )}
          {pagina + 1 < initial.totalPages && (
            <button
              type="button"
              aria-label="Página seguinte"
              onClick={() => query({ pagina: String(pagina + 1) })}
              className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
            >
              ›
            </button>
          )}
        </span>
      </div>
      {confirmation && (
        <ModalShell title="Estornar lançamento" onClose={() => !saving && setConfirmation(null)}>
          <p className="text-sm leading-6 text-muted">
            {confirmation.categoria === "COMPRA"
              ? "Os itens voltam a sair do estoque e o valor sai do que você deve. Se foi paga na hora, o pagamento também é estornado."
              : "O valor volta para o que você deve."}
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmation(null)}
              className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={confirm}
              className="focus-ring h-11 rounded-full bg-[#B45309] px-5 text-sm font-semibold text-white"
            >
              {saving ? "Estornando…" : "Estornar lançamento"}
            </button>
          </div>
        </ModalShell>
      )}
    </section>
  );
}

function ExtratoRow({ item, onUndo }: { item: LinhaExtratoFornecedor; onUndo: () => void }) {
  const label = rotuloLancamento(item);
  const tone =
    label.tom === "blue"
      ? "bg-accent-light text-accent"
      : label.tom === "green"
        ? "bg-[#15803D]/[0.09] text-[#15803D]"
        : "bg-[#B45309]/[0.1] text-[#92400E]";
  const value = toNumber(item.valor);
  const isCredit =
    item.categoria === "PAGAMENTO" || (item.categoria === "ESTORNO" && item.categoriaOriginal === "COMPRA");
  return (
    <div
      className={`grid min-h-[68px] grid-cols-[64px_150px_minmax(0,1fr)_120px_120px_44px] items-center gap-4 border-t border-divider px-4 text-sm ${item.estornado ? "opacity-55" : ""}`}
    >
      <span>
        {item.dataCompetencia.slice(8, 10)}/{item.dataCompetencia.slice(5, 7)}
      </span>
      <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label.texto}</span>
      <span className="truncate" title={item.descricao ?? "—"}>
        {item.descricao || "—"}
        {item.observacao && <span className="text-muted"> · {item.observacao}</span>}
        {item.estornado && <span className="text-muted"> · estornada</span>}
      </span>
      <span
        className={`text-right tabular-nums font-semibold ${isCredit ? "text-[#15803D]" : "text-[#B45309]"}`}
      >
        {isCredit ? "−" : "+"} {formatMoney(value)}
      </span>
      <span className="text-right tabular-nums">{formatMoney(toNumber(item.saldoAcumulado))}</span>
      <span className="flex justify-end">
        {!item.estornado && item.categoria !== "ESTORNO" && (
          <button
            type="button"
            aria-label="Estornar lançamento"
            onClick={onUndo}
            className="focus-ring flex size-11 items-center justify-center rounded-full text-muted hover:bg-black/[0.04]"
          >
            <Undo2 size={17} />
          </button>
        )}
      </span>
    </div>
  );
}
