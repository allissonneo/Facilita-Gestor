import { Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Cliente, FormaPagamento, Produto, Venda } from "../../types";
import "./styles.scss";

type Profile = {
  id: string;
  nome: string;
  role: "admin" | "socio" | "vendedor";
  telefone?: string | null;
  ativo: boolean;
};

type SaleFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (venda: Omit<Venda, "id">) => void;
  clientes: Cliente[];
  produtos: Produto[];
  profile: Profile | null;
};

type SaleItemForm = {
  produtoId: string;
  quantidade: string;
  isCortesia: boolean;
};

const formasPagamento: FormaPagamento[] = ["Dinheiro", "Pix", "Cartão"];

export default function SaleFormModal({
  isOpen,
  onClose,
  onSave,
  clientes,
  produtos,
  profile,
}: SaleFormModalProps) {
  const [clienteId, setClienteId] = useState("");
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>("Pix");
  const [cupom, setCupom] = useState("");
  const [descontoValor, setDescontoValor] = useState(0);
  const [observacao, setObservacao] = useState("");
  const [itens, setItens] = useState<SaleItemForm[]>([
    { produtoId: "", quantidade: "1", isCortesia: false },
  ]);

  const produtosAtivos = useMemo(() => {
    return produtos.filter((produto) => produto.ativo && produto.estoque > 0);
  }, [produtos]);

  if (!isOpen) return null;

  const updateItem = (
    index: number,
    field: keyof SaleItemForm,
    value: string | boolean
  ) => {
    setItens((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItens((prev) => [
      ...prev,
      { produtoId: "", quantidade: "1", isCortesia: false },
    ]);
  };

  const removeItem = (index: number) => {
    setItens((prev) => prev.filter((_, i) => i !== index));
  };

  const itensCalculados = itens
    .map((item) => {
      const produto = produtos.find((p) => p.id === Number(item.produtoId));
      const quantidade = Number(item.quantidade);

      if (!produto || !quantidade || quantidade <= 0) return null;

      const subtotal = item.isCortesia ? 0 : produto.precoVenda * quantidade;

      return {
        produtoId: produto.id,
        nomeProduto: produto.nome,
        quantidade,
        precoUnitario: produto.precoVenda,
        subtotal,
        isCortesia: item.isCortesia,
      };
    })
    .filter(Boolean);

  const subtotal = itensCalculados.reduce((acc, item) => acc + item!.subtotal, 0);
  const valorTotal = Math.max(subtotal - descontoValor, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (itensCalculados.length === 0 || !profile) return;

    const clienteSelecionado = clientes.find((cliente) => cliente.id === Number(clienteId));

    const novaVenda: Omit<Venda, "id"> = {
      clienteId: clienteSelecionado?.id,
      clienteNome: clienteSelecionado?.nome || "Cliente não informado",
      usuarioId: profile.id,
      usuarioNome: profile.nome,
      itens: itensCalculados as Venda["itens"],
      subtotal,
      descontoValor,
      cupom: cupom.trim() || undefined,
      observacao: observacao.trim() || undefined,
      valorTotal,
      formaPagamento,
      data: new Date().toISOString(),
    };

    onSave(novaVenda);

    setClienteId("");
    setFormaPagamento("Pix");
    setCupom("");
    setDescontoValor(0);
    setObservacao("");
    setItens([{ produtoId: "", quantidade: "1", isCortesia: false }]);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="sale-modal">
        <div className="sale-modal__header">
          <div>
            <p className="sale-modal__eyebrow">Nova venda</p>
            <h2 className="sale-modal__title">Registrar venda</h2>
          </div>

          <button className="modal-close" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="sale-form" onSubmit={handleSubmit}>
          <div className="sale-form__top sale-form__top--triple">
            <label className="form-field">
              <span>Cliente</span>
              <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                <option value="">Cliente não informado</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Pagamento</span>
              <select
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value as FormaPagamento)}
              >
                {formasPagamento.map((forma) => (
                  <option key={forma} value={forma}>
                    {forma}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Cupom</span>
              <input
                type="text"
                placeholder="Ex: CLIENTE10"
                value={cupom}
                onChange={(e) => setCupom(e.target.value)}
              />
            </label>
          </div>

          <div className="sale-form__top">
            <label className="form-field">
              <span>Desconto (R$)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={descontoValor}
                onChange={(e) => setDescontoValor(Number(e.target.value))}
              />
            </label>

            <label className="form-field">
              <span>Observação</span>
              <input
                type="text"
                placeholder="Ex: cliente fidelizado"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
              />
            </label>
          </div>

          <div className="sale-items">
            {itens.map((item, index) => (
              <div key={index} className="sale-item-row sale-item-row--cortesia">
                <label className="form-field">
                  <span>Produto</span>
                  <select
                    value={item.produtoId}
                    onChange={(e) => updateItem(index, "produtoId", e.target.value)}
                  >
                    <option value="">Selecione um produto</option>
                    {produtosAtivos.map((produto) => (
                      <option key={produto.id} value={produto.id}>
                        {produto.nome} — R$ {produto.precoVenda.toFixed(2).replace(".", ",")}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-field sale-item-row__qty">
                  <span>Qtd.</span>
                  <input
                    type="number"
                    min="1"
                    value={item.quantidade}
                    onChange={(e) => updateItem(index, "quantidade", e.target.value)}
                  />
                </label>

                <label className="form-field sale-item-row__checkbox">
                  <span>Cortesia</span>
                  <input
                    type="checkbox"
                    checked={item.isCortesia}
                    onChange={(e) => updateItem(index, "isCortesia", e.target.checked)}
                  />
                </label>

                <button
                  type="button"
                  className="icon-button icon-button--danger"
                  onClick={() => removeItem(index)}
                  disabled={itens.length === 1}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="sale-form__controls">
            <button type="button" className="ghost-button" onClick={addItem}>
              Adicionar item
            </button>
          </div>

          <div className="sale-summary">
            <h3>Resumo</h3>

            <div className="sale-summary__list">
              {itensCalculados.map((item) => (
                <div
                  key={`${item!.produtoId}-${item!.quantidade}-${item!.isCortesia}`}
                  className="sale-summary__row"
                >
                  <span>
                    {item!.quantidade}x {item!.nomeProduto}
                    {item!.isCortesia ? " • cortesia" : ""}
                  </span>
                  <strong>
                    R$ {item!.subtotal.toFixed(2).replace(".", ",")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="sale-summary__row sale-summary__row--meta">
              <span>Subtotal</span>
              <strong>R$ {subtotal.toFixed(2).replace(".", ",")}</strong>
            </div>

            <div className="sale-summary__row sale-summary__row--meta">
              <span>Desconto</span>
              <strong>R$ {descontoValor.toFixed(2).replace(".", ",")}</strong>
            </div>

            <div className="sale-summary__total">
              <span>Total</span>
              <strong>R$ {valorTotal.toFixed(2).replace(".", ",")}</strong>
            </div>
          </div>

          <div className="sale-form__actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>

            <button type="submit" className="primary-button">
              Salvar venda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}