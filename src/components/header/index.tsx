import { Search, Bell, Plus } from "lucide-react";
import "./styles.scss";

export default function Header({ search, setSearch }: any) {
  return (
    <header className="topbar">
      <div>
        <p className="topbar__eyebrow">Painel</p>
        <h2 className="topbar__title">Visão geral</h2>
      </div>

      <div className="topbar__actions">
        <label className="search-box">
          <Search size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>

        <button className="ghost-button">
          <Bell size={18} />
        </button>

        <button className="primary-button">
          <Plus size={18} />
        </button>
      </div>
    </header>
  );
}