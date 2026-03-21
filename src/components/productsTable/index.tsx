import type { Produto } from "../../types";
import "./styles.scss";

type ProductsTableProps = {
  produtos: Produto[];
};

export default function ProductsTable({ produtos }: ProductsTableProps) {
  const getStatusEstoque = (estoque: number, estoqueMinimo: number) => {
    if (estoque === 0) return "Sem estoque";
    if (estoque <= estoqueMinimo) return "Baixo";
    return "Normal";
  };

  return (
    <div className="products-table-wrapper">
      <table className="products-table">
        <thead>
          <tr>
            <th>Produto</th>
            <th>Categoria</th>
            <th>Marca</th>
            <th>Preço</th>
            <th>Estoque</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {produtos.map((produto) => {
            const status = getStatusEstoque(produto.estoque, produto.estoqueMinimo);

            return (
              <tr key={produto.id}>
                <td>
                  <div className="product-cell">
                    <strong>{produto.nome}</strong>
                    <span>
                      {produto.sabor ? `${produto.sabor} • ` : ""}
                      {produto.peso || "Sem peso"}
                    </span>
                  </div>
                </td>
                <td>{produto.categoria}</td>
                <td>{produto.marca}</td>
                <td>R$ {produto.precoVenda.toFixed(2).replace(".", ",")}</td>
                <td>{produto.estoque}</td>
                <td>
                  <span
                    className={`status-pill ${
                      status === "Normal"
                        ? "status-pill--normal"
                        : status === "Baixo"
                        ? "status-pill--warning"
                        : "status-pill--danger"
                    }`}
                  >
                    {status}
                  </span>
                </td>
              </tr>
            );
          })}

          {produtos.length === 0 && (
            <tr>
              <td colSpan={6} className="empty-table">
                Nenhum produto encontrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}