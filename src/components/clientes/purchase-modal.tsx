"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { buscarProdutos, registrarCompra } from "@/app/(app)/clientes/actions";
import { montarDescricaoCompra } from "@/lib/clientes";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import type { ClienteResumo, Produto } from "@/types/financeiro";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";

type Item = Produto & { quantidade: number; preco: number };
type Props = {
  cliente: ClienteResumo;
  hoje: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
};
export function PurchaseModal({ cliente, hoje, onClose, onSuccess }: Props) {
  const [term, setTerm] = useState("");
  const [products, setProducts] = useState<Produto[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [data, setData] = useState(hoje);
  const [observacao, setObservacao] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    if (!term.trim()) return;
    const timeout = window.setTimeout(() => {
      buscarProdutos(term)
        .then((result) => setProducts(result.ok ? result.data.content.filter((item) => item.ativo) : []))
        .catch(() => setProducts([]));
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [term]);
  const total = items.reduce((sum, item) => sum + item.quantidade * item.preco, 0);
  const saldo = toNumber(cliente.saldo);
  const estoqueExcedido = items.some((item) => item.quantidade > toNumber(item.quantidadeAtual));
  function add(product: Produto) {
    if (items.some((item) => item.id === product.id)) return;
    setItems((current) => [...current, { ...product, quantidade: 1, preco: toNumber(product.precoVenda) }]);
    setTerm("");
    setProducts([]);
  }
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
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onClose();
      onSuccess("Compra lançada no fiado");
    });
  }
  return (
    <ModalShell title="Nova compra no fiado" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">
          Buscar produto
          <input
            value={term}
            onChange={(event) => {
              const value = event.target.value;
              setTerm(value);
              if (!value.trim()) setProducts([]);
            }}
            className={fieldClass}
            placeholder="Digite o nome do produto"
          />
        </label>
        {products.length > 0 && (
          <div className="rounded-xl border border-card-border bg-white">
            {products.map((product) => (
              <button
                type="button"
                key={product.id}
                onClick={() => add(product)}
                className="focus-ring flex min-h-14 w-full items-center justify-between border-b border-divider px-4 text-left last:border-0"
              >
                <span>
                  <span className="block text-sm font-semibold">{product.nome}</span>
                  <span className="block text-xs text-muted">
                    {toNumber(product.quantidadeAtual)} em estoque
                  </span>
                </span>
                <span className="tabular-nums text-sm font-semibold">
                  {formatMoney(toNumber(product.precoVenda))}
                </span>
              </button>
            ))}
          </div>
        )}
        {items.length > 0 && (
          <div className="divide-y divide-divider rounded-xl border border-card-border">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[minmax(0,1fr)_70px_92px_80px_44px] items-center gap-2 px-3 py-3"
              >
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{item.nome}</span>
                  <span className="block text-xs text-muted">
                    {toNumber(item.quantidadeAtual)} em estoque
                  </span>
                  {item.quantidade > toNumber(item.quantidadeAtual) && (
                    <span className="block text-xs font-semibold text-[#B45309]">
                      Só tem {toNumber(item.quantidadeAtual)} em estoque
                    </span>
                  )}
                </div>
                <input
                  aria-label={`Quantidade de ${item.nome}`}
                  type="number"
                  min="1"
                  value={item.quantidade}
                  onChange={(event) =>
                    setItems((current) =>
                      current.map((value) =>
                        value.id === item.id
                          ? { ...value, quantidade: Math.max(1, Number(event.target.value) || 1) }
                          : value,
                      ),
                    )
                  }
                  className="h-10 rounded-lg border border-black/14 px-2 text-sm"
                />
                <input
                  aria-label={`Preço de ${item.nome}`}
                  inputMode="decimal"
                  value={item.preco.toFixed(2).replace(".", ",")}
                  onChange={(event) =>
                    setItems((current) =>
                      current.map((value) =>
                        value.id === item.id
                          ? { ...value, preco: parseMoneyInput(event.target.value) }
                          : value,
                      ),
                    )
                  }
                  className="h-10 rounded-lg border border-black/14 px-2 text-sm"
                />
                <span className="text-right tabular-nums text-sm font-semibold">
                  {formatMoney(item.quantidade * item.preco)}
                </span>
                <button
                  type="button"
                  aria-label={`Remover ${item.nome}`}
                  onClick={() => setItems((current) => current.filter((value) => value.id !== item.id))}
                  className="focus-ring flex size-11 items-center justify-center rounded-full text-xl text-muted hover:bg-black/[0.04]"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="rounded-xl bg-accent-light px-4 py-3">
          <div className="flex justify-between text-sm font-semibold">
            <span>Total no fiado</span>
            <span className="tabular-nums">{formatMoney(total)}</span>
          </div>
          <p className="mt-1 text-sm text-muted">
            {cliente.nome} passa a dever {formatMoney(saldo + total)}.
          </p>
        </div>
        <p className="text-sm text-muted">
          Venda paga na hora? Use{" "}
          <Link href="/vendas" className="font-semibold text-accent">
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
