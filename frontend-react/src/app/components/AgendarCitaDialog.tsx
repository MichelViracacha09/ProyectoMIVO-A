import { useEffect, useState } from "react";
import type React from "react";
import { Bike, Calendar as CalendarIcon, Clock, User } from "lucide-react";
import { toast } from "sonner";

export interface Cita {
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
  fecha: Date | string;
  hora: string;
  tipoServicio: string;
  observaciones: string;
  estado: "pendiente" | "en_proceso" | "completada" | "cancelada";
  precio?: number;
}

interface AgendarCitaDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cita: Cita | null;
  onGuardar: (cita: Cita) => void;
  esNuevo: boolean;
}

const tiposServicio = [
  "Mantenimiento preventivo",
  "Cambio de aceite",
  "Revision general",
  "Frenos",
  "Suspension",
  "Sistema electrico",
  "Diagnostico computarizado",
  "Cadena y pinones",
  "Neumaticos",
  "Bateria",
  "Otro",
];

const horasDisponibles = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
];

const emptyCita = (): Cita => ({
  id: Date.now(),
  nombreCliente: "",
  cedulaCliente: "",
  emailCliente: "",
  telefonoCliente: "",
  ciudadCliente: "",
  marcaMoto: "",
  modeloMoto: "",
  anoMoto: "",
  placaMoto: "",
  fecha: new Date().toISOString().split("T")[0],
  hora: "",
  tipoServicio: "",
  observaciones: "",
  estado: "pendiente",
});

function toDateInputValue(value: Date | string) {
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().split("T")[0];
}

export function AgendarCitaDialog({ isOpen, onClose, cita, onGuardar, esNuevo }: AgendarCitaDialogProps) {
  const [formData, setFormData] = useState<Cita>(emptyCita());

  useEffect(() => {
    setFormData(cita ? { ...cita, anoMoto: cita.anoMoto || cita.añoMoto || "" } : emptyCita());
  }, [cita, isOpen]);

  if (!isOpen) return null;

  const update = (key: keyof Cita, value: string | number) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombreCliente || !formData.cedulaCliente || !formData.emailCliente || !formData.telefonoCliente) {
      toast.error("Por favor completa los datos del cliente");
      return;
    }

    if (!formData.marcaMoto || !formData.modeloMoto || !formData.placaMoto) {
      toast.error("Por favor completa los datos de la moto");
      return;
    }

    if (!formData.fecha || !formData.hora || !formData.tipoServicio) {
      toast.error("Por favor selecciona fecha, hora y tipo de servicio");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailCliente)) {
      toast.error("Por favor ingresa un email valido");
      return;
    }

    onGuardar({
      ...formData,
      fecha: toDateInputValue(formData.fecha),
      placaMoto: formData.placaMoto.toUpperCase(),
    });
    toast.success(esNuevo ? "Cita agendada exitosamente" : "Cita actualizada exitosamente");
    onClose();
  };

  return (
    <div className="modal-backdrop-custom" role="dialog" aria-modal="true">
      <div className="modal-panel-custom">
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <h2 className="modal-title h4 d-flex align-items-center gap-2">
              <CalendarIcon className="text-movi-red" size={24} />
              {esNuevo ? "Agendar Nueva Cita" : "Editar Cita"}
            </h2>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body p-4">
            <SectionTitle icon={<User size={20} />} title="Datos del Cliente" />
            <div className="row g-3 mb-4">
              <Field label="Nombre Completo" required>
                <input className="form-control" value={formData.nombreCliente} onChange={(e) => update("nombreCliente", e.target.value)} required />
              </Field>
              <Field label="Numero de Cedula" required>
                <input className="form-control" value={formData.cedulaCliente} onChange={(e) => update("cedulaCliente", e.target.value)} required />
              </Field>
              <Field label="Email" required>
                <input className="form-control" type="email" value={formData.emailCliente} onChange={(e) => update("emailCliente", e.target.value)} required />
              </Field>
              <Field label="Telefono" required>
                <input className="form-control" value={formData.telefonoCliente} onChange={(e) => update("telefonoCliente", e.target.value)} required />
              </Field>
              <Field label="Ciudad">
                <input className="form-control" value={formData.ciudadCliente} onChange={(e) => update("ciudadCliente", e.target.value)} />
              </Field>
            </div>

            <SectionTitle icon={<Bike size={20} />} title="Datos de la Moto" />
            <div className="row g-3 mb-4">
              <Field label="Marca" required>
                <input className="form-control" value={formData.marcaMoto} onChange={(e) => update("marcaMoto", e.target.value)} required />
              </Field>
              <Field label="Modelo" required>
                <input className="form-control" value={formData.modeloMoto} onChange={(e) => update("modeloMoto", e.target.value)} required />
              </Field>
              <Field label="Ano">
                <input className="form-control" maxLength={4} value={formData.anoMoto || ""} onChange={(e) => update("anoMoto", e.target.value)} />
              </Field>
              <Field label="Placa" required>
                <input className="form-control text-uppercase" value={formData.placaMoto} onChange={(e) => update("placaMoto", e.target.value.toUpperCase())} required />
              </Field>
            </div>

            <SectionTitle icon={<Clock size={20} />} title="Fecha y Hora de la Cita" />
            <div className="row g-3">
              <Field label="Fecha" required>
                <input className="form-control" type="date" value={toDateInputValue(formData.fecha)} onChange={(e) => update("fecha", e.target.value)} required />
              </Field>
              <Field label="Hora" required>
                <select className="form-select" value={formData.hora} onChange={(e) => update("hora", e.target.value)} required>
                  <option value="">Selecciona una hora</option>
                  {horasDisponibles.map((hora) => (
                    <option key={hora} value={hora}>
                      {hora}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tipo de Servicio" required>
                <select className="form-select" value={formData.tipoServicio} onChange={(e) => update("tipoServicio", e.target.value)} required>
                  <option value="">Selecciona un servicio</option>
                  {tiposServicio.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </select>
              </Field>
              {!esNuevo && (
                <Field label="Estado de la Cita">
                  <select className="form-select" value={formData.estado} onChange={(e) => update("estado", e.target.value)}>
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En Proceso</option>
                    <option value="completada">Completada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                </Field>
              )}
              {!esNuevo && formData.estado === "completada" && (
                <Field label="Precio del Servicio" required>
                  <input className="form-control" type="number" min="0" value={formData.precio || ""} onChange={(e) => update("precio", Number(e.target.value) || 0)} required />
                </Field>
              )}
              <div className="col-12">
                <label className="form-label">Observaciones</label>
                <textarea className="form-control" rows={3} value={formData.observaciones} onChange={(e) => update("observaciones", e.target.value)} />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-movi">
              {esNuevo ? "Agendar Cita" : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="d-flex align-items-center gap-2 border-bottom pb-2 mb-3">
      <span className="text-movi-red">{icon}</span>
      <h3 className="h5 mb-0">{title}</h3>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="col-md-6">
      <label className="form-label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
    </div>
  );
}
