import { notFound } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  FornecedorDetalhe,
  LinhaExtratoFornecedor,
  PageResponse,
  TipoExtratoFornecedor,
} from "@/types/financeiro";
import { FornecedorDetail } from "@/components/fornecedores/fornecedor-detail";

const tipos: TipoExtratoFornecedor[] = ["TODOS", "COMPRAS", "PAGAMENTOS"];

function tipoValido(value: string | undefined): TipoExtratoFornecedor {
  return tipos.includes(value as TipoExtratoFornecedor) ? (value as TipoExtratoFornecedor) : "TODOS";
}

export default async function FornecedorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tipo?: string; pagina?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const tipo = tipoValido(query.tipo);
  const pagina = Math.max(0, Number(query.pagina) || 0);
  const [fornecedor, extrato] = await loadFornecedor(id, tipo, pagina);
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <FornecedorDetail fornecedor={fornecedor} extrato={extrato} tipo={tipo} pagina={pagina} />
    </div>
  );
}

async function loadFornecedor(id: string, tipo: TipoExtratoFornecedor, pagina: number) {
  try {
    return await Promise.all([
      apiFetch<FornecedorDetalhe>(`/fornecedores/${id}/resumo`),
      apiFetch<PageResponse<LinhaExtratoFornecedor>>(
        `/fornecedores/${id}/extrato?tipo=${tipo}&page=${pagina}&size=20`,
      ),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
