import type { Metadata } from "next";
import { EmptyPage } from "@/components/empty-page";

export const metadata: Metadata = { title: "Vendas" };

export default function VendasPage() {
  return <EmptyPage eyebrow="Financeiro / Vendas" title="Vendas" description="Esta tela chega nas próximas partes." />;
}
