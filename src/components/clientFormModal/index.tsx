import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Cliente } from "../../types";
import "./styles.scss";

type ClientFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (cliente: Cliente) => void;
  clientToEdit?: Cliente | null;
};

type FormData = {
  nome: string;
  telefone: string;
  email: string;
  observacoes: string;
};

const initialForm: FormData = {
  nome: "",
  telefone: "",
  email: "",
  observacoes: "",
};

export default function ClientFormModal({
  isOpen,
  onClose,
  onSave,
  clientToEdit = null,
}: ClientFormModalProps) {
  const [form, setForm] = useState<FormData>(initialForm);

  useEffect(() => {
    if (!isOpen) return;

    if (clientToEdit) {
      setForm({
        nome: clientToEdit.nome,
        telefone: clientToEdit.telefone,
        email: clientToEdit.email || "",
        observacoes: clientToEdit.observacoes || "",
      });
    } else {
      setForm(initialForm);
    }
  }, [isOpen, clientToEdit]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.nome || !form.telefone) return;

    const clienteFinal: Cliente = {
      id: clientToEdit ? clientToEdit.id : Date.now(),
      nome: form.nome,
      telefone: form.telefone,
      email: form.email || undefined,
      observacoes: form.observacoes || undefined,
      dataCadastro: clientToEdit
        ? clientToEdit.dataCadastro
        : new Date().toISOString().slice(0, 10),
    };

    onSave(clienteFinal);
    setForm(initialForm);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="client-modal">
        <div className="client-modal__header">
          <div>
            <p className="client-modal__eyebrow">
              {clientToEdit ? "Edição" : "Novo cliente"}
            </p>
            <h2 className="client-modal__title">
              {clientToEdit ? "Editar cliente" : "Cadastrar cliente"}
            </h2>
          </div>

          <button className="modal-close" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="client-form" onSubmit={handleSubmit}>
          <div className="client-form__grid">
            <label className="form-field">
              <span>Nome</span>
              <input
                name="nome"
                value={form.nome}
                onChange={handleChange}
                placeholder="Ex: Carlos Lima"
              />
            </label>

            <label className="form-field">
              <span>Telefone</span>
              <input
                name="telefone"
                value={form.telefone}
                onChange={handleChange}
                placeholder="(88) 99999-9999"
              />
            </label>

            <label className="form-field form-field--full">
              <span>Email</span>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="cliente@email.com"
              />
            </label>
          </div>

          <label className="form-field form-field--full">
            <span>Observações</span>
            <textarea
              name="observacoes"
              value={form.observacoes}
              onChange={handleChange}
              placeholder="Preferências, histórico ou detalhes úteis"
              rows={4}
            />
          </label>

          <div className="client-form__actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>

            <button type="submit" className="primary-button">
              {clientToEdit ? "Salvar alterações" : "Salvar cliente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}