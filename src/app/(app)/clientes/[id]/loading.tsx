export default function Loading() {
  return (
    <div className="mx-auto flex max-w-[1192px] animate-pulse flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <div className="h-28 rounded-2xl bg-black/[0.04]" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-2xl bg-black/[0.04]" />
        <div className="h-72 rounded-2xl bg-black/[0.04]" />
      </div>
      <div className="h-[560px] rounded-2xl bg-black/[0.04]" />
    </div>
  );
}
