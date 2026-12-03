"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { buscarProdutos } from "@/app/(app)/clientes/actions";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import type { Produto } from "@/types/financeiro";
import { fieldClass } from "@/components/clientes/modal-shell";
import { Skeleton } from "@/components/skeleton";

export type VendaItemForm = Produto & { quantidade: number; preco: number; precoTexto: string };

function formatPrice(value: number) {
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function ItensVenda({
  items,
  onChange,
  modo = "venda",
}: {
  items: VendaItemForm[];
  onChange: (items: VendaItemForm[]) => void;
  modo?: "venda" | "compra";
}) {
  const [term, setTerm] = useState("");
  const [products, setProducts] = useState<Produto[]>([]);
  const [termoBuscado, setTermoBuscado] = useState("");
  useEffect(() => {
    if (!term.trim()) return;
    const timer = window.setTimeout(() => {
      buscarProdutos(term).then((result) => {
        setProducts(result.ok ? result.data.content.filter((item) => item.ativo) : []);
        setTermoBuscado(term);
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [term]);
  const buscando = term.trim() !== "" && termoBuscado !== term;
  const add = (product: Produto) => {
    if (items.some((item) => item.id === product.id)) return;
    const preco = toNumber(modo === "compra" ? product.precoCusto : product.precoVenda);
    onChange([
      ...items,
      {
        ...product,
        quantidade: 1,
        preco,
        precoTexto: modo === "compra" && product.precoCusto == null ? "" : formatPrice(preco),
      },
    ]);
    setTerm("");
    setProducts([]);
  };
  return (
    <div>
      <label className="block text-sm font-semibold">
        Buscar produto
        <input
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            if (!event.target.value.trim()) setProducts([]);
          }}
          className={fieldClass}
          placeholder="Digite o nome do produto"
        />
      </label>
      {buscando ? (
        <div className="mt-2 space-y-3 rounded-xl border border-card-border bg-white p-4">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-8 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        products.length > 0 && (
          <div className="mt-2 rounded-xl border border-card-border bg-white">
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
                  {modo === "compra"
                    ? product.precoCusto == null
                      ? "Sem custo"
                      : formatMoney(toNumber(product.precoCusto))
                    : formatMoney(toNumber(product.precoVenda))}
                </span>
              </button>
            ))}
          </div>
        )
      )}
      {items.length > 0 && (
        <div className="mt-3 divide-y divide-divider rounded-xl border border-card-border">
          <div className="hidden grid-cols-[minmax(0,1fr)_70px_92px_80px_44px] gap-2 border-b border-divider px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted sm:grid">
            <span>Produto</span>
            <span>Qtd.</span>
            <span>{modo === "compra" ? "Custo un." : "Preço un."}</span>
            <span className="text-right">Total</span>
            <span />
          </div>
          {items.map((item) => {
            const estoque = toNumber(item.quantidadeAtual);
            return (
              <div
                key={item.id}
                className="grid grid-cols-[minmax(0,1fr)_70px_92px_80px_44px] items-center gap-2 px-3 py-3"
              >
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{item.nome}</span>
                  <span
                    className={`block text-xs ${modo === "compra" && estoque === 0 ? "text-[#B45309]" : "text-muted"}`}
                  >
                    {estoque} em estoque
                  </span>
                  {modo === "venda" && item.quantidade > estoque && (
                    <span className="block text-xs font-semibold text-[#B45309]">
                      Só tem {estoque} em estoque
                    </span>
                  )}
                </div>
                <label className="sr-only" htmlFor={`preco-${modo}-${item.id}`}>
                  {modo === "compra" ? "Custo un." : "Preço un."} de {item.nome}
                </label>
                <input
                  id={`preco-${modo}-${item.id}`}
                  aria-label={`Quantidade de ${item.nome}`}
                  type="number"
                  min="1"
                  value={item.quantidade}
                  onChange={(event) =>
                    onChange(
                      items.map((value) =>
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
                  value={item.precoTexto}
                  onChange={(event) =>
                    onChange(
                      items.map((value) =>
                        value.id === item.id
                          ? {
                              ...value,
                              precoTexto: event.target.value,
                              preco: parseMoneyInput(event.target.value),
                            }
                          : value,
                      ),
                    )
                  }
                  onBlur={() =>
                    onChange(
                      items.map((value) =>
                        value.id === item.id ? { ...value, precoTexto: formatPrice(value.preco) } : value,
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
                  onClick={() => onChange(items.filter((value) => value.id !== item.id))}
                  className="focus-ring flex size-11 items-center justify-center rounded-full text-muted hover:bg-black/[0.04]"
                >
                  <X size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
