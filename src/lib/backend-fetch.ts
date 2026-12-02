import "server-only";

const DEFAULT_API_URL = "http://localhost:8080";

export function backendFetch(path: string, init: RequestInit = {}) {
  const apiUrl = (process.env.FINANCEIRO_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "");

  if (process.env.NODE_ENV === "production" && !apiUrl.startsWith("https://")) {
    throw new Error("FINANCEIRO_API_URL deve usar HTTPS no ambiente de produção.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return fetch(`${apiUrl}${normalizedPath}`, {
    ...init,
    cache: init.cache ?? "no-store",
  });
}
