import type { MovimentacaoEstoque } from "../types";

export const movimentacoesEstoque: MovimentacaoEstoque[] = [
  {
    id: 1,
    produtoId: 1,
    produtoNome: "Whey Protein Isolado",
    tipo: "entrada",
    quantidade: 10,
    motivo: "Reposição de fornecedor",
    data: "2026-03-20 09:00",
  },
  {
    id: 2,
    produtoId: 2,
    produtoNome: "Creatina Monohidratada",
    tipo: "entrada",
    quantidade: 8,
    motivo: "Reposição de fornecedor",
    data: "2026-03-20 09:20",
  },
  {
    id: 3,
    produtoId: 1,
    produtoNome: "Whey Protein Isolado",
    tipo: "saida",
    quantidade: 1,
    motivo: "Venda",
    data: "2026-03-21 10:30",
  },
  {
    id: 4,
    produtoId: 4,
    produtoNome: "Pasta de Amendoim Integral",
    tipo: "saida",
    quantidade: 2,
    motivo: "Venda",
    data: "2026-03-21 11:15",
  },
  {
    id: 5,
    produtoId: 5,
    produtoNome: "Hipercalórico Mass Pro",
    tipo: "saida",
    quantidade: 1,
    motivo: "Venda",
    data: "2026-03-21 13:40",
  },
];