const decimalFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function changePercent(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatChange(value: number | null) {
  if (value === null) return { text: "sem base de comparação", direction: "neutral" as const };
  if (value > 0) return { text: `↑ ${decimalFormatter.format(Math.abs(value))}%`, direction: "up" as const };
  if (value < 0)
    return { text: `↓ ${decimalFormatter.format(Math.abs(value))}%`, direction: "down" as const };
  return { text: "0,0%", direction: "neutral" as const };
}

export function formatFullDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}
