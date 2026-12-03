import type { Metadata } from "next";
import { EmptyPage } from "@/components/empty-page";

export const metadata: Metadata = { title: "Contas a pagar" };

export default function ContasPage() {
  return (
    <EmptyPage
      eyebrow="Financeiro / Contas a pagar"
      title="Contas a pagar"
      description="Esta tela chega nas próximas partes."
    />
  );
}
