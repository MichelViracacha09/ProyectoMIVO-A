export interface DocumentoVerificacion {
  tipo: string;
  nombre: string;
  url: string;
  fechaSubida: string;
  estado: "pendiente" | "aprobado" | "rechazado";
  comentarios?: string;
}

export interface Taller {
  id: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  telefono: string;
  especialidades: string[];
  calificacion: number;
  horario: string;
  lat: number;
  lng: number;
  imagen: string;
  verificado?: boolean;
  estadoVerificacion?: "sin_documentos" | "pendiente" | "verificado" | "rechazado";
  documentos?: DocumentoVerificacion[];
}

export const talleresMock: Taller[] = [
  {
    id: 1,
    nombre: "Taller Mecánico Central",
    direccion: "Calle 45 #23-10",
    ciudad: "Bogotá",
    telefono: "+57 1 234 5678",
    especialidades: ["Mecánica General", "Frenos", "Suspensión"],
    calificacion: 4.8,
    horario: "Lun-Vie 8:00 AM - 6:00 PM, Sáb 8:00 AM - 2:00 PM",
    lat: 4.6486,
    lng: -74.0654,
    imagen: "auto mechanic tools",
    estadoVerificacion: "pendiente",
    verificado: false,
    documentos: [
      {
        tipo: "rut",
        nombre: "RUT_TallerCentral_2025.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "camara_comercio",
        nombre: "CamaraComercio_TallerCentral.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "cedula",
        nombre: "Cedula_RepresentanteLegal.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "arrendamiento",
        nombre: "ContratoArrendamiento_Local.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "registro",
        nombre: "RegistroTallerAutomotriz.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "certificados",
        nombre: "CertificadosSENA_Personal.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "servicios",
        nombre: "ListadoServicios.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      },
      {
        tipo: "equipos",
        nombre: "FotosHerramientas_Equipos.pdf",
        url: "#",
        fechaSubida: "2025-04-10",
        estado: "pendiente"
      }
    ]
  },
  {
    id: 2,
    nombre: "AutoService Express",
    direccion: "Carrera 68 #45-89",
    ciudad: "Bogotá",
    telefono: "+57 1 345 6789",
    especialidades: ["Mecánica General", "Electricidad", "Aire Acondicionado"],
    calificacion: 4.6,
    horario: "Lun-Sáb 7:00 AM - 7:00 PM",
    lat: 4.6597,
    lng: -74.0817,
    imagen: "car repair service",
    estadoVerificacion: "verificado",
    verificado: true,
    documentos: [
      {
        tipo: "rut",
        nombre: "RUT_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "camara_comercio",
        nombre: "CamaraComercio_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "cedula",
        nombre: "Cedula_RL_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "arrendamiento",
        nombre: "DocumentoPropiedad_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "registro",
        nombre: "RegistroAutomotriz_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "certificados",
        nombre: "CertificadosTecnicos_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "servicios",
        nombre: "Servicios_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      },
      {
        tipo: "equipos",
        nombre: "Equipamiento_AutoService.pdf",
        url: "#",
        fechaSubida: "2025-03-15",
        estado: "aprobado"
      }
    ]
  },
  {
    id: 3,
    nombre: "Taller Premium Motors",
    direccion: "Avenida 19 #104-35",
    ciudad: "Bogotá",
    telefono: "+57 1 456 7890",
    especialidades: ["Diagnóstico Computarizado", "Transmisión", "Motor"],
    calificacion: 4.9,
    horario: "Lun-Vie 8:00 AM - 6:00 PM",
    lat: 4.6895,
    lng: -74.0485,
    imagen: "modern auto garage",
    estadoVerificacion: "sin_documentos",
    verificado: false
  },
  {
    id: 4,
    nombre: "Taller Los Expertos",
    direccion: "Calle 13 #34-56",
    ciudad: "Bogotá",
    telefono: "+57 1 567 8901",
    especialidades: ["Frenos", "Alineación", "Balanceo"],
    calificacion: 4.5,
    horario: "Lun-Sáb 8:00 AM - 5:00 PM",
    lat: 4.6282,
    lng: -74.0776,
    imagen: "tire service shop",
    estadoVerificacion: "sin_documentos",
    verificado: false
  },
  {
    id: 5,
    nombre: "AutoCare 24/7",
    direccion: "Carrera 30 #67-12",
    ciudad: "Bogotá",
    telefono: "+57 1 678 9012",
    especialidades: ["Mecánica General", "Cambio de Aceite", "Revisión Técnico-Mecánica"],
    calificacion: 4.7,
    horario: "24 horas",
    lat: 4.6678,
    lng: -74.0572,
    imagen: "24 hour auto service",
    estadoVerificacion: "sin_documentos",
    verificado: false
  },
  {
    id: 6,
    nombre: "Taller El Mecánico Confiable",
    direccion: "Calle 80 #98-21",
    ciudad: "Bogotá",
    telefono: "+57 1 789 0123",
    especialidades: ["Motor", "Embrague", "Suspensión"],
    calificacion: 4.8,
    horario: "Lun-Vie 7:30 AM - 6:30 PM, Sáb 8:00 AM - 1:00 PM",
    lat: 4.7011,
    lng: -74.0622,
    imagen: "professional mechanic",
    estadoVerificacion: "sin_documentos",
    verificado: false
  }
];

// Función para calcular distancia entre dos coordenadas (fórmula de Haversine)
export function calcularDistancia(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distancia en km
}