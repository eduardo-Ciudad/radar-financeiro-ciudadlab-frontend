import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-[700px] px-5 py-20 text-center">
      <h1 className="font-heading text-5xl font-semibold">Produto não encontrado</h1>
      <p className="mt-3 text-muted">Esse produto não existe ou foi removido.</p>
      <Link
        href="/produtos"
        className="focus-ring mt-6 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white"
      >
        Voltar para produtos
      </Link>
    </div>
  );
}
