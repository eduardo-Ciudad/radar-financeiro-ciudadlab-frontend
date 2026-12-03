import type { Metadata } from "next";
import { EmptyPage } from "@/components/empty-page";

export const metadata: Metadata = { title: "Fornecedores" };

export default function FornecedoresPage() {
  return (
    <EmptyPage
      eyebrow="Financeiro / Fornecedores"
      title="Fornecedores"
      description="Esta tela chega nas próximas partes."
    />
  );
}
