import { Search, Pencil } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/sidebar";
import UserFormModal from "../../components/userFormModal";
import { getUsuarios, updateUsuario } from "../../services/usuarios";
import type { Usuario } from "../../types";
import "./styles.scss";

export default function Usuarios() {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userBeingEdited, setUserBeingEdited] = useState<Usuario | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setErro("");
        setLoading(true);
        const data = await getUsuarios();
        setUsuarios(data);
      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar os usuários.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const usuariosFiltrados = useMemo(() => {
    const termo = search.toLowerCase().trim();

    if (!termo) return usuarios;

    return usuarios.filter((usuario) =>
      [usuario.nome, usuario.email || "", usuario.telefone || "", usuario.role]
        .join(" ")
        .toLowerCase()
        .includes(termo)
    );
  }, [usuarios, search]);

  const salvarUsuario = async (usuarioRecebido: Usuario) => {
    try {
      setErro("");
      const atualizado = await updateUsuario(usuarioRecebido);

      setUsuarios((prev) =>
        prev.map((usuario) =>
          usuario.id === atualizado.id ? atualizado : usuario
        )
      );
    } catch (error) {
      console.error(error);
      setErro("Não foi possível salvar o usuário.");
    }
  };

  const abrirEdicao = (usuario: Usuario) => {
    setUserBeingEdited(usuario);
    setIsModalOpen(true);
  };

  const fecharModal = () => {
    setIsModalOpen(false);
    setUserBeingEdited(null);
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="usuarios-page">
        <header className="usuarios-header">
          <div>
            <p className="usuarios-header__eyebrow">Equipe</p>
            <h1 className="usuarios-header__title">Usuários</h1>
            <p className="usuarios-header__text">
              Gerencie quem opera a loja e registra as vendas.
            </p>
          </div>
        </header>

        <section className="usuarios-toolbar">
          <label className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nome, email, telefone ou função"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="toolbar-badge">{usuariosFiltrados.length} usuário(s)</div>
        </section>

        {erro && <p className="page-error">{erro}</p>}
        {loading && <p className="page-loading">Carregando usuários...</p>}

        {!loading && (
          <section className="usuarios-card">
            <div className="usuarios-table-wrapper">
              <table className="usuarios-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Telefone</th>
                    <th>Função</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {usuariosFiltrados.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>
                        <strong>{usuario.nome}</strong>
                      </td>
                      <td>{usuario.email || "—"}</td>
                      <td>{usuario.telefone || "—"}</td>
                      <td>
                        <span className="role-pill">{usuario.role}</span>
                      </td>
                      <td>
                        <span
                          className={`status-pill ${
                            usuario.ativo ? "status-pill--normal" : "status-pill--danger"
                          }`}
                        >
                          {usuario.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td>
                        <div className="acoes">
                          <button
                            className="icon-button"
                            type="button"
                            aria-label="Editar usuário"
                            onClick={() => abrirEdicao(usuario)}
                          >
                            <Pencil size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {usuariosFiltrados.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        Nenhum usuário encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <UserFormModal
          isOpen={isModalOpen}
          onClose={fecharModal}
          onSave={salvarUsuario}
          userToEdit={userBeingEdited}
        />
      </main>
    </div>
  );
}