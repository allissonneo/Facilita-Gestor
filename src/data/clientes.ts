import type { Cliente } from "../types";

export const clientes: Cliente[] = [
  {
    id: 1,
    nome: "Carlos Lima",
    telefone: "(88) 99876-1111",
    email: "carloslima@email.com",
    observacoes: "Compra creatina e whey com frequência.",
    dataCadastro: "2026-03-10",
  },
  {
    id: 2,
    nome: "Mariana Souza",
    telefone: "(88) 99876-2222",
    email: "marisouza@email.com",
    observacoes: "Prefere pasta de amendoim e vitaminas.",
    dataCadastro: "2026-03-12",
  },
  {
    id: 3,
    nome: "João Pedro",
    telefone: "(88) 99876-3333",
    observacoes: "Busca produtos para ganho de massa.",
    dataCadastro: "2026-03-15",
  },
];