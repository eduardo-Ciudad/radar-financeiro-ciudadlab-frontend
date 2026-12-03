import type { Metadata } from "next";
import { Suspense } from "react";
import { apiFetch } from "@/lib/api";
import { montarResumoDoMes } from "@/lib/resumo-do-mes";
import type { Dashboard, ResumoDiario, ResumoMensal, ResumoMes } from "@/types/financeiro";
import { DebtorsCard } from "@/components/visao-geral/debtors-card";
import { VisaoGeralHeader } from "@/components/visao-geral/header";
import { KpiCards } from "@/components/visao-geral/kpi-cards";
import { MonthSummary } from "@/components/visao-geral/month-summary";
import { TodayCard } from "@/components/visao-geral/today-card";
import { MonthlyBarsChart } from "@/components/monthly-bars-chart";
import { VisaoGeralConteudoSkeleton } from "@/components/visao-geral/conteudo-skeleton";

export const metadata: Metadata = { title: "Visão geral" };
const saoPauloKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
function today() {
  return saoPauloKey.format(new Date());
}
function validMonth(value: string | undefined): value is string {
  return !!value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}
function shiftMonth(mes: string, amount: number) {
  const [year, month] = mes.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + amount, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
function monthLabel(mes: string) {
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${mes}-01T12:00:00Z`),
  );
}

export default async function VisaoGeralPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const params = await searchParams;
  const atual = today().slice(0, 7);
  const mes = validMonth(params.mes) && params.mes <= atual ? params.mes : atual;
  return (
    <div className="mx-auto flex max-w-[1192px] flex-col gap-6 px-5 py-6 md:px-12 md:py-10">
      <VisaoGeralHeader
        mes={mes}
        mesAtual={atual}
        mesLabel={monthLabel(mes)}
        anterior={shiftMonth(mes, -1)}
        proximo={shiftMonth(mes, 1)}
      />
      <Suspense key={mes} fallback={<VisaoGeralConteudoSkeleton />}>
        <VisaoGeralConteudo mes={mes} atual={atual} />
      </Suspense>
    </div>
  );
}

async function VisaoGeralConteudo({ mes, atual }: { mes: string; atual: string }) {
  const [resumo, dashboard, diario, mensal] = await Promise.all([
    apiFetch<ResumoMes>(`/dashboard/resumo-mes?mes=${mes}`),
    apiFetch<Dashboard>("/dashboard"),
    apiFetch<ResumoDiario>(`/dashboard/resumo-diario?data=${today()}`),
    apiFetch<ResumoMensal[]>(`/lancamentos/resumo-mensal?de=${shiftMonth(mes, -6)}&ate=${mes}`),
  ]);
  return (
    <>
      <MonthSummary mes={mes} texto={montarResumoDoMes(resumo, mes === atual)} />
      <KpiCards resumo={resumo} />
      <MonthlyBarsChart items={mensal} selected={mes} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] items-start gap-6">
        <DebtorsCard dashboard={dashboard} />
        <TodayCard resumo={diario} />
      </div>
    </>
  );
}
