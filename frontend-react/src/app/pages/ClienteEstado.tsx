import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Bike,
  CalendarDays,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  LogOut,
  User,
  Wrench,
  XCircle,
} from "lucide-react";

interface Cita {
  id: number;
  nombreCliente: string;
  cedulaCliente: string;
  emailCliente: string;
  telefonoCliente: string;
  ciudadCliente: string;
  marcaMoto: string;
  modeloMoto: string;
  anoMoto?: string;
  añoMoto?: string;
  placaMoto: string;
  fecha: string;
  hora: string;
  tipoServicio: string;
  observaciones: string;
  estado: "pendiente" | "en_proceso" | "completada" | "cancelada";
  precio?: number;
}

interface ServicioHistorial {
  id: number;
  citaId: number;
  cliente: string;
  cedula?: string;
  placa: string;
  moto: string;
  servicio: string;
  fecha: string;
  precio: number;
  estado: string;
  observaciones?: string;
  tecnico?: string;
}

const estadoConfig = {
  pendiente: {
    label: "Pendiente",
    badge: "text-bg-warning",
    icon: Clock,
    desc: "Tu cita esta programada. Te esperamos en la fecha acordada.",
    step: 1,
  },
  en_proceso: {
    label: "En Proceso",
    badge: "text-bg-primary",
    icon: Wrench,
    desc: "Nuestros tecnicos estan trabajando en tu moto ahora mismo.",
    step: 2,
  },
  completada: {
    label: "Completada",
    badge: "text-bg-success",
    icon: CheckCircle,
    desc: "El servicio fue completado exitosamente. Tu moto esta lista.",
    step: 3,
  },
  cancelada: {
    label: "Cancelada",
    badge: "text-bg-danger",
    icon: XCircle,
    desc: "Esta cita fue cancelada. Comunicate con nosotros para reagendar.",
    step: 0,
  },
};

const steps = [
  { label: "Cita Agendada", icon: CalendarDays },
  { label: "En Mantenimiento", icon: Wrench },
  { label: "Servicio Listo", icon: CheckCircle },
];

function formatFecha(fecha: string | Date) {
  if (!fecha) return "-";
  const d = new Date(fecha);
  if (isNaN(d.getTime())) return String(fecha);
  return d.toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });
}

function formatPrecio(precio?: number) {
  if (!precio && precio !== 0) return "-";
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(precio);
}

export function ClienteEstado() {
  const navigate = useNavigate();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [servicios, setServicios] = useState<ServicioHistorial[]>([]);
  const [selected, setSelected] = useState<Cita | null>(null);
  const [tab, setTab] = useState<"estado" | "factura">("estado");
  const [loading, setLoading] = useState(true);

  const cedula = sessionStorage.getItem("cliente_cedula") || "";
  const placa = sessionStorage.getItem("cliente_placa") || "";

  useEffect(() => {
    if (!cedula || !placa) {
      navigate("/cliente/login");
      return;
    }

    setTimeout(() => {
      const allCitas: Cita[] = JSON.parse(localStorage.getItem("citas") || "[]");
      const allServicios: ServicioHistorial[] = JSON.parse(localStorage.getItem("servicios") || "[]");

      const misCitas = allCitas.filter(
        (c) => c.cedulaCliente?.trim() === cedula && c.placaMoto?.trim().toUpperCase() === placa.toUpperCase()
      );
      const misServicios = allServicios.filter(
        (s) => s.cedula?.trim() === cedula || s.placa?.trim().toUpperCase() === placa.toUpperCase()
      );

      setCitas(misCitas);
      setServicios(misServicios);
      setSelected(misCitas[0] || null);
      setLoading(false);
    }, 400);
  }, [cedula, navigate, placa]);

  const handleLogout = () => {
    sessionStorage.removeItem("cliente_cedula");
    sessionStorage.removeItem("cliente_placa");
    navigate("/cliente/login");
  };

  const servicioDeSelected = selected ? servicios.find((s) => s.citaId === selected.id) : null;
  const facturaDisp = Boolean(selected?.estado === "completada" && servicioDeSelected);

  if (loading) {
    return (
      <div className="client-shell d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-danger mb-3" />
          <p className="client-muted mb-0">Cargando tu informacion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="client-shell d-flex flex-column">
      <header className="bg-movi-dark border-bottom border-secondary border-opacity-25 sticky-top">
        <div className="container py-3 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <span className="brand-mark">
              <Bike size={19} />
            </span>
            <div>
              <div className="fw-bold fs-5 lh-1">MOVI</div>
              <div className="text-movi-red small fw-semibold">TALLER ESPECIALIZADO</div>
            </div>
          </div>
          <div className="d-flex align-items-center gap-3">
            <span className="d-none d-sm-inline-flex align-items-center gap-2 client-muted small">
              <User size={16} />
              Cedula {cedula}
            </span>
            <button className="btn btn-outline-light btn-sm d-inline-flex align-items-center gap-2" onClick={handleLogout}>
              <LogOut size={16} />
              <span className="d-none d-sm-inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container flex-grow-1 py-4 py-md-5">
        {citas.length === 0 ? (
          <div className="text-center py-5">
            <AlertCircle className="text-secondary mb-3" size={48} />
            <p className="client-muted">No encontramos citas registradas para tu placa.</p>
            <button className="btn btn-outline-light" onClick={handleLogout}>
              Volver al inicio
            </button>
          </div>
        ) : (
          <div className="row g-4">
            <aside className="col-lg-4">
              <h2 className="h6 text-uppercase client-muted mb-3">Mis Citas</h2>
              <div className="d-grid gap-3">
                {citas.map((cita) => {
                  const cfg = estadoConfig[cita.estado];
                  return (
                    <button
                      key={cita.id}
                      className={`card text-start client-panel text-white ${selected?.id === cita.id ? "border-danger" : ""}`}
                      onClick={() => {
                        setSelected(cita);
                        setTab("estado");
                      }}
                    >
                      <div className="card-body">
                        <div className="d-flex justify-content-between gap-3">
                          <strong>{cita.tipoServicio}</strong>
                          <span className={`badge ${cfg.badge}`}>{cfg.label}</span>
                        </div>
                        <p className="small client-muted mt-2 mb-0">{formatFecha(cita.fecha)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {selected && (
              <section className="col-lg-8">
                <ul className="nav nav-pills nav-fill gap-2 mb-3">
                  <li className="nav-item">
                    <button className={`nav-link ${tab === "estado" ? "active bg-danger" : "text-white bg-white bg-opacity-10"}`} onClick={() => setTab("estado")}>
                      <Wrench size={17} className="me-2" />
                      Estado
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link ${tab === "factura" && facturaDisp ? "active bg-danger" : "text-white bg-white bg-opacity-10"} ${!facturaDisp ? "disabled opacity-50" : ""}`}
                      onClick={() => facturaDisp && setTab("factura")}
                    >
                      <FileText size={17} className="me-2" />
                      Factura {!facturaDisp && <span className="badge text-bg-secondary ms-1">Pendiente</span>}
                    </button>
                  </li>
                </ul>

                {tab === "estado" && <EstadoPanel selected={selected} />}
                {tab === "factura" && facturaDisp && servicioDeSelected && <FacturaPanel servicio={servicioDeSelected} />}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function EstadoPanel({ selected }: { selected: Cita }) {
  const cfg = estadoConfig[selected.estado];
  const Icon = cfg.icon;
  const ano = selected.anoMoto || selected.añoMoto || "";

  return (
    <div className="d-grid gap-3">
      <div className="card client-panel text-white">
        <div className="card-body p-4">
          <div className="d-flex gap-3">
            <div className="rounded-3 bg-danger bg-opacity-10 border border-danger border-opacity-25 p-3 h-100">
              <Icon className="text-movi-red" size={28} />
            </div>
            <div>
              <p className="client-muted small mb-1">Estado actual</p>
              <h3 className="h4 fw-bold mb-1">{cfg.label}</h3>
              <p className="client-muted mb-0">{cfg.desc}</p>
            </div>
          </div>

          {selected.estado !== "cancelada" && (
            <div className="row text-center g-2 mt-4">
              {steps.map((step, i) => {
                const StepIcon = step.icon;
                const done = cfg.step > i;
                const active = cfg.step === i + 1;
                return (
                  <div className="col" key={step.label}>
                    <span className={`progress-step ${done ? "is-done" : ""} ${active ? "is-active" : ""}`}>
                      <StepIcon size={17} />
                    </span>
                    <div className={`small mt-2 ${done || active ? "text-white" : "client-muted"}`}>{step.label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="card client-panel text-white">
        <div className="card-body p-4">
          <h4 className="h5 d-flex align-items-center gap-2 mb-4">
            <CalendarDays className="text-movi-red" size={20} />
            Detalles de la Cita
          </h4>
          <div className="row g-3">
            {[
              ["Servicio", selected.tipoServicio],
              ["Fecha", formatFecha(selected.fecha)],
              ["Hora", selected.hora],
              ["Placa", selected.placaMoto],
              ["Moto", `${selected.marcaMoto} ${selected.modeloMoto} ${ano}`],
              ["Telefono", selected.telefonoCliente || "-"],
            ].map(([label, value]) => (
              <div className="col-sm-6" key={label}>
                <div className="client-muted small">{label}</div>
                <div className="fw-semibold">{value}</div>
              </div>
            ))}
            {selected.observaciones && (
              <div className="col-12">
                <div className="client-muted small">Observaciones</div>
                <div>{selected.observaciones}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FacturaPanel({ servicio }: { servicio: ServicioHistorial }) {
  return (
    <div className="card client-panel text-white overflow-hidden">
      <div className="card-header bg-danger text-white p-4">
        <div className="d-flex justify-content-between">
          <div>
            <div className="small opacity-75">Comprobante de Servicio</div>
            <h3 className="h5 fw-bold mb-0">MOVI Taller</h3>
          </div>
          <div className="text-end">
            <div className="small opacity-75">No. Orden</div>
            <div className="fw-bold font-monospace">#{String(servicio.id).padStart(4, "0")}</div>
          </div>
        </div>
      </div>

      <div className="card-body p-4">
        <div className="row g-3 mb-4">
          <div className="col-sm-6">
            <div className="client-muted small">Cliente</div>
            <div className="fw-semibold">{servicio.cliente}</div>
          </div>
          <div className="col-sm-6">
            <div className="client-muted small">Placa</div>
            <div className="fw-semibold font-monospace">{servicio.placa}</div>
          </div>
          <div className="col-12">
            <div className="client-muted small">Moto</div>
            <div className="fw-semibold">{servicio.moto}</div>
          </div>
        </div>

        <div className="border-top border-secondary border-opacity-25 pt-4">
          <div className="d-flex justify-content-between gap-3">
            <div>
              <div className="fw-semibold">{servicio.servicio}</div>
              {servicio.observaciones && <p className="client-muted small mb-1">{servicio.observaciones}</p>}
              <div className="client-muted small">{formatFecha(servicio.fecha)}</div>
            </div>
            <strong>{formatPrecio(servicio.precio)}</strong>
          </div>
        </div>

        <div className="border-top border-secondary border-opacity-25 mt-4 pt-4 d-flex justify-content-between align-items-center">
          <span className="fw-semibold d-flex align-items-center gap-2">
            <DollarSign className="text-movi-red" size={18} />
            Total a pagar
          </span>
          <span className="fs-3 fw-bold text-movi-red">{formatPrecio(servicio.precio)}</span>
        </div>
      </div>
    </div>
  );
}
