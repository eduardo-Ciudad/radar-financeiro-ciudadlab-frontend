"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CompraFornecedorModal } from "@/components/fornecedores/compra-fornecedor-modal";
import { FornecedorFormModal } from "@/components/fornecedores/fornecedor-form-modal";
import { buttonPrimary } from "@/components/clientes/modal-shell";
import { SkeletonRows } from "@/components/skeleton";
import { useNavegacao } from "@/lib/use-navegacao";
import { descreverUltimaMovimentacao, iniciais, textoSituacao } from "@/lib/fornecedores";
import { formatMoney, toNumber } from "@/lib/money";
import { capitalize } from "@/lib/format";
import type { FiltroFornecedores, FornecedorResumo, FornecedoresResumo } from "@/types/financeiro";

const filters: [FiltroFornecedores, string, keyof FornecedoresResumo["contagem"]][] = [
  ["TODOS", "Todos", "todos"],
  ["DEVENDO", "Você deve", "devendo"],
  ["EM_DIA", "Em dia", "emDia"],
  ["INATIVOS", "Inativos", "inativos"],
];

export function FornecedoresListClient({
  resumo,
  filtro,
  busca,
  page,
  abrirNovo,
  abrirCompra,
}: {
  resumo: FornecedoresResumo;
  filtro: FiltroFornecedores;
  busca: string;
  page: number;
  abrirNovo: boolean;
  abrirCompra: boolean;
}) {
  const router = useRouter();
  const { navegar, pendente } = useNavegacao();
  const [modal, setModal] = useState<"novo" | "compra" | null>(
    abrirNovo ? "novo" : abrirCompra ? "compra" : null,
  );
  const [toast, setToast] = useState("");
  const [filtroOtimista, setFiltroOtimista] = useState(filtro);
  const filtroAtivo = pendente ? filtroOtimista : filtro;
  const query = (next: Record<string, string>) => {
    const params = new URLSearchParams({
      ...(filtro !== "TODOS" ? { filtro } : {}),
      ...(busca ? { busca } : {}),
      ...(page > 0 ? { page: String(page) } : {}),
      ...next,
    });
    if (params.get("filtro") === "TODOS") params.delete("filtro");
    navegar(`/fornecedores${params.toString() ? `?${params}` : ""}`, { replace: true });
  };
  const notify = (message: string) => {
    setModal(null);
    setToast(message);
    router.refresh();
    window.setTimeout(() => setToast(""), 3200);
  };
  const indicadores = resumo.indicadores;
  const mes = capitalize(
    new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(
      new Date(`${indicadores.mes}-01T12:00:00Z`),
    ),
  );
  const cards = [
    [
      "Você deve",
      formatMoney(toNumber(indicadores.voceDeve)),
      `Para ${indicadores.fornecedoresDevendo} fornecedores`,
    ],
    [
      `Comprado em ${mes}`,
      formatMoney(toNumber(indicadores.compradoNoMes)),
      `${indicadores.comprasNoMes} compras · ${indicadores.itensCompradosNoMes} itens no estoque`,
    ],
    [
      `Pago em ${mes}`,
      formatMoney(toNumber(indicadores.pagoNoMes)),
      `${indicadores.pagamentosNoMes} pagamentos`,
    ],
    [
      "Maior dívida",
      indicadores.maiorDividaValor ? formatMoney(toNumber(indicadores.maiorDividaValor)) : "—",
      indicadores.maiorDividaNome ?? "Nenhuma dívida",
    ],
  ];
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">Financeiro / Fornecedores</p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            Fornecedores
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {resumo.contagem.todos} fornecedores ativos
            {indicadores.fornecedoresDevendo > 0 && (
              <span className="text-[#B45309]"> · você deve para {indicadores.fornecedoresDevendo}</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setModal("novo")}
            className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold"
          >
            Novo fornecedor
          </button>
          <button type="button" onClick={() => setModal("compra")} className={buttonPrimary}>
            Registrar compra
          </button>
        </div>
      </header>
      <section
        className={`grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 transition-opacity ${pendente ? "opacity-50" : ""}`}
      >
        {cards.map(([title, value, note]) => (
          <div key={title} className="rounded-2xl border border-card-border bg-card p-5">
            <p className="label">{title}</p>
            <p
              className={`mt-3 text-[30px] font-semibold tabular-nums ${title === "Você deve" ? "text-[#B45309]" : ""}`}
            >
              {value}
            </p>
            <p className="mt-1 text-[13px] text-muted">{note}</p>
          </div>
        ))}
      </section>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7" aria-busy={pendente}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filtrar fornecedores"
            className="flex flex-wrap gap-1 rounded-full bg-surface p-1"
          >
            {filters.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filtroAtivo === key}
                onClick={() => {
                  setFiltroOtimista(key);
                  query({ filtro: key, page: "0" });
                }}
                className={`focus-ring flex h-9 items-center gap-2 rounded-full border px-4 text-sm ${filtroAtivo === key ? "border-card-border bg-card font-semibold" : "border-transparent bg-transparent text-[#5A5A5A]"}`}
              >
                {label}
                <span className={key === "DEVENDO" ? "font-semibold text-[#B45309]" : "text-muted"}>
                  {resumo.contagem[count]}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block w-full md:w-[300px]">
            <span className="sr-only">Buscar fornecedor</span>
            <Search
              size={17}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
              defaultValue={busca}
              placeholder="Buscar por nome, telefone ou CNPJ"
              onChange={(event) => {
                const input = event.currentTarget;
                const old = Number(input.dataset.timer);
                if (old) window.clearTimeout(old);
                input.dataset.timer = String(
                  window.setTimeout(() => query({ busca: input.value, page: "0" }), 300),
                );
              }}
              className="focus-ring h-11 w-full rounded-full border border-black/14 bg-white pl-[42px] pr-4 text-sm outline-none"
            />
          </label>
        </div>
        {pendente ? (
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[760px]">
              <SkeletonRows
                delayed
                rows={Math.min(Math.max(resumo.fornecedores.content.length, 6), 8)}
                columns="minmax(0,1.6fr) minmax(0,1.3fr) 130px 140px 20px"
              />
            </div>
          </div>
        ) : resumo.fornecedores.content.length ? (
          <>
            <div className="mt-5 overflow-x-auto">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.3fr)_130px_140px_20px] gap-4 border-b border-divider bg-[#FAF8F4] px-6 py-3 label">
                  <span>Fornecedor</span>
                  <span>Última movimentação</span>
                  <span>Situação</span>
                  <span className="text-right">Saldo</span>
                  <span />
                </div>
                {resumo.fornecedores.content.map((item) => (
                  <FornecedorRow key={item.id} fornecedor={item} />
                ))}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4 text-sm text-muted">
              <span>Quem você deve aparece primeiro, do maior valor para o menor.</span>
              <span className="flex gap-2">
                {page > 0 && (
                  <button
                    type="button"
                    onClick={() => query({ page: String(page - 1) })}
                    className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
                  >
                    ‹
                  </button>
                )}
                {page + 1 < resumo.fornecedores.totalPages && (
                  <button
                    type="button"
                    onClick={() => query({ page: String(page + 1) })}
                    className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
                  >
                    ›
                  </button>
                )}
              </span>
            </div>
          </>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <p className="text-sm text-muted">
              {resumo.contagem.todos === 0 && filtro === "TODOS" && !busca
                ? "Nenhum fornecedor cadastrado."
                : busca
                  ? "Nenhum fornecedor encontrado."
                  : "Nenhum fornecedor neste filtro."}
            </p>
            {resumo.contagem.todos === 0 && filtro === "TODOS" && !busca && (
              <button
                type="button"
                onClick={() => setModal("novo")}
                className="focus-ring mt-4 h-11 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                Cadastre o primeiro fornecedor
              </button>
            )}
          </div>
        )}
      </section>
      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-40 rounded-xl border border-card-border bg-white px-4 py-3 text-sm font-semibold"
        >
          {toast}
        </div>
      )}
      {modal === "novo" && <FornecedorFormModal onClose={() => setModal(null)} onSuccess={notify} />}
      {modal === "compra" && (
        <CompraFornecedorModal
          hoje={new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date())}
          onClose={() => setModal(null)}
          onSuccess={notify}
        />
      )}
    </>
  );
}

function FornecedorRow({ fornecedor }: { fornecedor: FornecedorResumo }) {
  const saldo = toNumber(fornecedor.saldo);
  const status = textoSituacao(saldo);
  const chip = !fornecedor.ativo
    ? "bg-black/[0.06] text-muted"
    : status === "Você deve"
      ? "bg-[#B45309]/[0.1] text-[#92400E]"
      : status === "Crédito"
        ? "bg-accent-light text-accent"
        : "bg-[#15803D]/[0.09] text-[#15803D]";
  return (
    <Link
      href={`/fornecedores/${fornecedor.id}`}
      className="focus-ring grid min-h-[76px] grid-cols-[minmax(0,1.6fr)_minmax(0,1.3fr)_130px_140px_20px] items-center gap-4 border-b border-divider px-6 text-sm last:border-0"
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F0EBE1] text-xs font-bold text-[#6B6B6B]">
          {iniciais(fornecedor.nome)}
        </span>
        <span className="min-w-0">
          <strong className="block truncate">{fornecedor.nome}</strong>
          <span className="block truncate text-xs text-muted">
            {fornecedor.telefone || fornecedor.email || "—"}
          </span>
        </span>
      </span>
      <span className="truncate text-muted">{descreverUltimaMovimentacao(fornecedor)}</span>
      <span>
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${chip}`}>
          {!fornecedor.ativo ? "Inativo" : status}
        </span>
      </span>
      <span
        className={`text-right tabular-nums font-semibold ${status === "Você deve" ? "text-[#B45309]" : status === "Crédito" ? "text-accent" : "text-muted"}`}
      >
        {saldo === 0 ? "—" : `${formatMoney(Math.abs(saldo))}${status === "Crédito" ? " a seu favor" : ""}`}
      </span>
      <span className="text-xl text-muted">→</span>
    </Link>
  );
}
