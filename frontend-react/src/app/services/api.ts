const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");

export interface ApiUser {
  id_usuario: number;
  rol: string;
  nombre: string;
}

export interface ApiLoginResponse {
  token: string;
  expira_en: number;
  usuario: ApiUser;
}

export interface ApiCliente {
  id_cliente: number;
  nombre_completo: string;
  numero_identificacion: string;
  numero_celular: string;
  correo_electronico: string;
}

export interface ApiMoto {
  id_moto: number;
  placa: string;
  linea?: string;
  modelo?: string | number;
  cliente_nombre?: string;
}

export interface ApiCita {
  id_citas: number;
  fecha_cita?: string;
  hora_cita?: string;
  estado_cita?: string;
  cliente_nombre?: string;
  nombre_servicio?: string;
  moto_placa?: string;
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.messages?.error || payload.message || `Error HTTP ${response.status}`;
    throw new ApiError(message, response.status);
  }
  return payload as T;
}

export async function loginApi(correo: string, password: string): Promise<ApiLoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/login`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ correo, password }),
  });
  return readResponse<ApiLoginResponse>(response);
}

export async function getApiData<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  return readResponse<T>(response);
}
