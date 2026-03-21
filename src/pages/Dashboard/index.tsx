import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/sidebar";
import Header from "../../components/header";
import ProductsTable from "../../components/productsTable";
import SalesList from "../../components/salesList";
import { getClientes } from "../../services/clientes";
import { getProdutos } from "../../services/produtos";
import { getVendas } from "../../services/vendas";
import type { Cliente, Produto, Venda } from "../../types";
import "./styles.scss";

export default function Dashboard() {
  const [search, setSearch] = useState("");

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([]);

  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErro("");
        setLoading(true);

        const [produtosData, clientesData, vendasData] = await Promise.all([
          getProdutos(),
          getClientes(),
          getVendas(),
        ]);

        setProdutos(produtosData);
        setClientes(clientesData);
        setVendas(vendasData);
      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar o dashboard.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const faturamentoHoje = useMemo(() => {
    const hoje = new Date().toDateString();

    return vendas.reduce((acc, venda) => {
      const dataVenda = new Date(venda.data).toDateString();
      return dataVenda === hoje ? acc + venda.valorTotal : acc;
    }, 0);
  }, [vendas]);

  const produtosBaixoEstoque = useMemo(() => {
    return produtos.filter((produto) => produto.estoque <= produto.estoqueMinimo);
  }, [produtos]);

  const produtosFiltrados = useMemo(() => {
    const termo = search.toLowerCase().trim();

    if (!termo) return produtos;

    return produtos.filter((produto) =>
      [
        produto.nome,
        produto.categoria,
        produto.marca,
        produto.sabor || "",
        produto.peso || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(termo)
    );
  }, [search, produtos]);

  const ultimasVendas = useMemo(() => {
    return [...vendas]
      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
      .slice(0, 5);
  }, [vendas]);

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <Header search={search} setSearch={setSearch} />

        {erro && <p className="page-error">{erro}</p>}
        {loading && <p className="page-loading">Carregando dashboard...</p>}

        {!loading && (
          <section className="dashboard-grid">
            <article className="dashboard-card dashboard-card--hero">
              <p className="dashboard-card__eyebrow">Resumo</p>
              <h3 className="dashboard-card__title">Controle da sua loja de suplementos</h3>
              <p className="dashboard-card__text">
                Visualize produtos, vendas, estoque e clientes em um só lugar.
              </p>

              <div className="metric-row">
                <span className="metric-pill">{produtos.length} produtos</span>
                <span className="metric-pill">{clientes.length} clientes</span>
                <span className="metric-pill">{produtosBaixoEstoque.length} em alerta</span>
              </div>
            </article>

            <article className="dashboard-card dashboard-card--stats">
              <div className="stats-stack">
                <div className="mini-stat">
                  <p className="mini-stat__label">Faturamento do dia</p>
                  <h4 className="mini-stat__value">
                    R$ {faturamentoHoje.toFixed(2).replace(".", ",")}
                  </h4>
                </div>

                <div className="mini-stat">
                  <p className="mini-stat__label">Produtos ativos</p>
                  <h4 className="mini-stat__value">
                    {produtos.filter((p) => p.ativo).length}
                  </h4>
                </div>
              </div>
            </article>

            <article className="dashboard-card dashboard-card--wide">
              <div className="section-header">
                <div>
                  <p className="dashboard-card__eyebrow">Catálogo</p>
                  <h3 className="dashboard-card__title">Produtos da loja</h3>
                </div>
              </div>

              <ProductsTable produtos={produtosFiltrados} />
            </article>

            <article className="dashboard-card dashboard-card--medium">
              <p className="dashboard-card__eyebrow">Movimentação</p>
              <h3 className="dashboard-card__title">Últimas vendas</h3>

              <SalesList vendas={ultimasVendas} />
            </article>

            <article className="dashboard-card dashboard-card--medium">
              <p className="dashboard-card__eyebrow">Alertas</p>
              <h3 className="dashboard-card__title">Estoque baixo</h3>

              <div className="alert-list">
                {produtosBaixoEstoque.map((produto) => (
                  <div key={produto.id} className="alert-item">
                    <div>
                      <strong>{produto.nome}</strong>
                      <span>
                        Restam {produto.estoque} unidade(s) • mínimo {produto.estoqueMinimo}
                      </span>
                    </div>
                  </div>
                ))}

                {produtosBaixoEstoque.length === 0 && (
                  <p className="empty-alert">Nenhum produto com estoque baixo.</p>
                )}
              </div>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}