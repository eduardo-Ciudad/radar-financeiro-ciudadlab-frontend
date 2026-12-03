"use client";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContaPessoal } from "@/types/financeiro";
import {
  corCategoria,
  corPrazo,
  rotuloCategoria,
  rotuloForma,
  textoPrazo,
  textoRepeticao,
} from "@/lib/contas";
import { formatMoney, toNumber } from "@/lib/money";
export function ContaRow({
  conta,
  onPagar,
  onEditar,
  onExcluir,
  onDesfazer,
}: {
  conta: ContaPessoal;
  onPagar: () => void;
  onEditar: () => void;
  onExcluir: () => void;
  onDesfazer: () => void;
}) {
  const paga = conta.status === "PAGA";
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div className="grid min-h-[82px] grid-cols-[92px_minmax(0,1fr)_150px_130px_170px] items-center gap-4 border-t border-divider px-1 text-sm md:px-0 max-md:block max-md:py-4">
      <div className="max-md:flex max-md:items-center max-md:justify-between">
        <div>
          <strong className="text-lg tabular-nums">
            {conta.dataVencimento.slice(8, 10)}/{conta.dataVencimento.slice(5, 7)}
          </strong>
          <p className="text-xs" style={{ color: corPrazo(conta.situacao) }}>
            {textoPrazo(conta)}
          </p>
        </div>
        <div className="md:hidden">
          <Situation conta={conta} />
        </div>
      </div>
      <div className="mt-2 md:mt-0">
        <strong className="block truncate">{conta.descricao}</strong>
        <span className="text-xs text-muted">
          <i
            className="mr-1 inline-block size-2 rounded-full"
            style={{ backgroundColor: corCategoria(conta.categoria) }}
          />
          {rotuloCategoria(conta.categoria)}
          {textoRepeticao(conta) && ` · ${textoRepeticao(conta)}`}
        </span>
        {paga && conta.observacao && (
          <span className="block truncate text-xs text-muted">{conta.observacao}</span>
        )}
      </div>
      <div className="text-right font-semibold tabular-nums max-md:mt-2 max-md:text-left">
        {paga && conta.valorPago && toNumber(conta.valorPago) !== toNumber(conta.valor) ? (
          <>
            <span className="block">{formatMoney(toNumber(conta.valorPago))}</span>
            <s className="text-xs font-normal text-muted">{formatMoney(toNumber(conta.valor))}</s>
          </>
        ) : (
          formatMoney(toNumber(conta.valor))
        )}
      </div>
      <div className="max-md:hidden">
        <Situation conta={conta} />
      </div>
      <div className="flex items-center justify-end gap-2 max-md:mt-3 max-md:justify-between">
        {paga ? (
          <span className="text-xs text-muted">
            Pago em {conta.dataPagamento?.slice(8, 10)}/{conta.dataPagamento?.slice(5, 7)} ·{" "}
            {conta.formaPagamento ? rotuloForma(conta.formaPagamento) : "Outro"}
          </span>
        ) : (
          <button
            onClick={onPagar}
            className="focus-ring h-10 rounded-full border border-black/14 px-4 text-sm font-semibold"
          >
            Pagar
          </button>
        )}
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setOpen((value) => !value)}
            className="focus-ring flex size-10 items-center justify-center rounded-full text-muted hover:bg-black/[.04]"
            aria-label="Mais ações"
          >
            <MoreHorizontal size={18} />
          </button>
          {open && (
            <div className="absolute right-0 z-10 mt-1 min-w-40 rounded-xl border border-card-border bg-white p-1 text-left">
              <button
                onClick={() => {
                  setOpen(false);
                  onEditar();
                }}
                className="block w-full rounded-lg px-3 py-2 text-sm hover:bg-surface"
              >
                Editar
              </button>
              {paga && (
                <button
                  onClick={() => {
                    setOpen(false);
                    onDesfazer();
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-sm hover:bg-surface"
                >
                  Desfazer pagamento
                </button>
              )}
              <button
                onClick={() => {
                  setOpen(false);
                  onExcluir();
                }}
                className="block w-full rounded-lg px-3 py-2 text-sm text-[#B91C1C] hover:bg-surface"
              >
                Excluir
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function Situation({ conta }: { conta: ContaPessoal }) {
  const label =
    conta.situacao === "VENCIDA"
      ? "Vencida"
      : conta.situacao === "VENCE_LOGO"
        ? "Vence logo"
        : conta.situacao === "PAGA"
          ? "Paga"
          : "A pagar";
  const tone =
    conta.situacao === "VENCIDA"
      ? "bg-[#B91C1C]/[.08] text-[#B91C1C]"
      : conta.situacao === "VENCE_LOGO"
        ? "bg-[#B45309]/[.1] text-[#B45309]"
        : conta.situacao === "PAGA"
          ? "bg-[#15803D]/[.09] text-[#15803D]"
          : "bg-black/[.06] text-muted";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>
  );
}
