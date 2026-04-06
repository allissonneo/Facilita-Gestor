import { supabase } from "../lib/supabase";
import type { Cortesia } from "../types";

type CortesiaRow = {
  id: number;
  produto_id: number | null;
  produto_nome: string;
  tipo: "Shaker" | "Suplemento";
  quantidade: number;
  usuario_id: string;
  usuario_nome: string;
  observacao: string | null;
  data: string;
  created_at?: string;
};

function fromRow(row: CortesiaRow): Cortesia {
  return {
    id: row.id,
    produtoId: row.produto_id ?? undefined,
    produtoNome: row.produto_nome,
    tipo: row.tipo,
    quantidade: row.quantidade,
    usuarioId: row.usuario_id,
    usuarioNome: row.usuario_nome,
    observacao: row.observacao ?? undefined,
    data: row.data,
  };
}

export async function getCortesias() {
  const { data, error } = await supabase
    .from("cortesias")
    .select("*")
    .order("data", { ascending: false });

  if (error) throw error;

  return (data as CortesiaRow[]).map(fromRow);
}

export async function createCortesia(cortesia: Omit<Cortesia, "id">) {
  const { data: produtoAtual, error: produtoError } = await supabase
    .from("produtos")
    .select("id, estoque")
    .eq("id", cortesia.produtoId)
    .single();

  if (produtoError) throw produtoError;

  const estoqueAtual = produtoAtual?.estoque ?? 0;

  if (estoqueAtual < cortesia.quantidade) {
    throw new Error("Estoque insuficiente para registrar a cortesia.");
  }

  const { data, error } = await supabase
    .from("cortesias")
    .insert({
      produto_id: cortesia.produtoId ?? null,
      produto_nome: cortesia.produtoNome,
      tipo: cortesia.tipo,
      quantidade: cortesia.quantidade,
      usuario_id: cortesia.usuarioId,
      usuario_nome: cortesia.usuarioNome,
      observacao: cortesia.observacao ?? null,
      data: cortesia.data,
    })
    .select()
    .single();

  if (error) throw error;

  const novoEstoque = Math.max(estoqueAtual - cortesia.quantidade, 0);

  const { error: updateError } = await supabase
    .from("produtos")
    .update({ estoque: novoEstoque })
    .eq("id", cortesia.produtoId);

  if (updateError) throw updateError;

  return fromRow(data as CortesiaRow);
}

export async function deleteCortesia(id: number) {
  const { error } = await supabase
    .from("cortesias")
    .delete()
    .eq("id", id);

  if (error) throw error;
}