"use client";

import { useMemo, useState, useTransition } from "react";
import { registrarPagamento } from "@/app/(app)/clientes/actions";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import type { ClienteResumo, FormaPagamentoEntrada } from "@/types/financeiro";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";

type Props = {
  cliente?: ClienteResumo;
  devedores: ClienteResumo[];
  hoje: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
};
const formas: { value: FormaPagamentoEntrada; label: string }[] = [
  { value: "PIX", label: "PIX" },
  { value: "DINHEIRO", label: "Dinheiro" },
  { value: "CARTAO", label: "Cartão" },
  { value: "BOLETO", label: "Boleto" },
  { value: "OUTRO", label: "Outro" },
];
export function PaymentModal({ cliente: initial, devedores, hoje, onClose, onSuccess }: Props) {
  const [selectedId, setSelectedId] = useState(initial?.id.toString() ?? "");
  const [clientSearch, setClientSearch] = useState("");
  const cliente = devedores.find((item) => item.id.toString() === selectedId) ?? initial;
  const [valor, setValor] = useState("");
  const [forma, setForma] = useState<FormaPagamentoEntrada>("PIX");
  const [data, setData] = useState(hoje);
  const [descricao, setDescricao] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const saldo = toNumber(cliente?.saldo);
  const valorNumber = parseMoneyInput(valor);
  const depois = useMemo(() => saldo - valorNumber, [saldo, valorNumber]);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!cliente || valorNumber <= 0) return;
    setError("");
    startTransition(async () => {
      const result = await registrarPagamento(cliente.id, {
        valor: valorNumber,
        dataCompetencia: data,
        formaPagamento: forma,
        descricao: descricao || undefined,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onClose();
      onSuccess("Pagamento registrado");
    });
  }
  return (
    <ModalShell title="Registrar pagamento" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {!initial && (
          <div className="relative">
            <label className="block text-sm font-semibold">
              Cliente
              <input
                role="combobox"
                aria-controls="devedores-list"
                aria-expanded={Boolean(clientSearch && !cliente)}
                value={cliente?.nome ?? clientSearch}
                onChange={(event) => {
                  setClientSearch(event.target.value);
                  setSelectedId("");
                }}
                placeholder="Buscar entre os devedores"
                className={fieldClass}
              />
            </label>
            {clientSearch && !cliente && (
              <div
                id="devedores-list"
                role="listbox"
                className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-card-border bg-white"
              >
                {devedores
                  .filter(
                    (item) =>
                      item.nome.toLowerCase().includes(clientSearch.toLowerCase()) ||
                      item.telefone?.includes(clientSearch),
                  )
                  .map((item) => (
                    <button
                      role="option"
                      aria-selected={item.id.toString() === selectedId}
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setSelectedId(item.id.toString());
                        setClientSearch("");
                      }}
                      className="focus-ring flex min-h-12 w-full items-center justify-between border-b border-divider px-3 text-left text-sm last:border-0"
                    >
                      <span className="font-semibold">{item.nome}</span>
                      <span className="tabular-nums text-muted">{formatMoney(toNumber(item.saldo))}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
        {cliente && cliente.situacao === "DEVEDOR" && (
          <div className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
            {cliente.nome} deve hoje <strong>{formatMoney(saldo)}</strong>
          </div>
        )}
        <label className="block text-sm font-semibold">
          Valor recebido
          <div className="flex gap-2">
            <input
              inputMode="decimal"
              value={valor}
              onChange={(event) => setValor(event.target.value)}
              className={fieldClass}
              placeholder="0,00"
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
              Quitar tudo
            </button>
          </div>
        </label>
        {cliente && valorNumber > 0 && (
          <p className="text-sm text-muted">
            {depois > 0
              ? `Depois deste pagamento, fica devendo ${formatMoney(depois)}.`
              : depois === 0
                ? "Depois deste pagamento, fica quitado."
                : `Depois deste pagamento, fica com crédito de ${formatMoney(Math.abs(depois))}.`}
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
          <button disabled={pending || !cliente || valorNumber <= 0} className={buttonPrimary}>
            {pending ? "Registrando…" : `Registrar ${formatMoney(valorNumber)}`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
