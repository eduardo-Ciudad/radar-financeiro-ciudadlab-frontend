"use client";
import { useState, useTransition } from "react";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { pagarConta } from "@/app/(app)/contas/actions";
import type { ContaPessoal, FormaPagamentoConta } from "@/types/financeiro";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import { today } from "@/lib/data-utils";
import { rotuloForma } from "@/lib/contas";
export function PagarContaModal({
  conta,
  onClose,
  onSuccess,
}: {
  conta: ContaPessoal;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [pending, start] = useTransition();
  const [valor, setValor] = useState(formatMoney(toNumber(conta.valor)));
  const [data, setData] = useState(today());
  const [forma, setForma] = useState<FormaPagamentoConta>("PIX");
  const [obs, setObs] = useState("");
  const [error, setError] = useState("");
  const hoje = today();
  const diff = parseMoneyInput(valor) - toNumber(conta.valor);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await pagarConta(conta.id, {
        valorPago: parseMoneyInput(valor),
        dataPagamento: data,
        formaPagamento: forma,
        observacao: obs || undefined,
      });
      if (!r.ok) setError(r.message);
      else {
        onSuccess();
        onClose();
      }
    });
  }
  return (
    <ModalShell
      title="Pagar conta"
      subtitle="Registra o pagamento e tira a conta da lista do que falta"
      onClose={onClose}
    >
      <div className="rounded-xl bg-surface p-4">
        <div className="flex justify-between gap-3">
          <div>
            <strong>{conta.descricao}</strong>
            <p className="text-xs text-[#B91C1C]">
              {conta.situacao === "VENCIDA"
                ? `Venceu em ${conta.dataVencimento.slice(8, 10)}/${conta.dataVencimento.slice(5, 7)} · há ${Math.abs(conta.diasParaVencer)} dias`
                : `Vence em ${conta.dataVencimento.slice(8, 10)}/${conta.dataVencimento.slice(5, 7)}`}
            </p>
          </div>
          <strong>{formatMoney(toNumber(conta.valor))}</strong>
        </div>
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm font-semibold">
          Valor pago
          <input
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            onBlur={() => setValor(formatMoney(parseMoneyInput(valor)))}
            className={fieldClass}
          />
        </label>
        {diff !== 0 && (
          <p className="-mt-2 text-xs text-muted">
            {formatMoney(Math.abs(diff))} a{" "}
            {diff > 0
              ? "mais que o valor da conta (juros ou multa)."
              : "menos que o valor da conta (desconto)."}
          </p>
        )}
        <label className="block text-sm font-semibold">
          Data do pagamento
          <input
            required
            max={hoje}
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Observação<span className="text-muted"> (opcional)</span>
          <textarea
            maxLength={255}
            value={obs}
            onChange={(e) => setObs(e.target.value)}
            className={`${fieldClass} h-20 py-3`}
          />
        </label>
        <div>
          <span className="text-sm font-semibold">Forma de pagamento</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              ["PIX", "BOLETO", "DEBITO_AUTOMATICO", "DINHEIRO", "CARTAO", "OUTRO"] as FormaPagamentoConta[]
            ).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setForma(item)}
                className={`focus-ring min-h-11 rounded-full border px-4 text-sm ${forma === item ? "border-accent bg-accent-light font-semibold text-accent" : "border-black/10"}`}
              >
                {rotuloForma(item)}
              </button>
            ))}
          </div>
        </div>
        {conta.tipoGrupo && (
          <p className="rounded-xl bg-surface px-4 py-3 text-xs text-muted">
            {conta.tipoGrupo === "MENSAL"
              ? "É uma conta de todo mês: a do próximo mês continua na lista."
              : `Parcela ${conta.numeroParcela} de ${conta.totalParcelas}. Faltam ${Math.max(0, (conta.totalParcelas ?? 0) - (conta.numeroParcela ?? 0))}.`}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-[#B45309]/10 px-4 py-3 text-sm text-[#92400E]">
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
            {pending ? "Salvando…" : "Marcar como paga"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
