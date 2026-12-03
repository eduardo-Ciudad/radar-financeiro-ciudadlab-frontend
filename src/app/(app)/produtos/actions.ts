"use server";
import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type { AjusteEstoqueInput, PageResponse, ProdutoInput, MovimentacaoEstoque } from "@/types/financeiro";
type Result =
  | { ok: true; id?: number }
  | { ok: false; message: string; fieldErrors?: { field: string; message: string }[] };
function fail(error: ApiError): Result {
  return { ok: false, message: error.detail ?? error.title, fieldErrors: error.fieldErrors };
}
function refresh(id?: number) {
  revalidatePath("/produtos");
  if (id) revalidatePath(`/produtos/${id}`);
}
export async function criarProduto(input: ProdutoInput): Promise<Result> {
  try {
    const result = await apiFetch<{ id: number }>("/produtos", {
      method: "POST",
      body: JSON.stringify(input),
    });
    refresh(result.id);
    return { ok: true, id: result.id };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function atualizarProduto(id: number, input: ProdutoInput): Promise<Result> {
  try {
    await apiFetch(`/produtos/${id}`, { method: "PUT", body: JSON.stringify(input) });
    refresh(id);
    return { ok: true, id };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function inativarProduto(id: number): Promise<Result> {
  try {
    await apiFetch(`/produtos/${id}`, { method: "DELETE" });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function reativarProduto(id: number): Promise<Result> {
  try {
    await apiFetch(`/produtos/${id}/reativar`, { method: "POST", body: "{}" });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function ajustarEstoque(id: number, input: AjusteEstoqueInput): Promise<Result> {
  try {
    await apiFetch(`/produtos/${id}/estoque/ajustes`, { method: "POST", body: JSON.stringify(input) });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function carregarMovimentacoes(
  id: number,
  page: number,
): Promise<{ ok: true; data: PageResponse<MovimentacaoEstoque> } | { ok: false; message: string }> {
  try {
    return {
      ok: true,
      data: await apiFetch<PageResponse<MovimentacaoEstoque>>(
        `/produtos/${id}/movimentacoes?page=${page}&size=20`,
      ),
    };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.detail ?? error.title };
    throw error;
  }
}
