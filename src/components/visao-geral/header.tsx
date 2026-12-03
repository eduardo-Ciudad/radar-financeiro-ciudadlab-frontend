"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { capitalize } from "@/lib/format";
import { useNavegacao } from "@/lib/use-navegacao";

type Props = { mes: string; mesAtual: string; mesLabel: string; anterior: string; proximo: string };

export function VisaoGeralHeader({ mes, mesAtual, mesLabel, anterior, proximo }: Props) {
  const { navegar } = useNavegacao();
  const podeAvancar = mes < mesAtual;
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="text-[13px] text-muted">Financeiro / Visão geral</p>
        <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
          Visão geral
        </h1>
        <p className="mt-2 text-[13px] text-muted">Valores de {mesLabel}</p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div
          role="group"
          aria-label="Selecionar mês"
          className="flex h-11 items-center rounded-full border border-card-border bg-card p-1"
        >
          <button
            type="button"
            onClick={() => navegar(`?mes=${anterior}`)}
            aria-label="Mês anterior"
            className="focus-ring flex size-9 items-center justify-center rounded-full text-xl text-muted transition hover:bg-black/[0.04]"
          >
            ‹
          </button>
          <span className="min-w-[132px] text-center text-sm font-semibold">{capitalize(mesLabel)}</span>
          {podeAvancar ? (
            <button
              type="button"
              onClick={() => navegar(`?mes=${proximo}`)}
              aria-label="Próximo mês"
              className="focus-ring flex size-9 items-center justify-center rounded-full text-xl text-muted transition hover:bg-black/[0.04]"
            >
              ›
            </button>
          ) : (
            <span
              aria-disabled="true"
              className="flex size-9 items-center justify-center rounded-full text-xl text-muted opacity-40"
            >
              ›
            </span>
          )}
        </div>
        <Link
          href="/clientes"
          className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold transition hover:bg-black/[0.025]"
        >
          Registrar recebimento
        </Link>
        <Link
          href="/vendas?nova=1"
          className="focus-ring flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent/90"
        >
          <Plus size={17} /> Nova venda
        </Link>
      </div>
    </header>
  );
}
