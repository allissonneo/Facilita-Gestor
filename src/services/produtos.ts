import { supabase } from "../lib/supabase";
import type { Produto } from "../types";

type ProdutoRow = {
  id: number;
  nome: string;
  categoria: string;
  marca: string;
  sabor: string | null;
  peso: string | null;
  preco_custo: number;
  preco_venda: number;
  estoque: number;
  estoque_minimo: number;
  validade: string | null;
  fornecedor: string | null;
  descricao: string | null;
  ativo: boolean;
  created_at?: string;
};

function fromRow(row: ProdutoRow): Produto {
  return {
    id: row.id,
    nome: row.nome,
    categoria: row.categoria,
    marca: row.marca,
    sabor: row.sabor ?? undefined,
    peso: row.peso ?? undefined,
    precoCusto: Number(row.preco_custo),
    precoVenda: Number(row.preco_venda),
    estoque: row.estoque,
    estoqueMinimo: row.estoque_minimo,
    validade: row.validade ?? undefined,
    fornecedor: row.fornecedor ?? undefined,
    descricao: row.descricao ?? undefined,
    ativo: row.ativo,
  };
}

function toRow(produto: Omit<Produto, "id"> | Produto) {
  return {
    nome: produto.nome,
    categoria: produto.categoria,
    marca: produto.marca,
    sabor: produto.sabor ?? null,
    peso: produto.peso ?? null,
    preco_custo: produto.precoCusto,
    preco_venda: produto.precoVenda,
    estoque: produto.estoque,
    estoque_minimo: produto.estoqueMinimo,
    validade: produto.validade ?? null,
    fornecedor: produto.fornecedor ?? null,
    descricao: produto.descricao ?? null,
    ativo: produto.ativo,
  };
}

export async function getProdutos() {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("id", { ascending: false });

  if (error) throw error;

  return (data as ProdutoRow[]).map(fromRow);
}

export async function createProduto(produto: Omit<Produto, "id">) {
  const { data, error } = await supabase
    .from("produtos")
    .insert(toRow(produto))
    .select()
    .single();

  if (error) throw error;

  return fromRow(data as ProdutoRow);
}

export async function updateProduto(produto: Produto) {
  const { data, error } = await supabase
    .from("produtos")
    .update(toRow(produto))
    .eq("id", produto.id)
    .select()
    .single();

  if (error) throw error;

  return fromRow(data as ProdutoRow);
}

export async function deleteProduto(id: number) {
  const { error } = await supabase
    .from("produtos")
    .delete()
    .eq("id", id);

  if (error) throw error;
}