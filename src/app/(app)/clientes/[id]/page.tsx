import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { today } from "@/lib/data-utils";
import type { Cliente, ExtratoLancamento, PageResponse, ResumoCliente } from "@/types/financeiro";
import { ClientDetail } from "@/components/clientes/client-detail";

export const metadata: Metadata = { title: "Cliente" };
export default async function ClientePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const pagina = Math.max(1, Number(query.pagina) || 1);
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();
  let cliente: Cliente;
  let resumo: ResumoCliente;
  let extrato: PageResponse<ExtratoLancamento>;
  try {
    [cliente, resumo, extrato] = await Promise.all([
      apiFetch<Cliente>(`/clientes/${numericId}`),
      apiFetch<ResumoCliente>(`/clientes/${numericId}/resumo`),
      apiFetch<PageResponse<ExtratoLancamento>>(`/clientes/${numericId}/extrato?page=${pagina - 1}&size=20`),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <ClientDetail cliente={cliente} resumo={resumo} extrato={extrato} hoje={today()} pagina={pagina} />
    </div>
  );
}
