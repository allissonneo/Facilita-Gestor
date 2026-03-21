import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/sidebar";
import ClientFormModal from "../../components/clientFormModal";
import { useAuth } from "../../context/AuthContext";
import {
  createCliente,
  deleteCliente,
  getClientes,
  updateCliente,
} from "../../services/clientes";
import { canManageClients } from "../../utils/permissions";
import type { Cliente } from "../../types";
import "./styles.scss";

export default function Clientes() {
  const { profile } = useAuth();
  const podeGerenciarClientes = canManageClients(profile?.role);

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientBeingEdited, setClientBeingEdited] = useState<Cliente | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErro("");
        setLoading(true);
        const data = await getClientes();
        setClientes(data);
      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar os clientes.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const clientesFiltrados = useMemo(() => {
    const termo = search.toLowerCase().trim();

    if (!termo) return clientes;

    return clientes.filter((cliente) =>
      [
        cliente.nome,
        cliente.telefone,
        cliente.email || "",
        cliente.observacoes || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(termo)
    );
  }, [clientes, search]);

  const salvarCliente = async (clienteRecebido: Cliente) => {
    try {
      setSaving(true);
      setErro("");

      const clienteJaExiste = clientes.some(
        (cliente) => cliente.id === clienteRecebido.id
      );

      if (clienteJaExiste) {
        const atualizado = await updateCliente(clienteRecebido);
        setClientes((prev) =>
          prev.map((cliente) =>
            cliente.id === atualizado.id ? atualizado : cliente
          )
        );
      } else {
        const { id: _ignorado, ...payload } = clienteRecebido;
        const criado = await createCliente(payload);
        setClientes((prev) => [criado, ...prev]);
      }
    } catch (error) {
      console.error(error);
      setErro("Não foi possível salvar o cliente.");
    } finally {
      setSaving(false);
    }
  };

  const removerCliente = async (id: number) => {
    try {
      await deleteCliente(id);
      setClientes((prev) => prev.filter((cliente) => cliente.id !== id));
    } catch (error) {
      console.error(error);
      setErro("Não foi possível remover o cliente.");
    }
  };

  const abrirCadastro = () => {
    setClientBeingEdited(null);
    setIsModalOpen(true);
  };

  const abrirEdicao = (cliente: Cliente) => {
    setClientBeingEdited(cliente);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setClientBeingEdited(null);
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="clientes-page">
        <header className="clientes-header">
          <div>
            <p className="clientes-header__eyebrow">Relacionamento</p>
            <h1 className="clientes-header__title">Clientes</h1>
            <p className="clientes-header__text">
              Gerencie os clientes e mantenha um histórico simples da sua loja.
            </p>
          </div>

          {podeGerenciarClientes && (
            <button className="primary-button" onClick={abrirCadastro}>
              <Plus size={18} />
              Cadastrar cliente
            </button>
          )}
        </header>

        <section className="clientes-toolbar">
          <label className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nome, telefone, email ou observação"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="toolbar-badge">{clientesFiltrados.length} cliente(s)</div>
        </section>

        {erro && <p className="page-error">{erro}</p>}
        {loading && <p className="page-loading">Carregando clientes...</p>}

        {!loading && (
          <section className="clientes-card">
            <div className="clientes-table-wrapper">
              <table className="clientes-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Telefone</th>
                    <th>Email</th>
                    <th>Cadastro</th>
                    <th>Observações</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {clientesFiltrados.map((cliente) => (
                    <tr key={cliente.id}>
                      <td>
                        <strong>{cliente.nome}</strong>
                      </td>
                      <td>{cliente.telefone}</td>
                      <td>{cliente.email || "—"}</td>
                      <td>{cliente.dataCadastro}</td>
                      <td className="observacoes-cell">
                        {cliente.observacoes || "Sem observações"}
                      </td>
                      <td>
                        {podeGerenciarClientes ? (
                          <div className="acoes">
                            <button
                              className="icon-button"
                              type="button"
                              aria-label="Editar cliente"
                              onClick={() => abrirEdicao(cliente)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="icon-button icon-button--danger"
                              type="button"
                              aria-label="Remover cliente"
                              onClick={() => removerCliente(cliente.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ) : (
                          <span className="acoes-bloqueadas">Sem permissão</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {clientesFiltrados.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        Nenhum cliente encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <ClientFormModal
          isOpen={isModalOpen}
          onClose={fecharModal}
          onSave={salvarCliente}
          clientToEdit={clientBeingEdited}
        />

        {saving && <p className="page-loading">Salvando...</p>}
      </main>
    </div>
  );
}