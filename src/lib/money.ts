export function toNumber(value: string | null | undefined): number {
  if (!value) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export function parseMoneyInput(texto: string): number {
  const semEspacos = texto.replace(/\s/g, "").replace(/R\$/gi, "");
  const normalizado = semEspacos.includes(",") ? semEspacos.replace(/\./g, "").replace(",", ".") : semEspacos;
  const parsed = Number(normalizado);
  return Number.isFinite(parsed) ? parsed : 0;
}
