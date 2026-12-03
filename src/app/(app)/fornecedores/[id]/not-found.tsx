import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-[1192px] flex-col items-center px-5 py-24 text-center md:px-12">
      <h1 className="font-heading text-5xl font-semibold">Fornecedor não encontrado</h1>
      <p className="mt-3 text-sm text-muted">Este fornecedor não existe ou foi removido.</p>
      <Link
        href="/fornecedores"
        className="focus-ring mt-6 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white"
      >
        Voltar para fornecedores
      </Link>
    </main>
  );
}
