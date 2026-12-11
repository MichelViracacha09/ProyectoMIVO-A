import { useEffect, useState } from "react";
import type React from "react";
import { toast } from "sonner";
import { Taller } from "../utils/mockData";

export interface Servicio {
  id: number;
  tipoServicio: string;
  descripcion: string;
  precio: number;
  clienteId: number;
  clienteNombre: string;
  tallerId: number;
  tallerNombre: string;
  fecha: string;
  estado: "pendiente" | "en_proceso" | "completado" | "cancelado";
}

interface EditarServicioDialogProps {
  isOpen: boolean;
  onClose: () => void;
  servicio: Servicio | null;
  onGuardar: (servicio: Servicio) => void;
  esNuevo: boolean;
  talleres: Taller[];
  clientes: { id: number; nombre: string }[];
}

const tiposServicio = [
  "Cambio de aceite",
  "Revision general",
  "Alineacion y balanceo",
  "Frenos",
  "Suspension",
  "Sistema electrico",
  "Diagnostico computarizado",
  "Aire acondicionado",
  "Transmision",
  "Motor",
  "Otro",
];

const emptyServicio = (): Servicio => ({
  id: Date.now(),
  tipoServicio: "",
  descripcion: "",
  precio: 0,
  clienteId: 0,
  clienteNombre: "",
  tallerId: 0,
  tallerNombre: "",
  fecha: new Date().toISOString().split("T")[0],
  estado: "pendiente",
});

export function EditarServicioDialog({ isOpen, onClose, servicio, onGuardar, esNuevo, talleres, clientes }: EditarServicioDialogProps) {
  const [formData, setFormData] = useState<Servicio>(emptyServicio());

  useEffect(() => {
    setFormData(servicio || emptyServicio());
  }, [servicio, isOpen]);

  if (!isOpen) return null;

  const update = (key: keyof Servicio, value: string | number) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.tipoServicio || !formData.clienteId || !formData.tallerId || !formData.precio) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    if (formData.precio <= 0) {
      toast.error("El precio debe ser mayor a 0");
      return;
    }

    const clienteSeleccionado = clientes.find((c) => c.id === formData.clienteId);
    const tallerSeleccionado = talleres.find((t) => t.id === formData.tallerId);

    onGuardar({
      ...formData,
      clienteNombre: clienteSeleccionado?.nombre || "",
      tallerNombre: tallerSeleccionado?.nombre || "",
    });
    toast.success(esNuevo ? "Servicio creado exitosamente" : "Servicio actualizado exitosamente");
    onClose();
  };

  return (
    <div className="modal-backdrop-custom" role="dialog" aria-modal="true">
      <div className="modal-panel-custom" style={{ maxWidth: 720 }}>
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <h2 className="modal-title h4">{esNuevo ? "Nuevo Servicio" : "Editar Servicio"}</h2>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body p-4">
            <div className="row g-3">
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
              <Field label="Precio (COP)" required>
                <input className="form-control" type="number" min="0" step="1000" value={formData.precio || ""} onChange={(e) => update("precio", Number(e.target.value) || 0)} required />
              </Field>
              <Field label="Cliente" required>
                <select className="form-select" value={formData.clienteId || ""} onChange={(e) => update("clienteId", Number(e.target.value))} required>
                  <option value="">Selecciona un cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombre}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Taller" required>
                <select className="form-select" value={formData.tallerId || ""} onChange={(e) => update("tallerId", Number(e.target.value))} required>
                  <option value="">Selecciona un taller</option>
                  {talleres.map((taller) => (
                    <option key={taller.id} value={taller.id}>
                      {taller.nombre}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Fecha">
                <input className="form-control" type="date" value={formData.fecha} onChange={(e) => update("fecha", e.target.value)} />
              </Field>
              <Field label="Estado">
                <select className="form-select" value={formData.estado} onChange={(e) => update("estado", e.target.value)}>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </Field>
              <div className="col-12">
                <label className="form-label">Descripcion</label>
                <textarea className="form-control" rows={3} value={formData.descripcion} onChange={(e) => update("descripcion", e.target.value)} />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-movi">
              {esNuevo ? "Crear Servicio" : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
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
