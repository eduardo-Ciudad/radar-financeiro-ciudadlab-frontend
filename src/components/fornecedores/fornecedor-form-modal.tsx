"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { atualizarFornecedor, criarFornecedor } from "@/app/(app)/fornecedores/actions";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import type { FornecedorDetalhe, FornecedorInput } from "@/types/financeiro";

export function FornecedorFormModal({
  fornecedor,
  onClose,
  onSuccess,
}: {
  fornecedor?: FornecedorDetalhe;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState({
    nome: fornecedor?.nome ?? "",
    documento: fornecedor?.documento ?? "",
    telefone: fornecedor?.telefone ?? "",
    email: fornecedor?.email ?? "",
    observacao: fornecedor?.observacao ?? "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    const input: FornecedorInput = {
      nome: values.nome.trim(),
      documento: values.documento.trim() || undefined,
      telefone: values.telefone.trim() || undefined,
      email: values.email.trim() || undefined,
      observacao: values.observacao.trim() || undefined,
    };
    startTransition(async () => {
      const result = fornecedor
        ? await atualizarFornecedor(fornecedor.id, input)
        : await criarFornecedor(input);
      if (!result.ok) {
        setError(result.message);
        setFieldErrors(
          Object.fromEntries((result.fieldErrors ?? []).map((item) => [item.field, item.message])),
        );
        return;
      }
      onClose();
      onSuccess(fornecedor ? "Fornecedor atualizado" : "Fornecedor criado");
      if (!fornecedor && result.id) router.push(`/fornecedores/${result.id}`);
      else router.refresh();
    });
  }
  const input = (field: keyof typeof values, label: string, maxLength: number, type = "text") => (
    <label className="block text-sm font-semibold">
      {label}
      {field === "nome" && " *"}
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
    <ModalShell
      title={fornecedor ? "Editar fornecedor" : "Novo fornecedor"}
      subtitle="Quem fornece para a sua loja"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {input("nome", "Nome", 120)}
        {input("documento", "CNPJ ou CPF", 18)}
        {input("telefone", "Telefone", 20, "tel")}
        {input("email", "E-mail", 160, "email")}
        <label className="block text-sm font-semibold">
          Observação
          <textarea
            maxLength={500}
            placeholder="Ex.: pedido mínimo, dia de entrega, prazo do boleto"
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
            {pending ? "Salvando…" : fornecedor ? "Salvar alterações" : "Cadastrar fornecedor"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
