"use client";

import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { inativarProduto, reativarProduto } from "@/app/(app)/produtos/actions";
import { ModalShell, buttonPrimary } from "@/components/clientes/modal-shell";
import { AjusteEstoqueModal } from "@/components/produtos/ajuste-estoque-modal";
import { ProdutoFormModal } from "@/components/produtos/produto-form-modal";
import { MovimentacoesProduto } from "@/components/produtos/movimentacoes-produto";
import { formatCobertura, formatMargem, formatQuantidade } from "@/lib/produtos";
import { formatMoney, toNumber } from "@/lib/money";
import type { MovimentacaoEstoque, PageResponse, ProdutoDetalhe } from "@/types/financeiro";

export function ProdutoDetail({
  produto,
  movimentacoes: initial,
}: {
  produto: ProdutoDetalhe;
  movimentacoes: PageResponse<MovimentacaoEstoque>;
}) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [modal, setModal] = useState<"edit" | "adjust" | "confirm" | null>(null);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const notify = (message: string) => {
    setModal(null);
    setToast(message);
    router.refresh();
    window.setTimeout(() => setToast(""), 3200);
  };
  const reactivate = () =>
    startTransition(async () => {
      const result = await reativarProduto(produto.id);
      if (!result.ok) return setError(result.message);
      notify("Produto reativado");
    });
  const deactivate = () =>
    startTransition(async () => {
      const result = await inativarProduto(produto.id);
      if (!result.ok) return setError(result.message);
      notify("Produto inativado");
    });
  const vendidos = toNumber(produto.vendidosUltimos30Dias);
  const cobertura = formatCobertura(produto.diasDeEstoque);
  const situacao =
    produto.situacao === "SEM_ESTOQUE" ? "Sem estoque" : produto.situacao === "BAIXO" ? "Baixo" : null;
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">
            <Link href="/produtos" className="focus-ring">
              Financeiro / Produtos e estoque
            </Link>{" "}
            / {produto.nome}
          </p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            {produto.nome}
          </h1>
          {produto.descricao && <p className="mt-2 text-[13px] text-muted">{produto.descricao}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="Mais ações"
              onClick={() => setMenu((value) => !value)}
              className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14 bg-white"
            >
              <MoreHorizontal size={19} />
            </button>
            {menu && (
              <div className="absolute right-0 z-10 mt-2 w-48 rounded-xl border border-card-border bg-white p-1">
                {produto.ativo ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      setModal("confirm");
                      setError("");
                    }}
                    className="focus-ring min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-[#92400E]"
                  >
                    Inativar produto
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      reactivate();
                    }}
                    className="focus-ring min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-[#15803D]"
                  >
                    Reativar produto
                  </button>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setModal("edit")}
            className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold"
          >
            Editar
          </button>
          {produto.ativo && (
            <button type="button" onClick={() => setModal("adjust")} className={buttonPrimary}>
              Ajustar estoque
            </button>
          )}
        </div>
      </header>
      {(!produto.ativo || error) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B45309]/20 bg-[#B45309]/[.08] px-5 py-4 text-sm">
          <span>{error || "Produto inativo: não aparece nas vendas"}</span>
          {!produto.ativo && (
            <button type="button" onClick={reactivate} className="focus-ring font-semibold text-[#92400E]">
              Reativar
            </button>
          )}
        </div>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6">
        <section className="rounded-2xl border border-card-border bg-card p-6">
          <p className="label">Em estoque</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="font-heading text-5xl font-semibold tabular-nums">
              {formatQuantidade(produto.quantidade)}
            </span>
            <span className="text-sm text-muted">unidades</span>
            {situacao && (
              <span className="rounded-full bg-[#B45309]/[.1] px-2.5 py-1 text-xs font-semibold text-[#92400E]">
                {situacao}
              </span>
            )}
          </div>
          <p className="mt-4 text-sm text-muted">
            {produto.estoqueMinimo != null && <>Mínimo de {formatQuantidade(produto.estoqueMinimo)} · </>}
            {vendidos === 0
              ? "Sem vendas nos últimos 30 dias."
              : cobertura
                ? `${produto.estoqueMinimo == null ? "Vendeu" : "vendeu"} ${formatQuantidade(produto.vendidosUltimos30Dias)} nos últimos 30 dias, então o estoque dá para ${cobertura}.`
                : `Vendeu ${formatQuantidade(produto.vendidosUltimos30Dias)} nos últimos 30 dias.`}
          </p>
        </section>
        <section className="rounded-2xl border border-card-border bg-card p-6">
          <p className="label">Preço e margem</p>
          {produto.precoCusto == null && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#B45309]">Sem preço de custo</span>
              <button
                type="button"
                onClick={() => setModal("edit")}
                className="focus-ring text-sm font-semibold text-accent"
              >
                Cadastrar custo
              </button>
            </div>
          )}
          <div className="mt-5 grid grid-cols-2 gap-5">
            {[
              ["Custo", produto.precoCusto == null ? "—" : formatMoney(toNumber(produto.precoCusto))],
              ["Venda", formatMoney(toNumber(produto.precoVenda))],
              [
                "Lucro por unidade",
                produto.lucroPorUnidade == null ? "—" : formatMoney(toNumber(produto.lucroPorUnidade)),
              ],
              ["Margem", formatMargem(produto.margemLucro)],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[13px] text-muted">{label}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-card-border bg-card p-6">
          <p className="label">Valor parado</p>
          <div className="mt-5 space-y-4">
            {[
              [
                "A preço de custo",
                produto.valorCusto == null ? "—" : formatMoney(toNumber(produto.valorCusto)),
              ],
              [
                "A preço de venda",
                produto.valorVenda == null ? "—" : formatMoney(toNumber(produto.valorVenda)),
              ],
              [
                "Lucro potencial",
                produto.lucroPotencial == null ? "—" : formatMoney(toNumber(produto.lucroPotencial)),
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 text-sm">
                <span className="text-muted">{label}</span>
                <strong className="tabular-nums">{value}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
      <MovimentacoesProduto
        key={`${initial.totalElements}-${initial.content[0]?.id ?? 0}`}
        produtoId={produto.id}
        initial={initial}
      />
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
        <ProdutoFormModal produto={produto} onClose={() => setModal(null)} onSuccess={notify} />
      )}{" "}
      {modal === "adjust" && (
        <AjusteEstoqueModal produto={produto} onClose={() => setModal(null)} onSuccess={notify} />
      )}{" "}
      {modal === "confirm" && (
        <ModalShell title="Inativar produto" onClose={() => !pending && setModal(null)}>
          <p className="text-sm leading-6 text-muted">
            Inativar este produto? Ele deixará de aparecer nas vendas.
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#B45309]/[.1] px-4 py-3 text-sm text-[#92400E]">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={pending}
              onClick={() => setModal(null)}
              className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={deactivate}
              className="focus-ring h-11 rounded-full bg-[#B45309] px-5 text-sm font-semibold text-white"
            >
              {pending ? "Inativando…" : "Inativar produto"}
            </button>
          </div>
        </ModalShell>
      )}
    </>
  );
}
