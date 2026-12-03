"use client";
import { useState, useTransition } from "react";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { atualizarConta, criarConta } from "@/app/(app)/contas/actions";
import { previewParcelas, previewMensal } from "@/lib/contas";
import { formatMoney, parseMoneyInput, toNumber } from "@/lib/money";
import { today } from "@/lib/data-utils";
import type { CategoriaConta, ContaPessoal } from "@/types/financeiro";
const cats: [CategoriaConta, string][] = [
  ["ALUGUEL", "Aluguel"],
  ["CONTAS_DA_LOJA", "Contas da loja"],
  ["IMPOSTOS", "Impostos"],
  ["SERVICOS", "Serviços"],
  ["EQUIPAMENTOS", "Equipamentos"],
  ["OUTROS", "Outros"],
];
export function ContaFormModal({
  conta,
  onClose,
  onSuccess,
}: {
  conta?: ContaPessoal;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [pending, start] = useTransition();
  const [desc, setDesc] = useState(conta?.descricao ?? "");
  const [valor, setValor] = useState(conta ? formatMoney(toNumber(conta.valor)) : "");
  const [data, setData] = useState(conta?.dataVencimento.slice(0, 10) ?? today());
  const [cat, setCat] = useState<CategoriaConta>(conta?.categoria ?? "OUTROS");
  const [rep, setRep] = useState<"UNICA" | "PARCELADA" | "MENSAL">("UNICA");
  const [parcelas, setParcelas] = useState<number | "">(2);
  const [aplicar, setAplicar] = useState(false);
  const [error, setError] = useState("");
  const preview =
    rep === "PARCELADA" ? previewParcelas(parseMoneyInput(valor), Number(parcelas), data) : null;
  const parcelasInvalidas = rep === "PARCELADA" && (parcelas === "" || parcelas < 2 || parcelas > 48);
  const mensal = rep === "MENSAL" ? previewMensal(data, 12) : [];
  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const result = conta
        ? await atualizarConta(conta.id, {
            descricao: desc,
            categoria: cat,
            valor: parseMoneyInput(valor),
            dataVencimento: data,
            aplicarNasProximas: aplicar,
          })
        : await criarConta({
            descricao: desc,
            categoria: cat,
            valor: parseMoneyInput(valor),
            dataVencimento: data,
            repeticao: rep,
            ...(rep === "PARCELADA" ? { parcelas: Number(parcelas) } : {}),
          });
      if (!result.ok) setError(result.message);
      else {
        onSuccess();
        onClose();
      }
    });
  }
  return (
    <ModalShell
      title={conta ? "Editar conta" : "Nova conta"}
      subtitle={conta ? undefined : "Conta única, parcelada ou que se repete todo mês"}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">
          Descrição
          <input
            required
            maxLength={200}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className={fieldClass}
          />
        </label>
        <div>
          <span className="text-sm font-semibold">Categoria</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {cats.map(([key, label]) => (
              <button
                type="button"
                key={key}
                onClick={() => setCat(key)}
                className={`focus-ring rounded-full border px-3 py-2 text-xs ${cat === key ? "border-accent bg-accent-light font-semibold text-accent" : "border-black/10"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {!conta && (
          <div>
            <span className="text-sm font-semibold">Como se repete</span>
            <div className="mt-2 flex gap-2">
              {(
                [
                  ["UNICA", "Uma vez"],
                  ["PARCELADA", "Parcelada"],
                  ["MENSAL", "Todo mês"],
                ] as const
              ).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setRep(key)}
                  className={`focus-ring rounded-full border px-3 py-2 text-xs ${rep === key ? "border-accent bg-accent-light font-semibold text-accent" : "border-black/10"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            {rep === "PARCELADA" ? "Valor total" : rep === "MENSAL" ? "Valor por mês" : "Valor"}
            <input
              required
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              onBlur={() => setValor(formatMoney(parseMoneyInput(valor)))}
              className={fieldClass}
            />
          </label>
          {rep === "PARCELADA" && (
            <label className="block text-sm font-semibold">
              Parcelas
              <input
                required
                min={2}
                max={48}
                type="number"
                value={parcelas}
                onChange={(e) => setParcelas(e.target.value === "" ? "" : Number(e.target.value))}
                className={fieldClass}
              />
            </label>
          )}
          <label className="block text-sm font-semibold">
            {rep === "PARCELADA" || rep === "MENSAL" ? "1º vencimento" : "Vencimento"}
            <input
              required
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className={fieldClass}
            />
          </label>
        </div>
        {parcelasInvalidas && <p className="text-xs text-[#B45309]">Informe de 2 a 48 parcelas.</p>}
        {preview && (
          <div className="rounded-xl bg-[#EFF6FF] p-4 text-sm text-[#1D4ED8]">
            {parcelas} parcelas de {formatMoney(preview.valorParcela)}, uma por mês, até{" "}
            {preview.datas.at(-1)?.split("-").reverse().join("/")}
            {preview.ultimaParcela !== preview.valorParcela &&
              ` e a última de ${formatMoney(preview.ultimaParcela)}`}
            <div className="mt-2 flex flex-wrap gap-2">
              {preview.datas.slice(0, 4).map((date) => (
                <span key={date} className="rounded-full bg-white px-2 py-1 text-xs">
                  {date.slice(8, 10)}/{date.slice(5, 7)}
                </span>
              ))}
            </div>
          </div>
        )}
        {rep === "MENSAL" && (
          <div className="rounded-xl bg-[#EFF6FF] p-4 text-sm text-[#1D4ED8]">
            {formatMoney(parseMoneyInput(valor))} todo dia {Number(data.slice(8, 10))}, a partir de{" "}
            {data.slice(5, 7)}/{data.slice(0, 4)}. Os próximos 12 meses já entram na lista.
            <div className="mt-2 flex flex-wrap gap-2">
              {mensal.slice(0, 4).map((date) => (
                <span key={date} className="rounded-full bg-white px-2 py-1 text-xs">
                  {date.slice(8, 10)}/{date.slice(5, 7)}
                </span>
              ))}
            </div>
          </div>
        )}
        {conta?.grupoId && (
          <label className="flex gap-3 rounded-xl bg-surface p-4 text-sm">
            <input type="checkbox" checked={aplicar} onChange={(e) => setAplicar(e.target.checked)} />
            Aplicar descrição, categoria e valor{" "}
            {conta.tipoGrupo === "MENSAL"
              ? "nos próximos meses ainda não pagos"
              : "nas próximas parcelas ainda não pagas"}
          </label>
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
          <button disabled={pending || parcelasInvalidas} className={buttonPrimary}>
            {pending
              ? "Salvando…"
              : conta
                ? "Salvar alterações"
                : rep === "PARCELADA"
                  ? `Criar ${parcelas} parcelas`
                  : rep === "MENSAL"
                    ? "Criar conta mensal"
                    : "Cadastrar conta"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
