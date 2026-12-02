import type { Metadata } from "next";
import { EmptyPage } from "@/components/empty-page";

export const metadata: Metadata = { title: "Produtos e estoque" };

export default function ProdutosPage() {
  return <EmptyPage eyebrow="Financeiro / Produtos e estoque" title="Produtos e estoque" description="Esta tela chega nas próximas partes." />;
}
