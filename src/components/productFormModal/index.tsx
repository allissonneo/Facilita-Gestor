import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Produto } from "../../types";
import "./styles.scss";

type ProductFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (produto: Produto) => void;
  productToEdit?: Produto | null;
};

type FormData = {
  nome: string;
  categoria: string;
  marca: string;
  sabor: string;
  peso: string;
  precoCusto: string;
  precoVenda: string;
  estoque: string;
  estoqueMinimo: string;
  validade: string;
  fornecedor: string;
  descricao: string;
};

const initialForm: FormData = {
  nome: "",
  categoria: "",
  marca: "",
  sabor: "",
  peso: "",
  precoCusto: "",
  precoVenda: "",
  estoque: "",
  estoqueMinimo: "",
  validade: "",
  fornecedor: "",
  descricao: "",
};

export default function ProductFormModal({
  isOpen,
  onClose,
  onSave,
  productToEdit = null,
}: ProductFormModalProps) {
  const [form, setForm] = useState<FormData>(initialForm);

  useEffect(() => {
    if (!isOpen) return;

    if (productToEdit) {
      setForm({
        nome: productToEdit.nome,
        categoria: productToEdit.categoria,
        marca: productToEdit.marca,
        sabor: productToEdit.sabor || "",
        peso: productToEdit.peso || "",
        precoCusto: String(productToEdit.precoCusto),
        precoVenda: String(productToEdit.precoVenda),
        estoque: String(productToEdit.estoque),
        estoqueMinimo: String(productToEdit.estoqueMinimo),
        validade: productToEdit.validade || "",
        fornecedor: productToEdit.fornecedor || "",
        descricao: productToEdit.descricao || "",
      });
    } else {
      setForm(initialForm);
    }
  }, [isOpen, productToEdit]);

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

    if (
      !form.nome ||
      !form.categoria ||
      !form.marca ||
      !form.precoCusto ||
      !form.precoVenda ||
      !form.estoque ||
      !form.estoqueMinimo
    ) {
      return;
    }

    const produtoFinal: Produto = {
      id: productToEdit ? productToEdit.id : Date.now(),
      nome: form.nome,
      categoria: form.categoria,
      marca: form.marca,
      sabor: form.sabor || undefined,
      peso: form.peso || undefined,
      precoCusto: Number(form.precoCusto),
      precoVenda: Number(form.precoVenda),
      estoque: Number(form.estoque),
      estoqueMinimo: Number(form.estoqueMinimo),
      validade: form.validade || undefined,
      fornecedor: form.fornecedor || undefined,
      descricao: form.descricao || undefined,
      ativo: productToEdit ? productToEdit.ativo : true,
    };

    onSave(produtoFinal);
    setForm(initialForm);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="product-modal">
        <div className="product-modal__header">
          <div>
            <p className="product-modal__eyebrow">
              {productToEdit ? "Edição" : "Novo item"}
            </p>
            <h2 className="product-modal__title">
              {productToEdit ? "Editar produto" : "Cadastrar produto"}
            </h2>
          </div>

          <button className="modal-close" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="product-form" onSubmit={handleSubmit}>
          <div className="product-form__grid">
            <label className="form-field">
              <span>Nome</span>
              <input
                name="nome"
                value={form.nome}
                onChange={handleChange}
                placeholder="Ex: Whey Protein Concentrado"
              />
            </label>

            <label className="form-field">
              <span>Categoria</span>
              <input
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                placeholder="Ex: Proteína"
              />
            </label>

            <label className="form-field">
              <span>Marca</span>
              <input
                name="marca"
                value={form.marca}
                onChange={handleChange}
                placeholder="Ex: Growth"
              />
            </label>

            <label className="form-field">
              <span>Sabor</span>
              <input
                name="sabor"
                value={form.sabor}
                onChange={handleChange}
                placeholder="Ex: Chocolate"
              />
            </label>

            <label className="form-field">
              <span>Peso</span>
              <input
                name="peso"
                value={form.peso}
                onChange={handleChange}
                placeholder="Ex: 1kg"
              />
            </label>

            <label className="form-field">
              <span>Fornecedor</span>
              <input
                name="fornecedor"
                value={form.fornecedor}
                onChange={handleChange}
                placeholder="Ex: Distribuidora X"
              />
            </label>

            <label className="form-field">
              <span>Preço de custo</span>
              <input
                name="precoCusto"
                type="number"
                step="0.01"
                value={form.precoCusto}
                onChange={handleChange}
                placeholder="0,00"
              />
            </label>

            <label className="form-field">
              <span>Preço de venda</span>
              <input
                name="precoVenda"
                type="number"
                step="0.01"
                value={form.precoVenda}
                onChange={handleChange}
                placeholder="0,00"
              />
            </label>

            <label className="form-field">
              <span>Estoque</span>
              <input
                name="estoque"
                type="number"
                value={form.estoque}
                onChange={handleChange}
                placeholder="0"
              />
            </label>

            <label className="form-field">
              <span>Estoque mínimo</span>
              <input
                name="estoqueMinimo"
                type="number"
                value={form.estoqueMinimo}
                onChange={handleChange}
                placeholder="0"
              />
            </label>

            <label className="form-field">
              <span>Validade</span>
              <input
                name="validade"
                type="date"
                value={form.validade}
                onChange={handleChange}
              />
            </label>
          </div>

          <label className="form-field form-field--full">
            <span>Descrição</span>
            <textarea
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              placeholder="Detalhes do produto"
              rows={4}
            />
          </label>

          <div className="product-form__actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancelar
            </button>

            <button type="submit" className="primary-button">
              {productToEdit ? "Salvar alterações" : "Salvar produto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}