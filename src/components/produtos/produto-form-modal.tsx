"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { atualizarProduto, criarProduto } from "@/app/(app)/produtos/actions";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import { formatQuantidade } from "@/lib/produtos";
import type { ProdutoDetalhe, ProdutoInput } from "@/types/financeiro";

function formatPrice(value: number) {
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function ProdutoFormModal({
  produto,
  onClose,
  onSuccess,
}: {
  produto?: ProdutoDetalhe;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const router = useRouter();
  const [values, setValues] = useState({
    nome: produto?.nome ?? "",
    descricao: produto?.descricao ?? "",
    precoCusto: produto?.precoCusto ? formatPrice(toNumber(produto.precoCusto)) : "",
    precoVenda: produto?.precoVenda ? formatPrice(toNumber(produto.precoVenda)) : "",
    estoqueInicial: "",
    estoqueMinimo: produto?.estoqueMinimo ? formatQuantidade(produto.estoqueMinimo) : "",
  });
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const custo = parseMoneyInput(values.precoCusto);
  const venda = parseMoneyInput(values.precoVenda);
  const margin = venda > 0 && custo > 0 ? ((venda - custo) / venda) * 100 : null;
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!values.precoVenda.trim() && !values.precoCusto.trim()) return setError("Informe o preço de venda.");
    const input: ProdutoInput = {
      nome: values.nome,
      descricao: values.descricao || undefined,
      ...(values.precoVenda.trim() ? { precoVenda: venda } : {}),
      ...(values.precoCusto.trim() ? { precoCusto: custo } : {}),
      ...(values.estoqueMinimo.trim() ? { estoqueMinimo: parseMoneyInput(values.estoqueMinimo) } : {}),
      ...(!produto && values.estoqueInicial.trim()
        ? { estoqueInicial: parseMoneyInput(values.estoqueInicial) }
        : {}),
    };
    startTransition(async () => {
      const result = produto ? await atualizarProduto(produto.id, input) : await criarProduto(input);
      if (!result.ok) return setError(result.message);
      onClose();
      onSuccess(produto ? "Produto atualizado" : "Produto criado");
      if (!produto && result.id) router.push(`/produtos/${result.id}`);
      else router.refresh();
    });
  };
  const priceInput = (field: "precoCusto" | "precoVenda", label: string) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        inputMode="decimal"
        value={values[field]}
        onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
        onBlur={() =>
          setValues((current) => ({
            ...current,
            [field]: current[field].trim() ? formatPrice(parseMoneyInput(current[field])) : "",
          }))
        }
        className={fieldClass}
      />
    </label>
  );
  return (
    <ModalShell
      title={produto ? "Editar produto" : "Novo produto"}
      subtitle="Aparece na busca de vendas na hora"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">
          Nome
          <input
            required
            value={values.nome}
            onChange={(event) => setValues((current) => ({ ...current, nome: event.target.value }))}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Descrição (opcional)
          <input
            maxLength={255}
            value={values.descricao}
            onChange={(event) => setValues((current) => ({ ...current, descricao: event.target.value }))}
            className={fieldClass}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {priceInput("precoCusto", "Preço de custo")}
          {priceInput("precoVenda", "Preço de venda")}
        </div>
        {margin != null && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${venda < custo ? "bg-[#B45309]/[.1] text-[#92400E]" : "bg-[#15803D]/[.09] text-[#15803D]"}`}
          >
            {venda < custo ? (
              "Preço de venda abaixo do custo"
            ) : (
              <div className="flex justify-between gap-3">
                <span>Lucro de {formatMoney(venda - custo)} por unidade</span>
                <span>Margem {margin.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</span>
              </div>
            )}
          </div>
        )}
        <div className={produto ? "" : "grid gap-4 sm:grid-cols-2"}>
          {!produto && (
            <label className="block text-sm font-semibold">
              Estoque inicial
              <input
                inputMode="decimal"
                value={values.estoqueInicial}
                onChange={(event) =>
                  setValues((current) => ({ ...current, estoqueInicial: event.target.value }))
                }
                className={fieldClass}
              />
              {!produto && (
                <span className="mt-1 block text-xs font-normal text-muted">
                  Entra como ajuste de contagem.
                </span>
              )}
            </label>
          )}
          <label className="block text-sm font-semibold">
            Avisar quando chegar em
            <input
              inputMode="decimal"
              value={values.estoqueMinimo}
              onChange={(event) =>
                setValues((current) => ({ ...current, estoqueMinimo: event.target.value }))
              }
              className={fieldClass}
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              Estoque mínimo para repor. Em branco: avisa só quando zerar.
            </span>
          </label>
        </div>
        {!values.precoVenda.trim() && values.precoCusto.trim() && (
          <p className="text-sm text-muted">Sem preço de venda, usamos custo + 30%.</p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-[#B45309]/[.1] px-4 py-3 text-sm text-[#92400E]">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button disabled={pending} className={buttonPrimary}>
            {pending ? "Salvando…" : produto ? "Salvar alterações" : "Cadastrar produto"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
