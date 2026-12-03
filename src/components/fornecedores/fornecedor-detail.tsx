"use client";

import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inativarFornecedor, reativarFornecedor } from "@/app/(app)/fornecedores/actions";
import { ModalShell, buttonPrimary } from "@/components/clientes/modal-shell";
import { CompraFornecedorModal } from "@/components/fornecedores/compra-fornecedor-modal";
import { ExtratoFornecedor } from "@/components/fornecedores/extrato-fornecedor";
import { FornecedorFormModal } from "@/components/fornecedores/fornecedor-form-modal";
import { PagamentoFornecedorModal } from "@/components/fornecedores/pagamento-fornecedor-modal";
import { iniciais, textoSituacao } from "@/lib/fornecedores";
import { formatMoney, toNumber } from "@/lib/money";
import type {
  FornecedorDetalhe,
  LinhaExtratoFornecedor,
  PageResponse,
  TipoExtratoFornecedor,
} from "@/types/financeiro";

export function FornecedorDetail({
  fornecedor,
  extrato,
  tipo,
  pagina,
}: {
  fornecedor: FornecedorDetalhe;
  extrato: PageResponse<LinhaExtratoFornecedor>;
  tipo: TipoExtratoFornecedor;
  pagina: number;
}) {
  const router = useRouter();
  const [modal, setModal] = useState<"edit" | "payment" | "purchase" | "deactivate" | null>(null);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const saldo = toNumber(fornecedor.saldo);
  const situacao = textoSituacao(saldo);
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  function mutate(action: () => Promise<{ ok: boolean; message?: string }>) {
    setError("");
    startTransition(async () => {
      const result = await action();
      if (!result.ok) return setError(result.message ?? "Não foi possível concluir a ação.");
      setModal(null);
      router.refresh();
    });
  }
  const statusChip =
    situacao === "Você deve"
      ? "bg-[#B45309]/[0.1] text-[#92400E]"
      : situacao === "Crédito"
        ? "bg-accent-light text-accent"
        : "bg-[#15803D]/[0.09] text-[#15803D]";
  const frase =
    fornecedor.ultimaCompraData || fornecedor.ultimoPagamentoData
      ? `A última ${fornecedor.ultimaCompraData ? `compra foi em ${fornecedor.ultimaCompraData.slice(8, 10)}/${fornecedor.ultimaCompraData.slice(5, 7)}` : "compra ainda não aconteceu"}${fornecedor.ultimoPagamentoData ? ` e o último pagamento, de ${formatMoney(toNumber(fornecedor.ultimoPagamentoValor))}, em ${fornecedor.ultimoPagamentoData.slice(8, 10)}/${fornecedor.ultimoPagamentoData.slice(5, 7)}.` : "."}`
      : "Nenhuma compra ainda.";
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-end gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#F0EBE1] text-xl font-bold text-[#6B6B6B]">
            {iniciais(fornecedor.nome)}
          </div>
          <div>
            <p className="text-[13px] text-muted">
              <Link href="/fornecedores" className="hover:text-primary">
                Financeiro / Fornecedores
              </Link>{" "}
              / {fornecedor.nome}
            </p>
            <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
              {fornecedor.nome}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="Mais ações"
              onClick={() => setMenu((value) => !value)}
              className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14 bg-white"
            >
              <MoreHorizontal size={19} />
            </button>
            {menu && (
              <div className="absolute right-0 z-10 mt-2 w-48 rounded-xl border border-card-border bg-white p-1">
                {fornecedor.ativo ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      setModal("deactivate");
                    }}
                    className="focus-ring flex min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-[#92400E] hover:bg-[#B45309]/[0.06]"
                  >
                    Inativar fornecedor
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      mutate(() => reativarFornecedor(fornecedor.id));
                    }}
                    className="focus-ring flex min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-[#15803D] hover:bg-[#15803D]/[0.06]"
                  >
                    Reativar fornecedor
                  </button>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setModal("edit")}
            className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold"
          >
            Editar
          </button>
          {fornecedor.ativo && saldo > 0 && (
            <button
              type="button"
              onClick={() => setModal("payment")}
              className="focus-ring flex h-11 items-center rounded-full border border-black/14 bg-white px-5 text-sm font-semibold"
            >
              Registrar pagamento
            </button>
          )}
          {fornecedor.ativo && (
            <button type="button" onClick={() => setModal("purchase")} className={buttonPrimary}>
              Nova compra
            </button>
          )}
        </div>
      </header>
      {!fornecedor.ativo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF8F4] px-4 py-3 text-sm">
          <span>Fornecedor inativo: não recebe novas compras nem pagamentos</span>
          <button
            type="button"
            onClick={() => mutate(() => reativarFornecedor(fornecedor.id))}
            className="font-semibold text-[#15803D]"
          >
            Reativar
          </button>
        </div>
      )}
      {error && modal !== "deactivate" && (
        <p role="alert" className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
          {error}
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <span className="label">{situacao}</span>
          <div className="mt-3 flex items-center gap-3">
            <strong
              className={`text-[52px] leading-none font-semibold tracking-tight tabular-nums ${situacao === "Você deve" ? "text-[#B45309]" : situacao === "Crédito" ? "text-accent" : ""}`}
            >
              {formatMoney(Math.abs(saldo))}
            </strong>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusChip}`}>
              {situacao === "Crédito" ? "a seu favor" : situacao}
            </span>
          </div>
          <p className="mt-4 text-sm text-muted">{frase}</p>
          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-divider pt-5">
            <Metric label="Comprado no total" value={fornecedor.compradoTotal} />
            <Metric label="Pago no total" value={fornecedor.pagoTotal} />
            <Metric label="Compras" value={String(fornecedor.quantidadeCompras)} plain />
          </div>
        </section>
        <section className="rounded-2xl border border-card-border bg-card p-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-3xl font-semibold">Contato</h2>
            <button
              type="button"
              onClick={() => setModal("edit")}
              className="focus-ring min-h-11 rounded-full border border-black/14 px-4 text-sm font-semibold"
            >
              Editar
            </button>
          </div>
          <div className="mt-5 space-y-4 text-sm">
            {fornecedor.documento && <Data label="CNPJ/CPF" value={fornecedor.documento} />}
            {fornecedor.telefone && (
              <Data label="Telefone" value={fornecedor.telefone} href={`tel:${fornecedor.telefone}`} />
            )}
            {fornecedor.email && (
              <Data label="E-mail" value={fornecedor.email} href={`mailto:${fornecedor.email}`} />
            )}
            {fornecedor.observacao && (
              <div className="rounded-xl bg-[#FAF8F4] px-3 py-3">
                <span className="block text-xs text-muted">Observação</span>
                <span className="mt-1 block whitespace-pre-wrap">{fornecedor.observacao}</span>
              </div>
            )}
            {!fornecedor.documento && !fornecedor.telefone && !fornecedor.email && !fornecedor.observacao && (
              <span className="text-muted">Sem dados de contato</span>
            )}
          </div>
        </section>
      </div>
      <ExtratoFornecedor
        key={`${tipo}-${pagina}-${extrato.totalElements}-${extrato.content[0]?.id ?? 0}`}
        fornecedorId={fornecedor.id}
        initial={extrato}
        tipo={tipo}
        pagina={pagina}
      />
      {modal === "edit" && (
        <FornecedorFormModal
          fornecedor={fornecedor}
          onClose={() => setModal(null)}
          onSuccess={() => router.refresh()}
        />
      )}
      {modal === "purchase" && (
        <CompraFornecedorModal
          fornecedor={fornecedor}
          hoje={new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date())}
          onClose={() => setModal(null)}
          onSuccess={() => router.refresh()}
        />
      )}
      {modal === "payment" && (
        <PagamentoFornecedorModal
          fornecedor={fornecedor}
          hoje={new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date())}
          onClose={() => setModal(null)}
          onSuccess={() => router.refresh()}
        />
      )}
      {modal === "deactivate" && (
        <ModalShell title="Inativar fornecedor" onClose={() => setModal(null)}>
          <p className="text-sm leading-6 text-muted">
            Inativar este fornecedor? Ele não receberá novas compras nem pagamentos.
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="focus-ring h-11 rounded-full border border-black/14 px-5 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => mutate(() => inativarFornecedor(fornecedor.id))}
              className="focus-ring h-11 rounded-full bg-[#B45309] px-5 text-sm font-semibold text-white"
            >
              {pending ? "Inativando…" : "Inativar fornecedor"}
            </button>
          </div>
        </ModalShell>
      )}
    </>
  );
}

function Metric({ label, value, plain = false }: { label: string; value: string; plain?: boolean }) {
  return (
    <div>
      <span className="block text-xs text-muted">{label}</span>
      <strong className="mt-1 block tabular-nums text-sm">
        {plain ? value : formatMoney(toNumber(value))}
      </strong>
    </div>
  );
}
function Data({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div>
      <span className="block text-xs text-muted">{label}</span>
      {href ? (
        <a href={href} className="mt-1 block font-medium text-accent">
          {value}
        </a>
      ) : (
        <span className="mt-1 block font-medium">{value}</span>
      )}
    </div>
  );
}
