import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { today } from "@/lib/data-utils";
import type { FiltroContas, PainelContas } from "@/types/financeiro";
import { ContasListClient } from "@/components/contas/contas-list-client";
export const metadata: Metadata = { title: "Contas a pagar" };
const filtros = ["TODAS", "A_PAGAR", "VENCIDAS", "PAGAS"] as const;
const validMonth = (value: string | undefined) => !!value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
export default async function ContasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; filtro?: string; busca?: string; nova?: string }>;
}) {
  const params = await searchParams;
  const mes = validMonth(params.mes) ? params.mes! : today().slice(0, 7);
  const filtro = filtros.includes(params.filtro as FiltroContas) ? (params.filtro as FiltroContas) : "TODAS";
  const busca = params.busca ?? "";
  const painel = await apiFetch<PainelContas>(
    `/pessoal/painel?mes=${mes}&filtro=${filtro}&busca=${encodeURIComponent(busca)}`,
  );
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <ContasListClient
        painel={painel}
        mes={mes}
        filtro={filtro}
        busca={busca}
        abrirModal={params.nova === "1"}
      />
    </div>
  );
}
