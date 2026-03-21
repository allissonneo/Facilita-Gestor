import { supabase } from "../lib/supabase";
import type { Usuario } from "../types";

type UsuarioRow = {
  id: string;
  nome: string;
  email: string | null;
  telefone: string | null;
  role: "admin" | "socio" | "vendedor";
  ativo: boolean;
  created_at?: string;
};

function fromRow(row: UsuarioRow): Usuario {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email ?? undefined,
    telefone: row.telefone ?? undefined,
    role: row.role,
    ativo: row.ativo,
  };
}

function toRow(usuario: Usuario) {
  return {
    nome: usuario.nome,
    email: usuario.email ?? null,
    telefone: usuario.telefone ?? null,
    role: usuario.role,
    ativo: usuario.ativo,
  };
}

export async function getUsuarios() {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data as UsuarioRow[]).map(fromRow);
}

export async function updateUsuario(usuario: Usuario) {
  const { data, error } = await supabase
    .from("profiles")
    .update(toRow(usuario))
    .eq("id", usuario.id)
    .select()
    .single();

  if (error) throw error;

  return fromRow(data as UsuarioRow);
}