import type { Venda } from "../../types";
import "./styles.scss";

type SalesListProps = {
  vendas: Venda[];
};

export default function SalesList({ vendas }: SalesListProps) {
  return (
    <div className="sales-list">
      {vendas.map((venda) => (
        <div key={venda.id} className="sale-item">
          <div className="sale-item__top">
            <strong>{venda.clienteNome || "Cliente não informado"}</strong>
            <span className="sale-item__value">
              R$ {venda.valorTotal.toFixed(2).replace(".", ",")}
            </span>
          </div>

          <div className="sale-item__bottom">
            <span>{venda.formaPagamento}</span>
            <span>{new Date(venda.data).toLocaleString("pt-BR")}</span>
          </div>

          <div className="sale-item__products">
            {venda.itens.map((item) => (
              <span
                key={`${venda.id}-${item.produtoId}-${item.nomeProduto}`}
                className="sale-product-pill"
              >
                {item.quantidade}x {item.nomeProduto}
              </span>
            ))}
          </div>
        </div>
      ))}

      {vendas.length === 0 && (
        <p className="empty-alert">Nenhuma venda registrada.</p>
      )}
    </div>
  );
}