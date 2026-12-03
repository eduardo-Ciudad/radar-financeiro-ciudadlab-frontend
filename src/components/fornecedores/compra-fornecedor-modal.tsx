"use client";

import { useEffect, useState, useTransition } from "react";
import { buscarFornecedoresAtivos, registrarCompraFornecedor } from "@/app/(app)/fornecedores/actions";
import { ItensVenda, type VendaItemForm } from "@/components/shared/itens-venda";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { formatMoney, toNumber } from "@/lib/money";
import { Skeleton } from "@/components/skeleton";
import type { FornecedorDetalhe, FornecedorResumo } from "@/types/financeiro";

type Supplier = FornecedorResumo | FornecedorDetalhe;
const formas = [
  ["PIX", "PIX"],
  ["DINHEIRO", "Dinheiro"],
  ["BOLETO", "Boleto"],
  ["CARTAO", "Cartão"],
  ["OUTRO", "Outro"],
] as const;

export function CompraFornecedorModal({
  fornecedor: fixedSupplier,
  hoje,
  onClose,
  onSuccess,
}: {
  fornecedor?: Supplier;
  hoje: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [fornecedorId, setFornecedorId] = useState(fixedSupplier?.id.toString() ?? "");
  const [search, setSearch] = useState("");
  const [fornecedores, setFornecedores] = useState<FornecedorResumo[]>([]);
  const [termoBuscado, setTermoBuscado] = useState("");
  const fornecedor = fixedSupplier ?? fornecedores.find((item) => item.id.toString() === fornecedorId);
  const [items, setItems] = useState<VendaItemForm[]>([]);
  const [forma, setForma] = useState<"FIADO" | (typeof formas)[number][0]>("FIADO");
  const [atualizarCusto, setAtualizarCusto] = useState(true);
  const [data, setData] = useState(hoje);
  const [observacao, setObservacao] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const total = items.reduce((sum, item) => sum + item.quantidade * item.preco, 0);
  const estoqueExcedido = items.some((item) => item.quantidade <= 0 || item.preco <= 0);
  useEffect(() => {
    if (!search.trim()) return;
    const timer = window.setTimeout(
      () =>
        buscarFornecedoresAtivos(search).then((result) => {
          setFornecedores(result.ok ? result.data : []);
          setTermoBuscado(search);
        }),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [search]);
  const buscando = search.trim() !== "" && termoBuscado !== search;
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!fornecedor || !items.length || estoqueExcedido || total <= 0 || (forma !== "FIADO" && !forma))
      return;
    setError("");
    startTransition(async () => {
      const result = await registrarCompraFornecedor(fornecedor.id, {
        itens: items.map((item) => ({
          produtoId: item.id,
          quantidade: item.quantidade,
          custoUnitario: item.preco,
        })),
        dataCompetencia: data,
        descricao: observacao.trim() || undefined,
        formaPagamento: forma,
        atualizarCusto,
      });
      if (!result.ok) return setError(result.message);
      onClose();
      onSuccess("Compra registrada");
    });
  }
  return (
    <ModalShell
      title="Registrar compra"
      subtitle="Os itens entram no estoque e o valor vai para o que você deve"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {fixedSupplier ? (
          <div className="rounded-xl border border-card-border bg-[#FAF8F4] px-4 py-3 text-sm">
            <div className="flex justify-between gap-3">
              <strong>{fixedSupplier.nome}</strong>
              {toNumber(fixedSupplier.saldo) > 0 && (
                <span className="text-[#B45309]">deve {formatMoney(toNumber(fixedSupplier.saldo))}</span>
              )}
            </div>
          </div>
        ) : (
          <div className="relative">
            <label className="block text-sm font-semibold">
              Fornecedor
              <input
                role="combobox"
                aria-controls="fornecedores-list"
                aria-expanded={Boolean(search && !fornecedor)}
                value={fornecedor?.nome ?? search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setFornecedorId("");
                }}
                placeholder="Buscar fornecedor ativo"
                className={fieldClass}
              />
            </label>
            {search && !fornecedor && (
              <div
                id="fornecedores-list"
                className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-card-border bg-white"
              >
                {buscando ? (
                  <div className="space-y-3 p-4">
                    {[0, 1, 2].map((item) => (
                      <Skeleton key={item} className="h-8 w-full rounded-lg" />
                    ))}
                  </div>
                ) : (
                  fornecedores.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setFornecedorId(item.id.toString());
                        setSearch("");
                      }}
                      className="focus-ring flex min-h-12 w-full items-center justify-between border-b border-divider px-4 text-left text-sm last:border-0"
                    >
                      <strong>{item.nome}</strong>
                      <span className="text-muted">
                        {item.situacao === "DEVEDOR" ? formatMoney(toNumber(item.saldo)) : "Em dia"}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
        <ItensVenda items={items} onChange={setItems} modo="compra" />
        <label className="flex items-start gap-3 rounded-xl bg-[#FAF8F4] px-4 py-3 text-sm">
          <input
            type="checkbox"
            checked={atualizarCusto}
            onChange={(event) => setAtualizarCusto(event.target.checked)}
            className="mt-1 size-4 accent-[#2563EB]"
          />
          <span>
            <strong className="block">Atualizar o preço de custo dos produtos com estes valores</strong>
            <span className="text-muted">Mantém a margem e o valor do estoque certos.</span>
          </span>
        </label>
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
        <div>
          <span className="block text-sm font-semibold">Como vai pagar</span>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={forma === "FIADO"}
              onClick={() => setForma("FIADO")}
              className={`focus-ring min-h-11 rounded-full border px-4 text-sm font-semibold ${forma === "FIADO" ? "border-accent bg-accent-light text-accent" : "border-black/14 text-muted"}`}
            >
              Fica devendo
            </button>
            <button
              type="button"
              aria-pressed={forma !== "FIADO"}
              onClick={() => setForma("PIX")}
              className={`focus-ring min-h-11 rounded-full border px-4 text-sm font-semibold ${forma !== "FIADO" ? "border-accent bg-accent-light text-accent" : "border-black/14 text-muted"}`}
            >
              Paguei agora
            </button>
          </div>
          {forma !== "FIADO" && (
            <div className="mt-2 flex flex-wrap gap-2">
              {formas.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={forma === value}
                  onClick={() => setForma(value)}
                  className={`focus-ring min-h-11 rounded-full border px-4 text-sm font-semibold ${forma === value ? "border-accent bg-accent-light text-accent" : "border-black/14 text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div
          className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
            forma === "FIADO" ? "bg-[#B45309]/[0.07]" : "bg-[#FAF8F4]"
          }`}
        >
          <span>
            {items.reduce((sum, item) => sum + item.quantidade, 0)} itens entram no estoque ·{" "}
            {forma === "FIADO"
              ? `você passa a dever ${formatMoney(toNumber(fornecedor?.saldo) + total)}`
              : `pago na hora com ${formas.find(([value]) => value === forma)?.[1]}`}
          </span>
          <strong className="tabular-nums">{formatMoney(total)}</strong>
        </div>
        <label className="block text-sm font-semibold">
          Observação
          <textarea
            maxLength={255}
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
            disabled={pending || !fornecedor || !items.length || estoqueExcedido || total <= 0}
            className={buttonPrimary}
          >
            {pending ? "Registrando…" : `Registrar compra de ${formatMoney(total)}`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
