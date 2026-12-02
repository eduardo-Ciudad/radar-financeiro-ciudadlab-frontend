export function MonthSummary({ mes, texto }: { mes: string; texto: string }) {
  const label = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(
    new Date(`${mes}-01T12:00:00Z`),
  );
  return (
    <section className="rounded-2xl border border-card-border bg-card px-8 py-7">
      <span className="label text-accent">Resumo de {label}</span>
      <p className="mt-3 max-w-4xl font-heading text-[27px] leading-[1.3] font-semibold tracking-tight">
        {texto}
      </p>
    </section>
  );
}
