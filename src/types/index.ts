export type Produto = {
  id: number;
  nome: string;
  categoria: string;
  marca: string;
  sabor?: string;
  peso?: string;
  precoCusto: number;
  precoVenda: number;
  estoque: number;
  estoqueMinimo: number;
  validade?: string;
  fornecedor?: string;
  descricao?: string;
  ativo: boolean;
};

export type Cliente = {
  id: number;
  nome: string;
  telefone: string;
  email?: string;
  observacoes?: string;
  dataCadastro: string;
};

export type UsuarioRole = "admin" | "socio" | "vendedor";

export type Usuario = {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  role: UsuarioRole;
  ativo: boolean;
};

export type ItemVenda = {
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
  isCortesia?: boolean;
};

export type FormaPagamento = "Dinheiro" | "Pix" | "Cartão";

export type Venda = {
  id: number;
  clienteId?: number;
  clienteNome?: string;
  usuarioId: string;
  usuarioNome: string;
  itens: ItemVenda[];
  subtotal?: number;
  descontoValor?: number;
  cupom?: string;
  observacao?: string;
  valorTotal: number;
  formaPagamento: "Dinheiro" | "Pix" | "Cartão" ;
  data: string;
};

export type MovimentacaoEstoque = {
  id: number;
  produtoId: number;
  produtoNome: string;
  tipo: "entrada" | "saida";
  quantidade: number;
  motivo: string;
  data: string;
};

export type Fornecedor = {
  id: number;
  nome: string;
  telefone: string;
  email?: string;
  observacoes?: string;
};

export type TipoCortesia = "Shaker" | "Suplemento";

export type Cortesia = {
  id: number;
  produtoId?: number;
  produtoNome: string;
  tipo: TipoCortesia;
  quantidade: number;
  usuarioId: string;
  usuarioNome: string;
  observacao?: string;
  data: string;
};