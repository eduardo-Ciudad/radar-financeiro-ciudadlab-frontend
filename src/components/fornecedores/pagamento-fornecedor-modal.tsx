"use client";

import { useState, useTransition } from "react";
import { registrarPagamentoFornecedor } from "@/app/(app)/fornecedores/actions";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import type { FornecedorDetalhe, FormaPagamentoEntrada } from "@/types/financeiro";

const formas: { value: FormaPagamentoEntrada; label: string }[] = [
  { value: "PIX", label: "PIX" },
  { value: "DINHEIRO", label: "Dinheiro" },
  { value: "BOLETO", label: "Boleto" },
  { value: "CARTAO", label: "Cartão" },
  { value: "OUTRO", label: "Outro" },
];

export function PagamentoFornecedorModal({
  fornecedor,
  hoje,
  onClose,
  onSuccess,
}: {
  fornecedor: FornecedorDetalhe;
  hoje: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [valor, setValor] = useState("");
  const [forma, setForma] = useState<FormaPagamentoEntrada>("PIX");
  const [data, setData] = useState(hoje);
  const [descricao, setDescricao] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const saldo = toNumber(fornecedor.saldo);
  const valorNumber = parseMoneyInput(valor);
  const depois = saldo - valorNumber;
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (valorNumber <= 0) return;
    setError("");
    startTransition(async () => {
      const result = await registrarPagamentoFornecedor(fornecedor.id, {
        valor: valorNumber,
        dataCompetencia: data,
        formaPagamento: forma,
        descricao: descricao.trim() || undefined,
      });
      if (!result.ok) return setError(result.message);
      onClose();
      onSuccess("Pagamento registrado");
    });
  }
  return (
    <ModalShell title="Registrar pagamento" subtitle={fornecedor.nome} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm">
          Você deve hoje <strong>{formatMoney(saldo)}</strong>
        </div>
        <label className="block text-sm font-semibold">
          Valor pago
          <div className="flex gap-2">
            <input
              inputMode="decimal"
              value={valor}
              onChange={(event) => setValor(event.target.value)}
              placeholder="0,00"
              className={fieldClass}
            />
            <button
              type="button"
              onClick={() =>
                setValor(
                  new Intl.NumberFormat("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(saldo),
                )
              }
              className="focus-ring mt-1.5 shrink-0 rounded-xl border border-black/14 px-3 text-xs font-semibold"
            >
              Pagar tudo
            </button>
          </div>
        </label>
        {valorNumber > 0 && (
          <p className={`text-sm ${depois < 0 ? "text-accent" : "text-muted"}`}>
            {depois > 0
              ? `Depois deste pagamento você fica devendo ${formatMoney(depois)}.`
              : depois === 0
                ? "Fica quitado."
                : `${formatMoney(Math.abs(depois))} ficam de crédito a seu favor.`}
          </p>
        )}
        <div>
          <span className="block text-sm font-semibold">Forma de pagamento</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {formas.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={forma === item.value}
                onClick={() => setForma(item.value)}
                className={`focus-ring min-h-11 rounded-full border px-4 text-sm font-semibold ${forma === item.value ? "border-accent bg-accent-light text-accent" : "border-black/14 text-muted"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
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
            maxLength={255}
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            className={`${fieldClass} h-20 py-3`}
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <button disabled={pending || valorNumber <= 0} className={buttonPrimary}>
            {pending ? "Registrando…" : "Registrar pagamento"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
