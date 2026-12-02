import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { today } from "@/lib/data-utils";
import type { ClienteResumo, ContagemClientes, Dashboard, PageResponse } from "@/types/financeiro";
import { ClientesListClient } from "@/components/clientes/clientes-list-client";

export const metadata: Metadata = { title: "Clientes" };
const validFilters = ["TODOS", "DEVENDO", "CREDITO", "INATIVOS"] as const;
function filter(value: string | undefined) {
  return validFilters.includes(value as (typeof validFilters)[number]) ? value! : "TODOS";
}
export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ situacao?: string; busca?: string; pagina?: string }>;
}) {
  const params = await searchParams;
  const situacao = filter(params.situacao);
  const busca = params.busca ?? "";
  const pagina = Math.max(1, Number(params.pagina) || 1);
  const size = 20;
  const [page, counts, dashboard, debtors] = await Promise.all([
    apiFetch<PageResponse<ClienteResumo>>(
      `/clientes/resumo?situacao=${situacao}&busca=${encodeURIComponent(busca)}&page=${pagina - 1}&size=${size}`,
    ),
    apiFetch<ContagemClientes>("/clientes/contagem"),
    apiFetch<Dashboard>("/dashboard"),
    apiFetch<PageResponse<ClienteResumo>>("/clientes/resumo?situacao=DEVENDO&busca=&page=0&size=50"),
  ]);
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <ClientesListClient
        page={page}
        counts={counts}
        debtors={debtors.content}
        situacao={situacao}
        busca={busca}
        pagina={pagina}
        hoje={today()}
        totalDevedores={dashboard.qtdDevedores}
        totalAReceber={dashboard.totalAReceber}
      />
    </div>
  );
}
