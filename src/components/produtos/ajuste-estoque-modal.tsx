"use client";

import { useState, useTransition } from "react";
import { ajustarEstoque } from "@/app/(app)/produtos/actions";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { formatQuantidade } from "@/lib/produtos";
import { parseMoneyInput, toNumber } from "@/lib/money";
import type { MotivoAjuste, ProdutoDetalhe } from "@/types/financeiro";

const motivos: [MotivoAjuste, string][] = [
  ["CONTAGEM", "Contagem"],
  ["AVARIA", "Avaria ou perda"],
  ["BRINDE", "Brinde"],
  ["USO_INTERNO", "Uso interno"],
  ["OUTRO", "Outro"],
];

export function AjusteEstoqueModal({
  produto,
  onClose,
  onSuccess,
}: {
  produto: ProdutoDetalhe;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [tipo, setTipo] = useState<"ENTRADA" | "SAIDA">("ENTRADA");
  const [quantidadeTexto, setQuantidadeTexto] = useState("");
  const [categoria, setCategoria] = useState<MotivoAjuste>("CONTAGEM");
  const [motivoEscolhido, setMotivoEscolhido] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const quantidade = parseMoneyInput(quantidadeTexto);
  const estoque = toNumber(produto.quantidade);
  const saldo = tipo === "ENTRADA" ? estoque + quantidade : estoque - quantidade;
  const saidaInvalida = tipo === "SAIDA" && quantidade > estoque;
  const changeTipo = (value: "ENTRADA" | "SAIDA") => {
    setTipo(value);
    if (!motivoEscolhido) setCategoria(value === "ENTRADA" ? "CONTAGEM" : "AVARIA");
    setError("");
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (saidaInvalida) return setError(`Só há ${formatQuantidade(produto.quantidade)} unidades em estoque.`);
    if (quantidade <= 0) return;
    setError("");
    startTransition(async () => {
      const result = await ajustarEstoque(produto.id, {
        tipo,
        quantidade,
        categoria,
        ...(motivo.trim() ? { motivo: motivo.trim() } : {}),
      });
      if (!result.ok) return setError(result.message);
      onClose();
      onSuccess("Estoque ajustado");
    });
  };
  return (
    <ModalShell
      title="Ajustar estoque"
      subtitle={`${produto.nome} · ${formatQuantidade(produto.quantidade)} em estoque`}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-5">
        <fieldset>
          <legend className="text-sm font-semibold">O que aconteceu</legend>
          <div role="group" className="mt-2 flex flex-wrap gap-1 rounded-full bg-surface p-1">
            <button
              type="button"
              aria-pressed={tipo === "ENTRADA"}
              onClick={() => changeTipo("ENTRADA")}
              className={`focus-ring min-h-9 rounded-full border px-4 text-sm ${tipo === "ENTRADA" ? "border-card-border bg-card font-semibold" : "border-transparent text-[#5A5A5A]"}`}
            >
              Entrou mercadoria
            </button>
            <button
              type="button"
              aria-pressed={tipo === "SAIDA"}
              onClick={() => changeTipo("SAIDA")}
              className={`focus-ring min-h-9 rounded-full border px-4 text-sm ${tipo === "SAIDA" ? "border-card-border bg-card font-semibold" : "border-transparent text-[#5A5A5A]"}`}
            >
              Saiu mercadoria
            </button>
          </div>
        </fieldset>
        <label className="block text-sm font-semibold">
          Quantidade
          <input
            required
            inputMode="decimal"
            value={quantidadeTexto}
            onChange={(event) => {
              setQuantidadeTexto(event.target.value);
              setError("");
            }}
            className={`${fieldClass} text-lg tabular-nums`}
          />
          {quantidade > 0 && (
            <span className="mt-2 block text-sm font-normal text-muted">
              O estoque passa de {formatQuantidade(produto.quantidade)} para {formatQuantidade(saldo)}{" "}
              unidades.
            </span>
          )}
        </label>
        <fieldset>
          <legend className="text-sm font-semibold">Motivo</legend>
          <div role="group" className="mt-2 flex flex-wrap gap-1 rounded-full bg-surface p-1">
            {motivos.map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={categoria === value}
                onClick={() => {
                  setCategoria(value);
                  setMotivoEscolhido(true);
                }}
                className={`focus-ring min-h-9 rounded-full border px-3 text-sm ${categoria === value ? "border-card-border bg-card font-semibold" : "border-transparent text-[#5A5A5A]"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm font-semibold">
          Detalhe (opcional)
          <input
            maxLength={255}
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
            className={fieldClass}
          />
        </label>
        <p className="text-xs leading-5 text-muted">
          Compras de fornecedor e vendas já mexem no estoque sozinhas. Use o ajuste só para corrigir a
          contagem ou registrar perdas.
        </p>
        {(error || saidaInvalida) && (
          <p role="alert" className="rounded-xl bg-[#B45309]/[.1] px-4 py-3 text-sm text-[#92400E]">
            {error || `Só há ${formatQuantidade(produto.quantidade)} unidades em estoque.`}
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
          <button disabled={pending || quantidade <= 0 || saidaInvalida} className={buttonPrimary}>
            {pending
              ? "Salvando…"
              : `Registrar ${tipo === "ENTRADA" ? "entrada" : "saída"} de ${formatQuantidade(quantidade)}`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
