import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Produtos from "./pages/produtos";
import Clientes from "./pages/clientes";
import Vendas from "./pages/vendas";
import Relatorios from "./pages/relatorios";
import Usuarios from "./pages/usuarios";
import Login from "./pages/login";
import ProtectedRoute from "./routes/protectedRoute";
import RoleRoute from "./routes/roleRoutes";
import Cortesias from "./pages/cortesias";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/produtos"
          element={
            <ProtectedRoute>
              <Produtos />
            </ProtectedRoute>
          }
        />

        <Route
          path="/clientes"
          element={
            <ProtectedRoute>
              <Clientes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendas"
          element={
            <ProtectedRoute>
              <Vendas />
            </ProtectedRoute>
          }
        />

        <Route
          path="/relatorios"
          element={
            <RoleRoute allowedRoles={["admin", "socio"]}>
              <Relatorios />
            </RoleRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <Usuarios />
            </RoleRoute>
          }
        />
        <Route
          path="/cortesias"
          element={
            <ProtectedRoute>
              <Cortesias />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}