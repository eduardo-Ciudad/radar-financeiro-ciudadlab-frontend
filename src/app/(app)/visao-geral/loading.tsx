export default function Loading() {
  return (
    <div className="mx-auto flex max-w-[1192px] animate-pulse flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="h-4 w-40 rounded bg-black/[0.04]" />
          <div className="mt-3 h-12 w-64 rounded bg-black/[0.04]" />
          <div className="mt-3 h-4 w-48 rounded bg-black/[0.04]" />
        </div>
        <div className="h-11 w-96 rounded-full bg-black/[0.04]" />
      </div>
      <div className="h-36 rounded-2xl bg-black/[0.04]" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-black/[0.04]" />
        ))}
      </div>
      <div className="h-[310px] rounded-2xl bg-black/[0.04]" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-6">
        <div className="h-[360px] rounded-2xl bg-black/[0.04]" />
        <div className="h-[360px] rounded-2xl bg-black/[0.04]" />
      </div>
    </div>
  );
}
