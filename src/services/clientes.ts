import { supabase } from "../lib/supabase";
import type { Cliente } from "../types";

type ClienteRow = {
  id: number;
  nome: string;
  telefone: string;
  email: string | null;
  observacoes: string | null;
  data_cadastro: string;
  created_at?: string;
};

function fromRow(row: ClienteRow): Cliente {
  return {
    id: row.id,
    nome: row.nome,
    telefone: row.telefone,
    email: row.email ?? undefined,
    observacoes: row.observacoes ?? undefined,
    dataCadastro: row.data_cadastro,
  };
}

function toRow(cliente: Omit<Cliente, "id"> | Cliente) {
  return {
    nome: cliente.nome,
    telefone: cliente.telefone,
    email: cliente.email ?? null,
    observacoes: cliente.observacoes ?? null,
    data_cadastro: cliente.dataCadastro,
  };
}

export async function getClientes() {
  const { data, error } = await supabase
    .from("clientes")
    .select("*")
    .order("id", { ascending: false });

  if (error) throw error;

  return (data as ClienteRow[]).map(fromRow);
}

export async function createCliente(cliente: Omit<Cliente, "id">) {
  const { data, error } = await supabase
    .from("clientes")
    .insert(toRow(cliente))
    .select()
    .single();

  if (error) throw error;

  return fromRow(data as ClienteRow);
}

export async function updateCliente(cliente: Cliente) {
  const { data, error } = await supabase
    .from("clientes")
    .update(toRow(cliente))
    .eq("id", cliente.id)
    .select()
    .single();

  if (error) throw error;

  return fromRow(data as ClienteRow);
}

export async function deleteCliente(id: number) {
  const { error } = await supabase
    .from("clientes")
    .delete()
    .eq("id", id);

  if (error) throw error;
}