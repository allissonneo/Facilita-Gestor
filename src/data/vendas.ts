import type { Venda } from "../types";

export const vendas: Venda[] = [
  {
    id: 1,
    clienteId: 1,
    clienteNome: "Carlos Lima",
    usuarioId: "1",
    usuarioNome: "Allisson Neo",
    itens: [
      {
        produtoId: 1,
        nomeProduto: "Whey Protein Isolado",
        quantidade: 1,
        precoUnitario: 129.9,
        subtotal: 129.9,
      },
      {
        produtoId: 2,
        nomeProduto: "Creatina Monohidratada",
        quantidade: 1,
        precoUnitario: 89.9,
        subtotal: 89.9,
      },
    ],
    valorTotal: 219.8,
    formaPagamento: "Pix",
    data: "21/03/2026, 10:30:00",
  },
  {
    id: 2,
    clienteId: 2,
    clienteNome: "Mariana Souza",
    usuarioId: "2",
    usuarioNome: "Sócio Facilita",
    itens: [
      {
        produtoId: 4,
        nomeProduto: "Pasta de Amendoim Integral",
        quantidade: 2,
        precoUnitario: 29.9,
        subtotal: 59.8,
      },
    ],
    valorTotal: 59.8,
    formaPagamento: "Cartão",
    data: "21/03/2026, 11:15:00",
  },
];