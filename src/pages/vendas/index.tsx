import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/sidebar";
import SaleFormModal from "../../components/salesFormModal";
import { useAuth } from "../../context/AuthContext";
import { getClientes } from "../../services/clientes";
import { getProdutos } from "../../services/produtos";
import { createVenda, getVendas } from "../../services/vendas";
import type { Cliente, Produto, Venda } from "../../types";
import "./styles.scss";

export default function Vendas() {
  const { profile } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErro("");
        setLoading(true);

        const [vendasData, clientesData, produtosData] = await Promise.all([
          getVendas(),
          getClientes(),
          getProdutos(),
        ]);

        setVendas(vendasData);
        setClientes(clientesData);
        setProdutos(produtosData);
      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar os dados de vendas.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const totalVendido = useMemo(() => {
    return vendas.reduce((acc, venda) => acc + venda.valorTotal, 0);
  }, [vendas]);

  const salvarVenda = async (novaVenda: Omit<Venda, "id">) => {
    try {
      setErro("");

      const criada = await createVenda(novaVenda);
      setVendas((prev) => [criada, ...prev]);

      const produtosAtualizados = await getProdutos();
      setProdutos(produtosAtualizados);
    } catch (error) {
      console.error(error);
      setErro("Não foi possível salvar a venda.");
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="vendas-page">
        <header className="vendas-header">
          <div>
            <p className="vendas-header__eyebrow">Operação</p>
            <h1 className="vendas-header__title">Vendas</h1>
            <p className="vendas-header__text">
              Registre vendas e acompanhe a movimentação da sua loja.
            </p>
          </div>

          <div className="vendas-header__actions">
            <button className="primary-button" onClick={() => setIsModalOpen(true)}>
              <Plus size={18} />
              Nova venda
            </button>
          </div>
        </header>

        <section className="vendas-metrics">
          <div className="metric-card">
            <span>Total de vendas</span>
            <strong>{vendas.length}</strong>
          </div>

          <div className="metric-card">
            <span>Faturamento</span>
            <strong>R$ {totalVendido.toFixed(2).replace(".", ",")}</strong>
          </div>
        </section>

        {erro && <p className="page-error">{erro}</p>}
        {loading && <p className="page-loading">Carregando vendas...</p>}

        {!loading && (
          <section className="vendas-card">
            <div className="vendas-list">
              {vendas.map((venda) => (
                <article key={venda.id} className="venda-item">
                  <div className="venda-item__top">
                    <div>
                      <h3>{venda.clienteNome || "Cliente não informado"}</h3>
                      <p>{new Date(venda.data).toLocaleString("pt-BR")}</p>
                    </div>

                    <div className="venda-item__value">
                      R$ {venda.valorTotal.toFixed(2).replace(".", ",")}
                    </div>
                  </div>

                  <div className="venda-item__meta">
                    <span className="payment-pill">{venda.formaPagamento}</span>
                    <span className="user-pill">{venda.usuarioNome}</span>
                    {venda.cupom && <span className="user-pill">Cupom: {venda.cupom}</span>}
                  </div>

                  {(venda.descontoValor ?? 0) > 0 && (
                    <p className="venda-item__discount">
                      Desconto: R$ {(venda.descontoValor ?? 0).toFixed(2).replace(".", ",")}
                    </p>
                  )}

                  <div className="venda-item__products">
                    {venda.itens.map((item) => (
                      <span key={`${venda.id}-${item.produtoId}`} className="sale-product-pill">
                        {item.quantidade}x {item.nomeProduto}
                        {item.isCortesia ? " • cortesia" : ""}
                      </span>
                    ))}
                  </div>
                </article>
              ))}

              {vendas.length === 0 && (
                <div className="empty-state">Nenhuma venda registrada.</div>
              )}
            </div>
          </section>
        )}

        <SaleFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={salvarVenda}
          clientes={clientes}
          produtos={produtos}
          profile={profile}
        />
      </main>
    </div>
  );
}