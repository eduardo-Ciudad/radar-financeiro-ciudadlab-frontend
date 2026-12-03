import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import type { FiltroProdutos, ProdutosResumo } from "@/types/financeiro";
import { ProdutosListClient } from "@/components/produtos/produtos-list-client";
export const metadata: Metadata = { title: "Produtos e estoque" };
const filtros = ["TODOS", "REPOR", "SEM_CUSTO", "INATIVOS"] as const;
export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string; busca?: string; page?: string; novo?: string }>;
}) {
  const params = await searchParams;
  const filtro = filtros.includes(params.filtro as FiltroProdutos)
    ? (params.filtro as FiltroProdutos)
    : "TODOS";
  const busca = params.busca ?? "";
  const pagina = Math.max(0, Number(params.page) || 0);
  const resumo = await apiFetch<ProdutosResumo>(
    `/produtos/resumo?filtro=${filtro}&busca=${encodeURIComponent(busca)}&page=${pagina}&size=20`,
  );
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <ProdutosListClient
        resumo={resumo}
        filtro={filtro}
        busca={busca}
        pagina={pagina}
        abrirModal={params.novo === "1"}
      />
    </div>
  );
}
