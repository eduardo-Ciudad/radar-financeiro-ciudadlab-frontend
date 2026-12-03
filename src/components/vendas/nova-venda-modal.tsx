"use client";
import { useEffect, useState, useTransition } from "react";
import { buscarClientes, registrarVenda } from "@/app/(app)/clientes/actions";
import { ItensVenda, type VendaItemForm } from "@/components/shared/itens-venda";
import { ModalShell, buttonPrimary, fieldClass } from "@/components/clientes/modal-shell";
import { formatMoney, toNumber } from "@/lib/money";
import type { ClienteResumo } from "@/types/financeiro";
import { Skeleton } from "@/components/skeleton";

export function NovaVendaModal({
  hoje,
  onClose,
  onSuccess,
}: {
  hoje: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [term, setTerm] = useState("");
  const [clientes, setClientes] = useState<ClienteResumo[]>([]);
  const [termoBuscado, setTermoBuscado] = useState("");
  const [cliente, setCliente] = useState<ClienteResumo | null>(null);
  const [items, setItems] = useState<VendaItemForm[]>([]);
  const [forma, setForma] = useState<"PIX" | "DINHEIRO" | "CARTAO" | "FIADO">("PIX");
  const [data, setData] = useState(hoje);
  const [observacao, setObservacao] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    if (!term.trim()) return;
    const timer = window.setTimeout(
      () =>
        buscarClientes(term).then((result) => {
          setClientes(result.ok ? result.data.content.filter((item) => item.ativo) : []);
          setTermoBuscado(term);
        }),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [term]);
  const buscando = term.trim() !== "" && termoBuscado !== term;
  const total = items.reduce((sum, item) => sum + item.quantidade * item.preco, 0);
  const estoqueExcedido = items.some((item) => item.quantidade > toNumber(item.quantidadeAtual));
  const bloqueado = !items.length || total <= 0 || estoqueExcedido || (forma === "FIADO" && !cliente);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (bloqueado) return;
    setError("");
    startTransition(async () => {
      const result = await registrarVenda({
        ...(cliente ? { clienteId: cliente.id } : {}),
        itens: items.map((item) => ({
          produtoId: item.id,
          quantidade: item.quantidade,
          precoUnitario: item.preco,
        })),
        formaPagamento: forma,
        dataCompetencia: data,
        ...(observacao.trim() ? { descricao: observacao.trim() } : {}),
      });
      if (!result.ok) return setError(result.message);
      onClose();
      onSuccess("Venda registrada");
    });
  }
  return (
    <ModalShell title="Nova venda" onClose={onClose}>
      <p className="-mt-3 mb-5 text-sm text-muted">Baixa o estoque na hora</p>
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold">Cliente</label>
          <button
            type="button"
            onClick={() => {
              setCliente(null);
              setTerm("");
            }}
            className={`focus-ring mt-1.5 flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-left text-sm ${cliente ? "border-accent-border" : "border-black/14"}`}
          >
            <span>
              {cliente ? (
                <>
                  <strong>{cliente.nome}</strong>
                  <span className="ml-2 text-xs text-muted">
                    {cliente.situacao === "DEVEDOR"
                      ? "Devendo"
                      : cliente.situacao === "CREDOR"
                        ? "Crédito"
                        : "Em dia"}
                  </span>
                </>
              ) : (
                "Sem cliente (balcão)"
              )}
            </span>
            <span className="text-xs text-muted">trocar</span>
          </button>
          <input
            value={term}
            onChange={(event) => {
              setTerm(event.target.value);
              if (!event.target.value.trim()) setClientes([]);
            }}
            className={fieldClass}
            placeholder="Buscar cliente"
          />
          {buscando ? (
            <div className="mt-2 space-y-3 rounded-xl border border-card-border bg-white p-4">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-8 w-full rounded-lg" />
              ))}
            </div>
          ) : (
            clientes.length > 0 && (
              <div className="mt-2 rounded-xl border border-card-border bg-white">
                {clientes.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setCliente(item);
                      setTerm("");
                      setClientes([]);
                    }}
                    className="focus-ring block min-h-12 w-full border-b border-divider px-4 text-left last:border-0"
                  >
                    <strong className="text-sm">{item.nome}</strong>
                    <span className="ml-2 text-xs text-muted">
                      {item.situacao === "DEVEDOR"
                        ? "Devendo"
                        : item.situacao === "CREDOR"
                          ? "Crédito"
                          : "Em dia"}
                    </span>
                  </button>
                ))}
              </div>
            )
          )}
        </div>
        <ItensVenda items={items} onChange={setItems} />
        <fieldset>
          <legend className="text-sm font-semibold">Pagamento</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["PIX", "DINHEIRO", "CARTAO", "FIADO"] as const).map((value) => (
              <button
                type="button"
                key={value}
                onClick={() => setForma(value)}
                className={`focus-ring min-h-11 rounded-full border px-4 text-sm font-semibold ${forma === value ? "border-accent bg-accent-light text-accent" : "border-black/14 bg-white"}`}
              >
                {value === "CARTAO" ? "Cartão" : value[0] + value.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">
            {forma === "FIADO"
              ? cliente
                ? `${cliente.nome} passa a dever ${formatMoney(toNumber(cliente.saldo) + total)}.`
                : "Venda no fiado precisa de um cliente."
              : "Entra como vendido e recebido."}
          </p>
          {forma === "FIADO" && !cliente && (
            <p className="mt-1 text-sm font-semibold text-[#B45309]">Venda no fiado precisa de um cliente</p>
          )}
        </fieldset>
        <label className="block text-sm font-semibold">
          Data
          <input
            type="date"
            max={hoje}
            value={data}
            onChange={(event) => setData(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-semibold">
          Observação (opcional)
          <textarea
            maxLength={500}
            value={observacao}
            onChange={(event) => setObservacao(event.target.value)}
            className={`${fieldClass} h-20 py-3`}
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-[#B45309]/[0.1] px-4 py-3 text-sm text-[#92400E]">
            {error}
          </p>
        )}
        <div className="rounded-xl bg-accent-light px-4 py-3 text-sm font-semibold">
          <div className="flex justify-between">
            <span>Total da venda</span>
            <span className="tabular-nums">{formatMoney(total)}</span>
          </div>
        </div>
        <div className="flex justify-end">
          <button disabled={pending || bloqueado} className={buttonPrimary}>
            {pending ? "Registrando…" : `Registrar venda de ${formatMoney(total)}`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
