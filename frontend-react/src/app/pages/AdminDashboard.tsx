import { useEffect, useMemo, useState } from "react";
import type React from "react";
import { useNavigate } from "react-router-dom";
import { AgendarCitaDialog, Cita } from "../components/AgendarCitaDialog";
import { EditarServicioDialog, Servicio } from "../components/EditarServicioDialog";
import { talleresMock, Taller } from "../utils/mockData";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  ClipboardList,
  Clock,
  DollarSign,
  Edit,
  LogOut,
  Plus,
  Search,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { ApiCita, ApiCliente, ApiError, ApiMoto, getApiData } from "../services/api";

interface Cliente {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  ciudad: string;
  fechaRegistro: string;
  reservasRealizadas: number;
}

const clientesMock: Cliente[] = [
  { id: 1, nombre: "Carlos Rodriguez", email: "carlos.rodriguez@email.com", telefono: "+57 300 123 4567", ciudad: "Bogota", fechaRegistro: "2025-01-15", reservasRealizadas: 3 },
  { id: 2, nombre: "Maria Garcia", email: "maria.garcia@email.com", telefono: "+57 310 234 5678", ciudad: "Medellin", fechaRegistro: "2025-02-20", reservasRealizadas: 1 },
  { id: 3, nombre: "Juan Perez", email: "juan.perez@email.com", telefono: "+57 320 345 6789", ciudad: "Cali", fechaRegistro: "2025-03-10", reservasRealizadas: 5 },
  { id: 4, nombre: "Ana Martinez", email: "ana.martinez@email.com", telefono: "+57 315 456 7890", ciudad: "Bogota", fechaRegistro: "2025-03-25", reservasRealizadas: 2 },
  { id: 5, nombre: "Luis Hernandez", email: "luis.hernandez@email.com", telefono: "+57 305 567 8901", ciudad: "Barranquilla", fechaRegistro: "2025-04-05", reservasRealizadas: 4 },
];

const serviciosMock: Servicio[] = [
  { id: 1, tipoServicio: "Cambio de aceite", descripcion: "Cambio de aceite sintetico y filtro", precio: 120000, clienteId: 1, clienteNombre: "Carlos Rodriguez", tallerId: 1, tallerNombre: "MOVI Taller", fecha: "2026-04-15", estado: "completado" },
  { id: 2, tipoServicio: "Alineacion y balanceo", descripcion: "Servicio completo de alineacion y balanceo", precio: 80000, clienteId: 2, clienteNombre: "Maria Garcia", tallerId: 2, tallerNombre: "Mecanica Integral Express", fecha: "2026-04-18", estado: "en_proceso" },
  { id: 3, tipoServicio: "Frenos", descripcion: "Cambio de pastillas de freno delanteras", precio: 250000, clienteId: 3, clienteNombre: "Juan Perez", tallerId: 3, tallerNombre: "TallerTec", fecha: "2026-04-20", estado: "pendiente" },
];

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);
}

function formatDate(value: string | Date) {
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("es-CO");
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    pendiente: "text-bg-warning",
    en_proceso: "text-bg-primary",
    completada: "text-bg-success",
    completado: "text-bg-success",
    cancelada: "text-bg-danger",
    cancelado: "text-bg-danger",
  };
  const label = status.replace("_", " ");
  return <span className={`badge ${map[status] || "text-bg-secondary"} text-capitalize`}>{label}</span>;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [talleres, setTalleres] = useState<Taller[]>([]);
  const [clientes] = useState<Cliente[]>(clientesMock);
  const [servicios, setServicios] = useState<Servicio[]>(serviciosMock);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [activeTab, setActiveTab] = useState<"citas" | "servicios">("citas");
  const [busquedaCita, setBusquedaCita] = useState("");
  const [busquedaServicio, setBusquedaServicio] = useState("");
  const [citaSeleccionada, setCitaSeleccionada] = useState<Cita | null>(null);
  const [servicioSeleccionado, setServicioSeleccionado] = useState<Servicio | null>(null);
  const [dialogCitaAbierto, setDialogCitaAbierto] = useState(false);
  const [dialogServicioAbierto, setDialogServicioAbierto] = useState(false);
  const [esNuevaCita, setEsNuevaCita] = useState(false);
  const [esNuevoServicio, setEsNuevoServicio] = useState(false);
  const [datosApi, setDatosApi] = useState<{ clientes: ApiCliente[]; motos: ApiMoto[]; citas: ApiCita[] }>({ clientes: [], motos: [], citas: [] });
  const [apiCargando, setApiCargando] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("mivo_api_token");
    if (!token) {
      navigate("/admin/login");
      return;
    }

    let activo = true;
    Promise.all([
      getApiData<{ data: ApiCliente[] }>("/api/clientes", token),
      getApiData<{ data: ApiMoto[] }>("/api/motos", token),
      getApiData<{ data: ApiCita[] }>("/api/citas", token),
    ])
      .then(([clientesApi, motosApi, citasApi]) => {
        if (activo) setDatosApi({ clientes: clientesApi.data, motos: motosApi.data, citas: citasApi.data });
      })
      .catch((error: unknown) => {
        if (!activo) return;
        if (error instanceof ApiError && error.status === 401) {
          sessionStorage.removeItem("mivo_api_token");
          sessionStorage.removeItem("mivo_api_user");
          navigate("/admin/login");
          return;
        }
        setApiError(error instanceof Error ? error.message : "No se pudieron cargar los datos de la API.");
      })
      .finally(() => {
        if (activo) setApiCargando(false);
      });

    const talleresGuardados = localStorage.getItem("talleres");
    const citasGuardadas = localStorage.getItem("citas");
    const serviciosGuardados = localStorage.getItem("servicios");

    const initialTalleres = talleresGuardados ? JSON.parse(talleresGuardados) : talleresMock;
    setTalleres(initialTalleres);
    localStorage.setItem("talleres", JSON.stringify(initialTalleres));

    if (citasGuardadas) setCitas(JSON.parse(citasGuardadas));
    if (serviciosGuardados) setServicios(JSON.parse(serviciosGuardados));

    return () => { activo = false; };
  }, [navigate]);

  const citasFiltradas = useMemo(() => {
    const q = busquedaCita.toLowerCase();
    return citas.filter(
      (cita) =>
        cita.nombreCliente.toLowerCase().includes(q) ||
        cita.placaMoto.toLowerCase().includes(q) ||
        cita.tipoServicio.toLowerCase().includes(q)
    );
  }, [busquedaCita, citas]);

  const serviciosFiltrados = useMemo(() => {
    const q = busquedaServicio.toLowerCase();
    return servicios.filter(
      (servicio) =>
        servicio.tipoServicio.toLowerCase().includes(q) ||
        servicio.clienteNombre.toLowerCase().includes(q) ||
        servicio.tallerNombre.toLowerCase().includes(q)
    );
  }, [busquedaServicio, servicios]);

  const proximasCitas = citas.filter((cita) => cita.estado === "pendiente" || cita.estado === "en_proceso");
  const ingresosTotales = servicios.reduce((sum, servicio) => sum + servicio.precio, 0);
  const serviciosCompletados = servicios.filter((servicio) => servicio.estado === "completado").length;

  const handleLogout = () => {
    sessionStorage.removeItem("mivo_api_token");
    sessionStorage.removeItem("mivo_api_user");
    toast.success("Sesion cerrada");
    navigate("/admin/login");
  };

  const handleNuevaCita = () => {
    setCitaSeleccionada(null);
    setEsNuevaCita(true);
    setDialogCitaAbierto(true);
  };

  const handleEditarCita = (cita: Cita) => {
    setCitaSeleccionada(cita);
    setEsNuevaCita(false);
    setDialogCitaAbierto(true);
  };

  const handleGuardarCita = (cita: Cita) => {
    const nuevasCitas = esNuevaCita ? [...citas, cita] : citas.map((item) => (item.id === cita.id ? cita : item));
    setCitas(nuevasCitas);
    localStorage.setItem("citas", JSON.stringify(nuevasCitas));
    sincronizarCitaConServicio(cita);
  };

  const sincronizarCitaConServicio = (cita: Cita) => {
    if (cita.estado !== "completada") return;

    const existente = servicios.find((servicio) => servicio.id === cita.id);
    const servicioActualizado: Servicio & { citaId: number; cedula: string; placa: string; moto: string; cliente: string; servicio: string; observaciones: string } = {
      ...(existente || {
        id: cita.id,
        clienteId: cita.id,
        tallerId: 1,
        tallerNombre: "MOVI Taller",
      }),
      citaId: cita.id,
      tipoServicio: cita.tipoServicio,
      servicio: cita.tipoServicio,
      descripcion: cita.observaciones || `${cita.marcaMoto} ${cita.modeloMoto} - Placa: ${cita.placaMoto}`,
      observaciones: cita.observaciones || "",
      precio: cita.precio || existente?.precio || 0,
      clienteNombre: cita.nombreCliente,
      cliente: cita.nombreCliente,
      cedula: cita.cedulaCliente || "",
      placa: cita.placaMoto,
      moto: `${cita.marcaMoto} ${cita.modeloMoto} ${cita.anoMoto || cita.añoMoto || ""}`,
      fecha: formatDateInput(cita.fecha),
      estado: "completado",
    };

    const nuevosServicios = existente
      ? servicios.map((servicio) => (servicio.id === cita.id ? servicioActualizado : servicio))
      : [...servicios, servicioActualizado];

    setServicios(nuevosServicios);
    localStorage.setItem("servicios", JSON.stringify(nuevosServicios));
  };

  const handleEliminarCita = (id: number) => {
    if (!confirm("Estas seguro de eliminar esta cita?")) return;
    const nuevasCitas = citas.filter((cita) => cita.id !== id);
    setCitas(nuevasCitas);
    localStorage.setItem("citas", JSON.stringify(nuevasCitas));
    toast.success("Cita eliminada exitosamente");
  };

  const handleNuevoServicio = () => {
    setServicioSeleccionado(null);
    setEsNuevoServicio(true);
    setDialogServicioAbierto(true);
  };

  const handleEditarServicio = (servicio: Servicio) => {
    setServicioSeleccionado(servicio);
    setEsNuevoServicio(false);
    setDialogServicioAbierto(true);
  };

  const handleGuardarServicio = (servicio: Servicio) => {
    const nuevosServicios = esNuevoServicio ? [...servicios, servicio] : servicios.map((item) => (item.id === servicio.id ? servicio : item));
    setServicios(nuevosServicios);
    localStorage.setItem("servicios", JSON.stringify(nuevosServicios));
  };

  const handleEliminarServicio = (id: number) => {
    if (!confirm("Estas seguro de eliminar este servicio?")) return;
    const nuevosServicios = servicios.filter((servicio) => servicio.id !== id);
    setServicios(nuevosServicios);
    localStorage.setItem("servicios", JSON.stringify(nuevosServicios));
    toast.success("Servicio eliminado exitosamente");
  };

  return (
    <div className="min-vh-100 bg-light">
      <header className="dashboard-header text-white">
        <div className="container-fluid container-xl py-3">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <img src="/src/imports/image.png" alt="MOVI Logo" className="img-fluid" style={{ maxHeight: 52 }} />
              <div>
                <h1 className="h3 fw-bold mb-0">Panel de Administracion</h1>
                <p className="text-movi-red small mb-0">Sistema de Gestion MOVI</p>
              </div>
            </div>
            <button className="btn btn-light d-inline-flex align-items-center gap-2 align-self-start align-self-md-center" onClick={handleLogout}>
              <LogOut size={17} />
              Cerrar Sesion
            </button>
          </div>
        </div>
      </header>

      <main className="container-fluid container-xl py-4">
        <section className="card border-primary shadow-sm mb-4" aria-labelledby="api-live-title">
          <div className="card-header bg-primary-subtle d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h2 id="api-live-title" className="h5 mb-0">Conexión en vivo con la API de Mivo</h2>
            <span className={`badge ${apiError ? "text-bg-danger" : apiCargando ? "text-bg-secondary" : "text-bg-success"}`}>
              {apiError ? "Error de conexión" : apiCargando ? "Conectando..." : "Conectada"}
            </span>
          </div>
          <div className="card-body">
            {apiError ? (
              <div className="alert alert-danger mb-0">{apiError} Revisa que CodeIgniter esté iniciado en localhost:8080 y que CORS permita este front-end.</div>
            ) : (
              <>
                <p className="text-secondary small">Estos conteos y registros se consultan desde la base de datos mediante los endpoints protegidos de CodeIgniter.</p>
                <div className="row g-3 mb-3">
                  <StatCard icon={<User />} label="Clientes (API)" value={apiCargando ? "…" : String(datosApi.clientes.length)} />
                  <StatCard icon={<Wrench />} label="Motos (API)" value={apiCargando ? "…" : String(datosApi.motos.length)} />
                  <StatCard icon={<Calendar />} label="Citas (API)" value={apiCargando ? "…" : String(datosApi.citas.length)} />
                </div>
                {!apiCargando && (
                  <div className="row g-3">
                    <ApiDataList title="Clientes recientes" rows={datosApi.clientes.slice(0, 3).map((item) => `${item.nombre_completo} · ${item.correo_electronico}`)} />
                    <ApiDataList title="Motos registradas" rows={datosApi.motos.slice(0, 3).map((item) => `${item.placa} · ${item.linea || "Moto"} ${item.modelo || ""} · ${item.cliente_nombre || "Cliente"}`)} />
                    <ApiDataList title="Citas registradas" rows={datosApi.citas.slice(0, 3).map((item) => `${item.cliente_nombre || "Cliente"} · ${item.fecha_cita || "Sin fecha"} · ${item.estado_cita || "Sin estado"}`)} />
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <div className="alert alert-info small">Los formularios de citas y servicios que siguen son la maqueta local del front-end; sus cambios todavía no se guardan en la base de datos por la API.</div>
        <div className="row g-3 mb-4">
          <StatCard icon={<Calendar />} label="Citas activas" value={proximasCitas.length.toString()} />
          <StatCard icon={<ClipboardList />} label="Servicios" value={servicios.length.toString()} />
          <StatCard icon={<CheckCircle />} label="Completados" value={serviciosCompletados.toString()} />
          <StatCard icon={<DollarSign />} label="Ingresos" value={formatMoney(ingresosTotales)} />
        </div>

        <ul className="nav nav-tabs mb-3">
          <li className="nav-item">
            <button className={`nav-link ${activeTab === "citas" ? "active" : ""}`} onClick={() => setActiveTab("citas")}>
              <Calendar size={17} className="me-2" />
              Agendar Cita
            </button>
          </li>
          <li className="nav-item">
            <button className={`nav-link ${activeTab === "servicios" ? "active" : ""}`} onClick={() => setActiveTab("servicios")}>
              <ClipboardList size={17} className="me-2" />
              Historial de Servicios
            </button>
          </li>
        </ul>

        {activeTab === "citas" ? (
          <CitasTab
            citas={citasFiltradas}
            proximasCitas={proximasCitas}
            busqueda={busquedaCita}
            onBusqueda={setBusquedaCita}
            onNueva={handleNuevaCita}
            onEditar={handleEditarCita}
            onEliminar={handleEliminarCita}
          />
        ) : (
          <ServiciosTab
            servicios={serviciosFiltrados}
            busqueda={busquedaServicio}
            onBusqueda={setBusquedaServicio}
            onNuevo={handleNuevoServicio}
            onEditar={handleEditarServicio}
            onEliminar={handleEliminarServicio}
          />
        )}
      </main>

      <AgendarCitaDialog isOpen={dialogCitaAbierto} onClose={() => setDialogCitaAbierto(false)} cita={citaSeleccionada} onGuardar={handleGuardarCita} esNuevo={esNuevaCita} />
      <EditarServicioDialog
        isOpen={dialogServicioAbierto}
        onClose={() => setDialogServicioAbierto(false)}
        servicio={servicioSeleccionado}
        onGuardar={handleGuardarServicio}
        esNuevo={esNuevoServicio}
        talleres={talleres}
        clientes={clientes}
      />
    </div>
  );
}

function CitasTab({
  citas,
  proximasCitas,
  busqueda,
  onBusqueda,
  onNueva,
  onEditar,
  onEliminar,
}: {
  citas: Cita[];
  proximasCitas: Cita[];
  busqueda: string;
  onBusqueda: (value: string) => void;
  onNueva: () => void;
  onEditar: (cita: Cita) => void;
  onEliminar: (id: number) => void;
}) {
  return (
    <div className="d-grid gap-4">
      {proximasCitas.length > 0 && (
        <div className="card border-danger">
          <div className="card-header bg-danger-subtle text-danger fw-bold d-flex align-items-center gap-2">
            <Clock size={18} />
            Proximas Citas ({proximasCitas.length})
          </div>
          <div className="card-body">
            <div className="row g-3">
              {proximasCitas.map((cita) => (
                <div className="col-md-6 col-xl-4" key={cita.id}>
                  <button className="card h-100 w-100 text-start border-0 shadow-sm" onClick={() => onEditar(cita)}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between gap-2 mb-2">
                        <strong>{cita.nombreCliente}</strong>
                        {statusBadge(cita.estado)}
                      </div>
                      <p className="text-secondary small mb-2">{cita.telefonoCliente}</p>
                      <div className="small d-grid gap-1 text-secondary">
                        <span>
                          <Calendar size={15} className="me-1" />
                          {formatDate(cita.fecha)}
                        </span>
                        <span>
                          <Clock size={15} className="me-1" />
                          {cita.hora}
                        </span>
                        <span>
                          <Wrench size={15} className="me-1" />
                          {cita.tipoServicio}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-header bg-white d-flex flex-column flex-md-row justify-content-between gap-3 align-items-md-center">
          <h2 className="h5 mb-0">Gestion de Citas</h2>
          <button className="btn btn-movi d-inline-flex align-items-center gap-2" onClick={onNueva}>
            <Plus size={17} />
            Nueva Cita
          </button>
        </div>
        <div className="card-body">
          <SearchInput value={busqueda} onChange={onBusqueda} placeholder="Buscar por cliente, placa o servicio..." />
          <div className="table-responsive mt-3">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Moto</th>
                  <th>Servicio</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citas.length === 0 ? (
                  <EmptyRow colSpan={7} text="No hay citas agendadas" />
                ) : (
                  citas.map((cita) => (
                    <tr key={cita.id}>
                      <td>
                        <div className="fw-semibold">{cita.nombreCliente}</div>
                        <div className="text-secondary small">{cita.telefonoCliente}</div>
                      </td>
                      <td>
                        <div className="fw-semibold">
                          {cita.marcaMoto} {cita.modeloMoto}
                        </div>
                        <div className="text-secondary small">Placa: {cita.placaMoto}</div>
                      </td>
                      <td>{cita.tipoServicio}</td>
                      <td>{formatDate(cita.fecha)}</td>
                      <td className="fw-semibold">{cita.hora}</td>
                      <td>{statusBadge(cita.estado)}</td>
                      <td className="text-end">
                        <ActionButtons onEdit={() => onEditar(cita)} onDelete={() => onEliminar(cita.id)} deleteTitle="Eliminar cita" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiciosTab({
  servicios,
  busqueda,
  onBusqueda,
  onNuevo,
  onEditar,
  onEliminar,
}: {
  servicios: Servicio[];
  busqueda: string;
  onBusqueda: (value: string) => void;
  onNuevo: () => void;
  onEditar: (servicio: Servicio) => void;
  onEliminar: (id: number) => void;
}) {
  return (
    <div className="card shadow-sm">
      <div className="card-header bg-white d-flex flex-column flex-md-row justify-content-between gap-3 align-items-md-center">
        <h2 className="h5 mb-0">Historial de Servicios</h2>
        <button className="btn btn-movi d-inline-flex align-items-center gap-2" onClick={onNuevo}>
          <Plus size={17} />
          Nuevo Servicio
        </button>
      </div>
      <div className="card-body">
        <SearchInput value={busqueda} onChange={onBusqueda} placeholder="Buscar servicios por tipo, cliente o taller..." />
        <div className="table-responsive mt-3">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Cliente</th>
                <th>Taller</th>
                <th>Precio</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {servicios.length === 0 ? (
                <EmptyRow colSpan={7} text="No se encontraron servicios" />
              ) : (
                servicios.map((servicio) => (
                  <tr key={servicio.id}>
                    <td>
                      <div className="fw-semibold">{servicio.tipoServicio}</div>
                      {servicio.descripcion && <div className="text-secondary small">{servicio.descripcion}</div>}
                    </td>
                    <td>{servicio.clienteNombre}</td>
                    <td>{servicio.tallerNombre}</td>
                    <td className="fw-semibold text-success">{formatMoney(servicio.precio)}</td>
                    <td>{formatDate(servicio.fecha)}</td>
                    <td>{statusBadge(servicio.estado)}</td>
                    <td className="text-end">
                      <ActionButtons onEdit={() => onEditar(servicio)} onDelete={() => onEliminar(servicio.id)} deleteTitle="Eliminar servicio" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="col-sm-6 col-xl-3">
      <div className="card stat-card h-100">
        <div className="card-body d-flex align-items-center justify-content-between gap-3">
          <div>
            <div className="text-secondary small">{label}</div>
            <div className="h4 fw-bold mb-0">{value}</div>
          </div>
          <div className="text-movi-red">{icon}</div>
        </div>
      </div>
    </div>
  );
}

function ApiDataList({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="col-lg-4">
      <div className="border rounded p-3 h-100">
        <h3 className="h6">{title}</h3>
        {rows.length ? <ul className="small mb-0 ps-3">{rows.map((row, index) => <li key={`${title}-${index}`} className="mb-1">{row}</li>)}</ul> : <p className="text-secondary small mb-0">Sin registros.</p>}
      </div>
    </div>
  );
}

function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div className="input-group">
      <span className="input-group-text bg-white">
        <Search size={17} />
      </span>
      <input className="form-control" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function ActionButtons({ onEdit, onDelete, deleteTitle }: { onEdit: () => void; onDelete: () => void; deleteTitle: string }) {
  return (
    <div className="btn-group">
      <button className="btn btn-outline-secondary icon-btn" onClick={onEdit} title="Editar">
        <Edit size={16} />
      </button>
      <button className="btn btn-outline-danger icon-btn" onClick={onDelete} title={deleteTitle}>
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="text-center text-secondary py-5">
        <AlertCircle size={34} className="mb-2" />
        <div>{text}</div>
      </td>
    </tr>
  );
}

function formatDateInput(value: Date | string) {
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().split("T")[0];
}
