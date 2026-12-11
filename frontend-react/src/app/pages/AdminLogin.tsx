import { useState } from "react";
import type React from "react";
import { useNavigate } from "react-router-dom";
import { Lock, User } from "lucide-react";
import { toast } from "sonner";
import { ApiError, loginApi } from "../services/api";

export function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      const respuesta = await loginApi(email.trim(), password);
      if (!respuesta.usuario?.rol?.toLowerCase().includes("admin")) {
        toast.error("Esta cuenta no tiene rol de administrador.");
        return;
      }
      sessionStorage.setItem("mivo_api_token", respuesta.token);
      sessionStorage.setItem("mivo_api_user", JSON.stringify(respuesta.usuario));
      toast.success("Bienvenido Administrador");
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No fue posible conectar con la API. Verifica que CodeIgniter esté iniciado.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-shell d-flex align-items-center justify-content-center p-3">
      <div className="card shadow-lg border-danger w-100" style={{ maxWidth: 460 }}>
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <img src="/src/imports/image.png" alt="MOVI Logo" className="img-fluid mb-3" style={{ maxWidth: 140 }} />
            <h1 className="h3 fw-bold mb-1">Panel de Administracion</h1>
            <p className="text-secondary mb-0">Acceso exclusivo para administradores de MOVI</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label d-flex align-items-center gap-2">
                <User size={17} />
                Correo Electronico
              </label>
              <input
                id="email"
                className="form-control form-control-lg"
                type="email"
                placeholder="correo registrado en Mivo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label d-flex align-items-center gap-2">
                <Lock size={17} />
                Contrasena
              </label>
              <input
                id="password"
                className="form-control form-control-lg"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-movi btn-lg w-100" type="submit" disabled={cargando}>
              {cargando ? "Conectando..." : "Iniciar Sesión"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
