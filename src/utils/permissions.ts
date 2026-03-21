export type Role = "admin" | "socio" | "vendedor";

export function canManageUsers(role?: Role | null) {
  return role === "admin";
}

export function canManageProducts(role?: Role | null) {
  return role === "admin" || role === "socio";
}

export function canManageClients(role?: Role | null) {
  return role === "admin" || role === "socio";
}

export function canViewReports(role?: Role | null) {
  return role === "admin" || role === "socio";
}

export function canRegisterSales(role?: Role | null) {
  return role === "admin" || role === "socio" || role === "vendedor";
}