import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/sidebar";
import ProductFormModal from "../../components/productFormModal";
import { useAuth } from "../../context/AuthContext";
import { canManageProducts } from "../../utils/permissions";
import {
  createProduto,
  deleteProduto,
  getProdutos,
  updateProduto,
} from "../../services/produtos";
import type { Produto } from "../../types";
import "./styles.scss";

export default function Produtos() {
  const { profile } = useAuth();
  const podeGerenciarProdutos = canManageProducts(profile?.role);

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productBeingEdited, setProductBeingEdited] = useState<Produto | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErro("");
        setLoading(true);
        const data = await getProdutos();
        setProdutos(data);
      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar os produtos.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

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
  }, [produtos, search]);

  const getStatusEstoque = (estoque: number, estoqueMinimo: number) => {
    if (estoque === 0) return "Sem estoque";
    if (estoque <= estoqueMinimo) return "Baixo";
    return "Normal";
  };

  const removerProduto = async (id: number) => {
    try {
      await deleteProduto(id);
      setProdutos((prev) => prev.filter((produto) => produto.id !== id));
    } catch (error) {
      console.error(error);
      setErro("Não foi possível remover o produto.");
    }
  };

  const salvarProduto = async (produtoRecebido: Produto) => {
    try {
      setSaving(true);
      setErro("");

      const produtoJaExiste = produtos.some(
        (produto) => produto.id === produtoRecebido.id
      );

      if (produtoJaExiste) {
        const atualizado = await updateProduto(produtoRecebido);
        setProdutos((prev) =>
          prev.map((produto) =>
            produto.id === atualizado.id ? atualizado : produto
          )
        );
      } else {
        const { id: _ignorado, ...payload } = produtoRecebido;
        const criado = await createProduto(payload);
        setProdutos((prev) => [criado, ...prev]);
      }
    } catch (error) {
      console.error(error);
      setErro("Não foi possível salvar o produto.");
    } finally {
      setSaving(false);
    }
  };

  const abrirCadastro = () => {
    setProductBeingEdited(null);
    setIsModalOpen(true);
  };

  const abrirEdicao = (produto: Produto) => {
    setProductBeingEdited(produto);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setProductBeingEdited(null);
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="produtos-page">
        <header className="produtos-header">
          <div>
            <p className="produtos-header__eyebrow">Catálogo</p>
            <h1 className="produtos-header__title">Produtos</h1>
            <p className="produtos-header__text">
              Gerencie os suplementos, alimentos e itens da sua loja.
            </p>
          </div>

          {podeGerenciarProdutos && (
            <button className="primary-button" onClick={abrirCadastro}>
              <Plus size={18} />
              Cadastrar produto
            </button>
          )}
        </header>

        <section className="produtos-toolbar">
          <label className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nome, marca, categoria ou sabor"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="toolbar-badge">{produtosFiltrados.length} item(ns)</div>
        </section>

        {erro && <p className="page-error">{erro}</p>}
        {loading && <p className="page-loading">Carregando produtos...</p>}

        {!loading && (
          <section className="produtos-card">
            <div className="produtos-table-wrapper">
              <table className="produtos-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Marca</th>
                    <th>Custo</th>
                    <th>Venda</th>
                    <th>Estoque</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {produtosFiltrados.map((produto) => {
                    const status = getStatusEstoque(
                      produto.estoque,
                      produto.estoqueMinimo
                    );

                    return (
                      <tr key={produto.id}>
                        <td>
                          <div className="produto-main">
                            <strong>{produto.nome}</strong>
                            <span>
                              {produto.sabor ? `${produto.sabor} • ` : ""}
                              {produto.peso || "Sem peso"}
                            </span>
                          </div>
                        </td>
                        <td>{produto.categoria}</td>
                        <td>{produto.marca}</td>
                        <td>R$ {produto.precoCusto.toFixed(2).replace(".", ",")}</td>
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
                        <td>
                          {podeGerenciarProdutos ? (
                            <div className="acoes">
                              <button
                                className="icon-button"
                                type="button"
                                aria-label="Editar produto"
                                onClick={() => abrirEdicao(produto)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                className="icon-button icon-button--danger"
                                type="button"
                                aria-label="Remover produto"
                                onClick={() => removerProduto(produto.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          ) : (
                            <span className="acoes-bloqueadas">Sem permissão</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {produtosFiltrados.length === 0 && (
                    <tr>
                      <td colSpan={8} className="empty-state">
                        Nenhum produto encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <ProductFormModal
          isOpen={isModalOpen}
          onClose={fecharModal}
          onSave={salvarProduto}
          productToEdit={productBeingEdited}
        />

        {saving && <p className="page-loading">Salvando...</p>}
      </main>
    </div>
  );
}