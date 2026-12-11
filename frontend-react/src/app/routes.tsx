import { createBrowserRouter, Navigate } from "react-router-dom";
import { AdminLogin } from "./pages/AdminLogin";
import { AdminDashboard } from "./pages/AdminDashboard";
import { ClienteLogin } from "./pages/ClienteLogin";
import { ClienteEstado } from "./pages/ClienteEstado";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/cliente/login" replace />,
  },
  {
    path: "/cliente/login",
    Component: ClienteLogin,
  },
  {
    path: "/cliente/estado",
    Component: ClienteEstado,
  },
  {
    path: "/admin/login",
    Component: AdminLogin,
  },
  {
    path: "/admin/dashboard",
    Component: AdminDashboard,
  },
  {
    path: "*",
    element: <Navigate to="/cliente/login" replace />,
  },
]);
