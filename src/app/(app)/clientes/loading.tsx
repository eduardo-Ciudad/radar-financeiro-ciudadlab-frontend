export default function Loading() {
  return (
    <div className="mx-auto flex max-w-[1192px] animate-pulse flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <div className="flex justify-between gap-6">
        <div>
          <div className="h-4 w-40 rounded bg-black/[0.04]" />
          <div className="mt-3 h-12 w-52 rounded bg-black/[0.04]" />
        </div>
        <div className="h-11 w-64 rounded-full bg-black/[0.04]" />
      </div>
      <div className="h-[620px] rounded-2xl bg-black/[0.04]" />
    </div>
  );
}
