"use client";

import { useState, useTransition } from "react";
import { carregarMovimentacoes } from "@/app/(app)/produtos/actions";
import { formatQuantidade, rotuloMovimentacao } from "@/lib/produtos";
import { toNumber } from "@/lib/money";
import type { MovimentacaoEstoque, PageResponse } from "@/types/financeiro";
import { SkeletonRows } from "@/components/skeleton";

export function MovimentacoesProduto({
  produtoId,
  initial,
}: {
  produtoId: number;
  initial: PageResponse<MovimentacaoEstoque>;
}) {
  const [rows, setRows] = useState(initial.content);
  const [page, setPage] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [pending, startTransition] = useTransition();
  const more = () =>
    startTransition(async () => {
      setLoadError("");
      const result = await carregarMovimentacoes(produtoId, page + 1);
      if (!result.ok) return setLoadError(result.message);
      setRows((current) => [...current, ...result.data.content]);
      setPage(page + 1);
    });
  return (
    <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
      <div>
        <h2 className="font-heading text-3xl font-semibold">Movimentações</h2>
        <p className="mt-1 text-sm text-muted">
          Toda entrada e saída deste produto · o saldo mostra quanto ficou depois de cada uma
        </p>
      </div>
      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[64px_170px_minmax(0,1fr)_90px_90px] gap-4 bg-[#FAF8F4] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.1em] text-muted">
            <span>Data</span>
            <span>Tipo</span>
            <span>Origem</span>
            <span className="text-right">Quantidade</span>
            <span className="text-right">Saldo</span>
          </div>
          {rows.map((item) => (
            <Movement key={item.id} item={item} />
          ))}
          {pending && <SkeletonRows delayed rows={3} columns="64px 170px minmax(0,1fr) 90px 90px" />}
        </div>
      </div>
      {loadError && (
        <p role="alert" className="mt-4 text-sm text-[#92400E]">
          {loadError}
        </p>
      )}
      {page + 1 < initial.totalPages && (
        <div className="mt-5 text-center">
          <button
            type="button"
            disabled={pending}
            onClick={more}
            className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
          >
            {pending ? "Carregando…" : "Ver movimentações anteriores"}
          </button>
        </div>
      )}
    </section>
  );
}

function Movement({ item }: { item: MovimentacaoEstoque }) {
  const label = rotuloMovimentacao(item.tipo, item.origem);
  const tone =
    label.tom === "green"
      ? "bg-[#15803D]/[.09] text-[#15803D]"
      : label.tom === "amber"
        ? "bg-[#B45309]/[.1] text-[#92400E]"
        : label.tom === "blue"
          ? "bg-accent-light text-accent"
          : "bg-black/[.06] text-muted";
  const quantity = toNumber(item.quantidade);
  return (
    <div className="grid grid-cols-[64px_170px_minmax(0,1fr)_90px_90px] items-center gap-4 border-t border-divider px-4 py-4 text-sm">
      <span className="text-muted">
        {item.data.slice(8, 10)}/{item.data.slice(5, 7)}
      </span>
      <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label.texto}</span>
      <span className="truncate" title={item.descricaoOrigem || "—"}>
        {item.descricaoOrigem || "—"}
      </span>
      <span
        className={`text-right tabular-nums font-semibold ${quantity >= 0 ? "text-[#15803D]" : "text-[#B45309]"}`}
      >
        {quantity >= 0 ? "+" : ""}
        {formatQuantidade(item.quantidade)}
      </span>
      <span className="text-right tabular-nums">{formatQuantidade(item.saldoDepois)}</span>
    </div>
  );
}
