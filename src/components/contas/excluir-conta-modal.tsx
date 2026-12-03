"use client";
import { useState, useTransition } from "react";
import { ModalShell } from "@/components/clientes/modal-shell";
import { desfazerPagamentoConta, excluirConta } from "@/app/(app)/contas/actions";
import type { ContaPessoal } from "@/types/financeiro";
export function ExcluirContaModal({
  conta,
  desfazer = false,
  onClose,
  onSuccess,
}: {
  conta: ContaPessoal;
  desfazer?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [scope, setScope] = useState<"ESTA" | "PROXIMAS">("ESTA");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  function submit() {
    start(async () => {
      const r = desfazer ? await desfazerPagamentoConta(conta.id) : await excluirConta(conta.id, scope);
      if (!r.ok) setError(r.message);
      else {
        onSuccess();
        onClose();
      }
    });
  }
  return (
    <ModalShell
      title={desfazer ? "Desfazer pagamento" : "Excluir esta conta?"}
      subtitle={desfazer ? "A conta volta para a lista do que falta pagar." : undefined}
      onClose={onClose}
    >
      {!desfazer && conta.grupoId ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setScope("ESTA")}
            className={`w-full rounded-xl border p-4 text-left ${scope === "ESTA" ? "border-accent bg-accent-light" : "border-black/10"}`}
          >
            <strong>Só esta</strong>
          </button>
          <button
            type="button"
            onClick={() => setScope("PROXIMAS")}
            className={`w-full rounded-xl border p-4 text-left ${scope === "PROXIMAS" ? "border-accent bg-accent-light" : "border-black/10"}`}
          >
            <strong>Esta e as próximas não pagas</strong>
            <span className="block text-xs text-muted">
              {conta.tipoGrupo === "MENSAL"
                ? "A repetição é encerrada."
                : "As parcelas já pagas continuam no histórico."}
            </span>
          </button>
        </div>
      ) : (
        !desfazer && <p className="text-sm text-muted">Esta ação não pode ser desfeita.</p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-[#B45309]/10 px-4 py-3 text-sm text-[#92400E]">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={onClose}
          className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={submit}
          className={`focus-ring h-11 rounded-full px-5 text-sm font-semibold text-white ${desfazer ? "bg-accent" : "bg-[#B91C1C]"}`}
        >
          {pending ? "Salvando…" : desfazer ? "Desfazer pagamento" : "Excluir"}
        </button>
      </div>
    </ModalShell>
  );
}
