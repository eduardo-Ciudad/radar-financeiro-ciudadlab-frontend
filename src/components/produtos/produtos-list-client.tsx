"use client";
import Link from "next/link";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatMargem, formatQuantidade } from "@/lib/produtos";
import { formatMoney, toNumber } from "@/lib/money";
import type { FiltroProdutos, ProdutosResumo, ProdutoResumo } from "@/types/financeiro";
import { ProdutoFormModal } from "@/components/produtos/produto-form-modal";
import { SkeletonRows } from "@/components/skeleton";
import { useNavegacao } from "@/lib/use-navegacao";
const filters: [FiltroProdutos, string, keyof ProdutosResumo["contagem"]][] = [
  ["TODOS", "Todos", "todos"],
  ["REPOR", "Repor", "repor"],
  ["SEM_CUSTO", "Sem custo", "semCusto"],
  ["INATIVOS", "Inativos", "inativos"],
];
export function ProdutosListClient({
  resumo,
  filtro,
  busca,
  pagina,
  abrirModal,
}: {
  resumo: ProdutosResumo;
  filtro: FiltroProdutos;
  busca: string;
  pagina: number;
  abrirModal: boolean;
}) {
  const { navegar, pendente } = useNavegacao();
  const router = useRouter();
  const [modal, setModal] = useState(abrirModal);
  const [toast, setToast] = useState("");
  const [filtroOtimista, setFiltroOtimista] = useState(filtro);
  const filtroAtivo = pendente ? filtroOtimista : filtro;
  const query = (next: Record<string, string>) => {
    const params = new URLSearchParams({
      ...(filtro !== "TODOS" ? { filtro } : {}),
      ...(busca ? { busca } : {}),
      ...(pagina > 0 ? { page: String(pagina) } : {}),
      ...next,
    });
    if (params.get("filtro") === "TODOS") params.delete("filtro");
    navegar(`/produtos${params.toString() ? `?${params}` : ""}`, { replace: true });
  };
  const success = (message: string) => {
    setModal(false);
    setToast(message);
    router.refresh();
    window.setTimeout(() => setToast(""), 3200);
  };
  const repor = resumo.indicadores.semEstoque + resumo.indicadores.estoqueBaixo;
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] text-muted">Financeiro / Produtos e estoque</p>
          <h1 className="mt-1 font-heading text-[46px] leading-[1.05] font-semibold tracking-tight">
            Produtos e estoque
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {resumo.contagem.todos} produtos ativos
            {repor > 0 && (
              <>
                {" "}
                · <span className="text-[#B45309]">{repor} precisam de reposição</span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal(true)}
          className="focus-ring flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white"
        >
          Novo produto
        </button>
      </header>
      <section
        className={`grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 transition-opacity ${pendente ? "opacity-50" : ""}`}
      >
        {[
          [
            "Estoque a preço de custo",
            resumo.indicadores.valorCusto,
            "O que você pagou pelo que está parado",
          ],
          ["Estoque a preço de venda", resumo.indicadores.valorVenda, "Se vender tudo pelo preço de tabela"],
          [
            "Lucro potencial",
            resumo.indicadores.lucroPotencial,
            resumo.indicadores.produtosSemCusto > 0
              ? `${resumo.indicadores.produtosSemCusto} produto(s) sem custo fica(m) fora da conta`
              : "Se vender tudo pelo preço de tabela",
          ],
          [
            "Precisam de reposição",
            String(repor),
            `${resumo.indicadores.semEstoque} sem estoque · ${resumo.indicadores.estoqueBaixo} abaixo do mínimo`,
          ],
        ].map(([title, value, note]) => (
          <div key={title} className="rounded-2xl border border-card-border bg-card p-5">
            <p className="label">{title}</p>
            <p className="mt-3 text-[30px] font-semibold tabular-nums">
              {title === "Precisam de reposição" ? value : formatMoney(toNumber(value))}
            </p>
            <p
              className={`mt-1 text-[13px] ${title === "Precisam de reposição" && repor > 0 ? "text-[#B45309]" : "text-muted"}`}
            >
              {note}
            </p>
          </div>
        ))}
      </section>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7" aria-busy={pendente}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filtrar produtos"
            className="flex flex-wrap gap-1 rounded-full bg-surface p-1"
          >
            {filters.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filtroAtivo === key}
                onClick={() => {
                  setFiltroOtimista(key);
                  query({ filtro: key, page: "0" });
                }}
                className={`focus-ring flex h-9 items-center gap-2 rounded-full border px-4 text-sm ${filtroAtivo === key ? "border-card-border bg-card font-semibold" : "border-transparent bg-transparent text-[#5A5A5A]"}`}
              >
                <span>{label}</span>
                <span className={key === "REPOR" ? "font-semibold text-[#B45309]" : "text-muted"}>
                  {resumo.contagem[count]}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block w-full md:w-[280px]">
            <span className="sr-only">Buscar produto</span>
            <Search
              size={17}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
              defaultValue={busca}
              placeholder="Buscar produto"
              onChange={(event) => {
                const input = event.currentTarget;
                const old = Number(input.dataset.timer);
                if (old) window.clearTimeout(old);
                input.dataset.timer = String(
                  window.setTimeout(() => query({ busca: input.value, page: "0" }), 300),
                );
              }}
              className="focus-ring h-11 w-full rounded-full border border-black/14 bg-white pl-[42px] pr-4 text-sm outline-none"
            />
          </label>
        </div>
        {pendente ? (
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[760px]">
              <SkeletonRows
                rows={Math.min(Math.max(resumo.produtos.content.length, 6), 8)}
                columns="minmax(0,2.2fr) 100px 100px 84px 150px 120px 20px"
                delayed
              />
            </div>
          </div>
        ) : resumo.produtos.content.length ? (
          <>
            <div className="mt-5 overflow-x-auto">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-[minmax(0,2.2fr)_100px_100px_84px_150px_120px_20px] gap-4 border-b border-divider bg-[#FAF8F4] px-6 py-3 label">
                  <span>Produto</span>
                  <span className="text-right">Custo</span>
                  <span className="text-right">Venda</span>
                  <span className="text-right">Margem</span>
                  <span className="text-right">Estoque</span>
                  <span className="text-right">Valor parado</span>
                  <span />
                </div>
                {resumo.produtos.content.map((produto) => (
                  <ProdutoRow key={produto.id} produto={produto} />
                ))}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4 text-sm text-muted">
              <span>Ordenado pelo que precisa de reposição primeiro. Margem = (venda − custo) ÷ venda.</span>
              <span className="flex gap-2">
                {pagina > 0 && (
                  <button
                    type="button"
                    onClick={() => query({ page: String(pagina - 1) })}
                    className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
                  >
                    ‹
                  </button>
                )}
                {pagina + 1 < resumo.produtos.totalPages && (
                  <button
                    type="button"
                    onClick={() => query({ page: String(pagina + 1) })}
                    className="focus-ring flex size-11 items-center justify-center rounded-full border border-black/14"
                  >
                    ›
                  </button>
                )}
              </span>
            </div>
          </>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <p className="text-sm text-muted">
              {resumo.contagem.todos === 0 && filtro === "TODOS" && !busca
                ? "Nenhum produto cadastrado."
                : busca
                  ? "Nenhum produto encontrado."
                  : "Nenhum produto neste filtro."}
            </p>
            {resumo.contagem.todos === 0 && filtro === "TODOS" && !busca && (
              <button
                type="button"
                onClick={() => setModal(true)}
                className="focus-ring mt-4 h-11 rounded-full bg-accent px-5 text-sm font-semibold text-white"
              >
                Cadastre o primeiro produto
              </button>
            )}
          </div>
        )}
      </section>
      <div className="fixed right-5 bottom-5 z-40" aria-live="polite">
        {toast && (
          <div
            role="status"
            className="rounded-xl border border-card-border bg-white px-4 py-3 text-sm font-semibold"
          >
            {toast}
          </div>
        )}
      </div>
      {modal && (
        <ProdutoFormModal
          onClose={() => {
            setModal(false);
            query({});
          }}
          onSuccess={success}
        />
      )}
    </>
  );
}
function ProdutoRow({ produto }: { produto: ProdutoResumo }) {
  const situacao =
    produto.situacao === "SEM_ESTOQUE" ? "Sem estoque" : produto.situacao === "BAIXO" ? "Baixo" : null;
  return (
    <Link
      href={`/produtos/${produto.id}`}
      className="focus-ring grid min-h-[66px] grid-cols-[minmax(0,2.2fr)_100px_100px_84px_150px_120px_20px] items-center gap-4 border-b border-divider px-6 text-sm last:border-0"
    >
      <span>
        <strong className="block">{produto.nome}</strong>
        <span className={`text-xs ${produto.precoCusto == null ? "text-[#B45309]" : "text-muted"}`}>
          {produto.precoCusto == null ? "Sem preço de custo" : produto.descricao || null}
        </span>
      </span>
      <span className="text-right tabular-nums">
        {produto.precoCusto == null ? "—" : formatMoney(toNumber(produto.precoCusto))}
      </span>
      <span className="text-right tabular-nums">{formatMoney(toNumber(produto.precoVenda))}</span>
      <span className="text-right">{formatMargem(produto.margemLucro)}</span>
      <span className="text-right tabular-nums">
        {formatQuantidade(produto.quantidade)}{" "}
        {situacao && (
          <span
            className={`ml-1 rounded-full px-2 py-1 text-xs font-semibold ${produto.situacao === "SEM_ESTOQUE" ? "bg-[#B45309]/[.1] text-[#92400E]" : "bg-[#B45309]/[.1] text-[#92400E]"}`}
          >
            {situacao}
          </span>
        )}
        {!produto.ativo && (
          <span className="ml-1 rounded-full bg-black/[.06] px-2 py-1 text-xs text-muted">Inativo</span>
        )}
      </span>
      <span className="text-right tabular-nums">
        {produto.valorCusto == null ? "—" : formatMoney(toNumber(produto.valorCusto))}
      </span>
      <span className="text-xl text-muted">→</span>
    </Link>
  );
}
