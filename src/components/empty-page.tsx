type Props = { eyebrow: string; title: string; description: string };

export function EmptyPage({ eyebrow, title, description }: Props) {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-64px)] max-w-[1192px] flex-col px-5 py-6 md:min-h-dvh md:px-12 md:py-10">
      <header>
        <p className="text-[13px] text-muted">{eyebrow}</p>
        <h1 className="mt-2 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">{title}</h1>
      </header>
      <section className="mt-7 flex min-h-[360px] flex-1 items-center justify-center rounded-2xl border border-card-border bg-card px-6 text-center sm:px-10">
        <div className="max-w-md">
          <span className="label text-accent">Financeiro</span>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight">
            Estamos preparando este espaço.
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
        </div>
      </section>
    </div>
  );
}
