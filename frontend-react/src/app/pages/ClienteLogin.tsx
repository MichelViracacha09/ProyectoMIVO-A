import { useState } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Bike, Shield } from "lucide-react";

export function ClienteLogin() {
  const navigate = useNavigate();
  const [cedula, setCedula] = useState("");
  const [placa, setPlaca] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      const citas: any[] = JSON.parse(localStorage.getItem("citas") || "[]");
      const found = citas.find(
        (c) =>
          c.cedulaCliente?.trim() === cedula.trim() &&
          c.placaMoto?.trim().toUpperCase() === placa.trim().toUpperCase()
      );

      if (found) {
        sessionStorage.setItem("cliente_cedula", cedula.trim());
        sessionStorage.setItem("cliente_placa", placa.trim().toUpperCase());
        navigate("/cliente/estado");
      } else {
        setError("No encontramos citas con esa cedula y placa. Verifique los datos ingresados.");
      }

      setLoading(false);
    }, 600);
  };

  return (
    <div className="auth-shell d-flex flex-column">
      <header className="border-bottom border-secondary border-opacity-25">
        <div className="container py-3 d-flex align-items-center gap-3">
          <span className="brand-mark">
            <Bike size={21} />
          </span>
          <div>
            <div className="fw-bold fs-4 lh-1 text-white">MOVI</div>
            <div className="text-movi-red small fw-semibold">TALLER ESPECIALIZADO</div>
          </div>
        </div>
      </header>

      <main className="container flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="w-100" style={{ maxWidth: 460 }}>
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center rounded-3 border border-danger border-opacity-25 bg-danger bg-opacity-10 p-3 mb-3">
              <Shield className="text-movi-red" size={34} />
            </div>
            <h1 className="h2 fw-bold text-white">Portal del Cliente</h1>
            <p className="client-muted mb-0">
              Ingresa tus datos para consultar el estado de tu moto y tu factura de servicio.
            </p>
          </div>

          <div className="card auth-card shadow-lg">
            <div className="card-body p-4 p-md-5">
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Numero de Cedula</label>
                  <input
                    className="form-control form-control-lg"
                    type="text"
                    placeholder="Ej: 1234567890"
                    value={cedula}
                    onChange={(e) => setCedula(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Placa de la Moto</label>
                  <input
                    className="form-control form-control-lg text-uppercase"
                    type="text"
                    placeholder="Ej: ABC123"
                    value={placa}
                    onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                    required
                  />
                </div>

                {error && (
                  <div className="alert alert-danger d-flex gap-2 align-items-start py-2">
                    <AlertCircle size={18} className="mt-1 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button className="btn btn-movi btn-lg w-100 d-flex align-items-center justify-content-center gap-2" disabled={loading || !cedula || !placa}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" />
                      Consultando...
                    </>
                  ) : (
                    <>
                      Consultar mi cita
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              <p className="text-white-50 small text-center mt-4 mb-0">
                Tienes problemas para ingresar? Comunicate directamente con el taller.
              </p>
            </div>
          </div>

          <div className="text-center mt-4">
            <Link to="/admin/login" className="link-light link-opacity-50-hover small text-decoration-none">
              Acceso administrativo
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
