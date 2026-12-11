import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Eye,
  AlertCircle,
  Building2,
  IdCard,
  FileSpreadsheet,
  Home,
  Award,
  GraduationCap,
  ClipboardList,
  Camera
} from "lucide-react";
import { toast } from "sonner";
import { DocumentoVerificacion, Taller } from "../utils/mockData";

interface DocumentosVerificacionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  taller: Taller | null;
  onActualizarTaller: (taller: Taller) => void;
}

const tiposDocumentos = [
  { id: "rut", nombre: "RUT", icon: FileSpreadsheet },
  { id: "camara_comercio", nombre: "Cámara de Comercio", icon: Building2 },
  { id: "cedula", nombre: "Cédula del Representante Legal", icon: IdCard },
  { id: "arrendamiento", nombre: "Contrato de Arrendamiento o Documento del Local", icon: Home },
  { id: "registro", nombre: "Registro o Certificación como Taller Automotriz", icon: Award },
  { id: "certificados", nombre: "Certificados Técnicos del Personal (SENA u otros)", icon: GraduationCap },
  { id: "servicios", nombre: "Listado de Servicios", icon: ClipboardList },
  { id: "equipos", nombre: "Evidencia de Herramientas/Equipos (Fotos)", icon: Camera }
];

export function DocumentosVerificacionDialog({
  isOpen,
  onClose,
  taller,
  onActualizarTaller
}: DocumentosVerificacionDialogProps) {
  const [documentoSeleccionado, setDocumentoSeleccionado] = useState<DocumentoVerificacion | null>(null);
  const [comentarios, setComentarios] = useState("");

  if (!taller) return null;

  const documentos = taller.documentos || [];
  const todosAprobados = documentos.length === tiposDocumentos.length && 
    documentos.every(d => d.estado === "aprobado");
  const todosPendientes = documentos.every(d => d.estado === "pendiente");
  const algunosRechazados = documentos.some(d => d.estado === "rechazado");

  const handleAprobarDocumento = (doc: DocumentoVerificacion) => {
    const nuevosDocumentos = documentos.map(d =>
      d.tipo === doc.tipo ? { ...d, estado: "aprobado" as const, comentarios: comentarios || undefined } : d
    );

    const todosAprobadosAhora = nuevosDocumentos.every(d => d.estado === "aprobado");

    const tallerActualizado = {
      ...taller,
      documentos: nuevosDocumentos,
      estadoVerificacion: todosAprobadosAhora ? "verificado" as const : "pendiente" as const,
      verificado: todosAprobadosAhora
    };

    onActualizarTaller(tallerActualizado);
    toast.success("Documento aprobado exitosamente");
    setComentarios("");
    setDocumentoSeleccionado(null);
  };

  const handleRechazarDocumento = (doc: DocumentoVerificacion) => {
    if (!comentarios.trim()) {
      toast.error("Debes agregar un comentario al rechazar un documento");
      return;
    }

    const nuevosDocumentos = documentos.map(d =>
      d.tipo === doc.tipo ? { ...d, estado: "rechazado" as const, comentarios } : d
    );

    const tallerActualizado = {
      ...taller,
      documentos: nuevosDocumentos,
      estadoVerificacion: "rechazado" as const,
      verificado: false
    };

    onActualizarTaller(tallerActualizado);
    toast.success("Documento rechazado");
    setComentarios("");
    setDocumentoSeleccionado(null);
  };

  const handleAprobarTodos = () => {
    const nuevosDocumentos = documentos.map(d => ({
      ...d,
      estado: "aprobado" as const
    }));

    const tallerActualizado = {
      ...taller,
      documentos: nuevosDocumentos,
      estadoVerificacion: "verificado" as const,
      verificado: true
    };

    onActualizarTaller(tallerActualizado);
    toast.success("¡Taller verificado exitosamente!");
    onClose();
  };

  const getIconoTipo = (tipo: string) => {
    const tipoDoc = tiposDocumentos.find(t => t.id === tipo);
    const Icon = tipoDoc?.icon || FileText;
    return <Icon className="h-5 w-5" />;
  };

  const getNombreTipo = (tipo: string) => {
    return tiposDocumentos.find(t => t.id === tipo)?.nombre || tipo;
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "aprobado":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle className="h-3 w-3 mr-1" />
            Aprobado
          </Badge>
        );
      case "rechazado":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            <XCircle className="h-3 w-3 mr-1" />
            Rechazado
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Clock className="h-3 w-3 mr-1" />
            Pendiente
          </Badge>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl">Documentos de Verificación</DialogTitle>
              <DialogDescription className="mt-1">
                {taller.nombre}
              </DialogDescription>
            </div>
            {taller.estadoVerificacion === "verificado" && (
              <Badge className="bg-green-100 text-green-800 border-green-300 text-sm">
                <CheckCircle className="h-4 w-4 mr-1" />
                Taller Verificado
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2">
          {documentos.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Sin documentos</h3>
              <p className="text-gray-500">Este taller aún no ha subido documentos para verificación</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Resumen */}
              <div className="bg-gray-50 rounded-lg p-4 border">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{documentos.length}</p>
                    <p className="text-sm text-gray-600">Total</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {documentos.filter(d => d.estado === "aprobado").length}
                    </p>
                    <p className="text-sm text-gray-600">Aprobados</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-yellow-600">
                      {documentos.filter(d => d.estado === "pendiente").length}
                    </p>
                    <p className="text-sm text-gray-600">Pendientes</p>
                  </div>
                </div>
              </div>

              {/* Lista de documentos */}
              <div className="space-y-3">
                {documentos.map((doc, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                          {getIconoTipo(doc.tipo)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{getNombreTipo(doc.tipo)}</h4>
                            {getEstadoBadge(doc.estado)}
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{doc.nombre}</p>
                          <p className="text-xs text-gray-500">
                            Subido: {new Date(doc.fechaSubida).toLocaleDateString('es-ES')}
                          </p>
                          {doc.comentarios && (
                            <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded p-2">
                              <p className="text-xs text-yellow-800">
                                <strong>Comentarios:</strong> {doc.comentarios}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDocumentoSeleccionado(doc);
                            setComentarios(doc.comentarios || "");
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Ver
                        </Button>
                        {doc.estado !== "aprobado" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 hover:bg-green-50 border-green-300"
                            onClick={() => {
                              setDocumentoSeleccionado(doc);
                              handleAprobarDocumento(doc);
                            }}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        {doc.estado !== "rechazado" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:bg-red-50 border-red-300"
                            onClick={() => {
                              setDocumentoSeleccionado(doc);
                            }}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Panel de revisión */}
              {documentoSeleccionado && (
                <>
                  <Separator />
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      Revisar: {getNombreTipo(documentoSeleccionado.tipo)}
                    </h4>
                    
                    <div className="mb-4 bg-white rounded border p-4 text-center">
                      <p className="text-sm text-gray-600 mb-2">
                        Documento simulado: {documentoSeleccionado.nombre}
                      </p>
                      <div className="bg-gray-100 h-40 rounded flex items-center justify-center">
                        {getIconoTipo(documentoSeleccionado.tipo)}
                      </div>
                      <Button variant="outline" size="sm" className="mt-3">
                        <Download className="h-4 w-4 mr-2" />
                        Descargar
                      </Button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label>Comentarios (opcional para aprobar, requerido para rechazar)</Label>
                        <Textarea
                          placeholder="Agrega comentarios sobre el documento..."
                          value={comentarios}
                          onChange={(e) => setComentarios(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          onClick={() => handleAprobarDocumento(documentoSeleccionado)}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Aprobar Documento
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1 text-red-600 hover:bg-red-50 border-red-300"
                          onClick={() => handleRechazarDocumento(documentoSeleccionado)}
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Rechazar Documento
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setDocumentoSeleccionado(null);
                            setComentarios("");
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer con acciones */}
        {documentos.length > 0 && !documentoSeleccionado && (
          <div className="border-t pt-4 mt-4">
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cerrar
              </Button>
              {todosAprobados ? (
                <Badge className="flex-1 h-10 flex items-center justify-center bg-green-600 text-white">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Taller Completamente Verificado
                </Badge>
              ) : todosPendientes && documentos.length === tiposDocumentos.length ? (
                <Button 
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={handleAprobarTodos}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Aprobar Todos y Verificar Taller
                </Button>
              ) : algunosRechazados ? (
                <div className="flex-1 text-center text-sm text-red-600 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Hay documentos rechazados que deben ser corregidos
                </div>
              ) : (
                <div className="flex-1 text-center text-sm text-yellow-600 flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Revisa todos los documentos para verificar el taller
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
