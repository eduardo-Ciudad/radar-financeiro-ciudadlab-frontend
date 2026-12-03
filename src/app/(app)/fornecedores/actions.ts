"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  CompraFornecedorInput,
  FornecedorInput,
  FornecedorResumo,
  LinhaExtratoFornecedor,
  PageResponse,
  PagamentoFornecedorInput,
  TipoExtratoFornecedor,
} from "@/types/financeiro";

type ActionResult =
  | { ok: true; id?: number }
  | { ok: false; message: string; fieldErrors?: { field: string; message: string }[] };

function failure(error: ApiError): ActionResult {
  return { ok: false, message: error.detail ?? error.title, fieldErrors: error.fieldErrors };
}

function refresh(id?: number, financial = false) {
  revalidatePath("/fornecedores");
  if (id) revalidatePath(`/fornecedores/${id}`);
  if (financial) {
    revalidatePath("/produtos");
    revalidatePath("/visao-geral");
  }
}

export async function criarFornecedor(input: FornecedorInput): Promise<ActionResult> {
  try {
    const result = await apiFetch<{ id: number }>("/fornecedores", {
      method: "POST",
      body: JSON.stringify(input),
    });
    refresh(result.id);
    return { ok: true, id: result.id };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function atualizarFornecedor(id: number, input: FornecedorInput): Promise<ActionResult> {
  try {
    await apiFetch(`/fornecedores/${id}`, { method: "PUT", body: JSON.stringify(input) });
    refresh(id);
    return { ok: true, id };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function inativarFornecedor(id: number): Promise<ActionResult> {
  try {
    await apiFetch(`/fornecedores/${id}`, { method: "DELETE" });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function reativarFornecedor(id: number): Promise<ActionResult> {
  try {
    await apiFetch(`/fornecedores/${id}/reativar`, { method: "POST", body: "{}" });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function buscarFornecedoresAtivos(
  termo: string,
): Promise<{ ok: true; data: FornecedorResumo[] } | { ok: false; message: string }> {
  try {
    const resultado = await apiFetch<{ fornecedores: { content: FornecedorResumo[] } }>(
      `/fornecedores/resumo?filtro=TODOS&busca=${encodeURIComponent(termo)}&page=0&size=8`,
    );
    return { ok: true, data: resultado.fornecedores.content.filter((fornecedor) => fornecedor.ativo) };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.detail ?? error.title };
    throw error;
  }
}

export async function registrarCompraFornecedor(
  id: number,
  input: CompraFornecedorInput,
): Promise<ActionResult> {
  try {
    await apiFetch(`/fornecedores/${id}/compras`, { method: "POST", body: JSON.stringify(input) });
    refresh(id, true);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function registrarPagamentoFornecedor(
  id: number,
  input: PagamentoFornecedorInput,
): Promise<ActionResult> {
  try {
    await apiFetch(`/fornecedores/${id}/pagamentos`, { method: "POST", body: JSON.stringify(input) });
    refresh(id, true);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function estornarLancamentoFornecedor(
  id: number,
  fornecedorId?: number,
  dataCompetencia?: string,
  descricao?: string,
): Promise<ActionResult> {
  try {
    await apiFetch(`/lancamentos-fornecedor/${id}/estornos`, {
      method: "POST",
      body: JSON.stringify({
        ...(dataCompetencia ? { dataCompetencia } : {}),
        ...(descricao ? { descricao } : {}),
      }),
    });
    refresh(fornecedorId, true);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function carregarExtratoFornecedor(
  id: number,
  tipo: TipoExtratoFornecedor,
  page: number,
): Promise<{ ok: true; data: PageResponse<LinhaExtratoFornecedor> } | { ok: false; message: string }> {
  try {
    return {
      ok: true,
      data: await apiFetch<PageResponse<LinhaExtratoFornecedor>>(
        `/fornecedores/${id}/extrato?tipo=${tipo}&page=${page}&size=20`,
      ),
    };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.detail ?? error.title };
    throw error;
  }
}
