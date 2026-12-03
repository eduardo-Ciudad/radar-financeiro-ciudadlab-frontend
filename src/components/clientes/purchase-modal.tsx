"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { registrarCompra } from "@/app/(app)/clientes/actions";
import { montarDescricaoCompra } from "@/lib/clientes";
import { formatMoney, toNumber } from "@/lib/money";
import type { ClienteResumo } from "@/types/financeiro";
import { ItensVenda, type VendaItemForm } from "@/components/shared/itens-venda";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
export function PurchaseModal({
  cliente,
  hoje,
  onClose,
  onSuccess,
}: {
  cliente: ClienteResumo;
  hoje: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [items, setItems] = useState<VendaItemForm[]>([]);
  const [data, setData] = useState(hoje);
  const [observacao, setObservacao] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const total = items.reduce((sum, item) => sum + item.quantidade * item.preco, 0);
  const estoqueExcedido = items.some((item) => item.quantidade > toNumber(item.quantidadeAtual));
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!items.length || estoqueExcedido || total <= 0) return;
    setError("");
    startTransition(async () => {
      const result = await registrarCompra(cliente.id, {
        itens: items.map((item) => ({
          produtoId: item.id,
          quantidade: item.quantidade,
          precoUnitario: item.preco,
        })),
        dataCompetencia: data,
        descricao: montarDescricaoCompra(items, observacao),
      });
      if (!result.ok) return setError(result.message);
      onClose();
      onSuccess("Compra lançada no fiado");
    });
  }
  return (
    <ModalShell title="Nova compra no fiado" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ItensVenda items={items} onChange={setItems} />
        <div className="rounded-xl bg-accent-light px-4 py-3">
          <div className="flex justify-between text-sm font-semibold">
            <span>Total no fiado</span>
            <span className="tabular-nums">{formatMoney(total)}</span>
          </div>
          <p className="mt-1 text-sm text-muted">
            {cliente.nome} passa a dever {formatMoney(toNumber(cliente.saldo) + total)}.
          </p>
        </div>
        <p className="text-sm text-muted">
          Venda paga na hora? Use{" "}
          <Link href="/vendas?nova=1" className="font-semibold text-accent">
            Nova venda
          </Link>
          .
        </p>
        <label className="block text-sm font-semibold">
          Data
          <input
            type="date"
            max={hoje}
            value={data}
            onChange={(event) => setData(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Observação
          <textarea
            maxLength={500}
            value={observacao}
            onChange={(event) => setObservacao(event.target.value)}
            className={`${fieldClass} h-20 py-3`}
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <button
            disabled={pending || !items.length || estoqueExcedido || total <= 0}
            className={buttonPrimary}
          >
            {pending ? "Lançando…" : `Lançar ${formatMoney(total)} no fiado`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
