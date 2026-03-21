import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/sidebar";
import { getClientes } from "../../services/clientes";
import { getProdutos } from "../../services/produtos";
import { getVendas } from "../../services/vendas";
import type { Cliente, Produto, Venda } from "../../types";
import "./styles.scss";

export default function Relatorios() {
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
        setErro("Não foi possível carregar os relatórios.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const faturamentoTotal = useMemo(() => {
    return vendas.reduce((acc, venda) => acc + venda.valorTotal, 0);
  }, [vendas]);

  const produtosBaixoEstoque = useMemo(() => {
    return produtos.filter((produto) => produto.estoque <= produto.estoqueMinimo);
  }, [produtos]);

  const produtosMaisVendidos = useMemo(() => {
    const mapa = new Map<number, { nome: string; quantidade: number }>();

    vendas.forEach((venda) => {
      venda.itens.forEach((item) => {
        const atual = mapa.get(item.produtoId);

        if (atual) {
          mapa.set(item.produtoId, {
            ...atual,
            quantidade: atual.quantidade + item.quantidade,
          });
        } else {
          mapa.set(item.produtoId, {
            nome: item.nomeProduto,
            quantidade: item.quantidade,
          });
        }
      });
    });

    return Array.from(mapa.entries())
      .map(([id, value]) => ({
        id,
        nome: value.nome,
        quantidade: value.quantidade,
      }))
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 5);
  }, [vendas]);

  const vendasPorPagamento = useMemo(() => {
    const resumo = {
      Dinheiro: 0,
      Pix: 0,
      Cartão: 0,
    };

    vendas.forEach((venda) => {
      resumo[venda.formaPagamento] += 1;
    });

    return resumo;
  }, [vendas]);

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="relatorios-page">
        <header className="relatorios-header">
          <div>
            <p className="relatorios-header__eyebrow">Relatórios</p>
            <h1 className="relatorios-header__title">Visão estratégica da loja</h1>
            <p className="relatorios-header__text">
              Acompanhe números importantes da operação da sua loja de suplementos.
            </p>
          </div>
        </header>

        {erro && <p className="page-error">{erro}</p>}
        {loading && <p className="page-loading">Carregando relatórios...</p>}

        {!loading && (
          <>
            <section className="relatorios-metrics">
              <article className="metric-card">
                <span>Faturamento total</span>
                <strong>R$ {faturamentoTotal.toFixed(2).replace(".", ",")}</strong>
              </article>

              <article className="metric-card">
                <span>Total de vendas</span>
                <strong>{vendas.length}</strong>
              </article>

              <article className="metric-card">
                <span>Total de clientes</span>
                <strong>{clientes.length}</strong>
              </article>

              <article className="metric-card">
                <span>Total de produtos</span>
                <strong>{produtos.length}</strong>
              </article>
            </section>

            <section className="relatorios-grid">
              <article className="report-card">
                <div className="report-card__header">
                  <p className="report-card__eyebrow">Estoque</p>
                  <h2 className="report-card__title">Produtos com estoque baixo</h2>
                </div>

                <div className="report-list">
                  {produtosBaixoEstoque.map((produto) => (
                    <div key={produto.id} className="report-item">
                      <div>
                        <strong>{produto.nome}</strong>
                        <span>
                          {produto.estoque} em estoque • mínimo {produto.estoqueMinimo}
                        </span>
                      </div>
                    </div>
                  ))}

                  {produtosBaixoEstoque.length === 0 && (
                    <p className="empty-state">Nenhum produto com estoque baixo.</p>
                  )}
                </div>
              </article>

              <article className="report-card">
                <div className="report-card__header">
                  <p className="report-card__eyebrow">Ranking</p>
                  <h2 className="report-card__title">Produtos mais vendidos</h2>
                </div>

                <div className="report-list">
                  {produtosMaisVendidos.map((produto) => (
                    <div key={produto.id} className="report-item report-item--inline">
                      <strong>{produto.nome}</strong>
                      <span>{produto.quantidade} unidade(s)</span>
                    </div>
                  ))}

                  {produtosMaisVendidos.length === 0 && (
                    <p className="empty-state">Ainda não há vendas suficientes.</p>
                  )}
                </div>
              </article>

              <article className="report-card report-card--full">
                <div className="report-card__header">
                  <p className="report-card__eyebrow">Pagamentos</p>
                  <h2 className="report-card__title">Distribuição por forma de pagamento</h2>
                </div>

                <div className="payment-grid">
                  <div className="payment-card">
                    <span>Pix</span>
                    <strong>{vendasPorPagamento.Pix}</strong>
                  </div>

                  <div className="payment-card">
                    <span>Cartão</span>
                    <strong>{vendasPorPagamento.Cartão}</strong>
                  </div>

                  <div className="payment-card">
                    <span>Dinheiro</span>
                    <strong>{vendasPorPagamento.Dinheiro}</strong>
                  </div>
                </div>
              </article>
            </section>
          </>
        )}
      </main>
    </div>
  );
}