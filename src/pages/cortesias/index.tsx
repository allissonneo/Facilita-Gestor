import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import Sidebar from "../../components/sidebar";
import "./styles.scss";

type Cortesia = {
  id: string;
  nome: string;
  tipo: "Shaker" | "Suplemento";
  quantidade: number;
  responsavel: string;
  data: string;
};

export default function Cortesias() {
  const [cortesias, setCortesias] = useState<Cortesia[]>([]);
  const [loading, setLoading] = useState(false);

  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<"Shaker" | "Suplemento">("Shaker");
  const [quantidade, setQuantidade] = useState(1);
  const [responsavel, setResponsavel] = useState("");

  useEffect(() => {
    // depois a gente liga no banco
    setLoading(false);
  }, []);

  const adicionarCortesia = () => {
    if (!nome || !responsavel) return;

    const nova: Cortesia = {
      id: crypto.randomUUID(),
      nome,
      tipo,
      quantidade,
      responsavel,
      data: new Date().toLocaleDateString("pt-BR"),
    };

    setCortesias((prev) => [nova, ...prev]);

    setNome("");
    setQuantidade(1);
    setResponsavel("");
  };

  const removerCortesia = (id: string) => {
    setCortesias((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="cortesias-page">
        <header className="cortesias-header">
          <div>
            <p className="cortesias-header__eyebrow">Controle</p>
            <h1 className="cortesias-header__title">Cortesias</h1>
            <p className="cortesias-header__text">
              Registre saídas de shaker e suplementos como cortesia.
            </p>
          </div>
        </header>

        <section className="cortesias-form">
          <input
            type="text"
            placeholder="Nome do produto"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <select value={tipo} onChange={(e) => setTipo(e.target.value as any)}>
            <option value="Shaker">Shaker</option>
            <option value="Suplemento">Suplemento</option>
          </select>

          <input
            type="number"
            min={1}
            value={quantidade}
            onChange={(e) => setQuantidade(Number(e.target.value))}
          />

          <input
            type="text"
            placeholder="Responsável"
            value={responsavel}
            onChange={(e) => setResponsavel(e.target.value)}
          />

          <button className="primary-button" onClick={adicionarCortesia}>
            <Plus size={16} />
            Adicionar
          </button>
        </section>

        <section className="cortesias-table">
          {loading && <p>Carregando...</p>}

          {!loading && (
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Tipo</th>
                  <th>Qtd</th>
                  <th>Responsável</th>
                  <th>Data</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {cortesias.map((item) => (
                  <tr key={item.id}>
                    <td>{item.nome}</td>
                    <td>{item.tipo}</td>
                    <td>{item.quantidade}</td>
                    <td>{item.responsavel}</td>
                    <td>{item.data}</td>
                    <td>
                      <button
                        className="icon-button icon-button--danger"
                        onClick={() => removerCortesia(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}

                {cortesias.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      Nenhuma cortesia registrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}