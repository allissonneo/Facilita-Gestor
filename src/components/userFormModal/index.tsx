import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Usuario, UsuarioRole } from "../../types";
import "./styles.scss";

type UserFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (usuario: Usuario) => void;
  userToEdit?: Usuario | null;
};

type FormData = {
  nome: string;
  email: string;
  telefone: string;
  role: UsuarioRole;
  ativo: boolean;
};

const initialForm: FormData = {
  nome: "",
  email: "",
  telefone: "",
  role: "vendedor",
  ativo: true,
};

export default function UserFormModal({
  isOpen,
  onClose,
  onSave,
  userToEdit = null,
}: UserFormModalProps) {
  const [form, setForm] = useState<FormData>(initialForm);

  useEffect(() => {
    if (!isOpen) return;

    if (userToEdit) {
      setForm({
        nome: userToEdit.nome,
        email: userToEdit.email || "",
        telefone: userToEdit.telefone || "",
        role: userToEdit.role,
        ativo: userToEdit.ativo,
      });
    } else {
      setForm(initialForm);
    }
  }, [isOpen, userToEdit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.nome) return;

    const usuarioFinal: Usuario = {
        id: userToEdit ? userToEdit.id : crypto.randomUUID(),
        nome: form.nome,
        email: form.email || undefined,
        telefone: form.telefone || undefined,
        role: form.role,
        ativo: form.ativo,
        // senha: ""
    };

    onSave(usuarioFinal);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="user-modal">
        <div className="user-modal__header">
          <div>
            <p className="user-modal__eyebrow">
              {userToEdit ? "Edição" : "Novo usuário"}
            </p>
            <h2 className="user-modal__title">
              {userToEdit ? "Editar usuário" : "Cadastrar usuário"}
            </h2>
          </div>

          <button className="modal-close" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="user-form" onSubmit={handleSubmit}>
          <div className="user-form__grid">
            <label className="form-field">
              <span>Nome</span>
              <input
                value={form.nome}
                onChange={(e) => setForm((prev) => ({ ...prev, nome: e.target.value }))}
                placeholder="Nome do usuário"
              />
            </label>

            <label className="form-field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="email@facilita.com"
              />
            </label>

            <label className="form-field">
              <span>Telefone</span>
              <input
                value={form.telefone}
                onChange={(e) => setForm((prev) => ({ ...prev, telefone: e.target.value }))}
                placeholder="(88) 99999-9999"
              />
            </label>

            <label className="form-field">
              <span>Função</span>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, role: e.target.value as UsuarioRole }))
                }
              >
                <option value="admin">Admin</option>
                <option value="socio">Sócio</option>
                <option value="vendedor">Vendedor</option>
              </select>
            </label>

            <label className="form-field form-field--checkbox">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={(e) => setForm((prev) => ({ ...prev, ativo: e.target.checked }))}
              />
              <span>Usuário ativo</span>
            </label>
          </div>

          <div className="user-form__actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>

            <button type="submit" className="primary-button">
              {userToEdit ? "Salvar alterações" : "Salvar usuário"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}