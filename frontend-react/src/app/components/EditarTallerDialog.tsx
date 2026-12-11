import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Taller } from "../utils/mockData";

interface EditarTallerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  taller: Taller | null;
  onGuardar: (taller: Taller) => void;
  esNuevo: boolean;
}

export function EditarTallerDialog({ isOpen, onClose, taller, onGuardar, esNuevo }: EditarTallerDialogProps) {
  const [formData, setFormData] = useState<Taller>({
    id: 0,
    nombre: "",
    direccion: "",
    ciudad: "",
    telefono: "",
    horario: "",
    especialidades: [],
    calificacion: 4.5,
    lat: 0,
    lng: 0
  });

  const [nuevaEspecialidad, setNuevaEspecialidad] = useState("");

  useEffect(() => {
    if (taller) {
      setFormData(taller);
    } else if (esNuevo) {
      setFormData({
        id: Date.now(),
        nombre: "",
        direccion: "",
        ciudad: "",
        telefono: "",
        horario: "",
        especialidades: [],
        calificacion: 4.5,
        lat: 0,
        lng: 0
      });
    }
  }, [taller, esNuevo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nombre || !formData.direccion || !formData.ciudad || !formData.telefono) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    onGuardar(formData);
    toast.success(esNuevo ? "Taller creado exitosamente" : "Taller actualizado exitosamente");
    onClose();
  };

  const agregarEspecialidad = () => {
    if (nuevaEspecialidad.trim() && !formData.especialidades.includes(nuevaEspecialidad.trim())) {
      setFormData({
        ...formData,
        especialidades: [...formData.especialidades, nuevaEspecialidad.trim()]
      });
      setNuevaEspecialidad("");
    }
  };

  const eliminarEspecialidad = (especialidad: string) => {
    setFormData({
      ...formData,
      especialidades: formData.especialidades.filter(e => e !== especialidad)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {esNuevo ? "Crear Nuevo Taller" : `Editar ${formData.nombre}`}
          </DialogTitle>
          <DialogDescription>
            {esNuevo ? "Completa la información del nuevo taller" : "Modifica la información del taller"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre del Taller *</Label>
              <Input
                id="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ciudad">Ciudad *</Label>
              <Input
                id="ciudad"
                value={formData.ciudad}
                onChange={(e) => setFormData({...formData, ciudad: e.target.value})}
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="direccion">Dirección *</Label>
              <Input
                id="direccion"
                value={formData.direccion}
                onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono *</Label>
              <Input
                id="telefono"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="horario">Horario</Label>
              <Input
                id="horario"
                placeholder="Ej: Lun-Vie 8AM-6PM"
                value={formData.horario}
                onChange={(e) => setFormData({...formData, horario: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="calificacion">Calificación</Label>
              <Input
                id="calificacion"
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={formData.calificacion}
                onChange={(e) => setFormData({...formData, calificacion: parseFloat(e.target.value)})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lat">Latitud</Label>
              <Input
                id="lat"
                type="number"
                step="any"
                value={formData.lat}
                onChange={(e) => setFormData({...formData, lat: parseFloat(e.target.value)})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lng">Longitud</Label>
              <Input
                id="lng"
                type="number"
                step="any"
                value={formData.lng}
                onChange={(e) => setFormData({...formData, lng: parseFloat(e.target.value)})}
              />
            </div>
          </div>

          {/* Especialidades */}
          <div className="space-y-2">
            <Label>Especialidades</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Agregar especialidad"
                value={nuevaEspecialidad}
                onChange={(e) => setNuevaEspecialidad(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), agregarEspecialidad())}
              />
              <Button type="button" onClick={agregarEspecialidad}>
                Agregar
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.especialidades.map((esp, index) => (
                <Badge key={index} variant="secondary" className="gap-1">
                  {esp}
                  <button
                    type="button"
                    onClick={() => eliminarEspecialidad(esp)}
                    className="ml-1 hover:bg-gray-300 rounded-full"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {esNuevo ? "Crear Taller" : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
