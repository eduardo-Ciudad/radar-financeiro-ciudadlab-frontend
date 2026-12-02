import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/backend-fetch";
import { ACCESS_COOKIE } from "@/lib/session";
import type { ApiErrorBody } from "@/lib/session";

export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly detail?: string;
  readonly fieldErrors?: { field: string; message: string }[];

  constructor(
    status: number,
    title: string,
    detail?: string,
    fieldErrors?: { field: string; message: string }[],
  ) {
    super(detail ?? title);
    this.name = "ApiError";
    this.status = status;
    this.title = title;
    this.detail = detail;
    this.fieldErrors = fieldErrors;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const startedAt = performance.now();
  const method = init.method ?? "GET";
  let status: number | string = "ERROR";
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;

  if (!token) redirect("/login");

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  try {
    const response = await backendFetch(path, { ...init, headers, cache: init.cache ?? "no-store" });
    status = response.status;

    if (response.status === 401) redirect("/api/session?expired=1");
    if (!response.ok) {
      const error = (await response.json().catch(() => ({}))) as ApiErrorBody;
      throw new ApiError(
        response.status,
        error.error ?? response.statusText ?? "Erro na API",
        error.message,
        error.fieldErrors ?? undefined,
      );
    }

    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  } finally {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[api] ${method} ${path} ${status} ${(performance.now() - startedAt).toFixed(1)}ms`);
    }
  }
}
