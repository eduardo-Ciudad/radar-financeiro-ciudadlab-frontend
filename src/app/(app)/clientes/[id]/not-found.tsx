import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[1192px] items-center justify-center px-5 py-24 md:px-12">
      <div className="text-center">
        <span className="label text-accent">Clientes</span>
        <h1 className="mt-3 font-heading text-4xl font-semibold">Cliente não encontrado</h1>
        <p className="mt-3 text-sm text-muted">O cliente que você procura não existe ou foi removido.</p>
        <Link
          href="/clientes"
          className="focus-ring mt-6 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white"
        >
          Voltar para clientes
        </Link>
      </div>
    </div>
  );
}
