import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { today } from "@/lib/data-utils";
import type { TipoVendaFiltro, VendasResumo } from "@/types/financeiro";
import { VendasListClient } from "@/components/vendas/vendas-list-client";
export const metadata: Metadata = { title: "Vendas" };
const tipos = ["TODAS", "PAGAS", "FIADO"] as const;
function validMonth(value: string | undefined): value is string {
  return !!value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}
export default async function VendasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; tipo?: string; busca?: string; nova?: string }>;
}) {
  const params = await searchParams;
  const hoje = today();
  const atual = hoje.slice(0, 7);
  const mes = validMonth(params.mes) && params.mes <= atual ? params.mes : atual;
  const tipo = tipos.includes(params.tipo as TipoVendaFiltro) ? (params.tipo as TipoVendaFiltro) : "TODAS";
  const busca = params.busca ?? "";
  const resumo = await apiFetch<VendasResumo>(
    `/vendas/resumo?mes=${mes}&tipo=${tipo}&busca=${encodeURIComponent(busca)}`,
  );
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <VendasListClient
        resumo={resumo}
        mes={mes}
        tipo={tipo}
        busca={busca}
        hoje={hoje}
        abrirModal={params.nova === "1"}
      />
    </div>
  );
}
