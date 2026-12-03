import { notFound } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import type { MovimentacaoEstoque, PageResponse, ProdutoDetalhe } from "@/types/financeiro";
import { ProdutoDetail } from "@/components/produtos/produto-detail";

async function loadProduct(id: string) {
  try {
    return await Promise.all([
      apiFetch<ProdutoDetalhe>(`/produtos/${id}/resumo`),
      apiFetch<PageResponse<MovimentacaoEstoque>>(`/produtos/${id}/movimentacoes?page=0&size=20`),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
export default async function ProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [produto, movimentacoes] = await loadProduct(id);
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <ProdutoDetail produto={produto} movimentacoes={movimentacoes} />
    </div>
  );
}
