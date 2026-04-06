import { supabase } from "../lib/supabase";
import type { Venda } from "../types";

type VendaRow = {
  id: number;
  cliente_id: number | null;
  cliente_nome: string | null;
  usuario_id: string;
  usuario_nome: string;
  subtotal: number;
  desconto_valor: number;
  cupom: string | null;
  observacao: string | null;
  valor_total: number;
  forma_pagamento: "Dinheiro" | "Pix" | "Cartão";
  data: string;
  created_at?: string;
};

type VendaItemRow = {
  id: number;
  venda_id: number;
  produto_id: number | null;
  nome_produto: string;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
  is_cortesia: boolean;
};

type VendaComItensRow = VendaRow & {
  venda_itens?: VendaItemRow[];
};

function fromRow(row: VendaComItensRow): Venda {
  return {
    id: row.id,
    clienteId: row.cliente_id ?? undefined,
    clienteNome: row.cliente_nome ?? undefined,
    usuarioId: row.usuario_id,
    usuarioNome: row.usuario_nome,
    subtotal: Number(row.subtotal ?? 0),
    descontoValor: Number(row.desconto_valor ?? 0),
    cupom: row.cupom ?? undefined,
    observacao: row.observacao ?? undefined,
    valorTotal: Number(row.valor_total),
    formaPagamento: row.forma_pagamento,
    data: row.data,
    itens: (row.venda_itens ?? []).map((item) => ({
      produtoId: item.produto_id ?? 0,
      nomeProduto: item.nome_produto,
      quantidade: item.quantidade,
      precoUnitario: Number(item.preco_unitario),
      subtotal: Number(item.subtotal),
      isCortesia: item.is_cortesia,
    })),
  };
}

export async function getVendas() {
  const { data, error } = await supabase
    .from("vendas")
    .select(`
      *,
      venda_itens (
        id,
        venda_id,
        produto_id,
        nome_produto,
        quantidade,
        preco_unitario,
        subtotal,
        is_cortesia
      )
    `)
    .order("id", { ascending: false });

  if (error) throw error;

  return (data as VendaComItensRow[]).map(fromRow);
}

export async function createVenda(venda: Omit<Venda, "id">) {
  const { data: vendaCriada, error: vendaError } = await supabase
    .from("vendas")
    .insert({
      cliente_id: venda.clienteId ?? null,
      cliente_nome: venda.clienteNome ?? null,
      usuario_id: venda.usuarioId,
      usuario_nome: venda.usuarioNome,
      subtotal: venda.subtotal ?? 0,
      desconto_valor: venda.descontoValor ?? 0,
      cupom: venda.cupom ?? null,
      observacao: venda.observacao ?? null,
      valor_total: venda.valorTotal,
      forma_pagamento: venda.formaPagamento,
      data: venda.data,
    })
    .select()
    .single();

  if (vendaError) throw vendaError;

  const vendaId = (vendaCriada as VendaRow).id;

  const itensPayload = venda.itens.map((item) => ({
    venda_id: vendaId,
    produto_id: item.produtoId || null,
    nome_produto: item.nomeProduto,
    quantidade: item.quantidade,
    preco_unitario: item.precoUnitario,
    subtotal: item.subtotal,
    is_cortesia: item.isCortesia ?? false,
  }));

  const { error: itensError } = await supabase
    .from("venda_itens")
    .insert(itensPayload);

  if (itensError) throw itensError;

  for (const item of venda.itens) {
    const { data: produtoAtual, error: produtoError } = await supabase
      .from("produtos")
      .select("id, estoque")
      .eq("id", item.produtoId)
      .single();

    if (produtoError) throw produtoError;

    const novoEstoque = Math.max((produtoAtual.estoque ?? 0) - item.quantidade, 0);

    const { error: updateError } = await supabase
      .from("produtos")
      .update({ estoque: novoEstoque })
      .eq("id", item.produtoId);

    if (updateError) throw updateError;
  }

  const { data: vendaCompleta, error: vendaCompletaError } = await supabase
    .from("vendas")
    .select(`
      *,
      venda_itens (
        id,
        venda_id,
        produto_id,
        nome_produto,
        quantidade,
        preco_unitario,
        subtotal,
        is_cortesia
      )
    `)
    .eq("id", vendaId)
    .single();

  if (vendaCompletaError) throw vendaCompletaError;

  return fromRow(vendaCompleta as VendaComItensRow);
}