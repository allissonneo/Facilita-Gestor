import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  BarChart3,
  UserCog,
  LogOut,
  Gift,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  canManageUsers,
  canViewReports,
} from "../../utils/permissions";
import "./styles.scss";

export default function Sidebar() {
  const { usuario, profile, logout, loading } = useAuth();
  const navigate = useNavigate();

  const profileReady = !loading && !!usuario && !!profile;

  const menu = [
    { label: "Dashboard", icon: LayoutDashboard, to: "/", visible: true },
    { label: "Produtos", icon: Package, to: "/produtos", visible: true },
    { label: "Clientes", icon: Users, to: "/clientes", visible: true },
    { label: "Vendas", icon: ShoppingCart, to: "/vendas", visible: true },
    { label: "Cortesias", icon: Gift, to: "/cortesias", visible: true },
    {
      label: "Relatórios",
      icon: BarChart3,
      to: "/relatorios",
      visible: profileReady ? canViewReports(profile.role) : false,
    },
    {
      label: "Usuários",
      icon: UserCog,
      to: "/usuarios",
      visible: profileReady ? canManageUsers(profile.role) : false,
    },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand__logo">F</div>
        <div>
          <h1 className="brand__title">Facilita</h1>
          <p className="brand__subtitle">Gestão simplificada</p>
        </div>
      </div>

      <nav className="sidebar__nav">
        {menu
          .filter((item) => item.visible)
          .map(({ label, icon: Icon, to }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__card">
          <p className="sidebar__card-label">Sessão</p>

          <h2 className="sidebar__card-title">
            {profile?.nome || usuario?.email || "Usuário"}
          </h2>

          <p className="sidebar__card-text">
            {loading ? "carregando..." : profile?.role || "sem perfil"}
          </p>

          <button className="sidebar__logout" onClick={handleLogout}>
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </div>
    </aside>
  );
}