"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type { ClienteInput, FormaPagamentoEntrada, PageResponse, Produto } from "@/types/financeiro";
import type { RegistrarVendaInput } from "@/types/financeiro";

type ActionResult =
  | { ok: true; id?: number }
  | { ok: false; message: string; fieldErrors?: { field: string; message: string }[] };
function failure(error: ApiError): ActionResult {
  return { ok: false, message: error.detail ?? error.title, fieldErrors: error.fieldErrors };
}
function refresh(id?: number) {
  revalidatePath("/clientes");
  revalidatePath("/visao-geral");
  if (id) revalidatePath(`/clientes/${id}`);
}

export async function criarCliente(input: ClienteInput): Promise<ActionResult> {
  try {
    const cliente = await apiFetch<{ id: number }>("/clientes", {
      method: "POST",
      body: JSON.stringify(input),
    });
    refresh(cliente.id);
    return { ok: true, id: cliente.id };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}
export async function atualizarCliente(id: number, input: ClienteInput): Promise<ActionResult> {
  try {
    await apiFetch(`/clientes/${id}`, { method: "PUT", body: JSON.stringify(input) });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}
export async function inativarCliente(id: number): Promise<ActionResult> {
  try {
    await apiFetch(`/clientes/${id}`, { method: "DELETE" });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}
export async function registrarPagamento(
  id: number,
  input: {
    valor: number;
    dataCompetencia: string;
    formaPagamento: FormaPagamentoEntrada;
    descricao?: string;
  },
): Promise<ActionResult> {
  try {
    await apiFetch(`/clientes/${id}/pagamentos`, { method: "POST", body: JSON.stringify(input) });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}
export async function registrarCompra(
  id: number,
  input: {
    itens: { produtoId: number; quantidade: number; precoUnitario: number }[];
    dataCompetencia: string;
    descricao?: string;
  },
): Promise<ActionResult> {
  try {
    await apiFetch(`/clientes/${id}/compras`, { method: "POST", body: JSON.stringify(input) });
    refresh(id);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}
export async function estornarLancamento(id: number, clienteId?: number): Promise<ActionResult> {
  try {
    await apiFetch(`/lancamentos/${id}/estornos`, { method: "POST", body: "{}" });
    refresh(clienteId);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}
export async function buscarProdutos(
  termo: string,
): Promise<{ ok: true; data: PageResponse<Produto> } | { ok: false; message: string }> {
  try {
    return {
      ok: true,
      data: await apiFetch<PageResponse<Produto>>(`/produtos?nome=${encodeURIComponent(termo)}&size=8`),
    };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.detail ?? error.title };
    throw error;
  }
}

export async function registrarVenda(input: RegistrarVendaInput): Promise<ActionResult> {
  try {
    const venda = await apiFetch<{ id: number; clienteId?: number }>("/vendas", {
      method: "POST",
      body: JSON.stringify(input),
    });
    refresh(venda.clienteId);
    revalidatePath("/vendas");
    revalidatePath("/visao-geral");
    revalidatePath("/clientes");
    return { ok: true, id: venda.id };
  } catch (error) {
    if (error instanceof ApiError) return failure(error);
    throw error;
  }
}

export async function buscarClientes(
  termo: string,
): Promise<
  | { ok: true; data: PageResponse<import("@/types/financeiro").ClienteResumo> }
  | { ok: false; message: string }
> {
  try {
    return {
      ok: true,
      data: await apiFetch<PageResponse<import("@/types/financeiro").ClienteResumo>>(
        `/clientes/resumo?busca=${encodeURIComponent(termo)}&size=8`,
      ),
    };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, message: error.detail ?? error.title };
    throw error;
  }
}
