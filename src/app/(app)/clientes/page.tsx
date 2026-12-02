import type { Metadata } from "next";
import { EmptyPage } from "@/components/empty-page";

export const metadata: Metadata = { title: "Clientes" };

export default function ClientesPage() {
  return <EmptyPage eyebrow="Financeiro / Clientes" title="Clientes" description="Esta tela chega nas próximas partes." />;
}
