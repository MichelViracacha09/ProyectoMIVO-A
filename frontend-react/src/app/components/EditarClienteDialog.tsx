import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  ciudad: string;
  fechaRegistro: string;
  reservasRealizadas: number;
}

interface EditarClienteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cliente: Cliente | null;
  onGuardar: (cliente: Cliente) => void;
  esNuevo: boolean;
}

export function EditarClienteDialog({
  isOpen,
  onClose,
  cliente,
  onGuardar,
  esNuevo,
}: EditarClienteDialogProps) {
  const [formData, setFormData] = useState<Cliente>({
    id: 0,
    nombre: "",
    email: "",
    telefono: "",
    ciudad: "",
    fechaRegistro: new Date().toISOString().split("T")[0],
    reservasRealizadas: 0,
  });

  useEffect(() => {
    if (cliente) {
      setFormData(cliente);
    } else {
      setFormData({
        id: Date.now(),
        nombre: "",
        email: "",
        telefono: "",
        ciudad: "",
        fechaRegistro: new Date().toISOString().split("T")[0],
        reservasRealizadas: 0,
      });
    }
  }, [cliente, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre || !formData.email || !formData.telefono || !formData.ciudad) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Por favor ingresa un email válido");
      return;
    }

    onGuardar(formData);
    toast.success(esNuevo ? "Cliente creado exitosamente" : "Cliente actualizado exitosamente");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{esNuevo ? "Nuevo Cliente" : "Editar Cliente"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">
                Nombre Completo <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej: Carlos Rodríguez"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Ej: carlos@email.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono">
                Teléfono <span className="text-red-500">*</span>
              </Label>
              <Input
                id="telefono"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                placeholder="Ej: +57 300 123 4567"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ciudad">
                Ciudad <span className="text-red-500">*</span>
              </Label>
              <Input
                id="ciudad"
                value={formData.ciudad}
                onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                placeholder="Ej: Bogotá"
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {esNuevo ? "Crear Cliente" : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
