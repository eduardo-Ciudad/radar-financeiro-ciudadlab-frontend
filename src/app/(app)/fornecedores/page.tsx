import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import type { FiltroFornecedores, FornecedoresResumo } from "@/types/financeiro";
import { FornecedoresListClient } from "@/components/fornecedores/fornecedores-list-client";

export const metadata: Metadata = { title: "Fornecedores" };

const filtros: FiltroFornecedores[] = ["TODOS", "DEVENDO", "EM_DIA", "INATIVOS"];

function filtroValido(value: string | undefined): FiltroFornecedores {
  return filtros.includes(value as FiltroFornecedores) ? (value as FiltroFornecedores) : "TODOS";
}

export default async function FornecedoresPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string; busca?: string; page?: string; novo?: string; compra?: string }>;
}) {
  const params = await searchParams;
  const filtro = filtroValido(params.filtro);
  const busca = params.busca ?? "";
  const page = Math.max(0, Number(params.page) || 0);
  const resumo = await apiFetch<FornecedoresResumo>(
    `/fornecedores/resumo?filtro=${filtro}&busca=${encodeURIComponent(busca)}&page=${page}&size=20`,
  );
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <FornecedoresListClient
        resumo={resumo}
        filtro={filtro}
        busca={busca}
        page={page}
        abrirNovo={params.novo === "1"}
        abrirCompra={params.compra === "1"}
      />
    </div>
  );
}
