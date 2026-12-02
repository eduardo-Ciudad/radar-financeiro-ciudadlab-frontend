"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { atualizarCliente, criarCliente } from "@/app/(app)/clientes/actions";
import type { Cliente } from "@/types/financeiro";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";

type Props = { cliente?: Cliente; onClose: () => void; onSuccess: (message: string) => void };
export function ClientFormModal({ cliente, onClose, onSuccess }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState({
    nome: cliente?.nome ?? "",
    telefone: cliente?.telefone ?? "",
    email: cliente?.email ?? "",
    documento: cliente?.documento ?? "",
    observacao: cliente?.observacao ?? "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    startTransition(async () => {
      const result = cliente ? await atualizarCliente(cliente.id, values) : await criarCliente(values);
      if (!result.ok) {
        setError(result.message);
        setFieldErrors(
          Object.fromEntries((result.fieldErrors ?? []).map((item) => [item.field, item.message])),
        );
        return;
      }
      onClose();
      onSuccess(cliente ? "Cliente atualizado" : "Cliente criado");
      if (!cliente && result.id) router.push(`/clientes/${result.id}`);
      else router.refresh();
    });
  }
  const input = (field: keyof typeof values, label: string, maxLength: number, type = "text") => (
    <label className="block text-sm font-semibold">
      {label}
      {field === "nome" && "*"}
      <input
        required={field === "nome"}
        maxLength={maxLength}
        type={type}
        value={values[field]}
        onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
        className={fieldClass}
      />
      {fieldErrors[field] && (
        <span className="mt-1 block text-xs font-normal text-[#B45309]">{fieldErrors[field]}</span>
      )}
    </label>
  );
  return (
    <ModalShell title={cliente ? "Editar cliente" : "Novo cliente"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {input("nome", "Nome", 120)}
        {input("telefone", "Telefone", 20, "tel")}
        {input("email", "E-mail", 160, "email")}
        {input("documento", "CPF/CNPJ", 18)}
        <label className="block text-sm font-semibold">
          Observação
          <textarea
            maxLength={500}
            value={values.observacao}
            onChange={(event) => setValues((current) => ({ ...current, observacao: event.target.value }))}
            className={`${fieldClass} h-24 py-3`}
          />
          {fieldErrors.observacao && (
            <span className="mt-1 block text-xs font-normal text-[#B45309]">{fieldErrors.observacao}</span>
          )}
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button disabled={pending} className={buttonPrimary}>
            {pending ? "Salvando…" : cliente ? "Salvar alterações" : "Criar cliente"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
