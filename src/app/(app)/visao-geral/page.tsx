import type { Metadata } from "next";
import { EmptyPage } from "@/components/empty-page";

export const metadata: Metadata = { title: "Visão geral" };

export default function VisaoGeralPage() {
  return <EmptyPage eyebrow="Financeiro / Visão geral" title="Visão geral" description="Esta tela chega nas próximas partes." />;
}
