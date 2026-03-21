import { Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Cliente, FormaPagamento, Produto, Venda } from "../../types";
import type { User } from "@supabase/supabase-js";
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
  const [itens, setItens] = useState<SaleItemForm[]>([{ produtoId: "", quantidade: "1" }]);

  const produtosAtivos = useMemo(() => {
    return produtos.filter((produto) => produto.ativo && produto.estoque > 0);
  }, [produtos]);

  if (!isOpen) return null;

  const updateItem = (index: number, field: keyof SaleItemForm, value: string) => {
    setItens((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItens((prev) => [...prev, { produtoId: "", quantidade: "1" }]);
  };

  const removeItem = (index: number) => {
    setItens((prev) => prev.filter((_, i) => i !== index));
  };

  const itensCalculados = itens
    .map((item) => {
      const produto = produtos.find((p) => p.id === Number(item.produtoId));
      const quantidade = Number(item.quantidade);

      if (!produto || !quantidade || quantidade <= 0) return null;

      return {
        produtoId: produto.id,
        nomeProduto: produto.nome,
        quantidade,
        precoUnitario: produto.precoVenda,
        subtotal: produto.precoVenda * quantidade,
      };
    })
    .filter(Boolean);

  const valorTotal = itensCalculados.reduce((acc, item) => acc + item!.subtotal, 0);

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
      valorTotal,
      formaPagamento,
      data: new Date().toISOString(),
    };

    onSave(novaVenda);
    setClienteId("");
    setFormaPagamento("Pix");
    setItens([{ produtoId: "", quantidade: "1" }]);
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
          <div className="sale-form__top">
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
          </div>

          <div className="sale-items">
            {itens.map((item, index) => (
              <div key={index} className="sale-item-row">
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
                <div key={`${item!.produtoId}-${item!.quantidade}`} className="sale-summary__row">
                  <span>
                    {item!.quantidade}x {item!.nomeProduto}
                  </span>
                  <strong>R$ {item!.subtotal.toFixed(2).replace(".", ",")}</strong>
                </div>
              ))}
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