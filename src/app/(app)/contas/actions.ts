"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type { AtualizarContaInput, ContaPessoal, NovaContaInput, PagarContaInput } from "@/types/financeiro";

type Result =
  | { ok: true; data?: ContaPessoal }
  | { ok: false; message: string; fieldErrors?: { field: string; message: string }[] };
function fail(error: ApiError): Result {
  return { ok: false, message: error.detail ?? error.title, fieldErrors: error.fieldErrors };
}
function refresh() {
  revalidatePath("/contas");
  revalidatePath("/visao-geral");
}
export async function criarConta(input: NovaContaInput): Promise<Result> {
  try {
    const data = await apiFetch<ContaPessoal>("/pessoal", { method: "POST", body: JSON.stringify(input) });
    refresh();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function pagarConta(id: number, input: PagarContaInput): Promise<Result> {
  try {
    const data = await apiFetch<ContaPessoal>(`/pessoal/${id}/pagar`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
    refresh();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function desfazerPagamentoConta(id: number): Promise<Result> {
  try {
    const data = await apiFetch<ContaPessoal>(`/pessoal/${id}/desfazer-pagamento`, { method: "PATCH" });
    refresh();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function atualizarConta(id: number, input: AtualizarContaInput): Promise<Result> {
  try {
    const data = await apiFetch<ContaPessoal>(`/pessoal/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
    refresh();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
export async function excluirConta(id: number, escopo: "ESTA" | "PROXIMAS"): Promise<Result> {
  try {
    await apiFetch(`/pessoal/${id}?escopo=${escopo}`, { method: "DELETE" });
    refresh();
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return fail(error);
    throw error;
  }
}
